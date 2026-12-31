import assert from "node:assert/strict";
import test from "node:test";
import { ExternalTargets } from "../scripts/external-targets.mjs";
import { FileCheck } from "../scripts/file-check.mjs";
import { FileRules } from "../scripts/file-rules.mjs";

const mp4 = "\0\0\0\x18ftypisom\0\0\0\0";
const webm = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0]);
const limits = { isGM: true, maxBytes: 10, maxEdge: 100, maxVideoBytes: 1000 };
const check = async (data, name) => (await FileCheck.check(new File([data], name), limits))?.problem ?? null;

test("videos: own limit, content matches extension", async () => {
  assert.equal(await check(mp4, "a.mp4"), null);
  assert.equal(await check(mp4, "a.M4V"), null);
  assert.equal(await check(webm, "a.webm"), null);
  assert.equal(await check("OggS....", "a.ogv"), null);
  assert.equal(await check(webm, "a.mp4"), "NotAVideo");
  assert.equal(await check("\0\0\0\x18ftypavif", "a.mp4"), "NotAVideo");
  assert.equal(await check(new Uint8Array(2000), "a.mp4"), "TooLarge");
});

test("videos only where accepted", () => {
  const items = [{ kind: "file", type: "video/mp4" }];
  assert.equal(FileRules.mayContain(items), false);
  assert.equal(FileRules.mayContain(items, ["image", "video"]), true);
});

test("external targets: register, failure, removal", () => {
  const target = {};
  assert.throws(() => ExternalTargets.register({}), TypeError);
  const broken = ExternalTargets.register({ resolve: () => { throw new Error("expected in this test"); } });
  const remove = ExternalTargets.register({ resolve: () => target });
  assert.equal(ExternalTargets.resolve({}), target);
  remove();
  broken();
  assert.equal(ExternalTargets.resolve({}), null);
});
