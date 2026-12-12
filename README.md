# Rogue Signal

[![Omarchy Rogue Signal. A neon android stands over the skyline at sunset.](docs/social/rogue-signal-x.jpg)](https://marcho78.github.io/omarchy-rogue-signal/)

**[Play in your browser](https://rs.devsecai.sh/) · [Screenshots](https://devsecai.sh/app/rogue-signal) · [Player guide](PLAYING.md) · [Share the game](SHARING.md) · [Contribute](CONTRIBUTING.md)**

A single-player first-person shooter built for the Omarchy community by [DevSecAI](https://x.com/devsec_ai). Start on the rain-slick roof of Relay Nine, hunt 56 rogue androids and reach the extraction gate at Kernel Spire.

**Chapter II · Null Protocol** takes you beyond the city. Cross the desert under an eclipse, find a path through the Spore Choir, descend into Pelagic Vault and face the Null Sovereign beneath a black hole. Four new bosses lead a force of 26 rogues. Red Siphons heal their boss and drop a prism that can fight for you.

![Sunfall, Spore Choir, Pelagic Vault and Event Horizon in the game](previews/Null-Protocol.jpg)

All 12 maps have original soundtracks. Three.js renders the worlds, animated binary silhouettes and androids from code. Web Audio synthesizes the music and effects. The [Omarchy laptop puzzle](previews/Logic-Bomb.jpg) runs entirely inside the game.

## Play

Open the root **[index.html](index.html)** from a downloaded or cloned copy in a desktop browser with WebGL 2, a keyboard and a mouse. That one file contains the entire game. You can keep it offline without a server, account, package manager or game editor.

On Omarchy, install the game directly into Game Vibes with the following command.

```sh
omarchy games vibes install https://github.com/marcho78/omarchy-rogue-signal.git
```

For a local source checkout on Linux, run

```sh
git clone https://github.com/marcho78/omarchy-rogue-signal.git
cd omarchy-rogue-signal
xdg-open index.html
```

| From the main menu | What happens |
| --- | --- |
| **Enter** · Play campaign | Start at Relay Nine and carry gear through all eight rooftops. |
| **B** · Null Protocol | Start the second chapter or pick one of its four worlds. |
| **L** · Maps | Preview a district, select it with the arrow keys and press Enter to deploy. |
| **O** · Settings | Choose Easy, Normal, Hard or Nightmare. Adjust graphics, camera motion and sound. |
| **/** · Controls | Review bindings and keyboard alternatives. |

Move with **WASD**, look with the mouse, and press **E** to scan. In Null Protocol, use **G** for stasis, **Q** to dash and **X** to interact. Clear the objectives and walk through the green portal. **Esc** pauses the run. See the [player guide](PLAYING.md) for controls, checkpoints, scoring and troubleshooting.

![Relay Nine with the Installed in seconds banner, We can fix everything billboard and Omarchy gate](previews/Rooftop-Posters.png)

[Visit Lantern Market](previews/Lantern-Market.png) · [See all eight posters](previews/Poster-Series.png) · [Listen to the 32-second soundtrack sampler](previews/Rooftop-Sampler.wav)

## Build and test

Use Node.js 24 or newer. All dependencies are included. From the repository root, run

```sh
node build.mjs
node --test
```

Edit the files under [src](src) and rebuild to update the offline game, GitHub Pages copy and Vercel site. The [contributing guide](CONTRIBUTING.md) maps each feature to its source and explains how to reproduce a round, run focused tests and export the soundtrack.

## Credits and license

Built by **DevSecAI** · [@devsec_ai](https://x.com/devsec_ai). Rogue Signal is an independent community project inspired by [Omarchy](https://github.com/omacom/omarchy).

The original game code, documentation, artwork and music are available under the [MIT License](LICENSE). The game adapts the [Omarchy Game Vibes frame](src/OMARCHY-LICENSE) and bundles [Three.js r180](src/THREE-LICENSE). The downloadable HTML includes all three license notices.
