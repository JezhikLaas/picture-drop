/**
 * Drop targets registered by other modules through `module.api.registerTarget`.
 * No Foundry globals, so it can be unit tested.
 *
 * A registration is an object with `resolve(event)`, returning null or a target:
 *   element      {Element}   outlined while hovering
 *   allowed      {boolean}
 *   accepts      {string[]}  "image" and/or "video"; default ["image"]
 *   storageKind  {string}    one of PathRules.KINDS; default "other"
 *   folders      {string[]}  value of the `{folder}` placeholder
 *   apply(path, file)        called after the upload; `file` is the dropped original
 */
export class ExternalTargets {
  static #registry = new Set();

  /**
   * @param {{resolve: (event: DragEvent) => object|null}} registration
   * @returns {() => void} Removes the registration again.
   */
  static register(registration) {
    if (typeof registration?.resolve !== "function") {
      throw new TypeError("picture-drop: a drop target needs a resolve(event) function.");
    }
    ExternalTargets.#registry.add(registration);
    return () => ExternalTargets.#registry.delete(registration);
  }

  /** @returns {object|null} The first registered target under the pointer. */
  static resolve(event) {
    for (const registration of ExternalTargets.#registry) {
      try {
        const target = registration.resolve(event);
        if (target) return target;
      } catch(err) {
        // Another module's error must not break dropping elsewhere.
        console.error("picture-drop | external drop target failed", err);
      }
    }
    return null;
  }
}
