import assert from "node:assert/strict";
import test from "node:test";
import { PathRules } from "../scripts/storage/path-rules.mjs";

test("resolve fills placeholders and drops empty ones", () => {
  const values = { world: "My_World", subtype: "character", folder: ["Kapitel 1", "Gulport"], user: "Jö" };
  assert.equal(PathRules.resolve("worlds/{world}/a/{subtype}/{folder}/{user}", values),
    "worlds/My_World/a/character/kapitel-1/gulport/joe");
  assert.equal(PathRules.resolve("/x//{subtype}/{folder}/{nope}/", {}), "x");
  assert.equal(PathRules.resolve("x/../My Art/y", {}), "x/My Art/y");
  assert.equal(PathRules.resolve("x/{user}", { user: "../.." }), "x");
});

test("unknownPlaceholders", () => {
  assert.deepEqual(PathRules.unknownPlaceholders("{world}/{nmae}"), ["nmae"]);
  for (const { folder } of Object.values(PathRules.defaults())) {
    assert.deepEqual(PathRules.unknownPlaceholders(folder), []);
  }
});

test("ownFolderOf", () => {
  assert.equal(PathRules.ownFolderOf("worlds/w/art/My%20NPCs/a.png?1"), "worlds/w/art/My NPCs");
  for (const path of ["icons/svg/mystery-man.svg", "systems/daggerheart/a.webp", "modules/x/a.png",
    "https://example.com/a.png", "data:image/png;base64,AA", "a.png", "art/*.png", "", null]) {
    assert.equal(PathRules.ownFolderOf(path), null, String(path));
  }
});

test("fingerprint and findDuplicate", () => {
  const a = PathRules.fingerprint(new Uint8Array([1, 2, 3]));
  assert.match(a, /^[0-9a-f]{16}$/);
  assert.notEqual(a, PathRules.fingerprint(new Uint8Array([1, 2, 4])));
  assert.equal(PathRules.findDuplicate([`f/n-${a}.png`], a, "png"), `f/n-${a}.png`);
  assert.equal(PathRules.findDuplicate([`f/n-${a}.jpg`], a, "png"), null);
});

test("fixedPart and candidates", () => {
  assert.equal(PathRules.fixedPart("worlds/{world}/a/{subtype}/x"), "worlds/{world}/a");
  assert.equal(PathRules.fixedPart("art/x-{user}"), "art");
  assert.deepEqual(PathRules.candidates("a/b/c/d", "a/b"), ["a/b/c/d", "a/b/c", "a/b"]);
  assert.deepEqual(PathRules.candidates("own/folder", "a/b"), ["own/folder"]);
  assert.deepEqual(PathRules.candidates("a/bc", "a/b"), ["a/bc"]);
});
