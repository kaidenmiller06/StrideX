<img src="./src/assets/branding/logo.svg" alt="StrideX Logo" width="200"/>

![Version](https://img.shields.io/github/package-json/v/kaidenmiller06/StrideX?color=32ab2d&label=Version)
![TypeScript](https://img.shields.io/github/package-json/dependency-version/kaidenmiller06/StrideX/dev/typescript?logo=typescript&logoColor=white&color=3178C6&label=TypeScript)
![React](https://img.shields.io/github/package-json/dependency-version/kaidenmiller06/StrideX/react?logo=react&logoColor=white&color=61DAFB&label=React)
![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933.svg?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-13%2B-336791.svg?logo=postgresql&logoColor=white)

**StrideX** is a web application that allows runners to connect with each other, learn about community events, and share items they want to give away or sell.

Production App: [StrideX](https://stridex-production.up.railway.app)

## ✨ Main Features

- **Profiles**: create a customizable profile with a bio, tags, and avatar
- **Connections**: send, accept, and manage connection requests with other users
- **Messages**: real-time chat with your connections
- **Events**: post and browse community events on a calendar and map
- **Store**: list and browse items for sale or giveaway

## 🛠️ Installation & Setup

### Prerequisites

Make sure you have the following installed on your system:

- [Node.js](https://nodejs.org/en) (v16 or higher)
- [PostgreSQL](https://www.postgresql.org/) (v13 or higher)

You also will need to setup the following services:

- [Better Auth](https://betterauth.com/) for authentication
- [Cloudflare R2](https://developers.cloudflare.com/r2/) for bucket file storage

### Step 1: Clone the repository

Open your terminal and run the following commands to clone the repository and navigate into the project directory:

```bash
git clone https://github.com/kaidenmiller06/StrideX.git
cd StrideX
```

### Step 2: Setup environment variables

Create a `.env` file in the root directory of the project and add the following environment variables:

```
DATABASE_URL=postgresql://<username>:<password>@<host>:<port>/<database>
BETTER_AUTH_SECRET=<your_secret_key>
BETTER_AUTH_URL=<your_app_url>
R2_ACCOUNT_ID=<your_cloudflare_account_id>
R2_ACCESS_KEY_ID=<your_cloudflare_r2_access_key_id>
R2_SECRET_ACCESS_KEY=<your_cloudflare_r2_secret_access_key>
R2_BUCKET=<your_cloudflare_r2_bucket>
R2_PUBLIC_URL=https://pub-<your_cloudflare_account_id>.r2.dev
```

### Step 3: Install dependencies

Install the required dependencies with npm by running the following command in the project root directory:

```bash
npm install
```

### Step 4: Initialize the database

(Optional) Run the database reset script to clear all tables to reinitialize the database:

```bash
psql "$DATABASE_URL" -f server/db/reset.sql
```

Create better-auth tables:

```bash
npx @better-auth/cli migrate
```

Create the app tables:

```bash
psql "$DATABASE_URL" -f server/db/schema.sql
```

### Step 5: Run the app

Build the app into the `dist` folder:

```bash
npm run build
```

Start the app:

```bash
npm run start
```

Open your browser and navigate to `http://localhost:3000` to view the app.

## 🧰 Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router
- **Backend:** Node.js, Express, Socket.IO
- **Database:** PostgreSQL
- **Auth:** Better Auth
- **Storage:** Cloudflare R2 (S3-compatible)
- **Maps & calendar:** Leaflet / OpenStreetMap, react-calendar
- **Deployment:** Railway

## 📁 Project Structure

```text
StrideX/
├── dist/               # build output (generated)
├── docs/               # API reference, database schema, mockups, user stories
├── public/             # static assets (favicon)
├── server/             # Express API and Socket.IO
│   ├── db/             # schema.sql, reset.sql, Postgres connection
│   ├── middleware/     # auth and request handling
│   ├── queries/        # SQL queries for each resource
│   └── routes/         # Express routes for each resource
└── src/                # React frontend
    ├── assets/         # logo, hero image, etc.
    ├── components/     # sections (pages), ui (reusable), guards (route protection)
    ├── hooks/
    ├── lib/            # auth client, socket, API helpers
    ├── scripts/        # utilities (geocoding, time formatting)
    └── types/
```

## 🗃️ Database

The StrideX database is built on PostgreSQL and uses the following tables:

- `user`: stores user information
- `profile`: stores user profile information
- `connection`: stores connection status/requests between users
- `message`: stores messages between users
- `store`: stores items for sale or giveaway
- `event`: stores community event information

See the full [Database ERD](./docs/DATABASE.md) for a visual representation of the database schema.

## 🔌 API

StrideX exposes a REST API under `/api`, managed with a session cookie from Better Auth.

| Resource | Base path |
|---|---|
| Profile | `/api/profile` |
| Connection | `/api/connection` |
| Message | `/api/message` |
| Event | `/api/event` |
| Store | `/api/store` |
| User | `/api/me` |

See the full [API reference](./docs/API.md) for request/response formats and status codes.

## ⌛ Future Development

- Better way to find and connect with other users (search, recommendations, etc.)
- Add a "forgot password" flow for users who lose access to their email
- Google, Microsoft, Apple, etc. login options
- More mobile-friendly design and accessibility improvements
- Fork StrideX-Training into this repo to add training plans and progress tracking