# Ma trận truy vết

[DocMind MVP](SRS.md) · [Ma trận truy vết](traceability-matrix.md)

Mỗi BR-xx có một AC-xx cùng số. Các AC bổ sung kiểm tra tình huống xuyên chức năng. Mọi dòng đều chịu [phân quyền](permission-matrix.md) và NFR-05.

| [Chức năng](functional-requirements.md) | [Quy tắc](business-rules.md) | [Nghiệm thu](acceptance-criteria.md) | [Ngoại lệ](exception-handling.md) |
| --- | --- | --- | --- |
| FR01 | BR-02, BR-03, BR-04, BR-05, BR-06, BR-07 | AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-39 | EX-01, EX-03, EX-04, EX-05, EX-06, EX-07 |
| FR02 | BR-01, BR-08, BR-09, BR-10, BR-11, BR-24, BR-27, BR-28, BR-29, BR-31 | AC-01, AC-08, AC-09, AC-10, AC-11, AC-24, AC-27, AC-28, AC-29, AC-31, AC-32, AC-33, AC-40, AC-41 | EX-02, EX-07, EX-08, EX-09, EX-10, EX-11, EX-13 |
| FR03 | BR-12, BR-30 | AC-12, AC-30, AC-32, AC-42 | EX-02, EX-11, EX-12, EX-16 |
| FR04 | BR-13, BR-14, BR-15, BR-25, BR-26 | AC-13, AC-14, AC-15, AC-25, AC-26, AC-33, AC-34, AC-36, AC-42 | EX-07, EX-12, EX-14, EX-15, EX-16 |
| FR05 | BR-16, BR-17, BR-18, BR-25, BR-26 | AC-16, AC-17, AC-18, AC-25, AC-26, AC-35, AC-36, AC-42 | EX-12, EX-14, EX-15, EX-16 |
| FR06 | BR-01, BR-19, BR-20, BR-25, BR-26 | AC-01, AC-19, AC-20, AC-25, AC-26, AC-35, AC-36, AC-38, AC-42 | EX-12, EX-14, EX-15, EX-16, EX-17 |
| FR07 | BR-15, BR-16, BR-19 | AC-15, AC-16, AC-19, AC-34 | EX-07, EX-15 |
| FR08 | BR-13, BR-14, BR-21, BR-22 | AC-13, AC-14, AC-21, AC-22, AC-37 | EX-07, EX-11 |
| FR09 | BR-06, BR-07, BR-23 | AC-06, AC-07, AC-23 | EX-07 |

| [Phi chức năng](non-functional-requirements.md) | Áp dụng | Nghiệm thu |
| --- | --- | --- |
| NFR-01 · Hiệu năng | FR01–FR09 | AC-N01 |
| NFR-02 · Tương thích | FR01–FR09 | AC-N02 |
| NFR-03 · Chất lượng AI | FR04, FR07 | AC-N03 |
| NFR-04 · Phục hồi | FR03–FR06 | AC-N04 |
| NFR-05 · Bảo mật và riêng tư | FR01–FR09 | AC-N05 |
