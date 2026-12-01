import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const errors = [];
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const exists = (file) => fs.existsSync(path.join(root, file));

function checkJs(file, source) {
  try { new vm.Script(source, { filename: file }); }
  catch (error) { errors.push(`JavaScript syntax: ${file}: ${error.message}`); }
}

function checkCss(file, source) {
  let depth = 0, quote = "", comment = false, escape = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i], next = source[i + 1];
    if (comment) { if (c === "*" && next === "/") { comment = false; i++; } continue; }
    if (quote) {
      if (escape) { escape = false; continue; }
      if (c === "\\") { escape = true; continue; }
      if (c === quote) quote = "";
      continue;
    }
    if (c === "/" && next === "*") { comment = true; i++; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === "{") depth++;
    if (c === "}" && --depth < 0) { errors.push(`CSS braces: unexpected } in ${file}`); return; }
  }
  if (depth !== 0 || quote || comment) errors.push(`CSS structure: unclosed block/string/comment in ${file}`);
}

function checkLocalReference(owner, reference) {
  if (!reference || reference.startsWith("#") || /^(https?:|data:|mailto:|tel:|javascript:)/i.test(reference) || reference.includes("${")) return;
  const clean = reference.split(/[?#]/, 1)[0];
  if (!clean) return;
  const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(owner), clean));
  if (resolved.startsWith("../") || !exists(resolved)) errors.push(`Missing asset: ${owner} -> ${reference}`);
}

const html = read("index.html");
const bootstrap = read("scripts/bootstrap.js");
checkJs("scripts/bootstrap.js", bootstrap);
let moduleManifest;
try {
  moduleManifest = JSON.parse(read("scripts/frontend-modules.json"));
  const declared = moduleManifest.modules.map((module) => module.path);
  const loaded = [...bootstrap.matchAll(/["'](\.\/assets\/[^"']+\.js)["']/g)].map((match) => match[1].slice(2));
  if (JSON.stringify(declared) !== JSON.stringify(loaded)) {
    errors.push("scripts/frontend-modules.json: module order does not match scripts/bootstrap.js");
  }
  for (const file of [...declared, ...(moduleManifest.legacyNotLoaded || [])]) {
    if (!exists(file)) errors.push("Module manifest references missing file: " + file);
  }
  for (const file of moduleManifest.legacyNotLoaded || []) {
    if (loaded.includes(file)) errors.push("Legacy monolith must not be loaded with feature modules: " + file);
  }
} catch (error) {
  errors.push("scripts/frontend-modules.json is invalid: " + error.message);
}
const shellParts = [
  "pages/shell-top.html",
  "pages/features/personal-growth.html",
  "pages/features/flow-wellbeing.html",
  "pages/features/community-insights.html",
  "pages/shell-bottom.html"
];
for (const file of shellParts) {
  if (!exists(file)) { errors.push("Missing app template: " + file); continue; }
  const template = read(file);
  if (!template.trim()) errors.push("Empty app template: " + file);
  for (const match of template.matchAll(/<(?:script|link|img|source|audio|video)\b[^>]*?(?:src|href)=["']([^"']+)["'][^>]*>/gi)) {
    checkLocalReference("index.html", match[1]);
  }
}
const bootstrapParts = [...bootstrap.matchAll(/["'](\.\/pages\/[^"']+\.html)["']/g)].map(match => match[1].slice(2));
if (bootstrapParts.length !== shellParts.length || shellParts.some(file => !bootstrapParts.includes(file))) {
  errors.push("scripts/bootstrap.js: shell template list does not match the validated feature templates");
}
for (const match of bootstrap.matchAll(/["'](\.\/assets\/[^"']+\.js)["']/g)) {
  checkLocalReference("index.html", match[1]);
}
for (const match of html.matchAll(/<(?:script|link|img|source)\b[^>]*?(?:src|href)=["']([^"']+)["'][^>]*>/gi)) {
  checkLocalReference("index.html", match[1]);
}
for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<[/]script>/gi)) {
  if (match[1].trim()) checkJs("index.html inline script", match[1]);
}

// Validate every JavaScript file the runtime bootstrap actually loads.
const runtimeFeatureScripts = [...bootstrap.matchAll(/["'](\.\/assets\/[^"']+\.js)["']/g)]
  .map(match => match[1].slice(2));
for (const file of new Set(runtimeFeatureScripts)) {
  if (!exists(file)) errors.push("Missing runtime script: " + file);
  else checkJs(file, read(file));
}
// Classic scripts share one global lexical scope in the browser. Compile them together to catch duplicate top-level let/const/class declarations that per-file syntax checks cannot detect.
try { new vm.Script(runtimeFeatureScripts.map(read).join("\n;\n"), { filename: "combined-runtime-classic-scripts.js" }); }
catch (error) { errors.push("Combined runtime script scope: " + error.message); }
const sw = read("sw.js");
checkJs("sw.js", sw);

for (const file of [
  "assets/nexora-app.css",
  "assets/nexora-core.css",
  "assets/nexora-polish.css",
  "assets/nexora-redesign.css",
  "assets/nexora-evergreen.css"
]) {
  const css = read(file);
  checkCss(file, css);
  for (const match of css.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/gi)) {
    checkLocalReference(file, match[1]);
  }
}

try { JSON.parse(read("manifest.json")); }
catch (error) { errors.push(`manifest.json is invalid: ${error.message}`); }

const core = sw.match(/const CORE = \[([\s\S]*?)\];/);
if (!core) errors.push("sw.js: CORE asset list not found");
else {
  for (const match of core[1].matchAll(/["']([^"']+)["']/g)) {
    const asset = match[1].startsWith("./") ? match[1].slice(2) : match[1];
    if (!exists(asset)) errors.push(`Service-worker precache asset missing: ${asset}`);
  }
}


// Validate the actual HTML entry point rather than relying only on a hand-maintained list.
// This catches newly added, removed, renamed, or accidentally duplicated runtime assets.
const runtimeScripts = [];
const runtimeStylesheets = [];
for (const match of html.matchAll(/<script\b[^>]*?src=["']([^"']+)["'][^>]*>/gi)) {
  const reference = match[1];
  checkLocalReference("index.html", reference);
  if (/^(https?:|data:|\/\/)/i.test(reference)) continue;
  const clean = reference.split(/[?#]/, 1)[0];
  if (runtimeScripts.includes(clean)) errors.push(`Duplicate script reference in index.html: ${clean}`);
  else runtimeScripts.push(clean);
  if (exists(clean)) checkJs(clean, read(clean));
}
for (const match of html.matchAll(/<link\b[^>]*?href=["']([^"']+)["'][^>]*>/gi)) {
  const tag = match[0];
  if (!/rel=["']stylesheet["']/i.test(tag)) continue;
  const reference = match[1];
  checkLocalReference("index.html", reference);
  if (/^(https?:|data:|\/\/)/i.test(reference)) continue;
  const clean = reference.split(/[?#]/, 1)[0];
  if (runtimeStylesheets.includes(clean)) errors.push(`Duplicate stylesheet reference in index.html: ${clean}`);
  else runtimeStylesheets.push(clean);
  if (exists(clean)) {
    const css = read(clean);
    checkCss(clean, css);
    for (const asset of css.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/gi)) {
      checkLocalReference(clean, asset[1]);
    }
  }
}
console.log(`Runtime entry-point audit: ${runtimeScripts.length} local scripts and ${runtimeStylesheets.length} local stylesheets discovered; ${shellParts.length} feature templates and bootstrap references checked.`);

if (errors.length) {
  console.error("NEXORA validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exitCode = 1;
} else {
  console.log("NEXORA static validation passed: JavaScript syntax, CSS structure, local assets, PWA precache and manifest.");
}
