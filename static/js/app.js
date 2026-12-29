// LOAD REAL STATS FROM LOCALSTORAGE

function loadHomeStats() {
    let xp = Number(localStorage.getItem("playerXP")) || 0;
    let completed = Number(localStorage.getItem("completedChallenges")) || 0;

    try {
        const raw = localStorage.getItem("progressByLanguage");
        if (raw) {
            const map = JSON.parse(raw);
            if (typeof map === "object" && map !== null) {
                let total = 0;
                Object.values(map).forEach(doneList => {
                    if (Array.isArray(doneList)) {
                        total += new Set(doneList).size;
                    }
                });
                completed = total;
                xp = total * 50;
            }
        }
    } catch {
        // Fallback to playerXP / completedChallenges keys above.
    }

    const level = Math.floor(xp / 100) + 1;
    const xpEl = document.getElementById("home-xp");
    const challengesEl = document.getElementById("home-challenges");
    const levelEl = document.getElementById("home-level");

    if (xpEl) xpEl.innerText = "⭐ " + xp;
    if (challengesEl) challengesEl.innerText = "🏆 " + completed;
    if (levelEl) levelEl.innerText = "⭐ Level " + level;
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadHomeStats);
} else {
    loadHomeStats();
}


// START ADVENTURE

function startAdventure() {
    document.getElementById("languages").scrollIntoView({
        behavior: "smooth"
    });
}


// SELECT PROGRAMMING LANGUAGE

function selectLanguage(language) {
    localStorage.setItem("selectedLanguage", language);
    localStorage.setItem("playerLanguage", language);
    window.location.assign("/challenge");
}


// CODE SAATHI

function talkToSaathi() {
    if (window.openSaathi) {
        window.openSaathi();
    }
}