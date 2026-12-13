# Contributing to Rogue Signal

Fork the project or work on a local branch. Use a desktop browser with WebGL 2 for playtesting and Node.js 24 or newer for development. The build reads local files and uses only Node built-ins.

## Make a change

1. Open `index.html` to see the current build. Append `#seed=23` to the file URL to repeat the same starting conditions.
2. Edit the relevant source files below. Keep gameplay logic in the fixed 120 Hz simulation. The render loop can run at a different frame rate.
3. Run `node build.mjs`, reload the game and play the changed section. Both `index.html` and `docs/play.html` are generated. Commit both alongside changes to their source.
4. Run `node --test`. Add a regression check for a bug or a small deterministic case for a new mechanic.

## Where things live

| To change | Start here |
| --- | --- |
| Input, timing, pause and theme | [game.html](src/game.html) contains the adapted Game Vibes frame. Its `NAME` value preserves the existing save namespace. |
| Map layout | [districts.js](src/districts.js) defines local positions for cover, patrols and pickups. [city.js](src/city.js) and [landmarks.js](src/landmarks.js) build each district. |
| Chapters II and III | [protocol.js](src/protocol.js) defines the 13 worlds. [worlds.js](src/worlds.js) builds their landscapes on first entry. [encounters.js](src/encounters.js) runs boss attacks, shields, stasis and prisms. |
| Laptop | [desktop.js](src/desktop.js) handles the lid, countdown and window swaps. [protocol.html](src/protocol.html) and [protocol.css](src/protocol.css) contain the overlay and chapter HUD. |
| Environment design | [lighting.js](src/lighting.js) sets the sun, fog, bounce light and reflections for each map. [scenery.js](src/scenery.js) and [landscapes.js](src/landscapes.js) add details and moving landmarks. Keep decorative geometry clear of playable paths. |
| Sky, materials and lights | [graphics.js](src/graphics.js) handles batching, reflections, bloom and the scan effect. |
| Banners and posters | [posters.js](src/posters.js) draws the lettering and illustrations into a shared texture for signs and fabric. |
| Animation and models | [models.js](src/models.js) constructs the androids. [movement.js](src/movement.js) solves their gait. |
| Game rules | [mission.js](src/mission.js) runs the objectives, patrols and checkpoints. [arsenal.js](src/arsenal.js) and [agentfx.js](src/agentfx.js) handle gear and effects. |
| Music and sound | [audio.js](src/audio.js) creates the synthesizers, compositions, transitions and playback. |
| Menus and records | [setup.js](src/setup.js) keeps the Maps cursor separate from the active run. [settings.js](src/settings.js) handles preferences. The build embeds numbered [map thumbnails](src/maps). |
| Interface | [interface.html](src/interface.html), [menus.css](src/menus.css) and [interface.js](src/interface.js) define the menus, HUD and camera. |
| Website and social cards | [docs/index.html](docs/index.html) contains the static metadata. See [sharing](SHARING.md) for exports and deployment. |

[build.mjs](build.mjs) joins the source files in dependency order into a single module, embeds the map thumbnails, icon, runtime and license notices, then writes the two playable files. Maintain that order when adding modules. Keep the game playable from a local file, with no runtime downloads.

## Tests and previews

The simulation tests run the bundled scripts in [a small browser substitute](tests/runtime.cjs) with a fixed seed. They cover both campaigns, all 48 map and difficulty combinations, input, movement, audio and menu state. The sharing tests check the page metadata, images, native sharing and copy fallback. Run a focused suite or regenerate optional previews with

```sh
node tests/selection.test.cjs
node tests/protocol.test.cjs
node tests/audio.test.cjs --preview
node tests/posters.test.cjs --preview
```

The preview commands write to `previews/`. The soundtrack sampler and poster sheet are included in the project. Extra WAV exports are ignored. The map galleries show in-engine renders with the HUD hidden. The laptop preview shows the simulated desktop. Run `node tests/environments.test.cjs` after changing a lighting profile or a patrol roster.

Before submitting a visual or input change, check the game in a real browser. Try entering and leaving a single map, starting the campaign, pausing, resuming and listening through a map transition. Automated tests cannot confirm pointer capture, graphics driver output or speaker playback.

## Reporting and submitting changes

For a bug, include the browser, operating system, map, difficulty, seed if known, exact steps, expected result and observed behavior. A screenshot or short recording helps with rendering issues. Remove private information first.

For a pull request, describe the change, include the tests you ran and add a screenshot for visible changes. Keep new artwork and sound original or include their source and compatible license notices. Preserve the [Omarchy](https://github.com/omacom/omarchy/blob/master/LICENSE) and [Three.js](https://github.com/mrdoob/three.js/blob/r180/LICENSE) notices when updating bundled code. Contributions use the project's [MIT License](LICENSE).
