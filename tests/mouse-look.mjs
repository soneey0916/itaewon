import assert from 'node:assert/strict';
import {wrapYaw} from '../mouse-look.mjs';
for(const direction of [-1,1]){let yaw=0;for(let i=0;i<1000;i++)yaw=wrapYaw(yaw-direction*(1280/1000)*Math.PI*2/1280);assert(Math.abs(yaw)<1e-10)}
console.log('Full viewport mouse travel covers 360 degrees in either direction');
