#include <jni.h>
#include <vector>
#include <string>

#include <opencv2/core.hpp>
#include <opencv2/imgproc.hpp>
#include <opencv2/imgcodecs.hpp>

#include "FaceProcessor.h"
#include "../gl/GLRenderer.h"

static FaceProcessor g_faceProcessor;
static GLRenderer g_renderer;

extern "C" jint JNI_OnLoad(JavaVM* vm, void*) {
    // Lazy init; model will be loaded on first call if needed
    return JNI_VERSION_1_6;
}

static jbyteArray matToRGBAByteArray(JNIEnv* env, const cv::Mat& rgba) {
    const size_t size = static_cast<size_t>(rgba.total() * rgba.elemSize());
    jbyteArray out = env->NewByteArray(static_cast<jsize>(size));
    env->SetByteArrayRegion(out, 0, static_cast<jsize>(size), reinterpret_cast<const jbyte*>(rgba.data));
    return out;
}

extern "C" JNIEXPORT void JNICALL
Java_com_example_facedetect_MainActivity_initNative(JNIEnv* env, jobject /*thiz*/, jstring cascadePath) {
    const char* cpath = env->GetStringUTFChars(cascadePath, nullptr);
    g_faceProcessor.loadModel(std::string(cpath ? cpath : ""));
    env->ReleaseStringUTFChars(cascadePath, cpath);
}

extern "C" JNIEXPORT jbyteArray JNICALL
Java_com_example_facedetect_MainActivity_processFrame(JNIEnv* env, jobject /*thiz*/, jbyteArray inputFrame, jint width, jint height) {
    const int w = static_cast<int>(width);
    const int h = static_cast<int>(height);
    const jsize len = env->GetArrayLength(inputFrame);
    std::vector<jbyte> nv21(len);
    env->GetByteArrayRegion(inputFrame, 0, len, nv21.data());

    // Convert NV21 to RGBA
    cv::Mat yuv(h + h / 2, w, CV_8UC1, nv21.data());
    cv::Mat rgba;
    cv::cvtColor(yuv, rgba, cv::COLOR_YUV2RGBA_NV21);

    // Detect faces and draw boxes on RGBA
    std::vector<cv::Rect> faces = g_faceProcessor.detectFaces(rgba);
    g_faceProcessor.drawBoundingBoxes(rgba, faces);

    // Update renderer texture (no-op stub for now)
    g_renderer.updateTextureFromMat(rgba);

    // Return processed frame (RGBA8888)
    return matToRGBAByteArray(env, rgba);
}


