const canvas = document.getElementById('garden-canvas');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

// Estado global
const flowers = [];
const fallingPetals = [];
const fireflies = [];
const sparkles = [];

let petalRainEnabled = true;
const glowModes = [
    { label: 'Alto', multiplier: 1.0 },
    { label: 'Intenso', multiplier: 1.55 },
    { label: 'Suave', multiplier: 0.55 }
];
let currentGlowIndex = 0;

// Ajustar tamaño del canvas al redimensionar la ventana
window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

// Persistencia automática de la dedicatoria en localStorage
const editableFields = ['card-title', 'card-message', 'card-signature'];
editableFields.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const saved = localStorage.getItem(`neon_flowers_${id}`);
    if (saved) el.innerText = saved;

    el.addEventListener('input', () => {
        localStorage.setItem(`neon_flowers_${id}`, el.innerText);
    });
});

// Controles de la interfaz
const card = document.getElementById('dedication-card');
const hideCardBtn = document.getElementById('hide-card-btn');
const showCardBtn = document.getElementById('show-card-btn');
const bloomBurstBtn = document.getElementById('bloom-burst-btn');
const petalRainBtn = document.getElementById('petal-rain-btn');
const glowIntensityBtn = document.getElementById('glow-intensity-btn');
const clearGardenBtn = document.getElementById('clear-garden-btn');

hideCardBtn.addEventListener('click', () => {
    card.classList.add('hidden');
    showCardBtn.classList.remove('hidden');
});

showCardBtn.addEventListener('click', () => {
    card.classList.remove('hidden');
    showCardBtn.classList.add('hidden');
});

bloomBurstBtn.addEventListener('click', () => {
    for (let i = 0; i < 6; i++) {
        setTimeout(() => {
            const rx = width * (0.1 + Math.random() * 0.8);
            const ry = height * (0.28 + Math.random() * 0.55);
            plantFlower(rx, ry);
        }, i * 110);
    }
});

petalRainBtn.addEventListener('click', () => {
    petalRainEnabled = !petalRainEnabled;
    petalRainBtn.classList.toggle('active', petalRainEnabled);
});

glowIntensityBtn.addEventListener('click', () => {
    currentGlowIndex = (currentGlowIndex + 1) % glowModes.length;
    glowIntensityBtn.innerText = `💡 Brillo: ${glowModes[currentGlowIndex].label}`;
});

clearGardenBtn.addEventListener('click', () => {
    flowers.length = 0;
    sparkles.length = 0;
});

// Plantar flor al hacer clic o tocar el lienzo
canvas.addEventListener('pointerdown', (e) => {
    plantFlower(e.clientX, e.clientY);
});

// Clases Visuales
class NeonFlower {
    constructor(targetX, targetY) {
        this.targetX = targetX;
        this.targetY = targetY;
        this.startX = targetX + (Math.random() - 0.5) * 90;
        this.startY = height + 10;

        // Curvas del tallo
        this.cpX = (this.startX + this.targetX) / 2 + (Math.random() - 0.5) * 70;
        this.cpY = (this.startY + this.targetY) / 2;

        this.stemProgress = 0;
        this.bloomProgress = 0;
        this.stemSpeed = 0.025 + Math.random() * 0.015;
        this.bloomSpeed = 0.03 + Math.random() * 0.015;

        // Variedades de flores amarillas
        const types = ['sunflower', 'daisy', 'wildflower'];
        this.type = types[Math.floor(Math.random() * types.length)];
        this.petalCount = this.type === 'sunflower' ? 18 : this.type === 'daisy' ? 12 : 8;
        this.maxRadius = this.type === 'sunflower' ? 34 + Math.random() * 14 : 24 + Math.random() * 12;

        this.swayPhase = Math.random() * Math.PI * 2;
        this.swaySpeed = 0.018 + Math.random() * 0.01;
        this.rotation = Math.random() * Math.PI * 2;

        // Hojas en el tallo
        this.leaves = [
            { t: 0.38 + Math.random() * 0.12, side: 1 },
            { t: 0.62 + Math.random() * 0.12, side: -1 }
        ];
    }

    getPointOnStem(t, swayOffset) {
        const invT = 1 - t;
        const x =
            invT * invT * this.startX +
            2 * invT * t * this.cpX +
            t * t * (this.targetX + swayOffset * t);
        const y =
            invT * invT * this.startY +
            2 * invT * t * this.cpY +
            t * t * this.targetY;
        return { x, y };
    }

    update() {
        if (this.stemProgress < 1) {
            this.stemProgress = Math.min(1, this.stemProgress + this.stemSpeed);
        } else if (this.bloomProgress < 1) {
            this.bloomProgress = Math.min(1, this.bloomProgress + this.bloomSpeed);
        }
        this.swayPhase += this.swaySpeed;
    }

    draw(glowMult) {
        const sway = Math.sin(this.swayPhase) * 10 * this.bloomProgress;

        // 1. Dibujar tallo verde neón
        ctx.save();
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 2.6;
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 14 * glowMult;

        ctx.beginPath();
        const steps = 25;
        const maxStep = Math.floor(steps * this.stemProgress);
        for (let i = 0; i <= maxStep; i++) {
            const t = i / steps;
            const pt = this.getPointOnStem(t, sway);
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();

        // 2. Dibujar hojas luminosas
        this.leaves.forEach((leaf) => {
            if (this.stemProgress > leaf.t) {
                const leafGrowth = Math.min(1, (this.stemProgress - leaf.t) * 4);
                const pos = this.getPointOnStem(leaf.t, sway);
                ctx.save();
                ctx.translate(pos.x, pos.y);
                ctx.rotate(leaf.side * 0.65);
                ctx.scale(leafGrowth, leafGrowth);

                ctx.fillStyle = 'rgba(0, 255, 136, 0.25)';
                ctx.strokeStyle = '#00ff88';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.quadraticCurveTo(14 * leaf.side, -10, 28 * leaf.side, 0);
                ctx.quadraticCurveTo(14 * leaf.side, 10, 0, 0);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
        });
        ctx.restore();

        // 3. Dibujar corona de pétalos amarillos neón
        if (this.bloomProgress > 0) {
            const head = this.getPointOnStem(1, sway);
            const scale = easeOutBack(this.bloomProgress);

            ctx.save();
            ctx.translate(head.x, head.y);
            ctx.rotate(this.rotation + Math.sin(this.swayPhase) * 0.08);
            ctx.scale(scale, scale);

            // Pétalos
            for (let i = 0; i < this.petalCount; i++) {
                const angle = (i * Math.PI * 2) / this.petalCount;
                ctx.save();
                ctx.rotate(angle);

                ctx.shadowColor = '#ffaa00';
                ctx.shadowBlur = 18 * glowMult;
                ctx.strokeStyle = '#ffe600';
                ctx.fillStyle =
                    this.type === 'sunflower'
                        ? 'rgba(255, 215, 0, 0.32)'
                        : 'rgba(255, 245, 100, 0.28)';
                ctx.lineWidth = 1.6;

                ctx.beginPath();
                ctx.moveTo(0, 0);
                const pLen = this.maxRadius;
                const pWid = this.type === 'wildflower' ? pLen * 0.34 : pLen * 0.24;
                ctx.quadraticCurveTo(pLen * 0.55, -pWid, pLen, 0);
                ctx.quadraticCurveTo(pLen * 0.55, pWid, 0, 0);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }

            // Centro de la flor
            const centerRadius = this.type === 'sunflower' ? this.maxRadius * 0.34 : this.maxRadius * 0.24;
            ctx.beginPath();
            ctx.arc(0, 0, centerRadius, 0, Math.PI * 2);
            ctx.fillStyle = this.type === 'sunflower' ? '#ff7b00' : '#fff59d';
            ctx.shadowColor = '#ffaa00';
            ctx.shadowBlur = 20 * glowMult;
            ctx.fill();
            ctx.lineWidth = 1.8;
            ctx.strokeStyle = '#fffbe0';
            ctx.stroke();

            ctx.restore();
        }
    }
}

class FallingPetal {
    constructor() {
        this.reset(true);
    }

    reset(initial = false) {
        this.x = Math.random() * width;
        this.y = initial ? Math.random() * height : -20;
        this.size = 5 + Math.random() * 6;
        this.speedY = 0.7 + Math.random() * 1.3;
        this.speedX = (Math.random() - 0.5) * 0.8;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = (Math.random() - 0.5) * 0.04;
        this.sway = Math.random() * Math.PI * 2;
    }

    update() {
        this.y += this.speedY;
        this.sway += 0.025;
        this.x += this.speedX + Math.sin(this.sway) * 0.6;
        this.rotation += this.rotSpeed;

        if (this.y > height + 20) {
            this.reset();
        }
    }

    draw(glowMult) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 12 * glowMult;
        ctx.fillStyle = 'rgba(255, 235, 59, 0.75)';
        ctx.strokeStyle = '#fff9c4';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(0, -this.size);
        ctx.quadraticCurveTo(this.size * 0.8, 0, 0, this.size);
        ctx.quadraticCurveTo(-this.size * 0.8, 0, 0, -this.size);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

class Firefly {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.radius = 1.2 + Math.random() * 2;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.alphaPhase = Math.random() * Math.PI * 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.alphaPhase += 0.03;

        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }

    draw(glowMult) {
        const alpha = 0.25 + (Math.sin(this.alphaPhase) + 1) * 0.35;
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 245, 150, ${alpha})`;
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 12 * glowMult;
        ctx.fill();
        ctx.restore();
    }
}

class Sparkle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.life = 1;
        this.decay = 0.025 + Math.random() * 0.02;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.decay;
    }

    draw(glowMult) {
        if (this.life <= 0) return;
        ctx.save();
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2.2 * this.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 180, ${this.life})`;
        ctx.shadowColor = '#ffe600';
        ctx.shadowBlur = 14 * glowMult;
        ctx.fill();
        ctx.restore();
    }
}

function easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function plantFlower(x, y) {
    const clampedY = Math.min(y, height - 65);
    flowers.push(new NeonFlower(x, clampedY));

    for (let i = 0; i < 14; i++) {
        sparkles.push(new Sparkle(x, clampedY));
    }
}

// Inicialización de ambiente
for (let i = 0; i < 45; i++) fireflies.push(new Firefly());
for (let i = 0; i < 28; i++) fallingPetals.push(new FallingPetal());

// Jardín inicial
const initialPositions = [0.15, 0.28, 0.72, 0.85];
initialPositions.forEach((ratioX, idx) => {
    setTimeout(() => {
        plantFlower(width * ratioX, height * (0.45 + (idx % 2) * 0.14));
    }, idx * 250);
});

// Bucle principal de animación
function animate() {
    ctx.clearRect(0, 0, width, height);
    const glowMult = glowModes[currentGlowIndex].multiplier;

    fireflies.forEach((f) => {
        f.update();
        f.draw(glowMult);
    });

    flowers.forEach((flower) => {
        flower.update();
        flower.draw(glowMult);
    });

    if (petalRainEnabled) {
        fallingPetals.forEach((petal) => {
            petal.update();
            petal.draw(glowMult);
        });
    }

    for (let i = sparkles.length - 1; i >= 0; i--) {
        sparkles[i].update();
        sparkles[i].draw(glowMult);
        if (sparkles[i].life <= 0) {
            sparkles.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}

animate();