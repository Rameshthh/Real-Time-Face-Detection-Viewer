#pragma once

#include <opencv2/core.hpp>

class GLRenderer {
public:
    GLRenderer() = default;
    void init();
    void updateTextureFromMat(const cv::Mat& rgbaFrame);
    void draw();
};


