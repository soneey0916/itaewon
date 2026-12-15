import {blocksDoorApproach} from './door-clearance.mjs?v=door-depth-run-2';
const boundsCache=new WeakMap();
export function railingBounds(image){
 if(boundsCache.has(image))return boundsCache.get(image);const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');g.drawImage(image,0,0,192,192);let bounds=[0,0,1,1];try{const data=g.getImageData(0,0,192,192)?.data;if(data){let l=192,r=-1,t=192,b=-1;for(let y=0;y<192;y++)for(let x=0;x<192;x++)if(data[(y*192+x)*4+3]>90){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}if(r>=l)bounds=[l/192,t/192,(r+1)/192,(b+1)/192];}}catch{}boundsCache.set(image,bounds);return bounds;
}
export function createRailing({THREE,asset,getTexture,world,makeGeo,makeMat,derived,plan}){
 const source=getTexture(asset),[left,top,right,bottom]=railingBounds(source.image),crop=document.createElement('canvas');crop.width=Math.max(1,Math.round(source.image.width*(right-left)));crop.height=Math.max(1,Math.round(source.image.height*(bottom-top)));crop.getContext('2d').drawImage(source.image,left*source.image.width,top*source.image.height,crop.width,crop.height,0,0,crop.width,crop.height);const map=new THREE.CanvasTexture(crop);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=THREE.RepeatWrapping;derived?.push(map);const l=0,t=0,r=1,b=1,material=makeMat(new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,alphaTest:.1})),metal=makeMat(new THREE.MeshBasicMaterial({color:'#9b9b8e'}));
 const beam=(a,b,parent,radius)=>{const A=new THREE.Vector3(a.x,a.y,a.z),B=new THREE.Vector3(b.x,b.y,b.z),length=A.distanceTo(B);if(length<.001)return;const mesh=new THREE.Mesh(makeGeo(new THREE.CylinderGeometry(radius,radius,length,5)),metal);mesh.position.copy(A).add(B).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());parent.add(mesh)};
 const draw=(a,b,parent=world,phase=0)=>{const len=Math.hypot(b.x-a.x,b.z-a.z);if(len<.01)return;const count=Math.ceil(len/1.9),height=1.02;
 for(let i=0;i<count;i++){const u=i/count,v=(i+1)/count,A={x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u-.025,z:a.z+(b.z-a.z)*u},B={x:a.x+(b.x-a.x)*v,y:a.y+(b.y-a.y)*v-.025,z:a.z+(b.z-a.z)*v};const geo=makeGeo(new THREE.BufferGeometry());geo.setAttribute('position',new THREE.Float32BufferAttribute([A.x,A.y,A.z,B.x,B.y,B.z,A.x,A.y+height,A.z,B.x,B.y+height,B.z],3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([(phase+len*u)/1.9,0,(phase+len*v)/1.9,0,(phase+len*u)/1.9,1,(phase+len*v)/1.9,1],2));geo.setIndex([0,1,2,2,1,3]);geo.computeVertexNormals();parent.add(new THREE.Mesh(geo,material));beam({...A,y:A.y+.03},{...B,y:B.y+.03},parent,.026);beam({...A,y:A.y+height},{...B,y:B.y+height},parent,.021);if(len>.5||phase===0)beam(A,{...A,y:A.y+height},parent,.022);if(i===count-1&&len>.5)beam(B,{...B,y:B.y+height},parent,.022);}
 };
 return(a,b,parent=world,phase=0)=>{
  if(parent!==world||!plan)return draw(a,b,parent,phase);
  const length=Math.hypot(b.x-a.x,b.z-a.z),steps=Math.max(1,Math.ceil(length/.035)),point=t=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});let start=null;
  for(let i=0;i<steps;i++){const p=point((i+.5)/steps),blocked=blocksDoorApproach(plan,p.x,p.z,p.y,.18,1.05);if(!blocked&&start===null)start=i/steps;if(start!==null&&(blocked||i===steps-1)){const finish=blocked?i/steps:1;draw(point(start),point(finish),parent,phase+length*start);start=null;}}
 };

}
