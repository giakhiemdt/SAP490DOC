# Use Case

## Danh sách tác nhân

| Actor | Mô tả |
| --- | --- |
| Query User | Người dùng được phép chạy SELECT trên object trong whitelist và xem log của mình. |
| Power User | Người dùng nâng cao, có giới hạn dòng/timeout cao hơn và có thể dùng shared query hoặc async query. |
| Auditor | Người kiểm tra lịch sử truy vấn, query bị chặn, lỗi và hành vi đáng ngờ. |
| Administrator | Người cấu hình role, whitelist, masking, row limit, timeout và xem toàn bộ log. |

## Danh sách use case

| Mã | Use case | Actor | Mô tả ngắn |
| --- | --- | --- | --- |
| UC-001 | Execute query | Query User, Power User | Chạy câu SQL `SELECT` sau khi qua validation, authorization và whitelist. |
| UC-002 | Block unsafe query | System | Chặn câu SQL nguy hiểm hoặc object không được phép. |
| UC-003 | Save query | Query User, Power User | Lưu query thường dùng để chạy lại sau. |
| UC-004 | Run saved query | Query User, Power User | Chạy lại query đã lưu, vẫn áp dụng policy hiện tại. |
| UC-005 | View own query logs | Query User | Xem lịch sử execute của chính mình. |
| UC-006 | Audit query logs | Auditor, Administrator | Lọc log theo user, thời gian, trạng thái, source object. |
| UC-007 | Maintain whitelist | Administrator | Cấu hình bảng/view/CDS được phép query. |
| UC-008 | Maintain masking policy | Administrator | Cấu hình cột nhạy cảm cần hide/mask/hash. |
| UC-009 | Maintain role profile | Administrator | Cấu hình capability, max rows, timeout và async permission. |

## Chi tiết use case

### UC-001

| Mục | Nội dung |
| --- | --- |
| Tên | Execute query |
| Actor | Query User, Power User |
| Tiền điều kiện | User đã đăng nhập và có profile cho phép execute. |
| Luồng chính | User nhập SQL SELECT, hệ thống validate, kiểm tra quyền, kiểm tra whitelist/cột, áp dụng row limit, execute, mask dữ liệu nếu cần, trả kết quả và ghi log SUCCESS. |
| Luồng thay thế | Nếu SQL không hợp lệ hoặc object không được phép, hệ thống không execute và ghi log BLOCKED. |
| Hậu điều kiện | Kết quả được hiển thị cho user; log được lưu trong `ZSQLWB_LOG`. |

### UC-006

| Mục | Nội dung |
| --- | --- |
| Tên | Audit query logs |
| Actor | Auditor, Administrator |
| Tiền điều kiện | User có quyền xem log theo profile. |
| Luồng chính | User mở Query Logs, lọc theo thời gian/user/status/source object, xem chi tiết query và lý do blocked/error. |
| Luồng thay thế | Nếu user thường truy cập log của người khác, hệ thống từ chối. |
| Hậu điều kiện | Hệ thống hỗ trợ audit và truy vết sử dụng. |
