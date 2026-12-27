import assert from "node:assert/strict";
import test from "node:test";
import { FileCheck } from "../scripts/file-check.mjs";
import { ImageInspect } from "../scripts/image-inspect.mjs";

const png = (width, height) => {
  const bytes = new Uint8Array(32);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]);
  new DataView(bytes.buffer).setUint32(16, width);
  new DataView(bytes.buffer).setUint32(20, height);
  return bytes;
};
const limits = { isGM: false, maxBytes: 1000, maxEdge: 100 };
const check = async (data, name, extra) =>
  (await FileCheck.check(new File([data], name), { ...limits, ...extra }))?.problem ?? null;

test("size, content and pixels", async () => {
  assert.equal(await check(png(100, 50), "a.png"), null);
  assert.equal(await check(png(101, 50), "a.png"), "TooManyPixels");
  assert.equal(await check(png(101, 50), "a.png", { maxEdge: 0 }), null);
  assert.equal(await check(new Uint8Array(2000), "a.png"), "TooLarge");
  assert.equal(await check("MZ this is a program", "a.png"), "NotAnImage");
});

test("svg only for the GM and only as .svg", async () => {
  const svg = '<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"/>';
  assert.equal(await check(svg, "a.svg"), "NoSvg");
  assert.equal(await check(svg, "a.svg", { isGM: true }), null);
  assert.equal(await check(svg, "a.png", { isGM: true }), "NotAnImage");
  assert.equal(await check(png(1, 1), "a.svg", { isGM: true }), "NotAnImage");
});

test("broken headers do not throw", () => {
  for (const start of [[0xff, 0xd8, 0xff], [0x49, 0x49, 0x2a, 0, 255, 255, 255, 255], []]) {
    ImageInspect.inspect(new Uint8Array(start));
  }
});
