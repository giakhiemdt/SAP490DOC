# Saved Queries - Flow lưu, chạy lại và chia sẻ query

## 1. Mục đích của chức năng Saved Queries

Chức năng **Saved Queries** cho phép người dùng lưu lại các câu SQL thường dùng để có thể chạy lại nhanh ở những lần sau, thay vì phải nhập thủ công nhiều lần trong màn hình Query Editor.

Trong dự án **Interactive ABAP SQL Workbench Tool**, Saved Queries không chỉ là chức năng tiện ích cho người dùng, mà còn là một phần nghiệp vụ quan trọng giúp:

- Chuẩn hóa các câu truy vấn hay dùng.
- Giảm lỗi do người dùng gõ sai SQL nhiều lần.
- Cho phép tái sử dụng query trong kiểm thử, đối soát, hỗ trợ nghiệp vụ.
- Hỗ trợ chia sẻ query cho nhóm hoặc toàn bộ người dùng được phép.
- Gắn quyền kiểm soát vào từng query đã lưu.
- Theo dõi lịch sử sử dụng query.

Nói đơn giản:

> Saved Queries là nơi người dùng lưu lại những câu SELECT an toàn, đã qua kiểm soát, để có thể chạy lại hoặc chia sẻ cho người khác theo quyền được cấp.

---

## 2. Vị trí của Saved Queries trong toàn bộ hệ thống

Saved Queries nằm giữa màn hình nhập SQL và hệ thống thực thi SQL.

Luồng tổng quát:

```text
User
  -> Query Editor
    -> nhập SQL
    -> validate SQL
    -> lưu thành Saved Query
      -> chạy lại Saved Query
        -> validate lại
        -> authorization check
        -> execute
        -> result table
        -> audit log
```

Điểm quan trọng:

> Dù query đã được lưu, hệ thống vẫn nên validate và check quyền lại mỗi lần chạy.

Lý do là vì:

- Quyền của user có thể thay đổi.
- Whitelist table có thể thay đổi.
- Masking rule có thể thay đổi.
- Query cũ có thể không còn hợp lệ.
- Admin có thể disable query.

---

## 3. Đối tượng sử dụng

### 3.1 Query User

Người dùng cơ bản.

Có thể:

- Lưu query cá nhân.
- Xem danh sách query do mình tạo.
- Chạy lại query của mình.
- Sửa query của mình.
- Xóa mềm query của mình.

Không nên được:

- Chia sẻ query public.
- Sửa query của người khác.
- Xem query private của người khác.
- Chạy query vượt quá quyền/profile hiện tại.

---

### 3.2 Power User

Người dùng nâng cao.

Có thể:

- Lưu query cá nhân.
- Tạo query dùng chung trong team.
- Chia sẻ query cho nhóm được phép.
- Sửa query do mình chia sẻ.
- Chạy query với row limit cao hơn user thường.

---

### 3.3 Auditor

Người kiểm tra lịch sử.

Có thể:

- Xem log chạy Saved Query.
- Xem ai đã chạy query nào.
- Xem query chạy thành công, lỗi hay bị chặn.

Không nhất thiết được:

- Chạy query.
- Sửa query.
- Tạo query.

---

### 3.4 Administrator

Người quản trị.

Có thể:

- Xem toàn bộ query.
- Disable query không an toàn.
- Chuyển query về trạng thái inactive.
- Xóa mềm query.
- Kiểm tra owner và visibility.
- Quản lý quyền chia sẻ query.

---

## 4. Các trạng thái visibility của Saved Query

Một Saved Query nên có trường `VISIBILITY` để xác định phạm vi hiển thị.

| Visibility | Ý nghĩa | Ai thấy được |
|---|---|---|
| `PRIVATE` | Query cá nhân | Chỉ owner và admin |
| `TEAM` | Query chia sẻ trong nhóm/profile | Người cùng team/profile được phép |
| `PUBLIC` | Query công khai trong phạm vi tool | Mọi user có quyền truy cập Saved Queries |

---

## 5. Các trạng thái hoạt động của Saved Query

Một query đã lưu nên có field `IS_ACTIVE`.

| IS_ACTIVE | Ý nghĩa |
|---|---|
| `X` | Query đang hoạt động, có thể chạy |
| Trống | Query đã bị disable hoặc xóa mềm |

Ngoài ra có thể mở rộng thêm field `STATUS`:

| Status | Ý nghĩa |
|---|---|
| `ACTIVE` | Đang sử dụng bình thường |
| `INACTIVE` | Tạm ngưng |
| `BLOCKED` | Bị admin hoặc hệ thống chặn |
| `DELETED` | Đã xóa mềm |

Với MVP, chỉ cần `IS_ACTIVE` là đủ.

---

## 6. Bảng dữ liệu đề xuất: `ZSQLWB_QUERY`

### 6.1 Mục đích

Bảng `ZSQLWB_QUERY` dùng để lưu các câu query mà người dùng đã lưu trong hệ thống.

---

### 6.2 Field đề xuất

| Field | Kiểu gợi ý | Ý nghĩa |
|---|---|---|
| `MANDT` | `MANDT` | Client SAP |
| `QUERY_ID` | `SYSUUID_X16` | ID duy nhất của saved query |
| `OWNER` | `SYUNAME` | User tạo query |
| `QUERY_NAME` | `CHAR60` | Tên query hiển thị trên UI |
| `QUERY_TEXT` | `STRING` hoặc text field | Nội dung SQL |
| `DESCRIPTION` | `SSTRING` hoặc text | Mô tả query |
| `VISIBILITY` | `CHAR10` | `PRIVATE`, `TEAM`, `PUBLIC` |
| `PROFILE_ID` | `CHAR30` | Profile áp dụng cho query, nếu cần |
| `DEFAULT_MAX_ROWS` | `INT4` | Số dòng mặc định khi chạy query |
| `TAGS` | `CHAR120` | Tag để tìm kiếm/phân loại |
| `IS_ACTIVE` | `ABAP_BOOL` | Query còn hoạt động hay không |
| `CREATED_AT` | `TIMESTAMPL` | Thời điểm tạo |
| `CREATED_BY` | `SYUNAME` | Người tạo |
| `UPDATED_AT` | `TIMESTAMPL` | Thời điểm cập nhật cuối |
| `UPDATED_BY` | `SYUNAME` | Người cập nhật cuối |
| `LAST_USED_AT` | `TIMESTAMPL` | Lần chạy gần nhất |
| `LAST_USED_BY` | `SYUNAME` | Người chạy gần nhất |
| `RUN_COUNT` | `INT4` | Số lần đã chạy |

---

### 6.3 Key đề xuất

```text
MANDT
QUERY_ID
```

Không nên dùng `QUERY_NAME` làm key vì:

- Tên query có thể đổi.
- Hai user khác nhau có thể đặt cùng tên.
- Query name là dữ liệu hiển thị, không nên là định danh kỹ thuật chính.

---

### 6.4 Index đề xuất

| Index | Field | Mục đích |
|---|---|---|
| `Z1` | `OWNER`, `IS_ACTIVE` | Lấy danh sách query cá nhân |
| `Z2` | `VISIBILITY`, `IS_ACTIVE` | Lấy query shared/public |
| `Z3` | `LAST_USED_AT` | Sắp xếp query dùng gần đây |
| `Z4` | `QUERY_NAME` | Tìm kiếm theo tên |

---

## 7. Flow lưu query

### 7.1 Trường hợp lưu query mới

Người dùng nhập SQL trong Query Editor.

Ví dụ:

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
ORDER BY CONNID
```

Sau đó bấm nút:

```text
Save Query
```

Hệ thống mở dialog:

```text
Save Query
--------------------------------
Query Name: Flight connections by carrier
Description: Query danh sách chuyến bay theo hãng bay
Visibility: Private
Default Max Rows: 200
Tags: flight, demo, spfli

[Cancel] [Save]
```

---

### 7.2 Luồng xử lý backend

```text
1. User bấm Save Query.
2. UI gửi queryText, queryName, description, visibility, defaultMaxRows, tags.
3. Backend kiểm tra user có quyền CAN_SAVE không.
4. Backend validate SQL cơ bản.
5. Backend kiểm tra câu SQL có phải SELECT không.
6. Backend kiểm tra query name có rỗng không.
7. Backend tạo QUERY_ID.
8. Backend insert vào ZSQLWB_QUERY.
9. Backend trả về savedQueryId.
10. UI hiển thị thông báo lưu thành công.
```

---

### 7.3 Có nên validate SQL khi lưu không?

Có.

Nhưng có hai mức:

#### Mức MVP

Khi lưu, chỉ validate cơ bản:

- Không rỗng.
- Bắt đầu bằng `SELECT`.
- Không chứa `DELETE`, `UPDATE`, `INSERT`, `DROP`, `ALTER`.
- Không chứa multi-statement.
- Không chứa comment nguy hiểm.

Khi chạy, validate đầy đủ.

#### Mức nâng cao

Khi lưu, validate đầy đủ như lúc chạy:

- Check whitelist object.
- Check column permission.
- Check masking policy.
- Check row limit.
- Check source object tồn tại.

Khuyến nghị cho đồ án:

> Khi lưu thì validate cơ bản, khi chạy thì validate đầy đủ.

Vì query được lưu hôm nay có thể hợp lệ, nhưng vài ngày sau admin đổi whitelist thì query đó không còn được phép chạy nữa.

---

### 7.4 Response khi lưu thành công

Ví dụ:

```json
{
  "queryId": "005056B0897E1EEFA9F40B92341A1AB2",
  "status": "SAVED",
  "message": "Query saved successfully."
}
```

---

### 7.5 Response khi lưu thất bại

Ví dụ query name bị rỗng:

```json
{
  "status": "ERROR",
  "errorCode": "QUERY_NAME_REQUIRED",
  "errorMessage": "Query name is required."
}
```

Ví dụ user không có quyền lưu:

```json
{
  "status": "ERROR",
  "errorCode": "SAVE_PERMISSION_DENIED",
  "errorMessage": "You are not allowed to save queries."
}
```

---

## 8. Flow chạy lại Saved Query

### 8.1 Từ danh sách Saved Queries

Người dùng vào màn hình Saved Queries.

Danh sách hiển thị:

| Query Name | Owner | Visibility | Last Used | Actions |
|---|---|---|---|---|
| Flight connections by carrier | USER01 | Private | 2026-05-13 | Run / Edit / Delete |
| Sales orders check | USER02 | Team | 2026-05-12 | Run / View |

User bấm:

```text
Run
```

---

### 8.2 Luồng xử lý backend

```text
1. User bấm Run Saved Query.
2. UI gửi queryId và runtime options nếu có.
3. Backend đọc ZSQLWB_QUERY theo queryId.
4. Backend kiểm tra query có active không.
5. Backend kiểm tra user có quyền nhìn thấy query không.
6. Backend kiểm tra user có quyền execute không.
7. Backend lấy queryText.
8. Backend validate SQL đầy đủ.
9. Backend check whitelist, column, masking, max rows.
10. Backend execute query.
11. Backend ghi log vào ZSQLWB_LOG.
12. Backend update LAST_USED_AT, LAST_USED_BY, RUN_COUNT.
13. Backend trả result về UI.
```

---

### 8.3 Vì sao phải validate lại khi chạy?

Vì Saved Query không phải “vé miễn kiểm tra”.

Ví dụ:

- Query được lưu lúc bảng `ZSALES_DEMO` còn nằm trong whitelist.
- Sau đó admin xóa `ZSALES_DEMO` khỏi whitelist.
- Nếu user chạy lại query, hệ thống phải chặn.

Ví dụ khác:

- User A tạo query `TEAM`.
- User B chạy lại query đó.
- User B không có quyền xem bảng trong query.
- Hệ thống phải chặn User B.

Vì vậy nguyên tắc là:

> Query được lưu chỉ là bản ghi nhớ câu SQL. Quyền chạy vẫn phụ thuộc vào user hiện tại và policy hiện tại.

---

### 8.4 Response khi chạy thành công

```json
{
  "runId": "005056B0897E1EEFA9F40B92341A1AB3",
  "queryId": "005056B0897E1EEFA9F40B92341A1AB2",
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
  ]
}
```

---

### 8.5 Response khi query bị chặn

```json
{
  "runId": "005056B0897E1EEFA9F40B92341A1AB4",
  "queryId": "005056B0897E1EEFA9F40B92341A1AB2",
  "status": "BLOCKED",
  "errorCode": "SOURCE_NOT_ALLOWED",
  "errorMessage": "The source object is not allowed for your profile."
}
```

---

## 9. Flow sửa Saved Query

### 9.1 Ai được sửa?

| Người dùng | Có được sửa không? |
|---|---|
| Owner | Có |
| Admin | Có |
| User khác | Không |
| Auditor | Không |

Power User có thể sửa query của mình, kể cả query đã share team/public.

User thường chỉ sửa query private của mình.

---

### 9.2 Các field được sửa

Có thể cho sửa:

- `QUERY_NAME`
- `QUERY_TEXT`
- `DESCRIPTION`
- `VISIBILITY`
- `DEFAULT_MAX_ROWS`
- `TAGS`
- `IS_ACTIVE`

Không nên cho sửa:

- `QUERY_ID`
- `OWNER`
- `CREATED_AT`
- `CREATED_BY`
- `RUN_COUNT`

---

### 9.3 Luồng xử lý

```text
1. User mở Saved Query.
2. User bấm Edit.
3. UI load dữ liệu query lên form.
4. User chỉnh SQL/name/visibility/tags.
5. User bấm Save Changes.
6. Backend kiểm tra quyền edit.
7. Backend validate dữ liệu.
8. Backend update ZSQLWB_QUERY.
9. Backend cập nhật UPDATED_AT, UPDATED_BY.
10. UI hiển thị thông báo cập nhật thành công.
```

---

### 9.4 Có nên lưu version không?

MVP: không cần.

Nâng cao: có thể thêm bảng:

```text
ZSQLWB_QUERY_VER
```

Để lưu lịch sử thay đổi query.

Field gợi ý:

```text
QUERY_ID
VERSION_NO
QUERY_TEXT
CHANGED_BY
CHANGED_AT
CHANGE_NOTE
```

Chức năng version giúp:

- Biết ai đã sửa query.
- Khôi phục query cũ.
- Audit thay đổi query public/team.

---

## 10. Flow xóa Saved Query

### 10.1 Nên xóa cứng hay xóa mềm?

Nên dùng xóa mềm.

Tức là không delete record vật lý ngay, mà update:

```text
IS_ACTIVE = space
```

Hoặc nếu có `STATUS`:

```text
STATUS = 'DELETED'
```

Lý do:

- Còn giữ được lịch sử.
- Log cũ vẫn tham chiếu được queryId.
- Admin có thể audit.
- Có thể khôi phục nếu cần.

---

### 10.2 Luồng xử lý

```text
1. User bấm Delete trên một saved query.
2. UI hiển thị confirm dialog.
3. User xác nhận.
4. Backend kiểm tra quyền delete.
5. Backend update IS_ACTIVE = space.
6. Backend cập nhật UPDATED_AT, UPDATED_BY.
7. UI remove query khỏi danh sách active.
```

---

### 10.3 Confirm dialog gợi ý

```text
Delete saved query?

Query: Flight connections by carrier

This query will be removed from your active saved queries.
Execution logs will still be kept for audit purposes.

[Cancel] [Delete]
```

---

## 11. Flow chia sẻ query

### 11.1 Các kiểu chia sẻ

Có 3 mức chia sẻ cơ bản:

```text
PRIVATE -> chỉ mình tôi
TEAM    -> nhóm/profile của tôi
PUBLIC  -> mọi user có quyền truy cập tool
```

---

### 11.2 Private Query

Đây là mặc định.

Chỉ owner thấy và chạy được.

Ví dụ:

```text
Visibility = PRIVATE
Owner = USER01
```

User thấy:

```text
USER01: thấy
USER02: không thấy
ADMIN: thấy
```

---

### 11.3 Team Query

Query được chia sẻ trong một nhóm/profile.

Ví dụ:

```text
Visibility = TEAM
Profile = SALES_SUPPORT
```

Những user thuộc profile `SALES_SUPPORT` có thể thấy query này.

Nhưng khi chạy, vẫn phải check quyền riêng của từng user.

---

### 11.4 Public Query

Query hiển thị cho mọi người dùng trong tool.

Nhưng `PUBLIC` không có nghĩa là ai cũng chạy được thành công.

Ví dụ:

- Query public dùng bảng `ZSALES_ORDER`.
- User A có quyền query bảng này -> chạy thành công.
- User B không có quyền query bảng này -> thấy query nhưng chạy bị blocked.

Có thể chọn một trong hai chính sách:

#### Chính sách A: Public nhưng vẫn hiển thị cho mọi người

Ưu điểm:

- Dễ khám phá query.
- User biết có query đó.

Nhược điểm:

- User có thể bấm chạy rồi bị blocked.

#### Chính sách B: Public nhưng chỉ hiển thị nếu user có quyền chạy

Ưu điểm:

- Giao diện sạch hơn.
- Ít lỗi blocked do quyền.

Nhược điểm:

- Logic filter phức tạp hơn.

Khuyến nghị cho MVP:

> Public query chỉ nên hiển thị cho user có quyền nhìn thấy Saved Queries. Khi chạy thì vẫn check quyền đầy đủ.

---

### 11.5 Ai được chia sẻ query?

| Role | Private | Team | Public |
|---|---:|---:|---:|
| Query User | Có | Không hoặc tùy cấu hình | Không |
| Power User | Có | Có | Có thể |
| Admin | Có | Có | Có |
| Auditor | Không | Không | Không |

---

### 11.6 Luồng chia sẻ query

```text
1. User mở query của mình.
2. User bấm Edit hoặc Share.
3. UI hiển thị visibility options.
4. User chọn Team hoặc Public.
5. Backend kiểm tra quyền chia sẻ.
6. Backend update VISIBILITY.
7. Nếu là TEAM, backend gán PROFILE_ID hoặc TEAM_ID.
8. UI hiển thị trạng thái chia sẻ mới.
```

---

## 12. Màn hình Saved Queries

### 12.1 Layout tổng quan

```text
+-------------------------------------------------------------+
| Saved Queries                                                |
| Search query...        Visibility [All v]  Sort [Recent v]   |
+-------------------------------------------------------------+
| Query Name                    Owner     Visibility  Actions  |
| Flight connections by carrier USER01    Private     Run Edit |
| Sales order check             USER02    Team        Run View |
| Customer overview             ADMIN     Public      Run View |
+-------------------------------------------------------------+
```

---

### 12.2 Bộ lọc nên có

| Filter | Ý nghĩa |
|---|---|
| Search | Tìm theo tên, tag, mô tả |
| Owner | My queries / Shared with me / All nếu admin |
| Visibility | Private / Team / Public |
| Status | Active / Inactive |
| Last Used | Sắp xếp theo lần dùng gần nhất |
| Created Date | Sắp xếp theo ngày tạo |

---

### 12.3 Action trên từng query

| Action | Ý nghĩa |
|---|---|
| Run | Chạy query |
| Open in Editor | Mở query trong Query Editor |
| Edit | Sửa query nếu có quyền |
| Duplicate | Tạo bản copy thành query riêng |
| Share | Đổi visibility nếu có quyền |
| Delete | Xóa mềm nếu có quyền |
| View Logs | Xem lịch sử chạy query này |

---

## 13. Mở Saved Query trong Query Editor

Khi user chọn:

```text
Open in Editor
```

Hệ thống đưa user về màn hình Query Editor với nội dung SQL đã được load sẵn.

Ví dụ:

```text
Query Editor
---------------------------------------------------
Saved Query: Flight connections by carrier
Visibility: Private
Last used: 2026-05-13 09:00

[SQL editor]
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
ORDER BY CONNID

[Run] [Save Changes] [Save As New]
```

Nên có 2 nút khác nhau:

| Button | Ý nghĩa |
|---|---|
| `Save Changes` | Cập nhật query hiện tại |
| `Save As New` | Tạo query mới từ nội dung hiện tại |

---

## 14. Duplicate Saved Query

Chức năng duplicate giúp user lấy query shared/public rồi tạo bản riêng.

Ví dụ:

User thấy query public:

```text
Customer overview - created by ADMIN
```

User bấm:

```text
Duplicate
```

Hệ thống tạo query mới:

```text
Query Name: Customer overview - Copy
Owner: current user
Visibility: PRIVATE
```

Luồng:

```text
1. User bấm Duplicate.
2. Backend đọc query gốc.
3. Backend kiểm tra user có quyền xem query gốc không.
4. Backend tạo QUERY_ID mới.
5. Backend set OWNER = current user.
6. Backend set VISIBILITY = PRIVATE.
7. Backend insert bản ghi mới.
8. UI mở bản copy trong Query Editor.
```

---

## 15. Ghi log khi chạy Saved Query

Khi chạy saved query, `ZSQLWB_LOG` nên lưu thêm `QUERY_ID`.

Field bổ sung cho log:

| Field | Ý nghĩa |
|---|---|
| `QUERY_ID` | Query đã lưu được dùng để chạy |
| `QUERY_NAME` | Tên query tại thời điểm chạy, optional |
| `RUN_SOURCE` | `ADHOC` hoặc `SAVED_QUERY` |

Ví dụ:

| LOG_ID | RUN_SOURCE | QUERY_ID | USER_NAME | STATUS |
|---|---|---|---|---|
| L001 | ADHOC |  | USER01 | SUCCESS |
| L002 | SAVED_QUERY | Q001 | USER01 | SUCCESS |
| L003 | SAVED_QUERY | Q002 | USER02 | BLOCKED |

---

## 16. Error state cho Saved Queries

### 16.1 Query không tồn tại

```json
{
  "status": "ERROR",
  "errorCode": "QUERY_NOT_FOUND",
  "errorMessage": "Saved query was not found."
}
```

UI hiển thị:

```text
Saved query not found.
It may have been deleted or you no longer have access to it.
```

---

### 16.2 Query inactive

```json
{
  "status": "ERROR",
  "errorCode": "QUERY_INACTIVE",
  "errorMessage": "This saved query is no longer active."
}
```

UI hiển thị:

```text
This saved query has been disabled.
Please contact an administrator if you think this is incorrect.
```

---

### 16.3 User không có quyền xem query

```json
{
  "status": "ERROR",
  "errorCode": "QUERY_ACCESS_DENIED",
  "errorMessage": "You are not allowed to access this saved query."
}
```

---

### 16.4 User không có quyền chạy query

```json
{
  "status": "BLOCKED",
  "errorCode": "EXECUTE_PERMISSION_DENIED",
  "errorMessage": "You are not allowed to execute this query."
}
```

---

### 16.5 Query từng hợp lệ nhưng hiện tại bị chặn

```json
{
  "status": "BLOCKED",
  "errorCode": "SOURCE_NOT_ALLOWED",
  "errorMessage": "The source object is no longer allowed for your profile."
}
```

UI nên hiển thị rõ:

```text
This saved query can no longer be executed because one or more source objects are not allowed for your current profile.
```

---

## 17. API đề xuất

### 17.1 Entity: `SavedQueries`

Nếu dùng OData/RAP, có thể expose entity:

```text
SavedQueries
```

Các operation chính:

| Operation | Mục đích |
|---|---|
| `GET /SavedQueries` | Lấy danh sách saved query |
| `GET /SavedQueries('{id}')` | Lấy chi tiết một query |
| `POST /SavedQueries` | Tạo saved query |
| `PATCH /SavedQueries('{id}')` | Cập nhật query |
| `DELETE /SavedQueries('{id}')` | Xóa mềm hoặc disable query |
| `RunSavedQuery` | Action chạy saved query |
| `DuplicateSavedQuery` | Action nhân bản query |

---

### 17.2 Request tạo query

```json
{
  "queryName": "Flight connections by carrier",
  "queryText": "SELECT CARRID, CONNID FROM SPFLI WHERE CARRID = 'LH'",
  "description": "Demo query for flight connections.",
  "visibility": "PRIVATE",
  "defaultMaxRows": 200,
  "tags": "flight,demo,spfli"
}
```

---

### 17.3 Request chạy saved query

```json
{
  "queryId": "005056B0897E1EEFA9F40B92341A1AB2",
  "maxRows": 200,
  "asyncRequested": false
}
```

---

### 17.4 Request duplicate query

```json
{
  "sourceQueryId": "005056B0897E1EEFA9F40B92341A1AB2",
  "newQueryName": "Flight connections by carrier - Copy"
}
```

---

## 18. Authorization rules cho Saved Queries

### 18.1 Rule xem danh sách query

User được thấy query nếu thỏa một trong các điều kiện:

```text
query.owner = current_user
OR query.visibility = PUBLIC
OR query.visibility = TEAM and current_user thuộc team/profile tương ứng
OR current_user là admin
```

---

### 18.2 Rule sửa query

User được sửa query nếu:

```text
query.owner = current_user
OR current_user là admin
```

Có thể thêm rule:

```text
Power User được sửa query team do mình tạo.
```

---

### 18.3 Rule xóa query

User được xóa mềm query nếu:

```text
query.owner = current_user
OR current_user là admin
```

---

### 18.4 Rule chia sẻ query

User được đổi visibility nếu:

```text
query.owner = current_user
AND user có capability CAN_SHARE_QUERY
```

Hoặc:

```text
current_user là admin
```

---

### 18.5 Rule chạy query

User được chạy query nếu:

```text
user có quyền access query
AND query is active
AND user có capability CAN_EXECUTE
AND queryText vượt qua SQL validation
AND source object nằm trong whitelist của user hiện tại
AND column được phép xem hoặc được mask
AND row limit không vượt policy
```

---

## 19. Pseudocode xử lý Run Saved Query

```abap
METHOD run_saved_query.

  DATA(ls_query) = zcl_sqlwb_query_repo=>get_by_id( iv_query_id ).

  IF ls_query IS INITIAL.
    RAISE EXCEPTION TYPE zcx_sqlwb_query
      EXPORTING textid = zcx_sqlwb_query=>not_found.
  ENDIF.

  IF ls_query-is_active <> abap_true.
    RAISE EXCEPTION TYPE zcx_sqlwb_query
      EXPORTING textid = zcx_sqlwb_query=>inactive.
  ENDIF.

  zcl_sqlwb_query_auth=>assert_can_access(
    iv_user  = sy-uname
    is_query = ls_query ).

  zcl_sqlwb_auth=>assert_execute_authorized(
    iv_user = sy-uname ).

  zcl_sqlwb_validator=>validate_and_canonicalize(
    EXPORTING
      iv_sql        = ls_query-query_text
      iv_profile_id = zcl_sqlwb_context=>get_profile_id( sy-uname )
    IMPORTING
      ev_sql        = DATA(lv_canonical_sql)
      es_plan       = DATA(ls_plan) ).

  DATA(ls_result) = zcl_sqlwb_executor=>execute(
    iv_sql      = lv_canonical_sql
    is_plan     = ls_plan
    iv_query_id = iv_query_id ).

  zcl_sqlwb_query_repo=>update_usage(
    iv_query_id = iv_query_id
    iv_user     = sy-uname ).

  RETURN ls_result.

ENDMETHOD.
```

---

## 20. MVP scope cho Saved Queries

Với đồ án sinh viên, MVP nên gồm:

```text
1. Lưu query cá nhân.
2. Xem danh sách query cá nhân.
3. Mở query trong editor.
4. Chạy lại saved query.
5. Sửa query của mình.
6. Xóa mềm query của mình.
7. Ghi QUERY_ID vào execution log.
8. Validate lại query mỗi lần chạy.
```

Nên làm thêm nếu còn thời gian:

```text
1. Visibility TEAM/PUBLIC.
2. Duplicate query.
3. Tag/search/filter.
4. View logs theo query.
5. Admin disable query.
```

Chưa cần làm trong MVP:

```text
1. Version history.
2. Approval workflow.
3. Query scheduling.
4. Query template parameter phức tạp.
5. Folder/category nâng cao.
```

---

## 21. Demo case đề xuất

### Case 1: Lưu query cá nhân

```text
Input:
SELECT CARRID, CONNID FROM SPFLI WHERE CARRID = 'LH'

Action:
Save as "LH Flight Connections"

Expected:
Query được lưu vào ZSQLWB_QUERY với VISIBILITY = PRIVATE.
```

---

### Case 2: Chạy lại query đã lưu

```text
Action:
User mở Saved Queries và bấm Run.

Expected:
Query chạy thành công, result table hiển thị dữ liệu, ZSQLWB_LOG có QUERY_ID.
```

---

### Case 3: Sửa query

```text
Action:
User sửa query từ CARRID = 'LH' thành CARRID = 'AA'.

Expected:
ZSQLWB_QUERY được cập nhật UPDATED_AT, UPDATED_BY.
```

---

### Case 4: Xóa mềm query

```text
Action:
User bấm Delete.

Expected:
IS_ACTIVE = space, query không còn hiển thị trong danh sách active.
```

---

### Case 5: Query cũ bị chặn do whitelist thay đổi

```text
Setup:
Query từng dùng bảng ZSALES_DEMO.
Admin bỏ ZSALES_DEMO khỏi whitelist.

Action:
User chạy lại saved query.

Expected:
Status = BLOCKED, errorCode = SOURCE_NOT_ALLOWED.
```

---

### Case 6: Chia sẻ query team

```text
Action:
Power User đổi visibility từ PRIVATE sang TEAM.

Expected:
User cùng team thấy query trong danh sách Shared Queries.
```

---

## 22. Tiêu chí hoàn thành chức năng

Chức năng Saved Queries được xem là hoàn thành khi:

```text
1. User có thể lưu SQL thành saved query.
2. User có thể xem danh sách query của mình.
3. User có thể mở saved query trong Query Editor.
4. User có thể chạy lại saved query.
5. Query vẫn bị validate lại khi chạy.
6. User không xem/sửa/xóa được query private của người khác.
7. User có thể sửa query của mình.
8. User có thể xóa mềm query của mình.
9. Mỗi lần chạy saved query đều ghi log kèm QUERY_ID.
10. UI hiển thị error rõ ràng khi query inactive, blocked hoặc access denied.
```

---

## 23. Tóm tắt nghiệp vụ Saved Queries

Saved Queries là chức năng cho phép người dùng lưu lại các câu SQL thường dùng để chạy lại nhanh, quản lý query cá nhân và chia sẻ query theo quyền.

Tuy nhiên, trong dự án Interactive ABAP SQL Workbench Tool, Saved Queries không được xem là truy vấn đã “được miễn kiểm tra”. Mỗi lần chạy lại, hệ thống vẫn phải kiểm tra quyền, validate SQL, kiểm tra whitelist, áp dụng row limit, masking và ghi log audit.

Bản chất của chức năng này là:

> Lưu lại câu truy vấn để tái sử dụng, nhưng việc thực thi vẫn luôn nằm dưới cơ chế kiểm soát bảo mật hiện tại của hệ thống.

