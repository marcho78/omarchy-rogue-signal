const run = require("./runtime.cjs"),
  assert = require("node:assert/strict");
const results = run(`
  startRound();
  const results=[];
  for(let roof=0;roof<districts.length;roof++){
    P.pos.set(0,0,roofZ(roof)+12);enter(roof);
    let drift=0,stretch=0,peakSpeed=0,minSpacing=Infinity,steps=0;
    for(let i=0;i<18*120;i++){
      // Let every agent run for 18 seconds without ending this measurement early.
      P.hp=100;update(STEP);
      for(const a of agents){
        const g=a.gait;
        peakSpeed=Math.max(peakSpeed,g.velocity.length());
        minSpacing=Math.min(minSpacing,g.legs[1].boot.position.x-g.legs[0].boot.position.x);
        for(const leg of g.legs){
          const point=leg.boot.getWorldPosition(V());
          stretch=Math.max(stretch,leg.thigh.scale.y,leg.shin.scale.y);
          if(g.swing!==leg&&leg.previousPlant){
            drift=Math.max(drift,point.distanceTo(leg.previousPlant));
          }
          if(g.swing!==leg&&!leg.previousPlant)steps++;
          leg.previousPlant=g.swing===leg?null:point;
        }
      }
    }
    results.push({roof,drift,stretch,peakSpeed,minSpacing,steps})
  }
  results
`);
for (const record of results) {
  assert.ok(record.drift < 1e-7 && record.steps > 100, JSON.stringify(record));
  assert.ok(
    record.peakSpeed < 2.33 && record.stretch < 1.05 && record.minSpacing > 0,
    JSON.stringify(record),
  );
  console.log(
    "PASS",
    "Roof",
    record.roof + 1,
    record.steps,
    "foot placements with stable ground contact and bounded speed",
  );
}
