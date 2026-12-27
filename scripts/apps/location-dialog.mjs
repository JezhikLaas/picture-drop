import { TEMPLATES } from "../constants.mjs";
import { PathRules } from "../storage/path-rules.mjs";

/**
 * Shift+drop: lets the GM choose folder and file name for one upload.
 */
export class LocationDialog {
  /**
   * @param {object} data
   * @param {string} data.folder    Folder template.
   * @param {string} data.naming    "document" or "original".
   * @param {Record<string, string>} data.stems
   * @param {object} data.values    Placeholder values, for the preview.
   * @param {boolean} data.remember
   * @param {string} [data.windowId]
   * @returns {Promise<{folder: string, naming: string, custom: string, remember: boolean}|null>}
   */
  static async ask({ folder, naming, stems, values, remember, windowId }) {
    const content = await foundry.applications.handlebars.renderTemplate(TEMPLATES.location, {
      folder,
      remember,
      preview: PathRules.resolve(folder, values),
      namings: ["document", "original", "custom"].map(value => ({
        value,
        selected: value === naming,
        label: game.i18n.localize(`PICTURE_DROP.Naming.${value}`) + (stems[value] ? ` (${stems[value]})` : "")
      }))
    });
    const window = { title: "PICTURE_DROP.Location.Title" };
    if (windowId) window.windowId = windowId;
    const result = await foundry.applications.api.DialogV2.wait({
      window,
      position: { width: 520 },
      content,
      rejectClose: false,
      render: (_event, dialog) => {
        const element = dialog.element;
        const input = element.querySelector("file-picker");
        const update = () => element.querySelector("[data-preview]").textContent =
          PathRules.resolve(input.value, values);
        input.addEventListener("input", update);
        input.addEventListener("change", update);
      },
      buttons: [
        {
          action: "upload", label: "PICTURE_DROP.Location.Upload", icon: "fa-solid fa-upload", default: true,
          callback: (_event, button) => {
            const { elements } = button.form;
            return {
              folder: elements.namedItem("folder").value.trim(),
              naming: elements.namedItem("naming").value,
              custom: elements.namedItem("custom").value.trim(),
              remember: elements.namedItem("remember").checked
            };
          }
        },
        { action: "cancel", label: "PICTURE_DROP.Location.Cancel", icon: "fa-solid fa-xmark" }
      ]
    });
    return result && (typeof result === "object") ? result : null;
  }
}
