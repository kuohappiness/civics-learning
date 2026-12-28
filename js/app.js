CH.sort((a,b)=>a.no-b.no);
/* 學期：一上的課 no 是 1–6；一下 11–16（sem:'1b'）；二上 21–26（sem:'2a'）；二下 31–36（sem:'2b'）；三上 41–46（sem:'3a'）；三下 51–52（sem:'3b'）。一上以外的課另外寫 sem 和 ch（畫面上顯示的章次，從 1 開始） */
const SEMS={'1a':{name:'一上',book:'國中社會 1上 第三篇',title:'公民身分及社群',n:6},'1b':{name:'一下',book:'國中社會 1下 第三篇',title:'公民與社會生活',n:6},'2a':{name:'二上',book:'國中社會 2上 第四篇',title:'民主政治的運作',n:6},'2b':{name:'二下',book:'國中社會 2下 第三篇',title:'法律與生活',n:6},'3a':{name:'三上',book:'國中社會 3上 第三篇',title:'經濟生活的運作及參與',n:6},'3b':{name:'三下',book:'國中社會 3下 第三篇',title:'全球關連',n:2}};
const semOf=c=>c.sem||'1a', chOf=c=>c.ch||c.no;
const semList=()=>Object.keys(SEMS).filter(k=>CH.some(c=>semOf(c)===k));
const semCh=k=>CH.filter(c=>semOf(c)===k);
const LB=no=>{const c=CH.find(x=>x.no===+no); return c?SEMS[semOf(c)].name+' L'+chOf(c):'L'+no;};
const BG=no=>`<span class="lno l${no}">${LB(no)}</span>`;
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
  raw(k,v){try{localStorage.setItem('civics-'+k,JSON.stringify(v));}catch(e){}},
  set(k,v){store.raw(k,v); store.raw('updated',Date.now()); if(window.cloudSave) cloudSave();}
};
const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
  let h=`<div class="brand"><a href="#home" style="padding:0;color:inherit">公民學習</a><small>${SEMS[semOf(C)].book} ${SEMS[semOf(C)].title}</small></div>${semList().length>1?`<div class="semtabs">${semList().map(k=>`<a href="#c${semCh(k)[0].no}" class="${k===semOf(C)?'on':''}">${SEMS[k].name}</a>`).join('')}</div>`:''}<div class="chtabs">${semCh(semOf(C)).map(c=>`<a href="#c${c.no}" class="${c===C&&route.view!=='home'?'on':''}" title="${c.title}">L${chOf(c)}</a>`).join('')}</div>`;
  const wn=Object.keys(wrong).length, dn=CH.reduce((a,c)=>a+c.practice.filter(p=>review[p.id]&&review[p.id].due<=Date.now()).length,0);
  h+=`<h4>課文地圖</h4><a href="#c${C.no}" class="sec ${route.view==='chome'?'on':''}">第 ${chOf(C)} 章　${C.title}</a>`;
  MAP.forEach(s=>{
    const secOn = route.view==='read'&&route.arg===s.id;
    h+=`<a href="#read-${s.id}" class="sec ${secOn&&!curSub?'on':''}">${s.title}</a>`;
    s.subs.forEach(([id,t])=>h+=`<a href="#read-${id}" class="sub ${secOn&&curSub===id?'on':''}" data-sub="${id}">${t}</a>`);
  });
  h+=`<h4>練習</h4>`;
  [['tool',C.toolName],['practice','情境練習'],['cards','比較卡'],['weak','我的弱點']].forEach(([v,t])=>{
    h+=`<a href="#${v}" class="mode ${route.view===v?'on':''}"><span>${t}</span>${v==='weak'&&tot?`<span class="cnt">${tot}</span>`:''}</a>`;
  });
  const cn=CAP.filter(q=>capSt(q)==='bad').length;
  h+=`<h4>考前總複習</h4><a href="#cap" class="mode ${route.view==='cap'?'on':''}"><span>🎯 會考題</span>${cn?`<span class="cnt">${cn}</span>`:''}</a><a href="#bank" class="mode ${route.view==='bank'?'on':''}"><span>📚 題庫總覽</span></a><a href="#wrong" class="mode ${route.view==='wrong'?'on':''}"><span>📕 錯題本</span>${wn?`<span class="cnt">${wn}</span>`:''}</a><a href="#mix" class="mode ${route.view==='mix'||route.view==='mixdone'?'on':''}"><span>🔀 跨課混合複習</span>${dn?`<span class="cnt">今天 ${dn}</span>`:''}</a><a href="#exam" class="mode ${route.view==='exam'?'on':''}"><span>📝 模擬段考</span>${exam&&!exam.done?'<span class="cnt">考試中</span>':''}</a><div class="syncpill s-${SYNC.mode}" title="${esc(SYNC.msg)}">${SYNCICON[SYNC.mode]} ${SYNCNAME[SYNC.mode]}</div>${window.googleAcct?googleAcct():''}`;
  $('#map').innerHTML=h;
}
function renderCrumb(){
  if(mix&&route.view==='practice'){ $('#crumb').innerHTML=`<span>你現在在</span><span>考前總複習</span><span class="sep">›</span><b>跨課混合複習</b>`; return; }
  if(['bank','wrong','mix','mixdone','exam'].includes(route.view)){ $('#crumb').innerHTML=`<span>你現在在</span><span>考前總複習</span><span class="sep">›</span><b>${{bank:'題庫總覽',wrong:'錯題本',mix:'跨課混合複習',mixdone:'混合複習結果',exam:'模擬段考'}[route.view]}</b>`; return; }
  if(route.view==='cap'){ $('#crumb').innerHTML=`<span>你現在在</span><span>考前總複習</span><span class="sep">›</span>${route.arg==='cap'?'<b>會考題</b>':`<span>會考題</span><span class="sep">›</span><b>${CAPTITLE(route.arg)}</b>`}`; return; }
  if(route.view==='search'){ $('#crumb').innerHTML='<span>你現在在</span><b>搜尋</b>'; return; }
  const parts=route.view==='home'?['全部章節']:[SEMS[semOf(C)].name,`第 ${chOf(C)} 章 ${C.title}`];
  if(route.view==='read'){ const s=MAP.find(x=>x.id===route.arg); parts.push(s.title); if(curSub) parts.push(s.subs.find(x=>x[0]===curSub)[1]); }
  else if(route.view!=='home'&&route.view!=='chome'){ parts.push({tool:C.toolName,practice:'情境練習',cards:'比較卡',weak:'我的弱點'}[route.view]); }
  $('#crumb').innerHTML='<span>你現在在</span>'+parts.map((p,i)=>i===parts.length-1?`<b>${p}</b>`:`<span>${p}</span><span class="sep">›</span>`).join('');
}

/* ======================= RENDER: side term panel ======================= */
function showTerm(w,g){ // g：指定用哪一課的解釋（搜尋結果用），沒給就自動找
  g=g||(C&&C.g&&C.g[w])||G[w]; if(!g) return; // C.g：這一課自己的名詞解釋，優先於全站共用的 G
  document.querySelectorAll('.term').forEach(e=>e.classList.toggle('cur',e.dataset.t===w));
  $('#side').innerHTML=`<div class="lbl">專有名詞</div><h3>${w}</h3><div class="def">${g.def}</div><div class="ex">${g.ex}</div>
   <div class="vs"><h4>容易搞混</h4>${g.vs.map(([n,t])=>`<div class="item">${(G[n]||(C.g&&C.g[n]))?`<b data-t="${n}" tabindex="0">${n}</b>`:`<strong>${n}</strong>`}：${t}</div>`).join('')}</div>
   <div class="where">課本位置：${SUBNAME[g.at]}　<a href="#read-${g.at}">去讀這段</a></div>`+sideChecks();
}
function sideChecks(){
  const s = route.view==='read'? MAP.find(x=>x.id===route.arg) : null;
  if(!s) return '';
  return `<div class="checks"><div class="lbl">這一節的學習 check</div><ul>${s.checks.map(c=>`<li>${c}</li>`).join('')}</ul></div>`;
}
function sideDefault(){
  const hints = {cap:'每一題都標了對應的課。看到不熟的考點，點課名就能回到課文。全國通過率越低，代表越多人答錯。',search:'點一筆「名詞」，解釋會出現在這裡。點課文、比較卡或題目，會直接跳到那個位置；按瀏覽器的「上一頁」可以回到搜尋結果。',home:'這一章要回答三個問題，左邊地圖會一直告訴你現在在哪裡。',read:'點課文中有底線的<span class="term" style="cursor:default">專有名詞</span>，這裡會出現定義和「容易跟誰搞混」。',
    tool:C&&C.tool==='tree'?'點家族樹裡任何人當「我」，再點另一個人，就會畫出路徑並判斷關係。':'每一列選一個分類。答錯會出現判斷提示，答對會說明原因。',chome:'這一章要回答的問題列在中間，點一題就跳到對應的課文。',practice:'先點題目的紅框字，選項才會出現。文章裡的顏色是幫你標好的線索；同一個概念答對越多次，提示會越少。答錯會出現提示和二選一線索題。',
    cards:'每張卡片最後有快問快答，答錯會記到「我的弱點」。',weak:'錯越多次的概念排在越上面，點「重練」回到對應的課文或比較卡。',
    bank:'每一課的題目數、做過幾題、錯過幾題都在表格裡。顏色越綠代表做得越多。',wrong:'答錯過的題目都會留在這裡，就算之後答對了也不會刪掉，兩年後總複習可以再拿出來練。',mix:'選幾課、選題目來源，app 會把題目打散混在一起出，像會考一樣不知道下一題考哪一課。',mixdone:'錯的題目已經記到錯題本，隔天會出現在「今天要複習」。',exam:'模擬段考沒有顏色提示和線索題，和真正的段考一樣。可以用上方的題號格子跳題，交卷後才看答案和錯因分析。'};
  $('#side').innerHTML=`<div class="lbl">名詞卡</div><p class="placeholder">${hints[route.view]||''}</p>`+sideChecks();
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-t]'); if(t) showTerm(t.dataset.t);});
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const t=e.target.closest('[data-t]'); if(t) showTerm(t.dataset.t);}});

/* ======================= quiz widget ======================= */
function quizHTML(qz,id){
  const L='ABCDE';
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
  $('#view').innerHTML=`<h1>公民學習網</h1><ul class="lede"><li>選一章開始。每章都有：<b>課文導讀</b>、<b>互動工具</b>、<b>情境練習</b>、<b>比較卡</b></li><li>答錯的概念會統一記到「我的弱點」</li><li>全部課程的題目在 <a href="#bank">📚 題庫總覽</a>，答錯的題目永久收在 <a href="#wrong">📕 錯題本</a>，可以 <a href="#mix">🔀 跨課混合複習</a>（準備會考用）</li></ul>
  ${semList().map(k=>`<h2 class="semh"><span>${SEMS[k].name}</span>${SEMS[k].title}</h2><div class="portal">${semCh(k).map(c=>`<a href="#c${c.no}" class="pcard"><span class="pno">第 ${chOf(c)} 章</span><b>${c.title}</b><ul>${c.home.qs.map(q=>`<li>${q[0]}</li>`).join('')}</ul><span class="ptool">互動工具：${c.toolName}</span></a>`).join('')}${semCh(k).length<SEMS[k].n?`<div class="pcard soon"><span class="pno">第 ${semCh(k).length+1}–${SEMS[k].n} 章</span><b>製作中</b></div>`:''}</div>`).join('')}`;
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
  let h=`<h1>${C.toolName}</h1><ul class="lede">${C.toolIntro||''}</ul>`+COLORKEY+calcHTML();
  C.sorters.forEach(so=>{h+=`<div class="block" data-so="${so.id}"><h2>${so.title}</h2>${so.rule?`<div class="card-rule">${so.rule}</div>`:''}<div class="srows">${so.items.map((it,i)=>`<div class="srow" data-i="${i}"><div class="stxt">${it.t}</div><div class="sbtns">${so.buckets.map((b,bi)=>`<button data-b="${bi}">${b}</button>`).join('')}</div><div class="swhy"></div></div>`).join('')}</div><p class="score"></p></div>`;});
  $('#view').innerHTML=h; calcInit();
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
let wrong  = store.get('wrong',{});    // 錯題本：題目 id -> {ch, n 錯幾次, first, last, e 最近錯因, pick 最近選錯的選項}
let cap    = store.get('cap',{});      // 會考題作答紀錄（js/cap.js）
let mix = null;                        // 混合複習：{list:[[ch,i]], pos, res:[], label}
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
  const q=PRACTICE[prac.i]; const L='ABCDE';
  const lvl = (prac.help||prac.solved)?1:lvlOf(q.tag);
  let h=`<h1>情境練習</h1><p class="lede">照段考題型改寫。先點題目裡<b>紅框的字</b>，選項才會出現；文章裡的顏色是 app 幫你標好的線索。</p>`;
  // 提醒：個人最常犯的錯因
  const topE=Object.entries(errs).sort((a,b)=>b[1]-a[1])[0];
  if(topE&&topE[1]>=2) h+=`<div class="remind"><span class="etag">${ETYPE[topE[0]][1]} ${ETYPE[topE[0]][0]}</span>${ETYPE[topE[0]][2]}</div>`;
  // 今天要複習
  const due=dueList(); const later=PRACTICE.filter(p=>review[p.id]&&review[p.id].due>Date.now()).length;
  if(mix){} else if(due.length) h+=`<div class="review"><b>今天要複習 ${due.length} 題</b>（之前答錯的題目，隔幾天再做一次，連續答對 2 次就移除）：${due.map(p=>`<button data-pi="${PRACTICE.indexOf(p)}">${p.title}</button>`).join('')}</div>`;
  else if(later) h+=`<div class="review muted">有 ${later} 題答錯過的題目，過幾天會再出現在這裡。</div>`;
  if(mix){ const done_=mix.res.filter(x=>x!=null).length, ok_=mix.res.filter(x=>x===1).length;
    h+=`<div class="mixbar"><b>🔀 ${esc(mix.label)}</b><span>第 ${mix.pos+1} / ${mix.list.length} 題　｜　${prac.solved?`這題考的是 ${BG(C.no)} ${C.title}`:'這題考哪一課？做完才揭曉'}</span><span class="mixdots">${mix.list.map((x,k)=>`<i class="${mix.res[k]===1?'y':mix.res[k]===0?'n':k===mix.pos?'c':''}"></i>`).join('')}</span><span>一次答對 ${ok_} / ${done_}</span><button class="ghost small" id="mixend">結束混合複習</button></div>`; }
  else h+=`<div class="plist">${PRACTICE.map((p,i)=>`<button data-pi="${i}" class="${i===prac.i?'on':''} ${done[p.id]?'done':''}"><span class="qt">${QTYPE[p.type||'single']}</span>${i+1}. ${p.title}</button>`).join('')}</div>`;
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
      h+=`<div class="fb done">${q.exp}</div><div class="where2">📍 這題在：${SEMS[semOf(C)].name}第 ${chOf(C)} 章 › ${SUBNAME[q.ans]||''}${q.also?`　＋　${q.also}`:''}</div>`;
      if(q.exam) h+=`<div class="exam"><div class="clbl">段考這樣考過</div>${q.exam}</div>`;
      if(card) h+=`<div class="cluefb"><b>判斷口訣</b>：${card.rule} <a href="#cards" data-card="${card.id}">看比較卡「${card.t}」</a></div>`;
      h+= mix? `<button class="next" id="nextp">${mix.pos<mix.list.length-1?'下一題（混合）':'看混合複習結果'}</button>` : prac.i<PRACTICE.length-1?`<button class="next" id="nextp">下一題</button>`:`<a class="next" style="display:inline-block;text-decoration:none" href="#weak">看我的弱點</a>`; }
  }
  h+='</div>';
  $('#view').innerHTML=h;
  document.querySelectorAll('[data-pi]').forEach(b=>b.onclick=()=>{prac=newPrac(+b.dataset.pi);vPractice();$('#main').scrollTop=0;});
  const db=$('#dirbtn'); if(db) db.onclick=()=>{ if(!prac.dirOk){prac.dirOk=true;vPractice();} };
  const hp=$('#help'); if(hp) hp.onclick=()=>{prac.help=true;vPractice();};
  if(prac.dirOk&&!prac.solved) document.querySelectorAll('#popts .opt').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.i; const o=q.opts[i]; prac.picked.add(i);
    if(o.ok){ prac.solved=true; prac.fb=''; markDone(q.id); if(mix&&mix.res[mix.pos]==null) mix.res[mix.pos]=prac.missed?0:1;
      if(!prac.missed){ if(!prac.help){streak[q.tag]=(streak[q.tag]||0)+1; store.set('streak',streak);}
        const r=review[q.id]; if(r){ r.ok++; if(r.ok>=2) delete review[q.id]; else r.due=Date.now()+3*DAY; store.set('review',review);} }
    } else {
      prac.fb=o.h||'再想想看。'; prac.et=o.e||null; if(mix&&mix.res[mix.pos]==null) mix.res[mix.pos]=0;
      if(!prac.missed){ prac.missed=true; miss(q.tag); if(o.e){errs[o.e]=(errs[o.e]||0)+1; store.set('errs',errs);}
        streak[q.tag]=0; store.set('streak',streak); review[q.id]={due:Date.now()+DAY,ok:0,ch:C.no}; store.set('review',review);
        const w=wrong[q.id]||{ch:C.no,n:0,first:Date.now()}; w.n++; w.last=Date.now(); w.e=o.e||null; w.pick=i; wrong[q.id]=w; store.set('wrong',wrong);
        if(q.clue) prac.clue='ask'; }
    }
    vPractice();
  });
  if(prac.clue==='ask') document.querySelectorAll('[data-ci]').forEach(b=>b.onclick=()=>{const i=+b.dataset.ci, c=q.clue; prac.clue='done'; prac.clueP=i;
    prac.clueFb=(i===c.a?'✔ 對！':'✘ 正確的是「'+c.o[c.a]+'」。')+c.why+'　現在回去再選一次答案。'; vPractice();});
  const np=$('#nextp'); if(np) np.onclick=()=>{ if(mix){ mix.pos++; if(mix.pos<mix.list.length) mixGo(); else {location.hash='#mixdone'; } return; } prac=newPrac(prac.i+1);vPractice();$('#main').scrollTop=0;};
  const me=$('#mixend'); if(me) me.onclick=()=>{ location.hash='#mixdone'; };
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
    else{b.classList.add('wrong'); b.disabled=true; if(!missed){missed=true; const tag=Object.keys(TAGINFO).find(k=>TAGINFO[k][2]===c.id); if(tag) miss(tag);}}
  });});
  if(pendingCard){const el=document.getElementById(pendingCard); if(el) el.scrollIntoView(); pendingCard=null;}
}

/* ---------- weak view ---------- */
function vWeak(){
  const rows=Object.entries(mistakes).sort((a,b)=>b[1]-a[1]); const max=rows.length?rows[0][1]:1;
  const er=Object.keys(ETYPE).map(k=>[k,+errs[k]||0]).sort((a,b)=>b[1]-a[1]); const emax=Math.max(1,...er.map(x=>x[1]));
  const rv=[]; CH.forEach(c=>c.practice.forEach((p,i)=>{if(review[p.id]) rv.push([c,p,i,review[p.id]]);}));
  const any=rows.length||er.some(x=>x[1])||rv.length;
  $('#view').innerHTML=`<h1>我的弱點</h1><p class="lede">情境練習、定位小測、家族樹挑戰、快問快答第一次答錯，都會記在這裡。${syncLine()}　情境練習的每一題錯題另外收在<a href="#wrong">錯題本</a>。</p>
   ${er.some(x=>x[1])?`<div class="block"><h2>我最常犯哪一種錯</h2><p class="muted small">情境練習選錯時，依「為什麼會選錯」分類。</p><div class="bars">${er.map(([k,n])=>`<div class="bar ebar"><span>${ETYPE[k][1]} ${ETYPE[k][0]}</span><div class="track"><div class="fill" style="width:${n/emax*100}%"></div></div><span class="n">${n}</span></div>`).join('')}</div>${er[0][1]?`<div class="remind" style="margin:14px 0 0">${ETYPE[er[0][0]][2]}</div>`:''}</div>`:''}
   ${rv.length?`<div class="block"><h2>錯題複習排程</h2><p class="muted small">答錯的題目隔 1 天再出現；之後答對一次，隔 3 天再出現；連續答對 2 次就移除。</p><ul class="pts">${rv.map(([c,p,i,r])=>`<li>${LB(c.no)}｜${p.title}　<span class="muted">${r.due<=Date.now()?'<b>今天要複習</b>':'下次：'+new Date(r.due).toLocaleDateString('zh-TW')}</span>　<a href="#practice" data-rch="${c.no}" data-ri="${i}">去做</a></li>`).join('')}</ul></div>`:''}
   <div class="block"><h2>錯在哪些概念</h2>${rows.length?`<div class="bars">${rows.map(([t,n])=>{const info=TAGINFO[t]||[esc(t),'s31-1','c-inlaw'];
     return `<div class="bar"><span>${info[0]}</span><div class="track"><div class="fill" style="width:${n/max*100}%"></div></div><span class="n">${n}</span><span class="go"><a href="#read-${info[1]}">重讀課文</a>　<a href="#cards" data-card="${info[2]}">比較卡</a></span></div>`;}).join('')}</div>`
     :`<p class="empty">還沒有錯題紀錄。先去<a href="#tree">家族樹挑戰題</a>或<a href="#practice">情境練習</a>試試看。</p>`}
     ${any?'<p style="margin-top:16px"><button class="ghost" id="reset">清除紀錄</button></p>':''}</div>`;
  document.querySelectorAll('[data-card]').forEach(a=>a.onclick=()=>{pendingCard=a.dataset.card;});
  document.querySelectorAll('[data-rch]').forEach(a=>a.onclick=e=>{e.preventDefault(); setCh(+a.dataset.rch); prac=newPrac(+a.dataset.ri); if(location.hash==='#practice') go(); else location.hash='#practice';});
  const r=$('#reset'); if(r) r.onclick=()=>{ if(r.dataset.sure){mistakes={};errs={};streak={};review={};['mistakes','errs','streak','review'].forEach(k=>store.set(k,{}));/* 錯題本(wrong)保留，留給會考總複習 */renderMap();vWeak();} else {r.dataset.sure=1;r.textContent='再按一次確認清除';} };
}

/* ======================= 雲端儲存（claude.ai 帳號）＋ 本機備份 ======================= */
const SAVEKEYS=['mistakes','done','streak','errs','review','wrong','cap'];
const SYNC={mode:'local',msg:'',at:0,ref:null,writing:false,again:false,timer:null};
const SYNCICON={local:'💾',wait:'⏳',cloud:'☁️',readonly:'🔒',err:'⚠️'};
const SYNCNAME={local:'只存在這台電腦',wait:'連線雲端中…',cloud:'已存到雲端',readonly:'雲端不能寫入',err:'雲端暫時連不上'};
function syncLine(){ if(window.googleLine) return googleLine(SYNC.mode,SYNC.msg); return {cloud:'☁️ 紀錄已存在你的 claude.ai 帳號，換電腦登入同一個帳號也看得到。',readonly:'🔒 登入了但沒有寫入權限，紀錄只存在這台電腦，請家長在分享選單把你設為「參與者」。',wait:'⏳ 正在連線雲端…',err:'⚠️ 雲端暫時連不上，先存在這台電腦，等一下會再試。',local:'💾 紀錄只存在這台電腦的瀏覽器（沒有登入 claude.ai）。記得定期到題庫總覽「下載備份」。'}[SYNC.mode]; }
function setSync(m,msg){ SYNC.mode=m; SYNC.msg=msg||''; if(m==='cloud') SYNC.at=Date.now(); const el=document.querySelector('.syncpill'); if(el){el.className='syncpill s-'+m; el.textContent=SYNCICON[m]+' '+SYNCNAME[m]; el.title=SYNC.msg;} const st=document.getElementById('syncbox'); if(st) st.innerHTML=syncBox(); }
function curState(){ return {v:1,updated:store.get('updated',0),mistakes,done,streak,errs,review,wrong,cap,exams:store.get('exams',[])}; }
const isObj=o=>o&&typeof o==='object'&&!Array.isArray(o);
function mergeState(a,b){ // a、b 兩份紀錄合併：較新的為主，次數取大、做過取聯集、錯題本不遺失
  const [N,O]=(+b.updated||0)>(+a.updated||0)?[b,a]:[a,b]; const o={};
  SAVEKEYS.forEach(k=>o[k]=Object.assign({},isObj(N[k])?N[k]:{}));
  const O_=k=>isObj(O[k])?O[k]:{};
  ['mistakes','errs'].forEach(k=>Object.entries(O_(k)).forEach(([t,n])=>{ if(typeof n==='number'&&!(o[k][t]>=n)) o[k][t]=n; }));
  Object.keys(O_('done')).forEach(id=>o.done[id]=1);
  Object.entries(O_('wrong')).forEach(([id,w])=>{ const x=o.wrong[id]; if(!x||(+w.n||0)>(+x.n||0)) o.wrong[id]=w; });
  Object.entries(O_('review')).forEach(([id,r])=>{ if(!o.review[id]&&!(isObj(N.wrong)&&N.wrong[id])) o.review[id]=r; });
  Object.entries(O_('streak')).forEach(([t,n])=>{ if(!(t in o.streak)) o.streak[t]=n; });
  Object.entries(O_('cap')).forEach(([id,r])=>{ const x=o.cap[id]; if(!x||(+r.at||0)>(+x.at||0)) o.cap[id]=r; }); // 每題留較新的一次
  const ex={}; [b.exams,a.exams].forEach(l=>Array.isArray(l)&&l.forEach(x=>{ if(isObj(x)&&x.at) ex[x.at]=x; })); o.exams=Object.values(ex).sort((x,y)=>x.at-y.at); // 考試紀錄：兩邊都留
  o.updated=Math.max(+a.updated||0,+b.updated||0); o.v=1; return o;
}
function applyState(o){ mistakes=o.mistakes; done=o.done; streak=o.streak; errs=o.errs; review=o.review; wrong=o.wrong; cap=o.cap||{}; examHist=Array.isArray(o.exams)?o.exams:[]; store.raw('exams',examHist);
  SAVEKEYS.forEach(k=>store.raw(k,o[k])); store.raw('updated',o.updated||Date.now()); }
const same=(a,b)=>JSON.stringify(a.exams||[])===JSON.stringify(b.exams||[])&&SAVEKEYS.every(k=>JSON.stringify(a[k]||{})===JSON.stringify(b[k]||{}));
function rerender(){ if(route.view==='practice'){renderMap();} else go(); }
window.cloudSave=function(){ if(!SYNC.ref) return; clearTimeout(SYNC.timer); SYNC.timer=setTimeout(cloudFlush,1500); };
async function cloudFlush(){
  if(!SYNC.ref) return; if(SYNC.writing){SYNC.again=true;return;}
  SYNC.writing=true; clearTimeout(SYNC.timer);
  try{ await SYNC.ref.set(curState()); setSync('cloud'); }
  catch(e){ const c=e&&e.code;
    if(c==='invalid_argument'){ SYNC.ref=null; setSync('readonly','沒有寫入權限'); }
    else if(c==='quota_exceeded'){ setSync('err','雲端空間滿了：'+(e.message||'')); }
    else if(c==='revoked'||c==='not_granted'||c==='capability_disabled'||c==='capability_removed'){ SYNC.ref=null; setSync('local'); }
    else { setSync('err',(e&&e.message)||''); setTimeout(()=>{ if(SYNC.ref) cloudFlush(); },4000+Math.random()*3000); }
  }
  SYNC.writing=false; if(SYNC.again){SYNC.again=false; cloudFlush();}
}
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'&&SYNC.ref&&SYNC.timer){ cloudFlush(); } });
async function cloudInit(){
  if(window.FIREBASE_CONFIG&&window.googleInit) return googleInit(); // 網站版：Google 登入（js/google.js）
  let tries=0; while(!(window.claude&&window.claude.use)&&tries<6){ await new Promise(r=>setTimeout(r,500)); tries++; }
  if(!(window.claude&&window.claude.use)){ setSync('local'); return; }
  setSync('wait');
  let db,user; try{ [db,user]=await Promise.all([claude.use('db'),claude.use('user')]); }catch(e){}
  if(!db||!user){ setSync('local'); return; }
  let uid=null; try{ uid=await user.id(); }catch(e){}
  if(!uid){ setSync('local'); return; }
  let canW=null; try{ canW=await user.can('data.write'); }catch(e){}
  const ref=db.doc('records/'+uid);
  const slow=setTimeout(()=>{ if(SYNC.mode==='wait') setSync('err','雲端回應太慢'); },10000);
  let snap; try{ snap=await ref.get(); }catch(e){ clearTimeout(slow); setSync('err',(e&&e.message)||''); return; }
  clearTimeout(slow);
  const local=curState(), cloud=snap.exists?snap.data():null;
  const merged= cloud? mergeState(local,cloud) : local;
  if(cloud && !same(merged,local)){ applyState(merged); rerender(); }
  if(canW===false){ setSync('readonly','分享權限是「檢視者」'); return; }
  SYNC.ref=ref;
  const hasLocal=local.exams.length||SAVEKEYS.some(k=>Object.keys(local[k]||{}).length);
  if((!cloud&&hasLocal)||(cloud&&!same(merged,cloud))) await cloudFlush(); else setSync('cloud');
}

/* ---------- 備份檔 ---------- */
async function downloadBackup(){
  const d=new Date(), name=`公民錯題備份-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.json`;
  const data=JSON.stringify(curState(),null,1); const msg=$('#bkmsg');
  try{ const dl=window.claude&&window.claude.use? await claude.use('downloads'):null;
    if(dl){ await dl.save({filename:name,data}); if(msg) msg.textContent='✔ 已下載 '+name; return; }
  }catch(e){ if(msg) msg.textContent=e&&e.code==='declined'?'已取消下載。':'下載失敗：'+((e&&e.message)||''); return; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([data],{type:'application/json'})); a.download=name; document.body.appendChild(a); a.click(); a.remove();
  if(msg) msg.textContent='✔ 已下載 '+name;
}
function importBackup(file){
  const msg=$('#bkmsg'); const fr=new FileReader();
  fr.onload=()=>{ try{ const o=JSON.parse(fr.result); if(!isObj(o)||!SAVEKEYS.some(k=>isObj(o[k]))) throw 0;
      const m=mergeState(curState(),o); applyState(m); window.cloudSave(); go(); const mm=$('#bkmsg'); if(mm) mm.textContent=`✔ 已合併備份：錯題本 ${Object.keys(wrong).length} 題`; }
    catch(e){ if(msg) msg.textContent='✘ 這不是公民錯題備份檔。'; } };
  fr.readAsText(file);
}
function syncBox(){ return `<div class="sync s-${SYNC.mode}"><span class="big">${SYNCICON[SYNC.mode]}</span><div><b>${SYNCNAME[SYNC.mode]}</b><br><span class="small">${syncLine()}</span>${SYNC.mode==='cloud'&&SYNC.at?`<br><span class="small muted">最後儲存：${new Date(SYNC.at).toLocaleString('zh-TW')}</span>`:''}</div></div>`; }

/* ---------- 題庫總覽 ---------- */
function chStats(c){ const now=Date.now(); const ps=c.practice;
  return {n:ps.length, done:ps.filter(p=>done[p.id]).length, wrong:ps.filter(p=>wrong[p.id]).length,
    due:ps.filter(p=>review[p.id]&&review[p.id].due<=now).length, rev:ps.filter(p=>review[p.id]).length,
    mast:ps.filter(p=>wrong[p.id]&&!review[p.id]).length,
    quiz:Object.values(c.read).reduce((a,r)=>a+r.blocks.length,0), quick:c.cards.reduce((a,k)=>a+k.quick.length,0),
    sort:(c.sorters||[]).reduce((a,so)=>a+so.items.length,0)}; }
function heat(x,n){ const r=n?x/n:0; return `<div class="minibar"><i style="width:${r*100}%"></i></div><span class="mono">${x}/${n}</span>`; }
function vBank(){
  const rows=CH.map(c=>[c,chStats(c)]); const T={n:0,done:0,wrong:0,due:0,mast:0,quiz:0,quick:0,sort:0};
  rows.forEach(([c,s])=>Object.keys(T).forEach(k=>T[k]+=s[k]));
  $('#view').innerHTML=`<h1>📚 題庫總覽</h1><ul class="lede"><li>所有題目<b>按課存在網頁裡</b>，以後新增的課也會自動出現在這張表</li><li><b>錯題本</b>永久保留答錯過的題目，準備會考時可以<b>跨課混合複習</b></li></ul>
  <div id="syncbox">${syncBox()}</div>
  <div class="block"><h2>每一課的題目</h2>
  <table class="bank"><thead><tr><th>課</th><th>課名</th><th>情境題<br><span class="small muted">做過</span></th><th>錯過</th><th>今天<br>要複習</th><th>已熟練</th><th class="small">其他練習<br>小測／快問／分類</th><th></th></tr></thead><tbody>
  ${rows.map(([c,s])=>`<tr><td>${BG(c.no)}</td><td><a href="#c${c.no}">${c.title}</a></td><td>${heat(s.done,s.n)}</td>
   <td class="mono ${s.wrong?'bad':''}">${s.wrong||'–'}</td><td class="mono ${s.due?'due':''}">${s.due||'–'}</td><td class="mono ok">${s.mast||'–'}</td>
   <td class="mono small muted">${s.quiz}／${s.quick}／${s.sort}</td>
   <td class="acts"><button class="ghost small" data-pch="${c.no}">練這課</button>${s.wrong?`<button class="ghost small" data-wch="${c.no}">這課錯題</button>`:''}</td></tr>`).join('')}
  <tr class="tot"><td></td><td>合計</td><td>${heat(T.done,T.n)}</td><td class="mono">${T.wrong}</td><td class="mono">${T.due}</td><td class="mono">${T.mast}</td><td class="mono small muted">${T.quiz}／${T.quick}／${T.sort}</td><td></td></tr></tbody></table>
  <p class="small muted">情境題＝段考題型，錯了會進錯題本。「已熟練」＝錯過、之後複習連續答對 2 次。</p></div>
  <div class="block"><h2>備份</h2><p class="small">雲端之外再多一份保險：下載一個備份檔存起來（例如存到 Google 雲端硬碟）。換電腦或紀錄不見時，按「匯入備份」就會合併回來，不會覆蓋掉新的紀錄。</p>
   <p><button class="ghost" id="bkdl">⬇ 下載備份</button>　<label class="ghost filebtn">⬆ 匯入備份<input type="file" id="bkin" accept=".json,application/json" hidden></label>　<span id="bkmsg" class="small"></span></p></div>`;
  document.querySelectorAll('[data-pch]').forEach(b=>b.onclick=()=>{ mix=null; setCh(+b.dataset.pch); prac=newPrac(0); location.hash='#practice'; });
  document.querySelectorAll('[data-wch]').forEach(b=>b.onclick=()=>{ wrongFilter.ch=+b.dataset.wch; location.hash='#wrong'; });
  $('#bkdl').onclick=downloadBackup; $('#bkin').onchange=e=>{ const f=e.target.files[0]; if(f) importBackup(f); };
}

/* ---------- 錯題本 ---------- */
let wrongFilter={ch:0,st:'all'};
function wrongRows(){ const out=[]; CH.forEach(c=>c.practice.forEach((p,i)=>{ const w=wrong[p.id]; if(w) out.push({c,p,i,w,st:review[p.id]?'rev':'ok'}); })); return out; }
function vWrong(){
  const all=wrongRows(); const f=wrongFilter;
  const rows=all.filter(r=>(!f.ch||r.c.no===f.ch)&&(f.st==='all'||r.st===f.st)).sort((a,b)=>(+b.w.n||0)-(+a.w.n||0)||(+b.w.last||0)-(+a.w.last||0));
  const chips=[[0,'全部課']].concat(CH.map(c=>[c.no,LB(c.no)])).map(([n,t])=>{const k=n?all.filter(r=>r.c.no===n).length:all.length; return `<button class="chip ${f.ch===n?'on':''}" data-fch="${n}" ${k?'':'disabled'}>${t} <span>${k}</span></button>`;}).join('');
  const sts=[['all','全部'],['rev','🔁 複習中'],['ok','✅ 已熟練']].map(([k,t])=>`<button class="chip ${f.st===k?'on':''}" data-fst="${k}">${t}</button>`).join('');
  const L='ABCDE';
  $('#view').innerHTML=`<h1>📕 錯題本</h1><ul class="lede"><li>情境練習<b>第一次選錯</b>的題目都收在這裡，<b>永久保留</b>（清除弱點紀錄也不會刪）</li><li>${syncLine()}</li></ul>
  ${all.length?`<div class="block"><div class="chips">${chips}</div><div class="chips">${sts}</div>
  ${rows.length?`<table class="bank wb"><thead><tr><th>課</th><th>題目</th><th>錯幾次</th><th>錯因</th><th>上次選錯</th><th>最近錯在</th><th>狀態</th><th></th></tr></thead><tbody>
  ${rows.map(r=>{const e=ETYPE[r.w.e]; const op=r.p.opts[r.w.pick]; return `<tr><td>${BG(r.c.no)}</td><td>${r.p.title}<br><span class="small muted">${QTYPE[r.p.type||'single']}・${SUBNAME[r.p.ans]||''}</span></td>
    <td class="mono bad">${'●'.repeat(Math.min(+r.w.n||1,5))}${(+r.w.n||1)>5?'+':''}</td><td>${e?`<span class="etag">${e[1]} ${e[0]}</span>`:'<span class="muted small">–</span>'}</td>
    <td class="small">${op?`<b>${L[r.w.pick]}</b> ${op.t}`:'–'}</td><td class="small mono">${r.w.last?new Date(+r.w.last).toLocaleDateString('zh-TW'):'–'}</td>
    <td>${r.st==='rev'?`<span class="pill rev">🔁 ${review[r.p.id].due<=Date.now()?'今天複習':'複習中'}</span>`:'<span class="pill okp">✅ 已熟練</span>'}</td>
    <td><button class="ghost small" data-wgo="${r.c.no}-${r.i}">再做一次</button></td></tr>`;}).join('')}</tbody></table>`:'<p class="empty">這個篩選沒有題目。</p>'}
  <p><button class="next" id="wmix" ${rows.length?'':'disabled'}>🔀 把這 ${rows.length} 題打散重練</button></p></div>`
  :`<div class="block"><p class="empty">還沒有錯題。去任何一課的<a href="#practice">情境練習</a>做題，答錯的題目會自動收進來。</p></div>`}`;
  document.querySelectorAll('[data-fch]').forEach(b=>b.onclick=()=>{f.ch=+b.dataset.fch;vWrong();});
  document.querySelectorAll('[data-fst]').forEach(b=>b.onclick=()=>{f.st=b.dataset.fst;vWrong();});
  document.querySelectorAll('[data-wgo]').forEach(b=>b.onclick=()=>{const [c,i]=b.dataset.wgo.split('-').map(Number); startMix([[c,i]],'錯題本：再做一次');});
  const wm=$('#wmix'); if(wm) wm.onclick=()=>startMix(shuffle(rows.map(r=>[r.c.no,r.i])),'錯題本混合重練（'+rows.length+' 題）');
}

/* ---------- 跨課混合複習 ---------- */
let mixCfg={chs:null,src:'all',n:10};
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function mixPool(){ const now=Date.now(); const out=[]; CH.forEach(c=>{ if(!mixCfg.chs.includes(c.no)) return; c.practice.forEach((p,i)=>{
  const ok= mixCfg.src==='all' || (mixCfg.src==='wrong'&&wrong[p.id]) || (mixCfg.src==='due'&&review[p.id]&&review[p.id].due<=now) || (mixCfg.src==='new'&&!done[p.id]);
  if(ok) out.push([c.no,i]); }); }); return out; }
function vMix(){
  if(!mixCfg.chs) mixCfg.chs=semCh(semOf(C)).map(c=>c.no); // 預設只出目前學期，避免考到還沒教的課
  const pool=mixPool(); const n=mixCfg.n==='all'?pool.length:Math.min(mixCfg.n,pool.length);
  const srcs=[['all','全部題目','📚'],['new','還沒做過的','🆕'],['wrong','錯過的題目','📕'],['due','今天該複習的','🔁']];
  const cnt=k=>{const s=mixCfg.src; mixCfg.src=k; const x=mixPool().length; mixCfg.src=s; return x;};
  $('#view').innerHTML=`<h1>🔀 跨課混合複習</h1><ul class="lede"><li>會考不會告訴你這題考哪一課：題目<b>打散</b>出，做完才顯示是哪一課</li><li>選錯的題目會自動收進錯題本，隔天再出現</li></ul>
  <div class="block mixcfg"><h2>① 選範圍</h2><div class="chips">${CH.map(c=>`<button class="chip ${mixCfg.chs.includes(c.no)?'on':''}" data-mch="${c.no}">${BG(c.no)} ${c.title}</button>`).join('')}</div>
   <p class="small"><button class="ghost small" id="mall">全選</button> ${semList().length>1?semList().map(k=>`<button class="ghost small" data-msem="${k}">只選${SEMS[k].name}</button>`).join(' '):''} <button class="ghost small" id="mnone">全不選</button></p>
   <h2>② 選題目來源</h2><div class="chips">${srcs.map(([k,t,ic])=>`<button class="chip ${mixCfg.src===k?'on':''}" data-msrc="${k}">${ic} ${t} <span>${cnt(k)}</span></button>`).join('')}</div>
   <h2>③ 選題數</h2><div class="chips">${[5,10,20,'all'].map(k=>`<button class="chip ${mixCfg.n===k?'on':''}" data-mn="${k}">${k==='all'?'全部':k+' 題'}</button>`).join('')}</div>
   <p><button class="next" id="mgo" ${n?'':'disabled'}>開始：${n} 題</button>${n?'':'　<span class="muted">這個範圍沒有符合的題目</span>'}</p></div>`;
  document.querySelectorAll('[data-mch]').forEach(b=>b.onclick=()=>{const k=+b.dataset.mch; mixCfg.chs=mixCfg.chs.includes(k)?mixCfg.chs.filter(x=>x!==k):mixCfg.chs.concat(k); vMix();});
  document.querySelectorAll('[data-msem]').forEach(b=>b.onclick=()=>{mixCfg.chs=semCh(b.dataset.msem).map(c=>c.no);vMix();});
  $('#mall').onclick=()=>{mixCfg.chs=CH.map(c=>c.no);vMix();}; $('#mnone').onclick=()=>{mixCfg.chs=[];vMix();};
  document.querySelectorAll('[data-msrc]').forEach(b=>b.onclick=()=>{mixCfg.src=b.dataset.msrc;vMix();});
  document.querySelectorAll('[data-mn]').forEach(b=>b.onclick=()=>{mixCfg.n=b.dataset.mn==='all'?'all':+b.dataset.mn;vMix();});
  $('#mgo').onclick=()=>{ const list=shuffle(pool).slice(0,n); const src=srcs.find(x=>x[0]===mixCfg.src)[1];
    startMix(list,`混合複習：${mixCfg.chs.length===CH.length?'全部課':mixCfg.chs.slice().sort((a,b)=>a-b).map(LB).join('、')}・${src}`); };
}
function startMix(list,label){ mix={list,pos:0,res:[],label}; mixGo(); }
function mixGo(){ const [c,i]=mix.list[mix.pos]; setCh(c); prac=newPrac(i); if(location.hash==='#practice') go(); else location.hash='#practice'; }
function vMixDone(){
  if(!mix){ location.hash='#mix'; return; }
  const m=mix; const ok=m.res.filter(x=>x===1).length, bad=m.res.filter(x=>x===0).length, skip=m.list.length-ok-bad;
  const byCh={}; m.list.forEach(([c],k)=>{const b=byCh[c]=byCh[c]||{ok:0,bad:0,skip:0}; m.res[k]===1?b.ok++:m.res[k]===0?b.bad++:b.skip++;});
  $('#view').innerHTML=`<h1>混合複習結果</h1><p class="lede">${esc(m.label)}</p>
  <div class="block"><div class="score3"><div class="okc"><b>${ok}</b>一次答對</div><div class="badc"><b>${bad}</b>答錯（已進錯題本）</div><div><b>${skip}</b>沒做</div></div>
  <table class="bank"><thead><tr><th>課</th><th>一次答對</th><th>答錯</th><th>沒做</th></tr></thead><tbody>${Object.entries(byCh).sort((a,b)=>a[0]-b[0]).map(([c,b])=>`<tr><td>${BG(c)} ${CH.find(x=>x.no===+c).title}</td><td class="mono ok">${b.ok||'–'}</td><td class="mono bad">${b.bad||'–'}</td><td class="mono muted">${b.skip||'–'}</td></tr>`).join('')}</tbody></table>
  <p><a class="next" style="display:inline-block;text-decoration:none" href="#mix">再來一輪</a>　<a href="#wrong">看錯題本</a></p></div>`;
  mix=null; renderMap();
}

/* ---------- 模擬段考 ---------- */
let exam=null, examTick=null;
let examCfg={chs:[4,5,6].filter(n=>CH.some(c=>c.no===n)), timed:true};
let examHist=store.get('exams',[]);
const EXAM_MIN=45;
function eq(x){ const c=CH.find(c=>c.no===x[0]); return {c,q:c.practice[x[1]]}; }
function ptsOf(q){ return q.grp?3:2; }
function examList(chs){
  const singles=[], groups=[];
  CH.forEach(c=>{ if(!chs.includes(c.no)) return; const g={};
    c.practice.forEach((p,i)=>{ if(p.grp){ const k=c.no+p.grp.t; (g[k]=g[k]||[]).push([c.no,i]); } else singles.push([c.no,i]); });
    Object.values(g).forEach(x=>groups.push(x)); });
  return shuffle(singles).concat(...shuffle(groups));
}
function recordWrong(c,q,i){ const o=i==null?null:q.opts[i];
  miss(q.tag); if(o&&o.e){errs[o.e]=(errs[o.e]||0)+1; store.set('errs',errs);}
  streak[q.tag]=0; store.set('streak',streak); review[q.id]={due:Date.now()+DAY,ok:0,ch:c.no}; store.set('review',review);
  const w=wrong[q.id]||{ch:c.no,n:0,first:Date.now()}; w.n++; w.last=Date.now(); w.e=(o&&o.e)||null; w.pick=i==null?-1:i; wrong[q.id]=w; store.set('wrong',wrong);
  if(window.cloudSave) window.cloudSave(); }
function fmtT(ms){ ms=Math.max(0,ms); const s=Math.ceil(ms/1000); return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; }
function examLeft(){ return exam.limit? exam.start+exam.limit-Date.now() : null; }
function vExam(){
  clearInterval(examTick);
  if(exam&&exam.done) return vExamResult();
  if(!exam){
    const list=examList(examCfg.chs); const tot=list.reduce((a,x)=>a+ptsOf(eq(x).q),0); const ng=list.filter(x=>eq(x).q.grp).length;
    $('#view').innerHTML=`<h1>📝 模擬段考</h1><ul class="lede"><li>和段考一樣：<b>沒有顏色提示、沒有線索題</b>，交卷後才看答案</li><li>單題每題 2 分、題組每題 3 分，最後<b>換算成 100 分</b></li><li>選錯的題目會收進錯題本，隔天出現在「今天要複習」</li></ul>
    <div class="block mixcfg"><h2>① 考試範圍</h2><div class="chips">${CH.map(c=>`<button class="chip ${examCfg.chs.includes(c.no)?'on':''}" data-ech="${c.no}">${BG(c.no)} ${c.title}</button>`).join('')}</div>
     <h2>② 計時</h2><div class="chips"><button class="chip ${examCfg.timed?'on':''}" data-et="1">⏱ ${EXAM_MIN} 分鐘（和段考一樣）</button><button class="chip ${examCfg.timed?'':'on'}" data-et="0">不計時</button></div>
     <p>共 <b>${list.length}</b> 題（題組 ${ng} 題），滿分 ${tot} 分，換算成 100 分。</p>
     <p><button class="next" id="estart" ${list.length?'':'disabled'}>開始考試</button></p></div>
    ${examHist.length?`<div class="block"><h2>考過的紀錄</h2><table class="bank"><thead><tr><th>日期</th><th>範圍</th><th>分數</th><th>答對</th><th>用時</th></tr></thead><tbody>${examHist.slice().reverse().map(h=>`<tr><td class="mono small">${new Date(h.at).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}</td><td>${h.chs.map(n=>`${BG(n)}`).join(' ')}</td><td class="mono"><b>${h.pct}</b></td><td class="mono">${h.ok}/${h.n}</td><td class="mono small">${fmtT(h.ms)}</td></tr>`).join('')}</tbody></table></div>`:''}`;
    document.querySelectorAll('[data-ech]').forEach(b=>b.onclick=()=>{const k=+b.dataset.ech; examCfg.chs=examCfg.chs.includes(k)?examCfg.chs.filter(x=>x!==k):examCfg.chs.concat(k).sort(); vExam();});
    document.querySelectorAll('[data-et]').forEach(b=>b.onclick=()=>{examCfg.timed=b.dataset.et==='1'; vExam();});
    $('#estart').onclick=()=>{ exam={list,ans:{},dir:{},pos:0,start:Date.now(),limit:examCfg.timed?EXAM_MIN*60000:0,chs:examCfg.chs.slice(),done:false}; vExam(); $('#main').scrollTop=0; };
    return;
  }
  const L='ABCDE', k=exam.pos, {c,q}=eq(exam.list[k]); const nAns=Object.keys(exam.ans).length;
  let gl=''; if(q.grp){ const ks=exam.list.map((x,j)=>[x,j]).filter(([x])=>{const e=eq(x); return e.c===c&&e.q.grp&&e.q.grp.t===q.grp.t;}).map(([,j])=>j+1); gl=`<span class="grp">第 ${ks[0]}–${ks[ks.length-1]} 題為題組</span>`; }
  const stem = q.stem.includes(q.dir)? q.stem.replace(q.dir,`<button class="dirbtn ${exam.dir[k]?'ok':''}" id="dirbtn">${q.dir}</button>`) : `${q.stem} <button class="dirbtn ${exam.dir[k]?'ok':''}" id="dirbtn">${q.dir}</button>`;
  const body=q.passage.map(s=>segHTML(s,3)).join('');
  $('#view').innerHTML=`<h1>📝 模擬段考</h1>
   <div class="exambar"><span class="etime ${exam.limit?'':'muted'}" id="etimer">${exam.limit?'⏱ 剩 '+fmtT(examLeft()):'不計時'}</span><span>已作答 <b>${nAns}</b> / ${exam.list.length}</span><button class="ghost small" id="esubmit">交卷</button><span id="esure" class="small"></span></div>
   <div class="egrid">${exam.list.map((x,j)=>`<button data-ej="${j}" class="${j===k?'cur':''} ${exam.ans[j]!=null?'ans':''} ${eq(x).q.grp?'g':''}">${j+1}</button>`).join('')}</div>
   <div class="block"><div class="qmeta"><b>第 ${k+1} 題</b><span class="muted">（${ptsOf(q)} 分）</span>${gl}</div>
   ${q.frame==='post'?`<div class="post"><div class="phead">${q.author||'貼文'}<span>· 社群動態</span></div>${body}</div>`:`<div class="passage">${body}</div>`}
   <p class="stem">${stem}</p>
   ${exam.dir[k]?'':'<p class="dirask">👆 先點紅框的字，再作答（養成習慣）。</p>'}
   <div class="opts" id="eopts">${q.opts.map((o,i)=>`<button class="opt ${exam.ans[k]===i?'picked':''}" data-i="${i}" ${exam.dir[k]?'':'disabled'}><span class="k">${L[i]}</span><span>${o.t}</span></button>`).join('')}</div>
   <p style="margin-top:16px"><button class="ghost" id="eprev" ${k?'':'disabled'}>← 上一題</button>　${k<exam.list.length-1?'<button class="next" id="enext" style="margin-top:0">下一題 →</button>':'<button class="next" id="esubmit2" style="margin-top:0">交卷</button>'}</p></div>`;
  const goTo=j=>{exam.pos=j; vExam(); $('#main').scrollTop=0;};
  document.querySelectorAll('[data-ej]').forEach(b=>b.onclick=()=>goTo(+b.dataset.ej));
  $('#dirbtn').onclick=()=>{ exam.dir[k]=true; vExam(); };
  document.querySelectorAll('#eopts .opt').forEach(b=>b.onclick=()=>{ exam.ans[k]=+b.dataset.i; vExam(); });
  const pv=$('#eprev'); if(pv) pv.onclick=()=>goTo(k-1); const nx=$('#enext'); if(nx) nx.onclick=()=>goTo(k+1);
  const sub=()=>{ const left=exam.list.length-Object.keys(exam.ans).length; const s=$('#esubmit');
    if(left&&!s.dataset.sure){ s.dataset.sure=1; s.textContent='確定交卷'; $('#esure').textContent=`還有 ${left} 題沒作答，沒作答算錯。再按一次「確定交卷」。`; return; }
    finishExam(); };
  $('#esubmit').onclick=sub; const s2=$('#esubmit2'); if(s2) s2.onclick=()=>{ $('#esubmit').click(); };
  if(exam.limit) examTick=setInterval(()=>{ if(route.view!=='exam'||!exam||exam.done){clearInterval(examTick);return;} const t=$('#etimer'); const left=examLeft();
    if(t){ t.textContent='⏱ 剩 '+fmtT(left); t.classList.toggle('low',left<5*60000); } if(left<=0){ clearInterval(examTick); finishExam(true); } },1000);
}
function finishExam(timeout){
  clearInterval(examTick); const r={ok:0,n:exam.list.length,score:0,tot:0,byCh:{},byE:{},wrongs:[],timeout:!!timeout,ms:Date.now()-exam.start};
  exam.list.forEach((x,j)=>{ const {c,q}=eq(x); const p=ptsOf(q); const a=exam.ans[j]; const right=a!=null&&q.opts[a]&&q.opts[a].ok;
    const b=r.byCh[c.no]=r.byCh[c.no]||{n:0,ok:0,score:0,tot:0}; b.n++; b.tot+=p; r.tot+=p;
    if(right){ r.ok++; r.score+=p; b.ok++; b.score+=p; markDone(q.id); }
    else { const e=a==null?'skip':(q.opts[a].e||'none'); r.byE[e]=(r.byE[e]||0)+1; r.wrongs.push({j,x,a,e}); recordWrong(c,q,a); markDone(q.id); } });
  r.pct=Math.round(r.score/r.tot*100); exam.done=true; exam.result=r;
  examHist.push({at:Date.now(),chs:exam.chs,pct:r.pct,ok:r.ok,n:r.n,ms:r.ms}); store.set('exams',examHist);
  renderMap(); vExam(); $('#main').scrollTop=0;
}
function vExamResult(){
  const r=exam.result, L='ABCDE';
  const EN=Object.assign({},ETYPE,{skip:['沒作答','○','時間分配：先做會的，最後一定要每題都填。']});
  const er=Object.entries(r.byE).sort((a,b)=>b[1]-a[1]); const emax=Math.max(1,...er.map(x=>x[1]));
  $('#view').innerHTML=`<h1>📝 模擬段考成績</h1>
   <div class="block escore"><div class="big">${r.pct}<small> 分</small></div><div>答對 <b>${r.ok}</b> / ${r.n} 題　原始分數 ${r.score} / ${r.tot}　用時 ${fmtT(r.ms)}${r.timeout?'　<b class="bad">時間到自動交卷</b>':''}</div></div>
   <div class="block"><h2>各課得分</h2><table class="bank"><thead><tr><th>課</th><th>答對</th><th>得分</th><th>得分率</th></tr></thead><tbody>${Object.entries(r.byCh).map(([n,b])=>{const c=CH.find(c=>c.no===+n); return `<tr><td>${BG(n)} ${c.title}</td><td class="mono">${b.ok}/${b.n}</td><td class="mono">${b.score}/${b.tot}</td><td><div class="minibar"><i style="width:${b.score/b.tot*100}%"></i></div><span class="mono">${Math.round(b.score/b.tot*100)}%</span></td></tr>`;}).join('')}</tbody></table></div>
   ${er.length?`<div class="block"><h2>這次錯在哪一種</h2><div class="bars">${er.map(([k,n])=>`<div class="bar ebar"><span>${EN[k][1]} ${EN[k][0]}</span><div class="track"><div class="fill" style="width:${n/emax*100}%"></div></div><span class="n">${n}</span></div>`).join('')}</div><div class="remind" style="margin:14px 0 0">${EN[er[0][0]][2]}</div></div>`:''}
   ${r.wrongs.length?`<div class="block"><h2>錯題分析（${r.wrongs.length} 題）</h2>${r.wrongs.map(w=>{const {c,q}=eq(w.x); const ci=q.opts.findIndex(o=>o.ok); const o=w.a==null?null:q.opts[w.a];
      return `<div class="ewrong"><div class="qmeta"><b>第 ${w.j+1} 題</b>${BG(c.no)}<span>${q.title}</span>${EN[w.e]?`<span class="etag">${EN[w.e][1]} ${EN[w.e][0]}</span>`:''}</div>
       <p class="small">${q.stem}</p><p>你選：${o?`<b class="bad">${L[w.a]}</b> ${o.t}`:'<span class="muted">沒作答</span>'}　｜　正解：<b class="ok">${L[ci]}</b> ${q.opts[ci].t}</p>
       ${o&&o.h?`<div class="fb hint">${o.h}</div>`:''}<div class="cluefb">${q.exp}</div></div>`;}).join('')}
     <p><button class="next" id="eredo">🔁 用練習模式重做這 ${r.wrongs.length} 題（有提示和線索題）</button></p></div>`:'<div class="block"><p>全對！🎉</p></div>'}
   <p><button class="ghost" id="eagain">再考一次</button></p>`;
  const rd=$('#eredo'); if(rd) rd.onclick=()=>{ const list=r.wrongs.map(w=>w.x); exam=null; startMix(list,'模擬段考錯題重做（'+list.length+' 題）'); };
  $('#eagain').onclick=()=>{ exam=null; vExam(); };
}

/* ======================= ROUTER ======================= */
function go(){
  const h=(location.hash||'#home').slice(1);
  document.body.classList.remove('capwide'); // 會考題頁才用的寬版
  let m; curSub=null; if(window._io) window._io.disconnect();
  if((m=h.match(/^read-(s(\d+)\d)(?:-(\d))?$/))){ setCh(+m[2]); route={view:'read',arg:m[1]}; vRead(m[1]); if(m[3]){curSub=m[1]+'-'+m[3]; const el=document.getElementById(curSub); if(el) el.scrollIntoView();} else $('#main').scrollTop=0; }
  else if((m=h.match(/^c(\d+)$/))){ setCh(+m[1]); route={view:'chome'}; vHome(); $('#main').scrollTop=0; }
  else if(['bank','wrong','mix','mixdone','exam'].includes(h)){ if(!C) setCh(CH[0].no); route={view:h,arg:null}; $('#main').scrollTop=0; ({bank:vBank,wrong:vWrong,mix:vMix,mixdone:vMixDone,exam:vExam})[h](); }
  else if(CAPVIEW[h]){ if(!C) setCh(CH[0].no); route={view:'cap',arg:h}; document.body.classList.add('capwide'); CAPVIEW[h](); capSc().scrollTop=0; }
  else if(h==='search'){ if(!C) setCh(CH[0].no); route={view:'search',arg:null}; vSearch(); $('#main').scrollTop=srch.scroll; }
  else if(['tool','tree','practice','cards','weak'].includes(h)){
    if(h==='tree') setCh(3); if(!C) setCh(CH[0].no);
    if(h==='cards'&&pendingCard){const c=CH.find(c=>c.cards.some(x=>x.id===pendingCard)); if(c) setCh(c.no);}
    const v=h==='tree'?'tool':h; route={view:v,arg:null}; $('#main').scrollTop=0;
    ({tool:()=>{ if(C.tool==='tree'){ if(tree.mode==='challenge'&&!tree.ch) newChallenge(); vTree(); } else vSorters(); },practice:vPractice,cards:vCards,weak:vWeak})[v](); }
  else { if(!C) setCh(CH[0].no); route={view:'home',arg:null}; vPortal(); $('#main').scrollTop=0; }
  renderMap(); renderCrumb(); sideDefault(); applySearchJump();
}
window.addEventListener('hashchange',go); initSearch(); go();
cloudInit(); // 要在 examHist 等變數都宣告之後
