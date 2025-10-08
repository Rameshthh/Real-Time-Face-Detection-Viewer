#include "FaceProcessor.h"

#include <opencv2/imgproc.hpp>

FaceProcessor::FaceProcessor() = default;

bool FaceProcessor::loadModel(const std::string& cascadePath) {
    if (cascadePath.empty()) {
        isLoaded_ = false;
        return false;
    }
    isLoaded_ = cascade_.load(cascadePath);
    return isLoaded_;
}

std::vector<cv::Rect> FaceProcessor::detectFaces(const cv::Mat& rgbaFrame) {
    std::vector<cv::Rect> faces;
    if (!isLoaded_) return faces;

    cv::Mat gray;
    cv::cvtColor(rgbaFrame, gray, cv::COLOR_RGBA2GRAY);
    cv::equalizeHist(gray, gray);

    cascade_.detectMultiScale(gray, faces, 1.1, 3, 0, cv::Size(40, 40));
    return faces;
}

void FaceProcessor::drawBoundingBoxes(cv::Mat& rgbaFrame, const std::vector<cv::Rect>& faces) {
    for (const auto& r : faces) {
        cv::rectangle(rgbaFrame, r, cv::Scalar(0, 255, 128, 255), 3);
    }
}


