/* رموز اللعبة المرسومة بالمتجهات (نجمة، درع، مغناطيس): نفس الشكل في العالم وفي شريط الـ HUD وبطاقة المشاركة.
 * بديل عن الإيموجي (قرار تصميم D4): الإيموجي بيختلف شكله من جهاز لجهاز، والـ canvas بيرسمه بخط النظام. */

export const GLYPH_COLORS = Object.freeze({
  star: "#fbbf24",
  shield: "#3D7BFF",
  shieldShine: "#ffffff",
  magnet: "#dc2626",
  magnetTip: "#e2e8f0"
});

/** @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} r @param {number} [rot] @param {string} [color] */
export function drawStar(c, x, y, r, rot = 0, color = GLYPH_COLORS.star) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
  c.fillStyle = color;
  c.fill();
  c.restore();
}

/** @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} s نصف الحجم */
export function drawShield(c, x, y, s) {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(0, -s);
  c.lineTo(s * 0.8, -s * 0.62);
  c.lineTo(s * 0.8, s * 0.1);
  c.quadraticCurveTo(s * 0.8, s * 0.62, 0, s);
  c.quadraticCurveTo(-s * 0.8, s * 0.62, -s * 0.8, s * 0.1);
  c.lineTo(-s * 0.8, -s * 0.62);
  c.closePath();
  c.fillStyle = GLYPH_COLORS.shield;
  c.fill();
  c.beginPath();
  c.moveTo(0, -s * 0.55);
  c.lineTo(0, s * 0.62);
  c.lineWidth = s * 0.22;
  c.lineCap = "round";
  c.strokeStyle = GLYPH_COLORS.shieldShine;
  c.globalAlpha = 0.85;
  c.stroke();
  c.restore();
}

/** @param {CanvasRenderingContext2D} c @param {number} x @param {number} y @param {number} s نصف الحجم */
export function drawMagnet(c, x, y, s) {
  c.save();
  c.translate(x, y + s * 0.15);
  c.lineWidth = s * 0.5;
  c.lineCap = "butt";
  c.strokeStyle = GLYPH_COLORS.magnet;
  c.beginPath();
  c.moveTo(-s * 0.55, -s * 0.75);
  c.lineTo(-s * 0.55, 0);
  c.arc(0, 0, s * 0.55, Math.PI, 0, true);
  c.lineTo(s * 0.55, -s * 0.75);
  c.stroke();
  c.strokeStyle = GLYPH_COLORS.magnetTip;
  c.beginPath();
  c.moveTo(-s * 0.55, -s * 0.75);
  c.lineTo(-s * 0.55, -s * 0.45);
  c.moveTo(s * 0.55, -s * 0.75);
  c.lineTo(s * 0.55, -s * 0.45);
  c.stroke();
  c.restore();
}

/**
 * يرسم رمزًا في canvas صغير في الصفحة (شرائح الـ HUD). الحجم الفعلي بيتضاعف حسب devicePixelRatio.
 * @param {HTMLCanvasElement} canvas @param {"star" | "shield" | "magnet"} kind
 */
export function paintGlyph(canvas, kind) {
  const css = 24;
  const dpr = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1));
  canvas.width = css * dpr;
  canvas.height = css * dpr;
  const c = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
  c.scale(dpr, dpr);
  if (kind === "star") drawStar(c, css / 2, css / 2 + 1, 11);
  else if (kind === "shield") drawShield(c, css / 2, css / 2, 10);
  else drawMagnet(c, css / 2, css / 2, 10);
}
