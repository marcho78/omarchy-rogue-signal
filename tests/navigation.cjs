// Grid navigation for test players in both campaigns.
module.exports = `
  function route(goal){
    const z0=roofZ(level),first=[Math.round(P.pos.x),Math.round(P.pos.z-z0),null];
    const queue=[first],seen=new Set(),nearby=walls.filter(w=>Math.abs(w.z-z0)<24);
    let best=first,dist=Infinity;
    for(let i=0;i<queue.length;i++){
      const node=queue[i],[x,z]=node;
      const d=Math.hypot(x-goal.x,z+z0-goal.z);
      if(d<dist){dist=d;best=node}
      if(d<.78)break;
      for(const [dx,dz] of [[0,-1],[1,0],[-1,0],[0,1]]){
        const a=x+dx,b=z+dz,id=a+b*64;
        if(Math.abs(a)>21||b>22||b< -20||seen.has(id))continue;
        seen.add(id);
        if(!nearby.some(w=>Math.abs(a-w.x)<w.w/2+.45&&Math.abs(b+z0-w.z)<w.d/2+.45))
          queue.push([a,b,node]);
      }
    }
    const path=[];while(best[2]){path.push(V(best[0],0,best[1]+z0));best=best[2]}
    return path.reverse();
  }
`;
