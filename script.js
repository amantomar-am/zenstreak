/**
 * ZenStreak - Fun & Modern Self-Control Tracker
 * Core logic for managing streak state with added juice and celebration.
 */

// Configuration & Constants
const STORAGE_KEY = 'zenstreak_data';
const MOTIVATIONS = [
    "You're on fire! Keep that momentum going! 🔥",
    "Consistency is your superpower. Stay strong! 💪",
    "Another day won. You're becoming unstoppable! 🚀",
    "Self-discipline is freedom. You're earning yours! ✨",
    "Don't stop now, history is being made! 📈",
    "The person you're becoming is proud of you today! 🌟",
    "Small wins lead to massive transformations. 🔨",
    "Look at you go! A true master of self-control. 👑"
];

// State Management
let state = {
    currentStreak: 0,
    lastCompletedDate: null, // ISO string
};

// DOM Elements
const streakDisplay = document.getElementById('streak-display');
const streakIcon = document.getElementById('streak-icon');
const completeBtn = document.getElementById('complete-btn');
const btnLabel = document.getElementById('btn-label');
const statusMessage = document.getElementById('status-message');
const lastDateDisplay = document.getElementById('last-date-display');
const motivationText = document.getElementById('motivation-text');
const resetBtn = document.getElementById('reset-btn');
const progressBar = document.getElementById('progress-bar');

/**
 * Initialize the app
 */
function init() {
    loadData();
    checkAndUpdateStreak();
    render();
    setRandomMotivation();
    
    // Event Listeners
    completeBtn.addEventListener('click', handleComplete);
    resetBtn.addEventListener('click', handleReset);
    
    // Refresh check every hour to see if streak was lost while app was open
    setInterval(checkAndUpdateStreak, 3600000);
}

/**
 * Loads state from localStorage
 */
function loadData() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
        try {
            state = JSON.parse(savedData);
        } catch (e) {
            console.error("Failed to parse saved data", e);
        }
    }
}

/**
 * Saves state to localStorage
 */
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/**
 * Logic to check if streak should be reset due to missed days
 */
function checkAndUpdateStreak() {
    if (!state.lastCompletedDate) return;

    const today = getStartOfDay(new Date());
    const lastDate = getStartOfDay(new Date(state.lastCompletedDate));
    
    const diffInDays = getDaysDifference(lastDate, today);

    // If gap > 1 day, the streak was broken
    if (diffInDays > 1) {
        const oldStreak = state.currentStreak;
        state.currentStreak = 0;
        saveData();
        if (oldStreak > 0) render(); // Only re-render if it actually changed
    }
}

/**
 * Handles the main "Complete" action
 */
function handleComplete() {
    const today = getStartOfDay(new Date());
    
    let isNewStreak = false;

    if (state.lastCompletedDate) {
        const lastDate = getStartOfDay(new Date(state.lastCompletedDate));
        const diffInDays = getDaysDifference(lastDate, today);

        if (diffInDays === 0) {
            // Already completed today
            return;
        } else if (diffInDays === 1) {
            // Consecutive day
            state.currentStreak += 1;
            isNewStreak = true;
        } else {
            // Broken streak, start at 1
            state.currentStreak = 1;
            isNewStreak = true;
        }
    } else {
        // First completion ever
        state.currentStreak = 1;
        isNewStreak = true;
    }

    state.lastCompletedDate = today.toISOString();
    saveData();
    
    // Celebrate!
    if (isNewStreak) {
        triggerCelebration();
        animateStreak();
    }
    
    render();
}

/**
 * Resets all user data
 */
function handleReset() {
    if (confirm("Are you sure you want to reset everything? Your progress will be lost forever! 😱")) {
        state = {
            currentStreak: 0,
            lastCompletedDate: null
        };
        saveData();
        render();
        location.reload(); // Hard refresh to reset all visuals
    }
}

/**
 * Updates the UI based on current state
 */
function render() {
    // 1. Update Streak Display with animation
    streakDisplay.textContent = state.currentStreak;
    
    // Change icon based on streak size
    if (state.currentStreak === 0) streakIcon.textContent = "❄️";
    else if (state.currentStreak < 7) streakIcon.textContent = "🔥";
    else if (state.currentStreak < 30) streakIcon.textContent = "⚡";
    else streakIcon.textContent = "👑";

    // 2. Update Button & Status
    const today = getStartOfDay(new Date());
    const isCompletedToday = state.lastCompletedDate && 
        getDaysDifference(getStartOfDay(new Date(state.lastCompletedDate)), today) === 0;

    if (isCompletedToday) {
        completeBtn.disabled = true;
        btnLabel.textContent = "Today's Victory Secured ✓";
        statusMessage.textContent = "Check back tomorrow!";
        statusMessage.className = "status-pill status-done";
        progressBar.style.width = "100%";
    } else {
        completeBtn.disabled = false;
        btnLabel.textContent = "I stayed strong today 💪";
        statusMessage.textContent = "Ready for check-in";
        statusMessage.className = "status-pill status-ready";
        progressBar.style.width = "0%";
    }

    // 3. Update Last Date Display
    if (state.lastCompletedDate) {
        const date = new Date(state.lastCompletedDate);
        lastDateDisplay.textContent = date.toLocaleDateString(undefined, { 
            month: 'short', 
            day: 'numeric'
        });
    } else {
        lastDateDisplay.textContent = "No wins yet";
    }
}

/**
 * Effects & Animations
 */

function triggerCelebration() {
    // Use canvas-confetti library
    confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#8e2de2', '#4a00e0', '#f1f5f9', '#f00084']
    });
}

function animateStreak() {
    streakDisplay.parentElement.classList.remove('streak-pulse');
    void streakDisplay.offsetWidth; // Trigger reflow
    streakDisplay.parentElement.classList.add('streak-pulse');
}

function setRandomMotivation() {
    const randomIndex = Math.floor(Math.random() * MOTIVATIONS.length);
    motivationText.textContent = MOTIVATIONS[randomIndex];
}

// --- Utility Functions ---

function getStartOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

function getDaysDifference(date1, date2) {
    const diffTime = Math.abs(date2 - date1);
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

// Start the application
document.addEventListener('DOMContentLoaded', init);
