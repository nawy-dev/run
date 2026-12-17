/* بيحقن أيقونات نظام التصميم في أي عنصر عليه data-icon (قبل محتواه النصي). */
import { icon } from "../design/icons.js";

export function hydrateIcons(root = document) {
  for (const el of root.querySelectorAll("[data-icon]")) {
    if (el.querySelector(":scope > .run-icon")) continue;
    el.insertAdjacentHTML("afterbegin", icon(/** @type {any} */ (el.getAttribute("data-icon"))));
  }
}
