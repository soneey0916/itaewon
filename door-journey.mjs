const KEY='itaewon-door-journey-v1';
export function readJourney(storage){try{return JSON.parse(storage?.getItem(KEY)||'[]').filter(e=>e&&typeof e.from==='string'&&typeof e.to==='string').slice(-80)}catch{return[]}}
export const sceneId=s=>'ABCDEFGHIJ'[s.story]+'-'+String(s.room+1).padStart(2,'0');
export function exportJourney(storage){return JSON.stringify({kind:'itaewon-door-journey',version:1,entries:readJourney(storage)},null,2)}
export function importJourney(storage,text){
 const data=JSON.parse(text);if(data.kind!=='itaewon-door-journey'||data.version!==1||!Array.isArray(data.entries))throw Error('문 탐색 기록 파일이 아닙니다.');
 const valid=data.entries.slice(-80).filter(e=>/^[A-F]-\d{2}$/.test(e.from)&&/^[A-F]-\d{2}$/.test(e.to)&&/^door-assets\/[A-F]-\d{2}\.webp$/.test(e.door)&&typeof e.seed==='string'&&(!e.scene||/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(e.scene)));
 storage?.setItem(KEY,JSON.stringify(valid));
}
export function recordPassage(storage,{from,to,door,scene='',seed}){
 const entries=readJourney(storage);entries.push({from:sceneId(from),to:sceneId(to),door:door.url,scene,seed,at:Date.now()});
 while(entries.length){try{storage?.setItem(KEY,JSON.stringify(entries.slice(-80)));break}catch{entries.shift()}}
}
export function renderJourney(root,storage,seed){
 root.replaceChildren();const entries=readJourney(storage).filter(e=>e.seed===seed);
 if(!entries.length){const p=document.createElement('p');p.textContent='문을 통과하면 선택한 문과 풍경이 순서대로 여기에 남습니다.';root.append(p);return;}
 for(const [i,e]of entries.entries()){
  const section=document.createElement('section');section.className='door-journey-entry';
  const heading=document.createElement('h3');heading.textContent=String(i+1).padStart(2,'0')+' / '+e.from+' → '+e.to;section.append(heading);
  const strip=document.createElement('div');strip.className='door-journey-images';
  if(e.scene){const img=document.createElement('img');img.src=e.scene;img.alt=e.from+'에서 문을 선택한 풍경';strip.append(img);}
  const door=document.createElement('img');door.src=e.door;door.alt=e.to+'로 이어진 문';door.className='journey-door';strip.append(door);section.append(strip);root.append(section);
 }
}
