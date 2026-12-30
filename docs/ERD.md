# ERD DocMind · MVP

Sơ đồ phản ánh [schema Prisma](../prisma/schema.prisma) và [migrations](../prisma/migrations/). Mở Markdown Preview trong VS Code bằng Ctrl+Shift+V với hỗ trợ Mermaid.

## Quan hệ tổng quan

```mermaid
erDiagram
    users ||--o{ documents : "sở hữu"
    documents ||--o{ document_chunks : "chia thành"
    users ||--o{ chat_sessions : "mở phiên"
    documents ||--o{ chat_sessions : "được hỏi trong"
    chat_sessions ||--o{ chat_messages : "gồm"
    chat_messages ||--o{ message_citations : "dẫn nguồn"
    document_chunks ||--o{ message_citations : "làm bằng chứng"
    documents ||--o| document_summaries : "có tóm tắt"
    documents ||--o{ risk_findings : "có phát hiện"
    document_chunks ||--o{ risk_findings : "làm bằng chứng"
```

Mỗi hàng bên phải thuộc đúng một hàng bên trái theo từng quan hệ. Đầu nối vòng tròn và chân quạ biểu thị từ 0 đến nhiều. Riêng một tài liệu có từ 0 đến 1 bản tóm tắt.

## Cột và khóa

PK là khóa chính, FK là khóa ngoại, UK là khóa duy nhất. Prisma tạo UUID và lưu dưới dạng TEXT. Ba cột có thể để trống là page_number, section và embedding.

```mermaid
erDiagram
    users ||--o{ documents : "sở hữu"
    documents ||--o{ document_chunks : "chia thành"
    users ||--o{ chat_sessions : "mở phiên"
    documents ||--o{ chat_sessions : "được hỏi trong"
    chat_sessions ||--o{ chat_messages : "gồm"
    chat_messages ||--o{ message_citations : "dẫn nguồn"
    document_chunks ||--o{ message_citations : "làm bằng chứng"
    documents ||--o| document_summaries : "có tóm tắt"
    documents ||--o{ risk_findings : "có phát hiện"
    document_chunks ||--o{ risk_findings : "làm bằng chứng"

    users {
        TEXT id PK
        TEXT email UK
        TEXT password_hash
        Role role
        TEXT status
        TIMESTAMP(3) created_at
        TIMESTAMP(3) updated_at
    }
    documents {
        TEXT id PK
        TEXT user_id FK
        TEXT title
        TEXT file_key UK
        TEXT mime_type
        INTEGER size
        DocumentStatus status
        TIMESTAMP(3) created_at
        TIMESTAMP(3) updated_at
    }
    document_chunks {
        TEXT id PK
        TEXT document_id FK
        INTEGER chunk_index
        INTEGER page_number "nullable"
        TEXT section "nullable"
        TEXT content
        vector embedding "nullable"
    }
    chat_sessions {
        TEXT id PK
        TEXT user_id FK
        TEXT document_id FK
        TEXT title
        TIMESTAMP(3) created_at
    }
    chat_messages {
        TEXT id PK
        TEXT session_id FK
        TEXT role
        TEXT content
        TIMESTAMP(3) created_at
    }
    message_citations {
        TEXT id PK
        TEXT message_id FK
        TEXT chunk_id FK
        TEXT quoted_text
    }
    document_summaries {
        TEXT id PK
        TEXT document_id FK, UK
        TEXT content
        TIMESTAMP(3) updated_at
    }
    risk_findings {
        TEXT id PK
        TEXT document_id FK
        TEXT chunk_id FK
        TEXT category
        TEXT explanation
        TEXT suggested_question
    }
```

- Cặp `(document_id, chunk_index)` là duy nhất trong `document_chunks`. Các tài liệu khác nhau có thể dùng cùng chỉ số đoạn.
- `Role` gồm USER và ADMIN. `DocumentStatus` gồm PENDING, PROCESSING, READY và FAILED.
- Khi xóa bản ghi tài liệu, PostgreSQL xóa dây chuyền các đoạn, phiên chat, tin nhắn, trích dẫn, tóm tắt và phát hiện liên quan. Ứng dụng vẫn cần hủy tác vụ và dọn file gốc.

Trong `users` và `documents`, `updated_at` tự cập nhật khi sửa qua Prisma hoặc SQL. Với dữ liệu có trước migration 0002, giá trị ban đầu lấy từ `created_at`.

## Ví dụ truy nguồn

Trong hợp đồng giả định, Điều 5 trang 3 ghi tiền cọc 6 triệu đồng. Khi người dùng hỏi về tiền cọc, câu trả lời nằm trong `chat_messages`. Mỗi dòng `message_citations` lưu câu trích và trỏ tới một đoạn `document_chunks` để giao diện mở đúng trang. Một câu trả lời có thể dẫn nhiều đoạn.

## Đề xuất trước khi triển khai nghiệp vụ

Các khóa ngoại hiện kiểm tra sự tồn tại của từng bản ghi. Cần kiểm tra thêm ba điều kiện khi ghi dữ liệu và kiểm thử trường hợp sai.

1. Chủ phiên chat phải là chủ tài liệu được hỏi.
2. Đoạn được trích dẫn phải thuộc tài liệu của phiên chat.
3. Đoạn làm bằng chứng cho phát hiện phải thuộc chính tài liệu được phân tích.

Bản tóm tắt hiện chỉ lưu nội dung. Nếu cần mở nguồn cho từng ý tóm tắt, có thể thêm bảng liên kết với các đoạn sau khi chốt yêu cầu.
