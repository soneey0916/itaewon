'use strict';

const wall = (() => {
  const get = id => document.getElementById(id);
  const canvas = get('wallCanvas');
  const ctx = canvas.getContext('2d');
  const surface = get('wallSurface');
  const effects = {rain:'Rain · 비',tear:'Tear · 찢김',wind:'Wind · 바람',fade:'Fade · 바램',dirt:'Dirt · 오염',overlap:'Overlap · 겹침'};
  const dimensions = {scale:['크기',5,400,'%'], angle:['회전',-180,180,'°'], x:['가로',0,100,'%'], y:['세로',0,100,'%']};
  const freshEffects = () => Object.fromEntries(Object.keys(effects).map(key => [key,0]));
  const textureImages = {};
  const snapshots = {};
  const controls = {};
  let state = {surface:'concrete', placements:[], selected:null};
  let drag = null;
  const selected = () => state.placements.find(p => p.id === state.selected);
  const changed = () => document.dispatchEvent(new Event('wall-changed'));

  for (const [key, item] of Object.entries(wallTextures)) {
    surface.add(new Option(item.label,key));
    const image = new Image();
    image.onload = draw;
    image.src = item.image;
    textureImages[key] = image;
  }
  const positionValue = (p,key) => Math.round(key === 'x' ? p.x * 100 / canvas.width : p.y * 100 / canvas.height);
  function slider(key,label,min,max,unit,group) {
    const row = document.createElement('label');
    row.className = 'slider';
    row.textContent = label + ' ';
    const input = document.createElement('input');
    Object.assign(input,{type:'range',min,max,step:1});
    const output = document.createElement('output');
    row.append(input,output);
    get(group).append(row);
    controls[key] = {input,output,unit};
    input.addEventListener('input',() => {
      const p = selected();
      if (!p) return;
      const value = Number(input.value);
      if (key in effects) p.effects[key] = value;
      else if (key === 'x' || key === 'y') p[key] = value / 100 * (key === 'x' ? canvas.width : canvas.height);
      else p[key] = value;
      output.value = value + unit;
      draw();
      changed();
    });
  }
  for (const [key, [label,min,max,unit]] of Object.entries(dimensions)) slider(key,label,min,max,unit,'wallDimensions');
  for (const [key,label] of Object.entries(effects)) slider(key,label,0,100,'%','wallEffects');

  const rand = (seed,n) => {
    const value = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
    return value - Math.floor(value);
  };
  const raster = image => image && (image.naturalWidth || image.width) && (image.complete ?? true);
  function placementRect(p) {
    const entry = snapshots[p.snapshot];
    if (!entry) return {w:0,h:0};
    const scale = p.scale / 100 * (p.baseScale || Math.min(900 / entry.width,530 / entry.height));
    return {w:entry.width * scale,h:entry.height * scale};
  }

  function paperPath(w,h,tear,seed) {
    ctx.beginPath();
    ctx.moveTo(-w/2,-h/2);
    ctx.lineTo(w/2 - w*.22*tear,-h/2);
    ctx.lineTo(w/2 - w*.13*tear,-h/2 + h*.07*tear);
    ctx.lineTo(w/2 - w*.08*tear,-h/2 + h*.025*tear);
    ctx.lineTo(w/2,-h/2 + h*.18*tear);
    ctx.lineTo(w/2,h/2);
    for (let i=1;i<=21;i++) {
      const edge = i < 5 || i > 16 ? .24 : 1;
      const bite = (rand(seed,i+15) + .35) * edge * tear * h * .23;
      ctx.lineTo(w/2 - i*w/21,h/2 - bite);
    }
    ctx.closePath();
  }

  function drawPlacement(p,showSelection) {
    const entry = snapshots[p.snapshot];
    if (!entry || !raster(entry.image)) return;
    const {w,h} = placementRect(p);
    let artwork=entry.image;
    if(p.ink){
      if(entry.tintColor!==p.ink){
        const image=document.createElement('canvas');image.width=entry.width;image.height=entry.height;
        const c=image.getContext('2d');c.drawImage(entry.image,0,0);c.globalCompositeOperation='source-in';c.fillStyle=p.ink;c.fillRect(0,0,image.width,image.height);
        entry.tinted=image;entry.tintColor=p.ink;
      }
      artwork=entry.tinted;
    }
    const [rain,tear,wind,fade,dirt,overlap] = Object.keys(effects).map(key => p.effects[key]/100);
    const paper = p.finish === 'paper';
    ctx.save();
    ctx.translate(p.x,p.y);
    ctx.rotate(p.angle*Math.PI/180);
    if (p.finish === 'sticker') {
      // Cache a padded alpha silhouette, so the die-cut edge follows the glyph.
      if (!entry.stickerBacking) {
        const edge=Math.max(4,Math.min(10,Math.min(entry.width,entry.height)*.04));
        const pad=Math.ceil(edge+2);
        const silhouette=document.createElement('canvas');
        silhouette.width=entry.width;silhouette.height=entry.height;
        const sc=silhouette.getContext('2d');sc.drawImage(entry.image,0,0);
        sc.globalCompositeOperation='source-in';sc.fillStyle='#ffffff';sc.fillRect(0,0,entry.width,entry.height);
        const backing=document.createElement('canvas');
        backing.width=entry.width+pad*2;backing.height=entry.height+pad*2;
        const bc=backing.getContext('2d');
        bc.drawImage(silhouette,pad,pad);
        for(let i=0;i<48;i++){
          const angle=i*Math.PI*2/48;
          bc.drawImage(silhouette,pad+Math.cos(angle)*edge,pad+Math.sin(angle)*edge);
        }
        entry.stickerBacking={image:backing,pad};
      }
      const backing=entry.stickerBacking;
      const sx=w/entry.width,sy=h/entry.height;
      ctx.save();
      ctx.globalAlpha=1-fade*.35;
      ctx.shadowColor='rgba(20,16,12,.32)';
      ctx.shadowBlur=Math.max(3,Math.min(w,h)*.035);
      ctx.shadowOffsetX=Math.max(1.5,Math.min(w,h)*.012);
      ctx.shadowOffsetY=Math.max(3,Math.min(w,h)*.025);
      ctx.drawImage(backing.image,-w/2-backing.pad*sx,-h/2-backing.pad*sy,w+backing.pad*sx*2,h+backing.pad*sy*2);
      ctx.restore();
    }
    if (paper) {
      ctx.save();
      ctx.shadowColor = 'rgba(23,17,13,.50)';
      ctx.shadowBlur = 4 + wind * 27;
      ctx.shadowOffsetX = 2 + wind * 12;
      ctx.shadowOffsetY = 4 + wind * 14;
      paperPath(w,h,tear,p.seed);
      ctx.fillStyle = entry.paper;
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    paperPath(w,h,tear,p.seed);
    ctx.clip();
    if (rain) {
      ctx.save();
      ctx.globalAlpha = rain*.37;
      ctx.filter = 'blur(' + (rain*6 + 1) + 'px)';
      ctx.drawImage(artwork,-w/2,-h/2 + 2 + rain*13,w,h);
      ctx.restore();
    }
    ctx.globalAlpha = 1-fade*.56;
    ctx.filter = 'saturate(' + (1-fade*.87) + ') contrast(' + (1-fade*.35) + ')';
    ctx.globalCompositeOperation = p.finish === 'ink' ? 'multiply' : 'source-over';
    ctx.drawImage(artwork,-w/2,-h/2,w,h);
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    if (rain) {
      for (let n=0;n<23;n++) {
        const x=(rand(p.seed,n+101)-.5)*w, y=(rand(p.seed,n+202)-.5)*h;
        const streak=ctx.createLinearGradient(x,y,x,y+h*.47);
        streak.addColorStop(0,'rgba(54,66,67,0)');
        streak.addColorStop(.19,'rgba(54,66,67,'+(rain*.10)+')');
        streak.addColorStop(1,'rgba(54,66,67,0)');
        ctx.fillStyle=streak;
        ctx.fillRect(x,y,1+rain*rand(p.seed,n+602)*7,h*(.17+rain*.52));
      }
    }
    if (fade && paper) {
      ctx.fillStyle='rgba(222,190,129,'+(fade*.26)+')';
      ctx.fillRect(-w/2,-h/2,w,h);
    }
    if (dirt) {
      for(let n=0;n<44;n++) {
        const x=(rand(p.seed,n+291)-.5)*w, y=(rand(p.seed,n+381)-.5)*h;
        const radius=1+rand(p.seed,n+481)**4 * Math.min(w,h)*.22;
        const stain=ctx.createRadialGradient(x,y,0,x,y,radius);
        stain.addColorStop(0,'rgba(82,56,33,'+(dirt*.44)+')');
        stain.addColorStop(1,'rgba(82,56,33,0)');
        ctx.fillStyle=stain;
        ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
      }
      ctx.save();
      ctx.translate(-w*.29,-h*.43);
      ctx.rotate(-.23);
      ctx.fillStyle='rgba(173,140,65,'+(dirt*.33)+')';
      ctx.fillRect(0,0,w*.30,Math.max(4,h*.08));
      ctx.restore();
    }
    ctx.restore();

    if (wind && paper) {
      const curlW = w * wind * .31, curlH = h * wind * .29;
      const edge = ctx.createLinearGradient(w/2 - curlW,-h/2,w/2,-h/2 + curlH);
      edge.addColorStop(0,'#a69c83');
      edge.addColorStop(.54,'#f7eed6');
      edge.addColorStop(1,'#bdb099');
      ctx.fillStyle=edge;
      ctx.beginPath();
      ctx.moveTo(w/2-curlW,-h/2);
      ctx.quadraticCurveTo(w/2+curlW*.14,-h/2-curlH*.32,w/2,-h/2+curlH);
      ctx.quadraticCurveTo(w/2-curlW*.34,-h/2+curlH*.13,w/2-curlW,-h/2);
      ctx.fill();
    }
    if (overlap) {
      ctx.save();
      ctx.translate(w*.40,h*.30);
      ctx.rotate(-.17);
      ctx.shadowColor='rgba(22,17,10,.29)';
      ctx.shadowOffsetY=3;
      ctx.shadowBlur=5;
      ctx.fillStyle='#c5bba5';
      ctx.beginPath();
      ctx.moveTo(-w*.56*overlap,-h*.11*overlap);
      ctx.lineTo(w*.19*overlap,-h*.21*overlap);
      ctx.lineTo(w*.21*overlap,h*.20*overlap);
      ctx.lineTo(-w*.54*overlap,h*.19*overlap);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    if (showSelection && p.id===state.selected) {
      ctx.strokeStyle='#151515';
      ctx.lineWidth=3;
      ctx.setLineDash([7,6]);
      ctx.strokeRect(-w/2-7,-h/2-7,w+14,h+14);
      ctx.strokeStyle='#fffdf5';
      ctx.lineWidth=1;
      ctx.strokeRect(-w/2-7,-h/2-7,w+14,h+14);
      const unit=canvas.width/canvas.getBoundingClientRect().width;
      ctx.setLineDash([]);ctx.lineWidth=2*unit;ctx.strokeStyle='#151515';ctx.fillStyle='#c8ff36';
      ctx.beginPath();ctx.moveTo(0,-h/2);ctx.lineTo(0,-h/2-30*unit);ctx.stroke();
      for(const [x,y] of [[w/2,h/2],[0,-h/2-30*unit]]){ctx.beginPath();ctx.arc(x,y,8*unit,0,Math.PI*2);ctx.fill();ctx.stroke();}
    }
    ctx.restore();
  }

  function draw(showSelection=true) {
    ctx.fillStyle='#9d9a90';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    const image=textureImages[state.surface];
    if(raster(image)) ctx.drawImage(image,0,0,canvas.width,canvas.height);
    for(const p of state.placements) drawPlacement(p,showSelection !== false);
  }

  function sync() {
    const p=selected();
    get('wallPlacement').disabled=get('wallWeather').disabled=!p;
    get('wallFinish').value=p?.finish || 'paper';
    get('wallInk').value=p?.ink || '#151515';
    surface.value=state.surface;
    for(const [key,{input,output,unit}] of Object.entries(controls)){
      const value = key in effects ? p?.effects[key] ?? 0 :
        key==='x'||key==='y' ? p ? positionValue(p,key) : 50 : p?.[key] ?? (key==='scale'?56:0);
      input.value=output.value=value;
      output.value=value+unit;
    }
    const layers=get('wallLayers');
    layers.replaceChildren();
    state.placements.forEach((item,index) => {
      const button=document.createElement('button');
      button.type='button';
      button.textContent=(item.label || '부착물')+' '+(index+1);
      button.setAttribute('aria-pressed',String(item.id===state.selected));
      button.onclick=()=>{state.selected=item.id;sync();changed();};
      layers.append(button);
    });
    get('wallSource').textContent=wallTextures[state.surface].source;
    get('wallStatus').textContent=state.placements.length ? state.placements.length+'개 글리프 · 몸체로 이동 / 오른쪽 아래 점으로 크기 / 위쪽 점으로 회전' : '부착물 없음';
    get('wallEmpty').hidden=state.placements.length>0;
    draw();
  }

  function add(snapshot,paper){
    const id = 'print-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
    snapshots[id]={image:snapshot,width:snapshot.width,height:snapshot.height,paper};
    const offset=state.placements.length%6*25;
    state.placements.push({id,snapshot:id,seed:Math.random()*1000,x:canvas.width*.50+offset,y:canvas.height*.49+offset,scale:56,angle:-4,finish:'paper',effects:freshEffects()});
    state.selected=id;
    sync();
    changed();
  }

  function addGlyphs(items,bounds){
    const factor=Math.min(1,1100/(bounds.right-bounds.left+16),650/(bounds.bottom-bounds.top+16));
    const cx=(bounds.left+bounds.right)/2,cy=(bounds.top+bounds.bottom)/2;
    for(const item of items){
      const id='glyph-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
      snapshots[id]={image:item.image,width:item.image.width,height:item.image.height,paper:'#eee9dc'};
      state.placements.push({id,snapshot:id,label:item.label,seed:Math.random()*1000,x:canvas.width/2+(item.x-cx)*factor,y:canvas.height/2+(item.y-cy)*factor,scale:100,baseScale:factor,angle:0,finish:'sticker',effects:freshEffects()});state.selected=id;
    }
    sync();changed();
  }
  function point(event){
    const r=canvas.getBoundingClientRect();
    return {x:(event.clientX-r.left)*canvas.width/r.width,y:(event.clientY-r.top)*canvas.height/r.height};
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0) return;
    const at=point(event);
    const current=selected();
    if(current){
      const {w,h}=placementRect(current),a=current.angle*Math.PI/180,dx=at.x-current.x,dy=at.y-current.y;
      const x=dx*Math.cos(a)+dy*Math.sin(a),y=-dx*Math.sin(a)+dy*Math.cos(a),unit=canvas.width/canvas.getBoundingClientRect().width;
      const mode=Math.hypot(x-w/2,y-h/2)<18*unit?'scale':Math.hypot(x,y+h/2+30*unit)<18*unit?'rotate':null;
      if(mode){drag={p:current,mode,startAngle:Math.atan2(dy,dx),angle:current.angle,scale:current.scale,distance:Math.hypot(dx,dy)};canvas.setPointerCapture(event.pointerId);event.preventDefault();return;}
    }
    const hit=[...state.placements].reverse().find(p=>{
      const {w,h}=placementRect(p);
      const angle=-p.angle*Math.PI/180;
      const dx=at.x-p.x,dy=at.y-p.y;
      return Math.abs(dx*Math.cos(angle)-dy*Math.sin(angle))<=w/2 &&
        Math.abs(dx*Math.sin(angle)+dy*Math.cos(angle))<=h/2;
    });
    state.selected=hit?.id ?? null;
    if(hit){drag={p:hit,mode:'move',x:at.x-hit.x,y:at.y-hit.y};canvas.setPointerCapture(event.pointerId);}
    sync();
    changed();
  });
  canvas.addEventListener('pointermove',event=>{
    if(!drag) return;
    const at=point(event);
    if(drag.mode==='scale') drag.p.scale=Math.max(5,Math.min(400,drag.scale*Math.hypot(at.x-drag.p.x,at.y-drag.p.y)/Math.max(1,drag.distance)));
    else if(drag.mode==='rotate') drag.p.angle=((drag.angle+(Math.atan2(at.y-drag.p.y,at.x-drag.p.x)-drag.startAngle)*180/Math.PI+540)%360)-180;
    else{
    drag.p.x=Math.max(0,Math.min(canvas.width,at.x-drag.x));
    drag.p.y=Math.max(0,Math.min(canvas.height,at.y-drag.y));
    }
    draw();
    for(const key of ['x','y','scale','angle']){
      controls[key].input.value=['x','y'].includes(key)?positionValue(drag.p,key):Math.round(drag.p[key]);
      controls[key].output.value=controls[key].input.value+controls[key].unit;
    }
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,()=>{
    if(drag){drag=null;changed();}
  });
  get('wallInk').addEventListener('input',()=>{if(selected()){selected().ink=get('wallInk').value;draw();changed();}});
  get('wallInkReset').onclick=()=>{if(selected()){selected().ink=null;sync();changed();}};
  surface.addEventListener('change',()=>{state.surface=surface.value;sync();changed();});
  get('wallFinish').addEventListener('change',()=>{if(selected()){selected().finish=get('wallFinish').value;draw();changed();}});
  get('wallDuplicate').onclick=()=>{
    const p=selected();
    if(!p) return;
    const copy={...p,id:p.id+'-'+Date.now().toString(36),x:Math.min(canvas.width,p.x+46),y:Math.min(canvas.height,p.y+42),effects:{...p.effects}};
    state.placements.push(copy);
    state.selected=copy.id;
    sync();
    changed();
  };
  get('wallFront').onclick=()=>{
    const p=selected();
    if(!p) return;
    state.placements=state.placements.filter(item=>item!==p).concat(p);
    sync();
    changed();
  };
  get('wallDelete').onclick=()=>{
    const p=selected();
    if(!p) return;
    state.placements=state.placements.filter(item=>item!==p);
    if(!state.placements.some(item=>item.snapshot===p.snapshot)) delete snapshots[p.snapshot];
    state.selected=state.placements.at(-1)?.id ?? null;
    sync();
    changed();
  };

  function serialize(){
    const images={};
    for(const [id,entry] of Object.entries(snapshots)){
      entry.data ||= entry.image.toDataURL?.('image/png') || entry.image.src;
      images[id]={data:entry.data,width:entry.width,height:entry.height,paper:entry.paper};
    }
    return {...state,images};
  }
  function restore(saved){
    if(!saved || !wallTextures[saved.surface] || !Array.isArray(saved.placements)) return;
    for(const [id,entry] of Object.entries(saved.images || {})){
      const image=new Image();
      image.onload=draw;
      image.src=entry.data;
      snapshots[id]={...entry,image};
    }
    state={surface:saved.surface,placements:saved.placements.filter(p=>snapshots[p.snapshot]).map(p=>p.label && p.finish==='ink'?{...p,finish:'sticker'}:p),selected:saved.selected};
    sync();
  }
  sync();
  return {add,addGlyphs,draw,serialize,restore,canvas,hasPlacements:()=>state.placements.length>0};
})();
