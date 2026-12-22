// Minimal frontmatter reader shared by the build scripts. Good enough for
// this project's own generated/hand-written files; not a general YAML
// parser. Nested lists (faqs:, features:, researchRefs:) are returned as
// an array of their raw indented lines (non-empty when the list has
// entries) — not structured into objects, but truthy/length checks work
// correctly. Callers that need real structure should use Astro's content
// collection loader instead, which uses a real YAML parser.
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
  // Split on CRLF too: on Windows checkouts (core.autocrlf) a trailing \r
  // otherwise breaks every `key: value` match and empties the sitemap.
  const lines = fmBlock.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const scalarMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!scalarMatch) continue;
    const [, key, rawValue] = scalarMatch;
    const value = rawValue.trim();
    if (value === '' || value === '[]') {
      if (value === '[]') {
        data[key] = [];
        continue;
      }
      // Possibly a multi-line YAML list (e.g. `faqs:` followed by indented
      // `  - question: ...` lines). Collect those raw lines so the field is
      // truthy/non-empty when the list actually has entries.
      const listLines = [];
      let j = i + 1;
      while (j < lines.length && /^\s+\S/.test(lines[j])) {
        listLines.push(lines[j]);
        j++;
      }
      if (listLines.length > 0) {
        data[key] = listLines;
        i = j - 1;
      } else {
        data[key] = '';
      }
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
