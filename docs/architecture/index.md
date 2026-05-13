# Kiến trúc hệ thống

## Tổng quan

Hệ thống được thiết kế như một lớp trung gian kiểm soát giữa người dùng và dữ liệu SAP. Người dùng không truy cập trực tiếp vào bảng dữ liệu; mọi request đi qua API, validator, authorization, whitelist, executor và logger.

```mermaid
flowchart LR
  UI[External UI / React SPA] --> BFF[Node.js BFF / App Router]
  BFF --> API[OData Web API]
  API --> VAL[SQL Validator]
  API --> AUTH[Authorization]
  API --> EXEC[Query Executor]
  EXEC --> DB[(SAP Tables / Views / CDS)]
  EXEC --> MASK[Masking]
  EXEC --> LOG[Audit Log]
  EXEC --> BG[Background Job]
```

## Thành phần chính

| Thành phần | Trách nhiệm |
| --- | --- |
| Frontend | Nhập SQL, hiển thị kết quả dạng bảng, lưu query, xem log. |
| BFF/App Router | Cách ly credential, xử lý CSRF/SSO, gọi OData SAP. |
| OData API | Expose các action/entity như ExecuteQuery, SavedQueries, QueryLogs. |
| Validator | Parse và kiểm tra SQL subset an toàn. |
| Authorization | Áp dụng role/profile, row limit, timeout, quyền xem log. |
| Executor | Chạy SELECT đã được kiểm soát và serialize kết quả. |
| Logger | Ghi `ZSQLWB_LOG` và log vận hành. |
| Config | Đọc whitelist, masking, role profile và giới hạn hệ thống. |

## Quyết định kiến trúc

| Quyết định | Khuyến nghị |
| --- | --- |
| Service framework | Ưu tiên RAP OData V4 Web API; fallback Gateway OData V2 nếu landscape cũ. |
| Result contract | Dùng response envelope ổn định: `runId`, `status`, `columnsJson`, `rowsJson`, `durationMs`. |
| Runtime | Sync cho query ngắn, async/background cho query dài hoặc dữ liệu lớn. |
| Security | Không blacklist đơn thuần; cần parse, whitelist và canonicalize câu lệnh. |

Chi tiết triển khai nằm tại [Kế hoạch triển khai kỹ thuật](../technical/implementation-plan).
