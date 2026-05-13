#!/bin/bash
set -e

# ==============================================================================
# SCRIPT TRIỂN KHAI WAN2.1-T2V-1.3B-GGUF (COMFYUI)
# ==============================================================================

echo "🚀 BẮT ĐẦU TRIỂN KHAI WAN2.1-T2V-1.3B-GGUF..."

# 1. Cài đặt các gói hệ thống cần thiết
echo "📦 1/5: Cập nhật hệ thống & cài đặt thư viện lõi..."
sudo apt update
sudo apt install -y git python3.10-venv ffmpeg wget curl

# 2. Tạo thư mục làm việc và tải ComfyUI
echo "📂 2/5: Đang thiết lập thư mục và tải mã nguồn ComfyUI..."
mkdir -p ~/AI_Video
cd ~/AI_Video

if [ ! -d "ComfyUI" ]; then
    git clone https://github.com/comfyanonymous/ComfyUI.git
else
    echo "Thư mục ComfyUI đã tồn tại, bỏ qua clone."
fi
cd ComfyUI

# 3. Môi trường ảo & Dependencies
echo "🐍 3/5: Đang tạo môi trường ảo và cài đặt PyTorch..."
if [ ! -d "venv" ]; then
    python3 -m venv venv
fi
source venv/bin/activate

# Nâng cấp pip và cài đặt
pip install --upgrade pip
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
pip install -r requirements.txt
pip install huggingface_hub gguf

# 4. Custom Nodes
echo "🔌 4/5: Đang cài đặt các Custom Nodes cần thiết..."
cd custom_nodes
if [ ! -d "ComfyUI-Manager" ]; then git clone https://github.com/ltdrdata/ComfyUI-Manager.git; fi
if [ ! -d "ComfyUI-GGUF" ]; then git clone https://github.com/city96/ComfyUI-GGUF.git; fi
if [ ! -d "ComfyUI-VideoHelperSuite" ]; then git clone https://github.com/Kosinkadink/ComfyUI-VideoHelperSuite.git; fi
cd ..

# 5. Tải Models
echo "📥 5/5: Đang tải các mô hình (Quá trình này sẽ tải ~15GB, vui lòng chờ)..."

# Tạo thư mục nếu chưa có
mkdir -p models/unet models/clip models/vae

# Tải thông qua Python API để tránh lỗi huggingface-cli
echo "Tải các tệp model bằng Python (Quá trình này sẽ mất một lúc)..."
python3 -c "
from huggingface_hub import hf_hub_download
import os

print('Downloading UNET...')
hf_hub_download(repo_id='samuelchristlie/Wan2.1-T2V-1.3B-GGUF', filename='Wan2.1-T2V-1.3B-Q8_0.gguf', local_dir='./models/unet')

print('Downloading Text Encoder...')
hf_hub_download(repo_id='Comfy-Org/Wan_2.1_ComfyUI_repackaged', filename='split_files/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors', local_dir='./')
os.rename('./split_files/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors', './models/clip/umt5_xxl_fp8_e4m3fn_scaled.safetensors')

print('Downloading VAE...')
hf_hub_download(repo_id='Comfy-Org/Wan_2.1_ComfyUI_repackaged', filename='split_files/vae/wan_2.1_vae.safetensors', local_dir='./')
os.rename('./split_files/vae/wan_2.1_vae.safetensors', './models/vae/wan_2.1_vae.safetensors')
"

echo ""
echo "✅ HOÀN TẤT TRIỂN KHAI!"
echo "👉 Để bắt đầu chạy ComfyUI, hãy sử dụng lệnh sau:"
echo "cd ~/AI_Video/ComfyUI && source venv/bin/activate && python main.py --lowvram --fp8_e4m3fn-text-enc"
