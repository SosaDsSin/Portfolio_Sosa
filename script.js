/* ═══════════════════════════════════════════
   PORTFOLIO JS — Sosa Sebastian
═══════════════════════════════════════════ */

// ── ENLACES INTERNOS CUANDO SE ABRE COMO ARCHIVO ──
// Si abrís index.html con doble clic (file://), las páginas .php
// se muestran como código porque el navegador no ejecuta PHP.
// Solo esas las enviamos por Apache; los archivos (PDF, videos, etc.)
// se abren directo desde la carpeta local.
if (location.protocol === 'file:') {
  document.querySelectorAll('a[href]').forEach((enlace) => {
    const href = enlace.getAttribute('href');
    if (href && !/^(https?:|mailto:|tel:|#|\/)/i.test(href) && /\.(php|html?)(\?|#|$)/i.test(href)) {
      enlace.href = 'http://localhost/portfolio/' + href.replace(/^\.\//, '');
    }
  });
}

// ── SLIDER DE PROYECTOS ──────────────────────
let sliderActual = 0;
const track = document.getElementById('sliderTrack');
const dotsContainer = document.getElementById('sliderDots');
let dots = [];

function obtenerMetricas() {
  if (!track) return { cardWidth: 0, gap: 0, visible: 1, viewportWidth: 0, totalWidth: 0 };
  const cards = track.querySelectorAll('.proyecto-item');
  if (!cards.length) return { cardWidth: 0, gap: 0, visible: 1, viewportWidth: 0, totalWidth: 0 };
  const gap = parseFloat(getComputedStyle(track).gap) || 0;
  const cardWidth = cards[0].getBoundingClientRect().width;
  const viewportWidth = track.parentElement.clientWidth;
  const totalWidth = cards.length * cardWidth + gap * (cards.length - 1);
  const visible = Math.max(1, Math.floor((viewportWidth + gap) / (cardWidth + gap)));
  return { cardWidth, gap, visible, viewportWidth, totalWidth };
}

function totalPaginado() {
  if (!track) return 1;
  const { cardWidth, gap, viewportWidth, totalWidth } = obtenerMetricas();
  if (!cardWidth) return 1;
  const step = cardWidth + gap;
  const pageCount = Math.ceil(Math.max(0, totalWidth - viewportWidth) / step) + 1;
  return Math.max(1, pageCount);
}

function actualizarDots() {
  dots.forEach((d, i) => d.classList.toggle('activo', i === sliderActual));
}

function crearDots() {
  if (!dotsContainer || !track) return;
  const pageCount = totalPaginado();
  dotsContainer.innerHTML = '';
  dots = [];

  for (let i = 0; i < pageCount; i++) {
    const dot = document.createElement('span');
    dot.className = 'dot';
    if (i === 0) dot.classList.add('activo');
    dot.addEventListener('click', () => irASlide(i));
    dotsContainer.appendChild(dot);
    dots.push(dot);
  }
}

function irASlide(indice) {
  if (!track) return;
  const cards = track.querySelectorAll('.proyecto-item');
  if (!cards.length) return;
  const { cardWidth, gap, viewportWidth, totalWidth } = obtenerMetricas();
  const pageCount = totalPaginado();
  sliderActual = Math.min(Math.max(indice, 0), pageCount - 1);
  const maxTranslate = Math.max(0, totalWidth - viewportWidth);
  const target = Math.min(sliderActual * (cardWidth + gap), maxTranslate);
  track.style.transform = `translateX(-${target}px)`;
  actualizarDots();
}

function moverSlider(dir) {
  irASlide(sliderActual + dir);
}

// Actualizar al redimensionar
window.addEventListener('resize', () => {
  if (!track) return;
  const pageCount = totalPaginado();
  sliderActual = Math.min(sliderActual, pageCount - 1);
  crearDots();
  irASlide(sliderActual);
});

crearDots();

// Touch/swipe en el slider
let touchStartX = 0;
if (track) {
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) moverSlider(diff > 0 ? 1 : -1);
  });
}

// ── SCROLL REVEAL ────────────────────────────
const observerReveal = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observerReveal.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

document.querySelectorAll('.col-card, .proyecto-item, .habilidad-item, .cv-card, .contacto-card')
        .forEach(el => {
          el.classList.add('reveal');
          observerReveal.observe(el);
        });

// ── ANIMACIÓN DE BARRAS DE HABILIDADES ──────
const observerBarras = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelector('.barra-fill')?.classList.add('animada');
      observerBarras.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.habilidad-item').forEach(el => observerBarras.observe(el));

// ── TÍTULOS DE SECCIÓN: ANIMACIÓN DEL SUBRAYADO ──
const observerTitulos = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observerTitulos.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.seccion-titulo').forEach(el => observerTitulos.observe(el));

// ── EFECTO DE DELAY ESCALONADO EN CARDS ─────
document.querySelectorAll('.tres-columnas .col-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.12}s`;
});

document.querySelectorAll('.contacto-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.08}s`;
});

// ── ACTIVE NAV EN SCROLL ─────────────────────
const secciones = document.querySelectorAll('section[id], footer[id], header[id]');
const navPills  = document.querySelectorAll('.nav-pill');

const observerNav = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navPills.forEach(p => {
        p.style.background = p.getAttribute('href') === `#${id}`
          ? 'rgba(255,255,255,0.4)'
          : 'rgba(255,255,255,0.15)';
      });
    }
  });
}, { threshold: 0.45 });

secciones.forEach(s => observerNav.observe(s));

// ── LINK DEL VIDEO ─────────────────────────────────────────────
// Pegá acá el link y listo. Ejemplos:
//   'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
//   'https://youtu.be/dQw4w9WgXcQ'
//   'https://vimeo.com/123456789'
//   'https://ejemplo.com/video.mp4'   o   'Videos/proyecto.mp4'
// También podés ponerlo en el botón con data-video="https://..."
const URL_VIDEO = 'Videos/proyecto.mp4';

const modalVideo     = document.getElementById('modalVideo');
const videoProyecto  = document.getElementById('videoProyecto');
const videoEmbed     = document.getElementById('videoEmbed');
const avisoVideo     = document.getElementById('avisoVideo');
const btnCerrarVideo = document.querySelector('.modal-video-cerrar');

// Convierte links de YouTube / Vimeo en reproductores embebidos
function embedDe(url) {
  const yt = url.match(/(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/i);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0`;
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1`;
  return null;
}

function prepararVideo(url) {
  const embed    = embedDe(url);
  const sinVideo = !url;

  if (videoEmbed) videoEmbed.innerHTML = '';

  if (avisoVideo) {
    avisoVideo.innerHTML = sinVideo
      ? 'Pegá el link en <strong>script.js</strong> (URL_VIDEO) o en el botón con <strong>data-video="..."</strong>.'
      : '';
    avisoVideo.hidden = !sinVideo;
  }

  if (videoProyecto) videoProyecto.hidden = sinVideo || !!embed;
  if (videoEmbed) videoEmbed.hidden = sinVideo || !embed;

  if (sinVideo) return;

  if (embed) {
    videoEmbed.innerHTML = `<iframe src="${embed}" title="Video del proyecto" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  } else {
    videoProyecto.src = url;
  }
}

document.querySelectorAll('.btn-video').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!modalVideo) return;
    prepararVideo((btn.dataset.video || URL_VIDEO || '').trim());
    modalVideo.showModal();
    if (videoProyecto && !videoProyecto.hidden) videoProyecto.play().catch(() => {});
  });
});

function cerrarVideo() {
  modalVideo?.close();
}

btnCerrarVideo?.addEventListener('click', cerrarVideo);

// Cerrar al hacer clic fuera del reproductor (en el fondo oscuro)
modalVideo?.addEventListener('click', (e) => {
  if (e.target === modalVideo) cerrarVideo();
});

// Cerrar con Escape incluso si el foco quedó fuera del modal
modalVideo?.addEventListener('cancel', (e) => {
  e.preventDefault();
  cerrarVideo();
});

// Al cerrar detenemos el video y limpiamos el reproductor
modalVideo?.addEventListener('close', () => {
  if (videoProyecto) {
    videoProyecto.pause();
    videoProyecto.removeAttribute('src');
    videoProyecto.load();
  }
  if (videoEmbed) videoEmbed.innerHTML = '';
});

videoProyecto?.addEventListener('error', () => {
  if (!avisoVideo) return;
  avisoVideo.textContent = 'No se pudo cargar el video. Revisá el link configurado.';
  avisoVideo.hidden = false;
});
