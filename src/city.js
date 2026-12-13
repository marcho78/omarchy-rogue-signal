const roofs = [],
  crates = [],
  gates = [],
  walls = [],
  medkits = [],
  cars = [],
  fans = [];
let deck, rain, sky, world, exitRing;
const atlas = {
  A: "0e11111f111111",
  B: "1e11111e11111e",
  C: "0f10101010100f",
  D: "1e11111111111e",
  E: "1f10101e10101f",
  F: "1f10101e101010",
  G: "0f10101711110f",
  H: "1111111f111111",
  I: "1f04040404041f",
  J: "0702020212120c",
  K: "11121418141211",
  L: "1010101010101f",
  M: "111b1515111111",
  N: "11191515131111",
  O: "0e11111111110e",
  P: "1e11111e101010",
  Q: "0e11111115120d",
  R: "1e11111e141211",
  S: "0f10100e01011e",
  T: "1f040404040404",
  U: "1111111111110e",
  V: "11111111110a04",
  W: "1111111515150a",
  X: "11110a040a1111",
  Y: "11110a04040404",
  Z: "1f01020408101f",
  0: "0e11131519110e",
  1: "040c040404040e",
  2: "1e01010e10101f",
  3: "1e01010e01011e",
  4: "02060a121f0202",
  5: "1f10101e01011e",
  6: "0e10101e11110e",
  7: "1f010204080808",
  8: "0e11110e11110e",
  9: "0e11110f01010e",
  "-": "0000001f000000",
  "/": "01020204080810",
  ".": "00000000000606",
};
function stencil(g, text, m, x, y, z, h) {
  const s = h / 7;
  for (let i = 0; i < text.length; i++) {
    let ch = atlas[text[i]];
    if (!ch) continue;
    for (let j = 0; j < 7; j++) {
      let row = parseInt(ch.slice(j * 2, j * 2 + 2), 16);
      for (let k = 0; k < 5; k++)
        if (row & (16 >> k)) {
          let start = k;
          while (k < 4 && row & (8 >> k)) k++;
          box(
            g,
            m,
            x + (i * 6 - (text.length * 6 - 1) / 2 + (start + k + 1) * 0.5) * s,
            y + (3 - j) * s,
            z,
            s * (k - start + 1),
            s * 1.005,
            s * 0.22,
          );
        }
    }
  }
}
function glyph(g, m, x, y, z, size) {
  const s = size / 27;
  for (const [a, b, w, h] of [
    [0, 0, 27, 2],
    [0, 2, 2, 25],
    [25, 2, 2, 25],
    [2, 25, 12.5, 2],
    [17, 25, 8, 2],
    [12.5, 2, 2, 3],
    [4, 4, 10.5, 2],
    [18, 4, 5, 2],
    [4, 6, 2, 17],
    [21, 6, 2, 17],
    [6, 21, 15, 2],
    [2, 12.5, 2, 2],
    [12.5, 23, 2, 2],
  ])
    box(g, m, x + (a + w * 0.5 - 13.5) * s, y + (13.5 - b - h * 0.5) * s, z, w * s, h * s, 0.45 * s);
}
const wvert = `varying vec3 p; varying vec4 coord;
void main(){p=(modelMatrix*vec4(position,1.)).xyz;coord=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position=coord;}`;
function atmosphere() {
  sky = mesh(
    scene,
    new T.SphereGeometry(480, 48, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { ...roofUniforms, noiseTex: u(grain), clock: tick, night: u(0) },
      vertexShader: wvert,
      fragmentShader: `
  varying vec3 p;uniform sampler2D noiseTex;uniform float clock,night;uniform int roofId;uniform vec3 lowSky,highSky;
  float cloud(vec2 a){
    float b=0.;float f=.52;
    for(int i=0;i<6;i++){vec2 t=fract(a);t=t*t*(3.-2.*t);b+=texture2D(noiseTex,(floor(a)+t+.5)/256.).r*f;f*=.5;a=a*2.13+15.72;}
    return b;
  }
  void main(){
    vec3 d=normalize(p-cameraPosition),s=normalize(vec3(.093,.266,-1.));
    float h=max(d.y,0.),k=length(d-s);
    vec3 c=mix(vec3(.96,.30,.15),vec3(.32,.135,.34),smoothstep(.015,.25,h));
    c=mix(c,vec3(.033,.055,.165),smoothstep(.19,.48,h));
    c=mix(c,vec3(.004,.007,.037),smoothstep(.4,.89,h));
    c+=vec3(1.,.36,.06)*.058/(.055+k*k*8.);
    float b=cloud(d.xz/(h+.065)*vec2(1.7,4.)+clock*.016);
    c=mix(c,c*vec3(.39,.41,.69)+vec3(.028,.01,.05),smoothstep(.41,.72,b)*smoothstep(.00,.14,h));
    c+=vec3(.46,.115,.036)*smoothstep(.50,.6,b)*exp(-abs(h-.19)*17.);
    c+=vec3(3.4,1.78,.78)*(1.-smoothstep(.085,.086,k))*(1.1-smoothstep(.52,.86,b)*.6);
    c+=max(0.,texture2D(noiseTex,d.xy*5.).r-.972)*15.*smoothstep(.35,.6,h);
    vec3 dusk=mix(vec3(.17,.048,.27),vec3(.004,.009,.05),smoothstep(.02,.43,h));
    dusk+=vec3(.018,.085,.19)*b+vec3(.67,.84,1.3)*(1.-smoothstep(.065,.067,k));
    dusk+=max(0.,texture2D(noiseTex,d.xy*5.).r-.93)*3.*smoothstep(.14,.48,h);
    c=mix(c,dusk,night);
    if(roofId!=0){
      vec3 gradient=mix(lowSky,highSky,smoothstep(.015,.60,h));
      float plume=smoothstep(.3,.78,b);
      c=gradient*(.65+.46*plume);
      if(roofId==1 || roofId==3 || roofId==5){
        c=mix(c,vec3(1.08,.99,.94),plume*(roofId==3?.63:.38));
        c+=vec3(1.,.74,.45)*.026/(.047+5.*k*k);
      }else if(roofId==2){
        c+=vec3(1.7,.51,.082)*exp(-5.*k);
        c+=vec3(3.,1.2,.22)*(1.-smoothstep(.117,.119,k))*(.4+.7*plume);
      }else if(roofId==7){
        c+=vec3(1.39,.044,.008)*pow(plume,3.)*exp(-abs(h-.2)*5.);
        c+=vec3(1.8,.11,.036)*exp(-abs(d.x)*25.);
      }else{
        c+=max(0.,texture2D(noiseTex,d.xy*5.).r-.939)*4.*smoothstep(.1,.43,h);
        if(roofId==4){
          float a=d.x*3.4+d.z+clock*.115+.28*b;
          float band=h-.31-.135*sin(a)-.083*sin(2.83*a);
          float curtain=exp(-abs(band)*(band>0.?5.:47.))*(.26+.51*b+.045*sin(34.*a)+.04*sin(52.*a));
          c+=mix(vec3(.02,1.2,.6),vec3(.42,.1,1.),smoothstep(.01,.28,band))*curtain;
        }
      }
    }
    gl_FragColor=vec4(c,1.);
  }`,
    }),
  );
  const towers = group(scene);
  const facade = new T.ShaderMaterial({
    uniforms: { ...roofUniforms, noiseTex: u(grain) },
    vertexShader: `varying vec3 p,n;
    void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec3 p,n;uniform sampler2D noiseTex;uniform int roofId;uniform vec3 lowSky,highSky;
  void main(){
    vec2 a=vec2(p.x+p.z,p.y)*vec2(1.36,1.18);vec2 cell=floor(a);
    float l=length(p-cameraPosition);vec4 q=texture2D(noiseTex,(cell+.5)/256.);
    float f=texture2D(noiseTex,vec2(floor((p.x-p.z)*.073),floor(a.y)) /256.).r;
    vec2 border=1.-smoothstep(vec2(.30,.24),vec2(.375,.33),abs(fract(a)-.5));
    vec2 cellUV=fract(a);
    float shutter=step(.12,fract(a.x*.25));
    float floors=step(.16,fract(a.y*.2));
    float light=border.x*border.y*(.018+step(.72,q.r*.67+f*.53)*q.g)*shutter*floors*step(abs(n.y),.1);
    vec3 c=vec3(.009,.014,.036)*(.65+f+abs(n.x));
    c+=mix(vec3(.1,.35,.77),vec3(1.,.47,.16),step(.55,f))*light;
    c+=vec3(.045,.021,.034)*max(-n.x,0.);
    c*=.62+shutter*.23+floors*.14;
    c+=vec3(.083,.105,.181)*smoothstep(.97,.998,fract(a.x/8.));
    c*=mix(.33,1.,smoothstep(.05,.1,fract(a.y/10.)));
    float haze=1.-exp(-max(l-24.,0.)*.009);
    vec3 smog=mix(vec3(.71,.25,.24),vec3(.15,.12,.28),smoothstep(2.,50.,p.y));
    if(roofId!=0){
      smog=mix(lowSky,highSky,smoothstep(2.,56.,p.y));
      c+=highSky*.15*abs(n.x);
    }
    c=mix(c,smog,haze*.83);
    gl_FragColor=vec4(c,1.);
  }`,
  });
  let beacons = [ice, ember, ruby, blue, mint];
  for (let i = 0; i < 590; i++) {
    const x = (rand() - 0.5) * 410,
      z = (rand() - 0.5) * (mapLength + 270) + mapCentre;
    if (Math.abs(x) < 38 && z < 35 && z > gateAt(lastRoof) - 25) continue;
    const w = 6 + rand() * 15,
      d = 6 + rand() * 16;
    let top = rand() ** 2 * 61 - 4;
    if (z < -70 && x > -16 && x < 54) top *= 0.22;
    if (Math.abs(x) < 48) top *= 0.74;
    const b = beacons[i % 5];
    box(towers, facade, x, top - 65, z, w, 130, d);
    if (i % 3 !== 0) box(towers, facade, x, top + 1, z, w * 0.7, 2, d * 0.64);
    if (i % 2 === 0) {
      cyl(towers, carbon, x, top + 3, z, 0.114, 8);
      box(towers, ruby, x, top + 7, z, 0.32, 0.5, 0.32);
      for (let j = 0; j < 3; j++) box(towers, b, x, top - 1 - j * 0.66, z, w + 0.15, 0.15, d + 0.15);
    } else box(towers, b, x - w / 2, top - 8, z + d / 2, 0.18, 16, 0.18);
  }
  for (const s of [-1, 1])
    for (let i = 0; i < mapLength / 20; i++) {
      const x = s * (34 + (i % 2) * 5),
        z = -12 - i * 20,
        top = [19, 9, 28, 13, 18][i % 5] + s * 3;
      let a = group(towers, x, top, z);
      a.rotation.y = (-s * PI) / 2;
      box(a, facade, 0, -26, 0, 14, 52, 12);
      box(a, carbon, 0, -7, 6, 11, 13, 0.5);
      // Leave a few neon landmarks among the illustrated wall posters.
      if ((i + (s === 1 ? 2 : 0)) % 4 === 0) {
        glyph(a, beacons[(i + (s + 1)) % 5], 0, -6.3, 6.4, 7.2);
        stencil(a, "OMARCHY", white, 0, -12, 6.4, 1);
      } else if (i % 4 === 1) {
        for (let j = 0; j < 4; j++) stencil(a, "ARCH"[j], beacons[i % 5], 0, -2.8 - j * 2.24, 6.4, 1.9);
        stencil(a, "AGENT", white, 0, -12, 6.4, 1);
      } else if (i % 4 === 3) {
        for (let j = 0; j < 13; j++)
          box(a, j % 5 === 0 ? beacons[i % 5] : slate, 0, -2 - j * 0.8, 6.3, 9.5, 0.51, 0.2).rotation.x =
            0.28;
      } else {
        const edition = (i / 2 + 3) % prints.length;
        printPanel(a, edition, true, 0, -7, 6.31, 10.72, 12.8);
      }
      for (let j = -6; j <= 6; j += 12) box(a, beacons[i % 5], j, -9, 6, 0.19, 23, 0.2);
    }
  bake(towers, false);
  for (let i = 0; i < 37; i++) {
    let o = group(scene);
    o.position.set(rand() * 240 - 120, 6 + rand() * 29, halfDepth - rand() * mapLength);
    let s = i % 3 ? 1 : -1;
    shell(o, slate, 0, 0, 0, 3.5, 0.56, 1.5, 0.22);
    shell(o, carbon, 0, 0.34, 0, 1.85, 0.5, 1, 0.2);
    box(o, s > 0 ? ruby : ice, -s * 2, 0, 0, 2, 0.1, 1.1);
    glow(o, s > 0 ? red : cyan, -s, 0, 0, 5, 1);
    cars.push({ o, s });
  }
}
function pavement() {
  const mat = new T.ShaderMaterial({
    uniforms: {
      noiseTex: u(grain),
      surfaces: u(districts.map(d => roofDesigns[d.label].surface)),
      stripes: u(districts.map(d => roofDesigns[d.label].stripe)),
      reflection: u(mirror.texture),
      clock: tick,
      radius: pulseRadius,
      origin: scanOrigin,
      simple: u(false),
    },
    vertexShader: wvert,
    fragmentShader: `varying vec3 p;varying vec4 coord;uniform sampler2D noiseTex,reflection;uniform float clock,radius;uniform vec3 origin,surfaces[${districts.length}],stripes[${districts.length}];uniform bool simple;
  float hash(vec2 a){return texture2D(noiseTex,a/256.).g;}
  void main(){
    // Sample the district at each point so a previous roof keeps its markings
    // after the player crosses a gate, including when looking back.
    int roofId=int(clamp(floor(.5-p.z/${roofDepth.toFixed(1)}),0.,${lastRoof.toFixed(1)}));
    float deckCenter=-float(roofId)*${roofDepth.toFixed(1)};
    vec3 stripe=stripes[roofId],floorTint=surfaces[roofId];
    vec2 v=p.xz;vec2 uv=coord.xy/coord.w*.5+.5;
    vec3 eye=normalize(cameraPosition-p);float f=1.-max(eye.y,0.);
    vec4 grit=texture2D(noiseTex,v*.31);
    float wet=smoothstep(.36,.69,hash(v*1.25)*.54+hash(v*4.2)*.32+grit.r*.14);
    vec2 ripple=texture2D(noiseTex,v*.043+clock*.015).rg-.5;
    float h=hash(v*vec2(5.,57.))-.5;
    vec2 offset=(ripple*.026+vec2(grit.r-.5,h)*.067)*(1.-wet*.89);
    vec3 reflectColor=simple?floorTint*.65:texture2D(reflection,vec2(uv.x,1.-uv.y)+offset).rgb;
    vec2 tile=abs(fract(v/vec2(3.,2.))-.5)*vec2(3.,2.);
    float seam=min(1.5-tile.x,1.-tile.y);
    float bolt=length(tile-vec2(1.416,.917));
    float grate=abs(abs(p.x)-3.37);
    vec3 c=floorTint*(.46+grit.b*.73+hash(floor(v/vec2(3.,2.)))*.43);
    c+=vec3(.024,.022,.018)*step(seam,.032);
    float band=abs(abs(v.x)-2.74);
    float line=max(step(band,.061),step(abs(band-.21),.018));
    line=max(line,step(abs(abs(v.x)-20.95),.48)*step(.5,fract((v.y+v.x)*1.2)));
    line=max(line,step(.84,fract(v.y*.25))*step(abs(abs(v.x)-2.25),.21));
    if(roofId==1){
      c+=vec3(.022,.11,.14)*step(.965,fract((v.x+v.y)*.5));
      line=max(line,step(abs(abs(v.x)-8.),.045));
    }else if(roofId==2 || roofId==5){
      vec2 wood=v*vec2(2.5,.26);
      wood.y+=floor(wood.x)*.37;
      c*=.71+.35*hash(floor(wood))+.28*hash(wood*vec2(16.,.8));
      seam=min(abs(fract(wood.x)-.5)*.44,abs(fract(wood.y)-.5)*3.);
      line=step(abs(abs(v.x)-2.4),.064);
      if(roofId==5){
        vec2 petals=v*2.;
        float density=hash(floor(petals));
        vec2 seed=fract(petals)-.5;
        c=mix(c,vec3(1.,.48,.61),step(.78,density)*step(length(seed*vec2(1.,2.)),.1));
      }
    }else if(roofId==3){
      c*=.67+.6*hash(v*2.3);
      line=max(line,step(abs(abs(v.x)-5.3),.39)*step(.51,fract(v.y+abs(v.x))));
      c*=.58+.42*smoothstep(.0,.17,abs(abs(v.x)-1.7+.17*sin(v.y*.71)));
    }else if(roofId==4 || roofId==7){
      float circuit=abs(fract(length(v-vec2(0.,deckCenter))*.32)-.5);
      c+=stripe*(.09+step(circuit,.009)*.93)*(.62+.38*grit.b);
      line*=.36;
    }else if(roofId==6){
      line=step(abs(abs(v.x)-2.),.08);
      c+=stripe*step(abs(abs(v.x)-2.34),.06)*step(.1,fract(v.y*.43-clock));
    }
    c=mix(c,stripe,line*smoothstep(.18,.55,grit.g));
    if(roofId!=2 && roofId!=3 && roofId!=5)c+=reflectColor*(.07+f*f*.25+wet*.23)*(.52+.48*grit.b);
    c*=mix(.19,1.,smoothstep(.004,.018,seam));
    c*=.28+.72*smoothstep(.017,.029,bolt);
    c+=vec3(.064)*smoothstep(.029,.031,bolt)*(1.-smoothstep(.031,.038,bolt));
    c=mix(c,vec3(.028,.042,.053)*(.6+.54*grit.r),1.-smoothstep(.172,.19,grate));
    c*=1.-(1.-smoothstep(.11,.14,grate))*step(.34,fract(p.z*10.))*.93;
    c+=vec3(.15,1.6,1.4)*(1.-smoothstep(0.,.38,abs(length(p-origin)-radius)));
    gl_FragColor=vec4(c,1.);
  }`,
  });
  deck = mesh(scene, new T.PlaneGeometry(roofWidth, mapLength), mat, 0, 0, mapCentre);
  deck.rotation.x = -PI / 2;
  const shade = mesh(
    world,
    deck.geometry,
    new T.ShadowMaterial({ color: 0x06091b, opacity: 0.47 }),
    0,
    0.005,
    mapCentre,
  );
  shade.rotation.x = -PI / 2;
  shade.receiveShadow = true;
  let pos = [],
    colors = [];
  for (let i = 0; i < 3200; i++) {
    let x = rand() * 52 - 26,
      y = rand() * 20,
      z = rand() * 52 - 26,
      h = 0.12 + 0.095 * Math.cos(z * 3);
    pos.push(x, y, z, x + h * 0.21, y + h, z);
    colors.push(0.025, 0.03, 0.055, 0.49, 0.56, 0.82);
  }
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const drops = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { clock: tick },
    vertexShader: `
    attribute vec3 color; varying vec3 fade;uniform float clock;
    void main(){
      vec3 q=position;float speed=13.+1.6*sin(floor(q.z*2.));
      float tail=step(.1,color.r);
      float len=.12+.095*cos(q.z*3.);
      q.y=mod(q.y-clock*speed-tail*len,20.)-9.+tail*len;
      fade=color*smoothstep(0.,1.,q.y+9.)*smoothstep(0.,1.,11.-q.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
    }`,
    fragmentShader: `
    varying vec3 fade;void main(){gl_FragColor=vec4(fade,.31);}`,
  });
  rain = new T.LineSegments(geo, drops);
  rain.frustumCulled = false;
  scene.add(rain);
}
const shadowMat = new T.MeshBasicMaterial({
  map: haloTex,
  color: 0x020315,
  transparent: true,
  depthWrite: false,
  opacity: 0.94,
});
function contact(g, x, z, w, d) {
  let a = mesh(g, quad, shadowMat, x, 0.016, z, w, d, 1);
  a.rotation.x = -PI / 2;
  return a;
}
function obstacle(x, z, w, d, h, type, finish) {
  const obj = { x, z, w, d, h };
  walls.push(obj);
  crates.push(obj);
  let g = group(world, x, 0, z);
  contact(g, 0, 0, w * 2.7, d * 2.7);
  let hv = type === 1,
    painted = type === 2,
    skin = hv ? finish.shell : painted ? finish.panel : slate;
  shell(g, carbon, 0, h * 0.5, 0, w, h, d, 0.12);
  shell(g, skin, 0, h * 0.5, 0, w + 0.018, h - 0.21, d + 0.012, 0.13);
  for (let s of [-1, 1]) {
    let a = group(g);
    a.rotation.y = s === 1 ? 0 : PI;
    const front = d / 2;
    box(a, rubber, 0, h * 0.51, front, w - 0.42, h * 0.62, 0.07);
    if (hv) {
      for (let i = 0; i < 12; i++)
        box(a, slate, 0, h * (0.24 + i * 0.05), front + 0.055, w - 0.55, 0.064, 0.12).rotation.x = 0.5;
      for (let j = -1; j <= 1; j++)
        box(a, carbon, j * w * 0.31, h * 0.51, front + 0.12, 0.045, h * 0.64, 0.06);
    } else {
      box(a, skin, 0, h * 0.51, front + 0.04, w - 0.53, h * 0.55, 0.054);
      for (let i = -1; i <= 1; i += 2)
        box(a, carbon, i * w * 0.33, h * 0.51, front + 0.09, 0.088, h - 0.18, 0.08);
      const mark = (Math.round(Math.abs(x * 5 + z * 3)) + (s < 0 ? 1 : 0)) % 4;
      if (!mark) glyph(a, ivory, 0, h * 0.53, front + 0.088, Math.min(w * 0.28, h * 0.4));
      else if (mark === 1) {
        const size = Math.min(w * 0.27, h * 0.3);
        for (const j of [-1, 0, 1])
          box(a, ivory, j * size * 0.48, h * 0.53, front + 0.088, size * 0.25, size, 0.018).rotation.z =
            -0.38;
      } else {
        const code = String(1 + Math.round(Math.abs(z) / roofDepth)).padStart(2, "0");
        stencil(
          a,
          (mark === 2 ? "SYS-" : "BAY-") + code,
          ivory,
          0,
          h * 0.54,
          front + 0.1,
          Math.min(0.32, w * 0.103, h * 0.26),
        );
      }
    }
    box(a, carbon, -w / 2 + 0.09, h / 2, 0, 0.22, h + 0.015, d + 0.025);
    box(a, painted ? white : ice, 0, h - 0.086, front + 0.04, w * 0.33, 0.032, 0.04);
    for (let j = 0; j < 5; j++)
      box(a, ivory, -w * 0.36 + j * 0.109, 0.102, front + 0.039, 0.054, 0.132, 0.021).rotation.z = -0.42;
    const side = group(a, -w / 2 - 0.035, 0, 0);
    side.rotation.y = -PI / 2;
    box(side, carbon, 0, h * 0.51, 0, d * 0.81, h * 0.79, 0.03);
    box(side, skin, 0, h * 0.51, 0.019, d * 0.76, h * 0.71, 0.04);
    box(side, rubber, 0, h * 0.58, 0.047, d * 0.61, h * 0.42, 0.033);
    for (let j = 0; j < 7; j++)
      box(side, steel, 0, h * (0.406 + j * 0.056), 0.068, d * 0.59, h * 0.022, 0.056).rotation.x = -0.41;
    for (let j of [-1, 1]) {
      box(side, steel, j * d * 0.367, h * 0.5, 0.048, 0.081, h * 0.71, 0.074);
      for (let k of [0.191, 0.81]) cyl(side, edge, j * d * 0.367, h * k, 0.091, 0.034, 0.022, "z", 6);
    }
    box(side, painted ? amber : ice, 0, h * 0.875, 0.058, d * 0.31, 0.035, 0.047);
    box(side, carbon, 0, h * 0.21, 0.052, d * 0.61, 0.16, 0.03);
    for (let j = 0; j < 6; j++)
      box(side, paint, (-0.228 + j * 0.09) * d, h * 0.21, 0.072, d * 0.041, 0.113, 0.029).rotation.z =
        -0.4;
    for (let j = 0; j < 3; j++)
      box(a, carbon, -w * 0.5 + 0.061, h + 0.033, -d * 0.375 + j * d * 0.375, 0.49, 0.103, 0.179);
  }
  if (hv) {
    let r = Math.min(w, d) * 0.385;
    cyl(g, rubber, 0, h, 0, r, 0.05, "y", 32);
    let a = group(scene, x, h + 0.047, z);
    fans.push(a);
    for (let j = 0; j < 7; j++) {
      let b = group(a);
      b.rotation.y = (j * TAU) / 7;
      box(b, steel, 0, 0, r * 0.51, r * 0.38, 0.062, r * 0.87).rotation.z = 0.2;
    }
    bake(a, false);
    cyl(g, carbon, 0, h + 0.1, 0, 0.15, 0.18);
  }
}
function rooftop(i) {
  const z = roofZ(i),
    district = districts[i],
    b = flat(district.color, 2.45),
    a = group(world, 0, 0, z),
    face = group(a, 0, 0, -4);
  for (const [x, d, w, l, h, t] of district.cover) obstacle(x, z + d, w, l, h, t, roofDesigns[district.label]);
  landmark(i, a, b);
  districtDetails(district, a, b);
  hangBanner(a, i, b);
  for (let s of [-1, 1]) {
    for (let j = -halfDepth; j < halfDepth; j += 4) {
      const x = s * (halfWidth - 0.1);
      box(a, slate, x, 0.18, j + 2, 0.28, 0.36, 4);
      box(a, steel, x, 0.55, j, 0.2, 1.1, 0.2);
      box(a, b, x, 1.12, j, 0.21, 0.08, 0.21);
      for (let h of [0.58, 0.99]) box(a, carbon, x, h, j + 2, 0.09, 0.063, 4);
    }
    for (let j of [-10, 4]) {
      let lamp = group(a, s * (halfWidth - 0.5), 0, j);
      cyl(lamp, carbon, 0, 3, 0, 0.092, 6);
      box(lamp, slate, -s * 0.86, 6, 0, 1.9, 0.21, 0.34);
      box(lamp, white, -s * 0.98, 5.87, 0, 1.53, 0.06, 0.32);
      glow(lamp, 0xffbf88, -s * 1, 5.8, 0, 3, 1);
      rod(lamp, steel, V(0, 5, 0), V(-s, 6, 0), 0.054);
    }
    let x = s * 9.7;
    obstacle(s * 12.7, gateAt(i), 18.6, 2, 4.4, 1, roofDesigns[district.label]);
    if (s === 1) {
      gateDisplay(face, i, district.label === "TRANSIT" ? 10.9 : 11.65, b);
    } else {
      box(face, carbon, x, 6, -15, 11, 3.7, 2.02);
      for (let k = -4; k <= 4; k++) box(face, steel, x + k, 6, -13.97, 0.06, 3.62, 0.05);
      box(face, b, x, 7.9, -15, 11, 0.11, 2.1);
      glyph(face, b, x - 2.9, 6.07, -13.79, 2.86);
      stencil(face, "0" + (i + 1), white, x + 1.5, 6.49, -13.8, 1.8);
      stencil(face, district.label, b, x + 1.5, 5.03, -13.81, 0.56);
    }
    for (let k = 0; k < 3; k++) {
      cyl(face, slate, x + s * (3 + k * 0.59), 8, -15, 0.1, 5 + k * 2);
      cyl(face, hot, x + s * (3 + k * 0.59), 10.6 + k, -15, 0.09, 0.23);
    }
    box(face, steel, 3.29 * s, 2.44, -15, 0.53, 4.88, 2.12);
    box(face, b, 3.29 * s, 2.44, -13.91, 0.105, 4.65, 0.05);
    for (let j = 0; j < 6; j++)
      box(face, paint, 3.28 * s, 0.21 + j * 0.22, -13.88, 0.44, 0.093, 0.06).rotation.z = 0.29 * s;
    const item = group(scene, s * (i === 0 ? 12 : 18), 0.77, z + (i === 0 ? 9 : 13));
    shell(item, carbon, 0, 0, 0, 0.75, 0.72, 0.64);
    box(item, mint, 0, 0, 0, 0.79, 0.13, 0.67);
    box(item, mint, 0, 0, 0, 0.13, 0.76, 0.69);
    glow(item, lime, 0, 0, 0, 2.4);
    medkits.push(item);
  }
  for (let h of [4.5, 5]) box(face, carbon, 0, h, -15, 7.2, 0.44, 2);
  for (let j = 0; j < 8; j++) box(face, steel, 0, 4.76, -14.15 + 0.24 * j, 6.36, 0.42, 0.075);
  let door = group(scene, 0, 0, gateAt(i));
  for (let j = 0; j < 15; j++) box(door, ruby, 0, 0.17 + j * 0.281, 0, 6.4, 0.026, 0.035);
  stencil(door, "LOCK", white, 0, 2.31, 0.075, 0.49);
  bake(door, false);
  gates.push(door);
  let halo = group(world, 0, 0, gateAt(i));
  for (let k = 0; k < 3; k++) box(halo, b, 0, 0.023, 0.57 + k * 0.33, 5, 0.02, 0.089);
  for (let s of [-1, 1]) glow(face, district.color, s * 3.3, 2, -13.7, 2, 7, 0.59);
}
function city() {
  world = group(scene);
  preparePosters();
  atmosphere();
  pavement();

  box(world, slate, 0, 0.54, halfDepth, roofWidth, 1.1, 0.35);
  box(world, ruby, 0, 1.11, halfDepth, roofWidth, 0.05, 0.18);
  for (let s of [-1, 1]) {
    for (let j = 0; j < mapLength / 4.6; j++) {
      let z = halfDepth - j * 4.6;
      box(world, carbon, s * 22.8, 0.2, z, 1, 0.33, 4.37);
      box(world, ice, s * 22.8, 0.4, z, 0.07, 0.07, 3.84);
    }
  }
  // Separate batches keep distant roofs out of both the camera and reflection pass.
  bake(world);
  const root = world;
  for (let i = 0; i < districts.length; i++) {
    world = group(root);
    roofs.push(world);
    rooftop(i);
    bake(world);
  }
  world = root;
  skylineDetails();
  exitRing = group(scene, 0, 0, gateAt(lastRoof) + 0.3);
  for (let j = 0; j < 3; j++) {
    let a = mesh(exitRing, new T.RingGeometry(1.55 + j * 0.21, 1.6 + j * 0.21, 64), mint, 0, 0.03, 0);
    a.rotation.x = -PI / 2;
  }
  stencil(exitRing, "EXIT", mint, 0, 2, 0, 0.54);
  glow(exitRing, lime, 0, 1, 0, 4, 5);
}

let towerCore,
  rotors = [],
  trains = [],
  mist = [];
const frost = flat(0x8effff, 2.15),
  amber = flat(0xffad45, 2.6);
function skylineDetails() {
  const utilities = group(world);
  for (const s of [-1, 1]) {
    // Bundles over the service lanes. Catenaries are sampled in local space.
    for (let k = 0; k < 4; k++) {
      const sag = 2.4 + k * 0.24;
      const points = Array.from({ length: 24 }, (_, j) => {
        const t = j / 23;
        return V(s * (22.2 - 9.97 * t + k * 0.22), 12.9 + t * 5.7 - 4 * t * (1 - t) * sag, 8 - 27 * t);
      });
      mesh(
        utilities,
        new T.TubeGeometry(new T.CatmullRomCurve3(points), 26, k === 0 ? 0.071 : 0.033, 6),
        rubber,
      );
      if (!k)
        for (let j = 1; j < 23; j += 3) {
          const p = points[j];
          box(utilities, carbon, p.x, p.y, p.z, 0.24, 0.24, 0.31);
          box(utilities, amber, p.x, p.y - 0.096, p.z, 0.25, 0.052, 0.33);
        }
    }
    cyl(utilities, slate, s * 22.25, 6.5, 8, 0.19, 13.5);
    cyl(utilities, steel, s * 12.56, 11.48, -19, 0.12, 14.56);
    box(utilities, steel, s * 12.56, 18.6, -19, 1.4, 0.15, 0.23);
    box(utilities, ruby, s * 12.56, 18.9, -19, 0.16, 0.22, 0.16);
    box(utilities, steel, s * 22.25, 12.9, 8, 2.32, 0.19, 0.22);
    for (let j = 0; j < districts.length; j++) {
      let post = group(utilities, s * 23, 0, roofZ(j));
      cyl(post, slate, 0, 0.38, 0, 0.34, 39, "z");
      cyl(post, paint, 0, 1, 0, 0.19, 39, "z");
      for (let k = -18; k < 20; k += 2) {
        box(post, steel, 0, 0.54, k, 0.93, 1.41, 0.084);
        box(post, carbon, -s * 0.47, 0.56, k, 0.11, 1.47, 0.18);
      }
    }
    // Moving illuminated commuter rail behind the roof line.
    let rail = group(utilities, s * 26, 4.7, mapCentre);
    box(rail, steel, 0, -0.3, 0, 2.7, 0.53, mapLength + 82);
    box(rail, carbon, 0, -0.77, 0, 1.3, 0.46, mapLength + 82);
    box(rail, s === 1 ? blue : ember, -s * 1.36, -0.23, 0, 0.08, 0.042, mapLength + 82);
    for (let j = -mapLength / 2; j <= mapLength / 2; j += 12) {
      box(rail, slate, 0, -6, j, 1.03, 10, 1.2);
      rod(rail, steel, V(0, -4, j), V(0, -1, j + 3), 0.24);
    }
    let train = group(scene, s * 26, 4.74, mapCentre);
    for (let j = 0; j < 4; j++) {
      let car = group(train, 0, 1.31, j * 10);
      shell(car, ceramic, 0, 0, 0, 2.54, 2.53, 9.87, 0.34);
      shell(car, obsidian, 0, 0.19, 0, 2.58, 1.31, 9.93, 0.31);
      for (let k = -3; k <= 3; k++) {
        box(car, k % 3 ? frost : blue, -s * 1.3, 0.196, k * 1.2, 0.025, 0.73, 1.06);
        box(car, carbon, -s * 1.32, 0.195, k * 1.2, 0.036, 0.037, 1.07);
      }
      box(car, ember, -s * 1.29, -0.79, 0, 0.042, 0.083, 9.25);
      for (let d of [-1, 1]) box(car, white, d * 0.77, -0.74, -s * 4.92, 0.54, 0.12, 0.17);
    }
    bake(train, false);
    trains.push({ train, s });
  }
  // Glass Exchange, a covered interchange with a spine of lit trusses.
  let glass = group(utilities, 0, 0, roofZ(1));
  const roof = flat(0x30759d, 1, {
    transparent: true,
    opacity: 0.29,
    side: T.DoubleSide,
    depthWrite: false,
  });
  for (let j = -10; j <= 10; j += 5) {
    for (let s of [-1, 1]) {
      const truss = group(glass, 0, 0, j);
      box(truss, slate, s * 21.84, 3.39, 0, 0.49, 6.8, 0.76);
      box(truss, ice, s * 21.57, 4.45, 0.03, 0.05, 4.25, 0.2);
      rod(truss, carbon, V(s * 21.83, 6.7, 0), V(s * 11, 10, 0), 0.34);
      rod(truss, ice, V(s * 21.59, 6.39, 0), V(s * 10.6, 9.75, 0), 0.057);
      box(truss, steel, s * 6.93, 10, 0, 8.5, 0.39, 0.44);
      box(truss, ice, s * 6.93, 9.79, 0, 6.62, 0.04, 0.095);
      if (j < 10) box(truss, roof, s * 6.93, 10, 2.5, 8.5, 0.065, 4.95);
    }
  }
  for (let k = -2; k <= 2; k++) {
    box(glass, carbon, k * 1.22, 10.06, 0, 1.15, 0.74, 22.5);
    box(glass, k % 2 ? ice : blue, k * 1.22, 9.66, 0, 0.11, 0.055, 22.5);
  }
  bake(utilities);
  // Kernel Spire rises behind the extraction platform.
  towerCore = group(scene, 0, 0, gateAt(lastRoof) - 13);
  cyl(towerCore, carbon, 0, 11, 0, 6.85, 49, "y", 24);
  for (let j = 0; j < 16; j++) {
    let post = group(towerCore);
    post.rotation.y = (TAU * j) / 16;
    box(post, steel, 0, 13, 6.8, 1.25, 38 + 4 * Math.cos(j * 1.6), 0.87);
    box(post, ember, 0, 12, 7.28, 0.105, 37, 0.07);
    for (let k = 0; k < 6; k++) box(post, carbon, 0, 4 + k * 4.25, 7.39, 1.68, 0.36, 0.31);
  }
  bake(towerCore, false);
  for (let j = 0; j < 3; j++) {
    const ring = group(scene, 0, 10 + j * 5.6, gateAt(lastRoof) - 13);
    for (let k = 0; k < 28; k++) {
      const pivot = group(ring);
      pivot.rotation.y = (TAU * k) / 28;
      box(pivot, slate, 0, 0, 8.12, 1.83, 0.96, 1.3);
      box(pivot, k % 4 === 1 ? white : ember, 0, 0, 8.81, 1.59, 0.19, 0.08);
    }
    bake(ring, false);
    rotors.push(ring);
  }
  const steamMat = new T.SpriteMaterial({
    map: haloTex,
    color: 0x9bb3dc,
    transparent: true,
    depthWrite: false,
    opacity: 0.24,
    blending: T.AdditiveBlending,
  });
  for (let i = 0; i < 52; i++) {
    let sprite = new T.Sprite(steamMat);
    scene.add(sprite);
    const fan = fans[(i * 3) % fans.length];
    mist.push({ sprite, origin: fan.position, phase: rand(), spread: rand() });
  }
}
function animateDistrict(t) {
  sky.material.uniforms.night.value = districts[level].sky;
  roofs.forEach((group, i) => (group.visible = Math.abs(roofZ(i) - P.pos.z) < 83));
  for (const { model, spin, axis } of machines) model.rotation[axis] = t * spin;

  trains.forEach(
    ({ train, s }) =>
      (train.position.z =
        (((t * 20 + (s === 1 ? 65 : 250)) % (mapLength + 120)) - (mapLength + 120) * 0.5) * s +
        mapCentre),
  );
  rotors.forEach((ring, j) => (ring.rotation.y = t * (0.16 + j * 0.11) * (j === 1 ? -1 : 1)));
  for (const { sprite, origin, phase, spread } of mist) {
    let age = (phase + t * 0.36) % 1;
    let w = Math.sin(PI * age) * (2.1 + spread * 2.74);
    sprite.scale.set(w, w * 0.76, 1);
    sprite.position.copy(origin).add(V(age * (2 + spread), age * 2.3 - 0.18, spread - 0.5));
  }
}
