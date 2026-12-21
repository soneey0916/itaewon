import {createRailing} from './photo-railing.mjs?v=connected-rails-local-1';
// The photographic fabric is a connected enclosure, not a collection of room props.
export function buildCourtyardFabric({THREE,plan,world,box,panel,makeGeo,makeMat,derived,getTexture},brickMap,wallSkins){
 const assets=plan.backgroundAssets,find=n=>assets.find(a=>a.name===n);
 const joinedRail=createRailing({THREE,asset:find('008-rooftop-metal-railing'),getTexture,world,makeGeo,makeMat,derived});
 const masonry=find('020-brick-backwall-module'),ivy=find('034-ivy-brick-wall-module'),rail=find('008-rooftop-metal-railing');
 const windows=['47-ivy-window-facade','015-left-window-module','019-sliding-window','045-graffiti-shutter-window','018-colorful-shop-window'].map(find);
 const awnings=['46-striped-store-awning','027-green-shop-awning','006-red-scalloped-awning'].map(find);
 const brickGeometry=(w,h,d,x,y,z,color='#a9977f',parent=world)=>box(w,h,d,x,y,z,brickMap,color,parent);
 const photo=(a,x,y,z,w,h,yaw=0,parent=world,tint='#e3dccc')=>{const mesh=panel(a,x,y,z,w,h,yaw,parent,false);mesh.material.color.set(tint);return mesh};
 const quad=(v,a,color='#ddd4c3',texture=null)=>{const g=makeGeo(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(v.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const material=makeMat(new THREE.MeshBasicMaterial({map:texture||getTexture(a),color,side:THREE.DoubleSide,alphaTest:.04}));const m=new THREE.Mesh(g,material);world.add(m);return m};
 const zones=[['board','board','brick','brick','plaster','plaster','weathered'],['brick','board','board','board','plaster','brick','brick'],['plaster','plaster','brick','weathered','weathered','brick','board'],['brick','weathered','weathered','brick','plaster','plaster','brick'],['board','board','brick','plaster','plaster','brick','weathered']];
 const surface=(x,y,z,w,h,yaw,phase,envelope=false)=>{
  const root=new THREE.Group();root.position.set(x,y,z);root.rotation.y=yaw;root.userData.portraitEnvelope=envelope;world.add(root);
  brickGeometry(w,h,.5,0,h/2,-.34,'#8f8175',root);
  // Whole photographs preserve door/window relations and irregular ivy contours.
  const bays=Math.ceil(w/4.7),tiers=Math.ceil(h/4.1);
  for(let level=0;level<tiers;level++)for(let bay=0;bay<bays;bay++){
   const xx=-w/2+(bay+.5)*w/bays,yy=level*4.1,bw=w/bays;
   const a=(bay+level+phase)%3===0?ivy:masonry,hh=Math.min(h-yy+.03,4.3),skin=level<2&&phase%2===0?'weathered':zones[phase%zones.length][bay%7];
   if(skin==='brick')photo(a,xx,yy,.04+(bay%2)*.07,bw+.1,hh,0,root,level>4?'#a5aaa4':'#d9d1c0');
   else{const sh=Math.min(h-yy,4.1);box(bw,sh,.09,xx,yy+sh/2,.075,wallSkins[skin],skin==='plaster'?'#e0ddd1':'#d5d8d4',root);}
   if((bay+level)%3!==0){const win=windows[(bay+level+phase)%windows.length],ww=bw*.85,wh=Math.min(2.1,ww*win.height/win.width);
    photo(win,xx,yy+1.45,.2,ww,wh,0,root,'#d8d9cf');
   }
   if(level<4&&(bay+phase)%2===0){
    const awning=awnings[(level+bay)%awnings.length];photo(awning,xx,yy+3.05,.52,bw+.25,.7,0,root,'#c3c4b0');
    brickGeometry(bw+.15,.16,.75,xx,yy+3.02,.08,'#9a8c79',root);
   }
  }
  for(const yy of [-.06,4.05,8.15,12.25,16.35,20.45])if(yy<h){brickGeometry(w+.14,.23,1.15,0,yy,-.1,'#8e8475',root);joinedRail({x:-w/2,y:yy+.115,z:.48},{x:w/2,y:yy+.115,z:.48},root);}
  return root;
 };
 // A continuous photographic canyon surrounds the actual walking loop.
 surface(1,-11,-17.5,33,34,0,0,true);
 surface(-12.8,-11,-1,33,34,Math.PI/2,1,true);
 surface(17,-11,-1,33,34,-Math.PI/2,2,true);
 surface(1,-11,14.5,33,34,Math.PI,3,true);
 // Bottom court and thick returns anchor every lower alley to a common architecture.
 brickGeometry(30,.65,30,1,-11.5,-1,'#635f57').userData.portraitBase=true;
 brickGeometry(8,3.8,11,-1,-9,0,'#7c7467');
 brickGeometry(4.2,11,23,-10.5,-5.7,-1,'#807669');
 brickGeometry(6,7,11,11.7,-8,-10.3,'#7b7366');
 surface(-8,-7,-9.7,10,9,0,2);
 surface(6,-7,-10.2,10,11.7,0,3);
 // A deep lower passage, framed by repeated photographed openings rather than empty sky.
 for(let i=0;i<4;i++){
  const z=-4-i*3.4,y=-10.9;brickGeometry(.35,5,1,-2.7,y+2.5,z);brickGeometry(.35,5,1,3.3,y+2.5,z);brickGeometry(6.4,.3,1,.3,y+5,z);
  photo(find('014-aged-wood-double-door'),.3,y,-16.8,2.6,4.8,0,world,'#879e9c');
 }
 // A full photographed shop facade rises from the back bridge, tilts across the void,
 // and becomes the underside of the inverted neighbourhood.
 quad([[0,3.4,-8.7],[7,4.7,-8.7],[5.5,14,-6],[-1.5,14.8,-6]],masonry,'#d1d4d1',wallSkins.board);
 quad([[-1.5,14.8,-6],[5.5,14,-6],[5.5,20,-10],[-5.5,20,-10]],ivy,'#b7c0ad');
 // Folded wall-to-ceiling ribbon. The same facade crosses normal, sloped and inverted planes.
 quad([[-4.5,13.2,-6.5],[2.5,13.2,-6.5],[5.5,20,-10],[-5.5,20,-10]],masonry,'#e0ddd0',wallSkins.plaster);
 quad([[-5.5,20,-10],[5.5,20,-10],[9,22,-17.3],[-9,22,-17.3]],ivy,'#a6b4a5');
 // Tie the sideways alley back into the eastern facade as one folded architectural wall.
 quad([[14.2,2.6,-7.5],[14.2,8.6,-7.5],[16.7,12,-12],[16.7,-3,-12]],masonry,'#c7ccca',wallSkins.weathered);
 quad([[14.2,8.6,5.5],[14.2,2.6,5.5],[16.7,-3,10],[16.7,12,10]],ivy,'#a9b7a6');
 // Diagonal photographic spine reaches the upper walls without roofing over the whole void.
 for(let i=0;i<5;i++){
  const x=-10+i*5.4,y=18+i*.65,z=-7-i*1.3;
  const beam=brickGeometry(6,.38,2.5,x,y,z,'#a59b85');beam.rotation.z=.12;
  const skin=photo(awnings[i%3],x,y-.12,z+1.29,6.15,1.25,0,world,'#b8bcac');skin.rotation.z=.12;
 }
 // A final distant plane is still photographed architecture, softened by the scene's depth fog.
 surface(1,-8,-32,42,36,0,4,true);
}
