const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
// Face the door, watch the leaf swing, pause, then enter the black opening.
export function doorPassage(elapsed,kind='swing-left'){
 if(kind==='passage')return{align:smooth(elapsed/400),open:1,advance:smooth((elapsed-500)/800),sound:false,veil:elapsed>=1050,load:elapsed>=1500};
 const duration=kind==='shutter'?2100:kind==='curtain'?1800:kind==='double'?1600:1500,end=400+duration;
 return{
 align:smooth(elapsed/400),
 open:smooth((elapsed-400)/duration),
 advance:smooth((elapsed-end-400)/800),
 sound:elapsed>=400,
 veil:elapsed>=end+670,
 load:elapsed>=end+1400
}}
