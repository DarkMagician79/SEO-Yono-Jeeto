// @ts-check
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { readFrontmatter } from './scripts/lib/frontmatter.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));

/**
 * The sitemap integration has no awareness of per-page noindex status, so we
 * precompute the set of non-published (draft/review) routes directly from
 * the content source files and filter them out here. This keeps "only
 * publish verified pages to the sitemap" enforced at build time, not just
 * by convention.
 */
function nonPublishedRoutes() {
  const routes = new Set();

  const appsDir = path.join(ROOT, 'src/content/apps');
  for (const file of readdirSync(appsDir).filter((f) => f.endsWith('.md'))) {
    const { data } = readFrontmatter(path.join(appsDir, file));
    if (data.status !== 'published' || String(data.noindex) === 'true') {
      routes.add(`/${data.slug || file.replace(/\.md$/, '')}/`);
    }
  }

  const blogDir = path.join(ROOT, 'src/content/blog');
  for (const file of readdirSync(blogDir).filter((f) => f.endsWith('.md'))) {
    const { data } = readFrontmatter(path.join(blogDir, file));
    if (data.status !== 'published') {
      routes.add(`/blog/${file.replace(/\.md$/, '')}/`);
    }
  }

  return routes;
}

const excludedRoutes = nonPublishedRoutes();

// https://astro.build/config
export default defineConfig({
  site: 'https://yonojeetogame.com/',
  trailingSlash: 'always',
  output: 'static',
  // Listings deleted on request; they had search impressions, so send visitors to the directory.
  redirects: {
    '/bet-213/': '/',
    '/ind-bingo/': '/',
    '/yes-spin/': '/',
    '/yn-777/': '/',
    '/rummy77/': '/',
    '/777game/': '/',
  },
  integrations: [
    sitemap({
      filter: (page) => {
        const url = new URL(page);
        return !excludedRoutes.has(url.pathname);
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
