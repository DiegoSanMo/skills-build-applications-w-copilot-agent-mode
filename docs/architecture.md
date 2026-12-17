# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Build accessible React route components in `octofit-tracker/frontend/src/components`, fetch data through `src/api/client.ts`, and render loading, empty, success, and error states.
- Logic tier decision: Keep Express routes thin and put validation and domain behavior in `octofit-tracker/backend/src/services/octofitService.ts`, with deliberate 4xx responses for invalid input.
- Data tier decision: Define required Mongoose fields and relationships in `octofit-tracker/backend/src/models`, and use stable upserts plus membership reconciliation in `src/scripts/seed.ts`.
- Activity tracking approach: Validate `userId` and `teamId` as ObjectIds that reference existing records, require a valid type and positive minutes, compute points, set `occurredAt`, and store the activity.
- Team management approach: Reject teams without a required name and preserve submitted `name`, `mascot`, and member IDs when creating or listing teams.
- Leaderboard approach: Aggregate activity points by team, sort totals from highest to lowest, and assign a 1-based rank to each team.
- Workout suggestions approach: Find the seeded user by email, inspect their recent activity and fitness goal, match the first workout to that pattern, include an explanatory reason, and return 404 for an unknown email.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — Fails if Mongoose fields/defaults or seed records and idempotency are incomplete.
- API command: `npm run test:api --prefix octofit-tracker/backend` — Fails if route behavior, validation, leaderboard aggregation, or workout matching does not satisfy the API contract.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — Fails if pages do not fetch through the shared client or do not expose loading, empty, success, and accessible error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — Fails on TypeScript or build configuration errors after the data and logic tiers are implemented.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — Fails on React, TypeScript, or Vite configuration errors after the presentation tier is implemented.
