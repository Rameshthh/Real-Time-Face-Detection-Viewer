#pragma once

#include <string>
#include <vector>
#include <opencv2/core.hpp>
#include <opencv2/objdetect.hpp>

class FaceProcessor {
public:
    FaceProcessor();
    bool loadModel(const std::string& cascadePath);
    std::vector<cv::Rect> detectFaces(const cv::Mat& rgbaFrame);
    void drawBoundingBoxes(cv::Mat& rgbaFrame, const std::vector<cv::Rect>& faces);

private:
    cv::CascadeClassifier cascade_;
    bool isLoaded_ { false };
};


