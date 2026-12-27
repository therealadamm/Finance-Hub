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

// Monthly money going to goals that still need filling.
export function goalPace(data) {
  return data.goals.filter((g) => g.monthly > 0).reduce((s, g) => s + g.monthly, 0);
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

// The "Can I afford this?" answer. refill = guilt-free top-up each payday, pace = monthly goal savings.
export function verdict(price, { guiltfree, buffer, refill, pace }) {
  const fmt = rm;
  if (!(price > 0)) return { tone: 'none', title: 'Type a price', body: 'The answer only uses money that is free to spend.' };
  if (price <= guiltfree) {
    return { tone: 'yes', title: 'Yes, from guilt-free', body: `Guilt-free drops to ${fmt(guiltfree - price)}. Buffer and goals stay untouched.` };
  }
  if (price <= guiltfree + buffer) {
    return { tone: 'warn', title: 'Yes, but it uses your buffer', body: `Takes all of guilt-free and ${fmt(price - guiltfree)} of buffer, leaving ${fmt(guiltfree + buffer - price)} for surprises.` };
  }
  const short = price - guiltfree;
  const months = refill > 0 ? Math.ceil(short / refill) : Infinity;
  if (months <= 12) {
    const weeks = pace > 0 ? Math.max(1, Math.round((short / pace) * 4.345)) : null;
    const alt = weeks ? ` Or take ${fmt(short)} from goal savings, which pushes your goals back about ${weeks} week${weeks === 1 ? '' : 's'}.` : '';
    return { tone: 'warn', title: `Not yet: about ${months} month${months === 1 ? '' : 's'}`, body: `Guilt-free refills ${fmt(refill)} each payday.${alt}` };
  }
  return { tone: 'no', title: 'Not from spending money', body: 'That is over a year of guilt-free. Make it a goal of its own.' };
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
