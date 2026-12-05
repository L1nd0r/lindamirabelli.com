/* ============ YOUR GAMES: edit the text here ============
   upload = the number itch.io uses for the playable version */
const games = [
  {
    id: 'snort-quest', title: 'Snort Quest', year: 'Jan 2025', theme: 'bubbles',
    image: 'snort.png', upload: 12607517, ratio: '980 / 640',
    desc: "what's the first thing you think about bubbles? if the answer is the echidna, an animal that makes cute bubbles with its nose, let's connect because i like your brain",
    award: 'won BEST GAME DESIGN at the Global Game Jam 2025',
    part: 'game idea, some art, some code, UI',
    link: 'https://punkpebblestudio.itch.io/snort-quest-ggj-2025',
    photos: [['snortquest-maliytvideoscreenshotteam.jpg', 'the team, as drawn in the video']],
    videos: [{ id: 'kEZ4JXnTGeQ', title: 'very cool video about the whole jam', note: 'in here i am defined as the "jack of all trades"' }],
  },
  {
    id: 'shadow-of-an-absence', title: 'Shadow of an Absence', year: 'Jun 2025', theme: 'an actual letter',
    image: 'shadow.png', upload: 14180617, ratio: '980 / 640',
    desc: 'postal game jam, first time doing pixel art! we could not finish the game in time but still fun',
    part: 'game art, level design',
    link: 'https://punkpebblestudio.itch.io/postal-games-jam-2025',
  },
  {
    id: 'gillbert', title: 'Gillbert the Pufferfish', year: 'Oct 2026', theme: 'a Dixit card',
    image: 'gillbert.jpg', upload: 20323222, ratio: '980 / 640',
    desc: 'do you know the pseudoscientific claim that dolphins get high on pufferfish venom? we made a game about that for an actual university project',
    part: 'game idea, redesign after time constraints, alt controller (software and hardware)',
    link: 'https://kozselka04.itch.io/gillbert',
    more: [
      ['how we made it (notion)', 'https://app.notion.com/p/dandymaro/Gillbert-the-Pufferfish-3e988488af49802890e3c644f444f182'],
      ['my alt controller challenge (notion)', 'https://app.notion.com/p/dandymaro/ALT-CTRL-40688488af498008a750c93eb63af2b7'],
    ],
    photos: [
      ['gillbert-altcontrol.jpg', 'the alt controller. you blow into it'],
      ['gillbert-sharktrynaeatu.jpg', 'shark tryna eat u'],
      ['gillbert-dolphin.jpg', 'a dolphin'],
      ['gillbert-dolphincovenetrance.jpg', 'entrance of the dolphin cove'],
      ['gillbert-foodinteraction.jpg', 'food'],
      ['gillbert-beforeshader.jpg', 'before the shader'],
      ['gillbert-aftershader.jpg', 'after the shader'],
    ],
    videos: [
      { id: '1b2xsHKeZUE', title: 'demo day: the dolphin and the "gambling"' },
      { id: 'PGUAsVRXuMw', title: 'demo day: shark attack!', tall: true },
    ],
  },
  {
    id: 'long-arms-guido', title: 'Long Arms Guido', year: 'Jan 2026', theme: 'reaching out',
    image: 'guido.png', upload: 16185595, ratio: '1280 / 740',
    desc: 'First solo jam and I wanted to make a psychological thriller escape room with a violin performance and a Christmas dinner in the same 48hrs. This is what i had to come up with 8h before the deadline to have something.',
    part: 'All of it. I learned my lesson for next time.',
    link: 'https://l1nd0rrr.itch.io/long-arms-guido',
  },
];

const $ = (id) => document.getElementById(id);
const IMG = 'assets/img/games/';
let i = 0;

/* ---------- choosing on the DS ---------- */
function drawDS() {
  const g = games[i];
  $('ds-top').innerHTML = `<div class="screen-top"><img src="${IMG + g.image}" alt="">
    <div class="label"><span>${g.title}</span><small>${g.year} / theme: ${g.theme}</small></div>${g.award ? '<span class="award">★ BEST GAME DESIGN ★</span>' : ''}</div>`;
  $('ds-bottom').innerHTML = `<div class="screen-bottom"><p class="desc">${g.desc}</p>
    <p><b>my part:</b> ${g.part}</p><button class="go" data-action="open">press A</button></div>`;
}
function press(action) {
  if (action === 'open') { sfx.play('coin'); location.hash = games[i].id; return; }
  i = (i + (action === 'next' ? 1 : games.length - 1)) % games.length;
  sfx.play('blip');
  drawDS();
}
$('ds').addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]');
  if (b) press(b.dataset.action);
});
document.addEventListener('keydown', (e) => {
  if ($('picker').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const action = { ArrowRight: 'next', ArrowLeft: 'prev', a: 'open', A: 'open' }[e.key];
  if (action) { e.preventDefault(); press(action); }
});

/* ---------- the game's own page ---------- */
const win = (title, body, cls = '') => `<div class="window ${cls}"><div class="titlebar"><span>${title}</span></div>${body}</div>`;
function drawGame(g) {
  const photos = (g.photos || []).map(([f, c]) => `<img src="${IMG + f}" alt="${c}" data-zoom data-caption="${c}">`).join('');
  const videos = (g.videos || []).map((v) => win(v.title,
    `<a class="vid" data-yt="${v.id}" href="https://youtu.be/${v.id}" target="_blank" rel="noopener" aria-label="Play video: ${v.title.replace(/"/g, '')}"
      style="background-image:url(https://i.ytimg.com/vi/${v.id}/hqdefault.jpg)"></a>${v.note ? `<div class="window-body">${v.note}</div>` : ''}`,
    v.tall ? 'tall' : '')).join('');
  $('cartridge').className = 'cartridge';
  $('cartridge').innerHTML = `
    <div><a class="btn" href="#">◀ back to the DS</a></div>
    ${win(g.title, `<iframe class="play" style="aspect-ratio:${g.ratio}" src="https://itch.io/embed-upload/${g.upload}?color=000000" title="Play ${g.title}" allow="autoplay; fullscreen *; gamepad; microphone" allowfullscreen></iframe>`)}
    <div class="${photos ? 'row' : ''}">
      <div class="section" style="margin:0"><h2 tabindex="-1">${g.title}</h2>
        <table class="facts">
          <tr><th>year</th><td>${g.year}</td></tr><tr><th>theme</th><td>${g.theme}</td></tr><tr><th>my part</th><td>${g.part}</td></tr>${g.award ? `<tr><th>award</th><td class="won">★ ${g.award}</td></tr>` : ''}
        </table>
        <p>${g.desc}</p>
        <p class="links">${[['itch.io page', g.link], ...(g.more || [])].map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('<br>')}</p>
      </div>
      ${photos ? win('photos', `<div class="window-body"><div class="gallery">${photos}</div></div>`) : ''}
    </div>
    ${videos ? `<div class="videos">${videos}</div>` : ''}`;
}
function route() {
  const n = games.findIndex((g) => '#' + g.id === location.hash);
  $('picker').hidden = n >= 0;
  $('cartridge').hidden = n < 0;
  $('cartridge').innerHTML = '';   // also stops the game and its music
  if (n >= 0) {
    i = n;
    drawGame(games[n]);
    $('cartridge').querySelector('h2').focus({ preventScroll: true });
    $('cartridge').scrollIntoView();
  }
  drawDS();
}
addEventListener('hashchange', route);
route();
