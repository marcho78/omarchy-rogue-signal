# Playing Rogue Signal

[Back to the project](README.md) · [Share artwork](SHARING.md)

Open **index.html** in a desktop browser with WebGL 2 and hardware acceleration. **Play campaign** or **Enter** on the main menu always starts the full eight-rooftop campaign at Relay Nine. The HTML includes the full game, renderer, procedural models and audio code. It runs offline and can be moved on its own.

On Linux, run `xdg-open index.html` from the project folder. When playing the standalone download, open `rogue-signal.html` directly. The game uses a keyboard and mouse. Touch controls are unavailable.

## Maps

Open **Maps** with **L**. Choose **Full campaign** to play all eight rooftops in order, or pick any rooftop to play it on its own. Click a thumbnail or use the arrow keys to see a live preview, enemy counts, the soundtrack and your best score. **Deploy** or **Enter** starts the selected mission. **Esc** returns to the main menu. Maps remembers your last selection when you reopen it. **Restart** on the mission report replays the mission you just played.

A single mission starts with full armor and the VOLT-24. Collect local gear, clear the rooftop and reach the green exit. To leave a run and change maps, pause and choose **Main menu**.

## Chapter II · Null Protocol

Press **B** from the title to open the chapter briefing. Select **Null Protocol** to carry gear through all four worlds, or choose a world for a single mission. Press **B** inside Maps to switch chapters. You can also continue from the original campaign’s victory screen. Add `#chapter=2` to the game URL for a direct link to the briefing.

![Four game views of Neon Undercity, Bio-Server Grove, Cooling Vault and Null Mainframe](previews/Null-Protocol.jpg)

| World | Boss | Objective and hazard | Music |
| --- | --- | --- | --- |
| Neon Undercity | The Exile | Shoot or activate both relay pylons (**X**). Ride boost vents or dash over the solar wave. | Undercity Pulse · 132 BPM |
| Bio-Server Grove | Mother Bloom | Shoot or walk through three spore cores. Move out of the red circle before the surge. | Bio-Static · 122 BPM |
| Cooling Vault | Undertow | Leave the red lanes and detonate EMP cores across the reactor hall, then open the laptop. | Crush Depth · 168 BPM |
| Null Mainframe | Null Sovereign | Break both kernel mirrors, survive all three hazards and solve the final desktop. | Redshift · 180 BPM |

Each Chapter II sector spans `60 × 64 m` with multi-lane cover, shootable **EMP power cores** (blasting and freezing nearby rogues), **boost vents** for vertical mobility, and **destructible shield pylons** you can shatter from range or activate with **X**. Breaking a pylon restores up to 12 armor and earns 175 points. Defeat the remaining rogues to unlock the portal or start the laptop countdown.

**Stasis** temporarily freezes nearby rogues and interrupts the red Siphons that tether and repair a wounded boss. Each defeated Siphon drops a purple prism. Walk over it to summon a companion that pulses at nearby enemies for 12 seconds. A second prism adds another 12 seconds.

### Chapter III · Community Frontier

Press **C** from the title screen (or use **#chapter=3**) to deploy into nine distinct biomes featuring community banners (**Nix FM Agentic Radio**, **SMF Works Labs**, **Own My Datacenter**, **Oma Launcher** / `@simonschubert`, **Chronara.ai**, **Sunday Builders Club**, **Wired Differently** / Lee Shand, **Pirate.Moo** / `@apiratemoo`, **DHH** / `@dhh`, `@timsonner`, `@ncfrontiersman` Wes Grimes, `@sublimecoder` Jared Smith, `@calledtocnstrct`, `@MichaelGannotti`, `@jasona`, `@dugs`, `@JamesTervit`, `@devsec_ai`), satire billboards, proximity blast mines, unique villains/bosses, and authentic **Omarchy Hyprland** laptop challenges on every map:

| World | Boss & Enemies | Banner & Challenge | Music |
| --- | --- | --- | --- |
| Signal Canyon | Signal Warlord · Desert Scavengers | Nix FM Agentic Radio (`radio.nixfred.com`) · Blast Door Override | Nix FM Signal · 128 BPM |
| SMF Labs Biodome | Dr. Spore · Hazmat Lab Drones | SMF Works Labs (`smfworks.com`) · Bio-Airlock Override | Agentic Bloom · 136 BPM |
| Own My Datacenter | Cryo Warden · Frost-Guard Troopers | Own My Datacenter (`ownmydatacenter.com`) · Cryo Logic Bomb | Sub-Zero Rack · 148 BPM |
| Oma Sky-Deck | Launcher Prime · Widget Drones | Oma Launcher (`@simonschubert`) · Sky-Dock Override | Oma Hyperlaunch · 140 BPM |
| Chronara Quantum Vault | Quantum Arbiter · Algo-Sentinels | Chronara.ai (`chronara.io` · Bridging AI, Finance and Quantum) · Quantum Ledger Bomb | Quantum Arbitrage · 154 BPM |
| Sunday Builders Club | Ship-It Sentinel · Maker Bots | Sunday Builders Club · `wireddifferently.dev` (Lee Shand) · Builders Roll Call · Sunday Deploy Gate | Sunday Sunrise · 124 BPM |
| Red Team Fortress | Zero-Day Corsair · Exploit Raiders | Pirate.Moo (`@apiratemoo` · Ethical Red Team Queen) · Red Team Root Shell | Red Team Queen · 160 BPM |
| DHH Omarchy Circuit | Status-Quo Gatekeeper · Distro Snobs | DHH (`@dhh` · Omarchy Creator) · `@timsonner` Omarchy Tips & Tricks · Super+Enter Override | Apex Omarchy · 166 BPM |
| DevSec Citadel | Obsidian Architect · Kernel Knights | Follow `@devsec_ai` · 6-Window Kernel Logic Bomb | DevSec Overdrive · 170 BPM |

### The Tokyo Night Omarchy laptop

![An in-world laptop and its interactive Hyprland desktop](previews/Logic-Bomb.jpg)

After the last rogue falls in either vault mission, follow the laptop marker and press **X**. On the simulated Hyprland desktop, match the window icons to the numbered target pattern in the terminal. Select a pair of windows to swap them. Click, press their numbers, or move with the arrow keys and press **Enter**. A check mark confirms a correct position. Completing the pattern automatically defuses the logic bomb and opens the portal.

Cooling Vault gives you 60 seconds for four windows. Null Mainframe gives you 48 seconds for six. Easy adds 50% and Nightmare cuts 20%. **Esc** closes the laptop and keeps your arrangement while time continues. **P** pauses the run. On timeout you can retry the current world from its checkpoint in a chapter run. A successful puzzle earns 500 points plus five per second left, rounded up.

## Settings

Open **Settings** with **O** from the main menu, Maps or pause. You can also click the difficulty next to **Deploy** in Maps. Use **← / →** to change tabs, **Tab** to focus a control and **Enter** to activate a button. Adjust a focused slider with the arrow keys. **Done** and **Esc** return to the previous screen.

- **Gameplay** controls difficulty, mouse sensitivity and inverted vertical look. Difficulty stays fixed during a run.
- **Display** controls graphics quality, field of view and camera shake.
- **Audio** lets you mute the game, toggle music, balance effects and music volumes, and preview the selected track.

Changes apply immediately. **Reset tab** restores the defaults for the current tab. The game remembers your choices and keeps a separate personal best for each map and difficulty when browser storage is available. Existing scores carry over to the Normal campaign.

| Difficulty | Agent damage | Warden damage | Attack interval multiplier | Projectile speed |
| --- | ---: | ---: | ---: | ---: |
| Easy | 7 | 11 | 1.35× | 0.80× |
| Normal | 11 | 18 | 1.00× | 1.00× |
| Hard | 14 | 23 | 0.80× | 1.13× |
| Nightmare | 18 | 30 | 0.67× | 1.30× |

Normal preserves the original balance. Difficulty changes the wait before each windup. The visible charge warning lasts the same amount of time at every setting.

## Controls

| Control | Action |
| --- | --- |
| WASD | Move |
| Mouse | Look |
| Left / right mouse | Fire / aim. Hold both to fire through the sight |
| 1–4 or mouse wheel | Switch between collected weapons |
| Shift + W | Sprint |
| Space | Jump |
| E | Scan through cover |
| R | Recharge current weapon |
| G in Chapters II & III | Stasis grenade, 9-second cooldown |
| V in Chapters II & III | Frag bomb, 6.5-second cooldown (chain-detonates mines & EMP cores) |
| Q in Chapters II & III | Phase dash in your movement direction or forward, 3.2-second cooldown |
| X in Chapters II & III | Activate an objective or open the Tokyo Night Omarchy laptop |
| M / N | Toggle all sound / music only |
| Esc or P | Pause or resume |
| / | Open controls from a menu or while paused |
| T after a checkpoint defeat | Retry the current rooftop or world in a campaign |
| Enter after defeat or victory | Restart the selected campaign or single map |

In Game Vibes, **Q** from pause or **Esc** at the title or results screen returns to the previous page when one exists.

If mouse capture is unavailable, use the left and right arrows to turn, up and down to move, Page Up and Page Down to look vertically, F to fire and C to aim.

## Campaign

![The lanterns and market stalls on the third rooftop](previews/Lantern-Market.png)

Each roof spans 44 × 40 game meters. Watch for orange warnings and the glow on a charging android. Scan to see an agent's outline through cover. A scan lasts 4.5 seconds and recharges in 10 seconds. Quick takedowns and critical hits earn extra points. Green crosses restore up to 40 armor. Clear the roof and cross the gate to receive up to 25 more.

| Roof | Landmark | Agents | Original track |
| --- | --- | ---: | --- |
| 01 · Relay Nine | Sunset skyline and relay towers | 4 | Night Shift · 144 BPM |
| 02 · Glass Exchange | Blue glass canopy | 6 | Refraction · 162 BPM |
| 03 · Lantern Market | Hanging lanterns and stalls | 6 | Paper Suns · 126 BPM |
| 04 · Flux Yard | Cargo cranes | 7 | Iron Rain · 138 BPM |
| 05 · Aurora Array | Rotating dishes | 7 | Polar Drift · 150 BPM |
| 06 · Pulse Garden | Illuminated blossom trees | 8 | Petal Static · 118 BPM |
| 07 · Void Transit | Violet tunnel and rotating iris | 8 | Last Train · 174 BPM |
| 08 · Kernel Spire | Extraction tower | 10 | Root Access · 156 BPM |

On the last roof, enter the green exit after the final agent falls. The finishing bonus rewards speed and remaining armor. If you lose on a later roof, **Retry roof** keeps earlier progress and restores your entry inventory with full charges and armor. Checkpoints last for the current session. Reloading ends the current run.

## Gear

Walk over the floating weapons marked by colored diamonds on the radar. A new pickup equips itself. A duplicate refills that weapon. Each slot remembers its own charge count.

| Key | Model | In-game effect | First available |
| --- | --- | --- | --- |
| 1 | VOLT-24 | Rapid blue pulses | Starting gear |
| 2 | RIFT-8 | Seven amber projectiles in a fan | Relay Nine |
| 3 | ARC-16 | Purple discharge jumps to two nearby agents | Glass Exchange |
| 4 | HELIX-6 | Green beam passes through aligned agents | Lantern Market |

## Troubleshooting

- **The city stutters.** Choose **Settings → Display → Fast** for a lower resolution and simpler reflections. High adds detailed shadows and live reflections. Ultra increases resolution and enables additional antialiasing where available.
- **The view moves too much.** Turn off camera shake under **Display**. Adjust field of view there and mouse sensitivity under **Gameplay**.
- **The game is silent.** Click **Play campaign** to start audio. Check browser tab mute, then check the master and music switches and both volume sliders under **Audio**. Use the preview button to hear the current map.
- **The browser shows a blank screen.** Open the downloaded HTML in a desktop browser with WebGL 2 and hardware acceleration. A repository file preview or a phone's built-in file viewer may only display source text.
- **My records moved.** Scores, the last map selection and preferences stay in this browser's local storage. Switching browser profiles, moving a local file or switching between the website and an offline copy can put you in a different save location. The game still runs when storage is blocked.
