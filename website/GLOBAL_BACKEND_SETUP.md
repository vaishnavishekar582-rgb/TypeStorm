# TypeStorm Global Leaderboard – Backend Setup & GitHub Pages Guide

The Global Leaderboard website (`website/public/leaderboard.html`) uses **Supabase** (Auth + PostgreSQL + Row Level Security + Realtime) so it works securely from static **GitHub Pages** without exposing any secret keys.

---

## 1. Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor -> New Query**, paste the complete contents of [`website/supabase/schema.sql`](supabase/schema.sql), and click **Run**.
   - Creates `profiles`, `race_results`, `personal_bests`, and the `leaderboard_rankings` view.
   - Enforces unique usernames (`profiles_username_lower_uidx`), minimum `90%` qualifying accuracy, tie-breakers (`best_wpm DESC, best_accuracy DESC, achieved_at ASC`), and strict Row Level Security (RLS).
   - Enables Supabase Realtime on `personal_bests`.

## 2. Configure Authentication
1. In Supabase Dashboard, go to **Authentication -> Providers -> Email**.
2. Keep **Email** enabled.
   - *(Optional for faster testing)*: Disable **Confirm email** under **Authentication -> Providers -> Email** if you want racers to register and submit scores immediately without email verification.
3. Under **Authentication -> URL Configuration**, add your GitHub Pages URL (for example `https://vaishnavishekar582-rgb.github.io/TypeStorm/`) to **Site URL** and **Redirect URLs**.

## 3. Add Your Public Supabase Keys to Frontend Config
1. In Supabase Dashboard, open **Project Settings -> API**.
2. Copy:
   - **Project URL** (`https://<project-ref>.supabase.co`)
   - **anon / public key** (safe for frontend use; **NEVER** copy or commit the `service_role` secret key!)
3. Edit `website/public/js/supabase-config.js`:
   ```js
   window.TYPESTORM_SUPABASE_CONFIG = {
       url: 'https://YOUR_PROJECT_REF.supabase.co',
       anonKey: 'YOUR_PUBLIC_ANON_KEY'
   };
   ```

## 4. Deploy to GitHub Pages
1. Commit and push `website/public/` (including `leaderboard.html` and `js/supabase-config.js`) to `main`.
2. Your existing `.github/workflows/pages.yml` automatically publishes `website/public` to:
   `https://vaishnavishekar582-rgb.github.io/TypeStorm/`
3. Visit:
   - Practice & Racing Game: `https://vaishnavishekar582-rgb.github.io/TypeStorm/`
   - Global Championship Leaderboard: `https://vaishnavishekar582-rgb.github.io/TypeStorm/leaderboard.html`
