export const AREAS='ABCDEFGHIJ';
// Story belongs to the area. Spatial grammar belongs to the individual door.
export const SPACE_TYPES=[
 {kind:5,rule:3,name:'끝없이 오르는 계단실',description:'계단이 여러 층을 연속해서 오르는 수직 공간',height:5.5,width:1.65},
 {kind:3,rule:0,name:'구불구불한 미로',description:'낮은 벽과 여러 갈림길이 방향을 바꾸는 미로',height:3.2,width:1.65},
 {kind:6,rule:2,name:'평평하게 열린 광장',description:'높이 차이와 계단 없이 자유롭게 걸을 수 있는 넓은 바닥',height:3.6,width:3,flat:true},
 {kind:1,rule:1,name:'나선으로 도는 회랑',description:'둥근 경로가 휘어지며 천천히 높아지는 회랑',height:4,width:2.4},
 {kind:7,rule:6,name:'아래로 감기는 우물',description:'가운데 빈 공간을 두고 아래층으로 내려가는 좁은 통로',height:3,width:1.5},
 {kind:2,rule:5,name:'겹겹이 들어가는 작은 방',description:'중앙 방에서 여러 문턱과 안쪽 방으로 갈라지는 구조',height:3.3,width:2.3},
 {kind:0,rule:7,name:'십자로 갈라지는 높은 홀',description:'중심 교차실에서 네 방향의 높고 긴 통로가 뻗는 구조',height:5.4,width:3},
 {kind:4,rule:8,name:'가늘어지는 굽은 통로',description:'폭과 높이가 바뀌는 길이 지그재그로 뻗는 구조',height:4,width:1.8},
 {kind:8,rule:4,name:'접히고 엇갈리는 삼각 방',description:'삼각 지붕과 서로 다른 층의 방들이 비스듬히 만나는 구조',height:3.5,width:1.7},
 {kind:9,rule:9,name:'나란히 이어지는 두 복도',description:'두 개의 긴 복도가 낮은 중간참에서 서로 연결되는 구조',height:3.7,width:2.8}
];
export function spaceSpec(state){const type=(state.room+state.story*3)%10;return{...SPACE_TYPES[type],type,area:AREAS[state.story],id:`${AREAS[state.story]}-${String(state.room+1).padStart(2,'0')}`}}
export function areaDestination(state,branch){if(branch>0&&state.room>0)return{...state,room:state.room-1};return state.room===9?{...state,exit:true}:{...state,room:state.room+1}}
