const settingsTabs = ["gameplay", "display", "audio"];
const presets = ["Fast", "High", "Ultra"],
  presetButtons = [];
const qualityHelp = [
  "Lower resolution and simplified reflections for smoother play.",
  "Detailed shadows and live rooftop reflections at up to 2.25 million pixels.",
  "Live reflections and up to 4 million pixels with extra antialiasing where supported.",
];
if (!presets.includes(quality)) quality = "High";
let settingsTab = "gameplay",
  previewMusic = false;
let invertLook = saved.get("invert", false) === true;
let cameraShake = saved.get("cameraShake", true) !== false;
let fieldOfView = savedChoice("fov", 55, 95, 68);
let musicVolume = savedChoice("musicVolume", 0, 100, 100);
let effectsVolume = savedChoice("effects", 0, 100, 100);
let effectsBus;

function effectsOutput() {
  if (!effectsBus) {
    effectsBus = _audio.createGain();
    effectsBus.gain.value = _muted ? 0 : effectsVolume / 100;
    effectsBus.connect(_audio.destination);
  }
  return effectsBus;
}
function showSettingsTab(tab) {
  settingsTab = tab;
  for (const name of settingsTabs) {
    $(name + "Tab").setAttribute("aria-pressed", String(name === tab));
    $(name + "Options").hidden = name !== tab;
  }
  if (tab !== "audio") previewMusic = false;
  menuLabels();
  updateMusic();
}
function refreshDifficulty() {
  const { hint, damage, wardenDamage } = difficulty();
  const locked = state === "paused";
  $("difficultyHint").textContent = locked
    ? "Difficulty is fixed for this run. Change it from the main menu."
    : hint + " · " + damage + " damage per hit, " + wardenDamage + " from Wardens";
  difficultyButtons.forEach((button, i) => {
    button.setAttribute("aria-pressed", String(i === difficultyIndex));
    button.disabled = locked;
  });
}
function selectDifficulty(index) {
  if (state !== "title" || index === difficultyIndex) return;
  difficultyIndex = index;
  saved.set("difficulty", index);
  refreshSetup();
  sound(310 + index * 90, 0.08, "sine", 510 + index * 100);
}
function setQuality(next) {
  if (next !== quality) {
    quality = next;
    saved.set("quality", quality);
    main.dispose();
    resized();
  }
  menuLabels();
}
function menuLabels() {
  lastSound = _muted;
  const toggle = (id, on) => {
    $(id).textContent = on ? "On" : "Off";
    $(id).setAttribute("aria-pressed", String(on));
  };
  toggle("master", !_muted);
  toggle("music", musicEnabled);
  toggle("invert", invertLook);
  toggle("cameraShake", cameraShake);
  if (_muted || !musicEnabled || !musicVolume) previewMusic = false;
  $("listen").disabled = _muted || !musicEnabled || !musicVolume;
  $("listen").textContent = previewMusic
    ? "■  Stop preview"
    : "▶  Preview  /  " + tracks[level ?? Math.max(0, selectedMap)].name;
  const range = (id, v, display) => {
    $(id).value = String(v);
    $(id + "Value").textContent = display;
    $(id).setAttribute("aria-valuetext", display);
  };
  range("sensitivity", sensitivity, sensitivity.toFixed(2) + "×");
  range("fov", fieldOfView, fieldOfView + "°");
  range("effects", effectsVolume, effectsVolume + "%");
  range("musicVolume", musicVolume, musicVolume + "%");
  if (effectsBus)
    effectsBus.gain.setTargetAtTime(_muted ? 0 : effectsVolume / 100, _audio.currentTime, 0.015);
  presetButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(quality === presets[i])));
  $("qualityHint").textContent = qualityHelp[presets.indexOf(quality)];
}
function applyRange(id, value) {
  if (id === "sensitivity") sensitivity = value;
  if (id === "fov") fieldOfView = value;
  if (id === "effects") effectsVolume = value;
  if (id === "musicVolume") musicVolume = value;
  saved.set(id, value);
  menuLabels();
  if (id === "musicVolume") updateMusic();
}
function resetTab() {
  if (settingsTab === "gameplay") {
    if (state === "title") selectDifficulty(1);
    invertLook = false;
    saved.set("invert", false);
    applyRange("sensitivity", 1);
  } else if (settingsTab === "display") {
    cameraShake = true;
    saved.set("cameraShake", true);
    applyRange("fov", 68);
    setQuality("High");
  } else {
    _muted = false;
    musicEnabled = true;
    saved.set("music", true);
    saved.set("muted", false);
    applyRange("effects", 100);
    applyRange("musicVolume", 100);
  }
}
function initSettings() {
  for (const tab of settingsTabs) $(tab + "Tab").onclick = () => showSettingsTab(tab);
  for (const id of ["sensitivity", "fov", "effects", "musicVolume"]) {
    const input = $(id);
    input.oninput = () => applyRange(id, Number(input.value));
    // Keep native range-key stepping out of the frame's movement bindings.
    input.addEventListener("keydown", (e) => {
      if (e.code.startsWith("Arrow") || ["PageUp", "PageDown", "Home", "End"].includes(e.code))
        e.stopPropagation();
    });
  }
  $("effects").onchange = () => {
    _unlockSound();
    sound(370, 0.1, "sine", 540);
  };
  $("master").onclick = () => {
    _unlockSound();
    _muted = !_muted;
    saved.set("muted", _muted);
    menuLabels();
    updateMusic();
    sound(580, 0.13, "sine", 737);
  };
  $("music").onclick = toggleMusic;
  $("listen").onclick = () => {
    _unlockSound();
    previewMusic = !previewMusic;
    menuLabels();
    updateMusic();
  };
  $("cameraShake").onclick = () => {
    cameraShake = !cameraShake;
    if (!cameraShake) shake = 0;
    saved.set("cameraShake", cameraShake);
    menuLabels();
  };
  $("invert").onclick = () => {
    invertLook = !invertLook;
    saved.set("invert", invertLook);
    menuLabels();
  };
  $("restore").onclick = resetTab;
  function buttons(id, values, items, select) {
    values.forEach((label, i) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.onclick = () => select(i);
      items.push(b);
      $(id).append(b);
    });
  }
  buttons(
    "difficultyList",
    difficulties.map((d) => d.name),
    difficultyButtons,
    selectDifficulty,
  );
  buttons("qualityList", presets, presetButtons, (i) => setQuality(presets[i]));
  showSettingsTab("gameplay");
}
