/**
 * Recognises the video containers by their first bytes. No Foundry globals.
 */
export class VideoInspect {
  /** ISO media brands which are still images, not videos. */
  static #IMAGE_BRANDS = ["avif", "avis", "heic", "heix", "mif1", "msf1"];

  /**
   * @param {Uint8Array} head  Start of the file.
   * @returns {"mp4"|"webm"|"ogg"|null}
   */
  static inspect(head) {
    const text = (start, end) => String.fromCharCode(...head.subarray(start, end));
    if (text(4, 8) === "ftyp") return VideoInspect.#IMAGE_BRANDS.includes(text(8, 12)) ? null : "mp4";
    if ([0x1a, 0x45, 0xdf, 0xa3].every((byte, i) => head[i] === byte)) return "webm";
    if (text(0, 4) === "OggS") return "ogg";
    return null;
  }

  /** @returns {"mp4"|"webm"|"ogg"|null} Container expected for a file extension. */
  static containerFor(extension) {
    return { mp4: "mp4", m4v: "mp4", webm: "webm", ogv: "ogg" }[extension] ?? null;
  }
}
