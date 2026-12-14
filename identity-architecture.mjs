export function buildIdentityArchitecture({THREE,plan,world,maps,box,makeGeo,makeMat}){
 const story=plan.state.story,L=plan.layout;
 for(const n of L.nodes){
  if(story===1){const ring=new THREE.Mesh(makeGeo(new THREE.TorusGeometry(Math.min(n.w,n.d)*.47,.035,5,40)),makeMat(new THREE.MeshBasicMaterial({color:plan.profile.accent,transparent:true,opacity:.65})));ring.rotation.x=Math.PI/2;ring.position.set(n.x,n.y+3.8,n.z);world.add(ring)}
  if(story===2){const root=new THREE.Mesh(makeGeo(new THREE.ConeGeometry(Math.min(n.w,n.d)*.7,5+n.id%3,7)),makeMat(new THREE.MeshStandardMaterial({map:maps.brick,color:'#59724d'})));root.rotation.x=Math.PI;root.position.set(n.x,n.y-3,n.z);world.add(root)}
  if(story===3){box(.5,7,.5,n.x,n.y-3.6,n.z,maps.brick,'#6c7e8d');box(n.w+.8,.15,.2,n.x,n.y-.4,n.z,maps.brick,'#afb9c0')}
  if(story===6){for(const side of [-1,1]){const pipe=new THREE.Mesh(makeGeo(new THREE.CylinderGeometry(.19,.19,7+n.id%4,10)),makeMat(new THREE.MeshStandardMaterial({map:maps.brick,color:'#60838c',metalness:.65,roughness:.35})));pipe.position.set(n.x+side*(n.w/2+.35),n.y-2,n.z);world.add(pipe)}}
  if(story===9){for(const side of [-1,1]){const x=n.x+side*n.w*.34;box(.95,.14,n.d*.64,x,n.y+.88,n.z,maps.wood,'#f0be7c');for(const end of [-1,1])box(.13,.8,.13,x,n.y+.4,n.z+end*n.d*.23,maps.wood,'#9e7152')}box(n.w*.8,.06,.2,n.x,n.y+4,n.z,maps.wood,'#f8d6a2')}
 }
}
