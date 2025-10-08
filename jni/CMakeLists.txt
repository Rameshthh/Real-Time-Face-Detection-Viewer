cmake_minimum_required(VERSION 3.22.1)
project(RealTimeFaceDetectionViewer)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# OpenCV - expected to be available for Android toolchain
find_package(OpenCV REQUIRED core imgproc objdetect)

add_library(
  native-lib
  SHARED
  native-lib.cpp
  FaceProcessor.cpp
  ../gl/GLRenderer.cpp
)

target_include_directories(native-lib PRIVATE ${OpenCV_INCLUDE_DIRS} . .. ../gl)

find_library(log-lib log)
find_library(android-lib android)
find_library(gles-lib GLESv2)

target_link_libraries(
  native-lib
  ${OpenCV_LIBS}
  ${log-lib}
  ${android-lib}
  ${gles-lib}
)


