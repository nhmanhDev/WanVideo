#!/bin/bash

echo "🚀 Đang khởi động AI Engine (ComfyUI - Wan2.1)..."
echo "Chạy trên cấu hình tối ưu VRAM (RTX 3060 - 12GB)"

# Truy cập vào thư mục ComfyUI
cd ~/AI_Video/ComfyUI

# Kích hoạt môi trường ảo (nơi chứa các thư viện Python đã cài)
source venv/bin/activate

# Chạy ComfyUI với sức mạnh tối đa
python main.py --fp8_e4m3fn-text-enc
