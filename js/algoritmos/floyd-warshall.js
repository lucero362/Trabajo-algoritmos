export function floydWarshall(initial){
  const d=initial.map(r=>r.slice()),n=d.length,iterations=[];
  for(let k=0;k<n;k++){
    const changes=[];
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      if(d[i][k]!==Infinity&&d[k][j]!==Infinity){const v=d[i][k]+d[k][j];if(v<d[i][j]){changes.push({i,j,before:d[i][j],after:v});d[i][j]=v;}}
    }
    iterations.push({k,matrix:d.map(r=>r.slice()),changes});
  }
  return {matrix:d,iterations,hasNegativeCycle:d.some((r,i)=>r[i]<0)};
}
