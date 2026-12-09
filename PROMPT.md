# Reusable build prompt

Build a polished, beginner-friendly Snake game with a shared leaderboard. We will use **GitHub for the code**, **Vercel for hosting and automatic deployments**, and **Supabase for user authentication and the database**.

Requirements:
- Make a responsive, attractive browser game. Snake should move with arrow keys and WASD, eat food, grow, track score, and end when it hits a wall or itself. Include start, pause, and restart controls.
- Let multiple people create accounts and sign in using Supabase email/password authentication. Show the signed-in player and provide sign out. Handle Supabase email confirmation clearly.
- Save each signed-in player's score and display name to Supabase when a run ends. Show a shared leaderboard of the ten highest scores and allow it to refresh.
- Use Supabase Row Level Security: anyone may read leaderboard rows, while signed-in users may insert scores only for their own user ID. Never expose a service-role key in frontend code.
- Include the SQL schema and policies, an `.env.example` with placeholders, `.gitignore`, and a README with clear local setup, GitHub upload, Vercel deployment, and Supabase URL configuration steps.
- Use environment variables for the Supabase project URL and public anon/publishable key. Include a brief explanation that browser-submitted scores can be tampered with and need server-side validation for a serious competition.
- Keep the code simple enough for a beginner to follow, and explain the role of GitHub, Vercel, and Supabase.

Return a complete project folder that can be uploaded to a new GitHub repository and deployed on Vercel.
