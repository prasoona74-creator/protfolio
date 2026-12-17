'use strict';
/* Portfolio scripts. Each feature is a small init function. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ===== Loading screen ===== */
function initLoader() {
  const hide = () => $('#loader').classList.add('done');
  addEventListener('load', hide);
  setTimeout(hide, 1500); // never block on a slow font or image
}

/* ===== Toast and placeholder links ===== */
function initPlaceholders() {
  let timer;
  const toast = $('#toast');
  $$('[data-placeholder]').forEach(a => a.addEventListener('click', e => {
    if (a.getAttribute('href') !== '#') return; // a real URL has been added
    e.preventDefault();
    toast.textContent = `The ${a.dataset.placeholder} link has not been added yet.`;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 2600);
  }));
}

/* ===== Mobile menu ===== */
function initMenu() {
  const btn = $('#menu-btn'), menu = $('#menu');
  const set = open => {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  menu.addEventListener('click', e => e.target.closest('a') && set(false));
  addEventListener('keydown', e => e.key === 'Escape' && set(false));
}

/* ===== Scroll progress, back to top, scroll spy ===== */
function initScroll() {
  const links = $$('#menu a');
  const sections = links.map(a => $(a.hash));
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
    $('#to-top').classList.toggle('show', scrollY > 500);
    let current = -1;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= innerHeight * 0.35) current = i; });
    if (max - scrollY < 4) current = sections.length - 1;
    links.forEach((a, i) => {
      a.classList.toggle('active', i === current);
      if (i === current) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

/* ===== Typing effect ===== */
function initTyping() {
  if (reduceMotion) return;
  const el = $('#typed');
  const words = ['Power BI', 'Excel', 'SQL', 'Tableau'];
  let word = 0, length = words[0].length, deleting = true;
  const tick = () => {
    length += deleting ? -1 : 1;
    el.textContent = words[word].slice(0, length);
    let wait = deleting ? 50 : 100;
    if (!deleting && length === words[word].length) { deleting = true; wait = 1600; }
    else if (deleting && length === 0) { deleting = false; word = (word + 1) % words.length; wait = 300; }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 1800);
}

/* ===== Skill levels: set data-level="0-100" in index.html ===== */
function initSkills() {
  $$('.skill').forEach(skill => {
    skill.tabIndex = 0;
    const level = Number.parseInt(skill.dataset.level, 10);
    if (!(level >= 0 && level <= 100)) return;
    $('.skill-value', skill).textContent = `${level}%`;
    $('.bar', skill).setAttribute('aria-label', `${$('.skill-name', skill).textContent}: ${level}%`);
  });
}

/* ===== Counters ===== */
function countUp(el) {
  const end = Number(el.dataset.count), decimals = Number(el.dataset.decimals || 0);
  const start = performance.now();
  const step = now => {
    const t = Math.min((now - start) / 1400, 1);
    el.textContent = (end * (1 - (1 - t) ** 3)).toFixed(decimals) + (el.dataset.suffix || '');
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ===== Scroll reveal, skill bars, counters ===== */
function initReveal() {
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  const observe = (items, onShow, threshold) => {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      onShow(e.target);
      io.unobserve(e.target);
    }), { threshold });
    items.forEach(i => io.observe(i));
  };
  observe($$('.reveal'), el => {
    el.classList.add('visible');
    $$('.skill', el).forEach(s => {
      const level = Number.parseInt(s.dataset.level, 10);
      if (level >= 0) $('.bar span', s).style.transform = `scaleX(${Math.min(level, 100) / 100})`;
    });
  }, 0.1);
  if (!reduceMotion) observe($$('[data-count]'), countUp, 0.6);
}

/* ===== Project filter ===== */
function initFilter() {
  const buttons = $$('[data-filter]');
  buttons.forEach(btn => btn.addEventListener('click', () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b === btn));
    $$('.project').forEach(p => {
      p.hidden = btn.dataset.filter !== 'all' && !p.dataset.tags.split(' ').includes(btn.dataset.filter);
      if (!p.hidden) p.classList.add('visible');
    });
  }));
}

/* ===== Custom cursor, mouse glow, card hover glow ===== */
function initPointer() {
  if (!finePointer || reduceMotion) return;
  const cursor = $('#cursor'), glow = $('#glow');
  addEventListener('pointermove', e => {
    document.body.classList.add('has-pointer');
    cursor.style.transform = glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    cursor.classList.toggle('is-active', !!e.target.closest('a, button, input, textarea, .skill'));
    const card = e.target.closest('.card');
    if (card) {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', `${e.clientX - r.left}px`);
      card.style.setProperty('--y', `${e.clientY - r.top}px`);
    }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => document.body.classList.remove('has-pointer'));
}

/* ===== Particle background: drifting data points joined when close ===== */
function initParticles() {
  const canvas = $('#particles'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  let w, h, dots = [];
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(56,189,248,.6)';
    dots.forEach((d, i) => {
      d.x = (d.x + d.vx + w) % w;
      d.y = (d.y + d.vy + h) % h;
      ctx.fillRect(d.x, d.y, 2, 2);
      for (let j = i + 1; j < dots.length; j++) {
        const dist = Math.hypot(d.x - dots[j].x, d.y - dots[j].y);
        if (dist > 120) continue;
        ctx.strokeStyle = `rgba(99,102,241,${0.35 * (1 - dist / 120)})`;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(dots[j].x, dots[j].y); ctx.stroke();
      }
    });
  };
  const resize = () => {
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(Math.round(w / 18), 80) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3
    }));
    draw();
  };
  const loop = () => { draw(); requestAnimationFrame(loop); };
  addEventListener('resize', resize);
  resize();
  if (!reduceMotion) loop();
}

/* ===== Contact form validation (opens the visitor's email app) ===== */
function initForm() {
  const form = $('#contact-form');
  const messageFor = input => {
    const value = input.value.trim();
    if (!value) return 'This field is required.';
    if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Enter an email like name@example.com.';
    return '';
  };
  const check = input => {
    const msg = messageFor(input);
    input.setAttribute('aria-invalid', !!msg);
    $(`#${input.getAttribute('aria-describedby')}`).textContent = msg;
    return !msg;
  };
  const fields = $$('input, textarea', form);
  fields.forEach(f => f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && check(f)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const invalid = fields.filter(f => !check(f));
    if (invalid.length) { invalid[0].focus(); return; }
    const [name, email, message] = fields.map(f => f.value.trim());
    location.href = 'mailto:prasooonaprasoona74@gmail.com'
      + `?subject=${encodeURIComponent(`Portfolio message from ${name}`)}`
      + `&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`;
    $('#form-status').textContent = 'Press send in your email app to deliver the message.';
  });
}

/* ===== Start ===== */
[initLoader, initPlaceholders, initMenu, initScroll, initTyping, initSkills,
  initReveal, initFilter, initPointer, initParticles, initForm].forEach(init => init());
$('#year').textContent = new Date().getFullYear();
