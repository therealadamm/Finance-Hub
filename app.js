import * as core from './core.js';
import * as vault from './vault.js';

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
  guiltfree: { label: 'Guilt-free', color: '#E3B55B' },
  buffer: { label: 'Buffer', color: '#9C7A45' },
  goals: { label: 'Goals', color: '#7C6A4A' },
  spending: { label: 'Planned spending', color: '#6E7787' },
  setaside: { label: 'Planned spending (tabung)', color: '#6E7787' },
  idle: { label: 'No job yet', color: '#B07B6E' },
  reserved: { label: 'Reserved to pay', color: '#566073' },
  emergency: { label: 'Emergency fund', color: '#3A4250' },
  invest: { label: 'Invested' },
  locked: { label: 'Locked' },
};
const BAR_ORDER = ['emergency', 'reserved', 'goals', 'idle', 'buffer', 'guiltfree']; // planned spending is left out on purpose

const ICON = {
  home: 'M4 13h6V4H4zM14 20h6v-9h-6zM14 4h6v4h-6zM4 20h6v-3H4z',
  pay: 'M4 7h16v13H4zM4 11h16M8 3v4M16 3v4M9 15.5l2 2 4-4',
  goals: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
  afford: 'M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z',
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

const S = { box: null, data: null, tab: 'home', open: -1, sheet: null, price: '', hide: localStorage.getItem('fh.hide') === '1', msg: '' };
const root = document.getElementById('app');

const save = () => vault.save(S.box, S.data);

// ---------- screens ----------

function render() {
  if (!S.box) return vault.exists() ? renderLock() : renderSetup();
  const view = { home: viewHome, pay: viewPay, goals: viewGoals, afford: viewAfford }[S.tab]();
  root.className = S.hide ? 'hide' : '';
  root.innerHTML = `<main class="scroll">${view}</main>${tabBar()}${S.sheet ? sheetHtml() : ''}`;
  if (S.tab === 'home') layoutStack();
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
  root.innerHTML = `<main class="lock">
    <div class="lock-glow"></div>
    <div class="lock-brand ${pass ? 'small' : ''}">
      <img src="icons/icon-192.png" alt="">
      <h1>FinanceHub</h1>
      ${pass ? '' : '<p>Locked · your balances stay on this phone</p>'}
    </div>
    ${pass ? `<form data-form="unlock" class="lock-form">
        <label for="lock-p">Passphrase</label>
        <input id="lock-p" name="p" type="password" autocomplete="current-password" required>
        <p class="error" role="alert">${esc(S.msg)}</p>
        <button class="primary" type="submit">Unlock</button>
        ${bio ? `<button type="button" class="link muted center-btn" data-act="usebio">${fingerprint(18)}Use fingerprint</button>` : ''}
      </form>`
    : `<div class="lock-touch">
        <button class="fp-btn" data-act="bio" aria-label="Unlock with fingerprint">${fingerprint(44)}</button>
        <p>Touch to unlock</p>
        <p class="error" role="alert">${esc(S.msg)}</p>
      </div>
      <button class="link lock-alt" data-act="usepass">Use passphrase instead</button>`}
  </main>`;
  if (pass) root.querySelector('#lock-p').focus();
  else if (autoBio && vault.isNative()) { autoBio = false; ACT.bio(); }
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

function viewHome() {
  const s = core.summary(S.data);
  const goalsTotal = Object.entries(s.t).filter(([r]) => r.startsWith('goal:')).reduce((a, [, v]) => a + v, 0);
  const pot = { goals: goalsTotal };
  const bar = BAR_ORDER.map((r) => [r, pot[r] ?? s.t[r] ?? 0]).filter(([, v]) => v > 0);
  const actions = `
    <button class="icon-btn" data-act="hide" aria-label="${S.hide ? 'Show balances' : 'Hide balances'}">${icon(S.hide ? 'eyeOff' : 'eye', 18)}</button>
    <button class="icon-btn" data-act="sheet" data-sheet="settings" aria-label="Settings">${icon('gear', 18)}</button>
    <button class="pill" data-act="sheet" data-sheet="update">${icon('plus', 16)}Update</button>`;
  return `${header('FinanceHub', updatedText(), actions)}
  <section class="hero">
    <p class="muted">Free to spend</p>
    <p class="big">${n(rm(s.free))}</p>
    <p class="muted small">Guilt-free ${n(rm(s.guiltfree).slice(3))} + buffer ${n(rm(s.buffer).slice(3))}</p>
  </section>
  <section>
    <div class="label-row"><h2>Accounts</h2><button class="link small" data-act="reorder">${S.reorder ? 'Done' : 'Reorder'}</button></div>
    ${S.reorder ? `<div class="reorder">${S.data.accounts.map((acc, i) => `<div class="reorder-row" style="background:${brandOf(acc).bg};color:${brandOf(acc).fg}">
        <span class="grow">${esc(acc.name)}</span>
        <button data-act="accmove" data-i="${i}" data-d="-1" aria-label="Move ${esc(acc.name)} up" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button data-act="accmove" data-i="${i}" data-d="1" aria-label="Move ${esc(acc.name)} down" ${i === S.data.accounts.length - 1 ? 'disabled' : ''}>↓</button>
      </div>`).join('')}</div>` : `<div class="stack-cards">${S.data.accounts.map(card).join('')}</div>`}
  </section>
  <section class="panel">
    <div class="label-row"><h2>Where your cash sits</h2>${n(rm(s.cash - s.planned))}</div>
    <div class="bar">${bar.map(([r, v]) => `<i style="flex:${v};background:${ROLES[r].color}"></i>`).join('')}</div>
    ${bar.slice().reverse().map(([r, v]) => `<details class="legend-d"><summary class="legend"><b style="background:${ROLES[r].color}"></b><span class="grow">${ROLES[r].label}</span>${n(rm(v).slice(3))}</summary>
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
  </section>`;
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
      <button class="tick ${done ? 'on' : ''}" data-act="tick" data-id="${it.id}" aria-pressed="${done}" aria-label="Done: ${esc(it.name)}"><span>${icon('check', 14)}</span></button>
      <div class="grow"><span class="${done ? 'muted' : ''}">${esc(it.name)}</span></div>
      <input class="amt num ${changed ? 'changed' : ''}" inputmode="decimal" data-pay="${it.id}" value="${esc(val)}" aria-label="${esc(it.name)} amount">
    </div>`;
  };
  const rows = payGroups(plan.items).filter((g) => g.items.length).map((g) =>
    `<div class="pay-group"><div class="label-row"><h3>${esc(g.name)}</h3><span class="hint">${n(rm(g.items.reduce((s, it) => s + num(p.amount(it)), 0)).slice(3))}</span></div>${g.items.map(row).join('')}</div>`).join('');
  return `${header('Payday', `${monthLabel(check.month)} · take-home ${n(rm(plan.income))}`, `<button class="pill" data-act="sheet" data-sheet="plan">Edit plan</button>`)}
  <section class="panel">
    <div class="label-row"><span class="muted">Left to assign</span><span class="hint">${p.done} of ${p.count} moved</span></div>
    <p class="big ${p.left < 0 ? 'bad' : p.left > 0 ? 'gold' : ''}">${n(p.left < 0 ? 'Over by ' + rm(-p.left) : rm(p.left))}</p>
    <div class="progress"><i style="width:${p.count ? (p.done / p.count) * 100 : 0}%"></i></div>
    <p class="muted small">${note}</p>
  </section>
  ${allDone ? `<div class="done-banner">Everything moved for ${monthLabel(check.month)}. Now tap Update on Overview so your pots match. <button class="link" data-act="newmonth">Start next month</button></div>` : ''}
  <section>${rows || '<p class="muted">No payday plan yet. Tap Edit plan.</p>'}</section>
  <button class="link" data-act="payreset">Reset to my usual plan</button>`;
}

function ring(pct, size, stroke) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, arc = Math.max(pct > 0 ? 2 : 0, (c * pct) / 100);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#252B35" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#E3B55B" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${arc} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`;
}

function viewGoals() {
  const s = core.summary(S.data);
  const now = new Date();
  const all = S.data.goals.map((g) => {
    const saved = core.goalSaved(g, s.t);
    return { g, saved, pct: g.target ? Math.min(100, (saved / g.target) * 100) : 0, m: core.monthsToFill(g, saved) };
  });
  const active = all.filter((x) => x.m !== 0);
  const done = all.filter((x) => x.m === 0);
  const focus = active.find((x) => x.g.id === S.focus) || active[0];
  const add = `<button class="pill" data-act="sheet" data-sheet="goal">${icon('plus', 16)}Add goal</button>`;
  if (!focus && !done.length) return `${header('Goals', '', add)}<p class="muted">No goals yet.</p>`;

  let hero = '';
  if (focus) {
    const { g, saved, pct, m } = focus;
    const when = m === null ? 'No monthly amount yet' : `Full around ${core.addMonths(now, m)}`;
    const next = core.nextMilestone(g, saved);
    const paydays = g.monthly > 0 ? Math.ceil((next - saved) / g.monthly) : null;
    const streak = S.data.streak || 0;
    const dots = Array.from({ length: 12 }, (_, i) => `<i class="${i < streak ? 'on' : ''}"></i>`).join('');
    hero = `<section class="panel hero-goal">
      <div class="ring-wrap">${ring(pct, 176, 14)}<div><span class="ring-pct num">${Math.floor(pct)}%</span><span class="hint">${esc(g.name)}</span></div></div>
      <p class="muted center">${n(rm(saved))} saved · ${n(rm(g.target - saved))} to go<br>${when}</p>
      <p class="milestone">Next milestone ${n(rm(next))}${paydays ? ` · about ${paydays} payday${paydays === 1 ? '' : 's'} away` : ''}</p>
      <div class="streak"><span class="hint">${streak ? `${streak} payday${streak === 1 ? '' : 's'} in a row` : 'Your streak starts at your first finished payday'}</span><div class="dots">${dots}</div></div>
      <button class="link small" data-act="sheet" data-sheet="goal" data-id="${g.id}">Edit goal or amount saved</button>
    </section>`;
  }
  const others = active.filter((x) => x !== focus).map(({ g, saved, pct, m }) => `<div class="row"><button class="goal-row" data-act="focus" data-id="${g.id}">
      ${ring(pct, 48, 6)}<span class="grow"><span class="gname">${esc(g.name)}</span><span class="hint">${n(rm(saved).slice(3))} of ${n(rm(g.target).slice(3))} · ${m === null ? 'no monthly amount' : 'full around ' + core.addMonths(now, m)}</span></span>
    </button><button class="link goal-edit" data-act="sheet" data-sheet="goal" data-id="${g.id}" aria-label="Edit ${esc(g.name)}">Edit</button></div>`).join('');
  const doneRows = done.map(({ g, saved }) => `<button class="done-row" data-act="sheet" data-sheet="goal" data-id="${g.id}"><b>${icon('check', 14)}</b><span class="grow">${esc(g.name)}</span>${n(rm(saved).slice(3))}</button>`).join('');
  return `${header('Goals', '', add)}${hero}
    ${others ? `<section class="goals">${others}</section>` : ''}
    ${doneRows ? `<section><p class="hint">Done</p>${doneRows}</section>` : ''}`;
}

function affordCtx() {
  const s = core.summary(S.data);
  const refill = S.data.payday.items.filter((i) => i.kind === 'guiltfree').reduce((a, i) => a + i.amount, 0);
  return { guiltfree: s.guiltfree, buffer: s.buffer, refill, pace: core.goalPace(S.data) };
}

function verdictHtml() {
  const v = core.verdict(num(S.price), affordCtx());
  return `<div class="label-row start"><b class="dot ${v.tone}"></b><span class="vtitle">${esc(v.title)}</span></div><p class="muted">${esc(v.body)}</p>`;
}

function viewAfford() {
  const presets = [['Trip', 600], ['Shoes', 250], ['Laptop', 3500]];
  return `${header('Can I afford this?')}
  <label class="field">Price in RM<input class="price num" inputmode="decimal" data-input="price" value="${esc(S.price)}" placeholder="0"></label>
  <div class="chips">${presets.map(([l, v]) => `<button class="chip" data-act="preset" data-v="${v}">${l} ${v.toLocaleString('en-MY')}</button>`).join('')}</div>
  <section class="panel verdict">${verdictHtml()}</section>
  <p class="hint">Emergency fund, reserved money, goals, investments and KWSP are never counted here.</p>`;
}

function tabBar() {
  const tabs = [['home', 'Overview'], ['pay', 'Payday'], ['goals', 'Goals'], ['afford', 'Afford']];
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

// ---------- actions ----------

const ACT = {
  tab: (el) => { S.tab = el.dataset.tab; S.open = -1; render(); root.querySelector('main').scrollTop = 0; },
  card: (el) => { const i = +el.dataset.i; S.open = S.open === i ? -1 : i; root.querySelectorAll('.card').forEach((c, j) => c.setAttribute('aria-expanded', j === S.open)); layoutStack(); },
  hide: () => { S.hide = !S.hide; localStorage.setItem('fh.hide', S.hide ? '1' : '0'); render(); },
  sheet: (el) => { S.msg = ''; S.sheet = [el.dataset.sheet, el.dataset.id]; render(); },
  close: () => { S.sheet = null; render(); },
  preset: (el) => { S.price = el.dataset.v; render(); },
  tick: async (el) => { const d = S.data.check.done; d[el.dataset.id] = !d[el.dataset.id]; await save(); render(); },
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
  usepass: () => { S.usePass = true; S.msg = ''; render(); },
  usebio: () => { S.usePass = false; S.msg = ''; render(); },
  bio: async () => {
    try { Object.assign(S, await vault.bioOpen()); S.msg = ''; render(); } catch (e) {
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
    S.msg = ''; render();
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
    if (!id || saved.new > 0) {
      if (!S.data.accounts.length) S.data.accounts.push({ id: uid(), name: 'Main account', brand: 'other' });
      S.data.lines.push({ id: uid(), account: f.account?.value || S.data.accounts[0].id, name: 'Tabung ' + vals.name, amount: saved.new || 0, rest: core.goalRole(goal) });
    }
    if (!id) {
      S.data.goals.push(goal);
      if (vals.monthly) S.data.payday.items.push({ id: uid(), name: vals.name, dest: 'Tabung ' + vals.name, amount: vals.monthly, kind: 'goal' });
    }
    await save(); S.sheet = null; render();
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

const IMPORTABLE = { accounts: 'accounts', lines: 'balances', goals: 'goals', payday: 'payday plan' };
async function importFile(file) {
  let incoming;
  try { incoming = JSON.parse(await file.text()); } catch { return alert('That file could not be read.'); }
  const keys = Object.keys(IMPORTABLE).filter((k) => k in incoming);
  if (!keys.length) return alert('That file has nothing the app can use.');
  if (!confirm(`Replace your ${keys.map((k) => IMPORTABLE[k]).join(', ')} with the ones in this file?`)) return;
  for (const k of keys) S.data[k] = incoming[k];
  if (keys.includes('payday')) S.data.check.amounts = {};
  await save(); S.sheet = null; render();
}

function fail(msg) { S.msg = msg; render(); }

root.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el && ACT[el.dataset.act]) { e.preventDefault(); ACT[el.dataset.act](el); }
});

root.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const btn = f.querySelector('[type=submit], button.primary') || document.querySelector(`[form="${f.id}"]`);
  if (btn) btn.disabled = true;
  try { await FORM[f.dataset.form](f); } finally { if (btn?.isConnected) btn.disabled = false; }
});

root.addEventListener('input', (e) => {
  if (e.target.dataset.input === 'price') {
    S.price = e.target.value;
    root.querySelector('.verdict').innerHTML = verdictHtml();
  }
});

root.addEventListener('change', async (e) => {
  if (e.target.matches('[data-from]')) {
    e.target.closest('form').querySelector(`[data-group="${e.target.value}"]`).append(e.target.closest('.plan-item'));
    return e.target.focus();
  }
  if (e.target.dataset.input === 'import') return importFile(e.target.files[0]);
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

navigator.storage?.persist?.();
if ('serviceWorker' in navigator && !vault.isNative()) navigator.serviceWorker.register('sw.js');
render();
