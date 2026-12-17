/*
 * لعبة «خذ استراحة» — نقطة التوصيل: بتجمّع وحدات src/* وبتشغّلها بنفس ترتيب البدء القديم.
 * (المنطق كله في الوحدات؛ شوف docs/ARCHITECTURE.md.)
 */
import { S } from "./engine/state.js";
import { sfx, sfxCoin } from "./platform/sound.js";
import { readItem } from "./platform/storage.js";
import { STORAGE } from "./config.js";
import { BASE_SPEED } from "./engine/constants.js";
import { initRenderer } from "./view/render.js";
import { initResize, resize, updateSunPos } from "./view/resize.js";
import { initInput, doJump, isJumpHeld } from "./ui/input.js";
import { initShareModal } from "./ui/share-modal.js";
import { hydrateIcons } from "./ui/icons-init.js";
import { showToast } from "./ui/toast.js";
import { updatePendingThought } from "./ui/thought.js";
import { initUpdate } from "./engine/update.js";
import { hudHooks, setBest } from "./ui/hud.js";
import { drawIdlePortrait } from "./ui/overlay.js";
import { spawnCloud } from "./engine/clouds.js";
import { startGame, pauseGame, resumeGame, gameOver } from "./app/flow.js";
import { installAutoPause, startLoop } from "./app/loop.js";

hydrateIcons();

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById("canvas"));
const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d", { alpha: false }));
initRenderer(ctx);

S.speed = BASE_SPEED;
S.best = Number(readItem(STORAGE.best)) || 0;

initResize(ctx);
initInput({ startGame, pauseGame, resumeGame });
initShareModal({ showToast });
initUpdate({ sfx, sfxCoin, isJumpHeld, doJump, gameOver, tickThought: updatePendingThought, ...hudHooks });
installAutoPause(pauseGame);

setBest(S.best);
drawIdlePortrait();
resize();
updateSunPos();
for (let i = 0; i < 2; i++) spawnCloud();
startLoop();
