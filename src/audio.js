// Roots and lead notes are MIDI pitches. Grids are sixteenth-note positions.
// The opening roof keeps the original Night Shift arrangement.
const tracks = [
  { name: "Night Shift", bpm: 144 },
  {
    name: "Refraction",
    bpm: 162,
    roots: [35, 31, 26, 33],
    minor: [true, false, false, false],
    kicks: [0, 3, 7, 10, 14],
    snares: [4, 12],
    bass: [0, 3, 6, 8, 11, 14],
    keys: [2, 5, 8, 10, 14],
    riff: [71, 78, 74, 73, 69, 66, 69, 73, 74, 76],
    voice: "bell",
    chops: [0, 6, 11],
  },
  {
    name: "Paper Suns",
    bpm: 126,
    roots: [33, 29, 36, 31],
    minor: [true, false, false, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 11, 12],
    bass: [0, 2, 5, 6, 10, 13],
    keys: [0, 3, 6, 9, 11, 14],
    riff: [69, 72, 76, 79, 81, 76, 77, 72, 69, 65, 64, 60],
    voice: "pluck",
    chops: [2, 7, 10, 14],
  },
  {
    name: "Iron Rain",
    bpm: 138,
    roots: [28, 28, 29, 26],
    minor: [true, true, false, true],
    kicks: [0, 3, 6, 8, 9, 14],
    snares: [8, 15],
    bass: [0, 1, 3, 6, 10, 11, 14],
    keys: [0, 3, 7, 10],
    riff: [52, 59, 58, 53, 52, 64, 62, 59],
    voice: "grind",
    chops: [0, 8],
  },
  {
    name: "Polar Drift",
    bpm: 150,
    roots: [25, 33, 28, 35],
    minor: [true, false, false, false],
    kicks: [0, 4, 8, 12],
    snares: [4, 12],
    bass: [1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15],
    keys: [0, 2, 5, 8, 10, 13],
    riff: [73, 76, 80, 83, 85, 80, 81, 76, 73, 71, 68, 64],
    voice: "air",
    chops: [0, 7],
  },
  {
    name: "Petal Static",
    bpm: 118,
    roots: [26, 29, 34, 33],
    minor: [true, false, false, true],
    kicks: [0, 6, 9, 11],
    snares: [4, 12],
    bass: [0, 3, 7, 9, 12, 14],
    keys: [0, 3, 5, 10, 14],
    riff: [74, 77, 81, 84, 81, 72, 69, 65, 72, 69],
    voice: "pluck",
    chops: [1, 5, 10, 13],
    swing: 0.19,
  },
  {
    name: "Last Train",
    bpm: 174,
    roots: [31, 31, 27, 29],
    minor: [true, true, false, false],
    kicks: [0, 6, 10, 13],
    snares: [4, 12],
    bass: [0, 2, 6, 7, 8, 10, 13, 15],
    keys: [1, 3, 6, 10, 12, 15],
    riff: [67, 70, 72, 74, 79, 74, 77, 75, 72, 67, 70, 65],
    voice: "grind",
    chops: [2, 6, 9, 15],
  },
  {
    name: "Root Access",
    bpm: 156,
    roots: [30, 26, 23, 25],
    minor: [true, false, true, false],
    kicks: [0, 2, 4, 8, 10, 12, 15],
    snares: [4, 7, 12],
    bass: [0, 3, 4, 6, 8, 11, 12, 14],
    keys: [0, 3, 6, 8, 11, 14],
    riff: [66, 73, 69, 78, 76, 73, 74, 69, 66, 68, 73, 77],
    voice: "lead",
    chops: [0, 3, 6, 10, 14],
  },
];
// Independent motifs for the four territories beyond Kernel Spire.
tracks.push(
  {
    name: "Second Sun",
    bpm: 132,
    roots: [29, 30, 33, 28],
    minor: [true, false, false, false],
    kicks: [0, 3, 6, 10, 13],
    snares: [4, 12],
    bass: [0, 3, 6, 8, 10, 13],
    keys: [0, 3, 7, 10, 14],
    riff: [65, 66, 69, 70, 73, 69, 66, 64, 65],
    voice: "pluck",
    chops: [2, 8, 12],
    swing: 0.13,
  },
  {
    name: "Firefly Waltz",
    bpm: 122,
    roots: [26, 34, 29, 36],
    minor: [true, false, false, false],
    kicks: [0, 5, 8, 11, 14],
    snares: [4, 12],
    bass: [0, 3, 5, 8, 10, 14],
    keys: [2, 5, 8, 11, 14],
    riff: [74, 81, 86, 84, 77, 79, 81, 72, 77, 74],
    voice: "bell",
    chops: [0, 8],
    swing: 0.22,
  },
  {
    name: "Crush Depth",
    bpm: 168,
    roots: [28, 23, 31, 26],
    minor: [true, true, false, false],
    kicks: [0, 6, 10, 13],
    snares: [4, 7, 12],
    bass: [0, 2, 3, 7, 8, 11, 14],
    keys: [1, 5, 7, 11, 15],
    riff: [76, 71, 67, 64, 62, 66, 69, 74, 78, 71],
    voice: "air",
    chops: [3, 6, 11, 14],
  },
  {
    name: "Redshift",
    bpm: 180,
    roots: [25, 24, 28, 21],
    minor: [true, true, false, false],
    kicks: [0, 2, 4, 6, 9, 10, 13, 15],
    snares: [4, 11, 12],
    bass: [0, 3, 5, 7, 8, 12, 14],
    keys: [0, 4, 6, 10, 12, 15],
    riff: [61, 73, 68, 64, 67, 72, 63, 60, 66, 67, 69, 75],
    voice: "grind",
    chops: [0, 4, 8, 10, 12],
  },
);
function arrangeTrack(track, index, place) {
  for (let b = 0; b < musicBars; b++) {
    const start = b * 16,
      j = b % 4,
      root = track.roots[j],
      triad = [root, root + (track.minor[j] ? 3 : 4), root + 7];
    const fill = j === 3,
      drop = b === 7 || b === 15;
    const pos = (step) => start + step + (step % 2 ? track.swing || 0 : 0);
    for (let i = 0; i < 16; i++) {
      const at = pos(i);
      if (track.kicks.includes(i) && !(drop && i > 10)) place(at, "kick", 0.658, 0, 3);
      if (track.snares.includes(i)) place(at, "snare", 0.493, 0, 2.6);
      if (i % 2 === 0 || index === 6 || index === 7 || b % 4 === 2)
        place(at, "hat", i % 2 ? 0.052 : 0.091, 0, 0.7, i % 4 ? 0.28 : -0.2);
      if ((i + index) % 8 === 2) place(at, "open", 0.119, 0, 2.6, -0.25);
      if (track.bass.includes(i) && !(drop && i > 12)) {
        const note = root + (i === 14 || (b % 2 && i === 7) ? 12 : 0);
        place(at, index === 3 || index === 6 ? "grind" : "bass", 0.322, note, index === 4 ? 0.88 : 1.56);
      }
      if (fill && i >= 13) place(at, "snare", 0.126 + 0.075 * (i - 13), 0, 1.36, i % 2 ? -0.38 : 0.38);
    }
    for (const at of track.chops)
      triad.forEach((n, k) =>
        place(pos(at), "chord", 0.121, n + 12, index === 4 ? 8 : 3.75, 0.51 * (k - 1)),
      );
    track.keys.forEach((step, n) => {
      const note =
        track.riff[(n + b * track.keys.length) % track.riff.length] + (b >= 8 && n === 0 ? 12 : 0);
      const pan = n % 2 ? 0.19 : -0.19;
      place(pos(step), track.voice, 0.242, note, index === 4 ? 4.7 : 2.42, pan);
      place(pos(step) + 3, track.voice, 0.075, note, 2.42, -pan * 3);
      if (b >= 4 && b < 12) place(pos(step) + 1, "arp", 0.104, triad[(j + n) % 3] + 24, 2, -pan);
    });
    if (fill) place(start + 8, "rise", 0.148, 0, 8);
  }
}
// Night Shift — a 16-bar instrumental for Rogue Signal, rendered into a looping
// stereo buffer. Musical time is measured in samples and never follows frame rate.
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
  const { sin, exp, tanh, floor, abs, round, min } = Math;
  const rate = musicRate,
    tickLength = (rate * 60) / tracks[index].bpm / 4,
    length = round(tickLength * musicBars * 16);
  const left = new Float32Array(length),
    right = new Float32Array(length);
  const rand = noiseStream(92813 + 331 * index);
  const cache = new Map();
  // Each voice is synthesized once per pitch and articulation.
  function voice(name, note, steps) {
    const id = [name, note, steps].join("/");
    if (cache.has(id)) return cache.get(id);
    const duration = (steps * tickLength) / rate;
    const data = new Float32Array(round(rate * duration));
    const freq = 440 * 2 ** ((note - 69) / 12);
    let last = 0,
      lp = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate,
        unit = t / duration,
        p = TAU * freq * t;
      const white = rand(),
        high = white - last;
      last = white;
      const end = min(1, (data.length - i - 1) / (rate * 0.013));
      let v = 0;
      switch (name) {
        case "kick":
          v =
            tanh(2.4 * sin(TAU * (47 * t + 1.98 * (1 - exp(-t * 63)))) * exp(-t * 12)) +
            0.24 * white * exp(-t * 490);
          break;
        case "snare": {
          const crack =
            exp(-t * 20) + 0.72 * exp(-abs(t - 0.012) * 180) + 0.46 * exp(-abs(t - 0.024) * 190);
          lp += 0.68 * (white - lp);
          v =
            0.58 * sin(TAU * 181 * t + 2.1 * (1 - exp(-93 * t))) * exp(-t * 29) +
            (0.72 * lp + 0.24 * high) * crack;
          break;
        }
        case "hat":
        case "open":
          v = (high * 0.72 + sin(t * 46701) * 0.07) * exp(-t * (name === "hat" ? 88 : 19));
          break;
        case "bass":
          v =
            tanh(
              1.55 * sin(p) +
                0.72 * sin(p * 2 + 0.64 * sin(3 * p)) +
                0.48 * sin(p * 3) +
                0.27 * sin(p * 5),
            ) *
            min(1, t * 330) *
            (0.73 + 0.27 * exp(-t * 36));
          break;
        case "bell":
          v =
            (sin(p + 2.7 * exp(-26 * t) * sin(p * 2.013)) + 0.36 * sin(p * 3.014)) *
            min(1, t * 800) *
            exp(-3.1 * unit);
          break;
        case "pluck":
          v =
            (sin(p) + 0.71 * sin(2 * p) + 0.29 * sin(3 * p) + 0.16 * high * exp(-150 * t)) *
            0.86 *
            min(1, t * 920) *
            exp(-unit * 4);
          break;
        case "air":
          v = (sin(p) + sin(p * 1.006) + 0.55 * sin(p * 1.5)) * 0.52 * min(1, t * 55) * exp(-unit * 2);
          break;
        case "grind":
          v =
            tanh(1.9 * sin(p + 0.82 * sin(p * 2.03)) + 0.48 * sin(p * 0.991) + 0.38 * sin(p * 3)) *
            min(1, t * 360) *
            exp(-unit * 0.86);
          break;
        case "chord":
          v =
            (sin(p) + 0.75 * sin(p * 1.008) + 0.35 * sin(p * 2.003) + 0.25 * sin(p * 3.01)) *
            0.45 *
            exp(-unit * 2.1) *
            min(1, t * 107);
          break;
        case "arp":
          v =
            (sin(p + 1.65 * exp(-32 * t) * sin(p * 2)) + 0.35 * sin(p * 2.006)) *
            0.78 *
            exp(-unit * 4) *
            min(1, t * 850);
          break;
        case "lead": {
          let phase = p + 0.06 * sin(t * 35);
          v =
            tanh(
              (sin(phase) + 0.83 * sin(phase * 0.995) + 0.75 * sin(phase * 1.005)) * 0.8 +
                0.37 * sin(2 * phase) +
                0.33 * sin(3 * phase),
            ) *
            min(1, t * 188) *
            (0.65 + 0.35 * exp(-t * 20));
          break;
        }
        case "rise":
          lp += (0.012 + 0.92 * unit ** 3) * (white - lp);
          v = lp * unit ** 2;
      }
      data[i] = v * end;
    }
    cache.set(id, data);
    return data;
  }
  // Wrap tails around bar one so the delay and cymbals survive the loop seam.
  function place(at, type, level, note = 0, span = 2, pan = 0) {
    const samples = voice(type, note, span);
    const l = level * (1 - pan),
      r = level * (1 + pan);
    let k = round(at * tickLength) % length;
    for (let i = 0; i < samples.length; i++) {
      left[k] += l * samples[i];
      right[k] += r * samples[i];
      if (++k === length) k = 0;
    }
  }
  if (index !== 0) arrangeTrack(tracks[index], index, place);
  else {
    const progression = [
      [30, 33, 37],
      [26, 30, 33],
      [33, 37, 40],
      [28, 32, 35],
    ];
    // F# minor, D, A, E. A call and response comes forward in the second half.
    const hook = [
      [
        [0, 73, 2.4],
        [3, 69, 1.6],
        [6, 66, 3],
        [10, 69, 1.6],
        [12, 73, 3],
      ],
      [
        [0, 76, 3],
        [4, 74, 2],
        [7, 73, 4],
        [13, 69, 2],
      ],
      [
        [0, 69, 2.5],
        [3, 73, 1.8],
        [6, 76, 3],
        [10, 81, 2],
        [13, 80, 2.5],
      ],
      [
        [0, 76, 3],
        [4, 71, 2.5],
        [7, 68, 2],
        [10, 71, 2.6],
        [14, 73, 1.8],
      ],
    ];
    for (let bar = 0; bar < musicBars; bar++) {
      const start = bar * 16,
        chord = progression[bar % 4],
        root = chord[0],
        fill = bar % 4 === 3;
      const breakBar = bar === 7 || bar === 15;
      for (let i = 0; i < 16; i++) {
        const at = start + i;
        if (i % 4 === 0 && (!breakBar || i < 10)) place(at, "kick", 0.66, 0, 3);
        if (i === 4 || i === 12) place(at, "snare", 0.51, 0, 2.5);
        if (fill && i >= 13) place(at, "snare", 0.14 + (i - 13) * 0.082, 0, 1.4, i % 2 ? 0.28 : -0.28);
        if (i % 4 === 2) place(at, "open", 0.133, 0, 1.65, 0.17);
        else if (i % 2 === 0 || bar % 8 >= 4)
          place(at, "hat", 0.092 + (i % 2 ? -0.041 : 0), 0, 0.68, i % 2 ? 0.3 : -0.3);
        if ([1, 2, 5, 7, 9, 10, 13, 15].includes(i) && (!breakBar || i < 13))
          place(
            at,
            "bass",
            i % 4 === 2 ? 0.37 : 0.275,
            root + (i === 7 || i === 15 ? 12 : 0),
            i === 2 || i === 10 ? 1.87 : 0.88,
          );
        if (i % 2 === 0 || (bar >= 4 && bar < 8)) {
          const arp = [0, 2, 1, 2, 0, 1, 2, 1];
          const key = chord[arp[i >> 1]] + 24 + (i % 2 === 1 || i === 6 ? 12 : 0);
          place(at, "arp", bar < 8 ? 0.174 : 0.108, key, 2.1, i % 4 ? 0.36 : -0.36);
          place(at + 3, "arp", 0.045, key, 2.1, i % 4 ? -0.65 : 0.65);
        }
      }
      for (const at of [0, 6, 11])
        chord.forEach((key, i) =>
          place(start + at, "chord", 0.125, key + 12, at === 0 ? 5 : 3.7, (i - 1) * 0.57),
        );
      if (bar >= 8)
        for (const [offset, n, d] of hook[bar % 4]) {
          const pitch = bar >= 12 && offset === 0 ? n + 12 : n;
          place(start + offset, "lead", 0.187, pitch, d);
          place(start + offset + 3, "lead", 0.047, pitch, d, -0.62);
          place(start + offset + 6, "lead", 0.029, pitch, d, 0.62);
        }
      if (fill) place(start + 8, "rise", 0.16, 0, 8);
    }
  }
  for (let i = 0; i < length; i++) {
    left[i] = tanh(left[i] * 1.28);
    right[i] = tanh(right[i] * 1.28);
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
        ",TAU=2*Math.PI,musicRate=" +
        musicRate +
        ",musicBars=" +
        musicBars +
        ";",
      noiseStream.toString(),
      arrangeTrack.toString(),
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
