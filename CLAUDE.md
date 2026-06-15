# pacta-admins — Claude Context

## Project
Next.js admin panel deployed on Vercel. Backend Java/Spring at `http://18.220.57.224` (HTTP, no TLS).
This app handles ONLY admin/operator functionality. The user-facing app is `pacta`.

## npm Registry
`.npmrc` pins pnpm to public registry: `registry=https://registry.npmjs.org/`

## Mixed Content Fix (implemented)
`next.config.ts` rewrites `/api/:path*` server-side to `${BACKEND_URL}/api/:path*`.
`BACKEND_URL=http://18.220.57.224` must be set in Vercel → Settings → Environment Variables (no NEXT_PUBLIC_ prefix).

## TypeScript `process` — NEVER touch tsconfig.json
Use `declare const process: { env: Record<string, string | undefined> };` locally instead.

## Auth
- Login: POST /api/auth/admin/login  { email, password }  → access_token (operator JWT)
- Token stored in `pacta_operator_token` cookie
- Header: X-Operator-Token
- JWT claims: id (operator id), role (SUPER_ADMIN|ADMIN|REVIEWER), sub (email)

## Backend naming
Jackson global SNAKE_CASE strategy — all JSON keys are snake_case (access_token, full_name, etc.)

## Roles
- SUPER_ADMIN: operator list + create new operators
- ADMIN: operator list (read-only)
- REVIEWER: pending review queue (KYC + documents approve/reject)
