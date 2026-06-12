# Git AI Agent Era - Course Repo

TypeScript + Express API example project used in the Pluralsight [Git in the AI Era](https://www.pluralsight.com/courses/git-ai-agent-era) course.

Author: [Markus Neuhoff](https://www.pluralsight.com/authors/markus-neuhoff)

## Prerequisites

- Node.js 20+
- npm 10+

## Install Dependencies

```bash
npm install
```

## Configure Database

```bash
npx prisma generate
```

## Run the Code

Start the development server:

```bash
npm run dev
```

The app runs at `http://localhost:4000` by default.

Useful routes:

- `GET /` health response
- `GET /api/items`
- `GET /api/customers`
- `GET /api/orders`

## Run Tests

Run the full test suite with coverage:

```bash
npm test
```

Jest is configured to run all `*.test.ts` files under `src/`. Service files are excluded from code coverage.

## Other Scripts

```bash
npm run typecheck
npm run lint
```
