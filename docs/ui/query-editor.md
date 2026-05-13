# Query Editor Screen Specification

## 1. Mục đích của màn hình

Màn hình **Query Editor** là màn hình trung tâm của dự án **Interactive ABAP SQL Workbench Tool**.

Đây là nơi người dùng nhập câu lệnh SQL, chạy truy vấn, xem kết quả trả về từ SAP, kiểm tra lỗi nếu truy vấn không hợp lệ, và theo dõi trạng thái thực thi.

Nói dễ hiểu, màn hình này giống một công cụ SQL Workbench đơn giản, nhưng không cho chạy SQL tự do. Mọi câu SQL đều phải được backend validate, kiểm tra quyền, kiểm tra whitelist, giới hạn số dòng, ghi log rồi mới được thực thi.

---

## 2. Vai trò của màn hình trong toàn hệ thống

Query Editor nằm ở lớp giao diện người dùng.

Luồng tổng quát:

```text
User
  -> Query Editor UI
    -> API / OData ExecuteQuery
      -> SQL Validator
      -> Authorization Checker
      -> SQL Executor
      -> Result Serializer
      -> Audit Logger
    -> Query Editor hiển thị kết quả / lỗi
```

Màn hình này không tự quyết định câu SQL có hợp lệ hay không. Nó chỉ có thể kiểm tra sơ bộ ở frontend. Quyết định cuối cùng luôn nằm ở backend.

Ví dụ frontend có thể cảnh báo khi thấy người dùng nhập `DELETE`, nhưng backend vẫn bắt buộc phải kiểm tra lại.

---

## 3. Đối tượng sử dụng

### 3.1 Query User

Người dùng bình thường, có thể:

- nhập SQL `SELECT`;
- chạy truy vấn;
- xem kết quả;
- xem lỗi nếu truy vấn bị chặn;
- lưu query nếu có quyền.

### 3.2 Power User

Người dùng nâng cao, có thể:

- chạy số dòng lớn hơn;
- dùng timeout cao hơn;
- chạy query async nếu backend hỗ trợ;
- lưu query dùng chung nếu có quyền.

### 3.3 Auditor

Auditor thường không cần dùng Query Editor để chạy SQL.

Tuy nhiên nếu được cấp quyền xem lịch sử, họ có thể mở lại một query từ log để kiểm tra câu lệnh đã từng được chạy.

### 3.4 Administrator

Admin có thể dùng Query Editor để test rule whitelist, masking, phân quyền và giới hạn truy vấn.

---

## 4. Bố cục tổng thể màn hình

Màn hình Query Editor nên chia thành 4 vùng chính:

```text
+-------------------------------------------------------------+
| Header / Toolbar                                             |
+-------------------------------------------------------------+
| SQL Editor                                                   |
|                                                             |
| SELECT ...                                                   |
|                                                             |
+-------------------------------------------------------------+
| Action Bar                                                   |
| [Run] [Clear] [Format] [Save Query] [Max Rows]               |
+-------------------------------------------------------------+
| Result Area                                                  |
| - Result Table / Error State / Empty State / Loading State    |
+-------------------------------------------------------------+
```

---

## 5. Header / Toolbar

### 5.1 Mục đích

Header giúp người dùng biết họ đang ở màn hình nào và cung cấp các hành động cấp cao.

### 5.2 Thành phần đề xuất

| Thành phần | Mô tả |
|---|---|
| Page title | `SQL Workbench` hoặc `Query Editor` |
| Subtitle | Mô tả ngắn: `Run approved read-only SQL queries against SAP data` |
| User profile badge | Hiển thị profile hiện tại, ví dụ `BASIC`, `POWER`, `ADMIN` |
| Environment badge | DEV/QAS/PRD nếu cần |
| Link to Query Logs | Điều hướng sang màn hình lịch sử chạy query |
| Link to Saved Queries | Điều hướng sang danh sách query đã lưu |

### 5.3 Ví dụ hiển thị

```text
SQL Workbench                         Profile: BASIC | Environment: DEV
Run approved read-only SQL queries against SAP data
```

---

## 6. SQL Editor

## 6.1 Mục đích

SQL Editor là vùng để người dùng nhập câu lệnh SQL.

MVP chỉ nên hỗ trợ câu lệnh `SELECT` đơn giản.

Ví dụ:

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
ORDER BY CONNID
```

---

## 6.2 Yêu cầu giao diện

| Yêu cầu | Mô tả |
|---|---|
| Multi-line editor | Cho phép nhập nhiều dòng SQL |
| Monospace font | Dễ đọc cú pháp SQL |
| Line number | Nên có nếu dùng editor library |
| Syntax highlight | Nên có nhưng không bắt buộc MVP |
| Placeholder | Gợi ý câu SQL mẫu |
| Read-only warning | Nhắc người dùng chỉ hỗ trợ `SELECT` |
| Resize height | Có thể kéo cao/thấp hoặc dùng chiều cao cố định |

---

## 6.3 Placeholder đề xuất

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
ORDER BY CONNID
```

Hoặc dạng thân thiện hơn:

```text
Enter a SELECT statement. Example:
SELECT CARRID, CONNID, CITYFROM, CITYTO FROM SPFLI WHERE CARRID = 'LH'
```

---

## 6.4 Hint dưới editor

Nên có một dòng mô tả ngắn:

```text
Only approved SELECT queries are allowed. DML/DDL statements such as INSERT, UPDATE, DELETE, DROP, ALTER are blocked.
```

Nếu giao diện tiếng Việt:

```text
Chỉ hỗ trợ câu lệnh SELECT đã được phê duyệt. Các lệnh INSERT, UPDATE, DELETE, DROP, ALTER sẽ bị chặn.
```

---

## 6.5 Kiểm tra sơ bộ ở frontend

Frontend có thể kiểm tra nhẹ trước khi gọi API.

Ví dụ:

| Kiểm tra | Xử lý |
|---|---|
| SQL rỗng | Không cho bấm Run hoặc hiện lỗi `Please enter a SQL query` |
| SQL quá dài | Hiện cảnh báo |
| Có keyword nguy hiểm | Hiện cảnh báo, nhưng backend vẫn phải validate lại |
| Không bắt đầu bằng SELECT | Cảnh báo `Only SELECT statements are allowed` |

Lưu ý: frontend validation chỉ để cải thiện trải nghiệm. Không được xem đây là lớp bảo mật chính.

---

## 7. Action Bar

Action Bar là vùng chứa các nút thao tác với query.

```text
[Run Query] [Clear] [Format SQL] [Save Query]    Max Rows: [500]
```

---

## 7.1 Run Query Button

### Mục đích

Gửi SQL hiện tại lên backend để validate và execute.

### Trạng thái nút

| Trạng thái | Điều kiện |
|---|---|
| Enabled | SQL không rỗng và không đang chạy |
| Disabled | SQL rỗng hoặc request đang loading |
| Loading | Đang chờ backend trả response |

### Label đề xuất

```text
Run Query
```

Khi loading:

```text
Running...
```

---

## 7.2 Clear Button

Xóa nội dung editor.

Trước khi xóa, nếu editor có nội dung chưa lưu, có thể hỏi xác nhận.

MVP có thể xóa trực tiếp để đơn giản.

---

## 7.3 Format SQL Button

Format lại SQL cho dễ đọc.

Ví dụ từ:

```sql
select carrid,connid from spfli where carrid='LH'
```

thành:

```sql
SELECT CARRID, CONNID
FROM SPFLI
WHERE CARRID = 'LH'
```

Chức năng này không bắt buộc trong MVP.

---

## 7.4 Save Query Button

Lưu query hiện tại vào danh sách Saved Queries.

Khi bấm, mở dialog:

```text
Query Name: [________________]
Description: [______________]
Visibility: [Private / Team / Public]
Default Max Rows: [500]
[Cancel] [Save]
```

Nếu user không có quyền save, nút này nên bị ẩn hoặc disabled.

---

## 7.5 Max Rows Input

Cho phép người dùng nhập số dòng mong muốn.

Ví dụ:

```text
Max Rows: 500
```

Backend sẽ tính lại giới hạn hiệu lực theo role.

Ví dụ:

```text
User nhập: 10000
Role BASIC chỉ cho phép tối đa: 500
Effective max rows: 500
```

UI nên hiển thị nếu kết quả bị cap:

```text
Result limited to 500 rows by your profile policy.
```

---

## 8. Request gửi lên backend

Khi bấm Run, frontend gọi API `ExecuteQuery`.

Ví dụ payload:

```json
{
  "sqlText": "SELECT CARRID, CONNID, CITYFROM, CITYTO FROM SPFLI WHERE CARRID = 'LH' ORDER BY CONNID",
  "maxRows": 500,
  "asyncRequested": false,
  "requestLabel": "Manual query from Query Editor"
}
```

---

## 9. Response từ backend

Backend nên trả response dạng ổn định.

Ví dụ thành công:

```json
{
  "runId": "005056B0897E1EEFA9F40B92341A1AB2",
  "status": "SUCCESS",
  "rowCount": 12,
  "truncated": false,
  "durationMs": 184,
  "columnsJson": [
    { "name": "CARRID", "abapType": "CHAR", "length": 3 },
    { "name": "CONNID", "abapType": "NUMC", "length": 4 },
    { "name": "CITYFROM", "abapType": "CHAR", "length": 20 },
    { "name": "CITYTO", "abapType": "CHAR", "length": 20 }
  ],
  "rowsJson": [
    {
      "CARRID": "LH",
      "CONNID": "0400",
      "CITYFROM": "FRANKFURT",
      "CITYTO": "NEW YORK"
    }
  ],
  "errorCode": "",
  "errorMessage": ""
}
```

Ví dụ bị chặn:

```json
{
  "runId": "005056B0897E1EEFA9F40B92341A1AB3",
  "status": "BLOCKED",
  "rowCount": 0,
  "truncated": false,
  "durationMs": 5,
  "columnsJson": [],
  "rowsJson": [],
  "errorCode": "VAL_FORBIDDEN_KEYWORD",
  "errorMessage": "Only approved read-only SELECT statements are allowed."
}
```

---

## 10. Result Area

Result Area là vùng hiển thị kết quả sau khi chạy query.

Nó có thể có các trạng thái sau:

```text
1. Empty State
2. Loading State
3. Success State
4. Error State
5. Blocked State
6. No Data State
7. Truncated State
8. Async Queued State
```

---

# 11. Empty State

## 11.1 Khi nào xuất hiện?

Khi người dùng chưa chạy query nào.

## 11.2 Nội dung đề xuất

```text
No query executed yet.
Enter a SELECT statement and click Run Query to see results.
```

Tiếng Việt:

```text
Chưa có truy vấn nào được chạy.
Nhập câu lệnh SELECT và bấm Run Query để xem kết quả.
```

## 11.3 UI gợi ý

Có thể hiển thị thêm query mẫu:

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
```

---

# 12. Loading State

## 12.1 Khi nào xuất hiện?

Sau khi người dùng bấm Run Query và frontend đang chờ backend trả response.

## 12.2 Nội dung đề xuất

```text
Running query...
Validating SQL, checking authorization, and fetching data from SAP.
```

Tiếng Việt:

```text
Đang chạy truy vấn...
Hệ thống đang kiểm tra SQL, kiểm tra quyền và lấy dữ liệu từ SAP.
```

## 12.3 UI behavior

Trong lúc loading:

- disable nút Run;
- có thể vẫn cho xem SQL;
- không cho gửi nhiều request trùng nhau;
- nếu query lâu, hiển thị elapsed time;
- nếu backend chuyển sang async, hiển thị trạng thái queued.

---

# 13. Success State

## 13.1 Khi nào xuất hiện?

Khi backend trả về:

```text
status = SUCCESS
```

## 13.2 Thành phần hiển thị

Nên có:

| Thành phần | Mô tả |
|---|---|
| Result summary | Số dòng, thời gian chạy, run ID |
| Result table | Bảng dữ liệu trả về |
| Column metadata | Có thể xem kiểu dữ liệu nếu cần |
| Export button | Xuất CSV nếu được hỗ trợ |
| Copy button | Copy dữ liệu hoặc copy query |

## 13.3 Result summary

Ví dụ:

```text
12 rows returned · 184 ms · Run ID: 005056B0897E1EEFA9F40B92341A1AB2
```

Tiếng Việt:

```text
Trả về 12 dòng · 184 ms · Run ID: 005056B0897E1EEFA9F40B92341A1AB2
```

---

# 14. Result Table

## 14.1 Mục đích

Result Table hiển thị dữ liệu trả về từ SAP theo dạng bảng động.

Do query có thể trả về các cột khác nhau, frontend không nên hardcode column.

Frontend nên dựng table dựa trên `columnsJson` và `rowsJson`.

---

## 14.2 Cách dựng cột

Ví dụ `columnsJson`:

```json
[
  { "name": "CARRID", "abapType": "CHAR", "length": 3 },
  { "name": "CONNID", "abapType": "NUMC", "length": 4 },
  { "name": "CITYFROM", "abapType": "CHAR", "length": 20 },
  { "name": "CITYTO", "abapType": "CHAR", "length": 20 }
]
```

UI tạo table:

| CARRID | CONNID | CITYFROM | CITYTO |
|---|---|---|---|
| LH | 0400 | FRANKFURT | NEW YORK |

---

## 14.3 Yêu cầu với Result Table

| Yêu cầu | Mô tả |
|---|---|
| Dynamic columns | Cột được dựng từ response backend |
| Horizontal scroll | Vì số cột có thể nhiều |
| Sticky header | Nên có để dễ xem dữ liệu dài |
| Row number | Nên có cột STT ở đầu bảng |
| Null display | Hiển thị `NULL` hoặc rỗng có phân biệt |
| Long text handling | Cắt ngắn và cho mở rộng |
| Copy cell | Có thể copy giá trị ô |
| Column type tooltip | Hover để xem kiểu ABAP, length |

---

## 14.4 Hiển thị NULL

Nên phân biệt giữa chuỗi rỗng và giá trị null.

Ví dụ:

| Giá trị backend | UI hiển thị |
|---|---|
| `null` | `NULL` dạng badge mờ |
| `""` | chuỗi rỗng |
| `"   "` | có thể trim hoặc hiển thị nguyên tùy policy |

---

## 14.5 Dữ liệu bị mask

Nếu backend trả dữ liệu đã mask:

| EMP_ID | FULL_NAME | SALARY | BANK_ACCOUNT |
|---|---|---|---|
| E001 | Nguyen Van A | **** | ****1234 |

UI nên hiển thị thêm icon hoặc tooltip:

```text
Some fields are masked according to your access policy.
```

Tiếng Việt:

```text
Một số trường đã được che theo chính sách truy cập của anh.
```

---

# 15. No Data State

## 15.1 Khi nào xuất hiện?

Khi query chạy thành công nhưng không có dòng nào.

Backend trả:

```text
status = SUCCESS
rowCount = 0
```

## 15.2 Nội dung đề xuất

```text
Query executed successfully, but no rows matched the condition.
```

Tiếng Việt:

```text
Truy vấn chạy thành công, nhưng không có dòng dữ liệu nào thỏa điều kiện.
```

## 15.3 Ví dụ

```sql
SELECT CARRID, CONNID
FROM SPFLI
WHERE CARRID = 'XXX'
```

---

# 16. Truncated State

## 16.1 Khi nào xuất hiện?

Khi query trả nhiều dòng hơn giới hạn cho phép.

Ví dụ user yêu cầu 10,000 dòng nhưng profile chỉ cho 500 dòng.

Backend trả:

```json
{
  "status": "SUCCESS",
  "rowCount": 500,
  "truncated": true
}
```

## 16.2 Nội dung đề xuất

```text
Result was limited to 500 rows by your profile policy.
Refine your WHERE condition to fetch a smaller dataset.
```

Tiếng Việt:

```text
Kết quả đã bị giới hạn ở 500 dòng theo chính sách quyền của anh.
Hãy thêm điều kiện WHERE để thu hẹp dữ liệu.
```

## 16.3 UI behavior

Nên hiển thị warning banner màu nhẹ phía trên bảng.

```text
Warning: Result truncated. Showing first 500 rows.
```

---

# 17. Error State

## 17.1 Khi nào xuất hiện?

Khi backend gặp lỗi trong quá trình xử lý nhưng lỗi không phải do policy block rõ ràng.

Ví dụ:

- sai cú pháp SQL;
- object không tồn tại;
- lỗi runtime;
- lỗi kết nối;
- timeout;
- lỗi serialize dữ liệu.

## 17.2 Nội dung error state

Error state nên có:

| Thành phần | Mô tả |
|---|---|
| Error title | Tóm tắt lỗi |
| Error message | Message thân thiện từ backend |
| Error code | Mã lỗi để support debug |
| Run ID | Dùng để tra log |
| Suggestion | Gợi ý sửa lỗi |

---

## 17.3 Ví dụ error syntax

```json
{
  "status": "ERROR",
  "errorCode": "VAL_SYNTAX_ERROR",
  "errorMessage": "The SQL statement has invalid syntax near WHERE."
}
```

UI hiển thị:

```text
Invalid SQL syntax
The SQL statement has invalid syntax near WHERE.
Error code: VAL_SYNTAX_ERROR
```

Gợi ý:

```text
Check SELECT columns, FROM object, and WHERE condition.
```

---

## 17.4 Ví dụ object không tồn tại

Query:

```sql
SELECT * FROM ZUNKNOWN_TABLE
```

Response:

```json
{
  "status": "ERROR",
  "errorCode": "VAL_OBJECT_NOT_FOUND",
  "errorMessage": "The source object ZUNKNOWN_TABLE does not exist or is not available."
}
```

UI:

```text
Object not found
The source object ZUNKNOWN_TABLE does not exist or is not available.
```

---

# 18. Blocked State

## 18.1 Khi nào xuất hiện?

Khi backend chủ động chặn query vì vi phạm rule bảo mật hoặc quyền truy cập.

Khác với error thường, blocked state nghĩa là hệ thống hoạt động đúng và đã từ chối query.

Ví dụ:

- query không phải SELECT;
- query chứa DELETE/UPDATE/INSERT;
- query bảng không nằm trong whitelist;
- query cột bị cấm;
- user không có quyền execute;
- query chứa comment/multi-statement;
- query vượt policy nghiêm trọng.

---

## 18.2 Ví dụ blocked do DML

Query:

```sql
DELETE FROM SPFLI
```

Response:

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_ONLY_SELECT_ALLOWED",
  "errorMessage": "Only SELECT statements are allowed."
}
```

UI:

```text
Query blocked
Only SELECT statements are allowed.
Error code: VAL_ONLY_SELECT_ALLOWED
```

---

## 18.3 Ví dụ blocked do forbidden object

Query:

```sql
SELECT * FROM USR02
```

Response:

```json
{
  "status": "BLOCKED",
  "errorCode": "AUTH_OBJECT_NOT_ALLOWED",
  "errorMessage": "You are not allowed to query this source object."
}
```

UI:

```text
Query blocked by access policy
You are not allowed to query this source object.
Error code: AUTH_OBJECT_NOT_ALLOWED
```

---

## 18.4 UI style cho Blocked State

Blocked State nên khác Error State.

Đề xuất:

| State | Ý nghĩa | Màu/biểu tượng |
|---|---|---|
| Error | Có lỗi khi xử lý | Error icon |
| Blocked | Bị từ chối theo policy | Shield / lock icon |

Message nên rõ ràng nhưng không tiết lộ thông tin nhạy cảm.

Ví dụ không nên nói:

```text
Table USR02 contains SAP password hash and is blocked.
```

Nên nói:

```text
You are not allowed to query this source object.
```

---

# 19. Timeout State

## 19.1 Khi nào xuất hiện?

Khi query vượt quá thời gian cho phép.

Ví dụ:

```json
{
  "status": "TIMEOUT",
  "errorCode": "EXEC_TIMEOUT",
  "errorMessage": "The query exceeded the allowed execution time."
}
```

## 19.2 UI hiển thị

```text
Query timed out
The query exceeded the allowed execution time.
Try adding a WHERE condition or reducing Max Rows.
```

Tiếng Việt:

```text
Truy vấn vượt quá thời gian cho phép.
Hãy thêm điều kiện WHERE hoặc giảm số dòng cần lấy.
```

---

# 20. Async Queued State

## 20.1 Khi nào xuất hiện?

Nếu hệ thống hỗ trợ chạy background job, query nặng có thể được đưa vào async lane.

Backend trả:

```json
{
  "runId": "005056B0897E1EEFA9F40B92341A1AB9",
  "status": "QUEUED",
  "rowCount": 0,
  "truncated": false,
  "durationMs": 0,
  "columnsJson": [],
  "rowsJson": [],
  "errorCode": "",
  "errorMessage": ""
}
```

## 20.2 UI hiển thị

```text
Query queued for background execution.
Run ID: 005056B0897E1EEFA9F40B92341A1AB9
```

Có thể có nút:

```text
[Refresh Status] [Cancel Execution]
```

Nếu có polling:

```text
Checking status every 5 seconds...
```

---

# 21. Error Code đề xuất

| Error Code | State | Ý nghĩa |
|---|---|---|
| `VAL_EMPTY_SQL` | Error | SQL rỗng |
| `VAL_ONLY_SELECT_ALLOWED` | Blocked | Chỉ cho phép SELECT |
| `VAL_FORBIDDEN_KEYWORD` | Blocked | Có keyword bị cấm |
| `VAL_MULTI_STATEMENT` | Blocked | Có nhiều statement |
| `VAL_COMMENT_NOT_ALLOWED` | Blocked | Có comment SQL |
| `VAL_SYNTAX_ERROR` | Error | Sai cú pháp |
| `VAL_OBJECT_NOT_FOUND` | Error | Object không tồn tại |
| `AUTH_EXECUTE_DENIED` | Blocked | User không có quyền chạy query |
| `AUTH_OBJECT_NOT_ALLOWED` | Blocked | Object không được phép query |
| `AUTH_COLUMN_NOT_ALLOWED` | Blocked | Cột không được phép xem |
| `EXEC_TIMEOUT` | Error/Timeout | Query vượt thời gian |
| `EXEC_DB_ERROR` | Error | Lỗi DB |
| `EXEC_SERIALIZE_ERROR` | Error | Lỗi serialize kết quả |
| `RESULT_TOO_LARGE` | Blocked/Error | Payload quá lớn |

---

# 22. Frontend State Model

Frontend có thể quản lý state như sau:

```ts
type QueryStatus =
  | 'idle'
  | 'editing'
  | 'loading'
  | 'success'
  | 'empty_result'
  | 'truncated'
  | 'blocked'
  | 'error'
  | 'timeout'
  | 'queued';
```

Ví dụ object state:

```ts
interface QueryEditorState {
  sqlText: string;
  maxRows: number;
  status: QueryStatus;
  runId?: string;
  rowCount?: number;
  durationMs?: number;
  truncated?: boolean;
  columns: QueryColumn[];
  rows: Record<string, unknown>[];
  errorCode?: string;
  errorMessage?: string;
}
```

---

# 23. Luồng xử lý khi bấm Run

```text
1. User nhập SQL.
2. User bấm Run Query.
3. Frontend kiểm tra SQL có rỗng không.
4. Frontend set state = loading.
5. Frontend gọi ExecuteQuery API.
6. Backend validate SQL.
7. Backend check authorization.
8. Backend execute query nếu hợp lệ.
9. Backend trả response.
10. Frontend đọc status.
11. Nếu SUCCESS và rowCount > 0: hiển thị Result Table.
12. Nếu SUCCESS và rowCount = 0: hiển thị No Data State.
13. Nếu BLOCKED: hiển thị Blocked State.
14. Nếu ERROR: hiển thị Error State.
15. Nếu TIMEOUT: hiển thị Timeout State.
16. Nếu QUEUED: hiển thị Async Queued State.
```

---

# 24. Quy tắc UX quan trọng

## 24.1 Không làm người dùng tưởng SQL nào cũng chạy được

Ngay trên editor nên có mô tả:

```text
Only approved read-only SELECT queries are allowed.
```

Điều này giúp người dùng hiểu đây không phải SQL console tự do.

---

## 24.2 Không lộ lỗi kỹ thuật nhạy cảm

Không nên hiển thị dump hoặc raw DB stack.

Không nên hiển thị:

```text
CX_SY_OPEN_SQL_DB at line 123 in class ZCL_SQLWB_EXECUTOR with SQLCODE...
```

Nên hiển thị:

```text
The query could not be executed. Please check the syntax or contact administrator with the Run ID.
```

---

## 24.3 Luôn hiển thị Run ID khi có response từ backend

Run ID giúp tra cứu log.

Ví dụ:

```text
Run ID: 005056B0897E1EEFA9F40B92341A1AB2
```

Khi user báo lỗi, admin có thể dùng Run ID để tìm trong `ZSQLWB_LOG`.

---

## 24.4 Phân biệt Blocked và Error

Đây là điểm quan trọng trong báo cáo.

| Loại | Ý nghĩa |
|---|---|
| Blocked | Hệ thống từ chối query vì policy/quyền/rule |
| Error | Hệ thống cố xử lý nhưng gặp lỗi hợp lệ |

Ví dụ:

```sql
DELETE FROM SPFLI
```

là **Blocked**, không phải Error.

```sql
SELECT FROM WHERE
```

là **Error/Syntax Error**.

---

## 24.5 Kết quả nhiều cột phải có horizontal scroll

SAP table thường có rất nhiều field.

Nếu không có horizontal scroll, bảng sẽ vỡ layout.

---

## 24.6 Không render dữ liệu quá lớn trực tiếp

Nếu rows quá nhiều:

- backend nên giới hạn;
- frontend nên dùng pagination hoặc virtual scroll;
- MVP có thể chỉ hiển thị tối đa 500 dòng.

---

# 25. Wireframe dạng text

```text
+--------------------------------------------------------------------------------+
| SQL Workbench                                             Profile: BASIC | DEV   |
| Run approved read-only SQL queries against SAP data.                           |
+--------------------------------------------------------------------------------+
| SQL Editor                                                                      |
| +----------------------------------------------------------------------------+ |
| | SELECT CARRID, CONNID, CITYFROM, CITYTO                                    | |
| | FROM SPFLI                                                                 | |
| | WHERE CARRID = 'LH'                                                        | |
| | ORDER BY CONNID                                                            | |
| +----------------------------------------------------------------------------+ |
| Only approved SELECT queries are allowed.                                      |
+--------------------------------------------------------------------------------+
| [Run Query] [Clear] [Format SQL] [Save Query]              Max Rows: [500]      |
+--------------------------------------------------------------------------------+
| Result                                                                         |
| 12 rows returned · 184 ms · Run ID: 005056B0897E1EEFA9F40B92341A1AB2            |
| +------+--------+-------------+-----------+                                    |
| | #    | CARRID | CONNID      | CITYFROM  | CITYTO                             |
| +------+--------+-------------+-----------+                                    |
| | 1    | LH     | 0400        | FRANKFURT | NEW YORK                           |
| | 2    | LH     | 0401        | NEW YORK  | FRANKFURT                          |
| +------+--------+-------------+-----------+                                    |
+--------------------------------------------------------------------------------+
```

---

# 26. Wireframe Error State

```text
+--------------------------------------------------------------------------------+
| Result                                                                         |
|                                                                                |
| [Error Icon] Invalid SQL syntax                                                 |
| The SQL statement has invalid syntax near WHERE.                               |
|                                                                                |
| Error code: VAL_SYNTAX_ERROR                                                    |
| Run ID: 005056B0897E1EEFA9F40B92341A1AB4                                       |
|                                                                                |
| Suggestion: Check SELECT columns, FROM object, and WHERE condition.             |
+--------------------------------------------------------------------------------+
```

---

# 27. Wireframe Blocked State

```text
+--------------------------------------------------------------------------------+
| Result                                                                         |
|                                                                                |
| [Lock Icon] Query blocked by access policy                                      |
| You are not allowed to query this source object.                                |
|                                                                                |
| Error code: AUTH_OBJECT_NOT_ALLOWED                                             |
| Run ID: 005056B0897E1EEFA9F40B92341A1AB5                                       |
|                                                                                |
| This attempt has been recorded in the audit log.                                |
+--------------------------------------------------------------------------------+
```

---

# 28. Wireframe Empty State

```text
+--------------------------------------------------------------------------------+
| Result                                                                         |
|                                                                                |
| No query executed yet.                                                          |
| Enter a SELECT statement and click Run Query to see results.                    |
|                                                                                |
| Example:                                                                        |
| SELECT CARRID, CONNID, CITYFROM, CITYTO FROM SPFLI WHERE CARRID = 'LH'          |
+--------------------------------------------------------------------------------+
```

---

# 29. Wireframe Loading State

```text
+--------------------------------------------------------------------------------+
| Result                                                                         |
|                                                                                |
| Running query...                                                                |
| Validating SQL, checking authorization, and fetching data from SAP.             |
|                                                                                |
| Elapsed: 2.4s                                                                   |
+--------------------------------------------------------------------------------+
```

---

# 30. MVP Scope cho màn hình Query Editor

MVP nên làm các phần sau:

| Chức năng | Bắt buộc MVP? |
|---|---|
| Nhập SQL nhiều dòng | Có |
| Run Query | Có |
| Max Rows | Có |
| Hiển thị loading | Có |
| Hiển thị result table động | Có |
| Hiển thị error state | Có |
| Hiển thị blocked state | Có |
| Hiển thị no data state | Có |
| Hiển thị truncated warning | Có |
| Save query | Nên có nếu kịp |
| Format SQL | Không bắt buộc |
| Export CSV | Không bắt buộc |
| Async polling | Không bắt buộc MVP đầu tiên |
| Column tooltip | Không bắt buộc |
| Virtual scroll | Không bắt buộc nếu giới hạn 500 dòng |

---

# 31. Acceptance Criteria

Một màn hình Query Editor được xem là hoàn thành khi thỏa các tiêu chí sau:

## 31.1 Functional Criteria

- User nhập được câu SQL nhiều dòng.
- User bấm Run để gọi backend API.
- UI hiển thị loading trong lúc chờ response.
- UI hiển thị bảng kết quả nếu query thành công.
- UI dựng cột động theo `columnsJson`.
- UI dựng dòng động theo `rowsJson`.
- UI hiển thị số dòng, thời gian chạy và Run ID.
- UI hiển thị lỗi nếu backend trả `ERROR`.
- UI hiển thị blocked state nếu backend trả `BLOCKED`.
- UI hiển thị no data state nếu query thành công nhưng không có dòng.
- UI hiển thị warning nếu kết quả bị truncate.

## 31.2 Security UX Criteria

- UI không hứa rằng mọi SQL đều chạy được.
- UI nhắc rõ chỉ hỗ trợ approved SELECT.
- UI không hiển thị raw dump kỹ thuật.
- UI không tự bỏ qua lỗi backend.
- UI không xem frontend validation là lớp bảo mật chính.

## 31.3 Usability Criteria

- Người dùng có thể chạy query mẫu trong tối đa vài thao tác.
- Error message đủ rõ để người dùng biết nên sửa gì.
- Blocked message đủ rõ nhưng không lộ thông tin nhạy cảm.
- Result table không vỡ layout khi nhiều cột.
- Có thể copy Run ID để gửi admin/support.

---

# 32. Test Cases đề xuất

| Test case | Input | Expected UI |
|---|---|---|
| Empty SQL | Rỗng | Hiển thị lỗi SQL rỗng hoặc disable Run |
| Valid SELECT | `SELECT CARRID FROM SPFLI` | Success + result table |
| No data | `SELECT * FROM SPFLI WHERE CARRID = 'XXX'` | No Data State |
| DML blocked | `DELETE FROM SPFLI` | Blocked State |
| Forbidden table | `SELECT * FROM USR02` | Blocked State |
| Syntax error | `SELECT FROM WHERE` | Error State |
| Too many rows | `SELECT * FROM SPFLI`, max vượt policy | Truncated warning |
| Timeout | Query nặng | Timeout State |
| Backend error | API lỗi 500 | Error State thân thiện |
| Masked field | Query field nhạy cảm | Result table hiển thị masked value |

---

# 33. Nội dung có thể đưa vào báo cáo

Có thể mô tả màn hình Query Editor như sau:

> Query Editor là màn hình chính của Interactive ABAP SQL Workbench Tool, cho phép người dùng nhập và thực thi các câu lệnh SQL dạng SELECT trên các đối tượng dữ liệu SAP đã được phê duyệt. Màn hình cung cấp vùng nhập SQL, thanh thao tác chạy truy vấn, tùy chọn giới hạn số dòng, khu vực hiển thị kết quả dạng bảng động, cùng các trạng thái giao diện như loading, success, no data, error và blocked. Kết quả truy vấn được dựng động từ metadata do backend trả về, trong khi các lỗi và truy vấn bị chặn được hiển thị bằng thông báo thân thiện, kèm error code và run ID để hỗ trợ audit và troubleshooting.

---

# 34. Tóm tắt

Màn hình Query Editor không chỉ là một ô nhập SQL.

Nó là nơi thể hiện rõ nhất nghiệp vụ của dự án:

```text
Nhập SQL
-> Validate
-> Check quyền
-> Execute an toàn
-> Hiển thị kết quả
-> Hiển thị lỗi rõ ràng
-> Ghi log/audit
```

Ba phần quan trọng nhất của màn hình là:

```text
1. SQL Editor
2. Result Table
3. Error / Blocked State
```

Nếu làm tốt ba phần này, demo dự án sẽ dễ hiểu, có tính nghiệp vụ rõ ràng và thể hiện được khác biệt giữa một SQL console thô với một ABAP SQL Workbench có kiểm soát.
