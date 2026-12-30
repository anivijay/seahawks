// Refreshes site/results.json. Run by the GitHub Action; pass --force to check outside game windows.
import { readFileSync, writeFileSync } from 'node:fs';
import { feedUrl, openWeeks, inWindow, merge } from '../site/feed.mjs';

const FILE = new URL('../site/results.json', import.meta.url);
const data = JSON.parse(readFileSync(FILE, 'utf8'));
const weeks = openWeeks(data);
// Outside game windows, check once an hour so new kickoff times still arrive.
const due = process.argv.includes('--force') || inWindow(data) || new Date().getUTCMinutes() < 5;
if (!weeks.length || !due) { console.log('Nothing to check.'); process.exit(0); }

let changed = false;
for (const w of weeks) {
  const r = await fetch(feedUrl(w), { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`Score feed returned ${r.status} for week ${w}`);
  const feed = await r.json();
  if (!feed.events?.length) throw new Error(`Score feed had no games for week ${w}`);
  changed = merge(data, feed) || changed;
}
if (!changed) { console.log('No new scores.'); process.exit(0); }
data.updated = new Date().toISOString().replace(/\.\d+Z/, 'Z');
const rows = Object.entries(data.games).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n');
writeFileSync(FILE, `{"updated": "${data.updated}",\n"games": {\n${rows}\n}}\n`);
console.log('Updated', data.updated);
