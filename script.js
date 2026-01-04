// --- 1. CLOCK & GREETING ---
function updateDashboard() {
    const now = new Date();
    const hours = now.getHours();
    
    // Format Time (24h)
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    document.getElementById('clock').textContent = timeString;

    // Greeting Logic
    let msg = "Good Evening";
    if (hours < 12) msg = "Good Morning";
    else if (hours < 18) msg = "Good Afternoon";
    document.getElementById('greeting').textContent = msg;
}

// --- 2. DYNAMIC WEATHER ---
function fetchWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(pos => {
            const lat = pos.coords.latitude;
            const lon = pos.coords.longitude;
            fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`)
                .then(res => res.json())
                .then(data => {
                    const temp = Math.round(data.current_weather.temperature);
                    document.getElementById('weather').textContent = `📍 ${temp}°C`;
                })
                .catch(() => document.getElementById('weather').textContent = "Weather unavailable");
        });
    }
}

// --- 3. FOCUS GOAL (with LocalStorage) ---
const focusInput = document.getElementById('focus-input');
const focusDisplay = document.getElementById('focus-display');
const focusPrompt = document.getElementById('focus-prompt');

focusInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && focusInput.value.trim() !== "") {
        saveFocus(focusInput.value);
    }
});

function saveFocus(task) {
    localStorage.setItem('myDashboardFocus', task);
    showFocusUI(task);
}

function showFocusUI(task) {
    focusInput.classList.add('hidden');
    focusPrompt.classList.add('hidden');
    focusDisplay.textContent = task;
    focusDisplay.classList.remove('hidden');
}

focusDisplay.addEventListener('click', () => {
    localStorage.removeItem('myDashboardFocus');
    focusDisplay.classList.add('hidden');
    focusInput.classList.remove('hidden');
    focusPrompt.classList.remove('hidden');
    focusInput.value = "";
});

// --- 4. POMODORO TIMER ---
let timeLeft = 1500; 
let timerRunning = false;
let timerInterval;

const timerEl = document.getElementById('timer-display');

timerEl.addEventListener('click', () => {
    if (!timerRunning) {
        timerRunning = true;
        timerInterval = setInterval(() => {
            timeLeft--;
            let m = Math.floor(timeLeft / 60);
            let s = timeLeft % 60;
            timerEl.textContent = `${m}:${s.toString().padStart(2, '0')}`;
            if (timeLeft <= 0) clearInterval(timerInterval);
        }, 1000);
    } else {
        clearInterval(timerInterval);
        timerRunning = false;
    }
});

// --- 5. QUOTES API ---
async function fetchQuote() {
    try {
        const response = await fetch('https://api.allorigins.win/get?url=' + encodeURIComponent('https://zenquotes.io/api/random'));
        const data = await response.json();
        const content = JSON.parse(data.contents);
        document.getElementById('quote').textContent = `"${content[0].q}"`;
    } catch (e) {
        document.getElementById('quote').textContent = "Focus on the step in front of you.";
    }
}

// --- INITIALIZE ---
function init() {
    updateDashboard();
    setInterval(updateDashboard, 1000);
    fetchWeather();
    fetchQuote();
    
    const saved = localStorage.getItem('myDashboardFocus');
    if (saved) showFocusUI(saved);
}

init();
