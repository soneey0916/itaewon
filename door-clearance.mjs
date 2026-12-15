export function blocksDoorApproach(plan,x,z,y=0,width=1,height=1.65){
 return plan.doors.some(d=>{
  if(y+height<d.y+.05||y>d.y+2.7)return false;
  const dx=x-d.x,dz=z-d.z,nx=Math.sin(d.yaw),nz=Math.cos(d.yaw),along=dx*nx+dz*nz,across=dx*nz-dz*nx;
  return along>-.35&&along<2.7+width*.5&&Math.abs(across)<1.05+width*.5;
 });
}
export function clearDoorApproaches(plan){
 if(plan.pilot!==undefined||plan.layout.authoredD)return plan;
 for(const p of plan.props){if(!blocksDoorApproach(plan,p.x,p.z,p.y))continue;
  const nodes=[...plan.layout.nodes].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));let found=null;
  for(const n of nodes){for(const [u,v]of [[-.32,-.32],[.32,-.32],[-.32,.32],[.32,.32],[0,-.32],[0,.32]]){const x=n.x+u*n.w,z=n.z+v*n.d;if(!blocksDoorApproach(plan,x,z,n.y)){found={node:n.id,x,y:n.y,z};break;}}if(found)break;}
  if(found)Object.assign(p,found);
 }
 return plan;
}
