// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { buildRegistry, bashScript, notFoundText, piScript } from './scripts/skills-lib.mjs';

/** Real git commit date (ISO 8601) for a route's source file(s) — graceful undefined if git unavailable.
 * @param {string} url
 */
function gitLastmod(url) {
  const pathname = new URL(url).pathname;
  /** @type {string[]} */
  let sources = [];
  if (pathname === '/') {
    sources = ['src/pages/index.astro', 'src/components/sections'];
  } else if (pathname.startsWith('/blog/') && pathname !== '/blog/') {
    const slug = pathname.replace(/^\/blog\/|\/$/g, '');
    sources = [`src/content/blog/${slug}`];
  } else if (pathname === '/blog/') {
    sources = ['src/pages/blog', 'src/content/blog'];
  } else if (pathname.startsWith('/apps/') && pathname !== '/apps/') {
    sources = ['src/data/apps.js', 'src/pages/apps/[slug].astro'];
  } else if (pathname === '/apps/') {
    sources = ['src/pages/apps.astro', 'src/data/apps.js'];
  } else if (pathname === '/skills/') {
    sources = ['src/pages/skills', 'src/content/blog/recommended-skills'];
  } else {
    const slug = pathname.replace(/^\/|\/$/g, '');
    const astroFile = `src/pages/${slug}.astro`;
    if (fs.existsSync(astroFile)) sources = [astroFile];
  }
  if (!sources.length) return undefined;
  try {
    const iso = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...sources], {
      encoding: 'utf8',
      timeout: 5000,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return iso || undefined;
  } catch {
    return undefined;
  }
}

// skillsStatic — write one static install-script file per skill into dist/s/<slug>
// at build done. Serves `curl -fsSL https://skale.dev/s/<slug> | bash` from plain
// nginx (try_files) since the amd2 migration — no serverless runtime needed.
// Hidden skills stay installable via /s/<slug>, matching the retired Vercel fn.
/** @returns {import('astro').AstroIntegration} */
function skillsStatic() {
  return {
    name: 'skills-static',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const registry = buildRegistry();
        const sDir = path.join(dir.pathname, 's');
        fs.mkdirSync(sDir, { recursive: true });
        for (const [slug, skill] of Object.entries(registry)) {
          fs.writeFileSync(path.join(sDir, slug), bashScript(skill, slug));
        }
        fs.writeFileSync(path.join(sDir, 'available'), notFoundText(registry));
        // /s/pi — generic installer with runtime args (subskill-precise whitelist)
        fs.writeFileSync(path.join(sDir, 'pi'), piScript(registry));
        logger.info(
          `skills-static: wrote ${Object.keys(registry).length} install scripts → dist/s/ (${Object.keys(registry).join(', ')})`
        );
      },
    },
  };
}

// Keystatic admin UI is dev-only: included in `astro dev` so you can write posts
// visually at localhost:4321/keystatic (local storage → writes .md files).
// Excluded from `astro build`, so the production site stays pure static / zero-JS.
const isDev = process.env.NODE_ENV !== 'production';

// https://astro.build/config
export default defineConfig({
  site: 'https://skale.dev',
  integrations: [
    isDev ? react() : null,
    mdx(),
    sitemap({
      filter: (page) => !page.endsWith('/erstgespraech/bestaetigen/'),
      serialize(item) {
        const lastmod = gitLastmod(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    isDev ? keystatic() : null,
    skillsStatic(),
  ].filter(Boolean),
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
});
