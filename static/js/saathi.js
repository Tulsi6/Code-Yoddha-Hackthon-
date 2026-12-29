(function () {
    let initialized = false;

    function getSaathiContext() {
        const language =
            (document.getElementById("language-select") &&
                document.getElementById("language-select").value) ||
            localStorage.getItem("playerLanguage") ||
            localStorage.getItem("selectedLanguage") ||
            "Python";

        const xp = Number(localStorage.getItem("playerXP")) || 0;
        const headingEl = document.getElementById("challenge-heading");
        const promptEl = document.getElementById("challenge-prompt");
        const starterEl = document.getElementById("starter-code");
        const answerEl = document.getElementById("answer");

        const level = headingEl
            ? headingEl.innerText.replace("⚔️", "").trim()
            : "Level " + (Math.floor(xp / 100) + 1);

        const challenge = promptEl
            ? promptEl.innerText.trim() +
              (starterEl ? "\nStarter:\n" + starterEl.innerText.trim() : "")
            : "";

        const code = answerEl ? answerEl.value.trim() : "";

        return { language, level, challenge, code };
    }

    function addMessage(text, type) {
        const box = document.getElementById("saathi-messages");
        if (!box) return;
        const msg = document.createElement("div");
        msg.className = "saathi-msg " + type;
        msg.textContent = text;
        box.appendChild(msg);
        box.scrollTop = box.scrollHeight;
        return msg;
    }

    function updateQuizBar() {
        const modeEl = document.getElementById("saathi-mode");
        const bar = document.getElementById("saathi-quiz-bar");
        if (!modeEl || !bar) return;
        bar.classList.toggle("show", modeEl.value === "quiz");
    }

    async function sendToSaathi(customMessage, includeAnswer) {
        const input = document.getElementById("saathi-input");
        const sendBtn = document.getElementById("saathi-send");
        const mode = document.getElementById("saathi-mode").value;
        const replyLanguage = document.getElementById("saathi-reply-lang").value;

        const message = (customMessage !== undefined ? customMessage : input.value).trim();
        if (!message) return;

        if (customMessage === undefined) {
            input.value = "";
        }

        addMessage(message, "user");
        const thinking = addMessage("Code Saathi is thinking...", "bot");
        sendBtn.disabled = true;

        const ctx = getSaathiContext();

        try {
            const response = await fetch("/api/saathi", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: message,
                    mode: mode,
                    level: ctx.level,
                    reply_language: replyLanguage,
                    language: ctx.language,
                    challenge: ctx.challenge,
                    code: ctx.code,
                    include_answer: Boolean(includeAnswer)
                })
            });

            const data = await response.json();
            if (!response.ok) {
                thinking.className = "saathi-msg error";
                thinking.textContent = data.error || "Code Saathi could not respond right now.";
            } else {
                thinking.textContent = data.reply || "I didn't receive a reply. Try asking again!";
            }
        } catch {
            thinking.className = "saathi-msg error";
            thinking.textContent = "Could not reach Code Saathi server. Check that Flask is running.";
        } finally {
            sendBtn.disabled = false;
            const box = document.getElementById("saathi-messages");
            if (box) box.scrollTop = box.scrollHeight;
        }
    }

    function initSaathi() {
        if (initialized) return;
        initialized = true;

        const fab = document.createElement("button");
        fab.type = "button";
        fab.className = "saathi-fab";
        fab.id = "saathi-fab";
        fab.textContent = "🤖 Code Saathi";

        const panel = document.createElement("div");
        panel.className = "saathi-panel";
        panel.id = "saathi-panel";
        panel.innerHTML = `
            <div class="saathi-header">
                <h3>🤖 Code Saathi</h3>
                <button type="button" class="saathi-close" id="saathi-close" aria-label="Close">×</button>
            </div>
            <div class="saathi-controls">
                <label>Mode
                    <select id="saathi-mode">
                        <option value="mentor">Mentor</option>
                        <option value="hint">Hint (no solution)</option>
                        <option value="debug">Debug</option>
                        <option value="explain">Explain</option>
                        <option value="quiz">Quiz</option>
                    </select>
                </label>
                <label>Reply Language
                    <select id="saathi-reply-lang">
                        <option value="English">English</option>
                        <option value="Hinglish">Hinglish</option>
                        <option value="Hindi">Hindi</option>
                    </select>
                </label>
            </div>
            <div class="saathi-messages" id="saathi-messages"></div>
            <div class="saathi-quiz-bar" id="saathi-quiz-bar">
                <button type="button" id="saathi-show-answer">Show quiz answer</button>
            </div>
            <div class="saathi-input-row">
                <input type="text" id="saathi-input" placeholder="Ask Code Saathi..." autocomplete="off">
                <button type="button" id="saathi-send">Send</button>
            </div>
        `;

        document.body.appendChild(fab);
        document.body.appendChild(panel);

        addMessage(
            "Namaste, Yoddha! Pick a mode (Mentor, Hint, Debug, Explain, or Quiz) and ask me anything.",
            "bot"
        );

        fab.addEventListener("click", () => {
            panel.classList.toggle("open");
            if (panel.classList.contains("open")) {
                document.getElementById("saathi-input").focus();
            }
        });

        document.getElementById("saathi-close").addEventListener("click", () => {
            panel.classList.remove("open");
        });

        document.getElementById("saathi-mode").addEventListener("change", updateQuizBar);
        document.getElementById("saathi-send").addEventListener("click", () => sendToSaathi());
        document.getElementById("saathi-show-answer").addEventListener("click", () => {
            sendToSaathi("Please show the answer to the quiz question.", true);
        });
        document.getElementById("saathi-input").addEventListener("keydown", event => {
            if (event.key === "Enter") {
                sendToSaathi();
            }
        });
    }

    window.openSaathi = function (mode) {
        initSaathi();
        const panel = document.getElementById("saathi-panel");
        if (mode) {
            const modeEl = document.getElementById("saathi-mode");
            if (modeEl) modeEl.value = mode;
            updateQuizBar();
        }
        panel.classList.add("open");
        document.getElementById("saathi-input").focus();
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initSaathi);
    } else {
        initSaathi();
    }
})();
