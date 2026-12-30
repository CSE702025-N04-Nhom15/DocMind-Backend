# Kiểm thử NestJS, FastAPI và dữ liệu

Tra [ma trận](../requirements/traceability-matrix.md), [tiêu chí](../requirements/acceptance-criteria.md) và [NFR](../requirements/non-functional-requirements.md). Ưu tiên quyền và bảo mật → nghiệp vụ → RAG và nguồn → phục hồi → coverage.

## Cách viết test

- Với hành vi mới hoặc lỗi, viết test thất bại đúng lý do, sửa tối thiểu, chạy lại rồi refactor khi xanh. Dùng Given/When/Then, tên mô tả kết quả quan sát được như `rejects another owner's document without calling AI`. Không đổi kỳ vọng chỉ để qua test.
- Jest kiểm tra service, pipe và mapping bằng mock cô lập. Supertest kiểm tra request thực qua prefix, guard, filter và validation như runtime. Không mock chính logic phân quyền đang kiểm tra. Đối chiếu cả body, status, cookie, DB và số lần gọi tích hợp.
- Pytest dùng `tests/test_*.py`, fixture độc lập, HTTPX ASGITransport cho router, fake clock và provider mặc định. Unit test parser, chunk, retry, prompt và citation. Tách test model thật có chi phí và dữ liệu giả được duyệt.
- Integration dùng DB và kho riêng cho test, đúng pgvector và quyền ứng dụng. Không chạy trên dữ liệu người dùng. Rollback transaction khi khả thi, cô lập từng test và xác nhận tài nguyên ngoài DB đã dọn. Không reset DB. Kiểm tra race bằng hai thao tác đồng thời có điểm đồng bộ, không chỉ hai lần gọi tuần tự.

## Tình huống phải kiểm tra khi sửa luồng tương ứng

| Nhóm | Dữ liệu giả và kết quả cần chứng minh |
| --- | --- |
| Auth, RBAC | Email trùng đồng thời chỉ tạo một USER. JWT hết hạn 401, bị khóa sau cấp 403, ADMIN không xem file. Thử CSRF sai |
| Ownership | A dùng ID file, session hoặc nguồn của B. Kiểm tra cả đọc, sửa, xóa, retrieval và không gửi dữ liệu ra ngoài |
| Upload | Consent thiếu không lưu. Thử file thứ 50/51, 20 MB và vượt 1 byte, PDF 100/101 trang, DOCX sai nội dung, trùng tên sau trim |
| Xử lý | Embedding lỗi giữa chừng, retry không nhân đôi, xóa trong PROCESSING và kết quả về muộn không phục hồi dữ liệu |
| Quota | Còn một lượt, hai request đồng thời. Chỉ một được dùng lượt. 429 không gọi provider. Thử trước và sau 00:00 UTC+7 |
| RAG | Hai file cùng chủ, hai chủ, hai phiên, 6 cặp chỉ dùng 5 cặp cuối. Injection không đổi phạm vi. Nguồn giả bị chặn, PDF và DOCX mở đúng vị trí |
| Phục hồi | Hai lỗi tạm thời rồi thành công, chờ 2 và 5 giây, tính một lượt. Không retry xác thực. Timeout khi tạo lại giữ nội dung và nguồn cũ |
| DB | Kiểm tra constraint, cascade, quyền role, trigger và Prisma. Sai giữa giao dịch không để lại nửa kết quả |

## Đánh giá riêng

NFR-03 dùng 20 file giả và 100 câu, mỗi loại 5 file và 25 câu. Chốt đáp án, nguồn và nhãn câu nối tiếp hoặc thiếu căn cứ trước khi chạy. Trả lời đúng ≥ 85% trên câu có đáp án, trích dẫn đúng ≥ 90% trên câu cần nguồn, từ chối đúng kèm gợi ý ≥ 90% trên câu thiếu căn cứ. Mẫu số 0 không đạt. Thiếu nguồn tính sai, phân tích riêng từng nguồn bịa.

NFR-01 đo P95 từng nhóm với 20 người đồng thời, tính cả retry. API thường và auth ≤ 2 giây, hỏi ≤ 15 giây, tóm tắt ≤ 60 giây, phân tích ≤ 90 giây, PDF 100 trang từ tiếp nhận đến READY ≤ 5 phút. Ghi cấu hình, model, kích thước, lỗi và số mẫu. Không chuyển các ngưỡng này thành timeout mặc định.

## Kiểm chứng

Từ backend khi đã có dependency, chạy `npm test` và `npm run build`. Từ ai-service chạy `.venv/Scripts/python.exe -m pytest`. Sau khi build hai repo, từ backend chạy `ai-service/.venv/Scripts/python.exe infra/scripts/smoke.py` theo [README](../../README.md). Script chỉ kiểm tra kết nối. Script `infra/scripts/check-updated-at.cjs` có ghi rồi rollback, chỉ dùng trên DB thử được phép.

SHOULD đạt line coverage backend ≥ 75%, AI Service ≥ 75%, module critical ≥ 90%. Chưa chặn CI. Báo riêng lệnh, môi trường, số test, lỗi và phần chưa đo. Không suy kết quả nghiệp vụ từ health test.
