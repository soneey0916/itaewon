import {buildCourtyardFabric} from './courtyard-fabric.mjs?v=courtyard-materials-1';
import {buildCurvedStair} from './compact-architecture.mjs?v=junctions-1';
import {stairSections} from './stair-path.mjs?v=junctions-1';
export function buildCourtyard(o){
 const {THREE,plan,world,maps,box,panel,makeGeo,makeMat,derived,getTexture,registerPlatform,registerStair,registerNote}=o,L=plan.layout;
 const find=name=>[...plan.curated,...plan.backgroundAssets].find(a=>a.name===name);
 const brick=find('020-brick-backwall-module'),window=find('015-left-window-module'),rail=find('008-rooftop-metal-railing'),door=find('014-aged-wood-double-door'),pipe=find('035-ac-unit-pipes'),ivy=find('034-ivy-brick-wall-module');
 const crop=(a,r)=>{const image=getTexture(a).image,c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');g.drawImage(image,image.width*r[0],image.height*r[1],image.width*r[2],image.height*r[3],0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);derived.push(t);return t};
 const brickMap=crop(brick,[.08,.7,.18,.19]),stoneMap=crop(brick,[.08,.7,.18,.19]);
 // Surface samples come from the supplied photographs, without tinting bricks
 // grey: board-formed concrete, weathered cement, and pale warm render.
 const wallSkins={board:crop(find('50-concrete-entry-frame'),[.12,.22,.09,.48]),weathered:crop(find('022-concrete-pizza-portal'),[.085,.4,.07,.45]),plaster:crop(find('077-concrete-graffiti-panel'),[.08,.28,.20,.16])};
 for(const texture of Object.values(wallSkins))texture.repeat.set(1,1);
 buildCourtyardFabric(o,brickMap,wallSkins);
 const slab=(w,h,d,x,y,z,map=brickMap,color='#d4c6b4',parent=world)=>box(w,h,d,x,y,z,map,color,parent);
 const photo=(a,x,y,z,w,h,yaw=0,parent=world,tint='#ffffff')=>{const m=panel(a,x,y,z,w,h,yaw,parent,false);m.material.color.set(tint);return m};
 const face=(points,map,color,parent=world)=>{const g=makeGeo(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const m=new THREE.Mesh(g,makeMat(new THREE.MeshStandardMaterial({map,color,side:THREE.DoubleSide,roughness:.88})));parent.add(m);return m};
 // Walkable fragments retain the tested shared stair/landing boundaries.
 for(const n of L.nodes)registerPlatform(slab(n.w,.3,n.d,n.x,n.y-.15,n.z,stoneMap,'#dfd7c8'),n);
 for(const e of L.edges){registerStair(buildCurvedStair({THREE,edge:e,world,box,maps}),e);const S=stairSections(e);
  for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i];for(const side of ['left','right']){const A=a[side],B=b[side];face([[A.x,a.p.y-.1,A.z],[B.x,a.p.y-.1,B.z],[B.x,a.p.y-.35,B.z],[A.x,a.p.y-.35,A.z]],brickMap,'#b2a08c');}}
  const count=Math.max(1,Math.ceil(e.track.length/2));
  for(let j=0;j<count;j++){const i=Math.round((j+.5)/count*(S.length-1)),a=S[i],before=S[Math.max(0,i-1)],after=S[Math.min(S.length-1,i+1)],yaw=Math.atan2(after.p.x-before.p.x,after.p.z-before.p.z);
   for(const side of ['left','right']){const p=a[side];photo(rail,p.x,a.p.y+.06,p.z,Math.min(2.05,e.track.length/count+.04),1.02,yaw+Math.PI/2);}
  }
 }
 // Perimeter rails leave the two actual stair portals open at every landing.
 const railSegment=(a,b,y)=>{const length=Math.hypot(b.x-a.x,b.z-a.z),count=Math.ceil(length/2.1),yaw=Math.atan2(-(b.z-a.z),b.x-a.x);for(let i=0;i<count;i++){const t=(i+.5)/count;photo(rail,a.x+(b.x-a.x)*t,y+.04,a.z+(b.z-a.z)*t,length/count+.015,1.02,yaw)}};
 const {landingWallSegments}=o;
 for(const n of L.nodes)for(const segment of landingWallSegments(L,n,plan.doors))railSegment(segment.a,segment.b,n.y);
 // Each transformed fragment includes floors, wall returns, recessed openings and rails.
 const fragment=({x,y,z,w=6,d=8,rx=0,ry=0,rz=0,tint='#ffffff',roof=true})=>{
  const root=new THREE.Group();root.position.set(x,y,z);root.rotation.set(rx,ry,rz,'YXZ');world.add(root);
  slab(w,.34,d,0,-.17,0,stoneMap,'#bdc0b5',root);
  if(Math.abs(rz)>.5){
   // The floor of the sideways/upside-down street is itself a photographic facade.
   const across=Math.ceil(w/4),along=Math.ceil(d/3.8);
   for(let row=0;row<along;row++)for(let col=0;col<across;col++){
    const asset=(row+col)%3===0?ivy:(row+col)%2?window:brick;
    const ww=w/across,hh=d/along,xp=-w/2+(col+.5)*ww,zp=-d/2+(row+.5)*hh;
    const skin=photo(asset,xp,0,zp,ww+.02,hh+.02,0,root,tint);skin.rotation.x=-Math.PI/2;skin.position.y=.018;
   }
  }
  slab(w,3.7,.24,0,1.85,-d/2,brickMap,'#c9b8a3',root);
  slab(.24,3.7,d,-w/2,1.85,0,brickMap,'#c7b5a4',root);
  const count=Math.max(1,Math.round(w/3));for(let i=0;i<count;i++){
   const xx=-w/2+(i+.5)*w/count;
   photo(i%2?window:brick,xx,.02,-d/2+.135,w/count-.03,3.65,0,root,tint);
   // Recess and reveal: the opening sits inside a real, shallow frame.
   if(i%2){for(const dx of [-1,1])slab(.075,1.85,.18,xx+dx*(w/count*.42),1.8,-d/2+.25,stoneMap,'#9b9c91',root);}
  }
  for(let j=0;j<Math.max(1,Math.round(d/3));j++)photo(j%2?ivy:brick,-w/2+.135,.02,-d/2+(j+.5)*d/Math.max(1,Math.round(d/3)),3.05,3.65,Math.PI/2,root,tint);
  const num=Math.ceil(w/2.1);for(let i=0;i<num;i++)photo(rail,-w/2+(i+.5)*w/num,.04,d/2,w/num+.015,1.05,0,root,tint);
  if(roof)slab(w+.3,.23,2.2,0,3.8,-d/2+1,stoneMap,'#c6c0ac',root);
  photo(pipe,-w/2+.2,.25,d/2-1,1,2.8,Math.PI/2,root,tint);
  return root;
 };
 // Entry compression: a shallow shop and a wall return conceal the central void.
 fragment({x:-12.5,y:0,z:8,w:5,d:6,ry:Math.PI/2});
 slab(.25,3.9,4,-4.7,1.95,7.5);photo(brick,-4.85,.02,7.5,4,3.85,Math.PI/2);
 slab(5.4,.22,2.6,-7,3.95,9,stoneMap,'#d0c6b3');
 // The normal alley on the far bank anchors the visible depth.
 fragment({x:-8,y:2,z:-11.7,w:6,d:5,roof:false});
 fragment({x:6.8,y:4.7,z:-11.5,w:7,d:5});
 // Sideways alley: its floor normal points across the courtyard, outside the walkable route.
 const side=fragment({x:14.2,y:5.6,z:-1,w:6,d:13,rz:Math.PI/2,ry:-.08,tint:'#d5dadd'});
 const sideDoor=photo(door,1,0,-6.35,1.8,3,0,side,'#e2dbcb');
 // Upside-down alley: a coherent street with an inverted stair flight, not isolated rotated props.
 const upside=fragment({x:-1,y:13.2,z:-1.8,w:7,d:9,rz:Math.PI,ry:.12,tint:'#d5dacf'});
 const decorativeEdge={id:100,start:{x:0,y:0,z:3.8},end:{x:0,y:2.5,z:10},width:1.8,landing:false,steps:25,treads:32};
 decorativeEdge.track={points:Array.from({length:21},(_,i)=>({x:0,z:3.8+6.2*i/20})),cumulative:Array.from({length:21},(_,i)=>6.2*i/20),length:6.2};
 buildCurvedStair({THREE,edge:decorativeEdge,world:upside,box,maps});
 // Below the actual route, photographed openings describe another inhabitable scale.
 fragment({x:-1,y:-7,z:0,w:8,d:11,tint:'#acb8bd',roof:false});
 fragment({x:-11,y:-3.8,z:-6,w:6,d:7,ry:Math.PI/2,tint:'#bbc4be'});
 fragment({x:10,y:-4.5,z:-11,w:7,d:7,ry:-.35,tint:'#b4c2c4'});
 // Distant fragments have their own local gravity and enough empty sky between them.
 fragment({x:-19,y:8,z:-27,w:8,d:10,rz:-.22,ry:.3,tint:'#95aab5'});
 fragment({x:20,y:12,z:-28,w:7,d:12,rz:Math.PI/2,ry:-.25,tint:'#a4b5b9'});
 fragment({x:1,y:19,z:-31,w:10,d:8,rz:Math.PI,tint:'#9cabb7'});
 // Upper crossing slab casts a strong silhouette while leaving the central opening clear.
 slab(14,.32,1.5,0,9.4,-4,stoneMap,'#aca995');
 for(let i=0;i<7;i++)photo(rail,-6+i*2,9.55,-3.25,2.03,1.02);
 // Preserve the four existing clues, with all photographs mounted outside walking lanes.
 const notes=[];plan.props.forEach((p,i)=>{const n=L.nodes[p.node],a=p.asset;
  const x=i===0?-9.44:i===1?-8.9:i===2?8.82:-.85,z=i===0?8:i===1?-7:i===2?-7:-3,y=n.y+.6,yaw=Math.PI/2;
  slab(.16,2.9,2.4,x+(i===2?.1:-.1),n.y+1.45,z,brickMap,'#c4b29b');
  const m=panel(a,x,y,z,1.7,2,yaw,world,true);m.userData.note=p.note;m.userData.node=p.node;m.userData.pilotAction=p.action;registerNote(m,p);notes.push(m);
 });
 const lights=[];for(const [x,y,z,color,power]of [[-7,2,5,'#ffd3a4',5],[6,6,-6,'#ffd9aa',6],[0,-4,0,'#86c9de',7]]){const light=new THREE.PointLight(color,power,11,2);light.position.set(x,y,z);world.add(light);lights.push(light)}
 return{beforeRender(){},eyeHeight:()=>1.65,react(mesh){if(!mesh.userData.pilotAction)return false;mesh.material.color.set(mesh.userData.lit?'#b5dbd5':'#ffffff');mesh.userData.lit=!mesh.userData.lit;return true},tick(time){lights[1].intensity=6+Math.sin(time*.0008)*.25}};
}
