import {PROFILES} from './profiles.mjs?v=compact-tunnels-3';
import {DESIGNS} from './story-design.mjs?v=compact-tunnels-3';
import {objectMemory as physicalMemory} from './object-memory.mjs?v=compact-tunnels-3';
import {SOUND_NAMES,soundKind} from './sound-tags.mjs?v=compact-tunnels-3';
export function evidenceMemory(asset,{story=0,room=0,index=null}={}){
 const p=PROFILES[story],d=DESIGNS[story],observation=physicalMemory(asset).observation,[clue,action]=d.evidence[room].split('|'),sound=SOUND_NAMES[soundKind(asset)];
 let body,title;
 if(index===0){title=d.stops[room];body=p.chapters[room]}
 else if(index===1){title='드러난 단서 · '+d.stops[room];body=clue}
 else if(index===2){title='달라진 사건 · '+d.stops[room];body=action}
 else if(index===3){title=room===9?'이야기의 끝':'다음 장의 문';body=room===9?p.ending:`${sound}이 지금 발견한 사건의 끝에서 잠시 멈춘다. ‘${d.stops[room+1]}’이라고 표시된 문 너머에서 그 다음 장면이 시작된다.`}
 else{title=d.stops[room]+'의 증언';const value=[...(asset?.id||asset?.name||'')].reduce((n,c)=>n+c.charCodeAt(0),0);body=d.side+' '+(value%2?clue:action)}
 return{title,observation,text:`${observation}\n\n${asset.label||'이 물건'}에서 ${sound}이 들린다. ${body}`,revision:2};
}
