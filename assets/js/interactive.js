/* ==========================================================================
   CEMNT INTERACTIVE EDITION — Ultra-Smooth Bug-Free GPU Motion Engine
   - Zero 3D logo / zero floating cursor dots / zero reduced-motion lockouts
   - Pure native compositor scrolling + lightweight rAF translate3d parallax
   - Instant responsive touch + mouse interactions (Space Tour, Drink Lab, Menu)
   ========================================================================== */

(function () {
  const FINE_POINTER = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. DAY / NIGHT ARCHITECTURAL THEME SWITCH (08:00 AM ⇄ 11:00 PM)
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const savedTheme = localStorage.getItem('cemnt-theme') || 'day';
  htmlEl.setAttribute('data-theme', savedTheme);

  function syncThemeButtons() {
    const isNight = htmlEl.getAttribute('data-theme') === 'night';
    document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
      const label = btn.querySelector('.theme-toggle__label');
      if (label) label.textContent = isNight ? '23:00 Night' : '08:00 Day';
      btn.setAttribute('aria-pressed', String(isNight));
    });
  }

  document.querySelectorAll('[data-theme-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = htmlEl.getAttribute('data-theme') === 'night' ? 'day' : 'night';
      htmlEl.setAttribute('data-theme', next);
      localStorage.setItem('cemnt-theme', next);
      syncThemeButtons();
    });
  });
  syncThemeButtons();

  /* ------------------------------------------------------------------------
     2. FAST CSS GPU CURTAIN INTRO (once per session, safe fallback)
     ------------------------------------------------------------------------ */
  const curtain = document.getElementById('cemntCurtain');
  if (curtain) {
    if (sessionStorage.getItem('cemnt-intro-played') === '1') {
      curtain.classList.add('is-hidden');
    } else {
      sessionStorage.setItem('cemnt-intro-played', '1');
      requestAnimationFrame(() => curtain.classList.add('is-ready'));
      setTimeout(() => curtain.classList.add('is-leaving'), 460);
      setTimeout(() => curtain.classList.add('is-hidden'), 1080);
    }
  }

  /* ------------------------------------------------------------------------
     3. SILKY 120HZ NATIVE-SCROLL GPU PARALLAX (Zero wheel lag, zero reflow)
     ------------------------------------------------------------------------ */
  const heroWord = document.querySelector('.hero__ambient-word');
  const heroCenter = document.querySelector('.hero__center');
  const heroSection = document.querySelector('.hero');
  const parallaxImgs = Array.from(document.querySelectorAll('.about-split__media img, .closing-banner__bg')).map(img => ({
    img,
    wrap: img.parentElement
  }));

  let scrollTicking = false;
  function updateScrollEffects() {
    scrollTicking = false;
    const y = window.scrollY;
    const vh = window.innerHeight || 800;

    if (heroSection && y < vh * 1.15) {
      const p = Math.min(1, y / vh);
      if (heroWord) heroWord.style.transform = `translate3d(-50%, ${(-p * 56).toFixed(1)}px, 0)`;
      if (heroCenter) {
        heroCenter.style.transform = `translate3d(0, ${(p * 48).toFixed(1)}px, 0)`;
        heroCenter.style.opacity = String(Math.max(0.22, 1 - p * 0.8));
      }
    }

    for (const item of parallaxImgs) {
      const r = item.wrap.getBoundingClientRect();
      if (r.bottom > -80 && r.top < vh + 80) {
        const p = (vh - r.top) / (vh + r.height) - 0.5;
        item.img.style.transform = `translate3d(0, ${(p * 38).toFixed(1)}px, 0) scale(1.08)`;
      }
    }
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  }, { passive: true });
  updateScrollEffects();

  // Smooth anchor scrolling only when user clicks an in-page #link
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. INTERACTIVE ARCHITECTURAL HOTSPOT TOUR (Real Photos + Cobalt Pins)
     ------------------------------------------------------------------------ */
  const tourTabs = document.querySelectorAll('[data-tour-zone]');
  if (tourTabs.length) {
    const ZONES = {
      bar: {
        eyebrow: '01 / Ground Floor',
        title: 'The Concrete Brew Bar',
        desc: 'Poured-concrete counter built for precision—single-origin V60 pour-overs, slow-dripped Vietnamese phin coffees, and hand-whisked ceremonial matcha.',
        bestHour: '08:00 – 11:30 AM',
        seating: 'Bar + Bench',
        ctaLabel: 'Explore Menu',
        ctaHref: 'menu.html',
        hints: {
          '1': 'La Marzocco-style matte espresso bar dialing in daily single-origin lots.',
          '2': 'Dedicated V60 & Vietnamese phin station poured over crystal clear ice.'
        }
      },
      spiral: {
        eyebrow: '02 / Centerpiece',
        title: 'The Blue Spiral Staircase',
        desc: 'Our sculptural #0049AF cobalt steel spiral cuts straight through board-formed raw concrete walls—flooded with diagonal sunlight all morning.',
        bestHour: '09:30 AM – 01:00 PM',
        seating: 'Mezzanine Access',
        ctaLabel: 'Read Our Story',
        ctaHref: 'about.html',
        hints: {
          '1': 'Custom powder-coated cobalt steel spiral linking main bar to upper level.',
          '2': 'Natural north-east window grid casting crisp architectural shadows.'
        }
      },
      rooftop: {
        eyebrow: '03 / Upper Deck',
        title: 'Rooftop & Focus Room',
        desc: 'Step upstairs for sunlit communal concrete tables framed by blue steel windows, lush greenery, and a quiet setup built for pitches and meetings.',
        bestHour: '04:30 – 09:00 PM',
        seating: 'Groups & Meetings',
        ctaLabel: 'Reserve Setup',
        ctaHref: 'contact.html?inquiry=meeting',
        hints: {
          '1': 'Monolithic concrete table suited for founder syncs and presentations.',
          '2': 'Floor-to-ceiling cobalt steel framing opening toward rooftop greenery.'
        }
      },
      night: {
        eyebrow: '04 / After Dark',
        title: 'Vinyl & SCORCH Sessions',
        desc: 'When the sun drops, raw concrete transforms under cobalt architectural washes—hosting intimate listening nights, pop-ups, and community takeovers.',
        bestHour: '07:00 PM – 12:00 AM',
        seating: 'Standing + Lounge',
        ctaLabel: 'See Events',
        ctaHref: 'events.html',
        hints: {
          '1': 'Raw poured concrete DJ booth hosting vinyl & indie listening sessions.',
          '2': 'Cobalt architectural wall wash lighting up BNR Hills evenings.'
        }
      }
    };

    const slides = document.querySelectorAll('.tour-slide');
    const titleEl = document.getElementById('tourTitle');
    const eyeEl = document.getElementById('tourEyebrow');
    const descEl = document.getElementById('tourDesc');
    const hourEl = document.getElementById('tourHour');
    const seatEl = document.getElementById('tourSeat');
    const ctaEl = document.getElementById('tourCta');
    const hintEl = document.getElementById('tourHint');

    function animateSwap(el) {
      if (!el) return;
      el.classList.remove('is-anim-swap');
      void el.offsetWidth;
      el.classList.add('is-anim-swap');
    }

    function setZone(key) {
      const z = ZONES[key];
      if (!z) return;
      tourTabs.forEach(t => t.classList.toggle('is-active', t.dataset.tourZone === key));
      slides.forEach(s => s.classList.toggle('is-active', s.dataset.zone === key));
      if (eyeEl) eyeEl.textContent = z.eyebrow;
      if (titleEl) titleEl.textContent = z.title;
      if (descEl) descEl.textContent = z.desc;
      if (hourEl) hourEl.textContent = z.bestHour;
      if (seatEl) seatEl.textContent = z.seating;
      if (ctaEl) {
        ctaEl.textContent = z.ctaLabel;
        ctaEl.href = z.ctaHref;
      }
      if (hintEl) hintEl.textContent = z.hints['1'];
      animateSwap(document.querySelector('.tour-panel__body'));
      document.querySelectorAll('.hotspot').forEach(p => {
        p.classList.toggle('is-active', p.dataset.zone === key && p.dataset.pin === '1');
      });
    }

    tourTabs.forEach(tab => tab.addEventListener('click', () => setZone(tab.dataset.tourZone)));
    document.querySelectorAll('.hotspot').forEach(pin => {
      pin.addEventListener('click', () => {
        const z = ZONES[pin.dataset.zone];
        if (!z) return;
        document.querySelectorAll(`.hotspot[data-zone="${pin.dataset.zone}"]`).forEach(p => {
          p.classList.toggle('is-active', p === pin);
        });
        if (hintEl) {
          hintEl.textContent = z.hints[pin.dataset.pin] || '';
          animateSwap(hintEl);
        }
      });
    });

    setZone('bar');
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE "FIND YOUR POUR" DRINK LAB
     ------------------------------------------------------------------------ */
  const labResult = document.getElementById('labResult');
  if (labResult) {
    const state = { vibe: 'focus', temp: 'iced', boost: 'coffee' };
    const labBody = labResult.querySelector('.lab-result__body');

    const MATCHES = {
      coldbrew: {
        name: '18-Hour Black Cold Brew',
        price: '₹240',
        badge: 'Zero-Rush Focus',
        image: 'assets/images/menu-coldbrew.jpg',
        desc: 'Steeped slow for eighteen hours and served over a single block of crystal-clear ice. Clean cacao notes, zero harshness.',
        bars: { Body: 78, Sweetness: 18, Brightness: 64, Kick: 92 }
      },
      vietnamese: {
        name: 'Vietnamese Phin Iced Coffee',
        price: '₹270',
        badge: 'Crowd Bestseller',
        image: 'assets/images/menu-vietnamese.jpg',
        desc: 'Bold dark-roast extraction slow-dripped over silky sweetened condensed milk and dense clear ice.',
        bars: { Body: 95, Sweetness: 76, Brightness: 38, Kick: 90 }
      },
      matcha: {
        name: 'Ceremonial Matcha Latte',
        price: '₹320',
        badge: 'Calm Focus',
        image: 'assets/images/menu-matcha-cloud.jpg',
        desc: 'First-harvest Uji matcha whisked to order and swirled over cold milk—sustained energy with zero espresso jitter.',
        bars: { Body: 70, Sweetness: 36, Brightness: 72, Kick: 62 }
      },
      strawberry: {
        name: 'Strawberry Matcha Layered',
        price: '₹340',
        badge: 'Seasonal Drop',
        image: 'assets/images/menu-strawberry-matcha.jpg',
        desc: 'Ruby house strawberry compote layered beneath chilled milk and bright emerald ceremonial matcha.',
        bars: { Body: 68, Sweetness: 74, Brightness: 86, Kick: 58 }
      },
      croissant: {
        name: 'Cultured Butter Croissant + Pour-Over',
        price: '₹470',
        badge: 'Morning Ritual',
        image: 'assets/images/menu-croissant.jpg',
        desc: 'Three-day fermented golden lamination paired with a clean single-origin V60 for unhurried mornings.',
        bars: { Body: 82, Sweetness: 44, Brightness: 68, Kick: 54 }
      },
      tartine: {
        name: 'Sourdough Avocado Tartine',
        price: '₹360',
        badge: 'Reset Plate',
        image: 'assets/images/menu-sourdough.jpg',
        desc: 'Country sourdough with smashed avocado, poached egg, microgreens, and chili oil—built for long afternoons.',
        bars: { Body: 88, Sweetness: 14, Brightness: 78, Kick: 25 }
      }
    };

    function pickDrink() {
      if (state.boost === 'matcha') {
        return state.vibe === 'sweet' ? MATCHES.strawberry : MATCHES.matcha;
      }
      if (state.boost === 'functional') {
        return state.vibe === 'reset' ? MATCHES.tartine : state.vibe === 'sweet' ? MATCHES.strawberry : MATCHES.croissant;
      }
      if (state.vibe === 'sweet' || state.vibe === 'night') return MATCHES.vietnamese;
      if (state.temp === 'hot') return MATCHES.croissant;
      return state.vibe === 'focus' ? MATCHES.coldbrew : MATCHES.vietnamese;
    }

    function renderMatch() {
      const m = pickDrink();
      labResult.classList.add('is-updating');
      setTimeout(() => {
        document.getElementById('labImg').src = m.image;
        document.getElementById('labImg').alt = m.name;
        document.getElementById('labBadge').textContent = m.badge;
        document.getElementById('labTitle').textContent = m.name;
        document.getElementById('labPrice').textContent = m.price;
        document.getElementById('labDesc').textContent = m.desc;

        const barsWrap = document.getElementById('labBars');
        barsWrap.innerHTML = Object.entries(m.bars).map(([k, v]) => `
          <div class="lab-bar">
            <div class="lab-bar__top"><span>${k}</span><span>${v}%</span></div>
            <div class="lab-bar__track"><div class="lab-bar__fill" style="width:${v}%"></div></div>
          </div>
        `).join('');

        const wa = document.getElementById('labWhatsApp');
        if (wa) {
          wa.href = `https://wa.me/918019047383?text=${encodeURIComponent(`Hi CEMNT! My Drink Lab match is "${m.name}" (${m.price}).`)}`;
        }
        labResult.classList.remove('is-updating');
        if (labBody) {
          labBody.classList.remove('is-anim-swap');
          void labBody.offsetWidth;
          labBody.classList.add('is-anim-swap');
        }
      }, 120);
    }

    document.querySelectorAll('[data-lab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const group = btn.dataset.lab;
        state[group] = btn.dataset.value;
        document.querySelectorAll(`[data-lab="${group}"]`).forEach(b => b.classList.toggle('is-active', b === btn));
        renderMatch();
      });
    });

    renderMatch();
  }

  /* ------------------------------------------------------------------------
     6. rAF-THROTTLED SOFT 2.5D TILT & GPU SHEEN (Desktop mouse only)
     ------------------------------------------------------------------------ */
  if (FINE_POINTER) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      let glare = card.querySelector('.tilt-glare');
      if (!glare) {
        glare = document.createElement('div');
        glare.className = 'tilt-glare';
        card.appendChild(glare);
      }

      let rafId = null;
      let latestE = null;

      card.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') card.classList.add('is-tilting');
      });
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        latestE = e;
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          rafId = null;
          if (!latestE) return;
          const r = card.getBoundingClientRect();
          const px = (latestE.clientX - r.left) / r.width;
          const py = (latestE.clientY - r.top) / r.height;
          const rotY = (px - 0.5) * 6.5;
          const rotX = (0.5 - py) * 5;
          card.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.01,1.01,1.01)`;
          const gx = (px - 0.5) * 48;
          const gy = (py - 0.5) * 48;
          glare.style.transform = `translate3d(${gx.toFixed(1)}%, ${gy.toFixed(1)}%, 0)`;
        });
      });
      card.addEventListener('pointerleave', () => {
        latestE = null;
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        card.classList.remove('is-tilting');
        card.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. EDITORIAL HOVER-REVEAL MENU LIST (menu.html — desktop hover + mobile tap)
     ------------------------------------------------------------------------ */
  const edList = document.getElementById('editorialList');
  if (edList && window.CEMNT_DATA) {
    const items = window.CEMNT_DATA.menuItems.slice(0, 6);
    const pImg = document.getElementById('edPrevImg');
    const pName = document.getElementById('edPrevName');
    const pDesc = document.getElementById('edPrevDesc');
    const pNotes = document.getElementById('edPrevNotes');

    edList.innerHTML = items.map((it, idx) => `
      <button type="button" class="editorial-row ${idx === 0 ? 'is-preview' : ''}" data-ed-idx="${idx}">
        <span class="editorial-row__idx">0${idx + 1}</span>
        <span>
          <span class="editorial-row__name">${it.name}</span>
          <span class="editorial-row__sub">${it.unit} · ${it.notes}</span>
        </span>
        <span class="editorial-row__price">${it.price}</span>
      </button>
    `).join('');

    function preview(i) {
      const it = items[i];
      if (!it || !pImg) return;
      edList.querySelectorAll('.editorial-row').forEach((r, idx) => r.classList.toggle('is-preview', idx === i));
      pImg.src = it.image;
      pImg.alt = it.name;
      pName.textContent = `${it.name} — ${it.price}`;
      pDesc.textContent = it.description;
      pNotes.textContent = it.notes;
    }

    edList.querySelectorAll('.editorial-row').forEach(btn => {
      const idx = Number(btn.dataset.edIdx);
      btn.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') preview(idx);
      });
      btn.addEventListener('click', () => {
        preview(idx);
        const it = items[idx];
        const cardMatch = document.querySelector(`[data-item-id="${it.id}"]`);
        if (cardMatch) cardMatch.click();
      });
    });

    preview(0);
  }
})();
