import {pointOnEdge,edgeWidth} from './stair-path.mjs?v=joined-stairs-3';
// The stair renderer and its envelope consume these exact same boundary vertices.
export {stairSections} from './stair-path.mjs?v=joined-stairs-3';
export function landingWallSegments(layout,n,doors=[]){
 const portals=layout.edges.filter(e=>e.a===n.id||e.b===n.id).map(e=>{const end=e.a===n.id?0:1,p=pointOnEdge(e,end),near=pointOnEdge(e,end? .98:.02),dx=p.x-near.x,dz=p.z-near.z,len=Math.hypot(dx,dz)||1;return{x:p.x,z:p.z,dx:dx/len,dz:dz/len,r:edgeWidth(e,end)/2+.22}});
 for(const d of doors.filter(d=>d.node===n.id))portals.push({x:d.x,z:d.z,dx:Math.sin(d.yaw),dz:Math.cos(d.yaw),r:1.3});
 const corners=[{x:n.x-n.w/2,z:n.z-n.d/2},{x:n.x+n.w/2,z:n.z-n.d/2},{x:n.x+n.w/2,z:n.z+n.d/2},{x:n.x-n.w/2,z:n.z+n.d/2}],segments=[];
 for(let side=0;side<4;side++){const a=corners[side],b=corners[(side+1)%4],length=Math.hypot(b.x-a.x,b.z-a.z),count=Math.ceil(length/.035);let start=null;
  const at=t=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
  for(let i=0;i<count;i++){const p=at((i+.5)/count),open=portals.some(o=>Math.abs((p.x-o.x)*o.dz-(p.z-o.z)*o.dx)<o.r);
   if(!open&&start===null)start=i/count;if(start!==null&&(open||i===count-1)){const end=open?i/count:1,A=at(start),B=at(end),w=(end-start)*length;if(w>.05)segments.push({a:A,b:B,w,y:n.y,node:n.id});start=null;}
  }
 }
 return segments;
}
