# Athenaeum — MERN Library Management System

A full-stack library management system built with MongoDB, Express, React (Vite), and Node.js. Manages the book catalog, member (receiver) records, and the full issue/return circulation workflow from a single dashboard.

## Features

**Dashboard**
- Live stats: total titles, registered members, books currently issued, overdue loans
- Copies available vs. total, fines outstanding, books returned this month
- Catalog breakdown by genre (chart)
- Recent circulation activity feed

**Book catalog**
- Full book records: title, author, ISBN, genre, publisher, year, edition, language, shelf location, cover image, description, price
- Tracks total copies vs. available copies automatically
- Search by title/author/ISBN, filter by availability, add/edit/delete

**Members (receivers)**
- Full borrower records: name, email, phone, address, membership type (Student/Faculty/General), ID proof, join date, status, per-member borrowing limit
- Auto-generated membership IDs (LIB-0001, LIB-0002, …)
- Search, add/edit/delete, block/deactivate members

**Issue / Return (circulation)**
- Issue a book to a member with one click — validates available copies, active member status, per-member borrowing limits, and duplicate loans
- Automatic due date (14-day loan period, configurable)
- Return workflow with automatic late-fine calculation
- Fine tracking with a "mark as paid" action

**Loan history**
- Full transaction log with filters by status (Issued / Overdue / Returned) and search
- Overdue items are automatically detected and flagged

**Auth**
- JWT-based login/register for librarian and admin accounts
- All API routes except auth are protected

## Tech stack

- **Frontend:** React 18, React Router, Axios, Recharts, Lucide icons, Vite
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Auth:** JSON Web Tokens + bcrypt password hashing

## Project structure

```
library-mern/
├── backend/
│   ├── config/db.js
│   ├── models/          User, Book, Member, Transaction
│   ├── controllers/     auth, books, members, transactions, dashboard
│   ├── routes/
│   ├── middleware/      auth (JWT), error handler
│   ├── utils/           generateToken.js, seed.js
│   └── server.js
└── frontend/
    └── src/
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/  Sidebar, DashboardLayout, Modal, StatCard, ProtectedRoute
        ├── pages/        Login, Register, Dashboard, Books, Members, IssueReturn, Transactions
        └── styles/global.css
```

## Getting started

### 1. Prerequisites
- Node.js 18+
- A running MongoDB instance — either local (`mongod`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
# edit .env and set MONGO_URI to your MongoDB connection string,
# and set JWT_SECRET to a long random string
npm run seed   # creates a default admin login + sample books/members
npm run dev    # starts the API on http://localhost:5000
```

Seeded login: **[email protected]** / **admin123**

### 3. Frontend setup

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
# VITE_API_URL should point at your backend, e.g. http://localhost:5000/api
npm run dev    # starts the app on http://localhost:5173
```

Visit `http://localhost:5173` and sign in with the seeded admin login (or register a new one).

### 4. Production build

```bash
cd frontend
npm run build     # outputs static files to frontend/dist
```
Serve `frontend/dist` with any static host, and run the backend (`npm start`) behind it or on its own domain — just update `VITE_API_URL` and the backend's `CLIENT_URL` accordingly.

## Configuration reference (backend/.env)

| Variable | Description | Default |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | — |
| `JWT_SECRET` | Secret used to sign auth tokens | — |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `CLIENT_URL` | Frontend origin, for CORS | `http://localhost:5173` |
| `FINE_PER_DAY` | Late-return fine, per day, per book | `1` |
| `LOAN_PERIOD_DAYS` | Default loan length in days | `14` |

## Notes

- This is a frontend + backend demo project intended to run locally or be deployed to your own hosting (e.g. Render/Railway for the API, Vercel/Netlify for the frontend, MongoDB Atlas for the database). It isn't pre-connected to any hosting service.
- Passwords are hashed with bcrypt; never commit a real `.env` file.
- The "member" in this system is the book receiver/borrower — their full contact and ID info is captured on registration and shown alongside every loan record.
