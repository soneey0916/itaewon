import {seeded} from './random.mjs?v=compact-tunnels-3';
export const MATERIAL_PHOTOGRAPHS=['020-brick-backwall-module','50-concrete-entry-frame','022-concrete-pizza-portal','077-concrete-graffiti-panel','015-left-window-module','019-sliding-window'];
const RECIPES=[
 {scheme:'vertical-banks',order:['brick','board','weathered','plaster'],weights:[.58,.23,.09,.10]},
 {scheme:'route-depth',order:['board','weathered','brick','plaster'],weights:[.54,.17,.18,.11]},
 {scheme:'horizontal-bands',order:['plaster','brick','board','weathered'],weights:[.55,.22,.14,.09]},
 {scheme:'height-layers',order:['weathered','board','brick','plaster'],weights:[.25,.33,.30,.12]},
 {scheme:'radial-sectors',order:['board','brick','plaster','weathered'],weights:[.43,.18,.27,.12]},
 {scheme:'large-patches',order:['brick','plaster','weathered','board'],weights:[.35,.39,.16,.10]},
 {scheme:'junction-distance',order:['weathered','plaster','board','brick'],weights:[.40,.18,.21,.21]}
];
export function materialPlan(state,layout){
 const random=seeded(`surfaces:${state.seed}:${state.story}:${state.room}`),family=(state.story*5+state.room*3)%RECIPES.length,recipe=RECIPES[family];
 const weights=recipe.weights.map(w=>w*(.83+random()*.34)),sum=weights.reduce((a,b)=>a+b,0),ratios=weights.map(w=>w/sum),nodes=layout.nodes;
 const distances=new Map([[0,0]]),queue=[0];for(let i=0;i<queue.length;i++)for(const e of layout.edges){const id=e.a===queue[i]?e.b:e.b===queue[i]?e.a:null;if(id!==null&&!distances.has(id)){distances.set(id,distances.get(queue[i])+1);queue.push(id);}}
 const hubs=nodes.filter(n=>layout.edges.filter(e=>e.a===n.id||e.b===n.id).length>2);
 const cx=nodes.reduce((s,n)=>s+n.x,0)/nodes.length,cz=nodes.reduce((s,n)=>s+n.z,0)/nodes.length,hasHeight=Math.max(...nodes.map(n=>n.y))-Math.min(...nodes.map(n=>n.y))>.2;
 const score=n=>family===0?n.x:family===1?distances.get(n.id):family===2?n.z:family===3?(hasHeight?n.y:n.x+n.z*.3):family===4?Math.atan2(n.z-cz,n.x-cx):family===5?Math.floor((n.gx??n.x)/2)+Math.floor((n.gz??n.z)/2)*3:Math.min(...(hubs.length?hubs:[nodes[0]]).map(h=>Math.hypot(n.x-h.x,n.z-h.z)));
 const sorted=[...nodes].sort((a,b)=>score(a)-score(b)||a.z-b.z||a.x-b.x),kinds=new Map();
 const choose=rank=>{let total=0;for(let i=0;i<ratios.length;i++){total+=ratios[i];if(rank<total)return recipe.order[i];}return recipe.order.at(-1);};
 sorted.forEach((n,i)=>kinds.set(n.id,choose((i+.5)/sorted.length)));
 return{family,scheme:recipe.scheme,ratios:Object.fromEntries(recipe.order.map((k,i)=>[k,ratios[i]])),node:n=>kinds.get(n.id),edge:e=>{
  const mid=(score(nodes[e.a])+score(nodes[e.b]))/2,index=sorted.findIndex(n=>score(n)>=mid);
  return choose(((index<0?sorted.length-1:index)+.5)/sorted.length);
 }};
}
export function createRoomMaterials({THREE,plan,getTexture,derived}){
 const find=name=>plan.materialAssets.find(a=>a.name===name),crop=(name,rect)=>{
  const image=getTexture(find(name)).image,c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.drawImage(image,image.width*rect[0],image.height*rect[1],image.width*rect[2],image.height*rect[3],0,0,256,256);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;derived.push(texture);return texture;
 };
 return{
  brick:{map:crop('020-brick-backwall-module',[.08,.7,.18,.19]),color:'#d0bfa9'},
  board:{map:crop('50-concrete-entry-frame',[.12,.22,.09,.48]),color:'#d4d8d5'},
  weathered:{map:crop('022-concrete-pizza-portal',[.085,.4,.07,.45]),color:'#c7cbc7'},
  plaster:{map:crop('077-concrete-graffiti-panel',[.08,.28,.20,.16]),color:'#ded9c7'}
 };
}
