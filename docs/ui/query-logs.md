# Query Logs - Màn hình Audit Log và Bộ Lọc

## 1. Mục đích của màn hình Query Logs

`Query Logs` là màn hình dùng để theo dõi toàn bộ lịch sử thực thi query trong hệ thống **Interactive ABAP SQL Workbench Tool**.

Mỗi lần người dùng chạy SQL, dù kết quả là thành công, lỗi, bị chặn, timeout hay chuyển sang background job, hệ thống đều phải ghi lại log.

Mục tiêu của màn hình này là:

- Cho người dùng xem lại lịch sử query của chính mình.
- Cho auditor/admin kiểm tra ai đã chạy query gì.
- Hỗ trợ truy vết lỗi khi query không chạy được.
- Hỗ trợ kiểm tra các hành vi đáng ngờ.
- Hỗ trợ demo cơ chế bảo mật và audit của đồ án.

Nói đơn giản:

> Query Logs là nơi trả lời câu hỏi: **ai đã chạy câu SQL nào, vào lúc nào, trên object nào, kết quả ra sao, mất bao lâu, và có bị hệ thống chặn hay không?**

---

## 2. Vai trò của Query Logs trong dự án

Trong dự án này, Query Logs không chỉ là màn hình phụ. Đây là một phần nghiệp vụ quan trọng vì công cụ cho phép người dùng chạy SQL động.

Nếu hệ thống cho phép chạy query mà không có log, sẽ rất khó kiểm soát:

- Không biết user nào truy cập dữ liệu nào.
- Không biết query nguy hiểm đã bị chặn hay chưa.
- Không biết câu query nào gây lỗi hoặc chậm.
- Không có bằng chứng audit khi cần kiểm tra lại.
- Không chứng minh được hệ thống có kiểm soát bảo mật.

Vì vậy, mọi lần thực thi query đều cần tạo bản ghi trong bảng log, ví dụ `ZSQLWB_LOG`.

---

## 3. Đối tượng sử dụng màn hình

## 3.1. Query User

Query User chỉ được xem log của chính mình.

Ví dụ:

```text
USER_A chỉ xem được các query do USER_A chạy.
```

Có thể dùng để:

- Xem lại query đã chạy gần đây.
- Kiểm tra lỗi query của mình.
- Copy lại SQL cũ để chạy lại.
- Xem query nào bị hệ thống block.

## 3.2. Power User

Power User cũng chủ yếu xem log của chính mình, nhưng có thể có thêm quyền:

- Xem log của team.
- Xem query shared do mình quản lý.
- Xem các query chạy async/background.

Tùy phạm vi đồ án, phần này có thể làm đơn giản hoặc mở rộng.

## 3.3. Auditor

Auditor được xem log của nhiều user hoặc toàn hệ thống nhưng không nhất thiết được chạy query.

Auditor dùng màn hình này để:

- Kiểm tra lịch sử truy cập dữ liệu.
- Lọc các query bị chặn.
- Lọc các query lỗi.
- Kiểm tra user nào chạy nhiều query bất thường.
- Kiểm tra query truy cập object nhạy cảm.

## 3.4. Administrator

Administrator có quyền cao nhất.

Có thể:

- Xem toàn bộ log.
- Lọc theo user, role, object, status.
- Xem chi tiết lỗi kỹ thuật đã được làm an toàn.
- Đối chiếu log với cấu hình whitelist/masking.

---

## 4. Dữ liệu chính của Audit Log

Mỗi bản ghi log đại diện cho một lần thực thi query.

Bảng gợi ý: `ZSQLWB_LOG`.

## 4.1. Các field chính

| Field | Ý nghĩa |
|---|---|
| `LOG_ID` | ID duy nhất của log |
| `REQUEST_ID` | ID request từ UI/BFF, dùng để trace xuyên hệ thống |
| `CLIENT` | SAP client |
| `USER_NAME` | User chạy query |
| `CREATED_AT` | Thời điểm bắt đầu chạy query |
| `FINISHED_AT` | Thời điểm kết thúc query |
| `STATUS` | Trạng thái thực thi |
| `EXEC_MODE` | Chạy đồng bộ hay bất đồng bộ |
| `SQL_TEXT` | Câu SQL được gửi lên |
| `SQL_HASH` | Hash của SQL để phân tích query lặp lại |
| `SOURCE_OBJ` | Object chính được query |
| `ROW_LIMIT_REQ` | Số dòng user yêu cầu |
| `ROW_LIMIT_EFF` | Số dòng thực tế hệ thống cho phép |
| `ROW_COUNT` | Số dòng trả về |
| `DURATION_MS` | Thời gian chạy tính bằng millisecond |
| `TIMEOUT_SEC` | Timeout được áp dụng |
| `TRUNCATED` | Kết quả có bị cắt do vượt limit không |
| `ASYNC_JOBNAME` | Tên background job nếu có |
| `ASYNC_JOBCOUNT` | Job count nếu có |
| `ERROR_CODE` | Mã lỗi chuẩn hóa |
| `ERROR_TEXT` | Nội dung lỗi an toàn cho người dùng |
| `COLUMNS_JSON` | Metadata cột trả về |
| `RESULT_BYTES` | Dung lượng kết quả ước tính |
| `ORIGIN_IP` | IP nguồn nếu hệ thống ghi nhận |
| `FRONTEND_APP` | Ứng dụng frontend gọi vào API |

## 4.2. Field tối thiểu cho MVP

Nếu làm phiên bản đơn giản, có thể dùng các field sau:

| Field | Bắt buộc | Ghi chú |
|---|---:|---|
| `LOG_ID` | Có | Khóa chính |
| `USER_NAME` | Có | Ai chạy query |
| `CREATED_AT` | Có | Thời điểm bắt đầu |
| `FINISHED_AT` | Có | Thời điểm kết thúc |
| `STATUS` | Có | SUCCESS, ERROR, BLOCKED... |
| `SQL_TEXT` | Có | Query gốc |
| `SOURCE_OBJ` | Có | Bảng/view chính |
| `ROW_COUNT` | Có | Số dòng trả về |
| `DURATION_MS` | Có | Thời gian chạy |
| `ERROR_CODE` | Có | Nếu có lỗi |
| `ERROR_TEXT` | Có | Lỗi hiển thị cho user |

---

## 5. Trạng thái log

## 5.1. Danh sách status đề xuất

| Status | Ý nghĩa |
|---|---|
| `QUEUED` | Query đã được đưa vào hàng đợi, thường dùng cho async |
| `RUNNING` | Query đang chạy |
| `SUCCESS` | Query chạy thành công |
| `ERROR` | Query lỗi trong quá trình thực thi |
| `BLOCKED` | Query bị chặn bởi validator hoặc authorization |
| `TIMEOUT` | Query chạy quá thời gian cho phép |
| `CANCELLED` | Query bị hủy bởi user hoặc admin |

## 5.2. Cách hiển thị status trên UI

| Status | UI label | Ý nghĩa hiển thị |
|---|---|---|
| `SUCCESS` | Success | Query chạy thành công |
| `BLOCKED` | Blocked | Query bị hệ thống từ chối vì không an toàn hoặc không có quyền |
| `ERROR` | Error | Query hợp lệ nhưng lỗi khi chạy |
| `TIMEOUT` | Timeout | Query vượt thời gian xử lý |
| `QUEUED` | Queued | Query đang chờ chạy background |
| `RUNNING` | Running | Query đang thực thi |
| `CANCELLED` | Cancelled | Query đã bị hủy |

Không nên hiển thị toàn bộ lỗi kỹ thuật thô từ database cho người dùng bình thường.

Ví dụ không nên hiển thị:

```text
CX_SY_OPEN_SQL_DB at class ZCL_SQLWB_EXECUTOR line 182...
```

Nên hiển thị:

```text
Query execution failed. Please check selected columns and filter conditions.
```

---

## 6. Layout màn hình Query Logs

Màn hình có thể chia thành 4 vùng chính:

```text
+-------------------------------------------------------------+
| Page Header: Query Logs / Audit Logs                        |
+-------------------------------------------------------------+
| Filter Panel                                                |
| User | Status | Object | Date Range | Keyword | Exec Mode    |
+-------------------------------------------------------------+
| Summary Cards                                               |
| Total | Success | Blocked | Error | Avg Duration           |
+-------------------------------------------------------------+
| Log Table                                                   |
| Time | User | Status | Object | Rows | Duration | Action     |
+-------------------------------------------------------------+
| Log Detail Drawer / Modal                                   |
+-------------------------------------------------------------+
```

---

## 7. Page Header

Header nên có:

```text
Title: Query Logs
Subtitle: View and filter SQL execution history for audit and troubleshooting.
```

Có thể có các action:

| Action | Ý nghĩa |
|---|---|
| Refresh | Tải lại danh sách log |
| Export CSV | Xuất log ra file CSV, nếu role cho phép |
| Clear Filters | Xóa toàn bộ bộ lọc |

Với user bình thường, có thể hiển thị subtitle khác:

```text
View your recent query executions.
```

Với admin/auditor:

```text
View system-wide query execution logs for audit and monitoring.
```

---

## 8. Filter Panel

Filter Panel là phần quan trọng nhất của màn hình này.

## 8.1. Bộ lọc đề xuất

| Filter | Kiểu dữ liệu | Ai dùng | Ghi chú |
|---|---|---|---|
| Date Range | DateTime range | Tất cả | Lọc theo thời gian chạy |
| Status | Multi-select | Tất cả | SUCCESS, ERROR, BLOCKED... |
| User | Input/Select | Auditor/Admin | User thường không cần |
| Source Object | Input/Select | Tất cả | Tên bảng/view/CDS |
| SQL Keyword | Text search | Tất cả | Tìm trong SQL text |
| Execution Mode | Select | Tất cả | SYNC/ASYNC |
| Duration From/To | Number | Admin/Auditor | Tìm query chậm |
| Row Count From/To | Number | Admin/Auditor | Tìm query trả nhiều dòng |
| Error Code | Select/Input | Admin/Auditor | Lọc loại lỗi |
| Request ID | Input | Admin/Tech | Trace request cụ thể |

## 8.2. Bộ lọc MVP nên có

Nếu muốn làm vừa sức, MVP chỉ cần:

```text
1. Date Range
2. Status
3. Source Object
4. SQL Keyword
5. User nếu là admin/auditor
```

## 8.3. Default filter

Mặc định nên lọc log gần đây để tránh tải quá nhiều dữ liệu.

Ví dụ:

```text
Date Range: Last 7 days
Status: All
User: Current user nếu là Query User
Page Size: 20 hoặc 50
```

Với auditor/admin:

```text
Date Range: Today hoặc Last 7 days
Status: All
User: All
Page Size: 50
```

---

## 9. Log Table

## 9.1. Cột hiển thị đề xuất

| Cột | Ý nghĩa |
|---|---|
| Time | Thời điểm query được chạy |
| User | Người chạy query |
| Status | Trạng thái query |
| Source Object | Bảng/view/CDS được truy vấn |
| SQL Preview | Một phần câu SQL |
| Rows | Số dòng trả về |
| Duration | Thời gian chạy |
| Mode | SYNC/ASYNC |
| Action | Xem chi tiết, copy SQL, rerun nếu có quyền |

## 9.2. Cột MVP

```text
Time | Status | Source Object | SQL Preview | Rows | Duration | Action
```

Nếu user là admin/auditor thì thêm:

```text
User
```

## 9.3. Ví dụ bảng log

| Time | User | Status | Source Object | SQL Preview | Rows | Duration | Action |
|---|---|---|---|---|---:|---:|---|
| 2026-05-13 09:10 | USER_A | SUCCESS | SPFLI | SELECT CARRID, CONNID... | 12 | 184 ms | View |
| 2026-05-13 09:14 | USER_A | BLOCKED | USR02 | SELECT * FROM USR02... | 0 | 6 ms | View |
| 2026-05-13 09:20 | USER_B | TIMEOUT | ZSALES_BIG | SELECT * FROM ZSALES_BIG... | 0 | 20000 ms | View |
| 2026-05-13 09:28 | USER_C | ERROR | ZCUSTOMER | SELECT NAMEE FROM... | 0 | 80 ms | View |

---

## 10. Log Detail Drawer / Modal

Khi user bấm `View`, hệ thống mở panel chi tiết.

## 10.1. Thông tin cần hiển thị

```text
General Information
- Log ID
- Request ID
- User
- Status
- Execution Mode
- Created At
- Finished At
- Duration

SQL Information
- SQL Text
- SQL Hash
- Source Object
- Row Limit Requested
- Row Limit Effective
- Row Count
- Truncated

Error Information
- Error Code
- Error Message

Async Job Information
- Job Name
- Job Count

Technical Information
- Frontend App
- Origin IP
```

## 10.2. Giao diện chi tiết gợi ý

```text
+--------------------------------------------------+
| Query Execution Detail                           |
+--------------------------------------------------+
| Status: SUCCESS                                  |
| User: USER_A                                     |
| Time: 2026-05-13 09:10:21                         |
| Duration: 184 ms                                 |
| Source Object: SPFLI                             |
| Rows: 12                                         |
+--------------------------------------------------+
| SQL Text                                         |
| SELECT CARRID, CONNID, CITYFROM, CITYTO          |
| FROM SPFLI                                       |
| WHERE CARRID = 'LH'                              |
+--------------------------------------------------+
| Actions: Copy SQL | Run Again | Close            |
+--------------------------------------------------+
```

## 10.3. Với log bị blocked

```text
Status: BLOCKED
Error Code: VAL_FORBIDDEN_OBJECT
Error Message: You are not allowed to query this object.
```

Có thể hiển thị thêm:

```text
Reason:
The source object USR02 is not included in your whitelist profile.
```

Nhưng chỉ admin mới nên thấy chi tiết policy nội bộ.

---

## 11. Các action trên log

## 11.1. View Detail

Mở chi tiết log.

Ai được dùng:

```text
Tất cả user, nhưng chỉ xem log trong phạm vi quyền của mình.
```

## 11.2. Copy SQL

Copy câu SQL từ log.

Cần lưu ý:

- Nếu SQL chứa dữ liệu nhạy cảm, có thể phải mask literal.
- Nếu user không còn quyền với object đó, vẫn có thể copy nhưng khi chạy lại sẽ bị validate lại.

## 11.3. Run Again

Chạy lại câu SQL từ log.

Luồng xử lý:

```text
1. User bấm Run Again.
2. Hệ thống đưa SQL về Query Editor.
3. User bấm Execute.
4. Hệ thống validate lại từ đầu.
```

Không nên bỏ qua validate chỉ vì query từng chạy thành công.

Lý do:

- Role của user có thể đã thay đổi.
- Whitelist có thể đã thay đổi.
- Masking policy có thể đã thay đổi.
- Table structure có thể đã thay đổi.

## 11.4. Export Log

Xuất danh sách log ra CSV/Excel.

Chỉ nên cho:

```text
Auditor
Administrator
```

User thường có thể không cần quyền export.

## 11.5. Open Related Saved Query

Nếu log được tạo từ một saved query, có thể có link mở saved query tương ứng.

Ví dụ:

```text
Saved Query: Flight connections by carrier
```

---

## 12. Phân quyền xem log

## 12.1. Quy tắc cơ bản

| Role | Quyền xem log |
|---|---|
| Query User | Chỉ xem log của chính mình |
| Power User | Xem log của chính mình, tùy chọn xem log team |
| Auditor | Xem log toàn hệ thống hoặc theo phạm vi audit |
| Administrator | Xem toàn bộ log |

## 12.2. Logic kiểm tra quyền

```text
IF user has CAN_VIEW_ALL_LOGS = true
    allow system-wide logs
ELSE
    filter USER_NAME = current_user
ENDIF
```

## 12.3. Không được tin filter từ frontend

Frontend có thể gửi:

```text
user=USER_B
```

Nhưng backend phải kiểm tra quyền.

Nếu user thường cố xem log của người khác:

```text
Backend bỏ qua filter user hoặc trả lỗi 403.
```

Cách an toàn hơn:

```text
Luôn ép USER_NAME = current_user với user thường.
```

---

## 13. Error Code đề xuất cho log

| Error Code | Ý nghĩa |
|---|---|
| `VAL_ONLY_SELECT_ALLOWED` | Chỉ cho phép SELECT |
| `VAL_FORBIDDEN_KEYWORD` | Có keyword bị cấm |
| `VAL_MULTI_STATEMENT` | Có nhiều statement |
| `VAL_COMMENT_NOT_ALLOWED` | Có comment SQL |
| `VAL_OBJECT_NOT_ALLOWED` | Object không nằm trong whitelist |
| `VAL_COLUMN_NOT_ALLOWED` | Cột không được phép query |
| `AUTH_EXECUTE_DENIED` | User không có quyền execute |
| `AUTH_OBJECT_DENIED` | User không có quyền đọc object |
| `EXEC_SQL_ERROR` | Lỗi khi chạy SQL |
| `EXEC_TIMEOUT` | Query vượt timeout |
| `EXEC_RESULT_TOO_LARGE` | Kết quả quá lớn |
| `SYS_UNEXPECTED_ERROR` | Lỗi hệ thống không xác định |

---

## 14. Empty State

Khi không có log nào, UI nên hiển thị rõ ràng.

Ví dụ:

```text
No query logs found.
Try changing the filters or execute a query first.
```

Nếu do filter quá hẹp:

```text
No logs match the selected filters.
```

Nếu user chưa từng chạy query:

```text
You have not executed any queries yet.
```

---

## 15. Loading State

Khi đang tải log:

```text
Loading query logs...
```

Nên dùng skeleton table hoặc spinner.

Nếu filter thay đổi, table có thể giữ dữ liệu cũ mờ đi trong lúc tải dữ liệu mới.

---

## 16. Error State của màn hình log

Nếu API lấy log lỗi:

```text
Unable to load query logs.
Please try again or contact your administrator.
```

Nếu lỗi quyền:

```text
You are not authorized to view these logs.
```

Nếu lỗi network:

```text
Connection failed. Please check your network and try again.
```

---

## 17. Blocked Log State

Query bị chặn vẫn phải xuất hiện trong log.

Ví dụ user nhập:

```sql
DELETE FROM SPFLI
```

Log:

```text
Status: BLOCKED
Error Code: VAL_ONLY_SELECT_ALLOWED
Rows: 0
Duration: 5 ms
```

Lý do cần ghi log cả query bị chặn:

- Có bằng chứng hệ thống đã ngăn truy vấn nguy hiểm.
- Auditor có thể phát hiện hành vi đáng ngờ.
- Developer có thể kiểm tra rule validate hoạt động đúng.

---

## 18. Timeout Log State

Nếu query chạy quá lâu:

```text
Status: TIMEOUT
Error Code: EXEC_TIMEOUT
Error Message: Query exceeded the allowed execution time.
```

Nếu hệ thống hỗ trợ async, query có thể được chuyển sang background:

```text
Status: QUEUED
Exec Mode: ASYNC
```

Sau khi chạy xong:

```text
Status: SUCCESS
Exec Mode: ASYNC
```

---

## 19. Pagination và Sorting

## 19.1. Pagination

Log có thể rất nhiều, nên bắt buộc dùng phân trang.

Gợi ý:

```text
Default page size: 20 hoặc 50
Page size options: 20, 50, 100
```

Không nên load toàn bộ log một lần.

## 19.2. Sorting

Các cột nên sort được:

| Cột | Sort |
|---|---|
| Time | Có, mặc định giảm dần |
| User | Có |
| Status | Có |
| Source Object | Có |
| Rows | Có |
| Duration | Có |

Mặc định:

```text
ORDER BY CREATED_AT DESC
```

---

## 20. API đề xuất

## 20.1. Lấy danh sách log

```http
GET /odata/v4/sqlwb/QueryLogs
```

Query parameters gợi ý:

```text
fromDate
ToDate
status
userName
sourceObject
keyword
execMode
minDuration
maxDuration
page
pageSize
sortBy
sortDirection
```

Ví dụ:

```http
GET /odata/v4/sqlwb/QueryLogs?status=BLOCKED&sourceObject=USR02&page=1&pageSize=20
```

## 20.2. Lấy chi tiết log

```http
GET /odata/v4/sqlwb/QueryLogs('{logId}')
```

## 20.3. Export log

Có thể là action riêng:

```http
POST /odata/v4/sqlwb/ExportQueryLogs
```

Chỉ cho auditor/admin.

---

## 21. Response mẫu

## 21.1. Log list response

```json
{
  "items": [
    {
      "logId": "005056B0897E1EEFA9F40B92341A1AB2",
      "userName": "USER_A",
      "createdAt": "2026-05-13T09:10:21",
      "finishedAt": "2026-05-13T09:10:22",
      "status": "SUCCESS",
      "execMode": "SYNC",
      "sourceObject": "SPFLI",
      "sqlPreview": "SELECT CARRID, CONNID, CITYFROM, CITYTO FROM SPFLI...",
      "rowCount": 12,
      "durationMs": 184,
      "truncated": false
    }
  ],
  "page": 1,
  "pageSize": 20,
  "totalCount": 1
}
```

## 21.2. Log detail response

```json
{
  "logId": "005056B0897E1EEFA9F40B92341A1AB2",
  "requestId": "5e7d3d3a-1281-4ac0-93ae-11d98a771a12",
  "userName": "USER_A",
  "createdAt": "2026-05-13T09:10:21",
  "finishedAt": "2026-05-13T09:10:22",
  "status": "SUCCESS",
  "execMode": "SYNC",
  "sqlText": "SELECT CARRID, CONNID, CITYFROM, CITYTO FROM SPFLI WHERE CARRID = 'LH'",
  "sqlHash": "B8A0F1D3...",
  "sourceObject": "SPFLI",
  "rowLimitRequested": 200,
  "rowLimitEffective": 200,
  "rowCount": 12,
  "durationMs": 184,
  "timeoutSec": 20,
  "truncated": false,
  "errorCode": "",
  "errorText": "",
  "frontendApp": "SQLWB_REACT_UI"
}
```

## 21.3. Blocked detail response

```json
{
  "logId": "005056B0897E1EEFA9F40B92341A1AB3",
  "userName": "USER_A",
  "createdAt": "2026-05-13T09:14:05",
  "status": "BLOCKED",
  "execMode": "SYNC",
  "sqlText": "DELETE FROM SPFLI",
  "sourceObject": "SPFLI",
  "rowCount": 0,
  "durationMs": 5,
  "errorCode": "VAL_ONLY_SELECT_ALLOWED",
  "errorText": "Only SELECT statements are allowed."
}
```

---

## 22. Luồng xử lý khi mở màn hình Query Logs

```text
1. User mở màn hình Query Logs.
2. Frontend gọi API lấy log với default filter.
3. Backend kiểm tra quyền xem log.
4. Nếu user thường, backend tự ép filter USER_NAME = current_user.
5. Backend lấy dữ liệu từ ZSQLWB_LOG.
6. Backend trả danh sách log có phân trang.
7. Frontend render table.
8. User thay đổi filter nếu cần.
9. Frontend gọi lại API với filter mới.
10. User bấm View để xem chi tiết.
```

---

## 23. Luồng xử lý khi một query được ghi log

```text
1. User bấm Execute trong Query Editor.
2. Backend tạo LOG_ID.
3. Ghi log ban đầu với status RUNNING hoặc QUEUED.
4. Backend validate SQL.
5. Nếu bị chặn, update log thành BLOCKED.
6. Nếu hợp lệ, backend execute query.
7. Nếu thành công, update log thành SUCCESS.
8. Nếu lỗi, update log thành ERROR.
9. Nếu timeout, update log thành TIMEOUT.
10. UI có thể đọc lại log trong màn hình Query Logs.
```

---

## 24. Pseudocode backend

```abap
METHOD create_initial_log.
  DATA ls_log TYPE zsqlwb_log.

  ls_log-log_id      = cl_system_uuid=>create_uuid_x16_static( ).
  ls_log-request_id  = iv_request_id.
  ls_log-user_name   = sy-uname.
  ls_log-created_at  = zcl_sqlwb_time=>now( ).
  ls_log-status      = 'RUNNING'.
  ls_log-exec_mode   = iv_exec_mode.
  ls_log-sql_text    = iv_sql_text.
  ls_log-source_obj  = iv_source_obj.

  INSERT zsqlwb_log FROM ls_log.
ENDMETHOD.
```

```abap
METHOD update_log_success.
  UPDATE zsqlwb_log
    SET status      = 'SUCCESS'
        finished_at = @zcl_sqlwb_time=>now( )
        row_count   = @iv_row_count
        duration_ms = @iv_duration_ms
        truncated   = @iv_truncated
    WHERE log_id    = @iv_log_id.
ENDMETHOD.
```

```abap
METHOD update_log_error.
  UPDATE zsqlwb_log
    SET status      = @iv_status
        finished_at = @zcl_sqlwb_time=>now( )
        error_code  = @iv_error_code
        error_text  = @iv_safe_error_text
        duration_ms = @iv_duration_ms
    WHERE log_id    = @iv_log_id.
ENDMETHOD.
```

---

## 25. Bảo mật khi hiển thị log

## 25.1. Không lộ dữ liệu nhạy cảm trong SQL Text

Nếu query có literal nhạy cảm:

```sql
SELECT * FROM ZCUSTOMER WHERE PHONE = '0909123456'
```

Có thể cần lưu hoặc hiển thị dạng:

```sql
SELECT * FROM ZCUSTOMER WHERE PHONE = '**********'
```

Tùy chính sách đồ án, MVP có thể lưu nguyên SQL nhưng nên ghi rõ trong báo cáo rằng production cần masking SQL literal.

## 25.2. Không lộ stack trace

Không hiển thị lỗi thô như:

```text
CX_SY_DYNAMIC_OSQL_SEMANTICS...
```

Nên chuẩn hóa thành:

```text
The query could not be executed because the selected column or object is invalid.
```

## 25.3. Không cho user thường xem log người khác

Backend bắt buộc kiểm tra quyền.

Không được chỉ ẩn filter user trên frontend rồi tin rằng user không gọi API thủ công.

---

## 26. Test cases cho Query Logs

## 26.1. Functional test cases

| Test case | Input | Expected |
|---|---|---|
| Load own logs | User thường mở màn hình | Chỉ thấy log của chính mình |
| Load all logs | Admin mở màn hình | Thấy log toàn hệ thống |
| Filter by status | Chọn BLOCKED | Chỉ hiện log BLOCKED |
| Filter by object | Nhập SPFLI | Chỉ hiện log source object SPFLI |
| Filter by date | Chọn hôm nay | Chỉ hiện log hôm nay |
| View detail | Bấm View | Mở drawer/modal chi tiết |
| Copy SQL | Bấm Copy SQL | SQL được copy vào clipboard |
| Run again | Bấm Run Again | SQL được đưa sang Query Editor |

## 26.2. Security test cases

| Test case | Input | Expected |
|---|---|---|
| User thường lọc user khác | `userName=USER_B` | Không thấy log USER_B hoặc bị 403 |
| User thường gọi API detail log người khác | Log ID của USER_B | 403 hoặc not found |
| Auditor xem log toàn hệ thống | Auditor role | Được phép |
| Export log với user thường | Bấm Export | Bị từ chối |
| Error stack trace | Query gây lỗi DB | UI chỉ thấy safe error |

## 26.3. Performance test cases

| Test case | Expected |
|---|---|
| Load 20 log gần nhất | Phản hồi nhanh |
| Filter theo date range lớn | Có phân trang |
| Sort theo duration | Không timeout |
| Search SQL keyword | Có giới hạn và index phù hợp nếu cần |

---

## 27. Demo case gợi ý

## Demo 1: Query thành công

1. Vào Query Editor.
2. Chạy query hợp lệ trên `SPFLI`.
3. Vào Query Logs.
4. Thấy log status `SUCCESS`.
5. Mở detail xem SQL, rows, duration.

## Demo 2: Query bị chặn

1. Nhập:

```sql
DELETE FROM SPFLI
```

2. Hệ thống trả `BLOCKED`.
3. Vào Query Logs.
4. Thấy log status `BLOCKED`.
5. Mở detail thấy error code `VAL_ONLY_SELECT_ALLOWED`.

## Demo 3: User thường không xem được log người khác

1. Đăng nhập USER_A.
2. Mở Query Logs.
3. Chỉ thấy log USER_A.
4. Thử gọi API với `userName=USER_B`.
5. Backend không trả log USER_B.

## Demo 4: Admin xem toàn bộ log

1. Đăng nhập admin.
2. Mở Query Logs.
3. Lọc theo status `BLOCKED`.
4. Thấy các query nguy hiểm đã bị chặn.

---

## 28. Tiêu chí hoàn thành màn hình Query Logs

Màn hình được xem là hoàn thành khi:

```text
1. Hiển thị danh sách log có phân trang.
2. User thường chỉ xem được log của mình.
3. Admin/auditor xem được log theo quyền.
4. Lọc được theo thời gian, status, object, keyword.
5. Xem được chi tiết một lần chạy query.
6. Log thành công, lỗi, blocked, timeout đều hiển thị rõ.
7. Không lộ lỗi kỹ thuật nhạy cảm.
8. Có thể copy SQL hoặc run again nếu có quyền.
9. Backend luôn kiểm tra quyền, không phụ thuộc frontend.
```

---

## 29. Tóm tắt nghiệp vụ

`Query Logs` là màn hình audit và giám sát lịch sử chạy SQL của dự án **Interactive ABAP SQL Workbench Tool**.

Màn hình này giúp hệ thống chứng minh rằng:

- Mọi query đều được ghi nhận.
- Query nguy hiểm bị chặn vẫn được lưu vết.
- Người dùng chỉ xem log trong phạm vi quyền của mình.
- Auditor/admin có công cụ kiểm tra hoạt động truy vấn.
- Hệ thống có khả năng truy vết lỗi, timeout và hành vi bất thường.

Có thể tóm gọn:

> Query Logs là lớp audit bắt buộc của công cụ SQL Workbench, dùng để theo dõi, lọc, kiểm tra và truy vết toàn bộ hoạt động thực thi SQL trong hệ thống SAP.
