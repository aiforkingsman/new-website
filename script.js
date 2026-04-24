/**
 * NEXUS 2025 — Smart Event Hub
 * script.js — All interactivity in one clean file
 * ================================================
 * Sections:
 *  1.  Loader
 *  2.  Three.js Hero 3D Animation
 *  3.  Navbar scroll + hamburger
 *  4.  Scroll reveal (IntersectionObserver)
 *  5.  Card 3D tilt effect
 *  6.  Schedule tabs + expand/collapse
 *  7.  Registration form validation
 *  8.  Leaderboard data + filters
 *  9.  Announcements ticker + cards
 * 10.  Animated stat counters
 * 11.  Back-to-top button
 * 12.  Sound effect on CTA click
 * 13.  Smooth nav link closing (mobile)
 */

/* ══════════════════════════════════════════════
   1. LOADER
══════════════════════════════════════════════ */
window.addEventListener('load', () => {
  // Give loader a min 2.2s for dramatic effect, then hide
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    // Trigger hero reveal animations
    triggerHeroReveal();
  }, 2400);
});

function triggerHeroReveal() {
  document.querySelectorAll('.hero-content .reveal-up').forEach(el => {
    el.classList.add('visible');
  });
}

/* ══════════════════════════════════════════════
   2. THREE.JS HERO 3D ANIMATION
   Floating glowing particles + wireframe torus
══════════════════════════════════════════════ */
(function initThreeJS() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap for performance
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0); // Transparent bg

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 5;

  // ── Floating particle field ──
  const particleCount = 800;
  const positions = new Float32Array(particleCount * 3);
  const sizes     = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 20; // x
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14; // y
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10; // z
    sizes[i] = Math.random() * 2 + 0.5;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

  const particleMat = new THREE.PointsMaterial({
    color: 0x00f5ff,
    size: 0.05,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // ── Purple particle layer ──
  const positions2 = new Float32Array(300 * 3);
  for (let i = 0; i < 300; i++) {
    positions2[i * 3]     = (Math.random() - 0.5) * 18;
    positions2[i * 3 + 1] = (Math.random() - 0.5) * 12;
    positions2[i * 3 + 2] = (Math.random() - 0.5) * 8;
  }
  const geo2 = new THREE.BufferGeometry();
  geo2.setAttribute('position', new THREE.BufferAttribute(positions2, 3));

  const mat2 = new THREE.PointsMaterial({
    color: 0xbf5af2,
    size: 0.04,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles2 = new THREE.Points(geo2, mat2);
  scene.add(particles2);

  // ── Wireframe torus (center rotating object) ──
  const torusGeo = new THREE.TorusGeometry(1.4, 0.35, 14, 60);
  const torusMat = new THREE.MeshBasicMaterial({
    color: 0x00f5ff,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
  });
  const torus = new THREE.Mesh(torusGeo, torusMat);
  scene.add(torus);

  // ── Inner icosahedron ──
  const icosaGeo = new THREE.IcosahedronGeometry(0.6, 1);
  const icosaMat = new THREE.MeshBasicMaterial({
    color: 0xbf5af2,
    wireframe: true,
    transparent: true,
    opacity: 0.18,
  });
  const icosa = new THREE.Mesh(icosaGeo, icosaMat);
  scene.add(icosa);

  // ── Mouse parallax ──
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ── Animate ──
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smooth mouse follow
    targetX += (mouseX - targetX) * 0.04;
    targetY += (mouseY - targetY) * 0.04;

    // Rotate main torus
    torus.rotation.x = t * 0.25 + targetY * 0.3;
    torus.rotation.y = t * 0.18 + targetX * 0.3;

    // Counter-rotate inner shape
    icosa.rotation.x = -t * 0.4;
    icosa.rotation.y =  t * 0.3;

    // Drift particles slowly
    particles.rotation.y  =  t * 0.015;
    particles.rotation.x  =  t * 0.008;
    particles2.rotation.y = -t * 0.010;
    particles2.rotation.x =  t * 0.012;

    // Camera subtle sway
    camera.position.x += (targetX * 0.4 - camera.position.x) * 0.03;
    camera.position.y += (-targetY * 0.3 - camera.position.y) * 0.03;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  animate();

  // Resize handler
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

/* ══════════════════════════════════════════════
   3. NAVBAR — Scroll + Hamburger
══════════════════════════════════════════════ */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const mobileMenu= document.getElementById('mobileMenu');

// Navbar becomes glassy on scroll
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);

  // Back to top button visibility
  document.getElementById('backToTop').classList.toggle('visible', window.scrollY > 400);
});

// Mobile menu toggle
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.mob-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

/* ══════════════════════════════════════════════
   4. SCROLL REVEAL (IntersectionObserver)
   Watches elements with class .reveal-up
══════════════════════════════════════════════ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target); // Animate once
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

// Observe cards, sections, etc.
function setupRevealObservers() {
  const targets = document.querySelectorAll(
    '.about-card, .stat-item, .tl-item, .coord-card, .announce-card, .gallery-item, .form-wrapper, .lb-wrapper'
  );
  targets.forEach((el, i) => {
    el.classList.add('reveal-up');
    el.style.transitionDelay = `${(i % 6) * 0.08}s`; // Stagger within groups
    revealObserver.observe(el);
  });
}

setupRevealObservers();

/* ══════════════════════════════════════════════
   5. CARD 3D TILT EFFECT
   Pure CSS/JS — no external library
══════════════════════════════════════════════ */
function initTiltCards() {
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const rotateX = -dy * 10; // ±10deg
      const rotateY =  dx * 10;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
      card.style.transition = 'transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s';
    });
  });
}

initTiltCards();

/* ══════════════════════════════════════════════
   6. SCHEDULE — Day Tabs + Expand/Collapse
══════════════════════════════════════════════ */
// Day tabs
document.querySelectorAll('.day-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    // Deactivate all
    document.querySelectorAll('.day-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.schedule-panel').forEach(p => p.classList.remove('active'));

    // Activate clicked
    tab.classList.add('active');
    const dayNum = tab.dataset.day;
    const panel  = document.getElementById(`day${dayNum}`);
    if (panel) panel.classList.add('active');
  });
});

// Expand/collapse timeline items on click
document.querySelectorAll('.tl-item[data-expandable]').forEach(item => {
  item.querySelector('.tl-header').addEventListener('click', () => {
    item.classList.toggle('expanded');
  });
});

/* ══════════════════════════════════════════════
   7. REGISTRATION FORM VALIDATION
══════════════════════════════════════════════ */
const form = document.getElementById('regForm');

form.addEventListener('submit', e => {
  e.preventDefault();
  if (validateForm()) {
    submitForm();
  }
});

function validateForm() {
  let valid = true;

  // Name
  const name = document.getElementById('fullName');
  toggleError(name, 'nameErr', name.value.trim().length < 2);
  if (name.value.trim().length < 2) valid = false;

  // Email
  const email  = document.getElementById('email');
  const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  toggleError(email, 'emailErr', !emailRx.test(email.value.trim()));
  if (!emailRx.test(email.value.trim())) valid = false;

  // Phone
  const phone  = document.getElementById('phone');
  const phoneRx = /^[6-9]\d{9}$/; // Indian mobile
  toggleError(phone, 'phoneErr', !phoneRx.test(phone.value.trim()));
  if (!phoneRx.test(phone.value.trim())) valid = false;

  // College
  const college = document.getElementById('college');
  toggleError(college, 'collegeErr', college.value.trim().length < 2);
  if (college.value.trim().length < 2) valid = false;

  // Event selection
  const event   = document.getElementById('event');
  toggleError(event, 'eventErr', !event.value);
  if (!event.value) valid = false;

  return valid;
}

function toggleError(input, errId, hasError) {
  input.classList.toggle('error', hasError);
  document.getElementById(errId).classList.toggle('visible', hasError);
}

function submitForm() {
  const btn = document.getElementById('submitBtn');
  // Loading state
  btn.innerHTML = '<span>Submitting...</span>';
  btn.disabled = true;

  // Simulate async API call
  setTimeout(() => {
    form.style.display = 'none';
    document.getElementById('successMsg').classList.add('visible');
    // Play success sound
    playTone(880, 0.1, 'sine');
    setTimeout(() => playTone(1046, 0.1, 'sine'), 120);
    setTimeout(() => playTone(1318, 0.15, 'sine'), 240);
  }, 1400);
}

// Called by "Register Another" button in success msg
function resetForm() {
  form.reset();
  form.style.display = 'block';
  document.getElementById('successMsg').classList.remove('visible');
  const btn = document.getElementById('submitBtn');
  btn.innerHTML = '<span>Submit Registration</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
  btn.disabled = false;
}

/* ══════════════════════════════════════════════
   8. LEADERBOARD — Data + Live Filter
══════════════════════════════════════════════ */
const leaderboardData = [
  { rank: 1, team: 'Bit Bandits',      college: 'IIT Hyderabad',    event: 'hackathon', points: 4820, status: 'live' },
  { rank: 2, team: 'NeuralNinjas',     college: 'BITS Pilani',       event: 'ai',        points: 4510, status: 'live' },
  { rank: 3, team: 'PixelPirates',     college: 'CBIT Hyderabad',    event: 'gaming',    points: 4200, status: 'live' },
  { rank: 4, team: 'CodeCrusaders',    college: 'IIIT Hyderabad',    event: 'hackathon', points: 3980, status: 'live' },
  { rank: 5, team: 'ByteForce',        college: 'Osmania University', event: 'gaming',   points: 3750, status: 'done' },
  { rank: 6, team: 'DataDrifters',     college: 'NIT Warangal',      event: 'ai',        points: 3600, status: 'live' },
  { rank: 7, team: 'TechTitans',       college: 'SRM Hyderabad',     event: 'hackathon', points: 3420, status: 'done' },
  { rank: 8, team: 'QuantumQuacks',    college: 'VIT Vellore',       event: 'ai',        points: 3100, status: 'pending' },
  { rank: 9, team: 'Stack Smashers',   college: 'JNTU Hyderabad',    event: 'gaming',    points: 2950, status: 'done' },
  { rank: 10, team: 'Infinity Loop',   college: 'Amity Hyderabad',   event: 'hackathon', points: 2800, status: 'pending' },
];

let currentFilter = 'all';

function renderLeaderboard(filter) {
  const tbody = document.getElementById('lbBody');
  tbody.innerHTML = '';

  const filtered = filter === 'all'
    ? leaderboardData
    : leaderboardData.filter(d => d.event === filter);

  filtered.forEach((row, i) => {
    const rankClass = row.rank === 1 ? 'rank-1' : row.rank === 2 ? 'rank-2' : row.rank === 3 ? 'rank-3' : 'rank-n';
    const statusClass = row.status === 'live' ? 'status-live' : row.status === 'done' ? 'status-done' : 'status-pending';
    const statusLabel = row.status === 'live' ? '⬤ Live' : row.status === 'done' ? 'Finished' : 'Upcoming';
    const eventLabel  = { hackathon: 'Hackathon', ai: 'AI Showcase', gaming: 'Gaming' }[row.event] || row.event;

    const tr = document.createElement('tr');
    tr.style.animationDelay = `${i * 0.06}s`;
    tr.innerHTML = `
      <td><span class="rank-badge ${rankClass}">${row.rank}</span></td>
      <td class="team-name">${row.team}</td>
      <td>${row.college}</td>
      <td>${eventLabel}</td>
      <td class="points-val">${row.points.toLocaleString()}</td>
      <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
    `;
    tbody.appendChild(tr);
  });

  // Update last sync time
  const now = new Date();
  document.getElementById('lastSync').textContent = now.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

renderLeaderboard('all');

// Filter buttons
document.querySelectorAll('.lb-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lb-filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderLeaderboard(btn.dataset.filter);
  });
});

// Auto-refresh sync time every 30 seconds
setInterval(() => {
  const now = new Date();
  const el  = document.getElementById('lastSync');
  if (el) el.textContent = now.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}, 30000);

/* ══════════════════════════════════════════════
   9. ANNOUNCEMENTS — Ticker + Cards
══════════════════════════════════════════════ */
const tickerMessages = [
  'Registration deadline: March 10, 2025  ·  Don\'t miss out!',
  'Hackathon teams must register by March 8  ·  Limited slots!',
  'Keynote speaker announced: Arjun Mehta, CTO TechCorp India',
  'Free accommodation for outstation participants  ·  Apply now',
  'Sponsor slots available  ·  Contact: sponsor@nexus25.in',
  'Gaming registration closes March 12  ·  Only 64 spots left!',
];

const announcements = [
  {
    date: 'MAR 1, 2025',
    title: '🚨 Registration Deadline Extended to March 12',
    body: 'Due to overwhelming response, we\'ve extended the registration deadline. Don\'t miss your chance!',
    type: 'urgent', typeLabel: 'Urgent',
  },
  {
    date: 'FEB 28, 2025',
    title: '🎤 Chief Guest Confirmed — Ms. Kavitha Reddy, CEO of InnovateTech',
    body: 'We\'re thrilled to welcome Ms. Kavitha Reddy as our chief guest for the inauguration ceremony.',
    type: 'info', typeLabel: 'Info',
  },
  {
    date: 'FEB 26, 2025',
    title: '🏨 Free Hostel Available for Outstation Participants',
    body: 'Students travelling from outside Hyderabad can apply for free on-campus accommodation (limited).',
    type: 'update', typeLabel: 'Update',
  },
  {
    date: 'FEB 24, 2025',
    title: '💰 Prize Pool Increased to ₹1,20,000!',
    body: 'Thanks to our new sponsor Google Developer Group, the total prize pool has been upgraded!',
    type: 'info', typeLabel: 'Info',
  },
  {
    date: 'FEB 22, 2025',
    title: '🤖 AI Showcase: Problem Statements Released',
    body: 'Participating teams can view the AI showcase problem statements on the event portal now.',
    type: 'update', typeLabel: 'Update',
  },
  {
    date: 'FEB 20, 2025',
    title: '🎮 Gaming Arena — BGMI Squads List Published',
    body: 'Registered gaming teams can view their squad assignments and match schedules online.',
    type: 'info', typeLabel: 'Info',
  },
];

// Build ticker (duplicate for seamless loop)
function initTicker() {
  const track = document.getElementById('tickerTrack');
  const inner = document.createElement('div');
  inner.className = 'ticker-inner';
  // Duplicate messages for seamless infinite loop
  const allMessages = [...tickerMessages, ...tickerMessages];
  allMessages.forEach(msg => {
    const span = document.createElement('span');
    span.textContent = msg;
    inner.appendChild(span);
  });
  track.appendChild(inner);
}

// Build announcement cards
function initAnnouncements() {
  const container = document.getElementById('announceCards');
  announcements.forEach((ann, i) => {
    const card = document.createElement('div');
    card.className = 'announce-card reveal-up';
    card.style.transitionDelay = `${i * 0.07}s`;
    card.innerHTML = `
      <div class="ann-date">${ann.date}</div>
      <div class="ann-title">${ann.title}</div>
      <div class="ann-body">${ann.body}</div>
      <span class="ann-type ann-${ann.type}">${ann.typeLabel}</span>
    `;
    container.appendChild(card);
    revealObserver.observe(card);
  });
}

initTicker();
initAnnouncements();

/* ══════════════════════════════════════════════
   10. ANIMATED STAT COUNTERS
   Counts up when stat section enters viewport
══════════════════════════════════════════════ */
function animateCounter(el, target, duration = 1800) {
  let start = null;
  const step = timestamp => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target.toLocaleString();
  };
  requestAnimationFrame(step);
}

const statObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      animateCounter(el, target);
      statObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number[data-target]').forEach(el => {
  statObserver.observe(el);
});

/* ══════════════════════════════════════════════
   11. BACK TO TOP BUTTON
══════════════════════════════════════════════ */
document.getElementById('backToTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ══════════════════════════════════════════════
   12. SUBTLE SOUND EFFECT
   Web Audio API — no external audio file needed
══════════════════════════════════════════════ */
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(frequency = 800, duration = 0.1, type = 'sine') {
  try {
    const ctx  = getAudioContext();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type      = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    gain.gain.setValueAtTime(0.06, ctx.currentTime); // Very subtle
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    // Audio not supported — silently ignore
  }
}

// Attach click sound to primary CTA buttons
document.querySelectorAll('.btn-primary').forEach(btn => {
  btn.addEventListener('click', () => {
    playTone(660, 0.08, 'sine');
  });
});

/* ══════════════════════════════════════════════
   13. SMOOTH ANCHOR SCROLLING
   For any internal links to correctly offset
   below the fixed navbar
══════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navH   = navbar.getBoundingClientRect().height;
    const top    = target.getBoundingClientRect().top + window.scrollY - navH - 16;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ══════════════════════════════════════════════
   14. ACTIVE NAV LINK HIGHLIGHTING
   Highlights the nav link for the current section
══════════════════════════════════════════════ */
const sections = document.querySelectorAll('section[id]');

const navHighlightObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      document.querySelectorAll('.nav-links a').forEach(link => {
        link.style.color = link.getAttribute('href') === `#${id}`
          ? 'var(--neon)'
          : '';
      });
    }
  });
}, { rootMargin: '-40% 0px -40% 0px' });

sections.forEach(sec => navHighlightObserver.observe(sec));

/* ══════════════════════════════════════════════
   15. KEYBOARD ACCESSIBILITY
   Allow Enter/Space on expandable timeline items
══════════════════════════════════════════════ */
document.querySelectorAll('.tl-header').forEach(header => {
  header.setAttribute('tabindex', '0');
  header.setAttribute('role', 'button');
  header.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      header.click();
    }
  });
});

console.log('%c NEXUS 2025 🚀 ', 'background:#00f5ff;color:#060610;font-family:monospace;font-size:20px;font-weight:900;padding:8px 16px;border-radius:4px;');
console.log('%c Smart Event Hub loaded. Happy hacking! ', 'color:#bf5af2;font-family:monospace;');
