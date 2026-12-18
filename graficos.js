/** Normaliza series para gráficas SVG/CSS; no altera los datos originales. */
export function normalizarSerie(rows, keys) {
  const max=Math.max(1,...rows.flatMap(row=>keys.map(key=>Number(row[key])||0)));
  return rows.map(row=>({label:String(row.n),values:Object.fromEntries(keys.map(key=>[key,{value:Number(row[key])||0,percent:(Number(row[key])||0)/max*100}]))}));
}
