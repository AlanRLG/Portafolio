(() => {
  const root = document.documentElement;
  const languageToggle = document.getElementById('languageToggle');
  const themeToggle = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const themeIcon = document.getElementById('themeIcon');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const readPreference = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
  const savePreference = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  let language = readPreference('portfolio-language') === 'en' ? 'en' : 'es';
  let theme = root.dataset.theme === 'dark' ? 'dark' : 'light';

  const english = {
    '.skip': 'Skip to content',
    '.brand-name small': 'Software development',
    '.main-nav a:nth-child(1)': 'Projects',
    '.main-nav a:nth-child(2)': 'About',
    '.main-nav a:nth-child(3)': 'Contact',
    '.hello': 'Hi, I’m Rodri <span aria-hidden="true">✳</span>',
    '.hero-statement': 'I build software that connects <strong>ideas, interfaces, and data.</strong>',
    '.hero-description': 'I study Computer Systems Engineering at ESCOM-IPN. I’m drawn to web products that solve real problems and feel good to use.',
    '.hero-actions .action-primary': 'Explore my work <span aria-hidden="true">↘</span>',
    '.hero-actions .action-text': 'Let’s talk <span aria-hidden="true">↗</span>',
    '.availability': '<span class="availability-dot" aria-hidden="true"></span>Open to internships or part-time roles · Mexico City',
    '.portrait-label span': '01 / PERSON',
    '.portrait-label strong': 'Curious by nature.<br>Engineer in the making.',
    '.work-heading .section-note': 'Selected work',
    '#work-title': 'Projects with<br><em>a story to tell.</em>',
    '.work-heading > p': 'From hackathons to data tools: five ways to solve challenges with software.',
    '#heypey .project-context': 'Cursor Hackathon · Payments',
    '#heypey .project-copy > p:not(.project-context)': 'An interface for preparing charges by voice or keyboard. The merchant reviews the amount and the customer confirms with a word that appears only after the payment is verified.',
    '#heypey .project-link:nth-child(1)': 'View code on GitHub <span aria-hidden="true">↗</span>',
    '#heypey .project-link:nth-child(2)': 'View live demo <span aria-hidden="true">↗</span>',
    '#heypey .media-label': 'HeyPEY · project screen',
    '#kyp .project-context': 'Web application · Verification',
    '#kyp .project-copy > p:not(.project-context)': 'A tool for reviewing suppliers and supporting payment decisions. Its interface brings cases, risk levels, and evidence together in an easy-to-scan inbox.',
    '#kyp .project-tags li:nth-child(1)': 'Verification',
    '#kyp .project-tags li:nth-child(2)': 'Case management',
    '#kyp .project-tags li:nth-child(3)': 'Web interface',
    '#kyp .project-link:nth-child(1)': 'View code on GitHub <span aria-hidden="true">↗</span>',
    '#kyp .project-link:nth-child(2)': 'View live demo <span aria-hidden="true">↗</span>',
    '#kyp .media-label': 'KYP · project screen',
    '#clearhope .project-context': 'Monad Blitz Hackathon · Web3',
    '#clearhope .project-copy > p:not(.project-context)': 'An application built during a weekend hackathon. Its interface connects humanitarian aid with wallet integration and smart contracts on Monad.',
    '#clearhope .project-link:nth-child(1)': 'View code on GitHub <span aria-hidden="true">↗</span>',
    '#clearhope .project-link:nth-child(2)': 'View live demo <span aria-hidden="true">↗</span>',
    '#clearhope .media-label': 'Unidos por México · ClearHope screen',
    '#simulador .project-context': 'Academic project · Statistics',
    '#simulador .project-copy > p:not(.project-context)': 'An interactive tool for exploring probability distributions. FastAPI handles the calculations while React compares simulated and theoretical results in real time.',
    '#simulador .project-link:nth-child(1)': 'View code on GitHub <span aria-hidden="true">↗</span>',
    '#simulador .project-link:nth-child(2)': 'View live demo <span aria-hidden="true">↗</span>',
    '#simulador .media-label': 'Simulator · project screen',
    '#aquanexus .project-context': 'START2026 Hackathon · Water resources',
    '#aquanexus .project-copy > p:not(.project-context)': 'A platform for visualizing and managing water data. It combines interactive maps with a data layer to explore opportunities and resources.',
    '#aquanexus .project-link': 'View code on GitHub <span aria-hidden="true">↗</span>',
    '#aquanexus .media-label': 'AquaCredits · project screen',
    '.about .section-note': 'A little about me',
    '#about-title': 'I like to understand<br><em>how everything works.</em>',
    '.about-copy > p:nth-of-type(2)': 'I’m halfway through my degree at ESCOM, part of IPN. I’m interested in full-stack development and systems that connect hardware, data, and software, from digital logic in the lab to web applications.',
    '.about-copy > p:nth-of-type(3)': 'My projects grow out of classes, hackathons, and curiosity. I’m looking to learn with a team and contribute thoughtful solutions.',
    '.about-facts div:nth-child(1) span': 'Based in',
    '.about-facts div:nth-child(1) strong': 'Mexico City',
    '.about-facts div:nth-child(2) span': 'Education',
    '.about-facts div:nth-child(3) span': 'Languages',
    '.about-facts div:nth-child(3) strong': 'Spanish and upper-intermediate English',
    '.photo-deck-hint': 'Click the photos to see the next one.',
    '#tech-title': 'Tools evolve.<br><em>Good ideas last.</em>',
    '.tech-intro p': 'I work across different layers of a product. These are some of the technologies I’ve used to build my projects.',
    '.contact .section-note': 'The next project',
    '#contact-title': 'Shall we build<br><em>something useful?</em>',
    '.contact > p:not(.section-note)': 'I’m open to internships and part-time software development opportunities in Mexico City. Explore my work on GitHub, connect with me on LinkedIn, or email me.',
    '.site-footer span:nth-child(2)': 'Made with curiosity in Mexico City.',
    '.site-footer a': 'Back to top ↑'
  };
  const attributes = [
    ['.brand', 'aria-label', 'Alan Rodrigo Leaños, go to top'],
    ['.main-nav', 'aria-label', 'Main navigation'],
    ['.header-github', 'aria-label', 'Open Alan Rodrigo Leaños’s GitHub'],
    ['.portrait-frame img', 'alt', 'Alan Rodrigo Leaños in a white T-shirt against a blue and magenta background'],
    ['#heypey .screen img', 'alt', 'HeyPEY screenshot showing the charge amount, QR code, and payment confirmation'],
    ['#kyp .screen img', 'alt', 'KYP screenshot showing a table of suppliers, cases, risks, and amounts'],
    ['#clearhope .screen img', 'alt', 'Unidos por México screenshot showing a humanitarian aid campaign'],
    ['#clearhope .team-photo img', 'alt', 'Alan with his team at Monad Blitz México'],
    ['#simulador .screen img', 'alt', 'Distribution simulator screenshot with a Bernoulli chart and numerical results'],
    ['#aquanexus .screen img', 'alt', 'AquaCredits screenshot with water opportunity rankings and search filters'],
    ['.tech-bands', 'aria-label', 'Technologies I work with'],
    ['#kyp .project-tags', 'aria-label', 'Project areas'],
    ['#clearhope .project-tags', 'aria-label', 'Technologies'],
    ['#simulador .project-tags', 'aria-label', 'Technologies'],
    ['#aquanexus .project-tags', 'aria-label', 'Technologies']
  ];
  const textEntries = Object.entries(english).flatMap(([selector, value]) =>
    [...document.querySelectorAll(selector)].map(element => ({ element, original: element.innerHTML, english: value })));
  const attributeEntries = attributes.flatMap(([selector, attribute, value]) =>
    [...document.querySelectorAll(selector)].map(element => ({ element, attribute, original: element.getAttribute(attribute), english: value })));
  const originalDescription = document.querySelector('meta[name="description"]').content;
  const originalTitle = document.title;

  function setLanguage(next, persist = true) {
    language = next;
    root.lang = next;
    for (const entry of textEntries) entry.element.innerHTML = next === 'en' ? entry.english : entry.original;
    for (const entry of attributeEntries) entry.element.setAttribute(entry.attribute, next === 'en' ? entry.english : entry.original);
    document.title = next === 'en' ? 'Alan Rodrigo Leaños — Portfolio' : originalTitle;
    document.querySelector('meta[name="description"]').content = next === 'en'
      ? 'Portfolio of Alan Rodrigo Leaños. Full-stack development, interfaces, and data from ESCOM-IPN, Mexico City.'
      : originalDescription;
    languageToggle.textContent = next === 'en' ? 'ES' : 'EN';
    languageToggle.setAttribute('aria-label', next === 'en' ? 'Cambiar idioma a español' : 'Change language to English');
    languageToggle.title = next === 'en' ? 'Español' : 'English';
    document.dispatchEvent(new Event('portfolio-language-change'));
    updateThemeControl();
    if (persist) savePreference('portfolio-language', next);
  }

  function updateThemeControl() {
    const dark = theme === 'dark';
    themeLabel.textContent = language === 'en' ? (dark ? 'Light' : 'Dark') : (dark ? 'Claro' : 'Oscuro');
    themeIcon.textContent = dark ? '☀' : '☾';
    themeToggle.setAttribute('aria-label', language === 'en' ? (dark ? 'Activate light mode' : 'Activate dark mode') : (dark ? 'Activar modo claro' : 'Activar modo oscuro'));
    themeToggle.title = themeToggle.getAttribute('aria-label');
    themeToggle.setAttribute('aria-pressed', String(dark));
  }

  function setTheme(next, persist = true) {
    theme = next;
    root.dataset.theme = next;
    themeMeta.content = next === 'dark' ? '#0f1824' : '#e5e7eb';
    updateThemeControl();
    if (persist) savePreference('portfolio-theme', next);
  }
  languageToggle.addEventListener('click', () => setLanguage(language === 'es' ? 'en' : 'es'));
  themeToggle.addEventListener('click', () => setTheme(theme === 'light' ? 'dark' : 'light'));
  setTheme(theme, false);
  setLanguage(language, false);

  const header = document.querySelector('.site-header');
  const progress = document.getElementById('progressBar');
  let ticking = false;

  function updateScrollState() {
    const distance = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${distance > 0 ? Math.min(100, scrollY / distance * 100) : 0}%`;
    header.classList.toggle('scrolled', scrollY > 12);
    ticking = false;
  }

  addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollState);
    }
  }, { passive: true });
  addEventListener('resize', updateScrollState);
  updateScrollState();


  const deck = document.getElementById('photoDeck');
  if (deck) {
    const cards = [...deck.querySelectorAll('.photo-card')];
    const captions = {
      es: ['Con Brais Moure (MoureDev), divulgador de tecnología.', 'En Monad Blitz México.', 'En las oficinas de Google México.'],
      en: ['With Brais Moure (MoureDev), technology educator.', 'At Monad Blitz México.', 'At Google México’s offices.']
    };
    const caption = document.getElementById('photoDeckCaption');
    const counter = document.getElementById('photoDeckCount');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let order = [0, 1, 2];
    let visible = !('IntersectionObserver' in window);
    let pointerInside = false;
    let focused = false;
    let animating = false;
    let timer;
    function updateCaption() {
      caption.textContent = captions[language][order[0]];
      deck.setAttribute('aria-label', (language === 'en' ? 'See next photo. Showing: ' : 'Ver siguiente foto. Mostrando: ') + captions[language][order[0]]);
    }
    document.addEventListener('portfolio-language-change', updateCaption);
    updateCaption();

    function schedule() {
      clearTimeout(timer);
      if (visible && !pointerInside && !focused && !document.hidden && !reducedMotion.matches) {
        timer = setTimeout(() => advance(), 5600);
      }
    }

    function advance() {
      if (animating) return;
      animating = true;
      const outgoing = order.shift();
      order.push(outgoing);
      cards[outgoing].classList.add('is-moving-out');
      cards[order[0]].dataset.depth = '0';
      cards[order[1]].dataset.depth = '1';
      updateCaption();
      counter.textContent = String(order[0] + 1).padStart(2, '0') + ' / 03';
      setTimeout(() => {
        cards[outgoing].dataset.depth = '2';
        cards[outgoing].classList.remove('is-moving-out');
        animating = false;
        schedule();
      }, reducedMotion.matches ? 0 : 440);
    }

    deck.addEventListener('click', () => { advance(); schedule(); });
    deck.addEventListener('pointerenter', () => { pointerInside = true; schedule(); });
    deck.addEventListener('pointerleave', () => { pointerInside = false; schedule(); });
    deck.addEventListener('focus', () => { focused = true; schedule(); });
    deck.addEventListener('blur', () => { focused = false; schedule(); });
    document.addEventListener('visibilitychange', schedule);
    reducedMotion.addEventListener?.('change', schedule);
    if ('IntersectionObserver' in window) {
      const deckObserver = new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        schedule();
      }, { threshold: .25 });
      deckObserver.observe(deck);
    }
    schedule();
  }

  if (!('IntersectionObserver' in window)) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const media = document.querySelectorAll('.project-media');
  if (!reduceMotion.matches) {
    const mediaObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('reveal');
        mediaObserver.unobserve(entry.target);
      }
    }, { threshold: .18 });
    media.forEach(item => mediaObserver.observe(item));
  }

  const links = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const linkFor = new Map(links.map(link => [link.hash.slice(1), link]));
  const navObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach(link => link.removeAttribute('aria-current'));
      linkFor.get(entry.target.id)?.setAttribute('aria-current', 'location');
    }
  }, { rootMargin: '-25% 0px -60% 0px' });
  linkFor.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) navObserver.observe(section);
  });
})();
