/* 網站版的 Google 登入與紀錄（只有 tools/build-site.py 產生的網站會載入；claude.ai 版不會用到）
   紀錄存在 Firestore civicsRecords/{uid}，只有本人能讀寫。
   狀態、合併規則與存檔時機都沿用 js/app.js（SYNC、curState、mergeState、applyState、cloudFlush）。
   換帳號時，前一個人的紀錄收在 civics-acct-{uid}，不會混進下一個人的帳號。 */
(function(){
  const V='10.12.2', base=window.FIREBASE_SDK||`https://www.gstatic.com/firebasejs/${V}/`;
  const GO={ready:false,err:null,user:null,signIn:null,signOut:null,busy:false,turn:0};
  const empty=()=>({v:1,updated:1,exams:[],...Object.fromEntries(SAVEKEYS.map(k=>[k,{}]))});
  const forget=k=>{ try{ localStorage.removeItem('civics-'+k); }catch(e){} };

  /* ---------- iPhone、iPad 的登入 ----------
     Firebase 的登入視窗在 iPhone、iPad 會失敗，所以比照歷史、數學學習網：同一頁前往 Google，登入後帶著 id_token 回來。
     ROOT 是網站首頁，要登記在 Google Cloud「OAuth 2.0 用戶端」的「已授權的重新導向 URI」。 */
  const UA=navigator.userAgent, IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1), TRIP='civics-oauth';
  const ROOT=location.origin+location.pathname.replace(/index\.html$/,'');
  function goGoogle(){
    const rnd=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join(''), o={state:rnd(),nonce:rnd(),to:location.href};
    try{ localStorage.setItem(TRIP,JSON.stringify(o)); }catch(e){ render('這個瀏覽器不能存資料，請關掉私密瀏覽再試一次。'); return; }
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:window.FIREBASE_CONFIG.googleClientId,redirect_uri:ROOT,
      response_type:'id_token',scope:'openid email profile',nonce:o.nonce,state:o.state,prompt:'select_account'}));
  }
  // 從 Google 回來：先把 token 從網址拿掉、換回原本的 #頁面，再核對是不是這台裝置剛才送出的登入
  const back=(()=>{
    const q=new URLSearchParams(location.hash.slice(1)); if(!q.has('state')||!(q.has('id_token')||q.has('error'))) return null;
    let o={}, hash=''; try{ o=JSON.parse(localStorage.getItem(TRIP))||{}; localStorage.removeItem(TRIP); hash=new URL(o.to).hash; }catch(e){}
    history.replaceState(null,'',location.pathname+location.search+hash);
    if(!o.state||q.get('state')!==o.state) return {error:'state-mismatch'};
    if(q.has('error')) return {error:q.get('error')};
    try{ const c=JSON.parse(atob(q.get('id_token').split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));
      return c.nonce===o.nonce?{token:q.get('id_token')}:{error:'nonce-mismatch'}; }catch(e){ return {error:'bad-token'}; }
  })();
  let bad=back&&back.error;
  const failText=c=>c==='access_denied'?'還沒有登入，請再按一次。':`登入失敗（${c||'請再試一次'}）。如果是從 LINE 或 FB 開啟，請改用 Safari 或 Chrome。`;

  /* ---------- 畫面 ---------- */
  const gate=document.createElement('section'); gate.className='gate'; gate.id='gate';
  gate.innerHTML=`<div class="gate-card"><p class="gate-k">國中社會．公民</p><h1>公民學習網</h1>
    <p>請先用 Google 帳號登入。登入後，做過的題目、錯題本和模擬段考成績都會存在你的帳號，換手機或電腦也看得到。</p>
    <button type="button" class="gbtn" id="gateSignIn" disabled>用 Google 登入</button>
    <p class="small muted" id="gateStatus" role="status"></p>
    <p class="gate-c">© 本站的課文內容出自翰林出版社國中《社會》課本（115 學年度公民），著作權屬於翰林出版社及原作者。僅供學生個人學習複習使用，請勿轉載、下載散布或作商業用途。</p></div>`;
  document.body.appendChild(gate);
  gate.querySelector('#gateSignIn').onclick=()=>GO.signIn&&GO.signIn();
  function render(msg){
    const locked=!GO.user; gate.hidden=!locked; document.body.classList.toggle('gated',locked);
    gate.querySelector('#gateSignIn').disabled=!GO.ready;
    gate.querySelector('#gateStatus').textContent= msg || (GO.err?`登入服務載入失敗（${GO.err}），請重新整理頁面再試一次。`
      : GO.ready?'只會用到你的名字和大頭貼，紀錄只有你自己看得到。':'正在連線登入服務…');
    renderMap();
  }
  window.googleAcct=()=>{ const u=GO.user; if(!u) return '';
    const pic=/^https:\/\//.test(u.photoURL||'')?`<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`:'';
    return `<div class="acct">${pic}<span>${esc(u.displayName||u.email||'已登入')}</span><button type="button" class="ghost small" data-signout ${GO.busy?'disabled':''}>登出</button></div>`; };
  document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-signout]')) GO.signOut&&GO.signOut(); });
  window.googleLine=(mode,msg)=>({
    cloud:'☁️ 紀錄已存在你的 Google 帳號，換手機或電腦登入同一個帳號也看得到。',
    wait:'⏳ 正在讀取你帳號裡的紀錄…',
    readonly:'🔒 帳號的資料庫還沒開放寫入，紀錄先存在這台裝置。',
    err:'⚠️ 雲端暫時連不上，紀錄先存在這台裝置，連上網路後會自動補存。'+(msg?`（${esc(msg)}）`:''),
    local:'💾 紀錄先存在這台裝置。'}[mode]);

  /* ---------- 存檔 ---------- */
  function openRecord(F,db,uid){
    const ref=F.doc(db,'civicsRecords',uid); let seen=0;
    const read=snap=>{ if(!snap.exists()) return null; try{ const o=JSON.parse(snap.data().data); return isObj(o)?o:null; }catch(e){ return null; } };
    return {
      async load(){ const o=read(await F.getDoc(ref)); seen=o?+o.updated||0:0; return o; },
      // 別台裝置在這段時間存過新紀錄時，先合併再存，不互相蓋掉
      async set(state){
        if(navigator.onLine===false) throw new Error('目前沒有網路');
        let other=null, out, late=false, timer;
        // 網路半斷時交易會一直等；逾時就先報錯並作廢這一次，免得晚到的舊紀錄蓋掉新的
        const limit=new Promise((_,no)=>{ timer=setTimeout(()=>{ late=true; no(new Error('連線逾時')); },12000); });
        try{
          const job=F.runTransaction(db,async tx=>{ const c=read(await tx.get(ref)); other=c&&(+c.updated||0)!==seen?c:null;
            if(late) throw new Error('逾時作廢');
            out=other?mergeState(state,other):state;
            tx.set(ref,{v:1,updated:+out.updated||0,data:JSON.stringify(out),savedAt:F.serverTimestamp()}); });
          job.catch(()=>{}); await Promise.race([job,limit]);
        }catch(e){ if(e&&e.code==='permission-denied') throw Object.assign(new Error('沒有寫入權限'),{code:'invalid_argument'}); throw e; }
        finally{ clearTimeout(timer); }
        if(SYNC.ref!==this) return; // 存檔途中已換帳號
        seen=+out.updated||0;
        if(other){ applyState(mergeState(curState(),other)); renderMap(); }
      }
    };
  }

  /* ---------- 換人 ---------- */
  function stash(){ const o=store.get('owner',null); if(!o) return; store.raw('acct-'+o,curState()); applyState(empty()); forget('owner'); }
  async function enter(F,db,u){
    const turn=++GO.turn; SYNC.ref=null; clearTimeout(SYNC.timer);
    if(store.get('owner',null)!==u.uid) stash();
    const kept=store.get('acct-'+u.uid,null); if(kept){ applyState(mergeState(curState(),kept)); forget('acct-'+u.uid); }
    store.raw('owner',u.uid); GO.user=u; setSync('wait'); render(); rerender();
    await pull(F,db,u,turn);
  }
  async function pull(F,db,u,turn){
    const rec=openRecord(F,db,u.uid); let cloud;
    try{ cloud=await rec.load(); }
    catch(e){ if(turn!==GO.turn) return;
      if(e&&e.code==='permission-denied'){ setSync('readonly','沒有讀寫權限'); return; }
      setSync('err',(e&&e.code)||''); setTimeout(()=>{ if(turn===GO.turn) pull(F,db,u,turn); },8000); return; }
    if(turn!==GO.turn) return;
    const local=curState(), merged=cloud?mergeState(local,cloud):local;
    if(cloud&&!same(merged,local)){ applyState(merged); rerender(); }
    SYNC.ref=rec;
    const has=local.exams.length||SAVEKEYS.some(k=>Object.keys(local[k]||{}).length);
    if(cloud?!same(merged,cloud):has) await cloudFlush(); else setSync('cloud');
  }
  function leave(){ GO.turn++; SYNC.ref=null; clearTimeout(SYNC.timer); stash(); GO.user=null; GO.busy=false; setSync('local'); render(); rerender(); }

  addEventListener('online',()=>{ if(SYNC.ref) cloudFlush(); });

  /* ---------- 啟動 ---------- */
  window.googleInit=async function(){
    render();
    setTimeout(()=>{ if(!GO.ready&&!GO.err){ GO.err='連線逾時'; render(); } },15000);
    try{
      const [{initializeApp},A,F]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(f=>import(base+f)));
      const app=initializeApp(window.FIREBASE_CONFIG), auth=A.getAuth(app), db=F.getFirestore(app);
      GO.signIn=async()=>{ if(IOS) return goGoogle();
        const p=new A.GoogleAuthProvider(); p.setCustomParameters({prompt:'select_account'});
        try{ await A.signInWithPopup(auth,p); }
        catch(e){ const c=(e&&e.code)||'';
          if(c==='auth/popup-closed-by-user'||c==='auth/cancelled-popup-request') return;
          render(c==='auth/popup-blocked'?'登入視窗被瀏覽器擋住了，請允許彈出式視窗再試一次。'
            :c==='auth/unauthorized-domain'?'這個網址還沒加入 Firebase 的授權網域，請通知管理的家長。'
            :failText(c)); } };
      GO.signOut=async()=>{ GO.busy=true; renderMap();
        if(SYNC.ref) await Promise.race([cloudFlush(),new Promise(r=>setTimeout(r,4000))]);
        try{ await A.signOut(auth); }catch(e){ GO.busy=false; renderMap(); } };
      if(back&&back.token) try{ await A.signInWithCredential(auth,A.GoogleAuthProvider.credential(back.token)); }catch(e){ bad=(e&&e.code)||'unknown'; }
      A.onAuthStateChanged(auth,u=>{
        const ok=u&&u.providerData.some(p=>p.providerId==='google.com');
        GO.ready=true; GO.err=null;
        if(ok) enter(F,db,u); else leave();
        if(bad){ if(!ok) render(failText(bad)); bad=null; }
      });
    }catch(e){ console.error(e); GO.err=String((e&&(e.code||e.message))||'unknown').slice(0,80); render(); }
  };
})();
