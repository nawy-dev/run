/* حلقة اللعب (requestAnimationFrame) وإيقاف تلقائي لما الصفحة تتخفي — وحدة ES. */
import { S } from "../engine/state.js";
import { FRAME_MIN_MS } from "../engine/constants.js";
import { render } from "../view/render.js";
import { update, updateAmbient, updateDeath } from "../engine/update.js";
import { updateClouds } from "../engine/clouds.js";
import { updateParticles } from "../engine/particles.js";
import { updateThoughtPos } from "../ui/thought.js";
import { updateSunPos } from "../view/resize.js";

let lastFrameTime = 0;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function frame(t) {
  requestAnimationFrame(frame);

  if (!lastFrameTime) {
    lastFrameTime = t;
    return;
  }

  const elapsed = t - lastFrameTime;
  if (elapsed < FRAME_MIN_MS) return;

  let dt = elapsed / 1000;
  lastFrameTime = t;
  if (!isFinite(dt) || dt < 0) dt = 0;
  dt = Math.min(dt, 1 / 30);

  if (S.hitStop > 0) {
    S.hitStop -= dt;
    render();
    return;
  }

  S.worldTime += dt;

  if (S.state === "playing") update(dt);
  else if (S.state === "over") updateDeath(dt);

  updateAmbient(dt);
  updateClouds(dt);
  updateParticles(dt);
  updateSunPos();
  updateThoughtPos();

  if (reducedMotion.matches) S.shake = 0;
  S.shake *= Math.exp(-10 * dt);
  if (S.shake < 0.15) S.shake = 0;

  render();
}

/** @param {() => void} pauseGame بتتنادى لما الصفحة تتخفي أو الـ window يفقد التركيز أثناء اللعب */
export function installAutoPause(pauseGame) {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && S.state === "playing") pauseGame();
    if (document.hidden) lastFrameTime = 0;
  });
  window.addEventListener("blur", () => {
    if (S.state === "playing") pauseGame();
    lastFrameTime = 0;
  });
}

/** بيبدأ الحلقة. */
export function startLoop() {
  requestAnimationFrame(frame);
}
