# Putting Landmark Maps online

The hosted version runs as **one web service** that serves both the website and the API,
plus a cloud MySQL-compatible database:

| Part | Service | Cost (checked December 2026) |
|---|---|---|
| Code | GitHub | Free |
| Database | TiDB Cloud Starter (MySQL-compatible) | Free tier per TiDB's site, check the quota |
| Website + API | Render (Node web service) | Free plan; sleeps after 15 min idle, ~1 min to wake |

Free plans change. Check each provider's pricing page before you sign up.

## 0. Before you start
- Export your database to `database/schema.sql` (see `database/HOW_TO_EXPORT_schema.sql.txt`).
- Node.js 20.19+ or 22.12+ and Git installed.

## 1. Test "one address" mode on your computer
```bash
cd client
npm install
npm run build
cd ../server
npm install
npm start
```
Open **http://localhost:5000**. The whole website is served from that one address. If it
works here, hosting it will work the same way.

While developing you still use two terminals: `npm start` in `server` and `npm run dev` in `client`.

## 2. Put the code on GitHub
1. Create a free account at github.com and click **New repository** (name: `landmark-maps`).
   Do not tick "Add a README".
2. In the `landmark` folder (Git Bash):
```bash
git init
git add .
git commit -m "Landmark Maps"
git branch -M main
git remote add origin https://github.com/<your-username>/landmark-maps.git
git push -u origin main
```
`.gitignore` keeps `node_modules`, `dist` and `.env` (your passwords) out of GitHub.
Check on github.com that there is **no** `.env` file in the repository.

## 3. Create the cloud database (TiDB Cloud)
1. Sign up at tidbcloud.com and create a **Starter** instance (choose the region nearest you).
2. Click **Connect**, choose the **Public** endpoint and set a password.
3. Write down: **host**, **port** (4000), **user** (looks like `xxxx.root`) and **password**.
4. If connections are refused later, look for an IP access list in the console and allow all addresses.

## 4. Import your data
In the `server` folder (Git Bash), using your own values and the password in single quotes:
```bash
DB_HOST=<host> DB_PORT=4000 DB_USER=<user> DB_PASSWORD='<password>' DB_SSL=true DB_NAME=landmark_db node scripts/importSchema.js ../database/schema.sql
```
It prints the tables and row counts when finished (for example `tourist_spots: 14 row(s)`).
If it says it cannot create `landmark_db`, use `DB_NAME=test` here and in Step 5.

## 5. Publish on Render
1. Sign up at render.com with your GitHub account.
2. **New → Web Service**, pick the `landmark-maps` repository.
3. Settings:
   - **Language:** Node  **Branch:** main  **Root Directory:** leave empty
   - **Build Command:** `cd client && npm install --include=dev && npm run build && cd ../server && npm install`
   - **Start Command:** `cd server && npm start`
   - **Instance Type:** Free
4. Under **Environment Variables** add:

| Name | Value |
|---|---|
| NODE_VERSION | 22.12.0 |
| DB_HOST | your TiDB host |
| DB_PORT | 4000 |
| DB_USER | your TiDB user |
| DB_PASSWORD | your TiDB password |
| DB_NAME | landmark_db |
| DB_SSL | true |

5. Click **Create Web Service** and wait for the build (a few minutes).
6. Open the `https://....onrender.com` address Render shows.

## 6. Check the live site
- The map, 14 destinations, barangays and photos load.
- `https://<your-address>/api/test-db` says "connected".
- Directions, map search and "My Location" work (the hosted site uses HTTPS, which location needs).
- Open it on your phone using mobile data to prove it is public.

## Problems
| Problem | Likely cause and fix |
|---|---|
| First visit takes about a minute | The free plan was asleep. Open the site shortly before a demo. |
| Build fails with a Node/Vite error | Check `NODE_VERSION` is `22.12.0`. |
| Page loads but no destinations | Check `/api/test-db`. If it fails, re-check the DB_* values and `DB_SSL=true`. |
| Some photos are missing | Linux treats `Asdum.jpg` and `asdum.jpg` as different files. Make each `image` value in the database match the file name in `client/public/images` exactly, including capitals. |
| `Access denied` or connection refused | Wrong user or password, or the database blocks your IP. Check the connection details. |

## After it is live
- Put the live address in `README.md`.
- Never put database passwords in the code or on GitHub. They belong in Render's environment variables only.
