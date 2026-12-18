export function crearMatrizDesdeArcos(nodes, edges, dirigido=true) {
  const m=nodes.map((_,i)=>nodes.map((_,j)=>i===j?0:Infinity));
  for(const {from,to,w} of edges){const i=nodes.indexOf(from),j=nodes.indexOf(to);if(i<0||j<0)continue;m[i][j]=Math.min(m[i][j],w);if(!dirigido)m[j][i]=Math.min(m[j][i],w);}
  return m;
}
export function celdasMejoradas(changes){return new Set(changes.map(({i,j})=>`${i}:${j}`));}
