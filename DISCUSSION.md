
## Setup GIT repo:
 Initialized the git repo. Noticed .env was not ignored by .gitignore. Entry added. If this had been left as is, production keys could have been leaked into the git repo. `.env.example` was added

## Section 1: Baseline

Before changing anything I ran lint and the type check.

- Lint failed with two missing `key` props in `page.tsx`, and warned that TypeScript 5.9.3 is newer than the lint tooling supports.
- The type check found 18 errors with three causes: untyped state (`useState([])`), a fake database object returned when `DATABASE_URL` is missing, and missing types and null checks.
- `npm install` reported 21 vulnerabilities (2 critical). I did not run `npm audit fix --force`, because it can upgrade major versions and break the app.

In Section 1 I will fix only what is needed to get a passing baseline. The search and UI bugs belong in Section 3.

## Section 1: Page type and lint fixes

I fixed what was needed to get `page.tsx` passing lint and the type check.

- Added a `Destination` type matching the API response. I wrote it by hand because the seed data has no `id`, so the database row type does not fit yet. I will revisit this when the API reads from the database.
- Replaced `innerHTML` with React state. The type error was only about `null`, but writing user input as HTML was also an XSS risk.
- Converted the budget to a string before searching it, because numbers have no `includes` method.
- Used the destination name as the row key. It is unique in the current data, but a database ID would be better.

Lint passes. Two type errors remain in the seed route, caused by the database fallback object. The other search and UI bugs are left for Section 3.

## Section 1: Database setup fails fast

`src/db/index.ts` returned a fake database object when `DATABASE_URL` was missing. It hid a configuration mistake and caused type errors in the seed route. I replaced it with an error that names the missing variable.

The tradeoff is that the app and build now need `DATABASE_URL` to be set, including in CI.

After this and the page fixes, the type check, lint and build all pass.

## Section 1: Pin Node version

I added `.nvmrc` and an `engines` field so local machines and CI use the same Node version. I chose 24, the version I developed and tested on. It is stricter than Next.js requires.

## Section 1: Lint tooling upgrade

Lint warned that TypeScript 5.9 was newer than its tooling supported. I upgraded `eslint-config-next` to match the installed `next` version instead of pinning an older TypeScript. This removed the warning and fixed the version mismatch. Lint, type check and build pass.

## Section 1: Formatting

I added Prettier with its default settings, so there is nothing to debate about style, and `eslint-config-prettier` so lint and formatting don't conflict. The reformat is in its own commit so it doesn't hide real changes. `.gitattributes` keeps line endings as LF, so the format check behaves the same on Windows and in CI.

## Section 1: Local database

I added Docker Compose for Postgres so every developer gets the same database with one command. It uses host port 5440 to avoid clashing with a locally installed Postgres. The credentials are for local development only.

## Section 1: Tests

I added Vitest and one test for the database configuration check, since that is the behavior I changed. It needs no running database, so it is fast and works in CI. API and UI tests will come with those sections.

## Section 1: CI

I added a GitHub Actions workflow that runs on every push and pull request: format check, lint, tests, build and type check. The build needs `DATABASE_URL`, so CI sets a placeholder; nothing connects to a database. Type checking runs after the build because the build generates types the check includes.


## Section 2: Schema and migrations

I made cost level a Postgres enum and added a unique constraint on name and country, so the database rejects bad or duplicate rows. I kept activities as `jsonb` typed as a list of strings. A separate table would be cleaner for filtering and reporting, but is more than this data needs. The migration is committed so everyone builds the same table.

## Section 2: Seeding

I replaced `POST /api/seed` with `npm run db:seed`. The endpoint had no authentication and deleted every row, so anyone who could reach the app could wipe the data. The script updates rows matched on name and country, so it is safe to run again. I also replaced the random activities with fixed ones, so filter results are repeatable.

**Key files:** `src/db/seed/run.ts`, `src/db/seed/destinations.ts`

## Section 2: API

`GET /api/destinations` now reads from the database. Filtering, sorting and pagination happen in SQL, and Zod validates the input. I used page numbers because they are simple and enough for this data size; cursors would suit a large or fast-changing table.

While building the activity filter I found that `jsonb` values were being stored as strings, because Drizzle and postgres.js both converted them to JSON. Reading them back hid the problem. I fixed it in one shared client and added a database test.

The page temporarily requests 50 results because it still searches in the browser.

**Key files:** `src/app/api/destinations/route.ts`, `src/db/destinations.ts`, `src/lib/destinationQuery.ts`, `src/db/client.ts`


## Section 3: Structure and search

I split the single page into small components and a data hook. Search and page number live in the URL, so refresh, Back and shared links work. Typing is delayed by 300 ms and replaces the history entry, while page changes add one. The hook cancels the previous request so an old response cannot overwrite a newer one. I used cards because a seven-column table was hard to read on a phone.

**Key files:** `src/components/destinations/`, `src/lib/urlParams.ts`

## Section 3: Filters and sorting

I added filters for region, cost level, activity and budget, plus sorting. Region and activity options come from a small endpoint, so the page has no hand-copied lists. Choosing from a dropdown adds a history entry, while typing replaces it. The budget fields accept whole numbers only, and an impossible range shows a message.

**Key files:** `src/components/destinations/Filters.tsx`, `src/components/destinations/useDebouncedInput.ts`, `src/app/api/destinations/filters/route.ts`

## Section 3: States, formatting and UI tests

A failed load now offers Retry, and an empty result says so. I formatted budgets as US dollars, which is an assumption because the data has no currency. I added component tests for formatting, the empty state and retry, with the network mocked.

## Section 3: UI bugs fixed

- Search is no longer case-sensitive.
- The old Reset button left the typed text in the box. "Clear all" now clears it.
- Inputs now have labels, and the table with invalid header markup is gone.
- Found in testing: an impossible budget range showed "Could not load", and one result read "1 destinations". Both are fixed.

Search now matches name and country only. Region, cost level, activity and budget have their own controls, which are more precise than one text box.

## What I'd do next

- A detail page for each destination, and images.
- Multi-select filters.
- Reload the filter options on Retry; today only the results reload.
- End-to-end browser tests.
- Cursor pagination if the data grows large or changes often.

**Key files:** `src/components/destinations/DestinationBrowser.test.tsx`, `vitest.config.mts`