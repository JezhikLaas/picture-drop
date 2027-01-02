/**
 * Changes that make a (prototype) token show an image. A dynamic token ring prefers its own subject texture
 * over `texture.src`; without one Foundry uses `texture.src` inside the ring as well.
 * @param {string} path
 * @returns {object}
 */
export function tokenImageChanges(path) {
  return { texture: { src: path }, ring: { subject: { texture: null } } };
}
