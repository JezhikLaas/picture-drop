import { MODULE_ID, SETTINGS, TEMPLATES } from "../constants.mjs";
import { PathRules } from "../storage/path-rules.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * GM dialog for folder templates and file naming.
 */
export class StorageConfig extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "picture-drop-storage",
    tag: "form",
    window: { title: "PICTURE_DROP.Config.Title", icon: "fa-solid fa-folder-tree" },
    position: { width: 640 },
    actions: { defaults: StorageConfig.#onDefaults },
    form: { handler: StorageConfig.#onSubmit, closeOnSubmit: true }
  };

  static PARTS = {
    form: { template: TEMPLATES.config }
  };

  #showDefaults = false;

  async _prepareContext() {
    const stored = this.#showDefaults
      ? PathRules.defaults()
      : game.settings.get(MODULE_ID, SETTINGS.storage).toObject();
    this.#showDefaults = false;
    return {
      kinds: PathRules.KINDS.map(kind => ({
        kind,
        label: `PICTURE_DROP.Kind.${kind}`,
        folder: stored[kind].folder,
        namings: PathRules.NAMINGS.map(value => ({
          value, label: `PICTURE_DROP.Naming.${value}`, selected: value === stored[kind].naming
        }))
      }))
    };
  }

  static async #onDefaults() {
    this.#showDefaults = true;
    await this.render();
  }

  static async #onSubmit(_event, _form, formData) {
    const data = foundry.utils.expandObject(formData.object);
    const defaults = PathRules.defaults();
    const unknown = new Set();
    for (const kind of PathRules.KINDS) {
      data[kind].folder = data[kind].folder.trim() || defaults[kind].folder;
      PathRules.unknownPlaceholders(data[kind].folder).forEach(name => unknown.add(`{${name}}`));
    }
    if (unknown.size) {
      ui.notifications.warn(game.i18n.format("PICTURE_DROP.Config.Unknown", { names: [...unknown].join(", ") }));
    }
    await game.settings.set(MODULE_ID, SETTINGS.storage, data);
  }
}
