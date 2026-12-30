/* 會考題（#cap…）：資料在 data/cap.js，原題圖片在 img/cap/（尺寸與題組選文在 data/capimg.js）。
   作答紀錄存在 cap（app.js）：題號 → {ok,bad,s 連對次數,last,at}；'P113' → {ans,sems,done,at} */
const CAPL='ABCD';
/* 電腦是中間欄在捲動，平板和手機是整頁在捲動 */
const capSc=()=>getComputedStyle($('#main')).overflowY==='visible'?document.scrollingElement:$('#main');
const CAPY=[...new Set(CAP.map(q=>q.y))];
const capPic=(name,alt)=>`<div class="cappic"><img src="img/cap/${name}.webp" width="${CAPIMG[name][0]}" height="${CAPIMG[name][1]}" loading="lazy" alt="${alt}"></div>`;
const capPass=name=>capPic(name,'題組選文');
/* 原題：題組會先放選文。withPass=false 時只放題目（同一頁已經放過選文） */
const capOrig=(q,withPass=true)=>(withPass&&CAPGRP[q.id]?capPass(CAPGRP[q.id]):'')+capPic('q'+q.id,`${q.y} 年會考社會科第 ${q.n} 題原題`);
/* 觀念很接近的課，不互相當誘答，避免出現兩個都說得通的選項 */
const CAPNEAR=[[1,2],[3,4],[11,12],[15,16],[22,24],[23,24],[31,36],[32,34],[33,34],[33,35],[41,42],[41,43],[43,46],[45,51]];
const CAPNEARQ={'113-51':[24]};
const CAPTRAPS=[
 {ch:34,t:'調解與告訴乃論',q:'下列哪個案件，雙方可以在調解委員會達成調解，並讓被害人<b>撤回告訴</b>？',o:['竊取超商現金','騎車不慎撞傷路人（輕傷）','酒後駕車被警方攔查','偽造鈔票'],a:1,
  why:'過失傷害是<b>告訴乃論</b>，可以調解並撤回告訴。其他三項是<b>非告訴乃論</b>，由檢察官依職權追訴。',trap:'以為所有刑事案件都能私下和解了事。'},
 {ch:46,t:'匯率與進出口',q:'原本 1 美元可換 <b>30</b> 元新臺幣，現在可換 <b>33</b> 元。其他條件不變時，下列何者<b>正確</b>？',o:['新臺幣升值，進口商品變便宜','新臺幣貶值，有利臺灣出口','新臺幣升值，有利臺灣出口','新臺幣貶值，出國旅遊變便宜'],a:1,
  why:'要用<b>更多</b>新臺幣才能換 1 美元，表示新臺幣<b>貶值</b>。外國人買臺灣商品變便宜，有利出口；進口和出國變貴。',trap:'看到數字變大，就以為新臺幣升值。'},
 {ch:44,t:'無酬勞動的政策對象',q:'許多家長因為要<b>在家照顧幼兒</b>而沒有工作。哪項政策<b>最直接</b>幫助他們就業？',o:['延後退休年齡','增加平價的公共托育','提高大學獎學金','補助企業購買機器'],a:1,
  why:'他們沒就業的原因是<b>照顧負擔</b>，平價托育直接減輕負擔。其他三項的對象不同。',trap:'選了「對就業有幫助」的作法，卻沒對準題目裡的人。'},
 {ch:35,t:'罰金與罰鍰',q:'店家標示不實，被衛生局<b>開罰 5 萬元</b>。店家不服，<b>最適當</b>的作法是什麼？',o:['向法院提起刑事上訴','提起訴願','向調解委員會聲請調解','請監察院撤銷處罰'],a:1,
  why:'衛生局開的是<b>罰鍰</b>，屬於行政處分，先提訴願，不服再提行政訴訟。<b>罰金</b>才是法院判的刑罰。',trap:'把罰鍰當成罰金，走錯成刑事程序。'},
 {ch:3,t:'姻親與血親',q:'小美的媽媽再婚，繼父<b>沒有收養</b>小美。依民法，小美和繼父是什麼關係？',o:['直系血親','旁系血親','直系姻親','沒有任何親屬關係'],a:2,
  why:'繼父是媽媽（直系血親）的<b>配偶</b>，屬於<b>直系姻親</b>。辦理收養後才成為法定血親。',trap:'住在一起就當成血親，忘記要辦收養。'}
];
/* 範例題的正確答案原本多半在 B，每次進來重新排列選項 */
let capTrap=null;
const capChs=sem=>semCh(sem).map(c=>c.no);
const capCh=no=>CH.find(c=>c.no===no);
const pct=p=>Math.round(p*100+1e-6)+'%';
const capLv=p=>p>=.7?1:p>=.4?2:3;
const CAPLV={1:'基礎',2:'進階',3:'精熟'};
const capName=q=>`${q.y} 年第 ${q.n} 題`;
const capSt=q=>{const r=cap[q.id]; return !r?'new':r.last==='bad'?'bad':r.s>=2?'top':'ok';};
const CAPST={new:'未做',bad:'待複習',ok:'答對過',top:'已精熟'};
function capRec(id,right){ const r=Object.assign({ok:0,bad:0,s:0},cap[id]); if(right){r.ok++;r.s++;}else{r.bad++;r.s=0;} r.last=right?'ok':'bad'; r.at=Date.now(); cap[id]=r; store.set('cap',cap); }
const passBar=p=>`<span class="cpass l${capLv(p)}" title="全國通過率：每 100 個考生約有 ${Math.round(p*100)} 個答對"><i style="width:${p*100}%"></i></span><span class="mono">${pct(p)}</span>`;
const capTags=q=>`${q.grp?'<span class="qt">題組</span>':''}${q.fig?'<span class="qt">圖表</span>':''}`;
const capBack=`<p class="cback"><a href="#cap">← 會考題首頁</a></p>`;
const capChip=(on,attr,t)=>`<button class="chip ${on?'on':''}" aria-pressed="${on}" ${attr}>${t}</button>`;
const capExplain=q=>`<div class="cluefb"><b>解題關鍵</b>：${q.k}</div><div class="where2">📍 ${BG(q.ch)} <a href="#c${q.ch}">${capCh(q.ch).title}</a>　｜　${capName(q)}　｜　全國通過率 ${pct(q.p)}</div><div class="cluefb"><b>這一課容易錯</b>：${CAPEASY[q.ch]}</div>`;

/* ---------- 首頁：練習方式＋出題地圖 ---------- */
const CAPMODES=[
 ['練','cap-q','原題練習','一次一題，作答後馬上看解題關鍵','91 題原題，可選學期、難度、待複習'],
 ['練','cap-key','先選觀念，再作答','先想要用哪個觀念，再選 A–D','兩步驟，練習看題目找方向'],
 ['練','cap-unit','這題考哪一課？','看原題，先定位在課本哪一課','練大標小標，不用算出答案'],
 ['練','cap-paper','整年模擬','一次做完一年的公民題，再批改','和全國通過率比，找出先補哪幾題'],
 ['讀','cap-list','考點清單','一題一個考點，可翻開關鍵和原題','依學期、年份、難度、狀態篩選'],
 ['練','cap-trap','陷阱範例題','五個最容易掉進去的觀念','仿題，不是會考原題']];
let capSort='ch';
function vCapHome(){
  const bad=CAP.filter(q=>capSt(q)==='bad').length, did=CAP.filter(q=>cap[q.id]).length;
  let list=CH.map(c=>({c,qs:CAP.filter(q=>q.ch===c.no)}));
  const avg=x=>x.qs.length?x.qs.reduce((a,q)=>a+q.p,0)/x.qs.length:2;
  if(capSort==='n') list.sort((a,b)=>b.qs.length-a.qs.length||avg(a)-avg(b)); if(capSort==='p') list.sort((a,b)=>avg(a)-avg(b));
  $('#view').innerHTML=`<p class="cback"><a href="#home">← 全部章節</a></p><h1>🎯 會考題</h1><ul class="lede"><li>111–115 年會考社會科的<b>公民 ${CAP.length} 題</b>，每題都對到課本的課</li><li>做過 <b>${did}</b> 題，待複習 <b>${bad}</b> 題</li></ul>
  <div class="capmodes">${CAPMODES.map(([k,h,t,d,s])=>`<a href="#${h}"><span class="ck ${k==='讀'?'r':''}">${k}</span><b>${t}</b><span>${d}</span><small>${s}</small></a>`).join('')}</div>
  <div class="block"><h2>五年出題地圖</h2><p class="small">一格一題，數字是<b>題號</b>，顏色是全國通過率：<span class="cq l1">70% 以上</span> <span class="cq l2">40–69%</span> <span class="cq l3">不到 40%</span>。點格子看這題的考點。</p>
  <div class="chips">排序：${[['ch','照課次'],['n','考最多的在前'],['p','最難的在前']].map(([k,t])=>capChip(capSort===k,`data-cs="${k}"`,t)).join('')}</div>
  <div class="tbl"><table class="bank capmap"><thead><tr><th>課</th><th>課名</th>${CAPY.map(y=>`<th>${y}</th>`).join('')}<th>題數</th><th>平均通過率</th></tr></thead><tbody>
  ${list.map(({c,qs})=>`<tr class="${qs.length?'':'none'}"><td>${BG(c.no)}</td><td>${qs.length?`<a href="#cap-list" data-cl="${c.no}">${c.title}</a>`:c.title}</td>${CAPY.map(y=>`<td>${qs.filter(q=>q.y===y).map(q=>`<a href="#cap-list" class="cq l${capLv(q.p)}" data-cq="${q.id}" title="${capName(q)}：${q.t}" aria-label="${capName(q)}，通過率 ${pct(q.p)}">${q.n}</a>`).join('')}</td>`).join('')}<td class="mono">${qs.length||'–'}</td><td>${qs.length?passBar(avg({qs})):'<span class="muted small">五年未考</span>'}</td></tr>`).join('')}
  </tbody></table></div></div>
  <p class="small muted">試題來源：國中教育會考 111–115 年社會科試題本。考點和解題關鍵是另外整理的。通過率：112–115 年是官方資料，111 年是轉載的統計。會考沒有公布每題的科別，歸課是整理的結果。</p>`;
  document.querySelectorAll('[data-cs]').forEach(b=>b.onclick=()=>{capSort=b.dataset.cs;vCapHome();document.querySelector(`[data-cs="${capSort}"]`).focus({preventScroll:true});});
  document.querySelectorAll('[data-cl]').forEach(b=>b.onclick=()=>{capF={sem:'all',y:0,lv:0,st:'all',ch:+b.dataset.cl};capOpen.clear();capOne=null;});
  document.querySelectorAll('[data-cq]').forEach(b=>b.onclick=()=>{capOne=b.dataset.cq;capOpen.clear();capSee.add(capOne);});
}

/* ---------- 讀：考點清單 ---------- */
let capF={sem:'all',y:0,lv:0,st:'all',ch:0}, capOpen=new Set(), capSee=new Set(), capOne=null;
function vCapList(){
  const f=capF, one=capOne&&CAP.find(q=>q.id===capOne);
  const rows=one?[one]:CAP.filter(q=>(f.ch?q.ch===f.ch:f.sem==='all'||capChs(f.sem).includes(q.ch))&&(!f.y||q.y===f.y)&&(!f.lv||capLv(q.p)===f.lv)&&(f.st==='all'||capSt(q)===f.st)).sort((a,b)=>a.ch-b.ch||a.p-b.p);
  const g=(k,items)=>`<div class="chips">${items.map(([v,t])=>capChip(f[k]===v,`data-fk="${k}" data-fv="${v}"`,t)).join('')}</div>`;
  $('#view').innerHTML=`${capBack}<h1>考點清單</h1><ul class="lede"><li>看到考點，先在心裡回答「<b>要用哪個觀念？</b>」再點「翻開」</li><li>想看題目怎麼問，點「看原題」</li><li>翻開後按「我會」或「還不會」，不會的收進<b>待複習</b></li></ul>
  ${one?`<p><button class="ghost" id="capall">看全部題目</button></p>`:`<div class="block capfil">${f.ch?`<p>只看 ${BG(f.ch)} ${capCh(f.ch).title}　<button class="ghost small" id="capall">看全部課</button></p>`:g('sem',[['all','全部學期']].concat(semList().map(k=>[k,SEMS[k].name])))}
   ${g('y',[[0,'全部年份']].concat(CAPY.map(y=>[y,y+' 年'])))}${g('lv',[[0,'全部難度'],[1,'基礎 70% 以上'],[2,'進階 40–69%'],[3,'精熟 不到 40%']])}${g('st',[['all','全部狀態']].concat(Object.entries(CAPST)))}
   <p class="small" style="margin:0"><b>${rows.length}</b> 題　<button class="ghost small" id="capopen">${rows.length&&rows.every(q=>capOpen.has(q.id))?'全部遮住':'全部翻開'}</button></p></div>`}
  <div class="caplist">${rows.map(q=>{const o=capOpen.has(q.id), s=capSt(q); return `<article class="caprow" data-id="${q.id}"><div class="caphd">${BG(q.ch)}<span class="muted small">${capCh(q.ch).title}</span>${capTags(q)}<span class="pill s-${s}">${CAPST[s]}</span><span class="cpwrap">${passBar(q.p)}</span></div>
    <p class="capt">${q.t}</p>${o?`<div class="capkey"><b>${q.k}</b><span class="small">原題答案 ${q.a}</span></div><div class="capact"><button class="ghost small" data-know="1">✓ 我會</button><button class="ghost small" data-know="0">✗ 還不會</button><a href="#c${q.ch}">讀這一課</a></div>`
     :`<button class="capmask" data-open>翻開解題關鍵</button>`}<p class="capsee"><button class="ghost small" data-see aria-expanded="${capSee.has(q.id)}">${capSee.has(q.id)?'收起原題':'看原題'}</button> <span class="small muted">${capName(q)}</span></p>${capSee.has(q.id)?capOrig(q):''}</article>`;}).join('')||'<div class="block"><p class="empty">這個篩選沒有題目，換一個條件試試。</p></div>'}</div>`;
  document.querySelectorAll('[data-fk]').forEach(b=>b.onclick=()=>{const k=b.dataset.fk, v=b.dataset.fv; f[k]=k==='y'||k==='lv'?+v:v; vCapList(); document.querySelector(`[data-fk="${k}"][data-fv="${v}"]`).focus({preventScroll:true});});
  const al=$('#capall'); if(al) al.onclick=()=>{capOne=null;f.ch=0;vCapList();};
  const op=$('#capopen'); if(op) op.onclick=()=>{const all=rows.every(q=>capOpen.has(q.id)); rows.forEach(q=>all?capOpen.delete(q.id):capOpen.add(q.id)); vCapList();};
  document.querySelectorAll('.caprow').forEach(el=>{const id=el.dataset.id, m=el.querySelector('[data-open]'); if(m) m.onclick=()=>{capOpen.add(id);vCapList();const n=document.querySelector(`.caprow[data-id="${id}"] [data-know]`);if(n)n.focus({preventScroll:true});};
    el.querySelector('[data-see]').onclick=()=>{capSee.has(id)?capSee.delete(id):capSee.add(id);vCapList();document.querySelector(`.caprow[data-id="${id}"] [data-see]`).focus({preventScroll:true});};
    el.querySelectorAll('[data-know]').forEach(b=>b.onclick=()=>{capRec(id,b.dataset.know==='1');capOpen.delete(id);vCapList();});});
}

/* ---------- 練：原題練習／先選觀念再作答／這題考哪一課 ---------- */
let capCfg={sem:null,src:'all'}, capRun=null;
const capNear=(q,ch)=>CAPNEAR.some(([a,b])=>(a===q.ch&&b===ch)||(b===q.ch&&a===ch))||(CAPNEARQ[q.id]||[]).includes(ch);
function capOpts(q,kind){
  // 誘答取同一學期的別課；三下只有 2 課，加上三上
  const sem=semOf(capCh(q.ch)), chs=capChs(sem).concat(sem==='3b'?capChs('3a'):[]).filter(c=>c!==q.ch&&!capNear(q,c));
  let bad;
  if(kind==='unit') bad=shuffle(chs).slice(0,3).map(c=>({v:c}));
  else { const by=shuffle(chs).map(c=>shuffle(CAP.filter(x=>x.ch===c))), flat=[]; for(let i=0;flat.length<3&&i<9;i++) by.forEach(l=>l[i]&&flat.push(l[i])); bad=flat.slice(0,3).map(x=>({v:x.id})); }
  return shuffle(bad.concat({v:kind==='unit'?q.ch:q.id,ok:true}));
}
function capPool(){ const s=capCfg.sem; return CAP.filter(q=>(s==='all'||capChs(s).includes(q.ch))&&(capCfg.src==='all'||({bad:capSt(q)==='bad',new:!cap[q.id],hard:q.p<.6})[capCfg.src])); }
const CAPQ={ // t 標題；intro 說明；steps 依序要回答的步驟：key 選觀念、unit 選課、ans 選答案
 q:{t:'原題練習',steps:['ans'],intro:'<li>會考<b>原題</b>，一次一題，選完馬上看<b>解題關鍵</b></li><li>答錯的題目收進<b>待複習</b></li>'},
 key:{t:'先選觀念，再作答',steps:['key','ans'],intro:'<li>第一步：這題要用<b>哪個觀念</b>？第二步：再選答案</li><li>觀念選錯會先告訴你對的，再讓你作答</li>'},
 unit:{t:'這題考哪一課？',steps:['unit'],intro:'<li>看原題，選出它在<b>課本哪一課</b></li><li>會考不會告訴你考哪一課，先定位才知道要用什麼觀念</li>'}};
const CAPASK={key:'這題要用哪個觀念？',unit:'這題在課本哪一課？',ans:'答案是？'};
function vCapQuiz(kind){
  if(!capCfg.sem) capCfg.sem=semOf(C); // 預設目前學期，避免考到還沒教的課
  if(capRun&&capRun.kind!==kind) capRun=null;
  const Q=CAPQ[kind], T=Q.t;
  if(!capRun){
    const n=Math.min(10,capPool().length), cnt=k=>{const o=capCfg.src;capCfg.src=k;const x=capPool().length;capCfg.src=o;return x;};
    $('#view').innerHTML=`${capBack}<h1>${T}</h1><ul class="lede">${Q.intro}</ul>
    <div class="block mixcfg"><h2>① 選範圍</h2><div class="chips">${semList().map(k=>[k,SEMS[k].name]).concat([['all','全部學期']]).map(([k,t])=>capChip(capCfg.sem===k,`data-qs="${k}"`,t)).join('')}</div>
     <h2>② 選題目</h2><div class="chips">${[['all','全部'],['new','還沒做過'],['hard','難題（通過率不到 60%）'],['bad','待複習']].map(([k,t])=>capChip(capCfg.src===k,`data-qr="${k}"`,`${t} <span>${cnt(k)}</span>`)).join('')}</div>
     <p><button class="next" id="qgo" ${n?'':'disabled'}>${n?`開始：${n} 題`:'這個範圍沒有題目'}</button></p></div>`;
    document.querySelectorAll('[data-qs]').forEach(b=>b.onclick=()=>{capCfg.sem=b.dataset.qs;vCapQuiz(kind);});
    document.querySelectorAll('[data-qr]').forEach(b=>b.onclick=()=>{capCfg.src=b.dataset.qr;vCapQuiz(kind);});
    $('#qgo').onclick=()=>capStart(kind,shuffle(capPool()).slice(0,10)); return;
  }
  const R=capRun;
  if(R.pos>=R.list.length){
    const ok=R.res.filter(Boolean).length, w=R.list.filter((x,i)=>!R.res[i]);
    $('#view').innerHTML=`${capBack}<h1>${T}：結果</h1><div class="block escore"><div class="big">${ok}<small> / ${R.list.length}</small></div><div>${w.length?`答錯 ${w.length} 題${kind==='unit'?'，可以再練一次':'，已收進待複習'}`:'全部答對！'}${kind==='key'?`<br>觀念選對 ${R.list.filter(x=>x.opts[x.pick.key].ok).length} 題`:''}</div></div>
     ${w.length?`<div class="block"><h2>答錯的題目</h2>${w.map(x=>`<div class="ewrong"><p class="capt">${x.q.t}</p>${capExplain(x.q)}</div>`).join('')}</div>`:''}
     <p>${w.length?'<button class="next" id="qredo">重做答錯的</button>　':''}<button class="ghost" id="qnew">再來一輪</button></p>`;
    const rd=$('#qredo'); if(rd) rd.onclick=()=>capStart(kind,w.map(x=>x.q)); $('#qnew').onclick=()=>{capRun=null;vCapQuiz(kind);}; return;
  }
  const x=R.list[R.pos], q=x.q, cur=Q.steps.find(s=>x.pick[s]==null), fin=!cur;
  const lab=o=>o.v in CAPEASY?`${BG(o.v)} ${capCh(o.v).title}`:CAP.find(z=>z.id===o.v).k;
  const step=(s,i)=>{ const p=x.pick[s], d=p!=null; if(!d&&s!==cur) return '';
    const head=`<p class="stem">${Q.steps.length>1?`<span class="num2">${i+1}</span>`:''}${CAPASK[s]}</p>`;
    if(s==='ans') return head+capABCD(q,p,d);
    return head+`<div class="opts">${x.opts.map((o,k)=>`<button class="opt ${d&&o.ok?'right':d&&p===k?'wrong':''}" data-o="${k}" ${d?'disabled':''}><span class="k">${k+1}</span><span>${lab(o)}</span></button>`).join('')}</div>`; };
  const good=fin&&capGood(kind,x);
  $('#view').innerHTML=`${capBack}<div class="mixbar"><b>${T}</b><span>第 ${R.pos+1} / ${R.list.length} 題</span><span class="mixdots">${R.list.map((z,k)=>`<i class="${R.res[k]===true?'y':R.res[k]===false?'n':k===R.pos?'c':''}"></i>`).join('')}</span><button class="ghost small" id="qend">結束這一輪</button></div>
   <div class="block">${capOrig(q)}${Q.steps.map(step).join('')}
   ${fin?`<div class="fb ${good?'done':'capno'}">${good?'':kind==='unit'?`這題考的是${BG(q.ch)}${capCh(q.ch).title}。`:`正確答案是 <b>${q.a}</b>。`}${capExplain(q)}</div>${kind==='unit'?`<p class="small muted">這題的答案是 ${q.a}。</p>`:''}<button class="next" id="qnext">${R.pos<R.list.length-1?'下一題':'看結果'}</button>`:''}</div>`;
  const set=v=>{ const top=capSc().scrollTop; x.pick[cur]=v; const last=Q.steps.every(s=>x.pick[s]!=null);
    if(last){ R.res[R.pos]=capGood(kind,x); if(kind!=='unit') capRec(q.id,R.res[R.pos]); }
    vCapQuiz(kind); renderMap(); capSc().scrollTop=top; const el=last?$('#qnext'):document.querySelector('[data-abcd]:not(:disabled)'); if(el){ el.focus({preventScroll:true}); el.scrollIntoView({block:'nearest'}); } };
  document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>set(+b.dataset.o));
  document.querySelectorAll('[data-abcd]').forEach(b=>b.onclick=()=>set(b.dataset.abcd));
  const nx=$('#qnext'); if(nx) nx.onclick=()=>{R.pos++;vCapQuiz(kind);capSc().scrollTop=0;};
  $('#qend').onclick=()=>{capRun=null;vCapQuiz(kind);};
}
const capGood=(kind,x)=>kind==='unit'?!!x.opts[x.pick.unit].ok:x.pick.ans===x.q.a;
const capABCD=(q,p,d)=>`<div class="abcd" role="group" aria-label="第 ${q.n} 題作答">${[...CAPL].map(a=>`<button data-abcd="${a}" data-pn="${q.n}" aria-pressed="${p===a}" class="${d?(a===q.a?'right':p===a?'wrong':''):p===a?'on':''}" ${d?'disabled':''}>${a}</button>`).join('')}</div>`;
function capStart(kind,qs){ capRun={kind,pos:0,res:[],list:qs.map(q=>({q,opts:kind==='q'?[]:capOpts(q,kind),pick:{}}))}; vCapQuiz(kind); capSc().scrollTop=0; }

/* ---------- 練：整年模擬 ---------- */
let capY=113;
const capSheet=y=>{const p=cap['P'+y]; return p&&isObj(p.ans)&&Array.isArray(p.sems)?p:{ans:{},sems:[semOf(C)],done:false,at:0};};
function capSave(y,p){ p.at=Date.now(); cap['P'+y]=p; store.set('cap',cap); }
function vCapPaper(){
  const y=capY, p=capSheet(y); const qs=CAP.filter(q=>q.y===y&&p.sems.includes(semOf(capCh(q.ch)))); let left=qs.filter(q=>!p.ans[q.n]).length;
  let h=`${capBack}<h1>整年模擬</h1><div class="chips">${CAPY.map(k=>capChip(k===y,`data-py="${k}"`,`${k} 年${capSheet(k).done?' ✓':''}`)).join('')}</div>`;
  if(!p.done){
    h+=`<ol class="lede capsteps"><li>選<b>學過的學期</b>，只做這些題</li><li>看題目直接選 A–D，會自動存，下次可以接著做</li><li>做完按最下面的「批改」</li></ol>
    <div class="block"><div class="chips">${semList().map(k=>capChip(p.sems.includes(k),`data-ps="${k}"`,`${SEMS[k].name} <span>${CAP.filter(q=>q.y===y&&semOf(capCh(q.ch))===k).length}</span>`)).join('')}</div>
    <h2>${y} 年：${qs.length} 題</h2>${qs.length?`<div class="cappaper">${qs.map((q,i)=>{const g=CAPGRP[q.id]; return `<section class="capitem">${capOrig(q,!i||CAPGRP[qs[i-1].id]!==g)}${capABCD(q,p.ans[q.n],false)}</section>`;}).join('')}</div>
    <p><button class="next" id="pgo" ${left===qs.length?'disabled':''}>批改</button>　<span class="small muted" id="pmsg">${left?`還有 ${left} 題沒填`:'全部填好了'}</span></p>`:'<p class="empty">這一年沒有考這些學期的公民題，換一個學期或年份。</p>'}</div>`;
  } else {
    const ok=qs.filter(q=>p.ans[q.n]===q.a), avg=qs.reduce((a,q)=>a+q.p,0), first=qs.filter(q=>p.ans[q.n]!==q.a&&q.p>=.7);
    h+=`<div class="block escore"><div class="big">${ok.length}<small> / ${qs.length}</small></div><div>同樣這些題，全國考生平均答對 <b>${avg.toFixed(1)}</b> 題${first.length?`<br><b class="bad">先補這 ${first.length} 題</b>：七成以上的人都答對，你還沒有`:''}</div></div>
    <div class="block"><div class="tbl"><table class="bank"><thead><tr><th>題號</th><th>你答</th><th>正解</th><th>課</th><th>考點與解題關鍵</th><th>全國通過率</th></tr></thead><tbody>${qs.map(q=>{const a=p.ans[q.n], r=a===q.a; return `<tr class="${r?'':'miss'}"><td class="mono">${q.n}</td><td class="mono ${r?'ok':'bad'}">${a||'沒填'} ${r?'✓':'✗'}</td><td class="mono">${q.a}</td><td><a href="#c${q.ch}">${BG(q.ch)}</a></td><td>${q.t}<br><b class="small">${q.k}</b><br><button class="ghost small" data-pv="${q.id}" aria-expanded="${capSee.has(q.id)}">${capSee.has(q.id)?'收起原題':'看原題'}</button>${!r&&q.p>=.7?'<br><span class="pill s-bad">先補這題</span>':r&&q.p<.5?'<br><span class="pill s-top">難題答對</span>':''}</td><td class="nw">${passBar(q.p)}</td></tr>${capSee.has(q.id)?`<tr><td colspan="6">${capOrig(q)}</td></tr>`:''}`;}).join('')}</tbody></table></div>
    <p><button class="ghost" id="pagain">清空重做</button></p></div>`;
  }
  $('#view').innerHTML=h;
  document.querySelectorAll('[data-py]').forEach(b=>b.onclick=()=>{capY=+b.dataset.py;vCapPaper();});
  document.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{const k=b.dataset.ps; p.sems=p.sems.includes(k)?p.sems.filter(x=>x!==k):p.sems.concat(k); capSave(y,p); vCapPaper(); document.querySelector(`[data-ps="${k}"]`).focus({preventScroll:true});});
  document.querySelectorAll('[data-abcd]').forEach(b=>b.onclick=()=>{const n=b.dataset.pn,a=b.dataset.abcd; if(p.ans[n]===a) delete p.ans[n]; else p.ans[n]=a; capSave(y,p);
    b.parentNode.querySelectorAll('button').forEach(z=>{const on=p.ans[n]===z.dataset.abcd; z.classList.toggle('on',on); z.setAttribute('aria-pressed',on);}); // 只改這一題，不重畫整頁圖片
    left=qs.filter(q=>!p.ans[q.n]).length; const g=$('#pgo'); g.disabled=left===qs.length; g.textContent='批改'; delete g.dataset.sure; $('#pmsg').textContent=left?`還有 ${left} 題沒填`:'全部填好了';});
  document.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{const id=b.dataset.pv, top=capSc().scrollTop; capSee.has(id)?capSee.delete(id):capSee.add(id); vCapPaper(); capSc().scrollTop=top; document.querySelector(`[data-pv="${id}"]`).focus({preventScroll:true});});
  const g=$('#pgo'); if(g) g.onclick=()=>{ if(left&&!g.dataset.sure){g.dataset.sure=1;g.textContent='確定批改';$('#pmsg').textContent=`還有 ${left} 題沒填，沒填算錯。再按一次「確定批改」。`;return;}
    p.done=true; capSave(y,p); qs.forEach(q=>capRec(q.id,p.ans[q.n]===q.a)); vCapPaper(); renderMap(); capSc().scrollTop=0; };
  const ag=$('#pagain'); if(ag) ag.onclick=()=>{capSave(y,{ans:{},sems:p.sems,done:false});vCapPaper();};
}

/* ---------- 練：陷阱範例題 ---------- */
function vCapTrap(){
  if(!capTrap) capTrap=CAPTRAPS.map(t=>({t,ord:shuffle([0,1,2,3]),pick:null}));
  $('#view').innerHTML=`${capBack}<h1>陷阱範例題</h1><ul class="lede"><li>五題都是<b>練習用的仿題</b>，不是會考原題</li><li>答完會看到<b>為什麼容易選錯</b></li></ul>
  ${capTrap.map((x,i)=>{const d=x.pick!=null, r=d&&x.ord[x.pick]===x.t.a; return `<div class="block" data-tr="${i}"><h2><span class="num">${i+1}</span>${d?x.t.t:'先作答，再看考什麼'}</h2><p>${x.t.q}</p><div class="opts">${x.ord.map((o,k)=>`<button class="opt ${d&&o===x.t.a?'right':d&&x.pick===k?'wrong':''}" data-k="${k}" ${d?'disabled':''}><span class="k">${CAPL[k]}</span><span>${x.t.o[o]}</span></button>`).join('')}</div>
   ${d?`<div class="fb ${r?'done':'capno'}">${x.t.why}</div><div class="warn">${x.t.trap}</div><div class="where2">📍 ${BG(x.t.ch)} <a href="#c${x.t.ch}">${capCh(x.t.ch).title}</a>　｜　<a href="#cap-list" data-cl="${x.t.ch}">看這一課的會考題（${CAP.filter(q=>q.ch===x.t.ch).length} 題）</a></div>`:''}</div>`;}).join('')}
  <p><button class="ghost" id="tagain">全部重做</button></p>`;
  document.querySelectorAll('[data-tr]').forEach(el=>el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{capTrap[+el.dataset.tr].pick=+b.dataset.k;vCapTrap();}));
  document.querySelectorAll('[data-cl]').forEach(b=>b.onclick=()=>{capF={sem:'all',y:0,lv:0,st:'all',ch:+b.dataset.cl};capOne=null;});
  $('#tagain').onclick=()=>{capTrap=null;vCapTrap();capSc().scrollTop=0;};
}
const CAPVIEW={cap:vCapHome,'cap-q':()=>vCapQuiz('q'),'cap-list':vCapList,'cap-key':()=>vCapQuiz('key'),'cap-unit':()=>vCapQuiz('unit'),'cap-paper':vCapPaper,'cap-trap':vCapTrap};
const CAPTITLE=h=>(CAPMODES.find(m=>m[1]===h)||[])[2]||'';
