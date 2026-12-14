import {stairSections} from './stair-path.mjs?v=junctions-1';
const cache=new WeakMap();
const area=points=>Math.abs(points.reduce((a,p,i)=>{const q=points[(i+1)%points.length];return a+p.x*q.z-q.x*p.z},0))/2;
function clip(points,axis,value,less){const result=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],inside=p=>less?p[axis]<=value+1e-9:p[axis]>=value-1e-9,A=inside(a),B=inside(b);if(A)result.push(a);if(A!==B){const t=(value-a[axis])/(b[axis]-a[axis]);result.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})}}return result}
export function landingJunctions(layout){
 if(cache.has(layout))return cache.get(layout);const result=[];if(layout.floorRect){cache.set(layout,result);return result;}
 for(const edge of layout.edges){const sections=stairSections(edge);for(const end of [0,1]){
  const n=layout.nodes[end?edge.b:edge.a],section=end?sections.at(-1):sections[0],a=section.left,b=section.right;
  let left,right;for(let step=0;step<=100;step++){const t=step/100,dx=(n.x-section.p.x)*t,dz=(n.z-section.p.z)*t;left={x:a.x+dx,z:a.z+dz};right={x:b.x+dx,z:b.z+dz};if([left,right].every(p=>Math.abs(p.x-n.x)<=n.w/2-.04&&Math.abs(p.z-n.z)<=n.d/2-.04))break;}
  let remaining=[a,b,right,left];
  // Partition the apron outside the platform: no overlapping coplanar floor faces.
  for(const [axis,value,less]of [['x',n.x-n.w/2,false],['x',n.x+n.w/2,true],['z',n.z-n.d/2,false],['z',n.z+n.d/2,true]]){
   const outside=clip(remaining,axis,value,!less);if(outside.length>=3&&area(outside)>1e-6)result.push({points:outside,y:n.y,node:n.id,edge:edge.id});remaining=clip(remaining,axis,value,less);if(!remaining.length)break;
  }
 }}cache.set(layout,result);return result;
}
export function junctionContains(points,x,z){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const a=points[i],b=points[j],cross=(x-a.x)*(b.z-a.z)-(z-a.z)*(b.x-a.x);if(Math.abs(cross)<1e-7&&x>=Math.min(a.x,b.x)-1e-7&&x<=Math.max(a.x,b.x)+1e-7&&z>=Math.min(a.z,b.z)-1e-7&&z<=Math.max(a.z,b.z)+1e-7)return true;if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)inside=!inside;}return inside}
export function buildLandingJunctions({THREE,plan,world,maps,makeGeo,makeMat,registerPlatform}){
 for(const patch of landingJunctions(plan.layout)){
  const p=patch.points,positions=[],uvs=[],indices=[];for(const v of p){positions.push(v.x,patch.y,v.z);uvs.push(v.x*.35,v.z*.35)}const signed=p.reduce((sum,a,i)=>{const b=p[(i+1)%p.length];return sum+a.x*b.z-b.x*a.z},0);for(let i=1;i<p.length-1;i++)indices.push(...(signed>0?[0,i+1,i]:[0,i,i+1]));
  const geo=makeGeo(new THREE.BufferGeometry());geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();const top=new THREE.Mesh(geo,makeMat(new THREE.MeshStandardMaterial({map:plan.pilot===0?maps.wood:maps.tile,color:'#ded0b9',side:THREE.DoubleSide,roughness:.95})));world.add(top);registerPlatform(top,plan.layout.nodes[patch.node]);
  const vertices=[],sides=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],k=vertices.length/3;vertices.push(a.x,patch.y,a.z,b.x,patch.y,b.z,b.x,patch.y-.35,b.z,a.x,patch.y-.35,a.z);sides.push(k,k+1,k+2,k,k+2,k+3)}const skirt=makeGeo(new THREE.BufferGeometry());skirt.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));skirt.setIndex(sides);skirt.computeVertexNormals();world.add(new THREE.Mesh(skirt,makeMat(new THREE.MeshStandardMaterial({color:'#8a715c',roughness:1,side:THREE.DoubleSide}))));
 }
}
