import { AskNext } from "./ask-next.mjs";
import { CONTROL_TOOL, HOOKS, MODULE_ID } from "./constants.mjs";

/**
 * GM-only ways to arm {@link AskNext}: a toggle in the token and tile controls
 * and a keybinding without default key.
 */
export class Controls {
  static #GROUPS = ["tokens", "tiles"];

  /** Call during the `init` hook. */
  static register() {
    Hooks.on("getSceneControlButtons", controls => Controls.#addTool(controls));
    Hooks.on(HOOKS.askNextChanged, armed => Controls.#sync(armed));
    game.keybindings.register(MODULE_ID, "askNext", {
      name: "PICTURE_DROP.AskNext.Title",
      hint: "PICTURE_DROP.AskNext.Hint",
      editable: [],
      restricted: true,
      onDown: () => {
        AskNext.set();
        return true;
      }
    });
  }

  static #addTool(controls) {
    if (!game.user.isGM) return;
    for (const group of Controls.#GROUPS) {
      const tools = controls[group]?.tools;
      if (!tools) continue;
      tools[CONTROL_TOOL] = {
        name: CONTROL_TOOL,
        order: Object.keys(tools).length,
        title: "PICTURE_DROP.AskNext.Title",
        icon: "fa-solid fa-folder-open",
        toggle: true,
        active: AskNext.armed,
        visible: true,
        onChange: (_event, active) => AskNext.set(typeof active === "boolean" ? active : undefined)
      };
    }
  }

  /** Both groups have to show the same state. */
  static #sync(armed) {
    if (!ui.controls?.rendered) return;
    const stale = Controls.#GROUPS.some(group => {
      const tool = ui.controls.controls?.[group]?.tools?.[CONTROL_TOOL];
      return tool && (tool.active !== armed);
    });
    if (stale) ui.controls.render({ reset: true });
  }
}
