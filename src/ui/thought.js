/* فقاعة أفكار ناوي — وحدة واجهة (DOM)، مكوّن `.run-bubble` من نظام التصميم. */
import { S, player, obstacles } from "../engine/state.js";

/** @param {string} id @returns {HTMLElement} */
const byId = id => /** @type {HTMLElement} */ (document.getElementById(id));
const thoughtEl = byId("thought");
const thoughtText = byId("thoughtText");

export const THOUGHT_DURATION_MS = 1900;
/** @type {any} */
let thoughtTimeout = null;
let thoughtVisible = false;
function showThought(text) {
  thoughtText.textContent = text;
  thoughtVisible = true;
  thoughtEl.classList.add("show");
  clearTimeout(thoughtTimeout);
  thoughtTimeout = setTimeout(() => {
    thoughtVisible = false;
    thoughtEl.classList.remove("show");
  }, THOUGHT_DURATION_MS);
  updateThoughtPos();
}
export function updateThoughtPos() {
  if (!thoughtVisible) return;
  // بيتابع مكان ناوي الفعلي كل فريم (بما فيه وقت القفز) — نفس نظام إحداثيات اللعب
  thoughtEl.style.left = player.x + player.size * 0.55 + "px";
  thoughtEl.style.top = player.y - 6 + "px";
}

/** @type {any} */
let pendingThought = null;
let pendingThoughtWait = 0;
export function queueThought(text) {
  pendingThought = text;
  pendingThoughtWait = 0;
}
function isPathClear() {
  // مفيش عقبة في مسافة كافية قدام ناوي — عشان يقدر يقرا من غير ما يخبط
  const safeGap = S.W * 0.35;
  for (const o of obstacles) {
    if (o.x + o.w > player.x && o.x < player.x + safeGap) return false;
  }
  return true;
}
export function updatePendingThought(dt) {
  if (!pendingThought) return;
  pendingThoughtWait += dt;
  if (!thoughtVisible && (isPathClear() || pendingThoughtWait > 3)) {
    showThought(pendingThought);
    pendingThought = null;
    pendingThoughtWait = 0;
  }
}

/** بيمسح أي فكرة ظاهرة أو منتظرة (عند بدء لعبة جديدة). */
export function resetThoughts() {
  clearTimeout(thoughtTimeout);
  thoughtVisible = false;
  thoughtEl.classList.remove("show");
  pendingThought = null;
  pendingThoughtWait = 0;
}
