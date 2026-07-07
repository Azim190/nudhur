package com.nudhur.app

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.media.RingtoneManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.*
import androidx.core.app.NotificationCompat
import androidx.lifecycle.lifecycleScope
import com.nudhur.app.data.local.NudhurDatabase
import com.nudhur.app.data.local.VisitEntity
import com.nudhur.app.data.remote.NudhurApi
import com.nudhur.app.ui.dashboard.DashboardScreen
import com.nudhur.app.ui.theme.NudhurTheme
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory

class MainActivity : ComponentActivity() {
    private val database by lazy { NudhurDatabase.getDatabase(this) }
    private val visitDao by lazy { database.visitDao() }

    private val retrofit = Retrofit.Builder()
        .baseUrl("http://10.0.2.2:3001/api/")
        .addConverterFactory(GsonConverterFactory.create())
        .build()

    private val api = retrofit.create(NudhurApi::class.java)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            NudhurTheme {
                var visits by remember { mutableStateOf<List<VisitEntity>>(emptyList()) }
                var isConnected by remember { mutableStateOf(false) }
                val triggeredAlarms = remember { mutableStateListOf<String>() }

                LaunchedEffect(Unit) {
                    syncData { updatedVisits, connected ->
                        visits = updatedVisits
                        isConnected = connected
                    }
                }

                // Background loop checking for visit times to ring alarm
                LaunchedEffect(visits) {
                    launch {
                        while (true) {
                            val now = Date()
                            val sdf = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US)
                            for (visit in visits) {
                                if (visit.status != "SCHEDULED") continue
                                try {
                                    val visitTime = sdf.parse(visit.scheduledAt)
                                    if (visitTime != null) {
                                        val diffMs = Math.abs(visitTime.time - now.time)
                                        // Trigger alarm if visit scheduled time is within 30 seconds
                                        if (diffMs < 30 * 1000 && !triggeredAlarms.contains(visit.id)) {
                                            triggeredAlarms.add(visit.id)
                                            showLocalNotification(visit.branchName, visit.type)
                                        }
                                    }
                                } catch (e: Exception) {
                                    e.printStackTrace()
                                }
                            }
                            delay(10000) // Check every 10 seconds
                        }
                    }
                }

                DashboardScreen(
                    visits = visits,
                    isConnected = isConnected,
                    onSyncClick = {
                        lifecycleScope.launch {
                            syncData { updatedVisits, connected ->
                                visits = updatedVisits
                                isConnected = connected
                            }
                        }
                    }
                )
            }
        }
    }

    private fun showLocalNotification(branchName: String, type: String) {
        val channelId = "visit_alerts"
        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Civil Defense Visit Alerts",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Channel for Nudhur safety inspection visit warnings"
                enableVibration(true)
            }
            notificationManager.createNotificationChannel(channel)
        }

        // Notification Sound URI
        val soundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)

        val notification = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(android.R.drawable.ic_dialog_alert)
            .setContentTitle("🚨 Civil Defense Visit Now!")
            .setContentText("Inspection ($type) started at $branchName")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setSound(soundUri)
            .setVibrate(longArrayOf(1000, 1000, 1000))
            .setAutoCancel(true)
            .build()

        notificationManager.notify(System.currentTimeMillis().toInt(), notification)
    }

    private fun syncData(onResult: (List<VisitEntity>, Boolean) -> Unit) {
        lifecycleScope.launch(Dispatchers.IO) {
            var connected = false
            var finalVisits: List<VisitEntity>

            try {
                val response = api.getVisits("Bearer mock-token-auth")
                val entities = response.map {
                    VisitEntity(
                        id = it.id,
                        branchName = it.branch.name,
                        type = it.type,
                        scheduledAt = it.scheduledAt,
                        status = it.status,
                        notes = it.notes
                    )
                }

                visitDao.clearAllVisits()
                visitDao.insertVisits(entities)
                connected = true
            } catch (e: Exception) {
                e.printStackTrace()
            }

            finalVisits = visitDao.getAllVisits()

            if (finalVisits.isEmpty()) {
                val seedEntities = listOf(
                    VisitEntity(
                        id = "1",
                        branchName = "Riyadh HQ Branch",
                        type = "ROUTINE",
                        scheduledAt = "2026-07-12T10:00:00.000Z",
                        status = "SCHEDULED",
                        notes = "Standard annual Civil Defense audit. Reviewing exit plans."
                    ),
                    VisitEntity(
                        id = "2",
                        branchName = "Jeddah Branch Office",
                        type = "LICENSE_RENEWAL",
                        scheduledAt = "2026-07-04T13:30:00.000Z",
                        status = "COMPLETED",
                        notes = "Jeddah branch inspection, safety licenses verified."
                    )
                )
                visitDao.insertVisits(seedEntities)
                finalVisits = seedEntities
            }

            withContext(Dispatchers.Main) {
                onResult(finalVisits, connected)
            }
        }
    }
}
