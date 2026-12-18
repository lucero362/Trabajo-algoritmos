import { reconstruct } from './dijkstra.js';
const R=6371;
export function haversine(a,b){const rad=x=>x*Math.PI/180, dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon);const q=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return 2*R*Math.asin(Math.sqrt(q));}
export function aStar(graph,coords,start,goal){
  const g=Object.fromEntries(Object.keys(graph).map(n=>[n,Infinity])),prev={},open=new Set([start]),closed=new Set(),steps=[];
  g[start]=0;
  while(open.size){
    const current=[...open].sort((a,b)=>(g[a]+haversine(coords[a],coords[goal]))-(g[b]+haversine(coords[b],coords[goal])))[0];
    open.delete(current); closed.add(current);
    steps.push({node:current,g:g[current],h:haversine(coords[current],coords[goal]),f:g[current]+haversine(coords[current],coords[goal]),open:[...open],closed:[...closed]});
    if(current===goal) return {path:reconstruct(prev,start,goal),cost:g[goal],expanded:closed.size,steps,prev};
    for(const e of graph[current]){const tentative=g[current]+e.w;if(tentative<g[e.to]){g[e.to]=tentative;prev[e.to]=current;open.add(e.to);}}
  }
  return {path:[],cost:Infinity,expanded:closed.size,steps,prev};
}
