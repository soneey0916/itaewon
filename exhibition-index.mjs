import {representativeDoor} from './door-registry.mjs?v=door-network-2';
import {PROFILES} from './profiles.mjs?v=desktop-space-1';
import {AREAS,spaceSpec} from './area-spaces.mjs?v=desktop-space-1';
const DOORS=[['A-398.png','그래피티가 남은 문'],['A-400.png','스티커가 붙은 문'],['C-040.png','정원의 철문'],['C-014.png','노후한 목재문'],['E-227.png','안내문이 붙은 문'],['A-407.png','목재 양문'],['G-301.png','골목의 철문'],['E-132.png','목재 출입문'],['H-334.png','초록 출입문'],['E-153.png','노란 접이식 문']];
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}}
export function readCurrent(){const c=read('itaewon-current-space-v1',null);return c&&Number.isInteger(c.story)&&c.story>=0&&c.story<10&&Number.isInteger(c.room)&&c.room>=0&&c.room<10&&typeof c.seed==='string'?c:null}
export function recordVisit(state){const visits=read('itaewon-visits-v1',{});visits[state.seed+':'+state.story+':'+state.room]=Date.now();try{localStorage.setItem('itaewon-visits-v1',JSON.stringify(visits));localStorage.setItem('itaewon-current-space-v1',JSON.stringify(state))}catch{}}
function link(story,room,seed){return 'space/?story='+story+'&room='+room+'&seed='+encodeURIComponent(seed)+'&v=desktop-space-1'}
export async function mountIndex(root,{state={story:0,room:0,seed:'itaewon'},selected=state.story,onClose,onArchive,complete=false}={}){
 const seed=state.seed||'itaewon',visits=read('itaewon-visits-v1',{}),entries=read('itaewon-story-journal-v1',{entries:[]}).entries||[],current=readCurrent();
 const found=(a,r)=>entries.filter(e=>e.seed===seed&&e.story===a&&(r===undefined||e.room===r));
 const visited=(a,r)=>Boolean(visits[seed+':'+a+':'+r]||found(a,r).length);
 const count=a=>Array.from({length:10},(_,r)=>visited(a,r)).filter(Boolean).length;
 const resume=a=>current?.story===a&&current.seed===seed?current.room:0;
 root.innerHTML=`<div class="index-masthead"><a class="brand" href="index.html">ITAEWON / SPACE ARCHIVE</a><a class="index-type-link" href="type/">TYPE</a><span class="mono">PHOTOGRAPHIC ARCHIVE · A—J</span>${onClose?'<button data-close>탐색으로 돌아가기 / CLOSE</button>':`<a class="resume-link" href="${link(state.story,state.room,seed)}">탐색 계속하기</a>`}</div><header class="index-heading"><h1>INDEX<span class="index-period">.</span></h1><div class="index-description"><span class="eyebrow">TEN NARRATIVES / ONE HUNDRED SPACES</span><p>수집한 문 너머,<br>아직 읽지 않은 이태원.</p></div><span class="index-total mono">10 STORIES<br>10 DOORS EACH</span></header><div class="index-legend"><span>문 사진을 눌러 이야기 안으로 들어갑니다.</span><span><i></i> 탐색 중 &nbsp; / &nbsp; <b>■</b> 방문 &nbsp; <b>□</b> 미방문</span></div>${complete?'<p class="completion" role="status">'+AREAS[state.story]+'구역의 마지막 문을 지나왔습니다. 남겨진 단서를 다시 읽거나 다른 이야기로 들어가세요.</p>':''}<div class="narrative-grid"></div><section class="space-index" aria-label="구역 안의 공간"></section><footer class="index-footer"><span>이태원에서 수집한 사진으로 이루어진 비선형 공간 아카이브.</span><div><button data-archive>문과 풍경의 기록</button><details><summary>프로젝트 정보</summary><p>사진 조각으로 지형을 만들고, 사물의 소리를 통해 이야기를 읽는 실험적 디자인 프로젝트.</p></details></div></footer>`;
 root.querySelector('[data-close]')?.addEventListener('click',onClose);
 root.querySelector('[data-archive]').onclick=()=>{if(onArchive)onArchive();else location.assign(link(state.story,state.room,seed)+'&archive=1')};
 const grid=root.querySelector('.narrative-grid');
 for(let a=0;a<10;a++){
  const card=document.createElement('article'),isCurrent=current?.story===a&&current.seed===seed;card.className='narrative-card'+(isCurrent?' is-current':'');card.dataset.area=AREAS[a];
  card.innerHTML=`<div class="card-meta mono"><span>${AREAS[a]} / ${String(a+1).padStart(2,'0')}</span><span>${isCurrent?'EXPLORING':count(a)?'VISITED':'UNOPENED'}</span></div><a class="door-photo" href="${link(a,resume(a),seed)}" aria-label="${AREAS[a]}구역 ${PROFILES[a].title} 탐색"><img src="${representativeDoor(a,resume(a))?.url||`elements/assets/${DOORS[a][0]}`}" alt="이태원에서 수집한 ${DOORS[a][1]}" width="200" height="260"><span class="photo-enter">${isCurrent?'계속 탐색':'이야기 안으로'}</span></a><div class="card-title"><h2>${PROFILES[a].title}</h2><span class="mono">${String(count(a)).padStart(2,'0')} / 10</span></div><div class="visit-strip" aria-label="공간 방문 진행도">${Array.from({length:10},(_,r)=>`<span class="${visited(a,r)?'visited':''}" title="${AREAS[a]}-${r+1} ${visited(a,r)?'방문':'미방문'}"></span>`).join('')}</div><button class="space-list-button" aria-expanded="false">공간 목록 <span class="mono">10</span></button>`;
  card.querySelector('button').onclick=()=>{select(a);root.querySelector('.space-index').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'})};grid.append(card);
 }
 function select(a){
  selected=a;for(const [i,c]of [...grid.children].entries()){c.classList.toggle('is-selected',i===a);c.querySelector('button').setAttribute('aria-expanded',String(i===a))}
  const area=root.querySelector('.space-index');area.innerHTML=`<div class="space-index-heading"><span class="mono">${AREAS[a]} / TEN DOORS</span><h2>${PROFILES[a].title}</h2><p>${PROFILES[a].line}</p><span class="mono">${found(a).length} / 40 CLUES</span></div><div class="room-links">${Array.from({length:10},(_,r)=>{const spec=spaceSpec({story:a,room:r}),here=current?.story===a&&current.room===r&&current.seed===seed;return `<a href="${link(a,r,seed)}" class="room-link ${visited(a,r)?'visited':''} ${here?'current':''}" ${here?'aria-current="location"':''}>${a<6?`<img src="${representativeDoor(a,r).url}" alt="${spec.id} 대표 문" width="70" height="85" loading="lazy" style="object-fit:contain;align-self:center">`:""}<span class="mono">${spec.id}</span><span>${spec.name}</span><small>${here?'탐색 중':visited(a,r)?'방문한 공간':'아직 열지 않은 문'}</small></a>`}).join('')}</div>`;
 }
 select(selected);
}
