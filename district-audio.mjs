export const TRACKS={
 mosque:{file:'mosque-call.ogg',title:'Call to prayer from the Prophet mosque',author:'ejaz215',license:'CC BY 3.0',licenseUrl:'https://creativecommons.org/licenses/by/3.0/',source:'https://commons.wikimedia.org/wiki/File:33937_ejaz215_call-to-prayer-from-the-prophet-s-mo.ogg',changes:'원본 녹음 전체 사용. 재생 시 거리감을 위한 저역 통과 필터·음량·페이드 적용.'},
 residential:{file:'residential.mp3',title:'Residential Morning Ambience in Al-Tireh, Ramallah',author:'sounds_from_palestine',license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',source:'https://freesound.org/people/sounds_from_palestine/sounds/844399/',changes:'공개 HQ 미리듣기 녹음. 음량 조절·반복 경계 교차 페이드.'},
 birds:{file:'birds.mp3',title:'ambience birds loop.wav',author:'soundofsong',license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',source:'https://freesound.org/people/soundofsong/sounds/640781/',changes:'공개 HQ 미리듣기 녹음. 음량 조절·반복 경계 교차 페이드.'},
 street:{file:'quiet-street.mp3',title:'STREET AMBIANCE',author:'SamuelGremaud',license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',source:'https://freesound.org/people/SamuelGremaud/sounds/417525/',changes:'공개 HQ 미리듣기 녹음. 음량 조절·거리 필터·반복 경계 교차 페이드.'},
 people:{file:'restaurant.ogg',title:'Restaurant ambience',author:'stephan',license:'Public domain',licenseUrl:'https://commons.wikimedia.org/wiki/File:Restaurant_ambience.ogg',source:'https://commons.wikimedia.org/wiki/File:Restaurant_ambience.ogg',changes:'원본 녹음. 음량 조절·반복 경계 교차 페이드.'},
 wind:{file:'wind.mp3',title:'Wind in trees 1.mp3',author:'alppdcjr12',license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',source:'https://freesound.org/people/alppdcjr12/sounds/662575/',changes:'공개 HQ 미리듣기 녹음. 음량 조절·반복 경계 교차 페이드.'},
 fan:{file:'fan.mp3',title:'Ambient Noise - Fan',author:'Baconation',license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',source:'https://freesound.org/people/Baconation/sounds/592445/',changes:'실제 선풍기 녹음의 공개 HQ 미리듣기. 음량 조절·반복 경계 교차 페이드.'},
 steps:{file:'steps.mp3',title:'Footsteps Concrete',author:'LewisEmmott5',license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',source:'https://freesound.org/people/LewisEmmott5/sounds/732571/',changes:'공개 HQ 미리듣기 녹음. 뜰의 배경 발걸음으로 음량 조절·반복 경계 교차 페이드.'}
};
export const AMBIENCES={
 street:{label:'상업 골목 · 실제 거리와 사람',tracks:[['street',.7,9000],['people',.22,3500]]},
 mosque:{label:'사원 접근길 · 예배 부름과 거리',tracks:[['mosque',.85,4200],['street',.14,2000]]},
 residential:{label:'조용한 주거지 · 새·생활 소리·먼 차량',tracks:[['residential',.72,15000],['wind',.16,12000]]},
 market:{label:'상점 골목 · 사람과 가까운 생활 소리',tracks:[['people',.7,10000],['street',.22,7000]]},
 night:{label:'밤의 상업가 · 사람의 대화와 먼 거리',tracks:[['people',.65,5000],['street',.35,3000]]},
 cafe:{label:'식당·카페 · 대화와 식기',tracks:[['people',.85,16000]]},
 garden:{label:'정원 주택가 · 새와 나뭇잎',tracks:[['birds',.62,18000],['wind',.3,12000]]},
 utility:{label:'설비 골목 · 실제 환기팬과 도로',tracks:[['fan',.6,6000],['street',.32,3500]]},
 stone:{label:'사원 주변 뜰 · 발걸음과 먼 예배 부름',tracks:[['steps',.32,8500],['mosque',.32,1800],['wind',.16,5000]]},
 wind:{label:'언덕길 · 나뭇잎과 먼 도로',tracks:[['wind',.66,12000],['street',.28,2200]]}
};
export const DISTRICT_ASSIGNMENTS=[
 {place:'네온 상업 골목',preset:'night',evidence:'네온 간판·OPEN 표지·조명 간판'},
 {place:'밤의 유흥·모임 골목',preset:'night',evidence:'미러볼·파티 포스터·바 조명'},
 {place:'정원이 있는 주택가',preset:'garden',evidence:'장식 철문·화분·담쟁이 창문'},
 {place:'조용한 담장 주거지',preset:'residential',evidence:'담쟁이 벽·목재 양문·발코니·창문'},
 {place:'안내문이 쌓인 생활 골목',preset:'street',evidence:'주거 경고판·주소 표지·포스터'},
 {place:'작은 가게와 빈티지 상점',preset:'market',evidence:'가죽 가게 진열창·옷걸이·선반·목재 가구'},
 {place:'설비와 주택 뒤편 골목',preset:'utility',evidence:'배관·실외기·계량기·금속 셔터'},
 {place:'사원 주변 석조 뜰',preset:'stone',evidence:'모스크 석조 아치·돌기둥·석재 조형물'},
 {place:'서울중앙성원 접근길',preset:'mosque',evidence:'서울중앙성원 간판·대문·가로등'},
 {place:'식당과 카페의 골목',preset:'cafe',evidence:'메뉴판·식탁·병·유리잔'}
];
export const ZONE_DEFAULTS=DISTRICT_ASSIGNMENTS.map(p=>p.preset);
export class DistrictAmbience{
 constructor(foley,storage=null){this.foley=foley;this.level=.48;this.mapping={};this.area=-1;this.bus=null;this.slots=new Set();this.visible=true;this.generation=0;this.failed=false;this.onStatus=()=>{};try{this.storage=storage||globalThis.localStorage;const p=JSON.parse(this.storage?.getItem('itaewon-district-audio-v2')||'{}');this.mapping=p.mapping||{};if(Number.isFinite(p.level))this.level=Math.max(0,Math.min(1,p.level))}catch{}}
 preset(area){const key=this.mapping[area]||ZONE_DEFAULTS[area];return AMBIENCES[key]?key:'street'}
 save(){try{this.storage?.setItem('itaewon-district-audio-v2',JSON.stringify({mapping:this.mapping,level:this.level}))}catch{}}
 assign(area,key){if(Number.isInteger(area)&&area>=0&&area<10&&AMBIENCES[key]){this.mapping[area]=key;this.save()}}
 reset(area){delete this.mapping[area];this.save()}
 volume(v){this.level=Math.max(0,Math.min(1,v));if(this.bus)this.bus.gain.setTargetAtTime(this.visible?this.level:0,this.foley.ctx.currentTime,.3);this.save()}
 disposeSlot(s){if(s.dead)return;s.dead=true;clearTimeout(s.cleanup);s.media.pause();s.media.removeAttribute('src');s.media.load();s.media.remove();s.source.disconnect();s.filter.disconnect();s.gain.disconnect();this.slots.delete(s)}
 stop(){++this.generation;const bus=this.bus,ctx=this.foley.ctx;if(bus&&ctx)bus.gain.setTargetAtTime(0,ctx.currentTime,.35);for(const s of [...this.slots]){s.retiring=true;clearTimeout(s.cleanup);s.cleanup=setTimeout(()=>this.disposeSlot(s),1500)}if(bus)setTimeout(()=>bus.disconnect(),1700);this.bus=null}
 visibility(on){this.visible=on;if(this.bus)this.bus.gain.setTargetAtTime(on?this.level:0,this.foley.ctx.currentTime,.25)}
 enter(area,force=false){const key=this.preset(area);if(!force&&this.area===area&&this.key===key&&this.bus&&!this.failed)return;this.stop();this.area=area;this.key=key;this.failed=false;const ctx=this.foley.ctx;if(!ctx||!this.foley.master)return;const generation=this.generation;this.bus=ctx.createGain();this.bus.gain.setValueAtTime(0,ctx.currentTime);this.bus.gain.setTargetAtTime(this.visible?this.level:0,ctx.currentTime,.7);this.bus.connect(this.foley.master);this.onStatus('현장 녹음을 불러오는 중…');for(const track of AMBIENCES[key].tracks)this.play(track,this.bus,generation,false)}
 play(track,bus,generation,crossfade){const[id,weight,cutoff]=track,ctx=this.foley.ctx;if(generation!==this.generation)return;const media=document.createElement('audio');media.dataset.fieldTrack=id;media.hidden=true;media.preload='auto';media.loop=true;media.src=new URL('audio/'+TRACKS[id].file,import.meta.url).href;document.body.append(media);const source=ctx.createMediaElementSource(media),filter=ctx.createBiquadFilter(),gain=ctx.createGain();filter.type='lowpass';filter.frequency.value=cutoff;gain.gain.setValueAtTime(crossfade?0:weight,ctx.currentTime);source.connect(filter);filter.connect(gain);gain.connect(bus);const slot={media,source,filter,gain,track,bus,generation,retiring:false,dead:false,cleanup:null};this.slots.add(slot);
 media.addEventListener('playing',()=>{if(generation!==this.generation||slot.retiring)return;if(crossfade)gain.gain.linearRampToValueAtTime(weight,ctx.currentTime+1.5);this.onStatus('실제 녹음 재생 중 · '+AMBIENCES[this.key].label)});
 media.addEventListener('timeupdate',()=>{if(slot.retiring||slot.dead||generation!==this.generation||!Number.isFinite(media.duration)||media.duration<6||media.currentTime<media.duration-1.7)return;slot.retiring=true;media.loop=false;gain.gain.setTargetAtTime(0,ctx.currentTime,.45);this.play(track,bus,generation,true);slot.cleanup=setTimeout(()=>this.disposeSlot(slot),2100)});
 const fail=()=>{if(slot.retiring||slot.dead||generation!==this.generation)return;this.failed=true;this.onStatus('일부 녹음을 불러오지 못했어요. SOUND를 다시 켜서 재시도해 주세요.');this.disposeSlot(slot)};media.addEventListener('error',fail);media.play().catch(fail)
 }
}
