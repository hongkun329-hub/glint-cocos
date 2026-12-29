'use strict';
(()=>{
const W=1280,H=560,$=id=>document.getElementById(id),D=HarborBout;
const {PI,sin,cos,sqrt,abs,atan2,floor,max,min,ceil,pow}=Math,T=2*PI,TAU=T;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const ink='#130f28',navy='#2d2146',pale='#fff3cc',yellow='#ffcb51',pink='#f05761',coral='#ff5140',teal='#33e5d9',blue='#1678b1';
const surface=()=>{let b=document.createElement('canvas');b.width=W;b.height=H;return b};
const backdrop=surface(),paint=surface();
let g=backdrop.getContext('2d',{alpha:false}),s=D.fresh(),layer,sprite,scene,fxAge=3,time=0,acc=0,low=matchMedia('(prefers-reduced-motion: reduce)').matches;
function rect(x,y,w,h,fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}
function oval(x,y,w,h,c,a=0,lc='',lw=2){
 g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=c;g.fill();
 if(lc){g.strokeStyle=lc;g.lineWidth=lw;g.stroke()}
}
function disk(x,y,r,c){oval(x,y,r,r,c)}
function path(d,c='',edge='',lw=2){
 let a=new Path2D(d);if(c){g.fillStyle=c;g.fill(a)}
 if(edge){g.strokeStyle=edge;g.lineJoin='round';g.lineCap='round';g.lineWidth=lw;g.stroke(a)}
}
function line(x,y,X,Y,c,w=2){
 g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()
}
function arc(x,y,w,h,c,l,a=0,b=TAU,angle=0){
 g.beginPath();g.ellipse(x,y,w,h,angle,a,b);g.strokeStyle=c;g.lineWidth=l;g.stroke()
}
function mist(x,y,r,c){
 let a=g.createRadialGradient(x,y,0,x,y,r);
 a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,a)
}
function grad(y,h,...cs){
 let a=g.createLinearGradient(0,y,0,y+h);
 cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));return a
}
function on(x=0,y=0,k=1,angle=0){g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k)}
function off(){g.restore()}
function word(v,x,y,z,col=pale,just='center'){
 g.fillStyle=col;g.font='bold '+z+'px "Microsoft YaHei",sans-serif';g.textAlign=just;g.textBaseline='middle';
 g.strokeStyle='#11243a';g.lineWidth=5;g.strokeText(v,x,y);g.fillText(v,x,y)
}
function shine(x,y,r,c){
 on(x,y,r*.01);
 path('M0 -100 Q8 -11 65 0 Q6 10 0 100 Q-11 10 -65 0 Q-10 -8 0 -100',c);off()
}

function boat(x,y,k){
 on(x,y,k);path('M-147 -19 L-88 -9 L130 -15 L116 2 L-123 2Z','#382145');
 rect(37,-42,31,34,'#503154');rect(29,-45,44,8,'#4e274b');
 line(55,-42,55,-72,navy,3);line(46,-57,64,-57,navy,2);
 for(let i=0;i<5;i++)rect(-88+i*23,-25,22,16,i%2?'#b65852':'#884355');
 for(let i=0;i<3;i++)rect(39+i*9,-40,6,6,pale);off()
}
function crane(x,y,k,m=1){
 on(x,y,k);g.scale(m,1);
 const c='#3c2345',b='#89405a';
 path('M-41 1 L-1 -71 L5 -68 L-24 1Z M37 0 L6 -68 L-3 -67 L18 1Z',c);
 rect(-22,-79,47,18,c);rect(-10,-171,20,98,c);
 line(0,-150,-49,-197,c,8);line(0,-140,118,-236,c,8);line(0,-126,129,-222,c,7);
 for(let i=0;i<10;i++){let a=i*11.9;line(a,-141-i*9.6,a+12,-138-i*9.6,c,2)}
 line(-48,-196,117,-237,c,2.6);line(0,-168,119,-236,c,2.3);
 rect(-66,-208,33,30,b);rect(7,-157,23,25,b);rect(10,-155,17,10,yellow);
 line(117,-232,117,-151,c,1.8);line(128,-222,128,-151,c,1.8);
 rect(113,-155,20,9,c);line(124,-148,124,-138,c,2);disk(124,-139,3,c);
 rect(-73,-6,133,10,c);disk(118,-234,4,'#ff9753');off()
}
function harbor(){
 rect(0,0,W,H,grad(0,340,'#571b63','#c44367','#fb755c','#ffb561','#ffe795'));
 mist(631,195,360,'#ffc87187');
 disk(648,146,110,'#ffdb82');disk(648,145,100,'#fff5bc');
 rect(548,155,200,5,'#ffdc7f');rect(550,173,197,8,'#ffce79');rect(561,190,174,9,'#ffbf67');rect(573,209,149,10,'#ffb858');
 for(let i=0;i<29;i++){
  let x=(i*317)%1412-66,y=25+(i*79)%145;if(x>515&&x<742)continue;
  on(x,y,.54+cos(i)*.43);
  path('M-126 9 L-55 3 Q-23 -8 -5 -4 Q4 -13 39 0 L138 5 L75 10 L10 8 Z',i%2?'#ff9972a3':'#f88277b0');off()
 }
 for(let i=0;i<4;i++){
  let x=720+i*35,y=69+cos(i*4)*22;
  on(x,y,.7+i*.11,.17*i);
  path('M-16 0 Q-6 -4 0 4 Q4 -6 16 -7 Q4 -3 1 9 Q-7 0 -16 0','#812f55');off()
 }
 for(let j=0;j<2;j++)for(let i=0;i<62;i++){
  let x=i*22-29+j*8,h=27+abs(x-610)*.11+(sin(i*5+j*4)+1)*27-j*30;
  let y=287-h,c=j?'#903f5c':'#c86660';
  rect(x,y,26,h+17,c);if(i%4===0)rect(x+7,y-27,3,34,c);
  for(let w=0;w<4;w++)rect(x+2+(w%2)*10,y+3+floor(w/2)*12,5,5,'#ffc675b6')
 }
 for(let j=0;j<2;j++){
  let x=j?966:345;
  rect(x-7,152,14,147,'#6b3157');
  line(x-14,165,x+13,165,'#673457',6);
  for(let i=-9;i<10;i++){let X=x+i*25;line(x,161,X,258,'#67345799',1.6)}
  line(x-260,258,x+260,258,'#693254',6)
 }
 rect(0,281,W,147,grad(281,154,'#ef7d60','#a24d68','#524476','#332752'));
 for(let i=0;i<200;i++){
  let y=282+(i*113)%116,x=642+sin(i*1.74)*((y-270)*1.8+27);
  line(x,y,x+7+(i*31)%53,y,i%3?'#ffd27794':'#fff0bb7a',2.2)
 }
 boat(577,294,.61);
 crane(225,311,.95);crane(1030,321,1.08,-1);crane(910,307,.57,1);
 const rack=(x,y,z)=>{
  on(x,y,z);
  for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
   const X=i*118,Y=-j*53;
   rect(X,Y,116,51,ink);rect(X+3,Y+3,110,47,[navy,'#78304c','#3c345f','#4b284b'][(i+j)%4]);
   for(let k=0;k<11;k++)rect(X+6+k*10,Y+3,2,42,'#180f2d63');
   rect(X+3,Y+3,110,3,'#ffa66777');rect(X+7,Y+8,18,9,'#f1915599')
  }
  off()
 };
 rack(-146,322,1.0);on(1406,0);g.scale(-1,1);rack(-40,320,1);off();
 for(let j=0;j<2;j++){
  on(j?W:0,0);if(j)g.scale(-1,1);
  line(25,0,25,409,ink,24);line(36,0,36,403,'#713c62',5);
  path('M15 119 Q119 174 269 45 M12 13 Q163 112 341 -3 M12 43 Q159 151 480 0','',navy,4);
  for(let i=0;i<9;i++){
   let t=(i+.5)/9,x=12+294*t+174*t*t,y=43+216*t-259*t*t;
   line(x,y,x,y+10,ink,2);disk(x,y+12,4,pale);mist(x,y+12,21,'#ffce627d')
  }
  on(63,65,1,-.07);rect(-7,-6,81,180,ink);rect(1,1,65,165,j?'#982643':'#07516b');
  let c=j?'#ff8874':'#56fff1';
  for(let x of [6,61])line(x,6,x,161,c,3.5);
  for(let y of [6,161])line(7,y,61,y,c,3.5);
  g.shadowColor=c;g.shadowBlur=9;
  word(j?'赤':'蓝',33,52,44,c);word('角',33,115,44,c);off();off()
 }
 for(let y of [324,363,404]){
  line(0,y,W,y,ink,7);line(0,y-2,W,y-2,y===324?'#fb835b':'#d2b297',3);
  for(let x of [187,526,766,1091])rect(x,y-6,10,13,'#3b253c')
 }
 for(let x of [51,1226]){
  rect(x-19,277,38,183,ink);rect(x-10,288,26,164,x<500?'#267792':'#ae3543');
  for(let y of [310,355,400])rect(x-15,y,33,8,'#e2c287')
 }
 rect(0,427,W,133,grad(427,135,'#734765','#4b3653','#2b203f'));
 for(let i=-14;i<=14;i++)line(640+i*66,425,640+i*85,567,'#1a173069',3);
 for(let y of [431,456,495,552]){
  line(0,y,W,y,'#25192e',4);line(0,y+2,W,y+2,'#ac716e',1.5)
 }
 oval(640,478,267,38,'#f9af8255',0,'#f7ce9244',5);
 oval(640,478,231,29,'#452a4888',0,'#ffd67966',2);
 for(let j=-2;j<=2;j++){on(640+19*j,477,1,.3);rect(-5,-12,11,24,'#efc48a77');off()}
 for(let i=0;i<41;i++){let x=sin(i*374)*635+640;rect(x,513+i%3*7,19,2,'#ed899847')}
 rect(0,538,W,22,ink);
 for(let i=0;i<52;i++)path('M'+i*26+' 557 l13 -15 h12 l-13 15Z',i<12||i>37?'#ca8359':'#452944')
}
harbor();
g=paint.getContext('2d',{alpha:false});
const sea={suit:'#157e97',hue:'#1bc5cf',light:'#94fff3',dark:'#164768',glove:'#0598c6',face:'#efe3d4',fur:'#b9b7c5',cheek:'#fff7d8',accent:'#ffb94b'};
const ember={suit:'#913040',hue:'#ff513e',light:'#ffb560',dark:'#612241',glove:'#dc2936',face:'#b86045',fur:'#693c43',cheek:'#ffc181',accent:'#ffbc40'};
function boot(x,y,a,c){
 on(x,y,1,a);
 path('M-19 -28 L13 -29 L19 -16 L39 -10 Q44 0 37 4 L-19 4 Q-24 -9 -19 -28Z',c.dark,ink,4.5);
 path('M-17 -3 L38 -5 L37 3 L-19 3Z',pale);
 path('M-11 -11 L14 -28 L18 -21 L3 -10Z',c.hue);
 line(-3,-23,13,-21,pale,3);line(0,-17,16,-16,pale,2.8);off()
}
// A two-link chain gives the elbow a continuous bend as the glove extends.
function limb(x,y,X,Y,r,col,trim){
 line(x,y,X,Y,ink,r+8);line(x,y,X,Y,col,r);line(x-2,y-3,X-1,Y-4,trim,r*.46);
}
function leg(x,y,X,Y,c,r,front,ankle){
 let kx=(x+X)*.5+(front?27:14)+r*12,ky=lerp(y,Y,.54)-8;
 limb(x,y,kx,ky,32,c.dark,c.suit);
 limb(kx,ky,X,Y-15,26,front?c.face:c.fur,c.face);
 line(lerp(kx,X,.56),lerp(ky,Y-15,.56),X,Y-14,pale,29);
 line(lerp(kx,X,.69),lerp(ky,Y-15,.69),X,Y-10,c.hue,24);
 boot(X,Y,ankle,c)
}
function glove(X,Y,angle,c,bull,shineUp){
 on(X,Y,bull?1.15:1,angle);
 path('M-34 -18 L-18 -22 L-12 22 L-36 18Z',pale,ink,4);
 path('M-33 -11 L-17 -12 L-15 12 L-34 11Z',c.suit,ink,2);
 line(-29,0,-20,1,c.light,3);
 path('M-20 -17 C-17 -32 16 -33 25 -19 C33 -5 29 17 17 23 Q6 33 -15 19 L-24 12Z',c.glove,ink,5);
 path('M-19 11 C-9 25 14 16 24 6 Q19 29 -3 23 L-17 16Z',c.dark);
 path('M-17 -13 C-10 -28 13 -26 21 -14 Q5 -21 -17 -13Z',c.light);
 oval(-9,14,13,9,c.hue,.31,ink,3);
 if(shineUp){shine(17,-17,12,pale);mist(21,-18,34,'#ffd97875')}
 off()
}
function arm(x,y,X,Y,c,bull,far,shoot,charge){
 let a=atan2(Y-y,X-x),d=Math.hypot(X-x,Y-y);
 let reach=(bull?76:70);
 let bend=sqrt(max(0,reach*reach-d*d*.25))*.72;
 let ex=(x+X)*.5-sin(a)*bend,ey=(y+Y)*.5+cos(a)*bend;
 if(!far&&d<78){ex=x-22;ey=y+48}
 let skin=far?c.fur:c.face;
 limb(x,y,ex,ey,bull?38:29,skin,skin);
 limb(ex,ey,X-9,Y,bull?34:26,skin,c.face);
 let A=lerp(ex,X,.55),B=lerp(ey,Y,.55);
 line(A,B,X-9,Y,pale,bull?32:24);
 line(lerp(ex,X,.64),lerp(ey,Y,.64),lerp(ex,X,.77),lerp(ey,Y,.77),c.hue,bull?29:22);
 glove(X,Y,lerp(-.62,0,shoot),c,bull,charge)
}
function rabbit(t,mood,ear,c){
 for(let k of [-1,1]){
  on(-8+15*k,-29,k===-1?1:.91,-.52+.28*k+ear+sin(t*3.3+k)*.052);
  path('M-8 1 C-20 -23 -23 -95 -2 -105 C16 -113 25 -60 9 0Z',k<0?c.fur:c.face,ink,5);
  path('M-3 -11 C-11 -39 -8 -88 0 -91 Q13 -67 2 -21Z',k<0?'#c06978':'#eb8490');
  line(-10,-58,10,-56,c.hue,7);line(-10,-68,11,-66,c.dark,4);off()
 }
 path('M-41 27 L-56 20 L-44 5 L-54 0 L-43 -18 Q-41 -46 -12 -51 Q28 -58 44 -29 L49 2 L58 13 L45 29 Q16 47 -19 37Z',c.face,ink,5);
 path('M-39 16 L-41 -13 Q-41 -39 -21 -40 L-16 -7 L-26 16 L-13 34 L-34 26Z',c.fur);
 path('M-40 -20 L-31 -35 Q19 -44 41 -31 L44 -20 Q13 -30 -40 -20',c.hue,ink,3.8);
 path('M-24 -31 L-15 -34 L-19 -25 L-30 -24Z',pale);
 line(-38,-22,-60,-19,c.hue,8);
 oval(21,16,27,17,c.cheek);
 if(mood){line(4,-3,23,2,ink,4);line(7,5,22,1,ink,4)}
 else{
  path('M1 -11 Q17 -8 26 -4 Q22 16 11 10 Q5 8 1 -11Z','white',ink,3);
  oval(18,0,5.5,9,ink);disk(19,-3,1.7,'white');
  line(-2,-15,26,-5,ink,6)
 }
 path('M39 3 L50 3 L45 10Z',ink,ink,2);
 path('M16 24 L37 21 L43 15','',ink,2.7);
 path('M25 23 L36 23 L34 29 L27 29Z','white',ink,2);
 for(let j=0;j<3;j++)line(-17+j*6,5,-21+j*6,14,'#cb7f80',2.6);
}
function bullface(t,mood,ear,c){
 path('M-32 3 Q-69 2 -71 -23 Q-52 -33 -33 -23',c.face,ink,5);
 path('M-47 19 L-55 -17 Q-54 -59 -16 -60 Q23 -65 39 -34 L49 3 Q46 37 23 42 L-18 38Z',c.fur,ink,5);
 path('M-26 -34 Q13 -51 32 -24 L40 5 L-11 17 L-29 2Z',c.face);
 for(let k of [1,-1]){
  on(k*35,-32,k<0?1:.79,k*.17);g.scale(k,1);
  path('M-4 11 C33 14 50 -17 35 -50 C33 -24 20 -13 -10 -13Z',pale,ink,5);
  path('M1 7 Q33 3 36 -34 Q27 -9 0 -4Z','#e4a052');
  line(12,-15,17,3,'#be5c33',4);off()
 }
 path('M-34 -39 L-56 -56 L-28 -58 L-35 -74 L-8 -62 L-4 -81 L5 -68 L24 -72 L32 -44 L20 -27 L8 -35 L-2 -21 L-20 -29Z','#362037',ink,4);
 path('M-28 -58 L-8 -52 L-12 -39 L-1 -46 L16 -52 L8 -63 L7 -56 L-1 -68 L-4 -52Z','#7e3837');
 if(!mood){
  oval(10,-9,13,12,pale,.12,ink,3);
  oval(15,-9,5.3,9,ink);disk(16,-12,1.8,pale);
  line(-12,-26,27,-12,ink,9)
 }else{line(0,-15,24,-8,ink,5);line(4,-3,24,-8,ink,5)}
 oval(24,18,39,24,c.cheek,-.04,ink,4);
 oval(12,14,6,4,ink,.38);oval(48,13,5,4,ink,-.4);
 arc(33,26,9,10,ink,7,-.6,3.7);arc(33,26,9,10,yellow,4.4,-.6,3.7);
 line(-6,31,14,32,ink,3)
}
function boxer(u,bull){
 const c=bull?ember:sea,idle=u.action==='idle',moving=u.action==='walk',stun=u.action==='stun'||u.action==='parried',guard=u.action==='guard'||u.action==='recoil',att=D.swing(u),heavy=u.action==='hook';
 const breath=low?0:sin(time*6+(bull?1.8:0)),stride=moving?sin(u.step/25):0;
 const progress=att?clamp(u.t/u.wind):0;
 const charge=att&&u.t<=u.wind?sin(PI*pow(progress,1.65)):0;
 const extend=att?clamp((u.t-u.wind+4)/4)*clamp(1-(u.t-u.wind-u.active)/min(14,u.rest)):0;
 const hurt=stun?clamp(1-u.t/u.wait):0,body=bull?1.08:1;
 const lower=4*breath+(guard?11:0)+(moving?9*abs(stride):0)+charge*(heavy?19:6)+hurt*9;
 const roll=extend*(heavy?18:8)-hurt*27-charge*12;
 const aim=guard?1:0,parry=(guard&&u.guardAge>0&&u.guardAge<=6);
 on(u.x,476);g.scale(u.face,1);
 oval(-1,2,99,17,'#15112dbb');oval(0,6,77,8,'#100b1b7a');
 let hip=roll*.54,feet=-77+lower*.62;
 leg(hip-17,feet,-53-13*stride,-6-max(0,-stride)*17,c,stride,false,.05*stride);
 leg(hip+20,feet,44+13*stride,-max(0,stride)*17,c,stride,true,-.12*stride);
 on(roll,lower,body,extend*.08-hurt*.17-charge*.06);
 // visual punch coordinates account for the shoulders rotating into the strike
 let farStretch=heavy?extend:0,nearStretch=heavy?0:extend;
 let rearX=60-8*aim-charge*(heavy?26:5)+farStretch*(bull?66:83);
 let rearY=-166-28*aim+charge*8-19*farStretch;
 let frontX=15+aim*22+nearStretch*111-charge*7-22*hurt;
 let frontY=-156-24*aim-38*nearStretch+24*hurt+9*charge;
 if(extend>.12&&!low){
  let reach=heavy?rearX:frontX,height=heavy?rearY:frontY;
  g.globalAlpha=.45*extend;
  for(let j=0;j<4;j++){
   path('M'+(reach-37)+' '+(height+j*11-20)+'l-92 6 54 4 35 -3Z',j%2?pale:c.hue)
  }
  g.globalAlpha=1
 }
 arm(19,-137,rearX,rearY,c,bull,true,farStretch,heavy&&att&&progress>.65);
 path('M-47 -86 Q-68 -154 -42 -163 L-12 -174 Q27 -167 43 -129 L34 -73Z',c.dark,ink,5);
 path('M-29 -156 Q15 -181 36 -137 L30 -82 L-6 -81 Q-16 -132 -29 -156',c.suit);
 path('M-10 -165 Q4 -151 33 -149 L27 -134 Q-4 -142 -18 -158Z',pale,ink,3);
 path('M-43 -101 Q-34 -84 -45 -56 L-8 -50 L3 -69 L12 -53 L47 -59 Q48 -80 34 -101Z',c.hue,ink,5);
 path('M-41 -82 L33 -85 L34 -99 L-42 -96Z',pale,ink,3);
 path('M-37 -82 L-19 -84 L-24 -57 L-39 -59Z',c.dark);
 line(3,-88,2,-68,ink,3);line(3,-88,17,-73,ink,2);
 path('M20 -127 L6 -108 L16 -108 L13 -98 L32 -117 L22 -117 L25 -127Z',c.light);
 on(4+aim*4+extend*10-hurt*19,-205+aim*8+charge*3,1,extend*.18-hurt*.53+charge*.09);
 if(bull)bullface(time,hurt>.3,0,c);else rabbit(time,hurt>.3,-.2*extend+.38*hurt-stride*.1,c);
 off();
 arm(-31,-132,frontX,frontY,c,bull,false,nearStretch,att&&!heavy&&progress>.66);
 if(guard){
  arc(12,-170,75,86,parry&&!bull?pale:c.light,6,-1.24,1.16);
  if(!low)arc(12,-170,82,94,parry&&!bull?yellow:c.hue,2,-1,1)
 }
 if(hurt>.35&&!low){
  for(let k=0;k<3;k++)shine(-69-12*k,-204+sin(k*2)*31,12*hurt,yellow)
 }
 off();off()
}
function hitfx(){
 const r=s.event;
 if(!r||fxAge>.58)return;
 const p=clamp(fxAge/.36),flash=1-p,dir=r.byPlayer?1:-1;
 const col=r.kind==='parry'?teal:r.kind==='read'?pink:r.kind==='block'?'#82bff5':r.k==='jab'?pale:yellow;
 let x=r.x,y=r.y;
 if(!low){
  on(x,y);
  g.globalAlpha=flash;
  mist(0,0,120,col+'a8');
  arc(0,0,20+95*sqrt(p),20+95*sqrt(p),col,max(.1,9*flash));
  for(let i=0;i<19;i++){
   let a=i*2.4+sin(i*13)*.11,rad=(28+sqrt(p)*149)*(.88+.28*sin(i*771));
   let u=cos(a)*rad,v=sin(a)*rad;
   on(u,v+20*p*p,1,a);
   path('M10 0 L-11 -3 L-45 0 L-10 4Z',i%3?col:pale);off()
  }
  if(p<.45){
   on(0,0,1-p*.83,dir*.26);shine(0,0,r.k==='hook'?105:84,pale);
   path('M-42 -58 L0 -15 L45 -51 L16 0 L44 35 L0 16 L-65 61 L-19 0Z',col);off()
  }
  off()
 }
 on(x+dir*36,226-(low?0:p*81),1,-dir*.1);
 g.globalAlpha=clamp((.58-fxAge)/.15);
 let msg=r.kind==='parry'?'完美格挡':r.kind==='read'?'识破！':r.kind==='chain'?'连击 −'+r.damage:r.kind==='block'?'挡 −'+r.damage:'−'+r.damage;
 word(msg,0,0,r.kind==='strike'?53:38,col);off()
}
function alertLabel(){
 let u=s.e,adv=D.swing(u)&&u.t<=u.wind,parry=u.action==='parried',cover=u.action==='guard',p=u.x;
 if(!adv&&!parry&&!cover)return;
 const label=adv?(u.action==='hook'?'重拳':'轻拳'):parry?'反击！':s.read?(s.read==='hook'?'防重':'防轻'):'防守';
 const color=adv&&u.wind-u.t<6?yellow:parry?teal:adv?'#ff6746':pale;
 on(p,101,1,-.04);
 path('M-72 -23 L78 -23 L66 22 L-77 22Z',ink,color,3.5);
 word(label,0,-1,30,color);
 if(adv)rect(-65,26,130*clamp(u.t/u.wind),6,color);off()
}
function display(){
 const box=$('ring'),visible=box.clientWidth*H/max(1,box.clientHeight);
 const isCropped=visible<W-32;
 // Aim at both fighters, including during pause or KO. Anchor the plaque to the view.
 const offset=isCropped?Math.round(100*clamp(((s.p.x+s.e.x)*.5-visible*.5)/(W-visible))):50;
 const pct=offset+'% 50%';
 if(box.style.objectPosition!==pct)box.style.objectPosition=pct;
 const center=isCropped?visible*.5+(W-visible)*offset/100:W*.5;
 const a=s.event,shaking=fxAge<.18&&a&&!low&&(a.kind==='strike'||a.kind==='chain'),ampl=shaking?(1-fxAge/.18)*(a.k==='hook'?10:4):0;
 rect(0,0,W,H,ink);
 on(ampl*sin(fxAge*183),ampl*cos(fxAge*194));
 g.drawImage(backdrop,0,0);
 if(!low){
  for(let i=0;i<23;i++){
   const x=((time*36+i*287)%1300)-10,y=360-((time*21+i*337)%356);
   if(i%9===0)mist(x,y,12,'#ffb65a75');line(x,y,x+3,y-2,'#fff39baa',2.1)
  }
 }
 if(D.swing(s.e)){boxer(s.p,false);boxer(s.e,true)}
 else{boxer(s.e,true);boxer(s.p,false)}
 if(s.phase==='fight'){alertLabel();hitfx()}
 off();
 if(s.phase==='ready'){
  on(640,312,1,-.06);
  path('M-98 -35 L123 -35 L97 34 L-123 34Z',ink,pale,3);
  word('V S',0,-2,51,yellow);off()
 }else if(s.phase!=='fight'){
  rect(0,0,W,H,'#170e2975');
  const v=s.phase==='pause'?'暂停':s.phase==='won'?'蓝角获胜':s.phase==='lost'?'赤角获胜':'平局';
  let color=s.phase==='lost'?coral:s.phase==='won'?teal:yellow;
  on(center,197,1,-.06);
  path('M-287 -80 L306 -80 L265 81 L-316 81Z',ink,color,6);
  word(v,0,-19,71,color);
  word(s.phase==='pause'?(innerWidth<920?'点继续返回拳台':'按空格继续'):(s.reason==='KO'?'击倒':'时间到')+'　'+s.p.hp+'  /  '+s.e.hp,0,47,28,pale);off()
 }
 sprite.setNodeDirty()
}
const cmds=['left','right','guard','jab','hook'],touches=new Map(),keyboard=new Set(),pulses=new Map();
function show(id,v){if($(id).textContent!==String(v))$(id).textContent=String(v)}
function update(){
 const end=['won','lost','draw'].includes(s.phase);
 $('hud').classList.toggle('instant',s.phase!=='fight');
 const report=$('record');
 if(report)report.textContent='输入帧 '+s.frame+'　行动帧 '+s.tick+'　击停剩余 '+s.freeze+' 帧　完美格挡 '+s.stats.parries+' 次　连击 '+s.stats.chains+' 次';
 Object.assign($('ring').dataset,{phase:s.phase,tick:s.tick,frame:s.frame,p:s.p.hp,e:s.e.hp,parries:s.stats.parries,chains:s.stats.chains,left:+s.keys.left,right:+s.keys.right,guard:+s.keys.guard,blueX:s.p.x,redX:s.e.x});
 for(let [k,u] of [['P',s.p],['E',s.e]]){
  const w=u.hp+'%';const bar=$('hp'+k);
  if(bar.style.width!==w){bar.style.width=w;bar.parentElement.style.setProperty('--remain',w)}
  show('num'+k,u.hp)
 }
 show('timeLeft',String(ceil((D.duration-s.tick)/60)).padStart(2,'0'));
 show('go',end?'再战':s.phase==='fight'?'暂停':s.phase==='pause'?'继续':'开战');
 const narrow=innerWidth<=920;
 let hint=narrow?'贴近后轻拳命中，立刻接重拳':'点击开战或按空格　·　贴近后轻拳命中，接重拳打出连击';
 if(s.phase==='pause')hint='已暂停　·　继续后重新按住方向或格挡';
 else if(end)hint=(s.reason==='KO'?'击倒':'时间结束')+'　·　命中 '+s.stats.landed+'　连击 '+s.stats.chains+'　完美格挡 '+s.stats.parries;
 else if(s.phase==='fight'){
  hint=narrow?'按住方向移动，出拳前贴近对手':'移动 A / D　·　轻拳 J　重拳 K　格挡 L';
  if(s.p.follow)hint='命中！立刻接重拳 K';
  else if(s.e.action==='parried')hint='完美格挡　·　现在贴近反击';
  else if(s.p.action==='parried')hint='招式被识破　·　恢复后换招';
  else if(s.read)hint='对手已经看穿'+(s.read==='jab'?'轻拳':'重拳')+'　·　换招或后撤';
  else if(!D.locked(s.p)&&D.swing(s.e)&&s.e.t<=s.e.wind){
   if(s.p.action==='guard'&&s.keys.guard)hint='格挡中　·　留意对手收招';
   else hint=s.e.wind-s.e.t<6?'现在格挡！':'对手正在蓄力　·　留意出拳预告';
  }
  else if(s.event?.kind==='read'&&fxAge<.65)hint='招式被识破　·　交替出拳';
 }
 if(s.preview!==undefined&&s.phase==='fight'&&s.tick===0){
  const pad={left:'左移',right:'右移',guard:'格挡',jab:'轻拳',hook:'重拳',idle:'待机'};
  hint='输入预览　·　'+(pad[s.preview]||'待机')+'　·　按 H 查看目标';
 }else if(D.scaffold&&s.phase==='ready')hint='起始工程　·　点击开战测试输入，战斗逻辑待实现';
 show('status',hint);
 show('fx',low?'简效开':'简效关');
 $('fx').title=low?'按 F 恢复全效':'按 F 开启简效，关闭粒子与震动';
 $('fx').setAttribute('aria-pressed',String(low));document.body.classList.toggle('lite',low);
 for(let k of cmds){
  const e=$(k);
  e.disabled=s.phase!=='fight';
  e.classList.toggle('down',!!s.keys[k]||s.p.action===k||keyboard.has(k)||Array.from(touches.values()).includes(k))
 }
}
function releaseAll(){
 touches.clear();keyboard.clear();pulses.clear();D.release(s)
}
function act(name){
 if($('guide').open)return;
 if(name==='help'){
  releaseAll();
  if(s.phase==='fight')D.toggle(s);
  $('guide').showModal()
 }else if(name==='fx'){low=!low;fxAge=3}
 else{
  releaseAll();acc=0;
  if(name==='reset'||!['ready','fight','pause'].includes(s.phase)){s=D.fresh();time=0;fxAge=3}
  if(name==='go')D.toggle(s)
 }
 update();display()
}
function input(){
 for(let id of ['go','reset','fx','help'])$(id).onclick=e=>{
  act(id);
  if(id!=='help'&&e.detail>0)$('ring').focus({preventScroll:true})
 };
 $('dismiss').onclick=()=>$('guide').close();
 window.addEventListener('resize',()=>{update();display()});
 $('guide').addEventListener('close',()=>$('ring').focus({preventScroll:true}));
 function refresh(name){
  if(!keyboard.has(name)&&!pulses.has(name)&&!Array.from(touches.values()).includes(name))D.control(s,name,false)
  update()
 }
 function release(e){
  let k=touches.get(e.pointerId);if(!k)return;
  touches.delete(e.pointerId);refresh(k)
 }
 for(let k of cmds){
  let e=$(k);
  e.addEventListener('pointerdown',a=>{
   if(a.button!==0||s.phase!=='fight')return;
   a.preventDefault();touches.set(a.pointerId,k);
   e.setPointerCapture(a.pointerId);D.control(s,k,true);update()
  });
  for(let evt of ['pointerup','pointercancel','lostpointercapture'])e.addEventListener(evt,release);
  e.addEventListener('contextmenu',evt=>evt.preventDefault());
  e.addEventListener('click',a=>{
   if(a.detail===0&&s.phase==='fight'){
    D.control(s,k,true);
    if(k!=='jab'&&k!=='hook'){pulses.set(k,s.tick+10)}
   }
  })
 }
 const map={KeyA:'left',KeyD:'right',KeyJ:'jab',KeyK:'hook',KeyL:'guard',KeyR:'reset',KeyF:'fx',KeyH:'help',Space:'go'};
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||$('guide').open||!map[e.code])return;
  if(e.code==='Space'&&e.target.closest?.('button')&&e.target.id!=='go')return;
  e.stopPropagation();e.preventDefault();if(e.repeat)return;
  let k=map[e.code];if(!cmds.includes(k)){act(k);return}
  if(s.phase==='fight'){keyboard.add(k);D.control(s,k,true);update()}
 },true);
 window.addEventListener('keyup',e=>{
  let k=map[e.code];
  if(cmds.includes(k)){keyboard.delete(k);refresh(k)}
 },true);
 const blur=()=>{releaseAll();if(s.phase==='fight')act('go')};
 window.addEventListener('blur',blur);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
}
function loop(dt){
 if(document.hidden||$('guide').open||s.phase==='pause')return;
 if(s.phase==='fight'){
  acc+=min(dt,.15)*60;
  while(acc>=1-1e-7&&s.phase==='fight'){
   acc-=1;
   const prior=s.serial;
   D.step(s);
   for(const [k,until] of pulses){if(s.tick>=until){pulses.delete(k);if(!keyboard.has(k)&&!Array.from(touches.values()).includes(k))D.control(s,k,false)}}
   if(s.serial!==prior)fxAge=0;else fxAge+=1/60;
   if(s.freeze===0)time+=1/60
  }
  if(s.phase!=='fight'){releaseAll();acc=0}
  update()
 }else if(s.phase==='ready')time+=dt;
 display()
}
cc.game.run({id:'ring',renderMode:1,frameRate:60,showFPS:false,debugMode:0,registerSystemEvent:false,jsList:[]},function(){
 cc.view.enableRetina(false);
 const NativeFrame=cc.ContainerStrategy.extend({apply(view){this._setupContainer(view,W,H)}});
 cc.view.setDesignResolutionSize(W,H,new cc.ResolutionPolicy(new NativeFrame(),cc.ContentStrategy.EXACT_FIT));
 scene=new cc.Scene();layer=new cc.Layer();scene.addChild(layer);
 const tx=new cc.Texture2D();tx.initWithElement(paint);tx.handleLoadedTexture();
 sprite=new cc.Sprite(tx);sprite.setPosition(W/2,H/2);layer.addChild(sprite);
 input();update();display();layer.schedule(loop,0);cc.director.runScene(scene)
});
})();
