import assert from 'node:assert/strict';
import {makeMazeTerrain} from '../maze-layout.mjs';
for(let story=0;story<10;story++)for(let room=0;room<10;room++){
 if(!story&&!room)continue;const l=makeMazeTerrain({story,room,seed:'itaewon'}),widths=l.edges.map(e=>e.width),lengths=l.edges.map(e=>e.track.length);
 assert(Math.max(...widths)/Math.min(...widths)>1.4,'stair widths too uniform');
 assert(Math.max(...lengths)/Math.min(...lengths)>2,'stair lengths too uniform');
 assert(Math.min(...widths)>1.15,'passage too narrow');
}
console.log('99 rooms: varied stair widths and lengths, minimum clear width retained');
