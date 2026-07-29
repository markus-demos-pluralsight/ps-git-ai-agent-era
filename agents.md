# AGENTS.md

This file gives coding agents the project context needed to make safe, correct changes quickly.

## Project overview

- This project is an unauthenticated API representing items (and their categories and reviews), customers, and customer orders. 
- Stack: TypeScript, Express 5, Prisma 7, SQLite, Zod 4, Jest 30.
- Entry point: `src/index.ts`.
- API routes are mounted from `src/features/routes.ts`.
- Middleware lives in `src/middleware`.
- Prisma schema and migrations are in `prisma/`.
- Swagger JSON is generated and served by the app (`/api-docs.json`, `/api-docs`).

## Build and test commands

- Install dependencies: `npm install`
- Run dev server: `npm run dev`
- Run tests with coverage: `npm test`
- Type-check only: `npm run typecheck`
- Lint and auto-fix: `npm run lint`
- Generate Swagger docs: `npm run docs:generate`
- Generate Prisma client and run seed: `npm run db:seed`

## Code style guidelines

- Language: TypeScript with `strict` mode enabled.
- Keep source files under `src/`.
- Follow existing import style for each file (some files use spaced braces, some do not). Do not reformat unrelated lines.
- Prefer explicit types at module boundaries (service/router interfaces, middleware payloads).
- Use Zod schemas for request validation in routers via `validate(...)` middleware.
- Keep route handlers thin; place business/data logic in service modules under each feature.
- Respect existing ESLint rules. Note: test files allow `any`.
- if new data types are created, the database should be seeded with a few examples and then assigned to the related entities at random. Existing data should be reused, not deleted. Each seed should be a separate function called from the main function in the seed file.

## Testing instructions

- Run full suite before finishing: `npm test`.
- Tests are Jest `*.test.ts` files under `src/`.
- When changing behavior, add or update focused tests near the modified feature:
  - `src/features/**/*.test.ts`
  - `src/middleware/*.test.ts`
- For API changes, verify both happy-path and error-path responses.
- Keep coverage healthy; service files may be excluded from coverage by config.

## Security considerations

- Do not hardcode secrets or credentials. Use environment variables.
- `PORT` is required at runtime; fail fast if missing.
- Treat all request input as untrusted; validate through Zod schemas before business logic.
- Preserve centralized error handling and avoid leaking stack traces in responses.
- Be careful with database-changing operations in seeds/migrations; avoid destructive data changes unless explicitly requested.
- Do not commit generated database artifacts or environment-specific secrets.

## Extra instructions

- Prefer minimal, targeted diffs over broad refactors.
- If Prisma models or migrations change, ensure Prisma client generation still works.
- If route contracts change, update Swagger generation path and related tests.
- Keep this file current as commands, conventions, or architecture evolve.
- Enable pre-commit hook by running `git config core.hooksPath git-tools`
- This codebase uses conventional commits. Enable commit template by running `git config commit.template git-tools/git-commit-template.txt`