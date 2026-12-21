import {seeded} from './random.mjs?v=compact-tunnels-3';
import {makeStairPath} from './stair-path.mjs?v=junctions-1';
function roundedTrack(corners){
 const points=[corners[0]];
 for(let i=1;i<corners.length-1;i++){const a=corners[i-1],b=corners[i],c=corners[i+1],ab=Math.hypot(b.x-a.x,b.z-a.z),bc=Math.hypot(c.x-b.x,c.z-b.z),r=Math.min(1.3,ab*.35,bc*.35),u={x:b.x+(a.x-b.x)*r/ab,z:b.z+(a.z-b.z)*r/ab},v={x:b.x+(c.x-b.x)*r/bc,z:b.z+(c.z-b.z)*r/bc};points.push(u);for(let j=1;j<=12;j++){const t=j/12;points.push({x:(1-t)**2*u.x+2*(1-t)*t*b.x+t*t*v.x,z:(1-t)**2*u.z+2*(1-t)*t*b.z+t*t*v.z});}}
 points.push(corners.at(-1));const cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative.at(-1)+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));return{points,cumulative,length:cumulative.at(-1)};
}
const NAMES=['낮게 접힌 미로','빈 중심을 도는 미로','엇갈려 오르는 갈래길','두 골목이 만나는 미로','높이가 흔들리는 긴 미로','층을 건너는 둥근 미로'];
export function makeMazeTerrain(state){
 const rand=seeded(`labyrinth:${state.seed}:${state.story}:${state.room}`),form=state.story===0&&state.room===0?5:(state.story*3+state.room)%6;
 const cells=[];for(let z=0;z<6;z++)for(let x=0;x<6;x++){
  const dx=x-2.5,dz=z-2.5;
  const keep=form===0?!(x>3&&z<3):form===1?!(x>=2&&x<=3&&z>=2&&z<=3):form===2?Math.abs(dx)<1.6||Math.abs(dz)<1.6:form===3?!(x===3&&z!==1&&z!==4):form===4?x<4:dx*dx+dz*dz<12;
  if(keep)cells.push({gx:x,gz:z,key:x+','+z});
 }
 const lookup=new Map(cells.map(c=>[c.key,c])),neighbors=c=>[[1,0],[-1,0],[0,1],[0,-1]].map(([x,z])=>lookup.get((c.gx+x)+','+(c.gz+z))).filter(Boolean);
 const start=[...cells].sort((a,b)=>b.gz-a.gz||Math.abs(a.gx-2.5)-Math.abs(b.gx-2.5))[0],seen=new Set([start.key]),stack=[start],ordered=[start],links=[],linked=new Set();
 const connect=(a,b)=>{const key=[a.key,b.key].sort().join('/');if(linked.has(key))return;linked.add(key);links.push([a,b]);};
 while(stack.length){const c=stack.at(-1),next=neighbors(c).filter(n=>!seen.has(n.key));if(!next.length){stack.pop();continue;}const n=next[Math.floor(rand()*next.length)];connect(c,n);seen.add(n.key);ordered.push(n);stack.push(n);}
 // Sparse cross-links make return routes without erasing the cul-de-sacs.
 const degree=new Map(ordered.map(c=>[c.key,0]));for(const [a,b]of links){degree.set(a.key,degree.get(a.key)+1);degree.set(b.key,degree.get(b.key)+1);}
 const unused=[];for(const c of ordered)for(const n of neighbors(c)){const key=[c.key,n.key].sort().join('/');if(!linked.has(key)&&c.key<n.key&&degree.get(c.key)>1&&degree.get(n.key)>1)unused.push([c,n]);}
 for(let i=0;i<3&&unused.length;i++){const k=Math.floor(rand()*unused.length),[a,b]=unused.splice(k,1)[0];connect(a,b);}
 // Each room has an explicit storey structure; some decks overlap in plan.
 const section=(state.story*7+state.room)%6,floors=[1,2,3,2,3,1][section],stacked=[1,2,3].includes(section),rowsPerFloor=6/floors,level=c=>Math.floor((5-c.gz)/rowsPerFloor),floorHeight=5.8;
 const height=c=>floors===1?(section===5?Math.sin(c.gz*.8)*.18:0):level(c)*floorHeight;
 const base=height(start),xs=[0],zs=[0],mirror=rand()<.5?-1:1;for(let i=1;i<6;i++){xs.push(xs.at(-1)+(i%2?4.2+rand()*.6:6.9+rand()*1.2));zs.push(zs.at(-1)+(i%2?4.2+rand()*.6:6.9+rand()*1.2));}
 const row=c=>stacked?(5-c.gz)%rowsPerFloor:5-c.gz;
 const nodes=ordered.map((c,id)=>({id,x:((xs[c.gx]-xs[start.gx])+(row(c)-row(start))*.18+(stacked?level(c)*(section===3?-1.2:1.2):0))*mirror,y:height(c)-base,z:zs[row(c)]-zs[row(start)]+(c.gx-start.gx)*.12+(stacked?level(c)*.6:0),w:2.65+rand()*.8,d:2.65+rand()*.8,gx:c.gx,gz:c.gz,storey:level(c)+1})),ids=new Map(ordered.map((c,i)=>[c.key,i]));
 if(stacked){
  // Make each storey independently connected, then join them through an outside stairwell.
  const parent=new Map(ordered.map(c=>[c.key,c.key])),root=c=>{let key=c.key;while(parent.get(key)!==key)key=parent.get(key);return key;},join=(a,b)=>parent.set(root(a),root(b));
  const floorsLinks=links.filter(([a,b])=>level(a)===level(b));for(const [a,b]of floorsLinks)join(a,b);
  for(const a of ordered)for(const b of neighbors(a))if(level(a)===level(b)&&root(a)!==root(b)){floorsLinks.push([a,b]);join(a,b);}
  for(let floor=0;floor<floors;floor++){const cells=ordered.filter(c=>level(c)===floor);while(new Set(cells.map(root)).size>1){let pair=null,cost=Infinity;for(const a of cells)for(const b of cells)if(root(a)!==root(b)){const d=Math.hypot(a.gx-b.gx,a.gz-b.gz);if(d<cost){cost=d;pair=[a,b]}}floorsLinks.push(pair);join(...pair);}}
  for(let floor=0;floor<floors-1;floor++){const pick=f=>ordered.filter(c=>level(c)===f).sort((a,b)=>(floor%2?-1:1)*mirror*(b.gx-a.gx)||(floor%2?-1:1)*(row(a)-row(b)))[0];floorsLinks.push([pick(floor),pick(floor+1)]);}
  let loops=0;for(const a of ordered)for(const b of neighbors(a))if(loops<3&&level(a)===level(b)&&!floorsLinks.some(([u,v])=>(u===a&&v===b)||(u===b&&v===a))){floorsLinks.push([a,b]);loops++;}
  links.splice(0,links.length,...floorsLinks);
 }
 const edges=links.map(([a,b],id)=>{const A=nodes[ids.get(a.key)],B=nodes[ids.get(b.key)],dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len,extent=n=>Math.min(Math.abs(ux)>.001?n.w/2/Math.abs(ux):Infinity,Math.abs(uz)>.001?n.d/2/Math.abs(uz):Infinity)-.035;
  const vertical=stacked&&A.storey!==B.storey,side=A.storey%2?1:-1;
  const start=vertical?{x:A.x+side*(A.w/2-.035),y:A.y,z:A.z}:{x:A.x+ux*extent(A),y:A.y,z:A.z+uz*extent(A)},end=vertical?{x:B.x+side*(B.w/2-.035),y:B.y,z:B.z}:{x:B.x-ux*extent(B),y:B.y,z:B.z-uz*extent(B)},mode=id%4===0?1:id%4===2?4:0;
  let track;if(vertical){const outer=side*(Math.max(...nodes.map(n=>side*n.x+n.w/2))+5.5),returnX=side*(Math.max(side*start.x,side*end.x)+2.4),z=Math.max(start.z,end.z)+4.5,points=[{x:start.x,z:start.z},{x:outer,z:start.z},{x:outer,z},{x:returnX,z},{x:returnX,z:end.z},{x:end.x,z:end.z}],cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative.at(-1)+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));track=roundedTrack(points);}else track=makeStairPath(start,end,mode);
  const rise=Math.abs(end.y-start.y);return{id,a:A.id,b:B.id,start,end,track,mode,vertical,width:Math.min(A.w,A.d,B.w,B.d)*(vertical?.5:(.45+rand()*.35)),landing:false,steps:Math.max(1,Math.ceil(rise/.09)),treads:Math.max(6,Math.ceil(track.length/.2),Math.ceil(rise/.07))};
 });
 const first=nodes[0],next=nodes[edges[0].b],floating=state.story===0&&state.room===0;
 return{maze:true,mazeForm:form,floors,section,stacked,floatingDoors:floating,kind:form,name:floating?'떠 있는 문들의 갈림길':floors+'층 · '+(['수평으로 펼쳐진','두 층을 순환하는','세 층을 오가는','층 사이를 꺾어 오르는','계단식으로 높아지는','낮게 굽이치는'][section])+' '+NAMES[form],spaceType:form,spec:{type:form,flat:false,width:2,height:2.7},nodes,edges,floorRect:null,blockers:[],spawn:{x:first.x,y:first.y,z:first.z,yaw:Math.atan2(-(next.x-first.x),-(next.z-first.z)),pitch:.02}};
}
