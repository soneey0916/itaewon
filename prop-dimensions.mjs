import {seeded} from './random.mjs?v=compact-tunnels-3';
export function propDimensions(p,state){
 const a=p.asset,door=a.type==='door'||/door|entry|entrance/.test(a.name),rand=seeded('prop-scale:'+state.seed+':'+state.story+':'+state.room+':'+a.id+':'+p.node);
 if(door){const q=rand(),height=q<.25?1.15+rand()*.35:q>.78?2.65+rand()*.45:1.95+rand()*.3;return{w:height*a.width/a.height,h:height,door:true};}
 const w=Math.min(.85,(p.size||1.2)*.6);return{w,h:Math.min(1.5,w*a.height/a.width),door:false};
}
