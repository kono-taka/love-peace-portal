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
 if(typeof RELS!=="undefined"&&Array.isArray(RELS)&&RELS.length){const have=new Set(E.map(e=>String(e.id)));links.length=0;ents.forEach(d=>links.push({source:"c:"+d.e.cat,target:d.id,type:"cat",year:d.year}));
  const yr=new Map(E.map(e=>[String(e.id),e.year]));RELS.forEach(([a,b,k])=>{a=String(a);b=String(b);if(have.has(a)&&have.has(b)&&a!==b)links.push({source:"e:"+a,target:"e:"+b,type:k||"rel",year:Math.max(yr.get(a),yr.get(b))})})}
 NET.nodes=[...hubs,...ents];NET.links=links;
}
function initNet(){
 // Growth: records arrive in the order of their year. Each one sprouts from the older record it links to,
 // and the whole web re-solves its shape every frame (links pull, neighbours push), so it shifts as it grows.
 // Distance from the centre is time (area per record is equal); the angle is not assigned, it comes out of the forces.
 // Grains run along every line from the older record to the newer one.
 const box=$("net");if(!box)return;
 buildNet();
 const cv=box.querySelector("canvas"),ctx=cv.getContext("2d"),tip=$("net-tip");
 const hubs=NET.nodes.filter(n=>n.hub),ents=NET.nodes.filter(n=>!n.hub),byId=new Map(NET.nodes.map(n=>[n.id,n]));
 const xl=NET.links.filter(l=>l.type!=="cat").map(l=>({...l,a:byId.get(l.source),b:byId.get(l.target)})).filter(l=>l.a&&l.b);
 xl.forEach(l=>{if(l.a.year>l.b.year||(l.a.year===l.b.year&&l.a.e.id>l.b.e.id)){const t=l.a;l.a=l.b;l.b=t}}); // a = older, b = newer
 NET.xl=xl;
 const adj=new Map(ents.map(d=>[d,[]]));xl.forEach(l=>{adj.get(l.a).push(l);adj.get(l.b).push(l)});
 let W=0,H=0,CX=0,CY=0,R=0,R0=0,K=1,small=false;const dpr=Math.min(innerWidth<640?1.5:2,window.devicePixelRatio||1);const NV={v:true,wake:null};if("IntersectionObserver" in window)new IntersectionObserver(es=>{NV.v=es[0].isIntersecting;if(NV.v&&NV.wake){const w=NV.wake;NV.wake=null;w()}}).observe(box);
 // Dust: every record the site holds (DBSTATS.byYearCat), one grain each. Radius = its year; it gathers around its field.
 // The sampled records above it carry the lines and the motion. Without byYearCat there is no dust.
 const mix=(i,y,c)=>{let h=Math.imul(i^0x9e3779b9,0x85ebca6b)^Math.imul(y+40000,0xc2b2ae35);for(let k=0;k<c.length;k++)h=Math.imul(h^c.charCodeAt(k),0x27d4eb2d);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return (h>>>0)/4294967296};
 const BYC=(typeof DBSTATS!=="undefined"&&DBSTATS&&DBSTATS.byYearCat)||null,DUST=[];
 if(BYC)for(const c in BYC){const m=BYC[c];for(const y in m){if(y==="?")continue;const k=m[y]|0;for(let i=0;i<k;i++)DUST.push({cat:c,year:+y,h:mix(i,+y,c)})}}
 const YS=(DUST.length?DUST.map(d=>d.year):E.map(e=>e.year)).sort((a,b)=>a-b),NY=YS.length;
 const F=y=>{let lo=0,hi=NY;while(lo<hi){const m=(lo+hi)>>1;if(YS[m]<y)lo=m+1;else hi=m}let eq=lo;while(eq<NY&&YS[eq]===y)eq++;return (lo+(eq-lo)/2)/NY};
 const RAD=y=>R0+(R-R0)*Math.sqrt(F(y));
 const RINGS=[-500,0,1000,1500,1800,1900,1945,1970,1990,2000,2010];
 const css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim();
 const INK=css("--ink"),MUTE=css("--ink-3"),RULE=css("--rule"),FONT=css("--font-sans"),MONO=css("--font-mono"),PAPER=css("--paper");
 const hash=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967296};
 // birth order = year order; one record per BIRTH ms, so the pace shows how many records each era left
 const order=[...ents].sort((p,q)=>p.year-q.year||p.e.id-q.e.id);order.forEach((d,i)=>{d.k=i;d.alive=false;d.born=0});
 const DENSE=Math.min(1,Math.sqrt(220/Math.max(1,ents.length))),LDENSE=Math.min(1,Math.sqrt(160/Math.max(1,ents.length+1)));
 const GROW=Math.min(26000,Math.max(9000,ents.length*9)),HOLD=9000,FADE=1600,BIRTH=GROW/Math.max(1,ents.length);
 // the field of each record pulls it toward the current mean angle of its own field (no fixed sectors)
 const fieldOf=new Map(hubs.map(h=>[h.cat,{h,cx:0,cy:0,n:0}]));
 const share=new Map();if(DUST.length){const cnt={};DUST.forEach(d=>cnt[d.cat]=(cnt[d.cat]||0)+1);for(const c in cnt)share.set(c,cnt[c]/DUST.length)}
 const dustCv=document.createElement("canvas"),dctx=dustCv.getContext("2d");let dustFrame=0,dustYear=null;
 function paintDust(upto,fade){ // offscreen, repainted every few frames: grains sit at their year's radius, spread over an arc around their field
  dustCv.width=cv.width;dustCv.height=cv.height;dctx.setTransform(dpr,0,0,dpr,0,0);dctx.fillStyle=INK;
  const ang=new Map();fieldOf.forEach((f,c)=>{if(f.n)ang.set(c,Math.atan2(f.cy,f.cx))});
  const s=small?.9:1.1*Math.sqrt(K);const stp=small&&DUST.length>12000?2:1;dctx.globalAlpha=Math.min(.6,Math.max(.18,8000/DUST.length*.6*stp))*fade;
  for(let di=0;di<DUST.length;di+=stp){const d=DUST[di];if(d.year>upto)continue;let a=ang.get(d.cat);if(a===undefined)a=d.h*7;const w=Math.PI*2*(share.get(d.cat)||.02)*.9;
   const h2=(d.h*7919)%1,th=a+(d.h-.5)*w,r=RAD(d.year)+(h2-.5)*4;dctx.fillRect(CX+Math.cos(th)*r-s/2,CY+Math.sin(th)*r-s/2,s,s)}}
 function layout(){
  W=box.clientWidth;small=W<640;H=Math.round(small?W*1.02:Math.max(560,Math.min(W*.8,Math.max(860,innerHeight*1.12),1320))); // PC: as tall as the screen allows (wide screens get a bigger web)
  cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+"px";cv.style.height=H+"px";ctx.setTransform(dpr,0,0,dpr,0,0);
  CX=W/2;CY=H/2;R=Math.min(W,H)/2-(small?34:64);R0=small?10:16;K=small?1:Math.max(1,R/366);ents.forEach(d=>{d.r=RAD(d.year)})}
 layout();
 function place(d){ // a new record starts beside the older record it links to; otherwise at a deterministic angle
  const p=adj.get(d).map(l=>l.a===d?l.b:l.a).filter(o=>o.alive).sort((p,q)=>q.year-p.year)[0];
  const a=p?Math.atan2(p.y-CY,p.x-CX)+(hash(d.id)-.5)*.3:hash(d.id+"a")*Math.PI*2;
  d.x=CX+Math.cos(a)*d.r;d.y=CY+Math.sin(a)*d.r;d.vx=0;d.vy=0;d.from=p||null}
 // grid for neighbour repulsion
 let grid=new Map();
 function tick(alpha){
  const live=order.filter(d=>d.alive);if(!live.length)return;const cell=30*K; // spacing grows with the web, so a bigger web spreads instead of leaving the outside empty
  fieldOf.forEach(f=>{f.cx=0;f.cy=0;f.n=0});
  for(const d of live){const f=fieldOf.get(d.e.cat);if(f){f.cx+=d.x-CX;f.cy+=d.y-CY;f.n++}}
  grid.clear();for(const d of live){const k=((d.x/cell)|0)+":"+((d.y/cell)|0);(grid.get(k)||grid.set(k,[]).get(k)).push(d)}
  for(const d of live){const gx=(d.x/cell)|0,gy=(d.y/cell)|0;
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=grid.get((gx+i)+":"+(gy+j));if(!c)continue;
    for(const o of c){if(o===d)continue;const dx=d.x-o.x,dy=d.y-o.y,q=dx*dx+dy*dy;if(q>cell*cell||q===0)continue;const f=(cell*cell-q)/(cell*cell)*1.2*alpha;const s=Math.sqrt(q);d.vx+=dx/s*f;d.vy+=dy/s*f}}}
  for(const l of xl){if(!l.a.alive||!l.b.alive)continue;const dx=l.b.x-l.a.x,dy=l.b.y-l.a.y,s=Math.hypot(dx,dy)||1,f=(s-14*K)/s*.02*alpha;l.a.vx+=dx*f;l.a.vy+=dy*f;l.b.vx-=dx*f;l.b.vy-=dy*f}
  // keep the whole web balanced around the centre: the mass as a whole is pushed back from the side it leans to
  let gx=0,gy=0;for(const d of live){gx+=d.x-CX;gy+=d.y-CY}gx/=live.length;gy/=live.length;
  // fields push one another apart around the circle, so a field's place comes from the others, not from a fixed sector
  const fa=[];fieldOf.forEach(f=>{if(f.n)fa.push([f,Math.atan2(f.cy,f.cx)])});
  fa.forEach(p=>{p[0].push=0;fa.forEach(q=>{if(p===q)return;let d=p[1]-q[1];while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;p[0].push+=Math.sign(d)*Math.exp(-Math.abs(d)*3)*Math.sqrt(q[0].n)})});
  for(const d of live){const f=fieldOf.get(d.e.cat),dx=d.x-CX,dy=d.y-CY,s=Math.hypot(dx,dy)||1;
   d.vx-=gx*.03*alpha;d.vy-=gy*.03*alpha;
   if(f&&f.push){const k=f.push*.12*alpha;d.vx+=-dy/s*k;d.vy+=dx/s*k}}
  for(const d of live){const f=fieldOf.get(d.e.cat);if(f&&f.n>1){const m=Math.hypot(f.cx,f.cy)||1,tx=CX+f.cx/m*d.r,ty=CY+f.cy/m*d.r;d.vx+=(tx-d.x)*.0025*alpha;d.vy+=(ty-d.y)*.0025*alpha}
   d.vx*=.82;d.vy*=.82;d.x+=d.vx;d.y+=d.vy;
   const dx=d.x-CX,dy=d.y-CY,s=Math.hypot(dx,dy)||1;d.x=CX+dx/s*d.r;d.y=CY+dy/s*d.r}} // time fixes the radius
 const RM2=RM;let t0=performance.now(),hover=null,hoverHub=null,phase="grow",cyc=0,lastBorn=-1;
 // labels: each field's name sits outside the web at its records' mean angle, and moves with them
 function labels(){const out=[];fieldOf.forEach(f=>{if(!f.n)return;out.push({h:f.h,a:Math.atan2(f.cy,f.cx)})});
  out.sort((p,q)=>p.a-q.a);const fs=small?10:12;ctx.font=`700 ${fs}px ${FONT}`;const placed=[];
  for(const o of out){const x=CX+Math.cos(o.a)*(R+(small?10:16)),y=CY+Math.sin(o.a)*(R+(small?10:16));const left=Math.cos(o.a)<0;const t=catName(o.h.cat),c=" "+o.h.full.toLocaleString("en-US");
   const w=ctx.measureText(t).width+ctx.measureText(c).width;const bx=left?x-w:x,by=y-fs/2;
   if(placed.some(p=>bx<p.x+p.w+6&&bx+w+6>p.x&&by<p.y+fs+3&&by+fs+3>p.y))continue;if(bx<2||bx+w>W-2)continue;placed.push({x:bx,y:by,w});o.h.lr={x:bx,y:by,w,h:fs};
   const on=hoverHub===o.h||(hover&&hover.e.cat===o.h.cat);ctx.globalAlpha=hover&&!on?.35:1;ctx.textAlign="left";ctx.textBaseline="middle";ctx.fillStyle=INK;ctx.font=`700 ${fs}px ${FONT}`;const tw=ctx.measureText(t).width;ctx.fillText(t,bx,y);
   ctx.fillStyle=MUTE;ctx.font=`500 ${fs-1}px ${MONO}`;ctx.fillText(c,bx+tw,y);ctx.font=`700 ${fs}px ${FONT}`}
  ctx.globalAlpha=1}
 let skp=false;
 function draw(now){if(!RM2&&(skp=!skp)){if(NV.v)requestAnimationFrame(draw);else NV.wake=()=>requestAnimationFrame(draw);return} // phones: 30 fps
  let el=now-t0;
  if(RM2){order.forEach(d=>{if(!d.alive){d.alive=true;place(d)}});if(!NET.settled){for(let i=0;i<260;i++)tick(.6);NET.settled=true}phase="hold";el=GROW}
  else if(phase==="grow"){const k=Math.min(order.length-1,Math.floor(el/BIRTH));for(let i=lastBorn+1;i<=k;i++){const d=order[i];if(!d)continue;d.alive=true;d.born=now;place(d)}lastBorn=k;if(el>GROW+400){phase="hold";t0=now}}
  else if(phase==="hold"&&el>HOLD){phase="fade";t0=now}
  else if(phase==="fade"&&el>FADE){order.forEach(d=>{d.alive=false});lastBorn=-1;phase="grow";t0=now;cyc++;el=0}
  const fade=phase==="fade"?1-el/FADE:1;
  if(!RM2)tick(phase==="grow"?.9:.35);
  ctx.clearRect(0,0,W,H);
  // year rings
  ctx.lineWidth=1;ctx.strokeStyle=RULE;ctx.fillStyle=MUTE;ctx.font=`500 ${small?9:10}px ${MONO}`;ctx.textAlign="center";ctx.textBaseline="middle";
  const now_year=phase==="grow"&&!RM2?(order[Math.max(0,lastBorn)]||order[0]).year:Infinity;let ly=-1e9;
  for(const y of RINGS){if(y<YS[0]||y>YS[NY-1])continue;const r=RAD(y);ctx.globalAlpha=(y<=now_year?.9:.25)*fade;ctx.beginPath();ctx.arc(CX,CY,r,0,Math.PI*2);ctx.stroke();
   const yy=CY-r;if(Math.abs(yy-ly)>12){ly=yy;ctx.fillStyle=PAPER;ctx.fillRect(CX-18,yy-6,36,12);ctx.fillStyle=MUTE;ctx.fillText(y<0?`${-y} BCE`:String(y),CX,yy)}}
  if(DUST.length){const up=now_year;++dustFrame;if(dustYear!==up&&(dustYear===null||dustFrame%3===0)){paintDust(up,1);dustYear=up}ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=fade;ctx.drawImage(dustCv,0,0);ctx.restore()}
  // lines: grow from the older record to the newer one at birth, then carry grains in that direction
  const hl=hover?new Set(adj.get(hover)):null;
  ctx.lineWidth=1;
  // Without a hover every grown line (and every grain) shares one alpha, so they go out as one path each.
  const LA=.22*LDENSE+.04,GA=.35+.4*LDENSE,gr=small?1:1.3;let bl=null,bg=null;if(!hl){bl=new Path2D();bg=new Path2D()}
  for(const l of xl){if(!l.a.alive||!l.b.alive)continue;const age=now-l.b.born,g=RM2?1:Math.min(1,age/700);
   const mx=(l.a.x+l.b.x)/2,my=(l.a.y+l.b.y)/2,bx=CX+(mx-CX)*.86,by=CY+(my-CY)*.86;
   if(bl&&g>=1){bl.moveTo(l.a.x,l.a.y);bl.quadraticCurveTo(bx,by,l.b.x,l.b.y)}
   else{ctx.globalAlpha=(hl?(hl.has(l)?.9:.04*LDENSE):LA)*fade;ctx.strokeStyle=INK;ctx.beginPath();ctx.moveTo(l.a.x,l.a.y);
   if(g<1){const steps=16;for(let s=1;s<=steps*g;s++){const t=s/steps,u=1-t;ctx.lineTo(u*u*l.a.x+2*u*t*bx+t*t*l.b.x,u*u*l.a.y+2*u*t*by+t*t*l.b.y)}}
   else ctx.quadraticCurveTo(bx,by,l.b.x,l.b.y);ctx.stroke()}
   if(!RM2&&g>=1){const len=Math.hypot(l.b.x-l.a.x,l.b.y-l.a.y)+1,sp=40/len;const t=((now/1000)*sp+hash(l.source+l.target))%1,u=1-t,gx=u*u*l.a.x+2*u*t*bx+t*t*l.b.x,gy=u*u*l.a.y+2*u*t*by+t*t*l.b.y;
    if(bg){bg.moveTo(gx+gr,gy);bg.arc(gx,gy,gr,0,Math.PI*2)}
    else{ctx.globalAlpha=(hl.has(l)?1:.08)*fade;ctx.fillStyle=INK;ctx.beginPath();ctx.arc(gx,gy,gr,0,Math.PI*2);ctx.fill()}}}
  if(bl){ctx.globalAlpha=LA*fade;ctx.strokeStyle=INK;ctx.stroke(bl);ctx.globalAlpha=GA*fade;ctx.fillStyle=INK;ctx.fill(bg)}
  // records
  const bd=hover?null:new Path2D(),r0=((small?1.1:1.3)+(small?.5:.8)*DENSE)*Math.sqrt(K);
  for(const d of order){if(!d.alive)continue;const age=now-d.born,pulse=RM2?0:Math.max(0,1-age/900);
   const on=hover===d||(hl&&adj.get(d).some(l=>hl.has(l)));const rr=r0+(on?1.4:0);
   if(bd){bd.moveTo(d.x+rr,d.y);bd.arc(d.x,d.y,rr,0,Math.PI*2)}else{ctx.globalAlpha=(hover&&!on?.25:1)*fade;ctx.fillStyle=INK;ctx.beginPath();ctx.arc(d.x,d.y,rr,0,Math.PI*2);ctx.fill()}
   if(pulse>0){ctx.globalAlpha=pulse*.6*DENSE*fade;ctx.strokeStyle=INK;ctx.beginPath();ctx.arc(d.x,d.y,rr+10*(1-pulse),0,Math.PI*2);ctx.stroke()}}
  if(bd){ctx.globalAlpha=fade;ctx.fillStyle=INK;ctx.fill(bd)}
  ctx.globalAlpha=fade;labels();
  // current year at the centre while growing
  if(phase==="grow"&&!RM2&&lastBorn>=0){const y=order[lastBorn].year;ctx.globalAlpha=1;ctx.fillStyle=INK;ctx.font=`700 ${small?11:13}px ${MONO}`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(y<0?`${-y} BCE`:String(y),CX,CY)}
  ctx.globalAlpha=1;
  if(!RM2){if(NV.v)requestAnimationFrame(draw);else NV.wake=()=>requestAnimationFrame(draw)}
 }
 requestAnimationFrame(draw);
 function pick(ev){const r=cv.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;let best=null,bd=110;for(const n of ents){if(!n.alive)continue;const d=(n.x-x)**2+(n.y-y)**2;if(d<bd){bd=d;best=n}}
  let hub=null;if(!best){for(const h of hubs)if(h.lr&&x>=h.lr.x&&x<=h.lr.x+h.lr.w&&y>=h.lr.y-2&&y<=h.lr.y+h.lr.h+2)hub=h}
  return [best,hub,x,y]}
 // Preview card instead of a jump: image (the source page's lead image), year, name, summary and the source's domain, like a link preview.
 const card=document.createElement("div");card.className="net-card";card.hidden=true;box.appendChild(card);let pinned=null;
 const dom=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return ""}};
 function showCard(n,x,y,pin){const e=n.e,t=L(),fb=isFallback(e)?' dir="ltr" lang="en"':"";
  card.innerHTML=`${e.img?`<img src="${esc(e.img.src)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">`:""}<div class="nc-b"><p class="nc-m"><span class="y">${esc(fmtYear(e))}</span> · ${esc(catName(e.cat))}</p><p class="nc-t"${fb}>${esc(nameOf(e))}</p><p class="nc-s"${fb}>${esc(sumOf(e))}</p><p class="nc-d">${pin?`<a href="${esc(e.src)}" target="_blank" rel="noopener">${esc(dom(e.src))} ↗</a>`:esc(dom(e.src))}${e.img?`<span class="nc-c">${isOg(e.img)?`${t.ogL}: ${esc(e.img.by||dom(e.img.page))}`:`${t.imgL}: ${esc(e.img.by||"—")} / ${esc(e.img.lic)}`}</span>`:""}</p></div>`;
  if(pin&&typeof wGo==="function"){const b=document.createElement("button");b.type="button";b.className="textbtn nc-w";b.textContent=t.wFrom;b.onclick=ev=>{ev.stopPropagation();wGo(e);$("explore").scrollIntoView({block:"start",behavior:RM?"auto":"smooth"})};card.querySelector(".nc-b").appendChild(b)}
  card.classList.toggle("pin",!!pin);card.hidden=false;const cw=card.offsetWidth,ch=card.offsetHeight;
  let lx=x+16;if(lx+cw>W-4)lx=x-16-cw;lx=Math.max(4,lx);let ly=y-ch/2;ly=Math.max(4,Math.min(H-ch-4,ly));card.style.left=lx+"px";card.style.top=ly+"px"}
 cv.addEventListener("pointermove",ev=>{const [n,h,x,y]=pick(ev);if(!pinned){hover=n;hoverHub=h}cv.style.cursor=n?"pointer":"default";
  if(!pinned){if(n){tip.hidden=true;showCard(n,n.x,n.y,false)}else{card.hidden=true;if(h){tip.hidden=false;tip.textContent=`${catName(h.cat)} · ${h.full.toLocaleString("en-US")}`;tip.style.left=Math.max(4,Math.min(x+12,W-tip.offsetWidth-4))+"px";tip.style.top=(y+14)+"px"}else tip.hidden=true}}
  if(RM2)requestAnimationFrame(draw)});
 cv.addEventListener("pointerleave",()=>{if(!pinned){hover=null;hoverHub=null;card.hidden=true}tip.hidden=true;if(RM2)requestAnimationFrame(draw)});
 // click (or tap) pins the card so its source link can be used; clicking elsewhere lets it go
 cv.addEventListener("click",ev=>{const [n]=pick(ev);if(n){pinned=n;hover=n;hoverHub=null;tip.hidden=true;showCard(n,n.x,n.y,true)}else{pinned=null;hover=null;card.hidden=true}if(RM2)requestAnimationFrame(draw)});
 document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&pinned){pinned=null;hover=null;card.hidden=true}});
 let rt,rw0=innerWidth;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{if(innerWidth===rw0)return;rw0=innerWidth;layout();dustYear=null;ents.forEach(d=>{if(d.alive){const a=Math.atan2(d.y-CY,d.x-CX);d.x=CX+Math.cos(a)*d.r;d.y=CY+Math.sin(a)*d.r}});if(RM2)requestAnimationFrame(draw)},150)});
 const PLOT=(typeof DBSTATS!=="undefined"&&DBSTATS&&DBSTATS.plottable)||0;
 const LINKED=(typeof DBSTATS!=="undefined"&&DBSTATS&&DBSTATS.linked)||0,HASREL=typeof RELS!=="undefined"&&Array.isArray(RELS)&&RELS.length>0;
 NET.caption=()=>(DUST.length?L().dustNote(n(DUST.length))+" ":"")+(PLOT&&PLOT>E.length?(HASREL&&LINKED?L().netSampleL(n(PLOT),n(LINKED),n(E.length)):L().netSample(n(PLOT),n(E.length)))+" ":SAMPLED?sampleNote()+" ":"")+L().netCap(n(E.length),CATS.length,n(xl.length),HASREL);
 $("net-cap").textContent=NET.caption();
}
