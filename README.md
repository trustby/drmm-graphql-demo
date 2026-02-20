# Datto RMM GraphQL Demo App

A customer-facing demo UI for Datto RMM GraphQL (Concord server) with:
- Auth token management and keep-alive refresh
- Collapsible auth panel with reset and validation signal
- Paginated device listing (RMM-focused columns)
- Per-device patch retrieval action (3 GraphQL requests)
- Patch results rendered in three slideover grids
- Expandable API request audit log

## Quick Start

```bash
npm install
npm run dev
```

Open: `http://localhost:5173`

## Tech Stack

- React 18 (UI)
- TypeScript 5 (type-safe codebase)
- Vite 5 (dev server + production build)
- Plain CSS (custom styling, no UI framework)
- Native `fetch` for GraphQL and keep-alive API requests
- Vite middleware proxy for local CORS-safe API forwarding

## Endpoint

Default endpoint is preconfigured to:

`https://concord-frontend-api.centrastage.net/graphql`

You can override it in the UI if required.

## Authentication

Paste your token into **Auth Token** and click **Refresh Token (Keep Alive)**.
The app sends GraphQL requests with:

`authentication-token: <token>`

Keep-alive uses Datto platform endpoint:

`GET https://<platform>-frontend-api.centrastage.net/keep-alive`

with header:

`Authentication-Token: <token>`

## Architecture

- `src/lib/graphqlClient.ts`: shared GraphQL client + error mapping
- `src/features/auth/*`: auth config persistence
- `src/features/devices/*`: device query + service layer + types
- `src/features/actions/*`: per-device action templates
- `src/components/*`: isolated presentational UI components
- `src/App.tsx`: orchestration and feature wiring

## Device Query Used

The device listing uses your provided `devicesPaginated` query shape with this paging model:
- `pageSize: 200`
- `sortField: lastAuditDate`
- `sortOrder: desc`

## Device Patch Action

Each device row has a **Get Patches** action.
For the selected device, the app executes 3 GraphQL patch requests with `pageSize: 50`:
- `approvalFilter: INSTALLED`
- `approvalFilter: APPROVED`
- `approvalFilter: NOT_APPROVED`

The slideover displays results in three grids:
- Installed
- Approved Pending
- Not Approved

## Notes

- Token and endpoint are stored in browser local storage for convenience in demos.
- Auto keep-alive runs every 10 minutes while a token is present.
- In local dev (`localhost`), the app automatically uses `/api/graphql-proxy` and `/api/keep-alive-proxy` to bypass browser CORS preflight limits while still calling your selected Datto endpoints upstream.
