import {makeStairPath} from './stair-path.mjs?v=junctions-1';
export function courtyardLayout(){
 const raw=[[-7,0,8,5,5],[-7,0,1,3.8,4],[-7,2,-7,4,4],[0,3.4,-7,4.5,3.5],[7,4.7,-7,4,4],[7,4.7,2,3.8,4],[1,6.3,2,4,4],[1,6.3,-3,4,3.5]];
 const nodes=raw.map(([x,y,z,w,d],id)=>({id,x,y,z,w,d}));
 const edges=nodes.slice(1).map((B,id)=>{const A=nodes[id],dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz),extent=n=>Math.min(Math.abs(dx)>.001?n.w/2/(Math.abs(dx)/len):Infinity,Math.abs(dz)>.001?n.d/2/(Math.abs(dz)/len):Infinity)-.03,ea=extent(A),eb=extent(B),start={x:A.x+dx/len*ea,y:A.y,z:A.z+dz/len*ea},end={x:B.x-dx/len*eb,y:B.y,z:B.z-dz/len*eb},track=makeStairPath(start,end,0),rise=Math.abs(B.y-A.y);return{id,a:id,b:id+1,start,end,track,mode:0,width:[2.3,2,2.2,1.9,2.25,1.8,2][id],landing:false,steps:Math.max(1,Math.ceil(rise/.1)),treads:Math.max(6,Math.ceil(track.length/.24),Math.ceil(rise/.075))}});
 return{kind:5,pilot:0,courtyard:true,name:'세 방향이 겹치는 이태원 중정',spaceType:0,spec:{flat:false},nodes,edges,floorRect:null,blockers:[],spawn:{x:-7,y:0,z:6.6,yaw:-.48,pitch:.14}};
}
export const COURTYARD_ASSETS=['020-brick-backwall-module','015-left-window-module','54-glass-railing-front','18-diagonal-stair-rail','25-casa-stair-flight','61-patterned-tile-stairs','014-aged-wood-double-door','019-green-entry-door','035-ac-unit-pipes','008-rooftop-metal-railing','034-ivy-brick-wall-module','47-ivy-window-facade','019-sliding-window','045-graffiti-shutter-window','018-colorful-shop-window','46-striped-store-awning','027-green-shop-awning','006-red-scalloped-awning','50-concrete-entry-frame','022-concrete-pizza-portal','077-concrete-graffiti-panel'];
export function adaptCourtyard(plan,catalog){
 if(plan.state.story!==0||plan.state.room!==0)return plan;
 const extra=COURTYARD_ASSETS.map(name=>{const a=catalog.find(a=>a.name===name);if(!a)throw Error('Missing courtyard photograph: '+name);return a});
 const n=plan.layout.nodes.at(-1);plan.doors=[{...plan.doors[0],node:n.id,x:n.x,y:n.y,z:n.z-1,yaw:0}];
 plan.props=plan.props.map((p,i)=>({...p,node:[0,2,4,7][i]}));
 return{...plan,courtyard:true,backgroundAssets:extra,ids:[...new Set([...plan.ids,...extra.map(a=>a.id)])]};
}
