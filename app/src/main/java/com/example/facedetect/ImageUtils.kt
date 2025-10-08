package com.example.facedetect

import android.graphics.Bitmap
import java.nio.ByteBuffer

object ImageUtils {
    fun rgbaToBitmap(rgba: ByteArray, width: Int, height: Int): Bitmap {
        val bmp = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        val buf = ByteBuffer.wrap(rgba)
        bmp.copyPixelsFromBuffer(buf)
        return bmp
    }
}


