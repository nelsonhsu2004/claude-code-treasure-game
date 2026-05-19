# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install         # install dependencies
npm run dev         # start both Vite (port 3000) and Express server (port 3001) concurrently
npm run dev:client  # Vite only
npm run dev:server  # Express server only
npm run build       # build to build/ directory
```

No test framework is configured.

## Architecture

This is a full-stack single-page game: a React/TypeScript frontend (Vite + SWC) paired with an Express/SQLite backend.

### Frontend (`src/`)

All game logic lives in **`src/App.tsx`**, split into two components:
- `Game` — renders the 3 chest grid, score display, and end-game state; calls `openBox(id)` on click
- `App` — wraps `Game` with `<AuthProvider>` and `<AuthModal>`, which gate access behind sign-in

**Game mechanics:**
- 3 treasure boxes, one randomly assigned treasure on `initializeGame()`
- Clicking a box calls `openBox(id)`, which updates score (+100 treasure, -50 skeleton) and checks end conditions
- Game ends when the treasure box is found OR all boxes are opened
- On game end, signed-in users have their score saved via `saveScore()` from `src/lib/api.ts`

**Auth flow:**
- `src/context/AuthContext.tsx` — React context providing `user`, `isGuest`, `login`, `register`, `logout`, `playAsGuest`; persists token + user to `localStorage`
- `src/components/AuthModal.tsx` — modal dialog (always open when unauthenticated) with Sign Up / Sign In tabs and guest mode; uses `react-hook-form` for validation; defaults to the Sign Up tab
- Guests can play but scores are not saved

**API layer (`src/lib/api.ts`):**
- Thin `fetch` wrapper that reads `Authorization: Bearer <token>` from `localStorage`
- Endpoints: `POST /api/auth/signup`, `POST /api/auth/signin`, `POST /api/scores`, `GET /api/scores/me`
- Vite proxies all `/api` requests to `http://localhost:3001` (configured in `vite.config.ts`)

**UI components:**
- `src/components/ui/` — full shadcn/ui component library (Radix UI primitives + Tailwind). Use these for any new UI elements.
- All shadcn components use versioned imports (e.g. `"@radix-ui/react-dialog@1.1.6"`); matching version aliases in `vite.config.ts` resolve these to the installed packages
- `src/components/ui/input.tsx` uses `React.forwardRef` — required for `react-hook-form` to attach its ref to the DOM input and read values on submit
- `src/components/figma/ImageWithFallback.tsx` — `<img>` wrapper that shows a placeholder SVG on load error
- Animations use `motion/react` (Framer Motion)

**Path alias:** `@` resolves to `./src` (configured in `vite.config.ts`). There is no `tsconfig.json` at the project root — VS Code shows TypeScript errors for missing `@types/react`, but the app runs correctly because SWC handles transpilation without type-checking.

**Styling:** Tailwind CSS (pre-compiled into `src/index.css`). Amber color palette for the pirate/treasure theme. All styles are inline Tailwind classes — no CSS modules.

### Backend (`server/`)

Express server (CommonJS) running on port 3001.

- `server/index.js` — entry point; mounts `/api/auth` and `/api/scores` routers
- `server/db.js` — initializes `better-sqlite3` database at `game.db` (project root); creates `users` and `scores` tables on startup
- `server/routes/auth.js` — `POST /signup` (bcrypt hash) and `POST /signin` (bcrypt compare + JWT issue)
- `server/routes/scores.js` — `POST /` save score and `GET /me` fetch own scores (both require auth)
- `server/middleware/auth.js` — JWT verification middleware (`requireAuth`)
- `server/config.js` — JWT secret and 7-day expiry

**Database schema (`game.db` in project root):**
```
users  (id, username, email, password_hash, created_at)
scores (id, user_id → users, score, played_at)
```

**Assets:**
- `src/assets/` — PNG images for closed chest, opened chest (treasure), opened chest (skeleton), and key icon
- `src/audios/` — `chest_open.mp3` (normal open) and `chest_open_with_evil_laugh.mp3` (skeleton reveal)
