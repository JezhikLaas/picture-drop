import { tokenImageChanges } from "../token-image.mjs";
import { DropTarget } from "./drop-target.mjs";

/**
 * An existing token (token layer active) or tile (tile layer active).
 * Tying this to the active layer keeps a map tile from swallowing every drop.
 */
export class CanvasTarget extends DropTarget {
  #document;

  constructor(placeable) {
    super();
    this.#document = placeable.document;
    this.subject = this.#document;
    this.rect = CanvasTarget.#clientRect(placeable.bounds);
  }

  get allowed() {
    return this.#document.isOwner;
  }

  get current() {
    return this.#document.texture?.src ?? null;
  }

  async apply(path) {
    const isToken = this.#document.documentName === "Token";
    await this.#document.update(isToken ? tokenImageChanges(path) : { "texture.src": path });
  }

  /**
   * @param {DragEvent} event
   * @returns {CanvasTarget|null}
   */
  static resolve(event) {
    if ((event.target?.id !== "board") || !globalThis.canvas?.ready) return null;
    const layer = [canvas.tokens, canvas.tiles].find(l => l?.active);
    if (!layer) return null;
    const point = canvas.canvasCoordinatesFromClient({ x: event.clientX, y: event.clientY });
    const hits = layer.placeables.filter(p => p.visible && p.bounds.contains(point.x, point.y));
    if (!hits.length) return null;
    hits.sort((a, b) => ((a.document.elevation ?? 0) - (b.document.elevation ?? 0))
      || ((a.document.sort ?? 0) - (b.document.sort ?? 0)));
    return new CanvasTarget(hits.at(-1));
  }

  static #clientRect({ x, y, width, height }) {
    const from = canvas.clientCoordinatesFromCanvas({ x, y });
    const to = canvas.clientCoordinatesFromCanvas({ x: x + width, y: y + height });
    return { left: from.x, top: from.y, width: to.x - from.x, height: to.y - from.y };
  }
}
