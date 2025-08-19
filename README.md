Agentic E‑commerce Wrapper

High-level scaffold for a SaaS that ingests merchant catalogs (CSV), exposes read‑only MCP-style tools, auto‑publishes Agents.md, and surfaces analytics and recommendations.

Stack
- Frontend: SolidJS + SolidStart (SSR), Tailwind, Radix UI, TanStack Query, Zod
- Backend: Node.js + TypeScript, Fastify, Pino, OpenAI, Drizzle ORM
- Auth: Cognito Hosted UI (session cookie) — pluggable; Clerk can be swapped
- Data: Postgres (RDS), Redis (ElastiCache)
- Infra: ECS Fargate behind CloudFront + WAF; S3 for CSV and Agents.md; SQS + Lambda for ingestion + email; SES for mail
- Edge: Cloudflare in front of static marketing site
- Ops: CloudWatch + X-Ray, Sentry, AWS CDK (TS), GitHub Actions (OIDC)

Apps & Packages
- apps/web: SolidStart app (marketing + dashboard)
- apps/api: Fastify service (auth callback, ingestion, MCP, Agents.md)
- packages/db: Drizzle ORM schema and DB client
- packages/shared: Zod schemas and shared types
- infra/cdk: AWS CDK stacks (skeleton)

Quick start
1) Install deps: `npm i`
2) Start API: `npm run dev:api` (see apps/api/.env.example)
3) Start Web: `npm run dev` (see apps/web/.env.example)

Notes
- MCP endpoints are exposed over HTTP as read‑only routes and documented in Agents.md.
- Domain verification uses SES link to admin@<domain>. On success, the service publishes Agents.md to S3/CloudFront and marks endpoints discoverable.

