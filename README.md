# Neon Snake — Supabase + Vercel + GitHub

A small Snake game with email/password accounts and a shared top-ten leaderboard. This is a learning starter: the frontend is Vite, Supabase provides authentication and the database, GitHub stores the code, and Vercel hosts the site.

## What is included

- Snake with keyboard controls, pause, restart, score, and food.
- Supabase sign up, sign in, and sign out.
- Global leaderboard reading the ten highest scores.
- `supabase-schema.sql` to create the table and its access rules.
- `PROMPT.md` with a reusable prompt describing the project.

## 1. Create the Supabase project

1. Create a project in Supabase and wait for it to finish provisioning.
2. In **SQL Editor**, open `supabase-schema.sql`, paste its contents, and run it.
3. In **Project Settings → API** (or **Data API** in newer dashboards), copy the Project URL and the public anon/publishable key. The frontend needs only the public key; never put a `service_role` key in browser code.
4. In **Authentication → URL Configuration**, set the site URL to your local address while developing (`http://localhost:5173`). Add the deployed Vercel URL to the redirect URLs after deploying. Email confirmation may be enabled; with confirmation enabled, new users need to click the emailed link before signing in.

## 2. Run it locally

Requires Node.js 20.19+ (or a newer supported release).

```sh
npm install
cp .env.example .env.local
```

Edit `.env.local` and set the two values from Supabase:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-or-publishable-key
```

Then start the development server:

```sh
npm run dev
```

Open the local URL printed in the terminal (normally `http://localhost:5173`). `.env.local` is ignored by Git.

## 3. Upload to GitHub

Create a new empty repository on GitHub. Unzip this project, open a terminal in the `snake-supabase-starter` folder, then run:

```sh
git init
git add .
git commit -m "Add Snake leaderboard starter"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with the one GitHub gives you. Alternatively, use GitHub's web interface to upload the unzipped project files. Do not upload `.env.local`.

## 4. Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository.
2. Vercel should detect Vite. The build command is `npm run build`; the output directory is `dist`.
3. In the project's **Settings → Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` with the same public values used locally. Apply them to the environments you plan to use.
4. Deploy. Add the final Vercel URL to Supabase **Authentication → URL Configuration** as the site URL and an allowed redirect URL.
5. Redeploy after changing environment variables.

## Teaching map

- **GitHub:** source history and the place to upload/push the project.
- **Vercel:** connects to the GitHub repo, builds the Vite app, and hosts the website. A push to the connected branch triggers a new deployment.
- **Supabase:** accounts, email confirmation, and the shared `scores` database table.
- **Environment variables:** let the deployed frontend know which Supabase project to use. The public anon/publishable key is intended for browser use when Row Level Security is configured. Keep service-role secrets on a trusted server only.

## Learning limitation

This starter writes a score from the browser, so a determined player can alter requests or submit an implausible score. The SQL checks account ownership and positive integer scores, but it cannot prove that a score came from a real game. For a competitive or prize-based leaderboard, validate game runs on a trusted server/Edge Function and add rate limits or other abuse controls.
