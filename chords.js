((O)=>{
 'use strict';
 const prefix='bee.bloom.v1.';
 const volatile=new Map();
 const validScore=(i,n)=>Number.isInteger(n)&&n>=0&&n<=O.meadows[i].full;
 const book=O.meadows.map(()=>({high:0,clean:0}));
 function merge(key,value){
  if(value!=='1')return;
  const match=/^record\.(\d+)\.(\d+)\.(0|1)$/.exec(key);
  if(!match)return;
  const [,m,s,c]=match,i=+m,n=+s;
  if(!book[i]||!validScore(i,n))return;
  book[i].high=Math.max(book[i].high,n);
  if(c==='1')book[i].clean=Math.max(book[i].clean,n);
 }
 function read(key){
  if(volatile.has(key))return volatile.get(key);
  try{const v=localStorage.getItem(prefix+key);if(v!==null)return v;}catch{}
  try{return sessionStorage.getItem(prefix+key);}catch{return null;}
 }
 function put(key,value){
  value=String(value);volatile.set(key,value);merge(key,value);
  try{localStorage.setItem(prefix+key,value);return true;}catch{
   try{sessionStorage.setItem(prefix+key,value);}catch{}return false;
  }
 }
 // Every score occupies a unique, bounded witness key. Stale tabs cannot replace a higher record.
 function sync(){
  for(const name of ['localStorage','sessionStorage'])try{
   const store=window[name];
   for(let j=0;j<store.length;j++){
    const k=store.key(j);if(k?.startsWith(prefix+'record.'))merge(k.slice(prefix.length),store.getItem(k));
   }
  }catch{}
 }
 sync();
 window.addEventListener('storage',e=>{
  if(!e.key?.startsWith(prefix))return;
  const key=e.key.slice(prefix.length);
  if(key==='silent'){volatile.delete('silent');O.sound.set(read('silent')==='1',false)}
  merge(key,e.newValue);O.onbook?.();
 });
 O.save={put,read,book,sync,record:(i,n,clean)=>validScore(i,n)&&put('record.'+i+'.'+n+'.'+(clean?1:0),1)};
 let ctx,bus,silent=read('silent')==='1';
 const alive=new Set();
 function start(){
  if(silent||document.hidden)return;
  try{
   if(!ctx){
    const Engine=window.AudioContext||window.webkitAudioContext;
    if(!Engine)return;
    ctx=new Engine({latencyHint:'interactive'});bus=ctx.createGain();bus.gain.value=.57;bus.connect(ctx.destination);
   }
   if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
  }catch{ctx=null;bus=null;}
 }
 function hush(){
  if(!ctx||!bus)return;
  const now=ctx.currentTime;
  for(const s of alive)try{s.stop(now+.01)}catch{}
  alive.clear();bus.gain.cancelScheduledValues(now);bus.gain.setTargetAtTime(0,now,.003);
 }
 function set(value,persist=true){
  silent=value;if(silent)hush();
  if(persist)put('silent',silent?1:0);
  if(!silent&&persist){start();note(783.99,.25,.15);}
 }
 function note(hz,duration,level,wait=0,type='sine',to=hz){
  if(!ctx||!bus||silent||document.hidden)return;
  const now=ctx.currentTime,t=now+wait;
  bus.gain.setTargetAtTime(.57,now,.006);
  const osc=ctx.createOscillator(),env=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(to,t+Math.min(.092,duration));
  env.gain.setValueAtTime(.00001,t);env.gain.linearRampToValueAtTime(level,t+.006);env.gain.exponentialRampToValueAtTime(.00001,t+duration);
  osc.connect(env);env.connect(bus);osc.start(t);osc.stop(t+duration+.01);alive.add(osc);
  osc.onended=()=>{alive.delete(osc);osc.disconnect();env.disconnect()};
 }
 function ring(hz,w=0,z=1){
  note(hz,.62,.142*z,w);note(2.014*hz,.19,.047*z,w+.005);note(hz*.5,.32,.071*z,w,'sine',hz*.5);
 }
 const ladder=[0,2,4,7,9,12,14,16,19,21,24];
 const fx={
  tap:()=>note(513,.12,.122,0,'sine',361),
  over:()=>note(416,.09,.066,0,'sine',540),
  aim:()=>note(293,.18,.136,0,'sine',587),
  dry:()=>{note(250,.11,.158,0,'triangle',154);note(521,.09,.05,.025,'sine',253)},
  ready:()=>{note(509,.127,.087,0,'sine',869);note(1120,.165,.033,.041)},
  cancel:()=>note(389,.14,.12,0,'sine',243),
  undo:()=>{note(958,.24,.14,0,'sine',553);note(462,.21,.13,.082,'sine',368)},
  bloom:(side,at,n,star)=>{
   const base=side?261.63:392; ring(base*2**(ladder[Math.min(at,9)]/12),0,1);
   if(n>1)ring(base*2**(ladder[Math.min(at+2,10)]/12),.075,.76);
   if(star){note(1568,.3,.058,.05);note(2093,.32,.045,.12)}
  },
  done:win=>{
   const notes=win===1?[392,493.88,587.33,783.99,987.77,1174.66]:win===0?[392,440,392]:[392,329.63,293.665,246.94];
   notes.forEach((h,i)=>ring(h,i*.101,.92));if(win===1)ring(587.33,.64,.76);
  }
 };
 O.sound={start,set,hush,get silent(){return silent},...fx};
})(window.Orchard);
