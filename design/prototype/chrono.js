// Chronology: every record on one time axis. Zooming is the drill-down: far out, records stack as dots per column;
// once names fit without overlapping, they appear. A list appears only when the visible span holds few enough records.
const TL={a:0,b:0,ta:0,tb:0,min:0,max:0,S:[],page:1,sel:null,raf:0,last:0,W:0,H:0,mode:"",ma:1,hits:[],ptr:new Map(),pinch:null,drag:null,lt:0};
const LISTMAX=200,LABELMAX=300;
function tlYearFmt(y){return fmtYear({year:Math.round(y),approx:false})}
function tlInit(){
 TL.S=[...E].sort((p,q)=>p.year-q.year||p.id-q.id);
 // all records, as counts per year, when production sends DBSTATS.byYearCat; the dots and the overview then show every record
 const bc=typeof DBSTATS!=="undefined"&&DBSTATS&&DBSTATS.byYearCat;TL.ALL=null;
 if(bc){const m=new Map();for(const k in bc)for(const y in bc[k]){if(y==="?")continue;m.set(+y,(m.get(+y)||0)+(bc[k][y]|0))}
  const ys=[...m.keys()].sort((p,q)=>p-q);if(ys.length){TL.ALL={ys,cs:ys.map(y=>m.get(y)),pre:[0]};ys.forEach((y,i)=>TL.ALL.pre.push(TL.ALL.pre[i]+TL.ALL.cs[i]))}}
 const lo=TL.ALL?Math.min(TL.ALL.ys[0],TL.S[0].year):TL.S[0].year,hi=TL.ALL?Math.max(TL.ALL.ys[TL.ALL.ys.length-1],TL.S[TL.S.length-1].year):TL.S[TL.S.length-1].year,pad=Math.max(5,(hi-lo)*.02);
 TL.lo=lo;TL.hi=hi;TL.min=lo-pad;TL.max=hi+pad;TL.a=TL.ta=TL.min;TL.b=TL.tb=TL.max;
 const cv=$("chr-cv"),ov=$("chr-ovc");
 const X=(ev,el)=>ev.clientX-el.getBoundingClientRect().left;
 cv.addEventListener("pointerdown",ev=>{if(ev.button)return;cv.setPointerCapture(ev.pointerId);TL.ptr.set(ev.pointerId,X(ev,cv));
  if(TL.ptr.size===2){const [p,q]=[...TL.ptr.values()];TL.pinch={d:Math.abs(p-q)||1,a:TL.a,b:TL.b,c:(p+q)/2};TL.drag=null}else TL.drag={x:X(ev,cv),a:TL.a,b:TL.b,moved:0}});
 cv.addEventListener("pointermove",ev=>{const x=X(ev,cv);if(TL.ptr.has(ev.pointerId))TL.ptr.set(ev.pointerId,x);
  if(TL.pinch&&TL.ptr.size===2){const [p,q]=[...TL.ptr.values()],k=TL.pinch.d/(Math.abs(p-q)||1),pa=TL.pinch,yc=pa.a+(pa.b-pa.a)*pa.c/TL.W;tlSet(yc-(yc-pa.a)*k,yc+(pa.b-yc)*k,true);return}
  if(TL.drag){const dx=x-TL.drag.x;TL.drag.moved=Math.max(TL.drag.moved,Math.abs(dx));if(TL.drag.moved>3){const dy=-dx*(TL.drag.b-TL.drag.a)/TL.W;tlSet(TL.drag.a+dy,TL.drag.b+dy,true);cv.style.cursor="grabbing";$("chr-tip").hidden=true;return}}
  tlHover(ev)});
 const up=ev=>{TL.ptr.delete(ev.pointerId);if(TL.ptr.size<2)TL.pinch=null;const d=TL.drag;TL.drag=null;cv.style.cursor="";if(d&&d.moved<=3&&ev.type==="pointerup")tlClick(ev)};
 cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
 cv.addEventListener("pointerleave",()=>{$("chr-tip").hidden=true;TL.hov=null;tlKick()});
 // plain vertical scrolling keeps scrolling the page; pinch (ctrl+wheel) zooms, sideways scrolling pans
 cv.addEventListener("wheel",ev=>{const x=X(ev,cv),s=TL.tb-TL.ta;
  if(ev.ctrlKey||ev.metaKey){ev.preventDefault();const k=Math.exp(ev.deltaY*.01),yc=TL.ta+s*x/TL.W;tlSet(yc-(yc-TL.ta)*k,yc+(TL.tb-yc)*k)}
  else if(Math.abs(ev.deltaX)>Math.abs(ev.deltaY)){ev.preventDefault();const d=ev.deltaX*s/TL.W;tlSet(TL.ta+d,TL.tb+d,true)}},{passive:false});
 cv.addEventListener("dblclick",ev=>tlZoomAt(X(ev,cv)/TL.W,.5));
 $("chr-in").addEventListener("click",()=>tlZoomAt(.5,.5));$("chr-out").addEventListener("click",()=>tlZoomAt(.5,2));
 $("chr-periods").addEventListener("click",ev=>{const b=ev.target.closest("[data-p]");if(!b)return;if(b.dataset.p==="all")return tlSet(TL.min,TL.max);const p=BINS.find(x=>x[0]===b.dataset.p);const a=Math.max(TL.min,p[1]),z=Math.min(TL.max,p[2]+1),pad=(z-a)*.02;tlSet(a-pad,z+pad)});
 // overview: drag the window or press anywhere to move there
 ov.addEventListener("pointerdown",ev=>{ov.setPointerCapture(ev.pointerId);const x=X(ev,ov),fy=y=>(y-TL.min)/(TL.max-TL.min)*TL.W,wa=fy(TL.ta),wb=fy(TL.tb),s=TL.tb-TL.ta;
  if(x<wa||x>wb){const yc=TL.min+(TL.max-TL.min)*x/TL.W;tlSet(yc-s/2,yc+s/2)}TL.ovd={x,a:TL.ta,b:TL.tb}});
 ov.addEventListener("pointermove",ev=>{if(!TL.ovd)return;const dy=(X(ev,ov)-TL.ovd.x)*(TL.max-TL.min)/TL.W;tlSet(TL.ovd.a+dy,TL.ovd.b+dy,true)});
 ov.addEventListener("pointerup",()=>TL.ovd=null);ov.addEventListener("pointercancel",()=>TL.ovd=null);
 $("chr-list").addEventListener("click",ev=>{const b=ev.target.closest("[data-tp]");if(!b||b.disabled)return;TL.page=+b.dataset.tp;TL.sel=null;tlList(true)});
 new ResizeObserver(()=>{tlSize();tlKick()}).observe($("chr"));
 tlSize();
}
function tlSize(){const cv=$("chr-cv"),ov=$("chr-ovc"),dpr=Math.min(innerWidth<640?1.5:2,devicePixelRatio||1);TL.W=$("chr").clientWidth;TL.H=Math.round(Math.max(260,Math.min(400,TL.W*.32)));
 cv.width=TL.W*dpr;cv.height=TL.H*dpr;cv.style.height=TL.H+"px";cv.getContext("2d").setTransform(dpr,0,0,dpr,0,0);
 ov.width=TL.W*dpr;ov.height=44*dpr;ov.style.height="44px";ov.getContext("2d").setTransform(dpr,0,0,dpr,0,0)}
function tlSet(a,b,now){let s=Math.max(3,Math.min(TL.max-TL.min,b-a));if(a<TL.min){a=TL.min}if(a+s>TL.max){a=TL.max-s}b=a+s;TL.ta=a;TL.tb=b;if(now||RM){TL.a=a;TL.b=b}tlKick()}
function tlZoomAt(f,k){const s=TL.tb-TL.ta,yc=TL.ta+s*f;tlSet(yc-(yc-TL.ta)*k,yc+(TL.tb-yc)*k)}
function tlKick(){if(!TL.raf)TL.raf=requestAnimationFrame(tlFrame)}
function tlFrame(now){TL.raf=0;const dt=Math.min(.05,(now-(TL.last||now))/1000)||.016;TL.last=now;
 const k=1-Math.exp(-dt*9);TL.a+=(TL.ta-TL.a)*k;TL.b+=(TL.tb-TL.b)*k;const moving=Math.abs(TL.ta-TL.a)+Math.abs(TL.tb-TL.b)>(TL.b-TL.a)*1e-4;if(!moving){TL.a=TL.ta;TL.b=TL.tb}
 if(TL.ma<1)TL.ma=Math.min(1,TL.ma+dt*4);
 tlDraw();tlDrawOv();
 if(!moving)tlList(false);
 if(moving||TL.ma<1||TL.intro<1)TL.raf=requestAnimationFrame(tlFrame);else TL.last=0}
function tlVis(a,b){const S=TL.S;let lo=0,hi=S.length;while(lo<hi){const m=(lo+hi)>>1;if(S[m].year<a)lo=m+1;else hi=m}let i=lo;lo=i;hi=S.length;while(lo<hi){const m=(lo+hi)>>1;if(S[m].year<=b)lo=m+1;else hi=m}return [i,lo]}
function tlAllIdx(a,b){const ys=TL.ALL.ys;let lo=0,hi=ys.length;while(lo<hi){const m=(lo+hi)>>1;if(ys[m]<a)lo=m+1;else hi=m}let i=lo;lo=i;hi=ys.length;while(lo<hi){const m=(lo+hi)>>1;if(ys[m]<=b)lo=m+1;else hi=m}return [i,lo]}
function tlAllCount(a,b){if(!TL.ALL)return null;const [i,j]=tlAllIdx(a,b);return TL.ALL.pre[j]-TL.ALL.pre[i]}
function tlStep(span,px){const want=span/Math.max(1,px/96);for(const s of [1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000])if(s>=want)return s;return 10000}
function tlDraw(){
 // Density first: time runs along a baseline at the bottom and records pile up from it, so crowded eras read as mass.
 const cv=$("chr-cv"),ctx=cv.getContext("2d"),W=TL.W,H=TL.H,a=TL.a,b=TL.b,sx=y=>(y+.5-a)/(b-a)*W;
 const css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim();const INK=css("--ink"),MUTE=css("--ink-3"),RULE=css("--rule"),FONT=css("--font-sans"),MONO=css("--font-mono"),PAPER=css("--paper");
 ctx.clearRect(0,0,W,H);const AX=H-24,TOP=6;
 const step=tlStep(b-a,W);ctx.font=`500 11px ${MONO}`;ctx.textBaseline="alphabetic";ctx.textAlign="center";
 for(let y=Math.ceil(a/step)*step;y<=b;y+=step){const x=sx(y)-.5*W/(b-a);if(x<0||x>W)continue;ctx.fillStyle=RULE;ctx.fillRect(Math.round(x),TOP,1,AX-TOP);ctx.fillStyle=MUTE;const t=tlYearFmt(y),tw=ctx.measureText(t).width;ctx.fillText(t,Math.max(tw/2,Math.min(W-tw/2,x)),H-6)}
 ctx.fillStyle=INK;ctx.fillRect(0,AX,W,1);
 const [i0,i1]=tlVis(Math.floor(a),Math.ceil(b)),vis=TL.S.slice(i0,i1);TL.hits=[];TL.per=1;
 // names appear only when every visible record gets its own lane
 let lanes=null;const laneH=17,nl=Math.floor((AX-TOP-4)/laneH),FS=11;
 const allVis=tlAllCount(Math.floor(a),Math.ceil(b));if(vis.length&&vis.length<=LABELMAX&&(allVis==null||allVis<=LABELMAX)){ctx.font=`700 ${FS}px ${FONT}`;const ends=new Array(nl).fill(-1e9),pos=[];lanes=[];
  for(const e of vis){const x=sx(e.year),nm=nameOf(e),w=Math.min(200,ctx.measureText(nm).width)+14;let li=ends.findIndex(v=>v<x);if(li<0){lanes=null;break}ends[li]=x+w;pos.push([e,x,li,nm,w])}if(lanes)lanes=pos}
 const mode=lanes?"label":"dot";if(mode!==TL.mode){if(TL.mode)TL.ma=0;TL.mode=mode}
 ctx.globalAlpha=TL.ma*Math.min(1,TL.intro);
 if(lanes){ctx.textBaseline="middle";const ly=li=>AX-8-li*laneH;
  for(const [e,x,li] of lanes){const on=TL.hov===e||TL.sel===e.id;ctx.fillStyle=on?INK:RULE;ctx.fillRect(Math.round(x),ly(li),1,AX-ly(li))}
  for(const [e,x,li,nm,w] of lanes){const y=ly(li),on=TL.hov===e||TL.sel===e.id;
   ctx.fillStyle=PAPER;ctx.fillRect(x-4,y-7,w-2,14);ctx.fillStyle=INK;ctx.beginPath();ctx.arc(x,y,on?3.5:2.5,0,7);ctx.fill();
   ctx.save();ctx.beginPath();ctx.rect(x+6,y-8,w-10,16);ctx.clip();ctx.font=`700 ${FS}px ${FONT}`;ctx.textAlign="left";ctx.fillText(nm,x+6,y+.5);ctx.restore();
   if(on)ctx.fillRect(x+6,y+7,w-14,1);TL.hits.push({e,x0:x-5,x1:x+w-6,y0:y-laneH/2,y1:y+laneH/2})}}
 else{const cw=W<640?4:5,cap=Math.max(2,Math.floor((AX-TOP-2)/cw)),cols=new Map();
  if(TL.ALL){const [j0,j1]=tlAllIdx(Math.floor(a),Math.ceil(b));for(let j=j0;j<j1;j++){const y=TL.ALL.ys[j],k=Math.floor(sx(y)/cw);let o=cols.get(k);if(!o){o={n:0,y0:y,y1:y,es:[]};cols.set(k,o)}o.n+=TL.ALL.cs[j];o.y1=y}
   for(const e of vis){const o=cols.get(Math.floor(sx(e.year)/cw));if(o)o.es.push(e)}}
  else for(const e of vis){const k=Math.floor(sx(e.year)/cw);let o=cols.get(k);if(!o){o={n:0,y0:e.year,y1:e.year,es:[]};cols.set(k,o)}o.n++;o.y1=e.year;o.es.push(e)}
  let mx=0;cols.forEach(o=>mx=Math.max(mx,o.n));const per=Math.max(1,Math.ceil(mx/cap));TL.per=per; // one dot = per records when a column would overflow
  ctx.fillStyle=INK;
  cols.forEach((o,c)=>{const x=c*cw+cw/2,nd=Math.ceil(o.n/per),on=TL.hov&&TL.hov.col===c;ctx.globalAlpha=TL.ma*Math.min(1,TL.intro)*(TL.hov&&!on?.35:1);
   for(let k=0;k<nd;k++){ctx.beginPath();ctx.arc(x,AX-3-k*cw,cw*.36,0,7);ctx.fill()}
   TL.hits.push({col:c,o,x0:c*cw,x1:(c+1)*cw,y0:TOP,y1:AX+4})})}
 ctx.globalAlpha=1;
 const allN=tlAllCount(Math.floor(a),Math.ceil(b));$("chr-range").textContent=L().chrRange(tlYearFmt(Math.max(a,TL.lo)),tlYearFmt(Math.min(b,TL.hi)),n(allN==null?vis.length:allN))+(allN!=null&&mode==="label"?"　"+L().chrNamesSample(n(vis.length)):"")+(TL.per>1?"　"+L().chrPer(n(TL.per)):"");
}
function tlDrawOv(){const ov=$("chr-ovc"),ctx=ov.getContext("2d"),W=TL.W,H=44,css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim();
 ctx.clearRect(0,0,W,H);const bw=2,nb=Math.ceil(W/bw),cnt=new Array(nb).fill(0),f=y=>(y+.5-TL.min)/(TL.max-TL.min)*W;
 if(TL.ALL)TL.ALL.ys.forEach((y,i)=>{const k=Math.floor(f(y)/bw);if(k>=0&&k<nb)cnt[k]+=TL.ALL.cs[i]});else TL.S.forEach(e=>{cnt[Math.min(nb-1,Math.floor(f(e.year)/bw))]++});const mx=Math.max(...cnt);ctx.fillStyle=css("--ink-3");
 cnt.forEach((c,i)=>{if(!c)return;const h=Math.max(2,Math.sqrt(c/mx)*(H-8));ctx.fillRect(i*bw,H-h,bw-.5,h)});
 const wa=f(TL.a-.5),wb=f(TL.b-.5);ctx.fillStyle="rgba(17,17,17,.06)";ctx.fillRect(wa,0,wb-wa,H);ctx.strokeStyle=css("--ink");ctx.lineWidth=1;ctx.strokeRect(Math.round(wa)+.5,.5,Math.max(2,Math.round(wb-wa)-1),H-1);
 ctx.fillStyle=css("--rule");ctx.fillRect(0,H-1,W,1)}
function tlHover(ev){const r=$("chr-cv").getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top,h=TL.hits.find(h=>x>=h.x0&&x<=h.x1&&y>=h.y0&&y<=h.y1),tip=$("chr-tip");
 TL.hov=h?(h.e||{col:h.col}):null;$("chr-cv").style.cursor=h?"pointer":"grab";
 if(h){tip.hidden=false;tip.textContent=h.e?`${fmtYear(h.e)}  ${nameOf(h.e)}`:(h.o.y0===h.o.y1?tlYearFmt(h.o.y0):`${tlYearFmt(h.o.y0)}–${tlYearFmt(h.o.y1)}`)+` · ${L().chrN(n(h.o.n))}`;tip.style.left=Math.max(4,Math.min(x+12,TL.W-tip.offsetWidth-4))+"px";tip.style.top=(y+14)+"px"}else tip.hidden=true;tlKick()}
function tlClick(ev){const r=$("chr-cv").getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top,h=TL.hits.find(h=>x>=h.x0&&x<=h.x1&&y>=h.y0&&y<=h.y1);if(!h)return;
 if(h.e){TL.sel=h.e.id;tlList(true,true);return}
 const a=h.o.y0,b=h.o.y1,s=Math.max(6,(b-a)*3,(TL.tb-TL.ta)/5),c=(a+b)/2;tlSet(c-s/2,c+s/2)}
function tlList(force,scroll){const [i0,i1]=tlVis(Math.floor(TL.ta),Math.ceil(TL.tb)),cnt=i1-i0,key=i0+":"+i1+":"+lang;
 if(!force&&key===TL.key)return;if(key!==TL.key&&!force)TL.page=1;TL.key=key;const box=$("chr-list");
 if(cnt>LISTMAX){box.innerHTML=`<p class="empty-state">${esc(L().chrMany(n(cnt),n(LISTMAX)))}</p>`;return}
 const list=TL.S.slice(i0,i1),pages=Math.max(1,Math.ceil(list.length/PAGE));if(TL.sel!=null){const k=list.findIndex(e=>e.id===TL.sel);if(k>=0)TL.page=Math.floor(k/PAGE)+1}TL.page=Math.min(TL.page,pages);
 const a=(TL.page-1)*PAGE,slice=list.slice(a,a+PAGE);let pb=`<button type="button" data-tp="${TL.page-1}" ${TL.page>1?"":"disabled"} aria-label="prev">←</button>`;for(let i=1;i<=pages;i++)pb+=`<button type="button" data-tp="${i}" ${i===TL.page?'aria-current="page"':""}>${i}</button>`;pb+=`<button type="button" data-tp="${TL.page+1}" ${TL.page<pages?"":"disabled"} aria-label="next">→</button>`;
 box.innerHTML=`<ol class="entries">${slice.map((e,i)=>entryRow(e,i,TL.sel===e.id)).join("")}</ol><nav class="pager"><span class="range">${L().range(a+1,a+slice.length,n(list.length))}</span><span class="pages">${pb}</span></nav>`;
 if(scroll){const el=box.querySelector(".entry.sel");if(el)el.scrollIntoView({behavior:RM?"auto":"smooth",block:"center"})}}
function renderChrono(first){
 $("m-chr").textContent=TL.ALL?L().mChr(n(TL.ALL.pre[TL.ALL.pre.length-1]))+" "+L().chrListSample(n(E.length)):SAMPLED?sampleNote():L().mChr(n(E.length));
 $("chr-periods").innerHTML=`<button type="button" class="chip" data-p="all">${esc(L().chrAll)}</button>`+BINS.map(b=>`<button type="button" class="chip" data-p="${b[0]}">${esc(binName(b[0]))}</button>`).join("");
 $("chr-in").setAttribute("aria-label",L().chrIn);$("chr-out").setAttribute("aria-label",L().chrOut);
 if(first){TL.intro=RM?1:0;once($("chr"),()=>{const t0=performance.now();(function f(now){TL.intro=Math.min(1,(now-t0)/700);tlKick();if(TL.intro<1)requestAnimationFrame(f)})(t0)})}
 TL.key=null;tlKick();tlList(true);
}
