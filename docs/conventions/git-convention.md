# Git · Hai repository độc lập

GitHub Flow đơn giản hóa cho một người. `main` là nhánh ổn định. Không cần develop hoặc release dài hạn. Thư mục workspace cha không thuộc lịch sử hai repo.

## Bắt đầu và giới hạn của Agent

1. Tại từng repo, đọc `git status -sb`, `git diff`, `git diff --cached` và lịch sử liên quan. Xác định nhánh và thay đổi sẵn có. Không tự stash, bỏ thay đổi hoặc chuyển nhánh khi có nguy cơ ghi đè.
2. Hỏi trước khi tạo hoặc chuyển branch và tạo worktree, kể cả sau duyệt thiết kế. Nếu đã được cho phép đúng thao tác và repo thì không hỏi lại. Khi chưa được phép, không tự chọn sửa trên main thay cho nhánh bắt buộc.
3. Commit, push, tạo PR và merge chỉ khi được yêu cầu riêng đúng phạm vi. Không suy quyền push từ commit. Cấm force push, reset phá hủy dữ liệu, clean mất file hoặc tự động chạy thao tác Git theo skill.

## Nhánh và commit

Nhánh ngắn từ main đã kiểm tra, tên tiếng Anh kebab-case theo một mục tiêu.

| Mục tiêu | Ví dụ |
| --- | --- |
| Tính năng | `feature/auth`, `feature/document-management`, `feature/ai-chat` |
| Lỗi | `fix/document-upload` |
| Cấu trúc | `refactor/auth-service` |
| Tài liệu | `docs/api-contract` |
| Kiểm thử | `test/document-ownership` |
| Bảo trì | `chore/eslint-config` |

Dùng Conventional Commits, động từ tiếng Anh, scope tùy chọn. Type gồm feat, fix, refactor, docs, test, chore, build, ci, perf, style. Đánh dấu breaking change bằng ! và mô tả chuyển đổi sau khi được duyệt.

- Đúng `fix(documents): reject duplicate titles per owner`.
- Sai `update stuff` vì không chỉ ra hành vi và phạm vi.

Chỉ chọn path liên quan, kiểm tra cả staged diff và file mới. Không gom format hàng loạt vào thay đổi nghiệp vụ. Commit schema cùng migration mới, SQL đặc thù, test và ERD liên quan trong cùng thay đổi có thể review. Không sửa migration đã áp dụng hoặc commit dump DB.

## Review và tích hợp

- Tính năng, migration và thay đổi quan trọng cần PR. Ghi mục tiêu, FR/BR/AC, tác động API và dữ liệu, cách thử, kết quả, rủi ro và cách phục hồi. Tự review diff theo từng file. Với rủi ro cao, yêu cầu review và nêu phần chưa kiểm chứng.
- Kiểm tra không lộ secret, không bỏ quyền, không giảm test, không thêm dependency chưa duyệt. Kiểm tra `.gitignore` loại .env thực, uploads, node_modules, dist, coverage, .venv, cache, log. Giữ .env.example, lockfile và migration trong Git. Ignore không bảo vệ file đã được track.
- Hai repo MAY dùng cùng tên nhánh. Mỗi repo có PR riêng và tham chiếu chéo. Chốt DTO, error, cookie và Swagger trước. Ưu tiên backend tương thích ngược, cập nhật frontend rồi mới gỡ hợp đồng cũ khi đã duyệt. Nếu API nội bộ đổi, kiểm tra FastAPI và AiClient cùng PR backend.
- Trước merge kiểm tra build, test, smoke liên quan và phương án phục hồi không mất dữ liệu. Mặc định Squash and Merge với tiêu đề Conventional Commit. Chỉ đồng bộ hoặc dọn nhánh khi được phép.
