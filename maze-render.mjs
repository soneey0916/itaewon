import {propDimensions} from './prop-dimensions.mjs';
import {photographicSurface} from './photographic-surfaces.mjs?v=organic-walls-1';
import {mazeEnclosure} from './maze-enclosure.mjs?v=sealed-maze-1';
import {materialPlan,createRoomMaterials} from './room-materials.mjs?v=organic-walls-1';
import {buildCurvedStair} from './compact-architecture.mjs?v=maze-floating-1';
import {stairSections,landingWallSegments} from './stair-boundaries.mjs?v=junctions-1';
import {blocksDoorApproach} from './door-clearance.mjs?v=door-depth-run-2';
import {seeded} from './random.mjs?v=compact-tunnels-3';

export function buildMaze(o){
 const {THREE,plan,world,box,panel,maps,registerPlatform,registerStair,registerNote,makeGeo,makeMat}=o,L=plan.layout,floating=L.floatingDoors,rand=seeded(`floating:${plan.state.seed}:${plan.state.room}`);
 L.wallSegments=[];
 const wallAssets=plan.walls.filter(a=>a.type==='wall');const photos=wallAssets.length?wallAssets:plan.walls;
 const design=materialPlan(plan.state,L),skins=createRoomMaterials(o),wallMatrices={brick:[],board:[],weathered:[],plaster:[]},matrix=new THREE.Matrix4(),quaternion=new THREE.Quaternion();
 const wallHeight=[4.2,3.8,5.0,4.5,3.6,4.6][L.mazeForm],tint=floating?'#d4d1c9':'#bcb7a9';
 const slab=(w,h,d,x,y,z,map=maps.brick)=>box(w,h,d,x,y,z,map,tint);
 for(const n of L.nodes){const kind=design.node(n),skin=skins[kind];registerPlatform(box(n.w,.24,n.d,n.x,n.y-.12,n.z,kind==='brick'?maps.tile:skin.map,kind==='brick'?tint:skin.color),n);}
 const wallStrip=(a,b,y,h,seed,photograph=true,kind='brick')=>{
  if(floating){h=.055;y+=.55;}const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.03)return;L.wallSegments.push({a:{...a},b:{...b},y,h});
  const yaw=Math.atan2(-dz,dx);quaternion.setFromEuler(new THREE.Euler(0,yaw,0));matrix.compose(new THREE.Vector3((a.x+b.x)/2,y+h/2,(a.z+b.z)/2),quaternion,new THREE.Vector3(len+.06,h,.16));wallMatrices[kind].push(matrix.clone());
  if(floating||!photograph)return;
  if(kind!=='brick'){
   if(seed%3===0&&len>1.5&&h>1.4){const asset=plan.materialAssets.find(a=>a.name===(seed%2?'015-left-window-module':'019-sliding-window')),w=Math.min(1,len*.52),hh=Math.min(1.2,w*asset.height/asset.width),px=(a.x+b.x)/2,pz=(a.z+b.z)/2;
    if(!blocksDoorApproach(plan,px,pz,y+.65,w,hh))panel(asset,px+Math.sin(yaw)*.065,y+.65,pz+Math.cos(yaw)*.065,w,hh,yaw,world,false);
   }
   return;
  }
  if(!photos.length)return;
  const count=Math.ceil(len/2.2);for(let j=0;j<count;j++){const t=(j+.5)/count,x=a.x+dx*t,z=a.z+dz*t,w=len/count;
   if(blocksDoorApproach(plan,x,z,y,w,h))continue;
   const photo=photos[(seed+j)%photos.length],ph=Math.min(h,w*photo.height/photo.width),pw=ph*photo.width/photo.height; panel(photo,x+Math.sin(yaw)*.095,y,z+Math.cos(yaw)*.095,pw,ph,yaw,world,false);
  }
 };
 for(const e of L.edges){
  registerStair(buildCurvedStair({THREE,edge:e,world,box,maps}),e);
  const S=stairSections(e),h=floating?.65:e.vertical?1.02:wallHeight;
  // Every flight bends with its own footprint; no straight repeated stair chain.
  for(let i=1;i<S.length;i++)for(const side of ['left','right']){
   const A=S[i-1],B=S[i],a=A[side],b=B[side],y=Math.min(A.p.y,B.p.y);
   wallStrip(a,b,y,h+Math.abs(B.p.y-A.p.y),e.id,false,design.edge(e));
  }
  if(!floating&&photos.length&&design.edge(e)==='brick'){const count=Math.max(1,Math.floor(e.track.length/1.8));for(let j=0;j<count;j++){
   const k=Math.round((j+.5)/count*(S.length-1)),a=S[k],before=S[Math.max(0,k-1)],after=S[Math.min(S.length-1,k+1)],yaw=Math.atan2(after.p.x-before.p.x,after.p.z-before.p.z)+Math.PI/2;
   for(const side of ['left','right']){const p=a[side];if(blocksDoorApproach(plan,p.x,p.z,a.p.y,1.4,wallHeight))continue;
    const photo=photos[(e.id+j)%photos.length],pw=Math.min(1.7,e.track.length/count),ph=Math.min(wallHeight,pw*photo.height/photo.width); panel(photo,p.x,a.p.y,p.z,ph*photo.width/photo.height,ph,yaw,world,false);
   }
  }}
  // Only a few stretches are covered; the room can open again after a turn.
  if(!floating&&L.mazeForm===3&&e.id%3===0){const a=e.start,b=e.end,len=Math.hypot(b.x-a.x,b.z-a.z),skin=skins[design.edge(e)],roof=box(e.width+.2,.12,len,(a.x+b.x)/2,Math.max(a.y,b.y)+wallHeight,(a.z+b.z)/2,skin.map,skin.color);roof.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);roof.userData.portraitEnvelope=true;}
 }
 for(const n of L.nodes)for(const segment of mazeEnclosure(L,n))wallStrip(segment.a,segment.b,n.y,floating?.65:wallHeight,n.id,true,design.node(n));
 for(const [i,p]of plan.props.entries()){
  const a=p.asset,n=L.nodes[p.node],{w,h}=propDimensions(p,plan.state);
  if(blocksDoorApproach(plan,p.x,p.z,n.y,w,h))continue;
  const mesh=panel(a,p.x,p.y??n.y+.04,p.z,w,h,p.rotation||0);mesh.userData.index=i;mesh.userData.baseX=p.x;
  if(p.note){mesh.userData.note=p.note;mesh.userData.node=n.id;registerNote(mesh,p);}
 }
 if(floating){
  // A-01 has no enclosing walls/facades. All ten supplied A photographs are
  // shuffled across the void as independent floating photographic objects.
  const doors=plan.backgroundAssets.filter(a=>a.area==='A'&&a.role==='representative'&&!plan.doors.some(d=>d.asset.id===a.id));
  const shuffled=[...doors];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
  for(const [i,a]of shuffled.entries()){
   const n=L.nodes[Math.floor((i+.5)/shuffled.length*L.nodes.length)],angle=rand()*Math.PI*2,radius=3+rand()*2,x=n.x+Math.cos(angle)*radius,z=n.z+Math.sin(angle)*radius,y=n.y+1.5+rand()*4,w=1.7+rand()*1.6,h=Math.min(5,w*a.height/a.width),yaw=Math.atan2(L.spawn.x-x,L.spawn.z-z);
   const mesh=panel(a,x,y,z,w,h,yaw,world,false);mesh.rotation.z=(rand()-.5)*.25;
  }
 }
 for(const [kind,transforms]of Object.entries(wallMatrices)){if(!transforms.length)continue;const skin=skins[kind],mesh=new THREE.InstancedMesh(makeGeo(new THREE.BoxGeometry(1,1,1)),makeMat(new THREE.MeshStandardMaterial({map:floating?null:skin.map,color:floating?'#9fa6a4':skin.color,roughness:.95})),transforms.length);photographicSurface(mesh.material,skins[(['board','plaster','weathered'].filter(k=>k!==kind))[(design.family)%(['board','plaster','weathered'].filter(k=>k!==kind)).length]].map);transforms.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.userData.portraitEnvelope=true;world.add(mesh);}
}
