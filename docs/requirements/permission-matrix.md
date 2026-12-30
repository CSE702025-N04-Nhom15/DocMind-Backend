# Ma trận phân quyền

Ma trận này quy định quyền theo tài khoản. Phạm vi thao tác hiển thị trên từng thiết bị được quy định tại [NFR-02](non-functional-requirements.md). Ví dụ, USER trên mobile vẫn có thể mở nguồn của bản tóm tắt đã lưu dù giao diện không cung cấp nút tạo lại.

[DocMind MVP](SRS.md) · [Ma trận truy vết](traceability-matrix.md)

| Thao tác | Khách | USER hoạt động | USER bị khóa | ADMIN |
| --- | --- | --- | --- | --- |
| Đăng ký công khai | Có, chỉ USER | — | — | — |
| Đăng nhập | Gửi thông tin | Có | Không | Có |
| Đăng xuất phía client | — | Có | Có | Có |
| Xem thông tin chính mình | Không | Có | Không | Có |
| Tải lên, xem, tải xuống, đổi tên, xóa | Không | Chỉ của mình | Không | Không |
| Thử lại xử lý | Không | File FAILED của mình | Không | Không |
| Hỏi đáp, tóm tắt | Không | File READY của mình | Không | Không |
| Phân tích | Không | Hợp đồng READY của mình | Không | Không |
| Quản lý phiên và xem nguồn | Không | Chỉ của mình | Không | Không |
| Xem dữ liệu riêng của người khác | Không | Không | Không | Không |
| Danh sách, tìm, lọc, khóa và mở khóa USER | Không | Không | Không | Có |
| Khóa ADMIN, xóa USER, đặt lại mật khẩu | Không | Không | Không | Không |

Khách là trạng thái chưa xác thực. Dấu — chỉ thao tác không áp dụng. Kiểm tra quyền ở backend trên từng yêu cầu, kể cả khi biết ID đối tượng. Không trả password_hash trong hồ sơ hay danh sách.
