# Database

## Bảng dữ liệu chính

| Bảng | Mục đích |
| --- | --- |
| `ZSQLWB_QUERY` | Lưu saved query của người dùng. |
| `ZSQLWB_LOG` | Ghi audit log cho mọi lần execute. |
| `ZSQLWB_WLIST` | Cấu hình object được phép query theo profile. |
| `ZSQLWB_ROLE` | Cấu hình role/profile, giới hạn dòng, timeout và capability. |
| `ZSQLWB_MASK` | Cấu hình field nhạy cảm cần mask hoặc hide. |
| `ZSQLWB_RES` | Optional, lưu kết quả async hoặc payload cần giữ lại. |

## ZSQLWB_QUERY

| Field | Ý nghĩa |
| --- | --- |
| `QUERY_ID` | ID duy nhất của saved query. |
| `OWNER` | Người tạo query. |
| `QUERY_NAME` | Tên query. |
| `QUERY_TEXT` | Nội dung SQL. |
| `VISIBILITY` | `PRIVATE`, `TEAM`, `PUBLIC`. |
| `DEFAULT_MAX_ROWS` | Số dòng mặc định. |
| `IS_ACTIVE` | Query còn hiệu lực hay không. |
| `CREATED_AT`, `UPDATED_AT`, `LAST_USED_AT` | Mốc thời gian quản lý vòng đời query. |

## ZSQLWB_LOG

| Field | Ý nghĩa |
| --- | --- |
| `LOG_ID` | ID log. |
| `REQUEST_ID` | Correlation ID từ UI/BFF. |
| `USER_NAME` | Người chạy query. |
| `STATUS` | `QUEUED`, `RUNNING`, `SUCCESS`, `ERROR`, `BLOCKED`, `TIMEOUT`. |
| `SQL_TEXT`, `SQL_HASH` | Câu SQL và hash phục vụ audit/phân tích. |
| `SOURCE_OBJ` | Bảng/view/CDS chính được query. |
| `ROW_LIMIT_REQ`, `ROW_LIMIT_EFF`, `ROW_COUNT` | Thông tin giới hạn và số dòng trả về. |
| `DURATION_MS`, `TIMEOUT_SEC` | Thông tin hiệu năng. |
| `ERROR_CODE`, `ERROR_TEXT` | Lỗi đã được chuẩn hóa và làm an toàn. |

## Cấu hình quyền và bảo mật

| Bảng | Field quan trọng |
| --- | --- |
| `ZSQLWB_ROLE` | `PROFILE_ID`, `PFCG_ROLE`, `CAN_EXECUTE`, `CAN_SAVE`, `CAN_VIEW_ALL_LOGS`, `MAX_ROWS`, `MAX_TIMEOUT_SEC`, `ALLOW_ASYNC`. |
| `ZSQLWB_WLIST` | `PROFILE_ID`, `OBJ_NAME`, `OBJ_TYPE`, `IS_ACTIVE`. |
| `ZSQLWB_MASK` | `MASK_PROFILE_ID`, `OBJ_NAME`, `FIELD_NAME`, `MASK_TYPE`, `IS_ACTIVE`. |

Chi tiết schema đầy đủ nằm tại [Kế hoạch triển khai kỹ thuật](./technical/implementation-plan).
