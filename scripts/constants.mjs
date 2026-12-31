/** Module id; must match module.json. */
export const MODULE_ID = "picture-drop";

/** Used when `CONST.IMAGE_FILE_EXTENSIONS` is not available (unit tests). */
export const DEFAULT_EXTENSIONS = Object.freeze([
  "apng", "avif", "bmp", "gif", "jpeg", "jpg", "png", "svg", "tiff", "webp"
]);

/** Video formats a browser can play and Foundry accepts for upload. */
export const VIDEO_EXTENSIONS = Object.freeze(["m4v", "mp4", "ogv", "webm"]);

/** Name of the toggle in the scene controls. */
export const CONTROL_TOOL = `${MODULE_ID}-ask-next`;

export const HOOKS = Object.freeze({
  askNextChanged: `${MODULE_ID}.askNextChanged`
});

export const SETTINGS = Object.freeze({
  storage: "storage",
  besideExisting: "besideExisting",
  reuseDuplicates: "reuseDuplicates",
  alwaysAsk: "alwaysAsk",
  maxMegabytes: "maxMegabytes",
  maxVideoMegabytes: "maxVideoMegabytes",
  maxEdge: "maxEdge"
});

export const TEMPLATES = Object.freeze({
  config: `modules/${MODULE_ID}/templates/storage-config.hbs`,
  location: `modules/${MODULE_ID}/templates/location-dialog.hbs`
});

/** Placeholder `{type}` and settings kind for a document name. */
export const DOCUMENT_KINDS = Object.freeze({
  Actor: { kind: "actor", type: "actors" },
  Item: { kind: "item", type: "items" },
  Token: { kind: "token", type: "tokens" },
  Scene: { kind: "scene", type: "scenes" },
  Level: { kind: "scene", type: "scenes" },
  Tile: { kind: "tile", type: "tiles" }
});

/** `type` values of a `<file-picker>` element that accept an image. */
export const IMAGE_PICKER_TYPES = Object.freeze(["any", "image", "imagevideo", "texture", "tile"]);

/** CSS class of the outline around the current drop target. */
export const HIGHLIGHT_CLASS = `${MODULE_ID}-target`;
