#!/bin/bash

# ==========================================
# LEONARDO AI CLONE MVP - STARTUP SCRIPT
# ==========================================

echo "====================================="
echo "🚀 Khởi động Leonardo AI Clone (MVP)"
echo "====================================="

# 1. Cài đặt Backend
echo "📦 [1/4] Đang cài đặt Backend (FastAPI)..."
cd ~/Desktop/Test/leonardo_clone/backend
python3 -m venv venv
source venv/bin/activate
pip install fastapi uvicorn websockets httpx pydantic > /dev/null 2>&1
echo "✅ Backend đã sẵn sàng."

# 2. Cài đặt Frontend
echo "📦 [2/4] Đang cài đặt Frontend (Next.js)..."
cd ~/Desktop/Test/leonardo_clone/frontend
npm install > /dev/null 2>&1
echo "✅ Frontend đã sẵn sàng."

# 3. Khởi động Backend ngầm
echo "🌐 [3/4] Đang bật trạm trung chuyển API (Cổng 8000)..."
cd ~/Desktop/Test/leonardo_clone/backend
source venv/bin/activate
nohup uvicorn main:app --host 127.0.0.1 --port 8000 > backend_log.txt 2>&1 &
BACKEND_PID=$!

# 4. Khởi động Frontend
echo "💻 [4/4] Đang bật giao diện Web (Cổng 3000)..."
cd ~/Desktop/Test/leonardo_clone/frontend
npm run dev &
FRONTEND_PID=$!

echo "====================================="
echo "🎉 HỆ THỐNG ĐÃ CHẠY THÀNH CÔNG!"
echo "👉 Truy cập giao diện: http://127.0.0.1:3000"
echo "====================================="
echo "Nhấn Ctrl+C để tắt toàn bộ hệ thống."

# Đợi để tắt hệ thống khi nhấn Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
