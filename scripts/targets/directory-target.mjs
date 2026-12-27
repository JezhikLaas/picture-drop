import { Logger } from "../logger.mjs";
import { TokenQuestion } from "../token-question.mjs";
import { DropTarget } from "./drop-target.mjs";

/**
 * An actor, item or scene entry in the sidebar (or its popped out directory).
 */
export class DirectoryTarget extends DropTarget {
  #document;

  constructor(element, document) {
    super();
    this.element = element;
    this.#document = document;
    this.subject = document;
    if (document.documentName === "Actor") this.portraitOf = document;
  }

  get allowed() {
    return DropTarget.canEdit(this.#document);
  }

  get current() {
    const document = this.#document;
    if (document.documentName !== "Scene") return document.img ?? null;
    return DirectoryTarget.#level(document)?.background?.src ?? null;
  }

  static #level(scene) {
    return scene.initialLevel ?? scene.levels.contents[0];
  }

  async apply(path) {
    if (this.#document.documentName === "Scene") return this.#applyScene(path);
    await this.#document.update({ img: path });
  }

  async applyWithToken(path, choice) {
    await TokenQuestion.apply(this.#document, path, choice);
  }

  /** Since v14 the background lives on a scene level. */
  async #applyScene(path) {
    const scene = this.#document;
    const level = DirectoryTarget.#level(scene);
    if (!level) throw new Error(`Scene "${scene.name}" has no level.`);
    await level.update({ "background.src": path });
    try {
      const { thumb } = await scene.createThumbnail();
      await scene.update({ thumb });
    } catch(err) {
      Logger.warn("Background set, but the thumbnail could not be updated.", err);
    }
  }

  /**
   * @param {DragEvent} event
   * @returns {DirectoryTarget|null}
   */
  static resolve(event) {
    const element = event.target?.closest?.("[data-entry-id]");
    if (!element) return null;
    const app = [ui.actors, ui.items, ui.scenes]
      .flatMap(tab => [tab, tab?.popout])
      .find(tab => tab?.element?.contains(element));
    const document = app?.collection?.get(element.dataset.entryId);
    if (!document) return null;
    const target = new DirectoryTarget(element, document);
    target.windowId = app.window?.windowId;
    return target;
  }
}
