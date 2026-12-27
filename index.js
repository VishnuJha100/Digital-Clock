const STORAGE_KEY = "digital_clock_prefs_v1";

const WORLD_CITIES = [
    { name: "London", zone: "Europe/London" },
    { name: "New York", zone: "America/New_York" },
    { name: "Dubai", zone: "Asia/Dubai" },
    { name: "Tokyo", zone: "Asia/Tokyo" }
];

const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const secondsGroup = document.getElementById("secondsGroup");
const colonHM = document.getElementById("colonHM");
const meridiemEl = document.getElementById("meridiem");
const dateDisplay = document.getElementById("dateDisplay");
const greetingDisplay = document.getElementById("greetingDisplay");
const timezoneBadge = document.getElementById("timezoneBadge");
const weekBadge = document.getElementById("weekBadge");
const secondsProgress = document.getElementById("secondsProgress");
const worldGrid = document.getElementById("worldGrid");

const format24Btn = document.getElementById("format24Btn");
const format12Btn = document.getElementById("format12Btn");
const secondsToggle = document.getElementById("secondsToggle");
const themeToggle = document.getElementById("themeToggle");
const sunIcon = document.getElementById("sunIcon");
const moonIcon = document.getElementById("moonIcon");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const enterFsIcon = document.getElementById("enterFsIcon");
const exitFsIcon = document.getElementById("exitFsIcon");
const swatches = document.querySelectorAll(".swatch");

const defaultPrefs = {
    format24: true,
    showSeconds: true,
    theme: "dark",
    accent: "cyan"
};

function loadPrefs() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? { ...defaultPrefs, ...JSON.parse(raw) } : { ...defaultPrefs };
    } catch {
        return { ...defaultPrefs };
    }
}

function savePrefs() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
        // Ignore storage errors
    }
}

const prefs = loadPrefs();

// Build world clock cards once
const worldCardRefs = WORLD_CITIES.map((city) => {
    const card = document.createElement("article");
    card.className = "world-card";

    const top = document.createElement("div");
    top.className = "world-top";

    const cityName = document.createElement("span");
    cityName.className = "world-city";
    cityName.textContent = city.name;

    const dot = document.createElement("span");
    dot.className = "world-dot";

    top.appendChild(cityName);
    top.appendChild(dot);

    const timeEl = document.createElement("span");
    timeEl.className = "world-time";
    timeEl.textContent = "--:--";

    const metaEl = document.createElement("span");
    metaEl.className = "world-meta";
    metaEl.textContent = city.zone;

    card.appendChild(top);
    card.appendChild(timeEl);
    card.appendChild(metaEl);
    worldGrid.appendChild(card);

    return { ...city, dot, timeEl, metaEl };
});

function getISOWeekNumber(date) {
    const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = target.getUTCDay() || 7;
    target.setUTCDate(target.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
    return Math.ceil((((target - yearStart) / 86400000) + 1) / 7);
}

function getGreeting(hour24) {
    if (hour24 >= 5 && hour24 < 12) return "Good Morning";
    if (hour24 >= 12 && hour24 < 17) return "Good Afternoon";
    if (hour24 >= 17 && hour24 < 21) return "Good Evening";
    return "Good Night";
}

function getUTCOffsetLabel(date) {
    const offsetMinutes = -date.getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? "+" : "-";
    const abs = Math.abs(offsetMinutes);
    const hrs = Math.floor(abs / 60);
    const mins = abs % 60;
    return mins === 0 ? `GMT${sign}${hrs}` : `GMT${sign}${hrs}:${String(mins).padStart(2, "0")}`;
}

function applyPrefs() {
    document.documentElement.setAttribute("data-theme", prefs.theme);
    document.documentElement.setAttribute("data-accent", prefs.accent);

    format24Btn.classList.toggle("active", prefs.format24);
    format12Btn.classList.toggle("active", !prefs.format24);

    secondsToggle.classList.toggle("active", prefs.showSeconds);
    secondsToggle.setAttribute("aria-pressed", String(prefs.showSeconds));
    secondsGroup.classList.toggle("hidden", !prefs.showSeconds);

    sunIcon.classList.toggle("hidden", prefs.theme !== "dark");
    moonIcon.classList.toggle("hidden", prefs.theme === "dark");

    swatches.forEach((swatch) => {
        swatch.classList.toggle("active", swatch.dataset.accent === prefs.accent);
    });
}

function updateWorldClocks(now) {
    worldCardRefs.forEach((item) => {
        const timeFormatter = new Intl.DateTimeFormat(undefined, {
            timeZone: item.zone,
            hour: "2-digit",
            minute: "2-digit",
            hour12: !prefs.format24
        });
        const hourFormatter = new Intl.DateTimeFormat("en-US", {
            timeZone: item.zone,
            hour: "numeric",
            hour12: false
        });
        const dayFormatter = new Intl.DateTimeFormat(undefined, {
            timeZone: item.zone,
            weekday: "short",
            day: "numeric",
            month: "short"
        });

        const hour24 = Number(hourFormatter.format(now)) % 24;
        const isDaytime = hour24 >= 6 && hour24 < 18;

        item.timeEl.textContent = timeFormatter.format(now);
        item.dot.className = `world-dot ${isDaytime ? "day" : "night"}`;
        item.dot.title = isDaytime ? "Daytime" : "Nighttime";
        item.metaEl.textContent = `${dayFormatter.format(now)} · ${isDaytime ? "Day" : "Night"}`;
    });
}

function updateClock() {
    const now = new Date();
    const rawHours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    let displayHours = rawHours;
    if (!prefs.format24) {
        displayHours = rawHours % 12 || 12;
        meridiemEl.textContent = rawHours >= 12 ? "PM" : "AM";
        meridiemEl.classList.remove("hidden");
    } else {
        meridiemEl.classList.add("hidden");
    }

    hoursEl.textContent = String(displayHours).padStart(2, "0");
    minutesEl.textContent = String(minutes).padStart(2, "0");
    secondsEl.textContent = String(seconds).padStart(2, "0");
    colonHM.classList.toggle("dim", seconds % 2 === 1);

    const progressPct = ((seconds + now.getMilliseconds() / 1000) / 60) * 100;
    secondsProgress.style.width = `${progressPct}%`;

    greetingDisplay.textContent = getGreeting(rawHours);

    const dateFormatter = new Intl.DateTimeFormat(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
    dateDisplay.textContent = dateFormatter.format(now);

    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";
    timezoneBadge.textContent = `${zone.replace(/_/g, " ")} · ${getUTCOffsetLabel(now)}`;
    weekBadge.textContent = `Week ${getISOWeekNumber(now)}`;

    updateWorldClocks(now);
}

function toggleFormat() {
    prefs.format24 = !prefs.format24;
    applyPrefs();
    savePrefs();
    updateClock();
}

function toggleSeconds() {
    prefs.showSeconds = !prefs.showSeconds;
    applyPrefs();
    savePrefs();
}

function toggleTheme() {
    prefs.theme = prefs.theme === "dark" ? "light" : "dark";
    applyPrefs();
    savePrefs();
}

async function toggleFullscreen() {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch {
        // Fullscreen may be blocked by browser policy
    }
}

format24Btn.addEventListener("click", () => {
    prefs.format24 = true;
    applyPrefs();
    savePrefs();
    updateClock();
});

format12Btn.addEventListener("click", () => {
    prefs.format24 = false;
    applyPrefs();
    savePrefs();
    updateClock();
});

secondsToggle.addEventListener("click", toggleSeconds);
themeToggle.addEventListener("click", toggleTheme);
fullscreenBtn.addEventListener("click", toggleFullscreen);

swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
        prefs.accent = swatch.dataset.accent;
        applyPrefs();
        savePrefs();
    });
});

document.addEventListener("fullscreenchange", () => {
    const active = Boolean(document.fullscreenElement);
    enterFsIcon.classList.toggle("hidden", active);
    exitFsIcon.classList.toggle("hidden", !active);
});

document.addEventListener("keydown", (event) => {
    if (event.target.matches("input, textarea")) return;
    const key = event.key.toLowerCase();
    if (key === "t") toggleFormat();
    else if (key === "s") toggleSeconds();
    else if (key === "d") toggleTheme();
    else if (key === "f") toggleFullscreen();
});

applyPrefs();
updateClock();
setInterval(updateClock, 250);
