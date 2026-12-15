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
// No crowd, cheering, speech or background footsteps: each area is a
// variation of an uninhabited, filtered-noise space.
export const AMBIENCES={
 street:{label:'먼 공기 · 길게 남는 잔향',cutoff:1700,depth:120},
 mosque:{label:'높은 빈 공간 · 낮고 긴 울림',cutoff:1250,depth:85},
 residential:{label:'고요한 방 · 부드러운 공기',cutoff:1500,depth:110},
 market:{label:'텅 빈 가게 · 낮은 공명',cutoff:1350,depth:100},
 night:{label:'공허한 밤 · 넓게 퍼지는 노이즈',cutoff:1800,depth:95},
 cafe:{label:'비어 있는 실내 · 먼 잔향',cutoff:1450,depth:115},
 garden:{label:'희미한 바람 · 열린 여백',cutoff:2300,depth:130},
 utility:{label:'깊은 틈 · 낮은 공기 진동',cutoff:1050,depth:75},
 stone:{label:'빈 중정 · 깊은 울림',cutoff:1200,depth:85},
 wind:{label:'끝없는 공간 · 흐릿한 바람',cutoff:2000,depth:100}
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
 constructor(foley,storage=null){this.foley=foley;this.level=.38;this.mapping={};this.area=-1;this.bus=null;this.slots=new Set();this.visible=true;this.generation=0;this.failed=false;this.onStatus=()=>{};try{this.storage=storage||globalThis.localStorage;const p=JSON.parse(this.storage?.getItem('itaewon-district-audio-v3')||'{}');this.mapping=p.mapping||{};if(Number.isFinite(p.level))this.level=Math.max(0,Math.min(1,p.level))}catch{}}
 preset(area){const key=this.mapping[area]||ZONE_DEFAULTS[area];return AMBIENCES[key]?key:'night'}
 save(){try{this.storage?.setItem('itaewon-district-audio-v3',JSON.stringify({mapping:this.mapping,level:this.level}))}catch{}}
 assign(area,key){if(Number.isInteger(area)&&area>=0&&area<10&&AMBIENCES[key]){this.mapping[area]=key;this.save()}}
 reset(area){delete this.mapping[area];this.save()}
 volume(v){this.level=Math.max(0,Math.min(1,v));if(this.bus)this.bus.gain.setTargetAtTime(this.visible?this.level:0,this.foley.ctx.currentTime,.7);this.save()}
 stop(){++this.generation;const bus=this.bus,ctx=this.foley.ctx;if(bus&&ctx)bus.gain.setTargetAtTime(0,ctx.currentTime,.8);const old=[...this.slots];this.slots.clear();for(const s of old){try{s.source.stop(ctx.currentTime+3.5)}catch{}s.source.onended=()=>s.nodes.forEach(n=>n.disconnect())}if(bus)setTimeout(()=>bus.disconnect(),4000);this.bus=null}
 visibility(on){this.visible=on;if(this.bus)this.bus.gain.setTargetAtTime(on?this.level:0,this.foley.ctx.currentTime,.7)}
 enter(area,force=false){const key=this.preset(area);if(!force&&this.area===area&&this.key===key&&this.bus)return;this.stop();this.area=area;this.key=key;this.failed=false;const ctx=this.foley.ctx;if(!ctx||!this.foley.master)return;this.bus=ctx.createGain();this.bus.gain.setValueAtTime(0,ctx.currentTime);this.bus.gain.setTargetAtTime(this.visible?this.level:0,ctx.currentTime,1.5);this.bus.connect(this.foley.spaceBus||this.foley.master);
 const preset=AMBIENCES[key];for(const [layer,cutoff,gain]of [[0,preset.cutoff,.23],[1,preset.depth*3,.16]]){
  const buffer=ctx.createBuffer(2,ctx.sampleRate*24,ctx.sampleRate);for(let channel=0;channel<2;channel++){const data=buffer.getChannelData(channel);let drift=0;for(let i=0;i<data.length;i++){const white=Math.random()*2-1;drift=.985*drift+.015*white;data[i]=layer?drift*4:white;}}
  const source=ctx.createBufferSource(),high=ctx.createBiquadFilter(),low=ctx.createBiquadFilter(),volume=ctx.createGain();source.buffer=buffer;source.loop=true;source.playbackRate.value=1-layer*.027;high.type='highpass';high.frequency.value=layer?45:preset.depth;low.type='lowpass';low.frequency.value=cutoff;low.Q.value=.35;volume.gain.value=gain;source.connect(high);high.connect(low);low.connect(volume);volume.connect(this.bus);source.start();this.slots.add({source,nodes:[source,high,low,volume]});
 }
 this.onStatus('공허한 공간 · '+preset.label);
 }
}
