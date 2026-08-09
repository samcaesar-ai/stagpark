#!/usr/bin/env node
/**
 * Lightweight static-site validator for Stag Park (zero dependencies).
 * Checks, across every *.html page in the repo root:
 *   1. Internal links + referenced local assets resolve to a file on disk.
 *   2. Every JSON-LD block parses as valid JSON.
 *   3. Each indexable page has exactly one <title>, meta description, canonical and <h1>.
 * Exits non-zero if anything fails. Run: `node scripts/validate.mjs`
 */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://stagpark.co.uk";
const ASSET_EXT = /\.(css|js|mjs|png|jpe?g|svg|webp|avif|ico|webmanifest|xml|txt|json|woff2?)$/i;

const errors = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);

const pages = readdirSync(ROOT).filter((f) => f.endsWith(".html")).sort();
if (pages.length === 0) err("(root)", "no HTML pages found");

// Map a reference to an on-disk path. Returns null for things we don't check
// (external URLs, tel:, mailto:, in-page #anchors).
function toDiskPath(ref) {
  if (!ref) return null;
  if (ref.startsWith(SITE)) ref = ref.slice(SITE.length) || "/"; // our own absolute URLs
  if (!ref.startsWith("/")) return null; // external / anchor / tel / mailto
  const clean = ref.split(/[?#]/)[0];
  if (clean === "/") return join(ROOT, "index.html");
  if (ASSET_EXT.test(clean)) return join(ROOT, clean.replace(/^\//, ""));
  return join(ROOT, clean.replace(/^\//, "") + ".html"); // clean route -> .html on disk
}

let linkCount = 0, assetCount = 0, ldCount = 0;

for (const page of pages) {
  const html = readFileSync(join(ROOT, page), "utf8");
  const indexable = !/<meta\s+name="robots"[^>]*noindex/i.test(html);

  // 1. links & assets
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  const ogImg = html.match(/property="og:image"\s+content="([^"]+)"/);
  if (ogImg) refs.push(ogImg[1]);
  for (const ref of refs) {
    const p = toDiskPath(ref);
    if (p === null) continue;
    ASSET_EXT.test(p) ? assetCount++ : linkCount++;
    if (!existsSync(p)) err(page, `broken reference "${ref}" -> ${p.replace(ROOT + "/", "")}`);
  }

  // 2. JSON-LD blocks
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const [, body] of blocks) {
    ldCount++;
    try { JSON.parse(body); }
    catch (e) { err(page, `invalid JSON-LD: ${e.message}`); }
  }

  // 3. single title / description / canonical / h1 on indexable pages
  if (indexable) {
    const count = (re) => (html.match(re) || []).length;
    const checks = {
      "<title>": count(/<title>/g),
      'meta description': count(/<meta\s+name="description"/gi),
      canonical: count(/rel="canonical"/g),
      "<h1>": count(/<h1[\s>]/g),
    };
    for (const [what, n] of Object.entries(checks)) {
      if (n !== 1) err(page, `expected exactly one ${what}, found ${n}`);
    }
  }
}

console.log(
  `Validated ${pages.length} pages — ${linkCount} internal links, ${assetCount} asset refs, ${ldCount} JSON-LD blocks.`
);
if (errors.length) {
  console.error(`\n✗ ${errors.length} problem(s):`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log("✓ All checks passed.");
