'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const game=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'../03_reference');
const D=require(path.join(game,'bout.js'));
const fs=require('node:fs');
let tested=0,fuzz=0;
function test(name,body){body();console.log('G'+String(++tested).padStart(2,'0'),name,'ok')}
function arena(gap=584){
 const s=D.fresh();assert.ok(D.toggle(s));if(gap!==584)s.e.x=s.p.x+gap;return s
}
function advance(s,frame){
 let guard=frame+2;
 while(s.frame<frame&&s.phase==='fight'){assert.ok(guard-->0,'input clock did not advance');D.step(s)}
 return s
}
function record(input,extra=()=>{}){
 const s=arena(),events=[];
 let guard=5000;
 while(s.phase==='fight'){
  assert.ok(guard-->0,'match did not terminate');
  let k=s.serial;input(s,s.frame+1);D.step(s);
  if(s.serial!==k)events.push([s.frame,s.event.kind,s.p.hp,s.e.hp]);
  extra(s)
 }
 return {s,events}
}
function counter(s,f){
 for(const first of [120,235,383,495]){
  switch(f-first){
   case 0:D.control(s,'guard');break;
   case 3:D.control(s,'guard',false);D.control(s,'right');break;
   case 11:D.control(s,'jab');break;
   case 18:D.control(s,'right',false);D.control(s,'hook');break
  }
 }
}
test('opening, focus release, and pause',()=>{
 let s=D.fresh();assert.ok(!D.step(s)&&!D.control(s,'jab'));
 D.toggle(s);D.control(s,'right');advance(s,36);
 D.control(s,'jab');D.toggle(s);
 assert.ok(!s.keys.right&&!s.buffer&&s.ttl===0);
 const a=JSON.stringify(s);
 for(let i=0;i<180;i++){D.control(s,'hook');D.step(s)}
 assert.equal(a,JSON.stringify(s));D.toggle(s);D.step(s);assert.equal(s.frame,37);assert.equal(s.p.action,'idle')
});
test('approach, walls and locked facing',()=>{
 let s=arena();D.control(s,'left');advance(s,50);
 assert.equal(s.p.x,112);D.control(s,'right');advance(s,60);assert.equal(s.p.x,112);
 s=arena(142);s.think=500;D.control(s,'right');
 for(let i=0;i<170;i++){D.step(s);assert.ok(D.dist(s)>=138&&s.p.x>=112&&s.e.x<=1168)}
 assert.ok(s.p.face===1&&s.e.face===-1)
});
test('jab onset, reach, one strike and hit-stop',()=>{
 for(let gap of [211,212]){
  const s=arena(gap);s.think=130;D.control(s,'jab');
  advance(s,6);assert.equal(s.e.hp,100);
  D.step(s);assert.equal(s.e.hp,gap===211?91:100);
  if(gap===211){
   assert.equal(s.freeze,4);
   let snap=JSON.stringify([s.p,s.e]);advance(s,11);
   assert.equal(s.tick,7);assert.equal(JSON.stringify([s.p,s.e]),snap)
  }
  advance(s,27);assert.equal(s.serial,gap===211?1:0)
 }
});
test('heavy startup and active frames',()=>{
 let s=arena(190);s.think=80;D.control(s,'hook');
 advance(s,18);assert.equal(s.serial,0);D.step(s);
 assert.deepEqual([s.e.hp,s.freeze,s.event.damage],[82,8,18]);advance(s,48);
 assert.equal(s.serial,1);assert.equal(s.e.hp,82);
 s=arena();D.control(s,'hook');advance(s,47);assert.equal(s.serial,0);
 D.step(s);assert.equal(s.p.action,'idle')
});
test('guard arrives early, on time, late',()=>{
 for(const [f,hp,kind]of [[116,99,'block'],...Array.from({length:6},(_,i)=>[117+i,100,'parry']),[123,88,'strike']]){
  let s=arena();advance(s,f-1);D.control(s,'guard');advance(s,123);
  assert.deepEqual([s.event.tick,s.p.hp,s.event.kind],[122,hp,kind])
 }
});
test('eight-tick buffer and recovery cancel',()=>{
 for(const [n,hp,chains]of [[2,75,1],[8,75,1],[22,75,1],[23,91,0]]){
  let s=arena(193);s.think=55;D.control(s,'jab');
  advance(s,n-1);D.control(s,'hook');advance(s,36);
  assert.equal(s.e.hp,hp);assert.equal(s.stats.chains,chains)
 }
 let s=arena();D.control(s,'hook');advance(s,3);D.control(s,'jab');advance(s,10);
 assert.equal(s.ttl,1);D.step(s);assert.equal(s.ttl,0);assert.equal(s.buffer,'')
});
test('same-frame rule and defeat lock',()=>{
 let s=arena(184);s.e.action='jab';s.e.t=6;s.e.wind=6;s.e.active=3;s.e.rest=15;
 Object.assign(s.p,{action:'jab',t:6,wind:6,active:3,rest:15});
 D.step(s);assert.deepEqual([s.p.hp,s.e.hp,s.serial],[100,91,1]);
 s=record(()=>{}).s;
 assert.deepEqual([s.frame,s.tick,s.phase,s.reason,s.p.hp],[585,557,'lost','KO',0]);
 const snap=JSON.stringify(s);
 assert.equal(D.toggle(s),false);assert.equal(D.step(s),false);assert.equal(snap,JSON.stringify(s))
});
test('repetition can be countered',()=>{
 for(let [k,interval,hp] of [['jab',16,64],['hook',24,24]]){
  const {s,events}=record((s,n)=>{if((n-1)%interval===0)D.control(s,k)});
  assert.equal(s.phase,'lost');assert.equal(s.e.hp,hp);
  assert.ok(events.some(a=>a[1]==='read'))
 }
});
test('four counters, timeout and ties',()=>{
 const {s,events}=record(counter);
 assert.deepEqual([s.frame,s.tick,s.phase,s.p.hp,s.e.hp,s.stats.parries,s.stats.chains],[527,455,'won',100,0,4,4]);
 assert.deepEqual(events.slice(0,3),[[122,'parry',100,100],[137,'strike',100,91],[152,'chain',100,75]]);
 const b=record((s,t)=>{if(t===1)D.control(s,'guard')}).s;
 assert.deepEqual([b.tick,b.phase,b.reason,b.p.hp,b.e.hp,b.stats.blocks],[2700,'lost','time',20,100,32]);
 const a=arena();a.tick=2699;D.step(a);assert.deepEqual([a.phase,a.reason],['draw','time'])
});
test('reproducible mixed controls',()=>{
 function trial(seed){
  let x=seed;
  return record((s,n)=>{
   x=(Math.imul(1664525,x)+1013904223)>>>0;
   if(n%9===0)D.control(s,['left','right','jab','hook','guard'][x%5],!!(x&128))
  },s=>{
   fuzz++;
   assert.ok(s.p.hp>=0&&s.e.hp>=0&&s.p.hp<=100&&s.e.hp<=100);
   assert.ok(s.tick<=2700&&s.frame<=4100&&s.freeze>=0);
   assert.ok(s.p.x>=112&&s.e.x<=1168&&D.dist(s)>=138);
   assert.ok(s.ttl>=0&&s.ttl<=8)
  })
 }
 for(let seed=1;seed<=128;seed++)assert.deepEqual(trial(seed),trial(seed))
});
test('whiff recovery, buffer expiry and frozen input',()=>{
 const w=arena();w.think=200;D.control(w,'jab');advance(w,7);
 D.control(w,'hook');advance(w,15);assert.equal(w.buffer,'');assert.equal(w.p.action,'jab');advance(w,25);
 assert.equal(w.p.action,'idle');assert.equal(w.serial,0);
 const frozen=arena(190);frozen.think=200;D.control(frozen,'jab');advance(frozen,7);
 assert.equal(frozen.freeze,4);D.control(frozen,'hook');advance(frozen,11);
 assert.deepEqual([frozen.ttl,frozen.buffer,frozen.tick],[8,'hook',7]);
 D.step(frozen);assert.ok(frozen.p.linked&&frozen.p.wind===10);
});
test('precise heavy range and active interval',()=>{
 for(const [gap,hp] of [[261,82],[262,100]]){
  const s=arena(gap);
  // A long stun holds the target still. In normal play the opponent advances above gap 242.
  Object.assign(s.e,{action:'stun',wait:80,t:0});
  D.control(s,'hook');advance(s,18);assert.equal(D.dist(s),gap-30);
  assert.equal(s.e.hp,100);advance(s,19);assert.equal(s.e.hp,hp);
  advance(s,36);assert.equal(s.e.hp,hp)
 }
 for(const k of ['jab','hook']){
  const s=arena();s.think=150;D.control(s,k);D.step(s);let hits=[];
  for(let j=1;j<48;j++){if(D.active(s.p))hits.push(s.p.t);D.step(s)}
  assert.deepEqual(hits,k==='jab'?[6,7,8]:[18,19,20,21])
 }
});
test('defense, pause and no buffered hits across a reset',()=>{
 const s=arena();D.control(s,'left');D.control(s,'right');D.step(s);
 assert.equal(s.p.x,348);D.control(s,'jab');D.release(s);
 assert.equal(s.buffer,'');assert.ok(!s.keys.left&&!s.keys.right);
 const a=arena();advance(a,122);assert.equal(a.p.hp,88);
 D.toggle(a);const t=JSON.stringify(a);
 for(let n=0;n<35;n++)D.step(a);assert.equal(t,JSON.stringify(a));
 D.toggle(a);D.step(a);assert.equal(a.tick,122);assert.equal(a.freeze,3)
});
test('documented frame log, standard spawn, no state edits',()=>{
 const rows=fs.readFileSync(path.join(__dirname,'../05_evidence/counter.csv'),'utf8').trim().split(/\r?\n/);
 assert.equal(rows.length,528);
 assert.equal(rows[0],'frame,tick,inputs,blue_hp,red_hp,blue_x,red_x,blue_state,red_state,hitstop,event,damage');
 const samples=fs.readFileSync(path.join(__dirname,'counter-inputs.csv'),'utf8').trim().split(/\r?\n/).slice(1);
 const plan=new Map(samples.map(line=>{let [n,a]=line.split(',');return [+n,a]}));
 const s=D.fresh();D.toggle(s);
 for(let i=1;i<rows.length;i++){
  const raw=plan.get(i)||'';
  if(raw)for(const op of raw.split(' '))D.control(s,op.slice(1),op[0]==='+');
  const old=s.serial;D.step(s);const ev=s.serial!==old?s.event:null;
  assert.equal([s.frame,s.tick,raw,s.p.hp,s.e.hp,s.p.x,s.e.x,s.p.action,s.e.action,s.freeze,ev?.kind||'',ev?.damage??''].join(','),rows[i],'frame '+i)
 }
 assert.equal(s.phase,'won')
});
test('rival normal cover, read pursuit, read expiry and immediate punish',()=>{
 const a=arena(190);
 a.attackIdx=2;
 advance(a,27);
 assert.deepEqual([a.e.action,a.e.guardAge,a.think,a.attackIdx],['guard',27,9,3]);
 D.step(a);assert.deepEqual([a.e.action,a.think],['idle',8]);
 advance(a,36);assert.equal(a.think,0);D.step(a);assert.equal(a.e.action,'jab');
 const hit=arena(175);hit.attackIdx=2;D.control(hit,'jab');
 advance(hit,7);assert.deepEqual([hit.e.action,hit.e.t,hit.think,hit.e.hp,hit.freeze],['recoil',1,9,99,3]);
 advance(hit,18);assert.deepEqual([hit.tick,hit.e.action,hit.e.t,hit.think],[15,'recoil',9,9]);
 D.step(hit);assert.deepEqual([hit.e.action,hit.think],['idle',8]);
 const b=arena(218);b.streak=2;b.habit='jab';b.think=9;
 D.step(b);assert.deepEqual([D.dist(b),b.e.action,b.think],[214,'walk',9]);
 D.step(b);assert.deepEqual([b.read,b.e.guardAge,b.streak],['jab',1,0]);
 advance(b,55);assert.deepEqual([b.e.action,b.e.guardAge,b.think],['guard',54,9]);
 D.step(b);assert.deepEqual([b.read,b.e.action,b.think],['','idle',0]);
 const c=arena(175);c.streak=2;c.habit='jab';D.control(c,'jab');
 advance(c,7);
 assert.deepEqual([c.event.kind,c.p.action,c.e.action,c.e.wind,c.think,c.freeze],['read','parried','hook',15,16,7]);
 advance(c,14);assert.equal(c.e.t,1);advance(c,29);assert.equal(c.p.hp,76)
});
test('guard chip can finish a round and a new round is independent',()=>{
 const s=arena();s.p.hp=1;D.control(s,'guard');advance(s,122);
 assert.deepEqual([s.tick,s.phase,s.reason,s.p.hp,s.e.hp,s.event.kind],[122,'lost','KO',0,100,'block']);
 const r=D.fresh();assert.equal(r.p.hp,100);assert.equal(r.p.action,'idle');
 assert.equal(r.event,null);assert.equal(r.stats.blocks,0);assert.ok(!r.keys.guard)
});
console.log(JSON.stringify({tested,fuzz,ok:true}));
