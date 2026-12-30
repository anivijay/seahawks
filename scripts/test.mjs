import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { merge, inWindow, openWeeks } from '../site/feed.mjs';
const fresh = () => ({ games: {
  'SEA@CAR': { week: 17, kickoff: '2027-01-03T18:00:00Z', status: 'sched', away: null, home: null, detail: '' },
  'SEA@LA': { week: 18, kickoff: null, status: 'sched', away: null, home: null, detail: '' },
  'WAS@JAX': { week: 17, kickoff: '2027-01-02T21:30:00Z', status: 'sched', away: null, home: null, detail: '' } } });
const ev = (a, h, as, hs, type, week = 17, date = '2027-01-03T18:00Z', year = 2026, extra = {}) => ({ events: [{ date, week: { number: week }, season: { year },
  competitions: [{ ...extra, status: { type }, competitors: [{ homeAway: 'home', score: hs, team: { abbreviation: h } }, { homeAway: 'away', score: as, team: { abbreviation: a } }] }] }] });
const PRE = { state: 'pre', completed: false }, LIVE = { state: 'in', completed: false, shortDetail: '5:12 - 3rd' }, POST = { state: 'post', completed: true };
let d = fresh();
assert.equal(merge(d, ev('SEA', 'CAR', '0', '0', PRE)), false);
assert.equal(merge(d, ev('SEA', 'CAR', '14', '10', LIVE)), true);
assert.equal(d.games['SEA@CAR'].status, 'live');
assert.equal(merge(d, ev('SEA', 'CAR', '24', '10', POST)), true);
assert.deepEqual([d.games['SEA@CAR'].status, d.games['SEA@CAR'].away], ['final', 24]);
assert.equal(merge(d, ev('SEA', 'CAR', '3', '0', LIVE)), false, 'finals never reopen');
assert.equal(merge(d, ev('WSH', 'JAX', '20', '20', POST)), true);
assert.equal(d.games['WAS@JAX'].home, 20);
assert.equal(merge(d, ev('SEA', 'LAR', '9', '7', POST, 5)), false, 'an earlier meeting is ignored');
assert.equal(merge(d, ev('SEA', 'LAR', '9', '7', POST, 18, undefined, 2025)), false, 'another season is ignored');
assert.equal(merge(d, ev('SEA', 'LAR', '0', '0', PRE, 18, '2027-01-10T18:00Z', 2026, { timeValid: false })), false, 'unset times are ignored');
assert.equal(merge(d, ev('SEA', 'LAR', '0', '0', PRE, 18, '2027-01-10T21:25Z')), true);
assert.equal(d.games['SEA@LA'].kickoff, '2027-01-10T21:25:00Z');
assert.deepEqual(openWeeks(d), [18]);
assert.equal(inWindow(d, Date.parse('2027-01-10T22:00Z')), true);
assert.equal(inWindow(d, Date.parse('2027-01-09T22:00Z')), false);
const real = JSON.parse(readFileSync(new URL('../site/results.json', import.meta.url)));
assert.equal(Object.keys(real.games).length, 32);
const { seeds, rounds, finals, GM } = await import('../site/engine.mjs');
assert.deepEqual(seeds({}).all.slice(0, 7), ['SF', 'CHI', 'CAR', 'NYG', 'DET', 'MIN', 'SEA'], 'seeds before Week 17');
const pick = o => seeds(Object.fromEntries(GM.map((g, i) => [i, o[i] || g[1]]))).all.indexOf('SEA') + 1;
assert.equal(pick({ 0: 'SEA', 8: 'SEA' }), 5);
assert.ok(pick({}) > 7, 'losing both while the Packers win both misses');
const W = { wc0: 'SEA', wc1: 'CAR', wc2: 'DET', dv0: 'SEA', dv1: 'CAR', ch: 'SEA' };
assert.deepEqual(rounds(['SF', 'CHI', 'CAR', 'NYG', 'DET', 'MIN', 'SEA'], W).slice(3), [['dv0', 'SF', 'SEA'], ['dv1', 'CAR', 'DET'], ['ch', 'CAR', 'SEA']]);
W.wc0 = 'CHI';
rounds(['SF', 'CHI', 'CAR', 'NYG', 'DET', 'MIN', 'SEA'], W);
assert.equal(W.ch, undefined, 'later picks drop when an earlier one changes');
assert.equal(finals({ 'A@B': { status: 'final', away: 3, home: 3 } })['A@B'], 0.5);
console.log('All checks passed.');
