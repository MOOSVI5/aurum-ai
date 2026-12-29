# MOMI | CREATOR | STUDIO

**Create. Launch. Discover.**

A separate app-directory and creator-submission MVP, kept isolated from the existing Aurum AI files.

## Current preview
- Responsive public app directory
- Search and category filters
- App detail links for entries with public URLs
- Submission form preview for apps already hosted publicly

## Supabase foundation
An initial schema migration is included at `supabase/migrations/202612290001_initial_apps.sql`.

It creates the `public.apps` directory table with:
- Developer ownership via Supabase Auth user IDs
- Pending, approved, and rejected review states
- Public reads restricted to approved apps
- Developers limited to their own pending submissions
- Category and owner indexes

**Important:** The migration has not been applied. The only Supabase project currently visible in the selected 6511 account is AURUM-Ai, and it is inactive. It has deliberately not been activated or modified.

## Remaining implementation
1. Attach a dedicated active Supabase project for Creator Studio.
2. Apply the migration and verify RLS policies.
3. Add Supabase Auth sign-in and session handling.
4. Replace the browser-only preview form with authenticated database submissions.
5. Add developer dashboard for managing pending submissions.
6. Add an admin review flow to approve or reject apps.
7. Load only approved apps in the public directory.

Do not put a Supabase service-role key in browser code. Use only the publishable/anon key client-side and enforce access through RLS.

## Run
Open `index.html` in a browser, or serve this directory with any static web host.
