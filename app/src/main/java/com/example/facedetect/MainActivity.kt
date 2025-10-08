package com.example.facedetect

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.ImageFormat
import android.os.Bundle
import android.util.Size
import android.widget.ImageView
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat

class MainActivity : ComponentActivity() {
    companion object {
        init { System.loadLibrary("native-lib") }
    }

    external fun initNative(cascadePath: String)
    external fun processFrame(input: ByteArray, width: Int, height: Int): ByteArray

    private lateinit var cameraHelper: CameraHelper
    private lateinit var imageView: ImageView

    private val requestPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            if (granted) startCamera()
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        imageView = ImageView(this)
        setContentView(imageView)

        val cascadePath = FileUtils.copyCascadeIfNeeded(this, "haarcascade_frontalface_default.xml")
        initNative(cascadePath)

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
            startCamera()
        } else {
            requestPermissionLauncher.launch(Manifest.permission.CAMERA)
        }
    }

    private fun startCamera() {
        cameraHelper = CameraHelper(this)
        cameraHelper.open(
            preferredSize = Size(640, 480),
            imageFormat = ImageFormat.NV21
        ) { data: ByteArray, w: Int, h: Int ->
            val processed = processFrame(data, w, h)
            val bmp = ImageUtils.rgbaToBitmap(processed, w, h)
            runOnUiThread { imageView.setImageBitmap(bmp) }
        }
    }
}


