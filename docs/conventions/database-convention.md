# PostgreSQL, Prisma và pgvector

Đọc [schema](../../prisma/schema.prisma), [migration](../../prisma/migrations/), [ERD](../ERD.md) và [khoảng cách với SRS](../requirements/SRS.md). Schema và SQL mô tả mã nguồn. Muốn kết luận DB cụ thể đã áp dụng gì phải kiểm tra trạng thái đúng môi trường.

## Mô hình và khóa

- Model số ít PascalCase, field camelCase. Bảng số nhiều snake_case qua `@@map`, cột snake_case qua `@map`. Ví dụ `DocumentChunk.documentId` ánh xạ tới `document_chunks.document_id`.
- PK `id` dùng `String @id @default(uuid())` lưu TEXT. FK `<entity>_id` cùng kiểu. UUID từ Prisma không phải default SQL. Đường ghi ngoài Prisma phải cấp UUID hợp lệ. Không tự đổi sang native UUID.
- Enum PascalCase, giá trị UPPER_SNAKE_CASE. Role và DocumentStatus đã là enum. User.status vẫn là String. Đổi enum phải xem dữ liệu cũ, migration và API.
- Dùng unique cho bất biến. Giữ email, file_key, một summary mỗi document và cặp (document_id, chunk_index). BR-10 cần duy nhất theo chủ và tên đã trim, bỏ phân biệt hoa thường, giữ đuôi. Không dùng unique title toàn cục. Chưa có ràng buộc này, kiểm tra xung đột dữ liệu cũ trước khi đề xuất migration.
- Index dựa trên truy vấn thực. Đã có index documents.user_id. Kiểm tra kế hoạch truy vấn trên dữ liệu giả đại diện trước khi thêm index ghép. Không lặp index đã có từ unique. Chưa ấn định chiều vector, metric hay index gần đúng.

## Thời điểm và giao dịch

- `created_at` giữ thời điểm tạo, `updated_at` phản ánh lần sửa với bảng cần theo dõi. Hiện dùng TIMESTAMP(3) không kèm múi giờ. Duy trì UTC cho phiên DB và các đường ghi, đặc biệt CURRENT_TIMESTAMP. API serialize UTC có Z. Không tự đổi kiểu cột.
- Migration 0002 đặt trigger UTC cho users và documents bên cạnh Prisma @updatedAt. Không giả định trigger áp dụng cho document_summaries. Test cả Prisma lẫn SQL.
- Ngày hạn mức lấy theo Asia/Ho_Chi_Minh (UTC+7), từ 00:00 đến trước 00:00 hôm sau. Không cắt ngày trực tiếp từ chuỗi UTC.
- Service mở transaction ngắn, truyền cùng client cho repository. Ghi nội dung và nguồn thay thế nguyên tử. Lỗi phải giữ bản cũ. Không giữ khóa trong lúc gọi LLM, chờ retry hoặc thao tác kho file.
- Khi cạnh tranh upload hoặc quota, không tách đọc tổng và ghi độc lập. Dùng cơ chế nguyên tử đã duyệt, ví dụ giữ chỗ trong transaction theo chủ/ngày/loại rồi quyết toán một lần theo mã tác vụ. Kiểm tra đồng thời ở lượt cuối. Cách lưu vẫn cần thiết kế riêng.
- FK bảo đảm tồn tại, chưa bảo đảm chủ phiên trùng chủ file hoặc nguồn cùng tài liệu. Kiểm tra khi ghi và đọc. Không cascade từ USER sang tài liệu. Cascade từ tài liệu dọn dữ liệu phụ thuộc trong DB. BR-11 còn yêu cầu chặn ngay, hủy tác vụ, dọn kho và ngăn kết quả muộn phục hồi dữ liệu. Chỉ trả dung lượng sau khi dọn thành công.

## Phân quyền mục tiêu

| Role đề xuất | Cho phép | Loại trừ |
| --- | --- | --- |
| docmind_api | NestJS đọc ghi nghiệp vụ và điều phối vòng đời | DDL, quyền quản trị DB |
| docmind_ai | Đọc metadata tối thiểu, đọc ghi chunk/vector trong phạm vi được cấp | users, mật khẩu, chat trực tiếp, quota, kết quả nghiệp vụ, DDL |
| docmind_migration | Quy trình Prisma quản lý schema | Chạy ứng dụng thường ngày |

Compose hiện chưa tách các role này hoặc cấp DATABASE_URL cho AI. Không sao chép credential của API. Thiết kế quyền thực thi giới hạn theo hàng và cột trước khi cấp truy cập, ví dụ view giới hạn cột kết hợp chính sách theo hàng và phạm vi tin cậy. GRANT bảng đơn thuần không cô lập chủ. Kiểm thử bằng role thật trên DB thử. FastAPI không tự migrate.

Ví dụ SQL minh họa điều kiện tối thiểu cho retrieval tương tác, sau kiểm tra consent và quyền còn hiệu lực. Bind tham số bằng driver.

```sql
-- Sai vì chỉ giới hạn tài liệu
SELECT content FROM document_chunks WHERE document_id = $1;

-- Đúng về phạm vi chủ và file, trước khi xếp hạng vector
SELECT c.id, c.content
FROM document_chunks AS c
JOIN documents AS d ON d.id = c.document_id
WHERE d.id = $1 AND d.user_id = $2 AND d.status = 'READY'
  AND c.embedding IS NOT NULL
ORDER BY c.embedding <=> $3::vector
LIMIT $4;
```

Toán tử chỉ là ví dụ nếu chọn cosine. Loại embedding null trước khi xếp hạng, giới hạn số kết quả. Không coi SQL minh họa là cơ chế cấp quyền hoàn chỉnh.

## Checklist migration

1. Đối chiếu schema, SQL, extension, trigger và `npx prisma migrate status` trên DB được phép với CLI cục bộ. Phân biệt migration chờ áp dụng và schema drift.
2. Chỉ tạo migration mới bằng Prisma trong môi trường phát triển cô lập đã duyệt. Kiểm tra SQL tùy chỉnh cho Unsupported("vector"), trigger và constraint. Không reset, db push để né migration hay sửa lịch sử đã áp dụng.
3. Đánh giá khóa, backfill, giá trị null, trùng tên, sao lưu và phương án phục hồi. Thử dữ liệu cũ giả, kiểm tra bảo toàn số hàng, quan hệ và quyền. Nếu có nguy cơ mất dữ liệu, dừng và báo.
4. Review schema, SQL mới, ERD và test cùng thay đổi. Hỏi trước khi deploy vào DB hiện có, kể cả qua khởi động Docker API tự chạy `npm run db:deploy`. Kiểm tra lại trạng thái và truy vấn đại diện sau khi áp dụng.
