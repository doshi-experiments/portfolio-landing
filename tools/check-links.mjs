#!/usr/bin/env node
// Checks the built site in dist/, which is exactly what deploys: every local reference resolves to
// a file, and each archived version under versions/<slug>/ only points inside itself, back home,
// or to the version history. Build first: npm run build && node tools/check-links.mjs
import {existsSync, readFileSync, readdirSync, statSync} from 'node:fs';
import {dirname, join, relative, resolve, sep} from 'node:path';

const root = resolve(dirname(new URL(import.meta.url).pathname), '..', 'dist');
if (!existsSync(join(root, 'index.html'))) {
  console.error('dist/ has no build. Run npm run build first.');
  process.exit(1);
}
const roots = readdirSync(root);
const failures = [];
let files = 0, refs = 0;

// Repository notes inside the archives stay out of the deployment.
const assetsignore = existsSync(join(root, '.assetsignore')) ? readFileSync(join(root, '.assetsignore'), 'utf8').split('\n').map(line => line.trim()) : [];
for (const line of ['versions/**/README.md', 'versions/**/SOURCES.md']) if (!assetsignore.includes(line)) failures.push(`dist/.assetsignore lacks "${line}"`);

function walk(path, out) {
  if (statSync(path).isDirectory()) for (const entry of readdirSync(path)) walk(join(path, entry), out);
  else out.push(path);
  return out;
}

const rel = file => relative(root, file).split(sep).join('/');

function check(file, ref) {
  // %23 is an encoded #: a reference inside an inlined SVG, such as a filter's url(%23f).
  if (!ref || ref.startsWith('#') || ref.startsWith('%23') || ref.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(ref)) return;
  refs++;
  const clean = ref.split('#')[0].split('?')[0];
  const archive = rel(file).match(/^versions\/([^/]+)\//);
  if (archive && clean.startsWith('/') && clean !== '/' && clean !== '/versions/' && !clean.startsWith(`/versions/${archive[1]}/`)) {
    failures.push(`${rel(file)}: "${ref}" escapes its archive`);
  }
  if (clean === '') return;
  let target = clean.startsWith('/') ? join(root, clean) : join(dirname(file), clean);
  if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
  if (!existsSync(target)) failures.push(`${rel(file)}: "${ref}" is missing (${rel(target)})`);
}

const cssRefs = (file, css) => {
  for (const m of css.matchAll(/url\(\s*(["']?)([^"')]+)\1\s*\)/g)) check(file, m[2].trim());
  for (const m of css.matchAll(/@import\s+(?:url\()?["']([^"']+)["']/g)) check(file, m[1]);
};
const jsRefs = (file, js) => {
  for (const m of js.matchAll(/\b(?:from|import\(|fetch\(|path:)\s*["']([^"']+)["']/g)) check(file, m[1]);
};
const htmlRefs = (file, html) => {
  for (const m of html.matchAll(/\b(?:href|src|poster|data-src|data-src-narrow|data-screen)="([^"]*)"/g)) check(file, m[1]);
  for (const m of html.matchAll(/\bsrcset="([^"]*)"/g)) for (const part of m[1].split(',')) check(file, part.trim().split(/\s+/)[0]);
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) cssRefs(file, m[1]);
  for (const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) jsRefs(file, m[1]);
};

for (const name of roots) {
  for (const file of walk(join(root, name), [])) {
    const text = () => readFileSync(file, 'utf8');
    if (file.endsWith('.html')) htmlRefs(file, text());
    else if (file.endsWith('.css')) cssRefs(file, text());
    else if (file.endsWith('.js') && !file.endsWith('.min.js')) jsRefs(file, text());
    else continue;
    files++;
  }
}

console.log(`${files} files scanned, ${refs} references checked`);
if (failures.length) {
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}
