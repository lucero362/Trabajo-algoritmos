export function dijkstra(graph, start, goal = null) {
  const dist = Object.fromEntries(Object.keys(graph).map(v => [v, Infinity]));
  const prev = {}, visited = new Set(), order = [], updates = [];
  dist[start] = 0;
  const queue = [{node:start, distance:0}];
  while (queue.length) {
    queue.sort((a,b)=>a.distance-b.distance);
    const cur = queue.shift();
    if (visited.has(cur.node) || cur.distance !== dist[cur.node]) continue;
    visited.add(cur.node); order.push({node:cur.node,distance:cur.distance});
    if (goal && cur.node === goal) break;
    for (const edge of graph[cur.node]) {
      if (visited.has(edge.to)) continue;
      const candidate = dist[cur.node] + edge.w;
      if (candidate < dist[edge.to]) {
        const before = dist[edge.to]; dist[edge.to] = candidate; prev[edge.to] = cur.node;
        queue.push({node:edge.to,distance:candidate});
        updates.push({from:cur.node,to:edge.to,before,after:candidate});
      }
    }
  }
  return {dist,prev,order,updates,path:goal?reconstruct(prev,start,goal):null, cost:goal?dist[goal]:null, examined: Object.values(graph).reduce((s,a)=>s+a.length,0)};
}
export function reconstruct(prev,start,end) {
  if (start===end) return [start];
  if (!prev[end]) return [];
  const path=[end]; let cur=end;
  while(cur!==start){cur=prev[cur]; if(!cur)return []; path.unshift(cur);}
  return path;
}
