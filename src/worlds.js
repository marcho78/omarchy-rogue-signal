// The fracture is made of four self-contained, lazy-built scenes. Coordinates below
// are local to each landscape. Only collision and gameplay positions use world Z.
const realms = [],
  gemGeo = new T.OctahedronGeometry(1),
  roundGeo = new T.SphereGeometry(1, 18, 12);
const hoop = (g, m, x, y, z, r, t = 0.04) => mesh(g, new T.TorusGeometry(r, t, 6, 72), m, x, y, z);
const orb = (g, m, x, y, z, r) => mesh(g, roundGeo, m, x, y, z, r, r, r);
const disc = (g, m, x, y, z, r, t) => {
  const o = hoop(g, m, x, y, z, r, t);
  o.rotation.x = PI / 2;
  return o;
};
function buildFrontier() {
  frontier.forEach((d, j) => {
    const index = j + districts.length,
      base = roofZ(index);
    const root = group(scene, 0, 0, base);
    root.visible = false;
    realms.push({
      root,
      index,
      j,
      d,
      stone: group(root),
      wild: group(root),
      runes: [],
      floaters: [],
      shine: flat(d.color, 2.7),
    });
    for (const [x, z, w, depth, h] of d.cover) walls.push({ x, z: z + base, w, d: depth, h });
    for (const [x, z] of d.aid) {
      const m = group(scene, x, 0.8, z + base);
      mesh(m, gemGeo, carbon, 0, 0, 0, 0.53, 0.63, 0.53);
      for (const s of [-1, 1]) {
        box(m, mint, 0, 0, s * 0.4, 0.57, 0.13, 0.065);
        box(m, mint, 0, 0, s * 0.4, 0.13, 0.57, 0.065);
      }
      disc(m, mint, 0, 0, 0, 0.56, 0.019);
      glow(m, lime, 0, 0, 0, 2);
      medkits.push(m);
    }
    gates.push(group(root, 0, 0, -18));
  });
}
function heavens({ root, j, d }) {
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { topColor: u(C(d.skyTop)), horizon: u(C(d.horizon)), clock: tick, grit: u(grain) },
    defines: { WORLD: j },
    vertexShader: `varying vec3 dir;
    void main(){dir=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 dir;
    uniform vec3 topColor,horizon;uniform float clock;uniform sampler2D grit;
    float clouds(vec2 p){
      vec4 v=texture2D(grit,p)*.52+texture2D(grit,p*2.1)*.28+texture2D(grit,p*4.05)*.13+texture2D(grit,p*8.1)*.07;
      return v.x;
    }
    void main(){
      vec3 n=normalize(dir);
      vec2 f=n.xz/(.24+abs(n.y));
      float cloud=clouds(f*vec2(.012,.043)+clock*.0006);
      vec3 col=mix(horizon,topColor,smoothstep(-.06,.64,n.y));
      #if WORLD == 0
        col*=.62+cloud*.87;
        col+=vec3(1.,.27,.065)*smoothstep(.55,.76,cloud)*1.35;
        vec2 p=n.xy-vec2(.105,.315);float r=length(p);
        if(n.z<0.){
         float flare=clouds(vec2(atan(p.y,p.x)*.04,r*.38-clock*.004));
         col+=vec3(1.,.49,.11)*(.03/(abs(r-.171)+.004)+.45*exp(-8.*r))*(.45+flare);
         col=mix(vec3(.021,.005,.026)+vec3(.25,.029,.002)*pow(min(1.,r/.17),10.),col,smoothstep(.165,.169,r));
         col+=vec3(1.,.82,.49)*5.*exp(-460.*abs(r-.169));
        }
      #elif WORLD == 1
        col*=.32+1.4*cloud;
        col+=vec3(.28,.025,.59)*pow(cloud,2.)*smoothstep(0.,.55,n.y);
        col+=vec3(.07,.63,.44)*pow(max(dot(n,normalize(vec3(.3,.54,-1.))),0.),20.);
      #elif WORLD == 2
        float rays=clouds(vec2(n.x/(.18+max(n.y,0.))*.085,n.z*.007+clock*.001));
        col*=.38+smoothstep(.32,.79,rays)*1.4;
        col+=vec3(.23,.88,1.)*pow(max(dot(n,normalize(vec3(-.35,.8,-1.))),0.),20.);
      #else
        col*=.15+.78*cloud;
        col+=vec3(.1,.019,.35)*smoothstep(.44,.68,cloud);
        vec2 p=n.xy-vec2(-.025,.336);
        if(n.z<0.){
          float r=length(p);
          vec2 q=mat2(.969,-.247,.247,.969)*p;
          q.y*=5.;
          float a=length(q);
          float turbulence=clouds(vec2(a*.32-clock*.013,q.y*.14));
          vec3 discColor=mix(vec3(.38,.04,1.),vec3(1.6,.36,.21),clamp(.5-p.x*1.8,0.,1.));
          vec3 orbit=discColor*(1.-smoothstep(.19,.69,a))*turbulence*(1.+.022/(.009+abs(a-.31)));
          col+=orbit+discColor*.029/(.006+abs(r-.183));
          col=mix(vec3(.002,0.,.007),col,smoothstep(.177,.183,r));
          col+=orbit*(1.-smoothstep(.01,.043,abs(q.y)*.2))*smoothstep(-.1,.005,q.y);
          col+=vec3(1.,.74,.92)*5.*exp(-430.*abs(r-.183));
        }
      #endif
      gl_FragColor=vec4(col,1.);
    }`,
  });
  mesh(root, new T.SphereGeometry(235, 40, 24), mat).renderOrder = -4;
}
function realmFloor({ root, j, d }) {
  const mat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0.12 });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.noiseMap = u(grain);
    shader.uniforms.clock = tick;
    shader.fragmentShader =
      "uniform sampler2D noiseMap;uniform float clock;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      vec2 p=cameraPosition.xz-(vec4(vViewPosition,0.)*viewMatrix).xz;
      float dust=texture2D(noiseMap,p*.134).r;
      float large=texture2D(noiseMap,p*.00192).r;
      float wave=sin(p.x*1.88+sin(p.y*.93)+large*6.);
      vec2 f=abs(fract(p*.25)-.5);
      float seam=1.-smoothstep(.48,.5,max(f.x,f.y));
      float veins=sin(3.*p.y+sin(2.*p.x+clock)+1.4*sin(.5*p.y-clock))+sin(p.x*3.+cos(p.y*1.4+clock));
      #if WORLD == 0
        float sand=.035*wave+.027*sin(p.x*9.+wave*4.+large*8.)+.17*dust;
        diffuseColor.rgb=mix(vec3(.37,.095,.035),vec3(.94,.51,.2),large)*(.84+sand);
        diffuseColor.rgb*=.78+.22*seam;
      #elif WORLD == 1
        diffuseColor.rgb=mix(vec3(.008,.034,.08),vec3(.027,.23,.185),large)*(.42+dust);
        totalEmissiveRadiance+=vec3(.025,.42,.26)*smoothstep(1.64,2.,veins)*dust;
      #elif WORLD == 2
        diffuseColor.rgb=mix(vec3(.003,.038,.067),vec3(.085,.28,.42),seam)*(.7+dust*.46);
        totalEmissiveRadiance+=vec3(.04,.52,.74)*(.04+pow(max(0.,1.-abs(veins)*.82),6.)*.43+.42*(1.-seam));
      #else
        diffuseColor.rgb=mix(vec3(.006,.001,.016),vec3(.55,.47,.73),seam)*(.55+large*.47+.24*dust);
        totalEmissiveRadiance+=vec3(.84,.015,.31)*(1.-seam)*(.55+.45*sin(clock+large*7.));
      #endif
    `,
      );
  };
  mat.defines = { WORLD: j };
  const ground = mesh(root, quad, mat, 0, -0.012, 0, 44.8, 40.8);
  ground.rotation.x = -PI / 2;
  ground.receiveShadow = true;
  const edgeMat = flat(d.color, 1.8);
  for (const s of [-1, 1]) {
    box(root, edgeMat, 22 * s, 0, 0, 0.085, 0.12, 40);
    box(root, edgeMat, 0, 0, 20 * s, 44, 0.12, 0.085);
  }
}
// Wind-eroded mesas, gilded votive pillars and suspended sun fragments.
function sunfield(r) {
  const { stone: g, wild: w, d, shine: m } = r;
  const rock = standard(0x943a26, 0.04, 0.92),
    sandstone = standard(0xf09754, 0.09, 0.78),
    gold = standard(0xffbd49, 0.66, 0.23);
  function mesa(parent, x, z, a, b, h) {
    const q = group(parent, x, 0, z);
    for (let k = 0; k < 6; k++) {
      const v = k / 6,
        sz = 1 - v * 0.29;
      const tier = cyl(q, k === 4 ? sandstone : rock, 0, h * (v + 0.081) - 0.1, 0, sz, h / 5.7, "y", 7);
      tier.scale.x *= a * (1 + rand() * 0.12);
      tier.scale.z *= b;
      tier.rotation.y = 0.04 * k;
    }
  }
  for (let i = 0; i < 66; i++) {
    const a = rand() * TAU,
      dist = 34 + rand() * 62;
    mesa(
      w,
      Math.sin(a) * dist,
      Math.cos(a) * dist,
      4 + rand() * 12,
      4 + rand() * 8,
      2 + rand() * (Math.abs(Math.sin(a)) < 0.38 ? 5 : 18),
    );
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const x = s * (12 + i * 4.8),
        z = -27 - i * 3,
        h = 14 + i * 2.3;
      const q = group(w, x, 0, z);
      q.rotation.z = -s * (0.11 + i * 0.012);
      loft(q, rock, [
        [0, 4, 6, 0.5],
        [h * 0.82, 3.2, 4, 0.45],
        [h, 0.34, 2, 0.1],
      ]);
      for (let y = 1; y < 7; y++)
        box(q, y === 5 ? m : gold, 0, h * y * 0.11, 2.8 - 0.12 * y, 3.65, 0.17, 0.38);
      box(q, m, 0, h * 0.51, 2.57, 0.13, h * 0.58, 0.15);
      glyph(q, m, 0, h * 0.74, 2.36, 1.85);
    }
  }
  for (const [x, z, a, b, h] of d.cover) {
    const q = group(g, x, 0, z);
    loft(q, sandstone, [
      [0, a, b, 0.32],
      [h * 0.85, a * 0.94, b * 0.94, 0.25],
      [h, a * 0.81, b * 0.81, 0.21],
    ]);
    for (let k = 1; k < 5; k++)
      box(
        q,
        k === 4 ? gold : rock,
        0,
        h * k * 0.182,
        0,
        a * (1 - k * 0.013),
        0.065,
        b * (1 - k * 0.013),
      );
    for (let s of [-1, 1])
      for (let k = -1; k < 2; k++)
        box(q, k === 0 ? m : gold, k * a * 0.16, h * 0.47, s * b * 0.494, 0.083, h * 0.65, 0.09);
  }
  for (let i = 0; i < 80; i++) {
    let x = rand() * 110 - 55,
      z = -30 - rand() * 46;
    let o = mesh(w, gemGeo, i % 5 ? gold : m, x, 6 + rand() * 22, z, 0.15, rand() * 2 + 0.4, 0.35);
    o.rotation.z = rand() * 3;
  }
  for (let k = 0; k < 4; k++) disc(g, k % 2 ? gold : m, 0, 0.008, 0, 14 + k * 0.24, 0.026);
}
function grove(r) {
  const { wild: w, stone: g, d, shine: m } = r,
    trunk = standard(0x302855, 0.17, 0.74),
    flesh = standard(0x654594, 0.12, 0.39),
    pink = flat(0xff67e5, 2.1),
    strand = flat(0x126678, 1.05);
  // Cap freckles and seed lights are only a few pixels across.
  const cap = new T.SphereGeometry(1, 18, 7, 0, TAU, 0, PI / 2);
  const bead = (q, l, x, y, z, r) => mesh(q, gemGeo, l, x, y, z, r, r, r);
  const lightRing = new T.TorusGeometry(1, 0.04, 5, 22);
  function tree(parent, x, z, h, b, i) {
    const q = group(parent, x, 0, z),
      l = i % 3 ? m : pink;
    cyl(q, trunk, 0, h * 0.47, 0, b * 0.41, h * 0.98, "y", 9);
    for (let k = 0; k < 9; k++) {
      const a = (k * TAU) / 9,
        rx = Math.cos(a) * b,
        rz = Math.sin(a) * b;
      rod(
        q,
        k % 3 ? flesh : strand,
        V(rx * 0.91, 0, rz * 0.91),
        V(rx * 0.21, h * 0.8, rz * 0.21),
        b * 0.115,
        5,
      );
      rod(q, l, V(rx * 0.32, h * 0.71, rz * 0.32), V(rx * 1.34, h, rz * 1.34), 0.04 * b, 5);
      const line = h * (0.075 + 0.4 * rand());
      rod(q, strand, V(rx * 1.25, h, rz * 1.25), V(rx * 1.25, h - line, rz * 1.25), 0.017 * b, 4);
      bead(q, l, rx * 1.25, h - line, rz * 1.25, 0.052 * b);
    }
    mesh(q, cap, flesh, 0, h, 0, b * 1.55, b * 0.86, b * 1.55);
    for (const [dh, radius, thick] of [
      [0, 1.53, 0.061],
      [0.24, 1.5, 0.027],
    ]) {
      const lit = mesh(q, lightRing, l, 0, h + dh * b, 0, b * radius, b * radius, (b * thick) / 0.04);
      lit.rotation.x = PI / 2;
    }
    for (let k = 0; k < (h > 4 ? 25 : 6); k++) {
      const a = rand() * TAU,
        beta = rand() * 1.42,
        rx = b * 1.55 * Math.sin(beta);
      bead(
        q,
        l,
        Math.sin(a) * rx,
        h + 0.86 * b * Math.cos(beta),
        Math.cos(a) * rx,
        b * (0.015 + 0.055 * rand()),
      );
    }
    if (h > 4) glow(parent, i % 3 ? d.color : 0xff5dea, x, h - 0.18, z, b * 5, b * 2.7, 0.92);
  }
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4,
      dist = 30 + rand() * 27;
    tree(w, Math.cos(a) * dist, Math.sin(a) * dist, 8 + rand() * 21, 3 + rand() * 5, i);
  }
  d.cover.forEach(([x, z, a, b, h], i) => tree(g, x, z, h, a * 0.55, i));
  for (let i = 0; i < 55; i++) {
    let x = (i % 2 ? -1 : 1) * (18 + rand() * 5),
      z = rand() * 40 - 20;
    tree(w, x, z, 0.31 + rand() * 0.96, 0.17 + rand() * 0.37, i);
  }
  for (let k = 0; k < 1100; k++) {
    const a = rand() * TAU,
      t = rand() * 3,
      x = Math.cos(a) * t + (k % 2 ? -19 : 19),
      z = rand() * 40 - 20;
    mesh(w, gemGeo, k % 14 ? strand : m, x, 0.16, z, 0.045, 0.2 + rand() * 0.45, 0.075).rotation.z =
      Math.cos(a) * 0.55;
  }
}
function pelagic(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const coral = standard(0xff416b, 0.1, 0.54),
    shellMat = standard(0x79b2cd, 0.6, 0.32),
    deep = standard(0x092747, 0.18, 0.4);
  for (let i = -3; i <= 3; i++) {
    const z = i * 8;
    for (let side of [-1, 1]) {
      const arch = mesh(w, new T.TorusGeometry(22, 0.52, 8, 56, PI / 2), shellMat, 0, 0, z);
      arch.scale.y = 0.72;
      arch.rotation.y = side === 1 ? 0 : PI;
      const stripe = mesh(w, new T.TorusGeometry(21.52, 0.066, 6, 56, PI / 2), m, 0, 0, z);
      stripe.scale.y = 0.71;
      stripe.rotation.y = arch.rotation.y;
      for (let k = 0; k < 8; k++) {
        const angle = (PI * k) / 16;
        box(w, deep, side * 22 * Math.cos(angle), 15.84 * Math.sin(angle), z, 0.83, 0.42, 8).rotation.z =
          side * angle;
      }
    }
  }
  for (const [x, z, a, b, h] of d.cover) {
    const q = group(g, x, 0, z);
    shell(q, deep, 0, h * 0.43, 0, a, 0.86 * h, b, 0.25);
    for (let s of [0, 0.23, 0.8, 0.94])
      shell(
        q,
        s === 0.8 ? m : shellMat,
        0,
        h * s,
        0,
        a + 0.075,
        s === 0.8 ? 0.045 : 0.2,
        b + 0.075,
        0.3,
      );
    for (let k = 0; k < 8; k++) {
      box(q, k === 2 ? m : steel, 0, h * 0.47, (k - 3.5) * b * 0.098, a + 0.025, h * 0.31, 0.038);
    }
    glyph(q, m, 0, h * 0.52, b / 2 + 0.025, Math.min(0.58, h * 0.36));
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 56; i++) {
      const x = rand() * 46 - 23,
        y = rand() * 3,
        z = s * (21 + rand() * 8);
      mesh(w, gemGeo, deep, x, -1, z, rand() * 6, 1 + y, 4);
      for (let k = 0; k < 9; k++) {
        const point = V(x + (rand() - 0.5) * 3, rand() * 3 + y, z);
        rod(w, k % 4 ? coral : m, V(x, -0.4, z), point, 0.105, 5);
        rod(w, coral, point, point.clone().add(V(rand() - 0.5, rand() * 1.7, 0.3)), 0.068, 5);
      }
    }
  }
  // Articulated rays ride the current over and beyond the pressure glass.
  for (let i = 0; i < 13; i++) {
    const q = group(root),
      size = i === 0 ? 2.7 : 0.47 + rand() * 0.85;
    q.scale.setScalar(size);
    mesh(q, roundGeo, deep, 0, 0, 0, 1.8, 0.35, 0.87);
    rod(q, deep, V(-1, 0, 0), V(-4, 0.58, 0), 0.064);
    let wings = [];
    for (const side of [-1, 1]) {
      const wing = group(q);
      wings.push(wing);
      const fin = mesh(wing, gemGeo, deep, -0.34, 0, side * 1.41, 1.4, 0.165, 2.05);
      fin.rotation.y = -side * 0.34;
      for (let k = 0; k < 7; k++)
        mesh(wing, gemGeo, m, 1.14 - 0.29 * k, -0.13, side * (0.56 + k * 0.34), 0.05, 0.05, 0.05);
      bake(wing, false);
      orb(q, m, 1.34, 0.08, side * 0.51, 0.087);
    }
    r.floaters.push((t) => {
      q.position.set(
        ((t * (1.3 + size) + i * 25 + 39) % 80) - 42,
        (i % 3 === 2 ? 19 : 9) + Math.sin(t * 0.58 + i) * 2,
        -32 - (i % 4) * 6,
      );
      q.rotation.set(0.51 + Math.sin(t * 0.53 + i) * 0.34, 0.12 * Math.sin(t * 0.7), 0.07 * Math.cos(t));
      wings.forEach((a, k) => (a.rotation.x = (k ? 1 : -1) * 0.47 * Math.sin(t * 1.86 + i)));
    });
  }
  for (let i = 0; i < 170; i++) {
    const x = rand() * 75 - 37,
      y = rand() * 22,
      z = -28 - rand() * 33;
    mesh(w, gemGeo, i % 7 ? deep : m, x, y, z, 0.48, 0.13, 0.13);
  }
  for (let i = -5; i <= 5; i++) box(g, m, i * 4, 0.002, 0, 0.027, 0.012, 40);
}
function fracture(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const marble = standard(0xf5e8ff, 0.32, 0.29),
    glass = standard(0x301440, 0.72, 0.16),
    pink = flat(0xff2574, 4);
  for (const [x, z, a, b, h] of d.cover) {
    const q = group(g, x, 0, z);
    q.rotation.y = x < 0 ? PI : 0;
    for (let k = 0; k < 4; k++) {
      const v = k / 4;
      const part = shell(q, k === 1 ? glass : marble, 0, h * (v + 0.11), 0, a, h * 0.22, b, 0.085);
      part.rotation.y = 0.04 * Math.sin(k * 6.7 + x);
      if (k < 3) box(q, pink, 0, h * (v + 0.235), 0, a * 0.94, 0.025, b * 0.94);
    }
    for (let s of [-1, 1]) box(q, glass, a * 0.5 * s, h * 0.49, 0, 0.09, h * 0.98, b * 0.48);
  }
  for (let k = 0; k < 13; k++) {
    const s = k % 2 ? 1 : -1,
      x = s * (20 + rand() * 13),
      z = -30 - rand() * 30;
    const q = group(w, x, -13, z);
    q.rotation.z = -s * (0.1 + rand() * 0.62);
    for (let j = 0; j < 10; j++) {
      const h = rand() * 8 + 2;
      const part = box(q, j % 4 ? marble : glass, j * 1.1, rand() * 9 + 10, 0, 1, 18 + h, 3);
      box(q, pink, j * 1.1, part.position.y - 3, 1.51, 0.07, 12 + h, 0.03);
    }
  }
  for (let i = 0; i < 380; i++) {
    const a = rand() * TAU,
      b = 28 + rand() * 65,
      h = rand() * 62 - 19,
      s = rand() ** 3 * 3.1 + 0.15;
    const x = b * Math.sin(a),
      z = b * Math.cos(a);
    const tile = box(w, i % 4 ? glass : marble, x, h, z, s, s * 0.39, s * 0.85);
    tile.rotation.set(rand() * TAU, rand(), rand() * TAU);
  }
  for (let i = 0; i < 30; i++) {
    const a = i * 2.4,
      x = Math.sin(a) * 24,
      z = Math.cos(a) * 24;
    const o = mesh(root, gemGeo, i % 4 ? marble : m, x, 9, z, 0.88, 2 + rand() * 3, 0.78);
    r.floaters.push((t) => {
      o.position.y = 9 + Math.sin(a + t * 0.45) * 3;
      o.rotation.set(0.27 * t + a, 0.6 * t, a);
    });
  }
  for (let i = 0; i < 5; i++) {
    const o = hoop(root, i === 2 ? pink : marble, 0, 1.8, -26, 9 + i * 0.87, i === 2 ? 0.125 : 0.22);
    r.floaters.push((t) => {
      o.rotation.y = Math.sin(t * 0.19 + i * 0.56) * 0.69;
      o.rotation.x = 0.2 * Math.cos(t * 0.47 + i);
    });
  }
}
function realmDust({ root, j, d }) {
  const geo = new T.BufferGeometry(),
    data = [];
  for (let k = 0; k < 1300; k++) data.push(rand() * 72 - 36, rand() * 30, rand() * 72 - 36);
  geo.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { clock: tick, tint: u(C(d.color)), speed: u([0.45, 0.72, 1.05, -0.3][j]) },
    vertexShader: `uniform float clock,speed;varying float light;
      void main(){vec3 p=position;
      p.y=mod(p.y+clock*speed,30.);
      p.x+=sin(p.y*.46+clock*.7+position.z);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(65./-mv.z,1.,8.);
      light=.36+.29*sin(position.x+position.y+clock);
    }`,
    fragmentShader: `uniform vec3 tint; varying float light;
      void main(){float r=length(gl_PointCoord-.5); gl_FragColor=vec4(tint*3.,light*(1.-smoothstep(.12,.5,r)));}`,
  });
  root.add(new T.Points(geo, mat));
}
function makeRealm(r) {
  const { d, j, root, stone, wild, shine: m, index } = r;
  heavens(r);
  realmFloor(r);
  realmDust(r);
  [sunfield, grove, pelagic, fracture][j](r);
  // A different portal profile in each world. On clear the glyph becomes an open iris.
  const door = gates[index];
  glyph(door, m, 0, 2.2, 0, 1.95);
  for (let i = 0; i < 3; i++)
    hoop(stone, i === 1 ? m : carbon, 0, 1.9, -18.2, 3.25 + 0.24 * i, i === 1 ? 0.064 : 0.19);
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32;
    box(
      stone,
      i % 4 ? steel : m,
      3.86 * Math.sin(a),
      1.9 + 3.86 * Math.cos(a),
      -18.2,
      0.21,
      i % 4 ? 0.28 : 1.12,
      0.3,
    ).rotation.z = -a;
  }
  r.iris = group(root, 0, 1.9, -18);
  for (let k = 0; k < 3; k++) hoop(r.iris, mint, 0, 0, k * 0.27, 3.18, 0.057);
  glow(r.iris, lime, 0, 0, 0, 9, 9, 1.7);
  for (const [x, z] of d.nodes) {
    const base = group(root, x, 0, z),
      sigil = group(base, 0, 1.48, 0);
    disc(base, m, 0, 0.06, 0, 1.25, 0.041);
    if (j === 1) {
      for (let k = 0; k < 8; k++) {
        const a = (k * TAU) / 8;
        mesh(sigil, gemGeo, m, Math.sin(a) * 0.41, 0, Math.cos(a) * 0.41, 0.18, 0.56, 0.18).rotation.z =
          0.53 * Math.sin(a);
      }
      orb(sigil, white, 0, 0.05, 0, 0.26);
    } else {
      cyl(base, carbon, 0, 0.37, 0, 0.46, 0.72, "y", 8);
      hoop(sigil, m, 0, 0, 0, 0.76, 0.052);
      mesh(sigil, gemGeo, j ? ruby : white, 0, 0, 0, 0.31, 0.6, 0.31);
      for (let k = 0; k < 12; k++) {
        const a = (k * TAU) / 12;
        box(sigil, m, 0.87 * Math.sin(a), 0.87 * Math.cos(a), 0, 0.063, 0.34, 0.063).rotation.z = -a;
      }
    }
    glow(sigil, d.color, 0, 0, 0, 3.6);
    r.runes.push({ base, sigil, x, z: z + roofZ(index) });
  }
  if (d.laptop) buildLaptop(r);
  bake(wild, false);
  bake(stone);
  r.ready = true;
}
function activeRealm() {
  return realms[relativeZone(level)];
}
function enterRealm() {
  resetEncounter();
  for (const r of realms) r.root.visible = r.index === level;
  scene.fog.color.set(region()?.fog ?? 0x86678e);
  scene.fog.density = chapter() ? [0.015, 0.032, 0.022, 0.012][relativeZone(level)] : 0.01;
  sun.color.set(chapter() ? [0xffd29c, 0xa482ff, 0x76e8ff, 0xffc9f8][relativeZone(level)] : 0xffc29b);
  sun.intensity = chapter() ? [3.6, 1.9, 2.2, 2.6][relativeZone(level)] : 3.2;
  if (!chapter()) return;
  const r = activeRealm();
  if (!r.ready) makeRealm(r);
  r.runes.forEach((a) => (a.base.visible = true));
  if (r.lid) r.lid.rotation.x = -1.52;
  P.pos.set(0, 0, roofZ(level) + 15);
  P.vel.set(0, 0, 0);
  P.vy = P.yaw = 0;
  P.pitch = 0.044;
  P.safe = 1.5;
  for (const fx of [...rounds, ...effects]) fx.o.removeFromParent();
  rounds.length = effects.length = 0;
}
function animateRealm(t, dt) {
  const r = activeRealm();
  r.floaters.forEach((fn) => fn(t));
  r.runes.forEach(({ sigil }) => {
    sigil.rotation.y = t;
    sigil.position.y = 1.55 + Math.sin(t * 2) * 0.17;
  });
  r.iris.visible = opened;
  if (r.lid) r.lid.rotation.x = damp(r.lid.rotation.x, laptopDistance() < 4 ? 0.23 : -1.52, 7, dt);
  animateAdversaries(t);
}
