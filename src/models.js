// The same android rig drives the title portrait and the patrols.
let hero,
  heroHead,
  rig,
  emitter,
  cell,
  flashLamp,
  flashArt,
  haloLight,
  readout,
  iron,
  agentBlueprints = [];
const armor = standard(0x3c485e, 0.56, 0.36),
  obsidian = standard(0x121829, 0.65, 0.29),
  visor = standard(0x170918, 0.74, 0.19),
  ceramic = standard(0x9ca9b5, 0.46, 0.38),
  blood = standard(0x9c1619, 0.48, 0.43);
function helmet(g, heavy, detail) {
  const plate = heavy ? ceramic : armor;
  loft(g, rubber, [
    [-0.218, 0.2, 0.215, 0.05, 0.043],
    [-0.15, 0.337, 0.317, 0.083, 0.012],
    [0.02, 0.385, 0.397, 0.089],
    [0.181, 0.29, 0.29, 0.08],
  ]);
  // Recessed optical band under the brow.
  loft(g, visor, [
    [-0.075, 0.317, 0.36, 0.084, 0.031],
    [0.064, 0.405, 0.416, 0.094, 0.017],
    [0.12, 0.365, 0.351, 0.088],
  ]);
  loft(g, plate, [
    [0.042, 0.42, 0.438, 0.103, 0.002],
    [0.075, 0.425, 0.469, 0.114, 0.005],
    [0.164, 0.378, 0.38, 0.101, -0.019],
    [0.212, 0.266, 0.274, 0.063, -0.027],
    [0.223, 0.18, 0.185, 0.048, -0.032],
  ]);
  loft(g, obsidian, [
    [0.042, 0.422, 0.457, 0.1, 0.008],
    [0.066, 0.426, 0.471, 0.11, 0.004],
    [0.083, 0.412, 0.458, 0.121, 0.01],
  ]);
  loft(g, carbon, [
    [-0.222, 0.19, 0.155, 0.036, 0.108],
    [-0.172, 0.25, 0.172, 0.042, 0.128],
    [-0.123, 0.244, 0.175, 0.053, 0.146],
    [-0.057, 0.166, 0.113, 0.03, 0.143],
  ]);
  loft(g, plate, [
    [-0.212, 0.114, 0.078, 0.026, 0.159],
    [-0.148, 0.16, 0.089, 0.025, 0.2],
    [-0.078, 0.133, 0.064, 0.019, 0.206],
    [-0.041, 0.072, 0.036, 0.01, 0.185],
  ]);
  for (let s of [-1, 1]) {
    let cheek = group(g, s * 0.131, -0.103, 0.134);
    cheek.rotation.z = -s * 0.415;
    cheek.rotation.y = s * 0.56;
    shell(cheek, plate, 0, 0, 0, 0.103, 0.179, 0.11, 0.024);
    shell(cheek, obsidian, 0, 0.017, 0.052, 0.071, 0.117, 0.023, 0.008);
    for (let j = 0; j < 4; j++)
      box(cheek, steel, 0, 0.056 - 0.022 * j, 0.064, 0.062, 0.008, 0.01).rotation.z = -s * 0.24;
    let brow = group(g, s * 0.057, -0.003, 0.231);
    brow.rotation.z = s * 0.096;
    box(brow, hot, 0, 0, 0, 0.116, 0.022, 0.014);
    box(brow, white, 0, -0.003, 0.008, 0.106, 0.005, 0.002);
    box(g, hot, s * 0.15, 0.012, 0.191, 0.118, 0.021, 0.013).rotation.y = 0.802 * s;
    glow(g, 0xff1805, s * 0.065, 0.002, 0.246, 0.34, 0.102, 1.34);
    cyl(g, rubber, s * 0.193, -0.013, -0.014, 0.129, 0.071, "x", 16);
    cyl(g, plate, s * 0.223, -0.013, -0.014, 0.104, 0.047, "x", 12);
    cyl(g, obsidian, s * 0.25, -0.013, -0.014, 0.078, 0.018, "x", 16);
    cyl(g, steel, s * 0.26, -0.013, -0.014, 0.048, 0.01, "x", 8);
    shell(g, plate, s * 0.19, 0.094, -0.038, 0.069, 0.126, 0.198, 0.022);
    box(g, blood, s * 0.129, 0.126, 0.159, 0.046, 0.026, 0.141).rotation.x = 0.87;
    if (detail) {
      for (let j = 0; j < 7; j++) {
        const t = (j * TAU) / 7;
        cyl(
          g,
          edge,
          s * 0.257,
          0.078 * Math.cos(t) - 0.013,
          0.078 * Math.sin(t) - 0.014,
          0.006,
          0.013,
          "x",
          6,
        );
      }
      for (let j = 0; j < 4; j++) {
        box(
          g,
          carbon,
          s * (0.06 + j * 0.021),
          0.186 - j * 0.009,
          0.14 + j * 0.004,
          0.009,
          0.016,
          0.045,
        ).rotation.x = 0.84;
        box(g, carbon, s * 0.173, 0.103 + j * 0.014, -0.012, 0.081, 0.007, 0.089);
      }
      for (let j = 0; j < 3; j++)
        box(g, ember, s * 0.262, -0.018 + j * 0.013, -0.021, 0.005, 0.006, 0.042);
      let wire = new T.CatmullRomCurve3([
        V(s * 0.225, -0.075, -0.016),
        V(s * 0.218, -0.196, -0.088),
        V(s * 0.17, -0.253, -0.17),
        V(s * 0.113, -0.304, -0.178),
      ]);
      mesh(g, new T.TubeGeometry(wire, 16, 0.018, 8), rubber);
      for (let j = 0; j < 17; j++) {
        let p = wire.getPoint(j / 18);
        cyl(g, steel, p.x, p.y, p.z, 0.019, 0.005);
      }
    }
  }
  for (let j = 0; j < 4; j++)
    box(g, rubber, 0, -0.157 + 0.02 * j, 0.246 - 0.002 * j, 0.101 - j * 0.009, 0.009, 0.012);
  shell(g, steel, 0, 0.138, 0.188, 0.105, 0.135, 0.041, 0.012).rotation.x = -0.59;
  shell(g, carbon, 0, 0.131, 0.208, 0.067, 0.068, 0.025, 0.01).rotation.x = -0.59;
  if (detail) {
    let badge = group(g, 0, 0.129, 0.222);
    badge.rotation.x = -0.59;
    glyph(badge, ivory, 0, 0, 0.005, 0.05);
    for (let s of [-1, 1]) {
      const detail = group(g, s * 0.161, 0.023, 0.184);
      detail.rotation.y = 0.82 * s;
      for (let j = 0; j < 6; j++)
        box(detail, carbon, -0.029 + j * 0.013, 0.046, 0.028, 0.007, 0.027, 0.024);
      for (let j = 0; j < 3; j++)
        box(detail, ivory, -0.016 + j * 0.014, -0.032, 0.01, 0.006, 0.014, 0.009);
      for (let j = 0; j < 2; j++)
        cyl(detail, edge, 0.029 - j * 0.064, -0.058, 0.012, 0.007, 0.007, "z", 8);
    }
    glow(g, 0xff2006, 0, 0, 0.268, 1.08, 0.044, 1.1);
    glow(g, 0xff2605, 0, 0.005, 0.259, 0.7, 0.29, 0.43);
    for (let i = 0; i < 2; i++) {
      cyl(g, rubber, 0.22, 0.15, -0.14 - i * 0.034, 0.012, 0.32 - i * 0.11);
      cyl(g, hot, 0.22, 0.304 - i * 0.057, -0.14 - i * 0.034, 0.011, 0.017);
    }
    for (let j = 0; j < 5; j++)
      box(g, edge, -0.146 + j * 0.009, 0.061, 0.21 + j * 0.007, 0.004, 0.014, 0.006);
  }
  bake(g);
}
function android(heavy = false, detail = false) {
  const root = new T.Group(),
    spine = group(root);
  spine.name = "spine";
  const body = group(spine),
    plate = heavy ? ceramic : armor;
  loft(body, carbon, [
    [0.79, 0.392, 0.294, 0.06],
    [1.16, 0.4, 0.32, 0.061],
    [1.4, 0.61, 0.36, 0.08],
    [1.51, 0.48, 0.312, 0.071],
  ]);
  for (let j = 0; j < 4; j++)
    cyl(body, j % 2 ? rubber : steel, 0, 1.493 + j * 0.044, 0, 0.151 - j * 0.009, 0.042);
  for (let j = 0; j < 3; j++)
    shell(body, plate, 0, 1.02 + j * 0.081, 0.071, 0.37 + j * 0.033, 0.078, 0.235, 0.03);
  for (let s of [-1, 1]) {
    let pec = group(body, s * 0.153, 1.374, 0.133);
    pec.rotation.z = s * 0.176;
    pec.rotation.y = s * 0.28;
    shell(pec, plate, 0, 0, 0, 0.281, 0.246, 0.196, 0.048);
    shell(pec, slate, 0, 0.008, 0.098, 0.23, 0.163, 0.037, 0.016);
    box(pec, hot, 0, 0.038, 0.121, 0.168, 0.016, 0.009);
    shell(body, rubber, s * 0.18, 0.937, 0.072, 0.146, 0.159, 0.274, 0.036);
    box(body, steel, s * 0.18, 0.94, 0.212, 0.103, 0.057, 0.018);
    shell(body, plate, s * 0.251, 1.508, -0.058, 0.174, 0.148, 0.413, 0.048).rotation.z = s * 0.315;
    if (detail) {
      for (let i = 0; i < 6; i++)
        box(pec, carbon, 0.091 - i * 0.035, -0.039, 0.121, 0.02, 0.039, 0.008).rotation.z = -0.4;
      for (let j = 0; j < 4; j++) {
        let wire = new T.CatmullRomCurve3([
          V(s * (0.13 + j * 0.025), 1.2, 0.181),
          V(s * (0.27 + j * 0.014), 1.24, 0.212),
          V(s * (0.318 + j * 0.013), 1.44, 0.158),
          V(s * (0.23 + j * 0.021), 1.542, -0.02),
          V(s * 0.21, 1.29, -0.207),
        ]);
        mesh(body, new T.TubeGeometry(wire, 20, 0.012, 8), j === 1 ? blood : rubber);
      }
    }
  }
  shell(body, obsidian, 0, 1.344, 0.187, 0.118, 0.223, 0.123, 0.034);
  glyph(body, hot, 0, 1.36, 0.255, 0.087);
  glow(body, red, 0, 1.36, 0.28, 0.32, 0.25, 0.68);
  shell(body, slate, 0, 1.31, -0.207, 0.499, 0.511, 0.234, 0.065);
  box(body, hot, 0, 1.426, -0.334, 0.318, 0.044, 0.016);
  bake(body);
  const head = group(spine, 0, 1.772, 0.046);
  head.name = "head";
  helmet(head, heavy, detail);
  for (let s of [-1, 1]) {
    let arm = group(spine, s * 0.392, 1.415, 0);
    arm.name = "arm" + s;
    cyl(arm, rubber, 0, -0.178, 0, 0.096, 0.34);
    shell(arm, plate, 0, -0.013, 0, 0.239, 0.285, 0.353, 0.059).rotation.z = s * 0.25;
    let pad = group(arm, s * 0.093, 0.016, 0);
    pad.rotation.z = s * 0.24;
    shell(pad, heavy ? blood : slate, 0, 0, 0, 0.132, 0.299, 0.383, 0.042);
    box(pad, hot, 0, -0.049, 0.197, 0.117, 0.023, 0.018);
    if (detail) {
      stencil(pad, "09", ivory, 0, 0.045, 0.203, 0.055);
      for (let k = 0; k < 4; k++) box(pad, carbon, s * 0.068, k * 0.033 - 0.06, 0, 0.02, 0.02, 0.22);
    }
    cyl(arm, steel, 0, -0.331, 0, 0.091, 0.198, "x");
    shell(arm, plate, 0, -0.385, 0.152, 0.173, 0.186, 0.31, 0.036);
    shell(arm, carbon, 0, -0.391, 0.34, 0.159, 0.174, 0.144, 0.036);
    if (s === -1 && !detail) {
      shell(arm, carbon, 0, -0.306, 0.431, 0.129, 0.21, 0.54, 0.032);
      box(arm, hot, 0, -0.2, 0.443, 0.045, 0.025, 0.26);
      cyl(arm, steel, 0, -0.29, 0.725, 0.074, 0.18, "z");
      cyl(arm, hot, 0, -0.29, 0.822, 0.052, 0.022, "z");
    }
    bake(arm);
    if (s === -1 && !detail) addDischarge(arm);
    // Independent hip, knee and ankle pivots. Each rigid part has local -Y
    // along its length and +Z toward the toe.
    const thigh = group(root, s * 0.155, 0.919, 0),
      shin = group(root, s * 0.155, 0.5, 0),
      boot = group(root, s * 0.155, 0.091, 0);
    thigh.name = "thigh" + s;
    shin.name = "shin" + s;
    boot.name = "boot" + s;
    cyl(thigh, rubber, 0, -0.203, 0, 0.104, 0.412);
    shell(thigh, plate, 0, -0.19, -0.015, 0.218, 0.281, 0.254, 0.042);
    bake(thigh);
    cyl(shin, steel, 0, 0, 0, 0.094, 0.226, "x");
    shell(shin, plate, 0, -0.049, 0.075, 0.207, 0.18, 0.158, 0.044);
    shell(shin, slate, 0, -0.236, -0.012, 0.184, 0.333, 0.192, 0.04);
    box(shin, hot, 0, -0.231, 0.091, 0.092, 0.013, 0.015);
    bake(shin);
    cyl(boot, rubber, 0, 0.046, -0.017, 0.08, 0.187, "x");
    shell(boot, carbon, 0, 0.003, 0.042, 0.216, 0.162, 0.345, 0.046);
    shell(boot, rubber, 0, -0.067, 0.048, 0.219, 0.048, 0.36, 0.016);
    bake(boot);
  }
  contact(root, 0, 0, 2.2, 1.53);
  return root;
}
function viewModel() {
  overlay.add(new T.HemisphereLight(0xe5edff, 0x665595, 1.03));
  function light(color, power, x, y, z) {
    let a = new T.DirectionalLight(color, power);
    a.position.set(x, y, z);
    overlay.add(a);
    return a;
  }
  light(0x89cfff, 2.7, 4, 3, 1);
  light(0xff8b55, 4.2, -3, 2, -3);
  light(0xd8ddff, 0.5, -2, 2, 4);
  haloLight = light(0xff2440, 3, 3, 1, -2);
  hero = android(false, true);
  overlay.add(hero);
  heroHead = hero.getObjectByName("head");
  const faceLight = new T.PointLight(0xff1204, 0.028, 0.55);
  faceLight.position.set(0, 0, 0.34);
  heroHead.add(faceLight);
  agentBlueprints = [android(), android(true)];
  rig = group(overlay);
  let core = group(rig);
  // A fictional induction carbine assembled around a floating light column.
  const graphite = standard(0x222c3a, 0.64, 0.34),
    alloy = standard(0x515b66, 0.64, 0.27);
  shell(core, rubber, 0, -0.023, 0.17, 0.164, 0.201, 0.495, 0.029);
  shell(core, graphite, 0, 0.016, 0.051, 0.154, 0.17, 0.537, 0.032);
  shell(core, alloy, 0, 0.046, 0.056, 0.166, 0.102, 0.474, 0.025);
  shell(core, obsidian, 0, 0.087, 0.036, 0.125, 0.048, 0.647, 0.016);
  shell(core, carbon, 0, -0.047, -0.352, 0.139, 0.119, 0.476, 0.015);
  cyl(core, obsidian, 0, 0.024, -0.412, 0.074, 0.422, "z", 16);
  cyl(core, ice, 0, 0.024, -0.414, 0.053, 0.529, "z", 16);
  for (let i = 0; i < 9; i++)
    cyl(core, i === 7 ? paint : alloy, 0, 0.024, -0.582 + i * 0.041, 0.082, 0.021, "z", 10);
  cyl(core, graphite, 0, 0.024, -0.677, 0.064, 0.169, "z", 12);
  cyl(core, rubber, 0, 0.024, -0.727, 0.049, 0.091, "z");
  for (let i = 0; i < 3; i++) cyl(core, edge, 0, 0.024, -0.685 - i * 0.024, 0.067, 0.007, "z");
  for (let i = 0; i < 22; i++) box(core, alloy, 0, 0.113, 0.274 - i * 0.027, 0.105, 0.013, 0.015);
  for (const s of [-1, 1]) {
    const side = group(core, s * 0.079, 0, 0);
    shell(side, graphite, 0, -0.001, 0.059, 0.029, 0.143, 0.414, 0.012);
    shell(side, slate, 0, 0.054, -0.27, 0.032, 0.087, 0.242, 0.009);
    box(side, ice, s * 0.018, 0.044, -0.289, 0.004, 0.009, 0.183);
    shell(side, rubber, s * 0.008, 0.035, 0.048, 0.022, 0.066, 0.297, 0.01);
    shell(side, alloy, s * 0.02, 0.035, 0.034, 0.012, 0.044, 0.236, 0.004);
    box(side, mint, s * 0.027, 0.04, 0.033, 0.004, 0.008, 0.202);
    for (let j = 0; j < 6; j++) {
      box(side, carbon, s * 0.018, -0.037, 0.004 + j * 0.028, 0.021, 0.038, 0.012).rotation.x = 0.35;
      box(side, graphite, s * 0.001, 0.058, -0.48 + j * 0.023, 0.041, 0.071, 0.014).rotation.x = 0.32;
    }
    for (let j = 0; j < 4; j++)
      for (let k of [-1, 1]) {
        cyl(side, steel, s * 0.017, k * 0.055, -0.135 + j * 0.122, 0.008, 0.01, "x", 8);
        cyl(side, rubber, s * 0.023, k * 0.055, -0.135 + j * 0.122, 0.004, 0.002, "x", 6);
      }
    shell(side, ceramic, 0, 0.026, 0.232, 0.042, 0.16, 0.114, 0.014);
    box(side, paint, s * 0.023, 0.046, 0.248, 0.005, 0.08, 0.034);
    for (let j = 0; j < 3; j++)
      box(side, graphite, s * 0.025, 0.048, 0.189 + j * 0.011, 0.006, 0.068, 0.005);
  }
  // Open hexagonal sight. The sight plane and aim axis meet at (0, .209, 0).
  iron = group(core, 0, 0.209, 0.037);
  shell(iron, obsidian, 0, -0.077, 0, 0.142, 0.049, 0.158, 0.01);
  for (let j = 0; j < 8; j++) {
    let a = group(iron);
    a.rotation.z = (j * PI) / 4;
    box(a, graphite, 0, 0.064, 0, 0.059, 0.016, 0.082);
    box(a, edge, 0, 0.065, 0.041, 0.054, 0.009, 0.004);
    box(a, obsidian, 0, 0.063, 0.045, 0.045, 0.008, 0.004);
  }
  for (let s of [-1, 1]) {
    cyl(iron, graphite, s * 0.082, -0.014, 0, 0.031, 0.037, "x", 16);
    for (let j = 0; j < 4; j++)
      cyl(iron, steel, s * (0.079 + j * 0.006), -0.014, 0, 0.032, 0.002, "x", 16);
    box(iron, ice, s * 0.049, -0.058, 0.055, 0.012, 0.004, 0.012);
    cyl(iron, edge, s * 0.053, -0.079, 0.079, 0.006, 0.004, "z", 8);
  }
  let glass = mesh(
    iron,
    new T.CircleGeometry(0.06, 8),
    flat(cyan, 1, { transparent: true, opacity: 0.067, depthWrite: false }),
  );
  glass.rotation.z = PI / 8;
  shell(core, carbon, 0, 0.113, 0.228, 0.133, 0.079, 0.099, 0.017);
  for (let s of [-1, 1]) {
    shell(core, graphite, s * 0.061, 0.107, 0.24, 0.019, 0.071, 0.096, 0.007);
    cyl(core, edge, s * 0.053, 0.121, 0.292, 0.006, 0.009, "z", 8);
    for (let j = 0; j < 4; j++)
      box(core, steel, s * 0.068, 0.104, 0.222 + j * 0.015, 0.013, 0.027, 0.006).rotation.x = 0.36;
    let cover = group(core, s * 0.091, 0.011, 0.064);
    cover.rotation.y = (s * PI) / 2;
    shell(cover, graphite, 0, 0.003, 0.026, 0.206, 0.054, 0.017, 0.006);
    stencil(cover, "VOLT-24", ivory, 0.002, 0.004, 0.037, 0.019);
    for (let j = 0; j < 4; j++)
      box(cover, paint, -0.078 + j * 0.006, 0.003, 0.036, 0.003, 0.019, 0.005).rotation.z = -0.32;
    for (let j = 0; j < 3; j++) {
      cyl(core, obsidian, s * 0.113, 0.052, 0.26 - j * 0.041, 0.009, 0.014, "x");
      cyl(core, steel, s * 0.121, 0.052, 0.26 - j * 0.041, 0.005, 0.003, "x", 6);
    }
  }
  const panel = group(rig, 0, 0.123, 0.285);
  panel.rotation.x = -0.29;
  panel.scale.setScalar(0.827);
  shell(panel, rubber, 0, 0, 0, 0.125, 0.068, 0.021, 0.005);
  for (let j = 0; j < 5; j++)
    box(panel, flat(cyan, 1.2), -0.049, 0.018 - j * 0.009, 0.012, 0.007, 0.005, 0.004);
  for (let j = 0; j < 5; j++) box(panel, acid, 0.039, 0.018 - j * 0.009, 0.012, 0.022, 0.005, 0.004);
  readout = group(rig, 0, 0.123, 0.285);
  readout.rotation.x = -0.29;
  readout.scale.setScalar(0.827);
  for (let d = 0; d < 2; d++)
    for (let j = 0; j < 7; j++) {
      let x = d * 0.031 - 0.024,
        y = 0;
      if (j < 3) y = 0.02 - j * 0.02;
      else {
        x += j % 2 ? 0.011 : -0.011;
        y = j < 5 ? 0.01 : -0.01;
      }
      box(
        readout,
        flat(0xe0fcff, 1.33),
        x,
        y,
        0.013,
        j < 3 ? 0.02 : 0.004,
        j < 3 ? 0.004 : 0.017,
        0.002,
      );
    }
  // Shaped gauntlet with articulated knuckle pads and a braced sleeve.
  const hand = group(rig, -0.018, -0.104, -0.337);
  rod(hand, rubber, V(-0.063, -0.019, 0), V(-0.31, -0.24, 0.397), 0.081, 14);
  for (let j = 0; j < 9; j++) {
    let a = V(-0.077 - 0.022 * j, -0.033 - 0.021 * j, 0.035 + j * 0.037);
    rod(
      hand,
      j === 2 ? paint : j % 2 ? carbon : graphite,
      a,
      a.clone().add(V(-0.017, -0.016, 0.028)),
      0.087 + j * 0.002,
      12,
    );
  }
  let cuff = group(hand, -0.181, -0.107, 0.131);
  cuff.rotation.set(0.51, -0.49, 0, "YXZ");
  shell(cuff, slate, 0, 0, 0, 0.148, 0.124, 0.146, 0.023);
  shell(cuff, carbon, 0, 0.057, 0, 0.113, 0.035, 0.119, 0.012);
  glyph(cuff, ivory, 0, 0.055, 0.063, 0.038);
  for (let j = 0; j < 5; j++)
    box(cuff, j === 1 ? ice : steel, 0, 0.077, -0.034 + j * 0.018, 0.084, 0.012, 0.009);
  shell(hand, carbon, -0.063, 0.032, 0.004, 0.123, 0.159, 0.165, 0.047);
  for (let j = 0; j < 4; j++) {
    const finger = group(hand, -0.102, 0.058, -0.07 + j * 0.043);
    finger.rotation.x = -0.18;
    shell(finger, rubber, 0, 0, 0, 0.052, 0.103, 0.041, 0.013);
    shell(finger, alloy, -0.019, 0.013, 0, 0.021, 0.051, 0.037, 0.008);
    cyl(finger, steel, -0.031, 0.019, 0, 0.009, 0.006, "x", 8);
  }
  shell(hand, rubber, -0.068, 0.105, 0.068, 0.069, 0.054, 0.141, 0.016).rotation.x = -0.29;
  bake(hand, false);
  bake(core, false);
  heldModels.push(core);
  cell = group(rig, 0, -0.079, 0.094);
  shell(cell, carbon, 0, -0.091, 0, 0.117, 0.235, 0.154, 0.018);
  for (let j = 0; j < 4; j++)
    box(cell, j === 3 ? ice : steel, 0, -0.057 - j * 0.038, 0, 0.12, 0.011, 0.156);
  emitter = group(rig, 0, 0.024, -0.8);
  flashArt = group(emitter);
  glow(flashArt, 0x55eaff, 0, 0, 0, 0.83, 0.64, 4);
  glow(flashArt, 0xe5ffff, 0, 0, 0, 1.37, 0.079, 4);
  for (let i = 0; i < 7; i++) {
    let a = group(flashArt);
    a.rotation.z = (i * TAU) / 7;
    mesh(a, new T.ConeGeometry(0.027, 0.14 + rand() * 0.14, 5), ice, 0, 0.078, 0);
  }
  flashLamp = new T.PointLight(0x5eeaff, 0, 1.4);
  flashLamp.position.set(-0.19, 0.3, -0.27);
  rig.add(flashLamp);
}
function showAmmo(n) {
  // Top, middle, bottom, upper right, upper left, lower right, lower left.
  const masks = [125, 40, 79, 47, 58, 55, 119, 41, 127, 63];
  readout.children.forEach(
    (a, i) => (a.visible = !!(masks[i < 7 ? Math.floor(n / 10) : n % 10] & (1 << (i % 7)))),
  );
}
