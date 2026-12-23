/* 年齡數線：拖曳年齡，同時看民法、刑法、少年事件處理法怎麼看這個人。
   用法：資料檔的 html 裡寫 ${AGELINE('civil,crime')}，可用的列：civil、crime、youth。要在 data 之前載入。 */
(function(){
const ROWS={
 civil:{name:'民法',sub:'行為能力',cut:[7,18],seg:[[0,'無行為能力','n','法定代理人代為處理'],[7,'限制行為能力','m','原則上要法定代理人同意'],[18,'完全行為能力','y','自己做就有效']]},
 crime:{name:'刑法',sub:'責任能力',cut:[14,18,80],seg:[[0,'無責任能力','n','不以刑法處罰'],[14,'限制責任能力','m','得減輕其刑'],[18,'完全責任能力','y','接受刑法制裁'],[80,'限制責任能力','m','得減輕其刑']]},
 youth:{name:'少年事件處理法',sub:'適用對象',cut:[12,14,18],seg:[[0,'不適用','o','還不是「少年」'],[12,'只有保護事件','m','保護處分，沒有刑罰'],[14,'保護或刑事','y','看情節輕重'],[18,'不適用','o','已成年，依一般刑事程序']]}
};
const TICKS=[0,7,12,14,18,80,90];
// 年齡 → 位置（0–100）：小年紀放大，80 歲以後縮在右邊
const pos=a=>a<=20?a*3.6:a<=80?72+(a-20)*.3:90+(a-80);
const segOf=(r,a)=>r.seg.filter(s=>a>=s[0]).pop();
function rowHTML(k,a){const r=ROWS[k], on=segOf(r,a);
 return `<div class="agerow"><div class="agename"><b>${r.name}</b><small>${r.sub}</small></div><div class="agebar">${r.seg.map((s,i)=>{const end=r.seg[i+1]?r.seg[i+1][0]:90;
  return `<span class="ag-${s[2]}${s===on?' on':''}" style="left:${pos(s[0])}%;width:${pos(end)-pos(s[0])}%"></span>`;}).join('')}<i style="left:${pos(a)}%"></i></div><div class="ageres"><b>${on[1]}</b><small>${on[3]}</small></div></div>`;}
const body=(keys,a)=>keys.map(k=>rowHTML(k,a)).join('');
window.AGELINE=(keys,start=13)=>{const ks=keys.split(','); const cuts=TICKS.filter(t=>ks.some(k=>ROWS[k].cut.includes(t)));
 return `<div class="ageline" data-ages="${keys}"><label><span>拖動年齡：<output>${start}</output> 歲</span><input type="range" min="0" max="90" value="${start}" aria-label="年齡"></label><div class="agebtns">${cuts.flatMap(c=>[c-1,c]).map(n=>`<button type="button" class="ghost small" data-age="${n}">${n} 歲</button>`).join('')}</div><div class="agerows">${body(ks,start)}</div><p class="small muted">假設精神健全、沒有受監護宣告。</p></div>`;};
function show(box,a){box.querySelector('output').textContent=a; box.querySelector('input').value=a; box.querySelector('.agerows').innerHTML=body(box.dataset.ages.split(','),a);}
document.addEventListener('input',e=>{const b=e.target.closest&&e.target.closest('.ageline'); if(b) show(b,+e.target.value);});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-age]'); if(t) show(t.closest('.ageline'),+t.dataset.age);});
})();
