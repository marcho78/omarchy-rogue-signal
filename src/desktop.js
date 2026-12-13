// Fictional Omarchy Hyprland workspace styled in Tokyo Night. Every challenge
// (door override, bio-airlock, or logic bomb) is a window permutation puzzle.
let computerOpen = false,
  bombTime = 0,
  logicExpired = false,
  tiles = [],
  pin = -1,
  cursorTile = 0;
const appData = [
  ["Ghostty", "❯_", "#9ece6a", "term", "$ fastfetch\nOS: Omarchy Linux\nWM: Hyprland\nTheme: Tokyo Night"],
  ["Yazi", "▰", "#e0af68", "files", "▸ ~/.config/hypr\n▸ ~/.config/omarchy\n  hyprland.conf\n  waybar.css"],
  ["Chromium", "◎", "#7aa2f7", "web", "https://omarchy.org\n[ Tokyo Night ]\nHyprland Tiling\nZero Bloat"],
  ["Nix FM", "♫", "#bb9af7", "radio", "radio.nixfred.com\n▁▃▆█▇▄▂▅█▆▃▁\nON AIR · 24/7\nAGENTIC RADIO"],
  ["Neovim", "✎", "#7dcfff", "vim", "1 local hypr = {}\n2 hypr.gaps = 8\n3 hypr.blur = true\n-- NORMAL --"],
  ["Btop", "≋", "#73daca", "sys", "CPU ████████ 64%\nMEM █████░░░ 41%\nGPU ███████░ 58%\nNET ▲ 1.2 Gb/s"],
];
const worldDesktops = {
  canyon: {
    theme: "theme-outrun",
    label: "omarchy · hyprland · amber-outrun",
    apps: [
      ["Nix FM", "♫", "#ff9e44", "radio", "radio.nixfred.com\n▁▃▆█▇▄▂▅█▆▃▁\nON AIR · 24/7\nAGENTIC RADIO"],
      ["SDR-Tune", "≈", "#ffb86c", "rf", "FREQ 107.9 MHz\nSNR +28.4 dB\nLOCK: CANYON\nRELAY: SYNCED"],
      ["Gate-Lock", "⌘", "#f7768e", "gate", "$ nix-gate unlock\nAUTH: VERIFIED\nDOOR: ARMED\nWAIT: LAYOUT"],
      ["Ghostty", "❯_", "#9ece6a", "term", "$ fastfetch\nOS: Omarchy\nHost: NixFM-Node\n@devsec_ai"],
    ],
  },
  biodome: {
    theme: "theme-everforest",
    label: "omarchy · hyprland · everforest",
    apps: [
      ["SMF-Agent", "◈", "#45f5b8", "lab", "smfworks.com\nAGENTIC AI LAB\nPODS: CLEARED\nSTATUS: READY"],
      ["Bio-Lock", "✿", "#9ece6a", "seal", "$ airlock --open\nO2: 99.4%\nPRESSURE: OK\nWAIT: LAYOUT"],
      ["Neovim", "✎", "#7dcfff", "vim", "1 -- smfworks.com\n2 local lab = true\n3 return agent()\n-- NORMAL --"],
      ["Btop", "≋", "#e0af68", "sys", "BIO ████████ 98%\nFLORA HEAL +4.5\nTEMP 21.4 C\nDOME: NOMINAL"],
    ],
  },
  cryo: {
    theme: "theme-nord",
    label: "omarchy · hyprland · nord-ice",
    apps: [
      ["Cryo-Rack", "❄", "#7dcfff", "infra", "ownmydatacenter.com\nRACK-01: -14 C\nSOVEREIGN BARE\nZERO CLOUD TAX"],
      ["Btop", "≋", "#88c0d0", "sys", "CPU ██████░░ 52%\nTEMP -12.8 C\nCOOLANT: MAX\nUPS: 100%"],
      ["Docker", "◫", "#81a1c1", "ops", "CONTAINER  STATUS\nlocal-ai   UP 99d\nrouter     UP 99d\npostgres   UP 99d"],
      ["Systemd", "❯_", "#a3be8c", "term", "$ systemctl status\n● cryo-vault.svc\n● omarchy-hypr\nDEFUSE READY"],
    ],
  },
  omadeck: {
    theme: "theme-oma",
    label: "omarchy · hyprland · oma-mint",
    apps: [
      ["OmaLaunch", "⊞", "#3ef29d", "apk", "OMA LAUNCHER\nBy @simonschubert\nMOST POWERFUL\nFOR ANDROID"],
      ["ADB-Shell", "❯_", "#7dcfff", "adb", "$ adb devices\noma-deck  online\nLOW-G: 0.65x\nDOCK: LOCKED"],
      ["Widgets", "◈", "#ffcb57", "ui", "[ CLOCK | WEATHER ]\n[ MUSIC | SEARCH  ]\n[ FAST LAUNCH 120 ]\nZERO BLOAT"],
      ["Hyprpaper", "◎", "#bb9af7", "wm", "preload = sky.png\nwallpaper = ,sky\nFPS: 144 Hz\nSMOOOTH"],
    ],
  },
  chronara: {
    theme: "theme-quantum",
    label: "omarchy · hyprland · quantum-gold",
    apps: [
      ["Qubit-Sim", "⚛", "#7c96ff", "qpu", "chronara.io\nBRIDGING AI,\nFINANCE & QUANTUM\nQUBITS: 1024"],
      ["Quant-Arb", "↗", "#ffd66e", "fin", "ALPHA +14.82%\nSLOW-MO: 0.32x\nSPREAD: LOCKED\nEXCHANGE: LIVE"],
      ["Chronara", "◈", "#52e0ff", "web", "https://chronara.io\nAI · FINANCE\nQUANTUM ENGINE\nLEDGER ARMED"],
      ["Orderbook", "≋", "#bb9af7", "sys", "BID  99.94  ████\nASK  99.95  ███░\nQ-GATE: ENTANGLED\nSYNC: 0.01ms"],
    ],
  },
  sundayclub: {
    theme: "theme-sunday",
    label: "omarchy · hyprland · sunday-sunrise",
    apps: [
      ["SundayShip", "☀", "#52dcff", "club", "SUNDAY BUILDERS\nSHIP ON SUNDAY\nBUILD TOGETHER\nCRT TURRETS: ON"],
      ["WiredDev", "⚙", "#ffb347", "sys", "wireddifferently.dev\nUseful systems for\na brain that works\ndifferently - Lee"],
      ["Espresso", "☕", "#ff844b", "fuel", "$ brew --espresso\nFLOW: CAFFEINATED\n@calledtocnstrct\n@ncfrontiersman"],
      ["Ghostty", "❯_", "#9ece6a", "term", "$ git push origin\n@MichaelGannotti\n@jasona @dugs\n@sublimecoder"],
    ],
  },
  redteam: {
    theme: "theme-redteam",
    label: "omarchy · hyprland · red-team-ops",
    apps: [
      ["Nmap", "◎", "#ff3b73", "scan", "PIRATE.MOO\n@apiratemoo\nETHICAL RED TEAM\nQUEEN :: 443 OPEN"],
      ["BurpSuite", "⚡", "#c04dff", "proxy", "INTERCEPT: ON\nPAYLOAD: CLEAN\nLASERS: BYPASSED\nBREACH: READY"],
      ["Metasploit", "☠", "#ff7a90", "ops", "msf6 > exploit\n[*] Counter-hack\n[*] Root shell\n[*] Ethical pass"],
      ["Wireshark", "≋", "#7dcfff", "pcap", "TCP 443 -> TLS1.3\nICMP ECHO REPLY\nZERO-DAY PATCHED\nALL CLEAR"],
    ],
  },
  dhh: {
    theme: "theme-dhh",
    label: "omarchy · hyprland · dhh-official",
    apps: [
      ["Omarchy", "◈", "#7dcfff", "os", "DHH / @dhh\nOMARCHY CREATOR\nARCH WITH TASTE\n2 MIN INSTALL"],
      ["Rails s", "◆", "#f7768e", "ruby", "=> Booting Puma\n=> Rails 8.1\n* Listening :3000\nNO BUILD NEEDED"],
      ["Lazygit", "⎇", "#9ece6a", "git", "main ● ship-fast\nTips: @timsonner\nSUPER + ENTER\nZERO CONFIG"],
      ["LeMans-OS", "⚑", "#ffcf56", "pit", "APEX TURBO: 1.45x\nPIT BAY: READY\nLAP: FASTEST\nOMARCHY.ORG"],
    ],
  },
};
const activeDeskApps = () => worldDesktops[region()?.kind]?.apps ?? appData;
function waybarClock() {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const now = new Date();
  return (
    days[now.getDay()] +
    " " +
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0")
  );
}
function buildLaptop(r) {
  const [x, z, ly = 0] = r.d.laptop,
    q = group(r.root, x, ly, z);
  const tnDark = standard(0x16161e, 0.45, 0.36),
    tnGlass = standard(0x1a1b26, 0.2, 0.35),
    tnBlue = flat(0x7aa2f7, 2.2),
    tnPurple = flat(0xbb9af7, 2.2),
    tnCyan = flat(0x7dcfff, 2.4),
    tnGreen = flat(0x9ece6a, 2.3),
    omSky = flat(0x9b2c96, 1.45),
    omSunset = flat(0xff6b7c, 1.85),
    omRoad = flat(0xffbe68, 2.1);
  contact(q, 0, 0, 3.2, 3.2);
  cyl(q, steel, 0, 0.49, 0, 0.67, 0.98, "y", 8);
  for (let i = 0; i < 5; i++)
    cyl(q, i === 3 ? r.shine : tnDark, 0, 0.14 + i * 0.17, 0, 0.72, 0.05, "y", 8);
  box(q, slate, 0, 0.97, 0, 2.22, 0.12, 1.59);
  shell(q, ivory, 0, 1.07, 0, 1.96, 0.069, 1.28);
  for (let i = 0; i < 5; i++)
    for (let k = 0; k < 15; k++)
      box(q, tnDark, (k - 7) * 0.119, 1.109, i * 0.116 - 0.46, 0.107, 0.018, 0.094);
  box(q, steel, 0, 1.107, 0.36, 0.61, 0.009, 0.32);
  const lid = (r.lid = group(q, 0, 1.125, -0.59));
  shell(lid, tnDark, 0, 0.63, 0, 1.96, 1.26, 0.065);
  // Omarchy sunset-highway wallpaper peeking through Hyprland tiling gaps
  box(lid, omSky, 0, 0.63, 0.035, 1.85, 1.125, 0.01);
  box(lid, omSunset, 0.12, 0.62, 0.039, 1.83, 0.36, 0.008);
  box(lid, omRoad, 0.16, 0.34, 0.041, 0.14, 0.48, 0.008);
  // Slim dark Omarchy Waybar across top of laptop screen
  box(lid, tnDark, 0, 1.16, 0.048, 1.85, 0.068, 0.01);
  box(lid, tnCyan, -0.78, 1.16, 0.054, 0.14, 0.02, 0.008);
  box(lid, tnBlue, 0, 1.16, 0.054, 0.32, 0.018, 0.008);
  for (let i = 0; i < 4; i++) {
    const cx = ((i % 2) - 0.5) * 0.85,
      cy = 0.37 + Math.floor(i / 2) * 0.49;
    // Hyprland active/inactive glowing border frame + Tokyo Night tiled window
    box(lid, i === 2 ? tnBlue : tnPurple, cx, cy, 0.052, 0.78, 0.44, 0.008);
    box(lid, tnGlass, cx, cy, 0.058, 0.74, 0.4, 0.01);
    for (let k = 0; k < 4; k++)
      box(
        lid,
        k % 2 ? tnGreen : tnCyan,
        cx - 0.14,
        cy + 0.11 - k * 0.068,
        0.07,
        0.08 + rand() * 0.28,
        0.018,
        0.014,
      );
  }
  glyph(lid, tnBlue, 0, 0.65, -0.05, 0.48);
  bake(lid, false);
  disc(q, r.shine, 0, 0.06, 0, 1.63, 0.027);
}
const laptopDistance = () => rangeTo(region().laptop[0], roofZ(level) + region().laptop[1]);
function resetDesktop() {
  computerOpen = logicExpired = false;
  bombTime = 0;
  tiles = [];
  pin = -1;
  cursorTile = 0;
  $("desktop").hidden = true;
}
function initDesktop() {
  for (let k = 0; k < appData.length; k++) $("app" + k).onclick = () => chooseTile(k);
  $("leaveDesk").onclick = () => closeDesktop(true);
}
function cleanInput() {
  trigger = scope = dragging = false;
  for (const keys of [_pressed, _stepPressed, _held, _stepClicks, _clicks]) keys.clear();
}
function openDesktop() {
  if (!bombTime || computerOpen) return;
  computerOpen = true;
  cleanInput();
  if (document.pointerLockElement) document.exitPointerLock();
  const d = region();
  if (!tiles.length) {
    const n = d.laptopMode === "final" || level === lastProtocol ? 6 : 4;
    tiles = Array.from({ length: n }, (_, i) => i);
    // Sattolo shuffle guarantees a single cycle, including for seeded runs.
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(random() * i);
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
  }
  const deskCfg = worldDesktops[d.kind];
  const deskEl = $("desktop");
  for (const k in worldDesktops) deskEl.classList.toggle(worldDesktops[k].theme, deskCfg?.theme === worldDesktops[k].theme);
  if ($("deskTheme")) $("deskTheme").textContent = deskCfg?.label || "omarchy · hyprland · tokyo-night";
  $("deskClock").textContent = waybarClock();
  $("deskPath").textContent = d.laptopPath || "~/vault";
  $("deskTitle").textContent = d.laptopTitle || "Logic bomb";
  $("deskPrompt").textContent =
    d.laptopMode === "door"
      ? "Match Hyprland layout to unlock blast door"
      : d.laptopMode === "airlock"
        ? "Match Hyprland layout to open bio-airlock"
        : d.laptopMode === "dock"
          ? "Match Hyprland layout to unlock sky-dock"
          : "Match Hyprland layout to defuse logic bomb";
  $("desktop").hidden = false;
  $("logicClock").textContent = clockText(Math.ceil(bombTime));
  renderDesktop();
  sound(280, 0.31, "sine", 890);
}
function closeDesktop(grab) {
  computerOpen = false;
  cleanInput();
  pin = -1;
  $("desktop").hidden = true;
  document.activeElement?.blur();
  if (grab) capture();
}
function tickDesktop(dt) {
  const before = Math.ceil(bombTime);
  bombTime = Math.max(0, bombTime - dt);
  const left = Math.ceil(bombTime);
  if (left !== before) {
    $("logicClock").textContent = clockText(left);
    if (left <= 10) sound(840, 0.095, "sine", 610);
  }
  if (bombTime === 0) {
    logicExpired = true;
    closeDesktop(false);
    finish(false);
  }
}
function chooseTile(n) {
  if (!computerOpen || n >= tiles.length) return;
  cursorTile = n;
  if (pin === -1) pin = n;
  else {
    [tiles[pin], tiles[n]] = [tiles[n], tiles[pin]];
    pin = -1;
    if (tiles.every((id, i) => i === id)) {
      const d = region();
      score += 500 + Math.ceil(bombTime) * 5;
      closeDesktop(true);
      openPortal();
      const solvedLabel =
        d.laptopMode === "door"
          ? "BLAST DOOR UNLOCKED"
          : d.laptopMode === "airlock"
            ? "BIO-AIRLOCK OPEN"
            : d.laptopMode === "dock"
              ? "SKY-DOCK UNLOCKED"
              : "LOGIC BOMB DEFUSED";
      announce(solvedLabel + "   /   " + (extractionRoof() ? "EXTRACT" : "PORTAL ONLINE"), 2.5);
      return;
    }
  }
  sound(440, 0.097, "sine", pin === -1 ? 855 : 550);
  renderDesktop();
}
function desktopKey(e) {
  const c = e.code;
  if (c === "Escape" || c === "KeyX") {
    closeDesktop(true);
    return true;
  }
  if (c === "KeyP") {
    pauseGame();
    return true;
  }
  const n = tiles.length,
    cols = n / 2;
  if (/^(Digit|Numpad)[1-6]$/.test(c)) chooseTile(Number(c.slice(-1)) - 1);
  else if (c === "Enter" || c === "Space") chooseTile(cursorTile);
  else if (c.startsWith("Arrow") || c === "Tab") {
    cursorTile =
      (cursorTile +
        n +
        (c === "ArrowLeft" ? -1 : c === "ArrowUp" ? -cols : c === "ArrowDown" ? cols : 1)) %
      n;
    renderDesktop();
  }
  return c !== "KeyM" && c !== "KeyN";
}
function renderDesktop() {
  const count = tiles.length;
  $("tiling").classList.toggle("six", count === 6);
  $("tileHelp").textContent =
    pin === -1
      ? "Pick two Tokyo Night windows to swap."
      : "Window " + (pin + 1) + " selected. Pick its destination.";
  $("progressText").textContent = tiles.filter((v, i) => v === i).length + " / " + count + " matched";
  $("tileKeys").textContent =
    "1 – " + count + "   Select     /     Arrows + Enter     /     Click to swap";
  const apps = activeDeskApps();
  for (let i = 0; i < appData.length; i++) {
    const target = $("pattern" + i),
      b = $("app" + i);
    target.hidden = b.hidden = i >= count;
    if (b.hidden) continue;
    const [name, icon, tint, role, bg] = apps[tiles[i]] ?? appData[tiles[i]];
    b.setAttribute("aria-pressed", String(pin === i));
    b.setAttribute("data-matched", String(tiles[i] === i));
    b.classList.toggle("aimed", cursorTile === i);
    b.style.setProperty("--ink", tint);
    b.innerHTML =
      "<small><span><strong>" +
      (i + 1) +
      "</strong>" +
      name +
      "</span><em>" +
      role +
      "</em></small><pre class=\"appBg\">" +
      bg +
      "</pre><b>" +
      icon +
      "</b><i>" +
      (tiles[i] === i ? "✓" : pin === i ? "⇄" : "") +
      "</i>";
    const tApp = apps[i] ?? appData[i];
    target.style.color = tApp[2];
    target.textContent = i + 1 + " " + tApp[1];
    target.setAttribute("title", tApp[0]);
  }
}
