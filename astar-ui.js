export function resumenExpansionAStar(steps){return steps.map((s,i)=>({orden:i+1,nodo:s.node,g:s.g,h:s.h,f:s.f}));}
