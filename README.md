# my-ex-auth-service

Auth / IAM microservice for Experience Review platform. **Node.js + NestJS.**

## Stack

- Node.js 20
- NestJS 10
- TypeORM + PostgreSQL
- JWT (Passport)

## Endpoints

- `GET /health` — health check
- `POST /auth/login` — sign in (body: `{ "username", "password" }`). Returns `{ user: { id, username }, token }` or 401.
- `POST /auth/register` — sign up (body: `{ "username", "password" }`). Returns `{ user: { id, username }, token }` or 409 if username taken.
- `POST /auth/logout` — sign out (optional; client discards token). Returns 200.

## Run locally

```bash
npm install
# Start Postgres (e.g. docker run -d -p 54321:5432 -e POSTGRES_PASSWORD=postgres postgres:16-alpine)
export DB_HOST=localhost DB_PORT=54321 DB_USER=postgres DB_PASSWORD=postgres DB_NAME=auth_db JWT_SECRET=your-secret
npm run start:dev
```

The `users` table uses `username` (unique) and `password_hash`; with `synchronize: true` (default in dev) TypeORM will create/update the schema. For an existing DB that had `email`, drop the old table or run a migration to rename the column.

## Docker Compose (service + DB)

```bash
docker compose up --build
# Service: http://localhost:3001
```

## Kubernetes

```bash
kubectl apply -f k8s/
# Apply DB first if using in-cluster DB: kubectl apply -f k8s/db-deployment.yaml
# Then: kubectl apply -f k8s/deployment.yaml k8s/service.yaml
```

## Env vars

| Variable    | Default | Description   |
|------------|---------|---------------|
| PORT       | 3001    | Server port   |
| DB_HOST    | localhost | Postgres host |
| DB_PORT    | 5432    | Postgres port |
| DB_USER    | postgres | DB user       |
| DB_PASSWORD| postgres | DB password   |
| DB_NAME    | auth_db | Database name  |
| JWT_SECRET | -       | JWT signing key |
