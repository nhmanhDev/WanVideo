#!/bin/bash
set -e

echo "1. Cập nhật hệ thống & cài đặt thư viện lõi... (Bỏ qua vì không có quyền sudo)"

echo "2. Tạo thư mục làm việc và Clone ComfyUI..."
mkdir -p /home/amcare/AI_Video
cd /home/amcare/AI_Video
if [ ! -d "ComfyUI" ]; then
    git clone https://github.com/comfyanonymous/ComfyUI.git
fi
cd ComfyUI

echo "3. Tạo môi trường ảo (Virtual Environment)..."
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate

echo "4. Cài đặt PyTorch chuẩn CUDA 12.1..."
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121

echo "5. Cài đặt các dependencies cho ComfyUI..."
pip install -r requirements.txt
pip install huggingface_hub gguf

echo "6. Cài đặt Custom Nodes..."
cd custom_nodes
if [ ! -d "ComfyUI-Manager" ]; then git clone https://github.com/ltdrdata/ComfyUI-Manager.git; fi
if [ ! -d "ComfyUI-GGUF" ]; then git clone https://github.com/city96/ComfyUI-GGUF.git; fi
if [ ! -d "ComfyUI-VideoHelperSuite" ]; then git clone https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite.git; fi

echo "HOÀN TẤT CÀI ĐẶT MÔI TRƯỜNG!"
