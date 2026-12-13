/* BUNON Admin — application.
   Plain JavaScript, no build step. State lives in `S` (see data.js for its shape).
   With Supabase keys in .env, /admin/backend.js signs the admin in, loads S from the
   database and passes an API object `B` to BUNON_START(); without keys it runs as a local demo. */
{
let B=null; /* backend API (null = demo mode) */
const K='bunon-admin-v2';
const TK='bunon-admin-theme';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const tk=n=>'৳'+Math.round(+n||0).toLocaleString('en-IN');
const bnd=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const fdate=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const ftime=d=>new Date(d).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const icon=id=>`<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const initials=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();

function load(){try{const v=JSON.parse(localStorage.getItem(K)||'null');if(v&&v.orders&&v.products&&v.popup)return v}catch(e){}return null}
let S=load()||seed();
let snap=clone(S);
const ui={route:'overview',range:30,rf:'',rt:'',topCat:'all',ost:'all',q:'',from:'',to:'',cq:'',pq:'',pcat:'all',pcoll:'all',psq:'',homeTab:'hero',slide:0,heroIdx:0,heroPlay:true,tick:0,plang:'en',ftab:'contact',page:'shipping',otab:'coupon',popIdx:0,drawer:null,dirty:false,theme:'system'};
try{ui.theme=localStorage.getItem(TK)||'system'}catch(e){}
const ST={new:'নতুন',confirmed:'কনফার্মড',shipped:'শিপড',completed:'সম্পন্ন',cancelled:'বাতিল'};
const NEXT={new:['confirmed','কনফার্ম করুন'],confirmed:['shipped','শিপড করুন'],shipped:['completed','সম্পন্ন করুন']};
const NAV=[['বিক্রি',[['overview','ওভারভিউ','home'],['orders','অর্ডার','ord'],['customers','কাস্টমার','cus']]],['ক্যাটালগ',[['products','প্রোডাক্ট','prd'],['categories','ক্যাটাগরি','cat'],['collections','কালেকশন','col'],['filters','ফিল্টার','fil']]],['ওয়েবসাইট কন্টেন্ট',[['homepage','হোম পেজ','hp'],['story','আমাদের গল্প','sto'],['footer','ফুটার, সোশ্যাল ও পেজ','foo']]],['মার্কেটিং',[['offers','অফার, প্রোমো ও পপআপ','off']]],['সেটিংস',[['delivery','ডেলিভারি ও পেমেন্ট','del'],['notifications','অর্ডার নোটিফিকেশন','bel'],['account','প্রোফাইল ও অ্যাকাউন্ট','usr']]]];
const TITLES=Object.fromEntries(NAV.flatMap(g=>g[1]).map(r=>[r[0],r[1]]));
const TSUB={overview:'এক নজরে বিক্রি, অর্ডার ও স্টক',orders:'সব অর্ডার, স্ট্যাটাস ও ম্যানুয়াল কমপ্লিশন',customers:'অর্ডার থেকে স্বয়ংক্রিয়ভাবে সংরক্ষিত কাস্টমার',products:'দাম, ছবি, রঙ, সাইজ ও স্টক',categories:'শপের ক্যাটাগরি ও “শীঘ্রই আসছে”',collections:'হোম ও কালেকশন পেজের সংগ্রহ',filters:'শপ পেজের বাম পাশের ফিল্টার',homepage:'হিরো, ক্যাম্পেইন, সুবিধা ও সেকশন',story:'Our Story পেজ ও হোমের গল্প',footer:'যোগাযোগ, সোশ্যাল, চ্যাট ও পলিসি পেজ',offers:'প্রোমো কোড, ব্যানার, ফ্ল্যাশ সেল ও ওয়েবসাইট পপআপ',delivery:'ডেলিভারি চার্জ, পেমেন্ট ও সার্ভিস তথ্য',notifications:'নতুন অর্ডারের ইমেইল',account:'আপনার প্রোফাইল, টিম ও ডেটা'};
const NETS={Facebook:{t:'url',ph:'https://facebook.com/yourpage',c:'#1877f2'},Instagram:{t:'url',ph:'https://instagram.com/yourbrand',c:'#c13584'},YouTube:{t:'url',ph:'https://youtube.com/@yourchannel',c:'#ff0000'},LinkedIn:{t:'url',ph:'https://linkedin.com/company/yourbrand',c:'#0a66c2'},TikTok:{t:'url',ph:'https://tiktok.com/@yourbrand',c:'#111'},'X (Twitter)':{t:'url',ph:'https://x.com/yourbrand',c:'#111'},Pinterest:{t:'url',ph:'https://pinterest.com/yourbrand',c:'#e60023'},WhatsApp:{t:'tel',ph:'8801XXXXXXXXX',c:'#25d366',lbl:'WhatsApp নম্বর',link:v=>'https://wa.me/'+String(v).replace(/\D/g,'')},Messenger:{t:'text',ph:'facebook পেজের ইউজারনেম',c:'#0866ff',lbl:'Messenger ইউজারনেম',link:v=>'https://m.me/'+v},Telegram:{t:'text',ph:'ইউজারনেম',c:'#229ed9',link:v=>'https://t.me/'+v},Viber:{t:'tel',ph:'8801XXXXXXXXX',c:'#7360f2',lbl:'Viber নম্বর',link:v=>'viber://chat?number=%2B'+String(v).replace(/\D/g,'')},Phone:{t:'tel',ph:'+880 1XXX-XXXXXX',c:'#183b32',lbl:'ফোন নম্বর',link:v=>'tel:'+String(v).replace(/[^\d+]/g,'')}};

/* ---------------- theme ---------------- */
function applyTheme(){const r=document.documentElement;if(ui.theme==='system')r.removeAttribute('data-theme');else r.dataset.theme=ui.theme}
const isDark=()=>ui.theme==='dark'||(ui.theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
function setTheme(t){ui.theme=t;try{localStorage.setItem(TK,t)}catch(e){}applyTheme();renderTop()}

/* ---------------- bound-field helpers ---------------- */
const get=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],S);
const setP=(p,v)=>{const ks=p.split('.');const l=ks.pop();const o=ks.reduce((o,k)=>o[k],S);o[l]=v};
const hint=h=>h?`<em>${h}</em>`:'';
const inp=(label,p,o={})=>`<label class="f"><span>${label}</span><input type="${o.t||'text'}" data-b="${p}" id="${o.id||'f-'+p}" value="${esc(get(p))}" ${o.ph?`placeholder="${esc(o.ph)}"`:''} ${o.min!=null?`min="${o.min}"`:''} ${o.rr?'data-rr':''}>${hint(o.h)}</label>`;
const bi=(label,p,o={})=>`<div class="bi">${['en','bn'].map(l=>o.ta?`<label class="f"><span data-l="${l==='en'?'EN':'বাংলা'}">${label}</span><textarea data-b="${p}_${l}" id="f-${p}_${l}" rows="${o.rows||3}">${esc(get(p+'_'+l))}</textarea></label>`:`<label class="f"><span data-l="${l==='en'?'EN':'বাংলা'}">${label}</span><input type="text" data-b="${p}_${l}" id="f-${p}_${l}" value="${esc(get(p+'_'+l))}"></label>`).join('')}</div>`;
const sel=(label,p,opts,o={})=>`<label class="f"><span>${label}</span><select data-b="${p}" id="f-${p}">${opts.map(([v,l])=>`<option value="${esc(v)}" ${String(get(p))===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select>${hint(o.h)}</label>`;
const tog=(label,p,sm='')=>`<div class="tg"><div><b>${label}</b>${sm?`<small>${sm}</small>`:''}</div><label class="sw"><input type="checkbox" data-b="${p}" id="f-${p}" ${get(p)?'checked':''} aria-label="${esc(label)}"><i></i></label></div>`;
const pic=(im,o={})=>{im=im||{};const t=im.tone||'#d8cfc2';const media=im.src?(im.video?`<video src="${esc(im.src)}" muted autoplay loop playsinline></video>`:`<img src="${esc(im.src)}" alt="">`):`<svg aria-hidden="true"><use href="#pj"/></svg>`;
 return `<div class="pic ${im.scene&&!im.src?'scene':''} ${o.c||''}" style="--t:${esc(t)}" ${o.a?`data-a="${o.a}" data-x="${esc(o.x)}"`:''}>${media}${o.tag?`<span class="tag ${o.tb?'b':''}">${esc(o.tag)}</span>`:''}${o.cap!==false&&(im.label||im.name)?`<span class="cap">${im.video?'▶ ':''}${esc(im.name||im.label)}</span>`:''}</div>`};
const upl=(p,label='আপলোড',accept='image/*')=>`<label class="btn s upl">${icon('up')}${label}<input type="file" accept="${accept}" data-img="${p}"></label>`;
const imgField=(label,p,o={})=>`<div class="f"><span>${label}</span>${pic(get(p),{c:o.c||'w'})}<div class="row" style="margin-top:8px">${upl(p,'ছবি পরিবর্তন',o.accept)}${o.h?`<em>${o.h}</em>`:''}</div></div>`;
const L=(o,k)=>o[k+'_'+ui.plang]||o[k+'_en']||'';
const prod=id=>S.products.find(p=>p.id===id);
const catOf=id=>S.categories.find(c=>c.id===id);
const stockOf=p=>Object.values(p.stock||{}).reduce((a,b)=>a+(+b||0),0);
const stockPill=p=>{const n=stockOf(p);return n<=0?'<span class="pill out">স্টক শেষ</span>':Object.values(p.stock).some(v=>v!==''&&+v<=S.settings.lowStock)?`<span class="pill low">কম স্টক · ${n}</span>`:`<span class="pill instock">স্টকে আছে · ${n}</span>`};
const promoState=p=>{const n=Date.now();if(!p.active)return['off','বন্ধ'];if(n<new Date(p.start))return['sched','নির্ধারিত'];if(p.end&&n>new Date(p.end))return['exp','মেয়াদোত্তীর্ণ'];return['live','চালু']};
const live=o=>o.status!=='cancelled';
const segB=(act,cur,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button data-a="${act}" data-x="${v}" class="${String(cur)===String(v)?'on':''}">${l}</button>`).join('')}</div>`;
const mv=(arr,i,d)=>{const j=i+d;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]]};
const ordBtns=(act,x)=>`<div class="ord"><button data-a="${act}" data-x="${x},-1" aria-label="উপরে">▲</button><button data-a="${act}" data-x="${x},1" aria-label="নিচে">▼</button></div>`;
const chead=(t,p,act='')=>`<div class="chead"><div><h3>${t}</h3>${p?`<p>${p}</p>`:''}</div>${act}</div>`;
const prevHead=(t,extra='')=>`<div class="prevh"><span class="row" style="gap:10px"><span class="dots3"><i></i><i></i><i></i></span><b>${t}</b></span>${extra}</div>`;
const plangSeg=()=>segB('plang',ui.plang,[['en','EN'],['bn','বাংলা']]);

/* ---------------- date range ---------------- */
function bounds(){const n=new Date();let from,to=new Date(n.getFullYear(),n.getMonth(),n.getDate(),23,59,59);
 if(ui.range==='custom'&&ui.rf&&ui.rt&&ui.rf<=ui.rt){from=new Date(ui.rf+'T00:00:00');to=new Date(ui.rt+'T23:59:59')}
 else{const R=ui.range==='custom'?30:+ui.range;from=new Date(n.getFullYear(),n.getMonth(),n.getDate()-(R-1))}
 const days=Math.max(1,Math.round((to-from)/DAY));return{from,to,days}}
const inB=(o,b)=>{const t=new Date(o.date);return t>=b.from&&t<=b.to};

/* ================= VIEWS ================= */
const V={};
V.overview=()=>{
 const b=bounds();const pb={from:new Date(b.from-b.days*DAY),to:new Date(b.from-1)};
 const inR=S.orders.filter(o=>inB(o,b)&&live(o)),prev=S.orders.filter(o=>inB(o,pb)&&live(o));
 const rev=inR.reduce((a,o)=>a+o.total,0),prevRev=prev.reduce((a,o)=>a+o.total,0);
 const today=localDay(new Date());const tO=S.orders.filter(o=>localDay(o.date)===today&&live(o));
 const pend=S.orders.filter(o=>o.status==='new'||o.status==='confirmed').length;
 const ch=prevRev?Math.round((rev-prevRev)/prevRev*100):0;
 const pc={},cc={};inR.forEach(o=>o.items.forEach(i=>{const p=prod(i.pid);const cat=p?.cat||'other';if(ui.topCat==='all'||cat===ui.topCat){const r=pc[i.pid]||(pc[i.pid]={v:0,q:0});r.v+=i.qty*i.price;r.q+=i.qty}cc[cat]=(cc[cat]||0)+i.qty*i.price}));
 const top=Object.entries(pc).sort((a,b)=>b[1].v-a[1].v).slice(0,6);const mx=top[0]?.[1].v||1;
 const cats=Object.entries(cc).sort((a,b)=>b[1]-a[1]);const cmx=cats[0]?.[1]||1;
 const low=S.products.filter(p=>Object.values(p.stock).some(v=>v!==''&&+v<=S.settings.lowStock)).slice(0,6);
 const lbl=ui.range==='custom'&&ui.rf&&ui.rt?`${fdate(b.from)} – ${fdate(b.to)}`:`গত ${ui.range==='custom'?30:ui.range} দিন`;
 return `<div class="row between mb"><p class="sub" style="margin:0">স্বাগতম, ${esc(S.profile.name)}! আজ ${fdate(new Date())}।</p><div class="row">${segB('range',ui.range,[[7,'৭ দিন'],[30,'৩০ দিন'],[90,'৯০ দিন'],['custom','কাস্টম তারিখ']])}${ui.range==='custom'?`<input type="date" id="rf" data-u="rf" value="${esc(ui.rf)}" style="width:auto" aria-label="শুরুর তারিখ"><span class="muted">–</span><input type="date" id="rt" data-u="rt" value="${esc(ui.rt)}" style="width:auto" aria-label="শেষ তারিখ">`:''}</div></div>
 <div class="grid g4">
  <div class="card kpi"><span class="ic">${icon('cash')}</span><span>আজকের বিক্রি</span><strong>${tk(tO.reduce((a,o)=>a+o.total,0))}</strong><small>${tO.length} টি অর্ডার আজ</small></div>
  <div class="card kpi"><span class="ic">${icon('trend')}</span><span>বিক্রি · ${lbl}</span><strong>${tk(rev)}</strong><small><b style="color:${ch<0?'var(--err)':'var(--ok)'}">${ch>=0?'▲':'▼'} ${Math.abs(ch)}%</b> আগের সমান সময়ের তুলনায়</small></div>
  <div class="card kpi"><span class="ic">${icon('ord')}</span><span>অর্ডার · গড় মূল্য</span><strong>${inR.length} · ${tk(inR.length?rev/inR.length:0)}</strong><small>বাতিল অর্ডার বাদে</small></div>
  <div class="card kpi"><span class="ic">${icon('clock')}</span><span>অপেক্ষমাণ অর্ডার</span><strong>${pend}</strong><small><a href="#orders" data-a="ostGo">নতুন ও কনফার্মড দেখুন →</a></small></div>
 </div>
 <div class="split mt">
  <div class="card">${chead('তারিখ অনুযায়ী বিক্রি',`${lbl} · প্রতিদিনের অর্ডারের টাকা (বাতিল বাদে)। বারের উপর মাউস রাখলে বিস্তারিত।`)}<div class="fig" id="chart"></div></div>
  <div class="card">${chead('সর্বাধিক বিক্রিত প্রোডাক্ট',lbl+' · বিক্রির টাকার হিসাবে',`<select data-u="topCat" id="topCat" style="width:auto"><option value="all">সব ক্যাটাগরি</option>${S.categories.map(c=>`<option value="${c.id}" ${ui.topCat===c.id?'selected':''}>${esc(c.bn)}</option>`).join('')}</select>`)}
   ${top.map(([id,r])=>{const p=prod(id);return `<div class="hbar"><span><em>${esc(p?.name_en||id)}</em><span class="tag">${esc(catOf(p?.cat)?.bn||'—')}</span></span><b class="num">${tk(r.v)} <small class="muted" style="font-weight:500">· ${r.q} পিস</small></b><i><b style="width:${r.v/mx*100}%"></b></i></div>`}).join('')||'<p class="empty">এই সময়ে এই ক্যাটাগরিতে কোনো বিক্রি নেই</p>'}
  </div>
 </div>
 <div class="grid g2 mt">
  <div class="card">${chead('ক্যাটাগরি অনুযায়ী বিক্রি','নতুন ক্যাটাগরি (শার্ট, পোলো…) লাইভ হলে এখানে নিজে থেকেই যোগ হবে')}${cats.map(([c,v])=>`<div class="hbar"><span><em>${esc(catOf(c)?.bn||c)} · ${esc(catOf(c)?.en||'')}</em></span><b class="num">${tk(v)}</b><i><b style="width:${v/cmx*100}%;background:var(--brass)"></b></i></div>`).join('')||'<p class="empty">কোনো বিক্রি নেই</p>'}</div>
  <div class="card">${chead('কম স্টকের সতর্কতা',`যেসব সাইজে ${S.settings.lowStock} পিস বা কম আছে`,`<a class="btn s" href="#products">প্রোডাক্ট</a>`)}${low.map(p=>`<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>${esc(p.name_en)}</span><span class="muted nw" style="font-size:13px">${Object.entries(p.stock).filter(([,v])=>v!==''&&+v<=S.settings.lowStock).map(([k,v])=>`${k}: <b style="color:${+v===0?'var(--err)':'var(--warn)'}">${v}</b>`).join(' · ')}</span></div>`).join('')||'<p class="empty">সব সাইজে পর্যাপ্ত স্টক আছে</p>'}</div>
 </div>
 <div class="card mt">${chead('সাম্প্রতিক অর্ডার','',`<a class="btn s" href="#orders">সব অর্ডার</a>`)}${orderTable(S.orders.slice(0,6))}</div>`;
};
function drawChart(){
 const el=$('#chart');if(!el)return;
 const draw=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W)return;const b=bounds();const days=[];
  for(let d=new Date(b.from);d<=b.to;d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1))days.push({k:localDay(d),d:new Date(d),v:0,c:0});
  const m=Object.fromEntries(days.map(d=>[d.k,d]));S.orders.filter(live).forEach(o=>{const x=m[localDay(o.date)];if(x){x.v+=o.total;x.c++}});
  const max=Math.max(1,...days.map(d=>d.v));const step=Math.pow(10,Math.floor(Math.log10(max)));const top=Math.ceil(max/step)*step;
  const pl=W<520?36:56,pb=26,pt=10,cw=W-pl-8,chh=H-pb-pt,bw=cw/days.length;
  let s=[0,.5,1].map(t=>{const y=pt+chh-t*chh;return `<line x1="${pl}" x2="${W-8}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".1"/><text x="${pl-8}" y="${y+4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".55">${t*top>=1000?Math.round(t*top/1000)+'k':Math.round(t*top)}</text>`}).join('');
  const every=Math.ceil(days.length/(W<520?4:8));const tdy=localDay(new Date());
  s+=days.map((d,i)=>{const h=d.v/top*chh;const x=pl+i*bw;return `<g><rect x="${x+bw*.16}" y="${pt+chh-h}" width="${Math.max(1,bw*.68)}" height="${Math.max(h,d.v?2:0)}" rx="${Math.min(4,bw*.22)}" fill="${d.k===tdy?'#b59a70':'var(--acc)'}"><title>${fdate(d.d)}: ${tk(d.v)} · ${d.c} অর্ডার</title></rect>${i%every===0?`<text x="${x+bw/2}" y="${H-8}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".55">${d.d.toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</text>`:''}</g>`}).join('');
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="দৈনিক বিক্রির চার্ট" style="color:var(--ink)">${s}</svg>`};
 if(window.__ro)window.__ro.disconnect();window.__ro=new ResizeObserver(draw);window.__ro.observe(el);draw();
}
const actCell=o=>`<td class="act">${NEXT[o.status]?`<button class="btn s ${o.status==='shipped'?'ok':''}" data-a="ostat" data-x="${o.id},${NEXT[o.status][0]}">${o.status==='shipped'?'✓ ':''}${NEXT[o.status][1]}</button>`:''}<button class="btn s" data-a="omenu" data-x="${o.id}" aria-label="আরও অ্যাকশন">অ্যাকশন ▾</button></td>`;
const orderTable=list=>list.length?`<div class="tw"><table class="stack"><thead><tr><th>অর্ডার</th><th>তারিখ</th><th>কাস্টমার</th><th>এলাকা</th><th>আইটেম</th><th class="num">মোট</th><th>স্ট্যাটাস</th><th class="num">অ্যাকশন</th></tr></thead><tbody>${list.map(o=>`<tr class="cl" data-a="order" data-x="${o.id}" tabindex="0"><td><b>${o.id}</b><small>${o.promo?'কোড: '+esc(o.promo):'ক্যাশ অন ডেলিভারি'}</small></td><td class="nw">${fdate(o.date)}<small>${ftime(o.date)}</small></td><td>${esc(o.name)}<small>${esc(o.phone)}</small></td><td>${esc(o.district)}<small>${o.zone==='inside'?'ঢাকার ভিতরে':'ঢাকার বাইরে'}</small></td><td>${o.items.reduce((a,i)=>a+i.qty,0)} টি</td><td class="num"><b>${tk(o.total)}</b></td><td><span class="pill ${o.status}">${ST[o.status]}</span></td>${actCell(o)}</tr>`).join('')}</tbody></table></div>`:'<div class="empty card">কোনো অর্ডার পাওয়া যায়নি</div>';
V.orders=()=>{
 const q=ui.q.trim().toLowerCase();
 let list=S.orders.filter(o=>(ui.ost==='all'||o.status===ui.ost||(ui.ost==='pending'&&(o.status==='new'||o.status==='confirmed')))&&(!q||[o.id,o.name,o.phone,o.email,o.district].join(' ').toLowerCase().includes(q)));
 if(ui.from)list=list.filter(o=>localDay(o.date)>=ui.from);if(ui.to)list=list.filter(o=>localDay(o.date)<=ui.to);
 const cnt=k=>S.orders.filter(o=>k==='all'||o.status===k).length;
 const sum=list.filter(live).reduce((a,o)=>a+o.total,0);
 return `<div class="note i mb">কাস্টমার চেকআউটে <b>“Review order → Confirm”</b> দিলেই অর্ডার এখানে <b>“নতুন”</b> হিসেবে চলে আসবে। পেমেন্ট গেটওয়ে এখনো যুক্ত নয়, তাই <b>ডেলিভারি দিয়ে টাকা বুঝে পাওয়ার পর আপনি নিজে “সম্পন্ন” করবেন</b>। প্রতিটি সারির <b>অ্যাকশন</b> বাটন থেকে স্ট্যাটাস বদলান।</div>
 <div class="row between mb">${segB('ost',ui.ost,[['all','সব ('+cnt('all')+')'],['new','নতুন ('+cnt('new')+')'],['confirmed','কনফার্মড ('+cnt('confirmed')+')'],['shipped','শিপড ('+cnt('shipped')+')'],['completed','সম্পন্ন ('+cnt('completed')+')'],['cancelled','বাতিল ('+cnt('cancelled')+')']])}</div>
 <div class="row mb"><div style="flex:1 1 240px"><input type="search" id="oq" data-u="q" value="${esc(ui.q)}" placeholder="অর্ডার নং, নাম, ফোন বা জেলা দিয়ে খুঁজুন"></div>
  <label class="row nw" style="gap:6px;font-size:13px">থেকে <input type="date" id="ofrom" data-u="from" value="${esc(ui.from)}" style="width:auto"></label>
  <label class="row nw" style="gap:6px;font-size:13px">পর্যন্ত <input type="date" id="oto" data-u="to" value="${esc(ui.to)}" style="width:auto"></label>
  <button class="btn s" data-a="csv">${icon('dl')}CSV এক্সপোর্ট</button></div>
 <p class="sub">${list.length} টি অর্ডার · মোট ${tk(sum)} (বাতিল বাদে)</p>${orderTable(list)}`;
};
const step=['new','confirmed','shipped','completed'];
function orderDrawer(id){const o=S.orders.find(x=>x.id===id);if(!o)return{title:'',body:''};
 const k=step.indexOf(o.status);const nx=NEXT[o.status];
 return{title:'অর্ডার '+o.id,body:`<div class="row between mb"><span class="pill ${o.status}">${ST[o.status]}</span><span class="muted" style="font-size:13px">${fdate(o.date)}, ${ftime(o.date)}</span></div>
 ${o.status==='cancelled'?'<div class="note mb">এই অর্ডারটি বাতিল করা হয়েছে।</div>':`<div class="stepper">${step.map((s,i)=>`<div class="${i<=k?'d':''}">${ST[s]}</div>`).join('')}</div>`}
 <div class="grid g2"><div class="card"><h3 style="font-size:19px">কাস্টমারের তথ্য</h3><dl class="kv mt"><dt>নাম</dt><dd>${esc(o.name)}</dd><dt>ফোন</dt><dd>${esc(o.phone)}</dd><dt>ইমেইল</dt><dd>${esc(o.email||'—')}</dd><dt>জেলা / এলাকা</dt><dd>${esc(o.district)}, ${esc(o.area)}</dd><dt>ঠিকানা</dt><dd>${esc(o.address)}</dd><dt>নোট</dt><dd>${esc(o.notes||'—')}</dd></dl></div>
 <div class="card"><h3 style="font-size:19px">ডেলিভারি ও পেমেন্ট</h3><dl class="kv mt"><dt>ডেলিভারি</dt><dd>${o.method==='express'?'এক্সপ্রেস':'স্ট্যান্ডার্ড'} · ${o.zone==='inside'?'ঢাকার ভিতরে':'ঢাকার বাইরে'}</dd><dt>পেমেন্ট</dt><dd>ক্যাশ অন ডেলিভারি</dd><dt>প্রোমো কোড</dt><dd>${esc(o.promo||'—')}</dd><dt>টাকা</dt><dd>${o.status==='completed'?'<span class="pill completed">বুঝে পাওয়া</span>':'<span class="pill new">ডেলিভারিতে সংগ্রহ হবে</span>'}</dd></dl></div></div>
 <div class="card mt"><h3 style="font-size:19px">আইটেম</h3>${o.items.map(i=>{const p=prod(i.pid);return `<div class="li" style="margin:10px 0 0;grid-template-columns:56px minmax(0,1fr) auto;box-shadow:none"><div>${pic(p?.images[0],{cap:false})}</div><div><h4>${esc(i.name)}</h4><p>সাইজ ${esc(i.size)} · ${esc(i.color)} · ${i.qty} × ${tk(i.price)}</p></div><b class="num">${tk(i.qty*i.price)}</b></div>`}).join('')}
 <table class="sumt mt"><tbody><tr><td>সাবটোটাল</td><td class="num">${tk(o.sub)}</td></tr>${o.promoD?`<tr><td>প্রোমো (${esc(o.promo)})</td><td class="num">−${tk(o.promoD)}</td></tr>`:''}${o.bundleD?`<tr><td>বান্ডেল ছাড়</td><td class="num">−${tk(o.bundleD)}</td></tr>`:''}<tr><td>ডেলিভারি চার্জ</td><td class="num">${o.fee?tk(o.fee):'ফ্রি'}</td></tr><tr class="t"><td>সর্বমোট</td><td class="num">${tk(o.total)}</td></tr></tbody></table></div>
 <div class="card mt"><h3 style="font-size:19px">টাইমলাইন</h3>${o.history.slice().reverse().map(h=>`<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="pill ${h.s}">${ST[h.s]}</span><span class="muted" style="font-size:13px">${fdate(h.t)}, ${ftime(h.t)}</span></div>`).join('')}
 ${S.notify.connected&&S.notify.onNew?`<p class="muted" style="font-size:13px;margin:10px 0 0">✉️ নতুন অর্ডারের ইমেইল পাঠানো হয়েছে ${esc(S.notify.email)} ঠিকানায়</p>`:''}</div>`,
 foot:`${o.status!=='completed'&&o.status!=='cancelled'?`<button class="btn d" data-a="ostat" data-x="${o.id},cancelled" data-confirm>অর্ডার বাতিল</button>`:''}${o.status==='completed'||o.status==='cancelled'?`<button class="btn" data-a="ostat" data-x="${o.id},${o.status==='completed'?'shipped':'new'}">স্ট্যাটাস ফিরিয়ে নিন</button>`:''}<span style="flex:1"></span>${nx?`<button class="btn ${nx[0]==='completed'?'ok':'p'}" data-a="ostat" data-x="${o.id},${nx[0]}">${nx[0]==='completed'?'✓ ':''}${nx[1]}</button>`:''}${o.status==='confirmed'||o.status==='new'?`<button class="btn ok" data-a="ostat" data-x="${o.id},completed">✓ সরাসরি সম্পন্ন</button>`:''}`}}
/* customers — built from orders, so every checkout saves the customer automatically */
function customers(){const m={};S.orders.slice().reverse().forEach(o=>{const c=m[o.phone]||(m[o.phone]={name:o.name,phone:o.phone,email:'',district:o.district,n:0,spend:0,last:o.date,first:o.date,addrs:{},orders:[]});
 c.n++;c.orders.unshift(o);if(live(o))c.spend+=o.total;if(o.date>c.last){c.last=o.date;c.name=o.name;c.district=o.district}if(o.email)c.email=o.email;
 const a=`${o.address}|${o.area}|${o.district}`;c.addrs[a]=(c.addrs[a]||0)+1;c.lastAddr=o.address+', '+o.district});return m}
V.customers=()=>{const m=customers();const all=Object.values(m);
 const q=ui.cq.trim().toLowerCase();const list=all.filter(c=>!q||[c.name,c.phone,c.email,c.district,c.lastAddr].join(' ').toLowerCase().includes(q)).sort((a,b)=>b.spend-a.spend);
 return `<div class="grid g3 mb"><div class="card kpi"><span class="ic">${icon('cus')}</span><span>মোট কাস্টমার</span><strong>${all.length}</strong><small>প্রতিটি অর্ডার থেকে স্বয়ংক্রিয়ভাবে সংরক্ষিত</small></div><div class="card kpi"><span class="ic">${icon('trend')}</span><span>একাধিকবার অর্ডার করেছেন</span><strong>${all.filter(c=>c.n>1).length}</strong><small>ফেরত আসা কাস্টমার</small></div><div class="card kpi"><span class="ic">${icon('cash')}</span><span>কাস্টমার প্রতি গড় খরচ</span><strong>${tk(all.reduce((a,c)=>a+c.spend,0)/Math.max(1,all.length))}</strong><small>বাতিল অর্ডার বাদে</small></div></div>
 <div class="row mb"><div style="flex:1 1 240px"><input type="search" id="cq" data-u="cq" value="${esc(ui.cq)}" placeholder="নাম, ফোন, ইমেইল, জেলা বা ঠিকানা দিয়ে খুঁজুন"></div><button class="btn s" data-a="csvCust">${icon('dl')}CSV এক্সপোর্ট</button></div>
 <div class="tw"><table class="stack"><thead><tr><th>কাস্টমার</th><th>সর্বশেষ ঠিকানা</th><th class="num">অর্ডার</th><th class="num">মোট অর্ডার মূল্য</th><th>শেষ অর্ডার</th><th class="num"></th></tr></thead><tbody>${list.map(c=>`<tr class="cl" data-a="cust" data-x="${esc(c.phone)}" tabindex="0"><td><div class="row" style="gap:10px;flex-wrap:nowrap"><span class="av" style="width:32px;height:32px;font-size:12px">${esc(initials(c.name))}</span><div><b>${esc(c.name)}</b><small>${esc(c.phone)}${c.email?' · '+esc(c.email):''}</small></div></div></td><td>${esc(c.lastAddr)}${Object.keys(c.addrs).length>1?`<small>${Object.keys(c.addrs).length} টি সংরক্ষিত ঠিকানা</small>`:''}</td><td class="num">${c.n}</td><td class="num"><b>${tk(c.spend)}</b></td><td class="nw">${fdate(c.last)}</td><td class="act"><button class="btn s" data-a="cust" data-x="${esc(c.phone)}">বিস্তারিত</button></td></tr>`).join('')}</tbody></table></div>`;
};
function custDrawer(phone){const c=customers()[phone];if(!c)return{title:'',body:''};
 return{title:c.name,body:`<div class="row mb" style="gap:16px"><span class="av l">${esc(initials(c.name))}</span><div><div style="font:600 24px var(--disp)">${esc(c.name)}</div><div class="muted">${esc(c.phone)}${c.email?' · '+esc(c.email):''}</div><div class="muted" style="font-size:13px">প্রথম অর্ডার ${fdate(c.first)}</div></div></div>
 <div class="grid g3 mb"><div class="card kpi"><span>মোট অর্ডার</span><strong>${c.n}</strong></div><div class="card kpi"><span>মোট অর্ডার মূল্য</span><strong>${tk(c.spend)}</strong></div><div class="card kpi"><span>গড় অর্ডার</span><strong>${tk(c.spend/Math.max(1,c.orders.filter(live).length))}</strong></div></div>
 <div class="card mb"><h3 style="font-size:19px">সংরক্ষিত ঠিকানা</h3><p class="sub">চেকআউটে দেওয়া ঠিকানা স্বয়ংক্রিয়ভাবে এখানে জমা হয়</p>${Object.entries(c.addrs).map(([a,n])=>{const [ad,ar,di]=a.split('|');return `<div class="addr">${esc(ad)}<small>${esc(ar)}, ${esc(di)} · ${n} বার ব্যবহৃত</small></div>`}).join('')}</div>
 <h3 style="font:600 19px var(--disp);margin:0 0 10px">অর্ডারের ইতিহাস</h3>${orderTable(c.orders)}`}}

/* ---------------- products ---------------- */
V.products=()=>{
 const q=ui.pq.trim().toLowerCase();
 const list=S.products.filter(p=>(ui.pcat==='all'||p.cat===ui.pcat)&&(ui.pcoll==='all'||p.colls.includes(ui.pcoll))&&(!q||[p.name_en,p.name_bn,p.sku,p.fabric].join(' ').toLowerCase().includes(q)));
 const outN=S.products.filter(p=>stockOf(p)<=0).length,hidN=S.products.filter(p=>!p.published).length;
 return `<div class="grid g4 mb"><div class="card kpi"><span>মোট প্রোডাক্ট</span><strong>${S.products.length}</strong></div><div class="card kpi"><span>প্রকাশিত</span><strong>${S.products.length-hidN}</strong></div><div class="card kpi"><span>লুকানো / ড্রাফট</span><strong>${hidN}</strong></div><div class="card kpi"><span>স্টক শেষ</span><strong style="color:${outN?'var(--err)':'inherit'}">${outN}</strong></div></div>
 <div class="row mb"><div style="flex:1 1 220px"><input type="search" id="pq" data-u="pq" value="${esc(ui.pq)}" placeholder="নাম, SKU বা কাপড় দিয়ে খুঁজুন"></div>
  <select data-u="pcat" id="pcat" style="width:auto"><option value="all">সব ক্যাটাগরি</option>${S.categories.map(c=>`<option value="${c.id}" ${ui.pcat===c.id?'selected':''}>${esc(c.bn)}</option>`).join('')}</select>
  <select data-u="pcoll" id="pcoll" style="width:auto"><option value="all">সব কালেকশন</option>${S.collections.map(c=>`<option value="${c.slug}" ${ui.pcoll===c.slug?'selected':''}>${esc(c.name_bn)}</option>`).join('')}</select>
  <button class="btn p" data-a="pNew">${icon('plus')}নতুন প্রোডাক্ট</button></div>
 <p class="sub">${list.length} টি প্রোডাক্ট দেখানো হচ্ছে · ছবিতে বা “এডিট”-এ ক্লিক করুন</p>
 <div class="pgrid">${list.map(p=>{const i=S.products.indexOf(p);const pct=p.compare>p.price?Math.round((p.compare-p.price)/p.compare*100):0;return `<article class="pc ${p.published?'':'off'}">${pic(p.images[0],{tag:p.badge||(pct?'-'+pct+'%':''),tb:!p.badge,cap:false,a:'pEdit',x:i})}<div class="bd"><span class="meta">${esc(p.sku)} · ${esc(catOf(p.cat)?.bn||'')} · ${esc(p.fabric)}</span><h4>${esc(p.name_en||'নামহীন প্রোডাক্ট')}</h4><span class="muted" style="font-size:13px;margin-top:-4px">${esc(p.name_bn)}</span><div class="pr">${tk(p.price)}${p.compare?`<s>${tk(p.compare)}</s>`:''}</div><div class="row" style="gap:5px">${p.colors.map(c=>`<span class="dot" style="background:${S.palette[c]?.[1]||'#ccc'}" title="${esc(S.palette[c]?.[0]||c)}"></span>`).join('')}<span class="muted" style="font-size:12px;margin-left:4px">${Object.keys(p.stock).filter(k=>p.stock[k]!=='').join(' ')}</span></div><div class="row" style="gap:6px">${stockPill(p)}${p.published?'':'<span class="pill hidden">লুকানো</span>'}</div><div class="ft"><button class="btn s p" data-a="pEdit" data-x="${i}">এডিট</button><button class="btn s" data-a="pDup" data-x="${i}">ডুপ্লিকেট</button></div></div></article>`}).join('')}</div>`;
};
function cardPreview(p){const pct=p.compare>p.price?Math.round((p.compare-p.price)/p.compare*100):0;
 return `<div style="background:#f6f3ed;color:#171a18;padding:14px">${pic(p.images[0],{tag:p.badge||(pct?'-'+pct+'%':''),tb:!p.badge,cap:false})}<div style="padding-top:10px;display:grid;gap:3px"><span class="sk" style="font-size:10px">${esc(catOf(p.cat)?.en||'')} · ${esc(p.fabric)}</span><b style="font:600 19px/1.15 'Cormorant Garamond','Noto Serif Bengali',serif">${esc(L(p,'name')||'Product title')}</b><span style="font-size:12px;color:#525652">${esc(L(p,'short'))}</span><span style="font-weight:700;font-size:14px">${tk(p.price)}${p.compare?` <s style="color:#8c8a84;font-weight:500;font-size:12px">${tk(p.compare)}</s>`:''}</span><span class="row" style="gap:4px">${p.colors.map(c=>`<span class="dot" style="background:${S.palette[c]?.[1]||'#ccc'};width:12px;height:12px"></span>`).join('')}</span></div></div>`}
function productDrawer(i){const p=S.products[i];if(!p)return{title:'',body:''};const b='products.'+i;const sizes=S.filters.size.items;const pct=p.compare>p.price?Math.round((p.compare-p.price)/p.compare*100):0;
 return{title:p.name_en||'নতুন প্রোডাক্ট',body:`<div class="ped"><div>
 <div class="card">${chead('মূল তথ্য','সাইটে দুই ভাষাতেই দেখাবে')}${bi('টাইটেল',b+'.name')}${bi('সাবটাইটেল / ছোট বিবরণ',b+'.short',{ta:1,rows:2})}${bi('পূর্ণ বিবরণ',b+'.desc',{ta:1,rows:4})}</div>
 <div class="card mt">${chead('ছবি','৩টি ছবি · প্রথমটি মেইন ছবি — শপ কার্ডে ও প্রোডাক্ট পেজে সবার আগে দেখাবে')}
  <div class="slots">${p.images.map((im,k)=>`<div class="slot ${k===0?'main':''}"><h5>${k===0?'★ মেইন ছবি':'ছবি '+(k+1)}${k===0?'<span class="pill shipped" style="font-size:10.5px">প্রথমে আপলোড</span>':''}</h5>${pic(im)}<div class="acts">${upl(b+'.images.'+k,'আপলোড')}<button class="btn s" data-a="imgMv" data-x="${i},${k},-1" ${k===0?'disabled':''} aria-label="বামে সরান">◀</button><button class="btn s" data-a="imgMv" data-x="${i},${k},1" ${k===p.images.length-1?'disabled':''} aria-label="ডানে সরান">▶</button></div></div>`).join('')}</div>
  <p class="muted" style="font-size:12.5px;margin:10px 0 0">সাজেস্টেড সাইজ ১২০০×১৬০০ পিক্সেল (৩:৪), JPG/WebP। ◀ ▶ দিয়ে ক্রম বদলান — যে ছবি প্রথম ঘরে থাকবে সেটাই মেইন।</p></div>
 <div class="card mt">${chead('দাম',pct?`<span class="disc">● কার্ডে −${pct}% ছাড় দেখাবে</span>`:'আগের দাম দিলে ছাড়ের ব্যাজ দেখাবে')}<div class="grid g3" style="gap:12px">${inp('বিক্রয় মূল্য (৳)',b+'.price',{t:'number',min:0})}${inp('আগের দাম (৳)',b+'.compare',{t:'number',min:0,h:'ঐচ্ছিক'})}${inp('SKU',b+'.sku')}</div></div>
 <div class="card mt">${chead('রঙ','ক্লিক করে যোগ বা বাদ দিন')}<div class="chips">${Object.entries(S.palette).map(([id,[n,h]])=>`<button class="chip ${p.colors.includes(id)?'on':''}" data-a="pColor" data-x="${i},${id}"><span class="dot" style="background:${h}"></span>${esc(n)}</button>`).join('')}</div>
  <div class="row mt"><input type="text" id="ncName" placeholder="নতুন রঙের নাম" style="width:190px"><input type="color" id="ncHex" value="#7a5c3e" aria-label="রঙ বাছুন"><button class="btn s" data-a="addColor" data-x="${i}">${icon('plus')}রঙ যোগ</button></div></div>
 <div class="card mt">${chead('সাইজ ও স্টক',`খালি রাখলে সেই সাইজ এই প্রোডাক্টে থাকবে না · ০ = “স্টক শেষ” · ${S.settings.lowStock} বা কম = “কম স্টক”`)}<div class="tw stockt" style="box-shadow:none"><table><thead><tr>${sizes.map(z=>`<th class="num">${esc(z)}</th>`).join('')}<th class="num">মোট</th></tr></thead><tbody><tr>${sizes.map(z=>`<td><input type="number" min="0" data-b="${b}.stock.${z}" id="st-${z}" value="${esc(p.stock[z]??'')}" placeholder="—"></td>`).join('')}<td class="num" id="stT"><b>${stockOf(p)}</b></td></tr></tbody></table></div></div>
 <div class="card mt">${chead('প্রোডাক্ট FAQ','শুধু এই প্রোডাক্টের প্রশ্ন-উত্তর',`<button class="btn s" data-a="faqAdd" data-x="${i}">${icon('plus')}প্রশ্ন যোগ</button>`)}
  ${p.faq.map((f,k)=>`<div class="rep"><h5>প্রশ্ন ${k+1}<button class="btn s g d" data-a="faqDel" data-x="${i},${k}" data-confirm>মুছুন</button></h5>${bi('প্রশ্ন',b+'.faq.'+k+'.q')}${bi('উত্তর',b+'.faq.'+k+'.a',{ta:1,rows:2})}</div>`).join('')||'<p class="muted">কোনো প্রশ্ন নেই</p>'}
  <div class="note i">ডেলিভারি চার্জ, ক্যাশ অন ডেলিভারি ও সাইজ পরিবর্তনের তথ্য সব প্রোডাক্টে একসাথে <a href="#delivery">ডেলিভারি ও পেমেন্ট</a> থেকে আসে।</div></div>
 </div><aside>
 <div class="prev">${prevHead('কার্ড প্রিভিউ',plangSeg())}<div id="pprev">${cardPreview(p)}</div></div>
 <div class="card"><h4>অবস্থা</h4>${tog('ওয়েবসাইটে প্রকাশিত',b+'.published','বন্ধ = ড্রাফট, সাইটে দেখাবে না')}<div class="row mt" style="gap:6px">${stockPill(p)}</div></div>
 <div class="card"><h4>সংগঠন</h4><p class="sub">কোথায় দেখাবে</p>${sel('ক্যাটাগরি',b+'.cat',S.categories.map(c=>[c.id,c.bn+' · '+c.en+(c.status!=='live'?' (শীঘ্রই)':'')]))}${sel('কাপড়',b+'.fabric',S.filters.fabric.items.map(f=>[f,f]))}${sel('ব্যাজ',b+'.badge',[['','কোনো ব্যাজ নয়'],['New Arrival','New Arrival'],['Signature','Signature'],['Limited','Limited'],['Festive Edit','Festive Edit']])}${inp('ফিট',b+'.fit',{ph:'Regular fit'})}
  <div class="f"><span>কালেকশন</span><div class="chips">${S.collections.map(c=>`<button class="chip ${p.colls.includes(c.slug)?'on':''}" data-a="pColl" data-x="${i},${c.slug}">${p.colls.includes(c.slug)?'✓ ':''}${esc(c.name_bn)}</button>`).join('')}</div></div></div>
 </aside></div>`,
 foot:`<button class="btn d" data-a="pDel" data-x="${i}" data-confirm>প্রোডাক্ট মুছুন</button><span style="flex:1"></span><button class="btn" data-a="closeD">বন্ধ</button><button class="btn p" data-a="save">সেভ ও পাবলিশ</button>`}}
const pedLive=()=>{const el=$('#pprev');if(el&&ui.pedIdx!=null&&S.products[ui.pedIdx])el.innerHTML=cardPreview(S.products[ui.pedIdx])};

/* ---------------- categories ---------------- */
const CTONE=['#183b32','#3a3b3a','#6b6a45','#2b5873','#8a7148','#5a1e24'];
V.categories=()=>`<div class="split mb" style="align-items:stretch"><div class="prev">${prevHead('সাইটে যেমন দেখাবে','<span>শপ পেজের ক্যাটাগরি বার</span>')}<div class="navprev" id="livecat"></div></div>
 <div class="note i">“লাইভ” করলে ক্যাটাগরিটি মেনু, শপ পেজ ও ফিল্টারে চালু হবে; “শীঘ্রই” থাকলে সাইটে ধূসর “Coming soon” লেবেল দেখাবে। যেমন “শার্ট” লাইভ করলে /shop/shirts পেজ খুলবে, মেনুর “Clothing” গ্রুপে লিংক চালু হবে, প্রোডাক্ট ফর্মে ক্যাটাগরি হিসেবে বাছা যাবে, আর ওভারভিউতে এর বিক্রি আলাদা দেখাবে।</div></div>
 <div class="cgrid">${S.categories.map((c,i)=>{const n=S.products.filter(p=>p.cat===c.id).length;const stock=S.products.filter(p=>p.cat===c.id).reduce((a,p)=>a+stockOf(p),0);return `<div class="cc ${c.status==='hidden'?'hid':''}"><div class="pic scene" style="--t:${CTONE[i%CTONE.length]}"><svg aria-hidden="true"><use href="#pj"/></svg><span class="tag ${c.status==='live'?'':'b'}">${{live:'● লাইভ',soon:'শীঘ্রই আসছে',hidden:'লুকানো'}[c.status]}</span></div><div class="bd">
  <div class="row between" style="flex-wrap:nowrap"><div><h4>${esc(c.bn)}</h4><span class="muted" style="font-size:13px">${esc(c.en)} · /shop/${esc(c.id)}</span></div>${ordBtns('catMv',i)}</div>
  <div class="stat"><span><b>${n}</b>প্রোডাক্ট</span><span><b>${stock}</b>পিস স্টকে</span></div>
  ${c.status==='live'&&!n?'<div class="note" style="padding:8px 10px;font-size:12.5px">লাইভ, কিন্তু কোনো প্রোডাক্ট নেই — সাইটে খালি পেজ দেখাবে</div>':''}
  ${segB('catSt',i+':'+c.status,[[i+':live','লাইভ'],[i+':soon','শীঘ্রই'],[i+':hidden','লুকান']])}
  <div class="bi"><label class="f" style="margin:0"><span data-l="EN">নাম</span><input type="text" data-b="categories.${i}.en" id="c-en-${i}" value="${esc(c.en)}"></label><label class="f" style="margin:0"><span data-l="বাংলা">নাম</span><input type="text" data-b="categories.${i}.bn" id="c-bn-${i}" value="${esc(c.bn)}"></label></div>
 </div></div>`}).join('')}
 <div class="cc" style="border-style:dashed;box-shadow:none"><div class="bd"><h4>নতুন ক্যাটাগরি</h4><p class="sub" style="margin:0">শুরুতে “শীঘ্রই আসছে” হিসেবে যোগ হবে</p><label class="f" style="margin:0"><span>নাম (EN)</span><input type="text" id="ncEn" placeholder="যেমন Kurta Pajama"></label><label class="f" style="margin:0"><span>নাম (বাংলা)</span><input type="text" id="ncBn" placeholder="যেমন কুর্তা পায়জামা"></label><button class="btn p" data-a="catAdd">${icon('plus')}ক্যাটাগরি যোগ</button></div></div>
 </div>`;
const catLive=()=>{const el=$('#livecat');if(el)el.innerHTML=`<span class="on">All</span>${S.categories.filter(c=>c.status==='live').map(c=>`<span>${esc(c.en)}</span>`).join('')}${S.collections.map(c=>`<span>${esc(c.name_en.replace('The ',''))}</span>`).join('')}${S.categories.filter(c=>c.status==='soon').map(c=>`<span class="soon">${esc(c.en)} · Soon</span>`).join('')}`};

/* ---------------- collections ---------------- */
V.collections=()=>`<div class="split"><div><p class="sub">হোম পেজের “Three ways to wear the Panjabi” কার্ড এবং /collections পেজের বড় সেকশনগুলো (The Festive Edit, Everyday Cotton, Signature Silk Blend) এখান থেকে আসে।</p>
 ${S.collections.map((c,i)=>{const n=S.products.filter(p=>p.colls.includes(c.slug)).length;return `<div class="li" style="grid-template-columns:130px minmax(0,1fr) auto"><div>${pic(c.image,{c:'l',cap:false,a:'colEdit',x:i})}</div><div><div class="row" style="gap:8px"><h4 style="font:600 20px var(--disp)">${esc(c.name_en)}</h4>${c.home?'<span class="pill live">হোমে দেখাচ্ছে</span>':''}${c.auto?'<span class="pill soon">স্বয়ংক্রিয়</span>':''}</div><p>${esc(c.name_bn)} · ${esc(c.kicker_en)} · ${n} টি প্রোডাক্ট</p><p style="margin-top:4px">${esc(c.desc_en)}</p></div><div class="row">${ordBtns('colMv',i)}<button class="btn s p" data-a="colEdit" data-x="${i}">এডিট</button></div></div>`}).join('')}
 <button class="btn p" data-a="colAdd">${icon('plus')}নতুন কালেকশন</button></div>
 <div class="sticky"><div class="prev">${prevHead('কালেকশন পেজের প্রিভিউ','<span>/collections</span>')}${S.collections.filter(c=>!c.auto).map((c,i)=>`<div class="camp ${i%2?'rev':''}" style="min-height:190px"><div class="tx"><span class="sk">${esc(c.kicker_en)}</span><h3 style="font-size:32px">${esc(c.name_en)}</h3><p style="margin:0;font-size:12.5px;color:#3d413e">${esc(c.desc_en)}</p><span class="ctaline">Explore the edit</span></div>${pic(c.image,{cap:false})}</div>`).join('')}</div></div></div>`;
function colDrawer(i){const c=S.collections[i];const b='collections.'+i;return{title:c.name_en||'নতুন কালেকশন',body:`${imgField('কালেকশন ছবি (হোম কার্ড ও কালেকশন পেজ)',b+'.image',{c:'l',h:'৪:৩ বা ৪:৫ পোর্ট্রেট ভালো দেখায়'})}${bi('নাম / হেডিং',b+'.name')}${bi('কিকার (ছোট উপ-শিরোনাম)',b+'.kicker')}${bi('বিবরণ / কন্টেন্ট',b+'.desc',{ta:1})}${inp('URL স্লাগ',b+'.slug',{h:'সাইটে /collections/'+esc(c.slug)})}${tog('হোম পেজে দেখাবে',b+'.home','“Three ways to wear the Panjabi” সেকশনে')}${c.auto?'<div class="note">এই কালেকশনে প্রোডাক্ট স্বয়ংক্রিয়ভাবে যোগ হয় — প্রোডাক্টে “নতুন আগমন” কালেকশন টিক দিলে।</div>':''}`,foot:`${c.auto?'':`<button class="btn d" data-a="colDel" data-x="${i}" data-confirm>কালেকশন মুছুন</button>`}<span style="flex:1"></span><button class="btn" data-a="closeD">বন্ধ</button><button class="btn p" data-a="save">সেভ ও পাবলিশ</button>`}}

/* ---------------- filters ---------------- */
V.filters=()=>{const F=S.filters;
 const grp=(k,title,sub,body)=>`<div class="card"><div class="chead"><div><h3>${title}</h3>${sub?`<p>${sub}</p>`:''}</div>${F[k]?.on!==undefined?`<label class="sw"><input type="checkbox" data-b="filters.${k}.on" id="fo-${k}" ${F[k].on?'checked':''} aria-label="${title} দেখাবে"><i></i></label>`:''}</div>${body}</div>`;
 return `<p class="sub">শপ ও কালেকশন পেজের বাম পাশের ফিল্টার প্যানেল। অপশন বাড়ান, কমান বা সুইচ দিয়ে পুরো গ্রুপ লুকিয়ে রাখুন।</p><div class="grid g2">
 ${grp('fabric','কাপড়','Fabric ফিল্টার ও প্রোডাক্টের কাপড়ের তালিকা',`<div class="chips">${F.fabric.items.map((f,i)=>`<span class="chip">${esc(f)}<button class="x" data-a="fDel" data-x="fabric,${i}" aria-label="মুছুন">×</button></span>`).join('')}</div><div class="row mt"><input type="text" id="add-fabric" placeholder="যেমন Muslin" style="flex:1"><button class="btn s" data-a="fAdd" data-x="fabric">${icon('plus')}যোগ</button></div>`)}
 ${grp('size','সাইজ','প্রোডাক্টের স্টক টেবিলেও এই সাইজগুলো আসবে',`<div class="chips">${F.size.items.map((f,i)=>`<span class="chip">${esc(f)}<button class="x" data-a="fDel" data-x="size,${i}" aria-label="মুছুন">×</button></span>`).join('')}</div><div class="row mt"><input type="text" id="add-size" placeholder="যেমন 3XL" style="flex:1"><button class="btn s" data-a="fAdd" data-x="size">${icon('plus')}যোগ</button></div>`)}
 ${grp('color','রঙের পরিবার','রঙ অনুযায়ী ফিল্টার',`${F.color.items.map((c,i)=>`<div class="row" style="margin-bottom:8px;flex-wrap:nowrap"><input type="color" data-b="filters.color.items.${i}.h" id="fc-h-${i}" value="${esc(c.h)}" aria-label="রঙ"><input type="text" data-b="filters.color.items.${i}.l" id="fc-l-${i}" value="${esc(c.l)}" style="flex:1"><button class="btn s g d" data-a="fDel" data-x="color,${i}" aria-label="মুছুন">×</button></div>`).join('')}<button class="btn s" data-a="fAdd" data-x="color">${icon('plus')}রঙ পরিবার যোগ</button>`)}
 ${grp('price','দামের রেঞ্জ','লেবেল · সর্বনিম্ন · সর্বোচ্চ (খালি = “এর বেশি”)',`${F.price.items.map((r,i)=>`<div class="row" style="margin-bottom:8px;flex-wrap:nowrap"><input type="text" data-b="filters.price.items.${i}.l" id="fp-l-${i}" value="${esc(r.l)}" style="flex:2"><input type="number" data-b="filters.price.items.${i}.min" id="fp-a-${i}" value="${esc(r.min)}" style="flex:1" aria-label="সর্বনিম্ন"><input type="number" data-b="filters.price.items.${i}.max" id="fp-b-${i}" value="${esc(r.max)}" style="flex:1" aria-label="সর্বোচ্চ"><button class="btn s g d" data-a="fDel" data-x="price,${i}" aria-label="মুছুন">×</button></div>`).join('')}<button class="btn s" data-a="fAdd" data-x="price">${icon('plus')}রেঞ্জ যোগ</button>`)}
 ${grp('x','অন্যান্য ফিল্টার ও সাজানো','',`${tog('“শুধু স্টকে আছে” ফিল্টার','filters.extra.inStock')}${tog('“অফারে আছে” ফিল্টার','filters.extra.onOffer')}<p class="muted mt" style="font-size:13px;margin-bottom:8px">সাজানোর অপশন (Sort by)</p><div class="chips">${F.sort.map((s,i)=>`<button class="chip ${s.on?'on':''}" data-a="sortT" data-x="${i}">${s.on?'✓ ':''}${esc(s.l)}</button>`).join('')}</div>`)}
 </div>`};

/* ---------------- homepage ---------------- */
V.homepage=()=>`<div class="tabs">${[['hero','হিরো স্লাইডার'],['campaign','ক্যাম্পেইন সেকশন'],['priv','বিশেষ সুবিধা ও বান্ডেল'],['sections','সেকশন সাজানো']].map(([k,l])=>`<button data-a="htab" data-x="${k}" class="${ui.homeTab===k?'on':''}">${l}</button>`).join('')}</div>${H[ui.homeTab]()}`;
const H={};
H.hero=()=>{const h=S.hero;if(ui.slide>=h.slides.length)ui.slide=0;const sl=h.slides[ui.slide];const b='hero.slides.'+ui.slide;
 return `<div class="split"><div>
 <div class="card">${chead('স্লাইড','ভিডিও বা ছবি — একটার পর একটা স্লাইড হয়ে দেখাবে',`<div class="row"><label class="btn s upl">${icon('plus')}ছবি<input type="file" accept="image/*" data-newslide="image"></label><label class="btn s upl p">${icon('plus')}ভিডিও<input type="file" accept="video/mp4,video/webm" data-newslide="video"></label></div>`)}
 ${h.slides.map((s,i)=>`<div class="li ${i===ui.slide?'sel':''}" style="margin-bottom:8px;padding:8px;box-shadow:none;grid-template-columns:96px minmax(0,1fr) auto"><div style="cursor:pointer" data-a="slideSel" data-x="${i}">${pic(s.media,{c:'w',cap:false,tag:s.type==='video'?'▶ ভিডিও':'ছবি'})}</div><div data-a="slideSel" data-x="${i}" style="cursor:pointer"><h4>স্লাইড ${i+1} · ${esc((s.lines_en||'').split('\n')[0])}</h4><p>${esc(s.media?.name||s.media?.label||'')}${s.on?'':' · <b>বন্ধ</b>'}</p></div><div class="row" style="gap:6px"><label class="sw"><input type="checkbox" data-b="hero.slides.${i}.on" id="so-${i}" ${s.on?'checked':''} aria-label="স্লাইড চালু"><i></i></label>${ordBtns('slideMv',i)}</div></div>`).join('')}</div>
 <div class="card mt">${chead(`স্লাইড ${ui.slide+1} এডিট করুন`,'',`<button class="btn s g d" data-a="slideDel" data-x="${ui.slide}" data-confirm ${h.slides.length<2?'disabled':''}>স্লাইড মুছুন</button>`)}
  <div class="f"><span>ব্যাকগ্রাউন্ড ${sl.type==='video'?'ভিডিও':'ছবি'}</span><div class="row">${upl(b+'.media','ছবি দিয়ে বদলান')}${upl(b+'.media','ভিডিও দিয়ে বদলান','video/mp4,video/webm')}</div><em>ভিডিও: MP4, ১০–২০ সেকেন্ড, ১৯২০×১০৮০, ১৫MB এর কম রাখলে দ্রুত লোড হবে।</em></div>
  ${bi('কিকার (ছোট লেবেল)',b+'.kicker')}${bi('টাইটেল — প্রতি লাইনে একটি লাইন',b+'.lines',{ta:1,rows:4})}<p class="muted" style="font-size:12.5px;margin:-6px 0 12px">শেষ লাইনটি সাইটে ইটালিক হয়ে দেখাবে।</p>${bi('বিবরণ',b+'.body',{ta:1,rows:2})}
  <div class="grid g3" style="gap:10px">${inp('বাটন ১ (EN)',b+'.cta1_en')}${inp('বাটন ১ (বাংলা)',b+'.cta1_bn')}${inp('বাটন ১ লিংক',b+'.cta1_href')}${inp('বাটন ২ (EN)',b+'.cta2_en')}${inp('বাটন ২ (বাংলা)',b+'.cta2_bn')}${inp('বাটন ২ লিংক',b+'.cta2_href')}</div></div>
 <div class="card mt">${chead('স্লাইডার সেটিংস')}<div class="grid g3" style="gap:10px">${inp('প্রতি স্লাইড (সেকেন্ড)','hero.interval',{t:'number',min:2})}${sel('ট্রানজিশন','hero.transition',[['fade','ফেড (মসৃণ)'],['slide','স্লাইড (পাশে সরে)']])}${inp('ছায়া / অন্ধকার (%)','hero.overlay',{t:'number',min:0,h:'লেখা পড়তে সুবিধার জন্য'})}</div></div>
 </div><div class="sticky"><div class="prev">${prevHead('লাইভ প্রিভিউ',`<span class="row" style="gap:6px">${plangSeg()}<button class="btn s g" data-a="heroPlay">${ui.heroPlay?'❚❚':'▶'}</button></span>`)}<div class="hero ${h.transition==='slide'?'slide':''}" id="hero" style="--o:${(+h.overlay||0)/100}"></div></div><p class="muted" style="font-size:12.5px">ডেমোতে আসল ছবির জায়গায় রঙিন প্লেসহোল্ডার। ফাইল আপলোড করলে সেটাই দেখাবে।</p></div></div>`};
function heroMedia(){const el=$('#hero');if(!el)return;const act=S.hero.slides.filter(s=>s.on);if(ui.heroIdx>=act.length)ui.heroIdx=0;
 el.innerHTML=act.map((s,i)=>`<div class="m ${i===ui.heroIdx?'on':''}">${pic(s.media,{c:'w',cap:false})}</div>`).join('')+`<div class="shade"></div><div class="tx" id="heroTx"></div><div class="dots">${act.map((s,i)=>`<b class="${i===ui.heroIdx?'on':''}"></b>`).join('')}</div>`;heroText()}
function heroText(){const el=$('#heroTx');if(!el)return;const act=S.hero.slides.filter(s=>s.on);const s=act[ui.heroIdx];if(!s){el.innerHTML='<p>কোনো চালু স্লাইড নেই</p>';return}
 const lines=L(s,'lines').split('\n').filter(Boolean);$('#hero').style.setProperty('--o',(+S.hero.overlay||0)/100);
 el.innerHTML=`<div class="k">${esc(L(s,'kicker'))}</div><h2>${lines.map((l,i)=>i===lines.length-1?`<span><em>${esc(l)}</em></span>`:`<span>${esc(l)}</span>`).join('')}</h2><p>${esc(L(s,'body'))}</p><div class="ctas">${L(s,'cta1')?`<i>${esc(L(s,'cta1'))} ↗</i>`:''}${L(s,'cta2')?`<i>${esc(L(s,'cta2'))}</i>`:''}</div>`}
function heroNext(){const act=S.hero.slides.filter(s=>s.on);if(act.length<2)return;ui.heroIdx=(ui.heroIdx+1)%act.length;document.querySelectorAll('#hero .m').forEach((m,i)=>m.classList.toggle('on',i===ui.heroIdx));document.querySelectorAll('#hero .dots b').forEach((m,i)=>m.classList.toggle('on',i===ui.heroIdx));heroText()}
H.campaign=()=>`<div class="split"><div class="card">${chead('ক্যাম্পেইন সেকশন','হোম পেজের “Quiet Festivity” অংশ — একপাশে বড় ছবি, অন্যপাশে লেখা')}
 ${tog('সেকশন চালু','campaign.on')}${imgField('ক্যাম্পেইন ছবি','campaign.image',{c:'l'})}
 <div class="f"><span>ছবির অবস্থান</span>${segB('campSide',S.campaign.side,[['right','ছবি ডানে'],['left','ছবি বামে']])}</div>
 ${bi('কিকার','campaign.kicker')}${bi('হেডিং','campaign.title')}${bi('লেখা','campaign.body',{ta:1})}${bi('বাটনের লেখা','campaign.cta')}${inp('বাটনের লিংক','campaign.href',{h:'যেমন /collections/festive'})}</div>
 <div class="sticky"><div class="prev">${prevHead('লাইভ প্রিভিউ',plangSeg())}<div id="livecamp"></div></div></div></div>`;
const campLive=()=>{const el=$('#livecamp');if(!el)return;const c=S.campaign;el.innerHTML=c.on?`<div class="camp ${c.side==='left'?'rev':''}"><div class="tx"><span class="sk">${esc(L(c,'kicker'))}</span><h3>${esc(L(c,'title'))}</h3><p style="margin:0;font-size:13px;color:#3d413e">${esc(L(c,'body'))}</p><span class="ctaline">${esc(L(c,'cta'))} →</span></div>${pic(c.image,{cap:false})}</div>`:'<div class="empty">সেকশনটি বন্ধ আছে — সাইটে দেখাবে না</div>'};
H.priv=()=>{const P=S.priv;return `<div class="split"><div>
 <div class="card">${chead('“Thoughtful privileges” সেকশন','হোম পেজের শেষের দিকের অফার কার্ড')}${bi('কিকার','priv.kicker')}${bi('সেকশন টাইটেল','priv.title')}
 ${P.cards.map((c,i)=>`<div class="rep"><h5>কার্ড ${i+1}<span class="row" style="gap:4px">${ordBtns('privMv',i)}<button class="btn s g d" data-a="privDel" data-x="${i}" data-confirm>মুছুন</button></span></h5>${bi('কিকার','priv.cards.'+i+'.kicker')}${bi('টাইটেল (বড় লেখা)','priv.cards.'+i+'.title')}${bi('বিবরণ','priv.cards.'+i+'.desc')}${bi('লিংকের লেখা','priv.cards.'+i+'.cta')}${inp('লিংক','priv.cards.'+i+'.href',{h:'যেমন /shop?price=u3500 বা /offers'})}</div>`).join('')}
 ${P.cards.length<4?`<button class="btn" data-a="privAdd">${icon('plus')}কার্ড যোগ</button>`:''}</div>
 <div class="card mt">${chead('বান্ডেল অফার','ব্যাগে নির্দিষ্ট সংখ্যক পাঞ্জাবি নিলে স্বয়ংক্রিয় ছাড়। সংখ্যা বা % বদলালে হোম পেজ, প্রোডাক্ট পেজ ও ব্যাগে একসাথে বদলাবে।')}
 ${tog('বান্ডেল অফার চালু','priv.bundle.on')}<div class="grid g2" style="gap:10px">${inp('কমপক্ষে কয়টি প্রোডাক্ট','priv.bundle.minQty',{t:'number',min:2})}${inp('ছাড় (%)','priv.bundle.pct',{t:'number',min:1})}</div>${bi('কিকার','priv.bundle.kicker')}${bi('বিবরণ','priv.bundle.body',{ta:1,rows:2})}${bi('বাটনের লেখা','priv.bundle.cta')}
 <div class="note">প্রোমো কোড ব্যবহার করলে বান্ডেল ছাড় আলাদা যোগ হবে না — কাস্টমার একটি ছাড় পাবেন।</div></div>
 </div><div class="sticky"><div class="prev">${prevHead('লাইভ প্রিভিউ',plangSeg())}<div class="sitecard" id="livepriv"></div></div></div></div>`};
const privLive=()=>{const el=$('#livepriv');if(!el)return;const P=S.priv,b=P.bundle;const bt=ui.plang==='bn'?`${bnd(b.minQty)}টি পাঞ্জাবি কিনলে <em>${bnd(b.pct)}% ছাড়</em>`:`Buy ${esc(b.minQty)} Panjabis, get <em>${esc(b.pct)}% off</em>`;
 el.innerHTML=`<div><span class="sk">${esc(L(P,'kicker'))}</span><h3>${esc(L(P,'title'))}</h3></div><div class="privs">${P.cards.map(c=>`<div><span class="sk">${esc(L(c,'kicker'))}</span><h4>${esc(L(c,'title'))}</h4><p>${esc(L(c,'desc'))}</p><span class="ctaline" style="margin-top:auto">${esc(L(c,'cta'))}</span></div>`).join('')}</div>${b.on?`<div class="bundle"><div class="pic" style="--t:#efe8da"><svg aria-hidden="true"><use href="#pj"/></svg></div><div style="display:grid;gap:6px"><span class="badge">${ui.plang==='bn'?'ব্যাগে স্বয়ংক্রিয়':'Automatic in bag'}</span><span class="sk">${esc(L(b,'kicker'))}</span><h3 style="font-size:26px">${bt}</h3><p style="margin:0;font-size:12.5px;color:#3d413e">${esc(L(b,'body'))}</p><span class="ctaline">${esc(L(b,'cta'))} →</span></div></div>`:''}`};
H.sections=()=>`<div class="split"><div class="card">${chead('হোম পেজের সেকশন','▲▼ দিয়ে ক্রম বদলান, সুইচ দিয়ে লুকান বা দেখান')}${S.sections.map((s,i)=>`<div class="tg"><div class="row" style="gap:12px">${ordBtns('secMv',i)}<b>${i+1}. ${esc(s.label)}</b></div><label class="sw"><input type="checkbox" data-b="sections.${i}.on" id="sec-${i}" ${s.on?'checked':''} aria-label="${esc(s.label)}"><i></i></label></div>`).join('')}<div class="tg"><div><b>নিউজলেটার — “Letters from the loom”</b><small>আপনার নির্দেশ অনুযায়ী স্ট্যাটিক, সবসময় শেষে</small></div><span class="pill hidden">স্ট্যাটিক</span></div></div>
 <div class="card">${chead('যা স্ট্যাটিক থাকছে','আপনার কথামতো এগুলো ড্যাশবোর্ড থেকে বদলাবে না, কোডেই থাকবে')}<div class="static"><span class="pill hidden">নিউজলেটার সেকশন</span><span class="pill hidden">টপ অ্যানাউন্সমেন্ট বার</span><span class="pill hidden">আইকন</span><span class="pill hidden">লোগো</span></div><p class="sub mt">পরে কোনোটা ডাইনামিক করতে চাইলে সহজেই যোগ করা যাবে।</p></div></div>`;

/* ---------------- offers, promo codes & popup ---------------- */
const scopeText=p=>p.scope==='all'?'সব প্রোডাক্ট':p.scope==='category'?'ক্যাটাগরি: '+((p.scopeCats||[]).map(c=>catOf(c)?.bn||c).join(', ')||'—'):p.scope==='collection'?'কালেকশন: '+((p.scopeColls||[]).map(c=>S.collections.find(x=>x.slug===c)?.name_bn||c).join(', ')||'—'):(p.scopeProducts||[]).length+' টি প্রোডাক্ট';
V.offers=()=>{if(ui.otab==='popup')return offerTabs()+popupView();const list=S.promos.filter(p=>p.type===ui.otab);const used=c=>S.orders.filter(o=>o.promo&&o.promo===c&&live(o)).length;
 return `${offerTabs()}
 <div class="row between mb"><p class="sub" style="margin:0;max-width:70ch">${{coupon:'কাস্টমার ব্যাগ/চেকআউটে কোড লিখলে ছাড় পাবেন। প্রতিটি কোড কোন প্রোডাক্ট, ক্যাটাগরি বা কালেকশনে প্রযোজ্য তা এডিটরে বেছে দিন।',banner:'হোম পেজের উৎসব অফার ব্যানার ও অফার পেজের বড় ব্যানার।',flash:'নির্দিষ্ট সময়ের জন্য কাউন্টডাউনসহ ছাড়।'}[ui.otab]}</p><button class="btn p" data-a="promoNew">${icon('plus')}${ui.otab==='coupon'?'নতুন প্রোমো কোড':'নতুন অফার'}</button></div>
 ${list.length?`<div class="tw"><table class="stack"><thead><tr><th>${ui.otab==='coupon'?'কোড':'অফার'}</th><th>ছাড়</th><th>শর্ত</th><th>প্রযোজ্য</th><th>সময়</th><th class="num">ব্যবহার</th><th>অবস্থা</th></tr></thead><tbody>${list.map(p=>{const i=S.promos.indexOf(p);const [c,l]=promoState(p);return `<tr class="cl" data-a="promoEdit" data-x="${i}" tabindex="0"><td><b style="letter-spacing:.05em">${esc(p.code||'—')}</b><small>${esc(p.title_bn)}</small></td><td class="nw"><b>${p.dtype==='percent'?esc(p.value)+'%':tk(p.value)}</b></td><td class="nw">${p.min?'৳'+esc(p.min)+'+ অর্ডারে':'কোনো শর্ত নেই'}</td><td>${esc(scopeText(p))}</td><td class="nw">${fdate(p.start)}<small>→ ${p.end?fdate(p.end):'চলমান'}</small></td><td class="num">${used(p.code)}${p.limit?' / '+esc(p.limit):''}</td><td><span class="pill ${c}">${l}</span></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty card">এখনো কোনো অফার নেই — উপরের বাটনে ক্লিক করে তৈরি করুন</div>'}
 <div class="grid g2 mt"><div class="card">${chead('স্বয়ংক্রিয় অফার','কোড ছাড়াই ব্যাগে প্রযোজ্য')}<div class="tg"><div><b>বান্ডেল: ${esc(S.priv.bundle.minQty)}টি প্রোডাক্টে ${esc(S.priv.bundle.pct)}% ছাড়</b><small>হোম পেজ → বিশেষ সুবিধা ও বান্ডেল</small></div><span class="pill ${S.priv.bundle.on?'live':'off'}">${S.priv.bundle.on?'চালু':'বন্ধ'}</span></div><div class="tg"><div><b>${tk(S.settings.free)}+ অর্ডারে ফ্রি ডেলিভারি</b><small>ডেলিভারি ও পেমেন্ট</small></div><span class="pill ${S.settings.freeOn?'live':'off'}">${S.settings.freeOn?'চালু':'বন্ধ'}</span></div></div>
 <div class="card">${chead('ওয়েবসাইট পপআপ',`${S.popup.items.filter(x=>x.on).length} টি অফার পপআপে চালু`,`<button class="btn s" data-a="otab" data-x="popup">পপআপ সেটিংস →</button>`)}<p class="sub" style="margin:0">কোন অফার পপআপে দেখাবে, কত সেকেন্ড পর এবং কত মিনিট পর পর — সব “ওয়েবসাইট পপআপ” ট্যাব থেকে।</p></div></div>`};
const offerTabs=()=>`<div class="tabs">${[['coupon','প্রোমো কোড'],['banner','অফার ব্যানার'],['flash','ফ্ল্যাশ সেল']].map(([k,l])=>`<button data-a="otab" data-x="${k}" class="${ui.otab===k?'on':''}">${l} (${S.promos.filter(p=>p.type===k).length})</button>`).join('')}<button data-a="otab" data-x="popup" class="${ui.otab==='popup'?'on':''}">ওয়েবসাইট পপআপ</button></div>`;
function scopeEditor(i){const p=S.promos[i];const b='promos.'+i;
 let body='';
 if(p.scope==='category')body=`<div class="f"><span>ক্যাটাগরি বেছে নিন</span><div class="chips">${S.categories.map(c=>`<button class="chip ${(p.scopeCats||[]).includes(c.id)?'on':''}" data-a="scopeT" data-x="${i},scopeCats,${c.id}">${(p.scopeCats||[]).includes(c.id)?'✓ ':''}${esc(c.bn)} <small>${S.products.filter(x=>x.cat===c.id).length}</small></button>`).join('')}</div></div>`;
 if(p.scope==='collection')body=`<div class="f"><span>কালেকশন বেছে নিন</span><div class="chips">${S.collections.map(c=>`<button class="chip ${(p.scopeColls||[]).includes(c.slug)?'on':''}" data-a="scopeT" data-x="${i},scopeColls,${c.slug}">${(p.scopeColls||[]).includes(c.slug)?'✓ ':''}${esc(c.name_bn)} <small>${S.products.filter(x=>x.colls.includes(c.slug)).length}</small></button>`).join('')}</div></div>`;
 if(p.scope==='products'){const q=ui.psq.trim().toLowerCase();const list=S.products.filter(x=>!q||[x.name_en,x.name_bn,x.sku].join(' ').toLowerCase().includes(q));
  body=`<div class="f"><span>প্রোডাক্ট বেছে নিন · ${(p.scopeProducts||[]).length} টি নির্বাচিত</span><div class="row" style="margin-bottom:8px"><input type="search" id="psq" data-u="psq" value="${esc(ui.psq)}" placeholder="প্রোডাক্ট খুঁজুন" style="flex:1"><button class="btn s" data-a="scopeAll" data-x="${i},1">সব</button><button class="btn s" data-a="scopeAll" data-x="${i},0">কোনোটি নয়</button></div>
  <div class="plist">${list.map(x=>`<label><input type="checkbox" data-a="scopeT" data-x="${i},scopeProducts,${x.id}" ${(p.scopeProducts||[]).includes(x.id)?'checked':''}><span>${pic(x.images[0],{cap:false})}</span><span><b>${esc(x.name_en)}</b><br><small class="muted">${esc(catOf(x.cat)?.bn||'')} · ${esc(x.sku)}</small></span><span class="num">${tk(x.price)}</span></label>`).join('')}</div></div>`}
 const n=S.products.filter(x=>eligible(S,p,x.id)).length;
 return `<div class="card mb" style="box-shadow:none">${chead('কোথায় প্রযোজ্য',`এই অফার এখন <b>${n} টি প্রোডাক্টে</b> প্রযোজ্য`)}${segB('scope',i+':'+p.scope,[[i+':all','সব প্রোডাক্ট'],[i+':category','ক্যাটাগরি'],[i+':collection','কালেকশন'],[i+':products','নির্দিষ্ট প্রোডাক্ট']])}<div class="mt">${body}</div></div>`}
function promoDrawer(i){const p=S.promos[i];const b='promos.'+i;const isC=p.type==='coupon';
 return{title:isC?(p.code||'নতুন প্রোমো কোড'):'অফার এডিট',body:`
 <div class="prev mb">${prevHead('অফার পেজে যেমন দেখাবে',plangSeg())}<div style="padding:16px;background:#f6f3ed" id="livepromo"></div></div>
 ${sel('ধরন',b+'.type',[['coupon','প্রোমো কোড'],['banner','অফার ব্যানার'],['flash','ফ্ল্যাশ সেল']])}
 ${isC||p.type==='flash'?inp('প্রোমো কোড',b+'.code',{ph:'যেমন EID20',h:'শুধু ইংরেজি বড় হাতের অক্ষর ও সংখ্যা; কাস্টমার এটাই লিখবেন'}):''}
 ${bi('টাইটেল',b+'.title')}${bi('ছোট বিবরণ',b+'.sub')}
 <div class="grid g3" style="gap:10px">${sel('ছাড়ের ধরন',b+'.dtype',[['percent','শতাংশ (%)'],['flat','নির্দিষ্ট টাকা (৳)']])}${inp('ছাড়ের পরিমাণ',b+'.value',{t:'number',min:0})}${inp('ন্যূনতম অর্ডার (৳)',b+'.min',{t:'number',min:0,h:'খালি = কোনো শর্ত নেই'})}</div>
 ${scopeEditor(i)}
 <div class="grid g2" style="gap:10px">${inp('শুরু',b+'.start',{t:'datetime-local'})}${inp('শেষ',b+'.end',{t:'datetime-local'})}</div>
 ${isC?`${inp('মোট কতবার ব্যবহার করা যাবে',b+'.limit',{t:'number',min:0,h:'খালি = সীমাহীন'})}${tog('একজন কাস্টমার একবারই ব্যবহার করতে পারবেন',b+'.once','ফোন নম্বর দিয়ে যাচাই')}`:''}
 ${p.type!=='coupon'?`${imgField('ব্যানার ছবি',b+'.image',{c:'w'})}${bi('বাটনের লেখা',b+'.cta')}${inp('বাটনের লিংক',b+'.href')}`:''}
 ${tog('চালু',b+'.active','বন্ধ করলে সাথে সাথে সাইট থেকে সরে যাবে')}${tog('অফার পেজে দেখাবে',b+'.showOffers')}
 ${isC?`<div class="note i mt">এই কোডটি পপআপে দেখাতে চাইলে <b>ওয়েবসাইট পপআপ</b> ট্যাবে একটি পপআপ তৈরি করে কোডটি বেছে দিন।</div>`:''}`,
 foot:`<button class="btn d" data-a="promoDel" data-x="${i}" data-confirm>মুছুন</button><span style="flex:1"></span><button class="btn" data-a="closeD">বন্ধ</button><button class="btn p" data-a="save">সেভ ও পাবলিশ</button>`}}
const promoLive=()=>{const el=$('#livepromo');if(!el||ui.drawerPromo==null)return;const p=S.promos[ui.drawerPromo];if(!p)return;const v=p.dtype==='percent'?p.value+'%':'৳'+p.value;
 el.innerHTML=p.type==='banner'?`<div class="camp" style="min-height:150px;background:#183b32;color:#f6f3ed"><div class="tx"><h3 style="font-size:28px">${esc(L(p,'title'))}</h3><p style="margin:0;font-size:12.5px;opacity:.85">${esc(L(p,'sub'))}</p><span class="ctaline" style="color:#e3d3b4;border-color:#e3d3b4">${esc(L(p,'cta'))}</span></div>${pic(p.image,{cap:false})}</div>`:`<div class="coupon"><div><span class="sk">${ui.plang==='bn'?'প্রোমো কোড':'Privilege'}${p.min?` · ${ui.plang==='bn'?'৳'+bnd(p.min)+'+ অর্ডারে':'Orders over ৳'+esc(p.min)}`:''}</span><h4>${esc(L(p,'title'))}</h4><p style="margin:0;font-size:12.5px;color:#3d413e">${esc(L(p,'sub'))}</p></div><div class="cd"><div><b>${esc(p.code||'—')}</b><div style="font-size:11px;margin-top:6px;color:#525652">${esc(v)} OFF</div></div></div></div>`};
const FREQ=[['interval','নির্দিষ্ট সময় পর পর'],['session','প্রতি ভিজিটে একবার'],['day','দিনে একবার'],['first','শুধু প্রথম ভিজিটে']];
function popupView(){const P=S.popup;const act=P.items.filter(x=>x.on);
 return `<div class="split"><div>
 <div class="card">${chead('পপআপ সেটিংস','ওয়েবসাইটে কখন ও কতবার পপআপ দেখাবে')}${tog('ওয়েবসাইটে পপআপ চালু','popup.on','বন্ধ করলে কোনো পপআপ দেখাবে না')}
  <div class="grid g2 mt" style="gap:10px">${inp('পেজ খোলার কত সেকেন্ড পর','popup.delay',{t:'number',min:0})}${sel('কতবার দেখাবে','popup.freq',FREQ)}${P.freq==='interval'?inp('কত মিনিট পর পর আবার','popup.interval',{t:'number',min:1,h:'কাস্টমার বন্ধ করার পর এত মিনিট পর আবার দেখাবে'}):''}${sel('কোন পেজে','popup.pages',[['all','সব পেজে'],['home','শুধু হোম পেজে'],['shop','শপ ও কালেকশন পেজে']])}</div>
  ${tog('একাধিক অফার পালাক্রমে দেখাবে','popup.rotate','প্রতিবার পরের চালু অফারটি দেখাবে')}${tog('মোবাইলেও দেখাবে','popup.mobile')}</div>
 <div class="card mt">${chead('পপআপের অফারগুলো',`${act.length} টি চালু · সুইচ অন করলেই পপআপে যোগ হবে`,`<button class="btn s p" data-a="popAdd">${icon('plus')}নতুন পপআপ</button>`)}
  ${P.items.map((x,i)=>{const live2=x.on&&(!x.end||Date.now()<new Date(x.end))&&Date.now()>=new Date(x.start||0);return `<div class="li" style="box-shadow:none;grid-template-columns:96px minmax(0,1fr) auto"><div>${pic(x.image,{c:'l',cap:false,a:'popEdit',x:i})}</div><div><h4>${esc(x.title_bn||x.title_en||'শিরোনামহীন')}</h4><p>${x.code?'কোড: <b>'+esc(x.code)+'</b> · ':''}${x.start?fdate(x.start):''}${x.end?' → '+fdate(x.end):''}</p><p>${x.on?(live2?'<span class="pill live">পপআপে দেখাচ্ছে</span>':'<span class="pill sched">সময়ের বাইরে</span>'):'<span class="pill hidden">বন্ধ</span>'}</p></div><div class="row" style="gap:6px"><label class="sw"><input type="checkbox" data-b="popup.items.${i}.on" id="pi-${i}" ${x.on?'checked':''} aria-label="পপআপে দেখাবে"><i></i></label>${ordBtns('popMv',i)}<button class="btn s" data-a="popEdit" data-x="${i}">এডিট</button></div></div>`}).join('')||'<p class="empty">কোনো পপআপ নেই</p>'}</div>
 </div><div class="sticky"><div class="prev">${prevHead('পপআপ প্রিভিউ',`<span class="row" style="gap:6px">${plangSeg()}<button class="btn s g" data-a="popPrev" aria-label="আগেরটি">◀</button><button class="btn s g" data-a="popNext" aria-label="পরেরটি">▶</button></span>`)}<div id="livepop"></div></div><p class="muted" style="font-size:12.5px" id="livepopn"></p></div></div>`}
const popItemHtml=x=>`<div class="pmodal">${pic(x.image,{cap:false})}<div class="tx"><span class="x">×</span><span class="sk">${esc(L(x,'kicker'))}</span><h3>${esc(L(x,'title'))}</h3><p>${esc(L(x,'body'))}</p>${x.code?`<div class="code"><b>${esc(x.code)}</b><span>${ui.plang==='bn'?'কপি':'COPY'}</span></div>`:''}<div class="cta">${esc(L(x,'cta'))}</div><span style="font-size:11px;color:#8c8a84;text-align:center">${ui.plang==='bn'?'না, ধন্যবাদ':'No, thanks'}</span></div></div>`;
const popLive=()=>{const el=$('#livepop');if(!el)return;const P=S.popup;const act=P.items.filter(x=>x.on);
 if(!P.on||!act.length){el.innerHTML=`<div class="popwrap"><p style="color:#f6f3ed;text-align:center">${P.on?'কোনো অফার চালু নেই':'পপআপ বন্ধ আছে'}</p></div>`;$('#livepopn').textContent='';return}
 if(ui.popIdx>=act.length)ui.popIdx=0;el.innerHTML=`<div class="popwrap">${popItemHtml(act[ui.popIdx])}</div>`;
 $('#livepopn').textContent=`${ui.popIdx+1} / ${act.length} · পেজ খোলার ${P.delay} সেকেন্ড পর · ${P.freq==='interval'?P.interval+' মিনিট পর পর':FREQ.find(f=>f[0]===P.freq)?.[1]}${P.rotate&&act.length>1?' · পালাক্রমে':''}`};
function popDrawer(i){const x=S.popup.items[i];const b='popup.items.'+i;return{title:'পপআপ এডিট',body:`<div class="prev mb">${prevHead('প্রিভিউ',plangSeg())}<div id="livepop1" class="popwrap" style="min-height:0"></div></div>
 ${tog('পপআপে দেখাবে',b+'.on')}${imgField('ছবি',b+'.image',{c:'l',h:'৪:৫ পোর্ট্রেট ভালো দেখায়'})}${bi('কিকার',b+'.kicker')}${bi('টাইটেল',b+'.title')}${bi('লেখা',b+'.body',{ta:1,rows:2})}
 ${sel('প্রোমো কোড দেখাবে (ঐচ্ছিক)',b+'.code',[['','কোনো কোড নয় — শুধু ঘোষণা']].concat(S.promos.filter(p=>p.code).map(p=>[p.code,p.code+' — '+p.title_bn])),{h:'কোড বেছে নিলে পপআপে “কপি” বাটনসহ দেখাবে'})}
 ${bi('বাটনের লেখা',b+'.cta')}${inp('বাটনের লিংক',b+'.href')}<div class="grid g2" style="gap:10px">${inp('শুরু',b+'.start',{t:'datetime-local'})}${inp('শেষ',b+'.end',{t:'datetime-local'})}</div>`,
 foot:`<button class="btn d" data-a="popDel" data-x="${i}" data-confirm>মুছুন</button><span style="flex:1"></span><button class="btn" data-a="closeD">বন্ধ</button><button class="btn p" data-a="save">সেভ ও পাবলিশ</button>`}}
const pop1Live=()=>{const el=$('#livepop1');if(el&&ui.popEdit!=null&&S.popup.items[ui.popEdit])el.innerHTML=popItemHtml(S.popup.items[ui.popEdit])};

/* ---------------- delivery ---------------- */
V.delivery=()=>{const st=S.settings;return `<div class="split"><div>
 <div class="card">${chead('ডেলিভারি চার্জ','সব প্রোডাক্টে একসাথে প্রযোজ্য। চেকআউটে কাস্টমারের জেলা দেখে স্বয়ংক্রিয়ভাবে বসবে।')}
  <div class="grid g2" style="gap:10px">${inp('ঢাকার ভিতরে (৳)','settings.inside',{t:'number',min:0})}${inp('ঢাকার বাইরে (৳)','settings.outside',{t:'number',min:0})}</div>
  ${tog('এক্সপ্রেস ডেলিভারি অপশন','settings.expressOn','দ্রুত ডেলিভারির জন্য আলাদা চার্জ')}${st.expressOn?inp('এক্সপ্রেস চার্জ (৳)','settings.express',{t:'number',min:0}):''}
  ${tog('নির্দিষ্ট টাকার বেশি অর্ডারে ফ্রি ডেলিভারি','settings.freeOn')}${st.freeOn?inp('ফ্রি ডেলিভারির ন্যূনতম অর্ডার (৳)','settings.free',{t:'number',min:0}):''}</div>
 <div class="card mt">${chead('পেমেন্ট')}${tog('ক্যাশ অন ডেলিভারি','settings.cod','পণ্য হাতে পেয়ে টাকা পরিশোধ')}<div class="tg"><div><b>অনলাইন পেমেন্ট (bKash, Nagad, কার্ড)</b><small>পরবর্তী ধাপে যুক্ত হবে — তখন অর্ডার স্বয়ংক্রিয়ভাবে “পেইড” হবে</small></div><span class="pill soon">শীঘ্রই</span></div></div>
 <div class="card mt">${chead('প্রোডাক্ট পেজের সার্ভিস তথ্য','প্রতিটি প্রোডাক্টের পেজে “Add to bag”-এর নিচের তিনটি লাইন')}
  ${st.services.map((s,i)=>`<div class="rep"><h5>লাইন ${i+1}</h5>${bi('শিরোনাম','settings.services.'+i+'.t')}${bi('বিবরণ','settings.services.'+i+'.b')}</div>`).join('')}
  <div class="grid g2" style="gap:10px">${inp('সাইজ পরিবর্তনের সময়সীমা (দিন)','settings.exchangeDays',{t:'number',min:0})}${inp('কম স্টক সতর্কতা (পিস)','settings.lowStock',{t:'number',min:0})}</div></div>
 </div><div class="sticky"><div class="prev">${prevHead('চেকআউটে যেমন দেখাবে','<span>Delivery method</span>')}<div class="sitecard" id="livedel"></div></div></div></div>`};
const delLive=()=>{const el=$('#livedel');if(!el)return;const st=S.settings;
 el.innerHTML=`<div style="border:1px solid #183b32;padding:14px;background:#fff"><b style="font-size:14px">◉ Standard delivery</b><p style="margin:4px 0 0;font-size:12.5px;color:#3d413e">Inside Dhaka ${tk(st.inside)} · Outside Dhaka ${tk(st.outside)}${st.freeOn?' · complimentary over '+tk(st.free):''}</p></div>
 ${st.expressOn?`<div style="border:1px solid rgb(23 26 24/.18);padding:14px;background:#fff"><b style="font-size:14px">○ Express delivery — ${tk(st.express)}</b><p style="margin:4px 0 0;font-size:12.5px;color:#3d413e">Priority dispatch</p></div>`:''}
 <div style="border-top:1px solid rgb(23 26 24/.12);padding-top:14px"><b style="font-size:14px">Payment</b><p style="margin:6px 0 0;font-size:13px">${st.cod?'◉ Cash on Delivery — Pay in cash when your order arrives.':'<span style="color:#9b2c22">কোনো পেমেন্ট পদ্ধতি চালু নেই!</span>'}</p></div>
 <div style="display:grid;gap:8px;border-top:1px solid rgb(23 26 24/.12);padding-top:14px">${st.services.map(s=>`<div style="font-size:12.5px"><b>${esc(s.t_en)}</b> — ${esc(s.b_en)}</div>`).join('')}</div>`};

/* ---------------- story ---------------- */
V.story=()=>`<div class="grid g2"><div class="card">${chead('Our Story পেজের হিরো','/our-story পেজের প্রথম বড় ব্যাকগ্রাউন্ড ছবি ও হেডিং')}${imgField('ব্যাকগ্রাউন্ড ছবি','story.heroImage',{c:'w'})}${bi('কিকার','story.kicker')}${bi('হেডিং — প্রথম অংশ','story.titleA')}${bi('হেডিং — ইটালিক অংশ','story.titleB')}</div>
 <div class="card">${chead('হোম পেজের গল্প অংশ','“Every thread is a decision…” এডিটোরিয়াল সেকশন')}${imgField('ছবি','story.home_image',{c:'l'})}${bi('কিকার','story.home_kicker')}${bi('মূল বক্তব্য','story.home_statement',{ta:1})}</div></div>
 <div class="prev mt">${prevHead('Our Story পেজের হিরো প্রিভিউ',plangSeg())}<div class="hero" style="aspect-ratio:21/8;--o:.5"><div class="m on">${pic(S.story.heroImage,{c:'w',cap:false})}</div><div class="shade"></div><div class="tx" style="bottom:18%"><div class="k">${esc(L(S.story,'kicker'))}</div><h2>${esc(L(S.story,'titleA'))}<em>${esc(L(S.story,'titleB'))}</em></h2></div></div></div>
 <div class="row between mt mb"><div><h3 style="margin:0;font:600 24px var(--disp)">গল্পের অধ্যায়</h3><p class="sub" style="margin:2px 0 0">প্রতিটি অধ্যায়ে একটি ছবি ও লেখা — যত খুশি যোগ করুন, ▲▼ দিয়ে ক্রম বদলান</p></div><button class="btn p" data-a="chAdd">${icon('plus')}অধ্যায় যোগ</button></div>
 ${S.story.chapters.map((c,i)=>`<div class="card mb">${chead(`অধ্যায় ${i+1} · ${esc(c.kicker_en)}`,'',`<div class="row">${ordBtns('chMv',i)}<button class="btn s g d" data-a="chDel" data-x="${i}" data-confirm>মুছুন</button></div>`)}<div class="grid" style="grid-template-columns:minmax(0,240px) minmax(0,1fr);gap:20px">${imgField('ছবি','story.chapters.'+i+'.image',{c:'l'})}<div>${bi('কিকার','story.chapters.'+i+'.kicker')}${bi('টাইটেল','story.chapters.'+i+'.title')}${bi('লেখা','story.chapters.'+i+'.body',{ta:1,rows:3})}</div></div></div>`).join('')}`;

/* ---------------- footer ---------------- */
V.footer=()=>`<div class="tabs">${[['contact','যোগাযোগ তথ্য'],['social','সোশ্যাল ও চ্যাট বাটন'],['pages','ফুটারের পেজ'],['faq','FAQ পেজ']].map(([k,l])=>`<button data-a="ftab" data-x="${k}" class="${ui.ftab===k?'on':''}">${l}</button>`).join('')}</div>${Fo[ui.ftab]()}`;
const Fo={};
Fo.contact=()=>`<div class="split"><div class="card">${chead('যোগাযোগ তথ্য','ফুটার, Contact পেজ ও অর্ডার ইমেইলে একসাথে দেখাবে')}<div class="grid g2" style="gap:10px">${inp('ইমেইল','footer.email',{t:'email'})}${inp('ফোন নম্বর','footer.phone',{t:'tel'})}${inp('দ্বিতীয় ফোন (ঐচ্ছিক)','footer.phone2',{t:'tel'})}${inp('Google Maps লিংক (লোকেশন)','footer.map',{t:'url'})}</div>${bi('ঠিকানা','footer.address',{ta:1,rows:2})}${bi('খোলার সময়','footer.hours')}</div>
 <div class="sticky"><div class="prev">${prevHead('ফুটারে যেমন দেখাবে')}<div id="livefoot" style="background:#183b32;color:#f6f3ed;padding:22px;font-size:13px;display:grid;gap:6px"></div></div></div></div>`;
const footLive=()=>{const el=$('#livefoot');if(!el)return;const f=S.footer;el.innerHTML=`<b style="font:500 26px 'Cormorant Garamond',serif">BUNON</b><span>✉ ${esc(f.email)}</span><span>☎ ${esc(f.phone)}${f.phone2?' · '+esc(f.phone2):''}</span><span>⌖ ${esc(f.address_en)}</span><span style="opacity:.75">${esc(f.hours_en)}</span><span class="row" style="gap:8px;margin-top:8px">${f.social.filter(s=>s.on).map(s=>`<span style="border:1px solid rgb(246 243 237/.3);padding:3px 9px;border-radius:99px;font-size:11.5px">${esc(s.net)}</span>`).join('')}</span>`};
const socLink=s=>{const n=NETS[s.net]||{};return s.url?(n.link?n.link(s.url):s.url):''};
Fo.social=()=>`<div class="split"><div><div class="card">${chead('সোশ্যাল মিডিয়া ও যোগাযোগ','ফুটারের আইকন। Facebook, Instagram, YouTube, LinkedIn, TikTok-এর লিংক এবং WhatsApp, Viber, ফোনের নম্বর দিন।')}
 ${S.footer.social.map((s,i)=>{const n=NETS[s.net]||NETS.Facebook;return `<div class="rep" style="padding:12px"><div class="row" style="flex-wrap:nowrap"><span class="dot" style="background:${n.c};width:12px;height:12px;border:0"></span><select data-b="footer.social.${i}.net" id="sn-${i}" style="width:150px">${Object.keys(NETS).map(k=>`<option ${s.net===k?'selected':''}>${k}</option>`).join('')}</select><input type="${n.t}" data-b="footer.social.${i}.url" id="su-${i}" value="${esc(s.url)}" placeholder="${esc(n.ph)}" aria-label="${esc(n.lbl||'লিংক')}" style="flex:1"><label class="sw"><input type="checkbox" data-b="footer.social.${i}.on" id="sc-${i}" ${s.on?'checked':''} aria-label="দেখাবে"><i></i></label><button class="btn s g d" data-a="socDel" data-x="${i}" aria-label="মুছুন">×</button></div><p class="muted" style="font-size:12px;margin:6px 0 0 22px" id="sl-${i}">${n.lbl?esc(n.lbl)+' → ':''}${esc(socLink(s))}</p></div>`}).join('')}
 <button class="btn s" data-a="socAdd">${icon('plus')}সোশ্যাল / নম্বর যোগ</button></div>
 <div class="card mt">${chead('ভাসমান চ্যাট বাটন','ওয়েবসাইটের ডান কোণের WhatsApp ও Messenger বাটন')}
 ${tog('WhatsApp বাটন দেখাবে','footer.chat.waOn')}${inp('WhatsApp নম্বর (দেশের কোডসহ)','footer.chat.wa',{t:'tel',ph:'8801XXXXXXXXX',h:'যেমন 8801712345678 — + বা স্পেস ছাড়া'})}${inp('আগে থেকে লেখা মেসেজ','footer.chat.waMsg')}
 ${tog('Messenger বাটন দেখাবে','footer.chat.msOn')}${inp('Facebook পেজের ইউজারনেম','footer.chat.ms',{ph:'bunon.bd',h:'m.me/ইউজারনেম লিংক তৈরি হবে'})}</div></div>
 <div class="sticky"><div class="prev">${prevHead('সাইটের ডান কোণে')}<div class="dock" id="livedock"></div></div><p class="muted" style="font-size:12.5px" id="livedockl"></p></div></div>`;
const dockLive=()=>{const el=$('#livedock');if(!el)return;const c=S.footer.chat;el.innerHTML=(c.msOn?'<i style="background:#0866ff">Msg</i>':'')+(c.waOn?'<i style="background:#25d366">WA</i>':'')||'<span class="muted">কোনো বাটন চালু নেই</span>';
 $('#livedockl').innerHTML=`${c.waOn?`WhatsApp: wa.me/${esc(c.wa)}`:''}${c.waOn&&c.msOn?'<br>':''}${c.msOn?`Messenger: m.me/${esc(c.ms)}`:''}`;
 S.footer.social.forEach((s,i)=>{const p=document.getElementById('sl-'+i);if(p){const n=NETS[s.net]||{};p.textContent=(n.lbl?n.lbl+' → ':'')+socLink(s)}})};
Fo.pages=()=>{const pg=S.footer.pages;const k=ui.page;const b='footer.pages.'+k;return `<div class="row mb">${segB('page',k,Object.entries(pg).map(([kk,v])=>[kk,v.label]))}</div>
 <div class="card">${chead(esc(pg[k].label),'ফুটারের লিংক থেকে খোলা পেজ — /'+k)}${bi('পেজ টাইটেল',b+'.title')}${bi('ভূমিকা',b+'.intro',{ta:1,rows:2})}
 ${pg[k].sections.map((s,i)=>`<div class="rep"><h5>অংশ ${i+1}<span class="row" style="gap:4px">${ordBtns('pgMv',i)}<button class="btn s g d" data-a="pgDel" data-x="${i}" data-confirm>মুছুন</button></span></h5>${bi('হেডিং',b+'.sections.'+i+'.h')}${bi('লেখা',b+'.sections.'+i+'.b',{ta:1,rows:3})}</div>`).join('')}
 <button class="btn" data-a="pgAdd">${icon('plus')}অংশ যোগ</button></div><p class="muted mt" style="font-size:13px">Contact পেজের তথ্য “যোগাযোগ তথ্য” ট্যাব থেকে আসে।</p>`};
Fo.faq=()=>`${S.footer.faqs.map((g,gi)=>`<div class="card mb">${chead('বিষয় '+(gi+1),'',`<button class="btn s g d" data-a="fgDel" data-x="${gi}" data-confirm>বিষয় মুছুন</button>`)}${bi('বিষয়ের নাম','footer.faqs.'+gi+'.g')}
 ${g.items.map((q,qi)=>`<div class="rep"><h5>প্রশ্ন ${qi+1}<button class="btn s g d" data-a="fqDel" data-x="${gi},${qi}" data-confirm>মুছুন</button></h5>${bi('প্রশ্ন','footer.faqs.'+gi+'.items.'+qi+'.q')}${bi('উত্তর','footer.faqs.'+gi+'.items.'+qi+'.a',{ta:1,rows:2})}</div>`).join('')}<button class="btn s" data-a="fqAdd" data-x="${gi}">${icon('plus')}প্রশ্ন যোগ</button></div>`).join('')}<button class="btn p" data-a="fgAdd">${icon('plus')}নতুন বিষয়</button>`;

/* ---------------- notifications ---------------- */
V.notifications=()=>{const n=S.notify;const o=S.orders[0];return `<div class="split"><div>
 <div class="card">${chead('অর্ডার ইমেইল নোটিফিকেশন','নতুন অর্ডার এলেই আপনার অফিসিয়াল ইমেইলে সব তথ্যসহ মেইল যাবে')}
  ${inp('অফিসিয়াল ইমেইল','notify.email',{t:'email'})}${sel('মেইল সার্ভিস','notify.provider',[['gmail','Gmail / Google Workspace'],['smtp','অন্যান্য (SMTP)'],['resend','Resend / ট্রান্সঅ্যাকশনাল সার্ভিস']])}
  <div class="row mb">${n.connected?`<span class="pill completed">সংযুক্ত: ${esc(n.email)}</span><button class="btn s" data-a="mailOff">সংযোগ বিচ্ছিন্ন</button><button class="btn s" data-a="mailTest">টেস্ট মেইল</button>`:`<button class="btn p" data-a="mailOn">ইমেইল সংযুক্ত করুন</button><span class="muted" style="font-size:13px">ডেমোতে আসল মেইল যাবে না</span>`}</div>
  ${tog('প্রতিটি নতুন অর্ডারে ইমেইল','notify.onNew')}${tog('প্রতিদিনের বিক্রির সারসংক্ষেপ (রাত ১০টায়)','notify.onDaily')}${tog('কাস্টমারকে অর্ডার কনফার্মেশন ইমেইল','notify.onCustomer','কাস্টমার ইমেইল দিলে')}
  ${inp('অতিরিক্ত প্রাপক (CC)','notify.cc',{ph:'manager@bunon.com.bd',h:'কমা দিয়ে একাধিক ঠিকানা'})}${inp('ইমেইলের বিষয়','notify.subject',{h:'{id} = অর্ডার নং, {total} = মোট টাকা, {name} = কাস্টমারের নাম'})}</div>
 </div><div class="sticky"><div class="mail"><div class="mh"><b>প্রতি:</b> ${esc(n.email)}${n.cc?', '+esc(n.cc):''}<br><b>বিষয়:</b> <span id="livesubj"></span></div><div class="mb"><div style="font:600 24px 'Cormorant Garamond',serif;color:#183b32">BUNON — নতুন অর্ডার</div><p style="margin:6px 0 12px;color:#525652">${fdate(o.date)}, ${ftime(o.date)} · ${o.id}</p>
 <table><tbody><tr><td style="color:#525652">কাস্টমার</td><td><b>${esc(o.name)}</b> · ${esc(o.phone)}</td></tr><tr><td style="color:#525652">ঠিকানা</td><td>${esc(o.address)}, ${esc(o.district)}</td></tr>${o.items.map(i=>`<tr><td style="color:#525652">${i.qty} ×</td><td>${esc(i.name)} (${esc(i.size)}, ${esc(i.color)}) — ${tk(i.price*i.qty)}</td></tr>`).join('')}<tr><td style="color:#525652">ডেলিভারি</td><td>${o.fee?tk(o.fee):'ফ্রি'}</td></tr><tr><td style="color:#525652">পেমেন্ট</td><td>ক্যাশ অন ডেলিভারি</td></tr><tr><td><b>মোট</b></td><td><b>${tk(o.total)}</b></td></tr></tbody></table>
 <span style="display:inline-block;margin-top:14px;background:#183b32;color:#f6f3ed;padding:8px 14px;font-size:12.5px;font-weight:600">ড্যাশবোর্ডে অর্ডার দেখুন</span></div></div></div></div>`};
const notifLive=()=>{const el=$('#livesubj');if(!el)return;const o=S.orders[0];el.textContent=(S.notify.subject||'').replace('{id}',o.id).replace('{total}',tk(o.total)).replace('{name}',o.name)};

/* ---------------- account / profile ---------------- */
const ROLES={owner:['মালিক','সব কিছু, টিম ও সেটিংসসহ'],manager:['অর্ডার ম্যানেজার','অর্ডার, কাস্টমার ও প্রোডাক্টের স্টক'],editor:['কন্টেন্ট এডিটর','প্রোডাক্ট, হোম পেজ, গল্প ও অফার']};
V.account=()=>{const p=S.profile;return `<div class="grid g2"><div class="card">${chead('আমার প্রোফাইল','ড্যাশবোর্ডের উপরে ডান কোণে এই নাম ও ছবি দেখাবে')}
 <div class="row mb" style="gap:16px"><span class="av l">${p.avatar?.src?`<img src="${esc(p.avatar.src)}" alt="">`:esc(initials(p.name))}</span><div class="row">${upl('profile.avatar','ছবি পরিবর্তন')}${p.avatar?`<button class="btn s g d" data-a="avDel">সরান</button>`:''}</div></div>
 ${inp('নাম','profile.name')}<div class="grid g2" style="gap:10px">${inp('ইমেইল (লগইন)','profile.email',{t:'email'})}${inp('ফোন','profile.phone',{t:'tel'})}</div><div class="f"><span>ভূমিকা</span><div><span class="pill completed">${esc(p.role)}</span></div></div></div>
 <div class="card">${chead('চেহারা','ড্যাশবোর্ডের থিম — এই ব্রাউজারে মনে রাখা হবে')}<div class="f"><span>থিম</span>${segB('theme',ui.theme,[['light','☀ লাইট'],['dark','☾ ডার্ক'],['system','স্বয়ংক্রিয় (ডিভাইস অনুযায়ী)']])}</div>
 <h4 style="font:600 19px var(--disp);margin:20px 0 6px">পাসওয়ার্ড পরিবর্তন</h4><label class="f"><span>বর্তমান পাসওয়ার্ড</span><input type="password" id="pw0" autocomplete="current-password"></label><div class="grid g2" style="gap:10px"><label class="f"><span>নতুন পাসওয়ার্ড</span><input type="password" id="pw1" autocomplete="new-password"></label><label class="f"><span>আবার লিখুন</span><input type="password" id="pw2" autocomplete="new-password"></label></div><button class="btn p" data-a="pwChange">পাসওয়ার্ড আপডেট</button></div></div>
 <div class="card mt">${chead('টিম সদস্য','অন্য কাউকে ড্যাশবোর্ড ব্যবহারের অনুমতি দিন — ভূমিকা অনুযায়ী সীমিত অ্যাক্সেস')}
 <div class="tw" style="box-shadow:none"><table class="stack"><thead><tr><th>সদস্য</th><th>ভূমিকা</th><th>অনুমতি</th><th></th></tr></thead><tbody><tr><td><b>${esc(p.name)}</b><small>${esc(p.email)}</small></td><td><span class="pill completed">মালিক</span></td><td class="muted">${ROLES.owner[1]}</td><td></td></tr>${S.team.map((m,i)=>`<tr><td><input type="text" data-b="team.${i}.name" id="tm-n-${i}" value="${esc(m.name)}" aria-label="নাম"><small style="margin-top:4px">${esc(m.email)}</small></td><td><select data-b="team.${i}.role" id="tm-r-${i}" style="width:auto">${['manager','editor'].map(r=>`<option value="${r}" ${m.role===r?'selected':''}>${ROLES[r][0]}</option>`).join('')}</select></td><td class="muted">${ROLES[m.role]?.[1]||''}</td><td class="act"><button class="btn s g d" data-a="tmDel" data-x="${i}" data-confirm>সরান</button></td></tr>`).join('')}</tbody></table></div>
 <div class="row mt"><input type="email" id="tmEmail" placeholder="নতুন সদস্যের ইমেইল" style="flex:1 1 220px"><select id="tmRole" style="width:auto"><option value="manager">অর্ডার ম্যানেজার</option><option value="editor">কন্টেন্ট এডিটর</option></select><button class="btn p" data-a="tmAdd">${icon('plus')}আমন্ত্রণ পাঠান</button></div></div>
 <div class="card mt">${chead('ডেটা ও ব্যাকআপ','সব সেটিংস, প্রোডাক্ট ও অর্ডারের ব্যাকআপ নিন')}<div class="row"><button class="btn" data-a="exportJson">${icon('dl')}JSON ব্যাকআপ</button><button class="btn d" data-a="reset" data-confirm>ডেমো ডেটা রিসেট</button></div><p class="muted" style="font-size:12.5px;margin:10px 0 0">এই ভার্সনে ডেটা ব্রাউজারে সেভ থাকে। ব্যাকএন্ড যুক্ত হলে সার্ভারে স্থায়ীভাবে সেভ হবে।</p></div>`};

const LIVE={categories:catLive,homepage:()=>{if(ui.homeTab==='hero')heroText();if(ui.homeTab==='campaign')campLive();if(ui.homeTab==='priv')privLive()},delivery:delLive,footer:()=>{footLive();dockLive()},notifications:notifLive,offers:()=>{if(ui.otab==='popup')popLive()}};

/* ================= RENDER ================= */
function keepFocus(fn){const a=document.activeElement;const id=a&&a.id;let st=null;try{st=a.selectionStart}catch(e){}fn();if(id){const e=document.getElementById(id);if(e&&e!==document.activeElement){e.focus({preventScroll:true});try{if(st!=null)e.setSelectionRange(st,st)}catch(e2){}}}}
function renderTop(){const pend=S.orders.filter(o=>o.status==='new').length;const p=S.profile;
 $('#nav').innerHTML=NAV.map(([g,items])=>`<h6>${g}</h6>`+items.map(([k,l,ic])=>`<a href="#${k}" class="${ui.route===k?'on':''}">${icon(ic)}${l}${k==='orders'&&pend?`<span class="n">${pend}</span>`:''}</a>`).join('')).join('');
 $('#ttl').textContent=TITLES[ui.route]||'';$('#tsub').textContent=TSUB[ui.route]||'';
 $('#bellN').innerHTML=pend?`<span class="n">${pend}</span>`:'';
 $('#themeB').innerHTML=icon(isDark()?'sun':'moon');$('#themeB').setAttribute('aria-label',isDark()?'লাইট মোড':'ডার্ক মোড');$('#themeB').title=isDark()?'লাইট মোড':'ডার্ক মোড';
 $('#profB').innerHTML=`<span class="av">${p.avatar?.src?`<img src="${esc(p.avatar.src)}" alt="">`:esc(initials(p.name))}</span><div><b>${esc(p.name)}</b><small>${esc(p.role)}</small></div>`}
function render(){keepFocus(()=>{renderTop();$('#view').innerHTML=V[ui.route]();renderD()});after()}
function after(){if(ui.route==='overview')drawChart();if(ui.route==='homepage'&&ui.homeTab==='hero')heroMedia();LIVE[ui.route]?.();promoLive();pedLive();pop1Live()}
function renderD(){if(!ui.drawer)return;const r=ui.drawer();$('#dT').textContent=r.title;$('#dB').innerHTML=r.body;$('#dF').innerHTML=r.foot||''}
function openD(fn,wide=false){ui.drawer=fn;$('#drawer').classList.toggle('wide',wide);document.body.classList.add('on-d');keepFocus(renderD);after();setTimeout(()=>$('#dB').scrollTop=0)}
function closeD(){ui.drawer=null;ui.drawerPromo=null;ui.pedIdx=null;ui.popEdit=null;document.body.classList.remove('on-d');render()}
function dirty(v=true){ui.dirty=v;$('#savebar').classList.toggle('on',v)}
function persist(){if(B)return;try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast('ব্রাউজারের স্টোরেজ ভরে গেছে — বড় ছবি/ভিডিও স্থায়ীভাবে সেভ হয়নি')}}
function toast(m){const d=document.createElement('div');d.textContent=m;$('#toast').append(d);setTimeout(()=>d.remove(),4200)}
function route(){const h=location.hash.slice(1);ui.route=V[h]?h:'overview';document.body.classList.remove('on-nav');hidePop();render();scrollTo(0,0)}
function hidePop(){const p=$('#pop');p.classList.remove('on');p.innerHTML=''}
function showPop(el,html){const p=$('#pop');p.innerHTML=html;p.classList.add('on');const r=el.getBoundingClientRect();const w=p.offsetWidth,h=p.offsetHeight;
 let top=r.bottom+6;if(top+h>innerHeight-8)top=Math.max(8,r.top-h-6);let left=Math.min(innerWidth-w-8,Math.max(8,r.right-w));p.style.top=top+'px';p.style.left=left+'px'}
function download(name,text,type){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();a.remove();toast('ডাউনলোড শুরু হয়েছে: '+name)}catch(e){navigator.clipboard?.writeText(text).then(()=>toast('ক্লিপবোর্ডে কপি হয়েছে'),()=>toast('ডাউনলোড করা যায়নি'))}}
const csv=rows=>'﻿'+rows.map(r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(',')).join('\n');

/* ================= EVENTS ================= */
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.u!=null){ui[t.dataset.u]=t.value;keepFocus(()=>{if(ui.drawer&&t.closest('#drawer'))renderD();else $('#view').innerHTML=V[ui.route]()});after();return}
 const b=t.dataset.b;if(!b)return;
 let v=t.type==='checkbox'?t.checked:t.type==='number'?(t.value===''?'':+t.value):t.value;
 if(/^promos\.\d+\.code$/.test(b))v=String(v).toUpperCase().replace(/[^A-Z0-9]/g,'');
 setP(b,v);dirty();
 if(t.type==='checkbox'||t.tagName==='SELECT'){render();return}
 if(b.startsWith('products.')&&b.includes('.stock.')){const p=S.products[+b.split('.')[1]];const el=$('#stT');if(el)el.innerHTML='<b>'+stockOf(p)+'</b>'}
 if(b.startsWith('profile.'))renderTop();
 LIVE[ui.route]?.();promoLive();pedLive();pop1Live();
});
document.addEventListener('change',async e=>{const t=e.target;const f=t.files&&t.files[0];if(!f)return;
 const isV=f.type.startsWith('video');let src;
 if(B){t.disabled=true;toast((isV?'ভিডিও':'ছবি')+' আপলোড হচ্ছে… '+f.name);try{src=await B.upload(f)}catch(e){t.disabled=false;t.value='';return toast('আপলোড হয়নি: '+B.errText(e))}t.disabled=false}
 else if(isV)src=URL.createObjectURL(f);else{if(f.size>4e6)toast('ছবিটি বড় (৪MB+) — আসল সাইটে স্বয়ংক্রিয়ভাবে কমপ্রেস হবে');src=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)})}
 const media={src,name:f.name,video:isV,tone:'#2d3a33'};
 if(t.dataset.newslide){S.hero.slides.push({id:uid(),type:isV?'video':'image',media,on:true,kicker_en:'',kicker_bn:'',lines_en:'New slide\nTitle.',lines_bn:'নতুন স্লাইড\nশিরোনাম।',body_en:'',body_bn:'',cta1_en:'Shop now',cta1_bn:'এখনই কিনুন',cta1_href:'/shop',cta2_en:'',cta2_bn:'',cta2_href:''});ui.slide=S.hero.slides.length-1}
 else if(t.dataset.img){const p=t.dataset.img;setP(p,media);if(/^hero\.slides\.\d+\.media$/.test(p))get(p.replace(/\.media$/,'')).type=isV?'video':'image'}
 dirty();render();toast((isV?'ভিডিও':'ছবি')+' যোগ হয়েছে: '+f.name);
});
const pair=x=>x.split(',').map(Number);
const A={
 nav:()=>document.body.classList.toggle('on-nav'),
 closeAll:()=>{document.body.classList.remove('on-nav');if(ui.drawer)closeD()},
 closeD,
 save:async(x,el)=>{if(!B){snap=clone(S);persist();dirty(false);toast('✓ সেভ হয়েছে — সাইটে প্রকাশিত হবে');render();return}
  if(ui.saving)return;ui.saving=true;if(el){el.disabled=true;el.dataset.t=el.textContent;el.textContent='সেভ হচ্ছে…'}
  try{await B.save(S,snap);snap=clone(S);dirty(false);toast('✓ সেভ হয়েছে — ওয়েবসাইটে লাইভ');render()}
  catch(e){console.error(e);toast('সেভ হয়নি: '+B.errText(e))}
  finally{ui.saving=false;if(el&&el.isConnected){el.disabled=false;el.textContent=el.dataset.t||'সেভ করুন'}}},
 discard:()=>{S=clone(snap);dirty(false);toast('পরিবর্তন বাতিল করা হয়েছে');render()},
 themeToggle:()=>setTheme(isDark()?'light':'dark'),
 theme:x=>{setTheme(x);render()},
 prof:(x,el)=>{const p=S.profile;showPop(el,`<header><span class="av">${p.avatar?.src?`<img src="${esc(p.avatar.src)}" alt="">`:esc(initials(p.name))}</span><div><b>${esc(p.name)}</b><small>${esc(p.email)}</small></div></header><a href="#account">${icon('usr')}আমার প্রোফাইল</a><a href="#account">${icon('cog')}অ্যাকাউন্ট ও টিম</a><a href="#delivery">${icon('del')}স্টোর সেটিংস</a><a href="#notifications">${icon('bel')}নোটিফিকেশন</a><button data-a="themeToggle">${icon(isDark()?'sun':'moon')}${isDark()?'লাইট মোড':'ডার্ক মোড'}</button><hr><a href="/" target="_blank" rel="noopener">${icon('ext')}ওয়েবসাইট দেখুন</a><button class="d" data-a="logout">${icon('out')}লগ আউট</button>`)},
 bell:(x,el)=>{const n=S.orders.filter(o=>o.status==='new').slice(0,5);showPop(el,`<header><div><b>নতুন অর্ডার</b><small>${S.orders.filter(o=>o.status==='new').length} টি অপেক্ষমাণ</small></div></header>${n.map(o=>`<button data-a="order" data-x="${o.id}">${icon('ord')}<span style="flex:1">${o.id} · ${esc(o.name)}<br><small class="muted">${fdate(o.date)} · ${tk(o.total)}</small></span></button>`).join('')||'<p class="muted" style="padding:10px">কোনো নতুন অর্ডার নেই</p>'}<hr><a href="#orders" data-a="ostNew">সব নতুন অর্ডার দেখুন →</a>`)},
 logout:()=>{if(B){if(ui.dirty&&!confirm('সেভ না করা পরিবর্তন আছে। তবুও লগ আউট করবেন?'))return;ui.dirty=false;B.signOut()}else toast('লগ আউট (ডেমো) — Supabase যুক্ত করলে লগইন পেজে নিয়ে যাবে')},
 range:x=>{ui.range=x==='custom'?'custom':+x;if(x==='custom'&&!ui.rf){const n=new Date();ui.rt=localDay(n);ui.rf=localDay(new Date(n.getFullYear(),n.getMonth(),1))}render()},
 ost:x=>{ui.ost=x;render()},
 ostGo:()=>{ui.ost='pending'},
 ostNew:()=>{ui.ost='new'},
 order:x=>{hidePop();ui.drawerPromo=null;openD(()=>orderDrawer(x))},
 omenu:(x,el)=>{const o=S.orders.find(q=>q.id===x);const opt=(s,l,ic,c='')=>o.status===s?'':`<button class="${c}" data-a="ostat" data-x="${o.id},${s}">${icon(ic)}${l}</button>`;
  showPop(el,`<header><div><b>${o.id}</b><small>${esc(o.name)} · <span class="pill ${o.status}" style="font-size:11px">${ST[o.status]}</span></small></div></header><button data-a="order" data-x="${o.id}">${icon('eye')}বিস্তারিত দেখুন</button><hr>${opt('confirmed','কনফার্ম করুন','chk')}${opt('shipped','শিপড হিসেবে চিহ্নিত','del')}${opt('completed','সম্পন্ন করুন (টাকা বুঝে পেয়েছি)','chk','ok')}${o.status!=='new'&&o.status!=='cancelled'?opt('new','আবার “নতুন” করুন','clock'):''}<hr><button data-a="copyPhone" data-x="${esc(o.phone)}">${icon('copy')}ফোন নম্বর কপি</button>${o.status!=='cancelled'&&o.status!=='completed'?`<button class="d" data-a="ostat" data-x="${o.id},cancelled">${icon('x')}অর্ডার বাতিল</button>`:''}`)},
 copyPhone:async x=>{try{await navigator.clipboard.writeText(x);toast('কপি হয়েছে: '+x)}catch(e){toast(x)}},
 ostat:async x=>{const [id,s]=x.split(',');const o=S.orders.find(q=>q.id===id);const prev=clone(o);o.status=s;o.history.push({s,t:new Date().toISOString()});
  if(B){try{await B.updateOrder(o)}catch(e){Object.assign(o,prev);render();return toast('স্ট্যাটাস বদলানো যায়নি: '+B.errText(e))}}
  persist();snap.orders=clone(S.orders);render();toast(s==='completed'?'✓ অর্ডার '+id+' সম্পন্ন — বিক্রির হিসাবে যোগ হয়েছে':'অর্ডার '+id+' → '+ST[s])},
 cust:x=>openD(()=>custDrawer(x)),
 csv:()=>download('bunon-orders.csv',csv([['Order','Date','Name','Phone','Email','District','Address','Items','Promo','Delivery','Total','Status']].concat(S.orders.map(o=>[o.id,fdate(o.date),o.name,o.phone,o.email,o.district,o.address,o.items.map(i=>i.qty+'x '+i.name+' ('+i.size+')').join('; '),o.promo,o.fee,o.total,ST[o.status]]))),'text/csv'),
 csvCust:()=>download('bunon-customers.csv',csv([['Name','Phone','Email','District','Latest address','Orders','Total spend','Last order']].concat(Object.values(customers()).map(c=>[c.name,c.phone,c.email,c.district,c.lastAddr,c.n,c.spend,fdate(c.last)]))),'text/csv'),
 sim:()=>{if(B)return;const p=S.products[Math.floor(Math.random()*S.products.length)];const pl=PLACES[Math.floor(Math.random()*PLACES.length)];const nm=NAMES[Math.floor(Math.random()*NAMES.length)];const max=Math.max(...S.orders.map(o=>+o.id.split('-')[1]||0));
  const o=calc(S,{id:'BN-'+(max+1),date:new Date().toISOString(),name:nm,phone:'017'+String(Math.floor(Math.random()*1e8)).padStart(8,'0'),email:'',district:pl[0],area:pl[1],address:'House 7, Road 3, '+pl[1],notes:'',items:[{pid:p.id,name:p.name_en,size:'L',color:S.palette[p.colors[0]]?.[0]||'',qty:1,price:p.price}],promo:'',method:'standard',zone:pl[0]==='Dhaka'?'inside':'outside',payment:'cod',status:'new',history:[{s:'new',t:new Date().toISOString()}]});
  S.orders.unshift(o);snap.orders=clone(S.orders);persist();render();toast('🛍 নতুন অর্ডার '+o.id+' — '+nm+', '+tk(o.total));
  if(S.notify.connected&&S.notify.onNew)setTimeout(()=>toast('✉️ অর্ডারের ইমেইল পাঠানো হয়েছে → '+S.notify.email),900)},
 pNew:()=>{const n={...clone(S.products[0]),id:'p'+uid(),sku:'BN-'+String(S.products.length+1).padStart(3,'0'),name_en:'',name_bn:'',short_en:'',short_bn:'',price:'',compare:'',badge:'New Arrival',colls:['new-arrivals'],colors:[],stock:Object.fromEntries(S.filters.size.items.map(z=>[z,''])),images:[{tone:'#d8cfc2',label:'মেইন ছবি আপলোড করুন'},{tone:'#d8cfc2',label:'ছবি ২'},{tone:'#d8cfc2',label:'ছবি ৩'}],desc_en:'',desc_bn:'',faq:[],published:false,added:localDay(new Date())};
  S.products.unshift(n);dirty();A.pEdit('0')},
 pEdit:x=>{const p=S.products[+x];ui.pedIdx=+x;openD(()=>{ui.pedIdx=S.products.indexOf(p);return productDrawer(ui.pedIdx)},true)},
 pDup:x=>{const c=clone(S.products[+x]);c.id='p'+uid();c.name_en+=' (Copy)';c.sku+='-C';c.published=false;S.products.splice(+x+1,0,c);dirty();render();toast('কপি তৈরি হয়েছে (লুকানো অবস্থায়)')},
 pDel:x=>{S.products.splice(+x,1);dirty();closeD();toast('প্রোডাক্ট মুছে ফেলা হয়েছে — সেভ করলে স্থায়ী হবে')},
 pColl:x=>{const [i,s]=x.split(',');const a=S.products[+i].colls;a.includes(s)?a.splice(a.indexOf(s),1):a.push(s);dirty();render()},
 pColor:x=>{const [i,c]=x.split(',');const a=S.products[+i].colors;a.includes(c)?a.splice(a.indexOf(c),1):a.push(c);dirty();render()},
 addColor:x=>{const n=$('#ncName').value.trim();if(!n)return toast('রঙের নাম লিখুন');const id=n.toLowerCase().replace(/\W+/g,'-')||uid();S.palette[id]=[n,$('#ncHex').value];S.products[+x].colors.push(id);dirty();render()},
 imgMv:x=>{const [i,k,d]=pair(x);mv(S.products[i].images,k,d);dirty();render()},
 faqAdd:x=>{S.products[+x].faq.push({q_en:'',q_bn:'',a_en:'',a_bn:''});dirty();render()},
 faqDel:x=>{const [i,k]=pair(x);S.products[i].faq.splice(k,1);dirty();render()},
 catSt:x=>{const [i,s]=x.split(':');S.categories[+i].status=s;dirty();render()},
 catMv:x=>{const [i,d]=pair(x);mv(S.categories,i,d);dirty();render()},
 catAdd:()=>{const en=$('#ncEn').value.trim(),bn=$('#ncBn').value.trim();if(!en)return toast('ইংরেজি নাম লিখুন');S.categories.push({id:en.toLowerCase().replace(/\W+/g,'-'),en,bn:bn||en,status:'soon'});dirty();render();toast('ক্যাটাগরি যোগ হয়েছে: '+en)},
 colEdit:x=>openD(()=>colDrawer(+x)),
 colMv:x=>{const [i,d]=pair(x);mv(S.collections,i,d);dirty();render()},
 colAdd:()=>{S.collections.push({slug:'new-edit-'+uid().slice(0,3),name_en:'New Edit',name_bn:'নতুন সংগ্রহ',kicker_en:'',kicker_bn:'',desc_en:'',desc_bn:'',image:{tone:'#2a5246',label:'ছবি আপলোড করুন',scene:true},home:false,auto:false});dirty();openD(()=>colDrawer(S.collections.length-1))},
 colDel:x=>{const s=S.collections[+x].slug;S.collections.splice(+x,1);S.products.forEach(p=>p.colls=p.colls.filter(c=>c!==s));dirty();closeD()},
 fAdd:x=>{const F=S.filters;if(x==='color')F.color.items.push({l:'New colour',h:'#888888'});else if(x==='price')F.price.items.push({l:'New range',min:0,max:''});else{const el=$('#add-'+x);const v=el.value.trim();if(!v)return toast('একটি নাম লিখুন');F[x].items.push(v);if(x==='size')S.products.forEach(p=>{if(!(v in p.stock))p.stock[v]=''})}dirty();render()},
 fDel:x=>{const [g,i]=x.split(',');S.filters[g].items.splice(+i,1);dirty();render()},
 sortT:x=>{const s=S.filters.sort[+x];s.on=!s.on;dirty();render()},
 htab:x=>{ui.homeTab=x;render()},
 plang:x=>{ui.plang=x;render()},
 heroPlay:()=>{ui.heroPlay=!ui.heroPlay;render()},
 slideSel:x=>{ui.slide=+x;const act=S.hero.slides.filter(s=>s.on);const k=act.indexOf(S.hero.slides[+x]);if(k>=0)ui.heroIdx=k;ui.tick=0;render()},
 slideMv:x=>{const [i,d]=pair(x);mv(S.hero.slides,i,d);ui.slide=Math.max(0,Math.min(S.hero.slides.length-1,i+d));dirty();render()},
 slideDel:x=>{S.hero.slides.splice(+x,1);ui.slide=0;ui.heroIdx=0;dirty();render()},
 campSide:x=>{S.campaign.side=x;dirty();render()},
 privAdd:()=>{S.priv.cards.push({kicker_en:'',kicker_bn:'',title_en:'New privilege',title_bn:'নতুন সুবিধা',desc_en:'',desc_bn:'',cta_en:'View',cta_bn:'দেখুন',href:'/offers'});dirty();render()},
 privDel:x=>{S.priv.cards.splice(+x,1);dirty();render()},
 privMv:x=>{const [i,d]=pair(x);mv(S.priv.cards,i,d);dirty();render()},
 secMv:x=>{const [i,d]=pair(x);mv(S.sections,i,d);dirty();render()},
 otab:x=>{ui.otab=x;render()},
 promoNew:()=>{const t=ui.otab;const n={id:uid(),type:t,code:t==='banner'?'':'NEWCODE',title_en:'',title_bn:'',sub_en:'',sub_bn:'',dtype:'percent',value:10,min:'',start:localDay(new Date())+'T00:00',end:'',active:false,scope:'all',scopeCats:[],scopeColls:[],scopeProducts:[],limit:'',once:false,showOffers:true,image:{tone:'#183b32',label:'ব্যানার ছবি',scene:true},cta_en:'Shop now',cta_bn:'এখনই কিনুন',href:'/offers'};S.promos.unshift(n);dirty();A.promoEdit('0')},
 promoEdit:x=>{const p=S.promos[+x];if(!p.image)p.image={tone:'#183b32',label:'ব্যানার ছবি',scene:true};ui.psq='';ui.drawerPromo=+x;openD(()=>{ui.drawerPromo=S.promos.indexOf(p);return promoDrawer(ui.drawerPromo)})},
 promoDel:x=>{S.promos.splice(+x,1);dirty();closeD()},
 scope:x=>{const [i,s]=x.split(':');S.promos[+i].scope=s;dirty();render()},
 scopeT:(x,el)=>{const [i,k,id]=x.split(',');const p=S.promos[+i];const a=p[k]||(p[k]=[]);a.includes(id)?a.splice(a.indexOf(id),1):a.push(id);dirty();render()},
 scopeAll:x=>{const [i,on]=pair(x);S.promos[i].scopeProducts=on?S.products.map(p=>p.id):[];dirty();render()},
 popAdd:()=>{S.popup.items.unshift({id:uid(),on:false,image:{tone:'#2a5246',label:'ছবি আপলোড করুন',scene:true},kicker_en:'',kicker_bn:'',title_en:'New offer',title_bn:'নতুন অফার',body_en:'',body_bn:'',code:'',cta_en:'Shop now',cta_bn:'এখনই কিনুন',href:'/shop',start:localDay(new Date())+'T00:00',end:''});dirty();A.popEdit('0')},
 popEdit:x=>{const it=S.popup.items[+x];ui.popEdit=+x;openD(()=>{ui.popEdit=S.popup.items.indexOf(it);return popDrawer(ui.popEdit)})},
 popDel:x=>{S.popup.items.splice(+x,1);dirty();closeD()},
 popMv:x=>{const [i,d]=pair(x);mv(S.popup.items,i,d);dirty();render()},
 popPrev:()=>{const n=S.popup.items.filter(x=>x.on).length||1;ui.popIdx=(ui.popIdx-1+n)%n;popLive()},
 popNext:()=>{const n=S.popup.items.filter(x=>x.on).length||1;ui.popIdx=(ui.popIdx+1)%n;popLive()},
 chAdd:()=>{S.story.chapters.push({id:uid(),kicker_en:'',kicker_bn:'',title_en:'',title_bn:'',body_en:'',body_bn:'',image:{tone:'#8a7148',label:'ছবি আপলোড করুন',scene:true}});dirty();render()},
 chDel:x=>{S.story.chapters.splice(+x,1);dirty();render()},
 chMv:x=>{const [i,d]=pair(x);mv(S.story.chapters,i,d);dirty();render()},
 ftab:x=>{ui.ftab=x;render()},
 page:x=>{ui.page=x;render()},
 pgAdd:()=>{S.footer.pages[ui.page].sections.push({h_en:'',h_bn:'',b_en:'',b_bn:''});dirty();render()},
 pgDel:x=>{S.footer.pages[ui.page].sections.splice(+x,1);dirty();render()},
 pgMv:x=>{const [i,d]=pair(x);mv(S.footer.pages[ui.page].sections,i,d);dirty();render()},
 socAdd:()=>{const used=S.footer.social.map(s=>s.net);const net=Object.keys(NETS).find(k=>!used.includes(k))||'Facebook';S.footer.social.push({net,url:'',on:true});dirty();render()},
 socDel:x=>{S.footer.social.splice(+x,1);dirty();render()},
 fgAdd:()=>{S.footer.faqs.push({g_en:'',g_bn:'',items:[{q_en:'',q_bn:'',a_en:'',a_bn:''}]});dirty();render()},
 fgDel:x=>{S.footer.faqs.splice(+x,1);dirty();render()},
 fqAdd:x=>{S.footer.faqs[+x].items.push({q_en:'',q_bn:'',a_en:'',a_bn:''});dirty();render()},
 fqDel:x=>{const [g,q]=pair(x);S.footer.faqs[g].items.splice(q,1);dirty();render()},
 mailOn:()=>{if(!/\S+@\S+\.\S+/.test(S.notify.email))return toast('সঠিক ইমেইল ঠিকানা লিখুন');S.notify.connected=true;dirty();render();toast(B?'চালু হয়েছে — “সেভ করুন” চাপুন':'ইমেইল সংযুক্ত হয়েছে (ডেমো)')},
 mailOff:()=>{S.notify.connected=false;dirty();render()},
 mailTest:async()=>{if(!B)return toast('টেস্ট মেইল পাঠানো হয়েছে → '+S.notify.email+' (ডেমো)');toast('টেস্ট মেইল পাঠানো হচ্ছে…');try{await B.testMail();toast('✓ টেস্ট মেইল পাঠানো হয়েছে → '+S.notify.email)}catch(e){toast('মেইল যায়নি: '+B.errText(e)+' — গাইডের “ইমেইল নোটিফিকেশন” ধাপ দেখুন')}},
 avDel:()=>{S.profile.avatar=null;dirty();render()},
 pwChange:async()=>{const a=$('#pw1').value,b=$('#pw2').value;if(!$('#pw0').value)return toast('বর্তমান পাসওয়ার্ড লিখুন');if(a.length<8)return toast('নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে');if(a!==b)return toast('দুটি পাসওয়ার্ড মেলেনি');
  if(B){try{await B.changePassword($('#pw0').value,a)}catch(e){return toast('পাসওয়ার্ড বদলানো যায়নি: '+B.errText(e))}}
  ['#pw0','#pw1','#pw2'].forEach(s=>$(s).value='');toast(B?'✓ পাসওয়ার্ড আপডেট হয়েছে':'পাসওয়ার্ড আপডেট হয়েছে (ডেমো)')},
 tmAdd:async()=>{const em=$('#tmEmail').value.trim();if(!/\S+@\S+\.\S+/.test(em))return toast('সঠিক ইমেইল লিখুন');const role=$('#tmRole').value;
  if(B){try{await B.addAdmin(em,role)}catch(e){return toast(/user_not_found/.test(e.message)?'আগে Supabase → Authentication → Users থেকে এই ইমেইলটি “Invite user” করুন, তারপর আবার যোগ করুন':'যোগ করা যায়নি: '+B.errText(e))}
   S.team.push({name:em.split('@')[0],email:em,role});render();return toast('✓ টিমে যোগ হয়েছে: '+em)}
  S.team.push({name:em.split('@')[0],email:em,role});dirty();render();toast('আমন্ত্রণ পাঠানো হবে: '+em)},
 tmDel:async x=>{const m=S.team[+x];if(B){try{await B.removeAdmin(m.email)}catch(e){return toast('সরানো যায়নি: '+B.errText(e))}S.team.splice(+x,1);render();return toast('টিম থেকে সরানো হয়েছে')}S.team.splice(+x,1);dirty();render()},
 exportJson:()=>download('bunon-backup-'+localDay(new Date())+'.json',JSON.stringify(S,null,2),'application/json'),
 reset:()=>{if(B)return;try{localStorage.removeItem(K)}catch(e){}S=seed();snap=clone(S);dirty(false);render();toast('ডেমো রিসেট হয়েছে')}
};
document.addEventListener('click',e=>{
 if(!e.target.closest('#pop')&&!e.target.closest('[data-a=omenu],[data-a=prof],[data-a=bell]'))hidePop();
 const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const a=el.dataset.a;
 if(el.tagName==='INPUT'&&el.type==='checkbox'){A[a]?.(el.dataset.x,el);return}
 if(el.tagName==='A'&&!['ostGo','ostNew'].includes(a))e.preventDefault();
 if(el.closest('#pop')&&a!=='themeToggle')setTimeout(hidePop);
 if(el.hasAttribute('data-confirm')&&!el.dataset.armed){el.dataset.armed=1;const t=el.textContent;el.textContent='নিশ্চিত? আবার চাপুন';setTimeout(()=>{if(el.isConnected){delete el.dataset.armed;el.textContent=t}},3000);return}
 A[a]?.(el.dataset.x,el)});
document.addEventListener('click',e=>{const a=e.target.closest('#pop a[href^="#"]');if(a)hidePop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#pop').classList.contains('on'))hidePop();else if(ui.drawer)closeD()}if(e.key==='Enter'&&e.target.matches('tr.cl'))e.target.click()});
window.addEventListener('hashchange',route);
window.addEventListener('scroll',hidePop,{passive:true});
window.addEventListener('beforeunload',e=>{if(ui.dirty){e.preventDefault();e.returnValue=''}});
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(ui.theme==='system')renderTop()});
setInterval(()=>{if(ui.route==='homepage'&&ui.homeTab==='hero'&&ui.heroPlay&&!document.hidden){ui.tick++;if(ui.tick>=Math.max(2,+S.hero.interval||6)){ui.tick=0;heroNext()}}},1000);
/* blob: video URLs don't survive a reload */
(function fix(o){if(o&&typeof o==='object'){for(const k in o){if(k==='src'&&typeof o[k]==='string'&&o[k].startsWith('blob:'))o[k]=null;else fix(o[k])}}})(S);
applyTheme();
/* Start: backend.js calls BUNON_START(api, state) after login, or BUNON_START() for the local demo. */
let started=false;
window.BUNON_START=(api,state)=>{if(started)return;started=true;
 if(api){B=api;S=state;snap=clone(S);document.body.classList.add('live');
  B.onOrder(o=>{if(S.orders.some(q=>q.id===o.id))return;S.orders.unshift(o);snap.orders=clone(S.orders);if(ui.route==='overview'||ui.route==='orders'||ui.route==='customers')render();else renderTop();toast('🛍 নতুন অর্ডার '+o.id+' — '+o.name+', '+tk(o.total))});
  B.onOrderUpdate(o=>{const i=S.orders.findIndex(q=>q.id===o.id);if(i<0)return;S.orders[i]=o;snap.orders=clone(S.orders);if(['overview','orders','customers'].includes(ui.route))render()})}
 route()};
}
