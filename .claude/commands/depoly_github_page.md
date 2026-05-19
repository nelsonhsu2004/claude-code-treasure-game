Deploy the frontend of this project to GitHub Pages and push source code to GitHub. Follow every step in order.

## Step 1 — Collect required info

Ask the user for:
- Their **GitHub username** (e.g. `nelsonwei2004`)
- The **repository name** they want to create (e.g. `treasure-game`)

Store these as `GITHUB_USER` and `REPO_NAME` for use in later steps.

## Step 2 — Warn about backend limitations

GitHub Pages only serves static files. The Express/SQLite backend **will not run** on GitHub Pages. Inform the user clearly:

> **Important:** GitHub Pages hosts static files only. The Express backend (auth, score-saving) will not work after deployment. The game itself will load and play, but sign-up/sign-in and score persistence will be unavailable. If you need a working backend, use the `/depoly_vercel` command instead.

Ask the user if they want to continue with a frontend-only deploy. If they say no, stop here.

## Step 3 — Check prerequisites

Check that the following tools are installed. If any are missing, install them:

```
git --version          # must exist
gh --version           # GitHub CLI — install from https://cli.github.com if missing
node --version         # must exist
```

If `gh` is not installed, tell the user to install it and run `gh auth login` before proceeding.

Check that the user is authenticated with GitHub CLI:
```
gh auth status
```
If not authenticated, instruct the user to run:
```
gh auth login
```
and wait for confirmation before continuing.

## Step 4 — Configure Vite base URL

GitHub Pages serves the app at `https://<GITHUB_USER>.github.io/<REPO_NAME>/`, so Vite must know the sub-path.

Read `vite.config.ts`. Find the `defineConfig({...})` call and add (or update) the `base` property:

```ts
base: process.env.NODE_ENV === 'production' ? '/<REPO_NAME>/' : '/',
```

Replace `<REPO_NAME>` with the actual repo name the user provided. Make only this minimal change — do not rewrite the file.

## Step 5 — Install gh-pages and add deploy script

Install the `gh-pages` package as a dev dependency:
```
npm install --save-dev gh-pages
```

Open `package.json` and add the following two entries to the `"scripts"` section:
```json
"predeploy": "npm run build",
"deploy": "gh-pages -d build"
```

Make only these additions — do not change any existing scripts.

## Step 6 — Build the frontend

Run:
```
npm run build
```

Fix any build errors before continuing. Common issue: if assets are not loading, double-check the `base` value set in Step 4.

## Step 7 — Initialize git and push source code

Check if the project already has a git repository:
```
git status
```

If git is **not** initialized, run:
```
git init
git add .
git commit -m "Initial commit"
```

If git **is** initialized, stage and commit any uncommitted changes:
```
git add .
git commit -m "Configure for GitHub Pages deployment"
```

Skip the commit if there is nothing to commit (clean working tree).

## Step 8 — Create GitHub repository and push

Create a new public GitHub repository using the GitHub CLI:
```
gh repo create <REPO_NAME> --public --source=. --remote=origin --push
```

Replace `<REPO_NAME>` with the actual repo name.

If the remote `origin` already exists (re-deploy scenario), push manually instead:
```
git push -u origin main
```

If the default branch is `master` rather than `main`, substitute accordingly.

## Step 9 — Deploy to GitHub Pages

Run the deploy script:
```
npm run deploy
```

This builds the project (via `predeploy`) and pushes the `build/` directory to the `gh-pages` branch of the repository.

## Step 10 — Enable GitHub Pages in repository settings

GitHub Pages may need to be pointed at the `gh-pages` branch. Enable it with the GitHub CLI:
```
gh api repos/<GITHUB_USER>/<REPO_NAME>/pages \
  --method POST \
  -f source[branch]=gh-pages \
  -f source[path]=/
```

If the command fails with "already enabled", that is fine — continue to the next step.

## Step 11 — Report the live URL

GitHub Pages can take 1–3 minutes to publish after the first deploy. The live URL will be:

```
https://<GITHUB_USER>.github.io/<REPO_NAME>/
```

Report both URLs to the user:
- **Source code:** `https://github.com/<GITHUB_USER>/<REPO_NAME>`
- **Live site:** `https://<GITHUB_USER>.github.io/<REPO_NAME>/`

Tell the user to wait up to 3 minutes and then open the live site URL in their browser. If the page shows a 404, they can also verify the Pages setting is active at:
`https://github.com/<GITHUB_USER>/<REPO_NAME>/settings/pages`
