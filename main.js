import {CIUDADES,TRAMOS,RED,ARCOS_NETOS,NODOS_FW,MATRIZ_INICIAL,MATRIZ_FINAL,ARCOS_FW_NETOS} from './datos/red-transporte.js';
import {dijkstra} from './algoritmos/dijkstra.js';
import {bellmanFord} from './algoritmos/bellman-ford.js';
import {aStar} from './algoritmos/astar.js';
import {floydWarshall} from './algoritmos/floyd-warshall.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fmt=n=>Number.isFinite(n)?String(n):'∞';
const cityNames=Object.keys(CIUDADES);

// Navegación y apariencia
$('#menuToggle').addEventListener('click',()=>$('#nav').classList.toggle('open'));
$$('#nav a').forEach(a=>a.addEventListener('click',()=>$('#nav').classList.remove('open')));
$('#themeToggle').addEventListener('click',()=>{document.body.classList.toggle('dark');$('#themeToggle').textContent=document.body.classList.contains('dark')?'☀':'☾';});

// Grafo SVG: disposición esquemática, pesos y topología exactos del informe.
const xy={Tumbes:[100,65],Talara:[255,120],Sullana:[330,235],Paita:[505,320],Piura:[485,205],Olmos:[620,170],Chiclayo:[715,290],Trujillo:[790,410],Chimbote:[635,475]};
function renderGraph(path=[],explored=[]){
 const svg=$('#networkSvg');svg.innerHTML='';const ns='http://www.w3.org/2000/svg';
 const add=(tag,attrs,parent=svg)=>{const e=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));parent.append(e);return e;};
 for(const [a,b,w] of TRAMOS){const [x1,y1]=xy[a],[x2,y2]=xy[b],active=path.includes(a)&&path.includes(b)&&Math.abs(path.indexOf(a)-path.indexOf(b))===1,seen=explored.includes(a)||explored.includes(b);add('line',{x1,y1,x2,y2,class:`map-edge${active?' active':''}${!active&&seen?' explored':''}`});const t=add('text',{x:(x1+x2)/2+5,y:(y1+y2)/2-7,class:'edge-label','text-anchor':'middle'});t.textContent=`${w} km`;}
 for(const name of cityNames){const [x,y]=xy[name],g=add('g',{class:`map-node${path.includes(name)?' active':''}`});add('circle',{cx:x,cy:y,r:10},g);const t=add('text',{x:x+14,y:y-12});t.textContent=name;}
}
function fillSelects(){for(const id of ['origin','destination']){$(`#${id}`).innerHTML=cityNames.map(n=>`<option value="${n}">${n}</option>`).join('');}$('#origin').value='Paita';$('#destination').value='Trujillo';}
fillSelects();renderGraph();
let currentPath=['Paita','Piura','Chiclayo','Trujillo'];
function calculateRoute(){const start=$('#origin').value,end=$('#destination').value,alg=$('#algorithm').value;let result;
 if(alg==='dijkstra')result=dijkstra(RED,start,end);else result=aStar(RED,CIUDADES,start,end);
 currentPath=result.path||[];renderGraph(currentPath,result.order?.map(x=>x.node)||result.steps?.map(x=>x.node)||[]);
 $('#routePath').textContent=currentPath.length?currentPath.join(' → '):'No existe una ruta';$('#routeCost').textContent=fmt(result.cost);$('#routeInfo').textContent=alg==='dijkstra'?'Ruta óptima · Dijkstra':`Ruta óptima · A* · ${result.expanded} nodos expandidos`;
 $('#routeSteps').textContent=alg==='dijkstra'?`Nodos fijados: ${result.order.map(x=>x.node).join(' · ')}. Se examinan hasta 22 aristas dirigidas en la red completa.`:`Orden de expansión: ${result.steps.map(x=>x.node).join(' · ')}. A* prioriza el menor valor f(n) = g(n) + h(n).`;
}
$('#calculate').addEventListener('click',calculateRoute);$('#origin').addEventListener('change',calculateRoute);$('#destination').addEventListener('change',calculateRoute);$('#algorithm').addEventListener('change',calculateRoute);
$('#resetRoute').addEventListener('click',()=>{currentPath=[];renderGraph();$('#routePath').textContent='Selecciona origen y destino';$('#routeCost').textContent='—';$('#routeInfo').textContent='Simulación reiniciada';$('#routeSteps').textContent='La red volvió a su estado inicial.';});
$('#animateRoute').addEventListener('click',()=>{let i=0;const nodes=[...currentPath];if(!nodes.length)return;const tick=()=>{renderGraph(nodes.slice(0,Math.min(i+1,nodes.length)));i++;if(i<nodes.length)setTimeout(tick,430);else renderGraph(nodes);};tick();});

// Pestañas de los algoritmos
$$('.algo-tab').forEach(btn=>btn.addEventListener('click',()=>{$$('.algo-tab').forEach(b=>b.classList.toggle('active',b===btn));$$('.algo-content').forEach(p=>p.classList.toggle('active',p.id===`panel-${btn.dataset.tab}`));}));

// Dijkstra: instantáneas reales tras cada extracción del mínimo.
function dijkstraTrace(start){const dist=Object.fromEntries(cityNames.map(n=>[n,Infinity])),done=new Set(),trace=[];dist[start]=0;const q=[{n:start,d:0}];trace.push({node:'Inicio',dist:{...dist},updates:[]});while(q.length){q.sort((a,b)=>a.d-b.d);const cur=q.shift();if(done.has(cur.n)||cur.d!==dist[cur.n])continue;done.add(cur.n);const changes=[];for(const e of RED[cur.n])if(!done.has(e.to)&&dist[cur.n]+e.w<dist[e.to]){const old=dist[e.to];dist[e.to]=dist[cur.n]+e.w;q.push({n:e.to,d:dist[e.to]});changes.push(`${e.to}: ${fmt(old)} → ${dist[e.to]}`);}trace.push({node:cur.n,dist:{...dist},updates:changes});}return trace;}
const dTrace=dijkstraTrace('Paita');let dStep=0;
function showDijkstra(){const s=dTrace[dStep];$('#dijkstraStatus').textContent=`Paso ${dStep} de ${dTrace.length-1} · ${s.node}`;$('#dijkstraTable').innerHTML=cityNames.map(n=>`<div class="distance-cell ${s.updates.some(u=>u.startsWith(n+':'))?'changed':''}"><span>${n}</span><b>${fmt(s.dist[n])}</b></div>`).join('');$('#dijkstraExplain').textContent=dStep===0?'Paita comienza con distancia 0; las demás ciudades están a infinito.':s.updates.length?`Se fija ${s.node}. Actualizaciones: ${s.updates.join('; ')}.`:`Se fija ${s.node}. No se producen mejoras en sus vecinos.`;}
function moveDijkstra(v){dStep=Math.max(0,Math.min(dTrace.length-1,dStep+v));showDijkstra();}
$('#dijkstraNext').onclick=()=>moveDijkstra(1);$('#dijkstraPrev').onclick=()=>moveDijkstra(-1);$('#dijkstraReset').onclick=()=>{dStep=0;showDijkstra();};
let dTimer=null;$('#dijkstraPlay').onclick=()=>{if(dTimer){clearInterval(dTimer);dTimer=null;$('#dijkstraPlay').textContent='▶ Reproducir';return;}$('#dijkstraPlay').textContent='Ⅱ Pausar';dTimer=setInterval(()=>{if(dStep>=dTrace.length-1){clearInterval(dTimer);dTimer=null;$('#dijkstraPlay').textContent='▶ Reproducir';return;}moveDijkstra(1);},900);};showDijkstra();

// Bellman-Ford: pasadas calculadas desde el arreglo de arcos netos del informe.
const bfOrder=[['Chimbote','Trujillo'],['Trujillo','Chiclayo'],['Trujillo','Chimbote'],['Chiclayo','Trujillo'],['Olmos','Chiclayo'],['Piura','Chiclayo'],['Piura','Olmos'],['Paita','Piura']];
const makeBFEdges=()=>bfOrder.map(([from,to])=>({...ARCOS_NETOS.find(e=>e.from===from&&e.to===to)}));
let bfEdges=makeBFEdges(),bfTrace, bfStep=0;
function prepareBF(){bfTrace=bellmanFord(cityNames,bfEdges,'Paita');bfStep=0;showBF();}
function showBF(){const s=bfTrace.passes[Math.max(0,Math.min(bfStep-1,bfTrace.passes.length-1))];const dist=bfStep===0?Object.fromEntries(cityNames.map(n=>[n,n==='Paita'?0:Infinity])):bfTrace.dist;$('#bellmanStatus').textContent=bfStep===0?'Inicialización · Paita = 0':bfStep<=bfTrace.passes.length?`Pasada ${bfStep} de ${bfTrace.passes.length}`:`Pasada ${bfTrace.passes.length+1} · Verificación de ciclo negativo`;const relevant=['Paita','Piura','Olmos','Chiclayo','Trujillo','Chimbote'];$('#bellmanTable').innerHTML=relevant.map(n=>`<div class="distance-cell ${bfStep>0&&bfStep<=bfTrace.passes.length&&s?.changes.some(c=>c.to===n)?'changed':''}"><span>${n}</span><b>${fmt(dist[n])}</b></div>`).join('');if(bfStep===0)$('#bellmanExplain').textContent='Distancias iniciales. La primera pasada comenzará a relajar los ocho arcos.';else if(bfStep<=bfTrace.passes.length)$('#bellmanExplain').textContent=s?.changes.length?`Mejoras: ${s.changes.map(c=>`${c.to} ${fmt(c.before)} → ${c.after}`).join('; ')}.`:'No hubo cambios en esta pasada; se puede terminar anticipadamente.';else $('#bellmanExplain').textContent=bfTrace.hasNegativeCycle?'La verificación encuentra una arista que todavía puede relajarse. Existe un ciclo negativo alcanzable.':'La pasada adicional no encuentra mejoras: no hay ciclos negativos alcanzables desde Paita.';}
$('#bellmanNext').onclick=()=>{bfStep=Math.min(bfTrace.passes.length+1,bfStep+1);showBF();};$('#bellmanPrev').onclick=()=>{bfStep=Math.max(0,bfStep-1);showBF();};$('#bellmanReset').onclick=()=>{bfEdges=makeBFEdges();prepareBF();};
$('#bellmanNegative').onclick=()=>{bfEdges=makeBFEdges().map(e=>({...e,w:e.from==='Chimbote'&&e.to==='Trujillo'?-15:e.w}));prepareBF();$('#bellmanExplain').textContent='Arco Chimbote → Trujillo = −15. Avanza hasta la pasada de verificación para detectar el ciclo Trujillo → Chimbote → Trujillo (costo −2).';};prepareBF();

// A*: pasos con g, h y f calculados mediante Haversine.
$('#astarRun').onclick=()=>{const r=aStar(RED,CIUDADES,'Paita','Trujillo');$('#astarSteps').innerHTML=r.steps.map((s,i)=>`<div class="astar-step"><b>${i+1}. ${s.node}</b>g=${s.g.toFixed(0)} · h=${s.h.toFixed(0)} · f=${s.f.toFixed(0)}</div>`).join('');$('#astarExpanded').textContent=r.expanded;$('#astarCost').textContent=`${r.cost} km`;};

// Floyd-Warshall: cinco intermediarios y resaltado de las celdas mejoradas.
let fw=floydWarshall(MATRIZ_INICIAL),fwStep=0,fwBase=MATRIZ_INICIAL.map(r=>r.slice());
function drawMatrix(matrix,changes=[]){const changed=new Set(changes.map(c=>`${c.i}-${c.j}`));$('#floydMatrix').innerHTML=`<table class="matrix"><thead><tr><th></th>${NODOS_FW.map(n=>`<th>${n}</th>`).join('')}</tr></thead><tbody>${matrix.map((row,i)=>`<tr><th>${NODOS_FW[i]}</th>${row.map((v,j)=>`<td class="${changed.has(`${i}-${j}`)?'improved':''}">${fmt(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;}
function showFW(){const matrix=fwStep===0?fwBase:fw.iterations[fwStep-1].matrix,changes=fwStep===0?[]:fw.iterations[fwStep-1].changes;drawMatrix(matrix,changes);$('#floydHeading').textContent=fwStep===0?'Matriz inicial · D₀':`Matriz tras ${NODOS_FW[fwStep-1]} · D${fwStep}`;$('#floydStatus').textContent=fwStep===0?'Intermediario: ninguno':`Intermediario k: ${NODOS_FW[fwStep-1]} · ${changes.length} mejoras`;$('#floydExplain').textContent=fwStep===0?'D₀ contiene los tramos directos; ∞ representa que no existe conexión directa.':changes.length?`Se actualizaron ${changes.length} celdas usando ${NODOS_FW[fwStep-1]} como posible intermediario.`:`No se encontraron distancias más cortas al permitir ${NODOS_FW[fwStep-1]} como intermediario.`;}
$('#floydNext').onclick=()=>{fwStep=Math.min(5,fwStep+1);showFW();};$('#floydAll').onclick=()=>{fwStep=5;showFW();};$('#floydReset').onclick=()=>{fwStep=0;fw=floydWarshall(MATRIZ_INICIAL);fwBase=MATRIZ_INICIAL.map(r=>r.slice());showFW();};
// Ejercicio adicional del informe: costos dirigidos y prueba de diagonal negativa.
const netBtn=document.createElement('button');netBtn.className='mini-btn';netBtn.textContent='Ejercicio de costos netos';function runFloydNetExercise(negative=false){const nodes=['Piura','Olmos','Chiclayo','Trujillo'],m=nodes.map((a,i)=>nodes.map((b,j)=>i===j?0:Infinity));for(const [a,b,w] of ARCOS_FW_NETOS){m[nodes.indexOf(a)][nodes.indexOf(b)]=negative&&a==='Trujillo'&&b==='Chiclayo'?-25:w;}const r=floydWarshall(m);$('#floydHeading').textContent=negative?'Ejercicio · ciclo negativo (−25)':'Ejercicio · costos netos dirigidos';$('#floydStatus').textContent=r.hasNegativeCycle?'Ciclo negativo detectado · diagonal < 0':'Diagonal no negativa · sin ciclo negativo';drawMatrix(r.matrix);$('#floydExplain').textContent=negative?'La diagonal contiene valores negativos: Chiclayo → Trujillo → Chiclayo cuesta 20 − 25 = −5.': 'Ejercicio del PDF: matriz final para Piura, Olmos, Chiclayo y Trujillo. No hay ciclo negativo en los costos base.';}netBtn.onclick=()=>runFloydNetExercise(false);const netCycleBtn=document.createElement('button');netCycleBtn.className='mini-btn';netCycleBtn.textContent='Probar ciclo negativo (−25)';netCycleBtn.onclick=()=>runFloydNetExercise(true);$('#floydReset').parentElement.append(netBtn,netCycleBtn);showFW();

// Recomendación según la consulta logística.
const recommendations={origin:['Dijkstra','Es adecuado para distancias positivas y distribución desde un origen.'],negative:['Bellman-Ford','Admite pesos negativos y permite detectar ciclos negativos alcanzables.'],single:['A*','Orienta la exploración hacia un destino con una heurística admisible.'],all:['Floyd-Warshall','Calcula todas las distancias entre pares en una sola ejecución.']};$('#scenario').onchange=()=>{const [name,desc]=recommendations[$('#scenario').value];$('#pickAnswer').innerHTML=`<span>RECOMENDACIÓN</span><h3>${name}</h3><p>${desc}</p>`;};

// Barras de datos Java: cifras originales, no mediciones del navegador.
const bench=[{n:100,d:.02,b:.01,f:.54},{n:200,d:.04,b:.02,f:3.41},{n:400,d:.11,b:.05,f:22.71}],max=22.71;
$('#benchmarkBars').innerHTML=bench.map(row=>`<div class="bar-group">${[['d',row.d],['b',row.b],['f',row.f]].map(([k,v])=>`<div class="bar" style="height:${Math.max(2,v/max*100)}%;background:${k==='d'?'#2674a7':k==='b'?'#5ab9d4':'#d6a35b'}" data-value="${v}"></div>`).join('')}<span class="bar-label">${row.n}</span></div>`).join('');

// Capturas originales ampliables.
$$('.evidence-card').forEach(card=>card.addEventListener('click',()=>{$('#lightboxImage').src=card.dataset.image;$('#lightbox').classList.add('open');}));
$('#lightboxClose').onclick=()=>$('#lightbox').classList.remove('open');$('#lightbox').addEventListener('click',e=>{if(e.target.id==='lightbox')$('#lightbox').classList.remove('open');});document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#lightbox').classList.remove('open');});

// Cuestionario autocorregible.
const questions=[
 {q:'¿Qué algoritmo admite pesos negativos y detecta ciclos negativos alcanzables?',o:['Dijkstra','Bellman-Ford','A*','BFS'],a:1,e:'Bellman-Ford relaja las aristas V − 1 veces y realiza una verificación adicional.'},
 {q:'¿Qué algoritmo utiliza una heurística para orientar la búsqueda?',o:['Floyd-Warshall','Dijkstra','A*','Bellman-Ford'],a:2,e:'A* combina el costo real g(n) con la estimación h(n): f(n) = g(n) + h(n).'},
 {q:'¿Qué algoritmo calcula caminos mínimos entre todos los pares?',o:['Floyd-Warshall','A*','Dijkstra','Bellman-Ford'],a:0,e:'Floyd-Warshall actualiza una matriz de distancias usando cada vértice como intermediario.'},
 {q:'¿Qué algoritmo utiliza una estrategia voraz?',o:['Bellman-Ford','Dijkstra','Floyd-Warshall','A*'],a:1,e:'Dijkstra fija el nodo pendiente con menor distancia provisional.'},
 {q:'¿Qué algoritmo puede detectar ciclos negativos mediante la diagonal de una matriz?',o:['A*','Dijkstra','Floyd-Warshall','BFS'],a:2,e:'En Floyd-Warshall, una distancia diagonal negativa señala un ciclo negativo.'}
];let qi=0,score=0,answered=false;
function showQuiz(){const q=questions[qi];$('#quizProgress').textContent=`PREGUNTA ${qi+1} DE ${questions.length}`;$('#quizScore').textContent=`PUNTAJE: ${score}`;$('#quizBar').style.width=`${(qi+1)/questions.length*100}%`;$('#quizQuestion').textContent=q.q;$('#quizOptions').innerHTML=q.o.map((v,i)=>`<button data-i="${i}">${String.fromCharCode(65+i)}. ${v}</button>`).join('');$('#quizFeedback').textContent='';$('#quizNext').disabled=true;$('#quizNext').textContent=qi===questions.length-1?'Ver resultado':'Siguiente pregunta →';answered=false;$$('#quizOptions button').forEach(btn=>btn.onclick=()=>{if(answered)return;answered=true;const pick=Number(btn.dataset.i),correct=pick===q.a;if(correct)score++;$$('#quizOptions button').forEach((b,i)=>{if(i===q.a)b.classList.add('correct');else if(i===pick)b.classList.add('wrong');b.disabled=true;});$('#quizFeedback').textContent=(correct?'¡Correcto! ':'No exactamente. ')+q.e;$('#quizScore').textContent=`PUNTAJE: ${score}`;$('#quizNext').disabled=false;});}
$('#quizNext').onclick=()=>{if(qi<questions.length-1){qi++;showQuiz();}else{$('#quizQuestion').textContent=`Resultado final: ${score} de ${questions.length}`;$('#quizOptions').innerHTML='<p>Has completado la evaluación de los cuatro algoritmos.</p>';$('#quizFeedback').textContent=score===5?'¡Excelente dominio de los conceptos!':'Repasa las secciones y vuelve a intentarlo.';$('#quizNext').textContent='Repetir cuestionario';$('#quizNext').disabled=false;$('#quizNext').onclick=()=>{qi=0;score=0;showQuiz();};}};showQuiz();

// Pruebas automáticas básicas de coherencia con los ejemplos del informe.
const tests=[
 ['Dijkstra Paita–Trujillo = 482',()=>dijkstra(RED,'Paita','Trujillo').cost===482],
 ['Dijkstra Tumbes–Chimbote = 838',()=>dijkstra(RED,'Tumbes','Chimbote').cost===838],
 ['Bellman-Ford Chiclayo = 19',()=>bellmanFord(cityNames,ARCOS_NETOS,'Paita').dist.Chiclayo===19],
 ['Bellman-Ford detecta ciclo al cambiar −5 por −15',()=>bellmanFord(cityNames,ARCOS_NETOS.map(e=>({...e,w:e.from==='Chimbote'&&e.to==='Trujillo'?-15:e.w} )),'Paita').hasNegativeCycle],
 ['A* Paita–Trujillo = 482',()=>aStar(RED,CIUDADES,'Paita','Trujillo').cost===482],
 ['Floyd-Warshall reproduce matriz final',()=>JSON.stringify(floydWarshall(MATRIZ_INICIAL).matrix)===JSON.stringify(MATRIZ_FINAL)]
];
window.runProjectTests=()=>tests.map(([name,fn])=>({name,ok:!!fn()}));
console.info('Pruebas de coherencia:',window.runProjectTests());
