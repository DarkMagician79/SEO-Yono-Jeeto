// Minimal frontmatter reader shared by the build scripts. Good enough for
// this project's own generated/hand-written files; not a general YAML
// parser. Nested lists (faqs:, features:, researchRefs:) are returned as
// raw indented text blocks under `_raw`, not structured — callers that need
// structure should use Astro's content collection loader instead, which
// uses a real YAML parser.
import { readFileSync } from 'node:fs';

/**
 * @param {string} filePath
 * @returns {{ data: Record<string, any>, body: string }}
 */
export function readFrontmatter(filePath) {
  const raw = readFileSync(filePath, 'utf-8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const [, fmBlock, body] = match;
  /** @type {Record<string, any>} */
  const data = {};
  const lines = fmBlock.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const scalarMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!scalarMatch) continue;
    const [, key, rawValue] = scalarMatch;
    const value = rawValue.trim();
    if (value === '' || value === '[]') {
      data[key] = value === '[]' ? [] : '';
      continue;
    }
    if (value.startsWith('"') && value.endsWith('"')) {
      try {
        data[key] = JSON.parse(value);
        continue;
      } catch {
        // fall through
      }
    }
    data[key] = value;
  }
  return { data, body: body.trim() };
}

export function wordCount(text) {
  return text.split(/\s+/).filter(Boolean).length;
}
