import {DESIGNS} from './story-design.mjs?v=compact-tunnels-3';
import {seeded} from './random.mjs?v=compact-tunnels-3';
export function makeDistricts(state,layout){
 const random=seeded(`district:${state.seed}:${state.story}:${state.room}`),cx=layout.nodes.reduce((s,n)=>s+n.x,0)/layout.nodes.length,cz=layout.nodes.reduce((s,n)=>s+n.z,0)/layout.nodes.length,base=Math.min(...layout.nodes.map(n=>n.y));
 if(state.story!==4){const rooms=[],links=[],clusters=[],count=DESIGNS[state.story].background,story=state.story;for(let i=0;i<count;i++){let x=0,z=0,y=0,w=8,d=6,h=4.5,rotation=0;
 if(story===0){const row=i%9;x=(i<9?-25:25)+Math.sin(row*.8)*7;z=-60+row*14;y=(row%3)*4-4;w=5;d=5;h=9;rotation=i<9?Math.PI/2:-Math.PI/2}
 if(story===1){const a=i*Math.PI*2/count,r=42;x=Math.sin(a)*r;z=Math.cos(a)*r;y=8+Math.sin(a*2)*5;w=11;d=7;h=6;rotation=a+Math.PI}
 if(story===2){const a=i*2.4,r=30+Math.sqrt(i)*9;x=Math.sin(a)*r;z=Math.cos(a)*r;y=-10+i*.8;w=8+i%3;d=7;h=3;rotation=a}
 if(story===3){const tower=Math.floor(i/5),tier=i%5;x=(tower-1.5)*25+(tier%2?4:-4);z=-43+(tower%2)*17+(tier%3)*1.5;y=-10+tier*7;w=6;d=6;h=5;rotation=tower*Math.PI/2}
 if(story===5){const a=(i%7)*Math.PI*2/7;x=Math.sin(a)*37;z=Math.cos(a)*37;y=i<7?0:6;w=13;d=9;h=4;rotation=a+Math.PI}
 if(story===6){const a=i*Math.PI/4.5,r=37;x=Math.sin(a)*r;z=Math.cos(a)*r;y=21-i*1.7;w=7;d=5;h=12;rotation=a+Math.PI}
 if(story===7){const ring=Math.floor(i/8),a=(i%8)*Math.PI/4,r=34+ring*14;x=Math.sin(a)*r;z=Math.cos(a)*r;y=ring*6-5;w=10;d=6;h=6;rotation=a+Math.PI}
 if(story===8){const a=i*2.1,r=40+random()*25;x=Math.sin(a)*r;z=Math.cos(a)*r;y=(i%4)*7-8;w=6;d=4;h=7;rotation=a}
 if(story===9){x=i<5?-29:29;z=-50+i%5*20;y=i%2*3;w=15;d=8;h=4;rotation=i<5?Math.PI/2:-Math.PI/2}
 rooms.push({id:i,cluster:i,ring:0,x:cx+x,z:cz+z,y:base+y,w,d,h,rotation});clusters.push([i]);if(i){let parent=i-1;if(story===2||story===8)parent=Math.floor((i-1)/2);if(story===3&&i%5===0)parent=i-5;links.push({a:parent,b:i,bridge:true})}}
 if([1,5,7].includes(story))links.push({a:count-1,b:0,bridge:true});if(story===0)for(let i=0;i<9;i+=2)links.push({a:i,b:i+9,bridge:true});if(story===9)for(let i=0;i<5;i++)links.push({a:i,b:i+5,bridge:true});return{rooms,links,clusters,style:DESIGNS[story].style}}
 const rooms=[],links=[],clusters=[];
 for(let ring=0;ring<2;ring++)for(let i=0;i<(ring?4:5);i++){
  const count=ring?4:5,angle=i*Math.PI*2/count+ring*.7+random()*.3,radius=(ring?79:47)+random()*9,origin={x:cx+Math.sin(angle)*radius,z:cz+Math.cos(angle)*radius},rotation=angle+Math.PI,ids=[];
  for(let j=0;j<3;j++){const x=[-7,6,0][j],z=[0,-9,-20][j],r={id:rooms.length,cluster:clusters.length,ring,x:origin.x+x*Math.cos(rotation)+z*Math.sin(rotation),z:origin.z-x*Math.sin(rotation)+z*Math.cos(rotation),y:base-5+(i%3)*7+ring*5+j*(2.2+random()),w:8+random()*3,d:6.5+random()*2,h:4.3+random()*1.5,rotation};rooms.push(r);ids.push(r.id);if(j)links.push({a:ids[j-1],b:r.id})}
  clusters.push(ids);
 }
 // Rooms on the horizon also form districts, rather than isolated floating miniatures.
 for(let i=0;i<5;i++)links.push({a:clusters[i][2],b:clusters[(i+1)%5][0],bridge:true});
 for(let i=5;i<9;i++)links.push({a:clusters[i][1],b:clusters[i===8?5:i+1][0],bridge:true});
 links.push({a:clusters[1][2],b:clusters[5][0],bridge:true},{a:clusters[3][2],b:clusters[7][0],bridge:true});
 return{rooms,links,clusters};
}
export function buildDistricts({THREE,plan,world,maps,box,panel,makeGeo,makeMat}){
 const district=makeDistricts(plan.state,plan.layout),bins={floor:[],wall0:[],wall1:[],wall2:[],frame:[],light:[],round:[],root:[],pipe:[],arch:[],ring:[]},matrix=new THREE.Matrix4(),quaternion=new THREE.Quaternion();
 const block=(key,w,h,d,x,y,z,angle=0,tilt=0)=>{quaternion.setFromEuler(new THREE.Euler(tilt,angle,0,'YXZ'));matrix.compose(new THREE.Vector3(x,y,z),quaternion,new THREE.Vector3(w,h,d));bins[key].push(matrix.clone())};
 const local=(r,key,w,h,d,x,y,z)=>block(key,w,h,d,r.x+x*Math.cos(r.rotation)+z*Math.sin(r.rotation),r.y+y,r.z-x*Math.sin(r.rotation)+z*Math.cos(r.rotation),r.rotation);
 const story=plan.state.story;for(const r of district.rooms){
 if([1,2,8].includes(story)){block('round',r.w,.25,r.d,r.x,r.y-.13,r.z,r.rotation);if(story!==1)block('root',r.w*.9,5,r.d*.9,r.x,r.y-2.6,r.z,0,Math.PI);else{block('ring',r.w,1,r.w,r.x,r.y+4,r.z,0,Math.PI/2);local(r,'light',.12,3,.12,0,2,0)}if(story===8){local(r,'wall2',r.w,.06,r.d*.9,0,r.h,0);local(r,'frame',.08,r.h,.08,-r.w*.4,r.h/2,0)}continue}
 local(r,'floor',r.w,.28,r.d,0,-.14,0);
 if(story===0){local(r,'wall0',r.w,r.h,.18,0,r.h/2,-r.d/2);for(let j=0;j<3;j++)local(r,'light',.14,r.h*.6,.08,-1.4+j*1.4,r.h*.5,-r.d/2+.2);continue}
 if(story===3){local(r,'frame',.6,9,.6,0,-4,0);local(r,'wall1',r.w,1,.14,0,1,-r.d/2);local(r,'light',r.w*.8,.06,.1,0,1.6,-r.d/2+.1);continue}
 if(story===6){local(r,'pipe',.55,r.h,.55,-r.w/2,r.h/2,0);local(r,'pipe',.55,r.h*.7,.55,r.w/2,r.h*.35,0);block('ring',r.w*.8,r.w*.8,r.w*.8,r.x,r.y+3,r.z,r.rotation);continue}
 if(story===7){local(r,'arch',r.w,5,.7,0,2.5,-r.d/2);for(const side of [-1,1])local(r,'wall1',.7,2.5,.8,side*r.w/2,1.25,-r.d/2);continue}
 if(story===9){local(r,'frame',r.w*.8,.22,2,0,1,-1);for(const side of [-1,1])for(const x of [-3,0,3])local(r,'frame',.7,.65,.7,x,.32,side*2);local(r,'light',r.w*.7,.06,.6,0,4,0);continue}
 local(r,'wall'+r.id%3,r.w,r.h,.16,0,r.h/2,-r.d/2);local(r,'wall'+r.id%3,.16,r.h,r.d*.48,-r.w/2,r.h/2,-r.d*.26);for(const side of [-1,1]){local(r,'frame',.18,r.h,.18,side*r.w/2,r.h/2,r.d/2);local(r,'frame',r.w,.12,.12,0,.95,side*r.d/2);local(r,'frame',.12,.12,r.d,side*r.w/2,r.h,0)}
 if(story===5)local(r,'wall2',r.w,.15,r.d*.6,0,r.h,-r.d*.2);local(r,'light',1.3,2.4,.03,1.9,1.25,-r.d/2+.15);
 }
 for(const link of district.links){const a=district.rooms[link.a],b=district.rooms[link.b],dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz),ux=dx/length,uz=dz/length,insetA=Math.min(a.w,a.d)*.44,insetB=Math.min(b.w,b.d)*.44,start={x:a.x+ux*insetA,y:a.y,z:a.z+uz*insetA},end={x:b.x-ux*insetB,y:b.y,z:b.z-uz*insetB},span=Math.hypot(end.x-start.x,end.z-start.z),steps=link.bridge?1:Math.max(8,Math.ceil(Math.abs(b.y-a.y)/.24)),yaw=Math.atan2(ux,uz),width=link.bridge?1.25:1.9;
  for(let i=0;i<steps;i++){const t=(i+.5)/steps;block('floor',width,.14,(link.bridge?Math.hypot(span,end.y-start.y):span)/steps+.03,start.x+(end.x-start.x)*t,start.y+(end.y-start.y)*t-.07,start.z+(end.z-start.z)*t,yaw,link.bridge?-Math.atan2(end.y-start.y,span):0)}
  for(const side of [-1,1])for(let i=0;i<=4;i++){const t=i/4,x=start.x+(end.x-start.x)*t+uz*width/2*side,z=start.z+(end.z-start.z)*t-ux*width/2*side,y=start.y+(end.y-start.y)*t;block('frame',.06,.85,.06,x,y+.42,z)}
 }
 const mats={floor:new THREE.MeshStandardMaterial({map:maps.tile,color:'#d5c6b0',emissive:plan.profile.fog,emissiveIntensity:.14,roughness:.9}),wall0:new THREE.MeshStandardMaterial({map:maps.facade||maps.brick,color:'#e3d3bb',emissive:'#bda381',emissiveIntensity:.16,roughness:1,side:THREE.DoubleSide}),wall1:new THREE.MeshStandardMaterial({map:maps.brick,color:'#e3d3bb',emissive:'#bda381',emissiveIntensity:.16,roughness:1,side:THREE.DoubleSide}),wall2:new THREE.MeshStandardMaterial({map:maps.wood,color:'#bfae9c',emissive:'#bda381',emissiveIntensity:.16,roughness:1,side:THREE.DoubleSide}),frame:new THREE.MeshStandardMaterial({map:maps.wood,color:'#c99965',roughness:.8}),light:new THREE.MeshBasicMaterial({color:plan.profile.accent,transparent:true,opacity:.58}),round:new THREE.MeshStandardMaterial({map:maps.tile,color:story===2?'#76986a':plan.profile.floor,roughness:.8}),root:new THREE.MeshStandardMaterial({map:maps.brick,color:story===2?'#4c6850':'#a4b7b1'}),pipe:new THREE.MeshStandardMaterial({map:maps.brick,color:'#819da0',metalness:.6,roughness:.4}),arch:new THREE.MeshStandardMaterial({map:maps.brick,color:'#c1b59b'}),ring:new THREE.MeshBasicMaterial({color:plan.profile.accent,transparent:true,opacity:.45})};
 for(const [key,transforms]of Object.entries(bins)){if(!transforms.length){mats[key].dispose();continue}const shape=key==='round'?new THREE.CylinderGeometry(.5,.5,1,24):key==='root'?new THREE.ConeGeometry(.5,1,7):key==='pipe'?new THREE.CylinderGeometry(.5,.5,1,12):key==='arch'?new THREE.TorusGeometry(.5,.055,6,20,Math.PI):key==='ring'?new THREE.TorusGeometry(.5,.015,5,36):new THREE.BoxGeometry(1,1,1);const mesh=new THREE.InstancedMesh(makeGeo(shape),makeMat(mats[key]),transforms.length);transforms.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();world.add(mesh)}
 for(const [i,asset]of (plan.backgroundAssets||[]).entries()){const room=district.rooms[(i*7+3)%district.rooms.length],z=-room.d/2+.28;if(asset.type==='door')panel(asset,room.x+z*Math.sin(room.rotation),room.y+.08,room.z+z*Math.cos(room.rotation),1.55,2.65,room.rotation,world,false);else panel(asset,room.x,room.y+room.h-.3,room.z,room.w,1.25,room.rotation,world,false)}
 const r=district.rooms[1],back=-r.d/2+.18;if(plan.horizon)panel(plan.horizon,r.x+back*Math.sin(r.rotation),r.y+.3,r.z+back*Math.cos(r.rotation),4.8,3.7,r.rotation,world,false);
 const s=district.rooms[8];if(plan.skyMark)panel(plan.skyMark,s.x,s.y+2.7,s.z,2.1,2.1,s.rotation,world,false);
 return district;
}
export function frameRoom({THREE,n,L,maps,world,box}){
 const directions=L.edges.filter(e=>e.a===n.id||e.b===n.id).map(e=>L.nodes[e.a===n.id?e.b:e.a]).map(b=>Math.atan2(b.x-n.x,b.z-n.z));
 let rear=0,best=-1;for(let i=0;i<4;i++){const angle=i*Math.PI/2,score=Math.min(...directions.map(d=>Math.abs(Math.atan2(Math.sin(angle-d),Math.cos(angle-d)))));if(score>best){best=score;rear=angle}}
 const h=4.4+n.id%3*.6,width=Math.abs(Math.sin(rear))>.5?n.d:n.w,depth=Math.abs(Math.sin(rear))>.5?n.w:n.d,g=new THREE.Group();g.position.set(n.x,n.y,n.z);g.rotation.y=rear;world.add(g);
 // Keep the back wall at an unused side; openings always face a traversable stair.
 box(width,h,.18,0,h/2,depth/2+.08,maps.facade||maps.brick,'#e0d2bd',g);box(width,.2,.28,0,h+.05,depth/2,maps.wood,'#cda36e',g);
 for(const side of [-1,1]){box(.14,h,.14,side*(width/2-.07),h/2,-depth/2,maps.wood,'#caac7b',g);box(.15,.15,depth,side*width/2,h,0,maps.wood,'#b98c61',g)}
 for(let side=0;side<4;side++){const angle=side*Math.PI/2,clear=Math.min(...directions.map(d=>Math.abs(Math.atan2(Math.sin(angle-d),Math.cos(angle-d)))));if(clear<.75)continue;const x=Math.sin(angle)*(n.w/2-.12),z=Math.cos(angle)*(n.d/2-.12),length=side%2?n.d:n.w;
  const rail=new THREE.Group();rail.position.set(n.x+x,n.y,n.z+z);rail.rotation.y=angle;world.add(rail);box(length,.07,.07,0,1.05,0,maps.wood,'#d5b688',rail);for(const t of [-.45,0,.45])box(.06,1,.06,length*t,.52,0,maps.wood,'#cfac72',rail);
 }
}
