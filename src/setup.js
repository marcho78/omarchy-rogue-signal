const CAMPAIGN = -1;
const difficulties = [
  { name: "Easy", damage: 7, wardenDamage: 11, delay: 1.35, speed: 0.8, hint: "Slower attacks" },
  { name: "Normal", damage: 11, wardenDamage: 18, delay: 1, speed: 1, hint: "Original pace" },
  { name: "Hard", damage: 14, wardenDamage: 23, delay: 0.8, speed: 1.13, hint: "Faster attacks" },
  {
    name: "Nightmare",
    damage: 18,
    wardenDamage: 30,
    delay: 0.67,
    speed: 1.3,
    hint: "Relentless attacks",
  },
];
function savedChoice(key, min, max, fallback) {
  const n = saved.get(key, fallback);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}
// Remember the Maps cursor separately from the mission that Play or Restart will launch.
let lastMap = savedChoice("map", COMMUNITY, zones.length - 1, CAMPAIGN);
let selectedMap = CAMPAIGN;
let difficultyIndex = savedChoice("difficulty", 0, difficulties.length - 1, 1);
const difficulty = () => difficulties[difficultyIndex];
const singleRoof = () => selectedMap >= 0;
const extractionRoof = () =>
  singleRoof() ||
  level === (isChapter3(level) ? lastCommunity : isChapter2(level) ? lastProtocol : lastRoof);
const targetCount = () =>
  singleRoof()
    ? spawns[selectedMap].length
    : selectedMap === COMMUNITY
      ? communityCount
      : selectedMap === PROTOCOL
        ? protocolCount
        : total;
const mapNumber = (i) => String(i + 1).padStart(2, "0");
const runName = () =>
  (singleRoof()
    ? sectors[selectedMap]
    : selectedMap === COMMUNITY
      ? "Community Frontier"
      : selectedMap === PROTOCOL
        ? "Null Protocol"
        : "Campaign") +
  "  /  " +
  difficulty().name;

// Normal campaign retains the original record. Keep session records even if storage is blocked.
const records = new Map();
function scoreKey() {
  return selectedMap === CAMPAIGN && difficultyIndex === 1
    ? "best"
    : "best:" + selectedMap + ":" + difficultyIndex;
}
function saveBest(points) {
  records.set(scoreKey(), points);
  saved.set(scoreKey(), points);
}

const thumbnails = /* @thumbnails */ {};
let mapButtons = [];
const allMaps = [],
  difficultyButtons = [];
let panel = "",
  settingsParent = "";
const browsingMaps = () => panel === "maps" || (panel === "settings" && settingsParent === "maps");

function refreshSetup() {
  const value = records.get(scoreKey()) ?? saved.get(scoreKey(), null);
  best = Number.isFinite(value) && value > 0 ? value : null;
  $("best").textContent =
    $("menuBest").textContent =
    $("mapBest").textContent =
      best === null ? "—" : formatScore(best);
  $("runSummary").textContent =
    $("pauseSetup").textContent =
    $("reportSetup").textContent =
      runName().toUpperCase();
  const ch = chapterOf(selectedMap),
    second = ch === 2,
    third = ch === 3,
    route = third ? chapterThree : second ? chapterTwo : districts,
    d = zones[selectedMap];
  $("objective").textContent = third
    ? (d?.objective ?? "Conquer nine distinct community worlds, dodge blast mines and beat the Omarchy Hyprland laptops.")
    : second
      ? (d?.objective ?? "Clear four worlds and defuse the logic bombs.")
      : singleRoof()
        ? "Clear " + sectors[selectedMap] + " and step into the green exit."
        : "Clear each rooftop, pass through its gate and extract at Kernel Spire.";
  $("campaignLabel").textContent = third
    ? "Community Frontier"
    : second
      ? "Null Protocol"
      : "Full campaign";
  $("campaignInfo").textContent =
    route.length + " maps / " + (third ? communityCount : second ? protocolCount : total) + " agents";
  $("campaign").mission = third ? COMMUNITY : second ? PROTOCOL : CAMPAIGN;
  $("changeChapter").textContent = second ? "[B] I · Rooftops" : "[B] II · Null Protocol";
  $("chapterThreeTab").textContent = third ? "[C] I · Rooftops" : "[C] III · Community";
  $("heavyLabel").textContent = ch > 1 ? "Bosses" : "Wardens";
  $("maps").classList.toggle("protocol", ch > 1);
  $("maps").classList.toggle("community", third);
  mapButtons = [$("campaign")];
  allMaps.forEach((button, i) => {
    button.hidden = chapterOf(i) !== ch;
    if (!button.hidden) mapButtons.push(button);
  });
  $("maps").style.setProperty("--signal", d?.color ?? (third ? "#ffcf56" : lime));
  $("mapType").textContent = third
    ? d
      ? "III    /    " + mapNumber(chapterLocalZone(selectedMap)) + "   ·   " + d.boss
      : "Chapter III   /   " + chapterThree.length + " community worlds"
    : second
      ? d
        ? "II    /    " + mapNumber(chapterLocalZone(selectedMap)) + "   ·   " + d.boss
        : "Chapter II   /   4 worlds"
      : d
        ? "Rooftop  /  " + mapNumber(selectedMap)
        : "Route  /  " + districts.length + " rooftops";
  $("mapName").textContent =
    d?.name ?? (third ? "Community Frontier" : second ? "Null Protocol" : "Full campaign");
  $("mapInfo").textContent = third
    ? d
      ? d.objective + "   /   ♫ " + tracks[selectedMap].name
      : "Battle unique bosses across Nix FM Canyon, SMF Labs Biodome, My Own Datacenter, Oma Sky-Deck, Chronara Quantum Vault, Sunday Builders Club, Red Team Fortress, DHH Omarchy Circuit and DevSec Citadel."
    : second
      ? d
        ? d.objective + "   /   ♫ " + tracks[selectedMap].name
        : "Hunt four rogue bosses across the fracture. Use stasis, frag bombs, phase dash and a Tokyo Night Omarchy desktop to stop the countdown."
      : d
        ? "Clear the roof and extract   /   ♫ " + tracks[selectedMap].name
        : "Hunt the rogue agents from Relay Nine to Kernel Spire.";
  $("mapDifficulty").textContent = difficulty().name;
  $("agentCount").textContent = targetCount();
  $("wardenCount").textContent = (d?.patrol ?? route.flatMap((r) => r.patrol)).filter(
    (p) => p[2],
  ).length;
  mapButtons.forEach((button) =>
    button.setAttribute("aria-pressed", String(button.mission === selectedMap)),
  );
  refreshDifficulty();
}

function loadMission(index) {
  selectedMap = index;
  refreshSetup();
  reset();
  if (musicEnabled && !_muted && level !== playingTrack) prepareNextTrack(level);
}

function selectMap(index) {
  if (state !== "title" || panel !== "maps" || index === selectedMap) return;
  lastMap = index;
  saved.set("map", index);
  loadMission(index);
  menuLabels();
  sound(340, 0.09, "sine", 520);
}

function initSetup() {
  $("title").addEventListener("pointermove", (e) => {
    pointer.set((e.clientX * 2) / innerWidth - 1, 1 - (e.clientY * 2) / innerHeight);
  });
  const campaign = $("campaign");
  campaign.onclick = () => selectMap(campaign.mission);
  $("newChapter").onclick = () => {
    lastMap = PROTOCOL;
    setPanel("maps");
  };
  $("chapterThree").onclick = () => {
    lastMap = COMMUNITY;
    setPanel("maps");
  };
  $("changeChapter").onclick = () => selectMap(isProtocol(selectedMap) ? CAMPAIGN : PROTOCOL);
  $("chapterThreeTab").onclick = () => selectMap(isCommunity(selectedMap) ? CAMPAIGN : COMMUNITY);
  $("nextChapter").onclick = () => {
    lastMap = selectedMap === PROTOCOL ? COMMUNITY : PROTOCOL;
    returnToMenu("maps");
    $("mapDeploy").click();
  };
  zones.forEach(({ name, color }, i) => {
    const button = document.createElement("button");
    const number = document.createElement("span");
    const img = document.createElement("img");
    img.alt = "";
    img.src = thumbnails[i];
    number.textContent = mapNumber(chapterLocalZone(i));
    button.mission = i;
    button.style.setProperty("--district", color);
    button.append(img, number, name);
    button.onclick = () => selectMap(i);
    allMaps.push(button);
    $("mapList").append(button);
  });
  $("openMaps").onclick = () => setPanel("maps");
  $("reportMaps").onclick = () => returnToMenu("maps");
  $("mapsBack").onclick = () => setPanel("");
  $("openSettings").onclick =
    $("pauseSettings").onclick =
    $("mapSettings").onclick =
      () => setPanel("settings");
  $("settingsBack").onclick = $("done").onclick = () => setPanel(settingsParent);
  initSettings();
  refreshSetup();
}

// Panels sit above the title or pause screen. Opening one never advances the simulation.
function setPanel(next, freshRun = false) {
  if (next === "maps" && state !== "title") return;
  if (next === "settings" && panel !== "settings") {
    settingsParent = panel;
    showSettingsTab("gameplay");
    refreshDifficulty();
  }
  panel = next;
  if (panel !== "settings") previewMusic = false;
  if (state === "title") {
    const mission = browsingMaps() ? lastMap : CAMPAIGN;
    if (freshRun || mission !== selectedMap) loadMission(mission);
  }
  for (const name of ["title", "paused", "maps", "settings"]) {
    $(name).classList.toggle("show", name === (panel || state));
  }
  if (panel) $(panel).scrollTop = 0;
  document.activeElement?.blur();
  menuLabels();
  updateMusic();
}
function returnToMenu(destination = "") {
  show("title");
  setPanel(destination, true);
}

function menuKey(e) {
  const code = e.code;
  if (state !== "title" && state !== "paused") return false;
  const activate = code === "Space" || code === "Enter";
  if (activate && e.target?.tagName === "BUTTON") return false;
  if (panel && (code === "Escape" || code === "KeyP")) {
    setPanel(panel === "settings" ? settingsParent : "");
  } else if (code === "KeyB" && state === "title" && panel !== "settings") {
    $(panel === "maps" ? "changeChapter" : "newChapter").click();
  } else if (code === "KeyC" && state === "title" && panel !== "settings") {
    $(panel === "maps" ? "chapterThreeTab" : "chapterThree").click();
  } else if (code === "KeyO" && panel !== "settings") {
    setPanel("settings");
  } else if (code === "KeyL" && state === "title" && !panel) {
    setPanel("maps");
  } else if (panel === "maps") {
    if (activate) $("mapDeploy").click();
    else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(code)) {
      const delta = code === "ArrowLeft" || code === "ArrowUp" ? -1 : 1;
      const n = mapButtons.length;
      const next = mapButtons[(mapButtons.findIndex((b) => b.mission === selectedMap) + delta + n) % n];
      next.click();
      document.activeElement?.blur();
      next.scrollIntoView?.({ block: "nearest" });
    } else return code === "Slash";
  } else if (panel === "settings") {
    if (code === "ArrowLeft" || code === "ArrowRight") {
      const direction = code === "ArrowRight" ? 1 : -1;
      if (e.target?.tagName === "INPUT") return false;
      showSettingsTab(
        settingsTabs[
          (settingsTabs.indexOf(settingsTab) + direction + settingsTabs.length) % settingsTabs.length
        ],
      );
      document.activeElement?.blur();
    } else if (activate && e.target?.tagName !== "INPUT") setPanel(settingsParent);
    else return code === "Slash" || activate;
  } else if (state === "title" && (code === "ArrowDown" || code === "ArrowUp")) {
    const buttons = ["deploy", "newChapter", "chapterThree", "openMaps", "openSettings", "openControls"].map($);
    const current = Math.max(0, buttons.indexOf(e.target));
    buttons[(current + (code === "ArrowDown" ? 1 : buttons.length - 1)) % buttons.length].focus();
  } else return false;
  return true;
}
