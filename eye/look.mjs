// Reads GitHub and writes what the eyes are drawn from to eye/seen.json.
//   GITHUB_TOKEN=... node eye/look.mjs
// If GitHub can't be reached, the last good copy is kept.
import { readFileSync, writeFileSync } from 'node:fs';

const WHO = 'Aafi04';
const FILE = new URL('./seen.json', import.meta.url);
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error('GITHUB_TOKEN is not set');

const headers = { authorization: `Bearer ${token}`, 'user-agent': 'living-eyes', accept: 'application/vnd.github+json' };

async function ask(path, body) {
  const res = await fetch(`https://api.github.com/${path}`, body ? { method: 'POST', headers, body: JSON.stringify(body) } : { headers });
  if (res.status === 409) return []; // an empty repository
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

// The gold eye: one number for each of the last 365 days.
const { data, errors } = await ask('graphql', {
  query: `query($who: String!) { user(login: $who) { contributionsCollection { contributionCalendar {
    weeks { contributionDays { date contributionCount } } } } } }`,
  variables: { who: WHO },
});
if (errors) throw new Error(errors[0].message);
const days = data.user.contributionsCollection.contributionCalendar.weeks
  .flatMap(w => w.contributionDays)
  .sort((a, b) => a.date.localeCompare(b.date))
  .slice(-365)
  .map(d => [d.date, d.contributionCount]);

// The blue eye: the minute of the day (in India) of every public commit.
const repos = (await ask(`users/${WHO}/repos?per_page=100&type=owner`)).filter(r => !r.fork && !r.private && r.name !== WHO);
const perRepo = await Promise.all(repos.map(async r => {
  const found = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await ask(`repos/${WHO}/${r.name}/commits?author=${WHO}&per_page=100&page=${page}`);
    found.push(...batch.map(c => c.commit.author.date));
    if (batch.length < 100) break;
  }
  return found;
}));
const minutes = perRepo.flat().map(iso => {
  const d = new Date(iso);
  return (d.getUTCHours() * 60 + d.getUTCMinutes() + 330) % 1440;
}).sort((a, b) => a - b);

const seen = { days, minutes };
let before = '';
try { before = readFileSync(FILE, 'utf8'); } catch {}
const after = JSON.stringify(seen);
if (after !== before) writeFileSync(FILE, after);
console.log(`${days.length} days, ${days.filter(d => d[1]).length} active, ${minutes.length} public commits`);
