/**
 * Pure rules for upload folders and file names. No Foundry globals (unit tested).
 */
import { FileRules } from "../file-rules.mjs";

export class PathRules {
  static KINDS = Object.freeze(["actor", "item", "token", "scene", "tile", "vision", "other"]);

  static NAMINGS = Object.freeze(["document", "original"]);

  static PLACEHOLDERS = Object.freeze(["world", "type", "subtype", "folder", "user"]);

  /** Folders which belong to Foundry or packages, never a place for new uploads. */
  static #FOREIGN = /^(icons|systems|modules|ui|cards|sounds|fonts)\//;

  /** @returns {Record<string, {folder: string, naming: string}>} */
  static defaults() {
    const base = "worlds/{world}/assets/picture-drop";
    const entry = (sub, naming) => ({ folder: `${base}/${sub}`, naming });
    return {
      actor: entry("actors/{subtype}", "document"),
      item: entry("items/{subtype}", "document"),
      token: entry("tokens", "document"),
      scene: entry("scenes", "document"),
      tile: entry("tiles", "original"),
      vision: entry("visions", "original"),
      other: entry("other", "original")
    };
  }

  /** @returns {string[]} Placeholders in the template which do not exist. */
  static unknownPlaceholders(template) {
    return Array.from(String(template).matchAll(/\{([^{}]*)\}/g), m => m[1])
      .filter(name => !PathRules.PLACEHOLDERS.includes(name));
  }

  /**
   * Fill in a folder template. Values are made path safe, literal parts stay as typed.
   * A placeholder without value leaves no empty folder behind. `{folder}` may be nested.
   * @param {string} template
   * @param {{world?: string, type?: string, subtype?: string, folder?: string[], user?: string}} values
   * @returns {string}
   */
  static resolve(template, values) {
    const value = name => {
      if (name === "world") return values.world ?? "";
      if (name === "folder") return (values.folder ?? []).map(part => FileRules.slug(part)).join("/");
      return FileRules.slug(values[name]);
    };
    return String(template)
      .replace(/\{([^{}]*)\}/g, (_match, name) => PathRules.PLACEHOLDERS.includes(name) ? value(name) : "")
      .split(/[\\/]+/)
      .filter(part => part && (part !== ".") && (part !== ".."))
      .join("/");
  }

  /** @returns {string} Leading part of a template which is the same for every drop. */
  static fixedPart(template) {
    const parts = String(template).split("/");
    const stop = parts.findIndex(part => /\{(?!world\})/.test(part));
    return parts.slice(0, stop < 0 ? parts.length : stop).join("/");
  }

  /**
   * Folders to try, best first: players cannot create folders, so fall back to
   * parents which the GM has prepared.
   * @param {string} folder
   * @param {string} fixed  Resolved fixed part of the configured template.
   * @returns {string[]}
   */
  static candidates(folder, fixed) {
    if (!fixed || !(folder === fixed || folder.startsWith(`${fixed}/`))) return [folder];
    return PathRules.chain(folder).filter(path => path.length >= fixed.length).reverse();
  }

  /** @returns {string[]} Every folder level of a path, outermost first. */
  static chain(path) {
    const parts = path.split("/");
    return parts.map((_part, i) => parts.slice(0, i + 1).join("/"));
  }

  /**
   * @param {string|null|undefined} current  Image the target shows now.
   * @returns {string|null} Its folder, if it is one of the user's own.
   */
  static ownFolderOf(current) {
    if (!current || /^[a-z][a-z0-9+.-]*:/i.test(current) || current.includes("*")) return null;
    let path;
    try {
      path = decodeURIComponent(current.split("?")[0]).replace(/^\/+/, "");
    } catch {
      return null;
    }
    if (PathRules.#FOREIGN.test(path) || path.split("/").includes("..")) return null;
    const slash = path.lastIndexOf("/");
    return slash > 0 ? path.slice(0, slash) : null;
  }

  /**
   * 64 bit content fingerprint (two FNV-1a runs). `crypto.subtle` is missing on
   * plain http, which is how Foundry is often hosted in a LAN.
   * @param {Uint8Array} bytes
   * @returns {string} 16 hex digits.
   */
  static fingerprint(bytes) {
    let a = 0x811c9dc5;
    let b = 0x01000193;
    for (let i = 0; i < bytes.length; i++) {
      a = Math.imul(a ^ bytes[i], 0x01000193);
      b = Math.imul(b ^ bytes[i], 0x85ebca6b);
    }
    return [a, b].map(n => (n >>> 0).toString(16).padStart(8, "0")).join("");
  }

  /**
   * @param {string[]} files   Paths in the target folder.
   * @param {string} suffix    Fingerprint of the new file.
   * @param {string} extension
   * @returns {string|null} An earlier upload of the same content.
   */
  static findDuplicate(files, suffix, extension) {
    return files.find(path => path.endsWith(`-${suffix}.${extension}`)) ?? null;
  }
}
