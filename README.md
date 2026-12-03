# CS341 - StrideX

## Databse Setup

Requires a running PostgreSQL database and a `.env` file with the following variables:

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

1. Install dependencies:

```bash
npm install
```

2. (Optional) Run the database reset script to clear all tables to reinitialize the database:

```bash
psql "$DATABASE_URL" -f server/db/reset.sql
```

3. Create better-auth tables:

```bash
npx @better-auth/cli migrate
```

4. Create the app tables:

```bash
psql "$DATABASE_URL" -f server/db/schema.sql
```