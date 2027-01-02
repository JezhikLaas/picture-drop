import assert from "node:assert/strict";
import { test } from "node:test";
import { CanvasTarget } from "../scripts/targets/canvas-target.mjs";
import { TokenQuestion } from "../scripts/token-question.mjs";

const NEW_IMAGE = { texture: { src: "new.webp" }, ring: { subject: { texture: null } } };

function fakeDocument(data = {}) {
  const updates = [];
  return { ...data, updates, update: async changes => void updates.push(changes) };
}

function placeable(document) {
  globalThis.canvas = { clientCoordinatesFromCanvas: point => point };
  return { document, bounds: { x: 0, y: 0, width: 1, height: 1 } };
}

test("portrait and token: the ring follows the new prototype token image", async () => {
  const actor = fakeDocument({ isToken: false });
  await TokenQuestion.apply(actor, "new.webp", "both");
  assert.deepEqual(actor.updates, [{ img: "new.webp", prototypeToken: NEW_IMAGE }]);
});

test("portrait only: the token stays untouched", async () => {
  const actor = fakeDocument({ isToken: false });
  await TokenQuestion.apply(actor, "new.webp", "portrait");
  assert.deepEqual(actor.updates, [{ img: "new.webp" }]);
});

test("unlinked token actor: changes its own token", async () => {
  const actor = fakeDocument({ isToken: true, token: fakeDocument() });
  await TokenQuestion.apply(actor, "new.webp", "both");
  assert.deepEqual(actor.token.updates, [NEW_IMAGE]);
  assert.deepEqual(actor.updates, [{ img: "new.webp" }]);
});

test("canvas: tokens clear the ring subject, tiles have none", async () => {
  const token = fakeDocument({ documentName: "Token" });
  const tile = fakeDocument({ documentName: "Tile" });
  await new CanvasTarget(placeable(token)).apply("new.webp");
  await new CanvasTarget(placeable(tile)).apply("new.webp");
  assert.deepEqual(token.updates, [NEW_IMAGE]);
  assert.deepEqual(tile.updates, [{ "texture.src": "new.webp" }]);
});
