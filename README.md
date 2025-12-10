# Chat Agents (Supabase SaaS)

Dual-access admin/user dashboards with Supabase auth, agent configs, and per-agent chat history.

## Tech
- Next.js 13 App Router + TypeScript
- TailwindCSS + next-themes (dark/light)
- Supabase auth + Postgres (RLS)
- Recharts for admin analytics

## Getting Started
1) Install deps: `npm install`
2) Create `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```
3) Apply schema: paste `schema.sql` into the Supabase SQL editor and run.
4) Enable email/password auth in Supabase Dashboard → Authentication.
5) Start dev server: `npm run dev` then open http://localhost:3000

## Supabase Tables (suggested)
- `users`: `{ id uuid (auth.uid), email text, role text default 'user', usage_count int, last_sign_in_at timestamptz }`
- `agents`: `{ id uuid, kind text, display_name text, prompt text, is_enabled boolean, updated_at timestamptz }`
- `chats`: `{ id uuid, user_id uuid (ref auth.users), agent_kind text, title text, created_at timestamptz }`
- `messages`: `{ id uuid, chat_id uuid ref chats, user_id uuid ref auth.users, role text ('user'|'agent'), content text, created_at timestamptz }`

RLS (see `schema.sql`):
- Users/chats/messages restricted to `auth.uid()`.
- Agents readable by all; admin updates can be locked down with a policy checking `role = 'admin'` (set via `users` table).

## Routing
- `/` landing
- `/login`, `/signup`
- `/dashboard` user agent picker
- `/chat/[agent]` chat UI with history sidebar
- `/admin` stats, chart, agent editor, user list

## Notes
- Agent replies are mocked; swap in real LLM calls inside `ChatWindow`.
- Admin role check can be added in middleware (check Supabase session + `users.role`). 
- Charts pull basic counts; expand as needed. 
