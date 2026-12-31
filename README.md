# DocMind Backend

Backend cung cấp xác thực, quản trị tài khoản USER, kiểm tra kết nối, Swagger, dịch vụ FastAPI và schema 8 bảng. Tải tài liệu và hỏi đáp AI chưa triển khai. [Mã nguồn frontend](https://github.com/CSE702025-N04-Nhom15/DocMind-Frontend)

## Xác thực và quản trị

Nếu đã có `.env`, giữ nguyên cấu hình cũ và bổ sung `JWT_SECRET` ngẫu nhiên riêng (tối thiểu 32 byte, tạo bằng `node -p "require('crypto').randomBytes(32).toString('hex')"`) cùng `APP_ORIGIN=http://localhost:5173`. Dùng đúng origin trình duyệt, không có dấu / cuối. Production cần `NODE_ENV=production` và origin HTTPS. Không đưa khóa ký vào frontend.

Sau khi build và có schema, để khởi tạo ADMIN, cấu hình tạm `ADMIN_EMAIL`, `ADMIN_PASSWORD` rồi chạy `npm run db:seed` trong backend với DATABASE_URL đúng môi trường. Gỡ hai biến ADMIN sau khi seed. Script chỉ tạo ADMIN nếu email chưa tồn tại, giữ nguyên ADMIN cũ và báo lỗi khi trùng USER. Không tự chạy lúc khởi động.

React gọi cùng origin qua proxy `/api`. Với POST và PATCH, gửi header `X-DocMind-CSRF: 1` và để trình duyệt gửi Origin. API đối chiếu cả hai, không bật CORS. Khi thử Swagger, truy cập qua proxy của frontend. Cookie `docmind_session` có HttpOnly, Path=/api, SameSite=Lax, Secure khi dùng HTTPS. JWT hết hạn sau 24 giờ, không refresh. Logout xóa cookie, không thu hồi bản JWT đã sao chép.

| Route | Hợp đồng |
| --- | --- |
| POST /api/auth/register | email, password, confirmPassword. 201 USER ACTIVE, không tạo phiên. 409 AUTH_EMAIL_ALREADY_EXISTS |
| POST /api/auth/login | email, password. 200 hồ sơ và Set-Cookie. 401 AUTH_INVALID_CREDENTIALS hoặc 403 ACCOUNT_LOCKED |
| POST /api/auth/logout | 204 kể cả khi phiên không hợp lệ |
| GET /api/users/me | 200 hồ sơ gồm id, email, role, status, createdAt. 401 JWT sai/hết hạn, 403 ACCOUNT_LOCKED |
| GET /api/admin/users | ADMIN tìm theo email, status, page (1), pageSize (10, tối đa 50). Chỉ USER, trả data và meta |
| PATCH /api/admin/users/:id/status | ADMIN gửi status ACTIVE hoặc LOCKED, trả 204. 404 USER_NOT_FOUND nếu đích không phải USER |

Route mới mặc định bị chặn. Dùng `@Access('USER')` cho nghiệp vụ tài liệu và kiểm tra chủ sở hữu trong truy vấn. ADMIN không kế thừa quyền USER. Định dạng phản hồi theo [quy ước API](docs/conventions/api-convention.md).

## Tài liệu dự án

- [Kế hoạch MVP 10 tuần](docs/DocMind_MVP_10_tuan.md)
- [Đặc tả yêu cầu SRS v1.0](docs/requirements/SRS.md) và [ma trận truy vết](docs/requirements/traceability-matrix.md)
- [ERD và các ràng buộc dữ liệu](docs/ERD.md)
- [Báo cáo ERD, luồng AI và 30 câu hỏi kiểm thử](docs/reports/DocMind_Bao_cao_ERD_RAG.md)

## Chuẩn bị

Các lệnh dưới đây dùng PowerShell trên Windows. Cài Git và Node.js 22 LTS từ 22.13 hoặc 24 LTS kèm npm. Nếu chạy toàn hệ thống, mở Docker Desktop ở chế độ Linux containers với Docker Compose v2 trở lên. Chỉ cần cài Python 3.12 trên máy khi chạy FastAPI ngoài Docker.

### Hook và CI (P1)

Sau khi clone, chạy `npm ci` ở gốc repo để cài devDependencies và kích hoạt Husky qua `prepare`. Nếu đã có dependency, dùng `npm run prepare` để kích hoạt lại. Kiểm tra `git config --get core.hooksPath` trả về `.husky/_`. Không commit thư mục sinh tự động `.husky/_`.

Trước commit, [hook](.husky/pre-commit) chạy `npm run check:staged`. Có thể chạy lệnh này thủ công sau khi stage. Xem [phạm vi file](lint-staged.config.mjs). ESLint và Prettier kiểm tra các file phù hợp. Không dùng cờ tự sửa. Nếu một file có cả thay đổi đã stage và chưa stage, hook dừng trước khi lint để giữ nguyên hai phần. Hãy tách phần chưa muốn commit ra an toàn hoặc chỉ stage toàn bộ file khi muốn đưa tất cả thay đổi của file đó vào commit. Tránh sửa file khi hook đang chạy. Nếu lỗi, sửa đúng file, xem diff rồi stage lại phần cần thiết.

Để kiểm tra Python trong app và tests, chuẩn bị `ai-service/.venv` và cài `requirements-dev.txt` theo hướng dẫn P0. Hook chạy Ruff check và format --check bằng executable của venv trên Windows hoặc Linux/macOS. Không dùng Ruff toàn máy.

[GitHub Actions](.github/workflows/ci.yml) chạy khi push và khi có pull request, tắt Husky trên runner. Ba job độc lập kiểm tra NestJS (Prisma validate/generate, lint, format, Jest, build), FastAPI (Ruff và Pytest) và PostgreSQL 16 có pgvector. Job database chỉ deploy migration vào service tạm của runner, kiểm tra trạng thái và chạy test timestamp có rollback. Không truyền DATABASE_URL của môi trường thật vào job này. CI không deploy ứng dụng và không tự cấu hình quy tắc chặn merge.

### Kiểm tra chất lượng code (P0)

Sau `npm ci`, chạy từ thư mục backend. ESLint kiểm tra TypeScript có thông tin kiểu trong src và test. Prettier kiểm tra các thư mục đó và một số file cấu hình. EditorConfig đặt UTF-8, LF và quy tắc thụt dòng trong editor có hỗ trợ.

~~~powershell
npm run lint
npm run format:check
npm test
npm run build
~~~

Dùng `npm run format` để ghi lại định dạng trong phạm vi script, rồi xem diff. Với Markdown, dùng Prettier cho từng file được chọn để tránh sửa hàng loạt. Không cần cài ESLint hoặc Prettier toàn máy.

Ruff chỉ dùng khi phát triển AI Service. Từ backend sau khi tạo môi trường ảo theo hướng dẫn bên dưới, dùng bộ dependency dev bao gồm requirements.lock và Ruff. Docker vẫn dùng requirements.lock.

~~~powershell
Push-Location ai-service
.venv/Scripts/python.exe -m pip install -r requirements-dev.txt
.venv/Scripts/python.exe -m ruff check app tests
.venv/Scripts/python.exe -m ruff format --check app tests
.venv/Scripts/python.exe -m pytest
Pop-Location
~~~

Muốn ghi định dạng Python, bỏ `--check` trong lệnh Ruff format.

### Tải mã nguồn lần đầu

Mở PowerShell tại thư mục bạn muốn dùng làm nơi chứa dự án. Nếu đã có hai repo, bỏ qua bước clone.

```powershell
git clone https://github.com/CSE702025-N04-Nhom15/DocMind-Backend.git backend
git clone https://github.com/CSE702025-N04-Nhom15/DocMind-Frontend.git frontend
```

Giữ hai thư mục cùng cấp. Tham số cuối mỗi lệnh đặt tên thư mục trên máy, vì `backend/docker-compose.yml` tìm giao diện tại `../frontend`.

```text
DocMind/
├── backend/    # NestJS, FastAPI, Prisma, Docker Compose
└── frontend/   # React, Vite
```

## Kiến trúc

```mermaid
flowchart LR
    Browser[Trình duyệt] --> Web[React và Vite · 5173]
    Web -->|/api| API[NestJS · 3000]
    API -->|/health| AI[FastAPI · 8000]
    API -->|Prisma migrate deploy| DB[(PostgreSQL và pgvector)]
```

Trang chủ kiểm tra kết nối API và dịch vụ AI. Kết quả này chưa kiểm tra database hay mô hình ngôn ngữ.

## Chạy nhanh bằng Docker Compose

Từ thư mục chứa hai repo, chạy đoạn sau. Nếu đang ở trong `backend`, bỏ qua dòng đầu. Lệnh tạo mật khẩu ngẫu nhiên chỉ chạy khi chưa có `.env`.

```powershell
Set-Location backend
if (!(Test-Path .env)) {
  $pw = node -p "require('crypto').randomBytes(24).toString('hex')"
  if (!$pw) { throw 'Không tạo được mật khẩu. Kiểm tra Node.js.' }
  $jwt = node -p "require('crypto').randomBytes(32).toString('hex')"
  if (!$jwt) { throw 'Không tạo được khóa JWT.' }
  (Get-Content .env.example).Replace('replace_with_random_hex',$pw).Replace('JWT_SECRET=',"JWT_SECRET=$jwt") | Set-Content .env -Encoding ascii
}
docker compose config -q
docker compose up -d --build
docker compose ps
```

Đợi `db` báo `healthy` và các dịch vụ `api`, `ai`, `web` chạy. API tự áp dụng migration khi khởi động trong Docker.

| Kiểm tra | Kết quả mong đợi |
| --- | --- |
| [Giao diện](http://localhost:5173) | API và dịch vụ AI đang hoạt động |
| [Trạng thái](http://localhost:3000/api/health) | `{"api":"ok","ai":"ok"}` |
| [Swagger](http://localhost:3000/api/docs/) | Danh sách API |
| `docker compose exec db pg_isready -U docmind -d docmind` | `accepting connections` |

Để dừng và giữ dữ liệu, chạy `docker compose down`. Volume `database` giữ PostgreSQL, `uploads` dành cho file riêng tư. AI chỉ có quyền đọc volume này. Tránh dùng `down -v` nếu cần giữ dữ liệu.

## Chạy khi phát triển

Tạo `backend/.env` như trên. Nếu đang chạy toàn bộ bằng Compose, chạy `docker compose down` trước để giải phóng cổng. Mở ba terminal từ thư mục chứa hai repo.

**Terminal 1 — PostgreSQL và NestJS**

```powershell
Set-Location backend
docker compose up -d --wait db
npm ci
npm run db:deploy
npx prisma migrate status
npm run dev
```

**Terminal 2 — FastAPI**

```powershell
Set-Location backend/ai-service
py -3.12 -m venv .venv
.venv/Scripts/python.exe -m pip install -r requirements.lock
.venv/Scripts/python.exe -m uvicorn app.main:app --reload
```

**Terminal 3 — [Frontend](https://github.com/CSE702025-N04-Nhom15/DocMind-Frontend#readme)**

```powershell
Set-Location frontend
npm ci
npm run dev
```

Những lần sau có thể bỏ qua cài dependency nếu tệp khóa không đổi. Dừng từng tiến trình bằng Ctrl+C. Chạy `docker compose stop db` trong backend để dừng database.

## Biến môi trường

Giữ `.env` trên máy. Chỉ commit [.env.example](.env.example) chứa giá trị mẫu.

| Biến | Khi chạy trên máy | Khi chạy Compose |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | Mật khẩu ngẫu nhiên, giữ nguyên khi dùng lại volume | Dùng khi tạo database và URL nội bộ |
| `DATABASE_URL` | `postgresql://docmind:<password>@127.0.0.1:15432/docmind` với cùng mật khẩu | Compose tạo URL trỏ đến `db:5432` |
| `AI_URL` | `http://127.0.0.1:8000` | `http://ai:8000`, chỉ truy cập nội bộ |
| `PORT` | `3000`, cổng NestJS | Compose dùng cổng 3000 |

## Cấu trúc mã nguồn

| Đường dẫn | Trách nhiệm |
| --- | --- |
| `src/main.ts`, `src/app.module.ts` | Khởi động NestJS, Swagger, endpoint trạng thái |
| `src/integrations/ai/` | Gọi FastAPI và xử lý lỗi kết nối |
| `src/modules/` | Dành cho auth, users, documents, chat, summaries, analysis, admin |
| `src/common/`, `src/config/`, `src/database/` | Dành cho xử lý dùng chung, cấu hình và truy cập dữ liệu |
| `ai-service/app/` | FastAPI, các thư mục dành cho đọc file, chia đoạn, embedding, truy xuất và RAG |
| `prisma/` | Schema và migration PostgreSQL. Số chiều vector sẽ chốt khi chọn mô hình |
| `storage/uploads/` | Thư mục dự kiến cho file riêng tư khi chạy local, Git bỏ qua nội dung |
| `test/`, `ai-service/tests/` | Jest và Pytest |
| `infra/scripts/`, `docs/` | Kiểm tra liên thông, thiết kế và kế hoạch |

## Kiểm thử

Sau khi cài thư viện cả hai repo và Python, chạy từ `backend`. Script cuối tự khởi động và dừng các tiến trình thử nghiệm trên cổng 13000, 15173 và 18000.

```powershell
npm test
npm run build
npm --prefix ../frontend run build
Push-Location ai-service
.venv/Scripts/python.exe -m pytest
Pop-Location
ai-service/.venv/Scripts/python.exe infra/scripts/smoke.py
```

## Xử lý lỗi

| Hiện tượng | Cách xử lý |
| --- | --- |
| Không tìm thấy build context frontend | Từ backend chạy `Test-Path ../frontend/Dockerfile`. Nếu trả về False, kiểm tra tên và vị trí thư mục clone. |
| Compose báo thiếu mật khẩu | Kiểm tra `backend/.env` đã tạo và đã thay cả hai chỗ chứa `replace_with_random_hex`. |
| Prisma báo lỗi xác thực | Kiểm tra mật khẩu trong URL khớp mật khẩu tạo volume ban đầu. Đổi biến môi trường không tự đổi mật khẩu trong database đã có. |
| Database chưa sẵn sàng | Xem `docker compose logs --tail 50 db` và đợi trạng thái healthy. Cổng máy là 15432, cổng container là 5432. |
| Cổng đã bị chiếm | Kiểm tra `docker compose ps` và `Get-NetTCPConnection -State Listen -LocalPort 3000,5173,15432`. Dừng bản chạy trùng trước khi thử lại. |
| AI chưa sẵn sàng | Xem `docker compose logs --tail 50 ai api` hoặc mở http://127.0.0.1:8000/health nếu chạy Python trực tiếp. |
