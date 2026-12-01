/* TapATale website interactions */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const APP_URL = 'https://apps.apple.com/app/id6830042388';

  /* ---------- Season: Christmas special icon (Dec 1 – Jan 6) ---------- */
  const now = new Date();
  const festive = now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6);
  if (festive) $('#xmasSpecial').hidden = false;
  $('#year').textContent = now.getFullYear();

  /* ---------- Skies: stars + fireflies (+ snow) ---------- */
  function fillSky(el, stars, flies, snow) {
    if (!el) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < stars; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      s.style.cssText = `left:${rand(0, 100)}%;top:${rand(0, 75)}%;--s:${rand(1, 3.2)}px;--d:${rand(2, 5)}s;--dl:${rand(0, 5)}s`;
      frag.appendChild(s);
    }
    for (let i = 0; i < flies; i++) {
      const f = document.createElement('span');
      f.className = 'firefly';
      f.style.cssText = `left:${rand(2, 96)}%;top:${rand(20, 90)}%;--d:${rand(7, 14)}s;--dl:${rand(-10, 0)}s;` +
        `--x1:${rand(-60, 60)}px;--y1:${rand(-60, 30)}px;--x2:${rand(-60, 60)}px;--y2:${rand(-80, 20)}px;--x3:${rand(-40, 40)}px;--y3:${rand(-30, 30)}px`;
      frag.appendChild(f);
    }
    if (snow) for (let i = 0; i < 26; i++) {
      const sn = document.createElement('span');
      sn.className = 'snowflake';
      sn.textContent = Math.random() > .5 ? '❄' : '•';
      sn.style.cssText = `left:${rand(0, 100)}%;--s:${rand(8, 18)}px;--d:${rand(9, 18)}s;--dl:${rand(-18, 0)}s;--x:${rand(-80, 80)}px`;
      frag.appendChild(sn);
    }
    el.appendChild(frag);
  }
  fillSky($('#sky'), 90, 14, festive && !reduce);
  fillSky($('#sky2'), 50, 8);
  fillSky($('#sky3'), 40, 6);

  /* ---------- Hero device slideshows ---------- */
  $$('.slideshow').forEach((show, k) => {
    const imgs = $$('img', show); let i = 0;
    if (reduce || imgs.length < 2) return;
    setTimeout(() => setInterval(() => {
      imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on');
    }, 3200), k * 1600);
  });

  /* ---------- Tagline word rotator ---------- */
  const words = ['read', 'listen', 'play', 'learn', 'giggle'];
  let wi = 0;
  const rot = $('#rotator');
  if (!reduce) setInterval(() => {
    wi = (wi + 1) % words.length;
    rot.innerHTML = `<span>${words[wi]}</span>`;
  }, 2200);

  /* ---------- Nav ---------- */
  const nav = $('#nav'), burger = $('#burger'), sticky = $('#stickyDl');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  }));
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 40);
    sticky.classList.toggle('show', y > innerHeight * .9 && y < document.documentElement.scrollHeight - innerHeight - 500);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const navObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      $$('#navLinks a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => navObs.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });

  /* ---------- Sound: tiny WebAudio blips + narration ---------- */
  let actx, soundOn = true;
  function blip(freq = 660, dur = .12, type = 'sine', vol = .08) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, actx.currentTime);
      o.frequency.exponentialRampToValueAtTime(freq * 1.6, actx.currentTime + dur);
      g.gain.setValueAtTime(vol, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + dur);
      o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
    } catch (_) { /* audio unavailable */ }
  }
  const tune = notes => notes.forEach((n, i) => setTimeout(() => blip(n, .2, 'triangle', .07), i * 120));

  const synth = window.speechSynthesis;
  let voice = null;
  function pickVoice() {
    if (!synth) return;
    const vs = synth.getVoices().filter(v => /^en/i.test(v.lang));
    voice = vs.find(v => /samantha|karen|moira|tessa|google uk english female|google us english/i.test(v.name)) || vs[0] || null;
  }
  if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }
  function speak(text) {
    if (!synth || !soundOn || !text) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}☀-➿️]/gu, ''));
    if (voice) u.voice = voice;
    u.rate = .95; u.pitch = 1.15;
    const btn = $('#gNarrate');
    u.onstart = () => btn.classList.add('speaking');
    u.onend = u.onerror = () => btn.classList.remove('speaking');
    synth.speak(u);
  }

  /* ---------- Tap sparkles anywhere ---------- */
  const sparkEmojis = ['✨', '⭐', '💛', '🌟'];
  function sparkle(x, y, n = 6) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      s.textContent = sparkEmojis[i % sparkEmojis.length];
      const a = (Math.PI * 2 * i) / n, d = rand(30, 70);
      s.style.cssText = `left:${x - 9}px;top:${y - 9}px;--sx:${Math.cos(a) * d}px;--sy:${Math.sin(a) * d}px`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 850);
    }
  }
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('input, textarea, select, .track, #game, .vframe')) return;
    sparkle(e.clientX, e.clientY, 5);
  });
  $$('.floaty, #heroIcon, .xmas-special').forEach(el => el.addEventListener('click', () => blip(rand(500, 900))));
  $$('.hero h1 .l').forEach(l => l.addEventListener('mouseenter', () => {
    l.style.animation = 'none'; void l.offsetWidth; l.style.animation = 'jelly .6s';
  }));

  /* ---------- Stories shelf ---------- */
  const stories = [
    ['🦁', '🐰', "The Rabbit's Clever Trick", 'A clever little rabbit outsmarts a mighty, proud lion.', 'Brains beat brawn.', 7, 4, '#ffb057', '#ff7a45', '#c24a0f'],
    ['🐦‍⬛', '🐍', "The Crow's Clever Rescue", 'A worried crow asks a wise friend for help saving her family.', 'Wisdom solves big problems.', 5, 2, '#2fd0c0', '#1590a8', '#0d6577'],
    ['🦁', '🐭', "The Lion's Tiny Hero", 'A tiny mouse proves that even the smallest friend can be mighty.', 'No act of kindness is ever wasted.', 6, 2, '#8bd35c', '#3d9a3a', '#25702a'],
    ['🐢', '🐇', "The Tortoise's Steady Win", 'Slow and steady wins the race.', 'Keep going and never give up.', 6, 2, '#e8c33a', '#a99a1e', '#776b10'],
    ['🐢', '🦆', 'The Chatty Tortoise', 'Think before you speak.', 'Think before you speak.', 7, 3, '#4fc3e0', '#2a8f8a', '#1a6563'],
    ['🐒', '🐊', "The Monkey's Clever Escape", 'A clever mind is the best defense.', 'Stay calm and think smart.', 6, 2, '#6ccf6a', '#2f8c47', '#1f6532'],
    ['🦊', '🦁', "The Jackal's Big Lie", 'Never pretend to be someone you are not.', 'Always be yourself.', 7, 3, '#6d8cff', '#3a5bd1', '#283f99'],
    ['🕊️', '🧑‍🌾', "The Birds' Brave Escape", 'Unity is strength.', 'Together we are stronger.', 6, 2, '#79d27a', '#3f9d58', '#2a723f'],
    ['🐐', '🐺', "The Goat's Clever Trick", 'Do not trust strangers blindly.', 'Be careful with strangers.', 6, 2, '#f1c766', '#b5963a', '#7f6922'],
  ];
  const TOTAL_STORIES = 30;
  const shelf = $('#shelf');
  shelf.innerHTML = stories.map(([m, s, t, d, moral, sc, min, a, b, edge], i) => `
    <div class="story reveal" style="--delay:${(i % 3) * .08}s" tabindex="0" role="button" aria-label="${t}. Tap to see the lesson">
      <div class="story-inner">
        <div class="story-face front" style="--bg:linear-gradient(160deg, ${a}, ${b}); --edge:${edge}">
          <span class="badge">▶ ${sc} scenes</span>
          <div class="avatars"><span class="main">${m}</span><span class="side">${s}</span></div>
          <div class="story-info">
            <h3>${t}</h3><p>${d}</p>
            <div class="meta"><span>🕑 ${min} min</span><span>Start Adventure →</span></div>
          </div>
        </div>
        <div class="story-face back" style="--bg:linear-gradient(160deg, ${b}, ${edge}); --edge:${edge}">
          <span class="big">${m}${s}</span>
          <h4>The lesson</h4>
          <blockquote>“${moral}”</blockquote>
          <small>Play it in the TapATale app ✨</small>
        </div>
      </div>
    </div>`).join('') + `
    <a class="more-card reveal" href="${APP_URL}" target="_blank" rel="noopener" style="--delay:.16s; text-decoration:none">
      <div><div class="big">+${TOTAL_STORIES - stories.length}</div><p style="font-weight:800; margin:8px 0 14px">more adventures waiting in the app!</p><span class="btn btn-sun">Get TapATale ⬇</span></div>
    </a>`;
  $$('.story', shelf).forEach(card => {
    const flip = () => { card.classList.toggle('flipped'); blip(card.classList.contains('flipped') ? 760 : 520); };
    card.addEventListener('click', flip);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  });

  /* ---------- Screenshot carousels ---------- */
  const shots = {
    iphone: [
      ['162342', 'Pick a tale', 'Your magical story library'],
      ['162347', 'Story time', 'Read or listen scene by scene'],
      ['162414', 'Drag a friend', 'Help the rabbit face the lion'],
      ['162401', 'Peek in the well', 'Drag the lion to look down'],
      ['162445', 'Save the nest', "The crow's clever rescue"],
      ['162441', 'The royal necklace', 'Fly the crow to the jewels'],
      ['162432', 'Happy ending!', 'Guards chase the sneaky snake'],
    ],
    ipad: [
      ['162546', 'Story library', 'Big, bright cards for little fingers'],
      ['162551', 'Read & listen', 'Narration with every scene'],
      ['162556', 'Into the jungle', 'Drag a friend to the hungry lion'],
      ['162605', 'At the old well', 'The rabbit’s clever trick'],
      ['162618', 'High in the tree', 'A worried crow and her babies'],
      ['162622', 'By the river', 'Drag the crow to the necklace'],
      ['162628', 'The big finish', 'Drag the necklace to the snake'],
    ],
  };
  const frame = (dev, src, alt) => dev === 'iphone'
    ? `<div class="iphone"><span class="btn-side b1"></span><span class="btn-side b2"></span><span class="btn-side b3"></span><span class="btn-side b4"></span><div class="screen"><img src="${src}" alt="${alt}" loading="lazy" draggable="false"></div><span class="island"></span></div>`
    : `<div class="ipad"><span class="btn-top"></span><div class="screen"><img src="${src}" alt="${alt}" loading="lazy" draggable="false"></div></div>`;
  Object.entries(shots).forEach(([dev, list]) => {
    $(`#track-${dev}`).innerHTML = list.map(([id, t, s]) =>
      `<figure class="slide">${frame(dev, `assets/shots/${dev}/${id}.webp`, `TapATale ${dev === 'ipad' ? 'iPad' : 'iPhone'} screenshot: ${t}`)}<figcaption>${t}<small>${s}</small></figcaption></figure>`
    ).join('');
  });

  let device = 'iphone';
  const knob = $('#knob');
  const devBtns = $$('.switch button');
  function placeKnob() {
    const b = devBtns.find(x => x.dataset.dev === device);
    knob.style.width = b.offsetWidth + 'px';
    knob.style.transform = `translateX(${b.offsetLeft - 6}px)`;
  }
  devBtns.forEach(b => b.addEventListener('click', () => {
    device = b.dataset.dev;
    devBtns.forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    $$('.track').forEach(t => { t.hidden = t.dataset.track !== device; });
    placeKnob(); blip(700);
  }));
  addEventListener('resize', placeKnob);
  document.fonts?.ready.then(placeKnob); placeKnob();

  const step = dir => {
    const t = $(`#track-${device}`), slide = t.querySelector('.slide');
    t.scrollBy({ left: dir * (slide.offsetWidth + 34), behavior: 'smooth' });
    blip(dir > 0 ? 720 : 560);
  };
  $('#prev').addEventListener('click', () => step(-1));
  $('#next').addEventListener('click', () => step(1));

  $$('.track').forEach(t => {
    let down = false, startX = 0, startL = 0, moved = false;
    t.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; startX = e.clientX; startL = t.scrollLeft; });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; t.classList.add('is-dragging'); }
      t.scrollLeft = startL - dx;
    });
    addEventListener('pointerup', () => { if (!down) return; down = false; t.classList.remove('is-dragging'); });
    t.addEventListener('click', e => { if (moved) e.preventDefault(); }, true);
  });

  /* ---------- Story spotlight video ---------- */
  const vf = $('#vframe'), sv = $('#spotVideo'), vSound = $('#vSound'), vBar = $('#vBar');
  const loadV = () => { if (!sv.src) sv.src = sv.dataset.src; };
  const playV = () => { loadV(); sv.play().then(() => vf.classList.add('playing')).catch(() => {}); };
  const pauseV = () => { sv.pause(); vf.classList.remove('playing'); };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!reduce) playV(); } else pauseV();
  }, { threshold: .4 }).observe(vf);
  vf.addEventListener('click', e => {
    if (e.target.closest('#vSound')) return;
    sv.paused ? playV() : pauseV();
  });
  vSound.addEventListener('click', () => {
    loadV();
    sv.muted = !sv.muted;
    if (!sv.muted) { sv.currentTime = 0; playV(); }
    vSound.textContent = sv.muted ? '🔈' : '🔊';
    vSound.setAttribute('aria-label', sv.muted ? 'Turn sound on' : 'Turn sound off');
  });
  sv.addEventListener('timeupdate', () => { if (sv.duration) vBar.style.width = (sv.currentTime / sv.duration * 100) + '%'; });

  /* ---------- Stat counters ---------- */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      $$('[data-count]', e.target).forEach(el => {
        const end = +el.dataset.count, suf = el.dataset.suffix || '';
        if (reduce || end === 0) { el.textContent = end + suf; return; }
        const t0 = performance.now(), dur = 1500;
        const tick = now => {
          const p = Math.min(1, (now - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(end * eased) + (p === 1 ? suf : '');
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      countObs.unobserve(e.target);
    });
  }, { threshold: .4 });
  countObs.observe($('#stats'));

  /* ==========================================================
     Mini story game — 3 scenes inside a landscape iPad
     ========================================================== */
  const game = $('#game'), sceneEl = $('#gScene'), bubble = $('#gBubble'),
        startEl = $('#gStart'), winEl = $('#gWin'), countEl = $('#gCount'),
        levelsEl = $$('#levels li'), dots = $$('#gDots i');
  let level = 0, busy = false, timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; };

  function say(text, read = true) {
    bubble.textContent = text;
    bubble.classList.remove('bump'); void bubble.offsetWidth; bubble.classList.add('bump');
    if (read) speak(text);
  }
  const el = (cls, html = '', style = '', tag = 'div') => {
    const d = document.createElement(tag); d.className = cls; d.innerHTML = html; if (style) d.style.cssText = style;
    if (tag === 'button') d.type = 'button';
    sceneEl.appendChild(d); return d;
  };
  const center = node => {
    const g = game.getBoundingClientRect(), r = node.getBoundingClientRect();
    return { x: r.left - g.left + r.width / 2, y: r.top - g.top + r.height / 2, w: g.width, h: g.height };
  };
  const hit = (a, b, pad = .6) => {
    const p = center(a), q = center(b), r = b.getBoundingClientRect();
    return Math.hypot(p.x - q.x, p.y - q.y) < Math.max(r.width, r.height) * pad;
  };
  function confetti(xPct = 50, yPct = 40, n = 40) {
    const colors = ['#ffc83d', '#ff6fb5', '#7b5cff', '#6fd36a', '#4fb3ff', '#ff8a3d'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('span');
      c.className = 'confetti';
      c.style.cssText = `left:${xPct}%;top:${yPct}%;background:${colors[i % colors.length]};--cx:${rand(-45, 45)}cqw;--cy:${rand(-35, 40)}cqh;--cr:${rand(-720, 720)}deg`;
      game.appendChild(c);
      setTimeout(() => c.remove(), 1700);
    }
  }
  function popText(text, node) {
    const p = center(node);
    const t = document.createElement('span');
    t.className = 'g-pop'; t.textContent = text;
    t.style.left = (p.x / p.w * 100) + '%'; t.style.top = (p.y / p.h * 100 - 6) + '%';
    game.appendChild(t); setTimeout(() => t.remove(), 1000);
  }
  function guideHand(from, to) {
    const a = center(from), b = center(to);
    el('g-hand', '👆', `left:${a.x / a.w * 100}%;top:${a.y / a.h * 100}%;--gx:${b.x - a.x}px;--gy:${b.y - a.y}px`);
  }

  /* Drag helper: positions are % of the game area, element centred via CSS translate */
  function draggable(node, { targets, onDrop }) {
    let drag = null;
    const home = { left: node.style.left, top: node.style.top };
    node.addEventListener('pointerdown', e => {
      if (busy || node.classList.contains('gone')) return;
      e.preventDefault();
      node.setPointerCapture(e.pointerId);
      drag = { g: game.getBoundingClientRect() };
      node.classList.remove('snap'); node.classList.add('dragging', 'picked');
      $$('.g-hand', sceneEl).forEach(h => h.remove());
      blip(600);
    });
    node.addEventListener('pointermove', e => {
      if (!drag) return;
      const { g } = drag;
      const x = Math.max(4, Math.min(96, (e.clientX - g.left) / g.width * 100));
      const y = Math.max(8, Math.min(94, (e.clientY - g.top) / g.height * 100));
      node.style.left = x + '%'; node.style.top = y + '%';
      targets().forEach(t => t.classList.toggle('hot', hit(node, t)));
    });
    const end = () => {
      if (!drag) return;
      drag = null; node.classList.remove('dragging');
      const t = targets().find(t => hit(node, t));
      targets().forEach(x => x.classList.remove('hot'));
      if (t) onDrop(node, t);
      else {
        node.classList.add('snap'); node.style.left = home.left; node.style.top = home.top;
        say('Almost! Try again 💪', false);
        blip(300, .15, 'square', .03);
      }
    };
    node.addEventListener('pointerup', end);
    node.addEventListener('pointercancel', end);
    node.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      const t = targets()[0]; if (!t || busy || node.classList.contains('gone')) return;
      const p = center(t);
      node.style.left = (p.x / p.w * 100) + '%'; node.style.top = (p.y / p.h * 100) + '%';
      onDrop(node, t);
    });
  }

  const scenes = [
    { // 1 — Foxy's magic book
      bg: 'bg-night',
      intro: 'Can you help Foxy find the magic book? Drag Foxy to the glowing book!',
      hint: 'Drag Foxy to the magic book! 📖',
      build() {
        for (let i = 0; i < 28; i++) el('g-star', '', `left:${rand(2, 98)}%;top:${rand(4, 52)}%;animation-delay:${rand(0, 3)}s`);
        el('g-moon');
        el('g-hill', '', 'left:-15%;right:30%;bottom:-24%;height:52%;background:#2c7a47');
        el('g-hill', '', 'left:25%;right:-20%;bottom:-28%;height:50%;background:#37945a');
        el('g-prop g-sway', '🌲', 'left:3%;bottom:30%;font-size:15cqw');
        el('g-prop g-sway', '🌳', 'right:2%;bottom:28%;font-size:14cqw;animation-delay:1s');
        el('g-prop', '🍄', 'left:36%;bottom:16%;font-size:5cqw');
        el('g-prop', '🌼', 'left:58%;bottom:8%;font-size:4cqw');
        const book = el('g-target', '📖', 'left:74%;top:68%');
        const fox = el('g-drag', '🦊', 'left:18%;top:70%', 'button');
        fox.setAttribute('aria-label', 'Foxy — drag me to the book');
        later(() => guideHand(fox, book), 700);
        draggable(fox, {
          targets: () => [book],
          onDrop: (n, t) => {
            n.classList.add('snap'); n.style.left = '64%'; n.style.top = '56%';
            t.classList.add('open');
            for (let i = 0; i < 5; i++) later(() => popText(['✨', '⭐', '🌟'][i % 3], t), i * 120);
            confetti(74, 62, 30); tune([523, 659, 784]);
            say('Hooray! The magic book is open! 🎉');
            complete();
          },
        });
      },
    },
    { // 2 — the hungry lion
      bg: 'bg-jungle',
      intro: 'Oh no, the lion is so hungry! Drag three yummy fruits to the lion.',
      hint: 'Feed the hungry lion 3 fruits! 🍎',
      build() {
        el('g-ray', '', 'left:58%;--r:12deg;transform:rotate(12deg)');
        el('g-ray', '', 'left:72%;--r:-6deg;transform:rotate(-6deg);animation-delay:2s');
        el('g-vines', '🌿🍃🌿🌿🍃🌿🍃🌿🌿🍃🌿🍃🌿🌿🍃🌿');
        el('g-prop g-sway', '🌴', 'left:42%;bottom:34%;font-size:13cqw');
        el('g-prop', '🌿', 'right:4%;bottom:8%;font-size:8cqw');
        el('g-prop', '🍄', 'left:46%;bottom:6%;font-size:5cqw');
        el('g-rock');
        const lion = el('g-lion', '🦁', 'left:23%;top:62%');
        const hearts = el('g-hearts', '🤍🤍🤍', 'left:23%;top:31%');
        let fed = 0;
        const fruits = [['🍎', 62, 36], ['🍌', 74, 30], ['🍉', 86, 38], ['🍇', 68, 56], ['🍓', 82, 60]];
        const nodes = fruits.map(([f, x, y], i) => {
          const n = el('g-drag g-fruit', f, `left:${x}%;top:${y}%;animation-delay:${-i * .4}s`, 'button');
          n.setAttribute('aria-label', 'Fruit — drag to the lion');
          return n;
        });
        later(() => guideHand(nodes[0], lion), 700);
        nodes.forEach(n => draggable(n, {
          targets: () => [lion],
          onDrop: (node) => {
            node.classList.add('gone');
            fed++;
            hearts.textContent = '❤️'.repeat(fed) + '🤍'.repeat(Math.max(0, 3 - fed));
            lion.classList.remove('chomp'); void lion.offsetWidth; lion.classList.add('chomp');
            popText(['Yum! 😋', 'Munch! 💛', 'Delicious! 🤩'][fed - 1] || 'Yum!', lion);
            blip(420 + fed * 120, .18, 'triangle', .09);
            if (fed >= 3) {
              nodes.forEach(x => x.classList.add('gone'));
              confetti(23, 50, 34); tune([392, 523, 659, 784]);
              say('Thank you, little friend! 🦁💛');
              complete();
            } else say(`Yum! ${3 - fed} more, please! 🍌`, false);
          },
        }));
      },
    },
    { // 3 — firefly night
      bg: 'bg-river',
      intro: 'It is getting dark! Tap the glowing fireflies to light up the night.',
      hint: 'Tap 6 fireflies to fill the jar! ✨',
      build() {
        for (let i = 0; i < 26; i++) el('g-star', '', `left:${rand(2, 98)}%;top:${rand(4, 40)}%;animation-delay:${rand(0, 3)}s`);
        el('g-prop', '🌙', 'right:8%;top:16%;font-size:8cqw');
        el('g-prop g-sway', '🌾', 'left:2%;bottom:14%;font-size:10cqw');
        el('g-prop g-sway', '🌾', 'right:3%;bottom:16%;font-size:11cqw;animation-delay:1.2s');
        el('g-prop', '🪷', 'left:30%;top:52%;font-size:5cqw');
        el('g-prop', '🐸', 'left:66%;top:50%;font-size:5.5cqw');
        const jar = el('g-jar', '🫙');
        const counter = el('g-counter', '✨ 0 / 6');
        let caught = 0;
        const spot = () => ({ x: rand(8, 92), y: rand(24, 70) });
        for (let i = 0; i < 6; i++) {
          const p = spot();
          const f = el('ff', '', `left:${p.x}%;top:${p.y}%;animation-delay:${-i * .2}s`, 'button');
          f.setAttribute('aria-label', 'Firefly — tap to catch');
          const wander = () => { if (!f.classList.contains('caught')) { const q = spot(); f.style.left = q.x + '%'; f.style.top = q.y + '%'; } };
          later(wander, 200 + i * 150);
          timers.push(setInterval(wander, 1900 + i * 120));
          const catchIt = e => {
            e.preventDefault(); e.stopPropagation();
            if (busy || f.classList.contains('caught')) return;
            f.classList.add('caught'); f.style.left = '50%'; f.style.top = '86%';
            caught++;
            counter.textContent = `✨ ${caught} / 6`;
            jar.style.setProperty('--glow', caught / 6);
            blip(560 + caught * 90, .14, 'triangle', .08);
            if (e.clientX) sparkle(e.clientX, e.clientY, 5);
            if (caught === 6) {
              confetti(50, 70, 40); tune([523, 659, 784, 1046]);
              say('Wow! The whole night is glowing! ✨');
              complete();
            } else if (caught === 3) say('Great job! 3 more fireflies! 🌟', false);
          };
          f.addEventListener('pointerdown', catchIt);
          f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') catchIt(e); });
        }
      },
    },
  ];

  function setLevelUI() {
    levelsEl.forEach((li, i) => li.classList.toggle('active', i === level));
    dots.forEach((d, i) => d.classList.toggle('on', i === level));
    countEl.textContent = `${level + 1} of ${scenes.length}`;
  }
  function loadScene(i, animate = true) {
    clearTimers();
    level = i; busy = false;
    sceneEl.className = 'g-scene ' + scenes[i].bg + (animate ? ' turn-in' : '');
    sceneEl.innerHTML = '';
    scenes[i].build();
    setLevelUI();
    say(scenes[i].hint, false);
    later(() => speak(scenes[i].intro), 400);
  }
  function complete() {
    busy = true;
    levelsEl[level].classList.add('done');
    later(() => {
      if (level < scenes.length - 1) {
        sceneEl.classList.remove('turn-in'); sceneEl.classList.add('turn-out');
        blip(880, .25, 'sine', .05);
        later(() => loadScene(level + 1), 560);
      } else {
        winEl.classList.add('show');
        confetti(50, 30, 70);
        speak('Story complete! You are a TapATale hero!');
      }
    }, 1700);
  }
  function resetGame() {
    clearTimers(); if (synth) synth.cancel();
    winEl.classList.remove('show');
    levelsEl.forEach(li => li.classList.remove('done', 'active'));
    level = 0; busy = true;
    sceneEl.className = 'g-scene ' + scenes[0].bg; sceneEl.innerHTML = '';
    scenes[0].build(); clearTimers();
    bubble.textContent = ''; setLevelUI();
    startEl.classList.remove('hide');
  }
  $('#gGo').addEventListener('click', () => {
    startEl.classList.add('hide');
    tune([523, 784]);
    loadScene(0, false);
  });
  $('#gReplay').addEventListener('click', () => {
    winEl.classList.remove('show'); levelsEl.forEach(li => li.classList.remove('done')); loadScene(0);
  });
  $('#gExit').addEventListener('click', resetGame);
  const soundBtn = $('#gSound');
  function updateSoundBtn() {
    soundBtn.textContent = soundOn ? '🔊' : '🔇';
    soundBtn.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
  }
  $('#gNarrate').addEventListener('click', () => {
    if (!soundOn) { soundOn = true; updateSoundBtn(); }
    speak(scenes[level].intro);
  });
  soundBtn.addEventListener('click', () => { soundOn = !soundOn; if (!soundOn && synth) synth.cancel(); updateSoundBtn(); });
  resetGame();

  /* ---------- Legal tabs (supports #privacy / #terms deep links) ---------- */
  function showDoc(name, scroll) {
    $$('.tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
    $('#doc-privacy').hidden = name !== 'privacy';
    $('#doc-terms').hidden = name !== 'terms';
    if (scroll) $('#legal').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('.tab').forEach(t => t.addEventListener('click', () => {
    showDoc(t.dataset.tab);
    history.replaceState(null, '', '#' + t.dataset.tab);
  }));
  $$('a[data-tab]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); showDoc(a.dataset.tab, true);
    history.replaceState(null, '', '#' + a.dataset.tab);
  }));
  const fromHash = () => {
    const h = location.hash.slice(1);
    if (h === 'privacy' || h === 'terms') showDoc(h, true);
  };
  addEventListener('hashchange', fromHash);
  fromHash();

  /* ---------- Contact form → mailto ---------- */
  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const invalid = [...f.querySelectorAll('[required]')].find(i => !i.value.trim() || (i.type === 'email' && !i.checkValidity()));
    if (invalid) { invalid.focus(); invalid.style.borderColor = '#ff6fb5'; setTimeout(() => (invalid.style.borderColor = ''), 1500); return; }
    const subject = `TapATale – ${f.topic.value}`;
    const body = `${f.message.value}\n\n— ${f.name.value} (${f.email.value})`;
    location.href = `mailto:mprabtani@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- Hero parallax ---------- */
  const stage3d = $('.stage');
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    $('.hero').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      stage3d.style.transform = `translate(${x * -16}px, ${y * -12}px)`;
    });
  }

  /* ---------- Block pinch / double-tap zoom on iOS Safari (it ignores user-scalable=no) ---------- */
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t =>
    document.addEventListener(t, e => e.preventDefault(), { passive: false }));
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  let lastTouch = 0;
  document.addEventListener('touchend', e => {
    const t = Date.now();
    if (t - lastTouch < 300 && !e.target.closest('input, textarea, select, a, button')) e.preventDefault();
    lastTouch = t;
  }, { passive: false });

  $$('.reveal').forEach(n => revObs.observe(n));
})();
