#!/usr/bin/env node
/**
 * Builds the site-wide default share image (1200x675 WebP) for the site's
 * "card game rules and app-safety guides" positioning. It composes the existing
 * hero illustration (no slot-machine artwork) onto a brand-colour background.
 * Run: node scripts/generate-og-default.mjs
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const W = 1200;
const H = 675;
const OUT = path.join(ROOT, 'public/images/brand/og-default-rules-1200x675.webp');
const HERO = path.join(ROOT, 'public/images/brand/hero-illustration-1254.webp');

const background = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#10452E"/>
      <stop offset="1" stop-color="#176347"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.78" cy="0.5" r="0.45">
      <stop offset="0" stop-color="#D6AC62" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#D6AC62" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="0" y="${H - 10}" width="${W}" height="10" fill="#D6AC62"/>
  <g font-family="Georgia, 'Times New Roman', serif">
    <text x="72" y="132" font-size="30" font-weight="700" letter-spacing="6" fill="#D6AC62">YONO JEETO</text>
    <text x="72" y="236" font-size="62" font-weight="700" fill="#F7F5EF">Rummy &amp;</text>
    <text x="72" y="320" font-size="62" font-weight="700" fill="#F7F5EF">Teen Patti Rules</text>
  </g>
  <g font-family="'Segoe UI', system-ui, Arial, sans-serif" fill="#F7F5EF">
    <text x="72" y="400" font-size="32" opacity="0.92">Plain-language card game guides</text>
    <text x="72" y="446" font-size="32" opacity="0.92">and Android app-safety checks</text>
    <rect x="72" y="500" width="300" height="56" rx="28" fill="none" stroke="#D6AC62" stroke-width="2"/>
    <text x="222" y="537" font-size="24" text-anchor="middle" fill="#D6AC62">yonojeetogame.com</text>
  </g>
</svg>`);

const heroSize = 500;
const hero = await sharp(HERO).resize(heroSize, heroSize, { fit: 'contain' }).toBuffer();

await sharp(background)
  .composite([{ input: hero, left: W - heroSize - 24, top: Math.round((H - heroSize) / 2) }])
  .webp({ quality: 86 })
  .toFile(OUT);

const meta = await sharp(OUT).metadata();
console.log(`Wrote ${path.relative(ROOT, OUT)} (${meta.width}x${meta.height}, ${meta.size ?? '?'} bytes)`);
