// Measure the built wall/photo surfaces across the whole door, not only its
// centre. Mount the photograph and its depth layer together on the near side.
export function doorMount(THREE,world,door){
 if(door.wallMounted){const offset=.16;return{x:door.x+Math.sin(door.yaw)*offset,y:door.y,z:door.z+Math.cos(door.yaw)*offset,offset,samples:[.08]}}
 world.updateMatrixWorld(true);
 // Sprites need a camera to raycast and are never wall surfaces, so measure solid geometry only.
 const targets=[];world.traverse(o=>{if((o.isMesh||o.isInstancedMesh)&&!o.isSprite)targets.push(o)});
 const normal=new THREE.Vector3(Math.sin(door.yaw),0,Math.cos(door.yaw)),side=new THREE.Vector3(Math.cos(door.yaw),0,-Math.sin(door.yaw));
 let offset=.45;const samples=[];
 for(const x of [-.83,0,.83])for(const y of [.35,1.35,2.5]){
  const origin=new THREE.Vector3(door.x,door.y+y,door.z).addScaledVector(side,x).addScaledVector(normal,1.8);
  const ray=new THREE.Raycaster(origin,normal.clone().negate(),0,2.4);
  for(const hit of ray.intersectObjects(targets,false)){
   let skip=false;for(let object=hit.object;object;object=object.parent)if(!object.visible||object.userData?.kind==='door'){skip=true;break;}
   if(skip)continue;
   const surface=1.8-hit.distance;
   if(surface>=-.35){offset=Math.max(offset,surface+.18);samples.push(surface);}
  }
 }
 return{x:door.x+normal.x*offset,y:door.y,z:door.z+normal.z*offset,offset,samples};
}
export function doorApproach(layout,door,mount,supportAt){
 const nx=Math.sin(door.yaw),nz=Math.cos(door.yaw);
 for(const distance of [1.8,1.4,1,.7,.45]){
  const p={x:mount.x+nx*distance,y:door.y,z:mount.z+nz*distance};
  if(supportAt(layout,p.x,p.z,p.y))return p;
 }
 const n=layout.nodes[door.node];return{x:n.x,y:n.y,z:n.z};
}
