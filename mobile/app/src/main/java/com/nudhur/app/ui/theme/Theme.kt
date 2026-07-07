package com.nudhur.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val BrandTeal = Color(0xFF0B3D4E)
val BrandGold = Color(0xFFC8963E)
val BrandAlabaster = Color(0xFFF5F2EC)
val BrandTealDark = Color(0xFF01080D)

private val LightColorScheme = lightColorScheme(
    primary = BrandTeal,
    secondary = BrandGold,
    background = BrandAlabaster,
    surface = Color.White,
    onPrimary = Color.White,
    onSecondary = Color.White,
    onBackground = BrandTealDark,
    onSurface = BrandTealDark
)

@Composable
fun NudhurTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = LightColorScheme

    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}
