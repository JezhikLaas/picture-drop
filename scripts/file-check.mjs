/**
 * Decides whether a dropped file may be uploaded. A protection against mistakes,
 * not against attackers: whoever may upload can also bypass this module.
 * No Foundry globals.
 */
import { FileRules } from "./file-rules.mjs";
import { ImageInspect } from "./image-inspect.mjs";
import { VideoInspect } from "./video-inspect.mjs";

export class FileCheck {
  /**
   * @param {File} file
   * @param {object} limits
   * @param {boolean} limits.isGM
   * @param {number} limits.maxBytes  0 or less: no limit.
   * @param {number} limits.maxEdge   Longest side in pixels; 0 or less: no limit.
   * @param {number} [limits.maxVideoBytes]  Size limit for videos; 0 or less: no limit.
   * @returns {Promise<{problem: "TooLarge"|"NotAnImage"|"NotAVideo"|"NoSvg"|"TooManyPixels", data?: object}|null>}
   */
  static async check(file, { isGM, maxBytes, maxEdge, maxVideoBytes = 0 }) {
    const isVideo = FileRules.isVideo(file);
    const limit = isVideo ? maxVideoBytes : maxBytes;
    if (limit > 0 && file.size > limit) {
      return { problem: "TooLarge", data: { limit: Math.round(limit / 1024 / 1024) } };
    }
    const head = new Uint8Array(await file.slice(0, ImageInspect.HEAD_BYTES).arrayBuffer());
    if (isVideo) {
      const expected = VideoInspect.containerFor(FileRules.extension(file.name));
      return VideoInspect.inspect(head) === expected ? null : { problem: "NotAVideo" };
    }
    const image = ImageInspect.inspect(head);
    // The server decides the content type by extension, so SVG and pixel images must not swap names.
    const isSvgName = FileRules.extension(file.name) === "svg";
    if (!image || ((image.type === "svg") !== isSvgName)) return { problem: "NotAnImage" };
    if (isSvgName && !isGM) return { problem: "NoSvg" };
    const edge = Math.max(image.width ?? 0, image.height ?? 0);
    if (maxEdge > 0 && edge > maxEdge) {
      return { problem: "TooManyPixels", data: { width: image.width, height: image.height, limit: maxEdge } };
    }
    return null;
  }
}
