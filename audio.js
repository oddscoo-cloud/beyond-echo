/* Beyond Echo: original procedural soundscape, no external media. */
(function(){
'use strict';
const key='echo-audio-v1';
const defaults={effects:true,music:true,effectsVolume:65,musicVolume:25};
let prefs={...defaults};
try{
 const stored=JSON.parse(localStorage.getItem(key)||'{}');
 for(const k of ['effects','music'])if(typeof stored[k]==='boolean')prefs[k]=stored[k];
 for(const k of ['effectsVolume','musicVolume'])if(Number.isFinite(stored[k]))prefs[k]=Math.min(100,Math.max(0,stored[k]));
}catch{}
let ctx,fxBus,musicBus,unlocked=false,timer=null,nextTime=0,step=0;
const voices=new Set();
const amp=(enabled,volume)=>enabled?Math.pow(volume/100,1.5):0;
const note=m=>440*Math.pow(2,(m-69)/12);
function persist(){try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}}
function ramp(bus,value){if(!bus||!ctx)return;const p=bus.gain;p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(value,ctx.currentTime,.035);}
function apply(){
 ramp(fxBus,amp(prefs.effects,prefs.effectsVolume));
 ramp(musicBus,amp(prefs.music,prefs.musicVolume));
 if(!prefs.music||!prefs.musicVolume||document.hidden)stopMusic();else startMusic();
}
function init(){
 if(ctx)return true;
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
 try{
  ctx=new C();fxBus=ctx.createGain();musicBus=ctx.createGain();
  fxBus.gain.value=amp(prefs.effects,prefs.effectsVolume);
  musicBus.gain.value=amp(prefs.music,prefs.musicVolume);
  const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-12;
  fxBus.connect(limiter);musicBus.connect(limiter);limiter.connect(ctx.destination);
  ctx.addEventListener('statechange',()=>{if(ctx.state==='running')startMusic();else stopMusic();});
  return true;
 }catch{return false;}
}
function unlock(){
 if(document.hidden||(!prefs.effects&&!prefs.music)||!init())return;
 unlocked=true;
 if(ctx.state==='running'){startMusic();return;}
 ctx.resume().then(startMusic).catch(()=>{});
}
function tone(bus,midi,time,duration,peak,type='sine',attack=.012,isMusic=false){
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;osc.frequency.value=note(midi);
 const g=gain.gain;g.setValueAtTime(.0001,time);g.exponentialRampToValueAtTime(peak,time+attack);
 g.exponentialRampToValueAtTime(.0001,time+duration);
 osc.connect(gain);gain.connect(bus);
 if(isMusic)voices.add(osc);
 osc.onended=()=>{if(isMusic)voices.delete(osc);osc.disconnect();gain.disconnect();};
 osc.start(time);osc.stop(time+duration+.015);
}
const motifs=[
 [48,55,60,64,67,64,62,60], // C major
 [45,52,57,60,64,60,59,57], // A minor
 [41,48,53,57,60,57,55,53], // F major
 [43,50,55,59,62,59,57,55]  // G major
];
const beat=.58;
function fillMusic(){
 if(!ctx||ctx.state!=='running'||!prefs.music||!prefs.musicVolume||document.hidden){stopMusic();return;}
 if(nextTime<ctx.currentTime+.04)nextTime=ctx.currentTime+.06;
 while(nextTime<ctx.currentTime+.35){
  const motif=motifs[Math.floor(step/8)%motifs.length],i=step%8;
  tone(musicBus,motif[i]+12,nextTime,1.8,i%2?.025:.035,'sine',.045,true);
  if(i===0||i===4){
   tone(musicBus,motif[0],nextTime,2.55,.035,'sine',.35,true);
   tone(musicBus,motif[1],nextTime,2.55,.018,'triangle',.48,true);
  }
  step=(step+1)%32;nextTime+=beat;
 }
}
function startMusic(){
 if(timer!==null||!unlocked||!ctx||ctx.state!=='running'||document.hidden||!prefs.music||!prefs.musicVolume)return;
 nextTime=ctx.currentTime+.15;fillMusic();timer=setInterval(fillMusic,140);
}
function stopMusic(){
 if(timer!==null){clearInterval(timer);timer=null;}
 for(const osc of voices){try{osc.stop();}catch{}}
 voices.clear();
}
function set(name,value){
 if(name==='effects'||name==='music')prefs[name]=!!value;
 else if(name==='effectsVolume'||name==='musicVolume')prefs[name]=Math.min(100,Math.max(0,Number(value)||0));
 else return;
 persist();apply();
 if((prefs.effects||prefs.music)&&!document.hidden)unlock();
}
const sfx={
 click:[[76,0,.10,.085]], select:[[79,0,.14,.10]],
 merge:[[72,0,.23,.11],[76,.045,.25,.06],[79,.095,.30,.045]],
 vanish:[[72,0,.18,.07],[79,.055,.24,.075],[84,.12,.32,.055]],
 win:[[72,0,.4,.09],[76,.09,.42,.075],[79,.18,.5,.07],[84,.28,.65,.06]],
 loss:[[67,0,.26,.07],[64,.10,.35,.06]],
 undo:[[72,0,.11,.06],[67,.065,.17,.065]],
 hint:[[79,0,.12,.065],[83,.085,.18,.07]]
};
function play(kind){
 if(!prefs.effects||!prefs.effectsVolume||!unlocked||!ctx||document.hidden)return;
 if(ctx.state!=='running')return;
 const t=ctx.currentTime+.008;
 for(const [m,delay,duration,peak] of sfx[kind]||sfx.click)tone(fxBus,m,t+delay,duration,peak);
}
document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('keydown',e=>{if(!e.repeat)unlock();},true);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopMusic();if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{});}
 else if(unlocked)unlock();
});
window.EchoAudio={get settings(){return {...prefs};},set,play};
})();
