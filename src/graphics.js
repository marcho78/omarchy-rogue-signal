// All three views share the same linear light buffer. The visor is drawn last.
const T = THREE,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  C = (c) => new T.Color(c),
  PI = Math.PI,
  TAU = PI * 2;
const clamp = (x, l = 0, h = 1) => Math.max(l, Math.min(h, x)),
  damp = (x, y, s, t) => x + (y - x) * (1 - Math.exp(-s * t));
const lime = PALETTE.green,
  cyan = PALETTE.cyan,
  red = PALETTE.red,
  orange = PALETTE.orange;
let decorSeed = 1979;
function rand() {
  decorSeed = (Math.imul(1664525, decorSeed) + 1013904223) >>> 0;
  return decorSeed / 4294967296;
}
const group = (parent, x = 0, y = 0, z = 0) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
};
const standard = (color, metalness = 0.36, roughness = 0.53, opts = {}) =>
  Object.assign(new T.MeshStandardMaterial({ color, metalness, roughness, ...opts }), {
    onBeforeCompile: finishMetal,
  });
const flat = (color, intensity = 1, opts = {}) =>
  new T.MeshBasicMaterial({ color: C(color).multiplyScalar(intensity), ...opts });
const steel = standard(0x536071, 0.67, 0.33),
  carbon = standard(0x192033, 0.35, 0.47),
  rubber = standard(0x0c1020, 0.08, 0.64),
  ivory = standard(0xb9c4cd, 0.48, 0.39),
  edge = standard(0x8797ac, 0.68, 0.36),
  slate = standard(0x343e53, 0.52, 0.43),
  paint = standard(0xe45621, 0.28, 0.49),
  acid = standard(lime, 0.24, 0.4),
  mint = flat(lime, 2.4),
  ice = flat(cyan, 3.6),
  ember = flat(orange, 4),
  hot = flat(0xff1d0b, 5.4),
  white = flat(0xffedd9, 2.38),
  ruby = flat(red, 3),
  blue = flat(0x568dff, 3);
const cubeGeo = new T.BoxGeometry(),
  quad = new T.PlaneGeometry(),
  cylinders = new Map();
function mesh(g, geo, mat, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1) {
  let a = new T.Mesh(geo, mat);
  a.position.set(x, y, z);
  a.scale.set(w, h, d);
  a.castShadow = a.receiveShadow = !!mat.isMeshStandardMaterial;
  g.add(a);
  return a;
}
const box = (g, m, x, y, z, w, h, d) => mesh(g, cubeGeo, m, x, y, z, w, h, d);
function cyl(g, m, x, y, z, r, h, axis = "y", n = 12) {
  if (!cylinders.has(n)) cylinders.set(n, new T.CylinderGeometry(1, 1, 1, n));
  const a = mesh(g, cylinders.get(n), m, x, y, z, r, h, r);
  if (axis === "z") a.rotation.x = PI / 2;
  if (axis === "x") a.rotation.z = PI / 2;
  return a;
}
function rod(g, m, a, b, r, n = 8) {
  const v = b.clone().sub(a),
    p = a.clone().lerp(b, 0.5),
    obj = cyl(g, m, p.x, p.y, p.z, r, v.length(), "y", n);
  obj.quaternion.setFromUnitVectors(V(0, 1), v.normalize());
  return obj;
}
// Loft planar facets between chamfered, offset sections. Rings run bottom to top.
function loft(g, m, rings) {
  let pos = [],
    uv = [],
    tri = (a, b, c) => {
      pos.push(...a, ...b, ...c);
      for (let p of [a, b, c]) uv.push(p[0] + p[2], p[1] + p[2]);
    };
  const layers = rings.map(([y, w, d, k, z = 0, x = 0]) => {
    w /= 2;
    d /= 2;
    k = Math.min(k, w * 0.98, d * 0.98);
    return [
      [-w + k, d],
      [w - k, d],
      [w, d - k],
      [w, -d + k],
      [w - k, -d],
      [-w + k, -d],
      [-w, -d + k],
      [-w, d - k],
    ].map(([a, b]) => [x + a, y, z + b]);
  });
  for (let i = 1; i < layers.length; i++)
    for (let j = 0; j < 8; j++) {
      let a = layers[i - 1],
        b = layers[i],
        k = (j + 1) % 8;
      tri(a[j], a[k], b[j]);
      tri(b[j], a[k], b[k]);
    }
  let a = layers[0],
    b = layers.at(-1);
  for (let i = 1; i < 7; i++) {
    tri(a[0], a[i + 1], a[i]);
    tri(b[0], b[i], b[i + 1]);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return mesh(g, geo, m);
}
const shells = new Map();
function shell(g, m, x, y, z, w, h, d, k = Math.min(w, h, d) * 0.17) {
  const id = [w, h, d, k].join("|");
  let geo = shells.get(id),
    a;
  if (!geo) {
    const t = Math.min(k * 0.42, h * 0.32);
    a = loft(g, m, [
      [-h / 2, w - t * 2, d - t * 2, k * 0.7],
      [-h / 2 + t, w, d, k],
      [h / 2 - t, w, d, k],
      [h / 2, w - t * 2, d - t * 2, k * 0.7],
    ]);
    shells.set(id, a.geometry);
  } else a = mesh(g, geo, m);
  a.position.set(x, y, z);
  return a;
}
// Bake rigid assemblies by material. Moving limbs and lights stay independent.
function bake(g, cast = true) {
  let buckets = new Map();
  g.updateWorldMatrix(true, true);
  let inv = g.matrixWorld.clone().invert();
  g.traverse((a) => {
    if (!a.isMesh || a.material.transparent) return;
    const mat = a.material;
    if (!buckets.has(mat)) buckets.set(mat, []);
    buckets.get(mat).push(a);
  });
  for (const [m, items] of buckets) {
    if (items.length === 1) {
      items[0].castShadow = cast && items[0].castShadow;
      continue;
    }
    let n = 0,
      ni = 0;
    for (const a of items) {
      let b = a.geometry;
      n += b.attributes.position.count;
      ni += b.index?.count ?? b.attributes.position.count;
    }
    const p = new Float32Array(n * 3),
      norm = new Float32Array(n * 3),
      uv = new Float32Array(n * 2),
      indices = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let i = 0,
      j = 0;
    const pt = V();
    for (const a of items) {
      const geo = a.geometry,
        { position, normal, uv: tex } = geo.attributes,
        mat = inv.clone().multiply(a.matrixWorld),
        nm = new T.Matrix3().getNormalMatrix(mat);
      for (let k = 0; k < (geo.index?.count ?? position.count); k++)
        indices[j++] = i + (geo.index ? geo.index.array[k] : k);
      if (tex) uv.set(tex.array, i * 2);
      for (let k = 0; k < position.count; k++, i++) {
        pt.fromBufferAttribute(position, k)
          .applyMatrix4(mat)
          .toArray(p, i * 3);
        pt.fromBufferAttribute(normal, k)
          .applyNormalMatrix(nm)
          .toArray(norm, i * 3);
      }
      a.removeFromParent();
    }
    let geo = new T.BufferGeometry();
    for (const [key, data, s] of [
      ["position", p, 3],
      ["normal", norm, 3],
      ["uv", uv, 2],
    ])
      geo.setAttribute(key, new T.BufferAttribute(data, s));
    geo.setIndex(new T.BufferAttribute(indices, 1));
    let a = mesh(g, geo, m);
    a.castShadow = cast && a.castShadow;
  }
  return g;
}
function texture(w, h, fn, repeat = true) {
  let a = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) a.set(fn(i, j), 4 * (j * w + i));
  let t = new T.DataTexture(a, w, h, T.RGBAFormat);
  t.wrapS = t.wrapT = repeat ? T.RepeatWrapping : T.ClampToEdgeWrapping;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}
const grain = texture(256, 256, () => [255 * rand(), 255 * rand(), 255 * rand(), 255 * rand()]);
const haloTex = texture(
  128,
  128,
  (x, y) => {
    const r = Math.hypot(x - 63.5, y - 63.5) / 64;
    return [255, 255, 255, 255 * Math.max(0, 1 - r) ** 3];
  },
  false,
);
const glows = new Map();
function glow(g, c, x, y, z, w, h = w, intensity = 0.65) {
  const key = c + "|" + intensity;
  if (!glows.has(key))
    glows.set(
      key,
      new T.SpriteMaterial({
        map: haloTex,
        color: C(c).multiplyScalar(intensity),
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        fog: false,
      }),
    );
  const o = new T.Sprite(glows.get(key));
  o.scale.set(w, h, 1);
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
const tick = { value: 0 },
  scanOrigin = { value: V() },
  pulseRadius = { value: -100 };
const hdr = renderer.extensions.has("EXT_color_buffer_float");
function sampleCount() {
  const gl = renderer.getContext?.();
  if (!gl || typeof gl.getInternalformatParameter !== "function") return 4;
  const formats = gl.getInternalformatParameter(
    gl.RENDERBUFFER,
    hdr ? gl.RGBA16F : gl.RGBA8,
    gl.SAMPLES,
  );
  return Math.min(4, Math.max(0, ...(formats || [])));
}
const multisampling = sampleCount();
const target = (depthBuffer = true) =>
  new T.WebGLRenderTarget(4, 4, { type: hdr ? T.HalfFloatType : T.UnsignedByteType, depthBuffer });
const mirror = target(),
  main = target(),
  low = [target(false), target(false), target(false), target(false)];
const reflected = new T.PerspectiveCamera(),
  overlay = new T.Scene(),
  lens = new T.PerspectiveCamera(59, camera.aspect, 0.008, 8);
const blitter = new T.Scene(),
  ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const screenQuad = mesh(blitter, new T.PlaneGeometry(2, 2), flat(0));
screenQuad.frustumCulled = false;
const vert = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
const post = (fs, uniforms) =>
  new T.ShaderMaterial({
    uniforms,
    vertexShader: vert,
    fragmentShader: fs,
    depthWrite: false,
    depthTest: false,
  });
const u = (value) => ({ value });
const blur = post(
  `varying vec2 v; uniform sampler2D source;uniform vec2 px;uniform float cutoff;
void main(){
 vec3 c=vec3(0.);
 for(int i=-1;i<=1;++i)for(int j=-1;j<=1;++j){
 vec3 s=texture2D(source,v+vec2(float(i),float(j))*px*1.22).rgb;
 c+=max(s-cutoff,0.)*(i==0?2.:1.)*(j==0?2.:1.);
 }gl_FragColor=vec4(c/16.,1.);
}`,
  { px: u(new T.Vector2()), source: u(null), cutoff: u(0) },
);
const grade = post(
  `varying vec2 v;uniform sampler2D base,b1,b2,b3,b4;uniform float clock,hurt,scan,flash,bloom;
void main(){
 vec2 q=v-.5;float r=dot(q,q);
 vec3 c=texture2D(base,v).rgb;
 c+=bloom*(.148*texture2D(b1,v).rgb+.183*texture2D(b2,v).rgb+.212*texture2D(b3,v).rgb+.252*texture2D(b4,v).rgb);
 c*=1.02-.95*r;
 c+=flash*.03*vec3(1.,.4,.13);
 c+=r*r*vec3(5.,.018,.008)*hurt;
 c+=r*scan*(.5+.5*sin(v.y*620.))*vec3(.06,.6,.54);
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 c=pow(clamp(c,0.,1.),vec3(.46));
 c+=vec3(.011,.018,.043)*(1.-c);
 float n=fract(52.982*fract(dot(gl_FragCoord.xy+clock,vec2(.06711056,.00583715))));
 gl_FragColor=vec4(c+(n-.5)*(.01+.02*bloom),1.);
}`,
  {
    base: u(main.texture),
    b1: u(low[0].texture),
    b2: u(low[1].texture),
    b3: u(low[2].texture),
    b4: u(low[3].texture),
    clock: tick,
    bloom:u(1),
    hurt: u(0),
    scan: u(0),
    flash: u(0),
  },
);
let quality = saved.get("quality", "High");
function resized() {
  const scale = Math.min(
    devicePixelRatio,
    Math.sqrt(
      (quality === "Ultra" ? 4000000 : quality === "High" ? 2250000 : 950000) /
        (innerWidth * innerHeight),
    ),
  );
  const w = Math.floor(innerWidth * scale),
    h = Math.floor(innerHeight * scale);
  renderer.setPixelRatio(scale);
  main.setSize(w, h);
  main.samples =
    quality === "Ultra" ? multisampling : quality === "Fast" ? 0 : Math.min(2, multisampling);
  mirror.setSize(Math.ceil(w * 0.46), Math.ceil(h * 0.46));
  low.forEach((rt, i) => rt.setSize(Math.ceil(w / (2 << i)), Math.ceil(h / (2 << i))));
  lens.aspect = camera.aspect;
  lens.updateProjectionMatrix();
}
// Tiny surface details are visible to the main camera. The half-resolution
// mirror only needs the larger pieces that establish an actor's silhouette.
const actorDetailLayer = 1;
camera.layers.enable(actorDetailLayer);
renderer.autoClear = false;
function renderGame() {
  const title = hero.visible;
  if (!title && lightRig.gloss && quality !== "Fast") {
    const floor = chapter() ? activeRealm()?.ground : deck;
    const hadRain = rain.visible;
    reflected.copy(camera);
    if (quality !== "Ultra") reflected.layers.disable(actorDetailLayer);
    reflected.position.y *= -1;
    reflected.rotation.set(-camera.rotation.x, camera.rotation.y, -camera.rotation.z, "YXZ");
    if (floor) floor.visible = false;
    rain.visible = false;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(mirror);
    renderer.clear();
    renderer.render(scene, reflected);
    if (floor) floor.visible = true;
    rain.visible = hadRain;
  }
  renderer.shadowMap.autoUpdate = !title;
  renderer.setRenderTarget(main);
  renderer.clear();
  renderer.render(scene, camera);
  if (!title && scanTime > 0) drawEchoes();
  renderer.clearDepth();
  renderer.render(overlay, lens);
  let src = main;
  for (let i = 0; i < low.length; i++) {
    let a = blur.uniforms;
    a.source.value = src.texture;
    a.px.value.set(1 / src.width, 1 / src.height);
    a.cutoff.value = i ? 0 : hdr ? 0.85 : 0.76;
    screenQuad.material = blur;
    renderer.setRenderTarget(low[i]);
    renderer.render(blitter, ortho);
    src = low[i];
  }
  screenQuad.material = grade;
  renderer.setRenderTarget(null);
  renderer.render(blitter, ortho);
}

// Object-space machining marks stay fixed to each moving shell. Approximate the
// broad warm sky and vertical light strips in the metal's reflection direction.
function finishMetal(shader) {
  shader.uniforms.wearMap = u(grain);
  shader.vertexShader =
    "varying vec3 vPlate;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      `
  #include <begin_vertex>
  vPlate=position;`,
    );
  shader.fragmentShader =
    "varying vec3 vPlate; uniform sampler2D wearMap;\n" +
    shader.fragmentShader
      .replace(
        "#include <normal_fragment_maps>",
        `
  #include <normal_fragment_maps>
  vec2 plateUV=vec2(vPlate.x+vPlate.z*.83,vPlate.y+vPlate.z*.67-vPlate.x*.48);
  vec4 grit=texture2D(wearMap,plateUV*5.4);
  vec4 scuff=texture2D(wearMap,plateUV*.21);
  vec2 brushed=texture2D(wearMap,plateUV*vec2(.63,36.)).rg;
  float scar=smoothstep(.78,.99,brushed.x)*smoothstep(.3,.82,scuff.b);
  normal=normalize(normal+((grit.rgb-.5)*.112+vec3(scuff.rg-.5,0.)*.063)*metalnessFactor);
  diffuseColor.rgb*=.67+.45*grit.b+.21*scuff.g;
  roughnessFactor=clamp(roughnessFactor+(grit.g-.5)*.24+(scuff.r-.5)*.24,.16,.86);
  `,
      )
      .replace(
        "#include <opaque_fragment>",
        `
  vec3 I=normalize(vViewPosition);
  vec3 refl=reflect(-I,normal);
  float rim=pow(clamp(1.-dot(I,normal),0.,1.),3.);
  float fres=.23+rim*1.25;
  vec3 bounce=mix(vec3(.016,.023,.044),vec3(.18,.25,.36),smoothstep(.08,.8,refl.y));
  bounce+=vec3(.68,.245,.136)*exp(-abs(refl.y-.13)*13.)*smoothstep(.12,.75,-refl.x);
  bounce+=vec3(.07,.34,.64)*smoothstep(.79,1.,refl.x);
  bounce+=vec3(.43,.52,.79)*smoothstep(.91,1.,dot(refl,normalize(vec3(.7,.94,.6))));
  float metal=metalnessFactor*(1.13-roughnessFactor)*(.68+.51*grit.g+.2*brushed.r);
  outgoingLight+=metal*(bounce*fres+vec3(.14,.23,.34)*scar);
  outgoingLight*=.78+.33*grit.r+.13*brushed.g;
  #include <opaque_fragment>`,
      );
}

// Reuse the rig's current transforms and its shared vertex buffers. GreaterDepth
// limits the scan lines to portions of the android occluded in the main view.
const echoes = new T.Scene(),
  echoMeshes = [];
const echoMat = new T.ShaderMaterial({
  uniforms: { clock: tick, strength: u(1) },
  depthFunc: T.GreaterDepth,
  depthWrite: false,
  transparent: true,
  vertexShader: `varying vec3 eyeNormal;
    void main(){eyeNormal=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 eyeNormal;uniform float clock,strength;
    void main(){float f=pow(1.-abs(normalize(eyeNormal).z),2.);
      float mask=step(.48,fract(gl_FragCoord.y*.25-clock*2.));
      gl_FragColor=vec4(.048,.84,1.,strength*(.093+.27*f+.16*mask));}`,
});
function registerEcho(root) {
  root.traverse((part) => {
    if (!part.isMesh) return;
    const geometry = part.geometry;
    if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    if (geometry.boundingSphere.radius * Math.max(part.scale.x, part.scale.y, part.scale.z) < .255) {
      part.layers.set(actorDetailLayer);
      part.castShadow = false;
    }
    if (!part.material.isMeshStandardMaterial && !part.material.uniforms?.frost) return;
    const proxy = mesh(echoes, part.geometry, echoMat);
    proxy.matrixAutoUpdate = proxy.matrixWorldAutoUpdate = false;
    proxy.matrixWorld = part.matrixWorld;
    echoMeshes.push({ proxy, root });
  });
}
function drawEchoes() {
  echoMat.uniforms.strength.value = clamp(scanTime * 2.1);
  for (const { root, proxy } of echoMeshes)
    proxy.visible =
      root.visible &&
      root.position.y >= 0 &&
      root.position.distanceTo(scanOrigin.value) < pulseRadius.value;
  renderer.render(echoes, camera);
}
