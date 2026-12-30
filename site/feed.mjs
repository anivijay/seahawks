// Merges ESPN scoreboard data into results.json's shape. Used by the page and by scripts/update.mjs.
const ALIAS = { WSH: 'WAS', LAR: 'LA', JAC: 'JAX' };
const fix = t => ALIAS[t] || t;

export const feedUrl = week =>
  `https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?seasontype=2&week=${week}&dates=2026`;

// Weeks that still have a game to finish.
export const openWeeks = data =>
  [...new Set(Object.values(data.games).filter(g => g.status !== 'final').map(g => g.week))];

// True from 10 minutes before kickoff until the game is marked final (6 hours at most).
export const inWindow = (data, now = Date.now()) =>
  Object.values(data.games).some(g => {
    if (g.status === 'final' || !g.kickoff) return false;
    const t = Date.parse(g.kickoff);
    return now > t - 6e5 && now < t + 216e5;
  });

// Updates data in place and returns true if anything changed.
export function merge(data, feed) {
  let changed = false;
  for (const ev of feed.events || []) {
    const c = ev.competitions?.[0], type = (c?.status || ev.status)?.type;
    const side = s => c?.competitors?.find(x => x.homeAway === s);
    const a = side('away'), h = side('home');
    if (!type || !a || !h) continue;
    const g = data.games[`${fix(a.team.abbreviation)}@${fix(h.team.abbreviation)}`];
    if (!g || ev.week?.number !== g.week || ev.season?.year !== 2026) continue;
    const next = { ...g };
    const as = parseInt(a.score, 10), hs = parseInt(h.score, 10), ok = Number.isInteger(as) && Number.isInteger(hs);
    if (type.state === 'post' && type.completed && ok) {
      Object.assign(next, { status: 'final', away: as, home: hs, detail: '' });
    } else if (g.status === 'final') {
      continue; // never reopen a finished game
    } else if (type.state === 'in' && ok) {
      Object.assign(next, { status: 'live', away: as, home: hs, detail: String(type.shortDetail || '').slice(0, 24) });
    } else if (type.state === 'pre' && c.timeValid !== false && !Number.isNaN(Date.parse(ev.date))) {
      next.kickoff = new Date(ev.date).toISOString().replace('.000Z', 'Z');
    }
    if (JSON.stringify(next) !== JSON.stringify(g)) { Object.assign(g, next); changed = true; }
  }
  return changed;
}
