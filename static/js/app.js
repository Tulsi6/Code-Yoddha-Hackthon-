
function startAdventure() {
    document.getElementById("languages").scrollIntoView({
        behavior: "smooth"
    });
}

function selectLanguage(language) {
    localStorage.setItem("playerLanguage", language);
    window.location.href = "/player";
}

async function talkToSaathi() {

    const question = document.getElementById("saathi-question").value.trim();
    const code = document.getElementById("saathi-code")?.value.trim() || "";

    const language = document.getElementById("saathi-language").value;
    const level = document.getElementById("saathi-level")?.value || "Beginner";
    const reply_language = document.getElementById("saathi-reply-language")?.value || "English";

    const output = document.getElementById("saathi-answer");

    const selectedMode = document.querySelector(".mode-btn.active");
    const mode = selectedMode?.dataset.mode || "mentor";

    if (!question && !code) {
        output.textContent = "Please enter a question or some code first.";
        return;
    }

    output.textContent = "🤖 Code Saathi is thinking...";

    try {

        const response = await fetch("/api/saathi", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question,
                code: code,
                language: language,
                level: level,
                reply_language: reply_language,
                mode: mode
            })
        });

        const data = await response.json();

        output.textContent = data.answer || "No response received.";

    } catch (error) {

        output.textContent =
            "Could not reach Code Saathi. Check that Flask is running.";
    }
}

function selectMode(button, mode) {

    document.querySelectorAll(".mode-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");
    window.selectedSaathiMode = mode;
}
