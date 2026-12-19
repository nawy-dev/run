/* إعلان حالة اللعبة لقارئ الشاشة (منطقة aria-live مخفية بصريًا). */
const el = /** @type {HTMLElement} */ (document.getElementById("announcer"));

/** @param {string} text */
export function announce(text) {
  // نفرّغ الأول عشان نفس الرسالة تتقري تاني لو اتكررت
  el.textContent = "";
  setTimeout(() => {
    el.textContent = text;
  }, 50);
}
