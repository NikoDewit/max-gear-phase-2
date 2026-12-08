# MaxGear

MaxGear is an online sporting goods store built for our Web Development 2 final project (Team Maximum). Customers can browse and search products, filter by sport, category, brand and price, save favourites to a wishlist, and manage a shopping cart. Store administrators manage the product catalogue and stock levels through a protected dashboard.

**Live site:** https://max-gear-group-4-phase-2.vercel.app/

## Features

**Customers**

- Browse, search, filter and sort products, with pagination
- Product details with sizes, stock availability and release date
- Sign up, log in and log out, and edit a personal profile
- Shopping cart (add, change quantity, remove) and wishlist

**Administrators**

- Protected `/admin` dashboard
- Add, edit and delete products, and update stock per size

## Tech stack

- **Next.js** (App Router), **React** and **TypeScript**
- **Tailwind CSS** for responsive styling (the "Stadium Night" theme lives in `app/globals.css`)
- **Supabase** for the PostgreSQL database and Supabase Auth, with Row Level Security
- **Zod** for input validation
- **Vercel** for hosting

## Architecture

MaxGear is a three-tier application:

1. **Presentation:** React pages and components in the browser
2. **Application:** Next.js API routes on Node.js, which validate input and check the user's role
3. **Data:** Supabase PostgreSQL

Access is controlled at three levels: `proxy.ts` protects pages, the `requireUser()` and `requireAdmin()` helpers protect API routes, and Row Level Security protects the database itself.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the values from your Supabase project (Project Settings, then API):

   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   ```

   The service role key is a secret. Never commit it or expose it to the browser.

3. In the Supabase SQL Editor, run `supabase/schema.sql` to create the tables, roles and security policies.
4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Admin access

New accounts are always regular users. To make an account an administrator, run this in the Supabase SQL Editor:

```sql
update public.profiles set role = 'admin' where email = 'your-email@example.com';
```

## Project structure

- `app/` - pages and API routes (`app/api/...`)
- `components/` - shared React components
- `lib/supabase/` - Supabase clients (browser, server, admin) and session helper
- `lib/auth/` - role-check helpers
- `lib/validation/` - Zod schemas
- `supabase/schema.sql` - tables, roles and security policies
- `proxy.ts` - page protection

## API routes

| Route                                 | Methods                | Access         |
| ------------------------------------- | ---------------------- | -------------- |
| `/api/products`, `/api/products/[id]` | GET                    | Public         |
| `/api/profile`                        | GET, PUT               | Logged-in user |
| `/api/cart`                           | GET, POST, PUT, DELETE | Logged-in user |
| `/api/wishlist`                       | GET, POST, DELETE      | Logged-in user |
| `/api/admin/products`                 | GET, POST, PUT, DELETE | Admin only     |

## Team

| Member            | Area                                            |
| ----------------- | ----------------------------------------------- |
| Niko Dewit        | Backend, database, authentication and hosting   |
| Caelan Abugan     | Product page, cart and wishlist                 |
| Douglas Dickens   | Home page, product browsing, search and filters |
| Daniel Carpintero | Admin dashboard and product management          |

## AI Usage

AI was used to help us learn certain concepts and helped create the header comments. It was also used to help debug certain things such as regular users being able to see admin dashboard, and vercel deployment not workiing due to environment variables. AI was used to generate the images for the different sport selections on the home page. The generation of this README was done largely by AI.
