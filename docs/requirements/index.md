# Yêu cầu hệ thống

Interactive ABAP SQL Workbench Tool phải cho phép người dùng truy vấn dữ liệu SAP linh hoạt nhưng vẫn đi qua các lớp kiểm soát: phân quyền, whitelist, validation, giới hạn dòng, timeout, masking và audit log.

## Yêu cầu chức năng

| Mã | Tên yêu cầu | Mô tả | Độ ưu tiên |
| --- | --- | --- | --- |
| FR-001 | Execute read-only query | Người dùng được nhập và chạy câu SQL dạng `SELECT` trên object được phép. | Must |
| FR-002 | SQL validation | Hệ thống chặn `INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, multi-statement và comment injection. | Must |
| FR-003 | Whitelist object | Chỉ cho phép query bảng/view/CDS nằm trong whitelist theo profile. | Must |
| FR-004 | Role/profile authorization | Phân quyền theo Query User, Power User, Auditor và Administrator. | Must |
| FR-005 | Row limit and timeout | Áp dụng giới hạn dòng và thời gian chạy theo profile. | Must |
| FR-006 | Audit log | Ghi log mọi lần execute, kể cả thành công, lỗi, bị chặn hoặc timeout. | Must |
| FR-007 | Saved query | Cho phép lưu, mở lại và chạy lại câu query thường dùng. | Should |
| FR-008 | Sensitive data masking | Che hoặc ẩn cột nhạy cảm theo cấu hình masking. | Should |
| FR-009 | Async execution | Cho phép chạy background job cho query dài. | Could |
| FR-010 | Export result | Xuất kết quả ra CSV/Excel. | Could |

## Yêu cầu phi chức năng

| Mã | Nhóm | Mô tả |
| --- | --- | --- |
| NFR-001 | Bảo mật | Không cho chạy SQL tự do; mọi identifier, source object và field phải được validate/whitelist. |
| NFR-002 | Auditability | Log phải đủ thông tin: user, SQL, source object, status, row count, duration, error code. |
| NFR-003 | Hiệu năng | Query phải có row limit, timeout và cơ chế tránh payload quá lớn. |
| NFR-004 | Mở rộng | Kiến trúc nên hỗ trợ mở rộng sang masking, async job, shared query và admin configuration. |
| NFR-005 | Tích hợp | Backend nên expose API/OData để frontend ngoài SAP có thể sử dụng. |

## Role chính

| Role | Quyền chính |
| --- | --- |
| Query User | Chạy SELECT trên object được phép, lưu query cá nhân, xem log của mình. |
| Power User | Giới hạn dòng cao hơn, có thể dùng shared query hoặc async query. |
| Auditor | Xem lịch sử truy vấn phục vụ audit, không nhất thiết được execute query. |
| Administrator | Cấu hình role, whitelist, masking, giới hạn dòng, timeout và xem toàn bộ log. |

## Tài liệu liên quan

- [Giới thiệu dự án](../project/overview)
- [Nghiệp vụ dự án](../business/)
- [Use Case](../use-cases)
- [User Flow](../user-flow)
