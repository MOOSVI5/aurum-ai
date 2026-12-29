# MOMI | CREATOR | STUDIO

**Create. Launch. Discover.**

A separate app-directory and creator-submission MVP, kept isolated from the existing Aurum AI files.

## Current preview
- Responsive public app directory
- Search and category filters
- App detail links for entries with public URLs
- Submission form preview for apps already hosted publicly

## Backend still required
The current page is a front-end prototype. It does not create developer accounts or persist submissions. Connect Supabase Auth and a submissions table before treating developer access or submission intake as production-ready.

Suggested initial data model:
- `profiles`: id (auth user UUID), display_name, created_at
- `apps`: id, owner_id, name, slug, public_url, category, description, status (pending/approved/rejected), created_at, updated_at

Use row-level security so developers can manage only their own submissions; public users should see only approved apps.

## Run
Open `index.html` in a browser, or serve this directory with any static web host.
