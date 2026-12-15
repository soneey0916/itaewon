import {courtyardLayout,adaptCourtyard} from './courtyard-design.mjs?v=courtyard-materials-1';
import {makeStairPath} from './stair-path.mjs?v=junctions-1';
export const PILOT_NAMES=['잘린 글자의 수직 간판실','반사에만 남은 옆방','화분 밑으로 들어가는 정원'];
export const isPilot=s=>s.room===0&&s.story<3;
export function pilotLayout(state){
 if(state.story===0)return courtyardLayout();
 const story=state.story;
 const raw=story===0?[[0,0,7,7,6],[-4,1.8,0,4,3.5],[3,3.8,-5,4,3.5],[-3,5.8,-10,4,3.5],[3,7.8,-15,5,4]]:story===1?[[0,0,5,16,14],[-5,0,-4,4,3],[5,0,-4,4,3]]:[[0,0,7,20,20],[-5,0,-1,4,4],[5,0,-7,4,4]];
 const nodes=raw.map(([x,y,z,w,d],id)=>({id,x,y,z,w,d}));
 const links=story===0?[[0,1],[1,2],[2,3],[3,4]]:[[0,1],[0,2]];
 const edges=links.map(([a,b],id)=>{const A=nodes[a],B=nodes[b],dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz),extent=n=>Math.min(Math.abs(dx)>.001?n.w/2/(Math.abs(dx)/len):Infinity,Math.abs(dz)>.001?n.d/2/(Math.abs(dz)/len):Infinity)-.03;
 const ea=story===0?extent(A):0,eb=story===0?extent(B):0;
 const start={x:A.x+dx/len*ea,y:A.y,z:A.z+dz/len*ea},end={x:B.x-dx/len*eb,y:B.y,z:B.z-dz/len*eb};
 const track=makeStairPath(start,end,id%2?1:4),rise=Math.abs(B.y-A.y);return{id,a,b,start,end,track,mode:id%2?1:4,width:[2.1,1.55,2.5,1.8][id],landing:id===1,steps:Math.max(1,Math.ceil(rise/.1)),treads:Math.max(8,Math.ceil(track.length/.22),Math.ceil(rise/.075))};});
 return{kind:story===0?5:6,name:PILOT_NAMES[story],pilot:story,spaceType:story,spec:{flat:story!==0},nodes,edges,floorRect:story===0?null:story===1?{x0:-8,x1:8,z0:-7,z1:12,y:0}:{x0:-10,x1:10,z0:-11,z1:11,y:0},blockers:story===2?[{x:-4,z:1,w:3,d:1.3},{x:3.8,z:-4,w:3.4,d:1.4},{x:-9.4,z:0,w:.22,d:21},{x:9.4,z:0,w:.22,d:21},{x:0,z:-10.8,w:20,d:.22}]:[],spawn:{x:0,y:0,z:story===0?8:story===1?7:8,yaw:story===0?-.03:story===1?.12:.1,pitch:story===0?.24:story===1?-.02:.08}};
}
export function pilotPlan(catalog,state,profile){
 const find=name=>{const a=catalog.find(a=>a.name===name);if(!a)throw Error('Missing curated photograph '+name);return a};
 const layout=pilotLayout(state),s=state.story;
 const names=s===0?['IMG_1124_cactus_neon','31-multicolor-chinese-neon','020-neon-hand','021-purple-neon-characters','IMG_1047_neon_sign','014-open-neon']:s===1?['04-hanging-sphere-mirror','IMG_1070_party_poster','008-wood-chair','032-square-convex-mirror','05-hanging-sphere-cream']:['33-urn-planter-left','34-small-garden-planter','41-terracotta-planter','42-right-tree-pot','046-restaurant-planter-box'];
 const assets=names.map(find),doorAsset=find(s===0?'009-yellow-entry-portal':s===1?'024-white-double-glass-door':'001-wooden-entry-door');
 const end=layout.nodes[s===0?4:2];
 const doors=[{asset:doorAsset,branch:0,story:s,room:1,node:end.id,x:s===0?end.x:s===1?5:5,y:end.y,z:s===0?end.z-1:s===1?-4:-8,yaw:0}];
 const text=s===0?[
 ['남은 윤곽','선을 남긴 간판','선인장 모양의 발광선만 남아 있다. 눌렀던 부분이 어두워지자 위층 간판의 획 하나가 켜진다. 가게의 이름과 입구의 위치가 서로 다른 층에 남아 있다.'],
 ['한 층 위의 응답','흩어진 글자','가로로 긴 간판의 글자가 계단과 같은 방향으로 잘려 있다. 이 면을 누르면 맞은편의 불이 응답한다. 여기서는 글자를 읽으려면 먼저 높이를 바꿔야 한다.'],
 ['가리키는 손','방향이 남은 자리','손 모양의 네온은 위쪽 문을 가리킨다. 손끝을 건드리면 다른 간판들이 잠시 어두워지고, 문 아래의 짧은 선만 남는다.'],
 ['다른 높이의 이름','남은 주소','마지막 층의 간판 아래에 빈 면이 있다. 앞서 본 획들은 이름으로 맞춰지지 않는다. 걸어 올라온 높이들이 이 가게의 주소가 된다.']
 ]:s===1?[
 ['늦게 돌아오는 풍경','반사 구체','구체 표면의 얼룩 사이에 주변 풍경이 작게 휘어 있다. 손을 대자 옆 반사면의 방이 돌아간다. 지금 서 있는 방에는 없는 문이 그 안쪽에 있다.'],
 ['벽에 남은 밤','파티 포스터','종이는 평평하지만 사진의 빛은 다른 방향에서 온다. 모서리를 누르면 반사면의 따뜻한 빛이 켜진다. 음악은 시작되지 않고 사람들의 웅성거림만 남는다.'],
 ['낮은 시선','빈 의자','등받이 아래로 작은 틈이 보인다. 의자를 누르면 눈높이가 낮아져 반사면의 바닥 가까이에 있던 문장을 읽을 수 있다. 다시 누르면 일어선다.'],
 ['옆방의 문','반사면','이 면에는 입구 쪽 의자가 비치지 않는다. 누를 때마다 안쪽 풍경이 다른 각도로 돌아간다. 반사는 이 방을 복제하는 대신, 아직 들어가지 않은 옆방을 보여 준다.']
 ]:[
 ['큰 화분의 가장자리','흙의 경계','작은 화분의 받침이 사람보다 커져 길의 벽이 되었다. 표면을 누르면 물소리가 반대편 화분에서 돌아온다. 소리는 크기보다 먼저 두 자리를 연결한다.'],
 ['다른 높이의 물','낮은 저수지','테라코타의 둥근 입구는 말라 있다. 손을 대면 높은 잎의 그림자 아래에 물빛이 생긴다. 물이 흐르는 길은 바닥의 길과 일치하지 않는다.'],
 ['잎 아래의 틈','가려진 문','나무와 화분이 한 장의 사진 안에 묶여 있다. 잎을 건드리면 면이 옆으로 벌어지며 작은 문이 드러난다. 식물이 건물을 덮은 것이 아니라 식물의 크기가 건물을 바꾸었다.'],
 ['경계 밖의 정원','긴 화분','길게 놓인 화분은 난간 높이가 아니라 벽의 높이에 있다. 물소리를 들은 뒤 보면 안쪽의 잎들이 조금 다른 방향으로 기운다. 정원의 경계는 고정된 선이 아니다.']
 ];
 const indices=s===0?[0,1,2,3]:s===1?[0,1,2,3]:[0,2,3,4];
 const props=indices.map((k,i)=>{const a=assets[k];return{asset:a,node:s===0?[0,1,2,4][i]:0,x:0,y:0,z:0,note:{story:s,room:0,index:i,assetId:a.id,label:a.label,title:text[i][1],text:text[i][2],revision:3},action:['primary','secondary','tertiary','surface'][i]}});
 const stairs=catalog.filter(a=>a.type==='stairs').slice(0,1);
 return adaptCourtyard({state,profile,layout,doors,props,walls:assets.filter(a=>!props.some(p=>p.asset.id===a.id)),stairs,canopies:[],backgroundAssets:[],horizon:null,skyMark:null,ids:[...assets,doorAsset,...stairs].map(a=>a.id),phase:0,pilot:s,curated:assets},catalog);
}
// A small navigation grid keeps auto-walks out of the giant planters.
export function pilotWalk(layout,from,to){
 if(!layout.blockers?.length)return[from,to];
 const r=layout.floorRect,step=.45;
 const point=(x,z)=>({x:r.x0+.3+x*step,z:r.z0+.3+z*step,y:0});
 const cell=p=>[Math.round((p.x-r.x0-.3)/step),Math.round((p.z-r.z0-.3)/step)];
 const valid=(x,z)=>{const p=point(x,z);return p.x>r.x0+.2&&p.x<r.x1-.2&&p.z>r.z0+.2&&p.z<r.z1-.2&&!layout.blockers.some(b=>Math.abs(p.x-b.x)<b.w/2+.4&&Math.abs(p.z-b.z)<b.d/2+.4)};
 const start=cell(from),goal=cell(to),key=p=>p.join(','),queue=[start],parents=new Map([[key(start),null]]);let found=null;
 for(let i=0;i<queue.length;i++){const p=queue[i];if(Math.hypot(p[0]-goal[0],p[1]-goal[1])<1.1){found=p;break}for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){const q=[p[0]+dx,p[1]+dz];if(valid(...q)&&!parents.has(key(q))){parents.set(key(q),p);queue.push(q)}}}
 if(!found)return[];const path=[];for(let p=found;p;p=parents.get(key(p)))path.unshift(point(...p));
 return[from,...path.filter((p,i)=>i===0||i===path.length-1||((path[i+1].x-p.x)!==(p.x-path[i-1].x)||(path[i+1].z-p.z)!==(p.z-path[i-1].z))),to];
}
