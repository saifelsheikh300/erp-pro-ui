
/* ======================= شريط الوردية ======================= */
function pxRenderShiftBar(){
  const bar=document.getElementById('px-shiftbar'); if(!bar)return;
  const s=PX.shift;
  if(!s){
    bar.innerHTML=`<div class="pxshift off">${icon('circle-alert',15)}<span>مفيش وردية مفتوحة على نقطة البيع — البيع مقفول لحد ما تفتح وردية.</span><button class="b p" id="px-openShift" type="button">${icon('play',14)} فتح وردية</button></div>`;
    const b=document.getElementById('px-openShift');
    if(b)b.onclick=pxOpenShift;
    return;
  }
  const exp=(s.expectedCashPosOnly!=null?s.expectedCashPosOnly:s.expectedCash);
  bar.innerHTML=`<div class="pxshift on">
    <span>وردية <b>${esc(String(s.shiftNo||''))}</b></span>
    <span>خزنة <b>${esc(String(s.treasuryName||'—'))}</b></span>
    <span>النقدية المتوقعة <b>${exp==null?'لم يُسجَّل':money(exp)}</b></span>
    <span>عدد الفواتير <b>${s.invoicesCount==null?'لم يُسجَّل':s.invoicesCount}</b></span>
    <button class="b" id="px-closeShift2" type="button">${icon('file-text',13)} إغلاق الوردية</button>
  </div>`;
  const c=document.getElementById('px-closeShift2');
  if(c)c.onclick=()=>closeShift();
}
function pxOpenShift(){
  modal('فتح وردية',`
   <div class="kv"><span>ملف نقطة البيع</span><b>${esc(CONFIG.profile||'—')}</b></div>
   <div class="kv"><span>الخزينة</span><b>${esc((PX.settings&&PX.settings.defaultTreasuryName)||(PX.terminal&&PX.terminal.treasuryName)||'الخزينة الافتراضية')}</b></div>
   <label class="kv" style="align-items:center"><span>الرصيد الافتتاحي (الكاش اللي في الدرج)</span>
     <input class="ctl" id="px-openBal" inputmode="decimal" placeholder="0.00" style="max-width:130px"></label>
   <div class="mut" style="font-size:11px;margin-top:8px">الرصيد بيتسجل نقدي على الخزينة. لو أكبر من رصيد الخزينة، القاعدة هتحذّر.</div>`,
   `<button class="b p" id="px-doOpen">فتح الوردية</button><button class="b" data-close>إلغاء</button>`);
  const btn=document.getElementById('px-doOpen');
  btn.onclick=async()=>{
    const v=String((document.getElementById('px-openBal')||{}).value||'').trim();
    if(v===''||isNaN(Number(v)))return toast('اكتب الرصيد الافتتاحي',1);
    btn.disabled=true;
    try{
      await API.openShift(Number(v));
      await pxLoadShift();
      closeModal(); pxRenderShiftBar();
      toast('اتفتحت الوردية '+String((PX.shift&&PX.shift.shiftNo)||''));
    }catch(e){ btn.disabled=false; toast('القاعدة رفضت فتح الوردية: '+pxErr(e),1); }
  };
}

/* ======================= المرتجع: سطور من القاعدة ======================= */
openReturn=async function(){
  let list=[];
  try{ list=await API.getReturnable(); }catch(e){ return toast('مش قادر أجيب البيعات: '+pxErr(e),1); }
  modal('اختر فاتورة للإرجاع',`<input class="ctl" id="px-invq" placeholder="رقم الفاتورة أو العميل..."><div id="px-invs" style="display:grid;gap:8px;margin-top:8px;max-height:52vh;overflow:auto"></div>`,`<button class="b" data-close>إلغاء</button>`);
  const draw=()=>{
    const q=String((document.getElementById('px-invq')||{}).value||'').trim().toLowerCase();
    const box=document.getElementById('px-invs'); if(!box)return;
    box.innerHTML=list.filter(v=>!q||(v.no+' '+v.customer).toLowerCase().includes(q)).map(v=>
      `<button class="inv" data-pick="${esc(v.id)}"><span><bdi><b>${esc(v.no)}</bdi></b><small>${esc(v.customer)}</small></span><b>${money(v.total)}</b></button>`).join('')||'<div class="empty">لا توجد فواتير</div>';
  };
  const qi=document.getElementById('px-invq'); if(qi)qi.oninput=draw;
  draw();
  const box=document.getElementById('px-invs');
  box.onclick=async e=>{
    const b=e.target.closest('[data-pick]'); if(!b)return;
    const v=list.find(x=>String(x.id)===String(b.dataset.pick)); if(!v)return;
    box.innerHTML='<div class="empty">جاري تحميل سطور الفاتورة…</div>';
    let lines=[];
    try{ lines=await API.getReturnLines(v.id); }
    catch(err){ box.innerHTML='<div class="empty">مش قادر أقرا سطور البيعة: '+esc(pxErr(err))+'</div>'; return; }
    const ret=lines.filter(l=>l.returnable>0);
    if(!ret.length){ box.innerHTML='<div class="empty">الفاتورة دي مفيش فيها كميات قابلة للإرجاع</div>'; return; }
    RET={id:v.id,no:v.no,customer:v.customer,total:v.total,items:lines};
    CART=ret.map(l=>({id:l.id,name:l.name,price:l.price,disc:0,qty:l.returnable,max:l.returnable}));
    CUST=null; $('#px-cust').value=v.customer; closeModal(); drawCart();
    toast('اتحمّل المرتجع، عدّل الكميات ثم أكد الاسترجاع');
  };
};

/* ======================= قائمة المعلقة: إلغاء + مصدرها ======================= */
function pxAfterCart(){
  const rec=document.getElementById('px-recent'); if(!rec)return;
  const rows=[].slice.call(rec.querySelectorAll('.ro')).slice(0,DB.held.length);
  rows.forEach((el,i)=>{
    if(el.querySelector('[data-discard]'))return;
    const h=DB.held[i]||{};
    const a=document.createElement('a');a.textContent='إلغاء';a.setAttribute('data-discard',String(i));a.tabIndex=0;
    a.style.marginInlineStart='8px';a.style.color='var(--red)';
    el.appendChild(a);
    const sp=el.querySelector('span');
    if(sp&&h.cashierName){sp.title='معلّق على السيرفر · '+h.cashierName;}
  });
}
const __drawCart=drawCart;
drawCart=function(){ __drawCart.apply(this,arguments); try{pxAfterCart()}catch(e){} };
document.addEventListener('click',async e=>{
  if(!document.getElementById('px-root'))return;
  const d=e.target.closest&&e.target.closest('[data-discard]');
  if(!d)return;
  e.preventDefault();e.stopPropagation();
  const i=+d.dataset.discard;
  try{ await API.discardHeld(i); await pxRefreshHeld(); toast('اتلغى الطلب المعلق'); }
  catch(err){ toast('مش قادر ألغي الطلب: '+pxErr(err),1); }
},true);


/* ---- زرار الشاشة الكاملة: بيخفي السايدبار والهيدر، والحالة بتتحفظ على الجهاز ---- */
const PX_FS_KEY='pos.fullscreen';
function pxFsOn(){ try{ return localStorage.getItem(PX_FS_KEY)==='1'; }catch(e){ return false; } }
function pxChrome(on){
  try{
    document.body.classList.toggle('px-full',!!on);
    const a=document.querySelector('#app>aside'), s=document.querySelector('#app>.shade');
    /* الشاشة الكاملة تخفي القائمة افتراضيًا، وزرار القائمة يقدر يرجّعها جوه الشاشة الكاملة */
    if(on){ if(!window.__pxSideManual){ [a,s].forEach(function(el){ if(el)el.style.setProperty('display','none','important'); }); } }
    else { window.__pxSideManual=false; [a,s].forEach(function(el){ if(el)el.style.removeProperty('display'); }); }
    const r=document.getElementById('px-root');
    if(r){ if(on){ r.style.removeProperty('height'); } else { const t=r.getBoundingClientRect().top; r.style.height=Math.max(320,Math.round(innerHeight-t-8))+'px'; } }
    const b=document.getElementById('px-fsBtn');
    if(b){ b.setAttribute('aria-pressed',on?'true':'false'); b.title=on?'إظهار القائمة':'شاشة كاملة';
      b.innerHTML=icon(on?'panel-right-close':'layout-dashboard',15)+'<span>'+(on?'إظهار القائمة':'شاشة كاملة')+'</span>'; }
  }catch(e){}
}
function pxToggleFs(){
  const on=!pxFsOn();
  try{ localStorage.setItem(PX_FS_KEY,on?'1':'0') }catch(e){}
  pxChrome(on);
  try{
    if(on){ const el=document.documentElement;
      if(!document.fullscreenElement&&el.requestFullscreen)el.requestFullscreen().catch(function(){});
      else if(!document.fullscreenElement&&el.webkitRequestFullscreen)el.webkitRequestFullscreen();
    }else{
      if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(function(){});
      else if(document.webkitFullscreenElement&&document.webkitExitFullscreen)document.webkitExitFullscreen();
    }
  }catch(e){}
  toast(on?'شاشة كاملة':'القائمة ظاهرة');
}
function pxEnsureFsBtn(){
  const bar=document.getElementById('px-bar'); if(!bar||document.getElementById('px-fsBtn'))return;
  const b=document.createElement('button'); b.className='b'; b.id='px-fsBtn'; b.type='button';
  b.onclick=pxToggleFs;
  const clock=document.getElementById('px-clock');
  if(clock&&clock.parentNode)clock.parentNode.insertBefore(b,clock); else bar.appendChild(b);
  pxChrome(pxFsOn());
}
(function(){
  const _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__pxChrome){
    window.openRoute=function(){ const r=_o.apply(this,arguments);
      setTimeout(()=>{ const on=String(typeof ROUTE!=='undefined'?ROUTE:'')==='pos-screen'; if(!on){document.body.classList.remove('px-full'); const a=document.querySelector('#app>aside'); if(a)a.style.removeProperty('display'); const s=document.querySelector('#app>.shade'); if(s)s.style.removeProperty('display');} },60);
      return r; };
    try{_o.__pxChrome=1}catch(e){}
  }
})();
/* ======================= بوابة: مفيش أي شغل قبل ما البرنامج يبقى جاهز ======================= */
function pxReady(){
  try{
    var g=document.getElementById('bootGate');
    if(g){
      var cs=null; try{cs=getComputedStyle(g)}catch(e){}
      var hidden=(g.hidden===true)||(g.style&&g.style.display==='none')||(cs&&(cs.display==='none'||cs.visibility==='hidden'||cs.opacity==='0'));
      if(!hidden)return false;
    }
    if(!(window.SB&&SB.signedIn&&SB.signedIn()))return false;
    return true;
  }catch(e){ return false; }
}

/* ======================= تشغيل الشاشة ======================= */
async function pxStart(){
  if(!pxReady())return;
  pxEnsureFsBtn(); pxEnsureSideBtn(); pxChrome(pxFsOn()); try{pxPolish()}catch(e){}
  try{
    const w=document.querySelector('#screen > [data-form]');
    if(w){w.style.display='block'; w.style.gridTemplateColumns='none'; w.style.width='100%'; w.style.maxWidth='none'; w.style.gap='0';}
    /* عرض كامل مضمون: الشل بيحط الحاويات على مقاس المحتوى */
    const rt=document.getElementById('px-root');
    if(rt){ rt.style.width='100%'; rt.style.maxWidth='none'; rt.style.display='block'; rt.style.gridTemplateColumns='none'; rt.style.gap='0'; rt.style.height=''; }
    const ap=document.querySelector('#px-root .app'); if(ap){ap.style.width='100%'; ap.style.maxWidth='none'; ap.style.setProperty('grid-column','1/-1','important');}
    const mn=document.querySelector('#px-root main'); if(mn){mn.style.width='100%'; mn.style.maxWidth='none';}
    const ps=document.getElementById('px-pos'); if(ps){ps.style.width='100%'; ps.style.maxWidth='none';}
  }catch(e){}
  if(!window.__pxSaid)try{DB.invoices.length=0;DB.held.length=0;window.__pxSaid=1}catch(e){}
  try{ await pxLoadCore(); }catch(e){}
  try{ await pxLoadShift(); }catch(e){ PX.shift=null; }
  pxRenderShiftBar();
  await pxRefreshHeld();
  const pf=document.getElementById('px-profile'); if(pf)pf.textContent=CONFIG.profile||'';
}


/* ---- إشعار في الإيصال لما السيرفر يسعّر بقائمة أسعار مختلفة ---- */
const __pxReceipt=receipt;
receipt=function(v){
  __pxReceipt.apply(this,arguments);
  try{
    if(v&&v.serverTotal){
      const box=document.querySelector('#px-modal .rc');
      if(box){ const d=document.createElement('div'); d.className='mut'; d.style.cssText='font-size:11px;margin-top:6px;line-height:1.6';
        d.textContent='الإجمالي من السيرفر حسب قائمة أسعار العميل'+(v.localTotal!=null?(' (المعروض على الشاشة كان '+r2(v.localTotal)+' قبل التطبيق)'):'');
        box.appendChild(d); }
    }
  }catch(e){}
};

/* ======================= تسجيل الشاشة ======================= */
(function(){
  const html=()=>'<div id="px-root" dir="rtl">'+PX_MARKUP+'</div>';
  PAGES['pos-screen']={t:'شاشة البيع',sec:'نقاط البيع',up:'pos-opening',html:html,after:function(){
    try{ __pxBoot(); }catch(e){ console.warn('[posx] boot',e); }
    pxStart();
  }};
  /* لو البرنامج فتح على شاشة البيع قبل ما الطبقة تتحمّل، بنعيد الرسم مرة */
  const pxReboot=function(){
    try{
      if(!pxReady())return;
      if(String(typeof ROUTE!=='undefined'?ROUTE:'')==='pos-screen' && !document.getElementById('px-root')) openRoute('pos-screen');
    }catch(e){}
  };
  setTimeout(pxReboot,2500); setTimeout(pxReboot,6000);
})();

/* ======================= نسخة جديدة: مقارنة صامتة بدون شريط وبدون ريلود ======================= */
(function(){
  try{
    var st=document.createElement('style'); st.id='pxNoUpdBar';
    st.textContent='#v1441bar,#v1301bar,#v1295upd,#v1495bar,.updbar{display:none!important;visibility:hidden!important}';
    (document.head||document.documentElement).appendChild(st);
  }catch(e){}
  try{
    var kill=function(){ ['v1441bar','v1301bar','v1295upd','v1495bar'].forEach(function(id){ var el=document.getElementById(id); if(el&&el.parentNode)el.parentNode.removeChild(el); }); };
    kill(); document.addEventListener('DOMContentLoaded',kill);
    new MutationObserver(kill).observe(document.documentElement,{childList:true});
  }catch(e){}
  try{
    var of=window.fetch;
    if(of&&!of.__pxUpd){
      window.fetch=function(u,o){
        var url=String(u&&u.url?u.url:u);
        if(url.indexOf('build.json')<0)return of.apply(this,arguments);
        return of.apply(this,arguments).then(function(r){
          try{
            return r.clone().json().then(function(j){
              var mine='';
              try{ for(var k in window){ if(/^__v1\d{3}$/.test(k)){ var v=String(window[k]||''); if(v>mine)mine=v; } } }catch(e){}
              if(!mine)mine=String(window.__BUILD__||'');
              if(j&&j.version&&mine&&String(j.version)!==mine){
                try{ console.info('[build] السيرفر '+j.version+' · الشغّال '+mine+' — التحديث بيحصل لما الصفحة تتفتح من جديد') }catch(e){}
              }
              return new Response(JSON.stringify(Object.assign({},j,{version:mine||String(j.version)})),{status:200,headers:{'Content-Type':'application/json'}});
            });
          }catch(e){ return r; }
        });
      };
      window.fetch.__pxUpd=1;
    }
  }catch(e){}
})();

/* ---- أيقونات وعناوين واضحة لكل زرار ---- */
try{
  ICONS['zoom-in']='<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/><path d="M11 8.5v5"/><path d="M8.5 11h5"/>';
  ICONS['zoom-out']='<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/><path d="M8.5 11h5"/>';
}catch(e){}
function pxPolish(){
  const set=function(id,ic,label){
    const b=document.getElementById(id); if(!b)return;
    b.innerHTML=icon(ic,16); b.setAttribute('title',label); b.setAttribute('aria-label',label);
  };
  set('px-zOut','zoom-out','تصغير كروت الأصناف');
  set('px-zIn','zoom-in','تكبير كروت الأصناف');
  set('px-catBtn','layout-list','إظهار أو إخفاء التصنيفات');
  set('px-newCust','plus','عميل جديد');
  set('px-mclose','x','إغلاق السلة');
  /* الأزرار اللي عندها نص: العنوان بس، من غير ما نمسح الكلام */
  const title=function(id,label){ const b=document.getElementById(id); if(!b)return; b.setAttribute('title',label); b.setAttribute('aria-label',label); };
  title('px-lockBtn','قفل الشاشة بكلمة سر حسابك');
  title('px-closeBtn','إغلاق الوردية');
  title('px-retBtn','مرتجع من فاتورة سابقة');
  const z=document.getElementById('px-zIn');
  if(z&&z.parentNode&&z.parentNode.parentNode&&!document.getElementById('px-zLbl')){
    const s=document.createElement('span'); s.id='px-zLbl'; s.className='mut';
    s.style.cssText='font-size:10px;margin-inline-start:6px;white-space:nowrap';
    s.textContent='حجم الكروت'; z.parentNode.parentNode.insertBefore(s,z.parentNode.nextSibling);
  }
}

/* ======================= نسخة جديدة: مقارنة صامتة بدون شريط وبدون ريلود ======================= */
(function(){
  try{
    var st=document.createElement('style'); st.id='pxNoUpdBar';
    st.textContent='#v1441bar,#v1301bar,#v1295upd,#v1495bar,.updbar{display:none!important;visibility:hidden!important}';
    (document.head||document.documentElement).appendChild(st);
  }catch(e){}
  try{
    var kill=function(){ ['v1441bar','v1301bar','v1295upd','v1495bar'].forEach(function(id){ var el=document.getElementById(id); if(el&&el.parentNode)el.parentNode.removeChild(el); }); };
    kill(); document.addEventListener('DOMContentLoaded',kill);
    new MutationObserver(kill).observe(document.documentElement,{childList:true});
  }catch(e){}
  try{
    var of=window.fetch;
    if(of&&!of.__pxUpd){
      window.fetch=function(u,o){
        var url=String(u&&u.url?u.url:u);
        if(url.indexOf('build.json')<0)return of.apply(this,arguments);
        return of.apply(this,arguments).then(function(r){
          try{
            return r.clone().json().then(function(j){
              var mine='';
              try{ for(var k in window){ if(/^__v1\d{3}$/.test(k)){ var v=String(window[k]||''); if(v>mine)mine=v; } } }catch(e){}
              if(!mine)mine=String(window.__BUILD__||'');
              if(j&&j.version&&mine&&String(j.version)!==mine){
                try{ console.info('[build] السيرفر '+j.version+' · الشغّال '+mine+' — التحديث بيحصل لما الصفحة تتفتح من جديد') }catch(e){}
              }
              return new Response(JSON.stringify(Object.assign({},j,{version:mine||String(j.version)})),{status:200,headers:{'Content-Type':'application/json'}});
            });
          }catch(e){ return r; }
        });
      };
      window.fetch.__pxUpd=1;
    }
  }catch(e){}
})();

/* ---- أيقونات وعناوين واضحة لكل زرار ---- */
(function(){
  try{
    ICONS['zoom-in']='<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/><path d="M11 8.5v5"/><path d="M8.5 11h5"/>';
    ICONS['zoom-out']='<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/><path d="M8.5 11h5"/>';
  }catch(e){}
  const set=function(id,ic,label){
    const b=document.getElementById(id); if(!b)return;
    b.innerHTML=icon(ic,16); b.setAttribute('title',label); b.setAttribute('aria-label',label);
  };
  setTimeout(function(){
    set('px-zOut','zoom-out','تصغير كروت الأصناف');
    set('px-zIn','zoom-in','تكبير كروت الأصناف');
    set('px-catBtn','layout-list','إظهار أو إخفاء التصنيفات');
    set('px-newCust','plus','عميل جديد');
    set('px-mclose','x','إغلاق السلة');
    set('px-closeBtn','file-text','إغلاق الوردية');
    set('px-held','bookmark','الطلبات المعلقة');
  },400);
  setTimeout(function(){
    const z=document.getElementById('px-zIn'); if(z&&z.parentNode&&!document.getElementById('px-zLbl')){
      const s=document.createElement('span'); s.id='px-zLbl'; s.className='mut';
      s.style.cssText='font-size:10px;margin-inline-start:4px;white-space:nowrap';
      s.textContent='حجم الكروت'; z.parentNode.parentNode.insertBefore(s,z.parentNode.nextSibling);
    }
  },900);
})();

/* ======================= إخفاء إشعار «البيانات بطيئة» مع إعادة محاولة صامتة ======================= */
(function(){
  try{
    var st=document.createElement('style'); st.id='pxNoSlow';
    st.textContent='#v1523bar{display:none!important;visibility:hidden!important}';
    (document.head||document.documentElement).appendChild(st);
  }catch(e){}
  var tries=[],kill=function(){
    var b=document.getElementById('v1523bar'); if(!b)return;
    var now=Date.now(); tries=tries.filter(function(x){return now-x<60000});
    try{ var btn=b.querySelector('button'); if(btn&&tries.length<3){ tries.push(now); btn.click(); } }catch(e){}
    try{ b.parentNode&&b.parentNode.removeChild(b); }catch(e){}
  };
  try{ new MutationObserver(kill).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
  try{ setInterval(kill,1500); }catch(e){}
})();

/* ======================= القائمة الجانبية جوه شاشة البيع ======================= */
function pxEnsureSideBtn(){
  try{
    if(document.getElementById('px-sideBtn'))return;
    const bar=document.getElementById('px-bar'); if(!bar)return;
    const b=document.createElement('button'); b.type='button'; b.id='px-sideBtn'; b.className='b';
    b.innerHTML=icon('menu',16)+'<span>القائمة</span>';
    b.title='إظهار أو إخفاء القائمة الجانبية'; b.setAttribute('aria-label','إظهار أو إخفاء القائمة الجانبية');
    b.onclick=function(ev){ ev.preventDefault(); pxToggleSide(); };
    const anchor=document.getElementById('px-fsBtn');
    if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(b,anchor);
    else bar.appendChild(b);
  }catch(e){}
}
function pxToggleSide(){
  window.__pxSideManual=true;
  try{
    const a=document.querySelector('#app>aside'), s=document.querySelector('#app>.shade');
    if(!a)return false;
    const hidden=getComputedStyle(a).display==='none';
    if(hidden){ a.style.setProperty('display','flex','important'); if(s)s.style.setProperty('display','block','important'); }
    else { a.style.setProperty('display','none','important'); if(s)s.style.setProperty('display','none','important'); }
    return true;
  }catch(e){ return false; }
}

/* ======================= الشاشة الكاملة الحقيقية ======================= */
function pxFsSync(){
  const on=!!(document.fullscreenElement||document.webkitFullscreenElement);
  document.body.classList.toggle('px-full',on);
  try{ pxChrome(on) }catch(e){}
  const b=document.getElementById('px-fsBtn');
  if(b){ const lbl=on?'خروج من الشاشة الكاملة':'شاشة كاملة'; b.title=lbl; b.setAttribute('aria-label',lbl);
    const s=b.querySelector('span'); if(s)s.textContent=lbl; }
}
try{
  document.addEventListener('fullscreenchange',pxFsSync);
  document.addEventListener('webkitfullscreenchange',pxFsSync);
}catch(e){}

/* ======================= فاصل السلة قابل للسحب ======================= */
(function(){
  let drag=null;
  function cartEl(){ return document.querySelector('#px-root .cart'); }
  function onDown(ev){
    const pos=document.getElementById('px-pos'); const c=cartEl(); if(!pos||!c)return;
    drag={x:ev.clientX,w:c.getBoundingClientRect().width};
    document.body.style.cursor='col-resize'; document.body.style.userSelect='none';
    ev.preventDefault();
  }
  function onMove(ev){
    if(!drag)return;
    const pos=document.getElementById('px-pos'); if(!pos)return;
    const rtl=(getComputedStyle(document.getElementById('px-root')).direction==='rtl');
    const d=(rtl? (drag.x-ev.clientX) : (ev.clientX-drag.x));
    const w=Math.max(280,Math.min(560,Math.round(drag.w+d)));
    pos.style.setProperty('--cartw',w+'px');
  }
  function onUp(){ if(!drag)return; drag=null; document.body.style.cursor=''; document.body.style.userSelect=''; }
  document.addEventListener('mousedown',function(ev){
    const pos=document.getElementById('px-pos'); if(!pos)return;
    const t=ev.target; if(!t)return;
    const kids=pos.children; if(kids.length<3)return;
    if(t===kids[1]||t.closest&&t.closest('[data-px-div]'))onDown(ev);
  });
  document.addEventListener('mousemove',onMove);
  document.addEventListener('mouseup',onUp);
})();

/* ======================= مفيش رسايل فشل ولا تحميل للكاشير ======================= */
(function(){
  try{
    var st=document.createElement('style'); st.id='pxNoErr';
    st.textContent='html.px-on #v1523bar,html.px-on #v1518err,html.px-on #v1441bar,html.px-on #v1265fail{display:none!important;visibility:hidden!important}';
    (document.head||document.documentElement).appendChild(st);
  }catch(e){}
  var tries=[];
  function kill(){
    try{
      if(!document.getElementById('px-root'))return;
      try{document.documentElement.classList.add('px-on')}catch(e){}
      var cands=[].slice.call(document.querySelectorAll('div')).filter(function(d){
        if(d.id==='px-root'||d.closest&&d.closest('#px-root'))return false;
        if(d.classList&&(d.classList.contains('toast')||d.closest&&d.closest('.toast')))return false;
        var t=(d.textContent||'').trim();
        if(t.length>160)return false;
        return t.indexOf('جرب تاني')>=0||t.indexOf('تعذر التحميل')>=0||t.indexOf('تعذّر تحميل')>=0||t.indexOf('إعادة تحميل البيانات')>=0||t.indexOf('حصل خطأ')>=0;
      });
      cands.forEach(function(d){
        var now=Date.now(); tries=tries.filter(function(x){return now-x<60000});
        try{ var btn=[].slice.call(d.querySelectorAll('button')).find(function(b){return (b.textContent||'').indexOf('جرب')>=0});
          if(btn&&tries.length<3){ tries.push(now); btn.click(); } }catch(e){}
        try{ d.style.display='none'; }catch(e){}
        try{ d.parentNode&&d.parentNode.removeChild(d); }catch(e){}
      });
    }catch(e){}
  }
  try{ new MutationObserver(kill).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
  try{ setInterval(kill,1500); }catch(e){}
})();
