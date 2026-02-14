document.addEventListener('DOMContentLoaded', () => {
    createBackgroundHearts();
});

// Elements
const questionScreen = document.getElementById('question-screen');
const celebrationScreen = document.getElementById('celebration-screen');
const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
const mainGif = document.getElementById('main-gif');
const subtitle = document.querySelector('.subtitle');
const title = document.querySelector('.title');
const giftSelectionScreen = document.getElementById('gift-selection-screen');
const giftSelectionTitle = giftSelectionScreen.querySelector('.title');
const storyScreen = document.getElementById('story-screen');
const letterBtn = document.getElementById('letter-btn');
const storyGif = document.getElementById('story-gif');
const storyText = document.getElementById('story-text');
const nextStoryBtn = document.getElementById('next-story-btn');
const hugScreen = document.getElementById('hug-screen');
const restartBtn = document.getElementById('restart-btn');
const continueBtn = document.getElementById('continue-btn');
const giftGif = document.getElementById('gift-gif');

// GIF states for different "No" click counts
// Note: GIF paths might vary between environments, using common ones found in research
const gifStates = [
    'mochi-initial.gif',
    'mochi-sad.gif',
    'mochi-crying.gif',
    'mochi-peach.gif',
    'mochi-peach.gif'
];

const subtitles = [
    'Тут без вариантов 🫶🏻',
    'Я этого не ожидал. Вы действительно уверены?',
    'Смотрите! Котик уже заплакал 😢 и я тоже 🫠...',
    '🥺',
    'Теперь вы меня поймали. Но придется постараться еще сильнее.'
];

// No button click counter
let noButtonClicks = 0;
let isRunaway = false;
let runawayCount = 0;
let isTrickMode = false;
let isYesShowing = false;
let pickedLetter = false;
let pickedBox = false;

let celebrationTimeout;
let yesUnlocked = false; // Always start locked
let gameFinished = localStorage.getItem('gameFinished') === 'true';

// Update subtitle if already passed the whole journey
if (gameFinished) {
    subtitle.textContent = "ВАААААА \\(//∇//)\\ ";
}

// Helper to switch screens robustly
function showScreen(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => s.classList.remove('active'));
    
    const target = document.getElementById(screenId);
    if (target) {
        target.classList.add('active');
    }
}

// Main GIF cycling logic
const mainCycleGifs = [
    'mochi-initial.gif',
    'mochi-extra-2.gif',
    'mochi-trick-no.gif',
    'mochi-mochi-peach-cat-kiss.gif',
    'peach-peach-and-goma.gif',
    'peach-goma-lying-down.gif'
];
let mainGifIndex = 0;

mainGif.addEventListener('click', () => {
    // Increment index to the next GIF
    mainGifIndex = (mainGifIndex + 1) % mainCycleGifs.length;
    
    // Smooth transition
    mainGif.style.transition = 'opacity 0.2s ease';
    mainGif.style.opacity = '0.5';
    
    setTimeout(() => {
        mainGif.src = mainCycleGifs[mainGifIndex];
        mainGif.style.opacity = '1';
    }, 150);
});

yesBtn.addEventListener('click', () => {
    // Don't work until unlocked
    if (!yesUnlocked) return;
    
    // Once clicked successfully, it stays unlocked forever
    localStorage.setItem('yesUnlocked', 'true');
    
    if (isTrickMode && !isYesShowing) {
        return;
    }
    
    // Hide question screen
    showScreen('celebration-screen');
    
    // Start confetti
    if (typeof startConfetti === 'function') {
        startConfetti();
    }
    
    // Play celebration for 10 seconds (confetti)
    setTimeout(() => {
        if (typeof stopConfetti === 'function') {
            stopConfetti();
        }
    }, 10000);

    // Transition to gift selection after confetti ends (10 seconds)
    celebrationTimeout = setTimeout(() => {
        transitionToGiftSelection();
    }, 10000);
});

function transitionToGiftSelection() {
    showScreen('gift-selection-screen');
    if (typeof stopConfetti === 'function') {
        stopConfetti();
    }
}

continueBtn.addEventListener('click', () => {
    clearTimeout(celebrationTimeout);
    transitionToGiftSelection();
});

// Add hover event for trick mode
yesBtn.addEventListener('mouseenter', () => {
    if (isTrickMode && !isYesShowing) {
        yesBtn.textContent = 'Да';
        mainGif.src = 'mochi-trick-no.gif';
        subtitle.textContent = 'ураааааааа!!!!';
        isYesShowing = true;
    }
});

yesBtn.addEventListener('mouseleave', () => {
    if (isTrickMode && isYesShowing) {
        yesBtn.textContent = 'Нет';
        mainGif.src = 'mochi-trick-yes.gif';
        subtitle.textContent = 'Ну так уж и быть( Нет, так нет((';
        isYesShowing = false;
    }
});

// No button click handler
noBtn.addEventListener('click', (e) => {
    if (isRunaway) {
        // If button is in runaway mode, prevent click
        e.preventDefault();
        return;
    }
    
    noButtonClicks++;
    
    // Change GIF and Subtitle based on click count
    if (noButtonClicks < gifStates.length) {
        mainGif.src = gifStates[noButtonClicks];
        subtitle.textContent = subtitles[noButtonClicks];
        mainGif.style.animation = 'gifChange 0.5s ease-in-out';
        setTimeout(() => {
            mainGif.style.animation = '';
        }, 500);
    }
    
    // After 3 clicks, enable runaway mode
    if (noButtonClicks >= 3) {
        isRunaway = true;
        noBtn.textContent = 'Нет';
        
        // Initial jump
        moveNoButton();
        
        // Add mouseenter event for runaway behavior
        noBtn.addEventListener('mouseenter', moveNoButton);
    }
});

// Get the ACTUAL visible viewport dimensions (most reliable method)
function getViewport() {
    const vv = window.visualViewport;
    if (vv) {
        return { w: vv.width, h: vv.height };
    }
    return {
        w: document.documentElement.clientWidth || window.innerWidth,
        h: document.documentElement.clientHeight || window.innerHeight
    };
}

function moveNoButton() {
    if (!isRunaway) return;
    
    runawayCount++;
    
    // Ensure text is always "Нет" as requested
    noBtn.textContent = 'Нет';
    
    // CRITICAL: Move button out of .card and into document.body
    // .card has backdrop-filter which creates a new containing block,
    // making position:fixed relative to the card, NOT the viewport.
    if (noBtn.parentElement !== document.body) {
        document.body.appendChild(noBtn);
    }
    
    noBtn.style.position = 'fixed';
    noBtn.style.margin = '0';
    noBtn.style.transform = 'none';
    noBtn.style.zIndex = '1000';
    
    // Get accurate dimensions AFTER setting fixed position
    const btnW = noBtn.offsetWidth || 100;
    const btnH = noBtn.offsetHeight || 45;
    const yesRect = yesBtn.getBoundingClientRect();
    const gifRect = mainGif.getBoundingClientRect();
    const titleRect = title.getBoundingClientRect();
    const subtitleRect = subtitle.getBoundingClientRect();
    
    // Progressive GIF and Subtitle changes based on runawayCount
    if (runawayCount >= 12) {
        activateTrickMode();
        return;
    } else if (runawayCount >= 10) {
        mainGif.src = 'mochi-desperate.gif';
        subtitle.textContent = 'Я начинаю по-настоящему расстраиваться 😞';
    } else if (runawayCount >= 5) {
        mainGif.src = 'mochi-final-plea.gif';
        subtitle.textContent = 'Эта кнопка не расчитана бегать вечно 🫠......';
    }
    
    // Use reliable viewport dimensions
    const vp = getViewport();
    const padding = 30;
    
    // Calculate safe boundaries - button must fit entirely inside these
    const safeMaxX = Math.max(padding, vp.w - btnW - padding);
    const safeMaxY = Math.max(padding, vp.h - btnH - padding);
    
    let randomX, randomY;
    
    // Special case for the very first runaway jump: spawn to the LEFT of the Yes button
    if (runawayCount === 1) {
        randomX = yesRect.left - btnW - 30;
        randomY = yesRect.top + (yesRect.height - btnH) / 2;
        
        if (randomX < padding) {
            randomX = yesRect.right + 30;
        }
    } else {
        let attempts = 0;
        const maxAttempts = 100;
        
        const isOverlapping = (rect1, rect2) => {
            const margin = 15;
            return !(rect1.right + margin < rect2.left || 
                     rect1.left - margin > rect2.right || 
                     rect1.bottom + margin < rect2.top || 
                     rect1.top - margin > rect2.bottom);
        };
        
        while (attempts < maxAttempts) {
            randomX = padding + Math.random() * Math.max(0, safeMaxX - padding);
            randomY = padding + Math.random() * Math.max(0, safeMaxY - padding);
            
            const newRect = {
                left: randomX,
                top: randomY,
                right: randomX + btnW,
                bottom: randomY + btnH
            };
            
            if (!isOverlapping(newRect, yesRect) && !isOverlapping(newRect, gifRect) &&
                !isOverlapping(newRect, titleRect) && !isOverlapping(newRect, subtitleRect)) {
                break;
            }
            attempts++;
        }
    }
    
    // ABSOLUTE FINAL CLAMP - button MUST stay inside viewport
    randomX = Math.max(padding, Math.min(randomX, safeMaxX));
    randomY = Math.max(padding, Math.min(randomY, safeMaxY));
    
    // Apply new position
    noBtn.style.left = randomX + 'px';
    noBtn.style.top = randomY + 'px';
    
    // Add shake animation
    noBtn.style.animation = 'shake 0.3s';
    setTimeout(() => {
        noBtn.style.animation = '';
    }, 300);
}

function activateTrickMode() {
    isTrickMode = true;
    
    // Unlock the Yes button!
    yesUnlocked = true;
    localStorage.setItem('yesUnlocked', 'true');
    
    // Hide No button
    noBtn.style.display = 'none';
    
    // Change Yes button to show "Нет"
    yesBtn.textContent = 'Нет';
    mainGif.src = 'mochi-trick-yes.gif';
    subtitle.textContent = 'Ну так уж и быть( Нет, так нет((';
    isYesShowing = false;
}

// Gift and Storytelling Logic
let currentStoryStep = 0;
const storySteps = [
    {
        gif: 'mochi-extra-1.gif',
        text: 'Я вас просто обожаю ❤️ Время, которое мы проводим вместе 🫶🏻 Мне с вами так хорошо и спокойно 🥰'
    },
    {
        gif: 'mochi-peach-cat-2.gif',
        text: 'Вы самая добрая, хорошая, заботливая 🫶🏻 У вас очень приятный смех, и с вами у меня постоянно болят щеки 😂🤏🏻'
    },
    {
        gif: 'mochi-extra-3.gif',
        text: 'Хоть мы и находимся на расстоянии, это не мешает нам так классно и весело проводить время вместе 😄🥳'
    },
    {
        gif: 'mochi-extra-4.gif',
        text: 'Вы занимаете особое место в моем сердечке, и я очень сильно вас ценю 🥹🫶🏻 Вы самая-самая лучшая! 💖🥳'
    }
];

function showStory(type) {
    if (type === 'letter') pickedLetter = true;
    if (type === 'box') pickedBox = true;
    
    showScreen('story-screen');
    updateStoryStep();
}

let typewriterTimer = null;

function typewriterEffect(element, text, speed, callback) {
    // Clear any existing typewriter
    if (typewriterTimer) clearInterval(typewriterTimer);
    
    element.textContent = '';
    let i = 0;
    
    typewriterTimer = setInterval(() => {
        if (i < text.length) {
            element.textContent += text[i];
            i++;
        } else {
            clearInterval(typewriterTimer);
            typewriterTimer = null;
            if (callback) callback();
        }
    }, speed);
}

function updateStoryStep() {
    if (currentStoryStep < storySteps.length) {
        const step = storySteps[currentStoryStep];
        storyGif.src = step.gif;
        
        // Hide button while typing
        nextStoryBtn.style.display = 'none';
        
        // Typewriter effect for the text
        typewriterEffect(storyText, step.text, 40, () => {
            // Show button after typing finishes
            nextStoryBtn.style.display = '';
            nextStoryBtn.style.animation = 'fadeIn 0.5s ease';
            nextStoryBtn.textContent = 'Далее';
        });
    } else {
        // Show Final Hug Screen
        showScreen('hug-screen');
        
        // Trigger heart animation instead of confetti
        startHeartAnimation();
        setTimeout(() => stopHeartAnimation(), 5000);
        
        // Show the button after hearts finish falling
        setTimeout(() => {
            restartBtn.style.display = '';
            restartBtn.style.animation = 'fadeIn 0.8s ease';
        }, 5500);
        
        currentStoryStep = 0;
    }
}

// Heart animation variables
let heartInterval;

function startHeartAnimation() {
    heartInterval = setInterval(() => {
        createFallingHeart();
    }, 150);
}

function stopHeartAnimation() {
    clearInterval(heartInterval);
}

function createFallingHeart() {
    const heart = document.createElement('div');
    heart.className = 'falling-heart';
    
    const heartEmojis = ['❤️', '💕', '💖', '💗'];
    heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    
    const startLeft = Math.random() * window.innerWidth;
    const duration = 3 + Math.random() * 2;
    const size = 25 + Math.random() * 25;
    const rotation = (Math.random() - 0.5) * 360;
    
    heart.style.position = 'fixed';
    heart.style.left = `${startLeft}px`;
    heart.style.top = '-50px';
    heart.style.fontSize = `${size}px`;
    heart.style.zIndex = '99999';
    heart.style.pointerEvents = 'none';
    heart.style.animation = `heartFall ${duration}s linear forwards`;
    heart.style.setProperty('--rotation', `${rotation}deg`);
    
    document.body.appendChild(heart);
    
    setTimeout(() => {
        heart.remove();
    }, duration * 1000);
}

// Coupon rain animation
function createFallingCoupon() {
    const coupon = document.createElement('img');
    coupon.src = 'coupon_no_background.png';
    coupon.className = 'falling-heart';
    
    const startLeft = Math.random() * window.innerWidth;
    const duration = 2.5 + Math.random() * 2;
    const size = 60 + Math.random() * 60; // 60-120px wide
    const rotation = (Math.random() - 0.5) * 360;
    
    coupon.style.position = 'fixed';
    coupon.style.left = `${startLeft}px`;
    coupon.style.top = '-100px';
    coupon.style.width = `${size}px`;
    coupon.style.height = 'auto';
    coupon.style.zIndex = '99999';
    coupon.style.pointerEvents = 'none';
    coupon.style.animation = `heartFall ${duration}s linear forwards`;
    coupon.style.setProperty('--rotation', `${rotation}deg`);
    
    document.body.appendChild(coupon);
    
    setTimeout(() => {
        coupon.remove();
    }, duration * 1000);
}

let couponInterval;

function startCouponRain() {
    couponInterval = setInterval(() => {
        createFallingCoupon();
    }, 100); // Faster than hearts for a dramatic effect
    
    setTimeout(() => {
        clearInterval(couponInterval);
    }, 6000);
}

restartBtn.addEventListener('click', () => {
    // Trigger coupon rain!
    startCouponRain();
    
    // Change text after 2 seconds
    const hugText = document.getElementById('hug-text');
    setTimeout(() => {
        hugText.textContent = 'Все купоны ваши 😅🫶🏻';
        hugText.style.animation = 'fadeIn 0.8s ease';
        
        // Add a coupon image below the text
        const couponImg = document.createElement('img');
        couponImg.src = 'coupon_no_background.png';
        couponImg.style.width = '200px';
        couponImg.style.height = 'auto';
        couponImg.style.marginTop = '1rem';
        couponImg.style.animation = 'fadeIn 0.8s ease';
        hugText.after(couponImg);
        
        // Show "Далее" button after 2 more seconds
        setTimeout(() => {
            const nextBtn = document.createElement('button');
            nextBtn.textContent = 'Далее';
            nextBtn.className = 'btn btn-yes';
            nextBtn.style.marginTop = '1rem';
            nextBtn.style.animation = 'fadeIn 0.8s ease';
            couponImg.after(nextBtn);
            
            nextBtn.addEventListener('click', () => {
                showScreen('final-screen');
                
                // Mark game as fully finished for future visits
                localStorage.setItem('gameFinished', 'true');
                
                // Show "В начало" button after 10 seconds
                setTimeout(() => {
                    const finalBtn = document.getElementById('final-restart-btn');
                    finalBtn.style.display = '';
                    finalBtn.style.animation = 'fadeIn 0.8s ease';
                    finalBtn.addEventListener('click', () => location.reload());
                }, 10000);
            });
        }, 2000);
    }, 2000);
    
    // Hide the button after clicking
    restartBtn.style.display = 'none';
});

letterBtn.addEventListener('click', () => showStory('letter'));

nextStoryBtn.addEventListener('click', () => {
    currentStoryStep++;
    updateStoryStep();
});

// Add animations to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: rotate(0deg); }
        25% { transform: rotate(-5deg); }
        75% { transform: rotate(5deg); }
    }
    
    @keyframes gifChange {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.7; transform: scale(0.95); }
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
    createBackgroundHearts();
    initMagicTrail();
    initSparkleBursts();
});

// Elements
// ... previous code remains or I replace the whole thing? 
// Actually I'll just append and fix the init calls.
// I'll use a safer approach: add the functions and the listeners.

function initMagicTrail() {
    document.addEventListener('mousemove', (e) => {
        if (Math.random() > 0.15) return; // Performance optimization
        createDust(e.clientX, e.clientY);
    });
}

function createDust(x, y) {
    const dust = document.createElement('div');
    dust.className = 'magic-dust';
    dust.style.left = `${x}px`;
    dust.style.top = `${y}px`;
    
    document.body.appendChild(dust);
    
    setTimeout(() => {
        dust.remove();
    }, 800);
}

function initSparkleBursts() {
    const wrappers = document.querySelectorAll('.gift-item-wrapper');
    wrappers.forEach(wrapper => {
        wrapper.addEventListener('mouseenter', (e) => {
            spawnBurst(e.clientX, e.clientY);
        });
    });
}

function spawnBurst(x, y) {
    for (let i = 0; i < 12; i++) {
        createSparkle(x, y);
    }
}

function createSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    
    const size = Math.random() * 8 + 4;
    sparkle.style.width = `${size}px`;
    sparkle.style.height = `${size}px`;
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    
    // Set random travel distance
    const tx = (Math.random() - 0.5) * 150;
    const ty = (Math.random() - 0.5) * 150;
    sparkle.style.setProperty('--x', `${tx}px`);
    sparkle.style.setProperty('--y', `${ty}px`);
    
    document.body.appendChild(sparkle);
    
    setTimeout(() => {
        sparkle.remove();
    }, 1000);
}

function createBackgroundHearts() {
    const container = document.querySelector('.bg-hearts');
    if (!container) return;
    const heartCount = 20;
    const emojis = ['❤️', '💖', '✨', '🐾', '🌸'];

    for (let i = 0; i < heartCount; i++) {
        const heart = document.createElement('div');
        heart.className = 'heart-bg';
        heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        
        const startPos = Math.random() * 100;
        const duration = 15 + Math.random() * 25;
        const drift = (Math.random() - 0.5) * 300;
        const size = 1.2 + Math.random() * 1.8;

        heart.style.left = `${startPos}%`;
        heart.style.setProperty('--duration', `${duration}s`);
        heart.style.setProperty('--drift', `${drift}px`);
        heart.style.fontSize = `${size}rem`;
        heart.style.animationDelay = `${Math.random() * 25}s`;

        container.appendChild(heart);
    }
}

// Resize handler: keep No button within viewport at all times
function clampNoButton() {
    if (!noBtn || noBtn.style.position !== 'fixed') return;
    
    const vp = getViewport();
    const padding = 30;
    const btnW = noBtn.offsetWidth || 100;
    const btnH = noBtn.offsetHeight || 45;
    
    const maxX = Math.max(padding, vp.w - btnW - padding);
    const maxY = Math.max(padding, vp.h - btnH - padding);
    
    let currentX = parseFloat(noBtn.style.left) || 0;
    let currentY = parseFloat(noBtn.style.top) || 0;
    
    currentX = Math.max(padding, Math.min(currentX, maxX));
    currentY = Math.max(padding, Math.min(currentY, maxY));
    
    noBtn.style.left = currentX + 'px';
    noBtn.style.top = currentY + 'px';
}

window.addEventListener('resize', clampNoButton);
if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', clampNoButton);
}
setInterval(clampNoButton, 300);
