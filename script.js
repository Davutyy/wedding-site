// v0.1 - Temel Kurulum ve Yumuşak Kaydırma
document.addEventListener('DOMContentLoaded', () => {
  console.log('Wedding Invitation v0.1 initialized.');

  const navLinks = document.querySelectorAll('a[href^="#"]');

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});