# Baw Baw Frontend (React + Vite)

Frontend client for the Baw Baw dog rescue platform.
It connects to the FastAPI backend and persists all major user actions (auth, dog listings, adoption requests, lost/found alerts).

## Features

- Landing/splash experience with animation
- Signup/login and protected routes
- Profile update UI
- Browse dogs for adoption
- District filtering for dogs
- Submit adoption requests via popup form
- Owner dashboard:
  - manage own dog listings
  - upload listing images
  - see adopted vs available status
  - review and approve/reject adoption requests
- Lost & Found public board with filters
- Lost & Found user management (create/edit/delete)

## Stack

- React 19
- Vite 8
- Tailwind CSS
- React Router
- Framer Motion
- React Icons + Lucide Icons

## Prerequisites

- Node.js 18+
- npm 9+
- Backend running (`http://127.0.0.1:8000` by default)

## Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App URL:

- `http://localhost:5173`

## Environment Variables (`frontend/.env`)

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

If backend URL changes, update this value and restart frontend dev server.

## Scripts

```bash
npm run dev      # Start Vite dev server
npm run build    # Production build
npm run preview  # Preview production build locally
npm run lint     # Run lint checks
```

## Main Routes

- `/` - Splash page
- `/gateway` - Entry choices
- `/auth` - Signup/login
- `/home` - Home
- `/selling-dogs` - Public adoption list
- `/lost-and-found` - Public lost/found board
- `/profile` - User profile
- `/selling-dogs/manage` - Manage own dog listings
- `/lost-and-found/manage` - Manage own lost/found alerts
- `/adoption-requests` - Owner inbox for adoption requests

## API Integration Notes

- Auth token is stored in `localStorage` (`bawbaw_token`).
- User profile is cached in `localStorage` (`bawbaw_user`).
- Protected API calls include `Authorization: Bearer <token>`.
- API error parsing is normalized so backend validation errors display as readable messages.
- Empty `204 No Content` responses are handled safely.

## Troubleshooting

- Frontend shows network/API errors:
  - Check backend is running.
  - Check `VITE_API_BASE_URL` in `.env`.
- CORS errors:
  - Ensure frontend URL is included in backend `CORS_ORIGINS`.
- Build issues after dependency changes:
  - remove `node_modules` and reinstall:
    - `rm -rf node_modules package-lock.json`
    - `npm install`

## Related Docs

- Project guide: [`../README.md`](../README.md)
- Backend guide: [`../backend/README.md`](../backend/README.md)
