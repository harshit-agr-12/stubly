# Stubly — Event Ticket Booking Platform

Stubly is a full-stack event ticket booking application. Attendees can discover events, reserve tickets, and manage their bookings. Administrators can create and manage events and their seat capacity.

> **Live demo:** Add the deployed application URL before submitting, if the application is hosted.

## Features

### Attendees

- Register and log in with email and password.
- Browse upcoming events.
- Search and filter events by name, venue, category, date, and price.
- Book a requested number of tickets while seats are available.
- View confirmed bookings and cancel a booking before the event starts.
- Keep the login session across page reloads.

### Administrators

- Sign in using the seeded administrator account.
- Create events and update event details.
- Add seats to an existing event.
- Soft-delete events that do not have confirmed bookings.
- View an overview of upcoming events, available seats, and sold-out events.

The admin interface manages events; it does not currently provide screens for managing all users or all bookings.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, React Router 7, Tailwind CSS 4, Axios |
| Backend | Node.js, Express 5, TypeScript, Zod 4 |
| Database | PostgreSQL |
| ORM | Prisma 7 with the PostgreSQL driver adapter |
| Authentication | JWT, bcryptjs |
| Testing | Vitest 4, Supertest, `@vitest/coverage-v8` |

## Architecture

The frontend is a React single-page application that communicates with the backend over HTTP using JSON. The backend is an Express API. Routes delegate to controllers, controllers validate requests and enforce access rules, and services implement business logic and database operations through Prisma.

```mermaid
flowchart LR
    Browser[React application] -->|HTTP / JSON| API[Express API]
    API --> Routes[Routes and middleware]
    Routes --> Controllers[Controllers and validation]
    Controllers --> Services[Business logic]
    Services --> Prisma[Prisma Client]
    Prisma --> DB[(PostgreSQL)]
```

The API is mounted under `/api`. The unauthenticated health endpoint is `/health`.

## Project Structure

```text
stubly/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── common/          # Errors, middleware, response helpers, validation
│   │   ├── config/          # Environment configuration
│   │   ├── lib/             # Prisma client
│   │   ├── modules/         # Auth, events, and bookings modules
│   │   ├── scripts/         # Administrator seeding
│   │   ├── app.ts
│   │   └── server.ts
│   └── tests/
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── features/
│       ├── routes/
│       ├── services/
│       └── App.tsx
├── prompts/                # Original AI conversation exports or share links
├── screenshots/            # Application screenshots
└── README.md
```

## Database Design

The database has three main entities:

- **User** — stores account details, a password hash, and the user's role (`USER` or `ADMIN`).
- **Event** — stores event information, ticket price, total capacity, available capacity, and an optional `deletedAt` timestamp for soft deletion.
- **Booking** — links a user to an event and stores ticket quantity, total price, and status (`CONFIRMED` or `CANCELLED`).

A user can have multiple bookings, and an event can have multiple bookings. Each booking belongs to one user and one event.

```mermaid
erDiagram
    User ||--o{ Booking : places
    Event ||--o{ Booking : receives

    User {
        uuid id PK
        string email UK
        string password
        string role
    }
    Event {
        uuid id PK
        string eventCode UK
        string name
        int totalSeats
        int availableSeats
        decimal ticketPrice
        datetime deletedAt
    }
    Booking {
        uuid id PK
        uuid userId FK
        uuid eventId FK
        int tickets
        decimal totalPrice
        string status
    }
```

### Important data rules

- User email addresses and event codes are unique.
- `availableSeats` must not be negative or exceed `totalSeats`.
- Booking ticket quantities must be positive.
- Events are soft-deleted rather than hard-deleted.
- User and event records cannot be deleted while referenced by bookings.
- A user can create more than one booking for the same event; there is no unique constraint on `(userId, eventId)`.
- Monetary values use decimal database fields and are returned as strings in API responses.

## Prerequisites

- Node.js `20.19.0` or newer, or `22.12.0` or newer.
- npm.
- PostgreSQL.
- Git.

## Run Locally

The backend and frontend are separate npm projects. Run them in two terminals.

### 1. Clone the repository

Replace `https://github.com/harshit-agr-12/stubly` with the URL of your Git repository:

```bash
git clone https://github.com/harshit-agr-12/stubly.git
cd stubly
```

### 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Set the values in `backend/.env`. At minimum, configure the database connection, JWT secret, and administrator credentials. Example values:

```dotenv
PORT=5000
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=postgresql://user:password@localhost:5432/event_booking
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_strong_password
```

Create the PostgreSQL database:

```bash
createdb event_booking
```

Apply the database migrations and generate the Prisma Client:

```bash
npx prisma migrate dev
npm run prisma:generate
```

Start the backend:

```bash
npm run dev
```

The API should be available at `http://localhost:5000`. Check its health endpoint:

```bash
curl http://localhost:5000/health
```

Expected response:

```json
{"status":"ok"}
```

The administrator account is created automatically when the backend starts, using `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Configure both values before starting the server.

### 3. Set up the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
cp .env.example .env
```

The default local API URL is:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Environment Variables

### Backend — `backend/.env`

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string. |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs. |
| `ADMIN_EMAIL` | Yes for startup | Email for the administrator account seeded at startup. |
| `ADMIN_PASSWORD` | Yes for startup | Password for the seeded administrator; must meet the configured validation rules. |
| `PORT` | No | API port. Defaults to `3000` in the environment configuration; the example uses `5000`. |
| `JWT_EXPIRES_IN` | No | JWT lifetime. Defaults to `7d`. |
| `CORS_ORIGIN` | No | Comma-separated allowed frontend origins. |
| `NODE_ENV` | No | Runtime environment; defaults to `development`. |

### Frontend — `frontend/.env`

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | No | Backend API base URL, including `/api`. Defaults to `http://localhost:5000/api`. |

### Test environment — `backend/.env.test`

The backend test suite requires a separate PostgreSQL database. Configure:

```dotenv
DATABASE_URL=postgresql://user:password@localhost:5432/event_booking_test
JWT_SECRET=test_secret_placeholder
```

The test setup requires the database name/URL to contain `_test` as a safety check.

> Never commit real credentials, secrets, or production database URLs. Use `.env.example` files with placeholder values.

## API Reference

All API routes return JSON. Protected endpoints require an `Authorization: Bearer <token>` header. Admin-only endpoints require a token for a user with the `ADMIN` role.

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a user with the `USER` role. |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT. |

Registration request:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "SecurePass123"
}
```

Login request:

```json
{
  "email": "ada@example.com",
  "password": "SecurePass123"
}
```

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/events` | Public | List upcoming, non-deleted events. |
| `GET` | `/api/events/search` | Public | Search/filter by name, venue, category, date, and price. |
| `POST` | `/api/events` | Admin | Create an event. |
| `PUT` | `/api/events/:id` | Admin | Update event metadata. Capacity fields cannot be changed here. |
| `DELETE` | `/api/events/:id` | Admin | Soft-delete an event with no confirmed bookings. |
| `POST` | `/api/events/:id/add-seats` | Admin | Increase total and available seat counts. |
| `POST` | `/api/events/:id/book` | Authenticated | Book tickets for an event. |

Booking request:

```json
{
  "tickets": 2
}
```

Search query parameters are optional: `name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, and `maxPrice`.

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/bookings/me` | Authenticated | Get the current user's confirmed bookings. |
| `POST` | `/api/bookings/:id/cancel` | Booking owner | Cancel a booking before the event starts. |

### Health

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Check whether the API is responding. |

Successful responses generally contain a `message` and the requested resource. Error responses contain a message and may include validation details. The exact status code depends on the error (for example, validation, authentication, authorization, missing resource, or conflict).

## Authentication and Booking Rules

- Registration creates a `USER` account. Passwords are hashed with bcryptjs (cost factor 12).
- Login returns a JWT containing the user ID and role. The frontend stores the token in `localStorage` and sends it with protected API requests.
- Backend middleware verifies JWTs. Admin-only operations check the user's role on the server; frontend route guards are not the security boundary.
- A booking is created only for an existing, non-deleted event that has not started and has enough available seats.
- Booking decrements `availableSeats` and creates the booking within a database transaction. The seat update is conditional on sufficient availability.
- Cancellation changes a confirmed booking to cancelled and restores its seats within a transaction. The conditional status update prevents the same booking from restoring seats more than once.
- A booking cannot be cancelled after the event starts or by a user other than its owner.
- Updating an event's ticket price does not change the price already stored on existing bookings.
- Event capacity is changed through the add-seats endpoint, not the general event update endpoint.

## Screenshots

The following screenshots are expected in the `screenshots/` directory. Keep the filenames and capitalization in sync with the actual files in the repository.

### Upcoming events

![Upcoming events](screenshots/UpcomingEvents.png)

### Search and filtering

![Search and filtering](screenshots/search.png)

### Booking

![Booking](screenshots/Booking.png)

### My bookings

![My bookings](screenshots/MyBookings.png)

### Admin dashboard

![Admin dashboard](screenshots/AdminDashboard.png)

### Login

![Login](screenshots/Login.png)

### Registration

![Registration](screenshots/Register.png)

## Testing

The backend uses Vitest and Supertest. Tests run against a real PostgreSQL database configured through `backend/.env.test`.

Before running tests:

1. Create a dedicated test database, for example `event_booking_test`.
2. Set `DATABASE_URL` and `JWT_SECRET` in `backend/.env.test`.
3. Confirm the database URL contains `_test`. The test setup uses this check to avoid running against a development database.

**Important:** The test setup clears booking, event, and user records. Use only the dedicated test database; never point the test configuration at development or production data.

Run the tests:

```bash
cd backend
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Run tests with coverage:

```bash
npm run test:coverage
```

The coverage report is generated at `backend/coverage/index.html`.

### Backend Test Report

The backend test suite was executed successfully using Vitest.

| Test Suite | Tests Passed |
|---|---:|
| Bookings | 9 |
| Events | 11 |
| Authentication | 4 |
| Authentication Validation | 10 |
| **Total** | **34 / 34** |

**Execution summary**
- Test files: 4 passed
- Tests: 34 passed, 0 failed
- Execution time: 62.28 seconds
- Database: PostgreSQL test database (`myapp_test`)
- Database migrations: 2 successfully applied

**Key scenarios covered**
- User registration, login, duplicate email and invalid credentials.
- Event creation, updates, validation and deletion.
- Booking creation, ownership checks and cancellation.
- Ticket pricing consistency at booking time.
- Concurrent booking when only one ticket remains.
- Concurrent cancellation and exactly-once seat restoration.
- Event soft deletion when only cancelled bookings remain.

All 34 backend tests passed.

## Deployment

The application is deployed with the frontend hosted on Vercel and the backend hosted on Render.

| Service | URL |
| --- | --- |
| Frontend | [https://stubly-silk.vercel.app/](https://stubly-silk.vercel.app/) |
| Backend health check | [https://stubly-rb57.onrender.com/health](https://stubly-rb57.onrender.com/health) |

The backend health endpoint currently responds with `{"status":"ok"}`. The frontend is reachable at its deployed URL.

The repository does not include Docker, CI/CD, or platform-specific deployment configuration. For a deployment, configure `VITE_API_URL` with the public backend API URL (including `/api`) when building the frontend, and configure the backend's `CORS_ORIGIN` to allow the deployed frontend origin. Keep production secrets in the hosting providers' environment-variable settings; do not commit them to the repository.

To create production builds locally:

```bash
# Backend
cd backend
npm install
npx prisma migrate deploy
npm run build
npm start
```

```bash
# Frontend
cd frontend
npm install
npm run build
```

The frontend build output is in `frontend/dist`.

## My AI Usage

AI tools were used as development assistants during this project. ChatGPT was used for architecture discussions, implementation guidance, debugging, test planning and review, and documentation support. GitHub Copilot was also used where applicable for coding assistance.

I reviewed AI-generated suggestions, made implementation and design decisions, integrated changes, and verified application behavior through tests and manual checks. AI assistance supported the development process; it did not replace reviewing and validating the resulting code.

Before submission, place every AI session used for this assessment in the `prompts/` directory as an original tool export or public share link. Keep exported files in the formats provided by the tools; do not summarize, edit, or convert them. Redact only credentials or personal information where necessary. Verify that no assessment-related session has been omitted.
