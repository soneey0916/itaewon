import {seeded} from './random.mjs?v=compact-tunnels-3';
import {makeStairPath} from './stair-path.mjs?v=junctions-1';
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
 const height=c=>form===0||form===3?0:form===1?c.gx*.48+c.gz*.12:form===2?(c.gx+c.gz)*.45:form===4?Math.sin(c.gz*.7)*1.1+c.gx*.22:Math.floor(c.gz/2)*.85+c.gx*.13;
 const base=height(start),xs=[0],zs=[0],mirror=rand()<.5?-1:1;for(let i=1;i<6;i++){xs.push(xs.at(-1)+(i%2?4.2+rand()*.6:6.9+rand()*1.2));zs.push(zs.at(-1)+(i%2?4.2+rand()*.6:6.9+rand()*1.2));}
 const nodes=ordered.map((c,id)=>({id,x:((xs[c.gx]-xs[start.gx])+(c.gz-start.gz)*.18)*mirror,y:height(c)-base,z:(zs[c.gz]-zs[start.gz])+(c.gx-start.gx)*.12,w:2.65+rand()*.8,d:2.65+rand()*.8,gx:c.gx,gz:c.gz})),ids=new Map(ordered.map((c,i)=>[c.key,i]));
 const edges=links.map(([a,b],id)=>{const A=nodes[ids.get(a.key)],B=nodes[ids.get(b.key)],dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len,extent=n=>Math.min(Math.abs(ux)>.001?n.w/2/Math.abs(ux):Infinity,Math.abs(uz)>.001?n.d/2/Math.abs(uz):Infinity)-.035;
  const start={x:A.x+ux*extent(A),y:A.y,z:A.z+uz*extent(A)},end={x:B.x-ux*extent(B),y:B.y,z:B.z-uz*extent(B)},mode=id%4===0?1:id%4===2?4:0,track=makeStairPath(start,end,mode),rise=Math.abs(end.y-start.y);
  return{id,a:A.id,b:B.id,start,end,track,mode,width:Math.min(A.w,A.d,B.w,B.d)*(.45+rand()*.35),landing:false,steps:Math.max(1,Math.ceil(rise/.09)),treads:Math.max(6,Math.ceil(track.length/.2),Math.ceil(rise/.07))};
 });
 const first=nodes[0],next=nodes[edges[0].b],floating=state.story===0&&state.room===0;
 return{maze:true,mazeForm:form,floatingDoors:floating,kind:form,name:floating?'떠 있는 문들의 갈림길':NAMES[form],spaceType:form,spec:{type:form,flat:false,width:2,height:2.7},nodes,edges,floorRect:null,blockers:[],spawn:{x:first.x,y:first.y,z:first.z,yaw:Math.atan2(-(next.x-first.x),-(next.z-first.z)),pitch:.02}};
}
