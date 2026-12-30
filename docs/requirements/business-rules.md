# Quy tắc nghiệp vụ

[DocMind MVP](SRS.md) · [Ma trận truy vết](traceability-matrix.md)

## BR-01 · Phạm vi

PDF có lớp văn bản và DOCX tiếng Việt được hỏi đáp và tóm tắt từng file. Chỉ hợp đồng thuê trọ, thực tập, lao động được phân tích điều khoản. Không OCR hay kết luận pháp lý.

## BR-02 · Đăng ký

Email hợp lệ, duy nhất. Nhập và xác nhận mật khẩu trùng nhau. Tạo USER ACTIVE rồi chuyển sang đăng nhập. Không đăng ký ADMIN công khai, không OTP.

## BR-03 · Mật khẩu

Ít nhất 8 ký tự, có A–Z, a–z và 0–9. Ký tự đặc biệt tùy chọn. Kiểm tra cả hai phía, chỉ lưu băm BCrypt.

## BR-04 · Phiên

Đăng nhập bằng email và mật khẩu. JWT Access Token hạn 24 giờ, không tự gia hạn hay Refresh Token. USER vào Dashboard, ADMIN vào quản trị. Đăng xuất xóa token phía client.

## BR-05 · Khôi phục

MVP không hỗ trợ quên mật khẩu, đặt lại qua email hay nhờ ADMIN đặt lại.

## BR-06 · Phân quyền

USER chỉ làm việc với dữ liệu cá nhân. ADMIN chỉ quản trị tài khoản USER. Quyền quản trị không bao gồm quyền dùng tài liệu.

## BR-07 · Khóa

Chỉ ADMIN được khóa và mở khóa USER. Kiểm tra trạng thái trên mỗi yêu cầu cần xác thực. LOCKED không đăng nhập hay dùng API được. Giữ dữ liệu. Không khóa ADMIN kể cả chính mình.

## BR-08 · Hạn mức file

Tối đa 20 MB/file, 100 trang PDF, 50 tài liệu và 1 GB mỗi USER. Áp dụng đồng thời. 1 MB = 1.000.000 byte, 1 GB = 1.000.000.000 byte. File PENDING, PROCESSING, READY và FAILED đều tính vào hạn mức. Giải phóng hạn mức sau khi dọn thành công.

## BR-09 · Phân loại

USER chọn GENERAL, RENTAL_CONTRACT, INTERNSHIP_CONTRACT hoặc LABOR_CONTRACT. AI không tự phân loại.

## BR-10 · Tên tài liệu

Tên phải duy nhất trong một tài khoản khi tải lên hoặc đổi tên. Cho phép khác tên cùng nội dung, cùng tên khác chủ và dùng lại tên đã xóa. So sánh cả phần mở rộng, bỏ khoảng trắng đầu cuối và không phân biệt hoa thường. Không đối chiếu hash.

## BR-11 · Xóa

Chủ sở hữu xác nhận xóa vĩnh viễn. Chặn truy cập ngay, hủy tác vụ, dọn file, metadata, đoạn, vector, chat, nguồn, tóm tắt và phân tích. Không thùng rác.

## BR-12 · Thử lại

FAILED giữ file gốc, hiển thị lý do an toàn và cho phép chủ thử lại. Chuyển sang PROCESSING, không nhân đôi đoạn hay vector. Chỉ READY được dùng AI tương tác.

## BR-13 · Phiên chat

Một tài liệu có nhiều phiên độc lập. Mỗi phiên của chủ tài liệu chỉ gắn với một tài liệu. Lưu câu hỏi, câu trả lời và nguồn.

## BR-14 · Ngữ cảnh

Dùng tối đa 5 cặp hỏi đáp gần nhất của cùng phiên để hiểu câu hỏi nối tiếp. Chỉ tài liệu gốc là bằng chứng. Lưu đầy đủ lịch sử.

## BR-15 · Thiếu căn cứ

Thông báo chưa tìm thấy thông tin và gợi ý câu hỏi xác nhận riêng. Không tự bổ sung kiến thức ngoài hoặc nguồn giả.

## BR-16 · Nguồn tóm tắt

Mỗi ý có căn cứ liên kết một hoặc nhiều đoạn gốc ngay dưới ý. PDF chỉ trang, DOCX chỉ mục hoặc đoạn. Mở được văn bản gốc.

## BR-17 · Tạo tóm tắt

Tạo theo yêu cầu khi READY. Xem bản lưu không gọi AI. Chỉ giữ bản mới nhất. Thay nội dung và nguồn cùng lúc khi tạo lại thành công, giữ bản cũ nếu lỗi.

## BR-18 · Mẫu tóm tắt

GENERAL có tổng quan, nội dung chính, luận điểm, kết luận nếu có và điểm cần lưu ý. Hợp đồng có các bên, thời hạn, chi phí và thanh toán, cọc và phạt, quyền và nghĩa vụ, chấm dứt, điều khoản cần lưu ý. Viết tiếng Việt dễ hiểu.

## BR-19 · Điều khoản

Sáu nhóm DEPOSIT (cọc), PENALTY (phạt), PAYMENT (thanh toán), RENEWAL (gia hạn), TERMINATION (chấm dứt), OBLIGATION (nghĩa vụ). Mỗi phát hiện có nhóm, nguyên văn, giải thích, câu hỏi xác nhận và nguồn. Không chấm mức rủi ro hay kết luận pháp lý.

## BR-20 · Phân tích lại

Chỉ phân tích hợp đồng READY theo yêu cầu. Xem lại từ dữ liệu lưu. Thay toàn bộ kết quả cũ khi thành công, giữ nguyên khi lỗi.

## BR-21 · Quản lý chat

Chủ phiên được xem danh sách, tạo mới, tiếp tục, đổi tên và xác nhận xóa cả phiên cùng tin nhắn và nguồn. Không tìm kiếm, ghim hoặc xóa riêng tin nhắn.

## BR-22 · Tiêu đề

Mặc định “Cuộc trò chuyện mới”. Dùng tối đa 50 ký tự đầu câu hỏi đầu tiên, nối ... nếu dài hơn. Không gọi AI hay ghi đè tên do người dùng đặt.

## BR-23 · Quản trị

Danh sách USER phân trang, tìm theo email, lọc ACTIVE hoặc LOCKED, xem ngày đăng ký và khóa hoặc mở khóa. Không xóa tài khoản, đổi mật khẩu, xem file, chat, dung lượng hay số file.

## BR-24 · Đồng ý AI

Thông báo sử dụng AI bên ngoài cho từng file. Ô đồng ý để trống mặc định. Chỉ gửi dữ liệu cần thiết, không ghi nội dung nhạy cảm vào log. Không hỏi lại cho file đã đồng ý.

## BR-25 · Hạn mức AI

Mỗi USER mỗi ngày có 30 lượt hỏi, 5 lượt tóm tắt và 5 lượt phân tích. Tạo lại dùng chung hạn mức từng loại. Xem lại miễn phí. Đặt lại lúc 00:00 giờ Việt Nam (UTC+7), không cộng dồn. Hết lượt trả HTTP 429.

## BR-26 · Tính lượt

Tính một lượt khi xử lý thành công kể cả phản hồi thiếu căn cứ. Không tính lỗi kỹ thuật, timeout hoặc xem lại. Retry tự động thành công chỉ tính một lần.

## BR-27 · Lưu trữ

Giữ file, đoạn, vector, lịch sử, nguồn và kết quả mới nhất đến khi chủ xóa. Không tự hết hạn kể cả khi khóa tài khoản.

## BR-28 · Điều kiện upload

Chỉ bật tải lên khi dữ liệu hợp lệ và đã đồng ý. Backend kiểm tra độc lập. Không có chế độ chỉ lưu file.

## BR-29 · Chỉnh sửa

Chỉ đổi tên, không thay file hoặc đổi loại. Nhắc kiểm tra loại trước khi tải. Nếu chọn sai phải xóa và tải lại.

## BR-30 · Xử lý nền

Sau khi nhận file, chuyển PENDING → PROCESSING → READY hoặc FAILED. Dashboard hiển thị trạng thái. Đóng trình duyệt không dừng xử lý.

## BR-31 · Một file

Mỗi yêu cầu tải lên đúng một file. Có thể tải file tiếp theo khi file trước còn xử lý, mỗi file có loại, đồng ý và trạng thái riêng.
