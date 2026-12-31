import { StorageConfig } from "./apps/storage-config.mjs";
import { MODULE_ID, SETTINGS } from "./constants.mjs";
import { StorageDefinition } from "./storage/storage-definition.mjs";
import { Uploader } from "./uploader.mjs";

/**
 * Registration and typed access of all settings.
 */
export class Settings {
  static register() {
    const world = { scope: "world", config: true, type: Boolean };
    game.settings.register(MODULE_ID, SETTINGS.storage, {
      scope: "world", config: false, type: StorageDefinition, default: {},
      onChange: () => Uploader.prepare(Settings.storage)
    });
    game.settings.registerMenu(MODULE_ID, SETTINGS.storage, {
      name: "PICTURE_DROP.Config.Title",
      label: "PICTURE_DROP.Config.Open",
      hint: "PICTURE_DROP.Config.Hint",
      icon: "fa-solid fa-folder-tree",
      type: StorageConfig,
      restricted: true
    });
    for (const [key, data] of Object.entries({
      [SETTINGS.besideExisting]: { ...world, default: false },
      [SETTINGS.reuseDuplicates]: { ...world, default: true },
      [SETTINGS.alwaysAsk]: { scope: "client", config: true, type: Boolean, default: false },
      [SETTINGS.maxMegabytes]: { ...world, type: Number, default: 50 },
      [SETTINGS.maxVideoMegabytes]: { ...world, type: Number, default: 200 },
      [SETTINGS.maxEdge]: { ...world, type: Number, default: 16384 }
    })) {
      game.settings.register(MODULE_ID, key, {
        name: `PICTURE_DROP.Settings.${key}.Name`,
        hint: `PICTURE_DROP.Settings.${key}.Hint`,
        ...data
      });
    }
  }

  /** @returns {Record<string, {folder: string, naming: string}>} */
  static get storage() {
    return game.settings.get(MODULE_ID, SETTINGS.storage).toObject();
  }

  static get besideExisting() {
    return game.settings.get(MODULE_ID, SETTINGS.besideExisting);
  }

  static get reuseDuplicates() {
    return game.settings.get(MODULE_ID, SETTINGS.reuseDuplicates);
  }

  /** @returns {{maxBytes: number, maxVideoBytes: number, maxEdge: number}} */
  static get limits() {
    return {
      maxBytes: game.settings.get(MODULE_ID, SETTINGS.maxMegabytes) * 1024 * 1024,
      maxVideoBytes: game.settings.get(MODULE_ID, SETTINGS.maxVideoMegabytes) * 1024 * 1024,
      maxEdge: game.settings.get(MODULE_ID, SETTINGS.maxEdge)
    };
  }

  static get alwaysAsk() {
    return game.user.isGM && game.settings.get(MODULE_ID, SETTINGS.alwaysAsk);
  }
}
