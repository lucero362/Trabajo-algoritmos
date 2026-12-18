export function bellmanFord(nodes, edges, start) {
  const dist=Object.fromEntries(nodes.map(n=>[n,Infinity])), prev={}, passes=[]; dist[start]=0;
  for(let i=1;i<nodes.length;i++){
    const changes=[];
    for(const e of edges){ if(dist[e.from]!==Infinity && dist[e.from]+e.w<dist[e.to]){
      const before=dist[e.to]; dist[e.to]=dist[e.from]+e.w; prev[e.to]=e.from;
      changes.push({from:e.from,to:e.to,before,after:dist[e.to],weight:e.w});
    }}
    passes.push({pass:i,changes,dist:{...dist}}); if(!changes.length)break;
  }
  const cycleEdge=edges.find(e=>dist[e.from]!==Infinity && dist[e.from]+e.w<dist[e.to]);
  return {dist,prev,passes,hasNegativeCycle:!!cycleEdge,cycleEdge};
}
