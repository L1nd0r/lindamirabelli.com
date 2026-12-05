/* ============================================
   linda ✿ portfolio — shared interactions
   (sounds, cursor trail, sparkles, dragging, lightbox)
   ============================================ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch (_) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* private mode */ }
  },
};

/* -------------------- Sound engine (all synthesized, no audio files) -------------------- */
const sfx = (() => {
  let ctx;
  let muted = store.get('muted', false);

  function ac() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  // browsers only allow sound after the first click/tap/key
  ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, () => { try { ac(); } catch (_) {} }, { once: true }));

  function tone({ type = 'square', freq = 440, to, dur = 0.12, vol = 0.05, delay = 0 }) {
    const a = ac();
    const t = a.currentTime + delay;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function noise({ dur = 0.2, vol = 0.08, filter = 2000, q = 1, type = 'bandpass', delay = 0 }) {
    const a = ac();
    const t = a.currentTime + delay;
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = type; f.frequency.value = filter; f.Q.value = q;
    const g = a.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
  }

  // a small cartoon "moo": soft triangle voice, goes up then down, with a wobble (not a fart, promise)
  function moo() {
    const a = ac();
    const t = a.currentTime;
    const o = a.createOscillator(), o2 = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain();
    const f = a.createBiquadFilter(), g = a.createGain();
    o.type = 'triangle'; o2.type = 'sine';
    [o, o2].forEach((x, k) => {
      const m = k ? 2 : 1;
      x.frequency.setValueAtTime(330 * m, t);
      x.frequency.linearRampToValueAtTime(420 * m, t + 0.18);
      x.frequency.linearRampToValueAtTime(300 * m, t + 0.7);
    });
    lfo.frequency.value = 7; lg.gain.value = 9;
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.06);
    g.gain.setValueAtTime(0.2, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    const g2 = a.createGain(); g2.gain.value = 0.35;
    o.connect(f); o2.connect(g2).connect(f); f.connect(g).connect(a.destination);
    [o, o2, lfo].forEach((x) => { x.start(t); x.stop(t + 0.8); });
  }

  const sounds = {
    blip: () => tone({ freq: 880, dur: 0.08, vol: 0.04 }),
    blop: () => tone({ freq: 660, dur: 0.08, vol: 0.04 }),
    pop: () => tone({ type: 'sine', freq: 300, to: 900, dur: 0.09, vol: 0.12 }),
    squeak: () => tone({ type: 'sine', freq: 1200, to: 2200, dur: 0.12, vol: 0.06 }),
    boing: () => { tone({ type: 'triangle', freq: 180, to: 700, dur: 0.25, vol: 0.12 }); tone({ type: 'triangle', freq: 700, to: 400, dur: 0.2, vol: 0.06, delay: 0.22 }); },
    tune: () => [523, 659, 784, 1047].forEach((f, i) => tone({ type: 'triangle', freq: f, dur: 0.18, vol: 0.06, delay: i * 0.08 })),
    shutter: () => { noise({ dur: 0.05, vol: 0.2, filter: 4000 }); noise({ dur: 0.08, vol: 0.15, filter: 2500, delay: 0.07 }); },
    static: () => noise({ dur: 0.35, vol: 0.06, filter: 3000, q: 0.3 }),
    swish: () => noise({ dur: 0.3, vol: 0.12, filter: 1200, q: 4 }),
    coin: () => { tone({ freq: 988, dur: 0.07, vol: 0.05 }); tone({ freq: 1319, dur: 0.25, vol: 0.05, delay: 0.07 }); },
    sad: () => { tone({ type: 'triangle', freq: 392, dur: 0.2, vol: 0.06 }); tone({ type: 'triangle', freq: 330, dur: 0.35, vol: 0.06, delay: 0.18 }); },
    moo,
  };

  return {
    play(name) {
      if (muted || !sounds[name]) return;
      try { sounds[name](); } catch (_) { /* sound is optional */ }
    },
    tone(opts) { if (!muted) try { tone(opts); } catch (_) {} },
    noise(opts) { if (!muted) try { noise(opts); } catch (_) {} },
    ctx: () => ac(),
    get muted() { return muted; },
    toggle() { muted = !muted; store.set('muted', muted); return muted; },
  };
})();

/* every [data-sound-toggle] button mutes/unmutes the whole site */
document.querySelectorAll('[data-sound-toggle]').forEach((btn) => {
  const paint = () => {
    btn.textContent = sfx.muted ? 'sound: off' : 'sound: on';
    btn.setAttribute('aria-pressed', String(!sfx.muted));
    btn.setAttribute('aria-label', sfx.muted ? 'Turn sounds on' : 'Turn sounds off');
  };
  paint();
  btn.addEventListener('click', () => { sfx.toggle(); paint(); sfx.play('pop'); });
});

/* elements with data-hover-sound / data-click-sound */
document.addEventListener('pointerenter', (e) => {
  const el = e.target.closest && e.target.closest('[data-hover-sound]');
  if (el && e.target === el) sfx.play(el.dataset.hoverSound);
}, true);
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-click-sound]');
  if (el) sfx.play(el.dataset.clickSound);
});

/* -------------------- Cursor sparkle trail -------------------- */
if (!reduceMotion && finePointer) {
  const colors = ['#ff3fbf', '#ffcbf2', '#3dff6e', '#ffffff', '#ffd84d'];
  const glyphs = ['✦', '✧', '♥', '⋆'];
  let last = 0;
  window.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - last < 45) return;
    last = now;
    const t = document.createElement('span');
    t.className = 'trail';
    t.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
    t.style.left = e.clientX + 'px';
    t.style.top = e.clientY + 'px';
    t.style.setProperty('--c', colors[Math.floor(Math.random() * colors.length)]);
    document.body.appendChild(t);
    t.addEventListener('animationend', () => t.remove());
  });
}

/* -------------------- Draggable stickers --------------------
   Any .drag element inside a positioned container can be dragged.
   A short drag still counts as a click; a real drag cancels the click.
   With data-save="key" the position is remembered for this visitor. */
function makeDraggable(el, { onDrop } = {}) {
  const key = el.dataset.save ? 'pos:' + el.dataset.save : null;
  const saved = key && store.get(key, null);
  if (saved) { el.style.left = saved.x + '%'; el.style.top = saved.y + '%'; }

  let start = null;
  let moved = false;

  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || getComputedStyle(el).position !== 'absolute') return;
    const parent = el.offsetParent.getBoundingClientRect();
    start = { px: e.clientX, py: e.clientY, left: el.offsetLeft, top: el.offsetTop, parent };
    moved = false;
    el.setPointerCapture(e.pointerId);
  });

  el.addEventListener('pointermove', (e) => {
    if (!start) return;
    const dx = e.clientX - start.px;
    const dy = e.clientY - start.py;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    if (!moved) { moved = true; el.classList.add('dragging'); sfx.play('squeak'); }
    const x = ((start.left + dx) / start.parent.width) * 100;
    const y = ((start.top + dy) / start.parent.height) * 100;
    el.style.left = Math.max(-5, Math.min(95, x)) + '%';
    el.style.top = Math.max(-5, Math.min(95, y)) + '%';
  });

  const end = () => {
    if (!start) return;
    if (moved) {
      el.classList.remove('dragging');
      if (key) store.set(key, { x: parseFloat(el.style.left), y: parseFloat(el.style.top) });
      sfx.play('pop');
      onDrop && onDrop(el);
    }
    start = null;
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);

  // swallow the click that ends a drag, so links don't fire
  el.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopImmediatePropagation(); moved = false; } }, true);
  el.addEventListener('dragstart', (e) => e.preventDefault());
}
document.querySelectorAll('.drag').forEach((el) => makeDraggable(el));

/* -------------------- Click a picture to see it big -------------------- */
(function lightbox() {
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Picture');
  box.innerHTML = '<button class="btn close">close</button><figure><img alt=""><figcaption></figcaption></figure>';
  document.body.appendChild(box);
  const img = box.querySelector('img');
  let from = null;
  const close = () => { box.classList.remove('open'); sfx.play('blop'); if (from) from.focus(); };
  const open = (t) => {
    from = t;
    img.src = t.dataset.zoom || t.src;
    img.alt = t.alt || (t.querySelector('img') || {}).alt || '';
    box.querySelector('figcaption').textContent = t.dataset.caption || img.alt;
    box.classList.add('open');
    box.querySelector('.close').focus();
    sfx.play('blip');
  };
  const prep = () => document.querySelectorAll('img[data-zoom]:not([tabindex])').forEach((t) => {
    t.tabIndex = 0; t.setAttribute('role', 'button'); t.classList.add('zoomable');
  });
  prep();
  const cart = document.getElementById('cartridge');
  if (cart) new MutationObserver(prep).observe(cart, { childList: true });
  document.addEventListener('click', (e) => { const t = e.target.closest('[data-zoom]'); if (t) open(t); });
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('.close')) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && box.classList.contains('open')) close();
    if (e.key === 'Enter' && e.target.matches('img[data-zoom]')) { e.preventDefault(); open(e.target); }
  });
})();

/* -------------------- The x on windows really works -------------------- */
document.querySelectorAll('.titlebar .x').forEach((x) => {
  const b = document.createElement('button');
  b.className = 'x';
  b.textContent = 'x';
  b.setAttribute('aria-label', 'Close or reopen this window');
  b.addEventListener('click', () => {
    const shut = b.closest('.window').classList.toggle('shut');
    b.textContent = shut ? '+' : 'x';
    sfx.play(shut ? 'sad' : 'pop');
  });
  x.replaceWith(b);
});

/* -------------------- "linda says..." --------------------
   each page writes its own line in the html: <span id="says">...</span> */

/* -------------------- The caterpillar --------------------
   sprite sheet: assets/img/caterpillar.png (made by _tools/make_caterpillar.py)
   rows: walk, idle, sleep. 4 frames of 32x20 each, facing right */
(function caterpillar() {
  const el = document.createElement('div');
  el.id = 'buddy';
  el.setAttribute('aria-hidden', 'true');
  document.body.appendChild(el);
  const S = 3, FW = 32 * S, FH = 20 * S;
  const rows = { walk: [0, 230], idle: [1, 450], sleep: [2, 600] };
  let x = innerWidth - 110, y = innerHeight - 60, tx = x, ty = y;
  let name = 'idle', frame = 0, next = 0, last = 0, still = 0, face = 1, tilt = 0;

  const look = (e) => { tx = e.clientX; ty = e.clientY; };
  addEventListener('pointermove', look);
  addEventListener('pointerdown', look);

  function tick(t) {
    const dt = Math.min(50, t - last); last = t;
    const dx = tx - x, dy = ty - y + 30, d = Math.hypot(dx, dy);
    // stops a little before the cursor so it never sits on what you're clicking
    const walking = !reduceMotion && d > (name === 'walk' ? 40 : 70);
    if (walking) {
      const step = (32 + d * 0.08) * dt / 1000;
      x += dx / d * step; y += dy / d * step; still = 0;
      if (Math.abs(dx) > 4) face = dx > 0 ? 1 : -1;
      tilt = Math.max(-35, Math.min(35, Math.atan2(dy, Math.abs(dx)) * 180 / Math.PI)) * face;
    } else { still += dt; tilt *= 0.9; }
    const want = walking ? 'walk' : still > 9000 ? 'sleep' : 'idle';
    if (want !== name) { name = want; frame = 0; next = t + rows[name][1]; }
    else if (t > next) { frame = (frame + 1) % 4; next = t + rows[name][1]; }
    el.style.backgroundPosition = `${-frame * FW}px ${-rows[name][0] * FH}px`;
    el.style.transform = `translate(${x - FW / 2}px, ${y - FH / 2}px) rotate(${tilt}deg) scaleX(${face})`;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* -------------------- YouTube: only loads when you click --------------------
   <a class="vid" data-yt="VIDEO_ID" data-start="SECONDS" href="https://youtu.be/VIDEO_ID">
   (opened as a local file, youtube refuses to play inside the page, so the link opens youtube in a tab) */
document.addEventListener('click', (e) => {
  const v = e.target.closest('a[data-yt]');
  if (!v || location.protocol === 'file:') return;
  e.preventDefault();
  const start = v.dataset.start ? '&start=' + v.dataset.start : '';
  v.outerHTML = `<iframe class="vid" src="https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1${start}" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
});
