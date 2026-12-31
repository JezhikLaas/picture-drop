# CLAUDE.md – picture-drop

Foundry v14 module: drop a local image file onto an existing target. Conventions as in `DH-Currency/CLAUDE.md`
(vanilla `.mjs`, no build step, ApplicationV2/DialogV2, i18n en/de under `PICTURE_DROP.*`, code in English,
discussion with the maintainer in German).

## Rules

- Claim a drag (`preventDefault` + `stopImmediatePropagation`) only when the pointer is on a known target.
  Everything else belongs to Foundry and other modules (DFreds Droppables).
- One class per target kind in `scripts/targets/`, each with a static `resolve(event)`.
  Special cases for a system get their own target class, listed before the generic ones in `DropController`.
- `file-rules.mjs` stays free of Foundry globals (unit tested).
- Audio is out of scope.
- Other modules register targets through `api.registerTarget` (`external-targets.mjs` describes the
  contract). Keep it compatible. Videos only for targets whose `accepts` names them.
- `file-check.mjs` / `image-inspect.mjs` are pure and read only the start of a file. They are convenience,
  not a security boundary (the server and permissions are).
- Players cannot create folders (Foundry 14.371): the GM client prepares them, `PathRules.candidates`
  falls back to parents.
- Where a file goes is decided only in `storage/storage-planner.mjs`: dialog, then the remembered session
  choice, then the old image's folder, then the world setting. `storage/path-rules.mjs` stays pure.
- Shift and the dialog are GM only; players follow the configuration.
- Do not rely on modifier keys for files dragged from outside (Shift failed on the maintainer's Linux
  desktop, 27.12.2026). `ask-next.mjs` holds the armed state; `controls.mjs` is its UI.

## Assumptions to verify in a live world

- Sheets mark their image with `data-edit` (checked in the Daggerheart templates).
- Sidebar entries carry `data-entry-id`; the canvas element has id `board`.
- v14: scene background is `scene.initialLevel.background.src`; detached windows fire `openDetachedWindow`.

## Possible later work

- Upload for players without upload permission, relayed through the GM client (`User#query`).
- S3 / The Forge, resizing, deleting replaced files.

## Modulseite (`hosting.json`)

- `hosting.json` holds the module's card texts and announcements for the hosting website (German and English). The
  release workflow checks it with `.github/hosting-check.jq` and attaches it to the release.
- Update it when the description or the requirements change. Add an announcement only for larger versions, never for
  bug fixes, and never change the id of a published one.
