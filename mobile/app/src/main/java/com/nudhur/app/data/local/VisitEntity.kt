package com.nudhur.app.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "visits")
data class VisitEntity(
    @PrimaryKey val id: String,
    val branchName: String,
    val type: String,
    val scheduledAt: String,
    val status: String,
    val notes: String?
)
