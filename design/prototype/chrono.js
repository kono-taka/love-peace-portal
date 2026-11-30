// Chronology: one dot per record, all the way through.
// Top: an overview band on a time axis that widens toward the present (x ~ log of years before now), so the crowded
// modern decades open up and the whole span fits one screen without zooming. Pressing or dragging on it moves the column below.
// Below: a column that walks down the ages by scrolling. One row per step; the step shrinks as records thicken
// (1000 → 100 → 50 → 10 → 1 years) and rows with many records wrap into thicker blocks. Pressing a dot shows that record.
// Production: counts come from DBSTATS.byYearCat and a pressed dot is fetched from /api/portal/at?y=<year>&k=<k-th of that year, by id>.
// Prototype: the dots are the records themselves.
const TL={W:0,H:0,L:null,t:0,hov:null,win:null,rows:[],groups:[],cnt:new Map(),recs:null,unk:0,lo:0,hi:0,seen:new Set(),sel:null,req:0,raf:0,drag:false};
const TL_OFF=5,TL_TICKS=[-5000,-3000,-1000,1,500,1000,1500,1800,1900,1945,1970,1990,2000,2010,2020];
function tlYC(y){if(y>=0)return String(y);if(lang==="ja")return `前${-y}`;if(isX())return X[lang].year(y,false).replace(/[年년]$/,"");return `${-y} BCE`}
function tlSpan(a,b){return a===b?tlYC(a):`${tlYC(a)}–${tlYC(b)}`}
function tlData(){
 const cnt=new Map(),bc=typeof DBSTATS!=="undefined"&&DBSTATS&&DBSTATS.byYearCat;let unk=0,recs=null;
 if(bc){for(const c in bc)for(const y in bc[c]){const k=bc[c][y]|0;if(y==="?"){unk+=k;continue}cnt.set(+y,(cnt.get(+y)||0)+k)}}
 else{recs=new Map();[...E].sort((p,q)=>p.id-q.id).forEach(e=>{if(e.year==null){unk++;return}if(!recs.has(e.year))recs.set(e.year,[]);recs.get(e.year).push(e);cnt.set(e.year,(cnt.get(e.year)||0)+1)})}
 TL.cnt=cnt;TL.recs=recs;TL.unk=unk;
 const ys=[...cnt.keys()];TL.hi=Math.max(new Date().getFullYear(),...ys);TL.lo=Math.min(-5000,Math.floor(Math.min(...ys,0)/1000)*1000);
 // rows: the step shrinks as the record density grows
 const G=[[TL.lo,-1,1000],[1,999,100],[1000,1799,50],[1800,1944,10],[1945,TL.hi,1]];TL.groups=[];TL.rows=[];
 if(cnt.has(0))G[0][1]=0; // a year 0 (1 BCE in astronomical numbering) joins the last BCE row
 G.forEach(([a,b,s])=>{const g={a,b,s,rows:[],n:0};for(let x=Math.floor(a/s)*s;x<=b;x+=s){const r0=Math.max(a,x),r1=Math.min(b,x+s-1===-1&&b===0?0:x+s-1),r={a:r0,b:r1,g:TL.groups.length,i:TL.rows.length,ys:[],pre:[0]};
   for(let y=r0;y<=r1;y++){const c=cnt.get(y);if(c){r.ys.push(y);r.pre.push(r.pre[r.pre.length-1]+c)}}r.n=r.pre[r.pre.length-1];g.n+=r.n;g.rows.push(r);TL.rows.push(r)}
  TL.groups.push(g)})}
function tlInit(){
 tlData();
 const cv=$("chr-cv"),rv=$("chr-river");
 const bx=ev=>ev.clientX-cv.getBoundingClientRect().left;
 const bAt=x=>TL.L&&TL.L.bk.find(b=>x>=b.x0&&x<b.x1);
 cv.addEventListener("pointerdown",ev=>{if(ev.button)return;TL.drag=true;cv.setPointerCapture(ev.pointerId);const b=bAt(bx(ev));if(b)tlGo(b.a,!RM)});
 cv.addEventListener("pointermove",ev=>{const x=bx(ev),b=bAt(x);TL.hov=b||null;cv.style.cursor=b?"pointer":"default";
  if(TL.drag&&b){tlGo(b.a,false);$("chr-tip").hidden=true}else tlTip(b,x,ev.clientY-cv.getBoundingClientRect().top);tlDrawBand()});
 const up=()=>{TL.drag=false};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
 cv.addEventListener("pointerleave",()=>{TL.hov=null;$("chr-tip").hidden=true;tlDrawBand()});
 rv.addEventListener("scroll",()=>{if(!TL.raf)TL.raf=requestAnimationFrame(()=>{TL.raf=0;tlWin();tlDrawBand()})},{passive:true});
 rv.addEventListener("pointermove",ev=>{const c=ev.target.closest&&ev.target.closest(".chr-row canvas");const tip=$("chr-dtip");if(!c||ev.pointerType!=="mouse"){tip.hidden=true;return}
  const h=tlHit(c,ev);c.style.cursor=h?"pointer":"default";if(!h){tip.hidden=true;return}
  const pr=$("chr-rw").getBoundingClientRect(),cr=c.getBoundingClientRect(),e=TL.recs?(TL.recs.get(h.y)||[])[h.k]:null;
  tip.textContent=`${tlYearFmt(h.y)}${e?"  "+nameOf(e):"  "+L().massNth(n(h.k+1),n(TL.cnt.get(h.y)))}`;tip.hidden=false;
  tip.style.left=Math.max(0,Math.min(cr.left-pr.left+h.x+12,pr.width-tip.offsetWidth))+"px";tip.style.top=(cr.top-pr.top+h.yy+14)+"px"});
 rv.addEventListener("pointerleave",()=>{$("chr-dtip").hidden=true});
 rv.addEventListener("click",ev=>{const x=ev.target.closest("[data-x]");if(x){tlClose();return}const w=ev.target.closest("[data-w]");if(w&&TL.selE){const e=TL.selE;tlClose();wGo(e);$("explore").scrollIntoView({behavior:RM?"auto":"smooth"});return}
  const c=ev.target.closest(".chr-row canvas");if(!c)return;const h=tlHit(c,ev);if(h)tlOpen(+c.closest(".chr-row").dataset.r,h)});
 addEventListener("keydown",ev=>{if(ev.key==="Escape"&&TL.sel)tlClose()});
 new ResizeObserver(()=>{const w=$("chr").clientWidth;if(w===TL.W)return;tlLayout();tlWin();tlDrawBand();TL.rows.forEach(r=>{if(TL.seen.has(r.i))tlDrawRow(r,1)})}).observe($("chr"));
}
function tlYearFmt(y){return fmtYear({year:y,approx:false})}
function tlTip(b,x,y){const tip=$("chr-tip");if(!b){tip.hidden=true;return}
 tip.textContent=`${b.a===b.b?tlYearFmt(b.a):tlYearFmt(b.a)+" – "+tlYearFmt(b.b)} · ${L().chrN(n(b.n))}`;tip.hidden=false;
 tip.style.left=Math.max(4,Math.min(x+12,TL.W-tip.offsetWidth-4))+"px";tip.style.top=Math.min(y+14,TL.L.AX-24)+"px"}
// ---- band ----
function tlLayout(){const cv=$("chr-cv"),W=$("chr").clientWidth,H=W<640?150:210,AX=H-26,top=8,p=W<640?2.4:3,F=y=>Math.log(TL.hi+TL_OFF-y),F0=F(TL.lo),F1=F(TL.hi+1),sx=y=>(F0-F(y))/(F0-F1)*W;
 const dpr=Math.min(innerWidth<640?1.5:2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+"px";cv.getContext("2d").setTransform(dpr,0,0,dpr,0,0);
 const bk=[];let cur=null;for(let y=TL.lo;y<=TL.hi;y++){if(!cur)cur={a:y,b:y,x0:sx(y),x1:0,n:0};cur.b=y;cur.x1=sx(y+1);cur.n+=TL.cnt.get(y)||0;if(cur.x1-cur.x0>=p*1.2){bk.push(cur);cur=null}}if(cur)bk.push(cur);
 let k=1;bk.forEach(b=>{const per=Math.max(1,Math.floor((b.x1-b.x0-.6)/p)),cap=per*Math.max(1,Math.floor((AX-top)/p));k=Math.max(k,Math.ceil(b.n/cap))});
 TL.W=W;TL.H=H;TL.L={AX,top,p,sx,bk,k,r:p*.36}}
function tlDrawBand(){if(!TL.L)return;const cv=$("chr-cv"),ctx=cv.getContext("2d"),L0=TL.L,W=TL.W,H=TL.H,css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim();
 const INK=css("--ink"),MUTE=css("--ink-3"),RULE=css("--rule"),DIM=css("--data-2")||MUTE,MONO=css("--font-mono");ctx.clearRect(0,0,W,H);
 ctx.font=`500 11px ${MONO}`;ctx.textBaseline="alphabetic";ctx.textAlign="center";let last=-1e9;
 TL_TICKS.forEach(y=>{if(y<TL.lo||y>TL.hi)return;const x=L0.sx(y);ctx.fillStyle=RULE;ctx.fillRect(Math.round(x),L0.top,1,L0.AX-L0.top);const t=tlYC(y),tw=ctx.measureText(t).width,cx=Math.max(tw/2,Math.min(W-tw/2,x));if(cx-tw/2>last+8){ctx.fillStyle=MUTE;ctx.fillText(t,cx,H-8);last=cx+tw/2}});
 // the span the column below is showing
 if(TL.win){const a=L0.sx(TL.win[0]),b=Math.max(a+2,L0.sx(TL.win[1]+1));ctx.fillStyle="rgba(17,17,17,.06)";ctx.fillRect(a,0,b-a,L0.AX);ctx.fillStyle=INK;ctx.fillRect(a,0,b-a,2)}
 const lim=W*TL.t,hb=TL.hov,base=[],hl=[];
 L0.bk.forEach(b=>{if(b.x0>lim||!b.n)return;const per=Math.max(1,Math.floor((b.x1-b.x0-.6)/L0.p)),nd=Math.ceil(b.n/L0.k),on=hb===b;for(let i=0;i<nd;i++)(on?hl:base).push([b.x0+.3+(i%per)*L0.p+L0.p/2,L0.AX-Math.floor(i/per)*L0.p-L0.p/2])});
 const dots=(pts,r)=>{ctx.beginPath();for(const [x,y] of pts){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,6.2832)}ctx.fill()};
 ctx.fillStyle=hb?DIM:INK;dots(base,L0.r);ctx.fillStyle=INK;dots(hl,L0.r*1.15);ctx.fillRect(0,L0.AX,W,1);
 if(hb){const x=(hb.x0+hb.x1)/2;ctx.fillRect(Math.round(x),L0.top,1,L0.AX-L0.top)}
 if(L0.k>1){ctx.font=`500 11px ${MONO}`;ctx.fillStyle=MUTE;ctx.textAlign="left";ctx.fillText(L().chrPer(n(L0.k)),0,L0.top+10)}}
// ---- column ----
function tlRowFor(y){return TL.rows.find(r=>y<=r.b)||TL.rows[TL.rows.length-1]}
function tlGo(y,smooth){const r=tlRowFor(y),rv=$("chr-river"),el=rv.querySelector(`[data-r="${r.i}"]`);if(!el)return;const hd=rv.querySelectorAll(".chr-gh")[r.g],off=hd?hd.offsetHeight:0;
 rv.scrollTo({top:el.offsetTop-off-4,behavior:smooth?"smooth":"auto"});el.classList.remove("hit");void el.offsetWidth;el.classList.add("hit")}
function tlWin(){const rv=$("chr-river"),t=rv.scrollTop,b=t+rv.clientHeight;let a=null,z=null;for(const r of TL.rows){const el=r.el;if(!el)continue;const y0=el.offsetTop,y1=y0+el.offsetHeight;if(y1>t+30&&y0<b){if(a==null)a=r.a;z=r.b}}TL.win=a==null?null:[a,z]}
function tlPitch(w){return w<400?3:4}
function tlDrawRow(r,t){const cv=r.cv;if(!cv)return;const W=cv.clientWidth;if(!W)return;const p=tlPitch(W),per=Math.max(1,Math.floor(W/p)),lines=Math.max(1,Math.ceil(r.n/per)),H=lines*p,dpr=Math.min(2,devicePixelRatio||1);
 if(cv.height!==Math.round(H*dpr)||cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+"px"}
 const ctx=cv.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);const css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim();
 if(!r.n){ctx.fillStyle=css("--rule");ctx.fillRect(0,Math.floor(p/2),W,1);return}
 const show=Math.floor(r.n*t),rad=p*.36;ctx.fillStyle=css("--ink");ctx.beginPath();for(let i=0;i<show;i++){const x=(i%per)*p+p/2,y=Math.floor(i/per)*p+p/2;ctx.moveTo(x+rad,y);ctx.arc(x,y,rad,0,6.2832)}ctx.fill();
 if(TL.sel&&TL.sel.r===r.i){const i=TL.sel.i,x=(i%per)*p+p/2,y=Math.floor(i/per)*p+p/2;ctx.strokeStyle=css("--ink");ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,p*1.3,0,6.2832);ctx.stroke()}}
function tlHit(cv,ev){const r=TL.rows[+cv.closest(".chr-row").dataset.r],b=cv.getBoundingClientRect(),x=ev.clientX-b.left,yy=ev.clientY-b.top,p=tlPitch(b.width),per=Math.max(1,Math.floor(b.width/p)),c=Math.floor(x/p),row=Math.floor(yy/p);
 if(c<0||c>=per||row<0)return null;const i=row*per+c;if(i>=r.n)return null;let j=0;while(r.pre[j+1]<=i)j++;return {i,y:r.ys[j],k:i-r.pre[j],x,yy}}
async function tlOpen(ri,h){const r=TL.rows[ri],prev=TL.sel;TL.sel={r:ri,i:h.i};TL.selE=null;if(prev&&prev.r!==ri)tlClosePanel(prev.r);tlDrawRow(r,1);
 const el=r.el,box=el.querySelector(".chr-rec")||el.appendChild(Object.assign(document.createElement("div"),{className:"chr-rec"})),my=++TL.req,c=TL.cnt.get(h.y);
 const head=`<button type="button" class="x" data-x aria-label="${esc(L().catchClose||"Close")}">×</button><p class="m">${esc(tlYearFmt(h.y))} · ${esc(L().massNth(n(h.k+1),n(c)))}</p>`;
 box.innerHTML=head+`<p class="s">…</p>`;tlReveal(box);let e=null;
 if(TL.recs)e=(TL.recs.get(h.y)||[])[h.k]||null;
 else{try{const res=await fetch(`/api/portal/at?y=${h.y}&k=${h.k}`);if(res.ok){const j=await res.json();if(j&&j.row){e=rowToE(j.row,-1);const inS=E.find(x=>x.src&&x.src===e.src&&x.year===e.year);if(inS)e=inS}}}catch(_){}}
 if(my!==TL.req)return;TL.selE=e;const fb=e&&isFallback(e)?' dir="ltr" lang="en"':"",dom=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(_){return ""}};
 box.innerHTML=e?head.replace(`</p>`,`${e.cat?" · "+esc(catName(e.cat)):""}</p>`)+`<h3${fb}>${esc(nameOf(e))}</h3>${sumOf(e)?`<p class="s"${fb}>${esc(sumOf(e))}</p>`:""}<div class="acts">${e.src?`<a href="${esc(e.src)}" target="_blank" rel="noopener">${esc(dom(e.src))} ↗</a>`:""}${E.includes(e)?`<button type="button" class="textbtn" data-w>${esc(L().wFrom)}</button>`:""}</div>`
  :head+`<p class="s">${esc(L().massFail)}</p>`;tlReveal(box)}
function tlReveal(box){const rv=$("chr-river"),bb=box.getBoundingClientRect(),rb=rv.getBoundingClientRect();if(bb.bottom>rb.bottom)rv.scrollBy({top:Math.min(bb.bottom-rb.bottom+8,bb.top-rb.top-60),behavior:RM?"auto":"smooth"})}
function tlClosePanel(ri){const r=TL.rows[ri];if(!r||!r.el)return;const b=r.el.querySelector(".chr-rec");if(b)b.remove();tlDrawRow(r,TL.seen.has(ri)?1:0)}
function tlClose(){const s=TL.sel;TL.sel=null;TL.selE=null;TL.req++;if(s)tlClosePanel(s.r)}
function tlBuild(){const rv=$("chr-river"),keep=rv.scrollTop;let h="";
 TL.groups.forEach((g,gi)=>{h+=`<div class="chr-gh"><b>${esc(tlSpan(g.a,g.b))}</b><span>${esc(L().chrStep(g.s,n(g.s)))}　${esc(L().chrN(n(g.n)))}</span></div>`;
  g.rows.forEach(r=>{h+=`<div class="chr-row${r.n?"":" zero"}" data-r="${r.i}"><span class="rl">${esc(tlSpan(r.a,r.b))}</span><canvas aria-hidden="true"></canvas><span class="rc">${n(r.n)}</span></div>`})});
 h+=`<p class="chr-end">${esc(TL.unk?L().chrEnd(n(TL.unk)):L().chrEnd0)}</p>`;rv.innerHTML=h;rv.scrollTop=keep;TL.sel=null;TL.selE=null;
 rv.querySelectorAll(".chr-row").forEach(el=>{const r=TL.rows[+el.dataset.r];r.el=el;r.cv=el.querySelector("canvas");if(TL.seen.has(r.i))tlDrawRow(r,1);else tlDrawRow(r,0)});
 if(TL.io)TL.io.disconnect();
 if(RM||!("IntersectionObserver" in window)){TL.rows.forEach(r=>{TL.seen.add(r.i);tlDrawRow(r,1)});return}
 TL.io=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;TL.io.unobserve(en.target);const r=TL.rows[+en.target.dataset.r];if(TL.seen.has(r.i))return;TL.seen.add(r.i);
  const d=420+Math.min(900,r.n/2),t0=performance.now();(function f(now){const t=Math.min(1,(now-t0)/d);tlDrawRow(r,1-Math.pow(1-t,3));if(t<1)requestAnimationFrame(f)})(t0)}),{root:rv});
 rv.querySelectorAll(".chr-row").forEach(el=>{if(!TL.seen.has(+el.dataset.r))TL.io.observe(el)})}
function renderChrono(first){
 const total=[...TL.cnt.values()].reduce((a,b)=>a+b,0)+TL.unk;
 $("m-chr").textContent=L().mChr(n(total));$("chr-hint").textContent=L().chrHint2;
 tlBuild();if(!TL.L)tlLayout();
 if(first&&!RM){TL.t=0;once($("chr"),()=>{const t0=performance.now();(function f(now){TL.t=Math.min(1,(now-t0)/1200);TL.t=1-Math.pow(1-TL.t,3);tlDrawBand();if(now-t0<1200)requestAnimationFrame(f);else{TL.t=1;tlDrawBand()}})(t0)})}else TL.t=1;
 tlWin();tlDrawBand();
}
