# DocMind · Đặc tả yêu cầu phần mềm

**Phiên bản 1.0 · 29/12/2026 · Đã chốt phạm vi MVP**

Phạm vi MVP cho một người, 10 tuần, 18–24 giờ mỗi tuần. Đây là yêu cầu mục tiêu, không phải báo cáo tính năng đã triển khai.

## Mục tiêu và phạm vi

Giúp sinh viên, người mới đi làm và người dùng phổ thông đọc tài liệu tiếng Việt, kiểm chứng câu trả lời và nhận diện điều khoản cần hỏi lại. Luồng ưu tiên là tải file riêng tư → xử lý → hỏi đáp trên một tài liệu → mở bằng chứng. ADMIN chỉ quản lý tài khoản USER.

Đọc cùng [kế hoạch MVP 10 tuần](../DocMind_MVP_10_tuan.md), [ERD](../ERD.md) và [schema Prisma](../../prisma/schema.prisma). Các lựa chọn sau buổi thảo luận thay thế đề xuất ban đầu khi khác nhau. Đặc biệt BR-08 dùng **20 MB, 100 trang PDF, 50 file và 1 GB mỗi USER** thay cho đề xuất 10 MB và 50 trang. Không áp giới hạn trang PDF cho DOCX.

Bộ đặc tả ghi nhận 38 quyết định gồm 31 quy tắc nghiệp vụ, 4 nhóm yêu cầu phi chức năng và 3 quyết định chi tiết về cách đo, hạn mức và giao diện. NFR-05 tổng hợp yêu cầu bảo mật đã có trong MVP. Các mã EX và AC mô tả tình huống cần kiểm thử.

## Cách dùng bộ đặc tả

| Tài liệu | Dùng khi |
| --- | --- |
| [Chức năng FR01–FR09](functional-requirements.md) | Xác định hành vi cần xây dựng |
| [Quy tắc BR-01–31](business-rules.md) | Tra điều kiện nghiệp vụ và hạn mức |
| [Phi chức năng](non-functional-requirements.md) | Đo hiệu năng, tương thích, chất lượng AI, phục hồi và bảo mật |
| [Phân quyền](permission-matrix.md) | Kiểm tra vai trò và quyền sở hữu |
| [Ngoại lệ](exception-handling.md) | Xử lý từ chối, mất kết nối và lỗi dữ liệu |
| [Nghiệm thu](acceptance-criteria.md) | Chuẩn bị dữ liệu giả và kết quả mong đợi |
| [Truy vết](traceability-matrix.md) | Tìm BR, AC và EX liên quan cho từng FR |

Ví dụ khi làm hỏi đáp, tra FR04 trong ma trận, đọc BR-14 và BR-15, kiểm tra AC-14, AC-15 và AC-34. Đối chiếu thêm quyền truy cập và hạn mức trước khi nghiệm thu.

## Lựa chọn tổ chức

Một SRS duy nhất dễ in nhưng khó cập nhật từng nhóm. Đã chọn phương án B gồm tám tài liệu liên kết để mỗi yêu cầu có một nơi định nghĩa và giữ mã tham chiếu ổn định. Khi thay đổi nghiệp vụ, cập nhật cả tiêu chí và ma trận.

## Ràng buộc và phạm vi loại trừ

Hai repo frontend và backend. React gọi NestJS. FastAPI xử lý AI nội bộ. PostgreSQL và pgvector lưu nghiệp vụ và đoạn truy xuất. File gốc nằm trong kho riêng. Không đánh đổi kiểm tra quyền hoặc nguồn để rút ngắn tiến độ.

Không OCR, PDF scan, hỏi nhiều tài liệu, so sánh, chia sẻ công khai, cộng tác, xuất Excel, nhắc hạn, thanh toán, app di động, thống kê nâng cao hoặc huấn luyện AI riêng. Hoãn OTP, quên mật khẩu và Refresh Token. Không xác thực giấy tờ hay tư vấn pháp lý.

## Đối chiếu thiết kế dữ liệu, chưa thay đổi database

- Bảng documents cần biểu diễn loại tài liệu, sự đồng ý và lý do xử lý thất bại. Đề xuất document_type, ai_consent_at và error_message. Cần bảo đảm tên duy nhất trong phạm vi chủ sở hữu.
- Tóm tắt cần liên kết từng ý với một hoặc nhiều đoạn. Đề xuất tách ý và liên kết nguồn hoặc lưu cấu trúc tương đương. Giữ nguyên bản cũ đến khi lưu bản mới hoàn chỉnh.
- Cần theo dõi lượt theo USER, ngày và loại tác vụ. Không suy số lượt từ số bản tóm tắt còn lưu. Phải tránh tính trùng khi retry hoặc vượt hạn mức khi gọi đồng thời.
- Kiểm tra chủ phiên trùng chủ file, nguồn cùng file với phiên hoặc phát hiện. Cần phối hợp hủy xử lý nền và dọn kho file bên ngoài database.
- Cách lưu, hàng đợi, nhà cung cấp AI, chỉ mục và thiết kế API chi tiết để nhóm triển khai đề xuất sau. Chưa yêu cầu dịch vụ hạ tầng mới.

## Quyết định đã duyệt ở câu 36 và 37

Ngày sử dụng tính theo giờ Việt Nam, đặt lại lúc 00:00, trả HTTP 429 khi hết lượt. Dùng MB và GB thập phân. So tên đã bỏ khoảng trắng đầu cuối, không phân biệt hoa thường và giữ phần mở rộng. File FAILED còn lưu vẫn tính hạn mức. Phương pháp đo và phân bổ tập đánh giá nằm trong phần cuối tài liệu phi chức năng.

## Phạm vi giao diện đã duyệt (câu 38)

Tablet hỗ trợ đầy đủ luồng USER. Mobile cho xem tóm tắt và phân tích đã lưu, không có thao tác tạo mới hoặc tạo lại hai loại kết quả này. Màn hình quản trị chỉ cung cấp trên desktop và laptop. Xem [ma trận NFR-02](non-functional-requirements.md) và [tiêu chí AC-N02](acceptance-criteria.md).
