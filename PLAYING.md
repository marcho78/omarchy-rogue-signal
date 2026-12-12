# Playing Rogue Signal

[Back to the project](README.md) · [Share artwork](SHARING.md)

Open **index.html** in a desktop browser with WebGL 2 and hardware acceleration. **Play campaign** or **Enter** on the main menu always starts the full eight-rooftop campaign at Relay Nine. The HTML includes the full game, renderer, procedural models and audio code. It runs offline and can be moved on its own.

On Linux, run `xdg-open index.html` from the project folder. When playing the standalone download, open `rogue-signal.html` directly. The game uses a keyboard and mouse. Touch controls are unavailable.

## Maps

Open **Maps** with **L**. Choose **Full campaign** to play all eight rooftops in order, or pick any rooftop to play it on its own. Click a thumbnail or use the arrow keys to see a live preview, enemy counts, the soundtrack and your best score. **Deploy** or **Enter** starts the selected mission. **Esc** returns to the main menu. Maps remembers your last selection when you reopen it. **Restart** on the mission report replays the mission you just played.

A single mission starts with full armor and the VOLT-24. Collect local gear, clear the rooftop and reach the green exit. To leave a run and change maps, pause and choose **Main menu**.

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
| M / N | Toggle all sound / music only |
| Esc or P | Pause or resume |
| / | Open controls from a menu or while paused |
| T after defeat on campaign roofs 2–8 | Retry the current roof from its entrance |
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
