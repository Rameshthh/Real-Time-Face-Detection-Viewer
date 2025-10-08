package com.example.facedetect

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.ImageFormat
import android.hardware.camera2.CameraCaptureSession
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraDevice
import android.hardware.camera2.CameraManager
import android.hardware.camera2.CaptureRequest
import android.media.ImageReader
import android.os.Handler
import android.os.HandlerThread
import android.util.Size

class CameraHelper(private val context: Context) {
    private val cameraManager = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
    private var cameraDevice: CameraDevice? = null
    private var captureSession: CameraCaptureSession? = null
    private var imageReader: ImageReader? = null
    private var bgThread: HandlerThread? = null
    private var bgHandler: Handler? = null

    fun open(preferredSize: Size, imageFormat: Int = ImageFormat.NV21, onFrame: (ByteArray, Int, Int) -> Unit) {
        startBg()
        val cameraId = cameraManager.cameraIdList.first()
        val characteristics = cameraManager.getCameraCharacteristics(cameraId)
        val streamConfig = characteristics.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP)!!
        val size = streamConfig.getOutputSizes(ImageFormat.YUV_420_888).minByOrNull { Math.abs(it.width - preferredSize.width) + Math.abs(it.height - preferredSize.height) }
            ?: streamConfig.getOutputSizes(ImageFormat.YUV_420_888).first()

        imageReader = ImageReader.newInstance(size.width, size.height, ImageFormat.YUV_420_888, 2).apply {
            setOnImageAvailableListener({ reader ->
                reader.acquireLatestImage()?.use { img ->
                    val nv21 = YuvConverters.yuv420ToNv21(img)
                    onFrame(nv21, img.width, img.height)
                }
            }, bgHandler)
        }

        @SuppressLint("MissingPermission")
        fun openCamera() {
            cameraManager.openCamera(cameraId, object : CameraDevice.StateCallback() {
                override fun onOpened(device: CameraDevice) {
                    cameraDevice = device
                    createSession()
                }
                override fun onDisconnected(device: CameraDevice) { device.close() }
                override fun onError(device: CameraDevice, error: Int) { device.close() }
            }, bgHandler)
        }
        openCamera()
    }

    private fun createSession() {
        val device = cameraDevice ?: return
        val reader = imageReader ?: return
        val targets = listOf(reader.surface)
        device.createCaptureSession(targets, object : CameraCaptureSession.StateCallback() {
            override fun onConfigured(session: CameraCaptureSession) {
                captureSession = session
                val req = device.createCaptureRequest(CameraDevice.TEMPLATE_PREVIEW).apply {
                    addTarget(reader.surface)
                    set(CaptureRequest.CONTROL_AF_MODE, CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_PICTURE)
                    set(CaptureRequest.CONTROL_AE_MODE, CaptureRequest.CONTROL_AE_MODE_ON)
                }
                session.setRepeatingRequest(req.build(), null, bgHandler)
            }
            override fun onConfigureFailed(session: CameraCaptureSession) {}
        }, bgHandler)
    }

    private fun startBg() {
        if (bgThread != null) return
        bgThread = HandlerThread("camera-bg").also { it.start() }
        bgHandler = Handler(bgThread!!.looper)
    }

    fun close() {
        captureSession?.close(); captureSession = null
        cameraDevice?.close(); cameraDevice = null
        imageReader?.close(); imageReader = null
        bgThread?.quitSafely(); bgThread = null; bgHandler = null
    }
}


