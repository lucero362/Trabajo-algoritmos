export function textoEstadoDijkstra(node,updates){return updates.length?`Se fija ${node}. ${updates.join('; ')}.`:`Se fija ${node}. No se producen mejoras en sus vecinos.`;}
