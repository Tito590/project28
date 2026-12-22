(() => {
  const STORAGE_KEY = 'p28_cms_data';

  function safeParse(raw) {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function readStoredData() {
    try {
      return safeParse(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return null;
    }
  }

  function applyHomepage(data) {
    const hp = data.homepage;
    if (hp) {
      if (hp.hero) {
        const metaEl = document.querySelector('#hero .hero-meta');
        const titleEl = document.getElementById('hero-title');
        const ctaEl = document.querySelector('#hero .hero-cta-row .btn-bildora');
        if (metaEl && hp.hero.meta) metaEl.textContent = hp.hero.meta;
        if (titleEl && hp.hero.title) titleEl.textContent = hp.hero.title;
        if (ctaEl) {
          const spanText = ctaEl.querySelector('span:first-child');
          if (spanText && hp.hero.ctaText) spanText.textContent = hp.hero.ctaText;
          if (hp.hero.ctaHref) ctaEl.setAttribute('href', hp.hero.ctaHref);
        }
        if (hp.hero.posterSrc) {
          const posterEl = document.querySelector('#hero .hero-poster');
          const videoEl = document.getElementById('hero-video');
          if (posterEl) posterEl.src = hp.hero.posterSrc;
          if (videoEl) videoEl.setAttribute('poster', hp.hero.posterSrc);
        }
      }

      if (hp.tentang) {
        const aboutTitle = document.getElementById('about-title');
        const aboutLead = document.querySelector('#about-panel-tentang .section-lead');
        if (aboutTitle && hp.tentang.heading) aboutTitle.textContent = hp.tentang.heading;
        if (aboutLead && hp.tentang.lead) aboutLead.textContent = hp.tentang.lead;

        const visiCols = document.querySelectorAll('#about-panel-visi .about-vision-col');
        if (visiCols[0]) {
          const eb = visiCols[0].querySelector('.vision-eyebrow');
          const vt = visiCols[0].querySelector('.vision-title');
          const vp = visiCols[0].querySelector('.vision-text');
          if (eb && hp.tentang.visiEyebrow) eb.textContent = hp.tentang.visiEyebrow;
          if (vt && hp.tentang.visiTitle) vt.textContent = hp.tentang.visiTitle;
          if (vp && hp.tentang.visiText) vp.textContent = hp.tentang.visiText;
        }
        if (visiCols[1]) {
          const eb = visiCols[1].querySelector('.vision-eyebrow');
          const mt = visiCols[1].querySelector('.vision-title');
          const ml = visiCols[1].querySelector('.mission-list');
          if (eb && hp.tentang.misiEyebrow) eb.textContent = hp.tentang.misiEyebrow;
          if (mt && hp.tentang.misiTitle) mt.textContent = hp.tentang.misiTitle;
          if (ml && Array.isArray(hp.tentang.misiBullets) && hp.tentang.misiBullets.length) {
            ml.innerHTML = hp.tentang.misiBullets.map((b) => `<li>${esc(b)}</li>`).join('');
          }
        }
        if (Array.isArray(hp.tentang.sliderImages) && hp.tentang.sliderImages.length) {
          const cylImgs = document.querySelectorAll('#cylinder-rotator .cyl-card img');
          hp.tentang.sliderImages.forEach((src, i) => {
            if (cylImgs[i] && src) cylImgs[i].src = src;
          });
        }
      }

      if (Array.isArray(hp.alurLayanan) && hp.alurLayanan.length) {
        const tlCards = document.querySelectorAll('#alur-layanan .timeline-card');
        hp.alurLayanan.forEach((step, idx) => {
          const card = tlCards[idx];
          if (!card) return;
          const img = card.querySelector('.timeline-card-img img');
          const kicker = card.querySelector('.timeline-kicker');
          const title = card.querySelector('.timeline-title');
          const desc = card.querySelector('.timeline-desc');
          if (img && step.img) {
            img.src = step.img;
            img.alt = step.title || img.alt;
          }
          if (kicker && step.kicker) kicker.textContent = step.kicker;
          if (title && step.title) title.textContent = step.title;
          if (desc && step.desc) desc.textContent = step.desc;
        });
      }

      if (Array.isArray(hp.proyekSlides) && hp.proyekSlides.length) {
        const vpSlides = document.querySelectorAll('#vertical-showcase .vp-slide');
        hp.proyekSlides.forEach((slide, idx) => {
          const el = vpSlides[idx];
          if (!el) return;
          const img = el.querySelector('.vp-img');
          const num = el.querySelector('.vp-num');
          const title = el.querySelector('.vp-title');
          const desc = el.querySelector('.vp-desc');
          if (img && slide.img) {
            img.src = slide.img;
            img.alt = slide.title || img.alt;
          }
          if (num && slide.num) num.textContent = slide.num;
          if (title && slide.title) title.textContent = slide.title;
          if (desc && slide.desc) desc.textContent = slide.desc;
        });
      }

      if (Array.isArray(hp.partners) && hp.partners.length) {
        const pGrid = document.querySelector('#partners .partners-grid');
        if (pGrid) {
          pGrid.innerHTML = hp.partners
            .map(
              (p) => `<div class="partner-card"><img src="${esc(p.logo)}" alt="${esc(p.name)}" class="partner-logo-img" loading="lazy" decoding="async"></div>`
            )
            .join('');
        }
      }

      if (Array.isArray(hp.layanan) && hp.layanan.length) {
        const svcGrid = document.querySelector('#layanan .services-uniform-grid');
        const checked = hp.layanan.filter((s) => s.showOnHome !== false);
        const homeServices = (checked.length ? checked : hp.layanan).slice(0, 3);
        if (svcGrid) {
          const fallbackSlugs = ['sensor-vibrasi', 'uji-getaran', 'akuisisi-shms'];
          svcGrid.innerHTML = homeServices
            .map((svc, idx) => {
              const slug = svc.slug || fallbackSlugs[idx] || 'sensor-vibrasi';
              return `
              <article class="service-portrait-card reveal-up is-visible">
                <a href="layanan-detail.html?layanan=${encodeURIComponent(slug)}" class="service-card-link">
                  <div class="service-portrait-img">
                    <img src="${esc(svc.img)}" alt="${esc(svc.title)}" width="420" height="315" loading="lazy" decoding="async">
                  </div>
                  <div class="service-portrait-meta">
                    <h3>${esc(svc.title)}</h3>
                    <span>/${String(idx + 1).padStart(2, '0')}</span>
                  </div>
                  <p class="service-portrait-note">${esc(svc.desc)}</p>
                </a>
              </article>`;
            })
            .join('');
        }
      }

      if (Array.isArray(hp.testimoni) && hp.testimoni.length) {
        const tTrack = document.getElementById('testimonial-track');
        if (tTrack) {
          tTrack.innerHTML = hp.testimoni
            .slice(0, 10)
            .map(
              (t) => `
              <figure class="testimonial-card">
                <span class="testimonial-mark" aria-hidden="true">&ldquo;</span>
                <blockquote>${esc(t.quote)}</blockquote>
                <figcaption>
                  <strong>${esc(t.author)}</strong>
                  <span>${esc(t.role)}</span>
                </figcaption>
              </figure>`
            )
            .join('');
          if (typeof window.P28_INIT_TESTIMONIAL_SLIDER === 'function') {
            window.P28_INIT_TESTIMONIAL_SLIDER();
          }
        }
      }

      if (Array.isArray(hp.tim) && hp.tim.length) {
        const mobileStack = document.querySelector('#fasilitas .inext-mobile-stack');
        if (mobileStack) {
          mobileStack.innerHTML = hp.tim
            .map(
              (m) => `
              <article class="inext-mobile-card is-revealed">
                <div class="inext-preview-img-wrap">
                  <img src="${esc(m.img)}" alt="${esc(m.name)}" width="720" height="880" loading="lazy">
                </div>
                <div class="inext-mobile-footer">
                  <div>
                    <p class="inext-preview-company">${esc(m.name)}</p>
                    <p class="inext-preview-role">${esc(m.role)}</p>
                  </div>
                  <span class="inext-mobile-badge">P28</span>
                </div>
              </article>`
            )
            .join('');
        }
      }

      if (Array.isArray(hp.faq) && hp.faq.length) {
        const faqList = document.querySelector('#faq .faq-list');
        if (faqList) {
          faqList.innerHTML = hp.faq
            .map((item, i) => {
              const num = String(i + 1).padStart(2, '0');
              const isOpen = i === 0;
              return `
                <article class="faq-item${isOpen ? ' is-open' : ''}">
                  <button type="button" class="faq-trigger" aria-expanded="${isOpen ? 'true' : 'false'}">
                    <span class="faq-q-wrap"><span class="faq-num">${num}.</span><span>${esc(item.q)}</span></span>
                    <span class="faq-plus" aria-hidden="true">+</span>
                  </button>
                  <div class="faq-panel"${isOpen ? '' : ' hidden'}>
                    ${esc(item.a)}
                  </div>
                </article>`;
            })
            .join('');

          faqList.querySelectorAll('.faq-trigger').forEach((btn) => {
            btn.addEventListener('click', () => {
              const item = btn.closest('.faq-item');
              const panel = item ? item.querySelector('.faq-panel') : null;
              if (!item || !panel) return;
              const open = btn.getAttribute('aria-expanded') === 'true';
              btn.setAttribute('aria-expanded', String(!open));
              item.classList.toggle('is-open', !open);
              panel.hidden = open;
            });
          });
        }
      }

      if (hp.kontak) {
        const preTitle = document.getElementById('prefooter-title');
        const preSub = document.querySelector('.prefooter-sub');
        const officeAddr = document.querySelector('#kontak .office-addr');
        const officeWa = document.querySelector('#kontak .office-wa');
        const waBtns = document.querySelectorAll('a[href*="wa.me/"]');
        if (preTitle && hp.kontak.prefooterTitle) preTitle.textContent = hp.kontak.prefooterTitle;
        if (preSub && hp.kontak.prefooterSub) preSub.textContent = hp.kontak.prefooterSub;
        if (hp.kontak.prefooterBg) {
          const preBg = document.querySelector('.prefooter-bg');
          if (preBg) preBg.src = hp.kontak.prefooterBg;
        }
        if (hp.kontak.footerThumb) {
          const fThumb = document.querySelector('.footer-thumb-img');
          if (fThumb) fThumb.src = hp.kontak.footerThumb;
        }
        if (hp.kontak.logoSrc) {
          const bLogo = document.querySelector('.brand-logo-wide');
          if (bLogo) bLogo.src = hp.kontak.logoSrc;
        }
        if (officeAddr && hp.kontak.address) officeAddr.textContent = hp.kontak.address;
        if (officeWa && hp.kontak.phoneDisplay) officeWa.textContent = hp.kontak.phoneDisplay;
        if (hp.kontak.waNumber) {
          waBtns.forEach((a) => {
            const href = a.getAttribute('href') || '';
            a.setAttribute('href', href.replace(/wa\.me\/\d+/, `wa.me/${hp.kontak.waNumber}`));
          });
        }
      }
    }

    if (Array.isArray(data.rentals) && data.rentals.length) {
      const rentalGrid = document.querySelector('#sewa-alat .rental-vertical-grid');
      if (rentalGrid) {
        rentalGrid.innerHTML = data.rentals
          .map(
            (u) => `
            <article class="rental-vertical-card reveal-up is-visible">
              <div class="rental-img-wrap">
                <img src="${esc(u.img)}" alt="${esc(u.title)}" width="320" height="400" loading="lazy" decoding="async">
              </div>
              <div class="rental-body">
                <p class="rental-price">${esc(u.price || u.kicker)}</p>
                <h3 class="rental-title">${esc(u.title)}</h3>
                <p class="rental-desc">${esc(u.summary)}</p>
                <a href="sewa-detail.html?alat=${encodeURIComponent(u.id)}" class="btn-bildora btn-bildora-dark rental-btn">
                  <span>Sewa Alat</span>
                  <span class="btn-arrow" aria-hidden="true">&#8599;</span>
                </a>
              </div>
            </article>`
          )
          .join('');
      }
    }

    if (Array.isArray(data.articles) && data.articles.length) {
      const artGrid = document.querySelector('#artikel .articles-grid');
      if (artGrid) {
        artGrid.innerHTML = data.articles
          .slice(0, 4)
          .map(
            (a) => `
            <article class="article-card reveal-up is-visible">
              <a href="artikel-detail.html?slug=${encodeURIComponent(a.slug)}" class="article-card-link">
                <div class="article-img-wrap">
                  <img src="${esc(a.img)}" alt="${esc(a.title)}" width="600" height="400" loading="lazy" decoding="async">
                </div>
                <div class="article-body">
                  <p class="article-kicker">${esc(a.kicker)}</p>
                  <h3 class="article-title">${esc(a.title)}</h3>
                  <p class="article-excerpt">${esc(a.lead)}</p>
                </div>
              </a>
            </article>`
          )
          .join('');
      }
    }
  }

  function mapCatSlug(cat) {
    const c = String(cat || '').toUpperCase();
    if (c.includes('TELEMETRI')) return 'telemetri';
    if (c.includes('METODE')) return 'metode';
    if (c.includes('INSTRUMEN') || c.includes('ALAT')) return 'instrumen';
    return 'standar';
  }

  function applyArtikelIndex(data) {
    if (!Array.isArray(data.articles) || !data.articles.length) return;
    const grid = document.getElementById('bravelle-blog-grid') || document.querySelector('.bravelle-blog-grid');
    if (!grid) return;
    grid.innerHTML = data.articles
      .map((a) => {
        const cat = (a.category || 'STANDAR TEKNIS').trim();
        return `
        <article class="bravelle-card" data-cat="${esc(mapCatSlug(cat))}" data-tags="${esc(cat)}">
          <a href="artikel-detail.html?slug=${encodeURIComponent(a.slug)}">
            <div class="bravelle-card-img">
              <img src="${esc(a.img)}" alt="${esc(a.title)}" width="600" height="375" loading="lazy">
            </div>
            <div class="bravelle-card-body">
              <div class="bravelle-meta">
                <span>${esc(cat)}</span>
                <span>·</span>
                <span>${esc(a.readtime || '4 MENIT BACA')}</span>
              </div>
              <h2 class="bravelle-card-title">${esc(a.title)}</h2>
              <p class="bravelle-card-desc">${esc(a.lead)}</p>
              <span class="bravelle-readmore">Baca Artikel <span aria-hidden="true">&#8599;</span></span>
            </div>
          </a>
        </article>`;
      })
      .join('');
    if (typeof window.P28_REFRESH_ARTIKEL_FILTERS === 'function') {
      window.P28_REFRESH_ARTIKEL_FILTERS();
    }
  }

  function hydrate(data) {
    if (!data) return;
    window.P28_CMS_DATA = data;
    if (document.getElementById('hero')) {
      applyHomepage(data);
    }
    if (document.getElementById('ls-layanan-grid') && data.homepage && Array.isArray(data.homepage.layanan)) {
      const slugs = ['sensor-vibrasi', 'uji-getaran', 'akuisisi-shms'];
      document.getElementById('ls-layanan-grid').innerHTML = data.homepage.layanan
        .map((svc, i) => `
          <article class="service-portrait-card">
            <a href="layanan-detail.html?layanan=${encodeURIComponent(svc.slug || slugs[i] || 'sensor-vibrasi')}" class="service-card-link">
              <div class="service-portrait-img">
                <img src="${esc(svc.img)}" alt="${esc(svc.title)}" width="420" height="315" loading="lazy">
              </div>
              <div class="service-portrait-meta">
                <h3>${esc(svc.title)}</h3>
                <span>/${String(i + 1).padStart(2, '0')}</span>
              </div>
              <p class="service-portrait-note">${esc(svc.desc)}</p>
              <span class="bravelle-readmore">Detail Layanan <span aria-hidden="true">&#8599;</span></span>
            </a>
          </article>`)
        .join('');
    }
    if (document.getElementById('ls-sewa-grid') && Array.isArray(data.rentals)) {
      document.getElementById('ls-sewa-grid').innerHTML = data.rentals
        .map((u) => `
          <article class="rental-vertical-card">
            <div class="rental-img-wrap">
              <img src="${esc(u.img)}" alt="${esc(u.title)}" width="320" height="400" loading="lazy">
            </div>
            <div class="rental-body">
              <p class="rental-price">${esc(u.price || u.kicker)}</p>
              <h3 class="rental-title">${esc(u.title)}</h3>
              <p class="rental-desc">${esc(u.summary)}</p>
              <a href="sewa-detail.html?alat=${encodeURIComponent(u.id)}" class="btn-bildora btn-bildora-dark rental-btn">
                <span>Sewa Alat</span>
                <span class="btn-arrow" aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </article>`)
        .join('');
    }
    if (document.getElementById('bravelle-blog-grid') || document.querySelector('.bravelle-blog-grid')) {
      applyArtikelIndex(data);
    }
  }

  const stored = readStoredData();
  if (stored) {
    window.P28_CMS_DATA = stored;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => hydrate(stored));
    } else {
      hydrate(stored);
    }
  }

  window.P28_CMS_STORAGE_KEY = STORAGE_KEY;
  window.P28_CMS_APPLY = hydrate;
})();
