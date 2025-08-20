# n8n Workflow Setup

1. Import `workflow.json` into n8n.
2. Create Environment Variables in n8n:
   - `HASURA_GRAPHQL_ENDPOINT` (e.g., https://YOUR-PROJECT.nhost.run/v1/graphql)
   - `HASURA_ADMIN_SECRET` (from Nhost project settings)
3. Create credential "OpenRouter API" (HTTP Header Auth or the OpenRouter predefined cred) with:
   - Header: `Authorization: Bearer YOUR_OPENROUTER_API_KEY`
4. Activate the workflow. The webhook URL will look like:
   - `https://<your-n8n>/webhook/sendMessage`
5. In Hasura Action handler, use this webhook URL and forward headers:
   - `Authorization`, `x-hasura-user-id`, `x-hasura-role`
