// =============================================
//  SUNRISE ACADEMY – GLOBAL JS UTILITIES v2
//  + Dynamic Settings (name, colors)
// =============================================

/* ── Color Utilities ──────────────────────── */
function hexToRgb(hex) {
  const h = hex.replace('#','');
  return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) };
}
function shiftHex(hex, amt) {
  const c = v => Math.min(255, Math.max(0, v + amt)).toString(16).padStart(2,'0');
  const {r,g,b} = hexToRgb(hex);
  return '#' + c(r) + c(g) + c(b);
}
function hexWithAlpha(hex, a) {
  const {r,g,b} = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/* ── Apply Settings (colors + school name) ── */
function applySettings() {
  const s = DB.getSettings();
  if (!s) return;

  // ── Colors ──────────────────────────────────
  const primary = s.primaryColor || '#0D1B3E';
  const accent  = s.accentColor  || '#F5A623';

  const root = document.documentElement;
  root.style.setProperty('--primary',        primary);
  root.style.setProperty('--primary-light',  shiftHex(primary, 28));
  root.style.setProperty('--primary-dark',   shiftHex(primary, -30));
  root.style.setProperty('--accent',         accent);
  root.style.setProperty('--accent-light',   shiftHex(accent, 28));
  root.style.setProperty('--accent-dark',    shiftHex(accent, -28));
  root.style.setProperty('--shadow-accent',  `0 8px 32px ${hexWithAlpha(accent, 0.32)}`);
  root.style.setProperty('--shadow-primary', `0 8px 32px ${hexWithAlpha(primary, 0.32)}`);

  // ── School Name & Info ───────────────────────
  const setText = (sel, val) => document.querySelectorAll(sel).forEach(el => el && (el.textContent = val));
  setText('.nav-logo-name',      s.schoolName);
  setText('.footer-school-name', s.schoolName);
  setText('.footer-tagline',     s.tagline);
  setText('.footer-since',       s.since);
  setText('.footer-address',     s.address);
  setText('.footer-phone',       s.phone);
  setText('.footer-email',       s.email);

  // Dynamic page title (replace school name if present)
  const titleEl = document.querySelector('title');
  if (titleEl && titleEl.textContent.includes('Sunrise Academy')) {
    titleEl.textContent = titleEl.textContent.replace('Sunrise Academy', s.schoolName);
  }
}

/* ── Navigation ───────────────────────────── */
function initNavbar() {
  const navbar    = document.querySelector('.navbar');
  const hamburger = document.querySelector('.nav-hamburger') || document.getElementById('hamburger');
  const navLinks  = document.querySelector('.nav-links');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 60) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('active');
  });
}

/* ── Ticker ───────────────────────────────── */
function initTicker() {
  const wrap = document.querySelector('.notice-ticker');
  if (!wrap) return;

  const notices = DB.getNotices().slice(0, 8);
  if (!notices.length) { wrap.style.display = 'none'; return; }

  const text = wrap.querySelector('.ticker-text');
  if (!text) return;

  const items = notices.map(n =>
    `<span class="ticker-item">${n.priority === 'urgent' ? '🔴 ' : ''}${n.title}</span>`
  ).join('<span class="ticker-sep"> ● </span>');

  text.innerHTML = items + '<span class="ticker-sep"> ● </span>' + items;
}

/* ── Scroll Animations ────────────────────── */
function initScrollAnimate() {
  const els = document.querySelectorAll('.animate-on-scroll');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => io.observe(el));
}

/* ── Counter Animation ────────────────────── */
function animateCounter(el, target, duration = 2000) {
  const startTime = performance.now();
  const isFloat   = target % 1 !== 0;
  const step = (ts) => {
    const progress = Math.min((ts - startTime) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    const value    = target * eased;
    el.textContent = isFloat ? value.toFixed(1) : Math.floor(value).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = isFloat ? target.toFixed(1) : target.toLocaleString();
  };
  requestAnimationFrame(step);
}

function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { animateCounter(e.target, parseFloat(e.target.dataset.count)); io.unobserve(e.target); } });
  }, { threshold: 0.5 });
  counters.forEach(c => io.observe(c));
}

/* ── Toast ────────────────────────────────── */
function showToast(message, type = 'success') {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', info: 'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i><span>${message}</span>`;
  wrap.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 3500);
}

/* ── Confirm Dialog ───────────────────────── */
function showConfirm(message, onConfirm) {
  let modal = document.querySelector('.confirm-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'confirm-modal';
    modal.innerHTML = `
      <div class="confirm-box">
        <div class="confirm-icon"><i class="fas fa-trash-alt"></i></div>
        <h3>Confirm Action</h3>
        <p class="confirm-msg"></p>
        <div class="confirm-actions">
          <button class="admin-btn admin-btn-sm" id="confirmCancel">Cancel</button>
          <button class="admin-btn admin-btn-danger admin-btn-sm" id="confirmOk">Confirm</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
  }
  modal.querySelector('.confirm-msg').textContent = message;
  modal.classList.add('active');
  const close = () => modal.classList.remove('active');
  modal.querySelector('#confirmCancel').onclick = close;
  modal.querySelector('#confirmOk').onclick = () => { close(); onConfirm(); };
  modal.onclick = e => { if (e.target === modal) close(); };
}

/* ── Format Date ──────────────────────────── */
function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/* ── Init ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  applySettings();   // ← Apply colors + school name FIRST
  initNavbar();
  initTicker();
  initScrollAnimate();
  initCounters();
});
