# MaxGear

MaxGear is an online sporting goods store built for our web development final project. It uses Next.js (App Router), Supabase (auth, database and row level security), Tailwind CSS and Zod for validation.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` and fill in the Supabase keys.
3. Run the database schema in `supabase/schema.sql` on your Supabase project.
4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Project structure

- `app/` - pages and API routes (`app/api/...`)
- `components/` - shared React components
- `lib/supabase/` - Supabase clients (browser, server, admin) and middleware helper
- `lib/auth/` - role-check helpers
- `lib/validation/` - Zod schemas
- `supabase/schema.sql` - tables, roles and RLS policies
- `proxy.ts` - page protection
