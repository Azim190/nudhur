package com.nudhur.app.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query

@Dao
interface VisitDao {
    @Query("SELECT * FROM visits ORDER BY scheduledAt ASC")
    suspend fun getAllVisits(): List<VisitEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertVisits(visits: List<VisitEntity>)

    @Query("DELETE FROM visits")
    suspend fun clearAllVisits()
}
