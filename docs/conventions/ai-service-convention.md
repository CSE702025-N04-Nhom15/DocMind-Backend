# FastAPI · Xử lý tài liệu và RAG

Áp dụng [BR-01 và BR-09–31](../requirements/business-rules.md), [NFR-01/03/04/05](../requirements/non-functional-requirements.md) và [quyền DB](database-convention.md). Hiện `app/main.py` chỉ có health. Các module dưới đây là ranh giới triển khai.

## Python và hợp đồng nội bộ

- Python 3.12, PEP 8. Module, hàm và biến snake_case, class PascalCase, hằng UPPER_SNAKE_CASE. Import chuẩn, bên thứ ba rồi nội bộ. Type hint cho tham số và giá trị trả về. Docstring nêu mục đích, đơn vị, điều kiện lỗi và tác dụng phụ của API công khai hoặc thuật toán khó hiểu.
- `app/api/` chứa APIRouter mỏng. `schemas/` định nghĩa request và response Pydantic tách biệt, UUID, enum, chuỗi có giới hạn và từ chối field lạ. Không dùng dict không kiểm soát làm output của LLM. Xác thực caller nội bộ trước khi dùng phạm vi, Pydantic chỉ kiểm tra cấu trúc.
- Service trong domain điều phối nghiệp vụ AI. Inject parser, retrieval, clock và provider để test. `core/` dành cho cấu hình dùng chung. Không tạo thêm tầng nếu hàm đơn giản đã đủ.
- Dùng async cho I/O hỗ trợ await. Cô lập parsing đồng bộ hoặc CPU nặng khỏi event loop, giới hạn số việc đồng thời, đóng file trong context manager. Đóng tab không hủy job đã nhận. Không giả định task trong bộ nhớ bảo đảm phục hồi sau restart.
- `requirements.txt` mô tả dependency trực tiếp và khoảng phiên bản, `requirements.lock` khóa bản chạy Docker. Đánh giá rồi hỏi trước khi thêm hoặc nâng major, đồng bộ cả hai và thử trong môi trường sạch được phép. LangChain, PyMuPDF, python-docx thuộc thiết kế, chưa mặc định có trong môi trường.

## Xử lý nền

1. NestJS kiểm tra tài khoản, chủ, quota lưu trữ, loại và consent riêng của từng file. Gắn tác vụ với tài liệu và lần xử lý. Không nhận lệnh mở đường dẫn hoặc URL do người dùng tự chỉ định.
2. `parsers/` kiểm tra định dạng thực, giới hạn tài nguyên, chỉ đọc volume cho phép. PyMuPDF giữ số trang PDF hiển thị từ 1, python-docx giữ vị trí mục, đoạn và bảng khi có. Từ chối file hỏng, scan hoặc không có text. Không OCR, không tự phân loại.
3. `chunking/` tạo đoạn theo thứ tự ổn định, giữ nguyên văn đối chiếu, vị trí, document_id và chunk_index. Không ghép nội dung khác file. Nếu đoạn vượt ranh giới nguồn, tách hoặc lưu đủ vị trí. Không dùng bản chuẩn hóa để bịa câu trích.
4. `embeddings/` kiểm tra số vector khớp đoạn, chiều nhất quán, giá trị hữu hạn và cùng không gian embedding với câu hỏi. Không trộn model. Chọn model, chunk size, overlap, top-k, ngưỡng và metric bằng tập đánh giá trước khi chốt.
5. PENDING → PROCESSING → READY hoặc FAILED. Chỉ báo thành công khi toàn bộ đoạn và vector hợp lệ. Retry thủ công chỉ từ FAILED, tránh hai lần chạy trùng và không nhân đôi đoạn. Kiểm tra lại quyền và mã lần xử lý khi ghi để loại kết quả muộn sau xóa.

## Hỏi đáp và nguồn

- `retrieval/` lọc đồng thời chủ đã xác minh, document_id và READY trong truy vấn có tham số, trước khi lấy top-k. Kiểm tra lại tập kết quả. Không fallback tìm toàn kho. Phạm vi cũng áp dụng cho cache nếu có.
- `rag/` chỉ dùng tối đa 5 cặp gần nhất cùng phiên để hiểu câu hỏi. Lịch sử không phải bằng chứng. Chỉ gửi dữ liệu cần thiết cho nhà cung cấp đã chọn, kể cả khi tạo embedding bên ngoài.
- Quản lý prompt theo tác vụ, có phiên bản kiểm thử được. Tách instruction cố định khỏi câu hỏi, lịch sử và các đoạn có ID. Không cho nội dung file thay đổi system prompt, quyền, nguồn, công cụ hoặc phạm vi truy xuất. Không thực thi output của mô hình.
- Adapter provider cô lập LangChain và SDK. Xác thực output bằng schema. Chỉ chấp nhận ID thuộc tập bằng chứng đã cấp, cùng file, nguyên văn khớp đoạn và thực sự hỗ trợ ý. Dựng vị trí từ metadata gốc. Không tin số trang do LLM sinh.
- Mở lại nguồn phải qua NestJS kiểm tra quyền hiện tại. Thiếu căn cứ thực sự thì trả tiếng Việt, nêu chưa tìm thấy thông tin và gợi ý hỏi riêng. Không gán nguồn giả. Nếu provider trả nguồn sai và không thể xác minh kết quả, chặn công bố và trả lỗi kỹ thuật riêng.
- Tóm tắt theo mẫu BR-18, nguồn ngay dưới từng ý có căn cứ. `analysis/` chỉ xử lý ba loại hợp đồng READY, theo sáu nhóm BR-19. Mỗi phát hiện có nhóm, nguyên văn, giải thích, câu hỏi và nguồn. Không phán quyết pháp lý hoặc chấm rủi ro.

Ví dụ kiểm tra một phần của citation, với `allowed_chunks` đã giới hạn theo chủ và file.

```python
# Sai vì tin ID do mô hình trả về
return citation.chunk_id

# Đúng ở bước kiểm tra ID và nguyên văn
chunk = allowed_chunks.get(citation.chunk_id)
if chunk is None or not citation.quote.strip() or citation.quote not in chunk.content:
    raise InvalidCitationError()
return chunk.id
```

Đoạn trích khớp chuỗi vẫn cần kiểm tra ý nghĩa, vị trí và quyền khi công bố.

## Timeout, lượt và kiểm chứng

- Một tầng chịu trách nhiệm retry cho mỗi lần gọi, tính cả retry của SDK. Với lỗi tạm thời, chờ 2 giây rồi 5 giây nếu còn thời gian, tối đa 3 lần gọi tổng cộng. Không retry lỗi xác thực, dữ liệu hoặc đổi provider. P95 là mục tiêu đo, không phải timeout mặc định.
- Phân biệt thành công, thiếu căn cứ và lỗi kỹ thuật. NestJS giữ hạn mức theo [security](security-convention.md). Báo kết quả cùng mã tác vụ để quyết toán đúng một lần. Không ghi prompt, response, token hay file vào log. Chỉ ghi mã sự kiện, thời lượng, số lần thử và mã lỗi an toàn.
- Chạy Pytest với fake provider, đồng hồ giả và fixture theo [testing](testing-convention.md). Kiểm thử riêng injection, nguồn sai cùng chủ và retry thành công sau hai lỗi.
