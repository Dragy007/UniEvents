# UniEvents — University Event Management System

Full-stack app for discovering, booking, and managing campus events.

## Prerequisites

- **Node.js** 18+

The API auto-starts an **embedded PostgreSQL** on first run (no Docker required).  
Optional: use `docker compose up -d` instead if you prefer Docker.

## Quick start

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Run the app (database migrates & seeds automatically on first API start)

```bash
npm run dev
```

- **Web:** http://localhost:3000  
- **API:** http://localhost:4000/health  

## Demo login (after seed)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@unievents.edu | Password123! |
| Organizer | organizer@unievents.edu | Password123! |
| Faculty | faculty@unievents.edu | Password123! |
| Student | akhil@unievents.edu | Password123! |

Use the quick-fill buttons on the login page during demos.

## Demo flow (5 minutes)

1. **Home** — browse featured events  
2. **Login** as `akhil@unievents.edu` → student dashboard  
3. **Events** → open an event → book / checkout  
4. **Login** as `organizer@unievents.edu` → organizer dashboard  
5. **Scanner** — QR check-in (organizer/faculty/admin)  

## Project structure

```
apps/api   — Express + Prisma + PostgreSQL
apps/web   — Next.js 15 + React 19
```

## Troubleshooting

- **API won't start:** Run `cd apps/api && npm install`, then `npm run db:migrate` and `npm run db:seed`.
- **Empty events list:** Run `npm run db:seed` again.
- **Port in use:** Change `PORT` in `apps/api/.env` or stop other services on 3000/4000.
