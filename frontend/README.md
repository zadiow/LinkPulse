# LinkPulse Frontend Workspace

React + Vite + Tailwind CSS v4 frontend for LinkPulse link shortening, QR generation, and analytics.

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Environment Variables

Configure these in `frontend/.env` (see `.env.example`):

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_USE_MOCK` | `true` | When `true`, all API calls use `src/api/mockAdapter.js` with realistic fake data and an artificial delay. Set to `false` to call the real backend. |
| `VITE_API_URL` | `http://localhost:8000` | Base URL for your FastAPI backend when `VITE_USE_MOCK=false`. |

## Routes

Workspace routes live in `src/routes/workspaceRoutes.jsx` so they can be merged into any parent `<Routes>`.

| Path | Layout | Description |
| --- | --- | --- |
| `/dashboard` | `DashboardLayout` | Overall performance, range selector (`24h`/`7d`/`30d`), summary cards, area chart, breakdowns, top links, and recent activity. |
| `/links/new` | `DashboardLayout` | Two-column link shortener with live URL/alias validation, expiry pills, and QR result preview. |
| `/links` | `DashboardLayout` | Manage links table with search, status filter, sort, pagination, actions menu, Edit modal, Delete confirmation, and `<QrModal />`. |
| `/links/:id` | `DashboardLayout` | Single-link analytics (including referrers), management actions, QR preview, and recent clicks. |
| `/qr` | `DashboardLayout` | QR Studio with searchable link list, foreground/background colors, size slider, PNG/SVG downloads. Supports `/qr?link=ID`. |
| `/expired` | Public | Friendly 410 Gone page for expired or quota-reached links. |
| `*` | Public | Friendly 404 Not Found page. |

## Folder Structure

```text
src/
├── api/                  # Axios client, mockAdapter, links.js, analytics.js
├── components/
│   ├── charts/           # Area, Donut, Bar, TopLinks, Countries, RecentActivity
│   ├── links/            # QrModal
│   └── ui/               # Button, Input, Badge, Card, Skeleton, ProgressBar, Modal, ConfirmDialog, EmptyState, ErrorState, CopyButton, DropdownMenu
├── hooks/                # useLinks, useAnalytics
├── layouts/
│   └── DashboardLayout/  # Persistent desktop sidebar + mobile top bar/drawer
├── lib/                  # formatters, linkValidation, qr helpers
├── pages/
│   └── workspace/        # DashboardPage, ShortenLinkPage, MyLinksPage, LinkDetailsPage, QrStudioPage, ExpiredPage, NotFoundPage
├── routes/
│   └── workspaceRoutes.jsx
└── store/
    └── sessionStore.js   # Token & user store synced with localStorage
```

## Connecting the Real FastAPI Backend

1. Set `VITE_USE_MOCK=false` and `VITE_API_URL=https://your-fastapi-host` in `frontend/.env`.
2. Restart `npm run dev` (or rebuild).
3. `src/api/client.js` automatically attaches `Authorization: Bearer <token>` from `sessionStore` and clears the session on `401` responses.
4. Expected endpoints:
   - `GET /links`, `POST /links`
   - `GET /links/:id`, `PATCH /links/:id`, `DELETE /links/:id`
   - `GET /links/check-alias?alias=`
   - `GET /analytics/summary?range=`
   - `GET /analytics/timeseries?range=&group_by=&link_id=`
   - `GET /analytics/breakdown?dimension=browser|os|device|country|referrer&range=&link_id=`
   - `GET /analytics/top-links?range=`
   - `GET /analytics/recent-clicks?limit=&link_id=`
5. Expected link statuses: `ACTIVE`, `EXPIRED_BY_DATE`, `QUOTA_REACHED`, `DISABLED`.
