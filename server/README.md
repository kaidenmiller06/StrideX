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

# StrideX REST API

Base URL: `/api`. All request and response bodies are JSON.
Authentication uses a session cookie from better-auth (`/api/auth/*`).
Errors always look like `{ "error": "message" }`.

## Connection
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /api/connection | Yes | All of the current user's connection |
| POST | /api/connection/:recipientId | Yes | Send a connection request |
| PATCH | /api/connection/:requesterId | Yes | Accept a pending connection request |
| DELETE | /api/connection/cancel/:requesterId | Yes | Cancel a pending connection request |
| DELETE | /api/connection/reject/:requesterId | Yes | Reject a pending connection request |
| DELETE | /api/connection/remove/:otherId | Yes | Remove an accepted connection |

`:recipientId`, `:requesterId` and `:otherId` are user ids (`profile.userId`), not usernames.

### GET /api/connection
200 `{ "connections": [{ "id", "status", "requesterId", "recipientId", "userId", "username", "name", "image", "lastMessage", "lastMessageTime", "lastMessageSenderId" }] }`
where `userId`, `username`, `name` and `image` describe the *other* user.

### POST /api/connection/:recipientId
Requires the caller to have a profile. If the recipient already sent you a request, this
accepts it instead of creating a new one.

| Status | Body | Meaning |
|---|---|---|
| 201 | `{ "status": "pending" }` | Request created |
| 200 | `{ "status": "accepted" }` | Their pending request to you was accepted |
| 409 | `{ "error", "status": "pending" }` | You already sent a request |
| 409 | `{ "error", "status": "accepted" }` | Already connected |
| 400 | `{ "error" }` | Missing id, or you tried to connect with yourself |
| 403 | `{ "error" }` | You have no profile |
| 404 | `{ "error" }` | Recipient has no profile |
| 401 | `{ "error" }` | Not logged in |

### PATCH /api/connection/:requesterId
200 `{ "status": "accepted" }`, 404 no pending request from that user, 401 not logged in.

### DELETE /api/connection/cancel/:requesterId, DELETE /api/connection/reject/:requesterId, DELETE /api/connection/remove/:otherId
204 no body, 404 no matching pending or accepted connection, 401 not logged in.

## Event
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /api/event | No | Get all events |
| POST | /api/event | Yes | Create a new event |
| DELETE | /api/event/:id | Yes | Delete a specific event |

### GET /api/event
200 `{ "events": [{ "id", "title", "date", "lat", "lng", "description", "tags", "creatorId" }] }`

### POST /api/event
Request body:
```json
{ "title": "5K Run", "date": "2024-06-01", "lat": 37.7749, "lng": -122.4194, "description": "A fun run for everyone!", "tags": ["5K", "fun"] }
```

Responses: 201 `{ "event": {...} }`, 400 `{ "error" }` for missing or invalid fields, 401 not logged in, 403 no profile.

### DELETE /api/event/:id
204 no body, 404 not found or not owned by you, 401 not logged in

## Message

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /api/message/:username | Yes | Retrieve the last 50 messages for a user |
| POST | /api/message/:username | Yes | Send a message to a user |

### GET /api/message/:username
200 `{ "messages": [{ "id", "senderId", "text", "createdAt" }] }`, 401 not logged in, 404 not found.

### POST /api/message/:username
201 `{ "message": { "id", "senderId", "text", "createdAt" } }`, 401 not logged in, 404 not found.

## Profile

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /api/profile/me | Yes | Current user's profile and account |
| PUT | /api/profile/me | Yes | Create or update current user's profile |
| GET | /api/profile/:username | No | Public profile and account by username |

### GET /api/profile/me
200 `{ "profile": {...} | null }`, 401 not logged in.

### PUT /api/profile/me
Request body:

```json
{ "username": "johndoe", "bio": "It's clobberin' time!", "tags": ["Track", "5K", "10K"], "image": "<base64-encoded-image>" }
```

Responses: 200 `{ "profile": {...} }`, 400 `{ "error": "Invalid image format" }`, 401 not logged in,
409 username taken, 422 invalid input.

### GET /api/profile/:username
200 `{ "profile": {...}, "connectionStatus": ... }`, 404 not found.

`connectionStatus` is `"none"`, `"outgoing"` (you sent a request), `"incoming"` (they sent
you one) or `"connected"`. It is `null` when logged out or viewing your own profile.

A profile looks like:

```json
{ "userId": "...", "username": "johndoe", "name": "John Doe", "image": null, "bio": "...", "tags": ["5K"] }
```

## Store

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /api/store | No | Get all store items |
| POST | /api/store | Yes | Create a new store item |
| DELETE | /api/store/:id | Yes | Delete a store item |

### GET /api/store
200 `{ "items": [{ "id", "image", "name", "description", "sellerId", "username" }] }`

### POST /api/store
`multipart/form-data`

| Field | Type | Notes |
|---|---|---|
| image | file | Required. JPEG, PNG or WebP, max 5 MB. Resized to fit within 1024×1024 and stored as WebP |
| name | string | Required |
| description | string | Optional |

Responses: 201 `{ "item": {...} }`, 422 `{ "error" }` for a missing or unreadable image or a missing name,
401 not logged in, 403 no profile, 500 upload failed.

### DELETE /api/store/:id
204 no body, 404 not found or not owned by you, 401 not logged in

## User

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | /api/me | Yes | Current user's account |
| DELETE | /api/me | Yes | Delete the current user's profile, connections, and account |

- GET 200 `{ "account": {...} }`, 401 not logged in
- DELETE 204 or 200, 401 not logged in