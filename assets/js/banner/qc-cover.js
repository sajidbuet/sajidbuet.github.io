/* The animated cover: one photon, or many, through the chip of the front cover. Drawn as SVG, frame by frame; the last frame at
   a quarter turn is the printed front. QCCover.frame(time, detector, degrees, name, stream) returns the drawing
   of the front, QCCover.wrap(the same) the whole cover: back, spine and front. QCCover.many runs the film of many photons.
   From the author's cover study (quantum-computing-publishing/cover-themes, colour Indigo).
   Copyright (c) 2026 Sajid Muhaimin Choudhury. All rights reserved: the cover art is not licensed. */
globalThis.QCCover = (function () {
"use strict";
const PI=Math.PI, {sin,cos,exp,sqrt}=Math;
const P={"105248":"#3e3997","114338":"#332d83","237463":"#5955c6","317868":"#5d5acd","347769":"#5d5acd","846626":"#836726","B":"#231a65","D":"#180e51","K":"#5d59cc","M":"#c2c8ff","G":"#ffcc55","C":"#fff9e9","L":"#d5d8ed","031c1c":"#160a4c","04191b":"#140849","041e20":"#180d50","052927":"#1f165f","052b29":"#211862","07322e":"#261e6b","07332f":"#271f6d","083732":"#2a2372","083934":"#2b2475","093632":"#292271","093c38":"#2e2779","0a3935":"#2c2575","0a4039":"#312a7e","0c403b":"#312a7f","0e4943":"#38328b","11594e":"#443fa1","1a5149":"#3e3997","22685c":"#504cb6","23554c":"#423d9e","2a7561":"#5a57c8","31776c":"#5d5acd","468a79":"#6c6ae6","52ac98":"#8487f6","846f3c":"#856e3c"}, {C,M,G,B,L,D,K}=P;
const clamp=x=>Math.min(1,Math.max(0,x)), ease=x=>(x=clamp(x),x*x*(3-2*x)), f=n=>Math.round(n*100)/100;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(trans,s,o=1)=>o<=0?'':'<g transform="'+trans+'" opacity="'+f(o)+'">'+s+'</g>';
const at=(x,y,s,o=1)=>group('translate('+f(x)+' '+f(y)+')',s,o);
const rot=(a,s,o=1)=>group('rotate('+f(a)+')',s,o);
const fade=(o,s)=>at(0,0,s,o);
function t(x,y,str,z=14,color=C,weight=600,anchor='start',ls=0,family='Segoe UI,Arial,sans-serif'){
return '<text x="'+x+'" y="'+y+'" font-family="'+family+'" font-weight="'+weight+'" font-size="'+z+'" fill="'+color+'" text-anchor="'+anchor+'" letter-spacing="'+ls+'">'+str+'</text>'}
const cent=(x,y,s,z,col,w,ls)=>t(x,y,s,z,col,w,'middle',ls);
const p=(d,s,l=1,fill='none',o=1,attr='')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+l+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+f(o)+'" '+attr+'/>';
const ln=(x,y,X,Y,col,l=1,o=1)=>p('M'+[x,y]+'L'+[X,Y],col,l,'none',o);
const box=(x,y,w,h,fill,r=0,s='none',l=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+s+'" stroke-width="'+l+'"/>';
const dot=(x,y,r,col,s='none',l=1,o=1)=>'<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+col+'" stroke="'+s+'" stroke-width="'+l+'" opacity="'+f(o)+'"/>';
const halo=(x,y,r,which,o=1)=>dot(x,y,r,'url(#cf-'+which+')','none',0,o);
const defs=()=>'<defs>'+[['ice',M],['au',G],['hot',C]].map(([id,col])=>'<radialGradient id="cf-'+id+'"><stop stop-color="'+col+'" stop-opacity=".96"/><stop offset=".25" stop-color="'+col+'" stop-opacity=".48"/><stop offset=".6" stop-color="'+col+'" stop-opacity=".12"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></radialGradient>').join('')+
'<linearGradient id="cf-plate" x1="0" y1="0" x2=".9" y2="1"><stop stop-color="'+P['105248']+'"/><stop offset=".55" stop-color="'+P['093c38']+'"/><stop offset="1" stop-color="'+P['0e4943']+'"/></linearGradient><radialGradient id="cf-field"><stop stop-color="'+P['0a4039']+'"/><stop offset="1" stop-color="'+P['052927']+'"/></radialGradient></defs>';
function tickRing(n,r,h,col,wide=1){
 return seq(n,i=>rot(i*360/n,ln(r,0,r-(i%5? h*.45:h),0,col,i%5?wide*.65:wide,i%5?.55:.95)))
}
function rays(r,n=12,sz=9){
 return seq(n,i=>rot(i*360/n,ln(r,0,r+sz*(i%2?.65:1),0,G,2.8)))
}
function trail(d,col,w,len,progress,tail=.32){
 if(progress<=0)return '';
 let start=Math.max(0,progress-tail),end=Math.min(progress,1);
 if(start>=end)return '';
 const attr='stroke-dasharray="'+f((end-start)*len)+' '+f(len*2)+'" stroke-dashoffset="'+f(-start*len)+'"';
 return p(d,col,w*4,'none',.12,attr)+p(d,col,w*1.9,'none',.32,attr)+p(d,col,w,'none',1,attr);
}
function glowPath(d,col,w,o=1){return fade(o,p(d,col,w*5,'none',.065)+p(d,col,w*2.5,'none',.17)+p(d,col,w,'none',.95))}
function pulse(d,len,t){
 let r=clamp(t);
 return p(d,P['846f3c'],2.4)+trail(d,G,3.2,len,r,2)+trail(d,C,3,len,1.05*r,.042)
}
const CLICK=7.8;
function along(pts,s){                                    /* the point at the distance s on a line through these points */
 for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=l)return [a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l];s-=l}
 return pts[pts.length-1]
}
const WIRE=[[0,587],[62,587],[105,630],[318,630],[358,590],[358,515],[327,479]];
function frontType(){
 return t(31,75,'Quantum Computing',43,C,900,'start',-1.2)+t(32,117,'An Electrical Engineering Approach',26,M,700,'start',-.45)+t(33,143,'FIRST EDITION',13,G,700,'start',2)+t(33,680,'Sajid Muhaimin Choudhury',23,C,700,'start',-.35)
}
let DEG=90,NAME='π/2',STREAM=null;                        /* the phase and its name; many photons: {q, heat} */
function single(time,outcome){
 const p1=sin(DEG*PI/360)**2;
 const u=ease((time-2.27)/.75), c=ease((time-CLICK)/.28), flash=exp(-((time-CLICK-.18)**2)/.039), show=ease((time-5)/.7)*(1-c);
 const on=ease((time-2.25)/.3), hum=.75+.25*sin(9*time);          /* on: the wire has energised the electrode */
 const base='M-143 -131L-110 -164H106L143 -125V121L98 166H16L-8 194H-101L-143 152Z';
 let a='';
 for(let j=3;j>=0;j--)a+=at(0,3*j,p(base,P['2a7561'],.9,j?P['07322e']:'url(#cf-plate)'));
 for(let i of [-1,1]){
  a+=seq(8,j=>ln(i*(30+9*j),-146,i*(30+9*j),-155,P['468a79'],1.3));
  a+=seq(7,j=>ln(i*127,-105+j*34,i*132,-105+j*34,P['317868'],1));
  const arm=x=>'M'+[6*i,118]+'C'+[6*i,83,x*i,98,x*i,28]+'V-28C'+[x*i,-98,6*i,-83,6*i,-118];
  for(let j=1;j<=3;j++)a+=p(arm(104+j*8),P['31776c'],.85,'none',.79);
  const d=arm(96),k=clamp((time-2.8)/2.18);
  a+=p(d,P['041e20'],14)+p(d,P['22685c'],10)+p(d,P['083934'],7)+p(d,P['52ac98'],2.3);
  a+=glowPath(d,M,3,ease(k*2)*(.95-.31*c));
  let w=1.29*clamp((time-2.8)/2.35);
  if(w<1.29)a+=trail(d,C,5,333,w,.3);
  if(w>0&&w<1){                                             /* the head of the light, the same in both paths */
   const s=w*333,q=s<138.5?s/138.5:s>194.5?(333-s)/138.5:1,m=1-q,X=m*m*m*6+3*m*m*q*6+3*m*q*q*96+q*q*q*96,Y=m*m*m*118+3*m*m*q*83+3*m*q*q*98+q*q*q*28;
   a+=halo(i*X,s<138.5?Y:s>194.5?-Y:28-(s-138.5),34,'hot',.95);
  }
  let ph=i>0?DEG*PI/180*ease((time-3.6)/.74):0;
  let amp=ease((time-3.1)/.64)*(1-ease((time-5.35)/.8));
  if(amp>0){
   let pts=seq(85,j=>{let y=59-j*1.4;return (j?'L':'M')+[f(i*(96-10*(Math.max(0,Math.abs(y)-28)/32)**2)+10*sin(j*.35-8*time+ph)*sin(PI*j/84)),f(y)]});
   a+=glowPath(pts,C,1.35,.95*amp);
  }
  let top='M'+[6*i,-147]+'C'+[6*i,-181,66*i,-155,66*i,-198],bot='M'+[6*i,147]+'C'+[6*i,181,66*i,155,66*i,198];
  let win=outcome===(i+1)/2, chance=i>0?p1:1-p1, possible=chance>.001, dimmer=Math.min(1,2.0001*chance);
  for(let track of [top,bot])a+=p(track,P['041e20'],10)+p(track,P['347769'],6)+p(track,P['052b29'],3.8);
  if(i<0){
   a+=glowPath(bot,M,3,u*(1-.65*c))+dot(-66,201,11,B,M,1.8)+halo(-66,201,39,'ice',.26+.74*exp(-((time-2.5)**2)/.19))+dot(-66,201,5.5,C,'none',0,.35+u*.65);
  }else a+=ln(58,198,74,198,K,2.7);
  const breath=.8+.13*sin(5*time)+.07*sin(9*time);
  if(possible)a+=glowPath(top,M,3,show*breath*dimmer)+trail(top,C,2,100,1.3*clamp((time-4.89)/.79),.24);
  if(win&&c>0)a+=glowPath(top,C,3,c);
  if(STREAM)STREAM.q.forEach(([q,h])=>{                       /* q: 0 at the source, 1 at the detector h */
   if(i<0&&q<.24)a+=trail('M-66 198C-66 155 -6 181 -6 147',C,3.6,75,q/.16,.5);
   if(q>.15&&q<.87)a+=trail(d,C,4.6,333,(q-.15)/.55,.3);
   if(q>.7&&h===(i+1)/2)a+=trail(top,h?G:C,4,75,(q-.7)/.28,.6);
  });
  let lit=STREAM?STREAM.heat[(i+1)/2]:win?c:0,sh=possible?show*dimmer*(STREAM?1-lit:1):0;
  const turn=STREAM?1:.62+.38*sin(4.4*time+i*PI/2);          /* undecided: the two glow in turn */
  let ring=halo(0,0,96,'ice',sh*breath*turn)+halo(0,0,46,'hot',STREAM?0:.75*sh*turn)+halo(0,0,64+64*flash,'au',lit*(.61+.39*flash));
  if(sh>0){
    ring+=seq(28,j=>{
     let a=2*PI*j/28+time*.44,r=35+5*sin(time*5+3*a)+4*cos(time*3-5*a);
     return dot(r*cos(a),r*sin(a),.9+.35*sin(a*4+time*6),C,'none',0,sh*(.6+.35*sin(8*time+j*1.21)))
    });
  }
  ring+=seq(3,j=>{let q=(time*.76+j/3)%1;return dot(0,0,23+q*26,'none',M,1.2,sh*(1-q)*.84)});
  ring+=dot(0,0,23,D,lit>.4?G:M,2.1)+dot(0,0,17,P['093632'],K,1);
  ring+=fade(sh,rot(time*62,p('M-18 0A18 18 0 0 1 0 -18M18 0A18 18 0 0 1 0 18',C,2.7)));
  ring+=fade(lit,rays(30,12,9+flash*6)+dot(0,0,17,C,G,2));
  const digit=cent(0,7,(i+1)/2,20,lit>.5?B:possible&&sh>.1?C:M,800), blur=STREAM?0:sh;          /* before the click the numbers are out of focus */
  ring+=fade(1-.6*blur,digit)+(blur>.02?seq(6,j=>at(5.5*blur*sin(time*(3.1+j*.7)+j*2.1),5.5*blur*cos(time*(2.6+j*.9)+j*1.3),digit,.42*blur)):'');
  if(lit>0)ring+=dot(0,0,27+45*c,'none',G,1.8,flash*.8);
  a+=at(66*i,-204,rot(-27,ring));
 }
 for(let j of [-1,1])a+=at(0,j*133,box(-17,-17,34,34,P['11594e'],6,M,1.4)+p('M-6 -17C-6 -7 -2 -9 -2 0S-6 7 -6 17M6 -17C6 -7 2 -9 2 0S6 7 6 17',C,2.1)+halo(0,0,32,'hot',exp(-((time-(j<0?4.91:2.88))**2)/.052)));
 a+=box(104,-32,11,64,P['846626'],3,G,1.4)+box(107,-29,5,58,P['846626'],1)+box(107,-29,5,58,G,1,'none',1).replace('<rect','<rect opacity="'+f(on)+'"')+box(79,-32,9,64,B,2,K)+seq(7,j=>ln(90,-24+j*8,102,-24+j*8,G,1.6,on*hum*(1-ease((time-5.2)/.6))))+halo(110,0,70,'au',.5*on*hum*(1-c))+halo(110,3,36,'au',.6*exp(-((time-2.32)**2)/.16));
 const degree=DEG*ease((time-1.98)/.87);
 let dial=dot(0,0,62,B,K,1.2)+tickRing(60,58,8,M)+ln(-47,0,47,0,K)+ln(0,-46,0,46,K);
 dial+=p('M39 0 A39 39 0 '+(degree>180?1:0)+' 0 '+[f(39*cos(Math.min(degree,359.9)*PI/180)),f(-39*sin(Math.min(degree,359.9)*PI/180))],G,2.5)+rot(-degree,ln(0,0,41,0,G,2.6)+p('M35 -4L44 0L35 4Z',G,1,G))+dot(0,0,4,G);
 dial+=cent(0,30,degree<1?'0':degree<DEG?Math.round(degree)+'°':NAME,19,C,700);
 a+=rot(-27,dial);
 return at(244,401,rot(27,a))+pulse('M-8 587H62L105 630H318L358 590V515L327 479',532,(time-1.56)/.78)+(time>1.56&&time<2.38?(([X,Y])=>halo(X,Y,44,'au',.95)+halo(X,Y,16,'hot',1))(along(WIRE,524*clamp(1.05*(time-1.56)/.78))):'')
}
function mark(){
 return [-1,1].map(i=>p('M0 -18 C0 -9 '+i*15+' -11 '+i*15+' 0 S0 10 0 18',i<0?M:G,3)).join('')+ln(-6,0,6,0,G,2)+dot(0,18,3,C)+dot(0,-18,3,C)
}
function gate(x,y,word,lit){
 return at(x,y,box(-18,-17,36,34,lit?G:B,4,lit?G:M,1.3)+cent(0,6,word,18,lit?D:C,700))
}
function meter(x,y,lit){
 return at(x,y,box(-19,-16,38,32,lit?G:B,4,lit?G:M,1.3)+p('M-12 5 A12 11 0 0 1 12 5 M0 6L7 -7',lit?D:C,1.6))
}
/* the back cover as a bench: the voltage for the phase, the wire and the circuit. The controls and the results are laid over it by the page (lab.js). */
function back(time,outcome){
 /* the light on the circuit passes each gate when the photon passes its part of the chip, and waits before the measurement */
 const way=[[2.2,0],[2.9,.175],[4,.477],[4.95,.78],[5.9,.97],[7.8,.97],[8.2,1.15]], w=way.findIndex(q=>time<q[0]);
 const run=w<0?2:w<1?0:way[w-1][1]+(way[w][1]-way[w-1][1])*(time-way[w-1][0])/(way[w][0]-way[w-1][0]);
 const now=(a,b)=>!STREAM&&time>=a&&time<b, y=190-DEG*.2, word=DEG===0||DEG===360?'I':DEG===90?'S':DEG===180?'Z':'P';
 let a=box(0,0,516,730,D)+t(34,62,'Which detector <tspan fill="'+G+'">will click?</tspan>',29,C,900,'start',-.7);
 a+=t(35,101,'CONTROL VOLTAGE',12,M,700,'start',1.45)+seq(9,i=>ln(88+i*43,112,88+i*43,196,P['1a5149'],.85))+seq(3,i=>ln(88,190-i*36,438,190-i*36,P['23554c'],.9));
 a+=t(78,195,'0',15,L,600,'end')+t(78,159,'Vπ',15,L,600,'end')+t(78,123,'2Vπ',15,L,600,'end')+cent(331,DEG>270?y+24:y-11,NAME,18,C,700);
 a+=pulse('M88 190H209V'+f(y)+'H455L480 '+f(y+25)+'V572L495 587H576',900+DEG*.1,time/1.56)+dot(88,190,4,D,G,2);
 a+=t(35,402,'THE SAME EXPERIMENT AS A CIRCUIT',12,M,700,'start',1.35)+ln(72,433,403,433,L,1.5)+t(36,439,'|0❭',18,C);
 a+=STREAM?STREAM.q.map(([q])=>trail('M72 433H403',C,3,331,q,.09)).join(''):trail('M72 433H403',C,3,331,run,.12);
 return a+gate(130,433,'H',now(2.7,3.4))+gate(230,433,word,now(3.6,4.5))+gate(330,433,'H',now(4.7,5.4))+meter(417,433,STREAM?Math.max(...STREAM.heat)>.4:time>=CLICK)
  +at(546,48,mark())+at(537,95,rot(90,t(0,0,'Quantum Computing',23,C,700)+t(268,0,'Sajid Muhaimin Choudhury',13,M,600)))
  +dot(546,587,4,D,G,1.7)+halo(546,587,28,'au',exp(-((time-1.49)**2)/.045))
}
/* the speed of the film of one photon: slower where there is most to see. [until this time of the drawing, its seconds per real second]:
   the wire on the back, the wire on the front, the electrode, the light in both paths, the undecided detectors, the click, the end */
const PACE=[[1.56,.78],[2.34,.585],[2.8,.845],[5,.845],[7.8,1.1],[8.3,.65],[99,1.56]], LONGEST=190;
/* the next time of the drawing after ms milliseconds. A frame that comes late (a busy computer, a page in the background) never skips a part of the film */
const next=(t,ms)=>Math.min(END,t+Math.min(LONGEST,Math.max(0,ms))/1000*PACE.find(q=>t<q[0])[1]);
const END=10.4, p1=(d)=>sin(d*PI/360)**2;
const name=(d)=>{ if(!d)return '0'; let a=d/15,b=12,[u,v]=[a,b]; while(v)[u,v]=[v,u%v]; a/=u; b/=u; return (a>1?a:'')+'π'+(b>1?'/'+b:'') };
/* many photons: up to 100 pulses, slow at first and then faster. Up to 100 photons each pulse is one photon, with its own flash and its
   own step of the bar; beyond that each stands for an equal share and ends where the last photon of its share clicked.
   all: the results; arrive(k, d): k photons have arrived, the last one at detector d; paint(time, stream) draws a frame */
function many(all,{alive,arrive,paint,done}){
 const n=all.length, pulses=Math.min(n,100), fly=480, upto=(s)=>Math.round(s*n/pulses), heat=[0,0], leaves=[0];
 for(let s=1;s<pulses;s++)leaves.push(leaves[s-1]+(n<12?250:58+200*Math.exp(-s/12)));
 let came=0, before=performance.now(), drawn=0, e=0;
 requestAnimationFrame(function tick(now){
  if(!alive())return;
  const ms=Math.min(LONGEST,Math.max(0,now-before)), cool=Math.exp(-ms/130), q=[];
  e+=ms; before=now; heat[0]*=cool; heat[1]*=cool;
  while(came<pulses&&e>=leaves[came]+fly){came++; const k=all[upto(came)-1]; heat[k]=1; heat[1-k]*=.3; arrive(upto(came)-upto(came-1),k)}
  if(came===pulses)return done();
  if(now-drawn>30){
   drawn=now;
   for(let s=came;s<pulses&&leaves[s]<=e;s++)q.push([(e-leaves[s])/fly,all[upto(s+1)-1]]);
   const k=e/1000%3; paint(6.1+(k>1.5?3-k:k),{q,heat});
  }
  requestAnimationFrame(tick);
 })
}
return { END, next, p1, name, many, wrap(time, outcome, deg, name, stream) {
 DEG = deg; NAME = name; STREAM = stream || null;
 const fold='<defs><linearGradient id="cf-fold"><stop stop-color="'+P['04191b']+'"/><stop offset=".17" stop-color="'+P['0c403b']+'"/><stop offset=".8" stop-color="'+P['083732']+'"/><stop offset="1" stop-color="'+P['031c1c']+'"/></linearGradient></defs>';
 return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1092 730">'+defs()+fold+box(516,0,60,730,'url(#cf-fold)')+back(time,outcome)+at(576,0,box(0,0,516,730,'url(#cf-field)')+frontType()+single(time,outcome))+'</svg>').replaceAll('cf-','cw-');
}, /* the front as printed on the hardcover: 7.197 x 10.236 in, the drawing 8 units away from the hinge */
frame(time, outcome, deg, name, stream) {
 DEG = deg; NAME = name; STREAM = stream || null;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 0 513.24 730" preserveAspectRatio="none">'+defs()+box(-8,0,20,730,P['052927'])+box(0,0,516,730,'url(#cf-field)')+frontType()+single(time,outcome)+'</svg>';
} };
}());
