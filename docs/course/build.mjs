// Builds the Bangla Redux course PDF. Two editions share style.css:
//   node build.mjs      chapters/*.md     →  ../Redux-Course-Bangla.pdf     (JavaScript)
//   node build.mjs ts   chapters-ts/*.md  →  ../Redux-Course-Bangla-TS.pdf  (TypeScript)
// Two passes: the first render finds which page each heading lands on,
// the second fills those page numbers into the table of contents.
//
// Run:  npm install && npm run build   (needs google-chrome and pdftotext)

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';
import hljs from 'highlight.js';

const ROOT = dirname(fileURLToPath(import.meta.url));
const EDITIONS = {
  js: { dir: 'chapters', html: 'course.html', pdf: 'Redux-Course-Bangla.pdf' },
  ts: { dir: 'chapters-ts', html: 'course-ts.html', pdf: 'Redux-Course-Bangla-TS.pdf' },
};
const edition = EDITIONS[process.argv[2] ?? 'js'];
if (!edition) throw new Error(`Unknown edition "${process.argv[2]}". Use: js | ts`);
const DIST = join(ROOT, 'dist');
const HTML_OUT = join(DIST, edition.html);
const PDF_OUT = resolve(ROOT, '..', edition.pdf);
const CHROME = process.env.CHROME || 'google-chrome';

mkdirSync(DIST, { recursive: true });

const toc = [];
let headingCount = 0;

const marked = new Marked({
  gfm: true,
  renderer: {
    heading({ tokens, depth }) {
      let html = this.parser.parseInline(tokens);
      let cls = '';
      const m = html.match(/\s*\{\.([\w-]+)\}\s*$/);
      if (m) {
        cls = m[1];
        html = html.slice(0, m.index);
      }
      const id = `h${++headingCount}`;
      const plain = html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
      if (depth <= 2 && cls !== 'notoc') toc.push({ id, depth, text: plain, cls });
      const marker = `<span class="pm">zqmark${id}zq</span>`;
      return `<h${depth} id="${id}"${cls ? ` class="${cls}"` : ''}>${marker}${html}</h${depth}>\n`;
    },
    code({ text, lang }) {
      const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
      const highlighted = hljs.highlight(text, { language }).value;
      const label = lang && lang !== 'plaintext' ? `<span class="lang">${lang}</span>` : '';
      return `<pre class="code">${label}<code class="hljs language-${language}">${highlighted}</code></pre>\n`;
    },
  },
});

const files = readdirSync(join(ROOT, edition.dir)).filter((f) => f.endsWith('.md')).sort();
const body = files.map((f) => marked.parse(readFileSync(join(ROOT, edition.dir, f), 'utf8'))).join('\n');
const css = readFileSync(join(ROOT, 'style.css'), 'utf8');

function tocHtml(pages) {
  const rows = toc
    .map((e) => {
      const page = pages?.[e.id] ?? '';
      const cls = e.depth === 1 ? `toc-h1 ${e.cls}` : 'toc-h2';
      return `<li class="${cls}"><a href="#${e.id}"><span class="toc-text">${e.text}</span><span class="toc-dots"></span><span class="toc-page">${page}</span></a></li>`;
    })
    .join('\n');
  return `<nav class="toc"><h1 class="toc-title">সূচিপত্র</h1><ul>${rows}</ul></nav>`;
}

function writeHtml(pages) {
  const html = `<!doctype html>
<html lang="bn"><head><meta charset="utf-8"><title>Redux শিখি বাংলায় — ৭ দিনের কোর্স</title>
<style>${css}</style></head>
<body>${body.replace('<!--TOC-->', tocHtml(pages))}</body></html>`;
  writeFileSync(HTML_OUT, html);
}

function renderPdf() {
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--generate-pdf-document-outline',
    `--print-to-pdf=${PDF_OUT}`,
    `file://${HTML_OUT}`,
  ], { stdio: 'ignore' });
}

function findPages() {
  const text = execFileSync('pdftotext', [PDF_OUT, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const pages = {};
  text.split('\f').forEach((pageText, i) => {
    for (const m of pageText.matchAll(/zqmark(h\d+)zq/g)) {
      if (!pages[m[1]]) pages[m[1]] = i + 1;
    }
  });
  return pages;
}

// Pass 1: render with empty page numbers, then locate headings.
writeHtml(null);
renderPdf();
const pages = findPages();
const missing = toc.filter((e) => !pages[e.id]).map((e) => e.text);
if (missing.length) console.warn('Headings not located:', missing);

// Pass 2: fill page numbers (TOC size is unchanged, so pages do not shift).
writeHtml(pages);
renderPdf();

const total = execFileSync('pdftotext', [PDF_OUT, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\f').length - 1;
console.log(`✓ ${PDF_OUT} (${total} pages, ${toc.length} TOC entries)`);
