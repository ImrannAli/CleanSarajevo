# CleanSarajevo

**Report. Unite. Restore.**

A community-driven environmental reporting and cleanup platform
developed for CS412 Web Application Development at the
International University of Sarajevo.

## Local classroom demo

For a rehearsal, run these commands from the repository root with Node.js 24 or 26
and npm installed. No separate development servers or .env file are needed in this mode.

```bash
npm --prefix server ci
npm --prefix client ci
npm --prefix client run build
npm --prefix server run demo
```

Express serves the compiled React app and the API on one available loopback port.
The terminal displays a login URL and two temporary demo accounts. Open the same URL
in a normal window and a private window. Sign in with a different account in each.
Both accounts have the same permissions. The account that creates an event is its organizer.
The names and reports are examples. No real credentials are needed.

The demo uses SQLite in memory, a fresh session secret and the normal login checks.
Control+C stops it and discards the practice data. Run the final command again to reset.
For normal development with a persistent database, follow sections 10 and 11.

## 1. Project Information

| Information | Details |
|---|---|
| Course | CS412 Web Application Development |
| University | International University of Sarajevo |
| Semester | Fall 2026 |
| Project category | Environment and Social Responsibility |
| Presentation | December 29, 2026 |

## 2. Development Team

| Team Member | Primary Responsibilities |
|---|---|
| Imran Ali | Project coordination, backend development, database design, authentication, API development and integration |
| Hamza Ramovic | Frontend design, responsive layouts, navigation, styling and visual consistency |
| Salah alDin Shehada | Frontend functionality, API integration, forms, filtering and state management |

All team members contribute to testing and are responsible
for understanding the complete application.

## 3. Problem Statement

Environmental issues such as littering, illegal dumping and
poorly maintained public spaces affect the quality of life
within local communities.

Citizens who notice these problems may lack a convenient way
to share information, coordinate volunteers and follow the
progress of community cleanup activities.

CleanSarajevo addresses this problem by providing a centralized
platform connecting environmental reporting with community
action.

## 4. Social Responsibility

CleanSarajevo aims to encourage:

- Environmental awareness.
- Responsible waste disposal.
- Active citizenship.
- Community cooperation.
- Volunteer participation.
- Accountability through visible report progress.

The platform enables users to move beyond reporting an
environmental problem by organizing and participating in
activities that address it.

Community statistics represent activity recorded within
the application rather than independently verified environmental
outcomes.

## 5. Main Features

### User Authentication

- User registration.
- Login and logout.
- Password hashing.
- Session-based authentication.
- Protected API endpoints.
- Input validation.

### Environmental Reports

- Create environmental reports.
- Browse community reports.
- Filter by category, location, status or reporter priority. Search titles and descriptions.
- Edit and delete owned reports.
- Track report progress.
- Ownership-based authorization.

### Cleanup Events

- Organize cleanup events linked to environmental reports.
- Browse community events.
- Join and leave events.
- Set a limit of 2 to 100 people including the organizer. The server enforces the last place at signup.
- Edit upcoming events as the organizer. After another volunteer joins, only the limit can change and it cannot drop below current signups.
- Complete events and resolve associated reports.
- Delete events as their organizer.

### Personal Dashboard

- Reports submitted.
- Reports resolved.
- Events organized.
- Events joined.
- Personal activity overview.

### Community Statistics

- Registered users.
- Total environmental reports.
- Resolved reports.
- Cleanup events.
- Volunteer participations.

## 6. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, HTML, CSS |
| Frontend tooling | Vite |
| Routing | React Router |
| Backend | Node.js, Express.js |
| Database | SQLite through node:sqlite |
| Authentication | Express Session |
| Version control | Git and GitHub |
| Code quality | Oxlint |

## 7. Application Architecture

CleanSarajevo follows a client-server architecture with
separate frontend and backend applications.

```text
React Frontend
      |
      | HTTP Requests / JSON
      |
Express REST API
      |
Routes and Middleware
      |
Controllers
      |
SQLite Database
```

The frontend handles user interaction and presentation.

The backend handles authentication, authorization, validation,
business logic and database operations.

## 8. Project Structure

```text
CleanSarajevo/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── database/
│   │   ├── db.js
│   │   ├── schema.sql
│   │   └── seed.js
│   ├── middleware/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## 9. Database Design

The application uses four relational database tables.

| Table | Purpose |
|---|---|
| users | Stores registered user information |
| reports | Stores environmental reports |
| events | Stores organized cleanup events |
| participants | Connects users with events |

### Relationships

- One user can create multiple reports.
- One user can organize multiple events.
- One report can have multiple associated events.
- Users and events have a many-to-many relationship
  through the participants table.

### Database Integrity

- Primary keys uniquely identify records.
- Foreign keys maintain relationships between tables.
- Unique email addresses prevent duplicate registrations.
- Unique event and user combinations prevent duplicate participation.
- Cascading deletion removes participation records when an
  event is deleted.
- Transactions protect related database operations.
- Parameterized SQL queries separate input values from SQL code.

### Report Statuses

| Status | Meaning |
|---|---|
| reported | Environmental issue submitted |
| scheduled | Cleanup activity scheduled |
| in_progress | Reserved for a cleanup underway. The app does not set this automatically |
| resolved | Organizer marked the issue resolved |

## 10. Installation and Setup

### Prerequisites

- Git
- Node.js with built-in node:sqlite support
- npm

Development environment used by the backend developer:

- Node.js v26.13.1
- npm 11.20.0

### Clone the Repository

```bash
git clone https://github.com/ImrannAli/CleanSarajevo.git
cd CleanSarajevo
```

### Install Frontend Dependencies

```bash
cd client
npm ci
```

### Install Backend Dependencies

```bash
cd ../server
npm ci
```

### Configure Environment Variables

Create a file named `.env` inside the server directory.

Generate a random session secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `.env`:

```env
SESSION_SECRET=replace_with_your_generated_secret
NODE_ENV=development
```

Never commit the actual `.env` file to GitHub.

### Database Initialization

The SQLite database and required tables are automatically
initialized when the backend starts. To upgrade an existing installation,
stop the server and back up `server/database/cleansarajevo.db` first.
Startup adds any missing priority and capacity columns without dropping tables.
Existing reports default to Normal. Existing events stay uncapped until edited.

An optional database seeding script is available for
demonstration purposes.

```bash
npm run seed
```

Use the seed script only with a disposable development
database unless its behavior has been reviewed.

## 11. Running the Application

Open two terminals from the project root.

### Terminal 1 — Backend

```bash
cd server
npm run dev
```

### Terminal 2 — Frontend

```bash
cd client
npm run dev
```

### Local Addresses

| Service | Address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3000 |
| Health Check | http://localhost:3000/api/health |
| Community Statistics | http://localhost:3000/api/stats |

The backend provides API endpoints. Its root URL does
not serve the React application.

## 12. API Overview

The application exposes REST API endpoints for authentication,
environmental reports, cleanup events and community statistics.

### Authentication

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| POST | /api/auth/register | Register a new user | No |
| POST | /api/auth/login | Authenticate a user | No |
| POST | /api/auth/logout | End the current session | Yes |
| GET | /api/auth/me | Retrieve the authenticated user | Yes |

Registration and login share a rate limit of 20 requests
per 15 minutes per client IP.

### Environmental Reports

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| GET | /api/reports | Retrieve reports | No |
| GET | /api/reports/:id | Retrieve a specific report | No |
| POST | /api/reports | Create a report | Yes |
| PUT | /api/reports/:id | Update an owned report | Yes |
| DELETE | /api/reports/:id | Delete an owned report | Yes |

### Cleanup Events

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| GET | /api/events | Retrieve events | No |
| GET | /api/events/:id | Retrieve a specific event | No |
| POST | /api/events | Create an event | Yes |
| PUT | /api/events/:id | Update an upcoming event as its organizer | Yes |
| POST | /api/events/:id/join | Join an event | Yes |
| DELETE | /api/events/:id/leave | Leave an event | Yes |
| PATCH | /api/events/:id/complete | Complete an owned event | Yes |
| DELETE | /api/events/:id | Delete an owned event | Yes |

Report requests accept a `priority` of `Low`, `Normal` (default) or `High`.
For example, `GET /api/reports?priority=High` also accepts the existing filters.
Reports with a linked cleanup can be edited by their author, but deletion returns 409.

Event creation and editing use the same fields. Supply a positive integer
`report_id`, `title`, `description`, `location`, a future `event_date` in UTC
from `Date.toISOString()` and an integer `capacity` (2–100). Editing keeps the
original report. Only capacity can change after a second person joins.
Joining a full event returns 409. The browser shows times in its local timezone.

Both forms require descriptions with at least three distinct words and
10–2000 characters. Server validation cannot establish the truth of a submission.
Treat the priority as the author's assessment. Direct hazardous waste to local services.

### Dashboard and Statistics

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| GET | /api/dashboard | Retrieve personal dashboard data | Yes |
| GET | /api/stats | Retrieve community statistics | No |
| GET | /api/health | Check server and database connectivity | No |

### HTTP Response Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Invalid request or input |
| 401 | Authentication required |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Resource conflict |
| 413 | Request body too large |
| 429 | Too many requests |
| 500 | Internal server error |

Authentication verifies user identity, while authorization
determines whether the authenticated user has permission
to perform a specific operation.

## 13. Security Considerations

The application implements:

- Hashed password storage.
- Session-based authentication.
- HTTP-only session cookies.
- Server-side input validation.
- Authentication middleware.
- Resource ownership verification.
- Parameterized SQL queries.
- Foreign key enforcement.
- Request body size limits.
- Origin checks for state-changing requests.
- Environment-based session secret configuration.

Authorization is enforced on the backend independently
of frontend controls.

## 14. Testing and Code Quality

Manual testing covers:

- User authentication and session persistence.
- Invalid input handling.
- Environmental report management.
- Ownership restrictions.
- Event creation and participation.
- Event deletion.
- Dashboard data.
- Community statistics.
- Responsive navigation.

### Backend integration tests

From the repository root, run `npm --prefix server test` after installation.
The tests use real HTTP requests, a temporary server port and SQLite in memory.
They exercise sessions, permissions, validation, conflicting signups and report status changes.
The test database disappears after the run.

### Frontend Linting

```bash
cd client
npm run lint
```

### Production Build

```bash
npm run build
```

### Dependency Audit

Run the following command separately inside the
client and server directories:

```bash
npm audit
```

## 15. Limitations and Future Improvements

CleanSarajevo is an educational application developed
for local demonstration.

Potential improvements include:

- Interactive geographical maps.
- Environmental report photographs.
- Email notifications.
- Administrator moderation.
- Persistent production session storage.
- Browser regression tests in continuous integration.
- Deployment to a public hosting environment.
- Integration with municipal environmental services.

## 16. Version Control

The team uses Git and GitHub for collaborative development.

Development practices include:

- Dedicated feature branches.
- Meaningful commits.
- Pull requests.
- Merge conflict resolution.
- Integration testing.

## 17. Academic Context

Developed as a group project for CS412 Web Application
Development, Fall 2026, at the International University
of Sarajevo.
