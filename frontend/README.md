# Subspace Chatbot – Starter Kit (Nhost + Hasura + n8n + OpenRouter)

This repository helps you ship the internship assignment fast with a **GraphQL-only React frontend**, **Hasura Action**, and **n8n workflow** that calls **OpenRouter** and writes messages back to Postgres via Hasura.

## 0) Prerequisites
- Nhost account (creates Hasura + Postgres + Auth)
- n8n instance (Cloud, Render, Railway, or self-host)
- OpenRouter API key (free models available)
- Netlify account (for frontend deploy)

---

## 1) Nhost / Hasura Setup
1. Create a project on Nhost → open Hasura Console.
2. Run the SQL below to create tables:

```sql
-- Enable extensions if needed
create extension if not exists pgcrypto;

-- Chats table
create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  created_at timestamptz not null default now()
);

-- Messages table
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  sender text not null check (sender in ('user','bot')),
  content text not null,
  created_at timestamptz not null default now()
);

-- Helpful index
create index if not exists messages_chat_id_idx on public.messages(chat_id);
```

3. Relationships (Hasura Console → Data → Relationships):
   - messages.chat_id → chats.id (object)
   - chats.id → messages.chat_id (array)

4. Enable **Email/Password** auth in Nhost Authentication settings.

5. **Permissions (role: user)** – Hasura Console → Permissions tab:
   - `public.chats`
     - **select / insert / update / delete** with row checks: `{ user_id: { _eq: "X-Hasura-User-Id" } }`
     - **Insert presets**: `user_id` → `X-Hasura-User-Id`
   - `public.messages`
     - **select** with row check through relationship:
       ```json
       { "chat": { "user_id": { "_eq": "X-Hasura-User-Id" } } }
       ```
     - **insert** with row check (use `chat_id` that belongs to user). Add check:
       ```json
       { "chat": { "user_id": { "_eq": "X-Hasura-User-Id" } } }
       ```
     - **delete/update** similar (optional for this app).

6. **Action** – Hasura Console → Actions → Create:
   - SDL:
     ```graphql
     type Mutation {
       sendMessage(chat_id: uuid!, content: String!): SendMessageResponse!
     }

     type SendMessageResponse {
       reply: String!
     }
     ```
   - Handler: `POST https://YOUR-N8N-DOMAIN/webhook/sendMessage`
   - Forward client headers: `Authorization`, `x-hasura-user-id`, `x-hasura-role`
   - Permissions: allow `user` role to execute `sendMessage`

---

## 2) n8n Workflow
- Import `n8n/workflow.json`
- Set credentials:
  - **HASURA_GRAPHQL_ENDPOINT** = `https://<project>.nhost.run/v1/graphql`
  - **HASURA_ADMIN_SECRET** from Nhost project settings
  - **OPENROUTER_API_KEY** from your OpenRouter account
- The workflow:
  1) Webhook receives `{ chat_id, content }` and headers with `x-hasura-user-id`.
  2) GraphQL query verifies the chat belongs to that user.
  3) Insert the **user** message.
  4) Call OpenRouter for a reply.
  5) Insert the **bot** message.
  6) Return `{ reply }` to the Action.

> Note: We purposely use the Admin Secret from n8n but **verify ownership** before any insert to satisfy the security rule.

---

## 3) Frontend – Development
1. Copy `.env.example` to `.env` and set:
   ```bash
   VITE_NHOST_BACKEND_URL=https://YOUR-PROJECT.nhost.run
   ```
2. Install & run:
   ```bash
   npm install
   npm run dev
   ```

The app uses:
- Apollo Client for GraphQL
- Nhost Auth for login/signup
- GraphQL **subscriptions** for realtime messages

---

## 4) Netlify Deploy
- Create a new site from Git
- Environment variable:
  - `VITE_NHOST_BACKEND_URL`
- Build command: `npm run build`
- Publish directory: `dist`

---

## 5) Demo Script (for your submission)
1. Sign up / Sign in.
2. Create a chat.
3. Open DevTools → Network → show GraphQL-only calls.
4. Send a message → show subscription updates adding the user message and the bot reply.
5. In Hasura, show Permissions and the `sendMessage` Action mapping to the n8n webhook.
6. Submit:
   ```
   Name: YOUR NAME
   Contact: YOUR PHONE
   Deployed: https://<your-netlify>.netlify.app
   ```

---

## 6) Troubleshooting
- If subscriptions don’t connect on Netlify, ensure your browser can reach `wss://<project>.nhost.run/v1/graphql` (no proxy needed).
- If Action fails, check the n8n Webhook URL in Hasura and that headers `x-hasura-user-id` are forwarded.
- If inserts are denied, re-check **Permissions** row checks and `user_id` preset in `chats`.
