'use strict';
const goods=[
 ['T恤','海盐条纹',2],['头饰','星星皇冠',2],['背饰','天使翅膀',2],['腰饰','星光腰带',2],['眼眶','蓝莓圆框',2],
 ['T恤','蜜桃球衣',4],['头饰','海盗帽',4],['背饰','蝴蝶翅膀',4],['腰饰','草莓腰包',4],['眼眶','爱心镜框',4]
]
const moods=['开心','眯眼笑','爱心眼','闪闪眼','眨眨眼','开怀大笑','泪汪汪','酷酷墨镜','晕乎乎']
const account={vehicles:[],vehicle:0,stars:[],claimed:0,looks:[],expressions:[],souvenirs:[],xp:0,paid:false,rounds:0,coins:0,owned:[],wear:[-1,-1,-1,-1,-1],face:0,records:{}}
try{Object.assign(account,JSON.parse(localStorage.getItem(keyFor('island'))||'{}'))}catch{}
if(account.paid&&account.claimed===0){account.claimed=5;account.coins+=100}
function outfit(){return {wear:account.wear,face:account.face}}
function syncAccount(){
 save('island',JSON.stringify(account))
 $('#coins').textContent=account.coins
 $('#progress').textContent='通关 '+account.rounds+'/4 · 10 B 币'
}
function wings(id){
 if(!(id>=0))return
 for(let m of [-1,1]){
  push(0,0,m,0,1)
  if(id===2){
   path('M24 23Q79 0 110 -42Q128 -35 111 -7Q118 8 99 17Q98 39 39 38Z','#fff','#65b2f5',4)
   path('M105 0Q79 23 52 26M94 20L71 29',null,'#99dcff',4)
  }else{
   oval(75,-6,48,28,'#b885ff','#7c44ae',4,-.72)
   oval(72,32,35,19,'#ff94ce','#7c44ae',4,.42);gold(89,-14,12)
  }
  pop()
 }
}
function clothing([tee,hat,backItem,belt,rim],back,look){
 if(tee>=0){
  path('M-66 19Q0 41 66 19Q58 65 0 63Q-58 65 -66 19Z',tee===0?'#37a6f6':'#f95187','#7a4861',2)
  path('M-61 29Q0 47 61 29M-52 42Q0 57 52 42',null,tee===0?'white':'#ffb67a',4)
 }
 if(belt>=0){
  path('M-61 32Q0 53 61 32L52 46Q0 68 -52 46Z',belt===3?'#57478c':'#e63665')
  if(belt===3)gold(0,47,14)
  else {box(12,34,34,24,8,'#ff8495','#a53352',2);dot(29,45,4,'#fff')}
 }
 if(back)wings(backItem)
 if(!back&&rim>=0){
  push(look,-1);line(-9,0,9,0,'#473354',4)
  for(let m of [-1,1]){
   push(m*25,0)
   if(rim===4)dot(0,0,17,'#81eaff30','#323677',4)
   else path('M0 16C-36 -4 -12 -25 0 -12C12 -25 36 -4 0 16Z','#ff8c9130','#e93267',4)
   pop()
  }
  pop()
 }
 if(hat===1){
  path('M-35 -57L-46 -93L-19 -76L0 -103L19 -76L46 -93L35 -57Q0 -50 -35 -57Z','#ffdb28','#d58424',4)
  dot(0,-70,8,'#ff5584','white',2)
 }else if(hat===6){
  path('M-56 -52Q-70 -76 -41 -76Q-11 -121 27 -92L48 -77Q74 -78 56 -53Z','#38305c','#ed9c38',4)
  gold(0,-77,16)
 }
}

function wardrobe(store=false,tab=0){
 const categories=['皮肤','装扮','表情']
 const nav='<nav>'+categories.map((s,i)=>'<button class="'+(i===tab?'active':'')+'" data-tab="'+i+'">'+s+'</button>').join('')+(park?'':'<button id="vehicleStore">载具</button>')+'</nav>'
 const wallet=store?'<div class="balance">余额 '+account.coins+' B 币　·　乐园进度 '+account.rounds+'/4</div>':''
 show(store?'shop':'bag',store?'活动商城':'我的背包',wallet+nav+'<div id="note" role="status"></div><div class="skins"></div><button class="cta" id="done">'+(store?'离开商城':'穿好了')+'</button>')
 if(!park)$('#vehicleStore').onclick=vehicles
 const note=$('#note')
 note.textContent=store?'点选商品购买并穿戴，已拥有的商品可免费换用。':['免费皮肤和已购买的皮肤都在这里','点选穿戴，再点一次卸下','点选表情立即使用'][tab]
 document.querySelectorAll('[data-tab]').forEach((b,i)=>b.onclick=()=>wardrobe(store,i))
 $('#done').onclick=hide
 const list=[skins,goods,moods][tab],ownedIds=[account.looks,account.owned,account.expressions][tab]
 const freeCount=[10,0,5][tab]
 function redraw(){
  $('.skins').replaceChildren()
  list.forEach((item,i)=>{
   const free=i<freeCount
   if(store&&free||!store&&!free&&!ownedIds.includes(i))return
   const price=tab===0?6:tab===2?2:item[2]
   const style=outfit(),group=i%5
   let name,chosen,preview=skin,rear=false
   if(tab===1){
    style.wear=Array(5).fill(-1);style.wear[group]=i;rear=group===2
    chosen=account.wear[group]===i;name=item[1]
   }else if(tab===0){
    name=item[0];preview=i;chosen=i===skin
    if(store){style.wear=Array(5).fill(-1);style.face=0}
   }else{
    name=item;style.face=i;style.wear=Array(5).fill(-1);chosen=account.face===i
   }
   const status=chosen?'使用中':ownedIds.includes(i)?'已拥有':free?'免费':price+' B 币'
   const b=document.createElement('button')
   b.innerHTML='<canvas width="280" height="228"></canvas>'+name+'<small>'+(tab===1?item[0]+' · ':'')+status+'</small>'
   b.setAttribute('aria-pressed',chosen);b.classList.toggle('chosen',chosen)
   $('.skins').append(b)
   c=b.firstChild.getContext('2d');push(140,125,1.04);oval(0,72,65,11,'#5685cb25');egg(preview,0,0,0,0,rear,0,style);pop();c=main
   b.onclick=()=>{
    const buying=!free&&!ownedIds.includes(i)
    if(buying){
     if(account.coins<price){note.textContent='还差 '+(price-account.coins)+' 枚 B 币。去四季岛找礼盒，或参加乐园活动。';beep(220,120);return}
     account.coins-=price;ownedIds.push(i)
    }
    if(tab===1)account.wear[group]=chosen?-1:i
    else if(tab===0){skin=i;save('look',skin)}
    else account.face=i
    syncAccount();beep(510,890)
    if(store){
     $('.balance').textContent='余额 '+account.coins+' B 币　·　乐园进度 '+account.rounds+'/4'
     note.textContent=(buying?'已购买并使用':chosen&&tab===1?'已卸下':'已使用')+'「'+name+'」'
    }
    redraw()
   }
  })
  if(!$('.skins').children.length){
    note.textContent='还没有装扮，去活动商城用 B 币兑换吧。'
    let b=document.createElement('button');b.className='cta blue';b.textContent='去活动商城'
    b.onclick=()=>wardrobe(true,1);$('#done').before(b)
  }
 }
 redraw()
}
function bag(){wardrobe()}
function shop(){goal=null;wardrobe(true)}
