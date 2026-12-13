// Decorative surfaces stay on top of existing solids or outside the traversable footprint.
// The rain animation runs as a single transparent draw call.
function rainRipples(root) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { clock: tick },
    vertexShader: `varying vec2 xy;
      void main(){xy=position.xy*60.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 xy;uniform float clock;
      void main(){
        vec2 c=floor(xy);float r=fract(sin(dot(c,vec2(19.31,29.77)))*17642.312);
        float a=fract(clock*(.73+r*.84)+r*13.);
        float d=length(fract(xy)-.5-.22*sin(vec2(3.,8.)*r));
        float mask=(1.-smoothstep(.002,.013,abs(d-a*.21)))*pow(1.-a,1.7);
        gl_FragColor=vec4(.37,.66,.91,.58*mask*step(.44,r));
      }`,
  });
  const q = mesh(root, quad, mat, 0, 0.021, 0, 60, 64);
  q.rotation.x = -PI / 2;
}
function buildLandmarkDetails(r, grouped, haze, point) {
  const { kind } = r.d;
  const props = { r, g: grouped, haze, point, hw: arenaHalfW(r.index), hd: arenaHalfD(r.index) };
  const detail = {
    bioserver: serverCanopy,
    vault: seaLife,
    mainframe: fracturedWindows,
    canyon: sediment,
    cryo: coldStorage,
    omadeck: airTerminal,
    chronara: orrery,
    sundayclub: alpine,
    redteam: shipInterior,
    dhh: raceway,
    citadel: sanctum,
  };
  detail[kind](props);
}
function serverCanopy({ r, g, haze, point }) {
  const velvet = standard(0x32293f, 0.13, 0.92),
    moss = standard(0x355142, 0.03, 0.77),
    lumen = flat(0xbaff5e, 1.85),
    blackcap = standard(0x56457c, 0.07, 0.65),
    iris = flat(0xb664fa, 1.15);
  const cap = new T.SphereGeometry(1, 11, 5, 0, TAU, 0, PI / 2);
  const mushroom = (x, z, h, w, k) => {
    const c = k % 3 ? lumen : iris;
    const q = group(g, x, 0, z);
    cyl(q, moss, 0, h * 0.51, 0, 0.13 * w, h, "y", 6);
    mesh(q, cap, blackcap, 0, h, 0, w, w * 0.51, w);
    cyl(q, c, 0, h - 0.022 * w, 0, w, 0.041 * w, "y", 12);
    for (let l = 0; l < 8; l++) {
      const a = (l * TAU) / 8;
      rod(
        q,
        velvet,
        V(0, h - w * 0.47, 0),
        V(0.91 * w * Math.cos(a), h, 0.91 * w * Math.sin(a)),
        0.055 * w,
        4,
      );
      mesh(
        q,
        gemGeo,
        c,
        0.77 * w * Math.cos(a),
        h + 0.32 * w,
        0.77 * w * Math.sin(a),
        w * 0.058,
        w * 0.033,
        w * 0.059,
      );
    }
  };
  // High branching cables and trailing fibers leave the floor and exits clear.
  for (let [x, z, w, b, h] of r.d.cover) {
    for (let k = 0; k < 9; k++) {
      const side = k % 2 ? 1 : -1;
      mushroom(
        x + side * (w * 0.5 + rand() * 0.18),
        z + (rand() - 0.5) * b,
        0.15 + rand() * 0.68,
        0.11 + rand() * 0.28,
        k,
      );
    }
    for (const face of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const x0 = x + (rand() - 0.5) * w * 0.87,
          z0 = z + face * (b * 0.5 + 0.16);
        const len = 0.12 + rand() * h * 0.86;
        const start = V(x0, h, z0),
          end = V(x0 + rand() * 0.46 - 0.23, h - len, z0);
        rod(g, moss, start, end, 0.022, 4);
        for (let j = 0; j < len * 6; j++) {
          const p = start.clone().lerp(end, j / (len * 6)),
            s = j % 2 ? 1 : -1;
          mesh(g, gemGeo, moss, p.x + s * 0.084, p.y, p.z, 0.167, 0.071, 0.051).rotation.z = -s * 0.71;
        }
        mesh(g, gemGeo, i % 2 ? lumen : iris, end.x, end.y, end.z, 0.046, 0.102, 0.043);
      }
    }
    if (h < 3) continue;
    for (let k = 0; k < 7; k++) {
      const a = (TAU * k) / 7,
        dx = Math.cos(a),
        dz = Math.sin(a);
      const start = V(x, h - 0.42, z);
      const end = V(x + dx * 2.9, h + 2.1 + rand() * 2, z + dz * 3.5);
      rod(g, velvet, start, end, 0.178);
      rod(g, iris, start, end.clone().add(V(0, 0.22, 0)), 0.046);
      mesh(g, gemGeo, moss, end.x, end.y, end.z, 2.69, 0.57, 2.47);
      for (let l = 0; l < 5; l++) {
        const p = end.clone().add(V(rand() * 2 - 1, 0, rand() * 2 - 1)),
          length = Math.min(rand() * 3.86 + 0.5, p.y - 3.9);
        cyl(g, velvet, p.x, p.y - length * 0.5, p.z, 0.028, length, "y", 4);
        mesh(g, gemGeo, l % 2 ? iris : lumen, p.x, p.y - length, p.z, 0.068, 0.21, 0.068);
      }
    }
    glow(haze, 0x9cff3d, x, h + 0.9, z, 7.2, 2.5, 0.53);
  }
  for (let k = 0; k < 36; k++) {
    const a = k * 2.4;
    mushroom(Math.cos(a) * 47, Math.sin(a) * 47, 9 + rand() * 19, 3 + rand() * 5, k);
  }
  point(-10, 3, 9, 0x90ff42, 14, 13);
  point(8, 4, -8, 0x9846ff, 36, 16);
}
function seaLife({ r, g, haze, point }) {
  const shellMat = standard(0x294357, 0.41, 0.36),
    backlit = flat(0x9ff3ff, 2.33),
    fish = flat(0x10304d, 0.58),
    coral = standard(0xfa6757, 0.12, 0.7);
  // Moving schools under the transparent ceiling.
  for (let j = 0; j < 4; j++) {
    const school = group(r.root);
    for (let k = 0; k < 58; k++) {
      const x = rand() * 14 - 7,
        y = rand() * 4 - 2,
        z = rand() * 7 - 3.5,
        s = 0.2 + rand() * 0.44;
      mesh(school, gemGeo, fish, x, y, z, s, s * 0.34, s * 0.18);
      mesh(school, gemGeo, fish, x - s, y, z, s * 0.26, s * 0.41, s * 0.084);
      mesh(school, gemGeo, backlit, x + s * 0.58, y, z + s * 0.13, 0.033, 0.04, 0.04);
    }
    bake(school, false);
    r.floaters.push((t) => {
      school.position.set(
        23 * Math.sin(t * 0.094 + j * 1.74),
        14 + j * 1.85 + Math.sin(t * 0.36 + j),
        25 * Math.cos(t * 0.094 + j * 1.74),
      );
      school.rotation.y = t * 0.094 + j * 1.74;
    });
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k < 10; k++) {
      const z = k * 6.7 - 30;
      const q = group(g, s * 30.1, 0, z);
      q.rotation.y = (-s * PI) / 2;
      for (let l = 0; l < 4; l++) cyl(q, shellMat, 0, 1.1 + l * 0.396, 0, 0.158, 6.9, "x");
      for (let i = 0; i < 6; i++) {
        const X = rand() * 6 - 3;
        for (let l = 0; l < 6; l++) {
          const end = V(X + rand() * 1.5 - 0.75, 2.64 + rand() * 2, -0.29);
          rod(q, coral, V(X, 2.04, 0), end, 0.071, 5);
          rod(q, coral, end, end.clone().add(V(0.31, 0.39, 0)), 0.044, 4);
        }
      }
    }
  }
  for (const [x, z, w, b, h] of r.d.cover) {
    for (let s of [-1, 1]) {
      const q = group(g, x, 0, z + s * (b * 0.5 + 0.09));
      const rad = Math.min(w * 0.27, h * 0.31);
      if (h > 2) {
        cyl(q, shellMat, 0, h * 0.52, 0, rad, 0.14, "z", 24);
        cyl(q, backlit, 0, h * 0.52, s * 0.082, rad * 0.81, 0.043, "z", 24);
        for (let k = -2; k <= 2; k++)
          box(q, carbon, k * rad * 0.32, h * 0.52, s * 0.12, 0.045, rad * 1.6, 0.06);
      }
    }
  }
  // Project slow caustics on solid surfaces as well as the glass floor.
  for (const parent of [r.stone, g]) {
    parent.traverse((o) => {
      if (!o.isMesh || !o.material.isMeshStandardMaterial) return;
      const base = o.material;
      if (!r.causticMaterials) r.causticMaterials = new Map();
      if (!r.causticMaterials.has(base)) {
        const wet = base.clone();
        wet.onBeforeCompile = (shader) => {
          finishMetal(shader);
          shader.uniforms.tideTime = tick;
          shader.fragmentShader =
            "uniform float tideTime;\n" +
            shader.fragmentShader.replace(
              "#include <opaque_fragment>",
              `
            vec2 uvw=vPlate.xz+vPlate.y*vec2(.56,.83);
            float a=sin(uvw.x*2.1+sin(uvw.y*1.27+tideTime))+sin(uvw.y*2.85+cos(uvw.x+.68*tideTime));
            outgoingLight+=vec3(.032,.18,.28)*pow(max(0.,1.-abs(a)*.65),9.);
            #include <opaque_fragment>`,
            );
        };
        r.causticMaterials.set(base, wet);
      }
      o.material = r.causticMaterials.get(base);
    });
  }
  point(0, 6, 3, 0x4edfff, 50, 22);
}
function fracturedWindows({ r, g }) {
  const chalk = flat(0xebe8fc, 1.1),
    ash = standard(0xaaa5b7, 0.12, 0.53),
    scar = flat(0xff151b, 2.1);
  // A collapsed desktop surrounds the playfield. Independent plane rotations
  // make the broken edges shift at different speeds while the player moves.
  for (let j = 0; j < 5; j++) {
    const cluster = group(r.root, 0, 9 + j * 2, 0);
    for (let k = 0; k < 17; k++) {
      const a = (TAU * k) / 17 + j * 1.13,
        D = 48 + rand() * 28;
      const q = group(cluster, D * Math.cos(a), rand() * 24 - 9, D * Math.sin(a));
      q.rotation.set(0.32 * (rand() - 0.5), -a - PI / 2, (rand() - 0.5) * 0.94);
      const w = 6 + rand() * 11,
        h = w * (0.45 + rand() * 0.45);
      box(q, k % 4 ? carbon : ash, 0, 0, 0, w, h, 0.26);
      box(q, k % 3 ? chalk : scar, 0, h / 2, 0.146, w, 0.155, 0.06);
      for (let l = 0; l < 3; l++)
        box(q, scar, w * 0.5 - 0.42 - l * 0.41, h * 0.5 - 0.37, 0.18, 0.22, 0.21, 0.08);
      if (k % 3 === 0) glyph(q, scar, 0, 0, 0.22, h * 0.58);
      else
        for (let l = 0; l < 8; l++) {
          const len = w * (0.14 + 0.67 * rand());
          box(q, l % 4 ? chalk : scar, -0.47 * w + len / 2, h * (0.29 - 0.082 * l), 0.16, len, 0.085, 0.04);
        }
    }
    bake(cluster, false);
    r.floaters.push((t) => {
      cluster.rotation.y = t * 0.009 * (j % 2 ? 1 : -1);
      cluster.position.y = 10 + j * 2 + Math.sin(t * 0.57 + j) * 1.32;
    });
  }
  for (let [x, z, w, b, h] of r.d.cover) {
    for (let k = 0; k < 5; k++) {
      const v = (k + 0.5) / 5;
      box(g, k === 3 ? scar : ash, x + (rand() - 0.5) * 0.24, h * v, z, w + 0.035, 0.074, b + 0.032);
    }
  }
}
function sediment({ r, g, hw, hd }) {
  const minerals = [0x9b4a28, 0xb06340, 0x934221, 0xbd7149, 0xd99662].map((c) => standard(c, 0.02, 0.98));
  // The sediment ribbons use local metres across the baked rocks. Vary the grain
  // at two scales so the ledges read both from across the gorge and up close.
  for (const material of minerals)
    material.onBeforeCompile = (shader) => {
      finishMetal(shader);
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
      #include <normal_fragment_maps>
      vec2 plane=vec2(vPlate.x+vPlate.z*.74,vPlate.y);
      vec3 wear=texture2D(wearMap,plane*.038).rgb;
      float bed=plane.y+sin(plane.x*.51)*.08+sin(plane.x*.097)*.6+wear.x*.085;
      float fold=texture2D(wearMap,vec2(plane.x*.001,bed*.033)).r;
      float crack=smoothstep(.73,.93,texture2D(wearMap,vec2(bed*.072,plane.x*.004)).b);
      diffuseColor.rgb*=mix(vec3(.57,.52,.47),vec3(1.35,1.17,1.08),fold)*(.69+wear.g*.49)*(1.-.44*crack);
      normal=normalize(normal+.145*(wear-.5)+.19*(texture2D(wearMap,plane*.8).rgb-.5));`,
      );
    };
  const boulder = new T.DodecahedronGeometry(1);
  for (let [x, z, w, b, h] of r.d.rooms) {
    box(g, minerals[0], x, h * 0.5, z, w, h, b);
    // Jagged shelves stay flush with the colliders and clear of the central bridge.
    for (const sign of [-1, 1]) {
      for (let u = 0; u < w;) {
        const sz = Math.min(0.92 + rand() * 3.02, w - u);
        const x0 = x - w / 2 + u + sz / 2;
        for (let y = 0; y < h;) {
          const height = Math.min(0.36 + rand() * 1.85, h - y);
          const rock = mesh(
            g,
            boulder,
            minerals[Math.floor(rand() * 4)],
            x0,
            y + height * 0.47,
            z + sign * (b * 0.5 - 0.056),
            sz * 0.76,
            height * 0.81,
            0.17 + rand() * 0.27,
          );
          rock.rotation.z = (rand() - 0.5) * 0.29;
          y += height * 0.92 + 0.048;
        }
        if (h > 5) {
          const peak = rand() * 1.96 + 0.47;
          mesh(g, boulder, minerals[1], x0, h - 0.4, z + sign * b * 0.26, sz * 0.8, peak, b * 0.29);
        }
        u += sz;
      }
    }
    for (let k = 0; k < 62; k++) {
      const s = k % 2 ? 1 : -1;
      mesh(
        g,
        gemGeo,
        minerals[k % 4],
        x + (rand() - 0.5) * w,
        rand() * 0.19,
        z + s * b * 0.5,
        0.14 + rand() * 0.48,
        0.1 + rand() * 0.36,
        0.14 + rand() * 0.28,
      );
    }
  }
  for (let s of [-1, 1])
    for (let k = 0; k < 19; k++) {
      const x = s * (hw + 5 + rand() * 2),
        z = (rand() - 0.5) * hd * 2,
        h = 7 + rand() * 19;
      for (let j = 0; j < 10; j++) {
        const rad = 4.3 - j * 0.136 + rand() * 0.6;
        const q = cyl(
          g,
          minerals[(k + Math.floor(j * 0.33)) % 4],
          x,
          (j + 0.43) * h * 0.1,
          z,
          rad,
          h * 0.111,
          "y",
          7,
        );
        q.rotation.y = k * 0.77 + j * 0.029;
      }
    }
  for (let s of [-1, 1])
    for (let k = 0; k < 12; k++) {
      const q = group(g, s * (hw - 0.47), 0.1, k * 7 - 38);
      for (let l = 0; l < 11; l++)
        mesh(q, gemGeo, minerals[4], 0, 0.3, 0, 0.079, 0.83, 0.073).rotation.set(
          rand() * 2 - 1,
          0,
          rand() * 2 - 1,
        );
    }
}
// A frozen server room. Use one mesh per material for hundreds of rack units.
function iceRange(g, hw, hd) {
  // Two continuous bands of angular ridges outside the datacenter walls.
  // Sample both sides of the snow line from the same profile to avoid seams.
  const rock = standard(0x536485, 0.02, 0.97, { flatShading: true, side: T.DoubleSide });
  const snow = standard(0xcad8eb, 0.05, 0.8, { flatShading: true, side: T.DoubleSide });
  const slices = 320;
  for (let layer = 0; layer < 2; layer++) {
    const ridge = [];
    for (let i = 0; i < slices; i++) {
      const a = (i * TAU) / slices + layer * 0.078;
      const h =
        12 +
        9 * layer +
        4 * Math.sin(a * 6.0) +
        14 * Math.abs(Math.sin(a * 11.0 + layer)) ** 1.6 +
        rand() * 5;
      ridge.push({
        a,
        h,
        line: 0.52 + rand() * 0.31,
        base: Math.max(hw, hd) + 11 + layer * 25 + rand() * 5,
      });
    }
    for (const cap of [false, true]) {
      const count = 5,
        geo = new T.PlaneGeometry(1, 1, slices, count);
      const verts = geo.attributes.position;
      for (let i = 0; i <= slices; i++)
        for (let j = 0; j <= count; j++) {
          const { a, h, line, base } = ridge[i % slices],
            u = j / count;
          const v = cap ? 1 - u * (1 - line) : line * (1 - u);
          const radius = base + v * 17 + Math.cos(a * 45 + v * 6) * 1.49;
          verts.setXYZ(i + j * (slices + 1), radius * Math.cos(a), v * h - 1, radius * Math.sin(a));
        }
      geo.computeVertexNormals();
      mesh(g, geo, cap ? snow : rock);
    }
  }
}
function coldStorage({ r, g, haze, point }) {
  const frost = standard(0xd9edf6, 0.07, 0.86),
    glaze = standard(0xa8cde1, 0.35, 0.23),
    vent = standard(0x183452, 0.49, 0.6),
    caution = flat(0xff7e1b, 1.68);
  const shard = new T.ConeGeometry(1, 1, 5);
  for (const [x, z, w, b, h, , y0 = 0] of r.d.rooms) {
    if (y0) continue;
    for (let i = 0; i < 10; i++) {
      const q = group(g, x + (i - 4.5) * 1.94, 0, z);
      box(q, vent, 0, 3.9, 0, 1.76, 7.61, b + 0.072);
      for (let k = 0; k < 16; k++) {
        const y = 0.47 + k * 0.46;
        box(q, k % 4 ? slate : steel, 0, y, 0, 1.66, 0.39, b + 0.116);
        for (let sign of [-1, 1]) {
          const f = sign * (b / 2 + 0.08);
          box(q, carbon, 0, y, f, 1.59, 0.28, 0.057);
          for (let n = 0; n < 4; n++)
            box(
              q,
              (k + n + i) % 6 ? glaze : caution,
              0.26 + n * 0.14,
              y,
              f + sign * 0.048,
              0.069,
              0.043,
              0.028,
            );
          box(q, steel, -0.58, y, f + sign * 0.04, 0.064, 0.21, 0.046);
        }
      }
      box(q, frost, 0, h - 0.01, 0, 1.924, 0.23, b + 0.39);
      for (let k = 0; k < 6; k++) {
        const icicle = mesh(
          q,
          shard,
          glaze,
          rand() * 1.8 - 0.9,
          h - 0.29,
          (k % 2 ? 1 : -1) * (b / 2 + 0.14),
          0.095,
          rand() * 1.75 + 0.24,
          0.096,
        );
        icicle.rotation.z = PI;
      }
    }
  }
  for (let s of [-1, 1])
    for (let z of [16, -12]) {
      const X = 5.27 * s;
      for (let y of [0.5, 3.72]) {
        box(g, vent, X, y, z, 0.5, 0.4, 3.22);
        box(g, caution, X, y, z, 0.37, 0.23, 3.29);
      }
      for (let k = 0; k < 2; k++) {
        const x = X + s * k * 0.36;
        cyl(g, steel, x, 2, z + 0.03, 0.156, 4.15);
        for (let i of [1, 2, 3]) cyl(g, glaze, x, i, z, 0.183, 0.21);
      }
      glow(haze, 0xff721a, X, 3.62, z + 1.68, 3, 3, 0.9);
    }
  for (let [x, z, w, d, h, , y0 = 0] of r.d.cover) {
    if (y0) continue;
    box(g, frost, x, h + 0.023, z, w * 0.91, 0.081, d * 0.91);
    for (let k = 0; k < 12; k++) {
      const jitter = rand() * 0.84 - 0.42;
      mesh(
        g,
        gemGeo,
        frost,
        x + w * jitter,
        0.052,
        z + (k % 2 ? 1 : -1) * d * 0.5,
        0.66,
        0.05 + rand() * 0.22,
        0.47,
      );
    }
  }
  for (let z of [19, -9]) {
    point(0, 3.6, z, 0xff883d, 23, 10);
    for (let k = 0; k < 6; k++) {
      const steam = glow(haze, 0x9ce4ff, 0, 0, z, 4.8, 1.26, 0.38);
      r.floaters.push((t) => {
        const age = (t * 0.23 + k * 0.283) % 1;
        steam.position.set(
          (k % 2 ? 1 : -1) * (5 + Math.sin(age * 2.76) * 2),
          age * 1.3,
          z + 0.55 * Math.cos(t + k),
        );
        steam.scale.set(7 * age, 2.3 * Math.sin(PI * age), 1);
      });
    }
  }
}
function airTerminal({ r, g, hw, hd, haze }) {
  const ceramicWhite = standard(0xf0f0e9, 0.13, 0.43),
    lapis = standard(0x193eb3, 0.46, 0.31),
    yellow = standard(0xffb92b, 0.18, 0.49);
  const puff = new T.IcosahedronGeometry(1, 1),
    shellWhite = flat(0xddedff, 1.41),
    shadow = flat(0x9eb6de, 1.03);
  // The terminal sits on a bank of clouds. Only the launch rings use saturated green.
  for (let i = 0; i < 35; i++) {
    const a = i * 2.4,
      dist = 56 + rand() * 42;
    for (let k = 0; k < 9; k++) {
      mesh(
        g,
        puff,
        k % 4 ? shellWhite : shadow,
        Math.cos(a) * dist + rand() * 15,
        -12 + rand() * 11,
        Math.sin(a) * dist + rand() * 16,
        9 + rand() * 9,
        6 + rand() * 8,
        11,
      );
    }
  }
  for (let s of [-1, 1])
    for (let z of [-24, -10, 7, 23]) {
      const q = group(g, s * (hw + 6), 0, z);
      const h = 13 + rand() * 14;
      cyl(q, ceramicWhite, 0, h / 2 - 5, 0, 3.88, h + 10, "y", 16);
      cyl(q, lapis, 0, h * 0.72, 0, 4, 1.68, "y", 16);
      cyl(q, yellow, 0, h * 0.79, 0, 4, 0.23, "y", 16);
      cyl(q, lapis, 0, h + 0.67, 0, 3.1, 1.34, "y", 16);
      const fan = group(r.root, s * (hw + 6), h + 2, z);
      for (let k = 0; k < 3; k++) {
        const blade = group(fan);
        blade.rotation.y = (k * TAU) / 3;
        mesh(blade, gemGeo, ceramicWhite, 3.2, 0, 0, 3.91, 0.23, 0.81);
        box(blade, yellow, 6.49, 0.01, 0, 0.35, 0.19, 0.33);
      }
      bake(fan, false);
      r.floaters.push((t) => (fan.rotation.y = t * s * 0.81));
    }
  for (const [x, z, w, d, h, ramp] of r.d.decks) {
    if (ramp) continue;
    for (let side of [-1, 1]) {
      box(g, lapis, x, h - 0.32, z + d * 0.5 * side, w, 0.34, 0.09);
      for (let n = 0; n < Math.floor(w / 3); n++) {
        box(
          g,
          yellow,
          x - w * 0.5 + n * 3 + 0.5,
          h - 0.32,
          z + (d * 0.5 + 0.052) * side,
          0.64,
          0.34,
          0.046,
        );
      }
    }
  }
  const sail = group(r.root);
  for (let k = 0; k < 5; k++) {
    const q = group(sail, k * -3.1, k * 1.04, (k % 2 ? 1 : -1) * k * 4.25);
    mesh(q, gemGeo, ceramicWhite, 0, 0, 0, 3.35, 0.49, 0.61);
    for (let s of [-1, 1]) {
      mesh(q, gemGeo, lapis, -0.79, 0, s * 1.83, 1.2, 0.146, 2.97).rotation.y = -s * 0.47;
      mesh(q, gemGeo, yellow, -2.51, 0.54, s * 0.31, 0.76, 0.87, 0.092).rotation.z = 0.4;
    }
  }
  bake(sail, false);
  r.floaters.push((t) => {
    sail.position.set(((t * 6.1 + 54) % 188) - 94, 19 + Math.sin(t * 0.35) * 1.7, -hd - 15);
    sail.rotation.x = Math.sin(t * 0.35) * 0.3;
  });
}
function orrery({ r, g, haze, hd }) {
  const gilded = standard(0xe3ab41, 0.77, 0.24),
    stars = flat(0xffd483, 1.48),
    indigo = standard(0x2c2662, 0.58, 0.28);
  // A clock face above the dividing wall. Toothed wheels share a pitch and
  // rotate in opposite directions at a speed proportional to their tooth count.
  const works = group(r.root, 0, 21, -17);
  for (const [x, y, z, n, dir] of [
    [0, 0, 0, 64, 1],
    [-12.4, -3.45, 0, 32, -1],
    [12.4, -3.45, 0, 32, -1],
    [-8.08, 8.3, 0, 22, -1],
    [8.08, 8.3, 0, 22, -1],
  ]) {
    const gear = group(works, x, y, z),
      rad = n * 0.133;
    hoop(gear, gilded, 0, 0, 0, rad - 0.26, 0.28);
    hoop(gear, stars, 0, 0, 0.08, rad - 0.77, 0.036);
    for (let k = 0; k < n; k++) {
      const a = (TAU * k) / n;
      box(
        gear,
        k % 4 ? gilded : stars,
        Math.sin(a) * rad,
        Math.cos(a) * rad,
        0,
        0.37,
        0.72,
        0.38,
      ).rotation.z = -a;
      if (k % 8 === 0) rod(gear, gilded, V(0, 0, 0), V(Math.sin(a) * rad, Math.cos(a) * rad, 0), 0.064, 6);
    }
    orb(gear, gilded, 0, 0, 0, 0.56);
    bake(gear, false);
    r.floaters.push((t) => (gear.rotation.z = (t * 3.69 * dir) / n));
  }
  const numerals = group(works);
  for (let k = 0; k < 12; k++) {
    const a = (k * TAU) / 12;
    stencil(numerals, String(k || 12), stars, Math.sin(a) * 6.78, Math.cos(a) * 6.78, 0.59, 0.65);
  }
  bake(numerals, false);
  for (const scale of [1, 0.68]) {
    const hand = group(works, 0, 0, 1.29 * scale);
    mesh(hand, gemGeo, stars, 0, 3.08 * scale, 0, 0.23, 3.17 * scale, 0.096);
    r.floaters.push((t) => (hand.rotation.z = -t * (scale === 1 ? 0.68 : 0.057) + scale * 6.8));
  }
  glow(haze, 0x6356f4, 0, 21, -18, 32, 31, 0.9);
  for (let side of [-1, 1])
    for (let k = 0; k < 13; k++) {
      const z = k * 5.82 - 35;
      const q = group(g, side * 35.9, 0, z);
      for (let j = 0; j < 9; j++) {
        const y = 1.61 + j * 2.71;
        box(q, indigo, 0, y, z * 0.002, 3, 2.69, 5.7);
        box(q, gilded, 0, y + 1.26, 0, 3.24, 0.11, 5.74);
        for (let i = 0; i < 6; i++)
          box(q, i % 4 ? gilded : stars, -side * 1.53, y, -2.12 + i * 0.83, 0.05, 0.82 + rand(), 0.055);
      }
    }
}
function alpine({ g, r }) {
  const snow = standard(0xe2ecf5, 0.01, 0.88),
    fir = standard(0x194232, 0.07, 0.8);
  const cone = new T.ConeGeometry(1, 1, 7);
  for (let k = 0; k < 72; k++) {
    const x = (k % 2 ? 1 : -1) * (30 + rand() * 6),
      z = rand() * 86 - 43,
      h = 5 + rand() * 9;
    for (let j = 0; j < 4; j++) {
      const w = h * (0.25 - j * 0.037),
        y = h * (0.37 + j * 0.157);
      mesh(g, cone, fir, x, y, z, w, h * 0.42, w);
      mesh(g, cone, snow, x, y + h * 0.048, z, w * 0.9, h * 0.4, w * 0.9);
    }
  }
  for (let [x, z, w, d, y, ramp] of r.d.decks) {
    if (ramp) continue;
    for (let s of [-1, 1]) {
      box(g, snow, x + s * (w * 0.5 - 0.33), y + 0.047, z, 0.58, 0.086, d);
      for (let k = -4; k <= 4; k++)
        mesh(g, gemGeo, snow, x + s * (w * 0.5 - 0.33), y + 0.089, z + k * 1.86, 0.58, 0.097, 1.13);
    }
  }
}
function shipInterior({ r, g, haze, point, hw, hd }) {
  const hull = standard(0x324042, 0.47, 0.56),
    aluminum = standard(0x849089, 0.67, 0.23),
    signal = flat(0xe7201a, 1.46),
    lamp = flat(0xf4fff5, 2.3);
  // Chamfered trusses and piping turn the narrow three-room route into a ship interior.
  for (let z = -hd; z < hd; z += 6) {
    for (const s of [-1, 1]) {
      const x = s * (hw - 0.32);
      const truss = group(g, x, 0, z);
      box(truss, hull, 0, 6.5, 0, 0.44, 13, 0.72);
      rod(truss, steel, V(0, 8, 0), V(-s * 5.2, 13, 0), 0.35, 6);
      rod(truss, aluminum, V(0, 7.3, 0), V(-s * 5.8, 13, 0), 0.14, 6);
      for (let k = 0; k < 7; k++)
        box(truss, k % 2 ? slate : signal, 0, 0.26 + k * 0.24, 0, 0.52, 0.18, 0.76);
      for (let j = 0; j < 4; j++) {
        const a = x * (0.32 + j * 0.091);
        cyl(g, j === 2 ? hull : steel, a, 12.13, z, 0.32, 6.04, "z", 8);
        cyl(g, aluminum, a, 12.13, z, 0.388, 0.18, "z", 8);
      }
      box(g, rubber, x * 0.31, 11.46, z, 4.6, 0.43, 0.88);
      for (let k = -2; k <= 2; k++)
        box(g, k === 0 ? signal : lamp, x * 0.31 + k * 0.83, 11.21, z, 0.69, 0.16, 0.5);
    }
    box(g, hull, 0, 12.96, z, hw * 2, 0.51, 0.74);
    box(g, slate, 0, 13.37, z, 2 * hw, 0.18, 5.6);
  }
  for (let [x, z, w, b, h, , base = 0] of r.d.rooms) {
    if (base) continue;
    for (let face of [-1, 1]) {
      const q = group(g, x, 0, z + face * (b * 0.5 + 0.067));
      q.rotation.y = face === 1 ? 0 : PI;
      const side = face * Math.sign(x);
      for (let k = 1; k < 9; k++) box(q, steel, -w * 0.5 + (w * k) / 9, h * 0.5, 0, 0.094, h - 0.07, 0.122);
      for (let k = 0; k < 4; k++) box(q, aluminum, 0, 0.31 + k * 1.86, 0, w, 0.072, 0.13);
      const hatch = group(q, -side * (w * 0.5 - 0.38), 0, 0.11);
      box(hatch, carbon, 0, 2.07, 0, 0.58, 4.14, 0.3);
      for (let k = 0; k < 14; k++)
        box(hatch, k % 2 ? signal : steel, 0, k * 0.282 + 0.18, 0.18, 0.5, 0.131, 0.047).rotation.z =
          -0.29 * side;
      box(hatch, lamp, 0, 4, 0.196, 0.43, 0.17, 0.05);
      box(q, hull, 0, 3.92, 0.27, 5.6, 4.31, 0.32);
      stencil(q, z > 0 ? "01" : "02", lamp, 0, 4.33, 0.47, 2.08);
      stencil(q, "DECK", signal, 0, 2.56, 0.48, 0.54);
    }
  }
  for (const [x, z] of [
    [2, 18],
    [-2, -14],
  ]) {
    box(g, signal, x, 3.91, z, 10, 0.135, 2.65);
    point(x, 3.64, z + 0.1, 0xfe2518, 27, 12);
    glow(haze, 0xff180b, x, 4, z + 1.36, 10, 2.4, 0.68);
  }
  for (const z of [-29, 2, 30]) {
    point(0, 7.65, z, 0xc6e9eb, 88, 22);
  }
}
function raceway({ r, g, hw }) {
  const whitePaint = standard(0xd9dbd6, 0.12, 0.63),
    tomato = standard(0xcb2521, 0.19, 0.52),
    rubberMat = standard(0x17191c, 0.09, 0.98),
    spectators = [0x1e222b, 0xff492c, 0xffdf97, 0x375f86, 0xb7ae98].map((v) => standard(v, 0.03, 0.95));
  // Checkerboard inlays along the curved tire bridge and grid markings.
  for (const side of [-1, 1]) {
    for (let row = 0; row < 2; row++)
      for (let k = 0; k < 15; k++) {
        const a = side * (0.032 + k * 0.018);
        const x = (hw + 0.8) * Math.sin(a),
          y = 2.2 + (hw + 0.8) * 0.42 * Math.cos(a);
        box(
          g,
          (row + k) % 2 ? whitePaint : rubberMat,
          x,
          y + 0.22 - row * 0.44,
          11.64,
          0.73,
          0.433,
          0.06,
        ).rotation.z = -a * 0.42;
      }
  }
  // Open grandstands with overhanging roofs, safety fencing and start grids.
  for (let s of [-1, 1]) {
    for (let k = 0; k < 12; k++) {
      const z = k * 7 - 37;
      const stand = group(g, s * (hw + 3.3), 0, z);
      box(stand, steel, 0, 8.5, 0, 0.28, 17, 0.26);
      for (let l = 0; l < 8; l++) {
        const roof = box(
          stand,
          l % 2 ? whitePaint : steel,
          s * (l * 1.33 + 1.5),
          17 + l * 0.22,
          0,
          1.44,
          0.15,
          7,
        );
        roof.rotation.z = s * 0.16;
        box(stand, steel, s * l * 1.31, 7.4 + l * 0.83, 0, 1.38, 0.4, 7);
        for (let n = 0; n < 9; n++) {
          const h = rand() * 0.48 + 0.74;
          mesh(
            stand,
            gemGeo,
            spectators[Math.floor(rand() * 5)],
            s * l * 1.31,
            7.63 + l * 0.83 + h * 0.44,
            n * 0.74 - 3,
            0.37,
            h * 0.52,
            0.28,
          );
        }
      }
      rod(stand, steel, V(0, 15, 0), V(s * 10, 18.4, 0), 0.11);
    }
    for (let z = -42; z <= 42; z += 2.8) {
      const x = s * (hw - 0.3);
      cyl(g, steel, x, 4.7, z, 0.054, 5.8);
      for (let k = 0; k < 10; k++) box(g, steel, x, 2.6 + k * 0.49, z, 0.024, 0.021, 2.84);
    }
  }
  for (let x of [-10, 10]) {
    for (let z = -36; z <= 36; z += 12) {
      for (let s of [-1, 1]) box(g, whitePaint, x + s * 1.63, 0.013, z, 0.12, 0.025, 2.12);
      box(g, whitePaint, x, 0.013, z + 1.06, 3.37, 0.025, 0.108);
    }
  }
  for (let [x, z, w, d, h, type, base = 0] of r.d.cover) {
    if (h - base > 2.9) continue;
    for (let k = 0; k < Math.floor(w / 1.08); k++) {
      const q = group(g, x - (w - 1) * 0.5 + k * 1.08, base, z + d * 0.5 - 0.27);
      for (let j = 0; j < Math.floor((h - base) / 0.36); j++) {
        cyl(q, rubberMat, 0, 0.19 + j * 0.36, 0, 0.53, 0.318, "y", 14);
        if (j % 2 === 0) cyl(q, k % 2 ? tomato : whitePaint, 0, 0.19 + j * 0.36, 0, 0.54, 0.064, "y", 14);
      }
    }
  }
  for (let z of [-9, -3, 4, 11, 17]) {
    const q = group(g, 32, 4.47, z);
    box(q, steel, 0, 0, 0, 16, 0.24, 0.67);
    box(q, white, 0, -0.14, 0, 11, 0.076, 0.16);
    for (let s of [-1, 1]) box(q, tomato, 6.69 * s, -0.32, 0, 1.72, 0.53, 0.68);
  }
}
function sanctum({ r, g, haze, hw }) {
  const stone = standard(0x1c1717, 0.45, 0.33),
    brass = standard(0xb78840, 0.78, 0.24),
    inscription = flat(0xefbc65, 0.89);
  const face = new T.ConeGeometry(1, 1, 4);
  for (let s of [-1, 1]) {
    for (let k = 0; k < 9; k++) {
      const h = 13 + Math.abs(k - 4) * 3.5;
      const q = group(g, s * (hw + 5.2), 0, -34 + k * 8.5);
      for (let step = 0; step < 6; step++)
        box(q, step === 4 ? brass : stone, 0, 0.48 + step, 0, 9 - step * 0.72, 1.03, 8 - step * 0.68);
      cyl(q, stone, 0, h * 0.5, 0, 2.31, h, "y", 8);
      for (let l = 0; l < 5; l++) cyl(q, brass, 0, h - 0.35 - l * 0.43, 0, 2.47, 0.143, "y", 8);
      mesh(q, face, brass, 0, h + 2.23, 0, 3.25, 4.52, 3.25);
    }
  }
  for (let [x, z, w, b, y, ramp] of r.d.decks) {
    if (ramp) continue;
    for (let s of [-1, 1]) {
      for (let row = 0; row < 3; row++) {
        box(
          g,
          row === 1 ? brass : stone,
          x,
          y - 0.53 - row * 0.39,
          z + s * (b * 0.5 - 0.085),
          w,
          0.34,
          0.25,
        );
        box(
          g,
          row === 1 ? brass : stone,
          x + s * (w * 0.5 - 0.085),
          y - 0.53 - row * 0.39,
          z,
          0.25,
          0.34,
          b,
        );
      }
      for (let k = 1; k < w - 1; k += 1.32)
        box(
          g,
          inscription,
          x - w * 0.5 + k,
          y - 0.87,
          z + s * (b * 0.5 + 0.063),
          0.18,
          0.2,
          0.013,
        ).rotation.z = PI / 4;
    }
  }
  // The eclipse is mirrored by a moving crown over the upper sanctuary.
  const crown = group(r.root, 0, 17, -7);
  for (let k = 0; k < 64; k++) {
    const angle = (TAU * k) / 64;
    const tooth = group(crown);
    tooth.rotation.y = angle;
    mesh(tooth, gemGeo, k % 4 === 0 ? inscription : brass, 0, 0, 11, 0.25, k % 4 === 0 ? 3.12 : 1.26, 0.27);
    box(tooth, stone, 0, 0, 11, 1.08, 0.72, 0.82);
    box(tooth, inscription, 0, 0.17, 11, 1.09, 0.057, 0.91);
  }
  bake(crown, false);
  r.floaters.push((t) => {
    crown.rotation.y = t * 0.084;
    crown.position.y = 17 + Math.sin(t * 0.66) * 0.61;
  });
  glow(haze, 0xffae35, 0, 16, -6, 26, 5, 0.48);
}
