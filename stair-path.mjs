export function makeStairPath(start,end,mode){
 const dx=end.x-start.x,dz=end.z-start.z,length=Math.hypot(dx,dz),nx=-dz/length,nz=dx/length,bend=Math.min(1.6,length*.22,length*length*.018),points=[];
 for(let i=0;i<=20;i++){const t=i/20;let offset=0;if(mode===1)offset=Math.sin(t*Math.PI)*bend;if(mode===2)offset=Math.sin(t*Math.PI)**2*bend;if(mode===3)offset=Math.sin(t*Math.PI*2)*Math.min(bend*.7,length*length*.006);if(mode===4)offset=Math.sin(t*Math.PI)*-bend;
  points.push({x:start.x+dx*t+nx*offset,z:start.z+dz*t+nz*offset});}
 const cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative.at(-1)+Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z));return{points,cumulative,length:cumulative.at(-1)};
}
export function edgeHeight(edge,q){const t=Math.max(0,Math.min(1,q));let progress=t;if(edge.landing)progress=t<.4?t*1.25:t<.6?.5:.5+(t-.6)*1.25;const quant=t>.999?1:Math.floor(progress*edge.steps+1e-7)/edge.steps;return edge.start.y+(edge.end.y-edge.start.y)*quant}
export function edgeWidth(edge,q){return edge.width*(.92+.12*Math.sin(q*Math.PI)+(edge.landing&&q>.38&&q<.62?.15:0))}
export function pointOnEdge(edge,q){const track=edge.track,t=Math.max(0,Math.min(1,q)),distance=t*track.length;let i=1;while(i<track.points.length-1&&track.cumulative[i]<distance)i++;const a=track.points[i-1],b=track.points[i],span=track.cumulative[i]-track.cumulative[i-1],u=span?(distance-track.cumulative[i-1])/span:0;return{x:a.x+(b.x-a.x)*u,y:edgeHeight(edge,t),z:a.z+(b.z-a.z)*u}}
export function stairSections(edge){return Array.from({length:edge.treads+1},(_,i)=>{const q=i/edge.treads,p=pointOnEdge(edge,q),a=pointOnEdge(edge,Math.max(0,q-.001)),b=pointOnEdge(edge,Math.min(1,q+.001)),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1,w=edgeWidth(edge,q)/2;return{q,p,left:{x:p.x-dz/len*w,z:p.z+dx/len*w},right:{x:p.x+dz/len*w,z:p.z-dx/len*w}}})}
const stairFootprints=new WeakMap();
function footprints(edge){
 if(stairFootprints.has(edge))return stairFootprints.get(edge);
 const sections=stairSections(edge),grid=new Map(),size=.8;
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i],points=[a.left,a.right,b.right,b.left],record={a,b,points,id:i-1};
  const x0=Math.floor((Math.min(...points.map(p=>p.x))-.025)/size),x1=Math.floor((Math.max(...points.map(p=>p.x))+.025)/size),z0=Math.floor((Math.min(...points.map(p=>p.z))-.025)/size),z1=Math.floor((Math.max(...points.map(p=>p.z))+.025)/size);
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const key=x+','+z;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(record)}
 }
 const value={grid,size};stairFootprints.set(edge,value);return value;
}
const triangleContains=(p,a,b,c)=>{
 const cross=(u,v,w)=>(v.x-u.x)*(w.z-u.z)-(v.z-u.z)*(w.x-u.x);
 const d=[cross(a,b,p),cross(b,c,p),cross(c,a,p)],eps=.00001;return !(d.some(v=>v < -eps)&&d.some(v=>v > eps));
};
export function sampleStair(edge,x,z,reference=null,preferred=null,heading=null){
 const {grid,size}=footprints(edge),list=grid.get(Math.floor(x/size)+','+Math.floor(z/size))||[],samples=[];
 for(const {a,b,points,id}of list){const p={x,z};if(!triangleContains(p,points[0],points[1],points[2])&&!triangleContains(p,points[0],points[2],points[3]))continue;
  const dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,len2=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,((x-a.p.x)*dx+(z-a.p.z)*dz)/len2)),q=(id+u)/edge.treads;
  samples.push({y:a.p.y,kind:'stairs',edge:edge.id,q,tangentX:dx,tangentZ:dz,centerDistance:Math.hypot(x-a.p.x-dx*u,z-a.p.z-dz*u),width:edgeWidth(edge,q)});
 }
 if(!samples.length)return null;
 const valid=reference===null?samples:samples.filter(s=>Math.abs(s.y-reference)<=.36),pool=valid.length?valid:samples;
 const score=s=>{let value=s.centerDistance*.05+(reference===null?0:Math.abs(s.y-reference)*.2);if(heading){const length=Math.hypot(heading.x,heading.z)*Math.hypot(s.tangentX,s.tangentZ)||1;value+=(1-Math.abs((heading.x*s.tangentX+heading.z*s.tangentZ)/length))*2;}if(preferred?.edge===edge.id&&Number.isFinite(preferred.q))value+=Math.abs(s.q-preferred.q)*.25;return value};
 return pool.sort((a,b)=>score(a)-score(b))[0];
}
