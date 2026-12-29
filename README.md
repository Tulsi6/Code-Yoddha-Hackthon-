# ⚔️ Code Yoddha

**Learn Code. Defeat Monsters. Become a Legend.**

Code Yoddha is a lightweight, zero-database gamified coding platform built with **Flask + vanilla JS** where beginners practice **Python, C, C++, and Java** through fill-in-the-blank monster battles, supported by **Code Saathi** — a mode-aware AI coding tutor.

🔗 **GitHub:** https://github.com/Tulsi6/Code-Yoddha-Hackthon-

---

## ✨ Features

- **4 Languages × 3 Ordered Levels** (`print`, `variables`, `loops`) defined in `levels.json` — **12 challenges**, **50 XP each**.
- **Safe Server-Side Answer Checking** (`POST /check-answer`): validates trimmed text strictly against server-side answers and **never executes user code** (no `eval`/`exec`/subprocess).
- **Ordered Unlocking & Per-Language Progress**: tracked in `localStorage` (`progressByLanguage`, `playerXP`, `completedChallenges`) so clearing Level 1 unlocks Level 2 independently per language without double-XP bugs.
- **Synced Stats Across Every Page**: real XP, Challenges Won, and Level badge reflected live across `/`, `/player`, `/game`, and `/challenge`.
- **🤖 Code Saathi AI Drawer** (`POST /api/saathi`):
  - **5 Tutoring Modes:** `mentor`, `hint` (strictly forbids revealing the full solution), `debug`, `explain`, and `quiz` (asks one A/B/C/D question and reveals the answer only if the student asks).
  - **3 Reply Languages:** `English`, `Hinglish`, `Hindi`.
  - **Resilient Model Chain:** built on the official `google-genai` SDK with `GEMMA_API_KEY`; defaults to `gemini-3.5-flash-lite` with automatic fallback (`gemini-3.5-flash`, `gemini-3.1-flash-lite`, `gemma-4-26b-a4b-it`) during upstream `503` high-demand spikes. Override anytime via `SAATHI_MODEL` in `.env`.
  - Safe plain-text DOM rendering (`textContent`).
- **3D Warrior Selection** (`/player`): Three.js warrior preview with avatar & language setup that saves to `localStorage` and launches straight into the arena.
- **Demo-Friendly Reset**: `Reset Progress` button on `/challenge` to restart cleanly between judge demos.

---

## 🛠️ Tech Stack

- **Backend:** Python, Flask, `python-dotenv`, `google-genai`, Gunicorn
- **Frontend:** HTML, CSS, Vanilla JavaScript, Three.js (warrior preview)
- **Data / State:** `levels.json` (server-side questions & answers) + browser `localStorage` (no database or login required)

---

## 📁 Project Structure

```text
├── app.py                  # Flask routes, /api/levels, /check-answer, /api/saathi, /health
├── levels.json             # 3 fill-in-the-blank levels each for Python, C, C++, Java
├── requirements.txt        # Production Python dependencies
├── Procfile                # Gunicorn start command for Render / Railway
├── .env.example            # Environment variable template (never commit .env)
├── templates/
│   ├── index.html          # Home page with live XP/challenges stats & language picker
│   ├── player.html         # 3D Warrior setup
│   ├── game.html           # Warrior dashboard & Battle Arena
│   └── challenge.html      # Multi-language level arena & reset button
└── static/
    ├── css/
    │   ├── style.css
    │   └── saathi.css      # Code Saathi drawer styles
    └── js/
        ├── app.js          # Home stats sync & language selection
        ├── player3D.js     # Three.js warrior model
        └── saathi.js       # Code Saathi drawer client
```

---

## 🚀 Run Locally

1. **Clone the repo**
   ```bash
   git clone https://github.com/Tulsi6/Code-Yoddha-Hackthon-.git
   cd Code-Yoddha-Hackthon-
   ```

2. **Create a virtual environment & install dependencies**
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

3. **Configure environment variables**
   ```powershell
   Copy-Item .env.example .env
   ```
   Set `GEMMA_API_KEY` inside `.env`. *(Never commit `.env` or API keys.)*

4. **Start the server**
   ```powershell
   $env:FLASK_DEBUG="true"
   python app.py
   ```
   Open **http://127.0.0.1:5000** in your browser.

---

## ☁️ Deploy (Render / Railway)

- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `gunicorn app:app --bind 0.0.0.0:$PORT --workers 2 --timeout 60` (from `Procfile`)
- **Health Check Path:** `/health`
- **Environment Variables:**
  - `GEMMA_API_KEY` *(required for Code Saathi)*
  - `SAATHI_MODEL` *(optional — e.g. `gemma-4-26b-a4b-it`)*

---

## 🔌 Pages & API Endpoints

| Route | Method | Description |
| --- | --- | --- |
| `/` | `GET` | Home page with live XP, challenges won, level badge, and language cards |
| `/player` | `GET` | Warrior customization & 3D preview |
| `/game` | `GET` | Warrior dashboard & Battle Arena |
| `/challenge` | `GET` | Fill-in-the-blank challenges with ordered unlocking & `Reset Progress` |
| `/health` | `GET` | Health check (`{"status": "ok"}`) |
| `/api/levels?lang=Python` | `GET` | Public level data for a language (`answers` stripped) |
| `/check-answer` | `POST` | Server-side text check for `{ "language", "level", "answer" }` |
| `/api/saathi` | `POST` | Code Saathi tutor (`mode`, `level`, `reply_language`, `message`, `language`, `code`, `challenge`, `include_answer`) |

---

## 🔒 Security Notes

- User code/answers are **never executed** (`eval`/`exec`/subprocess are never used).
- Challenge answers stay on the server (`levels.json`) and are stripped from `/api/levels`.
- `.env` is ignored via `.gitignore`; only `.env.example` is committed.
- AI responses are rendered safely via `textContent` to prevent XSS.

---

## 🔮 What's Next

- Add more topics (`conditionals`, `functions`, `arrays`).
- Optional leaderboard & shareable achievement badges.
- Per-level quiz streaks inside Code Saathi.
