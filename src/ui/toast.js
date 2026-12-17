/* توست الرسائل القصيرة — مكوّن `.run-toast` من نظام التصميم، بنوع (نجاح/خطأ) وأيقونة مش إيموجي. */
import { setIcon } from "../design/icons.js";

/** @typedef {"info" | "success" | "error"} ToastKind */

const toastEl = /** @type {HTMLElement} */ (document.getElementById("toast"));
/** @type {{ text: string, kind: ToastKind }[]} */
const queue = [];
let busy = false;

const KIND_ICON = /** @type {const} */ ({ success: "check_circle", error: "error" });

function next() {
  if (busy || queue.length === 0) return;
  busy = true;
  const { text, kind } = /** @type {{ text: string, kind: ToastKind }} */ (queue.shift());
  toastEl.className = "run-toast" + (kind === "info" ? "" : " run-toast--" + kind);
  toastEl.replaceChildren();
  if (kind !== "info") {
    const holder = document.createElement("span");
    setIcon(holder, KIND_ICON[kind]);
    toastEl.append(holder);
  }
  toastEl.append(document.createTextNode(text));
  toastEl.classList.add("show");
  setTimeout(() => {
    toastEl.classList.remove("show");
    setTimeout(() => {
      busy = false;
      next();
    }, 180);
  }, 1300);
}

/** @param {string} text @param {ToastKind} [kind] */
export function showToast(text, kind = "info") {
  // لو في رسالة ظاهرة وواحدة منتظرة بالفعل، ما نزودش الزحمة
  if (busy && queue.length >= 1) return;
  queue.push({ text, kind });
  next();
}
