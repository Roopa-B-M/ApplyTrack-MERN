# ApplyTrack-MERN — Job Application Tracker

ApplyTrack-MERN is a MERN-stack web application for tracking internship and job applications. It solves a common problem for students and fresh graduates: when someone applies to many companies, it is easy to lose track of application dates, current stages, follow-ups, interviews, and results. ApplyTrack gives each user one private place to record, search, filter, update, and monitor every application.

## Features

- **Register/login with JWT:** users can create an account and sign in. The API returns `{ success, data: { token, user } }`, and protected requests send the token as `Authorization: Bearer <token>`. Tokens are signed with `JWT_SECRET` and expire after 7 days.
- **bcrypt password hashing:** passwords are hashed with bcrypt before they are saved; plaintext passwords are never stored.
- **Per-user data isolation:** each job application stores a required `user` ObjectId referencing the `User` model. On create, the owner is set from the verified token (`req.user.id`), never from the request body. List, read, update, delete, and stats queries are filtered by the signed-in user, so another user's record returns `404`.
- **CRUD for applications:** add, view, edit, and delete applications. Deleting asks for confirmation first.
- **Search and filters:** search by company or role with partial, case-insensitive matching (debounced in the UI), plus filters for status and job type with a "Clear filters" action.
- **Stats dashboard using a MongoDB aggregation:** a `$match` on the current user followed by a `$group` by status computes total, active, interview, selected, and rejected counts, plus per-status counts for the stage chart. "Active" means Applied + Assessment + Interview + On Hold.
- **Validation and a central error handler:** the client and the Mongoose schemas validate input (required fields, enums, length limits, URL format, email/password rules on auth forms). Server errors go through one central handler and return a consistent shape: `{ success: false, message, errors? }`, with per-field messages shown in the forms.
- **Clear UI states:** loading spinner, empty states, toast notifications, an error banner with Retry when the API is unreachable, and a responsive layout (the table becomes stacked cards on phones).

## Technologies used

- **Backend:** Node.js, Express, MongoDB with Mongoose, bcrypt, jsonwebtoken, cors, dotenv
- **Frontend:** React 18, Vite, React Context, Fetch API
- **Testing:** Jest, Supertest, mongodb-memory-server

## Architecture

```
ApplyTrack-MERN/
├── client/
│   ├── index.html, vite.config.js, package.json, .env.example
│   └── src/
│       ├── main.jsx, App.jsx, styles.css
│       ├── context/AuthContext.jsx
│       ├── services/api.js
│       ├── pages/ Dashboard.jsx, Login.jsx, Register.jsx
│       └── components/ ProtectedRoute, Sidebar, Header, StatCard,
│                       DashboardChart, ApplicationTable, ApplicationForm, StatusBadge
└── server/
    ├── package.json, .env.example
    ├── src/
    │   ├── server.js, app.js
    │   ├── config/db.js
    │   ├── models/ User.js, JobApplication.js
    │   ├── controllers/ authController.js, applicationController.js
    │   ├── routes/ authRoutes.js, applicationRoutes.js
    │   ├── middleware/ auth.js, errorHandler.js
    │   └── utils/ AppError.js, asyncHandler.js
    └── tests/applications.test.js
```

**Request flow:** a React form (Login/Register, or the application add/edit form) calls the API service in `services/api.js`, which sends the stored token as `Authorization: Bearer <token>`. Express routes the request to the auth middleware for `/api/applications`, which verifies the JWT, loads the user, and sets `req.user`. The controller whitelists allowed fields, scopes every query to `req.user.id` (and stamps the owner on create), and the Mongoose model validates the document before it is read from or written to MongoDB. Responses return as JSON through the central error handler when something fails; a `401` from a protected endpoint clears the stored session and returns the app to the login view.

## Setup and installation

Prerequisites: Node.js with npm, and either a local MongoDB instance or a MongoDB Atlas cluster.

```bash
# Backend
cd server
npm install
copy .env.example .env        # Windows; on macOS/Linux: cp .env.example .env
# edit .env: set MONGODB_URI and JWT_SECRET (see below)

# Frontend
cd client
npm install
copy .env.example .env        # optional; VITE_API_URL defaults to http://localhost:5000/api
```

Environment variables:

| File | Variable | Purpose |
|---|---|---|
| `server/.env` | `MONGODB_URI` | MongoDB connection string, e.g. `mongodb://127.0.0.1:27017/applytrack` or your Atlas `mongodb+srv://...` URI |
| `server/.env` | `JWT_SECRET` | Secret used to sign auth tokens (required) |
| `server/.env` | `PORT` | API port (default `5000`) |
| `server/.env` | `CLIENT_ORIGIN` | Frontend origin allowed by CORS (default `http://localhost:5173`) |
| `client/.env` | `VITE_API_URL` | Base URL of the API |

To generate a `JWT_SECRET`, create a long random string — for example with Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the output into `JWT_SECRET=...` in `server/.env`. Use a different, long random value for any real deployment, and never commit `.env`.

## How to run

Use two terminals:

```bash
# Terminal 1 — server (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — client (http://localhost:5173)
cd client
npm run dev
```

Then open `http://localhost:5173`, register an account, and start adding applications.

## Tests

```bash
cd server
npm test
```

The suite uses an in-memory MongoDB by default and currently has **14 passing tests**, covering the auth API, the applications API, and per-user isolation.

## Screenshots

![Login page](docs/login.png)

![Dashboard](docs/dashboard.png)

![Applications list with filters](docs/applications.png)

![Add/edit application form](docs/form.png)

![MongoDB Compass](docs/compass.png)

![Test results](docs/tests.png)

## AI Development Experience with Code0

I used Code0 throughout the development of ApplyTrack-MERN: to plan each piece of work before building it, to generate code that I reviewed before accepting, and to help write and extend the automated tests. After every task I reviewed the diffs, ran the tests, and verified the results manually, so nothing generated was merged on trust alone.

### Task 1 — Project understanding

- **What I asked:** Code0 to explain the project structure and the request flow.
- **How Code0 helped:** it walked through the client and server folders and traced a request from the React form through the API service, Express routes, controller, and Mongoose model to MongoDB.
- **What I independently verified:** I found `pickFields`, `findOrFail`, and the central error handler in the code and confirmed the explanation matched the source.
- **Outcome:** the structure and request flow were explained and confirmed against the source.

### Task 2 — JWT backend auth

- **What I asked:** Code0 to add register/login routes returning a JWT, plus an auth middleware.
- **How Code0 helped:** it added the register and login routes, the auth middleware, and tests (12 passing at that stage).
- **What I independently verified:** testing with PowerShell, I found that a missing `JWT_SECRET` broke registration, and that responses are shaped `{ success, data: { token, user } }`, not `{ token, user }` as its summary said.
- **Outcome:** the backend auth endpoints and tests were in place, and manual testing clarified the required `JWT_SECRET` configuration and the actual response shape.

### Task 3 — Data isolation fix

- **What I asked:** after my two-user manual test showed user B could list and delete user A's applications — which Code0's tests had missed — I asked Code0 to add a `user` field and scope every query to the signed-in user.
- **How Code0 helped:** it added the required `user` reference to the application model and filtered the list, single-record, update, delete, and stats queries by that user.
- **What I independently verified:** I re-tested with two users: user B sees a count of 0 for user A's data, deleting user A's record as user B returns `404`, and 14 tests pass.
- **Outcome:** applications are isolated per user, proven by the manual two-user re-test and the passing test suite.

### Task 4 — Frontend login

- **What I asked:** Code0 to add authentication to the React client.
- **How Code0 helped:** it added an `AuthContext`, Login/Register pages, the `Authorization: Bearer` header in the API service, `401` handling that clears the session and returns to login, a logout button, and a `ProtectedRoute` gate — using view state instead of React Router.
- **What I independently verified:** I tested a wrong password, session persistence across a page refresh, logout, and that two users see separate data.
- **Outcome:** the client login flow was added and manually tested for those cases.

## Known limitations

- No pagination: the full filtered list is returned in one response.
- No URL routing: the client uses internal view state, so screens do not have their own URLs.
- No frontend tests: only the server has automated tests.
- The token is stored in `localStorage`; httpOnly cookies would be more secure.
- No server-side rule that `followUpDate` must be after `applicationDate`.
- `package` is free text, with no structured amount/currency.

## Future improvements

- Add pagination to the applications list (and matching UI controls).
- Introduce URL routing (for example React Router) so Dashboard, Applications, Login, and Register have real paths.
- Add frontend tests for the auth flow and main screens.
- Move the token into httpOnly cookies instead of `localStorage`.
- Enforce on the server that `followUpDate` is not before `applicationDate`.
- Make `package` a structured field (amount and currency) instead of free text.
