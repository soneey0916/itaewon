export function portraitFraming(THREE,bounds,target,yaw,elevation,aspect,{scale,extent,radius,orthographic,keepWhole=true}){
 const back=new THREE.Vector3(Math.sin(yaw)*Math.cos(elevation),Math.sin(elevation),Math.cos(yaw)*Math.cos(elevation)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),up=new THREE.Vector3().crossVectors(back,right),tan=Math.tan(42*Math.PI/360);let half=0,distance=0;
 for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){const p=new THREE.Vector3(x,y,z).sub(target),px=Math.abs(p.dot(right)),py=Math.abs(p.dot(up)),depth=p.dot(back);half=Math.max(half,px/aspect,py);distance=Math.max(distance,depth+Math.max(px/(tan*aspect),py/tan)*1.045+.1);}
 const safeScale=keepWhole?Math.max(scale,orthographic?half*1.045/(extent*.6):distance/radius):scale;return{back,scale:safeScale,half:extent*safeScale*.6,distance:radius*safeScale};
}
