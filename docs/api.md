# API Documentation

## Quy ước chung

| Mục | Giá trị |
| --- | --- |
| Base URL | OData Web API trong SAP hoặc BFF/App Router phía trước SAP |
| Auth | User-aware auth/SSO là mục tiêu; technical user chỉ dùng cho PoC |
| Response format | JSON |
| Nguyên tắc result | Dùng envelope ổn định vì cột kết quả query thay đổi động |

## Endpoints

### POST ExecuteQuery

Chạy câu SQL đã được validate và phân quyền.

#### Request

```json
{
  "sqlText": "SELECT CARRID, CONNID FROM SPFLI WHERE CARRID = 'LH'",
  "maxRows": 200,
  "asyncRequested": false,
  "requestLabel": "Flight query demo"
}
```

#### Response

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

### SavedQueries

| Operation | Mục đích |
| --- | --- |
| `GET /SavedQueries` | Lấy danh sách query user được phép xem. |
| `POST /SavedQueries` | Lưu query mới. |
| `PATCH /SavedQueries('{id}')` | Cập nhật tên, mô tả, SQL, visibility hoặc max rows. |
| `DELETE /SavedQueries('{id}')` | Deactivate hoặc xóa mềm query. |

### POST RunSavedQuery

Chạy lại một saved query theo `queryId`, vẫn phải đi qua validation, authorization, whitelist và row limit.

### GET QueryLogs

Trả lịch sử chạy query. User thường chỉ xem log của mình; Auditor/Admin có thể xem nhiều user theo quyền.

### GET GetCapabilities

Trả capability hiện tại của user, ví dụ `maxRows`, `allowAsync`, `canSave`, `canViewAllLogs`, profile và danh sách policy liên quan.

Chi tiết contract và RAP/Gateway fallback nằm tại [Kế hoạch triển khai kỹ thuật](./technical/implementation-plan).
