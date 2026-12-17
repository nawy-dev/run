#!/usr/bin/env node
/* بناء بدون مكتبات: بينسخ src و public إلى dist، وبيدمج @import الـ CSS في app.css، وبيحقن قائمة precache وإصدار في sw.js. */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");
const PUBLIC = join(ROOT, "public");

/** @param {string} dir @returns {string[]} */
function walk(dir) {
  return readdirSync(dir).flatMap(name => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** يدمج @import "./x.css" بشكل متكرر. @param {string} file */
export function inlineCss(file) {
  const css = readFileSync(file, "utf8");
  return css.replace(/@import\s+"([^"]+)";?/g, (_, rel) => inlineCss(resolve(dirname(file), rel)));
}

/** @param {{ out?: string }} [opt] */
export function build({ out = join(ROOT, "dist") } = {}) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(SRC, out, { recursive: true, filter: s => !s.endsWith(".svg") || !s.includes("/design/icons/") });
  cpSync(PUBLIC, out, { recursive: true });

  // CSS: ملف واحد، والمسارات (الخطوط) نسبية لجذر الصفحة
  writeFileSync(join(out, "app.css"), inlineCss(join(SRC, "design/index.css")));
  rmSync(join(out, "design/index.css"));
  rmSync(join(out, "design/components"), { recursive: true });
  rmSync(join(out, "design/tokens"), { recursive: true });
  rmSync(join(out, "design/icons"), { recursive: true, force: true });
  const html = readFileSync(join(out, "index.html"), "utf8").replace("./design/index.css", "./app.css");
  writeFileSync(join(out, "index.html"), html);

  // المعرض بيتنشر على /design/ لكنه مش جزء من الـ precache
  // precache + إصدار من محتوى الملفات
  const files = walk(out)
    .map(f => relative(out, f).split("\\").join("/"))
    .filter(f => f !== "sw.js" && f !== "CNAME" && f !== "design/gallery.html")
    .sort();
  const hash = createHash("sha256");
  for (const f of files) hash.update(f).update(readFileSync(join(out, f)));
  const version = hash.digest("hex").slice(0, 10);
  const urls = ["./", ...files.map(f => "./" + f)];
  const sw = readFileSync(join(out, "sw.js"), "utf8")
    .replace("__BUILD_VERSION__", version)
    .replace("__PRECACHE__", JSON.stringify(urls, null, 2));
  writeFileSync(join(out, "sw.js"), sw);
  return { out, version, files: files.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = build();
  console.log(`built ${r.files} files -> dist (version ${r.version})`);
}
