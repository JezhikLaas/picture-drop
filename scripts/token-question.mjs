import { tokenImageChanges } from "./token-image.mjs";

/**
 * Asks whether a new actor portrait should also become the token image.
 */
export class TokenQuestion {
  /**
   * @param {Actor} actor
   * @returns {boolean} Whether there is a token image to ask about.
   */
  static applies(actor) {
    // A wildcard token picks random images; a single path would break that.
    return actor.isToken || !actor.prototypeToken?.randomImg;
  }

  /**
   * @param {Actor} actor
   * @param {string} [windowId]  Detached window in which to show the dialog.
   * @returns {Promise<"portrait"|"both"|null>} null if the dialog was dismissed.
   */
  static async ask(actor, windowId) {
    const t = key => game.i18n.localize(`PICTURE_DROP.TokenQuestion.${key}`);
    const window = { title: "PICTURE_DROP.TokenQuestion.Title" };
    if (windowId) window.windowId = windowId;
    const content = document.createElement("p");
    content.textContent = game.i18n.format("PICTURE_DROP.TokenQuestion.Content", { name: actor.name });
    return foundry.applications.api.DialogV2.wait({
      window,
      content: content.outerHTML,
      rejectClose: false,
      buttons: [
        { action: "portrait", label: t("Portrait"), icon: "fa-solid fa-image-portrait", default: true },
        { action: "both", label: t("Both"), icon: "fa-solid fa-circle-user" }
      ]
    });
  }

  /**
   * @param {Actor} actor
   * @param {string} path
   * @param {"portrait"|"both"} choice
   * @returns {Promise<void>}
   */
  static async apply(actor, path, choice) {
    const changes = { img: path };
    if (choice === "both") {
      if (actor.isToken) await actor.token.update(tokenImageChanges(path));
      else changes.prototypeToken = tokenImageChanges(path);
    }
    await actor.update(changes);
  }
}
