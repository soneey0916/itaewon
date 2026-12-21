'use strict';
// Compute anchors before layer sorting so bringing a glyph forward never moves it.
function planLayout(mode,glyphs,px,gap,width){
  if(mode==='line'||mode==='wall')return null;
  const positions=new Map(), n=glyphs.length;
  const align={left:0,center:.5,right:1}[document.getElementById('align').value];
  const unit=px+gap, margin=60;
  let step=unit, rows=1, cols=1;
  if(mode==='dense')step*=.58;
  if(mode==='space')step*=1.65;
  if(mode==='stack')step*=.32;
  if(mode==='contrast')step*=1.22;
  if(mode==='city')step*=1.36;
  const limit=Math.max(1,Math.floor((width-2*margin-px)/step)+1);
  cols=Math.max(1,Math.min(limit,Math.ceil(Math.sqrt(n*1.55))));
  if(mode==='pattern')cols=Math.min(limit,Math.max(1,input.value.replace(/[^a-z]/gi,'').length));
  rows=Math.ceil(n/cols);
  const pitch=mode==='city'?unit*.94:step;
  const height=Math.min(16000,Math.ceil(Math.max(800,(rows-1)*pitch+px*2.2+100)));
  glyphs.forEach(({index},i)=>{
    const c=i%cols,r=Math.floor(i/cols);
    const span=(cols-1)*step;
    const inset=Math.min(px*.85+25,(width-span)/2);
    let x=inset+(width-span-2*inset)*align+c*step;
    let y=height/2+(r-(rows-1)/2)*pitch,scale=1,angle=0;
    switch(mode){
      case 'free':
        x+=(randomAt(index,6)-.5)*step*.35;
        y+=(randomAt(index,7)-.5)*step*.55;
        break;
      case 'stack':angle=(i%3-1)*.22; scale=1.35;break;
      case 'space':scale=.62;break;
      case 'contrast':scale=i%3===0?1.82:.58;break;
      case 'pattern':angle=r%2?Math.PI:0;break;
      case 'orbit':{
        const a=2*Math.PI*i/n-Math.PI/2;
        const radius=Math.min(width,height)*.32+gap*.65;
        x=width/2+(align-.5)*220+Math.cos(a)*radius;
        y=height/2+Math.sin(a)*radius;
        angle=a+Math.PI/2;
        break;
      }
      case 'city':{
        // Fill from the ground up, with a shared baseline in each storey.
        const floor=Math.floor(i/cols);
        scale=[1.28,.76,1.54,1,.62][(c+floor*2)%5];
        y=height/2+rows*pitch/2-floor*pitch-px*scale*.43;
        break;
      }
    }
    positions.set(index,{x,y,scale,angle});
  });
  return {positions,height};
}
