# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Vue 3 + Vite + PrimeVue client for ManageBug, a role-based bug tracker. It talks to the Express API in `../backend` (see `../backend/CLAUDE.md`). Plain JavaScript, ES modules.

## Commands

```bash
npm run dev       # Vite dev server
npm run build
npm run preview
```

There is no test runner here. ESLint and Prettier run from the repository root (see `../CLAUDE.md`).

The dev server must run on port 5173: the backend's CORS origin is hardcoded to `http://localhost:5173`. The API base URL is likewise hardcoded to `http://localhost:3000/api` in `src/services/api.js`; there are no Vite env variables.

## Architecture

Data flows `views → composables → services → api.js`:

- **`services/`**: thin Axios wrappers that return `response.data`.
- **`composables/`**: own reactive state, loading flags and error strings. Actions catch their own errors, set an error ref from `err.response?.data?.message`, and return `true`/`false` instead of throwing, so callers check the return value. State is created per call, not shared; there is no store.
- **`views/`**: hold page state, forms and permissions, and pass them to mostly presentational `components/` through props and emits.
- **`utils/ticketHelpers.js`**: ticket display mapping, FormData builders and `canDeleteTicket`.

`LoginView`, `SignupView` and `AppHeader` (logout) call `api` directly, and `ProjectDetailsView` calls `projectService` directly for project and member data.

### Auth

- `localStorage` holds `token` (the access token) and `user` (JSON). Views read `user` once at setup to derive `isManager`/`isQA`/`isDeveloper`; `useProfile` rewrites it after a profile save.
- The refresh token is an httpOnly cookie, which is why requests use `withCredentials`.
- On a 401, the interceptor in `api.js` refreshes once and retries the request. Concurrent 401s share one `refreshPromise`; keep this, because the backend rotates the refresh token on every refresh. If refresh fails, only `token` is removed and there is no redirect; the router guard acts on the next navigation.
- The router guard checks only that a token exists, not the user's role.

### Lists

- The page number lives in the URL (`?page=`); search and status filters are local refs. The watchers in `DashboardView` and `ProjectDetailsView` reset to page 1 when a filter changes.
- `useProjects` and `useTickets` use a `latestRequest` counter to drop stale responses.
- Ticket page size comes from `pagination.limit` in `useTickets`; project page size is a literal `6` in the `useProjects` fetch call.

### Tickets and roles

- Roles are `manager`, `dev` and `qa`. UI permission checks mirror backend rules in `backend/utilities/ticketUtil.js`; change both together.
- Bugs close as `resolved` and features as `completed`. The UI shows `new`/`started`/closed as Pending/In progress/Closed, and `closed` is a filter value, not a real status. The status lists are repeated in `ProjectDetailsView` and `TicketDetailsView`.
- Create and full edit send FormData; the quick status change sends JSON `{ status }`.
- `createTicketUpdateFormData` deliberately omits `assigned_qa` for QA users, because the backend returns 403 if a QA sends that field at all.
- IDs may be strings or numbers (route params, form values), so compare them with `Number(...)`.

### UI

- PrimeVue components are imported individually in each file; the Aura theme is set up in `main.js` with dark mode disabled. Icons are PrimeIcons classes.
- Build URLs for uploaded images with `uploadUrl()` from `services/api.js`; the API returns paths such as `/uploads/screenshots/<file>`.
