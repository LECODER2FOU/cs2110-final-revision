import test from 'node:test';
import assert from 'node:assert/strict';
import {nodes, adjacency, weighted, traversalSnapshots, dijkstraSnapshots, raceFrames, createBuffer, bufferAction} from '../algorithms.js';
import {lectures, practice} from '../content.js';
import {sourceCode} from '../sources.js';

test('BFS visits once in hop-distance order, DFS settles descendants first', () => {
  const bfs = traversalSnapshots('bfs');
  const dfs = traversalSnapshots('dfs');
  assert.deepEqual(bfs.at(-1).visited, ['s','a','c','b','d','t']);
  assert.deepEqual(dfs.at(-1).visited, ['s','a','b','t','d','c']);
  assert.deepEqual(dfs.at(-1).settled, ['t','b','d','a','c','s']);
  for (const frames of [bfs, dfs]) {
    for (const frame of frames) {
      assert.equal(new Set(frame.discovered).size, frame.discovered.length);
      assert.equal(new Set(frame.frontier).size, frame.frontier.length);
      for (const v of frame.settled) assert.ok(frame.visited.includes(v));
    }
    assert.deepEqual(new Set(frames.at(-1).settled), new Set(nodes));
    assert.equal(frames.at(-1).frontier.length, 0);
  }
});

test('DFS live frames form a source-to-current graph path', () => {
  for (const {frontier} of traversalSnapshots('dfs')) {
    for (let i=1; i<frontier.length; i++) {
      assert.ok(adjacency[frontier[i-1]].includes(frontier[i]));
    }
  }
});

test('Dijkstra final distances and predecessor paths match independent relaxation', () => {
  const distances = Object.fromEntries(nodes.map(v => [v, Infinity]));
  distances.s = 0;
  for(let i=0; i<nodes.length-1; i++) {
    for (const [v,edges] of Object.entries(weighted)) {
      for (const [u,w] of edges) distances[u] = Math.min(distances[u],distances[v]+w);
    }
  }
  const frames = dijkstraSnapshots();
  const final = frames.at(-1);
  assert.deepEqual(final.distance, distances);
  assert.deepEqual(final.distance, {s:0,a:4,c:5,b:7,d:6,t:12});
  for (const v of nodes.filter(v=>v!=='s')) {
    let cursor=v, cost=0, seen=new Set();
    while(cursor!=='s') {
      assert.ok(!seen.has(cursor)); seen.add(cursor);
      const prev=final.prev[cursor];
      cost += weighted[prev].find(([u])=>u===cursor)[1];
      cursor=prev;
    }
    assert.equal(cost,distances[v]);
  }
  for (const f of frames) {
    for (const v of f.settled) assert.equal(f.distance[v],distances[v]);
    if(f.current===null && f.frontier.length) {
      const closest=f.frontier[0];
      assert.equal(f.distance[closest],distances[closest], 'Frontier-minimum invariant holds at loop boundaries');
    }
  }
  assert.equal(final.frontier.length,0);
  const discoverSteps = frames.filter(f => /^Discover /.test(f.message));
  const updateSteps = frames.filter(f => /^Shorter path to /.test(f.message));
  assert.equal(discoverSteps.length, 5);
  assert.equal(updateSteps.length, 3);
  for (const f of discoverSteps) assert.match(f.message, /add to frontier/);
  for (const f of updateSteps) assert.match(f.message, /updatePriority/);
});

test('Snapshots are independent and preserve earlier states', () => {
  const frames=dijkstraSnapshots();
  assert.equal(frames[0].distance.a,null);
  frames.at(-1).distance.a=100;
  assert.equal(frames[0].distance.a,null);
});

test('Unlocked read-modify-write loses an update; a shared lock prevents it', () => {
  assert.equal(raceFrames(false).at(-1).value,1);
  assert.equal(raceFrames(true).at(-1).value,2);
  assert.deepEqual(raceFrames(true).map(frame=>frame.owner),[null,'A',null,'B',null]);
  assert.deepEqual(raceFrames(true).at(-1).order,['Ar','Aw','Br','Bw']);
});

test('Ring buffer blocks, releases the mutex, then wakes/rechecks the consumer', () => {
  const initial=createBuffer(3);
  const blocked=bufferAction(initial,'consume');
  assert.deepEqual(blocked.waiting,['consume']);
  assert.match(blocked.log.join(' '), /wait\(\); releases/);
  const notified=bufferAction(blocked,'produce');
  assert.equal(notified.size,1);
  assert.deepEqual(notified.waiting,[]);
  assert.deepEqual(notified.notified,['consume']);
  const resumed=bufferAction(notified,'consume',true);
  assert.equal(resumed.size,0);
  assert.deepEqual(resumed.waiting,[]);
  assert.match(resumed.log.join(' '), /Consumer A reacquires, rechecks/);
  assert.deepEqual(initial,createBuffer(3));
});

test('A full buffer wakes the producer after dequeue; tail wraps without overwrite', () => {
  let s=createBuffer(2);
  s=bufferAction(s,'produce');s=bufferAction(s,'produce');s=bufferAction(s,'produce');
  assert.deepEqual(s.waiting,['produce']);
  s=bufferAction(s,'consume');
  assert.deepEqual(s.notified,['produce']);
  s=bufferAction(s,'produce',true);
  assert.equal(s.size,2);
  assert.deepEqual(s.store,[3,2]);
  assert.equal(s.head,1);
  assert.equal(s.tail,1);
  assert.deepEqual(s.waiting,[]);
});

test('Both consumers are notified, but only the first to reacquire can take the item', () => {
  let s=createBuffer(2);
  s=bufferAction(s,'consume');
  s=bufferAction(s,'consumeB');
  s=bufferAction(s,'produce');
  assert.deepEqual(s.notified,['consume','consumeB']);
  s=bufferAction(s,'consumeB',true);
  assert.equal(s.size,0);
  assert.deepEqual(s.notified,['consume']);
  s=bufferAction(s,'consume',true);
  assert.equal(s.size,0);
  assert.deepEqual(s.waiting,['consume']);
  assert.deepEqual(s.notified,[]);
  assert.match(s.log.join(' '), /rechecks: empty → wait\(\)/);
});

test('All short producer/consumer schedules preserve ring-buffer invariants', () => {
  for (let mask=0;mask<256;mask++) {
    let s=createBuffer(3);
    for (let i=0;i<8;i++) {
      s=bufferAction(s,mask & (1<<i)?'produce':'consume');
      for (const thread of s.notified) s=bufferAction(s,thread,true);
      assert.ok(s.size>=0 && s.size<=s.capacity);
      assert.ok(s.head>=0 && s.head<s.capacity && s.tail>=0 && s.tail<s.capacity);
      assert.equal(s.store.filter(x=>x!==null).length,s.size);
      assert.equal((s.head+s.size)%s.capacity,s.tail);
      const queue=Array.from({length:s.size},(_,j)=>s.store[(s.head+j)%s.capacity]);
      assert.deepEqual(queue,[...queue].sort((a,b)=>a-b));
    }
  }
});

test('The Lecture 26 sleep and join excerpt shows what each thread does', () => {
  const snippet=sourceCode['26/SleepJoinDemo.java'].text;
  assert.match(snippet,/void countDown\(\)[\s\S]*Thread\.sleep\(1000\)/);
  assert.match(snippet,/other\.start\(\);\s+other\.join\(\);/);
});

test('Study scope is exactly six lectures, each with six questions and attributed code', () => {
  assert.deepEqual(lectures.map(l=>l.id),[22,23,24,25,26,27]);
  for (const l of lectures) {
    assert.equal(practice[l.id].length,6);
    for(const [title,question,answer] of practice[l.id]) assert.ok(title&&question&&answer);
    const excerpts=Object.entries(sourceCode).filter(([key])=>key.startsWith(l.id+'/'));
    assert.ok(excerpts.length>0,`Missing excerpts for ${l.id}`);
    for(const [,snippet] of excerpts) {
      assert.ok(snippet.text);
      assert.match(snippet.source,/cs2110\/2026fa\/lectures\/lec2[2-7]\//);
    }
  }
});
