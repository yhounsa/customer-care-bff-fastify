# customer-care-bff-fastify

Small Fastify BFF for customer care agents. In-memory customers & orders behind a JWT-protected API.

## Stack

Node 22, Fastify 5, TypeScript 5 (ESM), `@fastify/jwt`, `@fastify/env`, `@fastify/swagger`, AJV, Pino. Tests via `node:test` + `app.inject()`.

## Setup

```bash
cp .env.example .env     # set JWT_SECRET
npm install
npm run dev
```

Server listens on `http://localhost:3000`. Swagger UI on `/docs`.

## Endpoints

- `GET  /health`
- `POST /auth/token` — dev helper, signs a JWT from `{sub, role}` (no prod use)
- `GET  /customers/:id` — JWT
- `GET  /customers/:id/orders` — JWT
- `POST /orders/:id/cancel` — JWT (admin)

## Env

| Var | Default | |
|---|---|---|
| `JWT_SECRET` | — | required |
| `PORT` | `3000` | |
| `HOST` | `0.0.0.0` | |
| `LOG_LEVEL` | `info` | |
| `NODE_ENV` | `development` | |

## Test data

`c1` Alice Martin, `c2` Bob Dupont. Orders `o1` (c1, shipped), `o2` (c1, pending), `o3` (c2, delivered). Run `npm run seed` to dump this.

## Smoke test

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/auth/token \
  -H 'Content-Type: application/json' \
  -d '{"sub":"admin-1","role":"admin"}' | jq -r .token)

curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/customers/c1
curl -X POST -H "Authorization: Bearer $TOKEN" http://localhost:3000/orders/o2/cancel
```

## Commands

```
npm run dev        # watch mode
npm run build      # tsc → dist/
npm start          # run dist/server.js
npm test           # unit tests
npm run test:e2e   # e2e
npm run lint       # tsc --noEmit
```

## Docker

```bash
docker build -t customer-care-bff-fastify .
docker run -p 3000:3000 -e JWT_SECRET=change-me customer-care-bff-fastify
# or
JWT_SECRET=change-me docker compose up --build
```
