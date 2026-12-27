import { DropTarget } from "./drop-target.mjs";
import { TokenQuestion } from "../token-question.mjs";

/**
 * The clickable image of a document sheet (`data-edit`).
 */
export class PortraitTarget extends DropTarget {
  static #SELECTOR = "img[data-edit], video[data-edit], [data-action='editImage'][data-edit]";

  #document;
  #field;
  #editable;

  constructor(element, document, field, editable) {
    super();
    this.element = element;
    this.#document = document;
    this.#field = field;
    this.#editable = editable;
    this.subject = document;
    if ((document.documentName === "Actor") && (field === "img")) this.portraitOf = document;
  }

  get allowed() {
    return this.#editable && DropTarget.canEdit(this.#document);
  }

  get current() {
    return foundry.utils.getProperty(this.#document._source, this.#field) ?? null;
  }

  async apply(path) {
    await this.#document.update({ [this.#field]: path });
  }

  /**
   * @param {DragEvent} event
   * @returns {PortraitTarget|null}
   */
  static resolve(event) {
    const element = PortraitTarget.#find(event);
    if (!element) return null;
    const app = DropTarget.applicationOf(element);
    const document = app?.document ?? app?.object;
    if (!document?.documentName || (typeof document.update !== "function")) return null;
    const field = element.dataset.edit;
    if (foundry.utils.getProperty(document._source, field) === undefined) return null;
    const target = new PortraitTarget(element, document, field, app.isEditable !== false);
    target.windowId = app.window?.windowId;
    return target;
  }

  /** Sheets often lay an overlay over the portrait, so look below the pointer too. */
  static #find(event) {
    const direct = event.target?.closest?.(PortraitTarget.#SELECTOR);
    if (direct) return direct;
    const frame = event.target?.closest?.(".application, .app");
    if (!frame) return null;
    const stack = frame.ownerDocument.elementsFromPoint?.(event.clientX, event.clientY) ?? [];
    const below = stack.find(el => frame.contains(el) && el.matches(PortraitTarget.#SELECTOR));
    // Only an overlay counts: it has to share the portrait's immediate container.
    return below && below.parentElement?.contains(event.target) ? below : null;
  }

  /** Used instead of `apply` when the token question was answered. */
  async applyWithToken(path, choice) {
    await TokenQuestion.apply(this.#document, path, choice);
  }
}
