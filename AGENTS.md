# DocMind Backend · NestJS và FastAPI

Giữ modular monolith NestJS, Prisma, PostgreSQL + pgvector và FastAPI nội bộ. Một người, 10 tuần. Frontend là repo riêng, không chuyển thành monorepo.

## Tra cứu trước khi sửa

Đọc [MVP](docs/DocMind_MVP_10_tuan.md) trước khi đề xuất phạm vi. [SRS v1.0](docs/requirements/SRS.md) ưu tiên về nghiệp vụ. Tra [FR → BR, EX, AC](docs/requirements/traceability-matrix.md), [phân quyền](docs/requirements/permission-matrix.md) và [NFR](docs/requirements/non-functional-requirements.md). Phân biệt mục tiêu và code hiện tại.

| Công việc | Đọc |
| --- | --- |
| Controller, DTO, Service, Repository | [NestJS](docs/conventions/backend-convention.md) |
| Route, status, error, Swagger | [API](docs/conventions/api-convention.md) |
| Prisma, SQL, index, transaction | [Database](docs/conventions/database-convention.md), [ERD](docs/ERD.md), [schema](prisma/schema.prisma) và migration |
| AI | [Hướng dẫn AI](ai-service/AGENTS.md), [pipeline](docs/conventions/ai-service-convention.md) |
| Auth, file, dữ liệu riêng | [Bảo mật](docs/conventions/security-convention.md) |
| Kiểm thử, review | [Testing](docs/conventions/testing-convention.md), [Git](docs/conventions/git-convention.md) |

MUST là bắt buộc, MUST NOT là cấm, SHOULD và SHOULD NOT là khuyến nghị, MAY là tùy chọn. Chỉ dẫn trực tiếp là bắt buộc trừ khi ghi khác. Convention mô tả chuẩn triển khai, không xác nhận tính năng đã có.

## Ranh giới thực thi

- Controller mỏng, service điều phối nghiệp vụ. Chỉ tách repository khi truy vấn phức tạp hoặc dùng lại. Kiểm tra chủ sở hữu trên mọi đường truy cập.
- JWT 24 giờ trong HttpOnly Cookie, chống CSRF, không refresh. Kiểm tra trạng thái tài khoản mỗi request cần xác thực. ADMIN chỉ quản lý tài khoản USER, không đọc file.
- NestJS giữ quyền quyết định consent, hạn mức, lịch sử và công bố kết quả. FastAPI chỉ nhận phạm vi đã được cấp.
- Chỉ Prisma quản lý migration. Dockerfile API tự chạy `db:deploy` khi khởi động. Đánh giá migration chờ áp dụng và xin phép trước khi có thể thay đổi DB hiện có.
- Khi frontend không có ở `../frontend`, đối chiếu hợp đồng và ghi rõ chưa kiểm thử tích hợp với giao diện.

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

## Chọn Superpowers theo nhiệm vụ

Đầu phiên đọc `.agents/skills/using-superpowers/SKILL.md` tại workspace DocMind nếu có. Dùng tên skill trực tiếp trong Codex, ưu tiên skill người dùng chỉ định. Nếu thiếu, kiểm tra danh sách khả dụng, không tự cài hay giả định đã chạy. Dùng quy tắc tại đây và báo nếu thiếu skill bắt buộc cản trở công việc.

| Tình huống | Skill và điểm dừng |
| --- | --- |
| Phân tích, giải thích | `using-superpowers` để chọn skill, chỉ đọc nếu không được giao sửa |
| Tính năng hoặc thiết kế mới | `brainstorming`, chờ duyệt thiết kế rồi `writing-plans` |
| Triển khai theo kế hoạch | `executing-plans` trong phạm vi đã duyệt |
| Hành vi kiểm thử được | `test-driven-development`, chứng kiến test thất bại đúng nguyên nhân rồi sửa và cải thiện |
| Lỗi | `systematic-debugging` tìm nguyên nhân gốc trước khi sửa, thêm test hồi quy |
| Thay đổi lớn hoặc rủi ro cao | `requesting-code-review`, kiểm tra quyền, lỗi, phục hồi và phạm vi ảnh hưởng |
| Nhận phản hồi | `receiving-code-review`, xác minh trước khi áp dụng |
| Trước khi báo xong | `verification-before-completion` với bằng chứng mới |
| Cần cô lập | `using-git-worktrees` sau khi kiểm tra Git và được phép |
| Kết thúc nhánh | `finishing-a-development-branch` để trình bày lựa chọn, tuân thủ quyền Git |

Sửa tài liệu hoặc thay đổi nhỏ không có thiết kế mới chỉ cần kiểm tra phù hợp. Không ép chạy mọi skill.

## Lệnh từ backend khi đã có dependency

- `npm test` chạy Jest và Supertest. `npm run build` kiểm tra và biên dịch TypeScript. Chạy dev có transpile-only nên không thay build.
- FastAPI dùng lệnh trong [hướng dẫn riêng](ai-service/AGENTS.md).
- Xem [README](README.md) trước khi kiểm tra liên thông. Không tự cài gói, khởi động Compose hay chạy script ghi dữ liệu để thay thế một kiểm tra còn thiếu.
