import {makeStairPath} from './stair-path.mjs?v=junctions-1';

// Three authored plans, not transforms of the district's procedural room.
export function districtDLayout(state){
 if(state.story!==3||state.room<1||state.room>3)return null;
 const form=state.room===1?'coil':state.room===2?'labyrinth':'forum';
 const raw=[],links=[];
 const add=(x,y,z,w=3.4,d=3.4)=>{raw.push({id:raw.length,x,y,z,w,d});return raw.length-1};
 const link=(a,b)=>links.push([a,b]);
 if(form==='coil'){
  // Two complete circuits share the same footprint, separated vertically.
  for(let i=0;i<9;i++){const corners=[[-6,6],[-6,-6],[6,-6],[6,6]],p=corners[i%4];add(p[0],i*1.65,p[1]);if(i)link(i-1,i);}
 }
 if(form==='labyrinth'){
  // A folded horizontal street with two blind alleys and a genuine loop.
  [[0,9],[0,3],[-7,3],[-7,-3],[3,-3],[3,-9],[-4,-9],[7,3],[-12,-3],[-4,-3]].forEach(([x,z])=>add(x,0,z,3,3));
  [[0,1],[1,2],[2,3],[3,9],[9,4],[4,5],[5,6],[1,7],[3,8],[6,9]].forEach(([a,b])=>link(a,b));
 }
 if(form==='forum'){
  // One continuous floor: broad cross-room movement instead of a stair graph.
  [[0,8,5,4],[0,0,16,12],[-9,0,4,7],[9,0,4,7],[0,-8,12,4],[-9,-8,4,4],[9,-8,4,4]].forEach(([x,z,w,d])=>add(x,0,z,w,d));
  [[0,1],[1,2],[1,3],[1,4],[2,5],[3,6],[5,4],[4,6],[2,3]].forEach(([a,b])=>link(a,b));
 }
 const edges=links.map(([a,b],id)=>{
  const A=raw[a],B=raw[b],dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
  const extent=n=>Math.min(Math.abs(ux)>.001?n.w/2/Math.abs(ux):Infinity,Math.abs(uz)>.001?n.d/2/Math.abs(uz):Infinity)-.035;
  const inset=form==='forum'?0:extent(A),outset=form==='forum'?0:extent(B);
  const start={x:A.x+ux*inset,y:A.y,z:A.z+uz*inset},end={x:B.x-ux*outset,y:B.y,z:B.z-uz*outset};
  const track=makeStairPath(start,end,0),rise=Math.abs(B.y-A.y);
  return{id,a,b,start,end,track,mode:0,width:form==='coil'?2.25:form==='labyrinth'?2.05:4,landing:false,steps:Math.max(1,Math.ceil(rise/.09)),treads:Math.max(4,Math.ceil(track.length/.23),Math.ceil(rise/.075))};
 });
 const names={coil:'두 번 감아 오르는 시계 우물',labyrinth:'되돌아 만나는 접힌 골목',forum:'가로질러 걷는 빈 시계 광장'};
 const first=raw[0],next=raw[1];
 return{kind:form==='coil'?5:form==='labyrinth'?3:6,name:names[form],authoredD:form,spaceType:state.room-1,
  spec:{type:state.room-1,width:2.2,height:3,flat:form==='forum'},nodes:raw,edges,
  floorRect:form==='forum'?{x0:-12,x1:12,z0:-10,z1:11,y:0}:null,
  spawn:{x:first.x,y:first.y,z:first.z,yaw:Math.atan2(-(next.x-first.x),-(next.z-first.z)),pitch:form==='coil'?.18:0}};
}
