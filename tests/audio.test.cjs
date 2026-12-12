// Exercise the real synthesizers from index.html, with just the output device replaced.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const run = require("./runtime.cjs");
function check(expr, name) {
  assert.ok(run(expr), name);
  console.log("PASS", name);
}
run(`
  const made=[];
  let now=0;
  const output={};
  _audio={
   currentTime:0, state:'running',destination:output,
   resume(){},
   createBuffer(channels,n,rate){
     const data=Array.from({length:channels},()=>new Float32Array(n));
     return {rate,data,getChannelData:i=>data[i]};
   },
   createBufferSource(){
     const src={playbackRate:{value:1},connect(next){this.next=next;return next},start(){made.push(this)},stop(at){this.stopAt=at}};
     return src;
   },
   createStereoPanner(){return {pan:{value:0},connect(){}}},
   createGain(){return {connect(next){this.next=next;return next},gain:{value:1,setTargetAtTime(v){this.value=v}}}}
  };
  show("playing");updateMusic();
  const scoreBuffer=musicSource.buffer;
  const rms=samples=>Math.sqrt(samples.reduce((v,n)=>v+n*n,0)/samples.length);
`);
check(
  "made.length===1&&musicSource.loop&&musicBus.gain.value>0&&scoreBuffer.data[0].length===Math.round(16*4*60/144*musicRate)",
  "a single 16-bar stereo loop plays",
);
check(
  "scoreBuffer.data.every(v=>rms(v)>.17&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<1))",
  "music signal is audible and bounded",
);
check('show("paused");updateMusic();musicBus.gain.value===0', "pause fades music");
check(
  'show("playing");updateMusic();musicBus.gain.value>0&&made.length===1',
  "resume reuses the same loop",
);
check(
  'emit("keydown",{code:"KeyN"});musicBus.gain.value===0&&saved.get("music",true)===false&&!_muted',
  "independent music toggle",
);
check(
  "for(let i=0;i<5;i++){shots=i;playPulse()}made.length===6&&new Set(made.slice(1).map(s=>s.buffer)).size===5",
  "five pulse variations still play with music disabled",
);
check(
  "toggleMusic();_muted=true;updateMusic();playPulse();made.length===6&&musicBus.gain.value===0",
  "master mute covers music and effects",
);
check(
  '_muted=false;updateMusic();show("over");updateMusic();musicBus.gain.value===0',
  "mission end fades music",
);
check(
  `
const mix=scoreBuffer.data.map((track,c)=>{
 const result=track.slice(0,musicRate*8).map(s=>s*.3);
 for(let j=0;j<62;j++){
   const start=Math.round((.25+13*j/120)*musicRate),sound=shotBank[j%5].data[c];
   for(let i=0;i<Math.floor(sound.length*musicRate/shotRate);i++)result[start+i]+=sound[Math.floor(i*shotRate/musicRate)]*.525;
 }
 return result
});
mix.every(track=>track.every(sample=>Math.abs(sample)<1)&&rms(track)>.13)
`,
  "sustained effects plus music stay below clipping in the reference mix",
);
check(
  `
show('playing');level=0;updateMusic();
const scores=[scoreBuffer.data];let crossfades=0;
for(let i=1;i<zones.length;i++){
  const previous=musicSource,bus=musicBus;
  level=i;updateMusic();
  if(bus.gain.value===0&&previous.stopAt>0&&musicBus.gain.value>0&&musicSource.loop)crossfades++;
  scores.push(musicSource.buffer.data);
}
crossfades===zones.length-1&&new Set(scores.map(s=>s[0].length)).size===zones.length&&scores.every(s=>s.every(t=>rms(t)>.16&&t.every(n=>Math.abs(n)<1)))
`,
  "all twelve scores are distinct and each transition retires the old loop",
);
check(
  `
const fired=made.length;
P.yaw=0;playAgentReport({id:1,heavy:0},V(-6,1,8));playAgentReport({id:1,heavy:1},V(7,1,6));
const normal=made[fired],warden=made[fired+1];
normal.next.next.pan.value<0&&warden.next.next.pan.value>0&&warden.buffer.data[0].length>normal.buffer.data[0].length&&rms(normal.buffer.data[0])>.05&&rms(warden.buffer.data[0])>.05
`,
  "android and Warden reports differ in duration and pan to opposite sides",
);
check(
  "_muted=true;playAgentReport({id:1,heavy:0},V(1,1,1));made.length===fired+2",
  "mute silences agent shots",
);
check(
  `
  _muted=false;show("paused");setPanel("settings");$("audioTab").click();$("listen").click();
  previewMusic&&playingTrack===zones.length-1&&musicBus.gain.value===.3
`,
  "audio preview plays the active map track while paused",
);
check(
  `
  applyRange("musicVolume",40);applyRange("effects",35);
  Math.abs(musicBus.gain.value-.12)<.001&&effectsBus.gain.value===.35
`,
  "volume sliders change separate music and effects gains",
);
check(
  `
  $("gameplayTab").click();!previewMusic&&musicBus.gain.value===0&&effectsBus.gain.value===.35
`,
  "leaving Audio stops the preview",
);
check(
  `
  $("master").click();effectsBus.gain.value===0&&musicBus.gain.value===0&&$("listen").disabled
`,
  "master switch silences both channels",
);
if (process.argv.includes("--preview")) {
  const path = require("node:path");
  // Write stereo 16-bit PCM straight from the synthesized buffers.
  function save(name, tracks, rate) {
    const bytes = tracks[0].length * 4;
    const buf = Buffer.alloc(44 + bytes);
    buf.write("RIFF", 0);
    buf.writeUInt32LE(bytes + 36, 4);
    buf.write("WAVEfmt ", 8);
    buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(2, 22);
    buf.writeUInt32LE(rate, 24);
    buf.writeUInt32LE(rate * 4, 28);
    buf.writeUInt16LE(4, 32);
    buf.writeUInt16LE(16, 34);
    buf.write("data", 36);
    buf.writeUInt32LE(bytes, 40);
    tracks.forEach((samples, c) =>
      samples.forEach((x, i) => buf.writeInt16LE(Math.round(x * 32767), 44 + i * 4 + 2 * c)),
    );
    fs.writeFileSync(path.join(__dirname, "../previews/", name + ".wav"), buf);
  }
  save(
    "Rooftop-Sampler",
    run(`[0,1].map(channel=>{
    const cityTracks=scores.slice(0,districts.length);
    const n=4*musicRate,out=new Float32Array(n*cityTracks.length);
    cityTracks.forEach((stereo,k)=>{
      const samples=stereo[channel];
      const start=Math.round(samples.length*.5);
      for(let i=0;i<n;i++)out[k*n+i]=samples[start+i]*.7*Math.min(1,i/368,(n-i-1)/3900);
    });
    return out;
  })`),
    run("musicRate"),
  );
  save(
    "Robot-Fire",
    run(`[0,1].map(channel=>{
    const out=new Float32Array(shotRate*5);
    for(const [t,heavy,pan] of [[.15,0,-.42],[.48,0,-.29],[1.4,0,.52],[2.22,1,.16],[3.44,1,-.19]]){
      const source=agentReport(heavy,Math.floor(t)%3);
      const rate=heavy?.86:1.06;
      for(let i=0;i<Math.floor(source.length/rate);i++)out[Math.round(t*shotRate)+i]+=source[Math.floor(i*rate)]*(heavy?.62:.51)*(1+(channel?pan:-pan))
    }
    return out;
  })`),
    run("shotRate"),
  );
  save("Night-Shift", run("scoreBuffer.data.map(t=>t.map(n=>n*.65))"), run("musicRate"));
  save(
    "VOLT-24",
    run(`[0,1].map(c=>{
    const t=new Float32Array(shotRate*3);
    [.08,1.04,1.15,1.26,1.37,1.48,1.59,1.70,1.81].forEach((time,j)=>{
      const s=shotBank[j%5].data[c],start=Math.floor(time*shotRate);
      s.forEach((x,i)=>t[start+i]+=x*.58)
    });
    return t
  })`),
    run("shotRate"),
  );
}
