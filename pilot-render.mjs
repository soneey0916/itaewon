import {landingWallSegments} from './stair-boundaries.mjs?v=joined-stairs-1';
import {buildPilotEnvelope} from './pilot-envelope.mjs?v=joined-stairs-1';
import {buildCurvedStair} from './compact-architecture.mjs?v=joined-stairs-1';
export function buildPilot(o){
 const {THREE,plan,world,maps,box,panel,makeGeo,makeMat,registerPlatform,registerStair,registerNote,contactShadow,derived,getTexture}=o;
 const s=plan.pilot,L=plan.layout,assets=plan.curated,interactive=[],texts=[],leaves=[],lights=[];
 let active=0,seated=false,lastReflection=-Infinity;
 const storageKey=`itaewon-pilot-v1:${plan.state.seed}:${s}`;
 let events={};try{events=JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{}
 const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(events))}catch{}};
 const photo=(a,x,y,z,w,h,yaw=0,action=null,note=null)=>{const m=panel(a,x,y,z,w,h,yaw,world,Boolean(action||note));if(action)m.userData.pilotAction=action;if(note){m.userData.note=note;m.userData.node=plan.props.find(p=>p.note===note)?.node??0;registerNote(m,{note})}return m};
 const label=(text,x,y,z,width=2.7,color='#eeece4',yaw=0)=>{
  const c=document.createElement('canvas');c.width=1024;c.height=192;const g=c.getContext('2d');g.fillStyle='rgba(20,20,18,.88)';g.fillRect(0,0,1024,192);g.fillStyle=color;g.font='500 48px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,512,96,950);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;derived.push(t);const m=new THREE.Mesh(makeGeo(new THREE.PlaneGeometry(width,width*192/1024)),makeMat(new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false})));m.position.set(x,y,z);m.rotation.y=yaw;world.add(m);return m;
 };
 const glow=(color,x,y,z,power=3)=>{const l=new THREE.PointLight(color,power,12,2);l.position.set(x,y,z);world.add(l);lights.push(l);return l};
 const floorColor=s===0?'#e4d3b4':s===1?'#8b9aa7':'#d3c3a4';
 if(L.floorRect){const r=L.floorRect;registerPlatform(box(r.x1-r.x0,.45,r.z1-r.z0,(r.x0+r.x1)/2,-.225,(r.z0+r.z1)/2,maps.tile,floorColor),{id:0})}
 else{for(const n of L.nodes)registerPlatform(box(n.w,.35,n.d,n.x,n.y-.175,n.z,maps.wood,floorColor),n);for(const e of L.edges)registerStair(buildCurvedStair({THREE,edge:e,world,box,maps}),e)}
 buildPilotEnvelope(o);
 let reflectionScene,reflectionCamera,target,reflectionPlane,hiddenDoor;
 if(s===0){
  // Tall photographic fins form the shaft, with the sky left open between them.
  for(let i=0;i<6;i++){
   const side=i%2?-1:1,z=3-i*3.4,a=assets[i%assets.length],h=8.5+i*.8;
   const m=photo(a,side*(5.4+i*.13),-.3,z,2.8,h,side>0?-.35:.35);
   m.material.color.set(i%2?'#dbb8e1':'#fff0bf');
  }
  for(let i=0;i<3;i++){
   const z=1-i*6.5,y=4.5+i*3.1;
   photo(assets[1],0,y,z,8.8,2.3,0);photo(assets[4],i%2?-5.3:5.3,0,z,1.2,y+2,0);
  }
  plan.props.forEach((p,i)=>{const n=L.nodes[p.node],segments=landingWallSegments(L,n,plan.doors).sort((a,b)=>b.w-a.w),segment=segments[0];
   const x=(segment.a.x+segment.b.x)/2,z=(segment.a.z+segment.b.z)/2,yaw=Math.atan2(-(segment.b.z-segment.a.z),segment.b.x-segment.a.x),dx=n.x-x,dz=n.z-z,len=Math.hypot(dx,dz)||1;
   const m=photo(p.asset,x+dx/len*.035,n.y+.7,z+dz/len*.035,Math.min(2.2,segment.w-.1),1.6,yaw,p.action,p.note);interactive.push(m);
  });
  texts.push(label('빛은 다른 층에서 돌아온다',0,5.6,-1,4.3,'#ffdf77'));
  texts.push(label('남은 획 / 다른 높이의 주소',-2.6,8,-9,3.6,'#f4c3e7'));
  texts.forEach(m=>m.visible=false);
  glow('#ff669e',-3,3,1,7);glow('#ffd65a',3,8,-7,8);
 }else if(s===1){
  // One broad room. No elevated platforms, connecting tunnels or stair chains.
  box(16,.12,.22,0,.02,-6.8,maps.wood,'#c7cbd0');
  for(let i=0;i<4;i++)photo(assets[1],-7.7,.1,3-i*2.7,2.45,3.6,Math.PI/2);
  const sphere=photo(assets[0],-1.6,2.3,-.5,3.4,3.3,0,'primary',plan.props[0].note);interactive.push(sphere);
  interactive.push(photo(assets[1],-6.7,.2,-2.5,2.2,3,Math.PI/4,'secondary',plan.props[1].note));
  interactive.push(photo(assets[2],1.8,.04,3.1,2,1.5,-.3,'tertiary',plan.props[2].note));contactShadow(1.8,0,3.1,2.2);
  photo(assets[4],5.6,3.3,0,1.3,1.4,-.3);
  reflectionScene=new THREE.Scene();reflectionScene.background=new THREE.Color('#101923');
  reflectionCamera=new THREE.PerspectiveCamera(58,1.35,.1,60);reflectionCamera.position.set(0,2,8);reflectionCamera.lookAt(0,1.8,0);
  const remotePhoto=(a,x,y,z,w,h)=>{const m=new THREE.Mesh(makeGeo(new THREE.PlaneGeometry(w,h)),makeMat(new THREE.MeshBasicMaterial({map:getTexture(a),side:THREE.DoubleSide,alphaTest:.1})));m.position.set(x,y+h/2,z);reflectionScene.add(m);return m};
  remotePhoto(plan.doors[0].asset,0,.05,-2,2,3.5);remotePhoto(assets[1],-3,.4,-1,2.2,3.2);remotePhoto(assets[0],3,2.6,-3,2.7,2.7);
  const remoteFloor=new THREE.Mesh(makeGeo(new THREE.PlaneGeometry(20,20)),makeMat(new THREE.MeshBasicMaterial({map:maps.tile,color:'#4b5c72'})));remoteFloor.rotation.x=-Math.PI/2;reflectionScene.add(remoteFloor);
  target=new THREE.WebGLRenderTarget(640,480);target.texture.colorSpace=THREE.SRGBColorSpace;derived.push(target);
  reflectionPlane=new THREE.Mesh(makeGeo(new THREE.PlaneGeometry(5.6,4.15)),makeMat(new THREE.MeshBasicMaterial({map:target.texture})));reflectionPlane.position.set(2.8,2.9,-5.8);world.add(reflectionPlane);
  // The actual convex-mirror photograph is the second, smaller border in the room.
  photo(assets[3],-5,.6,-5.7,2.1,1.7,0,'surface',plan.props[3].note);
  for(const x of [0,5.6])box(.1,4.4,.13,x,2.9,-5.7,maps.wood,'#c1cad0');for(const y of [.7,5.1])box(5.7,.1,.13,2.8,y,-5.7,maps.wood,'#c1cad0');
  const glass=box(3,.02,2,-2,.025,3,maps.tile,'#b9c3c8');glass.material.roughness=.25;glass.material.metalness=.4;
  texts.push(label('반사 / 이 방에는 없는 문',2.8,.92,-5.65,3.4));texts[0].visible=false;
  glow('#e2eeff',-3,4,3,5);glow('#ffcfa1',5,2,-4,2);
 }else{
  // Enlarged photographic planters become walls. The walking ground stays level.
  const planter=(a,x,z,w,h,angle,action,note)=>{const front=photo(a,x,0,z,w,h,angle,action,note);interactive.push(front);const side=photo(a,x+.12,0,z-.18,w*.56,h,angle+Math.PI/2);contactShadow(x,0,z,w*.9);return[front,side]};
  planter(assets[0],-4,1,7.5,11.5,.15,'primary',plan.props[0].note);planter(assets[2],3.8,-4,8.5,8.5,-.2,'secondary',plan.props[1].note);
  photo(assets[3],-7,0,-8,7.3,10,0);photo(assets[3],7.5,0,-10,6.2,8.5,-.25);
  for(let i=0;i<3;i++)photo(assets[4],-7+i*6,5.8,-9.5,6.5,2.5,0);
  const leaf=photo(assets[3],5,0,-6.9,5.3,7,0,'tertiary',plan.props[2].note);interactive.push(leaf);leaves.push(leaf);
  interactive.push(photo(assets[4],-6,.1,-5,3.5,1.2,.2,'surface',plan.props[3].note));
  const water=new THREE.Mesh(makeGeo(new THREE.CircleGeometry(2.5,48)),makeMat(new THREE.MeshBasicMaterial({color:'#9bd8d9',transparent:true,opacity:.0,depthWrite:false})));water.rotation.x=-Math.PI/2;water.position.set(1.3,.015,-1.2);world.add(water);hiddenDoor=water;
  texts.push(label('물소리는 반대편에서 돌아온다',0,1.4,-2.2,3.4,'#deeed8'));texts[0].visible=false;
  glow('#f5eccb',-5,5,5,4);glow('#c0dfb4',4,3,-5,3);
 }
 function apply(){
  active=Object.values(events).filter(Boolean).length;
  for(let i=0;i<texts.length;i++)texts[i].visible=active>i;
  if(s===0)interactive.forEach((m,i)=>m.material.color.set(events[m.userData.pilotAction]?'#ffdc77':'#ffffff'));
  if(s===1)seated=Boolean(events.tertiary);
 }
 apply();
 return{
  eyeHeight:()=>seated?.92:1.65,
  react(mesh){const action=mesh.userData.pilotAction;if(!action)return false;events[action]=!events[action];save();apply();return true},
  tick(time,dt,camera,{busy,feetHeight}){
   if(s===0){for(let i=0;i<lights.length;i++)lights[i].intensity=5+Math.sin(time*.001+i)*.5;if(active)interactive[1].material.color.set(Math.sin(time*.003)>0?'#ffd56c':'#bfc3ea')}
   if(s===1){const goal=events.primary?.5:-.1;reflectionCamera.position.x=THREE.MathUtils.damp(reflectionCamera.position.x,goal*5,2,dt);reflectionCamera.lookAt(events.surface?-2:0,1.6,-2)}
   if(s===2){for(const m of leaves){const targetX=events.tertiary?8.1:5;m.position.x=THREE.MathUtils.damp(m.position.x,targetX,3,dt);m.rotation.z=Math.sin(time*.0008)*.012}hiddenDoor.material.opacity=THREE.MathUtils.damp(hiddenDoor.material.opacity,(events.primary||events.secondary)? .28:0,3,dt)}
  },
  beforeRender(renderer,time){if(!target||time-lastReflection<120)return;lastReflection=time;const previous=renderer.getRenderTarget();renderer.setRenderTarget(target);renderer.render(reflectionScene,reflectionCamera);renderer.setRenderTarget(previous)}
 };
}
