'use strict';
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const palettes = {plum:'#f5eeec', orchid:'#edf3f8', bamboo:'#edf2e9', chrysanthemum:'#f5f0e3'};
  const base = new URL('assets/art/', document.currentScript.src);
  const cache = new Map();
  let busy = false;
  const prefetched = new Set();
  function prefetchPage(href) {
    const url = new URL(href, location.href);
    if (document.body.dataset.page === 'blog' && url.pathname === location.pathname) return;
    if (!/^https?:$/.test(url.protocol) || url.origin !== location.origin || prefetched.has(url.href)) return;
    prefetched.add(url.href);
    const hint = document.createElement('link');
    hint.rel='prefetch'; hint.as='document'; hint.href=url.href;
    document.head.append(hint);
  }
  const rand = (a,b) => a + Math.random() * (b-a);
  const imageURL = name => new URL(name, base).href;
  function preload(theme) {
    if (!cache.has(theme)) {
      const names = [`ai-${theme}-primary.webp`, `ai-${theme}-secondary.webp`];
      if (theme === 'bamboo') names.push('transition-bamboo-leaf-green.svg');
      if (theme === 'plum') names.push('transition-plum-blossom.webp');
      cache.set(theme, Promise.all(names.map(name => new Promise(resolve => {
        const image = new Image();
        image.onload = () => image.decode().then(() => resolve(true), () => resolve(false));
        image.onerror = () => resolve(false); image.src = imageURL(name);
      }))));
    }
    const pending = cache.get(theme);
    pending.then(results => {
      if (results.some(value => !value) && cache.get(theme) === pending) cache.delete(theme);
    });
    return pending;
  }
  function clear() {
    document.querySelectorAll('.botanical-transition').forEach(layer => layer.remove());
    busy = false;
  }
  window.addEventListener('pageshow', clear);
  for (const event of ['pointerover','focusin']) document.addEventListener(event, e => {
    const link = e.target.closest('a[data-section-link]');
    if (link && palettes[link.dataset.sectionLink] && !reduced.matches) {
      preload(link.dataset.sectionLink);
      prefetchPage(link.href);
    }
  });
  if (!reduced.matches) {
    const warm = async () => {
      await preload(document.documentElement.dataset.theme);
      for (const theme of Object.keys(palettes)) {
        if (theme !== document.documentElement.dataset.theme) await preload(theme);
      }
    };
    if (window.requestIdleCallback) requestIdleCallback(warm, {timeout:600});
    else setTimeout(warm,250);
  }
  function plant(layer, theme, index, count, mobile) {
    const wrap = document.createElement('span'); wrap.className = 'transition-plant';
    const image = document.createElement('img'); image.alt = ''; image.src = imageURL(`ai-${theme}-${index%2 ? 'secondary':'primary'}.webp`);
    wrap.append(image); layer.append(wrap);
    const garden = theme === 'chrysanthemum' || theme === 'orchid';
    const width = mobile ? rand(220,400) : rand(340,640);
    const angle = rand(-9,9);
    wrap.style.width = `${width}px`;
    wrap.style.left = `${garden ? (index+.3)/count*100 + rand(-6,6) : index%2 ? rand(65,87) : rand(-8,10)}%`;
    wrap.style.bottom = `${garden ? rand(-24,6) : rand(-9,0)}%`;
    const distant = index%3 === 0;
    wrap.style.filter = distant ? 'blur(1.4px)' : 'none';
    const opacity = distant ? .3 : rand(.58,.82);
    const duration = rand(530,680), delay = rand(0,100);
    wrap.animate([
      {opacity:0,transform:`translate(-30%,25px) rotate(${angle-3}deg) scale(.94)`,maskPosition:'0% 0%'},
      {opacity:opacity*.7,offset:.5},
      {opacity,transform:`translate(-30%,0px) rotate(${angle}deg) scale(1)`,maskPosition:'0% 100%'}
    ],{duration,delay,easing:'cubic-bezier(.2,.55,.25,1)',fill:'both'});
    const sway = theme === 'chrysanthemum' ? 1 : .55;
    image.animate([{transform:`rotate(${-1.4*sway}deg)`},{transform:`rotate(${sway}deg)`},{transform:`rotate(${-.4*sway}deg)`}],{duration:820,delay,easing:'ease-in-out',fill:'both'});
  }
  function drift(layer, theme, index, count, mobile) {
    const item = document.createElement('img'); item.className = 'transition-drift'; item.alt = '';
    item.src = imageURL(theme === 'bamboo' ? 'transition-bamboo-leaf-green.svg' : 'transition-plum-blossom.webp');
    layer.append(item);
    const near = index%4 === 0;
    const size = theme === 'bamboo' ? rand(65,near ? 205 : 115) : rand(26,near ? 75 : 45);
    item.style.width = `${mobile ? size*.8 : size}px`;
    item.style.filter = theme === 'bamboo' ? `hue-rotate(${rand(-7,9)}deg) brightness(${rand(.95,1.12)})` : (near ? 'blur(.4px)' : 'blur(1px)');
    const y = rand(-10,90), turn = rand(-100,60);
    const x = theme === 'bamboo' ? rand(-18,85) : rand(-10,95);
    const endX = theme === 'bamboo' ? x+rand(28,48) : x+rand(5,14);
    const endY = theme === 'bamboo' ? y-rand(6,16) : y+rand(12,28);
    item.animate([
      {opacity:0,transform:`translate(${x}vw,${y}vh) rotate(${turn}deg) rotateY(0deg)`},
      {opacity:near ? .85 : .4,offset:.2},
      {opacity:near ? .8 : .35,offset:.7,transform:`translate(${x+(endX-x)*.72}vw,${y+(endY-y)*.56}vh) rotate(${turn+16}deg) rotateY(22deg)`},
      {opacity:0,transform:`translate(${endX}vw,${endY}vh) rotate(${turn+32}deg) rotateY(-18deg)`}
    ],{duration:rand(820,900),delay:index/count*70,easing:'ease-in-out',fill:'both'});
  }
  document.addEventListener('click', async event => {
    const link = event.target.closest('a[data-section-link]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank' || link.hasAttribute('download')) return;
    const theme = link.dataset.sectionLink;
    if (!palettes[theme]) return;
    if (reduced.matches || !Element.prototype.animate) {
      if (window.BlogTheme?.switchSection(theme, link.href)) event.preventDefault();
      return;
    }
    if (document.body.dataset.page === 'blog' && theme === document.documentElement.dataset.theme) {event.preventDefault();return;}
    event.preventDefault(); if (busy) return; busy = true;
    const destination = link.href;
    prefetchPage(destination);
    const started = performance.now();
    const readiness = preload(theme);
    const layer = document.createElement('div'); layer.className = `botanical-transition transition-${theme}`;
    layer.setAttribute('aria-hidden','true'); layer.style.setProperty('--arrival-paper',palettes[theme]);
    const paper = document.createElement('div');paper.className='transition-paper'; layer.append(paper);document.body.append(layer);
    const mobile = innerWidth < 700;
    const count = theme === 'chrysanthemum' ? (mobile ? 6:10) : theme === 'orchid' ? (mobile ? 4:7) : 2;
    // Start immediately; resource fetching never extends the click-to-content time.
    readiness.then(ready => {
      if (!layer.isConnected || performance.now()-started > 350 || !ready.every(Boolean)) return;
      for (let i=0;i<count;i++) plant(layer,theme,i,count,mobile);
      if (theme === 'bamboo' || theme === 'plum') for (let i=0,n=theme === 'bamboo' ? (mobile ? 34 : 64) : (mobile ? 42 : 72);i<n;i++) drift(layer,theme,i,n,mobile);
    });
    paper.animate([{opacity:0},{opacity:.7,offset:.6},{opacity:1}],{duration:880,easing:'ease-in-out',fill:'both'});
    // Final dissolve makes a continuous handoff instead of cutting at a busy frame.
    const curtain = document.createElement('div'); curtain.className = 'transition-curtain'; layer.append(curtain);
    const target = new URL(destination);
    const inline = document.body.dataset.page === 'blog' && target.origin === location.origin && target.pathname === location.pathname && window.BlogTheme;
    if (inline) {
      curtain.animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:780,easing:'ease-in',fill:'both'});
      setTimeout(() => {
        if (!layer.isConnected) return;
        window.BlogTheme.switchSection(theme,destination);
        // New content is already rendered underneath: reveal during the final 180ms.
        const reveal=layer.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-out',fill:'forwards'});
        const cleanup=setTimeout(clear,220);
        reveal.finished.then(() => {clearTimeout(cleanup);clear();}, () => {clearTimeout(cleanup);clear();});
      },780);
    } else {
      const handoff=curtain.animate([{opacity:0},{opacity:0,offset:.78},{opacity:1}],{duration:1000,easing:'ease-in',fill:'both'});
      let navigated=false;
      const timer=setTimeout(navigate,1100);
      function navigate() {
        if (navigated) return; navigated=true;clearTimeout(timer);
        try {sessionStorage.setItem('botanical-arrival',JSON.stringify({theme,time:Date.now()}));} catch (_) {}
        location.assign(destination);
      }
      handoff.finished.then(navigate,navigate);
    }
  });
})();
