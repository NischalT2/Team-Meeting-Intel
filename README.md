# Team Meeting Intel 🎤

> **One-line pitch:** A team meeting tool that transcribes meetings in real time, extracts action items automatically, and syncs them as tasks with collaboration features.

## Advanced Features

- **Live speech-to-text** + LLM pipeline that extracts action items, owners, deadlines
- Auto-creates tracked tasks
- Live collaborative editing and real-time state sync

## Tech Stack

- **Frontend:** Next.js (TypeScript) + React Query, WebRTC for audio capture
- **Backend:** Node.js + Express, streaming transcription pipeline
- **Speech → Text:** WebRTC + Whisper (local) or cloud STT (Google Speech, Azure)
- **LLM:** OpenAI/GPT for extracting action items and summarization
- **DB:** PostgreSQL (Prisma), Redis for presence/state
- **Realtime:** WebSockets (Socket.io)
- **Integrations:** Google Calendar API, Slack webhook + GitHub Issues
- **DevOps:** Docker, GitHub Actions, optional K8s

## Use Case

Remote teams want to stop losing action items after meetings. The tool:
- Records a meeting
- Runs live transcription
- Auto-extracts owners/deadlines
- Pushes tasks to integrated tools (Slack/GitHub)

## 2-Week Roadmap

| Day | Task | Status |
|-----|------|--------|
| **Day 0** | Scaffolding: Next.js frontend + Node backend, Docker setup | ✅ Done |
| **Day 1** | Implement auth (Google OAuth) and meeting create/join UI | ⏭️ Next |
| **Day 2** | Add WebRTC capture or browser recording + upload flow | 📋 Planned |
| **Day 3** | Integrate basic transcription backend (Whisper local or cloud STT) | 📋 Planned |
| **Day 4** | Store transcriptions in DB, show them on meeting page with timestamps | 📋 Planned |
| **Day 5** | Create endpoint that sends transcript segments to LLM for summarization | 📋 Planned |
| **Day 6** | Implement LLM pipeline to extract action items (owner + deadline) | 📋 Planned |
| **Day 7** | Display action items in task board (status, assignee, due date) | 📋 Planned |
| **Day 8** | Add real-time sync (Socket.io) so multiple users can edit tasks | 📋 Planned |
| **Day 9** | Implement integration to push tasks to Slack or GitHub issues | 📋 Planned |
| **Day 10** | Add search and filtering for meetings/tasks; basic permissions | 📋 Planned |
| **Day 11** | Containerize services; add unit and integration tests | 📋 Planned |
| **Day 12** | Add lightweight analytics (tasks created, completion rate) | 📋 Planned |
| **Day 13** | Deploy to cloud (Vercel + Render/Heroku); test webhook integrations | 📋 Planned |
| **Day 14** | Final demo, architecture docs, resume bullets + demo clip | 📋 Planned |

## Getting Started

See [SETUP.md](./SETUP.md) for detailed setup instructions.

**Quick start:**
```bash
# 1. Set up environment variables
cp backend/env.example backend/.env
cp frontend/env.example frontend/.env.local

# 2. Edit the .env files with your API keys (at minimum, set OPENAI_API_KEY in backend/.env)

# 3. Start everything with Docker
docker-compose up --build

# 4. Run migrations (in a new terminal)
docker-compose exec backend npm run db:migrate

# 5. Open http://localhost:3000
```

## Project Structure

```
├── backend/          # Express API + Socket.io
│   ├── src/
│   │   ├── routes/   # API endpoints
│   │   ├── services/ # Business logic
│   │   └── db/       # Prisma client
│   └── prisma/       # Database schema
├── frontend/         # Next.js app
│   └── src/app/      # Pages and components
└── docker-compose.yml
```

## Environment Variables

See [SETUP.md](./SETUP.md) for complete environment variable setup.

**Required:**
- `OPENAI_API_KEY` - For LLM features
- `DATABASE_URL` - PostgreSQL connection string

## Development

```bash
# Backend
cd backend
npm run dev          # Start dev server
npm run db:migrate   # Run migrations
npm run db:studio    # Open Prisma Studio

# Frontend
cd frontend
npm run dev          # Start Next.js dev server
```

## License

ISC

---

Built with ❤️ for better team meetings
