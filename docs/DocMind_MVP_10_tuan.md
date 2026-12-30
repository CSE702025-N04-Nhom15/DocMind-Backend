**Hệ thống khai thác và phân tích tài liệu thông minh ứng dụng AI**

*Phiên bản MVP – 1 người thực hiện trong 10 tuần*

# 1. Tổng quan và mô tả bài toán

DocMind là nền tảng web giúp người dùng đọc hiểu, tìm kiếm và kiểm chứng thông tin trong tài liệu. Sản phẩm tập trung hỗ trợ sinh viên và người mới đi làm hiểu các điều khoản trong hợp đồng thuê trọ, thực tập và lao động trước khi đưa ra quyết định.

Tài liệu dài, ngôn ngữ chuyên ngành và thông tin nằm rải rác khiến người dùng tốn thời gian, dễ bỏ sót chi phí, thời hạn, nghĩa vụ hoặc điều kiện chấm dứt hợp đồng. DocMind giải quyết vấn đề bằng cách tóm tắt tài liệu, hỏi đáp bằng AI dựa trên nguồn gốc và đánh dấu những điều khoản cần làm rõ.

## Mục tiêu

- Giảm thời gian tìm kiếm và đọc hiểu nội dung tài liệu.

- Giải thích thông tin phức tạp bằng tiếng Việt dễ hiểu.

- Hỗ trợ nhận diện nội dung có thể ảnh hưởng đến quyền lợi cá nhân.

- Cung cấp nguồn trích dẫn và bảo vệ dữ liệu riêng tư.

# 2. Đối tượng người dùng

| **Đối tượng**        | **Nhu cầu**                                      |
|----------------------|--------------------------------------------------|
| Sinh viên            | Tài liệu học tập, hợp đồng thuê trọ và thực tập. |
| Người lao động       | Hiểu quyền lợi, nghĩa vụ và điều khoản lao động. |
| Người dùng phổ thông | Đọc hiểu giấy tờ và hợp đồng cá nhân.            |
| Quản trị viên        | Quản lý tài khoản, trạng thái người dùng.        |

## Điểm khác biệt của sản phẩm

Kết hợp hỏi đáp có dẫn nguồn với phân tích điều khoản cần lưu ý và câu hỏi gợi ý để người dùng xác nhận lại thông tin. DocMind hỗ trợ nhận thức rủi ro, không xác thực giấy tờ, không kết luận tính hợp pháp và không thay thế chuyên gia pháp lý.

# 3. Phạm vi và yêu cầu chức năng

MVP là phiên bản sản phẩm tối thiểu có thể sử dụng và kiểm thử. Hỗ trợ tiếng Việt, PDF có lớp văn bản và DOCX. Mỗi lần hỏi đáp hoặc phân tích chỉ xử lý một tài liệu; chức năng chuyên sâu giới hạn vào ba loại hợp đồng đã nêu.

| **Mã** | **Chức năng**        | **Yêu cầu**                                                                        |
|--------|----------------------|------------------------------------------------------------------------------------|
| FR01   | Tài khoản            | Đăng ký, đăng nhập, xác thực JWT, phân quyền USER/ADMIN.                           |
| FR02   | Tài liệu             | Tải lên, liệt kê, xem, đổi tên và xóa tài liệu của mình.                           |
| FR03   | Xử lý file           | Trích xuất văn bản, chia đoạn, embedding; báo trạng thái và lỗi.                   |
| FR04   | Hỏi đáp AI           | Hỏi theo một tài liệu; trả lời dựa trên đoạn truy xuất, kèm nguồn.                 |
| FR05   | Tóm tắt              | Hiển thị nội dung chính, chi phí và thời hạn nếu có căn cứ.                        |
| FR06   | Phân tích điều khoản | Đánh dấu điều khoản tiền cọc, phí phạt, thanh toán, gia hạn, chấm dứt và nghĩa vụ. |
| FR07   | Trích dẫn            | Hiển thị trang PDF hoặc mục/đoạn DOCX và văn bản gốc.                              |
| FR08   | Lịch sử              | Lưu phiên trò chuyện, câu hỏi, câu trả lời và nguồn.                               |
| FR09   | Quản trị             | Liệt kê tài khoản, khóa/mở khóa; không mặc định cấp quyền đọc file riêng.          |

## Ngoài phạm vi MVP

- OCR ảnh và PDF scan; so sánh tài liệu; tìm kiếm trên nhiều tài liệu.

- Xuất Excel, làm việc nhóm, chia sẻ công khai và nhắc nhở thời hạn.

- Thanh toán, ứng dụng di động, thống kê nâng cao và huấn luyện AI riêng.

# 4. Đầu ra dự kiến

- Website DocMind có giao diện người dùng và quản trị cơ bản.

- Hệ thống quản lý tài liệu, hỏi đáp, tóm tắt và phân tích có dẫn nguồn.

- Cơ sở dữ liệu PostgreSQL tích hợp pgvector và kho lưu file riêng tư.

- Mã nguồn dự án, đặc tả API, hướng dẫn sử dụng và báo cáo kiểm thử.

- Bản MVP chạy được trong môi trường triển khai thử nghiệm.

# 5. Nghiệp vụ và thiết kế giao diện

## Luồng nghiệp vụ chính

1.  Người dùng đăng nhập và tải PDF hoặc DOCX lên hệ thống.

2.  Backend kiểm tra file, lưu tài liệu và tạo trạng thái PROCESSING.

3.  AI Service trích xuất nội dung, chia đoạn, tạo embedding và lưu vector. Khi hoàn tất, trạng thái chuyển READY; nếu lỗi chuyển FAILED.

4.  Người dùng mở tài liệu để hỏi đáp, tóm tắt hoặc phân tích điều khoản.

5.  Hệ thống trả kết quả có bằng chứng, lưu lịch sử và cho phép xem đoạn nguồn.

## Tình huống minh họa

Giả sử hợp đồng thuê trọ quy định tiền cọc 6.000.000 đồng và không hoàn cọc khi chấm dứt trước hạn. Người dùng hỏi: “Nếu chuyển đi sớm thì tôi có mất tiền cọc không?”

| **Thành phần** | **Kết quả minh họa**                                                                                     |
|----------------|----------------------------------------------------------------------------------------------------------|
| Trả lời        | Theo điều khoản giả định, bạn có thể không được hoàn lại tiền cọc 6.000.000 đồng khi chấm dứt trước hạn. |
| Nguồn          | Điều 5, trang 3 của hợp đồng mẫu; hiển thị trích đoạn gốc.                                               |
| Cần lưu ý      | Hỏi bên cho thuê về thời hạn báo trước và các trường hợp ngoại lệ.                                       |

Ví dụ trên là dữ liệu giả định dùng để minh họa giao diện, không phải kết luận pháp lý về hợp đồng thật.

## Các màn hình cần xây dựng

| **Màn hình**        | **Nội dung**                                         |
|---------------------|------------------------------------------------------|
| Đăng nhập / Đăng ký | Biểu mẫu tài khoản và thông báo lỗi.                 |
| Dashboard           | Danh sách tài liệu gần đây, nút tải lên, trạng thái. |
| Tài liệu của tôi    | Danh sách, lọc theo tên, xem và xóa tài liệu.        |
| Chi tiết tài liệu   | Xem file hoặc văn bản, hỏi đáp, tóm tắt, phân tích.  |
| Lịch sử chat        | Danh sách phiên và nội dung đã lưu.                  |
| Quản trị            | Danh sách tài khoản và khóa/mở khóa.                 |

# 6. Kiến trúc hệ thống và công nghệ

Sử dụng Modular Monolith kết hợp AI Service độc lập. NestJS là backend chính; FastAPI chuyên xử lý văn bản và AI. Không triển khai microservices toàn phần trong MVP.

| **Thành phần**        | **Kết nối và trách nhiệm**                                                  |
|-----------------------|-----------------------------------------------------------------------------|
| ReactJS (Frontend)    | Gửi REST API tới NestJS; hiển thị tài liệu, chat và kết quả.                |
| NestJS (Backend)      | Xác thực, kiểm tra quyền sở hữu, metadata, lịch sử và điều phối AI Service. |
| FastAPI (AI Service)  | Parsing, chunking, embedding, truy xuất vector, RAG và phân tích.           |
| PostgreSQL + pgvector | Lưu dữ liệu nghiệp vụ và các vector tìm kiếm.                               |
| Kho file riêng tư     | Lưu file gốc trên ổ đĩa/volume bền vững; không mở thư mục công khai.        |
| LLM                   | Sinh câu trả lời, tóm tắt và phân tích từ ngữ cảnh đã truy xuất.            |

## Bộ công nghệ triển khai

| **Lớp**              | **Công nghệ**                                                                           |
|----------------------|-----------------------------------------------------------------------------------------|
| Frontend             | ReactJS, TypeScript, Vite, Ant Design, React Router, Axios.                             |
| Backend              | NestJS, Prisma, Passport.js, JWT, BCrypt, Swagger.                                      |
| Database             | PostgreSQL, pgvector; truy vấn vector có tham số.                                       |
| AI và xử lý file     | Python, FastAPI, LangChain, PyMuPDF, python-docx; mô hình embedding đa ngôn ngữ và LLM. |
| Kiểm thử, triển khai | Postman, Jest, Pytest, Docker Compose, Git/GitHub.                                      |

## Quy trình AI (RAG)

RAG (Retrieval-Augmented Generation) là phương pháp truy xuất đoạn tài liệu liên quan rồi cung cấp ngữ cảnh cho mô hình ngôn ngữ. Khi hỏi đáp, hệ thống vector hóa câu hỏi, tìm các đoạn thuộc tài liệu người dùng có quyền đọc, gửi ngữ cảnh cùng câu hỏi cho LLM và xác minh nguồn tham chiếu. Nếu không tìm thấy bằng chứng, trả về thông báo chưa đủ thông tin.

Phân tích điều khoản sử dụng danh mục điều khoản cố định kết hợp từ khóa, truy xuất đoạn liên quan và LLM. Mỗi phát hiện gồm nhóm điều khoản, nội dung gốc, giải thích và câu hỏi gợi ý. Không gắn nhãn hợp pháp/trái pháp luật.

# 7. Thiết kế cơ sở dữ liệu

Thiết kế logic gồm tám bảng cốt lõi. Khóa chính (PK) và khóa ngoại (FK) giúp liên kết tài khoản, tài liệu, đoạn văn bản, hội thoại và phát hiện điều khoản.

| **Bảng**           | **Trường dữ liệu chính**                                                            |
|--------------------|-------------------------------------------------------------------------------------|
| users              | id (PK), email, password_hash, role, status, created_at, updated_at |
| documents          | id (PK), user_id (FK), title, file_key, mime_type, size, status, created_at, updated_at |
| document_chunks    | id (PK), document_id (FK), chunk_index, page_number, section, content, embedding    |
| chat_sessions      | id (PK), user_id (FK), document_id (FK), title, created_at                          |
| chat_messages      | id (PK), session_id (FK), role, content, created_at                                 |
| message_citations  | id (PK), message_id (FK), chunk_id (FK), quoted_text                                |
| document_summaries | id (PK), document_id (FK), content, updated_at                                      |
| risk_findings      | id (PK), document_id (FK), chunk_id (FK), category, explanation, suggested_question |

## Quan hệ dữ liệu

- users 1–N documents; users 1–N chat_sessions.

- documents 1–N document_chunks, chat_sessions và risk_findings.

- documents 1–1 document_summaries (lưu bản tóm tắt mới nhất).

- chat_sessions 1–N chat_messages; chat_messages 1–N message_citations.

- document_chunks 1–N message_citations và risk_findings.

## Nguyên tắc lưu trữ

Email duy nhất; mỗi tài liệu thuộc một tài khoản. Embedding có kích thước phù hợp mô hình đã chọn. Số trang PDF hoặc mục/đoạn DOCX được giữ khi trích xuất để hỗ trợ dẫn nguồn. Thông tin xử lý gồm trạng thái PENDING, PROCESSING, READY và FAILED.

Khi xóa tài liệu, hệ thống phải vô hiệu hóa truy cập ngay, hủy tác vụ còn chạy nếu có và dọn file gốc, vector, lịch sử liên quan theo chính sách đã định.

# 8. Thiết kế API

Các API tài liệu, chat và phân tích yêu cầu xác thực; Backend kiểm tra quyền sở hữu trước khi gọi AI Service. API quản trị chỉ dành cho ADMIN.

| **Method** | **Endpoint**                    | **Mục đích**           |
|------------|---------------------------------|------------------------|
| POST       | /api/auth/register              | Đăng ký                |
| POST       | /api/auth/login                 | Đăng nhập              |
| GET        | /api/users/me                   | Thông tin cá nhân      |
| POST       | /api/documents                  | Upload tài liệu        |
| GET        | /api/documents                  | Danh sách tài liệu     |
| GET        | /api/documents/:id              | Chi tiết và trạng thái |
| GET        | /api/documents/:id/download     | Xem/tải file có quyền  |
| PATCH      | /api/documents/:id              | Đổi tên tài liệu       |
| DELETE     | /api/documents/:id              | Xóa tài liệu           |
| POST       | /api/chat/sessions              | Tạo phiên chat         |
| POST       | /api/chat/sessions/:id/messages | Gửi câu hỏi AI         |
| GET        | /api/chat/sessions/:id/messages | Lịch sử trò chuyện     |
| POST       | /api/documents/:id/summary      | Tạo tóm tắt            |
| POST       | /api/documents/:id/analysis     | Phân tích điều khoản   |
| GET        | /api/admin/users                | Danh sách tài khoản    |
| PATCH      | /api/admin/users/:id/status     | Khóa/mở khóa tài khoản |

# 9. Bảo mật và yêu cầu phi chức năng

- Mật khẩu băm BCrypt, JWT có thời hạn, kiểm tra quyền trên mọi truy vấn và file.

- Chỉ chấp nhận loại file hỗ trợ, giới hạn dung lượng; từ chối file lỗi hoặc không có lớp văn bản.

- Lọc kết quả truy xuất theo quyền sở hữu; xem văn bản tải lên là dữ liệu không đáng tin cậy.

- Không ghi nội dung nhạy cảm vào log; thông báo khi sử dụng AI bên ngoài.

- Không tạo nguồn giả; nếu thiếu bằng chứng phải thông báo rõ.

- Theo [SRS v1.0](requirements/SRS.md), mỗi lần tải lên một file tối đa 20 MB và PDF tối đa 100 trang. Mỗi USER lưu tối đa 50 tài liệu và 1 GB, kể cả file đang xử lý hoặc xử lý thất bại.

# 10. Kế hoạch thực hiện trong 10 tuần

Lộ trình dành cho một người, dự kiến 18–24 giờ/tuần. Thực hiện frontend, backend và kiểm thử từng chức năng song song; ưu tiên luồng upload – truy xuất – hỏi đáp có nguồn trước tính năng phụ.

| **Tuần** | **Công việc**                               | **Kết quả cần đạt**               |
|----------|---------------------------------------------|-----------------------------------|
| 1        | Phân tích yêu cầu, thiết kế UI và database. | SRS rút gọn, ERD, dự án khởi tạo. |
| 2        | NestJS, Prisma, JWT, đăng nhập frontend.    | Auth và phân quyền chạy được.     |
| 3        | Quản lý tài liệu, upload, xem, xóa.         | Luồng tài liệu hoàn chỉnh.        |
| 4        | FastAPI, đọc PDF/DOCX, trạng thái xử lý.    | Văn bản và metadata nguồn.        |
| 5        | Chunking, embedding, pgvector.              | Truy xuất đúng theo tài liệu.     |
| 6        | RAG, chat AI và dẫn nguồn.                  | Hỏi đáp có căn cứ.                |
| 7        | Tóm tắt và phân tích điều khoản.            | Hai chức năng AI chạy được.       |
| 8        | Lịch sử chat, UI, admin cơ bản.             | Hoàn thiện MVP.                   |
| 9        | Kiểm thử chức năng, bảo mật, sửa lỗi.       | Báo cáo test và lỗi đã xử lý.     |
| 10       | Docker, triển khai thử và tài liệu.         | Demo, hướng dẫn, báo cáo.         |

# 11. Kiểm thử và nghiệm thu

| **Nhóm kiểm thử** | **Kết quả cần đạt**                                                         |
|-------------------|-----------------------------------------------------------------------------|
| Tài khoản và file | Đăng nhập đúng/sai, upload file hợp lệ, từ chối file sai, xóa thành công.   |
| Phân quyền        | Tài khoản A không đọc, xóa hay hỏi đáp tài liệu của B.                      |
| AI và dẫn nguồn   | Câu trả lời có căn cứ, dẫn đúng đoạn; từ chối khi tài liệu không có đáp án. |
| Phân tích         | Đánh dấu điều khoản mẫu đúng nhóm, có giải thích, không kết luận pháp lý.   |
| Triển khai        | Khởi tạo lại hệ thống theo README, thực hiện được luồng demo.               |

Kế hoạch và tiêu chí là mục tiêu dự kiến. Nếu tiến độ chậm, giữ các luồng cốt lõi, thu gọn admin và giao diện phụ; không cắt kiểm tra quyền hoặc trích dẫn.
