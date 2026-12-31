# REST API · Hợp đồng công khai và nội bộ

Đọc [SRS](../requirements/SRS.md), [ngoại lệ](../requirements/exception-handling.md) và [phân quyền](../requirements/permission-matrix.md). Đây là quy ước cho API nghiệp vụ. Tra Swagger `/api/docs/`, source và test để xác định endpoint đã có.

## Request

- Dùng prefix `/api`, danh từ số nhiều dạng kebab-case, ví dụ `GET /api/documents/:id`. Giữ route đã chốt như `POST /api/auth/login` và `PATCH /api/admin/users/:id/status`. Không tự thêm version hay đổi URL.
- GET chỉ đọc, POST tạo hoặc kích hoạt tác vụ, PATCH chỉ cập nhật trường cho phép, DELETE xóa có kiểm tra quyền. Không gửi body cho GET. Không đưa token hay nội dung file lên URL.
- JSON UTF-8, field camelCase, enum theo hợp đồng, UUID dạng chuỗi, thời điểm ISO 8601 UTC có Z. Phân biệt thiếu trường và null. Từ chối trường ghi ngoài DTO, không tin userId từ client.
- Upload dùng multipart/form-data đúng một file, loại đã chọn và đồng ý rõ ràng theo BR-08/09/24/28/31. Không nhận đường dẫn kho. Download kiểm tra quyền rồi mới mở stream.
- JWT qua cookie và CSRF theo [security](security-convention.md). API nội bộ NestJS → FastAPI dùng schema riêng, xác minh nguồn gọi, phạm vi và kiểu trả về. Không chuyển tiếp trực tiếp lỗi provider.

## JSON trả về

Ví dụ độc lập với dữ liệu giả, theo thứ tự chi tiết, danh sách và lỗi.

```json
{"data":{"id":"00000000-0000-4000-8000-000000000001","status":"READY"}}
```

```json
{"data":[],"meta":{"page":1,"pageSize":10,"totalItems":0,"totalPages":0}}
```

```json
{"error":{"code":"VALIDATION_ERROR","message":"Dữ liệu không hợp lệ.","details":[{"field":"email","message":"Email không đúng định dạng."}]}}
```

- Bọc JSON thành công đúng một lần bằng `data`, chỉ thêm `meta` cho phân trang. Lỗi có `error.code` ổn định và `error.message` tiếng Việt an toàn. `details` tùy chọn, công bố kiểu theo từng lỗi. Client phân nhánh bằng code.
- Giữ nguyên `GET /api/health` trả `{"api":"ok","ai":"ok"}` hoặc ai bằng `unavailable`. Không bọc Swagger, stream, file hoặc 204. Không ghi JSON lần hai nếu stream đã gửi header.
- Sai khi trả HTTP 200 với `{"success":false}` cho timeout. Đúng khi trả 504 và `AI_TIMEOUT`. Thiếu bằng chứng hợp lệ là 200, trả lời trung thực, gợi ý xác nhận, không tạo nguồn giả và tính một lượt theo BR-15/26.

## Phân trang và lọc

Đề xuất mặc định cho endpoint mới, ghi giá trị thật trong Swagger trước khi tích hợp. `page` bắt đầu từ 1, `pageSize` mặc định 10, tối đa 50. `page` và `pageSize` phải là số nguyên dương trong giới hạn. `totalPages = ceil(totalItems / pageSize)`. Trang vượt cuối trả mảng rỗng và meta đúng.

Áp điều kiện chủ, quyền và lọc giống nhau cho truy vấn đếm và lấy hàng. USER lọc tài liệu theo tên. ADMIN chỉ tìm email USER và lọc ACTIVE/LOCKED. Nếu cho phép sort, ánh xạ `sortBy` qua danh sách trường công khai, `sortOrder` chỉ asc/desc. Thêm id làm khóa phụ ổn định. Không ghép trực tiếp tên cột từ request vào SQL.

## HTTP và mã lỗi

Giữ 401 cho xác thực không hợp lệ, 403 cho JWT tài khoản khóa và 429 khi hết lượt theo SRS. Các ánh xạ còn lại là chuẩn kỹ thuật đề xuất cho endpoint mới, không tự đổi hợp đồng đang chạy.

| HTTP | Cách dùng và mã ví dụ | Đối chiếu |
| --- | --- | --- |
| 200, 201 | Đọc hoặc cập nhật có body, tạo tài nguyên hoàn tất | FR01–09 |
| 202, 204 | Đã nhận công việc nền, thành công không body | BR-30, FR02 |
| 400 | VALIDATION_ERROR cho input, mật khẩu, loại sai hoặc nhiều file | EX-01/04/08/09 |
| 401 | AUTH_INVALID_CREDENTIALS dùng thông báo chung, AUTH_TOKEN_INVALID, AUTH_TOKEN_EXPIRED | EX-05 |
| 403 | AUTH_FORBIDDEN, ACCOUNT_LOCKED, CSRF_INVALID, từ chối phân tích GENERAL | EX-07/17 |
| 404 | DOCUMENT_NOT_FOUND cho cả không tồn tại và chéo chủ | EX-07 |
| 409 | AUTH_EMAIL_ALREADY_EXISTS, DOCUMENT_TITLE_ALREADY_EXISTS, DOCUMENT_NOT_READY, xung đột retry | EX-03/10/12 |
| 413, 415 | DOCUMENT_FILE_TOO_LARGE, DOCUMENT_UNSUPPORTED_FORMAT | EX-02/08 |
| 422 | DOCUMENT_PAGE_LIMIT_EXCEEDED, DOCUMENT_AI_CONSENT_REQUIRED | EX-08/13 |
| 429 | AI_QUOTA_EXCEEDED, chặn đúng loại, vẫn cho xem bản lưu | EX-14 |
| 500 | INTERNAL_ERROR cho lỗi ngoài dự kiến | Không lộ chi tiết |
| 502 | AI_INVALID_CITATION khi kết quả phụ thuộc không thể xác thực | EX-15 |
| 503, 504 | AI_SERVICE_UNAVAILABLE, AI_TIMEOUT | EX-16 |

EX-06 không mở route khôi phục. EX-11 không báo đã dọn xong nếu còn lỗi. EX-02 phát hiện sau tiếp nhận chuyển FAILED, không sửa hồi tố response upload.

## Review hợp đồng

1. Global Exception Filter ánh xạ lỗi domain đã biết, dùng lỗi chung cho trường hợp khác. Không lộ stack, SQL, file key hoặc response thô.
2. Swagger ghi request, cookie, CSRF, validation, status, schema lỗi, meta và ví dụ giả. Kiểm tra OpenAPI thực tế khớp JSON, kể cả generic envelope.
3. Đánh giá route, DTO, enum, nullability, lỗi và consumer React, NestJS, FastAPI. Hỏi trước thay đổi phá tương thích. Thêm test hợp đồng, cập nhật tài liệu và phối hợp [hai repo](git-convention.md).
