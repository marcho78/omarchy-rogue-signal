// 3D-elevation-aware grid navigation for test players in all campaigns (follows multi-room doorways & sloped ramps).
module.exports = `
  function route(goal){
    const z0=roofZ(level),hw=arenaHalfW(),hd=arenaHalfD(),gy=goal.y||0;
    const y0=chapter()?floorHeightAt(P.pos.x,P.pos.z,P.pos.y):0;
    const first=[Math.round(P.pos.x),Math.round(P.pos.z-z0),y0,null];
    const queue=[first],seen=new Set([first[0]+first[1]*256+Math.round(y0*3)*65536]),nearby=walls.filter(w=>Math.abs(w.z-z0)<hd+4);
    let best=first,dist=Infinity;
    for(let i=0;i<queue.length;i++){
      const node=queue[i],[x,z,y]=node;
      const d=Math.hypot(x-goal.x,z+z0-goal.z)+Math.abs(y-gy)*2.2;
      if(d<dist){dist=d;best=node}
      if(d<.82)break;
      for(const [dx,dz] of [[0,-1],[1,0],[-1,0],[0,1]]){
        const a=x+dx,b=z+dz;
        if(Math.abs(a)>hw-1||b>hd+1||b<-hd)continue;
        const ny=chapter()?floorHeightAt(a,b+z0,y):0;
        const id=a+b*256+Math.round(ny*3)*65536;
        if(seen.has(id))continue;
        if(nearby.some(w=>ny+.55<w.h&&ny+1.62>(w.y0||0)&&Math.abs(a-w.x)<w.w/2+.45&&Math.abs(b+z0-w.z)<w.d/2+.45))continue;
        seen.add(id);
        queue.push([a,b,ny,node]);
      }
    }
    const path=[];while(best[3]){path.push(V(best[0],best[2],best[1]+z0));best=best[3]}
    return path.reverse();
  }
`;
