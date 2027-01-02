# Changelog

## Unreleased

- Fix: tokens with a dynamic ring kept showing their old image when the ring had its own subject image. Setting
  the token image now clears that subject image, so the ring shows the new one.

## 1.0.0

- Other modules can register their own drop targets (`api.registerTarget`).
- Videos (MP4, M4V, WebM, OGV) for targets which ask for them, with their own size limit (200 MB).
- New storage location "Visions" for Echoes of History.

## 0.3.1

- Fix: player uploads failed when the sub folder did not exist (players cannot create folders). The GM
  client now creates known folders; otherwise the upload goes to the parent folder.
- Limits for file size (50 MB) and image side (16384 px), both configurable.
- The file content has to be an image matching the extension; SVG uploads are GM only.
- Messages show the stored file name.

## 0.3.0

- "Ask on next drop": toggle in the token and tile controls and a freely assignable key (GM).
  Shift+drop stays, but does not work everywhere when the file comes from another program.

## 0.2.0

- Configurable folder and file name per kind of target, with placeholders.
- Shift+drop (or the "always ask" setting): choose folder and name, optionally remembered for the session.
- Optional: store next to the replaced image.
- Identical files are reused.
- New default folders: per actor/item subtype; tokens now go to `tokens/`. Files are named after the document.

## 0.1.0

- First version: drop images onto sheet portraits, `file-picker` fields, tokens, tiles and sidebar entries.
