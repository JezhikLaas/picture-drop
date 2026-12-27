/**
 * Reads type and pixel size from the first bytes of an image, without decoding
 * it (decoding a huge image is exactly what has to be avoided). No Foundry globals.
 */
export class ImageInspect {
  /** How many bytes are enough; EXIF and colour profiles precede the JPEG size. */
  static HEAD_BYTES = 1024 * 1024;

  /**
   * @param {Uint8Array} bytes  Start of the file.
   * @returns {{type: string, width: number|null, height: number|null}|null} null if it is no known image.
   */
  static inspect(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const text = (at, length) => String.fromCharCode(...bytes.subarray(at, at + length));
    const result = (type, width = null, height = null) => ({ type, width, height });
    const has = length => bytes.length >= length;

    if (has(24) && text(1, 3) === "PNG" && bytes[0] === 0x89) {
      return result("png", view.getUint32(16), view.getUint32(20));
    }
    if (has(3) && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return ImageInspect.#jpeg(view);
    if (has(10) && /^GIF8[79]a$/.test(text(0, 6))) {
      return result("gif", view.getUint16(6, true), view.getUint16(8, true));
    }
    if (has(30) && text(0, 4) === "RIFF" && text(8, 4) === "WEBP") {
      const chunk = text(12, 4);
      const uint24 = at => bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16);
      if (chunk === "VP8X") return result("webp", uint24(24) + 1, uint24(27) + 1);
      if (chunk === "VP8 ") {
        return result("webp", view.getUint16(26, true) & 0x3fff, view.getUint16(28, true) & 0x3fff);
      }
      if (chunk === "VP8L") {
        const bits = view.getUint32(21, true);
        return result("webp", (bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1);
      }
      return result("webp");
    }
    if (has(26) && text(0, 2) === "BM") {
      return result("bmp", Math.abs(view.getInt32(18, true)), Math.abs(view.getInt32(22, true)));
    }
    if (has(12) && text(4, 4) === "ftyp" && /avif|avis|mif1/.test(text(8, 24))) return ImageInspect.#avif(view, text);
    if (has(8) && (text(0, 4) === "II*\0" || text(0, 4) === "MM\0*")) return ImageInspect.#tiff(view);
    const start = new TextDecoder().decode(bytes.subarray(0, 4096)).replace(/^\uFEFF/, "").trimStart();
    if (start.startsWith("<") && /<svg[\s>]/i.test(start)) return result("svg");
    return null;
  }

  static #jpeg(view) {
    let at = 2;
    while (at + 9 < view.byteLength) {
      if (view.getUint8(at) !== 0xff) break;
      const marker = view.getUint8(at + 1);
      if (marker === 0xff) { at += 1; continue; }
      // Start of frame, except DHT, JPG and DAC which share the range.
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { type: "jpeg", width: view.getUint16(at + 7), height: view.getUint16(at + 5) };
      }
      const standalone = marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9);
      at += standalone ? 2 : 2 + view.getUint16(at + 2);
    }
    return { type: "jpeg", width: null, height: null };
  }

  static #avif(view, text) {
    let width = null;
    let height = null;
    // Several "ispe" boxes (thumbnail, grid tiles) may exist: take the largest.
    for (let at = 0; at + 16 <= view.byteLength; at++) {
      if (view.getUint8(at) !== 0x69 || text(at, 4) !== "ispe") continue;
      width = Math.max(width ?? 0, view.getUint32(at + 8));
      height = Math.max(height ?? 0, view.getUint32(at + 12));
    }
    return { type: "avif", width, height };
  }

  static #tiff(view) {
    const little = view.getUint8(0) === 0x49;
    const size = { 256: null, 257: null };
    const offset = view.getUint32(4, little);
    if (offset + 2 <= view.byteLength) {
      const count = view.getUint16(offset, little);
      for (let i = 0; i < count; i++) {
        const at = offset + 2 + i * 12;
        if (at + 12 > view.byteLength) break;
        const tag = view.getUint16(at, little);
        if (!(tag in size)) continue;
        size[tag] = view.getUint16(at + 2, little) === 3
          ? view.getUint16(at + 8, little) : view.getUint32(at + 8, little);
      }
    }
    return { type: "tiff", width: size[256], height: size[257] };
  }
}
