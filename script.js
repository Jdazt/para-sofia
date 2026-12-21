const bgMusic = document.getElementById("bg-music");
const introOverlay = document.getElementById("intro-overlay");
const introStars = document.getElementById("intro-stars");
const openBtn = document.getElementById("open-btn");
const posterWrapper = document.getElementById("poster-wrapper");
const musicToggle = document.getElementById("music-toggle");
const musicLabel = document.getElementById("music-label");
const starsLayer = document.getElementById("stars-layer");
const cometsLayer = document.getElementById("comets-layer");
const stardustLayer = document.getElementById("stardust-layer");

let isPlaying = false;

/* ========================
   1. CIELO ESTRELLADO (INTRO Y PÓSTER)
   ======================== */
function populateStars(container, count) {
  for (let i = 0; i < count; i++) {
    const isCross = Math.random() < 0.16;
    const star = document.createElement("span");

    if (isCross) {
      star.className = "star is-cross";
      star.textContent = Math.random() < 0.5 ? "✦" : "✧";
      star.style.setProperty("--cross-size", `${8 + Math.random() * 8}px`);
    } else {
      const size = 1.5 + Math.random() * 2.8;
      star.className = `star${Math.random() < 0.25 ? " is-gold" : ""}`;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
    }

    star.style.left = `${Math.random() * 98}%`;
    star.style.top = `${Math.random() * 98}%`;
    star.style.setProperty("--twinkle-dur", `${2.8 + Math.random() * 4.5}s`);
    star.style.setProperty("--twinkle-delay", `${Math.random() * 5}s`);
    container.appendChild(star);
  }
}

/* ========================
   2. COMETAS CRUZANDO EL ESPACIO
   ======================== */
const COMET_CONFIGS = [
  { x: "108%", y: "8%", dur: "6.8s", delay: "0.8s" },
  { x: "112%", y: "34%", dur: "8.5s", delay: "3.4s" },
  { x: "105%", y: "62%", dur: "7.6s", delay: "5.7s" },
  { x: "115%", y: "82%", dur: "9.2s", delay: "2.1s" }
];

function createComets() {
  COMET_CONFIGS.forEach((cfg) => {
    const comet = document.createElement("span");
    comet.className = "comet";
    comet.style.setProperty("--comet-x", cfg.x);
    comet.style.setProperty("--comet-y", cfg.y);
    comet.style.setProperty("--comet-dur", cfg.dur);
    comet.style.setProperty("--comet-delay", cfg.delay);
    cometsLayer.appendChild(comet);
  });
}

/* ========================
   3. POLVO ESTELAR FLOTANTE
   ======================== */
function createStardust(count = 24) {
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span");
    dot.className = "stardust";
    const size = 3 + Math.random() * 6;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${Math.random() * 96}%`;
    dot.style.top = `${10 + Math.random() * 88}%`;
    dot.style.setProperty("--dur", `${8 + Math.random() * 7}s`);
    dot.style.setProperty("--delay", `${Math.random() * 6}s`);
    dot.style.setProperty("--drift", `${(Math.random() - 0.5) * 40}px`);
    stardustLayer.appendChild(dot);
  }
}

/* ========================
   4. MÚSICA CON FADE-IN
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
   5. APARICIÓN SUAVE AL LEER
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
   6. DESTELLOS AL TOCAR
   ======================== */
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button")) return;

  for (let i = 0; i < 7; i++) {
    const burst = document.createElement("span");
    burst.className = "touch-burst";
    burst.style.left = `${e.clientX}px`;
    burst.style.top = `${e.clientY}px`;
    const angle = (Math.PI * 2 * i) / 7 + Math.random() * 0.4;
    const dist = 22 + Math.random() * 28;
    burst.style.setProperty("--bx", `${Math.cos(angle) * dist}px`);
    burst.style.setProperty("--by", `${Math.sin(angle) * dist}px`);
    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 900);
  }
});

/* Inicializar cielo nocturno */
populateStars(introStars, 55);
populateStars(starsLayer, 120);
createComets();
createStardust();
