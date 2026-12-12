((O)=>{
 'use strict';
 const {place,$}=O.UI;
 const T={
  day:'#ffd15c',night:'#c5caff',white:'#fffdf1',bright:'#ffedab',deep:'#164239',sunInk:'#743d15',
  low:'#082e29',stem:'#5b9b56',vine:'#96c075',blue:'#b5f4ee',drop:'#68ebed',
  foot:'#09261e5c',shade:'#12232240',gold:'#e88716',lilac:'#7065cb',green:'#306d55',glint:'#fcf2bb',
  dark:'#0d332f',inactive:'#214c40',ghost:'#3b7766',pollen:'#f3f9c0',
  facets:['#244b1b08','#06496950','#6c282942','#0c295c73','#3b244860','#051447a1'],
  mobile:44,pad:12,edge:8,caption:12,label:16,score:24,unit:112,beesize:132,land:500
 };
 const TAU=Math.PI*2,min=Math.min,max=Math.max,abs=Math.abs,cos=Math.cos,sin=Math.sin;
 const clip=(x,a=0,b=1)=>min(b,max(a,x)),out=t=>1-(1-clip(t))**3,curve=t=>.5-.5*cos(Math.PI*clip(t));
 const aC=[T.day,T.night],flowers=['sun','moon'];
 const art={},wood=$('wood'),land=wood.getContext('2d',{alpha:false}),play=$('play'),pen=play.getContext('2d');
 let D=null,dirty=true;
 for(let k of ['canopy','bud','ready','sun','moon','crown','pip','plum']){
  const img=$('fig-'+k);
  if(img.complete&&img.naturalWidth)art[k]=img;
  else img.addEventListener('load',()=>{art[k]=img;dirty=true},{once:true});
 }
 function pic(c,k,x,y,w,h=w,angle=0){
  if(!art[k]){
   if(k==='canopy'||k==='crown')return;
   circle(c,x,y,w*.397,k==='sun'||k==='pip'?T.day:k==='moon'||k==='plum'?T.night:k==='bud'?T.deep:T.white);return;
  }
  if(angle){c.save();c.translate(x,y);c.rotate(angle);c.drawImage(art[k],-w/2,-h/2,w,h);c.restore()}
  else c.drawImage(art[k],x-w/2,y-h/2,w,h);
 }
 function line(c,a,b,w,col){
  c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
 }
 function circle(c,x,y,r,col,stroke=0,ry=r){
  if(r<=0||ry<=0)return;
  c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);
  if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 function spark(c,x,y,size,col,a=0){
  c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,-size);
  for(let j=0;j<4;j++){c.quadraticCurveTo(size*.12,-size*.12,size,0);c.rotate(Math.PI*.5)}
  c.closePath();c.fillStyle=col;c.fill();c.restore();
 }
 function drop(c,x,y,r,color){
  c.save();c.translate(x,y);c.beginPath();c.moveTo(0,-r*1.62);
  c.bezierCurveTo(-r*.55,-r*.83,-r,-r*.24,-r,r*.08);c.arc(0,r*.08,r,Math.PI,0,true);c.bezierCurveTo(r,-r*.22,r*.49,-r*.95,0,-r*1.62);
  c.fillStyle=color;c.fill();c.strokeStyle=T.white;c.lineWidth=max(1,r*.155);c.stroke();
  circle(c,-.34*r,-.16*r,.21*r,T.white);c.restore();
 }
 function num(c,t,x,y,h,color,outline=0){
  c.save();c.font='800 '+h+'px ui-rounded, system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';
  if(outline){c.lineJoin='round';c.strokeStyle=T.dark;c.lineWidth=outline;c.strokeText(t,x,y+.024*h)}
  c.fillStyle=color;c.fillText(t,x,y+.024*h);c.restore();
 }
 function layout(s){
  const r=play.getBoundingClientRect(),css=getComputedStyle($('safe')),px=k=>parseFloat(css['padding'+k])||0;
  const l=px('Left'),u=px('Top'),w=r.width-l-px('Right'),h=r.height-u-px('Bottom');
  const wide=w>=T.land&&w>h*1.23;
  const dp=min(window.devicePixelRatio||1,2,Math.sqrt(4000000/(max(1,r.width*r.height))));
  for(const c of [land,pen]){
   c.canvas.width=Math.round(dp*r.width);c.canvas.height=Math.round(dp*r.height);
   c.setTransform(dp,0,0,dp,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
  }
  const g=s.g,cx=l+w*.5,q=wide?max(106,min(w*.19,208)):0;
  const bs=wide?min(T.beesize,h*.27,q*.78):clip(min(w*.29,h*.146),56,T.beesize);
  const by=wide?u+h*.33:u+max(50+bs*.48,h*.153);
  const sy=wide?u+h*.57:by,ax=wide?[l+q*.53,l+w-q*.53]:[cx-min(w*.34,170),cx+min(w*.34,170)];
  const sx=wide?ax:[cx-min(w*.118,64),cx+min(w*.118,64)];
  const headY=u+T.mobile*.5+T.edge,pbar=by+bs*.47+11;
  const yt=wide?u+T.edge:pbar+T.pad;
  const yb=u+h-(wide?68:max(98,min(137,h*.166)));
  const xx=g.x.map((x,k)=>wide?-g.y[k]*Math.sqrt(.75):x),yy=g.y.map((y,k)=>wide?g.x[k]:y*Math.sqrt(.75));
  const d=max(8,min(T.unit,(w-(wide?q*2:16))/(max(...xx)-min(...xx)+1.02),(yb-yt)/(max(...yy)-min(...yy)+1.03)));
  const cy=(yt+yb)/2,pos=xx.map((v,i)=>[cx+v*d,cy+yy[i]*d]);
  D={l,u,w,h,dp,W:r.width,H:r.height,wide,bs,by,sy,ax,sx,cx,pbar,d,cy,pos,q};
  place('dayScore',sx[0],sy);place('nightScore',sx[1],sy);
  const buttonEdge=T.edge+T.mobile/2,fy=wide?u+h-buttonEdge:u+h-min(78,max(48,h*.093));
  place('help',wide?l+w-buttonEdge-T.mobile-T.edge:l+buttonEdge,headY);place('mute',l+w-buttonEdge,headY);
  place('atlas',wide?l+68:cx,headY);$('atlas').classList.toggle('compact',wide||w<340);
  const ext=min(w*.5-buttonEdge,wide?260:205);
  place('undo',wide&&s.phase==='done'?l+buttonEdge:cx-ext,s.phase==='done'&&!wide?u+h-buttonEdge:fy);place('again',cx+ext,fy);
  if(wide){
   place('rematch',l+q*.5+42,fy);place('next',l+w-q*.5-8,fy);
   $('rematch').style.setProperty('--wide','84px');$('next').style.setProperty('--wide','96px');
  }else{
   let v=min(132,Math.floor((w-88)/2));place('rematch',cx+26-v/2-4,u+h-buttonEdge);place('next',cx+26+v/2+4,u+h-buttonEdge);
   for(let id of ['rematch','next'])$(id).style.setProperty('--wide',v+'px');
  }
  const end=s.phase==='done';
  const room=wide?(end?w-2*q-92:w-2*T.mobile-64):end?w-24:2*ext-56;
  $('notice').style.setProperty('--space',max(108,room)+'px');
  $('notice').classList.toggle('tiny',room<196);$('notice').classList.toggle('finish',end);
  place('notice',cx,wide?fy:end?u+h-78:fy);
  dirty=true;return D;
 }
 function hit(x,y){
  let distance=max(T.mobile/2,D.d*.486),found=-1;
  D.pos.forEach(([i,j],k)=>{let r=Math.hypot(x-i,y-j);if(r<=distance){found=k;distance=r}});
  return found;
 }
 function woodwork(s){
  const {W,H,w,h,cx,cy,d,wide,pos}=D,g=s.g,c=land;
  c.fillStyle=T.green;c.fillRect(0,0,W,H);
  if(art.canopy){
   if(wide){c.save();c.translate(W,0);c.rotate(Math.PI*.5);c.drawImage(art.canopy,0,0,H,W);c.restore()}
   else c.drawImage(art.canopy,0,0,W,H);
  }
  c.fillStyle=T.facets[s.id];c.fillRect(0,0,W,H);
  // Hand-made trellis. The visible links are the complete rule graph, including cut-outs.
  const paths=[];
  for(let i=0;i<g.n;i++)for(let k of g.neighbors[i])if(k>i)paths.push([pos[i],pos[k]]);
  for(let [z,color,width] of [[.052,T.foot,.123],[.008,T.low,.108],[0,T.stem,.078],[-.014,T.vine,.026]]){
   for(const [a,b] of paths)line(c,[a[0],a[1]+z*d],[b[0],b[1]+z*d],width*d,color);
  }
  for(const [x,y] of pos){
   circle(c,x+.034*d,y+.096*d,.4*d,T.shade,0,.357*d);
   circle(c,x+.017*d,y+.059*d,.39*d,T.foot,0,.368*d);
   circle(c,x,y,.344*d,T.dark);
  }
  dirty=false;
 }
 function score(s){
  const {w,h,wide,cx,ax,sx,sy,by,bs,pbar,d,q,cy}=D,c=pen;
  const live=s.phase==='done'?(s.score[0]>s.score[1]?0:s.score[1]>s.score[0]?1:-1):s.side;
  for(let i=0;i<2;i++){
   const hot=live===i,t=s.now*.0028+i*1.6;
   const b=bs*(hot?1:.887),x=ax[i],y=by+(s.reduced?0:sin(t)*b*.028);
   c.globalAlpha=.64;circle(c,x,by+b*.425,b*.29,T.foot,0,b*.063);c.globalAlpha=1;
   pic(c,i?'plum':'pip',x+(i?-.042:.042)*b,y,b,b,s.reduced?0:sin(t*.86)*.053);
   if(hot&&s.phase==='done'&&(s.earned||live===1))pic(c,'crown',x,y-.432*b,.37*b);
   if(!wide){
    circle(c,sx[i],sy,max(28,.279*bs),hot?T.foot:T.shade);
    if(hot)circle(c,sx[i],sy,max(29,.288*bs),aC[i],1.7);
   }else if(hot)line(c,[sx[i]-19,sy+27],[sx[i]+19,sy+27],3,aC[i]);
  }
  if(s.preview){
   for(let i=0;i<2;i++){
    const x=wide?sx[i]:ax[i],y=wide?sy+45:by+bs*.34;
    num(c,(i?'≤':'+')+(i?s.preview.reply:s.preview.gain),x,y,T.label,aC[i],4);
   }
  }
  if(!wide){
   for(let v of [-1,1])circle(c,cx,sy+v*5,2.1,T.white);
   const length=min(312,w*.67),start=cx-length/2;
   line(c,[start,pbar],[start+length,pbar],11,T.foot);
   line(c,[start,pbar],[start+length,pbar],6,T.ghost);
   if(s.score[0])line(c,[start,pbar],[start+s.score[0]/s.g.full*length,pbar],6,T.day);
   if(s.score[1])line(c,[start+length,pbar],[start+length*(1-s.score[1]/s.g.full),pbar],6,T.night);
   circle(c,cx,pbar,4.52,T.deep);circle(c,cx,pbar,2.5,T.white);
  }
 }
 function flecks(s){
  const c=pen,{pos,d,wide,W,H,cx,cy,ax,sx,sy}=D;
  if(!s.reduced){
   for(let k=0;k<17;k++){
    let t=s.now*.00033+k*4.32,x=W*(.5+.448*sin(.43*t+k*9.14)),y=H*(.5+.47*cos(t*.26-k*3.13));
    c.globalAlpha=.15+.44*(.5+.5*cos(t*2));circle(c,x,y,1.2+sin(t)*.68,T.pollen);
   }c.globalAlpha=1;
  }
  for(let e of s.bursts){
   const dt=s.now-e.t,[x,y]=pos[e.k],u=clip(dt/530),a=aC[e.b];
   if(!s.reduced&&dt<530){
    for(let i=0;i<7;i++){
     let j=e.k*.96+TAU*(i/7),v=(i%2===0?.64:.85)*d*out(u);
     c.globalAlpha=1-curve(u);
     spark(c,x+v*cos(j),y+v*sin(j)+d*u*u*.23,(.056+i%2*.028)*d*(1-.62*u),i%3?a:T.white,u*2);
    }
    c.globalAlpha=1;
   }
   if(dt>90&&dt<670&&!s.reduced){
    let m=curve((dt-90)/580),xx=x+(sx[e.b]-x)*m,yy=y+(sy-y)*m-sin(m*Math.PI)*d*.51;
    c.globalAlpha=clip((1-m)*6);circle(c,xx,yy,5.3,T.low);circle(c,xx,yy,4.4,a);circle(c,xx-1,yy-1.3,1.45,T.white);c.globalAlpha=1;
   }
   if(dt<500){
    c.globalAlpha=clip((1-u)*3);num(c,'+'+e.g,x,y-.34*d-out(u)*d*.29,T.label,a,3.3);c.globalAlpha=1;
   }
  }
  if(s.phase==='done'&&s.win>0&&!s.reduced&&s.now-s.release<2700){
   const dt=(s.now-s.release)/2700;
   for(let i=0;i<38;i++){
    let u=clip((dt-.012*(i%12))*1.35);
    if(u<=0||u>=1)continue;
    let x=cx+W*.42*sin(i*28.41)*out(u)+18*sin(i+u*6),y=H*1.01-(.54+.64*(i%9)/8)*H*4*u*(1-u);
    c.globalAlpha=min(1,(1-u)*4);spark(c,x,y,3+i%6,i%4?T.day:T.white,i+u*8);
   }c.globalAlpha=1;
  }
 }
 function draw(s){
  if(!D||D.pos.length!==s.g.n)layout(s);
  if(dirty)woodwork(s);
  const {d,W,H,pos,wide,cx,cy,ax,by}=D,c=pen;
  c.clearRect(0,0,W,H);
  const live=s.phase==='play',plan=s.phase==='plan',preview=s.preview,root=preview?.k??(plan?s.trace.k:-1);
  const u=s.reduced?.5:.5+.5*sin(s.now*.005);
  score(s);
  if(preview){
   for(let wave of preview.waves)for(let [from,to] of wave.lines)if(from!==-1){
    line(c,pos[from],pos[to],d*.089,T.day);line(c,pos[from],pos[to],d*.035,T.bright);
   }
  }
  const first=s.g.costs.findIndex(v=>v===1);
  for(let [k,[x,y]] of pos.entries()){
   const cost=s.costs[k],side=s.own[k],gold=s.g.weight[k]===3;
   const wt=s.now-s.jolt[k],pop=!s.reduced&&wt<365?sin(wt*.0165)*Math.exp(-wt/137):0;
   const isRoot=k===root,change=preview&&cost&&preview.next[k]!==cost,proj=change&&preview.next[k]===0;
   const hovering=live&&k===s.hover&&cost&&root===-1;
   const scale=1+(cost?.12:.24)*pop-(isRoot&&!plan?.048:0)+(hovering?.035:0);
   const base=d*scale*(cost===1?1:cost?.958:1.018),yy=y-pop*d*.045;
   if(proj||isRoot||hovering){
    circle(c,x,yy,d*(.47+.008*u),plan?T.night:hovering?T.white:T.day,isRoot?4:2.5);
    if(isRoot)circle(c,x,yy,d*.418,plan?T.lilac:T.gold,3.1);
   }
   const flex=s.reduced?0:cost===1?.038*sin(s.now*.002+k*13):pop*.106;
   pic(c,cost?(cost===1?'ready':'bud'):flowers[side],x,yy,base,base,flex);
   if(gold){
    circle(c,x,yy-base*.365,base*.145,T.sunInk);
    pic(c,'crown',x,yy-base*.379,base*.429);
   }
   if(cost){
    const hi=cost===1,fg=hi?T.sunInk:T.white;
    num(c,cost,x,yy,d<58?T.label:d<78?T.score-4:T.score,fg);

    if(change&&!proj){
     const bx=x+base*.233,by=yy+base*.238;
     circle(c,bx,by,min(12,base*.175),T.day);
     num(c,preview.next[k],bx,by,T.caption,T.deep);
    }
    if(proj&&!isRoot){
     const bx=x+base*.245,by=yy+base*.238;circle(c,bx,by,base*.142,T.deep);
     pic(c,'sun',bx,by,base*.30);
    }
    if(hi&&live&&!preview&&!s.reduced&&((k*13+Math.floor(s.now/1300))%6===0)){
     spark(c,x-.264*d,yy-.236*d,d*.083*u,T.white,u*.6);
    }
   }
  }
  // The very first dewdrop points at a real move; there is no title screen or tutorial lock.
  if(live&&!preview&&s.steps===0&&s.id===0&&s.now-s.born<8700&&first>=0){
   const [x,y]=pos[first];drop(c,x-.305*d,y-d*(.299+.086*u),clip(.099*d,5.6,10),T.drop);
  }
  if(isFinite(root)&&root>=0){
   const [x,y]=pos[root];
   drop(c,x,y-d*(.41+.045*u),clip(.117*d,6.5,12),plan?T.lilac:T.drop);
  }
  if(s.phase==='wet'){
   const wave=s.trace.waves[s.w],prog=curve(s.elapsed/s.duration);
   for(let [from,to] of wave.lines){
    const [x,y]=pos[to],[a,b]=from>=0?pos[from]:[x,y-d*.61];
    const fx=a+(x-a)*prog,fy=b+(y-b)*prog-(s.reduced?0:sin(prog*Math.PI)*d*.16);
    const col=aC[s.side];
    if(from>=0){
     c.globalAlpha=.65;line(c,[a,b],[fx,fy],d*.066,col);c.globalAlpha=1;
     circle(c,fx,fy,max(4,d*.088),T.white);circle(c,fx,fy,max(2.5,d*.064),col);
    }else drop(c,fx,fy,d*.123,s.side?T.lilac:T.drop);
   }
  }
  if(s.lastHit>=0&&s.now-s.lastTime<790&&s.phase!=='done'&&!preview){
   const [x,y]=pos[s.lastHit];
   c.globalAlpha=clip((790-s.now+s.lastTime)/370);
   circle(c,x,y,d*.478,aC[s.lastSide],2.5);c.globalAlpha=1;
  }
  flecks(s);
 }
 O.view={draw,layout,hit,get coords(){return D}};
})(window.Orchard);
