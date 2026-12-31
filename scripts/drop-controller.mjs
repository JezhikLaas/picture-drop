import { AskNext } from "./ask-next.mjs";
import { DEFAULT_EXTENSIONS } from "./constants.mjs";
import { FileCheck } from "./file-check.mjs";
import { FileRules } from "./file-rules.mjs";
import { Highlight } from "./highlight.mjs";
import { Logger } from "./logger.mjs";
import { TokenQuestion } from "./token-question.mjs";
import { Settings } from "./settings.mjs";
import { StoragePlanner } from "./storage/storage-planner.mjs";
import { Uploader } from "./uploader.mjs";
import { ExternalTargets } from "./external-targets.mjs";
import { CanvasTarget } from "./targets/canvas-target.mjs";
import { DirectoryTarget } from "./targets/directory-target.mjs";
import { FieldTarget } from "./targets/field-target.mjs";
import { PortraitTarget } from "./targets/portrait-target.mjs";

/**
 * Listens for file drags in the capture phase. It only takes over when the
 * pointer is on a known target; everything else stays with Foundry and other
 * modules.
 */
export class DropController {
  static #TARGETS = [FieldTarget, PortraitTarget, DirectoryTarget, CanvasTarget];

  #highlight = new Highlight();

  /** True while something inside Foundry is being dragged (which may also carry "Files"). */
  #internalDrag = false;

  /** @param {Window} win  The main window or a detached one. */
  listen(win) {
    const options = { capture: true };
    win.addEventListener("dragstart", () => this.#internalDrag = true, options);
    win.addEventListener("dragend", () => this.#reset(), options);
    win.addEventListener("pointerdown", () => this.#internalDrag = false, options);
    win.addEventListener("dragenter", event => this.#onOver(event), options);
    win.addEventListener("dragover", event => this.#onOver(event), options);
    win.addEventListener("dragleave", event => {
      if (!event.relatedTarget) this.#highlight.clear();
    }, options);
    win.addEventListener("drop", event => this.#onDrop(event), options);
  }

  #reset() {
    this.#internalDrag = false;
    this.#highlight.clear();
  }

  #isFileDrag(event) {
    return !this.#internalDrag && !!event.dataTransfer?.types.includes("Files");
  }

  #resolve(event) {
    const external = ExternalTargets.resolve(event);
    if (external) return external;
    for (const type of DropController.#TARGETS) {
      const target = type.resolve(event);
      if (target) return target;
    }
    return null;
  }

  #claim(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  #onOver(event) {
    if (!this.#isFileDrag(event)) return this.#highlight.clear();
    const target = this.#resolve(event);
    // A file the target does not take stays with Foundry and other modules.
    if (!target || !FileRules.mayContain(event.dataTransfer.items, target.accepts)) {
      return this.#highlight.clear();
    }
    this.#highlight.show(target.allowed ? target : null);
    this.#claim(event);
    // Accept even when not allowed, so the drop fires and can explain why. Modifier
    // keys (Shift) may narrow the allowed effects, a mismatch would cancel the drop.
    const effects = event.dataTransfer.effectAllowed;
    event.dataTransfer.dropEffect = ["move", "link"].includes(effects) ? effects : "copy";
  }

  #onDrop(event) {
    const isFile = this.#isFileDrag(event);
    this.#reset();
    if (!isFile) return;
    const target = this.#resolve(event);
    if (!target) return;
    const files = Array.from(event.dataTransfer.files).filter(f => DropController.#accepted(f, target.accepts));
    if (!files.length) return;
    this.#claim(event);
    if (files.length > 1) ui.notifications.warn("PICTURE_DROP.Warning.OnlyFirst", { localize: true });
    this.handle(target, files[0], { ask: event.shiftKey || Settings.alwaysAsk });
  }

  static #accepted(file, accepts = ["image"]) {
    if (accepts.includes("video") && FileRules.isVideo(file)) return true;
    const allowed = Object.keys(globalThis.CONST?.IMAGE_FILE_EXTENSIONS ?? {});
    return accepts.includes("image") && FileRules.isImage(file, allowed.length ? allowed : DEFAULT_EXTENSIONS);
  }

  /**
   * Check permissions, ask about token and location, upload and assign.
   * @param {import("./targets/drop-target.mjs").DropTarget} target
   * @param {File} file
   * @param {{ask?: boolean}} [options]  Ask the GM for folder and name.
   * @returns {Promise<void>}
   */
  async handle(target, file, { ask = false } = {}) {
    const warn = key => ui.notifications.warn(`PICTURE_DROP.Warning.${key}`, { localize: true });
    if (!target.allowed) return void warn("NotAllowed");
    if (!game.user.can("FILES_UPLOAD")) return void warn("NoUpload");
    try {
      const refused = await FileCheck.check(file, { isGM: game.user.isGM, ...Settings.limits });
      if (refused) {
        const message = game.i18n.format(`PICTURE_DROP.Warning.${refused.problem}`, refused.data ?? {});
        return void ui.notifications.warn(message);
      }
      let choice = null;
      if (target.portraitOf && TokenQuestion.applies(target.portraitOf)) {
        choice = await TokenQuestion.ask(target.portraitOf, target.windowId);
        if (!choice) return;
      }
      // Only now: a refused drop or a dismissed token question keeps the toggle armed.
      const armed = AskNext.consume();
      const plan = await StoragePlanner.plan(target, file, { ask: ask || armed });
      if (!plan) return;
      const path = await Uploader.upload(file, plan);
      if (choice) await target.applyWithToken(path, choice);
      else await target.apply(path, file);
      // The stored name is cleaned; the original one is arbitrary text.
      ui.notifications.info(game.i18n.format("PICTURE_DROP.Done", { file: path.split("/").at(-1) }));
    } catch(err) {
      Logger.error(err);
      ui.notifications.error("PICTURE_DROP.Warning.Failed", { localize: true });
    }
  }
}
