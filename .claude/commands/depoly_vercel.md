Deploy this full-stack project (React + Express/SQLite) to Vercel. Follow every step in order.

## Step 1 — Check Vercel CLI

Run `vercel --version`. If the command is not found, install it globally:
```
npm install -g vercel
```

## Step 2 — Create vercel.json

Create (or overwrite) `vercel.json` in the project root with this content:

```json
{
  "version": 2,
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/index.js" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

## Step 3 — Create the Vercel API entry point

Create `api/index.js` in the project root. This file wraps the Express app as a Vercel serverless function:

```js
const app = require('../server/index.js');
module.exports = app;
```

Then open `server/index.js` and check how the server is started. If it ends with `app.listen(...)`, add a conditional so the listen call only runs when NOT in a serverless environment, and export `app` at the bottom:

```js
if (require.main === module) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
module.exports = app;
```

Read `server/index.js` first and make the minimal edit needed — do not rewrite the whole file.

## Step 4 — Note about SQLite on Vercel

Vercel runs stateless serverless functions; the `game.db` file will not persist between requests. Warn the user clearly:

> **Important:** The Express backend uses SQLite (`game.db`). On Vercel, each serverless invocation may get a fresh database — user accounts and scores will not persist between deploys or cold starts. Auth and score-saving will work during a single warm invocation but data is not durable. For production persistence, migrate to a hosted database (e.g., Vercel Postgres, PlanetScale, Turso).

## Step 5 — Build the frontend

Run:
```
npm run build
```

Fix any build errors before continuing.

## Step 6 — Deploy to Vercel

Run:
```
vercel --prod
```

When prompted:
- **Set up and deploy** → `Y`
- **Which scope** → pick the user's personal account
- **Link to existing project?** → `N` (first deploy) or `Y` if re-deploying
- **Project name** → accept default or use `treasure-game`
- **In which directory is your code located?** → `.` (current directory)

If the CLI asks about overriding settings, accept the defaults.

## Step 7 — Report the URL

After deployment succeeds, the CLI prints a production URL like:
```
https://treasure-game-xxxx.vercel.app
```

Report that URL to the user so they can open the live project in their browser.
