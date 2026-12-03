/* ═══════════════════════════════════════════
   PORTFOLIO JS — Sosa Sebastian
═══════════════════════════════════════════ */

// ── ENLACES INTERNOS CUANDO SE ABRE COMO ARCHIVO ──
// Si abrís index.html con doble clic (file://), las páginas .php
// se muestran como código porque el navegador no ejecuta PHP.
// Las enviamos por Apache para que se abran y funcionen bien.
if (location.protocol === 'file:') {
  document.querySelectorAll('a[href]').forEach((enlace) => {
    const href = enlace.getAttribute('href');
    if (href && !/^(https?:|mailto:|tel:|#|\/)/i.test(href)) {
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
