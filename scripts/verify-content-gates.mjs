import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, 'src', 'content', 'docs');
const DIST_DIR = path.join(ROOT, 'dist');
const TODO_MARKER = 'TODO(verify)';
const BASE_PATH = (process.env.BASE_PATH ?? '/').replace(/\/+$/, '');

const TIER1_ALLOWED_DOMAINS = [
  'cisco.com',
  'rfc-editor.org',
  'itu.int',
  'ieee.org',
  'ieee802.org',
  'iana.org',
];

const failures = [];
const todoOccurrences = [];

function walkFiles(dir, extensionFilter) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, extensionFilter));
    } else if (extensionFilter(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

function isAllowedTier1Url(urlStr) {
  if (urlStr === TODO_MARKER) return true;
  try {
    const host = new URL(urlStr).hostname.toLowerCase();
    return TIER1_ALLOWED_DOMAINS.some(
      (domain) => host === domain || host.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}

// 1. Frontmatter, Tier 1 Whitelist & Citation Verification Gate
const docFiles = walkFiles(DOCS_DIR, (name) => name.endsWith('.mdx') || name.endsWith('.md'));

for (const filePath of docFiles) {
  const relPath = path.relative(ROOT, filePath);
  const raw = fs.readFileSync(filePath, 'utf-8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);

  if (!match) {
    failures.push(`[Frontmatter] Missing YAML frontmatter in ${relPath}`);
    continue;
  }

  const fm = parseYaml(match[1]) ?? {};

  if (!fm.status) failures.push(`[Frontmatter] Missing "status" in ${relPath}`);
  if (!Array.isArray(fm.examVersions) || fm.examVersions.length === 0) {
    failures.push(`[Frontmatter] Missing "examVersions" in ${relPath}`);
  }
  if (!fm.lastVerified) failures.push(`[Frontmatter] Missing "lastVerified" in ${relPath}`);
  if (!Array.isArray(fm.sources) || fm.sources.length === 0) {
    failures.push(`[Frontmatter] Missing "sources" in ${relPath}`);
  } else {
    for (const source of fm.sources) {
      if (source?.tier === 1 && !isAllowedTier1Url(String(source?.url ?? ''))) {
        failures.push(
          `[Whitelist] Non-Tier-1 domain "${source?.url}" marked as tier 1 in ${relPath}`
        );
      }
    }

    if (fm.status === 'verified') {
      const hasTier1 = fm.sources.some((s) => s && s.tier === 1);
      if (!hasTier1) {
        failures.push(`[Citation] Verified page ${relPath} has no Tier 1 source.`);
      }
      for (const source of fm.sources) {
        const sec = String(source?.section ?? '');
        const url = String(source?.url ?? '');
        if (sec.includes(TODO_MARKER) || url.includes(TODO_MARKER)) {
          failures.push(
            `[Citation] Verified page ${relPath} contains ${TODO_MARKER} in source "${source?.id}".`
          );
        }
      }
    }
  }

  if (raw.includes(TODO_MARKER)) {
    todoOccurrences.push(relPath);
  }
}

// Track TODO(verify) in src/data
const dataFiles = walkFiles(
  path.join(ROOT, 'src', 'data'),
  (name) => name.endsWith('.yaml') || name.endsWith('.json')
);
for (const filePath of dataFiles) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  if (raw.includes(TODO_MARKER)) {
    todoOccurrences.push(path.relative(ROOT, filePath));
  }
}

// 2. Built HTML Accessibility, RTL & Internal Link Checks (supports BASE_PATH)
const htmlFiles = walkFiles(DIST_DIR, (name) => name.endsWith('.html'));
if (htmlFiles.length === 0) {
  failures.push('[Build] dist/ contains no HTML files. Run "npm run build" first.');
}

const hrefRegex = /href="(\/[^"#?]*)(?:#[^"]*)?"/g;

for (const htmlPath of htmlFiles) {
  const relHtml = path.relative(ROOT, htmlPath);
  const html = fs.readFileSync(htmlPath, 'utf-8');

  if (!html.includes('lang="ar"') || !html.includes('dir="rtl"')) {
    failures.push(`[RTL] ${relHtml} is missing lang="ar" or dir="rtl".`);
  }
  if (!html.includes('name="color-scheme" content="light dark"')) {
    failures.push(`[Theme] ${relHtml} is missing color-scheme meta tag.`);
  }
  if (!html.includes('<main')) {
    failures.push(`[A11y] ${relHtml} is missing <main> landmark.`);
  }
  if (/<starlight-lang-select\b/.test(html)) {
    failures.push(`[Locale] ${relHtml} rendered a language switcher element.`);
  }

  let match;
  while ((match = hrefRegex.exec(html)) !== null) {
    let targetPath = match[1];
    if (BASE_PATH && targetPath.startsWith(BASE_PATH)) {
      targetPath = targetPath.slice(BASE_PATH.length) || '/';
    }

    if (
      targetPath.startsWith('/_astro/') ||
      targetPath.startsWith('/pagefind/') ||
      targetPath === '/favicon.svg'
    ) {
      continue;
    }

    const normalized = targetPath.replace(/^\/+|\/+$/g, '');
    const candidateIndex =
      normalized === ''
        ? path.join(DIST_DIR, 'index.html')
        : path.join(DIST_DIR, normalized, 'index.html');
    const candidateDirect = path.join(DIST_DIR, normalized);

    if (!fs.existsSync(candidateIndex) && !fs.existsSync(candidateDirect)) {
      failures.push(`[Links] Broken internal link "${match[1]}" found in ${relHtml}`);
    }
  }
}

console.log(`Checked ${docFiles.length} doc pages and ${htmlFiles.length} built HTML files (BASE_PATH="${BASE_PATH || '/'}").`);
console.log(`Files containing ${TODO_MARKER} (${todoOccurrences.length}):`);
for (const item of todoOccurrences) {
  console.log(`  - ${item}`);
}

if (failures.length > 0) {
  console.error('\nQuality gate failures:');
  for (const err of failures) {
    console.error(`  ✗ ${err}`);
  }
  process.exit(1);
}

console.log('\n✓ All content, Tier-1 whitelist, citation, RTL, accessibility, and internal link gates passed.');
