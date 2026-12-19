// v1.0 - Smooth Scroll, Scroll Reveal ve RSVP Form Doğrulama
document.addEventListener('DOMContentLoaded', () => {
  // 1. Yumuşak Kaydırma (Smooth Scroll)
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach((link) => {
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

  // 2. Hafif Kaydırma Görünürlük Efekti (IntersectionObserver)
  const revealTargets = document.querySelectorAll(
    '.message-container, .message-photo-wrapper, .share-container, .profile-row, .dark-info-card, .reply-container'
  );

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    revealTargets.forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  // 3. RSVP Form Doğrulama ve Gönderim Geri Bildirimi
  const rsvpForm = document.getElementById('rsvp-form');
  const feedbackEl = document.getElementById('form-feedback');

  if (rsvpForm && feedbackEl) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const lastName = rsvpForm.querySelector('#last-name').value.trim();
      const firstName = rsvpForm.querySelector('#first-name').value.trim();
      const email = rsvpForm.querySelector('#email').value.trim();
      const attendance = rsvpForm.querySelector('input[name="attendance"]:checked')?.value || 'Attend';

      feedbackEl.className = 'form-feedback';

      if (!lastName || !firstName || !email) {
        feedbackEl.textContent =
          'Please fill in your full name and email address before submitting.';
        feedbackEl.classList.add('is-error');
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        feedbackEl.textContent = 'Please enter a valid email address.';
        feedbackEl.classList.add('is-error');
        return;
      }

      feedbackEl.textContent = `Thank you, ${firstName} ${lastName}. Your RSVP (${attendance}) has been received.`;
      feedbackEl.classList.add('is-success');
      rsvpForm.reset();
    });
  }
});