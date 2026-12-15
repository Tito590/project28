(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function updateHeaderState() {
    if (header) header.classList.add('is-scrolled');
  }

  function setDrawerOpen(isOpen) {
    if (!menuBtn || !mobileDrawer) return;
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    mobileDrawer.hidden = !isOpen;
  }

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      setDrawerOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawerOpen(false);
  });

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();
})();
