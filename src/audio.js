// Roots and lead notes are MIDI pitches. Grids are sixteenth-note positions.
// All 12 maps have distinct modern electronic arrangements synthesized offline
// with resonant SVF filtering, stereo unison synths, kick sidechain pumping,
// tempo-synced ping-pong delay and a seamless loop-wrapping stereo hall reverb.
const tracks = [
  {
    name: "Night Shift",
    bpm: 144,
    style: "synthwave",
    roots: [30, 26, 33, 28],
    minor: [true, false, false, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 12],
    bass: [0, 2, 3, 5, 6, 8, 10, 11, 13, 14],
    bassVoice: "sub",
    padVoice: "supersaw",
    leadVoice: "lead",
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    motif: [
      [0, 73, 3],
      [3, 69, 2],
      [6, 66, 3],
      [10, 69, 2],
      [12, 73, 3.5],
    ],
    motifB: [
      [0, 76, 3],
      [4, 74, 2.5],
      [7, 73, 4],
      [12, 71, 3],
    ],
    cutBase: 1450,
    reverb: 0.34,
  },
  {
    name: "Refraction",
    bpm: 162,
    style: "dnb",
    roots: [35, 31, 26, 33],
    minor: [true, false, false, false],
    kicks: [0, 10],
    snares: [4, 12],
    claps: [12],
    bass: [0, 3, 6, 10, 14],
    bassVoice: "reese",
    padVoice: "pad",
    leadVoice: "glass",
    arpSteps: [0, 3, 6, 8, 11, 14],
    motif: [
      [0, 71, 4],
      [6, 74, 3],
      [10, 78, 3],
      [14, 76, 2],
    ],
    motifB: [
      [0, 73, 3.5],
      [4, 71, 3],
      [8, 69, 4],
      [13, 74, 3],
    ],
    cutBase: 1700,
    reverb: 0.42,
  },
  {
    name: "Paper Suns",
    bpm: 126,
    style: "outrun",
    roots: [33, 29, 36, 31],
    minor: [true, false, false, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 12],
    bass: [0, 2, 4, 6, 8, 10, 12, 14],
    bassVoice: "sub",
    padVoice: "pad",
    leadVoice: "glass",
    arpSteps: [0, 3, 6, 9, 12, 14],
    motif: [
      [0, 72, 3],
      [3, 76, 3],
      [7, 79, 4],
      [12, 76, 3],
    ],
    motifB: [
      [0, 77, 3.5],
      [4, 76, 2.5],
      [8, 72, 3.5],
      [12, 69, 3.5],
    ],
    cutBase: 1550,
    reverb: 0.4,
    swing: 0.08,
  },
  {
    name: "Iron Rain",
    bpm: 138,
    style: "industrial",
    roots: [28, 28, 29, 26],
    minor: [true, true, false, true],
    kicks: [0, 3, 6, 8, 11, 14],
    snares: [4, 12],
    claps: [4, 12, 15],
    bass: [0, 2, 3, 6, 8, 10, 11, 14],
    bassVoice: "acid",
    padVoice: "supersaw",
    leadVoice: "darklead",
    arpSteps: [0, 2, 5, 8, 10, 13],
    motif: [
      [0, 64, 3],
      [4, 67, 2.5],
      [7, 65, 3],
      [11, 64, 4],
    ],
    motifB: [
      [0, 71, 3],
      [3, 69, 2.5],
      [6, 67, 3.5],
      [10, 64, 4.5],
    ],
    cutBase: 1280,
    reverb: 0.3,
  },
  {
    name: "Polar Drift",
    bpm: 150,
    style: "trance",
    roots: [25, 33, 28, 35],
    minor: [true, false, false, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 12],
    bass: [1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15],
    bassVoice: "sub",
    padVoice: "pad",
    leadVoice: "lead",
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    motif: [
      [0, 73, 4],
      [4, 76, 3.5],
      [8, 80, 4.5],
      [13, 76, 3],
    ],
    motifB: [
      [0, 81, 4],
      [4, 80, 3],
      [8, 76, 4],
      [12, 73, 4],
    ],
    cutBase: 1850,
    reverb: 0.48,
  },
  {
    name: "Petal Static",
    bpm: 118,
    style: "garage",
    roots: [26, 29, 34, 33],
    minor: [true, false, false, true],
    kicks: [0, 6, 10],
    snares: [4, 12],
    claps: [4, 12, 14],
    bass: [0, 3, 6, 10, 13],
    bassVoice: "reese",
    padVoice: "pad",
    leadVoice: "glass",
    arpSteps: [1, 4, 7, 10, 13],
    motif: [
      [0, 74, 3.5],
      [4, 77, 3],
      [8, 81, 4],
      [13, 79, 2.5],
    ],
    motifB: [
      [0, 77, 3.5],
      [4, 74, 3],
      [8, 72, 3.5],
      [12, 69, 3.5],
    ],
    cutBase: 1480,
    reverb: 0.45,
    swing: 0.16,
  },
  {
    name: "Last Train",
    bpm: 174,
    style: "neuro",
    roots: [31, 31, 27, 29],
    minor: [true, true, false, false],
    kicks: [0, 10],
    snares: [4, 12],
    claps: [4, 12],
    bass: [0, 2, 6, 8, 10, 13, 15],
    bassVoice: "reese",
    padVoice: "supersaw",
    leadVoice: "darklead",
    arpSteps: [0, 2, 6, 8, 10, 14],
    motif: [
      [0, 67, 3],
      [4, 70, 2.5],
      [8, 74, 3.5],
      [12, 72, 3.5],
    ],
    motifB: [
      [0, 75, 3],
      [4, 74, 2.5],
      [8, 70, 3.5],
      [12, 67, 3.5],
    ],
    cutBase: 1620,
    reverb: 0.32,
  },
  {
    name: "Root Access",
    bpm: 156,
    style: "darksynth",
    roots: [30, 26, 23, 25],
    minor: [true, false, true, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 12],
    bass: [0, 2, 3, 4, 6, 8, 10, 11, 12, 14],
    bassVoice: "acid",
    padVoice: "supersaw",
    leadVoice: "darklead",
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    motif: [
      [0, 66, 3],
      [3, 73, 2.5],
      [6, 71, 3],
      [10, 69, 2.5],
      [13, 73, 3],
    ],
    motifB: [
      [0, 76, 3],
      [4, 73, 2.5],
      [7, 71, 3.5],
      [11, 69, 2.5],
      [14, 66, 2.5],
    ],
    cutBase: 1580,
    reverb: 0.36,
  },
  // Chapter II: Corrupted Omarchy sectors
  {
    name: "Undercity Pulse",
    bpm: 132,
    style: "midtempo",
    roots: [29, 29, 32, 27],
    minor: [true, true, false, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 12],
    bass: [0, 2, 3, 6, 8, 10, 11, 14],
    bassVoice: "reese",
    padVoice: "supersaw",
    leadVoice: "darklead",
    arpSteps: [0, 3, 6, 8, 11, 14],
    motif: [
      [0, 65, 3.5],
      [4, 68, 2.5],
      [7, 70, 3.5],
      [12, 68, 3.5],
    ],
    motifB: [
      [0, 72, 3.5],
      [4, 70, 2.5],
      [8, 68, 3.5],
      [12, 65, 4],
    ],
    cutBase: 1380,
    reverb: 0.38,
    swing: 0.06,
  },
  {
    name: "Bio-Static",
    bpm: 122,
    style: "techno",
    roots: [26, 29, 31, 33],
    minor: [true, false, true, true],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 12],
    bass: [0, 2, 3, 5, 8, 10, 11, 14],
    bassVoice: "acid",
    padVoice: "pad",
    leadVoice: "glass",
    arpSteps: [2, 5, 8, 11, 14],
    motif: [
      [0, 69, 4],
      [5, 74, 3],
      [9, 77, 4],
      [14, 76, 2.5],
    ],
    motifB: [
      [0, 74, 3.5],
      [4, 72, 3],
      [8, 69, 4],
      [12, 67, 3.5],
    ],
    cutBase: 1460,
    reverb: 0.46,
    swing: 0.1,
  },
  {
    name: "Crush Depth",
    bpm: 168,
    style: "dnb",
    roots: [28, 23, 31, 26],
    minor: [true, true, false, false],
    kicks: [0, 10],
    snares: [4, 12],
    claps: [12],
    bass: [0, 3, 6, 10, 13],
    bassVoice: "reese",
    padVoice: "pad",
    leadVoice: "lead",
    arpSteps: [0, 3, 6, 10, 12, 14],
    motif: [
      [0, 76, 4],
      [5, 71, 3.5],
      [9, 67, 4],
      [14, 71, 2.5],
    ],
    motifB: [
      [0, 74, 4],
      [5, 71, 3],
      [9, 69, 4],
      [13, 64, 3.5],
    ],
    cutBase: 1660,
    reverb: 0.48,
  },
  {
    name: "Redshift",
    bpm: 180,
    style: "darksynth",
    roots: [25, 24, 28, 21],
    minor: [true, true, false, false],
    kicks: [0, 4, 8, 12, 14],
    snares: [4, 12],
    claps: [4, 11, 12],
    bass: [0, 2, 4, 6, 8, 10, 12, 14],
    bassVoice: "reese",
    padVoice: "supersaw",
    leadVoice: "darklead",
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    motif: [
      [0, 73, 3],
      [3, 72, 2.5],
      [6, 68, 3],
      [10, 70, 2.5],
      [13, 73, 3],
    ],
    motifB: [
      [0, 76, 3],
      [4, 75, 2.5],
      [7, 73, 3.5],
      [11, 72, 2.5],
      [14, 68, 2.5],
    ],
    cutBase: 1750,
    reverb: 0.36,
  },
  // Chapter III: Community Frontier (9 distinct BPMs & electronic subgenres)
  {
    name: "Nix FM Signal",
    bpm: 128,
    style: "outrun",
    roots: [29, 32, 34, 27],
    minor: [true, false, false, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 10, 12],
    bass: [0, 2, 3, 6, 8, 10, 11, 14],
    bassVoice: "sub",
    padVoice: "supersaw",
    leadVoice: "lead",
    arpSteps: [0, 3, 6, 9, 12, 14],
    motif: [
      [0, 69, 3],
      [3, 72, 2.5],
      [6, 74, 3.5],
      [11, 72, 3.5],
    ],
    motifB: [
      [0, 77, 3.5],
      [4, 74, 2.5],
      [8, 72, 3.5],
      [12, 69, 3.5],
    ],
    cutBase: 1540,
    reverb: 0.36,
    swing: 0.09,
  },
  {
    name: "Agentic Bloom",
    bpm: 136,
    style: "techno",
    roots: [33, 29, 36, 31],
    minor: [true, false, false, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 12, 14],
    bass: [0, 2, 4, 6, 8, 10, 12, 14],
    bassVoice: "acid",
    padVoice: "pad",
    leadVoice: "glass",
    arpSteps: [0, 2, 5, 8, 10, 13],
    motif: [
      [0, 76, 4],
      [5, 79, 3],
      [9, 81, 4],
      [14, 79, 2.5],
    ],
    motifB: [
      [0, 84, 3.5],
      [4, 81, 3],
      [8, 79, 4],
      [12, 76, 3.5],
    ],
    cutBase: 1760,
    reverb: 0.46,
  },
  {
    name: "Sub-Zero Rack",
    bpm: 148,
    style: "trance",
    roots: [26, 29, 31, 24],
    minor: [true, false, true, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 12],
    bass: [1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15],
    bassVoice: "reese",
    padVoice: "pad",
    leadVoice: "lead",
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    motif: [
      [0, 74, 4],
      [4, 77, 3.5],
      [8, 81, 4],
      [13, 77, 3],
    ],
    motifB: [
      [0, 82, 4],
      [4, 81, 3],
      [8, 77, 4],
      [12, 74, 4],
    ],
    cutBase: 1840,
    reverb: 0.48,
  },
  {
    name: "Oma Hyperlaunch",
    bpm: 140,
    style: "outrun",
    roots: [29, 33, 36, 31],
    minor: [false, true, false, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 12, 14],
    bass: [0, 2, 3, 6, 8, 10, 12, 14],
    bassVoice: "sub",
    padVoice: "supersaw",
    leadVoice: "lead",
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    motif: [
      [0, 77, 3.5],
      [4, 81, 3],
      [8, 84, 4],
      [13, 81, 3],
    ],
    motifB: [
      [0, 86, 3.5],
      [4, 84, 3],
      [8, 81, 3.5],
      [12, 77, 4],
    ],
    cutBase: 1820,
    reverb: 0.42,
    swing: 0.06,
  },
  {
    name: "Quantum Arbitrage",
    bpm: 154,
    style: "trance",
    roots: [25, 28, 30, 32],
    minor: [true, false, true, true],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 10, 12],
    bass: [0, 2, 3, 5, 7, 8, 10, 11, 13, 15],
    bassVoice: "reese",
    padVoice: "pad",
    leadVoice: "glass",
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    motif: [
      [0, 73, 3.5],
      [4, 76, 3],
      [8, 80, 3.5],
      [12, 78, 3.5],
    ],
    motifB: [
      [0, 83, 3.5],
      [4, 80, 3],
      [8, 76, 3.5],
      [12, 73, 4],
    ],
    cutBase: 1920,
    reverb: 0.46,
  },
  {
    name: "Sunday Sunrise",
    bpm: 124,
    style: "garage",
    roots: [29, 33, 34, 36],
    minor: [false, true, false, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    claps: [4, 10, 12],
    bass: [0, 3, 6, 8, 11, 14],
    bassVoice: "sub",
    padVoice: "pad",
    leadVoice: "glass",
    arpSteps: [0, 3, 6, 9, 12, 14],
    motif: [
      [0, 77, 4],
      [4, 81, 3.5],
      [8, 84, 4],
      [13, 81, 3],
    ],
    motifB: [
      [0, 86, 4],
      [4, 84, 3.5],
      [8, 81, 3.5],
      [12, 77, 4],
    ],
    cutBase: 1640,
    reverb: 0.48,
    swing: 0.12,
  },
  {
    name: "Red Team Queen",
    bpm: 160,
    style: "darksynth",
    roots: [24, 27, 29, 26],
    minor: [true, false, true, true],
    kicks: [0, 4, 8, 10, 12],
    snares: [4, 12],
    claps: [4, 12, 14],
    bass: [0, 2, 4, 6, 8, 10, 12, 14],
    bassVoice: "acid",
    padVoice: "supersaw",
    leadVoice: "darklead",
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    motif: [
      [0, 72, 3],
      [3, 75, 2.5],
      [6, 77, 3.5],
      [11, 75, 3],
    ],
    motifB: [
      [0, 79, 3],
      [4, 77, 2.5],
      [8, 75, 3],
      [12, 72, 3.5],
    ],
    cutBase: 1860,
    reverb: 0.36,
  },
  {
    name: "Apex Omarchy",
    bpm: 166,
    style: "outrun",
    roots: [31, 34, 36, 33],
    minor: [true, false, false, true],
    kicks: [0, 4, 8, 12, 14],
    snares: [4, 12],
    claps: [4, 11, 12],
    bass: [0, 2, 3, 6, 8, 10, 11, 14],
    bassVoice: "reese",
    padVoice: "supersaw",
    leadVoice: "lead",
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    motif: [
      [0, 74, 3],
      [3, 77, 2.5],
      [6, 79, 3.5],
      [10, 81, 2.5],
      [13, 79, 3],
    ],
    motifB: [
      [0, 82, 3],
      [4, 81, 2.5],
      [8, 79, 3],
      [12, 74, 3.5],
    ],
    cutBase: 1960,
    reverb: 0.4,
  },
  {
    name: "DevSec Overdrive",
    bpm: 170,
    style: "darksynth",
    roots: [28, 26, 23, 25],
    minor: [true, false, true, false],
    kicks: [0, 4, 8, 12, 14],
    snares: [4, 12],
    claps: [4, 11, 12],
    bass: [0, 2, 3, 6, 8, 10, 12, 14],
    bassVoice: "reese",
    padVoice: "supersaw",
    leadVoice: "darklead",
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    motif: [
      [0, 71, 3],
      [3, 74, 2.5],
      [6, 76, 3],
      [10, 74, 2.5],
      [13, 71, 3],
    ],
    motifB: [
      [0, 78, 3],
      [4, 76, 2.5],
      [7, 74, 3.5],
      [11, 71, 2.5],
      [14, 69, 2.5],
    ],
    cutBase: 1780,
    reverb: 0.38,
  },
];

// Rendered into a 16-bar seamless stereo loop off the UI thread.
const musicRate = 32000,
  musicTempo = 144,
  musicBars = 16;
let musicEnabled = saved.get("music", true),
  musicBus,
  musicSource,
  musicBuffer,
  shotBank,
  shotSamples;

function noiseStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };
}

function composeScore(index = 0) {
  const { sin, exp, tanh, floor, abs, round, min, max } = Math;
  const track = tracks[index];
  const rate = musicRate,
    tickLength = (rate * 60) / track.bpm / 4,
    length = round(tickLength * musicBars * 16);
  const dryL = new Float32Array(length),
    dryR = new Float32Array(length);
  const sideL = new Float32Array(length),
    sideR = new Float32Array(length);
  const delL = new Float32Array(length),
    delR = new Float32Array(length);
  const revL = new Float32Array(length),
    revR = new Float32Array(length);
  const duck = new Float32Array(length);
  duck.fill(1);

  const rand = noiseStream(92813 + 331 * index);
  const cache = new Map();
  const saw = (ph) => 2 * (ph - floor(ph + 0.5));
  const sq = (ph, w = 0.5) => (ph - floor(ph) < w ? 1 : -1);

  // Synthesize rich stereo filtered voices; cached per (name, note, steps, cutBucket).
  function voice(name, note, steps, cut = 1400) {
    const cutKey = round(cut / 220) * 220;
    const id = name + "/" + note + "/" + steps + "/" + cutKey;
    if (cache.has(id)) return cache.get(id);
    const duration = (steps * tickLength) / rate;
    const n = max(16, round(rate * duration));
    const L = new Float32Array(n),
      R = new Float32Array(n);
    const freq = 440 * 2 ** ((note - 69) / 12);
    const invRate = 1 / rate;
    const endFade = rate * 0.015;

    // Two-channel Chamberlin SVF states
    let lpL = 0,
      bpL = 0,
      lpR = 0,
      bpR = 0;
    let ph1 = 0,
      ph2 = 0.17,
      ph3 = 0.43,
      ph4 = 0.71,
      ph5 = 0.89;
    let prevN = 0,
      lpN = 0;

    for (let i = 0; i < n; i++) {
      const t = i * invRate,
        u = i / n;
      const envEnd = min(1, (n - 1 - i) / endFade);
      const wn = rand(),
        wn2 = rand();
      const hpN = wn - prevN;
      prevN = wn;
      let sL = 0,
        sR = 0;

      if (name === "kick") {
        const pitch = 44 + 125 * exp(-t * 48);
        ph1 += pitch * invRate;
        const body = sin(TAU * ph1) * exp(-t * 9.5);
        const sub = sin(TAU * 46 * t) * exp(-t * 6.5) * 0.45;
        const click = (hpN * 0.55 + sin(TAU * 1350 * t) * 0.45) * exp(-t * 210);
        sL = sR = tanh(1.85 * (body + sub) + click * 0.65);
      } else if (name === "snare") {
        // Punchy snare body + wide stereo cyberpunk gated-reverb burst
        const body = sin(TAU * (175 * t + 1.8 * (1 - exp(-t * 85)))) * exp(-t * 24);
        const crack = (hpN * 0.65 + wn * 0.35) * exp(-t * 32);
        const gate = t < 0.16 ? 0.52 * exp(-t * 4.5) : 0.52 * exp(-0.72 - (t - 0.16) * 32);
        lpL += 0.34 * (wn - lpL);
        lpR += 0.34 * (wn2 - lpR);
        sL = tanh(body * 0.85 + crack * 0.95 + lpL * gate);
        sR = tanh(body * 0.85 + crack * 0.95 + lpR * gate);
      } else if (name === "clap") {
        const burst =
          exp(-abs(t - 0.0) * 190) +
          0.85 * exp(-abs(t - 0.011) * 185) +
          0.75 * exp(-abs(t - 0.023) * 180) +
          0.65 * exp(-max(0, t - 0.032) * 26);
        lpL += 0.28 * (wn - lpL);
        lpR += 0.28 * (wn2 - lpR);
        sL = (wn - lpL * 0.7) * burst * 0.72;
        sR = (wn2 - lpR * 0.7) * burst * 0.72;
      } else if (name === "hat" || name === "open" || name === "crash") {
        // Authentic TR-808 6-oscillator metallic inharmonic cluster
        const base = name === "crash" ? 265 : 318;
        const m =
          (sq(t * base) +
            sq(t * base * 1.447) +
            sq(t * base * 1.617) +
            sq(t * base * 1.926) +
            sq(t * base * 2.503) +
            sq(t * base * 2.664)) *
          0.16;
        const decay = name === "crash" ? exp(-t * 2.4) : exp(-t * (name === "hat" ? 68 : 13));
        const rawL = m * 0.55 + wn * 0.45;
        const rawR = m * 0.55 + wn2 * 0.45;
        lpL += 0.52 * (rawL - lpL);
        lpR += 0.52 * (rawR - lpR);
        sL = (rawL - lpL) * decay;
        sR = (rawR - lpR) * decay;
      } else if (name === "tom") {
        const p = freq * (1 + 0.75 * exp(-t * 24));
        ph1 += p * invRate;
        sL = sR = tanh(1.4 * sin(TAU * ph1) + 0.18 * wn * exp(-t * 60)) * exp(-t * 10);
      } else if (name === "sub") {
        ph1 += freq * invRate;
        ph2 += freq * 1.004 * invRate;
        const raw = sin(TAU * ph1) * 0.85 + saw(ph2) * 0.48;
        const f = min(0.75, (2 * sin(PI * min(cut * (0.28 + 1.15 * exp(-t * 18)), rate * 0.4) * invRate)));
        lpL += f * (raw - lpL);
        const env = min(1, t * 240) * (0.72 + 0.28 * exp(-t * 12));
        sL = sR = tanh(lpL * 1.65) * env;
      } else if (name === "reese") {
        // Fat detuned cyberpunk / DnB Reese bass with mono sub + stereo growl
        ph1 += freq * invRate;
        ph2 += freq * 0.992 * invRate;
        ph3 += freq * 1.008 * invRate;
        ph4 += freq * 2.005 * invRate;
        const sub = sin(TAU * ph1) * 0.65;
        const inL = sub + (saw(ph2) + 0.7 * saw(ph3) + 0.35 * saw(ph4)) * 0.42;
        const inR = sub + (saw(ph3) + 0.7 * saw(ph2) - 0.35 * saw(ph4)) * 0.42;
        const fc = min(rate * 0.38, cut * (0.35 + 1.1 * exp(-t * 11) + 0.25 * sin(TAU * 2.5 * t)));
        const f = 2 * sin(PI * fc * invRate);
        const q = 0.58;
        bpL += f * (inL - lpL - q * bpL);
        lpL += f * bpL;
        bpR += f * (inR - lpR - q * bpR);
        lpR += f * bpR;
        const env = min(1, t * 180) * (0.8 + 0.2 * exp(-t * 10));
        sL = tanh(lpL * 1.65) * env;
        sR = tanh(lpR * 1.65) * env;
      } else if (name === "acid") {
        ph1 += freq * invRate;
        ph2 += freq * 0.5 * invRate;
        const raw = saw(ph1) * 0.75 + sq(ph2, 0.35) * 0.38;
        const fc = min(rate * 0.38, cut * (0.24 + 2.1 * exp(-t * 17)));
        const f = 2 * sin(PI * fc * invRate);
        const q = 0.32;
        bpL += f * (raw - lpL - q * bpL);
        lpL += f * bpL;
        const env = min(1, t * 300) * exp(-u * 1.1);
        sL = sR = tanh(lpL * 1.9) * env;
      } else if (name === "pad") {
        // Lush 5-voice stereo analog Juno string pad
        const vib = 1 + 0.0025 * sin(TAU * 4.2 * t);
        ph1 += freq * 0.991 * vib * invRate;
        ph2 += freq * 0.997 * invRate;
        ph3 += freq * 1.003 * invRate;
        ph4 += freq * 1.009 * vib * invRate;
        ph5 += freq * 0.5 * invRate;
        const inL = (saw(ph1) + saw(ph2) * 0.8 + saw(ph3) * 0.5 + sin(TAU * ph5) * 0.55) * 0.36;
        const inR = (saw(ph4) + saw(ph3) * 0.8 + saw(ph2) * 0.5 + sin(TAU * ph5) * 0.55) * 0.36;
        const fc = min(rate * 0.36, cut * (0.55 + 0.45 * sin(PI * u)));
        const f = 2 * sin(PI * fc * invRate);
        lpL += f * (inL - lpL);
        lpR += f * (inR - lpR);
        const env = min(1, t / 0.24) * (1 - 0.35 * u);
        sL = lpL * env;
        sR = lpR * env;
      } else if (name === "supersaw") {
        // Wide detuned analog synthwave brass/chord stack
        ph1 += freq * 0.988 * invRate;
        ph2 += freq * 0.995 * invRate;
        ph3 += freq * 1.0 * invRate;
        ph4 += freq * 1.005 * invRate;
        ph5 += freq * 1.012 * invRate;
        const inL = (saw(ph1) + saw(ph2) + saw(ph3) * 0.7 + saw(ph4) * 0.5) * 0.3;
        const inR = (saw(ph5) + saw(ph4) + saw(ph3) * 0.7 + saw(ph2) * 0.5) * 0.3;
        const fc = min(rate * 0.38, cut * (0.42 + 1.45 * exp(-t * 5.2)));
        const f = 2 * sin(PI * fc * invRate);
        const q = 0.65;
        bpL += f * (inL - lpL - q * bpL);
        lpL += f * bpL;
        bpR += f * (inR - lpR - q * bpR);
        lpR += f * bpR;
        const env = min(1, t * 45) * exp(-u * 1.35);
        sL = tanh(lpL * 1.25) * env;
        sR = tanh(lpR * 1.25) * env;
      } else if (name === "pluck") {
        // Warm Moog-style filtered analog pluck (zero chiptune harshness)
        ph1 += freq * 0.996 * invRate;
        ph2 += freq * 1.004 * invRate;
        const inL = (saw(ph1) + 0.6 * sq(ph2, 0.35)) * 0.5;
        const inR = (saw(ph2) + 0.6 * sq(ph1, 0.35)) * 0.5;
        const fc = min(rate * 0.38, cut * (0.2 + 2.3 * exp(-t * 22)));
        const f = 2 * sin(PI * fc * invRate);
        const q = 0.55;
        bpL += f * (inL - lpL - q * bpL);
        lpL += f * bpL;
        bpR += f * (inR - lpR - q * bpR);
        lpR += f * bpR;
        const env = min(1, t * 420) * exp(-t * 7.5);
        sL = lpL * env;
        sR = lpR * env;
      } else if (name === "lead" || name === "darklead") {
        const dark = name === "darklead";
        const vib = 1 + (dark ? 0.004 : 0.0055) * sin(TAU * 5.4 * t) * min(1, t * 3.5);
        ph1 += freq * 0.994 * vib * invRate;
        ph2 += freq * 1.006 * vib * invRate;
        ph3 += freq * 0.5 * invRate;
        const inL = (saw(ph1) + 0.75 * sq(ph2, dark ? 0.28 : 0.44) + (dark ? 0.55 * saw(ph3) : 0.25 * sin(TAU * ph3))) * 0.42;
        const inR = (saw(ph2) + 0.75 * sq(ph1, dark ? 0.28 : 0.44) + (dark ? 0.55 * saw(ph3) : 0.25 * sin(TAU * ph3))) * 0.42;
        const fc = min(rate * 0.4, cut * (dark ? 0.55 + 1.8 * exp(-t * 10) : 0.48 + 1.55 * exp(-t * 7.5)));
        const f = 2 * sin(PI * fc * invRate);
        const q = dark ? 0.4 : 0.56;
        bpL += f * (inL - lpL - q * bpL);
        lpL += f * bpL;
        bpR += f * (inR - lpR - q * bpR);
        lpR += f * bpR;
        const env = min(1, t * 140) * (0.78 + 0.22 * exp(-t * 9)) * exp(-u * 0.85);
        const drive = dark ? 2.1 : 1.3;
        sL = tanh(lpL * drive) * env;
        sR = tanh(lpR * drive) * env;
      } else if (name === "glass") {
        // Warm cinematic chorus electric-piano / synth keys
        const fm = 0.95 * exp(-t * 14) * sin(TAU * freq * 2 * t);
        ph1 += freq * 0.998 * invRate;
        ph2 += freq * 1.002 * invRate;
        const inL = sin(TAU * ph1 + fm) * 0.75 + sin(TAU * ph1 * 2) * 0.2 * exp(-t * 8);
        const inR = sin(TAU * ph2 + fm) * 0.75 + sin(TAU * ph2 * 2) * 0.2 * exp(-t * 8);
        const env = min(1, t * 280) * exp(-u * 2.1);
        sL = inL * env;
        sR = inR * env;
      } else if (name === "riser") {
        const fc = 180 + 4600 * u ** 2.6;
        const f = min(0.85, 2 * sin(PI * fc * invRate));
        lpN += f * (wn - lpN);
        ph1 += (110 + 420 * u * u) * invRate;
        const sweep = (lpN * 0.75 + saw(ph1) * 0.28) * u * u;
        sL = sweep * (0.85 + 0.15 * sin(TAU * 3 * t));
        sR = sweep * (0.85 - 0.15 * sin(TAU * 3 * t));
      }
      L[i] = sL * envEnd;
      R[i] = sR * envEnd;
    }
    const pair = [L, R];
    cache.set(id, pair);
    return pair;
  }

  // Stamp onto dry or sidechained bus + optional delay & reverb sends (loop-wrapped).
  function place(at, type, level, note = 0, span = 2, pan = 0, bus = "side", cut = 1400, delSend = 0, revSend = 0) {
    const [L, R] = voice(type, note, span, cut);
    const gl = level * (1 - pan * 0.5),
      gr = level * (1 + pan * 0.5);
    const outL = bus === "dry" ? dryL : sideL,
      outR = bus === "dry" ? dryR : sideR;
    let k = ((round(at * tickLength) % length) + length) % length;
    for (let i = 0; i < L.length; i++) {
      const vl = gl * L[i],
        vr = gr * R[i];
      outL[k] += vl;
      outR[k] += vr;
      if (delSend) {
        delL[k] += vl * delSend;
        delR[k] += vr * delSend;
      }
      if (revSend) {
        revL[k] += vl * revSend;
        revR[k] += vr * revSend;
      }
      if (++k === length) k = 0;
    }
    // Kick triggers tight modern sidechain compression on synth & bass bus
    if (type === "kick") {
      const duckLen = round(rate * 0.185);
      let d = ((round(at * tickLength) % length) + length) % length;
      for (let i = 0; i < duckLen; i++) {
        const u = i / duckLen;
        const g = 0.36 + 0.64 * (u * u * (3 - 2 * u));
        if (g < duck[d]) duck[d] = g;
        if (++d === length) d = 0;
      }
    }
  }

  // 16-bar studio electronic song arc: Intro (0-3) -> Build (4-7) -> Drop (8-11) -> Peak (12-15)
  for (let b = 0; b < musicBars; b++) {
    const start = b * 16,
      j = b % 4,
      root = track.roots[j],
      minor = track.minor[j];
    const triad = [root + 24, root + 24 + (minor ? 3 : 4), root + 31];
    const seventh = root + 24 + (minor ? 10 : 11);
    const fill = j === 3,
      dropBar = b === 0 || b === 8,
      breakBar = b === 7 || b === 15;
    // Four-stage macro filter curve keeps voice cache compact while evolving across sections
    const barBright = b < 4 ? 0.78 : b < 8 ? 0.96 : b < 12 ? 1.16 : 1.32;
    const cut = track.cutBase * barBright;
    const pos = (step) => start + step + (step % 2 ? track.swing || 0 : 0);

    // Crash cymbal marks bar 1 & bar 9 chorus drop
    if (dropBar) place(start, "crash", 0.24, 0, 12, 0.15, "dry", cut, 0, 0.55);

    // Warm stereo pad / supersaw harmony sustained across each bar
    const padGain = b >= 8 ? 0.155 : 0.125;
    const padNotes = b >= 4 ? [...triad, seventh] : triad;
    padNotes.forEach((n, k) =>
      place(
        start,
        track.padVoice,
        padGain,
        n,
        track.padVoice === "pad" ? 16 : 8,
        (k - 1.5) * 0.35,
        "side",
        cut * 0.85,
        0,
        0.48,
      ),
    );
    if (track.padVoice === "supersaw" && b >= 4 && !breakBar)
      triad.forEach((n, k) => place(pos(6), "supersaw", 0.11, n, 4.5, (k - 1) * 0.4, "side", cut, 0.25, 0.35));

    // Drums & bass groove
    for (let i = 0; i < 16; i++) {
      const at = pos(i);
      if (track.kicks.includes(i) && !(breakBar && i >= 10))
        place(at, "kick", 0.64, 0, 3.2, 0, "dry");
      if (track.snares.includes(i) && !(breakBar && i === 12 && b === 7))
        place(at, "snare", 0.44, 0, 3.5, 0, "dry", 2000, 0, 0.45);
      if (track.claps.includes(i) && b >= 4)
        place(at, "clap", 0.22, 0, 2.2, i % 8 ? -0.2 : 0.2, "dry", 2000, 0, 0.38);
      // Shimmering 808 hi-hat groove with ghost accents
      if (i % 4 === 2) place(at, "open", 0.125, 0, 2.8, -0.22, "dry", 2000, 0, 0.18);
      else if (i % 2 === 0 || b >= 4)
        place(at, "hat", i % 2 ? 0.058 : 0.095, 0, 0.9, i % 4 ? 0.28 : -0.24, "dry");
      // Ghost DnB snare rolls for breakbeat tracks
      if ((track.style === "dnb" || track.style === "neuro") && (i === 7 || i === 9) && b >= 2)
        place(at, "snare", 0.14, 0, 1.5, i === 7 ? -0.3 : 0.3, "dry", 1800, 0, 0.2);

      // Driving filtered bassline
      if (track.bass.includes(i) && !(breakBar && i >= 12)) {
        const oct = i === 14 || (b % 2 && i === 7) ? 12 : 0;
        place(at, track.bassVoice, 0.36, root + oct, track.bassVoice === "reese" ? 2.4 : 1.7, 0, "side", cut * 0.92);
      }

      // Analog Moog pluck arpeggio enters on build & chorus
      if (b >= 4 && track.arpSteps.includes(i) && !(breakBar && i >= 12)) {
        const arpNote = triad[(i + b) % 3] + (i % 4 === 2 ? 12 : 0);
        place(at, "pluck", b >= 8 ? 0.145 : 0.115, arpNote, 1.8, i % 4 ? 0.42 : -0.42, "side", cut * 1.15, 0.42, 0.26);
      }

      // Resonant synth tom fills at phrase endings
      if (fill && i >= 12) {
        const tomPitch = 52 - (i - 12) * 3;
        place(at, "tom", 0.22 + (i - 12) * 0.04, tomPitch, 2.2, ((i - 12) / 3 - 0.5) * 0.85, "dry", 2000, 0, 0.35);
      }
    }

    // Expressive stereo synth lead enters in chorus drop (bars 8-15) + teaser on bars 4-7
    const phrase = j % 2 === 0 ? track.motif : track.motifB;
    if (b >= 4) {
      const fullLead = b >= 8;
      for (const [step, pitch, dur] of phrase) {
        if (!fullLead && step > 7) continue;
        const boost = b >= 12 && step === 0 ? 12 : 0;
        place(
          pos(step),
          track.leadVoice,
          fullLead ? 0.245 : 0.155,
          pitch + boost,
          dur,
          step % 4 ? 0.22 : -0.22,
          "side",
          cut * (fullLead ? 1.25 : 0.9),
          0.45,
          0.42,
        );
        // High octave counter-harmony in the final 4 peak bars
        if (b >= 12 && step === 0)
          place(pos(step), "glass", 0.12, pitch + 12, dur + 1, -0.35, "side", cut * 1.2, 0.38, 0.52);
      }
    }
    if (fill) place(start + 8, "riser", breakBar ? 0.22 : 0.13, 0, 8, 0, "side", 2400, 0, 0.35);
  }

  // Tempo-synced dotted-eighth stereo ping-pong tape delay (loop-wrapped)
  const delaySamples = round(tickLength * 3);
  let dFiltL = 0,
    dFiltR = 0;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < length; i++) {
      const prev = (i - delaySamples + length) % length;
      dFiltL += 0.35 * (delR[prev] - dFiltL);
      dFiltR += 0.35 * (delL[prev] - dFiltR);
      if (pass === 1) {
        delL[i] += dFiltL * 0.42;
        delR[i] += dFiltR * 0.42;
      }
    }
  }

  // Lush 4-comb stereo hall reverb with HF damping (2-pass seamless loop wrap)
  const wetL = new Float32Array(length),
    wetR = new Float32Array(length);
  const combsL = [1187, 1453, 1741, 2089],
    combsR = [1229, 1499, 1787, 2131];
  for (let c = 0; c < 4; c++) {
    const dL = combsL[c],
      dR = combsR[c],
      fb = 0.72 - c * 0.025;
    const bufL = new Float32Array(dL),
      bufR = new Float32Array(dR);
    let idxL = 0,
      idxR = 0,
      lpL = 0,
      lpR = 0;
    // Prime delay lines with last 0.4s of loop so reverb tails cross bar 0 seamlessly
    const prime = min(length, round(rate * 0.42));
    for (let p = length - prime; p < length; p++) {
      lpL += 0.42 * (bufL[idxL] - lpL);
      bufL[idxL] = revL[p] + lpL * fb;
      if (++idxL === dL) idxL = 0;
      lpR += 0.42 * (bufR[idxR] - lpR);
      bufR[idxR] = revR[p] + lpR * fb;
      if (++idxR === dR) idxR = 0;
    }
    for (let i = 0; i < length; i++) {
      const oL = bufL[idxL];
      lpL += 0.42 * (oL - lpL);
      bufL[idxL] = revL[i] + lpL * fb;
      wetL[i] += oL * 0.26;
      if (++idxL === dL) idxL = 0;
      const oR = bufR[idxR];
      lpR += 0.42 * (oR - lpR);
      bufR[idxR] = revR[i] + lpR * fb;
      wetR[i] += oR * 0.26;
      if (++idxR === dR) idxR = 0;
    }
  }

  // Combine dry drums, kick-sidechained synths/bass, ping-pong delay and hall reverb
  const left = new Float32Array(length),
    right = new Float32Array(length);
  const revMix = track.reverb ?? 0.36;
  for (let i = 0; i < length; i++) {
    const g = duck[i];
    const l = dryL[i] + sideL[i] * g + delL[i] * 0.52 + wetL[i] * revMix;
    const r = dryR[i] + sideR[i] * g + delR[i] * 0.52 + wetR[i] * revMix;
    left[i] = tanh(l * 1.18) * 0.96;
    right[i] = tanh(r * 1.18) * 0.96;
  }
  return [left, right];
}

// Layer transient, pressure wave, metallic snap and offset reflections for
// the fictional VOLT-24. Vary the noise and pitch slightly between pulses.
const shotRate = 44100;
function pulseSound(index) {
  const { sin, exp, tanh, round } = Math;
  const dry = new Float32Array(round(0.46 * shotRate)),
    random = noiseStream(619 + index * 417);
  const tune = 1 + 0.012 * (index - 2);
  let low = 0,
    mid = 0,
    prev = 0;
  for (let i = 0; i < dry.length; i++) {
    const t = i / shotRate,
      hiss = random();
    low += 0.038 * (hiss - low);
    mid += 0.47 * (hiss - mid);
    const crack = (hiss - prev) * 1.44 * exp(-t * 343) + 3.6 * (mid - low) * exp(-t * 62);
    const pressure = sin(TAU * tune * (56 * t + 2.06 * (1 - exp(-t * 78)))) * 1.53 * exp(-t * 29);
    const body = low * (5.8 * exp(-t * 17) + 1.3 * exp(-t * 7));
    const hit = t - 0.044;
    const snap =
      hit < 0
        ? 0
        : (1.24 * (mid - low) + 0.25 * sin(hit * 6527) + 0.12 * sin(hit * 11319)) * exp(-hit * 135);
    const edge = 0.34 * sin(tune * TAU * (315 * t + 10 * (1 - exp(-t * 91)))) * exp(-t * 78);
    dry[i] = tanh(crack + pressure + body + snap + edge) * Math.min(1, (dry.length - 1 - i) / 520);
    prev = hiss;
  }
  return [-1, 1].map((side) => {
    const out = new Float32Array(round(0.73 * shotRate));
    out.set(dry);
    for (const [seconds, gain] of [
      [0.036 + side * 0.004, 0.22],
      [0.081 - side * 0.012, 0.15],
      [0.148 + side * 0.018, 0.09],
      [0.228 - side * 0.023, 0.042],
    ]) {
      const delay = round(seconds * shotRate);
      let echo = 0;
      for (let i = 0; i < dry.length; i++) {
        echo += (dry[i] - echo) * 0.23;
        out[i + delay] += echo * gain;
      }
    }
    for (let i = 0; i < out.length; i++) out[i] = tanh(out[i] * 1.11);
    return out;
  });
}
function stereoBuffer(ctx, channels, rate) {
  const b = ctx.createBuffer(2, channels[0].length, rate);
  channels.forEach((samples, i) => b.getChannelData(i).set(samples));
  return b;
}
function playPulse() {
  if (_muted || _audio?.state !== "running") return;
  if (!shotBank) {
    shotBank = Array.from({ length: 5 }, (_, i) =>
      stereoBuffer(_audio, shotSamples?.[i] ?? pulseSound(i), shotRate),
    );
    shotSamples = null;
  }
  const source = _audio.createBufferSource(),
    gain = _audio.createGain();
  source.buffer = shotBank[shots % shotBank.length];
  source.playbackRate.value = [1, 0.69, 1.36, 0.83][slot] * (0.982 + Math.random() * 0.036);
  gain.gain.value = 0.525;
  source.connect(gain).connect(effectsOutput());
  source.start();
}
let playingTrack = -1,
  preparedTrack = 0;
let pendingWorker = null;
function prepareNextTrack(index) {
  if (index >= tracks.length || typeof Worker === "undefined") return;
  // Render only the next loop off the UI thread. The main thread can still
  // synthesize the track on demand in browsers that restrict blob workers.
  pendingWorker?.terminate();
  let url;
  try {
    const code = [
      "const tracks=" +
        JSON.stringify(tracks) +
        ",TAU=2*Math.PI,PI=Math.PI,musicRate=" +
        musicRate +
        ",musicBars=" +
        musicBars +
        ";",
      noiseStream.toString(),
      composeScore.toString(),
      "const audio=composeScore(" + index + ");postMessage(audio,audio.map(c=>c.buffer));",
    ].join(";");
    url = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
    const job = (pendingWorker = new Worker(url));
    job.onmessage = (event) => {
      if (job === pendingWorker) {
        musicBuffer = event.data;
        preparedTrack = index;
        pendingWorker = null;
      }
      job.terminate();
    };
    job.onerror = () => job.terminate();
  } catch {
    pendingWorker = null;
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
}
function updateMusic() {
  if (!_audio || _audio.state !== "running") return;
  const preview = panel === "settings" && settingsTab === "audio" && previewMusic;
  const playing = musicEnabled && !_muted && (state === "playing" || preview);
  if (!musicSource && !playing) return;
  const changing = playing && level !== playingTrack;
  if (changing) {
    if (musicSource) {
      musicBus.gain.setTargetAtTime(0, _audio.currentTime, 0.19);
      musicSource.stop(_audio.currentTime + 1.12);
    }
    playingTrack = level;
    if (!musicBuffer || preparedTrack !== level) musicBuffer = composeScore(level);
    musicBus = _audio.createGain();
    musicBus.gain.value = 0;
    musicSource = _audio.createBufferSource();
    musicSource.buffer = stereoBuffer(_audio, musicBuffer, musicRate);
    musicBuffer = null;
    musicSource.loop = true;
    musicSource.connect(musicBus).connect(_audio.destination);
    musicSource.start();
    if (!extractionRoof()) prepareNextTrack(level + 1);
  }
  const volume = playing ? (0.3 * musicVolume) / 100 : 0;
  if (musicBus.target === volume) return;
  musicBus.target = volume;
  musicBus.active = playing;
  musicBus.gain.setTargetAtTime(
    volume,
    _audio.currentTime,
    playing ? (changing && level > 0 ? 0.17 : 0.046) : 0.019,
  );
}
function toggleMusic() {
  _unlockSound();
  musicEnabled = !musicEnabled;
  saved.set("music", musicEnabled);
  menuLabels();
  updateMusic();
  if (state === "playing")
    announce(
      musicEnabled
        ? _muted
          ? "MUSIC ON   /   M TO UNMUTE"
          : "MUSIC ON   /   " + tracks[level].name.toUpperCase()
        : "MUSIC OFF",
      1.3,
    );
}
