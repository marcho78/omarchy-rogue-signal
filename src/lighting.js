// Environment art is keyed by map, independently of menu accents, hazard colors and difficulty.
// Each sun offset is relative to the player's current position on the route.
function lighting(
  sunColor,
  power,
  x,
  y,
  z,
  sky,
  bounce,
  ambient,
  fog,
  density,
  bloom,
  gloss,
  trim,
  trimPower,
  plate,
) {
  return {
    sunColor,
    power,
    x,
    y,
    z,
    sky,
    bounce,
    ambient,
    fog,
    density,
    bloom,
    gloss,
    trim,
    trimPower,
    plate,
  };
}
const streetLights = lighting(
  0xffc29b,
  3.2,
  -22,
  29,
  -27,
  0xd6dcff,
  0x705787,
  1.75,
  0x86678e,
  0.01,
  1,
  true,
  0xffffff,
  1,
  0xffffff,
);
// prettier-ignore
const environments={
  undercity:lighting(0x96ceef,2,18,23,-27,0x68b3d8,0x38283e,.72,0x275972,.019,.62,true,0xff8c34,1.2,0xdeeefb),
  bioserver:lighting(0xccb6ff,1.68,-16,38,16,0x988abc,0x365932,1.04,0x54406e,.022,.78,false,0xa4e871,.97,0x625784),
  vault:lighting(0x98efff,2.75,-9,49,-12,0x5488b8,0x142d58,1.43,0x123d65,.018,.7,true,0x77c7ff,1.05,0xe5b456),
  mainframe:lighting(0xfff7f5,3.6,33,14,-15,0xd8d8e1,0x777082,1.16,0x696678,.012,.45,true,0xf63d4a,1.42,0xd1cdd8),
  canyon:lighting(0xffe6bf,4.25,-24,41,14,0xc2dfff,0xb27454,1.29,0xe4b891,.014,.34,false,0xd69147,.52,0x41758a),
  biodome:lighting(0xffecb5,3.6,28,39,-27,0xfff8c8,0x879c50,.99,0xe9e8bc,.017,.41,false,0xdbc37b,.28,0xe36712),
  cryo:lighting(0xbcdfff,2.45,23,23,26,0x729abd,0x354864,1.26,0x7da0bd,.017,.57,true,0xff8e30,1.45,0x335a76),
  omadeck:lighting(0xfff5dc,3.25,-33,32,-8,0x9dc8ff,0x597aaf,1.32,0xa9d5ff,.012,.34,false,0xf7bd32,.91,0x2250af),
  chronara:lighting(0xffcf7c,2.78,31,28,-17,0xa497e7,0x353570,1.33,0x494779,.013,.64,true,0xe6be69,1.3,0xbba264),
  sundayclub:lighting(0xffd9b6,2.75,8,23,-27,0xffd1af,0x8d4431,.49,0x516486,.008,.54,false,0xffbd55,.28,0x5cb8ac),
  redteam:lighting(0xacc7ca,2.28,-29,27,13,0xa6c1c1,0x704949,.92,0x3f5258,.014,.53,false,0xf42c27,1.05,0xa2392e),
  dhh:lighting(0xfff3df,2.2,16,35,-30,0xd1e1fa,0x8d93a3,1.6,0xc9d3db,.012,.32,false,0xfd3f31,.76,0xe23931),
  citadel:lighting(0xffdb90,3.56,-31,16,-27,0xd6be91,0x744332,.92,0x8b6041,.015,.63,true,0xffc552,1.4,0xdfae51),
};

// Rooftops share one continuous deck. Each district has its own sky, painted lane,
// pavement, cover finishes and weather. Match the original sunset at Relay Nine.
function districtStyle(lights, horizon, zenith, surface, stripe, shell, panel, rain = false) {
  return {
    lights,
    horizon: C(horizon),
    zenith: C(zenith),
    surface: C(surface),
    stripe: C(stripe),
    shell: standard(shell, 0.38, 0.39),
    panel: standard(panel, 0.34, 0.47),
    rain,
  };
}
// prettier-ignore
const roofDesigns={
 RELAY:districtStyle(streetLights,0xff7d53,0x292f70,0x404655,0xea9d3a,0x566275,0xb34221,true),
 EXCHANGE:districtStyle(lighting(0xddfaff,3.38,24,36,11,0xe0fdff,0x5c93ba,1.44,0x76b1c5,.015,.52,true),0xd0fafa,0x338dc8,0x678e9b,0xddfffd,0xd1e7eb,0x288dab),
 MARKET:districtStyle(lighting(0xff9051,2.7,-23,16,-12,0xea928c,0x6f3027,1.06,0x94443d,.021,.63,false),0xfc7d37,0x4e1c47,0x623732,0xf19b3c,0x7b3632,0x9e2f1b),
 FREIGHT:districtStyle(lighting(0xffedc8,3.65,19,31,-28,0xbccbd3,0x7d6247,1.27,0xb6a88e,.018,.43,false),0xf0dcc0,0x777b86,0x68635a,0xfec11b,0x466473,0xca5313),
 ARRAY:districtStyle(lighting(0x77faea,2.3,8,41,23,0x63e6c8,0x383169,.94,0x1b5256,.013,.69,true),0x277979,0x06172c,0x192e3b,0x00ead9,0x548998,0x248786),
 GARDEN:districtStyle(lighting(0xffe5db,3.3,-22,32,13,0xffebdc,0xad7897,1.41,0xe5a8bc,.015,.42,false),0xffdec8,0x9e89c5,0x876465,0xf9c499,0xd09b85,0x405e58),
 TRANSIT:districtStyle(lighting(0xa9b0ff,1.74,-18,33,-9,0x999bdc,0x382471,.89,0x342570,.019,.66,true),0x492d86,0x090823,0x1e1936,0x8a81ff,0x454172,0x9887c4),
 KERNEL:districtStyle(lighting(0xff9763,3.25,23,19,9,0xca7167,0x652733,1.12,0x6f292b,.018,.66,true),0xe12d13,0x1a091d,0x361c23,0xfc4d14,0x482935,0x851c13,true),
};
const roofUniforms = { roofId: u(0), lowSky: u(C(0)), highSky: u(C(0)) };
function roofEnvironment() {
  const style = roofDesigns[districts[level].label];
  roofUniforms.roofId.value = level;
  roofUniforms.lowSky.value.copy(style.horizon);
  roofUniforms.highSky.value.copy(style.zenith);
  return style.lights;
}
let lightRig = streetLights;
const hemisphere = scene.children.find((a) => a.isHemisphereLight);
function setEnvironment() {
  crossingTime = 0;
  lightRig = chapter() ? environments[region().kind] : roofEnvironment();
  const p = lightRig;
  hemisphere.color.set(p.sky);
  hemisphere.groundColor.set(p.bounce);
  hemisphere.intensity = p.ambient;
  scene.fog.color.set(p.fog);
  scene.fog.density = p.density;
  sun.color.set(p.sunColor);
  sun.intensity = p.power;
  sun.position.x = p.x;
  sun.position.y = p.y;
  grade.uniforms.bloom.value = p.bloom;
  const span = chapter() ? Math.max(40, arenaHalfW() + 4) : 32;
  Object.assign(sun.shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
    far: chapter() ? 124 : 94,
  });
  sun.shadow.camera.updateProjectionMatrix();
}

// Blend the light through an open gate during a continuous run. Previews,
// restarts and direct map selections take effect immediately.
let crossingTime = 0;
function blendRooftops(dt) {
  if (crossingTime <= 0) return;
  crossingTime = Math.max(0, crossingTime - dt);
  const u = crossingTime / 0.84;
  const blend = u * u * (3 - 2 * u);
  const previous = roofDesigns[districts[level - 1].label];
  const next = roofDesigns[districts[level].label];
  roofUniforms.lowSky.value.copy(next.horizon).lerp(previous.horizon, blend);
  roofUniforms.highSky.value.copy(next.zenith).lerp(previous.zenith, blend);
  const a = previous.lights,
    b = next.lights;
  hemisphere.color.set(b.sky).lerp(C(a.sky), blend);
  hemisphere.groundColor.set(b.bounce).lerp(C(a.bounce), blend);
  hemisphere.intensity = b.ambient + (a.ambient - b.ambient) * blend;
  scene.fog.color.set(b.fog).lerp(C(a.fog), blend);
  scene.fog.density = b.density + (a.density - b.density) * blend;
  sun.color.set(b.sunColor).lerp(C(a.sunColor), blend);
  sun.intensity = b.power + (a.power - b.power) * blend;
  grade.uniforms.bloom.value = b.bloom + (a.bloom - b.bloom) * blend;
}
