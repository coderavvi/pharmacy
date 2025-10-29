# ABU Sick Bay Pharmacy Inventory Management System

A full-stack monorepo web app for managing pharmacy inventory, dispensing, requests, and reporting for ABU Sick Bay.

## Project Structure

- `/client` — React (Vite) frontend with Tailwind CSS
- `/server` — Express backend with SQLite3

## Prerequisites

- Node.js (v18+ recommended)
- npm

## Setup Instructions

### 1. Clone the repository

```
git clone <repo-url>
cd pharmacy
```

### 2. Install dependencies

#### Backend

```
cd server
npm install
```

#### Frontend

```
cd ../client
npm install
```

### 3. Seed the database

```
cd ../server
node seed.js
```

This creates the SQLite database with sample drugs and an admin account:

- **Email:** admin@pharmacy.com
- **Password:** admin123

### 4. Environment Variables

Create a `.env` file in `/server` (optional, defaults are provided):

```
PORT=5000
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
```

### 5. Run the app

#### Start backend API

```
cd server
npm run dev
```

#### Start frontend

```
cd ../client
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## Scripts

- **Frontend:** `npm run dev` (Vite dev server)
- **Backend:** `npm run dev` (nodemon hot-reload)

## Features

- JWT authentication (admin/staff roles)
- Drug inventory management
- Dispensing and requests
- Role-based dashboards
- Reports and alerts
- Modern, responsive UI

## Notes

- For production, set secure secrets in `.env` and use HTTPS.
- API endpoints are under `/api` (see backend code for details).

---

© 2025 ABU Sick Bay Pharmacy Inventory
# pharmacy
# pharma
