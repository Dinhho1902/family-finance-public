# Smart Family Finance System

Hệ thống quản lý tài chính cá nhân/gia đình thông minh, tích hợp Google Sheets làm cơ sở dữ liệu.

## Tính năng
- Quản lý Quỹ (Chi tiêu, Đầu tư, Tiết kiệm, Dự phòng).
- Quản lý Tài sản Đầu tư (Cổ phiếu, Crypto...).
- Quản lý Tiết kiệm Ngân hàng.
- Quản lý Vàng vật chất.
- Tự động phân bổ ngân sách dựa trên dòng tiền giao dịch.
- Dashboard trực quan với biểu đồ phân bổ và tiến độ mục tiêu.

## Công nghệ sử dụng
- **Framework**: Next.js 14 (App Router)
- **Styling**: TailwindCSS
- **Database**: Google Sheets (qua `google-spreadsheet`)
- **Container**: Docker & Docker Compose

## Hướng dẫn cài đặt

### 1. Chuẩn bị Google Sheets
- Tạo một file Google Sheets mới.
- Tạo các sheet với tiêu đề tương ứng: `Funds`, `Investments`, `Savings`, `Transactions`, `History`, `Gold`.
- Chia sẻ quyền chỉnh sửa cho Google Service Account của bạn.

### 2. Cấu hình môi trường
1. Sao chép file `.env.example` thành `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Điền các thông tin credentials từ Google Cloud Console vào `.env.local`.

### 3. Chạy ứng dụng

#### Sử dụng NPM:
```bash
npm install
npm run dev
```

#### Sử dụng Docker:
```bash
docker-compose up --build
```

Ứng dụng sẽ chạy tại `http://localhost:3000`.
