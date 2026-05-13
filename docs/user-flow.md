# User Flow

## Luồng execute query thành công

```mermaid
flowchart TD
  A[User login] --> B[Open Query Editor]
  B --> C[Enter SELECT SQL]
  C --> D[Submit ExecuteQuery]
  D --> E[Check role/profile]
  E --> F[Validate SQL]
  F --> G[Check whitelist and fields]
  G --> H[Apply row limit and timeout]
  H --> I[Execute query]
  I --> J[Mask sensitive fields]
  J --> K[Write SUCCESS log]
  K --> L[Show result table]
```

## Luồng query bị chặn

```mermaid
flowchart TD
  A[User submit SQL] --> B[Validate SQL]
  B --> C{Safe and allowed?}
  C -- No --> D[Block execution]
  D --> E[Write BLOCKED log]
  E --> F[Show safe error message]
  C -- Yes --> G[Continue execute flow]
```

## Luồng saved query

```mermaid
flowchart TD
  A[Create valid query] --> B[Save Query]
  B --> C[Store in ZSQLWB_QUERY]
  C --> D[Open Saved Queries]
  D --> E[Run saved query]
  E --> F[Re-validate with current policy]
  F --> G[Execute or block]
```
