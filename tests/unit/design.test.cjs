"use strict";
// اختبارات نظام التصميم والمعمارية: تباين الألوان، منع الإيموجي، حصر الألوان الخام في التوكنز، وقواعد الطبقات.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..", "..");
const SRC = path.join(ROOT, "src");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const walk = dir =>
  fs.readdirSync(dir).flatMap(n => {
    const p = path.join(dir, n);
    return fs.statSync(p).isDirectory() ? walk(p) : [p];
  });
const rel = p => path.relative(ROOT, p).split(path.sep).join("/");
const files = ext => walk(SRC).filter(f => f.endsWith(ext));

// ---- حلّ التوكنز ----
const tokenFiles = ["nawy-tokens.css", "run-tokens.css"].map(f => read("src/design/tokens/" + f));
const tokenCss = tokenFiles.join("\n");
// الوضع الفاتح هو الأساس: نقطع كل ملف عند أول بلوك للوضع الداكن
const lightCss = tokenFiles
  .map(css => {
    const i = css.search(/\[data-theme=["']dark["']\]|prefers-color-scheme:\s*dark/);
    return i > -1 ? css.slice(0, i) : css;
  })
  .join("\n");
function tokens(css) {
  const out = {};
  for (const m of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].replace(/\/\*.*?\*\//g, "").trim();
  return out;
}
const T = tokens(lightCss);
function resolve(name, seen = 0) {
  let v = T[name];
  assert.ok(v, "token exists: " + name);
  const m = v.match(/^var\((--[\w-]+)\)$/);
  return m && seen < 10 ? resolve(m[1], seen + 1) : v;
}
function lum(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(c => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const color = n => resolve(n);

test("contrast: text pairs meet WCAG AA (4.5:1)", () => {
  const pairs = [
    ["--run-color-on-primary", "--run-color-primary"],
    ["--run-color-text", "--run-color-sky"],
    ["--run-color-brand-text", "--run-color-sky"],
    ["--run-color-reward", "--run-color-sky"],
    ["--run-color-text-muted", "--run-color-paper"],
    ["--run-color-ink", "--run-color-paper"],
    ["--run-color-badge-text", "--run-color-badge-bg"],
    ["--run-color-danger", "--run-color-paper"],
    ["--run-color-success", "--run-color-paper"]
  ];
  for (const [fg, bg] of pairs) {
    const r = ratio(color(fg), color(bg));
    assert.ok(r >= 4.5, `${fg} on ${bg} is ${r.toFixed(2)}:1`);
  }
});

test("design: raw colours live in token files only", () => {
  const raw = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/;
  const offenders = [];
  for (const f of files(".css")) {
    if (f.includes(path.join("design", "tokens"))) continue;
    read(rel(f))
      .split("\n")
      .forEach((l, i) => raw.test(l.replace(/\/\*.*?\*\//g, "")) && offenders.push(`${rel(f)}:${i + 1}`));
  }
  assert.deepEqual(offenders, []);
});

test("design: no emoji anywhere in shipped source (icons are SVG, glyphs are drawn)", () => {
  const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{FE0F}]/u;
  const offenders = [];
  for (const f of walk(SRC)) {
    if (!/\.(js|css|html)$/.test(f)) continue;
    read(rel(f))
      .split("\n")
      .forEach((l, i) => emoji.test(l) && offenders.push(`${rel(f)}:${i + 1}`));
  }
  assert.deepEqual(offenders, []);
});

test("design: icons.js is generated from the vendored SVGs and is fresh", () => {
  execFileSync(process.execPath, [path.join(ROOT, "scripts/build-icons.mjs"), "--check"], { stdio: "pipe" });
});

test("design: shared tokens are unchanged copies of the pinned design-system commit", () => {
  const src = JSON.parse(read("src/design/tokens/SOURCE.json"));
  assert.match(src.commit, /^[0-9a-f]{40}$/);
  const sums = JSON.parse(read("src/design/tokens/CHECKSUMS.json"));
  for (const f of src.files) {
    const h = crypto
      .createHash("sha256")
      .update(fs.readFileSync(path.join(SRC, "design/tokens", f)))
      .digest("hex");
    assert.equal(h, sums[f], f + " was edited; change run-tokens.css instead");
  }
});

test("design: components read only --run-* tokens and the shared --nawy-* ones, and every one exists", () => {
  const defined = new Set(Object.keys(T).concat(Object.keys(tokens(tokenCss))));
  const missing = new Set();
  for (const f of files(".css")) {
    if (f.includes(path.join("design", "tokens"))) continue;
    for (const m of read(rel(f)).matchAll(/var\((--[\w-]+)/g))
      if (!defined.has(m[1])) missing.add(m[1] + " in " + rel(f));
  }
  assert.deepEqual([...missing], []);
});

test("design: logical properties only (RTL-first): no physical left/right padding or margin", () => {
  const bad = /(?:^|[\s;{])(?:margin|padding)-(?:left|right)\s*:/;
  const offenders = [];
  for (const f of files(".css")) {
    read(rel(f))
      .split("\n")
      .forEach((l, i) => bad.test(l) && !l.includes("/* physical */") && offenders.push(`${rel(f)}:${i + 1}`));
  }
  assert.deepEqual(offenders, []);
});

test("architecture: layers only import downwards (engine < platform/view < ui < app)", () => {
  const order = { engine: 0, platform: 1, view: 1, design: 1, ui: 2, app: 3 };
  const allowed = {
    engine: [],
    platform: ["engine"],
    view: ["engine", "platform"],
    design: [],
    ui: ["engine", "platform", "view", "design"],
    app: ["engine", "platform", "view", "design", "ui"]
  };
  const bad = [];
  for (const f of files(".js")) {
    const parts = rel(f).split("/"); // src/<layer>/...
    const layer = parts.length > 2 ? parts[1] : null;
    if (!layer || !(layer in order)) continue;
    for (const m of read(rel(f)).matchAll(/from\s+"(\.[^"]+)"/g)) {
      const target = rel(path.resolve(path.dirname(f), m[1])).split("/");
      const tl = target[1];
      if (target.length <= 2) {
        if (tl !== "config.js") bad.push(`${rel(f)} -> ${m[1]}`);
        continue; // config.js مسموح للكل
      }
      if (tl !== layer && !allowed[layer].includes(tl)) bad.push(`${rel(f)} -> ${m[1]}`);
    }
  }
  assert.deepEqual(bad, []);
});

test("architecture: the engine never touches the DOM or browser storage", () => {
  const banned = /\b(document|window|localStorage|navigator|requestAnimationFrame|AudioContext)\b/;
  const offenders = [];
  for (const f of files(".js").filter(f => f.includes(path.join("src", "engine")))) {
    read(rel(f))
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\/\/.*$/gm, "")
      .split("\n")
      .forEach((l, i) => banned.test(l) && offenders.push(`${rel(f)}:${i + 1}`));
  }
  assert.deepEqual(offenders, []);
});

test("pwa: manifest, icons and CNAME are consistent", () => {
  const m = JSON.parse(read("public/manifest.webmanifest"));
  assert.equal(m.dir, "rtl");
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(ROOT, "public", i.src)), i.src);
  assert.ok(m.icons.some(i => i.purpose === "maskable"));
  assert.equal(read("public/CNAME").trim(), new URL(require("../../src/config.js").GAME_URL || "https://x").host);
});
