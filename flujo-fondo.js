(() => {
  const root = document.documentElement;
  const main = document.querySelector('main');
  const heroElement = document.querySelector('.hero');
  const svg = document.getElementById('flowMap');
  const base = document.getElementById('flowRouteBase');
  const stream = document.getElementById('flowRouteStream');
  const progress = document.getElementById('flowRouteProgress');
  const position = document.getElementById('flowPosition');
  const lanes = document.getElementById('flowLanes');
  const branches = document.getElementById('flowBranches');
  const nodes = document.getElementById('flowNodes');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const svgNS = 'http://www.w3.org/2000/svg';
  let routeLength = 0;
  let routeSamples = [];
  let ticking = false;
  let buildQueued = false;
  let lastBuildWidth = 0;
  let lastBuildHeight = 0;

  /* ───────── Rutas de circuito: tramos rectos con esquinas redondeadas ───────── */
  function rounded(points, radius) {
    const pts = points.filter((p, i) => i === 0 || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1]);
    const f = n => n.toFixed(1);
    let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
      const l1 = Math.hypot(x - px, y - py), l2 = Math.hypot(nx - x, ny - y);
      const k = Math.min(radius, l1 / 2, l2 / 2);
      d += ` L ${f(x + (px - x) / l1 * k)} ${f(y + (py - y) / l1 * k)} Q ${f(x)} ${f(y)} ${f(x + (nx - x) / l2 * k)} ${f(y + (ny - y) / l2 * k)}`;
    }
    const last = pts[pts.length - 1];
    return d + ` L ${f(last[0])} ${f(last[1])}`;
  }

  // Aleatoriedad estable durante la sesión: cada visita dibuja caminos distintos.
  const seed = Math.floor(Math.random() * 2 ** 32);
  function mulberry32(a) {
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function randomTrace(rnd, width, height, mobile) {
    const min = mobile ? 70 : 130, span = mobile ? 130 : 280;
    let x = rnd() * width, y = 70 + rnd() * (height - 140);
    let horizontal = rnd() < .5, dx = rnd() < .5 ? 1 : -1, dy = rnd() < .5 ? 1 : -1;
    const pts = [[x, y]];
    const steps = 4 + Math.floor(rnd() * 4);
    for (let i = 0; i < steps; i++) {
      const len = min + rnd() * span;
      if (horizontal) { if (rnd() < .3) dx = -dx; x = Math.max(-20, Math.min(width + 20, x + dx * len)); }
      else { if (rnd() < .3) dy = -dy; y = Math.max(70, Math.min(height - 70, y + dy * len)); }
      pts.push([x, y]);
      horizontal = !horizontal;
    }
    return pts;
  }
  // Solo anima los caminos visibles para no gastar batería.
  const laneObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => entries.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)), { rootMargin: '120px' })
    : null;

  function pointOnPage(element) {
    const mainTop = main.getBoundingClientRect().top;
    const rect = element.getBoundingClientRect();
    return { top: rect.top - mainTop, bottom: rect.bottom - mainTop, height: rect.height };
  }

  function addNode(x, y) {
    const outer = document.createElementNS(svgNS, 'circle');
    const inner = document.createElementNS(svgNS, 'circle');
    outer.setAttribute('class', 'flow-node-outer');
    inner.setAttribute('class', 'flow-node-inner');
    for (const element of [outer, inner]) {
      element.setAttribute('cx', x.toFixed(1));
      element.setAttribute('cy', y.toFixed(1));
    }
    outer.setAttribute('r', '8');
    inner.setAttribute('r', '3');
    inner.style.animationDelay = `${-nodes.childElementCount * .55}s`;
    nodes.append(outer, inner);
  }

  function addDiamond(x, y) {
    const d = document.createElementNS(svgNS, 'rect');
    d.setAttribute('class', 'flow-diamond');
    d.setAttribute('x', (x - 6).toFixed(1));
    d.setAttribute('y', (y - 6).toFixed(1));
    d.setAttribute('width', '12');
    d.setAttribute('height', '12');
    d.setAttribute('transform', `rotate(45 ${x.toFixed(1)} ${y.toFixed(1)})`);
    nodes.append(d);
  }

  function buildRoute() {
    const width = main.clientWidth;
    const height = main.scrollHeight;
    if (!width || !height) return;
    const edge = width < 760 ? 22 : Math.max(34, Math.min(84, width * .055));
    const left = edge;
    const right = width - edge;
    const hero = pointOnPage(document.querySelector('.hero'));
    const work = pointOnPage(document.querySelector('.work'));
    const about = pointOnPage(document.querySelector('.about'));
    const tech = pointOnPage(document.querySelector('.technology'));
    const contact = pointOnPage(document.querySelector('.contact'));
    const projects = [...document.querySelectorAll('.project')].map(pointOnPage);
    const H = hero.height;
    const firstCross = work.bottom + Math.min(90, about.height * .13);
    const secondCross = about.bottom - Math.min(56, about.height * .07);
    const thirdCross = tech.bottom - Math.min(42, tech.height * .09);
    const endY = Math.min(height - 38, contact.bottom - 74);
    const R = width < 760 ? 30 : 46;

    const w = n => width * n;
    const mainPts = [
      [w(.86), 0], [w(.86), H * .17], [w(.7), H * .17], [w(.7), H * .3], [w(.8), H * .3],
      [w(.8), H * .86], [right, H * .86],
      [right, firstCross], [left, firstCross], [left, secondCross], [right, secondCross],
      [right, thirdCross], [left, thirdCross], [left, endY]
    ];
    const route = rounded(mainPts, R);

    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    lanes.replaceChildren();
    laneObserver?.disconnect();
    const rnd = mulberry32(seed);
    const mobile = width < 760;
    const count = Math.max(6, Math.min(18, Math.round(height / 480))) * (mobile ? .6 : 1) | 0;
    const laneNodes = [];
    for (let i = 0; i < count; i++) {
      const pts = randomTrace(rnd, width, height, mobile);
      const d = rounded(pts, mobile ? 26 : 40);
      const quiet = document.createElementNS(svgNS, 'path');
      const glow = document.createElementNS(svgNS, 'path');
      const signal = document.createElementNS(svgNS, 'path');
      quiet.setAttribute('class', 'flow-lane');
      glow.setAttribute('class', 'flow-lane-glow');
      signal.setAttribute('class', 'flow-lane-signal');
      for (const el of [quiet, glow, signal]) el.setAttribute('d', d);
      lanes.append(quiet, glow, signal);
      const length = signal.getTotalLength();
      const pulse = 70 + rnd() * 70;
      const duration = Math.max(7, length / (55 + rnd() * 45));
      for (const el of [glow, signal]) {
        el.style.strokeDasharray = `${pulse.toFixed(0)} ${(length + pulse).toFixed(0)}`;
        el.style.setProperty('--travel', `${-(length + pulse * 2).toFixed(0)}px`);
        el.style.animationDuration = `${duration.toFixed(1)}s`;
        el.style.animationDelay = `${(-rnd() * duration).toFixed(1)}s`;
        laneObserver?.observe(el);
      }
      laneNodes.push(pts[0], pts[pts.length - 1], pts[1 + Math.floor(rnd() * (pts.length - 2))]);
    }
    for (const path of [base, stream, progress]) path.setAttribute('d', route);
    routeLength = progress.getTotalLength();
    progress.style.strokeDasharray = `${routeLength}`;
    // Muestrea la ruta una sola vez para no medir el SVG en cada scroll.
    const sampleCount = 180;
    routeSamples = Array.from({ length: sampleCount + 1 }, (_, i) => {
      const len = routeLength * i / sampleCount;
      const p = progress.getPointAtLength(len);
      return { len, x: p.x, y: p.y };
    });
    branches.replaceChildren();
    for (const project of projects) {
      const branch = document.createElementNS(svgNS, 'path');
      const y = project.top + 24;
      branch.setAttribute('class', 'flow-branch');
      branch.setAttribute('d', `M ${right.toFixed(1)} ${y.toFixed(1)} H ${(width * .54).toFixed(1)}`);
      branches.append(branch);
    }
    nodes.replaceChildren();
    addNode(w(.86), H * .17);
    addDiamond(w(.8), H * .3);
    laneNodes.forEach(([x, y], i) => { if (i % 3 === 0) addNode(x, y); else if (i % 3 === 2 && i % 2) addDiamond(x, y); });
    for (const project of projects) addNode(right, project.top + Math.min(75, project.height * .25));
    addNode(left, about.top + about.height * .45);
    addNode(right, tech.top + tech.height * .5);
    addNode(left, contact.top + contact.height * .45);
    updateProgress();
  }

  function updateProgress() {
    ticking = false;
    if (!routeLength || !routeSamples.length) return;
    if (reducedMotion.matches) {
      progress.style.strokeDashoffset = `${routeLength * .5}`;
      return;
    }
    const targetY = Math.max(0, Math.min(main.scrollHeight, innerHeight * .38 - main.getBoundingClientRect().top));
    let low = 0;
    let high = routeSamples.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (routeSamples[mid].y < targetY) low = mid + 1;
      else high = mid;
    }
    const b = routeSamples[low];
    const a = routeSamples[Math.max(0, low - 1)];
    const t = b.y === a.y ? 1 : Math.max(0, Math.min(1, (targetY - a.y) / (b.y - a.y)));
    const length = a.len + (b.len - a.len) * t;
    progress.style.strokeDashoffset = `${routeLength - length}`;
    position.setAttribute('cx', (a.x + (b.x - a.x) * t).toFixed(1));
    position.setAttribute('cy', targetY.toFixed(1));
  }

  /* ───────── Figuras de código en 3D de alambre (canvas) ───────── */
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  let rgb = '36,105,183';
  let dark = false;

  function readTheme() {
    dark = root.dataset.theme === 'dark';
    const hex = getComputedStyle(root).getPropertyValue('--blue').trim().replace('#', '');
    if (hex.length === 6) rgb = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',');
  }

  // Cada símbolo es una lista de polilíneas 2D (x a la derecha, y hacia abajo, ~[-1,1]); luego se extruye.
  const arc = (cx, cy, rx, ry, a0 = 0, a1 = 6.2832, n = 40) =>
    Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const brace = [[.18, -.62], [-.02, -.62], [-.14, -.5], [-.14, -.12], [-.3, 0], [-.14, .12], [-.14, .5], [-.02, .62], [.18, .62]];
  const braceL = brace.map(([x, y]) => [x - .55, y]);
  const braceR = brace.map(([x, y]) => [-x + .55, y]);
  const symbols = {
    code: [[[-.5, -.42], [-.98, 0], [-.5, .42]], [[-.1, .55], [.1, -.55]], [[.5, -.42], [.98, 0], [.5, .42]]],
    terminal: [
      [[-1, -.7], [1, -.7], [1, .7], [-1, .7], [-1, -.7]], [[-1, -.38], [1, -.38]],
      arc(-.82, -.54, .06, .06, 0, 6.2832, 10), arc(-.64, -.54, .06, .06, 0, 6.2832, 10), arc(-.46, -.54, .06, .06, 0, 6.2832, 10),
      [[-.62, -.08], [-.3, .13], [-.62, .34]], [[-.08, .38], [.34, .38]]
    ],
    braces: [braceL, braceR],
    git: [
      arc(-.35, -.62, .17, .17), arc(-.35, .62, .17, .17), arc(.5, -.42, .17, .17),
      [[-.35, -.45], [-.35, .45]], [[-.35, .22], [-.35, .02], [-.1, -.14], [.5, -.14], [.5, -.25]]
    ],
    database: [
      arc(0, -.6, 1, .3), arc(0, -.2, 1, .3, 0, 3.1416, 24), arc(0, .2, 1, .3, 0, 3.1416, 24), arc(0, .6, 1, .3, 0, 3.1416, 24),
      [[-1, -.6], [-1, .6]], [[1, -.6], [1, .6]]
    ],
    arrow: [[[-.95, -.2], [-.15, -.2]], [[-.95, .2], [-.15, .2]], [[.05, -.55], [.72, 0], [.05, .55]]],
    binary: [
      arc(-.82, 0, .22, .45), [[-.28, -.28], [-.05, -.45], [-.05, .45]], [[.2, -.28], [.43, -.45], [.43, .45]], arc(.88, 0, .22, .45)
    ]
  };
  // Extruye en z: cara frontal, cara trasera y aristas que las unen.
  function extrude(polys, d = .13) {
    const out = [];
    for (const poly of polys) {
      out.push(poly.map(([x, y]) => [x, y, d]), poly.map(([x, y]) => [x, y, -d]));
      const step = poly.length > 14 ? 8 : 1;
      poly.forEach(([x, y], i) => { if (i % step === 0 || i === poly.length - 1) out.push([[x, y, d], [x, y, -d]]); });
    }
    return out;
  }

  // y < 1 → fracción del alto del documento; y ≥ 1 → px de página.
  const figures = [
    { kind: 'code', x: .8, y: 150, size: 58, swing: .8, tilt: .15, par: .55, phase: 0 },
    { kind: 'terminal', x: .52, y: 360, size: 40, swing: .7, tilt: .2, par: .8, phase: 2 },
    { kind: 'braces', x: .6, y: 880, size: 42, swing: .6, tilt: .15, par: .7, phase: 4 },
    { kind: 'git', x: .94, y: .24, size: 38, swing: .7, tilt: .2, par: .75, phase: 1, rel: true },
    { kind: 'database', x: .06, y: .43, size: 40, swing: .6, tilt: .35, par: .6, phase: 3, rel: true },
    { kind: 'arrow', x: .93, y: .62, size: 42, swing: .75, tilt: .15, par: .8, phase: 5, rel: true },
    { kind: 'binary', x: .07, y: .84, size: 44, swing: .65, tilt: .2, par: .65, phase: 2.5, rel: true }
  ].map(f => ({ ...f, lines: extrude(symbols[f.kind]) }));

  function resizeCanvas() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFrame(performance.now());
  }

  function drawFigure(f, t) {
    const small = W < 760;
    if (small && f.rel) return;
    const pageY = f.rel ? f.y * document.documentElement.scrollHeight : f.y;
    const cy = pageY - scrollY * f.par + Math.sin(t * .0007 + f.phase) * 12;
    const cx = W * f.x + Math.cos(t * .0005 + f.phase) * 8;
    const size = f.size * (small ? .62 : 1);
    if (cy < -size * 2 || cy > H + size * 2) return;
    const ry = Math.sin(t * .0009 * f.swing + f.phase) * .8;
    const rx = f.tilt + Math.sin(t * .0006 + f.phase) * .22;
    const c1 = Math.cos(ry), s1 = Math.sin(ry), c2 = Math.cos(rx), s2 = Math.sin(rx);
    const proj = ([x, y, z]) => {
      const x1 = x * c1 + z * s1, z1 = -x * s1 + z * c1;
      const y2 = y * c2 - z1 * s2, z2 = y * s2 + z1 * c2;
      const k = 4.5 / (4.5 + z2);
      return [cx + x1 * size * k, cy + y2 * size * k, z2];
    };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (dark) { ctx.shadowColor = `rgba(${rgb},.9)`; ctx.shadowBlur = 6; }
    ctx.lineWidth = f.kind === 'database' ? 1.3 : 1.7;
    for (const poly of f.lines) {
      const pts = poly.map(proj);
      const depth = pts.reduce((sum, p) => sum + p[2], 0) / pts.length;
      const alpha = Math.max(.3, Math.min(.95, .78 - depth * .25)) * (small ? .75 : 1);
      ctx.strokeStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  function drawFrame(t) {
    ctx.clearRect(0, 0, W, H);
    for (const f of figures) drawFigure(f, t);
  }

  const FRAME_INTERVAL = 1000 / 30; // 30 fps es suficiente para un fondo decorativo.
  let rafId = 0;
  let lastFrame = 0;
  let animating = false;

  function loop(now) {
    if (!animating) return;
    rafId = requestAnimationFrame(loop);
    if (now - lastFrame < FRAME_INTERVAL) return;
    lastFrame = now;
    drawFrame(now);
  }

  function setAnimating(next) {
    if (next === animating) return;
    animating = next;
    if (next) {
      lastFrame = 0;
      rafId = requestAnimationFrame(loop);
    } else {
      cancelAnimationFrame(rafId);
    }
  }

  readTheme();
  new MutationObserver(() => { readTheme(); drawFrame(performance.now()); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  resizeCanvas();

  /* ───────── Interacción general ───────── */
  function scheduleBuild() {
    if (buildQueued) return;
    buildQueued = true;
    requestAnimationFrame(() => {
      buildQueued = false;
      const width = main.clientWidth;
      const height = main.scrollHeight;
      if (width === lastBuildWidth && height === lastBuildHeight) return;
      lastBuildWidth = width;
      lastBuildHeight = height;
      buildRoute();
    });
  }

  function syncPlayState() {
    const playing = !document.hidden && !reducedMotion.matches;
    setAnimating(playing);
    document.body.classList.toggle('flow-playing', playing);
  }

  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateProgress();
      if (reducedMotion.matches) drawFrame(performance.now());
    });
  }, { passive: true });
  addEventListener('resize', () => { resizeCanvas(); scheduleBuild(); });
  addEventListener('load', scheduleBuild);
  document.fonts?.ready.then(scheduleBuild);
  document.addEventListener('visibilitychange', syncPlayState);
  reducedMotion.addEventListener?.('change', () => { syncPlayState(); updateProgress(); });
  if ('ResizeObserver' in window) new ResizeObserver(scheduleBuild).observe(main);
  syncPlayState();
  scheduleBuild();
})();
