/* ======================= 計算互動 =======================
   各課資料檔寫 calc:'oc'（機會成本）、'profit'（利潤）、'fx'（匯率），
   互動工具頁就會在分類題上方出現對應的計算器。 */
const CALC={};
const cNum=(n,d=0)=>Number(n).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:d});
const cRange=(id,label,min,max,step,val,unit)=>`<label class="crow"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output id="${id}-o"></output><i>${unit}</i></label>`;
const cVal=id=>+document.getElementById(id).value;
function cBind(root,draw){ root.querySelectorAll('input').forEach(i=>i.addEventListener('input',draw)); draw(); }
function cShow(ids){ ids.forEach(id=>document.getElementById(id+'-o').textContent=cNum(cVal(id),1)); }

/* 機會成本：放棄選項中最高的一個 */
CALC.oc={title:'機會成本計算器',
 html:()=>`<p>只能選一份工作，而且只看時薪。拉動數字，看看哪一格會變。</p>
  <div class="crows">${cRange('oc0','發傳單',190,260,5,230,'元')}${cRange('oc1','餐廳外場',190,260,5,210,'元')}${cRange('oc2','超商打工',190,260,5,220,'元')}</div>
  <div class="tbl" id="ocT"></div><div class="helper" id="ocM"></div>
  <h3>如果請假去看電影？</h3>
  <div class="crows">${cRange('oc3','放棄的打工薪資',200,1500,100,800,'元')}${cRange('oc4','看電影的花費',0,600,50,350,'元')}</div>
  <div class="helper" id="ocN"></div>`,
 init(root){ const names=['發傳單','餐廳外場','超商打工'];
  cBind(root,()=>{ cShow(['oc0','oc1','oc2','oc3','oc4']);
   const v=[0,1,2].map(i=>cVal('oc'+i)), oc=v.map((_,i)=>Math.max(...v.filter((_,j)=>j!==i)));
   const top=Math.max(...v), best=v.map((x,i)=>x===top?i:-1).filter(i=>i>=0);
   document.getElementById('ocT').innerHTML=`<table><tr><th>選這個</th><th>時薪</th><th>放棄的選項</th><th>機會成本（取最高）</th></tr>${names.map((n,i)=>`<tr class="${best.includes(i)?'cbest':''}"><td>${n}${best.includes(i)?' ✔':''}</td><td>${v[i]}</td><td>${v.filter((_,j)=>j!==i).join('、')}</td><td><b>${oc[i]}</b></td></tr>`).join('')}</table>`;
   document.getElementById('ocM').innerHTML=best.length>1?`${best.map(i=>names[i]).join('、')}的時薪<b>一樣高</b>，只看時薪的話，選哪一個都可以。`:`最佳選擇：<b>${names[best[0]]}</b>。時薪最高（${top} 元），機會成本也<b>最低</b>（${oc[best[0]]} 元）。`;
   const a=cVal('oc3'),b=cVal('oc4');
   document.getElementById('ocN').innerHTML=`看電影的機會成本 ＝ 放棄的薪資 ${cNum(a)} ＋ 實際花費 ${cNum(b)} ＝ <b>${cNum(a+b)} 元</b>`;
  }); }};

/* 利潤 ＝ 價格 × 銷售量 － 生產成本 */
CALC.profit={title:'利潤計算器',
 html:()=>`<p>你開了一家飲料店。拉動數字，試試看怎樣利潤最高。</p>
  <div class="crows">${cRange('pf0','每杯價格',20,80,5,40,'元')}${cRange('pf1','每杯成本',5,50,5,20,'元')}<div id="pfq">${cRange('pf2','銷售量',0,200,10,120,'杯')}</div></div>
  <label class="ccheck"><input type="checkbox" id="pfc"> 讓客人對價格有反應：漲價就少買，降價就多買（簡化的假設）</label>
  <div class="tbl" id="pfT"></div><div class="helper" id="pfM"></div>`,
 init(root){ const box=document.getElementById('pfc');
  cBind(root,()=>{ const p=cVal('pf0'),c=cVal('pf1'); const s=document.getElementById('pf2'); s.disabled=box.checked; if(box.checked) s.value=200-2*p;
   cShow(['pf0','pf1','pf2']); const q=cVal('pf2'),r=p*q,k=c*q,m=r-k;
   document.getElementById('pfT').innerHTML=`<table><tr><th>銷貨收入</th><td>價格 ${p} × 銷售量 ${q}</td><td><b>${cNum(r)} 元</b></td></tr><tr><th>生產成本</th><td>每杯成本 ${c} × 數量 ${q}</td><td><b>${cNum(k)} 元</b></td></tr><tr class="${m>0?'cbest':'cbad'}"><th>利潤</th><td>銷貨收入 − 生產成本</td><td><b>${cNum(m)} 元</b></td></tr></table>`;
   document.getElementById('pfM').innerHTML=m<0?'成本大於收入，<b>虧本</b>了。提高收入或降低成本試試看。':box.checked?'現在漲價會讓銷售量變少。把價格從 20 慢慢拉到 80，利潤是一直變高，還是先高後低？':'提高利潤有兩條路：<b>增加銷貨收入</b>，或<b>降低生產成本</b>。勾選上面的選項，再試一次漲價。';
  }); }};

/* 匯率：以 1 美元 = 30 新臺幣為起點 */
CALC.fx={title:'匯率滑桿',
 html:()=>`<p>起點是 1 美元＝30 元新臺幣。拉動匯率，看誰變便宜、誰變貴。</p>
  <div class="crows">${cRange('fx0','1 美元可換',25,35,0.5,30,'元新臺幣')}</div>
  <div class="helper" id="fxM"></div><div class="tbl" id="fxT"></div>`,
 init(root){ cBind(root,()=>{ cShow(['fx0']); const r=cVal('fx0'), d=Math.sign(r-30);
   const W=(up)=>d===0?'不變':(d>0)===up?'<b class="cup">變貴 ▲</b>':'<b class="cdn">變便宜 ▼</b>';
   document.getElementById('fxM').innerHTML=d===0?'匯率沒有變。往左或往右拉拉看。':d>0?`數字變<b>大</b>：要用更多新臺幣才能換 1 美元 → 新臺幣<b>貶值</b>、美元升值 → 有利<b>出口</b>`:`數字變<b>小</b>：用較少新臺幣就能換 1 美元 → 新臺幣<b>升值</b>、美元貶值 → 有利<b>進口</b>`;
   document.getElementById('fxT').innerHTML=`<table><tr><th></th><th>算式</th><th>結果</th><th>和 1：30 比</th></tr>
    <tr><td>進口：美國手機 1,000 美元</td><td>1,000 × ${r}</td><td>${cNum(1000*r)} 元新臺幣</td><td>${W(true)}</td></tr>
    <tr><td>出口：臺灣筆電 30,000 元</td><td>30,000 ÷ ${r}</td><td>${cNum(30000/r,1)} 美元</td><td>${W(false)}</td></tr>
    <tr><td>去美國玩，換 500 美元</td><td>500 × ${r}</td><td>${cNum(500*r)} 元新臺幣</td><td>${W(true)}</td></tr>
    <tr><td>誰比較開心？</td><td colspan="3">${d===0?'—':d>0?'出口商、來臺灣玩的外國旅客、手上有美元要換臺幣的人':'進口商、買進口商品的人、要出國旅遊或留學的人'}</td></tr></table>`;
  }); }};
function calcHTML(){ const c=C.calc&&CALC[C.calc]; return c?`<div class="block calc" id="calcBox"><h2>${c.title}</h2>${c.html()}</div>`:''; }
function calcInit(){ const c=C.calc&&CALC[C.calc]; if(c) c.init(document.getElementById('calcBox')); }
