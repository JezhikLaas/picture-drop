/**
 * Something an image can be dropped on. Subclasses implement a static
 * `resolve(event)` returning an instance or null.
 */
export class DropTarget {
  /** Element outlined while hovering; null if `rect` is used instead. */
  element = null;

  /** Client rectangle for targets without an element of their own. */
  rect = null;

  /** Document which gets the image, if known. Decides folder and file name. */
  subject = null;

  /** Kinds of files the target takes: "image" and/or "video". */
  accepts = ["image"];

  /** @returns {string|null} The image shown now. */
  get current() {
    return null;
  }

  /** Actor whose portrait is being replaced; triggers the token question. */
  portraitOf = null;

  /** Id of the detached window holding the target, if any. */
  windowId = undefined;

  /** @returns {boolean} Whether this user may change the target. */
  get allowed() {
    return true;
  }

  /**
   * Assign the uploaded image.
   * @param {string} path
   * @returns {Promise<void>}
   */
  async apply(path) {
    throw new Error(`${this.constructor.name} does not implement apply(${path})`);
  }

  /**
   * @param {foundry.abstract.Document} document
   * @returns {boolean} Whether the current user may update the document.
   */
  static canEdit(document) {
    if (document.pack && game.packs.get(document.pack)?.locked) return false;
    return document.isOwner;
  }

  /**
   * @param {Element} element
   * @returns {object|null} The application (V2 or V1) which renders the element.
   */
  static applicationOf(element) {
    const frame = element?.closest(".application, .app");
    if (!frame) return null;
    return foundry.applications.instances.get(frame.id) ?? ui.windows[frame.dataset.appid] ?? null;
  }
}
