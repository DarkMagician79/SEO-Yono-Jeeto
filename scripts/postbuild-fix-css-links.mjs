#!/usr/bin/env node
/**
 * Workaround for a build bug (Astro 7.4.1 + @tailwindcss/vite 4.3.5 on this
 * project): `astro build` correctly compiles every page's CSS into
 * dist/_astro/*.css, but does not inject the resulting <link rel="stylesheet">
 * (or an inlined <style>) into any page's <head> — confirmed on the
 * pre-existing committed code too, not something introduced by later edits.
 * Every page in `dist/` ends up unstyled. Root cause not isolated (no
 * network access in this environment to try alternate Tailwind pipelines or
 * Astro versions); this script is a deterministic, auditable fix: find every
 * compiled stylesheet and link all of them into every built page's <head>.
 * The site is small enough that shipping all compiled CSS on every page has
 * no meaningful cost (tens of KB total). Revisit if the upstream bug is
 * fixed in a future Astro/@tailwindcss/vite upgrade — this step becomes a
 * harmless no-op once real <link>/<style> injection works again (it skips
 * any stylesheet href already present in a page).
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DIST = path.join(ROOT, 'dist');
const ASTRO_ASSETS = path.join(DIST, '_astro');

function findCssFiles() {
  if (!statSync(ASTRO_ASSETS, { throwIfNoEntry: false })) return [];
  return readdirSync(ASTRO_ASSETS)
    .filter((f) => f.endsWith('.css'))
    .map((f) => `/_astro/${f}`);
}

function findHtmlFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...findHtmlFiles(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const cssHrefs = findCssFiles();
if (cssHrefs.length === 0) {
  console.log('postbuild-fix-css-links: no compiled CSS found in dist/_astro — nothing to do.');
  process.exit(0);
}

const htmlFiles = findHtmlFiles(DIST);
let patched = 0;

for (const file of htmlFiles) {
  let html = readFileSync(file, 'utf-8');
  const missing = cssHrefs.filter((href) => !html.includes(href));
  if (missing.length === 0) continue;

  const links = missing.map((href) => `<link rel="stylesheet" href="${href}">`).join('');
  html = html.replace('</head>', `${links}</head>`);
  writeFileSync(file, html);
  patched++;
}

console.log(`postbuild-fix-css-links: linked ${cssHrefs.length} stylesheet(s) into ${patched}/${htmlFiles.length} page(s).`);
