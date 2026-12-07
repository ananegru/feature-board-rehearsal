# Feature Board

Customers post product ideas and upvote them. The product manager sets a status on each idea (Open, Planned, In progress, Shipped, Declined), and the product Slack channel gets an alert when an idea ships.

This is the starter for [Scenario 9](../../docs/scenario-9-feature-request-board.md). It is a deliberately small skeleton: the features arrive through Wayfinder decisions, tickets and Copilot agents during the demo.

## What is already here

| Path | Why it is here |
|---|---|
| `src/app.js`, `src/server.js` | Express app with `GET /api/health` and static files from `public/` |
| `public/index.html` | Placeholder board page |
| `tests/api/` | API tests with `node:test` and supertest |
| `tests/e2e/` | Playwright end-to-end tests |
| `.github/copilot-instructions.md` | Stack, commands and conventions every agent reads |
| `.github/workflows/copilot-setup-steps.yml` | Pre-installs dependencies for the Copilot cloud agent |
| `.github/workflows/ci.yml` | Lint, API tests and E2E tests on every pull request |
| `.env.example` | Names of the secrets the app reads. Values stay out of git |

## Run it

```bash
npm install
npx playwright install chromium
npm start           # http://localhost:3000
npm run lint
npm test
npm run test:e2e
```

Requires Node.js 22.13 or later (uses the built-in `node:sqlite` module once storage lands).
