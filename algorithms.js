export const nodes = ['s','a','c','b','d','t'];
export const adjacency = {s:['a','c'],a:['b','d'],c:['d'],b:['t'],d:['t'],t:[]};
export const weighted = {s:[['a',4],['c',5]],a:[['b',5],['d',4]],c:[['a',3],['b',2],['d',1]],d:[['b',2],['t',7]],b:[['t',5]],t:[]};
const clone = value => JSON.parse(JSON.stringify(value));

export function traversalSnapshots(mode='bfs') {
  const frames=[], discovered=[], visited=[], settled=[], frontier=[];
  let current=null, edge=null;
  const snap = message => frames.push(clone({message,discovered,visited,settled,frontier,current,edge}));
  if(mode==='dfs') {
    snap('Begin at source s. Stack bottom → top.');
    function visit(v) {
      discovered.push(v);visited.push(v);frontier.push(v);current=v;edge=null;
      snap(`Discover and visit ${v}; push its runtime frame.`);
      for(const u of adjacency[v]) {
        current=v;edge=[v,u];
        if(!discovered.includes(u)) {snap(`Explore ${v} → ${u}; recurse.`);visit(u);}
        else snap(`Skip ${v} → ${u}: ${u} is already discovered.`);
      }
      settled.push(v);frontier.pop();current=frontier.at(-1)||null;edge=null;
      snap(`Settle ${v}; return and pop its frame.`);
    }
    visit('s');
  } else {
    discovered.push('s');frontier.push('s');snap('Discover s and enqueue it. Queue front → back.');
    while(frontier.length) {
      current=frontier.shift();visited.push(current);edge=null;snap(`Dequeue ${current}; begin its visit.`);
      for(const u of adjacency[current]) {
        edge=[current,u];
        if(!discovered.includes(u)) {discovered.push(u);frontier.push(u);snap(`Discover ${u}; enqueue it once.`);}
        else snap(`Skip ${current} → ${u}: already discovered.`);
      }
      settled.push(current);const v=current;current=null;edge=null;snap(`Settle ${v}; all outgoing edges explored.`);
    }
  }
  return frames;
}

export function dijkstraSnapshots() {
  const frames=[],discovered=['s'],visited=[],settled=[],frontier=['s'];
  const distance=Object.fromEntries(nodes.map(v=>[v,v==='s'?0:null]));
  const prev=Object.fromEntries(nodes.map(v=>[v,null]));
  let current=null,edge=null;
  const sort=()=>frontier.sort((a,b)=>distance[a]-distance[b]||a.localeCompare(b));
  const snap=message=>frames.push(clone({message,discovered,visited,settled,frontier,distance,prev,current,edge}));
  snap('Initialize d(s,s) = 0, prev(s) = null; add s to frontier. All other vertices are undiscovered (∞).');
  while(frontier.length) {
    sort();current=frontier.shift();visited.push(current);edge=null;
    snap(`Remove ${current} from frontier (min d(s,${current}) = ${distance[current]}). Begin visit.`);
    for(const [u,w] of weighted[current]) {
      edge=[current,u];const candidate=distance[current]+w;
      if(distance[u]===null) {
        distance[u]=candidate;prev[u]=current;
        discovered.push(u);frontier.push(u);
        sort();snap(`Discover ${u} via ${current} → ${u}: d(s,${u}) = ${candidate}, prev = ${current}; add to frontier.`);
      } else if(candidate<distance[u]) {
        const before=distance[u];distance[u]=candidate;prev[u]=current;
        sort();snap(`Shorter path to ${u} via ${current} → ${u}: ${before} → ${candidate}, prev = ${current}; updatePriority(${u}, ${candidate}).`);
      } else if(settled.includes(u)) {
        snap(`Check ${current} → ${u}: ${u} is already settled (candidate ${candidate} ≥ ${distance[u]}); no update.`);
      } else snap(`Check ${current} → ${u}: candidate ${candidate} ≥ ${distance[u]}; no update.`);
    }
    settled.push(current);const v=current;current=null;edge=null;snap(`Finish visiting ${v}: all outgoing edges processed. Settle ${v}; its shortest distance is final.`);
  }
  return frames;
}

export function raceFrames(locked=false) {
  const order=locked?['Ar','Aw','Br','Bw']:['Ar','Br','Aw','Bw'];
  let value=0;const local={A:null,B:null};
  const frames=[{value,local:{...local},done:[],message:'Shared a[0] = 0. Both threads will increment once.'}];
  const done=[];
  for(const action of order) {
    const [thread,op]=action;
    if(op==='r') local[thread]=value; else value=local[thread]+1;
    done.push(action);
    frames.push({value,local:{...local},done:[...done],message:op==='r'?`Thread ${thread} reads ${value} into its local v.`:`Thread ${thread} writes ${value} to a[0].${!locked&&done.length===4?' Lost update: expected 2.':''}`});
  }
  return frames;
}

export function createBuffer(capacity=3) {
  if(!Number.isInteger(capacity)||capacity<1) throw new RangeError('Positive capacity required');
  return {capacity,store:Array(capacity).fill(null),head:0,tail:0,size:0,waiting:[],next:1,log:['Empty buffer. Mutex: this.']};
}
// Each call models a complete synchronized operation, including monitor exit.
// Resumed waiters reacquire and recheck before their operation completes.
export function bufferAction(state,action) {
  const s=clone(state);s.log=[];
  if(!['produce','consume'].includes(action)) throw new RangeError('Unknown operation');
  function execute(type,resumed=false) {
    const blocked=type==='produce'?s.size===s.capacity:s.size===0;
    if(blocked) {
      if(!s.waiting.includes(type)) s.waiting.push(type);
      s.log.push(`${type==='produce'?'Producer':'Consumer'}: ${resumed?'rechecks; ':''}${type==='produce'?'full':'empty'} → wait(); releases this mutex.`);
      return false;
    }
    s.waiting=s.waiting.filter(x=>x!==type);
    if(type==='produce') {const item=s.next++;s.store[s.tail]=item;s.tail=(s.tail+1)%s.capacity;s.size++;s.log.push(`Producer ${resumed?'reacquires, rechecks, and ':''}enqueues ${item}.`);}
    else {const item=s.store[s.head];s.store[s.head]=null;s.head=(s.head+1)%s.capacity;s.size--;s.log.push(`Consumer ${resumed?'reacquires, rechecks, and ':''}dequeues ${item}.`);}
    s.log.push('notifyAll(); exit synchronized method → release mutex.');
    return true;
  }
  if(s.waiting.includes(action)) {s.log.push('That thread is waiting; the other thread must change the condition.');return s;}
  const waitingBefore=[...s.waiting];
  if(execute(action)) for(const waiter of waitingBefore) execute(waiter,true);
  return s;
}
