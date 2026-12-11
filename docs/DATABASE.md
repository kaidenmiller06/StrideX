# StrideX Database ERD

This ERD shows the relationships between the main app entities in the StrideX database. better-auth manages multiple other tables for user accounts, sessions, and email verification, but only the `user` table is shown here since it is the primary table for user information.

```mermaid
erDiagram
    user ||--o| profile : "has"
    profile ||--o{ connection : "requests (requester_id)"
    profile ||--o{ connection : "receives (recipient_id)"
    connection ||--o{ message : "contains"
    profile ||--o{ message : "sends"
    profile ||--o{ store : "sells"
    profile ||--o{ event : "creates"

    user {
        text id PK
        text name
        text email
        boolean emailVerified
        text image
        timestamptz createdAt
        timestamptz updatedAt
    }

    profile {
        text user_id PK, FK
        text username UK
        text bio
        text[] tags
        timestamptz created_at
    }

    connection {
        uuid id PK
        text requester_id FK
        text recipient_id FK
        text status "pending | accepted"
        timestamptz created_at
        timestamptz responded_at
    }

    message {
        uuid id PK
        uuid connection_id FK
        text sender_id FK
        text text "1-500 chars"
        timestamptz created_at
    }

    store {
        uuid id PK
        text image "R2 key or URL"
        text name
        text description
        text seller_id FK
        timestamptz created_at
    }

    event {
        uuid id PK
        text title
        date date
        double lat
        double lng
        text description
        text[] tags
        text creator_id FK
        timestamptz created_at
    }
```