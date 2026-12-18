export const CIUDADES = {
  Tumbes: { lat: -3.57, lon: -80.45 }, Talara: { lat: -4.58, lon: -81.27 },
  Paita: { lat: -5.09, lon: -81.11 }, Sullana: { lat: -4.90, lon: -80.69 },
  Piura: { lat: -5.19, lon: -80.63 }, Olmos: { lat: -5.99, lon: -79.74 },
  Chiclayo: { lat: -6.77, lon: -79.84 }, Trujillo: { lat: -8.11, lon: -79.03 },
  Chimbote: { lat: -9.08, lon: -78.58 }
};
export const TRAMOS = [
  ['Tumbes','Talara',175], ['Tumbes','Sullana',245], ['Talara','Sullana',85],
  ['Sullana','Paita',55], ['Sullana','Piura',38], ['Piura','Paita',57],
  ['Piura','Olmos',150], ['Piura','Chiclayo',215], ['Olmos','Chiclayo',105],
  ['Chiclayo','Trujillo',210], ['Trujillo','Chimbote',130]
];
export const RED = Object.fromEntries(Object.keys(CIUDADES).map(n => [n, []]));
for (const [a,b,w] of TRAMOS) { RED[a].push({to:b,w}); RED[b].push({to:a,w}); }
export const ARCOS_NETOS = [
  ['Paita','Piura',6], ['Piura','Chiclayo',21], ['Piura','Olmos',25],
  ['Olmos','Chiclayo',-12], ['Chiclayo','Trujillo',20], ['Trujillo','Chimbote',13],
  ['Chimbote','Trujillo',-5], ['Trujillo','Chiclayo',-3]
].map(([from,to,w])=>({from,to,w}));
export const NODOS_FW = ['Paita','Piura','Olmos','Chiclayo','Trujillo'];
export const MATRIZ_INICIAL = [
  [0,57,Infinity,Infinity,Infinity], [57,0,150,215,Infinity],
  [Infinity,150,0,105,Infinity], [Infinity,215,105,0,210],
  [Infinity,Infinity,Infinity,210,0]
];
export const MATRIZ_FINAL = [
  [0,57,207,272,482], [57,0,150,215,425],
  [207,150,0,105,315], [272,215,105,0,210],
  [482,425,315,210,0]
];
export const ARCOS_FW_NETOS = [
  ['Piura','Olmos',15],['Piura','Chiclayo',21],['Olmos','Chiclayo',10],
  ['Chiclayo','Trujillo',20],['Trujillo','Chiclayo',-3],['Chiclayo','Olmos',-4],['Trujillo','Piura',30]
];
