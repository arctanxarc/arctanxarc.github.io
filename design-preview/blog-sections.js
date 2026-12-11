'use strict';
window.BlogSections = (() => {
  const sections = Object.freeze({
    plum: {name: '梅', description: '玄心、论文阅读与实验记录。'},
    orchid: {name: '兰', description: '洞见，记录跨学科的阅读、思考与探索。'},
    bamboo: {name: '竹', description: '妙赏，记录学习与人生途中的见闻。'},
    chrysanthemum: {name: '菊', description: '深情，记录自己的爱好、兴趣与闲时随笔。'}
  });
  const categories = Object.freeze([
    {id: 'research', name: '玄心', section: 'plum'},
    {id: 'growth', name: '妙赏', section: 'bamboo'},
    {id: 'disciplines', name: '洞见', section: 'orchid'},
    {id: 'interests', name: '深情', section: 'chrysanthemum'}
  ]);
  const articleSections = Object.freeze({concepts: 'plum', practice: 'plum', letter: 'chrysanthemum'});
  function category(id) { return categories.find(item => item.id === (id === 'tech' || id === 'plum' ? 'research' : id)); }
  function url(section, categoryId = '', query = '') {
    const target = new URL('blog-letter.html', location.href);
    target.searchParams.set('theme', section);
    if (categoryId) target.searchParams.set('category', categoryId);
    if (query) target.searchParams.set('q', query);
    return target.href;
  }
  return Object.freeze({sections, categories, articleSections, category, url});
})();
