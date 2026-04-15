(function initStickyNav() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;

  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true }); 
})();


(function initMobileMenu() {
  const nav        = document.getElementById('main-nav');
  const hamburger  = document.querySelector('.nav__hamburger');
  if (!nav || !hamburger) return;

  hamburger.addEventListener('click', function () {
    const isOpen = nav.classList.toggle('nav-open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('.nav__links a').forEach(function (link) {
    link.addEventListener('click', function () {
      nav.classList.remove('nav-open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('nav-open')) {
      nav.classList.remove('nav-open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.focus();
    }
  });
})();


(function setActiveNavLink() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__links a').forEach(function (link) {
    const linkPage = link.getAttribute('href');
    if (linkPage === currentPage) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
})();


(function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;


  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 }); 

  elements.forEach(function (el) { observer.observe(el); });
})();


(function initAccordion() {
  const triggers = document.querySelectorAll('.accordion__trigger');
  if (!triggers.length) return;

  triggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const expanded  = trigger.getAttribute('aria-expanded') === 'true';
      const panelId   = trigger.getAttribute('aria-controls');
      const panel     = document.getElementById(panelId);

      trigger.setAttribute('aria-expanded', String(!expanded));

      if (!expanded) {
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        panel.style.maxHeight = '0';
      }
    });
  });
})();


(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let valid = true;

    function validateField(id, test, message) {
      const group = document.getElementById(id + '-group');
      const field = document.getElementById(id);
      const msg   = group ? group.querySelector('.error-msg') : null;

      if (!group || !field) return;

      if (!test(field.value)) {
        group.classList.add('has-error');
        field.classList.add('error');
        if (msg) msg.textContent = message;
        valid = false;
      } else {
        group.classList.remove('has-error');
        field.classList.remove('error');
      }
    }

    validateField('name',    function (v) { return v.trim().length >= 2; },       'Please enter your full name.');
    validateField('email',   function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }, 'Please enter a valid email address.');
    validateField('message', function (v) { return v.trim().length >= 10; },      'Message must be at least 10 characters.');

    if (valid) {
      form.style.display = 'none';
      const success = document.getElementById('form-success');
      if (success) success.style.display = 'block';
    }
  });

  form.querySelectorAll('input, textarea').forEach(function (field) {
    field.addEventListener('input', function () {
      const group = field.closest('.form-group');
      if (group) {
        group.classList.remove('has-error');
        field.classList.remove('error');
      }
    });
  });
})();


(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);

      const el      = entry.target;
      const target  = parseFloat(el.dataset.count);
      const suffix  = el.dataset.suffix || '';
      const prefix  = el.dataset.prefix || '';
      const duration = 1800;
      const start    = performance.now();

      function update(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        const current  = Math.round(eased * target);
        el.textContent = prefix + current + suffix;
        if (progress < 1) requestAnimationFrame(update);
      }

      requestAnimationFrame(update);
    });
  }, { threshold: 0.3 });

  counters.forEach(function (el) { observer.observe(el); });
})();


(function initLightbox() {
  const galleryImages = document.querySelectorAll('.gallery__item img');
  if (!galleryImages.length) return;

  const overlay = document.createElement('div');
  overlay.id = 'lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Image lightbox');
  overlay.style.cssText = [
    'display:none', 'position:fixed', 'inset:0', 'z-index:9000',
    'background:rgba(0,0,0,0.88)', 'align-items:center',
    'justify-content:center', 'padding:32px', 'cursor:zoom-out'
  ].join(';');

  const img = document.createElement('img');
  img.style.cssText = 'max-width:90vw;max-height:90vh;border-radius:12px;box-shadow:0 24px 80px rgba(0,0,0,0.6)';
  img.alt = '';

  const closeBtn = document.createElement('button');
  closeBtn.innerHTML = '&times;';
  closeBtn.setAttribute('aria-label', 'Close lightbox');
  closeBtn.style.cssText = [
    'position:absolute', 'top:20px', 'right:24px',
    'background:rgba(255,255,255,0.12)', 'border:none',
    'color:#fff', 'font-size:2rem', 'cursor:pointer',
    'width:44px', 'height:44px', 'border-radius:50%',
    'display:flex', 'align-items:center', 'justify-content:center'
  ].join(';');

  overlay.appendChild(img);
  overlay.appendChild(closeBtn);
  document.body.appendChild(overlay);

  function openLightbox(src, alt) {
    img.src = src;
    img.alt = alt || '';
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeLightbox() {
    overlay.style.display = 'none';
    document.body.style.overflow = '';
  }

  galleryImages.forEach(function (image) {
    image.style.cursor = 'zoom-in';
    image.addEventListener('click', function () {
      openLightbox(image.src, image.alt);
    });
    image.setAttribute('tabindex', '0');
    image.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') openLightbox(image.src, image.alt);
    });
  });

  overlay.addEventListener('click', closeLightbox);
  closeBtn.addEventListener('click', function (e) { e.stopPropagation(); closeLightbox(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay.style.display === 'flex') closeLightbox();
  });
})();


(function setYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
