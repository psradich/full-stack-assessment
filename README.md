
## Guidelines

- **Time** — Please limit yourself to 3–4 hours of focused work. We want to see what you can accomplish in a realistic window, not how many hours you can pour in.

- **AI Tools** — Please refrain from using AI-assisted coding tools for this assignment. Project Expedition is an AI-forward company and we use these tools daily. However, we also value deep understanding. There will be a short live coding exercise during the technical interview where we'll explore your work together.

- **DISCUSSION.md** — As you work, keep notes in a `DISCUSSION.md` file. Document your thought process, tradeoffs, and any decisions worth calling out. This is as important as the code.

---

This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

```bash
npm i
npm run dev
```

A PostgreSQL database connection can be configured via `.env`. See the schema in `src/db/` and the seed endpoint at `/api/seed` for details.

---

## Assignment

This app is a simple tool for browsing travel destinations offered by Project Expedition. It was built quickly as a prototype and it shows. Your job is to take it from here — make it something you'd be comfortable owning in production.

Use a **branch-per-section** workflow. Create a new branch for each section below and open a PR (or be ready to walk through your commits).

### Section 1: Project Setup

This project is missing the development infrastructure a real codebase needs. Set it up the way you would for a team.

### Section 2: Database & API

The API layer needs work. The app should be backed by a real database with a properly designed API. Think about how a production API should handle querying, filtering, and edge cases.

### Section 3: User Interface

Review the existing UI code. There are bugs, structural issues, and missing functionality. Improve it to the standard you'd expect from a production application. The UI should give users a good experience browsing and finding destinations.

---

## What We're Looking For

- **Judgment** — Can you assess existing code, identify what matters, and prioritize?
- **Code quality** — Clean, readable, well-organized code.
- **Full-stack thinking** — Comfortable across the database, API, and UI layers.
- **Communication** — Your DISCUSSION.md and commit messages tell us how you think and work.

Good luck. Show us what you've got.

---

## Submission

When you are finished, please submit one of the following:

1. A **zip file** of your completed project
2. A **link to your GitHub repo**

If your repo is private, add [sferg989](https://github.com/sferg989) as a collaborator so we can view it.

Please send your submission to:
- steve@projectexpedition.com
- eunice@projectexpedition.com


---

## Development setup

You need Node 24 (see `.nvmrc`) and Docker.

```bash
npm ci
cp .env.example .env   # skip if you already have a .env
docker compose up -d   # Postgres on localhost:5440
npm run dev            # http://localhost:3000
```

The database starts empty. Create the table and load the sample data with:

```bash
npm run migrate:up
npm run db:seed
```

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run format` | Format the code with Prettier |
| `npm run format:check` | Check formatting without changing files |
| `npm run typecheck` | Check TypeScript types |
| `npm test` | Run the tests |
| `npm run generate` | Create a migration from schema changes |
| `npm run migrate:up` | Apply migrations |
| `npm run db:seed` | Load or refresh the sample destinations |

CI runs the format check, lint, tests, build and type check on every push and pull request.

`npm test` runs the tests that need no database. `npm run test:db` runs the API tests against a migrated and seeded database.

### API

`GET /api/destinations`

| Parameter | Description |
| --- | --- |
| `search` | Part of a name or country, ignoring case |
| `region` | Exact region name |
| `costLevel` | `Budget`, `Moderate`, `Premium` or `Luxury` |
| `activity` | Exact activity name |
| `minBudget`, `maxBudget` | Average daily budget range |
| `sort` | `name` (default), `averageDailyBudget` or `annualVisitors` |
| `order` | `asc` (default) or `desc` |
| `page`, `pageSize` | Defaults 1 and 12; `pageSize` is at most 50 |

Returns `{ data, pagination: { page, pageSize, total, totalPages } }`. Invalid parameters return 400 with an `error.fields` list.

`GET /api/destinations/filters` returns the available `regions`, `activities` and `costLevels`.
