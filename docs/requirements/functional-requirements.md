# Yêu cầu chức năng

[DocMind MVP](SRS.md) · [Ma trận truy vết](traceability-matrix.md)

## FR01 · Tài khoản

Khách nhập email, mật khẩu và xác nhận. Hệ thống kiểm tra dữ liệu, tạo USER rồi chuyển sang đăng nhập. Khi đăng nhập, xác thực tài khoản hoạt động, cấp JWT và chuyển đúng dashboard. Cho phép xem hồ sơ của chính mình. Đăng xuất xóa JWT ở client. Không giả định JWT đã sao chép bị thu hồi khi đăng xuất.

## FR02 · Quản lý tài liệu

USER xem danh sách và trạng thái gần đây, lọc theo tên, xem chi tiết, xem hoặc tải file riêng. Khi tải lên, kiểm tra loại, đồng ý, tên, định dạng thực, dung lượng và hạn mức. Chỉ đổi tên. Xác nhận trước khi xóa. Hủy xác nhận giữ nguyên dữ liệu.

## FR03 · Xử lý file

Nhận một file rồi xử lý nền. Trích văn bản và vị trí nguồn, chia đoạn, tạo embedding, lưu vector. Chỉ báo READY sau khi hoàn tất. Báo nguyên nhân đã lược thông tin nội bộ nếu lỗi. Cho phép chủ thử lại.

## FR04 · Hỏi đáp

Chủ chọn một phiên thuộc tài liệu READY và gửi câu hỏi. Kiểm tra hạn mức, dùng lịch sử giới hạn để hiểu câu hỏi, truy xuất theo chủ và tài liệu. Trả lời tiếng Việt có nguồn hoặc báo thiếu căn cứ và gợi ý. Lưu vào đúng phiên.

## FR05 · Tóm tắt

Chủ yêu cầu tóm tắt file READY, đọc lại hoặc tạo lại theo mẫu của nhóm tài liệu. Hiển thị nguồn dưới từng ý có căn cứ. Thông báo thiếu thông tin không cần nguồn giả.

## FR06 · Phân tích điều khoản

Chủ chọn phân tích hoặc phân tích lại một trong ba loại hợp đồng READY. Hiển thị các phát hiện có bằng chứng theo sáu nhóm. Nếu không tìm thấy, thông báo rõ, không khẳng định hợp đồng an toàn. DocMind không thay thế chuyên gia pháp lý.

## FR07 · Trích dẫn

Từ câu trả lời, ý tóm tắt hoặc phát hiện, mở đúng đoạn nguyên văn thuộc tài liệu đang xem. Hiển thị trang PDF hoặc mục, đoạn DOCX. Kiểm tra lại quyền và sự tồn tại của nguồn khi mở.

## FR08 · Lịch sử

Chủ mở danh sách phiên, tạo, đổi tên, tiếp tục hoặc xóa cả phiên sau xác nhận. Hiển thị câu hỏi, câu trả lời và nguồn theo thứ tự của phiên. Không trộn ngữ cảnh khi đổi phiên.

## FR09 · Quản trị

ADMIN truy cập danh sách USER có phân trang, tìm kiếm và lọc. Xem email, trạng thái, ngày đăng ký. Khóa hoặc mở khóa và phản ánh trạng thái mới. Kiểm tra quyền trên máy chủ kể cả khi gọi trực tiếp API.

Các hạn mức, quyền, điều kiện READY và đồng ý AI trong [quy tắc chung](business-rules.md) áp dụng cho mọi luồng liên quan. Không gọi trực tiếp FastAPI từ trình duyệt.
