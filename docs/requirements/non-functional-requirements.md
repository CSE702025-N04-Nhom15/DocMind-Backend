# Yêu cầu phi chức năng

[DocMind MVP](SRS.md) · [Ma trận truy vết](traceability-matrix.md)

## NFR-01 · Hiệu năng

NFR-01.01 API thông thường ≤ 2 giây, .02 đăng ký và đăng nhập ≤ 2 giây, .03 hỏi đáp ≤ 15 giây, .04 tóm tắt ≤ 60 giây, .05 phân tích ≤ 90 giây, .06 xử lý PDF 100 trang ≤ 5 phút, .07 chịu tải 20 người dùng đồng thời.

## NFR-02 · Tương thích

Hỗ trợ Chrome, Edge và Firefox trên web. Phân nhóm theo chiều rộng vùng hiển thị của trình duyệt, tính bằng CSS px. Mỗi chức năng vẫn tuân theo [quyền tài khoản](permission-matrix.md).

| Chức năng | Mobile dưới 768 px | Tablet từ 768 đến dưới 1024 px | Desktop/laptop từ 1024 px |
| --- | --- | --- | --- |
| Đăng ký, đăng nhập | Có | Có | Có |
| Dashboard USER | Có | Có | Có |
| Tải tài liệu lên | Có | Có | Có |
| Quản lý tài liệu | Có | Có | Có |
| Xem tài liệu | Có | Có | Có |
| Hỏi đáp AI | Có | Có | Có |
| Tạo và tạo lại tóm tắt | Không | Có | Có |
| Phân tích và phân tích lại hợp đồng | Không | Có | Có |
| Xem kết quả AI đã lưu | Có | Có | Có |
| Xem nguồn trích dẫn | Có | Có | Có |
| Quản lý lịch sử chat | Có | Có | Có |
| Quản trị hệ thống | Không | Không | Có |

Không để nút, nội dung hoặc biểu mẫu bị che khuất. Đổi chiều rộng giao diện không làm thay đổi quyền của tài khoản trên máy chủ.

## NFR-03 · Chất lượng AI

NFR-03.01 có 20 tài liệu giả lập, .02 có 100 câu hỏi với đáp án và nguồn chuẩn nếu có, .03 trả lời đúng ≥ 85%, .04 trích dẫn đúng ≥ 90%, .05 từ chối đúng khi thiếu căn cứ ≥ 90%. Bao gồm câu hỏi nối tiếp và cả bốn loại tài liệu.

## NFR-04 · Phục hồi

Tối đa hai lần thử lại tự động khi lỗi tạm thời và còn thời gian. Chờ lần lượt 2 và 5 giây. Không đổi nhà cung cấp. Không retry lỗi xác thực hoặc dữ liệu. Sau thất bại cho phép thử thủ công.

## NFR-05 · Bảo mật và riêng tư

Yêu cầu xuyên suốt từ MVP và BR-02–07, BR-24, BR-28. Kiểm tra quyền mỗi lần truy cập file, API và đoạn truy xuất. File riêng tư, băm BCrypt, JWT có hạn. Coi văn bản tải lên là dữ liệu không đáng tin cậy. Không ghi mật khẩu, token hoặc nội dung riêng vào log.

## Cách đo đã thống nhất (câu 36)

- Dùng P95 theo từng nhóm thao tác với 20 người dùng đồng thời. Ghi cấu hình, mô hình AI, kích thước file, tỷ lệ lỗi và số mẫu. Đo từ gửi yêu cầu đến kết quả hoàn chỉnh. Với PDF đo từ khi tiếp nhận đến READY. Retry nằm trong thời gian đo. Mục tiêu hiệu năng không phải cấu hình timeout.
- Mỗi nhóm tài liệu có 5 file và 25 câu. Đánh dấu trước câu có đáp án, thiếu căn cứ và câu nối tiếp. Tính tỷ lệ trả lời đúng trên câu có đáp án, từ chối đúng kèm gợi ý trên câu thiếu căn cứ. Tỷ lệ dẫn đúng tính trên câu cần nguồn, chỉ đạt khi các ý có căn cứ và liên kết đúng đoạn. Thiếu nguồn tính sai. Không chấm đạt khi mẫu số bằng 0.
- Ngưỡng thống kê không cho phép bịa nguồn. Kiểm tra riêng từng phát hiện lỗi. Dùng dữ liệu giả, không dùng hợp đồng cá nhân thật.
