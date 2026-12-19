/* v1741: بداية عدّاد الإقلاع — من أول لحظة في الصفحة */window.__t0=performance.now();
;

/* v1642: طبقة منع تكرار على مستوى fetch — نفس الطلب المتطابق بيتنفذ مرة واحدة،
   والطلبات اللي بتدخل وهو شغال تستنى على نفس الوعد. وكاش قصير لنداءات الإعدادات والهوية بس.
   أي كتابة ناجحة (غير GET على /rest/v1/) بتفضّي الكاش. */
(function(){
 if(window.__v1642)return; window.__v1642=1;
 if(typeof window.fetch!=='function')return;
 var orig=window.fetch;
 var STAT={calls:0,deduped:0,cached:0,writes:0};
 window.__net1643=STAT;
 window.__net1649clear=function(){ cache=Object.create(null); inflight=Object.create(null) };
 var inflight=Object.create(null), cache=Object.create(null);
 /* النداءات الثابتة اللي ليها كاش — الإعدادات والهوية بس، زي ما اتفق */
 var CACHEABLE=/(rpc_company_get|rpc_pos_settings|rpc_me|rpc_enums|rpc_lookup_values|rpc_currencies_list|rpc_payment_methods_list|rpc_accounts_tree|rpc_warehouses_list|rpc_treasury_accounts_list|rpc_users_list|rpc_roles_list|rpc_settings_get|rpc_company_list)$/i;
 /* v1648: ممنوع كاش لأصناف/عملاء/طلبات معلقة — دي اللي بتتغير ولازم تتقرا كل مرة */
 var NOCACHE=/(rpc_items_list|rpc_pos_products_list|rpc_customers_list|rpc_pos_holds_list|rpc_pos_held_list|rpc_pos_invoices_list|rpc_shift_current|rpc_dashboard[a-z0-9_]*)/i;
 var WRITEISH=/(_save|_create|_add|_update|_delete|_void|_post|_record|_close|_open|_apply|_set|_cancel|_discard|_resume|_hold|_merge|_purge|_reverse|_import|_restore|_login|_logout|_refresh|_assign|_approve|_reject|_send|_print|_revoke|_generate|_reconcile|_receive|_pay|_distribute|_dispose|_settle|_start|_finish|_complete|_submit|_confirm)$/i;
 var TTL=5000;
 function keyOf(url,opt){
  var m=String((opt&&opt.method)||'GET').toUpperCase();
  if(m!=='POST')return null;                 /* القراءات هنا كلها POST على /rest/v1/rpc/ */
  if(!/\/rest\/v1\/rpc\//.test(url))return null;
  return url+'|'+String((opt&&opt.body)||'');
 }
 function nameOf(url){ var m=/\/rest\/v1\/rpc\/([^\/\?]+)/.exec(url); return m?m[1]:'' }
 function isWrite(url,opt){
  var m=String((opt&&opt.method)||'GET').toUpperCase();
  if(m==='GET'||m==='HEAD')return false;
  if(!/\/rest\/v1\//.test(url))return false;
  /* أي نداء كتابة حقيقي بيفضّي الكاش — القراءات المتكررة بتتنده POST على /rpc/ برضه،
     فبنعتمد على اسم الدالة: اللي مش من قايمة القراءات المعروفة بنعتبره كتابة */
  if(/\/rest\/v1\/rpc\//.test(url)){
   var nm=nameOf(url).toLowerCase();
   if(/^(rpc_[a-z0-9_]+_(list|get|search|report|summary|counts|tree|options)|rpc_me|rpc_enums|rpc_lookup_values|rpc_company_get|rpc_pos_settings|rpc_shift_current|rpc_dashboard[a-z0-9_]*|rpc_aging_report|rpc_inventory_valuation|rpc_cash_accounts|rpc_trial_balance|rpc_pos_invoices_list|rpc_pos_holds_list|rpc_pos_held_list|rpc_get_invoice_details|rpc_sale_returnable|rpc_shift_cash_breakdown)$/.test(nm))return false;
   return true;
  }
  return true;
 }
 window.fetch=function(u,opt){
  var url=String((u&&u.url)||u||'');
  try{
   if(isWrite(url,opt)){
    STAT.writes++;
    inflight=Object.create(null);
    cache=Object.create(null);
   }
   var k=keyOf(url,opt);
   if(k){
    var now=Date.now();
    var nm2=nameOf(url);
   var cacheable=(CACHEABLE.test(nm2)&&!WRITEISH.test(nm2)&&!NOCACHE.test(nm2));
   if(cacheable&&cache[k]&&(now-cache[k].t)<TTL){
     STAT.cached++;
     return cache[k].p.then(function(r){ return r&&r.clone?r.clone():r });
    }
    if(inflight[k]){
     STAT.deduped++;
     return inflight[k].then(function(r){ return r&&r.clone?r.clone():r });
    }
   }
   STAT.calls++;
   var p=orig.apply(this,arguments);
   try{
    p.then(function(r){
     try{
      if(r&&r.status===401){ cache=Object.create(null); inflight=Object.create(null) }
      else if(r&&r.ok&&/\/auth\/v1\/token/.test(url)){ cache=Object.create(null); inflight=Object.create(null) }
     }catch(e){}
     return r;
    },function(){});
   }catch(e){}
   if(!k)return p;
   var q=p.then(function(r){ return (r&&r.clone)?r.clone():r }, function(e){ throw e });
   inflight[k]=q;
   var done=function(){ if(inflight[k]===q) delete inflight[k] };
   q.then(done,done);
   if(cacheable){
    try{
     q.then(function(r){
      try{
       r.clone().text().then(function(txt){
        try{
         var j=JSON.parse(txt), empty=false;
         if(j==null) empty=true;
         else if(Array.isArray(j)) empty=(j.length===0);
         else if(typeof j==='object'){
          if(Array.isArray(j.rows)) empty=(j.rows.length===0);
          else if(Object.keys(j).length===0) empty=true;
         }
         if(!empty) cache[k]={p:q,t:Date.now()};
        }catch(e){}
       },function(){});
      }catch(e){}
     },function(){});
    }catch(e){}
   }
   return q.then(function(r){ return r&&r.clone?r.clone():r });
  }catch(e){
   return orig.apply(this,arguments);
  }
 };
 /* تقرير مختصر في الكونسول عشان القياس */
 setTimeout(function(){
  try{ console.info('[v1642] نداءات الشبكة: إجمالي '+STAT.calls+' · اتكرر ومنع '+STAT.deduped+' · من الكاش '+STAT.cached+' · كتابات '+STAT.writes) }catch(e){}

 /* v1644: بعد أي «انتهت الجلسة» → شاشة دخول نظيفة، وبعد الدخول الشاشة اللي كان عليها تكمّل لوحدها */
 (function(){
  if(window.__v1644)return; window.__v1644=1;
  var wasLocked=false;
  function resume(){
   try{
    var r=String(typeof ROUTE!=='undefined'?(ROUTE||''):'');
    if(r&&typeof window.openRoute==='function'){ window.openRoute(r); return }
    if(typeof window.render==='function'){ window.render(); return }
    location.reload();
   }catch(e){ try{ location.reload() }catch(_){} }
  }
  try{
   var mo=new MutationObserver(function(){
    var lg=document.getElementById('lgw');
    if(lg){ wasLocked=true; return }
    if(wasLocked){ wasLocked=false; setTimeout(resume,500) }
   });
   var start=function(){ try{ mo.observe(document.body,{childList:true,subtree:true}) }catch(e){} };
   if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
  }catch(e){}
 })();
 },8000);
})();

;

/* v1645: أي 401 من أي نداء = الجلسة انتهت. بانر أحمر ثابت + شاشة دخول، حتى لو الشاشة اترسمت خلاص،
   وممنوع تفضل أرقام على الشاشة كأنها صح. أي رد ناجح خلال 1.6 ثانية بيلغي التحذير (مسار التجديد الطبيعي). */
(function(){
 if(window.__v1645)return; window.__v1645=1;
 if(typeof window.fetch!=='function')return;
 var orig=window.fetch, timer=null, shown=false, BADTOK=null;
 function tokOf(opt){ try{ var hh=(opt&&opt.headers)||{}; return String(hh.Authorization||hh.authorization||'') }catch(e){ return '' } }
 function banner(on){
  try{
   var b=document.getElementById('v1645bar');
   if(!on){ if(b&&b.parentNode)b.parentNode.removeChild(b); return }
   if(b)return;
   b=document.createElement('div'); b.id='v1645bar'; b.setAttribute('dir','rtl');
   b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99999;background:#7f1d1d;color:#fff;'
    +'padding:9px 14px;font-size:13px;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;'
    +'box-shadow:0 4px 14px rgba(0,0,0,.25)';
   b.textContent='انتهت الجلسة — الأرقام اللي على الشاشة مش موثوقة. سجّل الدخول من جديد.';
   document.body.appendChild(b);
  }catch(e){}
 }
 function homeNote(on){
  try{
   var host=document.getElementById('home'); if(!host)return;
   var old=host.querySelector('[data-dashfail]');
   if(!on){ if(old&&old.__v1645)old.remove(); return }
   if(old&&!old.__v1645)old.remove();
   if(host.querySelector('[data-dashfail]'))return;
   var d=document.createElement('div'); d.setAttribute('data-dashfail','1'); d.__v1645=1;
   d.style.cssText='color:#b91c1c;background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:9px 12px;margin:8px 0;font-size:12.5px;display:flex;gap:10px;align-items:center;flex-wrap:wrap';
   var sp=document.createElement('span'); sp.textContent='انتهت الجلسة — الأرقام المعروضة مش وصلت من القاعدة، مش «مفيش بيانات».';
   var bt=document.createElement('button'); bt.type='button'; bt.className='b p'; bt.textContent='إعادة المحاولة';
   bt.onclick=function(){ try{ if(typeof window.__dashLoad==='function') window.__dashLoad(); else location.reload() }catch(e){ location.reload() } };
   d.appendChild(sp); d.appendChild(bt);
   host.insertBefore(d,host.firstChild);
  }catch(e){}
 }
 function fire(){
  shown=true; window.__sessExpired=true;
  banner(true); homeNote(true);
  var n=0;
  (function tryLogin(){
   try{ if(typeof window.showLogin==='function'){ window.showLogin('انتهت الجلسة — سجّل الدخول من جديد'); return } }catch(e){}
   if(++n<40) setTimeout(tryLogin,250);
  })();
 }
 function schedule(){ if(shown||timer)return; timer=setTimeout(function(){ timer=null; fire() },1600) }
 function cancel(){ if(timer){ clearTimeout(timer); timer=null } }
 window.__v1645recover=function(){ shown=false; window.__sessExpired=false; banner(false); homeNote(false) };
 try{
  var mo=new MutationObserver(function(){ if(shown&&!document.getElementById('lgw')){ /* المستخدم دخل — الشاشة تكمل من v1644 */ } });
  if(document.body) mo.observe(document.body,{childList:true});
 }catch(e){}
 window.fetch=function(u,opt){
  var p, MYOPT=opt;
  try{ p=orig.apply(this,arguments) }catch(e){ throw e }
  try{
   return p.then(function(r){
    try{
     var st=r&&r.status;
     if(st===401){ try{ BADTOK=tokOf(MYOPT) }catch(e){}; schedule() }
     else if(r&&r.ok){ if(!shown||tokOf(MYOPT)===BADTOK) cancel(); }
    }catch(e){}
    return r;
   },function(e){ return Promise.reject(e) });
  }catch(e){ return p }
 };
})();

;

/* v1482: أسماء بتتنادى من بلوكات مالهاش تعريف محلى — بنعرّفها عالمى مرة واحدة.
   esc بقى موجود عالمى (42 نداء فى 15 بلوك كانوا بيرموا ReferenceError)، ومعاه بقية الأسماء اللى
   التحليل الساكن طلّعها. أى بلوك بيعرّف نسخته المحلية بيفضل يستخدمها (shadowing). */
(function(){
 var w=window;
 w.escA=w.escA||function(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
 w.esc=w.esc||w.escA;
 w.say=w.say||function(m){try{ if(typeof w.toast==='function')w.toast(String(m)) }catch(e){}};
 w.say2=w.say2||w.say;
 w.banner=w.banner||function(m){ try{ if(w.__errShow)w.__errShow(String(m)) }catch(e){} };
 w.humanErr=w.humanErr||function(m,rpc){ try{ return w.__humanErr?w.__humanErr(m,rpc,null):String(m) }catch(e){ return String(m) } };
 w.route=w.route||function(){ try{ return String(typeof ROUTE!=='undefined'?(ROUTE||''):'') }catch(e){ return '' } };
 w.refreshPosShiftBar=w.refreshPosShiftBar||function(){ try{ if(typeof w.refreshShiftBar==='function')return w.refreshShiftBar() }catch(e){} };
 try{ console.log('[v1482] globals-ready',JSON.stringify({esc:typeof w.esc,say:typeof w.say,banner:typeof w.banner})) }catch(e){}
})();

;
/* v1714 (D1): كان بيضيف v1386skip بعد أول تحميل فيخفي شاشة «جاري تحميل بيانات الشركة»
   في كل تحميل بعده. اتشال — الشاشة بتظهر كل مرة وبتختفي لما البيانات تجهز. */
;

/* v1331 — الجلسة كانت فى sessionStorage بس، فقفل التاب = خروج كل مرة.
   1) استرجاع فورى من localStorage قبل أى حارس جلسة (من غير لمعة شاشة دخول).
   2) أى كتابة/مسح للجلسة فى sessionStorage بتتمرّا لـlocalStorage (إلا لو «خلينى مسجل» متشال).
   3) تجديد صامت لو التوكن منتهى — والشبكة الواقعة مش بتطلّعه بره.
   4) checkbox «خلينى مسجل دخول» على شاشة الدخول، مفعّل افتراضيًا. */
(function(){
 if(window.__v1331)return; window.__v1331='1331';
 var K='erp_sess_v1', RK='erp_remember';
 function remember(){ try{ var v=localStorage.getItem(RK); return v===null?true:v==='1'; }catch(e){ return true } }
 window.__v1331remember=remember;
 /* 1) استرجاع قبل أول حارس */
 try{
  var ss=sessionStorage.getItem(K), ls=localStorage.getItem(K);
  if((!ss||ss.length<20)&&ls&&ls.length>20){ sessionStorage.setItem(K,ls); window.__v1331restored=1; }
 }catch(e){}
 /* 2) مرايا على مستوى الـStorage — بتغطى الدخول والتجديد والخروج */
 try{
  var P=Storage.prototype, _si=P.setItem, _ri=P.removeItem;
  P.setItem=function(k,v){
   var r=_si.apply(this,arguments);
   try{ if(this===sessionStorage&&k===K){ if(remember()) localStorage.setItem(K,v); else localStorage.removeItem(K); } }catch(e){}
   return r;
  };
  P.removeItem=function(k){
   var r=_ri.apply(this,arguments);
   try{ if(this===sessionStorage&&k===K) localStorage.removeItem(K); }catch(e){}
   return r;
  };
 }catch(e){}
 /* 3) تجديد صامت لو التوكن منتهى — من غير ما يطلّعه بره */
 function netErr(e){ var m=String((e&&e.message)||e||''); return !!(e&&e.__net)||/Failed to fetch|NetworkError|Load failed|network|offline|timeout|ERR_/i.test(m) }
 function refreshIfStale(){
  try{
   var raw=sessionStorage.getItem(K); if(!raw) return;
   var s=JSON.parse(raw); if(!s||!s.access_token) return;
   var exp=Number(s.expires_at||0); if(!exp||exp>Date.now()+60000) return;
   try{ if(navigator&&navigator.onLine===false) return }catch(e){}
   if(!window.SB||typeof SB.refresh!=='function') return;
   SB.refresh().then(function(){}).catch(function(e){
    if(netErr(e)) return;
    try{ if(window.SB&&SB.logout) SB.logout(); }catch(_){}
   });
  }catch(e){}
 }
 var tries=0;
 var iv=setInterval(function(){
  tries++;
  if(window.SB&&typeof SB.session==='function'){ clearInterval(iv); refreshIfStale(); }
  if(tries>150) clearInterval(iv);
 },200);
 /* 4) checkbox على شاشة الدخول */
 function addCb(){
  try{
   var w=document.getElementById('lgw'); if(!w) return;
   if(document.getElementById('lg-remember')) return;
   var btn=document.getElementById('lg-go'); if(!btn) return;
   var lab=document.createElement('label');
   lab.id='lg-remember-wrap';
   lab.style.cssText='display:flex;align-items:center;gap:8px;font-size:12px;color:var(--mut,#6b7280);margin:0 0 10px;cursor:pointer';
   lab.innerHTML='<input type="checkbox" id="lg-remember" style="width:16px;height:16px;margin:0;accent-color:var(--pri,#2563eb)"><span>خلينى مسجل دخول على الجهاز ده</span>';
   btn.parentNode.insertBefore(lab,btn);
   var cb=document.getElementById('lg-remember');
   cb.checked=remember();
   cb.addEventListener('change',function(){ try{ localStorage.setItem(RK, cb.checked?'1':'0'); }catch(e){} });
  }catch(e){}
 }
 function watch(){ try{ new MutationObserver(addCb).observe(document.body,{childList:true}); }catch(e){} addCb(); }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',watch); else watch();
})();

;

/* v1332 — شاشة الدخول كانت بتطلع وعليها شريط أحمر «تعذّر تحميل الشاشة».
   السبب: معالج أخطاء v1301 بيرسم الشريط لأى خطأ/رفض promise، وأول ما البرنامج يفتح
   من غير جلسة بتحصل محاولات تحميل بتفشل — فالمستخدم أول حاجة يشوفها إن البرنامج باظ.
   الحل: وهو مفيش جلسة، مفيش شريط أخطاء خالص (وبنشيل أى واحد ظهر). بعد الدخول زى ما هو. */
(function(){
 if(window.__v1332)return; window.__v1332='1332';
 function hasSess(){
  try{
   if(typeof window.__v1259hasSess==='function') return !!window.__v1259hasSess();
   var raw=sessionStorage.getItem('erp_sess_v1'); if(!raw) return false;
   var s=JSON.parse(raw); return !!(s&&s.access_token);
  }catch(e){ return false }
 }
 function sweep(){
  try{
   if(hasSess()) return;
   var b=document.getElementById('v1301bar'); if(b&&b.parentNode) b.parentNode.removeChild(b);
   var lg=document.getElementById('lgw');
   if(lg){ var tb=lg.querySelector('#v1301bar'); if(tb&&tb.parentNode) tb.parentNode.removeChild(tb); }
  }catch(e){}
 }
 try{
  var cur=window.__v1301err;
  Object.defineProperty(window,'__v1301err',{configurable:true,enumerable:true,
   get:function(){ return cur },
   set:function(fn){
    if(typeof fn!=='function'){ cur=fn; return }
    if(fn.__v1332w){ cur=fn; return }
    var w=function(){ try{ if(!hasSess()) return }catch(e){} return fn.apply(this,arguments) };
    try{ w.__v1332w=1 }catch(e){}
    cur=w;
   }});
  if(typeof cur==='function') window.__v1301err=cur;
 }catch(e){}
 /* لو النت واقع فعلاً: نشيل شاشة التحميل بدل ما تفضل 30 ثانية — البرنامج يفضل مفتوح على آخر شاشة */
 function dropLoader(){ try{ var d=document.getElementById('v1295loader'); if(d&&d.parentNode) d.parentNode.removeChild(d); }catch(e){} }
 try{ window.addEventListener('offline',dropLoader); }catch(e){}
 try{ if(navigator&&navigator.onLine===false) setTimeout(dropLoader,1200); }catch(e){}
 try{ new MutationObserver(sweep).observe(document.body,{childList:true,subtree:true}); }catch(e){}
 try{ setInterval(sweep,300); }catch(e){}
 sweep();
})();

;

/* v1333 — تشغيل نفس الملف على أى قاعدة (بيئة اختبار) من غير إعادة بناء.
   المصدر 1: window.__ERP_CFG = {url,key} تُحقن قبل الملف (الأوضح والأكثر أمانًا).
   المصدر 2: ?sb=<url>&key=<anon> — بيسأل تأكيد مرة واحدة فى التاب قبل ما يستخدمها.
   أى قاعدة غير الإنتاج بتظهر عليها لافتة حمراء ثابتة + زرار «رجوع للإنتاج».
   من غير override: البرنامج على قاعدة الإنتاج بالحرف. */
(function(){
 if(window.__v1333)return; window.__v1333='1333';
 var PROD='tmeeujfsjslcbddbhgsd.supabase.co';
 function hostOf(u){ try{ return new URL(u).host }catch(e){ return String(u||'') } }
 var q=null; try{ q=new URLSearchParams(location.search||'') }catch(e){}
 var u=q?(q.get('sb')||q.get('supabase_url')||''):'';
 var k=q?(q.get('key')||q.get('anon')||''):'';
 var confirmed=false; try{ confirmed=sessionStorage.getItem('erp_cfg_ok')==='1' }catch(e){}
 if(u&&k){
  if(confirmed){ window.__ERP_CFG={url:u,key:k}; }
  else{ window.__erpCfgPending={url:u,key:k,host:hostOf(u)}; }
 }
 function isTest(){ try{ return !!(window.__ERP_CFG&&window.__ERP_CFG.url&&hostOf(window.__ERP_CFG.url)!==PROD) }catch(e){ return false } }
 window.__erpIsTestEnv=isTest;
 function backToProd(){
  try{ sessionStorage.removeItem('erp_cfg_ok') }catch(e){}
  try{ location.replace(location.href.split('?')[0]) }catch(e){ try{location.reload()}catch(_){} }
 }
 function ui(){
  try{
   if(window.__erpCfgPending && !document.getElementById('v1333gate')){
    var g=document.createElement('div'); g.id='v1333gate'; g.setAttribute('dir','rtl');
    g.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#0b1220e6;display:flex;align-items:center;justify-content:center;padding:18px';
    g.innerHTML='<div style="background:#fff;border-radius:14px;padding:18px;max-width:420px;width:100%;font:14px system-ui">'+
      '<b style="display:block;margin-bottom:8px">تشغيل على قاعدة بيانات تانية</b>'+
      '<div style="color:#475569;font-size:12.5px;line-height:1.7;margin-bottom:10px">اللينك ده بيوجّه البرنامج على قاعدة: <b dir="ltr" style="display:inline-block">'+window.__erpCfgPending.host+'</b><br>مش قاعدة الإنتاج. متأكد؟</div>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
      '<button id="v1333ok" style="flex:1;height:38px;border:0;border-radius:10px;background:#2563eb;color:#fff;font:600 13px system-ui;cursor:pointer">تشغيل على القاعدة دى</button>'+
      '<button id="v1333no" style="flex:1;height:38px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#0f172a;font:600 13px system-ui;cursor:pointer">رجوع للإنتاج</button>'+
      '</div></div>';
    document.body.appendChild(g);
    document.getElementById('v1333ok').onclick=function(){ try{ sessionStorage.setItem('erp_cfg_ok','1') }catch(e){}; location.reload() };
    document.getElementById('v1333no').onclick=backToProd;
   }
   if(isTest() && !document.getElementById('v1333bar')){
    var b=document.createElement('div'); b.id='v1333bar'; b.setAttribute('dir','rtl');
    b.style.cssText='position:fixed;top:0;right:0;left:0;z-index:2147482000;background:#b91c1c;color:#fff;font:600 11.5px system-ui;padding:5px 8px;display:flex;gap:8px;align-items:center;justify-content:center';
    b.innerHTML='<span>بيئة اختبار — قاعدة: <span dir="ltr">'+hostOf(window.__ERP_CFG.url)+'</span></span><button id="v1333back" style="border:0;border-radius:6px;background:#ffffff26;color:#fff;font:600 11px system-ui;padding:3px 8px;cursor:pointer">رجوع للإنتاج</button>';
    document.body.appendChild(b);
    var bk=document.getElementById('v1333back'); if(bk) bk.onclick=backToProd;
   }
  }catch(e){}
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ui); else ui();
})();

;

/* v1334 — تقوية بوابة البيئة:
   1) اللافتة بتعرض الـURL الكامل بالحرف + الـhost.
   2) البوابة بتركب فورًا (قبل أى رسم وقبل أى تفاعل) — مش مستنية DOMContentLoaded،
      ومفيش زرار مفعّل افتراضيًا ولا focus تلقائى.
   3) مفيش أى بيانات دخول بتتبعت قبل الموافقة: البوابة بتمنع الوصول للشاشة،
      ونداءات الدخول نفسها بتتحسب وتتبلوك قبل الموافقة. */
(function(){
 if(window.__v1334)return; window.__v1334='1334';
 var P=window.__erpCfgPending;
 if(!P) return;
 window.__v1334blocked=1;
 var authTries=0;
 try{
  var _f=window.fetch;
  window.fetch=function(u,o){
   var url=String(u&&u.url?u.url:u);
   if(url.indexOf('/auth/v1/')>=0){
    authTries++; window.__v1334authTries=authTries;
    return Promise.reject(new Error('محجوب: لازم توافق على قاعدة البيانات الأول'));
   }
   return _f.apply(this,arguments);
  };
 }catch(e){}
 function full(u){ try{ return new URL(u).href }catch(e){ return String(u||'') } }
 function host(u){ try{ return new URL(u).host }catch(e){ return String(u||'') } }
 function build(){
  try{
   if(document.getElementById('v1334gate')) return;
   var g=document.createElement('div'); g.id='v1334gate'; g.setAttribute('dir','rtl');
   g.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#0b1220f2;display:flex;align-items:center;justify-content:center;padding:16px;pointer-events:auto';
   var urlTxt=full(P.url), hostTxt=host(P.url);
   g.innerHTML='<div style="background:#fff;border-radius:14px;padding:18px;max-width:460px;width:100%;font:14px system-ui;direction:rtl">'+
     '<b style="display:block;margin-bottom:8px;font-size:15px">تشغيل على قاعدة بيانات تانية</b>'+
     '<div style="color:#334155;font-size:12.5px;line-height:1.8;margin-bottom:8px">اللينك ده بيوجّه البرنامج على قاعدة <b>مش قاعدة الإنتاج</b>. راجع العنوان بالحرف قبل أى موافقة:</div>'+
     '<div style="background:#f1f5f9;border:1px solid #e2e8f0;border-radius:10px;padding:8px;margin-bottom:10px;direction:ltr;text-align:left;font:600 12px ui-monospace,monospace;word-break:break-all">'+urlTxt+'</div>'+
     '<div style="color:#334155;font-size:12.5px;margin-bottom:12px">القاعدة: <b dir="ltr" style="display:inline-block;direction:ltr;unicode-bidi:isolate">'+hostTxt+'</b></div>'+
     '<div style="display:flex;flex-direction:column;gap:8px">'+
     '<button type="button" id="v1334ok" style="width:100%;min-height:44px;padding:0 14px;border:0;border-radius:10px;background:#2563eb;color:#fff;font:600 14px system-ui;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">موافق</button>'+
     '<button type="button" id="v1334no" style="width:100%;min-height:44px;padding:0 14px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#0f172a;font:600 14px system-ui;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">إلغاء — رجوع للإنتاج</button>'+
     '</div>'+
     '<div style="color:#94a3b8;font-size:11px;margin-top:10px">مفيش أى بيانات دخول بتتبعت قبل ما توافق.</div>'+
     '</div>';
   (document.body||document.documentElement).appendChild(g);
   var ok=document.getElementById('v1334ok'), no=document.getElementById('v1334no');
   if(ok) ok.onclick=function(){ try{ sessionStorage.setItem('erp_cfg_ok','1') }catch(e){}; try{ location.reload() }catch(e){} };
   if(no) no.onclick=function(){ try{ sessionStorage.removeItem('erp_cfg_ok') }catch(e){}; try{ location.replace(location.href.split('?')[0]) }catch(e){ location.reload() } };
  }catch(e){}
 }
 if(document.body) build(); else document.addEventListener('DOMContentLoaded',build);
 if(!document.body){ var iv=setInterval(function(){ if(document.body){ clearInterval(iv); build(); } },20); }
})();

;

/* v1299: شاشة التحميل بترسم قبل أول رسم (جوه الـhead) — نفس تصميم سيف بالحرف */
window.__v1299=1;
/* v1299: الشاشة تظهر قبل أول رسم + علامة الريفريش + استرجاع آخر صفحة */
(function(){
try{ window.__erpIsRefresh=!!sessionStorage.getItem('erp_seen'); sessionStorage.setItem('erp_seen','1'); }catch(e){}
try{ var _s=localStorage.getItem('erp.lastRoute'); if(_s&&String(_s).length&&String(_s)!=='login') window.__lastRoute=String(_s); }catch(e){}
/* v1491: الـhash بيغلب آخر مسار محفوظ — عشان الريفريش يفتح نفس الشاشة */
try{ var _hh=String(location.hash||'').replace(/^#\/?/,''); if(_hh&&_hh!=='login'&&_hh.indexOf('/reset-password')<0) window.__lastRoute=_hh; }catch(e){}
try{
 var _hs=false;
 try{ var _r=sessionStorage.getItem('erp_sess_v1'); _hs=!!(_r&&_r.length>20); }catch(e){}
 if(!_hs){ try{ var _r2=localStorage.getItem('erp_sess_v1'); _hs=!!(_r2&&_r2.length>20); }catch(e){} }
 if(_hs&&!document.getElementById('v1295loader')){
  var st=document.createElement('style'); st.id='v1299css';
  st.textContent='#v1295loader{position:fixed;inset:0;z-index:99999;background:var(--card,#fff);color:var(--ink,#18202f);'
   +'font-family:"IBM Plex Sans Arabic","Segoe UI",Tahoma,system-ui,sans-serif;display:flex;align-items:center;justify-content:center;'
   +'padding:env(safe-area-inset-top) 16px env(safe-area-inset-bottom);-webkit-font-smoothing:antialiased;direction:rtl}'
   +'#v1295loader .loader{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}'
   +'#v1295loader .label{font-size:16px;font-weight:400;letter-spacing:0}'
   +'#v1295loader .bar{position:relative;width:140px;height:4px;border-radius:999px;background:var(--line,#e9edf3);overflow:hidden;direction:ltr}'
   +'#v1295loader .bar::before{content:"";position:absolute;top:0;bottom:0;left:0;width:60%;border-radius:999px;'
   +'background:var(--pri,#2f7bf0);animation:v1295slide .7s cubic-bezier(.45,.05,.55,.95) infinite alternate}'
   +'@keyframes v1295slide{from{transform:translateX(0)}to{transform:translateX(66.7%)}}'
   +'@media (prefers-reduced-motion:reduce){#v1295loader .bar::before{animation-duration:3s}}'
   +'html.dark #v1295loader{background:var(--card,#141c27);color:var(--ink,#e7edf7)}'
   +'html.dark #v1295loader .bar{background:var(--line,#28323f)}';
  (document.head||document.documentElement).appendChild(st);
  var d=document.createElement('div'); d.id='v1295loader';
  d.innerHTML='<div class="loader" role="status" aria-live="polite"><div class="label">جاري تحميل بيانات الشركة</div><div class="bar" aria-hidden="true"></div></div>';
  (document.body||document.documentElement).appendChild(d);
  window.__loaderShownAt=Date.now();
  setTimeout(function(){ try{ var x=document.getElementById('v1295loader'); if(x&&x.parentNode)x.parentNode.removeChild(x) }catch(e){} },30000);
 }
}catch(e){}
})();
;

/* v1280: دالة escaping واحدة متاحة لكل السكربتات — بتعالج & < > " ' */
window.__esc=window.__esc||function(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

;

/* v1274: مراقبة من أول لحظة تحميل — بتسجّل أى نداء /rest/v1 فشل (كود + آخر 80 حرف من المسار + الوقت).
   تشخيص بس، مابتغيّرش أى سلوك. __bootFails بتتشال مع الصفحة. */
(function(){
  if(window.__v1274net)return; window.__v1274net=1;
  window.__bootFails=[];
  var OF=window.fetch; if(typeof OF!=='function')return;
  window.fetch=function(u,o){
    var url=String(u&&u.url?u.url:u);
    if(url.indexOf('/rest/v1/')<0) return OF.apply(this,arguments);
    return OF.apply(this,arguments).then(function(r){
      if(!r.ok){ try{ window.__bootFails.push({u:url.split('/rest/v1/')[1].slice(0,90), s:r.status, at:Date.now()}) }catch(e){} }
      return r;
    },function(e){
      try{ window.__bootFails.push({u:url.split('/rest/v1/')[1].slice(0,90), s:'NETERR', m:String((e&&e.message)||e).slice(0,60), at:Date.now()}) }catch(_){}
      throw e;
    });
  };
})();

;

/* v1259: على شاشة الدخول مفيش جلسة، فنداءات «محتاج تسجيل دخول» مش أخطاء حقيقية.
   بنلفّ toast/say من أول لحظة (accessor) قبل أى سكربت تانى، ونسكت الرسايل دى بس وهى من غير جلسة. */
(function(){
  if(window.__v1259early)return; window.__v1259early=1;
  function sess(){
    try{
      var raw=sessionStorage.getItem('erp_sess_v1');
      if(!raw)return false;
      var s=JSON.parse(raw);
      if(!s||!s.access_token)return false;
      if(s.expires_at&&Number(s.expires_at)<=Date.now())return false;
      return true;
    }catch(e){ return false }
  }
  window.__v1259hasSess=sess;
  function quiet(m){ return !sess() && /محتاج تسجيل دخول|Invalid JWT|JWT expired|\b401\b/.test(String(m==null?'':m)) }
  function sweep(){
    try{
      if(sess())return;
      var els=document.querySelectorAll('[class*="toast"],#toast,.toastbox,.snack');
      for(var i=0;i<els.length;i++){
        var el=els[i];
        if(quiet(String(el.textContent||''))){ try{el.remove()}catch(e){} }
      }
    }catch(e){}
  }
  try{
    new MutationObserver(sweep).observe(document.documentElement,{childList:true,subtree:true});
    setInterval(sweep,400);
  }catch(e){}
  ['toast','say'].forEach(function(name){
    try{
      var cur=window[name];
      Object.defineProperty(window,name,{configurable:true,enumerable:true,
        get:function(){ return cur },
        set:function(fn){
          if(typeof fn!=='function'){ cur=fn; return }
          if(fn.__v1259w){ cur=fn; return }
          var w=function(m){ try{ if(quiet(m))return }catch(e){} return fn.apply(this,arguments) };
          try{w.__v1259w=1}catch(e){}
          cur=w;
        }});
      if(typeof cur==='function'){ window[name]=cur }
    }catch(e){}
  });
})();

;
/* v1053: عدّاد نداءات حقيقى للحارس */
(function(){
 if(window.__rpcCount1053)return; window.__rpcCount1053=1;
 window.__rpcStarted=0; window.__rpcDone=0;
 var f=window.fetch;
 if(typeof f!=='function'||f.__c1053)return;
 var w=function(u){
  var str=String((u&&u.url)||u||'');
  var isRpc=/\/rest\/v1\/|\/rpc\//.test(str);
  if(isRpc)window.__rpcStarted++;
  var pr;
  try{ pr=f.apply(this,arguments) }catch(e){ if(isRpc)window.__rpcDone++; throw e }
  if(isRpc&&pr&&typeof pr.then==='function'){ pr.then(function(){window.__rpcDone++},function(){window.__rpcDone++}) }
  return pr;
 };
 w.__c1053=1; window.fetch=w;
})();

;
/* v1026: ممنوع أى مؤقّت يعيد رسم شاشة والمستخدم بيكتب جواها. الحارس على setInterval نفسه. */
(function(){
 if(window.__typeGuard1027)return; window.__typeGuard1027=1;
 var __lastType=0, __typedIn=null;
 function __mark(ev){
  try{
   var t=ev&&ev.target;
   if(!t||!/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName||''))return;
   var sc=document.getElementById('screen');
   if(sc&&!sc.contains(t))return;
   __lastType=Date.now(); __typedIn=t;
  }catch(e){}
 }
 ['keydown','input','focusin','change'].forEach(function(k){document.addEventListener(k,__mark,true)});
 window.__isTyping=function(){
  try{
   var a=document.activeElement;
   if(a&&a!==document.body&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)){var sc=document.getElementById('screen');if(!sc||sc.contains(a))return true}
   if(__lastType && (Date.now()-__lastType)<5000 && __typedIn && document.contains(__typedIn))return true;
  }catch(e){}
  return false;
 };

 var _si=window.setInterval;
 window.setInterval=function(fn,ms){
  if(typeof fn!=='function') return _si.apply(window,arguments);
  var wrapped=function(){
   try{
    if(window.__isTyping&&window.__isTyping()) return;
   }catch(e){}
   try{ return fn.apply(this,arguments) }catch(e){ try{window.__swallow&&window.__swallow('L1026',e)}catch(_){} }
  };
  return _si.call(window,wrapped,ms);
 };
})();

;
/* v1204: أى فشل من السيرفر يوصل للمستخدم جملة عربية يعرف يعمل بيها.
   النص الخام (إنجليزى/تقنى/غامض) بيتشال من وش المستخدم ويفضل فى الكونسول وe.raw.
   الرفض العربى الجاهز من القاعدة (زى «الكمية أكبر من المتبقى») بيفضل زى ما هو. */
(function(){
 if(window.__v1204)return; window.__v1204=1;
 /* v1208: أى معرّف بيتبعت لدالة بتاخده uuid لازم يكون uuid فعلاً، وإلا Postgres يرمى
    «فيه قيمة اتبعتت للسيرفر مش بالشكل المطلوب» والمستخدم يشوف رسالة ملهاش معنى.
    اللى مش uuid بيتبعت null — والدالة بتتعامل مع null. */
 /* v1209: قراءة إعداد بـkey لازم تفلتر بالـkey فى الـJS كمان. فلتر الـREST رجّع
    صف مختلف (easyOrdersStockSource = "variant") فالمستودع بقى "variant" ووقعت الأصناف. */
 window.__settingValue=window.__settingValue||function(key,fb){
  try{
   return SB.table('settings','select=key,value&key=eq.'+encodeURIComponent(key)+'&limit=5').then(function(rows){
    var arr=Array.isArray(rows)?rows:((rows&&(rows.rows||rows.data))||[]);
    for(var i=0;i<arr.length;i++){ if(arr[i]&&String(arr[i].key)===String(key)) return arr[i].value }
    return (fb===undefined?null:fb);
   }).catch(function(){ return (fb===undefined?null:fb) });
  }catch(e){ return Promise.resolve(fb===undefined?null:fb) }
 };
 /* v1210: طبقات الشاشات (نوافذ وفورمات متثبتة على body) كانت بتفضل معلّقة لما تسيب الشاشة،
    فكان ممكن يظهر فورم فاتورة بيع تحت زرار شاشة تانية. لما تسيب شاشة، طبقاتها بتتشال. */
 window.__clearScreenLayers=window.__clearScreenLayers||function(leftRoute){
  try{
   var lr=String(leftRoute||'');
   [].slice.call(document.body.children).forEach(function(el){
    var own=el.getAttribute&&el.getAttribute('data-layer-owner');
    if(own&&(!lr||own===lr)){ try{ el.remove() }catch(e){} }
   });
  }catch(e){}
 };
 (function(){
  var last=''; try{ last=String(ROUTE||'') }catch(e){}
  setInterval(function(){
   var cur=''; try{ cur=String(ROUTE||'') }catch(e){ return }
   if(cur!==last){ var left=last; last=cur; if(left){ try{ window.__clearScreenLayers(left) }catch(e){} } }
  },300);
 })();
 /* v1213: إعادة الدخول لنفس الشاشة بتعيد رسم القالب وتمسح «الخزنة» وطرق الدفع،
    والـtick بتاع v632 بيشتغل بس لما المسار يتغيّر. المراقب بيعيد الحقن على طول. */
 (function(){
  /* v1215: تفويض على مستوى الصفحة — صندوق الطرف بيتعاد بناؤه عند تغيير «نوع الطرف»،
     فأى مستمع مربوط بالعنصر القديم بيروح ومستمع الفواتير معاه. */
  document.addEventListener('change',function(e){
   try{
    if(typeof ROUTE==='undefined'||String(ROUTE)!=='payment-new')return;
    var t=e.target; if(!t||!t.closest)return;
    if(!t.closest('#screen'))return;
    var f=t.closest('.field2'); var l=f?f.querySelector('label'):null;
    var lab=l?String(l.textContent||'').replace(/[*]/g,'').trim():'';
    if(lab==='العميل'||lab==='المورد'||lab==='الفاتورة (اختياري)'){ setTimeout(function(){ try{ window.__v632invOnly&&window.__v632invOnly() }catch(e){} },60) }
   }catch(e){}
  },true);
  setInterval(function(){
   try{
    if(typeof ROUTE==='undefined'||String(ROUTE)!=='payment-new')return;
    if(typeof window.__v632tick!=='function')return;
    if(document.getElementById('v632tre')){ try{ window.__v632invOnly&&window.__v632invOnly() }catch(e){} return }
    window.__v632tick();
   }catch(e){}
  },400);
 })();
 window.__uuidOrNull=window.__uuidOrNull||function(v){
  var t=String(v==null?'':v).trim();
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t)?t:null;
 };
 var FALLBACK='مقدرناش نكمّل العملية دلوقتي، جرّب تاني، ولو اتكرر قول لي';
 var TECH=/could not choose|is not unique|ambiguous|violates|duplicate key|null value in column|invalid input syntax|permission denied|JWT|PGRST|does not exist|schema cache|syntax error|constraint|operator does not exist|function .* does not exist|invalid regular expression|malformed/i;
 function norm(e){
  try{
   var raw='';
   if(e&&typeof e==='object'){ raw=String(e.message||e.details||e.hint||'') }
   else if(e!=null){ raw=String(e) }
   var ar=/[\u0600-\u06FF]/.test(raw);
   var ok=raw && ar && !TECH.test(raw);
   if(ok) return e;
   try{ console.error('[rpc-raw]',raw||'(empty)',e) }catch(_){}
   if(e&&typeof e==='object'){
    if(!e.raw) e.raw=raw;
    try{ e.message=FALLBACK }catch(_){}
    try{ if(e.details)e.details='' }catch(_){}
    try{ if(e.hint)e.hint='' }catch(_){}
    return e;
   }
   var n=new Error(FALLBACK); n.raw=raw; return n;
  }catch(_){ return e }
 }
 function wrap(orig){
  /* v1705 (أداء): كاش قصير + دمج للنداءات المتزامنة على SB.rpc نفسه.
     الكاش للقراءات الثابتة بس (settings/enums/lookups/users/roles/accounts_tree...)،
     12 ثانية، وبيتصفّر عند أي عملية كتابة. ممنوع كاش لأصناف/عملاء/طلبات/لوحة تحكم. */
  var _SAFE=/(rpc_company_get|rpc_pos_settings|rpc_enums|rpc_lookup_values|rpc_payment_methods_list|rpc_warehouses_list|rpc_treasury_accounts_list|rpc_users_list|rpc_roles_list|rpc_accounts_tree|rpc_settings_get|rpc_company_list|rpc_currencies_list)$/i;
  var _WRITE=/(_save|_create|_add|_update|_delete|_void|_post|_record|_close|_open|_apply|_set|_cancel|_discard|_resume|_hold|_merge|_purge|_reverse|_import|_restore|_login|_logout|_refresh|_assign|_approve|_reject|_send|_print|_revoke|_generate|_reconcile|_transfer|_pay|_settle|_submit)/i;
  var _C=Object.create(null), _F=Object.create(null), _TTL=12000;
  var w=function(){
   var nm=String((arguments&&arguments[0])||'');
   var _args=(arguments&&arguments[1])||{};
   if(_WRITE.test(nm)){ _C=Object.create(null); _F=Object.create(null) }
   if(_SAFE.test(nm)&&!_WRITE.test(nm)){
    var _k=nm+'|'+(function(){try{return JSON.stringify(_args)}catch(e){return ''}})();
    var _hit=_C[_k];
    if(_hit&&(Date.now()-_hit.t)<_TTL)return Promise.resolve(_hit.v);
    if(_F[_k])return _F[_k];
   }
   var r;
   try{ r=orig.apply(this,arguments) }
   catch(err){ try{ console.error('[rpc-raw] '+nm, err&&(err.message||err)) }catch(_){} throw norm(err) }
   if(r&&typeof r.then==='function'){
    if(_SAFE.test(nm)&&!_WRITE.test(nm)){
     var _k2=nm+'|'+(function(){try{return JSON.stringify(_args)}catch(e){return ''}})();
     var _p=r.then(function(v){ try{ _C[_k2]={v:v,t:Date.now()} }catch(e){} try{ delete _F[_k2] }catch(e){} return v },
                   function(err){ try{ delete _F[_k2] }catch(e){} throw norm(err) });
     try{ _F[_k2]=_p }catch(e){}
     return _p;
    }
    return r.then(null,function(err){ throw norm(err) })
   }
   return r;
  };
  return w;
 }
 function install(){
  try{
   if(!window.SB)return false;
   if(typeof SB.rpc==='function'&&!SB.rpc.__v1204){ var a=wrap(SB.rpc); a.__v1204=1; SB.rpc=a; }
   if(typeof SB.call==='function'&&!SB.call.__v1204){ var b=wrap(SB.call); b.__v1204=1; SB.call=b; }
   return true;
  }catch(e){ return false }
 }
 if(!install()){ var t=0,iv=setInterval(function(){ t++; if(install()||t>80)clearInterval(iv) },250) }
 setInterval(function(){ try{install()}catch(e){} },1500);
})();

;
/* v769: شارة الأخطاء على مستوى الصفحة — أي فشل يبان حتى لو محدش مسك الـpromise */
(function(){
 if(window.__rpcBadgeHooked)return; window.__rpcBadgeHooked=1;
 /* v777: مصنّف فشل واحد + قارئ صفوف صارم. الفشل مايتحولش لـ[] تانى. */
 window.__failText=window.__failText||function(e){
  try{
   var st=String((e&&(e.status||e.code||e.statusCode))||'');
   var msg=String((e&&(e.message||e.details||e.hint))||e||'');
   var all=st+' '+msg;
   if(/^(401|403)$/.test(st)||/42501|PGRST30[01]|permission denied|JWT|invalid claim|صلاحية|مالكش صلاحية/i.test(all)) return 'مش مسموح لك تشوف البيانات دى';
   if(e&&e.__shape) return 'حصل خطأ في التحميل، جرّب تانى';
   if(Number((e&&e.status)||0)>=400&&Number(e.status)<500&&e.message) return String(e.message);
   return 'حصل خطأ في التحميل، جرّب تانى';
  }catch(_){ return 'حصل خطأ في التحميل، جرّب تانى'; }
 };
 window.__itemsOf=window.__itemsOf||function(doc,key,where){
  var k=key||'items';
  if(doc&&typeof doc==='object'){
   var v=doc[k];
   if(Array.isArray(v))return v;
   if(k in doc){ if(v===null){ var e=new Error('بنود المستند رجعت null'); e.__shape=1; throw e; } return []; }
   var e2=new Error('المستند رجع من غير بنود ('+(where||k)+')'); e2.__shape=1; throw e2;
  }
  var e3=new Error('المستند مش موجود'); e3.__shape=1; throw e3;
 };
 window.__scriptCheck=window.__scriptCheck||function(){
  try{ var bad=[]; for(var i=0;i<document.scripts.length;i++){ var t=document.scripts[i].textContent||''; if(!t.trim())continue; try{ new Function(t); }catch(e){ bad.push({i:i,err:String(e.message)}); } } return {total:document.scripts.length,bad:bad}; }catch(e){ return {total:-1,bad:[String(e&&e.message)]}; }
 };
 window.__swallow=window.__swallow||function(where,e){
  /* v1482: ممنوع بلع صامت — كل خطأ بيتسجل ويبان فى __lastErr قبل أى شروط. */
  try{ window.__lastErr={where:String(where||''),msg:String((e&&(e.message||e))||''),at:new Date().toISOString()} }catch(_){}
  try{ console.error('[swallow]',String(where||''),e) }catch(_){}
  try{ window.__swallowCount=(window.__swallowCount||0)+1 }catch(_){}
  /* v1483: مفيش تنبيه للمستخدم من هنا — التسجيل فوق كفاية. */
 };
 window.__rowsOf=window.__rowsOf||function(r){
  if(Array.isArray(r))return r;
  if(r&&typeof r==='object'){
   if(Array.isArray(r.rows))return r.rows;
   if(Array.isArray(r.data))return r.data;
   if(Array.isArray(r.items))return r.items;
   if(Array.isArray(r.returns))return r.returns;
   var d=r.data;
   if(d&&typeof d==='object'){ if(Array.isArray(d.rows))return d.rows; if(Array.isArray(d.items))return d.items; }
   if(('rows' in r)||('data' in r)||('items' in r))return [];
  }
  var e=new Error('شكل بيانات غير متوقع'); e.__shape=1; throw e;
 };
 window.__errText=window.__errText||function(e){
  var st=Number((e&&(e.status||e.statusCode))||((e&&e.context&&e.context.status)||0))||0;
  var code=String((e&&(e.code||e.error_code))||'');
  var m=String((e&&(e.message||e.details||e.hint))||e||'');
  if(st===401||/JWT expired|Invalid JWT|محتاج تسجيل دخول/i.test(m))return 'محتاج تسجيل دخول';
  if(st===403||code==='42501'||/permission denied|row-level security|مالكش صلاحية|ليس لديك صلاحية|لا تملك صلاحية/i.test(m))return 'مالكش صلاحية على العملية دي';
  if(st>=500||(!st&&/Failed to fetch|NetworkError|Load failed|timeout|ERR_/i.test(m)))return 'حصل خطأ في التحميل، جرّب تاني';
  if(code.indexOf('PGRST')===0||/does not exist|column .* not found/i.test(m))return 'البيانات رجعت بشكل غير متوقع';
  if(st>=400&&st<500&&/[\u0600-\u06FF]/.test(m))return m;
  if(st>=400&&st<500)return 'السيرفر رفض العملية — مش مشكلة تحميل، وإعادة المحاولة مش هتفرق.';
  return 'حصل خطأ في التحميل، جرّب تاني';
 };
 window.__rpcErrs=[];
 window.addEventListener('hashchange',function(){try{window.__rpcErrs=[]}catch(_){try{window.__swallow&&window.__swallow('L51',_)}catch(_){}}});
 window.addEventListener('popstate',function(){try{window.__rpcErrs=[]}catch(_){try{window.__swallow&&window.__swallow('L52',_)}catch(_){}}});
 window.addEventListener('error',function(ev){ try{ if(!ev||ev.__inBadge||window.__inBadge)return; }catch(_){try{window.__swallow&&window.__swallow('L53',_)}catch(_){}} });
 window.__rpcErr=window.__rpcErr||function(where,e){
 if(window.__inBadge)return; window.__inBadge=1; /* v1484: الحارس بقى فعّال */
  try{
  try{ var t=window.__errText?window.__errText(e):''; var hasSess=false; try{hasSess=!!(window.SB&&SB.session&&SB.session())}catch(_){try{window.__swallow&&window.__swallow('L56',_)}catch(_){}}
   if(!hasSess&&/تسجيل دخول/.test(t))return; }catch(_){try{window.__swallow&&window.__swallow('L57',_)}catch(_){}}
  /* v958: رفض تجارى (نص عربى من القاعدة) مش خطأ تحميل — بنسجله لوحده ومش بنلوّن بيه الأخطاء */
  try{
   var _raw=String((e&&(e.message||e.details||e.hint))||e||'');
   var _biz=/[\u0600-\u06FF]/.test(_raw) && !/Failed to fetch|NetworkError|Load failed|PGRST|does not exist|timeout|ERR_/i.test(_raw);
   if(_biz){ (window.__rpcBiz=window.__rpcBiz||[]).push({where:String(where||''),msg:_raw.slice(0,200),at:Date.now()}); return }
  }catch(_){}
  try{ (window.__rpcErrs=window.__rpcErrs||[]).push({where:String(where||''),text:String(window.__errText?window.__errText(e):'خطأ'),msg:String((e&&(e.message||e.details||e.hint))||e||'').slice(0,200),r:String(location.hash||''),at:Date.now()}); }catch(_){try{window.__swallow&&window.__swallow('L58',_)}catch(_){}}
  try{ console.warn('[rpc-fail]',where,e); }catch(_){try{window.__swallow&&window.__swallow('L59',_)}catch(_){}}
  /* v1121: خطأ سكربت غير ممسوك لازم يبان — الزرار اللى بيقع من غير رسالة = عيب */
  try{ if(String(where||'')==='خطأ سكربت'&&typeof toast==='function'){ toast('حصل خطأ فى الشاشة: '+String(t||'خطأ غير معروف').slice(0,160)) } }catch(_){try{window.__swallow&&window.__swallow('L60',_)}catch(_){}}
  /* v875: اتشالت شارة الأخطاء من الشاشة — التفاصيل فى الكونسول بس */
 }finally{window.__inBadge=0} };
 window.addEventListener('unhandledrejection',function(ev){ try{ window.__rpcErr('نداء فشل (مش ممسوك)',ev&&ev.reason); }catch(_){try{window.__swallow&&window.__swallow('L73',_)}catch(_){}} });
 window.addEventListener('error',function(ev){ try{ if(ev&&(ev.error||ev.message)) window.__rpcErr('خطأ سكربت',ev.error||{message:ev.message}); }catch(_){try{window.__swallow&&window.__swallow('L74',_)}catch(_){}} });
})();
;

/* v174: real company name cache, defined before any render */
window.__coName='';
window.__CO=function(){return window.__coName||'شركتك'};
window.__coReal=function(n){var s=(n==null?'':String(n)).trim();return (s===''||s==='الشركة')?'':s};
window.__now=function(){var d=new Date();var p=function(x){return (x<10?'0':'')+x};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())};
window.__nowTime=function(){var d=new Date();var p=function(x){return (x<10?'0':'')+x};return p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds())};
window.__coSet=function(n){var s=window.__coReal(n);window.__coName=s;try{[].slice.call(document.querySelectorAll('[data-var="user.company"]')).forEach(function(e){e.textContent=s||'شركتك'})}catch(e){try{window.__swallow&&window.__swallow('L84',e)}catch(_){}}};
(function(){
  var tries=0;
  function again(){ if(tries++<120) setTimeout(boot,250); }
  function boot(){
    try{
      if(window.SB&&typeof window.SB.rpc==='function'){
        window.SB.rpc('rpc_company_get',{}).then(function(d){
          window.__coSet(d&&d.name);return;
        }).catch(again);
        return;
      }
    }catch(e){try{window.__swallow&&window.__swallow('L96',e)}catch(_){}}
    again();
  }
  boot();
})();
document.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('[data-cfgtab]'):null;
  if(!b)return;
  var r=b.getAttribute('data-cfgtab');if(!r)return;
  e.preventDefault();
  setTimeout(function(){try{window.openRoute(r)}catch(_){try{window.__swallow&&window.__swallow('L106',_)}catch(_){}}} ,0);
},true);

;
try{if(localStorage.getItem("erp_theme")==="dark")document.documentElement.classList.add("dark")}catch(e){try{window.__swallow&&window.__swallow('L120',e)}catch(_){}}
;

/* v1691 (عيب ٨٧): الصفحة كانت بتتحمّل من كاش المتصفح بعد النشر، فالواحد يشوف نسخة قديمة
   ويقول «العيب لسه موجود». المقارنة بتحصل مع build.json بلا كاش، ولو مختلف بتعمل
   إعادة تحميل واحدة برقم النسخة (وحماية من اللف في حلقة). */
(function(){
 try{
  var V='1717';
  fetch('build.json?x='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(b){
   var live=b&&String(b.version||'');
   if(!live||live===V)return;
   var k='cachefix:'+live;
   try{ if(sessionStorage.getItem(k))return; sessionStorage.setItem(k,'1'); }catch(e){}
   location.replace('index.html?v='+encodeURIComponent(live)+(location.hash||''));
  }).catch(function(){});
 }catch(e){}
})();

;
/* v1199: تاريخ اليوم المحلى — مصدر واحد لكل تاريخ افتراضى فى البرنامج.
   الافتراضى القديم كان new Date().toISOString() (UTC)، فالساعة 00:29 القاهرة الفاتورة
   بتتفتح بتاريخ 14/12 والمستند بيتسجل INV-20261214-001 — تاريخ غلط للأبد. */
window.__todayLocal=function(){var d=new Date(),p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};

;

/* v1529: بوابة واحدة للإقلاع: دخول ← «جاري تحميل بيانات الشركة» ← الشاشة جاهزة. من غير ومضات. */
(function(){
 var gate=document.getElementById('bootGate'),busy=0,quiet=Date.now(),start=Date.now(),was=null,open=false;
 var f=window.fetch;
 window.fetch=function(u){
  var p=f.apply(this,arguments);
  if(String((u&&u.url)||u).indexOf('/rest/v1/')<0)return p;
  busy++;var done=function(){busy--;quiet=Date.now()};p.then(done,done);return p;
 };
 function close(){open=false;gate.hidden=true}
 open=true;
 /* أول ما شاشة الدخول تتشال بعد دخول ناجح: البوابة تطلع قبل ما المتصفح يرسم */
 new MutationObserver(function(m){
  for(var i=0;i<m.length;i++)for(var j=0;j<m[i].removedNodes.length;j++){
   if(m[i].removedNodes[j].id==='lgw'){var ok=false;try{ok=!!SB.signedIn()}catch(e){}
    if(ok){open=true;was=true;gate.hidden=false;start=quiet=Date.now()}}}
 }).observe(document.body,{childList:true,subtree:true});
 setInterval(function(){
  var signed=false;try{signed=!!SB.signedIn()}catch(e){}
  if(signed&&was===false){open=true;gate.hidden=false;start=quiet=Date.now()}
  was=signed;
  if(!open)return;
  var now=Date.now();
  if(!signed){if(document.getElementById('lgw')||now-start>6000)close();return}
  /* جاهز = مفيش طلبات شغالة من ٧٠٠ms. السقف ١٠ ثوانى عشان مفيش تعليق أبداً. */
  /* v1714 (D2/D3): كان بيقفل على سكون الشبكة (700ms) قبل ما الداشبورد يتولد ببياناته.
     دلوقتي لو الراوت داشبورد، لازم __dashReady (اتحط بعد ما الأرقام ترسم). */
  var _dash=(function(){try{return String(window.__lastRoute||'')==='overview'||String(window.__lastRoute||'')===''||String(window.__lastRoute||'')==='dashboard'}catch(e){return false}})();
  /* v1719: البوابة كانت بتقفل عند 10 ثوانى ساكتة والـtimeout بقى 45، فالمستخدم كان يشوف داشبورد
     نصّه «بيتحمّل». بتقفل دلوقتى على أى من: الأرقام رُسمت، أو الحالة error، أو 15 ثانية. */
  if((now-start>900&&busy<=0&&now-quiet>700&&(!_dash||window.__dashReady))||(window.__dashState==='error')||now-start>15000)close();
 },40);
})();

;

/* v1495 self-update: مفيش ريلود وانت شغال.
   بيقرا build.json بـno-store ويقارن بأعلى __vNNNN. لو السيرفر أحدث:
   - الشاشة فاضية ومفيش كتابة → شريط + ريلود بعد 1.2 ثانية.
   - فيه مودال / فوكس فى حقل / حقل متعدّل مش محفوظ / فورم مفتوح → مفيش ريلود خالص،
     شريط ثابت «فيه نسخة جديدة — اضغط لتحديث» بزرار «حدّث دلوقتى» وزرار «بعدين».
   - بيتحدّث تلقائى أول ما الشغل يخلص (مفيش مودال ولا تعديل) ولو المستخدم مضايقش «بعدين». */
(function(){
/* v1539: آلية التحديث الذاتى اتشالت بالكامل — مفيش fetch لـbuild.json، مفيش مقارنة، مفيش شريط، مفيش ريلود. */
return;
 if(window.__v1495selfupd)return; window.__v1495selfupd=1;
 var SKEY='erp.selfupd', pending=0, dismissed=0, dirty=false, lastRoute='';
 function log(o){try{console.log('[v1491] self-update',JSON.stringify(o))}catch(e){}}
 function running(){
  var best=0;
  try{ for(var k in window){ if(!/^__v\d{3,5}$/.test(k))continue; var v=Number(String(window[k]||'').replace(/[^0-9]/g,'')); if(isFinite(v)&&v>best)best=v } }catch(e){}
  return best;
 }
 /* تعديل غير محفوظ: أى input/change على حقل، ويتصفّر مع تغيير الشاشة أو بعد الحفظ */
 document.addEventListener('input',function(e){ try{ var t=e.target; if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(String(t.tagName||'')))dirty=true }catch(_){}},true);
 document.addEventListener('change',function(e){ try{ var t=e.target; if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(String(t.tagName||'')))dirty=true }catch(_){}},true);
 /* v1508: تتبّع آخر تفاعل — التحديث التلقائى ممنوع يقطع شغل مستخدم */
 try{
  window.__lastInteract=Date.now();
  ['pointerdown','keydown','wheel','touchstart','scroll'].forEach(function(ev){
   try{ window.addEventListener(ev,function(){ window.__lastInteract=Date.now() },{capture:true,passive:true}) }catch(_){}
  });
 }catch(_){}
 function hasFormData(){
  try{
   var sc=document.getElementById('screen'); if(!sc)return false;
   var els=sc.querySelectorAll('input,textarea,select');
   for(var i=0;i<els.length;i++){
    var el=els[i];
    if(!el||el.disabled)continue;
    if(String(el.type||'')==='hidden')continue;
    if(el.type==='checkbox'||el.type==='radio'){ if(el.checked)return true; continue }
    var v=String(el.value==null?'':el.value).trim();
    if(v==='')continue;
    var dv=String(el.defaultValue==null?'':el.defaultValue).trim();
    if(v!==dv)return true;                 /* المستخدم غيّر قيمة — مش قيمة افتراضية */
   }
  }catch(e){}
  return false;
 }
 function watchRoute(){
  try{
   var r=String(window.__lastRoute||'');
   if(r!==lastRoute){ lastRoute=r; dirty=false }
  }catch(e){}
  setTimeout(watchRoute,700);
 }
 setTimeout(watchRoute,700);
 try{
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__v1495){
   window.openRoute=function(r){ try{ dirty=false }catch(e){} return _o.apply(this,arguments) };
   try{window.openRoute.__v1495=1}catch(e){}
  }
 }catch(e){}

 function whyBusy(){
  try{
   if(document.querySelector('.over'))return 'modal';
   var a=document.activeElement;
   if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(String(a.tagName||'')))return 'focus';
   if(a&&a.isContentEditable)return 'edit';
   if(dirty)return 'dirty';
   if(hasFormData())return 'form-data';
   if(Date.now()-(window.__lastInteract||0)<30000)return 'recent-activity';
   var r=String(window.__lastRoute||'');
   if(r==='delivery-notes/new'||/\/new$/.test(r))return 'form';
  }catch(e){}
  return '';
 }
 function killBar(){ try{ var b=document.getElementById('v1495bar'); if(b)b.remove() }catch(e){} }
 function bar(v,why){
  /* v1538: مفيش شريط نسخة جديدة — المقارنة تتسجل فى الكونسول بس، ومفيش ريلود */
  try{ console.info('[build] فيه نسخة أحدث على السيرفر ('+v+') — التحديث بيحصل لما الصفحة تتفتح من جديد') }catch(e){}
  return;
  try{
   var d=document.getElementById('v1495bar');
   if(!d){
    d=document.createElement('div');
    d.id='v1495bar';
    d.setAttribute('style','position:fixed;top:0;left:0;right:0;z-index:2147483647;background:#1f2937;color:#fff;font:13px/1.7 Arial,sans-serif;padding:9px 14px;display:flex;gap:10px;align-items:center;justify-content:center;direction:rtl;box-shadow:0 2px 8px rgba(0,0,0,.25)');
    document.body.appendChild(d);
   }
   d.textContent='';
   var t=document.createElement('span');
   t.textContent=(why?('فيه نسخة جديدة ('+v+') — مش هنحدّث وانت شغال. اضغط لما تخلص.'):('فيه نسخة أحدث ('+v+') — بيتم التحديث…'));
   var b1=document.createElement('button'); b1.type='button'; b1.textContent='حدّث دلوقتى';
   b1.setAttribute('style','background:#2f7bf0;color:#fff;border:0;border-radius:6px;padding:4px 12px;font:inherit;cursor:pointer');
   b1.addEventListener('click',function(){ go(v) },true);
   var b2=document.createElement('button'); b2.type='button'; b2.textContent='بعدين';
   b2.setAttribute('style','background:#374151;color:#fff;border:0;border-radius:6px;padding:4px 12px;font:inherit;cursor:pointer');
   b2.addEventListener('click',function(){ dismissed=v; pending=0; killBar(); log({running:running(),server:v,action:'dismissed'}) },true);
   d.appendChild(t); d.appendChild(b1);
   if(why)d.appendChild(b2);
  }catch(e){}
 }
 function go(v){
  try{
   var done=''; try{done=sessionStorage.getItem(SKEY)||''}catch(e){}
   if(String(done)===String(v)){ log({running:running(),server:v,action:'skip-loop'}); return }
   try{sessionStorage.setItem(SKEY,String(v))}catch(e){}
   log({running:running(),server:v,action:'reload'});
   var u=location.pathname+'?v='+encodeURIComponent(v)+'&t='+Date.now();
   try{location.replace(u)}catch(e){location.href=u}
  }catch(e){ log({running:running(),server:v,action:'error'}) }
 }
 var checking=false;
 function check(){
  if(checking)return; checking=true;
  /* لو فيه نسخة مؤجّلة والشغل خلص → تحديث */
  if(pending&&!dismissed&&!whyBusy()){ checking=false; log({running:running(),server:pending,action:'deferred-now-free'}); go(pending); return }
  var opts={cache:'no-store'};
  try{ if(typeof AbortController==='function'){ var c=new AbortController(); opts.signal=c.signal; setTimeout(function(){try{c.abort()}catch(e){}},8000) } }catch(e){}
  var p;
  try{ p=fetch('build.json?t='+Date.now(),opts) }catch(e){ checking=false; log({running:running(),server:'',action:'fetch-throw'}); return }
  p.then(function(r){ return r&&r.ok?r.json():null }).then(function(j){
   checking=false;
   var srv=Number(String((j&&j.version)||'').replace(/[^0-9]/g,''))||0;
   var run=running();
   if(!srv||!run||srv<=run){ log({running:run,server:srv,action:'same'}); return }
   if(dismissed===srv){ log({running:run,server:srv,action:'dismissed-skip'}); return }
   var why=whyBusy();
   if(why){ pending=srv; bar(srv,why); log({running:run,server:srv,action:'defer-'+why}); return }
   pending=srv; bar(srv,'');
   setTimeout(function(){ go(srv) },1200);
  }).catch(function(e){ checking=false; log({running:running(),server:'',action:'fetch-fail'}) });
 }
 function boot(){ check(); try{setInterval(check,60000)}catch(e){} }
 if(document.readyState==='complete')setTimeout(boot,400);
 else{ window.addEventListener('load',function(){setTimeout(boot,400)}); setTimeout(function(){ if(!window.__v1495booted){window.__v1495booted=1; boot()} },4000) }
})();

;

const ICONS={"arrow-down-right": "<path d=\"m7 7 10 10\" /><path d=\"M17 7v10H7\" />", "arrow-left": "<path d=\"m12 19-7-7 7-7\" /><path d=\"M19 12H5\" />", "arrow-right": "<path d=\"M5 12h14\" /><path d=\"m12 5 7 7-7 7\" />", "arrow-up-down": "<path d=\"m21 16-4 4-4-4\" /><path d=\"M17 20V4\" /><path d=\"m3 8 4-4 4 4\" /><path d=\"M7 4v16\" />", "arrow-up-right": "<path d=\"M7 7h10v10\" /><path d=\"M7 17 17 7\" />", "ban": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M4.929 4.929 19.07 19.071\" />", "banknote": "<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\" /><circle cx=\"12\" cy=\"12\" r=\"2\" /><path d=\"M6 12h.01M18 12h.01\" />", "bell": "<path d=\"M10.268 21a2 2 0 0 0 3.464 0\" /><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />", "bookmark": "<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\" />", "box": "<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\" /><path d=\"m3.3 7 8.7 5 8.7-5\" /><path d=\"M12 22V12\" />", "boxes": "<path d=\"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z\" /><path d=\"m7 16.5-4.74-2.85\" /><path d=\"m7 16.5 5-3\" /><path d=\"M7 16.5v5.17\" /><path d=\"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z\" /><path d=\"m17 16.5-5-3\" /><path d=\"m17 16.5 4.74-2.85\" /><path d=\"M17 16.5v5.17\" /><path d=\"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z\" /><path d=\"M12 8 7.26 5.15\" /><path d=\"m12 8 4.74-2.85\" /><path d=\"M12 13.5V8\" />", "briefcase": "<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\" /><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\" />", "building-2": "<path d=\"M10 12h4\" /><path d=\"M10 8h4\" /><path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /><path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\" /><path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\" />", "calculator": "<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" /><line x1=\"8\" x2=\"16\" y1=\"6\" y2=\"6\" /><line x1=\"16\" x2=\"16\" y1=\"14\" y2=\"18\" /><path d=\"M16 10h.01\" /><path d=\"M12 10h.01\" /><path d=\"M8 10h.01\" /><path d=\"M12 14h.01\" /><path d=\"M8 14h.01\" /><path d=\"M12 18h.01\" /><path d=\"M8 18h.01\" />", "calendar": "<path d=\"M8 2v3\" /><path d=\"M16 2v3\" /><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /><path d=\"M3 9h18\" />", "chart-column": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /><path d=\"M18 17V9\" /><path d=\"M13 17V5\" /><path d=\"M8 17v-3\" />", "chart-line": "<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /><path d=\"m19 9-5 5-4-4-3 3\" />", "check": "<path d=\"M20 6 9 17l-5-5\" />", "chevron-down": "<path d=\"m6 9 6 6 6-6\" />", "chevron-left": "<path d=\"m15 18-6-6 6-6\" />", "chevron-right": "<path d=\"m9 18 6-6-6-6\" />", "circle-alert": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><line x1=\"12\" x2=\"12\" y1=\"8\" y2=\"12\" /><line x1=\"12\" x2=\"12.01\" y1=\"16\" y2=\"16\" />", "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m16 9-5.5 5.5L8 12\" />", "circle-dollar-sign": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\" /><path d=\"M12 18V6\" />", "circle-x": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m15 9-6 6\" /><path d=\"m9 9 6 6\" />", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 6v6l4 2\" />", "database": "<ellipse cx=\"12\" cy=\"5\" rx=\"9\" ry=\"3\" /><path d=\"M3 5v14a9 3 0 0 0 18 0V5\" /><path d=\"M3 12a9 3 0 0 0 18 0\" />", "download": "<path d=\"M12 15V3\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /><path d=\"m7 10 5 5 5-5\" />", "ellipsis-vertical": "<circle cx=\"12\" cy=\"12\" r=\"1\" /><circle cx=\"12\" cy=\"5\" r=\"1\" /><circle cx=\"12\" cy=\"19\" r=\"1\" />", "eye": "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /><circle cx=\"12\" cy=\"12\" r=\"3\" />", "factory": "<path d=\"M12 16h.01\" /><path d=\"M16 16h.01\" /><path d=\"M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z\" /><path d=\"M8 16h.01\" />", "file-chart-column": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /><path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /><path d=\"M8 18v-1\" /><path d=\"M12 18v-6\" /><path d=\"M16 18v-3\" />", "file-text": "<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /><path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /><path d=\"M10 9H8\" /><path d=\"M16 13H8\" /><path d=\"M16 17H8\" />", "folder-kanban": "<path d=\"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2\" /><path d=\"M8 10v4\" /><path d=\"M12 10v2\" /><path d=\"M16 10v6\" />", "import": "<path d=\"M12 3v12\" /><path d=\"m8 11 4 4 4-4\" /><path d=\"M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4\" />", "inbox": "<polyline points=\"22 12 16 12 14 15 10 15 8 12 2 12\" /><path d=\"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11\" />", "landmark": "<path d=\"M10 18v-7\" /><path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\" /><path d=\"M14 18v-7\" /><path d=\"M18 18v-7\" /><path d=\"M3 22h18\" /><path d=\"M6 18v-7\" />", "languages": "<path d=\"m5 8 6 6\" /><path d=\"m4 14 6-6 2-3\" /><path d=\"M2 5h12\" /><path d=\"M7 2h1\" /><path d=\"m22 22-5-10-5 10\" /><path d=\"M14 18h6\" />", "layout-dashboard": "<rect width=\"7\" height=\"9\" x=\"3\" y=\"3\" rx=\"1\" /><rect width=\"7\" height=\"5\" x=\"14\" y=\"3\" rx=\"1\" /><rect width=\"7\" height=\"9\" x=\"14\" y=\"12\" rx=\"1\" /><rect width=\"7\" height=\"5\" x=\"3\" y=\"16\" rx=\"1\" />", "layout-list": "<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" /><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" /><path d=\"M14 4h7\" /><path d=\"M14 9h7\" /><path d=\"M14 15h7\" /><path d=\"M14 20h7\" />", "life-buoy": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m4.93 4.93 4.24 4.24\" /><path d=\"m14.83 9.17 4.24-4.24\" /><path d=\"m14.83 14.83 4.24 4.24\" /><path d=\"m9.17 14.83-4.24 4.24\" /><circle cx=\"12\" cy=\"12\" r=\"4\" />", "map-pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /><circle cx=\"12\" cy=\"10\" r=\"3\" />", "menu": "<path d=\"M4 5h16\" /><path d=\"M4 12h16\" /><path d=\"M4 19h16\" />", "moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />", "package": "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\" /><path d=\"M12 22V12\" /><polyline points=\"3.29 7 12 12 20.71 7\" /><path d=\"m7.5 4.27 9 5.15\" />", "panel-right-close": "<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /><path d=\"M15 3v18\" /><path d=\"m8 9 3 3-3 3\" />", "pencil": "<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" /><path d=\"m15 5 4 4\" />", "percent": "<line x1=\"19\" x2=\"5\" y1=\"5\" y2=\"19\" /><circle cx=\"6.5\" cy=\"6.5\" r=\"2.5\" /><circle cx=\"17.5\" cy=\"17.5\" r=\"2.5\" />", "person": "<path d=\"M12 8v6\" /><path d=\"m15 21-.578-1.734A26.6 26.6 0 0 0 12 14a26.6 26.6 0 0 0-2.422 5.266L9 21\" /><path d=\"M7 13s2.415-5 5-5 5 5 5 5\" /><circle cx=\"12\" cy=\"4\" r=\"1\" fill=\"currentColor\" />", "play": "<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />", "plug": "<path d=\"M12 22v-5\" /><path d=\"M15 8V2\" /><path d=\"M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z\" /><path d=\"M9 8V2\" />", "plus": "<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />", "radio": "<path d=\"M16.247 7.761a6 6 0 0 1 0 8.478\" /><path d=\"M19.075 4.933a10 10 0 0 1 0 14.134\" /><path d=\"M4.925 19.067a10 10 0 0 1 0-14.134\" /><path d=\"M7.753 16.239a6 6 0 0 1 0-8.478\" /><circle cx=\"12\" cy=\"12\" r=\"2\" />", "receipt": "<path d=\"M12 17V7\" /><path d=\"M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8\" /><path d=\"M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z\" />", "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" /><path d=\"M3 3v5h5\" />", "save": "<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\" /><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\" /><path d=\"M7 3v4a1 1 0 0 0 1 1h7\" />", "scroll": "<path d=\"M19 17V5a2 2 0 0 0-2-2H4\" /><path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />", "search": "<path d=\"m21 21-4.34-4.34\" /><circle cx=\"11\" cy=\"11\" r=\"8\" />", "send": "<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /><path d=\"M20.7 3.3 9.34 14.66\" />", "settings": "<path d=\"M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915\" /><circle cx=\"12\" cy=\"12\" r=\"3\" />", "shield": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />", "shield-check": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /><path d=\"m9 12 2 2 4-4\" />", "shopping-bag": "<path d=\"M16 10a4 4 0 0 1-8 0\" /><path d=\"M3.103 6.034h17.794\" /><path d=\"M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z\" />", "shopping-cart": "<path d=\"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18\" /><path d=\"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25\" /><circle cx=\"18\" cy=\"20\" r=\"2\" /><circle cx=\"8\" cy=\"20\" r=\"2\" />", "sliders-horizontal": "<path d=\"M10 5H3\" /><path d=\"M12 19H3\" /><path d=\"M14 3v4\" /><path d=\"M16 17v4\" /><path d=\"M21 12h-9\" /><path d=\"M21 19h-5\" /><path d=\"M21 5h-7\" /><path d=\"M8 10v4\" /><path d=\"M8 12H3\" />", "sparkles": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\" /><path d=\"M20 2v4\" /><path d=\"M22 4h-4\" /><circle cx=\"4\" cy=\"20\" r=\"2\" />", "store": "<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\" /><path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\" /><path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\" />", "table": "<path d=\"M12 3v18\" /><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" /><path d=\"M3 9h18\" /><path d=\"M3 15h18\" />", "target": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><circle cx=\"12\" cy=\"12\" r=\"6\" /><circle cx=\"12\" cy=\"12\" r=\"2\" />", "trash-2": "<path d=\"M10 11v6\" /><path d=\"M14 11v6\" /><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /><path d=\"M3 6h18\" /><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />", "trending-down": "<path d=\"M16 17h6v-6\" /><path d=\"m22 17-8.5-8.5-5 5L2 7\" />", "truck": "<path d=\"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2\" /><path d=\"M15 18H9\" /><path d=\"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14\" /><circle cx=\"17\" cy=\"18\" r=\"2\" /><circle cx=\"7\" cy=\"18\" r=\"2\" />", "upload": "<path d=\"M12 3v12\" /><path d=\"m17 8-5-5-5 5\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />", "user": "<path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\" /><circle cx=\"12\" cy=\"7\" r=\"4\" />", "user-check": "<path d=\"m16 11 2 2 4-4\" /><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /><circle cx=\"9\" cy=\"7\" r=\"4\" />", "user-cog": "<path d=\"M10 15H6a4 4 0 0 0-4 4v2\" /><path d=\"m14.305 16.53.923-.382\" /><path d=\"m15.228 13.852-.923-.383\" /><path d=\"m16.852 12.228-.383-.923\" /><path d=\"m16.852 17.772-.383.924\" /><path d=\"m19.148 12.228.383-.923\" /><path d=\"m19.53 18.696-.382-.924\" /><path d=\"m20.772 13.852.924-.383\" /><path d=\"m20.772 16.148.924.383\" /><circle cx=\"18\" cy=\"15\" r=\"3\" /><circle cx=\"9\" cy=\"7\" r=\"4\" />", "users": "<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /><path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /><circle cx=\"9\" cy=\"7\" r=\"4\" />", "x": "<path d=\"M18 6 6 18\" /><path d=\"m6 6 12 12\" />", "zap": "<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\" />"};
const MENU=[["briefcase", "المبيعات", "العملاء|عروض الأسعار|أوامر البيع|إذونات التسليم|فواتير المبيعات|إشعارات دائنة|فاتورة نقدية|مناديب المبيعات|فرق المبيعات|مصروفات المناديب|إعدادات المبيعات"], ["shopping-bag", "المشتريات", "الموردون|أوامر الشراء|إذونات الاستلام|مرتجعات المشتريات|فواتير المشتريات|إشعارات مدينة|مصروفات نقدية|إعدادات المشتريات"], ["boxes", "المخزون", "الأصناف|رصيد افتتاحي للمخزون|طلبات المواد|الأذون المخزنية|الجرد|تحميل المندوب|تسوية عهدة المندوبين|تسوية المخزون|المستودعات|السيريالات|التشغيلات|تنبيهات المخزون|إعدادات المخزون"], ["truck", "إدارة الأسطول", "السائقين|المركبات|رحلات التوصيل|تحميل مخزون المركبة|تسوية الناقل|الأسطول"], ["store", "نقاط البيع", "شاشة البيع|فتح نقطة البيع|إقفال نقطة البيع|فواتير نقاط البيع|دمج الفواتير|إعدادات نقاط البيع"], ["banknote", "المالية", "أرصدة أول المدة|سندات القبض والصرف|الحسابات البنكية والخزائن|المستفيدون|أوامر الدفع|عهد الموظفين|تسليم نقدية المناديب|التسوية البنكية|تسوية المدفوعات|حقوق الملكية وتوزيع الأرباح|إعدادات المالية"], ["calculator", "المحاسبة", "قيود اليومية|شجرة الحسابات|مراكز التكلفة|خطابات المطالبة|إعدادات المحاسبة"], ["target", "إدارة العملاء", "لوحة التحكم|العملاء المحتملين|الصفقات|جهات الاتصال|أعضاء الفريق|الحسابات|المهام والأنشطة|سجل المكالمات|التقويم|إعدادات إدارة العملاء"], ["user-cog", "الموارد البشرية", "الموظفون|الإجازات والحضور|مسيرات الرواتب|صرف الرواتب|الخصومات والجزاءات|طلبات الموظفين|المتقدمون|عروض العمل|التعيين|قوالب تهيئة الموظفين|التنقلات|الترقيات|العمل الإضافي|تعيين الورديات|جداول العمل|شرائح المكافأة|تسجيل التدريب|إنهاء الخدمة|التقييمات|الدورات التدريبية|إعدادات الموارد البشرية"], ["factory", "التصنيع", "تكلفة الصنف|بدء التشغيل|أوامر التشغيل|أوامر التشغيل المرحلية|منصة ورشة العمل|مراكز العمل|قائمة المواد|خطط الإنتاج|بطاقات العمل|جداول الصيانة|سجلات الصيانة|أوامر إعادة التصنيع|سجلات التوقف|إعدادات التصنيع"], ["folder-kanban", "المشاريع", "المشاريع|المهام|سجلات الوقت|مراحل المشاريع|الميزانيات|إعدادات المشاريع"], ["landmark", "الأصول", "الأصول|حركة الأصول|إصلاحات الأصول|تعديل قيمة الأصول|رسملة الأصول|إعدادات الأصول"], ["shield", "الجودة", ""], ["plug", "الربط مع المتاجر", ""], ["file-chart-column", "التقارير", ""], ["database", "بيانات رئيسية", "العناوين|الدول والمدن|المسميات الوظيفية"], ["settings", "الإعدادات المتقدمة", "ضبط المصنع"]];
const MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'].map(m=>m+' 26');
const sum=a=>a.reduce((x,y)=>x+y,0);
let gross=null, net=null;
function dashRecalc(){const f=DASH.fin;gross=(f.sales==null||f.cogs==null)?null:f.sales-f.cogs;net=(gross==null||f.opex==null)?null:gross-f.opex}
const DASH={fin:{sales:null,cogs:null,opex:null},counts:{},openOrders:null,receivables:null,payables:null,paySplit:{ap:null,grni:null,commitments:null},smOk:false,
sales:[],purchases:[],labels:[],customers:[],salesGroups:[],suppliers:[],buyGroups:[],salesStatus:[],buyStatus:[],
expenses:[],cash:[],overdueSales:[],overdueBuy:[],debit:[],credit:[],
aging:{labels:['غير متأخر','1–30 يوماً','31–60 يوماً','61–90 يوماً','أكثر من 90 يوماً'],ar:[],ap:[],po:[]},
stock:{value:null,items:null,low:null,out:null,inQty:[],outQty:[],warehouses:[],top:[],groups:[]}};
const dashSum=a=>{if(!a||!a.length)return null;let t=0;for(const x of a){if(x==null||!isFinite(Number(x)))return null;t+=Number(x)}return t};
const dashAdd=(a,b)=>(a==null||b==null)?null:a+b;
const _pl=v=>(v==null||v==='')?'لم يُسجَّل':v;
const cnt=(v,u)=>(v==null||v==='')?'لم يُسجَّل':(u?(v+' '+u):String(v));
const ovCount=a=>DASH.smOk?cnt((a||[]).length,'فواتير'):'لم يُسجَّل';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icon=(n,s=14,c='')=>`<svg class="i ${c}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
const num=v=>(v==null||!isFinite(Number(v)))?'لم يُسجَّل':Number(v).toLocaleString('en-US');
const money=v=>(v==null||v===''||!isFinite(Number(v)))?'<bdi dir="ltr">لم يُسجَّل</bdi>':`<bdi dir="ltr">${Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</bdi> ج.م`;
const C=['var(--chart)','var(--chart2)','var(--teal)','var(--indigo)','var(--rose)'];
function scale(vals,h){
let max=Math.max(0,...vals),min=Math.min(0,...vals);
const raw=(max-min||1)/4,p=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].find(m=>m*p>=raw)*p;
max=Math.ceil(max/step)*step;min=Math.floor(min/step)*step;
const ticks=[];for(let t=min;t<=max+step/2;t+=step)ticks.push(t); return {ticks,y:v=>10+(max-v)/(max-min||1)*(h-34)};
}
const gridSvg=(s,w,unit)=>s.ticks.map(t=>`<line x1="0" x2="${w-62}" y1="${s.y(t)}" y2="${s.y(t)}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${w}" y="${s.y(t)+3}" text-anchor="end">${num(t)}${unit}</text>`).join('');
const short=(t,w)=>{const n=Math.max(4,Math.floor(w/5.5));return t.length>n?t.slice(0,n-1)+'…':t};
function lineChart(el,{series,unit=' ج.م',labels=MONTHS}){
const w=el.clientWidth,h=el.clientHeight,s=scale(series.flatMap(x=>x.v),h),pw=w-72,n=labels.length;
const x=i=>pw-i*pw/(n-1)+4, every=Math.ceil(46/(pw/(n-1)));
let out=gridSvg(s,w,unit);
series.forEach((se,k)=>{
const p=se.v.map((v,i)=>[x(i),s.y(v)]);
const d=p.map((q,i)=>i?`C${(p[i-1][0]+q[0])/2},${p[i-1][1]} ${(p[i-1][0]+q[0])/2},${q[1]} ${q}`:`M${q}`).join('');
out+=`<g class="series"><path class="area" d="${d}L${x(n-1)},${s.y(0)}L${x(0)},${s.y(0)}Z" fill="${C[k]}" opacity="${k?.035:.09}"/><path class="ln" pathLength="1" d="${d}" fill="none" stroke="${C[k]}" stroke-width="1.5"/>`;
out+=p.map(q=>`<circle class="dot" cx="${q[0]}" cy="${q[1]}" r="2.5" fill="#fff" stroke="${C[k]}"/>`).join('')+'</g>';
});
labels.forEach((m,i)=>{
if(i%every===0)out+=`<text x="${x(i)}" y="${h-6}" text-anchor="middle" direction="rtl">${m}</text>`;
/* v1279: بيانات الداتابيز مابتتحولش لـHTML. العنوان والتفصيل بيتحطوا كـattributes مهروبة، والتولتيب بيتبنى بـtextContent. */
const sub=series.map(se=>`${se.name}: ${num(se.v[i])}${unit}`).join('\n');
out+=`<rect x="${x(i)-pw/(n-1)/2}" y="0" width="${pw/(n-1)}" height="${h-20}" fill="transparent" data-tiptitle="${escA(m)}" data-tipsub="${escA(sub)}"/>`;
});
el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${out}</svg>`;
}
function escA(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function barChart(el,{items,unit=' ج.م'}){
const w=el.clientWidth,h=el.clientHeight,s=scale(items.map(i=>i[1]),h),step=(w-66)/items.length,bw=Math.min(22,step*.55);
let out=gridSvg(s,w,unit);
items.forEach(([name,v],i)=>{
const cx=w-66-step*(i+.5),y=Math.min(s.y(v),s.y(0)),bh=Math.abs(s.y(v)-s.y(0));
out+=`<rect class="bar" style="transform-origin:0 ${s.y(0)}px;animation-delay:${(items.length-1-i)*60}ms" x="${cx-bw/2}" y="${y}" width="${bw}" height="${bh}" rx="2" fill="var(--chart)" data-tiptitle="${escA(name)}" data-tipsub="${escA(num(v)+unit)}"/>`;
out+=`<text x="${cx}" y="${h-6}" text-anchor="middle" direction="rtl">${escA(short(name,step))}</text>`;
});
el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${out}</svg>`;
}
function donut(el,{items}){
const w=el.clientWidth,h=el.clientHeight,total=sum(items.map(i=>i[1])),r=68,len=2*Math.PI*r;
let off=0,out='';
items.forEach(([name,v],k)=>{
const part=v/total*len;
out+=`<circle class="arc" cx="${w/2}" cy="${h/2}" r="${r}" fill="none" stroke="${C[k]}" stroke-width="22" stroke-dasharray="${part-2} ${len-part+2}" stroke-dashoffset="${-off}" transform="rotate(-90 ${w/2} ${h/2})" data-tiptitle="${escA(name)}" data-tipsub="${escA((v/total*100).toFixed(1)+'%')}"/>`;
off+=part;
});
el.innerHTML=`<svg viewBox="0 0 ${w} ${h}">${out}</svg>`;
}
let charts=[];
function chartCard(title,desc,kind,opts,names){
const id=charts.push([kind,opts])-1;
const tag=kind===lineChart?'الاتجاه':kind===donut?'التوزيع':'المقارنة';
return `<div class="card chart"><span class="tag">${tag}</span><h4>${window.__esc(title)}</h4><p class="desc">${desc}</p><div class="plot wait" data-chart="${id}"></div><div class="legend">${names.map((n,k)=>`<span><i style="background:${C[k]}"></i>${escA(n)}</span>`).join('')}</div></div>`;
}
const head=(k,t,d='')=>`<div class="head"><div><p class="kicker">${k}</p><h3>${t}</h3></div><p>${d}</p></div>`;
const reports=()=>head('ذكاء الأعمال','تقارير الأداء','اتجاهات ومقارنات مستمدة من التقارير للفترة المحددة.');
const kpis=a=>`<div class="grid g4">${a.map(([t,v,extra=''])=>`<div class="card kpi"><span>${t}</span><b>${v}</b>${extra}</div>`).join('')}</div>`; const kpis3=a=>`<div class="cols" style="--n:3">${a.map(([t,v])=>`<div class="card kpi"><span>${t}</span><b>${v}</b></div>`).join('')}</div>`; const paySplitCard=()=>{const p=DASH.paySplit||{};const cell=(t,v,ic)=>`<div class="card fin"><div class="top"><span>${t}</span><span class="chip">${icon(ic,13)}</span></div><div class="val">${money(v)}</div></div>`;return `<div class="card"><div class="cardhead">${icon('landmark',16)}التزامات الموردين<span class="pill">مفصولة حسب مصدرها</span></div><div class="cols" style="--n:3;padding:18px">${cell('ذمم دائنة (فواتير الموردين)',p.ap,'file-text')}${cell('بضاعة مستلمة غير مفوترة',p.grni,'package')}${cell('التزامات أوامر شراء مفتوحة',p.commitments,'shopping-cart')}</div></div>`};
const list=(t,rows,route)=>`<div class="card list"><header><b>${t}</b><button ${route?`data-goto="${route}"`:'data-todo'}>عرض الكل ←</button></header>${(rows||[]).map(([n,v,d])=>`<div class="row"><div>${n}<small>متأخرة ${d} يوم</small></div><b>${money(v)}</b></div>`).join('')}</div>`;
const aging=(t,d,v)=>chartCard(t,d,barChart,{items:DASH.aging.labels.map((l,i)=>[l,(v||[])[i]])},['المستحق']);
const agingRecon=(key,who)=>{const a=(DASH.aging||{})[key];if(!a)return '';if(a.ledgerTotal==null&&a.unalloc==null)return '';const row=(t,v)=>`<div class="row"><div>${t}</div><b>${money(v)}</b></div>`;const docs=(a.ledgerTotal!=null&&a.unalloc!=null)?(Number(a.ledgerTotal)-Number(a.unalloc)):null;const LBL={opening:'رصيد افتتاحى',correction:'تصحيح',payment_order:'أوامر دفع',other:'أخرى'};const bd=a.breakdown||{};const bdRows=Object.keys(bd).filter(k=>bd[k]!=null&&isFinite(Number(bd[k]))&&Number(bd[k])!==0).map(k=>row('السبب: '+(LBL[k]||k),bd[k])).join('');return `<div class="card list"><header><b>مطابقة أعمار ${who} مع الأستاذ</b></header>`+(docs!=null?row('مستندات',docs):'')+(a.unalloc!=null?row('غير مصنّف',a.unalloc):'')+(a.ledgerTotal!=null?row('رصيد الأستاذ',a.ledgerTotal):'')+bdRows+`</div>`};
function summary(){
const f=DASH.fin,mar=(f.sales&&gross!=null)?`<div class="under"><em>${(gross/f.sales*100).toFixed(1)}% هامش مجمل الربح</em></div>`:'';
const card=(t,v,ic,extra='')=>`<div class="card fin"><div class="top"><span>${t}</span><span class="chip">${icon(ic,13)}</span></div><div class="val">${money(v)}</div>${extra}</div>`;
return `<div class="card"><div class="cardhead">${icon('chart-line',16)}الملخص المالي لمالك الشركة<span class="pill">دورة الأرباح والخسائر الذكية</span></div><div class="flow">${card('إجمالي المبيعات',f.sales,'arrow-up-right')}${card('تكلفة البضاعة المباعة',f.cogs,'arrow-down-right')}${card('مجمل الربح',gross,'percent',mar)}${card('المصروفات التشغيلية',f.opex,'trending-down')}</div><div class="card net"><span class="mut">صافي الربح</span><b style="color:${net==null?'inherit':(net<0?'var(--red)':'var(--green)')}">${money(net)}</b></div></div>`;
}
const profit=()=>chartCard('هيكل الربحية','المبيعات والتكاليف ومصروفات التشغيل وصافي الربح.',barChart,{items:[['المبيعات',DASH.fin.sales],['التكلفة',DASH.fin.cogs],['مصروفات التشغيل',DASH.fin.opex],['صافي الربح',net]]},['المبلغ']);
const capital=()=>chartCard('رأس المال العامل','مقارنة أرصدة المدينين الحالية بالدائنين.',donut,{items:[['المدينون',DASH.receivables],['الدائنون',DASH.payables]]},['المدينون','الدائنون']);
function glBanner(){
  try{
    var D=(typeof DASH!=='undefined')?DASH:null; if(!D||!D.gl) return '';
    var g=D.gl; if(g.is_consistent===true) return '';
    var d=(g.difference==null)?'':(' — الفرق '+money(g.difference));
    return '<div class="card" style="border-color:#fca5a5;background:#fef2f2;color:#991b1b;padding:10px 12px;margin:0 0 10px"><b>الرقم مش متطابق مع الأستاذ</b><span style="margin-inline-start:8px">الأستاذ 4.001 = '+money(g.gl)+' · المستندات = '+money(g.documents)+d+'</span></div>';
  }catch(e){return ''}
}
const PANES={
overview:['نظرة عامة','chart-column',()=>{
const c=DASH.counts;
const quick=[['file-text','فاتورة جديدة','إنشاء فاتورة مبيعات'],['chart-line','عرض سعر جديد','إنشاء عرض سعر'],['receipt','سند جديد','تسجيل سند'],['shopping-cart','أمر شراء جديد','أمر شراء'],['users','العملاء','عرض العملاء']];
const ops=[['users','العملاء',c.customers,'سجلات أساسية'],['shopping-cart','الموردون',c.suppliers,'سجلات أساسية'],['box','الأصناف النشطة',c.items,'متاحة للمعاملات'],['file-text','مبيعات مسودة',c.draftSales,'تحتاج مراجعة أو اعتماد'],['shopping-cart','مشتريات مسودة',c.draftBuy,'تحتاج مراجعة أو اعتماد'],['box','طلبات المواد',c.materials,'طلب تشغيلي مفتوح']];
return `<div class="card hero"><div><p class="kicker">ابدأ من هنا</p><h3>أنشئ أعمالك اليومية</h3><p class="mut">افتح أكثر السجلات استخداماً دون مغادرة ملخص الأعمال.</p></div>${quick.map(([i,a,b])=>`<button class="quick" data-todo><span class="chip">${icon(i,13)}</span><span><b>${a}</b><small>${b}</small></span></button>`).join('')}</div>
${head('العمليات اليومية','حركة الأعمال','السجلات الحالية والأعمال التي تنتظر فريقك.')}
<div class="grid g6">${ops.map(([i,a,v,b])=>`<div class="card op"><div><span class="chip">${icon(i,12)}</span><span>${a}<b>${_pl(v)}</b></span></div><p>${b}</p></div>`).join('')}</div>
${summary()}
${glBanner()}
${kpis([['الإيرادات',money(DASH.fin.sales)],['ضريبة مستحقة',money(DASH.fin.vat)],['المصروفات',money(dashAdd(DASH.fin.cogs,DASH.fin.opex))],['صافي الدخل',money(net)],['أوامر بيع مفتوحة (عدد)',cnt(DASH.openOrders,'أمر بيع')],['المستحقات القائمة',money(DASH.receivables)],['الذمم الدائنة',money(DASH.payables)],['فواتير متأخرة',ovCount(DASH.overdueSales)],['مشتريات متأخرة',ovCount(DASH.overdueBuy)]])}
${reports()}
${chartCard('اتجاه الأعمال','حركة المبيعات والمشتريات خلال الفترة المحددة.',lineChart,{series:[{name:'الإيرادات',v:DASH.sales},{name:'الإنفاق',v:DASH.purchases}],labels:DASH.labels},['الإيرادات','الإنفاق'])}
<div class="grid g2">${profit()}${capital()}</div>
<div class="grid g2">${list('مبيعات متأخرة',DASH.overdueSales,'invoices')}${list('مشتريات متأخرة',DASH.overdueBuy,'purchase-invoices')}</div>`;
}],
sales:['المبيعات','chart-line',()=>`${head('ذكاء الأعمال','أداء المبيعات','تابع الإيرادات والمستحقات وفواتير المبيعات.')}
${glBanner()} ${kpis([['الإيرادات',money(DASH.fin.sales)],['ضريبة مستحقة',money(DASH.fin.vat)],['المستحقات القائمة',money(DASH.receivables)],['فواتير متأخرة',ovCount(DASH.overdueSales)],['أوامر بيع مفتوحة (عدد)',cnt(DASH.openOrders,'أمر بيع')]])}
${reports()}
${chartCard('اتجاه المبيعات','إيرادات فواتير المبيعات المعتمدة حسب الفترة.',lineChart,{series:[{name:'الإيرادات',v:DASH.sales}],labels:DASH.labels},['الإيرادات'])}
<div class="grid g2">${chartCard('أفضل العملاء','العملاء الأعلى تحقيقاً لإيرادات الفواتير.',barChart,{items:DASH.customers},['الإيرادات'])}${chartCard('المبيعات حسب مجموعة الصنف','توزيع إيرادات الفواتير على مجموعات المنتجات.',barChart,{items:DASH.salesGroups},['الإيرادات'])}</div>
<div class="grid g2">${aging('أعمار المدينين','أرصدة العملاء المستحقة حسب أيام التأخير.',DASH.aging.ar)}${agingRecon('arRecon','المدينين')}${chartCard('حالة أوامر البيع','الأوامر المعتمدة حسب حالة التنفيذ.',donut,{items:DASH.salesStatus},DASH.salesStatus.map(x=>x[0]))}</div>
${list('مبيعات متأخرة',DASH.overdueSales,'invoices')}`],
buy:['المشتريات','shopping-cart',()=>`${head('ذكاء الأعمال','أداء المشتريات','راقب الإنفاق والتزامات الموردين وفواتير المشتريات.')}
${kpis3([['المشتريات',money(dashSum(DASH.purchases))],['مشتريات متأخرة',ovCount(DASH.overdueBuy)],['الموردون',_pl(DASH.counts.suppliers)]])} ${paySplitCard()}
${reports()}
${chartCard('اتجاه المشتريات','إنفاق فواتير المشتريات المعتمدة حسب الفترة.',lineChart,{series:[{name:'الإنفاق',v:DASH.purchases}],labels:DASH.labels},['الإنفاق'])}
<div class="grid g2">${chartCard('أفضل الموردين','الموردون الأعلى من حيث إنفاق الفواتير.',barChart,{items:DASH.suppliers},['الإنفاق'])}${chartCard('الإنفاق حسب مجموعة الصنف','توزيع إنفاق المشتريات على مجموعات الأصناف.',barChart,{items:DASH.buyGroups},['الإنفاق'])}</div>
<div class="grid g2">${aging('أعمار الدائنين','أرصدة الموردين المستحقة حسب أيام التأخير.',DASH.aging.ap)}${agingRecon('apRecon','الدائنين')}${chartCard('حالة أوامر الشراء','الأوامر المعتمدة حسب حالة الاستلام والفوترة.',donut,{items:DASH.buyStatus},DASH.buyStatus.map(x=>x[0]))}</div> ${aging('التزامات أوامر شراء (قيمة)','قيمة أوامر الشراء اللي لسه ماوصلتش، موزعة حسب أيام التأخير عن الاستحقاق.',DASH.aging.po)}
${list('مشتريات متأخرة',DASH.overdueBuy,'purchase-invoices')}`],
fin:['المالية','landmark',()=>`${head('ذكاء الأعمال','الأداء المالي','افهم الربحية والإيرادات والمصروفات والتوازن بين المدينين والدائنين.')}
${summary()}${reports()}
${chartCard('حركة دفتر الأستاذ','حركة المدين والدائن خلال الفترة المحددة.',lineChart,{series:[{name:'مدين',v:DASH.debit},{name:'دائن',v:DASH.credit}],labels:DASH.labels},['مدين','دائن'])}
<div class="grid g2">${profit()}${capital()}</div>
<div class="grid g2">${chartCard('توزيع المصروفات','أكبر حسابات مصروفات التشغيل خلال الفترة.',barChart,{items:DASH.expenses},['المبلغ'])}${chartCard('أرصدة النقد والبنوك','أرصدة الحسابات النقدية والبنكية.',barChart,{items:DASH.cash},['الرصيد'])}</div>`],
stock:['المخزون','box',()=>{const s=DASH.stock;return `${head('ذكاء الأعمال','الرقابة على المخزون','راقب قيمة المخزون والأصناف المتاحة ومخاطر الحدود.')}
${kpis([['إجمالي قيمة المخزون',money(s.value)],['إجمالي الأصناف',_pl(s.items)],['أقل من حد الطلب',_pl(s.low)],['أصناف بدون مخزون',_pl(s.out)]])}
<div class="card">${`<div class="cardhead">تنبيهات المخزون</div>`}<div class="alerts" style="padding-top:14px"><div><b style="color:var(--ink)">${(s.low==null||s.out==null)?'لم يُسجَّل':s.low+s.out}</b>كل التنبيهات</div><div><b style="color:var(--red)">${_pl(s.out)}</b>حرج</div><div><b style="color:var(--amber)">${_pl(s.low)}</b>تحذير</div><div><b style="color:var(--blue)">لم يُسجَّل</b>معلومة</div></div></div>
${reports()}
${chartCard('حركة المخزون','الكميات الواردة والصادرة خلال الفترة المحددة.',lineChart,{series:[{name:'وارد',v:s.inQty},{name:'صادر',v:s.outQty}],unit:'',labels:DASH.labels},['وارد','صادر'])}
<div class="grid g2">${chartCard('قيمة المخزون حسب المستودع','أعلى قيم المخزون عبر المستودعات.',barChart,{items:s.warehouses},['قيمة المخزون'])}${chartCard('أعلى أصناف المخزون','الأصناف ذات أعلى قيمة مخزون حالية.',barChart,{items:s.top},['قيمة المخزون'])}</div>
${chartCard('قيمة المخزون حسب مجموعة الصنف','توزيع قيمة المخزون على مجموعات الأصناف.',barChart,{items:s.groups},['قيمة المخزون'])}`}]
};

$$('[data-var]').forEach(e=>{e.textContent=''});
function select(b){
$$('#nav .on,#nav .current,#nav .parent').forEach(x=>{x.classList.remove('on','current','parent');x.removeAttribute('aria-current')});
const home=b.hasAttribute('data-home'), sub=b.closest('.sub');
b.classList.add(home?'on':'current');b.setAttribute('aria-current','page');
if(sub)sub.previousElementSibling.classList.add('parent');
const name=(b.querySelector('span')||b).firstChild.textContent;
const section=sub?sub.previousElementSibling.title:'';
$('header h1').textContent=section?`${section} / ${name}`:name;
$('#home').hidden=!home;$('#screen').hidden=home;
if(!home)$('#screen').innerHTML=`<div class="card blank"><h3>${name}</h3><p>هذه الشاشة لم تُبنَ بعد</p></div>`;
$('#scroll').scrollTop=0;app.classList.remove('drawer');
closePop();closeModal();
/* v1492: «لوحة التحكم» فى السايدبار = اللوحة الرئيسية دايمًا.
   قبل كده كانت بتتحل بالاسم، وفيه بند تانى اسمه «لوحة التحكم» فى إدارة العملاء (crm-dashboard)
   فكانت بتفتح لوحة العملاء بدل الرئيسية. */
if(home){
 try{ window.__lastRoute='overview'; try{localStorage.setItem('erp.lastRoute','overview')}catch(_){}; try{ if(String(location.hash||'')!=='#overview')history.replaceState(null,'','#overview') }catch(_){} }catch(_){}
 try{ show('overview') }catch(e){try{window.__swallow&&window.__swallow('L1492home',e)}catch(_){}}
 return;
}
const nameFull=(b.textContent||'').trim();
const cands=[name,nameFull,nameFull.replace(/\s*قريبًا\s*$/,'').trim(),name.replace(/\s+/g,' ')];
const tbl=ROUTES2[section]||{};
let route=null;
/* v1487: المصدر الواحد الأول، وبعده جدول القسم، وبعده الخرايط القديمة */
try{if(window.ROUTES_ONE&&window.ROUTES_ONE[name])route=window.ROUTES_ONE[name]}catch(e){try{window.__swallow&&window.__swallow('L1487sel',e)}catch(_){}}
if(!route)for(const c of cands){if(c&&tbl[c]){route=tbl[c];break}}
if(!route)route=(section==='المبيعات'?MENU_ROUTES[name]:section==='المشتريات'?BUY_ROUTES[name]:null);
if(route)openRoute(route);
}
const still=matchMedia('(prefers-reduced-motion:reduce)');
const seen=new IntersectionObserver(list=>list.forEach(e=>{
if(!e.isIntersecting)return;
const el=e.target;seen.unobserve(el);el.classList.replace('wait','play');
setTimeout(()=>el.classList.remove('play'),1600);
}),{threshold:.35});
function countUp(root){
if(still.matches)return;
root.querySelectorAll('.val bdi,.kpi bdi,.net bdi,.op b').forEach(el=>{
const text=el.textContent,end=parseFloat(text.replace(/,/g,'')),dec=text.includes('.')?2:0,t0=performance.now();
if(!isFinite(end))return;
const step=t=>{
if(!el.isConnected)return;
const k=Math.min(1,(t-t0)/800);
el.textContent=k<1?(end*(1-(1-k)**3)).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec}):text;
if(k<1)requestAnimationFrame(step); }; requestAnimationFrame(step); }); } let current='overview'; const EMPTYPLOT='<div style="display:grid;place-items:center;height:100%;font-size:12.5px;opacity:.6">لا توجد بيانات للفترة المحددة</div>';
function chartHasData(fn,o){
if(!o)return false;
if(fn===lineChart){const s=o.series||[];return s.some(x=>x&&x.v&&x.v.some(v=>Number(v)!==0))}
const it=(o.items||[]).filter(x=>x&&isFinite(Number(x[1])));
if(!it.length)return false;
if(fn===donut)return it.some(x=>Number(x[1])>0);
return it.some(x=>Number(x[1])!==0);
}
const draw=()=>$$('[data-chart]').forEach(el=>{
const rec=charts[el.dataset.chart];if(!rec)return;
const fn=rec[0],o=rec[1];
if(!el.clientWidth)return;
if(!chartHasData(fn,o)){el.classList.remove('wait');el.innerHTML=EMPTYPLOT;return}
try{fn(el,o)}catch(e){el.classList.remove('wait');el.innerHTML=EMPTYPLOT}
});
function show(key){
current=key;charts=[];$('#tip').hidden=true;
$('#pane').innerHTML=PANES[key][2]();
$$('.tab').forEach(t=>{const on=t.dataset.tab===key;t.classList.toggle('on',on);t.setAttribute('aria-selected',on)});
draw();countUp($('#pane'));
seen.disconnect();$$('.plot').forEach(el=>seen.observe(el));
/* v168: تشغيل أنيميشن سيف (reveal/grow/sweep) على الرسومات اللي بترسم بعد التحميل */
setTimeout(()=>{$$('.plot.wait').forEach(el=>{if(!el.querySelector('svg'))return;el.classList.replace('wait','play');setTimeout(()=>el.classList.remove('play'),1600)})},260);
}
const soon='<em>قريبًا</em>', label=s=>s.replace('*','')+(s.endsWith('*')?soon:'');
$('#nav').innerHTML=`<button class="item on" data-home>${icon('layout-dashboard')}<span>لوحة التحكم</span></button>`+MENU.map(([ic,name,sub])=>
`<button class="item" ${sub?'aria-expanded="false"':'data-todo'} title="${name.replace('*','')}">${icon(ic)}<span>${label(name)}</span>${sub?icon('chevron-left',11,'chev'):''}</button>`+
(sub?`<div class="sub"><div>${sub.split('|').map(s=>`<button data-todo>${label(s)}</button>`).join('')}</div></div>`:'')).join('');
$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon,15));
$('#tabs').innerHTML=Object.entries(PANES).map(([k,[n,i]])=>`<button class="tab" role="tab" data-tab="${k}"><span class="chip" style="width:21px;height:21px">${icon(i,13)}</span>${n}</button>`).join('');
let toastTimer;
var __tLastMsg='',__tLastAt=0;function __tStem(m){try{return String(m).split(/[:·—(\[]/)[0].replace(/\s+/g,' ').trim()}catch(e){return String(m)}}
function toast(msg){const t=$('#toast');const m=String(msg==null?'':msg);const now=Date.now();
 /* v1456: توست واحد للخطأ — لو شبكة الأمان (v1056) طلّعت نفس نص الخطأ قبل كده، الشاشة متكررهوش.
    توستات النجاح مش بتتأثر (نصها مش فيه نص الخطأ). */
 try{var _le=window.__lastErrToast;if(_le&&m&&(Date.now()-_le.at)<3000&&String(m).indexOf(String(_le.m))>=0&&String(m)!==String(_le.m)){return}}catch(_){}
 /* v1458: بعد رفض تحقق محلى، الرسالة تحت الحقل — مفيش توست تانى لنفس السبب */
 try{ if(window.__v1457validationAt&&(Date.now()-window.__v1457validationAt)<2500&&/رقم الموبايل|رقم غير صحيح|موبايل/.test(m))return }catch(_){}
 /* v1084: تسجيل من بينادى التوست ومن فين — عشان نعرف مين بيطبع المكرر */
 try{(window.__toastLog=window.__toastLog||[]).push({m:m,st:String(new Error().stack||'').split('\n').slice(1,4).join(' | '),at:Date.now()});if(window.__toastLog.length>80)window.__toastLog.splice(0,40)}catch(_){}
 try{var _v6=document.getElementById('v676toast');if(_v6&&_v6.style&&_v6.style.display==='block'&&String(_v6.textContent||'').trim()){(window.__toastLog=window.__toastLog||[]).push({m:m,st:'SECOND-TOAST-#v676toast VISIBLE',at:Date.now()})}}catch(_){}
 if(m){const dt=now-__tLastAt,a=__tStem(m),b=__tStem(__tLastMsg);
  if(dt<3000&&(m===__tLastMsg||a===b))return;
  if(dt<3000&&(m.indexOf(__tLastMsg)===0||__tLastMsg.indexOf(m)===0))return; /* v1078: «اتسجل الحضور» ⊂ «اتسجل الحضور (إجازة)» */
  if(dt<1200&&m.indexOf('خطأ')===0&&__tLastMsg.indexOf('خطأ')===0)return;}
 __tLastMsg=m;__tLastAt=now;
 t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);
 /* v1459: توست النجاح يفضل 4.2 ثانية — 2 ثانية كانت بتخلص قبل ما حد يقراها أو يقيسها */
 var _dur=/اتحفظ|اتضاف|اتضافت|تمت إضافة|اتسجل|اتعمل|تم الحفظ|نجح/.test(m)?4200:2000;
 toastTimer=setTimeout(()=>{t.hidden=true;try{t.textContent=''}catch(_){}},_dur)}
const app=$('#app'), narrow=matchMedia('(max-width:760px)');
document.addEventListener('click',e=>{
const tip=e.target.closest('[data-tip]'); if(!tip)$('#tip').hidden=true;
if(e.target.id==='shade')return app.classList.remove('drawer');
const b=e.target.closest('button'); if(!b)return;
if(b.closest('#screen'))return;
if(b.closest('.over'))return; 
if(b.id==='toggle')return narrow.matches?app.classList.remove('drawer'):app.classList.toggle('mini');
if(b.id==='menuBtn')return app.classList.toggle('drawer');
if(b.dataset.tab)return show(b.dataset.tab);
if(b.hasAttribute('aria-expanded')){
const open=app.classList.contains('mini')&&!narrow.matches ? true : b.getAttribute('aria-expanded')!=='true';
app.classList.remove('mini');
/* v1486: قسم واحد مفتوح بس — الأقسام التانية بتتقفل قبل ما يتفتح ده،
   عشان القايمة متطولش ويتداس على بند قسم تانى بالغلط (زي ما حصل فى جولة المتصفح). */
try{$$('#nav [aria-expanded="true"]').forEach(function(x){if(x!==b)x.setAttribute('aria-expanded','false')})}catch(e){try{window.__swallow&&window.__swallow('L1486a',e)}catch(_){}}
b.setAttribute('aria-expanded',open);
/* v1654: فتح القسم كان بيقف هنا ومابيوصلش للعنصر الفرعى — فالضغطة على اسم الموديول
   مكانت بتفتح أى شاشة. لما القسم يتفتح، بندوس أول عنصر فرعى فيه عشان ياخد نفس المسار. */
try{
 if(open){
  var _sub=b.nextElementSibling;
  var _first=_sub&&_sub.querySelector?_sub.querySelector('button'):null;
  /* v1655: select() بتحل المسار من ROUTES2 وتنادي openRoute مباشرة —
     مش محتاجة الزرار يكون ظاهر ولا الحدث يعدّى على مستمعين. click() كانت بتفشل
     لما القسم لسه مقفول. */
  if(_first){
   /* v1656: select فورًا جوه التوسيع كانت بتضيع — بنأجلها فريم عشان الرسم يكتمل،
      وبنسجّل كل خطوة عشان لو فشلت نعرف السبب من الكونسول. */
   try{ console.log('[nav] open=',open,'first=',String(_first.textContent||'').trim(),'route=',(typeof ROUTE!=='undefined'?ROUTE:'?')) }catch(e){}
   setTimeout(function(){
    try{
     console.log('[nav] firing select, before route=',(typeof ROUTE!=='undefined'?ROUTE:'?'));
     select(_first);
     console.log('[nav] after select, route=',(typeof ROUTE!=='undefined'?ROUTE:'?'));
    }catch(e){ try{ console.log('[nav] THREW',(e&&e.message)||e) }catch(_){} }
    try{ b.setAttribute('aria-expanded','true') }catch(e){}
   },0);
  }
 }
}catch(e){try{window.__swallow&&window.__swallow('L1654',e)}catch(_){}}
return;
}
if(b.hasAttribute('data-home')){select(b);return show('overview')}
if(b.closest('#nav'))return select(b);
if(b.parentElement&&b.parentElement.id==='seg'){$$('#seg button').forEach(x=>x.classList.toggle('on',x===b));return}
if(b.closest('#lgw'))return;
if(document.querySelector('#screen .card.blank')) toast('هذه الشاشة لم تُبنَ بعد');
});
function showTip(e){
const t=e.target.closest?.('[data-tip],[data-tiptitle]'),tip=$('#tip'); if(!t){tip.hidden=true;return}
/* v1279: أى نص جوه data-tiptitle/data-tipsub جاي من الداتابيز ⇒ textContent، ممنوع innerHTML. */
if(t.hasAttribute('data-tiptitle')){
  tip.textContent='';
  const bt=document.createElement('b'); bt.textContent=t.getAttribute('data-tiptitle')||''; tip.appendChild(bt);
  const sub=t.getAttribute('data-tipsub');
  if(sub!=null){ String(sub).split('\n').forEach(function(line){ tip.appendChild(document.createElement('br')); tip.appendChild(document.createTextNode(line)) }) }
}else{
  tip.innerHTML=t.dataset.tip;
}
tip.hidden=false;
tip.style.left=Math.max(6,Math.min(e.clientX+12,innerWidth-tip.offsetWidth-6))+'px';
tip.style.top=Math.max(6,e.clientY-tip.offsetHeight-10)+'px';
}
document.addEventListener('pointermove',showTip);
document.addEventListener('pointerdown',showTip);
$('#scroll').addEventListener('scroll',()=>$('#tip').hidden=true,{passive:true});
let lastW=0,timer;
new ResizeObserver(([r])=>{const w=Math.round(r.contentRect.width);if(w===lastW)return;lastW=w;clearTimeout(timer);timer=setTimeout(draw,120)}).observe($('#pane'));
var __bootDraw=function(){try{show(current)}catch(e){try{window.__swallow&&window.__swallow('L348',e)}catch(_){}}try{draw()}catch(e){try{window.__swallow&&window.__swallow('L348',e)}catch(_){}}};
if(window.requestAnimationFrame){requestAnimationFrame(function(){requestAnimationFrame(__bootDraw)})}else{setTimeout(__bootDraw,0)}
document.fonts.ready.then(draw);

;

const egp=v=>`<bdi dir="ltr">${v.toLocaleString('en-US',{minimumFractionDigits:2})}</bdi>`+'\u00A0'+'<span dir="rtl" style="unicode-bidi:isolate">ج.م</span>';
const tg=(t,c='')=>`<span class="tag2 ${c}">${t}</span>`;
const STATUS={'غير مسدد':'orange','متأخر السداد':'red','مرتجع':'red','فاتورة مرتجعة':'orange','مدفوعة':'green','مكتمل':'green','مطلوبة':'blue','مفوتر جزئياً':'','مسودة':'orange','مفعّل':'green','معتمد':'green'};
const st=s=>tg(s,STATUS[s]);
const names=[];
const cust=n=>`${n}<small><bdi dir="ltr">+2010000000${String(n.length).padStart(2,'0')}</bdi></small>`;
const LISTS={
customers:{t:'العملاء',add:'عميل جديد',addTo:'customers/new',io:1,pills:['تجاري','فردي','غير ربحي','حكومي'],pillCol:7,
stats:[['users','violet','لم يُسجَّل','إجمالي العملاء'],['circle-check','green','لم يُسجَّل','العملاء النشطون'],['building-2','blue','لم يُسجَّل','عملاء الشركات'],['user-check','orange','لم يُسجَّل','العملاء الأفراد']],
cols:[['رقم العميل',190],['اسم الشركة',170],['اسم المالك',130],['المجموعة',120],['رقم الموبايل',140],['البريد الإلكتروني',170],['قناة البيع',100],['النوع',90]],
rows:()=>[]},
quotations:{t:'عروض الأسعار',add:'عرض سعر جديد',io:1,date:1,pills:['مسودة','مفتوح','مطلوبة','مفقودة','ملغي'],pillCol:2,
stats:[['banknote','violet','لم يُسجَّل','الإجمالي'],['clock','orange','لم يُسجَّل','مفتوح'],['shopping-cart','green','لم يُسجَّل','مطلوبة'],['circle-x','red','لم يُسجَّل','مفقودة']],
cols:[['رقم العرض',170],['العميل',170],['الحالة',110],['التاريخ',130],['صالح حتى',130],['المبلغ',130]],
rows:()=>[]},
orders:{t:'أوامر البيع',add:'أمر بيع جديد',io:1,date:1,pills:['مسودة','للتسليم والفوترة','للفوترة','للتسليم','مكتمل','ملغي'],pillCol:2,
stats:[['banknote','violet','لم يُسجَّل','الإجمالي'],['package','orange','لم يُسجَّل','للتسليم'],['file-text','red','لم يُسجَّل','للفوترة'],['circle-check','green','لم يُسجَّل','مكتمل']],
cols:[['رقم الطلب',170],['العميل',160],['الحالة',140],['قناة البيع',120],['التاريخ',130],['تاريخ التسليم',130],['المبلغ',120],['نسبة التسليم',100],['نسبة الفوترة',100]],
rows:()=>[]},
'delivery-notes':{t:'إذونات التسليم',add:'جديد',io:1,date:1,pills:['مسودة','للفوترة','مكتمل','ملغي','مرتجع'],pillCol:2,open:'delivery-notes/view',
stats:[['banknote','violet','لم يُسجَّل','إجمالي التسليمات'],['file-text','orange','لم يُسجَّل','للفوترة'],['circle-check','green','لم يُسجَّل','مكتملة'],['rotate-ccw','red','لم يُسجَّل','مرتجعات']],
cols:[['الاسم',180],['العميل',170],['الحالة',120],['قناة البيع',100],['التاريخ',130],['الإجمالي',130],['نسبة الفوترة',100]],
rows:()=>[]},
invoices:{t:'فواتير المبيعات',add:'فاتورة جديدة',onAdd:function(){try{if(typeof window.__openInvoiceForm==='function'){window.__openInvoiceForm();return}throw new Error('مودال الفاتورة مش محمّل');}catch(e){try{toast('مش قادر أفتح فاتورة جديدة: '+String((e&&e.message)||e))}catch(x){console.warn('[v701] add toast',x)}console.error('[v701] add',e)}},date:1,pills:['مسودة','غير مسدد','متأخر السداد','مسدد جزئياً','مدفوعة','ملغي','نقطة بيع'],pillCol:2,bulk:1,
stats:[['banknote','violet','لم يُسجَّل','إجمالي الإيرادات'],['file-text','orange','لم يُسجَّل','مسودة'],['circle-alert','red','لم يُسجَّل','مفتوحة'],['circle-check','green','لم يُسجَّل','المحصل'],['rotate-ccw','red','لم يُسجَّل','المرتجع']],
cols:[['رقم الفاتورة',180],['العميل',170],['الحالة',120],['قناة البيع',100],['التاريخ',130],['تاريخ الاستحقاق',130],['المبلغ',130],['المتبقي',120]],
rows:()=>[]
.map(([n,c,s,v],i)=>[`ACC-SINV-2026-${String(n).padStart(5,'0')}`,names[c],st(s),tg('يدوي'),`${7-i%6} ديسمبر 2026`,`${15+i} ديسمبر 2026`,v<0?`<span style="color:var(--red)">${egp(v)}</span>`:egp(v),egp(Math.max(0,v))])},
'credit-notes':{t:'إشعارات دائنة',date:1,pills:['مسودة','مرتجع','فاتورة مرتجعة','ملغي'],pillCol:3,
stats:[['banknote','violet','لم يُسجَّل','إجمالي الإشعارات الدائنة'],['file-text','orange','لم يُسجَّل','مسودة'],['circle-check','green','لم يُسجَّل','معتمد']],
cols:[['رقم الفاتورة',180],['العميل',170],['مرتجع مقابل',170],['الحالة',100],['التاريخ',130],['المبلغ',130]],
rows:()=>[]},
'sales-persons':{t:'مناديب المبيعات',add:'تعيين موظف كمندوب',modal:'assign',extra:['فحص بيانات المناديب','check'],io:1,pills:['مفعّل','معطل'],
stats:[['users','violet','لم يُسجَّل','إجمالي مناديب المبيعات'],['circle-check','green','لم يُسجَّل','مفعّل'],['user-check','blue','لم يُسجَّل','فردي'],['users','','لم يُسجَّل','فرق / مجموعات']],
cols:[['المندوب',220],['الفريق',160],['الهاتف',140],['العمولة',120],['مفعّل',100]],rows:()=>[]},
'customer-groups':{t:'مجموعات العملاء',master:1,add:'مجموعة عملاء جديدة',
cols:[['المعرف',200],['الاسم',200],['مجموعة',100],['قائمة الأسعار الافتراضية',200]],
rows:()=>[].map(([a,b,g])=>[a,b,g?'✓':'○',''])},
territories:{t:'مناطق المبيعات',master:1,add:'منطقة جديدة',cols:[['المعرف',200],['الاسم',220],['مجموعة',100],['المنطقة الأم',200]],
rows:()=>[]},
'payment-term-rules':{t:'قواعد شروط الدفع',master:1,add:'شرط دفع جديد',cols:[['المعرف',130],['اسم / رمز شرط الدفع',180],['نسبة الفاتورة',110],['أيام الائتمان',110],['أشهر الائتمان',110],['الوصف',220]],
rows:()=>[]},
'loyalty-programs':{t:'برامج الولاء',master:1,add:'برنامج ولاء جديد',addTo:'loyalty-programs/new',cols:[['المعرف',160],['المعرّف',150],['اسم البرنامج',170],['نوع البرنامج',140],['من تاريخ',120],['إلى تاريخ',120]],rows:()=>[]}
};
const ROUTES2={},CFG2={};
/* v1487: مصدر واحد لهدف كل بند فى القايمة. MENU_ROUTES · BUY_ROUTES · NAV186 · NAV (اتشال) · MAP بقوا كلهم عليه. */
window.ROUTES_ONE={"العملاء":"customers","فواتير المبيعات":"invoices","عروض الأسعار":"quotations","أوامر البيع":"orders","إذونات التسليم":"delivery-notes","إشعارات دائنة":"credit-notes","فاتورة نقدية":"cash-invoice","فرق المبيعات":"sales-teams","مصروفات المناديب":"rep-expenses","إعدادات المبيعات":"settings","الموردون":"suppliers","أوامر الشراء":"purchase-orders","إذونات الاستلام":"receipts","فواتير المشتريات":"purchase-invoices","إشعارات مدينة":"debit-notes","مصروفات نقدية":"cash-expense","الأصناف":"items","المستودعات":"warehouses","الجرد":"stock-count","طلبات المواد":"material-request-new","شاشة البيع":"pos-screen","فتح نقطة البيع":"pos-opening","إقفال نقطة البيع":"pos-closing","إعدادات نقاط البيع":"pos-config","أرصدة أول المدة":"opening-balances","سندات القبض والصرف":"payment-new","الحسابات البنكية والخزائن":"bank-accounts","المستفيدون":"beneficiaries","أوامر الدفع":"payment-orders","التسوية البنكية":"bank-recon","تسوية المدفوعات":"payment-recon","حقوق الملكية وتوزيع الأرباح":"equity-dist","قيود اليومية":"journal-entries","شجرة الحسابات":"chart-of-accounts","مراكز التكلفة":"cost-centers","إعدادات الحسابات":"acc-settings","إعدادات المالية":"acc-settings","إعدادات المحاسبة":"acc-settings","التقارير":"reports","خطابات المطالبة":"dunning","الأذون المخزنية":"stock-entries","تسوية المخزون":"reconciliation","عهد الموظفين":"employee-custody","الأسطول":"fleet","السائقين":"driver-new","الموظفون":"employee-new","المسميات الوظيفية":"job-titles","تكلفة الصنف":"item-cost","المشاريع":"project-new","الأصول":"asset-new","بدء التشغيل":"wo-new","أوامر التشغيل":"work-orders","منصة ورشة العمل":"workshop","قائمة المواد":"bom","بطاقات العمل":"job-cards","إعدادات التصنيع":"mfg-config","الإجازات والحضور":"leave-hub","مسيرات الرواتب":"salary-slips","طلبات الموظفين":"emp-requests","إعدادات الموارد البشرية":"hr-config","الأقسام":"departments","المهام":"task-new","مراحل المشاريع":"project-milestones","سجلات الوقت":"timesheets","الميزانيات":"budgets","إعدادات المشاريع":"prj-config","حركة الأصول":"asset-moves","إصلاحات الأصول":"asset-repairs","رسملة الأصول":"asset-cap","إعدادات الأصول":"assets-config","صيانة الأصول":"asset-maint","لوحة التحكم":"crm-dashboard","العملاء المحتملين":"leads","الصفقات":"deals","جهات الاتصال":"contacts","الحسابات":"accounts","المهام والأنشطة":"crm-tasks","إعدادات إدارة العملاء":"crm-settings","العناوين":"addresses","الدول والمدن":"countries","فواتير نقاط البيع":"pos-invoices","دمج الفواتير":"pos-merge","رصيد افتتاحي للمخزون":"opening-inventory","تحميل المندوب":"driver-load","تسوية عهدة المندوبين":"custody-settle","السيريالات":"serials","التشغيلات":"lots","تنبيهات المخزون":"stock-alerts","إعدادات المخزون":"inv-config","تسليم نقدية المناديب":"custody-cash","إلغاء التسوية":"settlement-cancel","صرف الرواتب":"payroll","الخصومات والجزاءات":"deductions","المتقدمون":"applicants","عروض العمل":"offers","التعيين":"onboarding","قوالب تهيئة الموظفين":"onboarding-tpl","التنقلات":"transfers","الترقيات":"promotions","العمل الإضافي":"overtime-new","تعيين الورديات":"shift-assignments","جداول العمل":"work-schedules","شرائح المكافأة":"gratuity-slabs","تسجيل التدريب":"course-enrollments","إنهاء الخدمة":"exits","التقييمات":"appraisals","الدورات التدريبية":"trainings","مراكز العمل":"workstations","أوامر التشغيل المرحلية":"prod-orders","خطط الإنتاج":"prod-plans","جداول الصيانة":"maint-sched","سجلات الصيانة":"maint-logs","أوامر إعادة التصنيع":"rework","سجلات التوقف":"downtime","أعضاء الفريق":"crm-team","الملاحظات":"crm-notes","سجل المكالمات":"crm-calls","التقويم":"crm-calendar","المركبات":"vehicles","رحلات التوصيل":"trip-new","تحميل مخزون المركبة":"veh-stock-load","تسوية الناقل":"carrier-settle","تعديل قيمة الأصول":"asset-reval","المواقع":"locations","الناقلون":"carriers","مواعيد النسخ الاحتياطي":"backup-settings","المفاتيح السرية":"secret-settings","اعتماد الإجازات":"leave-approve","ضبط المصنع":"company-reset","التهيئة الأولى":"first-setup","مناديب المبيعات":"sales-persons","مرتجعات المشتريات":"purchase-returns","إعدادات المشتريات":"buy-config","مرتجع نقطة البيع":"pos-return","الفروع":"branches","قنوات البيع":"sales-channels","مكونات الرواتب":"salary-components","هياكل الرواتب":"salary-structures","إعدادات الفاتورة":"doc-design","تصميم الفاتورة":"doc-design","ميزان المراجعة":"report-trial-balance","الميزانية العمومية":"report-balance-sheet","قائمة الدخل":"report-income","سجل المبيعات":"report-sales","مواعيد العمل":"hr-work-schedules","تعيين المناوبات":"hr-shift-assignments","العطلات الرسمية":"hr-holidays","مكافأة نهاية الخدمة":"hr-gratuity-slabs","قوائم العملاء":"crm-lookups","قطاعات العملاء":"crm-lookups","مصادر العملاء":"crm-lookups","أسباب الخسارة":"crm-lookups","مراحل الحسابات":"crm-lookups","مراحل الفرص":"crm-lookups","مراحل الحساب":"crm-lookups","مصادر العملاء المحتملين":"crm-lookups","القطاعات":"crm-lookups","مسارات الموافقات":"approval-workflows","معايير الجودة":"qm-parameters","عدم المطابقة":"qm-non-conformances","إجراءات الجودة":"qm-actions","تعيينات الرواتب":"salary-assignments","إنشاء عهدة موظف":"employee-custodies","سطور هياكل الرواتب":"salary-structure-lines","الفترات المحاسبية":"accounting-periods","بيانات رئيسية":"master-data","الإعدادات المتقدمة":"advanced-settings","التصنيع":"work-orders","الموارد البشرية":"employees","الربط مع المتاجر":"stores","الجودة":"quality"};
window.__rOne=function(m){try{for(var k in m){if(m[k]&&!(k in window.ROUTES_ONE))window.ROUTES_ONE[k]=m[k]}}catch(e){try{window.__swallow&&window.__swallow('L1487one',e)}catch(_){}}return window.ROUTES_ONE};

/* v1490: الأب الصح لشاشات الأقسام اللى بتتحوّل — مش «المبيعات» */
(function(){
 var S={'work-orders':'التصنيع','employees':'الموارد البشرية','stores':'الربط مع المتاجر'};
 function go(){
  try{
   for(var k in S){
    try{ if(typeof PAGES!=='undefined'&&PAGES&&PAGES[k])PAGES[k].sec=S[k] }catch(_){}
    try{ if(typeof LISTS!=='undefined'&&LISTS&&LISTS[k])LISTS[k].sec=S[k] }catch(_){}
   }
  }catch(e){try{window.__swallow&&window.__swallow('L1490sec',e)}catch(_){}}
 }
 go();setTimeout(go,800);setTimeout(go,2500);setTimeout(go,6000);
})();

/* v1489: أسماء أقسام مش لوحات — بتتحوّل للقايمة الصح قبل أى رسم، فمفيش «شاشة غير مبنية» */
(function(){
 var M={'manufacturing':'work-orders','manufacturing-dashboard':'work-orders','hr-dashboard':'employees','store-integration':'stores'};
 function wrap(){var _o=window.openRoute;if(typeof _o!=='function')return false;if(_o.__v1489)return true;
  window.openRoute=function(r,t){try{if(M[String(r)])r=M[String(r)]}catch(e){}return _o.call(this,r,t)};try{window.openRoute.__v1489=1}catch(e){}return true}
 if(!wrap()){var n=0;(function b(){if(wrap()||++n>40)return;setTimeout(b,250)})()}
})();
const MENU_ROUTES=window.ROUTES_ONE;/* v1487: alias للمصدر الواحد */
const scr=()=>$('#screen');
const NOT_SEEN='الشاشة دي لسه مش مبنية';
const btn=(label,ic,cls='',attr='')=>`<button class="b ${cls}" ${attr}>${ic?icon(ic,13):''}${label}</button>`;
const empty=(t='لا توجد سجلات',d='جرّب تعديل الفلاتر أو إنشاء سجل جديد.')=>`<div class="empty2"><span class="chip">${icon('inbox',18)}</span><b>${t}</b>${d}</div>`;
const field=(label,ctl,req)=>{
return `<div class="field2" ${req?'data-req':''}><label>${label}${req?' *':''}</label>${ctl}<span class="err">هذا الحقل مطلوب</span></div>`;
};
const input=(ph='',val='',extra='',type='')=>`<input class="ctl"${type?` type="${type}" autocomplete="new-password"`:''} placeholder="${ph}" value="${val}" ${extra}>`;
function pwinput(ph='',val='',extra=''){return input(ph,val,extra,'password')}
const select2=(opts,ph='اختر...')=>`<select class="ctl"><option value="">${ph}</option>${opts.map((o,i)=>`<option ${o.startsWith('*')?'selected':''}>${o.replace('*','')}</option>`).join('')}</select>`;
const sw=(t,on)=>`<label class="sw"><input type="checkbox" ${on?'checked':''}>${t}</label>`;
const ck=(t,on)=>`<label class="ckl"><input type="checkbox" ${on?'checked':''}>${t}</label>`;
const phone=req=>`<div class="phone"><span>🇪🇬 +20</span>${input('10xxxxxxxx','','inputmode="tel"')}</div>`;
function closePop(){$('.pop')?.remove()}

/* v167: تصدير الدالتين للـglobal، script تاني بيناديهم، وv166 كان بيعمل ReferenceError ويمنع فتح القوائم */
window.closePop=closePop;
function popover(anchor,html,cls=''){
const same=$('.pop')?._a===anchor;closePop();if(same)return;
const p=document.createElement('div');p.className='pop '+cls;p.innerHTML=html;p._a=anchor;document.body.append(p);
const r=anchor.getBoundingClientRect();
p.style.left=Math.max(8,Math.min(r.left,innerWidth-p.offsetWidth-8))+'px';
p.style.top=Math.max(8,Math.min(r.bottom+6,innerHeight-p.offsetHeight-8))+'px';
return p;
}
function closeModal(){var _l=document.querySelectorAll('.over');if(_l.length)_l[_l.length-1].remove()}
window.closeModal=closeModal;
function modal(title,body,ok,cb){
closeModal();
const o=document.createElement('div');o.className='over';
o.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="${window.__esc(title)}"><header><h4>${window.__esc(title)}</h4><button data-x aria-label="إغلاق">${icon('x')}</button></header><div class="mb">${body}</div>${ok?`<div class="mf">${btn(ok,'save','p','data-ok')}${btn('إلغاء','','','data-x')}</div>`:''}</div>`;
document.body.append(o);
try{window.__regModal&&window.__regModal(o,function(){try{o.remove()}catch(e){}})}catch(e){}
o.addEventListener('click',e=>{
e.stopPropagation();
if(e.target===o||e.target.closest('[data-x]'))return o.remove();
if(e.target.closest('[data-ok]')&&validate(o)){try{if(typeof cb==='function'){cb()}}finally{o.remove()}}
});
}
/* v1713: تعليم طبقات المودالات (اللي بتغطي الشاشة كلها) بكلاس scrim-blur بدل مطابقة نص style.
   الشرط: position:fixed + بتغطي الشاشة تقريبًا + خلفيتها داكنة شبه شفافة. البادجات والشرائح
   صغيرة فمش بتتحقق فيها الشروط. */
(function(){
 if(window.__v1713scrim)return; window.__v1713scrim=1;
 function tag(el){
  try{
   if(!el||el.nodeType!==1||el.classList&&el.classList.contains('scrim-blur'))return;
   var cs=getComputedStyle(el);
   if(cs.position!=='fixed')return;
   var r=el.getBoundingClientRect();
   if(r.width<innerWidth*0.9||r.height<innerHeight*0.9)return;
   var bg=String(cs.backgroundColor||'');
   var m=bg.match(/rgba?\(([^)]+)\)/);
   if(!m)return;
   var p=m[1].split(',').map(function(x){return parseFloat(x)});
   var a=p.length>3?p[3]:1;
   if(a>=0.9||a<=0)return;
   var lum=(0.299*p[0]+0.587*p[1]+0.114*p[2]);
   if(lum>120)return;
   el.classList.add('scrim-blur');
  }catch(e){}
 }
 function scan(){ try{ var all=document.querySelectorAll('div,section'); for(var i=0;i<all.length;i++)tag(all[i]) }catch(e){} }
 try{ new MutationObserver(function(muts){ for(var i=0;i<muts.length;i++){ var ad=muts[i].addedNodes; for(var j=0;j<ad.length;j++){ var n=ad[j]; if(n&&n.nodeType===1){ tag(n); var kids=n.querySelectorAll?n.querySelectorAll('div,section'):[]; for(var k=0;k<kids.length;k++)tag(kids[k]); } } } }).observe(document.body,{childList:true,subtree:true}) }catch(e){}
 setTimeout(scan,600); setTimeout(scan,2000);
})();
function validate(root){
/* v1121: كل مسار بيرجع رسالة — مفيش فشل صامت، ومفيش استثناء بياكل الزرار */
try{
 if(!root){ toast('الشاشة مش محمّلة — أعد فتحها'); return false }
 let ok=true; const missing=[];
 root.querySelectorAll('[data-req]').forEach(f=>{
  if(f.offsetParent===null)return;
  const ctl=f.querySelector('input,select,textarea');
  if(!ctl)return;
  const v=String(ctl.value==null?'':ctl.value).trim();
  f.classList.toggle('bad',!v);
  if(!v){ ok=false; const l=(f.querySelector('label')?.textContent||'').replace('*','').trim(); if(l)missing.push(l) }
 });
 if(!ok){
  const lbl=missing.length?missing[0]:'';
  toast(lbl?`حقل «${lbl}» مطلوب`:'أكمل الحقول المطلوبة');
  try{ root.querySelector('.bad')?.scrollIntoView({block:'center',behavior:'smooth'}) }catch(_){}
 }
 return ok;
}catch(e){ toast('مقدرناش نتحقق من الحقول: '+String((e&&e.message)||e||'')); return false }
}
const MODALS={
assign:()=>modal('تعيين موظف كمندوب مبيعات',`<p class="mut">اختر الموظف ثم أكمل بيانات المندوب.</p>${field('الموظف',select2([],'ابحث باسم الموظف أو كوده'),1)}<div class="note">اختر موظفاً لعرض بيانات المندوب.</div>`,'تعيين كمندوب'),
check:()=>modal('فحص بيانات المناديب','<p class="mut">ما يحتاج إلى إصلاح قبل الاعتماد على المناديب. لا يُغيَّر شيء تلقائياً.</p><p style="color:var(--green)">لا توجد مشكلات.</p>'),
team:()=>modal('فريق المبيعات',`${field('اسم الفريق',input('اسم الفريق','Sales Team'),1)}${field('قادة الفريق',select2([],'أضف قائداً: ابحث باسم الموظف أو كوده'))}<p class="mut">قادة الفريق الرئيسي يرون سجلات كل المناديب.</p>`,'حفظ')
};
let L=null;
const widths={};
function listPage(key){
const d=LISTS[key];
L={key,d,rows:d.rows(),q:'',pill:null,sort:null,dir:1,paper:false,hidden:new Set(),sel:new Set(),filters:false,date:'كل الأوقات',page:0};
const acts=[d.add&&(d.modal||d.addTo||d.onAdd||(window.__addHandlers&&window.__addHandlers[L.key]))&&btn(d.add,'plus','p',`data-act="add"`),d.extra&&btn(d.extra[0],'shield-check','g',`data-modal="${d.extra[1]}"`),d.io&&btn('استيراد','upload','g',`data-go="${d.imp||(d.sec?'buy-import':'import')}"`),d.io&&btn('تصدير','download','g','data-act="export"'),btn('الأعمدة','menu','','data-act="cols"'),...(d.tail||[]).map(([l,i,c,a])=>btn(l,i,c||'g',a||'data-act="na"'))].filter(Boolean).reverse().join('');
return `<div class="phead"><div class="ptitle">${d.backTo?`<button class="b sq g" data-go="${d.backTo}" aria-label="رجوع">${icon('arrow-right',14)}</button>`:''}<h2>${d.t}</h2>${d.nocount?'':`<span class="count">${d.count!=null?d.count:L.rows.length}</span>`}</div><div class="acts">${acts}</div></div>${d.note?`<div class="note">${d.note}</div>`:''}${d.sub?`<p class="mut" style="margin:-4px 0 4px">${d.sub}</p>`:''}
${d.stats?`<div class="stats">${d.stats.map(([i,c,v,l])=>`<div class="card stat"><span class="chip ${c}">${icon(i,13)}</span><b>${v}</b><span class="l">${l}</span></div>`).join('')}</div>`:''}
<div class="bar2"><div class="sbox">${icon('search',14)}<input id="q" placeholder="بحث..." aria-label="بحث"></div>
${((d.date&&d.dateLive)||(window.__v902canShow&&window.__v902canShow()))?btn('<span id="dlabel">كل الأوقات</span>','calendar','','data-act="date"'):''}
${btn('تصدير','download','g','data-act="export"')}${btn('تصفية','sliders-horizontal','','data-act="filter"')}${btn('ترتيب','arrow-up-down','','data-act="sort"')}${btn('مسح الكل','x','g','data-act="clear" hidden')}
${btn('','ellipsis-vertical','sq','data-act="more" aria-label="المزيد"')}
<div class="views">${btn('','layout-list','sq on','data-view="list" aria-label="عرض قائمة" title="عرض قائمة"')}${btn('','table','sq','data-view="paper" aria-label="عرض ورقة" title="عرض ورقة"')}</div>
${btn('','settings','sq','data-act="quick" aria-label="تخصيص الفلاتر السريعة"')}</div><div id="fpanel" hidden></div>
${d.pills?`<div class="pills">${d.pills.map(p=>`<button data-pill="${p}">${p}</button>`).join('')}</div>`:''}
${d.pre||''}<div id="tbl"></div>`;
}
const plain=h=>String(h).replace(/<small>.*?<\/small>/,'').replace(/<[^>]+>/g,'');
function visibleRows(){
let r=L.rows.map((cells,id)=>({cells,id}));
if(L.q)r=r.filter(x=>x.cells.some(c=>plain(c).includes(L.q)));
if(L.pill)r=r.filter(x=>L.d.pillCol!=null&&plain(x.cells[L.d.pillCol])===L.pill||(L.pill==='نقطة بيع'&&plain(x.cells[3])===L.pill));
if(L.sort!=null)r.sort((a,b)=>plain(a.cells[L.sort]).localeCompare(plain(b.cells[L.sort]),'ar',{numeric:true})*L.dir);
return r;
}
function table(){
/* v1490: الحاوية مش موجودة = مفيش شاشة قايمة دلوقتى — نرجع بدل ما نرمى TypeError.
   بتحصل لما تحميل قايمة يخلص واليوزر بقى على شاشة تانية (setup-wizard مثلًا). */
var _tblHost=(typeof $==='function')?$('#tbl'):null; if(!_tblHost)return;
const d=L.d,all=visibleRows(),pages=Math.max(1,Math.ceil(all.length/20));const _st=window.__LST&&window.__LST[L.key];const _srv=!!(_st&&_st.size&&_st.paged&&_st.done&&!(L.q||L.pill));const _base=_srv?(_st.spage||0)*_st.size:0;
L.page=Math.min(L.page,pages-1);
const from=L.page*20,r=all.slice(from,from+20),cols=d.cols.map((c,i)=>i).filter(i=>!L.hidden.has(i));
const w=widths[L.key]||(widths[L.key]=d.cols.map(c=>c[1]));
const total=cols.reduce((s,i)=>s+w[i],42);
const head=`<th class="ck"><input type="checkbox" data-all aria-label="تحديد الكل" ${r.length&&r.every(x=>L.sel.has(x.id))?'checked':''}></th>`+cols.map(i=>`<th data-col="${i}" style="width:${w[i]}px">${d.cols[i][0]} ${L.sort===i?(L.dir>0?'↑':'↓'):''}<span class="rz" data-rz="${i}"></span></th>`).join('');
const body=r.map(x=>`<tr class="${L.sel.has(x.id)?'sel':''}" data-row="${x.id}" data-id="${(function(){var _r=(L.raw&&L.raw[x.id])||{};return _r.id||_r.customer_id||_r.product_code /* عقد مختلط — الاحتياطى مقصود */ ||_r.productCode||_r.code||''})()}"><td class="ck"><input type="checkbox" data-ck="${x.id}" ${L.sel.has(x.id)?'checked':''} aria-label="تحديد"></td>${cols.map(i=>`<td class="${i===0?'k':''}">${x.cells[i]}</td>`).join('')}</tr>`).join('');
_tblHost.innerHTML=`<div class="tw ${L.paper?'paper':''}"><table style="min-width:${total}px"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>${r.length?'':(d.emptyHTML?d.emptyHTML():(empty()+(d.add?`<div style="text-align:center;margin-top:-4px;padding-bottom:8px"><button class="b p" data-act="add">${d.add}</button></div>`:'')))}</div>
${L.sel.size?`<div class="bulk" style="margin-top:10px"><span class="grow">${L.sel.size} عناصر محددة ${'<button data-act="unsel" aria-label="إلغاء التحديد">✕</button>'}</span>${btn('إرسال','send','','data-act="bulkSend" disabled title="الإرسال الجماعي مش مدعوم من الـAPI"')}${btn('إلغاء','ban','','data-act="bulkCancel" disabled title="إلغاء المستندات جماعيًا مش مدعوم من الـAPI — افتح المستند واعمله إلغاء"')}${btn('حذف','trash-2','','data-act="bulkDel"')}</div>`:''}
<div class="pager" style="margin-top:10px"><span>عرض ${r.length?`<bdi dir="ltr">${_base+from+1}–${_base+from+r.length}</bdi> من ${_srv?(_st.total==null?'لم يُسجَّل':_st.total):all.length}`:'0'}</span><span class="acts">${btn('السابق','chevron-right','',`data-act="prev" ${(L.page||(_srv&&_st.spage))?'':'disabled'}`)}${btn('التالي','chevron-left','',`data-act="next" ${(L.page<pages-1||(_srv&&_st.total!=null&&_base+all.length<_st.total))?'':'disabled'}`)}</span></div>`;
const clear=$('[data-act="clear"]');if(clear)clear.hidden=!(L.q||L.pill||L.sort!=null);
}
var LIVE={
'purchase-returns':{rpc:'rpc_supplier_returns_list',args:function(q,pg){return {p_from:null,p_to:null,p_search:q||null,p_include_voided:true,p_limit:20,p_offset:((pg||1)-1)*20}},
cols:[['رقم المرتجع',140],['أمر الشراء',120],['المورد',150],['التاريخ',105],['الإجمالي',115],['خصم من المستحق',115],['استرداد نقدي',105],['الحالة',185]],
map:function(r){return [r.returnNumber||'لم يُسجَّل',r.orderNumber||'لم يُسجَّل',r.supplierName||'لم يُسجَّل',DT(r.entryDate),MNY(r.total),MNY(r.reducePayable),MNY(r.cashRefund),(r.voided?'ملغي':'ساري')]},
stats:null},
customers:{rpc:'rpc_customers_list',args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
cols:[['اسم العميل',200],['الموبايل',140],['المجموعة',120],['الرصيد',120],['عدد الأوامر',110],['عدد الفواتير',110],['إجمالي المشتريات',150],['حد الائتمان',120],['كشف حساب',110]],
map:function(r){var _E=window.__esc||function(x){return String(x==null?'':x)};return [(r.id?'<span data-k="'+_E(String(r.id))+'" style="display:none"></span>':'')+_E(r.name||'لم يُسجَّل'),r.phone?'<bdi dir="ltr">'+_E(r.phone)+'</bdi>':'لم يُسجَّل',_E(r.group||'لم يُسجَّل'),MNY(r.balance),NUM(r.orderCount),NUM(r.invoicesCount),MNY(r.totalPurchases),MNY(r.creditLimit),(r.id?'<button class="b" type="button" data-share-cust="'+_E(String(r.id))+'">مشاركة كشف</button>':'')]},
stats:function(t){return {'إجمالي العملاء':NUM(t.count)}}},
suppliers:{rpc:'rpc_suppliers_list',args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
cols:[['اسم المورد',220],['الموبايل',140],['البريد',180],['المجموعة',120],['الرصيد',120],['أوامر مفتوحة',110],['إجمالي المشتريات',150]],
map:function(r){var _a=[r.name||'لم يُسجَّل',r.mobile_no?'<bdi dir="ltr">'+r.mobile_no+'</bdi>':'لم يُسجَّل',r.email||'لم يُسجَّل',r.supplier_group||'لم يُسجَّل',MNY(r.balance),NUM(r.open_orders),MNY(r.total_purchases)];var _ed='<button class="b g" style="margin-inline-start:6px" data-edit-go="suppliers/edit?id='+encodeURIComponent(String(r.id||''))+'">تعديل</button>';_a[_a.length-1]=String(_a[_a.length-1])+_ed;return _a},
stats:function(t){return {'إجمالي الموردين':NUM(t.count)}}},
items:{rpc:'rpc_items_list',args:function(q,pg){return {p_search:q||null,p_category_code:null,p_warehouse_id:null,p_status:'active',p_low_stock:false,p_sort:'code',p_dir:'asc',p_page:pg||1,p_size:20}},
cols:[['الكود',120],['اسم الصنف',220],['المجموعة',140],['الوحدة',90],['الرصيد',100],['سعر البيع',110],['التكلفة',110],['قيمة المخزون',130]],
map:function(r){var _g=(r.category_name&&r.sub_category_name&&r.category_name!==r.sub_category_name)?(r.category_name+' › '+r.sub_category_name):(r.category_name||r.sub_category_name||'لم يُسجَّل');var _c=(r.variant_code&&r.variant_code!==r.product_code)?((r.product_code||'')+' · '+r.variant_code):(r.product_code||r.variant_code||'لم يُسجَّل');var _u=String(r.uom||'لم يُسجَّل');var _au=r.alt_uom||r.alt_unit||'';var _af=(r.alt_factor!=null?r.alt_factor:null);if(_au){_u+=' <small style="opacity:.7">· '+String(_au)+((_af!=null&&_af!=='')?(' = '+_af):'')+'</small>'};var _a=[_c+((r.product_code||r.code)?'<span data-k="'+String(r.product_code||r.code).replace(/"/g,'')+'" style="display:none"></span>':''),r.product_name||'لم يُسجَّل',_g,_u,NUM(r.quantity),MNY(r.price),MNY(r.cost),MNY(r.stock_value)];var _ed='<button class="b g" style="margin-inline-start:6px" data-edit-go="items/edit?code='+encodeURIComponent(String(r.product_code /* عقد مختلط — الاحتياطى مقصود */ ||r.productCode||r.code||''))+'">تعديل</button>';_a[_a.length-1]=String(_a[_a.length-1])+_ed;return _a},
stats:null},
invoices:{rpc:'rpc_invoices_list',args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
cols:[['رقم الفاتورة',170],['العميل',160],['الحالة',110],['القناة',100],['التاريخ',120],['الاستحقاق',120],['المبلغ',120],['المتبقي',120]],
map:function(r){return [r.invoice_number||'لم يُسجَّل',r.customer_name||'لم يُسجَّل',r.status||'لم يُسجَّل',r.channel||'لم يُسجَّل',DT(r.invoice_date),DT(r.due_date),MNY(r.total),MNY(r.remaining)]},
stats:function(t){return {'إجمالي الإيرادات':MNY(t.total),'المحصل':MNY(t.paid),'المرتجع':MNY(t.credits_total),'المتبقي':MNY(t.remaining),'مسودة':NUM(t.draftCount),'مفتوحة':NUM(t.openCount)}}},
'prod-orders':{rpc:'rpc_work_orders_list',args:function(q,pg){return {p_status:null,p_from:null,p_to:null,p_page:pg||1,p_size:20}},
cols:[['أمر التشغيل',170],['قائمة المواد',150],['الحالة',130],['بداية مخططة',130],['نهاية مخططة',130],['أنشئ في',130]],
map:function(r){return [r.orderNo /* عقد مختلط — الاحتياطى مقصود */ ||r.order_no||'لم يُسجَّل',r.bomCode /* عقد مختلط — الاحتياطى مقصود */ ||r.bom_code||'لم يُسجَّل',(window.__arStatus?window.__arStatus(r.status):(r.status||'لم يُسجَّل')),DT(r.plannedStart /* عقد مختلط — الاحتياطى مقصود */ ||r.planned_start),DT(r.plannedEnd /* عقد مختلط — الاحتياطى مقصود */ ||r.planned_end),DT(r.createdAt /* عقد مختلط — الاحتياطى مقصود */ ||r.created_at)]},
stats:null}}
function NUM(v){return (v==null||v==='')?'لم يُسجَّل':(typeof v==='number'?v.toLocaleString('en-US'):String(v))}
function MNY(v){return (v==null)?'لم يُسجَّل':(typeof egp==='function'?egp(Number(v)):NUM(v))}
function DT(v){if(!v)return 'لم يُسجَّل';try{var d=new Date(v);if(isNaN(d.getTime()))return 'لم يُسجَّل';return '<bdi dir="ltr">'+d.toLocaleDateString('en-GB')+'</bdi>'}catch(e){return 'لم يُسجَّل'}}
var _ls={};
/* v1304: __lstGo كانت مستخدمة فى «السابق» وفى تحديث الأصول ومش معرّفة خالص */
window.__lstReset=function(k){try{_ls[k]=0}catch(e){}};
window.__lstGo=function(key,page,mode){
 try{
  if(!key)return false;
  if(window.__lstReset)window.__lstReset(key);
  var q=''; try{ if(typeof L!=='undefined'&&L&&L.key===key) q=(L.q||''); }catch(e){}
  var pg=(page==null?1:page);
  if(typeof window.__liveList==='function'){ window.__liveList(key,q,pg); return true }
 }catch(e){}
 return false;
};
window.__liveList=function(key,q,pg){
var cfg=LIVE[key];if(!cfg||!L||L.key!==key)return;
/* v1076: الشاشة دى بترسم بـv980 (مفيش #tbl) — الراسم القديم كان بيرمى innerHTML على null */
/* v1484: _hasTbl اتشالت — دالة ميتة. */
if(document.getElementById('v980body'))return; /* v1079: الشاشة دى بترسم بـv980 — مفيش #tbl ومفيش داعى للراسم القديم */
if(_ls[key])return;_ls[key]=1;try{window.__listBusy=1}catch(_){};
var _Ld=L.d,_eh0=_Ld.emptyHTML,_first=(pg==null&&q==null);
function _rest(){if(_Ld.__ldEh&&_Ld.emptyHTML===_Ld.__ldEh){if(_eh0)_Ld.emptyHTML=_eh0;else delete _Ld.emptyHTML}_Ld.__ldEh=null}
if(_first){try{
_Ld.emptyHTML=_Ld.__ldEh=function(){return '<div class="card sec" style="margin:14px 0;text-align:center;padding:30px 16px"><div style="font-weight:700;margin-bottom:6px">جاري التحميل…</div></div>'};
L.rows=[];table();
var _c0=document.querySelector('#screen .ptitle .count');if(_c0)_c0.textContent='…';
[].slice.call((document.getElementById('screen')||document).querySelectorAll('.stat')).forEach(function(card){var b=card.querySelector('b');if(b)b.textContent='…'});
}catch(_e){try{window.__swallow&&window.__swallow('L524',_e)}catch(_){}}}
try{
SB.rpc(cfg.rpc,cfg.args(q,pg)).then(function(res){
_ls[key]=0;_rest();;try{window.__listBusy=0}catch(_){}
if(!L||L.key!==key)return;
var rows=((res&&(res.rows||res.returns||res.data))||[]); /* v1483: A مش موجودة — النداء اتشال */
if(cfg.cols){L.d.cols=cfg.cols;L.d.pills=null;widths[key]=null}
L.rows=rows.map(function(_r){
  var _c=cfg.map(_r)||[];
  /* v1281: نقطة واحدة لكل الجداول — أى خلية نص من الداتابيز بتتهرّب، واللى إحنا مولدينها HTML بتفضل.
     HTML مقصود = يبدأ بـ<bdi>/<span>/<b>/<i>/<code>/<div>/<button>/<a>/<small>/<em>/<br>. */
  return _c.map(function(_v){
    if(_v==null)return _v;
    var _s=String(_v);
    if(/^\s*<(bdi|span|b|i|code|div|button|a|small|em|br)\b/i.test(_s))return _s;
    return window.__esc(_s);
  });
});L.raw=rows;L.page=0;
var _scR=document.getElementById('screen');
var _statsR=_scR?_scR.querySelectorAll('.stat'):[];
window.__lp=window.__lp||{};
window.__lp[key]={page:(res&&res.page)||pg||1,size:(res&&res.size)||20,total:(res&&res.total!=null?res.total:rows.length),q:q||''};
var c=document.querySelector('#screen .ptitle .count');if(c)c.textContent=(window.__lp[key].total!=null?window.__lp[key].total:rows.length);
if(cfg.stats){var vals=cfg.stats((res&&res.totals)||{})||{};
[].slice.call(_statsR).forEach(function(card){
  var b=card.querySelector('b');if(!b)return;
  var lbl=((card.querySelector('.l')||{}).textContent||card.innerText||'').replace(/\s+/g,' ');
  for(var k in vals){if(vals.hasOwnProperty(k)&&lbl.indexOf(k)>=0&&vals[k]!=null){var _sv=vals[k];if(typeof _sv==='string'&&_sv.indexOf('<')>=0){b.innerHTML=_sv}else{b.textContent=_sv}b.setAttribute('data-live','1');break}}
});
[].slice.call(_statsR).forEach(function(card){
  var b=card.querySelector('b');if(!b)return;
  if(b.getAttribute('data-live')!=='1')b.textContent='لم يُسجَّل';
})}
table();
try{window.__fixPager(key)}catch(e){try{window.__swallow&&window.__swallow('L546',e)}catch(_){}}
}).catch(function(err){_ls[key]=0;_rest();
 try{ if(L&&L.key===key){ L.rows=[]; L.err=String(window.__normErr?window.__normErr(err):'').slice(0,200); try{window.__errClaim&&window.__errClaim(key,err)}catch(e){}; table();
  var _host=document.getElementById('tbl');
  if(_host&&!document.getElementById('v855tbl')){
   var _e=document.createElement('div'); _e.id='v855tbl';
   _e.style.cssText='border:1px solid #fecaca;background:#fef2f2;color:#991b1b;border-radius:10px;padding:12px;margin:8px 0;font-size:12.5px;line-height:1.9';
   _e.textContent='تعذّر تحميل القايمة — مش «مفيش بيانات». السبب: '+(L.err||'من غير نص خطأ')
     +(function(){try{var raw=String((err&&(err.raw||''))||'').trim();return raw?(' · نص القاعدة: '+raw.slice(0,140)):''}catch(e){return ''}})();
   _host.parentNode.insertBefore(_e,_host);
  }
 } }catch(x){try{window.__swallow&&window.__swallow('L547',x)}catch(_){}}
 try{ var h=document.querySelector('#screen .ptitle .count'); if(h)h.textContent='تعذّر التحميل' }catch(x){}
});
}catch(e){_ls[key]=0};try{window.__listBusy=0}catch(_){}
};
window.__fixPager=function(key){
  var m=window.__lp&&window.__lp[key];if(!m)return;
  var pg=m.page||1,sz=m.size||20,tot=(m.total==null?0:m.total);
  var pages=Math.max(1,Math.ceil(tot/sz));
  var from=tot?((pg-1)*sz+1):0,to=Math.min(pg*sz,tot);
  var pager=document.querySelector('#screen .pager');if(!pager)return;
  var sp=pager.querySelector('span');
  if(sp)sp.innerHTML='عرض <bdi dir="ltr">'+from+'\u2013'+to+'</bdi> من '+tot;
  var prev=pager.querySelector('[data-act="prev"]'),next=pager.querySelector('[data-act="next"]');
  if(prev)prev.disabled=pg<=1;
  if(next)next.disabled=pg>=pages;
  pager.setAttribute('data-live-pager','1');
};
document.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('#screen [data-act="prev"],#screen [data-act="next"]'):null;
  if(!b)return;
  if(!(L&&LIVE[L.key]))return;
  var pager=document.querySelector('#screen .pager');
  if(!pager||pager.getAttribute('data-live-pager')!=='1')return;
  e.preventDefault();e.stopPropagation();
  var key=L.key,m=(window.__lp&&window.__lp[key])||{page:1};
  var np=b.getAttribute('data-act')==='next'?(m.page||1)+1:Math.max(1,(m.page||1)-1);
  _ls[key]=0;
  window.__liveList(key,(L.q||'').trim(),np);
},true);
var __sq={};
document.addEventListener('input',function(e){
  var t=e.target;if(!t||t.id!=='q')return;
  if(!(L&&LIVE[L.key]))return;
  var key=L.key,q=(t.value||'').trim();
  clearTimeout(__sq[key]);
  __sq[key]=setTimeout(function(){
    if(!(L&&L.key===key))return;
    _ls[key]=0;
    window.__liveList(key,q);
  },350);
},true);
document.addEventListener('pointerdown',e=>{
const h=e.target.closest('[data-rz]');if(!h)return;
e.preventDefault();const i=+h.dataset.rz,th=h.parentElement,x0=e.clientX,w0=th.offsetWidth;h.classList.add('drag');
const move=ev=>{const w=Math.max(70,w0+(x0-ev.clientX));widths[L.key][i]=w;th.style.width=w+'px'};
const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);h.classList.remove('drag');setTimeout(table)};
addEventListener('pointermove',move);addEventListener('pointerup',up);
});
const formHead=(title,actions,sub='')=>`<div class="phead"><div class="ptitle"><button class="b sq g" data-act="back" aria-label="رجوع">${icon('arrow-right',14)}</button><div><h2>${title}</h2>${sub?`<small>${sub}</small>`:''}</div></div><div class="acts">${actions}</div></div>`;
const fold=(title,hint,body)=>`<div class="card sec fold"><button data-act="fold" aria-expanded="false"><span><b style="font-size:13px">${title}</b><small class="mut">${hint}</small></span>${icon('chevron-down')}</button><div class="body"><div><div style="padding-top:16px">${body}</div></div></div></div>`;
const PAGES={
'customers/new':{t:'عميل جديد',up:'customers',html:()=>`${formHead('عميل جديد',btn('تعديل الحقول','sliders-horizontal','','data-act="fields"')+btn('حفظ','save','p','data-act="save"'))}
<div class="card sec"><div class="top"><h4>المعلومات الأساسية</h4><div class="pills"><button class="on" data-kind="company">شركة</button><button data-kind="person">فرد</button></div></div><div class="cols" style="--n:3"><div data-company>${field('اسم الشركة',input('اسم الشركة'),1)}</div>${field('مجموعة العملاء','<select class="ctl" id="custGroup"><option value="">مفيش مجموعات مسجّلة</option></select>')}${field('منطقة المبيعات','<select class="ctl" id="custTerr"><option value="">جاري التحميل…</option></select>')}</div></div><div class="card sec"><h4>تفاصيل الاتصال</h4><div class="cols">${field('الاسم الأول',input('الاسم الأول'))}${field('اسم العائلة',input('اسم العائلة'))}${field('البريد الإلكتروني',input('email@example.com','','type="email"'))}${field('رقم الموبايل',phone(),1)}${field('الهاتف',phone())}</div></div>
${fold('العنوان','اختياري',`<div class="cols">${field('العنوان',input('الشارع والمبنى'))}${field('المدينة',input('المدينة'))}</div>`)}
<div class="card sec"><h4>الضريبة والدفع</h4><div class="cols" style="--n:3">${field('الرقم الضريبي',input('رقم التعريف الضريبي'))}${field('برنامج الولاء',select2([]))}</div></div>`},
'delivery-notes/view':{t:'مذكرة تسليم',up:'delivery-notes',html:()=>{
var D=window.__dnv||{},n=D.note||{},it=(Array.isArray(D.items)?D.items:((D.items&&D.items.rows)||[]));
var g=function(v){return (v==null||v==='')?'لم يُسجَّل':v};
var rows=it.length?it.map(function(x){return '<div class="row"><span>'+g(x.productName)+' <small class="mut">'+g(x.variantCode)+'</small></span><b>'+g(x.qty)+' '+g(x.uom)+'</b><b>'+(x.lineTotal==null?'لم يُسجَّل':egp(x.lineTotal))+'</b></div>'}).join(''):'<div class="row"><span>لم يُسجَّل</span><b>لم يُسجَّل</b><b>لم يُسجَّل</b></div>';
return `${formHead(g(n.note_number||window.__docNo)+' '+tg('يدوي'),st(g(n.status))+btn('','eye','sq','data-act="export" aria-label="معاينة"'))}
<div class="card sec"><div class="cols" style="--n:3">${field('العميل',input('',g(n.customer_name),'readonly'),1)}${field('تاريخ القيد',input('',n.note_date?fmtDate(n.note_date):'لم يُسجَّل','readonly'),1)}${field('المستودع',input('','لم يُسجَّل','readonly'),1)}${field('العملة',input('','لم يُسجَّل','readonly'))}</div></div><div class="card sec"><h4>الأصناف</h4>${rows}</div><div class="card sec"><h4>المستندات المرتبطة</h4><div class="cols"><div><p class="mut">أوامر البيع المصدر</p>${tg(g(n.sales_order_number),'violet')}</div><div><p class="mut">فواتير المبيعات المرتبطة</p>${tg('لم يُسجَّل','violet')}</div></div></div><div class="grid g2"><div class="card sec"><h4>ملاحظات</h4><textarea class="ctl" readonly>${(n.notes||'')}</textarea></div><div class="card sec">${(function(){
var sum=it.reduce(function(s,x){var v=(x.lineTotal!=null?Number(x.lineTotal):((x.qty!=null&&x.unitPrice!=null)?Number(x.qty)*Number(x.unitPrice):0));return s+(isFinite(v)?v:0)},0);
var taxRaw=(n.tax_amount!=null?n.tax_amount:(n.taxAmount!=null?n.taxAmount:null));
var tax=(taxRaw==null||taxRaw===''?null:Number(taxRaw));
var hasTax=(tax!=null&&isFinite(tax)&&tax!==0);
var total=sum+(hasTax?tax:0);
var cells=[['المجموع الفرعي',it.length?egp(sum):'لم يُسجَّل'],['الضرائب / التسويات',hasTax?egp(tax):'بدون ضريبة'],['الإجمالي',it.length?egp(total):'لم يُسجَّل']];
return cells.map(function(c,i){return '<div class="row" style="'+(i===2?'font-weight:700;font-size:13px':'')+'"><span>'+c[0]+'</span><b>'+c[1]+'</b></div>'}).join('');
})()}</div></div>`}},
'sales-teams':{t:'فرق المبيعات',html:()=>`<div class="phead"><div class="ptitle"><h2>فرق المبيعات</h2></div>${btn('فريق جديد','plus','p','data-modal="team"')}</div><div class="note">الفريق يجمع المناديب. لكل فريق قائد أو أكثر من الموظفين، ويرى القائد سجلات مناديب فريقه والفرق التي تحته.</div><div class="card sec"><div class="tw"><table style="min-width:520px"><thead><tr><th>الفريق</th><th>قادة الفريق</th><th>المناديب</th><th>هدف الفريق</th><th style="width:110px"></th></tr></thead><tbody><tr><td class="k">Sales Team<small>الفريق الرئيسي</small></td><td class="mut">لا يوجد قائد</td><td>لم يُسجَّل</td><td>لم يُسجَّل</td><td>${btn('تعديل','pencil','','data-modal="team"')}</td></tr></tbody></table></div></div>`},
'rep-expenses':{t:'مصروفات المناديب',html:()=>`<div class="ptitle"><h2>مصروفات المناديب</h2></div><div class="note">يسجل المندوب المصروف الذي دفعه من نقديته مع صورة الإيصال. ما يزيد عن الحد ينتظر موافقة مراجع النقدية.</div><div class="card sec"><div class="pills"><button class="on" data-exp>في انتظار الموافقة</button><button data-exp>الكل</button></div>${empty('لا توجد مصروفات','')}</div>`},
'import':{t:'استيراد',up:'customers',html:()=>`${formHead('معالج استيراد البيانات','','استيراد البيانات من ملفات CSV أو Excel مع تعيين الحقول')}
<div class="card steps"><div class="done"><i>✓</i>اختر النوع</div><div class="on"><i>2</i>رفع الملف</div><div><i>3</i>تعيين الحقول</div><div><i>4</i>استيراد</div></div><div class="card sec"><h4>ارفع ملفك</h4><p class="mut" style="margin-bottom:12px">ارفع ملف CSV أو Excel يحتوي على بياناتك.</p><div class="drop" data-act="export">${icon('upload',22)}<b>اسحب ملفك هنا أو اضغط للتصفح</b><p class="mut">CSV, XLSX, XLS</p></div><p style="margin-top:12px">${btn('تحميل القالب','download','g','data-act="export"')}</p></div>`},
'configuration':{t:'الإعدادات والبيانات الأساسية',html:()=>`<div class="card sec phead"><div class="ptitle"><span class="chip violet">${icon('briefcase')}</span><div><h2>إعدادات المبيعات</h2><small>إدارة إعدادات الوحدة وبياناتها الأساسية من مكان واحد.</small></div></div><div class="sbox" style="margin:0;max-width:240px">${icon('search')}<input id="cfgq" placeholder="البحث في الإعدادات..." aria-label="بحث في الإعدادات"></div></div><h3>إعدادات الوحدة </h3><div class="cards3">${mcard(['settings','إعدادات المبيعات','تهيئة إعدادات المبيعات لهذه الوحدة.','settings','إعداد'])}</div><h3>البيانات الأساسية </h3><div class="cards3">${MASTERS.map(mcard).join('')}</div>`},
'settings':{t:'إعدادات المبيعات',up:'configuration',html:()=>`<div class="split"><div class="card side2">${[['receipt','قوالب الضرائب','settings-company'],['users','المستخدمون','users']].map(([i,t,r],k)=>`<button class="${k?'':'on'}" data-cfgtab="${r}">${icon(i,13)}${t}</button>`).join('')}</div><div style="display:flex;flex-direction:column;gap:14px"><div class="card sec"><h4>إعدادات المبيعات</h4><div class="cols">${field('تسمية العميل بـ',select2(['*اسم العميل']))}${field('قائمة أسعار البيع الافتراضية',select2(['*أسعار البيع']))}${field('أمر بيع مطلوب',select2(['*لا','نعم']))}${field('إذن تسليم مطلوب',select2(['*لا','نعم']))}</div><div class="acts" style="margin:16px 0">${sw('السماح بأصناف متعددة',1)}${sw('التحقق من سعر البيع')}${sw('الحفاظ على نفس سعر البيع')}</div>${btn('حفظ','save','p','data-act="save"')}</div><div class="card sec"><h4>حدود الائتمان</h4><p class="mut" style="margin-bottom:12px">عند التفعيل يُفحص حد الائتمان في أوامر البيع والفواتير.</p>${sw('استخدام حدود الائتمان',1)}</div><div class="card sec"><h4>ما يراه المندوب</h4><div class="cols">${field('العملاء',select2(['*يرى كل العملاء','يرى عملاءه فقط']))}${field('مستندات البيع والتحصيل',select2(['*يرى الكل','يرى ما يخصه']))}</div></div></div></div>`},
'templates':{t:'قوالب أوامر البيع',up:'configuration',html:()=>`<div class="phead"><div class="ptitle"><div><h2>${TPL}</h2><small>اختر شكل المستندات عند الطباعة أو التنزيل بصيغة PDF أو الإرسال بالبريد.</small></div></div>${btn('قالب طباعة جديد','plus','p','data-go="templates/new"')}</div><div class="card sec"><div class="tw"><table style="min-width:620px"><thead><tr><th>الاسم</th><th>الشركة</th><th>الحالة</th><th>آخر تعديل</th><th style="width:200px"></th></tr></thead><tbody><tr><td colspan="5" class="mut" style="text-align:center;padding:18px">مفيش قوالب محفوظة</td></tr></tbody></table></div></div>`},
'templates/new':{t:'قالب طباعة جديد',up:'templates',html:()=>`${formHead('قالب طباعة جديد',btn('حفظ','save','p','data-act="save"'))}
<div class="grid g2"><div style="display:flex;flex-direction:column;gap:14px"><div class="card sec"><h4>الأصناف</h4><div class="cols">${ck('إظهار رمز الصنف',1)}${ck('إظهار صورة الصنف')}${ck('إظهار وصف الصنف',1)}${ck('إظهار وحدة القياس',1)}${ck('خصومات الأصناف',1)}${ck('عمود ضريبة الصنف')}</div></div><div class="card sec"><h4>الإجماليات</h4><div class="cols">${ck('إظهار تفاصيل الضرائب',1)}${ck('إظهار المبلغ كتابة')}</div></div><div class="card sec"><h4>التذييل</h4><div class="cols">${ck('إظهار الشروط والأحكام')}${ck('إظهار خانات التوقيع')}</div><div style="margin-top:12px">${field('عناوين التوقيعات','<textarea class="ctl" placeholder="عنوان في كل سطر، أربعة كحد أقصى"></textarea>')}</div></div></div><div class="card sheet"><div class="phead"><div><h3>Sales Order</h3><h3>أمر بيع</h3></div><span class="stamp">مكتمل</span></div><div class="meta"><div>العميل<b>لم يُسجَّل</b></div><div>رقم أمر البيع<b>لم يُسجَّل</b></div><div>المبلغ الإجمالي<b style="font-size:16px">لم يُسجَّل</b></div></div><table><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>المجموع</th></tr></thead><tbody><tr><td class="k">لم يُسجَّل</td><td>لم يُسجَّل</td><td>لم يُسجَّل</td><td>لم يُسجَّل</td></tr></tbody></table></div></div>`},
'loyalty-programs/new':{t:'برنامج ولاء جديد',up:'loyalty-programs',html:()=>`${formHead('برنامج ولاء جديد',btn('حفظ','save','p','data-act="save"'))}
<div class="card sec"><div class="cols">${field('اسم البرنامج',input('اسم البرنامج'),1)}${field('من تاريخ',input('','','type="date"'),1)}${field('مجموعة العملاء',select2(['تجاري','فردي']))}${field('منطقة العميل',select2(['مصر'],'بحث...'))}</div><p style="margin-top:14px">${sw('تسجيل جميع العملاء المطابقين تلقائياً')}</p></div><div class="card sec"><div class="top"><h4>قواعد جمع النقاط</h4>${btn('إضافة مستوى','plus','','data-act="level"')}</div><div id="levels">${level()}</div></div>`}
};
const level=()=>`<div class="fline" style="grid-template-columns:2fr 1fr 1fr auto">${input('اسم المستوى','Default')}${input('الحد الأدنى للإنفاق','0','inputmode="numeric"')}${input('الإنفاق مقابل نقطة','1','inputmode="numeric"')}<button class="b sq d" data-act="rm" aria-label="حذف المستوى">✕</button></div>`;
let TPL='قوالب أوامر البيع';
const MASTERS=[['users','مجموعات العملاء','عرض وإدارة مجموعات العملاء.','customer-groups'],['map-pin','مناطق المبيعات','عرض وإدارة مناطق المبيعات.','territories'],['radio','قنوات البيع','عرض وإدارة قنوات البيع.'],['percent','التوزيع الشهري','عرض وإدارة التوزيع الشهري.'],['target','الفرص','عرض وإدارة الفرص.'],['circle-dollar-sign','قوائم الأسعار','عرض وإدارة قوائم الأسعار.'],['calendar','شروط الدفع','عرض وإدارة شروط الدفع.'],['calendar','قواعد شروط الدفع','عرض وإدارة قواعد شروط الدفع.','payment-term-rules'],['circle-dollar-sign','برامج الولاء','عرض وإدارة برامج الولاء.','loyalty-programs'],['shield-check','استثناءات الحد الائتماني','عرض وإدارة استثناءات الحد الائتماني.'],['file-text','الشروط والأحكام','عرض وإدارة الشروط والأحكام.'],['file-text','قوالب عروض الأسعار','عرض وإدارة قوالب عروض الأسعار.','templates'],['file-text','قوالب أوامر البيع','عرض وإدارة قوالب أوامر البيع.','templates'],['file-text','قوالب فواتير البيع','عرض وإدارة قوالب فواتير البيع.','templates']];
function mcard([i,t,d,to,kind='بيانات أساسية']){return `<div class="card mcard"><div class="row1"><span class="chip violet">${icon(i,13)}</span><span>${kind}</span></div><h5>${t}</h5><p>${d}</p><div class="go"><button ${to?`data-go="${to}" data-title="${t}"`:'data-act="na"'}>فتح ←</button></div></div>`}
let ROUTE='';
var GHOSTROUTE={'customer-new':'customers/new','pos':'pos-screen','journal':'journal-entries','purchases':'purchase-orders','stock_moves':'stock-entries','returns':'credit-notes','customers-new':'customers/new','supplier-new':'suppliers/new','suppliers-new':'suppliers/new','start-production':'wo-new','ledger':'account-ledger','driver-load-new':'driver-load','driver-loads':'driver-load','store-connections':'m-store-connections','store_connections':'m-store-connections','approvals':'approval-workflows','ai':'ai-analytics','ai-insights':'ai-analytics','products':'items','report':'report-sales','preview':'dashboard','busy':'dashboard','data':'dashboard','fileName':'dashboard','filters':'dashboard','head':'dashboard','map':'dashboard','page':'dashboard','rows':'dashboard','size':'dashboard','tok':'dashboard','total':'dashboard'};
function openRoute(r,title){
/* v1297: نحفظ آخر صفحة عشان الريفريش يرجع لها */
try{ if(r&&String(r)!=='login'&&String(r)!==''){ window.__lastRoute=String(r); try{localStorage.setItem('erp.lastRoute',String(r))}catch(e){}  } }catch(e){}
/* v875: مفيش مسار يشتغل من غير جلسة — الرفض هنا جوه الدالة نفسها */
try{
 var _ss=null; try{_ss=JSON.parse(sessionStorage.getItem('erp_sess_v1')||'null')}catch(_){_ss=null}
 if(!_ss){ try{document.documentElement.classList.add('nosess')}catch(_){}
  try{if(typeof window.showLogin==='function')window.showLogin('')}catch(_){}
  return;
 }
}catch(_){}
if(GHOSTROUTE[r]){try{console.warn('[v650] مسار شبح: '+r+' → '+GHOSTROUTE[r])}catch(e){try{window.__swallow&&window.__swallow('L634',e)}catch(_){}}r=GHOSTROUTE[r]}
closePop();closeModal();
/* v1212: طبقات الشاشة اللى بنسيبها بتتشال هنا — جوه تغيير الشاشة نفسه، قبل رسم الجديدة.
   المؤقّت اللى برّه بقى شبكة أمان بس. لو الطبقة فضلت بعد السطر ده يبقى الإصلاح ناقص. */
var __v1212prev=''; try{ __v1212prev=String(ROUTE||'') }catch(e){}
ROUTE=r;
try{ if(__v1212prev && __v1212prev!==String(r) && typeof window.__clearScreenLayers==='function'){ window.__clearScreenLayers(__v1212prev) } }catch(e){try{window.__swallow&&window.__swallow('L872c',e)}catch(_){}}
if(r==='dashboard'||r==='home'||r==='overview'){ try{ var _h=document.getElementById('home'),_s=document.getElementById('screen'); if(_h)_h.hidden=false; if(_s)_s.hidden=true; var _t=document.querySelector('header h1'); if(_t)_t.textContent='لوحة التحكم'; ROUTE=''; try{ if(window.__dashLoad) window.__dashLoad() }catch(e){try{window.__swallow&&window.__swallow('L636',e)}catch(_){}} }catch(e){try{window.__swallow&&window.__swallow('L636',e)}catch(_){}} return; }
if(!LISTS[r]&&!PAGES[r]){
/* v955: المسارات بتتسجل على مراحل وقت التحميل — مبنحكمش «مش موجودة» من أول لحظة */
try{
 window.__v955t=window.__v955t||{};
 window.__v955first=window.__v955first||{};
 if(!window.__v955first[r])window.__v955first[r]=Date.now();
 var _n=Number(window.__v955t[r]||0);
 var _elapsed=Date.now()-window.__v955first[r];
 /* v1101: «بتجهّز…» مسموح لها ثانية واحدة بس — بعدها رسالة صريحة بالمفتاح، مفيش انتظار أبدى */
 if(_n<1&&_elapsed<900){
  window.__v955t[r]=_n+1;
  $('#home').hidden=true;$('#screen').hidden=false;
  $('#screen').innerHTML='<div class="card blank"><h3>بتجهّز…</h3><p class="mut">ثانية واحدة.</p></div>';
  setTimeout(function(){
   try{
    if(LISTS[r]||PAGES[r]){ try{ openRoute(r) }catch(e){} return }
    try{ if(typeof window.__ls595hook==='function'){ window.__ls595hook() } }catch(e){}
    try{ openRoute(r) }catch(e){}
   }catch(e){}
  },450);
  return;
 }
}catch(e){}
try{ window.__missingRoutes=window.__missingRoutes||[]; if(window.__missingRoutes.indexOf(r)<0)window.__missingRoutes.push(r) }catch(e){}
try{ console.warn('[route-missing] الشاشة مش مسجّلة: '+r) }catch(e){}
$('header h1').textContent='شاشة غير مبنية';
$('#home').hidden=true;$('#screen').hidden=false;
$('#screen').innerHTML='<div class="card blank"><h3>الشاشة دي لسه ما اتبنتش</h3><p>مفتاح الشاشة: <bdi dir="ltr">'+r+'</bdi></p><button class="b g" data-crumb="dashboard">العودة إلى لوحة التحكم</button></div>';
toast('الشاشة «'+r+'» لسه ما اتبنتش');
return;
}
if(r==='templates'&&title)TPL=title;
const list=PAGES[r]?null:LISTS[r],page=PAGES[r],t=list?list.t:page.t,up=page?.up;
const section=list?.master?'إعدادات المبيعات':(list||page).sec||'المبيعات';
const parts=[`<span class="crumb" data-crumb="dashboard">لوحة التحكم</span>`,`<span class="crumb" data-crumb="${section==='المشتريات'?'buy-config':(CFG2[section]||'configuration')}">${section}</span>`];
if(up&&up!=='configuration')parts.push(`<span class="crumb" data-crumb="${up}">${(LISTS[up]||PAGES[up]).t}</span>`);
parts.push(`<span>${t}</span>`);
$('header h1').innerHTML=parts.join(' <span class="mut">‹</span> ');
$('#home').hidden=true;scr().hidden=false;
scr().innerHTML='';void scr().offsetWidth;
scr().innerHTML=list?listPage(r):page.html();
if(list)table();
$('#scroll').scrollTop=0;
}
$('header h1').addEventListener('click',e=>{const c=e.target.closest('[data-crumb]');if(c)openRoute(c.dataset.crumb)});
function errOf(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
function bulkDelete(){
 var _t=Date.now();
 if(window.__bulkAt&&(_t-window.__bulkAt)<800){return}
 window.__bulkAt=_t;
 var DEL={
  customers:{rpc:'rpc_delete_customer',arg:function(r){return {p_customer_id:r.id||r.customer_id}},lab:'عميل',nm:function(r){return r.name||r.customer_name}},
  items:{rpc:'rpc_delete_product',arg:function(r){return {p_code:r.product_code||r.variant_code||r.code}},lab:'صنف',nm:function(r){return r.product_name||r.name}}
 };
 var k=L.key,d=DEL[k];
 if(!d){toast('الحذف الجماعي متاح في «العملاء» و«الأصناف» بس');return}
 var idx=[];try{(L.sel||new Set()).forEach(function(v){idx.push(v)})}catch(e){console.warn('[v654] sel',e)};if(!idx.length){toast('مفيش صفوف محددة');return}
 var raw=L.raw||[],items=[];
 for(var i=0;i<idx.length;i++){var rr=raw[idx[i]];if(rr)items.push(rr)}
 if(!items.length){toast('الصفوف المحددة مش متاحة — اعمل تحديث للشاشة وحاول تاني');return}
 var total=items.length;
 modal('حذف '+total+' '+d.lab,'<p>هيتم حذف '+total+' '+d.lab+' نهائيًا. أي صف عليه حركات هيرفضه القاعدة، وهيفضل محدد وسبب الرفض هيتكتب.</p>','تأكيد',function(){
  var ok=0,fail=[],n=0;
  function next(){
   if(n>=items.length)return finish();
   var r=items[n++],a=d.arg(r)||{};
   if(!a.p_customer_id&&!a.p_code){fail.push((d.nm(r)||'صف')+' — مفيش معرف');return next()}
   SB.rpc(d.rpc,a).then(function(){ok++;next()}).catch(function(e){fail.push((d.nm(r)||'صف')+' — '+errOf(e));next()});
  }
  function finish(){
   if(ok){_ls[k]=0;try{window.__liveList(k,(L.q||'').trim(),1)}catch(e){console.warn('[v653] reload',e)}}
   L.sel.clear();table();
   var msg='اتحذف '+ok+' من '+total;
   if(fail.length)msg+=' · فشل '+fail.length+': '+fail.slice(0,4).join(' | ')+(fail.length>4?' …':'');
   toast(msg);
   modal('نتيجة الحذف','<p>'+msg.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</p>');
  }
  next();
 });
}
window.__bulkDel=function(){return bulkDelete()};
function bulkVoid(){
 var k=L.key;
 if(k!=='invoices'&&k!=='pos-invoices'){toast('الإلغاء الجماعي متاح في «فواتير المبيعات» بس');return}
 var idx=[];try{(L.sel||new Set()).forEach(function(v){idx.push(v)})}catch(e){console.warn('[v656] sel',e)}
 if(!idx.length){toast('مفيش فواتير محددة');return}
 var raw=L.raw||[],ids=[];
 for(var i=0;i<idx.length;i++){var r=raw[idx[i]];if(r){var id=r.id||r.invoice_id;if(id)ids.push(String(id))}}
 if(!ids.length){toast('مش قادر أحدد الفواتير المحددة — اعمل تحديث للشاشة');return}
 function __runVoid(why){
  why=String(why||'').trim();
  if(!why){toast('السبب إلزامي — مفيش إلغاء من غيره');return}
  SB.rpc('rpc_bulk_void_invoices',{p_ids:ids,p_reason:why}).then(function(res){
  var o=Array.isArray(res)?res[0]:(res||{});
  var total=o.total!=null?o.total:ids.length, okc=o.succeeded!=null?o.succeeded:0, bad=o.failed!=null?o.failed:0;
  var lines=[].slice.call(o.results||[]).map(function(x){
   var id=String(x.id||x.invoice_id||'');
   var good=(x.ok===true||x.success===true||(x.ok==null&&!x.error));
   return (good?'✓ ':'✗ ')+id.slice(0,8)+(x.error?(' — '+String(x.error)):'');
  });
  var msg='اتلغي '+okc+' من '+total+(bad?(' · فشل '+bad):'');
  toast(msg);
  modal('نتيجة الإلغاء الجماعي','<p><b>'+msg+'</b></p>'+(lines.length?('<div style="font-size:12.5px;line-height:1.9;max-height:40vh;overflow:auto">'+lines.slice(0,50).map(function(t){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}).join('<br>')+'</div>'):''));
  if(okc){_ls[k]=0;try{window.__liveList(k,(L.q||'').trim(),1)}catch(e){console.warn('[v656] reload',e)}L.sel.clear();table()}
 }).catch(function(e){
  var m=errOf(e);toast('مقدرناش نلغي: '+m);
  modal('الإلغاء الجماعي','<p>القاعدة رفضت الطلب: '+String(m).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</p>');
 });
 }
 /* v978: تأكيد صريح بعدد الفواتير قبل الإلغاء الجماعى */
 if(typeof window.__v978askVoid==='function'){ window.__v978askVoid(ids,__runVoid); return }
 window.__cfm('هيتم إلغاء '+ids.length+' فاتورة. متأكد؟',function(){
  window.__ask({title:'إلغاء جماعي',label:'سبب الإلغاء (إلزامي) — '+ids.length+' فاتورة',required:true},function(why){ if(why==null)return; __runVoid(why) });
 });
 return;
}
function errOf(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
function exportCsv(){
 try{
  var rows=visibleRows();
  var cols=L.d.cols.map(function(c){return c[0]});
  if(!rows.length){toast('مفيش صفوف في القايمة دي تتصدّر');return}
  var out=[cols.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(',')];
  rows.forEach(function(r){
   out.push(r.cells.map(function(c){return '"'+String(plain(c)).replace(/"/g,'""')+'"'}).join(','));
  });
  var blob=new Blob(['\ufeff'+out.join('\r\n')],{type:'text/csv;charset=utf-8'});
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a'); a.href=url;
  a.download=String(L.d.t||'export').replace(/\s+/g,'-')+'-'+window.__todayLocal()+'.csv';
  document.body.appendChild(a); a.click();
  setTimeout(function(){try{URL.revokeObjectURL(url);a.remove()}catch(e){console.warn('[v657] csv cleanup',e)}},1200);
  toast('اتصدّر '+rows.length+' صف إلى CSV');
 }catch(e){console.warn('[v657] export',e);toast('تعذّر التصدير: '+(e&&e.message||e))}
}
const ACT={
add:()=>L.d.onAdd?L.d.onAdd():(L.d.modal?MODALS[L.d.modal]():(L.d.addTo?openRoute(L.d.addTo):(function(){try{toast('الزرار «'+String(L.d.add||'إضافة')+'» مش متوصل بأي إجراء في الشاشة دى')}catch(e){console.warn('[v701] add none',e)}return null})())),
back:()=>openRoute(PAGES[ROUTE]?.up||PAGES[ROUTE]?.back||'customers'),
export:()=>exportCsv(),
unseen:()=>{},done:()=>toast('الزرار ده لسه مش متاح'),make:()=>openRoute('invoices'),
cancel:()=>modal('إلغاء المستند','<p>هل تريد إلغاء هذا المستند؟</p>','تأكيد'),
save:()=>{if(window.__ownSave&&window.__ownSave[String(typeof ROUTE!=='undefined'?ROUTE:'')])return;if(!validate(scr()))return;try{window.__unbuiltSave=window.__unbuiltSave||[];var __rk=String(typeof ROUTE!=='undefined'?ROUTE:'');if(window.__unbuiltSave.indexOf(__rk)<0)window.__unbuiltSave.push(__rk)}catch(_){};toast('الحفظ فى الشاشة دى لسه مش مبني')},
fold:b=>{const o=b.parentElement.classList.toggle('open');b.setAttribute('aria-expanded',o)},
level:()=>$('#levels').insertAdjacentHTML('beforeend',level()),rm:b=>b.parentElement.remove(),
prev:()=>{const st=window.__LST&&window.__LST[L.key];if(st&&st.size&&st.paged&&!(L.q||L.pill)&&L.page<=0&&(st.spage||0)>0){window.__lstGo(L.key,st.spage-1,'last');return}L.page--;table()},next:()=>{const st=window.__LST&&window.__LST[L.key];if(st&&st.size&&st.paged&&!(L.q||L.pill)){const n=visibleRows().length,pg=Math.max(1,Math.ceil(n/20));if(L.page>=pg-1&&st.total!=null&&(st.spage||0)*st.size+n<st.total){window.__lstGo(L.key,(st.spage||0)+1,'first');return}}L.page++;table()},
unsel:()=>{L.sel.clear();table()},bulk:()=>toast('الحذف الجماعي من زرار «حذف» — في العملاء والأصناف بس'),
bulkSend:()=>toast('الإرسال الجماعي مش مدعوم من الـAPI'),
bulkCancel:()=>bulkVoid(),
bulkDel:()=>bulkDelete(),
clear:()=>{L.q='';L.pill=null;L.sort=null;L.date='كل الأوقات';$('#q').value='';$$('#screen .pills .on').forEach(x=>x.classList.remove('on'));table();const dl=$('#dlabel');if(dl)dl.textContent='كل الأوقات'},
cols:b=>popover(b,'<div class="ttl">تخصيص الأعمدة</div>'+L.d.cols.map((c,i)=>`<label><input type="checkbox" data-colshow="${i}" ${L.hidden.has(i)?'':'checked'} ${i<1?'disabled':''}>${c[0]}</label>`).join(''),'wide'),
sort:b=>popover(b,'<div class="ttl">ترتيب حسب</div>'+L.d.cols.map((c,i)=>`<button data-sort="${i}" class="${L.sort===i?'on':''}">${c[0]}</button>`).join('')),
date:b=>popover(b,['كل الأوقات','اليوم','أمس','آخر 7 أيام','آخر 30 يوم','نطاق مخصص'].map(t=>`<button data-date="${t}" class="${L.date===t?'on':''}">${t}</button>`).join('')),
more:b=>popover(b,[['bookmark','المحفوظة','save'],['download','تصدير','export'],['upload','استيراد','import']].map(([i,t,a])=>`<button data-more="${a}">${icon(i,13)}${t}</button>`).join('')),
quick:b=>popover(b,'<div class="ttl">حقول الفلاتر السريعة</div>'+['قناة البيع','المجموعة','منطقة المبيعات'].map(t=>`<label><input type="checkbox">${t}</label>`).join(''),'wide'),
fields:b=>popover(b,'<div class="ttl">اختر الحقول الإضافية التي تريد إظهارها</div>'+['قناة البيع','المسمى الوظيفي','الموقع الإلكتروني','العملة الافتراضية','قائمة الأسعار الافتراضية','شروط الدفع'].map(t=>`<label>${sw(t)}</label>`).join(''),'wide'),
filter:b=>{
const p=$('#fpanel');L.filters=!L.filters;b.classList.toggle('on',L.filters);p.hidden=!L.filters;
const line=()=>`<div class="fline">${select2(L.d.cols.map((c,i)=>(i?'':'*')+c[0]),'الحقل')}${select2(['*يحتوي','يساوي'])}${input('القيمة...','','data-fv')}<button class="b sq" data-act="rm" aria-label="حذف الفلتر">✕</button></div>`;
L.line=line;p.innerHTML=`<div class="card panel"><h4>الفلاتر المتقدمة<button data-act="filter2" aria-label="إغلاق">✕</button></h4><div id="flines">${line()}</div><div class="acts">${btn('تطبيق الفلاتر','check','p','data-act="apply"')}${btn('مسح','','g','data-act="clear"')}${btn('إضافة فلتر','plus','','data-act="addf"')}</div></div>`;
},
filter2:()=>ACT.filter($('[data-act="filter"]')),
addf:()=>$('#flines').insertAdjacentHTML('beforeend',L.line()),
apply:()=>{L.q=$('[data-fv]')?.value.trim()||'';table()}
};
function salesClick(e){
const t=e.target, b=t.closest('button,[data-act]');
if(t.dataset.all!==undefined){const r=visibleRows().slice(L.page*20,L.page*20+20);r.forEach(x=>t.checked?L.sel.add(x.id):L.sel.delete(x.id));return table()}
if(t.dataset.ck!==undefined){t.checked?L.sel.add(+t.dataset.ck):L.sel.delete(+t.dataset.ck);return table()}
const th=t.closest('th[data-col]');if(th&&!t.dataset.rz){const i=+th.dataset.col;L.dir=L.sort===i?-L.dir:1;L.sort=i;return table()}
if(b){
const d=b.dataset;
if(d.modal)return MODALS[d.modal]();
if(d.go)return openRoute(d.go,d.title);
if(d.view){L.paper=d.view==='paper';$$('[data-view]').forEach(x=>x.classList.toggle('on',x===b));return table()}
if(d.pill){L.pill=L.pill===d.pill?null:d.pill;L.page=0;$$('[data-pill]').forEach(x=>x.classList.toggle('on',x.dataset.pill===L.pill));return table()}
if(d.kind||d.exp!==undefined){[...b.parentElement.children].forEach(x=>x.classList.toggle('on',x===b));var _dc=$('[data-company]');if(d.kind&&_dc)_dc.hidden=d.kind==='person';if(d.exp){/* v1483: showExpenses مش موجودة — الزرار اتشال، محتاج ميزة */;return}}
if(d.act){if(ACT[d.act])return ACT[d.act](b);if(e&&e.defaultPrevented)return;try{toast('الزرار «'+String(b.textContent||'').trim().slice(0,40)+'» مش متوصل بأي إجراء في الشاشة دى')}catch(e){console.warn('[v701] dead act',d.act,e)}return}
}
const row=t.closest('tr[data-row]');
if(row&&!t.closest('.ck'))if(L.d.open)return openRoute(L.d.open);return; /* v188: مفيش توست اعتذار، صف مالوش شاشة مفيش عليه دوسة */
}
scr().addEventListener('click',e=>{if(!e.target.closest('[data-act="cols"],[data-act="sort"],[data-act="date"],[data-act="more"],[data-act="quick"],[data-act="fields"]'))closePop();salesClick(e)});
scr().addEventListener('input',e=>{
if(e.target.id==='q'){L.q=e.target.value.trim();L.page=0;table()}
if(e.target.id==='cfgq')$$('.mcard').forEach(c=>c.hidden=!c.textContent.includes(e.target.value.trim()));
e.target.closest('.field2')?.classList.remove('bad');
});
document.addEventListener('click',e=>{
const p=e.target.closest('.pop');
if(!p){closePop();return}
e.stopPropagation();
const b=e.target.closest('button'),i=e.target.dataset.colshow;
if(i!==undefined){e.target.checked?L.hidden.delete(+i):L.hidden.add(+i);return table()}
if(!b)return;
if(b.dataset.sort!==undefined){L.sort=+b.dataset.sort;L.dir=1;closePop();return table()}
if(b.dataset.date){var _d902=b.dataset.date;closePop();try{if(window.__v902setDate){window.__v902setDate(L,_d902);return}}catch(_e902){}L.date=_d902;var _l902=$('#dlabel');if(_l902)_l902.textContent=_d902;return}
closePop();toast('الزرار ده لسه مش متاح');
},true);
addEventListener('keydown',e=>{if(e.key==='Escape'){closePop();closeModal()}});
$('#scroll').addEventListener('scroll',closePop,{passive:true});
function goSales(label){
const b=$$('#nav .sub button').find(x=>x.textContent===label);if(!b)return;
const head=b.closest('.sub').previousElementSibling;head.setAttribute('aria-expanded','true');select(b);
}
$('#pane').addEventListener('click',e=>{
const q=e.target.closest('.quick');if(!q)return;
const to={'العملاء':'العملاء','فاتورة جديدة':'فواتير المبيعات','عرض سعر جديد':'عروض الأسعار','سند جديد':'سندات القبض والصرف','أمر شراء جديد':'أوامر الشراء'}[q.querySelector('b').textContent];
if(to){e.stopPropagation();goSales(to)}
});
(()=>{
Object.assign(STATUS,{'مفتوح':'blue','مفقودة':'red','ملغي':'','للتسليم والفوترة':'violet','للفوترة':'orange','للتسليم':'blue','مسدد جزئياً':'blue','معطل':'','بانتظار الموافقة':'orange','مرفوض':'red'});
const people=['أحمد سالم','محمود حسن','منى عادل','كريم فتحي','سارة نبيل','يوسف طارق'];
const who=[];
const pick=(a,i)=>a[i%a.length];
const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const date=i=>{const d=new Date(2026,11,8-i*2);return `${d.getDate()} ${MON[d.getMonth()]} 2026`};
const later=i=>{const d=new Date(2026,11,22-i*2);return `${d.getDate()} ${MON[d.getMonth()]} 2026`};
const amount=i=>i===3?1284750.5:((i*7919)%97+3)*150;
const code=(pre,n,i)=>`${pre}-2026-${String(n-i).padStart(5,'0')}`;
const many=function(){return []};
const total=(rows,col,vals,match)=>rows.reduce((s,_,i)=>s+(!match||match(plain(rows[i][col]))?vals[i]:0),0);
const count=(rows,col,v)=>rows.filter(r=>plain(r[col])===v).length;
const set=(key,rows,stats)=>{/* صفوف حقيقية من الحي بس */if(LISTS[key]&&LISTS[key].stats)LISTS[key].stats.forEach(s=>s[2]='لم يُسجَّل');};
Object.keys(LISTS).forEach(function(k){var d=LISTS[k];if(d&&d.stats)d.stats.forEach(function(st){st[2]='لم يُسجَّل'})});
const money2=v=>v<0?`<span style="color:var(--red)">${egp(v)}</span>`:egp(v);
const customers=[];
set('customers',customers,[0,0,0,0]);
const qa=many(28,amount);
const q=many(28,(i,n)=>[code('QTN',n,i),cust(pick(who,i)),st(pick(['مفتوح','مطلوبة','مسودة','مفتوح','مفقودة','ملغي'],i)),date(i),later(i),egp(qa[i])]);
set('quotations',q,[egp(total(q,2,qa)),count(q,2,'مفتوح'),count(q,2,'مطلوبة'),count(q,2,'مفقودة')]);
const oa=many(31,amount);
const o=many(31,(i,n)=>{const s=pick(['للتسليم والفوترة','مكتمل','للفوترة','للتسليم','مكتمل','مسودة','ملغي'],i);const done=s==='مكتمل';
return [code('SAL-ORD',n,i),cust(pick(who,i+2)),st(s),tg(pick(['يدوي','متجر إلكتروني'],i)),date(i),later(i),egp(oa[i]),done||s==='للفوترة'?'100%':'0%',done||s==='للتسليم'?'100%':'0%']});
set('orders',o,[egp(total(o,2,oa)),count(o,2,'للتسليم'),count(o,2,'للفوترة'),count(o,2,'مكتمل')]);
const da=many(18,amount);
const dn=many(18,(i,n)=>{const s=pick(['للفوترة','مكتمل','مكتمل','مسودة','مرتجع','ملغي'],i);
return [code('MAT-DN',n,i),cust(pick(who,i+4)),st(s),tg('يدوي'),date(i),egp(da[i]),s==='مكتمل'?'100%':'0%']});
set('delivery-notes',dn,[egp(total(dn,2,da)),count(dn,2,'للفوترة'),count(dn,2,'مكتمل'),count(dn,2,'مرتجع')]);
const ia=many(42,i=>i%9===1?-amount(i):amount(i));
const inv=many(42,(i,n)=>{const s=ia[i]<0?'مرتجع':pick(['غير مسدد','مدفوعة','متأخر السداد','مسدد جزئياً','مدفوعة','مسودة','ملغي'],i); const left=['غير مسدد','متأخر السداد'].includes(s)?ia[i]:s==='مسدد جزئياً'?ia[i]/2:0; return [code('ACC-SINV',n,i),pick(who,i),st(s),tg(pick(['يدوي','متجر إلكتروني','نقطة بيع'],i)),date(i),later(i),money2(ia[i]),egp(left)]}); const sumIf=s=>egp(total(inv,2,ia,x=>x===s));
set('invoices',inv,[egp(total(inv,2,ia,x=>!['مسودة','ملغي'].includes(x))),sumIf('مسودة'),sumIf('متأخر السداد'),sumIf('مدفوعة'),egp(Math.abs(total(inv,2,ia,x=>x==='مرتجع')))]);
const cr=many(9,(i,n)=>{const s=pick(['مرتجع','مرتجع','مسودة'],i);return [code('ACC-SINV',200+n,i),cust(pick(who,i+1)),code('ACC-SINV',100+n,i),st(s),date(i),money2(-amount(i))]});
set('credit-notes',cr,[egp(cr.reduce((s,_,i)=>s+amount(i),0)),count(cr,3,'مسودة'),count(cr,3,'مرتجع')]);
const reps=people.map((n,i)=>[`SP-${String(i+1).padStart(3,'0')}`,n,pick(['Sales Team','فريق القاهرة','فريق الإسكندرية'],i),'فردي',st(i===4?'معطل':'مفعّل')]);
set('sales-persons',reps,[reps.length,count(reps,4,'مفعّل'),reps.length,3]);
LISTS['sales-persons'].pillCol=4;
set('loyalty-programs',[['LP-001','LP-001','برنامج النقاط الذهبية','مستوى واحد','1 يناير 2026','31 ديسمبر 2026'],['LP-002','LP-002','عملاء الجملة','متعدد المستويات','1 مارس 2026',''],['LP-003','LP-003','عروض المواسم','مستوى واحد','1 نوفمبر 2026','31 يناير 2027']]);
const teams=[];
const teamRows=teams.map(([a,b,c,d])=>`<tr><td class="k">${a}<small>${b}</small></td><td>${c}</td><td>${d}</td><td>${btn('تعديل','pencil','','data-modal="team"')}</td></tr>`).join('');
const base=PAGES['sales-teams'].html;
PAGES['sales-teams'].html=()=>base().replace(/<tbody>.*<\/tbody>/,`<tbody>${teamRows}</tbody>`);
/* v168: اتشال جدول مصروفات المناديب التجريبي */
})();
const BUY_ROUTES=window.ROUTES_ONE;/* v1487: alias للمصدر الواحد */
(()=>{
const SEC='المشتريات';
Object.assign(STATUS,{'للاستلام والفوترة':'violet','للاستلام':'blue'});
const vendors=[];
const pick=(a,i)=>a[i%a.length];
const many=function(){return []};
const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const day=(base,i)=>{const d=new Date(2026,11,base-i*2);return `${d.getDate()} ${MON[d.getMonth()]} 2026`};
const code=(pre,n,i)=>`${pre}-2026-${String(n-i).padStart(5,'0')}`;
const amount=i=>i===2?876540.25:((i*6131)%89+4)*175;
const sum=(rows,col,vals,ok)=>rows.reduce((s,r,i)=>s+(!ok||ok(plain(r[col]))?vals[i]:0),0);
const count=(rows,col,v)=>rows.filter(r=>plain(r[col])===v).length;
const red=v=>`<span style="color:var(--red)">${egp(v)}</span>`;
const list=(key,def,rows)=>LISTS[key]={...def,sec:SEC,rows:()=>[]};
const sup=[];
list('suppliers',{t:'الموردون',add:'مورد جديد',addTo:'suppliers/new',io:1,pills:['مفعّل','معطل'],pillCol:6,
stats:[['users','violet',sup.length,'إجمالي الموردين'],['circle-check','green',count(sup,6,'مفعّل'),'الموردون النشطون'],['building-2','blue',count(sup,2,'شركة'),'موردو الشركات'],['user-check','orange',count(sup,2,'فرد'),'الموردون الأفراد']],
cols:[['اسم المورد',230],['مجموعة الموردين',140],['النوع',90],['الدولة',90],['رقم الموبايل',140],['البريد الإلكتروني',190],['الحالة',100]]},sup);
const pa=many(27,amount);
const po=many(27,(i,n)=>{const s=pick(['للاستلام والفوترة','مكتمل','للفوترة','للاستلام','مكتمل','مسودة','ملغي'],i);
return [code('PUR-ORD',n,i),pick(vendors,i),st(s),day(8,i),day(22,i),egp(pa[i]),s==='مكتمل'||s==='للفوترة'?'100%':'0%',s==='مكتمل'||s==='للاستلام'?'100%':'0%']});
list('purchase-orders',{t:'أوامر الشراء',add:'أمر شراء جديد',io:1,date:1,pills:['مسودة','للاستلام والفوترة','للفوترة','للاستلام','مكتمل','ملغي'],pillCol:2,
stats:[['banknote','violet',egp(sum(po,2,pa)),'الإجمالي'],['package','orange',count(po,2,'للاستلام'),'للاستلام'],['file-text','red',count(po,2,'للفوترة'),'للفوترة'],['circle-check','green',count(po,2,'مكتمل'),'مكتمل']],
cols:[['رقم الأمر',180],['المورد',200],['الحالة',140],['التاريخ',130],['تاريخ الاستلام',130],['المبلغ',130],['نسبة الاستلام',110],['نسبة الفوترة',100]]},po);
const ra=many(19,i=>amount(i+3));
const rc=many(19,(i,n)=>{const s=pick(['للفوترة','مكتمل','مكتمل','مسودة','مرتجع','ملغي'],i);
return [code('MAT-PRE',n,i),pick(vendors,i+2),st(s),'المخزن الرئيسي',day(8,i),egp(ra[i]),s==='مكتمل'?'100%':'0%']});
list('receipts',{t:'إذونات الاستلام',add:'إذن استلام جديد',addTo:'receipts-new',io:1,date:1,pills:['مسودة','للفوترة','مكتمل','ملغي','مرتجع'],pillCol:2,
stats:[['banknote','violet',egp(sum(rc,2,ra)),'إجمالي الاستلامات'],['file-text','orange',count(rc,2,'للفوترة'),'للفوترة'],['circle-check','green',count(rc,2,'مكتمل'),'مكتملة'],['rotate-ccw','red',count(rc,2,'مرتجع'),'مرتجعات']],
cols:[['الاسم',180],['المورد',200],['الحالة',110],['المستودع',130],['التاريخ',130],['الإجمالي',130],['نسبة الفوترة',100]]},rc);
list('purchase-returns',{t:'مرتجعات المشتريات',add:null,io:1,date:1,pills:['ساري','ملغي'],pillCol:7,
cols:[['رقم المرتجع',140],['أمر الشراء',120],['المورد',150],['التاريخ',105],['الإجمالي',115],['خصم من المستحق',115],['استرداد نقدي',105],['الحالة',185]]},[]);
const va=many(36,i=>i%9===4?-amount(i):amount(i));
const pi=many(36,(i,n)=>{const s=va[i]<0?'مرتجع':pick(['غير مسدد','مدفوعة','متأخر السداد','مسدد جزئياً','مدفوعة','مسودة','ملغي'],i);
const left=['غير مسدد','متأخر السداد'].includes(s)?va[i]:s==='مسدد جزئياً'?va[i]/2:0;
return [code('ACC-PINV',n,i),pick(vendors,i+1),st(s),`<bdi dir="ltr">SUP-${4100+i}</bdi>`,day(8,i),day(22,i),va[i]<0?red(va[i]):egp(va[i]),egp(left)]}); const when=s=>egp(sum(pi,2,va,x=>x===s));
list('purchase-invoices',{t:'فواتير المشتريات',add:'فاتورة جديدة',addTo:'purchase-invoices-new',date:1,pills:['مسودة','غير مسدد','متأخر السداد','مسدد جزئياً','مدفوعة','ملغي'],pillCol:2,
stats:[['banknote','violet',egp(sum(pi,2,va,x=>!['مسودة','ملغي'].includes(x))),'إجمالي المشتريات'],['file-text','orange',when('مسودة'),'مسودة'],['circle-alert','red',when('متأخر السداد'),'متأخرة'],['circle-check','green',when('مدفوعة'),'المسدد'],['rotate-ccw','red',egp(Math.abs(sum(pi,2,va,x=>x==='مرتجع'))),'المرتجع']],
cols:[['رقم الفاتورة',180],['المورد',200],['الحالة',120],['رقم فاتورة المورد',130],['التاريخ',130],['تاريخ الاستحقاق',130],['المبلغ',130],['المتبقي',120]]},pi);
const na=many(8,i=>amount(i+5));
const dn=many(8,(i,n)=>[code('ACC-PINV',300+n,i),pick(vendors,i+3),code('ACC-PINV',100+n,i),st(i%3===2?'مسودة':'مرتجع'),day(8,i),red(-na[i])]);
list('debit-notes',{t:'إشعارات مدينة',add:'إشعار مدين جديد',addTo:'debit-note-new',date:1,pills:['مسودة','مرتجع','ملغي'],pillCol:3,
stats:[['banknote','violet',egp(na.reduce((a,b)=>a+b,0)),'إجمالي الإشعارات المدينة'],['file-text','orange',count(dn,3,'مسودة'),'مسودة'],['circle-check','green',count(dn,3,'مرتجع'),'معتمد']],
cols:[['رقم الإشعار',180],['المورد',200],['مرتجع مقابل',180],['الحالة',100],['التاريخ',130],['المبلغ',130]]},dn);
PAGES['suppliers/new']={t:'مورد جديد',up:'suppliers',sec:SEC,html:()=>`${formHead('مورد جديد',btn('حفظ','save','p','data-act="save"'))}
<div class="card sec"><div class="top"><h4>المعلومات الأساسية</h4><div class="pills"><button class="on" data-kind="company">شركة</button><button data-kind="person">فرد</button></div></div><div class="cols" style="--n:3"><div data-company>${field('اسم الشركة',input('اسم الشركة'),1)}</div>${field('مجموعة الموردين',select2(['مواد خام','تعبئة وتغليف','خدمات']))}${field('الدولة',select2(['*مصر','السعودية']))}</div></div><div class="card sec"><h4>تفاصيل الاتصال</h4><div class="cols">${field('الاسم الأول',input('الاسم الأول'))}${field('اسم العائلة',input('اسم العائلة'))}${field('البريد الإلكتروني',input('email@example.com','','type="email"'))}${field('رقم الموبايل',phone())}</div></div>
${fold('العنوان','اختياري',`<div class="cols">${field('العنوان',input('الشارع والمبنى'))}${field('المدينة',input('المدينة'))}</div>`)}
<div class="card sec"><h4>الضريبة والدفع</h4><div class="cols" style="--n:3">${field('الرقم الضريبي',input('رقم التعريف الضريبي'))}${field('شروط الدفع',select2(['الدفع عند التسليم','صافي 15 يوم','صافي 30 يوم']))}</div></div>`};
PAGES['cash-expense']={t:'مصروفات نقدية',back:'suppliers',sec:SEC,html:()=>`<div style="width:min(520px,100%);margin:0 auto;display:flex;flex-direction:column;gap:14px">${formHead('مصروف نقدي','','مصروف مدفوع من خزينة أو بنك')}
<div class="card sec" style="display:flex;flex-direction:column;gap:14px">
<div class="field2"><label>المبلغ *</label><div class="phone"><span>EGP</span><input class="ctl" id="ce-amount" inputmode="decimal" placeholder="0.00" style="font-size:15px;font-weight:700"></div></div>
<div class="field2"><label>فئة المصروف *</label><select class="ctl" id="ce-cat"><option value="">بيتم التحميل…</option></select></div>
<div class="field2"><label>مدفوع من *</label><select class="ctl" id="ce-treasury"><option value="">بيتم التحميل…</option></select></div>
<div class="field2"><label>طريقة الدفع</label><select class="ctl" id="ce-pm"><option value="نقدي">نقدي</option><option value="تحويل بنكي">تحويل بنكي</option><option value="شيك">شيك</option></select></div>
<div class="field2"><label>التاريخ</label><input class="ctl" id="ce-date" type="date" dir="ltr"></div>
<div class="field2"><label>الوصف</label><textarea class="ctl" id="ce-desc" placeholder="مثلاً: مستلزمات مكتب"></textarea></div>
<div>${btn('تسجيل المصروف','zap','p','data-act="expense"')}</div></div></div>`};
window.bkTruthPaint=function(force){
 try{
  if(typeof ROUTE!=='undefined'&&ROUTE!=='backup-settings')return;
  var sc=document.getElementById('screen'); if(!sc)return;
  var _now=Date.now();
  var box=function(){
   var t=sc.querySelector('#bkTruth'); if(t)return t;
   var card=document.createElement('div'); card.className='card sec'; card.id='bkTruthCard'; card.style.marginTop='14px';
   card.innerHTML='<div class="phead"><div><b>حالة النسخ الاحتياطي</b> <span class="mut" style="font-size:11px">نية · واقع · خدمة</span></div></div>';
   t=document.createElement('div'); t.id='bkTruth'; t.style.marginTop='10px'; card.appendChild(t);
   var ref=document.getElementById('bkAcctAdd');
   var anchor=ref?(ref.closest?ref.closest('.card'):null):null;
   if(!anchor){ var rr=document.getElementById('bkRuns'); anchor=rr?(rr.closest?rr.closest('.card'):null):null; }
   if(anchor&&anchor.parentNode) anchor.parentNode.insertBefore(card,anchor); else sc.appendChild(card);
   return t;
  };
  var esc=function(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
  var C={neu:['#d8dee8','#f8fafc'],warn:['#f0b429','#fffbea'],bad:['#f0a9a9','#fdf3f3']};
  var blk=function(title,sub,body,c){
   return '<div style="border:1px solid '+c[0]+';background:'+c[1]+';border-radius:10px;padding:10px 12px;margin-bottom:8px">'+
    '<div style="font-weight:700;font-size:12.5px">'+title+(sub?' <span style="font-weight:400;opacity:.7;font-size:11px">'+sub+'</span>':'')+'</div>'+
    '<div style="margin-top:5px;font-size:12.5px;line-height:1.95">'+body+'</div></div>';
  };
  var paint=function(o,runs,runsTotal){
   var t=box(); if(!t)return;
   var g=function(){for(var i=0;i<arguments.length;i++){var k=arguments[i];var v=(o&&typeof o==='object')?o[k]:undefined;if(v!==undefined&&v!==null&&v!=='')return v;}return '';};
   var en=(o&&typeof o==='object')?o.enabled:undefined;
   var ih=g('intervalHours','interval_hours');
   var bt=g('backupTimes','backup_times');
   var em=String(g('accountEmail','account_email')||'');
   var times=Array.isArray(bt)?bt.join(' · '):String(bt||'');
   var s1='الحالة: <b>'+(en===true?'مفعّل':(en===false?'مقفول':'مش مقروء'))+'</b>';
   s1+=' · التكرار: <b>'+(ih?('كل '+ih+' ساعة'):'مش محدد')+'</b>';
   s1+=' · المواعيد: <b>'+(times?esc(times):'مش محددة')+'</b>';
   s1+='<div style="margin-top:4px">الحساب المستخدم حاليًا (من الإعدادات): <b>'+(em?esc(em):'مفيش حساب مسجّل')+'</b></div>';
   var s2='';
   if(runs===null){ s2='<span style="opacity:.75">بيتم قراءة سجل التشغيل…</span>'; }
   else if(!runs.length){ s2='<b>مفيش نسخة احتياطية مسجّلة.</b> سجل التشغيل فاضى — مفيش دليل إن نسخة اتعملت.'; }
   else {
    var r0=runs[0]||{};
    var when=String(r0.startedAt /* عقد مختلط — الاحتياطى مقصود */ ||r0.started_at||r0.finishedAt /* عقد مختلط — الاحتياطى مقصود */ ||r0.finished_at||'');
    var wt='';
    if(when){ var d=new Date(when);
     if(!isNaN(d.getTime())){ var p2=function(x){return ('0'+x).slice(-2)}; var hh=d.getHours(), ap=(hh<12?'ص':'م'), h12=hh%12; if(h12===0)h12=12;
      wt=p2(d.getDate())+'/'+p2(d.getMonth()+1)+'/'+d.getFullYear()+' '+h12+':'+p2(d.getMinutes())+' '+ap;
     } else { wt=when.slice(0,16).replace('T',' '); } }
    var stt=String(r0.status||'');
    var sz=(r0.fileSize!=null)?r0.fileSize:((r0.file_size!=null)?r0.file_size:null);
    var szt='';
    if(sz!=null&&sz!==''&&!isNaN(Number(sz))){ var nb=Number(sz); szt=(nb>=1048576?(nb/1048576).toFixed(1)+' ميجا':(nb>=1024?Math.round(nb/1024)+' كيلو':nb+' بايت')); }
    s2='آخر تشغيل مسجّل: <b>'+(wt||'الوقت مش مقروء')+'</b> · الحالة: <b>'+(stt==='success'?'نجح':(stt==='failed'?'فشل':(stt||'مش مسجّلة')))+'</b>'+(szt?(' · الحجم: <b>'+szt+'</b>'):'');
    var fname=String(r0.fileName /* عقد مختلط — الاحتياطى مقصود */ ||r0.file_name||'');
    if(fname) s2+='<input readonly class="ctl" dir="ltr" style="margin-top:4px;font-size:11.5px;direction:ltr;text-align:start" value="'+esc(fname)+'">';
    if(r0.error) s2+='<div style="font-size:11.5px;margin-top:2px">سبب الفشل: '+esc(String(r0.error).slice(0,160))+'</div>';
    var tot=(runsTotal!=null&&isFinite(Number(runsTotal)))?Number(runsTotal):null;
    if(tot!==null) s2+='<div style="font-size:11.5px;opacity:.75;margin-top:2px">عدد التشغيلات المسجّلة: '+tot+'</div>';
   }
   var s3='<b>الجدولة التلقائية مش شغالة دلوقتى.</b> مفيش مجدول بيشغّل النسخ لوحده، فالنسخ مش بيحصل تلقائى.';
   if(en===true) s3+='<div style="margin-top:3px;font-size:11.5px">الفلاج «مفعّل» ده <b>نية</b> متسجّلة بس — مش دليل إن حاجة بتشتغل.</div>';
   t.innerHTML=blk('١) الإعداد','نيّة — اللى متسجّل فى الإعدادات',s1,C.neu)
     +blk('٢) آخر نسخة فعلية','واقع — من سجل التشغيل',s2,C.warn)
     +blk('٣) الجدولة التلقائية','حالة الخدمة',s3,C.bad);
  };
  if(!force&&window.__bkTruthData&&(_now-(window.__bkTruthAt||0))<5000){
   try{ paint(window.__bkTruthData.s,window.__bkTruthData.r,window.__bkTruthData.t); }catch(_){}
   return;
  }
  if(!force&&window.__bkTruthBusy)return;
  window.__bkTruthAt=_now; window.__bkTruthBusy=1;
  paint(null,null);
  var got={s:null,r:null,t:null};
  var go=function(){ if(got.s!==null&&got.r!==null){ window.__bkTruthBusy=0; window.__bkTruthData={s:got.s,r:got.r,t:got.t}; paint(got.s,got.r,got.t); } };
  SB.rpc('rpc_backup_settings_json',{}).then(function(res){ got.s=(res&&(res.data||res))||{}; go(); }).catch(function(){ got.s={}; go(); });
  SB.rpc('rpc_format_backups_list',{p_limit:5}).then(function(res){
   var o=(res&&(res.data||res))||{};
   got.r=Array.isArray(o.rows)?o.rows:(Array.isArray(o)?o:[]);
   got.t=(o.total!=null?o.total:((o.totals&&o.totals.runs!=null)?o.totals.runs:null));
   go();
  }).catch(function(){ got.r=[]; got.t=null; go(); });
 }catch(e){try{window.__swallow&&window.__swallow('L955',e)}catch(_){}}
};
window.ceFill=function(){
 try{
  if(typeof ROUTE!=='undefined'&&ROUTE!=='cash-expense')return;
  var c=document.getElementById('ce-cat'), t=document.getElementById('ce-treasury'), d=document.getElementById('ce-date');
  if(d&&!d.value){var _n=new Date();var _p=function(x){return ('0'+x).slice(-2)};d.value=_n.getFullYear()+'-'+_p(_n.getMonth()+1)+'-'+_p(_n.getDate());}
  if(!c||!t)return;
  if(!c.__w){ c.__w=1;
   SB.rpc('rpc_expense_categories_list',{p_search:null,p_include_inactive:false,p_page:1,p_size:200}).then(function(r){
    var rows=(r&&(r.rows||r.data))||[];
    if(!rows.length){c.innerHTML='<option value="">مفيش فئات مصروفات مسجّلة — أضفها من إعدادات المصروفات</option>';return;}
    c.innerHTML='<option value="">اختر الفئة…</option>'+rows.map(function(x){return '<option value="'+window.__esc(x.id)+'">'+window.__esc(x.name)+(x.accountName?(' — '+x.accountName):'')+'</option>'}).join('');
   }).catch(function(e){c.innerHTML='<option value="">'+window.__failText(e)+'</option>'});
  }
  if(!t.__w){ t.__w=1;
   SB.rpc('rpc_cash_accounts',{p_search:null,p_page:1,p_size:100}).then(function(r){
    var rows=(r&&(r.rows||r.data))||[];
    if(!rows.length){t.innerHTML='<option value="">مفيش خزائن أو بنوك مسجّلة</option>';return;}
    t.innerHTML='<option value="">اختر الخزينة…</option>'+rows.map(function(x){return '<option value="'+window.__esc(x.id)+'">'+window.__esc(x.name)+(x.type?(' — '+x.type):'')+'</option>'}).join('');
   }).catch(function(e){t.innerHTML='<option value="">'+window.__failText(e)+'</option>'});
  }
 }catch(e){try{window.__swallow&&window.__swallow('L977',e)}catch(_){}}
};
ACT.expense=function(){
 if(!validate(scr()))return;
 var g=function(id){var el=document.getElementById(id);return el?String(el.value||'').trim():''};
 var txt=function(id){var el=document.getElementById(id);return (el&&el.selectedOptions&&el.selectedOptions[0])?String(el.selectedOptions[0].textContent||'').trim():''};
 var amt=g('ce-amount'), catId=g('ce-cat'), treId=g('ce-treasury'), d=g('ce-date'), desc=g('ce-desc'), pm=g('ce-pm')||'نقدي';
 if(!amt||Number(amt)<=0){toast('اكتب مبلغ أكبر من صفر');return;}
 if(!catId){toast('اختر فئة المصروف');return;}
 if(!treId){toast('اختر الخزينة اللي هيدفع منها');return;}
 modal('تأكيد تسجيل المصروف','<div style="line-height:2">المبلغ: <b>'+amt+' ج.م</b><br>الفئة: <b>'+txt('ce-cat')+'</b><br>مدفوع من: <b>'+txt('ce-treasury')+'</b><br>طريقة الدفع: <b>'+pm+'</b><br>التاريخ: <b>'+d+'</b></div>','تسجيل المصروف',function(){
  SB.rpc('rpc_add_expense',{p_main_category:null,p_amount:Number(amt),p_sub_category:null,p_description:desc||null,p_is_recurring:false,p_recurrence_days:null,p_is_fixed_asset:false,p_payment_method:pm,p_employee_id:null,p_bonus:null,p_expense_date:d||null,p_treasury_account_id:treId,p_useful_life_months:null,p_depreciation_method:null,p_entry_date:d||null,p_category_id:catId}).then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_add_expense')}catch(_){}return}
   var dd=(res&&(res.data||res))||{};
   toast('اتسجل المصروف'+(dd.number||dd.expenseNo?(' رقم '+(dd.number||dd.expenseNo)):''));
   openRoute('cash-expense');
  }).catch(function(e){ toast(window.__failText(e)); });
 });
};
PAGES['buy-import']={t:'استيراد',up:'suppliers',sec:SEC,html:PAGES['import'].html};
const cards=[['users','مجموعات الموردين','عرض وإدارة مجموعات الموردين.'],['calendar','شروط الدفع','عرض وإدارة شروط الدفع.'],['calendar','قواعد شروط الدفع','عرض وإدارة قواعد شروط الدفع.','payment-term-rules'],['circle-dollar-sign','قوائم أسعار الشراء','عرض وإدارة قوائم الأسعار.'],['file-text','الشروط والأحكام','عرض وإدارة الشروط والأحكام.'],['file-text','قوالب أوامر الشراء','عرض وإدارة قوالب الطباعة.']];
PAGES['buy-config']={t:'الإعدادات والبيانات الأساسية',sec:SEC,html:()=>`<div class="card sec phead"><div class="ptitle"><span class="chip violet">${icon('shopping-bag')}</span><div><h2>إعدادات المشتريات</h2><small>إدارة إعدادات الوحدة وبياناتها الأساسية من مكان واحد.</small></div></div><div class="sbox" style="margin:0;max-width:240px">${icon('search')}<input id="cfgq" placeholder="البحث في الإعدادات..." aria-label="بحث في الإعدادات"></div></div><h3>البيانات الأساسية <span class="count">${cards.length}</span></h3><div class="cards3">${cards.map(mcard).join('')}</div>`};
})();
(()=>{
const S={acc:'المحاسبة',inv:'المخزون',pos:'نقاط البيع',fin:'المالية',fleet:'إدارة الأسطول',hr:'الموارد البشرية',mfg:'التصنيع',prj:'المشاريع',ast:'الأصول',md:'بيانات رئيسية',buy:'المشتريات'};
Object.assign(STATUS,{'قيد الانتظار':'orange','مفتوح':'blue','ملغي':'red','مجموعة':'orange','مركز تكلفة':'violet','مفعّل':'green'});
const R=(sec,key,def,rows)=>LISTS[key]={...def,sec,imp:'imp-'+key,rows:()=>[]};
const P=(sec,key,t,html,rest={})=>PAGES[key]={t,sec,html,...rest};
const imp=(sec,key)=>PAGES['imp-'+key]={t:'استيراد',up:key,sec,html:PAGES['import'].html};
const route=(sec,map)=>{ROUTES2[sec]=map;CFG2[sec]=Object.values(map)[0]};
const num=v=>v.toLocaleString('en-US',{minimumFractionDigits:2});
const badge='<span class="unsaved" hidden>تغييرات غير محفوظة</span>';
const form=(title,up,sec,cards,opt={})=>`<div data-form>${formHead(title,(opt.pre||'')+badge+btn(opt.save||'حفظ','save','p',`data-act="save" ${opt.dis?'disabled':''}`))}${opt.note?`<div class="note" style="margin-bottom:14px">${opt.note}</div>`:''}${opt.steps||''}${cards.map(([t,n,fs])=>`<div class="card sec" style="margin-bottom:14px">${t?`<h4>${t}</h4>`:''}<div class="cols" style="--n:${n}">${fs.map(([l,c,r])=>field(l,c,r)).join('')}</div></div>`).join('')}</div>`;
const dt=(v='')=>input('اختر تاريخ...',v,'type="date"');
const sel=(ph='اختر...',o=[])=>select2(o,ph);
const sets=(sec,title,sub,active,body)=>`<div class="phead" style="margin-bottom:6px"><div class="ptitle"><div><h2>${title}</h2><small>${sub}</small></div></div></div><div class="set"><nav class="card setnav"><div class="sbox" style="margin:0 0 8px">${icon('search',14)}<input placeholder="البحث في الإعدادات..." aria-label="بحث في الإعدادات"></div>${['معلومات الشركة','المبيعات','المشتريات','المخزون','التصنيع','الأسطول','قوالب الضرائب','إعدادات الحسابات','إعدادات حسابات الشركة','المستخدمون'].map(x=>``).join('')}</nav><div class="setbody">${body}</div></div>`;
const je=[];
R(S.acc,'journal-entries',{t:'قيود اليومية',add:'قيد يومية جديد',io:1,date:1,pills:['مسودة','معتمد','ملغي'],pillCol:7,
stats:[['banknote','violet','لم يُسجَّل','إجمالي المدين'],['file-text','blue','لم يُسجَّل','مسودة'],['circle-check','green','لم يُسجَّل','معتمد'],['circle-x','','لم يُسجَّل','ملغي']],
cols:[['رقم القيد',170],['النوع',110],['التاريخ',120],['رقم المرجع',130],['إجمالي المدين',130],['إجمالي الدائن',130],['البيان',190],['الحالة',100]]},
[]);
imp(S.acc,'journal-entries');
const cc=[];
P(S.acc,'cost-centers','مراكز التكلفة',()=>`<div class="phead"><div class="ptitle"><h2>مراكز التكلفة</h2><span class="count">${cc.length}</span></div><div class="acts">${btn('مركز تكلفة جديد','','','data-act="ccnew"')}${btn('طي الكل','','','data-act="ccfold"')}</div></div><div class="bar2" style="margin:14px 0"><div class="sbox">${icon('search',14)}<input placeholder="بحث..." aria-label="بحث"></div></div><div class="tw"><table style="min-width:640px"><thead><tr><th style="width:320px">الاسم</th><th>الشركة</th><th style="width:130px">النوع</th></tr></thead><tbody>${cc.length?cc.map(([n])=>`<tr data-cc><td class="k" style="padding-inline-start:14px">${icon('target',12)} ${n}</td><td>${__CO()}</td><td>${tg('مركز تكلفة','violet')}</td></tr>`).join(''):'<tr><td colspan="3" class="mut" style="text-align:center;padding:18px">مفيش مراكز تكلفة مسجلة</td></tr>'}</tbody></table></div>`);
ACT.ccfold=()=>{const h=$$('[data-cc]');if(!h.length)return;const hide=!h[0].hidden;h.forEach(r=>r.hidden=hide)};
R(S.acc,'dunning',{t:'خطابات المطالبة',add:'إشعار تحصيل جديد',date:1,
cols:[['الاسم',160],['التاريخ',120],['العميل',160],['المبلغ المستحق',130],['رسوم التحصيل',120],['Dunning Amount',130],['الحالة',100]]},[]);
route(S.acc,{'قيود اليومية':'journal-entries','مراكز التكلفة':'cost-centers','خطابات المطالبة':'dunning'});
R(S.inv,'warehouses',{t:'المستودعات',add:'مستودع جديد',pills:['عبور','مرتجعات','تالف'],pillCol:1,
stats:[['boxes','violet','لم يُسجَّل','إجمالي المستودعات'],['circle-check','green','لم يُسجَّل','مستودعات نشطة'],['clock','blue','لم يُسجَّل','مجموعات'],['ban','red','لم يُسجَّل','معطلة']],
cols:[['الاسم',210],['النوع',110],['مجموعة',100],['الشركة',160]]},
[['بضائع في الطريق','عبور'],['منتجات تامة',''],['تحت التصنيع',''],['المخزن',''],['جميع المستودعات','','✓'],['المرتجعات',''],['بضائع تالفة','']].map(([n,t,g])=>[n,t,g?'<span style="color:var(--green)">✓</span>':'○',__CO()]));
R(S.inv,'stock-entries',{t:'الأذون المخزنية',add:'إنشاء',io:1,date:1,pills:['مسودة','معتمد','متوقف','ملغي'],pillCol:5,
stats:[['layout-list','violet','لم يُسجَّل','طلبات المواد'],['arrow-up-down','blue','لم يُسجَّل','حركات المخزون'],['file-text','orange','لم يُسجَّل','مسودة'],['circle-check','green','لم يُسجَّل','معتمد']],
cols:[['المستند',190],['نوع الإذن',120],['التاريخ',120],['المصدر / الهدف',130],['نسبة الطلب',100],['الحالة',120]]},
[['لم يُسجَّل','طلب مواد','شراء','3 ديسمبر 2026','لم يُسجَّل','0%','قيد الانتظار'],['لم يُسجَّل','طلب مواد','شراء','23 نوفمبر 2026','لم يُسجَّل','0%','قيد الانتظار'],['لم يُسجَّل','طلب مواد','شراء','9 نوفمبر 2026','لم يُسجَّل','0%','قيد الانتظار'],['لم يُسجَّل','حركة مخزون','إذن إضافة','8 ديسمبر 2026','المخزن','لم يُسجَّل','معتمد']]
.map(([n,k,t,d,s,p,x])=>[`${n}<small>${k}</small>`,t,d,s,p,st(x)]));
imp(S.inv,'stock-entries');
R(S.inv,'reconciliation',{t:'تسوية المخزون',add:'تسوية مخزون جديدة',date:1,cols:[['الاسم',190],['التاريخ',130],['الغرض',150],['المستودع',150],['المبلغ',130],['الحالة',110]]},
[]);
P(S.inv,'stock-count','الجرد',()=>`<div style="max-width:620px;margin:0 auto"><div class="stepper">${['الإعداد','عد الأصناف','المراجعة','الإرسال'].map((x,i)=>`<span class="${i?'':'on'}"><i>${i+1}</i>${x}</span>`).join('')}</div><div class="ptitle" style="margin:18px 0 14px"><div><h2>جرد المخزون</h2><small>عد وتسوية المخزون الفعلي بسهولة</small></div></div><div class="card sec" data-form><div class="cols" style="--n:3">${field('المستودع',sel('اختر...',['المخزن','المنتجات التامة']),1)}${field('تاريخ الجرد',dt())}${field('حساب فروقات الجرد',sel('اختر...',['تسوية مخزون']),0)}</div><div class="note" style="margin-top:14px;display:flex;justify-content:space-between;align-items:center"><span><b>وضع العد الأعمى</b><br><small class="mut">إخفاء الكميات المتوقعة أثناء العد للحصول على نتائج أدق</small></span>${sw('',1)}</div></div><div class="acts" style="margin-top:14px">${btn('بدء الجرد','','p','data-act="countgo"')}${btn('العودة للقائمة','','','data-go="stock-entries"')}</div></div>`);
ACT.countgo=function(){
 if(!validate(scr()))return;
 SB.rpc('rpc_warehouses_select_list',{}).then(function(r){
  var rows=(r&&(r.rows||r.data))||[];
  if(!rows.length){modal('بدء الجرد','<p>مفيش مستودعات مسجّلة. أضف مستودع من شاشة المستودعات الأول.</p>','تمام');return;}
  var opts=rows.map(function(w){return '<option value="'+w.id+'">'+(w.name||w.code||'')+'</option>'}).join('');
  modal('بدء جرد جديد','<div class="field2"><label>المستودع</label><select class="ctl" id="stk-wh">'+opts+'</select></div><div class="field2" style="margin-top:8px"><label>ملاحظات</label><input class="ctl" id="stk-note" placeholder="اختياري"></div>','بدء الجرد',function(){
   var el=document.getElementById('stk-wh'), ne=document.getElementById('stk-note');
   var wid=el?String(el.value||''):'', note=ne?String(ne.value||''):'';
   if(!wid){toast('اختر المستودع');return;}
   SB.rpc('rpc_stocktake_start',{p_warehouse_id:wid,p_notes:note||null}).then(function(res){
    var dd=(res&&(res.data||res))||{};
    toast('بدأ الجرد'+(dd.stocktakeNo?(' رقم '+dd.stocktakeNo):''));
    openRoute('stock-count');
   }).catch(function(e){ toast(window.__failText(e)); });
  });
 }).catch(function(e){ toast(window.__failText(e)); });
};
route(S.inv,{'المستودعات':'warehouses','الأذون المخزنية':'stock-entries','تسوية المخزون':'reconciliation','الجرد':'stock-count'});
const bank=[];
P(S.fin,'bank-accounts','الحسابات البنكية والخزائن',()=>`<div class="phead"><div class="ptitle"><h2>الحسابات البنكية والخزائن</h2><span class="count">0</span></div><div class="acts"></div></div><div class="bar2" style="margin:14px 0"><div class="sbox">${icon('search',14)}<input placeholder="بحث..." aria-label="بحث"></div><div class="pills" id="bankpills"><button class="on" data-btype="">الكل</button><button data-btype="bank">حساب بنكي</button><button data-btype="cash">خزينة أو نقدية</button></div><div class="note" id="banknone" hidden>لا توجد حسابات من هذا النوع.</div></div>
${bank.map(([c,n,v,t='cash'])=>`<div class="card sec bankc" data-btype="${t}"><div class="row1"><span class="chip violet">${icon('landmark',14)}</span><div><b>${c} - ${n} - ELS</b> ${tg(t==='bank'?'حساب بنكي':'خزينة أو نقدية',t==='bank'?'blue':'green')}<small>Cash and Cash Equivalents - ELS - ${c.slice(0,3)}00</small></div><div class="acts"></div></div><div class="kv"><span>رصيد الدفتر</span><b><bdi dir="ltr">${v}</bdi> جنيه مصري</b></div><div class="kv"><span>معرّف الحساب</span><b>${c}</b></div></div>`).join('')}`);
R(S.fin,'beneficiaries',{t:'المستفيدون',add:'مستفيد جديد',pills:['عميل','مورد','موظف'],pillCol:4,cols:[['المعرف',120],['نوع الطرف',110],['الطرف',150],['اسم المستفيد',170],['البنك',140],['رقم الآيبان',170]],
emptyHTML:()=>`<div class="empty2"><span class="chip">${icon('building-2',18)}</span><b>لا يوجد مستفيدون بعد</b>أضف مستفيدين للتحويلات البنكية والمدفوعات.<div style="margin-top:14px"></div></div>`},[]);
R(S.fin,'payment-orders',{t:'أوامر الدفع',add:'أمر دفع جديد',cols:[['الاسم',160],['التاريخ',120],['نوع أمر الدفع',150],['الشركة',150],['الحساب البنكي للشركة',200]]},[]);
R(S.fin,'employee-custody',{t:'عهد الموظفين',add:'إضافة عهدة',pills:['مسودة','غير مسدد','مدفوعة','مطالب به','قيادة','مسوّاة جزئياً ومعادة','ملغي'],pillCol:6,cols:[['كود العهدة',130],['الموظف',150],['نوع العهدة',130],['المبلغ',120],['التاريخ',120],['تاريخ الاستحقاق المتوقع',170],['الحالة',100]]},[]);
P(S.fin,'bank-recon','التسوية البنكية',()=>`<div class="phead"><div class="ptitle"><div><h2>مطابقة الحسابات البنكية</h2><small>تسوية حركات كشف الحساب مع قيود المحاسبة</small></div></div></div><div class="card sec" style="margin:14px 0"><div class="cols" style="--n:3">${field('الحساب البنكي',sel('بحث...'))}${field('من تاريخ',dt())}${field('إلى تاريخ',dt())}</div><div style="margin-top:14px"></div></div><div class="empty2"><span class="chip">${icon('rotate-ccw',18)}</span>اختر حساباً بنكياً لبدء المطابقة.<div style="margin-top:12px"></div></div>`);
P(S.fin,'payment-recon','تسوية المدفوعات',()=>`<div class="phead"><div class="ptitle"><div><h2>تسوية المدفوعات</h2><small>تخصيص المدفوعات المعلقة مقابل الفواتير المستحقة</small></div></div></div><div class="card sec" style="margin:14px 0"><div class="cols" style="--n:4">${field('الشركة',sel('بحث...',[]),1)}${field('نوع الطرف',sel('اختر...',['عميل','مورد']),1)}${field('الطرف',sel('بحث...',[]),1)}${field('حساب المدينون',sel('بحث...',[]),1)}${field('من تاريخ',dt(),1)}${field('إلى تاريخ',dt())}</div><div style="margin-top:14px"></div></div><div class="empty2"><span class="chip">${icon('arrow-up-down',18)}</span>اختر الشركة ونوع الطرف والطرف لاسترجاع القيود.</div>`);
route(S.fin,{'الحسابات البنكية والخزائن':'bank-accounts','المستفيدون':'beneficiaries','أوامر الدفع':'payment-orders','عهد الموظفين':'employee-custody','التسوية البنكية':'bank-recon','تسوية المدفوعات':'payment-recon'});
const pr=[];
R(S.pos,'pos-opening',{t:'قيود فتح نقطة البيع',add:'إنشاء قيود فتح نقطة البيع جديد',io:1,pills:['مفتوح','مغلق','ملغي'],pillCol:1,
stats:[['store','violet','لم يُسجَّل','إجمالي الجلسات'],['clock','green','لم يُسجَّل','مفتوحة'],['circle-check','','لم يُسجَّل','مغلقة'],['circle-x','orange','لم يُسجَّل','ملغي']],
cols:[['الاسم',170],['الحالة',100],['أمين الصندوق',200],['أمين الصندوق',160],['التاريخ',120],['بداية الفترة',120],['نهاية الفترة',120]]},
[]);
imp(S.pos,'pos-opening');
let cart=[];
const posTot=()=>cart.reduce((s,x)=>s+x.p*x.q,0);
P(S.pos,'pos-screen','شاشة البيع',()=>'');
const drawCart=()=>{$('#cartl').innerHTML=cart.length?cart.map((x,i)=>`<div class="citem"><button data-rm="${i}" aria-label="حذف">✕</button><div><b>${window.__esc(x.n)}</b><small>${egp(x.p)}</small></div><span class="qty"><button data-testid="pos-qty-minus-${i}" data-q="${i}|-1">−</button>${x.q}<button data-testid="pos-qty-plus-${i}" data-q="${i}|1">+</button></span></div>`).join(''):'أضف أصنافاً لبدء البيع';const t=egp(posTot());$('#csub').innerHTML=t;$('#ctot').innerHTML=t};
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]'),r=e.target.closest('[data-rm]'),q=e.target.closest('[data-q]');
if(a){const x=pr[+a.dataset.add],f=cart.find(c=>c.n===x[1]);f?f.q++:cart.push({n:x[1],p:x[2],q:1});drawCart()}
if(r){cart.splice(+r.dataset.rm,1);drawCart()}
if(q){const [i,d]=q.dataset.q.split('|').map(Number);cart[i].q=Math.max(1,cart[i].q+d);drawCart()}});
ACT.pay=()=>{if(!cart.length)return toast('السلة فارغة');
modal('الدفع',`<div class="cols" style="--n:1">${field('رقم الموبايل',phone())}</div><div class="kv" style="margin:10px 0"><span>المجموع الإجمالي</span><b style="font-size:17px;color:var(--pri)">${egp(posTot())}</b></div><div class="cols" style="--n:2;margin-top:10px">${field('نقدي',input('', String(posTot()),'inputmode="decimal"'))}<div class="keypad">${[7,8,9,4,5,6,1,2,3].map(n=>`<button class="b">${n}</button>`).join('')}</div></div>`,'إتمام الدفع')};
P(S.pos,'pos-config','إعدادات نقطة البيع',()=>sets(S.pos,'إعدادات نقطة البيع','تكوين تفضيلات نقاط البيع العامة','المبيعات',`<div class="card sec"><h4 style="border:0">نوع الفاتورة</h4><p class="mut" style="margin-bottom:12px">اختر نوع المستند الذي تنشئه شاشة البيع عند إتمام عملية البيع.</p>${[['فاتورة مبيعات','ينشئ فاتورة بيع ويعتمدها لكل عملية تحصيل. يُرحَّل المخزون والمحاسبة على الفاتورة نفسها ولا تدخل في سجلات دمج فواتير نقطة البيع.',1],['فاتورة نقطة البيع','ينشئ فاتورة بيع ويعتمدها لكل عملية تحصيل. يؤدي إغلاق الوردية إلى دمج هذه المستندات في فواتير بيع وتسجيل الأثر المحاسبي.',0]].map(([t,d,on])=>`<label class="rcard ${on?'on':''}"><input type="radio" name="inv" ${on?'checked':''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}<div class="note" style="margin-top:12px">يُرحَّل وضع فاتورة البيع كل عملية بيع فوراً مع صفوف التحصيل المضمنة. أما وضع فاتورة نقطة البيع فيُرحَّل عبر عملية الإغلاق والدمج الأصلية لنقطة البيع. لا ينشئ أي من الوضعين قيود دفع منفصلة عند التحصيل.</div></div>`));
document.addEventListener('change',e=>{const r=e.target.closest('.rcard input');if(r)$$('.rcard').forEach(x=>x.classList.toggle('on',x.contains(r)))});
route(S.pos,{'شاشة البيع':'pos-screen','فتح نقطة البيع':'pos-opening','إعدادات نقاط البيع':'pos-config'});
P(S.fleet,'driver-new','سائق جديد',()=>form('سائق جديد','',S.fleet,[['المعلومات الأساسية',3,[['الاسم الكامل',input('الاسم الكامل'),1],['مندوب المبيعات المرتبط',sel('بحث...')],['الحالة',sel('اختر...',['*نشط','موقوف']),1],['مندوب مبيعات',`<label class="sw" style="margin-top:6px">${sw('',0).replace(/<\/?label[^>]*>/g,'')}<span class="mut">فعّل الخيار إذا كان السائق مندوب مبيعات.</span></label>`],['رقم الموبايل',phone()],['رقم الرخصة',input('LIC-2026-0042')],['البريد الإلكتروني',input('e.g., driver@example.com','','type="email"')],['سعر الكيلومتر',`<div class="phone"><span>EGP</span>${input('0','0','inputmode="decimal"')}</div>`],['الناقل',sel('بحث...')]]]],{note:'أعدّ بيانات السائق ورخصته وحساب دخوله.'}));
/* v1130: كود ميت اتشال */
R(S.md,'job-titles',{t:'المسميات الوظيفية',add:'مسمى وظيفي جديد',cols:[['المعرف',230],['الاسم',220],['الوصف',300]]},
[['Cashier','أمين صندوق'],['Legal Advisor','مستشار قانوني'],['Customer Service Manager','مدير خدمة العملاء'],['Customer Service Representative','ممثل خدمة العملاء'],['Secretary','سكرتير'],['Sales Representative','مندوب مبيعات'],['Project Manager','مدير مشروع'],['Marketing Manager','مدير التسويق'],['Managing Director','العضو المنتدب']].map(([a,b])=>[a,b,'']));
P(S.mfg,'item-cost','تكلفة صنف جديد',()=>`<div data-form>${formHead('تكلفة صنف جديد',btn('حفظ وتحديث قائمة المواد','save','p','data-act="save" disabled'))}
<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:4">${field('الصنف المنتج',sel('ابحث عن صنف...',[]),1)}${field('كمية التشغيلة',input('','1','inputmode="decimal"'),1)}${field('عملة التكلفة',input('','','disabled'))}${field('سعر البيع',input('','0'))}</div><small class="mut">عدد الوحدات المنتجة من دفعة واحدة من هذه الوصفة</small></div><div class="card sec"><h4>تكلفة الوحدة</h4><div class="stats" style="margin-bottom:12px">${[['المواد',0],['الأجور والتشغيل',0],['مصاريف أخرى',0],['تكلفة الوحدة',0,1]].map(([l,v,on])=>`<div class="card stat" style="${on?'border-color:var(--pri)':''}"><b>${num(v)}</b><span class="l">${l}</span></div>`).join('')}</div><div class="cols" style="--n:3">${field('الهامش المستهدف (%)',input('','20'))}<div class="kv"><span>هامش الربح</span><b>0.00</b></div><div class="kv"><span>إجمالي التشغيلة</span><b>0.00</b></div></div></div></div>`);
const steps=['تعريف المشروع','تحديد مواعيد التسليم','اختيار الفريق','الحفظ وتخطيط المهام'];
P(S.prj,'project-new','مشروع جديد',()=>form('مشروع جديد','',S.prj,[['المعلومات الأساسية',3,[['الحالة',sel('اختر...',['*مفتوح','مكتمل','ملغي'])],['شركة',sel('اختر...',['*'+__CO()])],['نوع المشروع',sel('اختر...')],['المشروع الرئيسي',sel('اختر...')],['الأولوية',sel('اختر...',['منخفضة','*متوسطة','عالية'])],['العميل',sel('اختر...')],['تاريخ البداية',dt()],['تاريخ النهاية',dt()],['قالب المشروع',sel('اختر...')]]]],{note:'حدّد العميل والمواعيد وهدف التسليم. نظّم المراحل بمهام مجمّعة ثم أضف أعمالاً قابلة للإسناد. يناسب المشاريع الخدمية والإنشائية والداخلية.',steps:`<div class="stepper cards">${steps.map((x,i)=>`<span class="${i<1?'done':i==1?'on':''}"><i>${i<1?'✓':i+1}</i>${x}</span>`).join('')}</div>`}));
P(S.ast,'asset-new','أصل جديد',()=>form('أصل جديد','',S.ast,[['المعلومات الأساسية',3,[['اسم الأصل',input('اسم الأصل'),1],['رمز الصنف',input('رمز الصنف','','dir="ltr"')],['الموقع',input('الموقع')],['القسم',sel('اختر...')],['حساب الإهلاك','<label class="sw"><input type="checkbox"></label>']]],['تفاصيل الشراء',3,[['تاريخ الشراء',dt()],['مبلغ الشراء الإجمالي',input('0','0')],['المورد',sel('اختر...')],['تاريخ متاح للاستخدام',dt()]]]]));
P(S.fleet,'fleet-config','الإعدادات',()=>sets(S.fleet,'الإعدادات','إعدادات الأسطول. الشاشة دي لسه مبنيّة جزئياً: اللى ظاهر فيها مفتاح واحد ومش مفعّل، ومفيش إعدادات مبيعات ولا مشتريات ولا مخزون ولا موافقات هنا — دول فى شاشاتهم.','الأسطول',`<div class="note" style="margin-bottom:14px"><b>الأسطول</b><br><small class="mut">حدّد طريقة قفل رحلات الأسطول، ومنها السماح لنفس الشخص باعتماد فروق الجرد التي قام بها.</small></div><div class="card sec"><h4 style="border:0">تسوية الرحلات</h4><p class="mut" style="margin-bottom:12px">عادةً يجب أن يعتمد شخص ثانٍ أي فرق يظهر عند عدّ نقدية الرحلة أو البضاعة الراجعة. فعّل هذا الخيار إذا كانت الشركة ليس لديها عدد كافٍ من المستخدمين.</p><div class="kv" style="border-top:1px solid var(--line);padding-top:12px"><span>السماح لمن قام بالعدّ باعتماد الفروق</span>${sw('',0)}</div><div class="note" id="fleetNotWired" style="margin-top:12px;border:1px solid #fde68a;background:#fffbeb;border-radius:10px;padding:10px;font-size:12.5px"><b>المفتاح ده مش مفعّل.</b> مفيش زرار حفظ، ولا قراءة من الداتابيز، ولا سلوك مربوط بيه لسه — أى تغيير فيه مش بيتحفظ ومش بيأثر على حاجة. الشاشة نفسها بتقول كده بدل ما تبان شغالة وهى مش شغالة.</div></div>`));
route(S.fleet,{'الأسطول':'fleet','السائقين':'driver-new'});
route(S.hr,{'الموظفون':'employee-new'});route(S.md,{'المسميات الوظيفية':'job-titles'});
route(S.mfg,{'تكلفة الصنف':'item-cost'});route(S.prj,{'المشاريع':'project-new'});route(S.ast,{'الأصول':'asset-new'});
{const D=LISTS['purchase-orders'];
const rows=[];
Object.assign(D,{addTo:'purchase-orders/new',cols:[['المعرف',180],['المورد',200],['الحالة',150],['الإجمالي',130],['التاريخ',130],['% مستلم',100]],rows:()=>[],
stats:[['banknote','violet','لم يُسجَّل','الإجمالي'],['package','orange','لم يُسجَّل','للاستلام'],['file-text','red','لم يُسجَّل','للفوترة'],['circle-check','green','لم يُسجَّل','مكتمل']]});
const E=LISTS['receipts'],rr=[];
Object.assign(E,{cols:[['الاسم',180],['المورد',200],['الحالة',110],['التاريخ',130],['الإجمالي',130],['عدد الأصناف',100]],rows:()=>(window.__RRECEIPTS||[]),stats:[['banknote','violet','لم يُسجَّل','الإجمالي'],['file-text','red','لم يُسجَّل','للفوترة'],['circle-check','green','لم يُسجَّل','مكتمل']]});
/* v1130: كود ميت اتشال */
}
document.addEventListener('input',e=>{const f=e.target.closest('[data-form]');if(f){const u=f.querySelector('.unsaved');if(u)u.hidden=false}});
/* ---- إذن استلام جديد: شاشة واحدة على rpc_create_purchase_receipt ----
   حالة الملف: الكود كامل ما عدا مابينج بيانات أمر الشراء وسطوره (تحت، معلَّم PENDING).
   مفيش أى اسم حقل مخترع: اللي مش متأكد منه مسيب مكانه فاضى ومستنى رد الداتابيز. */
(() => {
/* أسماء الحقول من توقيع الداتابيز: صف الأمر snake_case، وسطور rpc_purchase_order_get camelCase */
const MAP = {
orderId: 'id',
orderNumber: 'order_number',
supplier: 'supplier_name',
status: 'doc_status',
orderTotal: 'total',
orderDate: 'order_date',
linesRpc: 'rpc_purchase_order_get',
line: { itemId: 'id', code: 'variantCode', name: 'productName', ordered: 'qty', received: 'receivedQty', remaining: 'remainingQty', cost: 'unitPrice', uom: 'uom' }
};
const POs = [], WH = [], LINES = [];
let busy = false, TOK = 0;
const esc = v => v == null ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rowsOf = r => window.__rowsOf(r);
const isNum = v => v != null && String(v).trim() !== '' && isFinite(Number(v));
const money = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>' : 'لم يُسجَّل';
const qty = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 }) + '</bdi>' : 'لم يُسجَّل';
const say = t => { try { toast(t); } catch(e){try{window.__swallow&&window.__swallow('L1129',e)}catch(_){}} };
const todayLocal = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function errText(e) {
const raw = e && e.message ? String(e.message) : String(e || '');
if (/does not exist|PGRST202|schema cache|42883/i.test(raw)) return 'دالة إذن الاستلام مش موجودة على قاعدة البيانات';
if (/permission denied|42501/i.test(raw)) return 'مش عندك صلاحية إنشاء إذن استلام';
if (/Failed to fetch|network|timeout/i.test(raw)) return 'الاتصال بقاعدة البيانات اتقطع، جرّب تاني';
return raw || 'خطأ غير متوقع';
}
function fail(msg) {
const el = document.getElementById('prErr');
if (el) el.textContent = msg;
say(msg);
}
function addRow() {
const tb = document.getElementById('prLines');
if (!tb) return;
tb.insertAdjacentHTML('beforeend', '<tr>' +
'<td data-pr-code>لم يُسجَّل</td>' +
'<td data-pr-name>لم يُسجَّل</td>' +
'<td data-pr-ord>' + qty(0) + '</td>' +
'<td data-pr-recv>' + qty(0) + '</td>' +
'<td data-pr-rem>' + qty(0) + '</td>' +
'<td><input class="ctl" data-pr-qty type="number" min="0" step="any" placeholder="0" disabled></td>' +
'<td><input class="ctl" data-pr-cost type="number" min="0" step="0.01" placeholder="سعر بند الأمر" disabled></td>' +
'</tr>');
}
function emptyState(msg) {
const tb = document.getElementById('prLines');
if (tb) tb.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:18px;line-height:1.8">' + esc(msg) + '</td></tr>';
recalc();
}
function recalc() {
let totalQty = 0, totalBase = 0;
[].slice.call(document.querySelectorAll('#prLines tr')).forEach(function (tr) {
const q = Number((tr.querySelector('[data-pr-qty]') || {}).value || 0) || 0;
const c = Number((tr.querySelector('[data-pr-cost]') || {}).value || 0) || 0;
totalQty += q;
totalBase += q * c;
});
const t = document.getElementById('prTotal');
if (t) t.textContent = totalQty.toFixed(0) + ' وحدة · ' + totalBase.toFixed(2);
}
function showResult(row) {
const out = document.getElementById('prOut');
if (!out) return;
out.innerHTML = '<div class="card sec" style="border:1px solid #bbf7d0;margin-top:14px">' +
'<b style="font-size:15px">تم إنشاء إذن الاستلام ' + esc(row.receipt_number || 'لم يُسجَّل') + '</b>' +
'<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:13.5px">' +
'<span>إجمالي الكمية: <b>' + qty(row.total_qty) + '</b></span>' +
'<span>إجمالي القيمة: <b>' + money(row.total_base) + '</b></span>' +
'</div><div class="mut" style="font-size:11.5px;margin-top:8px">الأرقام من رد قاعدة البيانات. المخزون اتزوّد والقيد اترحّل.</div>' +
'<div style="margin-top:12px"><button class="b g" data-go="receipts" type="button">إذونات الاستلام</button></div></div>';
}
async function loadOrder(id) {
const tok = TOK;
LINES.length = 0;
const tb = document.getElementById('prLines');
if (tb) tb.innerHTML = '';
if (!id) { recalc(); return; }
let rows = [];
try {
const res = await SB.rpc(MAP.linesRpc, { p_order_id: id });
const doc = (res && typeof res === 'object' && !Array.isArray(res)) ? res : {};
rows = Array.isArray(doc.items) ? doc.items : rowsOf(doc.items);
} catch (e) {
fail('مش قادر أجيب بنود أمر الشراء: ' + errText(e));
console.error('[pr] lines', e);
return;
}
if (tok !== TOK) return;
LINES.length = 0;
rows.forEach(function (r) { LINES.push(r); });
if (!LINES.length) { emptyState('أمر الشراء مالوش بنود مسجلة.'); return; }
if (tb) tb.innerHTML = '';
LINES.forEach(function (r) {
addRow();
const tr = tb.rows[tb.rows.length - 1];
const set = function (sel, val, html) { const c = tr.querySelector(sel); if (c) { if (html) c.innerHTML = val; else c.textContent = val; } };
set('[data-pr-code]', esc(r[MAP.line.code] == null ? 'لم يُسجَّل' : r[MAP.line.code]));
set('[data-pr-name]', esc(r[MAP.line.name] == null ? 'لم يُسجَّل' : r[MAP.line.name]));
set('[data-pr-ord]', qty(r[MAP.line.ordered]), true);
set('[data-pr-recv]', qty(r[MAP.line.received]), true);
const rem = isNum(r[MAP.line.remaining]) ? Number(r[MAP.line.remaining]) : null;
set('[data-pr-rem]', rem == null ? 'لم يُسجَّل' : qty(rem), true);
const qi = tr.querySelector('[data-pr-qty]');
if (qi) {
qi.disabled = false;
qi.setAttribute('data-rem', rem == null ? '' : String(rem));
if (rem != null && rem > 0) qi.value = String(rem);
qi.addEventListener('input', function () { const e = document.getElementById('prErr'); if (e) e.textContent = ''; recalc(); });
}
const ci = tr.querySelector('[data-pr-cost]');
if (ci) {
ci.disabled = false;
/* v1204: السعر كان placeholder فاضى — التسليم التانى كان بيتسجل بسعر غلط أو صفر.
   بنعبّيه من سطر أمر الشراء، ويفضل قابل للتعديل. */
if (isNum(r[MAP.line.cost])) { ci.placeholder = String(r[MAP.line.cost]); if (!String(ci.value || '').trim()) ci.value = String(r[MAP.line.cost]); }
ci.addEventListener('input', function () { const e = document.getElementById('prErr'); if (e) e.textContent = ''; recalc(); });
}
});
recalc();
}
async function save() {
if (busy) return;
const errEl = document.getElementById('prErr');
if (errEl) errEl.textContent = '';
const sel = document.getElementById('prOrder');
const poId = sel ? sel.value : '';
if (!poId) { fail('اختار أمر الشراء الأول'); return; }
const dateEl = document.getElementById('prDate');
const date = window.__DT ? window.__DT.iso(dateEl) : String(dateEl ? dateEl.value : '').trim();
if (window.__DT && window.__DT.bad(dateEl)) { fail('التاريخ غير صالح. اكتبه يوم/شهر/سنة (مثال 01/12/2026).'); return; }
if (!date) { fail('تاريخ الاستلام مطلوب'); return; }
const whSel = document.getElementById('prWh');
const wh = whSel && whSel.value !== '' ? (WH.filter(function(x){return String(x.id)===String(whSel.value)})[0] || WH[Number(whSel.value)] || null) : null;
const lines = [];
let bad = '';
[].slice.call(document.querySelectorAll('#prLines tr')).forEach(function (tr, i) {
const qi = tr.querySelector('[data-pr-qty]');
const ci = tr.querySelector('[data-pr-cost]');
const q = Number((qi || {}).value || 0) || 0;
if (!qi) return;
if (!(q > 0)) { return; }
const rem = qi.getAttribute('data-rem');
if (rem !== '' && rem != null && isFinite(Number(rem)) && q > Number(rem)) {
bad = 'السطر ' + (i + 1) + ': المستلم ' + q + ' أكبر من المتبقي ' + Number(rem);
return;
}
const line = { order_item_id: LINES[i] ? LINES[i][MAP.line.itemId] : null, qty: q };
if (!line.order_item_id) { bad = 'السطر ' + (i + 1) + ': البند مالوش معرّف فى قاعدة البيانات'; return; }
const cRaw = ci ? String(ci.value == null ? '' : ci.value).trim() : '';
if (cRaw !== '') {
const c = Number(cRaw);
if (!isFinite(c) || c < 0) { bad = 'السطر ' + (i + 1) + ': التكلفة مش ممكن تكون سالبة'; return; }
line.unit_cost = c;
}
lines.push(line);
});
if (bad) { fail(bad); return; }
if (!lines.length) { fail('مفيش كمية مستلمة. اكتب كمية فى سطر واحد على الأقل'); return; }
busy = true;
const btn = document.getElementById('prSave');
if (btn) btn.disabled = true;
try {
const res = await SB.rpc('rpc_create_purchase_receipt', {
p_order_id: poId,
p_lines: lines,
p_receipt_date: date,
p_warehouse_id: wh ? (wh.id || null) : null,
p_notes: (function(){ var el=document.getElementById('prNotes'); return el?String(el.value||'').trim():'' })(),
p_move_stock: true
});
const rows = rowsOf(res);
const row = rows[0] || null;
if (!row) throw new Error('قاعدة البيانات ردت من غير رقم إذن');
busy = false; /* v1204: كان بيفضل true بعد النجاح، فأول إذن يمشى والتانى يستحيل من غير رسالة */
say('تم إنشاء إذن الاستلام ' + (row.receipt_number || ''));
showResult(row);
try { if (window.__LST && window.__LST.receipts) window.__LST.receipts.done = false; } catch(e){try{window.__swallow&&window.__swallow('L1285',e)}catch(_){}}
setTimeout(function () { try { openRoute('receipts'); } catch(e){try{window.__swallow&&window.__swallow('L1286',e)}catch(_){}} }, 1200);
} catch (e) {
busy = false;
if (btn) btn.disabled = false;
const friendly = errText(e);
fail('مش قادر أنشئ إذن الاستلام: ' + friendly); /* v1204: نص القاعدة فى الكونسول مش فى وش المستخدم */
console.error('[pr] create_purchase_receipt', e);
}
}
async function after() {
busy = false; /* v1204: شاشة جديدة = مفيش حفظ شغال */
const tok = ++TOK;
const sel = document.getElementById('prOrder');
const whSel = document.getElementById('prWh');
const saveBtn = document.getElementById('prSave');
if (!sel || !whSel || !saveBtn) return;
saveBtn.addEventListener('click', save);
saveBtn.disabled = true;
sel.addEventListener('change', function () {
saveBtn.disabled = !sel.value;
loadOrder(sel.value);
});
emptyState('اختار أمر شراء مرحّل عشان تظهر بنوده.');
sel.innerHTML = '<option value="">جاري التحميل…</option>';
whSel.innerHTML = '<option value="">جاري التحميل…</option>';
let poErr = '', whErr = '';
try {
const res = await SB.rpc('rpc_purchase_orders_list', { p_search: null, p_supplier_id: null, p_doc_status: 'posted', p_from: null, p_to: null, p_page: 1, p_size: 200 });
POs.length = 0;
rowsOf(res).forEach(function (x) { if (x) POs.push(x); });
} catch (e) { poErr = errText(e); console.error('[pr] po list', e); }
if (tok !== TOK) return;
try {
const res2 = await SB.rpc('rpc_warehouses_select_list',{});
WH.length = 0;
rowsOf(res2).forEach(function (x) { if (x) WH.push(x); });
} catch (e) { whErr = errText(e); console.error('[pr] warehouses', e); }
if (tok !== TOK) return;
saveBtn.disabled = true;
if (poErr) sel.innerHTML = '<option value="">تعذّر تحميل أوامر الشراء</option>';
else if (!POs.length) sel.innerHTML = '<option value="">مفيش أوامر شراء مرحّلة</option>';
else sel.innerHTML = '<option value="">اختر أمر الشراء</option>' + POs.map(function (x, i) {
return '<option value="' + esc(x[MAP.orderId]) + '">' + esc((x[MAP.orderNumber] || 'بدون رقم') + ' · ' + (x[MAP.supplier] || 'بدون مورد')) + '</option>';
}).join('');
if (whErr) whSel.innerHTML = '<option value="">تعذّر تحميل المستودعات</option>';
else if (!WH.length) whSel.innerHTML = '<option value="">مفيش مستودعات — أضفها من الإعدادات</option>';
else whSel.innerHTML = '<option value="">المستودع الافتراضي</option>' + WH.map(function (x, i) { return '<option value="' + esc(String(x.id || '')) + '" data-i="' + i + '">' + esc(x.name || 'بدون اسم') + '</option>'; }).join('');
const head = document.getElementById('prHead');
let msgs = '';
if (poErr) msgs += '<div class="note" style="border-inline-start:4px solid #dc2626;margin-top:12px">مش قادر أجيب أوامر الشراء: ' + esc(poErr) + '</div>';
else if (!POs.length) msgs += '<div class="note" style="border-inline-start:4px solid #b45309;margin-top:12px">مفيش أوامر شراء مرحّلة. لازم أمر شراء مرحّل الأول عشان تعمل إذن استلام. أمر الشراء اللى لسه مسودة مش بيترحّل.</div>';
if (whErr) msgs += '<div class="note" style="border-inline-start:4px solid #dc2626;margin-top:12px">مش قادر أجيب المستودعات: ' + esc(whErr) + '</div>';
if (head) head.innerHTML = msgs;
recalc();
}
PAGES['receipts-new'] = { t: 'إذن استلام جديد', sec: 'المشتريات', up: 'receipts', html: () => '<div data-form><div class="phead"><div class="ptitle">' +
'<button class="b sq g" data-act="back" aria-label="رجوع">' + icon('arrow-right', 14) + '</button>' +
'<div><h2>إذن استلام جديد</h2><small>بضاعة بتدخل المخزن من أمر شراء مرحّل</small></div>' +
'</div><div class="acts"><button class="b p" id="prSave" type="button">حفظ إذن الاستلام</button></div></div>' +
'<div class="note" style="margin-bottom:14px">الاستلام بيزوّد المخزون فورًا، وبيعمل قيد <b>مدين المخزون / دائن بضاعة مستلمة غير مفوترة</b>. الفاتورة بعدها بتنقل الالتزام للمورد.</div>' +
'<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:3">' +
field('أمر الشراء', '<select class="ctl" id="prOrder"><option value="">جاري التحميل…</option></select>', 1) +
field('تاريخ الاستلام', '<input class="ctl" id="prDate" type="date" lang="en-GB" value="' + todayLocal() + '">', 1) +
field('المستودع', '<select class="ctl" id="prWh"><option value="">المستودع الافتراضي</option></select>') +
'</div><div class="field2" style="margin-top:10px"><label>البيان / ملاحظات</label><textarea class="ctl" id="prNotes" rows="2" placeholder="مثلاً: استلام جزئى — باقى الكمية الأسبوع الجاى"></textarea>' +
'<small class="mut">بيتحفظ مع الإذن وبيظهر فى قايمة إذونات الاستلام.</small></div><div id="prHead"></div></div>' +
'<div class="card sec"><div class="top"><h4>بنود أمر الشراء</h4></div>' +
'<div class="tw"><table style="width:100%;min-width:900px"><thead><tr><th>كود الصنف</th><th>الصنف</th><th style="width:100px">المطلوب</th><th style="width:110px">المستلم قبل كده</th><th style="width:100px">المتبقي</th><th style="width:120px">المستلم دلوقتى *</th><th style="width:130px">سعر الوحدة</th></tr></thead><tbody id="prLines"></tbody></table></div>' +
'<div style="display:flex;gap:18px;margin-top:14px;font-size:13.5px"><span>الإجمالي: <b id="prTotal">0 وحدة · 0.00</b></span></div>' +
'<div class="mut" id="prErr" style="color:var(--red);min-height:18px;margin-top:8px"></div>' +
'</div><div id="prOut"></div></div>',
after: after };
})();

/* ---- إذن استلام: عرض + إلغاء (نفس بلوك المشتريات، نفس المالك) ---- */
(() => {
/* شكل سطور rpc_purchase_receipt_get، مستنى تأكيد الداتابيز، مفيش تخمين */
const LINE_MAP = { qty: 'qty', cost: 'unit_cost', total: 'amount_base', uom: 'uom' };
const NAMES = {};
const DOC = { row: null, id: '' };
let busy = false, TOK = 0;
const esc = v => v == null ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rowsOf = r => window.__rowsOf(r);
const isNum = v => v != null && String(v).trim() !== '' && isFinite(Number(v));
const money = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>' : 'لم يُسجَّل'; const fmt = v => isNum(v) ? Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'لم يُسجَّل'; const fmtQty = v => isNum(v) ? Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 }) : 'لم يُسجَّل'; const cnt = v => isNum(v) ? Number(v).toLocaleString('en-US') : 'لم يُسجَّل'; 
const qty = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 }) + '</bdi>' : 'لم يُسجَّل';
const txt = v => (v == null || String(v).trim() === '') ? 'لم يُسجَّل' : esc(v);
const unknownTxt = v => (v == null || String(v).trim() === '') ? 'غير معروف' : esc(v);
const say = t => { try { toast(t); } catch(e){try{window.__swallow&&window.__swallow('L1373',e)}catch(_){}} };
function rawErr(e) { return (e && e.message) ? String(e.message) : String(e || ''); }
function errText(e) {
const raw = rawErr(e);
if (/does not exist|PGRST202|schema cache|42883/i.test(raw)) return 'دالة الإلغاء مش موجودة على قاعدة البيانات';
if (/permission denied|42501/i.test(raw)) return 'مش عندك صلاحية إلغاء إذن الاستلام';
if (/Failed to fetch|network|timeout/i.test(raw)) return 'الاتصال بقاعدة البيانات اتقطع، جرّب تاني';
return raw || 'خطأ غير متوقع';
}
const ST = { posted: 'مرحّل', draft: 'مسودة', cancelled: 'ملغى', canceled: 'ملغى', void: 'ملغى', voided: 'ملغى' };
const statusLbl = r => {
if (r && r.voided === true) return 'ملغى';
const v = String((r && r.doc_status) || '').toLowerCase();
return ST[v] || window.__arStatus(r.doc_status);
};
function fail(msg) {
const el = document.getElementById('rvErr');
if (el) el.textContent = msg;
say(msg);
}
/* v1484: kvRow اتشالت — دالة ميتة. */
function renderHeader(r) {
const host = document.getElementById('rvHead');
if (!host) return;
if (!r) { host.innerHTML = '<div class="card sec">تعذّر تحميل إذن الاستلام. جرّب تفتحه من القائمة تانى.</div>'; return; }
host.innerHTML = '<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:4">' +
'<div class="field2"><label>رقم الإذن</label><input class="ctl" readonly value="' + txt(r.receipt_number) + '"></div>' +
'<div class="field2"><label>التاريخ</label><input class="ctl" type="date" lang="en-GB" readonly value="' + (r.receipt_date ? String(r.receipt_date).slice(0, 10) : '') + '"></div>' +
'<div class="field2"><label>المورد</label><input class="ctl" readonly value="' + unknownTxt(r.supplier_name) + '"></div>' +
'<div class="field2"><label>أمر الشراء</label><input class="ctl" readonly value="' + txt(r.order_number) + '"></div>' +
'<div class="field2"><label>المخزن</label><input class="ctl" readonly value="' + unknownTxt(r.warehouse_name) + '"></div>' +
'<div class="field2"><label>الحالة</label><input class="ctl" readonly value="' + txt(statusLbl(r)) + '"></div>' +
'<div class="field2"><label>إجمالي الكمية</label><input class="ctl" readonly value="' + fmtQty(r.total_qty) + '"></div>' +
'<div class="field2"><label>إجمالي القيمة</label><input class="ctl" readonly value="' + fmt(r.total_base) + '"></div>' +
'</div>' + (r.notes ? '<div class="mut" style="font-size:12px;margin-top:10px">ملاحظات: ' + esc(r.notes) + '</div>' : '') + '</div>';
const title = document.getElementById('rvTitle');
if (title) title.textContent = r.receipt_number ? String(r.receipt_number) : 'إذن استلام';
const badge = document.getElementById('rvBadge');
if (badge) { badge.textContent = statusLbl(r); badge.className = 'tag2 ' + ((r.voided === true) ? 'red' : 'green'); }
const vbtn = document.getElementById('rvVoid');
if (vbtn) vbtn.hidden = (r.voided === true);
}
function renderLines(doc) {
const tb = document.getElementById('rvLines');
if (!tb) return;
if (!LINE_MAP) {
tb.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:16px;line-height:1.8">سطور الإذن مش بتتعرض لحد ما يتأكد شكل رد <bdi dir="ltr">rpc_purchase_receipt_get</bdi> من قاعدة البيانات. الهيدر فوق مقروء من رد القائمة.</td></tr>';
return;
}
const items = window.__itemsOf(doc,'items','بنود المستند');
if (!items.length) { tb.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:16px">الإذن مالوش سطور مسجلة</td></tr>'; return; }
tb.innerHTML = items.map(function (it) {
const get = k => (LINE_MAP[k] ? it[LINE_MAP[k]] : null);
const nm = NAMES[String(it.order_item_id || '')] || {};
return '<tr><td>' + txt(nm.code) + '</td><td>' + txt(nm.name) + '</td><td>' + txt(get('uom')) + '</td>' +
'<td>' + qty(get('qty')) + '</td><td>' + money(get('cost')) + '</td><td>' + money(get('total')) + '</td></tr>';
}).join('');
}
function voidModal() {
const r = DOC.row || {};
if (!r || r.voided === true) return;
const old = document.getElementById('rvVoidBox'); if (old) old.remove();
const w = document.createElement('div'); w.id = 'rvVoidBox';
w.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:9999;overflow:auto;padding:24px 12px';
w.innerHTML = '<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(560px,96vw)">' +
'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px"><b style="font-size:15px">إلغاء إذن الاستلام</b>' +
'<button class="b" data-rv-close="1" type="button">إغلاق</button></div>' +
'<div class="note" style="margin-bottom:12px;border-inline-start:4px solid #b45309;line-height:1.9">إلغاء إذن الاستلام ' + txt(r.receipt_number) + ': هيتعمل قيد عكس كامل، والمخزون هيرجع للمخزن، والمستلم فى أمر الشراء هينقص. مش هينفع لو فيه فاتورة مورد مربوطة بالإذن، أو لو الكمية استُهلكت أو اتباعت.</div>' +
'<div class="field2" style="margin-bottom:10px"><label>سبب الإلغاء *</label><textarea class="ctl" id="rvReason" rows="3" placeholder="اكتب سبب الإلغاء (إجبارى)"></textarea></div>' +
'<div class="mut" id="rvVoidErr" style="color:var(--red);min-height:18px"></div>' +
'<div><button class="b p" id="rvVoidGo" type="button" disabled>تأكيد الإلغاء</button></div></div>';
document.body.appendChild(w);
const reason = w.querySelector('#rvReason');
const go = w.querySelector('#rvVoidGo');
const err = w.querySelector('#rvVoidErr');
reason.addEventListener('input', function () { go.disabled = reason.value.trim() === ''; });
w.addEventListener('click', function (e) { if (e.target === w || (e.target.closest && e.target.closest('[data-rv-close]'))) w.remove(); });
go.addEventListener('click', async function () {
if (busy) return;
const why = reason.value.trim();
if (!why) { err.textContent = 'سبب الإلغاء إجبارى'; return; }
busy = true; go.disabled = true; err.textContent = '';
try {
const res = await SB.rpc('rpc_void_purchase_receipt', { p_receipt_id: r.id, p_reason: why });
const d = (res && typeof res === 'object' && !Array.isArray(res)) ? res : (rowsOf(res)[0] || {});
w.remove();
busy = false;
const out = document.getElementById('rvOut');
if (out) out.innerHTML = '<div class="card sec" style="border:1px solid #bbf7d0;margin-top:14px"><b style="font-size:15px">اتلغى إذن الاستلام ' + txt(d.receiptNumber /* عقد مختلط — الاحتياطى مقصود */ || r.receipt_number) + '</b>' +
'<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:13.5px">' +
'<span>قيمة القيد العكسى: <b>' + money(d.stockValueReversed) + '</b></span>' +
'<span>المخزون رجع: <b>' + (d.stockMoved === true ? 'أيوه' : (d.stockMoved === false ? 'لأ، الإذن ماكانش حرّك مخزون' : 'لم يُسجَّل')) + '</b></span>' +
'</div><div class="mut" style="font-size:11.5px;margin-top:8px">الإذن هيفضل ظاهر فى القائمة بحالة «ملغى».</div></div>';
say('اتلغى إذن الاستلام ' + (d.receiptNumber /* عقد مختلط — الاحتياطى مقصود */ || r.receipt_number || ''));
DOC.row = Object.assign({}, r, { voided: true, doc_status: 'cancelled' });
renderHeader(DOC.row);
try { if (window.__LST && window.__LST.receipts) window.__LST.receipts.done = false; } catch(e){try{window.__swallow&&window.__swallow('L1469',e)}catch(_){}}
} catch (e) {
busy = false; go.disabled = false;
const raw = rawErr(e); const friendly = errText(e);
err.textContent = 'مش قادر ألغى الإذن: ' + friendly + ((raw && raw !== friendly) ? ' · نص قاعدة البيانات: ' + raw : '');
console.error('[rv] void_purchase_receipt', e);
}
});
}
async function load() {
if (typeof ROUTE === 'undefined' || ROUTE !== 'receipt-view') return;
const tok = ++TOK;
let id = window.__docId || '';
const no = window.__docNo || '';
if (DOC.id === (id || no) && DOC.row) { renderHeader(DOC.row); return; }
DOC.id = id || no; DOC.row = null;
const head = document.getElementById('rvHead');
if (head) head.innerHTML = '<div class="card sec"><div class="mut">جاري تحميل إذن الاستلام…</div></div>';
try {
const res = await SB.rpc('rpc_purchase_receipts_list', { p_search: no || null, p_supplier_id: null, p_doc_status: null, p_from: null, p_to: null, p_page: 1, p_size: no ? 5 : 1 });
if (tok !== TOK) return;
const rows = rowsOf(res);
let r = null;
for (let i = 0; i < rows.length; i++) {
if (id && String(rows[i].id) === String(id)) { r = rows[i]; break; }
if (!r && no && String(rows[i].receipt_number || '').indexOf(no) > -1) r = rows[i];
}
if (!r && rows.length) r = rows[0];
DOC.row = r;
renderHeader(r);
if (!r) return;
if (!r.supplier_name || !r.warehouse_name) {
try {
const need = [];
if (!r.supplier_name) need.push(SB.rpc('rpc_suppliers_list', { p_search: null, p_page: 1, p_size: 500 }).then(function (x) { return { k: 'sup', rows: rowsOf(x) }; }).catch(function(e1505){try{window.__v1505miss&&window.__v1505miss(e1505)}catch(_){}return null}));
if (!r.warehouse_name) need.push(SB.rpc('rpc_warehouses_select_list',{}).then(function (x) { return { k: 'wh', rows: rowsOf(x) }; }).catch(function(e1505){try{window.__v1505miss&&window.__v1505miss(e1505)}catch(_){}return null}));
const got = await Promise.all(need);
if (tok !== TOK) return;
got.forEach(function (g) {
if (!g) return;
const hit = g.rows.filter(function (y) { return String(y.id) === String(g.k === 'sup' ? r.supplier_id : r.warehouse_id); })[0];
if (!hit) return;
if (g.k === 'sup' && !r.supplier_name) r.supplier_name = hit.name || '';
if (g.k === 'wh' && !r.warehouse_name) r.warehouse_name = hit.name || hit.warehouse_name || '';
});
renderHeader(r);
} catch (e6) { console.warn('[rv] names', e6); }
}
try {
const doc = await SB.rpc('rpc_purchase_receipt_get', { p_receipt_id: r.id });
if (tok !== TOK) return;
if (!doc) {
const tb0 = document.getElementById('rvLines');
if (tb0) tb0.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:16px">الإذن مش موجود على قاعدة البيانات</td></tr>';
return;
}
const rc = doc.receipt || {};
if (rc && (rc.total_qty != null || rc.total_base != null)) {
DOC.row = Object.assign({}, r, { total_qty: rc.total_qty != null ? rc.total_qty : r.total_qty, total_base: rc.total_base != null ? rc.total_base : r.total_base, doc_status: rc.doc_status || r.doc_status, receipt_number: rc.receipt_number || r.receipt_number, notes: rc.notes != null ? rc.notes : r.notes });
r = DOC.row;
renderHeader(r);
}
const poId = (doc.receipt && doc.receipt.purchase_order_id) || r.purchase_order_id || '';
if (poId && doc.items && doc.items.length) {
try {
const po = await SB.rpc('rpc_purchase_order_get', { p_order_id: poId });
if (tok !== TOK) return;
const pit = window.__itemsOf(po,'items','بنود أمر الشراء');
pit.forEach(function (x) { if (x && x.id) NAMES[String(x.id)] = { code: x.variantCode, name: x.productName }; });
} catch (e3) { console.warn('[rv] order names', e3); }
}
if (tok !== TOK) return;
renderLines(doc);
} catch (e2) {
const tb = document.getElementById('rvLines');
if (tb) tb.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:16px">تعذّر تحميل السطور: ' + esc(errText(e2)) + '</td></tr>';
console.error('[rv] receipt_get', e2);
}
} catch (e) {
if (tok !== TOK) return;
if (head) head.innerHTML = '<div class="card sec" style="border-inline-start:4px solid #dc2626">مش قادر أجيب إذن الاستلام: ' + esc(errText(e)) + '</div>';
console.error('[rv] receipts_list', e);
}
}
PAGES['receipt-view'] = {
t: 'إذن استلام', sec: 'المشتريات', up: 'receipts',
html: () => '<div data-form><div class="phead"><div class="ptitle">' +
'<button class="b sq g" data-act="back" aria-label="رجوع">' + icon('arrow-right', 14) + '</button>' +
'<div><h2 id="rvTitle">إذن استلام</h2><small><span id="rvBadge" class="tag2">…</span></small></div>' +
'</div><div class="acts"><button class="b" id="rvVoid" type="button" style="color:var(--red);border-color:#f3b4b4" hidden>إلغاء الإذن</button></div></div>' +
'<div id="rvHead"></div>' +
'<div class="card sec"><div class="top"><h4>سطور الإذن</h4></div>' +
'<div class="tw"><table style="width:100%;min-width:760px"><thead><tr><th>كود الصنف</th><th>الصنف</th><th>الوحدة</th><th>الكمية المستلمة</th><th>سعر الوحدة</th><th>إجمالي السطر</th></tr></thead>' +
'<tbody id="rvLines"><tr><td colspan="6" style="text-align:center;padding:16px">جاري التحميل…</td></tr></tbody></table></div>' +
'<div class="mut" id="rvErr" style="color:var(--red);min-height:18px;margin-top:8px"></div>' +
'</div><div id="rvOut"></div></div>',
after: () => {
const vbtn = document.getElementById('rvVoid');
if (vbtn) vbtn.addEventListener('click', voidModal);
load();
setTimeout(load, 600);
}
};
try { Object.assign(LISTS.receipts, { open: 'receipt-view' }); } catch(e){try{window.__swallow&&window.__swallow('L1572',e)}catch(_){}}
})();

/* ---- فاتورة مشتريات جديدة: شاشة واحدة على rpc_purchase_invoice_create (نفس بلوك المشتريات) ---- */
(() => {
const POs = [], LINES = [];
let busy = false, TOK = 0;
const esc = v => v == null ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rowsOf = r => window.__rowsOf(r);
const isNum = v => v != null && String(v).trim() !== '' && isFinite(Number(v));
const n0 = v => isNum(v) ? Number(v) : 0;
const money = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>' : 'لم يُسجَّل';
const qty = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 }) + '</bdi>' : 'لم يُسجَّل';
const say = t => { try { toast(t); } catch(e){try{window.__swallow&&window.__swallow('L1585',e)}catch(_){}} };
const todayLocal = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function errText(e) {
const raw = (e && e.message) ? String(e.message) : String(e || '');
if (/does not exist|PGRST202|schema cache|42883/i.test(raw)) return 'دالة فاتورة المشتريات مش موجودة على قاعدة البيانات';
if (/permission denied|42501/i.test(raw)) return 'مش عندك صلاحية إنشاء فاتورة مشتريات';
if (/Failed to fetch|network|timeout/i.test(raw)) return 'الاتصال بقاعدة البيانات اتقطع، جرّب تاني';
return raw || 'خطأ غير متوقع';
}
function fail(msg) {
 const el = document.getElementById('piErr'); if (el) el.textContent = msg;
 try{ say(msg) }catch(e){}
 try{ if (typeof window.toast === 'function') window.toast(String(msg)) }catch(e){}   /* v1526: ضمان الظهور */
}
function emptyState(msg) {
const tb = document.getElementById('piLines');
if (tb) tb.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:18px;line-height:1.8">' + esc(msg) + '</td></tr>';
recalc();
}
function recalc() {
let tq = 0, tb = 0;
[].slice.call(document.querySelectorAll('#piLines tr[data-pi-row]')).forEach(function (tr) {
const q = Number((tr.querySelector('[data-pi-qty]') || {}).value || 0) || 0;
const p = Number((tr.querySelector('[data-pi-price]') || {}).value || 0) || 0;
const cell = tr.querySelector('[data-pi-line]');
if (cell) cell.innerHTML = money(q * p);
tq += q; tb += q * p;
});
const t = document.getElementById('piTotal');
if (t) t.textContent = tq.toFixed(2) + ' وحدة · ' + tb.toFixed(2);
}
function addLineRow(it, ix) {
const tb = document.getElementById('piLines');
if (!tb) return;
const billable = n0(it.receivedQty) - n0(it.invoicedQty);
const orig = isNum(it.unitPrice) ? Number(it.unitPrice) : null;
const tr = document.createElement('tr');
tr.setAttribute('data-pi-row', String(ix));
tr.innerHTML = '<td>' + esc(it.variantCode || 'لم يُسجَّل') + '</td>' +
'<td>' + esc(it.productName || 'لم يُسجَّل') + '</td>' +
'<td>' + qty(it.qty) + '</td>' +
'<td>' + qty(it.receivedQty) + '</td>' +
'<td>' + qty(it.invoicedQty) + '</td>' +
'<td style="font-weight:600">' + (billable > 0 ? qty(billable) : '٠') + '</td>' +
'<td><input class="ctl" data-pi-qty type="number" min="0" step="any" placeholder="0" value="' + (billable > 0 ? String(billable) : '') + '" data-bill="' + billable + '"' + (billable > 0 ? '' : ' disabled') + '></td>' +
'<td><input class="ctl" data-pi-price type="number" min="0" step="0.01" placeholder="0.00" value="' + (orig == null ? '' : String(orig)) + '" data-orig="' + (orig == null ? '' : String(orig)) + '"><small class="mut" data-pi-orig style="display:none;font-size:10.5px;margin-top:2px"></small></td>' +
'<td data-pi-line>0.00</td>';
tb.appendChild(tr);
function clearErr() { const e = document.getElementById('piErr'); if (e) e.textContent = ''; }
const qi = tr.querySelector('[data-pi-qty]');
if (qi) qi.addEventListener('input', function () { clearErr(); recalc(); });
const pi = tr.querySelector('[data-pi-price]');
if (pi) pi.addEventListener('input', function () {
clearErr();
const note = tr.querySelector('[data-pi-orig]');
const o = pi.getAttribute('data-orig');
if (!note) return;
if (o !== '' && String(pi.value).trim() !== '' && Number(pi.value) !== Number(o)) {
note.style.display = 'block';
note.textContent = 'السعر الأصلى فى أمر الشراء: ' + o;
} else { note.style.display = 'none'; note.textContent = ''; }
recalc();
});
recalc();
}
function showResult(row) {
const out = document.getElementById('piOut');
if (!out) return;
out.innerHTML = '<div class="card sec" style="border:1px solid #bbf7d0;margin-top:14px">' +
'<b style="font-size:15px">تم إنشاء فاتورة المشتريات ' + esc(row.invoice_number || 'لم يُسجَّل') + '</b>' +
'<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:13.5px">' +
'<span>الصافي: <b>' + money(row.total_net) + '</b></span>' +
'<span>الضريبة: <b>' + money(row.total_tax) + '</b></span>' +
'<span>الإجمالي: <b>' + money(row.total_base) + '</b></span>' +
'</div><div class="mut" style="font-size:11.5px;margin-top:8px">الأرقام من رد قاعدة البيانات. الالتزام اتنقل من «بضاعة مستلمة غير مفوترة» للمورد.</div>' +
'<div style="margin-top:12px"><button class="b g" data-go="purchase-invoices" type="button">فواتير المشتريات</button></div></div>';
}
async function loadOrder(id) {
const tok = TOK;
LINES.length = 0;
if (!id) { emptyState('اختار أمر شراء مرحّل عشان تظهر بنوده.'); return; }
let rows = [];
try {
const res = await SB.rpc('rpc_purchase_order_get', { p_order_id: id });
const doc = (res && typeof res === 'object' && !Array.isArray(res)) ? res : {};
rows = Array.isArray(doc.items) ? doc.items : rowsOf(doc.items);
} catch (e) {
fail('مش قادر أجيب بنود أمر الشراء: ' + errText(e));
console.error('[pi] order lines', e);
return;
}
if (tok !== TOK) return;
LINES.length = 0;
rows.forEach(function (r) { LINES.push(r); });
if (!LINES.length) { emptyState('أمر الشراء مالوش بنود مسجلة.'); return; }
const tb = document.getElementById('piLines');
if (tb) tb.innerHTML = '';
LINES.forEach(function (r, i) { addLineRow(r, i); });
const anyBillable = LINES.some(function (r) { return (n0(r.receivedQty) - n0(r.invoicedQty)) > 0; });
const anyReceived = LINES.some(function (r) { return n0(r.receivedQty) > 0; });
const saveBtn = document.getElementById('piSave');
/* v1526: الزرار يفضل شغال — الضغطة تقول السبب بدل ما تسكت */
if (saveBtn) saveBtn.disabled = false;
if (!anyBillable) fail(anyReceived ? 'الأمر ده اتفوتر بالكامل، مفيش كمية قابلة للفوترة.' : 'الأمر ده مااتستلمش منه حاجة لسه. اعمل إذن استلام الأول.');
recalc();
}
async function save() {
if (busy) return;
/* v1526: ضغطة على أمر مفوتر بالكامل لازم تطلع رسالة، مش ترجع بدرى فى صمت */
try{
 const _anyBillable = LINES.some(function (r) { return (n0(r.receivedQty) - n0(r.invoicedQty)) > 0; });
 if (!_anyBillable) {
  const _anyRecv = LINES.some(function (r) { return n0(r.receivedQty) > 0; });
  fail(_anyRecv ? 'مفيش كمية قابلة للفوترة على الأمر ده' : 'الأمر ده مااتستلمش منه حاجة لسه. اعمل إذن استلام الأول.');
  return;
 }
}catch(_e){}
const errEl = document.getElementById('piErr');
if (errEl) errEl.textContent = '';
const sel = document.getElementById('piOrder');
const poId = sel ? sel.value : '';
if (!poId) { fail('اختار أمر الشراء الأول'); return; }
const dateEl = document.getElementById('piDate');
const date = window.__DT ? window.__DT.iso(dateEl) : String(dateEl ? dateEl.value : '').trim();
if (window.__DT && window.__DT.bad(dateEl)) { fail('التاريخ غير صالح. اكتبه يوم/شهر/سنة (مثال 01/12/2026).'); return; }
if (!date) { fail('تاريخ الفاتورة مطلوب'); return; }
const supInvEl = document.getElementById('piSupInv');
const supInv = supInvEl ? String(supInvEl.value || '').trim() : '';
const lines = [];
let bad = '';
[].slice.call(document.querySelectorAll('#piLines tr[data-pi-row]')).forEach(function (tr, i) {
const qi = tr.querySelector('[data-pi-qty]');
const pi = tr.querySelector('[data-pi-price]');
if (!qi || qi.disabled) return;
const q = Number(qi.value || 0) || 0;
if (!(q > 0)) return;
const bill = Number(qi.getAttribute('data-bill') || 0) || 0;
if (q > bill) { bad = 'السطر ' + (i + 1) + ': المفوتر ' + q + ' أكبر من القابل للفوترة ' + bill; return; }
const ix = Number(tr.getAttribute('data-pi-row'));
const src = LINES[ix];
if (!src || !src.id) { bad = 'السطر ' + (i + 1) + ': البند مالوش معرّف فى قاعدة البيانات'; return; }
const line = { order_item_id: src.id, qty: q };
const pRaw = pi ? String(pi.value == null ? '' : pi.value).trim() : '';
const origRaw = pi ? String(pi.getAttribute('data-orig') || '') : '';
if (pRaw !== '') {
const pv = Number(pRaw);
if (!isFinite(pv) || pv < 0) { bad = 'السطر ' + (i + 1) + ': سعر الوحدة مش ممكن يكون سالب'; return; }
if (origRaw === '' || pv !== Number(origRaw)) line.unit_price = pv;
}
lines.push(line);
});
if (bad) { fail(bad); return; }
if (!lines.length) { fail('مفيش كمية مفوترة. اكتب كمية فى سطر واحد على الأقل'); return; }
busy = true;
const btn = document.getElementById('piSave');
if (btn) btn.disabled = true;
try {
if(!window.__piKey){ window.__piKey=(window.crypto&&window.crypto.randomUUID)?window.crypto.randomUUID():('k-'+Date.now()+'-'+Math.random().toString(36).slice(2)) }
const res = await SB.rpc('rpc_create_purchase_invoice', {
p_order_id: poId,
p_lines: lines,
p_invoice_date: date,
p_notes: '',
p_supplier_invoice_number: supInv,
p_idempotency_key: window.__piKey
});
const rows = rowsOf(res);
const row = rows[0] || null;
if (!row) throw new Error('قاعدة البيانات ردت من غير رقم فاتورة');
window.__piKey=null;
say('تم إنشاء فاتورة المشتريات ' + (row.invoice_number || ''));
showResult(row);
try { if (window.__LST && window.__LST['purchase-invoices']) window.__LST['purchase-invoices'].done = false; } catch(e){try{window.__swallow&&window.__swallow('L1743',e)}catch(_){}}
setTimeout(function () { try { openRoute('purchase-invoices'); } catch(e){try{window.__swallow&&window.__swallow('L1744',e)}catch(_){}} }, 1200);
} catch (e) {
busy = false;
if (btn) btn.disabled = false;
const raw = (e && e.message) ? String(e.message) : '';
const friendly = errText(e);
fail('مش قادر أنشئ فاتورة المشتريات: ' + friendly + ((raw && raw !== friendly) ? ' · نص قاعدة البيانات: ' + raw : ''));
console.error('[pi] purchase_invoice_create', e);
}
}
async function after() {
busy = false; /* v1205: كان بيفضل true بعد أول نجاح — الفاتورة التانية مستحيلة فى نفس الجلسة */
const tok = ++TOK;
const sel = document.getElementById('piOrder');
const saveBtn = document.getElementById('piSave');
if (!sel || !saveBtn) return;
saveBtn.addEventListener('click', save);
saveBtn.disabled = true;
sel.addEventListener('change', function () {
saveBtn.disabled = !sel.value;
loadOrder(sel.value);
});
emptyState('اختار أمر شراء مرحّل عشان تظهر بنوده.');
sel.innerHTML = '<option value="">جاري التحميل…</option>';
let poErr = '';
try {
const res = await SB.rpc('rpc_purchase_orders_list', { p_search: null, p_supplier_id: null, p_doc_status: 'posted', p_from: null, p_to: null, p_page: 1, p_size: 200 });
POs.length = 0;
rowsOf(res).forEach(function (x) { if (x) POs.push(x); });
} catch (e) { poErr = errText(e); console.error('[pi] po list', e); }
if (tok !== TOK) return;
if (poErr) sel.innerHTML = '<option value="">تعذّر تحميل أوامر الشراء</option>';
else if (!POs.length) sel.innerHTML = '<option value="">مفيش أوامر شراء مرحّلة</option>';
else sel.innerHTML = '<option value="">اختر أمر الشراء</option>' + POs.map(function (x, i) {
return '<option value="' + esc(x.id) + '">' + esc((x.order_number || 'بدون رقم') + ' · ' + (x.supplier_name || 'بدون مورد')) + '</option>';
}).join('');
const head = document.getElementById('piHead');
let msgs = '';
if (poErr) msgs += '<div class="note" style="border-inline-start:4px solid #dc2626;margin-top:12px">مش قادر أجيب أوامر الشراء: ' + esc(poErr) + '</div>';
else if (!POs.length) msgs += '<div class="note" style="border-inline-start:4px solid #b45309;margin-top:12px">مفيش أوامر شراء مرحّلة. الفاتورة بتحتاج أمر شراء مرحّل ومستلم الأول.</div>';
if (head) head.innerHTML = msgs;
recalc();
}
PAGES['purchase-invoices-new'] = {
t: 'فاتورة مشتريات جديدة', sec: 'المشتريات', up: 'purchase-invoices',
html: () => '<div data-form><div class="phead"><div class="ptitle">' +
'<button class="b sq g" data-act="back" aria-label="رجوع">' + icon('arrow-right', 14) + '</button>' +
'<div><h2>فاتورة مشتريات جديدة</h2><small>من أمر شراء مستلم: بتنقل الالتزام للمورد</small></div>' +
'</div><div class="acts"><button class="b p" id="piSave" type="button">حفظ الفاتورة</button></div></div>' +
'<div class="note" style="margin-bottom:14px">الفاتورة بتسجل مدين المخزون/ضريبة المدخلات ودائن <b>الموردون</b>، وبتنقل الالتزام من «بضاعة مستلمة غير مفوترة». الكمية المفوترة ماينفعش تزيد عن المستلم.</div>' +
'<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:3">' +
field('أمر الشراء', '<select class="ctl" id="piOrder"><option value="">جاري التحميل…</option></select>', 1) +
field('تاريخ الفاتورة', '<input class="ctl" id="piDate" type="date" lang="en-GB" value="' + todayLocal() + '">', 1) +
field('رقم فاتورة المورد', '<input class="ctl" id="piSupInv" placeholder="الرقم اللى على ورقة المورد (اختيارى)">') +
'</div><div id="piHead"></div></div>' +
'<div class="card sec"><div class="top"><h4>بنود أمر الشراء</h4></div>' +
'<div class="tw"><table style="width:100%;min-width:1040px"><thead><tr><th>كود الصنف</th><th>الصنف</th><th>المطلوب</th><th>المستلم</th><th>المفوتر قبل كده</th><th>القابل للفوترة</th><th style="width:120px">المفوتر دلوقتى *</th><th style="width:150px">سعر الوحدة</th><th>إجمالي السطر</th></tr></thead><tbody id="piLines"></tbody></table></div>' +
'<div style="display:flex;gap:18px;margin-top:14px;font-size:13.5px"><span>الإجمالي التقديرى: <b id="piTotal">0.00</b></span><span class="mut">الضريبة والصافي بيتحسبوا فى قاعدة البيانات وبيظهروا بعد الحفظ</span></div>' +
'<div class="mut" id="piErr" style="color:var(--red);min-height:18px;margin-top:8px"></div>' +
'</div><div id="piOut"></div></div>',
after: after
};
try { Object.assign(LISTS['purchase-invoices'], { addTo: 'purchase-invoices-new' }); } catch(e){try{window.__swallow&&window.__swallow('L1805',e)}catch(_){}}
})();

/* ---- فواتير المشتريات: قائمة على rpc_purchase_invoices_list (نفس بلوك المشتريات) ---- */
(() => {
const ST = { page: 1, size: 20, search: '', status: '', from: '', to: '' };
let TOK = 0, LAST = null;
const esc = v => v == null ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rowsOf = r => window.__rowsOf(r);
const isNum = v => v != null && String(v).trim() !== '' && isFinite(Number(v));
const money = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>' : 'لم يُسجَّل';
const cnt = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US') + '</bdi>' : 'لم يُسجَّل';
const dateTxt = v => { const s = v == null ? '' : String(v).slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? '<bdi dir="ltr">' + s + '</bdi>' : 'لم يُسجَّل'; };
const STL = { posted: 'مرحّل', draft: 'مسودة', cancelled: 'ملغى', canceled: 'ملغى', paid: 'مدفوعة', void: 'ملغى', voided: 'ملغاة' };
const statusTxt = r => { if (r && r.voided === true) return 'ملغاة'; const v = String((r && r.doc_status) || '').toLowerCase(); return STL[v] || window.__arStatus(r.doc_status); };
function errText(e) {
const raw = (e && e.message) ? String(e.message) : String(e || '');
if (/does not exist|PGRST202|schema cache|42883/i.test(raw)) return 'دالة فواتير المشتريات مش موجودة على قاعدة البيانات';
if (/permission denied|42501/i.test(raw)) return 'مش عندك صلاحية عرض فواتير المشتريات';
if (/Failed to fetch|network|timeout/i.test(raw)) return 'الاتصال بقاعدة البيانات اتقطع، جرّب تاني';
return raw || 'خطأ غير متوقع';
}
function card(label, value, tone) {
return '<div class="card sec" style="padding:14px 16px"><div class="mut" style="font-size:11.5px">' + label + '</div><div style="font-size:19px;font-weight:700;margin-top:6px;color:' + (tone || 'var(--ink)') + '">' + value + '</div></div>';
}
function drawCards(t) {
const host = document.getElementById('pilCards');
if (!host) return;
if (!t) { host.innerHTML = ''; return; }
host.innerHTML = card('عدد الفواتير', cnt(t.count)) +
card('إجمالي الصافي', money(t.total_net)) +
card('الصافي المرحّل', money(t.posted_net)) +
card('متأخرة السداد', cnt(t.overdue_count), isNum(t.overdue_count) && Number(t.overdue_count) > 0 ? 'var(--red)' : '');
}
function drawTable(res) {
const tb = document.getElementById('pilRows');
if (!tb) return;
const rows = rowsOf(res);
if (!rows.length) {
tb.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:22px;line-height:1.9">مفيش فواتير مشتريات بالفلتر الحالى.' +
(ST.search || ST.status || ST.from || ST.to ? '<br><button class="b g" id="pilClear" type="button" style="margin-top:10px">مسح الفلتر</button>' : '<br>الفاتورة بتتعمل من أمر شراء مستلم: «فاتورة مشتريات جديدة».') + '</td></tr>';
const c = document.getElementById('pilClear');
if (c) c.addEventListener('click', function () { ST.search = ''; ST.status = ''; ST.from = ''; ST.to = ''; ST.page = 1; syncInputs(); load(); });
} else {
tb.innerHTML = rows.map(function (r, i) {
return '<tr data-pil-row="' + i + '" style="cursor:pointer">' +
'<td class="k">' + esc(r.invoice_number || 'لم يُسجَّل') + '</td>' +
'<td>' + esc(r.supplier_invoice_number || 'لم يُسجَّل') + '</td>' +
'<td>' + esc(r.supplier_name || 'لم يُسجَّل') + '</td>' +
'<td>' + esc(r.order_number || 'لم يُسجَّل') + '</td>' +
'<td>' + esc(statusTxt(r)) + '</td>' +
'<td>' + dateTxt(r.invoice_date) + '</td>' +
'<td>' + money(r.total_net) + '</td>' +
'<td><b>' + money(r.total_base) + '</b></td></tr>';
}).join('');
[].slice.call(tb.querySelectorAll('tr[data-pil-row]')).forEach(function (tr) {
tr.addEventListener('click', function () {
const r = rows[Number(tr.getAttribute('data-pil-row'))];
if (!r) return;
window.__docId = r.id || '';
window.__docNo = r.invoice_number || '';
try { openRoute('purchase-invoice-view'); } catch(e){try{window.__swallow&&window.__swallow('L1866',e)}catch(_){}}
});
});
}
const total = isNum(res && res.total) ? Number(res.total) : rows.length;
const shown = rows.length;
const fromIx = shown ? ((Number(res && res.page) || ST.page) - 1) * (Number(res && res.size) || ST.size) + 1 : 0;
const toIx = shown ? fromIx + shown - 1 : 0;
const pg = document.getElementById('pilPage');
if (pg) pg.innerHTML = shown ? ('عرض ' + cnt(fromIx) + ' إلى ' + cnt(toIx) + ' من ' + cnt(total)) : 'مفيش صفوف';
const prev = document.getElementById('pilPrev'), next = document.getElementById('pilNext');
if (prev) prev.disabled = ST.page <= 1;
if (next) next.disabled = (toIx >= total);
}
function syncInputs() {
const q = document.getElementById('pilQ'); if (q) q.value = ST.search;
const st = document.getElementById('pilStatus'); if (st) st.value = ST.status;
const f = document.getElementById('pilFrom'); if (f) f.value = ST.from;
const t = document.getElementById('pilTo'); if (t) t.value = ST.to;
}
async function load() {
const tok = ++TOK;
const tb = document.getElementById('pilRows');
if (tb) tb.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:18px">جاري التحميل…</td></tr>';
const err = document.getElementById('pilErr');
if (err) err.textContent = '';
try {
const res = await SB.rpc('rpc_purchase_invoices_list', {
p_search: ST.search || null,
p_supplier_id: null,
p_doc_status: ST.status || null,
p_from: ST.from || null,
p_to: ST.to || null,
p_page: ST.page,
p_size: ST.size
});
if (tok !== TOK) return;
LAST = res;
drawCards((res && res.totals) || null);
drawTable(res);
} catch (e) {
if (tok !== TOK) return;
drawCards(null);
if (tb) tb.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:18px">تعذّر التحميل: ' + esc(errText(e)) + '</td></tr>';
if (err) err.textContent = 'مش قادر أجيب فواتير المشتريات: ' + errText(e);
console.error('[pil] list', e);
}
}
function wire() {
const q = document.getElementById('pilQ');
if (q) q.addEventListener('input', function () { ST.search = q.value.trim(); ST.page = 1; clearTimeout(q.__t); q.__t = setTimeout(load, 350); });
const st = document.getElementById('pilStatus');
if (st) st.addEventListener('change', function () { ST.status = st.value; ST.page = 1; load(); });
const f = document.getElementById('pilFrom');
if (f) f.addEventListener('change', function () { ST.from = f.value; ST.page = 1; load(); });
const t = document.getElementById('pilTo');
if (t) t.addEventListener('change', function () { ST.to = t.value; ST.page = 1; load(); });
const prev = document.getElementById('pilPrev');
if (prev) prev.addEventListener('click', function () { if (ST.page > 1) { ST.page--; load(); } });
const next = document.getElementById('pilNext');
if (next) next.addEventListener('click', function () { ST.page++; load(); });
const add = document.getElementById('pilAdd');
if (add) add.addEventListener('click', function () { try { openRoute('purchase-invoices-new'); } catch(e){try{window.__swallow&&window.__swallow('L1928',e)}catch(_){}} });
syncInputs();
load();
}
PAGES['purchase-invoices'] = {
t: 'فواتير المشتريات', sec: 'المشتريات',
html: () => '<div data-form><div class="phead"><div class="ptitle">' +
'<div><h2>فواتير المشتريات</h2><small>الفاتورة بتنقل الالتزام من «بضاعة مستلمة غير مفوترة» للمورد</small></div>' +
'</div><div class="acts"><button class="b p" id="pilAdd" type="button">فاتورة مشتريات جديدة</button></div></div>' +
'<div class="grid" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px" id="pilCards"></div>' +
'<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:4">' +
'<div class="field2"><label>بحث</label><input class="ctl" id="pilQ" placeholder="رقم الفاتورة أو اسم المورد"></div>' +
'<div class="field2"><label>الحالة</label><select class="ctl" id="pilStatus"><option value="">الكل</option><option value="draft">مسودة</option><option value="posted">مرحّل</option><option value="cancelled">ملغى</option></select></div>' +
'<div class="field2"><label>من تاريخ</label><input class="ctl" id="pilFrom" type="date" lang="en-GB"></div>' +
'<div class="field2"><label>إلى تاريخ</label><input class="ctl" id="pilTo" type="date" lang="en-GB"></div>' +
'</div><div class="mut" id="pilErr" style="color:var(--red);min-height:18px;margin-top:6px"></div></div>' +
'<div class="card sec"><div class="tw"><table style="width:100%;min-width:980px"><thead><tr><th>رقم الفاتورة</th><th>رقم فاتورة المورد</th><th>المورد</th><th>أمر الشراء</th><th>الحالة</th><th>التاريخ</th><th>الصافي</th><th>الإجمالي</th></tr></thead>' +
'<tbody id="pilRows"></tbody></table></div>' +
'<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:14px;font-size:12.5px">' +
'<span class="mut" id="pilPage"></span>' +
'<span style="display:flex;gap:8px"><button class="b g" id="pilPrev" type="button">السابق</button><button class="b g" id="pilNext" type="button">التالى</button></span>' +
'</div></div></div>',
after: wire
};
try { delete LISTS['purchase-invoices']; } catch(e){try{window.__swallow&&window.__swallow('L1952',e)}catch(_){}}
})();

/* ---- فاتورة مشتريات: عرض (نفس بلوك المشتريات) ---- */
/* ---- فاتورة مشتريات: عرض + إلغاء (نفس بلوك المشتريات) ---- */
(() => {
let TOK = 0, DOC = null, NAMES = {}, SUPNAME = '', RECNO = '', PONO = '', busy = false;
const esc = v => v == null ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rowsOf = r => window.__rowsOf(r);
const isNum = v => v != null && String(v).trim() !== '' && isFinite(Number(v));
const money = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>' : 'لم يُسجَّل'; const fmt = v => isNum(v) ? Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'لم يُسجَّل'; const fmtQty = v => isNum(v) ? Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 }) : 'لم يُسجَّل'; const cnt = v => isNum(v) ? Number(v).toLocaleString('en-US') : 'لم يُسجَّل'; 
const qty = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 }) + '</bdi>' : 'لم يُسجَّل';
const txt = v => (v == null || String(v).trim() === '') ? 'لم يُسجَّل' : esc(v);
const STL = { posted: 'مرحّل', draft: 'مسودة', cancelled: 'ملغى', canceled: 'ملغى', paid: 'مدفوعة', void: 'ملغى', voided: 'ملغاة' };
const isCancelled = r => !!(r && (String(r.doc_status || '').toLowerCase() === 'cancelled' || String(r.doc_status || '').toLowerCase() === 'canceled' || r.voided === true));
const statusTxt = r => isCancelled(r) ? 'ملغى' : (STL[String((r && r.doc_status) || '').toLowerCase()] || window.__arStatus(r && r.doc_status));
function rawErr(e) { return (e && e.message) ? String(e.message) : String(e || ''); }
function errText(e) {
const raw = rawErr(e);
if (/does not exist|PGRST202|schema cache|42883/i.test(raw)) return 'الدالة مش موجودة على قاعدة البيانات';
if (/permission denied|42501/i.test(raw)) return 'مش عندك صلاحية العملية دى';
if (/Failed to fetch|network|timeout/i.test(raw)) return 'الاتصال بقاعدة البيانات اتقطع، جرّب تاني';
return raw || 'خطأ غير متوقع';
}
function setVoidBtn(inv) {
const b = document.getElementById('pivVoid');
if (b) b.hidden = isCancelled(inv);
}
function render(inv, items) {
const head = document.getElementById('pivHead');
const title = document.getElementById('pivTitle');
const badge = document.getElementById('pivBadge');
if (!inv) {
if (head) head.innerHTML = '<div class="card sec">تعذّر تحميل الفاتورة. افتحها من القائمة تانى.</div>';
return;
}
if (title) title.textContent = inv.invoice_number ? String(inv.invoice_number) : 'فاتورة مشتريات';
if (badge) { badge.textContent = statusTxt(inv); badge.className = 'tag2 ' + (isCancelled(inv) ? 'red' : 'green'); }
if (head) head.innerHTML = '<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:5">' +
'<div class="field2"><label>رقم الفاتورة</label><input class="ctl" readonly value="' + txt(inv.invoice_number) + '"></div>' +
'<div class="field2"><label>رقم فاتورة المورد</label><input class="ctl" readonly value="' + txt(inv.supplier_invoice_number) + '"></div>' +
'<div class="field2"><label>المورد</label><input class="ctl" readonly value="' + txt(SUPNAME) + '"></div>' +
'<div class="field2"><label>أمر الشراء</label><input class="ctl" readonly value="' + txt(PONO) + '"></div>' +
'<div class="field2"><label>إذن الاستلام</label><input class="ctl" readonly value="' + txt(RECNO) + '"></div>' +
'<div class="field2"><label>تاريخ الفاتورة</label><input class="ctl" type="date" lang="en-GB" readonly value="' + (inv.invoice_date ? String(inv.invoice_date).slice(0, 10) : '') + '"></div>' +
'<div class="field2"><label>تاريخ الاستحقاق</label><input class="ctl" type="date" lang="en-GB" readonly value="' + (inv.due_date ? String(inv.due_date).slice(0, 10) : '') + '"></div>' +
'<div class="field2"><label>الحالة</label><input class="ctl" readonly value="' + txt(statusTxt(inv)) + '"></div>' +
'<div class="field2"><label>إجمالي الكمية</label><input class="ctl" readonly value="' + fmtQty(inv.total_qty) + '"></div>' +
'</div></div>' +
'<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:3">' +
'<div class="field2"><label>الصافي</label><input class="ctl" readonly value="' + fmt(inv.total_net) + '"></div>' +
'<div class="field2"><label>الضريبة</label><input class="ctl" readonly value="' + fmt(inv.total_tax) + '"></div>' +
'<div class="field2"><label>الإجمالي</label><input class="ctl" readonly value="' + fmt(inv.total_base) + '"></div>' +
'</div>' + (inv.notes ? '<div class="mut" style="font-size:12px;margin-top:10px">ملاحظات: ' + esc(inv.notes) + '</div>' : '') + '</div>';
const tb = document.getElementById('pivLines');
if (tb) {
if (!items || !items.length) { tb.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:16px">الفاتورة مالها سطور مسجلة</td></tr>'; }
else {
tb.innerHTML = items.map(function (it) {
const nm = NAMES[String(it.order_item_id || '')] || {};
return '<tr><td>' + txt(nm.code) + '</td><td>' + txt(nm.name) + '</td><td>' + txt(it.uom) + '</td>' +
'<td>' + qty(it.qty) + '</td><td>' + money(it.unit_price) + '</td><td><b>' + money(it.amount_base) + '</b></td></tr>';
}).join('');
}
}
setVoidBtn(inv);
}
function voidModal() {
const inv = DOC;
if (!inv || isCancelled(inv)) return;
const old = document.getElementById('pivVoidBox'); if (old) old.remove();
const w = document.createElement('div'); w.id = 'pivVoidBox';
w.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:9999;overflow:auto;padding:24px 12px';
w.innerHTML = '<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(560px,96vw)">' +
'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px"><b style="font-size:15px">إلغاء فاتورة المشتريات</b>' +
'<button class="b" data-piv-close="1" type="button">إغلاق</button></div>' +
'<div class="note" style="margin-bottom:12px;border-inline-start:4px solid #b45309;line-height:1.9">إلغاء الفاتورة ' + txt(inv.invoice_number) + ': هيتعمل قيد عكس كامل، والالتزام هيرجع على «بضاعة مستلمة غير مفوترة». مش هينفع لو الفترة مقفولة أو فيه دفعات مسجلة على أمر الشراء.</div>' +
'<div class="field2" style="margin-bottom:10px"><label>سبب الإلغاء *</label><textarea class="ctl" id="pivReason" rows="3" placeholder="اكتب سبب الإلغاء (إجبارى)"></textarea></div>' +
'<div class="mut" id="pivVoidErr" style="color:var(--red);min-height:18px"></div>' +
'<div><button class="b p" id="pivVoidGo" type="button" disabled>تأكيد الإلغاء</button></div></div>';
document.body.appendChild(w);
const reason = w.querySelector('#pivReason');
const go = w.querySelector('#pivVoidGo');
const err = w.querySelector('#pivVoidErr');
reason.addEventListener('input', function () { go.disabled = reason.value.trim() === ''; });
w.addEventListener('click', function (e) { if (e.target === w || (e.target.closest && e.target.closest('[data-piv-close]'))) w.remove(); });
go.addEventListener('click', async function () {
if (busy) return;
const why = reason.value.trim();
if (!why) { err.textContent = 'سبب الإلغاء إجبارى'; return; }
busy = true; go.disabled = true; err.textContent = '';
try {
const res = await SB.rpc('rpc_void_purchase_invoice', { p_invoice_id: inv.id, p_reason: why });
const d = (res && typeof res === 'object' && !Array.isArray(res)) ? res : (rowsOf(res)[0] || {});
w.remove(); busy = false;
const out = document.getElementById('pivOut');
if (out) out.innerHTML = '<div class="card sec" style="border:1px solid #bbf7d0;margin-top:14px"><b style="font-size:15px">اتلغت الفاتورة ' + txt(d.invoiceNumber /* عقد مختلط — الاحتياطى مقصود */ || inv.invoice_number) + '</b>' +
'<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:13.5px">' +
'<span>قيمة القيد العكسى: <b>' + money(d.totalBase) + '</b></span>' +
'<span>قيود اتعكست: <b>' + cnt(d.entriesReversed) + '</b></span>' +
'</div><div class="mut" style="font-size:11.5px;margin-top:8px">الفاتورة هتفضل ظاهرة فى القائمة بحالة «ملغى».</div></div>';
try { (window.__notify||toast)('اتلغت الفاتورة ' + (d.invoiceNumber /* عقد مختلط — الاحتياطى مقصود */ || inv.invoice_number || '') + ' — ورجع المخزون واتعكس القيد'); } catch(e){try{window.__swallow&&window.__swallow('L2053',e)}catch(_){}}
DOC = Object.assign({}, inv, { doc_status: 'cancelled' });
render(DOC, window.__itemsOf(DOC,'__items','بنود الفاتورة'));
try { if (window.__LST && window.__LST['purchase-invoices']) window.__LST['purchase-invoices'].done = false; } catch(e){try{window.__swallow&&window.__swallow('L2056',e)}catch(_){}}
} catch (e) {
busy = false; go.disabled = false;
const raw = rawErr(e);
err.textContent = raw || 'خطأ غير متوقع';
console.error('[piv] void_purchase_invoice', e);
}
});
}
async function load() {
if (typeof ROUTE === 'undefined' || ROUTE !== 'purchase-invoice-view') return;
const tok = ++TOK;
let id = window.__docId || '';
const no = window.__docNo || '';
if (DOC && DOC.id && id && String(DOC.id) === String(id)) { render(DOC, window.__itemsOf(DOC,'__items','بنود الفاتورة')); return; }
const head = document.getElementById('pivHead');
if (head) head.innerHTML = '<div class="card sec"><div class="mut">جاري تحميل الفاتورة…</div></div>';
try {
if (!id) {
const lst = await SB.rpc('rpc_purchase_invoices_list', { p_search: no || null, p_supplier_id: null, p_doc_status: null, p_from: null, p_to: null, p_page: 1, p_size: no ? 5 : 1 });
if (tok !== TOK) return;
const rows = rowsOf(lst);
let found = null;
for (let i = 0; i < rows.length; i++) { if (no && String(rows[i].invoice_number || '').indexOf(no) > -1) { found = rows[i]; break; } }
if (!found && rows.length) found = rows[0];
id = found ? found.id : '';
}
if (!id) { render(null); return; }
const res = await SB.rpc('rpc_purchase_invoice_get', { p_invoice_id: id });
if (tok !== TOK) return;
const doc = (res && typeof res === 'object' && !Array.isArray(res)) ? res : {};
const inv = doc.invoice || null;
if (!inv) { render(null); return; }
const items = Array.isArray(doc.items) ? doc.items : [];
NAMES = {}; SUPNAME = String(inv.supplier_name || ''); RECNO = ''; PONO = String(inv.order_number || '');
if (items.length) {
const poId = inv.purchase_order_id || '';
if (poId) {
try {
const po = await SB.rpc('rpc_purchase_order_get', { p_order_id: poId });
if (tok !== TOK) return;
window.__itemsOf(po,'items','بنود أمر الشراء').forEach(function (x) { if (x && x.id) NAMES[String(x.id)] = { code: x.variantCode, name: x.productName }; });
} catch (e3) { console.warn('[piv] order names', e3); }
}
}
if (inv.supplier_id) {
try {
const sup = await SB.rpc('rpc_suppliers_list', { p_search: null, p_page: 1, p_size: 500 });
if (tok !== TOK) return;
const hit = rowsOf(sup).filter(function (s) { return String(s.id) === String(inv.supplier_id); })[0];
SUPNAME = hit ? String(hit.name || '') : '';
} catch (e4) { console.warn('[piv] supplier name', e4); }
}
if (inv.receipt_id) {
try {
const rc = await SB.rpc('rpc_purchase_receipts_list', { p_search: null, p_supplier_id: null, p_doc_status: null, p_from: null, p_to: null, p_page: 1, p_size: 200 });
if (tok !== TOK) return;
const hit2 = rowsOf(rc).filter(function (r) { return String(r.id) === String(inv.receipt_id); })[0];
RECNO = hit2 ? String(hit2.receipt_number || '') : '';
} catch (e5) { console.warn('[piv] receipt number', e5); }
}
if (!PONO && inv.invoice_number) {
try {
const lr = await SB.rpc('rpc_purchase_invoices_list', { p_search: inv.invoice_number, p_supplier_id: null, p_doc_status: null, p_from: null, p_to: null, p_page: 1, p_size: 5 });
if (tok !== TOK) return;
const hit3 = rowsOf(lr).filter(function (r) { return String(r.id) === String(inv.id); })[0];
if (hit3) { PONO = String(hit3.order_number || ''); if (!SUPNAME) SUPNAME = String(hit3.supplier_name || ''); if (!inv.receipt_id && hit3.receipt_id) inv.receipt_id = hit3.receipt_id; }
} catch (e6) { console.warn('[piv] order number', e6); }
}
inv.__items = items;
DOC = inv;
render(inv, items);
} catch (e) {
if (tok !== TOK) return;
if (head) head.innerHTML = '<div class="card sec" style="border-inline-start:4px solid #dc2626">مش قادر أجيب الفاتورة: ' + esc(errText(e)) + '</div>';
console.error('[piv] load', e);
}
}
PAGES['purchase-invoice-view'] = {
t: 'فاتورة مشتريات', sec: 'المشتريات', up: 'purchase-invoices',
html: () => '<div data-form><div class="phead"><div class="ptitle">' +
'<button class="b sq g" data-act="back" aria-label="رجوع">' + icon('arrow-right', 14) + '</button>' +
'<div><h2 id="pivTitle">فاتورة مشتريات</h2><small><span id="pivBadge" class="tag2">…</span></small></div>' +
'</div><div class="acts"><button class="b" id="pivVoid" type="button" style="color:var(--red);border-color:#f3b4b4" hidden>إلغاء الفاتورة</button></div></div>' +
'<div id="pivHead"></div>' +
'<div class="card sec"><div class="top"><h4>سطور الفاتورة</h4></div>' +
'<div class="tw"><table style="width:100%;min-width:760px"><thead><tr><th>كود الصنف</th><th>الصنف</th><th>الوحدة</th><th>الكمية</th><th>سعر الوحدة</th><th>إجمالي السطر</th></tr></thead>' +
'<tbody id="pivLines"><tr><td colspan="6" style="text-align:center;padding:16px">جاري التحميل…</td></tr></tbody></table></div>' +
'<div class="mut" id="pivErr" style="color:var(--red);min-height:18px;margin-top:8px"></div>' +
'</div><div id="pivOut"></div></div>',
after: function () {
const b = document.getElementById('pivVoid');
if (b) b.addEventListener('click', voidModal);
load();
setTimeout(load, 600);
}
};
})();

})();

;

(()=>{
const AD=s=>String(s).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
Object.assign(ICONS,{
'refresh-cw':'<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
'wrench':'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
'layers':'<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
'monitor':'<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
'timer':'<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
'clipboard-list':'<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
'calendar-days':'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
'calendar':'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
'calendar-clock':'<path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h5"/><path d="M17.5 17.5 16 16.3V14"/><circle cx="16" cy="16" r="6"/>',
'gift':'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
'credit-card':'<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
'user-plus':'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
'globe':'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
'tag':'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
'phone':'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
'square-check':'<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/>',
'building':'<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
'cloud-upload':'<path d="M12 13v8"/><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="m8 17 4-4 4 4"/>',
'pin':'<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
'scan-line':'<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
'arrow-left-right':'<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
'network':'<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',
'chart-line':'<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
'grip-vertical':'<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
'info':'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
'help-circle':'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
'dollar-sign':'<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
'chevron-up':'<path d="m18 15-6-6-6 6"/>',
'wallet':'<rect width="20" height="14" x="2" y="6" rx="2"/><path d="M16 12h2"/><path d="M4 6V5a2 2 0 0 1 2-2h11"/>',
'image':'<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
'folder':'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
'chart-bar':'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 16h8"/><path d="M7 11h12"/><path d="M7 6h3"/>',
'list-filter':'<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>',
'message-circle':'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
'map':'<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
'workflow':'<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>',
'x-circle':'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
'file-plus':'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M9 15h6"/><path d="M12 18v-6"/>'
});
const tgo=(t,c='green')=>`<span class="tag2 tgo ${c}">${t}</span>`;
const em2=(ic,t,d,b='')=>`<div class="empty2"><span class="chip">${icon(ic,18)}</span><b>${t}</b>${d}${b?`<div style="margin-top:14px">${b}</div>`:''}</div>`;
const L2=(key,def,rows)=>{LISTS[key]={...def,rows:()=>[]}};
const P2=(key,t,html,rest={})=>{PAGES[key]={t,html,...rest}};
const rt=(sec,map)=>{ROUTES2[sec]=Object.assign(ROUTES2[sec]||{},map)};
const crumbs=(...p)=>p.map(x=>Array.isArray(x)?`<span class="crumb" ${x[1]?`data-crumb="${x[1]}"`:''}>${x[0]}</span>`:`<span>${x}</span>`).join(' <span class="mut">‹</span> ');
const HR=['الموارد البشرية','employees'],MF=['التصنيع','item-costs'],PJ=['المشاريع','projects'],AS=['الأصول','assets'],CR=['إدارة العملاء','crm-dashboard'],MD=['بيانات رئيسية','job-titles'];
const CONF=(s,to)=>['الإعدادات والبيانات الأساسية',to];
const badge='<span class="unsaved" hidden>تغييرات غير محفوظة</span>';
const dt=(v='')=>input('اختر تاريخ...',v,'type="date"');
const sel=(ph='اختر...',o=[])=>select2(o,ph);
const frm=(title,cards,o={})=>`<div data-form>${formHead(title,(o.pre||'')+(o.badge===false?'':badge)+btn(o.save||'حفظ','save','p','data-act="save"'+(o.dis?' disabled':'')),o.sub||'')}${o.note?`<div class="note" style="margin-bottom:14px">${o.note}</div>`:''}${o.mid||''}${cards.map(([t,n,fs,x])=>`<div class="card sec" style="margin-bottom:14px">${t?`<div class="top"><h4>${t}</h4>${x||''}</div>`:''}<div class="cols" style="--n:${n}">${fs.map(([l,c,r])=>field(l,c,r)).join('')}</div></div>`).join('')}</div>`;
const hub=(title,sub,cards)=>`<div class="ptitle" style="margin-bottom:2px"><div><h2>${title}</h2><small>${sub}</small></div></div><div class="hub">${cards.map(([i,t,d])=>``).join('')}</div>`;
const cfgHub=(ic,kick,title,sections)=>`<div class="card sec phead"><div class="ptitle"><span class="chip violet">${icon(ic)}</span><div><small class="kick">${kick}</small><h2>${title}</h2><small>إدارة إعدادات الوحدة وبياناتها الأساسية من مكان واحد.</small></div></div><div class="sbox" style="margin:0;max-width:240px">${icon('search')}<input id="cfgq" placeholder="البحث في الإعدادات والبيانات الأساسية..." aria-label="بحث"></div></div>${sections.map(([h,cs])=>`<h3>${h} <span class="count">${cs.length}</span></h3><div class="cards3">${cs.map(mcard).join('')}</div>`).join('')}`;
const _open=openRoute;
openRoute=function(r,t){
_open(r,t);
const d=LISTS[r]||PAGES[r];
if(d&&d.crumb)document.querySelector('header h1').innerHTML=d.crumb;
if(d&&d.after)d.after();
};
ACT.refresh=()=>{try{openRoute(ROUTE)}catch(e){try{window.__swallow&&window.__swallow('L2220',e)}catch(_){}}};
const emps0=[];
L2('employees',{t:'الموظفون',nocount:1,add:'موظف جديد',addTo:'employee-new',pills:['نشط','منتهي الخدمة'],pillCol:3,crumb:crumbs(HR,'الموظفون'),
stats:[['users','violet','لم يُسجَّل','إجمالي الموظفين'],['user-check','green','لم يُسجَّل','نشط'],['ban','orange','لم يُسجَّل','منتهي الخدمة']],
cols:[['الاسم',170],['القسم',130],['التسمية',130],['الحالة',100],['تاريخ الالتحاق',130]]},
[]);
L2('salary-slips',{t:'كشوف الرواتب',nocount:1,add:'كشف رواتب جديد',tail:[['صرف الرواتب','banknote','g']],pills:['مسودة','معتمد','ملغي'],pillCol:5,crumb:crumbs(HR,'كشوف الرواتب'),
cols:[['المعرف',150],['التاريخ',120],['الشركة',130],['دورة صرف الرواتب',160],['تاريخ البداية',120],['تاريخ النهاية',120]],
emptyHTML:()=>em2('dollar-sign','لا توجد قيود رواتب بعد','عالج كشوف الرواتب.')},[]);
P2('emp-requests','طلبات الموظفين',()=>hub('طلبات الموظفين','مراجعة طلبات الإجازات والمصروفات والسلف والمزايا.',[
['calendar-days','طلبات الإجازة','تقديم طلبات الإجازة واعتمادها ومتابعتها.'],
['calendar','طلبات الحضور','مراجعة تسجيل الحضور والانصراف أو العمل خارج المكتب.'],
['credit-card','مطالبات المصاريف','تقديم مصروفات الموظفين واعتمادها ومتابعتها.'],
['wallet','سلف الموظفين','إدارة سلف الموظفين.'],
['gift','المزايا','مراجعة طلبات مزايا الموظفين.'],
['timer','العمل الإضافي','سجل ساعات العمل الإضافي للموظفين وراجعها وأرسلها إلى مسير الرواتب.']]),{crumb:crumbs(HR,'طلبات الموظفين')});
P2('leave-hub','الإجازات والحضور',()=>hub('الإجازات والحضور','إدارة الحضور والمناوبات وطلبات الإجازة والأرصدة.',[
['calendar','الحضور','تسجيل ومراجعة حضور الموظفين اليومي.'],
['calendar-clock','تقويم الحضور والانصراف','تقويم شهري بأوقات الحضور والانصراف والتعديل اليدوي ومواقع تسجيل الحضور.'],
['calendar-days','طلبات الإجازة','تقديم طلبات الإجازة واعتمادها ومتابعتها.'],
['clock','تعيينات المناوبات','تعيين ورديات وجداول عمل الموظفين.'],
['timer','العمل الإضافي','سجل ساعات العمل الإضافي للموظفين وراجعها وأرسلها إلى مسير الرواتب.'],
['calendar-days','تخصيصات الإجازات','تخصيص استحقاقات الإجازات للموظفين.'],
['chart-column','سجل الحضور الشهري','مراجعة ملخص الحضور الشهري.'],
['calendar-days','رصيد إجازات الموظفين','مراجعة أرصدة الإجازات والاستخدام.']]),{crumb:crumbs(HR,'الإجازات والحضور')});
const jobs=[];
const depts=[];
L2('departments',{t:'الأقسام',add:'قسم جديد',crumb:crumbs(MD,'الأقسام'),
cols:[['المعرف',190],['الاسم',150],['الشركة',120],['مجموعة',90],['القسم الرئيسي',150]]},
depts.map(([a,b])=>[a,b,__CO(),'<span style="color:var(--mut)">○</span>','جميع الأقسام']));
Object.assign(LISTS['job-titles'],{crumb:crumbs(MD,'المسميات الوظيفية'),add:'مسمى وظيفي جديد'});
L2('employee-grades',{t:'درجات الموظفين',add:'درجة موظف جديدة',addTo:'grade-new',tail:[['تحديث','refresh-cw','g','data-act="refresh"']],count:0,crumb:crumbs(HR,['الإعدادات والبيانات الأساسية','hr-config'],'درجات الموظفين'),
cols:[['المعرف',150],['درجة موظف',160],['هيكل الراتب الافتراضي',190],['الراتب الأساسي الافتراضي',190]]},[]);
P2('grade-new','درجة موظف جديدة',()=>frm('درجة موظف جديدة',[['',3,[['كود الدرجة',input('','','dir="ltr"'),1],['اسم الدرجة',input('','','data-gname'),1],['هيكل الراتب الافتراضي',sel('اختر...',['هيكل الرواتب الشهري القياسي'])],['الراتب الأساسي الافتراضي',`<div style="position:relative"><input class="ctl" inputmode="decimal" style="text-align:right;padding-inline-start:44px" value="0"><span style="position:absolute;left:11px;top:9px;color:var(--mut);direction:ltr">EGP</span></div>`]]]]),
{up:'employee-grades',crumb:crumbs(HR,['الإعدادات والبيانات الأساسية','hr-config'],['درجات الموظفين','employee-grades'],'درجة موظف جديدة')});
P2('hr-config','الإعدادات والبيانات الأساسية',()=>cfgHub('user-cog','الموارد البشرية','إعدادات الموارد البشرية',[['البيانات الأساسية',[['award','درجات الموظفين','عرض وإدارة درجات الموظفين.','employee-grades']]]]),{crumb:crumbs(HR,'الإعدادات والبيانات الأساسية')});
ICONS.award='<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>';
P2('employee-new','موظف جديد',()=>frm('موظف جديد',[
['المعلومات الأساسية',3,[['الاسم الأول',input(),1],['اسم العائلة',input()],['الجنس',sel('اختر...',['ذكر','أنثى']),1],['تاريخ الميلاد',dt(),1]]],
['تفاصيل التوظيف',3,[['القسم','<div data-dept>'+sel('اختر...',[...depts.map(d=>d[1]),'جميع الأقسام'])+'</div>'],['التسمية','<div data-title>'+sel('اختر...',jobs.map(j=>j[1])).replace('<select','<select disabled')+'</div>'],['الفرع',sel('اختر...',[])],['تاريخ الالتحاق',dt(),1],['نوع التوظيف',sel('اختر...',['دوام كامل','دوام جزئي','عقد']),1],['تاريخ نهاية العقد',dt()]]]]),
{up:'employees',crumb:crumbs(HR,['الموظفون','employees'],'موظف')});
const noteMf='حدد تكلفة تصنيع الصنف في شاشة واحدة: المواد والأجور والمصاريف الأخرى، وخطط قائمة مواد الصنف للتقييم والتسعير.';
L2('item-costs',{t:'تكلفة الصنف',count:0,add:'تكلفة صنف جديد',addTo:'item-cost',date:1,note:noteMf,crumb:crumbs(MF,'تكلفة الصنف'),
cols:[['الصنف',150],['اسم الصنف',170],['كمية التشغيلة',120],['إجمالي التشغيلة',130],['عملة التكلفة',110],['تاريخ التعديل',130]]},[]);
Object.assign(PAGES['item-cost'],{up:'item-costs',crumb:crumbs(MF,['تكلفة الصنف','item-costs'],'تكلفة صنف جديد')});
L2('bom',{t:'قائمة المواد',nocount:1,add:'قائمة مواد جديدة',date:1,pills:['نشط','غير نشط'],pillCol:3,crumb:crumbs(MF,'قائمة المواد'),
stats:[['layers','violet','لم يُسجَّل','قائمة المواد'],['file-text','orange','لم يُسجَّل','مسودة'],['circle-check','green','لم يُسجَّل','معتمد']],
cols:[['المعرف',150],['الصنف',170],['الكمية',100],['نشط',90],['الافتراضي',100],['الحالة',100]],
emptyHTML:()=>em2('layers','لا توجد قوائم مواد بعد','أنشئ قوائم مواد لمنتجاتك.')},[]);
L2('work-orders',{t:'أوامر التشغيل',nocount:1,add:'أمر تشغيل جديد',date:1,pills:['مسودة','لم يبدأ','قيد المعالجة','مكتمل'],pillCol:4,crumb:crumbs(MF,'أوامر التشغيل'),
stats:[['users','violet','لم يُسجَّل','إجمالي أوامر التشغيل'],['file-text','','لم يُسجَّل','مسودة'],['circle-alert','red','لم يُسجَّل','لم يبدأ'],['clock','orange','لم يُسجَّل','قيد المعالجة'],['circle-check','green','لم يُسجَّل','مكتمل']],
cols:[['المعرف',150],['الصنف',150],['قائمة المواد',150],['الكمية',100],['الحالة',110],['التاريخ المخطط',130]],
emptyHTML:()=>em2('factory','لا توجد أوامر عمل بعد','خطط وتتبع أوامر العمل التصنيعية.')},[]);
L2('job-cards',{t:'بطاقات العمل',nocount:1,date:1,pills:['مفتوح','قيد التنفيذ','مكتمل','ملغي'],pillCol:5,crumb:crumbs(MF,'بطاقات العمل'),
stats:[['wrench','violet','لم يُسجَّل','بطاقات العمل'],['clock','orange','لم يُسجَّل','مفتوح'],['circle-alert','orange','لم يُسجَّل','قيد التنفيذ'],['circle-check','green','لم يُسجَّل','مكتمل']],
cols:[['المعرف',150],['أمر التشغيل',150],['العملية',140],['الكمية',100],['الكمية المنجزة',120],['الحالة',100]],
emptyHTML:()=>em2('wrench','لا توجد بطاقات عمل بعد','تتبع بطاقات العمل لعمليات التصنيع الفردية.')},[]);
const ITEMS=[];
const CATS=['جميع المجموعات','أصول ثابتة','أغذية ومشروبات','تجميعات فرعية','تغليف','خدمات','قطع غيار','مستهلكات','منتجات','منتجات رقمية','مواد خام'];
let PICK=null;
const pickBox=()=>PICK?`<span>${PICK[1]}</span><button class="b sq g" style="height:22px;width:22px" data-act="clearItem" aria-label="مسح">${icon('x',11)}</button>`:`<span>ابحث عن صنف...</span>${icon('chevron-down',13)}`;
P2('start-production','بدء التشغيل',()=>{PICK=null;return `<div data-form>${formHead('بدء التشغيل','','ثلاث خطوات من الصنف إلى أمر تشغيل قيد التنفيذ')}
<div class="stepper cards" style="margin-bottom:0;max-width:430px;align-self:center;width:100%;border:0">${['الصنف والكمية','التكلفة والمراحل','تأكيد'].map((x,i)=>`<span class="${i?'':'on'}" style="border-radius:20px;padding:6px 12px"><i>${i+1}</i>${x}</span>`).join('')}</div><div class="card sec"><div class="cols" style="--n:2">${field('الصنف المنتج',`<div class="ctl pickbtn" id="pickbtn" data-act="pickItem" tabindex="0" role="button">${pickBox()}</div>`,1)}${field('الكمية المطلوب إنتاجها',input('','0','inputmode="decimal"'),1)}${field('أمر البيع (اختياري)',sel('اختر...'))}${field('مستودع الإنتاج التام',sel('اختر...',['المخزن الرئيسي','مخزن الإنتاج التام']),1)}${field('مستودع المواد الخام (المصدر)',sel('اختر...',['المخزن الرئيسي','مخزن المواد الخام']),1)}</div><div id="nocost" class="warn" style="margin-top:14px" hidden>لا توجد تكلفة محفوظة لهذا الصنف. عرّف تكلفة الصنف أولاً.</div></div><div><button class="b p" disabled style="opacity:.55">متابعة</button></div></div>`},{sec:'التصنيع',crumb:crumbs(MF,['بدء التشغيل','start-production'],'تشغيل إنتاج جديد')});
ACT.pickItem=()=>{
modal('تحديد الصنف',`<div class="pk"><div><div class="sbox" style="max-width:none;margin:0 0 12px">${icon('search',14)}<input id="pkq" placeholder="ابحث برمز الصنف، الاسم، الوصف، أو الباركود..." aria-label="بحث"></div><div class="grid3" id="pkg"></div><div class="foot2"><span class="acts">${btn('السابق','chevron-right','','disabled')}<span>الصفحة <b>1 من 1</b></span>${btn('التالي','chevron-left','','disabled')}</span><span id="pkc"></span></div></div><div class="cats"><small>مجموعات الأصناف</small>${CATS.map((c,i)=>`<button class="${i?'':'on'}" data-cat>${icon('folder',13)}${c}</button>`).join('')}</div></div>`);
const o=$('.over');o.querySelector('.modal').classList.add('xl');o.querySelector('header h4').insertAdjacentHTML('afterbegin',icon('package',15)+' ');
const draw=()=>{const q=$('#pkq').value.trim(),r=ITEMS.filter(x=>!q||x[0].includes(q)||x[1].includes(q));
$('#pkg').innerHTML=r.map(x=>`<div class="it ${PICK&&PICK[0]===x[0]?'on':''}"><div class="im">${icon('image',20)}</div><div class="tx"><code>${window.__esc(x[0])}</code><b>${window.__esc(x[1])}</b><div class="pr"><span>${egp(x[2]).replace(' ج.م',' ج.م.')}</span>${x[3]?`<span class="st">● ${x[3]}</span>`:''}</div></div><button class="b ${PICK&&PICK[0]===x[0]?'p':''}" data-pk="${window.__esc(x[0])}">اختر...</button></div>`).join('');
$('#pkc').textContent=`عرض ${r.length?`1–${r.length}`:0} من أصل ${r.length} أصناف`};
draw();
o.addEventListener('input',e=>{if(e.target.id==='pkq')draw()});
o.addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(b){PICK=ITEMS.find(x=>x[0]===b.dataset.pk);o.remove();if(window.__pickDone&&window.__pickDone(PICK))return;$('#pickbtn').innerHTML=pickBox();$('#pickbtn').classList.add('has');($('#nocost')||{}).hidden=false}
const c=e.target.closest('[data-cat]');if(c){$$('[data-cat]').forEach(x=>x.classList.toggle('on',x===c))}});
};
ACT.clearItem=()=>{PICK=null;$('#pickbtn').innerHTML=pickBox();$('#pickbtn').classList.remove('has');($('#nocost')||{}).hidden=true};
document.addEventListener('click',e=>{if(e.target.closest('[data-act="clearItem"]')){e.stopPropagation();ACT.clearItem()}},true);
P2('workshop','منصة ورشة العمل',()=>`<div class="phead"><div class="ptitle"><span class="chip violet" style="width:34px;height:34px">${icon('monitor',16)}</span><div><h2 style="font-size:17px">منصة ورشة العمل</h2><small>امسح الباركود الخاص ببطاقة العمل لتبدأ.</small></div></div>${btn('مسح','scan-line','','data-act="na" style="border-color:#b6d3fb;color:var(--pri)"')}</div><div class="card sec" style="display:flex;gap:10px"><input class="ctl" style="flex:1" placeholder="أدخل رقم بطاقة العمل" id="wsq"><button class="b p" id="wsgo" disabled style="opacity:.55">تحميل</button></div>`,{crumb:crumbs(MF,'منصة ورشة العمل'),
after:()=>{$('#wsq').addEventListener('input',e=>{const g=$('#wsgo');g.disabled=!e.target.value.trim();g.style.opacity=g.disabled?.55:1})}});
const SET=[['معلومات الشركة','building'],['قوالب الضرائب','receipt'],['إعدادات الفاتورة','file-text'],['إعدادات حسابات الشركة','landmark'],['المستخدمون','users']];
const noteBox=(t,d)=>`<div class="note" style="margin-bottom:14px;background:#e6f0ff;border:1px solid #c9defb;display:flex;gap:10px;align-items:flex-start"><span style="color:var(--pri)">${icon('help-circle',15)}</span><div><b style="color:var(--pri)">${t}</b><br><span style="color:var(--pri);font-size:10px">${d}</span></div></div>`;
const SETBODY={
'معلومات الشركة':()=>noteBox('معلومات الشركة','حدد بيانات الشركة القانونية والسنة المالية والحساب الافتراضي والحسابات المستخدمة في المعاملات والتقارير.')+`<div class="card sec"><h3 style="font-size:16px" id="coHeadName"></h3><small class="mut" id="coHeadSub"></small><div style="margin-top:18px"><b style="font-size:11px">${icon('image',12)} شعار الشركة</b><div style="margin-top:10px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div id="coLogoPrev" style="width:104px;height:104px;border:1px dashed var(--line);border-radius:12px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff"><span class="mut" style="font-size:11px">مفيش لوجو</span></div><div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="b g" data-act="cologo-pick">${icon('upload',13)} اختر صورة</button><button class="b g d" data-act="cologo-rm">شيل اللوجو</button></div><small class="mut">أى صورة (PNG أو JPG أو WEBP أو SVG). بتتصغّر تلقائيًا لـWebP بين ٣٠ و٦٠ كيلوبايت. تظهر فى الهيدر والقايمة الجانبية والطباعة.</small><small class="mut" id="coLogoState">لم يُسجَّل</small></div></div><input type="file" id="coLogoFile" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden></div><div style="margin-top:18px;border-top:1px solid var(--line);padding-top:14px"><b style="font-size:11px">${icon('shield-check',12)} ختم الشركة</b></div></div>`,
'قوالب الضرائب':()=>noteBox('قوالب الضرائب','راجع وأنشئ قوالب ضرائب جاهزة لإعادة الاستخدام في المبيعات والمشتريات والأصناف.')+`<div></div><div id="taxList"></div>`,
'المستخدمون':()=>noteBox('المستخدمون','أدر مستخدمي المنشأة وصلاحياتهم. فالأدوار تحدد السجلات والإجراءات المتاحة لكل مستخدم.')+`<div class="acts" style="margin-bottom:12px;justify-content:space-between"><select class="ctl" style="width:170px"><option>كل الأدوار</option></select></div><div class="tw"><table style="min-width:620px"><thead><tr><th>الاسم</th><th>البريد الإلكتروني</th><th>النوع</th><th>الدور</th><th>الشركات</th><th>الحالة</th></tr></thead><tbody></tbody></table></div>`,
'التصنيع':()=>noteBox('التصنيع','اضبط طريقة إدارة عمليات الإنتاج والتصنيع متعدد المراحل.')+`<div class="card sec"><h4 style="border:0">إعدادات التصنيع</h4><div class="kv" style="border-top:1px solid var(--line);padding-top:12px"><span>تفعيل التصنيع متعدد المراحل</span>${sw('',0)}</div><div style="margin-top:14px">${btn('حفظ','save','p','data-act="save"')}</div></div>`
};
const setPage=(a)=>`<div class="ptitle"><div><h2 style="font-size:20px">الإعدادات</h2><small>استخدم هذه الإعدادات لتحديد افتراضيات الشركة والتحكم في سلوك المبيعات والمخزون والمشتريات والموافقات والصلاحيات والأتمتة.</small></div></div><div class="set" style="margin-top:6px"><nav class="card setnav"><div class="sbox" style="margin:0 0 8px;max-width:none">${icon('search',14)}<input placeholder="البحث في الإعدادات..." aria-label="بحث في الإعدادات"></div><div class="setgrp">عام</div>${SET.map(([x,i])=>`<button data-set="${x}" class="${x===a?'on':''}" style="display:flex;align-items:center;gap:9px">${icon(i,13)}${x}</button>`).join('')}<div class="setgrp">إعدادات الموديولات</div>${[['المبيعات','configuration','briefcase'],['المشتريات','buy-config','shopping-bag'],['المخزون','inv-config','boxes'],['الموارد البشرية','hr-config','users'],['التصنيع','mfg-config','factory'],['الأسطول','fleet-config','truck'],['الحسابات','acc-settings','file-text'],['المالية','fin-settings','landmark']].map(([x,r,i])=>`<button data-mod="${r}" style="display:flex;align-items:center;gap:9px">${icon(i,13)}${x}<span class="mut" style="margin-inline-start:auto;font-size:10px">${icon('chevron-left',11)}</span></button>`).join('')}</nav><div class="setbody" id="setbody">${(SETBODY[a]||(()=>''))()}</div></div>`;
P2('settings-mfg','الإعدادات',()=>setPage('معلومات الشركة'),{crumb:crumbs(['الإعدادات'])});
P2('mfg-config','الإعدادات والبيانات الأساسية',()=>cfgHub('factory','التصنيع','إعدادات التصنيع',[['إعدادات الوحدة',[['settings','إعدادات التصنيع','تهيئة إعدادات التصنيع لهذه الوحدة.','settings-mfg','إعداد']]]]),{crumb:crumbs(MF,'الإعدادات والبيانات الأساسية')});

/* v1489: صفحتا فهرس — cfgHub (نفس مكوّن الإعدادات الموجود)، وكل لينك مسار مسجّل. */
P2('master-data','البيانات الرئيسية',()=>{var h=cfgHub('database','بيانات رئيسية','البيانات الرئيسية',[['البيانات الأساسية',[['settings','الفروع','فتح الشاشة.','branches'],['settings','الدول والمدن','فتح الشاشة.','countries'],['settings','المسميات الوظيفية','فتح الشاشة.','job-titles'],['settings','الأقسام','فتح الشاشة.','departments'],['settings','مجموعات العملاء','فتح الشاشة.','customer-groups'],['settings','قنوات البيع','فتح الشاشة.','sales-channels'],['settings','المناطق','فتح الشاشة.','territories'],['settings','طرق الدفع','فتح الشاشة.','payment-method'],['settings','شروط الدفع','فتح الشاشة.','payment-term-rules'],['settings','تصنيفات الأصول','فتح الشاشة.','asset-cats'],['settings','الضرائب','فتح الشاشة.','tax-new']]]]);try{console.log('[v1489] hub-render',JSON.stringify({key:'master-data',links:11}))}catch(_){}return h},{sec:'بيانات رئيسية'});
P2('advanced-settings','الإعدادات المتقدمة',()=>{var h=cfgHub('settings','إعدادات','الإعدادات المتقدمة',[['إعدادات النظام',[['settings','إعدادات النظام','فتح الشاشة.','configuration'],['settings','ضبط المصنع','فتح الشاشة.','company-reset'],['settings','النسخ الاحتياطي','فتح الشاشة.','backup-settings'],['settings','الإعدادات السرية','فتح الشاشة.','secret-settings'],['settings','إعدادات الذكاء الاصطناعي','فتح الشاشة.','ai-settings'],['settings','أسعار الصرف','فتح الشاشة.','fx-settings'],['settings','تصميم المستندات','فتح الشاشة.','doc-design'],['settings','سلامة البيانات','فتح الشاشة.','data-integrity'],['settings','بيانات الشركة','فتح الشاشة.','settings-company'],['settings','إعدادات التصنيع','فتح الشاشة.','settings-mfg'],['settings','معالج الإعداد','فتح الشاشة.','setup-wizard']]]]);try{console.log('[v1489] hub-render',JSON.stringify({key:'advanced-settings',links:11}))}catch(_){}return h},{sec:'الإعدادات المتقدمة'});
P2('settings-company','الإعدادات',()=>setPage('معلومات الشركة'),{crumb:crumbs('الإعدادات')});
document.getElementById('screen').addEventListener('click',e=>{const mm=e.target.closest('[data-mod]');if(mm&&mm.closest('#screen')){e.preventDefault();try{openRoute(mm.getAttribute('data-mod'))}catch(_){ } return;}
const b=e.target.closest('[data-set]');if(!b||!b.closest('#screen'))return;
const n=b.dataset.set;if(!SETBODY[n]){const T={'المبيعات':'configuration','المشتريات':'buy-config','المخزون':'inv-config','الأسطول':'fleet-config','إعدادات الحسابات':'acc-settings','إعدادات حسابات الشركة':'fin-settings','إعدادات الفاتورة':'doc-design'};const t=T[n];if(t&&typeof openRoute==='function'){setTimeout(function(){openRoute(t)},0);return}return toast(NOT_SEEN)}
$$('[data-set]').forEach(x=>x.classList.toggle('on',x===b));$('#setbody').innerHTML=SETBODY[n]()});
rt('التصنيع',{'تكلفة الصنف':'item-costs','بدء التشغيل':'wo-new','أوامر التشغيل':'work-orders','منصة ورشة العمل':'workshop','قائمة المواد':'bom','بطاقات العمل':'job-cards','إعدادات التصنيع':'mfg-config'});
rt('الموارد البشرية',{'الموظفون':'employees','الإجازات والحضور':'leave-hub','مسيرات الرواتب':'salary-slips','طلبات الموظفين':'emp-requests','إعدادات الموارد البشرية':'hr-config'});
rt('بيانات رئيسية',{'الأقسام':'departments','المسميات الوظيفية':'job-titles'});
CFG2['الموارد البشرية']='employees';CFG2['التصنيع']='item-costs';CFG2['بيانات رئيسية']='job-titles';
document.addEventListener('change',e=>{const d=e.target.closest('[data-dept]');if(d){const t=document.querySelector('[data-title] select');if(t)t.disabled=!e.target.value}});
window.__b2={AD,tgo,em2,L2,P2,rt,crumbs,HR,MF,PJ,AS,CR,MD,frm,hub,cfgHub,dt,sel,badge,noteBox,setPage,SETBODY,SET,depts,jobs};
})();

;

(()=>{
const {AD,tgo,em2,L2,P2,rt,crumbs,HR,MF,PJ,AS,CR,MD,frm,hub,cfgHub,dt,sel,badge,noteBox,setPage}=window.__b2;
const CONFP=['الإعدادات والبيانات الأساسية'];
const prj=[];
L2('projects',{t:'المشاريع',add:'مشروع جديد',addTo:'project-new',date:1,pills:['قيد التنفيذ','مخطط','معلق','منتهي'],pillCol:2,open:'project-detail',crumb:crumbs(PJ,'المشاريع'),
stats:[['users','violet','لم يُسجَّل','إجمالي المشاريع'],['clock','orange','لم يُسجَّل','مفتوح'],['circle-check','green','لم يُسجَّل','مكتمل'],['ban','','لم يُسجَّل','ملغي']],
cols:[['المعرف',130],['الاسم',230],['الحالة',100],['تاريخ البداية',130],['تاريخ النهاية',130],['التقدم',90]]},
prj.map(([a,b,c,d])=>[a,b,tgo('مفتوح','blue'),AD(c),AD(d),'0%']));
const stp=['تعريف المشروع','تحديد مواعيد التسليم','اختيار الفريق','الحفظ وتخطيط المهام'];
const stepper=n=>`<div class="stepper cards" id="pstep">${stp.map((x,i)=>`<span class="${i<n?'done':i==n?'on':''}"><i>${i<n?'✓':i+1}</i>${x}</span>`).join('')}</div>`;
const prjFields=(v={})=>[['',4,[
/* v1462: كود المشروع بقى حقل فى الفورم نفسه — كان بيتحقن بعد الرسم بـboxOf (مطابقة label حرفية)
   فكان بيختفى مع أول إعادة رسم، وsaveProject كان بيرفض «كود المشروع مطلوب» ومفيش خانة أصلاً. */
['كود المشروع',input('PRJ-001',v.code||'','id="prjCode" dir="ltr"'),1],['اسم المشروع',input('اسم المشروع',v.n||'','data-pname'),1],['الحالة',sel('اختر...',['*مفتوح','مكتمل','ملغي'])],['شركة',sel('اختر...',['*'+__CO()])],['نوع المشروع',sel('اختر...',['أخرى','خارجي','داخلي'])],['المشروع الرئيسي',sel('اختر...')],['الأولوية',sel('اختر...',['منخفضة','*متوسطة','عالية'])],['العميل',sel('اختر...')],['تاريخ البداية',dt(v.s||'')],['تاريخ النهاية',dt(v.e||'')],['قالب المشروع',sel('اختر...')]]]];
P2('project-new','مشروع جديد',()=>frm('مشروع جديد',prjFields(),{badge:false,note:'حدّد العميل والمواعيد وهدف التسليم. نظّم المراحل بمهام مجمّعة ثم أضف أعمالاً قابلة للإسناد. يناسب المشاريع الخدمية والإنشائية والداخلية.',mid:stepper(0)}),{up:'projects',crumb:crumbs(PJ,['المشاريع','projects'],'مشروع'),
after:()=>{$('[data-pname]').addEventListener('input',e=>{$('#pstep').outerHTML=stepper(e.target.value.trim()?1:0)})}});
const kpi=(ic,c,v,l)=>`<div class="card stat"><span class="chip ${c}">${icon(ic,13)}</span><b>${v}</b><span class="l">${l}</span></div>`;
P2('project-detail','مشروع',()=>`<div data-form>${formHead(((window.__prj&&window.__prj.name)||'لم يُسجَّل')+(window.__prj&&window.__prj.status?' '+tgo(window.__prj.status,'blue'):''),btn('طباعة ملخص المشروع','file-text','','data-act="export"')+btn('تحديث','refresh-cw','','data-act="refresh"')+btn('حفظ','save','p','data-act="save"'))}
<div class="stats" style="padding:0;margin-bottom:14px">${kpi('shopping-cart','violet','لم يُسجَّل','أوامر البيع')}${kpi('file-text','green','لم يُسجَّل','إجمالي الفواتير')}${kpi('box','orange','لم يُسجَّل','المشتريات')}${kpi('clock','violet','لم يُسجَّل','سجلات الوقت (0 ساعات)')}</div><div class="card sec"><div class="top"><h4>المعلومات الأساسية</h4></div><div class="cols" style="--n:4">${prjFields({n:(window.__prj&&window.__prj.name)||'',s:(window.__prj&&window.__prj.startDate)||'',e:(window.__prj&&window.__prj.endDate)||''})[0][2].map(([l,c,r])=>field(l,c,r)).join('')}</div></div></div>`,
{up:'projects',crumb:crumbs(['لم يُسجَّل'],PJ,'لم يُسجَّل')});
P2('task-new','مهمة جديدة',()=>frm('مهمة جديدة',[
['نقطة التسليم',1,[['',sel('اختر...',['*تنفيذ'])]]],
['المعلومات الأساسية',3,[['الموضوع',input('','','data-tsub'),1],['المشروع',sel('اختر...',prj.map(p=>p[1]+'، '+p[0])),1],['نوع المهمة',sel('اختر...',['محطة رئيسية','مهمة مجمعة (مرحلة أو حزمة عمل)','مهمة قالب'])],['الحالة',sel('اختر...',['*مفتوح'])]],`<div class="pills"><button data-kind>محطة رئيسية</button><button data-kind>مهمة مجمعة (مرحلة أو حزمة عمل)</button><button data-kind>مهمة قالب</button></div>`]],
{badge:true,note:'المهام المجمّعة للمراحل، والفرعية للأعمال المنظمة. حدد المواعيد والمتطلبات ثم أخطط وأسند المسؤوليات. المحطات تحدد نقاط التسليم.'}),{up:'projects',crumb:crumbs(PJ,'المهام','مهمة جديدة')});
L2('timesheets',{t:'سجلات الوقت',count:0,add:'سجل وقت جديد',addTo:'timelog-new',date:1,pills:['مسودة','معتمد','ملغي'],pillCol:4,crumb:crumbs(PJ,'سجلات الوقت'),
stats:[['users','violet','لم يُسجَّل','إجمالي سجلات الوقت'],['file-text','','لم يُسجَّل','مسودة'],['circle-check','green','لم يُسجَّل','معتمد']],
cols:[['المعرف',140],['الاسم',160],['إجمالي الساعات',120],['الساعات القابلة للفوترة',160],['الحالة',100]],
emptyHTML:()=>em2('timer','لا توجد جداول زمنية بعد','سجل الوقت المستغرق في المهام والمشاريع.')},[]);
P2('timelog-new','سجل وقت جديد',()=>frm('سجل وقت جديد',[
['المعلومات الأساسية',2,[['الموظف',sel('اختر...',[]),1],['شركة',sel('اختر...',['*'+__CO()]),1]]],
['سجلات الوقت',3,[['نوع النشاط',sel('اختر...',['تركيب','تنفيذ','فحص'])],['نوع النشاط (لو مش في القايمة)',input('اكتب نوع النشاط')],['من وقت',input('','','type="time"')],['إلى وقت',input('','','type="time"')],['تاريخ الحضور',input('','','type="date"'),1],['الحالة',sel('اختر...',['*حضور','غياب','إجازة']),1]],+'']],
{note:'سجل العمل الفعلي على المشروع ومهمة تنفيذ بصنف مستقل لكل مشروع ومهمة وناشط. الوقت القابل للفوترة مؤهل لفاتورة العميل، حفظته ولا اعتماده لا ينتج فاتورة.'}),{up:'timesheets',crumb:crumbs(PJ,['سجلات الوقت','timesheets'],'سجل وقت جديد')});
L2('budgets',{t:'الميزانيات',count:0,add:'إنشاء ميزانية',addTo:'budget-new',date:1,crumb:crumbs(PJ,'الميزانيات'),
stats:[['users','violet','لم يُسجَّل','إجمالي الميزانيات'],['file-text','','لم يُسجَّل','مسودة'],['circle-check','green','لم يُسجَّل','معتمد']],
cols:[['المعرف',140],['الميزانية مقابل',140],['المشروع',150],['مركز التكلفة',140],['مبلغ الميزانية',130],['السنة المالية',120]]},[]);
P2('budget-new','إنشاء ميزانية',()=>frm('إنشاء ميزانية',[
['المعلومات الأساسية',3,[['شركة',sel('اختر...',['*'+__CO()]),1],['السنة المالية',sel('اختر...'),1],['الميزانية مقابل',sel('اختر...',['*المشروع','مركز التكلفة']),1],['المشروع',sel('اختر...'),1],['الحساب',sel('اختر الحساب...'),1],['مبلغ الميزانية (EGP)',input('','','inputmode="decimal"'),1]]],
['قواعد ومحددات الميزانية',2,[['الإجراء عند تجاوز الميزانية السنوية',sel('اختر...')],['الإجراء عند تجاوز الميزانية الشهرية',sel('اختر...')]],'<span class="tag2 violet">'+sw2()+'</span>']],
{note:'حدّد الإغلاق والمشروع والحساب والسنة. راجع قواعد التحكم أو المنع ثم اعتمد الميزانية. المسودة لا تفرض شروط الإنفاق. الميزانية خطة بس: مفيش رقابة على الإنفاق ولا حجز ولا قيد — اعتمادها بيسجّل الحالة.'}),{up:'budgets',crumb:crumbs(PJ,['الميزانيات','budgets'],'إنشاء ميزانية')});
function sw2(){return 'تطبيق الرقابة على المصروفات الفعلية'}
P2('prj-settings-form','إعدادات المشاريع',()=>`${formHead('إعدادات المشاريع',btn('حفظ','save','p','data-act="save"'))}
<div class="note">إعدادات عامة لسجلات الوقت وفوترة المشاريع. لا تطبّق التغييرات إلا عند الحفظ.</div><div class="card sec"><h4>التحقق من تداخل الوقت</h4><div class="acts">${['السماح بتداخل وقت محطة العمل','السماح بتداخل وقت المستخدم','السماح بتداخل وقت الموظف'].map(t=>`<label class="sw2 sw"><input type="checkbox">${t}${icon('info',12)}</label>`).join('')}</div></div><div class="card sec"><h4>فاتورة المشاريع</h4><div class="acts"><label class="sw2 sw"><input type="checkbox">جلب سجلات الوقت إلى فواتير المبيعات${icon('info',12)}</label></div></div>`,
{up:'prj-config',crumb:crumbs(['الإعدادات والبيانات الأساسية','prj-config'],'إعدادات المشاريع')});
P2('prj-config','الإعدادات والبيانات الأساسية',()=>cfgHub('folder-kanban','المشاريع','إعدادات المشاريع',[['إعدادات الوحدة',[['settings','إعدادات المشاريع','تهيئة إعدادات المشاريع لهذه الوحدة.','prj-settings','إعداد']],],['البيانات الأساسية',[['tag','أنواع المشاريع','عرض وإدارة أنواع المشاريع.','project-types']]]]),{crumb:crumbs(PJ,'الإعدادات والبيانات الأساسية')});
rt('المشاريع',{'المشاريع':'projects','المهام':'task-new','مراحل المشاريع':'project-milestones','سجلات الوقت':'timesheets','الميزانيات':'budgets','إعدادات المشاريع':'prj-config'});CFG2['المشاريع']='projects';
const AEMP=(ic,t,d,b)=>()=>em2(ic,t,d,b?btn(b,'plus','p','data-act="add"'):'');
L2('assets',{t:'الأصول',nocount:1,add:'أصل جديد',addTo:'asset-new',pills:['مسودة','معتمد','مهلك جزئياً','مهلك كلياً','مباع','خردة'],pillCol:4,crumb:crumbs(AS,'الأصول'),
cols:[['المعرف',130],['اسم الأصل',170],['رمز الصنف',130],['الموقع',130],['الحالة',100],['مبلغ الشراء الإجمالي',160]],emptyHTML:AEMP('monitor','لا توجد أصول بعد','تتبع الأصول الثابتة لشركتك.')},[]);
Object.assign(PAGES['asset-new'],{up:'assets',crumb:crumbs(AS,['الأصول','assets'],'أصل')});
L2('asset-moves',{t:'حركة الأصول',nocount:1,add:'حركة أصل جديدة',pills:['مسودة','معتمد'],pillCol:3,crumb:crumbs(AS,'حركة الأصول'),cols:[['المعرف',140],['الغرض',140],['التاريخ',120],['الحالة',100]],emptyHTML:AEMP('arrow-left-right','لا توجد حركات أصول بعد','سجل نقل الأصول بين المواقع.')},[]);
L2('asset-cap',{t:'رسملة الأصول',nocount:1,add:'رسملة أصل جديدة',pills:['مسودة','معتمد','ملغي'],pillCol:4,crumb:crumbs(AS,'رسملة الأصول'),cols:[['المعرف',140],['طريقة الرسملة',150],['نوع الحركة',130],['التاريخ',120],['الحالة',100]],emptyHTML:AEMP('layers','لا توجد سجلات رسملة بعد','حوّل أصناف المخزون أو المصاريف إلى أصول ثابتة.','إضافة رسملة')},[]);
L2('asset-repairs',{t:'إصلاحات الأصول',nocount:1,add:'إصلاح أصل جديد',pills:['قيد الانتظار','مكتمل','ملغي'],pillCol:2,crumb:crumbs(AS,'إصلاحات الأصول'),cols:[['المعرف',140],['الأصل',150],['الحالة',100],['تاريخ العطل',120],['تكلفة الإصلاح الإجمالية',170]],emptyHTML:AEMP('wrench','لا توجد إصلاحات أصول بعد','تتبع وإدارة أعمال إصلاح الأصول الثابتة.','إضافة إصلاح أصل')},[]);
L2('asset-maint',{t:'صيانة الأصول',nocount:1,add:'صيانة أصل جديد',crumb:crumbs(AS,'صيانة الأصول'),cols:[['المعرف',140],['الأصل',150],['مدير الصيانة',150],['فريق الصيانة',150]],emptyHTML:AEMP('wrench','لا توجد سجلات صيانة بعد','جدولة وتتبع الصيانة الوقائية لأصولك.','إضافة صيانة أصل')},[]);
L2('asset-cats',{t:'فئات الأصول',nocount:1,add:'فئة أصل جديدة',crumb:crumbs(AS,CONFP.concat('assets-config'),'فئات الأصول'),cols:[['المعرف',140],['فئة الأصل',150],['طريقة الإهلاك',150],['إجمالي الإهلاكات',150]],emptyHTML:AEMP('network','لا توجد فئات أصول بعد','أنشئ فئات لتصنيف وإدارة أصولك.','إضافة فئة أصل')},[]);
L2('asset-locs',{t:'المواقع',nocount:1,add:'موقع جديد',crumb:crumbs(AS,CONFP.concat('assets-config'),'المواقع'),cols:[['المعرف',150],['الاسم',150],['مجموعة',90],['الموقع الأصلي',130],['خط العرض',100],['خط الطول',100]]},[]);
P2('assets-config','الإعدادات والبيانات الأساسية',()=>cfgHub('landmark','الأصول','إعدادات الأصول',[['البيانات الأساسية',[['network','فئات الأصول','عرض وإدارة فئات الأصول.','asset-cats'],['map-pin','المواقع','عرض وإدارة المواقع.','asset-locs'],['users','فرق الصيانة','عرض وإدارة فرق الصيانة.']]]]),{crumb:crumbs(AS,'الإعدادات والبيانات الأساسية')});
rt('الأصول',{'الأصول':'assets','حركة الأصول':'asset-moves','إصلاحات الأصول':'asset-repairs','رسملة الأصول':'asset-cap','إعدادات الأصول':'assets-config'});CFG2['الأصول']='assets';
(()=>{const b=[...document.querySelectorAll('#nav .item')].find(x=>x.title==='الأصول');if(!b)return;const d=b.nextElementSibling.firstElementChild;
const add=(t,pos)=>{const x=document.createElement('button');x.dataset.todo='';x.textContent=t;const ref=[...d.children].find(y=>y.textContent===pos);ref?ref.after(x):d.append(x)};
add('صيانة الأصول','إصلاحات الأصول');rt('الأصول',{'صيانة الأصول':'asset-maint'})})();
const guide=()=>`<div class="card crmg" data-guide><button class="b sq g x" data-act="hideguide" aria-label="إغلاق">${icon('x',12)}</button><h5>دليل إعداد منظومة إدارة علاقات العملاء (CRM)</h5><div class="g3">${[['settings','تخصيص نظام إدارة العملاء','قم بتخصيص الحقول، المراحل، ومسارات العمل لتناسب عملك.'],['cloud-upload','استيراد جهات الاتصال','قم بجلب جهات الاتصال والصفقات المالية من ملفات CSV أو مصادر أخرى.'],['user-plus','جلب العملاء المحتملين من موقع الويب','قم بإعداد نماذج لجلب العملاء المحتملين من موقع الويب لطلب العملاء.']].map(([i,t,d])=>`<label class="gi"><span class="chip">${icon(i,14)}</span><span><b>${t}</b><small>${d}</small></span><input type="checkbox"></label>`).join('')}</div></div>`;
ACT.hideguide=()=>$$('[data-guide]').forEach(x=>x.remove());
const cstats=a=>`<div class="stats" style="padding:0">${a.map(([i,c,v,l])=>`<div class="card stat"><span class="chip ${c}">${icon(i,13)}</span><b>${v}</b><span class="l">${l}</span></div>`).join('')}</div>`;
const csel=t=>`<select class="ctl" style="width:130px"><option value="">${t}</option></select>`;
const cbar=(f,qp='بحث')=>`<div class="bar2"><div class="sbox">${icon('search',14)}<input placeholder="${qp}" aria-label="بحث"></div>${f.map(csel).join('')}<span class="tag2 violet">آخر تعديل</span>${btn('','refresh-cw','sq','data-act="refresh" aria-label="تحديث"')}</div>`;
const crmList=(key,t,add,stats,filters,extra={})=>P2(key,t,()=>`<div class="phead"><div class="ptitle"><h2>${t}</h2>${extra.count!=null?`<span class="count">${extra.count}</span>`:''}</div><div class="acts">${extra.mid||''}${btn(add,'plus','p',extra.act||'data-act="na"')}</div></div>${guide()}${stats?cstats(stats):''}${extra.body||cbar(filters)}${extra.body?'':em2('layout-list','لا توجد سجلات','')}`,{crumb:crumbs(CR,t)});
crmList('leads','العملاء المحتملين','إضافة عميل محتمل',[['users','violet','لم يُسجَّل','إجمالي العملاء المحتملين'],['user-plus','blue','لم يُسجَّل','جديد'],['user-check','orange','لم يُسجَّل','مؤهل'],['circle-check','green','لم يُسجَّل','محول'],['x-circle','red','لم يُسجَّل','مفقود']],['الحالة','مسؤول العميل']);
crmList('contacts','جهات الاتصال','إضافة جهة اتصال',[['users','violet','لم يُسجَّل','إجمالي جهات الاتصال'],['clock','green','لم يُسجَّل','مفتوح']],['الحالة']);
crmList('accounts','الحسابات','إضافة حساب',[['building','violet','لم يُسجَّل','إجمالي الحسابات'],['circle-check','green','لم يُسجَّل','نشط'],['circle-alert','red','لم يُسجَّل','في خطر'],['ban','red','لم يُسجَّل','منقطع']],['حالة الحساب','نوع الحساب','مالك الحساب']);
crmList('crm-tasks','المهام','إضافة مهمة',[['square-check','violet','لم يُسجَّل','المهام'],['clock','orange','لم يُسجَّل','في الانتظار'],['circle-alert','orange','لم يُسجَّل','قيد التنفيذ'],['circle-check','green','لم يُسجَّل','مكتمل']],['الحالة'],{sec:'إدارة العملاء'});
const deals=()=>modal('صفقة جديدة',`<div class="cols" style="--n:2">${field('اسم الصفقة',input('اسم الصفقة',''),1)}${field('الشركة',input('الشركة',''),1)}${field('جهة اتصال',input('ابحث عن جهة اتصال...'))}${field('النوع',sel('اختر النوع',['بدون','New Business','Existing Business']))}${field('قيمة الصفقة',input('','','inputmode="decimal"'))}${field('صفقة نمو (بيع إضافي / ترقية)',ck('صفقة نمو (بيع إضافي / ترقية)'))}${field('الاحتمال',input('','30','inputmode="numeric"'))}${field('العملة',sel('اختر...',['*EGP']))}${field('تاريخ الإغلاق المتوقع',dt())}${field('مصدر العميل',sel('اختر المصدر'))}${field('مالك الصفقة',sel('اختر...',['*Saif']))}${field('الخطوة التالية',input('الإجراء التالي...'))}</div>${field('الوصف','<textarea class="ctl" placeholder="وصف الصفقة..."></textarea>')}`,'إنشاء');
ACT.deal=deals;
crmList('deals','الصفقات','إضافة صفقة',null,null,{act:'data-act="deal"',body:cbar(['الحالة'])+em2('layout-list','لا توجد سجلات','')});
const kd=(ic,c,v,l)=>`<div class="card bigk"><span class="chip ${c}">${icon(ic,16)}</span><b>${v}</b><span class="l">${l}</span></div>`;
P2('crm-dashboard','لوحة التحكم',()=>`<div class="phead"><div class="ptitle"><div><h2 style="font-size:22px">لوحة التحكم</h2><small>مساء الخير 🌙</small></div></div><div class="acts"><div class="seg2">${['هذا الأسبوع','هذا الشهر','هذه السنة','مخصص','كل الأوقات'].map((x,i)=>``).join('')}</div></div></div><div class="card crmg" data-guide><button class="b sq g x" data-act="hideguide" aria-label="إغلاق">${icon('x',12)}</button><h5 style="display:flex;gap:8px;align-items:center">${icon('sparkles',14)} دليل البدء في CRM <small class="mut" style="font-weight:400">أكمل هذه الخطوات لإعداد خطوط البيع وفريقك.</small></h5><div class="stats5">${[['cloud-upload','استيراد البيانات'],['globe','التقاط العملاء من الويب'],['users','دعوة فريقك'],['workflow','توجيه العملاء'],['layers','مراحل المبيعات']].map(([i,t])=>``).join('')}</div></div><div class="stats5">${kd('user-plus','violet','—','إجمالي العملاء المحتملين')}${kd('briefcase','blue','—','إجمالي الصفقات')}${kd('building','green','—','الحسابات')}${kd('square-check','orange','—','المهام')}${kd('phone','blue','—','سجل المكالمات')}</div>`,{crumb:crumbs(CR,'لوحة التحكم')});
const sc=[['Qualification','تأهيل','#6b7280','مفتوح',10],['Making','عرض/تصنيع','#f97316','مستمر',25],['Proposal/Quotation','عرض سعر/اقتراح','#2563eb','مستمر',50]];
const stg=sc.map(([a,b,c,t,p])=>`<div class="rowc"><span style="color:var(--mut)">${icon('grip-vertical',14)}</span><span class="dots" style="background:${c}"></span><span class="grow"><b>${a}</b><br><small class="mut">${b}</small></span><span class="mut">${t}</span><span style="width:70px;text-align:end"><bdi dir="ltr">${p}</bdi> %</span></div>`).join('');
P2('sales-path-form','مسار المبيعات',()=>`<div class="phead"><div class="ptitle"><div><h2>مسار المبيعات</h2><small>تكوين مراحل الصفقات والاحتمالات ونتائج الإغلاق.</small></div></div>${btn('حفظ المسار','save','p','data-act="save"')}</div><div class="card sec"><h4>مراحل الصفقات</h4><p class="mut" style="margin-bottom:10px">تكوين مراحل الصفقات والاحتمالات ونتائج الإغلاق.</p><div class="rowc" style="color:var(--mut);font-size:10px"><span style="width:14px"></span><span style="width:10px">اللون</span><span class="grow">اسم المرحلة</span><span>النوع</span><span style="width:70px;text-align:end">الاحتمال</span><span style="width:32px"></span></div>${stg}</div>`,{up:'crm-settings',crumb:crumbs(CR,['إعدادات إدارة العملاء','crm-settings'],'مسار المبيعات')});
const lst=[['جديد','#6b7280','رمادي'],['تم التواصل','#f97316','برتقالي'],['متابعة مستمرة','#2563eb','أزرق'],['مؤهل','#16a34a','أخضر'],['محول','#0d9488','أزرق مخضر'],['غير مؤهل','#dc2626','أحمر']];
const CS=[['حالات العملاء المحتملين','list-filter'],['حالات الصفقات','square-check'],['حالات الحسابات','settings'],['مصادر العملاء','tag'],['أسباب الخسارة','x'],['القطاعات','building'],['المناطق','map-pin'],['تخطيط الحلول','layers'],['مسار المبيعات','workflow'],['WhatsApp','message-circle'],['الإعدادات العامة','globe']];
P2('crm-settings','إعدادات إدارة العملاء',()=>`<div class="ptitle"><h2 style="font-size:20px">إعدادات إدارة العملاء</h2></div><div class="set" style="grid-template-columns:200px minmax(0,1fr);margin-top:6px"><nav class="card setnav">${CS.map(([x,i],k)=>`<button data-crm="${x}" class="${k?'':'on'}" style="display:flex;align-items:center;gap:9px">${icon(i,13)}${x}</button>`).join('')}</nav><div class="card sec"><div class="phead" style="margin-bottom:10px"><div><h3 style="font-size:15px">حالات العملاء المحتملين</h3><small class="mut">إدارة مراحل العملاء المحتملين.</small></div></div>${lst.map(([n,c,t])=>`<div class="rowc"><span style="color:var(--mut)">${icon('grip-vertical',14)}</span><span class="dots" style="background:${c}"></span><b class="grow">${n}</b><input class="ctl" value="${t}" aria-label="اللون"></div>`).join('')}</div></div>`,{crumb:crumbs(CR,'إعدادات إدارة العملاء')});
document.getElementById('screen').addEventListener('click',e=>{const b=e.target.closest('[data-crm]');if(!b||!b.closest('#screen'))return;if(b.dataset.crm==='مسار المبيعات')return openRoute('sales-path');if(!b.classList.contains('on'))toast(NOT_SEEN)});
rt('إدارة العملاء',{'لوحة التحكم':'crm-dashboard','العملاء المحتملين':'leads','الصفقات':'deals','جهات الاتصال':'contacts','الحسابات':'accounts','المهام والأنشطة':'crm-tasks','إعدادات إدارة العملاء':'crm-settings'});CFG2['إدارة العملاء']='crm-dashboard';
const soon=(k,n)=>P2(k,n,()=>`<div class="card soon"><span class="chip">${icon('clock',20)}</span><h3>${n}</h3><div class="sd">قريباً</div><p>نعمل على تجهيز هذه الوحدة. عد لاحقاً لمعرفة المستجدات.</p><button class="b p" data-act="home">العودة إلى لوحة التحكم</button></div>`,{crumb:crumbs([n],'قريباً')});

soon('quality','الجودة');
ACT.home=()=>document.querySelector('#nav [data-home]').click();
const logos=[['EasyOrders','#2563eb']];
/* v1130: كود ميت اتشال */
const plats=[['EasyOrders','EasyOrders API','#2563eb']];
P2('store-link','ربط متجر',()=>`<div class="card sec" style="width:min(820px,100%);margin:0 auto"><div class="phead"><span></span><h3 style="font-size:16px">ربط متجر إلكتروني</h3><button class="b g" data-go="stores">إلغاء ${icon('arrow-left',12)}</button></div><div class="stepper" style="margin:16px auto;max-width:520px;justify-content:center">${['المنصة','بيانات الاعتماد','الافتراضيات','المزامنة','تأكيد'].map((x,i)=>`<span class="${i?'':'on'}" style="flex:none"><i>${i+1}</i>${x}</span>`).join('')}</div><h4 style="border:0">اختر منصة التجارة الإلكترونية</h4><div class="plat" id="plat">${plats.map(([n,d,c])=>`<button data-plat="${n}"><i>✓</i><span class="lg" style="color:${c}">${n}</span><b>${n}</b><small>${d}</small></button>`).join('')}</div></div>`,{back:'stores',crumb:crumbs(['لوحة الدمج','stores'],'ربط متجر')});
document.getElementById('screen').addEventListener('click',e=>{const b=e.target.closest('[data-plat]');if(!b)return;$$('[data-plat]').forEach(x=>x.classList.toggle('on',x===b))});
rt('',{'الجودة':'quality','الربط مع المتاجر':'stores','التقارير':'reports'});
const RC=['كل التقارير','العمليات اليومية','المالية','المخزون','المبيعات','المشتريات','الموارد البشرية','إدارة العملاء','التصنيع','نقاط البيع','الأصول'];
const RP=[['العمليات اليومية','فحص سلامة البيانات','shield-check','data-integrity'],['العمليات اليومية','الملخص التنفيذي','chart-line','report-exec'],['العمليات اليومية','النقد والبنوك','landmark'],['العمليات اليومية','تحصيل العملاء','user-check'],['المبيعات','سجل المبيعات','receipt','report-sales'],['نقاط البيع','سجل نقاط البيع','store','pos-invoices']];
let RCUR='كل التقارير';
const reportQuery=v=>String(v||'').normalize('NFC').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').trim().toLowerCase();
const rview=(query='')=>{const q=reportQuery(query);
const visible=RP.filter(([c,t])=>(RCUR==='كل التقارير'||c===RCUR)&&(!q||reportQuery(t).includes(q)));
if(q&&!visible.length)return '<div class="card sec mut" role="status">لا توجد تقارير مطابقة للبحث في الفئة الحالية.</div>';
const cats=RCUR==='كل التقارير'?[...new Set(visible.map(r=>r[0]))]:[RCUR];
return cats.map(c=>{const rs=visible.filter(r=>r[0]===c);return `<div class="rsec">${icon('chart-bar',14)}${c}<span class="count">${rs.length}</span></div><div class="rcards">${rs.map(([cc,t,i,go])=>`<div class="rc"><div class="top2"><span class="chip violet">${icon(i,14)}</span></div><small>${cc}</small><b>${t}</b><button class="go2" ${go?`data-go="${go}"`:'data-act="na"'}><span>فتح التقرير</span>${icon('arrow-left',12)}</button></div>`).join('')}</div>`}).join('')};
P2('reports','التقارير',()=>{RCUR='كل التقارير';return `<div class="rhero"><div class="sbox" style="flex:1"><input id="reportSearch" placeholder="ابحث في التقارير..." aria-label="بحث"></div><div><h2>مركز التقارير</h2><p>استعرض تقارير الأعمال الموثوقة حسب القسم وكتب التقارير الأكثر استخداماً.</p></div></div><div class="stats" style="padding:0">${[['file-chart-column','violet','لم يُسجَّل','التقارير المتاحة'],['layers','blue','لم يُسجَّل','التصنيفات'],['pin','orange','لم يُسجَّل','المثبتة']].map(([i,c,v,l])=>`<div class="card stat"><span class="chip ${c}">${icon(i,13)}</span><b>${v}</b><span class="l">${l}</span></div>`).join('')}</div><div class="pills" id="rcats">${RC.map(c=>`<button data-rcat="${c}" class="${c===RCUR?'on':''}">${c}</button>`).join('')}</div><div id="rview" style="display:flex;flex-direction:column;gap:12px">${rview()}</div>`},{crumb:crumbs(['التقارير'])});
document.getElementById('screen').addEventListener('click',e=>{const b=e.target.closest('[data-rcat]');if(!b)return;RCUR=b.dataset.rcat;$$('[data-rcat]').forEach(x=>x.classList.toggle('on',x===b));$('#rview').innerHTML=rview($('#reportSearch')?.value||'')});
document.getElementById('screen').addEventListener('input',e=>{if(e.target.id!=='reportSearch')return;const view=$('#rview');if(view)view.innerHTML=rview(e.target.value)});
const bars=[]; 
const chart=()=>{if(!bars.length)return empty('لا توجد بيانات للفترة المحددة','');const W=520,H=230,mx=10000,x0=60,bw=22,gap=(W-x0-10)/bars.length;return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;direction:ltr">${[0,2000,4000,6000,8000,10000].map(t=>`<line x1="${x0}" x2="${W}" y1="${H-30-t/mx*(H-50)}" y2="${H-30-t/mx*(H-50)}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="0" y="${H-26-t/mx*(H-50)}" font-size="8" fill="#6b7385">EGP ${t.toLocaleString('en-US')}</text>`).join('')}${bars.map((v,i)=>{const h=v/mx*(H-50),x=x0+i*gap+(gap-bw)/2;return `<rect class="hbar" x="${x}" y="${H-30-h}" width="${bw}" height="${h}" rx="2" data-tip="<b>Sales Invoice</b><br>${v.toLocaleString('en-US')} EGP"/><text x="${x+bw/2}" y="${H-14}" font-size="6.5" text-anchor="middle" fill="#6b7385">Sales Invoice</text>`}).join('')}</svg>`};
const sv=[];
const RTAB={
sum:()=>`<div class="card sec"><div class="phead"><div><b style="font-size:13px">ملخص</b><br><small class="mut">${sv.length} صف</small> ${tgo('الجنيه المصري (ج.م)')}</div><div class="acts">${btn('تصدير','download','','data-act="export"')}</div></div><div class="tw" style="margin-top:10px"><table style="min-width:900px"><thead><tr><th>نوع السند</th><th style="width:170px">Voucher</th><th>تاريخ القيد</th><th>العميل</th><th>اسم العميل</th><th>مجموعة العميل</th><th>إقليم</th><th>الرقم الضريبي</th><th>حساب مدين</th></tr></thead><tbody>${(sv.length?sv.map(([a,b,c])=>`<tr><td>فاتورة مبيعات</td><td class="k" style="color:var(--pri)">${a}</td><td>${b}</td><td style="color:var(--pri)">${c}</td><td>لم يُسجَّل</td><td>كافة المجموعات</td><td>لم يُسجَّل</td><td>لم يُسجَّل</td><td>01 - Tr...</td></tr>`).join(''):empty('لا توجد بيانات للفترة المحددة',''))}</tbody></table></div></div>`,
det:()=>`<div class="card sec"><span class="tag2 violet" style="margin-bottom:8px">المقارنة</span><h4 style="border:0;margin-bottom:2px">نظرة بيانية</h4><p class="mut" style="margin-bottom:10px">استخدم الجدول أثناء مراجعة النتائج الكاملة.</p>${chart()}</div>`};
P2('report-sales','سجل المبيعات',()=>`<div class="phead"><div class="ptitle"><div><span class="kick">التقارير</span><h2 style="font-size:20px">سجل المبيعات</h2><small></small></div></div><div class="tabs2"><button class="on" data-rtab="sum">${icon('layout-list',12)}ملخص</button><button data-rtab="det">${icon('chart-bar',12)}تفاصيل</button></div></div><div class="card sec"><div class="cols" style="--n:4">${field('الفترة',sel('اختر...',['*هذه السنة']))}${field('الشركة',sel('اختر...',['*'+__CO()]))}${field('من تاريخ',dt((new Date()).getFullYear()+'-01-01'))}${field('حتى تاريخ',dt())}</div><div class="acts" style="margin-top:12px"></div></div><div id="rbody">${RTAB.sum()}</div>`,{crumb:crumbs(['المبيعات'],['التقارير','reports'],'سجل المبيعات'),up:'reports'});
document.getElementById('screen').addEventListener('click',e=>{const b=e.target.closest('[data-rtab]');if(!b)return;$$('[data-rtab]').forEach(x=>x.classList.toggle('on',x===b));$('#rbody').innerHTML=RTAB[b.dataset.rtab]()});
const cts=[]; /* v754: المصفوفة الثابتة اتشالت */
P2('countries','الدول والمدن',()=>`<div class="phead"><div class="ptitle"><div><h2 style="font-size:17px">الدول والمدن</h2><small>إدارة قائمة الدول المشتركة والمدن التابعة لها والمستخدمة في جميع أجزاء النظام.</small></div></div><div class="acts">${btn('تحديث','refresh-cw','','data-act="refresh"')}</div></div><div class="sbox" style="max-width:none;width:100%;margin:0">${icon('search',14)}<input placeholder="ابحث عن دولة أو مدينة بالعربية أو الإنجليزية" aria-label="بحث"></div>${cts.map(([a,b,c,n])=>`<div class="cty"><span class="nm">${icon('globe',15)}${a}<small>${b}</small><span class="tag2" dir="ltr">${c}</span><span class="tg">${n} مدينة</span></span>${icon('chevron-left',14)}</div>`).join('')}`,{crumb:crumbs(['بيانات رئيسية','countries'],'الدول والمدن')});
L2('addresses',{t:'جهات الاتصال',count:0,add:'جديد',crumb:crumbs(['بيانات رئيسية','job-titles'],'العناوين'),cols:[['المعرف',130],['عنوان العنوان',150],['نوع العنوان',120],['المدينة',110],['الدولة',110],['عنوان رئيسي',110]]},[]);
rt('بيانات رئيسية',{'العناوين':'addresses','الدول والمدن':'countries'});
document.querySelector('.foot>div:first-child').style.cursor='pointer';
document.querySelector('.foot>div:first-child').addEventListener('click',()=>{document.querySelectorAll('#nav .on,#nav .current,#nav .parent').forEach(x=>x.classList.remove('on','current','parent'));(document.getElementById('home')||{}).hidden=true;document.getElementById('screen').hidden=false;openRoute('settings-company')});
(()=>{const b=[...document.querySelectorAll('#nav .item')].find(x=>x.title==='بيانات رئيسية');if(!b)return;const d=b.nextElementSibling.firstElementChild;if(![...d.children].some(x=>x.textContent==='الأقسام')){const x=document.createElement('button');x.dataset.todo='';x.textContent='الأقسام';d.append(x)}})();
})();

;

(()=>{
const {AD,tgo,em2,L2,P2,rt,crumbs,HR,MF,frm,dt,sel,badge,noteBox,SETBODY,SET}=window.__b2;
const MD=['بيانات رئيسية','job-titles'];
const hub2=(title,sub,cards)=>`<div class="ptitle" style="margin-bottom:2px"><div><h2>${title}</h2><small>${sub}</small></div></div><div class="hub">${cards.map(([i,t,d,to])=>`<button class="hcard" ${to?`data-go="${to}"`:'data-act="na"'}><span class="chip">${icon(i,16)}</span><span><b>${t}</b><small>${d}</small></span>${icon('chevron-left',14)}</button>`).join('')}</div>`;
PAGES['leave-hub'].html=()=>hub2('الإجازات والحضور','إدارة الحضور والمناوبات وطلبات الإجازة والأرصدة.',[
['calendar','الحضور','تسجيل ومراجعة حضور الموظفين اليومي.','attendance'],
['calendar-clock','تقويم الحضور والانصراف','تقويم شهري بأوقات الحضور والانصراف والتعديل اليدوي ومواقع تسجيل الحضور.','att-calendar'],
['calendar-days','طلبات الإجازة','تقديم طلبات الإجازة واعتمادها ومتابعتها.','leave-requests'],
['clock','تعيينات المناوبات','تعيين ورديات وجداول عمل الموظفين.','shift-assign'],
['timer','العمل الإضافي','سجل ساعات العمل الإضافي للموظفين وراجعها وأرسلها إلى مسير الرواتب.','overtime'],
['calendar-days','تخصيصات الإجازات','تخصيص استحقاقات الإجازات للموظفين.'],
['chart-column','سجل الحضور الشهري','مراجعة ملخص الحضور الشهري.','report-attendance'],
['calendar-days','رصيد إجازات الموظفين','مراجعة أرصدة الإجازات والاستخدام.','report-leave-balance']]);
PAGES['emp-requests'].html=()=>hub2('طلبات الموظفين','مراجعة طلبات الإجازات والمصروفات والسلف والمزايا.',[
['calendar-days','طلبات الإجازة','تقديم طلبات الإجازة واعتمادها ومتابعتها.','leave-requests'],
['calendar','طلبات الحضور','مراجعة تسجيل الحضور والانصراف أو العمل خارج المكتب.','att-requests'],
['credit-card','مطالبات المصاريف','تقديم مصروفات الموظفين واعتمادها ومتابعتها.','expense-claims'],
['wallet','سلف الموظفين','إدارة سلف الموظفين.','advances'],
['gift','المزايا','مراجعة طلبات مزايا الموظفين.','benefits'],
['timer','العمل الإضافي','سجل ساعات العمل الإضافي للموظفين وراجعها وأرسلها إلى مسير الرواتب.','overtime']]);
const HL=['الموارد البشرية','leave-hub'],HQ=['الموارد البشرية','emp-requests'];
const sub=(d,extra={})=>({sub:d,...extra});
const addBtn=(t,go)=>t?btn(t,'plus','p',go?`data-go="${go}"`:'data-act="add"'):'';
const lst=(key,t,addT,subT,cols,o={})=>L2(key,{t,nocount:1,add:addT,sub:subT,backTo:o.up||'leave-hub',crumb:crumbs(o.hq?HQ:HL,t),date:o.date,pills:o.pills,pillCol:o.pc,cols,
tail:o.tail,pre:o.pre,emptyHTML:o.empty||undefined,...(o.x||{})},o.rows||[]);
const emp=[];
lst('attendance','الحضور','حضور جديد','الورديات ذات الحضور التلقائي تُنشئ سجل كل يوم وتعتمده بعد انتهاء الوردية: حاضر، أو نصف يوم إذا غاب عن 8، أو غائب إذا غاب أو لم يسجل حضورًا. أيام الغياب المعتمدة تُخصم من الراتب. الحضور المُدخل يدويًا يبقى «مسودة» حتى تعتمده.',
[['المعرف',140],['الاسم',150],['التاريخ',120],['وقت الحضور',110],['وقت الانصراف',110],['ساعات العمل',110],['الحالة',100]],{pills:['حاضر','غائب','نصف يوم','في إجازة'],pc:6,tail:[['تقويم الحضور والانصراف','calendar','g','data-go="att-calendar"']],
empty:()=>em2('clock','لا توجد سجلات حضور بعد','سجّل الحضور لتتبع ساعات العمل اليومية.',btn('إضافة حضور','plus','p','data-act="add"')),up:'leave-hub'});
LISTS.attendance.x2=1;
const lr=[];
lst('leave-requests','طلبات الإجازة','طلب إجازة جديد','أنشئ الطلب وتحقق من الرصيد المتاح، ثم أرسله للاعتماد.',
[['المعرف',150],['الاسم',150],['نوع الإجازة',120],['من',120],['إلى',120],['أيام',70],['الحالة',110]],{date:1,pills:['مفتوح','موافق عليه','مرفوض'],pc:6,hq:1,up:'emp-requests',
rows:lr.map(([a,b,c,d,e,f,g,k])=>[a,AD(b),c,AD(d),AD(e),f,tgo(g,k)])});
lst('shift-assign','تعيينات المناوبات','تعيين مناوبة جديد','عيّن الموظفين لمناوبة خلال فترة واضحة وراجع التعارضات قبل الحفظ.',
[['المعرف',140],['الاسم',150],['نوع المناوبة',130],['تاريخ البداية',120],['تاريخ النهاية',120],['الحالة',100]],{pills:['نشط','غير نشط'],pc:5});
lst('overtime','العمل الإضافي','تسجيل ساعات إضافية','سجّل ساعات العمل الإضافي لكل موظف عن فترة محددة. المسودة لا تؤثر على الرواتب، والاعتماد بيسجّل الحالة والوقت بس — صفر أثر على الرواتب، وأي استحقاق محتاج قرار صريح على الحساب.',
[['المعرف',140],['الاسم',150],['التاريخ',120],['تاريخ البداية',120],['تاريخ النهاية',120],['إجمالي الساعات',120]],{pills:['مسودة','معتمد','ملغي'],pc:6,
pre:`<div class="card sec" style="display:flex;gap:14px;align-items:flex-start"><span class="chip orange">${icon('timer',16)}</span><div style="flex:1"><b>لم تُسجَّل ساعات إضافية بعد</b><p class="mut" style="margin:4px 0 12px">سجّل الساعات الإضافية للموظف عن فترة محددة. حفظ المسودة لا يغيّر الرواتب، والاعتماد بيسجّل الحالة والوقت بس — صفر أثر على الرواتب، وأي استحقاق محتاج قرار صريح على الحساب. تحقق من أنواع العمل الإضافي والحد اليومي وقاعدة الاحتساب. اضبط النوع قبل تسجيل الساعات.</p><div class="acts">${btn('تسجيل ساعات إضافية','plus','p','data-act="add"')}</div></div></div>`});
lst('att-requests','طلبات الحضور','طلب حضور جديد','يطلب الموظف احتساب حاضرًا في أيام سجّلها التطبيق غيابًا، مثل نسيان تسجيل الانصراف أو العمل خارج المكتب. اعتماد الطلب يسجل هذه الأيام حضورًا.',
[['المعرف',140],['الاسم',150],['من',120],['إلى',120],['السبب',150],['الحالة',100]],{pills:['مسودة','معتمد','ملغي'],pc:5,hq:1,up:'emp-requests'});
lst('expense-claims','مطالبات المصاريف','مطالبة مصاريف جديدة','أدخل الإيصالات والمبالغ، وأرسل المطالبة للاعتماد، ثم تابع الصرف.',
[['المعرف',140],['الاسم',150],['التاريخ',120],['المبلغ',120],['الحالة',100]],{pills:['مسودة','موافق عليه','مرفوض'],pc:4,hq:1,up:'emp-requests',
empty:()=>em2('dollar-sign','لا توجد مطالبات مصروفات بعد','قدّم وتابع مطالبات مصروفات الموظفين.')});
lst('advances','سلف الموظفين','سلفة موظف جديدة','اطلب السلفة وسجّل صرفها، ثم سوّها بمطالبة مصروفات أو مرتجع.',
[['المعرف',140],['الاسم',150],['المبلغ',120],['التاريخ',120],['الحالة',100]],{pills:['مسودة','غير مسدد','مدفوعة','مطالب به','ملغي'],pc:4,hq:1,up:'emp-requests'});
lst('benefits','المزايا','طلب مزايا جديد','اختر المزايا المستحقة لفترة الصرف، وراجع الإجمالي، ثم أرسل الطلب.',
[['المعرف',140],['الاسم',150],['التاريخ',120],['أقصى مزايا',130]],{hq:1,up:'emp-requests'});
P2('att-calendar','تقويم الحضور والانصراف',()=>`<div class="phead"><div class="ptitle"><button class="b sq g" data-go="leave-hub" aria-label="رجوع">${icon('arrow-right',14)}</button><h2>تقويم الحضور والانصراف</h2></div><div class="tabs2"><button class="on" data-ctab>موظف</button><button data-ctab>جميع الموظفين</button><button data-ctab>قائمة الحضور</button></div></div><div class="acts" style="justify-content:center;gap:14px"><button class="b sq" aria-label="السابق">${icon('chevron-right',14)}</button><b>ديسمبر 2026</b><button class="b sq" aria-label="التالي">${icon('chevron-left',14)}</button></div><select class="ctl" style="max-width:300px"><option>اختر موظفًا لعرض تقويمه الشهري</option>${emp.map(e=>`<option>${e}</option>`).join('')}</select><div class="card sec mut" style="text-align:center;padding:40px">اختر موظفًا لعرض تقويمه الشهري</div>`,{crumb:crumbs(HL,['الحضور','attendance'],'تقويم الحضور والانصراف'),up:'leave-hub'});
document.getElementById('screen').addEventListener('click',e=>{const b=e.target.closest('[data-ctab]');if(b){[...b.parentElement.children].forEach(x=>x.classList.toggle('on',x===b))}});
const rep=(t,ts,from,rows)=>`<div class="phead"><div class="ptitle"><div><span class="kick">التقارير</span><h2 style="font-size:20px">${t}</h2><small>آخر تحديث ${ts}</small></div></div><div class="tabs2"><button class="on">${icon('layout-list',12)}ملخص</button></div></div><div class="card sec"><div class="cols" style="--n:4">${field('الفترة',sel('اختر...',[from[0]]).replace('<option>','<option selected>'))}${field('الشركة',sel('اختر...',['*'+__CO()]))}${field('من تاريخ',dt(from[1]))}${field('حتى تاريخ',dt(window.__todayLocal?window.__todayLocal():new Date().toISOString().slice(0,10)))}</div><div class="acts" style="margin-top:12px"></div></div>${rows}`;
P2('report-attendance','سجل الحضور الشهري',()=>rep('سجل الحضور الشهري','2026/12/09, 10:07 ص',['هذا الشهر','2026-12-01'],`<div class="card sec"><div class="phead"><div><b style="font-size:13px">ملخص</b><br><small class="mut">0 صف</small> ${tgo('الجنيه المصري (ج.م)')}</div><div class="acts">${btn('تصدير','download','','data-act="export"')}</div></div>${em2('search','لا توجد بيانات للعرض. عدّل الفلاتر وأعد الإنشاء.','لا توجد قيود معتمدة تطابق هذه الفلاتر. جرب فترة أخرى أو امسح الفلاتر الإضافية.',)}</div>`),{up:'leave-hub',crumb:crumbs(HL,['التقارير','reports'],'سجل الحضور الشهري')});
const lb=[];['إجازة سنوية','إجازة وفاة'].forEach((k,j)=>emp.forEach((n,i)=>lb.push([k,'HR-EMP-0000'+(i+1),n,0,j?0:21,0,0])));
P2('report-leave-balance','رصيد إجازات الموظفين',()=>rep('رصيد إجازات الموظفين','لم يُسجَّل',['هذه السنة','2026-01-01'],`<div class="card sec"><div class="phead"><div><b style="font-size:13px">ملخص</b><br><small class="mut">عدد السجلات غير متاح</small> ${tgo('الجنيه المصري (ج.م)')}</div><div class="acts">${btn('تصدير','download','','data-act="export" disabled aria-disabled="true" title="بيانات التقرير غير متاحة للتصدير"')}</div></div><p class="mut" style="margin-top:12px" role="status">بيانات التقرير غير متاحة حاليًا.</p><div class="tw" style="margin-top:10px"><table style="min-width:760px"><thead><tr><th>نوع الإجازة</th><th>الموظف</th><th>اسم الموظف</th><th>الرصيد الافتتاحي</th><th>الإجازات المخصصة</th><th>الإجازات المستخدمة</th><th>الرصيد</th></tr></thead><tbody></tbody></table></div></div>`),{up:'leave-hub',crumb:crumbs(HL,['التقارير','reports'],'رصيد إجازات الموظفين')});
const old=PAGES['report-sales'].html;
PAGES['report-sales'].html=()=>old().replace('2026-12-08','2026-12-09');
const cts=[]; /* v754: المصفوفة الثابتة اتشالت — الدول بتيجي من rpc_countries_list */
const eg=[]; /* v754: المدن الثابتة اتشالت — بتيجي من rpc_cities_list */
const ctyRow=([a,b,c,n],i)=>`<div class="cty-w"><div class="cty" data-cty="${i}" style="cursor:pointer"><span class="nm">${icon('globe',15)}${a}<small>${b}</small><span class="tag2" dir="ltr">${c}</span><span class="tg">${n} مدينة</span></span><span class="chv">${icon('chevron-left',14)}</span></div><div class="cities" hidden>${i===0?eg.map(([x,y])=>`<div class="cty" style="margin:6px 28px 0 0;padding:6px 14px;background:#fcfcfe"><span class="nm" style="font-weight:600">${icon('map-pin',13)}${x}<small>${y}</small></span></div>`).join(''):''}</div></div>`;
PAGES.countries.html=()=>`<div class="phead"><div class="ptitle"><div><h2 style="font-size:17px">الدول والمدن</h2><small>إدارة قائمة الدول المشتركة والمدن التابعة لها والمستخدمة في جميع أجزاء النظام.</small></div></div><div class="acts">${btn('تحديث','refresh-cw','','data-act="refresh"')}</div></div><div class="sbox" style="max-width:none;width:100%;margin:0">${icon('search',14)}<input placeholder="ابحث عن دولة أو مدينة بالعربية أو الإنجليزية" aria-label="بحث"></div>${cts.map(ctyRow).join('')}`;
document.getElementById('screen').addEventListener('click',e=>{const r=e.target.closest('[data-cty]');if(!r||e.target.closest('button'))return;
if(r.dataset.cty!=='0')return toast('مدن الدولة دي لسه مش متاحة');const c=r.nextElementSibling;if(c)c.hidden=!c.hidden;r.querySelector('.chv svg').style.transform=c.hidden?'':'rotate(-90deg)'});

Object.assign(LISTS.addresses,{addTo:'address-new',nocount:0,count:0});
P2('address-new','جهات الاتصال - جديد',()=>`<div data-form>${formHead('جهات الاتصال - جديد',badge+btn('حفظ','save','p','data-act="save"'))}<div class="card sec"><div class="top"><h4>المعلومات الأساسية</h4></div><div style="display:flex;flex-direction:column;gap:14px">${field('عنوان العنوان',input('عنوان العنوان'))}
<div class="cols" style="--n:3">${field('نوع العنوان',sel('حدد خيارًا',['فاتورة','شحن','مكتب','شخصي','مصنع']),1)}${field('سطر العنوان 1',input(''),1)}${field('سطر العنوان 2',input(''))}</div><div class="cols" style="--n:3">${field('الدولة',`<select class="ctl" id="adc"><option value="">بيتم تحميل الدول…</option></select>`,1)}${field('المدينة',`<select class="ctl" id="adcity" disabled><option>اختر الدولة أولاً</option></select>`,1)}<span></span>${field('المنطقة',input(''))}${field('الرمز البريدي',input(''))}</div><div><label style="font-size:10.5px;color:#55596b;display:block;margin-bottom:6px">تحديد الموقع على الخريطة</label><div class="vis" style="height:190px;background:linear-gradient(#e8eef3,#dfe8ee);position:relative;display:grid;place-items:center;border-style:solid;border-color:var(--line)">${icon('map-pin',22)}<span style="position:absolute;top:10px;right:10px;display:flex;flex-direction:column;gap:2px"><button class="b sq" aria-label="تكبير">+</button><button class="b sq" aria-label="تصغير">−</button></span></div></div></div></div></div>`,
{up:'addresses',crumb:crumbs(MD,['العناوين','addresses'],'جديد'),after:()=>{/* v752: الدول والمدن من rpc_countries_list/rpc_cities_list */}});
/* v173: removed 4 settings tabs that had no body (الأدوار/تخصيص/الإشعارات/سير عمل الموافقات) */
const ro=(l,v)=>field(l,`<input class="ctl" value="${v}" readonly>`);
SETBODY['معلومات الشركة']=()=>noteBox('معلومات الشركة','حدد بيانات الشركة القانونية والسنة المالية والحساب الافتراضي والحسابات المستخدمة في المعاملات والتقارير.')+`<div class="card sec"><h3 style="font-size:16px" id="coHeadName"></h3><small class="mut" id="coHeadSub"></small><div style="margin-top:18px"><b style="font-size:11px">${icon('image',12)} شعار الشركة</b><div style="margin-top:10px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div id="coLogoPrev" style="width:104px;height:104px;border:1px dashed var(--line);border-radius:12px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff"><span class="mut" style="font-size:11px">مفيش لوجو</span></div><div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="b g" data-act="cologo-pick">${icon('upload',13)} اختر صورة</button><button class="b g d" data-act="cologo-rm">شيل اللوجو</button></div><small class="mut">أى صورة (PNG أو JPG أو WEBP أو SVG). بتتصغّر تلقائيًا لـWebP بين ٣٠ و٦٠ كيلوبايت. تظهر فى الهيدر والقايمة الجانبية والطباعة.</small><small class="mut" id="coLogoState">لم يُسجَّل</small></div></div><input type="file" id="coLogoFile" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden></div><div style="margin-top:18px;border-top:1px solid var(--line);padding-top:14px"><b style="font-size:11px">${icon('shield-check',12)} ختم الشركة</b><p class="mut" style="margin-top:4px">ارفع ختم شركتك أو توقيعها. سيظهر على جميع الفواتير والعروض والمستندات الرسمية المطبوعة.</p><div class="vis" style="margin-top:10px;padding:30px"><b style="color:var(--ink)">اضغط أو اسحب وأفلت لرفع ختم الشركة</b><br><small>PNG (شفافية)، JPG، GIF، الحجم الموصى به 400×400 بكسل</small></div></div><div class="cols" style="--n:2;margin-top:18px" id="coLive">${field('اسم الشركة',input('','','data-cof="name"'))}${field('الاسم بالإنجليزية',input('','','data-cof="nameEn"'))}${field('الهاتف',input('','','data-cof="phone"'))}${field('العنوان',input('','','data-cof="address"'))}${field('الرقم الضريبي',input('','','data-cof="taxRegistrationNumber"'))}${field('السجل التجاري',input('','','data-cof="commercialRegister"'))}</div><div style="margin-top:14px">${btn('حفظ','save','p','data-act="cosave"')}</div></div>`;
SETBODY['قوالب الضرائب']=()=>noteBox('قوالب الضرائب','راجع وأنشئ قوالب ضرائب جاهزة لإعادة الاستخدام في المبيعات والمشتريات والأصناف.')+`<div>${btn('قالب جديد','plus','p','data-go="tax-new"')}</div><div class="mut" style="text-align:center;padding:36px 0">لا توجد قوالب ضرائب.</div>`;
const TAX=[['مصر - ضريبة القيمة المضافة 14٪ للمبيعات',14,'ضريبة القيمة المضافة - مخرجات مستحقة'],['مصر - ضريبة القيمة المضافة 0٪ للمبيعات',0,'ضريبة القيمة المضافة - مخرجات مستحقة'],['مصر - ضريبة الخصم للخدمات 2٪',2,''],['مصر - ضريبة الخصم للتوريدات 0.5٪',0.5,''],['مصر - ضريبة الخصم للعمولات 5٪',5,'']];
P2('tax-new','قوالب ضرائب المبيعات - جديد',()=>`<div data-form>${formHead('قوالب ضرائب المبيعات - جديد',badge+btn('حفظ','save','p','data-act="save"'))}
<div class="note" style="margin-bottom:14px;display:flex;gap:8px;align-items:center">${icon('info',14)}اختر قالبًا جاهزًا أو أضف صفوف الضرائب يدويًا. حدّد حساب التسجيل ثم راجع النسبة والوصف قبل الحفظ.</div><div class="card sec" style="margin-bottom:14px">${field('قالب جاهز',`<select class="ctl" id="taxsel"><option value="">اختر قالبًا...</option>${TAX.map((t,i)=>`<option value="${i}">${t[0]}</option>`).join('')}</select>`)}</div><div class="card sec" style="margin-bottom:14px"><div class="top"><h4>المعلومات الأساسية</h4></div><div class="cols" style="--n:2">${field('العنوان',input('العنوان','','id="taxttl"'),1)}<div></div>${field('الشركة',sel('اختر...',['*'+__CO()]),1)}${field('فئة الضريبة (اختياري)',sel('بحث...'))}</div></div><div class="card sec"><div class="top"><h4>الضرائب</h4></div><div id="taxrows"></div><div style="margin-top:10px">${btn('إضافة سطر ضريبة','plus','','data-act="addtax"')}</div></div></div>`,
{up:'settings-company',crumb:crumbs(['المالية'],['إعدادات المالية'],['قوالب ضرائب المبيعات'],'جديد'),after:()=>{
const row=(t)=>`<div class="cols" style="--n:5;align-items:end;margin-bottom:10px"><div>${field('النوع',sel('اختر...',['على الصافي','على إجمالي السطر']).replace('<option>على الصافي','<option selected>على الصافي'))}</div><div>${field('الحساب',input('',t?t[2]:''))}${t&&t[0]?`<small class="mut">${t[0]}</small>`:''}</div>${field('النسبة',input('','t'.length&&t?String(t[1]):'0'))}${field('المبلغ',input('','0'))}<button class="b sq g" data-act="rm" aria-label="حذف">✕</button></div>`;
const draw=t=>$('#taxrows').insertAdjacentHTML('beforeend',row(t));draw(null);
$('#taxsel').addEventListener('change',e=>{const t=TAX[e.target.value];$('#taxrows').innerHTML='';if(!t)return draw(null);$('#taxttl').value=t[0];draw(t);(document.querySelector('.unsaved')||{}).hidden=false});
ACT.addtax=()=>draw(null)}});
const PL=[['EasyOrders','EasyOrders API','#2563eb',1]];
let SL={step:1,p:null};
const SLSTEPS=['المنصة','بيانات الاعتماد','الافتراضيات','المزامنة','تأكيد'];
const slBody=()=>{
if(SL.step===1)return `<h4 style="border:0;margin-top:10px">اختر منصة التجارة الإلكترونية</h4><div class="plat" id="plat">${PL.map(([n,d,c,ok])=>`<button data-plat="${n}" ${ok?'':'disabled style="opacity:.6;cursor:not-allowed"'} class="${SL.p===n?'on':''}"><i>✓</i><span class="lg" style="color:${c}">${n}</span><b>${n}</b><small>${ok?d:'Not available yet<br>'+d}</small></button>`).join('')}</div><div style="margin-top:14px"><button class="b p" data-act="slnext" ${SL.p?'':'disabled style="opacity:.55"'}>التالي ${icon('arrow-left',12)}</button></div>`;
const p=SL.p||'EasyOrders';
return `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:16px;margin-top:14px"><div class="card sec" style="background:#fafafc"><h4 style="border:0;margin-bottom:10px">${icon('scroll',13)} تعليمات الإعداد</h4><b class="lg" style="color:#5e8e3e;font-size:15px;display:block;margin-bottom:10px">${p}</b>${['هات مفتاح الـAPI وسيكرت الويبهوك من حسابك في إيزي أوردرز وحطهم هنا.'].map((t,i)=>`<div style="display:flex;gap:8px;margin-bottom:8px;align-items:flex-start"><i style="font-style:normal;width:18px;height:18px;border-radius:50%;background:var(--pri);color:#fff;display:grid;place-items:center;font-size:9px;flex:none">${i+1}</i><span>${t}</span></div>`).join('')}</div><div style="display:flex;flex-direction:column;gap:12px">${field('اسم القناة',input('مثال: متجر الرياض'),1)}${field('مفتاح API',pwinput(''))}${field('سيكرت الويبهوك',pwinput(''))}</div></div><div class="acts" style="margin-top:14px;justify-content:space-between"><button class="b g" data-act="slprev">السابق ${icon('arrow-right',12)}</button><button class="b p" disabled style="opacity:.55">التالي ${icon('arrow-left',12)}</button></div>`};
const slSteps=()=>`<div class="stepper" style="margin:16px auto;max-width:520px;justify-content:center">${SLSTEPS.map((x,i)=>`<span class="${i+1===SL.step?'on':i+1<SL.step?'done':''}" style="flex:none"><i>${i+1<SL.step?'✓':i+1}</i>${x}</span>`).join('')}</div>`;
const slDraw=()=>{$('#slst').innerHTML=slSteps();$('#slbody').innerHTML=slBody()};
P2('store-link','ربط متجر',()=>{SL={step:1,p:null};return `<div class="card sec" style="width:min(900px,100%);margin:0 auto"><div class="phead"><span></span><h3 style="font-size:16px">ربط متجر إلكتروني</h3><button class="b g" data-go="stores">إلغاء ${icon('arrow-left',12)}</button></div><div id="slst">${slSteps()}</div><div id="slbody">${slBody()}</div></div>`},{back:'stores',crumb:crumbs(['لوحة الدمج','stores'],'ربط متجر')});
ACT.slnext=()=>{if(SL.p){SL.step=2;slDraw()}};ACT.slprev=()=>{SL.step=1;slDraw()};
document.getElementById('screen').addEventListener('click',e=>{const b=e.target.closest('[data-plat]');if(!b||b.disabled)return;SL.p=b.dataset.plat;slDraw()},true);
let IC=null;
const icBox=()=>IC?`<span>${IC[1]}</span><button class="b sq g" style="height:22px;width:22px" data-act="icclear" aria-label="مسح">${icon('x',11)}</button>`:`<span>ابحث عن صنف...</span>${icon('chevron-down',13)}`;
const costCards=on=>[['المواد'],['الأجور والتشغيل'],['مصاريف أخرى'],['تكلفة الوحدة',1]].map(([l,h])=>`<div class="card stat" style="${h?'border-color:var(--pri)':''}"><b>${on?'0.00 ج.م.':'0.00'}</b><span class="l">${l}</span></div>`).join('');
const icDraw=()=>{const on=!!IC;
$('#icsub').textContent=on?IC[1]:'';$('#icbtn').innerHTML=icBox();
$('#icsave').disabled=!on;$('#icsave').style.opacity=on?1:.55;
$('#iccur').value=on?'EGP':'';$('#icprice').value=on?String(IC[2]):'0';
$('#iccards').innerHTML=costCards(on);
$('#icmargin').textContent=on?`${IC[2].toFixed(2)} ج.م. (100%)`:'0.00';$('#ictotal').textContent=on?'0.00 ج.م.':'0.00'};
PAGES['item-cost'].html=()=>{IC=null;return `<div data-form>${formHead('تكلفة صنف جديد','','<span id="icsub"></span>')}
<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:4">${field('الصنف المنتج',`<div class="ctl pickbtn" id="icbtn" data-act="pickItem" tabindex="0" role="button">${icBox()}</div>`,1)}${field('كمية التشغيلة',input('','1','inputmode="decimal"'),1)}${field('عملة التكلفة',input('','','disabled id="iccur"'))}${field('سعر البيع',input('','0','id="icprice"'))}</div><small class="mut">عدد الوحدات المنتجة من دفعة واحدة من هذه الوصفة</small></div><div class="card sec"><h4>تكلفة الوحدة</h4><div class="stats" style="margin-bottom:12px" id="iccards">${costCards(false)}</div><div class="cols" style="--n:3">${field('الهامش المستهدف (%)',input('','20'))}<div class="kv"><span>هامش الربح</span><b id="icmargin">0.00</b></div><div class="kv"><span>إجمالي التشغيلة</span><b id="ictotal">0.00</b></div></div></div></div>`};
ACT.icclear=()=>{IC=null;icDraw()};
window.__pickDone=it=>{if(ROUTE==='item-cost'){IC=it;icDraw();return true}return false};
})();

;
Object.assign(ICONS,{'printer':'<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>','lock':'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>','more-vertical':'<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>','paperclip':'<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>','eye':'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>'});
;

(()=>{
const {AD,tgo,em2,L2,P2,rt,crumbs,HR,MF,PJ,AS,MD,frm,dt,sel,badge,noteBox}=window.__b2;
const POS=['نقاط البيع','pos-screen'];
const CONFP='الإعدادات والبيانات الأساسية';
let POS_ITEMS=[];
let CART=[],PQ='';
const money=n=>egp(n).replace(' ج.م',' ج.م.');
const lineT=x=>x.p*x.q*(1-x.d/100);
const totals=()=>({sub:CART.reduce((s,x)=>s+x.p*x.q,0),tot:CART.reduce((s,x)=>s+lineT(x),0)});
const drawProds=()=>{const _pg=$('#pg2');if(!_pg)return;const q=PQ.trim();_pg.innerHTML=POS_ITEMS.filter(x=>!q||x[1].includes(q)||x[0].includes(q)).map(x=>`<button class="pc ${CART.some(c=>c.id===x[0])?'on':''}" data-padd="${window.__esc(x[0])}"><span class="sk ${x[3]===0?'z':x[3]<20?'lo':''}">${x[3]}</span><span class="pic">${icon('package',22)}</span><span class="n">${window.__esc(x[1])}</span><b>${money(x[2])}</b></button>`).join('')};
const drawCart=()=>{const t=totals(),dis=t.sub-t.tot;
$('#cl2').innerHTML=CART.length?CART.map((x,i)=>`<div class="cit"><div class="r1"><button class="x" data-prm="${i}" aria-label="حذف">${icon('x',12)}</button><b>${window.__esc(x.n)}</b><span>${money(lineT(x))}</span></div><div class="r2"><span class="dc"><input value="${x.d}" inputmode="decimal" data-pd="${i}" aria-label="خصم"><span>%</span></span><span class="qty"><button data-pq="${i}|1" aria-label="زيادة">+</button><b style="min-width:14px;text-align:center">${x.q}</b><button data-pq="${i}|-1" aria-label="إنقاص">−</button></span><span class="u">${money(x.p)}</span></div></div>`).join(''):'<div class="empty">أضف أصنافاً لبدء البيع</div>';
$('#psub').innerHTML=money(t.sub);$('#ptot').innerHTML=money(t.tot);$('#pdis').innerHTML=dis>0?`<span>خصومات الأصناف</span><b style="color:var(--green)">-${money(dis)}</b>`:'';
$('#ppay').disabled=!CART.length;$('#ppay').style.opacity=CART.length?1:.5;drawProds()};
window.__pos={get PRODS(){return POS_ITEMS},get CART(){return CART},redraw:drawProds,clear:function(){CART.length=0;drawCart()},totals:totals};
P2('pos-screen','شاشة البيع',()=>'');

document.getElementById('screen').addEventListener('click',e=>{
const a=e.target.closest('[data-padd]'),r=e.target.closest('[data-prm]'),q=e.target.closest('[data-pq]');
if(a){const x=POS_ITEMS.find(p=>p[0]===a.dataset.padd),f=CART.find(c=>c.id===x[0]);f?f.q++:CART.push({id:x[0],n:x[1],p:x[2],q:1,d:0});drawCart()}
if(r){CART.splice(+r.dataset.prm,1);drawCart()}
if(q){const [i,d]=q.dataset.pq.split('|').map(Number);CART[i].q=Math.max(1,CART[i].q+d);drawCart()}});
document.getElementById('screen').addEventListener('change',e=>{const d=e.target.closest('[data-pd]');if(d){CART[+d.dataset.pd].d=Math.min(100,Math.max(0,+d.value||0));setTimeout(drawCart,0)}});
ACT.pay2=()=>{if(!CART.length)return;const t=totals().tot;let amt=String(Math.round(t*100)/100);
modal('الدفع',`<div class="cols" style="--n:1">${field('رقم الموبايل (اختياري)',`<div class="phone"><span>EG +20 ${icon('chevron-down',10)}</span>${input('10xxxxxxxx','','inputmode="tel"')}</div>`)}</div><div style="margin:12px 0;font-size:22px;font-weight:800;color:var(--pri)">${money(t)}</div><div></div><div class="acts" style="margin:12px 0;gap:8px"><span style="width:120px"><select class="ctl"><option>نقدي</option><option>بطاقة</option><option>تحويل</option></select></span><div style="flex:1"><label style="font-size:10px;color:var(--mut)">المبلغ كاملاً</label>${input('',amt,'inputmode="decimal" id="payamt"')}</div></div>
<div class="keyp">${[7,8,9,4,5,6,1,2,3].map(n=>`<button type="button" data-key="${n}">${n}</button>`).join('')}</div>`,'إتمام الدفع');
const o=$('.over');const ft=o.querySelector('.mf,footer,.mfoot');
o.addEventListener('click',e=>{const k=e.target.closest('[data-key]');if(k){const i=$('#payamt');i.value=(i.dataset.t?i.value:'')+k.dataset.key;i.dataset.t=1}})};
const sub=(t,o={})=>o;
Object.assign(LISTS['pos-opening'],{addTo:'pos-opening-new',crumb:crumbs(POS,'فتح نقطة البيع')});
const pf=[['Cash','نقدي']];
P2('pos-opening-new','قيد فتح نقطة بيع جديد',()=>frm('قيد فتح نقطة بيع جديد',[
['عام',3,[['الخزينة',sel('اختر...').replace('<select','<select id="posTrea" data-pos-trea="1"'),1],['الكاشير',sel('اختر...').replace('<select','<select id="posCashier"'),1],['ملف نقطة البيع',sel('اختر...').replace('<select','<select id="posTerm"')+'<button class="b g" style="width:100%;margin-top:4px" data-go="pos-profile-new">'+icon('plus',12)+' إنشاء ملف نقطة بيع جديد</button>',1],['شركة',sel('اختر...',['*'+__CO()]),1],['بداية الفترة',input('',window.__now(),'type="datetime-local" disabled'),1]]],
['تفاصيل الرصيد الافتتاحي',1,[['',`<div class="note">الرصيد الافتتاحي بيتسجل نقدي على الخزينة المختارة فوق.</div>`]]]]),
{up:'pos-opening',crumb:crumbs(POS,['فتح نقطة البيع','pos-opening'],'قيد فتح نقطة بيع جديد')});
P2('pos-closing-new','قيد إقفال نقطة بيع جديد',()=>frm('قيد إقفال نقطة بيع جديد',[
['عام',3,[['قيد الافتتاح',sel('اختر...'),1],['أمين الصندوق',sel('اختر...').replace('<select','<select disabled'),1],['بداية الفترة',input('','','type="datetime-local" disabled'),1],['نهاية الفترة',input('','','type="datetime-local"'),1],['أمين الصندوق',sel('اختر...').replace('<select','<select disabled'),1],['تاريخ القيد',dt(),1],['وقت القيد',input('',window.__nowTime(),'type="time" step="1"'),1],['الرصيد المعدود',input('0.00','','inputmode="decimal" id="posCounted"'),1]]],
['تسوية المدفوعات',1,[['',`<div class="tw"><table><thead><tr><th>طريقة الدفع</th><th>المبلغ الافتتاحي</th><th>المتوقع</th><th>الإغلاق</th><th>الفرق</th></tr></thead><tbody><tr><td colspan="5" class="mut" style="text-align:center">لا توجد صفوف</td></tr></tbody></table></div>`]]]],{badge:false}),
{up:'pos-closing',crumb:crumbs(POS,['إقفال نقطة البيع','pos-closing'],'قيد إقفال نقطة بيع جديد')});
L2('pos-merge',{t:'دمج الفواتير',count:0,pills:['مسودة','معتمد','ملغي'],pillCol:3,crumb:crumbs(POS,'دمج الفواتير'),cols:[['الاسم',160],['قيد الإغلاق',150],['التاريخ',110],['الحالة',100],['العميل',140],['الدمج بناءً على',150]],noadd:1},[]);
P2('pos-profile-new','ملف نقطة بيع جديد',()=>frm('ملف نقطة بيع جديد',[
['عام',3,[['الاسم',input('أدخل اسم الملف الشخصي'),1],['شركة',sel('اختر...',['*'+__CO()]),1],['المستودع',sel('اختر...',['*المخازن']),1],['العملة',sel('اختر...',['*جنيه مصري']),1],['قائمة أسعار البيع الافتراضية',sel('اختر...',['*أسعار البيع'])],['عنوان الشركة',sel('اختر...')]]],
['المستخدم المعيّن',1,[['',sel('اختر مستخدمًا...')]]]],{mid:`<div class="tabsw" style="margin-bottom:14px"><button class="on"><i>1</i>الإعداد الأساسي</button></div>`}),
{up:'pos-profiles',crumb:crumbs(POS,[CONFP,'pos-config-hub'],['ملفات نقاط البيع','pos-profiles'],'ملف نقطة بيع جديد')});
const oldCfg=PAGES['pos-config'].html;
PAGES['pos-config'].html=()=>oldCfg()+`<div class="card sec"><h4>الأدوار المؤهلة لمستخدمي نقاط البيع</h4><p class="mut">يمكن تعيين مستخدمي النظام المطابقين الذين لديهم أي دور محدد لملف نقطة بيع واحد. تبقى التغييرات الحالية كما هي عند تغيير هذه القائمة.</p>${['Sales Manager','System Manager','Cashier'].map(r=>`<div class="rowc"><button class="b sq g" aria-label="حذف" style="color:var(--red)">${icon('trash-2',13)}</button><input class="ctl" value="${r}" style="flex:1"></div>`).join('')}</div><div class="card sec"><h4>إعدادات إضافية</h4><div class="kv"><span><b>إنشاء قيود يومية لمبلغ الباقي</b><br><small class="mut">يسجل مبلغ الباقي المحدد في دفتر الأستاذ عند دمج فواتير نقطة البيع. لا ينتج ذلك قيود دفع.</small></span>${sw('',0)}</div></div><div class="card sec"><h4>تصنيفات نقطة البيع</h4><div class="acts"><input class="ctl" placeholder="اسم التصنيف" style="flex:1">${btn('إضافة تصنيف','','p','disabled style="opacity:.55"')}</div><p class="mut" style="text-align:center;margin-top:12px">لا توجد تصنيفات بعد.</p></div><div>${btn('حفظ','save','p','data-act="save"')}</div>`;
Object.assign(PAGES['pos-config'],{up:'pos-config-hub',crumb:crumbs(['إعدادات إدارة العملاء'])});
const cfgHub2=(ic,kick,title,sections)=>`<div class="card sec phead"><div class="ptitle"><span class="chip violet">${icon(ic)}</span><div><small class="kick">${kick}</small><h2>${title}</h2><small>إدارة إعدادات الوحدة وبياناتها الأساسية من مكان واحد.</small></div></div><div class="sbox" style="margin:0;max-width:240px">${icon('search')}<input placeholder="البحث في الإعدادات والبيانات الأساسية..." aria-label="بحث"></div></div>${sections.map(([h,n,cs])=>`<h3>${h} <span class="count">${n}</span></h3><div class="cards3">${cs.map(mcard).join('')}</div>`).join('')}`;
P2('pos-config-hub','الإعدادات والبيانات الأساسية',()=>cfgHub2('store','نقاط البيع','إعدادات نقاط البيع',[['إعدادات الوحدة',1,[['settings','إعدادات نقطة البيع','تهيئة إعدادات نقطة البيع لهذه الوحدة.','pos-config','إعداد']]],['البيانات الأساسية',1,[['store','ملفات نقاط البيع','عرض وإدارة ملفات نقاط البيع.','pos-profiles']]]]),{crumb:crumbs(POS,CONFP)});
P2('hr-config','الإعدادات والبيانات الأساسية',()=>cfgHub2('users','الموارد البشرية','إعدادات الموارد البشرية',[['البيانات الأساسية',17,[['building','الأقسام','عرض وإدارة الأقسام.','departments'],['briefcase','المسميات الوظيفية','عرض وإدارة المسميات الوظيفية.','job-titles'],['layers','درجات الموظفين','عرض وإدارة درجات الموظفين.','employee-grades'],['map-pin','الفروع','عرض وإدارة الفروع.'],['user-check','أنواع التوظيف','عرض وإدارة أنواع التوظيف.'],['tag','أنواع الإجازات','عرض وإدارة أنواع الإجازات.']]]]),{crumb:crumbs(HR,CONFP)});
P2('prj-config','الإعدادات والبيانات الأساسية',()=>cfgHub2('folder-kanban','المشاريع','إعدادات المشاريع',[['إعدادات الوحدة',1,[['settings','إعدادات المشاريع','تهيئة إعدادات المشاريع لهذه الوحدة.','prj-settings','إعداد']]],['البيانات الأساسية',5,[['network','أنواع المشاريع','عرض وإدارة أنواع المشاريع.','project-types'],['tag','أنواع المهام','عرض وإدارة أنواع المهام.'],['file-text','قوالب المشاريع','عرض وإدارة قوالب المشاريع.']]]]),{crumb:crumbs(PJ,CONFP)});
P2('mfg-config','الإعدادات والبيانات الأساسية',()=>cfgHub2('factory','التصنيع','إعدادات التصنيع',[['إعدادات الوحدة',1,[['settings','إعدادات التصنيع','تهيئة إعدادات التصنيع لهذه الوحدة.','settings-mfg','إعداد']]],['البيانات الأساسية',9,[['wrench','العمليات','عرض وإدارة العمليات.'],['layers','مراحل التصنيع','عرض وإدارة مراحل التصنيع.'],['workflow','مسارات الإنتاج','عرض وإدارة مسارات الإنتاج.']]]]),{crumb:crumbs(MF,CONFP)});
Object.assign(LISTS.assets,{pills:['مسودة','معتمد','مهلك جزئياً','مهلك كلياً','مباع','ملغي']});
rt('نقاط البيع',{'إقفال نقطة البيع':'pos-closing','فواتير نقاط البيع':'pos-invoices','دمج الفواتير':'pos-merge','إعدادات نقاط البيع':'pos-config'});
P2('invoice-view','فاتورة مبيعات',()=>`<div data-form><div class="phead"><div class="ptitle"><button class="b sq g" data-go="pos-invoices" aria-label="رجوع">${icon('arrow-right',14)}</button><h2 id="ivTitle">لم يُسجَّل</h2><span class="badge2 pos">نقطة بيع</span>${tgo('مدفوعة')}</div><div class="acts">${btn('تعديل الحقول (3)','sliders-horizontal','','data-act="na"')}${btn('إلغاء','x','','data-act="na" style="color:var(--red);border-color:#f3b4b4"')}${btn('عرض المدفوعات','credit-card','','data-act="payments"')}</div></div><div class="card sec"><b>${icon('paperclip',12)} رفع الفاتورة / الإيصال</b><div class="vis" style="margin-top:10px;padding:28px;border-style:dashed;border-color:var(--pri)">${icon('upload',20)}<br><b style="color:var(--ink)">اسحب وأفلت الملفات هنا، أو انقر للتصفح</b><br><small>Word, Excel, صور, PDF</small></div></div><div class="card sec"><div class="cols" style="--n:4">${field('العميل',input('','لم يُسجَّل','disabled'),1)}${field('تاريخ القيد',input('','لم يُسجَّل','disabled'),1)}${field('تاريخ الاستحقاق',input('','لم يُسجَّل','disabled'),1)}${field('العملة',input('','لم يُسجَّل','disabled'))}${field('المستودع',input('','لم يُسجَّل','disabled'),1)}</div></div><div class="card sec"><div class="pills">${['خدمة','معدل ضريبة','الخصم','متكرر'].map((x,i)=>`<button class="${i==2?'on':''}">${x}</button>`).join('')}</div><h4>الأصناف</h4><div class="tw"><table style="min-width:640px"><thead><tr><th>الصنف</th><th>وحدة القياس</th><th>الكمية</th><th>السعر</th><th>الخصم</th><th>المبلغ</th></tr></thead><tbody id="ivItems"><tr><td colspan="6" class="mut" style="text-align:center">…</td></tr></tbody></table></div></div></div>`,
{up:'pos-invoices',crumb:crumbs(['المبيعات'],['فواتير المبيعات','invoices'],'لم يُسجَّل')});
ACT.payments=()=>modal('المدفوعات المرتبطة',`<p class="mut">جميع قيود الدفع وقيود اليومية المخصصة لهذه الفاتورة.</p><b style="display:block;margin:10px 0 6px;font-size:10px">المدفوعات المسجلة على هذه الفاتورة</b><div class="card" style="padding:12px;display:flex;justify-content:space-between;align-items:center"><div><b>لم يُسجَّل</b><br><small class="mut" dir="ltr">لم يُسجَّل</small></div><b style="color:var(--pri)">${(window.__ivInv&&window.__ivInv.paid!=null)?money(window.__ivInv.paid):'لم يُسجَّل'}</b></div>`);
Object.assign(LISTS.invoices,{open:'invoice-view'});
document.getElementById('screen').addEventListener('click',e=>{const tr=e.target.closest('tr[data-row]');if(!tr||e.target.closest('input,button,a'))return;const d=LISTS[ROUTE];if(d&&d.open){try{window.__docNo=(function(){try{for(var _i=0;_i<tr.cells.length;_i++){var _t=String(tr.cells[_i].textContent||'').trim();if(_t)return _t}return ''}catch(e){return ''}})();window.__docId='';try{var _rid=tr.getAttribute('data-id')||'';if(_rid){window.__docId=_rid}else{var _rr=tr.getAttribute('data-row');if(_rr&&!/^[0-9]+$/.test(_rr)){window.__docId=_rr}else{var _st=window.__LST&&window.__LST[ROUTE],_rw=_st&&_st.raw&&_st.raw[Number(_rr)];if(_rw&&_rw.id)window.__docId=_rw.id;}}if(!window.__docId&&window.__docNo&&window.__resolveDocId){window.__resolveDocId(ROUTE,window.__docNo);}window.__dnvFor=null;window.__veh=null;window.__vehFor=null;window.__emp=null;window.__empFor=null;window.__ivDone=null;window.__ivBusy=null}catch(_){try{window.__swallow&&window.__swallow('L2606',_)}catch(_){}}}catch(_){try{window.__swallow&&window.__swallow('L2606',_)}catch(_){}}if(!window.__docId&&window.__docNo&&window.__resolveDocId){window.__resolveTarget=d.open;window.__resolveDocId(ROUTE,window.__docNo)}else{openRoute(d.open)}}},true);
LISTS.departments.addTo='dept-new';LISTS['job-titles'].addTo='jobtitle-new';LISTS.bom.addTo='bom-new';LISTS['work-orders'].addTo='wo-new';
P2('dept-new','قسم جديد',()=>frm('قسم جديد',[
['المعلومات الأساسية',3,[['الاسم بالإنجليزية',input('الاسم بالإنجليزية'),1],['الاسم بالعربية',input('الاسم بالعربية'),1],['كود القسم',input('','','dir="ltr"'),1],['مدير القسم','<select class="ctl" data-sv-emp="1"><option value="">بدون</option></select>',1],['الشركة',sel('اختر...',['*'+__CO()])+'<small class="mut">الأقسام خاصة بالشركة.</small>',1],['القسم الرئيسي',sel('اختر...')+'<small class="mut">اتركه فارغاً لجعلها مجموعة رئيسية</small>']]]],
{mid:`<div class="card sec" style="margin-bottom:14px"><div class="kv"><span><b>${icon('layers',12)} يمكن أن تحتوي على مجموعات فرعية</b><br><small class="mut">فعّل هذا الخيار إذا كان هذا القسم سيحتوي على أقسام فرعية. لا يمكن تعيين الموظفين مباشرة لقسم مجموعة.</small></span>${sw('',0)}</div></div>`,badge:false}),
{up:'departments',crumb:crumbs(MD,['الأقسام','departments'],'قسم جديد')});
P2('jobtitle-new','مسمى وظيفي جديد',()=>frm('مسمى وظيفي جديد',[['',2,[['كود المسمى',input('','','dir="ltr"'),1],['الاسم بالإنجليزية',input('الاسم بالإنجليزية'),1],['الاسم بالعربية',input('الاسم بالعربية'),1]]],['',1,[['الوصف','<textarea class="ctl" placeholder="الوصف" rows="4"></textarea>']]]],{badge:false}),
{up:'job-titles',crumb:crumbs(MD,['المسميات الوظيفية','job-titles'],'مسمى وظيفي جديد')});
P2('bom-new','قائمة مواد جديدة',()=>frm('قائمة مواد جديدة',[
['',3,[['كود قائمة المواد',input('','','dir="ltr"'),1],['المنتج النهائي',sel('اختر...'),1],['الكمية',input('','1','inputmode="decimal"'),1],['عملة التكلفة',sel('اختر...',['*جنيه مصري']),1]]],
['إعداد الإنتاج',1,[['مسار الإنتاج',sel('اختر...')]]],
['المواد الخام',1,[['',`<div class="tw"><table><thead><tr><th>خامة التصنيع</th><th>الكمية</th><th>السعر</th><th>المبلغ</th></tr></thead><tbody><tr><td colspan="4" class="mut" style="text-align:center">لا توجد أصناف مضافة</td></tr></tbody></table></div>`]]]],{pre:btn('تعديل الحقول (2)','sliders-horizontal','','data-act="na"'),badge:false}),
{up:'bom',crumb:crumbs(MF,['قائمة المواد','bom'],'قائمة مواد جديدة')});
P2('wo-new','أمر تشغيل جديد',()=>frm('أمر تشغيل جديد',[
['',2,[['الصنف',sel('اختر...'),1],['قائمة المواد',sel('اختر...').replace('<select','<select disabled'),1],['الكمية',input('','1','inputmode="decimal"'),1],['مستودع المواد الخام',sel('اختر...'),1],['مستودع تحت التشغيل',sel('اختر...'),1],['التاريخ المخطط',dt(window.__todayLocal?window.__todayLocal():new Date().toISOString().slice(0,10))],['مستودع المنتجات التامة',sel('اختر...'),1],['المشاريع',sel('اختر...')]]], ['زمن',1,[['تاريخ الانتهاء المخطط له',input('اختر تاريخ ووقت...','','type="datetime-local"')]]]],{pre:btn('تعديل الحقول (4)','sliders-horizontal','','data-act="na"'),badge:false}), {up:'work-orders',crumb:crumbs(MF,['أوامر التشغيل','work-orders'],'أمر تشغيل جديد')}); LISTS['leave-requests'].open='leave-view'; P2('leave-view','طلب إجازة',()=>`<div data-form>${formHead('طلب إجازة',tgo('موافق عليه'))}<div class="note" style="margin-bottom:14px">حدّد فترة الإجازة وراجع الأيام المحسوبة والرصيد المتاح قبل الاعتماد.</div><div class="card sec"><div class="top"><h4>تفاصيل طلب الإجازة</h4><label class="sw">${sw('نصف يوم',0).replace(/<\/?label[^>]*>/g,'')}</label></div><div class="cols" style="--n:2">${field('الموظف',input('','لم يُسجَّل','disabled'),1)}${field('نوع الإجازة',input('','لم يُسجَّل','disabled'),1)}${field('من',input('','لم يُسجَّل','disabled'),1)}${field('إلى',input('','لم يُسجَّل','disabled'),1)}${field('معتمد الإجازة',input('','لم يُسجَّل','disabled'))}</div><div class="cols" style="--n:3;margin-top:12px">${field('إجمالي أيام الإجازة',input('','لم يُسجَّل','disabled'))}${field('رصيد الإجازات قبل تقديم الطلب',input('','لم يُسجَّل','disabled'))}${field('رصيد الإجازات بعد تقديم الطلب',input('','لم يُسجَّل','disabled'))}</div></div></div>`,{up:'leave-requests',crumb:crumbs(HR,['طلبات الإجازة','leave-requests'],'لم يُسجَّل')});
const la=[];
L2('leave-alloc',{t:'تخصيصات الإجازات',nocount:1,add:'تخصيص إجازة جديد',sub:'امنح استحقاق الإجازة لفترة محددة قبل تقديم الموظفين لطلباتهم.',backTo:'leave-hub',date:0,pills:['مسودة','معتمد','ملغي'],pillCol:6,crumb:crumbs(HL2(),'تخصيصات الإجازات'),
cols:[['المعرف',150],['الاسم',150],['نوع الإجازة',120],['المخصص',90],['من',120],['إلى',120],['الحالة',100]]},
la.map(([a,b])=>[a,AD(b),'إجازة سنوية',21,AD('1 يناير 2026'),AD('31 ديسمبر 2026'),tgo('معتمد')]));
function HL2(){return ['الموارد البشرية','leave-hub']}
PAGES['leave-hub'].html=(o=>()=>o().replace(/(تخصيص استحقاقات الإجازات للموظفين\.<\/small><\/span>)/,'$1').replace('data-act="na"><span class="chip"><svg','data-go="leave-alloc"><span class="chip"><svg'))(PAGES['leave-hub'].html); L2('tasks',{t:'المهام',count:5,add:'مهمة جديدة',addTo:'task-new',date:1,pills:['مفتوح','جاري العمل','مكتمل','ملغي'],pillCol:4,crumb:crumbs(PJ,'المهام'), stats:[['users','violet','لم يُسجَّل','إجمالي المهام'],['clock','red','لم يُسجَّل','مفتوح'],['wrench','orange','لم يُسجَّل','جاري العمل'],['circle-check','green','لم يُسجَّل','مكتمل']], cols:[['المعرف',150],['الموضوع',200],['المشروع',110],['الأولوية',110],['الحالة',100]]}, [].map(([a,b,c])=>[a,AD(b),c,tgo('متوسطة','blue'),tgo('مفتوح','blue')]));
rt('المشاريع',{'المهام':'tasks'});
const exec=()=>`<div class="phead"><div class="ptitle"><div><span class="kick">حزمة التقرير اليومي</span><h2 style="font-size:20px">الملخص التنفيذي اليومي</h2></div></div></div><div class="card sec"><div class="cols" style="--n:4">${field('الشركة',sel('اختر...',['*'+__CO()]),1)}${field('من تاريخ',dt(window.__todayLocal?window.__todayLocal():new Date().toISOString().slice(0,10)))}${field('إلى تاريخ',dt(window.__todayLocal?window.__todayLocal():new Date().toISOString().slice(0,10)))}${field('كما في تاريخ',dt(window.__todayLocal?window.__todayLocal():new Date().toISOString().slice(0,10)))}</div><div style="margin-top:12px"></div></div><div class="stats" style="padding:0">${[['السجلات','13'],['يتطلب المتابعة','13'],['القيمة الرئيسية','0.00 ج.م.']].map(([l,v])=>`<div class="card stat"><span class="l">${l}</span><b style="font-size:22px">${v}</b></div>`).join('')}</div><div class="card sec"><span class="tag2 violet">التوزيع</span><h4 style="border:0">التصور البياني للتقرير</h4><svg viewBox="0 0 120 70" style="width:200px;display:block;margin:auto"><circle cx="60" cy="60" r="44" fill="none" stroke="#2f7bf0" stroke-width="22" stroke-dasharray="276" stroke-dashoffset="0" transform="rotate(180 60 60)"/></svg></div>`;
P2('report-exec','الملخص التنفيذي اليومي',exec,{up:'reports',crumb:crumbs(['التقارير','reports'],['العمليات اليومية','reports'],'الملخص التنفيذي')});
window.__b2.RPX=1;
document.getElementById('screen').addEventListener('click',e=>{const c=e.target.closest('.rc');if(c&&c.querySelector('b')?.textContent==='الملخص التنفيذي'&&e.target.closest('.go2')){e.stopPropagation();openRoute('report-exec')}},true);
})();
(()=>{
const AD=v=>String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const crumbs=(...p)=>p.map(x=>Array.isArray(x)?`<span class="crumb" ${x[1]?`data-crumb="${x[1]}"`:''}>${x[0]}</span>`:`<span>${x}</span>`).join(' <span class="mut">‹</span> ');
const L3=(k,d,r)=>{LISTS[k]={...d,rows:()=>[]}};
const P3=(k,t,h,rest={})=>{PAGES[k]={t,html:h,...rest}};
const rt=(sec,map)=>{ROUTES2[sec]=Object.assign(ROUTES2[sec]||{},map)};
const bdg='<span class="unsaved" hidden>تغييرات غير محفوظة</span>';
const dt=(v='')=>input('اختر تاريخ...',v,'type="date"');
const sel=(ph='اختر...',o=[])=>select2(o,ph);
const ok=t=>tg(t,'green');
const frm=(title,cards,o={})=>`<div data-form>${formHead(title,(o.pre||'')+bdg+(o.del?btn('حذف','','','data-act="na" style="color:var(--red);border-color:var(--red)"'):'')+btn('حفظ','save','p','data-act="save"'))}${o.note?`<div class="note" style="margin-bottom:14px">${o.note}</div>`:''}${o.top||''}${cards.map(([t,n,fs,hint])=>`<div class="card sec" style="margin-bottom:14px">${t?`<h4>${t}</h4>`:''}${hint?`<p class="mut" style="margin:-4px 0 12px">${hint}</p>`:''}<div class="cols" style="--n:${n}">${fs.map(([l,c,r])=>field(l,c,r)).join('')}</div></div>`).join('')}</div>`;
const toggleRow=(t,h,on=0)=>`<div class="card sec" style="margin-bottom:14px"><div class="kv"><span><b style="color:var(--ink)">${t}</b><br><small class="mut">${h}</small></span>${sw('',on)}</div></div>`;
const FL='إدارة الأسطول',HRs='الموارد البشرية',FIN='المالية',ACC='المحاسبة',CRMs='إدارة العملاء';
L3('drivers',{t:'السائقين',count:2,add:'جديد',addTo:'driver-new',pills:['نشط','موقوف','غادر'],pillCol:2,crumb:crumbs(FL,'السائقين'),
cols:[['ID',200],['الاسم الكامل',190],['الحالة',100],['الناقل',140],['موظف',130],['رقم الرخصة',140],['تاريخ',110]]},
[].map(([a,b,c])=>[a,b,ok('نشط'),'','',c,AD('30 د')]));
L3('vehicles',{t:'المركبات',count:1,add:'جديد',crumb:crumbs(FL,'المركبات'),cols:[['لوحة السيارة',150],['الحالة',100],['العلامة التجارية',150],['الموديل',150],['السائق',150]]},
[]);
P3('vehicle-view','مركبة',()=>{const v=(window.__veh||{});return frm(v.plate||v.code||'مركبة جديدة',[['المعلومات الأساسية',3,[['الكود',input('مطلوب',(v.code)==null?'':String(v.code).replace(/"/g,'&quot;'),''),1],['لوحة السيارة',input('مطلوب',(v.plate)==null?'':String(v.plate).replace(/"/g,'&quot;'),''),1],['الحالة',sel('اختر...',['متاحة','في رحلة','صيانة','موقوفة'].map(x=>(v.status===x?'*':'')+x)),1],['النوع',input('النوع',(v.type)==null?'':String(v.type).replace(/"/g,'&quot;'),''),1],['العلامة التجارية',input('العلامة التجارية',(v.make)==null?'':String(v.make).replace(/"/g,'&quot;'),''),1],['الموديل',input('الموديل',(v.model)==null?'':String(v.model).replace(/"/g,'&quot;'),''),1],['سنة الصنع',input('سنة الصنع',(v.year)==null?'':String(v.year).replace(/"/g,'&quot;'),'inputmode="numeric"'),1],['السعة (طن)',input('السعة (طن)',(v.capacityTons)==null?'':String(v.capacityTons).replace(/"/g,'&quot;'),'inputmode="decimal"'),1],['آخر صيانة',input('',v.lastMaintenanceOn?String(v.lastMaintenanceOn).slice(0,10):'','type="date"'),1],['السائق',sel('اختر...',[]),1],['هاتف السائق',input('هاتف السائق',(v.driverPhone)==null?'':String(v.driverPhone).replace(/"/g,'&quot;'),'readonly'),1],['ملاحظات',input('ملاحظات',(v.notes)==null?'':String(v.notes).replace(/"/g,'&quot;'),''),1]]]],{del:0,note:'',top:`<div class="grid g4" style="margin-bottom:14px">${[['settings','violet',v.tripsCount==null?'لم يُسجَّل':String(v.tripsCount),'إجمالي الرحلات'],['chart-line','blue',v.openTrips==null?'لم يُسجَّل':String(v.openTrips),'رحلات مفتوحة'],['clock','orange',v.lastTripDate&&window.fmtDate?window.fmtDate(v.lastTripDate):'لم يُسجَّل','آخر رحلة'],['settings','green',v.lastMaintenanceOn&&window.fmtDate?window.fmtDate(v.lastMaintenanceOn):'لم يُسجَّل','آخر صيانة']].map(([i,c,v2,l])=>`<div class="card kcrm"><span class="chip ${c}">${icon(i,15)}</span><b style="font-size:15px">${v2}</b><span class="mut">${l}</span></div>`).join('')}</div>`})},{up:'vehicles',crumb:crumbs(FL,['المركبات','vehicles'],'مركبة')});
P3('trip-new','رحلة توصيل جديدة',()=>frm('رحلة توصيل جديدة',[['التفاصيل',3,[['الشركة',sel('اختر...',['*'+__CO()]),1],['الحالة',sel('اختر...',['*مسودة']),1],['وقت المغادرة',input('وقت المغادرة','','type="datetime-local"'),1],['موعد العودة المخطط',input('موعد العودة المخطط','','type="datetime-local"')]]],['تفاصيل الإرسال',2,[['السائق',sel('اختر...',[]),1],['المركبة',sel('اختر...',[]),1]]]],{note:'خطط المسار واعتمد الرحلة، ثم سلّم العهدة بشكل مستقل.'}),{up:'drivers',crumb:crumbs(FL,['رحلات التوصيل','drivers'],'جديد')});
rt(FL,{'السائقين':'drivers','المركبات':'vehicles','رحلات التوصيل':'trip-new'});try{Object.assign(LISTS.employees,{open:'employee-view'})}catch(e){try{window.__swallow&&window.__swallow('L2653',e)}catch(_){}}try{Object.assign(LISTS.vehicles,{open:'vehicle-view',addTo:'vehicle-view'})}catch(e){try{window.__swallow&&window.__swallow('L2653',e)}catch(_){}}
{const E=LISTS['employees'];if(E){Object.assign(E,{rows:()=>[],stats:[['users','violet','لم يُسجَّل','إجمالي الموظفين'],['user-check','green','لم يُسجَّل','نشط'],['ban','orange','لم يُسجَّل','منتهي الخدمة']]})}}
const qa=[['خطاب استلام العمل'],['شهادة تعريف بالعمل'],['شهادة تعريف بالراتب'],['شهادة خبرة'],['إضافة حساب مستفيد'],['تعيين كمندوب مبيعات']];
P3('employee-view','موظف',()=>{const v=(window.__emp||{});return frm(v.name||'موظف جديد',[['المعلومات الأساسية',3,[['الاسم',input('مطلوب',(v.name)==null?'':String(v.name).replace(/"/g,'&quot;'),''),1],['المسمى الوظيفي',input('المسمى الوظيفي',(v.jobTitle)==null?'':String(v.jobTitle).replace(/"/g,'&quot;'),''),1],['القسم',sel('اختر...',[]),1],['الدرجة الوظيفية',sel('اختر...',[]),1],['الراتب الأساسي',input('0.00',(v.baseSalary)==null?'':String(v.baseSalary).replace(/"/g,'&quot;'),'inputmode="decimal"'),1],['الحالة',sel('اختر...',['نشط','منتهي الخدمة'].map(x=>(v.status===x?'*':'')+x)),1],['تاريخ الالتحاق',input('',v.hiredAt?String(v.hiredAt).slice(0,10):'','type="date"'),1],['نوع الإجازة',sel('اختر...',[]),1]]],['البيانات الشخصية',3,[['الرقم القومي',input('الرقم القومي',(v.nationalId)==null?'':String(v.nationalId).replace(/"/g,'&quot;'),''),1],['تاريخ الميلاد',input('',v.birthDate?String(v.birthDate).slice(0,10):'','type="date"'),1],['الحالة الاجتماعية',input('الحالة الاجتماعية',(v.maritalStatus)==null?'':String(v.maritalStatus).replace(/"/g,'&quot;'),''),1],['المؤهل',input('المؤهل',(v.qualification)==null?'':String(v.qualification).replace(/"/g,'&quot;'),''),1],['الهاتف',input('الهاتف',(v.phone)==null?'':String(v.phone).replace(/"/g,'&quot;'),''),1],['البريد الإلكتروني',input('البريد الإلكتروني',(v.email)==null?'':String(v.email).replace(/"/g,'&quot;'),''),1],['العنوان',input('العنوان',(v.address)==null?'':String(v.address).replace(/"/g,'&quot;'),''),1]]],['التأمين والبنك',3,[['رقم التأمين',input('رقم التأمين',(v.insuranceNo)==null?'':String(v.insuranceNo).replace(/"/g,'&quot;'),''),1],['بداية التأمين',input('',v.insuranceStart?String(v.insuranceStart).slice(0,10):'','type="date"'),1],['البنك',input('البنك',(v.bankName)==null?'':String(v.bankName).replace(/"/g,'&quot;'),''),1],['الفرع',input('الفرع',(v.bankBranch)==null?'':String(v.bankBranch).replace(/"/g,'&quot;'),''),1],['رقم الحساب',input('رقم الحساب',(v.bankAccount)==null?'':String(v.bankAccount).replace(/"/g,'&quot;'),''),1]]],['جهة الاتصال في الطوارئ',3,[['اسم جهة الطوارئ',input('اسم جهة الطوارئ',(v.emergencyName)==null?'':String(v.emergencyName).replace(/"/g,'&quot;'),''),1],['هاتف الطوارئ',input('هاتف الطوارئ',(v.emergencyPhone)==null?'':String(v.emergencyPhone).replace(/"/g,'&quot;'),''),1],['صلة القرابة',input('صلة القرابة',(v.emergencyRelation)==null?'':String(v.emergencyRelation).replace(/"/g,'&quot;'),''),1]]]],{del:0,note:''})},{up:'employees',crumb:crumbs(HRs,['الموظفون','employees'],'موظف')});
/* v1124: job-opening مش نسخة مكررة — المفتاح مستخدم لشاشتين مختلفتين (نموذج «الوظيفة» هنا، و«مسميات وظيفية» عند 10871) */
P3('job-opening','الوظيفة',()=>frm('الوظيفة',[['',2,[['القسم',sel('اختر...',['*الموارد البشرية'])],['المسمى الوظيفي المعتمد',sel('اختر...',['*مدير الموارد البشرية']),1],['الشركة',sel('اختر...',['*'+__CO()])],['الحالة',input('','Open')],]]],{pre:ok('مفتوح')}),{up:'employees',crumb:crumbs(HRs,'الوظائف المتاحة','لم يُسجَّل')});
document.addEventListener('click',e=>{const td=e.target.closest('#screen td.k, #screen td:first-child');const a=e.target.closest('[data-go="vehicle-view"]');});
const lines=n=>Array.from({length:n},()=>`<tr><td>${sel('اسم الحساب')}</td><td>${sel('مركز التكلفة')}</td><td>${sel('حساب الضريبة')}</td><td>${input('','0','disabled')}</td><td>${sel('',['*جنيه مصري'])}</td><td>${input('','0.00','inputmode="decimal"')}</td><td>${input('','0.00','inputmode="decimal"')}</td><td>${input('الوصف...')}</td><td><button class="b sq g" data-rmrow aria-label="حذف">${icon('x',12)}</button></td></tr>`).join('');
P3('journal-new','قيد يومية جديد',()=>`<div data-form>${formHead('قيد يومية جديد',bdg+btn('حفظ','save','p','data-act="save"'))}
<div class="card sec" style="margin-bottom:14px"><h4>تفاصيل القيد</h4><p class="mut" style="margin:-4px 0 12px">اختر الشركة القانونية وتاريخ القيد ونوعه والأبعاد المحاسبية المشتركة.</p><div class="cols" style="--n:3">${field('نوع القيد',sel('اختر...',['*قيد يومية']),1)}${field('تاريخ القيد',dt(window.__todayLocal?window.__todayLocal():new Date().toISOString().slice(0,10)),1)}${field('الشركة',sel('اختر...',['*'+__CO()]))}</div></div><div class="card sec"><h4>القيود المحاسبية</h4><p class="mut" style="margin:-4px 0 12px">أدخل سطورًا متوازنة مدينة ودائنة.</p><div class="tw"><table style="min-width:1100px"><thead><tr><th style="width:190px">الحساب</th><th>مركز التكلفة</th><th>ضريبة القيمة المضافة</th><th style="width:90px">مبلغ الضريبة</th><th style="width:130px">العملة / السعر</th><th style="width:120px">مدين (جنيه مصري)</th><th style="width:120px">دائن (جنيه مصري)</th><th>الوصف</th><th style="width:40px"></th></tr></thead><tbody id="jl">${lines(2)}</tbody></table></div><div class="acts" style="margin-top:10px">${btn('إضافة سطر','plus','g','data-act="jladd"')}</div></div></div>`,{up:'journal-entries',crumb:crumbs(FIN,['قيود اليومية','journal-entries'],'قيد يومية جديد')});
ACT.jladd=()=>$('#jl').insertAdjacentHTML('beforeend',lines(1));
document.addEventListener('click',e=>{const r=e.target.closest('[data-rmrow]');if(r)r.closest('tr').remove()});
if(LISTS['journal-entries'])LISTS['journal-entries'].addTo='journal-new';
/* v1049: القوايم اللى ليها شاشة إضافة لازم addTo — assets كانت بتقول «مش متوصل» وعندها asset-new */
if(LISTS['assets']&&window.PAGES&&PAGES['asset-new'])LISTS['assets'].addTo='asset-new';
/* v1049: leave-requests و advances مالهمش شاشة إضافة فى الملف (٠ نتائج) — الزرار لازم يختفى مش يقول «مش متوصل» */
/* v1067: شيل noAdd اللى كان بيخفى زرار الإضافة — الشاشتين اتبنوا بمودالات والزرار لازم يرجع */
try{['leave-requests','advances'].forEach(function(k){ if(LISTS[k]){ delete LISTS[k].noAdd } })}catch(e){}

P3('cost-center-new','مركز تكلفة جديد',()=>frm('مركز تكلفة جديد',[['المعلومات الأساسية',3,[['الاسم بالإنجليزية',input('الاسم بالإنجليزية'),1],['رقم مركز التكلفة',input('اختياري')],['مركز التكلفة الرئيسي',sel('اختياري')],['الشركة',sel('اختر...',['*'+__CO()])]]]],{top:''})+toggleRow('يمكن أن تحتوي على مجموعات فرعية','فعّل هذا الخيار إذا كان مركز التكلفة هذا سيحتوي على مراكز فرعية. لا يمكن تخصيص التكاليف مباشرة لمركز تكلفة مجموعة.'),{up:'cost-centers',crumb:crumbs(FIN,['مراكز التكلفة','cost-centers'],'جديد')});
if(PAGES['cost-centers']){const o=PAGES['cost-centers'].html;PAGES['cost-centers'].html=(...a)=>String(o(...a)).replace(/data-act="na"([^>]*>(?:(?!<\/button>)[\s\S])*?مركز تكلفة جديد)/,'data-go="cost-center-new"$1'.replace('$1','$1'))}
const coa=[];
try{window.__coa=coa;}catch(_){try{window.__swallow&&window.__swallow('L2668',_)}catch(_){}}
const buildCoaRows=()=>{const out=[];coa.forEach(([c,n,t,k,b,d])=>{const grp=!!k&&k[0]==='r';const ps=String(c).split('.');let par=ps.length===1?null:ps.slice(0,-1).join('.');if(par===null&&c!=='OUT'&&!/^\d/.test(String(c)))par='OUT';out.push({c,n,t,k,b,d,grp,parent:par});});const par3=new Set(out.map(o=>o.parent).filter(Boolean));out.forEach(o=>{o.hasKids=!!(o.grp&&par3.has(o.c));});return out;};
let coaRows=buildCoaRows();
try{
window.__coaRebuild=function(rows){
coa.length=0;
(rows||[]).forEach(function(r){coa.push(r)});
coaRows=buildCoaRows();
try{if(typeof ROUTE!=='undefined'&&ROUTE==='chart-of-accounts')openRoute('chart-of-accounts')}catch(e){try{window.__swallow&&window.__swallow('L2676',e)}catch(_){}}
};
}catch(_){try{window.__swallow&&window.__swallow('L2678',_)}catch(_){}}
const coaRow=r=>{const lv=r.lv||String(r.c).split('.').length;const top=r.grp&&lv===1;const root=top&&r.c!=='OUT';const pad=lv===1?'':(lv===2?'padding-inline-start:30px':'padding-inline-start:60px');const ic=(r.grp&&!top)?icon('folder-kanban',13)+' ':'';const ck=r.grp;const chev=ck?`<span class="coa-chev" aria-hidden="true">${icon('chevron-down',13)}</span>`:'';const isRootNode=(!r.parent||r.parent==='OUT');const hid=(lv===1||isRootNode)?'':' hidden';return `<tr class="${root?'coa-'+r.k+' ':''}${ck?'coa-grp':'coa-c'}"${ck?` data-coa-g="${r.c}" aria-expanded="false" tabindex="0" role="button"${r.hasKids?'':' data-coa-empty="1"'}`:''}${r.parent?` data-coa-parent="${r.parent}"`:''}${hid}><td dir="ltr" style="text-align:end">${r.c}</td><td style="${top?'font-weight:600':pad}">${chev}${ic}${r.n}</td><td class="mut">${r.t}</td><td>${r.b?`<b>${r.b} ج.م</b><small style="color:var(--${r.d=='مدين'?'green':'red'})">${r.d}</small>`:''}</td><td></td></tr>`;};
function coaSetGroup(g,open){const id=g.getAttribute('data-coa-g');g.setAttribute('aria-expanded',open?'true':'false');document.querySelectorAll('#screen tr[data-coa-parent="'+id+'"]').forEach(k=>{k.hidden=!open;const sub=k.getAttribute('data-coa-g');if(sub){if(!open)coaSetGroup(k,false);else if(k.getAttribute('aria-expanded')==='true')coaSetGroup(k,true);}});}
const coaToggle=g=>{if(g.getAttribute('data-coa-empty')==='1'){const nm=(g.cells[1]?g.cells[1].textContent:'').trim();toast('«'+nm+'» مفيهاش حسابات لسه، ضيف حساب من زرار «إضافة حساب»');return;}coaSetGroup(g,g.getAttribute('aria-expanded')==='false');};
P3('chart-of-accounts','شجرة الحسابات',()=>`<div class="phead"><div class="ptitle"><h2>شجرة الحسابات</h2></div><div class="acts">${btn('إضافة حساب','plus','p','data-act="coaadd"')}${btn('توسيع الكل','chevron-down','','data-act="coaexp"')}<div style="width:180px">${sel('',['*'+__CO()])}</div></div></div><div class="bar2" style="margin:14px 0"><div class="sbox" style="flex:1">${icon('search',14)}<input id="coaq" placeholder="ابحث في الحسابات بالاسم أو الرقم أو النوع..." aria-label="بحث"></div></div><div class="tw"><table class="coa" style="min-width:760px"><thead><tr><th style="width:90px">الكود</th><th>اسم الحساب</th><th style="width:170px">نوع الحساب</th><th style="width:170px">الرصيد</th><th style="width:90px">الإجراءات</th></tr></thead><tbody></tbody></table></div>`,{crumb:crumbs(FIN,'شجرة الحسابات')});
document.addEventListener('click',e=>{const b=e.target.closest('#bankpills button');if(!b)return;
document.querySelectorAll('#bankpills button').forEach(x=>x.classList.toggle('on',x===b));
const t=b.getAttribute('data-btype')||'';let shown=0;
document.querySelectorAll('#screen .bankc').forEach(c=>{const m=!t||c.getAttribute('data-btype')===t;c.hidden=!m;if(m)shown++;});
const none=document.querySelector('#banknone');if(none)none.hidden=shown>0;});
ACT.coaexp=()=>{const gs=[...document.querySelectorAll('#screen tr[data-coa-g]')].filter(g=>!g.parentElement.closest('tr[hidden]'));const anyOpen=gs.some(g=>g.getAttribute('aria-expanded')!=='false');gs.forEach(g=>coaSetGroup(g,!anyOpen));};
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('#screen tr[data-coa-g]');if(g)coaToggle(g);});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' '&&e.key!=='Spacebar')return;const g=e.target.closest&&e.target.closest('#screen tr[data-coa-g]');if(g){e.preventDefault();coaToggle(g);}});
document.addEventListener('input',e=>{if(e.target.id==='coaq'){const q=e.target.value.trim();const rows=[...document.querySelectorAll('#screen .coa tbody tr')];if(q){rows.forEach(r=>{if(r.hasAttribute('data-coa-g'))coaSetGroup(r,true);r.hidden=!r.textContent.includes(q);});}else{rows.forEach(r=>r.hidden=false);}}});
ACT.coaadd=()=>modal('إضافة حساب',`<div class="cols" style="--n:1">${field('اسم الحساب (بالعربية)',input('اسم الحساب باللغة العربية'),1)}${field('اسم الحساب (بالإنجليزية)',input('اسم الحساب باللغة الإنجليزية'),1)}<div class="cols" style="--n:2">${field('رقم الحساب',input('e.g. 1100'))}${field('العملة',sel('',['*Default']))}</div>${field('الحساب الرئيسي',sel('اختر الحساب الرئيسي...',['1 الأصول','2 الالتزامات','3 حقوق الملكية']),1)}<div class="cols" style="--n:2">${field('فئة الحساب',sel('اختر...'))}${field('نوع الحساب',sel('اختر...'))}</div>${field('نوع التقرير',input('موروث من الحساب الأصلي','','disabled'))}<label class="sw" style="margin-top:8px"><input type="checkbox"> حساب مجموعة (مجلد)</label><label class="sw"><input type="checkbox"> مجمد</label></div>`,'حفظ');
const stabs=['الفواتير والفوترة','القيود اليومية','المحاسبة المؤجلة','الضرائب والعملات','التقارير','الطباعة'];
P3('acc-settings','إعدادات الحسابات',()=>`<div class="phead" style="margin-bottom:6px"><div class="ptitle"><div><h2>الإعدادات</h2><small>استخدم هذه الإعدادات لتحديد افتراضيات الشركة والتحكم في سلوك المبيعات والمشتريات والمخزون والموافقات والصلاحيات والأتمتة.</small></div></div></div><div class="set"><nav class="card setnav"><div class="sbox" style="margin:0 0 8px">${icon('search',14)}<input placeholder="البحث في الإعدادات..." aria-label="بحث"></div>${['معلومات الشركة','المبيعات','المشتريات','المخزون','التصنيع','الأسطول','قوالب الضرائب','إعدادات الحسابات','إعدادات حسابات الشركة','المستخدمون','الأدوار'].map(x=>``).join('')}</nav><div class="setbody"><div class="note" style="margin-bottom:14px"><b>إعدادات الحسابات</b><br><small class="mut">اضبط سلوك المحاسبة وقواعد الترحيل والعملات وافتراضيات حساب الضرائب.</small></div><div class="pills seg" id="accs" style="margin-bottom:14px">${stabs.map(x=>`<button class="${x==='التقارير'?'on':''}">${x}</button>`).join('')}</div><div id="accsb"><div class="card sec"><h4>إعدادات التقارير</h4><div class="kv"><span><b style="color:var(--ink)">إظهار الأرصدة في شجرة الحسابات</b><br><small class="mut">يعرض الرصيد الحالي بجانب كل حساب في شجرة الحسابات.</small></span>${sw('',1)}</div><div class="cols" style="--n:2;margin-top:12px">${field('طول ملاحظات دفتر الأستاذ',input('','0'))}${field('طول ملاحظات المدين/الدائن',input('','0'))}</div></div></div></div></div>`,{crumb:crumbs(ACC,'الإعدادات والبيانات الأساسية','إعدادات الحسابات')});
document.addEventListener('click',e=>{const b=e.target.closest('#accs button');if(b){$$('#accs button').forEach(x=>x.classList.toggle('on',x===b));const box=$('#accsb');window.__accb=window.__accb||box.innerHTML;box.innerHTML=b.textContent==='التقارير'?window.__accb:'<div class="note">التبويب ده لسه مش مبنى.</div>'}});
rt(ACC,{'شجرة الحسابات':'chart-of-accounts','إعدادات المحاسبة':'acc-settings'});
P3('payment-new','دفعة جديدة',()=>frm('دفعة جديدة',[['تفاصيل الدفع',3,[['نوع الدفع',sel('اختر...',['*دفع','قبض']),1],['تاريخ القيد',dt(window.__todayLocal?window.__todayLocal():new Date().toISOString().slice(0,10)),1],['نوع الطرف',sel('اختر...',['*مورد','عميل']),1],['مورد',sel('بحث...'),1],['طريقة الدفع',sel('بحث...'),1],['المبلغ المدفوع',`<div class="phone"><span>EGP</span>${input('أدخل المبلغ','','inputmode="decimal"')}</div>`,1]],'حدد اتجاه الدفع والطرف والطريقة والمبلغ وسعر الصرف.']],{pre:'',top:`<div class="note" style="margin-bottom:14px">تدفع إيجارًا أو كهرباء أو مصروفًا آخر بدون فاتورة؟ سجّله كمصروف نقدي: <a data-act="na" style="color:var(--pri);text-decoration:underline;cursor:pointer">مصروفات نقدية</a></div>`}),{up:'bank-accounts',crumb:crumbs(FIN,'سندات القبض والصرف','دفعة جديدة')});
/* v1130: كود ميت اتشال */
if(LISTS['beneficiaries'])LISTS['beneficiaries'].addTo='beneficiary-new';
P3('bank-new','بنك جديد',()=>frm('بنك جديد',[['المعلومات الأساسية',4,[['الاسم بالإنجليزية',input('الاسم بالإنجليزية'),1],['الاسم بالعربية',input('الاسم بالعربية'),1],['رمز سويفت / BIC',input('e.g. RJHISAR')],['الموقع الإلكتروني',input('https://')]]]]),{up:'fin-settings',crumb:crumbs(FIN,'البنوك','بنك جديد')});
P3('payment-method','طريقة دفع',()=>frm('طريقة دفع',[['المعلومات الأساسية',3,[['الاسم بالإنجليزية',input('اسم طريقة الدفع'),1],['النوع',sel('اختر...',['*نقدي'])]]]],{del:1})+`<div class="card sec"><div class="kv"><h4 style="border:0;margin:0">الحسابات الافتراضية</h4></div><div class="mut" style="text-align:center;padding:14px">إضافة حساب</div></div>`,{up:'fin-settings',crumb:crumbs(FIN,'طرق الدفع','طريقة دفع')});
P3('fx-settings','إعدادات أسعار الصرف',()=>`<div data-form>${formHead('إعدادات أسعار الصرف',btn('حفظ','save','p','data-act="save"'))}
<div class="card sec" style="margin-bottom:14px"><h4>إعدادات جلب أسعار الصرف التلقائية</h4><div class="kv"><span><b style="color:var(--ink)">الحسابات التلقائية</b><br><small class="mut">جلب أسعار الصرف تلقائياً من الخدمات الخارجية أثناء المعاملات.</small></span>${sw('',0)}</div>${field('مقدم الخدمة',sel('',['*open.er-api.com (Free, Recommended)']),1)}</div><div class="card sec" style="margin-bottom:14px"><h4>API Details</h4><div class="cols" style="--n:2">${field('رابط API للخدمة',input('','https://open.er-api.com/v6/latest/'),1)}${field('مفتاح الوصول (Access Key)',input('Access Key'))}</div></div><div class="card sec"><h4>معلمات الطلب</h4><p class="mut">الرابط بيتبنى تلقائيًا: بيتم استبدال رمز العملة بعملة المصدر، ورمز التاريخ بتاريخ العملية. مش محتاج تكتبهم بنفسك.</p></div></div>`,{up:'fin-settings',crumb:crumbs('بيانات رئيسية','إعدادات أسعار الصرف')});
P3('fin-settings','إعدادات المالية',()=>`<div class="phead"><div class="ptitle"><div><h2>إعدادات المالية</h2><small>البنوك وطرق الدفع وأسعار الصرف.</small></div></div></div><div class="grid g3" style="margin-top:14px">${[['landmark','بنك جديد','bank-new'],['arrow-up-down','أسعار الصرف','fx-settings']].map(([i,t,g])=>`<button class="card kcrm" data-go="${g}" style="text-align:start;cursor:pointer"><span class="chip violet">${icon(i,15)}</span><b style="font-size:14px">${t}</b></button>`).join('')}</div>`,{crumb:crumbs(FIN,'إعدادات المالية')});
rt(FIN,{'سندات القبض والصرف':'payment-new','إعدادات المالية':'fin-settings'});
L3('accounts',{t:'الحسابات',count:4,add:'إضافة الحساب',io:0,crumb:crumbs(CRMs,'الحسابات'),
stats:[['building-2','violet','لم يُسجَّل','إجمالي الحسابات'],['circle-check','green','لم يُسجَّل','نشط'],['circle-x','red','لم يُسجَّل','في خطر'],['clock','orange','لم يُسجَّل','منقطع']],
cols:[['الشركة',200],['حالة الحساب',120],['نوع الحساب',130],['مالك الحساب',130],['مؤشر الصحة',120],['حالة الصحة',110]]},
[]);
P3('location-new','موقع جديد',()=>`<div data-form>${formHead('موقع جديد',bdg+btn('حفظ','save','p','data-act="save"'))}<div class="card sec" style="margin-bottom:14px"><h4>المعلومات الأساسية</h4><div class="cols" style="--n:2">${field('كود الموقع',input('',''),1)}${field('اسم الموقع',input('',''),1)}${field('الموقع الأصلي',sel('اختر...'))}</div></div>${toggleRow('مجموعة','فعّل إذا كان هذا الموقع مجموعة رئيسية')}${toggleRow('حاوية','هذا الموقع عبارة عن حاوية (مثل رف، خزانة)')}<div class="card sec"><h4>تفاصيل الموقع</h4><div class="cols" style="--n:2">${field('خط العرض',input('e.g. 24.7136'))}${field('خط الطول',input('e.g. 46.6753'))}${field('المساحة',input('','0'))}${field('وحدة قياس المساحة',sel('اختر...'))}</div></div></div>`,{up:'asset-locs',crumb:crumbs('الأصول','المواقع','موقع جديد')});
if(LISTS['asset-locs'])LISTS['asset-locs'].addTo='location-new';
})();

;

(() => {
const B = window.__b2, inv = ['المخزون', 'warehouses'];
const cr = t => B.crumbs(inv, t);
const num = v => Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
const D = {
items: [
],
requests: [
],
loads: [
],
settle: [
],
serials: [
],
lots: [
],
alerts: [
]
};
const stats = (a, b, c, d) => a;
B.L2('items', {
t: 'الأصناف', nocount: 1, add: 'صنف جديد', addTo: 'item-new',
pills: ['نشط', 'غير نشط'], pillCol: 6, crumb: cr('الأصناف'),
cols: [['الكود', 120], ['اسم الصنف', 220], ['المجموعة', 140], ['الوحدة', 90], ['الرصيد', 100], ['سعر البيع', 120], ['الحالة', 100]]
}, []);
B.L2('material-requests', {
t: 'طلبات المواد', nocount: 1, add: 'طلب مواد جديد', addTo: 'material-request-new', date: 1,
pills: ['مسودة', 'مرسل', 'معتمد', 'ملغي'], pillCol: 4, crumb: cr('طلبات المواد'),
cols: [['المعرف', 130], ['التاريخ', 120], ['المستودع', 200], ['الغرض', 180], ['الحالة', 110]]
}, []);
B.L2('driver-load', {
t: 'تحميل المندوب', nocount: 1, add: 'تحميل جديد', addTo: 'driver-load-new', date: 1,
pills: ['مسودة', 'معتمد', 'ملغي'], pillCol: 4, crumb: cr('تحميل المندوب'),
cols: [['المعرف', 130], ['المندوب', 180], ['المركبة', 120], ['التاريخ', 120], ['الحالة', 110]]
}, []);
B.L2('custody-settle', {
t: 'تسوية عهدة المندوبين', nocount: 1, add: 'تسوية جديدة', addTo: 'custody-settle-new', date: 1,
pills: ['غير مسدد', 'مسوّاة', 'ملغي'], pillCol: 4, crumb: cr('تسوية عهدة المندوبين'),
cols: [['المعرف', 130], ['المندوب', 180], ['المبلغ', 130], ['التاريخ', 120], ['الحالة', 110]]
}, []);
B.L2('serials', {
t: 'السيريالات', nocount: 1, crumb: cr('السيريالات'),
cols: [['السيريال', 150], ['الصنف', 200], ['المستودع', 200], ['الحالة', 110]]
}, []);
B.L2('lots', {
t: 'التشغيلات', nocount: 1, date: 1,
pills: ['نشط', 'قرب الانتهاء', 'منتهي'], pillCol: 5, crumb: cr('التشغيلات'),
cols: [['رقم التشغيلة', 150], ['الصنف', 180], ['تاريخ الإنتاج', 130], ['تاريخ الانتهاء', 130], ['الكمية', 100], ['الحالة', 120]]
}, []);
B.L2('stock-alerts', {
t: 'تنبيهات المخزون', nocount: 1, crumb: cr('تنبيهات المخزون'),
pills: ['نقص', 'قرب الانتهاء', 'راكد'], pillCol: 4,
cols: [['الصنف', 200], ['المستودع', 200], ['الرصيد', 100], ['الحد الأدنى', 110], ['النوع', 120]]
}, []);
B.P2('inv-config', 'إعدادات المخزون', () => B.frm('إعدادات المخزون', [
['', 2, [
['طريقة التقييم', B.sel('اختر...', ['*الوارد أولاً صادر أولاً', 'المتوسط المرجح']), 1],
['السماح بالرصيد السالب', B.sel('اختر...', ['*لا', 'نعم']), 1],
['مستودع الصرف الافتراضي', B.sel('اختر...', []), 1],
['مستودع الاستلام الافتراضي', B.sel('اختر...', []), 1],
['الحد الأدنى للتنبيه', '<input class="ctl" type="number" value="50">', 1],
['مدة صلاحية التشغيلة (يوم)', '<input class="ctl" type="number" value="180">', 1]
]]
], { note: 'طريقة التقييم والحد الأدنى للتنبيه بيتحفظوا في إعدادات الشركة. مستودعات الصرف والاستلام ومدة صلاحية التشغيلة لسه مش مفعّلة.', crumb: cr('إعدادات المخزون') }), { sec: 'المخزون' });
const f = (l, c, r) => field(l, c, r);
const inp = (id, ph, val) => `<input class="ctl" id="${id}" placeholder="${ph}" value="${val || ''}">`;
B.P2('item-new', 'صنف جديد', () => B.frm('صنف جديد', [
['المعلومات الأساسية', 3, [
['اسم الصنف', inp('f-name', 'اكتب اسم الصنف', ''), 1],
['مجموعة الأصناف', B.sel('اختر...', []), 1],
['الوحدة', B.sel('اختر...', ['*كيس', 'زجاجة', 'كرتونة']), 1],
['سعر البيع', inp('f-price', '0.00', ''), 1],
['المستودع', B.sel('اختر...', [])]
]]
], { save: 'حفظ الصنف', pre: btn('رصيد افتتاحي للمخزون', 'plus', 'g', 'data-go="opening-inventory"'), note: 'الصنف بيتعمل برصيد صفر. رصيده الافتتاحي بيتسجل من شاشة «رصيد افتتاحي للمخزون» بعد إنشاء الصنف، لأن التسجيل من هنا كان بيرحّل القيد على حساب مصروفات بدل رصيد افتتاحي.', crumb: B.crumbs(inv, ['الأصناف', 'items'], 'صنف جديد') }), { sec: 'المخزون' });
/* v1130: كود ميت اتشال */
const val = id => { const el=document.getElementById(id); const r=(el?.value || '').trim(); if(!el)return r;
  const isDate=String(el.type||'').toLowerCase()==='date'||/^\d{4}-\d{2}-\d{2}$/.test(r);
  return (isDate&&window.toISODate)?window.toISODate(r):r; };
const nextCode = (pre, arr) => pre + '-' + String(arr.length + 1).padStart(4, '0');
const need = (pairs) => {
const bad = pairs.filter(([, v]) => !String(v || '').trim()).map(([k]) => k);
if (bad.length) { toast('أكمل الحقول المطلوبة'); return false; }
return true;
};
ACT.saveRequest = () => {
const qty = val('f-qty2'), why = val('f-why');
const selVals = [...document.querySelectorAll('#screen select')].map(x => x.value);
if (!need([['الكمية', qty], ['الغرض', why]])) return;
toast('طلب الصرف مش متصل بقاعدة البيانات بعد — مفيش حاجة اتسجلت');
setTimeout(() => openRoute('material-requests'), 350);
};
/* ---- رصيد افتتاحي للمخزون: شاشة واحدة، ومالك واحد لـrpc_add_opening_inventory ---- */
(() => {
const SUP = [], ITEMS = [], WH = [];
let busy = false, TOK = 0;
const esc = v => v == null ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rowsOf = r => window.__rowsOf(r);
const isNum = v => v != null && String(v).trim() !== '' && isFinite(Number(v));
const money = v => isNum(v) ? '<bdi dir="ltr">' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>' : 'لم يُسجَّل';
const say = t => { try { toast(t); } catch(e){try{window.__swallow&&window.__swallow('L2822',e)}catch(_){}} };
const todayLocal = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function errText(e) {
const raw = e && e.message ? String(e.message) : String(e || '');
if (/does not exist|PGRST202|schema cache|42883/i.test(raw)) return 'دالة الرصيد الافتتاحي مش موجودة على قاعدة البيانات';
if (/permission denied|42501/i.test(raw)) return 'مش عندك صلاحية تسجيل الرصيد الافتتاحي';
if (/foreign key|23503/i.test(raw)) return window.__dbMsg(raw);
if (/null value|23502/i.test(raw)) return 'فيه حقل مطلوب ناقص في قاعدة البيانات';
if (/invalid input syntax|22P02/i.test(raw)) return 'فيه قيمة بالشكل الغلط (تاريخ أو رقم)';
if (/duplicate key|23505/i.test(raw)) return 'فيه تكرار رفضته قاعدة البيانات';
if (/Failed to fetch|network|timeout/i.test(raw)) return 'الاتصال بقاعدة البيانات اتقطع، جرّب تاني';
return raw || 'خطأ غير متوقع';
}
function fail(msg) {
const el = document.getElementById('oiErr');
if (el) el.textContent = msg;
say(msg);
}
function recalc() {
let total = 0;
[].slice.call(document.querySelectorAll('#oiLines tr')).forEach(function (tr) {
const q = Number((tr.querySelector('[data-oi-qty]') || {}).value || 0) || 0;
const p = Number((tr.querySelector('[data-oi-price]') || {}).value || 0) || 0;
const line = q * p;
const cell = tr.querySelector('[data-oi-line]');
if (cell) cell.textContent = line.toFixed(2);
total += line;
});
const t = document.getElementById('oiTotal');
if (t) t.textContent = total.toFixed(2);
}
function fillItemSelect(sel) {
if (!ITEMS.length) { sel.innerHTML = '<option value="">مفيش أصناف مسجلة</option>'; return; }
sel.innerHTML = '<option value="">اختر الصنف</option>' + ITEMS.map(function (x, i) {
const code = String(x.variant_code || '').trim();
const nm = (x.product_name || x.name || '') + (x.variant_name ? ' · ' + x.variant_name : '');
return '<option value="' + esc(code) + '" data-code="' + esc(code) + '" data-i="' + i + '">' + esc((code ? code + ' · ' : '') + nm) + '</option>';
}).join('');
}
function addRow() {
const tb = document.getElementById('oiLines');
if (!tb) return;
tb.insertAdjacentHTML('beforeend', '<tr>' +
'<td><select class="ctl" data-oi-item><option value="">اختر الصنف</option></select></td>' +
'<td><input class="ctl" data-oi-qty type="number" min="0" step="any" placeholder="0"></td>' +
'<td><input class="ctl" data-oi-price type="number" min="0" step="0.01" placeholder="0.00"></td>' +
'<td><input class="ctl" data-oi-sale type="number" min="0" step="0.01" placeholder="اختياري"></td>' +
'<td data-oi-line style="font-weight:600">0.00</td>' +
'<td><button class="b sq g" data-oi-del type="button" aria-label="شيل السطر">✕</button></td>' +
'</tr>');
const tr = tb.rows[tb.rows.length - 1];
const sel = tr.querySelector('[data-oi-item]');
if (sel) { fillItemSelect(sel); sel.addEventListener('change', recalc); }
[].slice.call(tr.querySelectorAll('input')).forEach(function (inp) { inp.addEventListener('input', recalc); });
const del = tr.querySelector('[data-oi-del]');
if (del) del.addEventListener('click', function () {
if (tb.querySelectorAll('tr').length <= 1) { say('الشاشة محتاجة سطر واحد على الأقل'); return; }
tr.parentNode.removeChild(tr);
recalc();
});
}
function showResult(row) {
const out = document.getElementById('oiOut');
if (!out) return;
out.innerHTML = '<div class="card sec" style="border:1px solid #bbf7d0;margin-top:14px">' +
'<b style="font-size:15px">تم تسجيل الرصيد الافتتاحي</b>' +
'<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:13.5px">' +
'<span>رقم المستند: <b>' + esc(row.order_number || 'لم يُسجَّل') + '</b></span>' +
'<span>إجمالي التكلفة: <b>' + money(row.total) + '</b></span>' +
'<span>المستحق للمورد: <b>' + money(row.owed) + '</b></span>' +
'<span>المحمّل على رصيد افتتاحي: <b>' + money(row.settled_from_capital) + '</b></span>' +
'</div><div class="mut" style="font-size:11.5px;margin-top:8px">الأرقام دي جاية من رد قاعدة البيانات، مش محسوبة في الشاشة.</div>' +
'<div style="margin-top:12px;display:flex;gap:8px"><button class="b p" id="oiAgain" type="button">رصيد افتتاحي تاني</button>' +
'<button class="b g" data-go="items" type="button">الأصناف</button></div></div>';
const again = document.getElementById('oiAgain');
if (again) again.addEventListener('click', function () { try { openRoute('opening-inventory'); } catch(e){try{window.__swallow&&window.__swallow('L2897',e)}catch(_){}} });
}
async function save() {
if (busy) return;
const errEl = document.getElementById('oiErr');
if (errEl) errEl.textContent = '';
if (!SUP.length) { fail('مفيش موردين مسجلين. الرصيد الافتتاحي لازم يتربط بمورد. اعمل مورد جديد وارجع للشاشة دي.'); return; }
const supSel = document.getElementById('oiSup');
const sup = supSel && supSel.value !== '' ? (SUP.filter(function(x){return String(x.id)===String(supSel.value)})[0] || SUP[Number(supSel.value)] || null) : null;
if (!sup) { fail('اختار المورد'); return; }
const dateEl = document.getElementById('oiDate');
const date = window.__DT ? window.__DT.iso(dateEl) : String(dateEl ? dateEl.value : '').trim();
if (window.__DT && window.__DT.bad(dateEl)) { fail('التاريخ غير صالح. اكتبه يوم/شهر/سنة (مثال 01/12/2026).'); return; }
if (!date) { fail('تاريخ الرصيد مطلوب'); return; }
const owedEl = document.getElementById('oiOwed');
const owedRaw = owedEl ? String(owedEl.value == null ? '' : owedEl.value).trim() : '';
const owed = owedRaw === '' ? 0 : Number(owedRaw);
if (!isFinite(owed) || owed < 0) { fail('المستحق للمورد لازم يكون رقم صفر أو أكبر'); return; }
const whSel = document.getElementById('oiWh');
const wh = whSel && whSel.value !== '' ? (WH.filter(function(x){return String(x.id)===String(whSel.value)})[0] || WH[Number(whSel.value)] || null) : null;
const lines = [];
let bad = '';
[].slice.call(document.querySelectorAll('#oiLines tr')).forEach(function (tr, i) {
const sel = tr.querySelector('[data-oi-item]');
const opt = sel ? sel.options[sel.selectedIndex] : null;
const code = opt ? String(opt.getAttribute('data-code') || '').trim() : '';
const q = Number((tr.querySelector('[data-oi-qty]') || {}).value || 0) || 0;
const p = Number((tr.querySelector('[data-oi-price]') || {}).value || 0) || 0;
const sEl = tr.querySelector('[data-oi-sale]');
const sRaw = sEl ? String(sEl.value == null ? '' : sEl.value).trim() : '';
if (!sel || !sel.value) { if (q > 0 || p > 0) bad = 'السطر ' + (i + 1) + ': اختار الصنف'; return; }
if (!code) { bad = 'الصنف في السطر ' + (i + 1) + ' مالوش كود في قاعدة البيانات'; return; }
if (!(q > 0)) { bad = 'السطر ' + (i + 1) + ': الكمية لازم تكون أكبر من صفر'; return; }
if (!(p > 0)) { bad = 'السطر ' + (i + 1) + ': سعر الشراء لازم يكون أكبر من صفر'; return; }
const line = { variant_code: code, qty: q, price: p };
if (sRaw !== '') {
const sn = Number(sRaw);
if (!isFinite(sn) || sn <= 0) { bad = 'السطر ' + (i + 1) + ': سعر البيع لازم يكون أكبر من صفر، أو تسيبه فاضي'; return; }
line.sale_price = sn;
}
lines.push(line);
});
if (bad) { fail(bad); return; }
if (!lines.length) { fail('ضيف سطر واحد على الأقل'); return; }
busy = true;
const btn = document.getElementById('oiSave');
if (btn) btn.disabled = true;
try {
const res = await SB.rpc('rpc_add_opening_inventory', {
p_supplier_name: sup.name || null,
p_items: lines,
p_owed_amount: owed,
p_as_of_date: date,
p_warehouse_id: wh ? (wh.id || null) : null
});
const rows = rowsOf(res);
const row = rows[0] || null;
if (!row) throw new Error('قاعدة البيانات ردت من غير رقم مستند');
say('تم تسجيل الرصيد الافتتاحي');
showResult(row);
/* v1205: الشاشة بتفضل مكانها، فلو busy فضل true الزرار يموت. بنصفّر ونفضّى السطور
   عشان الضغطة التانية تترفض بجملة مفهومة مش بسكوت. */
busy = false;
if (btn) btn.disabled = false;
try { var _tb = document.getElementById('prLines') || document.getElementById('oiLines'); if (_tb) _tb.innerHTML = ''; } catch(e){}
try { if (typeof addRow === 'function') addRow(); } catch(e){}
try { recalc(); } catch(e){}
} catch (e) {
busy = false;
if (btn) btn.disabled = false;
var rawMsg = (e && e.message) ? String(e.message) : '';
var friendly = errText(e);
fail('مش قادر أسجل الرصيد الافتتاحي: ' + friendly + ((rawMsg && rawMsg !== friendly) ? ' · نص قاعدة البيانات: ' + rawMsg : ''));
console.error('[oi] add_opening_inventory', e);
}
}
async function after() {
busy = false; /* v1205: شاشة جديدة = مفيش حفظ شغال */
const tok = ++TOK;
const supSel = document.getElementById('oiSup');
const whSel = document.getElementById('oiWh');
const saveBtn = document.getElementById('oiSave');
const addBtn = document.getElementById('oiAdd');
const notes = document.getElementById('oiNotes');
const head = document.getElementById('oiHead');
if (!supSel || !whSel || !saveBtn) return;
saveBtn.addEventListener('click', save);
if (addBtn) addBtn.addEventListener('click', function () { addRow(); recalc(); });
const nbHost = document.getElementById('oiSupBtn');
function drawNewSup() {
if (!nbHost) return;
nbHost.innerHTML = '<button class="b g" type="button" id="oiNewSup">' + icon('plus', 13) + 'مورد جديد</button>' +
(SUP.length >= 500 ? '<div class="mut" style="font-size:11px;margin-top:4px">فيه أكتر من كده، اللي معروض أول ٥٠٠ مورد بس.</div>' : '');
const nb = document.getElementById('oiNewSup');
if (nb) nb.addEventListener('click', function () { try { openRoute('suppliers/new'); } catch(e){try{window.__swallow&&window.__swallow('L2983',e)}catch(_){}} });
}
drawNewSup();
if (!document.querySelector('#oiLines tr')) addRow();
supSel.innerHTML = '<option value="">جاري تحميل الموردين…</option>';
whSel.innerHTML = '<option value="">جاري تحميل المستودعات…</option>';
let supErr = '', whErr = '', itErr = '';
try {
const sres = await SB.rpc('rpc_suppliers_list', { p_search: null, p_page: 1, p_size: 500 });
SUP.length = 0;
rowsOf(sres).forEach(function (x) { if (x && String(x.name || '').trim()) SUP.push(x); });
} catch (e) { supErr = errText(e); console.error('[oi] suppliers_list', e); }
if (tok !== TOK) return;
try {
const wres = await SB.rpc('rpc_warehouses_select_list',{});
WH.length = 0;
rowsOf(wres).forEach(function (x) { if (x) WH.push(x); });
} catch (e) { whErr = errText(e); console.error('[oi] warehouses_list', e); }
if (tok !== TOK) return;
try {
const ires = await SB.rpc('rpc_items_for_picker', { p_search: null, p_limit: 300 });
ITEMS.length = 0;
rowsOf(ires).forEach(function (x) { if (x) ITEMS.push(x); });
} catch (e) { itErr = errText(e); console.error('[oi] items_for_picker', e); }
if (tok !== TOK) return;
if (supErr) supSel.innerHTML = '<option value="">تعذّر تحميل الموردين</option>';
else if (!SUP.length) supSel.innerHTML = '<option value="">مفيش موردين مسجلين</option>';
else supSel.innerHTML = '<option value="">اختر المورد</option>' + SUP.map(function (x, i) {
return '<option value="' + esc(String(x.id || '')) + '" data-i="' + i + '">' + esc(x.name) + '</option>';
}).join('');
if (whErr) whSel.innerHTML = '<option value="">تعذّر تحميل المستودعات</option>';
else if (!WH.length) whSel.innerHTML = '<option value="">مفيش مستودعات — أضفها من الإعدادات</option>';
else whSel.innerHTML = '<option value="">المستودع الافتراضي</option>' + WH.map(function (x, i) {
return '<option value="' + esc(String(x.id || '')) + '" data-i="' + i + '">' + esc(x.name || 'بدون اسم') + '</option>';
}).join('');
[].slice.call(document.querySelectorAll('#oiLines [data-oi-item]')).forEach(fillItemSelect);
let msgs = '';
if (supErr) msgs += '<div class="note" style="border-inline-start:4px solid #dc2626;margin-top:12px">مش قادر أجيب الموردين: ' + esc(supErr) + '</div>';
else if (!SUP.length) msgs += '<div class="note" style="border-inline-start:4px solid #b45309;margin-top:12px">مفيش موردين مسجلين. الرصيد الافتتاحي لازم يتربط بمورد، فاعمل مورد جديد وارجع للشاشة دي.</div>';
if (whErr) msgs += '<div class="note" style="border-inline-start:4px solid #dc2626;margin-top:12px">مش قادر أجيب المستودعات: ' + esc(whErr) + '</div>';
if (head) head.innerHTML = msgs;
let itMsgs = '';
if (itErr) itMsgs = '<div class="note" style="border-inline-start:4px solid #dc2626;margin-top:12px">مش قادر أجيب الأصناف: ' + esc(itErr) + '</div>';
else if (!ITEMS.length) itMsgs = '<div class="note" style="border-inline-start:4px solid #b45309;margin-top:12px">مفيش أصناف مسجلة. الصنف لازم يتعمل الأول من «صنف جديد»، وبعدها ترجع هنا وتسجل رصيده الافتتاحي.</div>';
if (ITEMS.length >= 300) itMsgs += '<div class="mut" style="font-size:11.5px;margin-top:6px">فيه أكتر من كده، اللي معروض أول ٣٠٠ صنف بس.</div>';
if (notes) notes.innerHTML = itMsgs;
drawNewSup();
if (!SUP.length || !ITEMS.length) saveBtn.disabled = true;
recalc();
}
B.P2('opening-inventory', 'رصيد افتتاحي للمخزون', () => '<div data-form><div class="phead"><div class="ptitle">' +
'<button class="b sq g" data-act="back" aria-label="رجوع">' + icon('arrow-right', 14) + '</button>' +
'<div><h2>رصيد افتتاحي للمخزون</h2><small>بضاعة موجودة عندك قبل بدء التشغيل، بتتسجل مرة واحدة لكل مورد</small></div>' +
'</div><div class="acts"><button class="b p" id="oiSave" type="button">تسجيل الرصيد الافتتاحي</button></div></div>' +
'<div class="note" style="margin-bottom:14px">الشاشة دي بتسجل بضاعة موجودة قبل بدء التشغيل: بتعمل أمر شراء افتتاحي وإذن استلام وقيد <b>مدين المخزون / دائن رصيد افتتاحي</b>. لازم الصنف يكون متسجل، ولازم مورد موجود بالاسم.</div>' +
'<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:4">' +
field('المورد', '<select class="ctl" id="oiSup"><option value="">جاري التحميل…</option></select><div id="oiSupBtn" style="margin-top:6px"></div>', 1) +
field('تاريخ الرصيد', '<input class="ctl" id="oiDate" type="date" lang="en-GB" value="' + todayLocal() + '">', 1) +
field('المستودع', '<select class="ctl" id="oiWh"><option value="">المستودع الافتراضي</option></select>') +
field('المستحق للمورد', '<input class="ctl" id="oiOwed" inputmode="decimal" placeholder="0.00" value="0"><small class="mut" style="display:block;margin-top:4px;font-size:11px">المبلغ اللي لسه مستحق للمورد مقابل البضاعة دي. سيبها صفر لو مفيش مستحق.</small>') +
'</div><div id="oiHead"></div></div>' +
'<div class="card sec"><div class="top"><h4>الأصناف</h4><div class="acts"><button class="b g" id="oiAdd" type="button">' + icon('plus', 13) + 'سطر جديد</button></div></div>' +
'<div class="tw"><table style="width:100%;min-width:780px"><thead><tr><th>الصنف</th><th style="width:110px">الكمية *</th><th style="width:140px">سعر الشراء *</th><th style="width:150px">سعر البيع (اختياري)</th><th style="width:130px">إجمالي السطر</th><th style="width:44px"></th></tr></thead><tbody id="oiLines"></tbody></table></div>' +
'<div style="display:flex;gap:18px;margin-top:14px;font-size:13.5px"><span>إجمالي التكلفة: <b id="oiTotal">0.00</b></span></div>' +
'<div class="mut" id="oiErr" style="color:var(--red);min-height:18px;margin-top:8px"></div>' +
'<div id="oiNotes"></div></div><div id="oiOut"></div></div>',
{ sec: 'المخزون', up: 'items', crumb: B.crumbs(inv, ['الأصناف', 'items'], 'رصيد افتتاحي للمخزون'), after: after });
})();

B.rt('المخزون', {
'الأصناف': 'items',
'رصيد افتتاحي للمخزون': 'opening-inventory',
'طلبات المواد': 'material-requests',
'تحميل المندوب': 'driver-load',
'تسوية عهدة المندوبين': 'custody-settle',
'السيريالات': 'serials',
'التشغيلات': 'lots',
'تنبيهات المخزون': 'stock-alerts',
'إعدادات المخزون': 'inv-config'
});
})();

;

(() => {
const B = window.__b2, fin = ['المالية', 'bank-accounts'];
const cr = t => B.crumbs(fin, t);
const num = v => Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
const D = {
cash: [
],
cancel: [
],
equity: [
]
};
B.L2('custody-cash', {
t: 'تسليم نقدية المناديب', nocount: 1, add: 'تسليم نقدية', addTo: 'custody-cash-new', date: 1,
pills: ['بانتظار التسليم', 'مسلّمة', 'ملغي'], pillCol: 4, crumb: cr('تسليم نقدية المناديب'),
cols: [['المعرف', 130], ['المندوب', 180], ['المبلغ', 130], ['التاريخ', 120], ['الحالة', 140]]
}, []);
B.L2('settlement-cancel', {
t: 'إلغاء التسوية', nocount: 1, date: 1,
pills: ['مسوّاة', 'ملغاة'], pillCol: 4, crumb: cr('إلغاء التسوية'),
cols: [['المعرف', 130], ['المندوب', 180], ['المبلغ', 130], ['التاريخ', 120], ['الحالة', 120]]
}, []);
B.P2('custody-cash-new', 'تسليم عهدة', () => B.frm('تسليم عهدة موظف', [
['بيانات التسليم', 3, [
['العهدة', '<select class="ctl" id="cc-custody"><option value="">بيتم التحميل…</option></select>', 2],
['الكمية المسلَّمة', '<input class="ctl" id="cc-qty" inputmode="decimal" placeholder="0" value="">', 1],
['تاريخ التسليم', '<input class="ctl" id="cc-date" type="date" dir="ltr" value="">', 1],
['ملاحظات', '<input class="ctl" id="cc-notes" placeholder="اختياري" value="">', 1]
]]
], { pre: '<div class="note" style="border:1px solid #f0b429;background:#fffbea;color:#5b4300;padding:10px;border-radius:10px;margin-bottom:10px">التسليم بالكمية مش بالمبلغ. الفرق الناقص مش بيتحمّل على الموظف تلقائيًا — مش مسجّل محاسبيًا.</div><div id="ccOut"></div><button class="b p" type="button" data-act="ccSettle">تسجيل التسليم</button>', crumb: B.crumbs(fin, ['تسليم نقدية المناديب', 'custody-cash'], 'تسليم جديد') }), { sec: 'المالية' });
window.__closedScreens={'custody-settle':1,'item-costs':1,'asset-capitalization':1,'asset-cap':1};
window.__loadingWatch=function(){
 try{
  var r=(typeof ROUTE!=='undefined')?String(ROUTE||''):'';
  var sc=document.getElementById('screen'); if(!sc)return;
  var stale=[];
  var all=sc.querySelectorAll('div,span,td,p');
  var closed=!!(window.__closedScreens&&window.__closedScreens[r]);
  if(closed){
   for(var j=0;j<all.length;j++){
    var tx=(all[j].textContent||'');
    if(/مالكش صلاحية|مقدرناش نحمّل البيانات — جرّب تحديث الشاشة/.test(tx)&&all[j].children.length===0){
     all[j].innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#5a4300;border-radius:10px;padding:10px;font-size:12.5px">الشاشة دي مش متاحة دلوقتى. مش محتاج صلاحية، ومش عطل في حسابك — هنقولك أول ما تبقى جاهزة.</div>';
    }
   }
  }
  for(var i=0;i<all.length;i++){
   var t=(all[i].textContent||'').trim();
   if(t==='بيتم التحميل…'||t==='جاري التحميل…'||t==='بيتم التحميل...'){ stale.push(all[i]); }
  }
  /* v1015: الفلتر اللى بيعتمد على شكل الـDOM اتشال */
  if(!stale.length)return;
  if(window.__loadSince&&window.__rpcSettledAt&&window.__rpcSettledAt>window.__loadSince)return;
  if(!window.__loadSince||window.__loadRoute!==r){ window.__loadSince=Date.now(); window.__loadRoute=r; return; }
  if(Date.now()-window.__loadSince < 15000)return;
  stale.forEach(function(el){
   if(!el||!el.parentNode)return;
   el.innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#5a4300;border-radius:10px;padding:10px;font-size:12.5px">التحميل أخد وقت أطول من المسموح — القاعدة قطعت الاستعلام أو بترد ببطء. مفيش بيانات هتتعرض ناقصة. جرّب «تحديث».</div>';
  });
  /* v1493: بطء التحميل مش خطأ — warn بس، ومفيش Error بيرفع علَم أحمر */
  try{ console.warn('[v1493] loading-watch:'+r,'التحميل بطيء'); }catch(_){}
 }catch(e){}
};
window.__rpcSettled=function(ok){ try{ window.__rpcSettledAt=Date.now(); if(ok) window.__loadSince=Date.now(); }catch(e){} };
window.__closedPaint=function(){
 try{
  var r=(typeof ROUTE!=='undefined')?String(ROUTE||''):'';
  if(!window.__closedScreens[r])return;
  var sc=document.getElementById('screen'); if(!sc)return;
  if(!window.__closedObs&&window.MutationObserver){ window.__closedObs=1;
   try{ new MutationObserver(function(){ try{ if(!window.__closedBusy){ window.__closedPaint&&window.__closedPaint(); window.__loadingWatch&&window.__loadingWatch(); } }catch(e){} }).observe(sc,{childList:true,subtree:true}); }catch(e){}
  }
  if(window.__closedBusy)return;
  if(sc.querySelector('[data-closed]'))return;
  window.__closedBusy=1; setTimeout(function(){window.__closedBusy=0;},50);
  sc.innerHTML='<div class="card sec" data-closed="1" style="border:1px solid #f0b429;background:#fffbea;color:#5b4300;padding:14px;border-radius:10px;line-height:1.9"><b>الشاشة دي مش متاحة دلوقتي.</b><br>مش محتاج صلاحية، ومش عطل في حسابك — هنقولك أول ما تبقى جاهزة.</div>';
 }catch(e){}
};
try{
 if(!window.__closedObs){
  window.__closedObs=1;
  var tgt=document.getElementById('screen');
  if(tgt&&window.MutationObserver){
   new MutationObserver(function(){ try{ if(!window.__closedBusy) window.__closedPaint&&window.__closedPaint(); }catch(e){} }).observe(tgt,{childList:true,subtree:false});
  }
 }
}catch(e){}
window.ccFill=function(){
 try{
  if(typeof ROUTE!=='undefined'&&ROUTE!=='custody-cash-new')return;
  var el=document.getElementById('cc-custody'); if(!el)return;
  var d=document.getElementById('cc-date');
  if(d&&!d.value){var n=new Date();var p2=function(x){return ('0'+x).slice(-2)};d.value=n.getFullYear()+'-'+p2(n.getMonth()+1)+'-'+p2(n.getDate());}
  var gs=document.querySelector('#screen [data-act="save"]');
  if(gs&&gs.style){ gs.style.display='none'; }
  if(el.__w)return; el.__w=1;
  SB.rpc('rpc_employee_custody_list',{p_employee_id:null,p_search:null,p_page:1,p_size:100}).then(function(r){
   var rows=(r&&(r.rows||r.data))||[];
   if(!rows.length){ el.innerHTML='<option value="">مفيش عهد مسجلة</option>';
    var sc=document.getElementById('screen');
    if(sc&&!sc.querySelector('[data-nocust]')){ var n2=document.createElement('div'); n2.setAttribute('data-nocust','1');
     n2.innerHTML='<div class="note" style="margin-top:8px">مفيش عهد موظفين مسجلة في القاعدة. العهدة بتتسجل من شاشة عهد الموظفين الأول، وبعدها التسليم يبقى متاح هنا.</div>';
     sc.appendChild(n2); }
    return; }
   el.innerHTML='<option value="">اختر العهدة…</option>'+rows.map(function(x){
    var rem=(x.qtyRemaining!=null?x.qtyRemaining:(x.remaining!=null?x.remaining:x.qty));
    return '<option value="'+esc(String(x.id))+'" data-rem="'+(rem==null?'':esc(String(rem)))+'">'+esc(String(x.custodyNo /* عقد مختلط — الاحتياطى مقصود */ ||x.custody_no||''))+(x.employeeName?(' — '+esc(x.employeeName)):'')+(rem!=null?(' · المتبقي '+esc(String(rem))):'')+'</option>';
   }).join('');
  }).catch(function(e){ el.innerHTML='<option value="">'+((window.__failText&&window.__failText(e))||'تعذّر تحميل العهد')+'</option>' });
 }catch(e){try{window.__swallow&&window.__swallow('L3117',e)}catch(_){}}
};
ACT.ccSettle=function(){
 var el=document.getElementById('cc-custody'), q=document.getElementById('cc-qty'), d=document.getElementById('cc-date'), nn=document.getElementById('cc-notes');
 var cid=el?String(el.value||''):'', qty=q?String(q.value||'').trim():'', dd=d?String(d.value||''):'', nt=nn?String(nn.value||''):'';
 var label=(el&&el.selectedOptions&&el.selectedOptions[0])?String(el.selectedOptions[0].textContent||'').trim():'';
 var remRaw=(el&&el.selectedOptions&&el.selectedOptions[0])?el.selectedOptions[0].getAttribute('data-rem'):'';
 if(!cid){ toast('اختر العهدة'); return; }
 if(!qty||Number(qty)<=0){ toast('اكتب كمية أكبر من صفر'); return; }
 if(remRaw!=='' && remRaw!==null && isFinite(Number(remRaw)) && Number(qty)>Number(remRaw)){ toast('الكمية أكبر من المتبقي ('+remRaw+')'); return; }
 modal('تأكيد تسليم العهدة','<div style="line-height:2">العهدة: <b>'+label+'</b><br>الكمية: <b>'+qty+'</b><br>التاريخ: <b>'+dd+'</b>'+(nt?('<br>ملاحظات: <b>'+nt.slice(0,60)+'</b>'):'')+'<br><span class="mut">الفرق الناقص مش بيتحمّل على الموظف تلقائيًا.</span></div>','تسجيل التسليم',function(){
  SB.rpc('rpc_employee_custody_settle',{p_custody_id:cid,p_qty:Number(qty),p_settle_date:dd||null,p_notes:nt||null}).then(function(res){
   var o=(res&&(res.data||res))||{};
   toast('اتسجل التسليم'+(o.settleNo?(' رقم '+o.settleNo):'')+(o.qtyRemaining!=null?(' · المتبقي '+o.qtyRemaining):''));
   var out=document.getElementById('ccOut');
   if(out)out.innerHTML='<div class="note" style="margin:10px 0">المتبقي بعد التسليم: <b>'+String(o.qtyRemaining==null?'—':o.qtyRemaining)+'</b>'+(o.custodyNo?(' · عهدة '+o.custodyNo):'')+'</div>';
   var el2=document.getElementById('cc-custody'); if(el2){el2.__w=0; window.ccFill&&window.ccFill();}
  }).catch(function(e){ toast((window.__failText&&window.__failText(e))||String((e&&(e.message||e.details))||'')); });
 });
};
B.rt('المالية', {
'تسليم نقدية المناديب': 'custody-cash',
'إلغاء التسوية': 'settlement-cancel',

'حقوق الملكية وتوزيع الأرباح': 'equity-dist'
});
})();

;

(() => {
const B = window.__b2, hr = ['الموارد البشرية', 'employees'];
const cr = t => B.crumbs(hr, t);
const num = v => Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
const D = {
payroll: [
],
deductions: [
]
};
B.L2('payroll', {
t: 'صرف الرواتب', nocount: 1, add: 'كشف رواتب جديد', addTo: 'salary-slips', date: 1,
pills: ['مسودة', 'معتمد', 'ملغي'], pillCol: 5, crumb: cr('صرف الرواتب'),
cols: [['المعرف', 140], ['الشهر', 140], ['عدد الموظفين', 120], ['الإجمالي', 140], ['الحالة', 110]]
}, []);
B.L2('deductions', {
t: 'الخصومات والجزاءات', nocount: 1, add: 'خصم جديد', addTo: 'deduction-new', date: 1,
pills: ['مسودة', 'معتمد', 'ملغي'], pillCol: 5, crumb: cr('الخصومات والجزاءات'),
cols: [['المعرف', 130], ['الموظف', 180], ['النوع', 140], ['التاريخ', 120], ['المبلغ', 120], ['الحالة', 110]]
}, []);
B.P2('payroll-new', 'كشف رواتب جديد', () => '<div class="card blank"><h3>كشف الرواتب بيتعمل من شاشة «مسير الرواتب»</h3><p class="mut">الشاشة القديمة كانت بتاخد بيانات وماكانتش بتحفظها. دلوقتى: الشهر والفترة وحساب الاستحقاق والخزنة وطريقة الدفع — والكشف والصافى من القاعدة.</p><button class="b p" data-go="salary-slips">افتح مسير الرواتب</button></div>', { sec: 'الموارد البشرية' });
B.P2('deduction-new', 'خصم جديد', () => B.frm('خصم أو جزاء جديد', [
['بيانات الخصم', 3, [
['الموظف', '<select class="ctl" id="ded-emp"><option value="">بيتم التحميل…</option></select>', 1],
['نوع الخصم', '<select class="ctl" id="ded-kind"><option value="">اختر…</option><option value="خصم">خصم</option><option value="جزاء">جزاء</option></select>', 1],
['الحالة', '<select class="ctl" id="ded-status"><option value="مسودة" selected>مسودة</option><option value="معتمد">معتمد</option><option value="ملغي">ملغي</option></select>', 1],
['المبلغ', `<input class="ctl" id="f-amt" placeholder="0.00" value="">`, 1],
['التاريخ', B.dt(), 1],
['السبب', `<input class="ctl" id="f-why" placeholder="سبب الخصم" value="">`, 1]
]]
], { pre: btn('حفظ الخصم', 'save', 'p', 'data-act="saveDed"'), crumb: B.crumbs(hr, ['الخصومات والجزاءات', 'deductions'], 'خصم جديد') }), { sec: 'الموارد البشرية' });
const val = id => { const el=document.getElementById(id); const r=(el?.value || '').trim(); if(!el)return r;
  const isDate=String(el.type||'').toLowerCase()==='date'||/^\d{4}-\d{2}-\d{2}$/.test(r);
  return (isDate&&window.toISODate)?window.toISODate(r):r; };
ACT.savePayroll = () => {
/* v1113: كان بيكتب سطر فى مصفوفة فى الذاكرة ويقول «لسه مش متاح» — بقى يودّى على مسير الرواتب الحقيقى */
try{ openRoute('salary-slips') }catch(e){ try{ toast('افتح شاشة مسير الرواتب') }catch(_){} }
};
window.dedFill=function(){
 try{
  if(typeof ROUTE!=='undefined'&&ROUTE!=='deduction-new')return;
  var el=document.getElementById('ded-emp'); if(!el||el.__w)return; el.__w=1;
  SB.rpc('rpc_employees_list',{p_search:null,p_department_id:null,p_grade_id:null,p_status:null,p_page:1,p_size:500}).then(function(r){
   var rows=(r&&(r.rows||r.data))||[];
   if(!rows.length){ el.innerHTML='<option value="">مفيش موظفين مسجلين</option>';
    var sc=document.getElementById('screen');
    if(sc&&!sc.querySelector('[data-noemp]')){ var n=document.createElement('div'); n.setAttribute('data-noemp','1');
     n.innerHTML='<div class="note" style="margin-top:8px">مفيش موظفين مسجلين في القاعدة — ضيف موظف من شاشة الموظفين الأول. <button class="b p" type="button" data-go="employees">فتح شاشة الموظفين</button></div>';
     sc.appendChild(n); }
    return; }
   el.innerHTML='<option value="">اختر الموظف…</option>'+rows.map(function(x){return '<option value="'+esc(String(x.id))+'">'+esc(String(x.name||''))+(x.jobTitle?(' — '+esc(x.jobTitle)):'')+'</option>'}).join('');
  }).catch(function(e){ el.innerHTML='<option value="">'+((window.__failText&&window.__failText(e))||'تعذّر تحميل الموظفين')+'</option>' });
 }catch(e){try{window.__swallow&&window.__swallow('L3207',e)}catch(_){}}
};
ACT.saveDed = () => {
const amt = val('f-amt'), why = val('f-why');
const empEl=document.getElementById('ded-emp'), kindEl=document.getElementById('ded-kind');
const emp=empEl?String(empEl.value||''):'', kind=kindEl?String(kindEl.value||''):'';
const stEl=document.getElementById('ded-status');
const dedStatus=(stEl&&stEl.value)?String(stEl.value):'مسودة';
const empName=(empEl&&empEl.selectedOptions&&empEl.selectedOptions[0])?String(empEl.selectedOptions[0].textContent||'').trim():'';
const dt=val('التاريخ')||val('f-date')||'';
if(!emp){ toast('اختر الموظف'); return; }
if(!kind){ toast('اختر نوع الخصم (خصم أو جزاء)'); return; }
if(!amt||Number(amt)<=0){ toast('اكتب مبلغ أكبر من صفر'); return; }
modal('تأكيد حفظ الخصم','<div style="line-height:2">الموظف: <b>'+empName+'</b><br>النوع: <b>'+kind+'</b><br>المبلغ: <b>'+amt+' ج.م</b><br>الحالة: <b>'+dedStatus+'</b>'+(dedStatus==='معتمد'?' (هيتختم كمعتمد)':'')+'<br>السبب: <b>'+(why||'—')+'</b><br>ملاحظة: الخصم مابيعملش قيد — بيتخصم فى المسير اللى بعده.</div>','حفظ الخصم',function(){
 SB.rpc('rpc_hr_deduction_save',{p_id:null,p_employee_id:emp,p_kind:kind,p_amount:Number(amt),p_deduction_date:dt||null,p_reason:why||null,p_status:dedStatus,p_notes:null}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_hr_deduction_save')}catch(_){}return}
  toast('اتسجل الخصم');
  openRoute('deductions');
 }).catch(function(e){ toast((window.__failText&&window.__failText(e))||String((e&&(e.message||e.details))||'')); });
});
};
B.rt('الموارد البشرية', {
'صرف الرواتب': 'payroll',
'الخصومات والجزاءات': 'deductions'
});
})();

;

(() => {
const B = window.__b2, hr = ['الموارد البشرية', 'employees'];
const cr = t => B.crumbs(hr, t);
const inp = (ph, val) => `<input class="ctl" placeholder="${ph}" value="${val || ''}">`;
const num = v => Number(String(v).replace(/[^\d.]/g, '') || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
const code = (pre, n) => pre + String(n).padStart(5, '0');
const D = {
applicants: [
],
offers: [
],
onboarding: [
],
templates: [
],
transfers: [
],
promotions: [
],
exits: [
],
appraisals: [
],
trainings: [
]
};
B.L2('applicants', { t: 'المتقدمون', nocount: 1, add: 'متقدم جديد', addTo: 'applicant-new', date: 1,
pills: ['جديد', 'فرز', 'مقابلة', 'مرفوض'], pillCol: 4, crumb: cr('المتقدمون'),
cols: [['المعرف', 180], ['الاسم', 190], ['الوظيفة', 190], ['القسم', 170], ['الحالة', 110]] }, []);
B.L2('offers', { t: 'عروض العمل', nocount: 1, add: 'عرض عمل جديد', addTo: 'offer-new', date: 1,
pills: ['مسودة', 'مرسل', 'مقبول', 'مرفوض'], pillCol: 5, crumb: cr('عروض العمل'),
cols: [['المعرف', 180], ['المتقدم', 190], ['الوظيفة', 190], ['الراتب المعروض', 150], ['تاريخ العرض', 130], ['الحالة', 110]] }, []);
B.L2('onboarding', { t: 'التعيين', nocount: 1, add: 'تعيين جديد', addTo: 'join-new', date: 1,
pills: ['مسودة', 'معتمد', 'ملغي'], pillCol: 5, crumb: cr('التعيين'),
cols: [['المعرف', 180], ['الموظف', 190], ['القسم', 170], ['المسمى', 180], ['تاريخ المباشرة', 140], ['الحالة', 110]] }, []);
B.L2('onboarding-tpl', { t: 'قوالب تهيئة الموظفين', nocount: 1, add: 'قالب جديد', addTo: 'template-new',
crumb: cr('قوالب تهيئة الموظفين'),
cols: [['المعرف', 160], ['القالب', 220], ['عدد المهام', 120], ['القسم', 180]] }, []);
B.L2('transfers', { t: 'التنقلات', nocount: 1, add: 'تنقل جديد', addTo: 'transfer-new', date: 1,
pills: ['مسودة', 'معتمد', 'ملغي'], pillCol: 5, crumb: cr('التنقلات'),
cols: [['المعرف', 180], ['الموظف', 180], ['من قسم', 170], ['إلى قسم', 170], ['تاريخ السريان', 140], ['الحالة', 110]] }, []);
B.L2('promotions', { t: 'الترقيات', nocount: 1, add: 'ترقية جديدة', addTo: 'promotion-new', date: 1,
pills: ['مسودة', 'معتمد', 'ملغي'], pillCol: 5, crumb: cr('الترقيات'),
cols: [['المعرف', 180], ['الموظف', 180], ['من مسمى', 180], ['إلى مسمى', 180], ['تاريخ السريان', 140], ['الحالة', 110]] }, []);
B.L2('exits', { t: 'إنهاء الخدمة', nocount: 1, add: 'إنهاء خدمة', addTo: 'exit-new', date: 1,
pills: ['مسودة', 'معتمد', 'ملغي'], pillCol: 4, crumb: cr('إنهاء الخدمة'),
cols: [['المعرف', 180], ['الموظف', 190], ['نوع الإنهاء', 150], ['آخر يوم عمل', 140], ['الحالة', 110]] }, []);
B.L2('appraisals', { t: 'التقييمات', nocount: 1, add: 'تقييم جديد', addTo: 'appraisal-new',
pills: ['مسودة', 'مكتمل'], pillCol: 4, crumb: cr('التقييمات'),
cols: [['المعرف', 180], ['الموظف', 190], ['الفترة', 180], ['الدرجة', 110], ['الحالة', 110]] }, []);
B.L2('trainings', { t: 'الدورات التدريبية', nocount: 1, add: 'دورة جديدة', addTo: 'training-new', date: 1,
crumb: cr('الدورات التدريبية'),
cols: [['المعرف', 180], ['الدورة', 200], ['المدرب', 170], ['من', 120], ['إلى', 120], ['عدد المشاركين', 130]] }, []);
const F = (key, title, crumbArr, fields, list, rowFn, note) => {
const ctl = (c, i) => c.replace(/^<(input|select)/, `<$1 id="f-${key}-${i}"`); const triples = fields.map((f, i) => [f[0], ctl(f[1], i), f[2]]);
B.P2(key, title, () => (note ? `<div class="note" style="margin-bottom:14px">${note}</div>` : '') +
B.frm(title, [['', 3, triples]], {
pre: btn('حفظ', 'save', 'p', `data-act="sv-${key}"`), crumb: crumbArr
}), { sec: 'الموارد البشرية' });
ACT['sv-' + key] = () => {
const vals = fields.map((f, i) => (document.getElementById(`f-${key}-${i}`)?.value || '').trim());
for (let i = 0; i < fields.length; i++) if (fields[i][2] && !vals[i]) return toast(`حقل «${fields[i][0]}» مطلوب`); window.__unbuiltSave=window.__unbuiltSave||[]; try{ if(window.__unbuiltSave.indexOf(key)<0)window.__unbuiltSave.push(key) }catch(_u){}
return toast('الحفظ فى الشاشة دى لسه مش مبني');
};
};
F('applicant-new', 'متقدم جديد', B.crumbs(hr, ['المتقدمون', 'applicants'], 'متقدم جديد'), [
['الاسم', inp('اسم المتقدم'), 1],
['الوظيفة المتقدم لها', B.sel('اختر...', []), 1],
['القسم', B.sel('اختر...', []), 1],
['الدرجة', B.sel('اختر...', []), 1],
['المصدر', B.sel('اختر...', [])]
], 'applicants');
F('offer-new', 'عرض عمل جديد', B.crumbs(hr, ['عروض العمل', 'offers'], 'عرض جديد'), [
['المتقدم', B.sel('اختر...', []), 1],
['الوظيفة', B.sel('اختر...', []), 1],
['الراتب المعروض', inp('0.00'), 1],
['تاريخ العرض', B.dt(), 1]
], 'offers',
'العرض بيتسجل كمسودة، مفيش أي أثر على الرواتب قبل الاعتماد.');
F('join-new', 'تعيين جديد', B.crumbs(hr, ['التعيين', 'onboarding'], 'تعيين جديد'), [
['الموظف', B.sel('اختر...', []), 1],
['القسم', B.sel('اختر...', []), 1],
['المسمى الوظيفي', B.sel('اختر...', []), 1],
['الدرجة', B.sel('اختر...', []), 1],
['تاريخ المباشرة', B.dt(), 1]
], 'onboarding');
F('template-new', 'قالب تهيئة جديد', B.crumbs(hr, ['قوالب تهيئة الموظفين', 'onboarding-tpl'], 'قالب جديد'), [
['اسم القالب', inp('مثال: تهيئة المخازن'), 1],
['القسم', B.sel('اختر...', []), 1],
['عدد المهام', inp('0'), 1]
], 'templates');
F('transfer-new', 'تنقل جديد', B.crumbs(hr, ['التنقلات', 'transfers'], 'تنقل جديد'), [
['الموظف', B.sel('اختر...', []), 1],
['من قسم', B.sel('اختر...', []), 1],
['إلى قسم', B.sel('اختر...', []), 1],
['تاريخ السريان', B.dt(), 1]
], 'transfers',
'مسودة بلا أثر: التنقل بيتحفظ كمسودة ومش بيلمس الراتب ولا القسم الحالي قبل الاعتماد.');
F('promotion-new', 'ترقية جديدة', B.crumbs(hr, ['الترقيات', 'promotions'], 'ترقية جديدة'), [
['الموظف', B.sel('اختر...', []), 1],
['من مسمى', B.sel('اختر...', []), 1],
['إلى مسمى', B.sel('اختر...', []), 1],
['تاريخ السريان', B.dt(), 1]
], 'promotions',
'مسودة بلا أثر: الترقية مش بتغيّر الراتب قبل الاعتماد.');
F('exit-new', 'إنهاء خدمة', B.crumbs(hr, ['إنهاء الخدمة', 'exits'], 'إنهاء خدمة'), [
['الموظف', B.sel('اختر...', []), 1],
['نوع الإنهاء', B.sel('اختر...', ['*استقالة', 'إنهاء من الشركة', 'انتهاء عقد']), 1],
['آخر يوم عمل', B.dt(), 1],
['السبب', inp('اختياري')]
], 'exits');
F('appraisal-new', 'تقييم جديد', B.crumbs(hr, ['التقييمات', 'appraisals'], 'تقييم جديد'), [
['الموظف', B.sel('اختر...', []), 1],
['الفترة', B.sel('اختر...', ['*الربع الرابع 2026', 'الربع الثالث 2026']), 1],['بداية فترة التقييم', B.dt(), 1],['نهاية فترة التقييم', B.dt(), 1],
['الدرجة (من 5)', inp('0.0'), 1]
], 'appraisals');
F('training-new', 'دورة جديدة', B.crumbs(hr, ['الدورات التدريبية', 'trainings'], 'دورة جديدة'), [
['اسم الدورة', inp('مثال: السلامة في المخازن'), 1],
['المدرب', B.sel('اختر...', []), 1],
['من تاريخ', B.dt(), 1],
['إلى تاريخ', B.dt(), 1],
['عدد المشاركين', inp('0'), 1]
], 'trainings');
{
const SL = LISTS['salary-slips'];
if (SL) {
const rows = [];
SL.rows = () => rows.map(r => [...r]);
}
document.addEventListener('click', e => {
const b = e.target.closest && e.target.closest('#screen .acts button');
if (!b || !/صرف الرواتب/.test(b.textContent || '')) return;
e.stopPropagation(); e.preventDefault();
openRoute('payroll');
}, true);
}
B.rt('الموارد البشرية', {
'المتقدمون': 'applicants',
'عروض العمل': 'offers',
'التعيين': 'onboarding',
'قوالب تهيئة الموظفين': 'onboarding-tpl',
'التنقلات': 'transfers',
'الترقيات': 'promotions',
'العمل الإضافي': 'overtime',
'تعيين الورديات': 'shift-assignments',
'جداول العمل': 'work-schedules',
'شرائح المكافأة': 'gratuity-slabs',
'تسجيل التدريب': 'course-enrollments',
'إنهاء الخدمة': 'exits',
'التقييمات': 'appraisals',
'الدورات التدريبية': 'trainings'
});
})();

;

(() => {
const B = window.__b2, mf = ['التصنيع', 'item-costs'];
const cr = t => B.crumbs(mf, t);
const numIn = (ph, val) => `<input class="ctl" type="text" inputmode="decimal" data-num placeholder="${ph}" value="${val || ''}">`;
const inp = (ph, val) => `<input class="ctl" placeholder="${ph}" value="${val || ''}">`;
const num = v => Number(String(v).replace(/[^\d.]/g, '') || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
const code = (pre, n) => pre + String(n).padStart(5, '0');
document.addEventListener('focusin', e => {
const t = e.target;
if (t && t.matches && t.matches('input[type="number"],input[data-num]')) setTimeout(() => { try { t.select(); } catch(_){try{window.__swallow&&window.__swallow('L3390',_)}catch(_){}} }, 0);
});
document.addEventListener('input', e => {
const t = e.target;
if (!t || !t.matches || !t.matches('input[type="number"],input[data-num]')) return;
const clean = t.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1');
if (t.value !== clean) t.value = clean;
});
const D = {
prodOrders: [
],
plans: [
['لم يُسجَّل', 'خطة ديسمبر', '2026-12-01', '2026-12-31', '3 أوامر', 'معتمدة']
],
maintSched: [
['لم يُسجَّل', 'خط الإنتاج ١', 'كل ٣٠ يوم', '2026-12-20', 'مجدول']
],
maintLogs: [
['لم يُسجَّل', 'خط الإنتاج ١', 'صيانة وقائية', '2026-12-05', 'مكتمل']
],
rework: [
],
downtime: [
['لم يُسجَّل', 'خط الإنتاج ٢', '2026-12-04', '90 دقيقة', 'عطل ميكانيكي']
]
};
B.L2('prod-orders', { t: 'أوامر التشغيل المرحلية', nocount: 1, add: 'أمر تشغيل جديد', addTo: 'prod-order-new', date: 1,
pills: ['مخطط', 'قيد التنفيذ', 'مكتمل', 'ملغي'], pillCol: 4, crumb: cr('أوامر التشغيل المرحلية'),
cols: [['المعرف', 180], ['الصنف', 190], ['المستودع', 200], ['الكمية', 110], ['الحالة', 120]] }, []);
B.L2('prod-plans', { t: 'خطط الإنتاج', nocount: 1, add: 'خطة إنتاج جديدة', addTo: 'plan-new', date: 1,
pills: ['مسودة', 'معتمدة', 'ملغاة'], pillCol: 5, crumb: cr('خطط الإنتاج'),
cols: [['المعرف', 180], ['اسم الخطة', 170], ['من', 120], ['إلى', 120], ['الأوامر', 110], ['الحالة', 110]] }, []);
B.L2('maint-sched', { t: 'جداول الصيانة', nocount: 1, add: 'جدول صيانة جديد', addTo: 'maint-sched-new', date: 1,
pills: ['مجدول', 'متأخر', 'ملغي'], pillCol: 4, crumb: cr('جداول الصيانة'),
cols: [['المعرف', 180], ['الماكينة', 170], ['التكرار', 150], ['الموعد القادم', 140], ['الحالة', 110]] }, []);
B.L2('maint-logs', { t: 'سجلات الصيانة', nocount: 1, add: 'سجل صيانة', addTo: 'maint-log-new', date: 1,
crumb: cr('سجلات الصيانة'),
cols: [['المعرف', 180], ['الماكينة', 170], ['نوع الصيانة', 160], ['التاريخ', 120], ['الحالة', 110]] }, []);
B.L2('rework', { t: 'أوامر إعادة التصنيع', nocount: 1, add: 'أمر إعادة تصنيع', addTo: 'rework-new', date: 1,
pills: ['مسودة', 'قيد التنفيذ', 'مكتمل'], pillCol: 4, crumb: cr('أوامر إعادة التصنيع'),
cols: [['المعرف', 180], ['أمر التشغيل الأصلي', 180], ['الكمية', 100], ['الصنف', 180], ['الحالة', 110]] }, []);
B.L2('downtime', { t: 'سجلات التوقف', nocount: 1, add: 'سجل توقف', addTo: 'downtime-new', date: 1,
crumb: cr('سجلات التوقف'),
cols: [['المعرف', 180], ['الماكينة', 170], ['التاريخ', 120], ['المدة', 130], ['السبب', 160]] }, []);
const ROUTE_OF = { prodOrders: 'prod-orders', plans: 'prod-plans', maintSched: 'maint-sched', maintLogs: 'maint-logs', rework: 'rework', downtime: 'downtime' };
const F = (key, title, crumbArr, fields, list, rowFn, note) => {
const ctl = (c, i) => c.replace(/^<(input|select)/, `<$1 id="f-${key}-${i}"`); const triples = fields.map((f, i) => [f[0], ctl(f[1], i), f[2]]);
B.P2(key, title, () => (note ? `<div class="note" style="margin-bottom:14px">${note}</div>` : '') +
B.frm(title, [['', 3, triples]], {
pre: btn('حفظ', 'save', 'p', `data-act="sv-${key}"`), crumb: crumbArr
}), { sec: 'التصنيع' });
ACT['sv-' + key] = () => {
const vals = fields.map((f, i) => (document.getElementById(`f-${key}-${i}`)?.value || '').trim());
for (let i = 0; i < fields.length; i++) if (fields[i][2] && !vals[i]) return toast(`حقل «${fields[i][0]}» مطلوب`); const err = (typeof rowFn === 'function') ? rowFn(vals, true) : null; if (err) return toast(err); window.__unbuiltSave=window.__unbuiltSave||[]; try{ if(window.__unbuiltSave.indexOf(key)<0)window.__unbuiltSave.push(key) }catch(_u){}
return toast('الحفظ فى الشاشة دى لسه مش مبني');
};
};
const PACK = 12; 
F('prod-order-new', 'أمر تشغيل جديد', B.crumbs(mf, ['أوامر التشغيل المرحلية', 'prod-orders'], 'أمر جديد'), [
['الصنف', B.sel('اختر...', []), 1],
['المستودع', B.sel('اختر...', []), 1],
['الكمية', numIn('0'), 1],
['تاريخ البدء', B.dt(), 1]
], 'prodOrders', (v, check) => {
if (check) {
const q = Number(v[2]);
if (!q || q <= 0) return `حقل «الكمية» لازم يكون أكبر من صفر`; if (q % PACK !== 0) { const near = Math.max(PACK, Math.round(q / PACK) * PACK); return `حقل «الكمية» لازم يكون مضاعف حزمة الصنف (${PACK} وحدة)، أقرب قيمة صحيحة: ${near}`; } return null; } return [code('MFG-ORD-2026-', D.prodOrders.length + 3), v[0], v[1], v[2], 'مخطط']; }, `حزمة الصنف = ${PACK} وحدة. الكمية لازم تكون مضاعف ${PACK} (12 · 24 · 36 …).`); F('plan-new', 'خطة إنتاج جديدة', B.crumbs(mf, ['خطط الإنتاج', 'prod-plans'], 'خطة جديدة'), [ ['اسم الخطة', inp('مثال: خطة ديسمبر'), 1], ['من تاريخ', B.dt(), 1], ['إلى تاريخ', B.dt(), 1], ['عدد الأوامر', numIn('0'), 1] ], 'plans');
F('maint-sched-new', 'جدول صيانة جديد', B.crumbs(mf, ['جداول الصيانة', 'maint-sched'], 'جدول جديد'), [
['الماكينة', B.sel('اختر...', []), 1],
['التكرار', B.sel('اختر...', ['*كل ٣٠ يوم', 'كل ٩٠ يوم', 'كل ٦ أشهر']), 1],
['الموعد القادم', B.dt(), 1]
], 'maintSched');
F('maint-log-new', 'سجل صيانة', B.crumbs(mf, ['سجلات الصيانة', 'maint-logs'], 'سجل جديد'), [
['الماكينة', B.sel('اختر...', []), 1],
['نوع الصيانة', B.sel('اختر...', ['*وقائية', 'علاجية', 'طارئة']), 1],
['التاريخ', B.dt(), 1],
['التكلفة', numIn('0')]
], 'maintLogs');
F('rework-new', 'أمر إعادة تصنيع', B.crumbs(mf, ['أوامر إعادة التصنيع', 'rework'], 'أمر جديد'), [
['أمر التشغيل الأصلي', B.sel('اختر...', []), 1],
['الصنف', B.sel('اختر...', []), 1],
['الكمية', numIn('0'), 1]
], 'rework');
F('downtime-new', 'سجل توقف', B.crumbs(mf, ['سجلات التوقف', 'downtime'], 'سجل جديد'), [
['الماكينة', B.sel('اختر...', []), 1],
['التاريخ', B.dt(), 1],
['المدة (دقيقة)', numIn('0'), 1],
['السبب', inp('عطل ميكانيكي'), 1]
], 'downtime');
B.rt('التصنيع', {
'مراكز العمل': 'workstations',
'أوامر التشغيل المرحلية': 'prod-orders',
'خطط الإنتاج': 'prod-plans',
'جداول الصيانة': 'maint-sched',
'سجلات الصيانة': 'maint-logs',
'أوامر إعادة التصنيع': 'rework',
'سجلات التوقف': 'downtime'
});
})();

;

(() => {
const B = window.__b2, cr = t => B.crumbs(['إدارة العملاء', 'crm-dashboard'], t);
const inp = (ph, val) => `<input class="ctl" placeholder="${ph}" value="${val || ''}">`;
const numIn = (ph, val) => `<input class="ctl" type="text" inputmode="decimal" data-num placeholder="${ph}" value="${val || ''}">`;
const code = (pre, n) => pre + String(n).padStart(5, '0');
const D = {
team: [
],
notes: [
],
calls: [
],
acts: [
]
};
B.L2('crm-team', { t: 'أعضاء الفريق', nocount: 1, add: 'عضو فريق جديد', addTo: 'crm-team-new',
pills: ['نشط', 'موقوف'], pillCol: 4, crumb: cr('أعضاء الفريق'),
cols: [['المعرف', 180], ['الاسم', 190], ['الدور', 150], ['البريد الإلكتروني', 200], ['الحالة', 110]] }, []);
B.L2('crm-notes', { t: 'الملاحظات', nocount: 1, add: 'ملاحظة جديدة', addTo: 'crm-note-new', date: 1,
pills: ['مفتوحة', 'مغلقة'], pillCol: 4, crumb: cr('الملاحظات'),
cols: [['المعرف', 180], ['الموضوع', 190], ['مرتبط بـ', 200], ['التاريخ', 120], ['الحالة', 110]] }, []);
B.L2('crm-calls', { t: 'سجل المكالمات', nocount: 1, add: 'تسجيل مكالمة', addTo: 'crm-call-new', date: 1,
pills: ['صادرة', 'واردة'], pillCol: 3, crumb: cr('سجل المكالمات'),
cols: [['المعرف', 180], ['العميل', 190], ['النوع', 110], ['المدة', 110], ['التاريخ', 120], ['النتيجة', 140]] }, []);
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
const KIND = { 'مكالمة': 'var(--pri)', 'اجتماع': 'var(--teal)', 'مهمة': 'var(--amber)', 'متابعة': 'var(--indigo)' };
function calHTML(y, m) { 
const first = new Date(y, m - 1, 1);
const days = new Date(y, m, 0).getDate();
const pad = (first.getDay() + 1) % 7; 
const today = (function(){var d=new Date();var p2=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())})();
let cells = '';
for (let i = 0; i < pad; i++) cells += `<div style="min-height:96px;border:1px solid var(--line);border-radius:10px;background:#fafbfe"></div>`;
for (let d = 1; d <= days; d++) { const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; const items = D.acts.filter(a => a[0] === iso);
const chips = items.map(a => `<div data-act="cal-open" data-iso="${iso}" style="cursor:pointer;margin-top:4px;font-size:11px;padding:3px 6px;border-radius:6px;background:#fff;border:1px solid var(--line);border-inline-start:3px solid ${KIND[a[2]] || 'var(--pri)'}">${a[1].replace('، ', ' · ').slice(0, 40)}</div>`).join('');
const isToday = iso === today;
cells += `<div data-act="cal-new" data-iso="${iso}" style="min-height:96px;cursor:pointer;border:1px solid ${isToday ? 'var(--pri)' : 'var(--line)'};border-radius:10px;padding:6px;background:#fff"><div style="font-size:12px;color:${isToday ? 'var(--pri)' : 'var(--mut)'};font-weight:${isToday ? '700' : '400'}">${d}</div>${chips}</div>`;
}
return `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><div style="font-weight:700;font-size:15px">${MONTHS[m - 1]} ${y}</div><div style="display:flex;gap:8px"><span class="badge" style="background:#eef4ff;color:var(--pri)">عدد الأنشطة: ${D.acts.length}</span></div></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;margin-bottom:6px">${DAYS.map(d => `<div style="font-size:12px;color:var(--mut);text-align:center">${d}</div>`).join('')}</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px">${cells}</div><div style="margin-top:10px;font-size:12px;color:var(--mut)">اضغط على أي يوم تضيف نشاط فيه، أو على نشاط تشوف تفاصيله.</div>`;
}
B.P2('crm-calendar', 'التقويم', () => calHTML(2026, 12),
{ crumb: cr('التقويم'), pre: btn('نشاط جديد', 'plus', 'p', 'data-act="cal-new"'), sec: 'إدارة العملاء' });
ACT['cal-new'] = (el) => {
const iso = el && el.getAttribute && el.getAttribute('data-iso');
openRoute('crm-act-new');
const _prefill = (tries) => { const f = document.getElementById('f-crm-act-new-1'); if (f) { if (iso) f.value = iso; return; } if (tries > 0) setTimeout(() => _prefill(tries - 1), 120); };
setTimeout(() => _prefill(5), 60);
};
ACT['cal-open'] = (el) => {
const iso = el.getAttribute('data-iso');
const a = D.acts.find(x => x[0] === iso);
if (a) toast(`${a[1]}، ${a[2]}، ${a[0]}`);
};
const ROUTE_OF = { team: 'crm-team', notes: 'crm-notes', calls: 'crm-calls', acts: 'crm-calendar' };
const F = (key, title, crumbArr, fields, list, rowFn, note) => {
const ctl = (c, i) => c.replace(/^<(input|select)/, `<$1 id="f-${key}-${i}"`); const triples = fields.map((f, i) => [f[0], ctl(f[1], i), f[2]]);
B.P2(key, title, () => (note ? `<div class="note" style="margin-bottom:14px">${note}</div>` : '') +
B.frm(title, [['', 3, triples]], { pre: btn('حفظ', 'save', 'p', `data-act="sv-${key}"`), crumb: crumbArr }), { sec: 'إدارة العملاء' });
ACT['sv-' + key] = () => {
const vals = fields.map((f, i) => (document.getElementById(`f-${key}-${i}`)?.value || '').trim());
for (let i = 0; i < fields.length; i++) if (fields[i][2] && !vals[i]) return toast(`حقل «${fields[i][0]}» مطلوب`); const err = (typeof rowFn === 'function') ? rowFn(vals, true) : null; if (err) return toast(err); window.__unbuiltSave=window.__unbuiltSave||[]; try{ if(window.__unbuiltSave.indexOf(key)<0)window.__unbuiltSave.push(key) }catch(_u){}
return toast('الحفظ فى الشاشة دى لسه مش مبني');
};
};
F('crm-team-new', 'عضو فريق جديد', B.crumbs(['إدارة العملاء', 'crm-dashboard'], ['أعضاء الفريق', 'crm-team'], 'عضو جديد'), [
['الدور', B.sel('اختر...', ['*مندوب مبيعات', 'مدير مبيعات', 'دعم فني', 'مدير حسابات']), 1],
['البريد الإلكتروني', inp('name@example.com'), 1],
['الحالة', B.sel('اختر...', ['*نشط', 'موقوف']), 1]
], 'team');
F('crm-note-new', 'ملاحظة جديدة', B.crumbs(['إدارة العملاء', 'crm-dashboard'], ['الملاحظات', 'crm-notes'], 'ملاحظة جديدة'), [
['الموضوع', inp('مثال: متابعة عرض السعر'), 1],
['مرتبط بـ', B.sel('اختر...', []), 1],
['التاريخ', B.dt(), 1],
['نص الملاحظة', inp('اكتب الملاحظة'), 1],
['الحالة', B.sel('اختر...', ['*مفتوحة', 'مغلقة']), 1]
], 'notes');
F('crm-call-new', 'تسجيل مكالمة', B.crumbs(['إدارة العملاء', 'crm-dashboard'], ['سجل المكالمات', 'crm-calls'], 'مكالمة جديدة'), [
['العميل', B.sel('اختر...', []), 1],
['النوع', B.sel('اختر...', ['*صادرة', 'واردة']), 1],
['المدة (دقيقة)', numIn('0'), 1],
['التاريخ', B.dt(), 1],
['النتيجة', B.sel('اختر...', ['*تم التواصل', 'لم يرد', 'متابعة لاحقة']), 1]
], 'calls', (v, check) => {
if (check) {
const m = Number(v[2]);
if (!m || m <= 0) return `حقل «المدة (دقيقة)» لازم يكون أكبر من صفر`; return null; } return null; }); F('crm-act-new', 'نشاط جديد', B.crumbs(['إدارة العملاء', 'crm-dashboard'], ['التقويم', 'crm-calendar'], 'نشاط جديد'), [ ['النوع', B.sel('اختر...', ['*مكالمة', 'اجتماع', 'مهمة', 'متابعة']), 1], ['التاريخ', B.dt(), 1], ['المسؤول', B.sel('اختر...', []), 1], ['موضوع النشاط', '<input class="ctl" data-sv-subject="1">', 2] ], 'acts', (v, check) => {
if (check) return null;
return [v[2], v[0], v[1]];
}, 'النشاط بيظهر على اليوم اللي تختاره في التقويم فورًا بعد الحفظ.');
B.rt('إدارة العملاء', {
'أعضاء الفريق': 'crm-team',
'الملاحظات': 'crm-notes',
'سجل المكالمات': 'crm-calls',
'التقويم': 'crm-calendar'
});
})();

;

(() => {
const B = window.__b2;
const crF = t => B.crumbs(['إدارة الأسطول', 'vehicles'], t);
const crA = t => B.crumbs(['الأصول', 'assets'], t);
const inp = (ph, val) => `<input class="ctl" placeholder="${ph}" value="${val || ''}">`;
const numIn = (ph, val) => `<input class="ctl" type="text" inputmode="decimal" data-num placeholder="${ph}" value="${val || ''}">`;
const code = (pre, n) => pre + String(n).padStart(5, '0');
const num = v => Number(String(v).replace(/[^\d.-]/g, '') || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
const D = {
vehStock: [
],
tripSettle: [
],
carrierSettle: [
],
reval: [
]
};
B.L2('veh-stock-load', { t: 'تحميل مخزون المركبة', nocount: 1, add: 'تحميل جديد', addTo: 'veh-stock-new', date: 1,
pills: ['مسودة', 'معتمد', 'ملغي'], pillCol: 5, crumb: crF('تحميل مخزون المركبة'),
cols: [['المعرف', 180], ['المركبة', 190], ['الصنف', 190], ['الكمية', 100], ['التاريخ', 120], ['الحالة', 110]] }, []);
B.L2('trip-settle', { t: 'تسوية الرحلات', nocount: 1, date: 1,
pills: ['مسودة', 'معتمد'], pillCol: 3, crumb: crF('تسوية الرحلات'),
cols: [['المعرف', 180], ['السائق', 200], ['المركبة', 160], ['المبلغ', 140], ['التاريخ', 120], ['الحالة', 110]] }, []);
B.L2('carrier-settle', { t: 'تسوية الناقل', nocount: 1, add: 'تسوية ناقل', addTo: 'carrier-settle-new', date: 1,
pills: ['مسودة', 'معتمد'], pillCol: 3, crumb: crF('تسوية الناقل'),
cols: [['المعرف', 180], ['الناقل', 210], ['عدد الرحلات', 120], ['المبلغ', 140], ['التاريخ', 120], ['الحالة', 110]] }, []);
B.L2('asset-reval', { t: 'تعديل قيمة الأصول', nocount: 1, add: 'تعديل قيمة', addTo: 'asset-reval-new', date: 1,
crumb: crA('تعديل قيمة الأصول'),
cols: [['المعرف', 180], ['الأصل', 190], ['القيمة الدفترية', 150], ['القيمة الجديدة', 150], ['الفرق', 140], ['التاريخ', 120]] }, []);
const ROUTE_OF = { vehStock: 'veh-stock-load', tripSettle: 'trip-settle', carrierSettle: 'carrier-settle', reval: 'asset-reval' };
const F = (key, title, crumbArr, fields, list, rowFn, note, sec) => {
const ctl = (c, i) => c.replace(/^<(input|select)/, `<$1 id="f-${key}-${i}"`); const triples = fields.map((f, i) => [f[0], ctl(f[1], i), f[2]]);
B.P2(key, title, () => (note ? `<div class="note" style="margin-bottom:14px">${note}</div>` : '') +
B.frm(title, [['', 3, triples]], { pre: btn('حفظ', 'save', 'p', `data-act="sv-${key}"`), crumb: crumbArr }), { sec });
ACT['sv-' + key] = () => {
const vals = fields.map((f, i) => (document.getElementById(`f-${key}-${i}`)?.value || '').trim());
for (let i = 0; i < fields.length; i++) if (fields[i][2] && !vals[i]) return toast(`حقل «${fields[i][0]}» مطلوب`); const err = (typeof rowFn === 'function') ? rowFn(vals, true) : null; if (err) return toast(err); window.__unbuiltSave=window.__unbuiltSave||[]; try{ if(window.__unbuiltSave.indexOf(key)<0)window.__unbuiltSave.push(key) }catch(_u){}
return toast('الحفظ فى الشاشة دى لسه مش مبني');
};
};
F('veh-stock-new', 'تحميل مخزون المركبة', B.crumbs(['إدارة الأسطول', 'vehicles'], ['تحميل مخزون المركبة', 'veh-stock-load'], 'تحميل جديد'), [
['المركبة', B.sel('اختر...', []), 1],
['الصنف', B.sel('اختر...', []), 1],
['المستودع', B.sel('اختر...', []), 1],
['الكمية', numIn('0'), 1],
['التاريخ', B.dt(), 1]
], 'vehStock', (v, check) => {
if (check) {
const q = Number(v[3]);
if (!q || q <= 0) return `حقل «الكمية» لازم يكون أكبر من صفر`; return null; } return [code('FLT-VS-2026-', D.vehStock.length + 1), v[0], v[1], v[3], v[4], 'مسودة']; }, null, 'إدارة الأسطول'); F('trip-settle-new', 'تسوية رحلة', B.crumbs(['إدارة الأسطول', 'vehicles'], ['تسوية الرحلات', 'trip-settle'], 'تسوية جديدة'), [ ['الرحلة', B.sel('اختر...', []), 1], ['السائق', B.sel('اختر...', []), 1], ['النقدية المسلَّمة', numIn(''), 1], ['المصروف', numIn('')], ['التاريخ', B.dt(), 1] ], 'tripSettle', (v, check) => {
const cash = Number(v[2] || 0), exp = Number(v[3] || 0);
if (check) {
if (!cash || cash <= 0) return `حقل «النقدية المسلَّمة» لازم يكون أكبر من صفر`; if (exp > cash) return `حقل «المصروف» أكبر من النقدية المسلَّمة (${num(cash)})، الصافي مش ينفع يكون سالب`;
return null;
}
return [code('FLT-TS-2026-', D.tripSettle.length + 1), v[0], v[1], num(cash), num(exp), num(cash - exp), 'مسودة'];
}, 'الصافي بيتحسب لوحده: النقدية المسلَّمة ناقص المصروف.', 'إدارة الأسطول');
F('carrier-settle-new', 'تسوية ناقل', B.crumbs(['إدارة الأسطول', 'vehicles'], ['تسوية الناقل', 'carrier-settle'], 'تسوية جديدة'), [
['الناقل', B.sel('اختر...', []), 1],
['عدد الرحلات', numIn('0'), 1],
['المبلغ', numIn('0'), 1],
['التاريخ', B.dt(), 1]
], 'carrierSettle', (v, check) => {
if (check) {
if (!Number(v[1])) return `حقل «عدد الرحلات» لازم يكون أكبر من صفر`;
if (!Number(v[2])) return `حقل «المبلغ» لازم يكون أكبر من صفر`;
return null;
}
return null;
}, null, 'إدارة الأسطول');
F('asset-reval-new', 'تعديل قيمة أصل', B.crumbs(['الأصول', 'assets'], ['تعديل قيمة الأصول', 'asset-reval'], 'تعديل جديد'), [
['الأصل', B.sel('اختر...', []), 1],
['القيمة الدفترية', numIn('0'), 1],
['القيمة الجديدة', numIn('0'), 1],
['سبب التعديل', B.sel('اختر...', ['*إعادة تقييم', 'هبوط قيمة', 'تحسين'], ), 1],
['التاريخ', B.dt(), 1]
], 'reval', (v, check) => {
const oldV = Number(v[1] || 0), newV = Number(v[2] || 0);
if (check) {
if (!oldV || oldV <= 0) return `حقل «القيمة الدفترية» لازم يكون أكبر من صفر`;
if (!newV || newV <= 0) return `حقل «القيمة الجديدة» لازم يكون أكبر من صفر`;
if (newV === oldV) return `حقل «القيمة الجديدة» مساوي للقيمة الدفترية، مفيش تعديل يتحفظ`;
return null;
}
const diff = newV - oldV;
const fmt = diff < 0 ? `(${num(Math.abs(diff))})` : `+${num(diff)}`;
return null;
}, 'الفرق بيتحسب لوحده بالسالب أو بالموجب. التعديل بيسجّل حركة، مش بيمسح القيمة القديمة.', 'الأصول');
B.rt('إدارة الأسطول', { 'السائقين': 'drivers', 'المركبات': 'vehicles', 'رحلات التوصيل': 'trip-new',
'تحميل مخزون المركبة': 'veh-stock-load', 'تسوية الناقل': 'carrier-settle' });
B.rt('الأصول', { 'صيانة الأصول': 'asset-maint', 'تعديل قيمة الأصول': 'asset-reval' });
})();

;

(() => {
const EASE = 'cubic-bezier(.22,1,.36,1)';
window.coaSetGroup = function (g, open) {
const id = g.getAttribute('data-coa-g');
g.setAttribute('aria-expanded', open ? 'true' : 'false');
document.querySelectorAll('#screen tr[data-coa-parent="' + id + '"]').forEach(k => {
const sub = k.getAttribute('data-coa-g');
if (open) {
k.hidden = false;
if (k.animate) k.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: EASE });
if (sub && k.getAttribute('aria-expanded') === 'true') window.coaSetGroup(k, true);
} else {
if (sub) window.coaSetGroup(k, false);
if (k.animate) {
const a = k.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 200, easing: EASE, fill: 'forwards' });
a.onfinish = () => { k.hidden = true; try { a.cancel(); } catch(_){try{window.__swallow&&window.__swallow('L3692',_)}catch(_){}} };
} else k.hidden = true;
}
});
};
const NEG = /^-\s?([\d,]+(?:\.\d+)?)$/;
const fix = root => {
if (!root || !root.querySelectorAll) return;
const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
acceptNode(n) {
const v = n.nodeValue;
if (!v || !NEG.test(v.trim())) return NodeFilter.FILTER_REJECT;
const p = n.parentElement;
if (!p || /^(INPUT|TEXTAREA|SELECT|SCRIPT|STYLE)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
if (!p.closest('td,th,table,.badge,.stat,.kpi,.money')) return NodeFilter.FILTER_REJECT;
return NodeFilter.FILTER_ACCEPT;
}
});
const hits = []; let n;
while ((n = walker.nextNode())) hits.push(n);
hits.forEach(x => { const m = x.nodeValue.trim().match(NEG); if (m) x.nodeValue = x.nodeValue.replace(m[0], '(' + m[1] + ')'); });
};
window.__fixNeg = fix;
let t = null;
new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => fix(document.getElementById('screen')), 50); })
.observe(document.body, { childList: true, subtree: true });
document.addEventListener('click', () => setTimeout(() => fix(document.getElementById('screen')), 80), true);
})();

;

(() => {
const B = window.__b2;
const nf = v => Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
/* v1118: موديول profit-dist (PD + pdHTML + pdsave/pdall + PD.paid) اتشال بالكامل — الراوت بيحوّل لـequity-dist من v634 */
const NAMES = [];
const seed = (key, n) => {
const L = LISTS[key];
if (!L || !L.cols) return;
const cols = L.cols.map(c => c[0]);
const pills = L.pills || [];
const rows = [];
for (let i = 1; i <= n; i++) { const row = cols.map(label => {
const l = String(label).trim();
const d = (n) => '2026-12-' + String(n).padStart(2, '0');
switch (l) {
case 'المعرف': return 'HR-' + key.slice(0, 3).toUpperCase() + '-2026-' + String(i).padStart(5, '0');
case 'الاسم': case 'الموظف': case 'الشريك': case 'السائق': case 'المندوب': return NAMES[i % NAMES.length];
case 'التاريخ': return d(8 + i);
case 'تاريخ البداية': case 'من': return d(8 + i);
case 'تاريخ النهاية': case 'إلى': return d(10 + i);
case 'وقت الحضور': return '09:0' + (i % 6);
case 'وقت الانصراف': return '17:0' + (i % 6);
case 'ساعات العمل': return '8';
case 'إجمالي الساعات': return '4';
case 'نوع المناوبة': return i % 2 ? 'مسائية' : 'صباحية';
case 'المبلغ': return (1200 * i) + '.00';
case 'أقصى مزايا': return (3000 + 500 * i) + '.00';
case 'السبب': return '';
case 'الحالة': return pills.length ? pills[(i - 1) % pills.length] : 'مسودة';
case 'النوع': return '';
default: return '';
}
});
if (key === 'attendance') {
const si = cols.indexOf('الحالة');
if (si >= 0 && /غائب|إجازة/.test(row[si])) {
cols.forEach((c, ci) => { if (/وقت/.test(c)) row[ci] = 'لم يُسجَّل'; if (/ساعات/.test(c)) row[ci] = '0'; });
}
}
rows.push(row);
}
L.rows = () => rows.map(r => [...r]);
};
const CNT = {
'attendance': ['attendance', 'سجل'],
'att-calendar': ['attendance', 'سجل'],
'leave-requests': ['leave-requests', 'طلب'],
'shift-assign': ['shift-assign', 'وردية'],
'overtime': ['overtime', 'سجل'],
'leave-alloc': ['leave-alloc', 'موظف'],
'report-attendance': ['attendance', 'سجل'],
'report-leave-balance': ['leave-alloc', 'موظف'],
'att-requests': ['att-requests', 'طلب'],
'expense-claims': ['expense-claims', 'مطالبة'],
'advances': ['advances', 'سلفة'],
'benefits': ['benefits', 'طلب']
};
const decorate = () => {
document.querySelectorAll('#screen .hcard').forEach(c => {
if (c.querySelector('.hcount')) return;
const go = c.getAttribute('data-go') || '';
const m = CNT[go];
if (!m) return;
if (!LISTS[m[0]]) return;
const n = (LISTS[m[0]].rows ? LISTS[m[0]].rows() : []).length;
const sp = document.createElement('span');
sp.className = 'hcount badge';
sp.style.cssText = 'margin-inline-start:auto;font-weight:700;white-space:nowrap;' +
(n ? 'background:#eef4ff;color:var(--pri)' : 'background:#f1f3f7;color:var(--mut)');
sp.textContent = n ? (n + ' ' + m[1]) : 'مفيش سجلات';
c.appendChild(sp);
});
};
let t2 = null;
const schedule = () => { clearTimeout(t2); t2 = setTimeout(decorate, 60); };
const _open = window.openRoute;
if (typeof _open === 'function') {
window.openRoute = function () { const r = _open.apply(this, arguments); schedule(); return r; };
}
new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
schedule();
})();

;

(() => {
const build=() => {
const COA = (window.__coa || []).filter(r => r[0] !== 'OUT');
const isGrp = r => !!(r[3] && String(r[3])[0] === 'r');
const grpName = {};
COA.forEach(r => { if (isGrp(r)) grpName[r[0]] = r[1]; });
const opts = COA.map(r => isGrp(r)
? `<option value="${window.__esc(r[0])}" data-grp="1">${window.__esc(r[0])}، ${window.__esc(r[1])} (مجموعة، ممنوع الترحيل)</option>`
: `<option value="${window.__esc(r[0])}">${window.__esc(r[0])}، ${window.__esc(r[1])}</option>`).join('');
const fill = () => {
document.querySelectorAll('#screen select').forEach(sl => {
if (sl.dataset.coaFilled) return;
if (!sl.options || !sl.options.length) return;
var __t0 = String(sl.options[0].textContent || '');
if (!/اسم الحساب|اختر حساب|^الحساب|حساب الخزنة/.test(__t0)) return;
sl.innerHTML = '<option value="">اختر حساب...</option>' + opts;
sl.dataset.coaFilled = '1';
sl.title = 'المجموعات ممنوع الترحيل عليها، اختر حساب قابل للترحيل';
sl.addEventListener('change', () => {
const v = sl.value;
if (!v) return;
if (grpName[v]) {
toast(`الحساب «${grpName[v]}» مجموعة تجميع، ممنوع الترحيل عليها. اختر حساب قابل للترحيل.`);
sl.value = '';
}
});
});
};
let t = null;
const sched = () => { clearTimeout(t); t = setTimeout(fill, 60); };
const _o = window.openRoute;
if (typeof _o === 'function') window.openRoute = function () { const r = _o.apply(this, arguments); sched(); return r; };
new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
sched();
};
if (window.__coa && window.__coa.length) { build(); return; }
/* v235: التحميل كان بيحصل مرة واحدة وقت تحميل السكربت قبل ما SB يبقى جاهز، فالشجرة تفضل فاضية */
var __coaLoading = false;
var loadCoa = function () {
if (__coaLoading) return true;
if (!window.SB || typeof SB.rpc !== 'function') return false;
__coaLoading = true;
SB.rpc('rpc_accounts_tree', { p_search: null, p_include_zero: true, p_as_of: null }).then(function (res) {
var rows = window.__rowsOf(res);
var mapped = rows.map(function (r) { return [String(r.code == null ? '' : r.code), r.name || '', r.type || '', r.isGroup ? 'r0' : '', (r.balance == null ? '' : r.balance), (r.debit == null ? '' : r.debit)]; });
__coaLoading = false;
if (typeof window.__coaRebuild === 'function') { window.__coaRebuild(mapped); }
else { window.__coa = mapped; }
build();
}).catch(function () { __coaLoading = false; build(); });
return true;
};
if (!loadCoa()) {
var __coaTries = 0;
var __coaIv = setInterval(function () {
__coaTries++;
if (loadCoa() || __coaTries > 120) clearInterval(__coaIv);
}, 500);
} else { build(); }
})();
