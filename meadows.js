// Hand-selected openings, no private random rolls. The moon player sees exactly this board.
((O)=>{
  O.meadows=[
    ['雏菊坡',[3,4,3,4,3],                 '13115413441341311',[],0,12],
    ['圆月池',[3,4,'**-**',4,3],           '332123324231234211',[3,14],1,14],
    ['蝴蝶谷',[2,3,'*--*',5,'*--*',3,2],   '2132233131211133213',[9],1,14],
    ['晴雨巷',[2,3,4,3,4,3,2],             '123221453241325325331',[0,10,20],2,15],
    ['双星屿',[3,4,5,'*--*',5,4,3],         '33145311124244144421534311',[2,7,18,23],2,20],
    ['满庭芳',[3,4,5,4,5,4,3],             '1212342344224424344513331142',[3,10,12,15,17,24],2,23]
  ].map(([name,rows,s,gold,style,target])=>Object.assign(O.garden(rows,s,gold),{name,style,target}));
})(typeof module==='object'?(module.exports=require('./orchard')):window.Orchard);
