// Authored from the supplied A–F photographs. Coordinates are fractions of
// the original image, measured from its top-left; outer photographic framing stays still.
const row=(kinds)=>kinds.split(' ');
const TYPES={
 A:row('slide-pair swing-left double double passage swing-right double double double passage'),
 B:row('swing-left swing-left double swing-right passage double swing-left double curtain passage'),
 C:row('swing-right double passage slide-left slide-pair double swing-right double passage double swing-left swing-right double'),
 D:row('double double double swing-left shutter swing-right double slide-pair double double'),
 E:row('swing-right swing-right double passage swing-right swing-left double swing-left swing-right lift'),
 F:row('double double swing-left double double double shutter swing-left double swing-left double double')
};
// B-09 is an open stair entrance; B-10 is the fabric entrance.
TYPES.B[8]='passage';TYPES.B[9]='curtain';
const RECTS={
 'A-01':[.08,.08,.92,.95],'A-02':[.12,.22,.88,.98],'A-03':[.05,.07,.95,.97],
 'A-04':[.08,.12,.92,.92],'A-06':[.25,.16,.75,.97],'A-07':[.13,.16,.87,.96],
 'A-08':[.29,.6,.71,.98],'A-09':[.14,.12,.86,.95],
 'B-03':[.14,.23,.86,.92],'B-04':[.23,.35,.77,.94],'B-06':[.1,.1,.9,.96],
 'B-08':[.07,.1,.93,.97],'B-10':[.3,.24,.87,.97],
 'C-04':[.02,.13,.98,.93],'C-05':[.1,.23,.9,.97],
 'D-01':[.08,.22,.92,.96],'D-02':[.07,.24,.93,.97],'D-03':[.04,.03,.96,.98],
 'D-05':[.03,.08,.97,.98],'D-07':[.19,.24,.81,.96],'D-08':[.05,.08,.95,.96],
 'D-09':[.16,.27,.84,.96],
 'E-02':[.36,.05,.91,.96],'E-03':[.13,.36,.87,.98],'E-05':[.14,.12,.58,.95],
 'E-06':[.3,.28,.78,.72],'E-08':[.2,.23,.81,.97],'E-09':[.22,.16,.78,.96],
 'F-01':[0,0,1,1],'F-03':[.16,.25,.85,.97],'F-04':[.13,.18,.87,.94],'F-06':[.22,.19,.78,.98],
 'F-07':[.16,.33,.84,.81],'F-10':[.19,.13,.81,.74]
};
export function motionSpec(asset){
 const id=asset.name?.match(/^([A-F])-(\d{2})$/);
 let kind=id?TYPES[id[1]][Number(id[2])-1]:null;
 if(!kind){const name=asset.name||'';kind=/shutter/.test(name)?'shutter':/sliding/.test(name)?'slide-left':/double|folding|gate/.test(name)?'double':/portal|entry-frame/.test(name)?'passage':'swing-left';}
 return{kind,rect:RECTS[asset.name]||[.07,.05,.93,.97]};
}
export function doorMotionPose(kind,p){
 const t=Math.max(0,Math.min(1,p));
 if(kind==='double')return[{angle:-t*Math.PI*.53},{angle:t*Math.PI*.53}];
 if(kind==='swing-right')return[{angle:t*Math.PI*.53}];
 if(kind==='swing-left')return[{angle:-t*Math.PI*.53}];
 if(kind==='curtain')return[{visible:1-.92*t,direction:-1},{visible:1-.92*t,direction:1}];
 if(kind==='slide-pair')return[{visible:1-t,direction:-1},{visible:1-t,direction:1}];
 if(kind==='slide-left')return[{visible:1-t,direction:-1}];
 if(kind==='shutter'||kind==='lift')return[{visible:1-t,direction:0}];
 return[];
}
export function buildPhotographicDoor({THREE,asset,map,group,makeGeo,makeMat}){
 const {kind,rect}=motionSpec(asset),W=1.82,H=2.65,meshes=[],moving=[],baseUV=new WeakMap();
 const mat=makeMat(new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,alphaTest:.1,alphaToCoverage:true}));
 const crop=(mesh,r)=>{const uv=mesh.geometry.attributes.uv;for(let i=0;i<uv.count;i++){const base=baseUV.get(mesh),u=base[i*2],v=base[i*2+1];uv.setXY(i,r[0]+u*(r[2]-r[0]),1-r[3]+v*(r[3]-r[1]));}uv.needsUpdate=true;};
 const piece=(r,parent=group)=>{if(r[2]-r[0]<.0001||r[3]-r[1]<.0001)return null;const m=new THREE.Mesh(makeGeo(new THREE.PlaneGeometry(W*(r[2]-r[0]),H*(r[3]-r[1]),kind==='curtain'?16:1,1)),mat);m.position.set(W*((r[0]+r[2])/2-.5),.02+H*(1-(r[1]+r[3])/2),.06);baseUV.set(m,new Float32Array(m.geometry.attributes.uv.array));crop(m,r);parent.add(m);meshes.push(m);return m;};
 if(kind==='passage'){piece([0,0,1,1]);return{kind,meshes,leaf:meshes[0],setOpen(){},opening:rect};}
 const [l,t,r,b]=rect;
 for(const strip of [[0,0,1,t],[0,b,1,1],[0,t,l,b],[r,t,1,b]])piece(strip);
 const split=['double','slide-pair','curtain'].includes(kind),regions=split?[[l,t,(l+r)/2,b],[(l+r)/2,t,r,b]]:[rect];
 for(const [i,region]of regions.entries()){
  if(kind==='double'||kind.startsWith('swing')){
   const pivot=new THREE.Group(),hinge=(kind==='swing-right'||kind==='double'&&i===1)?region[2]:region[0];pivot.position.x=W*(hinge-.5);group.add(pivot);const mesh=piece(region,pivot);mesh.position.x-=pivot.position.x;moving.push({mesh,pivot,region});
  }else{const mesh=piece(region);moving.push({mesh,region});}
 }
 return{kind,meshes,leaf:moving[0].mesh,opening:rect,setOpen(p){
  const poses=doorMotionPose(kind,p);
  moving.forEach(({mesh,pivot,region},i)=>{
   const pose=poses[i];if(pivot){pivot.rotation.y=pose.angle;return;}
   const v=pose.visible;mesh.visible=v>.001;const [a,y,c,z]=region;
   if(kind==='shutter'||kind==='lift'){
    mesh.scale.y=Math.max(.001,v);mesh.position.y=.02+H*(1-y)-H*(z-y)*v/2;crop(mesh,[a,y+(z-y)*(1-v),c,z]);
   }else{
    mesh.scale.x=Math.max(.001,v);const left=pose.direction<0?a:c-(c-a)*v,right=pose.direction<0?a+(c-a)*v:c;mesh.position.x=W*((left+right)/2-.5);
    if(kind==='curtain'){crop(mesh,region);const pos=mesh.geometry.attributes.position;for(let j=0;j<pos.count;j++)pos.setZ(j,Math.sin((j%17)*Math.PI)*p*.055+Math.sin((j%17)*Math.PI/2)*p*.04);pos.needsUpdate=true;}else crop(mesh,pose.direction<0?[c-(c-a)*v,y,c,z]:[a,y,a+(c-a)*v,z]);
   }
  });
 }};
}
