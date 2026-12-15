import {soundKind} from './sound-tags.mjs?v=compact-tunnels-3';
export class Foley{
 constructor(){this.ctx=null;this.enabled=true;this.master=null;this.events=[]}
 async unlock(){if(!this.enabled)return;try{if(!this.ctx){this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=.36;
 const limiter=this.ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.knee.value=12;limiter.ratio.value=5;limiter.attack.value=.01;limiter.release.value=.7;this.master.connect(limiter);limiter.connect(this.ctx.destination);
 this.spaceBus=this.ctx.createGain();const dry=this.ctx.createGain(),wet=this.ctx.createGain(),reverb=this.ctx.createConvolver(),damping=this.ctx.createBiquadFilter();dry.gain.value=.62;wet.gain.value=.43;damping.type='lowpass';damping.frequency.value=2400;
 const length=Math.floor(this.ctx.sampleRate*6.8),impulse=this.ctx.createBuffer(2,length,this.ctx.sampleRate);for(let channel=0;channel<2;channel++){const data=impulse.getChannelData(channel);let smooth=0;for(let i=0;i<length;i++){const time=i/this.ctx.sampleRate;smooth=.72*smooth+.28*(Math.random()*2-1);data[i]=time<.045?0:smooth*Math.exp(-time*.82)*Math.min(1,(time-.045)*15);}}reverb.buffer=impulse;this.spaceBus.connect(dry);dry.connect(this.master);this.spaceBus.connect(reverb);reverb.connect(damping);damping.connect(wet);wet.connect(this.master);
 }if(this.ctx.state==='suspended')await this.ctx.resume()}catch{this.enabled=false}}
 setEnabled(on){this.enabled=on;if(this.master)this.master.gain.setTargetAtTime(on?.36:0,this.ctx.currentTime,.15);if(on)this.unlock()}
 noise(duration,frequency,gain,time=0){if(!this.ctx||!this.enabled)return;const t=this.ctx.currentTime+time,b=this.ctx.createBuffer(1,Math.ceil(this.ctx.sampleRate*duration),this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);const src=this.ctx.createBufferSource(),filter=this.ctx.createBiquadFilter(),env=this.ctx.createGain();src.buffer=b;filter.type='lowpass';filter.frequency.value=frequency;env.gain.setValueAtTime(gain,t);env.gain.exponentialRampToValueAtTime(.0001,t+duration);src.connect(filter);filter.connect(env);env.connect(this.effectBus||this.spaceBus||this.master);src.start(t);src.stop(t+duration);src.onended=()=>{src.disconnect();filter.disconnect();env.disconnect()}}
 tone(frequency,duration,gain,type='sine',delay=0,end=frequency){if(!this.ctx||!this.enabled)return;const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(frequency,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,end),t+duration);g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(this.effectBus||this.spaceBus||this.master);o.start(t);o.stop(t+duration);o.onended=()=>{o.disconnect();g.disconnect()}}
 step(){const saved=this.effectBus;this.effectBus=null;this.events.push('step');this.noise(.18,650,.085);this.tone(82,.16,.035,'sine',0,65);this.effectBus=saved}
 door(){this.clearEffect();this.events.push('door');this.noise(.09,1700,.065);this.noise(.85,850,.055,.08);this.tone(76,.22,.025,'sine',.06,70);this.noise(.15,500,.035,.85)}

 clearEffect(){if(this.effectBus){this.effectBus.gain.setTargetAtTime(.0001,this.ctx.currentTime,.03);const old=this.effectBus;setTimeout(()=>old.disconnect(),5500);this.effectBus=null}}
 touch(asset){const kind=soundKind(asset);this.events.push(kind);if(!this.ctx||!this.enabled)return kind;this.clearEffect();this.effectBus=this.ctx.createGain();this.effectBus.gain.value=.4;this.effectBus.connect(this.spaceBus||this.master);
 const t=(f,d,g,type='sine',delay=0,end=f)=>this.tone(f,d,g,type,delay,end),n=(d,f,g,delay=0)=>this.noise(d,f,g,delay);
 if(kind==='music'){for(let i=0;i<3;i++)t([130.81,196,164.81][i],2.8,.018,'sine',i*1.25)}
 else if(kind==='neon'){t(100,1.3,.025,'sawtooth');for(let i=0;i<6;i++)n(.08,2600,.06,i*.18);t(780,.13,.025,'sine',.3,120)}
 else if(kind==='clock'){for(let i=0;i<4;i++){n(.025,1800,.09,i*.4);t(i%2?1100:1500,.045,.05,'triangle',i*.4)}}
 else if(kind==='leaves'){for(let i=0;i<3;i++)n(.65,1800+i*700,.075,i*.28);t(1100,.12,.025,'sine',.5,1450)}
 else if(kind==='glass'||kind==='chime'){for(let i=0;i<4;i++)t((kind==='glass'?880:523)*[1,1.5,2.04,2.7][i],1.4,.06/(i+1),'sine',i*.035)}
 else if(kind==='machine'){t(55,1.6,.05,'sawtooth');t(112,1.6,.025,'sine');n(1.5,550,.08)}
 else if(kind==='metal'){for(let i=0;i<4;i++)t([220,467,721,1130][i],.8,.065/(i+1),'sine');n(.08,3500,.1)}
 else if(kind==='stone'){n(1.1,450,.15);t(68,.8,.08,'triangle',0,34);n(.24,900,.07,.65)}
 else if(kind==='paper'||kind==='fabric'){for(let i=0;i<4;i++)n(kind==='paper'?.15:.4,kind==='paper'?4200:1200,.08,i*.15)}
 else{t(180,.15,.12,'triangle',0,80);n(.12,900,.1);t(110,.6,.035,'sawtooth',.15,65)}return kind;
 }
}
