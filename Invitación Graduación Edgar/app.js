// ===== Contador (con mensaje y negativo + "Fue hace") =====
const eventStart = new Date("2026-04-04T19:00:00-06:00"); // 7:00 pm
const eventEnd   = new Date("2026-04-05T02:00:00-06:00"); // 2:00 am

const $d = document.getElementById("d");
const $h = document.getElementById("h");
const $m = document.getElementById("m");
const $s = document.getElementById("s");

// Estos IDs los agregaste en el HTML
const $countLabel = document.getElementById("countLabel");     // "Faltan" / "Fue hace"
const $countMessage = document.getElementById("countMessage"); // "🎉YA ES LA HORA🎉"

function pad(n){ return String(n).padStart(2,"0"); }

function setCountdownFromMs(ms, negative=false){
  const totalSeconds = Math.floor(Math.abs(ms) / 1000);

  const days = Math.floor(totalSeconds / (3600*24));
  const hours = Math.floor((totalSeconds % (3600*24)) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  // signo solo en días (se ve más limpio)
  $d.textContent = (negative ? "-" : "") + pad(days);
  $h.textContent = pad(hours);
  $m.textContent = pad(mins);
  $s.textContent = pad(secs);
}

function tick(){
  const now = new Date();

  // 1) Antes del evento: regresivo normal
  if(now < eventStart){
    if($countLabel){
      $countLabel.style.display = "";
      $countLabel.textContent = "Faltan";
    }
    if($countMessage) $countMessage.style.display = "none";

    setCountdownFromMs(eventStart - now, false);
    return;
  }

  // 2) Durante el evento (7pm -> 2am): mensaje + ceros
  if(now >= eventStart && now < eventEnd){
    if($countLabel) $countLabel.style.display = "none";
    if($countMessage) $countMessage.style.display = "";

    $d.textContent="00";
    $h.textContent="00";
    $m.textContent="00";
    $s.textContent="00";
    return;
  }

  // 3) Después del evento: contador negativo (tiempo transcurrido desde el inicio)
  if($countLabel){
    $countLabel.style.display = "";
    $countLabel.textContent = "Fue hace";
  }
  if($countMessage) $countMessage.style.display = "none";

  setCountdownFromMs(now - eventStart, true);
}

tick();
setInterval(tick, 1000);


// ===== Parallax + Fade HERO =====
const hero = document.getElementById("hero");
const heroMedia = document.getElementById("heroMedia");
const heroContent = document.getElementById("heroContent");
const heroOverlay = document.getElementById("heroOverlay");

// ===== Parallax Fondo (scroll) =====
const bgFx = document.querySelector(".bg-fx");

let tickingScroll = false;
function clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

function updateEffects(){
  const y = window.scrollY || 0;
  const heroH = hero?.offsetHeight || 1;
  const p = clamp(y / heroH, 0, 1);

  // HERO: parallax + fade
  const move = -(p * 140);
  if(heroMedia) heroMedia.style.transform = `translate3d(0, ${move}px, 0)`;

  if(heroContent){
    heroContent.style.opacity = String(1 - p * 1.05);
    heroContent.style.transform = `translate3d(0, ${p * 18}px, 0)`;
  }

  if(heroOverlay){
    heroOverlay.style.opacity = String(1 - p * 0.15);
  }

  // Fondo: parallax MUY sutil para que se sienta premium
  if(bgFx){
    const x = Math.sin(y / 900) * 18;     // horizontal suave
    const yMove = (y * 0.02) % 60;        // vertical muy leve (0-60px)
    const scale = 1.02 + (Math.sin(y / 1200) * 0.008);

    bgFx.style.transform = `translate3d(${x}px, ${-yMove}px, 0) scale(${scale})`;
  }
}

function onScroll(){
  if(tickingScroll) return;
  tickingScroll = true;
  requestAnimationFrame(() => {
    updateEffects();
    tickingScroll = false;
  });
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
updateEffects();


// ===== Música (más consistente iPhone/Android) =====
const gate = document.getElementById("musicGate");
const btn = document.getElementById("btnStartMusic");
const music = document.getElementById("bgMusic");
let started = false;

async function tryPlay(){
  if(started) return;
  started = true;

  try{
    music.load();

    // warm-up: inicia en mute y luego activa sonido
    music.muted = true;
    await music.play();

    music.muted = false;
    gate.style.display = "none";
  }catch(e){
    started = false;
    const sub = gate.querySelector(".music-sub");
    if(sub) sub.textContent = "Si no sonó, toca de nuevo para activar música";
    console.log("No se pudo reproducir:", e);
  }
}

// Solo click (evita doble ejecución en móviles)
btn.addEventListener("click", tryPlay);

// Si tocan fuera del botón en el overlay, también intenta
gate.addEventListener("click", (ev) => {
  if(ev.target === gate) tryPlay();
});
