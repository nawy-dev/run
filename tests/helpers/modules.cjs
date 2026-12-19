"use strict";
/* يحمّل وحدات src/ بالاسم القصير القديم (nawy-game/state ...) عشان اختبارات المنطق تفضل مقروءة. */
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const ROOT = path.join(__dirname, "..", "..");
const LAYER = {
  engine: ["constants", "state", "util", "spawn", "update", "particles", "clouds"],
  platform: ["sound", "storage"],
  view: ["render", "sprites", "portrait", "resize", "share-card", "glyphs"],
  ui: ["hud", "overlay", "input", "share-modal", "toast", "thought", "icons-init", "announce"],
  app: ["flow", "loop"]
};
const urlOf = {};
for (const [layer, names] of Object.entries(LAYER)) {
  for (const n of names) urlOf["nawy-game/" + n] = pathToFileURL(path.join(ROOT, "src", layer, n + ".js")).href;
}

module.exports = { ROOT, urlOf, load: name => import(urlOf[name]) };
