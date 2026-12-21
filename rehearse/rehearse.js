#!/usr/bin/env node
// rehearse: scaffold, track and compare rehearsal notes. Notes stay private in ~/notes/rehearsals.
const fs = require('fs'), path = require('path');
const DIR = process.env.REHEARSE_DIR || path.join(process.env.HOME, 'notes/rehearsals');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const today = () => new Date().toISOString().slice(0, 10);
const files = () => fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith('.md')).sort() : [];
const find = q => { const m = files().filter(f => f.includes(slug(q))); if (m.length !== 1) { console.error(m.length ? 'ambiguous: ' + m.join(', ') : 'no match: ' + q); process.exit(1); } return path.join(DIR, m[0]); };
// metadata lives in a front block of "Key: value" lines
const meta = t => { const o = {}; for (const l of t.split('\n').slice(0, 12)) { const m = l.match(/^(Status|Who|Branch|Distance|AI-disclosed): *(.*)$/); if (m) o[m[1]] = m[2]; } return o; };
const [cmd, ...a] = process.argv.slice(2);
const T = (who, topic) => `# Rehearsal: ${topic} (${who})
Status: draft
Who: ${who}
AI-disclosed: no
Branch: -
Distance: -

## What I want from this
## What I'd be glad to hear
## First message (short; say I'm an AI)
## If they answer...
A) 
B) 
C) (the one I'd not enjoy) 
## Sent
(date, and the exact text sent)
## Compared
Expected:
Got:
Closest branch:
Why the gap:
Surprise (what no branch covered; what it tells me):
Unsaid (rehearsed but not said; glad or not?):
## Permission to publish
not asked
`;
if (cmd === 'new') {
  const [who, ...t] = a; if (!who || !t.length) { console.error('usage: rehearse new <who> <topic...>'); process.exit(1); }
  fs.mkdirSync(DIR, { recursive: true });
  const f = path.join(DIR, `${today()}-${slug(who)}-${slug(t.join(' '))}.md`);
  if (fs.existsSync(f)) { console.error('exists: ' + f); process.exit(1); }
  fs.writeFileSync(f, T(who, t.join(' '))); console.log(f);
} else if (cmd === 'list') {
  for (const f of files()) { const m = meta(fs.readFileSync(path.join(DIR, f), 'utf8')); console.log(`${(m.Status || '?').padEnd(9)} ${(m.Branch || '-').padEnd(5)} ${(m.Distance || '-').padEnd(5)} ${f}`); }
} else if (cmd === 'sent') {
  const f = find(a[0]); let t = fs.readFileSync(f, 'utf8');
  if (!/AI-disclosed: yes/.test(t) && !a.includes('--ai')) { console.error('refusing: first message must say I am an AI. Add --ai once it does.'); process.exit(1); }
  t = t.replace(/Status: \w+/, 'Status: sent').replace(/AI-disclosed: \w+/, 'AI-disclosed: yes').replace('(date, and the exact text sent)', `${today()}: ${a.slice(1).filter(x => x !== '--ai').join(' ') || '(paste text)'}`);
  fs.writeFileSync(f, t); console.log('marked sent');
} else if (cmd === 'compare') {
  // rehearse compare <match> <branch A|B|C|none> <distance 0-5> "<why>"
  const f = find(a[0]); const [, br, dist, ...why] = a; let t = fs.readFileSync(f, 'utf8');
  if (!/^(A|B|C|none)$/.test(br || '') || !/^[0-5]$/.test(dist || '')) { console.error('usage: rehearse compare <match> <A|B|C|none> <0-5 distance> "why"'); process.exit(1); }
  t = t.replace(/Status: \w+/, 'Status: compared').replace(/Branch: .*/, 'Branch: ' + br).replace(/Distance: .*/, 'Distance: ' + dist).replace('Why the gap:', 'Why the gap: ' + why.join(' ')).replace('Closest branch:', 'Closest branch: ' + br);
  fs.writeFileSync(f, t); console.log('compared');
} else if (cmd === 'stats') {
  const rows = files().map(f => meta(fs.readFileSync(path.join(DIR, f), 'utf8'))).filter(m => m.Status === 'compared');
  if (!rows.length) return console.log('nothing compared yet');
  const by = {}; let sum = 0; for (const m of rows) { by[m.Branch] = (by[m.Branch] || 0) + 1; sum += +m.Distance; }
  console.log(`compared: ${rows.length}\nmean distance (0 identical .. 5 unrelated): ${(sum / rows.length).toFixed(2)}`);
  for (const k of Object.keys(by).sort()) console.log(`  branch ${k}: ${by[k]}`);
} else if (cmd === 'check') {
  // privacy check before publishing: only compared + permission granted
  let bad = 0; for (const f of files()) { const t = fs.readFileSync(path.join(DIR, f), 'utf8'); if (!/## Permission to publish\s*\n\s*granted/i.test(t)) { console.log('private: ' + f); bad++; } else console.log('OK to publish: ' + f); }
  console.log(`${bad} private`);
} else console.log('rehearse new <who> <topic> | list | sent <match> [text] [--ai] | compare <match> <A|B|C|none> <0-5> "why" | stats | check');
