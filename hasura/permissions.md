# Hasura Permissions (Role: user)

## chats
- select / insert / update / delete
- Row check:
  ```json
  { "user_id": { "_eq": "X-Hasura-User-Id" } }
  ```
- Insert preset:
  - Column: `user_id` → from session variable `X-Hasura-User-Id`

## messages
- select row check (via relationship to chat):
  ```json
  { "chat": { "user_id": { "_eq": "X-Hasura-User-Id" } } }
  ```
- insert row check:
  ```json
  { "chat": { "user_id": { "_eq": "X-Hasura-User-Id" } } }
  ```
- update/delete same as above (optional).
