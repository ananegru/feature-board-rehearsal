# Copilot instructions: Feature Board

Feature Board is a small web app where customers post product ideas and upvote them. A product manager (PM) sets each idea's status, and the product Slack channel gets an alert when an idea ships.

## Stack

- Node.js 22.13 or later, ES modules (`"type": "module"`).
- Express 5 for the HTTP API. `src/app.js` exports `createApp()`; `src/server.js` only starts it.
- Storage: the built-in `node:sqlite` module (`DatabaseSync`). Do not add native database packages.
- Frontend: plain HTML, CSS and JavaScript in `public/`. No build step, no frameworks.

## Commands

| Task | Command |
|---|---|
| Install | `npm ci` |
| Run locally | `npm start` (http://localhost:3000) |
| Lint | `npm run lint` |
| API tests | `npm test` (node:test + supertest) |
| End-to-end tests | `npm run test:e2e` (Playwright, Chromium) |

Before you open or update a pull request:

- Always run `npm run lint` and `npm test`.
- Run `npm run test:e2e` only if you changed files in `public/`. CI runs the full suite on every pull request.

## Working on an issue

- Touch only the files the issue names. If you need another file, keep the change minimal.
- Write one test per acceptance criterion, then stop. Do not add features listed as out of scope.
- The issue's "Done when" line is the finish line.

## Conventions

- Read `GLOSSARY.md` for domain words (Idea, Vote, Status, Shipped Alert) and use them in code and UI.
- Read the ADRs in `docs/adr/` before you change voting, statuses or alerts.
- Put API routes under `/api`. Return JSON with clear error messages and the right status codes (400, 401, 404).
- Every new route needs an API test in `tests/api/`. Every new user flow needs a Playwright test in `tests/e2e/`.
- Keep functions small. Prefer clear names over comments.

## Secrets and safety

- Read secrets only from environment variables: `ADMIN_TOKEN`, `SLACK_WEBHOOK_URL`. List new ones in `.env.example` with an empty value.
- Never commit tokens, webhook URLs or `.env` files. Push protection will block them.
- Do not collect personal data such as emails or names from voters.
