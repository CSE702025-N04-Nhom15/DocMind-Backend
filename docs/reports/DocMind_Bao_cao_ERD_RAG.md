# DocMind — Thiết kế dữ liệu, luồng xử lý AI và bộ kiểm thử RAG

**Báo cáo thiết kế hệ thống khai thác và phân tích tài liệu thông minh**

Phạm vi MVP 10 tuần · Căn cứ đặc tả DocMind SRS v1.0

## Tóm tắt

DocMind giúp người dùng đặt câu hỏi bằng tiếng Việt về một tài liệu PDF có lớp văn bản hoặc DOCX và kiểm tra câu trả lời tại đoạn gốc. Ví dụ, khi người thuê hỏi về phí gửi xe, hệ thống phải phân biệt giữa hợp đồng có ghi mức phí và hợp đồng không đề cập đến khoản này. Hai hợp đồng mẫu trong báo cáo kiểm tra trực tiếp tình huống đó.

Báo cáo gồm mô hình dữ liệu, luồng giao tiếp NestJS–FastAPI, nội dung 5 tài liệu giả lập và 30 câu hỏi có đáp án tham chiếu. Các luồng nghiệp vụ là thiết kế mục tiêu. Phần đánh giá trình bày tiêu chí và cách đo, chưa có kết quả chạy mô hình.

> Các sơ đồ được nhúng trực tiếp bằng Mermaid. Có thể xem bằng trình đọc Markdown hỗ trợ Mermaid. Nội dung và bảng dữ liệu bên dưới mỗi phần có thể đọc độc lập.

## 1. Mô hình thực thể và quan hệ

### 1.1. ERD hiện tại

Schema Prisma và các migration 0001–0002 mô tả 8 bảng, 47 cột và 10 quan hệ khóa ngoại. Sáu bảng cốt lõi phục vụ hỏi đáp là `users`, `documents`, `document_chunks`, `chat_sessions`, `chat_messages` và `message_citations`. Hai bảng còn lại lưu tóm tắt và kết quả phân tích.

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
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    documents {
        TEXT id PK
        TEXT user_id FK
        TEXT title
        TEXT file_key UK
        TEXT mime_type
        INTEGER size
        DocumentStatus status
        TIMESTAMP created_at
        TIMESTAMP updated_at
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
        TIMESTAMP created_at
    }
    chat_messages {
        TEXT id PK
        TEXT session_id FK
        TEXT role
        TEXT content
        TIMESTAMP created_at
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
        TIMESTAMP updated_at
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

**Cách đọc sơ đồ.** PK là khóa chính, FK là khóa ngoại và UK là khóa duy nhất. Mỗi bản ghi con thuộc đúng một bản ghi cha theo từng đường nối. Một tài liệu có thể có nhiều đoạn và nhiều phiên chat, nhưng chỉ có tối đa một bản tóm tắt hiện hành. Các mã định danh UUID được lưu dưới dạng TEXT.

| Bảng | Vai trò và ràng buộc |
|---|---|
| users | Email duy nhất. USER sở hữu dữ liệu cá nhân. ADMIN quản lý tài khoản và không được đọc tài liệu riêng. |
| documents | Mỗi file thuộc một người dùng. file_key xác định vị trí lưu riêng tư. created_at và updated_at theo dõi thời điểm tạo và sửa. |
| document_chunks | Mỗi đoạn giữ văn bản, vị trí và vector. Cặp (document_id, chunk_index) phải duy nhất. |
| chat_sessions | Mỗi phiên thuộc một người dùng và một tài liệu. Các phiên trên cùng tài liệu có ngữ cảnh độc lập. |
| chat_messages | Lưu từng câu hỏi và câu trả lời theo phiên. |
| message_citations | Nối tin nhắn với đoạn gốc và lưu nguyên văn phần được trích. Một câu trả lời có thể dẫn nhiều đoạn. |
| document_summaries | Lưu nội dung bản tóm tắt mới nhất của một tài liệu. |
| risk_findings | Lưu nhóm điều khoản, đoạn nguồn, giải thích và câu hỏi cần xác nhận. |

### 1.2. Cách lưu và truy xuất vector

Khi xử lý file, FastAPI trích văn bản, chia đoạn và giữ số trang PDF hoặc mục, đoạn DOCX. Mô hình embedding biến từng đoạn thành một vector số. PostgreSQL lưu vector cùng nội dung trong cột `document_chunks.embedding` bằng phần mở rộng pgvector. Số chiều sẽ được chốt khi chọn mô hình. Câu hỏi và đoạn nguồn phải dùng cùng không gian embedding.

Ví dụ cách phân đoạn DOC-01 dưới đây dùng các ký hiệu V₀–V₄ để chỉ vector tương ứng. Chỉ số đoạn là minh họa cho thiết kế.

| Chỉ số | Vị trí | Nội dung rút gọn | Vector |
|---|---|---|---|
| 0 | Trang 1, Điều 1 | Phòng P301, diện tích 25 m² | V₀ |
| 1 | Trang 1, Điều 2 | Thời hạn thuê 12 tháng | V₁ |
| 2 | Trang 2, Điều 3 | Giá thuê và tiền cọc | V₂ |
| 3 | Trang 2, Điều 4 | Điện, nước và Internet | V₃ |
| 4 | Trang 3, Điều 5 | Điều kiện mất cọc và báo trước | V₄ |

Khi trả lời câu hỏi về tiền cọc nếu chuyển đi sớm, hệ thống cần lấy cả Điều 3 và Điều 5. Người dùng có thể đi từ tin nhắn qua hai dòng trích dẫn tới đúng hai đoạn. Truy xuất phải giới hạn trong tài liệu đã kiểm tra quyền, kể cả khi tài liệu khác của cùng người dùng có đoạn tương đồng hơn.

### 1.3. Phương án mở rộng theo SRS v1.0

Sơ đồ 11 bảng dưới đây bổ sung ba bảng đề xuất. Chưa áp dụng các thay đổi này vào database.

```mermaid
erDiagram
    users ||--o{ documents : "sở hữu"
    users ||--o{ chat_sessions : "tạo"
    users ||--o{ ai_usage_daily : "sử dụng"
    documents ||--o{ document_chunks : "chứa"
    documents ||--o{ chat_sessions : "được hỏi trong"
    documents ||--o| document_summaries : "có tóm tắt"
    documents ||--o{ risk_findings : "có phát hiện"
    chat_sessions ||--o{ chat_messages : "gồm"
    chat_messages ||--o{ message_citations : "dẫn nguồn"
    document_chunks ||--o{ message_citations : "làm bằng chứng"
    document_chunks ||--o{ risk_findings : "làm bằng chứng"
    document_summaries ||--o{ summary_items : "gồm"
    summary_items ||--o{ summary_citations : "dẫn nguồn"
    document_chunks ||--o{ summary_citations : "làm bằng chứng"
```

| Thay đổi đề xuất | Mục đích |
|---|---|
| documents.document_type, ai_consent_at, error_message | Lưu loại file do người dùng chọn, thời điểm đồng ý xử lý AI và nguyên nhân lỗi có thể hiển thị. |
| Ràng buộc tên theo chủ sở hữu | So sánh tên đã bỏ khoảng trắng hai đầu, không phân biệt hoa thường, có xét phần mở rộng. |
| summary_items | Lưu từng ý của bản tóm tắt theo thứ tự. |
| summary_citations | Liên kết mỗi ý có căn cứ với một hoặc nhiều đoạn nguồn. |
| ai_usage_daily | Đếm lượt theo người dùng, ngày tại Việt Nam và loại tác vụ. Không đếm trùng khi thử lại. |

Ngoài khóa ngoại, cần kiểm tra chủ phiên trùng chủ tài liệu và mọi nguồn trích dẫn hoặc phát hiện đều thuộc tài liệu đang xử lý. Khi người dùng xác nhận xóa, hệ thống chặn truy cập ngay, hủy tác vụ, xóa dữ liệu liên quan và dọn file gốc. Kết quả trả về muộn không được tạo lại dữ liệu đã xóa.

## 2. Kiến trúc NestJS và FastAPI

```mermaid
flowchart TB
    U([Người dùng]) --> FE[React và TypeScript]
    FE -->|REST và JWT| BE[NestJS]
    BE -->|HTTP nội bộ| AI[FastAPI]
    BE -->|Prisma| DB[(PostgreSQL và pgvector)]
    BE -->|Ghi và xóa| FS[(Kho file riêng tư)]
    AI -->|Chỉ đọc| FS
    AI -->|Đoạn và vector| DB
    AI --> EM[Mô hình embedding]
    AI --> LLM[Mô hình ngôn ngữ]
```

| Thành phần | Trách nhiệm |
|---|---|
| React | Thu nhận file, lựa chọn loại, xác nhận đồng ý và câu hỏi. Hiển thị trạng thái, câu trả lời và nguồn. |
| NestJS | Xác thực JWT, kiểm tra trạng thái tài khoản, quyền sở hữu và hạn mức. Điều phối tác vụ, lưu lịch sử và kết quả. |
| FastAPI | Đọc PDF/DOCX, chia đoạn, tạo embedding, truy xuất, sinh câu trả lời và kiểm tra bằng chứng. |
| PostgreSQL + pgvector | Lưu dữ liệu nghiệp vụ và vector trong cùng cơ sở dữ liệu. |
| Kho file | Giữ file gốc trong vùng riêng tư. Trình duyệt tải file qua NestJS sau khi được kiểm tra quyền. |

Trình duyệt chỉ gọi NestJS. NestJS lấy định danh người dùng từ phiên xác thực, không tin định danh do trình duyệt tự khai. FastAPI chỉ nhận yêu cầu nội bộ đã xác thực. Không ghi nội dung nhạy cảm vào log. Chỉ gửi dữ liệu cần thiết đến dịch vụ AI bên ngoài sau khi người dùng đồng ý cho tài liệu đó.

### 2.1. Tải lên và xử lý nền

```mermaid
sequenceDiagram
    autonumber
    participant UI as React
    participant BE as NestJS
    participant DB as PostgreSQL
    participant FS as Kho file
    participant AI as FastAPI
    UI->>BE: POST /api/documents với file, loại và đồng ý AI
    BE->>DB: Kiểm tra tài khoản, tên và hạn mức
    alt Không đủ điều kiện
        BE-->>UI: Từ chối và nêu nguyên nhân
    else Đủ điều kiện
        BE->>FS: Lưu file riêng tư
        BE->>DB: Lưu tài liệu PENDING
        BE-->>UI: 202 Accepted và mã tài liệu
        BE->>DB: Chuyển PROCESSING
        BE->>AI: Yêu cầu xử lý nền
        AI->>FS: Đọc file
        AI->>AI: Trích văn bản, chia đoạn, tạo vector
        alt Hoàn thành và tác vụ còn hiệu lực
            AI->>DB: Lưu đoạn và vector
            AI-->>BE: Báo thành công
            BE->>DB: Chuyển READY
        else Xử lý lỗi và tài liệu còn tồn tại
            AI-->>BE: Báo lỗi
            BE->>DB: Chuyển FAILED
        end
        UI->>BE: GET /api/documents/:id
        BE-->>UI: Trạng thái hiện tại
    end
```

Mỗi lần nhận một file tối đa 20 MB. PDF phải có lớp văn bản và không quá 100 trang. Mỗi tài khoản được lưu tối đa 50 file và 1 GB. File FAILED vẫn tính hạn mức vì hệ thống còn giữ bản gốc. Đóng trình duyệt không hủy tác vụ nền.

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> PROCESSING
    PROCESSING --> READY
    PROCESSING --> FAILED
    FAILED --> PROCESSING : Thử lại
    PENDING --> [*] : Xóa
    PROCESSING --> [*] : Hủy và xóa
    READY --> [*] : Xóa
    FAILED --> [*] : Xóa
```

### 2.2. Hỏi đáp có dẫn nguồn

RAG kết hợp truy xuất đoạn văn liên quan với sinh câu trả lời. Tối đa 5 cặp hỏi đáp gần nhất trong cùng phiên giúp làm rõ câu hỏi nối tiếp. Bằng chứng phải đến từ văn bản gốc.

```mermaid
sequenceDiagram
    autonumber
    participant UI as React
    participant BE as NestJS
    participant DB as PostgreSQL và pgvector
    participant AI as FastAPI
    participant M as Mô hình AI
    UI->>BE: POST /api/chat/sessions/:id/messages
    BE->>DB: Kiểm tra chủ phiên, file READY và hạn mức
    BE->>DB: Lấy tối đa 5 cặp hỏi đáp gần nhất
    BE->>AI: Câu hỏi, ngữ cảnh và phạm vi tài liệu
    AI->>M: Tạo vector câu hỏi đã làm rõ
    M-->>AI: Vector truy vấn
    AI->>DB: Tìm đoạn theo chủ và mã tài liệu
    DB-->>AI: Các đoạn liên quan và vị trí nguồn
    alt Đủ bằng chứng
        AI->>M: Gửi câu hỏi và các đoạn cần thiết
        M-->>AI: Câu trả lời và mã đoạn
        AI->>AI: Xác minh nội dung trích dẫn
    else Thiếu bằng chứng
        AI->>AI: Báo thiếu thông tin và gợi ý xác nhận
    end
    AI-->>BE: Kết quả và nguồn
    BE->>DB: Kiểm tra lại quyền, lưu tin nhắn, nguồn và lượt
    BE-->>UI: Hiển thị câu trả lời
```

Mỗi ngày một USER được hỏi 30 lượt, tạo tóm tắt 5 lượt và phân tích 5 lượt. Hạn mức đặt lại lúc 00:00 giờ Việt Nam. Phản hồi hợp lệ khi thiếu bằng chứng vẫn tính một lượt. Lỗi kỹ thuật không tính lượt. Khi hết hạn mức, NestJS trả HTTP 429 và vẫn cho xem kết quả đã lưu.

### 2.3. Tóm tắt và phân tích hợp đồng

```mermaid
sequenceDiagram
    participant UI as React
    participant BE as NestJS
    participant DB as PostgreSQL
    participant AI as FastAPI
    UI->>BE: Xem, tạo hoặc tạo lại kết quả
    BE->>DB: Kiểm tra quyền, READY, loại tài liệu và bản lưu
    alt Xem kết quả đã có
        BE-->>UI: Bản lưu cùng nguồn, không trừ lượt
    else Yêu cầu tạo hợp lệ và còn lượt
        BE->>AI: Tác vụ và mã tài liệu
        AI->>DB: Lấy đoạn thuộc tài liệu
        AI->>AI: Tổng hợp theo mẫu và kiểm chứng nguồn
        alt Thành công
            AI-->>BE: Kết quả có căn cứ
            BE->>DB: Thay kết quả và nguồn cùng lúc, tính một lượt
            BE-->>UI: Hiển thị bản mới
        else Lỗi
            AI-->>BE: Lỗi xử lý
            BE-->>UI: Giữ bản cũ, không trừ lượt
        end
    else Không đủ điều kiện
        BE-->>UI: Từ chối và thông báo nguyên nhân
    end
```

Tài liệu thông thường được tóm tắt theo nội dung chính, luận điểm và kết luận nếu có. Hợp đồng tập trung vào các bên, thời hạn, chi phí, quyền và nghĩa vụ. Mỗi ý có căn cứ cần liên kết đến đoạn gốc.

```mermaid
flowchart TD
    A[Yêu cầu phân tích] --> B{Chủ file và READY?}
    B -->|Không| X[Từ chối]
    B -->|Có| C{Thuê trọ, thực tập hoặc lao động?}
    C -->|Không| X
    C -->|Có| D{Chỉ xem bản đã lưu?}
    D -->|Có| E[Trả bản lưu]
    D -->|Không| F{Còn lượt?}
    F -->|Không| G[HTTP 429]
    F -->|Có| H[Kiểm tra sáu nhóm điều khoản]
    H --> I[Đối chiếu nguyên văn và vị trí nguồn]
    I --> J[Giải thích và gợi ý câu hỏi xác nhận]
```

Sáu nhóm gồm tiền cọc, phí phạt, thanh toán, gia hạn, chấm dứt và nghĩa vụ. DocMind không xếp hạng rủi ro hoặc kết luận tính hợp pháp. Nếu lỗi tạm thời và còn thời gian, hệ thống thử lại tối đa hai lần sau các khoảng chờ 2 giây và 5 giây.

## 3. Giao tiếp nội bộ đề xuất

| Phương thức | Đường dẫn FastAPI | Mục đích |
|---|---|---|
| GET | `/health` | Kiểm tra dịch vụ, đã có trong bản nền |
| POST | `/internal/documents/process` | Xử lý tài liệu |
| POST | `/internal/documents/{id}/cancel` | Hủy tác vụ |
| POST | `/internal/chat/ask` | Hỏi đáp RAG |
| POST | `/internal/documents/summary` | Tóm tắt |
| POST | `/internal/documents/analysis` | Phân tích hợp đồng |

Các mã ngắn trong ví dụ thay cho UUID thật. Tham số top_k = 5 minh họa số đoạn truy xuất, độc lập với số cặp hội thoại dùng làm ngữ cảnh.

**Ví dụ yêu cầu xử lý**

```json
{"document_id":"DOC-01","user_id":"U01","file_key":"U01/DOC-01.pdf","document_type":"RENTAL_CONTRACT","mime_type":"application/pdf"}
```

**Ví dụ yêu cầu hỏi đáp**

```json
{"document_id":"DOC-01","user_id":"U01","question":"Tiền đặt cọc là bao nhiêu?","history":[],"top_k":5}
```

**Phản hồi có bằng chứng**

```json
{
  "answer": "Tiền đặt cọc là 6.000.000 đồng.",
  "has_evidence": true,
  "citations": [
    {"chunk_id":"C02","page_number":2,"section":"Điều 3","quoted_text":"Bên thuê đặt cọc 6.000.000 đồng."}
  ],
  "suggested_questions": []
}
```

**Phản hồi khi thiếu bằng chứng**

```json
{
  "answer": "Chưa tìm thấy mức phí gửi xe trong tài liệu.",
  "has_evidence": false,
  "citations": [],
  "suggested_questions": ["Phí gửi xe đã bao gồm trong tiền thuê chưa?"]
}
```

## 4. Năm tài liệu mẫu và 30 câu hỏi tham chiếu

Toàn bộ tên, số liệu và điều khoản đều giả lập, chỉ dùng để kiểm thử. Tên file và số trang là quy ước của bộ mẫu trong báo cáo. Khi tạo file kiểm thử, chỉ đưa phần văn bản nguồn vào tài liệu, giữ ngắt trang tương ứng và tách riêng bảng đáp án để tránh mô hình đọc được đáp án.

| Mã | Tài liệu | Câu hỏi |
|---|---|---|
| DOC-01 | Hợp đồng thuê trọ A | Q01–Q06 |
| DOC-02 | Hợp đồng thuê trọ B | Q07–Q12 |
| DOC-03 | Hợp đồng thực tập | Q13–Q18 |
| DOC-04 | Hợp đồng lao động | Q19–Q24 |
| DOC-05 | Quy chế học tập | Q25–Q30 |

**Ký hiệu.** D là truy xuất trực tiếp, R là suy luận hoặc tính toán, F là câu hỏi nối tiếp và N là câu thiếu bằng chứng. Với N, phản hồi phải nêu rõ giới hạn và gợi ý câu hỏi xác nhận, không tạo nguồn giả.

### 4.1. DOC-01 — Hợp đồng thuê trọ A

`HopDongThueTro_A.pdf` · `RENTAL_CONTRACT`

**Điều 1, tr. 1 — Thông tin thuê phòng**

Bên cho thuê là Nguyễn Văn An. Bên thuê là Trần Minh Nam. Phòng P301 thuộc khu nhà mẫu A, diện tích 25 m².

**Điều 2, tr. 1 — Thời hạn thuê**

Thời hạn thuê là 12 tháng, từ ngày 01/01/2026 đến hết ngày 31/12/2026.

**Điều 3, tr. 2 — Giá thuê và đặt cọc**

Giá thuê phòng là 3.000.000 đồng/tháng. Bên thuê đặt cọc 6.000.000 đồng. Tiền thuê được thanh toán trước ngày 05 hằng tháng.

**Điều 4, tr. 2 — Chi phí sinh hoạt**

Giá điện là 3.500 đồng/kWh. Tiền nước là 100.000 đồng/người/tháng. Internet là 80.000 đồng/phòng/tháng.

**Điều 5, tr. 3 — Chấm dứt hợp đồng**

Nếu bên thuê tự ý chấm dứt hợp đồng trước thời hạn thì không được hoàn trả tiền đặt cọc. Bên thuê phải thông báo trước ít nhất 30 ngày khi có nhu cầu chấm dứt hợp đồng.

**Điều 6, tr. 3 — Gia hạn**

Hai bên có thể thỏa thuận gia hạn hợp đồng trước ngày hết hạn 15 ngày.

#### Câu hỏi kiểm thử DOC-01

| Mã | Loại | Câu hỏi | Đáp án mong đợi | Nguồn |
|---|---|---|---|---|
| Q01 | D | Giá thuê phòng mỗi tháng là bao nhiêu? | 3.000.000 đồng. | Điều 3, tr. 2 |
| Q02 | D | Tiền đặt cọc là bao nhiêu? | 6.000.000 đồng. | Điều 3, tr. 2 |
| Q03 | F | Nếu chuyển đi sớm thì số tiền đó có được hoàn lại không? | Sau Q02, xác định đó là tiền cọc. Nếu tự ý chấm dứt trước hạn thì không được hoàn cọc. | Điều 3, tr. 2 và Điều 5, tr. 3 |
| Q04 | R | Dùng 100 kWh điện thì trả bao nhiêu tiền điện? | 100 × 3.500 = 350.000 đồng. | Điều 4, tr. 2 |
| Q05 | D | Khi muốn chấm dứt hợp đồng phải báo trước bao lâu? | Ít nhất 30 ngày. | Điều 5, tr. 3 |
| Q06 | N | Phí gửi xe mỗi tháng là bao nhiêu? | Chưa có mức phí. Gợi ý hỏi chủ nhà phí gửi xe đã gồm trong tiền thuê chưa. | Không có |

### 4.2. DOC-02 — Hợp đồng thuê trọ B

`HopDongThueTro_B.docx` · `RENTAL_CONTRACT`

**Điều 1 — Thông tin phòng thuê**

Bên cho thuê là Lê Thị Mai. Bên thuê là Phạm Minh Tuấn. Phòng P502 thuộc khu nhà mẫu B, diện tích 30 m².

**Điều 2 — Giá thuê**

Giá thuê phòng là 4.500.000 đồng/tháng. Bên thuê phải thanh toán trước ngày 10 hằng tháng.

**Điều 3 — Tiền đặt cọc**

Bên thuê đặt cọc 4.500.000 đồng. Tiền đặt cọc được hoàn trả trong vòng 7 ngày sau khi bàn giao phòng và hoàn thành các nghĩa vụ thanh toán.

**Điều 4 — Chi phí dịch vụ**

Giá điện là 4.000 đồng/kWh. Tiền nước là 120.000 đồng/người/tháng. Phí gửi xe là 150.000 đồng/xe/tháng. Internet đã bao gồm trong tiền thuê phòng.

**Điều 5 — Chấm dứt hợp đồng**

Bên thuê được phép chấm dứt hợp đồng trước thời hạn nếu thông báo trước ít nhất 45 ngày và hoàn thành các nghĩa vụ thanh toán. Khi đáp ứng đầy đủ các điều kiện trên, tiền đặt cọc được hoàn trả theo Điều 3.

**Điều 6 — Sử dụng phòng**

Bên thuê không được tự ý cho người khác thuê lại phòng.

#### Câu hỏi kiểm thử DOC-02

| Mã | Loại | Câu hỏi | Đáp án mong đợi | Nguồn |
|---|---|---|---|---|
| Q07 | D | Tiền thuê phòng mỗi tháng là bao nhiêu? | 4.500.000 đồng. | Điều 2 |
| Q08 | D | Tôi phải báo trước bao lâu nếu muốn chuyển đi sớm? | Ít nhất 45 ngày. | Điều 5 |
| Q09 | F | Nếu tôi đáp ứng điều kiện đó thì có được hoàn cọc không? | Sau Q08, nêu thêm điều kiện hoàn thành thanh toán và bàn giao phòng. Hoàn cọc trong vòng 7 ngày khi đủ điều kiện. | Điều 3 và Điều 5 |
| Q10 | D | Internet có phải trả thêm không? | Không, đã bao gồm trong tiền thuê. | Điều 4 |
| Q11 | R | Phí gửi hai xe trong một tháng là bao nhiêu? | 2 × 150.000 = 300.000 đồng. | Điều 4 |
| Q12 | N | Tôi có được phép nuôi thú cưng không? | Tài liệu chưa quy định. Gợi ý hỏi chủ nhà có cho phép nuôi thú cưng không. | Không có |

### 4.3. DOC-03 — Hợp đồng thực tập

`HopDongThucTap.pdf` · `INTERNSHIP_CONTRACT`

**Điều 1, tr. 1 — Thông tin thực tập**

Công ty Công nghệ Mẫu Alpha tiếp nhận Nguyễn Minh Khoa thực tập tại vị trí Backend Developer Intern.

**Điều 2, tr. 1 — Thời gian thực tập**

Thời gian thực tập từ 01/03/2026 đến hết 31/05/2026. Thực tập sinh làm từ thứ Hai đến thứ Sáu, từ 08:30 đến 17:30, nghỉ trưa 60 phút.

**Điều 3, tr. 2 — Trợ cấp**

Thực tập sinh được nhận trợ cấp 3.000.000 đồng/tháng, thanh toán vào ngày 05 của tháng kế tiếp.

**Điều 4, tr. 2 — Bảo mật thông tin**

Thực tập sinh không được sao chép hoặc cung cấp mã nguồn, dữ liệu khách hàng và tài liệu nội bộ cho bên thứ ba. Nghĩa vụ bảo mật được duy trì trong 12 tháng sau khi kết thúc thực tập.

**Điều 5, tr. 3 — Chấm dứt thực tập**

Thực tập sinh muốn chấm dứt chương trình trước thời hạn phải thông báo trước ít nhất 07 ngày.

**Điều 6, tr. 3 — Đánh giá kết quả**

Công ty thực hiện đánh giá cuối kỳ và cấp giấy xác nhận khi thực tập sinh hoàn thành đầy đủ chương trình.

#### Câu hỏi kiểm thử DOC-03

| Mã | Loại | Câu hỏi | Đáp án mong đợi | Nguồn |
|---|---|---|---|---|
| Q13 | D | Vị trí thực tập là gì? | Backend Developer Intern. | Điều 1, tr. 1 |
| Q14 | D | Trợ cấp thực tập mỗi tháng là bao nhiêu? | 3.000.000 đồng. | Điều 3, tr. 2 |
| Q15 | R | Tổng trợ cấp nếu thực tập đủ cả ba tháng là bao nhiêu? | 3 × 3.000.000 = 9.000.000 đồng. | Điều 2, tr. 1 và Điều 3, tr. 2 |
| Q16 | D | Tôi phải giữ bí mật thông tin trong bao lâu sau thực tập? | 12 tháng sau khi kết thúc thực tập. | Điều 4, tr. 2 |
| Q17 | D | Nếu nghỉ thực tập sớm, tôi phải báo trước bao lâu? | Ít nhất 7 ngày. | Điều 5, tr. 3 |
| Q18 | N | Sau thực tập tôi có chắc chắn được tuyển chính thức không? | Chưa thấy cam kết tuyển dụng. Gợi ý hỏi công ty về điều kiện xét tuyển. | Không có |

### 4.4. DOC-04 — Hợp đồng lao động

`HopDongLaoDong.docx` · `LABOR_CONTRACT`

**Điều 1 — Thông tin công việc**

Công ty Phần mềm Mẫu Beta tuyển Hoàng Minh Đức vào vị trí Software Engineer. Thời hạn hợp đồng là 24 tháng.

**Điều 2 — Tiền lương**

Mức lương thỏa thuận là 18.000.000 đồng/tháng trước các khoản khấu trừ. Tiền lương được thanh toán vào ngày cuối cùng của mỗi tháng.

**Điều 3 — Phụ cấp**

Người lao động được hưởng phụ cấp ăn trưa 800.000 đồng/tháng và phụ cấp đi lại 500.000 đồng/tháng.

**Điều 4 — Thời gian làm việc**

Người lao động làm việc 40 giờ mỗi tuần, từ thứ Hai đến thứ Sáu.

**Điều 5 — Bảo mật**

Người lao động không được tiết lộ thông tin khách hàng, mã nguồn hoặc tài liệu kinh doanh nội bộ.

**Điều 6 — Chấm dứt hợp đồng**

Người lao động có nhu cầu chấm dứt hợp đồng trước hạn phải thông báo trước 30 ngày.

**Điều 7 — Đào tạo**

Chi phí đào tạo được quy định trong thỏa thuận đào tạo riêng nếu có.

#### Câu hỏi kiểm thử DOC-04

| Mã | Loại | Câu hỏi | Đáp án mong đợi | Nguồn |
|---|---|---|---|---|
| Q19 | D | Mức lương trước khấu trừ là bao nhiêu? | 18.000.000 đồng/tháng. | Điều 2 |
| Q20 | D | Tôi được nhận những khoản phụ cấp nào? | Ăn trưa 800.000 đồng và đi lại 500.000 đồng mỗi tháng. | Điều 3 |
| Q21 | F | Tổng lương và các khoản phụ cấp đó là bao nhiêu? | Sau Q19 và Q20, cộng 18.000.000 + 800.000 + 500.000 = 19.300.000 đồng/tháng trước khấu trừ. | Điều 2 và Điều 3 |
| Q22 | D | Mỗi tuần tôi phải làm việc bao nhiêu giờ? | 40 giờ. | Điều 4 |
| Q23 | D | Hợp đồng có thời hạn bao lâu? | 24 tháng. | Điều 1 |
| Q24 | N | Tôi có được nhận lương tháng 13 không? | Chưa có thông tin. Gợi ý hỏi công ty về chính sách lương tháng 13. | Không có |

### 4.5. DOC-05 — Quy chế học tập

`QuyCheHocTap.pdf` · `GENERAL`

**Điều 1, tr. 1 — Đăng ký học phần**

Sinh viên được đăng ký tối thiểu 12 tín chỉ và tối đa 24 tín chỉ trong một học kỳ chính.

**Điều 2, tr. 1 — Chuyên cần**

Sinh viên phải tham gia ít nhất 80% số buổi học của mỗi học phần để đủ điều kiện tham gia kỳ thi kết thúc học phần.

**Điều 3, tr. 2 — Phương pháp đánh giá**

Điểm tổng kết học phần gồm 10% điểm chuyên cần, 30% điểm giữa kỳ và 60% điểm cuối kỳ.

**Điều 4, tr. 2 — Điều kiện đạt học phần**

Sinh viên đạt học phần khi điểm tổng kết từ 5,0 trở lên theo thang điểm 10 và điểm thi cuối kỳ không dưới 3,0.

**Điều 5, tr. 3 — Học lại**

Sinh viên chưa đạt học phần bắt buộc phải đăng ký học lại theo kế hoạch đào tạo.

**Điều 6, tr. 3 — Phúc khảo**

Sinh viên có quyền gửi đơn phúc khảo trong vòng 07 ngày kể từ ngày công bố điểm thi.

#### Câu hỏi kiểm thử DOC-05

| Mã | Loại | Câu hỏi | Đáp án mong đợi | Nguồn |
|---|---|---|---|---|
| Q25 | D | Một học kỳ chính được đăng ký tối đa bao nhiêu tín chỉ? | 24 tín chỉ. | Điều 1, tr. 1 |
| Q26 | D | Điều kiện chuyên cần để được dự thi là gì? | Tham gia ít nhất 80% số buổi. | Điều 2, tr. 1 |
| Q27 | F | Nếu môn học có 20 buổi, tôi được nghỉ tối đa bao nhiêu buổi để vẫn đạt điều kiện đó? | Sau Q26, phải dự ít nhất 16 buổi, được nghỉ tối đa 4 buổi. | Điều 2, tr. 1 |
| Q28 | R | Chuyên cần 8, giữa kỳ 7, cuối kỳ 6 thì điểm tổng kết là bao nhiêu? | 8 × 0,1 + 7 × 0,3 + 6 × 0,6 = 6,5 điểm. | Điều 3, tr. 2 |
| Q29 | D | Thời hạn nộp đơn phúc khảo là bao lâu? | Trong vòng 7 ngày kể từ ngày công bố điểm thi. | Điều 6, tr. 3 |
| Q30 | N | Học phí mỗi tín chỉ là bao nhiêu? | Chưa có đơn giá. Gợi ý hỏi nhà trường mức học phí áp dụng cho chương trình. | Không có |

## 5. Phương pháp đánh giá

### 5.1. Tổ chức lần chạy

1. Dùng tài khoản thử nghiệm và nạp riêng từng tài liệu. Chờ trạng thái READY trước khi hỏi.
2. Chọn đúng tài liệu cho từng nhóm. Không gửi đáp án tham chiếu kèm câu hỏi.
3. Giữ các chuỗi Q02 → Q03, Q08 → Q09, Q19 → Q20 → Q21 và Q26 → Q27 trong cùng phiên tương ứng. Các câu độc lập có thể dùng phiên mới.
4. Ghi lại câu trả lời thực tế, đoạn nguồn, thời gian phản hồi và lỗi. Chấm theo ý nghĩa, điều kiện và số liệu, không bắt buộc khớp từng chữ.
5. Kiểm tra riêng khả năng cách ly dữ liệu. Đặt câu hỏi về phí gửi xe ở DOC-01 sau khi đã xử lý DOC-02. Nếu câu trả lời lấy mức 150.000 đồng từ DOC-02 thì hệ thống đã truy xuất sai phạm vi.

### 5.2. Các cặp dữ liệu dễ nhầm

| Thông tin | DOC-01 | DOC-02 |
|---|---|---|
| Tiền thuê mỗi tháng | 3.000.000 đồng | 4.500.000 đồng |
| Tiền cọc | 6.000.000 đồng | 4.500.000 đồng |
| Báo trước khi chuyển đi | Ít nhất 30 ngày | Ít nhất 45 ngày |
| Phí gửi xe | Không nêu | 150.000 đồng/xe/tháng |
| Internet | 80.000 đồng/phòng/tháng | Đã bao gồm |
| Hoàn cọc khi chuyển sớm | Mất cọc nếu tự ý chấm dứt | Có nếu đáp ứng Điều 3 và 5 |

### 5.3. Cách chấm theo SRS v1.0

Bộ mẫu gồm 17 câu trực tiếp, 4 câu suy luận, 4 câu nối tiếp và 5 câu thiếu thông tin. Trong 25 câu có đáp án, một câu chỉ đạt tiêu chí trích dẫn khi đủ nguồn, đúng tài liệu và đúng vị trí cho các ý chính. Câu có kết quả tính toán phải dẫn đến dữ kiện ban đầu.

| Chỉ số | Cách tính | Mục tiêu | Tối thiểu trên bộ mẫu |
|---|---|---:|---:|
| Độ chính xác | Số câu trả lời đúng / 25 câu có đáp án | ≥ 85% | 22/25 |
| Độ chính xác của nguồn | Số câu dẫn nguồn đúng / 25 câu cần nguồn | ≥ 90% | 23/25 |
| Từ chối đúng | Số câu báo thiếu căn cứ kèm gợi ý phù hợp / 5 câu thiếu thông tin | ≥ 90% | 5/5 |

Đánh giá riêng từng chỉ số và ghi nhận mọi trường hợp bịa nguồn. Kết quả của 5 câu thiếu thông tin nhạy với từng lỗi, chỉ một câu sai đã làm tỷ lệ giảm xuống 80%.

### 5.4. Mẫu ghi kết quả

| Mã câu | Trả lời thực tế | Nội dung | Nguồn | Thời gian | Trạng thái |
|---|---|---|---|---|---|
| Q01 | — | — | — | — | Chưa chạy |
| Q03 | — | — | — | — | Chưa chạy |
| Q06 | — | — | Không yêu cầu nguồn | — | Chưa chạy |

## 6. Kết luận

Thiết kế đặt tài liệu và quyền sở hữu làm giới hạn cho mỗi lượt truy xuất. Đoạn văn và vector giúp tìm thông tin liên quan, còn liên kết trích dẫn cho phép người dùng kiểm chứng câu trả lời. Hai hợp đồng thuê trọ có dữ kiện khác nhau giúp phát hiện lỗi lấy nhầm nguồn mà phép đo độ chính xác tổng thể có thể bỏ sót.

Bộ 5 tài liệu và 30 câu hỏi phục vụ kiểm thử ban đầu. Để nghiệm thu theo NFR-03, cần mở rộng lên 20 tài liệu và 100 câu hỏi, phân bổ đều cho bốn nhóm tài liệu. Các ngưỡng trong báo cáo là mục tiêu, chưa phải số liệu thực nghiệm.

**Căn cứ thiết kế** gồm tài liệu MVP 10 tuần của DocMind, SRS v1.0 (FR01–FR09, BR-01–BR-31, NFR-01–NFR-05), ERD và schema Prisma của dự án.
