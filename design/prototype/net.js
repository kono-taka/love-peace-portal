// Network of everything: built from the data each time (categories, shared places, shared sources, Nobel Peace Prize, stated influences).
const REL=[["The_Kingdom_of_God_Is_Within_You","Salt_March"],["Imagine_(John_Lennon_song)","Imagine_Peace_Tower"],["Give_Peace_a_Chance","Imagine_(John_Lennon_song)"],["War_and_Peace","The_Kingdom_of_God_Is_Within_You"]];
const NET={nodes:[],links:[],sim:null,ready:false};
function buildNet(){
 const BYCAT=(typeof DBSTATS!=="undefined"&&DBSTATS&&DBSTATS.byCat)||null;
 // n = records drawn (sets the sector size); full = all records in that field when production sends DBSTATS.byCat (the label shows this)
 const hubs=CATS.map(c=>{const k=E.filter(e=>e.cat===c[0]).length,f=BYCAT&&typeof BYCAT[c[0]]==="number"?BYCAT[c[0]]:k;return {id:"c:"+c[0],hub:true,cat:c[0],n:k,full:f}});
 const ents=E.map(e=>({id:"e:"+e.id,e,year:e.year}));
 const links=[];
 ents.forEach(d=>links.push({source:"c:"+d.e.cat,target:d.id,type:"cat",year:d.year}));
 const km=(a,b)=>{const R=6371,t=Math.PI/180,dl=(b.lat-a.lat)*t,dn=(b.lon-a.lon)*t;const h=Math.sin(dl/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
 const tail=u=>u.split("/").pop().split("#")[0];
 const nobel=E.find(e=>tail(e.src)==="Nobel_Peace_Center");
 // Each record links to the earliest record at the same place (<30km) and to the earliest with the same source page.
 // A star per group keeps the number of lines proportional to the records, even with tens of thousands.
 const ord=[...E].sort((p,q)=>p.year-q.year||p.id-q.id),firstSrc=new Map(),anchors=[],cell=new Map(),key=(la,lo)=>Math.round(la*2)+":"+Math.round(lo*2);
 for(const e of ord){const t=tail(e.src||"");if(t){const f=firstSrc.get(t);if(f&&f!==e)links.push({source:"e:"+e.id,target:"e:"+f.id,type:"source",year:e.year});else if(!f)firstSrc.set(t,e)}
  if(e.lat==null||e.lon==null)continue;let hit=null;const la=Math.round(e.lat*2),lo=Math.round(e.lon*2);
  for(let dx=-1;dx<=1&&!hit;dx++)for(let dy=-1;dy<=1&&!hit;dy++){const c=cell.get((la+dx)+":"+(lo+dy));if(c)for(const a of c)if(km(a,e)<30){hit=a;break}}
  if(hit){if(!links.some(l=>l.type==="source"&&l.source==="e:"+e.id&&l.target==="e:"+hit.id))links.push({source:"e:"+e.id,target:"e:"+hit.id,type:"place",year:e.year})}
  else{const k=la+":"+lo;(cell.get(k)||cell.set(k,[]).get(k)).push(e)}}
 if(nobel)E.forEach(e=>{if(e!==nobel&&/ノーベル平和賞/.test(e.sum.ja||""))links.push({source:"e:"+e.id,target:"e:"+nobel.id,type:"nobel",year:Math.max(e.year,nobel.year)})});
 REL.forEach(([a,b])=>{const x=E.find(e=>tail(e.src)===a),y=E.find(e=>tail(e.src)===b);if(x&&y)links.push({source:"e:"+x.id,target:"e:"+y.id,type:"influence",year:Math.max(x.year,y.year)})});
 NET.nodes=[...hubs,...ents];NET.links=links;
}
function initNet(){
 // Tree rings: the oldest record sits at the centre, newer ones further out. Each field owns a sector sized by its count.
 // Lines between records are bundled through their fields' hubs near the centre.
 const box=$("net");if(!box)return;
 buildNet();
 const cv=box.querySelector("canvas"),ctx=cv.getContext("2d"),tip=$("net-tip");
 const hubs=NET.nodes.filter(n=>n.hub),ents=NET.nodes.filter(n=>!n.hub),hubOf=new Map(hubs.map(h=>[h.cat,h]));
 const xl=NET.links.filter(l=>l.type!=="cat").map(l=>({...l,a:NET.nodes.find(n=>n.id===l.source),b:NET.nodes.find(n=>n.id===l.target)}));
 NET.xl=xl;
 let W=0,H=0,CX=0,CY=0,R=0,R0=0,small=false;const dpr=Math.min(2,window.devicePixelRatio||1);
 // Radius comes from the data: the disc up to year y holds an area proportional to the number of records before y.
 // Every record gets the same area, so the ring years bunch up where history left few records and spread where it left many.
 const YS=E.map(e=>e.year).sort((a,b)=>a-b),NY=YS.length;
 const F=y=>{let lo=0,hi=NY;while(lo<hi){const m=(lo+hi)>>1;if(YS[m]<y)lo=m+1;else hi=m}let eq=lo;while(eq<NY&&YS[eq]===y)eq++;return (lo+(eq-lo)/2)/NY};
 const TT=y=>Math.sqrt(F(y));
 const YAT=t=>{const k=Math.min(NY-1,Math.max(0,Math.floor(t*t*NY)));return YS[k]};
 const RAD=y=>R0+(R-R0)*TT(y);
 const RINGS=[-500,0,1000,1500,1800,1900,1945,1970,1990,2000,2010];
 const css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim();
 const INK=css("--ink"),MUTE=css("--ink-3"),RULE=css("--rule"),FONT=css("--font-sans"),MONO=css("--font-mono");
 const GAP_TOP=.075*Math.PI*2; // an empty wedge at 12 o'clock carries the ring years
 function layout(){
  W=box.clientWidth;small=W<640;H=Math.round(small?W*.98:Math.min(860,Math.max(560,W*.74)));
  cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+"px";ctx.setTransform(dpr,0,0,dpr,0,0);
  CX=W/2;CY=H/2+(small?10:12);R=small?Math.min(W/2-66,H/2-40):Math.min(H/2-44,W/2-200);R0=R*.07;
  const wt=h=>Math.max(h.n,1.4),tot=hubs.reduce((s,h)=>s+wt(h),0),gap=.006*Math.PI*2,span=Math.PI*2-GAP_TOP-gap*(hubs.length-1);
  let a=-Math.PI/2+GAP_TOP/2;
  hubs.forEach(h=>{const w=span*wt(h)/tot;h.a0=a;h.a1=a+w;h.am=a+w/2;h.hx=CX+Math.cos(h.am)*R*.3;h.hy=CY+Math.sin(h.am)*R*.3;a+=w+gap});
  ents.forEach(n=>{const h=hubOf.get(n.e.cat);if(n.u==null){const k=ents.filter(m=>m.e.cat===n.e.cat&&m.e.id<n.e.id).length;n.u=.5+(k%2?1:-1)*.002*Math.ceil(k/2);n.v=0}n.r=RAD(n.year);n.tt=TT(n.year);place(n)});
  hubs.forEach(h=>{h.x=CX+Math.cos(h.am)*(R+14);h.y=CY+Math.sin(h.am)*(R+14)});
 }
 function place(n){const h=hubOf.get(n.e.cat);n.ang=h.a0+(h.a1-h.a0)*n.u;n.x=CX+Math.cos(n.ang)*n.r;n.y=CY+Math.sin(n.ang)*n.r}
 // Angle inside a field is not chosen by hand: a small simulation runs live. Linked records pull towards each other,
 // records at the same radius push apart, and the field's edges hold them in. What you see settling is that computation.
 let heat=1;
 function simTick(){if(heat<.004)return;const sec=new Map();ents.forEach(n=>{n.f=0;(sec.get(n.e.cat)||sec.set(n.e.cat,[]).get(n.e.cat)).push(n)});
  for(const l of xl){const a=l.a,b=l.b;if(a.e.cat===b.e.cat){const d=b.u-a.u;a.f+=d*.04;b.f-=d*.04}else{
   const ha=hubOf.get(a.e.cat),hb=hubOf.get(b.e.cat);let da=hb.am-ha.am;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;a.f+=Math.sign(da)*.006;b.f-=Math.sign(da)*.006}}
  sec.forEach((ns,cat)=>{const h=hubOf.get(cat),arc=Math.max(1e-3,h.a1-h.a0);
   ns.sort((p,q)=>p.r-q.r);const mn=small?9:14;
   for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length&&ns[j].r-ns[i].r<mn*2;j++){const a=ns[i],b=ns[j],rr=(a.r+b.r)/2,du=(b.u-a.u)*arc*rr,dr=b.r-a.r,d2=du*du+dr*dr,min=small?9:14;
    if(d2<min*min*4){const d=Math.sqrt(d2)||.01,push=(min*2-d)/(min*2)*.02*(du>=0?1:-1)/(arc*rr/60);a.f-=push;b.f+=push}}
   ns.forEach(n=>{n.f+=(.5-n.u)*.004})});
  ents.forEach(n=>{n.v=(n.v+n.f*heat)*.6;n.u=Math.max(.06,Math.min(.94,n.u+n.v));place(n)});heat*=.985}
 layout();
 const RM2=RM,t0=performance.now(),INTRO=RM2?0:3200,SWEEP=16000,PAUSE=2500;let prevSw=-1;let hover=null,hoverHub=null,last=t0;const pulses=[];
 const grow=el=>INTRO?1-Math.pow(1-Math.min(1,el/INTRO),3):1;
 const bez=(l,t)=>{const a=l.a,b=l.b,ha=hubOf.get(a.e.cat),hb=hubOf.get(b.e.cat),u=1-t;
  const c1x=ha===hb?(a.x+ha.hx)/2:ha.hx,c1y=ha===hb?(a.y+ha.hy)/2:ha.hy,c2x=ha===hb?(b.x+hb.hx)/2:hb.hx,c2y=ha===hb?(b.y+hb.hy)/2:hb.hy;
  return t==null?[c1x,c1y,c2x,c2y]:[u*u*u*a.x+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*b.x,u*u*u*a.y+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*b.y]};
 function nbrs(n){const s=new Set([n]);xl.forEach(l=>{if(l.a===n)s.add(l.b);if(l.b===n)s.add(l.a)});return s}
 function draw(now){
  const el=now-t0,g=grow(el),Rg=R0+(R-R0)*g;ctx.clearRect(0,0,W,H);simTick();simTick();
  // the sweep: after the first growth, a ring keeps passing outward through time at a constant number of records per second.
  // Each record lights when the ring reaches its year and sends a pulse back along its links to older records.
  let sw=-1;if(!RM2&&g>=1&&!document.hidden){const c=(el-INTRO)%(SWEEP+PAUSE);sw=c<SWEEP?c/SWEEP:-1}
  if(sw>=0){const p0=prevSw>sw?-1:prevSw;for(const n of ents)if(n.tt>p0&&n.tt<=sw){n.flash=now;for(const l of xl){const o=l.a===n?l.b:l.b===n?l.a:null;if(o&&o.tt<=n.tt)pulses.push({l,t:now,dir:l.a===n?1:0})}}}
  prevSw=sw;
  const nb=hover?nbrs(hover):null,hh=hover?hubOf.get(hover.e.cat):hoverHub;
  // rings
  ctx.lineWidth=1;ctx.font=`500 10px ${MONO}`;ctx.textAlign="center";ctx.textBaseline="middle";
  let lastR=-99;RINGS.forEach(y=>{const r=RAD(y);if(r>Rg+.5)return;ctx.strokeStyle=RULE;ctx.beginPath();ctx.arc(CX,CY,r,-Math.PI/2+GAP_TOP*.32,-Math.PI/2-GAP_TOP*.32+Math.PI*2);ctx.stroke();
   if(r-lastR>=13&&r>24){ctx.fillStyle=MUTE;ctx.fillText(y<0?fmtYear({year:y,approx:false}):String(y),CX,CY-r);lastR=r}});
  // growth front / sweep ring with the year it has reached
  {const t=g<1?g:sw;if(t>=0){const r=R0+(R-R0)*t;ctx.strokeStyle=INK;ctx.lineWidth=1;ctx.globalAlpha=g<1?.6:.35;ctx.beginPath();ctx.arc(CX,CY,r,0,7);ctx.stroke();ctx.globalAlpha=1;
   const y=YAT(Math.max(0,Math.min(1,t)));ctx.font=`700 ${small?12:14}px ${MONO}`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=INK;ctx.fillText(fmtYear({year:y,approx:false}),CX,CY)}}
  // sector arcs on the rim
  hubs.forEach(h=>{const on=hh===h;ctx.globalAlpha=(hh&&!on?.3:1)*Math.min(1,el/800+.001);ctx.strokeStyle=h.n?INK:MUTE;ctx.lineWidth=on?3:h.n?1.5:1;ctx.setLineDash(h.n?[]:[2,3]);ctx.beginPath();ctx.arc(CX,CY,R+5,h.a0,h.a1);ctx.stroke()});
  ctx.setLineDash([]);ctx.globalAlpha=1;
  // links, bundled through the centre
  for(const l of xl){const tv=Math.max(l.a.tt,l.b.tt),vis=Math.min(1,Math.max(0,(g-tv)*8));if(vis<=0)continue;
   const on=nb&&(nb.has(l.a)&&nb.has(l.b))&&(l.a===hover||l.b===hover);const [c1x,c1y,c2x,c2y]=bez(l);
   ctx.strokeStyle=INK;ctx.globalAlpha=(on?.9:nb?.05:.16)*vis;ctx.lineWidth=on?1.4:1;ctx.beginPath();ctx.moveTo(l.a.x,l.a.y);ctx.bezierCurveTo(c1x,c1y,c2x,c2y,l.b.x,l.b.y);ctx.stroke()}
  ctx.globalAlpha=1;
  // pulses travel along the lines once grown
  for(let i=pulses.length-1;i>=0;i--){const p=pulses[i],k=(now-p.t)/1300;if(k>=1){(p.dir?p.l.b:p.l.a).flash2=now;pulses.splice(i,1);continue}
   const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,[x,y]=bez(p.l,p.dir?e:1-e);ctx.fillStyle=INK;ctx.globalAlpha=Math.sin(k*Math.PI)*(nb?.3:1);ctx.beginPath();ctx.arc(x,y,1.8,0,7);ctx.fill()}
  ctx.globalAlpha=1;
  // records
  for(const n of ents){if(n.tt>g)continue;const ap=g>=1?1:Math.min(1,(g-n.tt)*10),fl=Math.max(n.flash?Math.max(0,1-(now-n.flash)/700):0,n.flash2?.6*Math.max(0,1-(now-n.flash2)/500):0);
   const dim=nb?!nb.has(n):hh?n.e.cat!==hh.cat:false;ctx.globalAlpha=(dim?.18:1)*ap;ctx.fillStyle=INK;ctx.beginPath();ctx.arc(n.x,n.y,(small?2:2.6)+fl*1.8+(hover===n?2.4:0),0,7);ctx.fill();
   if(hover===n){ctx.globalAlpha=1;ctx.strokeStyle=INK;ctx.beginPath();ctx.arc(n.x,n.y,9,0,7);ctx.stroke()}}
  ctx.globalAlpha=1;
  // field labels outside the rim, horizontal; skipped if they collide
  {const fs=small?10:12;const placed=[];const order=[...hubs].sort((a,b)=>(b===hh)-(a===hh)||b.n-a.n);
   for(const h of order){const c=h.full.toLocaleString("en-US");ctx.font=`700 ${fs}px ${FONT}`;
    // narrow screens: wrap the field name at spaces or "・" so it fits beside the rim
    const maxW=small?60:1e4,parts=catName(h.cat).split(/(?<=[ ・])/),lines=[];let cur="";for(const p of parts){if(cur&&ctx.measureText(cur+p).width>maxW){lines.push(cur.trim());cur=p}else cur+=p}lines.push(cur.trim());
    const tw=Math.max(...lines.map(l=>ctx.measureText(l).width));ctx.font=`500 ${fs-1}px ${MONO}`;const cw=ctx.measureText(c).width,lw=ctx.measureText(lines[lines.length-1]).width,w=small?tw:tw+6+cw,lh=fs+3,th=lh*lines.length+(small?lh:0);
    const cs=Math.cos(h.am),sn=Math.sin(h.am),ax=CX+cs*(R+14),ay=CY+sn*(R+14)+sn*th*.55;let x=cs>.2?ax:cs<-.2?ax-w:ax-w/2;x=Math.max(2,Math.min(W-w-2,x));const y0=ay-th/2+lh/2;
    const r={x:x-2,y:y0-lh/2-1,w:w+4,h:th+2};h.lr=r;if(placed.some(p=>r.x<p.x+p.w&&p.x<r.x+r.w&&r.y<p.y+p.h&&p.y<r.y+r.h)){h.lr=null;continue}placed.push(r);
    ctx.globalAlpha=(hh&&hh!==h?.3:1)*Math.min(1,el/800+.001);ctx.textBaseline="middle";ctx.textAlign=small?(cs>.2?"left":cs<-.2?"right":"center"):"left";const tx=small?(cs>.2?x:cs<-.2?x+w:x+w/2):x;
    ctx.font=`700 ${fs}px ${FONT}`;ctx.fillStyle=h.n?INK:MUTE;lines.forEach((l,i)=>ctx.fillText(l,tx,y0+i*lh));ctx.font=`500 ${fs-1}px ${MONO}`;ctx.fillStyle=MUTE;
    if(small)ctx.fillText(c,tx,y0+lines.length*lh);else{ctx.textAlign="left";ctx.fillText(c,x+tw+6,y0+.5)}}}
  ctx.globalAlpha=1;last=now;
  if(!RM2||el<50)requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
 function pick(ev){const r=cv.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;let best=null,bd=110;for(const n of ents){const d=(n.x-x)**2+(n.y-y)**2;if(d<bd){bd=d;best=n}}
  let hub=null;if(!best){for(const h of hubs)if(h.lr&&x>=h.lr.x&&x<=h.lr.x+h.lr.w&&y>=h.lr.y&&y<=h.lr.y+h.lr.h)hub=h;
   if(!hub){const dx=x-CX,dy=y-CY,d=Math.hypot(dx,dy);if(d>R0&&d<R+12){let a=Math.atan2(dy,dx);for(const h of hubs){let b=a;while(b<h.a0)b+=Math.PI*2;if(b<=h.a1){hub=h;break}}}}}
  return [best,hub,x,y]}
 // Preview card instead of a jump: image (the source page's lead image), year, name, summary and the source's domain, like a link preview.
 const card=document.createElement("div");card.className="net-card";card.hidden=true;box.appendChild(card);let pinned=null;
 const dom=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return ""}};
 function showCard(n,x,y,pin){const e=n.e,t=L(),fb=isFallback(e)?' dir="ltr" lang="en"':"";
  card.innerHTML=`${e.img?`<img src="${esc(e.img.src)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:""}<div class="nc-b"><p class="nc-m"><span class="y">${esc(fmtYear(e))}</span> · ${esc(catName(e.cat))}</p><p class="nc-t"${fb}>${esc(nameOf(e))}</p><p class="nc-s"${fb}>${esc(sumOf(e))}</p><p class="nc-d">${pin?`<a href="${esc(e.src)}" target="_blank" rel="noopener">${esc(dom(e.src))} ↗</a>`:esc(dom(e.src))}${e.img?`<span class="nc-c">${isOg(e.img)?`${t.ogL}: ${esc(e.img.by||dom(e.img.page))}`:`${t.imgL}: ${esc(e.img.by||"—")} / ${esc(e.img.lic)}`}</span>`:""}</p></div>`;
  card.classList.toggle("pin",!!pin);card.hidden=false;const cw=card.offsetWidth,ch=card.offsetHeight;
  let lx=x+16;if(lx+cw>W-4)lx=x-16-cw;lx=Math.max(4,lx);let ly=y-ch/2;ly=Math.max(4,Math.min(H-ch-4,ly));card.style.left=lx+"px";card.style.top=ly+"px"}
 cv.addEventListener("pointermove",ev=>{const [n,h,x,y]=pick(ev);if(!pinned){hover=n;hoverHub=h}cv.style.cursor=n?"pointer":"default";
  if(!pinned){if(n){tip.hidden=true;showCard(n,n.x,n.y,false)}else{card.hidden=true;if(h){tip.hidden=false;tip.textContent=`${catName(h.cat)} · ${h.full.toLocaleString("en-US")}`;tip.style.left=Math.max(4,Math.min(x+12,W-tip.offsetWidth-4))+"px";tip.style.top=(y+14)+"px"}else tip.hidden=true}}
  if(RM2)requestAnimationFrame(draw)});
 cv.addEventListener("pointerleave",()=>{if(!pinned){hover=null;hoverHub=null;card.hidden=true}tip.hidden=true;if(RM2)requestAnimationFrame(draw)});
 // click (or tap) pins the card so its source link can be used; clicking elsewhere lets it go
 cv.addEventListener("click",ev=>{const [n]=pick(ev);if(n){pinned=n;hover=n;hoverHub=null;tip.hidden=true;showCard(n,n.x,n.y,true)}else{pinned=null;hover=null;card.hidden=true}if(RM2)requestAnimationFrame(draw)});
 document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&pinned){pinned=null;hover=null;card.hidden=true}});
 let rt;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{layout();if(RM2)requestAnimationFrame(draw)},150)});
 const PLOT=(typeof DBSTATS!=="undefined"&&DBSTATS&&DBSTATS.plottable)||0;
 NET.caption=()=>(PLOT&&PLOT>E.length?L().netSample(n(PLOT),n(E.length))+" ":SAMPLED?sampleNote()+" ":"")+L().netCap(E.length,CATS.length,xl.length);
 $("net-cap").textContent=NET.caption();
}
