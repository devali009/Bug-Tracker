# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Express 5 REST API for ManageBug, a role-based bug tracker, using PostgreSQL (Sequelize) and Redis (Bee-Queue). CommonJS JavaScript. The client is in `../frontend` (see `../frontend/CLAUDE.md`).

## Commands

Run everything from `backend/`; `.sequelizerc` and dotenv resolve paths from the working directory.

```bash
npm run dev                          # nodemon, port 3000 (or PORT)
node workers/emailWorker.js          # email worker, a separate process with no npm script
npx sequelize-cli db:migrate
npx sequelize-cli db:migrate:status

npx jest --runInBand --forceExit                       # all tests
npx jest tests/helpers/token.test.js --forceExit       # one file
npx jest tests/helpers/token.test.js -t "name"         # one test by name
```

`npm test` runs the suite but does not exit on its own; `--forceExit` avoids that. ESLint and Prettier run from the repository root (see `../CLAUDE.md`).

### Test database

`tests/setup.js` sets `DB_NAME` to `bug_tracker_test`. Only `tests/integration` connects to it; the other tests need no database. It is migrated separately from the development database, so after adding a migration also run:

```bash
DB_NAME=bug_tracker_test npx sequelize-cli db:migrate
```

A `column "..." does not exist` error in the integration tests means this step was missed.

### Environment

Copy `.env.example` to `.env`, and also add `JWT_REFRESH_SECRET`: it is missing from the example file, and login fails without it.

## Architecture

Requests flow through these layers:

`api/routes → api/middleware → api/controllers → api/managers → database/handlers → database/models`

- **Controllers** map HTTP to manager calls and shape responses.
- **Managers** hold the business logic: they load records, call validators, write files and trigger emails.
- **Handlers** are the only layer that runs Sequelize queries.
- **`utilities/*Util.js`** hold validation and authorization rules. They receive already-loaded records and throw on failure; `emailUtil.js` builds and queues notifications.
- **`helpers/`** wrap bcrypt and JWT.

All project, member and ticket routes are in `projectRoutes.js`, with tickets nested under `/api/projects/:projectId/tickets`.

### Errors

Throw plain objects, `throw { status, message }`, using `ErrorCodes` from `constants/`. Controllers send `message` to the client only when `error.status` is set; anything else, including `new Error(...)`, becomes a 500 with a generic message from `constants/`. There is no global error middleware, so each controller has its own try/catch.

Response shapes differ: auth endpoints include `status: 'success' | 'error'`, while project and ticket endpoints return the data directly or `{ message, ... }`. The frontend relies on both.

### Authorization

Roles are `manager`, `dev` and `qa`. `authorizeRoles` does a coarse check in the routes; ownership and membership checks happen in managers through the utilities. The code, not the README permissions table, is authoritative.

- **Projects**: managers access projects they own (`manager_id`); others need a `project_members` row.
- **Create ticket**: the owning manager, or a member QA, who is automatically set as `assigned_qa`. A developer who is a project member is required.
- **Update ticket**: the owning manager, the assigned developer or the assigned QA. A QA gets a 403 if the request contains `assigned_qa` at all.
- **Delete ticket**: the owning manager, or a member QA who created it.

The frontend repeats some of these rules (`canDeleteTicket` in `ticketHelpers.js`, `canEdit` in `TicketDetailsView.vue`).

### Auth tokens

Access tokens last 15 minutes and are sent as a Bearer header. Refresh tokens last 7 days, in an httpOnly cookie scoped to `/api/auth`. Only a SHA-256 hash of the latest one is stored, in `users.refresh_token`, and it is replaced on each login and refresh, so each user has one active session.

### Data model

- The schema is managed by migrations, not `sync()`; update the model and add a migration together.
- Import models from `database/models` (the index) when you need associations, since they are defined there.
- Bugs can be `new`, `started` or `resolved`; features `new`, `started` or `completed`. This is enforced in `TicketConstants.ALLOWED_STATUSES` and in the `Ticket` model validator. `closed` is only a list filter meaning completed or resolved.
- Ticket titles are unique per project, by database constraint.

### Uploads

`uploadImage(field)` keeps files in memory (5 MB limit) and checks both MIME type and file signature. Screenshots accept PNG/GIF; the profile `image` field also accepts JPEG. Managers write the file under `uploads/`, store its `/uploads/...` path, and clean up if the database write fails or the image is replaced.

The root `.gitignore` pattern `uploads/*` is anchored to the repository root, so files in `backend/uploads/` are **not** ignored. Avoid committing them by accident.

### Email

`emailUtil` adds jobs to the `email-notifications` queue (3 retries, exponential backoff), and the worker sends them through an auto-created Ethereal test account, logging a preview URL. Nothing reaches real inboxes. Errors while queueing are logged and do not fail the request.
