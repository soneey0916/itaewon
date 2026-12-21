import {wallBlocked} from './wall-collision.mjs?v=wall-safe-local-1';
import {makeMazeTerrain} from './maze-layout.mjs?v=storeys-portrait-1';
import {landingJunctions,junctionContains} from './landing-junctions.mjs?v=junctions-1';
import {districtDLayout} from './district-d-layouts.mjs?v=d-three-plans-2';
import {spaceSpec}from './area-spaces.mjs?v=desktop-space-1';
import {makeStairPath,sampleStair,pointOnEdge} from './stair-path.mjs?v=junctions-1';
export {pointOnEdge,edgeWidth,edgeHeight} from './stair-path.mjs?v=junctions-1';
import {seeded} from './random.mjs?v=desktop-space-1';
export const FORMS=['돌의 원형 극장','반사광 무도장','안쪽으로 이어지는 가게','네온 협곡','돛의 군도','시각의 수직 탑','공중 정원','배관 우물','접힌 편지 방','긴 식탁 회랑'];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function makeTerrain(state){return makeMazeTerrain(state)}
function previousTerrain(state){
 const authored=districtDLayout(state);if(authored)return authored;
 const rand=seeded(`terrain:${state.seed}:${state.story}:${state.room}`),spec=spaceSpec(state),kind=spec.kind,raw=[],links=[];
 const node=(x,y,z,w=6.2,d=6.2)=>{raw.push({id:raw.length,x,y,z,w,d});return raw.length-1},link=(a,b)=>links.push([a,b]);
 if(kind===0){node(0,0,0,12,12);for(const p of [[-14,1.2,0],[14,2,0],[0,3,-14],[0,1.6,14],[-26,2.4,0],[26,3.2,0],[0,4.4,-26],[0,2.8,26]])node(...p,7,7);[[0,1],[0,2],[0,3],[0,4],[1,5],[2,6],[3,7],[4,8]].forEach(x=>link(...x))}
 if(kind===1){for(let i=0;i<9;i++){const a=i*Math.PI/3.6;node(Math.cos(a)*12,i*1.3,Math.sin(a)*12,6,6);if(i)link(i-1,i)}}
 if(kind===2){node(0,0,0,17,15);node(-16,2.5,-7);node(16,5,-7);node(-13,5,15);node(13,2.5,15);node(0,7.5,-23,9,7);[[0,1],[0,2],[0,3],[0,4],[1,5],[2,5],[3,4]].forEach(x=>link(...x))}
 if(kind===3){for(const p of [[0,0,12],[-9,0,12],[-9,1.2,2],[0,1.2,2],[9,2.4,2],[9,2.4,-9],[0,3.6,-9],[-9,3.6,-9],[0,4.8,-20]])node(...p,6.5,6.5);[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[3,6],[6,8]].forEach(x=>link(...x))}
 if(kind===4){for(const p of [[0,0,10],[-11,1.8,1],[10,3.6,-1],[-16,5.4,-12],[-2,4,-15],[14,7,-14],[3,8,-28]])node(...p,6.5,5.6);[[0,1],[0,2],[1,3],[1,4],[2,5],[4,5],[4,6]].forEach(x=>link(...x))}
 if(kind===5){for(let i=0;i<12;i++){node(i%2?5:-5,i*2.4,12-i*3.6,6,5.4);if(i)link(i-1,i)}}
 if(kind===6){node(0,0,0,11,11);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const id=node(Math.sin(a)*16,1.6+i*.8,Math.cos(a)*16,7,7);link(0,id);if(i%2===0){const out=node(Math.sin(a)*29,4+i*.8,Math.cos(a)*29);link(id,out)}}}
 if(kind===7){for(let i=0;i<8;i++){const a=i*Math.PI/2;node(Math.sin(a)*10,8-i*1.5,Math.cos(a)*10,7,7);if(i)link(i-1,i)}}
 if(kind===8){for(const p of [[-8,0,8,8,7],[-10,2.4,-5,7,6],[2,5,-12,8,7],[15,7.5,-4,9,7],[17,2.5,12,8,8],[3,-2.4,20,8,7],[-13,-5,23,9,7],[-22,-.8,6,7,7],[0,10,5,8,7],[27,5,-17,8,7]])node(...p);[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0],[2,8],[8,4],[3,9]].forEach(x=>link(...x))}
 if(kind===9){for(const p of [[0,0,18,12,10],[-13,0,5,9,9],[13,1.4,5,9,9],[-13,1.4,-10,9,9],[13,0,-10,9,9],[0,2.8,-24,14,10],[0,4.2,-41,10,8]])node(...p);[[0,1],[0,2],[1,3],[2,4],[3,5],[4,5],[5,6],[1,2],[3,4]].forEach(x=>link(...x))}
 // Per-room scale, reflection, rotation and branch change the actual geometry,
 // not only the photographs attached to it.
 const scale=(.58+rand()*.05)*(spec.flat?.8:1),vertical=spec.flat?0:.50+rand()*.12,angle=(rand()-.5)*.7,mirror=rand()<.5?-1:1;
 const nodes=raw.map(n=>{const x=n.x*scale*mirror,z=n.z*scale;return{...n,x:x*Math.cos(angle)-z*Math.sin(angle),z:x*Math.sin(angle)+z*Math.cos(angle),y:n.y*vertical,w:n.w*scale*(.95+rand()*.1),d:n.d*scale*(.95+rand()*.1)}});
 const edges=links.map(([a,b],id)=>{const A=nodes[a],B=nodes[b],len=Math.hypot(B.x-A.x,B.z-A.z),dx=(B.x-A.x)/len,dz=(B.z-A.z)/len,extent=n=>Math.min(Math.abs(dx)>.0001?n.w/2/Math.abs(dx):Infinity,Math.abs(dz)>.0001?n.d/2/Math.abs(dz):Infinity)-.035;const ea=extent(A),eb=extent(B),start={x:A.x+dx*ea,y:A.y,z:A.z+dz*ea},end={x:B.x-dx*eb,y:B.y,z:B.z-dz*eb};const mode=len>2.2?(id+state.story+state.room)%5:0,track=makeStairPath(start,end,mode),width=Math.min(Math.min(A.w,A.d,B.w,B.d)*.82,spec.width*(.8+rand()*.4));return{id,a,b,start,end,track,mode,width,landing:id%3===1,steps:Math.max(1,Math.ceil(Math.abs(B.y-A.y)/.11)),treads:Math.max(4,Math.ceil(track.length/.24),Math.ceil(Math.abs(B.y-A.y)/.075))}});
 const first=nodes[0],neighbor=nodes[edges[0].b],center={x:nodes.reduce((s,n)=>s+n.x,0)/nodes.length,z:nodes.reduce((s,n)=>s+n.z,0)/nodes.length};let look=neighbor;
 look=neighbor;
 if(kind===2)look={x:first.x,z:first.z-10};
 if(kind===4||kind===6){const near=edges.filter(e=>e.a===0||e.b===0).slice(0,2).map(e=>nodes[e.a===0?e.b:e.a]);look={x:near.reduce((s,n)=>s+n.x,0)/near.length,z:near.reduce((s,n)=>s+n.z,0)/near.length}}
 const floorRect=spec.flat?{x0:Math.min(...nodes.map(n=>n.x-n.w/2))-1,x1:Math.max(...nodes.map(n=>n.x+n.w/2))+1,z0:Math.min(...nodes.map(n=>n.z-n.d/2))-1,z1:Math.max(...nodes.map(n=>n.z+n.d/2))+1,y:0}:null;return{kind,name:spec.name,spaceType:spec.type,spec,floorRect,nodes,edges,spawn:{x:first.x,y:first.y,z:first.z,yaw:Math.atan2(-(look.x-first.x),-(look.z-first.z)),pitch:kind===7?-.12:.02}};
}
export function stairSample(edge,x,z){return sampleStair(edge,x,z)}
export function supportAt(layout,x,z,reference=null,preferred=null,heading=null){const candidates=[];const r=layout.floorRect;if(r&&x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)candidates.push({y:r.y,kind:'platform',node:0});for(const n of layout.nodes)if(Math.abs(x-n.x)<=n.w/2+.001&&Math.abs(z-n.z)<=n.d/2+.001)candidates.push({y:n.y,kind:'platform',node:n.id});for(const patch of landingJunctions(layout))if(junctionContains(patch.points,x,z))candidates.push({y:patch.y,kind:'platform',node:patch.node});for(const e of layout.edges){const s=sampleStair(e,x,z,reference,preferred,heading);if(s)candidates.push(s)}if(!candidates.length)return null;if(reference===null)return candidates.sort((a,b)=>b.y-a.y)[0];const valid=candidates.filter(c=>Math.abs(c.y-reference)<=.36);if(preferred?.kind==='stairs'){const same=valid.find(c=>c.kind==='stairs'&&c.edge===preferred.edge);if(same&&same.centerDistance<=same.width*.48)return same;}if(heading&&Math.hypot(heading.x,heading.z)>.00001&&valid.length){const length=Math.hypot(heading.x,heading.z),score=c=>{if(c.kind==='platform')return .45+Math.abs(c.y-reference)*.3-(preferred?.kind==='platform'&&preferred.node===c.node ? .03 : 0);const tangent=Math.hypot(c.tangentX,c.tangentZ)||1,alignment=Math.abs((c.tangentX*heading.x+c.tangentZ*heading.z)/(tangent*length));return(1-alignment)*.7+c.centerDistance/Math.max(.5,c.width)*.12+Math.abs(c.y-reference)*.15-(preferred?.kind==='stairs'&&preferred.edge===c.edge ? .12 : 0)};return valid.sort((a,b)=>score(a)-score(b))[0]}if(preferred?.kind==='platform'){const match=valid.find(c=>c.kind==='platform'&&c.node===preferred.node);if(match)return match}if(preferred?.kind==='stairs'){const match=valid.find(c=>c.kind==='stairs'&&c.edge===preferred.edge);if(match)return match;const e=layout.edges[preferred.edge],landing=valid.filter(c=>c.kind==='platform'&&(c.node===e.a||c.node===e.b)).sort((a,b)=>Math.abs(a.y-reference)-Math.abs(b.y-reference))[0];if(landing)return landing}return valid.sort((a,b)=>Math.abs(a.y-reference)-Math.abs(b.y-reference))[0]||null}
export function moveOnTerrain(layout,from,x,z,doors=[]){const count=Math.max(1,Math.ceil(Math.hypot(x-from.x,z-from.z)/.025));let y=from.y,support,preferred=from.support;for(let i=1;i<=count;i++){const px=from.x+(x-from.x)*i/count,pz=from.z+(z-from.z)*i/count;if(layout.blockers?.some(b=>Math.abs(px-b.x)<b.w/2+.18&&Math.abs(pz-b.z)<b.d/2+.18))return null;support=supportAt(layout,px,pz,y,preferred,{x:x-from.x,z:z-from.z});if(!support)return null;if(wallBlocked(layout,px,support.y,pz))return null;if(doors.some(d=>Math.abs(d.y-support.y)<1.5&&Math.hypot(px-d.x,pz-d.z)<1.05))return null;y=support.y;preferred=support}return{x,z,y,support}}
export function nearestNode(layout,p){return layout.nodes.reduce((best,n)=>distance(n,p)<distance(best,p)?n:best,layout.nodes[0]).id}
export function route(layout,start,goal){const dist=new Map([[start,0]]),previous=new Map(),open=new Set(layout.nodes.map(n=>n.id));while(open.size){let u=null;for(const id of open)if(u===null||(dist.get(id)??Infinity)<(dist.get(u)??Infinity))u=id;if(!dist.has(u))break;open.delete(u);if(u===goal)break;for(const edge of layout.edges){const v=edge.a===u?edge.b:edge.b===u?edge.a:null;if(v===null||!open.has(v))continue;const cost=dist.get(u)+distance(layout.nodes[u],layout.nodes[v]);if(cost<(dist.get(v)??Infinity)){dist.set(v,cost);previous.set(v,u)}}}if(!dist.has(goal))return[];const path=[goal];while(path[0]!==start){const p=previous.get(path[0]);if(p===undefined)return[];path.unshift(p)}return path}
export function walkRoute(layout,from,goal,endpoint=null){
 let start=nearestNode(layout,from),points=[{...from}];
 const support=from.support?.kind==='stairs'?from.support:supportAt(layout,from.x,from.z,from.y);
 if(support?.kind==='stairs'){
  const e=layout.edges[support.edge],sample=sampleStair(e,from.x,from.z,from.y),q=sample?.q??.5;
  const cost=id=>{const ids=route(layout,id,goal);if(!ids.length)return Infinity;let total=0;for(let i=1;i<ids.length;i++)total+=distance(layout.nodes[ids[i-1]],layout.nodes[ids[i]]);return total};
  const aCost=e.track.length*q+cost(e.a),bCost=e.track.length*(1-q)+cost(e.b);start=aCost<bCost?e.a:e.b;
  const target=start===e.a?0:1,steps=Math.max(1,Math.ceil(Math.abs(target-q)*e.treads));
  for(let j=0;j<=steps;j++)points.push(pointOnEdge(e,q+(target-q)*j/steps));
 }
 const ids=route(layout,start,goal);if(!ids.length)return[];points.push({...layout.nodes[start]});
 for(let i=1;i<ids.length;i++){const a=ids[i-1],b=ids[i],e=layout.edges.find(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a)),reverse=e.a!==a;for(let j=0;j<=e.treads;j++)points.push(pointOnEdge(e,reverse?1-j/e.treads:j/e.treads));points.push({...layout.nodes[b]})}
 if(endpoint)points.push({...endpoint});return points.filter((p,i)=>!i||distance(p,points[i-1])>.03);
}

export function placeDoors(layout,state,count){const rand=seeded(`doors:${state.seed}:${state.story}:${state.room}`),available=(layout.authoredD?[layout.nodes[layout.authoredD==='forum'?4:layout.authoredD==='labyrinth'?6:8],layout.nodes[0]]:layout.nodes.slice(1).sort((a,b)=>b.y-a.y));const selected=layout.kind===2&&count>=3?[layout.nodes[0]]:[];while(selected.length<count&&available.length){const index=selected.length<=1?0:Math.floor(rand()*available.length);selected.push(available.splice(index,1)[0])}return selected.map(n=>{if(layout.kind===2&&n.id===0)return{node:0,x:n.x-3.2,y:n.y,z:n.z-6.7,yaw:Math.atan2(3.2,6.7)};const edge=layout.edges.find(e=>e.a===n.id||e.b===n.id),other=layout.nodes[edge.a===n.id?edge.b:edge.a],angle=Math.atan2((layout.kind===2?layout.nodes[0]:other).x-n.x,(layout.kind===2?layout.nodes[0]:other).z-n.z),dx=Math.sin(angle),dz=Math.cos(angle);return{node:n.id,x:n.x-dx*1.05,y:n.y,z:n.z-dz*1.05,yaw:angle}})}
