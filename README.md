# Picture Drop

Foundry VTT v14 module: drag a local image file onto something in your world. It is uploaded and assigned.

## Targets

| Drop on | Effect |
| --- | --- |
| Portrait in an actor or item sheet | Replaces the image. Actors: asks whether to change the token image too. |
| Image path field in a dialog (token, scene, tile, ...) | Fills the field; save the dialog as usual. |
| Token on the canvas (token layer active) | Replaces the image of this one token. |
| Tile on the canvas (tile layer active) | Replaces the tile image. |
| Actor, item or scene in the sidebar | Replaces portrait, item image or scene background (initial level). |

Anywhere else the module does nothing, so it can be used next to DFreds Droppables.

## Players

Players can change their own documents only, and need the Foundry permission to upload files
(*Settings → Configure Permissions → Upload New Files*). By default they do not have it.

## Storage

*Settings → Module Settings → Picture Drop → Configure storage.* Folder and file name per kind of target.

| Kind | Default folder below `worlds/{world}/assets/picture-drop/` | Default name |
| --- | --- | --- |
| Actors, items | `actors/{subtype}`, `items/{subtype}` | document |
| Tokens, scenes | `tokens`, `scenes` | document |
| Tiles, other | `tiles`, `other` | original |

Placeholders: `{world}`, `{type}`, `{subtype}`, `{folder}`, `{user}`.

**Choosing folder and name for one image** (GM): switch on *Ask on next drop* in the token or tile
controls (or assign a key under *Configure Controls*), then drop the file. It switches off again.
Shift+drop does the same where the browser sees Shift, which is often not the case for files dragged
from a file manager. A remembered choice applies to that kind until reload; open the dialog again and
untick it to forget.

Further settings: store next to the old image (off), reuse identical files (on), always ask (off).

Each file name gets a suffix, so different files never overwrite each other. Old images are not deleted.
Only the local data folder is supported.

## Development

`npm test` runs the unit tests for the pure logic.
