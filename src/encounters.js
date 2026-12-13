// Corrupted Omarchy androids & Chapter III villains keep shaded 3D armor form
// with crisp glowing binary conduits and Fresnel rim edges so limbs & heads read cleanly.
function dataSkin(tint, seed, brightArmor = 0) {
  return new T.ShaderMaterial({
    uniforms: { tint: u(C(tint)), clock: tick, seed: u(seed), frost: u(0), bright: u(brightArmor) },
    vertexShader: `varying vec3 n, eye, wp;
    void main(){
      n=normalize(normalMatrix*normal);
      vec4 wPos=modelMatrix*vec4(position,1.);
      wp=wPos.xyz;
      vec4 mv=viewMatrix*wPos;
      eye=-mv.xyz;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader: `varying vec3 n,eye,wp;uniform vec3 tint;uniform float clock,seed,frost,bright;
    float hash(vec2 v){return fract(sin(dot(v,vec2(12.87,47.36)))*12479.53);}
    void main(){
      vec3 N=normalize(n), V=normalize(eye);
      vec3 L=normalize(vec3(-.45,.82,.42));
      float diff=max(dot(N,L),0.);
      float hemi=.5+.5*N.y;
      float spec=pow(max(dot(reflect(-L,N),V),0.),22.);
      float rim=pow(1.-abs(dot(N,V)),2.1);
      vec2 p=vec2((wp.x+wp.z)*13.,wp.y*11.);
      p.y+=clock*(1.8+hash(vec2(floor(p.x),seed))*3.2);
      vec2 v=abs(fract(p)-.5);
      float bit=hash(floor(p)+seed);
      float zero=abs(length(v*vec2(1.25,.95))-.31);
      float one=max(v.x,v.y-.28);
      float digit=1.-smoothstep(.055,.11,bit>.48?one:zero);
      vec3 c=mix(tint,vec3(.08,1.35,2.),frost);
      vec3 darkBase=mix(vec3(.028,.034,.062),vec3(.13,.15,.22),hemi);
      vec3 lightBase=mix(vec3(.24,.31,.36),vec3(.58,.66,.72),hemi);
      vec3 armor=mix(darkBase,lightBase,bright)*(0.4+0.88*diff)+vec3(.36,.42,.56)*spec*.58;
      float band=smoothstep(.45,.95,sin(wp.y*8.-clock*4.)*.5+.5);
      vec3 glowCol=c*(.12+1.75*rim+digit*(.3+.68*band)+frost*.65);
      gl_FragColor=vec4(armor+glowCol,1.);
    }`,
  });
}

function makeCrown(o, j, m) {
  const spine = o.getObjectByName("spine"),
    head = o.getObjectByName("head");
  const halo = group(spine, 0, 1.69, -0.32);
  const k = j % 4;
  if (j < 4) {
    // Chapter II boss crowns
    if (k === 0) {
      hoop(halo, m, 0, 0, 0, 0.78, 0.035);
      hoop(halo, white, 0, 0, 0, 0.88, 0.015);
      for (let i = 0; i < 24; i++) {
        const a = (i * TAU) / 24;
        mesh(
          halo,
          gemGeo,
          i % 2 ? m : ember,
          Math.sin(a) * 1.0,
          Math.cos(a) * 1.0,
          0,
          0.055,
          i % 2 ? 0.34 : 0.19,
          0.066,
        ).rotation.z = -a;
      }
    }
    for (const s of [-1, 1]) {
      if (k === 1) {
        for (let i = 0; i < 5; i++) {
          const a = V(s * (0.18 + 0.13 * i), 0.15 * i, 0);
          const tip = a.clone().add(V(0.14 * s, 0.2, 0.04));
          rod(halo, m, a, tip, 0.053);
          rod(halo, m, a, tip.clone().add(V(0.16 * s, -0.17, 0)), 0.026);
          orb(halo, ruby, tip.x, tip.y, 0, 0.074);
          mesh(halo, gemGeo, m, s * (0.41 + 0.16 * i), -0.24, 0.13, 0.12, 0.38, 0.18).rotation.z =
            -s * (0.45 + 0.23 * i);
        }
      } else if (k === 2) {
        for (let i = 0; i < 5; i++) {
          mesh(
            halo,
            gemGeo,
            i % 2 ? blue : m,
            s * (0.47 + 0.17 * i),
            0.29 - i * 0.14,
            0,
            0.095,
            0.85,
            0.15,
          ).rotation.z = -s * (0.46 + i * 0.37);
          const a = V(s * (0.31 + 0.11 * i), -0.32, 0.054),
            b = V(s * (0.7 + 0.16 * i), -0.67 - 0.09 * i, -0.2);
          rod(halo, m, a, b, 0.021);
          rod(halo, blue, b, b.clone().add(V(-0.1 * s, -0.32, 0.27)), 0.021);
        }
      } else if (k === 3) {
        for (let i = 0; i < 4; i++) {
          const q = group(halo, s * 0.54, -0.14, 0);
          q.rotation.z = -s * (0.61 + 0.5 * i);
          mesh(q, gemGeo, i % 2 ? m : ruby, 0, 0.73, 0, 0.1, 0.95, 0.18);
          mesh(q, gemGeo, white, 0.11, 0.78, 0, 0.018, 1, 0.02);
        }
        for (let i = -2; i < 3; i++)
          mesh(halo, gemGeo, m, i * 0.115, 0.38, 0.24, 0.07, 0.32 - 0.051 * Math.abs(i), 0.08);
      }
    }
  } else if (j === 4) {
    // Chapter III Boss 1: SIGNAL WARLORD — broad radio-dish mech pauldrons, twin broadcast masts & horned helm
    const copper = standard(0xd87c36, 0.72, 0.28);
    hoop(halo, m, 0, 0.05, -0.1, 0.85, 0.045);
    hoop(halo, copper, 0, 0.05, -0.1, 0.62, 0.03);
    for (const s of [-1, 1]) {
      // Twin shoulder broadcast antenna towers
      cyl(halo, copper, s * 0.58, 0.25, -0.05, 0.045, 1.45, "y", 6);
      orb(halo, ruby, s * 0.58, 0.98, -0.05, 0.085);
      // Armored angled desert mech pauldron shields on spine
      const pad = box(spine, copper, s * 0.58, 1.38, 0, 0.34, 0.38, 0.52);
      pad.rotation.z = -s * 0.35;
      box(spine, m, s * 0.64, 1.44, 0.2, 0.06, 0.28, 0.06);
      // Horned desert warlord helmet crest
      mesh(head, gemGeo, m, s * 0.24, 0.22, 0.08, 0.07, 0.26, 0.08).rotation.z = -s * 0.48;
    }
  } else if (j === 5) {
    // Chapter III Boss 2: DR. SPORE — luminous bio-dome shoulder tanks, ceramic lab chest & botanical crest
    const ceramic = standard(0xe0ecea, 0.24, 0.32),
      bioGlass = flat(0x4dffbe, 2.2, { transparent: true, opacity: 0.45, depthWrite: false });
    for (const s of [-1, 1]) {
      cyl(spine, ceramic, s * 0.52, 1.42, -0.14, 0.22, 0.56, "y", 10);
      orb(spine, bioGlass, s * 0.52, 1.68, -0.14, 0.24);
      orb(spine, m, s * 0.52, 1.62, -0.14, 0.12);
      for (let i = 0; i < 4; i++) {
        const a = V(s * (0.24 + i * 0.14), 0.1 + i * 0.18, -0.05);
        const tip = a.clone().add(V(s * 0.22, 0.28, 0.05));
        rod(halo, m, a, tip, 0.042);
        orb(halo, flat(0xdcff6b, 2.6), tip.x, tip.y, tip.z, 0.075);
      }
    }
    box(head, m, 0, 0.04, 0.24, 0.32, 0.14, 0.08);
  } else if (j === 6) {
    // Chapter III Boss 3: CRYO WARDEN — jagged glacier crystal pauldrons, spinning cryo turbine & ice crown
    const iceMat = standard(0x88e4ff, 0.3, 0.15),
      frost = flat(0xdbf6ff, 2.5);
    hoop(halo, frost, 0, 0.05, -0.08, 0.92, 0.04);
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      mesh(halo, gemGeo, i % 2 ? iceMat : m, Math.sin(a) * 0.95, Math.cos(a) * 0.95, -0.08, 0.12, 0.46, 0.14).rotation.z =
        -a;
    }
    for (const s of [-1, 1]) {
      mesh(spine, gemGeo, iceMat, s * 0.62, 1.48, 0, 0.28, 0.56, 0.32).rotation.z = -s * 0.42;
      mesh(head, gemGeo, frost, s * 0.16, 0.3, 0, 0.06, 0.28, 0.07).rotation.z = -s * 0.24;
    }
    mesh(head, gemGeo, frost, 0, 0.36, 0, 0.07, 0.32, 0.07);
  } else if (j === 7) {
    // Chapter III Boss 4: LAUNCHER PRIME — sleek pearl-white & neon-emerald winged Android commander
    const pearl = standard(0xeef5f8, 0.25, 0.28),
      emerald = flat(0x3ef29d, 2.7),
      amber = flat(0xffcb57, 2.5);
    hoop(halo, emerald, 0, 0.08, -0.08, 0.88, 0.04);
    hoop(halo, pearl, 0, 0.08, -0.08, 0.64, 0.03);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        box(halo, i % 2 ? emerald : pearl, s * (0.62 + i * 0.16), 0.32 - i * 0.22, -0.08, 0.36, 0.15, 0.06).rotation.z =
          -s * (0.25 + i * 0.22);
      }
      box(spine, pearl, s * 0.56, 1.4, 0, 0.28, 0.42, 0.42);
      box(spine, emerald, s * 0.62, 1.42, 0.18, 0.08, 0.26, 0.06);
      cyl(head, emerald, s * 0.16, 0.26, 0, 0.032, 0.28, "y", 6).rotation.z = -s * 0.35;
    }
    box(head, emerald, 0, 0.05, 0.24, 0.34, 0.12, 0.08);
    orb(halo, amber, 0, 0.52, -0.08, 0.1);
  } else if (j === 8) {
    // Chapter III Boss 5: QUANTUM ARBITER — brushed-gold & royal-sapphire sovereign with triple Bloch-sphere qubit rings
    const gold = standard(0xe8bd54, 0.86, 0.2),
      goldLit = flat(0xffd66e, 2.8),
      qCyan = flat(0x52e0ff, 2.6);
    hoop(halo, goldLit, 0, 0.14, -0.08, 0.94, 0.038);
    hoop(halo, m, 0, 0.14, -0.08, 0.74, 0.032).rotation.x = 0.78;
    hoop(halo, qCyan, 0, 0.14, -0.08, 0.74, 0.032).rotation.y = 0.78;
    for (const s of [-1, 1]) {
      mesh(spine, gemGeo, gold, s * 0.58, 1.44, 0, 0.24, 0.52, 0.26).rotation.z = -s * 0.4;
      orb(halo, goldLit, s * 0.94, 0.14, -0.08, 0.085);
      mesh(head, gemGeo, goldLit, s * 0.18, 0.3, 0.02, 0.055, 0.28, 0.06).rotation.z = -s * 0.25;
    }
    mesh(head, gemGeo, qCyan, 0, 0.36, 0.04, 0.07, 0.34, 0.07);
    orb(spine, goldLit, 0, 1.35, 0.28, 0.12);
  } else if (j === 9) {
    // Chapter III Boss 6: SHIP-IT SENTINEL (Sunday Builders Club) — retro CRT crown, cyan Omarchy halo & steaming coffee cores
    const crtBeige = standard(0xe4e0ee, 0.2, 0.38),
      coral = flat(0xff844b, 2.7),
      cyanLit = flat(0x52dcff, 2.8);
    hoop(halo, cyanLit, 0, 0.14, -0.08, 0.92, 0.045);
    hoop(halo, coral, 0, 0.14, -0.08, 0.72, 0.025);
    for (const s of [-1, 1]) {
      cyl(spine, crtBeige, s * 0.56, 1.44, -0.1, 0.18, 0.44, "y", 10);
      orb(spine, coral, s * 0.56, 1.72, -0.1, 0.12);
      box(halo, crtBeige, s * 0.78, 0.14, -0.08, 0.26, 0.22, 0.12);
    }
    box(head, crtBeige, 0, 0.14, 0.02, 0.52, 0.42, 0.38);
    box(head, cyanLit, 0, 0.14, 0.22, 0.36, 0.24, 0.04);
  } else if (j === 10) {
    // Chapter III Boss 7: ZERO-DAY CORSAIR (Red Team Fortress) — crimson crowned red-team mech with blade wings
    const crimson = flat(0xff3b73, 2.9),
      violet = flat(0xc04dff, 2.6);
    hoop(halo, crimson, 0, 0.2, -0.06, 0.78, 0.038);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const wq = group(halo, s * 0.46, 0.2 - i * 0.22, -0.08);
        wq.rotation.z = -s * (0.48 + i * 0.42);
        mesh(wq, gemGeo, i % 2 ? violet : crimson, 0, 0.78, 0, 0.11, 1.02, 0.16);
      }
      mesh(head, gemGeo, crimson, s * 0.22, 0.32, 0.04, 0.06, 0.34, 0.07).rotation.z = -s * 0.4;
    }
    mesh(head, gemGeo, violet, 0, 0.38, 0.04, 0.07, 0.32, 0.07);
    orb(spine, crimson, 0, 1.34, 0.28, 0.13);
  } else if (j === 11) {
    // Chapter III Boss 8: STATUS-QUO GATEKEEPER (DHH Omarchy Circuit) — spinning Le Mans turbo wheel & ruby aero wings
    const railsRed = flat(0xf7768e, 2.9),
      tnBlue = flat(0x7aa2f7, 2.8),
      tnCyan = flat(0x7dcfff, 2.7);
    hoop(halo, railsRed, 0, 0.1, -0.08, 0.96, 0.055);
    hoop(halo, tnBlue, 0, 0.1, -0.08, 0.66, 0.032);
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6;
      box(halo, tnCyan, Math.sin(a) * 0.48, 0.1 + Math.cos(a) * 0.48, -0.08, 0.06, 0.92, 0.06).rotation.z = -a;
    }
    for (const s of [-1, 1]) {
      box(spine, carbon, s * 0.62, 1.5, -0.14, 0.34, 0.12, 0.56).rotation.z = -s * 0.2;
      box(spine, railsRed, s * 0.72, 1.56, -0.14, 0.08, 0.28, 0.52);
      mesh(head, gemGeo, tnBlue, s * 0.18, 0.28, 0.04, 0.055, 0.28, 0.06).rotation.z = -s * 0.3;
    }
    box(head, railsRed, 0, 0.05, 0.24, 0.36, 0.11, 0.07);
  } else {
    // Chapter III Boss 9: OBSIDIAN ARCHITECT — 6 sweeping imperial obsidian & gold seraph blade wings + triple crown
    const gold = standard(0xebb544, 0.85, 0.2),
      goldLit = flat(0xffd666, 2.8);
    hoop(halo, goldLit, 0, 0.32, 0.05, 0.56, 0.03);
    hoop(halo, ruby, 0, 0.32, 0.05, 0.72, 0.018);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const wing = group(halo, s * 0.44, 0.18 - i * 0.26, -0.06);
        wing.rotation.z = -s * (0.45 + i * 0.46);
        mesh(wing, gemGeo, i % 2 ? gold : carbon, 0, 0.85, 0, 0.12, 1.15, 0.18);
        mesh(wing, gemGeo, i === 1 ? ruby : goldLit, s * 0.09, 0.9, 0.04, 0.032, 1.12, 0.035);
      }
      mesh(head, gemGeo, goldLit, s * 0.2, 0.28, 0.05, 0.06, 0.3, 0.07).rotation.z = -s * 0.34;
    }
    orb(spine, ruby, 0, 1.32, 0.28, 0.14);
  }
  bake(halo, false);
  return halo;
}

// Dress Chapter III minions with unique silhouette attachments per world!
function dressMinion(o, j, m) {
  const spine = o.getObjectByName("spine"),
    head = o.getObjectByName("head");
  if (j === 4) {
    // Signal Canyon Scavenger: amber desert visor goggles + shoulder antenna spike
    box(head, m, 0, 0.04, 0.23, 0.34, 0.09, 0.06);
    cyl(spine, standard(0xc87434, 0.65, 0.32), 0.34, 1.72, -0.14, 0.022, 0.76, "y", 6);
    orb(spine, m, 0.34, 2.1, -0.14, 0.05);
  } else if (j === 5) {
    // SMF Labs Hazmat Drone: white-ceramic backpack bio-vials + wide emerald dome mask
    const ceramic = standard(0xe0ecea, 0.25, 0.32);
    orb(head, m, 0, 0.04, 0.18, 0.18);
    for (const s of [-1, 1]) {
      cyl(spine, ceramic, s * 0.16, 1.28, -0.26, 0.09, 0.46, "y", 8);
      cyl(spine, m, s * 0.16, 1.28, -0.26, 0.06, 0.32, "y", 8);
    }
  } else if (j === 6) {
    // Own My Datacenter Frost-Guard Trooper: angular ice-crest helm & frosty shoulder shards
    const iceMat = standard(0x88e4ff, 0.3, 0.15);
    mesh(head, gemGeo, m, 0, 0.28, 0, 0.06, 0.22, 0.12);
    for (const s of [-1, 1]) mesh(spine, gemGeo, iceMat, s * 0.44, 1.44, 0, 0.15, 0.32, 0.16).rotation.z = -s * 0.45;
  } else if (j === 7) {
    // Oma Sky-Deck Widget Drone: rounded Android screen visor + twin emerald launcher antennas & floating tile fins
    const pearl = standard(0xeef5f8, 0.25, 0.3);
    box(head, m, 0, 0.05, 0.22, 0.34, 0.12, 0.07);
    for (const s of [-1, 1]) {
      cyl(head, m, s * 0.14, 0.24, 0, 0.024, 0.22, "y", 6).rotation.z = -s * 0.32;
      box(spine, pearl, s * 0.46, 1.44, -0.06, 0.18, 0.24, 0.12);
      box(spine, m, s * 0.46, 1.44, 0.02, 0.12, 0.14, 0.04);
    }
  } else if (j === 8) {
    // Chronara Quantum Vault Algo-Sentinel: sapphire-gold ledger crest + glowing quantum visor
    const goldLit = flat(0xffd66e, 2.6);
    box(head, goldLit, 0, 0.05, 0.22, 0.32, 0.08, 0.06);
    mesh(head, gemGeo, m, 0, 0.28, 0, 0.06, 0.24, 0.08);
    for (const s of [-1, 1])
      box(spine, goldLit, s * 0.44, 1.46, -0.08, 0.08, 0.38, 0.18).rotation.z = -s * 0.32;
  } else if (j === 9) {
    // Sunday Builders Club Maker Bot: retro beige CRT visor shell + cyan workshop antenna
    const crtBeige = standard(0xe4e0ee, 0.2, 0.38);
    box(head, crtBeige, 0, 0.06, 0.02, 0.38, 0.3, 0.32);
    box(head, m, 0, 0.06, 0.19, 0.26, 0.16, 0.04);
    cyl(spine, crtBeige, 0.28, 1.66, -0.14, 0.022, 0.56, "y", 6);
    orb(spine, m, 0.28, 1.96, -0.14, 0.055);
  } else if (j === 10) {
    // Red Team Fortress Exploit Raider: crimson visor + cyber-violet shoulder blades
    const violet = flat(0xc04dff, 2.6);
    box(head, m, 0, 0.05, 0.22, 0.34, 0.09, 0.06);
    for (const s of [-1, 1]) mesh(spine, gemGeo, violet, s * 0.44, 1.45, 0, 0.12, 0.34, 0.14).rotation.z = -s * 0.48;
  } else if (j === 11) {
    // DHH Omarchy Circuit Distro Snob: motorsport aero visor + Tokyo Night shoulder spoilers
    const tnBlue = flat(0x7aa2f7, 2.6);
    box(head, m, 0, 0.05, 0.23, 0.34, 0.1, 0.06);
    for (const s of [-1, 1]) box(spine, tnBlue, s * 0.46, 1.48, -0.08, 0.14, 0.12, 0.34).rotation.z = -s * 0.28;
  } else if (j === 12) {
    // DevSec Citadel Kernel Praetorian Knight: golden horned helm + angular gold blade pauldrons
    const goldLit = flat(0xffcf56, 2.6);
    for (const s of [-1, 1]) {
      mesh(head, gemGeo, goldLit, s * 0.18, 0.22, 0.04, 0.045, 0.2, 0.05).rotation.z = -s * 0.38;
      mesh(spine, gemGeo, goldLit, s * 0.46, 1.44, 0, 0.12, 0.34, 0.14).rotation.z = -s * 0.55;
    }
  }
}

// Build genuinely non-humanoid 3D enemy archetypes for Chapter III worlds
// so every world has distinct silhouettes and combat rhythms (not just bipedal robots).
function buildNonHumanoid(archetype, skin, m, isSiphon) {
  const o = new T.Group();
  const accent = isSiphon ? ruby : m;
  const spine = group(o, 0, 0, 0);
  spine.name = "spine";
  const head = group(spine, 0, 1.45, 0);
  head.name = "head";
  const arm = group(spine, 0, 1.32, 0);
  arm.name = "arm-1";
  addDischarge(arm);
  const off = group(spine, 0, 1.32, 0);
  off.name = "arm1";
  o.archetype = archetype;

  if (archetype === "drone") {
    // Airborne Multi-Rotor Hunter Drone: floating faceted orb + cyclops eye + spinning outer halo + thruster wings
    o.hoverY = 1.65;
    o.speedMul = 1.22;
    mesh(spine, new T.OctahedronGeometry(0.58, 1), skin, 0, 1.35, 0, 1.12, 0.86, 1.12);
    orb(head, accent, 0, -0.1, 0.56, 0.24);
    box(head, white, 0, -0.1, 0.72, 0.14, 0.14, 0.08);
    const rotor = (o.rotor = group(spine, 0, 1.35, 0));
    hoop(rotor, accent, 0, 0, 0, 0.96, 0.045).rotation.x = PI / 2;
    for (let k = 0; k < 4; k++) {
      const a = (k * TAU) / 4;
      box(rotor, skin, Math.cos(a) * 0.96, 0, Math.sin(a) * 0.96, 0.26, 0.08, 0.26);
    }
    for (const s of [-1, 1]) {
      const wing = box(spine, skin, s * 0.85, 1.25, -0.18, 0.55, 0.12, 0.42);
      wing.rotation.z = -s * 0.35;
      box(spine, accent, s * 0.95, 1.22, -0.35, 0.22, 0.08, 0.12);
    }
  } else if (archetype === "spider") {
    // 4-Legged Articulated Cyber-Spider Walker: wide low armored carapace + 4 scuttling legs + twin dorsal blasters
    o.hoverY = 0;
    o.speedMul = 1.16;
    o.spiderLegs = [];
    shell(spine, skin, 0, 0.88, 0, 1.24, 0.46, 1.36, 0.14);
    box(spine, accent, 0, 1.16, -0.12, 0.9, 0.12, 0.95);
    head.position.set(0, 1.18, 0.48);
    box(head, accent, 0, 0, 0.12, 0.62, 0.2, 0.24);
    for (const s of [-1, 1]) {
      orb(head, white, s * 0.18, 0.02, 0.24, 0.07);
      cyl(arm, skin, s * 0.36, 0.06, 0.45, 0.075, 0.82, "z", 6);
    }
    for (const [lx, lz, side] of [
      [-0.62, 0.46, -1],
      [0.62, 0.46, 1],
      [-0.62, -0.46, -1],
      [0.62, -0.46, 1],
    ]) {
      const leg = group(spine, lx, 0.82, lz);
      box(leg, skin, side * 0.42, 0.14, 0, 0.78, 0.14, 0.16).rotation.z = side * 0.35;
      box(leg, skin, side * 0.78, -0.34, 0, 0.16, 0.92, 0.16).rotation.z = -side * 0.22;
      box(leg, accent, side * 0.84, -0.74, 0, 0.18, 0.1, 0.18);
      o.spiderLegs.push({ g: leg, side, sign: lz > 0 ? 1 : -1 });
    }
  } else if (archetype === "monolith") {
    // Floating Geometric Quantum Monolith Sentinel: levitating double-pyramid core + 3 orbiting diamond shield plates
    o.hoverY = 1.15;
    o.speedMul = 0.95;
    mesh(spine, gemGeo, skin, 0, 1.45, 0, 0.56, 1.35, 0.56);
    mesh(spine, gemGeo, accent, 0, 1.45, 0, 0.32, 0.78, 0.32);
    head.position.set(0, 2.38, 0);
    orb(head, accent, 0, 0, 0, 0.22);
    const rotor = (o.rotor = group(spine, 0, 1.45, 0));
    hoop(rotor, accent, 0, 0, 0, 1.05, 0.04);
    for (let k = 0; k < 3; k++) {
      const a = (k * TAU) / 3;
      mesh(rotor, gemGeo, k % 2 ? accent : skin, Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95, 0.24, 0.72, 0.12);
    }
  } else if (archetype === "turretpod") {
    // Heavy Floating Shielded Gun-Pod: armored octagonal drum + front riot shield + dual whirling rotary barrels
    o.hoverY = 0.72;
    o.speedMul = 0.86;
    cyl(spine, skin, 0, 1.15, 0, 0.56, 1.05, "y", 8);
    box(spine, accent, 0, 1.15, 0.58, 0.88, 0.85, 0.1);
    head.position.set(0, 1.72, 0.14);
    box(head, accent, 0, 0, 0.18, 0.42, 0.16, 0.24);
    orb(head, white, 0, 0, 0.34, 0.08);
    const rotor = (o.rotor = group(spine, 0, 1.15, 0));
    for (const s of [-1, 1]) {
      cyl(arm, skin, s * 0.56, -0.05, 0.48, 0.11, 0.92, "z", 6);
      box(rotor, accent, s * 0.78, 0, 0, 0.12, 0.48, 0.26);
    }
    hoop(rotor, accent, 0, -0.52, 0, 0.68, 0.05).rotation.x = PI / 2;
  } else if (archetype === "swarmer") {
    // Bladed Cyber-Wasp / Saw-Disc Flanker: razor-sharp diamond hull + dual whirling neon saw-rings
    o.hoverY = 1.48;
    o.speedMul = 1.38;
    mesh(spine, gemGeo, skin, 0, 1.28, 0, 0.44, 0.38, 1.15);
    head.position.set(0, 1.34, 0.52);
    orb(head, accent, 0, 0, 0.12, 0.2);
    orb(head, white, 0, 0, 0.28, 0.08);
    const rotor = (o.rotor = group(spine, 0, 1.28, 0));
    hoop(rotor, accent, 0, 0, 0, 0.98, 0.045).rotation.x = PI / 2;
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6;
      mesh(rotor, gemGeo, k % 2 ? accent : skin, Math.cos(a) * 0.98, 0, Math.sin(a) * 0.98, 0.24, 0.08, 0.14);
    }
  } else {
    // Fast Hover-Skiff / Cyber-Hound Interceptor: sleek low V-wing turbo chassis darting across lanes
    o.hoverY = 0.48;
    o.speedMul = 1.44;
    shell(spine, skin, 0, 0.92, 0, 0.78, 0.36, 1.75, 0.12);
    head.position.set(0, 1.16, 0.44);
    box(head, accent, 0, 0, 0.12, 0.52, 0.18, 0.48);
    for (const s of [-1, 1]) {
      const fin = box(spine, skin, s * 0.68, 0.88, -0.22, 0.78, 0.11, 1.08);
      fin.rotation.y = s * 0.38;
      box(spine, accent, s * 0.72, 0.92, -0.78, 0.24, 0.14, 0.16);
      glow(spine, isSiphon ? 0xff284e : 0x52e0ff, s * 0.44, 0.88, -0.96, 1.1, 0.7, 0.8);
    }
  }
  return o;
}

// Build 9 completely bespoke, non-humanoid 3D Chapter III Boss models — zero recycled humanoid bosses!
function buildCustomBoss(kind, skin, m) {
  const o = new T.Group();
  const spine = group(o, 0, 0, 0);
  spine.name = "spine";
  const head = group(spine, 0, 1.55, 0);
  head.name = "head";
  const arm = group(spine, 0, 1.25, 0.35);
  arm.name = "arm-1";
  addDischarge(arm);
  const off = group(spine, 0, 1.25, -0.35);
  off.name = "arm1";
  o.archetype = "boss_" + kind;
  o.crown = group(spine, 0, 1.95, 0);
  const darkMetal = standard(0x181c28, 0.7, 0.28);
  const goldMat = standard(0xe8be54, 0.82, 0.2);

  if (kind === "canyon") {
    // SIGNAL WARLORD: Armored Radio Gunship Dreadnought with spinning parabolic dish & twin swept turbines
    o.hoverY = 1.45;
    o.speedMul = 1.18;
    const copper = standard(0xd87f39, 0.68, 0.28);
    shell(spine, skin, 0, 1.18, 0, 1.55, 0.66, 2.05, 0.18);
    box(head, m, 0, -0.28, 0.92, 0.96, 0.26, 0.36);
    orb(head, white, 0, -0.28, 1.12, 0.12);
    for (const s of [-1, 1]) {
      const wing = box(spine, copper, s * 1.28, 1.14, -0.1, 1.28, 0.14, 0.86);
      wing.rotation.z = -s * 0.22;
      cyl(spine, darkMetal, s * 1.45, 1.04, -0.18, 0.24, 1.2, "z", 10);
      orb(spine, m, s * 1.45, 1.04, -0.82, 0.2);
      cyl(arm, copper, s * 0.65, -0.22, 0.62, 0.11, 0.95, "z", 6);
    }
    const dish = (o.rotor = group(o.crown, 0, 0.05, -0.22));
    hoop(dish, copper, 0, 0, 0, 0.72, 0.08);
    hoop(dish, m, 0, 0, 0.08, 0.42, 0.05);
    cyl(dish, m, 0, 0, 0.34, 0.06, 0.62, "z", 6);
  } else if (kind === "biodome") {
    // DR. SPORE: Colossal 6-Legged Bioluminescent Arachnid Hive-Queen with glowing pulsing spore sac
    o.hoverY = 0;
    o.speedMul = 1.12;
    o.spiderLegs = [];
    const lime = flat(0xdcff6b, 2.4);
    shell(spine, skin, 0, 0.95, 0.22, 1.35, 0.56, 1.45, 0.18);
    // Colossal glowing translucent spore abdomen pulsing on the back
    o.pulseCore = orb(spine, m, 0, 1.38, -0.78, 0.76);
    mesh(spine, new T.IcosahedronGeometry(0.86, 1), flat(0x45f5b8, 1.5, { wireframe: true, transparent: true, opacity: 0.55 }), 0, 1.38, -0.78);
    head.position.set(0, 1.08, 0.96);
    box(head, lime, 0, 0.04, 0.14, 0.78, 0.26, 0.32);
    for (const s of [-1, 1]) {
      orb(head, white, s * 0.24, 0.08, 0.32, 0.09);
      mesh(head, gemGeo, m, s * 0.36, -0.14, 0.36, 0.14, 0.14, 0.44);
    }
    for (const [lx, lz, side] of [
      [-0.68, 0.56, -1], [0.68, 0.56, 1],
      [-0.78, 0.0, -1], [0.78, 0.0, 1],
      [-0.68, -0.58, -1], [0.68, -0.58, 1],
    ]) {
      const leg = group(spine, lx, 0.92, lz);
      box(leg, skin, side * 0.52, 0.22, 0, 0.98, 0.16, 0.18).rotation.z = side * 0.36;
      box(leg, skin, side * 0.98, -0.34, 0, 0.18, 1.12, 0.18).rotation.z = -side * 0.2;
      box(leg, lime, side * 1.06, -0.84, 0, 0.22, 0.12, 0.22);
      o.spiderLegs.push({ g: leg, side, sign: lz >= 0 ? 1 : -1 });
    }
  } else if (kind === "cryo") {
    // CRYO WARDEN: Armored Tracked Liquid-Nitrogen Siege Tank / Mech-Colossus with spinning cryo drums
    o.hoverY = 0;
    o.speedMul = 1.02;
    const frost = flat(0xdbf6ff, 2.5);
    // Heavy twin tank treads
    for (const s of [-1, 1]) {
      shell(spine, darkMetal, s * 0.82, 0.36, 0, 0.46, 0.62, 1.98, 0.14);
      box(spine, m, s * 0.82, 0.36, 0, 0.48, 0.08, 1.82);
    }
    // Armored turret hull + blazing liquid-nitrogen reactor chest
    shell(spine, skin, 0, 1.12, 0, 1.48, 0.92, 1.56, 0.18);
    orb(spine, frost, 0, 1.15, 0.8, 0.34);
    head.position.set(0, 1.72, 0.22);
    shell(head, darkMetal, 0, 0, 0, 0.92, 0.46, 0.92, 0.12);
    box(head, frost, 0, 0.04, 0.48, 0.64, 0.16, 0.08);
    // Spinning cryo-turbine barrels on both shoulders + twin heavy ice cannons
    o.rotor = group(spine, 0, 1.42, -0.35);
    for (const s of [-1, 1]) {
      cyl(o.rotor, m, s * 0.98, 0, 0, 0.28, 0.95, "y", 8);
      cyl(arm, darkMetal, s * 0.72, 0.12, 0.78, 0.16, 1.35, "z", 8);
      box(arm, frost, s * 0.72, 0.12, 1.46, 0.24, 0.24, 0.12);
    }
  } else if (kind === "omadeck") {
    // LAUNCHER PRIME: Floating Android-Widget Orbital Mothership Ring with 6 orbiting glowing app-cubes
    o.hoverY = 1.75;
    o.speedMul = 1.24;
    const pearl = standard(0xe8eff4, 0.25, 0.3);
    const widgetColors = [m, flat(0x52c8ff, 2.5), flat(0xffcb57, 2.5), flat(0xff6b9d, 2.5)];
    orb(spine, m, 0, 1.35, 0, 0.54);
    head.position.set(0, 1.35, 0.56);
    orb(head, white, 0, 0, 0.08, 0.22);
    const ringA = (o.rotor = group(spine, 0, 1.35, 0));
    hoop(ringA, pearl, 0, 0, 0, 1.32, 0.14).rotation.x = PI / 2;
    hoop(ringA, m, 0, 0, 0, 1.46, 0.05).rotation.x = PI / 2;
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6;
      const cube = group(ringA, Math.cos(a) * 1.36, 0.28 * (k % 2 ? 1 : -1), Math.sin(a) * 1.36);
      shell(cube, pearl, 0, 0, 0, 0.38, 0.38, 0.38, 0.06);
      box(cube, widgetColors[k % 4], 0, 0, 0.2, 0.24, 0.24, 0.05);
    }
    const ringB = (o.rotorB = group(o.crown, 0, -0.58, 0));
    hoop(ringB, m, 0, 0, 0, 1.02, 0.06);
  } else if (kind === "chronara") {
    // QUANTUM ARBITER: Multi-Ringed Golden Seraphim Bloch-Sphere Entity with 3 nested gyroscopes & floating wings
    o.hoverY = 1.65;
    o.speedMul = 1.1;
    const goldGlow = flat(0xffd66e, 2.8);
    mesh(spine, new T.IcosahedronGeometry(0.62, 0), skin, 0, 1.38, 0);
    mesh(spine, gemGeo, goldGlow, 0, 1.38, 0, 0.36, 0.85, 0.36);
    head.position.set(0, 1.38, 0.64);
    orb(head, goldGlow, 0, 0, 0.06, 0.24);
    const gA = (o.rotor = group(spine, 0, 1.38, 0));
    hoop(gA, goldGlow, 0, 0, 0, 1.24, 0.075);
    for (let k = 0; k < 6; k++) {
      const a = (k * TAU) / 6;
      mesh(gA, gemGeo, k % 2 ? goldGlow : goldMat, Math.cos(a) * 1.42, 0, Math.sin(a) * 1.42, 0.24, 0.72, 0.1);
    }
    const gB = (o.rotorB = group(o.crown, 0, -0.57, 0));
    hoop(gB, m, 0, 0, 0, 1.0, 0.065).rotation.x = PI / 2;
    hoop(gB, flat(0x52e0ff, 2.5), 0, 0, 0, 1.48, 0.045).rotation.y = PI / 2;
  } else if (kind === "sundayclub") {
    // SHIP-IT SENTINEL: Giant Floating Retro-CRT Mecha-Cube Titan with glowing Omarchy terminal face & floppy halo
    o.hoverY = 0.75;
    o.speedMul = 1.12;
    const crtBeige = standard(0xe4e0ee, 0.22, 0.36),
      coralGlow = flat(0xff844b, 2.6);
    // Giant beige CRT monitor body
    shell(spine, crtBeige, 0, 1.38, 0, 1.56, 1.24, 1.28, 0.14);
    box(spine, darkMetal, 0, 1.42, 0.65, 1.24, 0.88, 0.08);
    glyph(spine, m, 0, 1.42, 0.72, 0.56);
    head.position.set(0, 1.42, 0.72);
    // Mechanical keyboard hover-apron below
    shell(spine, crtBeige, 0, 0.45, 0.34, 1.65, 0.24, 0.76, 0.06);
    for (let k = -3; k <= 3; k++) box(spine, k % 2 ? m : coralGlow, k * 0.2, 0.58, 0.38, 0.14, 0.06, 0.48);
    // Dual espresso-thruster side pods + spinning floppy-disk halo
    for (const s of [-1, 1]) {
      cyl(spine, crtBeige, s * 1.04, 1.18, -0.1, 0.24, 0.72, "y", 10);
      orb(spine, coralGlow, s * 1.04, 0.72, -0.1, 0.22);
    }
    const halo = (o.rotor = group(o.crown, 0, 0.32, 0));
    hoop(halo, m, 0, 0, 0, 1.08, 0.05).rotation.x = PI / 2;
    for (let k = 0; k < 4; k++) {
      const a = (k * TAU) / 4;
      box(halo, k % 2 ? coralGlow : m, Math.cos(a) * 1.08, 0, Math.sin(a) * 1.08, 0.34, 0.34, 0.06);
    }
  } else if (kind === "redteam") {
    // ZERO-DAY CORSAIR: Razor-Sharp Crimson & Violet Stealth Pirate Kraken Gunship with sweeping thruster blades
    o.hoverY = 1.48;
    o.speedMul = 1.26;
    const violet = flat(0xc04dff, 2.7);
    // Swept stealth delta warship hull
    mesh(spine, gemGeo, darkMetal, 0, 1.22, 0.1, 1.65, 0.52, 2.1);
    box(spine, m, 0, 1.26, 0.35, 1.85, 0.08, 0.92);
    head.position.set(0, 1.48, 0.82);
    // Glowing horned cyber-pirate skull crest on the prow
    box(head, m, 0, 0, 0.12, 0.62, 0.36, 0.32);
    for (const s of [-1, 1]) {
      orb(head, white, s * 0.16, 0.04, 0.3, 0.085);
      mesh(head, gemGeo, violet, s * 0.44, 0.28, 0, 0.14, 0.48, 0.14).rotation.z = -s * 0.45;
      cyl(arm, m, s * 0.78, -0.14, 0.75, 0.09, 1.32, "z", 6);
    }
    const blades = (o.rotor = group(spine, 0, 1.15, -0.82));
    for (let k = 0; k < 4; k++) {
      const a = (k * TAU) / 4;
      const fin = mesh(blades, gemGeo, k % 2 ? m : violet, Math.cos(a) * 0.72, Math.sin(a) * 0.72, -0.35, 0.16, 0.92, 0.36);
      fin.rotation.z = a;
    }
  } else if (kind === "dhh") {
    // STATUS-QUO GATEKEEPER: Full-Scale Floating Tokyo Night × Ruby Armored Le Mans Boss Hypercar!
    o.hoverY = 0.48;
    o.speedMul = 1.45;
    const tnBlue = flat(0x7aa2f7, 2.7),
      tnCyan = flat(0x7dcfff, 2.9);
    // Wide aerodynamic Le Mans chassis + cockpit canopy + massive rear racing wing
    shell(spine, darkMetal, 0, 0.72, 0, 1.56, 0.54, 2.85, 0.16);
    box(spine, m, 0, 1.02, 0.12, 1.38, 0.22, 1.95);
    head.position.set(0, 1.24, 0.35);
    box(head, tnCyan, 0, 0, 0, 0.86, 0.38, 1.12);
    // Massive dual-pylon rear aero spoiler
    box(spine, darkMetal, 0, 1.56, -1.24, 1.92, 0.12, 0.52);
    box(spine, m, 0, 1.64, -1.24, 1.96, 0.06, 0.14);
    for (const s of [-1, 1]) {
      box(spine, darkMetal, s * 0.65, 1.24, -1.24, 0.1, 0.66, 0.36);
      // Blazing anti-grav hover-wheels + ruby turbo afterburners
      for (const wz of [-0.92, 0.92]) {
        hoop(spine, tnBlue, s * 0.88, 0.44, wz, 0.32, 0.08).rotation.x = PI / 2;
      }
      orb(spine, m, s * 0.44, 0.68, -1.52, 0.22);
      glow(spine, 0xf7768e, s * 0.44, 0.68, -1.65, 1.4, 0.9, 1.0);
    }
    const turret = (o.rotor = group(o.crown, 0, -0.35, -0.15));
    cyl(turret, tnBlue, 0, 0, 0, 0.32, 0.28, "y", 8);
    box(turret, tnCyan, 0, 0.16, 0, 0.68, 0.08, 0.16);
  } else {
    // OBSIDIAN ARCHITECT (DevSec Citadel): Colossal Event-Horizon Black-Hole Singularity Leviathan!
    o.hoverY = 1.85;
    o.speedMul = 1.15;
    const crimson = flat(0xff2e6b, 3.0),
      voidBlack = standard(0x05030a, 0.1, 0.95);
    // Pitch-black singularity orb core + blazing golden accretion halo
    orb(spine, voidBlack, 0, 1.42, 0, 0.66);
    hoop(spine, m, 0, 1.42, 0, 0.88, 0.075);
    head.position.set(0, 1.42, 0.68);
    orb(head, crimson, 0, 0, 0.08, 0.24);
    const ringA = (o.rotor = group(spine, 0, 1.42, 0));
    hoop(ringA, m, 0, 0, 0, 1.52, 0.095).rotation.x = PI / 2;
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8;
      mesh(ringA, gemGeo, k % 2 ? m : darkMetal, Math.cos(a) * 1.62, 0, Math.sin(a) * 1.62, 0.22, 0.82, 0.14);
    }
    const ringB = (o.rotorB = group(o.crown, 0, -0.53, 0));
    hoop(ringB, crimson, 0, 0, 0, 1.24, 0.07);
    hoop(ringB, goldMat, 0, 0, 0, 1.78, 0.06).rotation.y = PI / 2;
  }

  const glass = flat(region().color, 2, {
    transparent: true,
    opacity: 0.22,
    wireframe: true,
    depthWrite: false,
  });
  o.aegis = mesh(o, new T.IcosahedronGeometry(1, 1), glass, 0, 1.28, 0, 1.48, 1.48, 1.48);
  return o;
}

const ghosts = {},
  sovereigns = [];
// One entry per patrol slot, in the same order as the map's patrol array.
// The first entry describes the first ordinary unit. Bosses are independent.
const worldEnemyTypes = {
  canyon: ["humanoid", "drone", "humanoid", "humanoid"],
  biodome: ["spider", "humanoid", "humanoid", "spider", "humanoid"],
  cryo: ["humanoid", "spider", "humanoid", "turretpod", "humanoid", "humanoid"],
  omadeck: ["humanoid", "drone", "humanoid", "skiff", "swarmer"],
  chronara: ["humanoid", "monolith", "humanoid", "drone", "humanoid", "monolith"],
  sundayclub: ["humanoid", "humanoid", "humanoid", "drone", "humanoid"],
  redteam: ["humanoid", "skiff", "humanoid", "turretpod", "humanoid", "humanoid"],
  dhh: ["humanoid", "skiff", "humanoid", "drone", "skiff", "humanoid"],
  citadel: ["humanoid", "monolith", "humanoid", "spider", "humanoid", "humanoid", "swarmer"],
};

function fitPatrol(o, j, skin, isSiphon) {
  const a = { spine: o.getObjectByName("spine"), head: o.getObjectByName("head") };
  const dusk = j === 0,
    garden = j === 5,
    club = j === 9;
  const black = rubber,
    steel2 = steel,
    wood = paint,
    darkWood = carbon,
    beam = white,
    warm = ember,
    cold = ice;
  const tint = standard(lightRig.plate, 0.28, 0.47);
  const override = isSiphon
    ? ruby
    : flat(
        [
          0x60ffff, 0xc8f855, 0xffbc59, 0xff3658, 0xffbf6a, 0xffe0a6, 0xff8128, 0x78edff, 0xffdc7c,
          0xff8635, 0xff3229, 0xf0f4ff, 0xffd549,
        ][j],
        2.1,
      );
  o.traverse((part) => {
    if (!part.isMesh) return;
    if (part.material.isMeshStandardMaterial && (isSiphon || j === 1 || j === 3 || part.material === slate))
      part.material = skin;
    else if (part.material === armor || part.material === ceramic) part.material = tint;
    else if (part.material === hot || part.material === ruby) part.material = override;
  });
  if (j >= 4) dressMinion(o, j, override);
  const headGear = group(a.head);
  const f = group(a.spine);
  for (const s of [-1, 1]) {
    const shoulder = group(f, s * (club ? 0.385 : 0.37), 1.4, 0);
    shoulder.rotation.z = -0.35 * s;
    shell(shoulder, tint, 0, 0, 0, 0.245, 0.25, 0.34, 0.042);
    box(shoulder, black, 0, -0.068, 0.165, 0.215, 0.039, 0.025);
    box(shoulder, override, 0, -0.068, 0.185, 0.092, 0.012, 0.01);
    for (let k = 0; k < 3; k++) box(shoulder, black, s * 0.12, 0.055 * k - 0.11, 0, 0.017, 0.021, 0.19);
  }
  if (dusk) {
    const panel = group(f, 0, 1.29, 0.187);
    shell(panel, black, 0, 0, 0.011, 0.59, 0.355, 0.078, 0.042);
    for (let s of [-1, 1]) {
      box(panel, warm, s * 0.144, 0, 0.054, 0.292, 0.083, 0.018).rotation.z = s * 0.32;
      cyl(panel, steel2, s * 0.276, 0.32, -0.35, 0.028, s === 1 ? 0.81 : 1.1);
      orb(panel, warm, s * 0.276, s === 1 ? 0.72 : 0.866, -0.35, 0.035);
      box(headGear, black, 0.226 * s, 0.098, 0.036, 0.098, 0.162, 0.248);
      box(headGear, cold, 0.226 * s, 0.133, 0.17, 0.075, 0.054, 0.042);
    }
    shell(headGear, tint, 0, 0.164, 0.064, 0.485, 0.107, 0.42, 0.042);
  }
  if (club) {
    const apron = standard(0x7e1918, 0.02, 0.94);
    shell(f, apron, 0, 1.124, 0.167, 0.445, 0.547, 0.094, 0.037);
    for (let s of [-1, 1]) {
      box(f, apron, s * 0.169, 1.43, 0.198, 0.079, 0.268, 0.037).rotation.z = -s * 0.14;
      orb(f, tint, s * 0.16, 1.327, 0.231, 0.026);
    }

    box(f, darkWood, 0, 0.984, 0.246, 0.53, 0.126, 0.068);
    for (let j = -1; j < 2; j++) shell(f, wood, j * 0.165, 0.94, 0.282, 0.133, 0.164, 0.089);
    glyph(f, beam, 0, 1.234, 0.222, 0.178);
    const screen = group(headGear, 0, 0.05, 0.208);
    shell(screen, standard(0xe8e9d1, 0.18, 0.49), 0, 0, -0.17, 0.69, 0.426, 0.434, 0.042);
    shell(screen, black, 0, 0, 0.066, 0.565, 0.319, 0.082, 0.053);
    box(screen, flat(0x143536), 0, 0, 0.111, 0.5, 0.268, 0.02);
    for (const s of [-1, 1]) box(screen, ice, s * 0.095, 0.026, 0.134, 0.038, 0.092, 0.015);
    box(screen, ice, 0, -0.05, 0.134, 0.084, 0.018, 0.01);
  }
  if (garden) {
    for (const s of [-1, 1]) {
      cyl(f, black, s * 0.31, 1.28, -0.27, 0.132, 1.02);
      cyl(f, tint, s * 0.31, 1.32, -0.27, 0.143, 0.88);
      for (let h of [1.54, 1.02]) cyl(f, black, s * 0.31, h, -0.27, 0.156, 0.091);
    }
    const hood = group(headGear, 0, 0.037, 0.23);
    mesh(hood, roundGeo, black, 0, 0, 0, 0.202, 0.18, 0.14);
    for (let s of [-1, 1]) {
      cyl(hood, black, 0.143 * s, -0.087, 0.077, 0.06, 0.102, "z", 16);
      cyl(hood, steel2, 0.143 * s, -0.087, 0.135, 0.046, 0.026, "z", 16);
      box(hood, beam, 0.076 * s, 0.014, 0.133, 0.105, 0.021, 0.022);
    }
  }

  if (j === 1) {
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++)
        mesh(
          f,
          gemGeo,
          k === 1 ? override : slate,
          s * (0.42 + k * 0.08),
          1.53 + k * 0.15,
          -0.18,
          0.084,
          0.37,
          0.09,
        ).rotation.z = -s * 0.52;
  } else if (j === 2) {
    hoop(headGear, tint, 0, 0.01, 0.12, 0.318, 0.052);
    for (const s of [-1, 1]) {
      cyl(f, tint, s * 0.21, 1.22, -0.26, 0.139, 0.96);
      cyl(f, black, s * 0.21, 1.22, -0.26, 0.15, 0.32);
      box(headGear, cold, s * 0.29, 0.06, 0.18, 0.067, 0.078, 0.127);
    }
  } else if (j === 3) {
    for (const s of [-1, 1])
      for (let k = 0; k < 5; k++)
        box(f, k === 3 ? ruby : ivory, s * (0.45 + k * 0.039), 1.6 - k * 0.13, -0.12, 0.2, 0.067, 0.32);
  }
  bake(f);
  bake(headGear);
}
function realmAgent(i) {
  const j = relativeZone(level),
    list = i ? ghosts : sovereigns,
    k = i ? j * maxAgents + i : j;
  if (!list[k]) {
    const isSiphon = i > 0 && i % 3 === 0;
    const patrolTint = [
      0x47dfff, 0xadf55a, 0xffb551, 0xff3735, 0xff8c36, 0x4cffba, 0x6ce3ff, 0x3ef29d, 0x7c96ff, 0x52dcff,
      0xff3b73, 0x7aa2f7, 0xffcf56,
    ][j];
    const tint = i ? (isSiphon ? 0xff284e : patrolTint) : region().color;
    const bright = j === 5 || j === 7 ? 0.85 : j === 6 || j === 9 ? 0.55 : j === 8 || j === 11 ? 0.35 : 0;
    const skin = dataSkin(tint, 31 + i + j * 7, bright);
    const kind = region().kind;
    let o;
    if (!i && j >= 4) {
      // Every Chapter III Boss gets its own bespoke 3D non-humanoid creature/war-machine!
      o = buildCustomBoss(kind, skin, activeRealm().shine);
      scene.add(o);
    } else {
      const poolTypes = i && j >= 4 ? worldEnemyTypes[kind] : null;
      const archetype = poolTypes ? poolTypes[i - 1] : "humanoid";
      if (archetype !== "humanoid") {
        o = buildNonHumanoid(archetype, skin, activeRealm().shine, isSiphon);
        scene.add(o);
      } else {
        o = agentBlueprints[i ? 0 : 1].clone();
        o.archetype = "humanoid";
        scene.add(o);
        if (i) fitPatrol(o, j, skin, isSiphon);
        else
          o.traverse((part) => {
            if (part.isMesh && part.material.isMeshStandardMaterial) part.material = skin;
          });
        const rune = group(o.getObjectByName("spine"), 0, 1.38, 0.23);
        glyph(rune, i ? (isSiphon ? ruby : activeRealm().shine) : white, 0, 0, 0, 0.22);
        bake(rune, false);
        if (!i) {
          o.crown = makeCrown(o, j, activeRealm().shine);
          const glass = flat(region().color, 2, {
            transparent: true,
            opacity: 0.2,
            wireframe: true,
            depthWrite: false,
          });
          o.aegis = mesh(o, new T.IcosahedronGeometry(1, 1), glass, 0, 1.04, 0, 1.05, 1.36, 1.05);
        } else if (isSiphon) {
          for (const s of [-1, 1])
            mesh(rune, gemGeo, ruby, s * 0.42, 0.14, -0.23, 0.12, 0.41, 0.15).rotation.z = -0.52 * s;
        }
      }
    }
    registerEcho(o);
    o.skin = skin;
    list[k] = o;
    pool[i].push(o);
  }
  return list[k];
}

function animateAdversaries(t) {
  const cz = chapterLocalZone(level),
    rz = relativeZone(level);
  for (const a of agents) {
    a.o.skin.uniforms.frost.value = a.frozen > 0 ? 1 : 0;
    if (a.o.rotor) {
      const spin =
        a.o.archetype === "swarmer"
          ? 7.2
          : a.o.archetype === "monolith" || a.boss
            ? 1.8
            : 3.4;
      a.o.rotor.rotation.y = t * spin + a.phase;
      if (a.o.archetype === "monolith" || a.o.archetype === "boss_chronara" || a.o.archetype === "boss_citadel")
        a.o.rotor.rotation.z = Math.sin(t * 1.1 + a.phase) * 0.35;
    }
    if (a.o.rotorB) {
      a.o.rotorB.rotation.x = t * 1.35 + a.phase;
      a.o.rotorB.rotation.z = -t * 0.95;
    }
    if (a.o.pulseCore) {
      a.o.pulseCore.scale.setScalar(1 + 0.12 * Math.sin(t * 4.2 + a.phase));
    }
    if (a.o.spiderLegs) {
      const spd = a.gait?.velocity?.length?.() ?? 0;
      const swing = Math.min(1, spd * 0.55 + (a.boss ? 0.35 : 0));
      for (const l of a.o.spiderLegs) {
        l.g.rotation.y = Math.sin(t * 11 + a.phase) * 0.35 * l.sign * l.side * swing;
        l.g.rotation.z = Math.max(0, Math.cos(t * 11 + a.phase) * l.sign) * 0.22 * l.side * swing;
      }
    }
    if (a.boss) {
      a.o.aegis.visible = shielded();
      a.o.aegis.rotation.y = t * 0.7;
      if (a.archetype === "humanoid") {
        a.o.crown.rotation.z = cz === 0 ? t * 0.48 : Math.sin(t * 2) * 0.068;
      } else {
        a.o.crown.rotation.y = t * 0.65;
      }
    }
  }
}

let dashCD,
  dashTime,
  ventCD,
  ventBoost,
  stasisCD,
  bombCD,
  orbAge,
  bombAge,
  fieldTime,
  shockTimer,
  shockSerial,
  hazard,
  projectile,
  bombProj,
  field,
  worldBoost = 0,
  worldSlowMo = 0,
  worldSpeedMul = 1,
  worldFireMul = 1,
  worldGrav = 14,
  worldJump = 4.55,
  worldGrip = 15,
  warpCD = 0,
  bioHealAcc = 0,
  mutatorLabel = "";
const dashVec = V(),
  stasisDir = V(),
  bombDir = V(),
  empBlasts = [],
  tethers = [];
const dangerGlass = flat(0xff303d, 1.86, {
  depthWrite: false,
  transparent: true,
  opacity: 0.26,
  side: T.DoubleSide,
});
const stasisGlass = flat(0x23eaff, 1.7, {
  depthWrite: false,
  transparent: true,
  opacity: 0.13,
  side: T.DoubleSide,
});
const blastGlass = flat(0xff6b22, 2.2, {
  depthWrite: false,
  transparent: true,
  opacity: 0.24,
  side: T.DoubleSide,
});

function resetEncounter() {
  resetDesktop();
  resetPrisms();
  if (hazard) disposeHazard();
  for (const b of empBlasts) b.o.removeFromParent();
  empBlasts.length = 0;
  for (const beam of tethers) beam.visible = false;
  if (!projectile) {
    projectile = group(scene);
    orb(projectile, ice, 0, 0, 0, 0.155);
    glow(projectile, cyan, 0, 0, 0, 1.45);
    bombProj = group(scene);
    orb(bombProj, hot, 0, 0, 0, 0.17);
    disc(bombProj, ember, 0, 0, 0, 0.26, 0.025);
    glow(bombProj, orange, 0, 0, 0, 1.75);
    field = group(scene);
    orb(field, stasisGlass, 0, 0, 0, 1);
    for (const k of [0, 0.35, 0.65]) disc(field, ice, 0, k, 0, Math.sqrt(1 - k * k), 0.005);
    for (let i = 0; i < 3; i++) {
      const beam = mesh(scene, new T.CylinderGeometry(0.032, 0.032, 1, 6), ruby);
      beam.castShadow = false;
      beam.visible = false;
      tethers.push(beam);
    }
  }
  projectile.visible = bombProj.visible = field.visible = false;
  dashCD = dashTime = ventCD = ventBoost = stasisCD = bombCD = orbAge = bombAge = fieldTime = shockSerial = 0;
  worldBoost = worldSlowMo = warpCD = bioHealAcc = 0;
  worldSpeedMul = worldFireMul = 1;
  worldGrav = 14;
  worldJump = 4.55;
  worldGrip = 15;
  mutatorLabel = "";
  shockTimer = 4.8;
}

const shielded = () => activeRealm().runes.some((a) => a.base.visible);
const walkableNode = () => {
  const k = region()?.kind;
  return k === "bioserver" || k === "biodome" || k === "omadeck" || k === "sundayclub" || k === "dhh";
};
const nodeName = () =>
  [
    "RELAY PYLON",
    "SPORE CORE",
    "",
    "KERNEL MIRROR",
    "NIX RELAY",
    "LAB POD",
    "",
    "WIDGET NODE",
    "QUANTUM RELAY",
    "BUILD NODE",
    "FIREWALL RELAY",
    "APEX CHECKPOINT",
    "SOVEREIGN SEAL",
  ][relativeZone(level)] || "NODE";
const nodeTip = () =>
  walkableNode()
    ? "SHOOT OR TOUCH " + nodeName() + "S"
    : "SHOOT OR [X] " + nodeName();
const rangeTo = (x, z) => Math.hypot(P.pos.x - x, P.pos.z - z);

function realmGoal() {
  if (bombTime > 0)
    return {
      x: region().laptop[0],
      y: region().laptop[2] || 0,
      z: roofZ(level) + region().laptop[1],
      label:
        region().laptopMode === "door" || region().laptopMode === "airlock" || region().laptopMode === "dock"
          ? "TERMINAL"
          : "LAPTOP",
    };
  let best,
    dist = Infinity;
  for (const a of activeRealm().runes) {
    const d = rangeTo(a.x, a.z);
    if (a.base.visible && d < dist) {
      best = a;
      dist = d;
    }
  }
  if (best) return { x: best.x, y: best.y || 0, z: best.z, label: dist < 2.8 ? nodeTip() : nodeName() };
  return null;
}

function breakRune(a) {
  if (!a.base.visible) return;
  a.base.visible = false;
  a.hp = 0;
  sound(375, 0.46, "sine", 1340, 0.2);
  noise(0.24, 0.16, 1800);
  sparks(V(a.x, (a.y || 0) + 1.65, a.z), 30, ice, 1.35);
  score += 175;
  P.hp = Math.min(100, P.hp + 12);
  const k = region().kind;
  if (k === "canyon") {
    worldBoost = Math.max(worldBoost, 6);
    announce("NIX FM OVERCLOCK   /   RAPID FIRE 6s", 1.7);
    return;
  }
  if (k === "sundayclub") {
    const t = activeRealm().turrets.find((u) => Math.hypot(u.x - a.x, u.z - a.z) < 0.5);
    if (t) {
      t.active = true;
      t.o.visible = true;
      announce("OMARCHY CRT TURRET COMPILED   /   ASSISTING", 1.7);
      return;
    }
  }
  if (k === "redteam") {
    for (const bot of agents) {
      if (bot.hp <= 0) continue;
      bot.frozen = Math.max(bot.frozen, 2.2);
      if (!bot.boss || !shielded()) bot.hp = Math.max(1, Math.round(bot.hp * 0.82));
      sparks(bot.p.clone().add(V(0, 1.3, 0)), 14, ruby, 1.2);
    }
    announce("RED TEAM COUNTER-HACK   /   HOSTILES BREACHED", 1.75);
    return;
  }
  announce(shielded() ? nodeName() + "   /   OFFLINE" : "BOSS SHIELD DOWN", 1.55);
}

function activateNodes() {
  for (const a of activeRealm().runes) {
    if (!a.base.visible || rangeTo(a.x, a.z) > 2.8 || Math.abs(P.pos.y - (a.y || 0)) > 2.2) continue;
    if (!walkableNode() && !wasPressed("interact")) continue;
    breakRune(a);
  }
}

function spawnBlastRing(x, z, radius, fiery = false, y0 = 0) {
  const blast = group(scene, x, y0 + 0.22, z);
  orb(blast, fiery ? blastGlass : stasisGlass, 0, 0, 0, 1);
  disc(blast, fiery ? hot : ice, 0, 0.12, 0, 1, 0.025);
  disc(blast, ember, 0, 0.28, 0, 0.85, 0.018);
  empBlasts.push({ o: blast, t: 0, life: 0.46, radius });
}

function detonateCore(core) {
  if (!core.active) return;
  core.active = false;
  core.unit.visible = false;
  const cy = core.y || 0,
    center = V(core.x, cy + 1.0, core.z);
  sparks(center, 44, ice, 2.0);
  sparks(center, 22, ember, 1.6);
  sound(92, 0.65, "sawtooth", 28, 0.26);
  sound(980, 0.52, "sine", 78, 0.2);
  noise(0.42, 0.28, 1200);
  if (cameraShake && rangeFrom(center, P.pos) < 18) shake = Math.max(shake, 0.14);
  spawnBlastRing(core.x, core.z, 8.5, false, cy);
  let affected = 0;
  for (const a of agents) {
    if (a.hp <= 0) continue;
    if (rangeFrom(a.p, center) <= 8.5) {
      a.frozen = Math.max(a.frozen, 2.8);
      a.wake = true;
      impact(a, a.p.clone().add(V(0, 1.25, 0)), false, 75);
      affected++;
    }
  }
  score += 100;
  announce(affected ? "EMP BLAST   /   " + affected + " STUNNED" : "EMP CORE DETONATED", 1.4);
}

function detonateMine(mine, hurtPlayer = true) {
  if (!mine.active) return;
  mine.active = false;
  mine.unit.visible = false;
  const my = mine.y || 0,
    center = V(mine.x, my + 0.6, mine.z);
  sparks(center, 42, ember, 2.1);
  sparks(center, 18, hot, 1.7);
  sound(78, 0.62, "sawtooth", 22, 0.28);
  noise(0.45, 0.3, 950);
  if (cameraShake && rangeFrom(center, P.pos) < 16) shake = Math.max(shake, 0.16);
  spawnBlastRing(mine.x, mine.z, 6.8, true, my);
  let hitsCount = 0;
  for (const a of agents) {
    if (a.hp <= 0) continue;
    if (rangeFrom(a.p, center) <= 6.8) {
      a.wake = true;
      impact(a, a.p.clone().add(V(0, 1.2, 0)), false, 120);
      hitsCount++;
    }
  }
  if (hurtPlayer && rangeFrom(center, P.pos) < 3.6 && Math.abs(P.pos.y - my) < 1.2 && P.safe <= 0) {
    damage = 1;
    P.hp = Math.max(0, P.hp - difficulty().wardenDamage);
    P.safe = 0.45;
  }
  if (hitsCount) {
    score += 90;
    announce("BLAST MINE   /   " + hitsCount + " HIT", 1.35);
  }
}

function explodeFragBomb(p) {
  sparks(p, 48, ember, 2.2);
  sparks(p, 24, hot, 1.7);
  sound(82, 0.68, "sawtooth", 24, 0.28);
  noise(0.46, 0.32, 1050);
  if (cameraShake && rangeFrom(p, P.pos) < 20) shake = Math.max(shake, 0.15);
  spawnBlastRing(p.x, p.z, 7.8, true);
  let hitCount = 0;
  for (const a of agents) {
    if (a.hp <= 0) continue;
    if (rangeFrom(a.p, p) <= 7.8) {
      a.wake = true;
      impact(a, a.p.clone().add(V(0, 1.25, 0)), false, 145);
      hitCount++;
    }
  }
  // Chain-detonate EMP cores, blast mines and damage shield pylons inside blast radius
  const r = activeRealm();
  for (const core of r.cores) if (core.active && rangeFrom(core, p) <= 7.8) detonateCore(core);
  for (const mine of r.mines) if (mine.active && rangeFrom(mine, p) <= 7.8) detonateMine(mine, false);
  for (const rune of r.runes)
    if (rune.base.visible && rangeFrom(rune, p) <= 7.8) {
      rune.hp -= 95;
      if (rune.hp <= 0) breakRune(rune);
    }
  if (hitCount) announce("FRAG BOMB   /   " + hitCount + " HIT", 1.3);
}

// Allow weapons to shoot EMP cores, proximity mines and shield pylons from range!
function hitRealmProp(origin, dir, wallDist, amount) {
  if (!chapter()) return null;
  const r = activeRealm();
  let bestDist = wallDist,
    hit = null;
  aimRay.set(origin, dir);
  for (const core of r.cores) {
    if (!core.active) continue;
    ball.center.set(core.x, (core.y || 0) + 0.98, core.z);
    ball.radius = 0.72;
    if (aimRay.intersectSphere(ball, tmp)) {
      const d = tmp.distanceTo(origin);
      if (d < bestDist) {
        bestDist = d;
        hit = { kind: "core", obj: core, point: tmp.clone(), distance: d };
      }
    }
  }
  for (const mine of r.mines) {
    if (!mine.active) continue;
    ball.center.set(mine.x, (mine.y || 0) + 0.35, mine.z);
    ball.radius = 0.8;
    if (aimRay.intersectSphere(ball, tmp)) {
      const d = tmp.distanceTo(origin);
      if (d < bestDist) {
        bestDist = d;
        hit = { kind: "mine", obj: mine, point: tmp.clone(), distance: d };
      }
    }
  }
  for (const rune of r.runes) {
    if (!rune.base.visible) continue;
    ball.center.set(rune.x, (rune.y || 0) + 1.65, rune.z);
    ball.radius = 0.95;
    if (aimRay.intersectSphere(ball, tmp)) {
      const d = tmp.distanceTo(origin);
      if (d < bestDist) {
        bestDist = d;
        hit = { kind: "rune", obj: rune, point: tmp.clone(), distance: d };
      }
    }
  }
  for (const l of r.lasers || []) {
    if (!l.active) continue;
    ball.center.set(l.ex, 1.55, l.ez);
    ball.radius = 0.78;
    if (aimRay.intersectSphere(ball, tmp)) {
      const d = tmp.distanceTo(origin);
      if (d < bestDist) {
        bestDist = d;
        hit = { kind: "laser", obj: l, point: tmp.clone(), distance: d };
      }
    }
  }
  for (const tg of r.targets || []) {
    if (!tg.active) continue;
    const ty = tg.kind === "nectar" || tg.kind === "cache" || tg.kind === "scanner" ? tg.y : tg.y + 1.65;
    ball.center.set(tg.x, ty, tg.z);
    ball.radius = tg.radius || 1.0;
    if (aimRay.intersectSphere(ball, tmp)) {
      const d = tmp.distanceTo(origin);
      if (d < bestDist) {
        bestDist = d;
        hit = { kind: "target", obj: tg, point: tmp.clone(), distance: d };
      }
    }
  }
  if (!hit) return null;
  hitTime = 0.16;
  headHit = false;
  sparks(hit.point, 10, hit.kind === "mine" || hit.kind === "laser" ? ember : ice, 1.0);
  if (hit.kind === "core") {
    hit.obj.hp -= amount;
    if (hit.obj.hp <= 0) detonateCore(hit.obj);
  } else if (hit.kind === "mine") {
    detonateMine(hit.obj, false);
  } else if (hit.kind === "laser") {
    hit.obj.hp -= amount;
    if (hit.obj.hp <= 0) {
      hit.obj.active = false;
      hit.obj.unit.visible = false;
      score += 150;
      sparks(V(hit.obj.ex, 1.5, hit.obj.ez), 32, ruby, 1.6);
      sound(220, 0.35, "sawtooth", 65, 0.2);
      announce("SECURITY LASER SHORT-CIRCUITED   +150", 1.4);
    }
  } else if (hit.kind === "target") {
    hit.obj.hp -= amount;
    if (hit.obj.hp <= 0) triggerWorldTarget(hit.obj);
  } else {
    hit.obj.hp -= amount;
    if (hit.obj.hp <= 0) breakRune(hit.obj);
  }
  return hit;
}

function triggerWorldTarget(tg) {
  if (!tg.active) return;
  tg.active = false;
  if (tg.unit) tg.unit.visible = false;
  const r = activeRealm(),
    pos = V(tg.x, tg.y + 1.4, tg.z);
  sparks(pos, 34, ice, 1.7);
  sound(320, 0.42, "triangle", 1180, 0.18);
  if (tg.kind === "jammer") {
    worldBoost = Math.max(worldBoost, 8);
    score += 250;
    spawnBlastRing(tg.x, tg.z, 14, false, tg.y);
    for (const a of agents) if (a.hp > 0) a.frozen = Math.max(a.frozen, 2.8);
    announce("NIX FM JAMMER FLIPPED   /   GLOBAL EMP + OVERCLOCK", 1.8);
  } else if (tg.kind === "nectar") {
    P.hp = Math.min(100, P.hp + 30);
    score += 200;
    for (const a of agents) if (a.hp > 0) a.frozen = Math.max(a.frozen, 2.4);
    announce("BIO-NECTAR SHOWER   /   +30 ARMOR + SPIDERS SLOWED", 1.7);
  } else if (tg.kind === "heater") {
    worldBoost = Math.max(worldBoost, 12);
    score += 200;
    for (const mv of r.movers)
      if (mv.kind === "shutter") {
        mv.active = false;
        mv.unit.visible = false;
      }
    announce("THERMAL OVERRIDE   /   ICE MELTED + SHUTTERS OPEN", 1.8);
  } else if (tg.kind === "cache") {
    P.hp = Math.min(100, P.hp + 25);
    P.ammo = capacity;
    P.reload = 0;
    dashCD = 0;
    score += 200;
    announce("SKY-CACHE OPENED   /   +25 ARMOR + FULL RELOAD", 1.6);
  } else if (tg.kind === "prismbeam") {
    if (tg.mover) {
      tg.mover.active = false;
      tg.mover.unit.visible = false;
    }
    worldSlowMo = Math.max(worldSlowMo, 2.5);
    score += 225;
    announce("LASER PRISM SHATTERED   /   +225 + SLOW-MO", 1.6);
  } else if (tg.kind === "makerbench") {
    prismClock += 18;
    prismPulse = 0;
    score += 200;
    announce("CABIN MAKER-BENCH   /   PRISM COMPANION COMPILED", 1.75);
  } else if (tg.kind === "scanner") {
    score += 200;
    spawnBlastRing(tg.x, tg.z, 11, true, 0.2);
    for (const a of agents) {
      if (a.hp > 0 && rangeFrom(a.p, pos) < 16) {
        a.frozen = Math.max(a.frozen, 2.6);
        if (!a.boss || !shielded()) impact(a, a.p.clone().add(V(0, 1.2, 0)), false, 60);
      }
    }
    announce("RED-TEAM SCANNER HACKED   /   LOCAL EMP +200", 1.7);
  }
}

function stepMines(dt) {
  for (const m of activeRealm().mines) {
    if (!m.active) continue;
    if (m.armed > 0) {
      m.armed += dt;
      if (m.armed >= 0.55) detonateMine(m, true);
      continue;
    }
    if (rangeTo(m.x, m.z) < 2.15 && Math.abs(P.pos.y - (m.y || 0)) < 0.95) {
      m.armed = 0.01;
      sound(920, 0.14, "square", 1480, 0.14);
      announce("BLAST MINE ARMED   /   JUMP OR DASH", 0.65);
    }
  }
}

function stepVents(dt) {
  ventCD = Math.max(0, ventCD - dt);
  ventBoost = Math.max(0, ventBoost - dt * 2.2);
  if (ventCD > 0) return;
  for (const v of activeRealm().vents) {
    if (rangeTo(v.x, v.z) < 1.75 && Math.abs(P.pos.y - (v.y || 0)) < 0.85) {
      P.vy = 9.4;
      const fwd = V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
      P.vel.addScaledVector(fwd, 5.2);
      ventCD = 0.75;
      ventBoost = 1;
      P.safe = Math.max(P.safe, 0.35);
      sound(220, 0.36, "triangle", 940, 0.18);
      noise(0.24, 0.14, 1900);
      sparks(V(v.x, (v.y || 0) + 0.35, v.z), 18, ice, 1.2);
      break;
    }
  }
}

function useAbilities(dt, moveVec) {
  dashCD -= dt;
  stasisCD -= dt;
  bombCD -= dt;
  if (dashCD <= 0 && wasPressed("dash")) {
    const dir = moveVec.lengthSq()
      ? moveVec.clone().normalize()
      : V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
    const start = eyes();
    dashVec.copy(dir);
    dashTime = 0.14;
    for (let i = 0; i < 10; i++) move(P.pos, dir.x * 0.2, dir.z * 0.2, 0.35);
    dashCD = 3.2;
    P.safe = Math.max(0.4, P.safe);
    P.vel.copy(dir).multiplyScalar(9.5);
    sound(590, 0.22, "triangle", 57, 0.16);
    noise(0.18, 0.15, 1520);
    for (const s of [-1, 1])
      streakFX(
        start.clone().add(V(s * 0.5, -0.44, 0)),
        eyes().add(V(s * 0.5, -0.44, 0)),
        ice,
        0.018,
        0.22,
      );
  }
  if (dashTime > 0) {
    const step = Math.min(dt, dashTime);
    dashTime -= step;
    const stride = 22 * step;
    const sub = Math.max(1, Math.ceil(stride / 0.2));
    for (let i = 0; i < sub; i++)
      move(P.pos, (dashVec.x * stride) / sub, (dashVec.z * stride) / sub, 0.35);
  }
  if (!opened && !bombTime && stasisCD <= 0 && wasPressed("stasis")) {
    stasisCD = 9;
    orbAge = 0;
    projectile.visible = true;
    projectile.position.copy(eyes());
    stasisDir.copy(forward()).multiplyScalar(17);
    stasisDir.y += 2.8;
    sound(105, 0.28, "triangle", 840);
  }
  if (!opened && !bombTime && bombCD <= 0 && wasPressed("bomb")) {
    bombCD = 6.5;
    bombAge = 0;
    bombProj.visible = true;
    bombProj.position.copy(eyes());
    bombDir.copy(forward()).multiplyScalar(18.5);
    bombDir.y += 3.4;
    sound(165, 0.22, "sawtooth", 540, 0.16);
  }
  if (projectile.visible) {
    orbAge += dt;
    const p = projectile.position,
      delta = stasisDir.clone().multiplyScalar(dt),
      dist = delta.length();
    stasisDir.y -= dt * 12;
    const blocked = wallRay(p, delta.normalize(), dist + 0.01) <= dist;
    if (!blocked) p.addScaledVector(delta, dist);
    if (blocked || orbAge > 0.9 || agents.some((a) => a.hp > 0 && rangeFrom(a.p, p) < 1.25)) {
      projectile.visible = false;
      field.visible = true;
      fieldTime = 3.4;
      field.position.copy(p);
      field.position.y = 0.1;
      sparks(p, 34, ice, 1.65);
      sound(1060, 0.82, "sine", 64, 0.23);
      noise(0.33, 0.19, 1500);
    }
  }
  if (bombProj.visible) {
    bombAge += dt;
    const p = bombProj.position,
      delta = bombDir.clone().multiplyScalar(dt),
      dist = delta.length();
    bombDir.y -= dt * 14.5;
    const blocked = wallRay(p, delta.normalize(), dist + 0.01) <= dist;
    if (!blocked) p.addScaledVector(delta, dist);
    if (blocked || bombAge > 0.92 || agents.some((a) => a.hp > 0 && rangeFrom(a.p, p) < 1.35)) {
      bombProj.visible = false;
      explodeFragBomb(p.clone());
    }
  }
  if (field.visible) {
    fieldTime -= dt;
    const radius = 6.2 * clamp((3.4 - fieldTime) * 4) * clamp(fieldTime * 3);
    field.scale.setScalar(radius);
    for (const a of agents) if (a.hp > 0 && rangeFrom(a.p, field.position) < radius) a.frozen = 0.27;
    if (fieldTime <= 0) field.visible = false;
  }
  for (let i = empBlasts.length - 1; i >= 0; i--) {
    const b = empBlasts[i];
    b.t += dt;
    const u = b.t / b.life;
    b.o.scale.setScalar(0.5 + u * (b.radius ?? 8.5));
    if (u >= 1) {
      b.o.removeFromParent();
      empBlasts.splice(i, 1);
    }
  }
}

function rangeFrom(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

// Each boss advertises its next spatial hazard before it can cost armor.
function disposeHazard() {
  hazard.root.removeFromParent();
  hazard.root.traverse((o) => {
    if (o.geometry?.type === "TorusGeometry") o.geometry.dispose();
  });
  hazard = null;
}

const bossHazardMap = {
  canyon: [3, 0],
  biodome: [6, 1],
  cryo: [5, 2],
  omadeck: [6, 3],
  chronara: [4, 2],
  sundayclub: [3, 6],
  redteam: [4, 3],
  dhh: [5, 0],
  citadel: [4, 6, 3],
};

function startHazard(boss) {
  const kind = region().kind,
    c3Pool = isChapter3(level) ? bossHazardMap[kind] : null,
    type = c3Pool
      ? c3Pool[shockSerial++ % c3Pool.length]
      : kind === "mainframe"
        ? shockSerial++ % 3
        : kind === "bioserver"
          ? 1
          : kind === "pelagic"
            ? 2
            : 0;
  const root = group(scene),
    danger = group(root),
    tell = group(root);
  const h = (hazard = {
    root,
    danger,
    tell,
    type,
    time: 0,
    delay: (type === 5 ? 1.35 : 1.6) * difficulty().delay,
    hit: false,
  });
  let message;
  if (type === 0) {
    root.position.set(boss.p.x, floorHeightAt(boss.p.x, boss.p.z, boss.p.y), boss.p.z);
    disc(tell, ruby, 0, 0.08, 0, 2.4, 0.06);
    disc(danger, hot, 0, 0.2, 0, 1, 0.008);
    disc(danger, ruby, 0, 0.4, 0, 1, 0.005);
    message =
      kind === "dhh"
        ? "APEX TURBO WAVE   /   JUMP, VENT OR DASH"
        : isChapter3(level)
          ? "SIGNAL SHOCKWAVE   /   JUMP, VENT OR DASH"
          : "SOLAR WAVE   /   JUMP, VENT OR DASH";
  } else if (type === 1) {
    root.position.copy(P.pos);
    root.position.y = floorHeightAt(P.pos.x, P.pos.z, P.pos.y);
    disc(tell, ruby, 0, 0.08, 0, 4.2, 0.075);
    cyl(tell, dangerGlass, 0, 0.04, 0, 4.2, 0.07, "y", 48);
    cyl(danger, dangerGlass, 0, 3, 0, 4.2, 6, "y", 48);
    for (let i = 0; i < 18; i++)
      box(
        danger,
        ruby,
        Math.cos((i * TAU) / 18) * 4.2,
        1.5,
        Math.sin((i * TAU) / 18) * 4.2,
        0.055,
        3,
        0.055,
      );
    message = "SPORE SURGE   /   LEAVE THE CIRCLE";
  } else if (type === 2) {
    root.position.set(P.pos.x, 0, roofZ(level));
    const span = arenaHalfD() * 2,
      hw = arenaHalfW();
    for (let i = -9; i <= 9; i++) {
      if (Math.abs(i * 8 + P.pos.x) > hw + 1) continue;
      for (const s of [-1, 1]) box(tell, ruby, i * 8 + s * 1.68, 0.12, 0, 0.068, 0.14, span);
      box(tell, dangerGlass, i * 8, 0.04, 0, 3.36, 0.06, span);
      box(danger, dangerGlass, i * 8, 2, 0, 3.36, 4, span);
    }
    message =
      kind === "chronara"
        ? "QUANTUM BEAM RIFT   /   LEAVE RED LANES"
        : isChapter3(level)
          ? "CRYO BEAM RIFT   /   LEAVE RED LANES"
          : "TIDAL RIFT   /   LEAVE RED LANES";
  } else if (type === 3) {
    // 3-Cluster Artillery / Orbital Barrage locking 3 impact zones around the player's vector
    const baseY = floorHeightAt(P.pos.x, P.pos.z, P.pos.y);
    root.position.set(0, baseY, 0);
    const fwd = V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
    const right = V(fwd.z, 0, -fwd.x);
    h.spots = [
      V(P.pos.x, baseY, P.pos.z),
      V(P.pos.x + fwd.x * 5.2 + right.x * 3.4, baseY, P.pos.z + fwd.z * 5.2 + right.z * 3.4),
      V(P.pos.x - fwd.x * 3.8 - right.x * 3.8, baseY, P.pos.z - fwd.z * 3.8 - right.z * 3.8),
    ];
    for (const sp of h.spots) {
      disc(tell, ruby, sp.x, 0.08, sp.z, 3.1, 0.075);
      cyl(tell, dangerGlass, sp.x, 0.05, sp.z, 3.1, 0.07, "y", 28);
      cyl(danger, blastGlass, sp.x, 4.2, sp.z, 3.1, 8.4, "y", 28);
      disc(danger, hot, sp.x, 0.25, sp.z, 3.1, 0.08);
    }
    message =
      kind === "sundayclub"
        ? "FLOPPY MORTAR BARRAGE   /   KEEP MOVING"
        : kind === "omadeck"
          ? "ORBITAL WIDGET STRIKE   /   CLEAR BLAST ZONES"
          : kind === "citadel"
            ? "SINGULARITY METEOR VOLLEY   /   DODGE TARGETS"
            : "ARTILLERY BARRAGE   /   LEAVE TARGET RINGS";
  } else if (type === 4) {
    // 360-degree Sweeping Horizontal Plasma Beam anchored at Boss — jump over, dash, or take cover!
    const fy = floorHeightAt(boss.p.x, boss.p.z, boss.p.y);
    root.position.set(boss.p.x, fy + 0.9, boss.p.z);
    h.baseYaw = Math.atan2(P.pos.x - boss.p.x, P.pos.z - boss.p.z) - 0.88;
    root.rotation.y = h.baseYaw;
    box(tell, ruby, 0, 0, 12.5, 0.14, 0.14, 25);
    box(danger, hot, 0, 0, 12.5, 0.42, 0.42, 25);
    box(danger, dangerGlass, 0, 0, 12.5, 0.95, 0.85, 25);
    message =
      kind === "chronara"
        ? "QUANTUM SWEEPING LASER   /   JUMP OR TAKE COVER"
        : kind === "citadel"
          ? "EVENT HORIZON BEAM   /   JUMP OR TAKE COVER"
          : "CORSAIR SWEEP LASER   /   JUMP OR TAKE COVER";
  } else if (type === 5) {
    // Boss Turbo Blitz Charge: locks a red runway toward the player then physically rams forward!
    const fy = floorHeightAt(boss.p.x, boss.p.z, boss.p.y);
    const dir = V(P.pos.x - boss.p.x, 0, P.pos.z - boss.p.z);
    if (dir.lengthSq() < 0.01) dir.set(0, 0, 1);
    dir.normalize();
    h.dir = dir;
    root.position.set(boss.p.x, fy, boss.p.z);
    root.rotation.y = Math.atan2(dir.x, dir.z);
    box(tell, dangerGlass, 0, 0.08, 10, 4.2, 0.06, 20);
    for (const s of [-1, 1]) box(tell, ruby, s * 2.1, 0.15, 10, 0.12, 0.14, 20);
    box(danger, blastGlass, 0, 0.8, 10, 4.2, 1.4, 20);
    message =
      kind === "dhh"
        ? "TURBO INTERCEPTOR RAM   /   SIDESTEP THE LANE"
        : "CRYO SIEGE CHARGE   /   CLEAR THE RUNWAY";
  } else {
    // Type 6: Gravity / Bio Pulling Vortex that tugs the player inward before detonating!
    const fy = floorHeightAt(P.pos.x, P.pos.z, P.pos.y);
    root.position.set(P.pos.x, fy, P.pos.z);
    disc(tell, ruby, 0, 0.1, 0, 5.8, 0.075);
    hoop(tell, hot, 0, 1.2, 0, 3.2, 0.08).rotation.x = PI / 2;
    orb(tell, dangerGlass, 0, 1.2, 0, 1.45);
    orb(danger, blastGlass, 0, 1.4, 0, 4.1);
    disc(danger, hot, 0, 0.2, 0, 4.1, 0.09);
    message =
      kind === "biodome"
        ? "BIO-SPORE MAELSTROM   /   SPRINT OUT OF PULL"
        : kind === "citadel"
          ? "BLACK-HOLE VORTEX   /   DASH OUT OF PULL"
          : "GRAVITY VORTEX   /   ESCAPE BEFORE DETONATION";
  }
  danger.visible = false;
  announce(message, h.delay);
  sound(180, 0.42, "triangle", 710, 0.17);
}

function stepHazards(dt) {
  const boss = agents[0];
  if (boss.hp <= 0) {
    if (hazard) disposeHazard();
    return;
  }
  if (!hazard) {
    if (boss.frozen <= 0 && (boss.wake || rangeFrom(boss.p, P.pos) < 34)) shockTimer -= dt;
    if (shockTimer <= 0) startHazard(boss);
    return;
  }
  const h = hazard;
  h.time += dt;
  const t = h.time - h.delay;
  if (t < 0) {
    h.tell.position.y = 0.06 + 0.052 * Math.sin(15 * t);
    if (h.type === 6) {
      // Gently tug player inward during Gravity Vortex windup
      const pull = h.root.position.clone().sub(P.pos);
      pull.y = 0;
      const d = pull.length();
      if (d > 0.6 && d < 7.2) {
        pull.normalize();
        move(P.pos, pull.x * 2.1 * dt, pull.z * 2.1 * dt, 0.35);
      }
      h.tell.rotation.y += dt * 3.8;
    }
    return;
  }
  if (!h.danger.visible) sound(128, 0.48, "sawtooth", 35, 0.18);
  h.danger.visible = true;
  const r = 1 + t * 11,
    dist = rangeFrom(h.root.position, P.pos);
  if (h.type === 0) {
    h.danger.scale.set(r, 1, r);
    h.tell.visible = false;
  }
  let caught = false;
  if (h.type === 0) {
    caught = Math.abs(r - dist) < 0.58 && P.pos.y < h.root.position.y + 0.38;
  } else if (h.type === 1) {
    caught = dist < 4.2 && Math.abs(P.pos.y - h.root.position.y) < 3.0;
  } else if (h.type === 2) {
    caught =
      Math.abs((P.pos.x - h.root.position.x) / 8 - Math.round((P.pos.x - h.root.position.x) / 8)) <
      0.21;
  } else if (h.type === 3) {
    caught = h.spots.some((sp) => rangeFrom(sp, P.pos) < 3.1 && Math.abs(P.pos.y - sp.y) < 3.2);
  } else if (h.type === 4) {
    h.tell.visible = false;
    const sweepYaw = h.baseYaw + t * 0.92;
    h.root.rotation.y = sweepYaw;
    const bx = Math.sin(sweepYaw),
      bz = Math.cos(sweepYaw);
    const rx = P.pos.x - h.root.position.x,
      rz = P.pos.z - h.root.position.z;
    const along = rx * bx + rz * bz,
      perp = Math.abs(rx * bz - rz * bx);
    if (along > 1.2 && along < 25 && perp < 0.75 && Math.abs(P.pos.y + 0.85 - h.root.position.y) < 0.82) {
      const origin = h.root.position.clone(),
        dir = V(bx, 0, bz);
      if (wallRay(origin, dir, along) >= along - 0.3) caught = true;
    }
  } else if (h.type === 5) {
    h.tell.visible = false;
    if (boss.frozen <= 0) {
      move(boss.p, h.dir.x * 20 * dt, h.dir.z * 20 * dt, 0.65, true);
      boss.o.rotation.y = Math.atan2(h.dir.x, h.dir.z);
    }
    caught = rangeFrom(boss.p, P.pos) < 2.25 && Math.abs(P.pos.y - (boss.p.y - boss.hoverY)) < 1.8;
  } else {
    h.tell.visible = false;
    caught = dist < 4.1 && Math.abs(P.pos.y - h.root.position.y) < 2.8;
  }
  if (caught && !h.hit) {
    h.hit = true;
    if (P.safe <= 0) {
      damage = 1;
      P.hp = Math.max(0, P.hp - difficulty().wardenDamage);
      P.safe = 0.45;
      sound(110, 0.31, "triangle", 27, 0.25);
      noise(0.28, 0.25, 930);
    }
  }
  const maxDur = h.type === 0 ? 5.8 : h.type === 4 ? 1.95 : h.type === 5 ? 0.85 : 0.56;
  if (t > maxDur) {
    disposeHazard();
    shockTimer = (boss.hp < boss.max * 0.5 ? 2.6 : 4.6) * difficulty().delay;
  }
}

function openPortal() {
  opened = true;
  bombTime = 0;
  announce(extractionRoof() ? "SECTOR STABLE   /   EXTRACT" : "PORTAL ONLINE", 2.4);
  sound(350, 0.73, "triangle", 1260, 0.2);
}

function clearRealm() {
  if (hazard) disposeHazard();
  for (const beam of tethers) beam.visible = false;
  projectile.visible = bombProj.visible = field.visible = false;
  for (const r of rounds) r.o.removeFromParent();
  rounds.length = 0;
  resetPrisms();
  if (region().laptop) {
    bombTime = region().seconds * (difficultyIndex === 0 ? 1.5 : difficultyIndex === 3 ? 0.8 : 1);
    const title = region().laptopTitle || "LOGIC BOMB";
    announce(title + "   /   OPEN THE LAPTOP", 2.5);
    sound(705, 0.5, "triangle", 186);
  } else openPortal();
}

function stepWorldGimmicks(dt) {
  worldBoost = Math.max(0, worldBoost - dt);
  worldSlowMo = Math.max(0, worldSlowMo - dt);
  warpCD = Math.max(0, warpCD - dt);
  worldSpeedMul = 1;
  worldFireMul = 1;
  worldGrav = 14;
  worldJump = 4.55;
  worldGrip = 15;
  mutatorLabel = "";
  if (!isChapter3(level)) return;
  const r = activeRealm(),
    k = r.d.kind;
  if (k === "canyon") {
    const gust = Math.sin(elapsed * 0.72);
    if (Math.abs(gust) > 0.86) move(P.pos, Math.sign(gust) * 1.25 * dt, 0, 0.35);
    if (worldBoost > 0) worldFireMul = 1.4;
    mutatorLabel =
      worldBoost > 0
        ? "⚡ NIX FM OVERCLOCK · " + Math.ceil(worldBoost) + "s"
        : Math.abs(gust) > 0.86
          ? "≈ DESERT RADIO GUST"
          : "≈ RADIO CANYON · BREAK RELAYS FOR OVERCLOCK";
  } else if (k === "biodome") {
    const inFlora = r.flora.some((f) => rangeTo(f.x, f.z) < f.radius);
    if (inFlora && P.hp < 100) {
      bioHealAcc += dt * 4.5;
      if (bioHealAcc >= 1) {
        const gain = Math.floor(bioHealAcc);
        bioHealAcc -= gain;
        P.hp = Math.min(100, P.hp + gain);
      }
    }
    mutatorLabel = inFlora ? "✦ BIO-FLORA HEALING +4.5/s" : "✦ STAND IN GLOWING FLORA TO REGEN ARMOR";
  } else if (k === "cryo") {
    const warm =
      worldBoost > 0 ||
      rangeTo(-12, roofZ(level) + 3) < 3.1 ||
      rangeTo(12, roofZ(level) - 3) < 3.1;
    worldGrip = warm ? 16 : 3.2;
    worldSpeedMul = warm ? 1.15 : 1.16;
    if (worldBoost > 0) worldFireMul = 1.3;
    mutatorLabel =
      worldBoost > 0
        ? "🔥 THERMAL OVERRIDE · " + Math.ceil(worldBoost) + "s · SHUTTERS OPEN"
        : warm
          ? "◈ WARM RACK TRACTION"
          : "❄ CRYO ICE SLIDE · HIT HEATER CONSOLES TO MELT";
  } else if (k === "omadeck") {
    worldGrav = 9.1;
    worldJump = 5.65;
    for (const ring of r.rings) {
      ring.cd = Math.max(0, ring.cd - dt);
      if (ring.cd <= 0 && rangeTo(ring.x, ring.z) < 2.9 && P.pos.y > 1.15) {
        ring.cd = 4.5;
        worldBoost = 6.0;
        P.ammo = capacity;
        P.reload = 0;
        dashCD = 0;
        score += 150;
        sound(540, 0.35, "sine", 1320, 0.16);
        announce("OMA HYPERLAUNCH   /   SPEED + RELOAD", 1.45);
      }
    }
    if (worldBoost > 0) {
      worldSpeedMul = 1.45;
      worldFireMul = 1.25;
    }
    mutatorLabel =
      worldBoost > 0
        ? "▲ OMA HYPERLAUNCH · " + Math.ceil(worldBoost) + "s"
        : "▲ LOW-G SKY-DECK · LAUNCH THROUGH SPEED RINGS";
  } else if (k === "chronara") {
    for (const w of r.warps) {
      if (warpCD <= 0 && rangeTo(w.x, w.z) < 2.15) {
        const dest = r.warps[w.target];
        P.pos.set(dest.x, 0, dest.z);
        P.safe = Math.max(P.safe, 0.65);
        warpCD = 5.5;
        worldSlowMo = 2.6;
        sparks(V(dest.x, 1.4, dest.z), 28, ice, 1.5);
        sound(310, 0.42, "triangle", 1480, 0.18);
        announce("QUANTUM WARP   /   ARBITRAGE SLOW-MO", 1.6);
        break;
      }
    }
    mutatorLabel =
      worldSlowMo > 0
        ? "⟐ QUANTUM SLOW-MO · " + worldSlowMo.toFixed(1) + "s"
        : warpCD > 0
          ? "⟐ Q-GATE RECHARGE · " + Math.ceil(warpCD) + "s"
          : "⟐ ENTER Q-GATES TO WARP + SLOW TIME";
  } else if (k === "sundayclub") {
    for (const c of r.cafes) {
      if (c.cd > 0) {
        c.cd = Math.max(0, c.cd - dt);
        if (c.cd === 0) c.o.visible = true;
      } else if (rangeTo(c.x, c.z) < 2.1) {
        c.cd = 12;
        c.o.visible = false;
        worldBoost = 9;
        P.hp = Math.min(100, P.hp + 15);
        score += 100;
        sound(460, 0.3, "triangle", 980, 0.16);
        announce("SUNDAY ESPRESSO   /   FLOW STATE +15 ARMOR", 1.5);
      }
    }
    if (worldBoost > 0) {
      worldSpeedMul = 1.35;
      worldFireMul = 1.35;
    }
    let activeTurrets = 0;
    for (const t of r.turrets) {
      if (!t.active) continue;
      activeTurrets++;
      t.cd -= dt;
      let target = null,
        best = 36;
      for (const a of agents) {
        if (a.hp <= 0 || (a.boss && shielded())) continue;
        const d = Math.hypot(a.p.x - t.x, a.p.z - t.z);
        if (d < best) {
          best = d;
          target = a;
        }
      }
      if (target) {
        t.head.rotation.y = Math.atan2(target.p.x - t.x, target.p.z - t.z);
        if (t.cd <= 0) {
          t.cd = 0.95;
          const from = V(t.x, (t.y || 0) + 1.65, t.z),
            to = target.p.clone().add(V(0, 1.25, 0));
          streakFX(from, to, ice, 0.026, 0.16);
          impact(target, to, false, 24);
          sound(620, 0.08, "sine", 1180, 0.06);
        }
      }
    }
    mutatorLabel =
      worldBoost > 0
        ? "☕ ESPRESSO FLOW " + Math.ceil(worldBoost) + "s · " + activeTurrets + " CRT TURRETS"
        : "☕ GRAB ESPRESSO · BUILD NODES DEPLOY CRT TURRETS (" + activeTurrets + "/3)";
  } else if (k === "redteam") {
    let liveLasers = 0;
    for (const l of r.lasers) {
      if (!l.active) continue;
      liveLasers++;
      l.hitCD = Math.max(0, l.hitCD - dt);
      l.y = 0.55 + (Math.sin(elapsed * 2.3 + l.phase) * 0.5 + 0.5) * 1.25;
      l.beam.position.y = l.y;
      if (
        l.hitCD <= 0 &&
        dashTime <= 0 &&
        P.safe <= 0 &&
        Math.abs(P.pos.z - l.ez) < 0.42 &&
        P.pos.x >= l.minX &&
        P.pos.x <= l.maxX &&
        Math.abs(P.pos.y + 0.85 - l.y) < 0.55
      ) {
        l.hitCD = 0.9;
        P.safe = 0.65;
        damage = 0.85;
        P.hp = Math.max(1, P.hp - 8);
        sound(920, 0.16, "sawtooth", 340, 0.14);
        announce("SECURITY LASER TRIPPED   /   JUMP, DASH OR SHOOT EMITTER", 1.3);
      }
    }
    mutatorLabel =
      liveLasers > 0
        ? "⚠ RED TEAM LASERS ACTIVE (" + liveLasers + ") · JUMP, DASH OR SHOOT EMITTER"
        : "✓ LASER GRID NEUTRALIZED · COUNTER-HACK READY";
  } else if (k === "dhh") {
    const inSlipstream = Math.abs(P.pos.x) < 5.6;
    if (inSlipstream) worldSpeedMul = 1.44;
    if (r.pitBay) {
      r.pitBay.cd = Math.max(0, r.pitBay.cd - dt);
      if (r.pitBay.cd <= 0 && rangeTo(r.pitBay.x, r.pitBay.z) < 2.9) {
        r.pitBay.cd = 14;
        P.ammo = capacity;
        P.reload = 0;
        P.hp = Math.min(100, P.hp + 25);
        dashCD = bombCD = stasisCD = 0;
        score += 150;
        sound(510, 0.32, "triangle", 1180, 0.18);
        announce("LE MANS PIT STOP   /   FULL RELOAD + COOLDOWNS RESET", 1.6);
      }
    }
    mutatorLabel = inSlipstream
      ? "⚡ LE MANS SLIPSTREAM TURBO (1.44x) · EAST PIT BAY " + (r.pitBay?.cd > 0 ? Math.ceil(r.pitBay.cd) + "s" : "READY")
      : "⚑ CENTER STRAIGHT = SLIPSTREAM TURBO · EAST PIT BAY " + (r.pitBay?.cd > 0 ? Math.ceil(r.pitBay.cd) + "s" : "READY");
  } else if (k === "citadel") {
    const surge = elapsed % 12 > 7.5;
    if (surge) {
      worldGrav = 7.4;
      worldJump = 5.4;
    }
    mutatorLabel = surge ? "⟐ BLACK-HOLE GRAVITY SURGE · LOW-G" : "◈ CITADEL SANCTUM · 6-WINDOW KERNEL FINALE";
  }

  // Step all moving 3D world obstacles (dust-devils, spore geysers, cryo shutters, laser prisms, pace cars!)
  for (const mv of r.movers || []) {
    if (!mv.active) continue;
    mv.hitCD = Math.max(0, (mv.hitCD || 0) - dt);
    mv.cd = Math.max(0, (mv.cd || 0) - dt);
    if (mv.kind === "dustdevil") {
      const lx = mv.x0 + Math.sin(elapsed * mv.spd + mv.phase) * mv.spanX;
      mv.unit.position.x = lx;
      mv.unit.rotation.y += dt * 4.2;
      mv.x = lx;
      if (mv.cd <= 0 && rangeTo(mv.x, mv.z) < 2.2 && P.pos.y < 2.4) {
        mv.cd = 1.4;
        P.vy = 10.2;
        P.safe = Math.max(P.safe, 0.5);
        sound(210, 0.42, "sine", 860, 0.16);
        announce("CANYON DUST DEVIL   /   SKY LAUNCH", 1.1);
      }
    } else if (mv.kind === "geyser") {
      const cyc = (elapsed + mv.phase) % 5.5;
      const erupt = cyc > 3.2;
      mv.plume.visible = erupt;
      if (erupt) mv.plume.rotation.y += dt * 3.0;
      if (erupt && mv.hitCD <= 0 && P.safe <= 0 && rangeTo(mv.x, mv.z) < 2.15 && P.pos.y < 3.0) {
        mv.hitCD = 1.1;
        P.safe = 0.65;
        damage = 0.7;
        P.hp = Math.max(1, P.hp - 7);
        sound(190, 0.24, "sawtooth", 85, 0.14);
        announce("TOXIC SPORE GEYSER   /   WATCH THE ERUPTION", 1.1);
      }
    } else if (mv.kind === "shutter") {
      mv.y = 0.7 + (Math.sin(elapsed * 1.9 + mv.phase) * 0.5 + 0.5) * 2.2;
      mv.bar.position.y = mv.y;
      mv.field.position.y = mv.y + 0.7;
      if (
        mv.hitCD <= 0 &&
        dashTime <= 0 &&
        P.safe <= 0 &&
        Math.abs(P.pos.z - mv.z) < 0.45 &&
        Math.abs(P.pos.x) < 4.7 &&
        P.pos.y + 1.3 > mv.y
      ) {
        mv.hitCD = 1.0;
        P.safe = 0.65;
        damage = 0.7;
        P.hp = Math.max(1, P.hp - 7);
        sound(740, 0.18, "sawtooth", 240, 0.13);
        announce("CRYO SHUTTER BEAM   /   TIMING, DASH OR HIT HEATER", 1.2);
      }
    } else if (mv.kind === "beam" || mv.kind === "orbitbeam") {
      if (mv.kind === "orbitbeam") {
        mv.angle += dt * mv.spd;
        const lx = mv.cx + Math.cos(mv.angle) * mv.rad,
          lz = mv.cz + Math.sin(mv.angle) * mv.rad;
        mv.unit.position.set(lx, mv.y, lz);
        mv.x = lx;
        mv.z = lz + mv.baseZ;
        const linked = r.targets.find((tg) => tg.mover === mv);
        if (linked) {
          linked.x = mv.x;
          linked.z = mv.z;
        }
      }
      mv.yaw += dt * (mv.kind === "orbitbeam" ? 1.3 : mv.spd);
      mv.arm.rotation.y = mv.yaw;
      if (mv.hitCD <= 0 && dashTime <= 0 && P.safe <= 0 && Math.abs(P.pos.y - mv.y) < 0.85) {
        const dx = P.pos.x - mv.x,
          dz = P.pos.z - mv.z;
        const bx = Math.sin(mv.yaw),
          bz = Math.cos(mv.yaw);
        const along = Math.abs(dx * bx + dz * bz),
          perp = Math.abs(dx * bz - dz * bx);
        if (along > 0.7 && along < mv.len && perp < 0.5) {
          mv.hitCD = 1.0;
          P.safe = 0.65;
          damage = 0.8;
          P.hp = Math.max(1, P.hp - 8);
          sound(860, 0.16, "sawtooth", 310, 0.13);
          announce("ROTATING LASER PRISM   /   JUMP OR SHOOT CORE", 1.2);
        }
      }
    } else if (mv.kind === "pacecar") {
      mv.zLocal += mv.dirZ * mv.speed * dt;
      if (mv.zLocal > mv.maxZ) mv.zLocal = mv.minZ;
      if (mv.zLocal < mv.minZ) mv.zLocal = mv.maxZ;
      mv.unit.position.z = mv.zLocal;
      mv.z = mv.zLocal + mv.baseZ;
      if (
        mv.hitCD <= 0 &&
        dashTime <= 0 &&
        P.safe <= 0 &&
        P.pos.y < 1.35 &&
        Math.abs(P.pos.x - mv.x) < 1.55 &&
        Math.abs(P.pos.z - mv.z) < 2.85
      ) {
        mv.hitCD = 1.2;
        P.safe = 0.75;
        damage = 0.85;
        P.hp = Math.max(1, P.hp - 9);
        P.vy = 5.4;
        sound(140, 0.28, "sawtooth", 60, 0.18);
        announce("LE MANS PACE CAR   /   WATCH THE SPEEDWAY LANES", 1.25);
      }
    }
  }
  // Step Le Mans Turbo Boost Strips
  for (const bs of r.boostStrips || []) {
    bs.cd = Math.max(0, bs.cd - dt);
    if (bs.cd <= 0 && P.pos.y < 0.65 && Math.abs(P.pos.x - bs.x) < 2.4 && Math.abs(P.pos.z - bs.z) < 2.0) {
      bs.cd = 2.8;
      const fwd = V(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
      P.vel.addScaledVector(fwd, 9.5);
      score += 75;
      sound(420, 0.24, "triangle", 1120, 0.14);
      announce("TURBO STRIP   /   SLIPSTREAM IMPULSE +75", 1.1);
    }
  }
  // Allow [X] interact to activate nearby interactive consoles (jammer, heater, makerbench)
  if (wasPressed("interact")) {
    for (const tg of r.targets || []) {
      if (!tg.active || (tg.kind !== "jammer" && tg.kind !== "heater" && tg.kind !== "makerbench")) continue;
      if (rangeTo(tg.x, tg.z) < 3.2 && Math.abs(P.pos.y - tg.y) < 2.0) {
        triggerWorldTarget(tg);
        break;
      }
    }
  }
}

function stepRealm(dt, v) {
  useAbilities(dt, v);
  stepVents(dt);
  stepMines(dt);
  stepWorldGimmicks(dt);
  if (bombTime > 0) {
    if (wasPressed("interact") && laptopDistance() < 3.4) {
      openDesktop();
      return true;
    }
    tickDesktop(dt);
    return state !== "playing";
  }
  activateNodes();
  stepHazards(dt);
  stepPrisms(dt);
  return false;
}

function protocolHUD() {
  const show = chapter() && state === "playing" && !computerOpen;
  $("protocolHud").hidden = !show;
  $("desktop").hidden = !computerOpen;
  if (!show) return;
  const b = agents[0],
    d = region(),
    count = activeRealm().runes.filter((a) => a.base.visible).length;
  const bound = shielded();
  $("bossBar").hidden = b.hp <= 0;
  $("bossName").textContent = d.boss;
  $("bossState").textContent = bound
    ? "Shielded"
    : b.frozen > 0
      ? "Stasis"
      : b.hp < b.max * 0.5
        ? "Phase II"
        : "Phase I";
  $("bossBody").style.width = 100 * clamp(b.hp / b.max) + "%";
  $("bossBody").style.background = bound ? "#7dcfff" : d.color;
  $("order").textContent = bound
    ? nodeTip() + "   ·   " + (d.nodes.length - count) + " / " + d.nodes.length
    : b.hp > 0
      ? "DEFEAT " + d.boss.toUpperCase()
      : "";
  $("prismStatus").hidden = prismClock <= 0;
  $("prismStatus").textContent = "◇ PRISM   " + Math.ceil(prismClock) + "s";
  if ($("worldMutator")) {
    $("worldMutator").hidden = !mutatorLabel;
    $("worldMutator").textContent = mutatorLabel;
  }
  $("abilityG").textContent =
    opened || bombTime ? "OFF" : stasisCD <= 0 ? "STASIS" : Math.ceil(stasisCD) + "s";
  $("abilityV").textContent =
    opened || bombTime ? "OFF" : bombCD <= 0 ? "BOMB" : Math.ceil(bombCD) + "s";
  $("abilityQ").textContent = dashCD <= 0 ? "DASH" : Math.ceil(dashCD) + "s";
  $("abilityG").style.color = stasisCD <= 0 ? "#7dcfff" : "#e0af68";
  $("abilityV").style.color = bombCD <= 0 ? "#f7768e" : "#e0af68";
  $("abilityQ").style.color = dashCD <= 0 ? "#9ece6a" : "#e0af68";
  $("bombAlert").hidden = !(bombTime > 0);
  const challengeLabel = d.laptopTitle || "LOGIC BOMB";
  $("bombAlert").textContent = challengeLabel + "   /   " + clockText(Math.ceil(bombTime));
  if (bombTime > 0) {
    if (laptopDistance() < 3.4) $("marker").style.display = "none";
    $("task").textContent =
      d.laptopMode === "door" || d.laptopMode === "airlock" || d.laptopMode === "dock"
        ? "Unlock blast gate"
        : "Defuse the logic bomb";
    $("hint").textContent = laptopDistance() < 3.4 ? "[X]   OPEN OMARCHY" : "REACH THE LAPTOP";
  } else if (opened && !extractionRoof()) $("task").textContent = "Enter the portal";
}

// Red Siphons display a live crimson tether while repairing a wounded boss.
// Recover a fallen Siphon's prism for a 12-second autonomous pulse companion.
const prismDrops = [],
  prismMat = flat(0xff8ceb, 3.4);
let prismClock = 0,
  prismPulse = 0,
  prismBuddy;

function newPrism(parent) {
  const q = group(parent);
  mesh(q, gemGeo, prismMat, 0, 0, 0, 0.17, 0.41, 0.17);
  hoop(q, white, 0, 0, 0, 0.35, 0.018).rotation.y = 0.6;
  hoop(q, prismMat, 0, 0, 0, 0.35, 0.018).rotation.y = -0.6;
  glow(q, 0xff40ce, 0, 0, 0, 1.73, 1.73, 1.3);
  return q;
}

function resetPrisms() {
  if (!prismBuddy) {
    prismBuddy = newPrism(scene);
    for (let i = 0; i < 2; i++) {
      const q = group(scene);
      newPrism(q);
      disc(q, prismMat, 0, -0.77, 0, 0.73, 0.025);
      stencil(q, prismMat, "PRISM", 0, 0.69, 0, 0.19);
      prismDrops.push(q);
    }
  }
  prismClock = prismPulse = 0;
  prismBuddy.visible = false;
  for (const q of prismDrops) q.visible = false;
}

function dropPrism(a) {
  const q = prismDrops.find((b) => !b.visible);
  if (!q) return;
  q.visible = true;
  q.position.copy(a.p);
  q.position.y = floorHeightAt(a.p.x, a.p.z, a.p.y) + 0.87;
  announce("PRISM DROPPED   /   WALK OVER TO BIND", 1.65);
}

function stepPrisms(dt) {
  const b = agents[0];
  for (const beam of tethers) beam.visible = false;
  let linkIdx = 0;
  for (const a of agents)
    if (a.siphon && a.hp > 0 && a.frozen <= 0 && b.hp > 0 && rangeFrom(a.p, b.p) < 28) {
      const start = a.p.clone().add(V(0, 1.65, 0)),
        end = b.p.clone().add(V(0, 2.55, 0));
      const vec = end.clone().sub(start),
        dist = vec.length();
      if (wallRay(start, vec.clone().normalize(), dist) >= dist - 0.01) {
        const beam = tethers[linkIdx++];
        if (beam) {
          beam.visible = true;
          beam.position.copy(start).lerp(end, 0.5);
          beam.scale.set(1 + 0.35 * Math.sin(elapsed * 12), dist, 1 + 0.35 * Math.sin(elapsed * 12));
          beam.quaternion.setFromUnitVectors(V(0, 1, 0), vec.normalize());
        }
        if (b.hp < b.max) {
          a.linkTimer -= dt;
          if (a.linkTimer <= 0) {
            a.linkTimer = 1.35;
            b.hp = Math.min(b.max, b.hp + 16);
            sparks(end, 6, ruby, 0.72);
          }
        }
      }
    }
  for (const q of prismDrops) {
    if (!q.visible) continue;
    q.rotation.y = Math.atan2(P.pos.x - q.position.x, P.pos.z - q.position.z);
    q.children[0].rotation.y = elapsed * 2;
    if (rangeFrom(q.position, P.pos) < 1.65) {
      q.visible = false;
      prismClock += 12;
      prismPulse = 0;
      announce("PRISM BOUND   /   AUTO PULSE", 1.45);
      sound(415, 0.38, "sine", 1380);
    }
  }
  prismClock = Math.max(0, prismClock - dt);
  prismBuddy.visible = prismClock > 0;
  if (!prismBuddy.visible) return;
  const p = prismBuddy.position;
  p.copy(P.pos).add(
    V(-0.74, 1.43 + Math.sin(elapsed * 4) * 0.063, -1.1).applyAxisAngle(V(0, 1, 0), P.yaw),
  );
  prismBuddy.rotation.y = elapsed * 2;
  prismBuddy.scale.setScalar(0.32);
  prismPulse -= dt;
  if (prismPulse > 0) return;
  let victim,
    goal,
    range = 18;
  for (const a of agents) {
    if (a.hp <= 0 || (a.boss && shielded())) continue;
    const to = a.p.clone().add(V(0, 1.26 * a.o.scale.y, 0)),
      dist = p.distanceTo(to);
    if (dist < range && wallRay(p, to.clone().sub(p).normalize(), dist) >= dist - 0.01) {
      victim = a;
      goal = to;
      range = dist;
    }
  }
  if (victim) {
    prismPulse = 0.75;
    streakFX(p, goal, prismMat, 0.02, 0.17);
    sound(1230, 0.19, "triangle", 320, 0.075);
    impact(victim, goal, false, 42);
  } else prismPulse = 0.12;
}
