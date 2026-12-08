import {lectures, practice, course, ticTacToeClick} from './content.js';
import {sourceCode} from './sources.js';
import {nodes,adjacency,weighted,traversalSnapshots,dijkstraSnapshots,raceFrames,createBuffer,bufferAction,bufferThreads} from './algorithms.js';

const $ = (s,root=document)=>root.querySelector(s);
const escape = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
let reviewed=read('2110-reviewed',{}), mastered=read('2110-mastered',{}), cleanup=()=>{};
const totalReviewed=()=>Object.values(reviewed).filter(Boolean).length;
const arrow='<span aria-hidden="true">↗</span>';
const chips=items=>items.length?items.map(x=>`<span class="chip">${escape(x)}</span>`).join(''):'<span class="empty-set">∅</span>';
const svgImage=(body,label,viewBox,role)=>`<svg viewBox="${viewBox}" role="${role}" aria-label="${escape(label)}">${body}</svg>`;
const svg=(body,label,viewBox='0 0 640 290',role='img')=>`<div class="diagram-scroll">${svgImage(body,label,viewBox,role)}</div>`;
function redrawDiagram(host,body,label,viewBox,[compactBody,compactViewBox]){
 if(!host.firstElementChild){
  host.innerHTML=diagramLayouts(svg(body,label,viewBox),svg(compactBody,label,compactViewBox));
 }else{
  $('.diagram-wide .diagram-scroll',host).innerHTML=svgImage(body,label,viewBox,'img');
  $('.diagram-compact .diagram-scroll',host).innerHTML=svgImage(compactBody,label,compactViewBox,'img');
 }
}
const box=(x,y,w,h,label,cls='')=>`<g class="diagram-box ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle">${escape(label)}</text></g>`;
const line=(x,y,a,b,cls='')=>`<path class="connector ${cls}" d="M${x},${y} L${a},${b}"/>`;
const diagramLayouts=(wide,compact)=>`<div class="diagram-wide">${wide}</div><div class="diagram-compact">${compact}</div>`;
function flow(labels,label='Concept flow') {
 const w=600/labels.length;
 return svg(labels.map((l,i)=>box(i*w+5,20,w-25,48,l)+(i<labels.length-1?line((i+1)*w-18,44,(i+1)*w+2,44):'')).join(''),label,'0 0 600 90');
}
function compactFlow(labels,label,connector='↓') {
 return svg(labels.map((text,i)=>{
  const y=i*53;
  return box(25,y,250,34,text)+(i<labels.length-1?centered(150,y+48,connector):'');
 }).join(''),label,`0 0 300 ${labels.length*53-18}`);
}
function labFlow(labels,label='Concept flow') {
 return diagramLayouts(flow(labels,label),compactFlow(labels,label));
}
const linksFor=id=>`<a href="${course}lectures/lec${id}/" target="_blank" rel="noreferrer">Lecture notes ${arrow}</a><a href="${course}lectures/lec${id}/lec${id}-slides.pdf" target="_blank" rel="noreferrer">Slides ${arrow}</a><a href="${course}lectures/lec${id}/lec${id}.zip">Java source ↓</a>`;

function updateProgress(){
 $('#side-progress').style.width=`${totalReviewed()/24*100}%`;
 $('#side-count').textContent=`${totalReviewed()} of 24 topics reviewed`;
 const count=$('#review-count');if(count)count.textContent=`${totalReviewed()} / 24`;
 const ring=$('.progress-ring');if(ring)ring.style.setProperty('--progress',`${totalReviewed()/24*100}%`);
}
function navigation(){
 $('#nav').innerHTML=`<a href="#home" data-page="home"><span class="nav-symbol">⌘</span> Overview</a><div class="course-label">THE SIX LECTURES</div>${lectures.map(l=>`<a href="#lecture/${l.id}" data-page="lecture/${l.id}"><span class="nav-number">${l.id}</span>${l.short}</a>`).join('')}<div class="nav-divider"></div><a href="#practice" data-page="practice"><span class="nav-symbol">✎</span> Practice questions <span class="nav-count">36</span></a><a href="#sheet" data-page="sheet"><span class="nav-symbol">▤</span> Cheat sheet</a>`;
}

function conceptMap(){
 const label='Concept map: graph traversals lead to shortest paths; GUI components lead to events and the EDT, then concurrency and synchronization. Long shortest-path computations connect to concurrency.';
 function map(layout,viewBox,w,h,positions,connections,labels){
  const marker=`map-arrow-${layout}`;
  const links=lectures.map((l,i)=>{
   const [x,y]=positions[i];
   return `<a href="#lecture/${l.id}" class="map-node ${l.color}" aria-label="Lecture ${l.id}: ${l.title}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/><text class="map-kicker" x="${x+10}" y="${y+20}">LECTURE ${l.id}</text><text class="map-title" x="${x+10}" y="${y+h-15}">${l.id===24?'GUI components':l.id===25?'Events &amp; the EDT':l.short}</text><text x="${x+w-22}" y="${y+21}" class="map-arrow">↗</text></a>`;
  }).join('');
  return `<div class="map-${layout}">${svg(`<defs><marker id="${marker}" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 6 3 0 6" class="arrow-fill"/></marker></defs><g class="map-lines" style="--map-marker:url(#${marker})">${connections.map(([d,cls=''])=>`<path class="${cls}" d="${d}"/>`).join('')}</g><g class="map-labels">${labels.map(([x,y,text])=>`<text x="${x}" y="${y}" text-anchor="middle">${text}</text>`).join('')}</g>${links}`,label,viewBox,'group')}</div>`;
 }
 return map('wide','0 0 1010 312',190,76,[[20,46],[280,46],[20,202],[280,202],[540,202],[800,202]],
  [['M210 84 H280'],['M115 122 V202'],['M210 240 H280'],['M470 240 H540'],['M730 240 H800'],['M375 122 V170 H635 V202','dashed']],
  [[245,73,'extend'],[144,167,'represent'],[245,228,'events'],[505,228,'threads'],[765,228,'coordinate'],[505,159,'long work leaves the EDT']])
 +map('compact','0 0 320 273',124,51,[[2,5],[164,5],[2,101],[164,101],[164,201],[2,201]],
  [['M126 30 H164'],['M64 56 V101'],['M126 126 H164'],['M226 152 V201'],['M164 226 H126'],['M288 30 H314 V226 H288','dashed']],
  [[145,21,'extend'],[34,83,'represent'],[145,117,'events'],[202,181,'threads'],[145,265,'coordinate'],[284,174,'long work'],[284,186,'off EDT']]);
}
function miniDiagram(id){
 if(id===22||id===23) return svg(`<path class="connector" d="M25 60 85 25 150 60 85 98 25 60 85 25 85 98"/>${[[25,60],[85,25],[150,60],[85,98]].map(([x,y],i)=>`<circle class="mini-node n${i}" cx="${x}" cy="${y}" r="10"/>`).join('')}${id===23?'<text x="113" y="33">4</text><text x="115" y="96">2</text>':''}`,'Graph connections','0 0 180 120');
 if(id===24)return svg(box(55,2,70,22,'JFrame')+line(90,24,90,40)+line(30,33,150,33)+[30,90,150].map((x,i)=>line(x,33,x,40)+box(x-24,40,48,22,['label','grid','reset'][i])).join('')+line(90,62,90,78)+box(57,78,66,22,'9 cells'),'Frame contains the label, grid and reset button; the grid contains nine cells.','0 0 180 105');
 if(id===25)return svg([15,69,123].map((x,i)=>box(x,30,43,40,['event','listen','handle'][i])+(i<2?line(x+43,50,x+54,50):'')).join(''),'Event flow','0 0 180 110');
 return svg([30,67].map((y,i)=>`<text x="8" y="${y+15}">T${i+1}</text>`+line(35,y+10,170,y+10)+[0,1,2].map(n=>`<rect class="timeline-block ${id===27?'safe':''}" x="${40+n*43+(i?15:0)}" y="${y}" width="${id===27?28:36}" height="20" rx="3"/>`).join('')).join(''),'Thread timelines','0 0 200 110');
}
function checklist(l){return `<div class="topic-checks">${l.topics.map((t,i)=>`<label><input type="checkbox" data-topic="${l.id}-${i}" ${reviewed[`${l.id}-${i}`]?'checked':''}><span>${t}</span></label>`).join('')}</div>`}
function home(){
 $('#main').innerHTML=`<section class="hero"><div><div class="eyebrow"><span class="tiny-dot"></span> THE FINAL STRETCH · CS 2110</div><h1>Make the<br><em>connections.</em></h1><p>Six lectures. One bigger picture.<br>See it, trace it, then test yourself.</p><div class="hero-actions"><a class="button primary" href="#lecture/22">Start revising <span>→</span></a><a class="text-link" href="#practice">Jump into practice ↗</a></div></div><div class="hero-aside"><div class="revision-stamp"><span>YOUR REVISION</span><strong>22—27</strong><small>GRAPHS → THREADS</small><div class="stamp-line"></div><span>FINAL EXAM</span><b>Wednesday, Dec 16</b><small>FALL 2026 · CORNELL</small></div></div></section><section class="map-card"><div class="section-heading"><div><span class="eyebrow">THE BIG PICTURE</span><h2>Nothing here stands alone.</h2></div><span class="muted small">Select a concept to explore ↗</span></div><div class="map-scroll">${conceptMap()}</div><div class="map-caption"><span><i class="legend-dot red"></i> Explore graphs</span><span><i class="legend-dot blue"></i> Build interfaces</span><span><i class="legend-dot green"></i> Coordinate work</span></div></section><section class="study-section"><div class="section-heading"><div><span class="eyebrow">YOUR STUDY CHECKLIST</span><h2>Small steps. Solid understanding.</h2></div><div class="review-meter"><span class="progress-ring"></span><span><strong id="review-count">${totalReviewed()} / 24</strong><small>TOPICS REVIEWED</small></span></div></div><div class="lecture-grid">${lectures.map(l=>`<article class="lecture-card ${l.color}"><a class="lecture-card-heading" href="#lecture/${l.id}"><div><span class="eyebrow">LECTURE ${l.id}</span><h3>${l.title}</h3></div><span class="circle-arrow">↗</span></a><div class="mini-illustration">${miniDiagram(l.id)}</div>${checklist(l)}<a class="card-bottom" href="#lecture/${l.id}">Explore lecture <span>→</span></a></article>`).join('')}</div></section><section class="practice-banner"><div><span class="eyebrow">LESS REREADING. MORE RECALL.</span><h2>Ready to put it to the test?</h2><p>36 trace-it, fix-it, explain-it questions. Answers stay hidden.</p></div><a href="#practice" class="button primary">Open practice <span>→</span></a></section>`;
 $('#main').querySelectorAll('[data-topic]').forEach(input=>input.addEventListener('change',()=>{reviewed[input.dataset.topic]=input.checked;save('2110-reviewed',reviewed);updateProgress()}));
 updateProgress();
}

function graphDiagram(state,isWeighted,compact=false){
 const pos=compact?{s:[148,56],a:[65,159],c:[231,159],b:[65,289],d:[231,289],t:[148,390]}:{s:[52,155],a:[216,65],c:[216,245],b:[414,65],d:[414,245],t:[585,155]};
 const marker=compact?'graph-arrow-compact':'graph-arrow';
 let edges='',labels='';
 const graph=isWeighted?weighted:Object.fromEntries(Object.entries(adjacency).map(([k,vs])=>[k,vs.map(v=>[v,null])]));
 for(const [from,es]of Object.entries(graph)) for(const[to,weight]of es){
  const [x,y]=pos[from],[a,b]=pos[to],len=Math.hypot(a-x,b-y),ux=(a-x)/len,uy=(b-y)/len;
  const active=state.edge?.[0]===from&&state.edge?.[1]===to;
  const parent=isWeighted&&state.prev[to]===from;
  edges+=`<path class="graph-edge ${active?'active-edge':''} ${parent?'parent-edge':''}" d="M${x+ux*25} ${y+uy*25} L${a-ux*29} ${b-uy*29}" marker-end="url(#${marker})"/>`;
  if(isWeighted){const fraction=(from==='a'&&to==='d')||(from==='c'&&to==='b')?0.3:0.5;const mx=x+(a-x)*fraction+uy*12,my=y+(b-y)*fraction-ux*12;labels+=`<rect class="weight-bg" x="${mx-11}" y="${my-13}" width="22" height="23" rx="5"/><text class="weight" x="${mx}" y="${my+4}" text-anchor="middle">${weight}</text>`}
 }
 return svg(`<defs><marker id="${marker}" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 6 3 0 6" class="graph-arrow"/></marker></defs>${edges}${labels}${nodes.map(v=>{const[x,y]=pos[v];const status=state.current===v?'visiting':state.settled.includes(v)?'settled':state.discovered.includes(v)?'frontier':'far';return `<g class="graph-node ${status}"><circle cx="${x}" cy="${y}" r="24"/><text x="${x}" y="${y+6}" text-anchor="middle">${v}</text>${isWeighted?`<text class="node-distance" x="${x}" y="${compact?(v==='s'||v==='a'||v==='c'?y-32:y+37):(y<100?y-41:y+44)}" text-anchor="middle">d = ${state.distance[v]??'∞'}</text>`:''}</g>`}).join('')}`,'Directed graph, source s. Vertex colors show current traversal status.',compact?'0 0 296 444':'0 0 640 320');
}
function playerControls(){return `<div class="player-controls"><button data-action="reset" class="icon-button" aria-label="Reset animation" title="Reset">↺</button><button data-action="back" aria-label="Previous step">← Back</button><button data-action="play" class="button primary">▶ Play</button><button data-action="next" aria-label="Next step">Next →</button><span class="step-count"></span><label class="speed">Speed <select aria-label="Animation speed"><option value="1200">1×</option><option value="600">2×</option><option value="2400">0.5×</option></select></label></div>`}
function player(root,getFrames,draw){
 let index=0,frames=getFrames(),timer=null,speed=1200;
 const stop=()=>{clearInterval(timer);timer=null;$('[data-action="play"]',root).textContent='▶ Play'};
 const render=()=>{draw(frames[index],index);$('.step-count',root).textContent=`${index+1} / ${frames.length}`;$('[data-action="back"]',root).disabled=index===0;$('[data-action="next"]',root).disabled=index===frames.length-1;if(index===frames.length-1)stop()};
 root.addEventListener('click',e=>{const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;if(action==='play'){if(timer){stop();return}if(index===frames.length-1)index=0;timer=setInterval(()=>{index=Math.min(index+1,frames.length-1);render()},speed);$('[data-action="play"]',root).textContent='Ⅱ Pause';render()}else {stop();index=action==='reset'?0:Math.max(0,Math.min(frames.length-1,index+(action==='next'?1:-1)));render()}});
 $('select',root).addEventListener('change',e=>{speed=Number(e.target.value);stop()});
 render();return {reset(){stop();frames=getFrames();index=0;render()},dispose:stop};
}
function graphLab(id){
 const root=$('#lab');let mode='bfs';
 root.innerHTML=`<div class="lab-top"><div><span class="eyebrow">INTERACTIVE TRACE</span><h3>${id===22?'Same graph. Different journeys.':'The shortest path, one update at a time.'}</h3></div>${id===22?'<div class="segmented"><button class="selected" data-mode="bfs" aria-pressed="true">BFS · Queue</button><button data-mode="dfs" aria-pressed="false">DFS · Stack</button></div>':'<span class="small muted">Lecture 23 example · non-negative weights</span>'}</div><div class="graph-layout"><div><div id="graph"></div><div class="graph-legend"><span><i class="legend-dot far"></i>Undiscovered${id===23?' / far-off':''}</span><span><i class="legend-dot frontier"></i>Frontier</span><span><i class="legend-dot visiting"></i>Visiting</span><span><i class="legend-dot settled"></i>Settled</span></div></div><div class="state-panel" id="state"></div></div><div class="trace-message" aria-live="polite"></div>${playerControls()}<div class="invariant"><span>${id===23?'LOOP INVARIANT':'TRAVERSAL INVARIANT'}</span><p id="invariant-text"></p></div>`;
 const controller=player(root,()=>id===23?dijkstraSnapshots():traversalSnapshots(mode),s=>{
  $('#graph').innerHTML=`<div class="graph-wide">${graphDiagram(s,id===23)}</div><div class="graph-compact">${graphDiagram(s,id===23,true)}</div>`;$('.trace-message',root).textContent=s.message;
  $('#state').innerHTML=id===23?`<div class="state-title">DISTANCE TABLE · discovered map</div><table class="distance-table"><thead><tr><th>v</th><th>d(s,v)</th><th>prev</th></tr></thead><tbody>${nodes.map(v=>`<tr class="${s.current===v?'current-row':!s.discovered.includes(v)?'undiscovered-row':''}"><td>${v}</td><td>${s.distance[v]??'∞'}</td><td>${s.prev[v]??'—'}</td></tr>`).join('')}</tbody></table><div class="state-title">FRONTIER · PRIORITY QUEUE</div><div>${chips(s.frontier.map(v=>`${v}: ${s.distance[v]}`))}</div><div class="state-title">SETTLED</div><div>${chips(s.settled)}</div><div class="state-title">UNDISCOVERED · FAR-OFF</div><div>${chips(nodes.filter(v=>!s.discovered.includes(v)))}</div>`:`<div class="state-title">${mode==='bfs'?'FRONTIER QUEUE · FRONT → BACK':'RUNTIME STACK · BOTTOM → TOP'}</div><div>${chips(s.frontier)}</div><div class="state-title">DISCOVERED SET</div><div>${chips(s.discovered)}</div><div class="state-title">${mode==='dfs'?'VISITATION ORDER · PRE-ACTION':'VISITATION ORDER'}</div><div>${chips(s.visited)}</div><div class="state-title">${mode==='dfs'?'SETTLEMENT ORDER · POST-ACTION':'SETTLED'}</div><div>${chips(s.settled)}</div>`;
  $('#invariant-text').textContent=id===23?'At the start of each main-loop iteration: every settled vertex has its true shortest distance, and the closest frontier vertex v* satisfies d*(s, v*) = d(s, v*).':mode==='bfs'?'The FIFO frontier queue visits vertices in nondecreasing level order. Mark each vertex discovered when it enters the queue.':'Discovered vertices are never revisited. Active runtime frames form a path from s to the current vertex.';
 });
 root.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;root.querySelectorAll('[data-mode]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',x===b)});controller.reset()}));cleanup=()=>controller.dispose();
}

function guiLab(){
 const root=$('#lab');
 root.classList.add('swing-lab');
 const tree=svg(
  box(92,4,176,32,'TicTacToeGraphical')+
  line(180,36,180,51)+box(92,51,176,32,'content pane')+
  line(180,83,180,98)+line(46,98,314,98)+
  [46,180,314].map((x,i)=>line(x,98,x,113)+box(x-(i===1?66:44),113,i===1?132:88,32,['JLabel','TicTacToeGrid','JButton'][i])).join('')+
  line(180,145,180,160)+box(104,160,152,32,'9 × TicTacToeCell'),
  'Simplified containment: the frame’s content pane holds the turn label, grid panel and reset button. The grid holds nine TicTacToeCell buttons.','0 0 360 196');
 const border=svg(
  box(5,4,350,32,'NORTH · turn label','highlight')+
  box(5,42,56,94,'WEST','unused-region')+box(67,42,226,94,'CENTER · grid','highlight')+
  box(299,42,56,94,'EAST','unused-region')+box(5,142,350,32,'SOUTH · reset','highlight'),
  'BorderLayout has five regions. Tic-Tac-Toe uses North, Center and South; West and East are empty and take no space.','0 0 360 178');
 const grid=svg(Array.from({length:9},(_,i)=>box(66+i%3*78,4+Math.floor(i/3)*58,72,52,`(${Math.floor(i/3)}, ${i%3})`,'highlight')).join(''),
  'GridLayout gives nine components equal space, added from (0, 0) through (2, 2) in row-major order.','0 0 360 178');
 root.innerHTML=`
  <div class="lab-top"><div><span class="eyebrow">STRUCTURE → VIEW</span><h3>A view is a tree of components.</h3></div></div>
  <div class="two-diagrams">
   <div><h4>Containment, not inheritance</h4>${tree}<p class="small muted">The frame’s add() forwards to its content pane.</p></div>
   <div><h4>Model, view, controller</h4>
    ${svg(box(3,10,98,35,'View: click')+'<text x="111" y="32">→</text>'+box(133,10,94,35,'Controller')+'<text x="235" y="32">→</text>'+box(257,10,100,35,'Model: move')+line(180,45,180,65)+box(117,65,126,35,'View: show move'),'A click in the view triggers controller logic that updates the model and the view.','0 0 360 104')}
    <div class="mvc-cards"><span><b>Model</b>symbols, turn, winner</span><span><b>View</b>buttons, label, paint</span><span><b>Controller</b>listeners, move, reset</span></div>
   </div>
  </div>
  <div class="layout-pair">
   <div><h4>BorderLayout <small>content pane default</small></h4>${border}<p class="small muted">Empty regions take no space; CENTER fills what remains.</p></div>
   <div><h4>GridLayout(3, 3, 10, 10) <small>grid panel</small></h4>${grid}<p class="small muted">Equal cells · row-major order · 10 px gaps in both directions.</p></div>
  </div>
  <div class="invariant"><span>THE PAINT CYCLE</span><ol class="swing-flow"><li>Change state</li><li>Request repaint()</li><li>Swing calls paintComponent(g) on the EDT</li></ol><p>Call super.paintComponent(g) first. The origin is the upper-left.</p></div>`;
}

function eventLab(){
 const root=$('#lab');let step=0;
 root.classList.add('swing-lab');
 const startup=svg(
  '<text x="4" y="27">main</text><text x="4" y="98">EDT</text>'+
  box(47,6,114,32,'invokeLater(…)')+'<text x="166" y="27">→</text>'+box(187,6,66,32,'returns')+
  line(104,38,104,77,'dashed')+'<text x="116" y="62">queues Runnable</text>'+
  box(47,77,166,32,'build + show GUI')+'<text x="220" y="98">→</text>'+box(244,77,112,32,'event loop'),
  'Main queues a Runnable and returns without waiting. The EDT runs it to build and show the GUI, then handles events.','0 0 360 114');
 const busy=svg(
  '<text x="4" y="14">Slow callback</text><text x="4" y="74">Quick callback</text>'+
  box(4,20,218,31,'handler keeps EDT busy','highlight')+box(229,20,28,31,'…')+box(264,20,92,31,'next event')+
  box(4,80,88,31,'handler')+box(99,80,92,31,'next event')+line(191,96,356,96,'dashed'),
  'Both rows show work on the EDT over time. A slow handler delays the next event, including later input or repainting.','0 0 360 116');
 root.innerHTML=`
  <div class="lab-top"><div><span class="eyebrow">EVENT → LISTENER → HANDLER</span><h3>You register the response. Swing chooses when.</h3></div><button id="event-step" class="button primary"></button></div>
  <ol class="swing-flow event-steps">${ticTacToeClick.map(([label])=>`<li>${label}</li>`).join('')}</ol>
  <div class="trace-message" aria-live="polite"></div>
  <p class="small muted">Trace: a move that doesn't end the game. On game over, the handler shows a dialog and resets instead.</p>
  <div class="two-diagrams">
   <div><h4>Main and the EDT</h4>${startup}<p class="small muted">main() does not wait for the GUI.</p></div>
   <div><h4>Keep the EDT moving · time →</h4>${busy}<p class="small muted">Long work off the EDT; widget updates stay on it.</p></div>
  </div>
  <div class="invariant"><span>DISCUSSION 12 · SAME OBSERVER PATTERN</span><ol class="swing-flow"><li>LightGrid.setNumClicks()</li><li>"Clicks" property change</li><li>Listener updates clicksLabel</li></ol></div>`;
 const stages=root.querySelectorAll('.event-steps li');
 const button=$('#event-step',root);
 function render(){
  stages.forEach((stage,i)=>{if(i===step)stage.setAttribute('aria-current','step');else stage.removeAttribute('aria-current')});
  $('.trace-message',root).textContent=ticTacToeClick[step][1];
  button.textContent=step===0?'Simulate a click →':step===ticTacToeClick.length-1?'Reset trace ↺':'Next stage →';
 }
 button.addEventListener('click',()=>{step=(step+1)%ticTacToeClick.length;render()});render();
}

const centered=(x,y,text)=>`<text x="${x}" y="${y}" text-anchor="middle">${escape(text)}</text>`;
function compactRace(state,order,actionLabel,status){
 const rows=order.map((action,i)=>box(action[0]==='A'?25:163,44+i*42,112,34,
  actionLabel(action)+(state.done.includes(action)?' ✓':''),state.done.at(-1)===action?'highlight':'')).join('');
 return [centered(80,18,'Thread A')+centered(220,18,'Thread B')+centered(150,31,'time ↓')+
  line(81,39,81,208)+line(219,39,219,208)+rows+
  centered(81,228,`A local v = ${state.local.A??'—'}`)+centered(219,228,`B local v = ${state.local.B??'—'}`)+
  box(65,241,170,35,`Shared a[0] = ${state.value}`,'highlight')+status.map((text,i)=>centered(150,297+i*17,text)).join(''),
  `0 0 300 ${286+status.length*17}`];
}
function compactBuffer(state){
 return [centered(53,17,'PRODUCER →')+centered(247,17,'→ CONSUMER')+
  state.store.map((item,i)=>box(7+i*98,29,90,53,item===null?'empty':`item ${item}`,item!==null?'highlight':'')+
  centered(52+i*98,100,`index ${i}`)).join('')+
  centered(150,124,`size = ${state.size} / ${state.capacity} · iHead = ${state.head} · iTail = ${state.tail}`),'0 0 300 131'];
}
function deadlockDiagram(wide){
 const label='The chef waits for the dishwasher’s numDirty mutex; the dishwasher waits for the chef’s numClean mutex.';
 const body=box(34,4,260,38,'Chef holds numClean')+box(34,88,260,38,'Dishwasher holds numDirty')+
  centered(164,60,'waits for numDirty')+centered(164,80,'↓')+
  '<path class="connector" d="M164 126 V138 H13 V23 H29"/>'+centered(28,28,'→')+
  centered(164,152,'waits for numClean');
 return diagramLayouts(wide,svg(body,label,'0 0 300 162'));
}
function raceLab(){
 const root=$('#lab');let locked=false;
 const parallelLabel='Parallelism: both threads can run at the same time on different cores.';
 const parallel=diagramLayouts(
  svg(box(5,8,280,35,'Core 1: Thread A runs')+box(315,8,280,35,'Core 2: Thread B runs')+centered(300,66,'at the same time'),parallelLabel,'0 0 600 76'),
  svg(box(4,8,140,35,'Core 1: Thread A')+box(156,8,140,35,'Core 2: Thread B')+centered(150,66,'run at the same time'),parallelLabel,'0 0 300 76'));
 const methodLabels=['run(): call on current','start(): run on new thread','sleep(): pause current','join(): wait for target'];
 const methodsLabel='run and sleep affect the current thread; start starts another thread and join waits for the target.';
 const methods=diagramLayouts(
  svg(methodLabels.map((label,i)=>box(5+i%2*310,8+Math.floor(i/2)*46,280,38,label)).join(''),methodsLabel,'0 0 600 100'),
  svg(methodLabels.map((label,i)=>box(20,4+i*43,260,36,label)).join(''),methodsLabel,'0 0 300 171'));
 const heapLabels=['Thread A: local v','Shared a[0]','Thread B: local v'];
 const heap=diagramLayouts(
  flow(heapLabels,'Each stack holds its own copy of a value read from the shared array.'),
  compactFlow(heapLabels,'Both threads read and write the shared array element a[0].','↕'));
 root.innerHTML=`<div class="lab-top"><div><span class="eyebrow">TWO THREADS · ONE SHARED VALUE</span><h3>A single line is not a single instruction.</h3></div><div class="segmented"><button data-lock="false" class="selected" aria-pressed="true">Race condition</button><button data-lock="true" aria-pressed="false">Same mutex</button></div></div><div id="race-diagram"></div><div class="trace-message" aria-live="polite"></div>${playerControls()}<div class="invariant"><span>SEPARATE STACKS, SHARED HEAP</span>${heap}<span>ONE CORE: TIME SLICING</span>${labFlow(['Thread A runs','Thread B runs','Thread A resumes'],'Time slicing: one core alternates between threads.')}<span>TWO CORES: PARALLELISM</span>${parallel}<span>THREAD METHODS</span>${methods}</div>`;
 const controller=player(root,()=>raceFrames(locked),s=>{
  const actionLabel=action=>action[1]==='r'?'read a[0]':'write v + 1';
  const status=locked?`Mutex on a: ${s.owner?`held by Thread ${s.owner}`:'free'}`:'No mutex · possible final values: 1 or 2';
  redrawDiagram($('#race-diagram'),`<text x="590" y="24" text-anchor="end">time →</text>`+['A','B'].map((thread,i)=>{const y=44+i*65;return `<text x="12" y="${y+25}">Thread ${thread}</text>`+line(105,y+20,610,y+20)+s.order.map((a,n)=>a[0]===thread?box(115+n*120,y,108,42,`${actionLabel(a)}${s.done.includes(a)?' ✓':''}`,s.done.at(-1)===a?'highlight':''):'').join('')}).join('')+box(230,166,170,42,`Shared a[0] = ${s.value}`,'highlight')+`<text x="20" y="191">A local v = ${s.local.A??'—'}</text><text x="430" y="191">B local v = ${s.local.B??'—'}</text>`+box(115,225,468,40,status,s.owner?'highlight':''),`Thread interleaving; shared a[0] is ${s.value}. ${locked?`Mutex on a is ${s.owner?`held by Thread ${s.owner}`:'free'}.`:'Both reads can occur before either write.'}`,'0 0 640 280',compactRace(s,s.order,actionLabel,[status]));
  $('.trace-message',root).textContent=s.message;
 });
 root.querySelectorAll('[data-lock]').forEach(b=>b.addEventListener('click',()=>{locked=b.dataset.lock==='true';root.querySelectorAll('[data-lock]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',x===b)});controller.reset()}));cleanup=()=>controller.dispose();
}

function bufferLab(){
 const root=$('#lab');let state=createBuffer(3);
 const deadlock=deadlockDiagram(svg('<defs><marker id="deadlock-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" class="arrow-fill"/></marker></defs>'+box(12,18,200,45,'Chef holds numClean')+box(388,18,200,45,'Dishwasher holds numDirty')+'<path class="connector" marker-end="url(#deadlock-arrow)" d="M212 40 H385"/><path class="connector" marker-end="url(#deadlock-arrow)" d="M488 63 V98 H112 V66"/><text x="300" y="32" text-anchor="middle">waits for numDirty</text><text x="300" y="119" text-anchor="middle">waits for numClean</text>','The chef waits for the dishwasher’s numDirty mutex; the dishwasher waits for the chef’s numClean mutex.','0 0 600 130'));
 const waitLabel='A false guard calls wait. Notification makes waiters eligible to compete; reacquire and recheck before proceeding.';
 const waiting=diagramLayouts(svg(box(8,10,265,44,'wait(): release and park')+line(273,32,305,32)+box(305,10,287,44,'notifyAll(): eligible to compete')+line(448,54,448,70)+box(305,70,287,44,'reacquire and recheck')+box(8,70,265,44,'still full or empty? wait again')+line(273,92,305,92),waitLabel,'0 0 600 125'),
  compactFlow(['wait(): release and park','notifyAll(): eligible to compete','reacquire and recheck','still full or empty? wait again'],waitLabel));
 root.innerHTML=`<div class="lab-top"><div><span class="eyebrow">DISCUSSION 13 · SYNCHRONIZED BUFFER</span><h3>Full? Wait for space. Empty? Wait for data.</h3></div><button id="buffer-reset" class="icon-button" aria-label="Reset buffer">↺</button></div><div id="buffer-diagram"></div><p id="buffer-status" class="small muted"></p><div class="buffer-buttons"><button id="produce" class="button primary">Producer: enqueue +</button><button id="consume" class="button">Consumer A: dequeue −</button><button id="consume-b" class="button">Consumer B: dequeue −</button></div><div class="buffer-buttons">${Object.entries(bufferThreads).map(([id,name])=>`<button id="resume-${id}" class="button">Resume ${name}</button>`).join('')}</div><div id="buffer-log" class="trace-message" aria-live="polite"></div><div class="invariant"><span>GUARDED BY THIS</span><p>0 ≤ size ≤ capacity · iTail = (iHead + size) % capacity</p>${labFlow(['acquire mutex','while: wait()','change state','notifyAll → exit'],'Acquire the mutex, wait in a loop until the guard allows the update, change state, notify all waiters, and release the mutex.')}<p>Try: A dequeues → producer enqueues → B dequeues → resume A.</p></div><div class="two-diagrams"><div><h4>Waiting ≠ owning the mutex</h4>${waiting}<p class="small muted">Proceed only if the guard allows it. notifyAll() does not release the mutex.</p></div><div><h4>Break the deadlock cycle</h4>${deadlock}<p class="small muted">If nesting is needed, both lock numClean before numDirty. Otherwise, use separate, non-nested critical sections.</p></div></div>`;
 const buttons={produce:$('#produce'),consume:$('#consume'),consumeB:$('#consume-b')};
 function render(){
  const names=threads=>threads.map(t=>bufferThreads[t]).join(', ')||'∅';
  redrawDiagram($('#buffer-diagram'),`<text x="44" y="35">PRODUCER →</text><text x="465" y="35">→ CONSUMER</text>${state.store.map((x,i)=>box(125+i*137,65,115,76,x===null?'empty':`item ${x}`,x!==null?'highlight':'')+`<text x="${182+i*137}" y="162" text-anchor="middle">index ${i}</text>`).join('')}<text x="320" y="197" text-anchor="middle">size = ${state.size} / ${state.capacity} · iHead = ${state.head} · iTail = ${state.tail}</text>`,'Three-slot ring buffer showing array contents, size, head, and tail.','0 0 640 215',compactBuffer(state));
  $('#buffer-status').textContent=`Wait set: ${names(state.waiting)} · Eligible to reacquire: ${names(state.notified)}`;
  Object.entries(buttons).forEach(([id,button])=>{
   button.disabled=state.waiting.includes(id)||state.notified.includes(id);
   $(`#resume-${id}`).disabled=!state.notified.includes(id);
  });
  $('#buffer-log').innerHTML=state.log.map(escape).join('<br>');
 }
 Object.entries(buttons).forEach(([id,button])=>{
  button.addEventListener('click',()=>{state=bufferAction(state,id);render()});
  $(`#resume-${id}`).addEventListener('click',()=>{state=bufferAction(state,id,true);render()});
 });
 $('#buffer-reset').addEventListener('click',()=>{state=createBuffer(3);render()});render();
}

function lecturePage(id){
 const l=lectures.find(l=>l.id===id);if(!l){notFound();return}
 $('#main').innerHTML=`<div class="page-intro ${l.color}"><div class="eyebrow">LECTURE ${id} <span> / </span> ${l.group.toUpperCase()}</div><h1>${l.title}<span class="heading-period">.</span></h1><p>${l.subtitle}</p><div class="source-links">${linksFor(id)}</div></div><section class="key-ideas"><div class="section-heading"><h2>The essentials</h2><span class="eyebrow">FOUR IDEAS TO KEEP</span></div><div class="ideas-grid">${l.ideas.map(([title,body],i)=>`<article><span class="idea-number">0${i+1}</span><h3>${title}</h3><p>${body}</p></article>`).join('')}</div></section><section id="lab" class="lab-card"></section><div class="lecture-bottom-grid"><section><div class="section-heading"><h2>Read the Java</h2><span class="eyebrow">FROM THE COURSE</span></div><div class="code-tabs" id="code-tabs"></div><div class="code-card"><div class="code-header"><span id="code-title"></span><a id="code-source" target="_blank" rel="noreferrer">Original source ↗</a></div><pre><code id="code-content"></code></pre><p id="code-note" class="small"></p></div></section><section class="trap-section"><span class="eyebrow">DON’T FALL FOR IT</span><h2>Common exam traps</h2>${l.traps.map((t,i)=>`<div class="trap"><span>0${i+1}</span><p>${t}</p></div>`).join('')}</section></div><section class="complexity"><div class="section-heading"><h2>The cost of doing it</h2><span class="eyebrow">TIME & SPACE</span></div><div class="table-scroll"><table><thead><tr><th>Operation / assumption</th><th>Time</th><th>Auxiliary space</th></tr></thead><tbody>${l.complexity.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="small muted">${l.complexityNote}</p>${l.extra?`<p class="source-note">${l.extra}</p>`:''}</section><div class="page-next"><a class="button" href="#practice/${id}">Practice lecture ${id} →</a><a class="text-link" href="#${id<27?`lecture/${id+1}`:'sheet'}">${id<27?'Next lecture':'Open cheat sheet'} →</a></div>`;
 if(id===22||id===23)graphLab(id);else if(id===24)guiLab();else if(id===25)eventLab();else if(id===26)raceLab();else bufferLab();
 // Concise verbatim release excerpts, with a separately labeled discussion adaptation.
 const codes={22:[['DFS traversal','22/Traversals.java'],['BFS traversal','22/BFS.java']],23:[['Dijkstra','23/DijkstraDemo.java'],['Reconstruct path','23/ReconstructPath.java'],['Augmented BFS','23/BFSDemo.java']],24:[['Build the frame','24/TicTacToeGraphical#constructor'],['Initialize on the EDT','24/TicTacToeGraphical.java'],['Update & paint','24/TicTacToeCell.java']],25:[['Register listeners','25/TicTacToeGraphical.java'],['Handle a click','25/TicTacToeGrid.java']],26:[['Race condition','26/RaceConditionDemo.java'],['run / start','26/TwoThreadsDemo.java'],['sleep / join','26/SleepJoinDemo.java']],27:[['Guard a condition','27/KitchenSimulation.java'],['Bounded buffer','buffer']]};
 const bufferCode=`// Discussion 13, Exercise 3 (adapted: guards inlined, assertions omitted).
// Inside ConcurrentRingBuffer<T>; all state guarded by this.
public synchronized void enqueue(T x) throws InterruptedException {
    while (size == store.length) {
        this.wait();
    }
    store[iTail] = x;
    iTail = (iTail + 1) % store.length;
    size += 1;
    this.notifyAll();
}

public synchronized T dequeue() throws InterruptedException {
    while (size == 0) {
        this.wait();
    }
    T ans = store[iHead];
    store[iHead] = null;
    iHead = (iHead + 1) % store.length;
    size -= 1;
    this.notifyAll();
    return ans;
}`;
 const setCode=index=>{
  const [title,key]=codes[id][index],s=sourceCode[key];$('#code-title').textContent=title;$('#code-content').textContent=key==='buffer'?bufferCode:s.text;$('#code-source').href=key==='buffer'?course+'discussions/dis13/src/cs2110/ConcurrentRingBufferSolution.java':s.source;$('#code-note').textContent=key==='buffer'?'Discussion 13 adaptation · both methods lock the same receiver (this).':'Course excerpt · indentation normalized · '+s.file;
  $('#code-tabs').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('selected',i===index);b.setAttribute('aria-pressed',i===index)})
 };
 $('#code-tabs').innerHTML=codes[id].map(([name],i)=>`<button data-code="${i}">${name}</button>`).join('');$('#code-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-code]');if(b)setCode(Number(b.dataset.code))});setCode(0);
}

function practicePage(id=22){
 if(!practice[id])id=22;
 const l=lectures.find(l=>l.id===id);
 $('#main').innerHTML=`<div class="page-intro"><div class="eyebrow">ACTIVE RECALL · 36 QUESTIONS</div><h1>Try first.<br><em>Then reveal.</em></h1><p>Trace on paper. Say it out loud. Check your reasoning.</p></div><div class="practice-tabs" aria-label="Choose a lecture">${lectures.map(l=>`<a class="${l.id===id?'selected':''}" href="#practice/${l.id}"><span>${l.id}</span>${l.short}</a>`).join('')}</div><div class="section-heading"><div><span class="eyebrow">LECTURE ${id}</span><h2>${l.title}</h2></div><span class="muted small" id="mastered-count"></span></div><div class="questions">${practice[id].map(([title,q,a],i)=>`<article class="question"><div class="question-number">${String(i+1).padStart(2,'0')}</div><div><div class="question-top"><h3>${title}</h3><label class="mastered-check"><input type="checkbox" data-mastered="${id}-${i}" ${mastered[`${id}-${i}`]?'checked':''}> Got it</label></div><p>${escape(q)}</p><details><summary><span class="answer-toggle-label"><span class="reveal-label">Reveal answer</span><span class="hide-label">Hide answer</span></span><span class="answer-toggle-icon" aria-hidden="true">+</span></summary><div class="answer">${escape(a)}</div></details></div></article>`).join('')}</div><p class="small muted">Original revision questions, not official exam questions. “Got it” is self-assessment; progress is saved on this device.</p><div class="page-next"><a class="button" href="#lecture/${id}">← Revisit the lecture</a><a class="text-link" href="#practice/${id<27?id+1:22}">Next question set →</a></div>`;
 function count(){ $('#mastered-count').textContent=`${practice[id].filter((_,i)=>mastered[`${id}-${i}`]).length} of 6 marked “got it”` }
 $('#main').querySelectorAll('[data-mastered]').forEach(b=>b.addEventListener('change',()=>{mastered[b.dataset.mastered]=b.checked;save('2110-mastered',mastered);count()}));count();
}

function cheatSheet(){
 const summaries=[
 ['Explore the graph','DFS: recurse deeply; backtrack. pre = visitation, post = settlement.','BFS: FIFO frontier; discovered on enqueue. Visits by level.','Discovered set prevents cycles. Source search covers reachable vertices.','Time O(V+E), extra space O(V); expected O(1) hashing.'],
 ['Find the shortest path','BFS: level = shortest unweighted distance; save prev on discovery.','Dijkstra: non-negative weights; remove minimum frontier distance.','Relax: if d(v)+w(v,u)<d(u), update d, prev, PQ priority.','Settled d is final; frontier minimum is safe to settle. Trace prev backward.','Heap+map: O((V+E) log V) time, O(V) extra; demo updates are linear.'],
 ['Assemble the view','Model = state; view = widgets; controller = response logic.','Content pane → label, grid panel, reset button; grid panel → cells.','BorderLayout: N/S/E/W/C. GridLayout: equal cells, row-major.','invokeLater: build on EDT. add children → pack() → setVisible(true).','paintComponent(g): super first. State change → repaint(), not direct paint.'],
 ['Respond to events','Source → event → registered listener → handler → model/view.','addActionListener registers; actionPerformed runs on an event.','ActionListener is functional → lambda. e.getSource() identifies source.','firePropertyChange(name,old,new) → PropertyChangeListener.','EDT handles widgets and listeners. Keep handlers quick; long work off EDT.'],
 ['Trace concurrent code','Concurrency = time slicing and/or parallelism.','Threads: own stacks, shared process heap. Capture may alias mutable objects.','start(): new thread; run(): ordinary call.','join(): caller waits for target. sleep(): current thread pauses; not ordering.','Read → add → write is not atomic. Two increments can lose an update.'],
 ['Coordinate shared state','Same shared state → same mutex for all protected accesses.','synchronized instance method locks this; mutex released on exit.','while (!condition) wait(); releases target mutex; reacquires before return.','Change state → notifyAll(); wakees must compete, reacquire, recheck.','Buffer: wait full/empty → update store, index modulo C, size → notifyAll.','0≤size≤C. Operations O(1) after waiting; storage O(C); wait unbounded.','Deadlock: cyclic nested locks. Fix: consistent order or one shared lock.']
 ];
 $('#main').innerHTML=`<div class="page-intro no-print"><div class="eyebrow">THE TAKE-WITH-YOU VERSION</div><h1>One page.<br><em>All the essentials.</em></h1><p>A compact reference, not a substitute for tracing.</p><button id="print" class="button primary">Print / save as PDF ↓</button><span class="print-help">Letter or A4 · landscape · one page</span></div><section class="cheat-sheet"><header><div><span class="eyebrow">CORNELL · FALL 2026</span><h2>CS 2110 / Final field notes</h2></div><span>LECTURES 22–27<br>WEDNESDAY, DECEMBER 16</span></header><div class="sheet-grid">${summaries.map(([title,...bullets],i)=>`<article><h3><span>${i+22}</span>${title}</h3><div class="sheet-diagram">${i===0?flow(['discover','visit','settle']):i===1?flow(['min d','relax','settle']):i===2?flow(['view: click','controller','model: move']):i===3?flow(['event','listener','handler']):i===4?flow(['read','add','write']):flow(['lock','while / wait','notifyAll'])}</div><ul>${bullets.map(x=>`<li>${escape(x)}</li>`).join('')}</ul></article>`).join('')}</div><div class="sheet-footer">V = vertices, E = edges, C = capacity · Reachable-subgraph bounds · Unofficial revision aid · Based on course lecture notes & discussions 12–13</div></section>`;$('#print').addEventListener('click',()=>window.print());
}
function sourcesPage(){
 $('#main').innerHTML=`<div class="page-intro"><div class="eyebrow">READ THE ORIGINALS</div><h1>Built from<br><em>your course.</em></h1><p>Cornell CS 2110 · Fall 2026 · Lectures 22–27 only.</p></div><div class="sources-list">${lectures.map(l=>`<article><span class="nav-number">${l.id}</span><div><h3>${l.title}</h3><div class="source-links">${linksFor(l.id)}</div></div></article>`).join('')}<article><span class="nav-number">D12</span><div><h3>Lights Out · Swing & events</h3><div class="source-links"><a href="${course}discussions/dis12">Handout ↗</a><a href="${course}discussions/dis12-solution.zip">Solution Java ↓</a></div></div></article><article><span class="nav-number">D13</span><div><h3>Synchronized buffers</h3><div class="source-links"><a href="${course}discussions/dis13/">Handout ↗</a><a href="${course}discussions/dis13/solutions/">Solutions ↗</a></div></div></article></div><div class="source-note">Java excerpts are labeled and attributed to the course release archives. Diagrams, traces, practice questions, and derived GUI costs are study aids. The bounded-buffer snippet is explicitly labeled as adapted. No A6 implementation or material outside the requested lectures is included.</div>`;
}
function notFound(){ $('#main').innerHTML='<div class="page-intro"><h1>A wrong turn.</h1><p>This page is not in the revision map.</p><a class="button primary" href="#home">Back to overview →</a></div>' }
function route(){
 const focusContent=$('#menu-toggle').getAttribute('aria-expanded')==='true'&&$('#nav').contains(document.activeElement);
 setMenu(false);
 cleanup();cleanup=()=>{};const [page,raw]=(location.hash.slice(1)||'home').split('/');const id=Number(raw);
 document.body.classList.toggle('sheet-page',page==='sheet');
 const title=page==='lecture'?lectures.find(l=>l.id===id)?.title:({home:'Overview',practice:'Practice questions',sheet:'Cheat sheet',sources:'Sources'})[page];
 $('#breadcrumb').innerHTML=`CS 2110 <span>/</span> ${escape(title||'Not found')}`;document.title=`${title||'Not found'} · CS 2110 revision lab`;
 $('#nav').querySelectorAll('a').forEach(a=>{const active=a.dataset.page===(page==='lecture'?`lecture/${id}`:page);a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(page==='home')home();else if(page==='lecture')lecturePage(id);else if(page==='practice')practicePage(id||22);else if(page==='sheet')cheatSheet();else if(page==='sources')sourcesPage();else notFound();
 updateProgress();if(focusContent)$('#main').focus({preventScroll:true});window.scrollTo(0,0);
}
function setMenu(open){$('#menu-toggle').setAttribute('aria-expanded',String(open))}
$('#menu-toggle').addEventListener('click',e=>setMenu(e.currentTarget.getAttribute('aria-expanded')==='false'));
$('.sidebar').addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#menu-toggle').getAttribute('aria-expanded')==='true'){setMenu(false);$('#menu-toggle').focus()}
});
$('#nav').addEventListener('click',e=>{
 const link=e.target.closest('a');
 if(link?.hash===location.hash&&$('#menu-toggle').getAttribute('aria-expanded')==='true'){setMenu(false);$('#main').focus()}
});
function themeLabel(){const dark=document.documentElement.dataset.theme==='dark';$('#theme').setAttribute('aria-label',`Switch to ${dark?'light':'dark'} mode`);$('#theme').textContent=dark?'☀':'◐'}
$('#theme').addEventListener('click',()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('2110-theme',document.documentElement.dataset.theme)}catch{}themeLabel()});
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#main').focus();$('#main').scrollIntoView()});
navigation();themeLabel();window.addEventListener('hashchange',route);route();
