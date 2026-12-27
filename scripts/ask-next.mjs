import { HOOKS } from "./constants.mjs";

/**
 * "Ask on the next drop": armed by the GM before dragging, because browsers do
 * not reliably see Shift while a file is dragged in from another program.
 * Kept in memory only.
 */
export class AskNext {
  static #armed = false;

  static get armed() {
    return AskNext.#armed;
  }

  /**
   * @param {boolean} [armed]  New state; toggles when omitted.
   * @param {{notify?: boolean}} [options]
   * @returns {boolean} The new state.
   */
  static set(armed = !AskNext.#armed, { notify = true } = {}) {
    if (!game.user.isGM || (armed === AskNext.#armed)) return AskNext.#armed;
    AskNext.#armed = armed;
    if (notify) {
      ui.notifications.info(`PICTURE_DROP.AskNext.${armed ? "On" : "Off"}`, { localize: true });
    }
    Hooks.callAll(HOOKS.askNextChanged, armed);
    return armed;
  }

  /** @returns {boolean} Whether this drop has to ask; disarms. */
  static consume() {
    const armed = AskNext.#armed;
    if (armed) AskNext.set(false, { notify: false });
    return armed;
  }
}
