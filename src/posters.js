// One print run per district. A landscape edition lights the gate, and the
// portrait edition hangs from buildings and from the overhead rigging.
const prints = [
  ["WE CAN FIX", "EVERYTHING", "repair"],
  ["INSTALLED", "IN SECONDS", "speed"],
  ["YOUR DESKTOP", "YOUR RULES", "pointer"],
  ["BUILT ON", "ARCH LINUX", "summit"],
  ["BUILT", "TOGETHER", "globe"],
  ["MAKE IT", "YOURS", "flower"],
  ["KEYS OVER", "CLICKS", "keys"],
  ["POWER TO", "THE USER", "power"],
];

// Hand-cut block capitals on an 8 × 12 grid. Contours use even-odd fill.
// The same outlines work on a wall-sized display and on a narrow pennant.
// prettier-ignore
const headline = {
  A: [[0,12, 1.9,0, 6.1,0, 8,12, 5.3,12, 5,9.5, 3,9.5, 2.7,12],[3.2,7.3, 4,2.2, 4.8,7.3]],
  B: [[0,0, 6.5,0, 8,1.5, 8,5, 6.8,6, 8,7, 8,10.5, 6.5,12, 0,12],[2.7,2.2, 5.3,2.2, 5.3,4.9, 2.7,4.9],[2.7,7.1, 5.3,7.1, 5.3,9.8, 2.7,9.8]],
  C: [[0,1.5, 1.5,0, 6.5,0, 8,1.5, 8,4.6, 5.3,4.6, 5.3,2.4, 2.7,2.4, 2.7,9.6, 5.3,9.6, 5.3,7.4, 8,7.4, 8,10.5, 6.5,12, 1.5,12, 0,10.5]],
  D: [[0,0, 6,0, 8,2, 8,10, 6,12, 0,12],[2.7,2.4, 5.3,2.4, 5.3,9.6, 2.7,9.6]],
  E: [[0,0, 8,0, 8,2.4, 2.8,2.4, 2.8,4.8, 7,4.8, 7,7.2, 2.8,7.2, 2.8,9.6, 8,9.6, 8,12, 0,12]],
  F: [[0,0, 8,0, 8,2.4, 2.8,2.4, 2.8,5, 7,5, 7,7.4, 2.8,7.4, 2.8,12, 0,12]],
  G: [[0,1.5, 1.5,0, 6.5,0, 8,1.5, 8,4, 5.3,4, 5.3,2.4, 2.7,2.4, 2.7,9.6, 5.3,9.6, 5.3,7.5, 4,7.5, 4,5.4, 8,5.4, 8,12, 1.5,12, 0,10.5]],
  H: [[0,0, 2.7,0, 2.7,4.8, 5.3,4.8, 5.3,0, 8,0, 8,12, 5.3,12, 5.3,7.2, 2.7,7.2, 2.7,12, 0,12]],
  I: [[0,0, 3,0, 3,12, 0,12]],
  K: [[0,0, 2.7,0, 2.7,4.8, 5.2,0, 8,0, 5,5.5, 8,12, 5.1,12, 3.3,7.8, 2.7,9, 2.7,12, 0,12]],
  L: [[0,0, 2.8,0, 2.8,9.6, 8,9.6, 8,12, 0,12]],
  M: [[0,0, 2.7,0, 4,5, 5.3,0, 8,0, 8,12, 5.7,12, 5.7,5.5, 4.5,10, 3.5,10, 2.3,5.5, 2.3,12, 0,12]],
  N: [[0,0, 2.5,0, 5.5,6.6, 5.5,0, 8,0, 8,12, 5.5,12, 2.5,5.6, 2.5,12, 0,12]],
  O: [[0,1.6, 1.6,0, 6.4,0, 8,1.6, 8,10.4, 6.4,12, 1.6,12, 0,10.4],[2.7,2.4, 5.3,2.4, 5.3,9.6, 2.7,9.6]],
  P: [[0,0, 6.6,0, 8,1.4, 8,6.6, 6.6,8, 2.7,8, 2.7,12, 0,12],[2.7,2.3, 5.3,2.3, 5.3,5.7, 2.7,5.7]],
  R: [[0,0, 6.6,0, 8,1.4, 8,6, 6.1,7.5, 8,12, 5,12, 3.4,7.8, 2.7,7.8, 2.7,12, 0,12],[2.7,2.3, 5.3,2.3, 5.3,5.4, 2.7,5.4]],
  S: [[0,1.5, 1.5,0, 8,0, 8,2.4, 2.7,2.4, 2.7,4.8, 6.5,4.8, 8,6.3, 8,10.5, 6.5,12, 0,12, 0,9.6, 5.3,9.6, 5.3,7.2, 1.5,7.2, 0,5.7]],
  T: [[0,0, 8,0, 8,2.5, 5.4,2.5, 5.4,12, 2.6,12, 2.6,2.5, 0,2.5]],
  U: [[0,0, 2.7,0, 2.7,9.6, 5.3,9.6, 5.3,0, 8,0, 8,10.4, 6.4,12, 1.6,12, 0,10.4]],
  V: [[0,0, 2.8,0, 4,8.6, 5.2,0, 8,0, 5.8,12, 2.2,12]],
  W: [[0,0, 2.2,0, 2.6,7.6, 3.4,3, 4.6,3, 5.4,7.6, 5.8,0, 8,0, 7,12, 4.9,12, 4,8, 3.1,12, 1,12]],
  X: [[0,0, 3,0, 4,3.7, 5.2,0, 8,0, 5.7,5.9, 8,12, 5,12, 4,8.5, 2.8,12, 0,12, 2.4,5.9]],
  Y: [[0,0, 2.9,0, 4,4.5, 5.1,0, 8,0, 5.4,7.5, 5.4,12, 2.6,12, 2.6,7.5]],
};

const printWidth = 768,
  printHeight = 288;
const sheetWidth = printWidth * 2,
  sheetHeight = printHeight * 8;
function printCell(i, portrait) {
  const w = portrait ? printWidth / 2 : printWidth,
    h = portrait ? printHeight * 2 : printHeight;
  const columns = sheetWidth / w;
  return {
    x: (i % columns) * w,
    y: (portrait ? sheetHeight / 2 : 0) + Math.floor(i / columns) * h,
    w,
    h,
  };
}

// Rasterize into a single mipmapped texture. No font downloads, canvas or
// asynchronous image decoding, including on the first frame of the game.
function printSheet() {
  const bytes = new Uint8Array(sheetWidth * sheetHeight * 4);
  const rgba = new Uint32Array(bytes.buffer);
  const pigment = (hex) => {
    const c = C(hex).convertLinearToSRGB();
    return (
      (255 << 24) | (Math.round(255 * c.b) << 16) | (Math.round(255 * c.g) << 8) | Math.round(255 * c.r)
    );
  };
  const ink = pigment(0x080e1c),
    paper = pigment(0xfff3d7);
  for (const [i, [line1, line2, icon]] of prints.entries())
    for (const portrait of [false, true]) {
      const { x, y, w, h } = printCell(i, portrait);
      const accent = pigment(districts[i].color);
      function span(row, l, r, color) {
        const start = (sheetHeight - 1 - y - row) * sheetWidth + x;
        const a = Math.max(0, Math.round(l)),
          b = Math.min(w, Math.round(r));
        if (a < b) rgba.fill(color, start + a, start + b);
      }
      function rect(color, l, t, width, height) {
        for (let row = Math.max(0, Math.round(t)); row < Math.min(h, Math.round(t + height)); row++)
          span(row, l, l + width, color);
      }
      function fill(color, ...paths) {
        const edges = [];
        for (const points of paths) {
          for (let k = 0, j = points.length - 2; k < points.length; j = k, k += 2) {
            const x0 = points[j],
              y0 = points[j + 1],
              x1 = points[k],
              y1 = points[k + 1];
            if (y1 !== y0)
              edges.push({
                x0,
                y0,
                lo: Math.min(y0, y1),
                hi: Math.max(y0, y1),
                dx: (x1 - x0) / (y1 - y0),
              });
          }
        }
        const first = Math.max(0, Math.floor(Math.min(...edges.map((e) => e.lo))));
        const end = Math.min(h, Math.ceil(Math.max(...edges.map((e) => e.hi))));
        const hits = [];
        for (let row = first; row < end; row++) {
          const v = row + 0.5;
          hits.length = 0;
          for (const e of edges) if (v >= e.lo && v < e.hi) hits.push(e.x0 + (v - e.y0) * e.dx);
          hits.sort((a, b) => a - b);
          for (let k = 0; k < hits.length; k += 2) span(row, hits[k], hits[k + 1], color);
        }
      }
      function type(text, color, l, t, width, height) {
        const advance = (c) => (c === " " ? 4 : c === "I" ? 4.5 : 9.5);
        const size = [...text].reduce((n, c) => n + advance(c), 0);
        const sx = Math.min(width / size, height / 9),
          sy = height / 12;
        let left = l + (width - size * sx) / 2;
        for (const ch of text) {
          if (ch !== " ")
            fill(
              color,
              ...headline[ch].map((path) =>
                path.map((n, k) => (k % 2 ? t + sy * n : left + sx * (n + (12 - path[k + 1]) * 0.12))),
              ),
            );
          left += advance(ch) * sx;
        }
      }
      const cx = portrait ? 192 : 127,
        cy = portrait ? 169 : 144;
      const scale = portrait ? 1.33 : 1.05;
      const point = (x, y) => [cx + x * scale, cy + y * scale];
      const shape = (color, ...points) =>
        fill(
          color,
          points.map((v, j) => (j % 2 ? cy + scale * v : cx + scale * v)),
        );
      function disc(color, x, y, r, ry = r) {
        const [mx, my] = point(x, y);
        for (
          let row = Math.max(0, Math.floor(my - ry * scale));
          row < Math.min(h, my + ry * scale);
          row++
        ) {
          const a = r * scale * Math.sqrt(Math.max(0, 1 - ((row + 0.5 - my) / (ry * scale)) ** 2));
          span(row, mx - a, mx + a, color);
        }
      }
      const sun = (r, a) => point(Math.cos(a) * r, Math.sin(a) * r);
      rect(ink, 0, 0, w, h);
      // A radial print behind the emblem, cropped on a diagonal at the headline.
      for (let j = 0; j < 22; j++) {
        const a = (TAU * j) / 22;
        fill(accent, [cx, cy, ...sun(550, a), ...sun(550, a + 0.135)]);
      }
      if (portrait) fill(ink, [0, 281, w, 245, w, h, 0, h]);
      else fill(ink, [269, 0, w, 0, w, h, 199, h]);
      disc(ink, 0, 0, 98);
      disc(paper, 0, 0, 91);
      disc(ink, 0, 0, 85);
      switch (icon) {
        case "repair":
          disc(accent, 24, -24, 37);
          shape(accent, -57, 37, 15, -36, 36, -15, -37, 57);
          disc(accent, -47, 47, 15);
          disc(ink, -47, 47, 6);
          shape(ink, 13, -42, 37, -66, 66, -37, 42, -13, 19, -19);
          shape(paper, -45, 33, -8, -4, -3, 1, -40, 38);
          break;
        case "speed":
          for (let k = -1; k <= 1; k++)
            shape(paper, -66, 19 * k - 4, -20, 19 * k - 4, -25, 19 * k + 4, -70, 19 * k + 4);
          shape(accent, 4, -66, 51, -66, 17, -11, 55, -11, -29, 73, -7, 10, -39, 10);
          break;
        case "pointer":
          shape(accent, -48, -58, 62, 4, 18, 16, 41, 56, 14, 69, -10, 26, -39, 60);
          for (let j = 0; j < 3; j++)
            shape(paper, -9 + 20 * j, -60, -3 + 20 * j, -64, 7 + 20 * j, -40, 1 + 20 * j, -36);
          break;
        case "summit":
          disc(paper, 30, -30, 22);
          shape(accent, -72, 38, -11, -63, 22, -2, 33, -15, 70, 38);
          shape(ink, -49, 33, -10, -34, 3, -5, -12, -15, -22, 10, -23, 0);
          shape(paper, -47, 46, 50, 46, 38, 55, -37, 55);
          break;
        case "globe":
          disc(accent, 0, 0, 66);
          disc(ink, 0, 0, 59);
          disc(accent, 0, 0, 36, 64);
          disc(ink, 0, 0, 27, 58);
          for (let k = -1; k <= 1; k++)
            shape(accent, -56, 27 * k - 4, 56, 27 * k - 4, 56, 27 * k + 4, -56, 27 * k + 4);
          for (const a of [0, PI]) {
            const x = Math.cos(a) * 52;
            disc(ink, x, 0, 19);
            disc(paper, x, 0, 13);
          }
          break;
        case "flower":
          for (let j = 0; j < 10; j++)
            disc(
              j % 2 ? paper : accent,
              44 * Math.cos((j * TAU) / 10),
              44 * Math.sin((j * TAU) / 10),
              22,
            );
          disc(ink, 0, 0, 28);
          disc(accent, 0, 0, 19);
          break;
        case "keys":
          shape(accent, -59, -46, 59, -46, 59, 44, -59, 44);
          shape(ink, -50, -36, 50, -36, 50, 34, -50, 34);
          shape(paper, 16, -24, 33, -24, 33, 8, -5, 8, -5, 25, -34, 0, -5, -25, -5, -8, 16, -8);
          break;
        case "power":
          disc(accent, 0, 5, 61);
          disc(ink, 0, 5, 42);
          shape(ink, -22, -64, 22, -64, 22, 0, -22, 0);
          shape(paper, -10, -70, 10, -70, 10, 10, -10, 10);
          break;
      }
      if (portrait) {
        rect(ink, 0, 0, w, 38);
        type("OMARCHY", paper, 71, 7, 242, 24);
        for (const x of [18, 290]) rect(accent, x, 15, 76, 6);
        type(line1, paper, 18, 304, w - 36, 87);
        rect(accent, 0, 405, w, 111);
        type(line2, ink, 14, 416, w - 28, 88);
        for (let k = 0; k < 23; k++)
          fill(accent, [k * 18, 544, k * 18 + 9, 544, k * 18 - 3, h, k * 18 - 12, h]);
      } else {
        rect(accent, 231, 141, w - 231, 126);
        fill(accent, [231, 141, 247, 141, 231, 267, 215, 267]);
        type(line1, paper, 260, 23, 489, 101);
        type(line2, ink, 242, 154, 508, 100);
      }
    }
  const tex = new T.DataTexture(bytes, sheetWidth, sheetHeight, T.RGBAFormat);
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

let signage, linen;
function preparePosters() {
  const sheet = printSheet();
  // The UVs remain in atlas coordinates through the city's geometry batching.
  function material(cloth) {
    return new T.ShaderMaterial({
      defines: cloth ? { FABRIC: 1 } : {},
      uniforms: { sheet: u(sheet), clock: tick, noiseTex: u(grain) },
      side: cloth ? T.DoubleSide : T.FrontSide,
      vertexShader: `
        uniform float clock;
        varying vec2 v;
        varying float light, distanceToEye;
        void main(){
          v=uv;
          vec3 p=position;
          light=1.;
          #ifdef FABRIC
            vec2 st=fract(uv*4.);
            float drop=1.-st.y;
            float gust=clock*1.7+modelMatrix[3].z*.13;
            float wave=st.x*11.+drop*3.7+gust;
            float roll=drop*5.2-gust*1.35;
            float wind=sin(roll)*.43+sin(wave)*.16+cos(wave*1.89)*.055;
            p.z+=drop*(.33+wind);
            p.x+=drop*drop*(.14*sin(gust)+.08*cos(roll));
            p.y+=drop*(.12*wind*wind+.05*sin(wave*1.53));
            light=.84+.11*cos(wave)+.08*sin(wave*1.89)+.13*cos(roll);
          #endif
          vec4 world=modelMatrix*vec4(p,1.);
          distanceToEye=distance(cameraPosition,world.xyz);
          gl_Position=projectionMatrix*viewMatrix*world;
        }`,
      fragmentShader: `
        uniform sampler2D sheet,noiseTex;
        uniform float clock;
        varying vec2 v;
        varying float light,distanceToEye;
        void main(){
          vec3 ink=texture2D(sheet,v).rgb;
          vec2 pos=v*vec2(${sheetWidth}.0,${sheetHeight}.0);
          float grain=texture2D(noiseTex,pos/256.).r;
          vec3 color=ink*ink;
          #ifdef FABRIC
            float thread=max(0.,1.-fwidth(pos.y)*.65);
            color*=light*(.88+.24*grain+.06*thread*cos(pos.y*3.14));
            if(!gl_FrontFacing) color*=.37;
          #else
            float beam=fract(v.y*2.-clock*.083);
            float lines=max(0.,1.-fwidth(pos.y)*.22);
            color*=1.32+.11*lines*cos(pos.y*1.57)+.18*smoothstep(.95,1.,beam);
          #endif
          float haze=1.-exp(-max(distanceToEye-22.,0.)*.014);
          gl_FragColor=vec4(mix(color,vec3(.21,.10,.24),haze),1.);
        }`,
    });
  }
  signage = material(false);
  linen = material(true);
}
function printPanel(parent, id, portrait, x, y, z, w, h, cloth = false) {
  const cell = printCell(id, portrait);
  const geo = new T.PlaneGeometry(w, h, cloth ? 30 : 1, cloth ? 38 : 1);
  const uv = geo.attributes.uv;
  // Leave a gutter for bilinear filtering and keep the top seam pinned.
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(
      i,
      (cell.x + 3 + uv.getX(i) * (cell.w - 6)) / sheetWidth,
      1 - (cell.y + 3 + (1 - uv.getY(i)) * (cell.h - 6)) / sheetHeight,
    );
  }
  return mesh(parent, geo, cloth ? linen : signage, x, y, z);
}
function gateDisplay(g, i, x, trim) {
  const height = [9.1, 7.25, 17.55, 8.2, 11.1, 15.4, 6.9, 8.35][i];
  const mount = group(g, x, height, -15);
  if (districts[i].label === "TRANSIT") mount.scale.x = 0.91;
  const base = height - 2.5;
  // Diagonal structural bays carry taller signs above rooftop clutter.
  for (let k = -3; k <= 3; k++) {
    box(g, steel, x + 2.2 * k, (base + 4.22) / 2, -15, 0.17, base - 4.22, 0.32);
    if (k < 3 && base > 5)
      rod(
        g,
        slate,
        V(x + 2.2 * k, k % 2 ? 4.37 : base, -14.84),
        V(x + 2.2 * (k + 1), k % 2 ? base : 4.37, -14.84),
        0.1,
      );
  }
  if (base > 5) box(g, carbon, x, 4.43, -15, 13.7, 0.16, 0.51);
  box(mount, carbon, 0, 0, 0, 14.64, 5.05, 1.95);
  box(mount, rubber, 0, 0, 1, 14.5, 4.96, 0.14);
  printPanel(mount, i, false, 0, 0, 1.09, 14.08, 4.64);
  for (const s of [-1, 1]) {
    box(mount, trim, 0, 2.45 * s, 1.065, 14.44, 0.053, 0.064);
    box(mount, steel, 7.22 * s, 0, 1.08, 0.11, 4.9, 0.14);
    for (let d = -2; d <= 2; d++) box(mount, edge, 7.22 * s, d, 1.17, 0.07, 0.08, 0.06);
    rod(mount, steel, V(6.5 * s, -2.35, -0.7), V(6.5 * s, 1, -1.96), 0.12);
  }
  for (let j = -1; j <= 1; j++) {
    box(mount, steel, 4.8 * j, 2.58, 0.83, 0.14, 0.13, 1.88);
    box(mount, carbon, 4.8 * j, 2.55, 1.7, 1.97, 0.24, 0.28);
    box(mount, white, 4.8 * j, 2.43, 1.7, 1.7, 0.044, 0.2);
  }
}

// A cantilever carries the fabric over the parapet, above the playable space.
// Vary the location with the existing trusses, trees and freight cranes.
const rigs = [
  [-1, -13, 1, 9.85, 15.2],
  [-1, -12.3, 6, 6.1, 10.3],
  [-1, -9.9, 7, 7.9, 12.8],
  [1, 9.7, 5, 6, 10.6],
  [-1, -12.8, 0, 9.8, 15.2],
  [-1, -12, 2, 10.2, 15.7],
  [-1, -10.7, 3, 5.1, 8.2],
  [-1, -13, 4, 10, 14.1],
];
function hangBanner(g, i, trim) {
  const [side, z, id, height, top] = rigs[i],
    w = height * 0.68;
  const pole = group(g, side * 22.38, 0, z - 1.4);
  pole.rotation.y = -side * 0.49;
  const dx = -side * (w * 0.5 + 0.27);
  cyl(pole, steel, 0, top / 2, 0, 0.135, top + 0.6);
  cyl(pole, trim, 0, top + 0.38, 0, 0.15, 0.16);
  rod(pole, carbon, V(0, top - 2, 0), V(dx, top + 0.18, 0), 0.086);
  cyl(pole, steel, dx, top + 0.17, 0, 0.106, w + 0.8, "x");
  box(pole, trim, dx, top + 0.21, 0.106, w + 0.59, 0.047, 0.04);
  for (let j = 0; j <= 6; j++)
    box(pole, carbon, dx + (j / 6 - 0.5) * (w - 0.24), top + 0.08, 0.11, 0.14, 0.42, 0.09);
  printPanel(pole, id, true, dx, top - height * 0.5, 0.15, w, height, true);
}
