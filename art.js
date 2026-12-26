'use strict';
const $=s=>document.querySelector(s), world=$('#world'), main=world.getContext('2d');
let c=main;
const PI=Math.PI,TAU=2*PI,{sin,cos,abs,min,max,hypot}=Math;
const clamp=(x,l,h)=>max(l,min(h,x));
function push(x=0,y=0,s=1,a=0,sy=s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,sy)}
function pop(){c.restore()}
function paint(fill,stroke,w=2){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke()}
}
function oval(x,y,w,h,color,line,l,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);paint(color,line,l)}
function dot(x,y,r,color,line,w){oval(x,y,r,r,color,line,w)}
function box(x,y,w,h,r,col,stroke,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(col,stroke,l)}
function path(d,col,stroke,l){c.beginPath();let p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}if(stroke){c.lineWidth=l;c.lineCap=c.lineJoin='round';c.strokeStyle=stroke;c.stroke(p)}}
function line(x,y,X,Y,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,col,w)}
function grad(g,cols){cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
function v(y,h,...cols){return grad(c.createLinearGradient(0,y,0,h),cols)}
function glow(x,y,r,...cols){return grad(c.createRadialGradient(x,y,0,x,y,r),cols)}
function star(x,y,r,fill,edge,w=3,a=0){
 push(x,y,1,a);c.beginPath();
 for(let i=0;i<10;i++){let t=i*PI/5,rad=i%2?r*.57:r;c.lineTo(rad*sin(t),-rad*cos(t))}
 c.closePath();paint(fill,edge,w);pop()
}
function gold(x,y,r,a=0){
 push(x,y,r/30,a);
 star(0,2,27,'#f28618','#d77819',8);
 star(0,0,27,v(-26,22,'#fff785','#ffda18','#ffad09'),'#ffb311',6);
 star(0,-1,23,null,'#fff488',2.5);
 oval(-7,-9,6,2.4,'white',null,0,-.55);pop()
}
function shine(x,y,r,col='#fff'){push(x,y,r);path('M0 -1Q.12 -.12 .76 0Q.12 .12 0 1Q-.12 .12 -.76 0Q-.12 -.12 0 -1',col);pop()}
const skins=[
 ['嫩芽黄啾','#fff394','#ffcc28','#ff9729'],['桃桃兔','#fff6fe','#ffb4cf','#ee78a1'],
 ['泡泡鲨','#9deeff','#4fbcff','#2871cc'],['橘子狐','#ffdb84','#ff8535','#e35629'],
 ['团团熊猫','#ffffff','#f4f7ff','#acbbdb'],['葡萄喵','#eadcff','#b183fc','#8251d9'],
 ['西瓜仔','#bbff86','#57da78','#17987a'],['草莓糖','#ffb1b9','#ff5272','#dd3362'],
 ['可可熊','#ffe4ac','#cd8b57','#945329'],['小企鹅','#91aade','#3d598e','#243464']
];
skins.push(['樱花小鹿','#fff3dc','#f6b486','#cb8155'],['夏日蜜瓜','#e7ffbe','#79eebe','#22b5ae'],['枫糖松鼠','#ffe4ad','#cd7950','#923e25'],['冰雪精灵','#fff','#a9deff','#579aec'])
const ink='#532f33';
function egg(i,t=0,walk=0,roll=0,dive=0,back=false,look=0,style=null){
 const [,top,mid,low]=skins[i],dark=i===4?'#323649':low;
 push(0,0,1+dive*.22,roll+sin(walk)*.07,1-dive*.28);
 if(style&&!back)wings(style.wear[2])
 for(let s of [-1,1]){
  push(34*s,58+9*sin(walk)*s,1,s*.21-sin(walk)*.28);
  oval(0,0,22,13,v(-12,14,'#ffce53','#ff9133'),'#c77832',2.5);pop()
  push(s*62,17+sin(walk)*14*s-dive*43,1,s*(.6+dive*.65));
  oval(0,0,14,23,v(-20,22,i===4?dark:mid,dark),dark,2.5);pop()
  push(37*s,-56,s,0,1);
  if(i===1){oval(0,-18,16,37,top,low,3,.25);oval(1,-20,8,26,'#ff96af',null,0,.25)}
  if(i===3||i===5){path('M-25 0Q12 -51 18 -34Q26 -17 22 23Z',mid,dark,3);path('M-10 -3L12 -26L16 10Z','#ffaaa6')}
  if(i===4||i===8){dot(6,2,22,dark);dot(6,2,12,i===8?'#ffb194':'#59546a')}
  pop()
 }
 if(i===10||i===12)for(let m of [-1,1]){
  push(m*40,-48,m,0,1)
  oval(4,-13,16,27,mid,low,3,.53);oval(4,-12,8,18,'#ffd0bc',null,0,.53)
  if(i===10)path('M-19 -12L-26 -47M-23 -32L-9 -46',null,'#854935',7)
  pop()
 }
 if(i===13)for(let m of [-1,1]){push(43*m,-45,m,0,1);path('M-31 -4L4 -47L21 20Z','#80deff','#6194eb',4);pop()}
 if(i===2)path('M-28 -61Q-28 -82 20 -99Q30 -100 24 -89Q12 -68 29 -58',mid,low,3)
 c.beginPath();c.moveTo(0,-72);c.bezierCurveTo(49,-72,71,-24,67,16);c.bezierCurveTo(64,51,37,64,0,64);c.bezierCurveTo(-37,64,-64,51,-67,16);c.bezierCurveTo(-71,-24,-49,-72,0,-72);
 paint(glow(-22,-39,114,top,mid,mid,low),i===4?'#899bb6':low,3);
 c.save();c.clip();
 if(i===10||i===12)for(let m of [-1,1]){
   if(i===10){for(let j=0;j<3;j++)dot(m*(31+j*8),-28+j*6,3,'#fff7ec')}
   else {oval(m*29,25,27,28,'#fff2c9');oval(m*14,-55,5,19,low)}
 }
 if(i===11){for(let j=-4;j<=4;j++)line(j*14,-69,j*11,-39,'#179b82',5);oval(0,25,54,51,'#fff5da')}
 if(i===6)for(let k=-2;k<=2;k++)path('M0 -80Q'+(k*40)+' -30 '+(k*31)+' 70',null,'#168c6c99',10)
 if(i===7)for(let k=0;k<7;k++)oval(k*16-48,-50+abs(k-3)*7,2.7,5,'#ffed8e')
 if(i===5)for(let k=-1;k<=1;k++)oval(k*14,-56,4,16,low)
 if(!back){
 push(look,0)
 if([2,6,7,9].includes(i))oval(0,28,57,57,'#fffae8')
 if(i===3||i===9)for(let s of [-1,1])oval(29*s,20,34,44,'#fffae8',null,0,-s*.42)
 if(i===8)oval(0,16,28,22,'#ffe4b1')
 for(let s of [-1,1]){
   if(i===4)oval(s*25,0,17,20,'#33354a',null,0,-s*.45)
   oval(s*41,14,12,7,'#ff8382cd',null,0,-s*.12)
   if(i===5)for(let j=0;j<2;j++)line(s*39,12+j*6,s*55,9+j*10,ink,2)
   if(style?.face===5){push(s*25,0,s,0,1);path('M7 -9L-5 0L7 9',null,ink,5);pop()}
   else if(style?.face===6){dot(s*25,0,10,'#393065');dot(s*25-3,-4,4,'white');oval(s*34,12,5,9,'#66dcff','white',1)}
   else if(style?.face===7){box(23*s-20,-10,40,25,[5,5,14,14],'#312e57');line(s*11,-11,s*38,-11,ink,4);line(s*25,-5,s*19,6,'#a3eaff',3);line(-5,-6,5,-6,ink,4)}
   else if(style?.face===8){push(s*25,0,1,t*2);path('M0 0C-1 -8 -9 -3 -6 4C-1 13 14 5 8 -7C2 -17 -17 -8 -11 7',null,'#593d74',3.6);pop()}
   else if(style?.face===2){push(s*25,0);path('M0 9C-24 -5 -6 -16 0 -8C6 -16 24 -5 0 9Z','#ef2862');pop()}
   else if(style?.face===3)gold(s*25,0,11)
   else if(style?.face===1||style?.face===4&&s===1||dive>.4||t%4.6>4.45)path('M'+(s*25-7)+' 1q7 -9 14 0',null,ink,5)
   else {oval(s*25,-1,7.6,11,i===4?'#191421':'#432735');dot(s*25-2,-5,2.8,'white')}
 }
 if(style?.face===5)path('M-11 9H11Q7 35 -7 22Z','#f35e87',ink,3)
 else if(style?.face===6||style?.face===8)oval(0,13,5,6,ink)
 else if(style?.face===7)path('M-9 11Q0 20 11 8',null,ink,4)
 else if(i===9)oval(0,9,11,7,'#ffaa28')
 else if(i===8||i===3){oval(0,8,7,5,ink);path('M-11 16Q-5 22 0 12Q5 22 11 16',null,ink,3)}
 else path('M-9 10Q-1 14 9 10C8 24 -8 24 -9 10Z','#ff7974',ink,3.7)
 pop()}
 oval(-31,-43,14,6,'#ffffff9c',null,0,-.67);dot(-45,-29,4,'#ffffff9c')
 c.restore();
 if((i===0||i===7)&&!(style?.wear[1]>=0)){
  push(0,-68,1,sin(t*3)*.1);
  line(0,1,1,-17,'#47982c',6)
  path('M1 -10Q-28 -4 -32 -30Q-4 -35 1 -10M0 -13Q7 -40 36 -35Q31 -10 0 -13',v(-36,-8,'#cbff55','#54c929'),'#479e33',3)
  path('M8 -21Q17 -31 27 -30',null,'#ecff91',3);pop()
 }
 if(i===10)flower(38,-54,1.6,1)
 if(i===11)path('M-18 -64Q-21 -98 29 -91Q15 -64 -18 -64','#40cd75','#16924e',3)
 if(i===12)star(-40,-46,17,'#ff7225','#ffc248',3)
 if(i===13){for(let m of [-1,1])shine(m*39,-45,17);star(0,-57,18,'white','#45c4ef',3)}
 if(i===5)gold(43,-50,12);if(style)clothing(style.wear,back,look)
 pop()
}
function drawIcons(){
 c=$('#score canvas').getContext('2d');gold(56,56,49,.14)
 c=$('#bag canvas').getContext('2d');push(95,83,1,-.09)
 for(let edge of ['white','#493987']){
  let l=edge==='white'?17:7;
  box(-23,-69,46,30,14,'#ffb12a',edge,l)
  box(-77,2,154,56,14,'#9a74ff',edge,l)
  box(-61,-53,122,119,[48,48,24,24],v(-55,60,'#c8a6ff','#7d51ea'),edge,l)
 }
 path('M-49 -2Q-50 -43 -14 -42',null,'#f5daff',7)
 box(-49,2,98,56,15,v(4,50,'#b489ff','#855be4'),'#513c99',6)
 box(-48,2,96,13,6,'#ffb52a','#55398e',4)
 gold(0,11,29);pop()
 for(let name of ['roll','dive','jump']){
   c=$('#'+name+' canvas').getContext('2d');push(80,64)
   const outline='#273e79';
   if(name==='roll'){
    path('M38 -27A50 50 0 1 0 48 16',null,outline,11)
    path('M24 -38L46 -19L48 -48Z',outline,outline,5)
   }else if(name==='jump'){
    for(let s of [-1,1]){line(25*s,32,25*s,51,outline,6);line(40*s,21,40*s,37,outline,5)}
   }else for(let j=0;j<3;j++)line(-68+j%2*9,-21+j*17,-33,-21+j*17,outline,6)
   push(name==='dive'?16:0,name==='jump'?-9:2,name==='roll'?.48:.62,name==='dive'?.86:name==='roll'?-.64:0)
   for(let s of [-1,1]){oval(36*s,55,18,13,'#ffb939',outline,7);oval(s*67,-12,14,25,'white',outline,7,s*.7)}
   oval(0,0,63,64,'white',outline,8)
   for(let s of [-1,1])oval(23*s,-4,6,11,outline)
   path('M-9 10Q0 24 9 10',null,outline,6);pop();pop()
 }
 c=main
}
