# Ngoại lệ và phục hồi

[DocMind MVP](SRS.md) · [Ma trận truy vết](traceability-matrix.md)

| Mã | Tình huống | Kết quả |
| --- | --- | --- |
| EX-01 | Dữ liệu đăng ký thiếu, email sai định dạng hoặc xác nhận sai | Báo trường không hợp lệ, không tạo thêm tài khoản |
| EX-02 | Định dạng không hỗ trợ, file hỏng, PDF scan hoặc không có văn bản | Từ chối nếu phát hiện trước khi tiếp nhận. Nếu phát hiện khi xử lý nền, chuyển FAILED và nêu lý do, không cho dùng AI |
| EX-03 | Email đã tồn tại hoặc hai yêu cầu cùng email | Từ chối tạo trùng, chỉ giữ một tài khoản |
| EX-04 | Mật khẩu không đạt | Thông báo điều kiện chưa đạt, từ chối cả khi bỏ qua giao diện |
| EX-05 | Sai thông tin đăng nhập, thiếu JWT, JWT sai hoặc hết hạn | Sai email hoặc mật khẩu dùng thông báo chung. Yêu cầu xác thực thiếu hoặc sai trả 401 và yêu cầu đăng nhập |
| EX-06 | Yêu cầu khôi phục mật khẩu | Không cung cấp thao tác này trong MVP |
| EX-07 | Sai vai trò, tài khoản khóa, truy cập chéo chủ | Từ chối. Tài khoản khóa không đăng nhập được, API có JWT của tài khoản khóa trả 403. Không tiết lộ dữ liệu hoặc thay đổi trạng thái trái phép |
| EX-08 | Vượt giới hạn hoặc gửi nhiều file | Nêu giới hạn bị vi phạm, không tiếp nhận file hay tiêu tốn lượt AI |
| EX-09 | Thiếu loại hoặc mã loại lạ | Yêu cầu chọn một loại được hỗ trợ trước khi tiếp nhận |
| EX-10 | Tên đã dùng, đổi loại hoặc thay file | Yêu cầu tên khác nếu trùng. Từ chối sửa loại hoặc file, giữ nguyên bản đang có |
| EX-11 | Hủy xóa hoặc dọn dở | Hủy trước khi xác nhận giữ nguyên. Sau xác nhận phải chặn truy cập dù dọn lỗi. Không báo đã giải phóng dung lượng trước khi dọn xong |
| EX-12 | Chưa READY, xử lý thất bại hoặc gọi thử lại trùng | Báo trạng thái, chỉ thử lại từ FAILED. Không tạo tác vụ song song cho cùng lần xử lý |
| EX-13 | Thiếu đồng ý | Chặn ở giao diện và máy chủ, không lưu hay gửi dữ liệu |
| EX-14 | Hết lượt ngày | Trả HTTP 429, chặn đúng loại tác vụ, thông báo giới hạn, vẫn xem được kết quả cũ |
| EX-15 | Thiếu bằng chứng hoặc trích dẫn sai tài liệu | Không xuất bản thông tin thiếu căn cứ. Phân biệt thiếu bằng chứng với lỗi kỹ thuật. Không hiển thị nguồn không hợp lệ |
| EX-16 | AI lỗi tạm thời, timeout hoặc lỗi xác thực | Áp dụng NFR-04. Không tính lượt thất bại, giữ kết quả cũ, cho phép thử lại thủ công |
| EX-17 | Phân tích GENERAL | Không cho phân tích dù gọi API trực tiếp. Vẫn cho hỏi đáp, tóm tắt khi READY |
