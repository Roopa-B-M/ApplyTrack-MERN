# ApplyTrack – Job Application & Placement Tracker

A MERN-stack dashboard for tracking internship and job applications: add, search, filter, edit, delete and monitor progress, with live statistics computed in MongoDB.

## Problem statement
Students and fresh graduates apply to many companies and lose track of dates, rounds, interviews and results. ApplyTrack gives them one place to organise every application.

## Objectives
- Provide full CRUD for job applications backed by MongoDB.
- Show real-time statistics and a stage-wise chart computed from stored data.
- Offer case-insensitive search and status / job-type filters.
- Handle validation, loading, empty and error states clearly.

## Features
- Add / view / edit / delete applications (delete asks for confirmation)
- Search by company or role (partial, case-insensitive, debounced)
- Filter by status and job type, with "Clear filters"
- Dashboard cards: Total, Active, Interviews, Selected (plus Rejected and per-status counts via MongoDB aggregation)
- Status chart (progress bars), responsive layout (table becomes cards on phones)
- Toast notifications, loading spinner, empty states, API-offline banner with Retry
- Client-side and server-side validation

## Technologies
MongoDB + Mongoose, Express.js, React 18 (Vite), Node.js. Tests: Jest + Supertest.

## Architecture
```
React (Vite, :5173)  --fetch /api-->  Express (:5000)  --Mongoose-->  MongoDB
 components/pages        routes -> controllers -> model       JobApplication collection
 services/api.js         central errorHandler middleware
```
Flow: a UI action calls `services/api.js` → Express route → controller validates the ID/input → Mongoose model (schema validation) → JSON `{ success, data | message, errors? }`. After any write, `App.jsx` bumps `refreshKey`, so the Dashboard re-fetches the list and stats.

## Folder structure
```
ApplyTrack-MERN/
├── client/
│   ├── index.html, vite.config.js, package.json, .env.example
│   └── src/
│       ├── main.jsx, App.jsx, styles.css
│       ├── services/api.js
│       ├── pages/Dashboard.jsx
│       └── components/ Sidebar, Header, StatCard, ApplicationTable,
│                       ApplicationForm, StatusBadge, DashboardChart
├── server/
│   ├── package.json, .env.example
│   ├── src/
│   │   ├── server.js (connect DB, listen), app.js (middleware, routes)
│   │   ├── config/db.js
│   │   ├── models/JobApplication.js
│   │   ├── controllers/applicationController.js
│   │   ├── routes/applicationRoutes.js
│   │   ├── middleware/errorHandler.js
│   │   └── utils/ AppError.js, asyncHandler.js
│   └── tests/applications.test.js
├── README.md, CODE0_MASTER_PROMPT.md, .gitignore
```

## Database schema (`jobapplications` collection)
| Field | Type | Rules |
|---|---|---|
| company | String | required, trimmed, max 100 |
| role | String | required, trimmed, max 100 |
| location | String | max 100 |
| jobType | String | enum: Full-time, Internship, Part-time, Contract, Other (default Full-time) |
| applicationDate | Date | required |
| package | String | max 50 |
| jobUrl | String | must start with http(s)://, max 500 |
| status | String | enum: Applied, Assessment, Interview, Selected, Rejected, On Hold (default Applied) |
| followUpDate | Date | optional |
| notes | String | max 1000 |
| createdAt / updatedAt | Date | automatic timestamps |

## API documentation
Base URL: `http://localhost:5000/api`. All responses are JSON with `success`.

| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | `/health` | API + DB connection status | 200 (503 if DB down) |
| GET | `/applications?search=&status=&jobType=` | List, newest application date first | 200 |
| GET | `/applications/:id` | Get one | 200 |
| POST | `/applications` | Create | 201 |
| PUT | `/applications/:id` | Update (validated) | 200 |
| DELETE | `/applications/:id` | Delete | 200 |
| GET | `/applications/stats/summary` | `{ total, active, interviews, selected, rejected, byStatus }` | 200 |

Errors: `400` validation / invalid ID / malformed JSON (with `errors: [{field, message}]`), `404` not found, `503` database error, `500` unexpected.
"Active" = Applied + Assessment + Interview + On Hold.

## Installation and setup
Prerequisites: Node.js 18+, and either local MongoDB or a MongoDB Atlas cluster.

```bash
# Backend
cd server
npm install
cp .env.example .env      # Windows: copy .env.example .env
# edit .env and set MONGODB_URI (local or Atlas)
npm run dev               # http://localhost:5000

# Frontend (new terminal)
cd client
npm install
cp .env.example .env      # optional; defaults to http://localhost:5000/api
npm run dev               # http://localhost:5173
```

### Environment variables
`server/.env`: `PORT`, `MONGODB_URI`, `CLIENT_ORIGIN` (the frontend URL allowed by CORS).
`client/.env`: `VITE_API_URL`.
- Local: `mongodb://127.0.0.1:27017/applytrack`
- Atlas: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/applytrack?retryWrites=true&w=majority` (allow your IP in Atlas Network Access). Never commit `.env`.

## Testing
```bash
cd server
npm test                                   # starts an in-memory MongoDB (downloads a binary on first run)
# or against your own MongoDB:
MONGO_TEST_URI=mongodb://127.0.0.1:27017/applytrack_test npm test
```
The 8 automated tests cover create/list, required-field validation, enum validation, invalid and unknown IDs, update/delete, search and filters, and stats.

Manual checklist (UI): add, edit, delete (confirm dialog), search by company and role, status and job-type filters, clear filters, stats update after each change, refresh the page (data persists), stop the backend and reload (error banner + Retry).

## Screenshots
_Add your own after running the app._
- `docs/dashboard.png` – dashboard
- `docs/applications.png` – table with filters
- `docs/add-form.png` – add / edit form
- `docs/mobile.png` – mobile layout

## AI-Assisted Development Experience – Code0
> **Template, not a record.** The activities below are suggested. Nothing here claims Code0 was used. Run each in the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0), then replace the placeholders with what actually happened. `CODE0_MASTER_PROMPT.md` has ready-to-paste prompts.

### 1. Backend architecture and API development
- **Task performed:** _[describe]_
- **Example prompt:** "Review `server/src/controllers/applicationController.js`. Are the status codes and error responses consistent? Suggest improvements."
- **What Code0 suggested:** _[fill in after using Code0]_
- **What I verified independently:** _[e.g. ran the curl commands / Postman requests and checked status codes]_
- **Final outcome:** _[fill in]_

### 2. MongoDB schema design and validation
- **Task performed:** _[describe]_
- **Example prompt:** "Review `JobApplication.js`. Which validations or indexes are missing for search and sorting by date?"
- **What Code0 suggested:** _[fill in]_
- **What I verified independently:** _[e.g. posted invalid enum and missing fields; checked documents in Compass]_
- **Final outcome:** _[fill in]_

### 3. React component development
- **Task performed:** _[describe]_
- **Example prompt:** "Explain how `ApplicationForm.jsx` handles controlled inputs and validation. Suggest accessibility improvements."
- **What Code0 suggested:** _[fill in]_
- **What I verified independently:** _[e.g. tested the form on desktop and mobile widths]_
- **Final outcome:** _[fill in]_

### 4. Frontend and backend integration debugging
- **Task performed:** _[describe]_
- **Example prompt:** "My React app shows a CORS error calling the Express API. Walk me through checking `CLIENT_ORIGIN` and `VITE_API_URL`."
- **What Code0 suggested:** _[fill in]_
- **What I verified independently:** _[e.g. browser Network tab, backend logs]_
- **Final outcome:** _[fill in]_

### 5. Code review, refactoring and testing
- **Task performed:** _[describe]_
- **Example prompt:** "Review this project for bugs and security issues, and suggest extra Jest tests for edge cases."
- **What Code0 suggested:** _[fill in]_
- **What I verified independently:** _[e.g. ran `npm test` and reviewed each change before accepting it]_
- **Final outcome:** _[fill in]_

## Known limitations
- No authentication: all data is in one shared workspace (the "Placement Season" profile is a visual placeholder).
- No pagination (the full filtered list is returned).
- Frontend has no automated tests; the UI was verified by building, not by browser testing.
- Dates are handled as UTC calendar dates, so edge cases may show one day off in unusual time zones.

## Future enhancements
User accounts, pagination, follow-up reminders, calendar view, CSV export, kanban board, file attachments (resume / offer letters).
