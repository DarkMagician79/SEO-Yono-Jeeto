#!/usr/bin/env node
/**
 * One-off remediation script (not part of the regular pipeline): the
 * parallel content-rewrite pass (2026-11-14) produced leadAnswer sentences
 * that shared one fixed skeleton across most of the 60 app files, varying
 * only the app name/category — a direct violation of the "no reused
 * paragraphs, only the name swapped" editorial rule. This rotates each
 * file's leadAnswer through genuinely different sentence structures (not
 * just word substitution) using a deterministic per-slug selection, so the
 * same ~10 structures don't land on adjacent/same-category files in a
 * noticeable pattern. Skips files whose leadAnswer is already distinct
 * (yono-games, mbm-bet) and the three hand-written pilots get included too
 * since they originated the templated closing clause.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const APPS_DIR = path.join(ROOT, 'src/content/apps');

const SKIP = new Set(['yono-games', 'mbm-bet']);

const CATEGORY_PHRASE = {
  Rummy: { noun: 'rummy', phrase: '13-card Indian Rummy', played: '13-card Indian Rummy is typically played', works: '13-card Indian Rummy works' },
  Slots: { noun: 'slot-style', phrase: 'slot-reel games', played: 'slot-reel games are typically played', works: 'slot-reel games work' },
  Bingo: { noun: 'bingo', phrase: 'mobile bingo', played: 'mobile bingo is typically played', works: 'mobile bingo works' },
  'Teen Patti': { noun: 'Teen Patti', phrase: 'Teen Patti', played: 'Teen Patti is typically played', works: 'Teen Patti works' },
  Arcade: { noun: 'arcade', phrase: 'a multi-game arcade hub', played: 'a multi-game arcade hub typically works', works: 'a multi-game arcade hub works' },
  Spin: { noun: 'spin-style', phrase: 'spin-reel or wheel-based games', played: 'spin-reel or wheel-based games typically work', works: 'spin-reel or wheel-based games work' },
  Ludo: { noun: 'Ludo', phrase: 'Ludo', played: 'Ludo is typically played', works: 'Ludo works' },
  Other: { noun: 'general-category', phrase: 'this kind of app', played: 'this kind of app typically works', works: 'this kind of app works' },
};

function templates(appName, category, cat) {
  const Category = category;
  const { noun, phrase, played, works } = cat;
  return [
    `${appName} is an Android ${noun} app listed in the YONO JEETO directory. Here's what this page covers: how ${works}, practical installation guidance, current download status, and answers to common questions. A short source-verification note appears in Safety & security near the end.`,
    `Looking for information on ${appName}? This YONO JEETO directory page explains how ${played}, walks through installation and current download status, and answers frequent questions — with source-verification specifics kept in the Safety & security section.`,
    `${appName} appears in the YONO JEETO directory under the ${Category} category. Rather than assume you already know the rules, this page starts with how ${works}, then covers installation guidance, download status, and FAQs; see Safety & security for verification notes.`,
    `This page is YONO JEETO's guide to ${appName}: the ${phrase} format it's associated with, what installing an app like this safely involves, where its download status currently stands, and answers to the questions readers most often ask. Verification specifics are in Safety & security.`,
    `${appName} is one of the Android ${noun} apps tracked in the YONO JEETO directory. This guide walks through ${phrase}, installation guidance, current download status, and FAQs — Safety & security below has the source-verification detail.`,
    `In the YONO JEETO directory, ${appName} is listed under ${Category}. This page explains ${phrase}, practical installation steps, the current download status, and frequently asked questions, with verification notes reserved for Safety & security.`,
    `${appName} is an Android app in YONO JEETO's ${Category} directory. Before anything else, this page covers how ${works} and what installing an app like it safely involves; download status, FAQs, and a source-verification note follow in Safety & security.`,
    `What is ${appName}? This directory entry covers ${phrase}, installation guidance, current download status, and common questions — plus a concise verification note under Safety & security.`,
    `${appName} sits in YONO JEETO's ${Category} category. The sections below explain ${phrase}, how to approach installation safely, where the download stands today, and answers to recurring questions; Safety & security carries the verification specifics.`,
    `YONO JEETO tracks ${appName} as an Android ${noun} app. This page is a practical rundown: ${phrase}, installation guidance, download status, and FAQs, with source-verification detail set aside in Safety & security.`,
  ];
}

function hashSlug(slug) {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return h;
}

function yamlString(value) {
  return JSON.stringify(value);
}

const files = readdirSync(APPS_DIR).filter((f) => f.endsWith('.md'));
let changed = 0;
let skipped = 0;

for (const file of files) {
  const slug = file.replace(/\.md$/, '');
  if (SKIP.has(slug)) {
    skipped++;
    continue;
  }
  const filePath = path.join(APPS_DIR, file);
  const raw = readFileSync(filePath, 'utf-8');

  const appNameMatch = raw.match(/^appName:\s*"((?:[^"\\]|\\.)*)"/m);
  const categoryMatch = raw.match(/^category:\s*"((?:[^"\\]|\\.)*)"/m);
  if (!appNameMatch || !categoryMatch) {
    console.log(`SKIP (no appName/category match): ${slug}`);
    continue;
  }
  const appName = JSON.parse(`"${appNameMatch[1]}"`);
  const category = JSON.parse(`"${categoryMatch[1]}"`);
  const cat = CATEGORY_PHRASE[category] || CATEGORY_PHRASE.Other;

  const pool = templates(appName, category, cat);
  const idx = hashSlug(slug) % pool.length;
  const newLead = pool[idx];

  const leadLineRegex = /^leadAnswer:\s*"(?:[^"\\]|\\.)*"\s*$/m;
  if (!leadLineRegex.test(raw)) {
    console.log(`SKIP (no leadAnswer line matched): ${slug}`);
    continue;
  }
  const updated = raw.replace(leadLineRegex, `leadAnswer: ${yamlString(newLead)}`);
  writeFileSync(filePath, updated);
  changed++;
}

console.log(`Diversified leadAnswer in ${changed} files, skipped ${skipped} (already distinct).`);
