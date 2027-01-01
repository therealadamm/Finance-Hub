// Pure money logic. No DOM, no storage, so it can be tested with `node test.mjs`.

export const SPENDABLE = ['guiltfree', 'buffer'];
export const NOT_CASH = ['invest', 'locked'];

// Each line is one balance the user types (an account or a tabung).
// `split` carves fixed amounts out of it for other roles; whatever is left goes to `rest`.
export function splitLine(line) {
  const parts = [];
  let left = Number(line.amount) || 0;
  for (const [role, fixed] of line.split || []) {
    const take = Math.min(fixed, Math.max(left, 0));
    parts.push([role, take]);
    left -= take;
  }
  parts.push([line.rest, left]);
  return parts;
}

export function roleTotals(lines) {
  const t = {};
  for (const line of lines) for (const [role, n] of splitLine(line)) t[role] = (t[role] || 0) + n;
  return t;
}

export function summary(data) {
  const t = roleTotals(data.lines);
  const sum = (pred) => Object.entries(t).filter(([r]) => pred(r)).reduce((s, [, n]) => s + n, 0);
  const cash = sum((r) => !NOT_CASH.includes(r));
  const invested = t.invest || 0;
  const locked = t.locked || 0;
  return {
    t, cash, invested, locked,
    planned: (t.spending || 0) + (t.setaside || 0), // tabung like sports/skincare count as planned spending
    netWorth: cash + invested + locked,
    free: (t.guiltfree || 0) + (t.buffer || 0),
    guiltfree: t.guiltfree || 0,
    buffer: t.buffer || 0,
  };
}

export function goalSaved(goal, totals) {
  return totals[goalRole(goal)] || 0;
}

export const goalRole = (goal) => goal.role || 'goal:' + goal.id;

// Every balance that feeds a goal, including ones at 0.
export function goalLines(goal, lines) {
  return lines.filter((l) => splitLine(l).some(([role]) => role === goalRole(goal)));
}

// A typed amount as a number. Blank is 0; anything that isn't a plain amount is null.
export function parseAmount(text) {
  const s = String(text).replace(/^\s*RM/i, '').replace(/[,\s]/g, '');
  if (s === '') return 0;
  return /^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(s) ? Number(s) : null;
}

export function monthsToFill(goal, saved) {
  const left = goal.target - saved;
  if (left <= 0) return 0;
  if (!(goal.monthly > 0)) return null;
  return Math.ceil(left / goal.monthly);
}

// Next quarter mark of the target (25%, 50%, 75%, 100%).
export function nextMilestone(goal, saved) {
  const step = goal.target / 4;
  return Math.min(goal.target, (Math.floor(saved / step) + 1) * step);
}

export function addMonths(date, months) {
  const d = new Date(date.getFullYear(), date.getMonth() + months, 1);
  return d.toLocaleString('en-MY', { month: 'short', year: 'numeric' });
}

export function payday(plan, check) {
  const amount = (it) => (check.amounts[it.id] ?? it.amount);
  const total = plan.items.reduce((s, it) => s + (Number(amount(it)) || 0), 0);
  const goalUsual = plan.items.filter((it) => it.kind === 'goal').reduce((s, it) => s + it.amount, 0);
  const goalNow = plan.items.filter((it) => it.kind === 'goal').reduce((s, it) => s + (Number(amount(it)) || 0), 0);
  const done = plan.items.filter((it) => check.done[it.id]).length;
  return { amount, total, left: plan.income - total, goalDiff: goalNow - goalUsual, goalUsual, done, count: plan.items.length };
}

export function rm(n) {
  return 'RM ' + Math.round(n).toLocaleString('en-MY');
}

// ---------- Car ----------

const PETROL = 1.99; // RM a litre, RON95 under BUDI95, January 2027
export const LIMIT = 0.6; // bills plus the car; the other 40% is savings and guilt-free

// Looked up in January 2027. RM a year, petrol in litres per 100 km of mixed driving. Estimates, editable in the app.
export const CARS = [
  { name: 'Proton S70 1.5 Prime', price: 62800, shape: 'sedan', use: 7.5, ins: 1800, tax: 90, service: 960, wear: 900 },
  { name: 'Proton S70 1.5 Lite', price: 59800, shape: 'sedan', use: 7.5, ins: 1700, tax: 90, service: 960, wear: 800 },
  { name: 'Proton Saga 1.5 Premium', price: 49990, shape: 'sedan', use: 6.2, ins: 1500, tax: 90, service: 620, wear: 700 },
  { name: 'Perodua Bezza 1.3 AV', price: 49980, shape: 'sedan', use: 6.2, ins: 1550, tax: 70, service: 630, wear: 700 },
  { name: 'Perodua Myvi 1.5 AV', price: 60326, shape: 'hatch', use: 6.5, ins: 1750, tax: 90, service: 670, wear: 750 },
];
// Any other car: the price gives the insurance and the size gives the rest.
const SIZES = {
  small: { shape: 'hatch', use: 6.3, tax: 80, service: 650, wear: 700 },
  sedan: { shape: 'sedan', use: 7.5, tax: 90, service: 950, wear: 900 },
  suv: { shape: 'suv', use: 8.3, tax: 90, service: 1100, wear: 1200 },
};
export const guessCar = (name, price, size) => ({ ...SIZES[size], name, price, ins: Math.round((price * 0.029) / 50) * 50 });

// A payday line counts as a bill unless it is clearly savings or fun. A tick in the Car tab (`bill`) always wins.
const KEPT = /\b(sav|simpan|asb|asnb|wahed|tabung|invest|labur|emergency|kecemasan|buffer|guilt|goal|kwsp|epf|stash|versa)/i;
export const isBill = (it) => it.bill ?? !(it.kind === 'goal' || it.kind === 'guiltfree' || KEPT.test(it.name));
export const billsTotal = (items) => items.reduce((s, it) => s + (isBill(it) ? it.amount : 0), 0);

// Monthly instalment. A flat rate charges interest on the whole loan every year; an effective one only on what is still owed.
export function instalment(loan, { rate, flat }, years) {
  const m = years * 12, i = rate / 1200;
  if (loan <= 0) return 0;
  if (flat) return (loan * (1 + (rate / 100) * years)) / m;
  return i ? (loan * i) / (1 - (1 + i) ** -m) : loan / m;
}

// drive = { km, toll, rate, flat }. Everything is RM a month.
export function carCost(car, drive, income, bills) {
  const loan = Math.max(0, car.price - car.dep);
  const parts = {
    loan: instalment(loan, drive, car.years), petrol: (drive.km * car.use * PETROL) / 100,
    insurance: (car.ins + car.tax) / 12, service: car.service / 12, wear: car.wear / 12, toll: drive.toll,
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  const budget = income * LIMIT - bills;
  const room = budget - (total - parts.loan); // what the budget leaves for an instalment
  const borrow = room > 0 ? room / instalment(1, drive, car.years) : 0;
  return {
    parts, total, budget, left: income - bills - total, fits: total <= budget,
    needDown: room > 0 ? Math.ceil((car.price - borrow) / 100) * 100 : null, // null: no down payment is enough
    needPay: Math.ceil((bills + total) / LIMIT / 50) * 50,
  };
}

// ---------- Wants ----------

export const suggestWait = (price) => (price < 100 ? 3 : price < 500 ? 14 : 30);
export const daysLeft = (w, now = Date.now()) => (w.st === 'cool' ? Math.max(0, Math.ceil((w.from + w.wait * 864e5 - now) / 864e5)) : 0);

// Wait first, then need, then use, then money. refill = guilt-free top-up each payday.
export function wantAnswer(w, { guiltfree, refill }, now) {
  if (daysLeft(w, now)) return { is: 'wait' };
  if (w.have == null || w.use == null) return { is: 'ask' };
  if (!w.use) return { is: 'no' };
  if (w.have) return { is: 'later' };
  if (!w.price) return { is: 'price' };
  if (w.price <= guiltfree) return { is: 'yes', stays: guiltfree - w.price };
  return { is: 'save', months: refill > 0 ? Math.ceil((w.price - guiltfree) / refill) : null };
}

// First match wins, so "headphone" comes before "phone" and "light bar" before "monitor".
const WORDS = [
  ['lightbar', 'light ?bar|screenbar'], ['phones', 'head(phone|set)|cans'], ['buds', 'earbud|earphone|buds|airpod|iem'], ['charger', 'charg|cable|power ?bank|adapt|plug|kabel'],
  ['lamp', 'lamp|lampu|light'], ['band', 'fitbit|band|watch fit|tracker'], ['watch', 'watch|jam'], ['pad', 'controller|gamepad|joystick'], ['handheld', 'steam deck|switch|rog ally|handheld|console|playstation|ps5|xbox'],
  ['mic', 'mic|wave neo'], ['keys', 'keyboard|keycap|mouse'], ['bench', 'bench'], ['dumbbell', 'dumbbell|weight|gym|plate|kettlebell|barbell'], ['shoes', 'shoe|sneaker|kasut|boot|sandal|slipper|selipar'], ['racquet', 'racquet|racket|raket|badminton|tennis'],
  ['ball', '(foot|basket|volley)?ball|futsal|bola'], ['amp', 'amp|pedal'], ['guitar', 'guitar|gitar|ukulele|capo|strings'],
  ['tablet', 'tablet|ipad'], ['laptop', 'laptop|macbook|notebook|chromebook'], ['monitor', 'monitor|display'], ['tv', 'tv|television|projector'], ['reader', 'kindle|kobo|e-?reader|boox'],
  ['phone', 'phone|pixel|iphone|galaxy|telefon'], ['camera', 'camera|kamera|lens|gopro|fujifilm|insta360'], ['speaker', 'speaker|nest|echo|homepod|soundbar'], ['router', 'router|wifi|modem|mesh'],
  ['sunglasses', 'sunglass|glasses|spectacle|cermin mata|spek'], ['perfume', 'perfume|cologne|minyak wangi|fragrance|edp|edt'], ['bottle', 'serum|sunscreen|moistur|cleanser|toner|skincare|cream|shampoo|bottle|tumbler|botol'],
  ['helmet', 'helmet|helm'], ['cap', 'cap|hat|topi|beanie|songkok'], ['jacket', 'jacket|hoodie|sweater|coat|jaket|blazer'], ['trousers', 'trouser|pants|jeans|seluar|shorts|chino'], ['shirt', 'shirt|tee|baju|jersey|polo|kurta'],
  ['ring', 'ring|necklace|bracelet|cincin|rantai|earring'], ['wallet', 'wallet|dompet|card ?holder'], ['suitcase', 'suitcase|luggage|bagasi'], ['bag', 'bag|backpack|beg|pouch|tote'],
  ['ticket', 'ticket|trip|flight|holiday|concert|tiket|hotel|staycation|cuti'], ['bicycle', 'bicycle|bike|basikal'], ['car', 'car|kereta|dashcam'], ['bed', 'bed|mattress|tilam|katil|pillow|bantal'], ['sofa', 'sofa|couch'],
  ['chair', 'chair|kerusi|stool'], ['table', 'table|desk|meja|shelf|rack'], ['plant', 'plant|pokok|flower|bunga'], ['mug', 'mug|cup|coffee|kettle|tea|kopi|blender'], ['fan', 'fan|kipas|air ?cond|purifier'],
  ['drill', 'drill|tool|screwdriver'], ['book', 'book|buku|novel|manga'], ['disc', 'game|disc|vinyl|album|ssd|hard ?disk|lego'], ['gift', 'gift|present|hadiah'],
].map(([id, words]) => [id, new RegExp(`\\b(${words})`, 'i')]);
export const pictureFor = (name) => WORDS.find(([, re]) => re.test(name))?.[0] || 'parcel';
