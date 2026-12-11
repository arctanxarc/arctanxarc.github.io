'use strict';
(() => {
  const isBlog = document.documentElement.dataset.themeScope === 'blog';
  const allowed = ['plum', 'orchid', 'bamboo', 'chrysanthemum'];
  const sections = window.BlogSections;
  const params = new URLSearchParams(location.search);
  const query = params.get('theme');
  const category = sections?.category(params.get('category'));
  const articleSection = /article/.test(location.pathname) ? sections?.articleSections[params.get('post')] : null;
  let saved = 'bamboo';
  try { saved = localStorage.getItem('arctanx-theme') || saved; } catch (_) {}
  let current = articleSection || category?.section || (allowed.includes(query) ? query : allowed.includes(saved) ? saved : 'bamboo');
  document.documentElement.dataset.theme = isBlog ? current : 'academic';
  const root = document.documentElement;
  const colors = {plum:'#f5eeec',orchid:'#edf3f8',bamboo:'#edf2e9',chrysanthemum:'#f5f0e3'};
  // Theme and paper cover are set in the head, before the first rendered frame.
  let arrival = null;
  try {
    arrival = JSON.parse(sessionStorage.getItem('botanical-arrival') || 'null');
    sessionStorage.removeItem('botanical-arrival');
  } catch (_) {}
  if (arrival && Date.now()-arrival.time < 5000 && arrival.theme === current && isBlog) {
    root.style.setProperty('--navigation-paper', colors[current]);
    root.dataset.navigationCover = 'holding';
  }
  const backgrounds = isBlog ? [`assets/art/ai-${current}-primary.webp`,`assets/art/ai-${current}-secondary.webp`] : ['assets/profile/seaside.webp'];
  backgrounds.forEach(asset => {
    const href = new URL(asset, document.currentScript.src).href;
    // Home declares its critical images before any blocking scripts.
    if ([...document.querySelectorAll('link[rel="preload"][as="image"]')].some(link => link.href === href)) return;
    const link = document.createElement('link');link.rel='preload';link.as='image';link.href=href;
    document.head.append(link);
  });
  // Content is already initialized by deferred scripts at DOMContentLoaded.
  // Backgrounds are preloaded separately; never hide ready text waiting for images.
  document.addEventListener('DOMContentLoaded', () => {
    if (!root.hasAttribute('data-navigation-cover')) return;
    requestAnimationFrame(() => {
      root.dataset.navigationCover='leaving';
      setTimeout(() => root.removeAttribute('data-navigation-cover'),110);
    });
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) root.removeAttribute('data-navigation-cover');
  });

  function updateLinks() {
    document.querySelectorAll('a[href]').forEach(link => {
      if (link.hasAttribute('data-section-link') || link.hasAttribute('data-category')) return;
      const raw = link.getAttribute('href');
      if (!raw || raw.startsWith('#')) return;
      const url = new URL(raw, location.href);
      const base = new URL('./', location.href).pathname;
      if (url.origin !== location.origin || !url.pathname.startsWith(base) || !url.pathname.endsWith('.html')) return;
      const target = url.pathname.split('/').pop();
      if (/^article(-letter|-fresh)?\.html$/.test(target)) {
        url.searchParams.set('theme', sections?.articleSections[url.searchParams.get('post')] || current);
      } else if (/^blog(-letter|-fresh)?\.html$/.test(target)) {
        url.searchParams.set('theme', current);
      } else url.searchParams.delete('theme');
      link.href = url.href;
    });
  }
  function apply(next, changeUrl) {
    if (!allowed.includes(next)) return;
    current = next;
    document.documentElement.dataset.theme = next;
    document.querySelectorAll('[data-theme-choice]').forEach(control => {
      const selected = control.dataset.themeChoice === next;
      if (control.tagName === 'A') {
        if (selected) control.setAttribute('aria-current', 'page');
        else control.removeAttribute('aria-current');
      } else control.setAttribute('aria-pressed', String(selected));
    });
    try { localStorage.setItem('arctanx-theme', next); } catch (_) {}
    if (changeUrl) {
      const url = new URL(location.href);
      url.searchParams.set('theme', next);
      history.replaceState(null, '', url);
    }
    updateLinks();
    document.dispatchEvent(new CustomEvent('blog-theme-change', {detail: {theme: next}}));
  }
  window.BlogTheme = {
    switchSection(next, href) {
      const url = new URL(href, location.href);
      if (document.body.dataset.page !== 'blog' || url.origin !== location.origin || url.pathname !== location.pathname || !allowed.includes(next)) return false;
      history.pushState(null, '', url);
      apply(next, false);
      return true;
    }
  };
  window.addEventListener('popstate', () => {
    if (document.body.dataset.page !== 'blog') return;
    const next = new URLSearchParams(location.search).get('theme') || 'bamboo';
    if (allowed.includes(next)) apply(next, false);
  });
  document.addEventListener('DOMContentLoaded', () => {
    if (isBlog) {
      // Buttons remain supported on the visual reference page; Blog uses real navigation links.
      document.querySelectorAll('button[data-theme-choice]').forEach(button => button.addEventListener('click', () => apply(button.dataset.themeChoice, true)));
      apply(current, Boolean(articleSection || category));
    } else {
      const url = new URL(location.href);
      url.searchParams.delete('theme');
      history.replaceState(null, '', url);
      updateLinks();
    }
  });
})();
