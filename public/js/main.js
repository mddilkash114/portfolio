const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');
const yearEl = document.querySelector('#year');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const loader = document.getElementById('pageLoader');
if (loader) {
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('is-hidden'), 2200);
  });
  setTimeout(() => loader.classList.add('is-hidden'), 3500);
}

if (!reducedMotion && window.matchMedia('(hover: hover)').matches) {
  const magnetics = document.querySelectorAll('.magnetic');
  const strength = 0.28;
  magnetics.forEach(el => {
    let rect = null;
    const onMove = (e) => {
      if (!rect) rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    };
    const onLeave = () => {
      el.style.transform = '';
      rect = null;
    };
    el.addEventListener('mouseenter', () => { rect = el.getBoundingClientRect(); });
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
  });
}

function closeMenu() {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  navigation.classList.remove('is-open');
}

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  navigation?.classList.toggle('is-open', !isOpen);
});

navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

document.addEventListener('click', (event) => {
  if (navigation?.classList.contains('is-open') && !navigation.contains(event.target) && !menuButton?.contains(event.target)) closeMenu();
});

if (yearEl) yearEl.textContent = String(new Date().getFullYear());

const revealTargets = document.querySelectorAll('.skill-group, .project-card, .timeline-entry, .credential, .focus-card');

if (!reducedMotion && 'IntersectionObserver' in window && revealTargets.length) {
  document.documentElement.classList.add('reveal-ready');
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        activeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
  revealTargets.forEach((target) => observer.observe(target));
}

const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.primary-nav a[href^="#"]');

if (sections.length && navLinks.length && !reducedMotion) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.4 });
  sections.forEach((section) => sectionObserver.observe(section));
}

const roles = ["MERN Stack Developer", "AI Engineer", "Full-Stack Developer", "Freelancer"];
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;
const roleEl = document.getElementById("roleText");

function typeRole() {
  if (!roleEl) return;
  const current = roles[roleIndex];

  if (isDeleting) {
    charIndex--;
    roleEl.textContent = current.substring(0, charIndex);
    if (charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      setTimeout(typeRole, 400);
      return;
    }
    setTimeout(typeRole, 45);
  } else {
    charIndex++;
    roleEl.textContent = current.substring(0, charIndex);
    if (charIndex === current.length) {
      isDeleting = true;
      setTimeout(typeRole, 1800);
      return;
    }
    setTimeout(typeRole, 85);
  }
}

if (roleEl && !reducedMotion) {
  setTimeout(typeRole, 600);
}

console.log('%cMd Dilkash | Full Stack Developer', 'font-size: 24px; font-weight: bold; color: #c4a5ff;');
console.log('%cB.Tech IT @ RITEE | MERN Stack | AI Integration', 'font-size: 14px; color: #5eead4;');
console.log('%cdilkash0114@gmail.com', 'font-size: 12px; color: #94a3b8;');