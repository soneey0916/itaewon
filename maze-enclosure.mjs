import {stairSections} from './stair-path.mjs?v=junctions-1';
// Cut openings only in the perimeter side actually touched by a flight.
export function mazeEnclosure(layout,n){
 const xmin=n.x-n.w/2,xmax=n.x+n.w/2,zmin=n.z-n.d/2,zmax=n.z+n.d/2;
 const sides=[{a:{x:xmin,z:zmin},b:{x:xmax,z:zmin}},{a:{x:xmax,z:zmin},b:{x:xmax,z:zmax}},{a:{x:xmax,z:zmax},b:{x:xmin,z:zmax}},{a:{x:xmin,z:zmax},b:{x:xmin,z:zmin}}];
 const holes=sides.map(()=>[]),joins=[];
 for(const e of layout.edges.filter(e=>e.a===n.id||e.b===n.id)){
  const S=stairSections(e),s=e.a===n.id?S[0]:S.at(-1),p=s.p;
  const distances=[Math.abs(p.z-zmin),Math.abs(p.x-xmax),Math.abs(p.z-zmax),Math.abs(p.x-xmin)],side=distances.indexOf(Math.min(...distances)),{a,b}=sides[side],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  const project=q=>{const t=Math.max(0,Math.min(1,((q.x-a.x)*dx+(q.z-a.z)*dz)/(len*len)));return {t,p:{x:a.x+dx*t,z:a.z+dz*t}}};
  const l=project(s.left),r=project(s.right);holes[side].push([Math.min(l.t,r.t),Math.max(l.t,r.t)]);
  joins.push({a:s.left,b:l.p},{a:s.right,b:r.p});
 }
 const segments=[...joins];sides.forEach(({a,b},i)=>{let cursor=0;const at=t=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});for(const [lo,hi]of holes[i].sort((a,b)=>a[0]-b[0])){if(lo>cursor)segments.push({a:at(cursor),b:at(lo)});cursor=Math.max(cursor,hi);}if(cursor<1)segments.push({a:at(cursor),b});});
 return segments.filter(s=>Math.hypot(s.a.x-s.b.x,s.a.z-s.b.z)>.001);
}
