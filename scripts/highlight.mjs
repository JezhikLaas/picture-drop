import { HIGHLIGHT_CLASS } from "./constants.mjs";

/**
 * Outlines the current drop target.
 */
export class Highlight {
  #element = null;
  #box = null;

  /** @param {import("./targets/drop-target.mjs").DropTarget|null} target */
  show(target) {
    if (target?.element && (target.element === this.#element)) return;
    this.clear();
    if (target?.element) {
      this.#element = target.element;
      this.#element.classList.add(HIGHLIGHT_CLASS);
    } else if (target?.rect) {
      this.#box = document.createElement("div");
      this.#box.className = `${HIGHLIGHT_CLASS} ${HIGHLIGHT_CLASS}-box`;
      for (const [key, value] of Object.entries(target.rect)) this.#box.style[key] = `${value}px`;
      document.body.append(this.#box);
    }
  }

  clear() {
    this.#element?.classList.remove(HIGHLIGHT_CLASS);
    this.#box?.remove();
    this.#element = this.#box = null;
  }
}
