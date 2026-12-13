// Static detail is baked separately from animated objects, so the physics map
// and interactions continue to use the original surfaces and routes.
function dressLandscape(r) {
  const { root, d } = r;
  const kind = d.kind;
  const club = kind === "sundayclub",
    garden = kind === "biodome",
    dusk = kind === "undercity";
  const extras = group(root),
    haze = group(root);
  const beam = flat(0xffd781, 2.5),
    warm = flat(0xff9029, 3.1),
    cold = flat(0x83efff, 2.45),
    black = standard(0x141a21, 0.36, 0.65),
    steel2 = standard(0x666368, 0.42, 0.58);
  const wood = standard(0x804226, 0.04, 0.76),
    parquet = standard(0xac7243, 0.07, 0.59),
    darkWood = standard(0x43221a, 0.08, 0.73);
  const tint = ivory;
  if (club) {
    const grainMap = texture(256, 128, (x, y) => {
      const k =
        150 +
        rand() * 27 +
        35 * Math.cos(y * 0.85 + 1.6 * Math.sin(x * 0.018 + y * 0.077)) +
        20 * Math.cos(y * 0.26);
      return [k, k * 0.92, k * 0.81, 255];
    });
    wood.map = parquet.map = grainMap;
  }
  const accentLights = [];
  const point = (x, y, z, col, strength, dist) => {
    const lamp = new T.PointLight(col, strength, dist, 1.58);
    lamp.position.set(x, y, z);
    root.add(lamp);
    accentLights.push(lamp);
  };
  if (dusk) {
    point(-5.1, 3.5, 22, 0xffd7ac, 13, 9);
    point(-2, 3, 15, 0x2dbdff, 46, 11);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 22; k++) {
        const X = s * (1.8 + rand() * 44),
          z = -44 - rand() * 34,
          w = 3 + rand() * 6,
          h = 19 + rand() * 57;
        box(extras, black, X, h * 0.5, z, w, h, w);
        box(extras, steel2, X, h, z, w + 0.1, 0.46, w + 0.1);
        const accent = rand() > 0.45 ? cold : warm;
        for (let j = 0; j < h * 0.82; j++)
          for (let n = 0; n < 4; n++)
            if (rand() < 0.38)
              box(
                extras,
                rand() > 0.7 ? beam : accent,
                X + (w * (n - 1.5)) / 5,
                1.16 * j,
                z + w / 2 + 0.05,
                w * 0.128,
                0.26,
                0.05,
              );
        if (k % 2) box(extras, accent, X + w * 0.45, h * 0.67, z + w / 2 + 0.05, 0.16, h * 0.6, 0.06);
        cyl(extras, steel2, X, h + 1, z, 0.072, 2.92);
        orb(extras, warm, X, h + 2.47, z, 0.12);
      }
    }
    for (let az of [6, -13]) {
      for (let k = -6; k <= 6; k++) {
        const X = k * 4.6;
        box(extras, black, X, 10.93, az, 2.29, 0.41, 0.93);
        box(extras, k % 2 ? warm : cold, X, 10.72, az, 1.97, 0.118, 0.89);
        glow(root, k % 2 ? 0xff8533 : 0x49c7ff, X, 10.66, az, 7, 2.4, 0.68);
      }
      for (let k = 0; k < 5; k++) {
        let prev;
        for (let i = 0; i <= 26; i++) {
          const X = -26 + 2 * i,
            Y = 12.5 + 0.22 * k - (3.5 + k * 0.25) * (1 - (X / 26) ** 2);
          const a = V(X, Y, az - 0.31 * k);
          if (prev) rod(extras, black, prev, a, k % 2 ? 0.041 : 0.087, 5);
          prev = a;
        }
      }
    }
    for (let [X, Y, W, D, H] of d.cover) {
      for (const side of [-1, 1]) {
        const zz = Y + side * (D / 2 + 0.035);
        for (let b of [-1, 1]) {
          box(extras, steel2, X + b * W * 0.412, H * 0.5, zz, 0.145, H * 0.9, 0.094);
          for (let t = 0; t < 5; t++) {
            box(extras, black, X + b * W * 0.375, H * (0.18 + 0.055 * t), zz, 0.28, 0.069, 0.064);
          }
          box(extras, warm, X + b * W * 0.33, H * 0.886, zz, 0.46, 0.074, 0.06);
        }
        box(extras, black, X, H * 0.145, zz, W * 0.82, 0.19, 0.067);
        for (let t = -10; t < 11; t++) {
          box(
            extras,
            t % 2 ? steel2 : tint,
            X + (t * 0.11 * W) / 4,
            H * 0.145,
            zz + 0.041,
            0.052,
            0.17,
            0.016,
          ).rotation.z = -0.36;
        }
      }
    }
    for (let k = 0; k < 4; k++) {
      box(extras, black, 2.15, 1.47 + k * 0.162, 17.556, 1.1, 0.083, 0.077);
      box(extras, steel2, 2.15, 1.5 + k * 0.162, 17.601, 1.1, 0.024, 0.04);
      box(extras, k === 0 ? warm : black, 0.25, 2.25 - k * 0.082, 17.597, 0.78, 0.042, 0.023);
    }
    {
      box(extras, black, 2.42, 1.29, 17.594, 1.75, 0.17, 0.052);
      for (let i = 0; i < 12; i++)
        box(extras, i % 3 ? steel2 : warm, 1.66 + i * 0.135, 1.29, 17.626, 0.064, 0.128, 0.025).rotation.z =
          -0.33;
    }

    // One animated surface for the impact ripples, independent of the rain streaks.
    rainRipples(root);
  }
  if (garden) {
    point(0.6, 2.7, 24.3, 0xffbf7b, 10, 7);
    const bio = [0x15392a, 0x184d25, 0x507d1d, 0x6a9726, 0x9ca82e, 0x255d30].map((c) =>
      standard(c, 0.015, 0.69, { side: T.DoubleSide }),
    );
    const bark = standard(0x4e3926, 0.04, 0.93),
      pepper = standard(0xf5531a, 0.14, 0.58),
      ivory2 = standard(0xfff5da, 0.22, 0.4);
    const blade = new T.IcosahedronGeometry(1, 0);
    function palm(x, y, z, r) {
      const q = group(extras, x, y, z);
      for (let j = 0; j < 9; j++) {
        const b = group(q);
        b.rotation.y = j * 2.4;
        const rise = 0.16 + rand() * 0.8,
          length = r * (0.6 + rand() * 0.6),
          bend = rand() * 0.85 + 0.36;
        let prev = V(0, 0, 0);
        for (let k = 1; k <= 5; k++) {
          const f = k / 5,
            v = V(length * f, length * (rise * f - bend * f * f * 0.72), 0);
          rod(b, bio[0], prev, v, 0.012 * r, 4);
          prev = v;
          for (let w of [-1, 1]) {
            const leaflet = mesh(
              b,
              gemGeo,
              bio[((j + k) % 5) + 1],
              v.x,
              v.y,
              v.z + w * length * 0.073,
              length * (0.147 - 0.06 * f),
              r * 0.0092,
              length * 0.059,
            );
            leaflet.rotation.y = -w * (0.85 + rand() * 0.22);
            leaflet.rotation.z = 0.2 - 0.56 * f;
          }
        }
      }
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < 32; k++) {
        const xx = s * (32 + rand() * 7),
          zz = -26 + rand() * 41;
        const h = 4 + rand() * 9;
        const a = V(xx, 0, zz),
          b = V(xx + rand() * 2, h, zz + 0.45);
        rod(extras, bark, a, b, 0.11 + rand() * 0.42, 7);
        for (let n = 0; n < 17; n++) {
          const geo = mesh(
            extras,
            blade,
            bio[Math.floor(rand() * 6)],
            b.x + rand() * 5 - 2.5,
            h + rand() * 4 - 2,
            b.z + rand() * 5 - 2.5,
            1 + rand() * 2.48,
            0.41 + rand() * 1.27,
            1 + rand() * 2.5,
          );
          geo.rotation.z = rand() - 0.5;
        }
      }
      // The tall palms grow from the research planters and not the open ramps.
      for (const [x, z, w, b, h, t] of d.cover) {
        if (Math.sign(x) !== s || t !== 2) continue;
        rod(extras, bark, V(x, h, z), V(x + s * 0.38, h + 2.8, z), 0.17, 7);
        palm(x + s * 0.38, h + 2.8, z, 4.3);
      }
      for (let k = 0; k < 14; k++) {
        const x = s * (5.1 + rand() * 4.8),
          z = 12 + rand() * 11,
          h = 0.49 + rand() * 0.4;
        rod(extras, bark, V(x, 0, z), V(x, h, z), 0.047, 5);
        for (let leaf = 0; leaf < 10; leaf++) {
          const theta = leaf * 2.4,
            off = 0.31 + rand() * 0.52;
          const stem = mesh(
            extras,
            blade,
            bio[leaf % 6],
            x + Math.cos(theta) * off,
            h - 0.36 + rand() * 0.34,
            z + Math.sin(theta) * off,
            off * 0.97,
            0.08,
            0.28,
          );
          stem.rotation.order = "YXZ";
          stem.rotation.y = -theta;
          stem.rotation.z = 0.23 + rand() * 0.53;
        }
        palm(x, h, z, 1.15 + rand() * 1.74);
      }
      for (let i = 0; i < 29; i++) {
        const X = s * (4.75 + rand() * 5.32),
          Z = 12 + rand() * 11.4;
        const h = rand() * 1.6 + 0.75;
        rod(extras, bio[0], V(X, 0, Z), V(X, h, Z), 0.024);
        for (let k = -2; k < 3; k++)
          mesh(
            extras,
            blade,
            k % 2 ? pepper : ivory2,
            X + k * 0.071,
            h + 0.17 * (k % 2),
            Z,
            0.081,
            0.21,
            0.072,
          ).rotation.z = -k * 0.44;
      }
      for (let row = 0; row < 8; row++) {
        const q = group(extras, s * (6.9 + row * 2.55), 21 - row * 1.8, 0);
        box(q, black, 0, 0, 0, 0.11, 0.165, 64);
        for (let k = 0; k < 8; k++) {
          let a = rand() * 5 + 2,
            zz = rand() * 40 - 20;
          rod(q, bio[1], V(0, 0, zz), V(0, -a, zz), 0.048, 4);
          for (let v = 0; v < a; v += 0.24)
            mesh(
              q,
              blade,
              bio[1 + Math.floor(rand() * 4)],
              0.24 * Math.cos(v * 14),
              -v,
              zz,
              0.43,
              0.082,
              0.142,
            ).rotation.z = 0.32 * Math.sin(v * 6);
        }
      }
      for (let k = 0; k < 3; k++) {
        const xx = s * (3.19 - 0.21 * k);
        rod(extras, k === 1 ? ivory2 : wood, V(xx, 0.32, 20), V(xx, 3.55, 10), 0.098);
      }
      for (let xx = 4; xx < 10; xx += 0.48) box(extras, wood, s * xx, 3.05, 10.03, 0.38, 0.54, 0.08);
    }
    for (let k = -6; k <= 6; k++) box(extras, black, k * 1.08, 24.86, 0, 0.12, 0.13, 66);
    for (let k = -35; k <= 31; k += 3) box(extras, black, 0, 25, k, 13, 0.13, 0.14);
    for (let k = 0; k < 112; k++) {
      const X = rand() * 16 - 8,
        Z = rand() * 13 + 14;
      const l = mesh(
        extras,
        blade,
        bio[Math.floor(rand() * 5)],
        X,
        0.03,
        Z,
        0.045 + rand() * 0.11,
        0.016,
        0.042,
      );
      l.rotation.y = TAU * rand();
    }
  }
  if (club) {
    const gold = standard(0xbd7934, 0.62, 0.24);
    const fur = flat(0x432628, 0.72);
    const dot = flat(0xff8a2e, 1.1);
    const mapLight = flat(0xefe7ce, 0.67);
    const led = flat(0xffca68, 1.66);
    const screen = flat(0x0c2928, 0.46);
    // Ceiling
    for (let i = -18; i <= 18; i++) {
      const xx = i * 0.81;
      box(extras, i % 2 ? wood : parquet, xx, 5.376, 33, 0.8, 0.084, 22.2);
      if (i % 5 === 0) box(extras, darkWood, xx, 5.27, 33, 0.29, 0.24, 22.2);
    }
    for (let az = 23.5; az < 40; az += 2.9) {
      box(extras, wood, 0, 5.11, az, 45, 0.34, 0.26);
      for (let xx of [-6.15, 6.15]) {
        if (az > 24) continue;
        box(extras, gold, xx, 4.924, az, 0.4, 0.044, 0.32);
        rod(extras, darkWood, V(xx, 3.3, az), V(xx - Math.sign(xx) * 1.8, 5.15, az), 0.135, 5);
      }
    }
    for (let i = 0; i < 26; i++) {
      const xx = 6 + i * 0.473;
      for (let s of [-1, 1])
        box(extras, i % 4 ? wood : parquet, s * (xx + 0.22), 2.61, 23.29, 0.455, 5.21, 0.12);
    }
    for (let i = 0; i < 5; i++) box(extras, wood, 0, 4.045 + 0.29 * i, 23.315, 12.24, 0.274, 0.191);
    for (let i = 0; i < 3; i++) box(extras, parquet, 0, 4.697 - 0.23 * i, 23.5, 6.3, 0.22, 0.23);
    box(extras, darkWood, 0, 4.45, 23.617, 6.27, 0.735, 0.094);
    stencil(extras, "ALPINE DECK", led, 0, 4.45, 23.71, 0.365);
    for (let s of [-1, 1]) {
      for (let xx of [6.15, 9.6, 13, 16.4]) {
        box(extras, darkWood, s * xx, 2.62, 23.5, 0.36, 5.29, 0.46);
        for (let y of [0.24, 3.84, 4.9]) box(extras, gold, s * xx, y, 23.5, 0.401, 0.114, 0.51);
      }
      for (let i = 0; i < 6; i++) {
        const center = s * (7.88 + 3.4 * i);
        const q = group(extras, center, 1.9, 23.6);
        box(q, black, 0, 0.34, -0.131, 2.92, 2.47, 0.14);
        box(q, flat(0xc3894f, 0.5), 0, 0.35, -0.027, 2.75, 2.3, 0.13);
        for (let n = 0; n < 4; n++) {
          const sign = group(q, (rand() - 0.5) * 0.37, -0.48 + n * 0.54, 0.075 + n * 0.01);
          sign.rotation.z = rand() * 0.1 - 0.05;
          box(sign, mapLight, 0, 0, 0, 1.82, 0.47, 0.012);
          for (let k = 0; k < 7; k++) {
            box(sign, fur, rand() * 1.28 - 0.64, rand() * 0.32 - 0.16, 0.009, 0.32, 0.026, 0.016);
          }
          orb(sign, dot, 0, 0.19, 0.04, 0.046);
        }
        for (let j = 0; j <= 2; j++) box(q, parquet, 0, -1.5 + j * 0.38, 0.04, 3.12, 0.12, 0.6);
      }
    }
    function lamp(x, z, y) {
      const q = group(extras, x, y, z);
      cyl(q, darkWood, 0, (5.25 - y) * 0.5, 0, 0.033, 5.25 - y);
      mesh(q, new T.CylinderGeometry(0.19, 0.465, 0.34, 16), black, 0, 0, 0);
      cyl(q, gold, 0, -0.18, 0, 0.47, 0.06, "y", 16);
      cyl(q, beam, 0, -0.215, 0, 0.452, 0.034, "y", 16);
      orb(q, beam, 0, -0.24, 0, 0.12);
      glow(haze, 0xff8432, x, y - 0.36, z, 2.8, 2.4, 0.82);
    }
    for (let k = -2; k <= 2; k++) lamp(k * 5.15, 27.1, 4.47);
    lamp(-6, 30.4, 4.24);
    lamp(0.46, 30.45, 4.24);
    point(-6, 3.9, 30.4, 0xff973e, 41, 12);
    point(0, 3.82, 29.7, 0xff9d49, 28, 12);
    point(-8, 2.95, 25.7, 0xffb45c, 31, 8);
    point(0, 2.9, 22, 0xdaf7ff, 35, 9);

    const housePlant = [standard(0x4a6a33, 0.02, 0.75), standard(0x637244, 0.02, 0.75)];
    const curtain = standard(0x9e3323, 0.12, 0.86);
    for (let k = 0; k < 45; k++) {
      const x = k * 0.26 - 5.81,
        y = 4.94 - 0.34 * Math.cos(x * 0.26),
        z = 25.4;
      if (k > 0)
        rod(extras, black, V(x, y, z), V(x - 0.26, 4.94 - 0.34 * Math.cos((x - 0.26) * 0.26), z), 0.018);
      if (k % 2 === 0) {
        orb(extras, beam, x, y - 0.073, z, 0.052);
        glow(haze, 0xffb348, x, y - 0.073, z, 0.62, 0.62, 0.49);
      }
    }
    // The lodge keeps its cover. The front is dressed as a workbench.
    box(extras, parquet, 0, 1.35, 26, 4.74, 0.13, 2.33);
    for (let k = 0; k < 23; k++) {
      box(extras, k % 2 ? wood : parquet, (k - 11) * 0.195, 0.67, 27.128, 0.177, 1.28, 0.065);
    }
    for (let x of [-1.4, -0.36, 0.66]) {
      const term = group(extras, x, 1.86, 26.1);
      term.rotation.y = x * 0.18;
      shell(term, mapLight, 0, 0, 0, 0.876, 0.79, 0.69, 0.058);
      box(term, screen, -0.04, 0.023, 0.35, 0.702, 0.61, 0.012);
      for (let i = 0; i < 9; i++) {
        const len = rand() * 0.46 + 0.14;
        box(term, i % 3 ? mint : ice, -0.35 + len * 0.5, 0.23 - i * 0.052, 0.365, len, 0.018, 0.027);
      }
      box(term, black, 0.37, 0, 0.34, 0.05, 0.43, 0.026);
      box(term, black, 0, -0.43, 0.61, 0.87, 0.06, 0.34);
      orb(term, led, 0.36, 0.214, 0.36, 0.031);
    }
    for (let s of [-1, 1]) {
      const a = group(extras, s * 5.74, 0, 23.85);
      for (let n = 0; n < 14; n++) {
        const l = V(0.5 * Math.cos(n * 2.4), 1 + rand() * 1.53, 0.46 * Math.sin(n * 2.4));
        rod(a, wood, V(0, 0.35, 0), l, 0.019);
        for (let k = 0; k < 6; k++) {
          mesh(
            a,
            gemGeo,
            housePlant[k % 2],
            l.x + 0.17 * Math.sin(k * 2.4),
            l.y - 0.12 * k,
            l.z + 0.18 * Math.cos(k * 2.4),
            0.24,
            0.085,
            0.18,
          ).rotation.z = k * 0.6;
        }
      }
      cyl(a, curtain, 0, 0.38, 0, 0.43, 0.76);
    }
    const dec = group(extras, -8.2, 0.57, 35);
    for (let i = 0; i < 5; i++) {
      box(dec, wood, 0, 0.34 * i + 0.18, 0, 1.18, 0.305, 2.4);
      box(dec, gold, 0.603, 0.34 * i + 0.18, 0, 0.02, 0.056, 0.47);
    }
    box(dec, parquet, 0, 1.78, 0, 1.37, 0.12, 2.62);
    for (let n = 0; n < 9; n++) {
      const t = group(dec, rand() * 0.13 - 0.08, 1.873 + 0.068 * n, rand() * 0.16 - 0.3);
      t.rotation.y = rand() - 0.5;
      box(t, [curtain, darkWood, black, parquet][n % 4], 0, 0, 0, 0.74, 0.068, 0.51);
      box(t, mapLight, 0, 0, 0, 0.75, 0.044, 0.514);
    }
    const rug = group(extras, -0.1, 0.016, 31.3);
    box(rug, flat(0x882d23, 0.7), 0, 0, 0, 5.58, 0.016, 7.9);
    const stitch = flat(0xcda061, 0.55);
    for (let s of [-1, 1]) {
      for (let i of [0.08, 0.21, 0.5]) box(rug, stitch, s * (2.77 - i), 0.009, 0, 0.036, 0.01, 7.9);
      for (let i = -13; i <= 13; i++) {
        box(rug, stitch, s * 2.41, 0.013, i * 0.28, 0.153, 0.007, 0.153).rotation.y = 0.785;
      }
    }
    for (let k = -2; k <= 2; k++)
      for (let xx = -2; xx <= 2; xx++) {
        box(rug, xx % 2 ? fur : stitch, 0.82 * xx, 0.013, 1.45 * k, 0.449, 0.003, 0.449).rotation.y = 0.785;
        box(rug, fur, 0.82 * xx, 0.015, 1.45 * k, 0.322, 0.003, 0.322).rotation.y = 0.785;
      }
  }

  if (!dusk && !garden) buildLandmarkDetails(r, extras, haze, point);
  // Retain emissive lamps at every quality, but count only the two closest
  // point sources on Fast so the shader cost stays bounded in busy rooms.
  if (accentLights.length > 2)
    r.floaters.push(() => {
      if (quality === "Fast") {
        const localZ = P.pos.z - roofZ(r.index);
        const dist = (lamp) => (lamp.position.x - P.pos.x) ** 2 + (lamp.position.z - localZ) ** 2;
        accentLights.sort((a, b) => dist(a) - dist(b));
      }
      accentLights.forEach((lamp, i) => (lamp.visible = quality !== "Fast" || i < 2));
    });
  bake(extras);
}
