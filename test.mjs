// Run: node test.mjs   (made-up numbers, never real balances)
import assert from 'node:assert/strict';
import { splitLine, roleTotals, summary, payday, monthsToFill, nextMilestone, goalSaved, goalLines, parseAmount,
  isBill, billsTotal, instalment, carCost, guessCar, CARS, daysLeft, wantAnswer, suggestWait, pictureFor } from './core.js';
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

// Car: bills come from the payday lines, and a tick always wins over the guess.
const pays = [{ name: 'Rent', amount: 500 }, { name: 'ASB', amount: 300 }, { name: 'Trip', amount: 200, kind: 'goal' }, { name: 'Fun', amount: 100, kind: 'guiltfree' }];
assert.deepEqual(pays.map(isBill), [true, false, false, false]);
assert.equal(billsTotal([...pays, { name: 'ASB loan', amount: 50, bill: true }, { name: 'Gym', amount: 90, bill: false }]), 550);

const near = (a, b, by = 1) => assert.ok(Math.abs(a - b) <= by, `${a} is not near ${b}`);
const flat = { rate: 2.9, flat: true, km: 1000, toll: 100 };
near(instalment(42800, flat, 5), 816.77, 0.01); // (42,800 + 2.9% x 5 years) / 60
near(instalment(42800, { rate: 5.5, flat: false }, 5), 817.53, 0.01); // the same loan, quoted the other way
assert.equal(instalment(0, flat, 5), 0);
assert.equal(instalment(1200, { rate: 0, flat: false }, 1), 100);

const saga = { ...CARS[2], dep: 10000, years: 5 };
const over = carCost(saga, flat, 3000, 1000);
assert.equal(over.budget, 800); // 60% of 3,000, minus bills
assert.equal(over.fits, false);
near(over.left, 3000 - 1000 - over.total);
assert.ok(carCost({ ...saga, dep: over.needDown }, flat, 3000, 1000).fits); // the advice it gives really works
assert.ok(!carCost({ ...saga, dep: over.needDown - 200 }, flat, 3000, 1000).fits);
assert.ok(carCost(saga, flat, over.needPay, 1000).fits);
assert.equal(carCost(saga, flat, 2000, 1100).needDown, null); // running costs alone are too much
assert.equal(guessCar('X', 100000, 'suv').ins, 2900);

// Wants: wait, then need, then use, then money.
const day = 864e5, want = { st: 'cool', from: 0, wait: 3, price: 500, have: null, use: null }, purse = { guiltfree: 200, refill: 150 };
assert.equal(daysLeft(want, day), 2);
assert.equal(wantAnswer(want, purse, day).is, 'wait');
assert.equal(wantAnswer(want, purse, 3 * day).is, 'ask');
Object.assign(want, { st: 'later', have: 0, use: 1 });
assert.deepEqual(wantAnswer(want, purse), { is: 'save', months: 2 });
assert.deepEqual(wantAnswer(want, { guiltfree: 600, refill: 0 }), { is: 'yes', stays: 100 });
assert.equal(wantAnswer(want, { guiltfree: 0, refill: 0 }).months, null);
assert.equal(wantAnswer({ ...want, have: 1 }, purse).is, 'later');
assert.equal(wantAnswer({ ...want, use: 0 }, purse).is, 'no');
assert.equal(wantAnswer({ ...want, price: 0 }, purse).is, 'price');
assert.deepEqual([80, 100, 500].map(suggestWait), [3, 14, 30]);
for (const [name, pic] of [['Monitor Light Bar', 'lightbar'], ['CMF Headphone Pro', 'phones'], ['Pixel 9a', 'phone'], ['Table lamp', 'lamp'], ['iPad', 'tablet'], ['Kasut futsal', 'shoes'], ['Capo', 'guitar'], ['Gym bench', 'bench'], ['Wireless charger', 'charger'], ['Something odd', 'parcel']]) assert.equal(pictureFor(name), pic, name);

console.log('all good');
