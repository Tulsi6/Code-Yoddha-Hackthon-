
import json
import os
from dotenv import load_dotenv
from flask import Flask, render_template, request, jsonify

load_dotenv()

app = Flask(__name__)

LEVELS_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "levels.json")


def load_levels():
    with open(LEVELS_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def resolve_language(levels_data, language):
    requested = (language or "Python").strip().lower()
    for name in levels_data:
        if name.lower() == requested:
            return name
    return None

SAATHI_MODEL = os.getenv("SAATHI_MODEL", "gemini-3.5-flash-lite")
SAATHI_FALLBACK_MODELS = (
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemma-4-26b-a4b-it",
)
VALID_SAATHI_MODES = ("mentor", "hint", "debug", "explain", "quiz")
QUIZ_ANSWER_PHRASES = (
    "show answer",
    "show the answer",
    "tell me the answer",
    "give me the answer",
    "give answer",
    "reveal answer",
    "reveal the answer",
    "what is the answer",
    "what's the answer",
    "correct answer",
    "include answer",
    "answer please",
    "ans please",
)


def student_asked_for_answer(message, include_answer=False):
    if bool(include_answer):
        return True
    text = (message or "").strip().lower()
    return any(phrase in text for phrase in QUIZ_ANSWER_PHRASES)


def build_saathi_prompt(
    message,
    mode="mentor",
    level="1",
    reply_language="English",
    language="",
    code="",
    challenge="",
    include_answer=False,
):
    ask_answer = student_asked_for_answer(message, include_answer)

    mode_rules = {
        "mentor": (
            "Act as an encouraging coding mentor. Guide the student step by step "
            "and suggest one small, actionable next step."
        ),
        "hint": (
            "Give ONLY a short, helpful hint or nudge about what to think about next. "
            "STRICT RULE: NEVER give the full solution, NEVER output complete working code, "
            "and NEVER reveal the exact fill-in-the-blank answer."
        ),
        "debug": (
            "Identify the most likely syntax or logic mistake in the student's code. "
            "Explain why it happens and point them to what to fix clearly."
        ),
        "explain": (
            "Explain the concept clearly for the student's level using simple language "
            "and a brief illustrative example."
        ),
        "quiz": (
            "Ask exactly ONE short multiple-choice question suitable for the student's level "
            "with four options labeled A), B), C), and D). "
            + (
                "Because the student explicitly asked for the answer, include the correct option "
                "and a one-sentence explanation at the end."
                if ask_answer
                else (
                    "STRICT RULE: Do NOT reveal, mark, or hint at which option is correct. "
                    "Do NOT include the answer unless the student explicitly asks for it."
                )
            )
        ),
    }

    parts = [
        "You are Code Saathi, a friendly coding tutor inside the Code Yoddha learning game.",
        f"Mode: {mode}",
        f"Student Level: {level}",
        f"Reply Language: {reply_language}",
        f"IMPORTANT: Write your entire reply in {reply_language}.",
        f"Mode Instructions: {mode_rules[mode]}",
    ]

    if language:
        parts.append(f"Programming Language: {language}")
    if challenge:
        parts.append(f"Current Challenge: {challenge}")
    if code:
        parts.append(f"Student Code:\n{code}")
    if message:
        parts.append(f"Student Message: {message}")
    else:
        parts.append("Student Message: Please help me based on the current mode and level.")

    return "\n".join(parts)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/player")
def player():
    return render_template("player.html")

@app.route("/game")
def game():
    return render_template("game.html")

@app.route("/challenge")
def challenge():
    return render_template("challenge.html")

@app.route("/test")
def test():
    return "Flask routes are working!"


@app.route("/health")
def health():
    return jsonify({"status": "ok"})

@app.route("/route-test")
def route_test():
    return "CORRECT CODE YODDHA SERVER!"

@app.route("/api/levels", methods=["GET"])
def api_levels():
    levels_data = load_levels()
    lang_param = request.args.get("lang")
    if lang_param:
        canonical = resolve_language(levels_data, lang_param)
        if not canonical:
            return jsonify({
                "error": f"Unsupported language '{lang_param}'.",
                "languages": list(levels_data.keys()),
            }), 404
        public_levels = [
            {k: v for k, v in lvl.items() if k != "answers"}
            for lvl in levels_data[canonical]
        ]
        return jsonify({"language": canonical, "levels": public_levels})

    return jsonify({
        "languages": list(levels_data.keys()),
        "levels": {
            lang: [
                {k: v for k, v in lvl.items() if k != "answers"}
                for lvl in items
            ]
            for lang, items in levels_data.items()
        },
    })


@app.route("/check-answer", methods=["POST"])
def check_answer():
    data = request.get_json(silent=True) or {}
    levels_data = load_levels()

    canonical = resolve_language(levels_data, data.get("language", "Python"))
    if not canonical:
        return jsonify({
            "success": False,
            "message": "❌ Unsupported language selected."
        }), 400

    try:
        level_id = int(data.get("level", 1))
    except (TypeError, ValueError):
        return jsonify({
            "success": False,
            "message": "❌ Invalid level number."
        }), 400

    level_item = next(
        (lvl for lvl in levels_data[canonical] if lvl["id"] == level_id),
        None
    )
    if not level_item:
        return jsonify({
            "success": False,
            "message": "❌ Level not found."
        }), 404

    submitted = str(data.get("answer", data.get("code", ""))).strip()
    accepted = [str(ans).strip() for ans in level_item.get("answers", [])]

    # Compare answers strictly as text; never execute user code.
    if submitted in accepted:
        return jsonify({
            "success": True,
            "message": f"🎉 Correct! {level_item['title']} cleared!",
            "xp": int(level_item.get("xp", 50)),
            "language": canonical,
            "level": level_id,
        })

    return jsonify({
        "success": False,
        "message": "❌ Not quite! Check the blank and try again, Yoddha!"
    })


@app.route("/api/saathi", methods=["POST"])
def api_saathi():
    data = request.get_json(silent=True) or {}
    mode = str(data.get("mode", "mentor")).strip().lower() or "mentor"
    if mode not in VALID_SAATHI_MODES:
        return jsonify({
            "error": f"Invalid mode '{mode}'. Allowed modes: {', '.join(VALID_SAATHI_MODES)}"
        }), 400

    level = str(data.get("level", "1")).strip() or "1"
    reply_language = str(data.get("reply_language", "English")).strip() or "English"
    language = str(data.get("language", "")).strip()
    code = str(data.get("code", "")).strip()
    challenge = str(data.get("challenge", "")).strip()
    message = str(
        data.get("message") or data.get("question") or data.get("prompt") or ""
    ).strip()
    include_answer = data.get("include_answer", False)

    prompt = build_saathi_prompt(
        message=message,
        mode=mode,
        level=level,
        reply_language=reply_language,
        language=language,
        code=code,
        challenge=challenge,
        include_answer=include_answer,
    )

    api_key = os.getenv("GEMMA_API_KEY")
    if not api_key:
        return jsonify({
            "error": "GEMMA_API_KEY is not configured. Check your .env file."
        }), 503

    try:
        from google import genai

        client = genai.Client(api_key=api_key)
        candidate_models = []
        for model_name in (SAATHI_MODEL, *SAATHI_FALLBACK_MODELS):
            if model_name and model_name not in candidate_models:
                candidate_models.append(model_name)

        last_error = None
        for model_name in candidate_models:
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt,
                )
                return jsonify({
                    "reply": response.text,
                    "mode": mode,
                    "level": level,
                    "reply_language": reply_language,
                    "model": model_name,
                })
            except Exception as err:
                last_error = err
                continue

        raise last_error or RuntimeError("All Code Saathi models failed.")
    except Exception:
        return jsonify({
            "error": "Code Saathi could not respond right now. Please try again."
        }), 502


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug, use_reloader=False)
