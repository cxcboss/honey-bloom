((O)=>{
 'use strict';
 const {UI,sound,save,view,water,maxNow,rank,meadows}=O;
 const {$,button,label,tip}=UI,play=$('play'),notice=$('notice'),sheet=$('sheet'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const sides=[$('dayScore'),$('nightScore')],modes=['月豆偏爱眼前高分。','月豆会防下一手连开。','月豆会看三手棋。'];
 const statsTitle=i=>('0'+(i+1))+'  '+meadows[i].name;
 const hasWon=i=>save.book[i].high>meadows[i].full*.5;
 const crown=i=>save.book[i].clean>=meadows[i].target;
 let s,clock=0,last=0,lastDraw=0,drag=null,modal='',blocked=false,busyUntil=0;
 const fingers=new Set();

 function say(a,b='',blue=false){
  let [h,l]=notice.children;
  if(h.textContent!==a)h.textContent=a;
  if(l.textContent!==b)l.textContent=b;
  notice.classList.toggle('night',blue);
 }
 function update(){
  const done=s.phase==='done',live=s.phase==='play',h=s.preview,i=s.id,g=s.g,t=s.trace;
  play.toggleAttribute('data-busy',!(live||done));
  $('undo').disabled=!(s.undo.length&&(live||done));$('again').hidden=done;
  $('rematch').hidden=$('next').hidden=!done;
  for(let b=0;b<2;b++){
   const box=sides[b],v=box.querySelector('strong');
   box.toggleAttribute('data-lit',done?s.score[b]>s.score[1-b]:s.side===b);
   if(v.textContent!==String(s.score[b])){
    v.textContent=s.score[b];box.classList.remove('boop');requestAnimationFrame(()=>box.classList.add('boop'));
   }
  }
  if(done){
   const line=s.win>0?(s.earned?'摘得花冠':'你赢了'):s.win<0?'月豆胜':'平手';
   const best=s.earned?'连开 '+s.chain+' 朵':s.win<=0?'最长连开 '+s.chain+' 朵':
    s.used?'本局悔棋，未摘冠':'不悔棋得 '+g.target+' 分摘冠';
   if(view.coords.wide)say(line,!s.saved?'本局未存':best,s.win<0);
   else say(line+'  '+s.score.join(' : ')+'  ·  '+(!s.saved?'本局未存':best),'',s.win<0);
  }else if(h){
   const n=s.costs[h.k];
   say(h.gain?(h.count>1?'连开 '+h.count+' 朵':'开花')+'  +'+h.gain:'浇水  '+n+' → '+(n-1),
    h.next.some(Boolean)?'对方下手最多 +'+h.reply:'收官');
  }else if(live){
   if(drag!==null){say('松开取消');return;}
   if(s.steps===0){
    if(!i)say('你先手  ·  高分胜','点 1 开花，邻花 −1');
    else say('你先手  ·  皇冠花 3 分','按住预看，松手浇水');
   }else if(s.note&&s.now<s.noteUntil)say(s.note);
   else {
    const dry=!s.costs.includes(1);
    const wetBud=i===0&&s.steps===2&&s.score[0]>0&&s.costs.some(n=>n>1);
    const hint=wetBud?'点绿花苞，减 1 不加分':s.steps<5?'按住预看，移出取消':'还剩 '+(g.full-s.score[0]-s.score[1])+' 分';
    say('轮到你'+(dry&&!wetBud?'  ·  浇水减 1':''),hint);
   }
  }else if(s.phase==='plan')say('月豆落子','',true);
  else {
   const blue=s.side===1;
   let a=s.got?(s.group>1?'连开 '+s.group+' 朵':'开花')+'  +'+s.got:'浇水  −1';
   say((blue?'月豆':'你')+'  ·  '+a,t.gain&&s.got?'邻花 −1':'',blue);
  }
 }
 function reset(id,persist=true){
  stopGesture();const g=meadows[id];
  s={id,g,now:clock,born:clock,steps:0,side:0,phase:'play',costs:g.costs.slice(),own:new Array(g.n).fill(-1),score:[0,0],
    jolt:new Array(g.n).fill(-1000),bursts:[],preview:null,trace:null,undo:[],used:false,chain:0,
    reduced:reduce.matches,hover:-1,lastHit:-1,lastTime:-9999,lastSide:0};
  if(persist)save.put('garden',id);
  label($('atlas'),'选局 · '+statsTitle(id),'atlas',statsTitle(id));
  const next=id<meadows.length-1?'下一局':'选局';
  label($('next'),next,id<meadows.length-1?'next':'atlas',next);
  view.layout(s);update();view.draw(s);
 }
 function undo(){
  if((s.phase!=='play'&&s.phase!=='done')||!s.undo.length)return;
  stopGesture();sound.hush();sound.undo();
  const snap=s.undo.pop();Object.assign(s,snap);
  s.phase='play';s.side=0;s.used=true;s.trace=null;s.preview=null;s.bursts.length=0;s.jolt.fill(-1000);s.lastHit=-1;
  s.note='已悔棋';s.noteUntil=clock+700;
  view.layout(s);update();view.draw(s);
 }
 function preview(k,fromKeys=false){
  if(!s||s.phase!=='play')return;
  const valid=s.costs[k]>0;
  if((s.preview?.k??-1)===(valid?k:-1))return;
  const m=valid?water(s.g,s.costs,k,true):null;
  if(m){
   m.reply=maxNow(s.g,m.next);
   if(s.preview)sound.over();else sound.aim();
   if(fromKeys)s.keys=k;
  }
  s.preview=m;update();view.draw(s);
 }
 function plan(k,side){
  const m=water(s.g,s.costs,k,true);
  if(!m)return;
  if(side===0){
   const {steps,chain}=s;
   s.undo.push({score:s.score.slice(),own:s.own.slice(),costs:s.costs.slice(),chain,steps});
  }
  s.side=side;s.trace=m;s.preview=null;s.w=0;s.elapsed=0;s.got=0;s.group=0;s.hover=-1;s.keys=-1;
  s.phase=side?'plan':'wet';s.duration=side?420:114;
  if(side)sound.tap();else{last=performance.now();monitor()}
  update();view.draw(s);
 }
 function arrive(){
  const b=s.side,t=s.trace,wave=t.waves[s.w];
  let ready=false,star=false;
  for(let [,id,n] of wave.lines){
   s.costs[id]=n;s.jolt[id]=s.now;
   if(n===1)ready=true;
   if(s.w===0){s.lastHit=id;s.lastTime=clock;s.lastSide=b}
  }
  if(wave.open.length){
   for(let k of wave.open){
    const points=s.g.weight[k];s.own[k]=b;s.score[b]+=points;s.got+=points;
    s.bursts.push({t:s.now,k,b,g:points});if(points===3)star=true;
   }
   sound.bloom(b,s.group,wave.open.length,star);
   s.group+=wave.open.length;
  }else if(ready)sound.ready();else sound.dry();
  s.w++;s.elapsed=0;
  if(s.w<t.waves.length)s.duration=s.reduced?110:s.w<3?218:176;
  else{s.phase='settle';s.duration=t.gain?(s.reduced?195:348):238}
  update();
 }
 function settle(){
  if(s.side===0)s.chain=Math.max(s.chain,s.group);
  s.steps++;s.elapsed=0;
  if(s.score[0]+s.score[1]===s.g.full){
   s.phase='done';s.release=s.now;
   s.win=Math.sign(s.score[0]-s.score[1]);
   s.earned=!s.used&&s.score[0]>=s.g.target;
   s.saved=save.record(s.id,s.score[0],!s.used);sound.done(s.win);
   view.layout(s);update();return;
  }
  if(!s.side){
   const chosen=rank(s.g,s.costs,s.g.style)[0];
   plan(chosen.k,1);
  }else{
   s.side=0;s.phase='play';s.trace=null;s.note=null;update();
  }
 }
 // A foreground-only backup for browsers whose first compositor frame stalls.
 // It never runs between turns or catches up time spent in a menu or background tab.
 let pulse=0;
 function monitor(){
  if(!pulse&&s&&['plan','wet','settle'].includes(s.phase)&&!document.hidden&&!sheet.open){
   pulse=setTimeout(()=>{
    pulse=0;const now=performance.now();
    if(now-last>49&&['plan','wet','settle'].includes(s.phase))tick(now);
    monitor();
   },60);
  }
 }
 function animate(){
  requestAnimationFrame(animate);tick(performance.now());
 }
 function tick(time){
  const dt=last?Math.min(67,time-last):0;last=time;
  if(document.hidden||!s||sheet.open)return;
  s.now=clock+=dt;
  while(s.bursts.length&&clock-s.bursts[0].t>780)s.bursts.shift();
  if(['plan','wet','settle'].includes(s.phase)){
   s.elapsed+=dt;
   if(s.elapsed>=s.duration){
    if(s.phase==='plan'){s.phase='wet';s.elapsed=0;s.duration=157;update()}
    else if(s.phase==='wet')arrive();
    else settle();
   }
  }else if(s.note&&s.now>s.noteUntil){s.note=null;update()}
  const idle=(s.phase==='play'&&!s.preview&&s.bursts.length===0)||(s.phase==='done'&&clock-s.release>2870);
  if(idle&&time-lastDraw<(s.reduced?124:30))return;
  lastDraw=time;view.draw(s);
 }
 // Controls are shared native buttons. A modal pauses a wave instead of losing its remaining work.
 function show(kind,caption,origin){
  stopGesture();modal=kind;sound.tap();
  return UI.open(kind,caption,()=>{modal='';last=performance.now();monitor();update();view.draw(s)},origin);
 }
 function help(){
  show('rules','蜂花棋',$('help'));
  tip('pip','你是黄蜂，花开完比总分。');
  tip('bud','轮流浇水，花苞减 1。');
  tip('ready','到 0 开花，邻花也减 1。');
  tip('sun','连开的花都归落子方。');
  tip('crown','每朵 1 分，皇冠花 3 分。');
  tip('moon','按住预看，移出棋盘取消。');
  tip('plum',modes[s.g.style]);
 }
 function refreshCards(){
  if(modal!=='lots')return;
  for(let i=0;i<meadows.length;i++){
   const item=$('lot'+i);if(!item)continue;
   const best=save.book[i].high;
   const detail=best?'最佳 '+best:'未挑战';
   const earned=crown(i);
   item.toggleAttribute('data-crown',earned);
   item.querySelector('small').textContent=detail;
   item.setAttribute('aria-label',statsTitle(i)+'，'+detail+'，'+(earned?'已摘冠':hasWon(i)?'胜过，未摘冠':'未摘冠')+'，不悔棋 '+meadows[i].target+' 分摘冠');
  }
 }
 function gallery(){
  const {body}=show('lots','花园选局',$('atlas'));save.sync();
  meadows.forEach((g,i)=>{
   const b=button('lot'+i,statsTitle(i),'',()=>{
    UI.close();
    if(s.id!==i||s.phase==='done'){sound.aim();reset(i)}
   },statsTitle(i),'ghost',body);
   b.classList.add('lot');b.setAttribute('aria-current',String(i===s.id));
   const seal=document.createElement('span'),target=document.createElement('b');
   seal.className='seal';seal.setAttribute('aria-hidden','true');seal.innerHTML=UI.svg('crown');
   UI.art(seal,'crown');target.textContent=g.target;seal.append(target);
   b.prepend(seal);b.append(document.createElement('small'));
  });
  const foot=sheet.querySelector('footer');foot.textContent='不悔棋达标摘冠';refreshCards();
 }
 function restart(){
  if(s.phase==='done'||(!s.steps&&s.phase==='play')){sound.tap();reset(s.id);return;}
  const {foot}=show('restart','重新开局？',$('again'));
  button('back','继续','',()=>UI.close(),'继续','ghost',foot);
  button('yes','重开','',()=>{UI.close();sound.tap();reset(s.id)},'重开','primary',foot);
 }
 function syncMute(){
  label($('mute'),sound.silent?'打开声音':'静音',sound.silent?'off':'on');
  $('mute').setAttribute('aria-pressed',String(sound.silent));
 }
 O.onbook=()=>{syncMute();refreshCards()};
 function bind(id,name,icon,action,text='',variant='ghost'){
  button(id,name,icon,e=>{
   if(!s)mount();
   if(!s||sheet.open||blocked||performance.now()<busyUntil)return;
   sound.start();action(e);
  },text,variant);
 }
 bind('help','规则','help',help);bind('atlas','选局','atlas',gallery);
 bind('mute','静音','on',()=>{sound.set(!sound.silent);syncMute()});syncMute();
 bind('again','重开','again',restart);bind('undo','悔棋','undo',undo);
 bind('rematch','再来','',restart,'再来','secondary');
 bind('next','下一局','next',()=>{
  if(s.id===meadows.length-1)gallery();else {sound.aim();reset(s.id+1)}
 },'下一局','primary');
 // Releasing elsewhere, pinch, loss of capture or focus never commits a move.
 function stopGesture(){
  const id=drag;drag=null;
  if(id!==null&&play.hasPointerCapture(id))try{play.releasePointerCapture(id)}catch{}
  if(s){s.preview=null;s.hover=-1;s.keys=-1;}
 }
 function abort(){
  const active=drag!==null||s?.preview;
  stopGesture();
  if(active&&s){sound.cancel();update();view.draw(s)}
 }
 function clearInput(){abort();fingers.clear();blocked=false}
 document.addEventListener('pointerdown',e=>{
  fingers.add(e.pointerId);
  if(fingers.size>1){blocked=true;abort()}
 },true);
 function retire(e){
  fingers.delete(e.pointerId);
  if(!fingers.size&&blocked){blocked=false;busyUntil=performance.now()+172;}
 }
 window.addEventListener('pointerup',retire,true);
 window.addEventListener('pointercancel',retire,true);
 function at(e){return view.hit(e.clientX,e.clientY)}
 play.addEventListener('pointerdown',e=>{
  if(!s||!e.isPrimary||blocked||e.button!==0||s.phase!=='play'||sheet.open)return;
  sound.start();let k=at(e);
  if(!(s.costs[k]>0)){
   if(k>=0){s.jolt[k]=clock;sound.dry()}
   return;
  }
  e.preventDefault();drag=e.pointerId;s.hover=-1;
  try{play.setPointerCapture(drag)}catch{drag=null;return}
  preview(k);
 });
 play.addEventListener('pointermove',e=>{
  if(!s)return;
  if(e.pointerId===drag)preview(at(e));
  else if(e.pointerType==='mouse'&&!blocked&&drag===null&&s.phase==='play'){
   const k=at(e);s.hover=k;play.style.cursor=s.costs[k]?'pointer':'default';
  }
 });
 play.addEventListener('pointerleave',()=>{if(s)s.hover=-1});
 play.addEventListener('pointerup',e=>{
  if(e.pointerId!==drag)return;
  const k=at(e);
  if(!blocked&&s.phase==='play'&&s.costs[k]>0&&s.preview?.k===k){
   sound.start();stopGesture();plan(k,0);
  }else abort();
 });
 for(const event of ['lostpointercapture','pointercancel'])play.addEventListener(event,e=>{if(e.pointerId===drag)abort()});
 window.addEventListener('blur',clearInput);
 window.addEventListener('pagehide',()=>{clearInput();sound.hush()});
 window.addEventListener('pageshow',()=>{save.sync();syncMute();last=0});
 document.addEventListener('visibilitychange',()=>{
  clearInput();last=0;
  if(document.hidden)sound.hush();else {save.sync();syncMute();refreshCards();monitor()}
 });
 window.addEventListener('resize',()=>{
  clearInput();if(s){view.layout(s);update();view.draw(s)}
 });
 window.addEventListener('keydown',e=>{
  if(!s||sheet.open||e.isComposing||e.altKey||e.metaKey||e.ctrlKey||blocked)return;
  if(e.key==='Escape'){abort();return}
  if(s.phase!=='play'||drag!==null)return;
  const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(dirs[e.key]){
   e.preventDefault();sound.start();play.focus({preventScroll:true});
   let k=s.preview?.k??-1,idx=-1,dist=1e6,ps=view.coords.pos;
   if(k<0)idx=s.costs.findIndex(Boolean);
   else{
    const [a,b]=dirs[e.key];
    for(let [j,[x,y]] of ps.entries()){
     if(!s.costs[j]||j===k)continue;
     const dx=x-ps[k][0],dy=y-ps[k][1],dot=dx*a+dy*b;
     const v=dot+Math.abs(dx*b-dy*a)*1.65;
     if(dot>.001&&v<dist){dist=v;idx=j}
    }
   }
   if(idx>=0)preview(idx,true);
  }else if((e.key==='Enter'||e.key===' ')&&e.target===play&&!e.repeat){
   e.preventDefault();sound.start();
   if(s.preview)plan(s.preview.k,0);else preview(s.costs.findIndex(Boolean),true);
  }
 });
 play.addEventListener('blur',()=>{if(drag===null&&s?.preview)abort()});
 const initial=Number(save.read('garden'));
 // Warm WebKit loads can finish every image before CSS. Never size a board from
 // the default 300 x 150 canvas box: writing its backing size then changes that box.
 function mount(){
  if(s||getComputedStyle(play).position!=='absolute')return;
  reset(Number.isInteger(initial)&&meadows[initial]?initial:0,false);
  requestAnimationFrame(animate);
 }
 function fit(){
  if(!s){mount();return}
  const box=play.getBoundingClientRect(),d=view.coords;
  if(box.width&&box.height&&(d.W!==box.width||d.H!==box.height)){
   clearInput();view.layout(s);update();view.draw(s);
  }
 }
 window.addEventListener('load',fit,{once:true});
 if(document.readyState==='complete'||[...document.images].every(img=>img.complete))mount();
 if(!s){
  setTimeout(mount,500);
  play.addEventListener('pointerdown',mount,{capture:true,once:true});
 }
 if('ResizeObserver' in window)new ResizeObserver(()=>{if(s)fit()}).observe(play);
})(window.Orchard);
