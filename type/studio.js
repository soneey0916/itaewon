'use strict';

(() => {
  const get=id=>document.getElementById(id);
  const nav=[...document.querySelectorAll('[data-view]')];
  const storageKey='itaewon-dingbats-studio-v1';
  const fieldIds=['size','spacing','slant','align','repeat','layout','scatter','wet','torn','ink','paper','transparent','palette'];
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
    const region=regions[0];
    const outline=get('glyphOutline');
    get('glyphControls').disabled=!region;
    outline.hidden=!region;
    if(!region){get('glyphName').textContent='';return;}
    outline.style.left=region.left/canvas.width*100+'%';
    outline.style.top=region.top/canvas.height*100+'%';
    outline.style.width=(region.right-region.left)/canvas.width*100+'%';
    outline.style.height=(region.bottom-region.top)/canvas.height*100+'%';
    const style=glyphStyles[selectedGlyph] || {};
    get('glyphName').textContent=input.value[selectedGlyph].toUpperCase();
    for(const [id,[key,amount,unit]] of Object.entries(glyphFields)){
      const value=Math.round((style[key] ?? (key==='rotation'?0:1))*amount);
      get(id).value=value;
      get(id+'Value').value=value+unit;
    }
    get('glyphInk').value=style.ink || options.ink.value;
  }

  function editGlyph(key,value){
    if(selectedGlyph<0) return;
    glyphStyles[selectedGlyph] ||= {};
    glyphStyles[selectedGlyph][key]=value;
    render();
  }
  for(const [id,[key,amount]] of Object.entries(glyphFields)){
    get(id).addEventListener('input',()=>editGlyph(key,Number(get(id).value)/amount));
  }
  get('glyphInk').addEventListener('input',()=>editGlyph('ink',get('glyphInk').value));
  get('glyphInkReset').onclick=()=>editGlyph('ink',null);
  get('glyphFront').onclick=()=>editGlyph('layer',++topLayer);
  canvas.addEventListener('pointerdown',event=>{
    const rect=canvas.getBoundingClientRect();
    const x=(event.clientX-rect.left)*canvas.width/rect.width;
    const y=(event.clientY-rect.top)*canvas.height/rect.height;
    const hit=[...glyphRegions].reverse().find(region=>{
      const dx=x-region.x,dy=y-region.y;
      const sin=Math.sin(region.rotation),cos=Math.cos(region.rotation);
      return Math.abs(dx*cos+dy*sin)<=region.halfWidth && Math.abs(-dx*sin+dy*cos)<=region.halfHeight;
    });
    selectedGlyph=hit?.sourceIndex ?? -1;
    if(hit) input.setSelectionRange(selectedGlyph,selectedGlyph+1);
    showGlyph();
  });
  input.addEventListener('select',()=>{
    const index=input.selectionStart;
    if(input.selectionEnd-index===1 && /[a-z]/i.test(input.value[index] || '')){
      selectedGlyph=index;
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
  for(const id of ['align','repeat']) get(id).addEventListener('input',render);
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
  loadCompositionFonts();
})();
