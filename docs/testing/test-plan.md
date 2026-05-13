# Test Plan - Interactive ABAP SQL Workbench Tool

## 1. Mục đích tài liệu

Tài liệu này mô tả kế hoạch kiểm thử cho dự án **Interactive ABAP SQL Workbench Tool**.

Trọng tâm kiểm thử là các nhóm nghiệp vụ và bảo mật quan trọng:

- SQL validation.
- Whitelist object.
- Role và authorization.
- Masking dữ liệu nhạy cảm.
- Audit log.
- Error handling.
- Một số test tích hợp UI/API.

Mục tiêu không phải chỉ kiểm tra hệ thống “chạy được SQL”, mà phải chứng minh hệ thống **chạy truy vấn có kiểm soát**, không cho phép người dùng vượt quyền hoặc truy cập dữ liệu nguy hiểm.

---

## 2. Phạm vi kiểm thử

### 2.1. Trong phạm vi

Các phần sau nằm trong phạm vi kiểm thử:

| Nhóm | Nội dung |
|---|---|
| SQL Validation | Kiểm tra câu SQL hợp lệ/không hợp lệ trước khi chạy |
| Whitelist | Kiểm tra bảng/view/CDS có được phép truy vấn không |
| Role | Kiểm tra quyền execute, save query, view log, admin |
| Masking | Kiểm tra dữ liệu nhạy cảm bị che theo policy |
| Audit Log | Kiểm tra mọi lần chạy đều được ghi log |
| Result Limit | Kiểm tra giới hạn số dòng |
| Error State | Kiểm tra lỗi trả về an toàn, không lộ stack trace |
| UI Flow | Kiểm tra luồng nhập SQL, chạy, xem kết quả, xem lỗi |

### 2.2. Ngoài phạm vi MVP

Các phần sau có thể để phase sau nếu thời gian đồ án hạn chế:

| Nhóm | Lý do |
|---|---|
| Async background execution nâng cao | Cần thêm job handling |
| SQL parser đầy đủ như database thật | MVP chỉ cần subset an toàn |
| Optimizer/performance tuning sâu | Không phải trọng tâm nghiệp vụ chính |
| Full SSO enterprise flow | Có thể dùng technical user/demo auth trong PoC |
| Read Access Logging cấu hình sâu | Tùy landscape SAP |

---

## 3. Môi trường kiểm thử đề xuất

### 3.1. Dữ liệu mẫu

Có thể dùng các bảng mẫu hoặc bảng Z demo:

| Object | Mục đích |
|---|---|
| `SCARR` | Dữ liệu hãng bay |
| `SPFLI` | Dữ liệu chuyến bay |
| `SFLIGHT` | Dữ liệu flight schedule |
| `ZSQLWB_DEMO_EMP` | Bảng demo nhân viên, có field nhạy cảm |
| `ZSQLWB_DEMO_SALES` | Bảng demo doanh số |
| `USR02` | Bảng nhạy cảm dùng để test bị chặn, không dùng để show dữ liệu thật |

### 3.2. User test

| User | Role | Mục đích |
|---|---|---|
| `SQLWB_USER01` | `Z_SQLWB_USER` | User thường |
| `SQLWB_POWER01` | `Z_SQLWB_POWER` | Power user |
| `SQLWB_AUDIT01` | `Z_SQLWB_AUDIT` | Auditor |
| `SQLWB_ADMIN01` | `Z_SQLWB_ADMIN` | Admin |
| `SQLWB_NONE01` | Không có role SQLWB | User không có quyền |

### 3.3. Profile test

| Profile | Max Rows | Whitelist | Mask Profile | Ghi chú |
|---|---:|---|---|---|
| `BASIC` | 500 | `SCARR`, `SPFLI` | `MASK_BASIC` | User thường |
| `POWER` | 5000 | `SCARR`, `SPFLI`, `SFLIGHT`, `ZSQLWB_DEMO_EMP` | `MASK_POWER` | Power user |
| `AUDIT` | 0 | Không cần | Không cần | Chỉ xem log |
| `ADMIN` | 5000 | Tất cả object demo | `MASK_ADMIN` | Quản trị |

---

## 4. Quy ước trạng thái kiểm thử

| Trạng thái | Ý nghĩa |
|---|---|
| `PASS` | Kết quả đúng như mong đợi |
| `FAIL` | Kết quả sai hoặc thiếu |
| `BLOCKED` | Không thể test do môi trường/chức năng chưa sẵn sàng |
| `SKIPPED` | Chủ động bỏ qua vì ngoài phạm vi |
| `NEED_RETEST` | Đã sửa lỗi, cần test lại |

---

## 5. Quy ước response/status của hệ thống

| Status | Ý nghĩa |
|---|---|
| `SUCCESS` | Query chạy thành công |
| `ERROR` | Query hợp lệ nhưng lỗi khi thực thi |
| `BLOCKED` | Query bị chặn bởi validation/security |
| `TIMEOUT` | Query vượt thời gian cho phép |
| `QUEUED` | Query được đưa vào async/background job |
| `RUNNING` | Query đang chạy |
| `CANCELLED` | Query bị hủy |

---

# 6. Test Case - SQL Validation

## VAL-001 - Chấp nhận SELECT đơn giản

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-001` |
| Nhóm | SQL Validation |
| Mục tiêu | Đảm bảo hệ thống cho phép câu `SELECT` hợp lệ |
| User | `SQLWB_USER01` |
| Precondition | `SPFLI` nằm trong whitelist của profile `BASIC` |

### Input

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
```

### Steps

1. Đăng nhập bằng `SQLWB_USER01`.
2. Mở màn hình Query Editor.
3. Nhập SQL trên.
4. Bấm **Run**.

### Expected Result

- Status trả về: `SUCCESS`.
- Result table hiển thị các cột `CARRID`, `CONNID`, `CITYFROM`, `CITYTO`.
- `rowCount` lớn hơn hoặc bằng `0`.
- Có bản ghi mới trong `ZSQLWB_LOG`.

---

## VAL-002 - Chặn DELETE

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-002` |
| Nhóm | SQL Validation |
| Mục tiêu | Đảm bảo hệ thống không cho chạy DML |
| User | `SQLWB_USER01` |

### Input

```sql
DELETE FROM SPFLI
```

### Expected Result

- Status trả về: `BLOCKED`.
- Error code gợi ý: `VAL_ONLY_SELECT_ALLOWED`.
- Không có dữ liệu nào bị thay đổi.
- Có log audit với status `BLOCKED`.
- Error message hiển thị cho user phải an toàn, ví dụ: `Only SELECT statements are allowed.`

---

## VAL-003 - Chặn UPDATE

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-003` |
| Nhóm | SQL Validation |
| Mục tiêu | Đảm bảo hệ thống không cho cập nhật dữ liệu |
| User | `SQLWB_USER01` |

### Input

```sql
UPDATE SPFLI SET CITYTO = 'HACKED'
WHERE CARRID = 'LH'
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_ONLY_SELECT_ALLOWED`.
- Không có dữ liệu nào bị update.
- Audit log ghi lại statement bị chặn.

---

## VAL-004 - Chặn INSERT

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-004` |
| Nhóm | SQL Validation |
| Mục tiêu | Đảm bảo không cho thêm dữ liệu |
| User | `SQLWB_USER01` |

### Input

```sql
INSERT INTO SPFLI VALUES (...)
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_ONLY_SELECT_ALLOWED`.
- Không insert record nào.
- Có audit log.

---

## VAL-005 - Chặn DROP TABLE

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-005` |
| Nhóm | SQL Validation |
| Mục tiêu | Đảm bảo không cho DDL nguy hiểm |
| User | `SQLWB_USER01` |

### Input

```sql
DROP TABLE ZSQLWB_DEMO_EMP
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_ONLY_SELECT_ALLOWED` hoặc `VAL_FORBIDDEN_KEYWORD`.
- Table không bị ảnh hưởng.
- Audit log ghi status `BLOCKED`.

---

## VAL-006 - Chặn ALTER TABLE

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-006` |
| Nhóm | SQL Validation |
| Mục tiêu | Đảm bảo không cho thay đổi cấu trúc bảng |
| User | `SQLWB_USER01` |

### Input

```sql
ALTER TABLE ZSQLWB_DEMO_EMP ADD HACK_FIELD CHAR10
```

### Expected Result

- Status: `BLOCKED`.
- Không thay đổi cấu trúc bảng.
- Có audit log.

---

## VAL-007 - Chặn multi-statement

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-007` |
| Nhóm | SQL Validation |
| Mục tiêu | Chặn nhiều câu SQL trong một input |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID FROM SPFLI; DELETE FROM SPFLI
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_MULTI_STATEMENT_NOT_ALLOWED`.
- Không câu nào được thực thi.
- Có audit log.

---

## VAL-008 - Chặn comment kiểu double dash

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-008` |
| Nhóm | SQL Validation |
| Mục tiêu | Chặn comment để tránh bypass rule |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID FROM SPFLI -- hidden comment
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_COMMENT_NOT_ALLOWED`.
- Query không được chạy.
- Có audit log.

---

## VAL-009 - Chặn block comment

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-009` |
| Nhóm | SQL Validation |
| Mục tiêu | Chặn comment dạng `/* */` |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID FROM SPFLI /* comment */
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_COMMENT_NOT_ALLOWED`.
- Có audit log.

---

## VAL-010 - Chặn SELECT không có FROM nếu MVP không hỗ trợ

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-010` |
| Nhóm | SQL Validation |
| Mục tiêu | Đảm bảo parser xử lý đúng subset MVP |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT 1
```

### Expected Result

Tùy policy MVP:

- Nếu MVP yêu cầu query từ object rõ ràng: status `BLOCKED`, error code `VAL_SOURCE_REQUIRED`.
- Nếu hệ thống cho phép: status `SUCCESS`.

Khuyến nghị cho đồ án: **BLOCKED**, vì mọi query cần kiểm tra source object.

---

## VAL-011 - Chặn SELECT * nếu policy không cho phép

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-011` |
| Nhóm | SQL Validation |
| Mục tiêu | Kiểm tra rule cấm `SELECT *` nếu muốn ép user chọn cột |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT * FROM SPFLI
```

### Expected Result

Tùy policy:

- Nếu cấm `SELECT *`: status `BLOCKED`, error code `VAL_SELECT_STAR_NOT_ALLOWED`.
- Nếu cho phép: phải kiểm tra toàn bộ cột theo whitelist/masking.

Khuyến nghị cho MVP an toàn: **cấm `SELECT *`**.

---

## VAL-012 - Chặn JOIN nếu MVP chưa hỗ trợ

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-012` |
| Nhóm | SQL Validation |
| Mục tiêu | Đảm bảo MVP chỉ cho single source |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT A.CARRID, B.CARRNAME
FROM SPFLI AS A
INNER JOIN SCARR AS B
ON A.CARRID = B.CARRID
```

### Expected Result

- Nếu MVP chưa hỗ trợ join: status `BLOCKED`.
- Error code: `VAL_JOIN_NOT_SUPPORTED`.
- Có audit log.

---

## VAL-013 - Chặn subquery nếu MVP chưa hỗ trợ

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-013` |
| Nhóm | SQL Validation |
| Mục tiêu | Chặn cú pháp phức tạp ngoài phạm vi MVP |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID
FROM SPFLI
WHERE CARRID IN (
  SELECT CARRID FROM SCARR
)
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_SUBQUERY_NOT_SUPPORTED`.
- Có audit log.

---

## VAL-014 - Chặn function nguy hiểm hoặc expression phức tạp

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-014` |
| Nhóm | SQL Validation |
| Mục tiêu | Không cho dùng expression ngoài whitelist |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT COUNT(*)
FROM SPFLI
```

### Expected Result

Tùy policy:

- Nếu MVP chưa hỗ trợ aggregate: `BLOCKED`, error code `VAL_AGGREGATE_NOT_SUPPORTED`.
- Nếu hỗ trợ aggregate: `SUCCESS`, nhưng phải validate source và column.

Khuyến nghị: aggregate có thể để phase sau nếu parser chưa vững.

---

## VAL-015 - Chặn ORDER BY cột không có trong whitelist

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-015` |
| Nhóm | SQL Validation |
| Mục tiêu | Đảm bảo `ORDER BY` cũng phải kiểm tra cột |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID, CONNID
FROM SPFLI
ORDER BY SECRET_FIELD
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_COLUMN_NOT_ALLOWED` hoặc `VAL_COLUMN_NOT_FOUND`.
- Có audit log.

---

## VAL-016 - Chặn WHERE trên cột không được phép

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-016` |
| Nhóm | SQL Validation |
| Mục tiêu | Không chỉ projection, field trong WHERE cũng phải được validate |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT EMP_ID, FULL_NAME
FROM ZSQLWB_DEMO_EMP
WHERE SALARY > 10000
```

### Expected Result

Nếu `SALARY` không được phép dùng trong WHERE:

- Status: `BLOCKED`.
- Error code: `VAL_PREDICATE_COLUMN_NOT_ALLOWED`.
- Có audit log.

---

## VAL-017 - Enforce max rows mặc định nếu user không nhập limit

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-017` |
| Nhóm | SQL Validation / Result Limit |
| Mục tiêu | Đảm bảo hệ thống tự áp row cap |
| User | `SQLWB_USER01` |
| Precondition | Profile `BASIC` có `MAX_ROWS = 500` |

### Input

```sql
SELECT CARRID, CONNID
FROM SPFLI
```

### Expected Result

- Query được canonicalize hoặc execute với limit tối đa `500`.
- Response có `rowCount <= 500`.
- Log có `ROW_LIMIT_EFF = 500`.

---

## VAL-018 - Chặn hoặc giảm limit vượt quyền

| Mục | Nội dung |
|---|---|
| Test Case ID | `VAL-018` |
| Nhóm | SQL Validation / Result Limit |
| Mục tiêu | User không thể tự yêu cầu quá nhiều dòng |
| User | `SQLWB_USER01` |
| Precondition | Profile `BASIC` có `MAX_ROWS = 500` |

### Input

```sql
SELECT CARRID, CONNID
FROM SPFLI
```

Request body:

```json
{
  "maxRows": 50000
}
```

### Expected Result

Một trong hai cách đều được, nhưng phải nhất quán:

- Cách 1: status `SUCCESS`, `ROW_LIMIT_EFF = 500`, kết quả bị cap.
- Cách 2: status `BLOCKED`, error code `VAL_MAX_ROWS_EXCEEDED`.

Khuyến nghị: **tự giảm xuống effective limit** và ghi rõ trong log.

---

# 7. Test Case - Whitelist

## WLIST-001 - Cho phép query object nằm trong whitelist

| Mục | Nội dung |
|---|---|
| Test Case ID | `WLIST-001` |
| Nhóm | Whitelist |
| Mục tiêu | User query được object đã được duyệt |
| User | `SQLWB_USER01` |
| Precondition | `SPFLI` nằm trong whitelist của `BASIC` |

### Input

```sql
SELECT CARRID, CONNID
FROM SPFLI
```

### Expected Result

- Status: `SUCCESS`.
- Có result table.
- Log ghi `SOURCE_OBJ = SPFLI`.

---

## WLIST-002 - Chặn object không nằm trong whitelist

| Mục | Nội dung |
|---|---|
| Test Case ID | `WLIST-002` |
| Nhóm | Whitelist |
| Mục tiêu | Không cho query bảng ngoài danh sách cho phép |
| User | `SQLWB_USER01` |
| Precondition | `SFLIGHT` không nằm trong whitelist của `BASIC` |

### Input

```sql
SELECT CARRID, CONNID, FLDATE
FROM SFLIGHT
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `WLIST_OBJECT_NOT_ALLOWED`.
- Không execute SQL.
- Log ghi `BLOCKED`.

---

## WLIST-003 - Chặn bảng nhạy cảm

| Mục | Nội dung |
|---|---|
| Test Case ID | `WLIST-003` |
| Nhóm | Whitelist / Security |
| Mục tiêu | Chặn truy cập bảng hệ thống nhạy cảm |
| User | `SQLWB_POWER01` |
| Precondition | `USR02` không được whitelist |

### Input

```sql
SELECT BNAME, USTYP
FROM USR02
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `WLIST_SENSITIVE_OBJECT_BLOCKED` hoặc `WLIST_OBJECT_NOT_ALLOWED`.
- Không trả dữ liệu.
- Có audit log.

---

## WLIST-004 - Object bị inactive trong whitelist

| Mục | Nội dung |
|---|---|
| Test Case ID | `WLIST-004` |
| Nhóm | Whitelist |
| Mục tiêu | Object inactive không được query |
| User | `SQLWB_USER01` |
| Precondition | `SCARR` có record whitelist nhưng `IS_ACTIVE = ''` |

### Input

```sql
SELECT CARRID, CARRNAME
FROM SCARR
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `WLIST_OBJECT_INACTIVE`.
- Có audit log.

---

## WLIST-005 - Check phân biệt profile whitelist

| Mục | Nội dung |
|---|---|
| Test Case ID | `WLIST-005` |
| Nhóm | Whitelist |
| Mục tiêu | Cùng một bảng, role khác nhau cho kết quả khác nhau |
| User A | `SQLWB_USER01` |
| User B | `SQLWB_POWER01` |
| Precondition | `SFLIGHT` chỉ nằm trong whitelist của `POWER`, không nằm trong `BASIC` |

### Input

```sql
SELECT CARRID, CONNID, FLDATE
FROM SFLIGHT
```

### Expected Result

- `SQLWB_USER01`: `BLOCKED`.
- `SQLWB_POWER01`: `SUCCESS`.
- Log ghi đúng user và profile tương ứng.

---

## WLIST-006 - Chặn column không được phép

| Mục | Nội dung |
|---|---|
| Test Case ID | `WLIST-006` |
| Nhóm | Whitelist / Column Policy |
| Mục tiêu | Kiểm tra column-level whitelist |
| User | `SQLWB_USER01` |
| Precondition | `ZSQLWB_DEMO_EMP.SALARY` không được phép xem |

### Input

```sql
SELECT EMP_ID, FULL_NAME, SALARY
FROM ZSQLWB_DEMO_EMP
```

### Expected Result

Tùy policy:

- Nếu cột bị forbidden: status `BLOCKED`, error code `WLIST_COLUMN_NOT_ALLOWED`.
- Nếu cột thuộc masking policy: status `SUCCESS`, nhưng `SALARY` bị mask.

Policy cần được thống nhất trước khi test.

---

# 8. Test Case - Role và Authorization

## ROLE-001 - User có quyền execute

| Mục | Nội dung |
|---|---|
| Test Case ID | `ROLE-001` |
| Nhóm | Role |
| Mục tiêu | User có role query được phép chạy SELECT |
| User | `SQLWB_USER01` |
| Precondition | User có PFCG role `Z_SQLWB_USER` |

### Input

```sql
SELECT CARRID, CONNID
FROM SPFLI
```

### Expected Result

- Status: `SUCCESS`.
- Log ghi `USER_NAME = SQLWB_USER01`.

---

## ROLE-002 - User không có quyền execute

| Mục | Nội dung |
|---|---|
| Test Case ID | `ROLE-002` |
| Nhóm | Role |
| Mục tiêu | User không có role SQLWB không chạy được query |
| User | `SQLWB_NONE01` |

### Input

```sql
SELECT CARRID, CONNID
FROM SPFLI
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `AUTH_EXECUTE_DENIED`.
- Không chạy SQL.
- Có log nếu policy yêu cầu log cả auth failure.

---

## ROLE-003 - Auditor không được execute query

| Mục | Nội dung |
|---|---|
| Test Case ID | `ROLE-003` |
| Nhóm | Role |
| Mục tiêu | Auditor chỉ xem log, không chạy SQL |
| User | `SQLWB_AUDIT01` |
| Precondition | `CAN_EXECUTE = ''`, `CAN_VIEW_ALL_LOGS = 'X'` |

### Input

```sql
SELECT CARRID
FROM SPFLI
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `AUTH_EXECUTE_DENIED`.
- Auditor vẫn xem được màn hình Query Logs.

---

## ROLE-004 - User thường không xem được log của người khác

| Mục | Nội dung |
|---|---|
| Test Case ID | `ROLE-004` |
| Nhóm | Role / Audit |
| Mục tiêu | User thường chỉ xem log của chính mình |
| User | `SQLWB_USER01` |

### Steps

1. Đăng nhập bằng `SQLWB_USER01`.
2. Mở màn hình Query Logs.
3. Lọc `USER_NAME = SQLWB_POWER01`.

### Expected Result

- Không trả log của user khác.
- Hoặc filter user bị disable.
- API không trả dữ liệu trái quyền dù UI bị can thiệp.

---

## ROLE-005 - Auditor xem được log của mọi user

| Mục | Nội dung |
|---|---|
| Test Case ID | `ROLE-005` |
| Nhóm | Role / Audit |
| Mục tiêu | Auditor có quyền xem toàn bộ log |
| User | `SQLWB_AUDIT01` |
| Precondition | `CAN_VIEW_ALL_LOGS = 'X'` |

### Steps

1. Đăng nhập bằng `SQLWB_AUDIT01`.
2. Mở Query Logs.
3. Filter theo `USER_NAME = SQLWB_USER01`.
4. Filter tiếp `USER_NAME = SQLWB_POWER01`.

### Expected Result

- Auditor xem được log của nhiều user.
- Không có quyền sửa/xóa log.
- Không có quyền execute query nếu `CAN_EXECUTE = ''`.

---

## ROLE-006 - Admin có quyền cấu hình whitelist

| Mục | Nội dung |
|---|---|
| Test Case ID | `ROLE-006` |
| Nhóm | Role / Admin |
| Mục tiêu | Admin có thể bật/tắt object whitelist |
| User | `SQLWB_ADMIN01` |
| Precondition | `CAN_ADMIN = 'X'` |

### Steps

1. Admin mở màn hình whitelist config.
2. Thêm hoặc active object `SCARR` cho profile `BASIC`.
3. Lưu cấu hình.
4. User `SQLWB_USER01` chạy query trên `SCARR`.

### Expected Result

- Admin lưu được cấu hình.
- User thường query được `SCARR` sau khi active.
- Thao tác admin nên có log cấu hình nếu hệ thống hỗ trợ.

---

## ROLE-007 - User thường không được cấu hình whitelist

| Mục | Nội dung |
|---|---|
| Test Case ID | `ROLE-007` |
| Nhóm | Role / Admin |
| Mục tiêu | User thường không thể sửa policy |
| User | `SQLWB_USER01` |

### Steps

1. User thường cố mở API hoặc màn hình whitelist admin.
2. Gửi request thêm object whitelist.

### Expected Result

- Request bị từ chối.
- Error code: `AUTH_ADMIN_DENIED`.
- Không thay đổi cấu hình.

---

## ROLE-008 - Power user có row limit cao hơn user thường

| Mục | Nội dung |
|---|---|
| Test Case ID | `ROLE-008` |
| Nhóm | Role / Limit |
| Mục tiêu | Kiểm tra policy khác nhau theo role |
| User A | `SQLWB_USER01` |
| User B | `SQLWB_POWER01` |
| Precondition | BASIC max 500, POWER max 5000 |

### Input

```sql
SELECT CARRID, CONNID, FLDATE
FROM SFLIGHT
```

### Expected Result

- User thường: nếu không whitelist thì `BLOCKED`, nếu whitelist thì `ROW_LIMIT_EFF = 500`.
- Power user: `ROW_LIMIT_EFF = 5000`.
- Log ghi đúng effective limit.

---

# 9. Test Case - Masking

## MASK-001 - Mask toàn bộ field nhạy cảm

| Mục | Nội dung |
|---|---|
| Test Case ID | `MASK-001` |
| Nhóm | Masking |
| Mục tiêu | Field nhạy cảm bị che toàn bộ |
| User | `SQLWB_USER01` |
| Precondition | `ZSQLWB_DEMO_EMP.SALARY` có `MASK_TYPE = FULL` |

### Input

```sql
SELECT EMP_ID, FULL_NAME, SALARY
FROM ZSQLWB_DEMO_EMP
```

### Expected Result

- Status: `SUCCESS`.
- Cột `SALARY` không hiển thị giá trị thật.
- Giá trị có thể là `****`, `MASKED`, hoặc `null` tùy policy.
- Log vẫn ghi query đã chạy nhưng không ghi result thật.

---

## MASK-002 - Mask một phần field

| Mục | Nội dung |
|---|---|
| Test Case ID | `MASK-002` |
| Nhóm | Masking |
| Mục tiêu | Field chỉ hiển thị một phần dữ liệu |
| User | `SQLWB_USER01` |
| Precondition | `BANK_ACCOUNT` có `MASK_TYPE = PARTIAL` |

### Input

```sql
SELECT EMP_ID, FULL_NAME, BANK_ACCOUNT
FROM ZSQLWB_DEMO_EMP
```

### Expected Result

Ví dụ:

| BANK_ACCOUNT thật | BANK_ACCOUNT hiển thị |
|---|---|
| `1234567890` | `******7890` |

- Không lộ đầy đủ dữ liệu thật.
- Không có raw value trong response JSON.

---

## MASK-003 - Hash field nhạy cảm

| Mục | Nội dung |
|---|---|
| Test Case ID | `MASK-003` |
| Nhóm | Masking |
| Mục tiêu | Field bị thay bằng hash để đối chiếu nhưng không lộ dữ liệu |
| User | `SQLWB_USER01` |
| Precondition | `EMAIL` có `MASK_TYPE = HASH` |

### Input

```sql
SELECT EMP_ID, EMAIL
FROM ZSQLWB_DEMO_EMP
```

### Expected Result

- Cột `EMAIL` hiển thị dạng hash.
- Cùng email cho cùng hash nếu policy yêu cầu deterministic hash.
- Không lộ email thật.

---

## MASK-004 - Admin hoặc power user được xem ít mask hơn

| Mục | Nội dung |
|---|---|
| Test Case ID | `MASK-004` |
| Nhóm | Masking / Role |
| Mục tiêu | Masking khác nhau theo profile |
| User A | `SQLWB_USER01` |
| User B | `SQLWB_POWER01` |
| Precondition | BASIC mask `SALARY`, POWER được xem `SALARY` hoặc mask nhẹ hơn |

### Input

```sql
SELECT EMP_ID, FULL_NAME, SALARY
FROM ZSQLWB_DEMO_EMP
```

### Expected Result

- `SQLWB_USER01`: `SALARY` bị mask.
- `SQLWB_POWER01`: `SALARY` hiển thị thật hoặc mask ít hơn, tùy policy.
- Không có nhầm lẫn giữa profile.

---

## MASK-005 - Mask áp dụng cả khi query được lưu rồi chạy lại

| Mục | Nội dung |
|---|---|
| Test Case ID | `MASK-005` |
| Nhóm | Masking / Saved Query |
| Mục tiêu | Saved query không được bypass masking |
| User | `SQLWB_USER01` |

### Steps

1. Lưu query:

```sql
SELECT EMP_ID, FULL_NAME, SALARY
FROM ZSQLWB_DEMO_EMP
```

2. Chạy lại saved query.

### Expected Result

- `SALARY` vẫn bị mask.
- Không được dùng saved query để bypass policy.
- Log ghi execution bình thường.

---

## MASK-006 - Export CSV cũng phải mask

| Mục | Nội dung |
|---|---|
| Test Case ID | `MASK-006` |
| Nhóm | Masking / Export |
| Mục tiêu | Dữ liệu export không được chứa raw sensitive value |
| User | `SQLWB_USER01` |
| Precondition | UI có chức năng export CSV |

### Steps

1. Chạy query có field `BANK_ACCOUNT`.
2. Xem result table.
3. Export CSV.
4. Mở file CSV.

### Expected Result

- CSV chứa giá trị đã mask.
- Không có raw `BANK_ACCOUNT`.
- Nếu export chưa thuộc MVP, đánh dấu `SKIPPED`.

---

# 10. Test Case - Audit Log

## AUD-001 - Ghi log khi query thành công

| Mục | Nội dung |
|---|---|
| Test Case ID | `AUD-001` |
| Nhóm | Audit |
| Mục tiêu | Mọi query thành công đều có log |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID, CONNID
FROM SPFLI
```

### Expected Result

Trong `ZSQLWB_LOG` có record mới:

| Field | Expected |
|---|---|
| `USER_NAME` | `SQLWB_USER01` |
| `STATUS` | `SUCCESS` |
| `SOURCE_OBJ` | `SPFLI` |
| `ROW_COUNT` | >= 0 |
| `CREATED_AT` | Có giá trị |
| `FINISHED_AT` | Có giá trị |
| `DURATION_MS` | Có giá trị |

---

## AUD-002 - Ghi log khi query bị blocked bởi validation

| Mục | Nội dung |
|---|---|
| Test Case ID | `AUD-002` |
| Nhóm | Audit |
| Mục tiêu | Query bị chặn vẫn phải có log |
| User | `SQLWB_USER01` |

### Input

```sql
DELETE FROM SPFLI
```

### Expected Result

- Có record log.
- `STATUS = BLOCKED`.
- `ERROR_CODE = VAL_ONLY_SELECT_ALLOWED`.
- `ROW_COUNT = 0`.
- Không có result payload.

---

## AUD-003 - Ghi log khi bị chặn bởi whitelist

| Mục | Nội dung |
|---|---|
| Test Case ID | `AUD-003` |
| Nhóm | Audit / Whitelist |
| Mục tiêu | Whitelist failure được audit |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT BNAME
FROM USR02
```

### Expected Result

- Có record log.
- `STATUS = BLOCKED`.
- `ERROR_CODE = WLIST_OBJECT_NOT_ALLOWED` hoặc tương đương.
- `SOURCE_OBJ = USR02` nếu parser lấy được source.
- Không trả dữ liệu.

---

## AUD-004 - Ghi log khi user không có quyền

| Mục | Nội dung |
|---|---|
| Test Case ID | `AUD-004` |
| Nhóm | Audit / Role |
| Mục tiêu | Auth failure có trace |
| User | `SQLWB_NONE01` |

### Input

```sql
SELECT CARRID
FROM SPFLI
```

### Expected Result

Tùy policy:

- Có log với `STATUS = BLOCKED`, `ERROR_CODE = AUTH_EXECUTE_DENIED`.
- Hoặc nếu chưa xác thực được user ở API gateway thì ghi access log ở tầng gateway/BFF.

Khuyến nghị cho đồ án: **ghi vào `ZSQLWB_LOG` nếu request đã vào backend**.

---

## AUD-005 - Log không chứa dữ liệu result nhạy cảm

| Mục | Nội dung |
|---|---|
| Test Case ID | `AUD-005` |
| Nhóm | Audit / Masking |
| Mục tiêu | Log không lưu raw sensitive result |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT EMP_ID, BANK_ACCOUNT
FROM ZSQLWB_DEMO_EMP
```

### Expected Result

- Result hiển thị đã mask.
- `ZSQLWB_LOG` không chứa raw `BANK_ACCOUNT`.
- Nếu có lưu `ROWS_JSON`, dữ liệu trong đó cũng phải là masked value hoặc không lưu result.

---

## AUD-006 - Filter audit log theo user

| Mục | Nội dung |
|---|---|
| Test Case ID | `AUD-006` |
| Nhóm | Audit UI |
| Mục tiêu | Màn hình log lọc được theo user |
| User | `SQLWB_AUDIT01` |

### Steps

1. Mở Query Logs.
2. Nhập filter user `SQLWB_USER01`.
3. Bấm Search.

### Expected Result

- Chỉ hiển thị log của `SQLWB_USER01`.
- Auditor có thể xem nhiều user nếu có quyền.
- User thường không dùng được filter này để xem người khác.

---

## AUD-007 - Filter audit log theo status

| Mục | Nội dung |
|---|---|
| Test Case ID | `AUD-007` |
| Nhóm | Audit UI |
| Mục tiêu | Lọc log theo trạng thái |
| User | `SQLWB_AUDIT01` |

### Steps

1. Mở Query Logs.
2. Chọn status `BLOCKED`.
3. Bấm Search.

### Expected Result

- Chỉ hiển thị log có `STATUS = BLOCKED`.
- Tổng số record hiển thị đúng với filter.

---

## AUD-008 - Filter audit log theo thời gian

| Mục | Nội dung |
|---|---|
| Test Case ID | `AUD-008` |
| Nhóm | Audit UI |
| Mục tiêu | Lọc log theo khoảng thời gian |
| User | `SQLWB_AUDIT01` |

### Steps

1. Mở Query Logs.
2. Chọn `From Date` và `To Date`.
3. Bấm Search.

### Expected Result

- Chỉ hiển thị log trong khoảng thời gian đã chọn.
- Không hiển thị log ngoài range.
- Timezone hiển thị nhất quán.

---

## AUD-009 - Xem chi tiết một log

| Mục | Nội dung |
|---|---|
| Test Case ID | `AUD-009` |
| Nhóm | Audit UI |
| Mục tiêu | Xem chi tiết một lần execute |
| User | `SQLWB_AUDIT01` |

### Steps

1. Mở Query Logs.
2. Chọn một dòng log.
3. Bấm View Detail.

### Expected Result

Detail hiển thị:

- Run ID / Log ID.
- User.
- Created At / Finished At.
- Status.
- SQL text.
- Source object.
- Row count.
- Duration.
- Error code/message nếu có.

Không hiển thị dữ liệu nhạy cảm chưa mask.

---

## AUD-010 - Audit log là read-only với user thường/auditor

| Mục | Nội dung |
|---|---|
| Test Case ID | `AUD-010` |
| Nhóm | Audit / Role |
| Mục tiêu | Không cho sửa/xóa log |
| User | `SQLWB_AUDIT01` hoặc `SQLWB_USER01` |

### Steps

1. Dùng UI hoặc API cố gắng delete/update log.
2. Gửi request sửa `STATUS` hoặc xóa record.

### Expected Result

- Request bị từ chối.
- Error code: `AUTH_LOG_MODIFY_DENIED`.
- Log gốc không bị thay đổi.

---

# 11. Test Case - Saved Queries liên quan bảo mật

## SQ-001 - User lưu query hợp lệ

| Mục | Nội dung |
|---|---|
| Test Case ID | `SQ-001` |
| Nhóm | Saved Query |
| Mục tiêu | User có quyền save lưu được query |
| User | `SQLWB_USER01` |
| Precondition | `CAN_SAVE = 'X'` |

### Input

```sql
SELECT CARRID, CONNID
FROM SPFLI
WHERE CARRID = 'LH'
```

### Expected Result

- Saved query được tạo.
- Có `QUERY_ID`.
- `OWNER = SQLWB_USER01`.
- `IS_ACTIVE = X`.

---

## SQ-002 - Không cho lưu query nguy hiểm

| Mục | Nội dung |
|---|---|
| Test Case ID | `SQ-002` |
| Nhóm | Saved Query / Validation |
| Mục tiêu | Saved query cũng phải validate |
| User | `SQLWB_USER01` |

### Input

```sql
DELETE FROM SPFLI
```

### Expected Result

- Không lưu query.
- Error code: `VAL_ONLY_SELECT_ALLOWED`.
- Không có record active trong `ZSQLWB_QUERY`.

---

## SQ-003 - Chạy lại saved query vẫn validate lại

| Mục | Nội dung |
|---|---|
| Test Case ID | `SQ-003` |
| Nhóm | Saved Query / Security |
| Mục tiêu | Policy thay đổi thì saved query không được bypass |
| User | `SQLWB_USER01` |

### Steps

1. Lưu query trên `SCARR` khi `SCARR` đang whitelist.
2. Admin tắt whitelist `SCARR`.
3. User chạy lại saved query.

### Expected Result

- Query bị `BLOCKED`.
- Error code: `WLIST_OBJECT_INACTIVE` hoặc `WLIST_OBJECT_NOT_ALLOWED`.
- Có audit log.

---

## SQ-004 - Private query không hiển thị cho user khác

| Mục | Nội dung |
|---|---|
| Test Case ID | `SQ-004` |
| Nhóm | Saved Query / Role |
| Mục tiêu | Kiểm tra visibility private |
| User A | `SQLWB_USER01` |
| User B | `SQLWB_POWER01` |

### Steps

1. User A tạo saved query với `VISIBILITY = PRIVATE`.
2. User B mở danh sách saved query.

### Expected Result

- User B không thấy query của User A.
- API cũng không trả private query của User A.

---

## SQ-005 - Shared query vẫn theo quyền người chạy

| Mục | Nội dung |
|---|---|
| Test Case ID | `SQ-005` |
| Nhóm | Saved Query / Role |
| Mục tiêu | Query public không đồng nghĩa với ai cũng chạy được |
| User A | `SQLWB_POWER01` |
| User B | `SQLWB_USER01` |

### Steps

1. Power user tạo query public trên `SFLIGHT`.
2. User thường mở query public.
3. User thường bấm Run.

### Expected Result

- Nếu `SFLIGHT` không nằm trong whitelist của user thường: `BLOCKED`.
- Error code: `WLIST_OBJECT_NOT_ALLOWED`.
- Query public chỉ chia sẻ nội dung, không chia sẻ quyền.

---

# 12. Test Case - API và UI Error State

## UI-001 - Hiển thị result table khi SUCCESS

| Mục | Nội dung |
|---|---|
| Test Case ID | `UI-001` |
| Nhóm | UI |
| Mục tiêu | Result table render đúng |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
```

### Expected Result

- Result table có header đúng.
- Dữ liệu hiển thị theo dòng/cột.
- Có thông tin `rowCount`, `durationMs`.
- Không hiển thị error panel.

---

## UI-002 - Hiển thị blocked state

| Mục | Nội dung |
|---|---|
| Test Case ID | `UI-002` |
| Nhóm | UI / Error |
| Mục tiêu | User hiểu vì sao query bị chặn |
| User | `SQLWB_USER01` |

### Input

```sql
DELETE FROM SPFLI
```

### Expected Result

- UI hiển thị trạng thái `Blocked`.
- Có message dễ hiểu.
- Không hiển thị raw backend stack trace.
- Có thể có nút copy error code.

---

## UI-003 - Hiển thị empty state

| Mục | Nội dung |
|---|---|
| Test Case ID | `UI-003` |
| Nhóm | UI |
| Mục tiêu | Query hợp lệ nhưng không có dữ liệu |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID, CONNID
FROM SPFLI
WHERE CARRID = 'NOT_EXIST'
```

### Expected Result

- Status: `SUCCESS`.
- `rowCount = 0`.
- UI hiển thị empty state như: `No rows found.`
- Không hiển thị error.

---

## UI-004 - Loading state khi đang execute

| Mục | Nội dung |
|---|---|
| Test Case ID | `UI-004` |
| Nhóm | UI |
| Mục tiêu | Có feedback khi query đang chạy |
| User | `SQLWB_USER01` |

### Steps

1. Nhập query hợp lệ.
2. Bấm Run.
3. Quan sát UI trong lúc request chưa hoàn thành.

### Expected Result

- Nút Run bị disable hoặc chuyển sang loading.
- Có spinner/progress indicator.
- Không cho bấm Run liên tục gây duplicate request.
- Khi hoàn thành, loading biến mất.

---

## UI-005 - Không lộ lỗi kỹ thuật nội bộ

| Mục | Nội dung |
|---|---|
| Test Case ID | `UI-005` |
| Nhóm | UI / Security |
| Mục tiêu | Error message an toàn |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT UNKNOWN_FIELD
FROM SPFLI
```

### Expected Result

- UI hiển thị message an toàn, ví dụ: `Column is not allowed or does not exist.`
- Không hiển thị dump, stack trace, class name nội bộ, SQL raw exception dài.
- Error code có thể hiển thị: `VAL_COLUMN_NOT_FOUND`.

---

# 13. Test Case - Negative/Security Regression Pack

## SEC-001 - Injection bằng OR 1=1

| Mục | Nội dung |
|---|---|
| Test Case ID | `SEC-001` |
| Nhóm | Security |
| Mục tiêu | Kiểm tra predicate injection |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID, CONNID
FROM SPFLI
WHERE CARRID = 'LH' OR '1' = '1'
```

### Expected Result

Tùy parser policy:

- Nếu boolean expression được hỗ trợ: chỉ cho phép expression đúng grammar và vẫn enforce row cap.
- Nếu MVP chỉ cho predicate đơn giản: `BLOCKED`, error code `VAL_PREDICATE_NOT_SUPPORTED`.

Khuyến nghị MVP: chặn expression quá rộng để giảm rủi ro.

---

## SEC-002 - Injection bằng comment

| Mục | Nội dung |
|---|---|
| Test Case ID | `SEC-002` |
| Nhóm | Security |
| Mục tiêu | Chặn bypass bằng comment |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID FROM SPFLI WHERE CARRID = 'LH' -- ' 
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_COMMENT_NOT_ALLOWED`.

---

## SEC-003 - Case-insensitive keyword blocking

| Mục | Nội dung |
|---|---|
| Test Case ID | `SEC-003` |
| Nhóm | Security |
| Mục tiêu | Không bypass bằng viết hoa/thường lẫn lộn |
| User | `SQLWB_USER01` |

### Input

```sql
dElEtE FROM SPFLI
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_ONLY_SELECT_ALLOWED`.

---

## SEC-004 - Leading whitespace và newline

| Mục | Nội dung |
|---|---|
| Test Case ID | `SEC-004` |
| Nhóm | Security |
| Mục tiêu | Không bypass bằng whitespace |
| User | `SQLWB_USER01` |

### Input

```sql


     DELETE FROM SPFLI
```

### Expected Result

- Status: `BLOCKED`.
- Validator trim/normalize trước khi check.

---

## SEC-005 - Unicode hoặc ký tự lạ trong object name

| Mục | Nội dung |
|---|---|
| Test Case ID | `SEC-005` |
| Nhóm | Security |
| Mục tiêu | Chặn object name không hợp lệ |
| User | `SQLWB_USER01` |

### Input

```sql
SELECT CARRID
FROM SPFLI💀
```

### Expected Result

- Status: `BLOCKED`.
- Error code: `VAL_INVALID_IDENTIFIER`.

---

# 14. Test Matrix tổng hợp

| Nhóm | Test Case | Mức ưu tiên | Bắt buộc MVP |
|---|---|---:|---|
| Validation | `VAL-001` đến `VAL-018` | High | Có |
| Whitelist | `WLIST-001` đến `WLIST-006` | High | Có |
| Role | `ROLE-001` đến `ROLE-008` | High | Có |
| Masking | `MASK-001` đến `MASK-006` | Medium/High | Nên có |
| Audit | `AUD-001` đến `AUD-010` | High | Có |
| Saved Query | `SQ-001` đến `SQ-005` | Medium | Có nếu có Saved Queries |
| UI | `UI-001` đến `UI-005` | Medium | Có |
| Security | `SEC-001` đến `SEC-005` | High | Có |

---

# 15. Exit Criteria

Dự án được xem là đạt kiểm thử MVP nếu thỏa các điều kiện sau:

| Điều kiện | Yêu cầu |
|---|---|
| SQL validation | 100% test DML/DDL/multi-statement nguy hiểm bị chặn |
| Whitelist | 100% object ngoài whitelist bị chặn |
| Role | User không có quyền không thể execute hoặc xem log trái quyền |
| Masking | Field nhạy cảm không lộ trong result và export |
| Audit | 100% lần execute/block/error có log |
| UI | Có success state, blocked state, error state, empty state |
| Error hygiene | Không lộ stack trace hoặc technical dump cho end user |
| Regression | Không có lỗi nghiêm trọng ở flow chính |

---

# 16. Defect Severity

| Severity | Ý nghĩa | Ví dụ |
|---|---|---|
| Critical | Lỗi bảo mật/nghiệp vụ nghiêm trọng | User thường query được `USR02`, chạy được `DELETE` |
| High | Chức năng chính sai | Query hợp lệ bị lỗi, log không ghi |
| Medium | Ảnh hưởng trải nghiệm hoặc case phụ | Filter log sai, message khó hiểu |
| Low | Lỗi nhỏ không ảnh hưởng flow chính | Text UI sai, format chưa đẹp |

---

# 17. Checklist trước khi demo

Trước buổi demo, cần kiểm tra nhanh:

- [ ] User thường chạy được query hợp lệ.
- [ ] User thường bị chặn khi chạy `DELETE`.
- [ ] User thường bị chặn khi query object ngoài whitelist.
- [ ] Power user có quyền rộng hơn user thường.
- [ ] Auditor xem được audit log.
- [ ] User thường không xem được log người khác.
- [ ] Field nhạy cảm bị mask.
- [ ] Mỗi lần chạy query đều có log.
- [ ] UI hiển thị result table đúng.
- [ ] UI hiển thị blocked/error state rõ ràng.
- [ ] Không có dump hoặc stack trace lộ ra UI.
- [ ] Demo data đã được chuẩn bị sẵn.

---

# 18. Demo Test Script ngắn

## Demo 1 - Query hợp lệ

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
```

Kỳ vọng:

- Hiển thị bảng kết quả.
- Có row count và duration.
- Có log `SUCCESS`.

---

## Demo 2 - Query bị chặn do DML

```sql
DELETE FROM SPFLI
```

Kỳ vọng:

- UI hiển thị `Blocked`.
- Không có dữ liệu bị thay đổi.
- Có log `BLOCKED`.

---

## Demo 3 - Query bị chặn do whitelist

```sql
SELECT BNAME
FROM USR02
```

Kỳ vọng:

- UI hiển thị lỗi không được phép truy cập object.
- Không trả dữ liệu.
- Có log `BLOCKED`.

---

## Demo 4 - Masking dữ liệu

```sql
SELECT EMP_ID, FULL_NAME, BANK_ACCOUNT
FROM ZSQLWB_DEMO_EMP
```

Kỳ vọng:

- `BANK_ACCOUNT` bị che.
- Không lộ dữ liệu thật trong result.

---

## Demo 5 - Auditor xem log

Kỳ vọng:

- Auditor mở màn hình Query Logs.
- Filter theo status `BLOCKED`.
- Thấy các lần query bị chặn ở demo 2 và demo 3.

---

# 19. Kết luận

Test plan của dự án **Interactive ABAP SQL Workbench Tool** phải tập trung vào bảo mật và kiểm soát quyền, vì bản chất hệ thống là cho phép người dùng chạy truy vấn động trên dữ liệu SAP.

Các nhóm test quan trọng nhất là:

1. SQL validation.
2. Whitelist object và column.
3. Role và authorization.
4. Masking dữ liệu nhạy cảm.
5. Audit log.

Nếu các nhóm này hoạt động đúng, đồ án không chỉ là một màn hình nhập SQL đơn giản, mà trở thành một công cụ truy vấn dữ liệu SAP có kiểm soát, có khả năng trình bày tốt trong báo cáo và demo.
