// Writes the generated pages from a checkout of the mapit package. The pages are committed:
// the hosted build never reads mapit, so it needs no token or variables.
// Usage: npm run sync -- <path to mapit>   (default: ../mapit)
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const mapit = path.resolve(process.argv[2] ?? path.join(root, '..', 'mapit'));

const read = (file) => readFile(path.join(mapit, file), 'utf8').catch(() => {
  console.error(`sync-mapit: cannot read ${file} in ${mapit}. Run: npm run sync -- <path to mapit>`);
  process.exit(1);
});

const json = async (name) => JSON.parse(await read(`docs/reference/${name}.json`));
const [nodes, edges, confidence, cli, schema, accuracy, issues, changelog] = await Promise.all([
  json('node-types'), json('edge-types'), json('confidence'), json('cli'), json('schema'),
  read('docs/accuracy.md'), read('docs/known-issues.md'), read('CHANGELOG.md'),
]);

const code = (value) => `\`${value}\``;
const list = (values) => values.map(code).join(', ');
const cell = (value) => String(value).replaceAll('|', '\\|').replaceAll('<', '&lt;');
const table = (head, rows) =>
  [head, head.map(() => '---'), ...rows].map((row) => `| ${row.join(' | ')} |`).join('\n');
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);

// A markdown file from the package: drop its H1, and links that only work inside the repository.
const body = (markdown) => markdown
  .replace(/^# .*\n+/, '')
  .replace(/\[([^\]]+)\]\((?!https?:|#)[^)]*\)/g, '$1')
  .trim();

// An imported page (accuracy, known issues, changelog) is translated by hand: scripts/translations/<locale>/<name>.md,
// first line `<!-- source: <hash> -->`, the hash of the English text it was translated from (see translationHash).
// If the English text has since changed, the page still shows the translation, with a visible notice, and this script
// and `npm run check:translations` say so. Without a translation file the English text is shown as before.
// The release notice and the heading of an unreleased entry are edited by hand in both languages; they are not part of the text compared.
const comparable = (english) => english
  .replace(/:::caution\[Not released yet\]\n[\s\S]*?\n:::\n+/, '')
  .replace(/^## (Unreleased|0\.1\.5 \(not released yet\))$/m, '## 0.1.5')
  .trim();
const translationHash = (english) => createHash('sha256').update(comparable(english)).digest('hex').slice(0, 12);
const translationFile = (locale, name) => path.join(root, 'scripts', 'translations', locale, `${name}.md`);
const problems = [];

// The accuracy file has one H1 per fixture and the same three H2s under each, which the "On this page" list
// cannot tell apart. Make each fixture an H2 named after it, its tables H3s, and add a summary table that only
// repeats the Total rows of the generated tables.
const fixtureLabels = {
  shop: 'Core app', 'inertia-vue': 'Inertia + Vue', 'inertia-react': 'Inertia + React', 'inertia-svelte': 'Inertia + Svelte',
  'inertia-links': 'Inertia links', 'multi-domain': 'Several domains', 'ui-legacy': 'Legacy Blade and Livewire',
};
const accuracyOutline = (markdown) => {
  const total = (section, heading) => {
    const part = section.split(new RegExp(`^## ${heading}$`, 'm'))[1]?.split(/^## /m)[0] ?? '';
    const row = part.split('\n').find((line) => line.startsWith('| **Total**'));
    const cells = row?.split('|').map((c) => c.trim()).filter(Boolean) ?? [];
    return cells.length >= 3 ? [cells.at(-2), cells.at(-1)] : ['—', '—'];
  };
  const [first, ...rest] = markdown.split(/^# Accuracy on the `([^`]+)` fixture$/m);
  const at = first.search(/^## Edges$/m);
  const sections = [{ id: 'shop', text: first.slice(at) }];
  for (let i = 0; i < rest.length; i += 2) sections.push({ id: rest[i], text: rest[i + 1] });
  const label = (id) => `${fixtureLabels[id] ?? id} — \`${id}\``;
  const summary = [
    '## Summary',
    'Precision and recall of the Total rows below, per fixture.',
    table(['Fixture', 'Edges precision', 'Edges recall', 'Nodes precision', 'Nodes recall'],
      sections.map(({ id, text }) => [label(id), ...total(text, 'Edges'), ...total(text, 'Nodes')])),
  ].join('\n\n');
  const demote = (text) => text.replace(/^## /gm, '### ').trim();
  return [first.slice(0, at).trim(), summary,
    ...sections.map(({ id, text }) => `## ${label(id)}\n\n${demote(text)}`)].join('\n\n');
};

const pages = (t, locale, translations) => {
  const translate = (text) => {
    if (locale !== 'en' && !(text in t.options)) problems.push(`cli: no ${locale} text for "${text}" (scripts/i18n/${locale}.json, options)`);
    return t.options[text] ?? text;
  };
  const imported = (name, markdown) => {
    const english = name === 'numbers' ? accuracyOutline(body(markdown)) : body(markdown);
    if (locale !== 'ar') return english;
    const translated = translations[name];
    if (!translated) {
      problems.push(`${name}: no ${locale} translation (scripts/translations/${locale}/${name}.md); the English text is shown`);
      return `:::note\n${t.english}\n:::\n\n<div dir="ltr" lang="en">\n\n${english}\n\n</div>`;
    }
    const match = translated.match(/^<!-- source: ([0-9a-f]{12}) -->\n/);
    const text = translated.replace(/^<!-- source: [0-9a-f]{12} -->\n/, '').trim();
    if (match?.[1] === translationHash(english)) return text;
    problems.push(`${name}: the English text changed after the ${locale} translation (source ${match?.[1] ?? 'missing'}, now ${translationHash(english)}); the page shows a notice`);
    return `${fill(t.stale, { page: { numbers: 'accuracy/numbers', 'known-issues': 'accuracy/known-issues', changelog: 'project/changelog' }[name] })}\n\n${text}`;
  };

  return [
    {
      slug: 'reference/cli', text: t.cli, files: ['src/Commands/ScanCommand.php'],
      content: cli.map((command) => {
        const options = command.options.map((o) => ({ ...o, flag: `--${o.name}${o.takes_value ? `=${t.cli.value}` : ''}` }));
        return [
          `## ${command.name}`,
          translate(command.description),
          `\`\`\`bash\nphp artisan ${command.name} ${options.map((o) => `[${o.flag}]`).join(' ')}\n\`\`\``,
          table([t.cli.option, t.cli.effect], options.map((o) => [code(o.flag), cell(translate(o.description))])),
        ].join('\n\n');
      }).join('\n\n'),
    },
    {
      slug: 'reference/node-and-edge-types', text: t.types, files: ['src/Graph/NodeType.php', 'src/Graph/EdgeType.php'],
      content: [
        `## ${t.types.nodes}`,
        table([t.types.type, t.types.idPrefix, t.types.classKeyed],
          nodes.map((n) => [code(n.type), code(n.id_prefix), n.class_keyed ? t.types.yes : t.types.no])),
        `## ${t.types.edges}`,
        t.types.edgeNote,
        table([t.types.edge, t.types.from, t.types.to], edges.map((e) => [code(e.type), list(e.from), list(e.to)])),
      ].join('\n\n'),
    },
    {
      slug: 'reference/graph-schema', text: t.schema, files: ['src/Graph/Graph.php', 'src/Graph/Confidence.php'],
      content: [
        fill(t.schema.version, { version: schema.schema_version }),
        `## ${t.schema.ids}`, t.schema.idsBody,
        `## ${t.schema.confidence}`, fill(t.schema.confidenceBody, { values: list(confidence) }),
        `## ${t.schema.tracing}`, t.schema.tracingBody,
        t.schema.typesLink,
      ].join('\n\n'),
    },
    { slug: 'accuracy/numbers', text: t.accuracy, files: ['docs/accuracy.md'], content: `${t.accuracy.intro}\n\n${imported('numbers', accuracy)}` },
    { slug: 'accuracy/known-issues', text: t.issues, files: ['docs/known-issues.md'], content: `${t.issues.intro}\n\n${imported('known-issues', issues)}` },
    { slug: 'project/changelog', text: t.changelog, files: ['CHANGELOG.md'], content: `${t.changelog.intro}\n\n${imported('changelog', changelog)}` },
  ];
};

for (const locale of ['en', 'ar']) {
  const t = JSON.parse(await readFile(path.join(root, 'scripts', 'i18n', `${locale}.json`), 'utf8'));
  const translations = {};
  for (const name of ['numbers', 'known-issues', 'changelog']) {
    translations[name] = await readFile(translationFile(locale, name), 'utf8').catch(() => null);
  }
  for (const page of pages(t, locale, translations)) {
    const file = path.join(root, 'src', 'content', 'docs', ...(locale === 'ar' ? ['ar'] : []), ...`${page.slug}.md`.split('/'));
    const front = `---\ntitle: ${JSON.stringify(page.text.title)}\ndescription: ${JSON.stringify(page.text.description)}\neditUrl: false\n---\n`;
    const source = fill(t.source, { files: list(page.files) });
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, `${front}\n${page.content.trim()}\n\n---\n\n${source}\n`);
  }
}

console.log(`sync-mapit: wrote the generated pages from ${mapit}`);
for (const problem of problems) console.warn(`sync-mapit: TRANSLATION ${problem}`);
if (problems.length) {
  console.error('sync-mapit: the Arabic pages above are missing or older than the English text. The pages were written; update scripts/translations/ar/ and run npm run check:translations.');
  process.exitCode = 1;
}
