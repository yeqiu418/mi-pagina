document.addEventListener('DOMContentLoaded', () => {
  /* =====================================================
     1. NIEVE ANIMADA EN CANVAS (ADAPTATIVA A PANTALLA)
     ===================================================== */
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');
  const snowToggleBtn = document.getElementById('snow-toggle');
  const snowLevelLabel = document.getElementById('snow-level');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const snowLevels = [
    { name: 'Media', count: window.innerWidth < 600 ? 55 : 110 },
    { name: 'Intensa', count: window.innerWidth < 600 ? 110 : 220 },
    { name: 'Suave', count: window.innerWidth < 600 ? 25 : 45 }
  ];
  let currentSnowIndex = 0;
  let snowflakes = [];

  function createSnowflakes(count) {
    snowflakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 3.2 + 1.2,
      speedY: Math.random() * 1.3 + 0.5,
      speedX: Math.random() * 0.8 - 0.4,
      opacity: Math.random() * 0.65 + 0.3
    }));
  }

  function animateSnow() {
    ctx.clearRect(0, 0, width, height);
    for (const f of snowflakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
      ctx.fill();

      f.y += f.speedY;
      f.x += f.speedX;

      if (f.y > height) {
        f.y = -5;
        f.x = Math.random() * width;
      }
      if (f.x > width) f.x = 0;
      if (f.x < 0) f.x = width;
    }
    requestAnimationFrame(animateSnow);
  }

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  snowToggleBtn.addEventListener('click', () => {
    currentSnowIndex = (currentSnowIndex + 1) % snowLevels.length;
    const level = snowLevels[currentSnowIndex];
    snowLevelLabel.textContent = level.name;
    createSnowflakes(level.count);
  });

  createSnowflakes(snowLevels[0].count);
  animateSnow();

  /* =====================================================
     2. CUENTA REGRESIVA EN TIEMPO REAL PARA NAVIDAD
     ===================================================== */
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  function updateCountdown() {
    const now = new Date();
    let targetYear = now.getFullYear();
    let christmas = new Date(targetYear, 11, 25, 0, 0, 0); // 25 de Diciembre

    if (now > christmas && now.getDate() !== 25) {
      christmas = new Date(targetYear + 1, 11, 25, 0, 0, 0);
    }

    const diff = christmas - now;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / 1000 / 60) % 60);
    const s = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(d).padStart(2, '0');
    hoursEl.textContent = String(h).padStart(2, '0');
    minutesEl.textContent = String(m).padStart(2, '0');
    secondsEl.textContent = String(s).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* =====================================================
     3. ÁRBOL DE NAVIDAD INTERACTIVO (TÁCTIL Y CLIC)
     ===================================================== */
  const treeStage = document.getElementById('tree-stage');
  const ornamentsLayer = document.getElementById('ornaments-layer');
  const fairyLights = document.getElementById('fairy-lights');
  const treeStar = document.getElementById('tree-star');
  const toggleLightsBtn = document.getElementById('toggle-lights');
  const autoDecorateBtn = document.getElementById('auto-decorate');
  const clearTreeBtn = document.getElementById('clear-tree');
  const ornamentBtns = document.querySelectorAll('.ornament-btn');

  let selectedOrnament = '🔴';
  let lightsOn = true;

  // Generar guirnalda de luces en porcentajes (se adapta a móvil y PC)
  const lightPositions = [
    { top: '24%', left: '46%', color: '#facc15' },
    { top: '28%', left: '55%', color: '#ef4444' },
    { top: '38%', left: '40%', color: '#38bdf8' },
    { top: '42%', left: '50%', color: '#facc15' },
    { top: '45%', left: '61%', color: '#4ade80' },
    { top: '56%', left: '34%', color: '#ef4444' },
    { top: '59%', left: '47%', color: '#facc15' },
    { top: '61%', left: '58%', color: '#38bdf8' },
    { top: '64%', left: '68%', color: '#ef4444' },
    { top: '74%', left: '28%', color: '#facc15' },
    { top: '76%', left: '41%', color: '#4ade80' },
    { top: '78%', left: '54%', color: '#ef4444' },
    { top: '76%', left: '66%', color: '#facc15' },
    { top: '74%', left: '74%', color: '#38bdf8' }
  ];

  lightPositions.forEach((pos, idx) => {
    const bulb = document.createElement('div');
    bulb.className = 'fairy-bulb';
    bulb.style.top = pos.top;
    bulb.style.left = pos.left;
    bulb.style.backgroundColor = pos.color;
    bulb.style.boxShadow = `0 0 10px ${pos.color}`;
    bulb.style.animationDelay = `${idx * 0.15}s`;
    fairyLights.appendChild(bulb);
  });

  // Selección de adorno
  ornamentBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      ornamentBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedOrnament = btn.dataset.ornament;
    });
  });

  // Colocar adorno usando coordenadas porcentuales
  function addOrnamentAt(percentX, percentY, symbol = selectedOrnament) {
    const item = document.createElement('span');
    item.className = 'placed-ornament';
    item.textContent = symbol;
    item.style.left = `${percentX}%`;
    item.style.top = `${percentY}%`;
    item.title = 'Toca para quitar';

    item.addEventListener('click', (e) => {
      e.stopPropagation();
      item.remove();
    });

    ornamentsLayer.appendChild(item);
  }

  treeStage.addEventListener('click', (e) => {
    if (!e.target.dataset.zone) return;
    const rect = treeStage.getBoundingClientRect();
    const percentX = ((e.clientX - rect.left) / rect.width) * 100;
    const percentY = ((e.clientY - rect.top) / rect.height) * 100;
    addOrnamentAt(percentX, percentY);
  });

  treeStar.addEventListener('click', (e) => {
    e.stopPropagation();
    treeStar.classList.toggle('lit');
  });

  toggleLightsBtn.addEventListener('click', () => {
    lightsOn = !lightsOn;
    treeStage.classList.toggle('lights-off', !lightsOn);
    toggleLightsBtn.textContent = lightsOn ? '💡 Luces: ON' : '💡 Luces: OFF';
  });

  autoDecorateBtn.addEventListener('click', () => {
    ornamentsLayer.innerHTML = '';
    const symbols = ['🔴', '🟡', '🔵', '🍬', '🔔', '❄️'];
    const presets = [
      [50, 26], [43, 36], [57, 37], [38, 49], [50, 50],
      [62, 49], [32, 65], [44, 66], [56, 66], [68, 65],
      [26, 79], [39, 80], [51, 80], [63, 80], [74, 79]
    ];
    presets.forEach(([x, y], i) => {
      addOrnamentAt(x, y, symbols[i % symbols.length]);
    });
  });

  clearTreeBtn.addEventListener('click', () => {
    ornamentsLayer.innerHTML = '';
  });

  /* =====================================================
     4. CAJA MUSICAL NAVIDEÑA (WEB AUDIO API SIN ARCHIVOS)
     ===================================================== */
  let audioCtx = null;
  let isPlaying = false;
  let noteTimer = null;

  const songSelect = document.getElementById('song-select');
  const playMelodyBtn = document.getElementById('play-melody');
  const stopMelodyBtn = document.getElementById('stop-melody');
  const musicToggleBtn = document.getElementById('music-toggle');
  const musicStatusLabel = document.getElementById('music-status');
  const volumeSlider = document.getElementById('volume-slider');

  const NOTES = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
    G4: 392.00, A4: 440.00, B4: 493.88, C5: 523.25,
    D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
  };

  const MELODIES = {
    jingle: [
      ['E4', 0.3], ['E4', 0.3], ['E4', 0.6],
      ['E4', 0.3], ['E4', 0.3], ['E4', 0.6],
      ['E4', 0.3], ['G4', 0.3], ['C4', 0.45], ['D4', 0.15], ['E4', 0.9],
      ['F4', 0.3], ['F4', 0.3], ['F4', 0.45], ['F4', 0.15],
      ['F4', 0.3], ['E4', 0.3], ['E4', 0.3], ['E4', 0.3],
      ['E4', 0.3], ['D4', 0.3], ['D4', 0.3], ['E4', 0.3], ['D4', 0.6], ['G4', 0.6]
    ],
    silent: [
      ['G4', 0.6], ['A4', 0.25], ['G4', 0.4], ['E4', 0.9],
      ['G4', 0.6], ['A4', 0.25], ['G4', 0.4], ['E4', 0.9],
      ['D5', 0.6], ['D5', 0.3], ['B4', 0.9],
      ['C5', 0.6], ['C5', 0.3], ['G4', 0.9]
    ],
    wish: [
      ['D4', 0.35], ['G4', 0.35], ['G4', 0.2], ['A4', 0.2], ['G4', 0.2], ['F4', 0.2],
      ['E4', 0.35], ['E4', 0.35], ['E4', 0.35],
      ['A4', 0.35], ['A4', 0.2], ['B4', 0.2], ['A4', 0.2], ['G4', 0.2],
      ['F4', 0.35], ['D4', 0.35], ['D4', 0.35],
      ['B4', 0.35], ['B4', 0.2], ['C5', 0.2], ['B4', 0.2], ['A4', 0.2],
      ['G4', 0.35], ['E4', 0.35], ['D4', 0.2], ['D4', 0.2],
      ['E4', 0.35], ['A4', 0.35], ['F4', 0.35], ['G4', 0.8]
    ]
  };

  function playBellTone(freq, duration) {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const vol = parseFloat(volumeSlider.value) * 0.4;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(vol, 0.001), now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.4);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + duration * 1.45);
  }

  function startMelody() {
    stopMelody();
    isPlaying = true;
    musicStatusLabel.textContent = 'Música: On';

    const sequence = MELODIES[songSelect.value];
    let index = 0;

    function nextNote() {
      if (!isPlaying) return;
      const [noteName, dur] = sequence[index];
      playBellTone(NOTES[noteName], dur);

      index = (index + 1) % sequence.length;
      noteTimer = setTimeout(nextNote, dur * 1000);
    }

    nextNote();
  }

  function stopMelody() {
    isPlaying = false;
    clearTimeout(noteTimer);
    musicStatusLabel.textContent = 'Música: Off';
  }

  playMelodyBtn.addEventListener('click', startMelody);
  stopMelodyBtn.addEventListener('click', stopMelody);
  musicToggleBtn.addEventListener('click', () => {
    isPlaying ? stopMelody() : startMelody();
  });

  /* =====================================================
     5. LISTA DE DESEOS CON LOCALSTORAGE
     ===================================================== */
  const wishForm = document.getElementById('wish-form');
  const wishInput = document.getElementById('wish-input');
  const wishListEl = document.getElementById('wish-list');
  const wishCounterEl = document.getElementById('wish-counter');
  const wishProgressEl = document.getElementById('wish-progress');

  const STORAGE_KEY = 'navidad_deseos_v1';
  let wishes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
    { id: 1, text: 'Compartir una cena especial en familia', done: false },
    { id: 2, text: 'Aprender algo nuevo este próximo año', done: false }
  ];

  function saveAndRenderWishes() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    wishListEl.innerHTML = '';

    const completed = wishes.filter((w) => w.done).length;
    wishCounterEl.textContent = `${completed}/${wishes.length}`;
    const percent = wishes.length ? (completed / wishes.length) * 100 : 0;
    wishProgressEl.style.width = `${percent}%`;

    wishes.forEach((wish) => {
      const li = document.createElement('li');
      li.className = `wish-item ${wish.done ? 'done' : ''}`;

      li.innerHTML = `
        <label class="wish-left">
          <input type="checkbox" ${wish.done ? 'checked' : ''} />
          <span>${escapeHTML(wish.text)}</span>
        </label>
        <button class="wish-delete" title="Eliminar">✕</button>
      `;

      li.querySelector('input').addEventListener('change', () => {
        wish.done = !wish.done;
        saveAndRenderWishes();
      });

      li.querySelector('.wish-delete').addEventListener('click', () => {
        wishes = wishes.filter((w) => w.id !== wish.id);
        saveAndRenderWishes();
      });

      wishListEl.appendChild(li);
    });
  }

  function escapeHTML(str) {
    return str.replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  wishForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = wishInput.value.trim();
    if (!text) return;

    wishes.unshift({ id: Date.now(), text, done: false });
    wishInput.value = '';
    saveAndRenderWishes();
  });

  saveAndRenderWishes();
});