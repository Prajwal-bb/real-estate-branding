// DreamHomes Realty — JavaScript interactions

// Colors (reference)
const COLORS = { brown: '#4a2f24', darkBrown: '#3b231a', gold: '#f2c94c', white: '#ffffff', black: '#000000' };

// Smooth utilities
const qs = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

// Navbar / Hamburger
const nav = qs('#nav');
const hamburger = qs('#hamburger');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });
}
// Close mobile menu on link click
qsa('.nav-link').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  hamburger?.classList.remove('active');
  hamburger?.setAttribute('aria-expanded', 'false');
}));

// Back to top
const backToTop = qs('#backToTop');
window.addEventListener('scroll', () => {
  if (window.scrollY > 300) backToTop.classList.add('show'); else backToTop.classList.remove('show');
});
backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Year in footer
qs('#year').textContent = new Date().getFullYear();

// Hero background rotation + parallax
const hero = qs('.hero');
const heroImages = [
  'https://images.unsplash.com/photo-1448630360428-65456885c650?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1501183638710-841dd1904471?q=80&w=2000&auto=format&fit=crop'
];
let heroIndex = 0;
function setHeroBg(idx) {
  if (!hero) return;
  hero.style.backgroundImage = `url(${heroImages[idx]})`;
}
setHeroBg(heroIndex);
setInterval(() => {
  heroIndex = (heroIndex + 1) % heroImages.length;
  setHeroBg(heroIndex);
}, 3000);

// Parallax effect on scroll (more visible with rAF + counter-translate)
let ticking = false;
const heroContent = qs('.hero-content');
function updateParallax() {
  if (!hero) return;
  const scrolled = window.scrollY || 0;
  const parallax = Math.min(scrolled * 0.35, 120); // stronger and capped
  hero.style.backgroundPosition = `center calc(50% + ${parallax}px)`;
  if (heroContent) {
    heroContent.style.transform = `translateY(${Math.round(-parallax * 0.25)}px)`;
  }
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(updateParallax);
    ticking = true;
  }
});
updateParallax();

// Reveal on scroll via IntersectionObserver
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('inview');
  });
}, { threshold: 0.2 });
qsa('.reveal, [class*="reveal-"], .card.project').forEach(el => io.observe(el));

// Projects filter (price + type)
const priceButtons = qsa('.filter-btn[data-range]');
const typeButtons = qsa('.filter-btn[data-type]');
const projectCards = qsa('.card.project');
let rangeState = 'all';
let typeState = 'all';

function inRange(value, range) {
  switch (range) {
    case 'below50': return value < 5_000_000; // < 50L
    case '50to1cr': return value >= 5_000_000 && value <= 10_000_000; // 50L–1Cr
    case 'above1cr': return value > 10_000_000; // > 1Cr
    default: return true;
  }
}
function inType(type, tState) {
  if (tState === 'all') return true;
  return (type || '').toLowerCase() === tState.toLowerCase();
}
function applyFilters() {
  projectCards.forEach(card => {
    const price = Number(card.dataset.price || 0);
    const pType = card.dataset.type || '';
    const show = inRange(price, rangeState) && inType(pType, typeState);
    card.style.display = show ? '' : 'none';
  });
}
function setActive(btns, target) {
  btns.forEach(b => {
    b.classList.toggle('active', b === target);
    b.setAttribute('aria-selected', b === target ? 'true' : 'false');
  });
}

function attachFilterHandlers(btns, onPick) {
  btns.forEach(btn => {
    const handle = () => { onPick(btn); applyFilters(); };
    btn.addEventListener('click', handle);
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handle(); }
    });
  });
}

attachFilterHandlers(priceButtons, (btn) => {
  rangeState = btn.dataset.range;
  setActive(priceButtons, btn);
});

attachFilterHandlers(typeButtons, (btn) => {
  typeState = btn.dataset.type;
  setActive(typeButtons, btn);
});

// Initialize based on any pre-marked active buttons
const initialPrice = priceButtons.find(b => b.classList.contains('active')) || priceButtons[0];
const initialType = typeButtons.find(b => b.classList.contains('active')) || typeButtons[0];
if (initialPrice) { rangeState = initialPrice.dataset.range; setActive(priceButtons, initialPrice); }
if (initialType) { typeState = initialType.dataset.type; setActive(typeButtons, initialType); }
applyFilters();

// Testimonials carousel
const track = qs('#testimonialTrack');
const slides = qsa('.slide', track);
const prevBtn = qs('.carousel-control.prev');
const nextBtn = qs('.carousel-control.next');
const dotsWrap = qs('#testimonialDots');
let currentSlide = 0;

function renderDots() {
  dotsWrap.innerHTML = '';
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    if (i === currentSlide) b.classList.add('active');
    b.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(b);
  });
}
function goTo(i) {
  slides[currentSlide].classList.remove('active');
  currentSlide = (i + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  qsa('button', dotsWrap).forEach((d, idx) => d.classList.toggle('active', idx === currentSlide));
}
prevBtn?.addEventListener('click', () => goTo(currentSlide - 1));
nextBtn?.addEventListener('click', () => goTo(currentSlide + 1));
let autoCarousel = setInterval(() => goTo(currentSlide + 1), 4000);
track?.addEventListener('mouseenter', () => clearInterval(autoCarousel));
track?.addEventListener('mouseleave', () => autoCarousel = setInterval(() => goTo(currentSlide + 1), 4000));
renderDots();

// Pricing modal (mock checkout)
const modal = qs('#paymentModal');
const openButtons = qsa('[data-plan]');
const closeEls = qsa('[data-close]', modal);
const payNowBtn = qs('#payNowBtn');

function openModal(plan) {
  modal?.classList.add('show');
  modal?.setAttribute('aria-hidden', 'false');
  qs('#paymentTitle').textContent = `Checkout — ${plan}`;
}
function closeModal() {
  modal?.classList.remove('show');
  modal?.setAttribute('aria-hidden', 'true');
}
openButtons.forEach(b => b.addEventListener('click', (e) => openModal(e.currentTarget.dataset.plan)));
closeEls.forEach(el => el.addEventListener('click', closeModal));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
payNowBtn?.addEventListener('click', () => {
  payNowBtn.disabled = true;
  payNowBtn.textContent = 'Processing…';
  setTimeout(() => {
    payNowBtn.textContent = 'Pay Now';
    payNowBtn.disabled = false;
    closeModal();
    alert('Payment successful (mock). Welcome to DreamHomes!');
  }, 1200);
});

// Contact form mock handler
qs('#sendMessage')?.addEventListener('click', () => {
  const name = qs('#name').value.trim();
  const email = qs('#email').value.trim();
  const message = qs('#message').value.trim();
  if (!name || !email || !message) return alert('Please fill all fields.');
  alert('Thanks for reaching out! We will get back to you shortly.');
  qs('#contactForm').reset();
});

// Animated counters (About section)
function animateCounter(el) {
  const target = Number(el.dataset.target || 0);
  const duration = 1200;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(target * (0.2 + 0.8 * p));
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
const nums = qsa('.stat .num');
const ioCounters = new IntersectionObserver((entries, ob) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      ob.unobserve(entry.target);
    }
  })
}, { threshold: 0.6 });
nums.forEach(n => ioCounters.observe(n));


// Tailwind Testimonial Carousel (What Folks Are Saying)
(function initStoriesCarousel(){
  const track = document.getElementById('storiesTrack');
  if (!track) return;
  const cards = Array.from(track.querySelectorAll('.stories-card'));
  const prev = document.getElementById('storiesPrev');
  const next = document.getElementById('storiesNext');
  let index = 1; // start with second so center looks filled initially

  function cardSize(){
    const first = cards[0];
    const rect = first.getBoundingClientRect();
    // width plus gap (assumes 1rem gap ~ 16px but we measure offset by next card)
    const nextEl = cards[1];
    let gap = 16;
    if (nextEl) gap = Math.max(0, nextEl.getBoundingClientRect().left - rect.right);
    return rect.width + gap;
  }

  function highlightCenter(){
    const center = Math.round(index);
    cards.forEach((c, i) => {
      const el = c.firstElementChild; // article
      if (!el) return;
      const isCenter = i === center;
      // reset base styles
      el.classList.remove('scale-105','lg:scale-110','shadow-xl','shadow-2xl','opacity-90');
      if (isCenter) {
        el.classList.add('scale-105','lg:scale-110','shadow-2xl');
      } else {
        el.classList.add('opacity-90');
      }
    });
  }

  function goTo(i){
    if (i < 0) index = cards.length - 1; else if (i >= cards.length) index = 0; else index = i;
    const size = cardSize();
    // Center the focused card in the viewport area when possible
    const visibleCount = window.innerWidth >= 1024 ? 3 : (window.innerWidth >= 768 ? 2 : 1);
    const offsetCards = index - Math.floor((visibleCount - 1) / 2);
    const maxOffset = cards.length - visibleCount;
    const clampedOffset = Math.max(0, Math.min(maxOffset, offsetCards));
    track.style.transform = `translateX(${-clampedOffset * size}px)`;
    highlightCenter();
  }

  prev?.addEventListener('click', () => goTo(index - 1));
  next?.addEventListener('click', () => goTo(index + 1));

  // basic drag / swipe
  let startX = 0; let dragging = false;
  track.addEventListener('pointerdown', (e) => { dragging = true; startX = e.clientX; track.style.cursor = 'grabbing'; });
  window.addEventListener('pointerup', (e) => {
    if (!dragging) return; dragging = false; track.style.cursor = '';
    const dx = e.clientX - startX; if (Math.abs(dx) > 30) { if (dx < 0) goTo(index + 1); else goTo(index - 1); }
  });

  // auto-advance (auto pushing)
  let autoTimer = setInterval(() => goTo(index + 1), 3500);
  const container = track.parentElement?.parentElement;
  function stopAuto(){ clearInterval(autoTimer); }
  function startAuto(){ stopAuto(); autoTimer = setInterval(() => goTo(index + 1), 3500); }
  (container||track).addEventListener('mouseenter', stopAuto);
  (container||track).addEventListener('mouseleave', startAuto);

  window.addEventListener('resize', () => goTo(index));
  goTo(index);
})();

// How it Works Section - Smooth scrolling and active state
(function initHowItWorks() {
  const stepLinks = qsa('.step-link');
  const stepItems = qsa('.step-item');
  
  if (!stepLinks.length || !stepItems.length) return;

  // Smooth scroll on link click
  stepLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      const targetElement = qs(targetId);
      if (targetElement) {
        const offsetTop = targetElement.offsetTop - 100;
        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
        // Update active state immediately
        setActiveStep(link.dataset.step);
      }
    });
  });

  // Update active link based on scroll position
  function setActiveStep(stepId) {
    stepLinks.forEach(link => {
      link.classList.toggle('active', link.dataset.step === stepId);
    });
  }

  // IntersectionObserver to detect which step is in view
  const stepObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const stepId = entry.target.dataset.step;
        setActiveStep(stepId);
      }
    });
  }, {
    threshold: 0.3,
    rootMargin: '-100px 0px -50% 0px'
  });

  stepItems.forEach(item => stepObserver.observe(item));
})();

