'use strict';

(() => {
  const get=id=>document.getElementById(id);
  const nav=[...document.querySelectorAll('[data-view]')];
  const storageKey='itaewon-dingbats-studio-v1';
  const fieldIds=['turn','alpha','size','spacing','slant','align','repeat','layout','scatter','wet','torn','ink','paper','transparent','palette'];
  let currentView='font';
  let capturing=false;
  let persistenceTimer;
  const glyphFields={glyphSize:['scale',100,'%'],glyphRotate:['rotation',1,'°'],glyphOpacity:['opacity',100,'%']};

  function saveState(){
    clearTimeout(persistenceTimer);
    try{
      const fields=Object.fromEntries(fieldIds.map(id=>[id,get(id).type==='checkbox'?get(id).checked:get(id).value]));
      localStorage.setItem(storageKey,JSON.stringify({
        text:input.value,assignments,glyphStyles,topLayer,fields,layoutSeed,activeSet,currentView,wall:wall.serialize()
      }));
    } catch {
      // Offline file URLs and storage quotas vary by browser. The active document stays in memory.
    }
  }
  function scheduleSave(){
    clearTimeout(persistenceTimer);
    persistenceTimer=setTimeout(saveState,350);
  }

  function syncActions(){
    save.disabled=currentView==='wall'?!wall.hasPlacements():!glyphBounds;
    get('sendWall').disabled=!glyphBounds;
  }

  function show(view){
    currentView=view;
    get('fontView').hidden=view!=='font';
    get('wallView').hidden=view!=='wall';
    nav.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.view===view)));
    if(view==='wall') wall.draw();
    syncActions();
    showGlyph();
    scheduleSave();
  }

  function showGlyph(){
    const regions=glyphRegions.filter(region=>region.sourceIndex===selectedGlyph);
    const region=regions.find(r=>r.copy===selectedCopy);
    const outline=get('glyphOutline');
    get('glyphControls').hidden=get('glyphControls').disabled=!region;
    get('globalTools').hidden=!!region;
    get('resetGlyphTransform').hidden=!region;
    if(region) showRecord(fontFor(selectedGlyph),input.value[selectedGlyph].toUpperCase());
    get('resetGlyphTransform').disabled=!region;
    outline.hidden=!region;
    if(!region){get('glyphName').textContent='';return;}
    outline.style.left=region.left/canvas.width*100+'%';
    outline.style.top=region.top/canvas.height*100+'%';
    outline.style.width=(region.right-region.left)/canvas.width*100+'%';
    outline.style.height=(region.bottom-region.top)/canvas.height*100+'%';
    const style=itemStyle(selectedGlyph,selectedCopy) || {};
    get('glyphName').textContent=input.value[selectedGlyph].toUpperCase()+(selectedCopy?' · 반복 '+(selectedCopy+1):'');
    get('removeGlyph').textContent=selectedCopy?'복사본 삭제':Number(get('repeat').value)>1?'반복 포함 삭제':'삭제';
    for(const [id,[key,amount,unit]] of Object.entries(glyphFields)){
      const value=Math.round((style[key] ?? (key==='rotation'?0:1))*amount);
      get(id).value=value;
      get(id+'Value').value=value+unit;
    }
    get('glyphInk').value=style.ink || options.ink.value;
  }

  function showRecord(set,char){
    const key=sets.indexOf(set)+char;
    const record=get('record');
    if(record.dataset.key===key)return;
    record.dataset.key=key;
    const [id,linked]=sources[key] || [];
    record.innerHTML=`<b>${set.name} · ${char}</b>
      <div class="stages">
      ${linked?'<figure><img src="archive/'+id+'.webp" alt="현장 사진"><figcaption>원본 사진</figcaption></figure>':''}
      <figure><img src="archive/${key}.png" alt="추출 마스크"><figcaption>${linked?'재추출':'PDF 추출'}</figcaption></figure>
      <figure><span style="font-family:${set.family}">${char}</span><figcaption>딩벳</figcaption></figure></div>
      <small>${linked?'IMG_'+id+' · 원본 축소본':'Calligraphr-Template.pdf · '+char}</small>`;
    const zoom=document.createElement('button');
    zoom.textContent='형태 비교 ↗';
    zoom.onclick=()=>{
      const dialog=get('compare');
      dialog.querySelector('article').innerHTML=record.innerHTML;
      dialog.querySelector('article button').remove();
      dialog.showModal();
    };
    record.append(zoom);
  }
  get('deselect').onclick=()=>{
    selectedGlyph=-1;
    input.setSelectionRange(input.value.length,input.value.length);
    showGlyph();
  };
  get('removeGlyph').onclick=()=>{
    if(selectedGlyph<0)return;
    if(selectedCopy){
      itemStyle(selectedGlyph,selectedCopy,true).hidden=true;
      selectedGlyph=-1;render();return;
    }
    pendingEdit={start:selectedGlyph,end:selectedGlyph+1};
    input.setRangeText('',selectedGlyph,selectedGlyph+1,'end');
    assignEdit();render();
  };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!get('compare').open)get('deselect').click();
  });
  let lastMode=get('layout').value;
  get('layout').addEventListener('change',()=>{
    if(get('layout').value==='pattern')get('repeat').value=3;
    else if(lastMode==='pattern')get('repeat').value=1;
    lastMode=get('layout').value;
    selectedGlyph=-1;
    render();
  });
  function editGlyph(key,value){
    if(selectedGlyph<0) return;
    itemStyle(selectedGlyph,selectedCopy,true)[key]=value;
    render();
  }
  for(const [id,[key,amount]] of Object.entries(glyphFields)){
    get(id).addEventListener('input',()=>editGlyph(key,Number(get(id).value)/amount));
  }
  get('glyphInk').addEventListener('input',()=>editGlyph('ink',get('glyphInk').value));
  get('glyphInkReset').onclick=()=>editGlyph('ink',null);
  get('glyphFront').onclick=()=>editGlyph('layer',++topLayer);
  let gesture=null;
  const frame=canvas.parentElement;
  function canvasPoint(event){
    const rect=canvas.getBoundingClientRect();
    return {x:(event.clientX-rect.left)*canvas.width/rect.width,y:(event.clientY-rect.top)*canvas.height/rect.height};
  }
  frame.addEventListener('pointerdown',event=>{
    if(event.button!==0) return;
    const at=canvasPoint(event);
    const mode=event.target.closest('#compositionScale')?'scale':event.target.closest('#compositionRotate')?'rotate':'move';
    const hit=mode==='move'?[...glyphRegions].reverse().find(region=>{
      const dx=at.x-region.x,dy=at.y-region.y;
      const sin=Math.sin(region.rotation),cos=Math.cos(region.rotation);
      return Math.abs(dx*cos+dy*sin)<=region.halfWidth && Math.abs(-dx*sin+dy*cos)<=region.halfHeight;
    }):glyphRegions.find(r=>r.sourceIndex===selectedGlyph && r.copy===selectedCopy);
    selectedCopy=hit?.copy ?? 0;
    selectedGlyph=hit?.sourceIndex ?? -1;
    if(hit){
      input.setSelectionRange(selectedGlyph,selectedGlyph+1);
      const style=itemStyle(selectedGlyph,selectedCopy) || {};
      gesture={mode,copy:selectedCopy,index:selectedGlyph,x:at.x,y:at.y,cx:hit.x,cy:hit.y,offsetX:style.offsetX || 0,offsetY:style.offsetY || 0,scale:style.scale ?? 1,rotation:style.rotation || 0,distance:Math.hypot(at.x-hit.x,at.y-hit.y),angle:Math.atan2(at.y-hit.y,at.x-hit.x)};
      frame.setPointerCapture(event.pointerId);event.preventDefault();
      frame.classList.add('is-dragging');
    }
    showGlyph();
  });
  frame.addEventListener('pointermove',event=>{
    if(!gesture) return;
    const g=gesture,at=canvasPoint(event);
    const style=itemStyle(g.index,g.copy,true);
    if(g.mode==='move'){
      style.offsetX=g.offsetX+at.x-g.x;style.offsetY=g.offsetY+at.y-g.y;
    }else if(g.mode==='scale'){
      style.scale=Math.max(.2,Math.min(3,g.scale*Math.hypot(at.x-g.cx,at.y-g.cy)/Math.max(1,g.distance)));
    }else{
      let angle=g.rotation+(Math.atan2(at.y-g.cy,at.x-g.cx)-g.angle)*180/Math.PI;
      if(event.shiftKey) angle=Math.round(angle/15)*15;
      style.rotation=((angle+540)%360)-180;
    }
    render();event.preventDefault();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']) frame.addEventListener(type,()=>{
    if(!gesture) return;gesture=null;frame.classList.remove('is-dragging');scheduleSave();
  });
  get('resetGlyphTransform').onclick=()=>{
    if(selectedGlyph<0) return;
    Object.assign(itemStyle(selectedGlyph,selectedCopy,true),{offsetX:0,offsetY:0,scale:1,rotation:0});render();
  };
  input.addEventListener('select',()=>{
    const index=input.selectionStart;
    if(input.selectionEnd-index===1 && /[a-z]/i.test(input.value[index] || '')){
      if(document.activeElement!==input)return;
      selectedCopy=0;selectedGlyph=index;
      showGlyph();
    }
  });

  function makeComposition(){
    const bounds=glyphBounds;
    if(!bounds) return null;
    const pad=32;
    const left=Math.max(0,Math.floor(bounds.left-pad));
    const top=Math.max(0,Math.floor(bounds.top-pad));
    const width=Math.max(1,Math.min(canvas.width-left,Math.ceil(bounds.right+pad)-left));
    const height=Math.max(1,Math.min(canvas.height-top,Math.ceil(bounds.bottom+pad)-top));
    const ratio=Math.min(1,1150/width,900/height);
    const snapshot=document.createElement('canvas');
    snapshot.width=Math.round(width*ratio) || 1;
    snapshot.height=Math.round(height*ratio) || 1;
    const transparent=options.transparent.checked;
    capturing=true;
    try{
      options.transparent.checked=true;
      render();
      snapshot.getContext('2d').drawImage(canvas,left,top,width,height,0,0,snapshot.width,snapshot.height);
    } finally {
      options.transparent.checked=transparent;
      capturing=false;
      render();
    }
    return snapshot;
  }

  get('sendWall').onclick=()=>{
    if(!glyphBounds) return;
    const regions=[...glyphRegions],bounds={...glyphBounds},items=[];
    const transparent=options.transparent.checked;
    capturing=true;
    try{
      options.transparent.checked=true;
      for(const region of regions){
        captureGlyphIndex=region.index;render();
        const b=glyphBounds;if(!b) continue;
        const left=Math.max(0,Math.floor(b.left-8)),top=Math.max(0,Math.floor(b.top-8));
        const w=Math.max(1,Math.min(canvas.width-left,Math.ceil(b.right+8)-left));
        const h=Math.max(1,Math.min(canvas.height-top,Math.ceil(b.bottom+8)-top));
        const image=document.createElement('canvas');image.width=w;image.height=h;
        image.getContext('2d').drawImage(canvas,left,top,w,h,0,0,w,h);
        items.push({image,x:left+w/2,y:top+h/2,label:input.value[region.sourceIndex]?.toUpperCase() || '글리프'});
      }
    }finally{captureGlyphIndex=null;options.transparent.checked=transparent;capturing=false;render();}
    wall.addGlyphs(items,bounds);
    show('wall');
  };
  save.addEventListener('click',()=>{
    const onWall=currentView==='wall';
    const source=onWall?wall.canvas:canvas;
    if(onWall) wall.draw(false);
    source.toBlob(blob=>{
      if(!blob){
        get(onWall?'wallStatus':'status').textContent='PNG를 만들 수 없어요. 조합의 크기를 줄여 다시 시도하세요.';
        return;
      }
      const url=URL.createObjectURL(blob);
      const link=document.createElement('a');
      link.href=url;
      link.download=onWall?'itaewon-wall.png':'itaewon-field-scan.png';
      link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    },'image/png');
    if(onWall) wall.draw();
  });
  for(const id of ['align','repeat','turn','alpha']) get(id).addEventListener('input',render);
  nav.forEach(button=>button.onclick=()=>show(button.dataset.view));
  document.addEventListener('composition-rendered',()=>{
    if(capturing) return;
    syncActions();
    showGlyph();
    scheduleSave();
  });
  document.addEventListener('wall-changed',()=>{syncActions();scheduleSave();});
  document.addEventListener('click',event=>{if(setControls.contains(event.target)) scheduleSave();});
  window.addEventListener('pagehide',saveState);

  try{
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved && typeof saved.text==='string'){
      input.value=previousText=saved.text;
      assignments=saved.assignments || Array(saved.text.length).fill(0);
      glyphStyles=saved.glyphStyles || Array(saved.text.length).fill(null);
      topLayer=saved.topLayer || 0;
      layoutSeed=saved.layoutSeed ?? layoutSeed;
      activeSet=saved.activeSet ?? 0;
      for(const [id,value] of Object.entries(saved.fields || {})){
        if(!fieldIds.includes(id)) continue;
        if(get(id).type==='checkbox') get(id).checked=value;
        else get(id).value=value;
      }
      showSet();
      wall.restore(saved.wall);
      if(saved.currentView==='wall') show('wall');
    }
  }catch{
    // The app also works when browser storage is unavailable.
  }
  lastMode=get('layout').value;
  loadCompositionFonts();
})();
