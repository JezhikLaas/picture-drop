/**
 * Entry point. Registers hooks only; all logic lives in dedicated classes.
 * @module main
 */
import { Controls } from "./controls.mjs";
import { DropController } from "./drop-controller.mjs";
import { ExternalTargets } from "./external-targets.mjs";
import { MODULE_ID } from "./constants.mjs";
import { Logger } from "./logger.mjs";
import { Settings } from "./settings.mjs";
import { Uploader } from "./uploader.mjs";

const controller = new DropController();

Hooks.once("init", () => {
  Settings.register();
  // For other modules, see external-targets.mjs.
  game.modules.get(MODULE_ID).api = Object.freeze({
    registerTarget: registration => ExternalTargets.register(registration)
  });
  Controls.register();
  controller.listen(window);
  // v14: applications can be moved into their own browser window.
  Hooks.on("openDetachedWindow", (id, win) => controller.listen(win));
  Logger.info("Initialized.");
});

Hooks.once("ready", () => Uploader.prepare(Settings.storage));
