'use strict';
// GLINT 起始工程。文件内只含状态、输入和场景接线。实现时保留导出名称和各个字段。
const HarborBout=(()=>{
 const duration=45*60;
 const moves={jab:{},hook:{}},route=[];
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
  // TODO G06 指令有效期、替换和取消。预览只记一次按键。
  s.buffer=k;
  return true
 }
 function active(u){
  // TODO G03–04 计算本次招式当前是否有攻击判定。
  return false
 }
 function step(s){
  if(s.phase!=='fight')return false;
  // TODO G01–02 实现行动与击停时钟、移动、朝向和站位。
  // TODO G03–07 实现招式阶段、双方接触、格挡、缓冲和连段。
  // TODO G08–10 实现对手、结算和确定性回放。
  // 以下仅显示输入是否送达，不能造成实际伤害。用自己的推进函数替换。
  s.frame++;
  if(s.buffer)s.previewUntil=s.frame+15;
  if(s.buffer||!s.previewUntil||s.frame>s.previewUntil)s.preview=s.buffer||(s.keys.guard?'guard':s.keys.left?'left':s.keys.right?'right':'idle');
  s.buffer='';
  return true
 }
 return Object.freeze({scaffold:true,fresh,step,toggle,control,release,active,swing,locked,dist,duration,moves,route})
})();
if(typeof module!=='undefined')module.exports=HarborBout;
