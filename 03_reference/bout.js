'use strict';
// All match decisions use the same clock. One live tick equals 1/60 s.
const HarborBout=(()=>{
 const duration=45*60;
 const moves={
  jab:{wind:6,active:3,rest:15,range:199,hit:9,push:20,stun:17,freeze:4,chip:1},
  hook:{wind:18,active:4,rest:25,range:225,hit:18,push:74,stun:27,freeze:8,chip:4}
 };
 const route=['jab','hook','cover','jab','jab','hook','cover','hook'];
 const walk=(enemy=false)=>({x:enemy?932:348,face:enemy?-1:1,hp:100,action:'idle',t:0,wait:0,
   wind:0,active:0,rest:0,done:false,vx:0,flash:0,follow:0,linked:false,guardAge:0,step:0});
 const fresh=()=>({phase:'ready',tick:0,frame:0,freeze:0,p:walk(),e:walk(true),
  keys:{left:false,right:false,guard:false},buffer:'',ttl:0,attackIdx:0,think:0,habit:'',streak:0,read:'',
  event:null,serial:0,stats:{landed:0,chains:0,blocks:0,parries:0,taken:0},reason:''});
 const swing=u=>u.action==='jab'||u.action==='hook';
 const locked=u=>swing(u)||['stun','parried','recoil'].includes(u.action);
 const dist=s=>s.e.x-s.p.x;
 const release=s=>{
  s.keys.left=false;s.keys.right=false;s.keys.guard=false;s.ttl=0;s.buffer=''
 };
 function toggle(s){
  if(s.phase==='ready'||s.phase==='pause'){release(s);s.phase='fight';return true}
  if(s.phase==='fight'){release(s);s.phase='pause';return true}
  return false
 }
 function control(s,k,down=true){
  if(s.phase!=='fight')return false;
  if(['left','right','guard'].includes(k)){s.keys[k]=!!down;return true}
  if(!down||!['jab','hook'].includes(k))return false;
  s.buffer=k;s.ttl=8;return true
 }
 function loc(u,state){
  if(u.action!==state){u.t=0;u.guardAge=0;u.linked=false}
  u.action=state
 }
 function punch(u,k,cpu=false,link=false){
  const a=moves[k];
  loc(u,k);u.t=0;u.follow=0;u.done=false;u.linked=link;
  u.wind=cpu?(k==='jab'?23:32):link?10:a.wind;
  u.active=a.active;u.rest=cpu?a.rest+5:a.rest
 }
 function stagger(u,frames,knock,state='stun'){
  loc(u,state);u.wait=frames;u.follow=0;u.t=0;u.vx=knock;u.done=true
 }
 function breathe(u){
  if(u.flash>0)u.flash--;
  if(u.follow>0)u.follow--;
  if(u.vx!==0){
   const delta=Math.sign(u.vx)*Math.ceil(Math.abs(u.vx)/4);
   u.x+=delta;u.vx-=delta
  }
  if(swing(u)&&u.t>=u.wind+u.active+u.rest)loc(u,'idle');
  if(['parried','stun','recoil'].includes(u.action)&&u.t>=u.wait)loc(u,'idle')
 }
 function march(u,d){
  if(!d){loc(u,'idle');return}
  loc(u,'walk');u.x+=d;u.step+=Math.abs(d)
 }
 function player(s){
  const u=s.p,m=s.keys,link=u.action==='jab'&&u.follow>0&&s.buffer==='hook';
  if(s.buffer&&(!locked(u)||link)){
   punch(u,s.buffer,false,link);s.buffer='';s.ttl=0;return
  }
  if(locked(u))return;
  if(m.guard){loc(u,'guard');u.guardAge++;return}
  march(u,(Number(m.right)-Number(m.left))*6)
 }
 function rival(s){
  const u=s.e;
  if(locked(u))return;
  if(s.streak>=2&&dist(s)>214){march(u,-4);return}
  if(s.streak>=2){
   s.read=s.habit;s.streak=0;loc(u,'guard');u.guardAge=1;return
  }
  if(u.action==='guard'&&u.guardAge<(s.read?54:27)){u.guardAge++;return}
  if(s.read){s.read='';s.think=1}
  if(s.think>0){s.think--;march(u,dist(s)>242?-3:0);return}
  const k=route[s.attackIdx%route.length];
  if(k==='cover'){
   s.attackIdx++;s.think=9;loc(u,'guard');u.guardAge=1;return
  }
  if(dist(s)>moves[k].range-7){march(u,-4);return}
  punch(u,k,true);s.attackIdx++;s.think=k==='jab'?11:16
 }
 function constrain(s){
  let p=s.p,e=s.e;p.x=Math.max(112,Math.min(1030,p.x));e.x=Math.max(250,Math.min(1168,e.x));
  if(dist(s)<138){
   let x=Math.floor((p.x+e.x)/2)-69;
   p.x=Math.min(1030,Math.max(112,x));e.x=p.x+138
  }
 }
 function lunge(u){
  if(swing(u)&&!u.done&&u.t>u.wind-6&&u.t<=u.wind)u.x+=u.face*(u.action==='jab'?2:6)
 }
 function active(u){
  return swing(u)&&!u.done&&u.t>=u.wind&&u.t<u.wind+u.active
 }
 function contact(s,byPlayer){
  const a=byPlayer?s.p:s.e,d=byPlayer?s.e:s.p,k=a.action,m=moves[k];
  if(!active(a)||dist(s)>m.range)return;
  a.done=true;
  const guard=d.action==='guard',parry=!byPlayer&&guard&&d.guardAge<=6;
  let damage=0,kind;
  if(guard&&byPlayer&&s.read===k){
   kind='read';damage=0;stagger(a,30,-28,'parried');
   s.habit=k;s.read='';s.streak=1;s.freeze=7;
   punch(d,'hook',true);d.wind=15;s.think=16
  }else if(parry){
   kind='parry';s.stats.parries++;s.freeze=8;stagger(a,34,18,'parried');s.think=12
  }else if(guard){
   kind='block';damage=Math.min(d.hp,m.chip);d.hp-=damage;
   if(byPlayer){s.read='';s.streak=s.habit===k?s.streak+1:1;s.habit=k}
   if(!byPlayer)s.stats.blocks++;
   stagger(d,9,a.face*Math.floor(m.push*.42),'recoil');s.freeze=3
  }else{
   kind=a.linked?'chain':'strike';
   damage=Math.min(d.hp,byPlayer?(a.linked?16:m.hit):(k==='jab'?12:24));
   d.hp-=damage;
   stagger(d,m.stun,a.face*m.push);
   d.flash=m.freeze+2;
   if(byPlayer){
    s.stats.landed++;if(a.linked)s.stats.chains++;
    s.streak=s.habit===k?s.streak+1:1;s.habit=k;s.read='';
    if(k==='jab')a.follow=12
   }else s.stats.taken++;
   s.freeze=m.freeze
  }
  s.event={kind,byPlayer,k,damage,x:d.x-a.face*44,y:k==='hook'?308:278,n:++s.serial,tick:s.tick};
 }
 function end(s){
  if(s.p.hp>0&&s.e.hp>0&&s.tick<duration)return;
  s.phase=s.p.hp===s.e.hp?'draw':s.p.hp>s.e.hp?'won':'lost';
  s.reason=s.p.hp<=0||s.e.hp<=0?'KO':'time';
  s.freeze=0;release(s)
 }
 function step(s){
  if(s.phase!=='fight')return false;
  s.frame++;
  if(s.freeze){s.freeze--;return true}
  s.tick++;
  for(const u of [s.p,s.e])breathe(u);
  player(s);rival(s);lunge(s.p);lunge(s.e);constrain(s);
  // Player wins an exact simultaneous frame. A staggered attacker loses their pending hit.
  contact(s,true);contact(s,false);
  for(const u of [s.p,s.e])u.t++;
  if(s.ttl>0&&!--s.ttl)s.buffer='';
  end(s);return true
 }
 return Object.freeze({fresh,step,toggle,control,release,active,swing,locked,dist,duration,moves,route})
})();
if(typeof module!=='undefined')module.exports=HarborBout;
