// What each panel says. Gold sits on the left and blue on the right, like the eyes.
export const projects = [
  { id: 'leave-a-light-on', scene: 'light', hue: 'gold', name: 'Leave a Light On', says: 'notices when you go quiet.',
    detail: 'An AI agent keeps a lit window for someone who lives alone. When the silence stops making sense, it asks if they’re okay, then writes to a friend.' },
  { id: 'agenttrace', scene: 'trace', hue: 'blue', name: 'AgentTrace', says: 'notices what the agent really did.',
    detail: 'A flight recorder for AI agents. Step through every tool call, then replay the run to see what a stricter policy would block.' },
  { id: 'reposition', scene: 'patch', hue: 'gold', name: 'Reposition', says: 'notices the bug, then proves the fix.',
    detail: 'Eight agents audit a repo, patch it, and run its own tests in a sandbox. Only what passes becomes a pull request.' },
  { id: 'schemadoc', scene: 'schema', hue: 'blue', name: 'SchemaDoc AI', says: 'notices when the AI makes things up.',
    detail: 'It writes the documentation for a SQL database, and checks every column against the real one first. Tried on 575,000 rows.' },
  { id: 'aeroguard', scene: 'air', hue: 'gold', name: 'AeroGuard', says: 'notices the air on your way home.',
    detail: 'It finds the route with cleaner air, not just the shortest one. Winner, TechSprint Hackathon 2026.' },
  { id: 'dualcore', scene: 'real', hue: 'blue', name: 'DualCore', says: 'notices a face that was never there.',
    detail: 'It looks at a picture twice, once as pixels and once as frequencies, to catch deepfakes. 96% on its Kaggle validation set.' },
  { id: 'gu-lms-notifier', scene: 'asleep', hue: 'gold', name: 'GU LMS Notifier', says: 'noticed, so 700 students didn’t have to.',
    detail: 'My first real project sent our university’s notices to Telegram for nearly three years. Then the university began emailing them, so I let it sleep.' },
];

export const hello = people => ({
  id: 'say-hi', scene: 'hello', hue: 'blue', iris: people.length < 365 ? 'blue' : 'gold', name: 'Say hi', says: 'and I’ll notice you too.',
  detail: !people.length ? 'Every hello becomes a gold fleck in my blue eye. At 365 it turns gold. Nobody has left one yet, so the first is yours.'
    : people.length < 365 ? `Every hello becomes a gold fleck in my blue eye. ${people.length} so far, most recently ${people.at(-1).who}. At 365 it turns gold.`
    : `My second eye used to be blue. ${people.length} hellos turned it gold, most recently ${people.at(-1).who}.`,
});
