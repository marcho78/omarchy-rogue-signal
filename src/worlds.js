// Chapter II consists of four self-contained corrupted Omarchy sectors (60 × 64 m).
// Coordinates inside builders are local to each sector; gameplay positions add roofZ(index).
const realms = [],
  gemGeo = new T.OctahedronGeometry(1),
  roundGeo = new T.SphereGeometry(1, 18, 12);
const hoop = (g, m, x, y, z, r, t = 0.04) => mesh(g, new T.TorusGeometry(r, t, 6, 64), m, x, y, z);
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
      cores: [],
      vents: [],
      mines: [],
      decks: [],
      flora: [],
      rings: [],
      warps: [],
      cafes: [],
      turrets: [],
      lasers: [],
      movers: [],
      targets: [],
      boostStrips: [],
      pitBay: null,
      floaters: [],
      ground: null,
      shine: flat(environments[d.kind].trim,environments[d.kind].trimPower),
    });
    const realm = realms[realms.length - 1];
    for (const dk of d.decks || []) {
      const [x, z, w, depth, y, ramp = null, y0 = 0] = dk;
      realm.decks.push({ x, z: z + base, w, d: depth, y, ramp, y0 });
    }
    for (const [x, z, w, depth, h, _s = 0, y0 = 0] of d.cover)
      walls.push({ x, z: z + base, w, d: depth, h, y0 });
    for (const [x, z, w, depth, h, _s = 0, y0 = 0] of d.rooms || [])
      walls.push({ x, z: z + base, w, d: depth, h, y0 });
    for (const [x, z, ay = 0] of d.aid) {
      const m = group(scene, x, 0.8 + ay, z + base);
      mesh(m, gemGeo, carbon, 0, 0, 0, 0.53, 0.63, 0.53);
      for (const s of [-1, 1]) {
        box(m, mint, 0, 0, s * 0.4, 0.57, 0.13, 0.065);
        box(m, mint, 0, 0, s * 0.4, 0.13, 0.57, 0.065);
      }
      disc(m, mint, 0, 0, 0, 0.56, 0.019);
      glow(m, lime, 0, 0, 0, 2);
      medkits.push(m);
    }
    gates.push(group(root, 0, 0, -arenaHalfD(index) + 3));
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
      vec2 f=n.xz/(.22+abs(n.y));
      float cloud=clouds(f*vec2(.014,.045)+clock*.0006);
      vec3 col=mix(horizon,topColor,smoothstep(-.04,.58,n.y));
      #if WORLD == 0
        // Dense urban rain, brighter at street level.
        col=mix(vec3(.012,.038,.072),vec3(.043,.36,.57),pow(clamp(1.-n.y,0.,1.),2.7));
        col*=.64+.62*cloud;
      #elif WORLD == 1
        col=mix(vec3(.097,.044,.176),vec3(.009,.006,.041),smoothstep(.03,.68,n.y))*(.52+cloud*.8);
        col+=vec3(.13,.15,.047)*smoothstep(.55,.78,cloud);
        col+=vec3(.24,.17,.4)*pow(max(dot(n,normalize(vec3(-.3,.33,-1.))),0.),45.);
      #elif WORLD == 2
        // Deep submerged ocean water with overhead caustic shafts
        float rays=clouds(vec2(n.x/(.19+max(n.y,0.))*.085,n.z*.008+clock*.0012));
        col*=.32+smoothstep(.34,.8,rays)*1.15;
        col+=vec3(.14,.74,.96)*pow(max(dot(n,normalize(vec3(-.28,.85,-1.))),0.),16.)*.95;
      #elif WORLD == 3
        // The fractured compositor. The sky tears into misregistered, almost monochrome bands.
        float row=floor(n.y*68.);
        float shift=texture2D(grit,vec2(row*.07,floor(clock*2.)*.023)).r;
        float cut=smoothstep(.73,.89,shift)*smoothstep(.05,.48,n.y);
        vec2 p=n.xy+vec2(cut*.082,.0);
        col=mix(vec3(.83,.8,.78),vec3(.079,.073,.104),smoothstep(.0,.63,p.y+cut*.14))*(.7+cloud*.5);
        float line=abs(p.x+.13+p.y*.16);
        col+=vec3(.8,.001,.002)*.007/(.006+line);
        col*=1.-.66*cut;
      #elif WORLD == 4
        col=mix(vec3(.96,.65,.42),vec3(.078,.25,.49),smoothstep(-.04,.58,n.y));
        col+=vec3(.99,.89,.74)*smoothstep(.57,.74,cloud)*smoothstep(.03,.4,n.y)*.56;
        col+=vec3(1.,.74,.38)*pow(max(dot(n,normalize(vec3(-.49,.63,-1.))),0.),44.);
      #elif WORLD == 5
        col=mix(vec3(.044,.15,.12),vec3(.95,.9,.55),smoothstep(-.02,.54,n.y))*(.8+cloud*.8);
        col+=vec3(1.,.84,.34)*pow(max(dot(n,normalize(vec3(.40,.53,-1.))),0.),19.)*2.;
      #elif WORLD == 6
        // Own My Datacenter: crisp arctic polar sky with dancing Aurora Borealis ribbons
        col*=.42+.62*cloud;
        float wave=sin(n.x*5.2+clock*.35+cloud*3.5)*.14+cos(n.x*2.8-clock*.22)*.09;
        float ribbon=exp(-abs(n.y-.34-wave)*15.)*smoothstep(.05,.32,n.y);
        vec3 aurora=mix(vec3(.12,1.15,.68),vec3(.22,.65,1.25),smoothstep(-.3,.4,n.x));
        col+=aurora*ribbon*(.75+.65*cloud);
        col+=max(0.,texture2D(grit,n.xy*6.).r-.964)*9.*smoothstep(.15,.72,n.y);
      #elif WORLD == 7
        col=mix(vec3(.32,.57,.99),vec3(.012,.064,.305),smoothstep(-.08,.6,n.y));
        float puffs=smoothstep(.41,.63,cloud)*smoothstep(.0,.1,n.y);
        col=mix(col,vec3(.94,1.,1.18)*(.6+cloud),puffs);
        col+=vec3(1.,.94,.78)*pow(max(dot(n,normalize(vec3(.45,.5,-.8))),0.),30.);
      #elif WORLD == 8
        // Chronara Quantum Vault: royal sapphire cosmic vault with golden-violet quantum interference waves
        col*=.34+.64*cloud;
        float qWave=sin(n.x*7.5+clock*.42)*cos(n.y*6.2-clock*.26+cloud*2.4);
        float band=smoothstep(.42,.92,abs(qWave))*smoothstep(.02,.55,n.y);
        vec3 qHue=mix(vec3(.42,.52,1.35),vec3(1.25,.88,.28),smoothstep(-.35,.45,sin(n.x*3.+clock*.2)));
        col+=qHue*band*.52;
        col+=max(0.,texture2D(grit,n.xy*6.2).r-.964)*10.*smoothstep(.12,.76,n.y);
      #elif WORLD == 9
        // Sunday Builders Club: twilight indigo zenith with alternating coral & lavender sunburst rays
        col*=.52+.52*cloud;
        vec2 sp=n.xy-vec2(0.,.22);
        float sRad=length(sp);
        if(n.z<0.){
          float ang=atan(sp.y,sp.x);
          float rays=step(0.,sin(ang*14.+clock*.08));
          vec3 rayCol=mix(vec3(.68,.45,.95),vec3(1.,.46,.32),rays);
          col+=rayCol*(1.-smoothstep(.14,.78,sRad))*smoothstep(-.02,.18,n.y)*.58;
          col+=vec3(1.,.58,.24)*(1.-smoothstep(.14,.16,sRad))*1.15;
          col+=vec3(1.,.78,.45)*(.045/(sRad*sRad+.04));
        }
        col+=vec3(.32,.86,1.)*max(0.,texture2D(grit,n.xy*5.5).r-.968)*9.*smoothstep(.24,.78,n.y);
      #elif WORLD == 10
        col=mix(vec3(.21,.274,.286),vec3(.019,.032,.04),smoothstep(-.04,.56,n.y))*(.19+cloud*1.45);
        float sweep=exp(-abs(fract(atan(n.x,-n.z)/6.2832+clock*.09)-.5)*46.);
        col+=vec3(.79,.08,.045)*sweep*smoothstep(.0,.52,n.y)*.38;
      #elif WORLD == 11
        col=mix(vec3(.89,.9,.91),vec3(.27,.36,.48),smoothstep(0.,.8,n.y));
        col*=.64+cloud*.72;
        col+=vec3(.78,.72,.59)*pow(max(dot(n,normalize(vec3(-.42,.59,-.81))),0.),16.);
      #else
        // Total eclipse above the summit. Only the corona reflects off the stone.
        col=mix(vec3(.49,.23,.068),vec3(.026,.016,.025),smoothstep(-.02,.52,n.y))*(.6+.69*cloud);
        if(n.z<0.){
          vec2 p=n.xy-vec2(.0,.35);float r=length(p);
          float flare=clouds(vec2(atan(p.y,p.x)*.045,r*.38-clock*.004));
          col+=vec3(1.,.58,.13)*(.031/(abs(r-.174)+.004)+.47*exp(-8.*r))*(.4+flare);
          col=mix(vec3(.009,.006,.009)+vec3(.2,.05,.003)*pow(min(1.,r/.173),10.),col,smoothstep(.17,.174,r));
          col+=vec3(1.,.84,.52)*4.7*exp(-460.*abs(r-.174));
        }
      #endif
      gl_FragColor=vec4(col,1.);
    }`,
  });
  mesh(root, new T.SphereGeometry(290, 40, 24), mat).renderOrder = -4;
}

function realmFloor(r) {
  const { root, j, d } = r;
  const mat = new T.ShaderMaterial({
    uniforms: {
      noiseTex: u(grain),
      reflection: u(mirror.texture),
      clock: tick,
      radius: pulseRadius,
      origin: scanOrigin,
      simple: u(false),
    },
    defines: { WORLD: j },
    vertexShader: wvert,
    fragmentShader: `varying vec3 p;varying vec4 coord;
    uniform sampler2D noiseTex,reflection;uniform float clock,radius;uniform vec3 origin;uniform bool simple;
    float hash(vec2 a){return texture2D(noiseTex,a/256.).g;}
    void main(){
      vec2 v=p.xz;
      vec2 uv=coord.xy/coord.w*.5+.5;
      vec3 eye=normalize(cameraPosition-p);
      float f=1.-max(eye.y,0.);
      vec4 grit=texture2D(noiseTex,v*.27);
      float large=texture2D(noiseTex,v*.018).r;
      float wet=smoothstep(.34,.68,hash(v*1.1)*.52+hash(v*3.7)*.34+grit.r*.14);
      vec2 ripple=texture2D(noiseTex,v*.038+clock*.012).rg-.5;
      vec2 offset=(ripple*.02+vec2(grit.r-.5,grit.b-.5)*.045)*(1.-wet*.86);
      vec3 refl=simple?vec3(.08,.09,.14):texture2D(reflection,vec2(uv.x,1.-uv.y)+offset).rgb;
      vec2 tile=abs(fract(v*.25)-.5);
      float seam=1.-smoothstep(.478,.5,max(tile.x,tile.y));
      float veins=sin(2.4*v.y+sin(1.8*v.x+clock*.8))+sin(v.x*2.4+cos(v.y*1.3+clock*.7));
      vec3 c;
      #if WORLD == 0
        // Wet rain-slick sunken cyberpunk highway asphalt with amber lane markings
        c=vec3(.048,.052,.072)*(.58+grit.b*.62+large*.35);
        c*=mix(.32,1.,seam);
        float centerLane=max(step(abs(abs(v.x)-.38),.07),step(abs(abs(v.x)-14.2),.09)*step(.38,fract(v.y*.22)));
        float curb=step(28.4,abs(v.x))*step(.5,fract((v.y+v.x)*.7));
        c=mix(c,vec3(.88,.44,.07),max(centerLane,curb)*smoothstep(.15,.55,grit.g));
        c+=refl*(.08+f*f*.28+wet*.24)*(.55+.45*grit.b);
    c*=vec3(.49,.67,.95)*.68;
    float lane=pow(max(0.,cos(v.x*7.1+2.*grit.r)),5.);
    c*=.72+.7*grit.b+.22*wet;
    c+=vec3(1.,.26,.046)*pow(max(1.-abs(v.x+4.62)*.26,0.),3.)*.23*wet;
      #elif WORLD == 1
        // Dark wet mossy datacenter slate with subtle emerald fiber-optic traces
        c=mix(vec3(.018,.042,.058),vec3(.028,.11,.095),large)*(.55+grit.b*.6);
        c*=mix(.35,1.,seam);
        float trace=(1.-seam)*smoothstep(.25,.75,sin(v.x*.6+v.y*.4+clock*1.4)*.5+.5);
        c+=vec3(.13,.25,.045)*trace*.47;
        c+=vec3(.09,.32,.04)*smoothstep(1.68,2.,veins)*grit.r;
        c+=vec3(.01,.03,.036)*wet;
      #elif WORLD == 2
        // Submerged steel-glass reactor deck with cyan coolant channels & caustics
        c=mix(vec3(.015,.038,.066),vec3(.045,.13,.21),seam)*(.62+grit.b*.5);
        float trench=1.-smoothstep(.16,.24,abs(abs(v.x)-6.5));
        c=mix(c,vec3(.02,.08,.14),trench);
        c+=vec3(.06,.62,.88)*((1.-seam)*.28+trench*.42+pow(max(0.,1.-abs(veins)*.82),6.)*.22);
        c+=refl*(.12+f*f*.34+wet*.24);
      #elif WORLD == 3
        vec2 panel=fract(v*vec2(.27,.34));
        float fault=step(.95,hash(floor(v*vec2(.27,.34))));
        float join=step(.987,max(panel.x,panel.y));
        c=mix(vec3(.031,.03,.045),vec3(.46,.45,.48),fault)*(.78+.34*large);
        c+=vec3(.82,.004,.005)*join*step(.56,hash(floor(v*vec2(.27,.34))));
        c+=refl*(.08+.21*f*f)*(.69+.45*grit.r);
      #elif WORLD == 4
        // Signal Canyon: warm golden-ochre wind-rippled sandstone & cracked desert tarmac
        float rippleSand=sin(v.x*1.4+sin(v.y*.7)+large*5.)*.06;
        c=mix(vec3(.32,.14,.07),vec3(.62,.34,.16),large)*(.76+grit.b*.34+rippleSand);
        c*=mix(.62,1.,seam);
        float tarmac=smoothstep(11.,9.,abs(v.x));
        c=mix(c,vec3(.16,.12,.11)*(.78+grit.r*.32),tarmac*.68);
        float stripe=step(abs(abs(v.x)-8.8),.14)*step(.35,fract(v.y*.25));
        c=mix(c,vec3(.96,.58,.16),stripe);
        c*=.85+.2*grit.b;
      #elif WORLD == 5
    vec3 terra=mix(vec3(.10,.095,.077),vec3(.43,.43,.29),large);
    float joints=smoothstep(.01,.045,min(abs(fract(v.x*.55)-.5),abs(fract(v.y*.55)-.5)));
    c=terra*(grit.b*.27+.82)*(.55+.45*joints);
    float flecks=smoothstep(.24,.48,hash(v*.72)*.5+large*.37+.1*grit.b);
    c*=.6+flecks*.66;
    c+=vec3(.07,.076,.056)*wet;
    c*=.8+.42*clamp((10.-v.x)*.06,0.,1.);

      #elif WORLD == 6
        // Own My Datacenter: translucent frozen glacial blue-white ice with crystalline frost cracks
        float crack=smoothstep(.93,.99,abs(sin(v.x*1.7+large*9.)*cos(v.y*1.5-large*7.)));
        c=mix(vec3(.16,.34,.48),vec3(.38,.58,.72),large)*(.78+grit.b*.28);
        c*=mix(.58,1.,seam);
        float cryoPipe=1.-smoothstep(.16,.28,abs(abs(v.x)-7.5));
        c+=vec3(.62,.9,1.)*crack*.45+vec3(.14,.72,1.)*cryoPipe*.45;
        c+=refl*(.18+f*f*.36+wet*.18);
      #elif WORLD == 7
        // Oma Sky-Deck: sunlit ivory-marble sky terrace with glowing emerald launcher lanes
        c=mix(vec3(.58,.64,.68),vec3(.78,.82,.85),seam)*(.86+grit.b*.16);
        float launchLane=1.-smoothstep(.14,.26,abs(abs(v.x)-8.5));
        float chevron=step(.55,fract(v.y*.22-clock*.65))*smoothstep(2.4,1.2,abs(v.x));
        c+=vec3(.12,.88,.54)*(launchLane*.65+chevron*.35);
        c*=.86+.15*large;
      #elif WORLD == 8
        // Chronara Quantum Vault: mirror-polished royal sapphire marble inlaid with gold & quantum-indigo circuits
        c=mix(vec3(.026,.038,.105),vec3(.052,.072,.175),large)*(.68+grit.b*.36);
        c*=mix(.32,1.,seam);
        float qPulse=(1.-seam)*(.5+.5*sin(clock*1.4+v.y*.25+large*6.));
        float goldBus=1.-smoothstep(.12,.22,abs(abs(v.x)-9.));
        c+=vec3(.96,.76,.26)*goldBus*.62+vec3(.42,.56,1.)*qPulse*.74;
        c+=refl*(.2+f*f*.4+wet*.18);
      #elif WORLD == 9

    vec2 id=vec2(floor(v.x*3.),floor((v.y+hash(vec2(floor(v.x*3.),1.))*3.)*.22));
    vec2 board=fract(vec2(v.x*3.,(v.y+hash(vec2(floor(v.x*3.),1.))*3.)*.22));
    float seams=min(min(board.x,1.-board.x),min(board.y,1.-board.y)*9.);
    float timber=texture2D(noiseTex,vec2(v.x*.37,v.y*.005+large*.02)).r;
    float timber2=texture2D(noiseTex,vec2(v.x*.048+large*.002,v.y*.003)).g;

    float grain=sin((timber2+hash(id)*2.)*60.);
    c=mix(vec3(.053,.016,.008),vec3(.53,.2,.057),.1+hash(id)*.34+timber2*.26+timber*.28+grain*.053);
    c*=.22+.78*smoothstep(.001,.024,seams);
    c*=.16+.27*smoothstep(.2,.93,large);
    c+=vec3(.045,.018,.009)*timber2;

      #elif WORLD == 10
        vec2 plate=abs(fract(v*vec2(.31,.55))-.5);
        float rivet=1.-smoothstep(.009,.025,length(plate-.44));
        float ridge=smoothstep(.468,.49,max(plate.x,plate.y));
        float border=step(abs(abs(v.x)-5.2),.24)*step(.48,fract((v.y+v.x)*.84));
        c=mix(vec3(.055,.083,.085),vec3(.19,.109,.073),smoothstep(.52,.74,large));
        c*= (.5+.64*grit.b)*(1.-.76*ridge);
        c+=vec3(.16,.2,.18)*rivet+vec3(.52,.33,.068)*border*grit.r;
      #elif WORLD == 11
        // DHH Omarchy Circuit: weathered Le Mans tarmac with red/white apex kerbs & checkered start-finish line
        float rubber=sin((v.x+4.1*sin(v.y*.088))*.78);
        c=vec3(.139,.14,.146)*(.58+grit.b*.54+large*.26);
        c*=1.-smoothstep(.89,.99,abs(rubber))*(.13+.27*grit.r);
        float kerbZone=step(11.6,abs(v.x))*step(abs(v.x),13.6);
        float kerbRed=step(.5,fract(v.y*.28));
        c=mix(c,mix(vec3(.92,.94,.98),vec3(.95,.18,.28),kerbRed),kerbZone*.92);
        float checkerBand=step(abs(v.y+2.5),1.3)*step(abs(v.x),11.5);
        float checker=mod(floor(v.x*1.1)+floor(v.y*1.1),2.);
        c=mix(c,mix(vec3(.06,.07,.12),vec3(.94,.96,1.),checker),checkerBand*.88);
        float whiteLine=step(abs(abs(v.x)-11.5),.12);
        float grid=step(abs(abs(v.x)-5.1),1.44)*step(fract(v.y*.125),.031);
        c+=vec3(.68,.7,.71)*max(whiteLine,grid)*(.52+.38*grit.b);
      #else
        // DevSec Citadel: polished jet-obsidian palace floor inlaid with imperial gold & crimson circuits
        c=vec3(.026,.018,.036)*(.62+large*.42+grit.b*.36);
        c*=mix(.28,1.,seam);
        float goldSeam=(1.-seam)*(.55+.45*sin(clock*1.1+large*6.));
        float royalLane=1.-smoothstep(.12,.22,abs(abs(v.x)-9.5));
        c+=vec3(.98,.56,.12)*goldSeam*.35+vec3(.98,.52,.067)*royalLane*.5;
        c+=refl*(.18+f*f*.4+wet*.2);
      #endif
      // Echo the Chapter I scan ring across Chapter II floors as well
      c+=vec3(.15,1.55,1.38)*(1.-smoothstep(0.,.42,abs(length(p-origin)-radius)));
      gl_FragColor=vec4(c,1.);
    }`,
  });
  const hw = arenaHalfW(r.index),
    hd = arenaHalfD(r.index);
  const ground = mesh(root, quad, mat, 0, -0.012, 0, hw * 2 + 1.4, hd * 2 + 1.4);
  ground.rotation.x = -PI / 2;
  r.ground = ground;
  const shade = mesh(
    root,
    quad,
    new T.ShadowMaterial({ color: 0x040714, opacity: 0.48 }),
    0,
    0.005,
    0,
    hw * 2 + 1,
    hd * 2 + 1,
  );
  shade.rotation.x = -PI / 2;
  shade.receiveShadow = true;
  const edgeMat = flat(environments[d.kind].trim, .48);
  for (const s of [-1, 1]) {
    box(root, edgeMat, hw * s, 0.04, 0, 0.1, 0.08, hd * 2);
    box(root, edgeMat, 0, 0.04, hd * s, hw * 2, 0.08, 0.1);
  }
}

// Render walkable multi-floor decks, sloped ramps/stairs, bridges, and multi-room interior walls!
function buildArchitecture(r) {
  const { d, stone: g, shine: m } = r;
  const k = d.kind;
  const deckPalette = {
    canyon: [standard(0xb36037, 0.12, 0.85), standard(0x4b2a1e, 0.35, 0.7)],
    biodome: [standard(0xdbe8e6, 0.25, 0.32), standard(0x1f6b64, 0.42, 0.36)],
    cryo: [standard(0x88adc2, 0.7, 0.25), standard(0x1b3c5c, 0.48, 0.28)],
    omadeck: [standard(0xecf3f8, 0.25, 0.28), standard(0x8da6bc, 0.68, 0.24)],
    chronara: [standard(0x152048, 0.65, 0.22), standard(0xe6ba52, 0.84, 0.2)],
    sundayclub: [standard(0x693d30, 0.14, 0.72), standard(0x3a2024, 0.18, 0.78)],
    redteam: [standard(0x293837, 0.68, 0.26), standard(0x342848, 0.72, 0.28)],
    dhh: [standard(0x51545a, 0.56, 0.3), standard(0xe6ebf5, 0.24, 0.36)],
    citadel: [standard(0x120c1c, 0.74, 0.2), standard(0xe8b444, 0.85, 0.2)],
  };
  const [deckMat, trimMat] = deckPalette[k] ?? [slate, steel];
  const glassWall = flat(d.color, 1.15, { transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false });
  // Walkable flat decks, 2nd/3rd floors, bridges, and stepped sloped ramps
  for (const dk of d.decks || []) {
    const [x, z, w, depth, y, ramp = null, y0 = 0] = dk;
    if (!ramp) {
      box(g, deckMat, x, y - 0.22, z, w, 0.44, depth);
      box(g, trimMat, x, y - 0.48, z, w - 0.2, 0.12, depth - 0.2);
      // Glowing perimeter strip so players can immediately read walkable upper levels
      for (const s of [-1, 1]) {
        box(g, m, x, y + 0.02, z + s * (depth * 0.5 - 0.06), w, 0.06, 0.08);
        box(g, m, x + s * (w * 0.5 - 0.06), y + 0.02, z, 0.08, 0.06, depth);
      }
      // Corner support pillars underneath high decks (keeping center open to walk under!)
      if (y >= 2.2) {
        const px = Math.max(0, w * 0.5 - 0.45),
          pz = Math.max(0, depth * 0.5 - 0.45);
        for (const sx of px > 0.6 ? [-1, 1] : [0])
          for (const sz of pz > 0.6 ? [-1, 1] : [0])
            box(g, trimMat, x + sx * px, (y - 0.44) * 0.5, z + sz * pz, 0.46, y - 0.44, 0.46);
      }
    } else {
      // Smooth stepped visual ramp with glowing side guide rails
      const steps = Math.max(6, Math.round(Math.abs(y - y0) * 3.5));
      for (let i = 0; i < steps; i++) {
        const u = (i + 0.5) / steps,
          sh = y0 + (y - y0) * u;
        const sx = ramp === "e" ? x - w * 0.5 + w * u : ramp === "w" ? x + w * 0.5 - w * u : x;
        const sz = ramp === "s" ? z - depth * 0.5 + depth * u : ramp === "n" ? z + depth * 0.5 - depth * u : z;
        const sw = ramp === "e" || ramp === "w" ? w / steps + 0.14 : w;
        const sd = ramp === "n" || ramp === "s" ? depth / steps + 0.14 : depth;
        box(g, i % 2 ? deckMat : trimMat, sx, sh - 0.18, sz, sw, 0.36, sd);
      }
      // Glowing ramp handrail edges
      const isNS = ramp === "n" || ramp === "s";
      for (const side of [-1, 1]) {
        const a = isNS
          ? V(x + side * (w * 0.5 - 0.08), ramp === "n" ? y0 + 0.12 : y + 0.12, z + depth * 0.5)
          : V(x - w * 0.5, ramp === "e" ? y0 + 0.12 : y + 0.12, z + side * (depth * 0.5 - 0.08));
        const b = isNS
          ? V(x + side * (w * 0.5 - 0.08), ramp === "n" ? y + 0.12 : y0 + 0.12, z - depth * 0.5)
          : V(x + w * 0.5, ramp === "e" ? y + 0.12 : y0 + 0.12, z + side * (depth * 0.5 - 0.08));
        rod(g, m, a, b, 0.055, 5);
      }
    }
  }
  // Structural multi-room walls, bulkheads, cabin walls, pit-garage enclosures, & glass partitions
  for (const rm of d.rooms || []) {
    const [x, z, w, depth, h, style = 0, y0 = 0] = rm;
    const midY = (y0 + h) * 0.5,
      spanY = h - y0;
    if (k === "canyon") continue; // The solid gorge faces are built in sediment().
    if (style === 1) {
      // Translucent architectural glass barrier / quantum window partition
      box(g, glassWall, x, midY, z, w, spanY, depth);
      box(g, trimMat, x, y0 + 0.2, z, w + 0.06, 0.4, depth + 0.06);
      box(g, trimMat, x, h - 0.15, z, w + 0.06, 0.3, depth + 0.06);
      // The central glass partition in the vault is viewed end-on from spawn.
      // Leave its top clear so the clock remains legible from the entry lane.
      if (k === "chronara" && depth > w) {
        for (const sign of [-1, 1]) box(g, m, x + sign * w * .5, h - .32, z, .053, .068, depth);
      } else box(g, m, x, h - 0.32, z, w + 0.08, 0.08, depth + 0.08);
    } else {
      // Solid interior architectural wall / bulkhead / cabin timber / pit-garage enclosure
      box(g, deckMat, x, midY, z, w, spanY, depth);
      box(g, trimMat, x, y0 + 0.25, z, w + 0.08, 0.5, depth + 0.08);
      box(g, trimMat, x, h - 0.18, z, w + 0.08, 0.36, depth + 0.08);
      box(g, m, x, y0 + Math.min(spanY * 0.5, 2.8), z, w + 0.1, 0.08, depth + 0.1);
    }
  }
}

// World 0: Neon Undercity — sunken cyberpunk viaduct, crashed Omarchy billboards,
// concrete jersey barriers, substation bunkers and overhead highway sign gantries.
function undercity(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const concrete = standard(0x3a3b48, 0.14, 0.84),
    rust = standard(0x7c3e2a, 0.34, 0.68),
    darkSteel = standard(0x1f2533, 0.56, 0.42);
  // Concrete perimeter retaining walls, guardrail posts & towering viaduct piers
  for (const s of [-1, 1]) {
    box(w, concrete, s * 30.8, 1.4, 0, 1.5, 2.8, 65);
    box(w, darkSteel, s * 30.05, 2.9, 0, 0.25, 0.25, 64);
    box(w, m, s * 30.02, 2.35, 0, 0.09, 0.09, 64);
    // Elevated overhanging highway decks & support piers along both flanks
    box(w, concrete, s * 35.5, 13.5, 0, 10, 1.4, 74);
    box(w, darkSteel, s * 30.6, 12.6, 0, 0.5, 0.6, 74);
    for (let z = -26; z <= 26; z += 13) {
      box(w, concrete, s * 32.2, 6.8, z, 2.4, 13.6, 2.6);
      box(w, m, s * 30.9, 6.5, z, 0.12, 8.5, 0.14);
      // Warm sodium floodlights under the deck
      box(w, darkSteel, s * 29.8, 12.1, z, 1.6, 0.28, 0.5);
      box(w, white, s * 29.4, 11.9, z, 1.1, 0.08, 0.36);
      glow(w, 0xffaa48, s * 29.3, 11.5, z, 4.5, 2.5, 0.72);
    }
    // Weathered Omarchy portrait billboards bolted to the retaining walls
    for (let k = 0; k < 3; k++) {
      const bz = -18 + k * 18;
      const frame = group(w, s * 30.0, 6.6, bz);
      frame.rotation.y = (-s * PI) / 2;
      box(frame, carbon, 0, 0, -0.25, 6.4, 7.6, 0.4);
      box(frame, m, 0, 3.85, 0.02, 6.4, 0.08, 0.08);
      printPanel(frame, (k * 2 + (s > 0 ? 1 : 0)) % prints.length, true, 0, 0, 0.04, 6.0, 7.2);
    }
  }
  // Rear south concrete retaining wall behind spawn
  box(w, concrete, 0, 1.5, 32.8, 63, 3.0, 1.5);
  box(w, m, 0, 2.6, 32.02, 60, 0.1, 0.08);
  // Two overhead highway steel sign gantries spanning the full 60m roadway
  for (const [gz, posterId] of [
    [6, 0],
    [-13, 7],
  ]) {
    box(w, darkSteel, 0, 11.4, gz, 61, 0.75, 0.9);
    box(w, steel, 0, 12.3, gz, 61, 0.28, 0.55);
    for (let x = -27; x <= 27; x += 3)
      rod(w, steel, V(x, 11.4, gz), V(x + 3, 12.3, gz), 0.08, 5);
    const signX = gz > 0 ? 12.5 : -13.5;
    const sign = group(w, signX, 11.9, gz + 0.55);
    box(sign, carbon, 0, 0, -0.2, 13.2, 4.5, 0.45);
    box(sign, m, 0, 2.28, 0.05, 13.2, 0.08, 0.08);
    printPanel(sign, posterId, false, 0, 0, 0.08, 12.7, 4.15);
    // Auxiliary highway lane matrix sign on opposite side
    const aux = group(w, -signX, 11.4, gz + 0.52);
    box(aux, carbon, 0, 0, -0.15, 8.2, 2.5, 0.35);
    box(aux, m, 0, 1.28, 0.04, 8.2, 0.07, 0.07);
    glyph(aux, m, -2.6, 0, 0.1, 1.55);
    stencil(aux, gz > 0 ? "SECTOR-01" : "UNDERCITY", white, 1.1, 0.25, 0.1, 0.62);
    stencil(aux, gz > 0 ? "SOUTH LOOP" : "EXILE ZONE", m, 1.1, -0.58, 0.1, 0.4);
  }
  // Distant brooding dark skyscrapers framing the undercity canyon
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * TAU + rand() * 0.12,
      dist = 48 + rand() * 58;
    const x = Math.sin(a) * dist,
      z = Math.cos(a) * dist;
    if (Math.abs(x) < 26 && z < -20) continue;
    const bw = 7 + rand() * 14,
      bd = 7 + rand() * 14,
      bh = 22 + rand() * 52;
    box(w, darkSteel, x, bh * 0.5 - 6, z, bw, bh, bd);
    box(w, i % 3 ? m : ice, x, bh - 7.5, z, bw + 0.2, 0.24, bd + 0.2);
  }
  // High overhead drone traffic gliding above the viaduct
  for (let i = 0; i < 12; i++) {
    const q = group(root),
      dir = i % 2 ? 1 : -1;
    shell(q, darkSteel, 0, 0, 0, 3.2, 0.55, 1.4, 0.18);
    box(q, dir > 0 ? m : ice, -dir * 1.6, 0, 0, 0.6, 0.14, 1.1);
    glow(q, dir > 0 ? orange : cyan, -dir * 1.4, 0, 0, 4, 1.1, 0.7);
    const laneY = 17 + (i % 4) * 3.5,
      laneZ = -28 + i * 5.2,
      spd = 10 + (i % 3) * 4;
    r.floaters.push((t) => {
      q.position.set((((t * spd + i * 19) % 110) - 55) * dir, laneY, laneZ);
    });
  }
  // Grounded cover obstacles (3 distinct styles with contact shadows)
  for (const [x, z, a, b, h, style = 0] of d.cover) {
    const q = group(g, x, 0, z);
    contact(q, 0, 0, a * 2.1, b * 2.1);
    if (style === 0) {
      // Concrete highway jersey barrier / checkpoint divider
      loft(q, concrete, [
        [0, a, b, 0.18],
        [h * 0.35, a * 0.96, b * 0.84, 0.16],
        [h, a * 0.88, b * 0.58, 0.14],
      ]);
      for (const s of [-1, 1]) {
        box(q, carbon, 0, h * 0.55, s * b * 0.39, a * 0.84, 0.24, 0.08);
        for (let k = -2; k <= 2; k++)
          box(q, m, k * a * 0.16, h * 0.55, s * b * 0.43, 0.12, 0.18, 0.04).rotation.z = -0.45;
      }
      box(q, m, 0, h + 0.04, 0, a * 0.42, 0.06, 0.09);
    } else if (style === 1) {
      // Armored substation / freight bunker
      shell(q, darkSteel, 0, h * 0.5, 0, a, h, b, 0.14);
      shell(q, rust, 0, h * 0.52, 0, a + 0.03, h * 0.72, b + 0.03, 0.15);
      for (const s of [-1, 1]) {
        box(q, carbon, 0, h * 0.5, s * (b * 0.5 + 0.03), a * 0.78, h * 0.58, 0.06);
        box(q, m, 0, h - 0.12, s * (b * 0.5 + 0.05), a * 0.55, 0.05, 0.05);
        glyph(q, ivory, 0, h * 0.52, s * (b * 0.5 + 0.08), Math.min(a * 0.26, h * 0.36));
      }
      for (let k = -1; k <= 1; k += 2)
        cyl(q, steel, k * a * 0.26, h + 0.16, 0, 0.12, b * 0.72, "z", 8);
    } else {
      // Towering viaduct support pier
      shell(q, concrete, 0, h * 0.5, 0, a, h, b, 0.22);
      shell(q, darkSteel, 0, 0.45, 0, a + 0.16, 0.9, b + 0.16, 0.24);
      shell(q, darkSteel, 0, h - 0.35, 0, a + 0.22, 0.7, b + 0.22, 0.25);
      for (const s of [-1, 1]) {
        box(q, m, 0, h * 0.52, s * (b * 0.5 + 0.04), 0.14, h * 0.76, 0.06);
        box(q, m, s * (a * 0.5 + 0.04), h * 0.52, 0, 0.06, h * 0.76, 0.14);
      }
      box(q, m, 0, h * 0.78, 0, a + 0.14, 0.09, b + 0.14);
    }
  }
}

// World 1: Bio-Server Grove — abandoned flooded Omarchy datacenter overgrown by
// dark bioluminescent spires, hanging fiber-optic vines and conservatory arches.
function bioserver(r) {
  const { wild: w, stone: g, root, d, shine: m } = r;
  const rackMetal = standard(0x16222c, 0.55, 0.42),
    bark = standard(0x221e38, 0.18, 0.78),
    canopyMat = standard(0x28475a, 0.2, 0.55),
    magenta = flat(0x9863d8, .78),
    vine = flat(0x549c2f,.8);
  const capGeo = new T.SphereGeometry(1, 16, 7, 0, TAU, 0, PI / 2);
  // Geodesic conservatory ribs arching high over the 60 × 64m hall
  for (let z = -28; z <= 28; z += 14) {
    for (const s of [-1, 1]) {
      const arch = mesh(w, new T.TorusGeometry(30.5, 0.42, 7, 48, PI / 2), rackMetal, 0, 0, z);
      arch.scale.y = 0.76;
      arch.rotation.y = s === 1 ? 0 : PI;
      const trace = mesh(w, new T.TorusGeometry(30.05, 0.055, 5, 48, PI / 2), m, 0, 0, z);
      trace.scale.y = 0.75;
      trace.rotation.y = arch.rotation.y;
    }
  }
  // Perimeter server monolith walls & swaying Omarchy banners
  for (const s of [-1, 1]) {
    box(w, rackMetal, s * 30.8, 2.2, 0, 1.4, 4.4, 65);
    box(w, m, s * 30.02, 4.3, 0, 0.08, 0.09, 64);
    for (let z = -24; z <= 24; z += 12) {
      box(w, carbon, s * 30.05, 2.3, z, 0.25, 3.8, 3.8);
      for (let k = 0; k < 5; k++)
        box(w, k === 2 ? magenta : m, s * 29.9, 1.0 + k * 0.65, z, 0.06, 0.08, 2.6);
      // Hanging fiber-optic vines from high conservatory ribs
      const len = 4 + rand() * 5;
      rod(w, vine, V(s * 24, 14.5, z), V(s * 24, 14.5 - len, z), 0.06, 5);
      orb(w, m, s * 24, 14.5 - len, z, 0.16);
    }
    // Waving Omarchy cloth banners suspended above the aisles (distinct on each wall)
    for (const [bz, id] of [
      [-10, s > 0 ? 5 : 4],
      [10, s > 0 ? 2 : 7],
    ]) {
      const pole = group(w, s * 29.4, 0, bz);
      pole.rotation.y = -s * 0.42;
      cyl(pole, steel, 0, 6.2, 0, 0.12, 12.4);
      cyl(pole, steel, -s * 2.5, 11.6, 0, 0.09, 5.2, "x");
      printPanel(pole, id, true, -s * 2.5, 8.2, 0.12, 4.4, 6.5, true);
    }
  }
  box(w, rackMetal, 0, 1.7, 32.8, 63, 3.4, 1.4);
  box(w, m, 0, 3.3, 32.02, 60, 0.09, 0.08);
  // Outer forest of dark bioluminescent server-trees framing the glass exterior
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU + 0.1,
      dist = 39 + rand() * 24;
    const x = Math.cos(a) * dist,
      z = Math.sin(a) * dist;
    const h = 10 + rand() * 16,
      rad = 2.6 + rand() * 3.4;
    const q = group(w, x, 0, z);
    cyl(q, bark, 0, h * 0.5, 0, rad * 0.28, h, "y", 8);
    mesh(q, capGeo, canopyMat, 0, h, 0, rad * 1.15, rad * 0.55, rad * 1.15);
    disc(q, i % 3 ? m : magenta, 0, h + 0.05, 0, rad * 1.12, 0.05);
  }
  // Floating glowing data-spores drifting gently upward
  for (let i = 0; i < 14; i++) {
    const o = mesh(root, gemGeo, i % 3 ? m : magenta, 0, 0, 0, 0.14, 0.22, 0.14);
    const sx = (rand() - 0.5) * 52,
      sz = (rand() - 0.5) * 54,
      sy = 3.5 + rand() * 8;
    r.floaters.push((t) => {
      o.position.set(sx + Math.sin(t * 0.5 + i) * 1.2, sy + Math.cos(t * 0.7 + i) * 0.9, sz);
      o.rotation.y = t * 1.2 + i;
    });
  }
  // Grounded cover obstacles (3 distinct styles; tall canopies stay well above eye height)
  d.cover.forEach(([x, z, a, b, h, style = 0], idx) => {
    const q = group(g, x, 0, z);
    const accent = idx % 3 === 0 ? magenta : m;
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      // Overgrown Omarchy server rack bank
      shell(q, rackMetal, 0, h * 0.5, 0, a, h, b, 0.12);
      for (const s of [-1, 1]) {
        box(q, carbon, 0, h * 0.5, s * (b * 0.5 + 0.02), a * 0.84, h * 0.8, 0.05);
        for (let k = 0; k < 5; k++) {
            const y = h * (0.22 + k * 0.14);
            box(q, rackMetal, 0, y, s * (b * 0.5 + 0.06), a * 0.76, h * 0.12, 0.065);
            for (let i = 0; i < 10; i++) {
              const status = (i + k * 3 + idx) % 7;
              box(q, status === 0 ? accent : status === 4 ? vine : bark,
                a * (i - 4.5) * 0.068, y, s * (b * 0.5 + 0.098), a * 0.043, 0.048, 0.02);
            }
          }
      }
      // Creeping glowing bio-vines over the rack corners
      rod(q, vine, V(-a * 0.48, 0.1, b * 0.48), V(-a * 0.18, h + 0.15, b * 0.15), 0.08, 5);
      rod(q, vine, V(a * 0.48, 0.2, -b * 0.48), V(a * 0.2, h + 0.12, -b * 0.1), 0.07, 5);
      orb(q, accent, -a * 0.18, h + 0.2, b * 0.15, 0.16);
    } else if (style === 1) {
      // Bio-coolant containment vat / low cooling trough
      shell(q, rackMetal, 0, h * 0.5, 0, a, h, b, 0.22);
      shell(q, canopyMat, 0, h * 0.52, 0, a * 0.88, h * 0.56, b * 0.88, 0.16);
      box(q, accent, 0, h * 0.52, 0, a + 0.06, 0.07, b + 0.06);
      for (const s of [-1, 1])
        cyl(q, steel, s * a * 0.35, h * 0.5, 0, 0.16, h + 0.18, "y", 8);
    } else {
      // Sleek fungal-server spire: tight trunk matching AABB, restrained canopy above y=h
      const rad = Math.min(a, b) * 0.46;
      cyl(q, bark, 0, h * 0.5, 0, rad * 0.72, h, "y", 10);
      cyl(q, rackMetal, 0, 0.55, 0, rad * 1.02, 1.1, "y", 8);
      for (let k = 0; k < 6; k++) {
        const ang = (k * TAU) / 6;
        rod(
          q,
          k % 2 ? rackMetal : vine,
          V(Math.cos(ang) * rad * 0.96, 0, Math.sin(ang) * rad * 0.96),
          V(Math.cos(ang) * rad * 0.58, h * 0.86, Math.sin(ang) * rad * 0.58),
          0.11,
          5,
        );
      }
      mesh(q, capGeo, canopyMat, 0, h, 0, rad * 1.45, rad * 0.62, rad * 1.45);
      disc(q, accent, 0, h + 0.04, 0, rad * 1.4, 0.055);
      glow(q, idx % 3 === 0 ? 0xc05aff : d.color, 0, h - 0.1, 0, rad * 2.4, rad * 1.3, 0.55);
    }
  });
}

// World 2: Cooling Vault — submerged pressurized reactor hall with steel arches,
// cylindrical coolant turbines, overhead maintenance catwalks and gliding manta drones.
function pelagic(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const coral = standard(0xd83b64, 0.12, 0.58),
    hull = standard(0x3a647d, 0.64, 0.34),
    deep = standard(0x0b1f38, 0.3, 0.42);
  // Wide submarine pressure arches spanning full 60m vault width
  for (let z = -30; z <= 30; z += 10) {
    for (const side of [-1, 1]) {
      const arch = mesh(w, new T.TorusGeometry(30.5, 0.58, 8, 56, PI / 2), hull, 0, 0, z);
      arch.scale.y = 0.72;
      arch.rotation.y = side === 1 ? 0 : PI;
      const stripe = mesh(w, new T.TorusGeometry(29.9, 0.065, 6, 56, PI / 2), m, 0, 0, z);
      stripe.scale.y = 0.71;
      stripe.rotation.y = arch.rotation.y;
      for (let k = 0; k < 7; k++) {
        const angle = (PI * k) / 14;
        box(w, deep, side * 30.5 * Math.cos(angle), 21.9 * Math.sin(angle), z, 0.85, 0.42, 10).rotation.z =
          side * angle;
      }
    }
  }
  // Pressurized perimeter base bulkheads & Omarchy telemetry signage
  for (const s of [-1, 1]) {
    box(w, deep, s * 30.7, 1.5, 0, 1.4, 3.0, 65);
    box(w, hull, s * 30.05, 3.05, 0, 0.35, 0.24, 65);
    box(w, m, s * 29.98, 2.55, 0, 0.08, 0.08, 64);
    // Overhead coolant manifolds running the length of the vault
    cyl(w, hull, s * 16, 13.5, 0, 0.55, 64, "z", 10);
    box(w, m, s * 16, 12.9, 0, 0.1, 0.08, 64);
    for (const [bz, pid] of [
      [-14, s > 0 ? 1 : 3],
      [12, s > 0 ? 6 : 0],
    ]) {
      const sign = group(w, s * 29.9, 6.2, bz);
      sign.rotation.y = (-s * PI) / 2;
      box(sign, carbon, 0, 0, -0.2, 8.6, 3.4, 0.36);
      box(sign, m, 0, 1.72, 0.03, 8.6, 0.07, 0.07);
      printPanel(sign, pid, false, 0, 0, 0.06, 8.2, 3.05);
    }
  }
  box(w, deep, 0, 1.6, 32.8, 63, 3.2, 1.4);
  box(w, m, 0, 2.9, 32.02, 60, 0.09, 0.08);
  // Overhead central catwalk bridge spanning Z = -4
  box(w, deep, 0, 9.8, -4, 60, 0.45, 2.8);
  for (const s of [-1, 1]) {
    box(w, steel, 0, 10.6, -4 + s * 1.35, 60, 0.14, 0.12);
    box(w, m, 0, 10.1, -4 + s * 1.42, 60, 0.07, 0.06);
  }
  // Deep-sea coral reefs & rocky trenches visible outside the pressure glass
  for (const s of [-1, 1]) {
    for (let i = 0; i < 42; i++) {
      const x = rand() * 64 - 32,
        y = rand() * 3,
        z = s * (33 + rand() * 10);
      mesh(w, gemGeo, deep, x, -1, z, rand() * 6 + 1, 1.5 + y, 4);
      for (let k = 0; k < 6; k++) {
        const pt = V(x + (rand() - 0.5) * 3.5, rand() * 3.2 + y, z);
        rod(w, k % 3 ? coral : m, V(x, -0.3, z), pt, 0.1, 5);
      }
    }
  }
  // Articulated manta drones gliding outside the pressure dome
  for (let i = 0; i < 12; i++) {
    const q = group(root),
      size = i === 0 ? 2.8 : 0.6 + rand() * 0.95;
    q.scale.setScalar(size);
    mesh(q, roundGeo, deep, 0, 0, 0, 1.8, 0.35, 0.87);
    rod(q, deep, V(-1, 0, 0), V(-4, 0.58, 0), 0.064);
    const wings = [];
    for (const side of [-1, 1]) {
      const wing = group(q);
      wings.push(wing);
      const fin = mesh(wing, gemGeo, deep, -0.34, 0, side * 1.41, 1.4, 0.165, 2.05);
      fin.rotation.y = -side * 0.34;
      for (let k = 0; k < 6; k++)
        mesh(wing, gemGeo, m, 1.1 - 0.3 * k, -0.12, side * (0.55 + k * 0.35), 0.05, 0.05, 0.05);
      bake(wing, false);
      orb(q, m, 1.34, 0.08, side * 0.51, 0.087);
    }
    r.floaters.push((t) => {
      q.position.set(
        ((t * (1.4 + size) + i * 27 + 44) % 100) - 50,
        (i % 3 === 2 ? 22 : 12) + Math.sin(t * 0.58 + i) * 2.2,
        -38 - (i % 4) * 7,
      );
      q.rotation.set(0.45 + Math.sin(t * 0.53 + i) * 0.28, 0.12 * Math.sin(t * 0.7), 0.07 * Math.cos(t));
      wings.forEach((a, k) => (a.rotation.x = (k ? 1 : -1) * 0.45 * Math.sin(t * 1.85 + i)));
    });
  }
  // Grounded cover obstacles (3 distinct styles)
  for (const [x, z, a, b, h, style = 0] of d.cover) {
    const q = group(g, x, 0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      // Pressurized armored bulkhead wall
      shell(q, deep, 0, h * 0.47, 0, a, h * 0.94, b, 0.18);
      for (const frac of [0.18, 0.82])
        shell(q, frac === 0.82 ? m : hull, 0, h * frac, 0, a + 0.07, frac === 0.82 ? 0.06 : 0.22, b + 0.07, 0.2);
      for (const s of [-1, 1]) {
        glyph(q, m, 0, h * 0.5, s * (b * 0.5 + 0.04), Math.min(0.65, h * 0.34));
        for (let k = -1; k <= 1; k += 2)
          box(q, hull, k * a * 0.34, h * 0.5, s * (b * 0.5 + 0.03), 0.18, h * 0.76, 0.09);
      }
    } else if (style === 1) {
      // Tall cylindrical coolant turbine column
      const rad = Math.min(a, b) * 0.47;
      cyl(q, deep, 0, h * 0.5, 0, rad * 0.94, h, "y", 14);
      for (const frac of [0.12, 0.5, 0.88])
        cyl(q, hull, 0, h * frac, 0, rad * 1.02, 0.24, "y", 14);
      for (const frac of [0.3, 0.7])
        disc(q, m, 0, h * frac, 0, rad * 1.0, 0.055);
      for (let k = 0; k < 4; k++) {
        const ang = (k * TAU) / 4;
        box(q, steel, Math.cos(ang) * rad * 0.96, h * 0.5, Math.sin(ang) * rad * 0.96, 0.22, h * 0.92, 0.22);
      }
      glow(q, d.color, 0, h + 0.3, 0, rad * 1.7, rad * 1.7, 0.55);
    } else {
      // Low armored console / valve manifold
      shell(q, deep, 0, h * 0.45, 0, a, h * 0.9, b, 0.18);
      shell(q, hull, 0, h * 0.88, 0, a + 0.08, 0.18, b + 0.08, 0.2);
      box(q, m, 0, h * 0.72, 0, a + 0.06, 0.05, b + 0.06);
      for (let k = -2; k <= 2; k++)
        box(q, k === 0 ? m : steel, k * a * 0.16, h * 0.45, b * 0.5 + 0.03, 0.09, h * 0.42, 0.05);
    }
  }
}

// World 3: Null Mainframe — dark gleaming obsidian kernel monoliths, floating
// fractured Hyprland frames, tilted server cliffs and rotating containment rings.
function mainframe(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const obsidianMat = standard(0x17171b, 0.68, 0.24),
    chrome = standard(0x777782, 0.76, 0.22),
    pink = flat(0xef2429, 1.5),
    cyanTrim = flat(0xcac8ce, .72);
  // Perimeter obsidian parapet walls & fractured kernel beacons
  for (const s of [-1, 1]) {
    box(w, obsidianMat, s * 30.8, 1.6, 0, 1.4, 3.2, 65);
    box(w, pink, s * 30.02, 2.9, 0, 0.08, 0.08, 64);
    box(w, cyanTrim, s * 30.02, 0.65, 0, 0.07, 0.07, 64);
    for (let z = -26; z <= 26; z += 13) {
      box(w, obsidianMat, s * 31.4, 5.5, z, 2.0, 11.0, 2.2);
      box(w, z % 26 === 0 ? cyanTrim : pink, s * 30.35, 5.8, z, 0.1, 8.6, 0.12);
    }
    // Floating corrupted Omarchy billboard monoliths hovering outside the arena
    for (const [bz, pid] of [
      [-16, s > 0 ? 7 : 6],
      [10, s > 0 ? 2 : 4],
    ]) {
      const f = group(w, s * 35.5, 9.5, bz);
      f.rotation.y = (-s * PI) / 2;
      f.rotation.z = s * 0.09;
      box(f, obsidianMat, 0, 0, -0.25, 7.6, 9.2, 0.45);
      box(f, pink, 0, 4.65, 0.04, 7.6, 0.09, 0.09);
      printPanel(f, pid, true, 0, 0, 0.06, 7.1, 8.6);
    }
  }
  box(w, obsidianMat, 0, 1.6, 32.8, 63, 3.2, 1.4);
  box(w, pink, 0, 2.9, 32.02, 60, 0.09, 0.08);
  // Giant tilted dark obsidian server-blade cliffs orbiting the abyss
  for (let k = 0; k < 16; k++) {
    const s = k % 2 ? 1 : -1,
      x = s * (36 + rand() * 18),
      z = -44 + k * 5.4;
    const q = group(w, x, -10, z);
    q.rotation.z = -s * (0.08 + rand() * 0.36);
    for (let j = 0; j < 7; j++) {
      const h = rand() * 10 + 16;
      const part = box(q, j % 3 ? obsidianMat : chrome, j * 1.25, h * 0.5, 0, 1.05, h, 3.2);
      box(q, j % 2 ? pink : cyanTrim, j * 1.25, part.position.y - 1.5, 1.62, 0.07, h * 0.72, 0.04);
    }
  }
  // Floating dark prism shards drifting around the horizon
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU,
      rad = 38 + (i % 3) * 6;
    const o = mesh(
      root,
      gemGeo,
      i % 4 === 0 ? pink : i % 4 === 2 ? cyanTrim : obsidianMat,
      Math.sin(a) * rad,
      11,
      Math.cos(a) * rad,
      0.85,
      2.2 + (i % 3) * 1.1,
      0.75,
    );
    r.floaters.push((t) => {
      o.position.y = 11 + Math.sin(a + t * 0.45) * 3.2;
      o.rotation.set(0.22 * t + a, 0.55 * t, a);
    });
  }
  // Five massive counter-rotating singularity containment rings behind the portal
  for (let i = 0; i < 5; i++) {
    const o = hoop(
      root,
      i === 2 ? pink : i === 4 ? cyanTrim : chrome,
      0,
      7.5,
      -38,
      12 + i * 1.25,
      i === 2 ? 0.14 : 0.24,
    );
    r.floaters.push((t) => {
      o.rotation.y = Math.sin(t * 0.18 + i * 0.62) * 0.65;
      o.rotation.x = 0.22 * Math.cos(t * 0.43 + i);
    });
  }
  // Grounded obsidian cover obstacles (dark high-contrast silhouettes with sharp neon seams)
  for (const [x, z, a, b, h, style = 0] of d.cover) {
    const q = group(g, x, 0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      // Layered obsidian firewall wall
      for (let k = 0; k < 3; k++) {
        const v = k / 3;
        shell(q, k === 1 ? chrome : obsidianMat, 0, h * (v + 0.16), 0, a, h * 0.3, b, 0.1);
        if (k < 2) box(q, k === 0 ? pink : cyanTrim, 0, h * (v + 0.33), 0, a * 0.96, 0.045, b * 0.96);
      }
      for (const s of [-1, 1]) box(q, obsidianMat, a * 0.48 * s, h * 0.5, 0, 0.14, h * 0.96, b * 0.62);
    } else if (style === 1) {
      // Towering kernel server blade monolith
      shell(q, obsidianMat, 0, h * 0.5, 0, a, h, b, 0.16);
      for (const s of [-1, 1]) {
        box(q, pink, s * (a * 0.5 + 0.03), h * 0.52, 0, 0.06, h * 0.82, 0.14);
        box(q, cyanTrim, 0, h * 0.52, s * (b * 0.5 + 0.03), 0.14, h * 0.82, 0.06);
        glyph(q, m, 0, h * 0.72, s * (b * 0.5 + 0.05), Math.min(a * 0.32, 0.95));
      }
      box(q, chrome, 0, h + 0.12, 0, a * 0.72, 0.24, b * 0.72);
    } else {
      // Low fractured memory terminal rail
      shell(q, obsidianMat, 0, h * 0.48, 0, a, h * 0.92, b, 0.12);
      box(q, pink, 0, h * 0.52, 0, a + 0.06, 0.055, b + 0.06);
      box(q, chrome, 0, h * 0.92, 0, a * 0.88, 0.12, b * 0.88);
    }
  }
}

// =============================================================================
// CHAPTER III: COMMUNITY FRONTIER — Four Radically Distinct Biomes
// =============================================================================

// World 4 (III-01): Signal Canyon — golden-rust desert broadcast array featuring
// NIX FM AGENTIC RADIO (radio.nixfred.com) towers, red-rock mesas and satire billboards.
function canyon(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const hw = arenaHalfW(r.index),
    hd = arenaHalfD(r.index);
  const mesaRock = standard(0x9a4427, 0.06, 0.9),
    sandstone = standard(0xd6844b, 0.08, 0.82),
    rustIron = standard(0x5b3024, 0.45, 0.62),
    copper = standard(0xd87f39, 0.68, 0.3);
  // Stratified red-rock canyon walls framing the long 48m × 92m winding gorge
  for (const s of [-1, 1]) {
    box(w, mesaRock, s * (hw + 1.2), 3.6, 0, 2.4, 7.2, hd * 2 + 2);
    box(w, sandstone, s * (hw + 0.2), 7.4, 0, 1.0, 0.6, hd * 2 + 1);

    for (let z = -34; z <= 34; z += 22) {
      const mast = group(w, s * (hw + 2.6), 0, z);
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          rod(mast, rustIron, V(sx * 1.4, 0, sz * 1.4), V(sx * 0.35, 24, sz * 0.35), 0.12, 5);
      for (let y = 4; y <= 22; y += 4.5) {
        const wSpan = 2.6 - y * 0.08;
        box(mast, copper, 0, y, 0, wSpan, 0.18, wSpan);
      }
      cyl(mast, copper, 0, 26.5, 0, 0.09, 5.5);
      orb(mast, ruby, 0, 29.4, 0, 0.34);
      glow(mast, 0xff4222, 0, 29.4, 0, 5, 5, 1.1);
    }
    const wallCards = s < 0 ? [
      [14, 22], // Follow @mark_k Mark Kretschmann AI Breaking News
      [-14, 0], // NIX FM banner
    ] : [
      [14, 16], // Follow @ncfrontiersman Wes Grimes
      [-14, 7], // Omarchy haters satire
    ];
    for (const [bz, pid] of wallCards) {
      const frame = group(w, s * (hw - 0.2), 9.2, bz);
      frame.rotation.y = (-s * PI) / 2;
      box(frame, rustIron, 0, 0, -0.25, 13.6, 4.9, 0.42);
      box(frame, m, 0, 2.48, 0.04, 13.6, 0.09, 0.09);
      communityPanel(frame, pid, 0, 0, 0.08, 13.0, 4.45);
    }
  }
  box(w, mesaRock, 0, 2.2, hd + 1.0, hw * 2 + 4, 4.4, 2.0);
  // Massive overhead NIX FM AGENTIC RADIO canyon gantry
  box(w, rustIron, 0, 11.8, -10, hw * 2 + 2, 0.8, 0.9);
  box(w, copper, 0, 12.7, -10, hw * 2 + 2, 0.28, 0.5);
  for (let x = -hw + 2; x <= hw - 4; x += 3) rod(w, copper, V(x, 11.8, -10), V(x + 3, 12.7, -10), 0.08, 5);
  const heroSign = group(w, 0, 12.3, -9.4);
  box(heroSign, rustIron, 0, 0, -0.22, 16.4, 5.8, 0.45);
  box(heroSign, m, 0, 2.95, 0.05, 16.4, 0.1, 0.1);
  communityPanel(heroSign, 0, 0, 0, 0.08, 15.8, 5.3);
  // Forward satire sign hung cleanly above the south canyon entrance switchback
  const southSign = group(w, 8, 11.4, 24);
  box(southSign, rustIron, 0, 0, -0.2, 13.4, 4.8, 0.4);
  communityPanel(southSign, 4, 0, 0, 0.06, 12.8, 4.35);
  // Monumental natural sandstone canyon rock arches vaulting overhead
  for (const [az, rot] of [
    [-26, 0.08],
    [16, -0.06],
  ]) {
    const archGeo = new T.TorusGeometry(hw + 2.4, 1.85, 12, 80, PI);
    const vertices = archGeo.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
      const ripple = Math.sin(x * 1.2 + z) * .31 + Math.cos(y * 2.4 - z) * .23;
      vertices.setXYZ(i, x + ripple, y + Math.sin(x * .4) * .93 + ripple, z + ripple * .56);
    }
    archGeo.computeVertexNormals();
    const arch = mesh(w, archGeo, sandstone, 0, 2.5, az);
    arch.scale.set(1, 0.62, 1.3);
    arch.rotation.y = rot;
  }
  // Stepped red-rock desert mesas surrounding the broadcast canyon
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * TAU + 0.08,
      dist = Math.max(hw, hd) + 18 + rand() * 44;
    const x = Math.sin(a) * dist,
      z = Math.cos(a) * dist;
    if (Math.abs(x) < 22 && z < -hd) continue;
    const q = group(w, x, 0, z),
      mh = 9 + rand() * 24,
      mw = 7 + rand() * 14;
    for (let k = 0; k < 4; k++) {
      const f = 1 - k * 0.18;
      cyl(q, k % 2 ? sandstone : mesaRock, 0, mh * (k * 0.25 + 0.12), 0, mw * f, mh * 0.28, "y", 7);
    }
  }
  // Rotating radio broadcast dish on the north ridge
  const dishPivot = group(root, -14, 15, -(hd + 4));
  cyl(dishPivot, rustIron, 0, -4, 0, 0.55, 8);
  const dishBowl = group(dishPivot, 0, 0, 0);
  dishBowl.rotation.x = 0.55;
  hoop(dishBowl, copper, 0, 0, 0, 4.2, 0.22);
  hoop(dishBowl, m, 0, 0.4, 0, 2.4, 0.1);
  for (let k = 0; k < 8; k++) {
    const ang = (k * TAU) / 8;
    rod(dishBowl, rustIron, V(0, 0, 0), V(Math.cos(ang) * 4.2, Math.sin(ang) * 4.2, 0), 0.1, 5);
  }
  cyl(dishBowl, m, 0, 0, 1.8, 0.18, 3.6, "z", 6);
  r.floaters.push((t) => {
    dishPivot.rotation.y = Math.sin(t * 0.35) * 0.85;
  });
  // Interactive NIX FM Jammer Dish on the sandstone arch bridge (shoot or [X] for sonic EMP + Rapid Fire!)
  const cnBaseZ = roofZ(r.index);
  const jammer = group(root, 4, 3.8, 0);
  cyl(jammer, rustIron, 0, 0.75, 0, 0.36, 1.5, "y", 8);
  const jamOrb = orb(jammer, ruby, 0, 1.85, 0, 0.42);
  const jamDish = hoop(jammer, m, 0, 1.85, 0, 0.78, 0.06);
  stencil(jammer, "JAMMER", m, 0, 2.75, 0, 0.28);
  glow(jammer, 0xff4c24, 0, 1.85, 0, 3.4, 3.4, 0.9);
  r.floaters.push((t) => {
    jamDish.rotation.y = t * 1.9;
  });
  r.targets.push({ kind: "jammer", unit: jammer, core: jamOrb, x: 4, y: 3.8, z: cnBaseZ, hp: 35, active: true, radius: 1.0 });
  // Live moving Canyon Dust-Devil Cyclones patrolling the gorge (tosses you airborne like a moving vortex!)
  for (const [dx, dz, spanX, spd, ph] of [
    [6, 12, 11, 0.65, 0],
    [-6, -12, 11, 0.72, 2.1],
  ]) {
    const dv = group(root, dx, 0, dz);
    for (let k = 0; k < 4; k++) {
      hoop(dv, k % 2 ? m : flat(0xffc978, 1.6), 0, 0.5 + k * 0.95, 0, 0.75 + k * 0.42, 0.06).rotation.x = PI / 2;
    }
    glow(dv, 0xff9e44, 0, 1.8, 0, 4.2, 4.6, 0.65);
    r.movers.push({ kind: "dustdevil", unit: dv, x0: dx, z0: dz, baseZ: cnBaseZ, spanX, spd, phase: ph, x: dx, z: dz + cnBaseZ, cd: 0 });
  }
  // Grounded canyon cover (weathered sandstone barriers, rusted broadcast bunkers, radio pylons)
  for (const [x, z, a, b, h, style = 0, y0 = 0] of d.cover) {
    const ch = h - y0,
      q = group(g, x, y0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      loft(q, sandstone, [
        [0, a, b, 0.24],
        [ch * 0.65, a * 0.92, b * 0.82, 0.2],
        [ch, a * 0.82, b * 0.62, 0.16],
      ]);
      box(q, rustIron, 0, ch * 0.55, 0, a * 0.96, 0.16, b * 0.86);
      box(q, m, 0, ch + 0.04, 0, a * 0.45, 0.06, 0.08);
    } else if (style === 1) {
      shell(q, mesaRock, 0, ch * 0.5, 0, a, ch, b, 0.18);
      shell(q, rustIron, 0, ch * 0.55, 0, a + 0.04, ch * 0.52, b + 0.04, 0.16);
      for (const s of [-1, 1]) {
        box(q, copper, 0, ch * 0.82, s * (b * 0.5 + 0.05), a * 0.72, 0.12, 0.06);
        box(q, m, 0, ch * 0.52, s * (b * 0.5 + 0.06), a * 0.42, 0.06, 0.05);
      }
      box(q, standard(0x172b48, 0.7, 0.22), 0, ch + 0.24, 0, a * 0.72, 0.08, b * 0.56).rotation.x = 0.25;
    } else {
      shell(q, sandstone, 0, ch * 0.5, 0, a, ch, b, 0.22);
      for (let k = 1; k < 5; k++) box(q, rustIron, 0, ch * k * 0.2, 0, a + 0.12, 0.14, b + 0.12);
      for (const s of [-1, 1]) box(q, m, 0, ch * 0.52, s * (b * 0.5 + 0.05), 0.14, ch * 0.78, 0.06);
      cyl(q, copper, 0, ch + 1.4, 0, 0.08, 2.8);
      orb(q, m, 0, ch + 2.85, 0, 0.18);
    }
  }
}

// World 5 (III-02): SMF Labs Biodome — bright sunlit white-ceramic & lush emerald
// botanical research conservatory featuring SMF WORKS LABS (smfworks.com).
function biodome(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const hw = arenaHalfW(r.index),
    hd = arenaHalfD(r.index);
  const ceramicWhite = standard(0xdce8e6, 0.22, 0.34),
    labTeal = standard(0x1f6b64, 0.38, 0.4),
    foliage = standard(0x288f4c, 0.06, 0.74),
    limeLeaf = standard(0x52c45d, 0.08, 0.68),
    glassPanel = flat(0x7af5e4, 1.15, { transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false });
  const leafGeo = new T.IcosahedronGeometry(1, 1);
  // Bright white titanium geodesic dome arches curving over the 68m × 72m octagonal atrium
  for (let z = -28; z <= 28; z += 14) {
    for (const s of [-1, 1]) {
      const arch = mesh(w, new T.TorusGeometry(hw + 0.6, 0.46, 8, 52, PI / 2), ceramicWhite, 0, 0, z);
      arch.scale.y = 0.74;
      arch.rotation.y = s === 1 ? 0 : PI;
      const trim = mesh(w, new T.TorusGeometry(hw + 0.1, 0.07, 6, 52, PI / 2), m, 0, 0, z);
      trim.scale.y = 0.73;
      trim.rotation.y = arch.rotation.y;
    }
  }
  for (const s of [-1, 1]) {
    box(w, ceramicWhite, s * (hw + 0.8), 1.9, 0, 1.5, 3.8, hd * 2 + 1);
    box(w, labTeal, s * (hw + 0.05), 0.65, 0, 0.22, 1.3, hd * 2);
    box(w, m, s * hw, 3.7, 0, 0.09, 0.09, hd * 2);
    for (let z = -24; z <= 24; z += 8) {
      mesh(w, leafGeo, z % 16 ? foliage : limeLeaf, s * (hw - 0.8), 4.1, z, 1.9, 1.2, 2.2);
    }
    const wallCards = s < 0 ? [
      [11, 21], // Follow @Compilethings Coolest Agentic Rabbit
      [-13, 1], // SMF Works Labs
    ] : [
      [11, 19],
      [-13, 11],
    ];
    for (const [bz, pid] of wallCards) {
      const sign = group(w, s * (hw - 0.3), 8.2, bz);
      sign.rotation.y = (-s * PI) / 2;
      box(sign, ceramicWhite, 0, 0, -0.22, 13.6, 4.8, 0.36);
      box(sign, m, 0, 2.44, 0.04, 13.6, 0.08, 0.08);
      communityPanel(sign, pid, 0, 0, 0.08, 13.0, 4.35);
    }
  }
  box(w, ceramicWhite, 0, 1.8, hd + 0.8, hw * 2 + 3, 3.6, 1.5);
  box(w, ceramicWhite, 0, 13.2, -10, hw * 2 + 1, 0.6, 0.75);
  const labHero = group(w, 0, 13.6, -9.5);
  box(labHero, ceramicWhite, 0, 0, -0.2, 16.6, 5.8, 0.4);
  box(labHero, m, 0, 2.95, 0.05, 16.6, 0.09, 0.09);
  communityPanel(labHero, 1, 0, 0, 0.08, 16.0, 5.3);
  const rabbitSign = group(w, 14.5, 12.6, 12.0);
  box(rabbitSign, ceramicWhite, 0, 0, -0.2, 13.4, 4.7, 0.36);
  box(rabbitSign, m, 0, 2.4, 0.04, 13.4, 0.09, 0.09);
  communityPanel(rabbitSign, 21, 0, 0, 0.08, 12.8, 4.25);
  for (let i = 0; i < 12; i++) {
    const o = orb(root, i % 2 ? m : flat(0xdcff6b, 2.1), 0, 0, 0, 0.16);
    const sx = (rand() - 0.5) * 56,
      sz = (rand() - 0.5) * 58,
      sy = 5.2 + rand() * 8;
    r.floaters.push((t) => {
      o.position.set(sx + Math.sin(t * 0.6 + i) * 1.4, sy + Math.cos(t * 0.8 + i) * 0.8, sz);
    });
  }
  const bioBaseZ = roofZ(r.index);
  for (const [fx, fz] of [
    [-22, 20],
    [22, -20],
  ]) {
    const bed = group(root, fx, 0, fz);
    disc(bed, m, 0, 0.07, 0, 3.2, 0.06);
    disc(bed, flat(0xdcff6b, 2.2), 0, 0.12, 0, 2.3, 0.035);
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6;
      mesh(bed, leafGeo, k % 2 ? limeLeaf : foliage, Math.cos(a) * 2.8, 0.26, Math.sin(a) * 2.8, 0.62, 0.28, 0.62);
    }
    glow(bed, 0x45f5b8, 0, 0.65, 0, 6.2, 3.5, 0.75);
    r.flora.push({ x: fx, z: fz + bioBaseZ, radius: 3.3 });
  }
  // 2 Hanging Golden Bio-Nectar Pods above the 2nd-floor island (shoot to shower +30 armor & slow all spiders!)
  const nectarGold = flat(0xffe15c, 2.6);
  for (const [nx, nz] of [
    [-8, 0],
    [8, 0],
  ]) {
    const pod = group(root, nx, 6.2, nz);
    cyl(pod, labTeal, 0, 1.2, 0, 0.07, 2.4, "y", 6);
    const orbCore = orb(pod, nectarGold, 0, 0, 0, 0.62);
    hoop(pod, m, 0, 0, 0, 0.92, 0.05).rotation.x = PI / 2;
    glow(pod, 0xffe15c, 0, 0, 0, 3.8, 3.8, 0.9);
    r.floaters.push((t) => {
      pod.position.y = 6.2 + Math.sin(t * 2.1 + nx) * 0.25;
    });
    r.targets.push({ kind: "nectar", unit: pod, core: orbCore, x: nx, y: 6.2, z: nz + bioBaseZ, hp: 30, active: true, radius: 1.05 });
  }
  // 2 Pulsing Toxic Purple Spore Geysers erupting rhythmically across the lower greenhouse lanes
  const toxicPurp = flat(0xd44cff, 2.5);
  for (const [gx, gz, ph] of [
    [-12, 16, 0],
    [12, -16, 2.8],
  ]) {
    const gy = group(root, gx, 0, gz);
    disc(gy, toxicPurp, 0, 0.08, 0, 2.3, 0.06);
    const plume = cyl(gy, flat(0xd44cff, 1.8, { transparent: true, opacity: 0.34, depthWrite: false }), 0, 2.4, 0, 2.1, 4.8, "y", 18);
    plume.visible = false;
    r.movers.push({ kind: "geyser", unit: gy, plume, x: gx, z: gz + bioBaseZ, phase: ph, active: false, hitCD: 0 });
  }
  for (const [x, z, a, b, h, style = 0, y0 = 0] of d.cover) {
    const ch = h - y0,
      q = group(g, x, y0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      shell(q, ceramicWhite, 0, ch * 0.5, 0, a, ch, b, 0.18);
      box(q, labTeal, 0, ch * 0.22, 0, a + 0.05, 0.35, b + 0.05);
      box(q, m, 0, ch * 0.84, 0, a + 0.05, 0.07, b + 0.05);
      for (const s of [-1, 1]) glyph(q, labTeal, 0, ch * 0.54, s * (b * 0.5 + 0.04), Math.min(a * 0.26, 0.72));
      mesh(q, leafGeo, foliage, a * 0.3, ch + 0.35, b * 0.22, 0.85, 0.52, 0.85);
    } else if (style === 1) {
      shell(q, ceramicWhite, 0, 0.22, 0, a, 0.44, b, 0.15);
      shell(q, ceramicWhite, 0, ch - 0.16, 0, a, 0.32, b, 0.15);
      box(q, glassPanel, 0, ch * 0.5, 0, a * 0.86, ch * 0.68, b * 0.86);
      box(q, m, 0, ch * 0.5, 0, a * 0.42, ch * 0.52, b * 0.42);
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          cyl(q, ceramicWhite, sx * a * 0.42, ch * 0.5, sz * b * 0.42, 0.11, ch, "y", 6);
    } else {
      const rad = Math.min(a, b) * 0.45;
      cyl(q, ceramicWhite, 0, ch * 0.5, 0, rad * 0.68, ch, "y", 10);
      cyl(q, labTeal, 0, 0.55, 0, rad * 1.0, 1.1, "y", 8);
      disc(q, m, 0, ch * 0.72, 0, rad * 0.78, 0.05);
      for (let k = 0; k < 5; k++) {
        const ang = (k * TAU) / 5;
        mesh(
          q,
          leafGeo,
          k % 2 ? limeLeaf : foliage,
          Math.cos(ang) * rad * 0.9,
          ch + 0.35,
          Math.sin(ang) * rad * 0.9,
          rad * 0.85,
          rad * 0.58,
          rad * 0.85,
        );
      }
      mesh(q, leafGeo, limeLeaf, 0, ch + 0.85, 0, rad * 0.95, rad * 0.65, rad * 0.95);
    }
  }
}

// World 6 (III-03): Own My Datacenter — arctic sub-zero glacial ice & frosted titanium
// cryo-datacenter featuring OWN MY DATACENTER (ownmydatacenter.com).
function cryo(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const hw = arenaHalfW(r.index),
    hd = arenaHalfD(r.index);
  const titanium = standard(0x9fb8cc, 0.72, 0.26),
    iceBlock = standard(0x7ed4f5, 0.25, 0.16),
    deepIce = standard(0x1c4568, 0.42, 0.24),
    frostWhite = flat(0xdbf6ff, 2.2);
  for (const s of [-1, 1]) {
    box(w, deepIce, s * (hw + 1.0), 2.4, 0, 1.8, 4.8, hd * 2 + 1);
    box(w, frostWhite, s * (hw + 0.02), 4.6, 0, 0.09, 0.09, hd * 2);
    for (let z = -36; z <= 36; z += 9) {
      const sh = 6 + (Math.abs(z * 13) % 10);
      mesh(w, gemGeo, z % 18 ? iceBlock : deepIce, s * (hw + 2.5), sh * 0.45, z, 3.2, sh, 3.8).rotation.z = -s * 0.14;
    }
    const wallCards = s < 0 ? [
      [26, 5],
      [-24, 2],
    ] : [
      [26, 20],
      [-24, 6],
    ];
    for (const [bz, pid] of wallCards) {
      const sign = group(w, s * (hw - 0.3), 7.8, bz);
      sign.rotation.y = (-s * PI) / 2;
      box(sign, titanium, 0, 0, -0.22, 13.6, 4.8, 0.36);
      box(sign, m, 0, 2.44, 0.04, 13.6, 0.08, 0.08);
      communityPanel(sign, pid, 0, 0, 0.08, 13.0, 4.35);
    }
  }
  for (let z = -34; z <= 34; z += 14) {
    box(w, titanium, 0, 13.6, z, hw * 2 + 2, 0.7, 0.9);
    box(w, m, 0, 13.15, z, hw * 2, 0.09, 0.12);
    for (let x = -hw + 4; x <= hw - 4; x += 6) {
      const icicleLen = 1.5 + (Math.abs(x * 7 + z * 3) % 24) * 0.1;
      mesh(w, gemGeo, iceBlock, x, 13.1 - icicleLen * 0.5, z, 0.28, icicleLen, 0.28);
    }
  }
  box(w, deepIce, 0, 2.0, hd + 0.8, hw * 2 + 3, 4.0, 1.5);
  // Hero OWN MY DATACENTER banner mounted right above the Room 1 -> Room 2 bulkhead doorway!
  const dcHero = group(w, 0, 10.6, 15.2);
  box(dcHero, titanium, 0, 0, -0.22, 16.6, 5.8, 0.45);
  box(dcHero, frostWhite, 0, 2.95, 0.05, 16.6, 0.09, 0.09);
  communityPanel(dcHero, 2, 0, 0, 0.08, 16.0, 5.3);
  // Builder banners mounted over the Room 2 -> Room 3 bulkhead
  const omaHero = group(w, 12.0, 10.4, -12.6);
  box(omaHero, titanium, 0, 0, -0.2, 13.4, 4.7, 0.36);
  box(omaHero, m, 0, 2.4, 0.04, 13.4, 0.08, 0.08);
  communityPanel(omaHero, 17, 0, 0, 0.08, 12.8, 4.25);
  const chronaraHero = group(w, -12.0, 10.4, -12.6);
  box(chronaraHero, titanium, 0, 0, -0.2, 13.4, 4.7, 0.36);
  box(chronaraHero, m, 0, 2.4, 0.04, 13.4, 0.08, 0.08);
  communityPanel(chronaraHero, 16, 0, 0, 0.08, 12.8, 4.25);
  iceRange(w, hw, hd);
  for (const fz of [-24, 2]) {
    const fan = group(root, 0, 13.0, fz);
    hoop(fan, titanium, 0, 0, 0, 3.8, 0.18).rotation.x = PI / 2;
    for (let k = 0; k < 6; k++) {
      const blade = group(fan);
      blade.rotation.y = (k * TAU) / 6;
      box(blade, iceBlock, 0, 0, 1.8, 0.55, 0.08, 3.2).rotation.z = 0.25;
    }
    r.floaters.push((t) => {
      fan.rotation.y = t * (fz > 0 ? 1.1 : -1.1);
    });
  }
  const warmMat = flat(0xff9244, 2.4);
  for (const [hx, hz] of [
    [-12, 3],
    [12, -3],
  ]) {
    const heat = group(w, hx, 0.04, hz);
    disc(heat, warmMat, 0, 0.03, 0, 2.6, 0.05);
    glow(heat, 0xff8838, 0, 0.35, 0, 4.8, 2.5, 0.65);
  }
  // Interactive Thermal Heater Consoles (shoot or [X] to melt cryo ice floor for 12s & supercharge thermal rounds!)
  const cryBaseZ = roofZ(r.index);
  for (const [tx, tz] of [
    [-14, 24],
    [14, -4],
  ]) {
    const con = group(root, tx, 0, tz);
    box(con, titanium, 0, 0.8, 0, 1.1, 1.6, 0.8);
    const sw = orb(con, warmMat, 0, 1.85, 0, 0.38);
    stencil(con, "HEATER", warmMat, 0, 2.55, 0, 0.26);
    glow(con, 0xff8838, 0, 1.85, 0, 3.2, 3.2, 0.85);
    r.targets.push({ kind: "heater", unit: con, core: sw, x: tx, y: 0, z: tz + cryBaseZ, hp: 30, active: true, radius: 1.0 });
  }
  // 2 Rhythmic Sliding Cryo-Beam Security Curtains across the two bulkhead doorways (dash under or shoot Heater!)
  for (const [sz, ph] of [
    [16, 0],
    [-12, 1.9],
  ]) {
    const sh = group(root, 0, 0, sz);
    const bar = box(sh, frostWhite, 0, 2.4, 0, 9.6, 0.16, 0.16);
    const fieldCurtain = box(sh, flat(0x62e1ff, 1.8, { transparent: true, opacity: 0.28, depthWrite: false }), 0, 3.1, 0, 9.5, 1.4, 0.14);
    r.movers.push({ kind: "shutter", unit: sh, bar, field: fieldCurtain, x: 0, z: sz + cryBaseZ, phase: ph, y: 2.4, active: true, hitCD: 0 });
  }
  for (const [x, z, a, b, h, style = 0, y0 = 0] of d.cover) {
    const ch = h - y0,
      q = group(g, x, y0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      shell(q, titanium, 0, ch * 0.5, 0, a, ch, b, 0.14);
      for (const s of [-1, 1]) {
        box(q, deepIce, 0, ch * 0.5, s * (b * 0.5 + 0.02), a * 0.84, ch * 0.78, 0.05);
        for (let k = 0; k < 5; k++)
          box(q, k % 2 ? frostWhite : m, 0, ch * (0.2 + k * 0.15), s * (b * 0.5 + 0.06), a * 0.68, 0.07, 0.04);
      }
      mesh(q, gemGeo, iceBlock, a * 0.36, ch + 0.22, b * 0.2, 0.65, 0.52, 0.55);
    } else if (style === 1) {
      const rad = Math.min(a, b) * 0.48;
      cyl(q, iceBlock, 0, ch * 0.48, 0, rad * 0.92, ch * 0.96, "y", 6);
      mesh(q, gemGeo, iceBlock, 0, ch * 0.95, 0, rad * 0.82, ch * 0.28, rad * 0.82);
      disc(q, frostWhite, 0, ch * 0.35, 0, rad * 1.0, 0.05);
      disc(q, m, 0, ch * 0.7, 0, rad * 0.96, 0.05);
      glow(q, 0x70e5ff, 0, ch * 0.85, 0, rad * 2.1, rad * 2.1, 0.6);
    } else {
      shell(q, titanium, 0, ch * 0.48, 0, a, ch * 0.92, b, 0.15);
      box(q, m, 0, ch * 0.72, 0, a + 0.06, 0.06, b + 0.06);
      for (let k = -2; k <= 2; k++)
        cyl(q, deepIce, k * a * 0.17, ch * 0.96, 0, 0.14, b * 0.74, "z", 8);
    }
  }
}

// World 7 (III-04): Oma Sky-Deck — bright sunlit daytime architectural sky-plaza
// floating above cobalt clouds featuring OMA LAUNCHER (Most powerful launcher for Android).
function omadeck(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const hw = arenaHalfW(r.index),
    hd = arenaHalfD(r.index);
  const pearlWhite = standard(0xe8eff4, 0.24, 0.3),
    silver = standard(0x9fb4c6, 0.72, 0.25),
    skyGlass = flat(0x70e5ff, 1.1, { transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false }),
    emerald = flat(0x23dc9a,1.19),
    amber = flat(0xeeb72b,1.35);
  for (const s of [-1, 1]) {
    box(w, pearlWhite, s * (hw + 0.8), 0.9, 0, 1.4, 1.8, hd * 2 + 1);
    box(w, skyGlass, s * (hw + 0.15), 2.6, 0, 0.14, 1.7, hd * 2);
    box(w, silver, s * (hw + 0.15), 3.55, 0, 0.24, 0.14, hd * 2 + 1);
    box(w, emerald, s * (hw + 0.04), 1.85, 0, 0.08, 0.08, hd * 2);
    for (let z = -26; z <= 26; z += 13) {
      box(w, pearlWhite, s * (hw + 0.6), 4.2, z, 0.85, 8.4, 0.85);
      box(w, emerald, s * (hw + 0.14), 5.4, z, 0.1, 4.6, 0.12);
    }
    const wallCards = s < 0 ? [
      [11, 15],
      [-13, 8],
    ] : [
      [11, 17],
      [-13, 14],
    ];
    for (const [bz, pid] of wallCards) {
      const sign = group(w, s * (hw - 0.3), 10.2, bz);
      sign.rotation.y = (-s * PI) / 2;
      box(sign, pearlWhite, 0, 0, -0.22, 13.6, 4.8, 0.36);
      box(sign, emerald, 0, 2.44, 0.04, 13.6, 0.09, 0.09);
      communityPanel(sign, pid, 0, 0, 0.08, 13.0, 4.35);
    }
  }
  box(w, pearlWhite, 0, 1.4, hd + 0.8, hw * 2 + 3, 2.8, 1.4);
  box(w, emerald, 0, 2.86, hd + 0.1, hw * 2, 0.08, 0.08);
  for (const az of [-18, -7, 10]) {
    box(w, pearlWhite, 0, 14.2, az, hw * 2 + 2, 0.65, 0.85);
    box(w, emerald, 0, 13.8, az, hw * 2, 0.08, 0.12);
  }
  const omaArch = group(w, 0, 14.5, -6.5);
  box(omaArch, pearlWhite, 0, 0, -0.22, 16.8, 5.9, 0.42);
  box(omaArch, emerald, 0, 2.98, 0.05, 16.8, 0.1, 0.1);
  communityPanel(omaArch, 8, 0, 0, 0.08, 16.2, 5.4);
  const widgetTints = [emerald, flat(0x52c8ff, 2.4), amber, flat(0xff6b9d, 2.4)];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU + 0.15,
      dist = Math.max(hw, hd) + 14 + (i % 3) * 10;
    const tx = Math.sin(a) * dist,
      tz = Math.cos(a) * dist;
    if (Math.abs(tx) < 16 && tz < -hd) continue;
    const th = 26 + (i % 4) * 9,
      tw = 8 + (i % 3) * 2.4;
    const tq = group(w, tx, th * 0.38 - 4, tz);
    tq.lookAt(0, th * 0.38 - 4, 0);
    shell(tq, silver, 0, 0, 0, tw, th, 2.2, 0.3);
    box(tq, standard(0x162238, 0.3, 0.18), 0, 0, 1.12, tw * 0.88, th * 0.9, 0.12);
    for (let gy = -2; gy <= 2; gy++)
      for (let gx = -1; gx <= 1; gx++)
        box(
          tq,
          widgetTints[(i + gx + gy + 9) % 4],
          gx * tw * 0.24,
          gy * th * 0.15,
          1.22,
          tw * 0.18,
          th * 0.1,
          0.08,
        );
  }
  for (let k = 0; k < 3; k++) {
    const ring = group(root, (k - 1) * 14, 17.5 + (k === 1 ? 2.5 : 0), -14 + k * 8);
    hoop(ring, pearlWhite, 0, 0, 0, 4.2, 0.18).rotation.x = PI / 2;
    hoop(ring, emerald, 0, 0.25, 0, 3.6, 0.08).rotation.x = PI / 2;
    r.floaters.push((t) => {
      ring.rotation.y = t * (0.45 + k * 0.18);
      ring.position.y = 17.5 + (k === 1 ? 2.5 : 0) + Math.sin(t * 0.9 + k) * 0.8;
    });
  }
  const omaBaseZ = roofZ(r.index);
  for (const [vx, vz, vy = 0] of d.vents) {
    const sr = group(root, vx, vy + 3.55, vz);
    const outer = hoop(sr, emerald, 0, 0, 0, 2.05, 0.09);
    const inner = hoop(sr, amber, 0, 0, 0, 1.65, 0.055);
    inner.rotation.y = PI / 2;
    glow(sr, 0x3ef29d, 0, 0, 0, 4.2, 4.2, 0.9);
    r.floaters.push((t) => {
      outer.rotation.y = t * 1.4;
      inner.rotation.y = -t * 1.8;
    });
    r.rings.push({ o: sr, x: vx, y: vy + 3.55, z: vz + omaBaseZ, cd: 0 });
  }
  // 3 Aerial Holo-Widget Supply Caches hovering high across the 3-story sky-tower (shoot down for +25 Armor & Reload!)
  for (const [cx, cy, cz] of [
    [-10, 6.6, 12],
    [10, 6.6, 12],
    [0, 10.2, -14],
  ]) {
    const boxObj = group(root, cx, cy, cz);
    shell(boxObj, pearlWhite, 0, 0, 0, 1.25, 1.25, 1.25, 0.14);
    const core = box(boxObj, amber, 0, 0, 0, 1.32, 0.32, 1.32);
    hoop(boxObj, emerald, 0, 0, 0, 1.15, 0.055);
    glow(boxObj, 0xffcb57, 0, 0, 0, 3.8, 3.8, 0.9);
    r.floaters.push((t) => {
      boxObj.rotation.set(t * 0.8, t * 1.2, 0);
      boxObj.position.y = cy + Math.sin(t * 2.0 + cx) * 0.35;
    });
    r.targets.push({ kind: "cache", unit: boxObj, core, x: cx, y: cy, z: cz + omaBaseZ, hp: 30, active: true, radius: 1.15 });
  }
  for (const [x, z, a, b, h, style = 0, y0 = 0] of d.cover) {
    const ch = h - y0,
      q = group(g, x, y0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      shell(q, pearlWhite, 0, ch * 0.5, 0, a, ch, b, 0.2);
      box(q, silver, 0, ch * 0.14, 0, a + 0.06, 0.24, b + 0.06);
      box(q, emerald, 0, ch * 0.88, 0, a + 0.05, 0.07, b + 0.05);
      for (const s of [-1, 1]) {
        box(q, standard(0x162238, 0.35, 0.22), 0, ch * 0.52, s * (b * 0.5 + 0.02), a * 0.78, ch * 0.56, 0.05);
        for (let k = -1; k <= 1; k++)
          box(q, k === 0 ? emerald : widgetTints[Math.abs(k) + 1], k * a * 0.22, ch * 0.52, s * (b * 0.5 + 0.06), a * 0.15, ch * 0.24, 0.04);
      }
    } else if (style === 1) {
      shell(q, pearlWhite, 0, 0.2, 0, a, 0.4, b, 0.15);
      shell(q, pearlWhite, 0, ch - 0.16, 0, a, 0.32, b, 0.15);
      box(q, skyGlass, 0, ch * 0.5, 0, a * 0.88, ch * 0.68, b * 0.88);
      box(q, emerald, 0, ch * 0.5, 0, a * 0.36, ch * 0.44, b * 0.36);
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          cyl(q, silver, sx * a * 0.43, ch * 0.5, sz * b * 0.43, 0.1, ch, "y", 6);
    } else {
      const rad = Math.min(a, b) * 0.46;
      cyl(q, pearlWhite, 0, ch * 0.5, 0, rad * 0.62, ch, "y", 10);
      cyl(q, silver, 0, 0.45, 0, rad * 0.96, 0.9, "y", 8);
      for (let k = 1; k <= 3; k++) disc(q, k === 2 ? amber : emerald, 0, ch * (0.24 * k + 0.12), 0, rad * 0.9, 0.055);
      orb(q, emerald, 0, ch + 0.55, 0, 0.34);
    }
  }
}

// World 8 (III-05): Chronara Quantum Vault — deep royal sapphire & brushed gold
// quantum-finance cathedral featuring CHRONARA.AI / CHRONARA.IO (Bridging AI, Finance and Quantum).
function chronara(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const hw = arenaHalfW(r.index),
    hd = arenaHalfD(r.index);
  const sapphire = standard(0x162248, 0.62, 0.24),
    deepIndigo = standard(0x0d1330, 0.68, 0.22),
    champagneGold = standard(0xe8bd54, 0.84, 0.2),
    goldGlow = flat(0xffd66e, 2.7),
    qCyan = flat(0xba9dff,1.55),
    qGlass = flat(0x7c96ff, 1.35, { transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false });
  for (const s of [-1, 1]) {
    box(w, deepIndigo, s * (hw + 0.8), 1.9, 0, 1.5, 3.8, hd * 2 + 1);
    box(w, champagneGold, s * (hw + 0.05), 3.85, 0, 0.3, 0.2, hd * 2 + 1);
    box(w, m, s * (hw + 0.02), 2.95, 0, 0.08, 0.08, hd * 2);
    for (let z = -30; z <= 30; z += 15) {
      box(w, sapphire, s * (hw + 1.6), 6.5, z, 2.2, 13.0, 2.4);
      box(w, champagneGold, s * (hw + 0.45), 6.5, z, 0.24, 11.8, 0.42);
      box(w, z % 30 === 0 ? goldGlow : qCyan, s * (hw + 0.3), 6.5, z, 0.09, 9.8, 0.12);
    }
    const wallCards = s < 0 ? [
      [14, 18],
      [-14, 9],
    ] : [
      [14, 19],
      [-14, 20],
    ];
    for (const [bz, pid] of wallCards) {
      const f = group(w, s * (hw - 0.3), 8.2, bz);
      f.rotation.y = (-s * PI) / 2;
      box(f, deepIndigo, 0, 0, -0.24, 13.8, 5.0, 0.44);
      box(f, champagneGold, 0, 2.55, 0.04, 13.8, 0.12, 0.12);
      box(f, champagneGold, 0, -2.55, 0.04, 13.8, 0.12, 0.12);
      communityPanel(f, pid, 0, 0, 0.08, 13.2, 4.5);
    }
  }
  box(w, deepIndigo, 0, 1.8, hd + 0.8, hw * 2 + 3, 3.6, 1.5);
  box(w, goldGlow, 0, 3.2, hd + 0.02, hw * 2, 0.09, 0.08);
  for (const bz of [-20, -7.5, 14]) {
    box(w, sapphire, 0, 13.4, bz, hw * 2 + 2, 0.65, 0.85);
    box(w, champagneGold, 0, 12.95, bz, hw * 2, 0.14, 0.16);
  }
  const cHero = group(w, 11.86, 10.22, -7.0);
  box(cHero, deepIndigo, 0, 0, -0.25, 17.0, 6.0, 0.48);
  box(cHero, champagneGold, 0, 3.05, 0.05, 17.0, 0.14, 0.14);
  box(cHero, champagneGold, 0, -3.05, 0.05, 17.0, 0.14, 0.14);
  communityPanel(cHero, 9, 0, 0, 0.08, 16.4, 5.45);
  const newsSign = group(w, -14.5, 12.2, 14.5);
  box(newsSign, deepIndigo, 0, 0, -0.2, 13.4, 4.7, 0.36);
  box(newsSign, champagneGold, 0, 2.4, 0.04, 13.4, 0.09, 0.09);
  communityPanel(newsSign, 22, 0, 0, 0.08, 12.8, 4.25);
  const bloch = group(root, 0, 19.5, -28);
  orb(bloch, goldGlow, 0, 0, 0, 1.65);
  const qRingA = hoop(bloch, goldGlow, 0, 0, 0, 6.4, 0.22);
  const qRingB = hoop(bloch, m, 0, 0, 0, 8.2, 0.18);
  const qRingC = hoop(bloch, qCyan, 0, 0, 0, 10.0, 0.14);
  qRingB.rotation.x = PI / 2;
  qRingC.rotation.y = PI / 2;
  r.floaters.push((t) => {
    qRingA.rotation.set(t * 0.35, t * 0.52, 0);
    qRingB.rotation.set(PI / 2 + Math.sin(t * 0.4) * 0.5, 0, t * 0.44);
    qRingC.rotation.set(t * 0.28, PI / 2 + t * 0.38, 0);
  });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU,
      dist = Math.max(hw, hd) + 12 + (i % 3) * 9;
    const sx = Math.sin(a) * dist,
      sz = Math.cos(a) * dist;
    if (Math.abs(sx) < 16 && sz < -hd) continue;
    const bh = 8 + (i % 5) * 4.5;
    const colBar = group(root, sx, 6 + (i % 4) * 2.5, sz);
    box(colBar, i % 3 === 0 ? champagneGold : sapphire, 0, 0, 0, 2.2, bh, 2.2);
    box(colBar, i % 2 ? goldGlow : qCyan, 0, 0, 0, 0.24, bh + 5.5, 0.24);
    r.floaters.push((t) => {
      colBar.position.y = 7 + (i % 4) * 2.5 + Math.sin(t * 0.55 + i) * 1.4;
      colBar.scale.y = 0.78 + 0.34 * Math.sin(t * 0.9 + i * 1.3);
    });
  }
  const chBaseZ = roofZ(r.index);
  const warpCoords = [
    [-29, 16, "Q-GATE A"],
    [29, -12, "Q-GATE B"],
  ];
  warpCoords.forEach(([wx, wz, label], idx) => {
    const wg = group(root, wx, 0, wz);
    disc(wg, goldGlow, 0, 0.08, 0, 2.0, 0.07);
    const portalRing = hoop(wg, idx ? qCyan : goldGlow, 0, 1.9, 0, 1.75, 0.09);
    const spinRing = hoop(wg, m, 0, 1.9, 0, 1.35, 0.055);
    stencil(wg, label, goldGlow, 0, 3.9, 0, 0.34);
    glow(wg, idx ? 0x52e0ff : 0xffd66e, 0, 1.9, 0, 4.6, 4.6, 1.15);
    r.floaters.push((t) => {
      portalRing.rotation.y = t * 0.9;
      spinRing.rotation.set(t * 1.3, t * 1.7, 0);
    });
    r.warps.push({ x: wx, z: wz + chBaseZ, target: idx ^ 1 });
  });
  // 2 Rotating Golden Quantum Laser Prisms sweeping beams in West & East Chambers (jump over or shoot crystal core!)
  for (const [px, pz, spd] of [
    [-16, -12, 0.85],
    [16, 12, -0.85],
  ]) {
    const pr = group(root, px, 0, pz);
    cyl(pr, sapphire, 0, 0.75, 0, 0.45, 1.5, "y", 8);
    const crystal = mesh(pr, gemGeo, goldGlow, 0, 1.8, 0, 0.48, 0.75, 0.48);
    const armBeam = group(pr, 0, 0.95, 0);
    box(armBeam, qCyan, 0, 0, 4.5, 0.14, 0.14, 9.0);
    box(armBeam, goldGlow, 0, 0, -4.5, 0.14, 0.14, 9.0);
    glow(pr, 0xffd66e, 0, 1.8, 0, 3.2, 3.2, 0.9);
    const mover = { kind: "beam", unit: pr, arm: armBeam, x: px, y: 0, z: pz + chBaseZ, len: 9.0, spd, yaw: 0, active: true, hitCD: 0 };
    r.movers.push(mover);
    r.targets.push({ kind: "prismbeam", unit: pr, core: crystal, mover, x: px, y: 0, z: pz + chBaseZ, hp: 35, active: true, radius: 1.0 });
  }
  for (const [x, z, a, b, h, style = 0, y0 = 0] of d.cover) {
    const ch = h - y0,
      q = group(g, x, y0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      shell(q, deepIndigo, 0, ch * 0.5, 0, a, ch, b, 0.16);
      box(q, champagneGold, 0, ch + 0.08, 0, a * 0.92, 0.16, b * 0.92);
      for (const s of [-1, 1]) {
        box(q, sapphire, 0, ch * 0.52, s * (b * 0.5 + 0.02), a * 0.84, ch * 0.68, 0.05);
        for (let k = 0; k < 4; k++)
          box(q, k % 2 ? goldGlow : qCyan, 0, ch * (0.24 + k * 0.17), s * (b * 0.5 + 0.06), a * (0.45 + (k % 2) * 0.22), 0.07, 0.04);
      }
    } else if (style === 1) {
      shell(q, deepIndigo, 0, 0.2, 0, a, 0.4, b, 0.14);
      shell(q, champagneGold, 0, ch - 0.14, 0, a * 0.94, 0.24, b * 0.94, 0.12);
      box(q, qGlass, 0, ch * 0.5, 0, a * 0.86, ch * 0.66, b * 0.86);
      mesh(q, gemGeo, goldGlow, 0, ch * 0.52, 0, Math.min(a, b) * 0.28, ch * 0.36, Math.min(a, b) * 0.28);
    } else {
      shell(q, sapphire, 0, ch * 0.5, 0, a, ch, b, 0.18);
      box(q, champagneGold, 0, ch + 0.16, 0, a * 0.8, 0.32, b * 0.8);
      for (let k = 1; k <= 3; k++) box(q, k % 2 ? goldGlow : m, 0, ch * k * 0.24, 0, a + 0.08, 0.08, b + 0.08);
      for (const s of [-1, 1]) glyph(q, goldGlow, 0, ch * 0.62, s * (b * 0.5 + 0.05), Math.min(a * 0.34, 0.92));
    }
  }
}

// World 9 (III-06): Sunday Builders Club — alpine sunrise makerspace deck inspired by
// the Sunday Builders Club badge (retro CRT + Omarchy logo + coffee + plants + purple peaks)
// featuring SUNDAY BUILDERS CLUB, wireddifferently.dev (Lee Shand) & community builders.
function sundayclub(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const hw = arenaHalfW(r.index),
    hd = arenaHalfD(r.index);
  const cedar = standard(0x5a352e, 0.14, 0.72),
    crtBeige = standard(0xe4e0ee, 0.2, 0.38),
    pineDark = standard(0x1b1436, 0.12, 0.8),
    peakViolet = standard(0x4c2d78, 0.15, 0.72),
    snowTop = standard(0xd9d2f2, 0.18, 0.52),
    leafGreen = standard(0x2fa872, 0.08, 0.66),
    terraPot = standard(0xc85d40, 0.12, 0.76),
    coralGlow = flat(0xff844b, 2.5),
    cyanGlow = flat(0xffb158,.42);
  const leafGeo = new T.IcosahedronGeometry(1, 1);
  // Warm timber perimeter deck rails + community builder billboards across the 56m × 92m 3-zone alpine compound
  for (const s of [-1, 1]) {
    box(w, cedar, s * (hw + 0.8), 1.4, 0, 1.5, 2.8, hd * 2 + 1);
    box(w, cyanGlow, s * (hw + 0.04), 2.84, 0, 0.09, 0.09, hd * 2);
    for (let z = -38; z <= 38; z += 14) {
      box(w, cedar, s * (hw + 0.9), 5.4, z, 1.4, 10.8, 1.4);
      box(w, coralGlow, s * (hw + 0.15), 9.8, z, 0.14, 1.2, 0.2);
    }
    const wallCards = s < 0 ? [
      [8, 19], // Follow @jasona / @dugs
      [-24, 16], // Follow @ncfrontiersman Wes Grimes
    ] : [
      [8, 20], // Follow @JamesTervit
      [-24, 17], // Follow @sublimecoder Jared Smith
    ];
    for (const [bz, pid] of wallCards) {
      const f = group(w, s * (hw - 0.3), 7.8, bz);
      f.rotation.y = (-s * PI) / 2;
      box(f, cedar, 0, 0, -0.24, 13.8, 4.9, 0.44);
      box(f, cyanGlow, 0, 2.5, 0.04, 13.8, 0.1, 0.1);
      communityPanel(f, pid, 0, 0, 0.08, 13.2, 4.4);
    }
  }
  box(w, cedar, 0, 1.5, hd + 0.8, hw * 2 + 3, 3.0, 1.5);
  // Cozy indoor Alpine Lodge ceiling lanterns & double-doorway exit frame (Zone 1: z = 22..46)
  for (const lx of [-14, 0, 14]) {
    for (const lz of [29, 39]) {
      cyl(w, cedar, lx, 5.1, lz, 0.05, 0.6);
      orb(w, coralGlow, lx, 4.75, lz, 0.24);
      glow(w, 0xff9a54, lx, 4.75, lz, 3.6, 3.0, 0.72);
    }
  }
  for (const s of [-1, 1]) box(w, cyanGlow, s * 5.95, 2.0, 23.24, 0.12, 3.9, 0.12);
  box(w, cyanGlow, 0, 3.95, 23.24, 12.0, 0.12, 0.12);
  stencil(w, "ALPINE DECK", cyanGlow, 0, 4.55, 23.28, 0.38);
  // Sloped Alpine A-frame timber rafters arching over the mountain bridge & sunrise terrace
  for (const az of [-24, -10, 8]) {
    rod(w, cedar, V(-(hw + 0.5), 9.8, az), V(0, 18.2, az), 0.45, 6);
    rod(w, cedar, V(hw + 0.5, 9.8, az), V(0, 18.2, az), 0.45, 6);
    rod(w, cyanGlow, V(-(hw - 0.5), 9.5, az), V(0, 17.6, az), 0.06, 5);
    rod(w, cyanGlow, V(hw - 0.5, 9.5, az), V(0, 17.6, az), 0.06, 5);
    for (const lx of [-16, 16]) {
      cyl(w, cedar, lx, 11.4, az, 0.06, 2.4);
      orb(w, coralGlow, lx, 10.1, az, 0.34);
      glow(w, 0xff9a54, lx, 10.1, az, 4.5, 4.5, 0.8);
    }
  }
  const sbHero = group(w, 0, 12.4, -12.5);
  box(sbHero, cedar, 0, 0, -0.24, 17.0, 6.0, 0.46);
  box(sbHero, cyanGlow, 0, 3.05, 0.05, 17.0, 0.12, 0.12);
  communityPanel(sbHero, 10, 0, 0, 0.08, 16.4, 5.45);
  // Forward left: wireddifferently.dev (Lee Shand) · Forward right: @calledtocnstrct & @MichaelGannotti
  const wdSign = group(w, -13.2, 10.6, 8.5);
  box(wdSign, cedar, 0, 0, -0.2, 13.4, 4.7, 0.36);
  box(wdSign, coralGlow, 0, 2.4, 0.04, 13.4, 0.09, 0.09);
  communityPanel(wdSign, 11, 0, 0, 0.08, 12.8, 4.25);
  const bldSign = group(w, 13.2, 10.6, 8.5);
  box(bldSign, cedar, 0, 0, -0.2, 13.4, 4.7, 0.36);
  box(bldSign, cyanGlow, 0, 2.4, 0.04, 13.4, 0.09, 0.09);
  communityPanel(bldSign, 18, 0, 0, 0.08, 12.8, 4.25);
  // Interactive Espresso Coffee Boost stations (one inside the Alpine Lodge, one on the mountain terrace)
  const sbBaseZ = roofZ(r.index);
  for (const [cx, cz] of [
    [-20, 38],
    [22, -8],
  ]) {
    const cafe = group(root, cx, 0, cz);
    disc(cafe, coralGlow, 0, 0.07, 0, 1.9, 0.06);
    cyl(cafe, cedar, 0, 0.35, 0, 0.82, 0.7, "y", 10);
    const mug = group(cafe, 0, 1.05, 0);
    cyl(mug, crtBeige, 0, 0, 0, 0.34, 0.62, "y", 10);
    hoop(mug, crtBeige, 0.35, 0, 0, 0.18, 0.055);
    orb(mug, coralGlow, 0, 0.56, 0, 0.14);
    stencil(cafe, "ESPRESSO", coralGlow, 0, 2.15, 0, 0.26);
    glow(cafe, 0xff9254, 0, 1.1, 0, 3.6, 3.6, 0.9);
    r.floaters.push((t) => {
      mug.position.y = 1.08 + Math.sin(t * 2.4) * 0.14;
      mug.rotation.y = t * 1.1;
    });
    r.cafes.push({ o: mug, x: cx, z: cz + sbBaseZ, cd: 0 });
  }
  // Friendly auto-compiling Omarchy CRT Maker Turrets (pop online at exact node height, including on the raised bridge!)
  for (const [nx, nz, ny = 0] of d.nodes) {
    const tUnit = group(root, nx, ny, nz);
    tUnit.visible = false;
    cyl(tUnit, cedar, 0, 0.65, 0, 0.45, 1.3, "y", 8);
    const head = group(tUnit, 0, 1.65, 0);
    shell(head, crtBeige, 0, 0, 0, 0.95, 0.78, 0.75, 0.08);
    box(head, cyanGlow, 0, 0, 0.39, 0.68, 0.46, 0.05);
    cyl(head, cyanGlow, 0, -0.05, 0.68, 0.07, 0.55, "z", 6);
    glow(head, 0x52dcff, 0, 0, 0.3, 3.0, 3.0, 0.85);
    r.turrets.push({ o: tUnit, head, x: nx, y: ny, z: nz + sbBaseZ, active: false, cd: 0 });
  }
  // Indoor Cabin Maker-Bench (shoot or [X] inside the Lodge to compile an instant Auto-Pulse PRISM Companion!)
  const bench = group(root, 14, 0, 39);
  shell(bench, cedar, 0, 0.55, 0, 2.2, 1.1, 1.2, 0.1);
  shell(bench, crtBeige, 0, 1.45, 0, 1.0, 0.85, 0.85, 0.08);
  const benchCore = box(bench, cyanGlow, 0, 1.48, 0.44, 0.72, 0.5, 0.06);
  stencil(bench, "COMPILE PRISM", cyanGlow, 0, 2.35, 0, 0.25);
  glow(bench, 0x52dcff, 0, 1.5, 0.3, 3.4, 3.4, 0.9);
  r.targets.push({ kind: "makerbench", unit: bench, core: benchCore, x: 14, y: 0, z: 39 + sbBaseZ, hp: 30, active: true, radius: 1.1 });
  // Snowy lavender-purple alpine mountain peaks & pine trees ringing the 360° horizon
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU + 0.09,
      dist = Math.max(hw, hd) + 14 + (i % 4) * 12;
    const mx = Math.sin(a) * dist,
      mz = Math.cos(a) * dist;
    const mh = 18 + (i % 5) * 7.5,
      mw = 10 + (i % 3) * 4;
    if (Math.abs(mx) < 18 && mz < -hd) continue;
    mesh(w, gemGeo, i % 2 ? peakViolet : pineDark, mx, mh * 0.32, mz, mw, mh, mw);
    mesh(w, gemGeo, snowTop, mx, mh * 0.68, mz, mw * 0.38, mh * 0.34, mw * 0.38);
  }
  // Giant retro CRT Omarchy sculpture + steaming coffee mug on the north terrace overlook
  const crtMon = group(w, -18, 3.6, -(hd + 4));
  crtMon.rotation.y = 0.35;
  shell(crtMon, crtBeige, 0, 2.2, 0, 6.2, 4.8, 4.4, 0.25);
  box(crtMon, standard(0x111524, 0.3, 0.2), 0, 2.3, 2.22, 4.9, 3.6, 0.14);
  glyph(crtMon, cyanGlow, 0, 2.3, 2.36, 2.2);
  shell(crtMon, crtBeige, 0, -0.5, 1.4, 6.4, 0.65, 2.4, 0.12);
  const mugMon = group(root, 18, 3.5, -(hd + 4));
  cyl(mugMon, crtBeige, 0, 1.4, 0, 1.75, 3.2, "y", 14);
  hoop(mugMon, crtBeige, 1.8, 1.4, 0, 0.9, 0.22);
  for (let k = 0; k < 3; k++) {
    const steam = orb(mugMon, coralGlow, (k - 1) * 0.55, 3.8 + k * 0.6, 0, 0.26);
    r.floaters.push((t) => {
      steam.position.y = 3.5 + ((t * 1.1 + k * 0.45) % 2.4);
      steam.position.x = (k - 1) * 0.55 + Math.sin(t * 2 + k) * 0.24;
    });
  }
  // Grounded & elevated makerspace cover (retro CRT workbenches, coffee kiosks, cedar plant columns)
  for (const [x, z, a, b, h, style = 0, y0 = 0] of d.cover) {
    const ch = h - y0,
      q = group(g, x, y0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      shell(q, cedar, 0, ch * 0.45, 0, a, ch * 0.88, b, 0.16);
      box(q, cyanGlow, 0, ch * 0.86, 0, a + 0.05, 0.07, b + 0.05);
      shell(q, crtBeige, 0, ch + 0.36, 0, Math.min(a * 0.45, 1.7), 0.95, Math.min(b * 0.65, 1.2), 0.1);
      for (const s of [-1, 1])
        glyph(q, cyanGlow, 0, ch + 0.38, s * (Math.min(b * 0.65, 1.2) * 0.52), 0.52);
    } else if (style === 1) {
      shell(q, cedar, 0, ch * 0.5, 0, a, ch, b, 0.14);
      box(q, coralGlow, 0, ch * 0.72, 0, a + 0.06, 0.07, b + 0.06);
      cyl(q, crtBeige, -a * 0.24, ch + 0.28, 0, 0.26, 0.52, "y", 10);
      cyl(q, terraPot, a * 0.26, ch + 0.24, 0, 0.28, 0.46, "y", 8);
      mesh(q, leafGeo, leafGreen, a * 0.26, ch + 0.62, 0, 0.46, 0.32, 0.46);
    } else {
      const rad = Math.min(a, b) * 0.44;
      cyl(q, cedar, 0, ch * 0.5, 0, rad * 0.65, ch, "y", 10);
      cyl(q, terraPot, 0, ch - 0.15, 0, rad * 0.92, 0.75, "y", 8);
      disc(q, cyanGlow, 0, ch * 0.65, 0, rad * 0.78, 0.05);
      mesh(q, leafGeo, leafGreen, 0, ch + 0.55, 0, rad * 1.05, rad * 0.65, rad * 1.05);
    }
  }
}

// World 10 (III-07): Red Team Fortress — crimson & violet cyber-corsair ops harbor
// featuring PIRATE.MOO (@apiratemoo — Ethical Red Team Queen) & community banners.
function redteam(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const hw = arenaHalfW(r.index),
    hd = arenaHalfD(r.index);
  const hull = standard(0x1f3030, 0.45, 0.28),
    gunmetal = standard(0x394b50, 0.56, 0.26),
    crimson = flat(0xdd2516, .79),
    violet = flat(0xc8cfcd,.62),
    rubyGlass = flat(0xff3b73, 1.3, { transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false });
  // Armored warship bulkhead walls framing the narrow 44m × 96m 3-chamber infiltration bunker
  for (const s of [-1, 1]) {
    box(w, hull, s * (hw + 0.8), 2.0, 0, 1.6, 4.0, hd * 2 + 1);
    box(w, crimson, s * (hw + 0.02), 3.6, 0, 0.1, 0.1, hd * 2);
    for (let z = -38; z <= 38; z += 14) {
      box(w, gunmetal, s * (hw + 1.4), 6.8, z, 2.2, 13.6, 2.2);
      box(w, z % 28 === 0 ? crimson : violet, s * (hw + 0.25), 6.8, z, 0.1, 10.6, 0.14);
    }
    const wallCards = s < 0 ? [
      [30, 13], // Pirate.Moo @apiratemoo
      [-28, 4], // Call it AI Slop satire
    ] : [
      [30, 14], // Follow @timsonner Omarchy Tips & Tricks
      [-28, 15], // Follow @simonschubert Oma Launcher Creator
    ];
    for (const [bz, pid] of wallCards) {
      const f = group(w, s * (hw - 0.3), 8.0, bz);
      f.rotation.y = (-s * PI) / 2;
      box(f, hull, 0, 0, -0.24, 13.8, 5.0, 0.44);
      box(f, crimson, 0, 2.54, 0.04, 13.8, 0.11, 0.11);
      communityPanel(f, pid, 0, 0, 0.08, 13.2, 4.45);
    }
  }
  box(w, hull, 0, 1.8, hd + 0.8, hw * 2 + 3, 3.6, 1.5);
  box(w, crimson, 0, 3.2, hd + 0.02, hw * 2, 0.09, 0.08);
  // Angled battleship V-bulkhead prow ribs + PIRATE.MOO (@APIRATEMOO) crimson hero banner over Bulkhead 1
  for (const bz of [-30, -2, 30]) {
    rod(w, gunmetal, V(-(hw + 0.5), 14.2, bz), V(0, 10.6, bz), 0.42, 6);
    rod(w, gunmetal, V(hw + 0.5, 14.2, bz), V(0, 10.6, bz), 0.42, 6);
    rod(w, crimson, V(-(hw - 0.5), 13.6, bz), V(0, 10.1, bz), 0.06, 5);
    rod(w, crimson, V(hw - 0.5, 13.6, bz), V(0, 10.1, bz), 0.06, 5);
  }
  const rtHero = group(w, 0, 11.4, 18.8);
  box(rtHero, hull, 0, 0, -0.25, 17.2, 6.0, 0.48);
  box(rtHero, crimson, 0, 3.05, 0.05, 17.2, 0.14, 0.14);
  communityPanel(rtHero, 13, 0, 0, 0.08, 16.5, 5.45);
  const rtSub = group(w, 0, 11.2, -13.2);
  box(rtSub, hull, 0, 0, -0.2, 13.6, 4.8, 0.36);
  box(rtSub, violet, 0, 2.44, 0.04, 13.6, 0.09, 0.09);
  communityPanel(rtSub, 11, 0, 0, 0.08, 13.0, 4.3);
  // Physical Sweeping Red-Team Security Laser Tripwire Gates guarding Chamber 2's main corridor
  const rtBaseZ = roofZ(r.index);
  [
    [-8.0, 7.0, 18.0],
    [10.0, -5.0, -18.0],
  ].forEach(([ex, ez, spanX], idx) => {
    const unit = group(root, ex, 0, ez);
    cyl(unit, gunmetal, 0, 1.0, 0, 0.34, 2.0, "y", 8);
    const core = orb(unit, crimson, 0, 1.55, 0, 0.34);
    glow(unit, 0xff2856, 0, 1.55, 0, 2.4, 2.4, 0.9);
    const beam = box(unit, crimson, spanX * 0.5, 0.9, 0, Math.abs(spanX), 0.11, 0.11);
    const minX = Math.min(ex, ex + spanX),
      maxX = Math.max(ex, ex + spanX);
    r.lasers.push({
      unit,
      beam,
      core,
      ex,
      ez: ez + rtBaseZ,
      minX,
      maxX,
      hp: 40,
      active: true,
      phase: idx * PI * 0.7,
      y: 0.9,
      hitCD: 0,
    });
  });
  // 2 Sweeping Crimson Red-Team Searchlight Scanner Pods in Chamber 1 & Chamber 3 (shoot to EMP-hack nearby corsairs!)
  for (const [sx, sz] of [
    [-11, 31],
    [11, -27],
  ]) {
    const pod = group(root, sx, 4.4, sz);
    cyl(pod, gunmetal, 0, 0.8, 0, 0.12, 1.6, "y", 6);
    const eye = orb(pod, crimson, 0, 0, 0, 0.48);
    const cone = mesh(pod, new T.ConeGeometry(2.2, 4.2, 12, 1, true), rubyGlass, 0, -2.2, 0);
    r.floaters.push((t) => {
      pod.rotation.z = Math.sin(t * 1.4 + sx) * 0.42;
      cone.rotation.y = t * 1.8;
    });
    r.targets.push({ kind: "scanner", unit: pod, core: eye, x: sx, y: 4.4, z: sz + rtBaseZ, hp: 30, active: true, radius: 1.05 });
  }
  // Twin rotating crimson red-team radar telemetry towers flanking the north ramparts
  for (const s of [-1, 1]) {
    const radar = group(root, s * 14, 13.5, -(hd + 4));
    cyl(radar, gunmetal, 0, -4, 0, 0.5, 8);
    const bar = group(radar, 0, 0.6, 0);
    box(bar, crimson, 0, 0, 0, 6.8, 0.35, 0.4);
    hoop(bar, violet, 0, 0, 0, 2.8, 0.12);
    r.floaters.push((t) => {
      bar.rotation.y = t * (s * 1.15);
    });
  }
  // Floating armored red-team server monoliths ringing the dark harbor
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU,
      dist = Math.max(hw, hd) + 12 + (i % 3) * 10;
    const rx = Math.sin(a) * dist,
      rz = Math.cos(a) * dist;
    if (Math.abs(rx) < 16 && rz < -hd) continue;
    const rh = 16 + (i % 4) * 8;
    box(w, hull, rx, rh * 0.45, rz, 4.5, rh, 4.5);
    box(w, i % 2 ? crimson : violet, rx, rh * 0.5, rz, 4.65, 0.32, 4.65);
  }
  // Grounded & elevated red-team cover obstacles
  for (const [x, z, a, b, h, style = 0, y0 = 0] of d.cover) {
    const ch = h - y0,
      q = group(g, x, y0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      shell(q, hull, 0, ch * 0.5, 0, a, ch, b, 0.16);
      for (const s of [-1, 1]) {
        box(q, gunmetal, 0, ch * 0.5, s * (b * 0.5 + 0.02), a * 0.82, ch * 0.68, 0.05);
        for (let k = 0; k < 4; k++)
          box(q, k % 2 ? crimson : violet, 0, ch * (0.24 + k * 0.17), s * (b * 0.5 + 0.06), a * 0.64, 0.07, 0.04);
      }
    } else if (style === 1) {
      shell(q, hull, 0, 0.2, 0, a, 0.4, b, 0.14);
      shell(q, gunmetal, 0, ch - 0.14, 0, a * 0.94, 0.24, b * 0.94, 0.12);
      box(q, rubyGlass, 0, ch * 0.5, 0, a * 0.86, ch * 0.66, b * 0.86);
      box(q, crimson, 0, ch * 0.5, 0, a * 0.34, ch * 0.44, b * 0.34);
    } else {
      shell(q, gunmetal, 0, ch * 0.5, 0, a, ch, b, 0.16);
      for (let k = 1; k <= 3; k++) box(q, k % 2 ? crimson : violet, 0, ch * k * 0.24, 0, a + 0.08, 0.08, b + 0.08);
      cyl(q, hull, 0, ch + 1.1, 0, 0.08, 2.2);
      orb(q, crimson, 0, ch + 2.25, 0, 0.24);
    }
  }
}

// World 11 (III-08): DHH Omarchy Circuit — full level dedicated to @dhh (Omarchy Creator),
// blending Le Mans night racing heritage with Tokyo Night Omarchy monuments & @timsonner tips.
function dhh(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const hw = arenaHalfW(r.index),
    hd = arenaHalfD(r.index);
  const tnDark = standard(0x181c2e, 0.58, 0.28),
    pitWhite = standard(0xe6ebf5, 0.22, 0.36),
    tireBlack = standard(0x14151c, 0.15, 0.86),
    railsRed = flat(0xca281b,.97),
    tnBlue = flat(0x426385,.77),
    tnCyan = flat(0xdef0fb,.96),
    tnGreen = flat(0x9ece6a, 2.6);
  // Massive 80m × 92m Le Mans speedway pit walls, floodlights & community billboards
  for (const s of [-1, 1]) {
    box(w, tnDark, s * (hw + 0.8), 1.8, 0, 1.6, 3.6, hd * 2 + 1);
    box(w, pitWhite, s * (hw + 0.02), 3.5, 0, 0.18, 0.26, hd * 2 + 1);
    box(w, railsRed, s * hw, 2.6, 0, 0.09, 0.1, hd * 2);
    for (let z = -36; z <= 36; z += 14) {
      box(w, tnDark, s * (hw + 2.0), 8.2, z, 1.4, 16.4, 1.4);
      box(w, pitWhite, s * (hw + 0.8), 15.6, z, 3.2, 0.9, 1.8);
      box(w, tnCyan, s * (hw + 0.4), 15.1, z, 2.4, 0.18, 1.2);
      glow(w, 0x9ec5ff, s * hw, 14.5, z, 5.5, 3.5, 0.85);
    }
    const wallCards = s < 0 ? [
      [22, 5], // Real Linux takes 6 weeks / Omarchy took 2 minutes
      [-20, 12], // DHH / @DHH Creator of Omarchy
    ] : [
      [24, 7], // How dare Omarchy look good out of the box
      [-24, 10], // Sunday Builders Club
    ];
    for (const [bz, pid] of wallCards) {
      const f = group(w, s * (hw - 0.3), 8.2, bz);
      f.rotation.y = (-s * PI) / 2;
      box(f, tnDark, 0, 0, -0.24, 13.8, 5.0, 0.44);
      box(f, railsRed, 0, 2.55, 0.04, 13.8, 0.12, 0.12);
      box(f, tnBlue, 0, -2.55, 0.04, 13.8, 0.12, 0.12);
      communityPanel(f, pid, 0, 0, 0.08, 13.2, 4.5);
    }
  }
  box(w, tnDark, 0, 1.8, hd + 0.8, hw * 2 + 3, 3.6, 1.5);
  box(w, tnBlue, 0, 3.2, hd + 0.02, hw * 2, 0.09, 0.08);
  // Iconic Le Mans Start/Finish Bridge with 5 blazing race-start lights & colossal DHH @DHH Hero Gantry
  box(w, tnDark, 0, 12.6, -14, hw * 2 + 2, 1.2, 1.4);
  box(w, pitWhite, 0, 13.3, -14, hw * 2 + 2, 0.22, 1.45);
  box(w, tnBlue, 0, 11.95, -14, hw * 2, 0.1, 0.14);
  const dhhHero = group(w, 0, 13.0, -13.2);
  box(dhhHero, tnDark, 0, 0, -0.26, 17.6, 6.1, 0.5);
  box(dhhHero, railsRed, 0, 3.1, 0.05, 17.6, 0.15, 0.15);
  box(dhhHero, tnBlue, 0, -3.1, 0.05, 17.6, 0.15, 0.15);
  communityPanel(dhhHero, 12, 0, 0, 0.08, 17.0, 5.55);
  // 5 Le Mans race start lights suspended directly under the DHH gantry
  for (let k = -2; k <= 2; k++) {
    const pod = group(root, k * 2.4, 9.35, -13.2);
    box(pod, tnDark, 0, 0, 0, 1.2, 0.72, 0.4);
    const lamp = orb(pod, k === 2 ? tnGreen : railsRed, 0, 0, 0.24, 0.22);
    r.floaters.push((t) => {
      lamp.scale.setScalar(0.85 + 0.25 * Math.sin(t * 4.2 + k * 0.7));
    });
  }
  // Curved Dunlop/Omarchy Tire-Bridge Archway framing the walkable overpass bridge at z = 10 + @TIMSONNER banner
  const tireBridge = mesh(w, new T.TorusGeometry(hw + 0.8, 1.35, 8, 36, PI), tireBlack, 0, 2.2, 10);
  tireBridge.scale.set(1, 0.42, 1.3);
  const bridgeTrim = mesh(w, new T.TorusGeometry(hw - 0.2, 0.14, 6, 36, PI), railsRed, 0, 2.2, 10);
  bridgeTrim.scale.set(1, 0.42, 1.3);
  const timHero = group(w, 15.5, 12.2, 10.8);
  box(timHero, tnDark, 0, 0, -0.22, 13.6, 4.8, 0.38);
  box(timHero, tnCyan, 0, 2.44, 0.04, 13.6, 0.1, 0.1);
  communityPanel(timHero, 14, 0, 0, 0.08, 13.0, 4.35);
  const xChatHero = group(w, -15.5, 12.2, 10.8);
  box(xChatHero, tnDark, 0, 0, -0.22, 13.6, 4.8, 0.38);
  box(xChatHero, tnBlue, 0, 2.44, 0.04, 13.6, 0.1, 0.1);
  communityPanel(xChatHero, 23, 0, 0, 0.08, 13.0, 4.35);
  // Tiered illuminated Le Mans racing grandstands & 3D futuristic prototype race-cars along the flanks
  for (const s of [-1, 1]) {
    for (let tier = 0; tier < 4; tier++) {
      box(w, tnDark, s * (hw + 5.5 + tier * 2.2), 3.6 + tier * 2.1, 0, 2.2, 1.2, hd * 1.8);
      box(w, tier % 2 ? tnBlue : railsRed, s * (hw + 4.4 + tier * 2.2), 4.25 + tier * 2.1, 0, 0.12, 0.16, hd * 1.75);
    }
    const car = group(w, s * (hw + 3.4), 2.4, s > 0 ? 18 : -10);
    car.rotation.y = s > 0 ? -0.25 : 0.25;
    box(car, tnDark, 0, 0.55, 0, 2.5, 0.72, 6.2);
    box(car, railsRed, 0, 0.96, 0.2, 2.3, 0.28, 4.2);
    box(car, tnCyan, 0, 1.22, 0.3, 1.25, 0.48, 2.2);
    box(car, tnDark, 0, 1.48, -2.6, 2.75, 0.16, 0.65);
    box(car, railsRed, 0, 0.62, -3.05, 2.1, 0.18, 0.14);
    box(car, tnCyan, 0, 0.62, 3.05, 2.0, 0.16, 0.14);
    for (const wx of [-1.25, 1.25])
      for (const wz of [-1.9, 1.9]) cyl(car, tireBlack, wx, 0.44, wz, 0.46, 0.42, "x", 10);
  }
  // Walk-in Indoor East Pit-Lane Garage interior lights + glowing emerald PIT-STOP REPAIR BAY at [32, 4]
  for (const lz of [-6, 4, 14]) {
    box(w, tnGreen, 32, 4.45, lz, 8.0, 0.1, 0.32);
    glow(w, 0x9ece6a, 32, 4.1, lz, 6.0, 3.2, 0.55);
  }
  const pitSign = group(w, 23.0, 4.35, 4);
  pitSign.rotation.y = -PI / 2;
  stencil(pitSign, "PIT GARAGE", tnGreen, 0, 0, 0, 0.42);
  const dhhBaseZ = roofZ(r.index);
  const pit = group(root, 32, 0.04, 4);
  box(pit, tnGreen, 0, 0.03, -2.8, 4.8, 0.06, 0.22);
  box(pit, tnGreen, 0, 0.03, 2.8, 4.8, 0.06, 0.22);
  box(pit, tnGreen, -2.4, 0.03, 0, 0.22, 0.06, 5.8);
  stencil(pit, "PIT STOP", tnGreen, 0, 2.8, 0, 0.34);
  glow(pit, 0x9ece6a, 0, 0.85, 0, 6.2, 3.4, 0.95);
  r.pitBay = { o: pit, x: 32, z: 4 + dhhBaseZ, cd: 0 };
  // 2 Blazing Autonomous Le Mans Cyber Pace-Cars streaking nonstop along the 80m west & east speedway lanes!
  for (const [px, dirZ, speed] of [
    [-20, -1, 22],
    [19, 1, 24],
  ]) {
    const pace = group(root, px, 0.2, 0);
    pace.rotation.y = dirZ > 0 ? 0 : PI;
    shell(pace, tnDark, 0, 0.55, 0, 2.2, 0.62, 5.2, 0.14);
    box(pace, railsRed, 0, 0.92, 0.15, 1.95, 0.22, 3.6);
    box(pace, tnCyan, 0, 1.18, 0.25, 1.15, 0.36, 1.9);
    box(pace, tnGreen, 0, 1.44, 0, 0.95, 0.14, 0.28);
    box(pace, tnCyan, 0, 0.56, 2.62, 1.85, 0.18, 0.14);
    box(pace, railsRed, 0, 0.56, -2.62, 1.85, 0.18, 0.14);
    glow(pace, 0x7dcfff, 0, 0.65, 2.8, 3.2, 1.8, 1.0);
    r.movers.push({ kind: "pacecar", unit: pace, x: px, zLocal: dirZ > 0 ? -36 : 36, baseZ: dhhBaseZ, dirZ, speed, minZ: -38, maxZ: 38, z: dhhBaseZ, hitCD: 0 });
  }
  // 3 Glowing Chevron Le Mans Turbo Boost Strips down the center straight!
  for (const bz of [26, 0, -24]) {
    const strip = group(root, 0, 0.05, bz);
    for (let k = -1; k <= 1; k++) {
      box(strip, tnCyan, 0, 0.02, k * 1.1, 4.4, 0.05, 0.34);
    }
    glow(strip, 0x7dcfff, 0, 0.3, 0, 5.2, 1.8, 0.6);
    r.boostStrips.push({ x: 0, z: bz + dhhBaseZ, cd: 0 });
  }
  // Sculpted glowing Tokyo Night Omarchy Logo Monument behind the north finish straight
  const omaStatue = group(root, 0, 12.5, -(hd + 5));
  hoop(omaStatue, tnBlue, 0, 0, 0, 8.6, 0.24);
  hoop(omaStatue, railsRed, 0, 0, 0, 10.2, 0.16);
  glyph(omaStatue, tnCyan, 0, 0, 0, 5.8);
  r.floaters.push((t) => {
    omaStatue.rotation.y = Math.sin(t * 0.35) * 0.38;
  });
  // Towering Ruby-on-Rails crimson crystal obelisks ringing the circuit
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU,
      dist = Math.max(hw, hd) + 14 + (i % 3) * 10;
    const gx = Math.sin(a) * dist,
      gz = Math.cos(a) * dist;
    if (Math.abs(gx) < 18 && gz < -hd) continue;
    const gh = 14 + (i % 4) * 7;
    box(w, tnDark, gx, gh * 0.4, gz, 5.2, gh, 4.8);
    mesh(w, gemGeo, i % 2 ? railsRed : tnBlue, gx, gh * 0.85, gz, 1.8, 4.6, 1.8);
  }
  // Grounded & elevated Le Mans × Omarchy cover
  for (const [x, z, a, b, h, style = 0, y0 = 0] of d.cover) {
    const ch = h - y0,
      q = group(g, x, y0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      shell(q, tnDark, 0, ch * 0.5, 0, a, ch, b, 0.14);
      for (let k = -2; k <= 2; k++)
        box(q, k % 2 ? pitWhite : railsRed, k * (a * 0.19), ch * 0.25, 0, a * 0.18, 0.38, b + 0.08);
      box(q, tnBlue, 0, ch * 0.86, 0, a + 0.06, 0.08, b + 0.06);
    } else if (style === 1) {
      const count = Math.max(2, Math.round(a / 1.15));
      for (let k = 0; k < count; k++) {
        const tx = ((k + 0.5) / count - 0.5) * (a - 0.5);
        for (let tier = 0; tier < 3; tier++)
          cyl(q, tireBlack, tx, 0.24 + tier * 0.42, 0, 0.56, 0.36, "y", 10);
      }
      box(q, railsRed, 0, ch + 0.04, 0, a * 0.92, 0.09, b * 0.42);
    } else {
      shell(q, tnDark, 0, ch * 0.5, 0, a, ch, b, 0.18);
      box(q, tnBlue, 0, ch * 0.9, 0, a + 0.08, 0.12, b + 0.08);
      box(q, railsRed, 0, ch * 0.18, 0, a + 0.08, 0.12, b + 0.08);
      for (const s of [-1, 1]) glyph(q, tnCyan, 0, ch * 0.58, s * (b * 0.5 + 0.06), Math.min(a * 0.38, 1.05));
    }
  }
}

// World 12 (III-09): DevSec Citadel — deep-space imperial obsidian & brushed gold
// 3-tier concentric stepped temple pyramid featuring FOLLOW @DEVSEC_AI and satire billboards.
function citadel(r) {
  const { stone: g, wild: w, root, d, shine: m } = r;
  const hw = arenaHalfW(r.index),
    hd = arenaHalfD(r.index);
  const obsMat = standard(0x100b18, 0.72, 0.2),
    royalGold = standard(0xe6b042, 0.82, 0.22),
    crimson = flat(0xb9612d,.87),
    goldGlow = flat(0xffcf7c,1.21);
  // Gilded obsidian perimeter colonnade framing the 68m × 76m stepped imperial temple
  for (const s of [-1, 1]) {
    box(w, obsMat, s * (hw + 0.8), 1.8, 0, 1.5, 3.6, hd * 2 + 1);
    box(w, royalGold, s * (hw + 0.05), 3.65, 0, 0.32, 0.22, hd * 2 + 1);
    box(w, goldGlow, s * hw, 2.95, 0, 0.08, 0.08, hd * 2);
    for (let z = -30; z <= 30; z += 15) {
      box(w, obsMat, s * (hw + 1.6), 6.2, z, 2.2, 12.4, 2.4);
      box(w, royalGold, s * (hw + 0.45), 6.2, z, 0.24, 11.4, 0.45);
      box(w, z % 30 === 0 ? goldGlow : crimson, s * (hw + 0.3), 6.2, z, 0.09, 9.6, 0.12);
    }
    const wallCards = s < 0 ? [
      [14, 23], // Join Omarchy X Chat
      [-14, 3], // FOLLOW @DEVSEC_AI creator banner
    ] : [
      [14, 12], // DHH / @DHH Creator of Omarchy
      [-14, 21], // Follow @Compilethings Coolest Agentic Rabbit
    ];
    for (const [bz, pid] of wallCards) {
      const f = group(w, s * (hw - 0.3), 8.6, bz);
      f.rotation.y = (-s * PI) / 2;
      box(f, obsMat, 0, 0, -0.24, 13.8, 5.0, 0.45);
      box(f, royalGold, 0, 2.55, 0.04, 13.8, 0.12, 0.12);
      box(f, royalGold, 0, -2.55, 0.04, 13.8, 0.12, 0.12);
      communityPanel(f, pid, 0, 0, 0.08, 13.2, 4.5);
    }
  }
  box(w, obsMat, 0, 1.8, hd + 0.8, hw * 2 + 3, 3.6, 1.5);
  box(w, goldGlow, 0, 3.2, hd + 0.02, hw * 2, 0.09, 0.08);
  // Hero floating FOLLOW @DEVSEC_AI grand imperial banner arching high above the Tier 3 apex sanctum
  const hero = group(w, 0, 14.4, -14.5);
  box(hero, obsMat, 0, 0, -0.26, 17.2, 6.0, 0.5);
  box(hero, royalGold, 0, 3.06, 0.06, 17.2, 0.16, 0.16);
  box(hero, royalGold, 0, -3.06, 0.06, 17.2, 0.16, 0.16);
  communityPanel(hero, 3, 0, 0, 0.08, 16.5, 5.45);
  // Imperial floating golden-obsidian pyramids orbiting the citadel
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU,
      rad = Math.max(hw, hd) + 10 + (i % 3) * 7;
    const o = mesh(
      root,
      gemGeo,
      i % 3 === 0 ? goldGlow : i % 3 === 1 ? royalGold : obsMat,
      Math.sin(a) * rad,
      12,
      Math.cos(a) * rad,
      1.05,
      2.6 + (i % 3) * 1.1,
      1.05,
    );
    r.floaters.push((t) => {
      o.position.y = 12 + Math.sin(a + t * 0.42) * 3.0;
      o.rotation.set(0.2 * t + a, 0.5 * t, a);
    });
  }
  // Colossal imperial golden astrolabe rings framing the deep-space black hole
  for (let i = 0; i < 5; i++) {
    const o = hoop(
      root,
      i % 2 === 0 ? goldGlow : crimson,
      0,
      9.5,
      -(hd + 6),
      12.5 + i * 1.35,
      i === 2 ? 0.16 : 0.24,
    );
    r.floaters.push((t) => {
      o.rotation.y = Math.sin(t * 0.2 + i * 0.65) * 0.72;
      o.rotation.x = 0.24 * Math.cos(t * 0.45 + i);
    });
  }
  // 2 Orbiting Golden-Crimson Laser Obelisks circling the Tier 2 temple plaza (jump over beam or shoot crystal!)
  const ctBaseZ = roofZ(r.index);
  for (let idx = 0; idx < 2; idx++) {
    const ob = group(root, 0, 2.2, 0);
    mesh(ob, gemGeo, obsMat, 0, 1.15, 0, 0.52, 1.15, 0.52);
    const core = orb(ob, crimson, 0, 2.15, 0, 0.42);
    const beamArm = group(ob, 0, 0.95, 0);
    box(beamArm, goldGlow, 0, 0, 3.6, 0.14, 0.14, 7.2);
    box(beamArm, crimson, 0, 0, -3.6, 0.14, 0.14, 7.2);
    glow(ob, 0xff2e6b, 0, 2.1, 0, 3.4, 3.4, 0.95);
    const mover = { kind: "orbitbeam", unit: ob, arm: beamArm, cx: 0, cz: -4, baseZ: ctBaseZ, rad: 18.5, angle: idx * PI, spd: 0.46, y: 2.2, len: 7.2, yaw: 0, x: 18.5 * (idx ? -1 : 1), z: -4 + ctBaseZ, active: true, hitCD: 0 };
    r.movers.push(mover);
    r.targets.push({ kind: "prismbeam", unit: ob, core, mover, x: mover.x, y: 2.2, z: mover.z, hp: 40, active: true, radius: 1.05 });
  }
  // Grounded & multi-tier elevated gilded obsidian temple cover (Tier 1, Tier 2, Tier 3)
  for (const [x, z, a, b, h, style = 0, y0 = 0] of d.cover) {
    const ch = h - y0,
      q = group(g, x, y0, z);
    contact(q, 0, 0, a * 2.0, b * 2.0);
    if (style === 0) {
      shell(q, obsMat, 0, ch * 0.5, 0, a, ch, b, 0.14);
      for (const frac of [0.22, 0.78]) box(q, royalGold, 0, ch * frac, 0, a + 0.08, 0.16, b + 0.08);
      box(q, goldGlow, 0, ch * 0.5, 0, a + 0.05, 0.05, b + 0.05);
    } else if (style === 1) {
      shell(q, obsMat, 0, ch * 0.5, 0, a, ch, b, 0.18);
      box(q, royalGold, 0, ch + 0.18, 0, a * 0.78, 0.36, b * 0.78);
      for (const s of [-1, 1]) {
        box(q, goldGlow, s * (a * 0.5 + 0.04), ch * 0.52, 0, 0.07, ch * 0.84, 0.14);
        box(q, crimson, 0, ch * 0.52, s * (b * 0.5 + 0.04), 0.14, ch * 0.84, 0.07);
        glyph(q, goldGlow, 0, ch * 0.74, s * (b * 0.5 + 0.06), Math.min(a * 0.34, 0.98));
      }
    } else {
      shell(q, obsMat, 0, ch * 0.46, 0, a, ch * 0.9, b, 0.12);
      box(q, crimson, 0, ch * 0.52, 0, a + 0.06, 0.06, b + 0.06);
      box(q, royalGold, 0, ch * 0.92, 0, a * 0.92, 0.14, b * 0.92);
    }
  }
}

function buildPortal(r) {
  const { j, d, root, stone, shine: m, index } = r;
  const pz = -arenaHalfD(index) + 3;
  const k =
    d.kind === "citadel" || d.kind === "mainframe"
      ? 3
      : d.kind === "chronara" || d.kind === "cryo" || d.kind === "pelagic" || d.kind === "redteam"
        ? 2
        : d.kind === "omadeck" ||
            d.kind === "biodome" ||
            d.kind === "bioserver" ||
            d.kind === "sundayclub" ||
            d.kind === "dhh"
          ? 1
          : 0;
  const door = gates[index];
  glyph(door, m, 0, 2.5, 0, 2.1);
  if (k === 0) {
    // Octagonal industrial / canyon blast-gate
    for (const s of [-1, 1]) {
      box(stone, steel, s * 4.4, 2.8, pz - 0.2, 1.3, 5.6, 1.4);
      box(stone, m, s * 3.7, 2.8, pz + 0.55, 0.12, 5.2, 0.1);
    }
    box(stone, carbon, 0, 5.8, pz - 0.2, 10.2, 1.1, 1.5);
    box(stone, m, 0, 5.25, pz + 0.6, 8.6, 0.1, 0.1);
    stencil(stone, j >= 4 ? "NIX-GATE" : "PORTAL-01", m, 0, 5.82, pz + 0.6, 0.48);
  } else if (k === 1) {
    // Hexagonal bio-circuitry archway
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      box(
        stone,
        i % 2 ? carbon : steel,
        Math.sin(a) * 4.1,
        2.6 + Math.cos(a) * 4.1,
        pz - 0.2,
        4.4,
        0.48,
        0.8,
      ).rotation.z = -a;
      box(
        stone,
        m,
        Math.sin(a) * 3.85,
        2.6 + Math.cos(a) * 3.85,
        pz + 0.25,
        3.9,
        0.09,
        0.09,
      ).rotation.z = -a;
    }
  } else if (k === 2) {
    // Circular pressurized bulkhead / cryo-airlock
    for (let i = 0; i < 3; i++)
      hoop(stone, i === 1 ? m : steel, 0, 2.5, pz - 0.2, 3.6 + 0.34 * i, i === 1 ? 0.08 : 0.24);
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16;
      box(
        stone,
        i % 2 ? carbon : m,
        4.35 * Math.sin(a),
        2.5 + 4.35 * Math.cos(a),
        pz - 0.2,
        0.26,
        i % 2 ? 0.72 : 1.35,
        0.45,
      ).rotation.z = -a;
    }
  } else {
    // Diamond singularity / citadel portal
    const frame = group(stone, 0, 2.7, pz - 0.2);
    frame.rotation.z = PI / 4;
    for (const s of [-1, 1]) {
      box(frame, carbon, s * 3.5, 0, 0, 0.55, 7.4, 0.9);
      box(frame, carbon, 0, s * 3.5, 0, 7.4, 0.55, 0.9);
      box(frame, m, s * 3.15, 0, 0.48, 0.09, 6.6, 0.09);
      box(frame, m, 0, s * 3.15, 0.48, 6.6, 0.09, 0.09);
    }
  }
  r.iris = group(root, 0, 2.5, pz);
  for (let i = 0; i < 3; i++) hoop(r.iris, mint, 0, 0, i * 0.27, 3.35, 0.065);
  glow(r.iris, lime, 0, 0, 0, 10, 10, 1.7);
}

function buildInteractives(r) {
  const { d, j, root, shine: m, index } = r;
  const baseZ = roofZ(index);
  // Destructible / activatable shield pylons (shoot crystal from range OR press X)
  for (const [x, z, ny = 0] of d.nodes) {
    const base = group(root, x, ny, z),
      sigil = group(base, 0, 1.65, 0);
    contact(base, 0, 0, 3.4, 3.4);
    disc(base, m, 0, 0.06, 0, 1.45, 0.048);
    if (
      d.kind === "bioserver" ||
      d.kind === "biodome" ||
      d.kind === "omadeck" ||
      d.kind === "sundayclub" ||
      d.kind === "dhh"
    ) {
      cyl(base, carbon, 0, 0.32, 0, 0.52, 0.62, "y", 8);
      for (let k = 0; k < 8; k++) {
        const a = (k * TAU) / 8;
        mesh(sigil, gemGeo, m, Math.sin(a) * 0.48, 0, Math.cos(a) * 0.48, 0.2, 0.62, 0.2).rotation.z =
          0.5 * Math.sin(a);
      }
      orb(sigil, white, 0, 0.05, 0, 0.32);
    } else {
      cyl(base, carbon, 0, 0.45, 0, 0.55, 0.88, "y", 8);
      hoop(sigil, m, 0, 0, 0, 0.88, 0.06);
      mesh(sigil, gemGeo, j % 4 ? ruby : white, 0, 0, 0, 0.38, 0.72, 0.38);
      for (let k = 0; k < 12; k++) {
        const a = (k * TAU) / 12;
        box(sigil, m, 0.98 * Math.sin(a), 0.98 * Math.cos(a), 0, 0.07, 0.38, 0.07).rotation.z = -a;
      }
    }
    cyl(
      base,
      flat(d.color, 1.4, { transparent: true, opacity: 0.22, depthWrite: false }),
      0,
      7.5,
      0,
      0.09,
      14,
      "y",
      6,
    );
    glow(sigil, d.color, 0, 0, 0, 4.2, 4.2, 1.1);
    r.runes.push({ base, sigil, x, y: ny, z: z + baseZ, hp: 85, max: 85 });
  }
  // Shootable EMP power cores (detonate to damage + stasis nearby bots)
  const coreGlow = flat(0xff6b2b, 3.2),
    coreArc = flat(0x45f2ff, 3.0);
  for (const [x, z, cy = 0] of d.cores || []) {
    const unit = group(root, x, cy, z),
      ring = group(unit, 0, 1.05, 0);
    contact(unit, 0, 0, 2.2, 2.2);
    cyl(unit, carbon, 0, 0.16, 0, 0.66, 0.32, "y", 8);
    cyl(unit, steel, 0, 1.62, 0, 0.52, 0.22, "y", 8);
    cyl(unit, coreArc, 0, 0.92, 0, 0.36, 1.24, "y", 10);
    for (let k = 0; k < 4; k++) {
      const a = (k * TAU) / 4;
      box(unit, carbon, Math.cos(a) * 0.44, 0.92, Math.sin(a) * 0.44, 0.12, 1.32, 0.12);
    }
    hoop(ring, coreGlow, 0, 0, 0, 0.62, 0.045);
    disc(ring, coreArc, 0, 0, 0, 0.66, 0.032);
    glow(unit, 0x35e8ff, 0, 1.0, 0, 2.6, 2.6, 0.85);
    r.cores.push({ unit, ring, x, y: cy, z: z + baseZ, hp: 45, active: true });
  }
  // Boost vents / jump pads (launch player upward & forward over cover/hazards)
  const ventRing = flat(0x52fff0, 2.8);
  for (const [x, z, vy = 0] of d.vents || []) {
    const pad = group(root, x, vy, z);
    cyl(pad, carbon, 0, 0.08, 0, 1.65, 0.16, "y", 12);
    cyl(pad, steel, 0, 0.14, 0, 1.38, 0.06, "y", 12);
    disc(pad, ventRing, 0, 0.19, 0, 1.44, 0.055);
    const rings = [];
    for (let k = 0; k < 3; k++) rings.push(disc(pad, ventRing, 0, 0.22 + k * 0.28, 0, 1.15 - k * 0.16, 0.02));
    glow(pad, 0x42f5ff, 0, 0.45, 0, 3.2, 2.0, 0.85);
    r.vents.push({ pad, rings, x, y: vy, z: z + baseZ });
  }
  // Proximity blast mines (shoot to detonate bots, or jump/dash past them)
  const mineRed = flat(0xff2c44, 3.0);
  for (const [x, z, my = 0] of d.mines || []) {
    const unit = group(root, x, my, z);
    cyl(unit, carbon, 0, 0.09, 0, 0.72, 0.18, "y", 8);
    cyl(unit, steel, 0, 0.2, 0, 0.48, 0.08, "y", 8);
    const dome = orb(unit, mineRed, 0, 0.28, 0, 0.22);
    const ring = disc(unit, mineRed, 0, 0.06, 0, 1.35, 0.032);
    glow(unit, 0xff2842, 0, 0.35, 0, 2.2, 1.6, 0.75);
    r.mines.push({ unit, dome, ring, x, y: my, z: z + baseZ, active: true, armed: 0 });
  }
}

function realmDust({ root, j, d }) {
  const geo = new T.BufferGeometry(),
    data = [];
  for (let k = 0; k < 1200; k++) data.push(rand() * 88 - 44, rand() * 30, rand() * 88 - 44);
  geo.setAttribute("position", new T.Float32BufferAttribute(data, 3));
  const vy = [0.45, 0.62, 0.95, -0.32, 0.25, 0.48, -2.6, 0.72, 0.55, 0.42, 0.65, 0.52, 0.78][j] ?? 0.45;
  const vx = j === 4 ? 3.4 : j === 6 ? 0.9 : j === 7 ? 0.55 : j === 11 ? 2.4 : 0;
  const tint =
    j === 6
      ? 0xe0f6ff
      : j === 5
        ? 0xd9ff7a
        : j === 7
          ? 0xb8ffdf
          : j === 8
            ? 0xffd873
            : j === 9
              ? 0xffb36b
              : j === 10
                ? 0xff4c88
                : j === 11
                  ? 0x7dcfff
                  : d.color;
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { clock: tick, tint: u(C(tint)), speedY: u(vy), speedX: u(vx) },
    vertexShader: `uniform float clock,speedY,speedX;varying float light;
      void main(){vec3 p=position;
      p.y=mod(p.y+clock*speedY,30.);
      p.x=mod(p.x+44.+clock*speedX,88.)-44.+sin(p.y*.42+clock*.65+position.z);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp(62./-mv.z,1.,7.5);
      light=.34+.26*sin(position.x+position.y+clock);
    }`,
    fragmentShader: `uniform vec3 tint; varying float light;
      void main(){float r=length(gl_PointCoord-.5); gl_FragColor=vec4(tint*2.4,light*(1.-smoothstep(.12,.5,r)));}`,
  });
  root.add(new T.Points(geo, mat));
}

function makeRealm(r) {
  const { d, j, stone, wild } = r;
  heavens(r);
  realmFloor(r);
  if(!["undercity","dhh","redteam","omadeck"].includes(d.kind))realmDust(r);
  [
    undercity,
    bioserver,
    pelagic,
    mainframe,
    canyon,
    biodome,
    cryo,
    omadeck,
    chronara,
    sundayclub,
    redteam,
    dhh,
    citadel,
  ][j](r);
  buildArchitecture(r);
  buildPortal(r);
  buildInteractives(r);
  if (d.laptop) buildLaptop(r);
  dressLandscape(r);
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
  setEnvironment();
  if (!chapter()) return;
  const r = activeRealm();
  if (!r.ready) {
    // The same foliage, surface wear and distant silhouettes regardless of preview order.
    const savedSeed = decorSeed;
    decorSeed = 7343 + level * 239;
    try {
      makeRealm(r);
    } finally {
      decorSeed = savedSeed;
    }
  }
  r.runes.forEach((a) => {
    a.base.visible = true;
    a.hp = a.max;
  });
  r.cores.forEach((c) => {
    c.unit.visible = true;
    c.active = true;
    c.hp = 45;
  });
  r.mines.forEach((m) => {
    m.unit.visible = true;
    m.active = true;
    m.armed = 0;
  });
  r.rings.forEach((ring) => {
    ring.cd = 0;
  });
  r.cafes.forEach((cafe) => {
    cafe.cd = 0;
    cafe.o.visible = true;
  });
  r.turrets.forEach((t) => {
    t.active = false;
    t.o.visible = false;
    t.cd = 0;
  });
  r.lasers.forEach((l) => {
    l.active = true;
    l.hp = 40;
    l.unit.visible = true;
    l.hitCD = 0;
  });
  r.movers.forEach((mv) => {
    mv.active = true;
    mv.hitCD = 0;
    mv.cd = 0;
    if (mv.unit) mv.unit.visible = true;
  });
  r.targets.forEach((tg) => {
    tg.active = true;
    tg.hp = tg.kind === "jammer" || tg.kind === "prismbeam" ? 35 : 30;
    if (tg.unit) tg.unit.visible = true;
  });
  r.boostStrips.forEach((bs) => {
    bs.cd = 0;
  });
  if (r.pitBay) r.pitBay.cd = 0;
  if (r.lid) r.lid.rotation.x = -1.52;
  const sz = realmSpawnZ(level);
  P.pos.set(0, floorHeightAt(0, sz, 10), sz);
  P.vel.set(0, 0, 0);
  P.vy = P.yaw = 0;
  P.pitch = 0.025;
  P.safe = 1.5;
  for (const fx of [...rounds, ...effects]) fx.o.removeFromParent();
  rounds.length = effects.length = 0;
}

function animateRealm(t, dt) {
  const r = activeRealm();
  if (r.ground) r.ground.material.uniforms.simple.value = !lightRig.gloss || quality === "Fast";
  r.floaters.forEach((fn) => fn(t));
  r.runes.forEach(({ sigil }) => {
    sigil.rotation.y = t * 1.1;
    sigil.position.y = 1.65 + Math.sin(t * 2) * 0.16;
  });
  r.cores.forEach((c, k) => {
    if (!c.active) return;
    c.ring.rotation.y = t * 2.1 + k;
    c.ring.rotation.x = Math.sin(t * 1.7 + k) * 0.45;
  });
  r.vents.forEach((v, idx) => {
    v.rings.forEach((ring, k) => {
      const p = (t * 1.35 + k / 3 + idx * 0.23) % 1;
      ring.position.y = 0.2 + p * 0.88;
      ring.scale.setScalar(1.05 - p * 0.42);
    });
  });
  r.mines.forEach((m, idx) => {
    if (!m.active) return;
    const pulse = 0.72 + 0.32 * Math.sin(t * (m.armed > 0 ? 22 : 4.5) + idx);
    m.dome.scale.setScalar(pulse * 0.24);
    m.ring.scale.setScalar(0.92 + 0.1 * Math.sin(t * 4 + idx));
  });
  r.iris.visible = opened;
  if (r.lid) r.lid.rotation.x = damp(r.lid.rotation.x, laptopDistance() < 4 ? 0.23 : -1.52, 7, dt);
  animateAdversaries(t);
}
