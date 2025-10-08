package com.example.facedetect

import android.content.Context
import java.io.File

object FileUtils {
    fun copyCascadeIfNeeded(context: Context, assetName: String): String {
        val outFile = File(context.filesDir, assetName)
        if (!outFile.exists()) {
            context.assets.open(assetName).use { input ->
                outFile.outputStream().use { output ->
                    input.copyTo(output)
                }
            }
        }
        return outFile.absolutePath
    }
}


