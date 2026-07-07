package com.nudhur.app.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(entities = [VisitEntity::class], version = 1, exportSchema = false)
abstract class NudhurDatabase : RoomDatabase() {
    abstract fun visitDao(): VisitDao

    companion object {
        @Volatile
        private var INSTANCE: NudhurDatabase? = null

        fun getDatabase(context: Context): NudhurDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    NudhurDatabase::class.java,
                    "nudhur_database"
                ).build()
                INSTANCE = instance
                instance
            }
        }
    }
}
