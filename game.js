'use strict';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const STAT=[['HP','最大体力'],['攻撃力','通常攻撃のダメージ'],['守備力','受けるダメージを軽減'],['スピード','敵への接近・回避速度'],['攻撃速度','通常攻撃の間隔']];
const POWERS=[
 {id:'stop',name:'時間停止',icon:'◷',desc:'3秒間、相手の移動・通常攻撃を止める。',color:0xc3a4ff},
 {id:'blink',name:'瞬間移動',icon:'↯',desc:'相手の背後に瞬間移動し、高威力の一撃。',color:0x69e6ff},
 {id:'gravity',name:'重力操作',icon:'◉',desc:'相手を引き寄せ、ダメージ＋1.5秒の硬直。',color:0xaf7aff},
 {id:'reflect',name:'反射結界',icon:'◇',desc:'4秒間、受ける通常攻撃の65%を反射。',color:0x8bf2d1},
 {id:'heal',name:'自己再生',icon:'✚',desc:'最大HPの28%を即座に回復する。',color:0x6ee7ad},
 {id:'clone',name:'分身生成',icon:'✦',desc:'分身が相手を3回連続で攻撃する。',color:0xb7a1ff},
 {id:'thunder',name:'雷操作',icon:'ϟ',desc:'距離に関係なく雷で攻撃し、短時間硬直させる。',color:0xfed57c},
 {id:'burst',name:'超加速',icon:'»',desc:'5秒間、通常攻撃の間隔を半分にし移動速度も上げる。',color:0x75dbff},
 {id:'swap',name:'HP交換',icon:'⇄',desc:'自分と相手の残りHPの割合を交換する。',color:0xff91d0},
 {id:'immortal',name:'不死身',icon:'∞',desc:'5秒間、ダメージを受けてもHPが1未満にならない。',color:0xffd76d},
 {id:'steal',name:'異能力強奪',icon:'✧',desc:'相手の未使用の異能力を奪い、好きなタイミングで一度発動できる。同じ強奪能力は奪えない。',color:0xae9dff}
];
const W=840,H=460,FLOOR=359;
let draft=[],rolling=false,enemyDraft=null,phase='build',muted=false,scene=null,game=null,toastUntil=0;
let audio;function beep(freq=440,dur=.08,volume=.045,type='triangle'){if(muted)return;try{audio ||= new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,audio.currentTime);g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}catch{}}
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'SOUND OFF':'SOUND ON';if(!muted)beep(520)};
function randomBuild(){return {stats:Array.from({length:5},()=>rand(1,100)),power:POWERS[rand(0,POWERS.length-1)]}}
function rank(v){return v>=95?'S':v>=80?'A':v>=60?'B':v>=40?'C':v>=20?'D':'E'}
function updateDraft(){
 $('progress').innerHTML=draft.length+'<span>/6</span>';
 $('stats').innerHTML=STAT.map(([name],i)=>{const v=draft[i];return '<div class="stat '+(draft.length===i?'active':'')+'"><span>'+name+'</span><div class="bar"><i style="width:'+(v??0)+'%;background:'+(v>=95?'#fbbf24':v>=80?'#c4a7ff':'#7dd3fc')+'"></i></div><b>'+(v??'—')+'</b></div>'}).join('')+'<div class="stat power-row"><span>異能力</span><b>'+(draft[5]?.name??'未決定')+'</b></div>';
 const n=draft.length;
 $('reel').classList.toggle('power',n>=5);
 if(n<6){$('reelLabel').textContent=n<5?STAT[n][0]:'異能力';$('reelValue').textContent=n<5?'??':'？？？';$('reelDetail').textContent=n<5?STAT[n][1]+'（1〜100）':POWERS.length+'種類の特殊能力からランダム';$('spin').innerHTML=(n<5?STAT[n][0]:'異能力')+' スロットを回す <span>↻</span>';$('spin').disabled=false}
 else{$('reelLabel').textContent='YOUR ABILITY';$('reelValue').textContent=draft[5].name;$('reelDetail').textContent=draft[5].desc;$('spin').textContent='キャラクター生成完了';$('spin').disabled=true}
}
function spin(){
 if(rolling||draft.length===6)return;rolling=true;const n=draft.length;const btn=$('spin');btn.disabled=true;$('reel').classList.add('rolling');let i=0;const target=n<5?rand(1,100):POWERS[rand(0,POWERS.length-1)];
 const it=setInterval(()=>{i++;$('reelValue').textContent=n<5?rand(1,100):POWERS[rand(0,POWERS.length-1)].name;if(i%2===0)beep(220+i*17,.04,.025)},58);
 setTimeout(()=>{clearInterval(it);$('reel').classList.remove('rolling');$('reelValue').textContent=n<5?target:target.name;$('reelDetail').textContent=n<5?'ランク '+rank(target):target.desc;beep(n===5?790:440+target*4,.18,.06);draft.push(target);
 setTimeout(()=>{rolling=false;updateDraft();if(draft.length===6){enemyDraft=randomBuild();showPreview()}},n===5?450:320);
 },700);
}
function showPreview(){
 $('preview').classList.remove('hidden');
 $('comparison').innerHTML=STAT.map(([name],i)=>'<div class="compare-row"><span>'+draft[i]+'</span><div class="compare-track left"><i style="width:'+draft[i]+'%"></i></div><span>'+name+'</span><div class="compare-track right"><i style="width:'+enemyDraft.stats[i]+'%"></i></div><span>'+enemyDraft.stats[i]+'</span></div>').join('');
 $('yourPower').textContent=draft[5].name;$('enemyPower').textContent=enemyDraft.power.name;
 $('buildHint').textContent='キャラクターが完成した。相手の能力を確認して戦おう。';
 requestAnimationFrame(()=>$('preview').scrollIntoView({behavior:'smooth',block:'nearest'}));
}
function resetBuild(){
 phase='build';draft=[];rolling=false;enemyDraft=null;$('battle').classList.add('hidden');$('build').classList.remove('hidden');$('preview').classList.add('hidden');$('buildHint').textContent='基礎能力5項目を決めた後、最後に異能力を引く。';updateDraft();window.scrollTo(0,0)
}
$('spin').onclick=spin;$('fight').onclick=()=>beginBattle();$('rematch').onclick=()=>{enemyDraft=randomBuild();beginBattle()};$('newBuild').onclick=resetBuild;
updateDraft();
function unit(stats,power,side){
 const [hp,atk,def,speed,rate]=stats;
 return {stats,power,side,x:side===1?190:650,hp:Math.round(100+hp*1.45),max:Math.round(100+hp*1.45),damage:8+atk*.17,armor:.10+def*.0031,speed:82+speed*.95,interval:1.36-rate*.0068,used:false,lost:false,stolen:false,castPower:null,immortal:0,powerActive:0,announce:0,attack:rand(20,70)/100,windup:0,stun:0,shield:0,boost:0,flash:0,slash:0,evade:0,step:0,dir:side,color:side===1?0x62dff6:0xfb7185};
}
function beginBattle(){
 if(draft.length!==6||!enemyDraft)return;phase='battle';$('build').classList.add('hidden');$('battle').classList.remove('hidden');$('result').classList.add('hidden');$('callout').classList.add('hidden');$('events').innerHTML='';$('abilityName').textContent=draft[5].name;$('powerIcon').textContent=draft[5].icon;$('abilityDesc').textContent=draft[5].desc+'（一戦につき1回）';$('battleHint').textContent='移動・通常攻撃はAIが操作。異能力は一戦につき1回。発動タイミングを見極めよう。';window.scrollTo(0,0);
 if(!game){game=new Phaser.Game({type:Phaser.AUTO,parent:'phaser',width:W,height:H,backgroundColor:'#141a2a',render:{antialias:true},scene:[Arena],scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH}})}
 else {game.scale.refresh();scene.startRound()}
}
function log(text){const d=document.createElement('div');d.className='event';d.textContent=text;$('events').prepend(d);while($('events').children.length>3)$('events').lastChild.remove()}
function callout(text){$('callout').textContent=text;$('callout').classList.remove('hidden');toastUntil=performance.now()+1400}
function activate(){if(phase==='battle'&&scene?.running)scene.usePower(scene.p,scene.e)}
$('activate').onclick=activate;window.addEventListener('keydown',e=>{if(e.code==='Space'&&phase==='battle'){e.preventDefault();if(!e.repeat)activate()}})
class Arena extends Phaser.Scene{
 constructor(){super('arena');this.running=false}
 create(){scene=this;this.g=this.add.graphics();this.startRound()}
 startRound(){
  for(const t of this.floats||[]){if(t.active){this.tweens.killTweensOf(t);t.destroy()}}
  this.p=unit(draft.slice(0,5),draft[5],1);this.e=unit(enemyDraft.stats,enemyDraft.power,-1);this.t=0;this.intro=2;this.running=true;this.ended=false;this.particles=[];this.effects=[];this.floats=[];this.pending=[];this.shake=0;this.lastHUD=0;this.resultDelay=0;this.refresh();this.draw();beep(440,.12);callout('READY');log('対戦相手：'+this.e.power.name);
 }
 addEffect(kind,x,color,life=.5,extra={}){this.effects.push({kind,x,color,life,total:life,...extra})}
 textAt(x,y,text,color=0xffffff){const t=this.add.text(x,y,text,{fontFamily:'system-ui,sans-serif',fontSize:'22px',fontStyle:'bold',color:'#'+color.toString(16).padStart(6,'0'),stroke:'#10121c',strokeThickness:4}).setOrigin(.5).setDepth(5);this.tweens.add({targets:t,y:y-45,alpha:0,duration:650,onComplete:()=>t.destroy()});this.floats.push(t)}
 canSteal(u,v){return !v.used&&!v.lost&&v.power.id!=='steal'}
 loseHP(u,amount){
  const before=u.hp;u.hp=Math.max(u.immortal>0&&before>0?1:0,before-amount);return before-u.hp;
 }
 hit(u,amount,attacker,normal=false){
  if(!this.running||u.hp<=0)return 0;let dmg=Math.max(1,Math.round(amount*(1-u.armor)));
  if(normal&&u.shield>0){const reflected=Math.round(dmg*.65);dmg=Math.max(1,dmg-reflected);if(attacker&&reflected>0){const actual=this.loseHP(attacker,reflected);attacker.flash=.15;this.textAt(attacker.x,FLOOR-130,'↩'+actual,0x8bf2d1);this.addEffect('ring',u.x,0x8bf2d1,.36)}}
  const actual=this.loseHP(u,dmg);if(actual<dmg&&u.immortal>0)this.addEffect('ring',u.x,0xffd76d,.45);u.flash=.17;u.x=clamp(u.x+(u.x>attacker?.x?1:-1)*8,58,W-58);this.textAt(u.x,FLOOR-124,'−'+actual,normal?0xf1f5f9:0xe9b9ff);this.addEffect('hit',u.x,normal?0xffd9a0:attacker?.power.color||0xc4a7ff,.32);
  for(let i=0;i<10;i++){const a=Math.random()*Math.PI*2;this.particles.push({x:u.x,y:FLOOR-62,vx:Math.cos(a)*rand(35,165),vy:Math.sin(a)*rand(35,165)-20,life:.35,max:.35,color:normal?0xfed7aa:attacker?.power.color||0xc4a7ff})}
  this.shake=.14;beep(normal?150:260,.065,.028,'square');return actual;
 }
 usePower(u,v){
  if(!this.running||this.intro>0||u.used||u.lost||u.stun>0||u.hp<=0||v.hp<=0)return;
  if(u.power.id==='steal'&&!this.canSteal(u,v))return;
  $('callout').classList.add('hidden');u.used=true;const {id,name,color}=u.power;u.castPower=u.power;u.slash=.35;
  u.powerActive=({stop:3,reflect:4,burst:5,gravity:1.5,clone:1.2,blink:1.1,heal:1.3,thunder:1.2,swap:1.4,immortal:5,steal:1.4})[id];u.announce=1.85;
  this.addEffect('cast',u.x,color,.8,{unit:u});
  log((u===this.p?'あなた':'CPU')+'：'+name+' 発動！');beep(330,.24,.075,'sine');beep(660,.3,.055,'triangle');
  if(id==='stop'){v.stun=Math.max(v.stun,3);v.windup=0;v.attack=.15;this.addEffect('time',v.x,color,3,{unit:v})}
  if(id==='blink'){const old=u.x;u.x=clamp(v.x+(u.x<v.x?1:-1)*75,60,W-60);this.addEffect('dash',old,color,1.05,{to:u.x});this.hit(v,u.damage*1.85+10,u)}
  if(id==='gravity'){v.x=clamp(u.x+(v.x>u.x?70:-70),58,W-58);v.stun=Math.max(v.stun,1.5);v.windup=0;this.hit(v,u.damage*.95+7,u);this.addEffect('gravity',v.x,color,1.5,{unit:v})}
  if(id==='reflect'){u.shield=4;this.addEffect('reflect',u.x,color,4,{unit:u})}
  if(id==='heal'){const heal=Math.min(u.max-u.hp,Math.round(u.max*.28));u.hp+=heal;this.textAt(u.x,FLOOR-130,'+'+heal,0x6ee7ad);this.addEffect('heal',u.x,color,1.3,{unit:u})}
  if(id==='clone'){for(let i=0;i<3;i++)this.pending.push({at:this.t+i*.28,attacker:u,target:v,amount:u.damage*.62+4,color});this.addEffect('clone',v.x,color,1.2,{unit:v})}
  if(id==='thunder'){v.stun=Math.max(v.stun,.75);v.windup=0;this.hit(v,u.damage*1.35+8,u);this.addEffect('bolt',v.x,color,1.2,{unit:v})}
  if(id==='burst'){u.boost=5;u.attack=Math.min(u.attack,.15);this.addEffect('burst',u.x,color,5,{unit:u})}
  if(id==='swap'){
   const a=u.hp,b=v.hp;u.hp=clamp(Math.round(b/v.max*u.max),1,u.max);v.hp=clamp(Math.round(a/u.max*v.max),1,v.max);
   const delta=(target,before)=>{const d=target.hp-before;this.textAt(target.x,FLOOR-145,(d>=0?'+':'−')+Math.abs(d),d>=0?0x6ee7ad:0xfb7185)};
   delta(u,a);delta(v,b);this.addEffect('swap',u.x,color,1.4,{unit:u,target:v});log('残りHPの割合を交換！');
  }
  if(id==='immortal'){u.immortal=5;this.addEffect('immortal',u.x,color,5,{unit:u})}
  if(id==='steal'){
   const stolen=v.power;v.used=true;v.lost=true;v.announce=0;v.powerActive=0;
   u.power=stolen;u.stolen=true;u.used=false;u.powerActive=0;
   this.addEffect('steal',u.x,color,1.4,{unit:u,target:v});log((u===this.p?'あなた':'CPU')+'が「'+stolen.name+'」を奪った！');
  }
  this.checkEnd();this.refresh();
 }
 stepUnit(u,v,dt){
  u.immortal=Math.max(0,u.immortal-dt);u.flash=Math.max(0,u.flash-dt);u.slash=Math.max(0,u.slash-dt);u.shield=Math.max(0,u.shield-dt);u.boost=Math.max(0,u.boost-dt);u.evade=Math.max(0,u.evade-dt);u.stun=Math.max(0,u.stun-dt);
  u.dir=v.x>=u.x?1:-1;if(u.stun>0||u.hp<=0)return;
  const dist=Math.abs(u.x-v.x),sp=u.speed*(u.boost>0?1.65:1);
  if(u.windup>0){u.windup-=dt;if(u.windup<=0){u.windup=0;u.slash=.22;u.attack=u.interval*(u.boost>0?.5:1);if(dist<=112)this.hit(v,u.damage*(.86+Math.random()*.28),u,true);else this.addEffect('whiff',u.x+u.dir*60,u.color,.25)}return}
  u.attack=Math.max(0,u.attack-dt);
  if(dist>91){u.x=clamp(u.x+u.dir*sp*dt,58,W-58);u.step+=dt*10}
  else if(dist<61){u.x=clamp(u.x-u.dir*sp*.65*dt,58,W-58);u.step+=dt*6}
  else if(u.attack<=0){u.windup=.23;this.addEffect('windup',u.x,u.color,.23)}
  else if(v.windup>0&&u.attack>.22&&Math.random()<dt*(.11+u.stats[3]*.003)){u.evade=.3}
  if(u.evade>0&&dist<112){u.x=clamp(u.x-u.dir*sp*dt*1.2,58,W-58);u.step+=dt*10}
 }
 checkEnd(){
  if(!this.running)return;
  if(this.p.hp<=0||this.e.hp<=0||this.t>=45){this.running=false;this.ended=true;phase='result';const p=this.p,e=this.e;let winner,reason;if(p.hp<=0||e.hp<=0){winner=p.hp<=0&&e.hp<=0?'draw':e.hp<=0?'win':'lose';reason=winner==='draw'?'相打ち！':'相手のHPが0になった。';if(winner==='lose')reason='あなたのHPが0になった。'}else {const diff=p.hp/p.max-e.hp/e.max;winner=Math.abs(diff)<.008?'draw':diff>0?'win':'lose';reason='時間切れ：残りHPの割合で判定'}
  $('resultType').textContent='BATTLE RESULT';$('resultTitle').textContent=winner==='win'?'VICTORY':winner==='lose'?'DEFEAT':'DRAW';$('resultTitle').style.color=winner==='win'?'#6ee7b7':winner==='lose'?'#fda4af':'#c4a7ff';$('resultReason').textContent=reason;this.resultDelay=Math.min(1.45,Math.max(p.announce,e.announce));if(this.resultDelay<=0)$('result').classList.remove('hidden');$('callout').classList.add('hidden');$('activate').disabled=true;$('activate').textContent='バトル終了';beep(winner==='win'?820:150,.36,.09);this.refresh();
  }
 }
 update(_,ms){
  const dt=Math.min(ms/1000,.05);if(!this.p)return;
  if(this.running){
   if(this.intro>0){this.intro=Math.max(0,this.intro-dt);if(this.intro<=0){callout('FIGHT!');beep(700,.12)}}
   else{this.t+=dt;this.stepUnit(this.p,this.e,dt);if(this.e.hp>0&&this.p.hp>0)this.stepUnit(this.e,this.p,dt);
    const e=this.e,p=this.p,dist=Math.abs(e.x-p.x);
    if(!e.used&&e.stun<=0&&e.hp>0&&p.hp>0){
      const id=e.power.id, low=e.hp/e.max<.43, finish=p.hp/p.max<.25, late=this.t>38, engaged=dist<115;
      const wants=id==='swap'?((e.hp/e.max<.35||late)&&p.hp/p.max-e.hp/e.max>.18):id==='immortal'?(e.hp<=Math.max(p.damage*1.5, e.max*.19)||late&&e.hp/e.max<p.hp/p.max):id==='steal'?(this.t>1.2&&this.canSteal(e,p)):id==='heal'?e.hp/e.max<.68:id==='reflect'?engaged&&p.windup>0&&(e.hp/e.max<.82||p.boost>0||late):id==='stop'?engaged&&(p.windup>0||p.boost>0||low||late):id==='burst'?engaged&&(this.t>4||low||late):id==='blink'?((low||finish||this.t>6)&&dist>55):id==='gravity'?((dist>115&&this.t>3)||low||finish||late):(low||finish||this.t>8||late);
      if(wants)this.usePower(e,p)
    }
    for(const event of this.pending.filter(o=>o.at<=this.t)){if(event.attacker.hp>0&&event.target.hp>0){this.hit(event.target,event.amount,event.attacker);this.addEffect('ring',event.target.x,event.color,.3)}}
    this.pending=this.pending.filter(o=>o.at>this.t);this.checkEnd();
   }
  }
  for(const u of [this.p,this.e]){u.powerActive=Math.max(0,u.powerActive-dt);u.announce=Math.max(0,u.announce-dt)}
  if(this.ended&&this.resultDelay>0){this.resultDelay=Math.max(0,this.resultDelay-dt);if(this.resultDelay===0)$('result').classList.remove('hidden')}
  this.effects=this.effects.filter(e=>(e.life-=dt)>0);this.particles=this.particles.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=250*dt;p.life-=dt;return p.life>0});this.shake=Math.max(0,this.shake-dt);
  if(performance.now()>toastUntil)$('callout').classList.add('hidden');
  if(this.running||this.ended){this.refresh();}this.draw();
 }
 refresh(){
  const {p,e}=this;for(const [u,prefix] of [[p,'your'],[e,'enemy']]){
    $(prefix+'HP').textContent=Math.ceil(u.hp)+'/'+u.max;$(prefix+'Bar').style.width=(u.hp/u.max*100)+'%';
    const status=$(prefix+'Status'), active=u.powerActive>0&&this.running, opponent=u===p?e:p, blocked=u.power.id==='steal'&&!this.canSteal(u,opponent);
    status.textContent=u.stun>0&&this.running?'行動停止 '+u.stun.toFixed(1)+'秒':u.lost?'異能力：強奪された':u.immortal>0&&this.running?'不死身 '+u.immortal.toFixed(1)+'秒':active?u.power.name+'：発動中':u.used?'異能力：使用済み':blocked?'異能力：強奪不可':u.stolen?'奪った能力：'+u.power.name:'異能力：残り1回';
    status.dataset.state=active?'active':u.used||blocked?'spent':'ready';
    const banner=$(prefix+'Cast');banner.classList.toggle('hidden',u.announce<=0||this.ended&&this.resultDelay<=0);const cast=u.castPower||u.power;banner.style.setProperty('--cast','#'+cast.color.toString(16).padStart(6,'0'));banner.querySelector('strong').textContent=cast.icon+' '+cast.name;
  }
  $('clock').textContent=String(Math.max(0,Math.ceil(45-this.t))).padStart(2,'0');
  const blocked=p.power.id==='steal'&&!this.canSteal(p,e);
  $('abilityName').textContent=p.power.name;$('powerIcon').textContent=p.power.icon;
  $('abilityDesc').textContent=p.lost?'相手に異能力を奪われた。':p.power.desc+(p.stolen?'（強奪した能力・残り1回まで）':'（一戦につき1回）');
  $('remaining').textContent=p.lost?'強奪された':p.used?'使用済み':blocked?'強奪不可':'残り 1 / 1';$('remaining').dataset.spent=String(p.used||blocked);
  $('battleHint').textContent=blocked&&!p.used?(e.power.id==='steal'?'同じ強奪能力は対象外。通常攻撃で戦おう。':'相手は異能力を使用済み。強奪できない。'):p.stolen?'相手の異能力を奪った。発動タイミングを見極めよう。':'移動・通常攻撃はAIが操作。異能力は一戦につき1回。発動タイミングを見極めよう。';
  if(!this.running)return;
  const btn=$('activate');btn.disabled=this.intro>0||p.used||p.stun>0||blocked;btn.innerHTML=this.intro>0?'戦闘開始を待機…':p.lost?'異能力を奪われた':p.used?(p.powerActive>0?'異能力 発動中':'異能力 使用済み'):blocked?'強奪できない':p.stun>0?'行動停止中…':'異能力発動 <span>残り1回</span>';

 }
 fighter(g,u){
   const x=u.x,y=FLOOR,dir=u.dir,col=u.flash>0?0xffffff:u.color,walking=u.stun<=0&&u.windup<=0&&Math.abs(u.x-(u===this.p?this.e.x:this.p.x))>91;
   const bob=walking?Math.sin(u.step*2)*3:Math.sin(this.t*3+u.side)*1.6;
   // cast shadow, cloak, armored silhouette
   g.fillStyle(0x000000,.35);g.fillEllipse(x,y+5,88,16);g.fillStyle(u.color,.12);g.fillEllipse(x,y-45,86,105);
   const lean=u.windup>0?-dir*6:u.slash>0?dir*10:0;
   g.fillStyle(0x171e33,1);g.beginPath();g.moveTo(x-dir*15+lean,y-91+bob);g.lineTo(x-dir*37,y-10);g.lineTo(x+dir*12,y-19);g.lineTo(x+dir*20,y-82+bob);g.closePath();g.fillPath();
   g.lineStyle(2,col,.6);g.lineBetween(x-dir*16+lean,y-88+bob,x-dir*37,y-10);
   // legs
   const stride=walking?Math.sin(u.step)*15:0;
   g.lineStyle(11,0x252f45);g.lineBetween(x-10+lean,y-38+bob,x-15-stride,y-5);g.lineBetween(x+9+lean,y-38+bob,x+15+stride,y-5);
   g.lineStyle(5,col,.75);g.lineBetween(x-15-stride,y-5,x-23-stride,y-2);g.lineBetween(x+15+stride,y-5,x+23+stride,y-2);
   // torso and armor plates
   g.fillStyle(0x202b40);g.fillRoundedRect(x-20+lean,y-85+bob,40,49,8);g.lineStyle(2,col,.78);g.strokeRoundedRect(x-20+lean,y-85+bob,40,49,8);
   g.fillStyle(col,.7);g.fillTriangle(x-13+lean,y-80+bob,x+13+lean,y-80+bob,x+lean,y-63+bob);
   g.fillStyle(0x151b29);g.fillRoundedRect(x-13+lean,y-108+bob,26,29,7);g.lineStyle(2,col,.8);g.strokeRoundedRect(x-13+lean,y-108+bob,26,29,7);
   g.fillStyle(col);g.fillRect(x-9+lean,y-96+bob,18,3);
   // arm and blade
   const shoulderX=x+dir*17+lean,shoulderY=y-75+bob,handX=x+dir*(u.windup>0?4:u.slash>0?43:26)+lean,handY=y-(u.windup>0?98:u.slash>0?70:53)+bob;
   g.lineStyle(10,0x34415b);g.lineBetween(shoulderX,shoulderY,handX,handY);g.fillStyle(col);g.fillCircle(handX,handY,5);
   const bx=handX+dir*(u.slash>0?58:36),by=handY-(u.windup>0?40:u.slash>0?8:41);
   g.lineStyle(10,u.color,.18);g.lineBetween(handX,handY,bx,by);g.lineStyle(5,col,.95);g.lineBetween(handX,handY,bx,by);g.lineStyle(2,0xffffff,.8);g.lineBetween(handX,handY,bx,by);
   g.fillStyle(col,.85);g.fillCircle(x,y-126,3);
   if(u.immortal>0){g.fillStyle(0xffd76d,.12);g.fillEllipse(x,y-59,120,146);g.lineStyle(5,0xffd76d,.84);g.strokeEllipse(x,y-59,116,144)}
   if(u.shield>0){g.lineStyle(4,0x8bf2d1,.75);g.strokeEllipse(x,y-59,112,137);g.fillStyle(0x8bf2d1,.08);g.fillEllipse(x,y-59,112,137)}
   if(u.stun>0){g.lineStyle(2,0xc3a4ff,.8);g.strokeEllipse(x,y-65,85,122);for(let j=0;j<4;j++){let a=j*Math.PI/2;g.fillStyle(0xc3a4ff,.8);g.fillCircle(x+Math.cos(a)*40,y-65+Math.sin(a)*61,3)}}
   if(u.boost>0){g.lineStyle(3,0x75dbff,.65);for(let j=0;j<3;j++)g.lineBetween(x-dir*(20+j*9),y-38-j*14,x-dir*(67+j*9),y-38-j*14)}
   if(u.windup>0){g.lineStyle(2,0xfbbf24,.8);g.strokeCircle(x,y-122,13)}
 }
 draw(){
  const g=this.g;g.clear();
  // Dark illustrated arena with subtle arches, depth, and perspective floor.
  g.fillStyle(0x111827);g.fillRect(0,0,W,H);g.fillStyle(0x19233a,.85);g.fillRect(0,0,W,288);
  for(let i=0;i<7;i++){let x=i*132-20;g.fillStyle(0x111827);g.fillRoundedRect(x+25,31,83,242,38);g.lineStyle(2,0x39435b,.45);g.strokeRoundedRect(x+25,31,83,242,38);g.fillStyle(0x252b44,.5);g.fillRect(x+8,0,11,295);g.fillStyle(0x8f70e5,.14);g.fillRect(x+9,55,4,205)}
  g.fillStyle(0x111727);g.fillRect(0,288,W,H-288);g.lineStyle(1,0x43516d,.5);for(let i=-7;i<=7;i++){g.lineBetween(W/2+i*38,287,W/2+i*196,H)}for(let y=302;y<H;y+=Math.max(15,(y-280)*.36))g.lineBetween(0,y,W,y);
  g.lineStyle(2,0x6e96bb,.38);g.lineBetween(0,FLOOR+11,W,FLOOR+11);g.lineStyle(3,0xb19bff,.45);g.lineBetween(0,288,W,288);
  // glowing center emblem
  g.lineStyle(2,0x8d74dc,.18);g.strokeEllipse(W/2,FLOOR+4,220,38);g.strokeEllipse(W/2,FLOOR+4,170,26);
  for(const u of [this.p,this.e])if(u.announce>0){const c=(u.castPower||u.power).color;g.fillStyle(c,.075*Math.min(1,u.announce));g.fillRect(0,0,W,H);g.lineStyle(7,c,.5*Math.min(1,u.announce));g.strokeRect(3,3,W-6,H-6)}
  this.fighter(g,this.p);this.fighter(g,this.e);
  for(const f of this.effects){const a=f.life/f.total,x=f.unit?f.unit.x:f.x,y=FLOOR-62,c=f.color,k=1-a,opacity=Math.min(1,f.life*3);
   const ring=(rx,ry,width=4,alpha=.75)=>{g.lineStyle(width,c,alpha*opacity);g.strokeEllipse(x,y,rx,ry)};
   const line=(x1,y1,x2,y2,w=4,alpha=.85,col=c)=>{g.lineStyle(w,col,alpha*opacity);g.lineBetween(x1,y1,x2,y2)};
   const rays=(count,radius,offset=0)=>{for(let i=0;i<count;i++){const t=i*Math.PI*2/count+offset;line(x+Math.cos(t)*radius*.65,y+Math.sin(t)*radius*.65,x+Math.cos(t)*radius,y+Math.sin(t)*radius,4,.7)}};
   if(f.kind==='cast'){ring(60+230*k,70+185*k,8,1-k);ring(70+320*k,80+220*k,3,1-k);rays(12,65+135*k,k)}
   else if(f.kind==='bolt'){
     const points=[[x+23,0],[x-32,88],[x+18,122],[x-17,182],[x+16,216],[x,y]];
     for(let i=1;i<points.length;i++){line(...points[i-1],...points[i],28,.24);line(...points[i-1],...points[i],11,1);line(...points[i-1],...points[i],4,.98,0xfff8d4)}
     line(x-17,182,x-83,158,5);line(x+18,122,x+89,74,5);ring(80+175*k,42+95*k,6);rays(9,95+65*k,k)
   }
   else if(f.kind==='dash'){line(x,y,f.to,y,37,.18);line(x,y,f.to,y,15,.8);line(x,y,f.to,y,4,1,0xffffff);for(const xx of [x,f.to]){g.lineStyle(7,c,opacity*.9);g.strokeEllipse(xx,y,74+60*k,160);g.fillStyle(c,.14*opacity);g.fillEllipse(xx,y,74,160)}}
   else if(f.kind==='hit'||f.kind==='whiff'){line(x-40*k,y+33*k,x+42*k,y-37*k,3,a);line(x-18*k,y-21*k,x+29*k,y+22*k,3,a)}
   else if(f.kind==='gravity'){g.fillStyle(0x130927,.32*opacity);g.fillCircle(x,y,85);for(let j=0;j<4;j++)ring(60+45*j+30*(1-(k*3+j*.24)%1),60+45*j+30*(1-(k*3+j*.24)%1),5,.65);for(let j=0;j<12;j++){let t=j*Math.PI/6+k*4,r=100+25*Math.sin(j+k*8);line(x+Math.cos(t)*r,y+Math.sin(t)*r,x+Math.cos(t)*(r-24),y+Math.sin(t)*(r-24),5)}}
   else if(f.kind==='time'){g.fillStyle(0xc3a4ff,.10*opacity);g.fillRect(0,0,W,H);ring(220,220,8,.92);ring(195,195,3,.7);for(let j=0;j<12;j++){const t=j*Math.PI/6;line(x+Math.cos(t)*87,y+Math.sin(t)*87,x+Math.cos(t)*105,y+Math.sin(t)*105,5)}line(x,y,x,y-71,7,1,0xffffff);line(x,y,x+48,y,7,1,0xffffff);g.fillStyle(c,opacity);g.fillCircle(x,y,8)}
   else if(f.kind==='clone'){for(let j of [-1,1]){let xx=x+j*(105-57*k);g.fillStyle(c,.37*opacity);g.fillRoundedRect(xx-21,y-21,42,72,8);g.fillCircle(xx,y-37,16);g.lineStyle(4,c,.95*opacity);g.strokeRoundedRect(xx-21,y-21,42,72,8);g.strokeCircle(xx,y-37,16);line(xx,y+9,x,y-15,12,.65);line(xx,y+9,x,y-15,3,1,0xffffff)}ring(180,140,5,.6)}
   else if(f.kind==='heal'){g.fillStyle(c,.18*opacity);g.fillEllipse(x,y,130,175);ring(110+65*k,135+45*k,6);for(let j=0;j<7;j++){const xx=x+Math.cos(j*2.4)*60,yy=y+55-((k*160+j*29)%160);line(xx-10,yy,xx+10,yy,6,1);line(xx,yy-10,xx,yy+10,6,1)}}
   else if(f.kind==='reflect'){g.fillStyle(c,.12*opacity);g.fillEllipse(x,y,145,175);ring(150,178,8);ring(167,195,3,.62);for(let j=0;j<6;j++){const t=j*Math.PI/3+k*2;const xx=x+Math.cos(t)*80,yy=y+Math.sin(t)*90;g.fillStyle(c,.9*opacity);g.fillTriangle(xx,yy-7,xx-7,yy,xx+7,yy)}}
   else if(f.kind==='swap'||f.kind==='steal'){
     const tx=f.target.x,mid=(x+tx)/2,dir=tx>=x?1:-1;
     ring(110+65*k,145,6);g.lineStyle(5,c,.8*opacity);g.strokeEllipse(tx,y,110+65*k,145);
     const beam=(from,to,dy,col)=>{const xx=from+(to-from)*k, yy=y+dy*Math.sin(Math.PI*k);line(from,y,xx,yy,17,.22,col);line(from,y,xx,yy,5,.85,col);g.fillStyle(col,opacity);g.fillCircle(xx,yy,11);g.fillStyle(0xffffff,opacity);g.fillCircle(xx,yy,4)};
     beam(tx,x,-70,f.kind==='swap'?f.target.color:c);
     if(f.kind==='swap')beam(x,tx,70,f.unit.color);
     else {g.lineStyle(3,c,.8*opacity);g.strokeCircle(mid,y-42,25+25*k);line(mid-dir*16,y-42,mid+dir*16,y-42,4,.9)}
   }
   else if(f.kind==='immortal'){ring(140,174,6,.85);ring(126,160,2,.8);for(let j=0;j<8;j++){let t=j*Math.PI/4+k*8;let xx=x+Math.cos(t)*75,yy=y+Math.sin(t)*87;line(xx-5,yy,xx+5,yy,3,1);line(xx,yy-5,xx,yy+5,3,1)}}
   else if(f.kind==='burst'){const dir=f.unit.dir;g.fillStyle(c,.12*opacity);g.fillEllipse(x,y,115,150);ring(126,151,5,.8);for(let j=0;j<8;j++){const yy=y-65+j*18,off=30+((k*350+j*23)%90);line(x-dir*off,yy,x-dir*(off+75),yy,5,.8)}}
   else {ring(40+140*k,45+120*k,2,a)}
  }
  for(const p of this.particles){g.fillStyle(p.color,p.life/p.max);g.fillCircle(p.x,p.y,2.5)}
  if(this.shake>0){g.lineStyle(4,0xffffff,this.shake*.8);g.strokeRect(1,1,W-2,H-2)}
 }
}
