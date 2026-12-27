import { IMAGE_PICKER_TYPES } from "../constants.mjs";
import { DropTarget } from "./drop-target.mjs";

/**
 * A `<file-picker>` form field expecting an image. The dialog saves it as usual.
 */
export class FieldTarget extends DropTarget {
  constructor(element) {
    super();
    this.element = element;
    const app = DropTarget.applicationOf(element);
    this.subject = app?.document ?? null;
    this.windowId = app?.window?.windowId;
  }

  get current() {
    return this.element.value || null;
  }

  async apply(path) {
    if (!this.element.isConnected) throw new Error(`The field was closed; the image is at ${path}`);
    this.element.value = path;
    for (const type of ["input", "change"]) {
      this.element.dispatchEvent(new Event(type, { bubbles: true }));
    }
  }

  /**
   * @param {DragEvent} event
   * @returns {FieldTarget|null}
   */
  static resolve(event) {
    const element = event.target?.closest?.("file-picker");
    if (!element || element.hasAttribute("disabled") || element.hasAttribute("noupload")) return null;
    const type = element.getAttribute("type") || "any";
    return IMAGE_PICKER_TYPES.includes(type) ? new FieldTarget(element) : null;
  }
}
