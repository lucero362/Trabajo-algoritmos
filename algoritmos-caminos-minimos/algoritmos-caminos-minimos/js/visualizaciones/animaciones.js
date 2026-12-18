/** Controlador reutilizable para avanzar o retroceder por una secuencia de estados. */
export function crearControlDePasos(total, onStep) {
  let index=0,timer=null;
  const go=value=>{index=Math.max(0,Math.min(total-1,value));onStep(index);return index;};
  return {next:()=>go(index+1),previous:()=>go(index-1),reset:()=>go(0),pause:()=>{if(timer)clearInterval(timer);timer=null;},play:(delay=800)=>{if(timer)return;timer=setInterval(()=>{if(index>=total-1){clearInterval(timer);timer=null;}else go(index+1);},delay);},get index(){return index;}};
}
