// Tells which Arabic translations of the generated pages are older than the English page.
// Each translation (scripts/translations/ar/<name>.md) starts with `<!-- source: <hash> -->`, the hash of the English
// text it was made from. This compares it with the English page now in src/content/docs.
// Usage: npm run check:translations        (exit 1 if one is stale or missing)
//        node scripts/check-translations.mjs --warn   (print only; used before the build)
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = { numbers: 'accuracy/numbers', 'known-issues': 'accuracy/known-issues', changelog: 'project/changelog' };
const en = JSON.parse(await readFile(path.join(root, 'scripts', 'i18n', 'en.json'), 'utf8'));
// Same rule as scripts/sync-mapit.mjs: the release notice and the "(not released yet)" heading are edited by hand.
const comparable = (english) => english
  .replace(/:::caution\[Not released yet\]\n[\s\S]*?\n:::\n+/, '')
  .replace(/^## (Unreleased|0\.1\.5 \(not released yet\))$/m, '## 0.1.5')
  .trim();
const hash = (text) => createHash('sha256').update(comparable(text)).digest('hex').slice(0, 12);

const intros = { numbers: en.accuracy.intro, 'known-issues': en.issues.intro, changelog: en.changelog.intro };
let bad = 0;
for (const [name, slug] of Object.entries(pages)) {
  const page = await readFile(path.join(root, 'src', 'content', 'docs', `${slug}.md`), 'utf8');
  let english = page.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/\n---\n\nGenerated from mapit:[^\n]*\n?$/, '').trim();
  if (intros[name]) english = english.replace(intros[name], '').trim();
  const translated = await readFile(path.join(root, 'scripts', 'translations', 'ar', `${name}.md`), 'utf8').catch(() => null);
  const source = translated?.match(/^<!-- source: ([0-9a-f]{12}) -->/)?.[1];
  if (source === hash(english)) { console.log(`ok     ${name}`); continue; }
  bad += 1;
  console.log(`${translated ? 'STALE ' : 'MISSING'} ${name}: ${translated ? `translated from ${source}, the English text is now ${hash(english)}` : 'no translation'}. Update scripts/translations/ar/${name}.md, then its first line to <!-- source: ${hash(english)} -->`);
}
// CLI page: every command and option description in the Arabic page must contain Arabic text.
const cli = await readFile(path.join(root, 'src', 'content', 'docs', 'ar', 'reference', 'cli.md'), 'utf8');
for (const line of cli.split('\n')) {
  const m = line.match(/^\| `--[^`]+` \| (.+) \|$/);
  if (m && !/[\u0600-\u06FF]/.test(m[1])) { bad += 1; console.log(`ENGLISH cli option description: ${m[1]} (add it to scripts/i18n/ar.json, options)`); }
}
if (bad && !process.argv.includes('--warn')) process.exit(1);
