/* إدخال اللعبة (لمس/كيبورد/أزرار) وقفزة ناوي — وحدة ES.
 * بتدوّر على عناصرها بنفسها، وبتاخد من game.js بس دوال سير اللعبة (بدء/إيقاف/استكمال). */
import { S, player, setMood } from "../engine/state.js";
import { burstDust } from "../engine/particles.js";
import { setIcon } from "../design/icons.js";
import { APP_URL } from "../config.js";
import { sfx, isMuted, setMuted } from "../platform/sound.js";
import { JUMP_V, JUMP_BUF, JUMP_SPEED_BOOST } from "../engine/constants.js";

/** @param {string} id @returns {HTMLElement} */
const byId = id => /** @type {HTMLElement} */ (document.getElementById(id));
const canvas = byId("canvas");
const ovBtn = byId("ovBtn");
const muteBtn = byId("muteBtn");
const pauseBtn = byId("pauseBtn");
const exitBtn = byId("exitBtn");
const hintEl = byId("hint");

const shareModalOpen = () => byId("shareModal").classList.contains("open");
let jumpHeld = false;
export const isJumpHeld = () => jumpHeld;

export function doJump() {
  player.vy = JUMP_V - S.speed * JUMP_SPEED_BOOST;
  player.grounded = false;
  player.squash = 1.18;
  player.coyote = 0;
  player.jumpBuf = 0;
  player.jumpStartY = player.y;
  player.reachedMinHeight = false;
  burstDust(player.x + player.size / 2, S.groundY, 4);
  sfx("jump");
  setMood("jump", 0.28);
  hintEl.classList.add("fade-out");
}

/**
 * @param {{ startGame: () => void, pauseGame: () => void, resumeGame: () => void }} flow
 */
export function initInput({ startGame, pauseGame, resumeGame }) {
  function jump() {
    if (S.state !== "playing") return;
    jumpHeld = true;
    if (player.grounded || player.coyote > 0) {
      doJump();
    } else {
      player.jumpBuf = JUMP_BUF;
    }
  }

  function releaseJump() {
    jumpHeld = false;
  }

  function onTap(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (S.state === "playing") {
      jump();
      return;
    }
    if (S.state === "paused") {
      resumeGame();
      return;
    }
    if (S.state === "over" && performance.now() - S.overAt < 500) return;
    startGame();
  }
  canvas.addEventListener("pointerdown", onTap, { passive: false });
  canvas.addEventListener("pointerup", releaseJump);
  canvas.addEventListener("pointercancel", releaseJump);
  canvas.addEventListener("pointerleave", releaseJump);

  ovBtn.addEventListener("pointerdown", e => {
    e.stopPropagation();
  });
  ovBtn.addEventListener("click", e => {
    e.preventDefault();
    e.stopPropagation();
    if (S.ovAction === "resume") {
      resumeGame();
    } else {
      startGame();
    }
  });

  window.addEventListener("keydown", e => {
    if (shareModalOpen()) return; // نافذة المشاركة بتتحكم في الكيبورد بنفسها
    const onButton = e.target instanceof HTMLElement && e.target.closest("button");
    // Enter/Space على زر مركَّز بيفعّل الزر نفسه (مش بداية لعبة) إلا أثناء اللعب
    if (onButton && S.state !== "playing" && (e.code === "Space" || e.code === "Enter")) return;
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "Enter") {
      e.preventDefault();
      if (e.repeat) return;
      if (S.state === "playing") jump();
      else onTap(null);
    }
    if (e.code === "KeyP" || e.code === "Escape") {
      if (S.state === "playing") pauseGame();
      else if (S.state === "paused") resumeGame();
    }
  });
  window.addEventListener("keyup", e => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "Enter") releaseJump();
  });

  const paintMute = () => {
    setIcon(muteBtn, isMuted() ? "volume_off" : "volume_up");
    muteBtn.setAttribute("aria-pressed", String(isMuted()));
  };
  setIcon(exitBtn, "arrow_back", { mirror: true });
  paintMute();
  setIcon(pauseBtn, "pause");

  muteBtn.addEventListener("click", e => {
    e.stopPropagation();
    setMuted(!isMuted());
    paintMute();
    if (!isMuted()) sfx("coin");
  });
  pauseBtn.addEventListener("click", e => {
    e.stopPropagation();
    if (S.state === "playing") pauseGame();
    else if (S.state === "paused") resumeGame();
  });

  function goBack() {
    // رجوع سلس داخل التطبيق — نفس سلوك زر الرجوع العادي في أي صفحة متصفح
    // لو اللعبة اتفتحت من ناوي نرجع لصفحة ناوي، وإلا نروح للتطبيق مباشرة
    const fromNawy = document.referrer.startsWith(APP_URL);
    if (fromNawy && window.history.length > 1) history.back();
    else window.location.href = APP_URL;
  }
  exitBtn.addEventListener("click", e => {
    e.stopPropagation();
    goBack();
  });
}
