# Musimon Project Guide

## Project Overview
A MERN stack application for monthly music battles between friends.
- **Frontend:** React (Vite), Tailwind CSS (to be added)
- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas
- **Auth:** JWT-based authentication

## Development Workflow
- Server: `cd server && npm start` (Once start script is configured)
- Client: `cd client && npm run dev`

## Architecture Notes
- `server/`: Express API, Mongoose Models, JWT Auth Middleware
- `client/`: React components, state management, API services
- Monthly submissions close after day 7; tournament brackets are created from complete three-song submissions.
- Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `server/.env` to provision the single admin account. The password is hashed before it is stored; no admin email address is needed.
- Frontend design uses the Neo-Brutalism UI skill in `.claude/skills/neo-brutalism-ui/SKILL.md`; read it before building, editing, or reviewing UI.

## Git Conventions
- Feature branches: `feature/feature-name`
- Commit messages: Clear and descriptive
