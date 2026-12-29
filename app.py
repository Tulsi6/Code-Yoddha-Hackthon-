import time
import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv

load_dotenv()
app = Flask(__name__)

@app.route("/")
def home(): return render_template("index.html")

@app.route("/player")
def player(): return render_template("player.html")

@app.route("/game")
def game(): return render_template("game.html")

@app.route("/challenge")
def challenge(): return render_template("challenge.html")

@app.route("/test")
def test(): return "Code Yoddha server is working!"

@app.route("/check-answer", methods=["POST"])
def check_answer():
    data = request.get_json(silent=True) or {}
    language = data.get("language", "Python")
    code = (data.get("code") or "").strip()
    answers = {
        "Python": ['print("Hello, Yoddha!")', "print('Hello, Yoddha!')"],
        "C": ['#include <stdio.h> int main() { printf("Hello, Yoddha!"); return 0; }'],
        "C++": ['#include <iostream> using namespace std; int main() { cout << "Hello, Yoddha!"; return 0; }'],
        "Java": ['public class Main { public static void main(String[] args) { System.out.println("Hello, Yoddha!"); } }']
    }
    normalize = lambda value: ''.join(value.split())
    accepted = any(normalize(code) == normalize(answer) for answer in answers.get(language, []))
    if accepted:
        return jsonify(success=True, message="🎉 Correct! Dragon Defeated!", xp=50)
    return jsonify(success=False, message="❌ Not quite! Check the syntax and try again.")


@app.route("/api/saathi", methods=["POST"])
def saathi():
    data = request.get_json(silent=True) or {}

    question = (data.get("question") or "").strip()
    code = (data.get("code") or "").strip()
    language = (data.get("language") or "Python").strip()

    if not question and not code:
        return jsonify(
            success=False,
            answer="Please enter a question or some code first."
        ), 400

    api_key = os.getenv("GEMMA_API_KEY")

    if not api_key:
        return jsonify(
            success=False,
            answer="Gemma API key is missing. Check your .env file."
        ), 503

    prompt = f"""
You are Code Saathi, a friendly beginner coding tutor.
Explain in simple language and short steps.

Programming language: {language}
Student question: {question}
Student code:
{code or "No code provided."}

Find errors if present and explain how to fix them.
Never claim that you executed the code.
"""

    try:
        from google import genai

        client = genai.Client(api_key=api_key)
        model_name = os.getenv(
            "GEMMA_MODEL",
            "gemma-4-26b-a4b-it"
        )

        response = None

        for attempt in range(3):
            try:
                response = client.models.generate_content(
                    model=model_name,
                    contents=prompt
                )
                break

            except Exception as error:
                error_code = getattr(error, "code", None)

                if error_code == 503 and attempt < 2:
                    print("Gemma busy. Retrying...")
                    time.sleep(3 * (attempt + 1))
                else:
                    raise

        answer = response.text if response else None

        return jsonify(
            success=True,
            answer=answer or "Gemma did not return an answer."
        )

    except Exception:
        app.logger.exception("Code Saathi failed")

        return jsonify(
            success=False,
            answer="Gemma 4 is temporarily unavailable. Please try again."
        ), 502

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5001, debug=False)
