const assert = require("node:assert/strict");
const run = require("./runtime.cjs");
function check(code, label) {
  assert.ok(run(code), label);
  console.log("PASS", label);
}
check(
  `
  const signCopy=prints.map(([a,b])=>a+" "+b);
  signCopy[0]==="WE CAN FIX EVERYTHING"&&signCopy[rigs[0][2]]==="INSTALLED IN SECONDS"
  &&new Set(signCopy).size===districts.length&&new Set(rigs.map(r=>r[2])).size===districts.length
`,
  "both opening slogans and eight distinct poster designs",
);
check(
  `
  const sheet=signage.uniforms.sheet.value;
  sheet===linen.uniforms.sheet.value&&sheet.generateMipmaps&&linen.uniforms.clock===tick&&
  sheet.image.width===sheetWidth&&sheet.image.height===sheetHeight
`,
  "flags and displays share a mipmapped print texture and animation clock",
);
check(
  `
  const jumpingHeight=1.86+4.55**2/(2*14); // player height + maximum rise
  const faces=roofs.map(roof=>[signage,linen].map(mat=>roof.getObjectByProperty("material",mat)));
  faces.every((pair,i)=>pair.every((o,k)=>{
    if(!o)return false;
    const uv=o.geometry.attributes.uv;
    const c=printCell(k?rigs[i][2]:i,Boolean(k));
    for(let j=0;j<uv.count;j++){
      const x=uv.getX(j)*sheetWidth,y=(1-uv.getY(j))*sheetHeight;
      if(x<=c.x||x>=c.x+c.w||y<=c.y||y>=c.y+c.h)return false;
    }
    o.updateWorldMatrix(true,false);
    return new T.Box3().setFromObject(o).min.y>jumpingHeight+.05;
  }))
`,
  "each roof has a correctly mapped gate display and overhead fabric banner",
);
check(
  `
  startRound();draw(.016);
  const origin=eyes();
  function visibleText(o,x,y){
    const {width:w,height:h}=o.geometry.parameters;
    const p=o.localToWorld(V((x-.5)*w,(.5-y)*h,0));
    const d=p.clone().sub(origin), limit=d.length();
    const screen=p.project(camera);
    return Math.abs(screen.x)<.96&&Math.abs(screen.y)<.94&&screen.z<1&&wallRay(origin,d.normalize(),limit)===limit;
  }
  faces[0].every((o,k)=>(k?[.55,.89]:[.09,.87]).every(y=>(k?[.05,.95]:[.34,.97]).every(x=>visibleText(o,x,y))))
`,
  "both slogans fit the default campaign view clear of cover",
);

if (process.argv.includes("--preview")) {
  // Export the actual game art in reading order. The game stores rows bottom-up for GL.
  const { writeFileSync } = require("node:fs"),
    { join } = require("node:path");
  const { deflateSync, crc32 } = require("node:zlib");
  const { data, width, height } = run("signage.uniforms.sheet.value.image");
  const gap = 24,
    w = width / 4,
    h = height / 4,
    cols = 4;
  const outW = width + 5 * gap,
    outH = h * 2 + 3 * gap,
    stride = 1 + 4 * outW;
  const rows = Buffer.alloc(stride * outH);
  for (let y = 0; y < outH; y++) {
    const row = y * stride + 1;
    rows.fill(Buffer.from([31, 39, 54, 255]), row, row + 4 * outW);
    for (let i = 0; i < 8; i++) {
      const py = y - gap - Math.floor(i / cols) * (h + gap);
      if (py < 0 || py >= h) continue;
      const from = 4 * ((height / 2 - 1 - Math.floor(i / cols) * h - py) * width + (i % cols) * w);
      rows.set(data.subarray(from, from + 4 * w), row + 4 * (gap + (i % cols) * (w + gap)));
    }
  }
  function u32(n) {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(n);
    return b;
  }
  function chunk(name, bytes) {
    const payload = Buffer.concat([Buffer.from(name), bytes]);
    return Buffer.concat([u32(bytes.length), payload, u32(crc32(payload))]);
  }
  const file = Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", Buffer.concat([u32(outW), u32(outH), Buffer.from([8, 6, 0, 0, 0])])),
    chunk("IDAT", deflateSync(rows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  writeFileSync(join(__dirname, "../previews/Poster-Series.png"), file);
}
