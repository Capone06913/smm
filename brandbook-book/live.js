(() => {
'use strict';
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
const lerp = (a,b,t) => a+(b-a)*t;
const smooth = t => {t=clamp(t);return t*t*(3-2*t);};
const reducedMQ=matchMedia('(prefers-reduced-motion: reduce)');
const mobileMQ=matchMedia('(max-width:760px)');
const hdr=$('#hdr'), dd=$('#ddBtn'), mob=$('#mobTog');

function setMenu(open){
 hdr.classList.toggle('open',open);
 dd.setAttribute('aria-expanded',String(open));
 mob.setAttribute('aria-expanded',String(open));
}
[dd,mob].forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();setMenu(!hdr.classList.contains('open'));}));
document.addEventListener('click',e=>{if(!hdr.contains(e.target))setMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hdr.classList.contains('open')){setMenu(false);dd.focus({preventScroll:true});}});

const main=$('main');
const originals=$$('.screen',main);
const runway=document.createElement('div');runway.className='live-runway';
const stage=document.createElement('div');stage.className='live-stage';
const canvas=document.createElement('div');canvas.className='live-canvas';canvas.id='live-canvas';
stage.append(canvas);runway.append(stage);main.append(runway);

let mobile=null, units=[], W=1440,H=900,scale=1;
let current=0,target=0,raf=0,lastTime=0,transition=null,transitionKey='';
let vw=innerWidth,vh=innerHeight;

function cleanClone(el){
 const c=el.cloneNode(true);
 [c,...$$('[id]',c)].forEach(n=>{if(n.id)n.dataset.sid=n.id;n.removeAttribute('id');});
 c.classList.remove('is-active','is-visible','is-under');
 c.classList.add('clone');
 c.setAttribute('aria-hidden','true');
 c.inert=true;
 c.style.visibility='visible';
 c.style.opacity='';
 c.style.transform='';
 c.style.clipPath='';
 c.style.zIndex='';
 return c;
}

function buildMobile(){
 const out=[];
 originals.forEach(s=>{
   const book=$(':scope > .book',s);
   let parts=[];
   if(book) parts=['left','right'];
   else if(s.classList.contains('s5')) parts=['left','right'];
   else if(s.classList.contains('s3')) parts=['left','right'];
   else parts=['single'];
   parts.forEach((part,i)=>{
     const c=s.cloneNode(true);
     c.classList.add('m-panel','m-'+part);
     c.dataset.source=s.id;
     if(i>0)[c,...$$('[id]',c)].forEach(n=>{if(n.id)n.dataset.sid=n.id;n.removeAttribute('id');});
     out.push(c);
   });
 });
 return out;
}

function saveBase(el){
 if(!el._base){
   const cs=getComputedStyle(el);
   el._base={left:parseFloat(cs.left),top:parseFloat(cs.top),width:parseFloat(cs.width),height:parseFloat(cs.height),right:parseFloat(cs.right)};
 }
 return el._base;
}

function set(e,k,v){e.style[k]=v+'px';e.setAttribute('data-layout','1');}

function layoutDesktop(){
 canvas.style.width='1440px';canvas.style.height='900px';
 units.forEach(s=>{
   $$('[data-layout]',s).forEach(e=>{
     e.style.left='';e.style.top='';e.style.width='';e.style.height='';e.style.right='';
     e.removeAttribute('data-layout');
   });
 });
 const ratio=vw/vh;
 if(ratio>=1.6){scale=vh/900;H=900;W=vw/scale;}
 else{scale=vw/1440;W=1440;H=vh/scale;}
 const ex=W-1440, ey=H-900;
 const jobs=[];
 units.forEach(s=>{
   const book=$(':scope > .book',s);
   if(book){
     const b=saveBase(book);
     const pages=$$(':scope > .page',book);
     pages.forEach(p=>{
       const cs=getComputedStyle(p);
       p._base={pctL:parseFloat(cs.left)/b.width,pctW:parseFloat(cs.width)/b.width,pctH:parseFloat(cs.height)/b.height};
     });
     jobs.push(()=>{
       if(!ex&&!ey)return;
       set(book,'left',b.left);
       set(book,'width',b.width+ex);
       if(ey)set(book,'height',b.height+ey);
       pages.forEach(p=>{
         const q=p._base;
         const newBookW=b.width+ex;
         const areaX=newBookW*q.pctL;
         const areaW=newBookW*q.pctW;
         const oldW=b.width*q.pctW;
         // Preserve the proportions of the chosen spread while the book fills the screen.
         const newW=ex>0?oldW+(areaW-oldW)*.7:areaW;
         set(p,'left',areaX+(areaW-newW)/2);
         set(p,'width',newW);
         if(ey)set(p,'height',b.height*q.pctH+ey);
       });
     });
   }
   const shift=(sel,fx,fw=0)=>{
     $$(sel,s).forEach(e=>{
       const b=saveBase(e);
       const offset=e.offsetLeft;
       jobs.push(()=>{
         if(!ex&&!ey)return;
         const left=Number.isFinite(b.left)?b.left:offset;
         set(e,'left',left+ex*fx);
         if(fw)set(e,'width',b.width+ex*fw);
       });
     });
   };
   if(s.classList.contains('s1')){
     shift(':scope > .hero-cover',.78);
     shift(':scope > .hero-title',.08);
     shift(':scope > .hero-lower',.08);
   }else if(s.classList.contains('s3')){
     shift(':scope > .s3-head',0,1);
     shift(':scope > .s3-photo',.25,0);
     shift(':scope > .s3-note',.08);
     shift(':scope > .risk-sheet',1);
   }else if(s.classList.contains('s5')){
     shift(':scope > .s5-head',0,1);
     shift(':scope > .newbook',0,.5);
     shift(':scope > .refresh',.5,.5);
   }
 });
 jobs.forEach(f=>f());
 canvas.classList.toggle('wide',ex>1);
 canvas.style.setProperty('--wide',String(ex/428));
 canvas.style.width=W+'px';canvas.style.height=H+'px';
 canvas.style.transform='scale('+scale+')';
}

function setupMode(){
 const m=mobileMQ.matches;
 if(m===mobile)return;
 mobile=m;
 clearTransition();
 canvas.replaceChildren();
 document.body.classList.toggle('mobile-mode',mobile);
 units=mobile?buildMobile():originals;
 originals.forEach(u=>{
   u.hidden=mobile;
   u.style.display=mobile?'none':'';
   if(mobile){
     [u,...$$('[id]',u)].forEach(n=>{n.dataset.originalId=n.id;n.removeAttribute('id');});
   }else{
     [u,...$$('[data-original-id]',u)].forEach(n=>{if(n.dataset.originalId){n.id=n.dataset.originalId;delete n.dataset.originalId;}});
   }
 });
 units.forEach(u=>canvas.append(u));
}

function resize(){
 paperEpoch++;
 if(typeof paperCaptures!=="undefined")invalidatePaper();
 setupMode();
 vw=stage.clientWidth||innerWidth;
 vh=stage.clientHeight||innerHeight;
 clearTransition();
 if(mobile){
   scale=vw/390;W=390;H=vh/scale;
   canvas.style.width=W+'px';canvas.style.height=H+'px';canvas.style.transform='scale('+scale+')';
 }else layoutDesktop();
 runway.style.height=(vh+(units.length-1)*vh)+'px';
 current=target=clamp(current,0,units.length-1);
 window.scrollTo({top:positionFor(current),behavior:'instant'});
 render(current);
 setTimeout(()=>{if(document.readyState==='complete')preloadPaper();},150);
}

function positionFor(p){
 const i=Math.floor(p),f=p-i;
 if(i>=units.length-1)return (units.length-1)*vh;
 const y=f<.001?0:.16+f*.68;
 return (i+y)*vh;
}
function readScroll(){
 const raw=clamp(window.scrollY/vh,0,units.length-1);
 const i=Math.floor(raw),f=raw-i;
 if(i>=units.length-1)return units.length-1;
 return i+clamp((f-.16)/.68);
}

function rectInCanvas(el){
 const a=el.getBoundingClientRect(),b=canvas.getBoundingClientRect();
 return {x:(a.left-b.left)/scale,y:(a.top-b.top)/scale,w:a.width/scale,h:a.height/scale};
}
function bookGeometry(s){
 const book=$(':scope > .book',s);
 if(!book||mobile)return null;
 const b=rectInCanvas(book);
 return {
   spine:b.x+b.w*.5,
   left:b.x+b.w*.075,
   right:b.x+b.w*.925,
   top:b.y+b.h*.078,
   bottom:b.y+b.h*.823
 };
}

function clearTransition(){
 if(transition){transition.root.remove();transition=null;}
 transitionKey='';
}

function layer(el,clip){
 const l=document.createElement('div');l.className='base-layer';
 const c=cleanClone(el);l.append(c);
 if(clip)l.style.clipPath=clip;
 return l;
}
function hideExternal(c){
 $$(':scope > .s3-head,:scope > h2,:scope > .s5-head',c).forEach(e=>e.style.display='none');
}
function externalLayer(s){
 const heads=$$(':scope > .s3-head,:scope > h2,:scope > .s5-head',s);
 if(!heads.length)return null;
 const l=document.createElement('div');l.className='base-layer';l.style.background='transparent';l.style.zIndex='15';
 const c=cleanClone(s);
 c.style.background='transparent';
 [...c.children].forEach(e=>{
   if(!e.matches('.s3-head,h2,.s5-head'))e.style.display='none';
 });
 l.append(c);return l;
}
function faceContent(face,s,offsetX,offsetY){
 const wrap=document.createElement('div');wrap.className='turn-copy';
 wrap.style.left=(-offsetX)+'px';wrap.style.top=(-offsetY)+'px';
 wrap.style.width=W+'px';wrap.style.height=H+'px';
 wrap.append(cleanClone(s));
 face.append(wrap);
 const shade=document.createElement('div');shade.className='turn-shade';face.append(shade);
 return {wrap,shade};
}

function node(cls,parent){
 const d=document.createElement('div');d.className=cls;
 if(parent)parent.append(d);
 return d;
}
function box(d,x,y,w,h){
 Object.assign(d.style,{left:x+'px',top:y+'px',width:Math.max(.01,w)+'px',height:Math.max(.01,h)+'px'});
 return d;
}
const pt=(x,y)=>({x,y});
const mixPt=(a,b,t)=>pt(lerp(a.x,b.x,t),lerp(a.y,b.y,t));
function mapRect(d,w,h,a,b,c){
 const m=[(b.x-a.x)/w,(b.y-a.y)/w,(c.x-a.x)/h,(c.y-a.y)/h,a.x,a.y];
 d.style.transform='matrix('+m.map(v=>v.toFixed(6)).join(',')+')';
}
function homography(src,dst){
 const A=[],b=[];
 src.forEach((p,i)=>{
  const q=dst[i];
  A.push([p.x,p.y,1,0,0,0,-q.x*p.x,-q.x*p.y]);b.push(q.x);
  A.push([0,0,0,p.x,p.y,1,-q.y*p.x,-q.y*p.y]);b.push(q.y);
 });
 const m=A.map((r,i)=>[...r,b[i]]);
 for(let c=0;c<8;c++){
  let p=c;
  for(let r=c+1;r<8;r++)if(Math.abs(m[r][c])>Math.abs(m[p][c]))p=r;
  [m[c],m[p]]=[m[p],m[c]];
  const d=m[c][c];
  for(let j=c;j<=8;j++)m[c][j]/=d;
  for(let r=0;r<8;r++)if(r!==c){
   const f=m[r][c];
   for(let j=c;j<=8;j++)m[r][j]-=f*m[c][j];
  }
 }
 return [...m.map(r=>r[8]),1];
}
function hp(h,p){
 const w=h[6]*p.x+h[7]*p.y+h[8];
 return pt((h[0]*p.x+h[1]*p.y+h[2])/w,(h[3]*p.x+h[4]*p.y+h[5])/w);
}
function hCSS(h){
 return 'matrix3d('+[
 h[0],h[3],0,h[6],
 h[1],h[4],0,h[7],
 0,0,1,0,
 h[2],h[5],0,h[8]
 ].join(',')+')';
}

function mapQuad(d,w,h,a,b,c,dd){
 const area=Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x));
 if(area<w*h*.025){mapRect(d,w,h,a,b,c);return;}
 const hh=homography([pt(0,0),pt(w,0),pt(w,h),pt(0,h)],[a,b,dd,c]);
 if(hh.some(v=>!Number.isFinite(v))){mapRect(d,w,h,a,b,c);return;}
 d.style.transform=hCSS(hh);
}
function showFace(f,on){
 f.d.style.display=on?'block':'none';
 f.d.style.visibility=on?'visible':'hidden';
}

const unitQuad=[pt(0,0),pt(1,0),pt(1,1),pt(0,1)];

function paperGeo(s){
 const b=rectInCanvas($(':scope > .book',s));
 return {
  spine:b.x+b.w*(575/1152),
  left:b.x+b.w*(76/1152),
  right:b.x+b.w*(1044/1152),
  top:b.y+b.h*(66/864),
  bottom:b.y+b.h*(710/864)
 };
}
function mixGeo(a,b,t){
 const g={};
 for(const k of ['spine','left','right','top','bottom'])g[k]=lerp(a[k],b[k],t);
 return g;
}
function alignHalf(l,g,cur,side){
 const a0=side==='left'?g.left:g.spine;
 const a1=side==='left'?g.spine:g.right;
 const b0=side==='left'?cur.left:cur.spine;
 const b1=side==='left'?cur.spine:cur.right;
 const sx=(b1-b0)/(a1-a0),sy=(cur.bottom-cur.top)/(g.bottom-g.top);
 l.style.transformOrigin='0 0';
 l.style.transform='matrix('+sx+',0,0,'+sy+','+(b0-a0*sx)+','+(cur.top-g.top*sy)+')';
}
function isBook(s){return !!$(':scope > .book',s);}

function makeShadow(root){
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('class','paper-shadow');
 svg.setAttribute('viewBox','0 0 '+W+' '+H);
 svg.setAttribute('width',String(W));svg.setAttribute('height',String(H));
 const defs=document.createElementNS(ns,'defs');
 const filter=document.createElementNS(ns,'filter');
 filter.id='paper-soft-shadow';
 filter.setAttribute('x','-30%');filter.setAttribute('y','-30%');
 filter.setAttribute('width','160%');filter.setAttribute('height','160%');
 const blur=document.createElementNS(ns,'feGaussianBlur');
 blur.setAttribute('stdDeviation',mobile?'9':'15');
 filter.append(blur);defs.append(filter);svg.append(defs);
 const clip=document.createElementNS(ns,'clipPath');
 clip.id='paper-shadow-clip';
 const clipRect=document.createElementNS(ns,'rect');
 clip.append(clipRect);defs.append(clip);
 const poly=document.createElementNS(ns,'polygon');
 poly.setAttribute('fill','#49351f');
 poly.setAttribute('filter','url(#paper-soft-shadow)');
 poly.setAttribute('clip-path','url(#paper-shadow-clip)');
 svg.append(poly);root.append(svg);
 return {svg,poly,clipRect};
}
function drawShadow(sh,top,bottom,e,bounds){
 const arc=Math.sin(Math.PI*clamp(e));
 const dx=(mobile?8:18)*arc,dy=(mobile?10:20)*arc;
 const points=[...top,...bottom.slice().reverse()].map(p=>(p.x+dx).toFixed(1)+','+(p.y+dy).toFixed(1));
 sh.poly.setAttribute('points',points.join(' '));
 sh.poly.setAttribute('opacity',String(.23*arc));
 const b=bounds||{left:0,right:W,top:0,bottom:H};
 sh.clipRect.setAttribute('x',String(b.left));
 sh.clipRect.setAttribute('y',String(b.top));
 sh.clipRect.setAttribute('width',String(Math.max(0,b.right-b.left)));
 sh.clipRect.setAttribute('height',String(Math.max(0,b.bottom-b.top)));
}

/* Integrate a continuous curve from the fixed spine to the free edge.
   The free edge leads; the lower corner lifts slightly before the upper one. */
function curveLine(N,width,e,v,bend=1,full=false){
 const arc=Math.sin(Math.PI*clamp(e));
 const out=[{x:0,z:0,a:Math.PI*e}];
 let x=0,z=0;
 const steps=3;
 for(let k=0;k<N;k++){
  for(let j=0;j<steps;j++){
   const u=(k+(j+.5)/steps)/N;
   let a;
   if(full){
    // The whole screen leaves through the left edge, with a soft trailing curl.
    a=Math.PI*e + arc*bend*(.48*u-.12+.20*(v-.5)*u);
   }else{
    a=Math.PI*e + arc*bend*(1.22*u-.34+.34*(v-.5)*u);
   }
   a=clamp(a,0,Math.PI);
   x+=Math.cos(a)*width/N/steps;
   z+=Math.sin(a)*width/N/steps;
  }
  const u=(k+1)/N;
  let a=full
   ?Math.PI*e+arc*bend*(.48*u-.12+.20*(v-.5)*u)
   :Math.PI*e+arc*bend*(1.22*u-.34+.34*(v-.5)*u);
  out.push({x,z,a:clamp(a,0,Math.PI)});
 }
 return out;
}

function paperFace(root,source,x,y,w,h,plain=false){
 const d=node('paper-face',root);
 box(d,0,0,w,h);
 if(source){
  const wrap=node('turn-copy',d);
  box(wrap,-x,-y,W,H);
  wrap.append(cleanClone(source));
 }else if(plain){
  d.classList.add('paper-reverse');
 }
 const shade=node('turn-shade',d);
 return {d,shade};
}

function buildLeaf(root,A,B,ga,gb,N,full=false){
 const strips=[];
 const fw=(ga.right-ga.spine)/N;
 const fh=ga.bottom-ga.top;
 const bw=gb?(gb.spine-gb.left)/N:fw;
 const bh=gb?gb.bottom-gb.top:fh;
 for(let k=0;k<N;k++){
  const overlap=k<N-1?1.25:0;
  const front=paperFace(root,A,ga.spine+k*fw,ga.top,fw+overlap,fh);
  let back;
  if(gb){
   back=paperFace(root,B,gb.spine-(k+1)*bw,gb.top,bw+(k>0?1.25:0),bh);
  }else{
   back=paperFace(root,null,0,0,fw+1.25,fh,true);
  }
  strips.push({front,back,fw,fh,bw,bh,k});
 }
 return strips;
}

function shadeFace(face,a0,a1,e,reverse=false){
 const arc=Math.sin(Math.PI*clamp(e));
 const val=a=>.025*arc+.19*arc*Math.pow(Math.sin(a),1.4);
 const c0=val(a0).toFixed(3),c1=val(a1).toFixed(3);
 face.shade.style.background='linear-gradient('+(reverse?'270deg':'90deg')+',rgba(75,52,29,'+c0+'),rgba(75,52,29,'+c1+'))';
}

function drawLeaf(strips,top,bottom,e){
 strips.forEach((s,k)=>{
  const a=top[k],b=top[k+1],c=bottom[k],d=bottom[k+1];
  const cross=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  const front=cross>=0;
  showFace(s.front,front);showFace(s.back,!front);
  const z=String(20+Math.round(((a.z||0)+(b.z||0)+(c.z||0)+(d.z||0))/4));
  s.front.d.style.zIndex=z;s.back.d.style.zIndex=z;
  if(front){
   const fw=parseFloat(s.front.d.style.width);
   const f=(fw-s.fw)/s.fw;
   mapQuad(s.front.d,fw,s.fh,a,mixPt(b,a,-f),c,mixPt(d,c,-f));
   shadeFace(s.front,a.a||0,b.a||0,e,false);
  }else{
   const bw=parseFloat(s.back.d.style.width);
   const f=(bw-s.bw)/s.bw;
   mapQuad(s.back.d,bw,s.bh,b,mixPt(a,b,-f),d,mixPt(c,d,-f));
   shadeFace(s.back,a.a||0,b.a||0,e,true);
  }
 });
}

function createTransition(i){
 clearTransition();
 const A=units[i],B=units[i+1];
 const root=node('turn-scene paper-scene',canvas);
 root.setAttribute('aria-hidden','true');
 root.inert=true;
 const t={root,i,A,B};
 transition=t;transitionKey=String(i);
 if(i===0){
  t.kind='opening';prepareOpening(t);
 }else if(!mobile&&isBook(A)&&isBook(B)){
  t.kind='book';
  t.ga=paperGeo(A);t.gb=paperGeo(B);t.N=20;
  t.baseA=layer(A,'inset(0 '+(W-t.ga.spine)+'px 0 0)');
  t.baseB=layer(B,'inset(0 0 0 '+t.gb.spine+'px)');
  root.append(t.baseA,t.baseB);
  t.shadow=makeShadow(root);
  t.strips=buildLeaf(root,A,B,t.ga,t.gb,t.N);
 }else{
  t.kind='sheet';t.N=mobile?14:18;
  t.baseB=layer(B);root.append(t.baseB);
  t.ga={spine:0,left:0,right:W,top:0,bottom:H};
  t.shadow=makeShadow(root);
  t.strips=buildLeaf(root,A,null,t.ga,null,t.N,true);
 }
}

function renderPaper(t,p){
 const e=smooth(p),arc=Math.sin(Math.PI*e);
 const full=t.kind==='sheet';
 const g=full?t.ga:mixGeo(t.ga,t.gb,e);
 if(!full){
  alignHalf(t.baseA,t.ga,g,'left');
  alignHalf(t.baseB,t.gb,g,'right');
 }
 const width=full?W:lerp(g.right-g.spine,g.spine-g.left,e);
 let end=e;
 if(full){
  // Reach the left edge as a single sheet; no fading between screens.
  end=e;
 }
 const lines=[0,1].map(v=>{
  const line=curveLine(t.N,width,end,v,full?.85:1,full);
  return line.map((q,k)=>{
   const u=k/t.N;
   const lift=q.z/Math.max(1,width);
   const y=lerp(g.top,g.bottom,v);
   // Keep the flexible sheet inside the book while giving its edge a soft curve.
   const inset=full?0:(v===0?1:-1)*Math.min(18,width*.025)*lift;
   const wave=full?-(mobile?12:22)*lift*Math.sin(Math.PI*u*.8):0;
   return {x:g.spine+q.x,y:y+inset+wave,z:q.z,a:q.a};
  });
 });
 drawLeaf(t.strips,lines[0],lines[1],e);
 drawShadow(t.shadow,lines[0],lines[1],e,full?null:g);
 if(full){
  // Finish moving the sheet completely beyond the left edge.
  const exit=smooth((e-.72)/.28);
  t.strips.forEach(s=>{
   if(exit>0){
    for(const f of [s.front.d,s.back.d]){
      f.style.translate=(-W*.18*exit)+'px 0';
    }
   }else{
    s.front.d.style.translate='';s.back.d.style.translate='';
   }
  });
 }
}

function heroPoint(img,x,y){
 const cs=getComputedStyle(img);
 const w=parseFloat(cs.width),h=parseFloat(cs.height);
 const m=new DOMMatrix(cs.transform==='none'?undefined:cs.transform);
 const origin=cs.transformOrigin.split(' ').map(parseFloat);
 const p=m.transformPoint(new DOMPoint(x/1152*w-origin[0],y/864*h-origin[1],0,1));
 return pt(parseFloat(cs.left)+origin[0]+p.x,parseFloat(cs.top)+origin[1]+p.y);
}

function prepareOpening(t){
 const {root,A,B}=t;
 const img=$('.hero-cover',A);
 const cs=getComputedStyle(img);
 t.N=mobile?14:20;
 t.CW=560;t.CH=730;

 // Corners of the front cover in the original photograph.
 const photo=[pt(319,57),pt(870,34),pt(838,768),pt(263,711)];
 const initial=photo.map(p=>heroPoint(img,p.x,p.y));
 t.initial=initial;
 t.fromUnit=homography(unitQuad,initial);

 const g=mobile?{spine:0,left:-W,right:W,top:0,bottom:H}:paperGeo(B);
 t.gb=g;
 t.target=[pt(g.spine,g.top),pt(g.right,g.top),pt(g.right,g.bottom),pt(g.spine,g.bottom)];

 const bg=node('base-layer',root);
 bg.style.background='#F5F0E8';
 const grid=layer(A);
 [...grid.firstElementChild.children].forEach(c=>c.style.visibility='hidden');
 root.append(grid);t.grid=grid;

 t.baseB=layer(B);
 root.append(t.baseB);
 t.baseB.style.transformOrigin='0 0';

 t.shadow=makeShadow(root);

 // Map the photograph into a flat cover, preserving its original appearance at rest.
 const rect=[pt(0,0),pt(t.CW,0),pt(t.CW,t.CH),pt(0,t.CH)];
 const imageToCover=homography(photo.map(p=>pt(p.x/1152*parseFloat(cs.width),p.y/864*parseFloat(cs.height))),rect);

 t.strips=[];
 for(let k=0;k<t.N;k++){
  const u0=k/t.N,u1=(k+1)/t.N;
  // Include the spine, page block and ribbon of the original closed book.
  const ua=k===0?-.22:u0;
  const ub=k===t.N-1?1.18:u1;
  const va=-.06,vb=1.18;
  const fw=(ub-ua)*t.CW,fh=(vb-va)*t.CH;
  const front=node('paper-face opening-paper',root);
  box(front,0,0,fw+1.1,fh);
  const im=img.cloneNode(true);
  im.removeAttribute('id');
  im.className='opening-photo';
  im.removeAttribute('style');
  im.setAttribute('style',
   'position:absolute!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;'+
   'width:'+parseFloat(cs.width)+'px!important;height:'+parseFloat(cs.height)+'px!important;'+
   'max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;'+
   'filter:none!important;opacity:1!important;object-fit:fill!important;transform-origin:0 0!important;'+
   'mask-image:none!important;-webkit-mask-image:none!important;');
  const translated=[...imageToCover];
  translated[0]-=ua*t.CW*translated[6];
  translated[1]-=ua*t.CW*translated[7];
  translated[2]-=ua*t.CW*translated[8];
  translated[3]-=va*t.CH*translated[6];
  translated[4]-=va*t.CH*translated[7];
  translated[5]-=va*t.CH*translated[8];
  im.style.setProperty('transform',hCSS(translated),'important');
  front.append(im);
  const frontShade=node('turn-shade',front);

  let back;
  if(!mobile){
   const bw=(g.spine-g.left)/t.N;
   back=paperFace(root,B,g.spine-(k+1)*bw,g.top,bw+(k>0?1.25:0),g.bottom-g.top);
  }else{
   back=paperFace(root,null,0,0,t.CW/t.N+1.25,t.CH,true);
  }
  t.strips.push({front:{d:front,shade:frontShade},back,u0,u1,ua,ub,va,vb,fw,fh,
   bw:mobile?t.CW/t.N:(g.spine-g.left)/t.N,
   bh:mobile?t.CH:g.bottom-g.top});
 }

 const intro=layer(A);intro.classList.add('opening-intro');
 intro.style.background='transparent';
 intro.style.zIndex='2000';
 $('.hero-cover',intro).style.visibility='hidden';
 root.append(intro);t.intro=intro;
}

function renderOpening(t,p){
 const g=t.gb,N=t.N;
 const move=smooth(p/.58);
 const e=smooth((p-.08)/.92);
 const arc=Math.sin(Math.PI*e);

 const introOut=smooth(p/.22);
 t.intro.style.opacity=String(1-introOut);
 t.intro.style.transform='translate('+(-28*introOut)+'px,'+(-12*introOut)+'px)';
 t.intro.style.display=introOut>=1?'none':'block';
 t.grid.style.opacity=String(1-smooth(p/.65));

 const quad=t.initial.map((q,k)=>mixPt(q,t.target[k],move));
 const baseH=homography(unitQuad,quad);
 const at=(u,v)=>hp(baseH,pt(u,v));

 // The underlying page belongs to the same moving book and is covered until opened.
 const right=mobile
  ?[pt(0,0),pt(W,0),pt(0,H)]
  :[pt(g.spine,g.top),pt(g.right,g.top),pt(g.spine,g.bottom)];

 // Expand the revealed area to the complete destination only near the end,
 // when the cover has already carried the printed left page into place.
 const settle=smooth((p-.78)/.22);
 const bw=g.right-g.spine,bh=g.bottom-g.top;
 const origin=right[0];

 // Transform the destination so its right-hand page follows the moving book.
 const bhMap=homography(
  [pt(g.spine,g.top),pt(g.right,g.top),pt(g.right,g.bottom),pt(g.spine,g.bottom)],
  quad
 );
 t.baseB.style.transform=hCSS(bhMap);

 // Clip in destination coordinates. At first only the inside of the closed book
 // is available; later the surrounding cover edges and margins are revealed.
 const startClip=mobile
  ?{l:0,r:W,t:0,b:H}
  :{l:g.spine,r:g.right,t:g.top,b:g.bottom};
 const endClip=mobile
  ?{l:0,r:W,t:0,b:H}
  :{l:g.spine,r:W,t:0,b:H};
 const cl={
  l:lerp(startClip.l,endClip.l,settle),
  r:lerp(startClip.r,endClip.r,settle),
  t:lerp(startClip.t,endClip.t,settle),
  b:lerp(startClip.b,endClip.b,settle)
 };
 t.baseB.style.clipPath='inset('+cl.t+'px '+(W-cl.r)+'px '+(H-cl.b)+'px '+cl.l+'px)';
 t.baseB.style.display=e<=.0001?'none':'block';

 const width=mobile?W:lerp(g.right-g.spine,g.spine-g.left,e);
 const curves=[0,1].map(v=>curveLine(N,1,e,v,mobile?.8:.72,mobile));

 function surface(k,v){
  const q=curves[v][k];
  // Use the current book axes, so the cover stays attached while the book moves.
  const hinge=mixPt(quad[0],quad[3],v);
  const outer=mixPt(quad[1],quad[2],v);
  let dx=outer.x-hinge.x,dy=outer.y-hinge.y;
  if(!mobile){
   const ratio=width/bw;
   dx*=ratio;dy*=ratio;
  }
  const lift=q.z;
  const inset=(v===0?1:-1)*10*lift*arc;
  return {x:hinge.x+dx*q.x,y:hinge.y+dy*q.x+inset,z:q.z*width,a:q.a};
 }
 const top=Array.from({length:N+1},(_,k)=>surface(k,0));
 const bottom=Array.from({length:N+1},(_,k)=>surface(k,1));

 // Extrapolate the outer strips to retain the original book's spine and ribbon.
 function extended(line,k,u,u0,u1){
  const a=line[k],b=line[k+1];
  const f=(u-u0)/(u1-u0);
  return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),z:lerp(a.z,b.z,clamp(f)),a:lerp(a.a,b.a,clamp(f))};
 }

 t.strips.forEach((s,k)=>{
  const a=top[k],b=bottom[k]; 
  const tr=top[k+1],br=bottom[k+1];
  const cross=(tr.x-a.x)*(b.y-a.y)-(tr.y-a.y)*(b.x-a.x);
  const front=cross>=0;

  const exact=1-smooth(e/.16);
  function frontPoint(u,v){
   const topP=extended(top,k,u,s.u0,s.u1);
   const botP=extended(bottom,k,u,s.u0,s.u1);
   const q=mixPt(topP,botP,v);
   return exact>0?mixPt(q,at(u,v),exact):q;
  }

  const fa=frontPoint(s.ua,s.va),fb=frontPoint(s.ub,s.va);
  const fc=frontPoint(s.ua,s.vb),fd=frontPoint(s.ub,s.vb);
  const actualW=parseFloat(s.front.d.style.width);
  const extra=(actualW-s.fw)/s.fw;
  mapQuad(s.front.d,actualW,s.fh,fa,mixPt(fb,fa,-extra),fc,mixPt(fd,fc,-extra));

  // Gradually trim the photographic side edges as the cover turns over.
  const trim=smooth(e/.48);
  const leftTrim=(s.u0-s.ua)*t.CW*trim;
  const rightTrim=(s.ub-s.u1)*t.CW*trim;
  const topTrim=(0-s.va)*t.CH*trim;
  const bottomTrim=(s.vb-1)*t.CH*trim;
  s.front.d.style.clipPath='inset('+topTrim+'px '+rightTrim+'px '+bottomTrim+'px '+leftTrim+'px)';

  showFace(s.front,front);showFace(s.back,!front);
  const z=String(20+Math.round((a.z+tr.z+b.z+br.z)/4));
  s.front.d.style.zIndex=z;s.back.d.style.zIndex=z;
  if(front)shadeFace(s.front,a.a,tr.a,e,false);
  else{
   mapQuad(s.back.d,s.bw,s.bh,tr,a,br,b);
   shadeFace(s.back,a.a,tr.a,e,true);
  }
 });

 drawShadow(t.shadow,top,bottom,e,null);

 // Reveal the outer edges of the opened book without overlapping printed content.
 if(!mobile){
  if(!t.leftMargin){
   const m=layer(t.B);
   m.style.zIndex='1';
   t.root.insertBefore(m,t.baseB);
   t.leftMargin=m;
  }
  // Only the outer margin is shown here; the printed page remains on the cover.
  const leftEdge=g.left, rightEdge=g.spine;
  t.leftMargin.style.clipPath='polygon(0 0,'+g.spine+'px 0,'+g.spine+'px '+g.top+'px,'+
    leftEdge+'px '+g.top+'px,'+leftEdge+'px '+g.bottom+'px,'+g.spine+'px '+g.bottom+'px,'+
    g.spine+'px '+H+'px,0 '+H+'px)';
  t.leftMargin.style.opacity=String(settle);
  t.leftMargin.style.visibility=settle>0?'visible':'hidden';
 }
}


/* Continuous WebGL paper. Static screens remain ordinary HTML. */
const paperAssets=new Map();
const paperCaptures=new Map();
let paperEpoch=0;
let paperFontPromise=null;
let paperQueue=Promise.resolve();

function paperData(url){
 url=new URL(url,document.baseURI).href;
 if(url.startsWith('data:'))return Promise.resolve(url);
 if(!paperAssets.has(url)){
  paperAssets.set(url,fetch(url).then(r=>{
   if(!r.ok)throw new Error('Unable to load image');
   return r.blob();
  }).then(blob=>new Promise((resolve,reject)=>{
   const f=new FileReader();f.onload=()=>resolve(f.result);f.onerror=reject;f.readAsDataURL(blob);
  })));
 }
 return paperAssets.get(url);
}
function paperFonts(){
 if(paperFontPromise)return paperFontPromise;
 paperFontPromise=(async()=>{
  const out=[];
  for(const sheet of document.styleSheets){
   let rules=[];
   try{rules=[...sheet.cssRules];}catch(e){continue;}
   for(const rule of rules){
    if(rule.type===CSSRule.FONT_FACE_RULE){
     let text=rule.cssText;
     const matches=[...text.matchAll(/url\(["']?([^"')]+)["']?\)/g)];
     for(const m of matches){
      const data=await paperData(new URL(m[1],sheet.href||document.baseURI).href);
      text=text.replace(m[0],'url("'+data+'")');
     }
     out.push(text);
    }
   }
  }
  return out.join('\n');
 })();
 return paperFontPromise;
}

const captureProps=(
 'display position left top right bottom width height box-sizing margin-top margin-right margin-bottom margin-left '+
 'padding-top padding-right padding-bottom padding-left font-family font-size font-weight font-style line-height letter-spacing '+
 'color background-color background-image background-size background-position background-repeat background-clip '+
 'border-top border-right border-bottom border-left border-radius border-collapse border-spacing '+
 'flex-direction flex-wrap flex-grow flex-shrink flex-basis align-items align-self align-content justify-content justify-items justify-self '+
 'row-gap column-gap grid-template-columns grid-template-rows grid-column-start grid-column-end grid-row-start grid-row-end '+
 'object-fit object-position transform transform-origin filter opacity visibility overflow-x overflow-y white-space text-align '+
 'text-transform text-decoration-line text-wrap vertical-align z-index box-shadow mix-blend-mode clip-path '+
 'min-width min-height max-width max-height aspect-ratio isolation list-style-type fill stroke stroke-width '+
 'mask-image -webkit-mask-image word-break overflow-wrap'
).split(' ');

function copyCaptureStyle(cs,d){
 let text='';
 for(const p of captureProps){
  const v=cs.getPropertyValue(p);
  if(v)text+=p+':'+v+';';
 }
 d.setAttribute('style',text);
}

async function capturePaper(s){
 const epoch=paperEpoch,w=W,h=H;
 const old=s.style.getPropertyValue('visibility');
 const priority=s.style.getPropertyPriority('visibility');
 s.style.setProperty('visibility','visible','important');
 let clone;
 const images=[];
 try{
  clone=s.cloneNode(true);
  const src=[s,...s.querySelectorAll('*')];
  const dst=[clone,...clone.querySelectorAll('*')];
  for(let i=0;i<src.length;i++){
   const a=src[i],d=dst[i],cs=getComputedStyle(a);
   copyCaptureStyle(cs,d);
   if(a.tagName==='IMG')images.push({a,d,url:a.currentSrc||a.src});
   if(a.namespaceURI==='http://www.w3.org/1999/xhtml'){
    for(const pseudo of ['::before','::after']){
     const ps=getComputedStyle(a,pseudo);
     if(ps.content&&ps.content!=='none'&&ps.content!=='normal'&&ps.display!=='none'){
      const pe=document.createElement('span');
      copyCaptureStyle(ps,pe);
      if(/^["']/.test(ps.content))pe.textContent=ps.content.slice(1,-1);
      if(pseudo==='::before')d.prepend(pe);else d.append(pe);
     }
    }
   }
  }
 }finally{
  if(old)s.style.setProperty('visibility',old,priority);else s.style.removeProperty('visibility');
 }
 clone.style.left='0';clone.style.top='0';clone.style.margin='0';
 clone.style.transform='none';clone.style.opacity='1';clone.style.visibility='visible';
 clone.style.zIndex='0';
 await Promise.all(images.map(async im=>{
  im.d.setAttribute('src',await paperData(im.url));
  im.d.removeAttribute('srcset');
  im.d.removeAttribute('loading');
 }));
 const fonts=await paperFonts();
 const html=new XMLSerializer().serializeToString(clone);
 const ratio=Math.min(2,Math.max(1,(window.devicePixelRatio||1)*scale));
 const cw=Math.round(w*ratio),ch=Math.round(h*ratio);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+cw+'" height="'+ch+'" viewBox="0 0 '+w+' '+h+'">'+
  '<foreignObject x="0" y="0" width="'+w+'" height="'+h+'"><div xmlns="http://www.w3.org/1999/xhtml" style="width:'+w+'px;height:'+h+'px;position:relative">'+
  '<style>'+fonts+'</style>'+html+'</div></foreignObject></svg>';
 const im=new Image();
 im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 await im.decode();
 const c=document.createElement('canvas');c.width=cw;c.height=ch;
 const ctx=c.getContext('2d');
 ctx.drawImage(im,0,0,cw,ch);
 return {canvas:c,epoch};
}

function getPaperCapture(s){
 if(paperCaptures.has(s))return paperCaptures.get(s);
 const entry={ready:false,canvas:null,texture:null,error:null};
 paperCaptures.set(s,entry);
 const epoch=paperEpoch;
 entry.promise=paperQueue.catch(()=>{}).then(async()=>{
  if(epoch!==paperEpoch||paperCaptures.get(s)!==entry)return entry;
  try{
   const result=await capturePaper(s);
   if(epoch===paperEpoch&&paperCaptures.get(s)===entry){
    entry.canvas=result.canvas;entry.ready=true;
   }
  }catch(e){
   entry.error=e;console.warn('Paper transition:',e);
  }
  if(transition&&transition.kind==='gl')render(current);
  return entry;
 });
 paperQueue=entry.promise;
 return entry;
}

function invalidatePaper(s){
 const remove=key=>{
  const e=paperCaptures.get(key);
  if(e&&e.texture&&paperGL)paperGL.gl.deleteTexture(e.texture);
  paperCaptures.delete(key);
 };
 if(s)remove(s);else [...paperCaptures.keys()].forEach(remove);
}

function makePaperGL(){
 const c=document.createElement('canvas');
 c.className='paper-webgl';
 const gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:false});
 if(!gl)return null;
 const vs='attribute vec3 aPos;attribute vec2 aFront;attribute vec2 aBack;attribute vec2 aInfo;'+
 'uniform vec2 uSize;varying vec2 vFront;varying vec2 vBack;varying vec2 vInfo;'+
 'void main(){gl_Position=vec4(aPos.x/uSize.x*2.0-1.0,1.0-aPos.y/uSize.y*2.0,-aPos.z/5000.0,1.0);'+
 'vFront=aFront;vBack=aBack;vInfo=aInfo;}';
 const fs='precision mediump float;uniform sampler2D uFront;uniform sampler2D uBack;uniform int uMode;uniform vec4 uColor;'+
 'varying vec2 vFront;varying vec2 vBack;varying vec2 vInfo;'+
 'void main(){vec4 c;'+
 'if(uMode==2){c=uColor*vInfo.y;gl_FragColor=c;return;}'+
 'if(gl_FrontFacing){c=texture2D(uFront,vFront);}'+
 'else{if(uMode==3){discard;}if(uMode==1){c=vec4(0.953,0.929,0.886,1.0);}else{c=texture2D(uBack,vBack);}}'+
 'c.rgb*=1.0-vInfo.x;gl_FragColor=c*vInfo.y;}';
 function shader(type,src){
  const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
  return sh;
 }
 let program;
 try{
  program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
 }catch(e){console.warn(e);return null;}
 gl.useProgram(program);
 const buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 const names=['aPos','aFront','aBack','aInfo'],sizes=[3,2,2,2];
 let offset=0;
 names.forEach((n,i)=>{
  const loc=gl.getAttribLocation(program,n);
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc,sizes[i],gl.FLOAT,false,36,offset*4);
  offset+=sizes[i];
 });
 const loc=n=>gl.getUniformLocation(program,n);
 gl.uniform1i(loc('uFront'),0);gl.uniform1i(loc('uBack'),1);
 gl.enable(gl.BLEND);
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);

 function texture(entry){
  if(!entry.texture){
   const tex=gl.createTexture();
   gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,entry.canvas||entry.image);
   entry.texture=tex;
  }
  return entry.texture;
 }
 const api={c,gl,lost:false};
 c.addEventListener('webglcontextlost',e=>{
  e.preventDefault();api.lost=true;
 });
 api.begin=()=>{
  const ratio=Math.min(2,Math.max(1,(window.devicePixelRatio||1)*scale));
  const cw=Math.round(W*ratio),ch=Math.round(H*ratio);
  if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch;}
  gl.viewport(0,0,cw,ch);
  gl.clearColor(0,0,0,0);gl.clearDepth(1);
  gl.depthMask(true);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(program);
  gl.uniform2f(loc('uSize'),W,H);
 };
 api.draw=(vertices,front,back,mode=0,color=[0,0,0,0],depth=true)=>{
  gl.useProgram(program);
  if(depth){gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);}else gl.disable(gl.DEPTH_TEST);
  gl.uniform2f(loc('uSize'),W,H);
  gl.uniform1i(loc('uMode'),mode);
  gl.uniform4fv(loc('uColor'),color);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,front?texture(front):null);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,back?texture(back):(front?texture(front):null));
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  const count=vertices.length;
  if(!api._vert||api._vert.length<count){
   api._vert=new Float32Array(Math.max(count,4096));
   gl.bufferData(gl.ARRAY_BUFFER,api._vert.byteLength,gl.STREAM_DRAW);
  }
  api._vert.set(vertices);
  gl.bufferSubData(gl.ARRAY_BUFFER,0,api._vert.subarray(0,count));
  gl.drawArrays(gl.TRIANGLES,0,count/9);
 };
 // Screen-space clockwise winding becomes counter-clockwise after the Y flip.
 gl.frontFace(gl.CW);
 return api;
}
let paperGL=null;
try{paperGL=location.protocol==='file:'?null:makePaperGL();}catch(e){paperGL=null;}

function meshData(nu,nv,fn){
 const out=[];
 const rows=[];
 for(let j=0;j<=nv;j++){
  const row=[];
  for(let i=0;i<=nu;i++)row.push(fn(i/nu,j/nv));
  rows.push(row);
 }
 const push=q=>out.push(q.x,q.y,q.z||0,q.fu||0,q.fv||0,q.bu||0,q.bv||0,q.shade||0,q.alpha===undefined?1:q.alpha);
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
  const a=rows[j][i],b=rows[j][i+1],c=rows[j+1][i],d=rows[j+1][i+1];
  push(a);push(b);push(c);push(b);push(d);push(c);
 }
 return out;
}

/* A smooth bend with the free edge leading the part attached to the spine. */
function glCurve(e,v,full=false,bend=1){
 const N=64,arc=Math.sin(Math.PI*clamp(e));
 const pts=[{x:0,z:0,a:0}];
 let x=0,z=0;
 for(let k=0;k<N;k++){
  const u=(k+.5)/N;
  let a;
  if(full){
   // Distribute the visible movement of a whole screen over the entire scroll.
   const base=Math.acos(clamp(1-1.08*e,-1,1));
   a=base+arc*bend*(.30*(u-.45)+.16*(v-.5)*u);
   a=clamp(a,0,Math.PI*.72);
  }else{
   const lead=(u-.5)*.72+(v-.5)*.24*u;
   a=clamp(Math.PI*e+arc*bend*lead,0,Math.PI);
  }
  x+=Math.cos(a)/N;z+=Math.sin(a)/N;
  pts.push({x,z,a});
 }
 return u=>{
  const f=clamp(u)*N,k=Math.min(N-1,Math.floor(f)),r=f-k;
  const a=pts[k],b=pts[k+1];
  return {x:lerp(a.x,b.x,r),z:lerp(a.z,b.z,r),a:lerp(a.a,b.a,r)};
 };
}
function glCurves(e,full=false,bend=1){
 const cache=new Map();
 return (u,v)=>{
  const key=Math.round(v*1000);
  if(!cache.has(key))cache.set(key,glCurve(e,key/1000,full,bend));
  return cache.get(key)(u);
 };
}

const heroTextures=new Map();
function heroTexture(img){
 const url=img.currentSrc||img.src;
 if(!heroTextures.has(url)){
  const entry={ready:false,image:null,texture:null};
  heroTextures.set(url,entry);
  paperData(url).then(data=>{
   const im=new Image();im.src=data;
   return im.decode().then(()=>{im.onload=null;entry.image=im;entry.ready=true;if(transition&&transition.kind==='gl')render(current);});
  }).catch(e=>console.warn(e));
 }
 return heroTextures.get(url);
}

const cssCreateTransition=createTransition;
function createGLTransition(i){
 const A=units[i],B=units[i+1];
 const root=node('turn-scene paper-scene',canvas);
 root.setAttribute('aria-hidden','true');root.inert=true;
 const t={root,i,A,B,kind:'gl'};
 t.type=i===0&&!mobile?'opening':(!mobile&&isBook(A)&&isBook(B)?'book':'sheet');
 transition=t;transitionKey=String(i);
 t.capA=getPaperCapture(A);t.capB=getPaperCapture(B);

 if(t.type==='opening'){
  const img=$('.hero-cover',A);
  t.hero=heroTexture(img);
  const photo=[pt(319,57),pt(870,34),pt(838,768),pt(263,711)];
  t.photo=photo;
  t.coverToPhoto=homography(unitQuad,photo);
  t.photoToCover=homography(photo,unitQuad);
  t.initial=photo.map(p=>heroPoint(img,p.x,p.y));
  const g=mobile?{spine:0,left:-W,right:W,top:0,bottom:H}:paperGeo(B);
  t.gb=g;
  t.target=[pt(g.spine,g.top),pt(g.right,g.top),pt(g.right,g.bottom),pt(g.spine,g.bottom)];

  const grid=layer(A);
  [...grid.firstElementChild.children].forEach(c=>c.remove());
  root.append(grid);t.grid=grid;

  // The destination margins contain only the outer binding and background.
  t.margins=layer(B);
  t.margins.style.opacity='0';
  if(!mobile){
   // Use two separate layers so neither margin includes printed content.
   root.append(t.margins);
   t.margins.style.clipPath='polygon(0 0,'+W+'px 0,'+W+'px '+H+'px,0 '+H+'px,0 0,'+
    g.left+'px '+g.top+'px,'+g.left+'px '+g.bottom+'px,'+g.right+'px '+g.bottom+'px,'+
    g.right+'px '+g.top+'px,'+g.left+'px '+g.top+'px,0 0)';
   t.margins.style.clipPath='path("'+ 
    'M 0 0 H '+W+' V '+H+' H 0 Z '+
    'M '+g.left+' '+g.top+' V '+g.bottom+' H '+g.right+' V '+g.top+' Z")';
  }else{
   t.margins.remove();t.margins=null;
  }
  t.shadow=makeShadow(root);
  root.append(paperGL.c);
  const intro=layer(A);
  intro.classList.add('opening-intro');
  intro.style.background='transparent';intro.style.zIndex='2000';
  $('.hero-cover',intro).remove();
  root.append(intro);t.intro=intro;
 }else if(t.type==='book'){
  t.ga=paperGeo(A);t.gb=paperGeo(B);
  t.baseA=layer(A,'inset(0 '+(W-t.ga.spine)+'px 0 0)');
  t.baseB=layer(B,'inset(0 0 0 '+t.gb.spine+'px)');
  root.append(t.baseA,t.baseB);
  t.shadow=makeShadow(root);
  root.append(paperGL.c);
 }else{
  t.ga={spine:0,left:0,right:W,top:0,bottom:H};
  t.baseB=layer(B);root.append(t.baseB);
  t.shadow=makeShadow(root);
  root.append(paperGL.c);
 }
 t.waiting=layer(A);
 t.waiting.style.zIndex='3000';
 root.append(t.waiting);
}

function glShadow(t,fn,e,bounds){
 t.shadow.svg.style.display='none';
 const arc=Math.sin(Math.PI*clamp(e));
 const initial=t.type==='opening'?(1-smooth(e/.5)):0;
 const strength=.10*initial+.20*arc;
 paperGL.c.style.filter='drop-shadow('+(4*arc+10*initial).toFixed(2)+'px '+
   (8*arc+16*initial).toFixed(2)+'px '+(10+8*arc).toFixed(2)+'px rgba(65,45,25,'+strength.toFixed(3)+'))';
}

function glEdgeShadow(fn,e,bounds){
 const arc=Math.sin(Math.PI*clamp(e));
 if(arc<.001)return;
 const spread=(mobile?18:42)*(.45+.55*arc);
 const vertices=meshData(12,16,(u,v)=>{
  const edge=fn(1,v);
  const d=(u*2-1);
  // Soft shadow centered slightly beside the free edge.
  let x=edge.x+d*spread+(mobile?4:10)*arc;
  let y=edge.y+5*arc;
  if(bounds){
   x=clamp(x,bounds.left,bounds.right);
   y=clamp(y,bounds.top,bounds.bottom);
  }
  const alpha=.20*arc*Math.exp(-3.5*d*d);
  return {x,y,z:1,alpha};
 });
 paperGL.draw(vertices,null,null,2,[.25,.17,.10,.25].map((v,i)=>i<3?v:1),false);
}

function renderGL(t,p){
 const ready=t.capA.ready&&t.capB.ready&&(t.type!=='opening'||t.hero.ready);
 t.waiting.style.display=ready?'none':'block';
 if(!ready){
  paperGL.c.style.visibility='hidden';
  if(t.capA.error||t.capB.error){
   const i=t.i;
   createTransition(i);
   if(transition.kind==='opening')renderOpening(transition,p);
   else renderPaper(transition,p);
  }
  return;
 }
 paperGL.c.style.visibility='visible';
 paperGL.begin();

 if(t.type==='opening'){renderGLOpening(t,p);return;}

 const e=smooth(p),arc=Math.sin(Math.PI*e);
 const full=t.type==='sheet';
 const g=full?t.ga:mixGeo(t.ga,t.gb,e);
 if(!full){
  alignHalf(t.baseA,t.ga,g,'left');
  alignHalf(t.baseB,t.gb,g,'right');
 }
 if(full){
  const distance=H*e;
  t.baseB.style.transform='translateY('+(H-distance)+'px)';
  t.shadow.svg.style.display='none';
  paperGL.c.style.filter='drop-shadow(0 12px 18px rgba(65,45,25,'+(.16*arc).toFixed(3)+'))';
  const sheet=(u,v)=>{
   // A very subtle flexible curve, with both screens remaining joined.
   const bend=Math.sin(Math.PI*u)*Math.sin(Math.PI*v)*arc;
   return {x:u*W,y:v*H-distance,z:2+bend*8,
    fu:u,fv:v,bu:u,bv:v,shade:.035*arc*Math.sin(Math.PI*v),alpha:1};
  };
  paperGL.draw(meshData(16,16,sheet),t.capA,t.capB,1);
  return;
 }
 const curve=glCurves(e,full,full?1:.9);
 const width=full?W:lerp(g.right-g.spine,g.spine-g.left,e);
 const exit=full?smooth((p-.88)/.12):0;

 const fn=(u,v)=>{
  const q=curve(u,v);
  const lift=q.z;
  let y=lerp(g.top,g.bottom,v);
  const mid=(g.top+g.bottom)/2;
  if(!full){
   const contour=Math.exp(-u*13)*18*(1-v);
   y+=contour;
  }
  if(full){
   y=mid+(y-mid)*(1-.018*lift);
   y-=(mobile?10:18)*lift;
  }else{
   const inset=arc*(g.bottom-g.top)/750;
   y+=(1-v)*(10+12*Math.exp(-u*3))*inset;
   y-=v*6*inset;
  }
  return {
   x:g.spine+(q.x-.42*q.z*arc)*width-exit*W*.12,
   y,z:2+q.z*width,
   fu:full?u:(t.ga.spine+u*(t.ga.right-t.ga.spine))/W,
   fv:full?v:(t.ga.top+v*(t.ga.bottom-t.ga.top))/H,
   bu:full?0:(t.gb.spine-u*(t.gb.spine-t.gb.left))/W,
   bv:full?v:(t.gb.top+v*(t.gb.bottom-t.gb.top))/H,
   shade:arc*(.025+.16*Math.pow(Math.sin(q.a),1.5)),
   alpha:1
  };
 };
 glShadow(t,fn,e,full?null:g);
 glEdgeShadow(fn,e,g);
 paperGL.draw(meshData(64,12,fn),t.capA,t.capB,full?1:0);
}

function renderGLOpening(t,p){
 const g=t.gb;
 const move=mobile?smooth((p-.10)/.36):smooth((p-.10)/.55);
 const e=mobile?smooth((p-.30)/.66):smooth((p-.04)/.96);
 const arc=Math.sin(Math.PI*e);
 const introOut=smooth(p/.14);
 t.intro.style.opacity=String(1-introOut);
 t.intro.style.transform='translate('+(-24*introOut)+'px,'+(-10*introOut)+'px)';
 t.intro.style.display=introOut>=1?'none':'block';
 t.grid.style.opacity=String(1-smooth(p/.7));

 const quad=t.initial.map((q,k)=>mixPt(q,t.target[k],move));
 const baseH=homography(unitQuad,quad);
 const coverE=mobile?smooth((p-.30)/.66):e;
 const curve=glCurves(coverE,false,mobile?.65:.58);
 const width=mobile?W:lerp(g.right-g.spine,g.spine-g.left,e);

 function surface(u,v){
  const cu=clamp(u),cv=clamp(v);
  const q=curve(cu,cv);
  const hinge=mixPt(quad[0],quad[3],v);
  const outer=mixPt(quad[1],quad[2],v);
  let dx=outer.x-hinge.x,dy=outer.y-hinge.y;
  const ratio=mobile?1:width/(g.right-g.spine);

  // Extend beyond the cover only for the original spine, page edges and ribbon.
  let along=q.x;
  if(u<0)along=u*Math.cos(q.a);
  if(u>1)along=q.x+(u-1)*Math.cos(q.a);

  let x=hinge.x+dx*along*ratio;
  let y=hinge.y+dy*along*ratio;
  const mid=(g.top+g.bottom)/2;
  y+=(mid-y)*.025*q.z;

  // Match the photographed perspective exactly before the cover starts turning.
  const bilinear=mixPt(mixPt(quad[0],quad[1],u),mixPt(quad[3],quad[2],u),v);
  const projected=hp(baseH,pt(u,v));
  const correction=mobile?1-move:1-smooth(e/.5);
  x+=(projected.x-bilinear.x)*correction;
  y+=(projected.y-bilinear.y)*correction;
  if(!mobile&&u>=0&&u<=1&&v>=0&&v<=1){
   const top=quad[0].y+(quad[1].y-quad[0].y)*along;
   const bottom=quad[3].y+(quad[2].y-quad[3].y)*along;
   const bound=smooth((e-.15)/.25);
   const safeTop=top+arc*12;
   if(y<safeTop)y=lerp(y,safeTop,bound);
   const safeBottom=bottom-arc*4;
   if(y>safeBottom)y=lerp(y,safeBottom,bound);
  }
  return {x,y,z:3+q.z*width,a:q.a};
 }

 const settle=smooth((p-.80)/.20);
 if(t.margins){
  t.margins.style.opacity=String(settle);
 }

 // Reveal the right-hand page inside the same moving book.
 if(e>0){
  const under=(u,v)=>{
   const q=hp(baseH,pt(u,v));
   const x=lerp(g.spine,g.right,u),y=lerp(g.top,g.bottom,v);
   return {x:q.x,y:q.y,z:0,fu:x/W,fv:y/H,alpha:1};
  };
  paperGL.draw(meshData(8,8,under),t.capB,t.capB,0,undefined,false);
 }

 glShadow(t,surface,e,null);

 // Include the complete original photograph, including its ribbon.
 const corners=[pt(0,0),pt(1152,0),pt(1152,864),pt(0,864)].map(q=>hp(t.photoToCover,q));
 const minU=Math.min(...corners.map(q=>q.x)),maxU=Math.max(...corners.map(q=>q.x));
 const minV=Math.min(...corners.map(q=>q.y)),maxV=Math.max(...corners.map(q=>q.y));

 // Use a mesh whose central area exactly matches the cover boundaries.
 const us=new Set([minU,maxU,0,1]),vs=new Set([minV,maxV,0,1]);
 for(let k=1;k<64;k++)us.add(k/64);
 for(let k=1;k<12;k++)vs.add(k/12);
 const U=[...us].filter(u=>u>=minU&&u<=maxU).sort((a,b)=>a-b);
 const V=[...vs].filter(v=>v>=minV&&v<=maxV).sort((a,b)=>a-b);

 const trim=mobile?smooth((p-.10)/.30):smooth(e/.45);
 function coverPoint(u,v){
  const q=surface(u,v);
  const photo=hp(t.coverToPhoto,pt(u,v));
  const outside=u<0||u>1||v<0||v>1;
  return {
   x:q.x,y:q.y,z:q.z,
   fu:photo.x/1152,fv:photo.y/864,
   bu:mobile?0:(g.spine-clamp(u)*(g.spine-g.left))/W,
   bv:mobile?v:(g.top+clamp(v)*(g.bottom-g.top))/H,
   shade:arc*(.015+.13*Math.sin(q.a)),
   alpha:outside?1-trim:1
  };
 }
 const out=paperGL._meshOut||(paperGL._meshOut=[]);
 const outer=paperGL._meshOuter||(paperGL._meshOuter=[]);
 out.length=0;outer.length=0;
 let target=out;
 const push=q=>target.push(q.x,q.y,q.z,q.fu,q.fv,q.bu,q.bv,q.shade,q.alpha);
 const grid=V.map(v=>U.map(u=>coverPoint(u,v)));
 for(let j=0;j<V.length-1;j++)for(let i=0;i<U.length-1;i++){
  const inside=U[i]>=0&&U[i+1]<=1&&V[j]>=0&&V[j+1]<=1;
  target=inside?out:outer;
  const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i],d=grid[j+1][i+1];
  push(a);push(b);push(c);push(b);push(d);push(c);
 }
 paperGL.draw(out,t.hero,t.capB,mobile?1:0);
 if(trim<1)paperGL.draw(outer,t.hero,t.capB,3);
}

function preloadPaper(){
 if(!paperGL||paperGL.lost)return;
 const i=Math.round(current);
 [i-1,i,i+1].forEach(k=>{if(units[k])getPaperCapture(units[k]);});
 if(units[0])heroTexture($('.hero-cover',units[0]));
}

function render(p){
 p=clamp(p,0,units.length-1);
 let i=Math.floor(p),f=p-i;
 if(f<.0005)f=0;
 if(f>.9995){i++;f=0;}
 if(reducedMQ.matches&&f>0){i=Math.round(p);f=0;}
 const resting=f===0;
 units.forEach((u,k)=>{
   const active=resting&&k===i;
   u.classList.toggle('is-visible',active);
   u.classList.toggle('is-active',active);
   u.inert=!active;
   if(active)u.removeAttribute('aria-hidden');else u.setAttribute('aria-hidden','true');
 });
 if(paperGL&&!paperGL.lost)preloadPaper();
 if(resting)clearTransition();
 else{
   if(transitionKey!==String(i)){
    if(paperGL&&!paperGL.lost){clearTransition();createGLTransition(i);}
    else createTransition(i);
   }
   const t=transition;
   if(t.kind==='gl')renderGL(t,f);
   else if(t.kind==='opening')renderOpening(t,f);
   else renderPaper(t,f);
 }
 const hp=1-smooth(p/.28);
 hdr.style.opacity=String(hp);
 hdr.style.visibility=hp<=.001?'hidden':'visible';
 hdr.inert=hp<=.001;
 document.body.classList.toggle('at-cover',hp>.001);
 if(hp<=.001&&hdr.classList.contains('open'))setMenu(false);
 const prog=$('#hdrProg');if(prog)prog.style.width=(100*p/(units.length-1))+'%';
}

function tick(now){
 const dt=lastTime?Math.min(64,now-lastTime):16;
 lastTime=now;
 const diff=target-current;
 if(reducedMQ.matches||Math.abs(diff)<.0007){
   current=target;render(current);raf=0;lastTime=0;return;
 }
 current+=diff*(1-Math.exp(-dt/85));
 if(Math.abs(target-current)>1.5)current=target-Math.sign(target-current)*1.0;
 render(current);
 raf=requestAnimationFrame(tick);
}
function requestRender(){if(!raf)raf=requestAnimationFrame(tick);}
window.addEventListener('scroll',()=>{target=readScroll();requestRender();},{passive:true});

function indexFor(id){return units.findIndex(u=>u.id===id||u.dataset.source===id);}
function go(id,instant=false){
 const idx=indexFor(id);
 if(idx<0)return false;
 window.scrollTo({top:idx*vh,behavior:instant||reducedMQ.matches?'instant':'smooth'});
 if(instant){current=target=idx;render(idx);}
 return true;
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a)return;
 const id=a.getAttribute('href').slice(1);
 if(indexFor(id)>=0){
   e.preventDefault();setMenu(false);
   history.replaceState(null,'','#'+id);
   go(id);
 }
});

document.addEventListener('click',e=>{
 const row=e.target.closest('.faq-row');
 if(!row||row.closest('.clone'))return;
 const was=row.classList.contains('is-open');
 const acc=row.closest('.faq-acc');
 $$('.faq-row',acc).forEach(r=>{
   const open=r===row&&!was;
   r.classList.toggle('is-open',open);
   $('.faq-head',r).setAttribute('aria-expanded',String(open));
   $('.faq-btn',r).textContent=open?'−':'+';
   $('.faq-ans',r).hidden=!open;
 });
});

document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
 let next=null;
 if(['ArrowDown','PageDown','ArrowRight'].includes(e.key))next=Math.floor(target+.01)+1;
 if(['ArrowUp','PageUp','ArrowLeft'].includes(e.key))next=Math.ceil(target-.01)-1;
 if(e.key==='Home')next=0;
 if(e.key==='End')next=units.length-1;
 if(e.key===' '&&!e.target.closest('button,a'))next=Math.floor(target+.01)+(e.shiftKey?-1:1);
 if(next===null)return;
 e.preventDefault();
 next=clamp(next,0,units.length-1);
 window.scrollTo({top:next*vh,behavior:reducedMQ.matches?'instant':'smooth'});
});

function syncFAQ(){
 if(!mobile)return;
 const src=originals.find(s=>(s.id||s.dataset.originalId)==='screen-6');
 units.forEach(u=>{
   if(!u.classList.contains('s6-faq')||!u.classList.contains('m-right'))return;
   $$('.faq-row',u).forEach((r,i)=>{
     const dest=$$('.faq-row',src)[i];
     if(dest){dest.className=r.className;dest.innerHTML=r.innerHTML;}
   });
 });
}

let resizeTimer;
window.addEventListener('resize',()=>{
 clearTimeout(resizeTimer);
 resizeTimer=setTimeout(()=>{
   if(mobileMQ.matches!==mobile){
     syncFAQ();
     const prev=units[Math.round(current)];
     const source=prev?(prev.dataset.source||prev.id):'screen-1';
     setupMode();
     current=target=Math.max(0,indexFor(source));
   }
   resize();
 },100);
});
reducedMQ.addEventListener('change',()=>render(current));

if('scrollRestoration' in history)history.scrollRestoration='manual';
setupMode();
resize();
if(location.hash){
 const idx=indexFor(location.hash.slice(1));
 if(idx>=0){current=target=idx;window.scrollTo({top:idx*vh,behavior:'instant'});render(idx);}
}else window.scrollTo({top:0,behavior:'instant'});

document.addEventListener('click',e=>{
 const row=e.target.closest('.faq-row');
 if(!row||row.closest('.clone'))return;
 units.filter(u=>u.classList.contains('s6-faq')).forEach(u=>{invalidatePaper(u);if(paperGL&&!paperGL.lost)getPaperCapture(u);});
 clearTransition();render(current);
});
window.addEventListener('load',()=>setTimeout(preloadPaper,100));
if(document.readyState==='complete')setTimeout(preloadPaper,100);
document.fonts.ready.then(()=>{
 paperEpoch++;invalidatePaper();clearTransition();render(current);preloadPaper();
});

window.kliqBook={
 ready:()=>Promise.all(units.map(s=>getPaperCapture(s).promise)),
 go:(id)=>go(id,true),
 seek:(p)=>{current=target=clamp(p,0,units.length-1);window.scrollTo({top:positionFor(current),behavior:'instant'});render(current);},
 get state(){return {current,target,mobile,units:units.map(u=>u.id||u.dataset.source+'-right'),W,H,scale};}
};
})();
