# Baw Baw Backend (FastAPI + MySQL)

Backend service for the Baw Baw platform.
It provides authentication, profile management, dog listings, adoption workflows, and lost/found alert APIs.

## Features

- JWT auth (signup, login, current user)
- Profile update (`name`, `email`, `phone`, `district`, `password`)
- Dog listings CRUD
- Multi-image dog upload
- District and search filtering for dog listings
- Adoption requests:
  - create request
  - requester history
  - owner inbox
  - owner approve/reject
  - requester cancel pending request
- Lost & Found alerts CRUD
- Static file serving for uploads
- Uploaded image cleanup when listing is deleted

## Stack

- FastAPI
- SQLAlchemy
- MySQL + PyMySQL
- `python-jose` for JWT
- `passlib` for password hashing

## Project Layout

```text
backend/
├── app/
│   ├── api/routes/        # Route modules
│   ├── core/              # Config, DB, security
│   ├── models/            # SQLAlchemy models
│   ├── schemas/           # Pydantic schemas
│   ├── uploads/           # Uploaded dog images
│   └── main.py            # FastAPI app entrypoint
├── .env.example
├── init_db.py             # DB auto-create utility
├── requirements.txt
├── start_backend.bat
└── start_backend.sh
```

## Prerequisites

- Python 3.10+
- MySQL Server running locally/remotely

## Setup (Manual)

```bash
cd backend
# On Windows (PowerShell):
.\.venv\Scripts\Activate.ps1
# On Windows (Command Prompt):
# .\.venv\Scripts\activate.bat
# On Linux/macOS:
# source .venv/bin/activate

pip install -r requirements.txt
python init_db.py
```

Run server:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API docs:

- Swagger: `http://127.0.0.1:8000/docs`
- ReDoc: `http://127.0.0.1:8000/redoc`

## Quick Start Scripts

### Linux/macOS

```bash
./start_backend.sh
```

### Windows

```bat
start_backend.bat
```

These scripts create `.env` (if missing), create venv, install dependencies, initialize DB, and run Uvicorn.

## Environment Variables (`backend/.env`)

```env
APP_NAME=Baw Baw API
API_PREFIX=/api/v1
SECRET_KEY=replace-with-a-long-random-string
ACCESS_TOKEN_EXPIRE_MINUTES=1440
ALGORITHM=HS256

MYSQL_USER=root
MYSQL_PASSWORD=password
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_DB=bawbaw

CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
UPLOAD_DIR=app/uploads
BASE_URL=http://localhost:8000
```

### Notes

- Use a strong random `SECRET_KEY` in real deployments.
- Make sure MySQL user has permissions to create and use `MYSQL_DB`.
- `init_db.py` creates the database if it does not exist.

## API Overview

Base URL: `http://127.0.0.1:8000/api/v1`

### Auth

- `POST /auth/signup`
- `POST /auth/login`
- `GET /auth/me` (auth)
- `PATCH /auth/me` (auth)

### Dogs

- `POST /dogs` (auth)
- `GET /dogs`
- `GET /dogs/districts`
- `GET /dogs/my-listings` (auth)
- `GET /dogs/{dog_id}`
- `PATCH /dogs/{dog_id}` (auth)
- `DELETE /dogs/{dog_id}` (auth)
- `POST /dogs/{dog_id}/images` (auth, multipart)

### Adoptions

- `POST /adoptions` (auth)
- `GET /adoptions/me` (auth)
- `GET /adoptions/owner/inbox` (auth)
- `PATCH /adoptions/{request_id}/status` (auth, owner)
- `PATCH /adoptions/{request_id}/cancel` (auth, requester)

### Lost & Found

- `GET /lost-found`
- `GET /lost-found/districts`
- `GET /lost-found/my-alerts` (auth)
- `POST /lost-found` (auth)
- `PATCH /lost-found/{alert_id}` (auth)
- `DELETE /lost-found/{alert_id}` (auth)

## Authentication

Protected routes require:

```http
Authorization: Bearer <access_token>
```

`signup` and `login` return:

```json
{
  "access_token": "<jwt>",
  "token_type": "bearer",
  "user": { ... }
}
```

## Troubleshooting

- `Access denied for user`:
  - Fix `MYSQL_USER` / `MYSQL_PASSWORD` in `.env`.
- `Can't connect to MySQL server`:
  - Verify MySQL is running and host/port are correct.
- Password hashing/runtime issues in old venv:
  - recreate venv and reinstall:
    - `rm -rf .venv`
    - `python -m venv .venv`
    - Activate venv:
      - Windows (PS): `.\.venv\Scripts\Activate.ps1`
      - Linux/macOS: `source .venv/bin/activate`
    - `pip install -r requirements.txt`
- CORS blocked requests from frontend:
  - add frontend origin in `CORS_ORIGINS`.
