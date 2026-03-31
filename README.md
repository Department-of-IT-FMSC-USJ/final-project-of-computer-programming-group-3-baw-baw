# Baw Baw - Dog Rescue Platform

Baw Baw is a full-stack web platform for dog adoption and community rescue support.
It includes:

- A React frontend for public browsing and user dashboards
- A FastAPI backend with MySQL persistence
- JWT authentication, dog listings, adoption requests, and lost/found alerts

## Core Features

- User signup/login with secure password hashing
- Profile management
- Dog listing management (create, edit, delete)
- Dog image upload and storage
- District-based filtering for listings
- Adoption request flow:
  - adopter submits request
  - owner reviews requester details
  - owner approves/rejects
  - approved dogs become adopted/unavailable
- Lost & Found alerts management
- Automatic cleanup of uploaded dog images when a listing is deleted

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion, React Icons
- Backend: FastAPI, SQLAlchemy, PyMySQL, JWT
- Database: MySQL

## Repository Structure

```text
baw-baw/
├── backend/      # FastAPI + MySQL API
├── frontend/     # React + Vite client app
└── README.md     # Project guide (this file)
```

## Prerequisites

Install these on your machine:

- Python 3.10+ (3.12 recommended)
- Node.js 18+ and npm
- MySQL Server 8+
- Git (optional but recommended)

## Quick Start (Run Full Project)

### 1) Start Backend

```bash
cd backend
cp .env.example .env
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python init_db.py
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URLs:

- API base: `http://127.0.0.1:8000/api/v1`
- Swagger docs: `http://127.0.0.1:8000/docs`

### 2) Start Frontend (new terminal)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend URL:

- `http://localhost:5173`

## Environment Configuration

### Backend `.env` (`backend/.env`)

Create from:

```bash
cp backend/.env.example backend/.env
```

Required values:

```env
APP_NAME=Baw Baw API
API_PREFIX=/api/v1
SECRET_KEY=replace-with-a-long-random-string
ACCESS_TOKEN_EXPIRE_MINUTES=1440
ALGORITHM=HS256

MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_DB=bawbaw

CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
UPLOAD_DIR=app/uploads
BASE_URL=http://localhost:8000
```

### Frontend `.env` (`frontend/.env`)

Create from:

```bash
cp frontend/.env.example frontend/.env
```

Required value:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

## Windows Notes

For backend, use:

```bat
cd backend
start_backend.bat
```

Or manually (PowerShell/CMD):

```bat
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python init_db.py
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Development Workflow

1. Run backend server.
2. Run frontend dev server.
3. Use the app normally from the frontend.
4. Verify saved data in MySQL (all major user actions are persisted).

## Useful Commands

### Backend

```bash
cd backend
source .venv/bin/activate
python init_db.py
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm run dev
npm run build
npm run preview
```

## Troubleshooting

- `Access denied for user 'root'@'localhost'`:
  - Fix `MYSQL_USER` / `MYSQL_PASSWORD` in `backend/.env`.
- `Can't connect to MySQL server`:
  - Ensure MySQL is running and `MYSQL_HOST`/`MYSQL_PORT` are correct.
- Frontend cannot reach backend:
  - Verify backend is running on `127.0.0.1:8000`.
  - Check `frontend/.env` `VITE_API_BASE_URL`.
- CORS errors:
  - Add frontend origin to `CORS_ORIGINS` in `backend/.env`.

## Additional Documentation

- Backend guide: [`backend/README.md`](backend/README.md)
- Frontend guide: [`frontend/README.md`](frontend/README.md)
