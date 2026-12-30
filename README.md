# CodeCollab AI
Code Together. Build Together.

## Status
Existing base: project structure, registration, login, logout, refresh and dashboard. The landing page now includes responsive sections and an illustrated workspace preview. The dashboard also opens a local draft editor with file and folder actions, syntax highlighting, checkpoints, and project import/export.
Pending: email verification, password reset, GitHub OAuth, database-backed rooms, Monaco, Yjs collaboration, code execution, AI, team chat, persistent version history, profile/settings, notifications, admin, and deployment verification. The local draft is held in memory. Export a project JSON file before leaving and import it to continue later.

## Run locally (Node 20.6+)
    npm install
    cp backend/.env.example backend/.env   # add Atlas URI and two long random secrets
    cp frontend/.env.example frontend/.env
    npm run dev:api    # terminal 1
    npm run dev:web    # terminal 2
`npm test` checks validation and access rules (no database needed).

## Deploy
Render: build `npm install`, start `npm start -w backend`, set NODE_ENV=production and the .env values.
Vercel: root `frontend`, set VITE_API_URL to the Render URL plus `/api`.
Cross-site cookies can be blocked by browsers; a shared custom domain or an API proxy avoids that.

## Local draft editor
After signing in, choose Open local draft on the dashboard. Use the explorer to create, rename and delete files and folders. Save session checkpoints in the bottom panel. Export project to keep the current file tree and contents. Import replaces the current draft. Checkpoints last only for the current session. The editor does not run code or synchronize with other users.

