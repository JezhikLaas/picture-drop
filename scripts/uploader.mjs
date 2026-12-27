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
   * Create the fixed part of all configured folders, so players rarely need to.
   * @param {Record<string, {folder: string}>} storage
   */
  static async prepare(storage) {
    if (!game.user.isGM) return;
    for (const { folder } of Object.values(storage)) {
      // Everything before the first segment with a per-drop placeholder.
      const parts = folder.split("/");
      const stop = parts.findIndex(part => /\{(?!world\})/.test(part));
      const fixed = parts.slice(0, stop < 0 ? parts.length : stop).join("/");
      const path = PathRules.resolve(fixed, { world: game.world.id });
      if (path) await Uploader.ensure(path);
    }
  }

  /** Create a folder and its parents. */
  static async ensure(folder) {
    for (const path of PathRules.chain(folder)) {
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
   * @param {{folder: string, stem: string, reuse: boolean}} plan
   * @returns {Promise<string>} Path of the uploaded or reused file.
   */
  static async upload(file, { folder, stem, reuse }) {
    const extension = FileRules.extension(file.name);
    let suffix = Date.now().toString(36);
    await Uploader.ensure(folder);
    if (reuse) {
      // With the content in the name, equal names always mean equal files.
      suffix = PathRules.fingerprint(new Uint8Array(await file.arrayBuffer()));
      const earlier = PathRules.findDuplicate(await Uploader.#list(folder), suffix, extension);
      if (earlier) return earlier;
    }
    const renamed = new File([file], FileRules.fileName(stem, extension, suffix), { type: file.type });
    const response = await Uploader.#picker.upload(Uploader.#SOURCE, folder, renamed, {}, { notify: false });
    if (!response?.path) throw new Error(`Upload of "${file.name}" to "${folder}" failed.`);
    return response.path;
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
