# Picture Drop

Foundry VTT v14 module: drag a local image file onto something in your world. It is uploaded and assigned.

> **Status:** pre-release (0.3.1). Requires Foundry VTT v14. Works with any game system whose sheets use
> Foundry's standard image fields.

## Installation

In Foundry's setup screen: **Add-on Modules → Install Module**, paste the manifest URL
of the latest release into the field at the bottom and click **Install**:

```
https://github.com/JezhikLaas/picture-drop/releases/latest/download/module.json
```

Then enable **Picture Drop** in your world and log in once as GM.

## AI Info
This module has been developed with the help of Claude Code.

## Targets

| Drop on | Effect |
| --- | --- |
| Portrait in an actor or item sheet | Replaces the image. Actors: asks whether to change the token image too. |
| Image path field in a dialog (token, scene, tile, ...) | Fills the field; save the dialog as usual. |
| Token on the canvas (token layer active) | Replaces the image of this one token. |
| Tile on the canvas (tile layer active) | Replaces the tile image. |
| Echoes of History sidebar (from 0.10.0), image or video | Creates a vision in that folder and opens it for editing. |
| Actor, item or scene in the sidebar | Replaces portrait, item image or scene background (initial level). |

Anywhere else the module does nothing, so it can be used next to DFreds Droppables.

Videos (MP4, M4V, WebM, OGV) are only taken by targets which ask for them, with a separate limit of 200 MB.

## Players

Players can change their own documents only, and need the Foundry permission to upload files
(*Settings → Configure Permissions → Upload New Files*). By default they do not have it.

## Safety

Picture Drop refuses files that are too large, have too many pixels, are no image, or (for players) are SVG.
**This protects against mistakes, not against attackers:** anyone with the upload permission can also use
Foundry's file picker. Give that permission only to people you trust, keep Foundry up to date (14.371 or
newer) and set an upload limit and a disk quota on the server or reverse proxy.
Images keep their metadata, which for photos may include the location.

## Storage

*Settings → Module Settings → Picture Drop → Configure storage.* Folder and file name per kind of target.

| Kind | Default folder below `worlds/{world}/assets/picture-drop/` | Default name |
| --- | --- | --- |
| Actors, items | `actors/{subtype}`, `items/{subtype}` | document |
| Tokens, scenes | `tokens`, `scenes` | document |
| Tiles, other | `tiles`, `other` | original |
| Visions (Echoes of History) | `visions` | original |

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

No build step, no runtime dependencies – plain ES modules.

```bash
git clone https://github.com/JezhikLaas/picture-drop.git
ln -s "$PWD/picture-drop" <FoundryData>/Data/modules/picture-drop
npm test        # unit tests for the pure logic (Node ≥ 20)
```

Architecture and conventions are documented in [CLAUDE.md](CLAUDE.md).

### Releasing

Publish a GitHub release by pushing a tag such as `v0.3.1`. The release workflow runs the tests, writes
version and URLs into `module.json` and attaches `module.json` and `module.zip` to the release.

## Foundry VTT Hosting

This module is made by the people behind Domla Foundry Hosting:
[managed Foundry VTT hosting from Germany](https://foundry.domla.de/en) for pen & paper groups.
No port forwarding, servers in Germany, support in English and German, and 14 days free to try.
All you need is your own Foundry VTT license. The module does not depend on our hosting.

Auf Deutsch: [Foundry VTT Hosting aus Deutschland](https://foundry.domla.de/)

## License

[MIT](LICENSE) © 2026 Jözhik
