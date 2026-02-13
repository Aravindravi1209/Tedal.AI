# Tedal.ai MVP (CBSE Class 6, 2026)

Full-stack MVP for Module 1: **Automation vs AI** with:

- 5-stage learning flow
- Socratic AI mentor (Ollama Cloud or OpenAI, with fallback)
- Bilingual support (English/Hinglish)
- Logic sandbox game
- Before/after assessment comparison
- Inquiry-rate and engagement tracking

## Stack

- Backend: FastAPI + Motor (MongoDB) + optional `emergentintegrations`
- Frontend: Vite + React + Tailwind CSS
- Database: MongoDB
- AI: Ollama Cloud (`https://ollama.com/api`) or OpenAI (`gpt-4o-mini`), with fallback

## Project Structure

- `backend/` API, services, routers, and models
- `frontend/` Vite app and stage-based learning UI
- `docker-compose.yml` MongoDB + backend + frontend orchestration

## Backend API Endpoints

- `POST /api/users`
- `GET /api/users/{id}`
- `GET /api/stages`
- `POST /api/progress`
- `POST /api/assessment/before`
- `POST /api/assessment/after`
- `GET /api/assessment/results/{student_id}`
- `POST /api/chat`
- `GET /api/chat/history/{session_id}`
- `POST /api/game/submit`
- `GET /api/game/feedback?student_id=...&session_id=...`

## Environment

### Backend (`backend/.env`)

Copy from `backend/.env.example`.

- `MONGODB_URI`
- `MONGODB_DB_NAME`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `OLLAMA_BASE_URL`
- `OLLAMA_API_KEY`
- `OLLAMA_MODEL`
- `AI_PROVIDER`
- `BACKEND_PORT`
- `FRONTEND_PORT`
- `CORS_ORIGINS`
- `CHAT_RATE_LIMIT_PER_MINUTE`

### Frontend (`frontend/.env.local`)

Copy from `frontend/.env.local.example`.

- `VITE_API_BASE_URL`

## Local Run

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```

App URL: `http://localhost:5173`

## Docker Run

```bash
copy backend\.env.example backend\.env
copy frontend\.env.local.example frontend\.env.local
docker compose up --build
```

For Ollama Cloud, set in `backend/.env`:

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=https://ollama.com/api
OLLAMA_API_KEY=your_ollama_api_key
OLLAMA_MODEL=gpt-oss:120b
```

Services:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- MongoDB: `mongodb://localhost:27017`

## Testing

Backend unit test included:

```bash
cd backend
pytest
```
