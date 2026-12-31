# RelayDesk — Intelligent Work Handoff & Continuity Management

**Never Lose Context. Keep Work Moving.**

RelayDesk is a MERN-stack work handoff platform designed for teams that transfer incomplete work between employees or shifts. It captures completed work, pending tasks, blockers, context and the next action so the incoming owner can continue without losing important information.

## Problem

During shift changes and team responsibility transfers, task context can be fragmented across chats, documents and verbal updates. This causes repeated questions, delays and missed actions.

## Solution

RelayDesk provides a structured handoff workflow, acknowledgement, status transitions, an auditable activity timeline, overdue detection and a transparent Continuity Score.

## Features

- JWT authentication with HTTP-only cookie sessions and bcrypt password hashing.
- Admin and employee roles; the first registered user becomes the workspace admin.
- Create, view, search, filter, update and delete eligible handoffs.
- Assignment and acknowledgement workflow.
- Reject a handoff with a reason.
- Assignee progress transitions: Acknowledged → In Progress → Completed.
- Backend-calculated Continuity Score (0–100).
- Overdue handoff detection.
- Activity timeline and in-app notifications.
- Dashboard and analytics backed by MongoDB records.
- Responsive React interface with loading, empty and error states.

## Technology

- Frontend: React 18, Vite, React Router, Axios, Recharts, Lucide React, CSS.
- Backend: Node.js, Express, Mongoose.
- Database: MongoDB.
- Security: JWT, bcryptjs, Helmet, CORS, rate limiting, HTTP-only cookies.
- Tests: Jest, Supertest, mongodb-memory-server.

## Architecture

```text
Browser (React + Vite)
        |
        | Axios / REST / HTTP-only cookie
        v
Express API (Node.js)
  | Auth middleware / role checks
  | Controllers -> Services -> Models
  v
MongoDB (Mongoose)
  Users | Handoffs | Activities | Notifications
```

## Project structure

```text
RelayDesk/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── styles.css
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   └── utils/
├── docs/
├── screenshots/
└── README.md
```

## Requirements

- Node.js 18.18+ (Node 20 LTS recommended).
- npm.
- MongoDB local instance or MongoDB Atlas database.

## Installation

1. Clone or download this repository.
2. Install root and app dependencies:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

3. Copy `server/.env.example` to `server/.env`.
4. Configure `MONGODB_URI` and replace `JWT_SECRET` with a long random value.
5. Ensure MongoDB is running or your Atlas network access is configured.

Example `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/relaydesk
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

## Run locally

From the project root:

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend health check: `http://localhost:5000/api/health`

Alternatively, run each service in a separate terminal:

```bash
npm run dev --prefix server
npm run dev --prefix client
```

## First-time setup / roles

- Register the first account. It receives the `admin` role.
- Register one or more additional accounts in separate browser sessions or browsers. They receive the `employee` role.
- Create a handoff from one employee to another.
- Sign in as the incoming employee to acknowledge and progress the handoff.

For a local demonstration, use two browser profiles to test the outgoing and incoming employee flows. Do not share real passwords.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current session |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/handoffs` | List/search/filter handoffs |
| POST | `/api/handoffs` | Create handoff |
| GET | `/api/handoffs/:id` | Handoff detail |
| PUT | `/api/handoffs/:id` | Update pending handoff |
| DELETE | `/api/handoffs/:id` | Delete pending handoff |
| PATCH | `/api/handoffs/:id/acknowledge` | Acknowledge assignment |
| PATCH | `/api/handoffs/:id/reject` | Reject with reason |
| PATCH | `/api/handoffs/:id/status` | Progress status |
| GET | `/api/handoffs/:id/activities` | Activity timeline |
| GET | `/api/dashboard/summary` | Dashboard metrics |
| GET | `/api/dashboard/analytics` | Analytics data |
| GET | `/api/dashboard/employees` | Available teammates |
| GET | `/api/dashboard/notifications` | User notifications |
| PATCH | `/api/dashboard/notifications/:id/read` | Mark notification read |

All handoff and dashboard endpoints require authentication. Access is scoped to the current user unless the user is an admin.

## Continuity Score

The server calculates the score from eight fields:

| Field | Weight |
|---|---:|
| Description | 15 |
| Completed work | 10 |
| Pending work | 15 |
| Blockers (including explicitly stating “None”) | 10 |
| Context | 10 |
| Next action | 20 |
| Incoming employee | 10 |
| Deadline | 10 |
| **Total** | **100** |

Levels: Excellent (85–100), Good (65–84), Needs attention (40–64), Incomplete (0–39).

## Testing

Run:

```bash
npm test
```

The server test suite includes business-logic tests for continuity scoring and overdue detection, plus authentication API tests using an in-memory MongoDB server. The first test run may download a MongoDB binary; network access may be required.

Manual end-to-end checks:
1. Register the first user and verify admin role.
2. Register a second employee.
3. Sign in as the first user and create a handoff assigned to the second.
4. Verify handoff and activity records in MongoDB.
5. Sign in as the second employee and acknowledge it.
6. Move it to In Progress and then Completed.
7. Verify dashboard counts, activity history and notifications.
8. Attempt an unauthorized action and verify a 403 response.

## Code0 AI development experience

The assessment requires the Code0 VS Code extension. Complete and verify 3–5 genuine Code0-assisted activities and record them in [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md). Do not describe Antigravity activity as Code0 activity. Only record activities that were actually performed and independently verified.

## Screenshots and demo

Add genuine screenshots to the `screenshots/` directory after running the application. No screenshots or deployment URL are claimed in this starter repository.

## Known limitations / next improvements

- Notifications are in-app; email or push delivery is not implemented.
- Employee account invitations and admin role-management UI are not implemented; employees register through the public registration form.
- The dashboard status mix and analytics are calculated from persisted handoff records. Historical trend analytics are not included.
- Automated integration tests cover authentication and core business logic; complete handoff lifecycle should also be verified manually or expanded with additional integration tests.
- Production deployment requires HTTPS, a production MongoDB URI, a strong JWT secret, and matching CORS/cookie configuration.

## Developer

Shubham Kumar  
MERN Stack technical assessment project — Frigga Cloud Software Developer Intern.
