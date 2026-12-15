import {motionSpec} from './door-motion.mjs?v=door-depth-run-2';
export const DEPTH_PALETTES=[['#10131e','#2d2338','#82765b'],['#0c1420','#182b39','#697c8b'],['#0c1813','#213a2b','#829274'],['#18140f','#3b3020','#a38c64'],['#101719','#29373a','#8a9694'],['#171318','#302936','#9b8b88']];

// The aperture is intersected with the photograph's filled outer silhouette.
// Filling holes in each alpha scanline preserves gates/window openings while
// removing everything beyond a curved arch or irregular outer frame.
export function silhouetteSpans(alpha,width,height){
 const spans=[];for(let y=0;y<height;y++){let l=width,r=-1;for(let x=0;x<width;x++)if(alpha[(y*width+x)*4+3]>100){l=Math.min(l,x);r=x;}spans.push(r>=l?[l+1,Math.max(l+1,r-1)]:null);}return spans;
}
export function buildDoorDepth({THREE,door,map,previews,group,makeGeo,makeMat,derived}){
 const W=256,H=384,source=document.createElement('canvas');source.width=W;source.height=H;
 const sg=source.getContext('2d');sg.drawImage(map.image,0,0,W,H);
 const spans=silhouetteSpans(sg.getImageData(0,0,W,H).data,W,H),mask=document.createElement('canvas');mask.width=W;mask.height=H;
 const mg=mask.getContext('2d');mg.fillStyle='#fff';const [l,t,r,b]=motionSpec(door.asset).rect;
 for(let y=Math.ceil(t*H)+1;y<Math.floor(b*H)-1;y++){const span=spans[y];if(!span)continue;const left=Math.max(span[0],Math.ceil(l*W)+1),right=Math.min(span[1],Math.floor(r*W)-1);if(right>left)mg.fillRect(left,y,right-left,1);}
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),palette=DEPTH_PALETTES[door.story%6],phase=door.room%5;
 const gradient=g.createLinearGradient(0,t*H,W*(phase/8),H);gradient.addColorStop(0,palette[0]);gradient.addColorStop(.65,palette[1]);gradient.addColorStop(1,palette[0]);g.fillStyle=gradient;g.fillRect(0,0,W,H);
 // Receding floor, a far doorway, and actual destination photographs.
 g.fillStyle=palette[1];g.beginPath();g.moveTo(W*.43,H*.59);g.lineTo(W*.6,H*.59);g.lineTo(W*.98,H);g.lineTo(W*.03,H);g.closePath();g.fill();
 const glow=g.createRadialGradient(W*(.35+phase*.065),H*.72,3,W*.5,H*.65,H*.6);glow.addColorStop(0,palette[2]+'45');glow.addColorStop(1,palette[0]+'00');g.fillStyle=glow;g.fillRect(0,0,W,H);
 g.save();g.filter='grayscale(.65) brightness(.45)';
 for(const [i,texture]of previews.entries()){g.globalAlpha=[.32,.2,.3][i]||.2;const rects=[[.33,.58,.62,.38],[-.06,.16,.48,.65],[.62,.3,.38,.6]],p=rects[i%3];g.drawImage(texture.image,W*p[0],H*p[1],W*p[2],H*p[3]);}
 g.globalAlpha=.23;g.drawImage(map.image,W*(.41+phase*.01),H*.31,W*.19,H*.29);g.restore();
 const spill=g.createLinearGradient(0,H*.86,0,H);spill.addColorStop(0,palette[2]+'00');spill.addColorStop(1,palette[2]+'50');g.fillStyle=spill;g.fillRect(0,H*.86,W,H*.14);
 g.globalCompositeOperation='destination-in';g.drawImage(mask,0,0);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;derived.push(tex);
 const material=makeMat(new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.02,side:THREE.DoubleSide,toneMapped:false,depthWrite:true}));
 const mesh=new THREE.Mesh(makeGeo(new THREE.PlaneGeometry(1.82,2.65)),material);mesh.position.set(0,1.345,-.05);group.add(mesh);
 const light=new THREE.PointLight(palette[2],.18,1.6,2);light.position.set(0,.16,.24);group.add(light);
 return mesh;
}
