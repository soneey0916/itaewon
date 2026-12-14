import {evidenceMemory as objectMemory}from './plot.mjs?v=compact-tunnels-3';
import {route}from './terrain.mjs?v=joined-stairs-2';
import {PROFILES}from './profiles.mjs?v=compact-tunnels-3';
import {soundKind,SOUND_NAMES}from './sound-tags.mjs?v=compact-tunnels-3';
export function chapterFragments(story,room,assets){return assets.map((asset,index)=>{const memory=objectMemory(asset,{story,room,index});return{story,room,index,assetId:asset.id,label:asset.label,sound:soundKind(asset),title:memory.title,text:memory.text,revision:2}})}
export function storyProps(assets,layout,door,state){const path=route(layout,0,door.node),notes=chapterFragments(state.story,state.room,assets);return assets.map((asset,i)=>{const id=path[Math.round(i*(path.length-1)/Math.max(1,assets.length-1))]??0,n=layout.nodes[id],a=i*2.1+.7,r=Math.min(n.w,n.d)*.27;return{asset,node:id,x:n.x+Math.cos(a)*r,y:n.y,z:n.z+Math.sin(a)*r,rotation:-a-Math.PI/2,size:asset.name.includes('hanging-sphere-mirror')?1.9:1.25,lift:.35,note:notes[i]}})}
export class StoryJournal{
 constructor(storage=null){this.storage=storage;this.entries=[];try{const value=storage?.getItem('itaewon-story-journal-v1');if(value)this.import(value)}catch{}}
 key(seed,n){return`${seed}:${n.story}:${n.room}:${n.index}`}
 discover(seed,n){const id=this.key(seed,n),existing=this.entries.find(e=>e.id===id);if(existing){Object.assign(existing,n);this.save();return{entry:existing,fresh:false}}const entry={...n,seed,id,at:Date.now()};this.entries.push(entry);this.entries=this.entries.slice(-2000);this.save();return{entry,fresh:true}}
 has(seed,n){return this.entries.some(e=>e.id===this.key(seed,n))}
 chapter(seed,story,room){return this.entries.filter(e=>e.seed===seed&&e.story===story&&e.room===room).sort((a,b)=>a.index-b.index)}
 save(){try{this.storage?.setItem('itaewon-story-journal-v1',JSON.stringify({version:1,entries:this.entries}))}catch{}}
 export(){return JSON.stringify({version:1,entries:this.entries},null,2)}
 import(text){if(text.length>1024*1024)throw Error('기록 파일이 너무 큽니다.');const data=JSON.parse(text);if(data.version!==1||!Array.isArray(data.entries))throw Error('이야기 기록 파일이 아닙니다.');const merged=new Map(this.entries.map(e=>[e.id,e]));for(const e of data.entries.slice(-2000)){if(!Number.isInteger(e.story)||e.story<0||e.story>9||!Number.isInteger(e.room)||e.room<0||e.room>9||!Number.isInteger(e.index)||e.index<0||e.index>3||typeof e.seed!=='string'||typeof e.text!=='string')continue;const clean={story:e.story,room:e.room,index:e.index,seed:e.seed.slice(0,60),text:e.text.slice(0,1500),label:String(e.label||'사진 조각').slice(0,120),sound:String(e.sound||'wood').slice(0,30),at:Number(e.at)||0};clean.id=this.key(clean.seed,clean);merged.set(clean.id,clean)}this.entries=[...merged.values()].slice(-2000);this.save()}
}
