# SQL Validation Rules cho Interactive ABAP SQL Workbench Tool

## 1. Mục đích của tài liệu

Tài liệu này mô tả chi tiết các rule dùng để kiểm tra, chặn và chuẩn hóa câu SQL trước khi cho phép thực thi trong dự án **Interactive ABAP SQL Workbench Tool**.

Dự án này không nên được hiểu là một công cụ cho phép người dùng chạy bất kỳ câu SQL nào. Bản chất đúng của hệ thống là một **controlled query service**, tức là một dịch vụ truy vấn có kiểm soát.

Mục tiêu của SQL validation là:

- chỉ cho phép các câu truy vấn đọc dữ liệu an toàn;
- ngăn người dùng thực hiện thay đổi dữ liệu SAP;
- ngăn SQL injection;
- ngăn truy vấn vào bảng nhạy cảm;
- giới hạn số dòng trả về;
- giới hạn độ phức tạp của câu truy vấn;
- hỗ trợ audit/log đầy đủ;
- đảm bảo hệ thống SAP không bị ảnh hưởng hiệu năng nghiêm trọng.

---

## 2. Nguyên tắc thiết kế validation

### 2.1. Không tin tưởng input từ người dùng

Mọi SQL do người dùng nhập đều phải xem là dữ liệu không an toàn.

Không được làm kiểu:

```abap
lv_sql = iv_user_input.
EXEC SQL.
  EXECUTE IMMEDIATE :lv_sql
ENDEXEC.
```

Hoặc:

```abap
SELECT * FROM (lv_table_name) INTO TABLE @lt_result.
```

mà không kiểm tra `lv_table_name`.

Rule đúng là:

```text
User SQL
  -> normalize
  -> tokenize/parse
  -> validate statement type
  -> validate source object
  -> validate selected columns
  -> validate WHERE condition
  -> apply row limit
  -> canonicalize SQL
  -> execute
```

---

### 2.2. Ưu tiên whitelist thay vì blacklist

Không nên chỉ chặn các từ nguy hiểm như:

```text
DELETE, UPDATE, DROP, INSERT
```

Vì người dùng có thể tìm cách né kiểm tra bằng comment, khoảng trắng, xuống dòng, hoặc cú pháp lạ.

Cách tốt hơn:

```text
Chỉ cho phép những gì hệ thống chủ động hỗ trợ.
Cái gì không nằm trong tập cho phép thì chặn.
```

Ví dụ MVP chỉ cho phép dạng:

```sql
SELECT <column_list>
FROM <allowed_object>
WHERE <simple_conditions>
ORDER BY <allowed_columns>
```

Các dạng khác mặc định bị chặn.

---

### 2.3. Validation phải chạy trước authorization execution

Thứ tự khuyến nghị:

```text
1. Kiểm tra format/cú pháp nguy hiểm cơ bản.
2. Parse câu SQL.
3. Kiểm tra chỉ là SELECT.
4. Kiểm tra object có trong whitelist không.
5. Kiểm tra user có quyền trên object/profile không.
6. Kiểm tra column được phép đọc không.
7. Kiểm tra WHERE/ORDER BY/LIMIT.
8. Chuẩn hóa câu SQL.
9. Ghi log trạng thái RUNNING/BLOCKED.
10. Execute nếu hợp lệ.
```

Không nên execute rồi mới kiểm tra.

---

## 3. Phân loại rule

Có thể chia SQL validation rule thành 8 nhóm chính:

| Nhóm | Mục đích |
|---|---|
| Input safety rules | Chặn input quá dài, rỗng, ký tự nguy hiểm |
| Statement rules | Chỉ cho phép SELECT |
| Syntax restriction rules | Chặn comment, multi-statement, subquery phức tạp |
| Source object rules | Chỉ cho phép bảng/view/CDS nằm trong whitelist |
| Column rules | Chỉ cho phép cột hợp lệ và không bị cấm |
| Predicate rules | Kiểm soát WHERE condition |
| Performance rules | Giới hạn row count, timeout, order/sort |
| Output policy rules | Mask dữ liệu nhạy cảm, giới hạn response size |

---

# PHẦN I — INPUT SAFETY RULES

## Rule 1: SQL không được rỗng

### Mô tả

Người dùng không được gửi SQL rỗng hoặc chỉ chứa khoảng trắng.

### Ví dụ không hợp lệ

```sql

```

```sql
    
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_EMPTY_SQL",
  "errorMessage": "SQL statement must not be empty."
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 2: Giới hạn độ dài SQL input

### Mô tả

SQL input không nên quá dài. Với đồ án, nên giới hạn khoảng:

```text
MVP: 4,000 ký tự
Nâng cao: role-configurable, ví dụ 4,000 / 8,000 / 16,000
```

### Lý do

SQL quá dài có thể là:

- cố tình tấn công parser;
- cố tình nhồi nhiều statement;
- truy vấn quá phức tạp;
- gây tốn tài nguyên xử lý.

### Ví dụ không hợp lệ

```sql
SELECT FIELD1, FIELD2, FIELD3, ... hàng nghìn field ... FROM ZBIG_TABLE
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_SQL_TOO_LONG",
  "errorMessage": "SQL statement exceeds the maximum allowed length."
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 3: Normalize trước khi validate

### Mô tả

Trước khi kiểm tra, hệ thống nên normalize SQL:

- trim đầu/cuối;
- gom nhiều khoảng trắng liên tiếp thành một khoảng trắng;
- chuẩn hóa line break;
- chuyển keyword sang uppercase khi so sánh;
- giữ nguyên literal string nếu cần.

### Ví dụ

Input:

```sql
   select    carrid,
          connid
   from     spfli
   where    carrid = 'LH'
```

Normalized form để validate:

```sql
SELECT CARRID, CONNID FROM SPFLI WHERE CARRID = 'LH'
```

### Lưu ý

Không được normalize bừa bên trong string literal.

Ví dụ:

```sql
WHERE NAME = 'Nguyen   Van   A'
```

Không nên biến thành:

```sql
WHERE NAME = 'Nguyen Van A'
```

vì đây là dữ liệu thật của người dùng.

### Mức độ

Bắt buộc cho MVP.

---

# PHẦN II — STATEMENT RULES

## Rule 4: Chỉ cho phép SELECT

### Mô tả

MVP chỉ cho phép câu lệnh `SELECT`.

Các statement sau phải bị chặn:

```text
INSERT
UPDATE
DELETE
MODIFY
MERGE
UPSERT
DROP
CREATE
ALTER
TRUNCATE
GRANT
REVOKE
CALL
EXEC
EXECUTE
COMMIT
ROLLBACK
```

### Ví dụ hợp lệ

```sql
SELECT CARRID, CONNID FROM SPFLI
```

### Ví dụ không hợp lệ

```sql
DELETE FROM SPFLI
```

```sql
UPDATE ZCUSTOMER SET STATUS = 'X'
```

```sql
DROP TABLE ZSQLWB_LOG
```

```sql
CALL FUNCTION 'BAPI_USER_DELETE'
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_ONLY_SELECT_ALLOWED",
  "errorMessage": "Only SELECT statements are allowed."
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 5: Statement phải bắt đầu bằng SELECT

### Mô tả

Sau khi trim và bỏ khoảng trắng đầu câu, statement phải bắt đầu bằng keyword `SELECT`.

### Ví dụ không hợp lệ

```sql
WITH temp AS (SELECT * FROM SPFLI) SELECT * FROM temp
```

```sql
/* comment */ SELECT * FROM SPFLI
```

```sql
DELETE FROM ZTABLE; SELECT * FROM SPFLI
```

### Lý do

MVP không nên hỗ trợ CTE, comment đầu câu hoặc statement lồng phức tạp.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_INVALID_STATEMENT_START",
  "errorMessage": "SQL statement must start with SELECT."
}
```

### Mức độ

Bắt buộc cho MVP.

---

# PHẦN III — MULTI-STATEMENT VÀ COMMENT RULES

## Rule 6: Chặn multi-statement

### Mô tả

Không cho phép nhiều statement trong một input.

Dấu `;` nên bị chặn, trừ trường hợp hệ thống quyết định cho phép một dấu `;` duy nhất ở cuối câu như thói quen nhập liệu.

### Chính sách khuyến nghị

MVP đơn giản nhất:

```text
Chặn toàn bộ dấu ;
```

Hoặc mềm hơn:

```text
Cho phép đúng một dấu ; ở cuối câu, sau đó không còn token nào khác.
```

### Ví dụ không hợp lệ

```sql
SELECT * FROM SPFLI; DELETE FROM ZTABLE
```

```sql
SELECT * FROM SPFLI; SELECT * FROM USR02
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_MULTI_STATEMENT_BLOCKED",
  "errorMessage": "Multiple SQL statements are not allowed."
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 7: Chặn SQL comment

### Mô tả

Không cho phép comment trong SQL input.

Các dạng cần chặn:

```text
--
/*
*/
#
```

### Ví dụ không hợp lệ

```sql
SELECT * FROM SPFLI -- WHERE CARRID = 'LH'
```

```sql
SELECT * FROM SPFLI /* hidden payload */
```

```sql
SELECT * FROM SPFLI WHERE CARRID = 'LH' OR 1=1 --
```

### Lý do

Comment thường được dùng để né validation hoặc injection.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_COMMENT_NOT_ALLOWED",
  "errorMessage": "SQL comments are not allowed."
}
```

### Mức độ

Bắt buộc cho MVP.

---

# PHẦN IV — SOURCE OBJECT RULES

## Rule 8: Chỉ cho phép một source object trong MVP

### Mô tả

MVP nên chỉ cho phép query từ một bảng/view/CDS duy nhất.

Cho phép:

```sql
SELECT CARRID, CONNID FROM SPFLI
```

Không cho phép ở MVP:

```sql
SELECT A.CARRID, B.CARRNAME
FROM SPFLI AS A
JOIN SCARR AS B ON A.CARRID = B.CARRID
```

### Lý do

Join làm validation phức tạp hơn:

- phải kiểm tra nhiều bảng;
- phải kiểm tra alias;
- phải kiểm tra điều kiện join;
- dễ gây query nặng;
- khó kiểm soát quyền từng object.

### Gợi ý mở rộng

Phase 2 có thể cho phép controlled join:

```text
- chỉ INNER JOIN;
- tối đa 2 hoặc 3 bảng;
- tất cả bảng phải nằm trong whitelist;
- join column phải nằm trong danh sách cho phép;
- không cho arbitrary expression trong ON condition.
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_ONLY_SINGLE_SOURCE_MVP",
  "errorMessage": "Only one source object is allowed in the MVP version."
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 9: Source object phải nằm trong whitelist

### Mô tả

Bảng/view/CDS trong `FROM` phải tồn tại trong bảng cấu hình whitelist.

Ví dụ bảng whitelist:

```text
ZSQLWB_WLIST
```

Cấu trúc gợi ý:

| Field | Ý nghĩa |
|---|---|
| PROFILE_ID | Profile áp dụng |
| OBJ_NAME | Tên bảng/view/CDS |
| OBJ_TYPE | TABLE / VIEW / CDS |
| IS_ACTIVE | Có đang được phép dùng không |

### Ví dụ hợp lệ

Nếu whitelist có:

```text
PROFILE_ID = BASIC
OBJ_NAME   = SPFLI
IS_ACTIVE  = X
```

Thì query này hợp lệ:

```sql
SELECT CARRID, CONNID FROM SPFLI
```

### Ví dụ không hợp lệ

Nếu `USR02` không nằm trong whitelist:

```sql
SELECT * FROM USR02
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_SOURCE_NOT_WHITELISTED",
  "errorMessage": "The requested source object is not allowed for this profile."
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 10: Chặn bảng nhạy cảm bằng blacklist phòng thủ

### Mô tả

Dù dùng whitelist, hệ thống vẫn nên có một blacklist phòng thủ cho các bảng cực kỳ nhạy cảm.

Ví dụ:

```text
USR02
AGR_USERS
AGR_1251
UST04
USR21
ADRP
ADRC
T000
TSTC
DD02L
DD03L
```

### Lưu ý

Danh sách trên chỉ là ví dụ. Trong thực tế, cần thống nhất với giảng viên hoặc người quản trị SAP.

### Lý do

Whitelist là chính. Blacklist là lớp phụ để tránh cấu hình nhầm.

Ví dụ nếu admin vô tình thêm `USR02` vào whitelist, blacklist vẫn có thể chặn.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_SENSITIVE_SOURCE_BLOCKED",
  "errorMessage": "The requested source object is classified as sensitive and cannot be queried."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

## Rule 11: Source object phải tồn tại trong DDIC

### Mô tả

Object trong `FROM` phải tồn tại trong Data Dictionary hoặc metadata source được hỗ trợ.

Ví dụ:

```sql
SELECT * FROM ZNOT_EXIST_TABLE
```

phải bị chặn trước khi execute.

### Lý do

Không nên để DB runtime error trả thẳng ra UI.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_SOURCE_NOT_FOUND",
  "errorMessage": "The requested source object does not exist."
}
```

### Mức độ

Bắt buộc cho MVP.

---

# PHẦN V — COLUMN RULES

## Rule 12: Không khuyến nghị SELECT * trong MVP

### Mô tả

Có hai hướng xử lý `SELECT *`:

### Cách 1: Chặn hoàn toàn

```sql
SELECT * FROM SPFLI
```

bị chặn.

Ưu điểm:

- dễ kiểm soát cột;
- tránh lộ dữ liệu nhạy cảm;
- tránh payload lớn.

### Cách 2: Cho phép nhưng expand thành allowed columns

Nếu `SPFLI` có các cột:

```text
MANDT, CARRID, CONNID, CITYFROM, CITYTO
```

Nhưng profile chỉ cho:

```text
CARRID, CONNID, CITYFROM, CITYTO
```

Thì hệ thống tự chuyển:

```sql
SELECT * FROM SPFLI
```

thành:

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO FROM SPFLI
```

### Khuyến nghị

Với đồ án sinh viên, nên chọn cách 1 trong MVP:

```text
Không cho SELECT *
```

Sau đó phase 2 mới hỗ trợ expand.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_SELECT_STAR_NOT_ALLOWED",
  "errorMessage": "SELECT * is not allowed. Please specify columns explicitly."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

## Rule 13: Column phải tồn tại trong source object

### Mô tả

Mọi column trong SELECT, WHERE, ORDER BY phải tồn tại trong metadata của source object.

### Ví dụ không hợp lệ

```sql
SELECT ABCXYZ FROM SPFLI
```

Nếu `ABCXYZ` không phải cột của `SPFLI`, phải chặn.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_COLUMN_NOT_FOUND",
  "errorMessage": "One or more requested columns do not exist in the source object."
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 14: Column phải được profile cho phép

### Mô tả

Không phải cột nào tồn tại cũng được phép đọc.

Ví dụ bảng `ZEMPLOYEE` có:

```text
EMP_ID
FULL_NAME
EMAIL
SALARY
BANK_ACCOUNT
```

Profile BASIC chỉ được đọc:

```text
EMP_ID
FULL_NAME
EMAIL
```

Query sau phải bị chặn hoặc mask:

```sql
SELECT EMP_ID, FULL_NAME, SALARY FROM ZEMPLOYEE
```

### Chính sách xử lý

Có 3 hướng:

| Chính sách | Ý nghĩa |
|---|---|
| BLOCK | Chặn nếu query cột không được phép |
| MASK | Cho chạy nhưng che dữ liệu |
| OMIT | Tự bỏ cột khỏi result |

### Khuyến nghị

MVP:

```text
BLOCK cột không được phép.
```

Phase 2:

```text
MASK theo ZSQLWB_MASK.
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_COLUMN_NOT_ALLOWED",
  "errorMessage": "One or more requested columns are not allowed for this profile."
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 15: Chặn expression phức tạp trong SELECT list ở MVP

### Mô tả

MVP chỉ nên cho phép column đơn giản.

Cho phép:

```sql
SELECT CARRID, CONNID FROM SPFLI
```

Không cho phép ở MVP:

```sql
SELECT COUNT(*) FROM SPFLI
```

```sql
SELECT CONCAT(CITYFROM, CITYTO) FROM SPFLI
```

```sql
SELECT CASE WHEN CARRID = 'LH' THEN 'A' ELSE 'B' END FROM SPFLI
```

### Lý do

Expression làm parser và output metadata phức tạp hơn.

### Gợi ý phase 2

Có thể hỗ trợ từng nhóm an toàn:

```text
COUNT
SUM
MIN
MAX
AVG
simple alias
```

nhưng phải kiểm soát chặt.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_SELECT_EXPRESSION_NOT_ALLOWED",
  "errorMessage": "Expressions in SELECT list are not allowed in the MVP version."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

# PHẦN VI — WHERE / PREDICATE RULES

## Rule 16: WHERE chỉ cho phép điều kiện đơn giản

### Mô tả

MVP nên chỉ hỗ trợ các operator cơ bản:

```text
=
<>
>
>=
<
<=
LIKE
IN
BETWEEN
IS INITIAL / IS NOT INITIAL nếu theo ABAP-style
IS NULL / IS NOT NULL nếu theo SQL-style
```

### Ví dụ hợp lệ

```sql
SELECT CARRID, CONNID FROM SPFLI WHERE CARRID = 'LH'
```

```sql
SELECT CARRID, CONNID FROM SPFLI WHERE CONNID BETWEEN '0400' AND '0500'
```

```sql
SELECT CARRID, CONNID FROM SPFLI WHERE CARRID IN ('LH', 'AA')
```

### Ví dụ không hợp lệ ở MVP

```sql
SELECT CARRID FROM SPFLI WHERE EXISTS (SELECT 1 FROM SCARR)
```

```sql
SELECT CARRID FROM SPFLI WHERE CARRID = (SELECT CARRID FROM SCARR)
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_PREDICATE_TOO_COMPLEX",
  "errorMessage": "Only simple WHERE conditions are allowed."
}
```

### Mức độ

Bắt buộc cho MVP nếu có hỗ trợ WHERE.

---

## Rule 17: WHERE column phải thuộc source object và được phép filter

### Mô tả

Cột dùng trong WHERE phải:

- tồn tại trong source object;
- được phép dùng để filter;
- không phải cột nhạy cảm bị cấm.

### Ví dụ

Nếu `SALARY` không được phép filter:

```sql
SELECT EMP_ID, FULL_NAME FROM ZEMPLOYEE WHERE SALARY > 30000
```

nên bị chặn.

### Lý do

Ngay cả khi không hiện `SALARY`, user vẫn có thể suy luận dữ liệu bằng điều kiện WHERE.

Ví dụ:

```sql
SELECT EMP_ID FROM ZEMPLOYEE WHERE SALARY > 100000
```

Nếu trả ra danh sách nhân viên, user vẫn biết ai có lương cao.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_FILTER_COLUMN_NOT_ALLOWED",
  "errorMessage": "One or more filter columns are not allowed for this profile."
}
```

### Mức độ

Khuyến nghị mạnh cho MVP.

---

## Rule 18: Không cho phép OR quá rộng ở MVP

### Mô tả

`OR` có thể làm điều kiện trở nên rộng và khó kiểm soát.

Ví dụ nguy hiểm:

```sql
SELECT CARRID, CONNID FROM SPFLI WHERE CARRID = 'LH' OR 1 = 1
```

### Chính sách khuyến nghị

MVP:

```text
Cho phép AND.
Không cho phép OR.
```

Hoặc:

```text
Chỉ cho phép OR giữa cùng một field, nhưng khuyến nghị dùng IN thay thế.
```

Ví dụ có thể chuyển:

```sql
WHERE CARRID = 'LH' OR CARRID = 'AA'
```

thành:

```sql
WHERE CARRID IN ('LH', 'AA')
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_OR_NOT_ALLOWED",
  "errorMessage": "OR conditions are not allowed. Please use IN for simple alternatives."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

## Rule 19: Chặn tautology condition

### Mô tả

Chặn các điều kiện luôn đúng thường dùng trong injection.

Ví dụ:

```sql
WHERE 1 = 1
```

```sql
WHERE 'A' = 'A'
```

```sql
WHERE CARRID = 'LH' OR 1 = 1
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_TAUTOLOGY_BLOCKED",
  "errorMessage": "Always-true conditions are not allowed."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

## Rule 20: Literal value phải được bind/escape an toàn

### Mô tả

Không nối trực tiếp literal từ user vào SQL runtime.

Không nên:

```abap
lv_sql = |SELECT CARRID FROM SPFLI WHERE CARRID = '{ iv_carrid }'|.
```

Nên:

```text
Parse condition
-> tách column/operator/value
-> dùng bind parameter hoặc escape an toàn
```

### Ví dụ injection cần chặn

```sql
SELECT CARRID FROM SPFLI WHERE CARRID = 'LH' OR '1' = '1'
```

```sql
SELECT CARRID FROM SPFLI WHERE CARRID = ''' OR 1=1 --'
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_UNSAFE_LITERAL",
  "errorMessage": "Unsafe literal value detected."
}
```

### Mức độ

Bắt buộc cho MVP.

---

# PHẦN VII — ORDER BY / SORT RULES

## Rule 21: ORDER BY chỉ cho phép column hợp lệ

### Mô tả

Cột trong `ORDER BY` phải:

- tồn tại trong source object;
- nằm trong danh sách được phép;
- không phải expression phức tạp.

### Ví dụ hợp lệ

```sql
SELECT CARRID, CONNID FROM SPFLI ORDER BY CONNID
```

```sql
SELECT CARRID, CONNID FROM SPFLI ORDER BY CONNID DESC
```

### Ví dụ không hợp lệ

```sql
SELECT CARRID, CONNID FROM SPFLI ORDER BY RANDOM()
```

```sql
SELECT CARRID, CONNID FROM SPFLI ORDER BY CASE WHEN CARRID = 'LH' THEN 1 ELSE 2 END
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_ORDER_BY_NOT_ALLOWED",
  "errorMessage": "ORDER BY can only use allowed columns."
}
```

### Mức độ

Bắt buộc nếu hỗ trợ ORDER BY.

---

## Rule 22: Chỉ cho phép ASC hoặc DESC

### Mô tả

Sau column trong ORDER BY, chỉ cho phép:

```text
ASC
DESC
```

Nếu không ghi gì thì mặc định là `ASC`.

### Ví dụ hợp lệ

```sql
ORDER BY CARRID ASC
```

```sql
ORDER BY CONNID DESC
```

### Ví dụ không hợp lệ

```sql
ORDER BY CONNID NULLS FIRST
```

```sql
ORDER BY CONNID COLLATE something
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_INVALID_SORT_DIRECTION",
  "errorMessage": "Only ASC or DESC sort direction is allowed."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

# PHẦN VIII — ROW LIMIT / PERFORMANCE RULES

## Rule 23: Bắt buộc áp dụng row limit

### Mô tả

Mọi query đều phải có giới hạn số dòng trả về.

Nếu user không nhập limit, hệ thống tự áp dụng default.

Ví dụ:

```text
Default max rows: 500
Hard cap: 5000
```

### Ví dụ

User nhập:

```sql
SELECT CARRID, CONNID FROM SPFLI
```

Hệ thống execute dạng canonical:

```sql
SELECT CARRID, CONNID FROM SPFLI UP TO 500 ROWS
```

hoặc theo cách phù hợp với Open SQL/ADBC đang dùng.

### Response nếu vượt limit

```json
{
  "status": "SUCCESS",
  "rowCount": 500,
  "truncated": true,
  "errorCode": "",
  "errorMessage": ""
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 24: User không được vượt hard cap theo role

### Mô tả

Nếu user yêu cầu `maxRows = 100000`, hệ thống phải giảm về limit hiệu lực hoặc chặn.

### Chính sách khuyến nghị

Có 2 cách:

### Cách 1: Tự giảm về effective max rows

```text
requestedMaxRows = 100000
roleMaxRows      = 500
effectiveMaxRows = 500
```

### Cách 2: Chặn nếu yêu cầu vượt quá quyền

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_ROW_LIMIT_EXCEEDED",
  "errorMessage": "Requested row limit exceeds your allowed maximum."
}
```

### Khuyến nghị

Dễ demo nhất là cách 1, nhưng phải trả về thông tin:

```json
{
  "requestedMaxRows": 100000,
  "effectiveMaxRows": 500,
  "truncated": true
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 25: Timeout phải theo profile

### Mô tả

Mỗi profile nên có timeout tối đa.

Ví dụ:

| Profile | Timeout |
|---|---:|
| BASIC | 10 giây |
| POWER | 30 giây |
| ADMIN | 60 giây |

Nếu query chạy quá timeout, hệ thống phải dừng hoặc chuyển async tùy thiết kế.

### Response gợi ý

```json
{
  "status": "TIMEOUT",
  "errorCode": "EXEC_TIMEOUT",
  "errorMessage": "Query execution exceeded the allowed timeout."
}
```

### Mức độ

Khuyến nghị cho MVP, bắt buộc nếu demo có performance control.

---

## Rule 26: Query nặng nên chuyển async/background

### Mô tả

Nếu query có nguy cơ chạy lâu, hệ thống nên trả về trạng thái `QUEUED` và chạy background.

### Điều kiện chuyển async

Ví dụ:

```text
- user request asyncRequested = true;
- maxRows vượt ngưỡng sync;
- profile cho phép async;
- query được đánh dấu heavy;
- hệ thống dự đoán runtime cao.
```

### Response gợi ý

```json
{
  "runId": "005056B0897E1EEFA9F40B92341A1AB2",
  "status": "QUEUED",
  "rowCount": 0,
  "errorCode": "",
  "errorMessage": ""
}
```

### Mức độ

Nâng cao, không bắt buộc cho MVP.

---

# PHẦN IX — FEATURE RESTRICTION RULES CHO MVP

## Rule 27: Chặn JOIN trong MVP

### Ví dụ không hợp lệ

```sql
SELECT A.CARRID, B.CARRNAME
FROM SPFLI A
JOIN SCARR B ON A.CARRID = B.CARRID
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_JOIN_NOT_ALLOWED_MVP",
  "errorMessage": "JOIN is not allowed in the MVP version."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

## Rule 28: Chặn subquery trong MVP

### Ví dụ không hợp lệ

```sql
SELECT CARRID FROM SPFLI
WHERE CARRID IN (SELECT CARRID FROM SCARR)
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_SUBQUERY_NOT_ALLOWED_MVP",
  "errorMessage": "Subqueries are not allowed in the MVP version."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

## Rule 29: Chặn GROUP BY/HAVING trong MVP

### Ví dụ không hợp lệ

```sql
SELECT CARRID, COUNT(*) FROM SPFLI GROUP BY CARRID
```

```sql
SELECT CARRID, COUNT(*) FROM SPFLI GROUP BY CARRID HAVING COUNT(*) > 10
```

### Lý do

Aggregation cần validate expression, alias, group column, aggregate function.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_GROUP_BY_NOT_ALLOWED_MVP",
  "errorMessage": "GROUP BY and HAVING are not allowed in the MVP version."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

## Rule 30: Chặn UNION trong MVP

### Ví dụ không hợp lệ

```sql
SELECT CARRID FROM SPFLI
UNION
SELECT CARRID FROM SCARR
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_UNION_NOT_ALLOWED_MVP",
  "errorMessage": "UNION is not allowed in the MVP version."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

## Rule 31: Chặn CTE/WITH trong MVP

### Ví dụ không hợp lệ

```sql
WITH T AS (
  SELECT CARRID FROM SPFLI
)
SELECT * FROM T
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_CTE_NOT_ALLOWED_MVP",
  "errorMessage": "WITH/CTE expressions are not allowed in the MVP version."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

## Rule 32: Chặn database-specific hint

### Mô tả

Không cho phép hint hoặc cú pháp đặc thù DB.

Ví dụ:

```sql
SELECT * FROM SPFLI WITH HINT (...)
```

```sql
SELECT /*+ INDEX(...) */ * FROM SPFLI
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_DB_HINT_NOT_ALLOWED",
  "errorMessage": "Database-specific hints are not allowed."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

# PHẦN X — AUTHORIZATION RULES

## Rule 33: User phải có quyền execute

### Mô tả

Trước khi chạy query, hệ thống phải kiểm tra user có quyền execute không.

Ví dụ custom authorization object:

```text
Z_SQLWB
```

Activity gợi ý:

```text
03 = Display / Read
16 = Execute
70 = Admin
```

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "AUTH_EXECUTE_DENIED",
  "errorMessage": "You are not authorized to execute SQL queries."
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 34: User phải thuộc profile hợp lệ

### Mô tả

User SAP phải map được sang SQLWB profile thông qua PFCG role hoặc cấu hình `ZSQLWB_ROLE`.

Nếu không tìm thấy profile active, chặn.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "AUTH_PROFILE_NOT_FOUND",
  "errorMessage": "No active SQL Workbench profile is assigned to this user."
}
```

### Mức độ

Bắt buộc cho MVP.

---

## Rule 35: Kiểm tra quyền đọc bảng chuẩn nếu cần

### Mô tả

Ngoài custom role của dự án, có thể kiểm tra thêm quyền SAP chuẩn:

```text
S_TABU_NAM
S_TABU_DIS
```

Ví dụ nếu user không có quyền đọc table `SPFLI`, hệ thống chặn.

### Response gợi ý

```json
{
  "status": "BLOCKED",
  "errorCode": "AUTH_TABLE_READ_DENIED",
  "errorMessage": "You are not authorized to read the requested source object."
}
```

### Mức độ

Khuyến nghị nếu landscape yêu cầu bảo mật chuẩn SAP.

---

# PHẦN XI — OUTPUT RULES

## Rule 36: Mask dữ liệu nhạy cảm trước khi trả response

### Mô tả

Nếu cột nằm trong `ZSQLWB_MASK`, hệ thống phải mask trước khi serialize JSON trả về UI.

Ví dụ rule:

| MASK_PROFILE_ID | OBJ_NAME | FIELD_NAME | MASK_TYPE |
|---|---|---|---|
| BASIC_MASK | ZEMPLOYEE | SALARY | FULL |
| BASIC_MASK | ZEMPLOYEE | BANK_ACCOUNT | PARTIAL |

### Ví dụ output

Original:

```json
{
  "EMP_ID": "E001",
  "FULL_NAME": "Nguyen Van A",
  "SALARY": "30000",
  "BANK_ACCOUNT": "1234567890"
}
```

Masked:

```json
{
  "EMP_ID": "E001",
  "FULL_NAME": "Nguyen Van A",
  "SALARY": "****",
  "BANK_ACCOUNT": "******7890"
}
```

### Mức độ

Nâng cao, nhưng rất nên có nếu muốn đồ án nổi bật.

---

## Rule 37: Không trả raw database error ra UI

### Mô tả

Không nên trả lỗi gốc quá chi tiết cho user.

Không nên:

```text
SQL error - table USR02 protected, internal class CX_SY_OPEN_SQL_DB at line...
```

Nên:

```json
{
  "status": "ERROR",
  "errorCode": "EXEC_DB_ERROR",
  "errorMessage": "Query execution failed. Please check your SQL or contact administrator."
}
```

Chi tiết kỹ thuật nên ghi vào log nội bộ, không hiển thị ra UI.

### Mức độ

Bắt buộc cho MVP.

---

## Rule 38: Giới hạn response size

### Mô tả

Ngoài row limit, cần giới hạn kích thước payload.

Ví dụ:

```text
Max response size: 5 MB cho sync
Max response size: 20 MB cho async
```

Nếu vượt quá, hệ thống cắt bớt hoặc yêu cầu async/export.

### Response gợi ý

```json
{
  "status": "SUCCESS",
  "truncated": true,
  "errorCode": "",
  "errorMessage": ""
}
```

Hoặc:

```json
{
  "status": "BLOCKED",
  "errorCode": "VAL_RESPONSE_TOO_LARGE",
  "errorMessage": "Query result is too large for synchronous response. Please reduce row limit or use async mode."
}
```

### Mức độ

Khuyến nghị cho MVP.

---

# PHẦN XII — LOGGING RULES

## Rule 39: Mọi execution attempt đều phải ghi log

### Mô tả

Không chỉ query thành công mới ghi log. Các trường hợp bị chặn cũng phải ghi log.

Cần log:

```text
SUCCESS
BLOCKED
ERROR
TIMEOUT
QUEUED
RUNNING
```

### Field log gợi ý

```text
LOG_ID
REQUEST_ID
USER_NAME
CREATED_AT
FINISHED_AT
STATUS
SQL_TEXT
SQL_HASH
SOURCE_OBJ
ROW_LIMIT_REQ
ROW_LIMIT_EFF
ROW_COUNT
DURATION_MS
ERROR_CODE
ERROR_TEXT
```

### Lý do

Nếu có người cố tình query bảng nhạy cảm, hệ thống phải có dấu vết.

### Mức độ

Bắt buộc cho MVP.

---

## Rule 40: SQL text trong log có thể cần mask

### Mô tả

Nếu SQL chứa literal nhạy cảm, không nên log nguyên văn trong môi trường thật.

Ví dụ:

```sql
SELECT * FROM ZCUSTOMER WHERE PHONE = '0909123456'
```

Log an toàn hơn:

```sql
SELECT * FROM ZCUSTOMER WHERE PHONE = ?
```

### Chính sách gợi ý

| Môi trường | Log SQL |
|---|---|
| DEV/demo | Có thể log full SQL |
| QA | Nên mask literal |
| PROD | Nên log canonical SQL + hash + bind summary |

### Mức độ

Khuyến nghị.

---

# PHẦN XIII — ERROR CODE CHUẨN

## Danh sách error code gợi ý

| Error code | Khi nào dùng |
|---|---|
| `VAL_EMPTY_SQL` | SQL rỗng |
| `VAL_SQL_TOO_LONG` | SQL quá dài |
| `VAL_ONLY_SELECT_ALLOWED` | Không phải SELECT |
| `VAL_INVALID_STATEMENT_START` | Không bắt đầu bằng SELECT |
| `VAL_MULTI_STATEMENT_BLOCKED` | Có nhiều statement |
| `VAL_COMMENT_NOT_ALLOWED` | Có comment |
| `VAL_SOURCE_NOT_FOUND` | Bảng/view không tồn tại |
| `VAL_SOURCE_NOT_WHITELISTED` | Object không nằm trong whitelist |
| `VAL_SENSITIVE_SOURCE_BLOCKED` | Object nhạy cảm bị chặn |
| `VAL_SELECT_STAR_NOT_ALLOWED` | SELECT * bị chặn |
| `VAL_COLUMN_NOT_FOUND` | Cột không tồn tại |
| `VAL_COLUMN_NOT_ALLOWED` | Cột không được phép đọc |
| `VAL_FILTER_COLUMN_NOT_ALLOWED` | Cột không được phép dùng trong WHERE |
| `VAL_PREDICATE_TOO_COMPLEX` | WHERE quá phức tạp |
| `VAL_OR_NOT_ALLOWED` | OR bị chặn |
| `VAL_TAUTOLOGY_BLOCKED` | Điều kiện luôn đúng |
| `VAL_JOIN_NOT_ALLOWED_MVP` | JOIN bị chặn trong MVP |
| `VAL_SUBQUERY_NOT_ALLOWED_MVP` | Subquery bị chặn trong MVP |
| `VAL_GROUP_BY_NOT_ALLOWED_MVP` | GROUP BY/HAVING bị chặn |
| `VAL_UNION_NOT_ALLOWED_MVP` | UNION bị chặn |
| `VAL_CTE_NOT_ALLOWED_MVP` | WITH/CTE bị chặn |
| `VAL_DB_HINT_NOT_ALLOWED` | DB hint bị chặn |
| `VAL_ROW_LIMIT_EXCEEDED` | Requested row limit vượt quyền |
| `VAL_RESPONSE_TOO_LARGE` | Response quá lớn |
| `AUTH_EXECUTE_DENIED` | User không có quyền execute |
| `AUTH_PROFILE_NOT_FOUND` | Không tìm thấy profile |
| `AUTH_TABLE_READ_DENIED` | Không có quyền đọc table |
| `EXEC_TIMEOUT` | Query timeout |
| `EXEC_DB_ERROR` | Lỗi DB/runtime |
| `EXEC_UNKNOWN_ERROR` | Lỗi không xác định |

---

# PHẦN XIV — MA TRẬN RULE MVP

## Rule bắt buộc cho MVP

| Rule | Bắt buộc? | Ghi chú |
|---|---:|---|
| SQL không rỗng | Có | Dễ làm |
| SQL length limit | Có | Dễ làm |
| Normalize input | Có | Nền tảng cho validate |
| Chỉ cho SELECT | Có | Bảo mật cốt lõi |
| Chặn multi-statement | Có | Bảo mật cốt lõi |
| Chặn comment | Có | Bảo mật cốt lõi |
| Source phải trong whitelist | Có | Nghiệp vụ cốt lõi |
| Source phải tồn tại | Có | Tránh runtime error |
| Column phải tồn tại | Có | Tránh runtime error |
| Column phải được phép | Có | Bảo mật dữ liệu |
| WHERE đơn giản | Có nếu hỗ trợ WHERE | Nên làm |
| Row limit | Có | Bảo vệ hiệu năng |
| User có quyền execute | Có | Nghiệp vụ cốt lõi |
| User có profile | Có | Nghiệp vụ cốt lõi |
| Không trả raw DB error | Có | Bảo mật |
| Ghi log mọi attempt | Có | Audit cốt lõi |

---

## Rule nên có nếu còn thời gian

| Rule | Lợi ích |
|---|---|
| Chặn SELECT * | Giảm rủi ro lộ dữ liệu |
| Chặn OR | Giảm injection/suy luận dữ liệu |
| Chặn tautology | Bảo mật tốt hơn |
| Mask output | Đồ án nổi bật hơn |
| Response size limit | Bảo vệ UI/API |
| Timeout theo profile | Bảo vệ SAP runtime |
| Blacklist bảng nhạy cảm | Defense in depth |
| Check S_TABU_NAM/S_TABU_DIS | Gần chuẩn SAP hơn |

---

## Rule nâng cao

| Rule | Khi nào làm |
|---|---|
| Controlled JOIN | Phase 2 |
| Aggregation COUNT/SUM/MIN/MAX | Phase 2 |
| Async/background execution | Phase 2 |
| Parameterized saved query | Phase 2 |
| Query cost estimation | Phase 3 |
| SQL formatter | UI enhancement |
| SQL autocomplete từ whitelist | UI enhancement |

---

# PHẦN XV — GRAMMAR MVP GỢI Ý

## Dạng SQL nên hỗ trợ trong MVP

```text
SELECT column_list
FROM source_object
[WHERE condition_list]
[ORDER BY order_list]
```

Trong đó:

```text
column_list  = column_name (, column_name)*
source_object = allowed table/view/CDS name
condition_list = condition (AND condition)*
condition = column operator literal
operator = = | <> | > | >= | < | <= | LIKE | IN | BETWEEN
order_list = column_name [ASC|DESC] (, column_name [ASC|DESC])*
```

## Ví dụ hợp lệ MVP

```sql
SELECT CARRID, CONNID FROM SPFLI
```

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID = 'LH'
```

```sql
SELECT CARRID, CONNID, CITYFROM, CITYTO
FROM SPFLI
WHERE CARRID IN ('LH', 'AA')
ORDER BY CONNID DESC
```

```sql
SELECT CARRID, CONNID
FROM SPFLI
WHERE CONNID BETWEEN '0400' AND '0500'
```

## Ví dụ không hợp lệ MVP

```sql
SELECT * FROM SPFLI
```

```sql
SELECT COUNT(*) FROM SPFLI
```

```sql
SELECT CARRID FROM SPFLI JOIN SCARR ON SPFLI.CARRID = SCARR.CARRID
```

```sql
SELECT CARRID FROM SPFLI WHERE CARRID = 'LH' OR 1 = 1
```

```sql
DELETE FROM SPFLI
```

```sql
SELECT CARRID FROM SPFLI; DELETE FROM SPFLI
```

```sql
WITH T AS (SELECT CARRID FROM SPFLI) SELECT * FROM T
```

---

# PHẦN XVI — VALIDATION FLOW CHI TIẾT

## Flow xử lý đề xuất

```text
Input SQL
  |
  v
[1] Check empty / length
  |
  v
[2] Normalize input
  |
  v
[3] Reject comments and semicolon
  |
  v
[4] Check starts with SELECT
  |
  v
[5] Tokenize / parse theo grammar MVP
  |
  v
[6] Extract source object
  |
  v
[7] Check object exists in DDIC
  |
  v
[8] Check object not sensitive blacklist
  |
  v
[9] Check object in ZSQLWB_WLIST for user profile
  |
  v
[10] Extract selected columns
  |
  v
[11] Check columns exist
  |
  v
[12] Check columns allowed for profile
  |
  v
[13] Validate WHERE columns/operators/literals
  |
  v
[14] Validate ORDER BY columns/direction
  |
  v
[15] Apply effective row limit
  |
  v
[16] Build canonical SQL
  |
  v
[17] Execute or block
  |
  v
[18] Mask output if needed
  |
  v
[19] Return response and write log
```

---

# PHẦN XVII — PSEUDOCODE VALIDATOR

## Pseudocode tổng quát

```abap
METHOD validate_sql.

  " 1. Basic input check
  IF iv_sql IS INITIAL OR strlen( condense( iv_sql ) ) = 0.
    RAISE EXCEPTION TYPE zcx_sqlwb_validation
      EXPORTING error_code = 'VAL_EMPTY_SQL'.
  ENDIF.

  IF strlen( iv_sql ) > mv_max_sql_length.
    RAISE EXCEPTION TYPE zcx_sqlwb_validation
      EXPORTING error_code = 'VAL_SQL_TOO_LONG'.
  ENDIF.

  " 2. Normalize
  DATA(lv_sql_norm) = normalize_sql( iv_sql ).

  " 3. Block dangerous syntax
  IF contains_comment( lv_sql_norm ) = abap_true.
    RAISE EXCEPTION TYPE zcx_sqlwb_validation
      EXPORTING error_code = 'VAL_COMMENT_NOT_ALLOWED'.
  ENDIF.

  IF contains_semicolon( lv_sql_norm ) = abap_true.
    RAISE EXCEPTION TYPE zcx_sqlwb_validation
      EXPORTING error_code = 'VAL_MULTI_STATEMENT_BLOCKED'.
  ENDIF.

  " 4. Only SELECT
  IF starts_with_select( lv_sql_norm ) = abap_false.
    RAISE EXCEPTION TYPE zcx_sqlwb_validation
      EXPORTING error_code = 'VAL_ONLY_SELECT_ALLOWED'.
  ENDIF.

  " 5. Parse SQL
  DATA(lo_ast) = zcl_sqlwb_parser=>parse( lv_sql_norm ).

  " 6. MVP restrictions
  IF lo_ast->has_join( ) = abap_true.
    RAISE EXCEPTION TYPE zcx_sqlwb_validation
      EXPORTING error_code = 'VAL_JOIN_NOT_ALLOWED_MVP'.
  ENDIF.

  IF lo_ast->has_subquery( ) = abap_true.
    RAISE EXCEPTION TYPE zcx_sqlwb_validation
      EXPORTING error_code = 'VAL_SUBQUERY_NOT_ALLOWED_MVP'.
  ENDIF.

  " 7. Source check
  DATA(lv_source) = lo_ast->get_source_object( ).

  zcl_sqlwb_metadata=>assert_object_exists( lv_source ).
  zcl_sqlwb_policy=>assert_not_sensitive_object( lv_source ).
  zcl_sqlwb_policy=>assert_object_whitelisted(
    iv_profile_id = iv_profile_id
    iv_object_name = lv_source ).

  " 8. Column check
  DATA(lt_columns) = lo_ast->get_select_columns( ).

  zcl_sqlwb_metadata=>assert_columns_exist(
    iv_object_name = lv_source
    it_columns     = lt_columns ).

  zcl_sqlwb_policy=>assert_columns_allowed(
    iv_profile_id  = iv_profile_id
    iv_object_name = lv_source
    it_columns     = lt_columns ).

  " 9. Predicate check
  zcl_sqlwb_policy=>assert_where_allowed(
    iv_profile_id  = iv_profile_id
    iv_object_name = lv_source
    io_ast         = lo_ast ).

  " 10. Row limit
  ev_effective_max_rows = zcl_sqlwb_policy=>get_effective_max_rows(
    iv_profile_id = iv_profile_id
    iv_requested  = iv_requested_max_rows ).

  " 11. Canonical SQL
  ev_canonical_sql = zcl_sqlwb_sql_builder=>build(
    io_ast        = lo_ast
    iv_max_rows   = ev_effective_max_rows ).

ENDMETHOD.
```

---

# PHẦN XVIII — TEST CASE CHO VALIDATOR

## Positive test cases

| Case | SQL | Expected |
|---|---|---|
| Basic select | `SELECT CARRID FROM SPFLI` | SUCCESS |
| Multiple columns | `SELECT CARRID, CONNID FROM SPFLI` | SUCCESS |
| WHERE equals | `SELECT CARRID FROM SPFLI WHERE CARRID = 'LH'` | SUCCESS |
| WHERE IN | `SELECT CARRID FROM SPFLI WHERE CARRID IN ('LH', 'AA')` | SUCCESS |
| ORDER BY ASC | `SELECT CARRID FROM SPFLI ORDER BY CARRID ASC` | SUCCESS |
| ORDER BY DESC | `SELECT CARRID FROM SPFLI ORDER BY CARRID DESC` | SUCCESS |

## Negative security test cases

| Case | SQL | Expected error |
|---|---|---|
| Empty SQL | `` | `VAL_EMPTY_SQL` |
| Delete | `DELETE FROM SPFLI` | `VAL_ONLY_SELECT_ALLOWED` |
| Update | `UPDATE SPFLI SET CARRID = 'AA'` | `VAL_ONLY_SELECT_ALLOWED` |
| Drop | `DROP TABLE SPFLI` | `VAL_ONLY_SELECT_ALLOWED` |
| Multi statement | `SELECT CARRID FROM SPFLI; DELETE FROM SPFLI` | `VAL_MULTI_STATEMENT_BLOCKED` |
| Line comment | `SELECT CARRID FROM SPFLI -- test` | `VAL_COMMENT_NOT_ALLOWED` |
| Block comment | `SELECT CARRID FROM SPFLI /* test */` | `VAL_COMMENT_NOT_ALLOWED` |
| Sensitive table | `SELECT BNAME FROM USR02` | `VAL_SENSITIVE_SOURCE_BLOCKED` |
| Not whitelisted | `SELECT * FROM ZSECRET_TABLE` | `VAL_SOURCE_NOT_WHITELISTED` |
| Select star | `SELECT * FROM SPFLI` | `VAL_SELECT_STAR_NOT_ALLOWED` |
| Invalid column | `SELECT ABCXYZ FROM SPFLI` | `VAL_COLUMN_NOT_FOUND` |
| Join | `SELECT A.CARRID FROM SPFLI A JOIN SCARR B ON A.CARRID = B.CARRID` | `VAL_JOIN_NOT_ALLOWED_MVP` |
| Subquery | `SELECT CARRID FROM SPFLI WHERE CARRID IN (SELECT CARRID FROM SCARR)` | `VAL_SUBQUERY_NOT_ALLOWED_MVP` |
| Tautology | `SELECT CARRID FROM SPFLI WHERE 1 = 1` | `VAL_TAUTOLOGY_BLOCKED` |
| OR injection | `SELECT CARRID FROM SPFLI WHERE CARRID = 'LH' OR 1 = 1` | `VAL_OR_NOT_ALLOWED` hoặc `VAL_TAUTOLOGY_BLOCKED` |

---

# PHẦN XIX — ĐỀ XUẤT CẤU HÌNH BẢNG RULE

## Bảng `ZSQLWB_WLIST`

| Field | Type gợi ý | Ý nghĩa |
|---|---|---|
| `PROFILE_ID` | CHAR30 | Profile áp dụng |
| `OBJ_NAME` | CHAR30 | Tên bảng/view/CDS |
| `OBJ_TYPE` | CHAR10 | TABLE / VIEW / CDS |
| `IS_ACTIVE` | ABAP_BOOL | Có hiệu lực không |
| `ALLOW_SELECT_STAR` | ABAP_BOOL | Có cho SELECT * không |
| `ALLOW_ORDER_BY` | ABAP_BOOL | Có cho ORDER BY không |
| `ALLOW_WHERE` | ABAP_BOOL | Có cho WHERE không |
| `MAX_ROWS` | INT4 | Max rows riêng cho object |

## Bảng `ZSQLWB_FIELD_RULE`

Nếu muốn chi tiết hơn, có thể thêm bảng field-level rule:

| Field | Type gợi ý | Ý nghĩa |
|---|---|---|
| `PROFILE_ID` | CHAR30 | Profile áp dụng |
| `OBJ_NAME` | CHAR30 | Object |
| `FIELD_NAME` | CHAR30 | Field |
| `CAN_SELECT` | ABAP_BOOL | Có được SELECT không |
| `CAN_FILTER` | ABAP_BOOL | Có được dùng trong WHERE không |
| `CAN_SORT` | ABAP_BOOL | Có được ORDER BY không |
| `MASK_TYPE` | CHAR10 | NONE / FULL / PARTIAL / HASH |
| `IS_ACTIVE` | ABAP_BOOL | Có hiệu lực không |

## Bảng `ZSQLWB_POLICY`

| Field | Type gợi ý | Ý nghĩa |
|---|---|---|
| `PROFILE_ID` | CHAR30 | Profile |
| `MAX_SQL_LENGTH` | INT4 | Độ dài SQL tối đa |
| `DEFAULT_MAX_ROWS` | INT4 | Số dòng mặc định |
| `HARD_MAX_ROWS` | INT4 | Số dòng tối đa |
| `MAX_TIMEOUT_SEC` | INT4 | Timeout tối đa |
| `ALLOW_JOIN` | ABAP_BOOL | Cho JOIN không |
| `ALLOW_SUBQUERY` | ABAP_BOOL | Cho subquery không |
| `ALLOW_GROUP_BY` | ABAP_BOOL | Cho GROUP BY không |
| `ALLOW_ASYNC` | ABAP_BOOL | Cho background execution không |

---

# PHẦN XX — KẾT LUẬN

SQL validation là phần lõi bảo mật của dự án **Interactive ABAP SQL Workbench Tool**.

Nếu không có validation, dự án chỉ là một console SQL nguy hiểm. Nếu có validation tốt, dự án trở thành một công cụ truy vấn dữ liệu SAP có kiểm soát, có phân quyền, có audit và có giá trị thực tế.

MVP nên tập trung vào các rule sau:

```text
1. Chỉ cho SELECT.
2. Chặn comment và multi-statement.
3. Chặn bảng không nằm trong whitelist.
4. Chặn bảng nhạy cảm.
5. Chặn cột không hợp lệ.
6. Chặn SELECT * hoặc kiểm soát chặt.
7. Chỉ cho WHERE đơn giản.
8. Áp dụng row limit.
9. Kiểm tra quyền user/profile.
10. Ghi log mọi lần chạy.
```

Khi trình bày trong báo cáo, có thể mô tả ngắn gọn:

> SQL validation module chịu trách nhiệm kiểm tra và chuẩn hóa mọi câu truy vấn trước khi thực thi. Module này đảm bảo hệ thống chỉ xử lý các câu lệnh SELECT an toàn, giới hạn dữ liệu trả về, kiểm tra whitelist bảng/cột, ngăn SQL injection, áp dụng chính sách phân quyền và ghi nhận audit log cho toàn bộ quá trình truy vấn.

Đây là phần giúp dự án có chiều sâu kỹ thuật và khác biệt với một màn hình nhập SQL đơn giản.
