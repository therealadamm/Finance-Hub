// Run: node test.mjs   (made-up numbers, never real balances)
import assert from 'node:assert/strict';
import { splitLine, roleTotals, summary, verdict, payday, monthsToFill, nextMilestone, goalSaved, goalLines, parseAmount } from './core.js';
import { turn } from './swipe.js';

const lines = [
  { amount: 2100, split: [['emergency', 2000]], rest: 'buffer' },
  { amount: 1500, split: [['emergency', 1000]], rest: 'guiltfree' },
  { amount: 300, rest: 'guiltfree' },
  { amount: 400, split: [['emergency', 1000]], rest: 'buffer' }, // short line: split takes only what exists
  { amount: 900, rest: 'invest' },
  { amount: 1200, rest: 'locked' },
];
const t = roleTotals(lines);
assert.equal(t.emergency, 3400);
assert.equal(t.buffer, 100);
assert.equal(t.guiltfree, 800);

assert.deepEqual(splitLine(lines[0]), [['emergency', 2000], ['buffer', 100]]);

const s = summary({ lines });
assert.equal(s.free, 900);
assert.equal(s.cash, 4300);
assert.equal(s.netWorth, 4300 + 900 + 1200);

const ctx = { guiltfree: 800, buffer: 100, refill: 400, pace: 1000 };
assert.equal(verdict(500, ctx).tone, 'yes');
assert.equal(verdict(850, ctx).tone, 'warn');
assert.match(verdict(2000, ctx).title, /3 months/);
assert.equal(verdict(9000, ctx).tone, 'no');
assert.equal(verdict(0, ctx).tone, 'none');

const plan = { income: 1100, items: [{ id: 'b', amount: 100, kind: 'bill' }, { id: 'a', amount: 600 }, { id: 'g', amount: 400, kind: 'goal' }] };
const p = payday(plan, { done: { a: true }, amounts: { g: '300' } });
assert.equal(p.left, 100);
assert.equal(p.count, 3);
assert.equal(p.goalDiff, -100);
assert.equal(p.done, 1);

assert.equal(monthsToFill({ target: 10000, monthly: 900 }, 0), 12);
assert.equal(monthsToFill({ target: 100 }, 100), 0);
assert.equal(monthsToFill({ target: 100 }, 0), null);

assert.equal(nextMilestone({ target: 20000 }, 0), 5000);
assert.equal(nextMilestone({ target: 20000 }, 5000), 10000);
assert.equal(nextMilestone({ target: 20000 }, 19999), 20000);

// Planned spending stays in cash and net worth; the home panel shows cash minus planned.
const home = summary({ lines: [...lines, { amount: 70, rest: 'spending' }, { amount: 30, rest: 'setaside' }] });
assert.equal(home.planned, 100);
assert.equal(home.cash - home.planned, s.cash);
assert.equal(home.netWorth, s.netWorth + 100);
assert.equal(s.planned, 0);

// Goal savings live on the balances that feed the goal.
const trip = { id: 'trip', target: 500 };
const fund = { id: 'fund', role: 'emergency', target: 9000 };
const tabung = { id: 'x', amount: 0, rest: 'goal:trip' };
assert.deepEqual(goalLines(trip, [...lines, tabung]), [tabung]); // found even at 0
assert.deepEqual(goalLines(trip, lines), []);
assert.equal(goalLines(fund, lines).length, 3); // splits count
tabung.amount = parseAmount('650');
assert.equal(goalSaved(trip, roleTotals([...lines, tabung])), 650);
assert.equal(monthsToFill(trip, 650), 0); // over target is done
assert.equal(summary({ lines: [...lines, tabung] }).netWorth, s.netWorth + 650);

for (const [text, want] of [['', 0], ['0', 0], ['RM 1,250.50', 1250.5], ['.5', 0.5], ['-50', null], ['abc', null], ['1.2.3', null], ['1.000', null]]) assert.equal(parseAmount(text), want, text);

assert.equal(turn(-120, 0, 390), 1); // a long drag left opens the next tab
assert.equal(turn(120, 0, 390), -1);
assert.equal(turn(-40, -0.6, 390), 1); // a quick flick is enough
assert.equal(turn(-40, 0, 390), 0);
assert.equal(turn(-60, 0.6, 390), 0); // pulled back before letting go

console.log('all good');
