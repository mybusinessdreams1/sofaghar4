/* SOFA GHAR — browser-only interactions. No API, backend or external library. */
(() => {
  'use strict';
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  const closeMenu = (returnFocus = false) => {
    if (!toggle || !nav) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    if (returnFocus) toggle.focus();
  };
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      nav.classList.toggle('is-open', open);
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeMenu()));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
    });
    document.addEventListener('click', e => {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) closeMenu();
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 960) closeMenu(); });
  }

  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-category]')];
  const filterStatus = document.querySelector('.filter-status');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const wanted = button.dataset.filter;
    filterButtons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    let shown = 0;
    cards.forEach(card => {
      const visible = wanted === 'all' || card.dataset.category === wanted;
      card.hidden = !visible;
      if (visible) shown++;
    });
    if (filterStatus) filterStatus.textContent = wanted === 'all'
      ? `Showing all ${shown} sofa styles`
      : `Showing ${button.textContent.trim()} designs`;
  }));

  const form = document.querySelector('#config-form');
  if (!form) return;
  const allowed = {
    style: ['2-Seater', '3-Seater', 'L-Shape', 'U-Shape', 'Sofa-cum-Bed', 'Recliner'],
    fabric: ['Velvet', 'Leatherette', 'Suede', 'Cotton', 'Jute'],
    colour: ['Royal Blue', 'Grey', 'Beige', 'Brown', 'Emerald Green'],
    base: ['Wooden', 'Metal']
  };
  const images = {
    '2-Seater': '2-seater', '3-Seater': '3-seater', 'L-Shape': 'l-shape',
    'U-Shape': 'u-shape', 'Sofa-cum-Bed': 'sofa-cum-bed', 'Recliner': 'recliner'
  };
  const storageKey = 'sofa-ghar:preferences';
  let saved = {};
  try {
    const parsed = JSON.parse(sessionStorage.getItem(storageKey) || '{}');
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) saved = parsed;
  } catch { /* Preferences still work when storage is blocked or corrupted. */ }
  const params = new URLSearchParams(window.location.search);
  Object.entries(allowed).forEach(([key, values]) => {
    let value = values.includes(saved[key]) ? saved[key] : values[0];
    if (params.has(key) && values.includes(params.get(key))) value = params.get(key);
    if (key === 'style') form.elements.namedItem(key).value = value;
    else {
      [...form.querySelectorAll(`input[name="${key}"]`)].forEach(input => { input.checked = input.value === value; });
    }
  });
  const image = document.querySelector('#config-image');
  const previewName = document.querySelector('#preview-name');
  const quote = document.querySelector('#quote-link');
  const update = () => {
    const data = Object.fromEntries(new FormData(form).entries());
    Object.entries(allowed).forEach(([key, values]) => {
      if (!values.includes(data[key])) data[key] = values[0];
      const summary = document.querySelector(`[data-summary="${key}"]`);
      if (summary) summary.textContent = data[key];
    });
    const nextImage = `assets/images/${images[data.style]}.webp`;
    if (image && image.getAttribute('src') !== nextImage) image.src = nextImage;
    if (image) image.alt = `${data.style} sofa design inspiration`;
    if (previewName) previewName.textContent = data.style;
    const message = [
      'Hello SOFA GHAR, I would like a sofa quotation.',
      `Style: ${data.style}`, `Fabric: ${data.fabric}`,
      `Colour: ${data.colour}`, `Legs/Base: ${data.base}`,
      'Please share the available options and quotation.'
    ].join('\n');
    if (quote) quote.href = 'https://wa.me/919987750024?text=' + encodeURIComponent(message);
    try { sessionStorage.setItem(storageKey, JSON.stringify(data)); } catch { /* Optional persistence. */ }
  };
  form.addEventListener('change', update);
  form.addEventListener('submit', event => { event.preventDefault(); update(); if (quote) quote.click(); });
  update();
})();
