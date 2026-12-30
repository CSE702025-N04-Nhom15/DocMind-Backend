# Bảo mật · Kiểm tra từ request đến nguồn trích dẫn

Nguồn chuẩn gồm [quyền](../requirements/permission-matrix.md), [BR](../requirements/business-rules.md), [EX](../requirements/exception-handling.md) và [AC-N05](../requirements/acceptance-criteria.md). Áp dụng cho cả ba ứng dụng. Các biện pháp dưới đây là yêu cầu triển khai, không phải kết quả audit.

## Xác thực và phiên

- BR-02–05 yêu cầu email hợp lệ, duy nhất, xác nhận trùng, mật khẩu ít nhất 8 ký tự có A–Z, a–z và 0–9. Kiểm tra hai phía. Chỉ lưu băm BCrypt. Không trả password_hash. Đăng ký chỉ tạo USER ACTIVE, không nhận role từ form. Sai thông tin đăng nhập dùng thông báo chung.
- NestJS xác minh JWT Access Token bằng cấu hình tin cậy, kiểm tra chữ ký, hạn và định danh. Hạn 24 giờ, không tự gia hạn, refresh, OTP hoặc khôi phục mật khẩu trong MVP.
- Dùng cookie HttpOnly. Production dùng HTTPS và Secure. Đề xuất SameSite=Lax, Path=/api, không mở rộng Domain, tuổi cookie không vượt hạn JWT. Không trả token qua JSON, không lưu trong LocalStorage, SessionStorage hay state JS.
- Bảo vệ request đổi trạng thái kể cả login và logout trước CSRF. Dùng cơ chế chống CSRF được kiểm chứng và kiểm tra origin hợp lệ. SameSite chỉ là một lớp. Không thay đổi trạng thái qua GET. Không mở CORS tùy ý kèm credentials. Thống nhất phương thức truyền CSRF giữa client và API trước triển khai.
- `GET /api/users/me` khôi phục hồ sơ. `POST /api/auth/logout` xóa cookie bằng tên và phạm vi khớp lúc cấp. Cho phép dọn phiên kể cả khi tài khoản bị khóa mà không cấp quyền nghiệp vụ. Dọn state phía client. Nếu logout lỗi, không tuyên bố cookie đã bị xóa. JWT đã sao chép không tự bị thu hồi.

## Kiểm tra quyền

1. Xác minh danh tính. Thiếu hoặc sai JWT trả 401. Tra trạng thái và quyền hiện tại mỗi request cần xác thực. JWT còn hạn nhưng LOCKED trả 403.
2. ADMIN chỉ quản lý tài khoản USER theo BR-23, không được khóa ADMIN, đọc file, chat, dung lượng hoặc số file. USER chỉ dùng dữ liệu của mình. Không dựa vào route frontend.
3. Lấy chủ từ principal, không từ body. Giới hạn mọi truy vấn đọc, ghi, đếm, tải xuống, retry, xóa theo chủ và tài nguyên. Tài liệu của người khác và tài liệu không tồn tại cùng trả 404 DOCUMENT_NOT_FOUND.
4. Kiểm tra phiên thuộc chủ và file, tin nhắn thuộc phiên, nguồn thuộc đúng file của phiên hoặc kết quả. Kiểm tra lại khi mở nguồn và khi tác vụ trả về. Không dùng UUID khó đoán thay cho kiểm tra quyền.
5. Áp dụng [quyền SQL](database-convention.md) và [cô lập RAG](ai-service-convention.md). Không cấp quyền toàn bộ DB cho FastAPI. Không để trình duyệt gọi trực tiếp FastAPI.

## Upload và vòng đời

- Đồng ý AI mặc định trống cho từng file. Xác minh loại và đồng ý trước khi lưu hay chuyển dữ liệu. Không có chế độ chỉ lưu. GENERAL, RENTAL_CONTRACT, INTERNSHIP_CONTRACT, LABOR_CONTRACT do USER chọn. Chỉ đổi tên sau upload.
- Một request đúng một file. Kiểm tra kích thước, chữ ký và khả năng đọc thực, không tin đuôi hoặc MIME. Giới hạn giải nén DOCX. Tối đa 20 MB, PDF 100 trang, không áp giới hạn trang PDF cho DOCX. Mỗi USER tối đa 50 file và 1 GB, đơn vị thập phân. Tính cả FAILED và file đang xử lý.
- Sinh file key phía server, giới hạn trong kho riêng, chặn thoát thư mục, không public volume hay dùng tên gốc làm đường dẫn. Kiểm tra quyền trước khi stream. Không phục vụ nội dung không tin cậy như HTML.
- Xác nhận xóa rồi chặn truy cập ngay, ngăn ghi muộn, dọn cả file và dữ liệu liên quan. Không giải phóng hạn mức trước khi dọn thành công. Khóa tài khoản không xóa dữ liệu.

## Đồng ý và hạn mức AI

NestJS kiểm tra consent, quyền và READY trước AI tương tác. GENERAL không phân tích. Chỉ truyền nội dung cần thiết. Tài liệu không được điều khiển quyền, câu lệnh hệ thống hay công cụ.

| Tác vụ mỗi USER mỗi ngày | Hạn mức |
| --- | ---: |
| Hỏi đáp | 30 |
| Tóm tắt kể cả tạo lại | 5 |
| Phân tích kể cả tạo lại | 5 |

Đổi ngày lúc 00:00 Asia/Ho_Chi_Minh, không cộng dồn. Chặn đúng loại bằng HTTP 429 trước khi gọi AI. Kiểm soát đồng thời và chống tính trùng retry. Thành công kể cả thiếu căn cứ tính một lượt. Lỗi kỹ thuật, timeout và đọc lại không tính. Không suy số lượt từ số bản lưu. Giữ kết quả cũ khi tạo lại thất bại.

## Secret và log

Dùng cấu hình runtime riêng mỗi môi trường, chỉ commit placeholder. Không log header, cookie, URL chứa tham số riêng, email, tên file, prompt, nội dung hoặc lỗi thô từ SDK. Áp dụng cả interceptor, ORM, tracing và test snapshot.

```ts
// Sai
logger.error({ request, error });

// Đúng với các trường do hệ thống kiểm soát
logger.warn({ event: 'ai_timeout', requestId, durationMs, attempt });
```

Kiểm tra bằng hai USER giả và ADMIN. Gọi trực tiếp API bỏ qua UI, thử CSRF thiếu hoặc sai, JWT hết hạn, khóa sau đăng nhập, nguồn khác file và log chứa chuỗi đánh dấu giả. Xác nhận cả trạng thái DB, kho file và dữ liệu thực sự gửi tới provider.
