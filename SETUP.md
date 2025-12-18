# Team Meeting Intel - Setup Guide

Welcome! This guide will help you get the project up and running locally.

## Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** (v20 or higher) - [Download](https://nodejs.org/)
- **Docker & Docker Compose** - [Download](https://www.docker.com/products/docker-desktop)
- **Git** (for cloning if needed)
- **PostgreSQL** (optional - Docker will handle this)

## Quick Start (Recommended)

### Option 1: Using Docker Compose (Easiest)

1. **Clone/Navigate to the project directory:**
   ```bash
   cd "/Users/nischaltamang/Documents/Team Meeting Intel"
   ```

2. **Set up environment variables:**
   
   Create `backend/.env` file:
   ```bash
   cp backend/env.example backend/.env
   # Then edit backend/.env with your actual values
   ```
   
   Create `frontend/.env.local` file:
   ```bash
   cp frontend/env.example frontend/.env.local
   # Then edit frontend/.env.local with your actual values
   ```

   **Minimum required environment variables:**

   **Backend (`backend/.env`):**
   ```env
   DATABASE_URL=postgres://postgres:postgres@postgres:5432/meeting_db
   PORT=4000
   NODE_ENV=development
   CORS_ORIGIN=http://localhost:3000
   OPENAI_API_KEY=sk-your-key-here  # Get from https://platform.openai.com/api-keys
   ```

   **Frontend (`frontend/.env.local`):**
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:4000
   ```

3. **Start all services with Docker Compose:**
   ```bash
   docker-compose up --build
   ```

   This will:
   - Start PostgreSQL database
   - Build and start the backend server (port 4000)
   - Build and start the frontend (port 3000)

4. **Run database migrations:**
   ```bash
   # In a new terminal
   docker-compose exec backend npm run db:migrate
   ```

5. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000

### Option 2: Local Development (Without Docker)

1. **Set up PostgreSQL:**
   
   Install PostgreSQL locally or use Docker for just the DB:
   ```bash
   docker run --name postgres-meeting -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=meeting_db -p 5432:5432 -d postgres
   ```

2. **Set up Backend:**
   ```bash
   cd backend
   npm install
   cp env.example .env  # Edit .env with your values
   npm run db:migrate
   npm run dev
   ```

3. **Set up Frontend (in a new terminal):**
   ```bash
   cd frontend
   npm install
   cp env.example .env.local  # Edit .env.local with your values
   npm run dev
   ```

## Environment Variables

### Backend Environment Variables

Create `backend/.env`:

```env
# Database
DATABASE_URL=postgres://postgres:postgres@localhost:5432/meeting_db

# OpenAI API Key (required for LLM features)
OPENAI_API_KEY=sk-your-openai-api-key-here

# Server
PORT=4000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:3000

# NextAuth (for OAuth - Day 1 feature)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-random-secret-here
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Integrations (optional for MVP)
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
GITHUB_TOKEN=ghp_your-github-token-here
```

### Frontend Environment Variables

Create `frontend/.env.local`:

```env
# API URL
NEXT_PUBLIC_API_URL=http://localhost:4000

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=same-secret-as-backend
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## Getting API Keys

### OpenAI API Key (Required)

1. Go to https://platform.openai.com/api-keys
2. Sign up or log in
3. Create a new API key
4. Add it to `backend/.env` as `OPENAI_API_KEY`

**Note:** You'll need to add credits to your OpenAI account to use the API.

### Google OAuth Credentials (For Day 1 - Auth)

1. Go to https://console.cloud.google.com/
2. Create a new project or select existing
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth client ID"
5. Set application type to "Web application"
6. Add authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
7. Copy Client ID and Client Secret to your `.env` files

### Slack Webhook (For Day 9 - Integration)

1. Go to https://api.slack.com/apps
2. Create a new app
3. Go to "Incoming Webhooks" → Activate
4. Create a webhook and copy the URL

### GitHub Token (For Day 9 - Integration)

1. Go to https://github.com/settings/tokens
2. Generate new token (classic)
3. Select scopes: `repo` (for creating issues)
4. Copy token

## Database Setup

The Prisma schema is already configured. To set up the database:

```bash
# Using Docker Compose
docker-compose exec backend npm run db:migrate

# Or locally
cd backend
npm run db:migrate
```

To view/edit the database:
```bash
cd backend
npm run db:studio
```

This opens Prisma Studio at http://localhost:5555

## Project Structure

```
Team Meeting Intel/
├── backend/
│   ├── src/
│   │   ├── db/          # Prisma client
│   │   ├── routes/      # Express routes
│   │   ├── services/    # Business logic (transcription, LLM)
│   │   ├── socket.ts    # Socket.io setup
│   │   └── index.ts     # Express server entry
│   ├── prisma/
│   │   └── schema.prisma # Database schema
│   └── package.json
├── frontend/
│   ├── src/
│   │   └── app/         # Next.js app directory
│   └── package.json
└── docker-compose.yml
```

## Available Scripts

### Backend

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm run start` - Run production build
- `npm run db:migrate` - Run database migrations
- `npm run db:generate` - Generate Prisma client
- `npm run db:studio` - Open Prisma Studio

### Frontend

- `npm run dev` - Start Next.js dev server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Troubleshooting

### Database Connection Issues

- Make sure PostgreSQL is running: `docker ps`
- Check `DATABASE_URL` in `backend/.env` matches your setup
- Ensure database exists: `docker-compose exec postgres psql -U postgres -c "\l"`

### Port Already in Use

- Change ports in `docker-compose.yml` or `.env` files
- Kill existing processes: `lsof -ti:3000 | xargs kill` (or 4000 for backend)

### Prisma Client Not Found

```bash
cd backend
npm run db:generate
```

### Module Not Found Errors

```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

## Next Steps

Once everything is running:

1. ✅ Day 0: You're here! Project is scaffolded
2. ⏭️ Day 1: Implement Google OAuth authentication
3. ⏭️ Day 2: Add audio recording/upload
4. ⏭️ Day 3: Integrate transcription service

Check the main README.md for the full 14-day roadmap.

## Need Help?

- Check the codebase comments
- Review the roadmap in README.md
- Check Docker logs: `docker-compose logs -f`

Happy coding! 🚀
