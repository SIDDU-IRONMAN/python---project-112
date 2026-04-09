// STATE
let secret = 0;
let attempts = 0;
let maxRange = 10;
let isGameOver = false;

// DOM Elements
const screens = {
    greet: document.getElementById('greet-screen'),
    setup: document.getElementById('setup-screen'),
    game: document.getElementById('game-screen'),
    win: document.getElementById('win-screen')
};

const inputEl = document.getElementById('guess-input');
const feedbackEl = document.getElementById('feedback-area');
const attemptsEl = document.getElementById('current-attempts');
const bestScoreEl = document.getElementById('best-score');
const rangeTextEl = document.getElementById('range-text');
const winMessageEl = document.getElementById('win-message');
const bodyEl = document.body;

// INITIALIZE
window.onload = () => {
    loadBestScore();
    
    // Add enter key support
    inputEl.addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            checkGuess();
        }
    });
};

// Start Game flow
function startGame(difficulty) {
    maxRange = difficulty;
    secret = Math.floor(Math.random() * maxRange) + 1;
    attempts = 0;
    isGameOver = false;
    
    // Update UI
    attemptsEl.textContent = attempts;
    rangeTextEl.textContent = `Guess between 1 and ${maxRange}`;
    inputEl.value = '';
    
    resetFeedback();
    switchScreen('game');
    
    // Auto focus input
    setTimeout(() => inputEl.focus(), 400); 
}

// Logic Mapping Python equivalent
function checkGuess() {
    if (isGameOver) return;
    
    const guess = parseInt(inputEl.value);
    
    // Validation
    if (isNaN(guess) || guess < 1 || guess > maxRange) {
        setFeedback('Please enter a valid number in range!', 'neutral');
        return;
    }

    attempts++;
    attemptsEl.textContent = attempts;
    
    // Distance logic for Hot/Cold feature
    const distance = Math.abs(secret - guess);
    const threshold = Math.max(2, Math.floor(maxRange * 0.1)); // 10% of range is "hot"

    if (secret === guess) {
        handleWin();
    } else if (secret < guess) {
        // Python: print("the given number is too high")
        if (distance <= threshold) {
            setFeedback('Too high, but you are BLAZING HOT! 🔥', 'hot');
        } else {
            setFeedback('Too high! You are cold ❄️', 'cold');
        }
    } else if (secret > guess) {
        // Python: print("the given value is too low")
        if (distance <= threshold) {
            setFeedback('Too low, but you are BLAZING HOT! 🔥', 'hot');
        } else {
            setFeedback('Too low! You are cold ❄️', 'cold');
        }
    }
    
    inputEl.value = '';
    inputEl.focus();
}

function handleWin() {
    isGameOver = true;
    setFeedback('CORRECT! YOU WON! 🎉', 'correct');
    
    // Python: print("the guess number is correct you won the game")
    // Let's fire confetti!
    fireConfetti();
    saveBestScore();
    
    setTimeout(() => {
        winMessageEl.textContent = `You guessed the number in ${attempts} attempt(s)!`;
        switchScreen('win');
    }, 1500);
}

// Visual Helpers
function setFeedback(message, type) {
    // Force animation re-trigger by cloning ref
    feedbackEl.className = `feedback-badge ${type}`;
    feedbackEl.textContent = message;
    
    // Adjust body background color slightly based on temperature
    if(type === 'hot') {
        bodyEl.style.backgroundColor = '#1e1014'; // subtle red hint
    } else if (type === 'cold') {
        bodyEl.style.backgroundColor = '#0b162c'; // subtle blue hint
    } else if (type === 'correct') {
        bodyEl.style.backgroundColor = '#0b2417'; // subtle green hint
    } else {
        bodyEl.style.backgroundColor = 'var(--bg-base)';
    }

    // Force reflow for keyframe animation re-triggering
    void feedbackEl.offsetWidth; 
}

function resetFeedback() {
    bodyEl.style.backgroundColor = 'var(--bg-base)';
    setFeedback('Make your first guess!', 'neutral');
}

function switchScreen(screenName) {
    Object.values(screens).forEach(s => {
        s.classList.remove('view-active');
        s.classList.add('hidden');
    });
    
    const target = screens[screenName];
    target.classList.remove('hidden');
    
    setTimeout(() => {
        target.classList.add('view-active');
    }, 50);
}

function resetGame() {
    switchScreen('greet');
}

// Local Storage for Best Score
function saveBestScore() {
    const currentBest = localStorage.getItem(`bestScore_${maxRange}`);
    if (!currentBest || attempts < parseInt(currentBest)) {
        localStorage.setItem(`bestScore_${maxRange}`, attempts);
        loadBestScore();
    }
}

function loadBestScore() {
    // Default to lowest difficulty best score if on setup screen
    let best = localStorage.getItem(`bestScore_${maxRange}`) || localStorage.getItem('bestScore_10');
    bestScoreEl.textContent = best ? best : '-';
}

// Confetti Effect
function fireConfetti() {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        }));
        confetti(Object.assign({}, defaults, { particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        }));
    }, 250);
}
