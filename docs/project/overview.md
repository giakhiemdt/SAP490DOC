# Giới thiệu dự án Interactive ABAP SQL Workbench Tool

## 1. Tên dự án

**Interactive ABAP SQL Workbench Tool**

Tên tiếng Việt có thể hiểu là:

> **Công cụ truy vấn dữ liệu SAP bằng SQL tương tác có kiểm soát**

Đây là một công cụ hỗ trợ người dùng kỹ thuật hoặc người dùng nghiệp vụ được phân quyền thực hiện các câu truy vấn dữ liệu trong hệ thống SAP thông qua một giao diện trực quan hoặc thông qua API. Công cụ không cho phép chạy SQL tự do, mà mọi truy vấn đều phải đi qua cơ chế kiểm tra, phân quyền, giới hạn và ghi log.

---

## 2. Bối cảnh hình thành dự án

Trong hệ thống SAP, dữ liệu nghiệp vụ được lưu trữ trong rất nhiều bảng, view hoặc CDS View. Các dữ liệu này liên quan đến nhiều phân hệ khác nhau như bán hàng, mua hàng, kho, kế toán, nhân sự, sản xuất hoặc dữ liệu cấu hình hệ thống.

Trong quá trình phát triển, kiểm thử, vận hành hoặc hỗ trợ người dùng, đội ngũ kỹ thuật thường cần tra cứu dữ liệu nhanh để kiểm tra:

- Dữ liệu master data.
- Dữ liệu giao dịch.
- Dữ liệu cấu hình.
- Dữ liệu sinh ra sau khi chạy chương trình ABAP.
- Dữ liệu dùng cho kiểm thử.
- Dữ liệu mẫu trong hệ thống demo như Global Bike.

Thông thường, người dùng SAP có thể sử dụng các công cụ như **SE11**, **SE16N**, **SQVI**, **SE38** hoặc viết report ABAP riêng để xem dữ liệu. Tuy nhiên, các cách này có một số hạn chế:

- Phụ thuộc nhiều vào SAP GUI.
- Không thuận tiện nếu muốn tích hợp với giao diện web bên ngoài.
- Khó kiểm soát chi tiết người dùng được phép query bảng nào.
- Khó giới hạn số dòng dữ liệu trả về theo từng vai trò.
- Khó ghi nhận lịch sử truy vấn theo dạng audit riêng cho dự án.
- Không phù hợp nếu muốn xây dựng một công cụ truy vấn dùng qua OData/API.
- Có rủi ro bảo mật nếu cho phép người dùng chạy truy vấn quá tự do.

Vì vậy, dự án **Interactive ABAP SQL Workbench Tool** được đề xuất nhằm xây dựng một công cụ truy vấn dữ liệu SAP an toàn hơn, có kiểm soát hơn và phù hợp với mô hình tích hợp hiện đại.

---

## 3. Vấn đề cần giải quyết

Dự án tập trung giải quyết vấn đề sau:

> Làm thế nào để cho phép người dùng truy vấn dữ liệu SAP một cách linh hoạt, nhưng vẫn đảm bảo an toàn, phân quyền rõ ràng, có giới hạn và có thể kiểm tra lại lịch sử truy vấn?

Nếu chỉ xây dựng một ô nhập SQL rồi cho chạy trực tiếp trên SAP, hệ thống sẽ có nhiều rủi ro:

- Người dùng có thể truy vấn vào bảng nhạy cảm.
- Người dùng có thể cố tình hoặc vô tình chạy câu lệnh gây ảnh hưởng dữ liệu.
- Câu truy vấn không giới hạn có thể trả về quá nhiều dòng, gây nặng hệ thống.
- Không biết ai đã chạy truy vấn nào.
- Không có cơ chế chặn các câu lệnh nguy hiểm.
- Không có cơ chế che dữ liệu nhạy cảm.

Do đó, nghiệp vụ chính của dự án không phải là “chạy SQL tự do”, mà là:

> **Xây dựng một dịch vụ truy vấn SQL có kiểm soát trong SAP, chỉ cho phép các câu truy vấn đọc dữ liệu an toàn, được phân quyền và được ghi log đầy đủ.**

---

## 4. Mục tiêu của dự án

Dự án có các mục tiêu chính sau:

### 4.1. Cho phép truy vấn dữ liệu SAP linh hoạt

Người dùng có thể nhập câu lệnh SQL dạng đọc dữ liệu, chủ yếu là `SELECT`, để tra cứu dữ liệu trong các bảng, view hoặc CDS View đã được hệ thống cho phép.

Ví dụ:

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
ORDER BY CONNID
```

Hệ thống sẽ thực hiện truy vấn và trả kết quả về cho người dùng dưới dạng bảng hoặc JSON.

---

### 4.2. Kiểm soát an toàn câu truy vấn

Trước khi thực thi SQL, hệ thống phải kiểm tra câu truy vấn có hợp lệ hay không.

Các câu lệnh nguy hiểm như sau phải bị chặn:

```sql
DELETE FROM ZTABLE
```

```sql
UPDATE ZTABLE SET FIELD = 'X'
```

```sql
DROP TABLE ZTABLE
```

```sql
INSERT INTO ZTABLE VALUES (...)
```

Trong phạm vi dự án, hệ thống chỉ nên cho phép các câu lệnh đọc dữ liệu, tức là `SELECT`.

---

### 4.3. Phân quyền người dùng

Không phải người dùng nào cũng được quyền truy vấn cùng một tập dữ liệu.

Ví dụ:

| Nhóm người dùng | Quyền hạn |
|---|---|
| Query User | Chạy SELECT trên các bảng được duyệt, xem log của mình |
| Power User | Chạy query với giới hạn cao hơn, lưu query dùng chung |
| Auditor | Xem lịch sử truy vấn, phục vụ kiểm tra/audit |
| Administrator | Cấu hình whitelist, masking, role và giới hạn hệ thống |

Cơ chế phân quyền giúp dự án phù hợp hơn với môi trường SAP thực tế, nơi dữ liệu thường có tính nhạy cảm cao.

---

### 4.4. Giới hạn phạm vi truy vấn

Hệ thống cần kiểm soát:

- Bảng nào được phép truy vấn.
- Cột nào được phép hiển thị.
- Số dòng tối đa được trả về.
- Thời gian chạy tối đa.
- Có cho phép chạy background job hay không.

Ví dụ:

| Profile | Bảng được phép query | Max rows | Timeout |
|---|---|---:|---:|
| BASIC | SPFLI, SCARR, SFLIGHT | 500 | 20 giây |
| POWER | SPFLI, SCARR, SFLIGHT, ZDEMO_SALES | 5000 | 60 giây |
| ADMIN | Theo cấu hình | Theo cấu hình | Theo cấu hình |

---

### 4.5. Ghi log và audit lịch sử truy vấn

Mọi lần chạy query đều phải được ghi nhận.

Thông tin log có thể bao gồm:

- Ai chạy query.
- Chạy lúc nào.
- Câu SQL là gì.
- Query trên bảng nào.
- Trạng thái thành công, lỗi hay bị chặn.
- Số dòng trả về.
- Thời gian thực thi.
- Thông báo lỗi nếu có.

Ví dụ:

| User | Thời gian | SQL | Status | Row count | Duration |
|---|---|---|---|---:|---:|
| USER01 | 2026-05-13 09:00 | SELECT ... FROM SPFLI | SUCCESS | 120 | 184 ms |
| USER02 | 2026-05-13 09:05 | DELETE FROM ZTABLE | BLOCKED | 0 | 5 ms |

Chức năng này giúp tăng tính minh bạch và hỗ trợ kiểm tra sau này.

---

### 4.6. Lưu và tái sử dụng truy vấn

Người dùng có thể lưu lại các câu truy vấn thường dùng để chạy lại sau.

Ví dụ:

| Query name | Mục đích |
|---|---|
| Flight connections by carrier | Tra cứu chuyến bay theo hãng |
| Recent sales orders | Kiểm tra đơn hàng gần đây |
| Material stock overview | Xem tồn kho vật tư |

Saved query giúp người dùng tiết kiệm thời gian và giảm lỗi do phải nhập lại SQL nhiều lần.

---

## 5. Phạm vi của dự án

### 5.1. Phạm vi nên có trong MVP

Phiên bản MVP nên tập trung vào các chức năng cốt lõi:

1. Giao diện nhập câu SQL.
2. Chỉ cho phép chạy câu lệnh `SELECT`.
3. Chặn các câu lệnh thay đổi dữ liệu như `INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`.
4. Kiểm tra bảng có nằm trong whitelist hay không.
5. Giới hạn số dòng trả về.
6. Thực thi query và trả kết quả.
7. Ghi log mọi lần thực thi.
8. Cho phép lưu query cá nhân.
9. Cho phép xem lịch sử query của user.
10. Có API/OData để frontend gọi vào SAP.

---

### 5.2. Phạm vi mở rộng

Sau khi hoàn thành MVP, dự án có thể mở rộng thêm:

1. Mask dữ liệu nhạy cảm.
2. Phân quyền theo role/profile chi tiết hơn.
3. Chạy query dài bằng background job.
4. Polling trạng thái query async.
5. Export kết quả ra CSV hoặc Excel.
6. Query có parameter.
7. Chia sẻ saved query cho team.
8. Màn hình admin để cấu hình whitelist.
9. Màn hình audit cho người kiểm tra.
10. Thống kê query phổ biến, query lỗi, query chạy lâu.

---

## 6. Đối tượng sử dụng

### 6.1. Người dùng kỹ thuật

Bao gồm ABAP developer, SAP technical consultant hoặc người phụ trách support hệ thống.

Nhu cầu của nhóm này là:

- Kiểm tra dữ liệu nhanh.
- Debug chương trình.
- Đối chiếu dữ liệu sau khi chạy report.
- Kiểm thử logic nghiệp vụ.
- Tra cứu dữ liệu demo.

---

### 6.2. Người dùng nghiệp vụ có phân quyền

Bao gồm key user hoặc business analyst.

Nhu cầu của nhóm này là:

- Tra cứu dữ liệu theo mẫu có sẵn.
- Chạy saved query được duyệt trước.
- Xem kết quả mà không cần dùng SAP GUI phức tạp.
- Hỗ trợ kiểm tra nghiệp vụ.

---

### 6.3. Người kiểm tra/auditor

Nhu cầu của nhóm này là:

- Xem ai đã truy vấn dữ liệu nào.
- Kiểm tra các truy vấn bị chặn.
- Kiểm tra truy vấn vào dữ liệu nhạy cảm.
- Phục vụ yêu cầu kiểm toán nội bộ.

---

### 6.4. Quản trị viên hệ thống

Nhu cầu của nhóm này là:

- Cấu hình bảng nào được phép query.
- Cấu hình quyền theo role.
- Cấu hình giới hạn số dòng.
- Cấu hình cột nhạy cảm cần che.
- Theo dõi tình trạng sử dụng công cụ.

---

## 7. Kiến trúc tổng quan

Kiến trúc tổng quát của dự án có thể mô tả như sau:

```text
Frontend UI
    |
    v
Node.js BFF / App Router / Direct API Client
    |
    v
OData Service trong SAP
    |
    v
ABAP Backend Logic
    |
    +--> SQL Validator
    +--> Authorization Checker
    +--> Whitelist Checker
    +--> Query Executor
    +--> Result Serializer
    +--> Logger / Audit Service
    |
    v
SAP Database Tables / CDS Views
```

Trong đó:

- **Frontend UI**: nơi người dùng nhập SQL, chạy query, xem kết quả.
- **OData Service**: lớp API để giao tiếp với SAP backend.
- **Validator**: kiểm tra câu SQL có an toàn hay không.
- **Authorization Checker**: kiểm tra user có quyền thực hiện không.
- **Whitelist Checker**: kiểm tra bảng/cột có được phép query không.
- **Executor**: thực thi câu truy vấn đã được kiểm tra.
- **Serializer**: chuyển kết quả sang JSON để frontend hiển thị.
- **Logger**: ghi lại lịch sử thực thi.

---

## 8. Luồng xử lý nghiệp vụ chính

### 8.1. Luồng chạy query thành công

```text
1. User đăng nhập vào hệ thống.
2. User nhập câu SQL SELECT.
3. Frontend gửi request ExecuteQuery đến OData API.
4. Backend xác định user và role tương ứng.
5. Backend kiểm tra user có quyền execute hay không.
6. Backend kiểm tra câu SQL chỉ là SELECT.
7. Backend kiểm tra bảng có nằm trong whitelist hay không.
8. Backend kiểm tra cột có được phép hiển thị hay không.
9. Backend áp dụng giới hạn số dòng.
10. Backend thực thi query.
11. Backend chuyển kết quả thành JSON.
12. Backend ghi log SUCCESS.
13. Frontend hiển thị kết quả dạng bảng.
```

---

### 8.2. Luồng query bị chặn

```text
1. User nhập câu SQL nguy hiểm hoặc không được phép.
2. Frontend gửi request ExecuteQuery.
3. Backend kiểm tra câu SQL.
4. Backend phát hiện lỗi bảo mật hoặc quyền hạn.
5. Backend không thực thi query.
6. Backend ghi log BLOCKED.
7. Frontend hiển thị thông báo lỗi an toàn cho user.
```

Ví dụ câu bị chặn:

```sql
DELETE FROM ZCUSTOMER
```

Thông báo trả về:

```text
Only approved read-only statements are allowed.
```

---

### 8.3. Luồng lưu query

```text
1. User nhập câu SQL hợp lệ.
2. User chọn Save Query.
3. Hệ thống lưu tên query, nội dung query, owner và thời gian tạo.
4. User có thể mở lại query trong lần sử dụng sau.
```

---

### 8.4. Luồng xem lịch sử query

```text
1. User mở màn hình Query Logs.
2. Hệ thống kiểm tra quyền xem log.
3. Nếu là user thường, chỉ hiển thị log của chính user đó.
4. Nếu là auditor/admin, có thể xem log của nhiều user.
5. User lọc log theo thời gian, trạng thái hoặc tên bảng.
```

---

## 9. Các bảng dữ liệu đề xuất

### 9.1. Bảng `ZSQLWB_QUERY`

Dùng để lưu các truy vấn đã được người dùng lưu lại.

| Field | Ý nghĩa |
|---|---|
| QUERY_ID | ID của saved query |
| OWNER | Người tạo query |
| QUERY_NAME | Tên query |
| QUERY_TEXT | Nội dung SQL |
| VISIBILITY | Phạm vi hiển thị: PRIVATE, TEAM, PUBLIC |
| DEFAULT_MAX_ROWS | Số dòng mặc định |
| IS_ACTIVE | Query còn hiệu lực hay không |
| CREATED_AT | Thời điểm tạo |
| UPDATED_AT | Thời điểm cập nhật |
| LAST_USED_AT | Lần sử dụng gần nhất |

---

### 9.2. Bảng `ZSQLWB_LOG`

Dùng để ghi lại lịch sử thực thi query.

| Field | Ý nghĩa |
|---|---|
| LOG_ID | ID của log |
| USER_NAME | Người chạy query |
| CREATED_AT | Thời gian bắt đầu |
| FINISHED_AT | Thời gian kết thúc |
| STATUS | SUCCESS, ERROR, BLOCKED, TIMEOUT |
| SQL_TEXT | Nội dung SQL |
| SOURCE_OBJ | Bảng/view chính được query |
| ROW_COUNT | Số dòng trả về |
| DURATION_MS | Thời gian thực thi |
| ERROR_CODE | Mã lỗi nếu có |
| ERROR_TEXT | Nội dung lỗi an toàn |

---

### 9.3. Bảng `ZSQLWB_WLIST`

Dùng để cấu hình danh sách bảng/view/CDS được phép query.

| Field | Ý nghĩa |
|---|---|
| PROFILE_ID | Profile áp dụng |
| OBJ_NAME | Tên bảng/view/CDS |
| OBJ_TYPE | TABLE, VIEW, CDS |
| IS_ACTIVE | Có hiệu lực hay không |
| DESCRIPTION | Mô tả |

---

### 9.4. Bảng `ZSQLWB_ROLE`

Dùng để cấu hình quyền theo profile hoặc role.

| Field | Ý nghĩa |
|---|---|
| PROFILE_ID | Mã profile |
| PFCG_ROLE | Role SAP tương ứng |
| CAN_EXECUTE | Có được chạy query không |
| CAN_SAVE | Có được lưu query không |
| CAN_VIEW_ALL_LOGS | Có được xem toàn bộ log không |
| CAN_ADMIN | Có quyền admin không |
| MAX_ROWS | Số dòng tối đa |
| MAX_TIMEOUT_SEC | Timeout tối đa |
| ALLOW_ASYNC | Có được chạy async không |
| WLIST_PROFILE_ID | Profile whitelist |
| MASK_PROFILE_ID | Profile masking |

---

### 9.5. Bảng `ZSQLWB_MASK`

Dùng để cấu hình che dữ liệu nhạy cảm.

| Field | Ý nghĩa |
|---|---|
| MASK_PROFILE_ID | Profile masking |
| OBJ_NAME | Tên bảng/view |
| FIELD_NAME | Tên field cần mask |
| MASK_TYPE | FULL, PARTIAL, HASH, HIDE |
| IS_ACTIVE | Có hiệu lực hay không |

---

## 10. API nghiệp vụ đề xuất

### 10.1. `ExecuteQuery`

Dùng để chạy câu SQL do user nhập.

Request ví dụ:

```json
{
  "sqlText": "SELECT CARRID, CONNID FROM SPFLI WHERE CARRID = 'LH'",
  "maxRows": 200,
  "asyncRequested": false,
  "requestLabel": "Flight query demo"
}
```

Response ví dụ:

```json
{
  "runId": "005056B0897E1EEFA9F40B92341A1AB2",
  "status": "SUCCESS",
  "rowCount": 12,
  "truncated": false,
  "durationMs": 184,
  "columnsJson": [
    { "name": "CARRID", "abapType": "CHAR", "length": 3 },
    { "name": "CONNID", "abapType": "NUMC", "length": 4 }
  ],
  "rowsJson": [
    { "CARRID": "LH", "CONNID": "0400" }
  ],
  "errorCode": "",
  "errorMessage": ""
}
```

---

### 10.2. `SaveQuery`

Dùng để lưu query.

```json
{
  "queryName": "Flight connections by carrier",
  "queryText": "SELECT CARRID, CONNID FROM SPFLI WHERE CARRID = 'LH'",
  "visibility": "PRIVATE",
  "defaultMaxRows": 200
}
```

---

### 10.3. `RunSavedQuery`

Dùng để chạy lại query đã lưu.

```json
{
  "queryId": "005056B0897E1EEFA9F40B92341A1AB2"
}
```

---

### 10.4. `GetQueryLogs`

Dùng để xem lịch sử query.

Có thể lọc theo:

- User.
- Thời gian.
- Status.
- Tên bảng.
- Mã lỗi.

---

## 11. Giá trị của dự án

### 11.1. Đối với người dùng

- Tra cứu dữ liệu nhanh hơn.
- Không cần viết report ABAP cho các truy vấn đơn giản.
- Có thể dùng giao diện web dễ sử dụng.
- Có thể lưu lại query thường dùng.

---

### 11.2. Đối với đội kỹ thuật

- Giảm thời gian kiểm tra dữ liệu.
- Hỗ trợ debug và kiểm thử.
- Dễ tích hợp với frontend bên ngoài SAP.
- Có log để kiểm tra lỗi và hành vi sử dụng.

---

### 11.3. Đối với quản trị hệ thống

- Kiểm soát được bảng nào được phép truy vấn.
- Kiểm soát được người dùng nào có quyền gì.
- Giới hạn được tải lên hệ thống.
- Theo dõi được lịch sử truy vấn.

---

### 11.4. Đối với bảo mật dữ liệu

- Chặn truy vấn nguy hiểm.
- Không cho chạy lệnh thay đổi dữ liệu.
- Có whitelist object.
- Có thể mask dữ liệu nhạy cảm.
- Có audit log đầy đủ.

---

## 12. Điểm khác biệt so với công cụ SAP truyền thống

| Tiêu chí | Công cụ SAP truyền thống | Interactive ABAP SQL Workbench Tool |
|---|---|---|
| Giao diện | SAP GUI | Web UI hoặc external UI |
| Truy vấn | Theo transaction có sẵn | SQL SELECT có kiểm soát |
| API | Không phải trọng tâm | Có OData/API |
| Lưu query | Hạn chế hoặc không tập trung | Có saved query |
| Audit riêng | Không thiết kế riêng cho dự án | Có bảng log riêng |
| Whitelist | Phụ thuộc phân quyền SAP | Có cấu hình whitelist riêng |
| Mask dữ liệu | Không phải chức năng chính | Có thể cấu hình mask field |
| Giới hạn row/timeout | Không linh hoạt theo dự án | Có thể cấu hình theo role/profile |
| Tích hợp frontend | Khó hơn | Dễ hơn qua OData/API |

---

## 13. Rủi ro và hướng kiểm soát

| Rủi ro | Hướng kiểm soát |
|---|---|
| User chạy SQL nguy hiểm | Chỉ cho phép SELECT, chặn DML/DDL |
| User query bảng nhạy cảm | Whitelist bảng/view được phép query |
| User lấy quá nhiều dữ liệu | Giới hạn max rows và timeout |
| Lộ dữ liệu nhạy cảm | Mask hoặc hide field nhạy cảm |
| Không biết ai truy vấn gì | Ghi log đầy đủ vào `ZSQLWB_LOG` |
| Query làm chậm hệ thống | Timeout, row cap, async job cho query dài |
| Lỗi SQL làm lộ thông tin hệ thống | Trả error message an toàn, không lộ stack trace |

---

## 14. Kịch bản demo đề xuất

### Demo 1: Chạy query hợp lệ

Input:

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
```

Kết quả mong đợi:

- Query chạy thành công.
- Kết quả hiển thị dạng bảng.
- Log ghi status `SUCCESS`.

---

### Demo 2: Chặn câu lệnh nguy hiểm

Input:

```sql
DELETE FROM SPFLI
```

Kết quả mong đợi:

- Hệ thống không chạy query.
- Trả status `BLOCKED`.
- Ghi log lý do bị chặn.

---

### Demo 3: Chặn bảng không nằm trong whitelist

Input:

```sql
SELECT * FROM USR02
```

Kết quả mong đợi:

- Hệ thống phát hiện bảng không được phép query.
- Trả status `BLOCKED` hoặc `AUTH_DENIED`.
- Ghi log.

---

### Demo 4: Lưu và chạy lại query

Các bước:

```text
1. User nhập query hợp lệ.
2. User bấm Save Query.
3. User mở danh sách saved queries.
4. User chạy lại query đã lưu.
```

Kết quả mong đợi:

- Query được lưu vào `ZSQLWB_QUERY`.
- Có thể chạy lại thành công.
- Log ghi nhận lần chạy mới.

---

### Demo 5: Xem lịch sử query

Các bước:

```text
1. User mở màn hình Query Logs.
2. Hệ thống hiển thị các lần query gần đây.
3. User lọc theo SUCCESS/BLOCKED/ERROR.
```

Kết quả mong đợi:

- Hiển thị được log từ `ZSQLWB_LOG`.
- User thường chỉ xem log của mình.
- Auditor hoặc admin xem được nhiều user hơn.

---

## 15. Công nghệ đề xuất

### Backend SAP

- ABAP Object-Oriented Programming.
- DDIC Tables.
- CDS View hoặc CDS Abstract Entity.
- RAP Service hoặc Gateway OData.
- Authorization Check.
- Application Log.
- Dynamic SQL/ADBC có kiểm soát.

---

### API

- OData V4 nếu dùng RAP.
- OData V2 nếu dùng Gateway fallback.
- Action `ExecuteQuery` để chạy query.
- Entity `SavedQueries` để quản lý query đã lưu.
- Entity `QueryLogs` để xem log.

---

### Frontend

Có thể chọn một trong các hướng:

- React.
- SAPUI5/Fiori.
- Web app đơn giản dùng HTML/CSS/JavaScript.

Nếu muốn thiên về kỹ thuật hiện đại, có thể dùng:

```text
React UI -> Node.js BFF -> SAP OData Service -> ABAP Backend
```

---

## 16. Kết luận

**Interactive ABAP SQL Workbench Tool** là một dự án có tính ứng dụng thực tế trong môi trường SAP. Dự án không chỉ đơn giản là cho phép người dùng nhập và chạy SQL, mà quan trọng hơn là xây dựng một lớp kiểm soát an toàn xung quanh việc truy vấn dữ liệu.

Dự án kết hợp nhiều nội dung kỹ thuật quan trọng trong SAP ABAP:

- Thiết kế bảng DDIC.
- Lập trình ABAP hướng đối tượng.
- Xử lý dynamic SQL an toàn.
- Phân quyền người dùng.
- Ghi log/audit.
- Xây dựng OData API.
- Tích hợp frontend bên ngoài.

Về mặt nghiệp vụ, dự án giúp người dùng tra cứu dữ liệu SAP nhanh hơn, đồng thời giúp quản trị viên kiểm soát được quyền truy cập, phạm vi truy vấn và lịch sử sử dụng hệ thống.

Có thể tóm tắt dự án bằng một câu:

> **Interactive ABAP SQL Workbench Tool là công cụ truy vấn dữ liệu SAP qua SQL SELECT có kiểm soát, cho phép người dùng được phân quyền tra cứu dữ liệu, lưu query, xem lịch sử thực thi, đồng thời đảm bảo an toàn thông qua whitelist, giới hạn, masking và audit log.**
