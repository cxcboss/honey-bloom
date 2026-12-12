((O)=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const icon={
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 116 0c0 2-3 2-3 4m0 3h.01"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',
  atlas:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  on:'<path d="M3 9v6h4l5 4V5L7 9zM16 9q3 3 0 6m3-9q6 6 0 12"/>',
  off:'<path d="M3 9v6h4l5 4V5L7 9zM16 9l6 6m0-6l-6 6"/>',
  undo:'<path d="M9 4L3 10l6 6m-5-6h10a7 7 0 017 7v2"/>',
  again:'<path d="M4 11a8 8 0 118 9 8 8 0 01-7-4M4 4v7h7"/>',
  next:'<path d="M4 12h15m-6-6l6 6-6 6"/>',
  crown:'<path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2.1 9H5.1L3 7zm3 13h12"/>'
 };
 function svg(glyph){
  return glyph?'<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true" stroke="currentColor" stroke-width="2.25" fill="none" stroke-linecap="round" stroke-linejoin="round">'+icon[glyph]+'</svg>':'';
 }
 function label(b,name,glyph,txt=''){
  b.setAttribute('aria-label',name);b.classList.toggle('ico',!txt);
  b.innerHTML=svg(glyph);
  if(txt){let span=document.createElement('span');span.textContent=txt;b.append(span);}
 }
 function place(b,x,y){
  if(typeof b==='string')b=$(b);
  b.style.setProperty('--x',x+'px');b.style.setProperty('--y',y+'px');
 }
 function button(id,name,glyph,action,txt='',variant='ghost',parent=$('hud'),size='lg'){
  const b=document.createElement('button');b.type='button';
  if(id)b.id=id;b.dataset.variant=variant;b.dataset.size=size;
  label(b,name,glyph,txt);
  b.addEventListener('click',e=>{e.stopPropagation();if(!b.disabled)action(e);});parent.append(b);return b;
 }
 function art(parent,name){
  let i=document.createElement('img');i.alt='';i.draggable=false;i.src='./art/'+name+'.webp';parent.prepend(i);return i;
 }
 const d=$('sheet'),body=$('body'),foot=d.querySelector('footer');
 let activator=null,after=null,back=false;
 function close(){
  if(!d.open)return;
  d.close();activator?.focus({preventScroll:true});activator=null;const callback=after;after=null;callback?.();
 }
 function open(kind,title,onClose,origin=document.activeElement){
  if(d.open)return;
  activator=origin;after=onClose;
  $('caption').textContent=title;body.className=kind;body.replaceChildren();foot.replaceChildren();
  d.showModal();body.scrollTop=0;$('close').focus({preventScroll:true});
  return {body,foot};
 }
 function tip(image,txt){
  const row=document.createElement('div');row.className='tip';art(row,image);
  const span=document.createElement('span');span.textContent=txt;row.append(span);body.append(row);
 }
 button('close','关闭','close',close,'','ghost',d.querySelector('header'));
 d.addEventListener('pointerdown',e=>{back=e.target===d});
 d.addEventListener('click',e=>{e.stopPropagation();if(back&&e.target===d)close();back=false});
 d.addEventListener('cancel',e=>{e.preventDefault()});
 d.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
  if(e.key==='Tab'){
   const a=Array.from(d.querySelectorAll('button:not(:disabled)'));let k=a.indexOf(document.activeElement);
   e.preventDefault();a[(k+(e.shiftKey?-1:1)+a.length)%a.length].focus();
  }
 });
 O.UI={$,button,label,place,art,open,close,tip,svg};
})(window.Orchard);
