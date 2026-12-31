import { LocationDialog } from "../apps/location-dialog.mjs";
import { DOCUMENT_KINDS } from "../constants.mjs";
import { FileRules } from "../file-rules.mjs";
import { Settings } from "../settings.mjs";
import { PathRules } from "./path-rules.mjs";

/**
 * Decides where a dropped file goes and what it is called.
 * Order: dialog, choice remembered this session, folder of the old image, configuration.
 */
export class StoragePlanner {
  /** GM choices kept until reload, per kind. */
  static #remembered = new Map();

  /**
   * @param {import("../targets/drop-target.mjs").DropTarget} target
   * @param {File} file
   * @param {{ask?: boolean}} [options]
   * @returns {Promise<{folders: string[], stem: string, reuse: boolean}|null>} null if cancelled.
   */
  static async plan(target, file, { ask = false } = {}) {
    const { kind, values, name } = StoragePlanner.describeTarget(target);
    const config = Settings.storage[kind];
    const remembered = game.user.isGM ? StoragePlanner.#remembered.get(kind) : null;
    const beside = Settings.besideExisting ? PathRules.ownFolderOf(target.current) : null;
    const stems = { document: name || FileRules.stem(file.name), original: FileRules.stem(file.name) };

    let template = remembered?.folder ?? beside ?? config.folder;
    let naming = remembered?.naming ?? config.naming;
    let stem = stems[naming];

    if (ask && game.user.isGM) {
      const choice = await LocationDialog.ask({
        folder: template, naming, stems, values,
        remember: !!remembered, windowId: target.windowId
      });
      if (!choice) return null;
      template = choice.folder || config.folder;
      naming = choice.naming;
      stem = naming === "custom" ? (choice.custom || stems.original) : stems[naming];
      if (choice.remember) {
        StoragePlanner.#remembered.set(kind, {
          folder: template,
          // A typed name belongs to this one file only.
          naming: naming === "custom" ? config.naming : naming
        });
      } else StoragePlanner.#remembered.delete(kind);
    }

    const folder = PathRules.resolve(template, values) || PathRules.resolve(config.folder, values);
    const fixed = PathRules.resolve(PathRules.fixedPart(config.folder), values);
    const folders = game.user.isGM ? [folder] : PathRules.candidates(folder, fixed);
    return { folders, stem, reuse: Settings.reuseDuplicates };
  }

  /**
   * Like {@link describe}, but targets of other modules name their kind themselves.
   * @param {{subject?: object, storageKind?: string, folders?: string[]}} target
   * @returns {{kind: string, name: string, values: object}}
   */
  static describeTarget(target) {
    const described = StoragePlanner.describe(target.subject ?? null);
    const kind = target.storageKind;
    if (!PathRules.KINDS.includes(kind)) return described;
    return {
      kind,
      name: described.name,
      values: { ...described.values, type: `${kind}s`, folder: target.folders ?? described.values.folder }
    };
  }

  /**
   * @param {foundry.abstract.Document|null} subject
   * @returns {{kind: string, name: string, values: object}}
   */
  static describe(subject) {
    const entry = DOCUMENT_KINDS[subject?.documentName] ?? { kind: "other", type: "other" };
    // Tokens sort like their actor; a scene level like its scene.
    let source = subject;
    if (subject?.documentName === "Token") source = subject.actor;
    if (subject?.documentName === "Level") source = subject.parent;
    const folders = [];
    for (let f = source?.folder; f; f = f.folder) folders.unshift(f.name);
    const subtype = source?.type;
    return {
      kind: entry.kind,
      name: (entry.kind === "tile") ? "" : (subject?.documentName === "Level" ? source?.name : subject?.name) ?? "",
      values: {
        world: game.world.id,
        type: entry.type,
        subtype: subtype === "base" ? "" : subtype,
        folder: folders,
        user: game.user.name
      }
    };
  }
}
