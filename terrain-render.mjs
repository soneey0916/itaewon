import {buildCourtyard} from './courtyard-render.mjs?v=connected-rails-local-1';
import {buildMaze} from './maze-render.mjs?v=wall-safe-local-1';
import {buildDistrictD} from './district-d-render.mjs?v=d-three-plans-2';
import {landingWallSegments} from './stair-boundaries.mjs?v=junctions-1';
import {buildLandingJunctions} from './landing-junctions.mjs?v=junctions-1';
import {buildPilot} from './pilot-render.mjs?v=door-depth-run-2';
import {buildCurvedStair,buildPhotoArchitecture,roomRule}from './compact-architecture.mjs?v=maze-floating-2';
export function buildTerrainWorld(options){
 buildLandingJunctions(options);
 if(options.plan.layout.maze)return buildMaze(options);
 if(options.plan.layout.authoredD)return buildDistrictD(options);
 if(options.plan.courtyard)return buildCourtyard({...options,landingWallSegments});
 if(options.plan.pilot!==undefined)return buildPilot(options);
 const {THREE,plan,world,box,panel,maps,registerStair,animations,makeGeo,makeMat,registerNote,registerPlatform,getTexture,registerStructure}=options;
 const L=plan.layout,rule=roomRule(plan);
 if(L.floorRect){const r=L.floorRect;registerPlatform(box(r.x1-r.x0,.55,r.z1-r.z0,(r.x0+r.x1)/2,-.275,(r.z0+r.z1)/2,maps.tile,'#ded6c5'),{id:0})}
 for(const n of L.floorRect?[]:L.nodes)registerPlatform(box(n.w,.55,n.d,n.x,n.y-.275,n.z,maps.tile,'#ded6c5'),n);
 for(const edge of L.floorRect?[]:L.edges){const flight=buildCurvedStair({THREE,edge,world,box,maps});registerStair(flight,edge)}
 buildPhotoArchitecture({THREE,plan,world,maps,box,panel,makeGeo,makeMat,getTexture,registerStructure});
 if(!rule.flat)plan.walls.forEach((asset,i)=>{const n=L.nodes[i%L.nodes.length],edges=L.edges.filter(e=>e.a===n.id||e.b===n.id).map(e=>L.nodes[e.a===n.id?e.b:e.a]);let angle=0,best=-1;for(let k=0;k<8;k++){const t=k*Math.PI/4,score=Math.min(...edges.map(b=>Math.abs(Math.atan2(Math.sin(t-Math.atan2(b.x-n.x,b.z-n.z)),Math.cos(t-Math.atan2(b.x-n.x,b.z-n.z))))));if(score>best){best=score;angle=t}}const r=Math.min(n.w,n.d)*.48,px=n.x+Math.sin(angle)*r,pz=n.z+Math.cos(angle)*r;if(plan.doors.some(d=>Math.abs(d.y-n.y)<1&&Math.hypot(d.x-px,d.z-pz)<2.4))return;panel(asset,px,n.y+.25,pz,Math.min(2.4,n.w*.65),Math.min(2.2,rule.height*.85),angle+Math.PI,world,true)});
 plan.props.forEach((p,i)=>{const asset=p.asset,n=L.nodes[p.node];let width=Math.min(p.size*.68,1.05),height=width*asset.height/asset.width;if(height>1.65){width*=1.65/height;height=1.65}let y=n.y+.08;if(!p.note&&asset.type==='sign')y+=.8;if(asset.type==='light'||asset.type==='hanging')y+=Math.max(.8,rule.height-2.1);const m=panel(asset,p.x,y,p.z,width,height,p.rotation);m.userData.index=i;m.userData.baseX=p.x;if(p.note){m.userData.note=p.note;m.userData.node=p.node;registerNote(m,p)}if(asset.type==='hanging')animations.push(m)});
}
