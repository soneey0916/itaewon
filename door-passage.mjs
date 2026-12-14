const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
// Face the door, watch the leaf swing, pause, then enter the black opening.
export function doorPassage(elapsed){return{
 align:smooth(elapsed/400),
 open:smooth((elapsed-400)/1500),
 advance:smooth((elapsed-2300)/800),
 sound:elapsed>=400,
 veil:elapsed>=2570,
 load:elapsed>=3300
}}
