import assert from 'node:assert/strict';
import {makeMazeTerrain} from '../maze-layout.mjs';
const counts={1:0,2:0,3:0};let stacked=0;
for(let story=0;story<10;story++){
 const local=new Set();
 for(let room=0;room<10;room++){
  if(!story&&!room)continue;
  const L=makeMazeTerrain({story,room,seed:'itaewon'});counts[L.floors]++;local.add(L.floors);
  assert.equal(new Set(L.nodes.map(n=>n.storey)).size,L.floors);
  assert.ok(Math.max(...L.nodes.map(n=>n.y))>=(L.floors-1)*5.8-.001);
  const reached=new Set([0]);let previous=-1;
  while(previous!==reached.size){previous=reached.size;for(const e of L.edges)if(reached.has(e.a)||reached.has(e.b)){reached.add(e.a);reached.add(e.b);}}
  assert.equal(reached.size,L.nodes.length,'storeys must be connected');
  if(L.stacked){stacked++;assert.equal(L.edges.filter(e=>e.vertical).length,L.floors-1);assert.ok(L.nodes.some(a=>L.nodes.some(b=>a.storey!==b.storey&&Math.abs(a.x-b.x)<a.w&&Math.abs(a.z-b.z)<a.d)),'stacked floors need plan overlap');}
 }
 assert.equal(local.size,3,'each district needs all three floor counts');
}
assert.deepEqual(counts,{1:31,2:34,3:34});console.log({counts,stacked});
