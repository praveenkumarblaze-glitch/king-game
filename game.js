'use strict';
const cv=document.getElementById('c'),g=cv.getContext('2d'),ov=document.getElementById('ov');
const W=960,H=540,GY=455;
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

/* ---------- sound ---------- */
let ac=null,muted=false,musicStep=0,musicClock=0;
function audioOn(){try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();}catch(e){}}
function tone(f,d,type='square',v=.05,slide=0,delay=0){if(!ac||muted)return;const t=ac.currentTime+delay,o=ac.createOscillator(),a=ac.createGain();
o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+d);}
const SFX={jump:()=>tone(260,.14,'square',.035,260),slash:()=>tone(520,.09,'sawtooth',.035,-380),hit:()=>tone(150,.1,'square',.06,-70),
hurt:()=>tone(220,.25,'sawtooth',.07,-160),coin:()=>{tone(990,.07,'square',.03);tone(1320,.1,'square',.03,0,.06)},
fire:()=>tone(180,.35,'sawtooth',.06,300),ice:()=>{tone(1200,.2,'triangle',.07,-700);tone(1600,.18,'triangle',.04,-900,.04)},
zap:()=>{for(let i=0;i<6;i++)tone(rnd(200,1500),.05,'sawtooth',.06,0,i*.03)},roar:()=>{tone(110,.8,'sawtooth',.1,-60);tone(80,.9,'square',.07,-30)},
boom:()=>tone(100,.5,'sawtooth',.1,-65),win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.09,0,i*.13)),
no:()=>tone(120,.1,'square',.04)};
function music(){if(++musicClock<18||state!=='play')return;musicClock=0;
const tune=boss?[110,110,131,110,147,110,131,98]:[196,0,247,294,0,247,220,0,175,0,220,262,0,220,196,0];
const f=tune[musicStep++%tune.length];if(f)tone(f,.22,'triangle',boss?.05:.03);}

/* ---------- input ---------- */
const keys={},tapped={};
const MAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump',KeyJ:'attack',KeyX:'attack',
Digit1:'p1',Numpad1:'p1',Digit2:'p2',Numpad2:'p2',Digit3:'p3',Numpad3:'p3',KeyR:'royal'};
function press(k){if(!keys[k])tapped[k]=true;keys[k]=true;}
function release(k){keys[k]=false;}
function clearKeys(){for(const k in keys)keys[k]=false;for(const k in tapped)delete tapped[k];}
addEventListener('keydown',e=>{audioOn();if(e.code==='KeyP'||e.code==='Escape'){togglePause();return;}if(e.code==='KeyM'){toggleMute();return;}
const k=MAP[e.code];if(k&&state==='play'){e.preventDefault();press(k);}});
addEventListener('keyup',e=>{const k=MAP[e.code];if(k)release(k);});
addEventListener('blur',clearKeys);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')togglePause();});
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k;
b.addEventListener('pointerdown',e=>{e.preventDefault();audioOn();b.classList.add('on');if(state==='play')press(k);});
['pointerup','pointercancel','pointerleave','lostpointercapture'].forEach(n=>b.addEventListener(n,()=>{b.classList.remove('on');release(k);}));
b.addEventListener('contextmenu',e=>e.preventDefault());});
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
addEventListener('touchstart',()=>{if(!document.body.classList.contains('touch')){document.body.classList.add('touch');fit();}},{passive:true});
function fit(){const a=document.getElementById('app'),portrait=innerHeight>innerWidth;
let w=a.clientWidth,h=a.clientHeight-(portrait?44:4);const s=Math.min(w/W,h/H);cv.style.width=W*s+'px';cv.style.height=H*s+'px';}
addEventListener('resize',fit);

/* ---------- levels ---------- */
const LV=[
{name:'Green Forest',theme:'forest',w:3900,ground:[[0,900],[1010,1900],[2020,2750],[2870,3900]],
 plats:[[420,350,150],[640,270,130],[1250,355,140],[1480,280,150],[2250,350,160],[3050,350,150],[3290,270,140]],
 spikes:[[1620,70],[2480,60]],enemies:[['wolf',680],['bandit',1300],['wolf',1760],['bandit',2250],['wolf',2650],['bandit',3150],['wolf',3420],['bandit',3560]],
 checks:[2060],hearts:[[1550,240],[3350,230]],boss:null,
 intro:'The dragon flew east. Cross the Green Forest and sharpen your sword.',
 tip:'Press J to attack. Hit three times quickly for a strong finishing blow.'},
{name:'Shadow Cave',theme:'cave',w:4200,ground:[[0,760],[880,1650],[1775,2450],[2560,4200]],
 plats:[[330,350,130],[1050,345,140],[1290,265,130],[1980,350,150],[2700,345,140],[2930,265,140]],
 spikes:[[600,60],[1400,70],[2230,70]],enemies:[['spider',480],['bat',800],['spider',1150],['bat',1500],['spider',1900],['bat',2150],['spider',2750],['bat',2900],['spider',3020]],
 checks:[1800,3120],hearts:[[1350,225],[3000,225]],boss:'spider',
 intro:'The Spider Queen guards the first stolen power in the darkness.',
 tip:'Jump over her webs. Attack when she rests after a leap.'},
{name:'Ice Mountain',theme:'ice',w:4300,ground:[[0,820],[935,1600],[1725,2500],[2620,4300]],
 plats:[[380,345,140],[1100,350,130],[1320,270,130],[2000,345,150],[2230,265,130],[2800,350,150]],
 spikes:[[640,60],[1450,60],[2350,70]],enemies:[['iceman',500],['snowbeast',1150],['bat',1650],['iceman',1900],['snowbeast',2180],['iceman',2750],['bat',2900],['snowbeast',3050]],
 checks:[1760,3200],hearts:[[1385,230],[2290,225]],boss:'giant',
 intro:'The Frost Giant waits on the peak. Your new Fire Sword can melt his strength.',
 tip:'Press 1 for the Fire Sword. Jump over the ground shockwaves.'},
{name:'Dark Desert',theme:'desert',w:4500,ground:[[0,780],[900,1580],[1710,2420],[2550,3000],[3115,4500]],
 plats:[[350,350,140],[1000,345,140],[1230,265,140],[1950,350,150],[2180,270,130],[2700,345,130]],
 spikes:[[560,70],[1420,70],[2100,60],[2800,60]],enemies:[['skeleton',460],['scorpion',1100],['skeleton',1350],['bat',1650],['scorpion',1900],['skeleton',2300],['scorpion',2650],['skeleton',3180],['bat',3250],['scorpion',3330]],
 checks:[1740,3420],hearts:[[1300,225],[2240,230]],boss:'knight',
 intro:'The Black Knight holds the last power beneath a starless sky.',
 tip:'When he flashes red, get ready to jump over his charge. Press 2 to freeze him.'},
{name:'Fire Castle',theme:'castle',w:4100,ground:[[0,700],[820,1450],[1575,2200],[2320,4100]],
 plats:[[300,350,140],[920,345,130],[1150,265,140],[1800,350,150],[2500,345,150],[2740,265,130]],
 spikes:[[520,60],[1300,60],[1950,70],[2680,60]],enemies:[['guard',480],['imp',760],['guard',1050],['imp',1500],['guard',1720],['guard',2100],['imp',2260],['guard',2560],['imp',2800]],
 checks:[1600,3000],hearts:[[1220,225],[2800,225],[3080,410]],boss:'dragon',
 intro:'Queen Meera is inside. Agnivor is waiting. Use every power you have won.',
 tip:'Each stage of the dragon needs a different power. Watch the message at the top.'}
];
const ETYPE={wolf:{w:48,h:30,hp:24,sp:1.9,dmg:10},bandit:{w:26,h:46,hp:30,sp:1.1,dmg:10},spider:{w:40,h:26,hp:28,sp:1.5,dmg:10},
bat:{w:30,h:22,hp:12,sp:1.3,dmg:8,fly:1},iceman:{w:28,h:48,hp:44,sp:1.1,dmg:12},snowbeast:{w:46,h:44,hp:55,sp:1,dmg:13},
skeleton:{w:26,h:48,hp:46,sp:1.3,dmg:12},scorpion:{w:46,h:26,hp:42,sp:1.7,dmg:12},guard:{w:30,h:50,hp:56,sp:1.3,dmg:13},
imp:{w:40,h:30,hp:30,sp:1.2,dmg:10,fly:1,shoot:1}};
const BTYPE={spider:{name:'Spider Queen',w:130,h:80,hp:230,dmg:14},giant:{name:'Frost Giant',w:100,h:140,hp:340,dmg:16},
knight:{name:'Black Knight',w:50,h:84,hp:360,dmg:16},dragon:{name:'Dragon Agnivor',w:190,h:120,hp:200,dmg:18}};
const REWARD={0:['Sword Skill','Your third quick strike now throws a sword wave.'],
1:['🔥 Fire Sword','Press 1. Your blade burns for 7 seconds. Each swing throws fire.'],
2:['❄️ Ice Blast','Press 2. A seeking ice shard freezes what it hits.'],
3:['⚡ Thunder Strike','Press 3. Lightning hits every enemy near you.']};

/* ---------- state ---------- */
let state='menu',lvl=0,L=null,P,enemies=[],shots=[],parts=[],texts=[],coins=[],hearts=[],boss=null,bossDone=false,arena=0,cam=0,shake=0,flash=0,tick=0;
let score=0,lives=3,easy=false,banner='',bannerT=0,checkX=60,safeX=60,cine=null,deaths=0,playFrames=0,levelScore=0;
let saved=0;try{saved=clamp(+localStorage.getItem('lastking.level')||0,0,4);}catch(e){}
function save(n){saved=Math.max(saved,n);try{localStorage.setItem('lastking.level',saved);}catch(e){}}
const has=n=>lvl>=n+1; /* fire needs level index>=2, ice >=3, thunder >=4 */
const powers=()=>({fire:has(1),ice:has(2),thunder:has(3),wave:lvl>=1});
function newPlayer(x){return{x,y:GY-50,w:26,h:50,vx:0,vy:0,dir:1,ground:false,hp:100,mp:100,inv:60,atk:0,atkCd:0,combo:0,comboT:0,fireT:0,slow:0,coyote:0,buffer:0,walk:0,swing:0};}
function say(t,d=200){banner=t;bannerT=d;}
function mkEnemy(t,x){const d=ETYPE[t],seg=L.ground.find(s=>x>=s[0]&&x<=s[1])||[x-120,x+120];
return{t,x,y:d.fly?290:GY-d.h,w:d.w,h:d.h,hp:d.hp,max:d.hp,min:d.fly?x-170:seg[0]+4,lim:d.fly?x+170:seg[1]-d.w-4,dir:-1,frz:0,flash:0,cd:rnd(60,140),base:290,ph:rnd(0,9),kb:0};}
function loadLevel(i){lvl=i;L=LV[i];enemies=L.enemies.map(e=>mkEnemy(e[0],e[1]));shots=[];parts=[];texts=[];boss=null;bossDone=false;cine=null;
arena=L.w-W;checkX=60;safeX=60;cam=0;shake=0;flash=0;P=newPlayer(60);lives=easy?5:3;levelScore=score;
coins=[];L.plats.forEach(p=>{for(let k=0;k<3;k++)coins.push({x:p[0]+p[2]/2-34+k*34,y:p[1]-28})});
L.ground.slice(1).forEach(s=>{for(let k=0;k<4;k++)coins.push({x:s[0]-105+k*30,y:GY-100-Math.sin((k+.5)/4*Math.PI)*45})});
hearts=L.hearts.map(h=>({x:h[0],y:h[1]}));}
function startPlay(){state='play';ov.style.display='none';clearKeys();say(L.tip,330);}

/* ---------- effects ---------- */
function burst(x,y,color,n=12,sp=4,grav=.12){for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-sp,sp),vy:rnd(-sp,sp*.6),life:rnd(18,40),color,r:rnd(2,5),g:grav});}
function floatText(x,y,t,color='#fff'){texts.push({x,y,t,color,life:50});}

/* ---------- combat ---------- */
function hurtPlayer(d,fromX){if(P.inv>0||cine)return;P.hp-=Math.round(d*(easy?.55:1));P.inv=65;P.vy=-6;P.vx=P.x<fromX?-6:6;P.kb=14;shake=9;SFX.hurt();
burst(P.x+13,P.y+20,'#ff4d4d',10);if(P.hp<=0)die();}
function die(){P.hp=0;deaths++;lives--;state='dead';SFX.boom();
if(lives>0)screen(`<h2>The King has fallen</h2><p>Lives left: ${lives}</p>`,[['Rise again',respawn,1]]);
else screen(`<h2>Game Over</h2><p>The kingdom still needs you. Try this level again.</p>`,[['Retry level',()=>{score=levelScore;const b=checkX,ph=boss&&boss.t==='dragon'?boss.phase:1;loadLevel(lvl);if(b>=arena-300){checkX=b;safeX=b;P.x=b;cam=clamp(b-300,0,L.w-W);dragonStart=ph;}startPlay();},1],['Main menu',menu]]);}
function respawn(){const fighting=!!boss&&!bossDone;P=newPlayer(fighting?arena+60:checkX);shots=[];
if(fighting){if(boss.t==='dragon'){dragonStart=boss.phase;}boss=null;spawnBoss();}
startPlay();}
function damageEnemy(e,d,kind){e.hp-=d;e.flash=8;SFX.hit();burst(e.x+e.w/2,e.y+e.h/2,kind==='ice'?'#aef':kind==='fire'?'#ff8c2b':'#ffe08a',8);
floatText(e.x+e.w/2,e.y,Math.round(d));if(kind==='sword'||kind==='fire')e.kb=P.dir*6;
if(e.hp<=0){score+=100;burst(e.x+e.w/2,e.y+e.h/2,'#c9b8ff',20,5);P.mp=Math.min(100,P.mp+10);}}
function damageBoss(d,kind){const b=boss;if(!b||bossDone||b.dead||b.intro>0)return false;
if(b.t==='dragon'){if(b.weak||b.change>0)return false;
 if(b.phase===1){if(kind==='ice'){if(b.mode!=='down'){b.mode='fall';b.vy=0;say('His wings are frozen! Strike him with your sword!',170);burst(b.x+95,b.y+40,'#bff',35,6);SFX.roar();}d=14;}}
 else if(b.phase===2){if(b.armor){if(kind==='thunder'){b.armor=false;b.broken=480;b.stun=90;b.mode='idle';say('Armour broken! Attack now!',170);burst(b.x+95,b.y+60,'#ffd23c',50,8);d=25;}
   else{if(b.blockMsg<=0){floatText(b.x+95,b.y,'ARMOUR! Use ⚡ (3)','#ffd23c');b.blockMsg=50;}SFX.no();return true;}}}
 else if(b.phase===3){if(kind!=='fire'){d*=.15;if(b.blockMsg<=0){floatText(b.x+95,b.y,'Use 🔥 Fire Sword (1)','#ff9d4d');b.blockMsg=70;}}}}
else{if(b.t==='giant'&&kind==='fire')d*=1.4;
 if(kind==='ice'&&b.frzCd<=0){b.frz=easy?110:80;b.frzCd=360;}}
b.hp-=d;b.flash=8;SFX.hit();floatText(b.x+b.w/2+rnd(-20,20),b.y+10,Math.max(1,Math.round(d)),'#ffe08a');
burst(clamp(P.x+P.dir*50,b.x,b.x+b.w),clamp(P.y+10,b.y,b.y+b.h),kind==='ice'?'#aef':'#ff9d4d',8);
if(b.hp<=0){b.hp=0;if(b.t==='dragon')dragonPhaseEnd();else killBoss();}
return true;}
function attack(){if(P.atkCd>0)return;P.combo=P.comboT>0?(P.combo+1)%3:0;P.comboT=40;P.atk=14;P.atkCd=P.combo===2?26:17;P.hitList=[];SFX.slash();
if(P.fireT>0){shots.push({kind:'fire',own:1,x:P.x+13+P.dir*24,y:P.y+22,vx:P.dir*9,vy:0,r:13,life:34,dmg:16});SFX.fire();}
else if(P.combo===2&&powers().wave)shots.push({kind:'wave',own:1,x:P.x+13+P.dir*30,y:P.y+22,vx:P.dir*10,vy:0,r:12,life:24,dmg:12});}
function swordCheck(){if(P.atk<=3||P.atk>12)return;const reach=62,box={x:P.dir>0?P.x+10:P.x+16-reach,y:P.y-14,w:reach,h:P.h+20};
const fire=P.fireT>0,d=(P.combo===2?22:12)*(fire?1.8:1),kind=fire?'fire':'sword';
for(const e of enemies)if(e.hp>0&&!P.hitList.includes(e)&&hit(box,e)){P.hitList.push(e);damageEnemy(e,d,kind);}
if(boss&&!P.hitList.includes(boss)&&hit(box,bossBox())){P.hitList.push(boss);damageBoss(d,kind);}
for(const s of shots)if(!s.own&&s.kind!=='shock'&&s.kind!=='meteor'&&hit(box,{x:s.x-s.r,y:s.y-s.r,w:s.r*2,h:s.r*2})){s.life=0;burst(s.x,s.y,'#fff',8);}}
function targets(){const a=enemies.filter(e=>e.hp>0&&e.x+e.w>cam-20&&e.x<cam+W+20);if(boss&&!bossDone&&!boss.dead)a.push(boss);return a;}
function nearest(){let best=null,bd=1e9;for(const t of targets()){const d=Math.abs(t.x+t.w/2-P.x)+(((t.x+t.w/2-P.x)*P.dir<0)?250:0);if(d<bd){bd=d;best=t;}}return best;}
function usePower(n){const p=powers(),info=[null,['fire',35],['ice',25],['thunder',40]][n];if(!p[info[0]]){floatText(P.x,P.y-8,'Not unlocked yet','#ccc');SFX.no();return;}
if(P.mp<info[1]){floatText(P.x,P.y-8,'Need more magic','#8cf');SFX.no();return;}
if(n===1&&P.fireT>60){return;}
P.mp-=info[1];
if(n===1){P.fireT=420;SFX.fire();burst(P.x+13,P.y+20,'#ff7a1a',30,5);floatText(P.x,P.y-12,'FIRE SWORD','#ff9d4d');}
if(n===2){const t=nearest();if(t)P.dir=t.x+t.w/2<P.x?-1:1;shots.push({kind:'ice',own:1,x:P.x+13+P.dir*20,y:P.y+18,vx:P.dir*10,vy:0,r:12,life:110,dmg:18,seek:t});SFX.ice();}
if(n===3){SFX.zap();flash=10;shake=10;let any=false;for(const t of targets()){const cx=t.x+t.w/2;if(Math.abs(cx-P.x)<520){any=true;parts.push({bolt:true,x:cx,y:t.y+t.h/2,life:16});
 if(t===boss)damageBoss(38,'thunder');else damageEnemy(t,45,'thunder');}}
 if(!any)parts.push({bolt:true,x:P.x+P.dir*150,y:GY,life:16});}}

/* ---------- bosses ---------- */
let dragonStart=1;
function spawnBoss(){const d=BTYPE[L.boss],hpx=easy?.75:1;
boss={t:L.boss,x:arena+W-d.w-80,y:GY-d.h,w:d.w,h:d.h,hp:d.hp*hpx,max:d.hp*hpx,vx:0,vy:0,dir:-1,mode:'idle',timer:70,flash:0,frz:0,frzCd:0,intro:90,phase:1,blockMsg:0,armor:false,broken:0,stun:0,change:0,weak:false,count:0,dead:false};
if(boss.t==='dragon'){boss.x=arena+560;boss.y=90;boss.mode='fly';setPhase(dragonStart);dragonStart=1;}
else say(BTYPE[L.boss].name+' appears!',110);SFX.roar();}
function bossBox(){const b=boss;return{x:b.x,y:b.y,w:b.w,h:b.h};}
function setPhase(n){const b=boss,base=[200,230,230][n-1]*(easy?.75:1);b.phase=n;b.max=base;b.hp=base;b.armor=n===2;b.broken=0;b.stun=0;b.weak=false;b.timer=90;b.vx=0;b.vy=0;
b.mode=n===1?'fly':'idle';if(n>1)b.y=GY-b.h;
say(['Stage 1: He is flying! Press 2 (Ice Blast) to freeze his wings.','Stage 2: Fire armour! Press 3 (Thunder Strike) to break it.','Stage 3: His heart crystal glows! Press 1 and strike with the Fire Sword.'][n-1],300);}
function dragonPhaseEnd(){const b=boss;shots=[];SFX.roar();shake=20;flash=12;burst(b.x+95,b.y+60,'#ff8c2b',60,9);P.mp=100;P.hp=Math.min(100,P.hp+35);score+=500;
if(b.phase<3){b.change=110;b.nextPhase=b.phase+1;}else{b.weak=true;b.mode='idle';b.y=GY-b.h;say('Agnivor is weak! Press R (👑) for the Royal Power Strike!',99999);}}
function killBoss(){const b=boss;b.dead=true;bossDone=true;shots=[];score+=1000;SFX.boom();SFX.win();shake=18;flash=10;
for(let i=0;i<6;i++)burst(b.x+rnd(0,b.w),b.y+rnd(0,b.h),['#ffe08a','#c9b8ff','#fff'][i%3],25,7);say(BTYPE[b.t].name+' is defeated! Go to the golden gate →',400);boss=null;}
const shoot=(o)=>shots.push(Object.assign({own:0,life:200,g:0},o));
function aimed(x,y,sp,kind,r,dmg){const dx=P.x+13-x,dy=P.y+25-y,m=Math.hypot(dx,dy)||1;shoot({kind,x,y,vx:dx/m*sp,vy:dy/m*sp,r,dmg});}
function shockwaves(x,sp=5){for(const s of[-1,1])shoot({kind:'shock',x,y:GY-14,vx:s*sp,vy:0,r:13,dmg:14,life:150});}
function updateBoss(){const b=boss;if(!b||bossDone)return;b.flash--;b.blockMsg--;b.frzCd--;
if(b.intro>0){b.intro--;return;}
const px=P.x+13,cx=b.x+b.w/2,lo=arena+20,hi=arena+W-b.w-20;
if(b.t==='dragon'){dragonAI(b,px,cx,lo,hi);}
else{
 if(b.frz>0){b.frz--;if(b.y<GY-b.h){b.vy+=.6;b.y=Math.min(GY-b.h,b.y+b.vy);}return;}
 if(b.mode==='idle'){b.dir=px<cx?-1:1;if(b.t!=='spider'&&Math.abs(px-cx)>110)b.x+=b.dir*(b.t==='knight'?1.5:.8);
  if(--b.timer<=0){b.count++;b.mode='warn';b.timer=easy?55:40;
   if(b.t==='spider')b.next=b.count%2?'leap':'web';else if(b.t==='giant')b.next=b.count%2?'slam':'rock';else b.next=['charge','wave','leap'][b.count%3];}}
 else if(b.mode==='warn'){b.dir=px<cx?-1:1;if(--b.timer<=0){const n=b.next;
   if(n==='leap'){b.mode='air';b.vy=-14;b.vx=clamp((px-cx)/47,-8,8);}
   else if(n==='web'){for(const a of[-.8,0,.8])shoot({kind:'web',x:cx+b.dir*50,y:b.y+35,vx:b.dir*(5-Math.abs(a)),vy:a*2-1,g:.08,r:10,dmg:10});b.mode='rest';b.timer=70;}
   else if(n==='slam'){b.mode='rest';b.timer=80;shake=16;SFX.boom();shockwaves(cx);}
   else if(n==='rock'){for(const k of[.75,1,1.25])shoot({kind:'rock',x:cx,y:b.y+10,vx:(px-cx)/62*k,vy:-9,g:.3,r:14,dmg:13});b.mode='rest';b.timer=75;}
   else if(n==='charge'){b.mode='charge';b.vx=b.dir*(easy?7:8.5);b.timer=70;SFX.slash();}
   else{shoot({kind:'dark',x:cx+b.dir*30,y:GY-28,vx:b.dir*6,vy:0,r:15,dmg:14});SFX.slash();b.mode='rest';b.timer=65;}}}
 else if(b.mode==='air'){b.vy+=.6;b.y+=b.vy;b.x+=b.vx;if(b.y>=GY-b.h&&b.vy>0){b.y=GY-b.h;shake=10;SFX.boom();if(b.t==='knight')shockwaves(b.x+b.w/2,5);b.mode='rest';b.timer=70;}}
 else if(b.mode==='charge'){b.x+=b.vx;if(--b.timer<=0||b.x<=lo||b.x>=hi){b.mode='rest';b.timer=75;}}
 else if(b.mode==='rest'){if(--b.timer<=0){b.mode='idle';b.timer=b.hp<b.max/2?35:60;}}
 b.x=clamp(b.x,lo,hi);}
if(boss&&!boss.dead&&!boss.weak&&boss.change<=0&&boss.mode!=='down'&&boss.mode!=='rest'&&!(boss.stun>0)){
 const bb={x:boss.x+14,y:boss.y+14,w:boss.w-28,h:boss.h-14};if(hit(P,bb))hurtPlayer(BTYPE[boss.t].dmg,boss.x+boss.w/2);}}
function dragonAI(b,px,cx,lo,hi){
if(b.change>0){if(--b.change===0)setPhase(b.nextPhase);return;}
if(b.weak){b.y=Math.min(GY-b.h,b.y+5);return;}
const mouth=()=>({x:b.x+(b.dir>0?b.w+18:-18),y:b.y+30});
if(b.phase===1){
 if(b.mode==='fly'){b.dir=px<cx?-1:1;const tx=arena+W/2-95+Math.sin(tick/90)*320;b.x+=clamp(tx-b.x,-3,3);b.y+=clamp(105+Math.sin(tick/35)*30-b.y,-3,3);
  if(--b.timer<=0){const m=mouth();aimed(m.x,m.y,easy?4:5,'fireball',13,14);SFX.fire();b.count++;b.timer=b.count%3===0?105:34;}}
 else if(b.mode==='fall'){b.vy+=.5;b.y+=b.vy;if(b.y>=GY-b.h){b.y=GY-b.h;b.mode='down';b.timer=easy?380:300;shake=18;SFX.boom();}}
 else if(b.mode==='down'){if(--b.timer<=0){b.mode='fly';b.timer=60;say('He is flying again! Press 2 to freeze him.',130);}}
 return;}
if(b.phase===2){if(b.broken>0&&--b.broken===0){b.armor=true;say('His armour is back! Press 3 again.',150);}if(b.stun>0){b.stun--;return;}}
const fast=b.phase===3;
if(b.mode==='idle'){b.dir=px<cx?-1:1;if(Math.abs(px-cx)>190)b.x+=b.dir*(fast?1.8:1);
 if(--b.timer<=0){b.count++;b.mode='warn';b.timer=easy?60:44;b.next=fast?['breath','meteor','charge','stomp'][b.count%4]:['breath','stomp','fireball'][b.count%3];}}
else if(b.mode==='warn'){if(--b.timer<=0){
 if(b.next==='breath'){b.mode='breath';b.timer=55;SFX.fire();}
 else if(b.next==='stomp'){shockwaves(cx,fast?6:5);shake=16;SFX.boom();b.mode='rest';b.timer=fast?55:75;}
 else if(b.next==='fireball'){const m=mouth();for(const v of[-1,0,1]){aimed(m.x,m.y,4.5,'fireball',13,13);shots[shots.length-1].vy+=v*1.4;}SFX.fire();b.mode='rest';b.timer=60;}
 else if(b.next==='meteor'){for(let i=0;i<5;i++){const mx=i===0?px:arena+rnd(60,W-60);shoot({kind:'meteor',x:mx,y:-40-i*55,vx:0,vy:0,g:.12,r:15,dmg:13,life:240});}SFX.roar();b.mode='rest';b.timer=100;}
 else{b.mode='charge';b.vx=b.dir*(easy?6.5:8);b.timer=60;SFX.roar();}}}
else if(b.mode==='breath'){const m=mouth();if(b.timer%3===0)shoot({kind:'flame',x:m.x,y:m.y+10,vx:b.dir*rnd(6,8),vy:rnd(1.2,3.2),r:11,dmg:12,life:46});if(--b.timer<=0){b.mode='rest';b.timer=fast?55:80;}}
else if(b.mode==='charge'){b.x+=b.vx;if(--b.timer<=0||b.x<=lo||b.x>=hi){b.mode='rest';b.timer=60;}}
else if(b.mode==='rest'){if(--b.timer<=0){b.mode='idle';b.timer=fast?30:50;}}
b.x=clamp(b.x,lo,hi);}
function royalStrike(){if(!boss||!boss.weak){floatText(P.x,P.y-10,'Save it for the final blow','#ffd23c');return;}
cine={t:0,x:boss.x+95,y:boss.y+60};shots=[];clearKeys();bannerT=0;P.dir=boss.x+95<P.x?-1:1;SFX.win();}

/* ---------- update ---------- */
function update(){tick++;
if(state==='ending'){endT++;updateFx();if(endT%12===0&&endT>520)burst(rnd(100,860),rnd(60,220),['#ffd23c','#ff6aa8','#6ad1ff','#8dff8a'][endT/12%4|0],26,4,.06);return;}
if(state!=='play')return;playFrames++;music();if(bannerT>0)bannerT--;if(shake>0)shake*=.88;if(flash>0)flash--;
if(cine){cine.t++;const bx=cine.x,by=cine.y;
 if(cine.t<110){const c=['#ff6a2b','#8fe8ff','#ffe23c'][cine.t%3];const a=rnd(0,TAU);parts.push({x:P.x+13+Math.cos(a)*70,y:P.y+20+Math.sin(a)*70,vx:-Math.cos(a)*3.5,vy:-Math.sin(a)*3.5,life:20,color:c,r:4,g:0});if(cine.t%30===0)tone(200+cine.t*7,.3,'sawtooth',.06,200);}
 if(cine.t===110){flash=22;shake=26;SFX.zap();SFX.boom();}
 if(cine.t>110&&cine.t<230){shake=Math.max(shake,8);if(cine.t%7===0){burst(bx+rnd(-80,80),by+rnd(-55,55),['#ff6a2b','#ffe23c','#fff'][cine.t%3],25,7);SFX.hit();}}
 if(cine.t===230){burst(bx,by,'#fff',90,12);SFX.roar();boss=null;bossDone=true;score+=3000;}
 if(cine.t>300){cine=null;ending();}
 updateFx();return;}
/* player */
P.inv--;P.atkCd--;P.comboT--;if(P.atk>0)P.atk--;if(P.fireT>0)P.fireT--;if(P.slow>0)P.slow--;if(P.kb>0)P.kb--;
P.mp=Math.min(100,P.mp+(boss?.24:.15));
const sp=P.slow>0?2.4:4.6;
if(!(P.kb>0)){const mv=(keys.right?1:0)-(keys.left?1:0);P.vx=mv*sp;if(mv)P.dir=mv;}
if(P.vx&&P.ground)P.walk+=.25;
P.coyote=P.ground?7:P.coyote-1;P.buffer=tapped.jump?8:P.buffer-1;
if(P.buffer>0&&P.coyote>0){P.vy=-13;P.buffer=0;P.coyote=0;P.ground=false;SFX.jump();burst(P.x+13,P.y+50,'#d8cfae',5,2);}
if(!keys.jump&&!tapped.jump&&P.vy<-5)P.vy=-5;
if(tapped.attack)attack();if(tapped.p1)usePower(1);if(tapped.p2)usePower(2);if(tapped.p3)usePower(3);if(tapped.royal&&lvl===4)royalStrike();
for(const k in tapped)delete tapped[k];
if(cine||state!=='play')return;
const oldBottom=P.y+P.h;P.vy=Math.min(14,P.vy+.6);P.x+=P.vx;P.y+=P.vy;P.ground=false;
const left=boss&&!bossDone?arena:0;P.x=clamp(P.x,left,L.w-P.w);
const feet=P.y+P.h;
if(P.vy>=0){for(const s of L.ground)if(P.x+P.w-4>s[0]&&P.x+4<s[1]&&oldBottom<=GY+1&&feet>=GY){P.y=GY-P.h;P.vy=0;P.ground=true;
   if(P.x>s[0]+30&&P.x<s[1]-60&&!L.spikes.some(k=>P.x+P.w>k[0]-40&&P.x<k[0]+k[1]+40))safeX=P.x;}
 for(const p of L.plats)if(P.x+P.w>p[0]&&P.x<p[0]+p[2]&&oldBottom<=p[1]+1&&feet>=p[1]){P.y=p[1]-P.h;P.vy=0;P.ground=true;}}
if(P.y>H+60){P.hp-=easy?8:15;SFX.hurt();if(P.hp<=0){die();return;}P.x=safeX;P.y=GY-P.h;P.vx=P.vy=0;P.inv=80;}
for(const k of L.spikes)if(hit(P,{x:k[0]+5,y:GY-14,w:k[1]-10,h:14}))hurtPlayer(12,k[0]+k[1]/2);
if(state!=='play')return;
swordCheck();
for(const c of L.checks)if(P.x>c&&checkX<c){checkX=c;P.hp=Math.min(100,P.hp+30);floatText(c,GY-110,'CHECKPOINT','#8dff8a');SFX.win();}
coins=coins.filter(c=>{if(hit(P,{x:c.x-9,y:c.y-9,w:18,h:18})){score+=10;SFX.coin();burst(c.x,c.y,'#ffd23c',5,2);return false;}return true;});
hearts=hearts.filter(h=>{if(P.hp<100&&hit(P,{x:h.x-13,y:h.y-13,w:26,h:26})){P.hp=Math.min(100,P.hp+35);SFX.win();floatText(h.x,h.y,'+35 health','#ff8aa0');return false;}return true;});
/* enemies */
for(const e of enemies){if(e.hp<=0||e.x>cam+W+120||e.x<cam-200)continue;const d=ETYPE[e.t];e.flash--;
 if(e.frz>0){e.frz--;continue;}
 if(e.kb){e.x+=e.kb;e.kb*=.75;if(Math.abs(e.kb)<.5)e.kb=0;}
 const dx=P.x-e.x,near=Math.abs(dx)<260;
 if(near&&Math.abs(dx)>8)e.dir=dx<0?-1:1;
 e.x+=e.dir*d.sp*(near?1.15:.7);if(e.x<=e.min){e.x=e.min;e.dir=1;}if(e.x>=e.lim){e.x=e.lim;e.dir=-1;}
 if(d.fly){e.ph+=.05;const ty=near&&!d.shoot?P.y+8+Math.sin(e.ph*2)*28:e.base+Math.sin(e.ph)*35;e.y+=clamp(ty-e.y,-1.4,1.4);}
 if(d.shoot&&near&&--e.cd<=0){aimed(e.x+e.w/2,e.y+e.h/2,3.6,'fireball',8,9);e.cd=150;}
 if(hit(P,{x:e.x+4,y:e.y+4,w:e.w-8,h:e.h-4}))hurtPlayer(d.dmg,e.x+e.w/2);
 if(state!=='play')return;}
/* boss trigger and exit */
if(L.boss&&!boss&&!bossDone&&P.x>arena+90){enemies=[];shots=[];checkX=arena-120;safeX=arena+60;spawnBoss();}
updateBoss();if(state!=='play')return;
/* shots */
for(const s of shots){s.life--;
 if(s.seek){const t=s.seek;if(t.hp>0&&!t.dead){const dx=t.x+t.w/2-s.x,dy=t.y+t.h/2-s.y,m=Math.hypot(dx,dy)||1;s.vx+=(dx/m*11-s.vx)*.2;s.vy+=(dy/m*11-s.vy)*.2;}}
 s.vy+=s.g||0;s.x+=s.vx;s.y+=s.vy;
 const box={x:s.x-s.r,y:s.y-s.r,w:s.r*2,h:s.r*2};
 if(tick%2===0&&(s.kind==='fire'||s.kind==='fireball'||s.kind==='meteor'||s.kind==='ice'))parts.push({x:s.x,y:s.y,vx:rnd(-1,1),vy:rnd(-1,1),life:14,color:s.kind==='ice'?'#bff6ff':'#ff8c2b',r:rnd(2,5),g:0});
 if(s.own){for(const e of enemies)if(s.life>0&&e.hp>0&&hit(box,e)){s.life=0;damageEnemy(e,s.dmg,s.kind==='wave'?'sword':s.kind);if(s.kind==='ice')e.frz=180;}
  if(s.life>0&&boss&&hit(box,bossBox())){if(damageBoss(s.dmg,s.kind==='wave'?'sword':s.kind))s.life=0;}}
 else{if(hit(P,box)&&s.life>0&&P.inv<=0){if(s.kind==='web')P.slow=110;hurtPlayer(s.dmg,s.x-s.vx*5);s.life=0;if(state!=='play')return;}
  if(s.y>GY&&s.kind!=='shock'){s.life=0;burst(s.x,GY,s.kind==='rock'?'#cdefff':s.kind==='web'?'#ddd':'#ff8c2b',8,3);}}}
shots=shots.filter(s=>s.life>0&&s.x>cam-100&&s.x<cam+W+100&&s.y<H+50);
updateFx();
const target=boss&&!bossDone?arena:clamp(P.x-W*.38,0,L.w-W);cam+=(target-cam)*.12;
if(P.x>L.w-90&&P.ground&&(!L.boss||bossDone)&&lvl<4)levelClear();}
function updateFx(){for(const p of parts){p.life--;if(!p.bolt){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;}}parts=parts.filter(p=>p.life>0);if(parts.length>600)parts.splice(0,parts.length-600);
for(const t of texts){t.life--;t.y-=.7;}texts=texts.filter(t=>t.life>0);}

/* ---------- drawing helpers ---------- */
function rr(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();}
function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
function ell(x,y,a,b,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,rot,0,TAU);g.fill();}
function poly(pts,c){g.fillStyle=c;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill();}
function line(pts,c,w){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke();}
function glow(x,y,r,c){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,'transparent');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
function text(t,x,y,size,c='#fff',align='center',font='Nunito, sans-serif'){g.font=`800 ${size}px ${font}`;g.textAlign=align;g.lineWidth=4;g.strokeStyle='#150d28';g.lineJoin='round';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y);}

const THEME={forest:{sky:['#6fc4f0','#d9f3c9'],far:'#7fae8c',mid:'#47805a',top:'#5fbf4a',soil:'#6b4528',plat:'#8a5a30'},
cave:{sky:['#120c22','#33244d'],far:'#2a1d40',mid:'#3b2a55',top:'#7a67a0',soil:'#2c2140',plat:'#554272'},
ice:{sky:['#5d86c9','#d8efff'],far:'#a9c6ea',mid:'#7e9fd0',top:'#ffffff',soil:'#6f93bd',plat:'#a8d8f0'},
desert:{sky:['#1c1440','#a8506a'],far:'#6a3d63',mid:'#8a5149',top:'#e0a85a',soil:'#8c5a33',plat:'#a8743f'},
castle:{sky:['#1a0710','#8c2414'],far:'#3d1018',mid:'#27101a',top:'#8d6a6a',soil:'#33202a',plat:'#5c3d46'}};
function layer(speed,step,fn){const off=cam*speed;for(let i=Math.floor(off/step)-1;i*step-off<W+step;i++)fn(i*step-off,i,((i*73)%97+97)%97);}
function background(th){const t=THEME[th],gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,t.sky[0]);gr.addColorStop(1,t.sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
if(th==='forest'){circ(780,90,42,'#fff3a8');layer(.08,230,(x,i,r)=>ell(x,150+r%40-60,50,18,'#ffffffcc'));
 layer(.2,300,(x,i,r)=>poly([x-60,GY,x+150,230+r,x+360,GY],t.far));layer(.45,130,(x,i,r)=>{rr(x+40,330+r%40,16,130,4,'#4b3524');circ(x+48,320+r%40,44,t.mid);circ(x+20,345+r%40,30,t.mid);circ(x+78,345+r%40,32,'#528f63');});}
else if(th==='cave'){layer(.2,170,(x,i,r)=>{poly([x,0,x+80,0,x+40,110+r],t.far);poly([x+60,GY,x+130,300+r,x+200,GY],t.far);});
 layer(.45,260,(x,i,r)=>{poly([x,0,x+60,0,x+30,70+r%60],t.mid);glow(x+150,240+r,42,'#5ce1ff44');poly([x+150,225+r,x+158,245+r,x+150,262+r,x+142,245+r],'#7fe9ff');});}
else if(th==='ice'){layer(.15,330,(x,i,r)=>{poly([x-80,GY,x+160,130+r,x+400,GY],t.far);poly([x+110,180+r,x+160,130+r,x+210,180+r,x+185,170+r,x+160,190+r,x+135,170+r],'#fff');});
 layer(.4,150,(x,i,r)=>{for(let k=0;k<3;k++)poly([x+60-34+k*6,GY-k*30-r%25,x+60,GY-70-k*30-r%25,x+94-k*6,GY-k*30-r%25],t.mid);});
 for(let i=0;i<60;i++)circ(((i*167+tick*(.3+i%3*.2)-cam*.5)%W+W)%W,(i*91+tick*(1+i%4*.4))%H,1.8,'#fff');}
else if(th==='desert'){for(let i=0;i<50;i++)circ((i*211)%W,(i*97)%230,i%7?1:2,'#fff');circ(760,100,38,'#ffe9c9');circ(776,90,34,t.sky[0]);
 layer(.2,420,(x,i,r)=>{ell(x+200,GY+20,300,90+r,t.far);});layer(.35,520,(x,i,r)=>poly([x+80,GY,x+180,300+r%50,x+280,GY],'#5b3452'));
 layer(.55,340,(x,i,r)=>{line([x+80,GY,x+80,370],'#33442e',14);line([x+80,420,x+56,420,x+56,395],'#33442e',9);line([x+80,405,x+104,405,x+104,380],'#33442e',9);});}
else{layer(.15,380,(x,i,r)=>{rr(x+40,200+r,80,280,3,t.far);poly([x+30,200+r,x+80,130+r,x+130,200+r],t.far);rr(x+120,290,270,170,0,t.far);rr(x+72,240+r,16,26,8,'#ffae3d');});
 layer(.4,220,(x,i,r)=>{rr(x,300,42,170,2,t.mid);for(let k=0;k<3;k++)rr(x-6+k*20,285,14,18,1,t.mid);const f=Math.sin(tick/6+i)*4;glow(x+120,360,40,'#ff7a1a66');poly([x+110,366,x+120,335+f,x+130,366],'#ff8c2b');rr(x+114,366,12,22,2,'#55343a');});
 for(let i=0;i<35;i++)circ(((i*131-cam*.6+Math.sin(tick/30+i)*20)%W+W)%W,H-((i*77+tick*(.7+i%3*.4))%H),1.8,'#ffb14d');}}
function world(){const t=THEME[L.theme];
/* pits */
if(L.theme==='castle'){const f=Math.sin(tick/12)*3;g.fillStyle='#ff5a14';g.fillRect(cam,512+f,W,40);g.fillStyle='#ffc13b';g.fillRect(cam,512+f,W,4);}
for(const s of L.ground){const x=s[0],w=s[1]-s[0];if(x>cam+W||x+w<cam)continue;rr(x,GY,w,H-GY+20,6,t.soil);rr(x,GY,w,14,6,t.top);
 for(let k=x+20;k<x+w-20;k+=47){rr(k,GY+28+(k*13)%40,16,7,3,'#00000033');if(L.theme==='forest')line([k,GY,k+3,GY-8,k+6,GY,k+9,GY-6],'#3f9a35',2);}}
for(const p of L.plats){rr(p[0],p[1],p[2],18,7,t.plat);rr(p[0],p[1],p[2],7,4,t.top);for(let k=p[0]+18;k<p[0]+p[2]-10;k+=30)rr(k,p[1]+10,12,3,1,'#00000040');}
for(const k of L.spikes)for(let x=k[0];x<k[0]+k[1]-5;x+=14){poly([x,GY,x+7,GY-18,x+14,GY],L.theme==='ice'?'#d9f6ff':'#cfd2da');line([x+7,GY-17,x+10,GY-3],'#00000044',2);}
for(const c of L.checks){const on=checkX>=c;line([c,GY,c,GY-78],'#5a4632',5);poly([c,GY-78,c+38+Math.sin(tick/10)*4,GY-67,c,GY-54],on?'#46d160':'#9a93a8');}
if(lvl<4){const gx=L.w-70,open=!L.boss||bossDone;rr(gx-8,GY-112,66,112,28,'#8a7452');rr(gx,GY-102,50,102,22,open?'#ffe58a':'#2a2236');if(open)glow(gx+25,GY-50,80,'#ffe58a88');else for(let k=0;k<4;k++)line([gx+8+k*11,GY-90,gx+8+k*11,GY],'#6d6478',4);}
for(const c of coins){const s=Math.abs(Math.cos(tick/12+c.x));ell(c.x,c.y,8*s+1.5,9,'#e69a00');ell(c.x,c.y,5*s+.8,6,'#ffd94a');}
for(const h of hearts)heart(h.x,h.y+Math.sin(tick/15)*4,12,'#ff4d6d');}
function heart(x,y,r,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y+r);g.bezierCurveTo(x-r*1.8,y-r*.2,x-r*.7,y-r*1.4,x,y-r*.4);g.bezierCurveTo(x+r*.7,y-r*1.4,x+r*1.8,y-r*.2,x,y+r);g.fill();}

/* king: origin at feet centre, facing right */
function drawKing(x,y,dir,o={}){g.save();g.translate(x,y);g.scale(dir,1);const sw=o.run?Math.sin(o.walk):0,bob=o.run?Math.abs(Math.cos(o.walk))*2:Math.sin(tick/22)*.8;
const fl=Math.sin(tick/9)*3+(o.run?7:0);
poly([-6,-35-bob,-20-fl,-6,-12-fl/2,-9,-4,-4,5,-34-bob],'#c5243d');
const legs=o.air?[[-9,-5],[8,-9]]:[[-5+sw*10,-Math.max(0,sw)*5],[5-sw*10,-Math.max(0,-sw)*5]];
for(const [lx,ly] of legs){line([0,-18,lx,ly-3],'#34406b',7);rr(lx-4,ly-5,11,6,2,'#54301c');}
rr(-10,-37-bob,20,22,6,'#2f55b8');rr(-10,-21-bob,20,5,1,'#ffc93c');rr(-2,-36-bob,4,15,1,'#ffc93c');
circ(1,-45-bob,10,'#f0b98a');poly([-8,-47-bob,-10,-38-bob,-4,-36-bob,-4,-48-bob],'#3b2416');
poly([-1,-40-bob,12,-42-bob,9,-34-bob,3,-33-bob],'#3b2416');circ(6,-47-bob,1.7,'#1a1020');line([3,-50-bob,10,-49-bob],'#3b2416',1.8);
poly([-9,-52-bob,-10,-65-bob,-4,-58-bob,1,-68-bob,5,-58-bob,11,-65-bob,10,-52-bob],'#ffd23c');circ(1,-56-bob,2.2,'#e0314b');
/* sword arm */
let a=-.9;if(o.atk>0){const k=1-o.atk/14;a=o.combo===1?1.1-k*2.6:-2+k*3.1;}
if(o.raise)a=-1.55;
const hx=6+Math.cos(a)*9,hy=-29-bob+Math.sin(a)*9;line([2,-31-bob,hx,hy],'#f0b98a',5);
g.save();g.translate(hx,hy);g.rotate(a);
if(o.fire){glow(22,0,30,'#ff7a1acc');for(let k=0;k<5;k++)ell(10+k*6,Math.sin(tick/2+k*2)*4,6,3.5,k%2?'#ffd23c':'#ff6a1a');}
poly([4,-3,32,-2.5,39,0,32,2.5,4,3],o.fire?'#ffe9a8':'#e8eef8');line([4,-7,4,7],'#ffc93c',4);line([-4,0,3,0],'#6b3d1f',4);g.restore();
if(o.atk>2&&o.atk<12){g.strokeStyle=o.fire?'#ff9d2bcc':'#ffffffaa';g.lineWidth=o.combo===2?9:5;g.beginPath();g.arc(8,-28,46,-1.25,1.05);g.stroke();}
g.restore();}
function drawQueen(x,y,happy){g.save();g.translate(x,y);poly([-17,0,-7,-32,7,-32,17,0],'#a8328f');poly([-5,0,0,-31,5,0],'#ffc93c');
poly([-9,-47,-13,-18,-2,-26],'#241225');poly([9,-47,13,-18,2,-26],'#241225');rr(-7,-34,14,12,4,'#c94aae');circ(0,-42,9,'#f0b98a');
g.fillStyle='#241225';g.beginPath();g.arc(0,-44,9.5,Math.PI,TAU);g.fill();circ(-3,-42,1.4,'#1a1020');circ(3,-42,1.4,'#1a1020');
g.strokeStyle='#8a2f2f';g.lineWidth=1.5;g.beginPath();g.arc(0,happy?-39:-35,3,happy?.2:Math.PI+.3,happy?Math.PI-.2:TAU-.3);g.stroke();
poly([-7,-52,-7,-60,-3,-55,0,-62,3,-55,7,-60,7,-52],'#ffd23c');circ(0,-54,1.8,'#49c8ff');
if(happy){const w=Math.sin(tick/8)*4;line([6,-31,17,-42+w],'#f0b98a',4);}g.restore();}

function drawEnemy(e){g.save();g.translate(e.x+e.w/2,e.y+e.h);g.scale(e.dir,1);const s=e.frz>0?0:Math.sin(tick/6+e.ph),w=e.w,h=e.h;
if(e.t==='wolf'){for(const lx of[-18,-8,8,17])line([lx,-12,lx+(lx>0?s:-s)*6,-1],'#4d4d5c',5);ell(0,-17,22,11,'#6f6f82');poly([-18,-20,-34,-28+s*4,-20,-12],'#6f6f82');circ(19,-23,11,'#7d7d90');poly([24,-24,36,-18,24,-14],'#7d7d90');poly([12,-30,14,-42,21,-32],'#4d4d5c');circ(22,-26,2.5,'#ffdf2b');circ(35,-19,2.5,'#222');line([26,-15,28,-11],'#fff',2);}
else if(e.t==='spider'||e.t==='scorpion'){const c=e.t==='spider'?'#3c2a4f':'#9c4a22';for(let i=0;i<4;i++){const lx=-12+i*8,m=(i%2?s:-s)*4;line([lx/2,-13,lx*1.7+m,-24,lx*2+m,-1],c,3.5);}
 ell(-4,-14,16,11,c);circ(13,-13,9,e.t==='spider'?'#533a6e':'#b85a2c');circ(16,-16,2.5,'#ff3b3b');circ(21,-14,2.2,'#ff3b3b');
 if(e.t==='scorpion'){line([-16,-16,-28,-30,-16,-42+s*2,-4,-38],c,6);poly([-6,-43,5,-34,-7,-33],'#ffd23c');line([18,-8,28,-12],c,5);circ(30,-13,6,'#b85a2c');}
 else poly([-8,-20,-2,-12,-12,-10],'#d23c5a');}
else if(e.t==='bat'){const f=s*14;poly([-4,-12,-26,-22-f,-22,-9-f/3,-15,-12,-6,-4],'#4a3566');poly([4,-12,26,-22-f,22,-9-f/3,15,-12,6,-4],'#4a3566');circ(0,-11,9,'#5d4380');poly([-8,-17,-6,-26,-1,-19],'#5d4380');poly([8,-17,6,-26,1,-19],'#5d4380');circ(-3,-13,2,'#ff4d4d');circ(4,-13,2,'#ff4d4d');line([-3,-6,-2,-3],'#fff',2);line([3,-6,2,-3],'#fff',2);}
else if(e.t==='imp'){const f=s*12;poly([-6,-18,-30,-34-f,-24,-14,-14,-18],'#8c1f1f');ell(0,-14,15,11,'#e0482b');circ(13,-22,10,'#ee5a35');poly([20,-22,30,-18,20,-15],'#ee5a35');poly([6,-30,5,-39,12,-31],'#ffd9a0');circ(16,-25,2.4,'#ffe23c');line([-12,-10,-25,-4,-30,-10+s*3],'#e0482b',5);poly([2,-18,-12,-38-f,8,-24],'#b3261f');}
else{const C={bandit:['#7a4a2a','#e0a877','#4a2c18'],iceman:['#6fb7e8','#d9f6ff','#3d7fb5'],snowbeast:['#eaf4ff','#cfe3f5','#9fc0de'],skeleton:['#e8e2cf','#f4efdd','#c2bba3'],guard:['#8c2320','#e8905a','#4a1210']}[e.t];
 line([-5,-17,-6+s*7,-3],C[2],e.t==='skeleton'?4:8);line([5,-17,6-s*7,-3],C[2],e.t==='skeleton'?4:8);
 if(e.t==='skeleton'){line([0,-17,0,-34],C[0],4);for(let k=0;k<3;k++)line([-9,-33+k*5,9,-33+k*5],C[0],3);}
 else rr(-w/2+2,-h+13,w-4,h-29,e.t==='snowbeast'?18:6,C[0]);
 const hr=e.t==='snowbeast'?13:10;circ(2,-h+10,hr,C[1]);
 if(e.t==='bandit'){rr(-9,-h+5,22,6,2,'#2c2c38');poly([-9,-h+5,2,-h-5,13,-h+5],'#a33');}
 if(e.t==='guard'){poly([-10,-h+8,2,-h-5,14,-h+8],'#4a1210');line([-6,-h+2,-12,-h-8],'#ffd9a0',3);line([10,-h+2,16,-h-8],'#ffd9a0',3);}
 if(e.t==='iceman'){poly([-7,-h+4,-4,-h-9,1,-h+1,6,-h-11,10,-h+4],'#bff2ff');}
 if(e.t==='snowbeast'){line([-6,-h,-12,-h-9],'#6a5a48',4);line([10,-h,16,-h-9],'#6a5a48',4);line([-4,-h+17,12,-h+17],'#334',3);}
 circ(6,-h+9,2.2,e.t==='skeleton'?'#d11':'#14101c');circ(-1,-h+9,2.2,e.t==='skeleton'?'#d11':'#14101c');
 if(e.t!=='snowbeast'){line([6,-28,17,-24+s*2],C[1],4);line([17,-24+s*2,30,-40],e.t==='iceman'?'#cdf6ff':'#d5dae6',4);}else{line([10,-28,25,-18+s*4],C[0],10);line([-10,-28,-22,-16-s*4],C[2],10);}}
g.restore();
if(e.frz>0)rr(e.x-5,e.y-8,e.w+10,e.h+10,8,'#9be8ff77');
if(e.flash>0)rr(e.x,e.y,e.w,e.h,10,'#ffffff66');
if(e.hp<e.max){rr(e.x,e.y-12,e.w,5,2,'#0008');rr(e.x,e.y-12,e.w*e.hp/e.max,5,2,'#ff5a5a');}}

function drawBoss(){const b=boss;if(!b)return;g.save();g.translate(b.x+b.w/2,b.y+b.h);if(cine&&cine.t>110)g.translate(rnd(-6,6),rnd(-4,4));g.scale(b.dir,1);
const s=b.frz>0?0:Math.sin(tick/9),warn=b.mode==='warn'&&tick%10<5;
if(b.t==='spider'){for(let i=0;i<4;i++){const lx=-40+i*26,m=(i%2?s:-s)*6;line([lx*.5,-38,lx*1.4+m,-82,lx*1.9+m,-3],'#2a1838',8);}
 ell(-24,-42,48,34,'#4b2466');poly([-44,-60,-24,-42,-6,-62,-18,-40,-4,-22,-24,-36,-44,-22,-32,-42],'#d23c5a');circ(34,-38,27,warn?'#a8335f':'#66338a');
 for(const [ex,ey,r] of[[42,-47,6],[54,-40,5],[30,-50,4],[50,-52,3]])circ(ex,ey,r,'#ff3b3b');poly([42,-24,47,-6,52,-24],'#fff');poly([55,-27,62,-12,62,-30],'#fff');poly([20,-62,24,-82,32,-68,39,-84,45,-66,52,-76,50,-60],'#ffd23c');}
else if(b.t==='giant'){const up=b.mode==='warn'?-45:0;rr(-34,-48,24,48,7,'#4f7fb0');rr(10,-48,24,48,7,'#4f7fb0');rr(-46,-112,92,72,22,warn?'#d98aa0':'#8cc4e8');rr(-28,-62,56,16,4,'#6a4a33');
 line([-40,-96,-58,-66+up,-52,-40+up*1.6],'#74aed6',20);line([40,-96,60,-66+up,58,-40+up*1.6],'#74aed6',20);circ(-52,-40+up*1.6,15,'#a5d8f5');circ(58,-40+up*1.6,15,'#a5d8f5');
 circ(6,-122,24,'#bfe6ff');poly([-14,-114,6,-72,28,-114,16,-104,6,-96,-4,-104],'#f4fbff');circ(0,-126,4,'#123a6b');circ(18,-126,4,'#123a6b');line([-8,-135,6,-130],'#fff',5);line([26,-135,12,-130],'#fff',5);
 for(const k of[-26,-8,10,26])poly([k,-140,k+6,-162-(k%3)*3,k+13,-140],'#e0f8ff');}
else if(b.t==='knight'){poly([-12,-62,-42-s*6,-8,-14,-12,8,-60],'#5a0f24');line([-8,-30,-14+(b.mode==='charge'?s*14:0),-4],'#1c1b2a',13);line([8,-30,14-(b.mode==='charge'?s*14:0),-4],'#1c1b2a',13);
 rr(-20,-68,40,42,9,warn?'#a31f2f':'#2c2a40');poly([-12,-62,0,-34,12,-62],'#454262');circ(-21,-62,11,'#454262');circ(21,-62,11,'#454262');
 rr(-14,-88,30,24,10,'#35334e');rr(-4,-80,21,5,2,'#ff2b3d');glow(8,-78,22,'#ff2b3d77');poly([-10,-86,-24,-102,-2,-90],'#c9c4d8');poly([12,-86,28,-102,4,-90],'#c9c4d8');
 const a=b.mode==='warn'?-2:b.mode==='charge'?0:-.8;g.save();g.translate(22,-48);g.rotate(a);glow(34,0,36,'#8a3cff77');poly([6,-6,58,-4,70,0,58,4,6,6],'#7d6ab0');line([6,-12,6,12],'#ffcf4a',5);line([-8,0,5,0],'#222',6);g.restore();}
else drawDragon(b,s,warn);
g.restore();
if(b.frz>0)rr(b.x-6,b.y-10,b.w+12,b.h+12,16,'#9be8ff66');
if(b.flash>0){g.globalAlpha=.25;ell(b.x+b.w/2,b.y+b.h/2,b.w/2,b.h/2,'#fff');g.globalAlpha=1;}
if(b.mode==='warn')text('!',b.x+b.w/2,b.y-18,38,'#ff4d4d');
if(b.stun>0)for(let i=0;i<3;i++)circ(b.x+b.w/2+Math.cos(tick/8+i*2.1)*45,b.y-8+Math.sin(tick/8+i*2.1)*9,5,'#ffe23c');}
function drawDragon(b,s,warn){const flying=b.mode==='fly',frozen=b.mode==='fall'||b.mode==='down',flap=flying?Math.sin(tick/8)*36:frozen?-30:s*6;
const body=warn?'#d93a24':b.phase===3?'#b3201f':'#8f1d2c',wing=frozen?'#8fd6f0':'#5c1030';
poly([-20,-82,-70,-150-flap,-132,-128-flap,-104,-108-flap*.6,-118,-86-flap*.4,-78,-90-flap*.2,-80,-62,-34,-60],wing);
line([-20,-82,-70,-150-flap,-132,-128-flap],'#d98a3a',5);
g.strokeStyle=body;g.lineCap='round';for(let i=0;i<7;i++){const t=i/7;line([-60-i*15,-45+Math.sin(tick/15+i*.7)*7*t+i*4,-75-i*15,-45+Math.sin(tick/15+(i+1)*.7)*7*t+(i+1)*4],body,30-i*3.6);}
poly([-160,-20,-188,-34,-176,-8,-190,6,-160,-6],'#ffb13b');
if(!flying){line([-44,-34,-52,-4],'#6e1422',24);line([32,-34,40,-4],'#6e1422',24);for(const fx of[-52,40])for(let k=0;k<3;k++)poly([fx+k*9-4,-6,fx+k*9+8,0,fx+k*9-4,2],'#ffe0b0');}
else{line([-40,-34,-50,-14,-34,-6],'#6e1422',16);line([30,-34,36,-14,52,-8],'#6e1422',16);}
ell(-12,-52,74,42,body,-.08);ell(0,-36,56,22,'#e89a3c');for(let k=0;k<5;k++)line([-34+k*18,-50,-30+k*18,-20],'#b86a22',3);
for(let k=0;k<6;k++)poly([-70+k*20,-86+Math.abs(k-3)*3,-60+k*20,-108+Math.abs(k-3)*4,-52+k*20,-86+Math.abs(k-3)*3],'#ffb13b');
line([40,-62,66,-92,78,-96],body,32);ell(92,-98,30,21,body);const open=b.mode==='breath'||b.mode==='warn'?12:3;
poly([98,-100,142,-94,138,-86,100,-88],body);poly([98,-86,134,-84+open,100,-76+open/2],'#6e1422');
for(let k=0;k<4;k++){poly([108+k*8,-87,112+k*8,-79,116+k*8,-87],'#fff');}
poly([80,-112,52,-142,92,-118],'#ffe0b0');poly([94,-116,78,-150,106,-116],'#ffe0b0');
circ(102,-104,6,'#ffe23c');ell(103,-104,1.8,5,'#200');line([92,-114,112,-108],'#4a0a14',4);circ(136,-96,2.5,'#300');
if(b.phase===3){const pr=11+Math.sin(tick/6)*3;glow(6,-52,44,'#6ffcffcc');poly([6,-52-pr*1.5,6+pr,-52,6,-52+pr*1.5,6-pr,-52],'#8ffcff');poly([6,-52-pr,6+pr/2,-52,6,-52],'#fff');}
poly([0,-76,-30,-158-flap,34,-170-flap,22,-140-flap*.7,48,-128-flap*.5,18,-112-flap*.3,34,-84],wing);line([0,-76,-30,-158-flap,34,-170-flap],'#d98a3a',5);
if(b.phase===2&&b.armor){g.strokeStyle='#ffb02b';g.lineWidth=5;g.globalAlpha=.75+Math.sin(tick/5)*.2;g.beginPath();g.ellipse(8,-66,128,78,0,0,TAU);g.stroke();g.globalAlpha=1;glow(8,-66,135,'#ff7a1a55');}
if(frozen){for(const [ix,iy] of[[-90,-120],[-50,-140],[5,-142],[18,-118]])poly([ix,iy,ix+9,iy+18,ix,iy+30,ix-9,iy+18],'#d9f8ff');}
if(b.weak){text('x',102,-120,22,'#fff');}}

function drawShot(s){const x=s.x,y=s.y,r=s.r;
if(s.kind==='fire'||s.kind==='fireball'||s.kind==='flame'){glow(x,y,r*2.3,'#ff6a1a99');circ(x,y,r,'#ff6a1a');circ(x+Math.sin(tick)*2,y,r*.55,'#ffe14a');}
else if(s.kind==='meteor'){glow(x,y,r*2.5,'#ff3b1a99');circ(x,y,r,'#7a2a1a');circ(x-4,y+3,r*.5,'#ff9d2b');if(y<GY-30){g.globalAlpha=.5+Math.sin(tick/3)*.3;ell(x,GY+3,24,6,'#ffe23c');g.globalAlpha=1;}}
else if(s.kind==='ice'){glow(x,y,30,'#8fe8ffaa');g.save();g.translate(x,y);g.rotate(Math.atan2(s.vy,s.vx));poly([18,0,-2,-8,-16,0,-2,8],'#d9fbff');g.restore();}
else if(s.kind==='wave'||s.kind==='dark'){g.strokeStyle=s.kind==='wave'?'#fff':'#a45cff';g.lineWidth=7;g.beginPath();const a=s.vx>0?0:Math.PI;g.arc(x,y,r+6,a-1.1,a+1.1);g.stroke();glow(x,y,r*2,s.kind==='wave'?'#ffffff55':'#a45cff77');}
else if(s.kind==='web'){g.strokeStyle='#eee';g.lineWidth=2;for(let i=0;i<4;i++){const a=i*Math.PI/4+tick/15;line([x-Math.cos(a)*r,y-Math.sin(a)*r,x+Math.cos(a)*r,y+Math.sin(a)*r],'#eee',2);}g.beginPath();g.arc(x,y,r*.6,0,TAU);g.stroke();}
else if(s.kind==='rock'){circ(x,y,r,'#bfe6ff');poly([x-8,y-2,x,y-r,x+6,y-1],'#fff');}
else if(s.kind==='shock'){poly([x-13,GY,x-3,GY-28-Math.sin(tick/2)*4,x+2,GY-12,x+8,GY-22,x+13,GY],'#ffd86a');}}

function hud(){rr(12,10,268,66,10,'#150d28bb');
heart(30,29,9,'#ff4d6d');rr(46,21,220,15,7,'#0008');rr(46,21,Math.max(0,220*P.hp/100),15,7,P.hp>35?'#46d160':'#ff4d4d');text(Math.ceil(P.hp)+'',156,33,12);
circ(30,52,8,'#4aa8ff');rr(46,46,220,11,5,'#0008');rr(46,46,220*P.mp/100,11,5,'#4aa8ff');text('Lives '+lives,46,72,12,'#ffd23c','left');text('Score '+score,266,72,12,'#fff','right');
text(`Level ${lvl+1}  ${L.name}`,W/2,26,17,'#ffd23c','center','Cinzel, serif');
const p=powers();const list=[['1','Fire',p.fire,35,'#ff7a2b'],['2','Ice',p.ice,25,'#6fd8ff'],['3','Thunder',p.thunder,40,'#ffd23c']];
list.forEach((q,i)=>{const x=14+i*88,y=84;rr(x,y,82,26,7,q[2]?'#150d28cc':'#150d2866');if(q[2]){rr(x,y+22,82,4,2,P.mp>=q[3]?q[4]:'#666');text(`${q[0]} ${q[1]}`,x+41,y+17,13,P.mp>=q[3]?q[4]:'#999');}else text('Locked',x+41,y+17,12,'#888');});
if(P.fireT>0)text('Fire Sword '+Math.ceil(P.fireT/60)+'s',14,128,13,'#ff9d4d','left');
if(boss&&!bossDone){const bx=350,w2=430;rr(bx,40,w2,18,8,'#000a');rr(bx,40,w2*Math.max(0,boss.hp)/boss.max,18,8,boss.t==='dragon'?['#4ab8ff','#ffb02b','#ff4d4d'][boss.phase-1]:'#d23cff');
 text(BTYPE[boss.t].name+(boss.t==='dragon'?`  ·  Stage ${boss.phase} of 3`:''),bx+w2/2,54,13);}
if(bannerT>0&&!cine){g.font='800 17px Nunito, sans-serif';const w=Math.min(W-40,g.measureText(banner).width+36);rr((W-w)/2,136,w,34,10,'#150d28dd');text(banner,W/2,159,17,'#fff6e0');}}

function render(){
if(state==='ending'){drawEnding();return;}
if(!L){cam=(tick*.6)%2000;background('castle');rr(0,GY,W,90,0,'#1b0d16');
 g.save();g.translate(745,GY);g.scale(1.5,1.5);const d={mode:'fly',phase:3,dir:-1,armor:false,weak:false};g.translate(0,-30+Math.sin(tick/25)*8);g.scale(-1,1);drawDragon(d,Math.sin(tick/9),false);g.restore();
 g.save();g.translate(170,GY);g.scale(2.4,2.4);drawKing(0,0,1,{fire:true});g.restore();return;}
g.save();background(L.theme);if(shake>.5)g.translate(rnd(-shake,shake)/2,rnd(-shake,shake)/2);g.translate(-Math.round(cam),0);world();
if(lvl===4){const qx=L.w-48;drawQueen(qx,GY-4,bossDone);if(!bossDone){for(let k=0;k<6;k++)line([qx-25+k*10,GY-82,qx-25+k*10,GY],'#c9a24a',3);rr(qx-30,GY-90,60,10,4,'#c9a24a');}}
for(const e of enemies)if(e.hp>0)drawEnemy(e);
drawBoss();
if(P.inv<=0||tick%8<5||cine)drawKing(P.x+P.w/2,P.y+P.h,P.dir,{run:P.ground&&P.vx!==0,air:!P.ground,walk:P.walk,atk:P.atk,combo:P.combo,fire:P.fireT>0||!!cine,raise:!!cine&&cine.t<110});
if(P.slow>0)text('webbed',P.x+13,P.y-26,12,'#ddd');
for(const s of shots)drawShot(s);
for(const p of parts){if(p.bolt){const pts=[p.x+rnd(-30,30),-10];for(let i=1;i<7;i++)pts.push(p.x+rnd(-22,22),-10+(p.y+10)*i/7);pts.push(p.x,p.y);line(pts,'#ffe23c88',11);line(pts,'#fff',4);}else{g.globalAlpha=Math.min(1,p.life/18);circ(p.x,p.y,p.r,p.color);g.globalAlpha=1;}}
if(cine){const px=P.x+13,py=P.y+20;glow(px,py,60+Math.min(cine.t,110),'#ffe23c66');if(cine.t>=105&&cine.t<230&&boss){const tx=boss.x+95,ty=boss.y+60;for(const [c,w] of[['#ff6a2b',54],['#6fd8ff',34],['#ffe23c',20],['#fff',9]])line([px,py,tx,ty+Math.sin(tick+w)*5],c,w);glow(tx,ty,130,'#ffffffcc');}}
for(const t of texts)text(t.t,t.x,t.y,15,t.color);
g.restore();
if(L.theme==='cave'){const gr=g.createRadialGradient(P.x-cam+13,P.y+20,130,P.x-cam+13,P.y+20,620);gr.addColorStop(0,'transparent');gr.addColorStop(1,'#05020ccc');g.fillStyle=gr;g.fillRect(0,0,W,H);}
if(flash>0){g.globalAlpha=Math.min(.8,flash/16);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1;}
hud();
if(cine)text('ROYAL POWER STRIKE',W/2,120,38,'#ffd23c','center','Cinzel, serif');}

/* ---------- ending cutscene ---------- */
let endT=0;
function ending(){state='ending';endT=0;endShown=false;parts=[];texts=[];ov.style.display='none';save(4);}
function caption(t){rr(60,34,840,44,12,'#150d28dd');text(t,480,63,20,'#fff6e0');}
function drawEnding(){const t=endT;cam=0;
if(t<260){g.save();const q=t/260*9;g.translate(rnd(-q,q),rnd(-q,q)/2);background('castle');rr(-20,GY,1000,100,0,'#33202a');
 const qx=600,open=clamp((t-120)/60,0,1);const kx=Math.min(540,150+t*3.4);drawQueen(qx,GY,open>=1);
 g.globalAlpha=1-open*.9;for(let k=0;k<6;k++)line([qx-25+k*10,GY-82-open*90,qx-25+k*10,GY-open*90],'#c9a24a',3);g.globalAlpha=1;
 drawKing(kx,GY,1,{run:kx<540,walk:t*.25,atk:t>118&&t<132?132-t:0});
 for(let i=0;i<t/8;i++){const y=((i*89+t*(3+i%4))%520);rr((i*173)%960,y,12+i%14,10+i%10,3,'#6d4b55');}
 g.restore();caption(t<130?'Agnivor has fallen. The Fire Castle begins to collapse!':'“I knew you would come, my King.”');}
else if(t<520){cam=(t-260)*4;L=LV[0];background('forest');rr(0,GY,W,100,0,'#6b4528');rr(0,GY,W,14,0,'#5fbf4a');const x=330+(t-260)*.5;
 drawKing(x,GY,1,{run:true,walk:t*.2});g.save();g.translate(x+55,GY-Math.abs(Math.sin(t*.1))*3);drawQueen(0,0,true);g.restore();caption('The King and Queen ride home to Suryagiri.');L=LV[4];}
else{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#160f3a');gr.addColorStop(1,'#6a3a78');g.fillStyle=gr;g.fillRect(0,0,W,H);
 for(const [x,h] of[[120,200],[230,150],[700,150],[810,200]]){rr(x,GY-h,70,h,3,'#e8c98a');poly([x-10,GY-h,x+35,GY-h-65,x+80,GY-h],'#c5243d');rr(x+25,GY-h+30,20,30,10,'#ffd23c');}
 rr(290,GY-130,380,130,3,'#d9b676');for(let k=0;k<10;k++)rr(292+k*39,GY-145,22,18,2,'#d9b676');rr(445,GY-80,70,80,34,'#5a3a22');
 rr(0,GY,W,100,0,'#3c6b3a');
 for(let i=0;i<22;i++){const x=40+i*42+(i>9&&i<13?150:0),j=Math.abs(Math.sin(t/9+i*1.7))*12;if(Math.abs(x-480)<80)continue;line([x-7,GY+38-j-16,x-13,GY+38-j-30],'#f0b98a',4);rr(x-9,GY+38-j-20,18,24,6,['#e8663c','#3c9be8','#58b84a','#d2509e'][i%4]);circ(x,GY+38-j-28,8,'#c98e62');}
 g.save();g.translate(448,GY);g.scale(1.4,1.4);drawKing(0,0,1,{raise:true});drawQueen(48,0,true);g.restore();
 for(const p of parts){g.globalAlpha=Math.min(1,p.life/18);circ(p.x,p.y,p.r,p.color);g.globalAlpha=1;}
 caption('All of Suryagiri celebrates. The kingdom is safe.');if(t>600)text('THE END',480,175,62,'#ffd23c','center','Cinzel, serif');
 if(t>=760&&!endShown)showEnd();}}
let endShown=false;
function showEnd(){endShown=true;const m=Math.floor(playFrames/3600),s=Math.floor(playFrames/60)%60;
screen(`<h2>You saved the Queen!</h2><p>Score <b>${score}</b> · Time <b>${m}m ${s}s</b> · Falls <b>${deaths}</b></p>`,[['Play again',()=>{L=null;menu();},1]],true);}

/* ---------- screens ---------- */
function screen(html,buttons,low){ov.innerHTML=`<div class="card">${html}<div class="btns"></div></div>`;ov.style.display='flex';ov.style.background=low?'transparent':'#0b0718b8';
ov.firstChild.style.marginBottom=low?'8px':'auto';
const box=ov.querySelector('.btns');buttons.forEach(([label,fn,main])=>{const b=document.createElement('button');b.textContent=label;if(main)b.className='main';b.onclick=()=>{audioOn();b.blur();fn();};box.appendChild(b);});
if(box.firstChild)box.firstChild.focus({preventScroll:true});}
function menu(){state='menu';L=null;boss=null;parts=[];endShown=false;clearKeys();
const btns=[['Start adventure',()=>{score=0;deaths=0;playFrames=0;dragonStart=1;story();},1]];
if(saved>0)btns.push([`Continue: level ${saved+1}`,()=>{score=0;deaths=0;playFrames=0;dragonStart=1;intro(saved);}]);
btns.push(['How to play',help],[`Mode: ${easy?'Easy':'Normal'}`,()=>{easy=!easy;menu();}]);
screen('<h1>The Last King</h1><h2>Dragon’s Fall</h2><p>Win back three magic powers and save Queen Meera.</p>',btns,true);}
function help(){screen(`<h2>How to play</h2><p><b>Move</b> ← → or A D &nbsp; <b>Jump</b> Space, W or ↑<br><b>Sword</b> J or X<br><b>Powers</b> 1 Fire · 2 Ice · 3 Thunder<br><b>Final blow</b> R &nbsp; <b>Pause</b> P &nbsp; <b>Sound</b> M</p><p>Hold jump longer to jump higher. Powers use blue magic, which refills over time. You unlock one power after each boss.</p><small>On a phone, use the on-screen buttons and turn the phone sideways.</small>`,[['Back',menu,1]]);}
function story(){screen(`<h2>The night of fire</h2><p>King Aryan ruled the peaceful kingdom of Suryagiri.</p><p>One night the dragon <b>Agnivor</b> attacked the palace and carried <b>Queen Meera</b> to his Fire Castle.</p><p>His three servants stole the magic powers of the royal temple. The King took up his sword and set out alone.</p>`,[['Begin the journey',()=>intro(0),1]]);}
function intro(i){loadLevel(i);state='card';const got=[];if(i>=2)got.push('🔥 Fire (1)');if(i>=3)got.push('❄️ Ice (2)');if(i>=4)got.push('⚡ Thunder (3)');
screen(`<h2>Level ${i+1}: ${L.name}</h2><p>${L.intro}</p>${got.length?`<p><b>Your powers:</b> ${got.join(' · ')}</p>`:''}<small>${L.tip}</small>`,[['Enter',startPlay,1]]);}
function levelClear(){state='card';SFX.win();score+=lives*200;const r=REWARD[lvl];save(lvl+1);const n=lvl+1;
screen(`<h2>Level complete!</h2><p>You gained:</p><h1>${r[0]}</h1><p>${r[1]}</p><small>Score ${score}</small>`,[['Continue',()=>intro(n),1]]);}
function togglePause(){if(state==='play'){state='pause';clearKeys();screen('<h2>Paused</h2><small>← → move · Space jump · J sword · 1 2 3 powers · R final blow</small>',[['Resume',resume,1],['Main menu',menu]]);}else if(state==='pause')resume();}
function resume(){state='play';ov.style.display='none';clearKeys();}
function toggleMute(){muted=!muted;document.getElementById('bMute').textContent='Sound: '+(muted?'off':'on');}
document.getElementById('bPause').onclick=e=>{togglePause();e.target.blur();};
document.getElementById('bMute').onclick=e=>{audioOn();toggleMute();e.target.blur();};

/* ---------- loop ---------- */
let last=0,acc=0;
function frame(ts){acc+=Math.min(100,ts-last||16);last=ts;while(acc>=1000/60){if(state==='menu'||state==='card')tick++;else update();acc-=1000/60;}render();requestAnimationFrame(frame);}
fit();menu();requestAnimationFrame(frame);
