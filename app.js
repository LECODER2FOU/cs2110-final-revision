import {lectures, practice, course} from './content.js';
import {sourceCode} from './sources.js';
import {nodes,adjacency,weighted,traversalSnapshots,dijkstraSnapshots,raceFrames,createBuffer,bufferAction} from './algorithms.js';

const $ = (s,root=document)=>root.querySelector(s);
const escape = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
let reviewed=read('2110-reviewed',{}), mastered=read('2110-mastered',{}), cleanup=()=>{};
const totalReviewed=()=>Object.values(reviewed).filter(Boolean).length;
const arrow='<span aria-hidden="true">↗</span>';
const chips=items=>items.length?items.map(x=>`<span class="chip">${escape(x)}</span>`).join(''):'<span class="empty-set">∅</span>';
const svg=(body,label,viewBox='0 0 640 290')=>`<svg viewBox="${viewBox}" role="img" aria-label="${escape(label)}">${body}</svg>`;
const box=(x,y,w,h,label,cls='')=>`<g class="diagram-box ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle">${escape(label)}</text></g>`;
const line=(x,y,a,b,cls='')=>`<path class="connector ${cls}" d="M${x},${y} L${a},${b}"/>`;
function flow(labels,label='Concept flow') {
 const w=600/labels.length;
 return svg(labels.map((l,i)=>box(i*w+5,20,w-25,48,l)+(i<labels.length-1?line((i+1)*w-18,44,(i+1)*w+2,44):'')).join(''),label,'0 0 600 90');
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
 const positions=[[20,46],[280,46],[20,202],[280,202],[540,202],[800,202]];
 const map=lectures.map((l,i)=>({l,x:positions[i][0],y:positions[i][1]}));
 const node=({l,x,y})=>`<a href="#lecture/${l.id}" class="map-node ${l.color}" aria-label="Lecture ${l.id}: ${l.title}"><rect x="${x}" y="${y}" width="190" height="76" rx="9"/><text class="map-kicker" x="${x+16}" y="${y+23}">LECTURE ${l.id}</text><text class="map-title" x="${x+16}" y="${y+49}">${l.id===24?'GUI components':l.id===25?'Events & the EDT':l.short}</text><text x="${x+168}" y="${y+24}" class="map-arrow">↗</text></a>`;
 return svg(`<defs><marker id="map-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 6 3 0 6" class="arrow-fill"/></marker></defs><g class="map-lines"><path d="M210 84 H280"/><path d="M115 122 V202"/><path d="M210 240 H280"/><path d="M470 240 H540"/><path d="M730 240 H800"/><path d="M375 122 V170 H635 V202" class="dashed"/></g><g class="map-labels"><text x="245" y="73" text-anchor="middle">extend</text><text x="128" y="167">represent</text><text x="245" y="228" text-anchor="middle">events</text><text x="505" y="228" text-anchor="middle">threads</text><text x="765" y="228" text-anchor="middle">coordinate</text><text x="505" y="159" text-anchor="middle">long work leaves the EDT</text></g>${map.map(node).join('')}`,'Concept map: graph traversals lead to shortest paths; GUI components lead to events and the EDT, then concurrency and synchronization. Long shortest-path computations connect to concurrency.','0 0 1010 312');
}
function miniDiagram(id){
 if(id===22||id===23) return svg(`<path class="connector" d="M25 60 85 25 150 60 85 98 25 60 85 25 85 98"/>${[[25,60],[85,25],[150,60],[85,98]].map(([x,y],i)=>`<circle class="mini-node n${i}" cx="${x}" cy="${y}" r="10"/>`).join('')}${id===23?'<text x="113" y="33">4</text><text x="115" y="96">2</text>':''}`,'Graph connections','0 0 180 120');
 if(id===24)return svg(box(56,8,70,25,'JFrame')+line(90,33,90,52)+line(30,52,150,52)+[30,90,150].map((x,i)=>line(x,52,x,65)+box(x-24,65,48,25,['label','panel','button'][i])).join(''),'Swing component tree','0 0 180 110');
 if(id===25)return svg([15,69,123].map((x,i)=>box(x,30,43,40,['event','listen','handle'][i])+(i<2?line(x+43,50,x+54,50):'')).join(''),'Event flow','0 0 180 110');
 return svg([30,67].map((y,i)=>`<text x="8" y="${y+15}">T${i+1}</text>`+line(35,y+10,170,y+10)+[0,1,2].map(n=>`<rect class="timeline-block ${id===27?'safe':''}" x="${40+n*43+(i?15:0)}" y="${y}" width="${id===27?28:36}" height="20" rx="3"/>`).join('')).join(''),'Thread timelines','0 0 200 110');
}
function checklist(l){return `<div class="topic-checks">${l.topics.map((t,i)=>`<label><input type="checkbox" data-topic="${l.id}-${i}" ${reviewed[`${l.id}-${i}`]?'checked':''}><span>${t}</span></label>`).join('')}</div>`}
function home(){
 $('#main').innerHTML=`<section class="hero"><div><div class="eyebrow"><span class="tiny-dot"></span> THE FINAL STRETCH · CS 2110</div><h1>Make the<br><em>connections.</em></h1><p>Six lectures. One bigger picture.<br>See it, trace it, then test yourself.</p><div class="hero-actions"><a class="button primary" href="#lecture/22">Start revising <span>→</span></a><a class="text-link" href="#practice">Jump into practice ↗</a></div></div><div class="hero-aside"><div class="revision-stamp"><span>YOUR REVISION</span><strong>22—27</strong><small>GRAPHS → THREADS</small><div class="stamp-line"></div><span>FINAL EXAM</span><b>Wednesday, Dec 16</b><small>FALL 2026 · CORNELL</small></div></div></section><section class="map-card"><div class="section-heading"><div><span class="eyebrow">THE BIG PICTURE</span><h2>Nothing here stands alone.</h2></div><span class="muted small">Select a concept to explore ↗</span></div><div class="map-scroll">${conceptMap()}</div><div class="map-caption"><span><i class="legend-dot red"></i> Explore graphs</span><span><i class="legend-dot blue"></i> Build interfaces</span><span><i class="legend-dot green"></i> Coordinate work</span></div></section><section class="study-section"><div class="section-heading"><div><span class="eyebrow">YOUR STUDY CHECKLIST</span><h2>Small steps. Solid understanding.</h2></div><div class="review-meter"><span class="progress-ring"></span><span><strong id="review-count">${totalReviewed()} / 24</strong><small>TOPICS REVIEWED</small></span></div></div><div class="lecture-grid">${lectures.map(l=>`<article class="lecture-card ${l.color}"><a class="lecture-card-heading" href="#lecture/${l.id}"><div><span class="eyebrow">LECTURE ${l.id}</span><h3>${l.title}</h3></div><span class="circle-arrow">↗</span></a><div class="mini-illustration">${miniDiagram(l.id)}</div>${checklist(l)}<a class="card-bottom" href="#lecture/${l.id}">Explore lecture <span>→</span></a></article>`).join('')}</div></section><section class="practice-banner"><div><span class="eyebrow">LESS REREADING. MORE RECALL.</span><h2>Ready to put it to the test?</h2><p>36 trace-it, fix-it, explain-it questions. Answers stay hidden.</p></div><a href="#practice" class="button primary">Open practice <span>→</span></a></section>`;
 $('#main').querySelectorAll('[data-topic]').forEach(input=>input.addEventListener('change',()=>{reviewed[input.dataset.topic]=input.checked;save('2110-reviewed',reviewed);updateProgress()}));
 updateProgress();
}

function graphDiagram(state,isWeighted=false){
 const pos={s:[52,155],a:[216,65],c:[216,245],b:[414,65],d:[414,245],t:[585,155]};
 let edges='',labels='';
 const graph=isWeighted?weighted:Object.fromEntries(Object.entries(adjacency).map(([k,vs])=>[k,vs.map(v=>[v,null])]));
 for(const [from,es]of Object.entries(graph)) for(const[to,weight]of es){
  const [x,y]=pos[from],[a,b]=pos[to],len=Math.hypot(a-x,b-y),ux=(a-x)/len,uy=(b-y)/len;
  const active=state.edge?.[0]===from&&state.edge?.[1]===to;
  const parent=isWeighted&&state.prev[to]===from;
  edges+=`<path class="graph-edge ${active?'active-edge':''} ${parent?'parent-edge':''}" d="M${x+ux*25} ${y+uy*25} L${a-ux*29} ${b-uy*29}" marker-end="url(#graph-arrow)"/>`;
  if(isWeighted){const fraction=(from==='a'&&to==='d')||(from==='c'&&to==='b')?0.3:0.5;const mx=x+(a-x)*fraction+uy*12,my=y+(b-y)*fraction-ux*12;labels+=`<rect class="weight-bg" x="${mx-11}" y="${my-13}" width="22" height="23" rx="5"/><text class="weight" x="${mx}" y="${my+4}" text-anchor="middle">${weight}</text>`}
 }
 return svg(`<defs><marker id="graph-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 6 3 0 6" class="graph-arrow"/></marker></defs>${edges}${labels}${nodes.map(v=>{const[x,y]=pos[v];const status=state.current===v?'visiting':state.settled.includes(v)?'settled':state.discovered.includes(v)?'frontier':'far';return `<g class="graph-node ${status}"><circle cx="${x}" cy="${y}" r="24"/><text x="${x}" y="${y+6}" text-anchor="middle">${v}</text>${isWeighted?`<text class="node-distance" x="${x}" y="${y<100?y-41:y+44}" text-anchor="middle">d = ${state.distance[v]??'∞'}</text>`:''}</g>`}).join('')}`,'Directed graph, source s. Vertex colors show current traversal status.','0 0 640 320');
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
  $('#graph').innerHTML=graphDiagram(s,id===23);$('.trace-message',root).textContent=s.message;
  $('#state').innerHTML=id===23?`<div class="state-title">DISCOVERED MAP</div><table class="distance-table"><thead><tr><th>v</th><th>d(s,v)</th><th>prev</th></tr></thead><tbody>${nodes.map(v=>`<tr class="${s.current===v?'current-row':''}"><td>${v}</td><td>${s.distance[v]??'∞'}</td><td>${s.prev[v]??'—'}</td></tr>`).join('')}</tbody></table><div class="state-title">PRIORITY QUEUE · MIN FIRST</div><div>${chips(s.frontier.map(v=>`${v}: ${s.distance[v]}`))}</div><div class="state-title">SETTLED</div><div>${chips(s.settled)}</div><div class="state-title">FAR-OFF · UNDISCOVERED</div><div>${chips(nodes.filter(v=>!s.discovered.includes(v)))}</div>`:`<div class="state-title">${mode==='bfs'?'QUEUE · FRONT → BACK':'RUNTIME STACK · BOTTOM → TOP'}</div><div>${chips(s.frontier)}</div><div class="state-title">DISCOVERED SET</div><div>${chips(s.discovered)}</div><div class="state-title">VISITED SET · VISIT ORDER</div><div>${chips(s.visited)}</div><div class="state-title">SETTLEMENT ORDER</div><div>${chips(s.settled)}</div>`;
  $('#invariant-text').textContent=id===23?'At the start of each main-loop iteration: settled distances are final, and the closest frontier vertex has its true shortest distance. Each visit relaxes outgoing edges before settlement.':mode==='bfs'?'The FIFO queue visits vertices in nondecreasing level order. Mark each vertex discovered when it enters the queue.':'Discovered vertices are never revisited. Active runtime frames form a path from s to the current vertex.';
 });
 root.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;root.querySelectorAll('[data-mode]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',x===b)});controller.reset()}));cleanup=()=>controller.dispose();
}

function guiLab(){
 const root=$('#lab');
 root.innerHTML=`<div class="lab-top"><div><span class="eyebrow">STRUCTURE → VIEW</span><h3>A view is a tree of components.</h3></div></div><div class="two-diagrams"><div><h4>Containment, not inheritance</h4>${svg(box(225,15,150,45,'JFrame')+line(300,60,300,90)+line(100,90,500,90)+[100,300,500].map((x,i)=>line(x,90,x,110)+box(x-75,110,150,45,['JLabel','JPanel','JButton'][i])).join('')+line(300,155,300,190)+box(205,190,190,44,'9 × JButton'),'JFrame contains label, panel, and reset button; the panel contains nine buttons.','0 0 600 255')}<p class="small muted">parent.add(child) establishes containment.</p></div><div><h4>Model → controller → view</h4>${flow(['Model state','Click handler','Widgets'])}<div class="mvc-cards"><span><b>Model</b>symbols, turn, winner</span><span><b>View</b>buttons, label, paint</span><span><b>Controller</b>listeners, move, reset</span></div></div></div><div class="layout-pair"><div><h4>BorderLayout <small>JFrame default</small></h4>${svg(box(10,8,280,35,'NORTH · turn label')+box(10,49,46,105,'WEST')+box(62,49,176,105,'CENTER · grid','highlight')+box(244,49,46,105,'EAST')+box(10,160,280,35,'SOUTH · reset'),'BorderLayout has five regions','0 0 300 205')}</div><div><h4>GridLayout(3,3) <small>equal-sized cells</small></h4>${svg(Array.from({length:9},(_,i)=>box(15+i%3*92,8+Math.floor(i/3)*63,84,55,String(i),'highlight')).join(''),'GridLayout fills equal cells in row-major order, zero through eight.','0 0 300 205')}</div></div><div class="invariant"><span>THE PAINT CYCLE</span>${flow(['state changes','repaint()','EDT schedules','paintComponent(g)'])}<p>super.paintComponent(g) first. Coordinates start at the upper-left.</p></div>`;
}

function eventLab(){
 const root=$('#lab');let step=0;
 const steps=[['Click → ActionEvent','The button is the event source. The event enters Swing’s queue.'],['EDT → listener','Swing invokes the registered ActionListener.'],['Handler → model','The handler processes the move and changes the model.'],['Model → observers','firePropertyChange("Turn", old, new) notifies the turn-label observer.'],['View → repaint request','Update label, request repaint(), return promptly to the event loop.']];
 root.innerHTML=`<div class="lab-top"><div><span class="eyebrow">EVENT → LISTENER → HANDLER</span><h3>You register the response. Swing chooses when.</h3></div><button id="event-step" class="button primary">Simulate a click →</button></div><div id="event-flow"></div><div class="trace-message" aria-live="polite"></div><div class="two-diagrams"><div><h4>Main and the EDT</h4>${svg('<text x="10" y="44">main</text><text x="10" y="123">EDT</text>'+line(74,40,190,40)+line(190,40,240,119)+box(82,17,108,44,'invokeLater')+box(240,96,140,44,'create widgets')+line(380,118,398,118)+box(398,96,180,44,'event loop → callbacks'),'Main schedules GUI creation on the EDT, then returns. The EDT constructs widgets and runs the event loop.','0 0 600 168')}</div><div><h4>Keep the EDT moving</h4>${svg('<text x="8" y="39">EDT</text>'+box(65,15,105,40,'click')+box(178,15,235,40,'slow handler')+box(421,15,140,40,'paint waits')+'<text x="8" y="111">EDT</text>'+box(65,87,105,40,'click')+box(178,87,105,40,'return')+box(291,87,105,40,'paint')+'<path class="connector dashed" d="M225 127 V146 H460"/><text x="325" y="164">long work → background thread</text>','A long EDT handler delays painting; a short handler leaves time for later events.','0 0 600 185')}</div></div><div class="invariant"><span>OBSERVER PATTERN</span>${flow(['source','fire property','registered observer','view update'])}<p>ActionListener is functional → lambda. Multi-method listeners → class or adapter.</p></div>`;
 function render(){
  $('#event-flow').innerHTML=svg(steps.map((s,i)=>box(8+i*126,30,112,65,['Event','Listener','Handler','Property','View'][i],i===step?'highlight':'')+(i<4?line(120+i*126,62,134+i*126,62):'')).join(''),'A click travels through listener, handler, property change, and view update.','0 0 640 125');
  $('.trace-message',root).textContent=steps[step].join(' · ');$('#event-step').textContent=step===4?'New click ↺':step===0?'Dispatch event →':'Next stage →';
 }
 $('#event-step').addEventListener('click',()=>{step=(step+1)%5;render()});render();
}

function raceLab(){
 const root=$('#lab');let locked=false;
 root.innerHTML=`<div class="lab-top"><div><span class="eyebrow">TWO THREADS · ONE SHARED VALUE</span><h3>A single line is not a single instruction.</h3></div><div class="segmented"><button data-lock="false" class="selected" aria-pressed="true">Race condition</button><button data-lock="true" aria-pressed="false">Same mutex</button></div></div><div id="race-diagram"></div><div class="trace-message" aria-live="polite"></div>${playerControls()}<div class="invariant"><span>SEPARATE STACKS, SHARED HEAP</span>${flow(['Thread A: local v','Shared a[0]','Thread B: local v'])}<p>start(): new thread · run(): current thread · join(): wait for target · sleep(): pause current</p></div>`;
 const controller=player(root,()=>raceFrames(locked),s=>{
  const timeline=['Ar','Br','Aw','Bw'];
  $('#race-diagram').innerHTML=svg(['A','B'].map((thread,i)=>{const y=44+i*80;return `<text x="12" y="${y+25}">Thread ${thread}</text>`+line(105,y+20,610,y+20)+timeline.map((action,n)=>{const schedule=locked?['Ar','Aw','Br','Bw']:timeline;const a=schedule[n];return a[0]===thread?box(115+n*120,y,108,42,`${a[1]==='r'?'read':'write'}${s.done.includes(a)?' ✓':''}`,s.done.at(-1)===a?'highlight':''):''}).join('')}).join('')+box(230,217,170,50,`Shared a[0] = ${s.value}`,'highlight')+`<text x="20" y="246">A local v = ${s.local.A??'—'}</text><text x="430" y="246">B local v = ${s.local.B??'—'}</text><text x="320" y="298" text-anchor="middle">${locked?'A holds the mutex for read + write; B enters only after A releases it.':'Possible interleaving: both reads occur before either write.'}</text>`,'Thread interleaving timeline with separate local values and shared counter.','0 0 640 325');
  $('.trace-message',root).textContent=s.message;
 });
 root.querySelectorAll('[data-lock]').forEach(b=>b.addEventListener('click',()=>{locked=b.dataset.lock==='true';root.querySelectorAll('[data-lock]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',x===b)});controller.reset()}));cleanup=()=>controller.dispose();
}

function bufferLab(){
 const root=$('#lab');let state=createBuffer(3);
 root.innerHTML=`<div class="lab-top"><div><span class="eyebrow">DISCUSSION 13 · SYNCHRONIZED BUFFER</span><h3>Full? Wait for space. Empty? Wait for data.</h3></div><button id="buffer-reset" class="icon-button" aria-label="Reset buffer">↺</button></div><div id="buffer-diagram"></div><div class="buffer-buttons"><button id="produce" class="button primary">Producer: enqueue +</button><button id="consume" class="button">Consumer: dequeue −</button></div><div id="buffer-log" class="trace-message" aria-live="polite"></div><div class="invariant"><span>GUARDED BY THIS</span><p>0 ≤ size ≤ capacity · iTail = (iHead + size) % capacity</p>${flow(['acquire mutex','while: wait()','change state','notifyAll → exit'])}</div><div class="two-diagrams"><div><h4>Waiting ≠ owning the mutex</h4>${flow(['wait: release','wait set','notifyAll','reacquire + recheck'])}<p class="small muted">notifyAll does not release the mutex. wait releases only its target mutex.</p></div><div><h4>Break the deadlock cycle</h4>${svg(box(20,20,230,42,'T1 holds clean, wants dirty')+box(340,20,230,42,'T2 holds dirty, wants clean')+'<path class="connector" d="M250 41 H340 M455 62 V92 H135 V62"/><text x="300" y="126" text-anchor="middle">Fix: both acquire clean → dirty, in the same order.</text>','Two threads holding different locks and each requesting the other form a deadlock.','0 0 600 150')}</div></div>`;
 function render(){
  $('#buffer-diagram').innerHTML=svg(`<text x="44" y="35">PRODUCER →</text><text x="465" y="35">→ CONSUMER</text>${state.store.map((x,i)=>box(125+i*137,65,115,76,x===null?'empty':`item ${x}`,x!==null?'highlight':'')+`<text x="${182+i*137}" y="162" text-anchor="middle">index ${i}</text>`).join('')}<text x="320" y="205" text-anchor="middle">size = ${state.size} / ${state.capacity} · iHead = ${state.head} · iTail = ${state.tail}</text><text x="320" y="244" text-anchor="middle">Wait set: ${state.waiting.length?state.waiting.join(', '):'∅'} · Mutex free between operations</text>`,'Three-slot ring buffer showing array contents, size, head, tail, and waiting threads.','0 0 640 270');
  $('#buffer-log').innerHTML=state.log.map(escape).join('<br>');
 }
 $('#produce').addEventListener('click',()=>{state=bufferAction(state,'produce');render()});$('#consume').addEventListener('click',()=>{state=bufferAction(state,'consume');render()});$('#buffer-reset').addEventListener('click',()=>{state=createBuffer(3);render()});render();
}

function lecturePage(id){
 const l=lectures.find(l=>l.id===id);if(!l){notFound();return}
 $('#main').innerHTML=`<div class="page-intro ${l.color}"><div class="eyebrow">LECTURE ${id} <span> / </span> ${l.group.toUpperCase()}</div><h1>${l.title}<span class="heading-period">.</span></h1><p>${l.subtitle}</p><div class="source-links">${linksFor(id)}</div></div><section class="key-ideas"><div class="section-heading"><h2>The essentials</h2><span class="eyebrow">FOUR IDEAS TO KEEP</span></div><div class="ideas-grid">${l.ideas.map(([title,body],i)=>`<article><span class="idea-number">0${i+1}</span><h3>${title}</h3><p>${body}</p></article>`).join('')}</div></section><section id="lab" class="lab-card"></section><div class="lecture-bottom-grid"><section><div class="section-heading"><h2>Read the Java</h2><span class="eyebrow">FROM THE COURSE</span></div><div class="code-tabs" id="code-tabs"></div><div class="code-card"><div class="code-header"><span id="code-title"></span><a id="code-source" target="_blank" rel="noreferrer">Original source ↗</a></div><pre><code id="code-content"></code></pre><p id="code-note" class="small"></p></div></section><section class="trap-section"><span class="eyebrow">DON’T FALL FOR IT</span><h2>Common exam traps</h2>${l.traps.map((t,i)=>`<div class="trap"><span>0${i+1}</span><p>${t}</p></div>`).join('')}</section></div><section class="complexity"><div class="section-heading"><h2>The cost of doing it</h2><span class="eyebrow">TIME & SPACE</span></div><div class="table-scroll"><table><thead><tr><th>Operation / assumption</th><th>Time</th><th>Auxiliary space</th></tr></thead><tbody>${l.complexity.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="small muted">${l.complexityNote}</p>${l.extra?`<p class="source-note">${l.extra}</p>`:''}</section><div class="page-next"><a class="button" href="#practice/${id}">Practice lecture ${id} →</a><a class="text-link" href="#${id<27?`lecture/${id+1}`:'sheet'}">${id<27?'Next lecture':'Open cheat sheet'} →</a></div>`;
 if(id===22||id===23)graphLab(id);else if(id===24)guiLab();else if(id===25)eventLab();else if(id===26)raceLab();else bufferLab();
 // Concise verbatim release excerpts, with a separately labeled discussion adaptation.
 const codes={22:[['DFS traversal','22/Traversals.java'],['BFS traversal','22/BFS.java']],23:[['Dijkstra','23/DijkstraDemo.java']],24:[['Initialize on the EDT','24/TicTacToeGraphical.java'],['Update & paint','24/TicTacToeCell.java']],25:[['Register listeners','25/TicTacToeGraphical.java'],['Handle a click','25/TicTacToeGrid.java']],26:[['Race condition','26/RaceConditionDemo.java'],['run / start','26/TwoThreadsDemo.java'],['sleep / join','26/SleepJoinDemo.java']],27:[['Guard a condition','27/KitchenSimulation.java'],['Bounded buffer','buffer']]};
 const bufferCode=`// Discussion 13 pattern (adapted from the handout).
// Inside ConcurrentRingBuffer<T>; all state guarded by this.
public synchronized void enqueue(T x) throws InterruptedException {
    while (size == store.length) {
        wait();
    }
    store[iTail] = x;
    iTail = (iTail + 1) % store.length;
    size += 1;
    notifyAll();
}

public synchronized T dequeue() throws InterruptedException {
    while (size == 0) {
        wait();
    }
    T ans = store[iHead];
    store[iHead] = null;
    iHead = (iHead + 1) % store.length;
    size -= 1;
    notifyAll();
    return ans;
}`;
 const setCode=index=>{
  const [title,key]=codes[id][index],s=sourceCode[key];$('#code-title').textContent=title;$('#code-content').textContent=key==='buffer'?bufferCode:s.text;$('#code-source').href=key==='buffer'?course+'discussions/dis13/':s.source;$('#code-note').textContent=key==='buffer'?'Adapted study implementation, not a verbatim lecture excerpt.':'Course excerpt · indentation normalized · '+s.file;
  $('#code-tabs').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('selected',i===index);b.setAttribute('aria-pressed',i===index)})
 };
 $('#code-tabs').innerHTML=codes[id].map(([name],i)=>`<button data-code="${i}">${name}</button>`).join('');$('#code-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-code]');if(b)setCode(Number(b.dataset.code))});setCode(0);
}

function practicePage(id=22){
 if(!practice[id])id=22;
 const l=lectures.find(l=>l.id===id);
 $('#main').innerHTML=`<div class="page-intro"><div class="eyebrow">ACTIVE RECALL · 36 QUESTIONS</div><h1>Try first.<br><em>Then reveal.</em></h1><p>Trace on paper. Say it out loud. Check your reasoning.</p></div><div class="practice-tabs" aria-label="Choose a lecture">${lectures.map(l=>`<a class="${l.id===id?'selected':''}" href="#practice/${l.id}"><span>${l.id}</span>${l.short}</a>`).join('')}</div><div class="section-heading"><div><span class="eyebrow">LECTURE ${id}</span><h2>${l.title}</h2></div><span class="muted small" id="mastered-count"></span></div><div class="questions">${practice[id].map(([title,q,a],i)=>`<article class="question"><div class="question-number">${String(i+1).padStart(2,'0')}</div><div><div class="question-top"><h3>${title}</h3><label class="mastered-check"><input type="checkbox" data-mastered="${id}-${i}" ${mastered[`${id}-${i}`]?'checked':''}> Got it</label></div><p>${escape(q)}</p><details><summary>Reveal answer <span>+</span></summary><div class="answer">${escape(a)}</div></details></div></article>`).join('')}</div><p class="small muted">Original revision questions, not official exam questions. “Got it” is self-assessment; progress is saved on this device.</p><div class="page-next"><a class="button" href="#lecture/${id}">← Revisit the lecture</a><a class="text-link" href="#practice/${id<27?id+1:22}">Next question set →</a></div>`;
 function count(){ $('#mastered-count').textContent=`${practice[id].filter((_,i)=>mastered[`${id}-${i}`]).length} of 6 marked “got it”` }
 $('#main').querySelectorAll('[data-mastered]').forEach(b=>b.addEventListener('change',()=>{mastered[b.dataset.mastered]=b.checked;save('2110-mastered',mastered);count()}));count();
}

function cheatSheet(){
 const summaries=[
 ['Explore the graph','DFS: recurse deeply; backtrack. pre = visitation, post = settlement.','BFS: FIFO frontier; discovered on enqueue. Visits by level.','Discovered set prevents cycles. Source search covers reachable vertices.','Time O(V+E), extra space O(V); expected O(1) hashing.'],
 ['Find the shortest path','BFS: level = shortest unweighted distance; save prev on discovery.','Dijkstra: non-negative weights; remove minimum frontier distance.','Relax: if d(v)+w(v,u)<d(u), update d, prev, PQ priority.','Settled d is final; frontier minimum is safe to settle. Trace prev backward.','Heap+map: O((V+E) log V) time, O(V) extra; demo updates are linear.'],
 ['Assemble the view','Model = state; view = widgets; controller = response logic.','Containment: JFrame → JLabel, JPanel, JButton; JPanel → cells.','BorderLayout: N/S/E/W/C. GridLayout: equal cells, row-major.','invokeLater: build on EDT. add children → pack() → setVisible(true).','paintComponent(g): super first. State change → repaint(), not direct paint.'],
 ['Respond to events','Source → event → registered listener → handler → model/view.','addActionListener registers; actionPerformed runs on an event.','ActionListener is functional → lambda. e.getSource() identifies source.','firePropertyChange(name,old,new) → PropertyChangeListener.','EDT handles widgets and listeners. Keep handlers quick; long work off EDT.'],
 ['Trace concurrent code','Concurrency = time slicing and/or parallelism.','Threads: own stacks, shared process heap. Capture may alias mutable objects.','start(): new thread; run(): ordinary call.','join(): caller waits for target. sleep(): current thread pauses; not ordering.','Read → add → write is not atomic. Two increments can lose an update.'],
 ['Coordinate shared state','Same shared state → same mutex for all protected accesses.','synchronized instance method locks this; mutex released on exit.','while (!condition) wait(); releases target mutex; reacquires before return.','Change state → notifyAll(); wakees must compete, reacquire, recheck.','Buffer: wait full/empty → update store, index modulo C, size → notifyAll.','0≤size≤C. Operations O(1) after waiting; storage O(C); wait unbounded.','Deadlock: cyclic nested locks. Fix: consistent order or one shared lock.']
 ];
 $('#main').innerHTML=`<div class="page-intro no-print"><div class="eyebrow">THE TAKE-WITH-YOU VERSION</div><h1>One page.<br><em>All the essentials.</em></h1><p>A compact reference, not a substitute for tracing.</p><button id="print" class="button primary">Print / save as PDF ↓</button><span class="print-help">A4 landscape · one page · default scale</span></div><section class="cheat-sheet"><header><div><span class="eyebrow">CORNELL · FALL 2026</span><h2>CS 2110 / Final field notes</h2></div><span>LECTURES 22–27<br>WEDNESDAY, DECEMBER 16</span></header><div class="sheet-grid">${summaries.map(([title,...bullets],i)=>`<article><h3><span>${i+22}</span>${title}</h3><div class="sheet-diagram">${i===0?flow(['discover','visit','settle']):i===1?flow(['min d','relax','settle']):i===2?flow(['model','controller','view']):i===3?flow(['event','listener','handler']):i===4?flow(['read','add','write']):flow(['lock','while / wait','notifyAll'])}</div><ul>${bullets.map(x=>`<li>${escape(x)}</li>`).join('')}</ul></article>`).join('')}</div><div class="sheet-footer">V = vertices, E = edges, C = capacity · Reachable-subgraph bounds · Unofficial revision aid · Based on course lecture notes & discussions 12–13</div></section>`;$('#print').addEventListener('click',()=>window.print());
}
function sourcesPage(){
 $('#main').innerHTML=`<div class="page-intro"><div class="eyebrow">READ THE ORIGINALS</div><h1>Built from<br><em>your course.</em></h1><p>Cornell CS 2110 · Fall 2026 · Lectures 22–27 only.</p></div><div class="sources-list">${lectures.map(l=>`<article><span class="nav-number">${l.id}</span><div><h3>${l.title}</h3><div class="source-links">${linksFor(l.id)}</div></div></article>`).join('')}<article><span class="nav-number">D12</span><div><h3>Lights Out · Swing & events</h3><div class="source-links"><a href="${course}discussions/dis12">Handout ↗</a><a href="${course}discussions/dis12-solution.zip">Solution Java ↓</a></div></div></article><article><span class="nav-number">D13</span><div><h3>Synchronized buffers</h3><div class="source-links"><a href="${course}discussions/dis13/">Handout ↗</a><a href="${course}discussions/dis13/solutions/">Solutions ↗</a></div></div></article></div><div class="source-note">Java excerpts are labeled and attributed to the course release archives. Diagrams, traces, practice questions, and derived GUI costs are study aids. The bounded-buffer snippet is explicitly labeled as adapted. No A6 implementation or material outside the requested lectures is included.</div>`;
}
function notFound(){ $('#main').innerHTML='<div class="page-intro"><h1>A wrong turn.</h1><p>This page is not in the revision map.</p><a class="button primary" href="#home">Back to overview →</a></div>' }
function route(){
 cleanup();cleanup=()=>{};const [page,raw]=(location.hash.slice(1)||'home').split('/');const id=Number(raw);
 document.body.classList.toggle('sheet-page',page==='sheet');
 const title=page==='lecture'?lectures.find(l=>l.id===id)?.title:({home:'Overview',practice:'Practice questions',sheet:'Cheat sheet',sources:'Sources'})[page];
 $('#breadcrumb').innerHTML=`CS 2110 <span>/</span> ${escape(title||'Not found')}`;document.title=`${title||'Not found'} · CS 2110 revision lab`;
 $('#nav').querySelectorAll('a').forEach(a=>{const active=a.dataset.page===(page==='lecture'?`lecture/${id}`:page);a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(page==='home')home();else if(page==='lecture')lecturePage(id);else if(page==='practice')practicePage(id||22);else if(page==='sheet')cheatSheet();else if(page==='sources')sourcesPage();else notFound();
 updateProgress();window.scrollTo(0,0);
}
function themeLabel(){const dark=document.documentElement.dataset.theme==='dark';$('#theme').setAttribute('aria-label',`Switch to ${dark?'light':'dark'} mode`);$('#theme').textContent=dark?'☀':'◐'}
$('#theme').addEventListener('click',()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('2110-theme',document.documentElement.dataset.theme)}catch{}themeLabel()});
$('.skip').addEventListener('click',e=>{e.preventDefault();$('#main').focus();$('#main').scrollIntoView()});
navigation();themeLabel();window.addEventListener('hashchange',route);route();
