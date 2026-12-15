import {buildCurvedStair} from './compact-architecture.mjs?v=spatial-grammars-1';
import {landingWallSegments,stairSections} from './stair-boundaries.mjs?v=junctions-1';

export function buildDistrictD(o){
 const {THREE,plan,world,box,panel,maps:originalMaps,registerPlatform,registerStair,registerNote}=o,L=plan.layout,form=L.authoredD;
 const names=['020-brick-backwall-module','015-left-window-module','034-ivy-brick-wall-module','045-graffiti-shutter-window','019-sliding-window','018-colorful-shop-window'];
 const facades=names.map(name=>plan.backgroundAssets.find(a=>a.name===name)).filter(Boolean);
 // Photograph masonry supplies a neutral architectural ground; the district's
 // clocks stay at human scale as narrative objects instead of giant wallpaper.
 const source=o.getTexture(facades[0]).image,c=document.createElement('canvas');c.width=c.height=256;
 c.getContext('2d').drawImage(source,source.width*.08,source.height*.7,source.width*.18,source.height*.19,0,0,256,256);
 const masonry=new THREE.CanvasTexture(c);masonry.colorSpace=THREE.SRGBColorSpace;masonry.wrapS=masonry.wrapT=THREE.RepeatWrapping;masonry.repeat.set(4,3);o.derived.push(masonry);
 const maps={...originalMaps,brick:masonry,facade:masonry,tile:masonry};
 const skin=(a,x,y,z,w,h,yaw=0)=>panel(a,x,y,z,w,h,yaw,world,false);
 const slab=(w,h,d,x,y,z,map=maps.brick,color='#d0c5ad')=>box(w,h,d,x,y,z,map,color);
 // Solid, joined wall strips carry whole facade photographs, not rows of clocks.
 const wall=(a,b,y,h,index=0)=>{
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx),count=Math.ceil(len/3.1);
  const m=slab(len+.04,h,.24,(a.x+b.x)/2,y+h/2,(a.z+b.z)/2,maps.facade);m.rotation.y=yaw;
  for(let j=0;j<count;j++){const t=(j+.5)/count,asset=facades[(index+j)%facades.length];if(asset)skin(asset,a.x+dx*t+Math.sin(yaw)*.14,y,b.z+dz*(t-1)+Math.cos(yaw)*.14,len/count+.02,h,yaw);}
 };
 if(L.floorRect){const r=L.floorRect;registerPlatform(slab(r.x1-r.x0,.45,r.z1-r.z0,0,-.225,.5,maps.tile),{id:0});}
 else{
  for(const n of L.nodes)registerPlatform(slab(n.w,.32,n.d,n.x,n.y-.16,n.z,maps.tile),n);
  for(const e of L.edges)registerStair(buildCurvedStair({THREE,edge:e,world,box,maps}),e);
 }
 if(form==='coil'){
  // A continuous deep shaft surrounds the two stacked circuits. Its hollow
  // centre is visible throughout the climb; no isolated floating landings.
  const corners=[{x:-8.2,z:8.2},{x:-8.2,z:-8.2},{x:8.2,z:-8.2},{x:8.2,z:8.2}];
  for(let level=0;level<5;level++)for(let side=0;side<4;side++)wall(corners[side],corners[(side+1)%4],-3+level*4.1,4.1,level+side);
  slab(16.6,.5,16.6,0,-3.3,0,maps.tile,'#77715e');
  // Continuous thin parapets follow the exact tread cross-sections.
  for(const e of L.edges){const S=stairSections(e);for(let j=1;j<S.length;j++)for(const side of ['left','right']){
   const a=S[j-1],b=S[j],A=a[side],B=b[side],len=Math.hypot(B.x-A.x,B.z-A.z),rail=slab(.12,.8,len+.012,(A.x+B.x)/2,(a.p.y+b.p.y)/2+.4,(A.z+B.z)/2,maps.wood);
   rail.rotation.y=Math.atan2(B.x-A.x,B.z-A.z);
  }}
  for(const n of L.nodes)for(const s of landingWallSegments(L,n,plan.doors))wall(s.a,s.b,n.y,.8,n.id);
  // The low court and high door bank are seen across the same void.
  for(let i=0;i<3;i++)if(facades.length)skin(facades[i%facades.length],-3+i*3,-2.9,-7.95,2.6,2.7,0);
 }
 if(form==='labyrinth'){
  // Level turns, cul-de-sacs and a loop: a horizontal footprint with no stairs.
  slab(24,.55,24,-2,-.8,0,maps.brick,'#887d68');
  for(const e of L.edges){const S=stairSections(e),a=S[0],b=S.at(-1);for(const side of ['left','right'])wall(a[side],b[side],0,2.75,e.id);}
  for(const n of L.nodes)for(const s of landingWallSegments(L,n,plan.doors))wall(s.a,s.b,0,2.75,n.id);
  // Cover only the narrow entry and last lane: tight-to-open discoveries.
  for(const id of [0,5]){const e=L.edges[id],dx=e.end.x-e.start.x,dz=e.end.z-e.start.z,m=slab(2.4,.18,e.track.length,(e.start.x+e.end.x)/2,2.82,(e.start.z+e.end.z)/2,maps.wood);m.rotation.y=Math.atan2(dx,dz);}
  // A photographed second street peeks above the route's enclosing wall.
  wall({x:-14,z:-12},{x:9,z:-12},-.5,5.5,2);
 }
 if(form==='forum'){
  // One broad, uninterrupted room with several cross-room routes. Only the
  // perimeter is built up; the centre is deliberately free of props/columns.
  wall({x:-12,z:-10},{x:12,z:-10},0,5.8,0);
  wall({x:-12,z:11},{x:-12,z:-10},0,4.6,1);
  wall({x:12,z:-10},{x:12,z:11},0,4.6,2);
  // A long low stage makes a horizontal horizon, unlike the vertical shaft.
  slab(19,.1,1.7,0,-.06,-9,maps.wood);
  for(const x of [-10.8,10.8])for(const z of [-6,1,8]){
   slab(.36,5.4,.36,x,2.7,z,maps.wood);
   const beam=slab(2.8,.23,1.1,x,5.3,z,maps.facade);
   if(facades.length)skin(facades[Math.abs(Math.round(z))%facades.length],x-1.25,3.2,z,2.5,1.8,0);
  }
  // Open entry frames the entire single floor before walking begins.
  for(const x of [-7,7])slab(.35,4.8,.35,x,2.4,9.7,maps.wood);
  slab(14.4,.3,.4,0,4.8,9.7,maps.wood);
 }
 // Preserve the district's four story objects and sound behaviours, but keep
 // them along the edges of the new routes rather than obstructing the centre.
 const important=plan.props.filter(p=>p.note);
 const stops=form==='coil'?[0,2,5,8]:form==='labyrinth'?[0,2,5,6]:[0,2,3,4];
 for(let i=0;i<important.length;i++){
  const p=important[i],n=L.nodes[stops[i]],x=n.x+(form==='forum'?(i===1?-.7:i===2?.7:1.6):.92),z=n.z;
  p.node=n.id;p.x=x;p.y=n.y;p.z=z;
  const a=p.asset,w=Math.min(1.15,1.5*a.width/a.height),h=w*a.height/a.width;
  const m=panel(a,x,n.y+.08,z,w,h,0);m.userData.index=plan.props.indexOf(p);m.userData.note=p.note;m.userData.node=n.id;registerNote(m,p);
 }
 for(const [i,p]of plan.props.filter(p=>!p.note).slice(0,8).entries()){
  const n=L.nodes[i%L.nodes.length],a=p.asset,w=.75,h=Math.min(1.3,w*a.height/a.width);
  panel(a,n.x-n.w*.39,n.y+.2,n.z-n.d*.35,w,h,0);
 }
}
