package com.nudhur.app.ui.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nudhur.app.R
import com.nudhur.app.data.local.VisitEntity
import com.nudhur.app.ui.theme.BrandAlabaster
import com.nudhur.app.ui.theme.BrandGold
import com.nudhur.app.ui.theme.BrandTeal

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(
    visits: List<VisitEntity>,
    isConnected: Boolean,
    onSyncClick: () -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = stringResource(id = R.string.app_name),
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = BrandTeal),
                actions = {
                    Button(
                        onClick = onSyncClick,
                        colors = ButtonDefaults.buttonColors(containerColor = BrandGold)
                    ) {
                        Text(text = "Sync", color = Color.White)
                    }
                }
            )
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(BrandAlabaster)
                .padding(paddingValues)
                .padding(16.dp)
        ) {
            // Status bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(if (isConnected) Color(0xFFE8F5E9) else Color(0xFFFFEBEE))
                    .border(1.dp, if (isConnected) Color(0xFFC8E6C9) else Color(0xFFFFCDD2))
                    .padding(8.dp),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = stringResource(
                        id = if (isConnected) R.string.sync_status_connected else R.string.sync_status_disconnected
                    ),
                    color = if (isConnected) Color(0xFF2E7D32) else Color(0xFFC62828),
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            Text(
                text = stringResource(id = R.string.upcoming_inspections),
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold,
                color = BrandTeal,
                modifier = Modifier.padding(bottom = 8.dp)
            )

            if (visits.isEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f),
                    contentAlignment = Alignment.Center
                ) {
                    Text("No upcoming inspections", color = Color.Gray)
                }
            } else {
                LazyColumn(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(visits) { visit ->
                        VisitItemCard(visit)
                    }
                }
            }
        }
    }
}

@Composable
fun VisitItemCard(visit: VisitEntity) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, BrandTeal.copy(alpha = 0.15f)),
        colors = CardDefaults.cardColors(containerColor = Color.White)
    ) {
        Column(
            modifier = Modifier
                .padding(16.dp)
                .fillMaxWidth()
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = visit.branchName,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = BrandTeal
                )
                Text(
                    text = visit.type,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    color = BrandGold,
                    modifier = Modifier
                        .background(BrandGold.copy(alpha = 0.1f))
                        .padding(horizontal = 6.dp, vertical = 2.dp)
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            if (!visit.notes.isNullOrEmpty()) {
                Text(
                    text = visit.notes,
                    fontSize = 12.sp,
                    color = Color.Gray,
                    lineHeight = 16.sp
                )
                Spacer(modifier = Modifier.height(8.dp))
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = visit.scheduledAt.substringBefore("T"),
                    fontSize = 11.sp,
                    color = Color.Gray
                )
                Text(
                    text = visit.status,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (visit.status == "COMPLETED") Color(0xFF2E7D32) else BrandTeal
                )
            }
        }
    }
}
