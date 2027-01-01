import * as core from './core.js';
import * as vault from './vault.js';
import * as city from './city.js';
import { swipe } from './swipe.js';
import { car3d } from './car3d.js';
import { PICTURES, drawing, label } from './pictures.js';

const { rm } = core;

const BRANDS = {
  maybank: { bg: 'linear-gradient(135deg,#FFD84D 0%,#F6B900 55%,#C98C00 100%)', fg: '#1A1405', ring: 'rgba(0,0,0,0.12)', logo: 'logos/maybank.png', shape: 'round' },
  cimb: { bg: 'linear-gradient(135deg,#E8323A 0%,#A3162A 52%,#5E0B18 100%)', fg: '#fff', ring: 'rgba(255,255,255,0.16)', logo: 'logos/cimb.png', shape: 'mark', h: 18, hideName: true },
  tng: { bg: 'linear-gradient(135deg,#1E9BD7 0%,#1B2F7A 52%,#5B2A86 100%)', fg: '#fff', ring: 'rgba(255,255,255,0.16)', logo: 'logos/tng.png', shape: 'square' },
  wahed: { bg: 'linear-gradient(135deg,#55585E 0%,#2B2D31 55%,#17181B 100%)', fg: '#fff', ring: 'rgba(247,209,51,0.45)', logo: 'logos/wahed.png', shape: 'mark', h: 20, hideName: true },
  asnb: { bg: 'linear-gradient(135deg,#3552E6 0%,#1A36C4 50%,#0D1F74 100%)', fg: '#fff', ring: 'rgba(25,200,245,0.45)', logo: 'logos/asnb.png', shape: 'mark', h: 20, hideName: true },
  kwsp: { bg: 'linear-gradient(135deg,#3A3FA8 0%,#25297A 55%,#14164A 100%)', fg: '#fff', ring: 'rgba(201,162,77,0.6)', logo: 'logos/kwsp.png', shape: 'mark', h: 30, hideName: true },
  ryt: { bg: 'linear-gradient(135deg,#3B3BF0 0%,#1E1EC8 52%,#0D0D6B 100%)', fg: '#fff', ring: 'rgba(255,255,255,0.18)', logo: 'logos/ryt.png', shape: 'mark', h: 26, hideName: true },
  other: { bg: 'linear-gradient(135deg,#4A5160 0%,#2C313B 55%,#171A20 100%)', fg: '#fff', ring: 'rgba(255,255,255,0.14)' },
};

const ROLES = {
  guiltfree: { label: 'Guilt-free', color: '#D8B27A' },
  buffer: { label: 'Buffer', color: '#A98B62' },
  goals: { label: 'Goals', color: '#3F5B86' },
  spending: { label: 'Planned spending', color: '#6B7078' },
  setaside: { label: 'Planned spending (tabung)', color: '#6B7078' },
  idle: { label: 'No job yet', color: '#8A5148' },
  reserved: { label: 'Reserved to pay', color: '#6B7078' },
  emergency: { label: 'Emergency fund', color: '#39424F' },
  invest: { label: 'Invested' },
  locked: { label: 'Locked' },
};
const BAR_ORDER = ['emergency', 'reserved', 'goals', 'idle', 'buffer', 'guiltfree']; // planned spending is left out on purpose

const ICON = {
  home: 'M4 13h6V4H4zM14 20h6v-9h-6zM14 4h6v4h-6zM4 20h6v-3H4z',
  pay: 'M4 7h16v13H4zM4 11h16M8 3v4M16 3v4M9 15.5l2 2 4-4',
  goals: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
  car: 'M3 16v-4l2-1 2-5h10l2 5 2 1v4zM5 11h14M7 16v2M17 16v2M6.5 13.5h1M16.5 13.5h1',
  want: 'M6 8h12l1 12H5zM9 8V7a3 3 0 0 1 6 0v1M12 12v3l2 1',
  eye: 'M2.5 12S6.5 5.5 12 5.5 21.5 12 21.5 12 17.5 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff: 'M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-2.6 3.2M6.6 6.6C4.4 8.1 3 12 3 12s4 6 9 6c1.6 0 3-.4 4.3-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
};
const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[name]}"/></svg>`;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (s) => parseFloat(String(s).replace(/[^0-9.]/g, '')) || 0;
const n = (v) => `<span class="num">${esc(v)}</span>`;
const today = () => new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD, not UTC
const uid = () => Math.random().toString(36).slice(2, 9);
const monthLabel = (ym) => new Date(ym + '-01T00:00').toLocaleString('en-MY', { month: 'long', year: 'numeric' });

const EMPTY = {
  accounts: [{ id: 'main', name: 'Main account', brand: 'other' }],
  lines: [],
  goals: [],
  payday: { income: 0, items: [] },
  check: { month: today().slice(0, 7), done: {}, amounts: {} },
  streak: 0,
  lastUpdate: null,
};

const S = { box: null, data: null, tab: 'home', open: -1, sheet: null, hide: localStorage.getItem('fh.hide') === '1', msg: '' };
city.setMotion(localStorage.getItem('fh.still') !== '1');
let shownSheet = null;
let shown = null; // the tab on screen, so a redraw keeps the scroll and only a real change plays the entrance
const root = document.getElementById('app');
const office = document.getElementById('office'); // the view outside, behind everything

const save = () => vault.save(S.box, S.data);

// ---------- screens ----------

function render() {
  if (!S.box) return vault.exists() ? renderLock() : renderSetup();
  const view = { home: viewHome, pay: viewPay, goals: viewGoals, car: viewCar, want: viewWants }[S.tab];
  S.data.cars ??= [core.CARS[0], core.CARS[3]].map(newCar); // data saved before these tabs existed
  S.data.drive ??= { sel: 0, km: 1200, toll: 150, rate: 2.9, flat: true };
  S.data.wants ??= [];
  root.className = S.hide ? 'hide' : '';
  const fresh = shown !== S.tab, top = fresh ? 0 : root.querySelector('main')?.scrollTop || 0;
  const sheet = JSON.stringify(S.sheet), same = S.sheet && sheet === shownSheet, down = same ? root.querySelector('.sheet-scroll')?.scrollTop : 0; // a redraw keeps an open sheet where it was
  shownSheet = sheet;
  root.innerHTML = `<main class="scroll ${S.tab} ${fresh ? 'enter' : ''}">${view()}</main>${tabBar()}${S.sheet ? sheetHtml() : ''}`;
  const main = root.querySelector('main');
  if (same) { root.querySelector('.sheet').style.animation = root.querySelector('.scrim').style.animation = 'none'; const body = root.querySelector('.sheet-scroll'); if (body) body.scrollTop = down; }
  if (S.tab === 'car') paintCar();
  main.scrollTop = top;
  shown = S.tab;
  if (S.tab === 'home') layoutStack();
  if (!root.querySelector('.window')) return city.hidden(true); // Car and Wants have their own rooms
  const look = () => { office.style.transform = `translateY(${-main.scrollTop * 0.45}px)`; city.hidden(main.scrollTop > root.querySelector('.window').offsetHeight); };
  main.addEventListener('scroll', look, { passive: true }); look();
  city.show(office, scene(S.tab));
  city.handle(root.querySelector('.turn'));
}

// The first three goals stand in the skyline as towers, lit as far as they are saved.
const floorsOf = (pct) => Math.min(city.FLOORS, Math.floor((pct / 100) * city.FLOORS + 1e-9));
function goalList() {
  const { t } = core.summary(S.data);
  const list = S.data.goals.map((g) => {
    const saved = core.goalSaved(g, t);
    return { g, saved, pct: g.target ? Math.min(100, (saved / g.target) * 100) : 0, m: core.monthsToFill(g, saved) };
  });
  const active = list.filter((x) => x.m !== 0), done = list.filter((x) => x.m === 0);
  return { active, done, towers: [...active, ...done].slice(0, 3), focus: active.find((x) => x.g.id === S.focus) || active[0] };
}
function scene(tab) {
  const { towers, focus } = goalList();
  return { view: tab, focus: Math.max(0, towers.indexOf(focus)), goals: [0, 1, 2].map((i) => floorsOf(towers[i]?.pct || 0) / city.FLOORS) };
}

function renderSetup() {
  root.className = '';
  root.innerHTML = `<main class="gate">
    <h1>FinanceHub</h1>
    <p class="muted">Your balances stay on this phone, locked with a passphrase. Nothing is sent anywhere. Use four or more random words you'll remember. If you forget it, the data can't be recovered.</p>
    <form data-form="create" class="stack">
      <label>Passphrase<input name="p1" type="password" autocomplete="new-password" minlength="12" required></label>
      <label>Type it again<input name="p2" type="password" autocomplete="new-password" required></label>
      <label>Starter file (optional)<input name="starter" type="file" accept=".json,application/json"></label>
      <p class="error" role="alert">${esc(S.msg)}</p>
      <button class="primary" type="submit">Create</button>
    </form>
    <details class="restore"><summary>Restore from a backup</summary>
      <form data-form="restore" class="stack">
        <label>Backup file<input name="file" type="file" accept=".json,application/json" required></label>
        <label>Passphrase used for that backup<input name="p" type="password" autocomplete="current-password" required></label>
        <button class="primary" type="submit">Restore</button>
      </form>
    </details>
  </main>`;
}

const FINGERPRINT = '<path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M2 12a10 10 0 0 1 18-6"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M9 6.8a6 6 0 0 1 9 5.2v2"/>';
const fingerprint = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FINGERPRINT}</svg>`;
let autoBio = true; // offer the fingerprint once when the lock screen first appears

function renderLock() {
  root.className = '';
  const bio = vault.bioOn();
  const pass = S.usePass || !bio;
  shown = null;
  root.innerHTML = `<main class="lock">${lift()}
    ${pass ? `<form data-form="unlock" class="lock-form">
        <label for="lock-p">Passphrase</label>
        <input id="lock-p" name="p" type="password" autocomplete="current-password" required>
        <p class="error" role="alert">${esc(S.msg)}</p>
        <button class="primary" type="submit">Unlock</button>
        ${bio ? `<button type="button" class="link muted center-btn" data-act="usebio">${fingerprint(18)}Use fingerprint</button>` : ''}
      </form>`
    : `<div class="lock-touch">
        <button class="fp-btn" data-act="bio" aria-label="Unlock with fingerprint">${fingerprint(38)}</button>
        <p>Touch to unlock</p>
        <p class="error" role="alert">${esc(S.msg)}</p>
        <button class="link lock-alt" data-act="usepass">Use passphrase instead</button>
      </div>`}
  </main>`;
  if (S.data === null) { city.show(office, { view: 'lift', focus: 0, goals: [0, 0, 0] }); city.hidden(true); } // ready behind the doors, but not drawing
  if (pass) root.querySelector('#lock-p').focus();
  else if (autoBio && vault.isNative()) { autoBio = false; ACT.bio(); }
}

// The lift: one picture, drawn three times. The wall has a hole where the doors are, and each door is its own half.
function lift() {
  const layer = (name) => `<img class="${name}" src="art/lift.jpg" alt="" draggable="false">`;
  return `<h1 class="unseen">FinanceHub</h1><div class="lift"><div class="mouth">${layer('leaf l')}${layer('leaf r')}</div>${layer('wallface')}</div><i class="shade"></i>`;
}
// Unlocked: the doors slide open and you walk out into the office.
function arrive() {
  const old = root.querySelector('.lock');
  if (!old || !city.moving()) return render();
  const ride = old.cloneNode(true);
  ride.classList.add('ride'); ride.inert = true;
  render();
  document.body.append(ride);
  // The office starts out small, standing in the doorway, and grows to full size as you walk up to it.
  const door = ride.querySelector('.lift').getBoundingClientRect(), k = (door.width * 0.612) / root.clientWidth, top = door.top + door.height * 0.456;
  for (const el of [office, root]) {
    el.style.transformOrigin = '50% 0';
    el.animate([{ transform: `translateY(${top}px) scale(${k})` }, { transform: 'none', offset: 0.25 }, { transform: 'none' }], { duration: 1150, delay: 860, fill: 'backwards', easing: 'cubic-bezier(0.6, 0, 0.5, 1)' });
  }
  requestAnimationFrame(() => requestAnimationFrame(() => ride.classList.add('go')));
  setTimeout(() => ride.remove(), 2150);
}

function header(title, sub, actions = '') {
  return `<header class="top"><div><h1>${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div><div class="row">${actions}</div></header>`;
}

function updatedText() {
  const d = S.data.lastUpdate;
  if (!d) return '<span class="warn">Not updated yet. Tap Update</span>';
  const days = Math.floor((Date.now() - new Date(d + 'T00:00')) / 864e5);
  const label = new Date(d + 'T00:00').toLocaleString('en-MY', { day: 'numeric', month: 'short' });
  return days >= 7 ? `<span class="warn">Updated ${label}. Time for this week's update</span>` : `Updated ${label}`;
}

// What stands along the far edge of the desk: records, a turntable and two basketballs. Tap them.
function shelf() {
  const tones = ['#D9D4CA', '#2B2F36', '#7C2F2A', '#8D9096', '#1C1E22', '#C8B89A', '#2F4058', '#54575D', '#E8E4DB', '#3A3430'];
  let x = 14;
  const spines = Array.from({ length: 27 }, (_, i) => { const w = 3 + ((i * 7) % 4) * 0.6, h = 60 - ((i * 5) % 3) * 1.2, at = x; x += w + 0.5; return `<g><rect x="${at.toFixed(1)}" y="${92 - h}" width="${w}" height="${h}" fill="${tones[(i * 7 + (i >> 2)) % 10]}"/><path d="M${(at + w / 2).toFixed(1)} ${100 - h}v${12 + (i * 11) % 22}" stroke="${(i * 7 + (i >> 2)) % 10 % 4 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.4)'}" stroke-width=".8"/></g>`; }).join('');
  const ball = (cx, tilt) => `<g class="ball" data-act="bounce"><circle cx="${cx}" cy="66" r="30" fill="transparent"/><g class="hop"><circle cx="${cx}" cy="66" r="20" fill="url(#ball)"/><g transform="rotate(${tilt} ${cx} 66)" fill="none" stroke="#3A1B0E" stroke-width="1.300"><path d="M${cx - 20} 66h40M${cx} 46v40M${cx - 14} 52q11 14 0 28M${cx + 14} 52q-11 14 0 28"/></g><circle cx="${cx}" cy="66" r="20" fill="url(#shade)"/></g><path d="M${cx - 13} 92l3-8h20l3 8z" fill="#8F949B"/><path d="M${cx - 10} 84h20" stroke="#E6E9ED"/></g>`;
  return `<svg class="shelf" viewBox="0 0 372 94" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>
    <radialGradient id="ball" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#EE9A56"/><stop offset=".5" stop-color="#BF6229"/><stop offset="1" stop-color="#5E2A12"/></radialGradient>
    <radialGradient id="shade" cx=".4" cy=".3" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
    <linearGradient id="deck" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6B4A30"/><stop offset="1" stop-color="#38251A"/></linearGradient>
    <linearGradient id="fall" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient></defs>
    ${spines}<rect x="14" y="32" width="${(x - 14).toFixed(1)}" height="60" fill="url(#fall)"/><path d="M12 92V58h2v34zM${x.toFixed(1)} 92V58h2v34z" fill="#C9CDD3"/>
    <g data-act="record"><rect x="136" y="56" width="122" height="38" fill="transparent"/><path d="M142 76l8-12h94l8 12z" fill="#23252A"/><rect x="142" y="76" width="110" height="12" rx="1.500" fill="url(#deck)"/><path d="M142 76.500h110" stroke="#DDE1E6" stroke-width="1"/><path d="M150 88h10v4h-10zM234 88h10v4h-10z" fill="#17181B"/>
      <g transform="translate(190 69) scale(1 .155)"><circle r="40" cy="9" fill="#9AA0A8"/><g class="disc ${S.quiet ? 'off' : ''}"><circle r="39" fill="#0C0D0F"/><circle r="33" fill="none" stroke="#2C2F35" stroke-width="2"/><circle r="26" fill="none" stroke="#2C2F35" stroke-width="2"/><path d="M0 0L-13 -36A38 38 0 0 1 13 -36zM0 0L13 36A38 38 0 0 1 -13 36z" fill="rgba(255,255,255,.17)"/><circle r="13" fill="#A33A2C"/><path d="M-9 0h7" stroke="#F0E3CF" stroke-width="5"/></g></g>
      <g class="arm ${S.quiet ? 'off' : ''}"><path d="M240 70V60L211 65" fill="none" stroke="#E3E6EA" stroke-width="1.800" stroke-linejoin="round"/><path d="M213 63l-7 3 1 2 7-1z" fill="#C9CDD3"/></g><circle cx="240" cy="71" r="3.500" fill="#8F949B"/></g>
    ${ball(292, -18)}${ball(342, 24)}</svg>`;
}

function viewHome() {
  const s = core.summary(S.data);
  const goalsTotal = Object.entries(s.t).filter(([r]) => r.startsWith('goal:')).reduce((a, [, v]) => a + v, 0);
  const pot = { goals: goalsTotal };
  const bar = BAR_ORDER.map((r) => [r, pot[r] ?? s.t[r] ?? 0]).filter(([, v]) => v > 0);
  const actions = `
    <button class="icon-btn" data-act="hide" aria-label="${S.hide ? 'Show balances' : 'Hide balances'}">${icon(S.hide ? 'eyeOff' : 'eye', 18)}</button>
    <button class="icon-btn" data-act="sheet" data-sheet="settings" aria-label="Settings">${icon('gear', 18)}</button>
    <button class="pill" data-act="sheet" data-sheet="update">${icon('plus', 16)}Update</button>`;
  return `<div class="window">${header('FinanceHub', updatedText(), actions)}
  <section class="hero">
    <p class="muted">Free to spend</p>
    <p class="big">${n(rm(s.free))}</p>
    <p class="muted small">Guilt-free ${n(rm(s.guiltfree).slice(3))} + buffer ${n(rm(s.buffer).slice(3))}</p>
  </section>${shelf()}</div>
  <div class="desk"><section>
    <div class="label-row"><h2>Accounts</h2><button class="link small" data-act="reorder">${S.reorder ? 'Done' : 'Reorder'}</button></div>
    ${S.reorder ? `<div class="reorder">${S.data.accounts.map((acc, i) => `<div class="reorder-row" style="background:${brandOf(acc).bg};color:${brandOf(acc).fg}">
        <span class="grow">${esc(acc.name)}</span>
        <button data-act="accmove" data-i="${i}" data-d="-1" aria-label="Move ${esc(acc.name)} up" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button data-act="accmove" data-i="${i}" data-d="1" aria-label="Move ${esc(acc.name)} down" ${i === S.data.accounts.length - 1 ? 'disabled' : ''}>↓</button>
      </div>`).join('')}</div>` : `<div class="stack-cards">${S.data.accounts.map(card).join('')}</div>`}
  </section>
  <section class="panel">
    <div class="label-row"><h2>Where your cash sits</h2>${n(rm(s.cash - s.planned))}</div>
    <div class="bar">${bar.map(([r, v]) => `<i class="cloth ${r}" style="flex:${v};background-color:${ROLES[r].color}"></i>`).join('')}</div>
    ${bar.slice().reverse().map(([r, v]) => `<details class="legend-d"><summary class="legend"><b class="cloth ${r}" style="background-color:${ROLES[r].color}"></b><span class="grow">${ROLES[r].label}</span>${n(rm(v).slice(3))}</summary>
      <div class="sources">${sourcesFor(r).map(([name, acc, amt]) => `<div><span class="grow"><span>${esc(name)}</span><span class="hint">${esc(acc)}</span></span>${n(rm(amt).slice(3))}</div>`).join('')}</div></details>`).join('')}
    ${s.planned > 0 ? '<p class="hint">Money for planned spending is left out here. Your accounts and net worth still count it.</p>' : ''}
  </section>
  <section class="panel">
    <div class="label-row"><h2>Net worth</h2><span class="big2">${n(rm(s.netWorth))}</span></div>
    <div class="tiles">
      <div><span>Cash</span>${n(rm(s.cash).slice(3))}</div>
      <div><span>Invested</span>${n(rm(s.invested).slice(3))}</div>
      <div><span>Locked</span>${n(rm(s.locked).slice(3))}</div>
    </div>
  </section></div>`;
}

// A bank's name wins over the brand picked when adding it (e.g. "Ryt Bank" saved with the wrong brand).
const brandOf = (acc) => BRANDS[Object.keys(BRANDS).find((k) => k !== 'other' && acc.name.toLowerCase().replace(/[^a-z]/g, '').includes(k))]
  || BRANDS[acc.brand] || BRANDS.other;

function card(acc, i) {
  const b = brandOf(acc);
  const lines = S.data.lines.filter((l) => l.account === acc.id);
  const total = lines.reduce((s, l) => s + (Number(l.amount) || 0), 0);
  const t = core.roleTotals(lines);
  const parts = Object.entries(t).filter(([, v]) => v > 0).sort((a, b2) => b2[1] - a[1])
    .map(([r, v]) => `${r.startsWith('goal:') ? goalName(r.slice(5)) : ROLES[r]?.label || r} ${rm(v).slice(3)}`);
  const detail = parts.length > 3 ? parts.slice(0, 3).join(' · ') + ` · ${parts.length - 3} more` : parts.join(' · ');
  const logo = b.logo
    ? b.shape === 'mark'
      ? `<img class="mark" src="${b.logo}" alt="" style="height:${b.h}px">`
      : `<img class="badge ${b.shape}" src="${b.logo}" alt="">`
    : '';
  return `<button class="card" data-act="card" data-i="${i}" aria-label="${esc(acc.name)}" aria-expanded="${S.open === i}" style="background:${b.bg};color:${b.fg}">
    <span class="sheen"></span><span class="ring" style="border-color:${b.ring}"></span>
    <span class="card-top">${logo}<span class="name">${b.hideName ? '' : esc(acc.name)}</span>${n(rm(total).slice(3))}</span>
    <span class="card-body"><span class="small">${lines.length} balance${lines.length === 1 ? '' : 's'}</span><span class="card-big">${n(rm(total))}</span><span class="small">${esc(detail)}</span></span>
  </button>`;
}

function layoutStack() {
  const wrap = root.querySelector('.stack-cards');
  if (!wrap) return;
  const cards = [...wrap.children];
  const step = 60, extra = 148, h = 204;
  cards.forEach((c, i) => { c.style.top = i * step + (S.open >= 0 && i > S.open ? extra : 0) + 'px'; });
  wrap.style.height = Math.max(0, cards.length - 1) * step + h + (S.open >= 0 && S.open < cards.length - 1 ? extra : 0) + 'px';
}

// Which balances make up a pot, e.g. emergency fund = MAE Savings 3,000 + Tabung Emergency Fund 5,000 + CIMB 2,000.
function sourcesFor(pot) {
  const match = { goals: (r) => r.startsWith('goal:') }[pot] || ((r) => r === pot);
  const accName = (id) => S.data.accounts.find((a) => a.id === id)?.name || '';
  return S.data.lines.flatMap((l) => core.splitLine(l).filter(([r, v]) => match(r) && v > 0).map(([, v]) => [l.name, accName(l.account), v]));
}
const namesFor = (role) => S.data.lines.filter((l) => l.rest === role && l.amount > 0).map((l) => l.name.replace(/^Tabung /, '')).join(', ');
const goalName = (id) => S.data.goals.find((g) => g.id === id)?.name || 'Goal';

// Three ways to scribble; each line keeps its own.
const INK = ['M4 27C9 12 15 5 17 9S9 31 13 29 25 14 28 17 23 28 27 27 36 15 38 18 34 28 39 26 47 17 49 20 48 28 54 24 66 19 74 21', 'M5 21C10 8 20 6 18 15S6 31 14 27 28 9 31 11 24 31 29 28 37 18 41 19 39 28 44 26 51 9 55 8 49 30 56 26 67 20 75 23', 'M4 24C12 20 20 7 23 8S13 32 19 29 30 17 33 18 30 27 34 27 42 16 45 17 43 28 48 27 57 21 58 14 50 22 57 26 69 22 76 18'];
const signature = (id) => `<svg viewBox="0 0 80 36" aria-hidden="true"><path pathLength="1" d="${INK[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 3]}"/></svg>`;

function viewPay() {
  const { payday: plan, check } = S.data;
  const p = core.payday(plan, check);
  let note = 'Same split as your usual plan.';
  if (Math.round(p.goalDiff) !== 0 && p.goalUsual > 0) {
    const days = Math.round((Math.abs(p.goalDiff) / p.goalUsual) * 30);
    note = p.goalDiff < 0
      ? `Goals get ${rm(-p.goalDiff)} less than usual this month. They move back about ${days} days.`
      : `Goals get ${rm(p.goalDiff)} more than usual. They move forward about ${days} days.`;
  }
  const allDone = p.count > 0 && p.done === p.count;
  const row = (it) => {
    const done = !!check.done[it.id];
    const val = p.amount(it);
    const changed = num(val) !== it.amount;
    return `<div class="pay-row">
      <button class="tick ${done ? 'on' : ''} ${it.id === S.signed ? 'signing' : ''}" data-act="tick" data-id="${it.id}" aria-pressed="${done}" aria-label="Done: ${esc(it.name)}">${done ? signature(it.id) : '<span>Sign</span>'}</button>
      <div class="grow"><span class="${done ? 'muted' : ''}">${esc(it.name)}</span></div>
      <input class="amt num ${changed ? 'changed' : ''}" inputmode="decimal" data-pay="${it.id}" value="${esc(val)}" aria-label="${esc(it.name)} amount">
    </div>`;
  };
  const rows = payGroups(plan.items).filter((g) => g.items.length).map((g) =>
    `<div class="pay-group"><div class="label-row"><h3>${esc(g.name)}</h3><span class="hint">${n(rm(g.items.reduce((s, it) => s + num(p.amount(it)), 0)).slice(3))}</span></div>${g.items.map(row).join('')}</div>`).join('');
  return `<div class="window">${header('Payday', `${monthLabel(check.month)} · take-home ${n(rm(plan.income))}`, `<button class="pill" data-act="sheet" data-sheet="plan">Edit plan</button>`)}</div>
  <div class="desk">
  <section class="paper">
    <div class="label-row"><span>Left to assign</span><span class="count">${p.done} of ${p.count} signed</span></div>
    <p class="big ${p.left < 0 ? 'bad' : ''}">${n(p.left < 0 ? 'Over by ' + rm(-p.left) : rm(p.left))}</p>
    <p class="note">${note}</p>
    ${allDone ? `<span class="seal ${S.signed ? 'press' : ''}" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="${Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, q = i % 2 ? 49 : 45.5; return `${i ? 'L' : 'M'}${(50 + Math.cos(a) * q).toFixed(1)} ${(50 + Math.sin(a) * q).toFixed(1)}`; }).join('')}Z"/><circle cx="50" cy="50" r="37"/><path class="tick-mark" d="M33 51l12 12 23-26"/></svg></span>` : ''}
    ${rows || '<p class="note">No payday plan yet. Tap Edit plan.</p>'}
  </section>
  ${allDone ? `<div class="done-banner">Everything moved for ${monthLabel(check.month)}. Now tap Update on Overview so your pots match. <button class="link" data-act="newmonth">Start next month</button></div>` : ''}
  <button class="link" data-act="payreset">Reset to my usual plan</button></div>`;
}

const strip = (pct) => `<span class="strip" aria-hidden="true"><i style="width:${pct}%"></i></span>`;

function viewGoals() {
  const now = new Date();
  const { active, done, focus } = goalList();
  const add = `<button class="pill" data-act="sheet" data-sheet="goal">${icon('plus', 16)}Add goal</button>`;
  if (!focus && !done.length) return `<div class="window">${header('Goals', '', add)}</div><div class="desk"><p class="muted">No goals yet.</p></div>`;

  let hero = '';
  if (focus) {
    const { g, saved, pct, m } = focus;
    const when = m === null ? 'No monthly amount yet' : `Full around ${core.addMonths(now, m)}`;
    const next = core.nextMilestone(g, saved);
    const paydays = g.monthly > 0 ? Math.ceil((next - saved) / g.monthly) : null;
    const streak = S.data.streak || 0;
    const dots = Array.from({ length: 12 }, (_, i) => `<i class="${i < streak ? 'on' : ''}"></i>`).join('');
    hero = `<section class="panel hero-goal">
      <p>${n(rm(saved))} saved · ${n(rm(g.target - saved))} to go<br><span class="muted">${when}</span></p>
      <p class="milestone">Next milestone ${n(rm(next))}${paydays ? ` · about ${paydays} payday${paydays === 1 ? '' : 's'} away` : ''}</p>
      <div class="streak"><span class="hint">${streak ? `${streak} payday${streak === 1 ? '' : 's'} in a row` : 'Your streak starts at your first finished payday'}</span><div class="dots">${dots}</div></div>
      <button class="link small" data-act="sheet" data-sheet="goal" data-id="${g.id}">Edit goal or amount saved</button>
    </section>`;
  }
  const others = active.filter((x) => x !== focus).map(({ g, saved, pct, m }) => `<div class="row"><button class="goal-row" data-act="focus" data-id="${g.id}">
      <span class="grow"><span class="label-row"><span class="gname">${esc(g.name)}</span><span class="num muted">${Math.floor(pct)}%</span></span>${strip(pct)}<span class="hint">${n(rm(saved).slice(3))} of ${n(rm(g.target).slice(3))} · ${m === null ? 'no monthly amount' : 'full around ' + core.addMonths(now, m)}</span></span>
    </button><button class="link goal-edit" data-act="sheet" data-sheet="goal" data-id="${g.id}" aria-label="Edit ${esc(g.name)}">Edit</button></div>`).join('');
  const doneRows = done.map(({ g, saved }) => `<button class="done-row" data-act="sheet" data-sheet="goal" data-id="${g.id}"><b>${icon('check', 14)}</b><span class="grow">${esc(g.name)}</span>${n(rm(saved).slice(3))}</button>`).join('');
  const words = focus ? `<p class="muted">${esc(focus.g.name)}</p><p class="big num">${Math.floor(focus.pct)}%</p><p class="muted small">${floorsOf(focus.pct)} of ${city.FLOORS}<br>floors lit</p>` : '<p class="muted">Every goal is full</p><p class="big">100%</p>';
  return `<div class="window tall"><div class="turn"></div>${header('Goals', '', add)}<section class="hero">${words}</section></div><div class="desk">${hero}
    ${others ? `<section class="goals">${others}</section>` : ''}
    ${doneRows ? `<section><p class="hint">Done</p>${doneRows}</section>` : ''}</div>`;
}

// ---------- car ----------

const carGoal = () => S.data.goals.find((g) => /\b(car|kereta)\b/i.test(g.name));
const newCar = (c) => ({ ...c, years: 5, dep: Math.min(carGoal()?.target || c.price * 0.2, c.price) });
const theCar = () => S.data.cars[S.data.drive.sel] || S.data.cars[0];
const pay = () => S.what?.pay ?? S.data.payday.income; // S.what: numbers being tried, never saved
const bills = () => S.what?.bills ?? core.billsTotal(S.data.payday.items);
const money = (v) => Math.round(v).toLocaleString('en-MY');
const costOf = (c) => core.carCost(c, S.data.drive, pay(), bills());
const seg = (act, options, now) => options.map(([v, text, small]) => `<button type="button" data-act="${act}" data-v="${v}" class="${v === now ? 'on' : ''}" aria-pressed="${v === now}">${text}${small ? `<small>${small}</small>` : ''}</button>`).join('');

// The boxes stay put and paintCar() fills the rest in, so typing and dragging are never interrupted.
function viewCar() {
  const box = (id, text, mode = 'numeric', cls = '') => `<div class="label-row mid"><label for="${id}">${text}</label><input class="box ${cls}" id="${id}" data-car="${id}" inputmode="${mode}"></div>`;
  return `<div class="bay"><div class="bay-head"><div><h1 id="cname"></h1><p class="sub" id="cprice"></p></div><button class="pill" data-act="sheet" data-sheet="car">Edit car</button></div>
    <div id="stage"></div><div id="photo"></div><p class="stand" id="stand">Stand-in, not the real car</p>
    <label class="pill photopill"><span id="photobtn"></span><input type="file" accept="image/*" data-input="carphoto" hidden></label></div>
  <div class="desk">
    <div class="side" id="cars"></div>
    <section class="paper" id="verdict" aria-live="polite"></section>
    <section class="sec" id="split"></section>
    <section class="panel fold"><details><summary><span class="grow"><b id="plantitle"></b><span class="small muted" id="plansum"></span></span><span class="gold">Change</span></summary>
      <h3>Try a future salary</h3>${box('wpay', 'Pay a month, RM', 'numeric', 'num')}${box('wbills', 'Bills a month, RM', 'numeric', 'num')}
      <button class="link" data-act="payreal" id="payreal">Back to my Payday plan</button>
      <div id="planlines"><h3>What counts as a bill</h3><p class="hint">These are your Payday lines. Tick the ones you have to pay every month. Untick one that stops when you have a car.</p><div id="planrows"></div></div></details></section>
    <section class="sec">${box('dep', '<h2>Down payment</h2>')}<input type="range" id="depr" data-car="depr" min="0" step="100" aria-label="Down payment"><div class="chips" id="depchips"></div></section>
    <section class="sec"><h2>Loan length</h2><div class="seg four" id="years"></div></section>
    <section class="sec">${box('rate', '<h2>Interest rate, % a year</h2>', 'decimal')}<div class="seg" id="flat"></div><p class="hint">Ask the bank which one it is quoting. 2.9% flat is about 5.5% effective.</p></section>
    <section class="sec"><h2>Two things only you know</h2>${box('km', 'Distance a month, km')}${box('toll', 'Tolls and parking a month, RM')}</section>
    <section class="sec"><h2>What's in the monthly cost</h2><div class="rows" id="rows"></div></section>
  </div>`;
}

let stamped = '';
function paintCar() {
  const $ = (id) => document.getElementById(id), put = (id, v) => { if (document.activeElement !== $(id)) $(id).value = v; };
  const c = theCar(), d = S.data.drive, t = costOf(c), income = pay(), due = bills(), items = S.data.payday.items, goal = carGoal();
  $('cname').textContent = c.name; $('cprice').textContent = rm(c.price) + ' before insurance';
  $('photo').innerHTML = c.photo ? `<img src="${esc(c.photo)}" alt="${esc(c.name)}">` : '';
  $('photobtn').textContent = c.photo ? 'Change photo' : 'Add the real photo'; $('stand').hidden = $('stage').hidden = !!c.photo;
  if (!c.photo) car3d.show($('stage'), c.shape, city.moving());
  $('cars').innerHTML = S.data.cars.map((x, i) => `<button class="chip two-line ${x === c ? 'on' : ''}" data-act="pickcar" data-v="${i}" aria-pressed="${x === c}">${esc(x.name)}<small>${rm(costOf(x).total)} a month</small></button>`).join('') + '<button class="chip two-line" data-act="sheet" data-sheet="newcar">Add a car</button>';

  const stamp = !income ? '' : t.fits ? 'Approved' : 'Wait', gap = n(rm(Math.abs(t.budget - t.total)));
  const say = !income ? 'Add your take-home pay in Payday, or try a salary below.' : t.fits ? `It's ${gap} a month under your car budget.`
    : `It's ${gap} a month over your car budget. It fits ${t.needDown === null ? '' : `with <b>${rm(t.needDown)}</b> down, or `}once your pay is <b>${n(rm(t.needPay))}</b>.`;
  $('verdict').innerHTML = `<span class="note">Total cost of this car (TCO)</span><p class="big">${rm(t.total)}<small> a month</small></p><p class="working">${rm(t.parts.loan)} loan + ${rm(Math.round(t.total) - Math.round(t.parts.loan))} to run it</p>
    <div class="versus"><span>Your car budget</span><strong>${n(rm(Math.max(0, t.budget)))} a month</strong></div>${income ? `<p class="working">60% of your ${n(rm(income))} pay is ${n(rm(income * core.LIMIT))}, minus ${n(rm(due))} bills</p>` : ''}
    <span class="vtitle">${!income ? 'How much do you earn?' : t.fits ? 'Yes, you can afford it' : 'Not yet'}</span><p class="note">${say}</p>${stamp ? `<span class="stamp flow ${t.fits ? 'yes' : 'warn'}" ${stamp === stamped ? 'style="animation:none"' : ''} aria-hidden="true">${stamp}</span>` : ''}`;
  stamped = stamp;

  const w = (v) => Math.max(0, Math.min(100, income ? (v / income) * 100 : 0)), kept = items.reduce((a, it) => a + (core.isBill(it) ? 0 : it.amount), 0), saving = goal && items.find((it) => it.kind === 'goal' && it.name === goal.name);
  $('split').hidden = !income;
  $('split').innerHTML = `<h2>If you buy it, payday looks like this</h2><div class="split" aria-hidden="true"><i style="width:${w(due)}%"></i><i style="width:${Math.min(w(t.total), 100 - w(due))}%"></i><i></i><u></u></div>
    <div class="rows keyed"><div><span><i></i>Bills</span>${n(rm(due))}</div><div><span><i></i>This car</span><span>${rm(t.total)}</span></div><div><span><i></i>Left for savings and guilt-free</span><span class="${t.left < 0 ? 'bad' : ''}">${n((t.left < 0 ? '-' : '') + rm(Math.abs(t.left)))}</span>
      ${S.what || !kept ? '' : `<small>You put ${n(rm(kept))} there today.${saving ? ` ${n(rm(saving.amount))} of it is for ${esc(saving.name)}, which stops once you have the car.` : ''}</small>`}</div></div>
    <p class="hint">The line marks 60% of pay. Keep bills and the car left of it, and 40% stays yours to save and enjoy.</p>`;

  $('plantitle').textContent = S.what ? 'Trying other numbers' : 'From your Payday plan'; $('plansum').innerHTML = `Pay ${n(rm(income))}, bills ${n(rm(due))}`;
  put('wpay', money(income)); put('wbills', money(due));
  $('payreal').hidden = !S.what; $('planlines').hidden = !!S.what;
  $('planrows').innerHTML = items.map((it) => `<button class="tickrow" role="checkbox" aria-checked="${core.isBill(it)}" data-act="bill" data-id="${esc(it.id)}"><i>${icon('check', 16)}</i><span>${esc(it.name)}</span>${n(rm(it.amount))}</button>`).join('') || '<p class="hint">Your Payday plan has no lines yet.</p>';

  put('dep', money(c.dep)); $('depr').max = c.price; $('depr').value = c.dep; $('depr').style.setProperty('--p', (c.dep / c.price) * 100 + '%');
  $('depchips').innerHTML = [['10%', c.price * 0.1], ['20%', c.price * 0.2], ...(goal ? [[`${esc(goal.name)} goal ${money(goal.target)}`, Math.min(goal.target, c.price)]] : [])].map(([text, v]) => `<button class="chip ${Math.abs(v - c.dep) < 1 ? 'on' : ''}" data-act="dep" data-v="${Math.round(v)}">${text}</button>`).join('');
  $('years').innerHTML = seg('years', [3, 5, 7, 9].map((y) => [y, `${y} years`, `${money(core.instalment(c.price - c.dep, d, y))}/mo`]), c.years);
  put('rate', d.rate); $('flat').innerHTML = seg('flat', [[1, 'Flat'], [0, 'Effective']], +d.flat);
  put('km', money(d.km)); put('toll', money(d.toll));
  const p = t.parts, rows = [['Loan instalment', p.loan, `Stops after ${c.years} years`], ['Petrol', p.petrol, `${money(d.km)} km on subsidised RON95`], ['Insurance and road tax', p.insurance, `About ${rm(c.ins + c.tax)} a year, less as your no-claim discount grows`], ['Service', p.service, `About ${rm(c.service)} a year`], ['Tyres and repairs', p.wear, `About ${rm(c.wear)} a year, more as the car gets old`], ['Tolls and parking', p.toll, '']];
  const top = Math.max(1, ...rows.map((x) => x[1]));
  $('rows').innerHTML = rows.map(([a, v, s]) => `<div><span>${a}</span><span>${rm(v)}</span><i class="len" style="width:${(v / top) * 100}%"></i>${s ? `<small>${s}</small>` : ''}</div>`).join('') + `<div class="strong"><span>Every month</span><span>${rm(t.total)}</span></div>`;
}

// ---------- wants ----------

const picture = (w) => (w.photo ? `<img src="${esc(w.photo)}" alt="">` : drawing(w.pic));
const shelves = (list, lit) => `<div class="shelves">${list.map((w) => { const d = core.daysLeft(w); return `<button class="thing ${lit ? 'lit' : ''}" data-act="sheet" data-sheet="item" data-id="${esc(w.id)}"><span class="obj">${picture(w)}</span><span class="tag"><b>${esc(w.name)}</b>${w.price ? rm(w.price) : 'No price yet'}${d ? `<em>${d} day${d === 1 ? '' : 's'} left</em>` : ''}</span></button>`; }).join('')}${'<span class="thing"><span class="obj"></span></span>'.repeat((3 - (list.length % 3)) % 3)}</div>`;

function viewWants() {
  const by = (st) => S.data.wants.filter((w) => w.st === st), sum = (list) => rm(list.reduce((a, w) => a + (w.price || 0), 0));
  const cool = by('cool'), ready = cool.filter((w) => !core.daysLeft(w)), wait = cool.filter((w) => core.daysLeft(w)), yes = by('yes'), later = by('later'), no = by('no'), got = by('bought'), open = [...cool, ...yes, ...later];
  const part = (title, list, lit) => (list.length ? `<section><h2>${title}</h2>${shelves(list, lit)}</section>` : '');
  const fold = (title, list, note) => (list.length ? `<details class="wfold"><summary><span class="grow"><b>${title}</b><span class="small">${note}</span></span><span class="gold">${list.length}</span></summary>${shelves(list)}</details>` : '');
  return `<header class="whead"><div><h1>Want to buy</h1><p class="sub">${open.length} thing${open.length === 1 ? '' : 's'}, ${sum(open)}</p></div><button class="pill" data-act="sheet" data-sheet="want">${icon('plus', 16)}Add item</button></header>
    ${part('Ready to decide', ready, true)}${part('Buying', yes, true)}${part('Cooling off', wait)}${part('Not needed yet', later)}
    ${open.length ? '' : '<p class="wempty">The shelf is empty. Next time you\'re about to buy something, put it here first and let it wait.</p>'}
    ${fold('Said no', no, `${sum(no)} not spent`)}${fold('Bought', got, sum(got))}`;
}

function tabBar() {
  const tabs = [['home', 'Overview'], ['pay', 'Payday'], ['goals', 'Goals'], ['car', 'Car'], ['want', 'Wants']];
  return `<nav class="tabbar">${tabs.map(([id, label]) =>
    `<button data-act="tab" data-tab="${id}" class="${S.tab === id ? 'on' : ''}" aria-current="${S.tab === id ? 'page' : 'false'}">${icon(id, 22)}<span>${label}</span></button>`).join('')}</nav>`;
}

// ---------- sheets ----------

const roleOptions = (sel) => [...Object.keys(ROLES).filter((r) => r !== 'goals'), ...S.data.goals.filter((g) => !g.role).map((g) => 'goal:' + g.id)]
  .map((r) => `<option value="${r}" ${r === sel ? 'selected' : ''}>${esc(r.startsWith('goal:') ? 'Goal: ' + goalName(r.slice(5)) : ROLES[r].label)}</option>`).join('');

function sheetHtml() {
  const [kind, id] = S.sheet;
  const body = {
    update: sheetUpdate, settings: sheetSettings, goal: () => sheetGoal(id), plan: sheetPlan,
    car: sheetCar, newcar: sheetNewCar, item: () => sheetItem(id), want: () => sheetWant(id),
  }[kind]();
  return `<div class="scrim" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true">${body}</div>`;
}

function sheetBar(title, saveLabel = 'Save', form = '') {
  return `<div class="grabber"></div><div class="sheet-bar"><button type="button" class="link muted" data-act="close">Cancel</button><h2>${title}</h2>${saveLabel ? `<button class="link strong" type="submit" form="${form}">${saveLabel}</button>` : '<span></span>'}</div>`;
}

function sheetUpdate() {
  const groups = S.data.accounts.map((a) => {
    const rows = S.data.lines.filter((l) => l.account === a.id).map((l) =>
      `<div class="line"><button type="button" class="del" data-act="delline" data-id="${l.id}" aria-label="Remove ${esc(l.name)}">×</button><label for="u-${l.id}" class="grow">${esc(l.name)}</label><input id="u-${l.id}" class="num" inputmode="decimal" name="${l.id}" value="${esc(l.amount)}"></div>`).join('');
    return rows ? `<h3>${esc(a.name)}</h3>${rows}` : '';
  }).join('');
  return `${sheetBar('Update balances', 'Save', 'f-update')}
  <form id="f-update" data-form="update" class="sheet-scroll">
    <p class="hint">Type what each app shows right now.</p>${groups}
    <details><summary class="gold">Change what a balance is for</summary>
      <div class="stack">
        <label>Balance<select name="_jobline"><option value="">Choose…</option>${S.data.lines.map((l) => `<option value="${l.id}">${esc(l.name)} (now: ${esc(l.rest.startsWith('goal:') ? goalName(l.rest.slice(5)) : ROLES[l.rest]?.label || l.rest)})</option>`).join('')}</select></label>
        <label>New job<select name="_job">${roleOptions('setaside')}</select></label>
      </div>
    </details>
    <details><summary class="gold">Add an account or tabung</summary>
      <div class="stack">
        <label>Name<input name="_name" placeholder="Tabung Raya"></label>
        <label>Where<select name="_acc">${S.data.accounts.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}<option value="_new">New account…</option></select></label>
        <label>New account brand<select name="_brand">${Object.keys(BRANDS).map((b) => `<option ${b === 'other' ? 'selected' : ''}>${b}</option>`).join('')}</select></label>
        <label>Its job<select name="_role">${roleOptions('guiltfree')}</select></label>
        <label>Balance<input class="num" inputmode="decimal" name="_amt"></label>
      </div>
    </details>
  </form>`;
}

// Each balance feeding the goal gets its own field, so a typed amount always lands on one real balance.
function savedFields(goal) {
  const lines = goal ? core.goalLines(goal, S.data.lines) : [];
  const accName = (l) => S.data.accounts.find((a) => a.id === l.account)?.name || 'no account';
  const field = (label, key, value) => `<label>${label}<input class="num" inputmode="decimal" data-saved="${key}" value="${esc(value)}" placeholder="0"></label>`;
  const overlap = 'If another balance already includes this money, lower that one in Update.';
  if (!lines.length) {
    return `${field('Already saved RM', 'new', '')}
    ${S.data.accounts.length ? `<label>Kept in<select name="account">${S.data.accounts.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select></label>` : ''}
    <p class="hint">${goal ? 'An amount here adds a tabung' : 'Adds a tabung'} in ${S.data.accounts.length ? 'that account' : 'a new main account'}, and the amount counts in its total. ${overlap}</p>`;
  }
  if (lines.length === 1 && !lines[0].split?.length) {
    return `${field('Already saved RM', lines[0].id, lines[0].amount)}
    <label>Kept in<select name="keptin" data-line="${lines[0].id}">${accOptions(lines[0].account)}</select></label>
    <p class="hint">This is the balance of ${esc(lines[0].name)} (${esc(accName(lines[0]))}). Changing it changes that account's total too. ${overlap}</p>`;
  }
  const shared = lines.filter((l) => l.split?.length);
  return `<p>Already saved ${n(rm(core.goalSaved(goal, core.roleTotals(lines))))}</p>
    ${lines.filter((l) => !shared.includes(l)).map((l) => field(`${esc(l.name)} (${esc(accName(l))}) RM`, l.id, l.amount)).join('')}
    ${shared.map((l) => `<div class="label-row"><span class="muted small">${esc(l.name)} (${esc(accName(l))})</span>${n(rm(core.goalSaved(goal, core.roleTotals([l]))))}</div>`).join('')}
    <p class="hint">The goal adds these balances up. Changing one changes its account's total too. ${overlap}${shared.length ? ' A balance with more than one job can only be changed in Update.' : ''}</p>`;
}

function sheetGoal(id) {
  const g = S.data.goals.find((x) => x.id === id) || { name: '', target: '', monthly: '' };
  return `${sheetBar(id ? 'Edit goal' : 'New goal', id ? 'Save' : 'Add', 'f-goal')}
  <form id="f-goal" data-form="goal" data-id="${id || ''}" class="stack pad sheet-scroll">
    <label>Name<input name="name" value="${esc(g.name)}" required></label>
    <div class="two"><label>Target RM<input class="num" name="target" inputmode="decimal" value="${esc(g.target)}" required></label>
    <label>Per month RM<input class="num" name="monthly" inputmode="decimal" value="${esc(g.monthly ?? '')}"></label></div>
    ${savedFields(id && g)}
    ${id ? '' : '<p class="hint">A monthly amount also adds a line to your payday plan.</p>'}
    <p class="error" role="alert"></p>
    ${id ? `<button type="button" class="link bad" data-act="delgoal" data-id="${id}">Delete goal</button>` : ''}
  </form>`;
}


const UNSET = '_none';
// Only Maybank calls its pots tabung.
const potName = (account, name) => (brandOf(S.data.accounts.find((a) => a.id === account)) === BRANDS.maybank ? 'Tabung ' + name : name);
// Payday lines grouped by the account the money comes from, in card order; lines with no account come last.
function payGroups(items) {
  const ids = [...S.data.accounts.map((acc) => acc.id), UNSET];
  const from = (it) => (S.data.accounts.some((acc) => acc.id === it.from) ? it.from : UNSET);
  return ids.map((id) => ({ id, name: id === UNSET ? 'Account not set' : S.data.accounts.find((acc) => acc.id === id).name, items: items.filter((it) => from(it) === id) }));
}
const accOptions = (sel) => [...S.data.accounts.map((acc) => `<option value="${acc.id}" ${acc.id === sel ? 'selected' : ''}>${esc(acc.name)}</option>`),
  `<option value="${UNSET}" ${S.data.accounts.some((acc) => acc.id === sel) ? '' : 'selected'}>Account not set</option>`].join('');

function sheetPlan() {
  const p = S.data.payday;
  return `${sheetBar('Usual payday plan', 'Save', 'f-plan')}
  <form id="f-plan" data-form="plan" class="sheet-scroll">
    <label class="line">Take-home pay<input class="num" inputmode="decimal" name="_income" value="${esc(p.income)}"></label>
    <h3>Every month</h3>
    ${payGroups(p.items).map((g) => `<div class="plan-group" data-group="${g.id}"><h3>${esc(g.name)}</h3>${g.items.map((it) => `<div class="plan-item" data-id="${it.id}">
      <input class="name" name="n_${it.id}" value="${esc(it.name)}" aria-label="Name">
      <div class="row"><select name="f_${it.id}" data-from aria-label="Paid from">${accOptions(it.from)}</select>
      <input class="num amt" inputmode="decimal" name="a_${it.id}" value="${esc(it.amount)}" aria-label="Amount"></div>
    </div>`).join('')}</div>`).join('')}
    <p class="hint">Set an amount to 0 to remove a line.</p>
    <details><summary class="gold">Add a line</summary><div class="stack">
      <label>Name<input name="_name"></label><label>Paid from<select name="_from">${accOptions()}</select></label>
      <label>Amount<input class="num" inputmode="decimal" name="_amt"></label>
      <label>Type<select name="_kind"><option value="">Other</option><option value="guiltfree">Guilt-free</option><option value="goal">Goal</option></select></label>
    </div></details>
  </form>`;
}

function sheetSettings() {
  return `${sheetBar('Settings', '')}
  <div class="stack pad">
    <button class="row-btn" data-act="lock">Lock now</button>
    <button class="row-btn" data-act="motion">${localStorage.getItem('fh.still') === '1' ? 'Turn on motion' : 'Turn off motion'}</button>
    <button class="row-btn" data-act="biotoggle">${vault.bioOn() ? 'Turn off fingerprint unlock' : 'Turn on fingerprint unlock'}</button>
    <button class="row-btn" data-act="backup">Save an encrypted backup</button>
    <label class="row-btn file">Load a file from Claude<input type="file" accept=".json,application/json" data-input="import" hidden></label>
    <p class="hint">For plan or goal changes Claude prepares for you. It only replaces the parts that are in the file.</p>
    <p class="hint">The backup opens only with your passphrase. Keep a copy in Google Drive in case this phone is lost or reset.</p>
    <details><summary class="row-btn">Change passphrase</summary>
      <form data-form="repass" class="stack"><label>New passphrase<input name="p1" type="password" autocomplete="new-password" minlength="12" required></label>
      <label>Type it again<input name="p2" type="password" autocomplete="new-password" required></label>
      <p class="error" role="alert">${esc(S.msg)}</p><button class="primary">Change</button></form></details>
    <button class="row-btn bad" data-act="erase">Erase everything on this phone</button>
  </div>`;
}

const field = (name, text, value, hint = '') => `<label class="line"><span>${text}${hint ? `<span class="hint">${hint}</span>` : ''}</span><input inputmode="decimal" name="${name}" value="${esc(value)}"></label>`;
const radios = (name, options, now) => options.map(([v, text]) => `<label class="chip radio"><input type="radio" name="${name}" value="${v}" ${v === now ? 'checked' : ''}>${text}</label>`).join('');

function sheetNewCar() {
  return `${sheetBar('Add a car', 'Add', 'f-newcar')}<form id="f-newcar" data-form="newcar" class="sheet-scroll">
    ${core.CARS.map((c, i) => (S.data.cars.some((x) => x.name === c.name) ? '' : `<button type="button" class="line pickline" data-act="knowncar" data-v="${i}"><span>${esc(c.name)}<span class="hint">${rm(c.price)}</span></span><span class="gold">Add</span></button>`)).join('')}
    <h3>A car that isn't listed</h3>
    <div class="stack"><label>Car and model<input name="name" placeholder="Honda City 1.5 V" autocomplete="off"></label></div>${field('price', 'Price, RM', '')}
    <div class="chips">${radios('size', [['small', 'Small car'], ['sedan', 'Sedan'], ['suv', 'SUV']], 'sedan')}</div>
    <p class="hint">That's all it needs. The running costs are estimated from the price and size.</p><p class="error" role="alert"></p></form>`;
}
function sheetCar() {
  const c = theCar();
  return `${sheetBar('Edit car', 'Save', 'f-car')}<form id="f-car" data-form="car" class="sheet-scroll">
    <div class="stack"><label>Car and model<input name="name" value="${esc(c.name)}" autocomplete="off"></label></div>${field('price', 'Price, RM', c.price)}
    <h3>Got a real quote?</h3><p class="hint">You can leave these alone. Change one when a dealer or insurer gives you the real number.</p>
    ${field('ins', 'Insurance a year, RM', c.ins)}${field('service', 'Service a year, RM', c.service)}${field('wear', 'Tyres and repairs a year, RM', c.wear)}${field('tax', 'Road tax a year, RM', c.tax)}${field('use', 'Petrol, litres per 100 km', c.use)}
    <p class="error" role="alert"></p>
    ${c.photo ? '<button type="button" class="link bad" data-act="nophoto">Remove photo</button>' : ''}${S.data.cars.length > 1 ? '<button type="button" class="link bad" data-act="delcar">Remove this car</button>' : ''}</form>`;
}

function sheetItem(id) {
  const w = S.data.wants.find((x) => x.id === id), s = core.summary(S.data), refill = S.data.payday.items.filter((i) => i.kind === 'guiltfree').reduce((a, i) => a + i.amount, 0);
  const a = core.wantAnswer(w, { guiltfree: s.guiltfree, refill }), waiting = a.is === 'wait', m = w.price && refill ? w.price / refill : 0;
  const [tone, stamp, text] = {
    wait: ['warn', 'Wait', `Decide on ${new Date(w.from + w.wait * 864e5).toLocaleDateString('en-MY', { day: 'numeric', month: 'short' })}. You don't have to think about it until then.`],
    ask: ['', '', 'Answer both and you\'ll get a yes or no.'],
    price: ['', '', 'You need it. Add the price to see if you can pay for it.'],
    no: ['no', 'No', 'You wouldn\'t use it enough to pay for it.'],
    later: ['warn', 'Not yet', 'What you have still works. Look again when it doesn\'t.'],
    yes: ['yes', 'Yes', `You need it, you'd use it, and guilt-free covers it. ${n(rm(a.stays || 0))} stays.`],
    save: ['warn', 'Save first', `You need it and you'd use it. ${a.months ? `Guilt-free covers it in about ${a.months} month${a.months === 1 ? '' : 's'}.` : 'Guilt-free can\'t cover it, and Payday adds nothing to it.'}`],
  }[a.is];
  const ask = (k, q, yes, no) => `<div class="ask"><p>${q}</p><div class="seg">${[[1, yes], [0, no]].map(([v, l]) => `<button data-act="ask" data-id="${esc(id)}" data-k="${k}" data-v="${v}" class="${w[k] === v ? 'on' : ''}" aria-pressed="${w[k] === v}">${l}</button>`).join('')}</div></div>`;
  return `<div class="grabber"></div><div class="sheet-bar"><button class="link muted" data-act="close">Close</button><button class="link strong" data-act="sheet" data-sheet="want" data-id="${esc(id)}">Edit</button></div>
  <div class="sheet-scroll item"><div class="plinth"><span class="obj">${picture(w)}</span></div>
    <div><p class="vtitle">${esc(w.name)}</p><p class="muted">${w.price ? rm(w.price) : 'No price yet'}${m ? `, ${m < 0.95 ? 'under a month' : `${m.toFixed(1).replace('.0', '')} month${m < 1.05 ? '' : 's'}`} of guilt-free` : ''}</p>${w.why ? `<p class="hint">You wrote: ${esc(w.why)}</p>` : ''}</div>
    ${w.st === 'bought' ? '' : `${waiting ? '' : ask('have', 'Do you already have something that does this job?', 'Yes, it works', 'No') + ask('use', 'Would you use it every week?', 'Yes', 'No')}
    <section class="paper answer" aria-live="polite"><p>${text}</p>${stamp ? `<span class="stamp flow ${tone}">${stamp}</span>` : ''}</section>`}
    <div class="ask"><p>Your call</p><div class="seg four">${[['yes', 'Buy'], ['later', 'Not yet'], ['no', 'No'], ['bought', 'Bought']].map(([v, l]) => `<button data-act="call" data-id="${esc(id)}" data-v="${v}" class="${w.st === v ? 'on' : ''}" aria-pressed="${w.st === v}" ${waiting && (v === 'yes' || v === 'bought') ? 'disabled' : ''}>${l}</button>`).join('')}</div>${waiting ? '<p class="hint">Buying opens when the wait ends.</p>' : ''}</div></div>`;
}

function sheetWant(id) {
  const w = S.data.wants.find((x) => x.id === id) || { name: '', price: '', why: '', wait: 14, st: 'cool' };
  S.draft = { photo: w.photo, picked: !!w.pic, waited: !!id };
  return `${sheetBar(id ? 'Edit item' : 'Add item', id ? 'Save' : 'Add', 'f-want')}<form id="f-want" data-form="want" data-id="${esc(id || '')}" class="sheet-scroll">
    <div class="stack"><label>What is it?<input name="name" data-input="wname" value="${esc(w.name)}" placeholder="Running shoes" autocomplete="off"></label></div>${field('price', 'Price, RM', w.price || '', 'You can add it later')}
    <div class="picrow"><span class="obj" id="preview">${picture({ pic: 'parcel', ...w })}</span><div><p>The picture follows the name</p><label class="link file">Use my own photo<input type="file" accept="image/*" data-input="wphoto" hidden></label></div></div>
    <details><summary class="gold">Pick another picture</summary><div class="picgrid">${PICTURES.map((p) => `<label title="${label(p)}"><input type="radio" name="pic" value="${p}" aria-label="${label(p)}" ${p === (w.pic || 'parcel') ? 'checked' : ''}>${drawing(p)}</label>`).join('')}</div></details>
    <div class="stack"><label>Why do you want it?<input name="why" value="${esc(w.why)}" placeholder="Shown again when the wait ends" autocomplete="off"></label></div>
    ${w.st === 'cool' ? `<h3>How long to wait</h3><div class="chips">${radios('wait', [[3, '3 days'], [7, '1 week'], [14, '2 weeks'], [30, '30 days']], w.wait)}</div><p class="hint">Suggested from the price: 3 days under RM 100, 2 weeks under RM 500, 30 days above that.</p>` : ''}
    <p class="error" role="alert"></p>${id ? `<button type="button" class="link bad" data-act="delwant" data-id="${esc(id)}">Delete this item</button>` : ''}</form>`;
}

// A photo is kept inside the encrypted data, so it is made small first.
async function shrink(file, width, square) {
  const b = await createImageBitmap(file), c = document.createElement('canvas'), side = Math.min(b.width, b.height);
  const [x, y, w, h] = square ? [(b.width - side) / 2, (b.height - side) / 2, side, side] : [0, 0, b.width, b.height];
  c.width = Math.min(width, w); c.height = Math.round((h * c.width) / w);
  c.getContext('2d').drawImage(b, x, y, w, h, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

// ---------- actions ----------

const ACT = {
  tab: (el) => { S.tab = el.dataset.tab; S.open = -1; render(); root.querySelector('main').scrollTop = 0; },
  card: (el) => { const i = +el.dataset.i; S.open = S.open === i ? -1 : i; root.querySelectorAll('.card').forEach((c, j) => c.setAttribute('aria-expanded', j === S.open)); layoutStack(); },
  hide: () => { S.hide = !S.hide; localStorage.setItem('fh.hide', S.hide ? '1' : '0'); render(); },
  motion: () => { const still = localStorage.getItem('fh.still') !== '1'; localStorage.setItem('fh.still', still ? '1' : '0'); document.documentElement.classList.toggle('still', still); city.setMotion(!still); render(); },
  sheet: (el) => { S.msg = ''; S.sheet = [el.dataset.sheet, el.dataset.id]; render(); },
  close: () => { S.sheet = null; render(); },
  pickcar: (el) => { S.data.drive.sel = +el.dataset.v; paintCar(); save(); },
  dep: (el) => { theCar().dep = +el.dataset.v; paintCar(); save(); },
  years: (el) => { theCar().years = +el.dataset.v; paintCar(); save(); },
  flat: (el) => { S.data.drive.flat = el.dataset.v === '1'; paintCar(); save(); },
  bill: (el) => { const it = S.data.payday.items.find((x) => x.id === el.dataset.id); it.bill = !core.isBill(it); paintCar(); save(); },
  payreal: () => { S.what = null; paintCar(); },
  knowncar: async (el) => { S.data.drive.sel = S.data.cars.push(newCar(core.CARS[+el.dataset.v])) - 1; await save(); S.sheet = null; render(); },
  nophoto: async () => { delete theCar().photo; await save(); S.sheet = null; render(); },
  delcar: async () => {
    if (!confirm(`Remove ${theCar().name}?`)) return;
    S.data.cars = S.data.cars.filter((c) => c !== theCar()); S.data.drive.sel = 0;
    await save(); S.sheet = null; render();
  },
  ask: async (el) => { S.data.wants.find((w) => w.id === el.dataset.id)[el.dataset.k] = +el.dataset.v; await save(); render(); },
  call: async (el) => { S.data.wants.find((w) => w.id === el.dataset.id).st = el.dataset.v; await save(); S.sheet = null; render(); },
  delwant: async (el) => {
    if (!confirm('Delete this item?')) return;
    S.data.wants = S.data.wants.filter((w) => w.id !== el.dataset.id);
    await save(); S.sheet = null; render();
  },
  tick: async (el) => { const d = S.data.check.done; d[el.dataset.id] = !d[el.dataset.id]; S.signed = d[el.dataset.id] ? el.dataset.id : null; await save(); render(); S.signed = null; },
  payreset: async () => { S.data.check.amounts = {}; await save(); render(); },
  focus: (el) => { S.focus = el.dataset.id; render(); },
  newmonth: async () => {
    const [y, m] = S.data.check.month.split('-').map(Number);
    const goalLines = S.data.payday.items.filter((it) => it.kind === 'goal');
    const funded = goalLines.length > 0 && goalLines.every((it) => S.data.check.done[it.id] && num(S.data.check.amounts[it.id] ?? it.amount) > 0);
    S.data.streak = funded ? (S.data.streak || 0) + 1 : 0;
    S.data.check = { month: `${m === 12 ? y + 1 : y}-${String((m % 12) + 1).padStart(2, '0')}`, done: {}, amounts: {} };
    await save(); render();
  },
  reorder: () => { S.reorder = !S.reorder; S.open = -1; render(); },
  accmove: async (el) => {
    const list = S.data.accounts, i = +el.dataset.i, j = i + +el.dataset.d;
    [list[i], list[j]] = [list[j], list[i]];
    await save(); render();
    root.querySelector(`[data-act=accmove][data-i="${j}"][data-d="${el.dataset.d}"]`)?.focus();
  },
  delline: async (el) => {
    const line = S.data.lines.find((l) => l.id === el.dataset.id);
    if (!confirm(`Remove ${line.name}? Do this once its money has been paid out or moved.`)) return;
    S.data.lines = S.data.lines.filter((l) => l !== line);
    await save(); render();
  },
  delgoal: async (el) => {
    if (!confirm('Delete this goal? Its tabung and payday line stay, so you can move that money yourself.')) return;
    S.data.goals = S.data.goals.filter((g) => g.id !== el.dataset.id);
    await save(); S.sheet = null; render();
  },
  lock: () => location.reload(),
  backup: async () => {
    const name = `finance-backup-${today()}.json`;
    if (vault.isNative()) { // Android WebView can't download, so save to the app's cache and open the share sheet
      const { uri } = await vault.native('Filesystem').writeFile({ path: name, data: vault.raw(), directory: 'CACHE', encoding: 'utf8' });
      return vault.native('Share').share({ title: name, files: [uri] });
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([vault.raw()], { type: 'application/json' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  record: (el) => { S.quiet = !S.quiet; el.querySelectorAll('.disc, .arm').forEach((x) => x.classList.toggle('off', S.quiet)); },
  bounce: (el) => { if (city.moving()) el.querySelector('.hop').animate([{ transform: 'translateY(0)', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(-46px)', easing: 'cubic-bezier(.6,0,.8,.3)' }, { transform: 'translateY(0)', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(-17px)', easing: 'cubic-bezier(.6,0,.8,.3)' }, { transform: 'translateY(0)' }], { duration: 950 }); },
  usepass: () => { S.usePass = true; S.msg = ''; render(); },
  usebio: () => { S.usePass = false; S.msg = ''; render(); },
  bio: async () => {
    try { Object.assign(S, await vault.bioOpen()); S.msg = ''; arrive(); } catch (e) {
      // Show the real reason so it can be fixed; cancelling is not an error worth explaining.
      const why = String(e?.message || e?.code || e);
      fail(/cancel/i.test(why) ? '' : `Fingerprint didn't work (${why}). Use your passphrase, then turn fingerprint off and on again in Settings.`);
    }
  },
  biotoggle: async () => {
    if (vault.bioOn()) { vault.bioOff(); return render(); }
    try { await vault.bioEnable(S.box); render(); } catch (e) {
      alert(e.message === 'no-prf' ? "This phone's browser can't do fingerprint unlock for this app yet." : `Fingerprint unlock was not turned on (${e?.message || e?.code || e}).`);
    }
  },
  erase: () => {
    if (!confirm('Erase all FinanceHub data on this phone? Only a backup file can bring it back.')) return;
    vault.erase(); location.reload();
  },
};

const FORM = {
  async create(f) {
    if (f.p1.value !== f.p2.value) return fail('The two passphrases are different.');
    let data = structuredClone(EMPTY);
    if (f.starter.files[0]) {
      try { data = { ...data, ...JSON.parse(await f.starter.files[0].text()) }; } catch { return fail('That starter file could not be read.'); }
      if (!Array.isArray(data.lines) || !Array.isArray(data.accounts)) return fail('That starter file is missing accounts or lines.');
    }
    S.box = await vault.create(f.p1.value, data);
    S.data = data; S.msg = ''; render();
  },
  async unlock(f) {
    try { Object.assign(S, await vault.open(f.p.value)); } catch { return fail('Not quite. Check for typos and try again'); }
    S.msg = ''; arrive();
  },
  async restore(f) {
    try {
      const text = await f.file.files[0].text();
      const { box, data } = await vault.open(f.p.value, text);
      S.box = box; S.data = data; await save();
    } catch { return fail('Could not open that backup with this passphrase.'); }
    S.msg = ''; render();
  },
  async repass(f) {
    if (f.p1.value !== f.p2.value) return fail('The two passphrases are different.');
    S.box = await vault.create(f.p1.value, S.data);
    vault.bioOff(); // the old fingerprint copy holds the old key
    S.sheet = null; S.msg = ''; render();
  },
  async update(f) {
    for (const l of S.data.lines) if (f[l.id]) l.amount = num(f[l.id].value);
    const jl = S.data.lines.find((l) => l.id === f._jobline.value);
    if (jl) { jl.rest = f._job.value; jl.split = []; }
    const name = f._name.value.trim();
    if (name) {
      let account = f._acc.value;
      if (account === '_new') {
        account = uid();
        S.data.accounts.push({ id: account, name, brand: f._brand.value });
      }
      S.data.lines.push({ id: uid(), account, name, amount: num(f._amt.value), rest: f._role.value });
    }
    S.data.lastUpdate = today();
    await save(); S.sheet = null; render();
  },
  async goal(f) {
    const id = f.dataset.id;
    const saved = {}; // only the fields that changed, checked before anything is written
    for (const el of f.querySelectorAll('[data-saved]')) {
      if (el.value === el.defaultValue) continue;
      const amount = core.parseAmount(el.value);
      if (amount === null) {
        f.querySelector('.error').textContent = 'Type the saved amount as a number, like 250 or 250.50.';
        return el.focus();
      }
      saved[el.dataset.saved] = amount;
    }
    const vals = { name: f.name.value.trim(), target: num(f.target.value), monthly: num(f.monthly.value) };
    const goal = id ? S.data.goals.find((g) => g.id === id) : { id: uid() };
    Object.assign(goal, vals);
    for (const l of S.data.lines) if (l.id in saved) l.amount = saved[l.id];
    const moved = f.keptin && S.data.lines.find((l) => l.id === f.keptin.dataset.line);
    if (moved && f.keptin.value !== moved.account && f.keptin.value !== UNSET) { // same money, different account
      moved.account = f.keptin.value;
      if (moved.name.startsWith('Tabung ')) moved.name = potName(moved.account, vals.name);
    }
    if (!id || saved.new > 0) {
      if (!S.data.accounts.length) S.data.accounts.push({ id: uid(), name: 'Main account', brand: 'other' });
      const account = f.account?.value || S.data.accounts[0].id;
      S.data.lines.push({ id: uid(), account, name: potName(account, vals.name), amount: saved.new || 0, rest: core.goalRole(goal) });
    }
    if (!id) {
      S.data.goals.push(goal);
      if (vals.monthly) S.data.payday.items.push({ id: uid(), name: vals.name, dest: 'Tabung ' + vals.name, amount: vals.monthly, kind: 'goal' });
    }
    await save(); S.sheet = null; render();
  },
  async newcar(f) {
    const name = f.name.value.trim(), price = num(f.price.value);
    if (!name || !price) return formError(f, 'Type the car and its price, or add one from the list.');
    S.data.drive.sel = S.data.cars.push(newCar(core.guessCar(name, price, f.size.value))) - 1;
    await save(); S.sheet = null; render();
  },
  async car(f) {
    const c = theCar(), name = f.name.value.trim(), price = num(f.price.value);
    if (!name || !price) return formError(f, 'The car needs a name and a price.');
    Object.assign(c, { name, price, dep: Math.min(c.dep, price) });
    for (const k of ['ins', 'service', 'wear', 'tax', 'use']) c[k] = num(f[k].value);
    await save(); S.sheet = null; render();
  },
  async want(f) {
    const name = f.name.value.trim(), id = f.dataset.id;
    if (!name) return formError(f, 'Type what it is.');
    const w = id ? S.data.wants.find((x) => x.id === id) : { id: uid(), st: 'cool', have: null, use: null, from: Date.now() };
    const before = { ...w };
    Object.assign(w, { name, price: num(f.price.value), why: f.why.value.trim(), pic: f.pic.value, photo: S.draft.photo });
    if (f.wait) w.wait = +f.wait.value;
    if (!id) S.data.wants.push(w);
    try { await save(); } catch { // the phone's storage is full
      if (id) Object.assign(w, before); else S.data.wants.pop();
      return formError(f, 'There\'s no room left to save this. Use a drawing in place of the photo.');
    }
    S.sheet = null; render();
  },
  async plan(f) {
    const p = S.data.payday;
    p.income = num(f._income.value);
    const byId = Object.fromEntries(p.items.map((it) => [it.id, it]));
    // Order and removals come from the sheet as the user left it.
    p.items = [...f.querySelectorAll('.plan-item')].map((el) => {
      const id = el.dataset.id;
      return { ...byId[id], name: f['n_' + id].value.trim() || byId[id].name, from: f['f_' + id].value, amount: num(f['a_' + id].value) };
    }).filter((it) => it.amount > 0);
    if (f._name.value.trim()) p.items.push({ id: uid(), name: f._name.value.trim(), from: f._from.value, amount: num(f._amt.value), kind: f._kind.value || undefined });
    await save(); S.sheet = null; render();
  },
};

const formError = (f, text) => { f.querySelector('.error').textContent = text; f.querySelector('.error').scrollIntoView({ block: 'nearest' }); };

const IMPORTABLE = { accounts: 'accounts', lines: 'balances', goals: 'goals', payday: 'payday plan', wants: 'wants list' };
async function importFile(file) {
  let incoming;
  try { incoming = JSON.parse(await file.text()); } catch { return alert('That file could not be read.'); }
  const keys = Object.keys(IMPORTABLE).filter((k) => k in incoming);
  if (!keys.length) return alert('That file has nothing the app can use.');
  if (!confirm(`Replace your ${keys.map((k) => IMPORTABLE[k]).join(', ')} with the ones in this file?`)) return;
  for (const k of keys) S.data[k] = incoming[k];
  if (keys.includes('payday')) S.data.check.amounts = {};
  if (keys.includes('wants')) for (const w of S.data.wants) w.from ??= Date.now(); // waits start the day the list is loaded
  await save(); S.sheet = null; render();
}

function fail(msg) { S.msg = msg; render(); }

root.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el && ACT[el.dataset.act]) { e.preventDefault(); ACT[el.dataset.act](el); }
});

swipe({
  page: 'main.scroll', skip: 'input:focus, .turn, #stage, .side, [type=range]', still: () => document.documentElement.classList.contains('still'),
  parts: () => { const main = root.querySelector('main.scroll'); main?.classList.remove('enter'); return main ? [main] : []; }, // the swipe is the entrance
});
root.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('[type=submit], button.primary') || document.querySelector(`[form="${f.id}"]`);
  if (btn) btn.disabled = true;
  try { await FORM[f.dataset.form](f); } finally { if (btn?.isConnected) btn.disabled = false; }
});

root.addEventListener('input', (e) => {
  const t = e.target, f = t.form, key = t.dataset.car;
  if (key) {
    const v = num(t.value), c = theCar(), d = S.data.drive;
    if (key === 'dep' || key === 'depr') c.dep = Math.min(c.price, v);
    else if (key === 'wpay' || key === 'wbills') S.what = { pay: num(document.getElementById('wpay').value), bills: num(document.getElementById('wbills').value) };
    else d[key] = key === 'rate' ? Math.min(20, v) : v;
    return paintCar();
  }
  if (t.dataset.input === 'wname' && !S.draft.picked && !S.draft.photo) { // the drawing follows the name until one is picked
    f.pic.value = core.pictureFor(t.value);
    document.getElementById('preview').innerHTML = drawing(f.pic.value);
  }
  if (f?.dataset.form === 'want' && t.name === 'price' && f.wait && !S.draft.waited) f.wait.value = core.suggestWait(num(t.value));
  if (t.name === 'wait') S.draft.waited = true;
  if (t.name === 'pic') { S.draft = { ...S.draft, picked: true, photo: undefined }; document.getElementById('preview').innerHTML = drawing(t.value); }
});
root.addEventListener('focusout', (e) => { if (e.target.dataset.car) setTimeout(() => S.tab === 'car' && paintCar()); }); // tidy the number once you leave the box

root.addEventListener('change', async (e) => {
  if (e.target.matches('[data-from]')) {
    e.target.closest('form').querySelector(`[data-group="${e.target.value}"]`).append(e.target.closest('.plan-item'));
    return e.target.focus();
  }
  if (e.target.dataset.input === 'import') return importFile(e.target.files[0]);
  if (e.target.dataset.car) return save();
  const file = e.target.files?.[0], bad = () => alert('That photo could not be used. Try another one.');
  if (e.target.dataset.input === 'wphoto' && file) {
    try { S.draft.photo = await shrink(file, 320, true); document.getElementById('preview').innerHTML = picture(S.draft); } catch { bad(); }
    return;
  }
  if (e.target.dataset.input === 'carphoto' && file) {
    const c = theCar(), old = c.photo;
    try { c.photo = await shrink(file, 900); await save(); } catch { c.photo = old; bad(); }
    return paintCar();
  }
  const id = e.target.dataset.pay;
  if (!id) return;
  S.data.check.amounts[id] = e.target.value;
  await save(); render();
});

document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.sheet) ACT.close(); });

// Lock again if the app sat in the background for over a minute.
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (S.box && Date.now() - hiddenAt > 60000) location.reload();
});

document.documentElement.classList.toggle('still', localStorage.getItem('fh.still') === '1');
navigator.storage?.persist?.();
if ('serviceWorker' in navigator && !vault.isNative()) navigator.serviceWorker.register('sw.js');
render();
