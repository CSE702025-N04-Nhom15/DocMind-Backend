# NestJS · Ranh giới module và trách nhiệm

Áp dụng cho `src/`. Xem [quy ước mức độ](../../AGENTS.md), [API](api-convention.md) và [bảo mật](security-convention.md). Các ví dụ minh họa chuẩn cho module mới, không yêu cầu tái cấu trúc health check.

## Tổ chức code

- `src/modules/<domain>/` chứa auth, users, documents, chat, summaries, analysis hoặc admin. Ví dụ `documents.module.ts` đăng ký `DocumentsController`, `DocumentsService` và khi cần `DocumentsRepository`. DTO ở `dto/rename-document.dto.ts`. Chỉ tạo file có nhiệm vụ thực.
- `common/` chứa guard, pipe, decorator, interceptor, filter dùng chung. `config/` đọc và kiểm tra cấu hình. `database/` quản lý vòng đời Prisma. `integrations/ai/` và `integrations/storage/` cô lập I/O.
- Module sở hữu nghiệp vụ, chỉ export provider mà module khác cần. Inject qua constructor với `private readonly`. Tránh vòng phụ thuộc. Không tự `new PrismaClient()` trong mỗi service, không tạo interface chỉ để lặp chữ ký class.
- Tên file kebab-case kèm hậu tố trách nhiệm, class/type/interface PascalCase, hàm và biến camelCase, hằng cố định cấp module UPPER_SNAKE_CASE. Boolean dùng is/has/can/should. Ví dụ `canRetry`, `MAX_FILE_SIZE_BYTES`. Hàm đặt theo hành động như `renameDocument`.
- Giữ strict. Dữ liệu ngoài biên dùng `unknown` và thu hẹp kiểu. MUST NOT ép kiểu để né kiểm tra. Bắt lỗi có chủ đích, xử lý hoặc chuyển tiếp Promise.

## Luồng một request

| Vị trí | Trách nhiệm |
| --- | --- |
| Guard | Xác thực, kiểm tra tài khoản còn hoạt động và role hiện tại. Không thay ownership |
| Pipe và DTO | Kiểm tra path, query, body và multipart tại runtime trước khi dùng |
| Controller | Nhận principal, lấy dữ liệu hợp lệ, gọi service, ánh xạ HTTP. Không gọi Prisma |
| Service | Quyết định quyền trên tài nguyên, chuyển trạng thái, điều phối giao dịch và I/O |
| Repository | Cô lập truy vấn phức tạp, điều kiện lặp lại hoặc truy vấn cần khóa. Nhận transaction client khi cần |
| Integration | Đặt timeout theo tác vụ, kiểm tra schema phản hồi, phân loại lỗi phụ thuộc |
| Filter và interceptor | Filter chuẩn hóa lỗi. Interceptor lo đo thời gian hoặc bọc JSON đúng một lần |

CRUD đơn giản MAY dùng Prisma trực tiếp trong service. Tách repository khi điều kiện cùng chủ được lặp ở danh sách, chi tiết và tải xuống. Không tạo BaseRepository hoặc GenericRepository mặc định. Không đưa HTTP exception vào truy vấn.

## Ví dụ đổi tên theo BR-10 và BR-29

`RenameDocumentDto` chỉ nhận `title` là chuỗi không rỗng sau trim. Từ chối khóa thừa như `userId`, `status`, `documentType`. Kiểm tra UUID, giới hạn query, enum và định dạng tại runtime. TypeScript interface không xác thực request. Không tự cài thư viện validation. Dùng pipe đã có hoặc đề xuất sau đánh giá.

```ts
// Sai trong controller. Client kiểm soát cả trường ghi và phạm vi.
return this.prisma.document.update({ where: { id }, data: body });

// Đúng trong controller sau guard và pipe.
return this.documentsService.rename(currentUser.id, id, dto.title);
```

Trong service, xác minh tài liệu còn truy cập được. Ghi có điều kiện theo id, chủ và trạng thái cho phép trong cùng thao tác hoặc giao dịch. Nếu không còn khớp, trả lỗi an toàn. Dựa vào ràng buộc duy nhất để xử lý tranh chấp tên khi triển khai, không chỉ kiểm tra trước. Trả DTO chỉ gồm trường công khai.

## Cấu hình và kiểm chứng

- Đọc biến môi trường tại biên cấu hình. Kiểm tra PORT hợp lệ, AI_URL nội bộ, DATABASE_URL và secret của tính năng được bật. Dừng sớm khi thiếu cấu hình bắt buộc, không in giá trị. Phân biệt mặc định dev với production. Chỉ đưa placeholder vào `.env.example`.
- Phản hồi lỗi dùng [API](api-convention.md). Log theo danh sách trường cho phép trong [security](security-convention.md).
- Kiểm tra DTO có khóa thừa, thao tác chéo chủ, xung đột tên và AI mất kết nối. Chạy [Jest và build](testing-convention.md), đối chiếu Swagger và consumer.
