// Smooth micro-interactions, scroll reveals, progress bars, nav highlighting,
// typewriter intro, ripple effect, and form handling.

// Utilities
const qs = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

// Typewriter effect for hero tagline
(function typewriter() {
  const el = qs('#typewriter');
  const phrases = [
    'Building clean, responsive, and intelligent web experiences with modern frontend technologies.'
  ];
  let i = 0, j = 0, deleting = false;

  function tick() {
    const full = phrases[i];
    if (!deleting) {
      el.textContent = full.slice(0, j++);
      if (j > full.length + 12) deleting = true; // pause
    } else {
      el.textContent = full.slice(0, j--);
      if (j === 0) { deleting = false; i = (i + 1) % phrases.length; }
    }
    const speed = deleting ? 40 : 60;
    setTimeout(tick, speed);
  }
  tick();
})();

// Ripple effect on buttons
qsa('[data-ripple]').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  });
});

// IntersectionObserver for reveal animations
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
qsa('.reveal').forEach(el => revealObserver.observe(el));

// Animate skill progress bars when revealed
const bars = qsa('.skill-bar');
bars.forEach(bar => {
  const fill = qs('.fill', bar);
  const level = Number(bar.dataset.level || 0);
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        requestAnimationFrame(() => { fill.style.width = `${level}%`; });
        obs.unobserve(bar);
      }
    });
  }, { threshold: 0.4 });
  obs.observe(bar);
});

// Smooth navigation active state based on current section
const sections = qsa('section');
const navLinks = qsa('.nav-link');
const sectionMap = new Map(sections.map(s => [s.id, s]));

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const id = entry.target.id;
    const link = navLinks.find(a => a.getAttribute('href') === `#${id}`);
    if (!link) return;
    if (entry.isIntersecting && entry.intersectionRatio > 0.35) {
      navLinks.forEach(a => a.classList.remove('active'));
      link.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -50% 0px', threshold: [0.25, 0.55] });
sections.forEach(s => navObserver.observe(s));

// Handle nav clicks for smooth scroll (native CSS handles behavior; this keeps highlight snappy)
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    navLinks.forEach(a => a.classList.remove('active'));
    link.classList.add('active');
  });
});

// Footer year
qs('#year').textContent = new Date().getFullYear();

// Contact form handler (ready for EmailJS wiring)
const form = qs('#contactForm');
const statusEl = qs('.form-status');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  // Add EmailJS-friendly fields
  data.to_email = 'chaparapuashokreddy581@gmail.com';
  data.from_name = data.name || '';
  data.reply_to = data.email || '';

  const SERVICE_ID = 'service_gbq4597';
  const TEMPLATE_ID = 'template_q8nuwzk';
  const PUBLIC_KEY = 'H7uvEyYP-Qq8Mfp8H';

  try {
    if (window.emailjs) {
      emailjs.init(PUBLIC_KEY);
      showStatus('Sending...');
      emailjs.send(SERVICE_ID, TEMPLATE_ID, data)
        .then(() => {
          showStatus('Message sent successfully!');
          form.reset();
        })
        .catch(() => {
          showStatus('Failed to send. Please try again.');
        });
    } else {
      showStatus('Email service unavailable. Please try again later.');
    }
  } catch (err) {
    showStatus('Unexpected error. Please try again.');
  }
});

function showStatus(msg) {
  statusEl.textContent = msg;
  statusEl.hidden = false;
  setTimeout(() => { statusEl.hidden = true; }, 3000);
}