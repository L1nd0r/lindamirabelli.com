/* home: the TV changes channel (with static in between) */
(function tv() {
  const img = document.getElementById('tv-feed'), ch = document.getElementById('tv-ch'), zap = img.nextElementSibling;
  const list = [['ct/m5-gillbert.jpg', 5], ['ct/m2-house-1.jpg', 2], ['ct/m5-shark.jpg', 5], ['ct/m2-heli-1.jpg', 2],
    ['ct/m4-audience-concept.jpg', 4], ['ct/m4-boat.png', 4], ['ct/m5-cave.jpg', 5], ['ct/m1-restaurant.png', 1]];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % list.length;
    zap.classList.add('on');
    setTimeout(() => { img.src = 'assets/img/' + list[i][0]; ch.textContent = 'CH 0' + list[i][1]; }, 180);
    setTimeout(() => zap.classList.remove('on'), 380);
  }, 2600);
})();

/* home: the DS screens */
function channels(id, list, ms) {
  const el = document.getElementById(id);
  let i = 0;
  setInterval(() => { i = (i + 1) % list.length; el.src = 'assets/img/' + list[i]; }, ms);
}
channels('ds-feed', ['games/snort.png', 'games/gillbert.jpg', 'games/guido.png'], 3100);
channels('ds-feed2', ['games/shadow.png', 'games/gillbert-dolphin.jpg', 'games/gillbert-sharktrynaeatu.jpg'], 3700);

/* home: MS Paint paints the next painting over the last one */
(function paint() {
  const now = document.getElementById('paint-feed'), old = document.getElementById('paint-old');
  const list = ['art/cat.jpg', 'art/the-last-cartridge.jpg', 'art/squidward.jpg'];
  let i = 0;
  setInterval(() => {
    old.src = now.src;
    i = (i + 1) % list.length;
    now.src = 'assets/img/' + list[i];
    now.parentElement.classList.remove('painting-in');
    void now.offsetWidth;   // restarts the animation
    now.parentElement.classList.add('painting-in');
  }, 4200);
})();
