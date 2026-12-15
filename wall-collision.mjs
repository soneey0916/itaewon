export function wallDistance(x,z,s){const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,t=Math.max(0,Math.min(1,((x-s.a.x)*dx+(z-s.a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-s.a.x-dx*t,z-s.a.z-dz*t)}
const cache=new WeakMap();
export function wallBlocked(layout,x,y,z,radius=.20){
 const segments=layout.wallSegments;if(!segments?.length)return false;let data=cache.get(segments);
 if(!data){const cells=new Map(),size=2;for(const s of segments){for(let a=Math.floor((Math.min(s.a.x,s.b.x)-.4)/size);a<=Math.floor((Math.max(s.a.x,s.b.x)+.4)/size);a++)for(let b=Math.floor((Math.min(s.a.z,s.b.z)-.4)/size);b<=Math.floor((Math.max(s.a.z,s.b.z)+.4)/size);b++){const key=a+','+b;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(s)}}data={cells,size};cache.set(segments,data)}
 return(data.cells.get(Math.floor(x/data.size)+','+Math.floor(z/data.size))||[]).some(s=>y+1.65>s.y&&y+.25<s.y+s.h&&wallDistance(x,z,s)<radius+.11);
}
