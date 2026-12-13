# Rogue Signal

[![Omarchy Rogue Signal. A neon android stands over the skyline at sunset.](docs/social/rogue-signal-x.jpg)](https://marcho78.github.io/omarchy-rogue-signal/)

**[Play in your browser](https://rs.devsecai.sh/) · [Screenshots](https://devsecai.sh/app/rogue-signal) · [Player guide](PLAYING.md) · [Share the game](SHARING.md) · [Contribute](CONTRIBUTING.md)**

A single-player first-person shooter built for the Omarchy community by [DevSecAI](https://x.com/devsec_ai). Start on the rain-slick roof of Relay Nine, hunt 56 rogue androids and reach the extraction gate at Kernel Spire.

**Chapter I · Rooftops** links eight districts in a continuous run. Look for the tickers under the Glass Exchange roof, the lanterns above the market, and the northern lights over Aurora Array.

![Eight rooftop districts from Relay Nine to Kernel Spire](previews/Rooftops.jpg)

**Chapter II · Null Protocol** takes you deep into four larger corrupted Omarchy sectors (`60 × 64 m`). Fight through the sunken **Neon Undercity**, push across the overgrown **Bio-Server Grove**, breach the submerged **Cooling Vault** and face the Null Sovereign inside the **Null Mainframe**. Four bosses lead 26 spread-out rogues across dense multi-lane cover, shootable EMP power cores, boost vents, destructible shield pylons and flank weapon caches. Red Siphons tether and repair their boss, and drop a prism that fights alongside you.

![Neon Undercity, Bio-Server Grove, Cooling Vault and Null Mainframe in the game](previews/Null-Protocol.jpg)

**Chapter III · Community Frontier** adds nine radically distinct community worlds with unique villains, satire & community builder banners (**Nix FM Agentic Radio**, **SMF Works Labs**, **My Own Datacenter**, **Oma Launcher** / `@simonschubert`, **Chronara.ai**, **Sunday Builders Club**, **Wired Differently** / Lee Shand, **Pirate.Moo** / `@apiratemoo`, **DHH** / `@dhh`, `@timsonner`, `@ncfrontiersman`, `@sublimecoder`, `@calledtocnstrct`, `@MichaelGannotti`, `@jasona`, `@dugs`, `@JamesTervit`, `@devsec_ai`), proximity blast mines, throwable Frag Bombs (**V**), and an authentic **Tokyo Night Omarchy Hyprland** laptop desktop challenge.

![The nine Community Frontier maps from Signal Canyon to DevSec Citadel](previews/Community-Frontier.jpg)

[Compare all 21 maps](previews/All-Maps.jpg). Each has its own lighting, materials and synthesized soundtrack. Three.js renders the worlds, shaded binary androids and bespoke villains from code. Web Audio synthesizes the music and effects. The [Tokyo Night Omarchy laptop](previews/Logic-Bomb.jpg) runs entirely inside the game.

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
| **C** · Community Frontier | Start Chapter III across Signal Canyon, SMF Labs Biodome, My Own Datacenter, Oma Sky-Deck, Chronara Quantum Vault, Sunday Builders Club, Red Team Fortress, DHH Omarchy Circuit and DevSec Citadel. |
| **L** · Maps | Preview a district, select it with the arrow keys and press Enter to deploy. |
| **O** · Settings | Choose Easy, Normal, Hard or Nightmare. Adjust graphics, camera motion and sound. |
| **/** · Controls | Review bindings and keyboard alternatives. |

Move with **WASD**, look with the mouse, and press **E** to scan. In Chapters II & III, use **G** for stasis, **V** for frag bombs, **Q** to dash and **X** to interact. Clear the objectives and walk through the green portal. **Esc** pauses the run. See the [player guide](PLAYING.md) for controls, checkpoints, scoring and troubleshooting.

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
