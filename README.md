# AI Research Agent

Full-stack AI-powered research assistant built with:

- React + React Router + Tailwind CSS
- Node.js + Express
- MySQL + Sequelize
- JWT authentication
- OpenAI Responses API or Gemini

## Features

- User registration and login with bcrypt password hashing and JWT auth
- AI research generation from a typed topic or uploaded PDF/TXT/MD document
- Searchable research history stored in MySQL
- Categorized research notes with edit and delete flows
- PDF and DOCX export for saved research reports
- Responsive dashboard, workspace, notes, and profile pages

## Project Structure

```text
client/
  src/
    components/
    contexts/
    layouts/
    pages/
    services/
    utils/
server/
  src/
    config/
    controllers/
    middlewares/
    models/
    routes/
    services/
    utils/
```

## Setup

1. Install dependencies:

```bash
npm install
npm --prefix client install
npm --prefix server install
```

2. Create environment files:

```bash
copy server\\.env.example server\\.env
copy client\\.env.example client\\.env
```

3. Update `server/.env` with:

- MySQL connection values
- `JWT_SECRET`
- Either `OPENAI_API_KEY` or `GEMINI_API_KEY`

4. Start both apps:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users/profile`
- `PUT /api/users/profile`
- `GET /api/research`
- `POST /api/research/generate`
- `POST /api/research/upload`
- `GET /api/research/:id`
- `DELETE /api/research/:id`
- `GET /api/research/:id/export?format=pdf|docx`
- `GET /api/notes`
- `POST /api/notes`
- `PUT /api/notes/:id`
- `DELETE /api/notes/:id`

## Deployment Notes

- Deploy the frontend to Vercel or Render as a static React app.
- Deploy the backend to Render as a Node web service.
- Use a managed MySQL instance and set the backend environment variables in the host dashboard.
- Point `VITE_API_URL` to the deployed backend `/api` base URL.

## AI Provider Notes

- `AI_PROVIDER=auto` tries OpenAI first when configured, then Gemini, then local mock fallback in development.
- `AI_PROVIDER=openai` uses the OpenAI Responses API.
- `AI_PROVIDER=gemini` uses the Gemini SDK.
- `AI_PROVIDER=mock` uses a local fallback generator with no external API call.
- The backend asks the model for structured JSON and stores the normalized result in MySQL.
- Suggested sources are framed as verification starting points to avoid fabricated citations.
