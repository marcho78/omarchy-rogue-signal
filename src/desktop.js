// A fictional Hyprland workspace. Every puzzle is a permutation of windows,
// and any two windows can swap places. No system commands are executed.
let computerOpen = false,
  bombTime = 0,
  logicExpired = false,
  tiles = [],
  pin = -1,
  cursorTile = 0;
const appData = [
  ["Terminal", "❯_", "#9de989"],
  ["Files", "▰", "#ffca79"],
  ["Browser", "◎", "#8dafff"],
  ["Music", "♫", "#ee92c6"],
  ["Editor", "✎", "#c59bff"],
  ["Monitor", "≋", "#64ecdf"],
];
function buildLaptop(r) {
  const {
      laptop: [x, z],
    } = r.d,
    q = group(r.root, x, 0, z);
  cyl(q, steel, 0, 0.49, 0, 0.67, 0.98, "y", 8);
  for (let i = 0; i < 5; i++)
    cyl(q, i === 3 ? r.shine : carbon, 0, 0.14 + i * 0.17, 0, 0.72, 0.05, "y", 8);
  box(q, slate, 0, 0.97, 0, 2.22, 0.12, 1.59);
  shell(q, ivory, 0, 1.07, 0, 1.96, 0.069, 1.28);
  for (let i = 0; i < 5; i++)
    for (let k = 0; k < 15; k++)
      box(q, carbon, (k - 7) * 0.119, 1.109, i * 0.116 - 0.46, 0.107, 0.018, 0.094);
  box(q, steel, 0, 1.107, 0.36, 0.61, 0.009, 0.32);
  const lid = (r.lid = group(q, 0, 1.125, -0.59));
  shell(lid, carbon, 0, 0.63, 0, 1.96, 1.26, 0.065);
  box(lid, blue, 0, 0.63, 0.035, 1.85, 1.125, 0.01);
  box(lid, rubber, 0, 1.16, 0.045, 1.83, 0.061, 0.01);
  glyph(lid, mint, -0.83, 0.62, 0.065, 0.14);
  for (let i = 0; i < 4; i++) {
    const cx = ((i % 2) - 0.5) * 0.83,
      cy = 0.37 + Math.floor(i / 2) * 0.49;
    box(lid, carbon, cx, cy, 0.055, 0.79, 0.46, 0.01);
    for (let k = 0; k < 5; k++)
      box(
        lid,
        k % 2 ? mint : ice,
        cx - 0.16,
        cy + 0.15 - k * 0.062,
        0.073,
        0.08 + rand() * 0.32,
        0.019,
        0.018,
      );
  }
  glyph(lid, mint, 0, 0.65, -0.05, 0.48);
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
  if (!tiles.length) {
    const n = relativeZone(level) === 3 ? 6 : 4;
    tiles = Array.from({ length: n }, (_, i) => i);
    // Sattolo shuffle guarantees a single cycle, including for seeded runs.
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(random() * i);
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
  }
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
      score += 500 + Math.ceil(bombTime) * 5;
      closeDesktop(true);
      openPortal();
      announce("LOGIC BOMB DEFUSED   /   " + (extractionRoof() ? "EXTRACT" : "PORTAL ONLINE"), 2.5);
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
      ? "Pick two windows to swap them."
      : "Window " + (pin + 1) + " selected. Pick its destination.";
  $("progressText").textContent = tiles.filter((v, i) => v === i).length + " / " + count + " matched";
  $("tileKeys").textContent =
    "1 – " + count + "   Select     /     Arrows + Enter     /     Click to swap";
  for (let i = 0; i < appData.length; i++) {
    const target = $("pattern" + i),
      b = $("app" + i);
    target.hidden = b.hidden = i >= count;
    if (b.hidden) continue;
    const [name, icon, tint] = appData[tiles[i]];
    b.setAttribute("aria-pressed", String(pin === i));
    b.classList.toggle("aimed", cursorTile === i);
    b.style.setProperty("--ink", tint);
    b.innerHTML =
      "<small>" +
      (i + 1) +
      " &nbsp; " +
      name +
      "</small><b>" +
      icon +
      "</b><i>" +
      (tiles[i] === i ? "✓" : pin === i ? "⇄" : "") +
      "</i>";
    target.style.color = appData[i][2];
    target.textContent = i + 1 + " " + appData[i][1];
    target.setAttribute("title", appData[i][0]);
  }
}
