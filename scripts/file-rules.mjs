/**
 * Pure rules for dropped files. No Foundry globals, so it can be unit tested.
 */
import { DEFAULT_EXTENSIONS, VIDEO_EXTENSIONS } from "./constants.mjs";

export class FileRules {
  static #TRANSLITERATE = { "ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss" };

  /**
   * @param {string} name  File name.
   * @returns {string} Lower-case extension without dot, or "".
   */
  static extension(name) {
    const match = /\.([a-z0-9]+)$/i.exec(name ?? "");
    return match ? match[1].toLowerCase() : "";
  }

  /**
   * @param {{name: string}} file
   * @param {Iterable<string>} [allowed]  Allowed extensions.
   * @returns {boolean} Whether the file may be used as an image.
   */
  static isImage(file, allowed = DEFAULT_EXTENSIONS) {
    return new Set(allowed).has(FileRules.extension(file?.name));
  }

  /** @returns {boolean} Whether the file is a video, judged by its name. */
  static isVideo(file) {
    return VIDEO_EXTENSIONS.includes(FileRules.extension(file?.name));
  }

  /**
   * During `dragover` browsers only reveal the MIME type, sometimes not even that.
   * @param {Iterable<{kind: string, type: string}>} items  `DataTransfer.items`
   * @param {string[]} [accepts]  "image" and/or "video".
   * @returns {boolean} Whether the drag may contain a file of an accepted kind.
   */
  static mayContain(items, accepts = ["image"]) {
    return Array.from(items ?? []).some(i => (i.kind === "file")
      && (!i.type || accepts.some(kind => i.type.startsWith(`${kind}/`))));
  }

  /**
   * @param {string} [text]
   * @returns {string} Lower-case, path safe form of the text; may be empty.
   */
  static slug(text) {
    return String(text ?? "")
      .normalize("NFC")
      .toLowerCase()
      .replace(/[äöüß]/g, c => FileRules.#TRANSLITERATE[c])
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^a-z0-9_-]+/g, "-")
      .slice(0, 60)
      .replace(/^-+|-+$/g, "");
  }

  /**
   * Make a server-safe file name.
   * @param {string} stem       Wanted name without extension.
   * @param {string} extension
   * @param {string} suffix     Keeps different files apart.
   * @returns {string}
   */
  static fileName(stem, extension, suffix) {
    return `${FileRules.slug(stem) || "image"}-${suffix}${extension ? `.${extension}` : ""}`;
  }

  /** @returns {string} File name without extension. */
  static stem(name) {
    return String(name ?? "").replace(/\.[a-z0-9]+$/i, "");
  }
}
