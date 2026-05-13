# SkillExchange

SkillExchange is a full-stack peer learning platform where users can trade skills with each other. Users can register, list the skills they offer, list the skills they want to learn, find matching people, send connection requests, and chat in real time after a request is accepted.

## Features

- User registration and login with JWT authentication
- Skill profiles with offered and wanted skills
- Skill search for discovering users by expertise
- Mutual skill matching based on complementary offers and wants
- Connection requests with accept and reject flows
- Real-time active user presence with Socket.IO
- Friend-only real-time chat
- MongoDB persistence with Mongoose
- Global and auth-specific API rate limiting
- Deployment setup for Render and Vercel

## Tech Stack

**Frontend**

- React
- Vite
- React Router
- Axios
- Socket.IO Client

**Backend**

- Node.js
- Express
- MongoDB and Mongoose
- JWT
- bcrypt
- Socket.IO
- CORS and rate limiting

## Project Structure

```text
.
├── backend/          # Express API, MongoDB models, auth, chat, sockets
├── frontend/         # React + Vite client
├── DEPLOYMENT.md     # Render and Vercel deployment guide
├── render.yaml       # Render backend blueprint
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB connection string, local or hosted

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd "skill exchange"
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
npm install
```

Update `backend/.env`:

```env
MONGO_URL=your-mongodb-connection-string
JWT_SECRET=your-long-random-secret
CLIENT_URL=http://localhost:5173
PORT=3000
```

Start the backend:

```bash
npm run dev
```

The API will run at `http://localhost:3000`.

### 3. Configure the frontend

Open a second terminal:

```bash
cd frontend
cp .env.example .env
npm install
```

For local development, update `frontend/.env`:

```env
VITE_API_URL=/api
VITE_SOCKET_URL=http://localhost:3000
VITE_API_TARGET=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

The app will run at `http://localhost:5173`.

## Available Scripts

### Backend

Run from `backend/`:

```bash
npm run dev      # Start the API with nodemon
npm start        # Start the API with node
```

### Frontend

Run from `frontend/`:

```bash
npm run dev      # Start the Vite dev server
npm run build    # Build for production
npm run preview  # Preview the production build
npm run lint     # Run ESLint
```

## API Overview

### Auth

- `POST /api/auth/register` - create a new account
- `POST /api/auth/login` - log in and receive a token

### Users

- `GET /api/users/profile` - get the logged-in user's profile
- `PUT /api/users/profile` - update profile skills
- `GET /api/users/search?skill=<skill>` - search users by offered skill
- `GET /api/users/match` - get complementary skill matches
- `GET /api/users/connections` - get friends and pending requests
- `POST /api/users/request/:id` - send a connection request
- `POST /api/users/request/:id/accept` - accept a connection request
- `POST /api/users/request/:id/reject` - reject a connection request

### Chats

- `GET /api/chats/:friendId` - get messages with an accepted friend

Socket.IO handles authenticated real-time presence, connection updates, and chat messages.

## Deployment

This project is designed to deploy as two services:

- Backend API and Socket.IO server on Render
- Frontend Vite app on Vercel

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the full deployment checklist.

## Environment Variables

### Backend

| Variable | Description |
| --- | --- |
| `MONGO_URL` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWT tokens |
| `CLIENT_URL` | Allowed frontend origin for CORS |
| `PORT` | Backend server port |

### Frontend

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | API base URL, such as `/api` locally or a Render API URL in production |
| `VITE_SOCKET_URL` | Socket.IO server URL |
| `VITE_API_TARGET` | Local Vite proxy target for API and Socket.IO requests |

## License

This project is licensed under the ISC license.
