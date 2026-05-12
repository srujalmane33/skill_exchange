# Deployment

This repo is split into two deploys:

- Backend API and Socket.IO server: Render
- Frontend Vite app: Vercel

## 1. Push the repo

Commit and push the repo to GitHub, GitLab, or Bitbucket. Do not commit real `.env` files.

## 2. Deploy the backend on Render

Use the `render.yaml` Blueprint from the repo root, or create a Render Web Service manually with:

- Root Directory: `backend`
- Runtime: `Node`
- Build Command: `npm ci`
- Start Command: `npm start`
- Health Check Path: `/`

Add these environment variables in Render:

- `MONGO_URL`: your MongoDB connection string
- `JWT_SECRET`: a long random secret
- `CLIENT_URL`: your Vercel frontend URL, for example `https://your-vercel-app.vercel.app`
- `NODE_ENV`: `production`

After deploy, copy the Render service URL, for example:

```text
https://your-render-service.onrender.com
```

## 3. Deploy the frontend on Vercel

Import the same repo into Vercel and set:

- Root Directory: `frontend`
- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`

Add these environment variables in Vercel:

- `VITE_API_URL`: `https://your-render-service.onrender.com/api`
- `VITE_SOCKET_URL`: `https://your-render-service.onrender.com`

Redeploy the frontend after setting the variables.

## 4. Update CORS after Vercel deploy

Once Vercel gives you the final frontend URL, update Render's `CLIENT_URL` to that exact URL and redeploy the backend.

For multiple allowed frontends, use a comma-separated list:

```text
https://your-vercel-app.vercel.app,https://your-custom-domain.com
```

## 5. Quick checks

- Open `https://your-render-service.onrender.com/` and confirm it says the API is running.
- Open the Vercel app and confirm register/login works.
- Log in with two accounts and confirm active users/chat socket updates work.
