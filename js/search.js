/* ======================= 關鍵字搜尋 =======================
   在 app.js 之前載入：這裡只宣告函式，索引在第一次搜尋時才建立。
   新增課程不用改這個檔案，CH、G 裡的內容會自動被搜尋到。 */
const SKIND={term:['名詞','📘'],read:['課文','📖'],card:['比較卡','⚖️'],prac:['情境題','📝'],mini:['小題','✏️']};
const SLIMIT=6; // 「全部」模式下每一類先列幾筆
const srch={q:'',kind:'all',sem:'all',scroll:0,idx:null,hits:[]};
let searchJump=null; // 點搜尋結果後，到目的頁要捲到哪裡、標出哪些字
try{ srch.q=sessionStorage.getItem('civics-q')||''; }catch(e){}

// 逐字正規化（全形→半形、大寫→小寫、臺→台），長度不變，才能對回原文標色
function normS(s){ return String(s).replace(/[\s\S]/g,ch=>{ if(ch==='臺') return '台'; const n=ch.normalize('NFKC').toLowerCase(); return n.length===1?n:ch; }); }
function searchTerms(q){ return [...new Set(normS(q).split(/\s+/).filter(Boolean))]; }
// 字和字之間可以隔一個空格：輸入「200浬」也找得到「200 浬」
const termRe=t=>new RegExp([...t].map(c=>c.replace(/[.*+?^${}()|[\]\\\/-]/g,'\\$&')).join(' ?'),'g');
const _ta=document.createElement('textarea');
function plain(html){
  _ta.innerHTML=String(html==null?'':html).replace(/<\/(td|th|li|p|div|tr|h\d)>|<br\s*\/?>/gi,'　').replace(/<[^>]*>/g,'');
  return _ta.value.replace(/[\s　]+/g,' ').trim();
}
function buildIndex(){
  const out=[]; const add=(kind,no,title,text,where,go)=>{ title=plain(title); text=plain(text); out.push({kind,no,title,text,where,go,nt:normS(title),nx:normS(text)}); };
  const chNo=at=>+at.match(/^s(\d+)\d-/)[1];
  const addTerm=(w,g,no)=>add('term',no,w,`${g.def} 例：${g.ex}`,SUBNAME[g.at],{term:w,g});
  Object.entries(G).forEach(([w,g])=>addTerm(w,g,chNo(g.at)));
  CH.forEach(c=>{
    Object.entries(c.g||{}).forEach(([w,g])=>addTerm(w,g,c.no));
    c.map.forEach(s=>(c.read[s.id]?c.read[s.id].blocks:[]).forEach(b=>{
      add('read',c.no,b.t,b.html,SUBNAME[b.id],{hash:'read-'+b.id,sel:'#'+b.id});
      add('mini',c.no,b.quiz.q,b.quiz.opts.join('／'),'定位小測・'+SUBNAME[b.id],{hash:'read-'+b.id,sel:`.quiz[data-q="${b.id}"]`});
    }));
    c.cards.forEach(k=>{
      add('card',c.no,k.t,k.body+' 口訣：'+k.rule,'比較卡',{card:k.id});
      k.quick.forEach((q,i)=>add('mini',c.no,q[0],q[1].join('／'),'快問快答・'+k.t,{card:k.id,sel:`.row[data-c="${k.id}"][data-qi="${i}"]`}));
    });
    c.practice.forEach((p,i)=>add('prac',c.no,p.title,[p.passage.map(s=>typeof s==='string'?s:s.c).join(''),p.stem,p.opts.map(o=>o.t).join('／')].join(' '),QTYPE[p.type||'single'],{prac:i}));
    (c.sorters||[]).forEach(so=>so.items.forEach((it,i)=>add('mini',c.no,it.t,'','分類題・'+so.title,{tool:1,sel:`[data-so="${so.id}"] .srow[data-i="${i}"]`})));
  });
  return out;
}
function findHits(q){
  const ts=searchTerms(q); if(!ts.length) return [];
  srch.idx=srch.idx||buildIndex(); const full=ts.join(''), rx=ts.map(termRe);
  return srch.idx.map((r,i)=>{
    let s=r.nt===full?100:0;
    for(const re of rx){ const at=r.nt.search(re), n=(r.nx.match(re)||[]).length; if(at<0&&!n) return null; s+=(at===0?30:at>0?20:0)+Math.min(5,n); }
    return {r,s,i};
  }).filter(Boolean).sort((a,b)=>b.s-a.s||a.i-b.i);
}
function suggestTerms(q){ // 找不到時，列出字面最接近的名詞
  const cs=new Set(normS(q).replace(/\s/g,'')); const need=Math.min(2,cs.size);
  return Object.keys(G).map(w=>{ const n=[...new Set(normS(w))].filter(c=>cs.has(c)).length; return [w,n,n/w.length]; })
    .filter(x=>x[1]>=need).sort((a,b)=>b[1]-a[1]||b[2]-a[2]).slice(0,8).map(x=>x[0]);
}
function markRanges(text,ts){ // 找出 text 裡所有命中的 [起,迄)，重疊的合併
  const n=normS(text), rs=[]; ts.forEach(t=>{ for(const m of n.matchAll(termRe(t))) rs.push([m.index,m.index+m[0].length]); });
  rs.sort((a,b)=>a[0]-b[0]); const out=[]; rs.forEach(r=>{ const l=out[out.length-1]; if(l&&r[0]<=l[1]) l[1]=Math.max(l[1],r[1]); else out.push(r); }); return out;
}
function hlText(text,ts){ let h='',p=0; markRanges(text,ts).forEach(([a,b])=>{ h+=esc(text.slice(p,a))+'<mark>'+esc(text.slice(a,b))+'</mark>'; p=b; }); return h+esc(text.slice(p)); }
function snippet(text,ts){ const W=90, r=markRanges(text,ts)[0]; let a=r?Math.max(0,r[0]-28):0; if(text.length-a<W) a=Math.max(0,text.length-W);
  return (a?'…':'')+hlText(text.slice(a,a+W),ts)+(a+W<text.length?'…':''); }

function vSearch(){
  const q=srch.q.trim(), ts=searchTerms(q);
  if(!ts.length){
    $('#view').innerHTML=`<h1>🔍 搜尋</h1><ul class="lede"><li>在右上角輸入關鍵字，<b>名詞、課文、比較卡、題目</b>一次找</li><li>兩個關鍵字中間<b>空一格</b>，會找同時出現的內容，例如「政府 主權」</li></ul>
    <div class="block"><h2>第 ${chOf(C)} 章的名詞</h2><div class="chips">${Object.keys(G).filter(w=>G[w].at.startsWith('s'+C.no)&&G[w].at.match(/^s(\d+)\d-/)[1]==C.no).map(w=>`<button class="chip" data-sq="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>`;
  } else {
    const all=findHits(q), inSem=x=>srch.sem==='all'||semOf(CH.find(c=>c.no===x.r.no))===srch.sem;
    const semHits=all.filter(inSem), kinds=Object.keys(SKIND), by=k=>semHits.filter(x=>x.r.kind===k);
    if(srch.kind!=='all'&&!by(srch.kind).length) srch.kind='all';
    srch.hits=semHits.map(x=>x.r);
    const row=x=>{ const r=x.r; return `<button class="shit" data-hit="${srch.hits.indexOf(r)}"><span class="shead">${BG(r.no)}<b>${hlText(r.title,ts)}</b><span class="swhere">${esc(r.where||'')}</span></span>${r.text?`<span class="stext">${snippet(r.text,ts)}</span>`:''}</button>`; };
    const sug=all.length?[]:suggestTerms(q);
    $('#view').innerHTML=`<h1>🔍 搜尋「${esc(q)}」</h1>
    ${all.length?`<div class="chips">${semList().length>1?[['all','全部學期']].concat(semList().map(k=>[k,SEMS[k].name])).map(([k,t])=>`<button class="chip ${srch.sem===k?'on':''}" data-ssem="${k}">${t}</button>`).join(''):''}</div>
    <div class="chips">${[['all','全部',semHits.length]].concat(kinds.map(k=>[k,SKIND[k][1]+' '+SKIND[k][0],by(k).length])).map(([k,t,n])=>`<button class="chip ${srch.kind===k?'on':''}" data-skind="${k}" ${n||k==='all'?'':'disabled'}>${t} <span>${n}</span></button>`).join('')}</div>
    ${semHits.length?kinds.filter(k=>(srch.kind==='all'||srch.kind===k)&&by(k).length).map(k=>{ const rs=by(k), cut=srch.kind==='all'?rs.slice(0,SLIMIT):rs;
      return `<div class="block sgroup"><h2>${SKIND[k][1]} ${SKIND[k][0]}<span class="small muted">${rs.length} 筆</span></h2>${cut.map(row).join('')}${rs.length>cut.length?`<button class="ghost small" data-skind="${k}">看全部 ${rs.length} 筆</button>`:''}</div>`; }).join('')
      :'<div class="block"><p class="empty">這個學期沒有符合的內容，選「全部學期」看看。</p></div>'}`
    :`<div class="block"><p>找不到「${esc(q)}」。換短一點的關鍵字試試看。</p>${sug.length?`<p class="muted small">你是不是要找：</p><div class="chips">${sug.map(w=>`<button class="chip" data-sq="${esc(w)}">${esc(w)}</button>`).join('')}</div>`:''}</div>`}`;
    document.querySelectorAll('[data-hit]').forEach(b=>b.onclick=()=>openHit(srch.hits[+b.dataset.hit],ts));
    document.querySelectorAll('[data-ssem]').forEach(b=>b.onclick=()=>{srch.sem=b.dataset.ssem;vSearch();});
    document.querySelectorAll('[data-skind]').forEach(b=>b.onclick=()=>{srch.kind=b.dataset.skind;vSearch();$('#main').scrollTop=0;});
  }
  document.querySelectorAll('[data-sq]').forEach(b=>b.onclick=()=>{ $('#sq').value=b.dataset.sq; runSearch(); });
}
function openHit(r,ts){
  const g=r.go; srch.scroll=$('#main').scrollTop;
  if(g.term){ showTerm(g.term,g.g); if(matchMedia('(max-width:1180px)').matches) $('#side').scrollIntoView(); return; }
  if(g.prac!=null){ mix=null; setCh(r.no); prac=newPrac(g.prac); location.hash='#practice'; return; }
  searchJump={sel:g.sel||'#'+g.card,ts,mark:r.kind!=='mini'};
  if(g.card){ pendingCard=g.card; location.hash='#cards'; }
  else if(g.tool){ setCh(r.no); location.hash='#tool'; }
  else location.hash='#'+g.hash;
}
function applySearchJump(){ // go() 畫完頁面後呼叫
  const j=searchJump; searchJump=null; if(!j||route.view==='search') return;
  const el=$(j.sel); if(!el) return;
  if(!j.mark){ el.classList.add('sfound'); el.scrollIntoView({block:'center'}); return; }
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.quiz,.quick')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const ns=[]; while(w.nextNode()) ns.push(w.currentNode);
  ns.forEach(n=>{ if(!markRanges(n.data,j.ts).length) return; const t=document.createElement('template'); t.innerHTML=hlText(n.data,j.ts); n.replaceWith(t.content); });
  el.scrollIntoView();
}
function runSearch(){
  srch.q=$('#sq').value; srch.kind='all'; srch.scroll=0; $('#sqx').hidden=!srch.q;
  try{ sessionStorage.setItem('civics-q',srch.q); }catch(e){}
  if(route.view==='search'){ vSearch(); $('#main').scrollTop=0; } else if(srch.q.trim()) location.hash='#search';
}
function initSearch(){
  const i=$('#sq'); let timer; i.value=srch.q; $('#sqx').hidden=!srch.q;
  const later=()=>{ clearTimeout(timer); timer=setTimeout(runSearch,200); };
  i.addEventListener('input',e=>{ if(!e.isComposing) later(); });   // 注音／拼音選字中先不搜尋
  i.addEventListener('compositionend',later);
  $('#sform').addEventListener('submit',e=>{ e.preventDefault(); clearTimeout(timer); runSearch(); if(route.view!=='search') location.hash='#search'; });
  $('#sqx').onclick=()=>{ clearTimeout(timer); i.value=''; runSearch(); i.focus(); };
  document.addEventListener('keydown',e=>{ if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&!e.target.closest('input,textarea,select')){ e.preventDefault(); i.focus(); i.select(); } });
}
