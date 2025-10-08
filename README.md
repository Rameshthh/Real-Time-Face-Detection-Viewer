# Real-Time Face Detection Viewer

Minimal Android + OpenCV(C++) + OpenGL ES + Web(TypeScript) demo for real-time face detection and rendering, with a web page to display a dummy processed frame and face count.

## Features
- Android Camera2 capture (NV21 via YUV_420_888)
- JNI bridge to native C++
- OpenCV Cascade face detection and bounding boxes
- OpenGL ES renderer stubs (texture pipeline placeholder)
- TypeScript web viewer (static/dummy processed frame, face count, FPS)

## Project Structure
```
/app
  MainActivity.kt
  CameraHelper.kt
  ImageUtils.kt
  YuvConverters.kt
  FileUtils.kt
/jni
  CMakeLists.txt
  native-lib.cpp
  FaceProcessor.cpp
  FaceProcessor.h
  haarcascade_frontalface_default.xml (placeholder)
/gl
  GLRenderer.cpp
  GLRenderer.h
/web
  index.html
  viewer.ts
  package.json
  tsconfig.json
  styles.css
```

## Setup

### Android
1. Open the project root in Android Studio (Gradle/Android project setup is assumed; add your app module config as needed).
2. Configure NDK and CMake in SDK Manager.
3. Provide OpenCV for Android:
   - Option A: Use prebuilt OpenCV Android SDK and set `OpenCV_DIR` in your CMake toolchain, or
   - Option B: Package OpenCV `.so` libs in your app and link statically.
4. Ensure `haarcascade_frontalface_default.xml` is available in app assets and copied to internal storage at runtime (see `FileUtils`). Replace the placeholder with the real file from OpenCV data.
5. Build and run on device. The preview uses a simple `ImageView` from processed RGBA bytes.

### Web Viewer
```
cd web
npm install
npm run build
npm run start
```
Then open `http://localhost:5173/`.

## Architecture
- Camera (Android `Camera2`) → NV21 bytes
- JNI (`native-lib.cpp`) → convert NV21 → RGBA → OpenCV
- OpenCV (`FaceProcessor`) → detect faces → draw boxes
- OpenGL ES (`GLRenderer`) → stubbed update/texture path
- UI (`MainActivity`) → simple bitmap display
- Web (`viewer.ts`) → shows dummy base64 image, face count, FPS

## Notes
- This is a minimal scaffold focusing on data flow. Optimize and harden for production (threading, memory, GL lifecycle, error checks).
- For ≥10 FPS: prefer smaller capture sizes (e.g., 640x480), reuse Mats/bitmaps, and perform work off UI thread.

## License
MIT

Project Live Link
https://v0-real-time-face-detection-viewer-theta.vercel.app/
