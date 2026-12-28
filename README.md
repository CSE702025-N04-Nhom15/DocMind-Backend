# DocMind backend
NestJS phục vụ /api, FastAPI chỉ dùng nội bộ. Bản nền tuần 1 có kiểm tra kết nối, Swagger và schema 8 bảng. Chưa có API tài khoản, xử lý tài liệu hay mô hình AI.

## Chạy cả hệ thống trên máy phát triển
Đặt frontend và backend cạnh nhau. Mở Docker Desktop ở chế độ Linux containers. Từ backend chạy PowerShell với Node 22.12+.

```powershell
if (!(Test-Path .env)) {
  $pw = node -p "require('crypto').randomBytes(24).toString('hex')"
  (Get-Content .env.example).Replace('replace_with_random_hex',$pw) | Set-Content .env -Encoding ascii
}
docker compose up -d --build
docker compose ps
```

Mở http://localhost:5173 và http://localhost:3000/api/docs. Nếu API đang khởi động, nhấn Kiểm tra lại. Xem log bằng `docker compose logs api`. Dừng bằng `docker compose down` để giữ dữ liệu. Giữ nguyên mật khẩu khi tái sử dụng volume. Không commit .env hay file người dùng.

## Phát triển không dùng container ứng dụng
Sau khi tạo .env như trên, dừng stack rồi chạy từ backend.

```powershell
docker compose up -d --wait db
npm ci
npm run db:deploy
npm test
npm run build
npm run dev
```

Trong terminal khác, từ backend/ai-service dùng Python 3.12.

```powershell
py -3.12 -m venv .venv
.venv/Scripts/python.exe -m pip install -r requirements.lock
.venv/Scripts/python.exe -m pytest
.venv/Scripts/python.exe -m uvicorn app.main:app --reload
```

GET /api/health báo kết nối NestJS và FastAPI. Kiểm tra database riêng bằng `npx prisma migrate status`. Vector chưa ấn định số chiều. Khi chọn mô hình, tạo migration tương ứng trước khi lập chỉ mục.

Nghiệp vụ nằm trong src/modules, kết nối dịch vụ ngoài trong src/integrations. Chỉ NestJS được tiếp nhận yêu cầu người dùng. AI chỉ đọc volume file. Các thư mục .gitkeep dự trữ cho các tuần tiếp theo.

PostgreSQL dùng cổng 15432 trên máy. Sau khi build cả hai repo và cài Python, chạy từ backend để thử liên thông bằng các tiến trình tạm.

    ai-service/.venv/Scripts/python.exe infra/scripts/smoke.py
