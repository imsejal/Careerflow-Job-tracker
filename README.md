# Careerflow — Job Application Tracker

> A clean, private workspace to organize every job application, interview, and offer in one place.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=161616)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-node%3Asqlite-003B57?logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-1F2937?logo=jsonwebtokens&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

Job hunting involves dozens of tabs, spreadsheets, and forgotten follow-ups. **Careerflow** replaces that with a single responsive dashboard where you record each role, move it through your pipeline (`Applied → Interview → Offer → Rejected`), and see your progress at a glance. Every account has its own private data.

---

## Features

- **Account authentication** — register, sign in, sign out, and stay logged in via a signed JWT in an `httpOnly` cookie
- **Private per-user data** — every query is scoped to the authenticated user
- **Application CRUD** — add, edit, and delete applications with company, role, status, date, location, salary, job link, and notes
- **Quick status updates** — change an application's stage directly from the table
- **Pipeline snapshot** — animated stacked progress bar and status breakdown
- **Dashboard stats** — live counts for total, applied, interview, offer, and rejected
- **Search, filter & sort** — find roles by company, role, location, or notes; filter by status; sort by recency, company, or applied date
- **Polished UI** — responsive layout, subtle animations, skeleton loading, toast feedback, and keyboard-friendly modal

---

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Frontend | React 19, Vite 8, React Router 7 | Single-page dashboard and routing |
| Backend | Node.js, Express 4 | REST API, validation, auth middleware |
| Database | SQLite (`node:sqlite`) | Embedded relational storage, zero setup |
| Auth | `bcryptjs`, `jsonwebtoken`, `cookie-parser` | Password hashing + httpOnly cookie sessions |
| Tooling | `dotenv`, `cors`, `oxlint`, VS Code tasks | Config, cross-origin cookies, linting, one-command start |

---

## How It Works

```
React SPA (localhost:5173)
   │  fetch(..., { credentials: "include" })
   ▼
Express REST API (localhost:5001)
   │  requireAuth verifies JWT from httpOnly cookie
   ▼
SQLite database (server/data.db)
```

1. On register, the password is hashed with **bcrypt** and the user is stored in SQLite.
2. On login/register, the server signs a **JWT** (7-day expiry) and sets it as an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production). Client-side JavaScript cannot read the token.
3. `GET /api/auth/me` restores the session on page load; `requireAuth` protects all `/api/applications` routes.
4. Application queries always include `WHERE user_id = ?`, so one account can never read or modify another account's records.
5. Foreign key `ON DELETE CASCADE` keeps the database clean when a user is removed.

### Data Model

- **`users`** — `id`, `name`, `email` (unique), `password_hash`, `created_at`
- **`applications`** — `id`, `user_id`, `company`, `role`, `status`, `location`, `job_url`, `salary`, `applied_date`, `notes`, `created_at`, `updated_at`

---

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/auth/register` | Create an account and start a session |
| `POST` | `/api/auth/login` | Sign in and start a session |
| `POST` | `/api/auth/logout` | Clear the session cookie |
| `GET` | `/api/auth/me` | Get the current user |
| `GET` | `/api/applications` | List applications (`q`, `status`, `sort`) |
| `GET` | `/api/applications/stats` | Total and counts by status |
| `POST` | `/api/applications` | Create an application |
| `PUT` | `/api/applications/:id` | Update an application |
| `DELETE` | `/api/applications/:id` | Delete an application |

All `/api/applications` routes require authentication.

---

## Getting Started

### Prerequisites

- **Node.js 22.5+** (uses the built-in `node:sqlite` module — no external database to install) and npm
- On Windows, [fnm](https://github.com/Schniz/fnm) or another Node version manager is recommended

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd job-tracker

cd server && npm install
cd ../client && npm install
```

### 2. Configure environment variables

Copy the example files and fill in a strong secret:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

| File | Variable | Default | Description |
| --- | --- | --- | --- |
| `server/.env` | `PORT` | `5001` | API port |
| `server/.env` | `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed frontend origin for CORS |
| `server/.env` | `JWT_SECRET` | — | Long random string used to sign tokens |
| `server/.env` | `NODE_ENV` | `development` | Set to `production` for `Secure` cookies |
| `client/.env` | `VITE_API_URL` | `http://localhost:5001` | API base URL |

> Generate a secret with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### 3. Run in development

In two terminals:

```bash
# Terminal 1 — API (http://localhost:5001)
cd server
npm run dev
```

```bash
# Terminal 2 — Client (http://localhost:5173)
cd client
npm run dev
```

Open **http://localhost:5173**, create an account, and start adding applications. The SQLite file `server/data.db` is created automatically on first start and is gitignored.

### VS Code shortcut

Open the repository folder and press **`Ctrl + Shift + B`** to launch both servers in parallel (`.vscode/tasks.json` handles the setup).

### Production build

```bash
cd client
npm run build
```

Serve the `client/dist` folder and set `CLIENT_ORIGIN` to the deployed frontend URL, `VITE_API_URL` to the deployed API URL, `NODE_ENV=production`, and a strong `JWT_SECRET`.

---

## Project Structure

```text
job-tracker/
├── .vscode/
│   └── tasks.json                 # Start API + client together (Ctrl+Shift+B)
├── server/
│   ├── .env.example
│   ├── src/
│   │   ├── index.js               # Express app, CORS, routes
│   │   ├── db.js                  # SQLite schema + connection
│   │   ├── middleware/auth.js     # JWT signing, cookie helpers, requireAuth
│   │   └── routes/
│   │       ├── auth.js            # register / login / logout / me
│   │       └── applications.js    # CRUD, search, filter, sort, stats
│   └── data.db                    # Auto-created, gitignored
└── client/
    ├── .env.example
    ├── index.html
    └── src/
        ├── api.js                 # Fetch wrapper with credentials: "include"
        ├── AuthContext.jsx        # Session state and auth actions
        ├── App.jsx                # Routes + protected/public guards
        ├── ProtectedRoute.jsx
        ├── index.css              # Design system and animations
        ├── components/
        │   ├── AuthLayout.jsx
        │   ├── ApplicationModal.jsx
        │   └── BrandMark.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            └── Dashboard.jsx
```

---

## Possible Enhancements

- Status timeline / activity history per application
- Follow-up reminders and interview prep notes
- CSV import/export
- Charts for applications over time and conversion rates
- Email notifications and OAuth login
