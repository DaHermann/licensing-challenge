# Licensing Cloud Challenge

Cloud licensing system with quota control (`maxApps` and `maxExecutionsPer24h`) and 24-hour sliding window.

---

## Quick Start

```bash
# 1. Install dependencies (IMPORTANT: uses Prisma 5.22.0)
npm install

# 2. Generate Prisma client
./node_modules/.bin/prisma generate

# 3. Build
npm run build

# 4. Start PostgreSQL + Redis
docker compose up -d postgres redis

# 5. Run migrations + seed
./node_modules/.bin/prisma migrate dev --name init
./node_modules/.bin/prisma db seed

# 6. Start API
node dist/main.js
```

API runs at `http://localhost:3000/api`

---

## Important: Prisma Version

This project uses **Prisma 5.22.0** (the last version that supports `datasource url` in schema).

**Never use `npx prisma`** — it downloads the latest version which breaks compatibility. Always use:

```bash
./node_modules/.bin/prisma generate
./node_modules/.bin/prisma migrate dev
./node_modules/.bin/prisma db seed
```

---

## Architecture

| Component | Technology | Why |
|-----------|-----------|-----|
| API | NestJS 10 | Modular, Guards, DI |
| Database | PostgreSQL 16 | ACID, Serializable transactions |
| Cache | Redis 7 | Atomic operations, Sorted Sets |
| ORM | Prisma 5.22.0 | Type-safe, migrations |
| Auth | JWT (passport-jwt) | Signed server-side |

---

## Endpoints

### Create License
```http
POST /api/licenses
Content-Type: application/json

{
  "tenantId": "acme",
  "maxApps": 2,
  "maxExecutionsPer24h": 100,
  "validFrom": "2025-11-01T00:00:00Z",
  "validTo": "2025-12-01T00:00:00Z",
  "status": "ACTIVE"
}
```
Response includes `token` — save it for subsequent requests.

### Register Application
```http
POST /api/apps/register
Authorization: Bearer <TOKEN>
Content-Type: application/json

{ "name": "MyApp" }
```

### Start Job
```http
POST /api/jobs/start
Authorization: Bearer <TOKEN>
Content-Type: application/json

{ "jobId": "<JOB_UUID>" }
```

### Finish Job
```http
POST /api/jobs/finish
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "jobId": "<JOB_UUID>",
  "status": "COMPLETED"
}
```

---

## Test Scenario

```bash
# 1. Create license
curl -X POST http://localhost:3000/api/licenses \
  -H "Content-Type: application/json" \
  -d '{"tenantId":"acme","maxApps":2,"maxExecutionsPer24h":100,"validFrom":"2025-11-01T00:00:00Z","validTo":"2025-12-01T00:00:00Z","status":"ACTIVE"}'

# 2. Register 2 apps (both accepted)
curl -X POST http://localhost:3000/api/apps/register \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"App 1"}'

curl -X POST http://localhost:3000/api/apps/register \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"App 2"}'

# 3. 3rd app → REJECTED (403)
curl -X POST http://localhost:3000/api/apps/register \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"App 3"}'

# 4. Execute 100 jobs (accepted), 101st → REJECTED (403)
```

---

## Technical Choices

### Atomicity for `maxApps`
PostgreSQL `SELECT FOR UPDATE` with `Serializable` isolation level. The transaction locks the tenant row, preventing concurrent reads until commit.

### Sliding Window for `maxExecutionsPer24h`
Redis Sorted Set (ZSET) with atomic pipeline:
1. `ZREMRANGEBYSCORE` — remove executions older than 24h
2. `ZCARD` — count remaining executions
3. `ZADD` — add current execution if under quota

### JWT Security
- Signed with HS256, server-side secret only
- Claims include: `tenantId`, `maxApps`, `maxExecutionsPer24h`, `validFrom`, `validTo`, `status`
- Verified at every request: signature, dates, status

---

## Docker Compose

```bash
# Start everything with one command
docker compose up
```

This starts PostgreSQL, Redis, and the API container.

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection URL | `postgresql://licensing:licensing_secret@localhost:5432/licensing_db?schema=public` |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `JWT_SECRET` | Secret for signing JWTs | *(required in production)* |
| `PORT` | API port | `3000` |
