/* ============================================
   music — the instrument box (LINDA-TONE 2000)
   Pixel art is drawn from the little maps below (D = dark, M = mid, L = light),
   sounds are synthesized live with the Web Audio API.
   ============================================ */

const LCD = { D: '#1f4a1d', M: '#4f8a4a', L: '#8cc488' };

const art = {
  violin: [
    '..........DD....', '.........DMD....', '........DMD.....', '.......DD.......',
    '......DMD.......', '.....DMMMD......', '....DMMMMMD.....', '....DMLDLMD.....',
    '.....DMDMD......', '....DMMDMMD.....', '...DMMLDLMMD....', '...DMMMDMMMD....',
    '...DMMMMMMMD....', '....DMMMMMD.....', '.....DDDDD......', '................'],
  ukulele: [
    '...........DD...', '..........DMD...', '.........DMD....', '........DMD.....',
    '.......DMD......', '......DMD.......', '....DDDD........', '...DMMMMD.......',
    '..DMMDDMMD......', '..DMDLLDMD......', '..DMMDDMMD......', '...DMMMMD.......',
    '..DMMMMMMD......', '..DMMMMMMD......', '...DDDDDD.......', '................'],
  kazoo: [
    '................', '................', '................', '................',
    '.....DDD........', '....DMMMD.......', 'DDDDDMLMDDDDDD..', 'DMMMMMMMMMMMMMD.',
    'DMLLLLLLLLLLLMD.', 'DMMMMMMMMMMMMD..', 'DDDDDDDDDDDDD...', '................',
    '................', '................', '................', '................'],
  melodica: [
    '................', '................', '................', 'DDDDDDDDDDDDDDD.',
    'DMMMMMMMMMMMMMD.', 'DLDLDLDLDLDLDLD.', 'DLDLDLDLDLDLDLD.', 'DLLLLLLLLLLLLLD.',
    'DLLLLLLLLLLLLLD.', 'DDDDDDDDDDDDDDD.', '.......D........', '.......D........',
    '......DMD.......', '......DDD.......', '................', '................'],
  otamatone: [
    '.......DD.......', '.......DD.......', '.......DD.......', '.......DD.......',
    '.......DD.......', '.......DD.......', '.....DDDDDD.....', '....DMMMMMMD....',
    '...DMMDMMDMMD...', '...DMMMMMMMMD...', '...DMMDDDDMMD...', '...DMMMDDMMMD...',
    '....DMMMMMMD....', '.....DDDDDD.....', '................', '................'],
  ocarina: [
    '................', '................', '................', '................',
    '.........DD.....', '....DDDDDMMD....', '...DMMMMMMMD....', '..DMLMDMMDMMD...',
    '.DMMMMMMMMMMMD..', '.DMMDMMDMMMMMD..', '..DMMMMMMMMMD...', '...DDDDDDDDD....',
    '................', '................', '................', '................'],
  'tongue drum': [
    '................', '................', '................', '....DDDDDDDD....',
    '..DDMMMMMMMMDD..', '.DMMLDMMMMDLMMD.', 'DMMMDDLMMLDDMMMD', 'DMMMMMMDDMMMMMMD',
    'DMMMLDMMMMDLMMMD', '.DMMMMMMMMMMMMD.', '..DDMMMMMMMMDD..', '....DDDDDDDD....',
    '................', '................', '................', '................'],
  voice: [
    '................', '......DDDD......', '.....DLMMMD.....', '.....DMLMMD.....',
    '.....DLMLMD.....', '.....DMMMMD.....', '......DDDD......', '...D...DD...D...',
    '...D...DD...D...', '....DD.DD.DD....', '......DDDD......', '.......DD.......',
    '.....DDDDDD.....', '................', '................', '................'],
  computer: [
    '................', '..DDDDDDDDDDDD..', '..DLLLLLLLLLLD..', '..DLDDLLLLDDLD..',
    '..DLLLLLLLLLLD..', '..DLLDDDDDDLLD..', '..DLLLLLLLLLLD..', '..DDDDDDDDDDDD..',
    '.DMMMMMMMMMMMMD.', 'DMDMDMDMDMDMDMMD', 'DDDDDDDDDDDDDDDD', '................',
    '................', '................', '................', '................'],
};

/* -------------------- the voices -------------------- */
function env(a, g, t, attack, hold, release, peak) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.setValueAtTime(peak, t + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
  return t + attack + hold + release + 0.05;
}

function osc(a, type, freq, t) {
  const o = a.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  return o;
}

function vibrato(a, target, rate, depth, t, delay = 0) {
  const l = a.createOscillator(), g = a.createGain();
  l.frequency.value = rate;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(depth, t + delay + 0.15);
  l.connect(g).connect(target);
  l.start(t);
  return l;
}

const voices = {
  violin(a, f, t) {
    const o = osc(a, 'sawtooth', f, t), lp = a.createBiquadFilter(), g = a.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 2600;
    const v = vibrato(a, o.frequency, 5.5, f * 0.012, t, 0.12);
    o.connect(lp).connect(g).connect(a.destination);
    const end = env(a, g, t, 0.09, 0.45, 0.35, 0.09);
    o.start(t); o.stop(end); v.stop(end);
  },
  ukulele(a, f, t) {
    // Karplus-Strong plucked string
    f *= 2;
    const sr = a.sampleRate, len = Math.floor(sr * 1.2), period = Math.round(sr / f);
    const buf = a.createBuffer(1, len, sr), d = buf.getChannelData(0);
    for (let i = 0; i < period; i++) d[i] = Math.random() * 2 - 1;
    for (let i = period; i < len; i++) d[i] = 0.996 * 0.5 * (d[i - period] + d[i - period + 1]);
    const s = a.createBufferSource(), g = a.createGain();
    s.buffer = buf; g.gain.value = 0.35;
    s.connect(g).connect(a.destination);
    s.start(t);
  },
  kazoo(a, f, t) {
    const o = osc(a, 'sawtooth', f, t), bp = a.createBiquadFilter(), g = a.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 3;
    const v = vibrato(a, o.frequency, 9, f * 0.02, t);
    const ws = a.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 6); }
    ws.curve = curve;
    o.connect(ws).connect(bp).connect(g).connect(a.destination);
    const end = env(a, g, t, 0.03, 0.4, 0.15, 0.12);
    o.start(t); o.stop(end); v.stop(end);
  },
  melodica(a, f, t) {
    const o1 = osc(a, 'square', f, t), o2 = osc(a, 'square', f * 1.004, t);
    const lp = a.createBiquadFilter(), g = a.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 1700;
    o1.connect(lp); o2.connect(lp); lp.connect(g).connect(a.destination);
    const end = env(a, g, t, 0.04, 0.4, 0.12, 0.05);
    o1.start(t); o2.start(t); o1.stop(end); o2.stop(end);
  },
  otamatone(a, f, t) {
    const o = osc(a, 'sawtooth', f * 0.75, t), lp = a.createBiquadFilter(), g = a.createGain();
    o.frequency.exponentialRampToValueAtTime(f, t + 0.12);
    lp.type = 'lowpass'; lp.Q.value = 8;
    lp.frequency.setValueAtTime(300, t);
    lp.frequency.exponentialRampToValueAtTime(1800, t + 0.18);
    lp.frequency.exponentialRampToValueAtTime(500, t + 0.6);
    const v = vibrato(a, o.frequency, 6, f * 0.03, t, 0.2);
    o.connect(lp).connect(g).connect(a.destination);
    const end = env(a, g, t, 0.05, 0.4, 0.2, 0.12);
    o.start(t); o.stop(end); v.stop(end);
  },
  ocarina(a, f, t) {
    f *= 2;
    const o = osc(a, 'sine', f, t), g = a.createGain();
    const v = vibrato(a, o.frequency, 5, f * 0.006, t, 0.1);
    o.connect(g).connect(a.destination);
    const end = env(a, g, t, 0.06, 0.4, 0.2, 0.18);
    o.start(t); o.stop(end); v.stop(end);
    sfx.noise({ dur: 0.25, vol: 0.02, filter: f * 2, q: 2 });
  },
  'tongue drum'(a, f, t) {
    [[1, 0.25], [2.76, 0.05], [5.4, 0.02]].forEach(([m, vol]) => {
      const o = osc(a, 'sine', f * m, t), g = a.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6 / m);
      o.connect(g).connect(a.destination);
      o.start(t); o.stop(t + 1.7);
    });
  },
  voice(a, f, t) {
    const o = osc(a, 'sawtooth', f, t), g = a.createGain();
    const v = vibrato(a, o.frequency, 5, f * 0.01, t, 0.15);
    [[750, 6, 1], [1150, 8, 0.6], [2600, 10, 0.2]].forEach(([fr, q, lvl]) => {
      const bp = a.createBiquadFilter(), lg = a.createGain();
      bp.type = 'bandpass'; bp.frequency.value = fr; bp.Q.value = q; lg.gain.value = lvl;
      o.connect(bp).connect(lg).connect(g);
    });
    g.connect(a.destination);
    const end = env(a, g, t, 0.08, 0.45, 0.25, 0.35);
    o.start(t); o.stop(end); v.stop(end);
  },
  computer(a, f, t) {
    [1, 1.25, 1.5, 2].forEach((m, i) => {
      const o = osc(a, 'square', f * m, t + i * 0.05), g = a.createGain();
      g.gain.setValueAtTime(0.035, t + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.05 + 0.09);
      o.connect(g).connect(a.destination);
      o.start(t + i * 0.05); o.stop(t + i * 0.05 + 0.1);
    });
  },
};

/* -------------------- the box -------------------- */
(function ibox() {
  const box = document.getElementById('ibox');
  if (!box) return;
  const names = Object.keys(art);
  const svg = document.getElementById('ibox-art');
  const label = document.getElementById('ibox-name');
  const screen = document.getElementById('ibox-screen');
  const notesLayer = document.getElementById('ibox-notes');
  const keysEl = document.getElementById('ibox-keys');

  const scale = [
    ['C', 261.63, 'a'], ['D', 293.66, 's'], ['E', 329.63, 'd'], ['F', 349.23, 'f'],
    ['G', 392.0, 'g'], ['A', 440.0, 'h'], ['B', 493.88, 'j'], ['C', 523.25, 'k'],
  ];
  let current = 0;

  function draw() {
    const map = art[names[current]];
    let s = '';
    map.forEach((row, y) => [...row].forEach((ch, x) => {
      if (LCD[ch]) s += `<rect x="${x}" y="${y}" width="1" height="1" fill="${LCD[ch]}"/>`;
    }));
    svg.innerHTML = s;
    label.textContent = names[current];
  }

  function pick(i) {
    current = (i + names.length) % names.length;
    draw();
    sfx.play('blip');
  }

  function play(freq, keyBtn) {
    if (sfx.muted) {
      label.textContent = 'sound is off ↗';
      setTimeout(draw, 1200);
      return;
    }
    try {
      const a = sfx.ctx();
      voices[names[current]](a, freq, a.currentTime + 0.01);
    } catch (_) { return; }
    screen.classList.remove('playing'); void screen.offsetWidth; screen.classList.add('playing');
    const n = document.createElement('span');
    n.className = 'note';
    n.textContent = ['♪', '♫', '♬'][Math.floor(Math.random() * 3)];
    n.style.left = 15 + Math.random() * 70 + '%';
    n.style.top = 40 + Math.random() * 30 + '%';
    notesLayer.appendChild(n);
    n.addEventListener('animationend', () => n.remove());
    if (keyBtn) { keyBtn.classList.add('on'); setTimeout(() => keyBtn.classList.remove('on'), 140); }
  }

  scale.forEach(([note, freq, key]) => {
    const b = document.createElement('button');
    b.textContent = note;
    b.setAttribute('aria-label', `Play ${note} (key ${key.toUpperCase()})`);
    b.addEventListener('pointerdown', () => play(freq, b));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(freq, b); } });
    keysEl.appendChild(b);
  });

  document.getElementById('ibox-prev').addEventListener('click', () => pick(current - 1));
  document.getElementById('ibox-next').addEventListener('click', () => pick(current + 1));
  document.getElementById('ibox-rand').addEventListener('click', () => pick(Math.floor(Math.random() * names.length)));

  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.target.matches('input, textarea')) return;
    const i = scale.findIndex((s) => s[2] === e.key.toLowerCase());
    if (i >= 0) play(scale[i][1], keysEl.children[i]);
    if (e.key === 'ArrowLeft' && box.matches(':hover, :focus-within')) pick(current - 1);
    if (e.key === 'ArrowRight' && box.matches(':hover, :focus-within')) pick(current + 1);
  });

  draw();
})();
