/** Utilidades SVG independientes del DOM de la aplicación. */
export function obtenerAristasDeRuta(path, edges) {
  const pairs = new Set();
  for (let i=0;i<path.length-1;i++) pairs.add([path[i],path[i+1]].sort().join('|'));
  return edges.filter(([a,b])=>pairs.has([a,b].sort().join('|')));
}
export function normalizarCoordenadas(nodes, width=900, height=540, padding=40) {
  const vals=Object.values(nodes),lats=vals.map(v=>v.lat),lons=vals.map(v=>v.lon);
  const minLat=Math.min(...lats),maxLat=Math.max(...lats),minLon=Math.min(...lons),maxLon=Math.max(...lons);
  return Object.fromEntries(Object.entries(nodes).map(([name,p])=>[name,{x:padding+(p.lon-minLon)/(maxLon-minLon)*(width-padding*2),y:padding+(maxLat-p.lat)/(maxLat-minLat)*(height-padding*2)}]));
}
