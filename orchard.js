// 蜂花棋 · simultaneous waves. Values are the visible water still needed.
((exports) => {
  'use strict';
  function garden(rows, slots = [], gold = []) {
    let x = [], y = [];
    rows.forEach((r,j)=>{
      let row=typeof r==='number'?'*'.repeat(r):r;
      [...row].forEach((s,i)=>{if(s!=='-'){x.push(i-(row.length-1)*.5);y.push(j-(rows.length-1)*.5);}});
    });
    const n=x.length, neighbors=Array.from({length:n},()=>[]), weight=x.map((_,i)=>gold.includes(i)?3:1);
    for(let b=1;b<n;b++) for(let a=0;a<b;a++)
      if((x[a]-x[b])**2+.75*(y[a]-y[b])**2===1) {neighbors[a].push(b);neighbors[b].push(a);}
    const costs = typeof slots==='string'? [...slots].map(Number):slots;
    return {x,y,n,neighbors,weight,costs,full:weight.reduce((s,k)=>s+k,0)};
  }
  function water(g,costs,k,trace=false) {
    if(!(costs[k]>0))return null;
    const next=costs.slice(), waves=trace?[]:null;
    let by=[-1], heads=[k], gain=0, count=0;
    while(heads.length){
      const open=[],lines=trace?[]:null;
      for(let i=0;i<heads.length;i++){
        const id=heads[i];if(next[id]>0){
          if(trace)lines.push([by[i],id,next[id]-1]);
          if(--next[id]===0){open.push(id);gain+=g.weight[id];count++;}
        }
      }
      if(trace)waves.push({lines,open});
      by=[];heads=[];
      for(let i of open) for(let j of g.neighbors[i])if(next[j]){by.push(i);heads.push(j);}
    }
    return {k,next,gain,count,waves};
  }
  function options(g,s) {
    const moves=[];
    for(let k=0;k<s.length;k++)if(s[k])moves.push(water(g,s,k));
    return moves;
  }
  function maxNow(g,s) {
    let best=0;
    for(let k=0;k<s.length;k++)if(s[k]===1)best=Math.max(best,water(g,s,k).gain);
    return best;
  }
  // A shallow, public-information opponent; tie-breaking remains stable across a rematch.
  function rank(g,s,style) {
    const moves=options(g,s);
    for(let a of moves){
      let exposure=0;
      if(style===1 || !a.gain) exposure=maxNow(g,a.next);
      if(style===2){
        exposure=-100;
        for(let b of options(g,a.next)){
          const value=b.gain-.88*maxNow(g,b.next);
          if(value>exposure) exposure=value;
        }
        if(exposure===-100) exposure=0;
      }
      let border=0;
      for(let j of g.neighbors[a.k]) if(s[j]) border++;
      const bias=style===0?(-.013*a.k):style===1?(-.006*border+.004*g.weight[a.k]+.0001*a.k):.0013*border-.00003*a.k;
      a.value=a.gain-(style===0?.55:style===1?.94:.99)*exposure+bias;
    }
    return moves.sort((a,b)=>b.value-a.value);
  }
  Object.assign(exports,{garden,water,options,maxNow,rank});
})(typeof module==='object'?module.exports:(window.Orchard={}));
