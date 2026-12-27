import assert from "node:assert/strict";
import test from "node:test";
import { FileRules } from "../scripts/file-rules.mjs";

test("extension", () => {
  assert.equal(FileRules.extension("A.B.PNG"), "png");
  assert.equal(FileRules.extension("noext"), "");
});

test("isImage", () => {
  assert.ok(FileRules.isImage({ name: "x.webp" }));
  assert.ok(!FileRules.isImage({ name: "x.ogg" }));
});

test("mayContainImage", () => {
  assert.ok(FileRules.mayContainImage([{ kind: "file", type: "image/png" }]));
  assert.ok(FileRules.mayContainImage([{ kind: "file", type: "" }]));
  assert.ok(!FileRules.mayContainImage([{ kind: "file", type: "audio/ogg" }]));
  assert.ok(!FileRules.mayContainImage([{ kind: "string", type: "text/plain" }]));
});

test("slug and fileName", () => {
  assert.equal(FileRules.slug("Jözhik's Große Büste é (1)"), "joezhik-s-grosse-bueste-e-1");
  assert.equal(FileRules.slug("Ü".normalize("NFD")), "ue");
  assert.equal(FileRules.fileName("???", "jpg", "x"), "image-x.jpg");
  assert.equal(FileRules.stem("a.b.PNG"), "a.b");
});
