# Nghiệp vụ dự án Interactive ABAP SQL Workbench Tool

## 1. Tổng quan dự án

**Interactive ABAP SQL Workbench Tool** là một công cụ hỗ trợ người dùng truy vấn dữ liệu trong hệ thống SAP thông qua giao diện hoặc API, nhưng không cho phép chạy SQL một cách tự do và nguy hiểm.

Nói đơn giản, dự án này xây dựng một **SQL Workbench có kiểm soát** cho SAP.

Người dùng có thể nhập câu truy vấn, chạy truy vấn, xem kết quả, lưu lại câu truy vấn thường dùng và xem lịch sử thực thi. Tuy nhiên, trước khi câu SQL được chạy thật sự, hệ thống phải kiểm tra nhiều tầng như:

- người dùng có quyền chạy truy vấn hay không;
- câu SQL có phải là câu truy vấn đọc dữ liệu hay không;
- bảng hoặc view được truy vấn có nằm trong danh sách cho phép hay không;
- cột dữ liệu có được phép hiển thị hay cần che/mask hay không;
- số dòng trả về có vượt giới hạn hay không;
- truy vấn có nguy cơ gây lỗi, quá tải hoặc rò rỉ dữ liệu hay không;
- mọi lần thực thi có được ghi log/audit đầy đủ hay không.

Vì vậy, bản chất của dự án không phải là tạo một màn hình để chạy SQL tùy ý. Bản chất đúng là:

> **Xây dựng một công cụ truy vấn dữ liệu SAP an toàn, có phân quyền, có kiểm soát, có giới hạn và có ghi nhận lịch sử thực thi.**

---

## 2. Vì sao cần dự án này?

Trong hệ thống SAP, dữ liệu nghiệp vụ thường nằm trong rất nhiều bảng chuẩn, bảng Z, view, CDS View hoặc các object dữ liệu khác. Trong quá trình phát triển, kiểm thử hoặc vận hành, người dùng kỹ thuật và người dùng nghiệp vụ thường cần xem nhanh dữ liệu để:

- kiểm tra dữ liệu master data;
- kiểm tra dữ liệu giao dịch;
- đối soát dữ liệu sau khi chạy chương trình;
- hỗ trợ debug lỗi nghiệp vụ;
- kiểm thử chức năng mới;
- kiểm tra dữ liệu mẫu như Global Bike;
- chạy lại các câu query đã được chuẩn hóa;
- hỗ trợ báo cáo nhanh trong phạm vi dữ liệu được phép xem.

Trong SAP tiêu chuẩn, có thể dùng các công cụ như SE11, SE16N, SQVI, SE38 hoặc viết report ABAP riêng. Tuy nhiên, các cách này có một số hạn chế:

| Vấn đề | Giải thích |
|---|---|
| Khó kiểm soát câu SQL động | Nếu cho chạy tự do thì có nguy cơ truy cập dữ liệu nhạy cảm hoặc gây lỗi hệ thống. |
| Không thân thiện với giao diện ngoài | Các công cụ như SE16N chủ yếu nằm trong SAP GUI, không phù hợp nếu muốn xây UI React hoặc ứng dụng ngoài. |
| Khó ghi log theo nghiệp vụ riêng | Muốn biết ai chạy câu nào, vào lúc nào, trả về bao nhiêu dòng, bị chặn vì lý do gì thì cần log riêng. |
| Khó phân quyền chi tiết theo dự án | SAP có phân quyền chuẩn, nhưng dự án cần thêm lớp role/profile riêng như max rows, whitelist, masking. |
| Khó che dữ liệu nhạy cảm | Một số cột như lương, tài khoản ngân hàng, số điện thoại có thể cần bị che tùy role. |
| Khó tái sử dụng query | Người dùng có thể muốn lưu lại query hay dùng, đặt tên, mô tả và chạy lại sau. |

Do đó, dự án này sinh ra để giải quyết bài toán:

> **Cho phép truy vấn dữ liệu SAP linh hoạt hơn, nhưng vẫn giữ được kiểm soát bảo mật, phân quyền và audit.**

---

## 3. Bản chất nghiệp vụ của hệ thống

Có thể hiểu hệ thống này nằm giữa người dùng và dữ liệu SAP.

Thay vì người dùng truy cập trực tiếp vào bảng dữ liệu, họ phải đi qua công cụ Workbench:

```text
User / UI
   ↓
Interactive ABAP SQL Workbench Tool
   ↓
Kiểm tra quyền
   ↓
Kiểm tra câu SQL
   ↓
Kiểm tra whitelist bảng/cột
   ↓
Áp dụng giới hạn dòng và timeout
   ↓
Thực thi SELECT
   ↓
Mask dữ liệu nhạy cảm nếu cần
   ↓
Trả kết quả
   ↓
Ghi log/audit
```

Như vậy, nghiệp vụ chính của dự án gồm 4 trục lớn:

```text
1. Truy vấn dữ liệu
2. Phân quyền người dùng
3. Kiểm soát an toàn truy vấn
4. Ghi log và audit lịch sử thực thi
```

Nếu thiếu phần phân quyền, whitelist, validation và log, dự án sẽ chỉ còn là một màn hình chạy SQL đơn giản. Khi đó giá trị nghiệp vụ và giá trị kỹ thuật sẽ yếu đi rất nhiều.

---

## 4. Mục tiêu của dự án

### 4.1. Mục tiêu nghiệp vụ

Dự án hướng tới các mục tiêu nghiệp vụ sau:

1. **Cho phép người dùng được cấp quyền truy vấn dữ liệu SAP một cách nhanh chóng.**
2. **Giới hạn người dùng chỉ được truy vấn các bảng/view/CDS được phê duyệt.**
3. **Chỉ cho phép truy vấn đọc dữ liệu, không cho phép thay đổi dữ liệu.**
4. **Cho phép lưu lại các câu truy vấn thường dùng.**
5. **Cho phép xem lại lịch sử chạy query.**
6. **Ghi nhận đầy đủ thông tin audit cho mỗi lần thực thi.**
7. **Che hoặc chặn các dữ liệu nhạy cảm theo chính sách.**
8. **Giúp admin kiểm soát quyền, giới hạn dòng, timeout và danh sách object được phép query.**

### 4.2. Mục tiêu kỹ thuật

Về mặt kỹ thuật, hệ thống cần đạt các mục tiêu:

1. Có backend ABAP xử lý nghiệp vụ chính.
2. Có API, ưu tiên OData, để giao diện ngoài có thể gọi.
3. Có cơ chế validate SQL trước khi thực thi.
4. Có cơ chế phân quyền dựa trên SAP role/PFCG kết hợp bảng cấu hình riêng.
5. Có cơ chế whitelist bảng/view/CDS.
6. Có log thực thi trong bảng riêng.
7. Có thể trả kết quả truy vấn theo dạng JSON.
8. Có thể mở rộng sang React UI, UI5 hoặc BTP integration.

---

## 5. Đối tượng sử dụng hệ thống

Hệ thống có thể chia người dùng thành 4 nhóm chính.

## 5.1. Query User

Đây là người dùng thông thường của hệ thống.

Họ có thể:

- nhập câu truy vấn SELECT;
- chạy query trên những bảng được phép;
- xem kết quả dạng bảng;
- lưu query cá nhân;
- xem lịch sử query của chính mình.

Ví dụ quyền của Query User:

```text
- Được chạy SELECT.
- Không được chạy INSERT/UPDATE/DELETE.
- Chỉ được query bảng trong whitelist.
- Chỉ được lấy tối đa 500 dòng.
- Chỉ được xem log của bản thân.
```

## 5.2. Power User

Đây là người dùng nâng cao.

Họ có thể:

- chạy query với giới hạn dòng cao hơn;
- chạy query có thời gian xử lý dài hơn;
- lưu query dùng chung;
- có thể dùng chế độ async/background nếu hệ thống hỗ trợ;
- xem nhiều loại dữ liệu hơn Query User.

Ví dụ quyền của Power User:

```text
- Được chạy SELECT.
- Được lấy tối đa 5.000 dòng.
- Được tạo shared query.
- Được chạy async query.
- Vẫn không được thay đổi dữ liệu.
```

## 5.3. Auditor

Auditor là người kiểm tra lịch sử sử dụng hệ thống.

Họ có thể:

- xem log thực thi;
- kiểm tra ai đã chạy query nào;
- kiểm tra query nào bị chặn;
- kiểm tra thời gian chạy, số dòng trả về, trạng thái lỗi;
- phục vụ mục tiêu audit và compliance.

Auditor không nhất thiết có quyền chạy query.

Ví dụ quyền của Auditor:

```text
- Không được execute query.
- Được xem query log.
- Được lọc log theo user, thời gian, trạng thái.
- Được xem lý do truy vấn bị block/error.
```

## 5.4. Administrator

Administrator là người quản trị hệ thống Workbench.

Họ có thể:

- cấu hình role/profile;
- cấu hình bảng/view/CDS nào được phép query;
- cấu hình cột nào bị mask hoặc bị ẩn;
- cấu hình giới hạn số dòng;
- cấu hình timeout;
- xem toàn bộ log;
- bật/tắt saved query;
- quản lý chính sách an toàn.

Ví dụ quyền của Administrator:

```text
- Maintain ZSQLWB_ROLE.
- Maintain ZSQLWB_WLIST.
- Maintain ZSQLWB_MASK.
- View all logs.
- Configure max rows and timeout.
```

---

## 6. Các chức năng nghiệp vụ chính

## 6.1. Chức năng chạy truy vấn SQL

Đây là chức năng trung tâm của hệ thống.

Người dùng nhập một câu SQL dạng SELECT, ví dụ:

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
ORDER BY CONNID
```

Sau đó hệ thống thực hiện các bước:

1. Nhận SQL từ người dùng.
2. Xác định user hiện tại.
3. Xác định profile/quyền của user.
4. Kiểm tra user có quyền execute hay không.
5. Kiểm tra câu SQL có hợp lệ hay không.
6. Kiểm tra bảng `SPFLI` có nằm trong whitelist hay không.
7. Kiểm tra các cột `CARRID`, `CONNID`, `CITYFROM`, `CITYTO` có được phép xem hay không.
8. Áp dụng giới hạn số dòng.
9. Thực thi query.
10. Trả kết quả cho UI.
11. Ghi log.

Kết quả trả về có thể gồm:

```json
{
  "runId": "005056B0897E1EEFA9F40B92341A1AB2",
  "status": "SUCCESS",
  "rowCount": 12,
  "truncated": false,
  "durationMs": 184,
  "columnsJson": [
    {"name": "CARRID", "type": "CHAR"},
    {"name": "CONNID", "type": "NUMC"},
    {"name": "CITYFROM", "type": "CHAR"},
    {"name": "CITYTO", "type": "CHAR"}
  ],
  "rowsJson": [
    {
      "CARRID": "LH",
      "CONNID": "0400",
      "CITYFROM": "FRANKFURT",
      "CITYTO": "NEW YORK"
    }
  ]
}
```

## 6.2. Chức năng chặn câu SQL nguy hiểm

Hệ thống chỉ nên cho phép câu lệnh đọc dữ liệu.

Các loại câu sau cần bị chặn:

```sql
DELETE FROM ZTABLE
UPDATE ZTABLE SET FIELD = 'X'
INSERT INTO ZTABLE VALUES (...)
DROP TABLE ZTABLE
ALTER TABLE ZTABLE
TRUNCATE TABLE ZTABLE
```

Ngoài ra, hệ thống cũng nên chặn:

```text
- nhiều statement trong cùng một input;
- dấu chấm phẩy dùng để nối câu lệnh;
- comment kiểu -- hoặc /* */;
- truy vấn vào bảng nhạy cảm;
- truy vấn quá nhiều dòng;
- truy vấn dùng object không nằm trong whitelist;
- truy vấn có cú pháp không nằm trong phạm vi hỗ trợ.
```

Ví dụ người dùng nhập:

```sql
DELETE FROM SPFLI
```

Hệ thống trả về:

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_ONLY_SELECT_ALLOWED",
  "errorMessage": "Only SELECT statements are allowed."
}
```

## 6.3. Chức năng whitelist bảng/view/CDS

Không phải mọi object dữ liệu trong SAP đều được phép query.

Admin sẽ cấu hình danh sách object được phép query trong bảng whitelist.

Ví dụ bảng `ZSQLWB_WLIST`:

| PROFILE_ID | OBJ_NAME | OBJ_TYPE | IS_ACTIVE |
|---|---|---|---|
| BASIC | SPFLI | TABLE | X |
| BASIC | SCARR | TABLE | X |
| BASIC | SFLIGHT | TABLE | X |
| BASIC | USR02 | TABLE |  |
| POWER | ZSALES_DEMO | TABLE | X |

Ý nghĩa:

- User thuộc profile `BASIC` được query `SPFLI`, `SCARR`, `SFLIGHT`.
- User thuộc profile `BASIC` không được query `USR02`.
- User thuộc profile `POWER` có thể được query thêm `ZSALES_DEMO`.

Nếu người dùng query object không có trong whitelist:

```sql
SELECT * FROM USR02
```

Hệ thống trả về:

```text
BLOCKED - Source object is not allowed for your profile.
```

## 6.4. Chức năng kiểm soát cột dữ liệu

Ngoài kiểm soát bảng, hệ thống còn có thể kiểm soát cột.

Ví dụ bảng `ZEMPLOYEE` có các cột:

```text
EMP_ID
FULL_NAME
EMAIL
PHONE
SALARY
BANK_ACCOUNT
```

User thông thường có thể được xem:

```text
EMP_ID
FULL_NAME
EMAIL
PHONE
```

Nhưng không được xem:

```text
SALARY
BANK_ACCOUNT
```

Khi user nhập:

```sql
SELECT EMP_ID, FULL_NAME, SALARY, BANK_ACCOUNT
FROM ZEMPLOYEE
```

Hệ thống có thể xử lý theo 2 cách:

### Cách 1: Chặn hoàn toàn

```text
BLOCKED - Field SALARY is not allowed.
```

### Cách 2: Mask dữ liệu

| EMP_ID | FULL_NAME | SALARY | BANK_ACCOUNT |
|---|---|---|---|
| E001 | Nguyen Van A | **** | ****1234 |
| E002 | Tran Thi B | **** | ****5678 |

Cách nào được áp dụng phụ thuộc vào chính sách cấu hình trong `ZSQLWB_MASK`.

## 6.5. Chức năng masking dữ liệu nhạy cảm

Masking là cơ chế che dữ liệu nhạy cảm trước khi trả về UI.

Ví dụ một số loại mask:

| MASK_TYPE | Ý nghĩa | Ví dụ |
|---|---|---|
| FULL | Che toàn bộ | `******` |
| PARTIAL | Che một phần | `****1234` |
| HASH | Băm dữ liệu | `A94A8FE5...` |
| HIDE | Không trả cột đó về | Cột bị loại khỏi kết quả |

Ví dụ bảng `ZSQLWB_MASK`:

| MASK_PROFILE_ID | OBJ_NAME | FIELD_NAME | MASK_TYPE | IS_ACTIVE |
|---|---|---|---|---|
| BASIC_MASK | ZEMPLOYEE | SALARY | FULL | X |
| BASIC_MASK | ZEMPLOYEE | BANK_ACCOUNT | PARTIAL | X |
| BASIC_MASK | ZCUSTOMER | PHONE | PARTIAL | X |

Luồng xử lý:

```text
Query chạy thành công
   ↓
Hệ thống đọc kết quả
   ↓
Kiểm tra cột nào cần mask
   ↓
Áp dụng mask
   ↓
Trả dữ liệu đã được che về UI
```

## 6.6. Chức năng lưu query

Người dùng có thể lưu lại các câu SQL thường dùng.

Ví dụ:

```text
Query name: Flight connections by carrier
Description: Lấy danh sách chuyến bay theo hãng bay
SQL:
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
```

Thông tin được lưu vào bảng `ZSQLWB_QUERY`.

Các thông tin chính:

| Field | Ý nghĩa |
|---|---|
| QUERY_ID | ID duy nhất của saved query |
| OWNER | Người tạo query |
| QUERY_NAME | Tên query |
| QUERY_TEXT | Nội dung SQL |
| VISIBILITY | PRIVATE, TEAM hoặc PUBLIC |
| DEFAULT_MAX_ROWS | Số dòng mặc định |
| IS_ACTIVE | Query còn hoạt động hay không |
| CREATED_AT | Thời điểm tạo |
| UPDATED_AT | Thời điểm cập nhật |
| LAST_USED_AT | Lần cuối được chạy |

Ví dụ nghiệp vụ:

```text
User A tạo query cá nhân để kiểm tra dữ liệu chuyến bay.
Sau này User A chỉ cần chọn query đã lưu và bấm Run.
Nếu query được set PUBLIC hoặc TEAM, user khác có quyền tương ứng cũng có thể dùng.
```

## 6.7. Chức năng xem lịch sử thực thi

Mọi lần chạy query đều phải được ghi log.

Dù query thành công, lỗi hay bị chặn, hệ thống vẫn nên lưu lại.

Ví dụ bảng `ZSQLWB_LOG`:

| Field | Ý nghĩa |
|---|---|
| LOG_ID | ID log |
| REQUEST_ID | ID request từ UI/BFF |
| USER_NAME | Người chạy query |
| CREATED_AT | Thời điểm bắt đầu |
| FINISHED_AT | Thời điểm kết thúc |
| STATUS | SUCCESS, ERROR, BLOCKED, TIMEOUT, RUNNING, QUEUED |
| EXEC_MODE | SYNC hoặc ASYNC |
| SQL_TEXT | Câu SQL được gửi lên |
| SQL_HASH | Hash của SQL để phân tích trùng lặp |
| SOURCE_OBJ | Bảng/view chính được query |
| ROW_LIMIT_REQ | Số dòng user yêu cầu |
| ROW_LIMIT_EFF | Số dòng hệ thống thực tế cho phép |
| ROW_COUNT | Số dòng trả về |
| DURATION_MS | Thời gian chạy |
| ERROR_CODE | Mã lỗi |
| ERROR_TEXT | Nội dung lỗi đã được làm an toàn |

Ví dụ log:

| USER_NAME | STATUS | SOURCE_OBJ | ROW_COUNT | DURATION_MS |
|---|---|---|---:|---:|
| USER01 | SUCCESS | SPFLI | 12 | 184 |
| USER02 | BLOCKED | USR02 | 0 | 5 |
| USER03 | ERROR | ZUNKNOWN | 0 | 10 |

Chức năng này giúp:

- truy vết người dùng;
- phục vụ audit;
- phát hiện truy vấn đáng ngờ;
- đánh giá hiệu năng;
- debug lỗi hệ thống;
- chứng minh rằng hệ thống có kiểm soát bảo mật.

## 6.8. Chức năng giới hạn số dòng

Hệ thống cần giới hạn số dòng trả về để tránh:

- quá tải hệ thống SAP;
- trả payload quá lớn;
- làm chậm UI;
- người dùng vô tình query toàn bộ bảng lớn;
- rò rỉ dữ liệu hàng loạt.

Ví dụ cấu hình:

| Profile | Max Rows |
|---|---:|
| BASIC | 500 |
| POWER | 5.000 |
| ADMIN | 10.000 |

Nếu user BASIC nhập:

```sql
SELECT * FROM SFLIGHT
```

Hệ thống sẽ tự áp dụng giới hạn:

```text
Max rows effective = 500
```

Nếu user yêu cầu 10.000 dòng nhưng role chỉ cho 500 dòng:

```text
Requested rows = 10.000
Effective rows = 500
Result is truncated = true
```

## 6.9. Chức năng timeout và async execution

Một số query có thể chạy lâu. Nếu chạy trực tiếp trong dialog process quá lâu, hệ thống SAP có thể timeout hoặc ảnh hưởng người dùng khác.

Vì vậy có 2 chế độ:

### Sync execution

Dùng cho query ngắn.

```text
User bấm Run
   ↓
Backend chạy ngay
   ↓
Trả kết quả ngay
```

Phù hợp với:

- query nhỏ;
- dữ liệu ít;
- demo MVP;
- thời gian chạy ngắn.

### Async execution

Dùng cho query dài.

```text
User bấm Run Async
   ↓
Backend tạo job
   ↓
Trả về runId/status = QUEUED
   ↓
UI poll trạng thái
   ↓
Khi job xong thì user xem kết quả
```

Phù hợp với:

- query lớn;
- thời gian chạy dài;
- cần tránh dialog timeout;
- cần background job.

Với đồ án sinh viên, phần async có thể để giai đoạn mở rộng. MVP chỉ cần sync execution là đủ, miễn là có giới hạn số dòng và timeout rõ ràng.

---

## 7. Luồng nghiệp vụ chi tiết

## 7.1. Luồng chạy query thành công

```text
Bước 1: User đăng nhập hệ thống.
Bước 2: User nhập câu SELECT.
Bước 3: UI gọi API ExecuteQuery.
Bước 4: Backend xác định SAP user hiện tại.
Bước 5: Backend tìm profile của user trong ZSQLWB_ROLE.
Bước 6: Backend kiểm tra user có quyền execute không.
Bước 7: Backend validate SQL.
Bước 8: Backend kiểm tra object trong ZSQLWB_WLIST.
Bước 9: Backend kiểm tra field/masking trong ZSQLWB_MASK.
Bước 10: Backend áp dụng max rows và timeout.
Bước 11: Backend chạy query.
Bước 12: Backend serialize kết quả sang JSON.
Bước 13: Backend mask dữ liệu nếu cần.
Bước 14: Backend ghi ZSQLWB_LOG.
Bước 15: Backend trả response về UI.
Bước 16: UI hiển thị kết quả dạng bảng.
```

## 7.2. Luồng query bị chặn

Ví dụ user nhập:

```sql
DELETE FROM SPFLI
```

Luồng xử lý:

```text
Bước 1: User gửi SQL.
Bước 2: Backend validate SQL.
Bước 3: Backend phát hiện câu lệnh DELETE.
Bước 4: Backend không thực thi query.
Bước 5: Backend ghi log với status = BLOCKED.
Bước 6: Backend trả lỗi an toàn về UI.
```

Response:

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_ONLY_SELECT_ALLOWED",
  "errorMessage": "Only SELECT statements are allowed."
}
```

## 7.3. Luồng query object không được phép

Ví dụ user nhập:

```sql
SELECT * FROM USR02
```

Luồng xử lý:

```text
Bước 1: User gửi SQL.
Bước 2: Backend parse được source object = USR02.
Bước 3: Backend kiểm tra ZSQLWB_WLIST.
Bước 4: USR02 không nằm trong whitelist của profile user.
Bước 5: Backend chặn query.
Bước 6: Backend ghi log với status = BLOCKED.
Bước 7: UI hiển thị thông báo không có quyền truy vấn object này.
```

## 7.4. Luồng lưu query

```text
Bước 1: User nhập SQL hợp lệ.
Bước 2: User bấm Save Query.
Bước 3: UI gửi query name, description, SQL text, visibility.
Bước 4: Backend kiểm tra user có quyền save không.
Bước 5: Backend validate sơ bộ SQL.
Bước 6: Backend lưu vào ZSQLWB_QUERY.
Bước 7: UI hiển thị saved query trong danh sách.
```

## 7.5. Luồng chạy lại saved query

```text
Bước 1: User mở danh sách saved queries.
Bước 2: User chọn một query.
Bước 3: User bấm Run.
Bước 4: Backend lấy QUERY_TEXT từ ZSQLWB_QUERY.
Bước 5: Backend validate lại query trước khi chạy.
Bước 6: Backend execute theo luồng chạy query bình thường.
Bước 7: Backend cập nhật LAST_USED_AT.
```

Điểm quan trọng: **query đã lưu vẫn phải validate lại khi chạy**. Không nên mặc định query đã lưu là an toàn vĩnh viễn, vì whitelist, role hoặc mask policy có thể đã thay đổi.

---

## 8. Mô hình phân quyền nghiệp vụ

Phân quyền trong dự án có thể hiểu theo tầng:

```text
SAP User
   ↓
PFCG Role
   ↓
ZSQLWB Profile
   ↓
Capabilities
   ↓
Whitelist Profile
   ↓
Mask Profile
```

Ví dụ:

| SAP User | PFCG Role | SQLWB Profile | Quyền |
|---|---|---|---|
| USER_A | Z_SQLWB_USER | BASIC | Execute SELECT, max 500 rows |
| USER_B | Z_SQLWB_POWER | POWER | Execute SELECT, max 5.000 rows, shared query |
| USER_C | Z_SQLWB_AUDIT | AUDIT | View all logs |
| USER_D | Z_SQLWB_ADMIN | ADMIN | Maintain config |

Bảng `ZSQLWB_ROLE` có thể chứa:

| Field | Ý nghĩa |
|---|---|
| PROFILE_ID | Mã profile trong hệ thống Workbench |
| PFCG_ROLE | SAP role tương ứng |
| CAN_EXECUTE | Có quyền chạy query không |
| CAN_SAVE | Có quyền lưu query không |
| CAN_VIEW_ALL_LOGS | Có quyền xem toàn bộ log không |
| CAN_ADMIN | Có quyền quản trị cấu hình không |
| MAX_ROWS | Số dòng tối đa |
| MAX_TIMEOUT_SEC | Timeout tối đa |
| ALLOW_ASYNC | Có được chạy async không |
| WLIST_PROFILE_ID | Profile whitelist áp dụng |
| MASK_PROFILE_ID | Profile masking áp dụng |
| IS_ACTIVE | Role còn hiệu lực không |

Ví dụ dữ liệu:

| PROFILE_ID | PFCG_ROLE | CAN_EXECUTE | CAN_SAVE | MAX_ROWS | ALLOW_ASYNC |
|---|---|---|---|---:|---|
| BASIC | Z_SQLWB_USER | X | X | 500 |  |
| POWER | Z_SQLWB_POWER | X | X | 5000 | X |
| AUDIT | Z_SQLWB_AUDIT |  |  | 0 |  |
| ADMIN | Z_SQLWB_ADMIN | X | X | 10000 | X |

---

## 9. Các bảng dữ liệu chính của dự án

## 9.1. Bảng ZSQLWB_ROLE

Mục đích: lưu cấu hình role/profile và capability.

Gợi ý field:

| Field | Kiểu gợi ý | Ý nghĩa |
|---|---|---|
| CLIENT | MANDT | Client SAP |
| PROFILE_ID | CHAR | Mã profile |
| PFCG_ROLE | AGR_NAME/CHAR | SAP PFCG role |
| CAN_EXECUTE | ABAP_BOOL | Được chạy query |
| CAN_SAVE | ABAP_BOOL | Được lưu query |
| CAN_VIEW_ALL_LOGS | ABAP_BOOL | Được xem toàn bộ log |
| CAN_ADMIN | ABAP_BOOL | Quyền admin |
| MAX_ROWS | INT4 | Giới hạn dòng |
| MAX_TIMEOUT_SEC | INT4 | Giới hạn thời gian |
| ALLOW_ASYNC | ABAP_BOOL | Cho phép async |
| WLIST_PROFILE_ID | CHAR | Profile whitelist |
| MASK_PROFILE_ID | CHAR | Profile mask |
| IS_ACTIVE | ABAP_BOOL | Còn hiệu lực |
| CREATED_AT | TIMESTAMPL | Ngày tạo |
| UPDATED_AT | TIMESTAMPL | Ngày cập nhật |

## 9.2. Bảng ZSQLWB_WLIST

Mục đích: lưu danh sách bảng/view/CDS được phép truy vấn.

Gợi ý field:

| Field | Kiểu gợi ý | Ý nghĩa |
|---|---|---|
| CLIENT | MANDT | Client SAP |
| WLIST_PROFILE_ID | CHAR | Profile whitelist |
| OBJ_NAME | CHAR30 | Tên bảng/view/CDS |
| OBJ_TYPE | CHAR10 | TABLE, VIEW, CDS |
| IS_ACTIVE | ABAP_BOOL | Còn cho phép hay không |
| DESCRIPTION | STRING/SSTRING | Mô tả |
| CREATED_AT | TIMESTAMPL | Ngày tạo |
| UPDATED_AT | TIMESTAMPL | Ngày cập nhật |

## 9.3. Bảng ZSQLWB_MASK

Mục đích: lưu chính sách che dữ liệu nhạy cảm theo cột.

Gợi ý field:

| Field | Kiểu gợi ý | Ý nghĩa |
|---|---|---|
| CLIENT | MANDT | Client SAP |
| MASK_PROFILE_ID | CHAR | Profile masking |
| OBJ_NAME | CHAR30 | Tên bảng/view/CDS |
| FIELD_NAME | CHAR30 | Tên field |
| MASK_TYPE | CHAR10 | FULL, PARTIAL, HASH, HIDE |
| IS_ACTIVE | ABAP_BOOL | Rule còn hoạt động không |
| DESCRIPTION | STRING/SSTRING | Mô tả rule |
| CREATED_AT | TIMESTAMPL | Ngày tạo |
| UPDATED_AT | TIMESTAMPL | Ngày cập nhật |

## 9.4. Bảng ZSQLWB_QUERY

Mục đích: lưu các câu query được người dùng lưu lại.

Gợi ý field:

| Field | Kiểu gợi ý | Ý nghĩa |
|---|---|---|
| CLIENT | MANDT | Client SAP |
| QUERY_ID | SYSUUID_X16 | ID query |
| OWNER | SYUNAME | Người tạo |
| QUERY_NAME | CHAR60 | Tên query |
| QUERY_TEXT | STRING | Nội dung SQL |
| PARAM_SCHEMA_JSON | STRING | Schema tham số nếu có |
| VISIBILITY | CHAR10 | PRIVATE, TEAM, PUBLIC |
| DEFAULT_MAX_ROWS | INT4 | Max rows mặc định |
| IS_ACTIVE | ABAP_BOOL | Query còn dùng không |
| DESCRIPTION | SSTRING | Mô tả |
| TAGS | CHAR120 | Tag tìm kiếm |
| CREATED_AT | TIMESTAMPL | Ngày tạo |
| UPDATED_AT | TIMESTAMPL | Ngày cập nhật |
| LAST_USED_AT | TIMESTAMPL | Lần cuối sử dụng |

## 9.5. Bảng ZSQLWB_LOG

Mục đích: lưu lịch sử thực thi query.

Gợi ý field:

| Field | Kiểu gợi ý | Ý nghĩa |
|---|---|---|
| CLIENT | MANDT | Client SAP |
| LOG_ID | SYSUUID_X16 | ID log |
| REQUEST_ID | CHAR36 | ID request từ frontend/BFF |
| USER_NAME | SYUNAME | Người chạy query |
| CREATED_AT | TIMESTAMPL | Bắt đầu chạy |
| FINISHED_AT | TIMESTAMPL | Kết thúc |
| STATUS | CHAR12 | QUEUED, RUNNING, SUCCESS, ERROR, BLOCKED, TIMEOUT |
| EXEC_MODE | CHAR8 | SYNC hoặc ASYNC |
| SQL_TEXT | STRING | SQL gốc |
| SQL_HASH | CHAR64 | Hash của SQL |
| SOURCE_OBJ | CHAR30 | Object chính được query |
| ROW_LIMIT_REQ | INT4 | Số dòng user yêu cầu |
| ROW_LIMIT_EFF | INT4 | Số dòng thực tế cho phép |
| ROW_COUNT | INT4 | Số dòng trả về |
| DURATION_MS | INT8 | Thời gian chạy |
| TIMEOUT_SEC | INT4 | Timeout áp dụng |
| TRUNCATED | ABAP_BOOL | Kết quả có bị cắt không |
| ERROR_CODE | CHAR30 | Mã lỗi |
| ERROR_TEXT | STRING | Nội dung lỗi an toàn |
| COLUMNS_JSON | STRING | Metadata cột |
| RESULT_BYTES | INT8 | Kích thước payload |

---

## 10. API nghiệp vụ đề xuất

Nếu dùng OData/API, có thể thiết kế các endpoint/action chính như sau.

## 10.1. ExecuteQuery

Mục đích: chạy một câu SQL do người dùng nhập.

Request:

```json
{
  "sqlText": "SELECT CARRID, CONNID FROM SPFLI WHERE CARRID = 'LH'",
  "maxRows": 200,
  "asyncRequested": false,
  "requestLabel": "Flight demo"
}
```

Response thành công:

```json
{
  "runId": "005056B0897E1EEFA9F40B92341A1AB2",
  "status": "SUCCESS",
  "rowCount": 12,
  "truncated": false,
  "durationMs": 184,
  "columnsJson": [],
  "rowsJson": [],
  "errorCode": "",
  "errorMessage": ""
}
```

Response bị chặn:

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
  "errorMessage": "Only approved read-only statements are allowed."
}
```

## 10.2. SavedQueries

Mục đích: quản lý query đã lưu.

Các thao tác:

```text
GET SavedQueries
POST SavedQueries
PATCH SavedQueries('{id}')
DELETE SavedQueries('{id}')
```

Chức năng:

- tạo query;
- sửa query;
- xóa hoặc deactivate query;
- tìm kiếm query;
- lọc theo owner/visibility/tag.

## 10.3. RunSavedQuery

Mục đích: chạy một query đã lưu.

Luồng:

```text
User chọn saved query
   ↓
UI gọi RunSavedQuery
   ↓
Backend lấy QUERY_TEXT
   ↓
Validate lại
   ↓
Execute
   ↓
Ghi log
```

## 10.4. QueryLogs

Mục đích: xem lịch sử chạy query.

Các bộ lọc nên có:

```text
- user_name
- status
- created_at from/to
- source_obj
- sql_hash
- duration_ms
```

## 10.5. GetCapabilities

Mục đích: frontend biết user hiện tại có quyền gì.

Ví dụ response:

```json
{
  "profileId": "BASIC",
  "canExecute": true,
  "canSave": true,
  "canViewAllLogs": false,
  "canAdmin": false,
  "maxRows": 500,
  "allowAsync": false
}
```

---

## 11. Giao diện người dùng đề xuất

## 11.1. Màn hình Query Editor

Chức năng:

- nhập SQL;
- chọn max rows;
- bấm Run;
- bấm Save Query;
- xem kết quả dạng bảng;
- xem lỗi nếu bị block/error.

Thành phần giao diện:

```text
- SQL editor textarea/code editor
- Button Run
- Button Save
- Max rows input
- Result table
- Error panel
- Execution summary
```

Execution summary có thể hiển thị:

```text
Status: SUCCESS
Rows: 12
Duration: 184ms
Truncated: No
Run ID: ...
```

## 11.2. Màn hình Saved Queries

Chức năng:

- danh sách query đã lưu;
- tìm kiếm theo tên/tag;
- lọc theo PRIVATE/TEAM/PUBLIC;
- chạy lại query;
- sửa query;
- deactivate query.

## 11.3. Màn hình Query Logs

Chức năng:

- xem lịch sử chạy query;
- lọc theo thời gian;
- lọc theo user;
- lọc theo status;
- xem chi tiết lỗi;
- xem source object;
- xem row count/duration.

## 11.4. Màn hình Admin Configuration

Chức năng nâng cao:

- quản lý role/profile;
- quản lý whitelist;
- quản lý masking rule;
- cấu hình max rows/timeout.

Màn hình này có thể không cần làm trong MVP nếu thời gian ít. Có thể nhập cấu hình trực tiếp bằng SAP table maintenance hoặc SE16N/SM30 trong giai đoạn đầu.

---

## 12. Phạm vi MVP đề xuất

Với đồ án sinh viên, MVP nên tập trung vào các chức năng cốt lõi.

## 12.1. Nên làm trong MVP

```text
1. Tạo bảng ZSQLWB_ROLE.
2. Tạo bảng ZSQLWB_WLIST.
3. Tạo bảng ZSQLWB_QUERY.
4. Tạo bảng ZSQLWB_LOG.
5. Xây class validate SQL.
6. Chỉ cho phép SELECT.
7. Chặn INSERT/UPDATE/DELETE/DROP/ALTER.
8. Chặn multi-statement và comment nguy hiểm.
9. Check object trong whitelist.
10. Check quyền execute theo role/profile.
11. Enforce max rows.
12. Execute query sync.
13. Serialize kết quả thành JSON.
14. Ghi log mỗi lần chạy.
15. API ExecuteQuery.
16. API SavedQueries cơ bản.
17. API QueryLogs cơ bản.
18. UI nhập SQL và xem kết quả.
19. UI lưu query.
20. UI xem lịch sử chạy query.
```

## 12.2. Có thể để phase 2

```text
1. Field-level masking.
2. Async/background execution.
3. Query parameters.
4. SQL formatter.
5. Export CSV/Excel.
6. Admin UI cấu hình whitelist.
7. Admin UI cấu hình mask.
8. Performance dashboard.
9. Cancel running query.
10. Shared query theo team.
11. Integration với BTP App Router/BFF.
```

## 12.3. Không nên làm trong MVP

```text
1. Cho chạy mọi loại SQL.
2. Cho UPDATE/DELETE/INSERT.
3. Cho JOIN phức tạp không kiểm soát.
4. Cho query mọi bảng SAP.
5. Cho user tự nhập tên bảng bất kỳ mà không whitelist.
6. Cho trả về không giới hạn dòng.
7. Làm parser SQL quá hoàn hảo như database engine thật.
8. Làm UI admin quá nhiều trước khi core execute ổn định.
```

---

## 13. Quy tắc validation SQL đề xuất

Validator là thành phần rất quan trọng.

Nhiệm vụ của validator:

```text
Input: SQL text từ user
Output: Cho phép chạy hoặc chặn
```

Các rule MVP:

| Rule | Chính sách |
|---|---|
| Statement type | Chỉ cho SELECT |
| Multi-statement | Chặn dấu `;` nếu dùng để nối nhiều câu |
| Comment | Chặn `--`, `/*`, `*/` |
| Forbidden keywords | Chặn INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE, EXEC, CALL |
| Source object | Phải nằm trong whitelist |
| Columns | Phải tồn tại và được phép xem |
| Row limit | Áp dụng max rows theo role |
| Timeout | Áp dụng timeout theo role |
| Sensitive tables | Chặn bảng nhạy cảm dù có người cố nhập |
| Error message | Không trả raw dump/stack trace cho user |

Ví dụ pseudo-flow:

```text
validate(sql):
    normalize sql
    if not starts with SELECT:
        block
    if contains forbidden keyword:
        block
    if contains comment pattern:
        block
    parse source object
    if source object not in whitelist:
        block
    parse columns
    if column not allowed:
        block or mask
    return canonical sql
```

---

## 14. Trạng thái thực thi

Một lần chạy query có thể có các status:

| Status | Ý nghĩa |
|---|---|
| QUEUED | Đã nhận request, đang chờ chạy |
| RUNNING | Đang chạy |
| SUCCESS | Chạy thành công |
| ERROR | Có lỗi khi chạy |
| BLOCKED | Bị chặn bởi validator/authorization |
| TIMEOUT | Vượt quá thời gian cho phép |

Ví dụ:

```text
SUCCESS: Query hợp lệ và trả kết quả.
BLOCKED: Query nguy hiểm hoặc không có quyền.
ERROR: Query lỗi cú pháp hoặc lỗi runtime.
TIMEOUT: Query chạy quá lâu.
```

---

## 15. Ví dụ nghiệp vụ minh họa

## 15.1. Case thành công

User `USER01` có profile `BASIC`.

Whitelist của `BASIC` cho phép query bảng `SPFLI`.

User nhập:

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
```

Hệ thống kiểm tra:

```text
- User có quyền execute: Có
- SQL là SELECT: Có
- Không có keyword nguy hiểm: Có
- SPFLI nằm trong whitelist: Có
- Các field được phép xem: Có
- Không vượt max rows: Có
```

Kết quả:

```text
Status: SUCCESS
Rows: 12
Duration: 184ms
```

Log:

```text
USER01 chạy query trên SPFLI, status SUCCESS, row count 12.
```

## 15.2. Case bị chặn vì DELETE

User nhập:

```sql
DELETE FROM SPFLI
```

Hệ thống kiểm tra:

```text
- Không phải SELECT.
- Là câu thay đổi dữ liệu.
```

Kết quả:

```text
Status: BLOCKED
Reason: Only SELECT statements are allowed.
```

## 15.3. Case bị chặn vì bảng nhạy cảm

User nhập:

```sql
SELECT * FROM USR02
```

Hệ thống kiểm tra:

```text
- SQL là SELECT.
- Nhưng USR02 không nằm trong whitelist.
- Đây còn là bảng nhạy cảm liên quan user/security.
```

Kết quả:

```text
Status: BLOCKED
Reason: Source object is not allowed.
```

## 15.4. Case bị giới hạn dòng

User BASIC có max rows = 500.

User nhập:

```sql
SELECT * FROM SFLIGHT
```

Nếu bảng có 20.000 dòng, hệ thống chỉ trả tối đa 500 dòng.

Kết quả:

```text
Status: SUCCESS
Rows returned: 500
Truncated: true
```

## 15.5. Case masking dữ liệu

User query bảng `ZEMPLOYEE`:

```sql
SELECT EMP_ID, FULL_NAME, SALARY, BANK_ACCOUNT
FROM ZEMPLOYEE
```

Mask rule:

```text
SALARY -> FULL mask
BANK_ACCOUNT -> PARTIAL mask
```

Kết quả:

| EMP_ID | FULL_NAME | SALARY | BANK_ACCOUNT |
|---|---|---|---|
| E001 | Nguyen Van A | ****** | ****1234 |
| E002 | Tran Thi B | ****** | ****5678 |

---

## 16. So sánh với SE16N

| Tiêu chí | SE16N | Interactive ABAP SQL Workbench Tool |
|---|---|---|
| Mục tiêu | Xem dữ liệu bảng trong SAP GUI | Truy vấn dữ liệu qua công cụ/API có kiểm soát |
| Giao diện | SAP GUI | Có thể React, UI5 hoặc external UI |
| API | Không phải trọng tâm | Có OData/API |
| Saved query | Hạn chế | Có chức năng lưu query |
| Audit riêng | Không theo nghiệp vụ riêng của dự án | Có bảng log riêng |
| Whitelist object | Phụ thuộc phân quyền chuẩn | Có whitelist riêng theo profile |
| Mask dữ liệu | Không phải chức năng chính | Có thể cấu hình mask theo cột |
| Row limit theo role | Không phải trọng tâm | Có giới hạn theo profile |
| Mở rộng frontend | Khó hơn | Dễ hơn qua API |

Kết luận: dự án này không nên được trình bày là bản sao của SE16N. Nên trình bày là một **controlled query service/workbench** phục vụ truy vấn SAP an toàn qua API và UI ngoài.

---

## 17. Ranh giới nghiệp vụ nên nói rõ trong báo cáo

Dự án nên nói rõ các giới hạn sau:

```text
1. Hệ thống chỉ hỗ trợ SELECT trong phạm vi MVP.
2. Hệ thống không cho phép thay đổi dữ liệu SAP.
3. Hệ thống chỉ cho query object được whitelist.
4. Hệ thống không thay thế hoàn toàn các công cụ chuẩn như SE16N/SE11.
5. Hệ thống phục vụ tra cứu, kiểm thử, hỗ trợ vận hành và audit.
6. Hệ thống không phải database administration tool.
7. Hệ thống không cho phép user chạy SQL tự do không kiểm soát.
```

Cách nói trong báo cáo:

> Dự án tập trung vào việc xây dựng một lớp truy vấn dữ liệu có kiểm soát trên hệ thống SAP. Người dùng chỉ có thể thực hiện các câu truy vấn đọc dữ liệu trong phạm vi được phân quyền. Mọi truy vấn đều được kiểm tra, giới hạn và ghi log nhằm đảm bảo an toàn, auditability và khả năng quản trị.

---

## 18. Kiến trúc nghiệp vụ tổng quát

```text
+------------------+
|      User        |
+------------------+
          |
          v
+------------------+
|   Frontend UI    |
| Query Editor     |
| Saved Queries    |
| Query Logs       |
+------------------+
          |
          v
+------------------+
|   OData/API      |
| ExecuteQuery     |
| SavedQueries     |
| QueryLogs        |
+------------------+
          |
          v
+------------------+
| Business Layer   |
| Auth Service     |
| Validator        |
| Executor         |
| Logger           |
| Masking Service  |
+------------------+
          |
          v
+------------------+
| SAP Data Layer   |
| Tables / Views   |
| CDS Views        |
| ZSQLWB_* Tables  |
+------------------+
```

---

## 19. Các module backend đề xuất

| Module/Class | Vai trò |
|---|---|
| `ZCL_SQLWB_AUTH` | Kiểm tra quyền user/profile |
| `ZCL_SQLWB_VALIDATOR` | Validate câu SQL |
| `ZCL_SQLWB_PARSER` | Parse SQL để lấy source object, columns, where/order |
| `ZCL_SQLWB_EXECUTOR` | Thực thi query sync |
| `ZCL_SQLWB_BGJOB` | Thực thi query async/background nếu có |
| `ZCL_SQLWB_SERIALIZER` | Chuyển kết quả sang JSON |
| `ZCL_SQLWB_LOGGER` | Ghi log vào `ZSQLWB_LOG` và Application Log |
| `ZCL_SQLWB_CONFIG` | Đọc cấu hình role, whitelist, mask |
| `ZCL_SQLWB_MASKER` | Áp dụng masking dữ liệu |

---

## 20. Các màn hình hoặc API nên demo

Để bảo vệ đồ án tốt, nên có demo rõ các case sau:

| Demo case | Mục tiêu |
|---|---|
| Chạy query hợp lệ | Chứng minh hệ thống execute được SELECT |
| Query bị chặn vì DELETE | Chứng minh hệ thống an toàn |
| Query bị chặn vì bảng ngoài whitelist | Chứng minh có kiểm soát object |
| Query bị giới hạn dòng | Chứng minh có row cap |
| Lưu query | Chứng minh có saved query nghiệp vụ |
| Chạy lại saved query | Chứng minh tính tái sử dụng |
| Xem query log | Chứng minh audit trail |
| Mask dữ liệu | Chứng minh có kiểm soát dữ liệu nhạy cảm |

Nếu thời gian ít, demo tối thiểu nên có:

```text
1. Run SELECT thành công.
2. Block DELETE.
3. Block bảng ngoài whitelist.
4. Save query.
5. View logs.
```

---

## 21. Cách giải thích ngắn gọn khi thuyết trình

Có thể trình bày như sau:

> Interactive ABAP SQL Workbench Tool là một công cụ cho phép người dùng được phân quyền truy vấn dữ liệu SAP thông qua giao diện hoặc API. Người dùng có thể nhập câu SELECT, chạy query, xem kết quả, lưu query và xem lịch sử thực thi. Tuy nhiên, mọi câu truy vấn đều phải đi qua các bước kiểm tra quyền, kiểm tra cú pháp, kiểm tra whitelist bảng/cột, giới hạn số dòng, giới hạn thời gian và ghi log audit. Nhờ vậy, hệ thống vừa hỗ trợ tra cứu dữ liệu linh hoạt, vừa đảm bảo an toàn và khả năng kiểm soát trong môi trường SAP.

Phiên bản ngắn hơn:

> Đây là một SQL Workbench có kiểm soát cho SAP, cho phép chạy SELECT trên dữ liệu được cấp quyền, có lưu query, giới hạn truy vấn, masking dữ liệu nhạy cảm và ghi log đầy đủ.

---

## 22. Kết luận

Nghiệp vụ của dự án **Interactive ABAP SQL Workbench Tool** là xây dựng một công cụ hỗ trợ truy vấn dữ liệu SAP một cách linh hoạt nhưng an toàn.

Dự án không nên được hiểu là công cụ cho phép chạy mọi câu SQL. Cách hiểu đúng là:

```text
Một nền tảng truy vấn dữ liệu SAP có kiểm soát,
trong đó người dùng chỉ được chạy SELECT trên object được phép,
với quyền hạn rõ ràng, giới hạn dòng, masking dữ liệu,
lưu query, xem lịch sử và ghi log audit đầy đủ.
```

Giá trị chính của dự án nằm ở sự kết hợp giữa:

```text
- Data query
- Authorization
- SQL validation
- Whitelist/masking
- Saved query
- Audit logging
- API integration
```

Nếu triển khai tốt các phần này, đồ án sẽ có cả giá trị nghiệp vụ lẫn giá trị kỹ thuật, phù hợp để trình bày như một công cụ hỗ trợ tra cứu, kiểm thử, vận hành và kiểm soát truy cập dữ liệu trong hệ thống SAP.
