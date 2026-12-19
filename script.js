// v1.2 - Smooth Scroll, Sağa Kayma (reveal-right) & Scroll Reveal, RSVP Form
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

  // 2. Kaydırma Animasyonları (Sağa doğru yüklenme + Yukarı doğru görünme)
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
      { threshold: 0.12 }
    );

    // Sağa doğru kayarak yüklenen öğeler (Message for you)
    document.querySelectorAll('.reveal-right').forEach((el) => {
      observer.observe(el);
    });

    // Diğer bölümler için hafif yukarı görünme
    const revealTargets = document.querySelectorAll(
      '.message-photo-wrapper, .share-container, .profile-row, .dark-info-card, .reply-container'
    );
    revealTargets.forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  // 3. RSVP Form Doğrulama
  const rsvpForm = document.getElementById('rsvp-form');
  const feedbackEl = document.getElementById('form-feedback');

  if (rsvpForm && feedbackEl) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const lastName = rsvpForm.querySelector('#last-name').value.trim();
      const firstName = rsvpForm.querySelector('#first-name').value.trim();
      const email = rsvpForm.querySelector('#email').value.trim();
      const attendance =
        rsvpForm.querySelector('input[name="attendance"]:checked')?.value || 'Attend';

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