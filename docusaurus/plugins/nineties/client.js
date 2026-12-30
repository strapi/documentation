import ExecutionEnvironment from '@docusaurus/ExecutionEnvironment';
import dolphin from './assets/dolphin.gif';
import globe from './assets/globe.gif';

// Everything below is appended to <body>, outside of the React root, so React
// never has to reconcile these nodes.

const ERA_KEY = 'strapi-era';
const VISITS_KEY = 'strapi-1997-visits';
const WELCOME_KEY = 'strapi-1997-welcomed';

const store = {
  get(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* private browsing */ }
  },
};

const el = (html) => {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
};

function setEra(era) {
  store.set(ERA_KEY, era);
  window.location.reload();
}

/* Background music: an original 8-bit loop, played only on demand. */
let music = null;
function toggleMusic(button) {
  if (music) {
    clearInterval(music.timer);
    music.context.close();
    music = null;
    button.setAttribute('aria-pressed', 'false');
    return;
  }
  const context = new (window.AudioContext || window.webkitAudioContext)();
  const melody = [72, 76, 79, 84, 83, 79, 76, 74, 69, 72, 76, 81, 79, 76, 72, 71, 65, 69, 72, 77, 76, 72, 69, 67, 67, 71, 74, 79, 77, 74, 71, 74];
  const bass = [48, 45, 41, 43];
  const play = (note, type, volume, length) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + length);
  };
  let step = 0;
  const timer = setInterval(() => {
    play(melody[step % melody.length], 'square', 0.03, 0.18);
    if (step % 2 === 0) {
      play(bass[Math.floor(step / 8) % bass.length] + (step % 4 ? 12 : 0), 'triangle', 0.09, 0.22);
    }
    step += 1;
  }, 160);
  music = { context, timer };
  button.setAttribute('aria-pressed', 'true');
}

function openDialog({ title, body, buttons }) {
  const previousFocus = document.activeElement;
  const dialog = el(`
    <div class="n90-dialog" role="dialog" aria-modal="false" aria-label="${title}">
      <div class="n90-titlebar"><span>${title}</span><button type="button" data-close aria-label="Close">×</button></div>
      <div class="n90-dialog-body"><img src="${globe}" alt="" width="64" height="64"><div>${body}</div></div>
      <div class="n90-dialog-buttons"></div>
    </div>`);
  const close = () => {
    dialog.remove();
    document.removeEventListener('keydown', onKey);
    if (previousFocus && previousFocus.focus) previousFocus.focus({ preventScroll: true });
  };
  const onKey = (event) => { if (event.key === 'Escape') close(); };
  buttons.forEach(({ label, action }) => {
    const button = el(`<button type="button" class="n90-button">${label}</button>`);
    button.addEventListener('click', () => { close(); if (action) action(); });
    dialog.querySelector('.n90-dialog-buttons').append(button);
  });
  dialog.querySelector('[data-close]').addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.append(dialog);
  dialog.querySelector('.n90-button').focus({ preventScroll: true });
}

function showWelcome() {
  openDialog({
    title: 'Welcome to the Information Superhighway',
    body: '<p><b>Welcome to the Strapi docs, 1997 edition!</b></p><p>The content is the real, up-to-date documentation. Only the taste is outdated.</p>',
    buttons: [{ label: 'Kewl!' }, { label: 'Back to 2027', action: () => setEra('modern') }],
  });
}

function shutDown() {
  const screen = el(`
    <button type="button" class="n90-shutdown">
      <span>It's now safe to turn off<br>your computer.</span>
      <small>(or click anywhere to go back to the docs)</small>
    </button>`);
  screen.addEventListener('click', () => screen.remove());
  document.body.append(screen);
  screen.focus();
}

function surf() {
  const links = [...document.querySelectorAll('.theme-doc-sidebar-menu a[href^="/"], main a[href^="/"]')];
  if (links.length) links[Math.floor(Math.random() * links.length)].click();
}

function start() {
  const visits = Number(store.get(VISITS_KEY) || 0) + 1;
  store.set(VISITS_KEY, String(visits));
  const counter = String(1997 + visits).padStart(7, '0');

  const taskbar = el(`
    <div class="n90-taskbar" role="region" aria-label="1997 taskbar">
      <button type="button" class="n90-start" aria-expanded="false" aria-controls="n90-menu"><b>S</b> Start</button>
      <div class="n90-task"><img src="${globe}" alt="" width="18" height="18"><span></span></div>
      <button type="button" class="n90-button n90-surf">Surf!</button>
      <button type="button" class="n90-button n90-music" aria-pressed="false">♫ MIDI</button>
      <div class="n90-tray"><span class="n90-counter" title="Your visits, plus 1997">${counter}</span><time></time></div>
    </div>`);
  const menu = el(`
    <div class="n90-menu" id="n90-menu" hidden>
      <div class="n90-menu-side">Strapi<b>97</b></div>
      <div class="n90-menu-items">
        <a href="/">Home page</a>
        <a href="/cms/quick-start">Quick Start Guide</a>
        <a href="/cms/intro">CMS docs</a>
        <a href="/cloud/intro">Cloud docs</a>
        <a href="/release-notes">Release notes</a>
        <a href="https://discord.strapi.io/">Chat room (Discord)</a>
        <hr>
        <button type="button" data-action="welcome">Welcome</button>
        <button type="button" data-action="modern">Back to 2027</button>
        <button type="button" data-action="shutdown">Shut Down...</button>
      </div>
    </div>`);

  const startButton = taskbar.querySelector('.n90-start');
  const toggleMenu = (open) => {
    menu.hidden = !open;
    startButton.setAttribute('aria-expanded', String(open));
  };
  startButton.addEventListener('click', () => toggleMenu(menu.hidden));
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target) && !startButton.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') toggleMenu(false); });
  menu.addEventListener('click', (event) => {
    const { action } = event.target.dataset;
    if (action) toggleMenu(false);
    if (action === 'welcome') showWelcome();
    if (action === 'modern') setEra('modern');
    if (action === 'shutdown') shutDown();
  });
  taskbar.querySelector('.n90-music').addEventListener('click', (event) => toggleMusic(event.currentTarget));
  taskbar.querySelector('.n90-surf').addEventListener('click', surf);

  const clock = taskbar.querySelector('time');
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };
  tick();
  setInterval(tick, 10000);

  const task = taskbar.querySelector('.n90-task span');
  const syncTitle = () => { task.textContent = `${document.title.split(' | ')[0]} - Netscape`; };
  syncTitle();
  new MutationObserver(syncTitle).observe(document.head, { childList: true, subtree: true, characterData: true });

  const pod = el('<div class="n90-pod" aria-hidden="true"></div>');
  for (let i = 0; i < 3; i += 1) pod.append(el(`<img src="${dolphin}" alt="" style="--i:${i}">`));

  document.body.append(pod, menu, taskbar);

  if (!store.get(WELCOME_KEY)) {
    store.set(WELCOME_KEY, '1');
    showWelcome();
  }
}

function offerReturnTrip() {
  const button = el('<button type="button" class="n90-return">Back to 1997</button>');
  button.addEventListener('click', () => setEra('1997'));
  document.body.append(button);
}

if (ExecutionEnvironment.canUseDOM) {
  const init = document.documentElement.dataset.era === '1997' ? start : offerReturnTrip;
  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init, { once: true });
}
