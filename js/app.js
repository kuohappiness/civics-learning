CH.sort((a,b)=>a.no-b.no);
const SUBNAME={}; CH.forEach(c=>c.map.forEach(s=>{SUBNAME[s.id]=s.title; s.subs.forEach(([id,t])=>SUBNAME[id]=s.title.split(' ')[0]+' › '+t)}));
let C=null, MAP, READ, PRACTICE, CARDS, COLORKEY;
function setCh(no){const c=CH.find(x=>x.no===no)||CH[0]; if(c===C) return; C=c; MAP=c.map;READ=c.read;PRACTICE=c.practice;CARDS=c.cards;COLORKEY=c.colorkey; prac=newPrac(0);}
/* ---------- family tree ---------- */
const P = {}; // id -> {id,label,x,g,sex}
[['gf','祖父',300,0,'m'],['gm','祖母',400,0,'f'],['mgf','外公',700,0,'m'],['mgm','外婆',800,0,'f'],
 ['bm','伯母',40,1,'f'],['bf','伯父',130,1,'m'],['gu','姑姑',230,1,'f'],['gz','姑丈',320,1,'m'],['fa','父親',420,1,'m'],['mo','母親',510,1,'f'],
 ['jj','舅舅',610,1,'m'],['jm','舅媽',700,1,'f'],['ay','阿姨',800,1,'f'],['yz','姨丈',890,1,'m'],
 ['tg','堂哥',40,2,'m'],['sl','莎莉',130,2,'f','伯父養女'],['bd','表弟',275,2,'m','姑姑之子'],['me','小琪',380,2,'f'],['gg','哥哥',470,2,'m'],['ds','大嫂',560,2,'f'],
 ['bj','表姊',655,2,'f','舅舅之女'],['bg','表哥',845,2,'m','阿姨之子'],['zz','姪子',515,3,'m']
].forEach(([id,label,x,g,sex,sub])=>P[id]={id,label,x,g,sex,sub});
const MARRY = [['gf','gm'],['mgf','mgm'],['bf','bm'],['gu','gz'],['fa','mo'],['jj','jm'],['ay','yz'],['gg','ds']];
const KIDS = [ // [parents, children, adoptedIds]
 [['gf','gm'],['bf','gu','fa'],[]],[['mgf','mgm'],['mo','jj','ay'],[]],[['bf','bm'],['tg','sl'],['sl']],
 [['gu','gz'],['bd'],[]],[['fa','mo'],['me','gg'],[]],[['jj','jm'],['bj'],[]],[['ay','yz'],['bg'],[]],[['gg','ds'],['zz'],[]]
];
const parentsOf = {}, adoptedEdge = new Set(), spouseOf = {};
KIDS.forEach(([ps,cs,ad])=>cs.forEach(c=>{parentsOf[c]=ps.slice(); if(ad.includes(c)) ps.forEach(p=>adoptedEdge.add(p+'>'+c));}));
MARRY.forEach(([a,b])=>{(spouseOf[a]=spouseOf[a]||[]).push(b);(spouseOf[b]=spouseOf[b]||[]).push(a);});
const GY = [50,180,310,440], BW=74, BH=40;

function upChains(a){ // id -> path from a up to that ancestor (list of ids)
  const res = {[a]:[a]}; const q=[a];
  while(q.length){const x=q.shift(); (parentsOf[x]||[]).forEach(p=>{if(!res[p]){res[p]=res[x].concat(p);q.push(p);}});}
  return res;
}
function bloodPath(a,b){
  if(a===b) return null;
  const A=upChains(a), B=upChains(b); let best=null;
  for(const anc in A){ if(B[anc]){ const len=A[anc].length+B[anc].length; if(!best||len<best.len) best={anc,len}; } }
  if(!best) return null;
  const up=A[best.anc], down=B[best.anc].slice().reverse(); // down: anc ... b
  const path = up.concat(down.slice(1));
  const direct = (best.anc===a||best.anc===b);
  const adopted = path.some((x,i)=>i>0 && (adoptedEdge.has(x+'>'+path[i-1])||adoptedEdge.has(path[i-1]+'>'+x)));
  return {path, direct, adopted};
}
function steps(path,kindFirst){ // build step list [{from,to,kind}]
  const out=[]; for(let i=1;i<path.length;i++){const x=path[i-1],y=path[i];
    const k = adoptedEdge.has(x+'>'+y)||adoptedEdge.has(y+'>'+x)?'a':'b'; out.push({from:x,to:y,kind:k});} return out;
}
function classify(a,b){
  if(a===b) return null;
  if((spouseOf[a]||[]).includes(b)) return {cat:'spouse',name:'配偶',pat:'配',st:[{from:a,to:b,kind:'m'}]};
  const bp=bloodPath(a,b);
  if(bp){ const name = bp.adopted ? (bp.direct?'法定血親（直系）':'旁系血親（經收養，屬法定血親）') : (bp.direct?'直系血親':'旁系血親');
    return {cat:bp.adopted?'adopt':'blood',sub:bp.direct?'直系':'旁系',name,pat:'血',st:steps(bp.path)}; }
  for(const s of (spouseOf[b]||[])){ const p=bloodPath(a,s); if(p) return {cat:'inlaw',name:'姻親（血親的配偶）',pat:'血→配',st:steps(p.path).concat({from:s,to:b,kind:'m'})}; }
  for(const s of (spouseOf[a]||[])){ if(s===b) continue; const p=bloodPath(s,b); if(p) return {cat:'inlaw',name:'姻親（配偶的血親）',pat:'配→血',st:[{from:a,to:s,kind:'m'}].concat(steps(p.path))}; }
  for(const s of (spouseOf[a]||[])) for(const t of (spouseOf[b]||[])){ const p=bloodPath(s,t); if(p) return {cat:'inlaw',name:'姻親（配偶的血親的配偶）',pat:'配→血→配',st:[{from:a,to:s,kind:'m'}].concat(steps(p.path),[{from:t,to:b,kind:'m'}])}; }
  // none: find any connecting path by BFS for display
  const adj={}; const add=(x,y,k)=>{(adj[x]=adj[x]||[]).push([y,k]);};
  Object.keys(parentsOf).forEach(c=>parentsOf[c].forEach(p=>{const k=adoptedEdge.has(p+'>'+c)?'a':'b';add(c,p,k);add(p,c,k);}));
  MARRY.forEach(([x,y])=>{add(x,y,'m');add(y,x,'m');});
  const prev={[a]:null}; const q=[a];
  while(q.length){const x=q.shift(); if(x===b)break; (adj[x]||[]).forEach(([y,k])=>{if(!(y in prev)){prev[y]=[x,k];q.push(y);}});}
  const st=[]; let cur=b; while(prev[cur]){const [x,k]=prev[cur]; st.unshift({from:x,to:cur,kind:k}); cur=x;}
  const pat = compress(st);
  return {cat:'none',name:'沒有親屬關係',pat,st};
}
function compress(st){ const seq=[]; st.forEach(s=>{const k=s.kind==='m'?'配':'血'; if(seq[seq.length-1]!==k) seq.push(k);}); return seq.join('→'); }
const CATNAME = {blood:'血親',adopt:'法定血親',inlaw:'姻親',spouse:'配偶',none:'沒有親屬關係'};

/* ======================= STATE ======================= */
const store = {
  get(k,d){try{const v=localStorage.getItem('civics-'+k);return v?JSON.parse(v):d;}catch(e){return d;}},
  set(k,v){try{localStorage.setItem('civics-'+k,JSON.stringify(v));}catch(e){}}
};
let mistakes = store.get('mistakes',{});
let done = store.get('done',{});
function miss(tag){mistakes[tag]=(mistakes[tag]||0)+1;store.set('mistakes',mistakes);renderMap();}
function markDone(id){done[id]=1;store.set('done',done);}
const TAGINFO={}; CH.forEach(c=>Object.assign(TAGINFO,c.tags));

/* ======================= RENDER: map & crumb ======================= */
const $ = s=>document.querySelector(s);
let route = {view:'home',arg:null}; let curSub=null;
function renderMap(){
  const tot = Object.values(mistakes).reduce((a,b)=>a+b,0);
  let h=`<div class="brand"><a href="#home" style="padding:0;color:inherit">公民學習</a><small>國中社會 1上 第三篇 公民身分及社群</small></div><div class="chtabs">${CH.map(c=>`<a href="#c${c.no}" class="${c===C&&route.view!=='home'?'on':''}" title="${c.title}">L${c.no}</a>`).join('')}</div>`;
  h+=`<h4>課文地圖</h4><a href="#c${C.no}" class="sec ${route.view==='chome'?'on':''}">第 ${C.no} 章　${C.title}</a>`;
  MAP.forEach(s=>{
    const secOn = route.view==='read'&&route.arg===s.id;
    h+=`<a href="#read-${s.id}" class="sec ${secOn&&!curSub?'on':''}">${s.title}</a>`;
    s.subs.forEach(([id,t])=>h+=`<a href="#read-${id}" class="sub ${secOn&&curSub===id?'on':''}" data-sub="${id}">${t}</a>`);
  });
  h+=`<h4>練習</h4>`;
  [['tool',C.toolName],['practice','情境練習'],['cards','比較卡'],['weak','我的弱點']].forEach(([v,t])=>{
    h+=`<a href="#${v}" class="mode ${route.view===v?'on':''}"><span>${t}</span>${v==='weak'&&tot?`<span class="cnt">${tot}</span>`:''}</a>`;
  });
  $('#map').innerHTML=h;
}
function renderCrumb(){
  const parts=route.view==='home'?['全部章節']:[`第 ${C.no} 章 ${C.title}`];
  if(route.view==='read'){ const s=MAP.find(x=>x.id===route.arg); parts.push(s.title); if(curSub) parts.push(s.subs.find(x=>x[0]===curSub)[1]); }
  else if(route.view!=='home'&&route.view!=='chome'){ parts.push({tool:C.toolName,practice:'情境練習',cards:'比較卡',weak:'我的弱點'}[route.view]); }
  $('#crumb').innerHTML='<span>你現在在</span>'+parts.map((p,i)=>i===parts.length-1?`<b>${p}</b>`:`<span>${p}</span><span class="sep">›</span>`).join('');
}

/* ======================= RENDER: side term panel ======================= */
function showTerm(w){
  const g=G[w]; if(!g) return;
  document.querySelectorAll('.term').forEach(e=>e.classList.toggle('cur',e.dataset.t===w));
  $('#side').innerHTML=`<div class="lbl">專有名詞</div><h3>${w}</h3><div class="def">${g.def}</div><div class="ex">${g.ex}</div>
   <div class="vs"><h4>容易搞混</h4>${g.vs.map(([n,t])=>`<div class="item">${G[n]?`<b data-t="${n}" tabindex="0">${n}</b>`:`<strong>${n}</strong>`}：${t}</div>`).join('')}</div>
   <div class="where">課本位置：${SUBNAME[g.at]}　<a href="#read-${g.at}">去讀這段</a></div>`+sideChecks();
}
function sideChecks(){
  const s = route.view==='read'? MAP.find(x=>x.id===route.arg) : null;
  if(!s) return '';
  return `<div class="checks"><div class="lbl">這一節的學習 check</div><ul>${s.checks.map(c=>`<li>${c}</li>`).join('')}</ul></div>`;
}
function sideDefault(){
  const hints = {home:'這一章要回答三個問題，左邊地圖會一直告訴你現在在哪裡。',read:'點課文中有底線的<span class="term" style="cursor:default">專有名詞</span>，這裡會出現定義和「容易跟誰搞混」。',
    tool:C&&C.tool==='tree'?'點家族樹裡任何人當「我」，再點另一個人，就會畫出路徑並判斷關係。':'每一列選一個分類。答錯會出現判斷提示，答對會說明原因。',chome:'這一章要回答的問題列在中間，點一題就跳到對應的課文。',practice:'先點題目的紅框字，選項才會出現。文章裡的顏色是幫你標好的線索；同一個概念答對越多次，提示會越少。答錯會出現提示和二選一線索題。',
    cards:'每張卡片最後有快問快答，答錯會記到「我的弱點」。',weak:'錯越多次的概念排在越上面，點「重練」回到對應的課文或比較卡。'};
  $('#side').innerHTML=`<div class="lbl">名詞卡</div><p class="placeholder">${hints[route.view]||''}</p>`+sideChecks();
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-t]'); if(t) showTerm(t.dataset.t);});
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const t=e.target.closest('[data-t]'); if(t) showTerm(t.dataset.t);}});

/* ======================= quiz widget ======================= */
function quizHTML(qz,id){
  const L='ABCD';
  return `<div class="quiz" data-q="${id}"><div class="qlabel">定位小測</div><div class="q">${qz.q}</div><div class="opts">${qz.opts.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${L[i]}</span><span>${o}</span></button>`).join('')}</div><div class="fbwrap"></div></div>`;
}
function bindQuiz(root,qz,onRight){
  const box=root; let missed=false;
  box.querySelectorAll('.opt').forEach(btn=>btn.addEventListener('click',()=>{
    const i=+btn.dataset.i; const fb=box.querySelector('.fbwrap');
    if(i===qz.ans){ btn.classList.add('right'); box.querySelectorAll('.opt').forEach(b=>b.disabled=true);
      fb.innerHTML=`<div class="fb done">${qz.exp}</div>`; onRight&&onRight(missed); }
    else{ btn.classList.add('wrong'); btn.disabled=true; if(!missed){missed=true; miss(qz.tag);} fb.innerHTML=`<div class="fb hint">${(qz.hints||{})[i]||'再想想看。'}</div>`; }
  }));
}

/* ======================= VIEWS ======================= */
function vPortal(){
  $('#view').innerHTML=`<h1>公民身分及社群</h1><ul class="lede"><li>選一章開始。每章都有：<b>課文導讀</b>、<b>互動工具</b>、<b>情境練習</b>、<b>比較卡</b></li><li>答錯的概念會統一記到「我的弱點」</li></ul>
  <div class="portal">${CH.map(c=>`<a href="#c${c.no}" class="pcard"><span class="pno">第 ${c.no} 章</span><b>${c.title}</b><ul>${c.home.qs.map(q=>`<li>${q[0]}</li>`).join('')}</ul><span class="ptool">互動工具：${c.toolName}</span></a>`).join('')}</div>`;
}
function vHome(){
  const H=C.home;
  $('#view').innerHTML=`<h1>${C.title}</h1><ul class="lede">${H.intro}</ul>
  <div class="block"><div class="scene">${H.scene}</div><p><b>想一想：</b>${H.think}</p></div>
  <div class="block"><h2>這一章要回答的問題</h2><ul class="qs">${H.qs.map(q=>`<li><a href="#read-${q[1]}">${q[0]}<span>${SUBNAME[q[1]]}</span></a></li>`).join('')}</ul></div>
  <div class="block"><h2>練習模式</h2><div class="modes">
   <a href="#tool"><b>${C.toolName}</b><span>${C.toolDesc||'點兩個人，看路徑判斷是血親、姻親還是沒有關係'}</span></a>
   <a href="#practice"><b>情境練習</b><span>段考題型：先點方向字，選錯有提示和線索題</span></a>
   <a href="#cards"><b>比較卡</b><span>容易搞混的名詞放在一起比</span></a>
   <a href="#weak"><b>我的弱點</b><span>錯過的概念統計，一鍵重練</span></a></div></div>`;
}
function vSorters(){
  let h=`<h1>${C.toolName}</h1><ul class="lede">${C.toolIntro||''}</ul>`+COLORKEY;
  C.sorters.forEach(so=>{h+=`<div class="block" data-so="${so.id}"><h2>${so.title}</h2>${so.rule?`<div class="card-rule">${so.rule}</div>`:''}<div class="srows">${so.items.map((it,i)=>`<div class="srow" data-i="${i}"><div class="stxt">${it.t}</div><div class="sbtns">${so.buckets.map((b,bi)=>`<button data-b="${bi}">${b}</button>`).join('')}</div><div class="swhy"></div></div>`).join('')}</div><p class="score"></p></div>`;});
  $('#view').innerHTML=h;
  C.sorters.forEach(so=>{const box=document.querySelector(`[data-so="${so.id}"]`); let right=0,missed=0;
    box.querySelectorAll('.srow').forEach(row=>{const it=so.items[+row.dataset.i]; let first=true;
      row.querySelectorAll('button').forEach(b=>b.onclick=()=>{const bi=+b.dataset.b; const why=row.querySelector('.swhy');
        if(bi===it.a){b.classList.add('right'); row.querySelectorAll('button').forEach(x=>x.disabled=true); why.className='swhy ok'; why.innerHTML=it.why; if(first) right++; }
        else{b.classList.add('wrong'); b.disabled=true; why.className='swhy no'; why.innerHTML=(so.bhint&&so.bhint[bi])||'再想想。'; if(first){first=false;missed++;miss(so.tag);} return;}
        box.querySelector('.score').textContent=`一次就答對 ${right} / ${so.items.length} 題`;
      });});});
}
function vRead(id){
  const R=READ[id]; const s=MAP.find(x=>x.id===id);
  let h=`<h1>${s.title}</h1><ul class="lede">${R.lede}</ul>`+COLORKEY;
  R.blocks.forEach(b=>{h+=`<section class="block" id="${b.id}" data-sub="${b.id}"><h2><span class="num">${b.n}</span>${b.t}</h2>${b.html}${quizHTML(b.quiz,b.id)}</section>`;});
  const idx=MAP.findIndex(x=>x.id===id); const nx=MAP[idx+1];
  h+= nx?`<a class="next" style="display:inline-block;text-decoration:none" href="#read-${nx.id}">下一節：${nx.title}</a>`:`<a class="next" style="display:inline-block;text-decoration:none" href="#tool">讀完了，去練習「${C.toolName}」</a>`;
  $('#view').innerHTML=h;
  R.blocks.forEach(b=>bindQuiz(document.querySelector(`.quiz[data-q="${b.id}"]`),b.quiz));
  // track current subheading
  if(window._io) window._io.disconnect();
  const io=new IntersectionObserver(ents=>{ents.forEach(en=>{if(en.isIntersecting){curSub=en.target.dataset.sub;renderMap();renderCrumb();}})},{root:$('#main').scrollHeight>$('#main').clientHeight?$('#main'):null,rootMargin:'-20% 0px -60% 0px'});
  document.querySelectorAll('section[data-sub]').forEach(el=>io.observe(el)); window._io=io;
}

/* ---------- tree view ---------- */
let tree = {mode:'explore', me:'me', target:null, ch:null, score:{right:0,total:0}};
function treeSVG(res){
  const cx=id=>P[id].x, cy=id=>GY[P[id].g];
  let s=`<svg viewBox="-10 0 950 ${GY[3]+BH+20}" role="img" aria-label="小琪的家族樹">`;
  // child edges
  KIDS.forEach(([ps,cs,ad])=>{
    const mx=(cx(ps[0])+cx(ps[1]))/2, py=cy(ps[0]), barY=py+BH/2+44;
    const xs=cs.map(cx).concat(mx); s+=`<path class="edge" d="M${mx},${py} V${barY}"/><path class="edge" d="M${Math.min(...xs)},${barY} H${Math.max(...xs)}"/>`;
    cs.forEach(c=>s+=`<path class="edge ${ad.includes(c)?'adopt':''}" d="M${cx(c)},${barY} V${cy(c)-BH/2}"/>`);
  });
  MARRY.forEach(([a,b])=>s+=`<line class="marry" x1="${cx(a)}" y1="${cy(a)}" x2="${cx(b)}" y2="${cy(b)}"/>`);
  // highlighted path
  const onPath=new Set();
  if(res){ res.st.forEach(st=>{onPath.add(st.from);onPath.add(st.to);
    const x1=cx(st.from),y1=cy(st.from),x2=cx(st.to),y2=cy(st.to);
    if(st.kind==='m') s+=`<line class="path-marry" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    else { const up = P[st.to].g<P[st.from].g; const par=up?st.to:st.from, kid=up?st.from:st.to;
      const ps=parentsOf[kid]; const mx=(cx(ps[0])+cx(ps[1]))/2, barY=cy(par)+BH/2+44;
      const d=`M${cx(par)},${cy(par)} L${mx},${cy(par)} V${barY} H${cx(kid)} V${cy(kid)}`;
      s+=`<path class="path-blood" ${st.kind==='a'?'stroke-dasharray="8 6"':''} d="${up?reversePath(cx(kid),cy(kid),cx(par),cy(par),mx,barY):d}"/>`; }
  });}
  Object.values(P).forEach(p=>{
    const cls=['node']; if(p.id===tree.me) cls.push('me'); if(p.id===tree.target) cls.push('target'); if(onPath.has(p.id)) cls.push('onpath');
    s+=`<g class="${cls.join(' ')}" data-p="${p.id}" tabindex="0" role="button" aria-label="${p.label}"><rect x="${p.x-BW/2}" y="${GY[p.g]-BH/2}" width="${BW}" height="${BH}" rx="${p.sex==='f'?18:6}"/>
      <text x="${p.x}" y="${GY[p.g]+(p.sub?0:5)}" text-anchor="middle">${p.label}</text>${p.sub?`<text class="sub" x="${p.x}" y="${GY[p.g]+14}" text-anchor="middle">${p.sub}</text>`:''}</g>`;
  });
  return s+'</svg>';
}
function reversePath(kx,ky,px,py,mx,barY){return `M${kx},${ky} V${barY} H${mx} V${py} L${px},${py}`;}
function chainHTML(res){
  let h=`<div class="chain"><span class="p">${P[res.st[0].from].label}</span>`;
  res.st.forEach(st=>{const k=st.kind==='m'?['m','配']:st.kind==='a'?['a','收養']:['b','血']; h+=`<span class="s ${k[0]}">—${k[1]}→</span><span class="p">${P[st.to].label}</span>`;});
  return h+'</div>';
}
function ruleHTML(res){
  const rows=[['血（只走血緣）','血親：直上直下＝直系，有轉彎＝旁系；有收養＝法定血親'],['配','配偶'],['血→配','姻親：血親的配偶'],['配→血','姻親：配偶的血親'],['配→血→配','姻親：配偶的血親的配偶'],['其他（如 血→配→血）','沒有親屬關係（例：親家）']];
  const hit = res.cat==='blood'||res.cat==='adopt'?0: res.cat==='spouse'?1: res.pat==='血→配'?2: res.pat==='配→血'?3: res.pat==='配→血→配'?4:5;
  return `<div class="rulebox">${rows.map((r,i)=>`<span class="pat ${i===hit?'hit':''}">${r[0]}</span><span class="${i===hit?'hit':''}">${r[1]}</span>`).join('')}</div>`;
}
function vTree(){
  const res = tree.target? classify(tree.me,tree.target):null;
  let panel='';
  if(tree.mode==='explore'){
    panel = !tree.target? `<p>現在的「我」是 <b>${P[tree.me].label}</b>。點家族樹裡另一個人，看看他是「${P[tree.me].label}」的什麼親屬。想換「我」，先點下面的按鈕再點人。</p>`
     : `<div class="verdict">對${P[tree.me].label}來說，${P[tree.target].label}是：<span class="tag t-${res.cat}" style="font-size:18px;line-height:30px;vertical-align:middle">${res.name}</span></div>
        <p style="margin:6px 0 0">路徑（從「我」開始走）：</p>${chainHTML(res)}<p style="margin:4px 0">路徑可以縮寫成 <b>${res.pat}</b>，對照下表：</p>${ruleHTML(res)}`;
  } else {
    const c=tree.ch;
    panel = `<div class="challenge"><p class="score">答對 ${tree.score.right} / ${tree.score.total} 題</p>
      <div class="verdict">對<b>${P[c.a].label}</b>來說，<b>${P[c.b].label}</b>是？</div>
      <div class="opts" style="margin-top:10px">${['直系血親','旁系血親','法定血親','姻親','配偶','沒有親屬關係'].map((o,i)=>`<button class="opt" data-c="${o}"><span>${o}</span></button>`).join('')}</div>
      <div id="chfb"></div></div>`;
  }
  $('#view').innerHTML=`<h1>親屬家族樹</h1><p class="lede">這是課本「小琪」的家族，另外加了伯父收養的莎莉、哥哥的太太（大嫂）和姪子。圓角框是女性，方框是男性；稱謂都是從小琪的角度叫的。</p>
   <div class="treebar"><div class="seg"><button data-mode="explore" class="${tree.mode==='explore'?'on':''}">自由探索</button><button data-mode="challenge" class="${tree.mode==='challenge'?'on':''}">挑戰題</button></div>
    ${tree.mode==='explore'?`<button class="ghost" id="pickme">${tree.picking?'請點一個人當「我」':'換一個人當「我」'}</button><button class="ghost" id="clr">清除</button>`:`<button class="ghost" id="nextch">下一題</button>`}</div>
   <div class="treewrap">${treeSVG(tree.mode==='challenge'?(tree.ch&&tree.ch.shown?classify(tree.ch.a,tree.ch.b):null):res)}</div>
   <div class="legend"><span><i style="border-color:var(--muted)"></i>親子</span><span><i style="border-color:var(--adopt);border-top-style:dashed"></i>收養</span><span><i style="border-color:var(--inlaw)"></i>婚姻</span><span><i style="border-color:var(--blood);border-top-width:5px"></i>走過的血緣線</span><span><i style="border-color:var(--inlaw);border-top-width:5px"></i>走過的婚姻線</span></div>
   <div class="block result">${panel}</div>`;
  document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{tree.mode=b.dataset.mode; if(tree.mode==='challenge'&&!tree.ch) newChallenge(); vTree();});
  document.querySelectorAll('.node').forEach(n=>{const f=()=>{
    if(tree.mode!=='explore') return; const id=n.dataset.p;
    if(tree.picking){tree.me=id;tree.target=null;tree.picking=false;} else if(id!==tree.me){tree.target=id;}
    vTree();}; n.onclick=f; n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f();}};});
  const pm=$('#pickme'); if(pm) pm.onclick=()=>{tree.picking=!tree.picking; vTree();};
  const cl=$('#clr'); if(cl) cl.onclick=()=>{tree.me='me';tree.target=null;tree.picking=false;vTree();};
  const nx=$('#nextch'); if(nx) nx.onclick=()=>{newChallenge();vTree();};
  if(tree.mode==='challenge'){ const c=tree.ch; const r=classify(c.a,c.b);
    const truth = r.cat==='blood'?(r.sub==='直系'?'直系血親':'旁系血親'): r.cat==='adopt'?'法定血親': r.cat==='inlaw'?'姻親': r.cat==='spouse'?'配偶':'沒有親屬關係';
    if(c.shown){ markChallenge(truth,r); }
    document.querySelectorAll('.challenge .opt').forEach(b=>b.onclick=()=>{
      if(c.shown) return; const pick=b.dataset.c; tree.score.total++;
      if(pick===truth){tree.score.right++;} else {miss('樹-'+(r.cat==='blood'?'血親':CATNAME[r.cat]));}
      c.shown=true; c.pick=pick; vTree();
    });
  }
}
function markChallenge(truth,r){
  const c=tree.ch;
  document.querySelectorAll('.challenge .opt').forEach(b=>{b.disabled=true; if(b.dataset.c===truth) b.classList.add('right'); else if(b.dataset.c===c.pick) b.classList.add('wrong');});
  $('#chfb').innerHTML=`<div class="fb ${c.pick===truth?'done':'hint'}">${c.pick===truth?'':'正確答案是「'+truth+'」。'}看路徑：${chainHTML(r)}縮寫成 <b>${r.pat}</b>　→　${r.name}${ruleHTML(r)}</div>`;
}
const CH_POOL = [['me','bm'],['me','gz'],['me','jm'],['me','tg'],['me','mgf'],['me','sl'],['ds','bm'],['mo','bm'],['fa','yz'],['gf','mgf'],['ds','mo'],['me','ds'],['bf','sl'],['ds','tg'],['ds','gf'],['bm','gz'],['yz','jm'],['mgm','ds'],['zz','gf'],['bd','bg'],['tg','bj'],['jm','yz']];
function newChallenge(){ let p; do{p=CH_POOL[Math.floor(Math.random()*CH_POOL.length)];}while(tree.ch&&tree.ch.a===p[0]&&tree.ch.b===p[1]); tree.ch={a:p[0],b:p[1],shown:false}; }

/* ---------- practice view (v2：先點方向字 → 作答；app 標好線索，提示依熟練度漸減) ---------- */
const DAY=86400000;
let streak = store.get('streak',{});   // tag -> 連續一次答對次數
let errs   = store.get('errs',{});     // 錯因 -> 次數
let review = store.get('review',{});   // 題目 id -> {due, ok, ch}
const ETYPE = {
  kw:  ['關鍵字誘答','🔑','你最常「被關鍵字帶走」。看到熟悉的字先停一下：誰對誰？在哪裡發生？'],
  dir: ['題目方向看反','↔','你最常「看反題目方向」。先點紅框字，看清楚要選對的還是錯的、增加還是減少。'],
  sim: ['相近名詞混淆','⇄','你最常「把很像的名詞搞混」。答錯時看提示裡的判斷問句，再去比較卡快問快答。'],
  none:['文中沒提到','∅','你最常選到「文章沒寫」的選項。每個選項都問自己：文章哪一句這樣說？沒有就是「無從得知」。'],
  know:['數字或條件記錯','#','你最常「記錯數字或條件」。去比較卡的數字卡再練一次。']
};
const QTYPE = {single:'單題',group:'題組',chart:'圖表',order:'排序',people:'多人說法',post:'社群貼文'};
function newPrac(i){ return {i:i||0, dirOk:false, picked:new Set(), missed:false, fb:'', et:null, clue:null, clueFb:'', solved:false, help:false}; }
let prac = newPrac(0);
function lvlOf(tag){ const s=streak[tag]||0; return s<2?1:s<4?2:3; }
const LVLNAME = {1:'全標示',2:'只標誘答字',3:'不標示（和段考一樣）'};
function isTrap(seg){ return seg.k===2 || (seg.k===0 && /^干擾/.test(seg.w||'')); }
function segHTML(seg,lvl){
  if(typeof seg==='string') return seg;
  const w=(seg.w||'').replace(/"/g,'&quot;');
  if(isTrap(seg) && lvl<=2) return `<span class="sg trap" title="${w}">${seg.c}</span>`;
  if(lvl===1){ if(seg.k===1) return `<span class="sg key" title="${w}">${seg.c}</span>`; return `<span class="sg bg" title="${w}"><i>背景</i>${seg.c}</span>`; }
  return seg.c;
}
function dirTip(q){
  if(q.dirTip) return q.dirTip; const d=q.dir;
  if(/錯誤|不正確|不適當|不恰當|最不/.test(d)) return `這題要選「<b>錯</b>」的那一個。說對的選項都不是答案。`;
  if(/不包括|不屬於/.test(d)) return `這題要選「<b>不在裡面</b>」的那一個。`;
  if(/相違背|缺乏/.test(d)) return `這題問的是被違背、被缺少的「<b>正面理念</b>」，不是負面現象。`;
  if(/減少/.test(d)) return `這題要選「<b>會減少</b>」的。`;
  if(/增加/.test(d)) return `這題要選「<b>會增加</b>」的。`;
  if(/正確|符合|相符/.test(d)) return `這題要選「<b>對</b>」的那一個。選項前半、後半都要對。`;
  if(/最/.test(d)) return `題目說「${d}」：可能不只一個沾到邊，選<b>最貼切</b>的。`;
  return `看清楚題目問的是「<b>${d}</b>」，再選。`;
}
function dueList(){ const now=Date.now(); return PRACTICE.filter(p=>review[p.id]&&review[p.id].due<=now); }
function vPractice(){
  const q=PRACTICE[prac.i]; const L='ABCD';
  const lvl = (prac.help||prac.solved)?1:lvlOf(q.tag);
  let h=`<h1>情境練習</h1><p class="lede">照段考題型改寫。先點題目裡<b>紅框的字</b>，選項才會出現；文章裡的顏色是 app 幫你標好的線索。</p>`;
  // 提醒：個人最常犯的錯因
  const topE=Object.entries(errs).sort((a,b)=>b[1]-a[1])[0];
  if(topE&&topE[1]>=2) h+=`<div class="remind"><span class="etag">${ETYPE[topE[0]][1]} ${ETYPE[topE[0]][0]}</span>${ETYPE[topE[0]][2]}</div>`;
  // 今天要複習
  const due=dueList(); const later=PRACTICE.filter(p=>review[p.id]&&review[p.id].due>Date.now()).length;
  if(due.length) h+=`<div class="review"><b>今天要複習 ${due.length} 題</b>（之前答錯的題目，隔幾天再做一次，連續答對 2 次就移除）：${due.map(p=>`<button data-pi="${PRACTICE.indexOf(p)}">${p.title}</button>`).join('')}</div>`;
  else if(later) h+=`<div class="review muted">有 ${later} 題答錯過的題目，過幾天會再出現在這裡。</div>`;
  h+=`<div class="plist">${PRACTICE.map((p,i)=>`<button data-pi="${i}" class="${i===prac.i?'on':''} ${done[p.id]?'done':''}"><span class="qt">${QTYPE[p.type||'single']}</span>${i+1}. ${p.title}</button>`).join('')}</div>`;
  h+=`<div class="block"><div class="qmeta"><span class="qt">${QTYPE[q.type||'single']}</span>${q.grp?`<span class="grp">${q.grp.t}（第 ${q.grp.n} / ${q.grp.of} 題）</span>`:''}
     <span class="lvl" title="同一個概念連續一次答對 2 次，提示就少一層">提示：${LVLNAME[lvl]}</span>${!prac.solved&&lvlOf(q.tag)>1?`<button class="ghost small" id="help">${prac.help?'已顯示全部提示':'需要提示'}</button>`:''}</div>`;
  if(q.grp&&q.grp.n>1&&!prac.solved) h+=`<div class="cluefb">題組第 ${q.grp.n} 題<b>通常考別的課</b>。先想想：這篇文章還能連到哪一課的概念？</div>`;
  const body=q.passage.map(s=>segHTML(s,lvl)).join('');
  h+= q.frame==='post'?`<div class="post"><div class="phead">${q.author||'貼文'}<span>· 社群動態</span></div>${body}</div>`:`<div class="passage">${body}</div>`;
  if(lvl===1) h+=`<div class="segkey"><span class="sg key">關鍵線索</span><span class="sg trap">誘答字：看起來像答案，其實不是</span><span class="sg bg"><i>背景</i>不影響答案</span>${prac.solved?'':'<span class="muted">滑鼠移到上面看說明</span>'}</div>`;
  const stem = q.stem.includes(q.dir)? q.stem.replace(q.dir,`<button class="dirbtn ${prac.dirOk?'ok':''}" id="dirbtn">${q.dir}</button>`) : `${q.stem} <button class="dirbtn ${prac.dirOk?'ok':''}" id="dirbtn">${q.dir}</button>`;
  h+=`<p class="stem">${stem}</p>`;
  if(!prac.dirOk){ h+=`<p class="dirask">👆 先點題目裡<b>紅框的字</b>，選項才會出現。</p>`; }
  else{
    h+=`<div class="dirtip">${dirTip(q)}</div>`;
    const lock = prac.clue==='ask';
    h+=`<div class="opts" id="popts">${q.opts.map((o,i)=>`<button class="opt ${prac.picked.has(i)?(o.ok?'right':'wrong'):''}" data-i="${i}" ${prac.picked.has(i)||prac.solved||lock?'disabled':''}><span class="k">${L[i]}</span><span>${o.t}</span></button>`).join('')}</div>`;
    if(prac.fb&&!prac.solved){ h+=`<div class="fb hint">${prac.et?`<span class="etag">${ETYPE[prac.et][1]} ${ETYPE[prac.et][0]}</span>`:''}${prac.fb}</div>`; }
    if(prac.clue&&!prac.solved){ const c=q.clue;
      h+=`<div class="cluebox"><div class="clbl">線索題（二選一）</div><p>${c.q}</p><div class="cl2">${c.o.map((o,i)=>`<button class="opt ${prac.clue==='done'?(i===c.a?'right':(prac.clueP===i?'wrong':'')):''}" data-ci="${i}" ${prac.clue==='done'?'disabled':''}><span>${o}</span></button>`).join('')}</div>${prac.clueFb?`<div class="cluefb">${prac.clueFb}</div>`:''}${lock?'<p class="muted small">先回答線索題，再回去選答案。</p>':''}</div>`; }
    if(prac.solved){ const card=CARDS.find(c=>c.id===q.rule);
      h+=`<div class="fb done">${q.exp}</div><div class="where2">📍 這題在：第 ${C.no} 章 › ${SUBNAME[q.ans]||''}${q.also?`　＋　${q.also}`:''}</div>`;
      if(q.exam) h+=`<div class="exam"><div class="clbl">段考這樣考過</div>${q.exam}</div>`;
      if(card) h+=`<div class="cluefb"><b>判斷口訣</b>：${card.rule} <a href="#cards" data-card="${card.id}">看比較卡「${card.t}」</a></div>`;
      h+= prac.i<PRACTICE.length-1?`<button class="next" id="nextp">下一題</button>`:`<a class="next" style="display:inline-block;text-decoration:none" href="#weak">看我的弱點</a>`; }
  }
  h+='</div>';
  $('#view').innerHTML=h;
  document.querySelectorAll('[data-pi]').forEach(b=>b.onclick=()=>{prac=newPrac(+b.dataset.pi);vPractice();$('#main').scrollTop=0;});
  const db=$('#dirbtn'); if(db) db.onclick=()=>{ if(!prac.dirOk){prac.dirOk=true;vPractice();} };
  const hp=$('#help'); if(hp) hp.onclick=()=>{prac.help=true;vPractice();};
  if(prac.dirOk&&!prac.solved) document.querySelectorAll('#popts .opt').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.i; const o=q.opts[i]; prac.picked.add(i);
    if(o.ok){ prac.solved=true; prac.fb=''; markDone(q.id);
      if(!prac.missed){ if(!prac.help){streak[q.tag]=(streak[q.tag]||0)+1; store.set('streak',streak);}
        const r=review[q.id]; if(r){ r.ok++; if(r.ok>=2) delete review[q.id]; else r.due=Date.now()+3*DAY; store.set('review',review);} }
    } else {
      prac.fb=o.h||'再想想看。'; prac.et=o.e||null;
      if(!prac.missed){ prac.missed=true; miss(q.tag); if(o.e){errs[o.e]=(errs[o.e]||0)+1; store.set('errs',errs);}
        streak[q.tag]=0; store.set('streak',streak); review[q.id]={due:Date.now()+DAY,ok:0,ch:C.no}; store.set('review',review);
        if(q.clue) prac.clue='ask'; }
    }
    vPractice();
  });
  if(prac.clue==='ask') document.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ci, c=q.clue; prac.clue='done'; prac.clueP=i;
    prac.clueFb=(i===c.a?'✔ 對！':'✘ 正確的是「'+c.o[c.a]+'」。')+c.why+'　現在回去再選一次答案。'; vPractice();});
  const np=$('#nextp'); if(np) np.onclick=()=>{prac=newPrac(prac.i+1);vPractice();$('#main').scrollTop=0;};
  const cl=document.querySelector('[data-card]'); if(cl) cl.onclick=()=>{pendingCard=cl.dataset.card;};
}

/* ---------- cards view ---------- */
let pendingCard=null;
function vCards(){
  $('#view').innerHTML=`<h1>比較卡</h1><p class="lede">考試最常把兩個很像的名詞放在一起考。每張卡先看差別，再用快問快答確認。</p>
  <div class="cards">${CARDS.map(c=>`<div class="card" id="${c.id}"><h3>${c.t}</h3>${c.body}<div class="rule">${c.rule}</div>
   <div class="quick">${c.quick.map((q,qi)=>`<div class="qq">${q[0]}</div><div class="row" data-c="${c.id}" data-qi="${qi}">${q[1].map((o,oi)=>`<button data-oi="${oi}">${o}</button>`).join('')}</div>`).join('')}</div></div>`).join('')}</div>`;
  document.querySelectorAll('.quick .row').forEach(r=>{let missed=false; r.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const c=CARDS.find(x=>x.id===r.dataset.c), q=c.quick[+r.dataset.qi];
    if(+b.dataset.oi===q[2]){b.classList.add('right'); r.querySelectorAll('button').forEach(x=>x.disabled=true);}
    else{b.classList.add('wrong'); b.disabled=true; if(!missed){missed=true; const tag=Object.keys(TAGINFO).find(k=>TAGINFO[k][2]===c.id); miss(tag);}}
  });});
  if(pendingCard){const el=document.getElementById(pendingCard); if(el) el.scrollIntoView(); pendingCard=null;}
}

/* ---------- weak view ---------- */
function vWeak(){
  const rows=Object.entries(mistakes).sort((a,b)=>b[1]-a[1]); const max=rows.length?rows[0][1]:1;
  const er=Object.keys(ETYPE).map(k=>[k,errs[k]||0]).sort((a,b)=>b[1]-a[1]); const emax=Math.max(1,...er.map(x=>x[1]));
  const rv=[]; CH.forEach(c=>c.practice.forEach((p,i)=>{if(review[p.id]) rv.push([c,p,i,review[p.id]]);}));
  const any=rows.length||er.some(x=>x[1])||rv.length;
  $('#view').innerHTML=`<h1>我的弱點</h1><p class="lede">情境練習、定位小測、家族樹挑戰、快問快答第一次答錯，都會記在這裡。紀錄只存在這台電腦的瀏覽器。</p>
   ${er.some(x=>x[1])?`<div class="block"><h2>我最常犯哪一種錯</h2><p class="muted small">情境練習選錯時，依「為什麼會選錯」分類。</p><div class="bars">${er.map(([k,n])=>`<div class="bar ebar"><span>${ETYPE[k][1]} ${ETYPE[k][0]}</span><div class="track"><div class="fill" style="width:${n/emax*100}%"></div></div><span class="n">${n}</span></div>`).join('')}</div>${er[0][1]?`<div class="remind" style="margin:14px 0 0">${ETYPE[er[0][0]][2]}</div>`:''}</div>`:''}
   ${rv.length?`<div class="block"><h2>錯題複習排程</h2><p class="muted small">答錯的題目隔 1 天再出現；之後答對一次，隔 3 天再出現；連續答對 2 次就移除。</p><ul class="pts">${rv.map(([c,p,i,r])=>`<li>L${c.no}｜${p.title}　<span class="muted">${r.due<=Date.now()?'<b>今天要複習</b>':'下次：'+new Date(r.due).toLocaleDateString('zh-TW')}</span>　<a href="#practice" data-rch="${c.no}" data-ri="${i}">去做</a></li>`).join('')}</ul></div>`:''}
   <div class="block"><h2>錯在哪些概念</h2>${rows.length?`<div class="bars">${rows.map(([t,n])=>{const info=TAGINFO[t]||[t,'s31-1','c-inlaw'];
     return `<div class="bar"><span>${info[0]}</span><div class="track"><div class="fill" style="width:${n/max*100}%"></div></div><span class="n">${n}</span><span class="go"><a href="#read-${info[1]}">重讀課文</a>　<a href="#cards" data-card="${info[2]}">比較卡</a></span></div>`;}).join('')}</div>`
     :`<p class="empty">還沒有錯題紀錄。先去<a href="#tree">家族樹挑戰題</a>或<a href="#practice">情境練習</a>試試看。</p>`}
     ${any?'<p style="margin-top:16px"><button class="ghost" id="reset">清除紀錄</button></p>':''}</div>`;
  document.querySelectorAll('[data-card]').forEach(a=>a.onclick=()=>{pendingCard=a.dataset.card;});
  document.querySelectorAll('[data-rch]').forEach(a=>a.onclick=e=>{e.preventDefault(); setCh(+a.dataset.rch); prac=newPrac(+a.dataset.ri); if(location.hash==='#practice') go(); else location.hash='#practice';});
  const r=$('#reset'); if(r) r.onclick=()=>{ if(r.dataset.sure){mistakes={};errs={};streak={};review={};['mistakes','errs','streak','review'].forEach(k=>store.set(k,{}));renderMap();vWeak();} else {r.dataset.sure=1;r.textContent='再按一次確認清除';} };
}

/* ======================= ROUTER ======================= */
function go(){
  const h=(location.hash||'#home').slice(1);
  let m; curSub=null; if(window._io) window._io.disconnect();
  if((m=h.match(/^read-(s(\d)\d)(?:-(\d))?$/))){ setCh(+m[2]); route={view:'read',arg:m[1]}; vRead(m[1]); if(m[3]){curSub=m[1]+'-'+m[3]; const el=document.getElementById(curSub); if(el) el.scrollIntoView();} else $('#main').scrollTop=0; }
  else if((m=h.match(/^c(\d)$/))){ setCh(+m[1]); route={view:'chome'}; vHome(); $('#main').scrollTop=0; }
  else if(['tool','tree','practice','cards','weak'].includes(h)){
    if(h==='tree') setCh(3); if(!C) setCh(CH[0].no);
    if(h==='cards'&&pendingCard){const c=CH.find(c=>c.cards.some(x=>x.id===pendingCard)); if(c) setCh(c.no);}
    const v=h==='tree'?'tool':h; route={view:v,arg:null}; $('#main').scrollTop=0;
    ({tool:()=>{ if(C.tool==='tree'){ if(tree.mode==='challenge'&&!tree.ch) newChallenge(); vTree(); } else vSorters(); },practice:vPractice,cards:vCards,weak:vWeak})[v](); }
  else { if(!C) setCh(CH[0].no); route={view:'home',arg:null}; vPortal(); $('#main').scrollTop=0; }
  renderMap(); renderCrumb(); sideDefault();
}
window.addEventListener('hashchange',go); go();
