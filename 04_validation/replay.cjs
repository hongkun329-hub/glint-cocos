'use strict';
// Run from any directory. Positive and negative prefixes are press and release.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const D=require(path.resolve(process.argv[2]||path.join(__dirname,'../03_reference'),'bout.js'));
const rows=fs.readFileSync(path.join(__dirname,'counter-inputs.csv'),'utf8').trim().split(/\r?\n/).slice(1);
const plan=new Map();
for(const line of rows){
 const [key,ops]=line.split(',');let f=Number(key);
 assert.ok(Number.isInteger(f)&&f>0&&!plan.has(f));
 assert.ok(ops.split(' ').every(z=>/^[+-](left|right|guard|jab|hook)$/.test(z)));
 plan.set(f,ops)
}
const game=D.fresh();D.toggle(game);
console.log('frame,tick,inputs,blue_hp,red_hp,blue_x,red_x,blue_state,red_state,hitstop,event,damage');
for(let n=1;game.phase==='fight'&&n<=5000;n++){
 const raw=plan.get(n)||'';
 if(raw)for(let op of raw.split(' '))D.control(game,op.slice(1),op[0]==='+');
 const before=game.serial;D.step(game);const e=game.serial!==before?game.event:null;
 console.log([game.frame,game.tick,raw,game.p.hp,game.e.hp,game.p.x,game.e.x,game.p.action,game.e.action,game.freeze,e?.kind||'',e?.damage??''].join(','))
}
assert.deepEqual([game.frame,game.tick,game.phase,game.p.hp,game.e.hp],[527,455,'won',100,0]);
