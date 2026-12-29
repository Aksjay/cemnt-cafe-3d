/* ==========================================================================
   CEMNT — Shared Interactions (Nav, Hero Slider, Menu Filter, Drawer, Forms)
   Zero-dependency vanilla JS — fast, static-host friendly, 100% free
   ========================================================================== */

(function () {
  const DATA = window.CEMNT_DATA;

  // --- Mobile Drawer ---
  const drawer = document.getElementById('mobileDrawer');
  const openBtns = document.querySelectorAll('[data-open-nav]');
  const closeBtns = document.querySelectorAll('[data-close-nav]');

  function setNavOpen(open) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  openBtns.forEach(btn => btn.addEventListener('click', () => setNavOpen(true)));
  closeBtns.forEach(btn => btn.addEventListener('click', () => setNavOpen(false)));

  // --- Homepage Reveal Header & Floating TOP Pill ---
  const revealHeader = document.querySelector('.site-header--reveal');
  const topPill = document.getElementById('topPill');

  function handleScroll() {
    const y = window.scrollY;
    if (revealHeader) {
      revealHeader.classList.toggle('is-visible', y > Math.min(window.innerHeight * 0.72, 520));
    }
    if (topPill) {
      topPill.classList.toggle('is-visible', y > 420);
    }
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (topPill) {
    topPill.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // --- Scroll Reveal Observer ---
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-in'));
  }

  // --- Hero Slider (Homepage) ---
  const slides = document.querySelectorAll('.hero__slide');
  const dots = document.querySelectorAll('.hero__dot');
  if (slides.length > 1) {
    let idx = 0;
    let timer;

    function goToSlide(next) {
      slides[idx].classList.remove('is-active');
      if (dots[idx]) dots[idx].classList.remove('is-active');
      idx = (next + slides.length) % slides.length;
      slides[idx].classList.add('is-active');
      if (dots[idx]) dots[idx].classList.add('is-active');
    }

    function startTimer() {
      clearInterval(timer);
      timer = setInterval(() => goToSlide(idx + 1), 5200);
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goToSlide(i);
        startTimer();
      });
    });

    startTimer();
  }

  // --- Reel Gallery Lightbox (Homepage) ---
  const lightbox = document.getElementById('reelLightbox');
  if (lightbox && DATA) {
    const lbImg = document.getElementById('lbImg');
    const lbTitle = document.getElementById('lbTitle');
    const lbDesc = document.getElementById('lbDesc');
    const lbClose = document.getElementById('lbClose');

    document.querySelectorAll('[data-reel]').forEach(btn => {
      btn.addEventListener('click', () => {
        const reel = DATA.reels.find(r => r.id === btn.dataset.reel);
        if (!reel) return;
        lbImg.src = reel.image;
        lbImg.alt = reel.title;
        lbTitle.textContent = reel.title;
        lbDesc.textContent = reel.caption;
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      });
    });

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    }
    lbClose?.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // --- Menu Page Showcase Renderer (NO CART) ---
  const menuContainer = document.getElementById('menuContainer');
  if (menuContainer && DATA) {
    const catTabsWrap = document.getElementById('catTabs');
    const searchInput = document.getElementById('menuSearch');
    const dietSelect = document.getElementById('dietFilter');
    const qvDrawer = document.getElementById('quickView');
    const qvBackdrop = qvDrawer?.querySelector('.drawer__backdrop');
    const qvClose = qvDrawer?.querySelector('.drawer__close');

    const params = new URLSearchParams(window.location.search);
    let activeCat = params.get('cat') || 'all';
    if (!DATA.menuCategories.some(c => c.id === activeCat)) activeCat = 'all';

    // Build category tabs
    if (catTabsWrap) {
      catTabsWrap.innerHTML = DATA.menuCategories.map(cat =>
        `<button class="cat-tab ${cat.id === activeCat ? 'is-active' : ''}" data-cat="${cat.id}" type="button">${cat.label}</button>`
      ).join('');
      catTabsWrap.querySelectorAll('.cat-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.cat;
          catTabsWrap.querySelectorAll('.cat-tab').forEach(b => b.classList.toggle('is-active', b === btn));
          renderMenu();
        });
      });
    }

    function openQuickView(item) {
      if (!qvDrawer) return;
      document.getElementById('qvImg').src = item.image;
      document.getElementById('qvImg').alt = item.name;
      document.getElementById('qvTitle').textContent = item.name;
      document.getElementById('qvPrice').textContent = item.price;
      document.getElementById('qvDesc').textContent = item.description;
      document.getElementById('qvUnit').textContent = item.unit;
      document.getElementById('qvNotes').textContent = item.notes;
      document.getElementById('qvBase').textContent = item.base;

      const tagEl = document.getElementById('qvTag');
      tagEl.className = `tag tag--${item.tagStyle || 'cobalt'}`;
      tagEl.textContent = item.tag;

      const dietEl = document.getElementById('qvDiet');
      dietEl.className = item.diet === 'nonveg' ? 'diet-mark diet-mark--nonveg' : 'diet-mark';

      const waMsg = encodeURIComponent(`Hi CEMNT! I'd like to ask about "${item.name}" (${item.price}) from your menu.`);
      const waBtn = document.getElementById('qvWhatsApp');
      if (waBtn) {
        waBtn.href = `https://wa.me/${DATA.brand.whatsappNumber}?text=${waMsg}`;
      }

      qvDrawer.classList.add('is-open');
      qvDrawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeQuickView() {
      if (!qvDrawer) return;
      qvDrawer.classList.remove('is-open');
      qvDrawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    qvBackdrop?.addEventListener('click', closeQuickView);
    qvClose?.addEventListener('click', closeQuickView);

    function renderMenu() {
      const q = (searchInput?.value || '').trim().toLowerCase();
      const diet = dietSelect?.value || 'all';

      const filtered = DATA.menuItems.filter(item => {
        const matchCat = activeCat === 'all' || item.category === activeCat;
        const matchDiet =
          diet === 'all' ||
          (diet === 'veg' && item.diet === 'veg') ||
          (diet === 'matcha' && (item.category === 'matcha' || item.name.toLowerCase().includes('matcha'))) ||
          (diet === 'seasonal' && item.category === 'seasonal');
        const matchQ =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.notes.toLowerCase().includes(q);
        return matchCat && matchDiet && matchQ;
      });

      if (!filtered.length) {
        menuContainer.innerHTML = `
          <div class="menu-empty">
            <h3 style="font-family:var(--font-display);text-transform:uppercase;margin-bottom:0.5rem;">No items matched</h3>
            <p style="color:var(--slate);font-size:0.92rem;">Try clearing your search or switching back to all categories.</p>
          </div>`;
        return;
      }

      const featured = filtered.filter(i => i.featured);
      const ledger = filtered.filter(i => !i.featured);

      let html = '';

      if (featured.length) {
        html += `
          <section class="menu-group">
            <div class="menu-group__head">
              <h2>${activeCat === 'all' ? 'Signature Visuals' : DATA.menuCategories.find(c => c.id === activeCat).label}</h2>
              <span>${featured.length} ${featured.length === 1 ? 'pour' : 'featured'}</span>
            </div>
            <div class="menu-grid">
              ${featured.map(item => `
                <button type="button" class="menu-card" data-item-id="${item.id}" aria-label="View details for ${item.name}">
                  <div class="menu-card__img">
                    <img src="${item.image}" alt="${item.name}" loading="lazy">
                    <span class="tag tag--${item.tagStyle || 'cobalt'} menu-card__badge">${item.tag}</span>
                  </div>
                  <div class="menu-card__body">
                    <div class="menu-card__title-row">
                      <h3 class="menu-card__title">${item.name}</h3>
                      <span class="menu-card__price">${item.price}</span>
                    </div>
                    <p class="menu-card__desc">${item.description}</p>
                    <div class="menu-card__foot">
                      <span style="display:inline-flex;align-items:center;gap:0.4rem;">
                        <span class="${item.diet === 'nonveg' ? 'diet-mark diet-mark--nonveg' : 'diet-mark'}" aria-hidden="true"></span>
                        ${item.unit}
                      </span>
                      <span class="menu-card__view">Details →</span>
                    </div>
                  </div>
                </button>
              `).join('')}
            </div>
          </section>`;
      }

      if (ledger.length) {
        html += `
          <section class="menu-group">
            <div class="menu-group__head">
              <h2>${activeCat === 'all' ? 'Full Counter Board' : 'More From This Bar'}</h2>
              <span>${ledger.length} ${ledger.length === 1 ? 'item' : 'items'}</span>
            </div>
            <div class="counter-board">
              ${ledger.map(item => `
                <button type="button" class="board-row" data-item-id="${item.id}" aria-label="View details for ${item.name}">
                  <div class="board-row__top">
                    <span class="board-row__title">
                      <span class="${item.diet === 'nonveg' ? 'diet-mark diet-mark--nonveg' : 'diet-mark'}" aria-hidden="true"></span>
                      ${item.name}
                    </span>
                    <span class="board-row__price">${item.price}</span>
                  </div>
                  <p class="board-row__desc">${item.description}</p>
                  <div class="board-row__meta">
                    <span>${item.unit} · ${item.tag}</span>
                    <span style="color:var(--ink);font-weight:600;">Details →</span>
                  </div>
                </button>
              `).join('')}
            </div>
          </section>`;
      }

      menuContainer.innerHTML = html;

      menuContainer.querySelectorAll('[data-item-id]').forEach(card => {
        card.addEventListener('click', () => {
          const item = DATA.menuItems.find(i => i.id === card.dataset.itemId);
          if (item) openQuickView(item);
        });
      });
    }

    searchInput?.addEventListener('input', renderMenu);
    dietSelect?.addEventListener('change', renderMenu);
    renderMenu();
  }

  // --- Events Page Filter ---
  const eventsGrid = document.getElementById('eventsGrid');
  if (eventsGrid && DATA) {
    const evTabs = document.querySelectorAll('[data-event-cat]');
    function renderEvents(cat) {
      const items = DATA.events.filter(ev => cat === 'all' || ev.category === cat);
      eventsGrid.innerHTML = items.map(ev => `
        <article class="event-card">
          <div class="event-card__media">
            <img src="${ev.image}" alt="${ev.title}" loading="lazy">
            <span class="tag tag--${ev.badgeStyle} event-card__tag">${ev.badge}</span>
          </div>
          <div class="event-card__body">
            <span class="event-card__date">${ev.date}</span>
            <h3>${ev.title}</h3>
            <p>${ev.summary}</p>
            <div class="event-card__foot">
              <span>${ev.location}</span>
              <a href="contact.html?inquiry=event" style="color:var(--cobalt);font-weight:600;">Inquire →</a>
            </div>
          </div>
        </article>
      `).join('');
    }
    evTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        evTabs.forEach(t => t.classList.toggle('is-active', t === tab));
        renderEvents(tab.dataset.eventCat);
      });
    });
    renderEvents('all');
  }

  // --- Contact & Space Booking Form (Free WhatsApp / Mailto Flow) ---
  const inquiryForm = document.getElementById('inquiryForm');
  if (inquiryForm && DATA) {
    const params = new URLSearchParams(window.location.search);
    const typeSelect = document.getElementById('inquiryType');
    const statusBox = document.getElementById('formStatus');

    const preselect = params.get('inquiry');
    if (preselect && typeSelect) {
      const map = {
        rooftop: 'Rooftop Table Booking',
        meeting: 'Meeting / Presentation Setup',
        event: 'Private Event / Pop-Up',
        space: 'Meeting / Presentation Setup'
      };
      if (map[preselect]) typeSelect.value = map[preselect];
    }

    inquiryForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('inqName').value.trim();
      const phone = document.getElementById('inqPhone').value.trim();
      const email = document.getElementById('inqEmail').value.trim();
      const type = typeSelect.value;
      const date = document.getElementById('inqDate').value;
      const msg = document.getElementById('inqMessage').value.trim();

      const text = [
        `Hi CEMNT (${type})`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        email ? `Email: ${email}` : '',
        date ? `Preferred Date: ${date}` : '',
        `Details: ${msg}`
      ].filter(Boolean).join('\n');

      const waUrl = `https://wa.me/${DATA.brand.whatsappNumber}?text=${encodeURIComponent(text)}`;
      if (statusBox) {
        statusBox.classList.add('is-visible');
        statusBox.innerHTML = `Message prepared! Opening WhatsApp to send directly to <strong>${DATA.brand.phoneDisplay}</strong>. If it doesn't open automatically, <a href="${waUrl}" target="_blank" rel="noopener" style="color:var(--cobalt);font-weight:600;text-decoration:underline;">click here</a> or email <a href="mailto:${DATA.brand.email}?subject=${encodeURIComponent('CEMNT Inquiry: ' + type)}&body=${encodeURIComponent(text)}" style="color:var(--cobalt);font-weight:600;text-decoration:underline;">${DATA.brand.email}</a>.`;
      }
      window.open(waUrl, '_blank', 'noopener');
    });
  }

  // --- ESC closes drawers / lightbox ---
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      setNavOpen(false);
      document.getElementById('quickView')?.classList.remove('is-open');
      document.getElementById('reelLightbox')?.classList.remove('is-open');
      document.body.style.overflow = '';
    }
  });
})();
