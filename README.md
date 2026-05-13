# Leonardo AI Clone (MVP) 🚀

Dự án này là phiên bản thu nhỏ (Minimum Viable Product) của một nền tảng tạo Video bằng AI chuyên nghiệp tương tự như Leonardo AI. Hệ thống được xây dựng để chạy Local trên phần cứng cá nhân (được tối ưu hóa cho card đồ họa NVIDIA RTX 3060 12GB VRAM).

Trái tim của hệ thống sử dụng mô hình tạo video tân tiến nhất hiện nay là **Wan2.1 (Text-to-Video 1.3B)**.

---

## 🏗 Kiến Trúc Hệ Thống

Hệ thống được thiết kế theo mô hình Client - Server - AI Engine với 3 thành phần độc lập kết nối với nhau:

1. **Frontend (Next.js 14 + TailwindCSS)**: 
   - Giao diện người dùng đồ họa (GUI) sang trọng, tích hợp Dark Mode.
   - Cung cấp tính năng nhập Prompt, chọn cấu hình, xem trước Video và thao tác với các template.
   - Chạy tại: `http://127.0.0.1:3000`

2. **Backend / Middleware (FastAPI + Python)**:
   - Đóng vai trò cầu nối (API Gateway). Nhận request từ Web, dịch thành định dạng JSON chuẩn mà AI Engine có thể hiểu được.
   - Quản lý trạng thái Job và mở luồng WebSocket để truyền % tiến trình (progress bar) theo thời gian thực về lại cho Frontend.
   - Chạy tại: `http://127.0.0.1:8000`

3. **AI Engine (ComfyUI)**:
   - "Lò phản ứng" đồ họa thực thụ. Nó nhận lệnh từ Backend qua API nội bộ (`/prompt`), load mô hình Wan2.1 và bắt đầu vắt kiệt sức mạnh của RTX 3060 để sinh ra các khung hình video.
   - Chạy tại: `http://127.0.0.1:8188`

---

## 📂 Cấu Trúc Thư Mục

```text
~/Desktop/Test/
│
├── AI_Video/ComfyUI/               # AI Engine (Nơi xử lý đồ họa nặng)
│   ├── models/unet                 # Chứa model Wan2.1-T2V-1.3B-Q8_0.gguf
│   ├── models/clip                 # Chứa text encoder (fp8)
│   └── models/vae                  # Chứa VAE model
│
├── leonardo_clone/                 # Dự án Web App (Nơi bạn đang đứng)
│   ├── backend/                    # Mã nguồn FastAPI
│   │   ├── main.py                 # File xử lý logic API và WebSocket chính
│   │   └── venv/                   # Môi trường ảo Python của Backend
│   │
│   ├── frontend/                   # Mã nguồn Next.js
│   │   ├── app/page.tsx            # Giao diện chính của Web (React Component)
│   │   └── package.json            # Danh sách thư viện Node.js
│   │
│   ├── start_mvp.sh                # Script tự động bật Backend & Frontend
│   └── README.md                   # File tài liệu này
│
├── deploy_wan2.1.sh                # Script cài đặt ban đầu (Chỉ chạy 1 lần)
└── start_comfyui.sh                # Script bật nhanh AI Engine (ComfyUI)
```

---

## 🛠 Hướng Dẫn Sử Dụng

### Bước 1: Khởi động AI Engine (Bắt buộc)
Trước khi làm gì khác, "lò phản ứng" AI phải được nổ máy. Mở Terminal và chạy:
```bash
cd ~/Desktop/Test
./start_comfyui.sh
```
> Giữ nguyên cửa sổ Terminal này để ComfyUI liên tục chạy ngầm.

### Bước 2: Khởi động Giao diện Web
Mở một Terminal MỚI (tab thứ 2) và chạy script tự động:
```bash
cd ~/Desktop/Test/leonardo_clone
./start_mvp.sh
```
Script này sẽ tự động bật trạm trung chuyển API (cổng 8000) và giao diện Web (cổng 3000).

### Bước 3: Trải nghiệm
- Mở trình duyệt web và truy cập: **[http://127.0.0.1:3000](http://127.0.0.1:3000)**
- Tại đây, bạn có thể gõ Prompt, tùy chỉnh thông số Advanced, bấm nút `Generate (Local)`.
- Thanh % sẽ chạy và khi đạt 100%, video sinh ra sẽ được phát tự động.

---

## ⚙️ Cơ Chế Hoạt Động (Dành cho Dev)

1. Khi User bấm **Generate**: Frontend gọi API `POST /api/generate` (FastAPI).
2. FastAPI xây dựng `workflow` chứa mã ID của các Node trong ComfyUI (Node 3 là Sampler, Node 37 là UnetLoaderGGUF, Node 47 là SaveWEBM...). 
3. FastAPI bắn POST request tới `http://127.0.0.1:8188/prompt`.
4. FastAPI mở liên tục WebSocket tới ComfyUI để lắng nghe các event `progress` và `executed`. Khi bắt được % tải, nó bắn ngược Websocket về lại Frontend (Next.js).
5. Khi ComfyUI báo `executed` (Xong), FastAPI sẽ gọi `/history` của ComfyUI để bóc tách cái Tên File WEBM vừa xuất ra. Cuối cùng trả link xem trực tiếp `http://127.0.0.1:8188/view?filename=...` cho Frontend phát video.
