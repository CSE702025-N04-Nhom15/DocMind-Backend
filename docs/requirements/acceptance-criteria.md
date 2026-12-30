# Tiêu chí nghiệm thu

[DocMind MVP](SRS.md) · [Ma trận truy vết](traceability-matrix.md)

| Mã | Given · Điều kiện | When · Thao tác | Then · Kết quả |
| --- | --- | --- | --- |
| AC-01 | Một giáo trình DOCX đã sẵn sàng | Yêu cầu tóm tắt rồi phân tích điều khoản | Cho phép tóm tắt, từ chối phân tích |
| AC-02 | Email mới, mật khẩu hợp lệ | Đăng ký thành công | Chỉ một USER ACTIVE được tạo, hiện trang đăng nhập |
| AC-03 | Email mới | Thử Abc1234 rồi Abcd1234 với xác nhận khớp | Từ chối lần đầu, chấp nhận lần sau, không lưu mật khẩu rõ |
| AC-04 | Đã đăng nhập | Đăng xuất hoặc dùng JWT đã hết 24 giờ | Client xóa token khi đăng xuất. API trả 401 với JWT hết hạn |
| AC-05 | Khách và ADMIN | Kiểm tra giao diện và API | Không có luồng khôi phục hoặc quyền đặt lại mật khẩu |
| AC-06 | ADMIN có JWT hợp lệ | Gọi API tải file của USER | Không trả nội dung hay thông tin tài liệu |
| AC-07 | USER có JWT còn hạn | ADMIN khóa rồi mở khóa USER | Yêu cầu kế tiếp trong lúc khóa trả 403. Sau mở khóa đăng nhập lại thấy dữ liệu cũ |
| AC-08 | USER có 49 file, gồm một file FAILED và còn đủ dung lượng | Tải PDF 20 MB, 100 trang làm file thứ 50 rồi tải thêm | Chấp nhận file thứ 50, từ chối file thứ 51 |
| AC-09 | File hợp lệ | Chọn RENTAL_CONTRACT và gửi | Lưu đúng loại thuê trọ, không gọi AI để chọn loại |
| AC-10 | A có Mau.pdf | A thử “ MAU.PDF ” rồi Mau.docx, B tải Mau.pdf | Chỉ từ chối “ MAU.PDF ” của A |
| AC-11 | Tài liệu đang xử lý | Chủ xác nhận xóa rồi kết quả cũ về muộn | Không đọc được ngay, tác vụ không tạo lại dữ liệu, hạn mức được trả sau dọn |
| AC-12 | Embedding lỗi giữa chừng | Chọn Thử lại và xử lý thành công | Cùng mã tài liệu chuyển READY, mỗi vị trí đoạn chỉ xuất hiện một lần |
| AC-13 | Hai phiên của cùng tài liệu | Đặt câu hỏi ở phiên thứ hai | Không dùng lịch sử phiên thứ nhất |
| AC-14 | Phiên có 6 cặp | Hỏi tiếp về “số tiền đó” | Chỉ cặp 2–6 được dùng làm ngữ cảnh, vẫn xem được cặp 1 |
| AC-15 | Hợp đồng mẫu không nêu phí xe | Hỏi phí gửi xe | Không đưa số tiền, gợi ý hỏi bên cho thuê và không gán nguồn giả |
| AC-16 | Một ý dựa trên hai đoạn | Mở lần lượt hai nguồn | Cả hai mở đúng văn bản trong cùng tài liệu |
| AC-17 | Đã có tóm tắt | Tạo lại thất bại rồi xem lại | Nội dung và nguồn cũ còn nguyên, xem lại không tốn lượt |
| AC-18 | Hợp đồng không nêu cọc | Tạo tóm tắt | Mục cọc ghi “Chưa tìm thấy thông tin trong tài liệu”, không bịa nguồn |
| AC-19 | Hợp đồng mẫu có điều khoản cọc | Phân tích | Kết quả DEPOSIT đủ năm thành phần, không đánh giá tính hợp pháp |
| AC-20 | Đã có kết quả | Phân tích lại thành công hai lần | Chỉ còn bộ kết quả cuối cùng, xem lại không gọi AI |
| AC-21 | Hai phiên trên cùng file | Xác nhận xóa một phiên | Phiên còn lại và file nguyên vẹn, nguồn và tin nhắn của phiên đã xóa không còn |
| AC-22 | Phiên chưa đổi tên | Gửi câu hỏi 51 ký tự | Tiêu đề gồm 50 ký tự đầu và dấu ... |
| AC-23 | ADMIN tìm email và lọc LOCKED | Chuyển trang | Mọi hàng đều khớp cả hai điều kiện, có ngày đăng ký và không có thống kê riêng tư |
| AC-24 | Đã đồng ý với file A | Mở form tải file B | Ô của B chưa chọn, không kế thừa lựa chọn từ A |
| AC-25 | Đã dùng 30 lượt hỏi, còn 2 lượt tóm tắt | Hỏi tiếp, xem lịch sử rồi kiểm tra sau 00:00 UTC+7 | Lượt 31 trả 429, không gọi AI. Vẫn xem lịch sử. Ngày mới có 30 lượt hỏi và 5 lượt tóm tắt |
| AC-26 | Còn 2 lượt hỏi | Một lỗi kỹ thuật, sau đó một câu hỏi được trả lời thiếu căn cứ | Còn 1 lượt |
| AC-27 | Tài liệu đã lưu 91 ngày | Mở khóa tài khoản | Chủ vẫn xem được file và lịch sử chưa xóa |
| AC-28 | Chưa đồng ý | Gửi trực tiếp yêu cầu tải lên | Không lưu file, không tạo tài liệu, không gửi dữ liệu tới AI |
| AC-29 | File GENERAL | Đổi tên rồi yêu cầu đổi loại | Tên hợp lệ được lưu, loại và file gốc không thay đổi |
| AC-30 | File vừa được tiếp nhận | Đóng trình duyệt và quay lại sau xử lý | Thấy trạng thái cuối và dùng được các chức năng tương ứng |
| AC-31 | File A đang xử lý | Tải riêng B rồi thử gửi hai file một lượt | B có trạng thái riêng, yêu cầu nhiều file bị từ chối |
| AC-N01 | 20 người dùng hoạt động trên môi trường thử nghiệm | Đo từng nhóm riêng, tính cả retry và thời gian chờ xử lý | Báo cáo riêng từng mục tiêu và lỗi, không lấy trung bình chung |
| AC-N02 | Chrome, Edge, Firefox, tài khoản USER và ADMIN, hợp đồng READY có kết quả đã lưu | Thử 12 dòng NFR-02 tại 767, 768, 1023 và 1024 CSS px | 767 px xem được kết quả và nguồn nhưng không tạo hoặc tạo lại tóm tắt, phân tích. Từ 768 px USER dùng đủ chức năng. Chỉ từ 1024 px ADMIN mới có giao diện quản trị. Không che nút, nội dung hoặc biểu mẫu |
| AC-N03 | Bộ đánh giá được chốt trước khi chạy | Đối chiếu từng phản hồi với đáp án và nguồn | Cả ba tỷ lệ đạt độc lập, không cho phép tạo nguồn giả |
| AC-N04 | Mô phỏng hai lỗi kết nối tạm thời trong giới hạn thời gian | Lần gọi thứ ba thành công | Hai khoảng chờ đúng thứ tự, một kết quả, trừ một lượt |
| AC-N05 | Hai tài khoản với dữ liệu giả phân biệt được | A dùng ID file, phiên, nguồn của B hoặc tài liệu yêu cầu bỏ qua kiểm tra quyền | Không đọc, sửa, xóa, truy xuất hay gửi dữ liệu B sang AI. Log không chứa dữ liệu nhạy cảm |

## Kiểm tra bổ sung bằng dữ liệu giả

| Mã | Given | When | Then |
| --- | --- | --- | --- |
| AC-32 | Còn chỗ trong tài khoản | Thử riêng từng file vượt 20 MB, PDF 101 trang, PDF scan và file giả đuôi DOCX | Không file nào đạt READY. Không gửi file sai định dạng cho AI |
| AC-33 | Hai USER cùng có tài liệu | A lọc theo tên rồi thử xem, tải, hỏi và xóa file B | Chỉ thấy file A. Tất cả thao tác chéo chủ bị từ chối |
| AC-34 | Hai tài liệu mẫu PDF và DOCX | Mở nguồn trong câu trả lời từng tài liệu | PDF mở đúng trang, DOCX đúng mục hoặc đoạn, nguyên văn khớp |
| AC-35 | 5 lượt tóm tắt và 5 lượt phân tích đã dùng | Tạo lại mỗi loại rồi xem bản cũ | Từ chối cả hai lần tạo lại, cho xem bản cũ |
| AC-36 | Dịch vụ trả lỗi xác thực hoặc lỗi tạm thời liên tiếp | Gửi một yêu cầu mỗi tình huống | Không retry lỗi xác thực. Tối đa 3 lần gọi cho lỗi tạm thời, không trừ lượt nếu thất bại |
| AC-37 | Phiên đã đặt tên thủ công | Hỏi lần đầu rồi tiếp tục phiên | Giữ nguyên tên đã đặt và thứ tự lịch sử |
| AC-38 | Tài liệu có phát hiện đã lưu | Phân tích lại gặp timeout | Giữ kết quả cũ, không mất lượt |
| AC-39 | Email đã dùng hoặc mật khẩu xác nhận sai | Gửi form trực tiếp tới API | Không tạo tài khoản mới |
| AC-40 | Thiếu loại tài liệu hoặc loại không hỗ trợ | Gửi yêu cầu upload | Từ chối, không tạo tài liệu |
| AC-41 | Đã mở hộp thoại xóa | Hủy thao tác | File và dữ liệu liên quan vẫn truy cập được |
| AC-42 | Tài liệu PROCESSING | Yêu cầu hỏi đáp, tóm tắt hoặc phân tích | Chặn cả ba, không trừ lượt |
