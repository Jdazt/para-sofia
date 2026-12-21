const bgMusic = document.getElementById("bg-music");
const introOverlay = document.getElementById("intro-overlay");
const openBtn = document.getElementById("open-btn");
const posterWrapper = document.getElementById("poster-wrapper");
const musicToggle = document.getElementById("music-toggle");
const musicLabel = document.getElementById("music-label");
const sparklesLayer = document.getElementById("sparkles-layer");
const butterfliesLayer = document.getElementById("butterflies-layer");

let isPlaying = false;

/* ========================
   1. PARTÍCULAS DE LUZ
   ======================== */
function createSparkles(count = 26) {
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span");
    dot.className = "sparkle";
    const size = 4 + Math.random() * 8;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${Math.random() * 96}%`;
    dot.style.top = `${15 + Math.random() * 85}%`;
    dot.style.setProperty("--dur", `${7 + Math.random() * 7}s`);
    dot.style.setProperty("--delay", `${Math.random() * 6}s`);
    dot.style.setProperty("--drift", `${(Math.random() - 0.5) * 46}px`);
    sparklesLayer.appendChild(dot);
  }
}

/* ========================
   2. MARIPOSAS ANIMADAS
   ======================== */
const BUTTERFLY_CONFIGS = [
  { x: "10%", y: "14%", size: 36, dur: 17, delay: 0, flap: 0.36, colorA: "#ffb570", colorB: "#ffd98e", dx1: 60, dy1: -40, dx2: 20, dy2: -90, dx3: -30, dy3: -35 },
  { x: "78%", y: "26%", size: 28, dur: 20, delay: 2, flap: 0.32, colorA: "#f4978e", colorB: "#fbc4ab", dx1: -55, dy1: -50, dx2: -15, dy2: -100, dx3: 35, dy3: -45 },
  { x: "14%", y: "52%", size: 30, dur: 19, delay: 4, flap: 0.4, colorA: "#f9c784", colorB: "#ffe5b4", dx1: 50, dy1: -65, dx2: 85, dy2: -25, dx3: 25, dy3: 20 },
  { x: "80%", y: "68%", size: 34, dur: 22, delay: 1, flap: 0.38, colorA: "#f28482", colorB: "#f6bd60", dx1: -65, dy1: -45, dx2: -35, dy2: -95, dx3: 20, dy3: -30 },
  { x: "22%", y: "84%", size: 26, dur: 16, delay: 3, flap: 0.34, colorA: "#ffbe76", colorB: "#fff0b3", dx1: 45, dy1: -55, dx2: -10, dy2: -85, dx3: 30, dy3: -25 }
];

function createButterflySVG(colorA, colorB) {
  return `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g class="wing wing-left">
        <path d="M50 48 C34 16, 6 20, 12 46 C16 58, 34 56, 50 52 Z" fill="${colorA}" opacity="0.9"/>
        <path d="M50 52 C32 56, 18 74, 28 84 C38 92, 47 72, 50 56 Z" fill="${colorB}" opacity="0.88"/>
      </g>
      <g class="wing wing-right">
        <path d="M50 48 C66 16, 94 20, 88 46 C84 58, 66 56, 50 52 Z" fill="${colorA}" opacity="0.9"/>
        <path d="M50 52 C68 56, 82 74, 72 84 C62 92, 53 72, 50 56 Z" fill="${colorB}" opacity="0.88"/>
      </g>
      <ellipse cx="50" cy="54" rx="2.4" ry="12" fill="#5c3d2e" opacity="0.85"/>
    </svg>
  `;
}

function createButterflies() {
  BUTTERFLY_CONFIGS.forEach((cfg) => {
    const wrapper = document.createElement("div");
    wrapper.className = "butterfly-flight";
    wrapper.style.setProperty("--start-x", cfg.x);
    wrapper.style.setProperty("--start-y", cfg.y);
    wrapper.style.setProperty("--size", `${cfg.size}px`);
    wrapper.style.setProperty("--flight-dur", `${cfg.dur}s`);
    wrapper.style.setProperty("--flight-delay", `-${cfg.delay}s`);
    wrapper.style.setProperty("--flap-dur", `${cfg.flap}s`);
    wrapper.style.setProperty("--dx1", `${cfg.dx1}px`);
    wrapper.style.setProperty("--dy1", `${cfg.dy1}px`);
    wrapper.style.setProperty("--dx2", `${cfg.dx2}px`);
    wrapper.style.setProperty("--dy2", `${cfg.dy2}px`);
    wrapper.style.setProperty("--dx3", `${cfg.dx3}px`);
    wrapper.style.setProperty("--dy3", `${cfg.dy3}px`);

    const body = document.createElement("div");
    body.className = "butterfly-body";
    body.innerHTML = createButterflySVG(cfg.colorA, cfg.colorB);

    wrapper.appendChild(body);
    butterfliesLayer.appendChild(wrapper);
  });
}

/* ========================
   3. MÚSICA CON FADE-IN
   ======================== */
function fadeInAudio(audioEl, targetVolume = 0.72, durationMs = 1800) {
  audioEl.volume = 0;
  const steps = 24;
  const stepTime = durationMs / steps;
  const increment = targetVolume / steps;

  const timer = setInterval(() => {
    if (audioEl.volume + increment >= targetVolume) {
      audioEl.volume = targetVolume;
      clearInterval(timer);
    } else {
      audioEl.volume += increment;
    }
  }, stepTime);
}

function updateMusicUI(playing) {
  isPlaying = playing;
  musicToggle.classList.toggle("is-paused", !playing);
  musicLabel.textContent = playing ? "Sonando" : "Pausada";
}

async function startExperience() {
  document.body.classList.remove("is-locked");
  introOverlay.classList.add("is-hidden");
  posterWrapper.classList.add("is-visible");
  posterWrapper.setAttribute("aria-hidden", "false");
  musicToggle.classList.remove("hidden");

  try {
    await bgMusic.play();
    fadeInAudio(bgMusic);
    updateMusicUI(true);
  } catch {
    // Si el navegador bloquea la reproducción por alguna razón, queda listo en el botón
    updateMusicUI(false);
  }

  observeReveals();
}

openBtn.addEventListener("click", startExperience);

musicToggle.addEventListener("click", async () => {
  if (isPlaying) {
    bgMusic.pause();
    updateMusicUI(false);
  } else {
    try {
      await bgMusic.play();
      if (bgMusic.volume < 0.2) bgMusic.volume = 0.72;
      updateMusicUI(true);
    } catch {
      updateMusicUI(false);
    }
  }
});

/* ========================
   4. APARICIÓN SUAVE AL LEER
   ======================== */
function observeReveals() {
  const items = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-shown");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((el, idx) => {
    el.style.transitionDelay = `${Math.min(idx * 0.08, 0.35)}s`;
    observer.observe(el);
  });
}

/* ========================
   5. DESTELLOS AL TOCAR
   ======================== */
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button")) return;

  for (let i = 0; i < 6; i++) {
    const burst = document.createElement("span");
    burst.className = "touch-burst";
    burst.style.left = `${e.clientX}px`;
    burst.style.top = `${e.clientY}px`;
    const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
    const dist = 22 + Math.random() * 26;
    burst.style.setProperty("--bx", `${Math.cos(angle) * dist}px`);
    burst.style.setProperty("--by", `${Math.sin(angle) * dist}px`);
    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 900);
  }
});

/* Inicializar animaciones */
createSparkles();
createButterflies();
