// Confetti animation
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

const confettiPieces = [];
const confettiCount = 150;
const gravity = 0.5;
const terminalVelocity = 5;
const drag = 0.075;
const colors = [
    { front: '#f5576c', back: '#764ba2' },
    { front: '#f093fb', back: '#667eea' },
    { front: '#feca57', back: '#ee5a6f' },
    { front: '#48dbfb', back: '#0abde3' },
    { front: '#ff9ff3', back: '#feca57' },
    { front: '#1dd1a1', back: '#10ac84' }
];

class ConfettiPiece {
    constructor() {
        this.randomize();
        this.y = Math.random() * canvas.height - canvas.height;
    }

    randomize() {
        this.x = Math.random() * canvas.width;
        this.r = Math.random() * 20 + 10;
        this.d = Math.random() * confettiCount;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.tilt = Math.floor(Math.random() * 10) - 10;
        this.tiltAngleIncrement = Math.random() * 0.07 + 0.05;
        this.tiltAngle = 0;
        
        this.velY = Math.random() * -10 - 10;
        this.velX = Math.random() * 6 - 3;
    }

    update() {
        this.tiltAngle += this.tiltAngleIncrement;
        this.y += this.velY;
        this.x += this.velX;
        this.velY += gravity;
        this.velX += Math.random() > 0.5 ? Math.random() : -Math.random();
        this.velY = Math.min(this.velY, terminalVelocity);
        this.velX *= (1 - drag);
        
        // Reset if off screen
        if (this.y > canvas.height) {
            this.randomize();
            this.y = -10;
        }
        
        if (this.x > canvas.width || this.x < 0) {
            this.velX *= -1;
        }
    }

    draw() {
        ctx.beginPath();
        ctx.lineWidth = this.r / 2;
        ctx.strokeStyle = this.color.front;
        ctx.moveTo(this.x + this.tilt + this.r / 4, this.y);
        ctx.lineTo(this.x + this.tilt, this.y + this.tilt + this.r / 4);
        ctx.stroke();

        // Add rotation effect
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.tiltAngle);
        
        // Draw confetti piece
        ctx.fillStyle = this.color.front;
        ctx.fillRect(-this.r / 2, -this.r / 2, this.r, this.r / 2);
        
        ctx.fillStyle = this.color.back;
        ctx.fillRect(-this.r / 2, 0, this.r, this.r / 2);
        
        ctx.restore();
    }
}

let animationId;

function startConfetti() {
    // Initialize confetti pieces
    confettiPieces.length = 0;
    for (let i = 0; i < confettiCount; i++) {
        confettiPieces.push(new ConfettiPiece());
    }
    
    animate();
}

function stopConfetti() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    confettiPieces.forEach(piece => {
        piece.update();
        piece.draw();
    });
    
    animationId = requestAnimationFrame(animate);
}
