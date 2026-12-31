// Turns "hi" issues into gold flecks.
//   node eye/notice.mjs          add everyone who is waiting to eye/noticed.json
//   node eye/notice.mjs reply    answer and close their issues, once the new eyes are pushed
// It reads every open "hi", not only the newest, so nobody is lost when several people arrive at once.
import { readFileSync, writeFileSync } from 'node:fs';

const OWNER = 'Aafi04', REPO = `${OWNER}/${OWNER}`;
const FILE = new URL('./noticed.json', import.meta.url);

async function api(path, method = 'GET', body) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/${path}`, {
    method, body: body && JSON.stringify(body),
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'living-eyes', accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status}`);
  return res.json();
}

const isHello = i => !i.pull_request && i.user?.type === 'User' && /^(hi|hey|hello)\b[\s!.]*$/i.test(i.title.trim());
export const waiting = issues => issues.filter(isHello).sort((a, b) => a.number - b.number);

// Only the login is ever used, and GitHub limits those to letters, digits and hyphens.
export function add(people, issues) {
  const known = new Set(people.map(p => p.who.toLowerCase())), out = [...people];
  for (const i of waiting(issues)) {
    const who = i.user.login;
    if (!/^[a-z\d][a-z\d-]{0,38}$/i.test(who) || known.has(who.toLowerCase()) || who === OWNER) continue;
    known.add(who.toLowerCase());
    out.push({ who, on: i.created_at.slice(0, 10) });
  }
  return out;
}

export function answer(people, issue) {
  const who = issue.user.login, n = people.findIndex(p => p.who.toLowerCase() === who.toLowerCase()) + 1;
  if (who === OWNER) return 'Those are your own eyes.';
  return n ? `Noticed, @${who}. You're gold fleck number ${n}, in the blue eye for good. It can take a few minutes to show up on [the profile](https://github.com/${OWNER}).` : null;
}

if (process.argv[1]?.endsWith('notice.mjs')) {
  if (!process.env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is not set');
  const people = JSON.parse(readFileSync(FILE, 'utf8'));
  const issues = await api('issues?state=open&per_page=100');
  if (process.argv[2] === 'reply') {
    for (const i of waiting(issues)) {
      const body = answer(people, i);
      if (!body) continue; // arrived after the eyes were drawn; the next run has them
      await api(`issues/${i.number}/comments`, 'POST', { body });
      await api(`issues/${i.number}`, 'PATCH', { state: 'closed', state_reason: 'completed' });
    }
  } else {
    const next = add(people, issues);
    if (next.length > people.length) writeFileSync(FILE, JSON.stringify(next, null, 1) + '\n');
    console.log(`${next.length - people.length} new, ${next.length} in all`);
  }
}
