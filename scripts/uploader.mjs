import { FileRules } from "./file-rules.mjs";
import { Logger } from "./logger.mjs";
import { PathRules } from "./storage/path-rules.mjs";

/**
 * Copies a local file into the data folder.
 */
export class Uploader {
  static #SOURCE = "data";

  static get #picker() {
    return foundry.applications.apps.FilePicker.implementation;
  }

  /**
   * GM only: create all folders which can be known in advance, because players
   * may not create folders (Foundry 14.371).
   * @param {Record<string, {folder: string}>} storage
   */
  static async prepare(storage) {
    if (!game.user.isGM) return;
    const users = game.users.map(user => user.name);
    const paths = new Set();
    for (const [kind, { folder }] of Object.entries(storage)) {
      const documentName = { actor: "Actor", token: "Actor", item: "Item" }[kind];
      const subtypes = (game.documentTypes[documentName] ?? []).filter(type => type !== "base");
      // Stop before `{folder}`: sidebar folders are too many and change.
      const template = folder.split("{folder}")[0];
      for (const subtype of subtypes.length ? subtypes : [""]) {
        for (const user of template.includes("{user}") ? users : [""]) {
          const values = { world: game.world.id, type: kind === "other" ? kind : `${kind}s`, subtype, user };
          const path = PathRules.resolve(template, values);
          if (path) paths.add(path);
        }
      }
      const fixed = PathRules.resolve(PathRules.fixedPart(folder), { world: game.world.id });
      if (fixed) paths.add(fixed);
    }
    const done = new Set();
    for (const path of paths) await Uploader.ensure(path, done);
  }

  /** Create a folder and its parents. */
  static async ensure(folder, done = new Set()) {
    if (!game.user.isGM) return;
    for (const path of PathRules.chain(folder).filter(p => !done.has(p))) {
      done.add(path);
      try {
        await Uploader.#picker.createDirectory(Uploader.#SOURCE, path);
      } catch(err) {
        // Usually "already exists". A real problem surfaces at upload time.
        Logger.debug(`createDirectory ${path}:`, err);
      }
    }
  }

  /**
   * @param {File} file
   * @param {{folders: string[], stem: string, reuse: boolean}} plan  Folders, best first.
   * @returns {Promise<string>} Path of the uploaded or reused file.
   */
  static async upload(file, { folders, stem, reuse }) {
    const extension = FileRules.extension(file.name);
    // With the content in the name, equal names always mean equal files.
    const suffix = reuse
      ? PathRules.fingerprint(new Uint8Array(await file.arrayBuffer()))
      : Date.now().toString(36);
    const renamed = new File([file], FileRules.fileName(stem, extension, suffix), { type: file.type });
    let failure;
    for (const folder of folders) {
      await Uploader.ensure(folder);
      if (reuse) {
        const earlier = PathRules.findDuplicate(await Uploader.#list(folder), suffix, extension);
        if (earlier) return earlier;
      }
      try {
        const response = await Uploader.#picker.upload(Uploader.#SOURCE, folder, renamed, {}, { notify: false });
        if (response?.path) return response.path;
      } catch(err) {
        failure = err;
      }
      Logger.warn(`Upload to "${folder}" failed.`);
    }
    throw failure ?? new Error(`Upload of "${file.name}" failed.`);
  }

  /** @returns {Promise<string[]>} Files of a folder; empty without browse permission. */
  static async #list(folder) {
    try {
      return (await Uploader.#picker.browse(Uploader.#SOURCE, folder)).files ?? [];
    } catch(err) {
      Logger.debug(`browse ${folder}:`, err);
      return [];
    }
  }
}
