'use strict';
(() => {
  const config = window.BLOG_STATS || {};
  const cache = new Map();
  let scriptPromise;
  let tracked = false;
  function readingMinutes(html) {
    const root = document.createElement('div');
    root.innerHTML = html;
    root.querySelectorAll('script,style,.sample-notice,.related-paper,.code-heading').forEach(node => node.remove());
    const code = [...root.querySelectorAll('pre')].reduce((sum, node) => sum + node.textContent.trim().split('\n').length, 0);
    const equations = root.querySelectorAll('math').length;
    const images = root.querySelectorAll('img').length;
    root.querySelectorAll('pre,math').forEach(node => node.remove());
    const text = root.textContent || '';
    const chinese = (text.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu) || []).length;
    const words = (text.replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu, ' ').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []).length;
    // 300 Chinese characters/minute, 200 English words/minute, with extra time for technical content.
    return Math.max(1, Math.ceil(chinese / 300 + words / 200 + code * 3 / 60 + equations * 15 / 60 + images * 10 / 60));
  }
  function service() {
    try {
      const url = new URL(config.siteUrl);
      if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null;
      return url.origin;
    } catch (_) { return null; }
  }
  function isProduction() {
    return (config.allowedHosts || []).includes(location.hostname) && !(config.excludedPathPrefixes || []).some(prefix => location.pathname.startsWith(prefix));
  }
  function pathFor(id) {
    return (config.pathPrefix || '/blog/') + encodeURIComponent(id) + '/';
  }
  function metricsMarkup(post) {
    return `<span class="reading-time" title="按中文每分钟约300字、英文200词估算，另计代码、公式和图片阅读时间">约 ${readingMinutes(post.body)} 分钟阅读</span><span class="view-count" data-view-post="${post.id}" title="独立文章累计访客数；重复访问由统计服务去重">浏览量：未接入</span>`;
  }
  async function fetchCount(id) {
    if (cache.has(id)) return cache.get(id);
    const promise = (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), config.timeoutMs || 7000);
      try {
        const response = await fetch(`${service()}/counter/${encodeURIComponent(pathFor(id))}.json`, {signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer'});
        if (!response.ok) throw new Error('Counter unavailable');
        const data = await response.json();
        if (typeof data.count !== 'string' && typeof data.count !== 'number') throw new Error('Invalid count');
        const value = String(data.count);
        if (!/^\d[\d,.\s\u00a0\u202f]*$/.test(value)) throw new Error('Invalid count');
        return value;
      } finally { clearTimeout(timer); }
    })();
    cache.set(id, promise);
    promise.catch(() => { if (cache.get(id) === promise) cache.delete(id); });
    return promise;
  }
  async function hydrateViews(root = document) {
    await Promise.all([...root.querySelectorAll('[data-view-post]')].map(async node => {
      if (!service()) {
        node.textContent = '浏览量：未接入';
        node.title = '尚未配置统计服务，不显示虚构数字';
        return;
      }
      if (!isProduction()) {
        node.textContent = '浏览量：预览不计数';
        node.title = '本地及原型预览不向统计服务发送请求';
        return;
      }
      node.textContent = '浏览量：加载中';
      try {
        const count = await fetchCount(node.dataset.viewPost);
        node.textContent = `浏览量：${count}`;
        node.title = '该文章累计访客数（服务去重），公开计数可能缓存最多四小时；不是实时PV';
      } catch (_) {
        node.textContent = '浏览量：暂不可用';
        node.title = '统计服务未返回可用数据，可能尚无记录、公开计数未开启或网络受限';
      }
    }));
  }
  function loadTracker() {
    if (scriptPromise) return scriptPromise;
    scriptPromise = new Promise((resolve, reject) => {
      window.goatcounter = {no_onload: true, no_events: true, allow_frame: true};
      const script = document.createElement('script');
      script.src = 'https://gc.zgo.at/count.js';
      script.async = true;
      script.dataset.goatcounter = `${service()}/count`;
      const timer = setTimeout(() => reject(new Error('Tracker timed out')), config.timeoutMs || 7000);
      script.onload = () => { clearTimeout(timer); resolve(); };
      script.onerror = () => { clearTimeout(timer); reject(new Error('Tracker unavailable')); };
      document.head.appendChild(script);
    });
    return scriptPromise;
  }
  async function trackArticle(post) {
    if (tracked || !service() || !isProduction()) return;
    tracked = true;
    try {
      await loadTracker();
      const tracker = window.goatcounter;
      if (!tracker || !tracker.count || tracker.filter()) return;
      tracker.count({path: pathFor(post.id), title: post.title, referrer: ''});
    } catch (_) { /* Reading and navigation remain usable if the service is blocked. */ }
  }
  window.BlogMetrics = Object.freeze({readingMinutes, metricsMarkup, hydrateViews, trackArticle, pathFor});
})();
