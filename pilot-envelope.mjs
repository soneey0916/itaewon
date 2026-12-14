import {pointOnEdge,edgeWidth} from './stair-path.mjs?v=desktop-space-1';
// Continuous photographic surfaces carry the structure; cutouts retain their contours on top.
export function buildPilotEnvelope({THREE,plan,world,maps,box,panel,makeGeo,makeMat,getTexture}){
 const s=plan.pilot,L=plan.layout,A=plan.curated;
 const photograph=(asset,x,y,z,w,h,yaw=0,tilt=0)=>{const m=panel(asset,x,y,z,w,h,yaw,world,false);m.rotation.x=tilt;return m};
 const face=(vertices,map,color='#ffffff')=>{const g=makeGeo(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(vertices.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const m=new THREE.Mesh(g,makeMat(new THREE.MeshStandardMaterial({map,color,side:THREE.DoubleSide,roughness:.9})));world.add(m);return m};
 const wall=(x,y,z,w,h,yaw,map,color)=>{const dx=Math.cos(yaw)*w/2,dz=-Math.sin(yaw)*w/2;return face([[x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz]],map,color)};
 const roof=(x,y,z,w,d,map,color='#ffffff')=>face([[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]],map,color);
 const signMap=getTexture(s===0?A[1]:s===1?A[1]:A[4]);
 if(s===0){
  // A common lower court anchors the stair shaft and its photographic fins.
  box(16,.8,34,0,-.8,-6,maps.brick,'#a99888');
  for(const side of [-1,1]){for(const z of [6,0,-7,-14,-20]){wall(side*7.5,-.4,z,4.7,14,Math.PI/2,maps.facade,'#9d8a89');photograph(A[4],side*7.46,0,z,4.5,13.2,Math.PI/2);}}
  for(const e of L.edges){
   const count=Math.ceil(e.track.length/1.15),stations=[];
   for(let i=0;i<=count;i++){const t=i/count,p=pointOnEdge(e,t),before=pointOnEdge(e,Math.max(0,t-.01)),after=pointOnEdge(e,Math.min(1,t+.01)),yaw=Math.atan2(after.x-before.x,after.z-before.z),w=edgeWidth(e,t)/2+.16;stations.push({p,yaw,w});}
   for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i];
    for(const side of [-1,1]){
     const aa=[a.p.x+Math.cos(a.yaw)*a.w*side,a.p.y,a.p.z-Math.sin(a.yaw)*a.w*side];
     const bb=[b.p.x+Math.cos(b.yaw)*b.w*side,b.p.y,b.p.z-Math.sin(b.yaw)*b.w*side];
     // Low continuous parapet on the shaft side, full collage wall on the outer side.
     const h=side===(e.id%2?1:-1)?3.4:1.05;
     face([aa,bb,[bb[0],bb[1]+h,bb[2]],[aa[0],aa[1]+h,aa[2]]],maps.facade,'#cdbdac');
     const center={x:(aa[0]+bb[0])/2,y:(aa[1]+bb[1])/2,z:(aa[2]+bb[2])/2};
     photograph(A[(i+e.id)%A.length],center.x,center.y+.12,center.z,1.25,h-.15,(a.yaw+b.yaw)/2+Math.PI/2);
    }
    if(i%2===0){const x=(a.p.x+b.p.x)/2,z=(a.p.z+b.p.z)/2,y=(a.p.y+b.p.y)/2+3.45;roof(x,y,z,a.w*2+.15,1.2,signMap,'#e4cabe');}
   }
  }
  // Landings meet the same walls and overhead sign lintels, leaving the walking exits clear.
  for(const n of L.nodes){photograph(A[1],n.x,n.y+3.5,n.z,n.w+.4,1.0);for(const side of [-1,1])box(.16,3.55,.16,n.x+side*(n.w/2+.06),n.y+1.775,n.z,maps.wood,'#ad9689');}
  // Connected rear terraces continue the shaft into a distant neighbourhood.
  for(let k=0;k<3;k++){
   const x=k%2?-15:15,y=2+k*3,z=-9-k*10;
   box(9,.45,8,x,y-.225,z,maps.wood,'#bdad94');
   wall(x,y,z-4,9,7,0,maps.facade,'#8d8796');wall(x-4.5,y,z,8,7,Math.PI/2,maps.facade,'#97899b');
   for(let j=0;j<3;j++)photograph(A[(j+k)%A.length],x-3+j*3,y+.2,z-3.95,3,6.5);
   roof(x,y+7,z,9,8,signMap,'#a6a1bf');
   box(Math.abs(x)-4,.2,2,x/2,y-.15,z,maps.wood,'#a2988c');
  }
 }else if(s===1){
  // A broad photographic salon: a continuous wall and a low coffered canopy.
  wall(-8,0,2.5,19,5.8,Math.PI/2,maps.facade,'#b7bec7');
  for(let j=0;j<7;j++)photograph(A[1],-7.96,.05,10.5-j*2.7,2.72,5.6,Math.PI/2);
  wall(0,0,-7,16,5.8,0,maps.facade,'#9daab8');
  for(let j=0;j<4;j++)photograph(A[1],-6+j*3.8,.1,-6.96,3.8,5.5);
  // Three apertures stay open to adjacent chambers on the right.
  for(const z of [-6,-.5,5,10.5])wall(8,0,z,1.9,5.8,Math.PI/2,maps.facade,'#b3bdc9');
  for(let z=-5;z<12;z+=3.3){roof(0,6.1,z,16,2.5,maps.facade,'#a7b2bf');roof(0,6.06,z,10,1.8,signMap,'#bdc9d9');}
  // The hanging sphere is attached to the canopy rather than isolated in the sky.
  box(.035,1.3,.035,-1.6,5.85,-.5,maps.wood,'#b8c4cf');
  for(let k=0;k<3;k++){
   const x=15+k*7,z=-3+k*6,y=0;
   box(9,.4,8,x,-.2,z,maps.tile,'#8a9caf');wall(x,0,z-4,9,5.5,0,maps.facade,'#97a8b8');
   wall(x+4.5,0,z,8,5.5,Math.PI/2,signMap,'#9da8b5');roof(x,5.5,z,9,8,maps.facade,'#acb5c1');
   photograph(plan.doors[0].asset,x,0,z-3.96,2.4,4);photograph(A[1],x-3,0,z-3.94,3,5.2);
   box(8,.2,2,10.5,0,z,maps.tile,'#8a9caf');
  }
 }else{
  // Long planter photographs are load-bearing garden walls, joined to enlarged pots.
  for(const side of [-1,1]){
   wall(side*9.4,0,0,21,4.1,Math.PI/2,maps.tile,'#b9a17c');
   for(let j=0;j<7;j++)photograph(A[4],side*9.35,.05,9-j*3,3.08,4,Math.PI/2);
  }
  // Low lintels and pitched leaf sheets alternate with open sky along the garden path.
  for(const [x,z,y,w]of [[-1,2,5.7,13],[1,-4,5.1,13],[0,-9.7,5.7,18]]){
   photograph(A[4],x,y,z,w,2.0,0);
   for(const side of [-1,1]){
    const m=photograph(A[4],x+side*w*.26,y+1.3,z-1.1,w*.55,4.8,0);
    m.rotation.x=side>0?-1.05:-2.1;
   }
  }
  // Open garden windows frame the distant courts instead of a solid backdrop.
  wall(0,4.1,-10.8,20,.65,0,maps.tile,'#c1ae8a');
  for(const x of [-9,-3,3,9]){wall(x,0,-10.8,1.65,4.1,0,maps.tile,'#c1ae8a');photograph(A[4],x,0,-10.76,1.7,4.1);}
  photograph(A[4],0,4.15,-10.74,20,1.25);
  // Three garden courts beyond the boundary form a terraced photographic backdrop.
  for(let k=0;k<3;k++){
   const x=-10+k*10,z=-19-k*5,y=1+k*1.2;
   box(12,.5,11,x,y-.25,z,maps.tile,'#bca17e');wall(x,y,z-5.5,12,4.8,0,maps.tile,'#b7a081');
   for(let j=0;j<4;j++)photograph(A[4],x-4.5+j*3,y,z-5.45,3.05,4.7);
   photograph(A[3],x-3,y,z,5.4,8);photograph(A[2],x+3,y,z-2,4,4.7);
   roof(x,y+5.8,z,12,3,getTexture(A[4]),'#b0b799');
   box(2,.2,10,x,y-.1,z+8,maps.tile,'#bca17e');
  }
 }
}
