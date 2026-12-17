/* تخزين محلي آمن: بيرجّع قيمة افتراضية بدل ما يرمي خطأ (وضع التصفح الخاص أو تخزين ممنوع). */

/** @param {string} key @returns {string | null} */
export function readItem(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** @param {string} key @param {string} value */
export function writeItem(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* التخزين غير متاح: اللعبة تكمل بدون حفظ */
  }
}
