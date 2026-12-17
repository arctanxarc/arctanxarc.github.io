'use strict';
(() => {
  const map = document.getElementById('mentorship-map');
  const list = document.querySelector('#people .people-list');
  if (!map || !list) return;
  const rows = [...list.querySelectorAll('li')];
  const sky = document.createElement("div");
  sky.className = "constellation-sky";
  sky.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 19; i++) {
    const star = document.createElement("i");
    star.className = "constellation-dust";
    star.style.left = `${4 + (i * 37 % 92)}%`;
    star.style.top = `${7 + (i * 29 % 84)}%`;
    star.style.animationDelay = `${-i * .47}s`;
    sky.appendChild(star);
  }
  map.appendChild(sky);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.classList.add('constellation-lines');
  svg.setAttribute('aria-hidden', 'true');
  map.appendChild(svg);
  const core = document.createElement('button');
  core.type = 'button';
  core.setAttribute('aria-label', '拖动 Ruichuan An 的主流星，或使用方向键移动');
  core.className = 'constellation-core';
  core.innerHTML = '<span aria-hidden="true">★</span><strong>Ruichuan An</strong><small>Mentorship · PKU</small>';
  map.appendChild(core);
  const detail = document.createElement('div');
  detail.className = 'constellation-detail';
  detail.id = 'mentorship-detail';
  detail.setAttribute('role', 'region');
  detail.hidden = true;
  map.appendChild(detail);
  let active = null;
  let pinned = false;
  let hideTimer = 0;
  let dragging = null;
  const placements = new Map();
  function positionDetail() {
    if (!active || detail.hidden) return;
    const x = parseFloat(active.button.style.left) || map.clientWidth / 2;
    const y = parseFloat(active.button.style.top) || 0;
    const width = detail.offsetWidth, height = detail.offsetHeight;
    detail.style.left = `${Math.max(12, Math.min(map.clientWidth - width - 12, x - width / 2))}px`;
    const above = y - height - 38;
    const top = above >= 12 ? above : y + 42;
    detail.style.top = `${Math.max(12, Math.min(map.clientHeight - height - 12, top))}px`;
  }
  function close() {
    clearTimeout(hideTimer);
    pinned = false;
    active = null;
    detail.hidden = true;
    nodes.forEach(({button, line, trail}) => {
      button.setAttribute('aria-expanded', 'false');
      line.classList.remove('is-active');
      trail.classList.remove('is-active');
    });
  }
  function show(node) {
    if (dragging?.moved) return;
    clearTimeout(hideTimer);
    if (active !== node) {
      pinned = false;
      active = node;
      detail.replaceChildren(...[...node.row.children].map(child => child.cloneNode(true)));
      detail.setAttribute('aria-label', `${node.name} 的学校与实习信息`);
    }
    detail.hidden = false;
    nodes.forEach(other => {
      other.button.setAttribute('aria-expanded', String(other === node));
      other.line.classList.toggle('is-active', other === node);
      other.trail.classList.toggle('is-active', other === node);
    });
    positionDetail();
  }
  function scheduleClose() {
    clearTimeout(hideTimer);
    if (!pinned) hideTimer = setTimeout(() => {
      if (!detail.matches(':hover') && !detail.contains(document.activeElement) && !active?.button.matches(':hover') && document.activeElement !== active?.button) close();
    }, 180);
  }
  const nodes = rows.map((row, i) => {
    const name = row.querySelector('strong').textContent;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'constellation-node';
    button.innerHTML = '<span aria-hidden="true">✦</span>';
    const label = document.createElement('strong');
    label.textContent = name;
    button.appendChild(label);
    button.setAttribute('aria-label', `查看 ${name} 的学校与实习信息；可拖动或使用方向键移动`);
    button.setAttribute('aria-controls', detail.id);
    button.setAttribute('aria-expanded', 'false');
    const line = document.createElementNS(ns, 'path');
    line.style.animationDelay = `${-i * 2}s`;
    const trail = document.createElementNS(ns, 'path');
    trail.classList.add('constellation-trail');
    trail.setAttribute('pathLength', '100');
    trail.style.animationDelay = `${-i * 3}s`;
    const node = {button, line, trail, row, name};
    button.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') show(node); });
    button.addEventListener('pointerleave', scheduleClose);
    button.addEventListener('focus', () => show(node));
    button.addEventListener('click', () => { show(node); pinned = true; });
    map.appendChild(button);
    svg.append(line, trail);
    return node;
  });
  detail.addEventListener('pointerenter', () => clearTimeout(hideTimer));
  detail.addEventListener('pointerleave', scheduleClose);
  map.addEventListener('focusout', scheduleClose);
  document.addEventListener('pointerdown', event => {
    if (!detail.contains(event.target) && !nodes.some(node => node.button.contains(event.target))) close();
  });
  map.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const button = active?.button;
      if (detail.contains(document.activeElement)) button?.focus();
      close();
    }
  });
  map.hidden = false;
  list.hidden = true;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;
  let frame = 0;
  function draw(now) {
    const w = map.clientWidth, h = map.clientHeight;
    if (!w || !h) return;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const t = motion.matches ? 0 : now / 1000;
    function locate(element, x, y) {
      const saved = placements.get(element);
      if (saved) {
        x = saved.x * w;
        y = saved.y * h;
      }
      const position = constrain(element, x, y);
      element.style.left = `${position.x}px`;
      element.style.top = `${position.y}px`;
      return position;
    }
    const {x: cx, y: cy} = locate(core, w * (w < 450 ? .24 : .18) + (motion.matches ? 0 : Math.sin(t * .3) * 1), h * (w < 450 ? .84 : .78));
    sky.style.setProperty("--core-x", `${cx}px`);
    sky.style.setProperty("--core-y", `${cy}px`);
    const positions = w < 450 ? [[.23,.10],[.72,.10],[.23,.28],[.72,.28],[.72,.46],[.23,.46],[.23,.64],[.72,.64]] : [[.18,.22],[.76,.20],[.42,.75],[.40,.25],[.82,.71],[.62,.72],[.30,.48],[.62,.44]];
    nodes.forEach(({button,line,trail}, i) => {
      const p = positions[i] || [.5,.2];
      const {x, y} = locate(button,
        w * p[0] + (motion.matches ? 0 : Math.sin(t * .3 + i * 2) * 1.2),
        h * p[1] + (motion.matches ? 0 : Math.cos(t * .25 + i * 2) * 1));
      line.setAttribute("d", `M ${cx} ${cy} Q ${(cx + x) / 2 + 12} ${(cy + y) / 2 - 15} ${x} ${y}`);
      trail.setAttribute("d", line.getAttribute("d"));
    });
    positionDetail();
  }
  function constrain(element, x, y) {
    const insetX = Math.min(map.clientWidth / 2, element.offsetWidth / 2 + 10);
    const insetY = Math.min(map.clientHeight / 2, element.offsetHeight / 2 + 10);
    return {
      x: Math.max(insetX, Math.min(map.clientWidth - insetX, x)),
      y: Math.max(insetY, Math.min(map.clientHeight - insetY, y))
    };
  }
  function moveTo(element, x, y) {
    const point = constrain(element, x, y);
    placements.set(element, {x: point.x / map.clientWidth, y: point.y / map.clientHeight});
    draw(performance.now());
  }
  function makeDraggable(element) {
    let suppressClick = false;
    element.addEventListener("click", event => {
      if (suppressClick) {
        event.preventDefault();
        event.stopImmediatePropagation();
        suppressClick = false;
      }
    }, true);
    element.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0 || dragging) return;
      suppressClick = false;
      dragging = {
        element, id: event.pointerId, startX: event.clientX, startY: event.clientY,
        x: parseFloat(element.style.left), y: parseFloat(element.style.top), moved: false
      };
      element.setPointerCapture(event.pointerId);
    });
    element.addEventListener("pointermove", event => {
      if (dragging?.element !== element || dragging.id !== event.pointerId) return;
      const dx = event.clientX - dragging.startX, dy = event.clientY - dragging.startY;
      if (!dragging.moved && Math.hypot(dx, dy) < 6) return;
      if (!dragging.moved) {
        dragging.moved = true;
        close();
        element.classList.add("is-dragging");
        map.classList.add("is-dragging");
      }
      moveTo(element, dragging.x + dx, dragging.y + dy);
    });
    function release(event) {
      if (dragging?.element !== element || dragging.id !== event.pointerId) return;
      suppressClick = dragging.moved;
      dragging = null;
      element.classList.remove("is-dragging");
      map.classList.remove("is-dragging");
      if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    }
    element.addEventListener("pointerup", release);
    element.addEventListener("pointercancel", release);
    element.addEventListener("lostpointercapture", release);
    element.addEventListener("keydown", event => {
      const steps = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
      const direction = steps[event.key];
      if (!direction || dragging) return;
      event.preventDefault();
      const step = event.shiftKey ? 20 : 8;
      moveTo(element, parseFloat(element.style.left) + direction[0] * step,
        parseFloat(element.style.top) + direction[1] * step);
    });
  }
  [core, ...nodes.map(node => node.button)].forEach(makeDraggable);
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || motion.matches) return;
    draw(now);
    frame = requestAnimationFrame(tick);
  }
  function restart() {
    cancelAnimationFrame(frame);
    frame = 0;
    draw(performance.now());
    if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; restart(); }).observe(map);
  }
  if ('ResizeObserver' in window) new ResizeObserver(restart).observe(map);
  else window.addEventListener('resize', restart);
  document.addEventListener('visibilitychange', restart);
  motion.addEventListener('change', restart);
  restart();
})();
