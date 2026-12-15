import {blocksDoorApproach} from './door-clearance.mjs?v=door-depth-run-1';
import {landingWallSegments} from './stair-boundaries.mjs?v=junctions-1';
import {stairSections} from './stair-boundaries.mjs?v=junctions-1';
import {spaceSpec}from './area-spaces.mjs?v=desktop-space-1';
import {pointOnEdge,edgeWidth} from './stair-path.mjs?v=junctions-1';
export const BLUE_BACKGROUND='#174bb4';
export const SPACE_RULES=[
 {name:'간판이 접힌 S자 터널',height:3.6,spacing:1.05,section:'slot',motif:/neon|sign|logo/},
 {name:'거울 조각의 회전 회랑',height:4.1,spacing:1.3,section:'oval',motif:/mirror|light|sphere/},
 {name:'식물이 덮은 갈래 온실',height:3.4,spacing:1.05,section:'branch',motif:/plant|planter|ivy|tree/},
 {name:'엇갈린 층의 좁은 계단실',height:5.2,spacing:1.5,section:'atrium',motif:/clock|cabinet|window/},
 {name:'종이가 접힌 삼각 미로',height:3.5,spacing:.95,section:'triangle',motif:/poster|sticker|notice|sign/},
 {name:'가게 안의 작은 가게들',height:3.3,spacing:1.4,section:'rooms',motif:/chair|shelf|cabinet|door/},
 {name:'휘어진 배관 굴',height:2.9,spacing:.9,section:'barrel',motif:/pipe|duct|conduit|meter/},
 {name:'돌기둥의 십자 교차실',height:5.4,spacing:1.5,section:'gothic',motif:/stone|lion|statue|column|brick/},
 {name:'천이 접힌 지그재그 통로',height:4.2,spacing:1.15,section:'fold',motif:/flag|fabric|cloth|awning|canopy/},
 {name:'식탁을 감싸는 굽은 복도',height:3.7,spacing:1.3,section:'table',motif:/table|chair|menu|bottle/}
];
// The area's photographs and narrative do not determine the enclosing architecture.
const ENCLOSURES=[
 {section:'spine',height:1.05,spacing:2.2},
 {section:'maze',height:1.85,spacing:1.7},
 {section:'flat',height:1.1,spacing:3.5},
 {section:'arcade',height:3.8,spacing:2.8},
 {section:'well',height:1.15,spacing:2.2},
 {section:'rooms',height:3.1,spacing:1.8},
 {section:'hall',height:5.6,spacing:3.5},
 {section:'fold',height:2.8,spacing:1.8},
 {section:'triangle',height:3.8,spacing:2.1},
 {section:'colonnade',height:3.6,spacing:3}
];
// Maze layouts have no shared floor rectangle, so the open-plaza enclosure falls back to maze walls.
export function roomRule(plan){const spec=spaceSpec(plan.state),enclosure=ENCLOSURES[spec.type];if(plan.layout?.maze&&enclosure.section==='flat')return{...SPACE_RULES[spec.rule],...spec,...ENCLOSURES[1],flat:false};return{...SPACE_RULES[spec.rule],...spec,...enclosure}}
function section(rule,w,phase=0){const h=rule.height;
 if(['spine','well','maze'].includes(rule.section))return[[-w/2,0],[-w/2,h],[w/2,h],[w/2,0]];
 if(rule.section==='triangle')return[[-w/2,0],[0,h],[w/2,0]];
 if(rule.section==='gothic')return[[-w/2,0],[-w/2,h*.5],[-w*.3,h*.8],[0,h],[w*.3,h*.8],[w/2,h*.5],[w/2,0]];
 if(['oval','barrel','branch'].includes(rule.section)){const points=[[-w/2,0]];for(let i=0;i<=8;i++){const a=Math.PI-i*Math.PI/8;points.push([Math.cos(a)*w/2,.6+Math.sin(a)*(h-.6)])}points.push([w/2,0]);return points}
 if(rule.section==='fold')return[[-w/2,0],[-w/2,h*.65],[-w*.2,h],[w*.3,h*.68],[w/2,0]];
 if(rule.section==='slot')return[[-w/2,0],[-w/2,h*.7],[-w*.3,h],[w/2,h],[w/2,0]];
 return[[-w/2,0],[-w/2,h],[w/2,h],[w/2,0]];
}
export function buildCurvedStair({THREE,edge,world,box,maps}){
 const g=new THREE.Group();world.add(g);
 // Adjacent treads share the same cross-section. Overlapping rectangular
 // boxes used to put several identical-depth top faces on each landing.
 const sections=stairSections(edge);
 const shape=(mesh,a,b)=>{const attr=mesh.geometry.attributes.position;for(let j=0;j<attr.count;j++){const section=attr.getZ(j)<0?a:b,corner=attr.getX(j)<0?section.left:section.right;attr.setX(j,corner.x);attr.setZ(j,corner.z)}attr.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingBox();mesh.geometry.computeBoundingSphere()};
 for(let i=0;i<edge.treads;i++){const a=sections[i],b=sections[i+1],top=a.p.y+.006;
  const tread=box(1,.12,1,0,top-.06,0,maps.tread,'#f0e9dc',g);shape(tread,a,b);tread.geometry.setIndex([...tread.geometry.index.array].slice(0,24));tread.geometry.clearGroups();
  const dy=b.p.y-a.p.y;if(Math.abs(dy)>.008){const eps=.001,dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,len=Math.hypot(dx,dz)||1;
   const narrow={left:{x:b.left.x-dx/len*eps,z:b.left.z-dz/len*eps},right:{x:b.right.x-dx/len*eps,z:b.right.z-dz/len*eps}};
   const riser=box(1,Math.abs(dy),1,0,(a.p.y+b.p.y)/2+.006,0,maps.riser,'#e1d3bb',g);shape(riser,narrow,b);
  }
 }return g;
}
export function buildPhotoArchitecture({THREE,plan,world,maps,box,panel,makeGeo,makeMat,getTexture,registerStructure}){
 const L=plan.layout,rule=roomRule(plan),base=Math.min(...L.nodes.map(n=>n.y))-.9;
 const batches={beam:[],plinth:[]},matrix=new THREE.Matrix4(),q=new THREE.Quaternion();
 const block=(key,w,h,d,x,y,z,yaw=0,roll=0)=>{q.setFromEuler(new THREE.Euler(0,yaw,roll,'YXZ'));matrix.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(w,h,d));batches[key].push(matrix.clone())};
 const all=[...plan.props.map(p=>p.asset),...plan.walls,...plan.canopies,...plan.backgroundAssets,...plan.doors.map(d=>d.asset)];let assets=all.filter(a=>SPACE_RULES[plan.state.story].motif.test(a.name));if(!assets.length)assets=all;assets=[...new Map(assets.map(a=>[a.id,a])).values()].sort((a,b)=>(plan.state.story===5?Number(b.type==='door')-Number(a.type==='door'):0)).slice(0,3);
 const photoBatches=new Map(assets.map(a=>[a.id,{asset:a,matrices:[]}])) ,positions=[],uvs=[],indices=[];
 const photo=(asset,x,y,z,yaw,w,h,roll=0)=>{if(blocksDoorApproach(plan,x,z,y-h/2,w,h))return;q.setFromEuler(new THREE.Euler(0,yaw,roll,'YXZ'));matrix.compose(new THREE.Vector3(x+Math.sin(yaw)*.115,y,z+Math.cos(yaw)*.115),q,new THREE.Vector3(w,h,1));photoBatches.get(asset.id).matrices.push(matrix.clone())};
 const quad=(a,b,c,d)=>{const k=positions.length/3;for(const p of [a,b,c,d])positions.push(p.x,p.y,p.z);uvs.push(0,0,1,0,1,1,0,1);indices.push(k,k+1,k+2,k,k+2,k+3)};
 const worldPoint=(center,yaw,xy)=>({x:center.x+Math.cos(yaw)*xy[0],y:center.y+xy[1],z:center.z-Math.sin(yaw)*xy[0]});
 for(const edge of rule.flat?[]:L.edges){const count=Math.max(2,Math.ceil(edge.track.length/rule.spacing)),frames=[];
  for(let i=0;i<=count;i++){const t=i/count,p=pointOnEdge(edge,t),a=pointOnEdge(edge,Math.max(0,t-.015)),b=pointOnEdge(edge,Math.min(1,t+.015)),yaw=Math.atan2(b.x-a.x,b.z-a.z),w=edgeWidth(edge,t)+.7,outline=section(rule,w,i),frame=outline.map(v=>worldPoint(p,yaw,v));frames.push(frame);
   for(let k=1;k<outline.length;k++){if(k===2&&['spine','well','maze'].includes(rule.section))continue;const a=outline[k-1],b=outline[k],mid=worldPoint(p,yaw,[(a[0]+b[0])/2,(a[1]+b[1])/2]);block('beam',.13,Math.hypot(b[0]-a[0],b[1]-a[1]),.21,mid.x,mid.y,mid.z,yaw,-Math.atan2(b[0]-a[0],b[1]-a[1]));if(k%2===1||['triangle','rooms','fold'].includes(rule.section)){const asset=assets[(i+k+edge.id)%assets.length],size=Math.min(1.05,w*.4);photo(asset,mid.x,mid.y,mid.z,yaw,size,Math.min(rule.height*.8,1.3,size*asset.height/asset.width))}}
   if(i<count){const next=pointOnEdge(edge,(i+1)/count),len=Math.hypot(next.x-p.x,next.z-p.z);block('plinth',w+.35,.28,len+.2,(p.x+next.x)/2,base-.14,(p.z+next.z)/2,Math.atan2(next.x-p.x,next.z-p.z))}
  }
  for(let i=1;i<frames.length;i++)for(let k=1;k<frames[i].length;k++){const lo=Math.min(frames[i][k].y,frames[i][k-1].y)-pointOnEdge(edge,i/count).y;
   if(['spine','well','maze'].includes(rule.section)&&k===2)continue;
   if(['spine','well'].includes(rule.section)&&i%3!==0)continue;
   if(['arcade','hall','colonnade'].includes(rule.section)&&k!==2)continue;
   if(rule.section==='arcade'&&i%3===0)continue;
   if(rule.section==='hall'&&edge.id%2===0)continue;
   if(rule.section==='atrium'&&lo>rule.height*.9)continue;
   if(rule.section==='oval'&&lo<rule.height*.5)continue;
   if(rule.section==='branch'&&(i+k)%3===0)continue;
   if(rule.section==='fold'&&k===frames[i].length-1)continue;
   if(rule.section==='table'&&lo<rule.height*.7&&i%2===0)continue;
   quad(frames[i-1][k-1],frames[i-1][k],frames[i][k],frames[i][k-1]);}
 }
 // Rooms are embedded in a single low foundation, with walls on unused sides.
 for(const n of rule.flat?[]:L.nodes){block('plinth',n.w+.7,.3,n.d+.7,n.x,base-.15,n.z);const exits=L.edges.filter(e=>e.a===n.id||e.b===n.id).map(e=>L.nodes[e.a===n.id?e.b:e.a]).map(b=>Math.atan2(b.x-n.x,b.z-n.z));
  for(const segment of landingWallSegments(L,n,plan.doors)){
   const x=(segment.a.x+segment.b.x)/2,z=(segment.a.z+segment.b.z)/2,length=segment.w;
   const side=Math.abs(z-(n.z+n.d/2))<.01?0:Math.abs(x-(n.x+n.w/2))<.01?1:Math.abs(z-(n.z-n.d/2))<.01?2:3;
   if(['spine','well'].includes(rule.section)&&side!==(n.id%4))continue;
   if(['arcade','hall','colonnade'].includes(rule.section)&&side%2===n.id%2)continue;
   const angle=Math.atan2(-(segment.b.z-segment.a.z),segment.b.x-segment.a.x),h=rule.section==='atrium'?rule.height:rule.height*.85,count=Math.max(1,Math.ceil(length/rule.spacing));
   for(let j=0;j<count;j++){const t=(j+.5)/count,asset=assets[(n.id+j)%assets.length];photo(asset,segment.a.x+(segment.b.x-segment.a.x)*t,n.y+h/2,segment.a.z+(segment.b.z-segment.a.z)*t,angle,Math.min(1.3,length/count),h*.85)}
   const wall=box(length,h,.16,x,n.y+h/2,z,maps.facade,'#e2d6bf');wall.rotation.y=angle;
  }
 }
 if(rule.flat){const r=L.floorRect;for(let side=0;side<4;side++){const horizontal=side%2===0,length=horizontal?r.x1-r.x0:r.z1-r.z0,count=Math.ceil(length/1.8);for(let i=0;i<count;i++){const t=(i+.5)/count,x=horizontal?r.x0+(r.x1-r.x0)*t:side===1?r.x1:r.x0,z=horizontal?(side===0?r.z0:r.z1):r.z0+(r.z1-r.z0)*t,asset=assets[(i+side)%assets.length];photo(asset,x,1.3,z,horizontal?0:Math.PI/2,1.1,2.4);block('beam',.1,2.6,.1,x,1.3,z)}}}
 const mats={beam:new THREE.MeshStandardMaterial({map:maps.wood,color:plan.state.story===6?'#829b9f':'#c9b58e',roughness:.8}),plinth:new THREE.MeshStandardMaterial({map:maps.brick,color:'#c6b79d',roughness:1})};
 for(const [key,transforms]of Object.entries(batches)){if(!transforms.length){mats[key].dispose();continue}const mesh=new THREE.InstancedMesh(makeGeo(new THREE.BoxGeometry(1,1,1)),makeMat(mats[key]),transforms.length);transforms.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();world.add(mesh)}
 if(positions.length){const geo=makeGeo(new THREE.BufferGeometry());geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();world.add(new THREE.Mesh(geo,makeMat(new THREE.MeshStandardMaterial({map:maps.facade,color:plan.state.story===2?'#92a77e':'#e5dac5',roughness:.95,side:THREE.DoubleSide}))))}
 for(const {asset,matrices}of photoBatches.values()){if(!matrices.length)continue;const material=makeMat(new THREE.MeshBasicMaterial({map:getTexture(asset),side:THREE.DoubleSide,transparent:false,alphaTest:.16,alphaToCoverage:true})),mesh=new THREE.InstancedMesh(makeGeo(new THREE.PlaneGeometry(1,1)),material,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();world.add(mesh);registerStructure(mesh,asset)}
 return{section:rule.section,repeated:Math.max(0,...[...photoBatches.values()].map(b=>b.matrices.length)),radius:Math.max(...L.nodes.map(n=>Math.hypot(n.x,n.z)))};
}
