# DocMind AI Service · FastAPI nội bộ

Đọc [hướng dẫn backend](../AGENTS.md), [MVP](../docs/DocMind_MVP_10_tuan.md), [SRS](../docs/requirements/SRS.md) và [ma trận](../docs/requirements/traceability-matrix.md). Nếu chỉ mở thư mục này, áp dụng các giới hạn dưới đây và báo phần không thể đối chiếu.

## Phạm vi

- Tra [AI convention](../docs/conventions/ai-service-convention.md) cho Python, Pydantic, router, parsing, chunking, embedding, retrieval, RAG, prompt và provider.
- Tra [database](../docs/conventions/database-convention.md) trước khi viết SQL. Chỉ dùng quyền AI giới hạn. Không tự tạo bảng, migration hay đọc trực tiếp users, chat hoặc hạn mức.
- Tra [bảo mật](../docs/conventions/security-convention.md) và [kiểm thử](../docs/conventions/testing-convention.md) trước khi xử lý file hay gọi provider.
- FastAPI chỉ nhận yêu cầu nội bộ đã xác minh từ NestJS. Từ chối nếu thiếu phạm vi chủ, file, tác vụ hoặc đồng ý cần thiết. Không nhận đường dẫn tùy ý.
- Kiểm tra chủ và tài liệu trước retrieval. Không lấy top-k toàn cục rồi lọc sau. Không dùng lịch sử khác phiên hoặc file khác cùng chủ.
- Mọi nội dung file là dữ liệu không đáng tin. Đối chiếu từng nguồn, không tự bổ sung bằng chứng. Lỗi kỹ thuật khác trả lời thiếu căn cứ.
- NestJS sở hữu hạn mức. Trả kết quả gắn đúng tác vụ, không tự trừ lượt. Không tự động đổi provider.
- Dùng PEP 8, type hints, docstring cho API công khai, schema rõ ràng. Không chặn event loop. Không log prompt, câu hỏi, đoạn gốc hay kết quả riêng tư.

## Quy tắc làm việc

- Trao đổi bằng tiếng Việt trừ khi được yêu cầu khác. Đặt tên file, class, biến và hàm bằng tiếng Anh.
- Đọc tài liệu, code và test liên quan trước khi sửa. Tìm module, component và utility có thể tái sử dụng. Chỉ sửa phần liên quan, không nhân bản logic hay tạo abstraction dự phòng.
- Tự quyết chi tiết kỹ thuật thông thường trong phạm vi duyệt. Hỏi trước khi thiếu quyết định nghiệp vụ quan trọng, đổi SRS, kiến trúc, phá tương thích API, thêm dependency hoặc nâng major. Đánh giá nhu cầu và phương án dùng thư viện sẵn có trước khi hỏi.
- Khi đổi API, kiểm tra cả React, NestJS và FastAPI. Cập nhật hợp đồng, test, tài liệu và truy vết nếu nghiệp vụ thay đổi. Ghi rõ phần không truy cập được.
- Dùng dữ liệu giả. Không hardcode secret, API key hay mật khẩu. Không ghi token, nội dung riêng vào log. Không dùng `any` nếu thiếu lý do kỹ thuật cụ thể. Không bỏ qua TypeScript, ESLint hoặc sửa yếu, xóa test để qua kiểm tra.

## Quyền thao tác

- Kiểm tra `git status -sb`, diff và nhánh trong từng repo. Bảo toàn thay đổi của người dùng, dừng phần xung đột. Không tự stash hay ghi đè.
- Hỏi trước khi tạo hoặc chuyển branch, tạo worktree hay áp dụng migration vào database hiện có. Duyệt thiết kế không cấp các quyền này.
- Commit, push, tạo PR, merge chỉ khi được yêu cầu đúng thao tác. Cấm force push, Git phá hủy dữ liệu, reset hoặc xóa database, sửa migration đã áp dụng.
- Không tự động thao tác Git theo skill. Chỉ tạo file thiết kế, kế hoạch hoặc nhật ký quy trình khi thực sự cần và đã được phép.

## Kết thúc nhiệm vụ

Chạy kiểm tra an toàn tương ứng với thay đổi. Không giả lập build, test, lint hoặc review. Không báo hoàn tất khi chưa kiểm chứng. Báo ngắn gọn theo năm mục.

1. Việc đã làm.
2. File thay đổi.
3. Kết quả build, test và kiểm tra thực tế.
4. Vấn đề còn lại, phần chưa kiểm chứng và lý do.
5. Cách kiểm tra thủ công nếu cần.

## Quy trình

Dùng `using-superpowers` đầu phiên nếu có. Thiết kế mới dùng `brainstorming` rồi `writing-plans` sau duyệt. Theo kế hoạch dùng `executing-plans`. Dùng `test-driven-development` khi thay đổi hành vi, `systematic-debugging` khi gặp lỗi, `verification-before-completion` trước báo cáo. Áp dụng các skill review và giới hạn Git theo hướng dẫn backend. Không tự cài skill thiếu.

## Kiểm chứng từ ai-service

- Chạy `.venv/Scripts/python.exe -m pytest` khi có môi trường. Dùng fake provider và file giả.
- Thử A/B khác chủ, hai file cùng chủ, nguồn sai, injection, lỗi tạm thời và kết quả về sau khi xóa. Không gọi LLM trả phí mặc định.
- Nếu thay hợp đồng nội bộ, kiểm tra cả AiClient NestJS và phản hồi công khai. Health chỉ kiểm tra tiến trình.
