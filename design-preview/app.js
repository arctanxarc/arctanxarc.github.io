'use strict';
const posts = [];
const params = new URLSearchParams(location.search);
const style = 'letter';
const chrTheme = 'bamboo';
if (document.body.dataset.page === 'blog') {
  function renderBlog(section) {
  const titles = {plum:'玄心', orchid:'洞见', bamboo:'妙赏', chrysanthemum:'深情'};
  const visible = posts.filter(post => post.section === section);
  document.getElementById('blog-heading').textContent = titles[section];
  document.title = `${titles[section]} · Mage & Niebelungen`;
    document.getElementById('posts').innerHTML = visible.map(post => `<article class="post-card ${post.image || post.visual ? '' : 'no-cover'}"><div><div class="post-meta"><span>${post.categoryName}</span><span>原型示例</span>${BlogMetrics.metricsMarkup(post)}</div><h2><a href="article-${style}.html?post=${post.id}&theme=${post.section}">${post.title}</a></h2><p>${post.deck}</p><div class="pill-row">${post.tags.map(tag => `<span class="pill">${tag}</span>`).join('')}</div></div>${post.image ? `<div class="post-visual"><img src="${post.image}" alt="${post.imageAlt}" loading="lazy"></div>` : ''}</article>`).join('');
  BlogMetrics.hydrateViews(document.getElementById('posts'));
  const empty = document.getElementById('empty');
  empty.hidden = visible.length > 0;
  empty.textContent = '此处尚待落笔。';
  }
  renderBlog(document.documentElement.dataset.theme || 'bamboo');
  document.addEventListener('blog-theme-change', event => renderBlog(event.detail.theme));
}
if (document.body.dataset.page === 'article') {
  const id = params.get('post');
  const post = posts.find(p => p.id === id);
  if (!post) {
    document.title = '此处尚待落笔 · Mage & Niebelungen';
    document.getElementById('article-title').textContent = '此处尚待落笔。';
    for (const elementId of ['article-deck', 'article-category', 'article-body', 'article-metrics', 'toc-links']) {
      document.getElementById(elementId).textContent = '';
    }
  } else {
  document.title = `${post.title} · Mage & Niebelungen`;
  document.getElementById('article-title').textContent = post.title;
  document.getElementById('article-deck').textContent = post.deck;
  document.getElementById('article-category').textContent = `${post.categoryName} · FIELD NOTES`;
  document.getElementById('article-body').innerHTML = post.body;
  document.getElementById('article-metrics').innerHTML = BlogMetrics.metricsMarkup(post);
  BlogMetrics.hydrateViews(document.getElementById('article-metrics'));
  BlogMetrics.trackArticle(post);
  const toc = document.getElementById('toc-links');
  document.querySelectorAll('.article-body h2').forEach(heading => {const link = document.createElement('a'); link.href = `#${heading.id}`; link.textContent = heading.textContent; toc.appendChild(link);});
  const copy = document.getElementById('copy-code');
  if (copy) copy.addEventListener('click',async () => {
    const code = document.getElementById('code-content').textContent;
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(code);
      copy.textContent = '已复制';
      setTimeout(() => {copy.textContent = '复制代码';},2000);
    } catch (_) {
      const selection = getSelection(); const range = document.createRange(); range.selectNodeContents(document.getElementById('code-content')); selection.removeAllRanges(); selection.addRange(range); copy.textContent = '已选中，请手动复制';
    }
  });
}
}
