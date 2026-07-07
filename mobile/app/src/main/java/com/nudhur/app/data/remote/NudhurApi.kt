package com.nudhur.app.data.remote

import retrofit2.http.GET
import retrofit2.http.Header

data class BranchDto(val name: String)
data class VisitDto(
    val id: String,
    val branch: BranchDto,
    val type: String,
    val scheduledAt: String,
    val status: String,
    val notes: String?
)

interface NudhurApi {
    @GET("visits")
    suspend fun getVisits(@Header("Authorization") token: String): List<VisitDto>
}
