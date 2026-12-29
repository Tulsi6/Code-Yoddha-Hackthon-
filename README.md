# Code Yoddha

A lightweight Flask + vanilla JS gamified coding challenge app with **Code Saathi** (AI coding companion powered by Gemma & Gemini).

## Features

- **Fill-in-the-blank challenges** (`levels.json`) for **Python**, **C**, **C++**, and **Java** — 3 ordered levels each (`print`, `variables`, `loops`).
- **Safe server-side checking** (`POST /check-answer`): compares text strictly against expected answers and never executes user code.
- **Per-language progress tracking** in `localStorage` (`progressByLanguage`, `playerXP`, `completedChallenges`), awarding **50 XP** per cleared level and unlocking levels in order.
- **Real-time stats** synced across `/`, `/game`, and `/challenge`.
- **Code Saathi AI drawer** on `/`, `/game`, and `/challenge` backed by `POST /api/saathi`:
  - Modes: `mentor`, `hint` (no full solution), `debug`, `explain`, `quiz` (shows answer only if asked).
  - Reply languages: `English`, `Hinglish`, `Hindi`.
  - Default model `gemini-3.5-flash-lite` with automatic fallback (`gemini-3.5-flash`, `gemini-3.1-flash-lite`, `gemma-4-26b-a4b-it`). Override via `SAATHI_MODEL` in `.env`.

## Local Setup

1. Activate the virtual environment (or install `requirements.txt`):
   ```powershell
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
2. Copy `.env.example` to `.env` and add your API key:
   ```powershell
   Copy-Item .env.example .env
   ```
   > Never commit `.env` or API keys.

3. Run locally:
   ```powershell
   $env:FLASK_DEBUG="true"
   python app.py
   ```
   Open `http://127.0.0.1:5000`.

## Deploy (Render / Railway)

- **Build command**: `pip install -r requirements.txt`
- **Start command**: `gunicorn app:app --bind 0.0.0.0:$PORT --workers 2 --timeout 60` (also included in `Procfile`)
- **Health check path**: `/health`
- **Environment variables** (set in your host dashboard, never in git):
  - `GEMMA_API_KEY` (required for Code Saathi)
  - `SAATHI_MODEL` (optional, e.g. `gemma-4-26b-a4b-it`)

## Pages & Endpoints

- `/` — Home page with live XP, challenges won, level badge, language selector, and Code Saathi drawer.
- `/player` — Warrior setup page (redirects to `/game`).
- `/game` — Warrior dashboard, battle arena, and Code Saathi drawer.
- `/challenge` — Fill-in-the-blank challenges with ordered level unlocking, reset button, and Code Saathi drawer.
- `GET /health` — Health check (`{"status": "ok"}`).
- `GET /api/levels?lang=Python` — Returns public level data (without answers).
- `POST /check-answer` — Checks `{ "language", "level", "answer" }` on the server.
- `POST /api/saathi` — Calls Code Saathi with `{ "mode", "level", "reply_language", "message", "language", "code", "challenge", "include_answer" }`.
