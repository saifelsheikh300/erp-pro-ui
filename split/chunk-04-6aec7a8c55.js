
/* v359: إذونات الاستلام — القايمة بتقرا من rpc_purchase_receipts_list بدل [] */
(function(){
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function pick(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]]!=null&&o[ks[i]]!=='')return o[ks[i]]}return null}
 function d2(v){ if(v==null||v==='')return '—'; var s=String(v); var m=s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m?(m[3]+'/'+m[2]+'/'+m[1]):s }
 function n2(v){ if(v==null||v==='')return '—'; var n=Number(v); return isFinite(n)?n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):String(v) }
 var LOADED=false, BUSY=false;
 function load(){
  if(BUSY) return; if(!window.SB||typeof SB.rpc!=='function') return;
  BUSY=true;
  SB.rpc('rpc_purchase_receipts_list',{p_search:null,p_supplier_id:null,p_doc_status:null,p_from:null,p_to:null,p_page:1,p_size:100}).then(function(r){
   var rows=rowsOf(r);
   window.__RRECEIPTS=rows.map(function(x){
    return [
     String(pick(x,['receipt_number','receiptNumber','number','doc_number'])||'—'),
     String(pick(x,['supplier_name','supplierName'])||'—'),
     (function(){var st=String(pick(x,['doc_status','docStatus','status'])||'').toLowerCase();var m={draft:'مسودة',posted:'معتمد',approved:'معتمد',cancelled:'ملغى',canceled:'ملغى',void:'ملغى',voided:'ملغى',returned:'مرتجع',closed:'مقفل'};return m[st]||(st?st:'—')})(),
     d2(pick(x,['receipt_date','receiptDate','entry_date','created_at'])),
     n2(pick(x,['total_base','total','grand_total','amount'])),
     (function(){var c=pick(x,['items_count','itemsCount']);return c==null?'—':String(c)})()
    ];
   });
   window.__RRECEIPTCOUNT=rows.length;
   LOADED=true; BUSY=false;
   if(route()==='receipts'){ try{window.openRoute('receipts')}catch(e){try{window.__swallow&&window.__swallow('L16770',e)}catch(_){}} }
  }).catch(function(){ BUSY=false; window.__RRECEIPTS=window.__RRECEIPTS||[] });
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__rr359){
  window.openRoute=function(r){ var ret=_o.apply(this,arguments); if(r==='receipts'&&!LOADED){ setTimeout(load,60) } return ret };
  window.openRoute.__rr359=1;
 }
 setInterval(function(){ if(route()==='receipts'&&!LOADED) load() },1200);
})();

;

/* v363: شريط مطابقة البنك (قراءة بس) + منع حساب المخزون فى القيد اليدوى */
(function(){
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function money(v){var n=Number(v);if(!isFinite(n))return '—';return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}

 /* ===== ١) شريط مطابقة البنك ===== */
 function barHost(){
  var st=document.getElementById('brStmt'); if(!st) return null;
  var card=st.closest('.card')||st.parentElement;
  if(!card) return null;
  var host=document.getElementById('brBar');
  if(!host){
   host=document.createElement('div'); host.id='brBar';
   host.style.cssText='margin:10px 0;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:#f8fafc;font-size:12.5px;display:flex;gap:18px;flex-wrap:wrap;align-items:center';
   card.parentNode.insertBefore(host,card);
  }
  return host;
 }
 function paintBar(){
  if(route()!=='bank-recon') return;
  var host=barHost(); if(!host) return;
  var tre=document.getElementById('brTrea');
  var tid=tre?String(tre.value||''):'';
  if(!tid){ host.innerHTML='<span class="mut">اختار الخزينة/البنك عشان نحسب المقارنة.</span>'; return }
  var a={p_treasury_account_id:tid,p_from:null,p_to:null,p_search:null,p_page:1,p_size:1};
  var f=document.getElementById('brFrom'), t=document.getElementById('brTo');
  if(f&&f.value) a.p_from=f.value; if(t&&t.value) a.p_to=t.value;
  Promise.all([
   SB.rpc('rpc_bank_recon_list',a).catch(function(e){try{window.__v1505miss&&window.__v1505miss(e)}catch(_){}return null}),
   SB.rpc('rpc_treasury_accounts_list',{}).catch(function(e){try{window.__v1505miss&&window.__v1505miss(e)}catch(_){}return null})
  ]).then(function(res){
   if(!res)return; /* v1040 */
   var st=res[0]||{}, tt=res[1];
   var tot=st.totals||{};
   var sd=(tot.debit!=null)?Number(tot.debit):null, sc=(tot.credit!=null)?Number(tot.credit):null;
   if(sd==null||sc==null){ sd=0;sc=0; rowsOf(st).forEach(function(r){ sd+=Number(r.debit||0); sc+=Number(r.credit||0) }) }
   var stmt=sd-sc;
   var trows=rowsOf(tt), hit=trows.filter(function(x){return String(x.id||x.treasury_account_id)===tid})[0];
   var book=hit?(hit.balance!=null?Number(hit.balance):null):null;
   var diff=(book==null)?null:(stmt-book);
   var color=(diff==null)?'#475569':(Math.abs(diff)<0.01?'#065f46':'#b91c1c');
   host.innerHTML='<span style="margin-inline-end:22px"><b>رصيد كشف البنك:</b> <bdi dir="ltr">'+money(stmt)+'</bdi></span>'+
    '<span style="margin-inline-end:22px"><b>رصيد الدفاتر:</b> <bdi dir="ltr">'+(book==null?'—':money(book))+'</bdi></span>'+
    '<span style="margin-inline-end:22px;color:'+color+'"><b>الفرق:</b> <bdi dir="ltr">'+(diff==null?'—':money(diff))+'</bdi>'+(diff!=null&&Math.abs(diff)<0.01?' ✓ متطابق':'')+'</span>'+
    '<span class="mut" style="font-size:11px">قراءة فقط — من سطور الكشف ورصيد الخزنة</span>';
  });
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__br363){
  window.openRoute=function(r){ var ret=_o.apply(this,arguments); if(r==='bank-recon'){ setTimeout(paintBar,500); setTimeout(paintBar,1500) } return ret };
  window.openRoute.__br363=1;
 }
 document.addEventListener('change',function(e){
  var t=e.target; if(!t||!t.id) return;
  if(route()==='bank-recon'&&(t.id==='brTrea'||t.id==='brFrom'||t.id==='brTo')) setTimeout(paintBar,400);
 },true);
 setInterval(function(){ if(route()==='bank-recon'&&document.getElementById('brStmt')&&!document.getElementById('brBar')) paintBar() },1500);

 /* ===== ٢) منع حساب المخزون فى القيد اليدوى ===== */
 var MAP=null, LOADING=false;
 /* v1484: loadMap اتشالت — دالة ميتة. */
 /* v1423: الحارس ده كان بيصنّف الحساب من **اسمه** (أى اسم فيه «مخزون/مخازن/بضاعة»)،
    فكان بيمنع «5.001 تكلفة البضاعة المباعة» — وده حساب مصروفات مش مخزون، والقاعدة بتقبله.
    الواجهة مبقتش تكرر التحقق: القاعدة هى الحكم، ورسالتها هى اللى بتظهر للمستخدم. */
 window.__invGuard=function(lines){ return Promise.resolve(null) };
})();

;

/* v364: شاشة المصروف النقدى على rpc_add_expense + مركز التكلفة على cost_center_save */
(function(){
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L16875',e)}catch(_){}}}
 function today(){var d=new Date(),p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
 function g(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''}
 function n(id){var v=g(id).replace(/,/g,'');var x=Number(v);return (v!==''&&isFinite(x))?x:null}

 var CATS=[], TREAS=[];
 /* v1202: حارس إعادة دخول — ضغطتين متتاليتين كانوا بيعملوا مصروفين وقيدين والفلوس تخرج مرتين. */
 var CE_BUSY=false;
 /* v1203: مفتاح واحد لكل فورم — بيتولد لما الشاشة تفتح، بيتبعت مع كل ضغطة،
    وبيتجدد بس بعد نجاح أو ضبط المصنع. الضغطة التانية بقت آمنة من السيرفر كمان. */
 var CE_KEY='';
 function ceNewKey(){
  try{ if(window.crypto&&window.crypto.randomUUID) return window.crypto.randomUUID() }catch(e){}
  return 'ce-'+Date.now()+'-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
 }
 function loadRefs(){
  if(!window.SB||typeof SB.rpc!=='function') return Promise.resolve();
  return Promise.all([
   SB.rpc('rpc_expense_categories',{}).catch(function(e){try{window.__v1505miss&&window.__v1505miss(e)}catch(_){}return null}),
   SB.rpc('rpc_treasury_accounts_list',{}).catch(function(e){try{window.__v1505miss&&window.__v1505miss(e)}catch(_){}return null})
  ]).then(function(r){
   if(!r)return; /* v1040 */
   CATS=rowsOf(r[0]); TREAS=rowsOf(r[1]);
   var c=document.getElementById('ceCat');
   if(c) c.innerHTML='<option value="">اختر التصنيف…</option>'+CATS.map(function(x){return '<option value="'+esc(x.id)+'" data-name="'+esc(x.name||'')+'">'+esc(x.name||x.code||'')+'</option>'}).join('');
   var t=document.getElementById('ceTrea');
   if(t) t.innerHTML='<option value="">اختر الخزنة…</option>'+TREAS.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name||'')+'</option>'}).join('');
  });
 }
 function payToggle(){
  var p=g('cePay'), t=document.getElementById('ceTreaWrap');
  if(t) t.style.display=(p==='آجل')?'none':'';
 }
 function fixedToggle(){
  var f=document.getElementById('ceFixed'), b=document.getElementById('ceFixedBox');
  if(b) b.style.display=(f&&f.checked)?'':'none';
 }
 /* v1202: رقم المستند مش بيرجع من rpc_add_expense (بيرجع uuid بس) — بنقراه من القايمة بالـid */
 function ceReadNumber(id,cb){
  function fin(v){ try{ if(cb)cb(v||'') }catch(e){} }
  if(!id||!window.SB||typeof SB.rpc!=='function'){ fin(''); return }
  var KEYRE=/^(expense_no|expense_number|entry_no|doc_no|document_no|number|code|ref|reference|serial|seq)$/i;
  function pick(row){
   if(!row||typeof row!=='object')return '';
   for(var k in row){ if(KEYRE.test(String(k))){ var v=row[k]; if(v!=null&&String(v).trim()!=='')return String(v).trim() } }
   return '';
  }
  SB.rpc('rpc_expenses_list',{p_page:1,p_size:20}).then(function(res){
   var rows=rowsOf(res); if(!rows||!rows.length){ fin(''); return }
   var hit=null;
   for(var i=0;i<rows.length;i++){ var r=rows[i]; if(r&&String(r.id||'')===id){ hit=r; break } }
   var num=pick(hit); if(!num){ fin(''); return }
   var out=document.getElementById('ceOut');
   var bdi=out?out.querySelector('bdi'):null; if(bdi) bdi.textContent=num;
   fin(num);
  }).catch(function(){ fin('') });
 }
 function saveExpense(){
  if(CE_BUSY) return;
  var err=document.getElementById('ceErr'); if(err)err.textContent='';
  var amt=n('ceAmount');
  if(amt==null||amt<=0){ if(err)err.textContent='المبلغ مطلوب وأكبر من صفر'; return }
  var cat=document.getElementById('ceCat');
  var catId=cat?String(cat.value||''):'';
  if(!catId){ if(err)err.textContent='اختار تصنيف المصروف'; return }
  var catName=cat&&cat.selectedIndex>=0?String(cat.options[cat.selectedIndex].getAttribute('data-name')||cat.options[cat.selectedIndex].textContent||''):'';
  var pay=g('cePay')||'كاش';
  var tre=g('ceTrea');
  if(pay!=='آجل'&&!tre){ if(err)err.textContent='اختار الخزنة اللى اتدفع منها'; return }
  var fixed=!!(document.getElementById('ceFixed')||{}).checked;
  var args={
   p_main_category:catName||'مصروفات متنوعة',
   p_amount:amt,
   p_sub_category:'',
   p_description:g('ceDesc'),
   p_is_recurring:false,
   p_is_fixed_asset:fixed,
   p_payment_method:pay,
   p_expense_date:(function(){var el=document.getElementById('ceDate');var iso=el?(el.getAttribute('data-iso')||''):'';return iso||g('ceDate')||today()})(),
   p_treasury_account_id:(pay==='آجل'?null:tre),
   p_category_id:catId
  };
  if(!CE_KEY) CE_KEY=ceNewKey();
  args.p_idempotency_key=CE_KEY;
  if(fixed){
   var life=n('ceLife'); if(life!=null) args.p_useful_life_months=life;
   args.p_depreciation_method=g('ceDep')||depOpts()[0];
   if(depNeedsRate(g('ceDep'))){
    var _e=document.getElementById('ceErr');
    if(_e){_e.style.color='#0f172a';_e.style.background='#f1f5f9';_e.style.border='1px solid #cbd5e1';_e.style.borderRadius='10px';_e.style.padding='8px 10px';_e.textContent='الطريقة دى محتاجة نسبة إهلاك أو قيمة إنقاذ — هتتظبط من تصنيفات الأصول.'}
    return;
   }
  }
  var b=document.getElementById('ceSave'); if(b)b.disabled=true;
  CE_BUSY=true;
  SB.rpc('rpc_add_expense',args).then(function(id){if(window.__v1504ok&&!window.__v1504ok(id)){try{window.__v1504rej(id,'rpc_add_expense')}catch(_){}return}
   CE_BUSY=false;
   if(b)b.disabled=false;
   CE_KEY=ceNewKey(); /* المستند اللى بعده مستند جديد */
   var num='';
   try{ if(id&&typeof id==='object'){ num=String(id.number==null?'':id.number) } }catch(e){}
   var ref=num||''; /* v1370: ممنوع عرض UUID كرقم مستند */
   var out=document.getElementById('ceOut');
   if(out) out.innerHTML='<div class="card sec" style="margin-top:10px;border:1px solid #bbf7d0"><b>اتسجل المصروف</b>'+
     (ref?(' · رقم المستند: <bdi dir="ltr">'+esc(ref)+'</bdi>'):' · رقم المستند: بدون رقم')+
     '<div class="mut" style="font-size:12px;margin-top:6px">المبلغ '+esc(String(args.p_amount))+' · '+esc(String(args.p_main_category||''))+(args.p_description?(' · '+esc(String(args.p_description))):'')+'</div></div>';
   try{ var a1=document.getElementById('ceAmount'); if(a1)a1.value=''; var d1=document.getElementById('ceDesc'); if(d1)d1.value=''; }catch(e){}
   /* v1202: توست واحد، ومش بنقوله «اتسجل» قبل ما نعرف رقم المستند (أو نتأكد إنه مش راجع) */
   var _said=false;
   function _say1(r){ if(_said)return; _said=true; var v=r||ref; say('اتسجل المصروف'+(v?(' · '+v):'')) }
   setTimeout(function(){ _say1('') },1500);
   try{ ceReadNumber(String((id&&id.id)||id||''),_say1) }catch(e){ _say1('') }
  }).catch(function(e){
   CE_BUSY=false;
   if(b)b.disabled=false;
   var m=(e&&(e.message||e.details||e.hint))||'مقدرناش نسجل المصروف';
   if(err) err.textContent=String(m);
   say(String(m));
  });
 }
 function depOpts(){
  var l=null;
  try{ if(typeof window.lookupList==='function') l=window.lookupList('asset_categories.depreciation_method')||window.lookupList('asset_categories.depreciationMethod') }catch(e){}
  var out=[];
  if(l&&l.length){ out=l.map(function(x){return String((x&&(x.value!=null?x.value:x))||'').trim()}).filter(function(v){return !!v}) }
  if(!out.length) out=['القسط الثابت','المتناقض المضاعف','القيمة الدفترية المتناقصة','يدوي'];
  return out;
 }
 /* v868: الطرق اللى محتاجة نسبة إهلاك/قيمة إنقاذ مش هتشتغل من شاشة المصروف —
    rpc_add_expense مابتبعتش نسبة ولا إنقاذ، فالاختيار هيترفض فى القاعدة. بنقولها قبل الحفظ. */
 function depNeedsRate(v){ return /متناقص|متناقض|مضاعف/.test(String(v||'')) }
 function depOptsHtml(){
  return depOpts().map(function(v){ return '<option value="'+esc(v)+'">'+esc(v)+'</option>' }).join('');
 }
 /* v365: مفيش استبدال لأى شاشة — الفورم القديم بيتخفى وقت العرض بس (نفس الشاشة، مش شاشة تانية) */
 function buildExpense(){
  if(route()!=='cash-expense') return;
  if(document.getElementById('ceSave')) return;
  CE_KEY=''; /* فورم جديد = مفتاح جديد */
  var scr=document.getElementById('ceHost')||document.getElementById('screen'); if(!scr) return;
  var root=document.createElement('div'); root.id='ceRoot';
  root.innerHTML='<div class="card sec" style="max-width:640px;margin-inline:auto">'+
   '<h4 style="margin:0 0 10px">مصروف نقدى</h4>'+
   '<div class="field2"><label>المبلغ *</label><input class="ctl" id="ceAmount" inputmode="decimal" placeholder="0.00"></div>'+
   '<div class="field2" style="margin-top:8px"><label>التصنيف *</label><select class="ctl" id="ceCat"></select></div>'+
   '<div class="field2" style="margin-top:8px"><label>طريقة الدفع</label><select class="ctl" id="cePay"><option>كاش</option><option>تحويل بنكي</option><option>شيك</option><option>آجل</option></select></div>'+
   '<div class="field2" id="ceTreaWrap" style="margin-top:8px"><label>الخزنة اللى اتدفع منها *</label><select class="ctl" id="ceTrea"></select></div>'+
   '<div class="field2" style="margin-top:8px"><label>التاريخ</label><input class="ctl" type="date" id="ceDate" lang="en-GB" value="'+today()+'"></div>'+
   '<div class="field2" style="margin-top:8px"><label>الوصف</label><input class="ctl" id="ceDesc" placeholder="مثلاً: مستلزمات مكتب"></div>'+
   '<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="ceFixed"><span>أصل ثابت (هيتسجل فى الأصول ويتعمل له إهلاك)</span></label>'+
   '<div id="ceFixedBox" style="display:none;margin-top:8px"><div class="field2"><label>العمر الافتراضى (شهور)</label><input class="ctl" id="ceLife" inputmode="numeric" value="36"></div>'+
   '<div class="field2" style="margin-top:8px"><label>طريقة الإهلاك</label><select class="ctl" id="ceDep">'+depOptsHtml()+'</select>'
   +'<div class="mut" style="font-size:11.5px;margin-top:4px">الطرق اللى محتاجة نسبة إهلاك أو قيمة إنقاذ بتتظبط من شاشة تصنيفات الأصول.</div></div></div>'+
   '<div class="mut" id="ceErr" style="color:#b91c1c;font-size:12px;margin-top:8px"></div>'+
   '<div style="margin-top:12px"><button class="b p" type="button" id="ceSave">تسجيل المصروف</button></div>'+
   '<div id="ceOut"></div><div id="ceListWrap"></div></div>';
  scr.appendChild(root);
  /* v1187: الفورم القديم كان بيفضل فى الـDOM مخفى، فبقى فى الصفحة نسختين كاملتين
     وزرارين «تسجيل المصروف» — واحد ميت. بنشيله بدل ما نخفيه، فتفضل نسخة واحدة.
     (النسخة اللى بتشتغل هى ceRoot، وده اللى المستخدم بيسجّل منه.) */
  [].slice.call(scr.children).forEach(function(ch){ if(ch!==root && !(ch.classList&&ch.classList.contains('phead'))){ try{ ch.remove() }catch(e){ ch.style.display='none' } } });
  document.getElementById('cePay').addEventListener('change',payToggle);
  document.getElementById('ceFixed').addEventListener('change',fixedToggle);
  document.getElementById('ceSave').addEventListener('click',saveExpense);
  loadRefs();
  ceListMount();
 }
 /* ===== v1510: آخر المصروفات + إلغاء (rpc_void_expense) ===== */
 var CE_LIST=null;
 function ceMoney(v){ if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل'; return Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) }
 function ceListMount(){
  try{
   if(route()!=='cash-expense')return;
   var w=document.getElementById('ceListWrap');
   if(!w||w.getAttribute('data-v1510')==='1')return;
   w.setAttribute('data-v1510','1');
   w.innerHTML='<div class="card sec" style="max-width:640px;margin:14px auto 0">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px">'
    +'<b style="font-size:14px">آخر المصروفات</b>'
    +'<button class="b g" type="button" id="ceLReload" style="font-size:11.5px;padding:3px 10px">تحديث</button></div>'
    +'<div id="ceLNote"></div><div id="ceLBody" class="mut">بيتم التحميل…</div></div>';
   var rl=document.getElementById('ceLReload');
   if(rl)rl.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();ceListLoad()},true);
   ceListLoad();
  }catch(e){try{window.__swallow&&window.__swallow('L1510m',e)}catch(_){}}
 }
 function ceListLoad(){
  var b=document.getElementById('ceLBody'); if(!b)return;
  if(!window.SB||typeof SB.rpc!=='function'){ b.textContent='مفيش اتصال بالقاعدة دلوقتى'; return }
  b.innerHTML='<span class="mut">بيتم التحميل…</span>';
  SB.rpc('rpc_expenses_list',{p_page:1,p_size:20}).then(function(r){
   CE_LIST=rowsOf(r); ceListPaint();
  }).catch(function(e){
   var m=(window.__errText?window.__errText(e):((e&&(e.message||e.details||e.hint))||'خطأ'));
   b.innerHTML='<span style="color:#b91c1c">تعذّر تحميل المصروفات — مش «مفيش مصروفات». '+esc(m)+'</span>';
   console.warn('[v1510] expenses_list',m);
  });
 }
 function ceListPaint(){
  var b=document.getElementById('ceLBody'); if(!b)return;
  var rows=CE_LIST||[];
  if(!rows.length){ b.innerHTML='<span class="mut">مفيش مصروفات مسجلة.</span>'; return }
  /* v1510: القاعدة لسه مش بترجّع رقم المصروف/الحالة فى القايمة — بنقولها صريحة بدل ما نعرض فراغ */
  var missNo=true, missSt=true;
  rows.forEach(function(x){ if(x.expense_no!=null&&String(x.expense_no).trim()!=='')missNo=false; if(x.status!=null)missSt=false });
  var note=document.getElementById('ceLNote');
  if(note){
   var t=[]; if(missNo)t.push('رقم المصروف'); if(missSt)t.push('الحالة');
   note.innerHTML=t.length?('<div class="note" style="border-inline-start:4px solid #b45309;font-size:11.5px;margin-bottom:8px">القاعدة مش بترجّع '+t.join(' و')+' فى قائمة المصروفات دلوقتى — بيتحفظ بس مش بيوصل للشاشة. مسجّل فى KNOWN-LIMITS.</div>'):'';
  }
  var h='<div class="tw" style="overflow-x:auto"><table style="width:100%"><thead><tr>'
   +'<th>رقم المصروف</th><th>التاريخ</th><th>البيان</th><th>المبلغ</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>';
  rows.forEach(function(x){
   var id=String(x.id||'');
   var no=(x.expense_no==null||String(x.expense_no).trim()==='')?'لم يُسجَّل':String(x.expense_no);
   var st=String(x.status||'');
   var voided=(st==='voided');
   var stTxt=voided?'<span class="tag2 red">ملغي</span>':(st===''?'<span class="mut">لم يُسجَّل</span>':'<span class="tag2 green">معتمد</span>');
   var info=x.void_reason?('<div class="mut" style="font-size:11px;margin-top:3px">السبب: '+esc(String(x.void_reason))+(x.reversalNo?(' · قيد العكس: '+esc(String(x.reversalNo))):'')+'</div>'):'';
   var act=(voided||!id)?'<span class="mut">—</span>':('<button class="b sq g" type="button" data-cevoid="'+esc(id)+'" data-ceno="'+esc(no)+'" style="font-size:11px;padding:2px 8px">إلغاء</button>');
   h+='<tr data-ceid="'+esc(id)+'">'
    +'<td dir="ltr">'+esc(no)+'</td>'
    +'<td dir="ltr">'+esc(String(x.expense_date||'').slice(0,10)||'لم يُسجَّل')+'</td>'
    +'<td>'+esc(String(x.description||'—'))+'</td>'
    +'<td dir="ltr">'+ceMoney(x.total)+'</td>'
    +'<td style="white-space:nowrap">'+stTxt+info+'</td>'
    +'<td style="white-space:nowrap">'+act+'</td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 document.addEventListener('click',function(e){
  try{
   if(route()!=='cash-expense')return;
   var t=e.target; if(!t||!t.closest)return;
   var b=t.closest('[data-cevoid]'); if(!b)return;
   e.preventDefault(); e.stopPropagation();
   var id=b.getAttribute('data-cevoid')||'', no=b.getAttribute('data-ceno')||'';
   if(!id)return;
   if(!window.__void1510){ say('أداة الإلغاء لسه مالحقتش تحمّل — جرّب تانى'); return }
   window.__void1510.open({kind:'expense',id:id,no:no,onDone:function(res){
    var rows=CE_LIST||[];
    for(var i=0;i<rows.length;i++){
     if(String(rows[i].id)===String(id)){
      rows[i].status='voided';
      rows[i].void_reason=String((res&&res.void_reason)||'');
      rows[i].reversalNo=String((res&&res.reversal_number)||'');
      break;
     }
    }
    ceListPaint();
    say('اتلغى المصروف '+(no||'')+((res&&res.reversal_number)?(' · قيد العكس '+res.reversal_number):''));
   }});
  }catch(x){try{window.__swallow&&window.__swallow('L1510c',x)}catch(_){}}
 },true);
 function buildCostCenter(){
  if(route()!=='cost-center-new') return;
  if(document.getElementById('ccSave')) return;
  var scr=document.getElementById('ccHost')||document.getElementById('screen'); if(!scr) return;
  var root=document.createElement('div'); root.id='ccRoot';
  root.innerHTML='<div class="card sec" style="max-width:600px;margin-inline:auto">'+
   '<h4 style="margin:0 0 10px">مركز تكلفة جديد</h4>'+
   '<div class="field2"><label>الاسم *</label><input class="ctl" id="ccName"></div>'+
   '<div class="field2" style="margin-top:8px"><label>الكود</label><input class="ctl" id="ccCode" dir="ltr"></div>'+
   '<div class="field2" style="margin-top:8px"><label>مركز التكلفة الرئيسى</label><select class="ctl" id="ccParent"><option value="">بدون</option></select></div>'+
   '<div class="field2" style="margin-top:8px"><label>الوصف</label><input class="ctl" id="ccDesc"></div>'+
   '<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="ccActive" checked><span>نشط</span></label>'+
   '<div class="mut" id="ccErr" style="color:#b91c1c;font-size:12px;margin-top:8px"></div>'+
   '<div style="margin-top:12px"><button class="b p" type="button" id="ccSave">حفظ</button></div>'+
   '<div id="ccOut"></div></div>';
  scr.appendChild(root);
  /* v1187: الفورم القديم كان بيفضل فى الـDOM مخفى، فبقى فى الصفحة نسختين كاملتين
     وزرارين «تسجيل المصروف» — واحد ميت. بنشيله بدل ما نخفيه، فتفضل نسخة واحدة.
     (النسخة اللى بتشتغل هى ceRoot، وده اللى المستخدم بيسجّل منه.) */
  [].slice.call(scr.children).forEach(function(ch){ if(ch!==root && !(ch.classList&&ch.classList.contains('phead'))){ try{ ch.remove() }catch(e){ ch.style.display='none' } } });
  if(window.SB&&typeof SB.rpc==='function'){
   SB.rpc('rpc_cost_centers_list',{}).then(function(r){
    var rows=rowsOf(r), sel=document.getElementById('ccParent');
    if(sel) sel.innerHTML='<option value="">بدون</option>'+rows.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name||x.code||'')+'</option>'}).join('');
   }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
  }
  document.getElementById('ccSave').addEventListener('click',function(){
   var err=document.getElementById('ccErr');
   var name=g('ccName');
   if(!name){ if(err)err.textContent='الاسم مطلوب'; return }
   var args={p_name:name,p_description:g('ccDesc')||null};
   var b=document.getElementById('ccSave'); if(b)b.disabled=true;
   SB.rpc('rpc_add_cost_center',args).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_add_cost_center')}catch(_){}return}
    if(b)b.disabled=false;
    var out=document.getElementById('ccOut'); if(out) out.innerHTML='<div class="card sec" style="margin-top:10px">اتحفظ مركز التكلفة</div>';
    say('اتحفظ مركز التكلفة');
   }).catch(function(e){
    if(b)b.disabled=false;
    var m=(e&&(e.message||e.details||e.hint))||'مقدرناش نحفظ';
    if(err) err.textContent=String(m); say(String(m));
   });
  });
 }
 function tick(){
  var r=route();
  if(r==='cash-expense') buildExpense();
  else if(r==='cost-center-new') buildCostCenter();
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__ce364){
  window.openRoute=function(r){ var ret=_o.apply(this,arguments); if(r==='cash-expense'||r==='cost-center-new') setTimeout(tick,200); return ret };
  window.openRoute.__ce364=1;
 }
 setInterval(tick,1200); tick();
})();

;

/* v374: منع النداءات المكررة المتزامنة على نفس الـRPC (كانت شاشة البيع بتنادى rpc_shift_current 6 مرات فى 2.6 ثانية)
   بيوحّد النداء الجارى بس — مفيش كاش ولا بيانات قديمة، أول ما النداء يخلص اللى بعده بينفّذ عادى */
(function(){
if(window.__rpcDedupe)return; window.__rpcDedupe=1;
function install(){
 if(!window.SB||typeof SB.rpc!=='function')return false;
 if(SB.rpc.__dd)return true;
 var orig=SB.rpc.bind(SB); var inflight={};
 var w=function(n,a){
  var key=String(n)+'|';
  try{key+=(a?JSON.stringify(a):'')}catch(e){key+='?'}
  if(inflight[key])return inflight[key];
  var p=orig(n,a);
  if(p&&typeof p.then==='function'){
   inflight[key]=p;
   var clear=function(){delete inflight[key]};
   p.then(clear,clear);
  }
  return p;
 };
 w.__dd=1; SB.rpc=w;
 return true;
}
if(!install()){var tries=0;var t=setInterval(function(){tries++;if(install()||tries>40)clearInterval(t)},250)}
})();

;

/* v388: مستند واحد بس — أى زرار حفظ/تسجيل بيتقفل أول ما يتدوس ويتفضل مقفول لحد ما الرد يرجع أو 12 ثانية */
(function(){
if(window.__saveGuard)return; window.__saveGuard=1;
var RX=/^(حفظ|تسجيل|تنفيذ|اعتماد|صرف|إضافة|اضافة|اربط|توزيع|إلغاء توزيع|تأكيد)/;
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest?e.target.closest('button'):null;
 if(!b)return;
 var t=(b.textContent||'').trim();
 if(!RX.test(t))return;
 if(b.__locked){ if(b.__lockSeq!=null&&(window.__rpcSeq||0)>b.__lockSeq){ e.preventDefault(); e.stopImmediatePropagation(); return; } /* v1070: مفيش نداء شغال — القفل علق من محاولة فاشلة. بنفكّه ونكمّل بدل ما الزرار يموت */ try{ b.__locked=false; b.disabled=false; b.removeAttribute('aria-busy'); }catch(x){} }
 b.__locked=true; b.__lockSeq=(window.__rpcSeq||0);
 try{ b.disabled=true; b.setAttribute('aria-busy','true'); }catch(x){try{window.__swallow&&window.__swallow('L17063',x)}catch(_){}}
 /* v853: الزرار بيرجع شغال أول ما العملية تخلص (نجحت أو فشلت) — مش بعد 12 ثانية */
 b.__release=function(){ try{ b.__locked=false; b.disabled=false; b.removeAttribute('aria-busy'); }catch(x){try{window.__swallow&&window.__swallow('L17064',x)}catch(_){}} };
 /* v1074: لو الضغطة مابعتتتش ولا نداء، القفل بيطلع بعد ٦٠٠ مللى بدل ما الزرار يفضل ميت */
 setTimeout(function(){ try{ if((window.__rpcSeq||0)===(b.__lockSeq||0)&&b.__release)b.__release() }catch(e){} },0);
 setTimeout(function(){ if(b.__release)b.__release() },12000);
},true);
window.__btnUnlock=function(){
 var rel=function(){
  [].slice.call(document.querySelectorAll('button')).forEach(function(b){
   try{ if(b&&b.__release)b.__release() }catch(e){}
   try{ if(b){ b.__v684busy=false; b.disabled=false; b.classList.remove('v684busy') } }catch(e){}
  });
  try{ if(typeof window.__btnUnlock2==='function')window.__btnUnlock2() }catch(e){}
 };
 rel();
 setTimeout(rel,0); setTimeout(rel,40);
};
})();

;

/* v389: مفتاح idempotency لكل مستند (بيتبعت لما الدوال تقبله) + تحديث قائمة إذونات الاستلام بعد الحفظ */
(function(){
if(window.__idem)return; window.__idem=1;
var ON=true, KEY=null;
/* v1470: الدوال اللى بتقبل p_idempotency_key فعلاً (48 من كتالوج RPC).
   قبل كده أى دالة add او create كانت تتبعت بمفتاح فيرد 404 PGRST202 ثم يعيد النداء = نداء مهدور. */
var IDEM_OK={"rpc_add_capital_movement":1,"rpc_add_customer_opening_balance":1,"rpc_add_expense":1,"rpc_add_items_to_invoice":1,"rpc_add_opening_inventory":1,"rpc_add_partner_opening_capital":1,"rpc_asset_dispose":1,"rpc_bundle_assemble":1,"rpc_convert_quotation":1,"rpc_create_credit_note":1,"rpc_create_debit_note":1,"rpc_create_invoice":1,"rpc_create_purchase_invoice":1,"rpc_create_purchase_order":1,"rpc_create_purchase_receipt":1,"rpc_create_purchase_request":1,"rpc_create_quick_invoice":1,"rpc_customer_refund":1,"rpc_hr_applicant_save_idem":1,"rpc_import_journal":1,"rpc_import_purchases":1,"rpc_invoice_amend":1,"rpc_journal_entry_create":1,"rpc_journal_entry_create_try":1,"rpc_open_invoice":1,"rpc_payment_voucher":1,"rpc_payment_voucher_ex":1,"rpc_payroll_pay":1,"rpc_pos_sale":1,"rpc_post_manual_journal":1,"rpc_profit_distribute":1,"rpc_purchase_invoice_create":1,"rpc_purchase_receipt_create":1,"rpc_receipt_voucher":1,"rpc_receipt_voucher_ex":1,"rpc_record_return":1,"rpc_record_sale":1,"rpc_record_standalone_return":1,"rpc_record_standalone_supplier_return":1,"rpc_record_supplier_return":1,"rpc_sales_order_convert":1,"rpc_sales_order_create":1,"rpc_stock_adjustment":1,"rpc_stock_issue":1,"rpc_stock_receipt":1,"rpc_transfer_stock":1,"rpc_update_sales_order":1,"rpc_withdraw_admin_right":1,"rpc_void_invoice":1,"rpc_void_return":1,"rpc_void_supplier_return":1,"rpc_invoice_unpay":1,"rpc_register_prepaid_expense":1,"rpc_import_stock_moves":1,"rpc_shift_open":1,"rpc_payment_order_save":1,"rpc_voucher_allocate":1,"rpc_add_sales_rep_expense":1}
try{window.__IDEM_OK=IDEM_OK}catch(e){}
function newKey(){ try{ if(window.crypto&&window.crypto.randomUUID) return window.crypto.randomUUID(); }catch(e){try{window.__swallow&&window.__swallow('L17073',e)}catch(_){}} return 'k-'+Date.now()+'-'+Math.random().toString(36).slice(2) }
function install(){
 if(!window.SB||typeof SB.rpc!=='function')return false;
 if(SB.rpc.__idem)return true;
 var orig=SB.rpc.bind(SB);
 var w=function(n,a){
  var nm=String(n||'');
  /* v1353: تعطيل المفتاح بقى لكل دالة لوحدها (مش للبرنامج كله) — قبل كده أى دالة مش بتقبل
     p_idempotency_key كانت بتوقف المفاتيح عن كل البرنامج، فالإشعار المدين يتبعت من غير مفتاح. */
  try{ if(window.__idemNoKey&&window.__idemNoKey[nm]) return orig(n,a) }catch(_e){}
  /* v1470: المفتاح للدوال اللى بتقبله بس — مفيش نداء مهدور */
  if(!(ON&&IDEM_OK[nm]))return orig(n,a);
  var args={}; for(var k in (a||{})) args[k]=a[k];
  if(!args.p_idempotency_key){ if(!KEY) KEY=newKey(); args.p_idempotency_key=KEY; }
  var p=orig(nm,args);
  if(!p||typeof p.then!=='function')return p;
  return p.then(function(r){
   KEY=null;
   if(nm==='rpc_create_purchase_receipt'){ setTimeout(function(){ try{ window.openRoute('receipts') }catch(e){try{window.__swallow&&window.__swallow('L17088',e)}catch(_){}} },700) }
   return r;
  }).catch(function(e){
   var m=String((e&&(e.message||e.details||e.hint))||'');
   if(/Could not find the function|p_idempotency_key|schema cache/i.test(m)){
    /* v1353: بنعطّل المفتاح للدالة دى بس، مش لكل البرنامج */
    try{ (window.__idemNoKey=window.__idemNoKey||{})[nm]=1 }catch(_e){}
    return orig(nm,a);
   }
   throw e;
  });
 };
 w.__idem=1; SB.rpc=w; return true;
}
if(!install()){var t=0;var iv=setInterval(function(){t++;if(install()||t>40)clearInterval(iv)},250)}
window.__idemStatus=function(){return {on:ON,key:KEY}};
})();

;

/* v391: ترحيل الإهلاك من شاشة الأصول (rpc_assets_depreciate) + طريقة «دفعة نهائية» */
(function(){
if(window.__dep391)return; window.__dep391=1;
function route(){try{return String(ROUTE||'')}catch(e){return ''}}
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L17110',e)}catch(_){}}}
function inject(){
 if(route()!=='assets')return;
 var sc=document.getElementById('screen'); if(!sc)return;
 if(document.getElementById('depRunBtn'))return;
 var acts=sc.querySelector('.phead .acts')||sc.querySelector('.acts');
 if(!acts)return;
 var b=document.createElement('button');
 b.className='b p'; b.id='depRunBtn'; b.type='button';
 b.textContent='ترحيل الإهلاك';
 b.onclick=function(){
  var d=new Date(),iso=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
  if(window.__depAssetId){ say('الترحيل بالجملة لكل الأصول المستحقة عن الشهر، مش لأصل واحد. شيل اختيار الأصل الأول.'); return }
  var __depGo=function(){
  b.disabled=true;
  SB.rpc('rpc_assets_depreciate',{p_entry_date:iso}).then(function(r){
   var rows=Array.isArray(r)?r:((r&&(r.rows||r.data))||[]);
   var n=rows.length, sum=0;
   rows.forEach(function(x){var v=Number(x.amount!=null?x.amount:(x.depreciation!=null?x.depreciation:0)); if(isFinite(v))sum+=v});
   /* v1064: الرد {ok:true,total:0} كان بيسكت — بنقول السبب صريح */
   var _tot=(r&&r.total!=null)?Number(r.total):null;
   if(!n){
    say(_tot===0?('مفيش أصول مستحقة فى '+iso.slice(0,7)+'. القسط الأول بيتولّد بعد شهر من بداية الاهلاك — شوف «جدول الاهلاك» لكل أصل لمعرفة تاريخ أول قسط. والطريقة يدوي مش بتولّد أقساط.'):'مفيش أصول مستحقة للترحيل');
   } else {
    say('اترحّل إهلاك '+n+' أصل بإجمالي '+sum.toFixed(2));
   }
   try{window.openRoute('assets')}catch(e){try{window.__swallow&&window.__swallow('L17130',e)}catch(_){}}
  }).catch(function(e){ b.disabled=false; say('مقدرناش نرحّل الإهلاك: '+((e&&(e.message||e.details))||'خطأ')) });
  };
  /* v1062: لو أداة التأكيد ما حمّلتش، الزرار كان بيسكت تماما */
  if(typeof window.__cfm!=='function'){ say('أداة التأكيد لسه ما حمّلتش — جرّب تانى بعد لحظة'); return }
  try{ window.__cfm('ترحيل إهلاك الشهر حتى '+iso+' لكل الأصول المستحقة؟',__depGo); }
  catch(e){ say('مقدرناش نفتح تأكيد الترحيل: '+((e&&e.message)||e)) }
  };
 acts.appendChild(b);
}
setInterval(function(){try{inject()}catch(e){try{window.__swallow&&window.__swallow('L17135',e)}catch(_){}}},1200);
inject();
})();

;

/* v392: تعبئة «مجموعة الأصناف» فى فورم الصنف + جدول الإهلاك */
(function(){
if(window.__v392)return; window.__v392=1;
function route(){try{return String(ROUTE||'')}catch(e){return ''}}
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L17144',e)}catch(_){}}}
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
/* ١) مجموعة الأصناف */
function fillGroups(){
 if(route()!=='item-new')return;
 var sel=null;
 var boxes=[].slice.call(document.querySelectorAll('#screen .field2'));
 for(var i=0;i<boxes.length;i++){var l=boxes[i].querySelector('label');if(l&&/مجموعة الأصناف/.test(l.textContent||'')){sel=boxes[i].querySelector('select');break}}
 if(!sel||sel.getAttribute('data-v392'))return;
 sel.setAttribute('data-v392','1');
 SB.rpc('rpc_item_groups_list',{p_search:null,p_type:null,p_page:1,p_size:500}).then(function(res){
  var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
  if(!rows.length){sel.innerHTML='<option value="">مفيش مجموعات — اعمل مجموعة الأول</option>';return}
  sel.innerHTML='<option value="">اختر مجموعة الأصناف</option>'+rows.map(function(g){
   var code=g.code||g.group_code||'';var nm=g.name||g.group_name||'';
   return '<option value="'+esc(code)+'">'+esc(code?code+'، ':'')+esc(nm)+'</option>';
  }).join('');
  say('اتجابت '+rows.length+' مجموعة أصناف');
 }).catch(function(e){ sel.removeAttribute('data-v392'); say('مقدرناش نجيب مجموعات الأصناف: '+((e&&e.message)||'خطأ')) });
}
/* ٢) جدول الإهلاك */
function depTable(){
 var ov=document.createElement('div');ov.className='over';ov.id='depOv';
 ov.innerHTML='<div class="modal" style="max-width:900px;width:92%"><header><h4>جدول الإهلاك</h4><button data-x aria-label="إغلاق">×</button></header><div class="bd" id="depBody" style="max-height:60vh;overflow:auto"><div class="mut">بيتم التحميل…</div></div><footer><button class="b g" data-x>إغلاق</button></footer></div>';
 document.body.appendChild(ov);
 ov.addEventListener('click',function(e){ if(e.target.closest('[data-x]')) ov.remove(); });
 (function(){var _q=null;
  try{
   var qs='select=asset_id,installment,schedule_date,amount,posted,posted_at,journal_number&order=schedule_date.desc&limit=200';
   if(window.__depAssetId)qs+='&asset_id=eq.'+encodeURIComponent(String(window.__depAssetId));
   _q=SB.table('asset_depreciation_schedule',qs);
  }catch(e0){
   var b0=document.getElementById('depBody');
   if(b0)b0.innerHTML='<div style="color:#dc2626;padding:14px">تعذّر تحميل الجدول: '+esc((e0&&e0.message)||e0||'خطأ')+'</div>';
   return;
  }
  Promise.resolve(_q).then(function(res){
  if(res&&res.error){var body0=document.getElementById('depBody');if(body0)body0.innerHTML='<div style="color:#dc2626;padding:14px">'+String(res.error.message||res.error).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</div>';return}
  /* v858: SB.table بيرجّع مصفوفة مباشرة — لازم تتحسب صفوف */
  var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);var body=document.getElementById('depBody');
  if(!body)return;
  if(!rows.length){body.innerHTML='<div class="mut" style="padding:14px">مفيش أقساط إهلاك متولّدة. اضغط «ترحيل الإهلاك» الأول.</div>';return}
  var tot=0,posted=0;rows.forEach(function(x){var v=Number(x.amount);if(isFinite(v)){tot+=v;if(x.posted)posted+=v}});

  body.innerHTML='<div class="tw"><table style="width:100%;min-width:760px"><thead><tr><th>الأصل</th><th>التاريخ</th><th>القسط</th><th>المبلغ</th><th>مرحّل</th><th>رقم القيد</th></tr></thead><tbody>'+
   rows.map(function(x){
    return '<tr><td>'+esc(x.assetName||x.assetCode||'')+'</td><td dir="ltr">'+esc(String(x.schedule_date /* عقد مختلط — الاحتياطى مقصود */ ||x.scheduleDate||'').slice(0,10))+'</td><td>'+esc(x.installment==null?'':x.installment)+'</td><td dir="ltr">'+esc(Number(x.amount||0).toFixed(2))+'</td><td>'+(x.posted?'نعم':'لا')+'</td><td dir="ltr">'+esc(x.journal_number /* عقد مختلط — الاحتياطى مقصود */ ||x.journalNumber||'—')+'</td></tr>'
   }).join('')+'</tbody><tfoot><tr style="font-weight:700;background:#f8fafc"><td colspan="3">إجمالي الإهلاك (الأقساط المعروضة)</td><td dir="ltr">'+tot.toFixed(2)+'</td><td colspan="2">منها مرحّل: <span dir="ltr">'+posted.toFixed(2)+'</span> · غير مرحّل: <span dir="ltr">'+(tot-posted).toFixed(2)+'</span></td></tr></tfoot></table></div><div class="mut" style="margin-top:8px">عدد الصفوف المعروضة: '+rows.length+' · الإجمالي محسوب من الأقساط الظاهرة فى الجدول بس'+(window.__depAssetId?'':' (كل الأصول)')+'</div>';
 }).catch(function(e){var body=document.getElementById('depBody');if(body)body.innerHTML='<div style="color:#dc2626;padding:14px">مقدرناش نجيب جدول الإهلاك: '+esc((e&&(e.message||e.details))||'خطأ')+'</div>'});
 })();
}
function injectAssets(){
 if(route()!=='assets')return;
 var acts=document.querySelector('#screen .phead .acts');if(!acts)return;
 /* v1424: شاشة الأصول كان ناقصها زرار «أصل جديد» — فورم الإضافة موجود (موديال __v852open)
    والمسار asset-new بيروح للقايمة ويفتح الموديال، بس مفيش زرار بيوصّله. الزرار بقى موجود. */
 if(!document.getElementById('assetAddBtn')){
  var ab=document.createElement('button');ab.className='b p';ab.id='assetAddBtn';ab.type='button';
  ab.setAttribute('data-act','add');ab.textContent='أصل جديد';
  ab.onclick=function(ev){ try{ev.preventDefault();ev.stopPropagation()}catch(e){}; try{ if(window.__v852open) window.__v852open(null) }catch(e){} };
  acts.insertBefore(ab, acts.firstChild);
 }
 if(!document.getElementById('depTableBtn')){
  var t=document.createElement('button');t.className='b g';t.id='depTableBtn';t.type='button';t.textContent='جدول الإهلاك';
  t.onclick=depTable;acts.appendChild(t);
 }
 if(!document.getElementById('depRunBtn')){
  var b=document.createElement('button');b.className='b p';b.id='depRunBtn';b.type='button';b.textContent='ترحيل الإهلاك';
  b.onclick=function(){
   var d=new Date(),iso=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
   if(window.__depAssetId){ say('الترحيل بالجملة لكل الأصول المستحقة عن الشهر، مش لأصل واحد.'); return }
   var __depGo=function(){
   b.disabled=true;
   SB.rpc('rpc_assets_depreciate',{p_entry_date:iso}).then(function(r){
    var o=(Array.isArray(r)?r[0]:r)||{};
    say(o.ok===false?('الإهلاك اترفض: '+((o.error||o.message)||'')):('اترحّل إهلاك '+((o.assets!=null)?o.assets:0)+' أصل بإجمالي '+(Number(o.total||0)).toFixed(2)+' لشهر '+((o.month)||iso)));
    b.disabled=false;try{window.openRoute('assets')}catch(e){try{window.__swallow&&window.__swallow('L17200',e)}catch(_){}}
   }).catch(function(e){b.disabled=false;say('مقدرناش نرحّل الإهلاك: '+((e&&(e.message||e.details))||'خطأ'))});
  };
  window.__cfm('ترحيل إهلاك الشهر حتى '+iso+' لكل الأصول المستحقة؟',__depGo);
  };
  acts.appendChild(b);
 }
}
document.addEventListener('click',function(e){
 var tr=e.target&&e.target.closest?e.target.closest('#screen tr[data-asset-id]'):null;
 if(tr){window.__depAssetId=tr.getAttribute('data-asset-id')||null}
},true);
setInterval(function(){try{fillGroups();injectAssets()}catch(e){try{window.__swallow&&window.__swallow('L17210',e)}catch(_){}}},1200);

fillGroups();injectAssets();
/* v1001: إغلاق وردية من شاشة «إقفال نقطة البيع» — النداء rpc_pos_session_close
   والمتوقع جاى من القاعدة (expectedCash). مفيش حساب على الشاشة. */
(function(){
 if(window.__posClose1001)return; window.__posClose1001=1;
 function rowsOf(r){var o=(r&&(r.data||r))||{}; if(Array.isArray(o))return o; return (o.rows||o.data||o.items||[])}
 function mny(v){return (v==null||v==='')?'—':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function inject(){
  try{
   if(typeof route!=='function'||route()!=='pos-closing')return;
   var acts=document.querySelector('#screen .phead .acts'); if(!acts)return;
   if(document.getElementById('posCloseBtn'))return;
   var b=document.createElement('button'); b.id='posCloseBtn'; b.className='b p'; b.type='button'; b.textContent='إغلاق وردية مفتوحة';
   b.onclick=openPicker; acts.appendChild(b);
  }catch(e){}
 }
 function openPicker(){
  SB.rpc('rpc_pos_sessions_list',{p_status:'مفتوحة',p_terminal_id:null,p_profile_id:null,p_from:null,p_to:null,p_page:1,p_size:50}).then(function(r){
   var L=rowsOf(r).filter(function(x){return String((x&&x.status)||'')==='مفتوحة'});
   if(!L.length){ say('مفيش وردية مفتوحة دلوقتى.'); return }
   var opts=L.map(function(x,i){return '<option value="'+i+'">'+esc(String(x.shiftNo||x.id||''))+' · '+esc(String(x.userName||''))+'</option>'}).join('');
   var body='<div class="field2"><label>الوردية</label><select class="ctl" id="pcSel">'+opts+'</select></div>'
    +'<div class="mut" id="pcInfo" style="margin:10px 0;line-height:1.9"></div>'
    +'<div class="field2"><label>المعدود فعليًا (كاش)</label><input class="ctl" id="pcCount" dir="ltr" inputmode="decimal" placeholder="0.00"></div>'
    +'<div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="pcNotes"></textarea></div>'
    +'<div class="mut" style="margin-top:8px">المتوقع رقم من القاعدة · الفرق بيتحسب هناك بعد الإغلاق ومش بيتحسب على الشاشة.</div>';
   var st={count:'',notes:''};
   modal('إغلاق وردية', body, 'تأكيد الإغلاق', function(){
    var sel=document.getElementById('pcSel'), i=+((sel&&sel.value)||0), ses=L[i];
    var _cEl=document.getElementById('pcCount'), _nEl=document.getElementById('pcNotes');
    var cnt=String(((_cEl&&_cEl.value)||st.count||'')).trim();
    var notes=String(((_nEl&&_nEl.value)||st.notes||'')).trim();
    if(!ses){ say('اختار وردية.'); return }
    if(cnt===''){ say('اكتب المبلغ المعدود.'); return }
    var val=Number(cnt); if(!isFinite(val)){ say('المبلغ المعدود لازم يكون رقم.'); return }
    SB.rpc('rpc_pos_session_close',{p_session_id:String(ses.id),p_closing_balance:val,p_notes:(notes||null)}).then(function(res){
     var o=(res&&(res.data||res))||{}; if(Array.isArray(o))o=o[0]||{};
     if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
     return SB.rpc('rpc_pos_sessions_list',{p_status:null,p_terminal_id:null,p_profile_id:null,p_from:null,p_to:null,p_page:1,p_size:200}).then(function(rr){
      var hit=null; rowsOf(rr).forEach(function(x){ if(String(x.id||'')===String(ses.id))hit=x });
      if(!hit){ say('النداء رجع من غير خطأ — بس الوردية مش ظاهرة فى القايمة بعد الإغلاق.'); return }
      if(String(hit.status||'')==='مفتوحة'){ say('الوردية لسه مفتوحة فى القاعدة — الإغلاق ما وصلش.'); return }
      say('اتقفلت الوردية '+String(hit.shiftNo||'')+' · الفرق من القاعدة: '+mny(hit.difference));
      try{openRoute('pos-closing')}catch(e){}
     });
    }).catch(function(e){ say('مقدرناش نقفل الوردية: '+String((e&&(e.message||e.details))||e||'')) });
   });
   setTimeout(function(){
    var sel=document.getElementById('pcSel'); if(!sel)return;
    try{var _c=document.getElementById('pcCount'),_n=document.getElementById('pcNotes');
     if(_c)_c.addEventListener('input',function(){st.count=_c.value});
     if(_n)_n.addEventListener('input',function(){st.notes=_n.value});}catch(e){}
    function upd(){ var ses=L[+sel.value||0]; var el=document.getElementById('pcInfo'); if(!ses||!el)return;
     el.innerHTML='الكاشير: <b>'+esc(String(ses.userName||'—'))+'</b> · الخزينة: '+esc(String(ses.treasuryName||'—'))
      +' · فتح بـ <b dir="ltr">'+mny(ses.openingBalance)+'</b> · المتوقع <b dir="ltr">'+mny(ses.expectedCash)+'</b>'; }
    sel.addEventListener('change',upd); upd();
   },60);
  }).catch(function(e){ say('مقدرناش نجيب الورديات: '+String((e&&(e.message||e.details))||e||'')) });
 }

/* v1003: فتح الوردية بالدالة الكاملة rpc_pos_session_open (بتسجّل الجهاز)، مش rpc_shift_open.
   مفيش تخمين جهاز: يا إما المستخدم مختار، يا إما فيه جهاز واحد بس. وبعد الفتح بنقرا ونتأكد. */
window.__posOpenSession=function(opt){
 opt=opt||{};
 function rowsOf2(r){var o=(r&&(r.data||r))||{}; if(Array.isArray(o))return o; return (o.rows||o.data||o.items||[])}
 function terms(){
  if(window.__posTerms)return Promise.resolve(window.__posTerms);
  return SB.rpc('rpc_pos_terminals_list',{p_search:null,p_active:true,p_page:1,p_size:200}).then(function(r){
   window.__posTerms=rowsOf2(r)||[]; return window.__posTerms;
  }).catch(function(){ window.__posTerms=[]; return [] });
 }
 return terms().then(function(T){
  var tid=String(opt.terminalId||'').trim();
  if(!T.length) return {ok:false,message:'مفيش جهاز نقطة بيع مسجّل. سجّل جهاز الأول — الوردية مش هتتفتح من غيره.'};
  if(!tid){ if(T.length===1){ tid=String(T[0].id||'') } else { return {ok:false,message:'اختار جهاز نقطة البيع الأول — الوردية مش هتتفتح من غير جهاز.'} } }
  if(!tid){ return {ok:false,message:'مفيش جهاز نقطة بيع مسجّل. سجّل جهاز الأول.'} }
  var tname=''; T.forEach(function(x){ if(String(x.id||'')===tid) tname=String((x.code?x.code+' — ':'')+(x.name||'')) });
  if(!tname && T.length){ return {ok:false,message:'الجهاز المختار مش موجود فى قايمة الأجهزة.'} }
  return SB.rpc('rpc_pos_session_open',{p_terminal_id:tid,p_opening_balance:opt.bal,p_treasury_account_id:opt.tre,p_notes:(opt.notes||null)}).then(function(r){
   var o=(r&&(r.data||r))||{}; if(Array.isArray(o))o=o[0]||{};
   if(o&&o.ok===false) return {ok:false,message:'القاعدة رفضت: '+String(o.message||o.error||'مرفوض')};
   var no=String(o.shiftNo||o.shift_number||o.number||'');
   return SB.rpc('rpc_pos_sessions_list',{p_status:'مفتوحة',p_terminal_id:null,p_profile_id:null,p_from:null,p_to:null,p_page:1,p_size:50}).then(function(rr){
    var L=rowsOf2(rr)||[], hit=null;
    L.forEach(function(x){ if(no&&String(x.shiftNo||'')===no) hit=x });
    if(!hit&&L.length) hit=L[0];
    if(!hit) return {ok:false,message:'النداء رجع من غير خطأ — بس مفيش وردية مفتوحة ظاهرة بعد الفتح.'};
    if(hit.terminalId==null||String(hit.terminalId||'')==='') return {ok:false,message:'اتفتحت وردية '+(hit.shiftNo||'')+' بس من غير جهاز — لازم تتقفل وتتفتح تانى بعد ما تختار الجهاز.'};
    return {ok:true,shiftNo:String(hit.shiftNo||no||''),terminalName:tname,warn:o.warn||null,treasuryBalance:(o.treasuryBalance!=null?o.treasuryBalance:null)};
   });
  }).catch(function(e){ return {ok:false,message:'مقدرناش نفتح الوردية: '+String((e&&(e.message||e.details))||e||'')} });
 });
};
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__posClose1001){ window.openRoute=function(){ var r=_o.apply(this,arguments); setTimeout(inject,90); setTimeout(inject,450); return r }; try{_o.__posClose1001=1}catch(e){} }
 inject();
})();
/* v1020: «إعدادات نقاط البيع» كانت مسار شغال ومش موصول من أى تنقّل — بند فى الإعدادات + زرار فى شاشة البيع */
(function(){
 if(window.__posCfgLink)return; window.__posCfgLink=1;
 function addBtn(){
  try{
   if(typeof route!=='function')return;
   var r=route();
   if(r!=='pos-screen'&&r!=='pos-config-hub'&&r!=='pos-opening')return;
   if(document.getElementById('posCfgBtn'))return;
   var acts=document.querySelector('#screen .phead .acts')||document.querySelector('#screen .phead');
   if(!acts)return;
   var b=document.createElement('button'); b.id='posCfgBtn'; b.className='b g'; b.type='button'; b.textContent='إعدادات نقاط البيع';
   b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); try{ openRoute('pos-config') }catch(_){} },true);
   acts.appendChild(b);
  }catch(e){}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__posCfgLink){ window.openRoute=function(){ var r=_o.apply(this,arguments); setTimeout(addBtn,150); setTimeout(addBtn,700); return r }; try{_o.__posCfgLink=1}catch(e){} }
 addBtn();
})();
/* v1019: «أجهزة نقطة البيع» — زرار «جهاز جديد» يوصّل للمسار الشغال pos-profile-new */
(function(){
 if(window.__posProfBtn)return; window.__posProfBtn=1;
 function inject(){
  try{
   if(typeof route!=='function'||route()!=='pos-profiles')return;
   var acts=document.querySelector('#screen .phead .acts')||document.querySelector('#screen .phead');
   if(!acts||document.getElementById('posProfNew'))return;
   var b=document.createElement('button'); b.id='posProfNew'; b.className='b p'; b.type='button'; b.textContent='جهاز جديد';
   b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); try{ openRoute('pos-profile-new') }catch(_){} },true);
   acts.appendChild(b);
  }catch(e){}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__posProfBtn){ window.openRoute=function(){ var r=_o.apply(this,arguments); setTimeout(inject,150); setTimeout(inject,700); return r }; try{_o.__posProfBtn=1}catch(e){} }
 inject();
})();
/* v1012: شاشة «سجلات التدقيق» (audit) — قراءة من audit_log بترتيب at desc, id desc. */
(function(){
 if(window.__audit1012)return; window.__audit1012=1;
 try{ if(window.PAGES&&!PAGES['audit']) PAGES['audit']={t:'سجلات التدقيق',html:function(){return '<div id="auditWrap" class="card sec"><div class="mut">بيتم التحميل…</div></div>'}}; }catch(e){}
 var ST={page:0,size:50,from:'',to:'',tbl:'',act:'',usr:'',rows:[],total:null,err:''};
 var ACT={INSERT:'إنشاء',UPDATE:'تعديل',DELETE:'حذف',insert:'إنشاء',update:'تعديل',delete:'حذف'};
 var TBL={payroll_entries:'مسير رواتب',purchase_receipts:'إذون استلام',purchase_orders:'أوامر شراء',sales:'مبيعات',invoices:'فواتير',
  items:'أصناف',item_variants:'متغيرات أصناف',customers:'عملاء',suppliers:'موردون',assets:'أصول',fixed_assets:'أصول ثابتة',
  journal_entries:'قيود يومية',journal_lines:'سطور قيود',treasury_accounts:'خزائن',cashier_shifts:'ورديات كاشير',
  stock_moves:'حركة مخزون',warehouses:'مخازن',employees:'موظفون',settings:'إعدادات',company_settings:'إعدادات الشركة',
  pos_sales:'مبيعات نقاط البيع',pos_sales_lines:'سطور مبيعات نقاط البيع'};
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function q(s){return encodeURIComponent(String(s==null?'':s))}
 function dt(v){ if(!v)return '—'; try{ var d=new Date(v); if(isNaN(d))return String(v).slice(0,19);
   var p=function(n){return (n<10?'0':'')+n};
   return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());
 }catch(e){ return String(v).slice(0,19) } }
 function tblName(t){ return TBL[String(t||'')]||String(t||'—') }
 function actorCell(a,em){ if(em&&String(em).trim())return esc(String(em).trim()); if(!a)return 'النظام (تلقائي)'; var s=String(a); if(s.indexOf('@')>0)return esc(s); return '<bdi dir="ltr">'+esc(s.slice(0,8))+'</bdi>' }
 function buildQuery(){
  var parts=['select=*','order=at.desc,id.desc','limit='+ST.size,'offset='+(ST.page*ST.size)];
  if(ST.from)parts.push('at=gte.'+q(ST.from));
  if(ST.to)parts.push('at=lte.'+q(ST.to+'T23:59:59'));
  if(ST.tbl)parts.push('table_name=eq.'+q(ST.tbl));
  if(ST.act)parts.push('action=eq.'+q(ST.act));
  if(ST.usr)parts.push('actor=eq.'+q(ST.usr));
  return parts.join('&');
 }
   function load(){
   ST.err='';
   /* v1263: بوابة على الشاشة نفسها — الجدول اتقفل، فمن غير البوابة كانت بتظهر فاضية بدل رسالة منع */
   try{
     var _m=window.__ME;
     if(!(_m&&window.__v1263allowAudit&&window.__v1263allowAudit(_m))){
       var w=document.getElementById('auditWrap')||document.getElementById('screen');
       if(w){ w.innerHTML='<div style="max-width:640px;margin:60px auto;padding:24px;border:1px solid #e5e7eb;border-radius:14px;background:#fff;text-align:center">'
         +'<div style="font-size:15px;font-weight:700;margin-bottom:8px">مالكش صلاحية على سجل التعديلات</div>'
         +'<div class="mut" style="font-size:13px;line-height:1.8">الشاشة دى محتاجة صلاحية «عرض» على الإعدادات أو على التقارير. كلّم الأدمن يزوّدهالك.</div></div>' }
       return Promise.resolve([]);
     }
   }catch(e){}
   return SB.table('audit_log',buildQuery()).then(function(r){
   ST.rows=Array.isArray(r)?r:((r&&(r.rows||r.data))||[]); paint();
  }).catch(function(e){
   ST.rows=[]; ST.err=String((e&&(e.message||e.details))||e||''); paint();
  });
 }
 function diffHtml(a,b){
  var oa=(a&&typeof a==='object')?a:{}, ob=(b&&typeof b==='object')?b:{};
  var keys={}; Object.keys(oa).forEach(function(k){keys[k]=1}); Object.keys(ob).forEach(function(k){keys[k]=1});
  var rows=Object.keys(keys).sort().map(function(k){
   var va=oa[k], vb=ob[k];
   var same=(JSON.stringify(va)===JSON.stringify(vb));
   var cell=function(v){ return '<td style="'+(same?'':'background:#fef9c3;font-weight:600')+';padding:4px 6px;border-bottom:1px solid #eef2f7"><bdi dir="ltr">'+esc(v==null?'—':(typeof v==='object'?JSON.stringify(v):String(v)))+'</bdi></td>' };
   return '<tr><td style="padding:4px 6px;border-bottom:1px solid #eef2f7;white-space:nowrap">'+esc(k)+'</td>'+cell(va)+cell(vb)+'</tr>';
  }).join('');
  if(!rows)return '<div class="mut">مفيش حقول لعرضها.</div>';
  return '<div class="tw"><table style="width:100%"><thead><tr><th>الحقل</th><th>قبل</th><th>بعد</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
   +'<div class="mut" style="margin-top:6px;font-size:12px">الحقول المتغيّرة معلّمة بالأصفر.</div>';
 }
 function details(i){
  var r=ST.rows[i]; if(!r)return;
  var old=document.getElementById('auditOv'); if(old&&old.parentNode)old.parentNode.removeChild(old);
  var ov=document.createElement('div'); ov.id='auditOv'; ov.className='audit-over';
  ov.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10050;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px';
  ov.innerHTML='<div style="background:var(--card,#fff);border-radius:14px;padding:16px 18px;width:min(900px,96vw)">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px">'
   +'<b style="font-size:15px">تفاصيل العملية</b><button type="button" data-audit-close="1" style="border:0;background:#e2e8f0;border-radius:8px;padding:4px 10px;font:inherit;cursor:pointer">إغلاق</button></div>'
   +'<div class="mut" style="margin-bottom:10px">'+esc(dt(r.at))+' · '+esc(ACT[r.action]||r.action||'—')+' · '+esc(tblName(r.table_name))+' · <bdi dir="ltr">'+esc(r.row_id||'—')+'</bdi></div>'
   +diffHtml(r.old_row,r.new_row)+'</div>';
  document.body.appendChild(ov);
  ov.addEventListener('click',function(e){
   if(e.target===ov||(e.target.closest&&e.target.closest('[data-audit-close]'))) ov.remove();
  });
 }
function paint(){
  var w=document.getElementById('auditWrap'); if(!w)return;
  if(ST.err){ w.innerHTML='<div class="mut" style="padding:14px;color:#b91c1c">تعذّر تحميل السجلات: '+esc(ST.err)+'</div>'; return }
  var rows=ST.rows.map(function(r,i){
   return '<tr><td dir="ltr" style="white-space:nowrap">'+esc(dt(r.at))+'</td><td>'+actorCell(r.actor,r.actor_email)+'</td>'
    +'<td>'+esc(ACT[r.action]||r.action||'—')+'</td><td>'+esc(tblName(r.table_name))+'</td>'
    +'<td dir="ltr">'+esc(r.row_id||'—')+'</td>'
    +'<td><button type="button" class="b g" data-audit-row="'+i+'">عرض</button></td></tr>';
  }).join('');
  w.innerHTML='<div class="ptitle"><div><h4 style="margin:0">سجلات التدقيق</h4><small class="mut">مين عدّل إيه وامتى — الأحدث الأول.</small></div></div>'
   +'<div class="cols" style="--n:5;margin:10px 0">'
   +'<div class="field2"><label>من تاريخ</label><input class="ctl" type="date" id="auFrom" value="'+esc(ST.from)+'"></div>'
   +'<div class="field2"><label>إلى تاريخ</label><input class="ctl" type="date" id="auTo" value="'+esc(ST.to)+'"></div>'
   +'<div class="field2"><label>الجدول</label><input class="ctl" id="auTbl" dir="ltr" placeholder="payroll_entries" value="'+esc(ST.tbl)+'"></div>'
   +'<div class="field2"><label>العملية</label><select class="ctl" id="auAct"><option value="">الكل</option>'
     +['INSERT','UPDATE','DELETE'].map(function(a){return '<option value="'+a+'"'+(ST.act===a?' selected':'')+'>'+(ACT[a])+'</option>'}).join('')+'</select></div>'
   +'<div class="field2"><label>المستخدم</label><input class="ctl" id="auUsr" dir="ltr" value="'+esc(ST.usr)+'"></div>'
   +'</div>'
   +'<div class="acts" style="margin-bottom:8px"><button class="b p" type="button" id="auGo">تطبيق</button><button class="b g" type="button" id="auReset">ضبط المصنع الفلاتر</button></div>'
   +(rows?('<div class="tw"><table style="min-width:900px"><thead><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>الجدول</th><th>رقم السجل</th><th>التفاصيل</th></tr></thead><tbody>'+rows+'</tbody></table></div>')
     :('<div class="empty2" style="padding:26px 18px"><b style="font-size:13px">مفيش عمليات مسجّلة</b><p class="mut" style="max-width:420px;margin:4px auto 0">مفيش صفوف مطابقة للفلاتر الحالية فى سجل التدقيق.</p></div>'))
   +'<div class="acts" style="margin-top:10px;display:flex;gap:8px;align-items:center">'
   +'<button class="b g" type="button" id="auPrev"'+(ST.page===0?' disabled':'')+'>السابق</button>'
   +'<span class="mut">صفحة '+(ST.page+1)+' · '+(ST.rows.length)+' صف</span>'
   +'<button class="b g" type="button" id="auNext"'+(ST.rows.length<ST.size?' disabled':'')+'>التالى</button></div>';
  var g=document.getElementById('auGo'); if(g)g.addEventListener('click',function(){
   ST.from=String((document.getElementById('auFrom')||{}).value||'');
   ST.to=String((document.getElementById('auTo')||{}).value||'');
   ST.tbl=String((document.getElementById('auTbl')||{}).value||'').trim();
   ST.act=String((document.getElementById('auAct')||{}).value||'');
   ST.usr=String((document.getElementById('auUsr')||{}).value||'').trim();
   ST.page=0; load();
  });
  var rs=document.getElementById('auReset'); if(rs)rs.addEventListener('click',function(){ ST={page:0,size:50,from:'',to:'',tbl:'',act:'',usr:'',rows:[],total:null,err:''}; load(); });
  var pv=document.getElementById('auPrev'); if(pv)pv.addEventListener('click',function(){ if(ST.page>0){ST.page--;load()} });
  var nx=document.getElementById('auNext'); if(nx)nx.addEventListener('click',function(){ if(ST.rows.length>=ST.size){ST.page++;load()} });
  if(!window.__auditRowDeleg){ window.__auditRowDeleg=1;
   document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('[data-audit-row]'):null; if(!b)return;
    e.preventDefault(); e.stopPropagation();
    try{ var _i=+b.getAttribute('data-audit-row'); setTimeout(function(){ details(_i) },0) }catch(_){}
   },true);
  }
 }
 function render(){
  try{
   if(typeof route!=='function'||route()!=='audit')return;
   var scr=document.getElementById('screen'); if(!scr)return;
   if(document.getElementById('auditWrap'))return;
   var w=document.createElement('div'); w.id='auditWrap'; w.className='card sec';
   w.innerHTML='<div class="mut">بيتم التحميل…</div>';
   scr.insertBefore(w,scr.firstChild);
   [].slice.call(scr.children).forEach(function(ch){
    if(ch===w)return;
    try{ var t=ch.textContent||''; if(ch.querySelector('table')||t.indexOf('ما اتبنتش')>=0||t.indexOf('مش متاحة')>=0){ ch.style.display='none'; ch.setAttribute('data-audit-hidden','1'); } }catch(e){}
   });
   load();
   /* v1483: الإخفاء ما يبقاش دايم — لو الكارت فشل أو فضل «بيتم التحميل»، المحتوى الأصلى يرجع */
   setTimeout(function(){
    try{
     var w2=document.getElementById('auditWrap'); if(!w2)return;
     if(/بيتم التحميل|تعذّر|تعذر|خطأ|فشل/.test(String(w2.textContent||''))){
      [].slice.call(document.querySelectorAll('#screen [data-audit-hidden]')).forEach(function(ch){ ch.style.display=''; ch.removeAttribute('data-audit-hidden') });
     }
    }catch(e){}
   },8000);
  }catch(e){}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__audit1012){ window.openRoute=function(){ var r=_o.apply(this,arguments); setTimeout(render,120); setTimeout(render,600); return r }; try{_o.__audit1012=1}catch(e){} }
 render();
})();
/* v1006: «سجل دمج الفواتير» بقت شاشة دمج فعلية — اختيار + شروط + أثر مكتوب + تحقق بالقراءة. */
(function(){
 if(window.__posMerge1006)return; window.__posMerge1006=1;
 function rowsOf3(r){var o=(r&&(r.data||r))||{}; if(Array.isArray(o))return o; return (o.rows||o.data||o.items||[])}
 function pv(o,ks){ for(var i=0;i<ks.length;i++){ var v=o?o[ks[i]]:null; if(v!==null&&v!==undefined&&v!=='')return v } return null }
 function mny(v){ if(v==null||v==='')return '—'; var n=Number(v); if(!isFinite(n))return '—'; return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) }
 function sel(){ return [].slice.call(document.querySelectorAll('#pmWrap input[data-pm]:checked')).map(function(x){return String(x.getAttribute('data-pm'))}) }
 var CACHE=[];
 function blocked(list){
  if(list.length<2) return 'اختار فاتورتين على الأقل.';
  var keys=[['paymentMethod','payment_method','طريقة الدفع'],['warehouseId','warehouse_id','المخزن']];
  for(var k=0;k<keys.length;k++){
   var vals=list.map(function(x){return pv(x,keys[k])});
   if(vals.some(function(v){return v==null})) return 'مش قادر أتحقق من شرط «'+keys[k][2]+'» — الرد مش بيرجّع الحقل ده.';
   var u={}; vals.forEach(function(v){u[String(v)]=1});
   if(Object.keys(u).length>1) return 'الفواتير المختارة مختلفة فى «'+keys[k][2]+'» — لازم يكونوا نفس الشىء.';
  }
  /* v1009: السيرفر بيشترط العملة والمصدر والرد مش بيرجّعهم — الشرط معطّل صراحةً، مش بيتخطى */
  return 'مش قادر أتحقق من شرط «العملة» و«المصدر» — السيرفر بيشترطهم والرد مش بيرجّعهم. الدمج معطّل لحد ما الحقلين يتضافوا.';
  var merged=list.filter(function(x){return pv(x,['mergeId','merge_id'])!=null});
  if(merged.length) return 'فيه '+merged.length+' فاتورة مختارة متدمجة قبل كده.';
  var voided=list.filter(function(x){return String(pv(x,['docStatus','doc_status'])||'')==='voided'||pv(x,['isVoided','is_voided'])===true});
  if(voided.length) return 'فيه '+voided.length+' فاتورة ملغية فى الاختيار — الملغية مش بتتدمج.';
  return null;
 }
 function draw(){
  var w=document.getElementById('pmWrap'); if(!w)return;
  var picked=sel(); var rows=CACHE.filter(function(x){return picked.indexOf(String(x.id))>=0});
  var why=blocked(rows);
  var b=document.getElementById('pmGo');
  if(b){ b.disabled=!!why; b.style.opacity=why?.5:1; }
  var n=document.getElementById('pmWhy');
  if(n){ n.textContent=why?('مش هينفع تدمج دلوقتى: '+why):('جاهز لدمج '+rows.length+' فواتير.'); n.style.color=why?'#b45309':'#166534'; }
  var s=document.getElementById('pmSum');
  if(s){ var t=0,ok=true; rows.forEach(function(x){var v=Number(pv(x,['total'])); if(isFinite(v))t+=v; else ok=false});
   s.textContent=rows.length?(mny(ok?t:null)):'—'; }
 }
 function table(){
  var w=document.getElementById('pmWrap'); if(!w)return;
  var body=CACHE.map(function(x){
   var id=String(x.id||'');
   var mg=pv(x,['mergeNumber','merge_number']);
   var merged=pv(x,['mergeId','merge_id'])!=null;
   var voided=(String(pv(x,['docStatus','doc_status'])||'')==='voided'||pv(x,['isVoided','is_voided'])===true);
   var dis=(merged||voided);
   var tip=merged?'متدمجة قبل كده':'فاتورة ملغية — مش هينفع تتدمج';
   return '<tr'+(voided?' style="opacity:.55"':'')+'><td><input type="checkbox" data-pm="'+esc(id)+'"'+(dis?(' disabled title="'+tip+'"'):'')+'></td>'
    +'<td dir="ltr">'+esc(String(pv(x,['saleNumber','sale_number'])||'—'))+'</td>'
    +'<td dir="ltr">'+esc(String(pv(x,['invoiceNumber','invoice_number'])||'—'))+'</td>'
    +'<td dir="ltr">'+esc(String(pv(x,['saleDate','sale_date'])||'').slice(0,10)||'—')+'</td>'
    +'<td>'+esc(String(pv(x,['customerName','customer_name'])||'—'))+'</td>'
    +'<td dir="ltr">'+mny(pv(x,['total']))+'</td>'
    +'<td dir="ltr">'+(mg!=null?esc(String(mg)):'—')+'</td>'
    +'<td>'+esc(({posted:'مرحّل',draft:'مسودة',voided:'ملغى',void:'ملغى',cancelled:'ملغى',paid:'مدفوع'})[String(pv(x,['docStatus','doc_status','status'])||'')]||String(pv(x,['docStatus','doc_status','status'])||'—'))+'</td></tr>';
  }).join('');
  w.innerHTML='<div class="ptitle" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">'
   +'<div><h4 style="margin:0">دمج فواتير نقاط البيع</h4><small class="mut">اختار فاتورتين أو أكثر بنفس طريقة الدفع والمخزن والعملة.</small></div>'
   +'<div style="display:flex;gap:8px;align-items:center"><span class="mut">إجمالي المختار: <b id="pmSum" dir="ltr">—</b></span>'
   +'<button class="b p" type="button" id="pmGo" disabled style="opacity:.5">دمج المختار</button></div></div>'
   +'<div id="pmWhy" class="mut" style="margin:8px 0;font-size:12.5px"></div>'
   +'<div class="tw"><table style="min-width:820px"><thead><tr><th></th><th>رقم البيعة</th><th>رقم الفاتورة</th><th>التاريخ</th><th>العميل</th><th>الإجمالي</th><th>رقم الدمج</th><th>حالة المستند</th></tr></thead><tbody>'
   +(body||'<tr><td colspan="8" class="mut">مفيش فواتير ظاهرة.</td></tr>')+'</tbody></table></div>'
   +(function(){var n=CACHE.filter(function(x){return String(pv(x,['docStatus','doc_status'])||'')==='voided'||pv(x,['isVoided','is_voided'])===true}).length;
     return n?('<div class="mut" style="margin-top:6px;font-size:12.5px">فيه '+n+' فاتورة ملغية معروضة ومستثناة من الدمج (مش هينفع تختارها).</div>'):''})();
  [].slice.call(w.querySelectorAll('input[data-pm]')).forEach(function(cb){ cb.addEventListener('change',draw) });
  var go=document.getElementById('pmGo'); if(go) go.addEventListener('click',confirmMerge,true);
  draw();
 }
 function confirmMerge(){
  var ids=sel(); var rows=CACHE.filter(function(x){return ids.indexOf(String(x.id))>=0});
  var why=blocked(rows); if(why){ say(why); return }
  var t=0; rows.forEach(function(x){var v=Number(pv(x,['total'])); if(isFinite(v))t+=v});
  var body='<div style="line-height:2">هتتدمج <b>'+rows.length+'</b> فاتورة بقيمة <b dir="ltr">'+mny(t)+'</b>.'
   +'<br>هتتعمل فاتورة جديدة، والقديمة هتتلغى، <b>ومش هينفع تفكها.</b>'
   +'<div class="field2" style="margin-top:10px"><label>ملاحظات (اختيارى)</label><textarea class="ctl" id="pmNotes"></textarea></div></div>';
  var st={notes:''};
  modal('تأكيد دمج الفواتير', body, 'تأكيد الدمج', function(){
   var el=document.getElementById('pmNotes'); var notes=String((el&&el.value)||st.notes||'').trim();
   var args={p_sale_ids:ids, p_customer_name:null, p_customer_phone:null, p_customer_id:null, p_payment_method:(pv(rows[0],['paymentMethod','payment_method'])||null), p_notes:(notes||null)};
   SB.rpc('rpc_pos_invoices_merge',args).then(function(r){
    var o=(r&&(r.data||r))||{}; if(Array.isArray(o))o=o[0]||{};
    if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
    return load(true,ids);
   }).catch(function(e){ say('مقدرناش ندمج: '+String((e&&(e.message||e.details))||e||'')) });
  });
  setTimeout(function(){ var el=document.getElementById('pmNotes'); if(el) el.addEventListener('input',function(){st.notes=el.value}) },60);
 }
 function load(afterMerge,ids){
  return SB.rpc('rpc_pos_invoices_list',{p_terminal_id:null,p_shift_id:null,p_from:null,p_to:null,p_payment_method:null,p_page:1,p_size:200}).then(function(r){
   CACHE=rowsOf3(r)||[];
   table();
   if(!afterMerge)return;
   var missing=ids.filter(function(id){ var hit=null; CACHE.forEach(function(x){ if(String(x.id||'')===String(id))hit=x }); return !hit || pv(hit,['mergeId','merge_id'])==null });
   if(missing.length) say('النداء رجع من غير خطأ — بس '+missing.length+' فاتورة من المختارين لسه من غير رقم دمج فى القايمة.');
   else say('اتدمجت '+ids.length+' فواتير — متأكد من القايمة (رقم الدمج ظهر).');
  }).catch(function(e){ var w=document.getElementById('pmWrap'); if(w) w.innerHTML='<div class="mut" style="padding:12px;color:#b91c1c">مقدرناش نجيب الفواتير: '+esc(String((e&&(e.message||e.details))||e||''))+'</div>' });
 }
 function render(){
  try{
   if(typeof route!=='function'||route()!=='pos-merge')return;
   var scr=document.getElementById('screen'); if(!scr)return;
   if(document.getElementById('pmWrap'))return;
   var w=document.createElement('div'); w.id='pmWrap'; w.className='card sec';
   w.innerHTML='<div class="mut">بيتم التحميل…</div>';
   scr.insertBefore(w,scr.firstChild);
   [].slice.call(scr.children).forEach(function(ch){
    if(ch===w)return;
    try{ var t=ch.textContent||'';
     var oldList=(ch.querySelector('table')||t.indexOf('سجل دمج الفواتير')>=0||t.indexOf('تصفية')>=0||!!ch.querySelector('input[placeholder*="بحث"]')||ch.className.indexOf('phead')>=0||t.indexOf('مسودة')>=0);
     if(oldList){ ch.style.display='none'; ch.setAttribute('data-pm-hidden','1'); } }catch(e){}
   });
   load();
   /* v1483: نفس القاعدة — الإخفاء ممنوع يبقى دايم لو التحميل فشل */
   setTimeout(function(){
    try{
     var w2=document.getElementById('pmWrap'); if(!w2)return;
     if(/بيتم التحميل|تعذّر|تعذر|خطأ|فشل/.test(String(w2.textContent||''))){
      [].slice.call(document.querySelectorAll('#screen [data-pm-hidden]')).forEach(function(ch){ ch.style.display=''; ch.removeAttribute('data-pm-hidden') });
     }
    }catch(e){}
   },8000);
  }catch(e){}
 }
 /* v1009: «عرض» فى الأذون المخزنية بيفتح شاشة الإذن نفسها (receipt-view) اللى فيها الإلغاء */
 document.addEventListener('click',function(e){
  try{
   var b=e.target&&e.target.closest?e.target.closest('[data-open-receipt]'):null; if(!b)return;
   var id=String(b.getAttribute('data-open-receipt')||''); if(!id)return;
   e.preventDefault(); e.stopPropagation();
   window.__docId=id;
   try{ if(typeof openRoute==='function') openRoute('receipt-view'); }catch(_){}
  }catch(_){}
 },true);
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__posMerge1006){ window.openRoute=function(){ var r=_o.apply(this,arguments); setTimeout(render,120); setTimeout(render,600); return r }; try{_o.__posMerge1006=1}catch(e){} }
 render();
})();
})();

;

/* v393: بدل «الحفظ مش متاح فى الشاشة دى لسه» — رسالة محددة بتقول الناقص بالظبط */
(function(){
if(window.__saveMsg393)return; window.__saveMsg393=1;
var STUB='الحفظ مش متاح فى الشاشة دى لسه';
var MAP={'item-new':'دالة إنشاء الصنف مش مربوطة فى البرنامج — محتاجة توقيع من القاعدة',
 'supplier-new':'دالة إنشاء المورد مش مربوطة — محتاجة توقيع من القاعدة',
 'customer-new':'دالة إنشاء العميل مش مربوطة — محتاجة توقيع من القاعدة',
 'bank-new':'دالة إنشاء البنك مش مربوطة — محتاجة توقيع من القاعدة',
 'project-new':'دالة إنشاء المشروع مش مربوطة — محتاجة توقيع من القاعدة',
 'employee-new':'دالة إنشاء الموظف مش مربوطة — محتاجة توقيع من القاعدة'};
function route(){try{return String(ROUTE||'')}catch(e){return ''}}
function title(){
 try{var h=document.querySelector('#screen .phead h2');if(h)return (h.textContent||'').trim()}catch(e){try{window.__swallow&&window.__swallow('L17227',e)}catch(_){}}
 return 'الشاشة';
}
var _t=window.toast;
window.toast=function(m){
 var s=String(m==null?'':m);
 if(s.indexOf(STUB)>=0){
  var r=route();
  s=MAP[r]||('حفظ «'+title()+'» مش موصّل بدالة إنشاء فى القاعدة بعد');
 }
 return _t?_t.call(window,s):undefined;
};
})();

;

/* v394: توصيل «حفظ الصنف» بدالة الإنشاء الحقيقية rpc_add_product */
(function(){
if(window.__itemSave394)return; window.__itemSave394=1;
function route(){try{return String(ROUTE||'')}catch(e){return ''}}
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L17246',e)}catch(_){}}}
function boxByLabel(re){
 var bs=[].slice.call(document.querySelectorAll('#screen .field2'));
 for(var i=0;i<bs.length;i++){var l=bs[i].querySelector('label');if(l&&re.test((l.textContent||'').trim()))return bs[i]}
 return null;
}
function valOf(re){
 var b=boxByLabel(re);if(!b)return null;
 var el=b.querySelector('select')||b.querySelector('input')||b.querySelector('textarea');
 if(!el)return null;
 var v=String(el.value==null?'':el.value).trim();
 return v||null;
}
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest?e.target.closest('button'):null;
 if(!b)return;
 var t=(b.textContent||'').trim();
 if(t!=='حفظ الصنف'||window.__itemOwner650)return;
 if(route()!=='item-new')return;
 e.preventDefault(); e.stopImmediatePropagation();
 if(b.__busy)return; b.__busy=true; b.disabled=true;
 var name=valOf(/^اسم الصنف/), code=valOf(/^مجموعة الأصناف/), price=valOf(/^سعر البيع/);
 if(!name){ say('اكتب اسم الصنف'); b.__busy=false; b.disabled=false; return }
 if(!code){ say('اختار مجموعة الأصناف'); b.__busy=false; b.disabled=false; return }
 var pr=price==null?null:Number(String(price).replace(/,/g,''));
 SB.rpc('rpc_add_product',{p_name:name,p_sub_category_code:code,p_base_price:(isFinite(pr)?pr:null),p_image:null,p_description:null,p_manual_code:null})
 .then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_add_product')}catch(_){}return}
  var row=Array.isArray(res)?res[0]:((res&&(res.rows&&res.rows[0]))||res||{});
  var cd=(row&&(row.code||row.p_code))||'';
  /* v1098: كود المنتج مش كود المتغير — بنقرا المتغير ونقول الاتنين */
  if(window.__sayItemSaved)window.__sayItemSaved('اتضاف الصنف',name,cd); else say('اتضاف الصنف '+name+(cd?(' · '+cd):''));
  try{window.openRoute('items')}catch(e){try{window.__swallow&&window.__swallow('L17276',e)}catch(_){}}
 }).catch(function(er){
  b.__busy=false; b.disabled=false;
  say('مقدرناش نحفظ الصنف: '+((er&&(er.message||er.details))||'خطأ'));
 });
},true);
})();

;

/* v398: نسيت كلمة المرور — عبر إيدج فانكشن request-password-reset (للأدمن فقط) */
(function(){
if(window.__pwd397)return; window.__pwd397=1;
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L17288',e)}catch(_){}}}
function cfg(){try{return SB.cfg||{}}catch(e){return {}}}
function neutral(){return 'لو الإيميل مسجّل عندنا، هيوصلك لينك لإعادة تعيين كلمة المرور.'}
function appBase(){return location.origin+location.pathname}
/* ١) لينك فى شاشة الدخول */
function injectLink(){
 var pass=document.querySelector('#lgw input[type=password]');
 if(!pass)return;
 try{ if(typeof ROUTE!=='undefined'&&String(ROUTE||'')==='ai-settings')return; }catch(e){}
 if(document.getElementById('forgotLink'))return;
 var host=pass.closest('.field2')||pass.parentElement; if(!host)return;
 var a=document.createElement('div'); a.style.cssText='margin-top:8px;text-align:end';
 a.innerHTML='<a href="#" id="forgotLink" style="font-size:12.5px;color:var(--pri,#2563eb);text-decoration:underline">نسيت كلمة المرور؟</a>';
 host.appendChild(a);
 a.querySelector('#forgotLink').addEventListener('click',function(e){e.preventDefault();openForgot()});
}
/* ٢) طلب الاستعادة */
function openForgot(){
 var ov=document.createElement('div');ov.className='over';ov.id='forgotOv';
 ov.innerHTML='<div class="modal" style="max-width:420px"><header><h4>نسيت كلمة المرور</h4><button data-x aria-label="إغلاق">×</button></header>'+
 '<div class="bd"><div class="field2"><label>البريد الإلكتروني</label><input class="ctl" id="fgEmail" type="email" placeholder="name@example.com"></div>'+
 '<div id="fgMsg" class="mut" style="margin-top:10px;font-size:12.5px;min-height:18px"></div></div>'+
 '<footer><button class="b g" data-x>إلغاء</button><button class="b p" id="fgSend">ابعت لينك الاستعادة</button></footer></div>';
 document.body.appendChild(ov);
 ov.addEventListener('click',function(e){if(e.target.closest('[data-x]'))ov.remove()});
 var btn=ov.querySelector('#fgSend'),msg=ov.querySelector('#fgMsg'),em=ov.querySelector('#fgEmail');
 btn.addEventListener('click',function(){
  if(btn.disabled)return;
  var v=String(em.value||'').trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){msg.textContent='اكتب بريد إلكترونى صحيح';return}
  var c=cfg(); if(!c.url||!c.key){msg.textContent='مفيش إعداد اتصال، حاول تانى';return}
  btn.disabled=true; msg.textContent='بيتم الإرسال…';
  fetch(c.url+'/functions/v1/request-password-reset',{method:'POST',headers:{'Content-Type':'application/json','apikey':c.key,'Authorization':'Bearer '+c.key},body:JSON.stringify({email:v})})
   .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return true })
   .then(function(){
    msg.style.color='';
    msg.textContent=neutral();
    var left=60; btn.textContent='استنى '+left+' ثانية';
    var t=setInterval(function(){left--;if(left<=0){clearInterval(t);btn.disabled=false;btn.textContent='ابعت لينك الاستعادة';return}btn.textContent='استنى '+left+' ثانية'},1000);
   })
   .catch(function(){
    btn.disabled=false;
    msg.style.color='#dc2626';
    msg.textContent='خدمة الاستعادة مش متاحة دلوقتى.';
   });
 });
}
/* ٣) صفحة تعيين كلمة مرور جديدة */
function params(){
 var h=String(location.hash||'')+'&'+String(location.search||'').replace(/^\?/,'');
 var o={}; h.replace(/[#?&]([^=&#]+)=([^&#]*)/g,function(m,k,v){o[decodeURIComponent(k)]=decodeURIComponent(v);return m});
 return o;
}
function resetPage(){
 if(location.hash.indexOf('#/reset-password')<0)return;
 if(document.getElementById('rpOv'))return;
 var ov=document.createElement('div'); ov.id='rpOv';
 ov.style.cssText='position:fixed;inset:0;z-index:99999;background:#f8fafc;display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl';
 ov.innerHTML='<div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:22px;max-width:420px;width:100%">'+
 '<h3 style="margin:0 0 6px;font-size:18px">تعيين كلمة مرور جديدة</h3>'+
 '<div style="font-size:12.5px;color:#6b7280;margin-bottom:12px">اكتب كلمة مرور جديدة (٨ حروف على الأقل) وأكدها.</div>'+
 '<div style="margin-bottom:10px"><label style="font-size:12px;color:#6b7280">كلمة المرور الجديدة</label><input id="rp1" type="password" style="width:100%;padding:8px;border:1px solid #e5e7eb;border-radius:8px"></div>'+
 '<div style="margin-bottom:10px"><label style="font-size:12px;color:#6b7280">تأكيد كلمة المرور</label><input id="rp2" type="password" style="width:100%;padding:8px;border:1px solid #e5e7eb;border-radius:8px"></div>'+
 '<div id="rpMsg" style="font-size:12.5px;color:#dc2626;min-height:18px"></div>'+
 '<button id="rpGo" style="width:100%;margin-top:8px;padding:10px;border:0;border-radius:9px;background:#2563eb;color:#fff;font-weight:700;cursor:pointer">حفظ كلمة المرور</button>'+
 '<div style="margin-top:10px;text-align:center"><a href="'+appBase()+'" style="font-size:12px;color:#2563eb">رجوع لتسجيل الدخول</a></div></div>';
 document.body.appendChild(ov);
 var b=ov.querySelector('#rpGo'), m=ov.querySelector('#rpMsg');
 b.addEventListener('click',function(){
  if(b.disabled)return;
  var p1=String(ov.querySelector('#rp1').value||''), p2=String(ov.querySelector('#rp2').value||'');
  if(p1.length<8){m.textContent='كلمة المرور لازم ٨ حروف على الأقل';return}
  if(p1!==p2){m.textContent='كلمتا المرور مش متطابقتين';return}
  var P=params(), tok=P.access_token||'';
  if(!tok){m.textContent='اللينك انتهى، اطلب واحد جديد.';return}
  var c=cfg();
  b.disabled=true; m.style.color='#6b7280'; m.textContent='بيتم الحفظ…';
  fetch(c.url+'/auth/v1/user',{method:'PUT',headers:{'Content-Type':'application/json','apikey':c.key,'Authorization':'Bearer '+tok},body:JSON.stringify({password:p1})})
   .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json() })
   .then(function(){
    m.style.color='#047857'; m.textContent='تم تغيير كلمة المرور، سجّل دخول.';
    setTimeout(function(){ location.hash=''; location.reload(); },1400);
   })
   .catch(function(er){
    b.disabled=false; m.style.color='#dc2626';
    var t=String((er&&er.message)||'');
    m.textContent=/40[13]/.test(t)?'اللينك انتهى، اطلب واحد جديد.':('مقدرناش نحفظ كلمة المرور: '+t);
   });
 });
}
setInterval(function(){try{injectLink()}catch(e){try{window.__swallow&&window.__swallow('L17377',e)}catch(_){}}},1500);
injectLink(); resetPage();
window.addEventListener('hashchange',function(){try{resetPage()}catch(e){try{window.__swallow&&window.__swallow('L17379',e)}catch(_){}}});
})();


;

/* v444: أمر الدفع يبعت p_supplier_id لما المستفيد يكون مورد (ميجريشن 766) */
(function(){
 if(window.__po444)return; window.__po444=1;
 var SUP=null;
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L17388',e)}catch(_){}}}
 function fill(sel){
  if(sel.getAttribute('data-loaded')==='1')return;
  sel.setAttribute('data-loaded','1');
  SB.rpc('rpc_suppliers_list',{p_search:null,p_page:1,p_size:200}).then(function(r){
   var rows=Array.isArray(r)?r:((r&&(r.rows||r.data))||[]);
   sel.innerHTML='<option value="">مش مورد (بدون ربط)</option>'+rows.map(function(x){
    return '<option value="'+esc(String(x.id))+'">'+esc(String(x.name||x.supplier_name||''))+'</option>';
   }).join('');
  }).catch(function(){sel.setAttribute('data-loaded','0')});
 }
 function ensure(){
  var ben=document.getElementById('poBen');
  if(!ben||document.getElementById('poSupplier'))return;
  var host=ben.closest('.field2')||ben.parentElement;
  if(!host||!host.parentElement)return;
  var wrap=document.createElement('div');
  wrap.className='field2';
  wrap.innerHTML='<label>المورد (لو المستفيد مورد)</label><select class="ctl" id="poSupplier"><option value="">مش مورد (بدون ربط)</option></select>';
  host.parentElement.insertBefore(wrap,host.nextSibling);
  fill(document.getElementById('poSupplier'));
 }
 setInterval(function(){try{ensure()}catch(e){try{window.__swallow&&window.__swallow('L17410',e)}catch(_){}}},900);
})();

;

/* v447: تسطيح مجموعات السايدبار اللى فيها بند واحد بنفس اسم المجموعة (زى «الجودة»)
   البنية: #nav > button.item (المجموعة) ثم div.sub (بنودها) */
(function(){
 if(window.__flat447)return; window.__flat447=1;
 function norm(t){return String(t==null?'':t).replace(/\s+/g,' ').trim()}
 function flatten(){
  var nav=document.getElementById('nav'); if(!nav)return;
  [].slice.call(nav.querySelectorAll('button.item')).forEach(function(b){
   if(b.getAttribute('data-flat')==='1')return;
   if(!b.hasAttribute('aria-expanded'))return;
   var sub=b.nextElementSibling;
   if(!sub||!sub.classList||!sub.classList.contains('sub'))return;
   var kids=[].slice.call(sub.querySelectorAll('button'));
   if(kids.length===0){
    /* مجموعة فاضية (زى «الربط مع المتاجر» بعد شيل بنودها) — تتسطّح على مسارها */
    b.removeAttribute('aria-expanded');
    b.setAttribute('data-flat','1');
    sub.style.display='none';
    sub.setAttribute('data-flat-sub','1');
    return;
   }
   if(kids.length!==1)return;
   if(norm(kids[0].textContent)!==norm(b.textContent))return;
   b.removeAttribute('aria-expanded');
   b.setAttribute('data-flat','1');
   sub.style.display='none';
   sub.setAttribute('data-flat-sub','1');
   var r=kids[0].getAttribute('data-r')||'';
   if(r)b.setAttribute('data-r',r);
  });
 }
 var mo=null;
 try{ mo=new MutationObserver(function(){try{flatten()}catch(e){try{window.__swallow&&window.__swallow('L17446',e)}catch(_){}}}); mo.observe(document.getElementById('nav')||document.body,{childList:true,subtree:true}) }catch(e){try{window.__swallow&&window.__swallow('L17446',e)}catch(_){}}
 setInterval(function(){try{flatten()}catch(e){try{window.__swallow&&window.__swallow('L17447',e)}catch(_){}}},1500);
 flatten();
})();

;

/* generic column resize for tables outside the list component (same behaviour as .rz) */
(function(){
 if(window.__grzInit)return; window.__grzInit=1;
 function decorate(){
  try{
   document.querySelectorAll('#screen table').forEach(function(t){
    if(t.querySelector('th .rz'))return;
    var ths=t.querySelectorAll('thead tr:first-child th');
    for(var i=0;i<ths.length;i++){
     var th=ths[i];
     if(th.classList.contains('ck'))continue;
     if(th.querySelector('.grz'))continue;
     th.setAttribute('data-gcol',i);
     var sp=document.createElement('span');
     sp.className='grz'; sp.setAttribute('data-grz',i);
     th.appendChild(sp);
    }
   });
  }catch(e){try{window.__swallow&&window.__swallow('L17470',e)}catch(_){}}
 }
 try{new MutationObserver(function(){decorate()}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L17472',e)}catch(_){}}
 document.addEventListener('DOMContentLoaded',decorate);
 setTimeout(decorate,500); setTimeout(decorate,1500); setTimeout(decorate,3000);
 document.addEventListener('pointerdown',function(e){
  var h=e.target.closest&&e.target.closest('[data-grz]'); if(!h)return;
  e.preventDefault(); e.stopPropagation();
  var th=h.parentElement; if(!th)return;
  var x0=e.clientX, w0=th.offsetWidth; h.classList.add('drag');
  document.body.style.userSelect='none';
  var move=function(ev){ var w=Math.max(70, w0 + (x0-ev.clientX)); th.style.width=w+'px'; };
  var up=function(){ document.removeEventListener('pointermove',move); document.removeEventListener('pointerup',up);
    h.classList.remove('drag'); document.body.style.userSelect=''; };
  document.addEventListener('pointermove',move); document.addEventListener('pointerup',up);
 },true);
})();

;

/* ERP Pro - import screens wiring (journal / stock moves / purchases) */
(function(){
 if(window.__impInit)return; window.__impInit=1;
 var KINDS={'imp-journal-entries':'journal','imp-stock-entries':'stock_moves','buy-import':'purchases'};
 var RPC={journal:'rpc_import_journal','stock_moves':'rpc_import_stock_moves','purchases':'rpc_import_purchases'};
 var HDRS={
  journal:['entry_number','entry_date','description','status','account_code','debit','credit'],
  stock_moves:['variant_code','warehouse','posting_date','voucher_type','qty','rate'],
  purchases:['order_number','order_date','supplier_name','warehouse','variant_code','qty','unit_price']
 };
 var HELP={
  journal:'الأعمدة: entry_number · entry_date (YYYY-MM-DD) · description · status (draft أو approved بس) · account_code · debit · credit. كل سطر = سطر قيد؛ السطور اللى بنفس entry_number تتجمع فى قيد واحد.',
  stock_moves:'الأعمدة: variant_code · warehouse · posting_date (YYYY-MM-DD) · voucher_type · qty (سالب = صرف) · rate. ملاحظة: الرصيد بعد الحركة (qty_after) بيتحسب من الدفاتر — متحطوش فى الملف.',
  purchases:'الأعمدة: order_number · order_date (YYYY-MM-DD) · supplier_name · warehouse · variant_code · qty · unit_price. ملاحظة: الضريبة بتتحدد من إعداد الصنف، فمفيش عمود ضريبة فى القالب.',
 };
 function parseCSV(txt){
  var rows=[],cur=[],val='',q=false,i=0;
  txt=txt.replace(/^\uFEFF/,'');
  while(i<txt.length){
   var ch=txt[i];
   if(q){
    if(ch==='"'){ if(txt[i+1]==='"'){val+='"';i++} else q=false }
    else val+=ch;
   } else {
    if(ch==='"')q=true;
    else if(ch===','){cur.push(val);val=''}
    else if(ch==='\n'){cur.push(val);rows.push(cur);cur=[];val=''}
    else if(ch==='\r'){}
    else val+=ch;
   }
   i++;
  }
  if(val!==''||cur.length){cur.push(val);rows.push(cur)}
  return rows.filter(function(r){return r.some(function(c){return String(c).trim()!==''})});
 }
 function num(v){var n=Number(String(v==null?'':v).replace(/[,\s]/g,''));return isFinite(n)?n:null}
 function build(kind,rows){
  var head=rows[0].map(function(h){return String(h).trim().toLowerCase()});
  var idx={}; head.forEach(function(h,i){idx[h]=i});
  var need=HDRS[kind].filter(function(h){return h!=='entry_number'&&h!=='order_number'&&h!=='status'&&h!=='rate'&&h!=='qty_after'&&h!=='warehouse'&&h!=='posting_date'&&h!=='description'});
  var missing=need.filter(function(h){return idx[h]===undefined});
  if(missing.length)return {err:'أعمدة ناقصة فى الملف: '+missing.join(' · ')};
  var body=rows.slice(1), out=[], groups={}, order=[];
  for(var i=0;i<body.length;i++){
   var r=body[i], g=function(k){var j=idx[k];return j===undefined?'':String(r[j]==null?'':r[j]).trim()};
   if(kind==='journal'){
    var key=g('entry_number')||('__'+i);
    if(!groups[key]){groups[key]={entry_number:g('entry_number')||undefined,entry_date:g('entry_date'),description:g('description')||undefined,status:g('status')||undefined,lines:[]};order.push(key)}
    groups[key].lines.push({account_code:g('account_code'),debit:num(g('debit'))||0,credit:num(g('credit'))||0});
   } else if(kind==='stock_moves'){
    out.push({variant_code:g('variant_code'),warehouse:g('warehouse')||undefined,posting_date:g('posting_date')||undefined,voucher_type:g('voucher_type'),qty:num(g('qty')),rate:num(g('rate'))||undefined,qty_after:num(g('qty_after'))||undefined});
   } else {
    var key2=g('order_number')||('__'+i);
    if(!groups[key2]){groups[key2]={order_number:g('order_number')||undefined,order_date:g('order_date')||undefined,supplier_name:g('supplier_name'),warehouse:g('warehouse')||undefined,items:[]};order.push(key2)}
    groups[key2].items.push({variant_code:g('variant_code'),qty:num(g('qty')),unit_price:num(g('unit_price'))});
   }
  }
  if(kind==='journal'||kind==='purchases') out=order.map(function(k){return groups[k]});
  return {rows:out};
 }

 function tplCSV(kind){
  var h=HDRS[kind].join(',');
  var ex={
   journal:'1,2026-12-12,قيد تجربة,approved,1.1.001,1000,0\n1,2026-12-12,قيد تجربة,approved,3.001,0,1000',
   stock_moves:'SKU-001,المخزن الرئيسى,2026-12-12,in,10,25',
   purchases:'PO-1,2026-12-12,مورد تجربة,المخزن الرئيسى,SKU-001,5,25'
  }[kind]||'';
  return h+'\n'+ex+'\n';
 }
 function wireTpl(kind){
  var sc=document.getElementById('screen'); if(!sc)return;
  var b=[].slice.call(sc.querySelectorAll('button')).filter(function(x){return /تحميل القالب/.test(x.textContent)})[0];
  if(!b||b.getAttribute('data-imptpl')==='1')return;
  b.setAttribute('data-imptpl','1');
  b.addEventListener('click',function(ev){
   ev.preventDefault(); ev.stopPropagation();
   var blob=new Blob([tplCSV(kind)],{type:'text/csv;charset=utf-8'});
   var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='قالب-استيراد-'+kind+'.csv';
   document.body.appendChild(a); a.click(); a.remove();
  },true);
 }
 function card(){
  var d=document.createElement('div');
  d.className='card sec'; d.id='impCard'; d.style.marginBottom='14px';
  d.innerHTML='<div class="top"><h4>استيراد من ملف CSV</h4></div>'+
   '<div class="mut" id="impHelp" style="font-size:12px;line-height:1.7;margin-bottom:10px"></div>'+
   '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><input type="file" id="impFile" accept=".csv,text/csv" class="ctl" style="max-width:320px">'+
   '<button class="b g" id="impDry">معاينة بدون كتابة</button>'+
   '<button class="b p" id="impGo" disabled>تأكيد الاستيراد</button></div>'+
   '<div id="impOut" style="margin-top:12px"></div>';
  return d;
 }
 function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function paint(route,kind){
  var sc=document.getElementById('screen'); if(!sc)return;
  if(document.getElementById('impCard'))return;
  var c=card();
  var host=sc.querySelector('[data-form]')||sc;
  host.insertBefore(c,host.firstChild);
  document.getElementById('impHelp').textContent=HELP[kind];
  wireTpl(kind);
  var state={rows:null,dry:null};
  document.getElementById('impDry').addEventListener('click',async function(){
   var f=document.getElementById('impFile').files[0]; var out=document.getElementById('impOut');
   if(!f){out.innerHTML='<div class="err" style="display:block">اختار ملف CSV الأول</div>';return}
   /* v1487: فشل قراءة الملف بيقول للمستخدم */
   var txt='';try{ txt=await f.text(); }catch(e){ out.innerHTML='<div class="err" style="display:block">مقدرناش نقرا الملف</div>'; return } var parsed;
   try{ parsed=parseCSV(txt) }catch(e){ out.innerHTML='<div class="err" style="display:block">مقدرناش نقرا الملف</div>'; return }
   if(parsed.length<2){ out.innerHTML='<div class="err" style="display:block">الملف فاضى أو فيه عناوين بس</div>'; return }
   var b=build(kind,parsed);
   if(b.err){ out.innerHTML='<div class="err" style="display:block">'+esc(b.err)+'</div>'; return }
   state.rows=b.rows;
   out.innerHTML='<div class="mut">بيتم الفحص…</div>';
   try{
    var res=await SB.rpc(RPC[kind],{p_rows:b.rows,p_dry_run:true,p_file_name:f.name});
    state.dry=res;
    var errs=(res&&res.errors)||[];
    var html='<div style="font-size:12.5px;margin-bottom:8px">صّفوف: <b>'+esc(res&&res.total)+'</b> · هيتحفظ: <b>'+esc(res&&res.inserted)+'</b> · أخطاء: <b>'+esc(res&&res.error_count)+'</b> · فحص بدون كتابة: <b>'+(res&&res.dry_run?'أيوه':'لأ')+'</b></div>';
    if(errs.length){
     html+='<div class="tw"><table style="min-width:520px"><thead><tr><th>الصف</th><th>العمود</th><th>القيمة</th><th>الرسالة</th></tr></thead><tbody>'+
      errs.slice(0,50).map(function(e){return '<tr><td>'+esc(e.row)+'</td><td>'+esc(e.field)+'</td><td>'+esc(e.value)+'</td><td>'+esc(e.error)+'</td></tr>'}).join('')+'</tbody></table></div>';
    }
    out.innerHTML=html;
    document.getElementById('impGo').disabled=!(res&&res.ok&&(!res.error_count));
   }catch(e){ out.innerHTML='<div class="err" style="display:block">فشل الفحص: '+esc(e&&e.message||e)+'</div>' }
  });
  document.getElementById('impGo').addEventListener('click',async function(){
   var out=document.getElementById('impOut');
   if(!state.rows)return;
   this.disabled=true;
   try{
    var res=await SB.rpc(RPC[kind],{p_rows:state.rows,p_dry_run:false,p_file_name:(document.getElementById('impFile').files[0]||{}).name||null});
    out.innerHTML='<div style="font-size:13px">'+esc((res&&res.message)||'تم')+' · اتحفظ: <b>'+esc(res&&res.inserted)+'</b> · أخطاء: <b>'+esc(res&&res.error_count)+'</b></div>';
   }catch(e){ out.innerHTML='<div class="err" style="display:block">فشل الاستيراد: '+esc(e&&e.message||e)+'</div>'; this.disabled=false }
  });
 }
 function tick(){
  var r=(typeof ROUTE!=='undefined')?ROUTE:'';
  if(KINDS[r]){ if(!document.getElementById('impCard')) paint(r,KINDS[r]); }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__impw){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(tick,200);setTimeout(tick,900);return ret};
  window.openRoute.__impw=1;
 }
 try{new MutationObserver(function(){tick()}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L17634',e)}catch(_){}}
 setTimeout(tick,600); setTimeout(tick,1800);
})();


;

(function(){
 if(window.__posTreaDef)return; window.__posTreaDef=1;
 var LBL='الخزنة الافتراضية لنقطة البيع';
 function norm(t){return String(t||'').replace(/\s*\*+\s*$/,'').trim()}
 function route(){try{return (typeof ROUTE!=='undefined')?ROUTE:''}catch(e){return ''}}
 var busy=false;
 async function fill(){
  if(busy)return; if(route()!=='pos-config')return;
  var host=document.querySelector('#screen'); if(!host)return;
  var whF=null;
  host.querySelectorAll('.field2').forEach(function(f){ if(whF)return; var l=f.querySelector('label'); if(l&&norm(l.textContent)==='المستودع الافتراضي لنقطة البيع')whF=f; });
  if(!whF)return;
  var card=whF.parentNode;
  var f=card.querySelector('.field2[data-tre-def]');
  if(!f){
    f=document.createElement('div'); f.className='field2'; f.setAttribute('data-tre-def','1');
    f.innerHTML='<label>'+LBL+'</label><select class="ctl" data-set-key="pos_default_treasury_id"><option value="">لم يُسجَّل</option></select><span class="mut setHint" style="display:block;font-size:11px;margin-top:5px;line-height:1.5">الخزنة اللي بتفتح عليها وردية نقطة البيع افتراضيًا.</span><span class="err">هذا الحقل مطلوب</span>';
    whF.parentNode.insertBefore(f, whF.nextSibling);
  }
  if(!host.querySelector('[data-act="set-save"],[data-act="save"]')){
    var bar=document.createElement('div'); bar.style.cssText='display:flex;justify-content:flex-end;margin-top:12px';
    bar.innerHTML='<button class="b p" data-act="set-save">حفظ</button>';
    card.appendChild(bar);
  }
  var sel=f.querySelector('select'); if(!sel||sel.getAttribute('data-filled')==='1')return;
  busy=true;
  var rows=[];
  try{var r=await SB.rpc('rpc_treasury_accounts_list',{p_include_inactive:false});rows=(Array.isArray(r)?r:(r&&r.rows)||[])}catch(e){try{window.__swallow&&window.__swallow('L17667',e)}catch(_){}}
  if(!rows.length){try{var r2=await SB.rpc('rpc_cash_accounts',{p_search:null,p_page:1,p_size:200});rows=(Array.isArray(r2)?r2:(r2&&r2.rows)||[])}catch(e){try{window.__swallow&&window.__swallow('L17668',e)}catch(_){}}}
  var cur='';
  try{var st=await window.__settingValue('pos_default_treasury_id').then(function(v){return v?[{value:v}]:[]});cur=(st&&st[0])?String(st[0].value||''):''}catch(e){try{window.__swallow&&window.__swallow('L17670',e)}catch(_){}}
  sel.innerHTML='<option value="">لم يُسجَّل</option>'+rows.map(function(x){return '<option value="'+esc(String(x.id||''))+'">'+esc(String(x.name||x.accountNumber||x.code||''))+'</option>'}).join('');
  sel.value=cur;
  sel.setAttribute('data-orig',sel.value||'');
  sel.setAttribute('data-filled','1');
  busy=false;
 }
 setInterval(fill,1200);
})();

;

(function(){
 if(window.__m3)return; window.__m3=1;
 var RAW={};
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{toast(m)}catch(e){try{console.log(m)}catch(x){try{window.__swallow&&window.__swallow('L17685',x)}catch(_){}}}}
 function num2(v){return (v==null||v==='')?'لم يُسجَّل':Number(v).toLocaleString('en-US')}
 function stash(key,cfg){
  if(cfg.__st)return cfg;
  var m=cfg.map; RAW[key]=[];
  cfg.map=function(r,i){RAW[key][i]=r;return m.apply(this,arguments)};
  cfg.__st=1; return cfg;
 }
 function live(key,cfg){ try{ if(!LIVE[key]) LIVE[key]=stash(key,cfg); }catch(e){try{window.__swallow&&window.__swallow('L17693',e)}catch(_){}} }

 live('customer-groups',{rpc:'rpc_customer_groups_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
  cols:[['الكود',130],['الاسم',220],['نسبة الخصم %',120],['عدد العملاء',120],['ملاحظات',240]],
  map:function(r){return [r.code||'لم يُسجَّل',r.name||'لم يُسجَّل',num2(r.discountPct),num2(r.customersCount),r.notes?esc(r.notes):'—']},
  stats:function(t){return {'إجمالي المجموعات':num2(t.count)}}});

 live('territories',{rpc:'rpc_territories_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
  cols:[['الكود',130],['الاسم',220],['المنطقة الأم',200],['عدد العملاء',120],['ملاحظات',240]],
  map:function(r){return [r.code||'لم يُسجَّل',r.name||'لم يُسجَّل',r.parentName||'—',num2(r.customersCount),r.notes?esc(r.notes):'—']},
  stats:function(t){return {'إجمالي المناطق':num2(t.count)}}});

 live('payment-term-rules',{rpc:'rpc_payment_terms_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
  cols:[['الكود',120],['اسم الشرط',220],['أيام الائتمان',120],['عدد الاستخدامات',120],['ملاحظات',240]],
  map:function(r){return [r.code||'لم يُسجَّل',r.name||'لم يُسجَّل',num2(r.days),num2(r.usedCount),r.notes?esc(r.notes):'—']},
  stats:function(t){return {'إجمالي الشروط':num2(t.count)}}});

 var CFG={
  'customer-groups':{title:'مجموعة عملاء',code:'كود المجموعة',name:'اسم المجموعة',extra:'pct',extraLabel:'نسبة الخصم %',
   rpc:'rpc_customer_group_save',
   build:function(v){return {p_code:v.code,p_name:v.name,p_discount_pct:(v.extra===''?0:Number(v.extra)),p_notes:v.notes||null}}},
  'territories':{title:'منطقة مبيعات',code:'كود المنطقة',name:'اسم المنطقة',extra:'parent',extraLabel:'المنطقة الأم (اختياري)',
   rpc:'rpc_territory_save',
   build:function(v){return {p_code:v.code,p_name:v.name,p_parent_id:(v.extra||null),p_notes:v.notes||null}}},
  'payment-term-rules':{title:'شرط دفع',code:'كود الشرط',name:'اسم الشرط',extra:'days',extraLabel:'أيام الائتمان',
   rpc:'rpc_payment_term_save',
   build:function(v){return {p_code:v.code,p_name:v.name,p_days:(v.extra===''?0:Number(v.extra)),p_notes:v.notes||null}}}
 };
 var PARENTS=[];
 function parentOpts(cur){
  return '<option value="">بدون</option>'+PARENTS.filter(function(x){return String(x.id)!==String(cur||'')})
   .map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.code||'')+' · '+esc(x.name||'')+'</option>'}).join('');
 }
 function openForm(key,rec){
  var c=CFG[key]; if(!c)return;
  var old=document.getElementById('m3over'); if(old)old.remove();
  var ov=document.createElement('div'); ov.className='over'; ov.id='m3over';
  var extraCtl='';
  if(c.extra==='pct')extraCtl='<input class="ctl" id="m3extra" type="number" min="0" max="100" step="0.01" value="'+(rec&&rec.discountPct!=null?rec.discountPct:0)+'">';
  else if(c.extra==='days')extraCtl='<input class="ctl" id="m3extra" type="number" min="0" max="365" step="1" value="'+(rec&&rec.days!=null?rec.days:0)+'">';
  else extraCtl='<select class="ctl" id="m3extra">'+parentOpts(rec&&rec.parentId)+'</select>';
  ov.innerHTML='<div class="modal"><header><h4>'+esc(rec?'تعديل '+c.title:'إضافة '+c.title)+'</h4><button data-x aria-label="إغلاق">×</button></header>'+
   '<div class="mb">'+
   '<div class="field2" style="margin-bottom:10px"><label>'+esc(c.code)+'</label><input class="ctl" id="m3code" value="'+esc(rec?rec.code:'')+'" placeholder="مثال: RETAIL"></div>'+
   '<div class="field2" style="margin-bottom:10px"><label>'+esc(c.name)+'</label><input class="ctl" id="m3name" value="'+esc(rec?rec.name:'')+'"></div>'+
   '<div class="field2" style="margin-bottom:10px"><label>'+esc(c.extraLabel)+'</label>'+extraCtl+'</div>'+
   '<div class="field2" style="margin-bottom:10px"><label>ملاحظات</label><input class="ctl" id="m3notes" value="'+esc(rec&&rec.notes?rec.notes:'')+'" placeholder="اختياري"></div>'+
   '<div id="m3err" style="color:var(--red);font-size:12.5px;min-height:16px"></div></div>'+
   '<footer><button class="b g" data-x type="button">إلغاء</button><button class="b p" data-ok type="button">حفظ</button></footer></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click',function(ev){ if(ev.target.closest('[data-x]')) ov.remove(); });
  var ok=ov.querySelector('[data-ok]');
  ok.addEventListener('click',async function(){
   var e=document.getElementById('m3err'); e.textContent='';
   var code=String(document.getElementById('m3code').value||'').trim();
   var name=String(document.getElementById('m3name').value||'').trim();
   var ex=document.getElementById('m3extra'); ex=ex?String(ex.value||'').trim():'';
   var notes=String(document.getElementById('m3notes').value||'').trim();
   if(!code){e.textContent='اكتب الكود';return}
   if(!name){e.textContent='اكتب الاسم';return}
   if(c.extra==='pct'){var p=Number(ex);if(!isFinite(p)||p<0||p>100){e.textContent='نسبة الخصم لازم بين 0 و 100';return}}
   if(c.extra==='days'){var d=Number(ex);if(!isFinite(d)||d<0||d>365){e.textContent='أيام الائتمان لازم بين 0 و 365';return}}
   ok.disabled=true;
   var p2=c.build({code:code,name:name,extra:ex,notes:notes});
   if(rec&&rec.id)p2.p_id=rec.id;
   try{ await SB.rpc(c.rpc,p2); }
   catch(err){ e.textContent=(err&&(err.message||err.details||err.hint))||'الحفظ فشل'; ok.disabled=false; return; }
   ov.remove();
   say((rec?'اتعدل: ':'اتضاف: ')+name);
   try{ openRoute(key); }catch(x){try{window.__swallow&&window.__swallow('L17765',x)}catch(_){}}
  });
 }
 document.addEventListener('click',function(e){
  if(!e.target||!e.target.closest)return;
  var route=''; try{route=String(ROUTE||'')}catch(x){try{window.__swallow&&window.__swallow('L17770',x)}catch(_){}}
  /* v854: شاشة ليها onOpen بتدخل من نفس المسار العام ده — مسار صف واحد للبرنامج كله */
  if(!CFG[route]){
   try{
    var _d=(typeof LIVE!=='undefined'&&LIVE)?LIVE[route]:null;
    if(_d&&typeof _d.onOpen==='function'){
     var _tr=e.target.closest('#screen tbody tr[data-row]');
     if(_tr&&!e.target.closest('input,button,a')){
      e.preventDefault(); e.stopImmediatePropagation();
      var _id=String(_tr.getAttribute('data-row')||'');
      var _rec=(window.__rowRaw&&window.__rowRaw[route]&&window.__rowRaw[route][_id])||null;
      _d.onOpen(_rec,_tr);
     }
    }
   }catch(x){try{window.__swallow&&window.__swallow('L18410',x)}catch(_){}}
   return;
  }
  var add=e.target.closest('#screen [data-act="add"]');
  if(add){ e.preventDefault(); e.stopImmediatePropagation();
   if(route==='territories'){ SB.rpc('rpc_territories_list',{p_search:null,p_page:1,p_size:200}).then(function(r){
      PARENTS=(Array.isArray(r)?r:((r&&r.rows)||[])); openForm(route,null);
    }).catch(function(){PARENTS=[];openForm(route,null)}); return; }
   openForm(route,null); return; }
  var tr=e.target.closest('#screen tbody tr[data-row]');
  if(tr){ if(e.target.closest('input,button,a'))return;
   var idx=Number(tr.getAttribute('data-row')); var rec=(RAW[route]||[])[idx]; if(!rec)return;
   e.preventDefault(); e.stopImmediatePropagation();
   if(route==='territories'){ SB.rpc('rpc_territories_list',{p_search:null,p_page:1,p_size:200}).then(function(r){
      PARENTS=(Array.isArray(r)?r:((r&&r.rows)||[])); openForm(route,rec);
    }).catch(function(){PARENTS=[];openForm(route,rec)}); return; }
   openForm(route,rec); }
 },true);
})();

;

(function(){
 if(window.__empL)return; window.__empL=1;
 function num2(v){return (v==null||v==='')?'لم يُسجَّل':Number(v).toLocaleString('en-US')}
 function live(key,cfg){ try{ if(!LIVE[key]) LIVE[key]=cfg; }catch(e){try{window.__swallow&&window.__swallow('L17793',e)}catch(_){}} }
 live('employees',{rpc:'rpc_employees_list',
  args:function(q,pg){return {p_search:q||null,p_department_id:null,p_grade_id:null,p_status:null,p_page:pg||1,p_size:20}},
  cols:[['الاسم',200],['القسم',140],['التسمية',140],['الحالة',110],['تاريخ الالتحاق',130]],
  map:function(r){return [r.name||'لم يُسجَّل',r.departmentName||'لم يُسجَّل',r.jobTitle||'لم يُسجَّل',(r.status||'لم يُسجَّل'),(r.hiredAt?String(r.hiredAt).slice(0,10):'لم يُسجَّل')]},
  stats:function(t){return {'إجمالي الموظفين':num2(t.employees),'نشط':num2(t.active),'منتهي الخدمة':num2((t.employees!=null&&t.active!=null)?(t.employees-t.active):null)}}});
})();

;

(function(){
 if(window.__piPay3)return; window.__piPay3=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{toast(m)}catch(e){try{console.log(m)}catch(x){try{window.__swallow&&window.__swallow('L17805',x)}catch(_){}}}}
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 function mny(v){return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}

 async function invCtx(){
  var t=document.getElementById('pivTitle');
  var no=String(t?t.textContent:'').trim();
  if(!no)return null;
  /* v1487: فشل البحث ميرميش */
 var l=null;try{ l=await SB.rpc('rpc_purchase_invoices_list',{p_search:no,p_supplier_id:null,p_doc_status:null,p_from:null,p_to:null,p_page:1,p_size:5});}catch(e){try{window.__swallow&&window.__swallow('L1487po',e)}catch(_){}}
  var rows=(l&&l.rows)||[];
  var hit=null;
  rows.forEach(function(r){if(!hit&&String(r.invoice_number)===no)hit=r});
  return hit||rows[0]||null;
 }

 function injectBtn(){
  if(route()!=='purchase-invoice-view')return;
  if(document.getElementById('piPayBtn'))return;
  var acts=document.querySelector('#screen .phead .acts');
  if(!acts)return;
  var b=document.createElement('button');
  b.className='b p'; b.type='button'; b.id='piPayBtn'; b.textContent='دفع المورد';
  acts.insertBefore(b,acts.firstChild);
  b.addEventListener('click',open);
 }

 async function open(){
  var inv=null;
  try{ inv=await invCtx(); }catch(e){ say('مش قادر أجيب الفاتورة: '+String((e&&(e.message||e.details))||e)); return; }
  if(!inv){ say('مش قادر أحدد الفاتورة'); return; }
  /* v1731 (عيب 33): الإجمالى المعروض كان total_net (الصافى) بدل total_base (الصافى + الضريبة).
     PI-20261219-001: net 500 · tax 70 · base 570 — والنافذة كانت بتقول 500. */
  var _tot=(inv.total_base!=null?Number(inv.total_base):(Number(inv.total_net||0)+Number(inv.total_tax||0)));
  var _paid=Number(inv.paid_amount||0);
  var rem=(inv.remaining_amount!=null?Number(inv.remaining_amount):null);
  if(rem==null&&_tot>0){ rem=Math.round((_tot-_paid)*100)/100; }
  if(rem!=null&&!(rem>0)){ say('الفاتورة '+String(inv.invoice_number||'')+' مسددة بالكامل — مفيش متبقي.'); return; }
  var tres=[];
  try{ var t=await SB.rpc('rpc_treasury_accounts_list',{}); tres=Array.isArray(t)?t:((t&&t.rows)||[]); }catch(e){ tres=[]; }
  if(!tres.length){ say('مفيش خزنة مسجلة — سجّل خزنة الأول'); return; }
  var old=document.getElementById('piPayOver'); if(old)old.remove();
  var ov=document.createElement('div'); ov.className='over'; ov.id='piPayOver';
  ov.innerHTML='<div class="modal"><header><h4>دفع المورد — '+esc(inv.invoice_number||'')+'</h4><button data-x aria-label="إغلاق">×</button></header>'+
   '<div class="mb">'+
   '<div class="mut" style="font-size:12px;margin-bottom:10px;line-height:1.7">المورد: '+esc(inv.supplier_name||'لم يُسجَّل')+'<br>إجمالي الفاتورة: '+mny(_tot)+' · المدفوع: '+mny(_paid)+' · <b>المتبقي: '+mny(rem==null?_tot:rem)+'</b>'+(inv.order_number?('<br>أمر الشراء: '+esc(inv.order_number)):'')+'</div>'+
   '<div class="field2" style="margin-bottom:10px"><label>المبلغ</label><input class="ctl" id="ppAmt" inputmode="decimal" value="'+esc(String(rem==null?_tot:rem))+'"></div>'+
   '<div class="field2" style="margin-bottom:10px"><label>الخزنة</label><select class="ctl" id="ppTre">'+tres.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name||x.accountNumber||'')+'</option>'}).join('')+'</select></div>'+
   '<div class="field2" style="margin-bottom:10px"><label>طريقة الدفع</label><select class="ctl" id="ppPm"><option value="نقدي">نقدي</option><option value="تحويل بنكي">تحويل بنكي</option><option value="شيك">شيك</option></select></div>'+
   '<div class="field2" style="margin-bottom:10px"><label>تاريخ القيد</label><input class="ctl" type="date" id="ppDate" value="'+today()+'"></div>'+
   '<div class="field2" style="margin-bottom:10px"><label>ملاحظات</label><input class="ctl" id="ppNotes" placeholder="اختياري"></div>'+
   '<div id="ppErr" style="color:var(--red);font-size:12.5px;min-height:16px"></div></div>'+
   '<footer><button class="b g" data-x type="button">إلغاء</button><button class="b p" data-ok type="button">حفظ الدفع</button></footer></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click',function(ev){ if(ev.target.closest('[data-x]')) ov.remove(); });
  var ok=ov.querySelector('[data-ok]');
  ok.addEventListener('click',async function(){
   var e=document.getElementById('ppErr'); e.textContent='';
   var amt=Number(String(document.getElementById('ppAmt').value||'').replace(/,/g,''));
   var tre=document.getElementById('ppTre').value;
   var pm=document.getElementById('ppPm').value;
   var dt=document.getElementById('ppDate').value;
   var notes=String(document.getElementById('ppNotes').value||'').trim();
   if(!isFinite(amt)||amt<=0){e.textContent='اكتب مبلغ أكبر من صفر';return}
   if(rem!=null&&amt>rem){e.textContent='المبلغ أكبر من المتبقي على الفاتورة ('+mny(rem)+')';return}
   if(!tre){e.textContent='اختار الخزنة';return}
   ok.disabled=true;
   var vid=null;
   try{
    var r=await SB.rpc('rpc_payment_voucher',{p_amount:amt,p_treasury_account_id:tre,p_payment_method:pm,p_supplier_id:inv.supplier_id,p_supplier_name:inv.supplier_name,p_invoice_id:(inv.invoice_id||inv.id||null),p_purchase_order_id:null,p_expense_account:'',p_entry_date:dt,p_notes:notes,p_idempotency_key:(window.__piPayKey||(window.__piPayKey='pv-'+Date.now()+'-'+Math.random().toString(36).slice(2,10)))});
    var o=Array.isArray(r)?r[0]:r;
    if(o&&o.ok===false){ e.textContent=String(o.message||o.error||'مش قادر أسجل السند'); ok.disabled=false; return; }
    vid=(o&&(o.voucherId /* عقد مختلط — الاحتياطى مقصود */ ||o.voucher_id||o.id))||null;
    if(!vid){ e.textContent='اتعمل السند بس مفيش رقم سند في الرد: '+String(JSON.stringify(o)).slice(0,220); ok.disabled=false; return; }
   }catch(err){ e.textContent=String((err&&(err.message||err.details||err.hint))||err); ok.disabled=false; return; }
   var allocErr=null;
   /* v1375: لما بنبعت p_invoice_id لـrpc_payment_voucher القاعدة بتخصّص السند بنفسها،
      فالنداء التانى لـrpc_voucher_allocate بيلاقى السند موزّع بالكامل ويرمى استثناء
      كان بيظهر كأن الدفع فشل (وهو نجح). بنتخطّاه لو فيه فاتورة. */
   var autoAlloc=!!(inv.invoice_id||inv.id);
   if(autoAlloc) allocErr=null;
   else try{
    await SB.rpc('rpc_voucher_allocate',{p_voucher_id:vid,p_lines:[{amount:amt,purchase_invoice_id:inv.id}]});
   }catch(err2){
    allocErr=String((err2&&(err2.message||err2.details))||err2);
    if(inv.purchase_order_id){
     try{
      await SB.rpc('rpc_voucher_allocate',{p_voucher_id:vid,p_lines:[{amount:amt,purchase_order_id:inv.purchase_order_id}]});
      allocErr=null;
     }catch(err3){ allocErr='تخصيص الفاتورة: '+allocErr+' · تخصيص أمر الشراء: '+String((err3&&(err3.message||err3.details))||err3); }
    }
   }
   if(allocErr){ e.textContent='اتعمل السند '+String(vid)+' بس التخصيص فشل: '+allocErr; ok.disabled=false; return; }
   ov.remove();
   window.__piPayKey=null; /* v1375: مفتاح جديد للمستند اللى بعده */
   say('اتسجل دفع '+mny(amt)+' على '+String(inv.invoice_number||''));
   try{ openRoute('purchase-invoice-view'); }catch(x){try{window.__swallow&&window.__swallow('L17890',x)}catch(_){}}
  });
 }

 setInterval(injectBtn,1200);
})();

;

(function(){
 if(window.__stkL)return; window.__stkL=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function num2(v){return (v==null||v==='')?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function dt(v){if(!v)return 'لم يُسجَّل';var s=String(v);return '<bdi dir="ltr">'+s.slice(0,10)+'</bdi>'}
 function live(key,cfg){ try{ if(!LIVE[key]) LIVE[key]=cfg; }catch(e){try{window.__swallow&&window.__swallow('L17903',e)}catch(_){}} }

 live('reconciliation',{rpc:'rpc_stock_adjustments_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
  cols:[['الاسم',190],['التاريخ',130],['الغرض',150],['المستودع',150],['المبلغ',130],['الحالة',110]],
  map:function(r){
   var nm=r.productName||r.variantName||'لم يُسجَّل';
   return [esc(nm),dt(r.date),esc(r.reason||'لم يُسجَّل'),esc(r.warehouseName||'لم يُسجَّل'),num2(r.value),'لم يُسجَّل'];
  },
  stats:function(t){return {}}});

 live('stock-entries',{rpc:'rpc_purchase_receipts_list',
  args:function(q,pg){return {p_search:q||null,p_supplier_id:null,p_doc_status:null,p_from:null,p_to:null,p_page:pg||1,p_size:20}},
  cols:[['المستند',190],['نوع الإذن',120],['التاريخ',120],['المصدر / الهدف',160],['نسبة الطلب',100],['الحالة',120],['إجراء',90]],
  map:function(r){
   var src=r.supplier_name||'لم يُسجَّل';
   var dst=r.warehouse_name||'لم يُسجَّل';
   var SL={posted:'مرحّل',draft:'مسودة',cancelled:'ملغى',canceled:'ملغى',void:'ملغى',voided:'ملغى',paid:'مدفوعة'};
   var _id=String(r.id||'');
    var _open='<button type="button" class="b g" data-open-receipt="'+esc(_id)+'"'+( _id?'':' disabled title="الإذن مالوش معرّف فى الرد"')+'>عرض</button>';
    return ['<bdi dir="ltr">'+esc(r.receipt_number||'لم يُسجَّل')+'</bdi>','استلام',dt(r.receipt_date),esc(src)+' → '+esc(dst),'لم يُسجَّل',esc(SL[String(r.doc_status||'')]||r.doc_status||'لم يُسجَّل'),_open];
  },
  stats:function(t){return {}}});
})();

;

(function(){
 if(window.__mrL)return; window.__mrL=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function dt(v){if(!v)return 'لم يُسجَّل';return '<bdi dir="ltr">'+String(v).slice(0,10)+'</bdi>'}
 var SL={draft:'مسودة',posted:'مرحّل',approved:'معتمد',cancelled:'ملغى',canceled:'ملغى',void:'ملغى',voided:'ملغى',pending:'قيد الانتظار'};
 try{
  if(!LIVE['material-requests'])LIVE['material-requests']={rpc:'rpc_material_requests_list',
   args:function(q,pg){return {p_status:null,p_search:q||null,p_from:null,p_to:null,p_page:pg||1,p_size:20}},
   cols:[['المعرف',160],['التاريخ',130],['المستودع',160],['الغرض',220],['الحالة',120]],
   map:function(r){return ['<bdi dir="ltr">'+esc(r.requestNo||'لم يُسجَّل')+'</bdi>',dt(r.requestDate),esc(r.warehouseName||'لم يُسجَّل'),esc(r.notes||'لم يُسجَّل'),esc(SL[String(r.status||'')]||r.status||'لم يُسجَّل')]},
   stats:function(t){return {}}};
 }catch(e){try{window.__swallow&&window.__swallow('L17938',e)}catch(_){}}
})();

;

(function(){
 if(window.__l513)return; window.__l513=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function dt(v){if(!v)return 'لم يُسجَّل';return '<bdi dir="ltr">'+String(v).slice(0,10)+'</bdi>'}
 function mny(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function num(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US')}
 var SL={draft:'مسودة',posted:'مرحّل',approved:'معتمد',cancelled:'ملغى',canceled:'ملغى',void:'ملغى',voided:'ملغى',pending:'قيد الانتظار',paid:'مدفوعة',unpaid:'غير مدفوعة',partial:'مدفوعة جزئياً'};
 function live(k,c){try{if(!LIVE[k])LIVE[k]=c}catch(e){try{window.__swallow&&window.__swallow('L17949',e)}catch(_){}}}

 live('receipts',{rpc:'rpc_purchase_receipts_list',
  args:function(q,pg){return {p_search:q||null,p_supplier_id:null,p_doc_status:null,p_from:null,p_to:null,p_page:pg||1,p_size:20}},
  cols:[['الاسم',170],['المورد',180],['المخزن',150],['أمر الشراء',150],['الحالة',120],['التاريخ',120],['الصافي',120],['الضريبة',110],['الإجمالي قبل الضريبة',150],['عدد الأصناف',110]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.receipt_number||'لم يُسجَّل')+'</bdi>',esc(r.supplier_name||'لم يُسجَّل'),
   (r.warehouse_name?esc(r.warehouse_name):'—'),
   (r.order_number?('<bdi dir="ltr">'+esc(r.order_number)+'</bdi>'):'—'),
   esc(SL[String(r.doc_status||'')]||r.doc_status||'لم يُسجَّل'),dt(r.receipt_date),mny(r.total_net),mny(r.total_tax),mny(r.total!=null?r.total:r.total_base),num(r.items_count)]},
  stats:function(t){return {}}});

 live('debit-notes',{rpc:'rpc_debit_notes_list',
  args:function(q,pg){return {p_search:q||null,p_from:null,p_to:null,p_customer_id:null,p_include_voided:true,p_page:pg||1,p_size:20}},
  cols:[['رقم الإشعار',170],['العميل',180],['مرتجع مقابل',160],['الحالة',120],['التاريخ',120],['المبلغ',130]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.doc_no||'لم يُسجَّل')+'</bdi>',esc(r.customer_name||'لم يُسجَّل'),'<bdi dir="ltr">'+esc(r.invoice_number||'لم يُسجَّل')+'</bdi>',esc(SL[String(r.status||'')]||r.status||'لم يُسجَّل'),dt(r.note_date),mny(r.total)]},
  stats:function(t){return {}}});

 live('sales-persons',{rpc:'rpc_sales_reps_list',
  args:function(q,pg){return {p_search:q||null,p_team_id:null,p_include_inactive:true,p_page:pg||1,p_size:20}},
  cols:[['المندوب',220],['الفريق',160],['الهاتف',140],['العمولة',120],['مفعّل',100]],
  map:function(r){return ['<bdi>'+esc(r.name||'')+'</bdi>',esc(r.team_name /* عقد مختلط — الاحتياطى مقصود */ ||r.teamName||'بدون فريق'),esc(r.phone||'بدون رقم'),esc(r.commission_pct!=null?String(r.commission_pct)+'%':'بدون عمولة'),(r.active===false?'معطل':'مفعّل')]},
  stats:function(t){return {}}});

 live('loyalty-programs',{rpc:'rpc_loyalty_programs_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
  cols:[['المعرف',150],['المعرّف',140],['اسم البرنامج',200],['نوع البرنامج',140],['من تاريخ',120],['إلى تاريخ',120]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.id?String(r.id).slice(0,8):'لم يُسجَّل')+'</bdi>',esc(r.code||'لم يُسجَّل'),esc(r.name||'لم يُسجَّل'),'لم يُسجَّل','لم يُسجَّل','لم يُسجَّل']},
  stats:function(t){return {}}});
})();

;

(function(){
 if(window.__hr514)return; window.__hr514=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function dt(v){if(!v)return 'لم يُسجَّل';return '<bdi dir="ltr">'+String(v).slice(0,10)+'</bdi>'}
 function tm(v){if(!v)return 'لم يُسجَّل';return '<bdi dir="ltr">'+String(v).slice(0,5)+'</bdi>'}
 function mny(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function num(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US')}
 function id8(v){return v?('<bdi dir="ltr">'+esc(String(v).slice(0,8))+'</bdi>'):'لم يُسجَّل'}
 var SL={draft:'مسودة',posted:'مرحّل',approved:'معتمد',pending:'قيد الانتظار',rejected:'مرفوض',cancelled:'ملغى',canceled:'ملغى',paid:'مدفوعة',unpaid:'غير مدفوعة',partial:'مدفوعة جزئياً',present:'حاضر',absent:'غائب',late:'متأخر',leave:'إجازة',holiday:'عطلة',open:'مفتوح',closed:'مغلق',settled:'مسدَّد',active:'نشط'};
 function st(v){return esc(SL[String(v||'')]||v||'لم يُسجَّل')}
 function live(k,c){try{if(!LIVE[k])LIVE[k]=c}catch(e){try{window.__swallow&&window.__swallow('L17987',e)}catch(_){}}}

 live('attendance',{rpc:'rpc_attendance_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20,p_from:null,p_to:null,p_employee_id:null,p_department_id:null,p_status:null}},
  cols:[['المعرف',130],['الاسم',170],['التاريخ',120],['وقت الحضور',110],['وقت الانصراف',110],['ساعات العمل',110],['الحالة',110]],
  map:function(r){return [id8(r.id),esc(r.employeeName||'لم يُسجَّل'),dt(r.attendanceDate),tm(r.checkIn),tm(r.checkOut),num(r.workedHours),st(r.status)]},
  stats:function(t){return {}}});

 live('payroll',{rpc:'rpc_payroll_entries_list',
  args:function(q,pg){return {p_page:pg||1,p_size:20,p_search:q||null,p_status:null}},
  cols:[['المعرف',140],['الشهر',150],['عدد الموظفين',120],['الإجمالي',140],['الحالة',120]],
  map:function(r){return [id8(r.id),esc(r.monthLabel||'لم يُسجَّل'),num(r.slipsCount),mny(r.netTotal),st(r.status)]},
  stats:function(t){return {}}});

 live('deductions',{rpc:'rpc_hr_deductions_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20,p_from:null,p_to:null,p_employee_id:null,p_department_id:null,p_status:null}},
  cols:[['المعرف',150],['الموظف',170],['النوع',140],['التاريخ',120],['المبلغ',130],['الحالة',120]],
  map:function(r){return [id8(r.id),esc(r.employeeName||'لم يُسجَّل'),esc(r.kind||'لم يُسجَّل'),dt(r.deductionDate),mny(r.amount),st(r.status)]},
  stats:function(t){return {}}});

 live('advances',{rpc:'rpc_employee_advances_list',
  args:function(q,pg){return {p_employee_id:null,p_open_only:false,p_search:q||null}},
  cols:[['المعرف',150],['الاسم',170],['المبلغ',130],['التاريخ',120],['الحالة',120]],
  map:function(r){return [id8(r.id),esc(r.employeeName||'لم يُسجَّل'),mny(r.amount),dt(r.advanceDate),st(r.status)]},
  stats:function(t){return {}}});

 live('leave-requests',{rpc:'rpc_hr_leaves_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
  cols:[['المعرف',150],['الاسم',160],['نوع الإجازة',150],['من',120],['إلى',120],['أيام',90],['الحالة',110]],
  map:function(r){return [id8(r.id),esc(r.employeeName||'لم يُسجَّل'),esc(r.leaveTypeName||'لم يُسجَّل'),dt(r.fromDate),dt(r.toDate),num(r.days),st(r.status)]},
  stats:function(t){return {}}});

 live('leave-alloc',{rpc:'rpc_hr_leave_balances_list',
  args:function(q,pg){return {p_year:(new Date()).getFullYear(),p_department_id:null}},
  cols:[['المعرف',150],['الاسم',160],['نوع الإجازة',150],['المخصص',120],['من',120],['إلى',120],['الحالة',110]],
  map:function(r){return [id8(r.id||r.employeeId),esc(r.employeeName||r.name||'لم يُسجَّل'),esc(r.leaveTypeName||'لم يُسجَّل'),num(r.entitlement),'لم يُسجَّل','لم يُسجَّل',st(r.status)]},
  stats:function(t){return {}}});
})();

;

(function(){
 if(window.__m515)return; window.__m515=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function dt(v){if(!v)return 'لم يُسجَّل';return '<bdi dir="ltr">'+String(v).slice(0,10)+'</bdi>'}
 function num(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US')}
 function id8(v){return v?('<bdi dir="ltr">'+esc(String(v).slice(0,8))+'</bdi>'):'لم يُسجَّل'}
 function yn(v){return v===true?'نعم':(v===false?'لا':'لم يُسجَّل')}
 var SL={draft:'مسودة',posted:'مرحّل',approved:'معتمد',pending:'قيد الانتظار',rejected:'مرفوض',cancelled:'ملغى',canceled:'ملغى',in_progress:'قيد التنفيذ',open:'مفتوح',closed:'مغلق',completed:'مكتمل',active:'نشط',planned:'مخطط',on_hold:'معلق',paused:'متوقف'};
 function st(v){return esc(SL[String(v||'')]||v||'لم يُسجَّل')}
 function live(k,c){try{if(!LIVE[k])LIVE[k]=c}catch(e){try{window.__swallow&&window.__swallow('L18036',e)}catch(_){}}}

 live('bom',{rpc:'rpc_bom_list',
  args:function(q,pg){return {p_search:q||null,p_active:null,p_page:pg||1,p_size:20}},
  cols:[['المعرف',160],['الصنف',200],['الكمية',110],['نشط',100],['الافتراضي',120],['الحالة',120]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.code||(r.id?String(r.id).slice(0,8):'لم يُسجَّل'))+'</bdi>',esc((r.productName||'')+(r.variantCode?(' · '+r.variantCode):'')||'لم يُسجَّل'),num(r.qty),yn(r.active),'لم يُسجَّل','لم يُسجَّل']},
  stats:function(t){return {}}});

 live('work-orders',{rpc:'rpc_work_orders_list',
  args:function(q,pg){return {p_status:null,p_from:null,p_to:null,p_page:pg||1,p_size:20}},
  cols:[['المعرف',150],['الصنف',180],['قائمة المواد',150],['الكمية',110],['الحالة',120],['التاريخ المخطط',130]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.orderNo||'لم يُسجَّل')+'</bdi>',esc((r.productName||'')+(r.variantCode?(' · '+r.variantCode):'')||'لم يُسجَّل'),'<bdi dir="ltr">'+esc(r.bomCode||'لم يُسجَّل')+'</bdi>',num(r.qtyPlanned),st(r.status),dt(r.plannedStart)]},
  stats:function(t){return {}}});

 live('job-cards',{rpc:'rpc_job_cards_list',
  args:function(){return {p_work_order_id:null}},
  /* v1230: الأعمدة دى بقت على حقول rpc_job_cards_list الحقيقية:
     id, workOrderId, operationName, workstationName, fromTime, toTime, minutes, hourRate, cost.
     الكمية مش هنا (مكانها أمر التشغيل)، ومفيش حقل حالة للكارت. */
  cols:[['أمر التشغيل',170],['العملية',180],['المحطة',170],['الدقايق',110],['المعدل',120],['التكلفة',130]],
  map:function(r){
    function nn(v){return v==null||v===''?null:v}
    function qv(v){var n=Number(v);return isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:2}):esc(String(v))}
    var wo=nn(r.workOrderId),op=nn(r.operationName),ws=nn(r.workstationName);
    var mi=nn(r.minutes),hr=nn(r.hourRate),co=nn(r.cost);
    return [wo?id8(wo):'مش راجع',op?esc(op):'مش راجع',ws?esc(ws):'مش راجع',
            mi==null?'مش راجع':qv(mi),hr==null?'مش راجع':qv(hr),co==null?'مش راجع':qv(co)];
  },
  stats:function(t){return {}}});

 live('projects',{rpc:'rpc_projects_list',
  args:function(q,pg){return {p_search:q||null,p_status:null,p_customer_id:null,p_page:pg||1,p_size:20}},
  cols:[['المعرف',150],['الاسم',200],['الحالة',120],['تاريخ البداية',130],['تاريخ النهاية',130],['التقدم',110]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.code||'لم يُسجَّل')+'</bdi>',esc(r.name||'لم يُسجَّل'),st(r.status),dt(r.startDate),dt(r.endDate),(r.progressPct==null?'لم يُسجَّل':(num(r.progressPct)+'%'))]},
  stats:function(t){return {}}});

 live('asset-cats',{rpc:'rpc_asset_categories_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
  cols:[['المعرف',150],['فئة الأصل',200],['طريقة الإهلاك',170],['إجمالي الإهلاكات',150]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.code||'لم يُسجَّل')+'</bdi>',esc(r.name||'لم يُسجَّل'),esc(r.depreciationMethod||'لم يُسجَّل'),'لم يُسجَّل']},
  stats:function(t){return {}}});

 })();

;

(function(){
 if(window.__f516)return; window.__f516=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function dt(v){if(!v)return 'لم يُسجَّل';return '<bdi dir="ltr">'+String(v).slice(0,10)+'</bdi>'}
 function mny(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function id8(v){return v?('<bdi dir="ltr">'+esc(String(v).slice(0,8))+'</bdi>'):'لم يُسجَّل'}
 var SL={draft:'مسودة',posted:'مرحّل',approved:'معتمد',pending:'قيد الانتظار',cancelled:'ملغى',active:'نشط',inactive:'معطل',available:'متاحة',in_use:'مستخدمة',maintenance:'صيانة',open:'مفتوح',closed:'مغلق',done:'منجز'};
 function st(v){return esc(SL[String(v||'')]||v||'لم يُسجَّل')}
 function live(k,c){try{if(!LIVE[k])LIVE[k]=c}catch(e){try{window.__swallow&&window.__swallow('L18084',e)}catch(_){}}}

 live('vehicles',{rpc:'rpc_vehicles_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
  cols:[['لوحة السيارة',160],['الحالة',120],['العلامة التجارية',160],['الموديل',150],['السائق',170]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.plate||r.code||'لم يُسجَّل')+'</bdi>',st(r.status),esc(r.make||'لم يُسجَّل'),esc(r.model||'لم يُسجَّل'),esc(r.driverName||'لم يُسجَّل')]},
  stats:function(t){return {}}});

 live('custody-cash',{rpc:'rpc_rep_custody_list',
  args:function(q,pg){return {p_rep_id:null,p_search:q||null,p_page:pg||1,p_size:20}},
  cols:[['المعرف',150],['المندوب',180],['المبلغ',140],['التاريخ',130],['الحالة',120]],
  map:function(r){return [id8(r.repId),esc(r.repName||'لم يُسجَّل'),mny(r.valueRemaining),'لم يُسجَّل','لم يُسجَّل']},
  stats:function(t){return {}}});

 live('crm-calls',{rpc:'rpc_crm_activities_list',
  args:function(q,pg){return {p_lead_id:null,p_opportunity_id:null,p_status:null,p_page:pg||1,p_size:20}},
  cols:[['المعرف',150],['العميل',180],['النوع',120],['المدة',110],['التاريخ',130],['النتيجة',150]],
  map:function(r){return [id8(r.id),esc(r.leadName||r.opportunityName||'لم يُسجَّل'),esc(r.activityType||'لم يُسجَّل'),'لم يُسجَّل',dt(r.dueDate),esc(r.outcome||'لم يُسجَّل')]},
  stats:function(t){return {}}});

 /* شاشة «سجل المكالمات» تعرض المكالمات بس — فلترة الرد على نوع النشاط */
 try{
  var _rpc=SB.rpc.bind(SB);
  SB.rpc=function(n,a){
   var p=_rpc(n,a);
   if(n==='rpc_crm_activities_list'){
    /* v982: الفلتر ده كان بيطبّق على أى شاشة بتنادى الدالة، فكان بياكل سطور شاشات تانية.
       بقى بيطبّق بس وقت ما شاشة سجل المكالمات هى المفتوحة. */
    return p.then(function(res){
     var cur=''; try{cur=String(window.__v980route||window.__v902cur||window.ROUTE||'')}catch(e){}
     if(cur==='crm-calls'&&res&&res.rows){
      res.rows=res.rows.filter(function(x){return String(x.activityType||'').indexOf('مكالم')>=0});
      res.total=res.rows.length;
     }
     return res;
    });
   }
   return p;
  };
 }catch(e){try{window.__swallow&&window.__swallow('L18120',e)}catch(_){}}
})();

;

(function(){
 if(window.__f517)return; window.__f517=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function dt(v){if(!v)return 'لم يُسجَّل';return '<bdi dir="ltr">'+String(v).slice(0,10)+'</bdi>'}
 function mny(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function num(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US')}
 function id8(v){return v?('<bdi dir="ltr">'+esc(String(v).slice(0,8))+'</bdi>'):'لم يُسجَّل'}
 function yn(v){return v===true?'نعم':(v===false?'لا':'لم يُسجَّل')}
 var SL={draft:'مسودة',posted:'مرحّل',approved:'معتمد',pending:'قيد الانتظار',rejected:'مرفوض',cancelled:'ملغى',canceled:'ملغى',active:'نشط',inactive:'معطل',open:'مفتوح',closed:'مغلق',completed:'مكتمل',accepted:'مقبول',declined:'مرفوض',paid:'مدفوع',unpaid:'غير مدفوع',hired:'تم التعيين'};
 function st(v){return esc(SL[String(v||'')]||v||'لم يُسجَّل')}
 function live(k,c){try{if(!LIVE[k])LIVE[k]=c}catch(e){try{window.__swallow&&window.__swallow('L18134',e)}catch(_){}}}

 live('drivers',{rpc:'rpc_vehicle_drivers_list',args:function(){return {}},
  cols:[['ID',130],['الاسم الكامل',200],['الحالة',110],['الناقل',150],['موظف',110],['رقم الرخصة',140],['تاريخ',120]],
  map:function(r){return [id8(r.id),esc(r.name||'لم يُسجَّل'),'لم يُسجَّل','لم يُسجَّل','لم يُسجَّل','لم يُسجَّل','لم يُسجَّل']},stats:function(){return {}}});

 live('addresses',{rpc:'rpc_addresses_list',args:function(){return {p_customer_id:null,p_company_id:null}},
  cols:[['المعرف',150],['عنوان العنوان',220],['نوع العنوان',140],['المدينة',140],['الدولة',130],['عنوان رئيسي',120]],
  map:function(r){return [id8(r.id),esc(r.line1||'لم يُسجَّل'),esc(r.label||'لم يُسجَّل'),esc(r.city_name_ar||'لم يُسجَّل'),esc(r.country_name_ar||'لم يُسجَّل'),yn(r.is_default)]},stats:function(){return {}}});

 live('pos-opening',{rpc:'rpc_pos_sessions_list',args:function(q,pg){return {p_status:null,p_terminal_id:null,p_profile_id:null,p_from:null,p_to:null,p_page:pg||1,p_size:20}},
  cols:[['الاسم',150],['الحالة',120],['أمين الصندوق',150],['أمين الصندوق',160],['التاريخ',120],['بداية الفترة',140],['نهاية الفترة',140]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.shiftNo||'لم يُسجَّل')+'</bdi>',st(r.status),esc(r.terminalName||'لم يُسجَّل'),esc(r.userName /* عقد مختلط — الاحتياطى مقصود */ ||r.username||'لم يُسجَّل'),dt(r.openedAt),dt(r.openedAt),dt(r.closedAt)]},stats:function(){return {}}});

 live('pos-merge',{rpc:'rpc_pos_invoices_list',args:function(q,pg){return {p_terminal_id:null,p_shift_id:null,p_from:null,p_to:null,p_payment_method:null,p_page:pg||1,p_size:20}},
  cols:[['الاسم',160],['قيد الإغلاق',150],['التاريخ',120],['الحالة',120],['العميل',170],['الدمج بناءً على',160]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.saleNumber||'لم يُسجَّل')+'</bdi>','<bdi dir="ltr">'+esc(r.mergeNumber||r.shiftNo||'لم يُسجَّل')+'</bdi>',dt(r.saleDate),st(r.docStatus),esc(r.customerName||'لم يُسجَّل'),'<bdi dir="ltr">'+esc(r.mergedIntoSaleNumber||'لم يُسجَّل')+'</bdi>']},stats:function(){return {}}});

 live('crm-team',{rpc:'rpc_sales_teams_list',args:function(q,pg){return {p_search:q||null,p_include_inactive:true,p_page:pg||1,p_size:20}},
  cols:[['المعرف',150],['الاسم',190],['الدور',150],['البريد الإلكتروني',170],['الحالة',110]],
  map:function(r){return [id8(r.id),esc(r.name||'لم يُسجَّل'),esc(r.leader_name||'لم يُسجَّل'),'لم يُسجَّل',yn(r.active)]},stats:function(){return {}}});

 live('transfers',{rpc:'rpc_hr_transfers_list',args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20,p_from:null,p_to:null,p_employee_id:null,p_department_id:null,p_status:null}},
  cols:[['المعرف',150],['الموظف',170],['من قسم',160],['إلى قسم',160],['تاريخ السريان',130],['الحالة',110]],
  map:function(r){return [id8(r.id),esc(r.employeeName||'لم يُسجَّل'),esc(r.fromDepartmentName||'لم يُسجَّل'),esc(r.toDepartmentName||'لم يُسجَّل'),dt(r.effectiveDate),st(r.status)]},stats:function(){return {}}});

 live('promotions',{rpc:'rpc_hr_promotions_list',args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20,p_from:null,p_to:null,p_employee_id:null,p_department_id:null,p_status:null}},
  cols:[['المعرف',150],['الموظف',170],['من مسمى',160],['إلى مسمى',160],['تاريخ السريان',130],['الحالة',110]],
  map:function(r){return [id8(r.id),esc(r.employeeName||'لم يُسجَّل'),esc(r.fromGradeName||'لم يُسجَّل'),esc(r.toGradeName||'لم يُسجَّل'),dt(r.effectiveDate),st(r.status)]},stats:function(){return {}}});

 live('exits',{rpc:'rpc_hr_eos_list',args:function(q){return {p_search:q||null,p_status:null}},
  cols:[['المعرف',150],['الموظف',170],['نوع الإنهاء',150],['آخر يوم عمل',130],['الحالة',110]],
  map:function(r){return [id8(r.id),esc(r.employeeName||'لم يُسجَّل'),'لم يُسجَّل',dt(r.settlementDate),st(r.status)]},stats:function(){return {}}});

 live('appraisals',{rpc:'rpc_hr_appraisals_list',args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20,p_from:null,p_to:null,p_employee_id:null,p_department_id:null,p_status:null}},
  cols:[['المعرف',150],['الموظف',170],['الفترة',180],['الدرجة',110],['الحالة',110]],
  map:function(r){
   var f=r.periodFrom,t=r.periodTo,per;
   if(f&&t)per=(String(f).slice(0,10)+' — '+String(t).slice(0,10));
   else if(f)per='من '+String(f).slice(0,10);
   else if(t)per='إلى '+String(t).slice(0,10);
   else per='بدون فترة';
   var stt=(r.status&&String(r.status).trim())?st(r.status):'بدون حالة';
   return [id8(r.id),esc(r.employeeName||'بدون اسم'),per,(r.score==null?'بدون درجة':num(r.score)),stt]},stats:function(){return {}}});

 live('applicants',{rpc:'rpc_hr_applicants_list',args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20,p_from:null,p_to:null,p_department_id:null,p_status:null}},
  cols:[['المعرف',150],['الاسم',180],['الوظيفة',160],['القسم',150],['الحالة',110]],
  map:function(r){return [id8(r.id),esc(r.name||'لم يُسجَّل'),esc(r.position||'لم يُسجَّل'),esc(r.departmentName||'لم يُسجَّل'),st(r.status)]},stats:function(){return {}}});

 live('offers',{rpc:'rpc_hr_offers_list',args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20,p_from:null,p_to:null,p_department_id:null,p_status:null}},
  cols:[['المعرف',150],['المتقدم',180],['الوظيفة',160],['الراتب المعروض',140],['تاريخ العرض',130],['الحالة',110]],
  map:function(r){return [id8(r.id),esc(r.applicantName||'لم يُسجَّل'),esc(r.position||'لم يُسجَّل'),mny(r.salary),dt(r.offerDate),st(r.status)]},stats:function(){return {}}});
})();

;

(function(){
 if(window.__l520)return; window.__l520=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function dt(v){if(!v)return 'لم يُسجَّل';return '<bdi dir="ltr">'+String(v).slice(0,10)+'</bdi>'}
 function mny(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function num(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US')}
 var SL={draft:'مسودة',posted:'مرحّل',approved:'معتمد',cancelled:'ملغى',canceled:'ملغى',void:'ملغى',voided:'ملغى',pending:'قيد الانتظار'};
 function st(v){return esc(SL[String(v||'')]||v||'لم يُسجَّل')}
 function live(k,c){try{if(!LIVE[k])LIVE[k]=c}catch(e){try{window.__swallow&&window.__swallow('L18190',e)}catch(_){}}}

 function pick2(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]]!=null&&o[ks[i]]!=='')return o[ks[i]]}return null}
 live('credit-notes',{rpc:'rpc_credit_notes_list',
  args:function(q,pg){return {p_search:q||null,p_from:null,p_to:null,p_customer_id:null,p_include_voided:true,p_page:pg||1,p_size:20}},
  cols:[['رقم الإشعار',180],['العميل',180],['الفاتورة الأصلية',170],['الحالة',120],['التاريخ',130],['المبلغ',130]],
  /* v1224: القايمة كانت بتعرض invoice_number (INV-...) فى خانة «رقم الفاتورة»، ورقم الإشعار
     الحقيقى doc_no (CRN-...) مكانش بيظهر خالص، فالضغط كان بيدوّر برقم الفاتورة فى جدول
     الإشعارات فميلاقيش حاجة. دلوقتى العمود الأول doc_no، والفاتورة الأصلية فى عمودها. */
  map:function(r){return ['<bdi dir="ltr">'+esc(r.doc_no||r.invoice_number||'لم يُسجَّل')+'</bdi>',esc(r.customer_name||'لم يُسجَّل'),'<bdi dir="ltr">'+esc(r.invoice_number||'لم يُسجَّل')+'</bdi>',st(r.status),dt(r.note_date),mny(pick2(r,['total','amount','note_total','grand_total']))]},
  stats:function(t){return {}}});

 live('employee-grades',{rpc:'rpc_hr_grades_list',
  args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
  cols:[['المعرف',150],['درجة موظف',200],['هيكل الراتب الافتراضي',190],['الراتب الأساسي الافتراضي',190]],
  map:function(r){return ['<bdi dir="ltr">'+esc(r.code||'لم يُسجَّل')+'</bdi>',esc(r.name||'لم يُسجَّل'),'لم يُسجَّل','لم يُسجَّل']},
  stats:function(t){return {}}});

 live('stock-alerts',{rpc:'rpc_reorder_report',
  args:function(q,pg){return {p_include_all:false,p_limit:20,p_offset:((pg||1)-1)*20}},
  cols:[['الصنف',210],['الكود',120],['الرصيد',100],['الحد الأدنى',110],['النقص',100],['المورد',170]],
  map:function(r){
   var nm=(r.productName||'')+(r.variantCode?(' · '+r.variantCode):'');
   var kind=(Number(r.shortfall||0)>0)?'نقص':'عند الحد';
   return [esc(nm||'بدون اسم'),esc(r.productCode||r.variantCode||'—'),num(r.quantity),num(r.reorderPoint),esc(kind==='نقص'?num(r.shortfall):'—'),esc(r.supplierName||'بدون مورد')];
  },
  stats:function(t){return {}}});
})();

;

/* v477: مصنّف واحد لرقم الحساب — تستخدمه نافذة أوامر الدفع وشاشة المستفيد، بدل قاعدتين */
window.__acct=function(v){
var d=String(v==null?'':v).replace(/[\s\-]/g,'');
if(!d)return {kind:'empty',d:''};
if(/^\d+$/.test(d))return (d.length<8)?{kind:'short',d:d}:{kind:'local',d:d};
return {kind:'iban',d:d,raw:String(v==null?'':v)};
};

;

/* v480: معالج ربط المتجر بخطواته الخمس + قايمة المتاجر من integration_stores */
(function(){
var B=window.__b2||{}; var P2=B.P2, crumbs=B.crumbs;
if(typeof P2!=='function')return;
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(window.toast)window.toast(m);else alert(m)}catch(e){try{window.__swallow&&window.__swallow('L18234',e)}catch(_){}}}
function rpc(n,a){return SB.rpc(n,a||{})}
var ST={step:1,p:'EasyOrders',apiKey:'',secret:'',settings:null,store:null,pm:[],sync:null,err:'',busy:false};
var STEPS=['المنصة','بيانات الاعتماد','الافتراضيات','المزامنة','تأكيد'];
function stepper(){return '<div class="stepper" style="margin:16px auto;max-width:520px;justify-content:center">'+STEPS.map(function(x,i){return '<span class="'+(i+1===ST.step?'on':(i+1<ST.step?'done':''))+'" style="flex:none"><i>'+(i+1<ST.step?'✓':(i+1))+'</i>'+x+'</span>'}).join('')+'</div>'}
function errBox(){return ST.err?('<div id="slErr" style="color:#dc2626;font-size:12.5px;margin-top:10px">'+esc(ST.err)+'</div>'):'<div id="slErr" style="color:#dc2626;font-size:12.5px;margin-top:10px"></div>'}
function body(){
 if(ST.step===1){
  return '<h4 style="border:0;margin-top:10px">اختر منصة التجارة الإلكترونية</h4><div class="plat" id="plat"><button data-sl="plat" data-p="EasyOrders"><i>✓</i><span class="lg" style="color:#2563eb">EasyOrders</span><b>EasyOrders</b><small>EasyOrders API</small></button></div>'+errBox();
 }
 if(ST.step===2){
  return '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:16px;margin-top:14px">'
  +'<div class="card sec" style="background:#fafafc"><h4 style="border:0;margin-bottom:10px">تعليمات الإعداد</h4><p class="mut" style="font-size:12.5px;line-height:1.9">هات مفتاح الـAPI من لوحة إيزي أوردرز ← الإعدادات ← التكاملات. السيكرت اختيارى بس من غيره الأحداث الجاية من المتجر هتترفض.</p></div>'
  +'<div class="card sec"><div class="field2"><label>مفتاح API *</label><input class="ctl" type="password" autocomplete="new-password" id="slKey" dir="ltr" value="'+esc(ST.apiKey)+'" autocomplete="off"></div>'
  +'<div class="field2"><label>سيكرت الويبهوك</label><input class="ctl" type="password" autocomplete="new-password" id="slSecret" dir="ltr" value="'+esc(ST.secret)+'" autocomplete="off"></div>'
  +'<div class="mut" style="font-size:11.5px;margin-top:6px">الاتنين بيتسجلوا فى إعدادات آمنة على السيرفر ومش بيظهروا تانى بعد الحفظ.</div></div></div>'+errBox();
 }
 if(ST.step===3){
  var s=ST.settings||{};
  var pmOpts=(ST.pm||[]).map(function(m){var n=m.name||m.id;return '<option value="'+esc(n)+'"'+(String(s.paymentMethod||'')===String(n)?' selected':'')+'>'+esc(n)+'</option>'}).join('');
  var sel=(s.paymentMethod&&!(ST.pm||[]).some(function(m){return String(m.name)===String(s.paymentMethod)}))?('<option value="'+esc(s.paymentMethod)+'" selected>'+esc(s.paymentMethod)+'</option>'):'';
  function pick(opts,cur,def){var v=String(cur||def);var extra=(opts.indexOf(v)<0)?('<option value="'+esc(v)+'" selected>'+esc(v)+'</option>'):'';return extra+opts.map(function(o){return '<option value="'+esc(o)+'"'+(v===o?' selected':'')+'>'+esc(o)+'</option>'}).join('')}
  var stSel=pick(['variant','online_warehouse'],s.stockSource,'variant');
  var saSel=pick(['أونلاين','محل'],s.saleSource,'أونلاين');
  return '<div class="card sec" style="margin-top:14px"><h4 style="border:0;margin-bottom:10px">افتراضيات المزامنة</h4>'
  +'<div class="cols" style="--n:2">'
  +'<div class="field2"><label>مصدر المخزون (stockSource)</label><select class="ctl" id="slStock">'+stSel+'</select></div>'
  +'<div class="field2"><label>مصدر البيعة (saleSource)</label><select class="ctl" id="slSale">'+saSel+'</select></div>'
  +'<div class="field2"><label>طريقة الدفع (paymentMethod)</label><select class="ctl" id="slPay">'+sel+pmOpts+'</select></div>'
  +'<div class="field2"><label>حالات بتتبعت للمتجر (pushStatuses)</label><input class="ctl" id="slPush" dir="ltr" placeholder="shipped,canceled" value="'+esc(s.pushStatuses||'')+'"></div>'
  +'</div>'
  +'<div class="field2" style="margin-top:8px"><label><input type="checkbox" id="slAuto" '+(String(s.autoConfirm)==='true'?'checked':'')+'> تأكيد الطلبات تلقائيًا (autoConfirm)</label></div>'
  +'<div class="mut" style="font-size:11.5px;margin-top:8px">القيم دى هى اللى متسجلة دلوقتى على السيرفر. غيّر اللى محتاجه وسيبه زى ما هو لو مش متأكد.</div></div>'+errBox();
 }
 if(ST.step===4){
  var r=ST.sync;
  return '<div class="card sec" style="margin-top:14px"><h4 style="border:0;margin-bottom:10px">المزامنة</h4>'
  +'<p class="mut" style="font-size:12.5px;margin-bottom:10px">جرّب مزامنة المخزون دلوقتى للتأكد إن الربط شغال قبل ما تخلّص.</p>'
  +'<button class="b p" type="button" data-sl="sync">زامن المخزون دلوقتى</button>'
  +(r?('<div class="card sec" style="margin-top:10px;background:#fafafc"><div style="font-size:12px">'+esc(typeof r==='object'?Object.keys(r).map(function(k){return k+': '+String(r[k])}).join(' · '):String(r))+'</div></div>'):'')
  +'</div>'+errBox();
 }
 if(ST.step===5){
  var st=ST.store||{}; var c=st.counts||{}; var bl=st.blockers||[];
  return '<div class="card sec" style="margin-top:14px"><h4 style="border:0;margin-bottom:10px">ملخص الربط</h4>'
  +'<div class="kv"><span>المنصة</span><b>'+esc(st.provider||'easy-orders')+'</b></div>'
  +'<div class="kv"><span>حالة التكامل</span><b>'+(st.isActive?'مفعّل':'مقفول')+'</b></div>'
  +'<div class="kv"><span>مفتاح الـAPI</span><b>'+(st.apiKeySet?'مسجّل':'مش مسجّل')+'</b></div>'
  +'<div class="kv"><span>سيكرت الويبهوك</span><b>'+esc(String(st.webhookSecretCount!=null?st.webhookSecretCount:'لم يُسجَّل'))+'</b></div>'
  +'<div class="kv"><span>أصناف مربوطة</span><b>'+esc(String(c.linked!=null?c.linked:'لم يُسجَّل'))+' من '+esc(String(c.variantsActive!=null?c.variantsActive:'لم يُسجَّل'))+'</b></div>'
  +'<div class="kv"><span>آخر مزامنة</span><b>'+esc(st.lastPullAt?String(st.lastPullAt):'لم يُسجَّل')+'</b></div>'
  +(bl.length?('<div style="margin-top:10px"><b style="font-size:12.5px">عوائق لسه موجودة ('+bl.length+')</b>'+bl.map(function(b){return '<div class="mut" style="font-size:12px;margin-top:4px">• '+esc(b.title||b.code)+'</div>'}).join('')+'</div>'):'<div style="margin-top:10px;color:#16a34a;font-size:12.5px">مفيش عوائق</div>')
  +'</div>'+errBox();
 }
 return '';
}
function draw(){
 var b=document.getElementById('slbody'); if(b)b.innerHTML=body();
 var s=document.getElementById('slst'); if(s)s.innerHTML=stepper();
 var p=document.getElementById('slprev'), n=document.getElementById('slnext');
 if(p)p.disabled=(ST.step===1);
 if(n)n.textContent=(ST.step===5?'إنهاء':'التالي');
}
function loadStore(){
 rpc('rpc_eo_store_get',{}).then(function(s){ST.store=s||{};ST.settings=(s&&s.settings)||{};draw()}).catch(function(e){ST.err='مقدرناش نجيب حالة المتجر: '+(e&&(e.message||e.details)||'');draw()});
 rpc('rpc_payment_methods_list',{}).then(function(r){ST.pm=(r&&(r.rows||r))||[];draw()}).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
}
function next(){
 ST.err='';
 if(ST.step===1){ if(!ST.p){ST.err='اختار المنصة الأول';draw();return} ST.step=2; draw(); return; }
 if(ST.step===2){
  var k=(document.getElementById('slKey')||{}).value||''; var sc=(document.getElementById('slSecret')||{}).value||'';
  ST.apiKey=k; ST.secret=sc;
  if(!k.trim()){ST.err='مفتاح الـAPI مطلوب';draw();return}
  if(ST.busy)return; ST.busy=true;
  rpc('rpc_eo_connect',{p_api_key:k.trim(),p_webhook_secret:(sc.trim()||null)}).then(function(){
    ST.busy=false; ST.apiKey='';ST.secret=''; ST.step=3; loadStore(); draw();
  }).catch(function(e){ST.busy=false;ST.err='مقدرناش نوصّل المتجر: '+((e&&(e.message||e.details||e.hint))||'خطأ غير معروف');draw()});
  return;
 }
 if(ST.step===3){
  var s={};
  var st=(document.getElementById('slStock')||{}).value||''; if(st.trim())s.stockSource=st.trim();
  var sa=(document.getElementById('slSale')||{}).value||''; if(sa.trim())s.saleSource=sa.trim();
  var pa=(document.getElementById('slPay')||{}).value||''; if(pa.trim())s.paymentMethod=pa.trim();
  var pu=(document.getElementById('slPush')||{}).value||''; if(pu.trim())s.pushStatuses=pu.trim();
  var ac=document.getElementById('slAuto'); if(ac)s.autoConfirm=!!ac.checked;
  if(!Object.keys(s).length){ST.err='مفيش حاجة تتغير';draw();return}
  if(ST.busy)return; ST.busy=true;
  rpc('rpc_eo_settings_save',{p_settings:s}).then(function(){ST.busy=false;ST.step=4;draw()})
  .catch(function(e){ST.busy=false;ST.err='مقدرناش نحفظ الإعدادات: '+((e&&(e.message||e.details||e.hint))||'خطأ غير معروف');draw()});
  return;
 }
 if(ST.step===4){ ST.step=5; loadStore(); draw(); return; }
 if(ST.step===5){ try{openRoute('stores')}catch(e){try{window.__swallow&&window.__swallow('L18328',e)}catch(_){}} return; }
}
document.addEventListener('click',function(ev){
 var t=ev.target; if(!t||!t.closest)return;
 var pl=t.closest('[data-sl="plat"]');
 if(pl){ev.preventDefault();ST.p=pl.getAttribute('data-p');ST.err='';draw();return}
 if(t.closest('[data-sl="next"]')){ev.preventDefault();next();return}
 if(t.closest('[data-sl="prev"]')){ev.preventDefault();ST.err='';ST.step=Math.max(1,ST.step-1);draw();return}
 if(t.closest('[data-sl="sync"]')){ev.preventDefault();
   if(ST.busy)return; ST.busy=true;
   rpc('rpc_eo_sync_now',{p_kind:'stock'}).then(function(r){ST.busy=false;ST.sync=r||{};ST.err='';draw()})
   .catch(function(e){ST.busy=false;ST.err='المزامنة فشلت: '+((e&&(e.message||e.details))||'خطأ');draw()});
   return}
},true);
P2('store-link','ربط متجر',function(){
 ST={step:1,p:'EasyOrders',apiKey:'',secret:'',settings:null,store:null,pm:[],sync:null,err:'',busy:false};
 setTimeout(function(){loadStore()},80);
 return '<div class="card sec" style="width:min(900px,100%);margin:0 auto"><div class="phead"><span></span><h3 style="font-size:16px">ربط متجر إلكتروني</h3><button class="b g" data-go="stores" type="button">إلغاء</button></div>'
 +'<div id="slst">'+stepper()+'</div><div id="slbody">'+body()+'</div>'
 +'<div style="display:flex;justify-content:space-between;margin-top:16px;max-width:520px;margin-left:auto;margin-right:auto"><button class="b" type="button" id="slprev" data-sl="prev">السابق</button><button class="b p" type="button" id="slnext" data-sl="next">التالي</button></div></div>';
},{back:'stores',crumb:crumbs(['لوحة الدمج','stores'],'ربط متجر')});

/* قايمة المتاجر من integration_stores */
var LS={rows:null,err:''};
function storeRows(){return (LS.rows||[])}
function storesHtml(){
 if(LS.err)return '<div style="color:#dc2626;font-size:12.5px">تعذّر تحميل المتاجر: '+esc(LS.err)+'</div>';
 if(LS.rows===null)return '<div class="mut">بيتم التحميل…</div>';
 if(!storeRows().length)return '<div class="empty2" style="padding:30px 20px"><span class="chip violet" style="width:52px;height:52px;border-radius:14px">🔌</span><b style="font-size:13px">لا توجد متاجر مرتبطة</b><p style="max-width:380px;margin:4px auto 0">لم تقم بربط أي متجر إلكتروني بعد. اربط متجرك الآن لتبدأ مزامنة منتجاتك وطلباتك بسلاسة.</p></div>';
 return '<div class="tw"><table style="min-width:640px"><thead><tr><th>الاسم</th><th>المنصة</th><th>الحالة</th><th>آخر مزامنة</th><th></th></tr></thead><tbody>'
  +storeRows().map(function(r){
    return '<tr><td>'+esc(r.name||'لم يُسجَّل')+'</td><td dir="ltr">'+esc(r.provider||'لم يُسجَّل')+'</td>'
    +'<td>'+(r.is_active?'مفعّل':'مقفول')+'</td>'
    +'<td dir="ltr">'+esc(r.last_pull_at?String(r.last_pull_at):'لم يُسجَّل')+'</td>'
    +'<td><button class="b g" type="button" data-stdisc="'+esc(r.id)+'" data-stname="'+esc(r.name||'')+'">فصل</button></td></tr>';
  }).join('')+'</tbody></table></div>';
}
function loadStores(){
 SB.table('integration_stores','select=id,name,provider,is_active,last_pull_at,eo_store_id&order=created_at.asc').then(function(r){LS.rows=Array.isArray(r)?r:[];LS.err='';paintStores()})
 .catch(function(e){LS.err=String((e&&(e.message||e.details))||e).slice(0,120);paintStores()});
}
function paintStores(){var b=document.getElementById('storesBody');if(b)b.innerHTML=storesHtml()}
document.addEventListener('click',function(ev){
 var t=ev.target; if(!t||!t.closest)return;
 var d=t.closest('[data-stdisc]');
 if(!d)return;
 ev.preventDefault();ev.stopPropagation();
 var id=d.getAttribute('data-stdisc'), nm=d.getAttribute('data-stname')||'';
 try{modal('فصل الربط عن «'+nm+'»','<p style="margin-bottom:8px">هيتشال مفتاح الـAPI والـwebhook secret وروابط الأصناف، والمزامنة تقف.</p><p style="margin-bottom:10px">للتأكيد اكتب كلمة <bdi dir="ltr"><b>DISCONNECT</b></bdi> تحت بالحرف الكبير.</p><div class="field2"><label>كلمة التأكيد</label><input class="ctl" id="stDiscWord" placeholder="DISCONNECT" autocomplete="off" dir="ltr"></div>','تأكيد الفصل')}catch(e){return}
 var ov=document.querySelector('.over'); if(!ov)return;
 ov.addEventListener('click',function(ev2){
  var b2=ev2.target.closest&&ev2.target.closest('[data-ok]'); if(!b2)return;
  var w=((document.getElementById('stDiscWord')||{}).value||'').trim();
  rpc('rpc_eo_disconnect',{p_confirm:w}).then(function(r){try{ov.remove()}catch(e){try{window.__swallow&&window.__swallow('L18381',e)}catch(_){}};say(r&&r.already?'التكامل مش مربوط أصلاً':'التكامل اتفصل');loadStores()})
  .catch(function(e){var m=(e&&(e.message||e.details||e.hint))||'';say(m||'مقدرناش نفصل الربط')});
 },true);
},true);
P2('stores','تكامل المتاجر الإلكترونية',function(){
 setTimeout(loadStores,80);
 return '<div class="phead"><div class="ptitle"><div><h2 style="font-size:20px">تكامل المتاجر الإلكترونية</h2><small>إدارة مزامنة المنتجات والطلبات مع المتاجر الخارجية.</small></div></div><button class="b p" data-go="store-link" type="button">ربط متجر جديد</button></div>'
 +'<h3 style="border-bottom:1px solid var(--line);padding-bottom:8px">متاجر التجارة الإلكترونية</h3><div id="storesBody">'+storesHtml()+'</div>';
},{crumb:crumbs(['لوحة الدمج'])});
})();

;

/* v482b: قيود اليومية على rpc_journals_list بدل الصفوف المكتوبة بالإيد */
(function(){
var B=window.__b2||{}; var P2=B.P2, crumbs=B.crumbs;
if(typeof P2!=='function')return;
var J={rows:null,total:null,err:''};
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
var ST={draft:'مسودة',approved:'معتمد',cancelled:'ملغي',canceled:'ملغي',posted:'مرحّل'};
function body(){
 if(J.err)return '<div style="color:#dc2626;font-size:12.5px">تعذّر تحميل القيود: '+esc(J.err)+'</div>';
 if(J.rows===null)return '<div class="mut">بيتم التحميل…</div>';
 if(!J.rows.length)return (window.__emptyText?window.__emptyText('filter'):'مفيش قيود يومية مسجلة.');
 return '<div class="tw"><table style="min-width:820px"><thead><tr><th>رقم القيد</th><th>النوع</th><th>التاريخ</th><th>البيان</th><th>سطور</th><th>مدين</th><th>دائن</th><th>الحالة</th></tr></thead><tbody>'
  +J.rows.map(function(r){
   return '<tr><td dir="ltr">'+esc(r.number||'لم يُسجَّل')+'</td>'
   +'<td>'+esc(r.source||'لم يُسجَّل')+'</td>'
   +'<td dir="ltr">'+esc(r.date||'لم يُسجَّل')+'</td>'
   +'<td>'+esc(r.description||r.reference||'لم يُسجَّل')+'</td>'
   +'<td dir="ltr" style="text-align:end">'+esc(r.linesCount!=null?String(r.linesCount):'لم يُسجَّل')+'</td>'
   +'<td dir="ltr" style="text-align:end">'+money(r.totalDebit)+'</td>'
   +'<td dir="ltr" style="text-align:end">'+money(r.totalCredit)+'</td>'
   +'<td>'+esc(ST[String(r.status||'')]||r.status||'لم يُسجَّل')+'</td></tr>';
  }).join('')+'</tbody></table></div>';
}
function paint(){
 var a=document.getElementById('jeCount'); if(a)a.textContent=(J.total!=null?String(J.total):'لم يُسجَّل');
 var b=document.getElementById('jeBody'); if(b)b.innerHTML=body();
}
function load(){
 SB.rpc('rpc_journals_list',{}).then(function(r){
  var rows=Array.isArray(r)?r:((r&&r.rows)||[]);
  J.rows=rows; J.total=(r&&r.total!=null)?r.total:rows.length; J.err=''; paint();
 }).catch(function(e){J.rows=[];J.err=String((e&&(e.message||e.details))||e).slice(0,140);paint()});
}
/* v1130: كود ميت اتشال */
document.addEventListener('click',function(ev){
 var t=ev.target;if(!t||!t.closest)return;
 if(t.closest('#jeReload')){ev.preventDefault();load();}
},true);
})();

;

/* v484: أربع شاشات قوايم على RPC حقيقى (كانت بتعرض صفر للأبد) */
(function(){
var B=window.__b2||{}; var P2=B.P2, crumbs=B.crumbs;
if(typeof P2!=='function')return;
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function num(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function card(t,v,c){return '<div class="card kpi"><span>'+esc(t)+'</span><b'+(c?' style="color:'+c+'"':'')+'>'+esc(v)+'</b></div>'}
function tbl(cols,rows,emptyMsg){
 if(!rows.length)return '<div class="empty2" style="padding:30px 20px"><b style="font-size:13px">لا توجد سجلات</b><p style="max-width:380px;margin:4px auto 0">'+esc(emptyMsg||'مفيش سجلات مسجلة.')+'</p></div>';
 return '<div class="tw" style="overflow-x:auto"><table style="min-width:'+(cols.length*105)+'px"><thead><tr>'+cols.map(function(c){return '<th>'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>'
  +rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>';
}
function page(o){
 return '<div class="phead"><div class="ptitle"><div><h2 style="font-size:20px">'+esc(o.title)+'</h2><small>'+o.sub+'</small></div></div><div class="acts" style="margin:0">'+o.actions+'</div></div>'
  +'<div id="'+o.statsId+'">'+o.stats+'</div><div class="card sec" style="margin-top:12px"><div id="'+o.bodyId+'">'+o.body+'</div></div>';
}
var JST={draft:'مسودة',approved:'معتمد',cancelled:'ملغي',canceled:'ملغي',posted:'مرحّل'};

/* ===== المستودعات ===== */
var WH={rows:null,total:null,err:''};
function whBody(){
 if(WH.err)return '<div style="color:#dc2626;font-size:12.5px">تعذّر تحميل المستودعات: '+esc(WH.err)+'</div>';
 if(WH.rows===null)return '<div class="mut">بيتم التحميل…</div>';
 /* v1669: شيلنا عمودى «النوع» و«الفرع» — rpc_add_warehouse مابتقبلهمش (٤ معاملات بس)،
    فكان الفورم بيعرض/الجدول بيورى حاجة مش بتتحفظ. الكود بيتولّد في القاعدة، فمعروض للقراءة بس. */
 return tbl(['الكود (تلقائي)','الاسم','قيمة المخزون','أصناف','الحالة','إجراء'],WH.rows.map(function(r){
  return ['<bdi dir="ltr">'+esc(r.code||'لم يُسجَّل')+'</bdi>',
   esc(r.name||'لم يُسجَّل')+(r.isDefaultOnline?' <span class="chip green" style="font-size:10px">افتراضى أونلاين</span>':''),
   '<bdi dir="ltr">'+num(r.stockValue)+'</bdi>',
   '<bdi dir="ltr">'+esc(r.variantsCount!=null?String(r.variantsCount):'لم يُسجَّل')+'</bdi>',
   r.isActive?'<span style="color:#16a34a">نشط</span>':'<span style="color:#dc2626">معطّل</span>',
   (r.id?('<button type="button" data-whstop="'+esc(r.id)+'" data-whact="'+(r.isActive?'off':'on')+'" style="font-size:11px;padding:2px 8px;border:1px solid #e5e7eb;background:#f9fafb;color:#374151;border-radius:8px;cursor:pointer">'+(r.isActive?'إيقاف':'تفعيل')+'</button>'):'')];
 }),'مفيش مستودعات مسجلة.');
}
function whStatsHtml(){
 if(WH.rows===null)return '';
 var rows=WH.rows||[]; var act=rows.filter(function(r){return r.isActive===true}).length;
 return '<div class="grid g3">'+card('إجمالي المستودعات',String(WH.total!=null?WH.total:rows.length))
  +card('مستودعات نشطة',String(act),'#16a34a')+card('معطلة',String(rows.length-act),(rows.length-act)?'#dc2626':'')+'</div>';
}
function whPaint(){var a=document.getElementById('whStats');if(a)a.innerHTML=whStatsHtml();var b=document.getElementById('whBody');if(b)b.innerHTML=whBody()}
/* v1732 (عيب 40): القايمة كانت بتنادي rpc_warehouses_list من غير p_page/p_size، فالرد بيرجع صفحة
   ناقصة (7 من 10) — فالمخزن الجديد ما بيظهرش خالص والعدّاد بيقول 7. بنطلب الصفحة كاملة. */
function whLoad(){SB.rpc('rpc_warehouses_list',{p_page:1,p_search:null,p_size:200}).then(function(r){var rows=Array.isArray(r)?r:((r&&r.rows)||[]);WH.rows=rows;WH.total=(r&&r.total!=null)?r.total:rows.length;WH.err='';whPaint()}).catch(function(e){WH.rows=[];WH.err=String((e&&(e.message||e.details))||e).slice(0,140);whPaint()})}
P2('warehouses','المستودعات',function(){
 WH={rows:null,total:null,err:''}; setTimeout(whLoad,60);
 return page({title:'المستودعات',sub:'المخازن والفروع وقيمة المخزون فى كل واحد.',actions:'<button class="b g" type="button" id="whReload">تحديث</button><button class="b p" type="button" data-go="warehouse-new">مستودع جديد</button>',statsId:'whStats',bodyId:'whBody',stats:'',body:'<div class="mut">بيتم التحميل…</div>'});
},{crumb:crumbs(['المخزون'],'المستودعات')});

/* ===== قيود اليومية ===== */
var JE={rows:null,total:null,err:''};
function jeBody(){
 if(JE.err)return '<div style="color:#dc2626;font-size:12.5px">تعذّر تحميل القيود: '+esc(JE.err)+'</div>';
 if(JE.rows===null)return '<div class="mut">بيتم التحميل…</div>';
 return tbl(['رقم القيد','النوع','التاريخ','البيان','سطور','مدين','دائن','الحالة','إجراءات'],JE.rows.map(function(r){
  return ['<bdi dir="ltr">'+esc(r.number||'لم يُسجَّل')+'</bdi>',esc(r.source||'لم يُسجَّل'),
   '<bdi dir="ltr">'+esc(r.date||'لم يُسجَّل')+'</bdi>',esc(r.description||r.reference||'لم يُسجَّل'),
   '<bdi dir="ltr">'+esc(r.linesCount!=null?String(r.linesCount):'لم يُسجَّل')+'</bdi>',
   '<bdi dir="ltr">'+num(r.totalDebit)+'</bdi>','<bdi dir="ltr">'+num(r.totalCredit)+'</bdi>',
   esc(JST[String(r.status||'')]||r.status||'لم يُسجَّل'),(function(){
    /* v1510: الإلغاء بس على قيد معتمد مش ملغي ومش قيد عكس. */
    var _st=String(r.status||''),_src=String(r.source||'');
    var _can=!!r.id&&!(_st==='cancelled'||_st==='canceled')&&_src!=='void';
    var _info=r.cancelReason?('<div class="mut" style="font-size:11px;margin-top:3px">السبب: '+esc(String(r.cancelReason))+(r.reversalNumber?(' · قيد العكس: '+esc(String(r.reversalNumber))):'')+'</div>'):'';
    if(!_can)return '<span class="mut">—</span>'+_info;
    return '<button class="b sq g" type="button" data-jevoid="'+esc(String(r.id))+'" data-jeno="'+esc(String(r.number||''))+'" style="font-size:11px;padding:2px 8px">إلغاء</button>'+_info;
   })()];
 }),(window.__emptyText?window.__emptyText('filter'):'مفيش قيود يومية مسجلة.'));
}
function jePaint(){var c=document.getElementById('jeCount');if(c)c.textContent=(JE.total!=null?String(JE.total):'لم يُسجَّل');var b=document.getElementById('jeBody');if(b)b.innerHTML=jeBody()}
function jeLoad(){var _f=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
 var _args={p_page:1,p_size:200,p_search:_f('jeSearch')||null,p_from:_f('jeFrom')||null,p_to:_f('jeTo')||null,p_source:_f('jeSource')||null};
 SB.rpc('rpc_journals_list',_args).then(function(r){var rows=Array.isArray(r)?r:((r&&r.rows)||[]);JE.rows=rows;JE.total=(r&&r.total!=null)?r.total:rows.length;JE.err='';jePaint()}).catch(function(e){JE.rows=[];JE.err=String((e&&(e.message||e.details))||e).slice(0,140);jePaint()})}
/* v1510: إلغاء قيد يومية — سبب إلزامى + تأكيد + نص القاعدة بالحرف + تحديث الصف بدون reload */
document.addEventListener('click',function(e){
 var t=e.target; if(!t||!t.closest)return;
 if(String(typeof ROUTE!=='undefined'?ROUTE:'')!=='journal-entries')return;
 var b=t.closest('[data-jevoid]'); if(!b)return;
 e.preventDefault(); e.stopPropagation();
 var _id=b.getAttribute('data-jevoid')||'', _no=b.getAttribute('data-jeno')||'';
 if(!_id)return;
 if(!window.__void1510){ try{toast('أداة الإلغاء لسه مالحقتش تحمّل — جرّب تانى')}catch(_){} return }
 window.__void1510.open({kind:'journal',id:_id,no:_no,onDone:function(res){
  var rows=JE.rows||[];
  for(var i=0;i<rows.length;i++){
   if(String(rows[i].id)===String(_id)){
    rows[i].status='cancelled';
    rows[i].cancelReason=String((res&&res.cancel_reason)||'');
    rows[i].reversalNumber=String((res&&res.reversal_number)||'');
    break;
   }
  }
  jePaint();
  try{toast('اتلغى القيد '+(_no||'')+(res&&res.reversal_number?(' · قيد العكس '+res.reversal_number):''))}catch(_){}
 }});
},true);
P2('journal-entries','قيود اليومية',function(){
 JE={rows:null,total:null,err:''}; setTimeout(jeLoad,60);
 setTimeout(function(){ try{
  var host=document.getElementById('jeBody'); if(!host||document.getElementById('jeFilters'))return;
  var bar=document.createElement('div'); bar.id='jeFilters';
  bar.className='card sec'; bar.style.cssText='padding:10px;margin-bottom:10px';
  bar.innerHTML='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">'
   +'<div class="field2" style="flex:1 1 130px;margin:0"><label style="font-size:11.5px">من تاريخ</label><input class="ctl" type="date" id="jeFrom" dir="ltr"></div>'
   +'<div class="field2" style="flex:1 1 130px;margin:0"><label style="font-size:11.5px">إلى تاريخ</label><input class="ctl" type="date" id="jeTo" dir="ltr"></div>'
   +'<div class="field2" style="flex:1 1 140px;margin:0"><label style="font-size:11.5px">بحث</label><input class="ctl" id="jeSearch" placeholder="رقم القيد أو الوصف"></div>'
   +'<div class="field2" style="flex:1 1 120px;margin:0"><label style="font-size:11.5px">المصدر</label><input class="ctl" id="jeSource" placeholder="sales_invoice …" dir="ltr"></div>'
   +'<button class="b p" type="button" id="jeApply">تطبيق الفلتر</button>'
   +'<button class="b g" type="button" id="jeClear">مسح</button></div>';
  host.parentNode.insertBefore(bar, host);
  document.getElementById('jeApply').addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();jeLoad()},true);
  document.getElementById('jeClear').addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();
   ['jeFrom','jeTo','jeSearch','jeSource'].forEach(function(i){var e=document.getElementById(i);if(e)e.value=''});jeLoad()},true);
 }catch(e){ console.warn('[v1412] filters',e) } },300);
 return page({title:'قيود اليومية',sub:'إجمالي القيود: <b id="jeCount">…</b>',actions:'<button class="b g" type="button" id="jeReload">تحديث</button><button class="b p" type="button" data-go="journal-new">قيد يومية جديد</button>',statsId:'jeSt',bodyId:'jeBody',stats:'',body:'<div class="mut">بيتم التحميل…</div>'});
},{crumb:crumbs(['قيود اليومية'])});

/* ===== عهد الموظفين ===== */
var EC={rows:null,err:''};
function ecBody(){
 if(EC.err)return '<div style="color:#dc2626;font-size:12.5px">تعذّر تحميل العهد: '+esc(EC.err)+'</div>';
 if(EC.rows===null)return '<div class="mut">بيتم التحميل…</div>';
 var k=EC.rows[0]?Object.keys(EC.rows[0]):[];
 if(!k.length)return tbl(['لا بيانات'],[],'مفيش عهد مسجلة.');
 return tbl(k,EC.rows.map(function(r){return k.map(function(c){return '<bdi dir="ltr">'+esc(r[c]==null?'لم يُسجَّل':r[c])+'</bdi>'})}),'مفيش عهد مسجلة.');
}
function ecPaint(){var b=document.getElementById('ecBody');if(b)b.innerHTML=ecBody()}
function ecLoad(){SB.rpc('rpc_employee_custody_list',{}).then(function(r){var rows=Array.isArray(r)?r:((r&&r.rows)||[]);EC.rows=rows;EC.err='';ecPaint()}).catch(function(e){EC.rows=[];EC.err=String((e&&(e.message||e.details))||e).slice(0,140);ecPaint()})}
P2('employee-custody','عهد الموظفين',function(){
 EC={rows:null,err:''}; setTimeout(ecLoad,60);
 return page({title:'عهد الموظفين',sub:'العهد والمسوّاة والمطالب بها.',actions:'<button class="b g" type="button" id="ecReload">تحديث</button>',statsId:'ecSt',bodyId:'ecBody',stats:'',body:'<div class="mut">بيتم التحميل…</div>'});
},{crumb:crumbs(['عهد الموظفين'])});

/* ===== المسميات الوظيفية ===== */
var JT={rows:null,err:''};
function jtBody(){
 if(JT.err)return '<div style="color:#dc2626;font-size:12.5px">تعذّر تحميل المسميات: '+esc(JT.err)+'</div>';
 if(JT.rows===null)return '<div class="mut">بيتم التحميل…</div>';
 var k=JT.rows[0]?Object.keys(JT.rows[0]):[];
 if(!k.length)return tbl(['لا بيانات'],[],'مفيش مسميات وظيفية مسجلة.');
 return tbl(k,JT.rows.map(function(r){return k.map(function(c){return '<bdi dir="ltr">'+esc(r[c]==null?'لم يُسجَّل':r[c])+'</bdi>'})}),'مفيش مسميات وظيفية مسجلة.');
}
function jtPaint(){var b=document.getElementById('jtBody');if(b)b.innerHTML=jtBody()}
function jtLoad(){SB.rpc('rpc_job_titles_list',{}).then(function(r){var rows=Array.isArray(r)?r:((r&&r.rows)||[]);JT.rows=rows;JT.err='';jtPaint()}).catch(function(e){JT.rows=[];JT.err=String((e&&(e.message||e.details))||e).slice(0,140);jtPaint()})}
P2('job-titles','المسميات الوظيفية',function(){
 JT={rows:null,err:''}; setTimeout(jtLoad,60);
 return page({title:'المسميات الوظيفية',sub:'مسميات الوظائف المتاحة.',actions:'<button class="b g" type="button" id="jtReload">تحديث</button><button class="b p" type="button" data-go="jobtitle-new">مسمى وظيفي جديد</button>',statsId:'jtSt',bodyId:'jtBody',stats:'',body:'<div class="mut">بيتم التحميل…</div>'});
},{crumb:crumbs(['المسميات الوظيفية'])});

document.addEventListener('click',function(ev){
 var t=ev.target;if(!t||!t.closest)return;
 var _wb=t.closest('[data-whstop]');
 if(_wb){
  ev.preventDefault();ev.stopPropagation();
  var _wid=_wb.getAttribute('data-whstop')||''; if(!_wid)return;
  var _woff=_wb.getAttribute('data-whact')!=='on';
  var _wmsg=_woff?'إيقاف المستودع ده؟ هيختفي من اختيارات المستودعات، والسجلات القديمة تفضل زي ما هي.':'تفعيل المستودع ده تاني؟';
  function _wsay(m){try{if(typeof toast==='function')toast(m);else console.log('[v863]',m)}catch(e){console.warn('[v863] say',e)}}
  if(typeof window.__cfm!=='function'){_wsay('أداة التأكيد لسه مالحقتش تحمّل — جرّب تاني');return}
  window.__cfm(_wmsg,function(){
   _wb.disabled=true;
   SB.rpc('rpc_set_warehouse_active',{p_id:_wid,p_active:!_woff}).then(function(res){
    var o=(Array.isArray(res)?res[0]:res)||{};
    if(o&&o.ok===false){_wb.disabled=false;_wsay('القاعدة رفضت: '+String(o.message||o.error||'مرفوض'));return}
    _wsay(_woff?'اتوقف المستودع':'اتفعّل المستودع');
    try{whLoad()}catch(e){console.warn('[v863] reload',e)}
   }).catch(function(e){_wb.disabled=false;_wsay('مش قادر أغيّر حالة المستودع: '+String((e&&(e.message||e.details))||'مرفوض'))});
  });
  return;
 }
 if(t.closest('#whReload')){ev.preventDefault();whLoad();return}
 if(t.closest('#jeReload')){ev.preventDefault();jeLoad();return}
 if(t.closest('#ecReload')){ev.preventDefault();ecLoad();return}
 if(t.closest('#jtReload')){ev.preventDefault();jtLoad();return}
},true);
})();

;

/* v485: أوامر الشراء على rpc_purchase_orders_list (كانت بتعرض صفر رغم وجود 6 أوامر) */
(function(){
var B=window.__b2||{}; var P2=B.P2, crumbs=B.crumbs;
if(typeof P2!=='function')return;
var P={rows:null,total:null,err:''}; var F={q:'',st:'',from:'',to:''};
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function num(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
var DS={draft:'مسودة',posted:'مرحّل',approved:'معتمد',cancelled:'ملغي',canceled:'ملغي',void:'ملغي',closed:'مكتمل',partial:'جزئى'};
function body(){
 if(P.err)return '<div style="color:#dc2626;font-size:12.5px">تعذّر تحميل أوامر الشراء: '+esc(P.err)+'</div>';
 if(P.rows===null)return '<div class="mut">بيتم التحميل…</div>';
 if(!P.rows.length)return '<div class="empty2" style="padding:30px 20px"><b style="font-size:13px">لا توجد سجلات</b><p style="max-width:380px;margin:4px auto 0">'+(filtered()?'مفيش أوامر مطابقة للفلتر. جرّب توسيع التاريخ أو امسح الفلتر.':'مفيش أوامر شراء مسجلة.')+'</p></div>';
 return '<div class="tw"><table style="min-width:980px"><thead><tr><th>رقم الأمر</th><th>المورد</th><th>الحالة</th><th>التاريخ</th><th>الصافي</th><th>الضريبة</th><th>الإجمالي</th><th>المدفوع</th><th>المتبقي</th><th>% مستلم</th><th>حالة الدفع</th></tr></thead><tbody>'
  +P.rows.map(function(r){
    var q=Number(r.qty_total||0), rec=Number(r.received_qty||0);
    var pct=q>0?Math.round(rec/q*100)+'%':'لم يُسجَّل';
    return '<tr><td><bdi dir="ltr">'+esc(r.order_number||'لم يُسجَّل')+'</bdi></td>'
     +'<td>'+esc(r.supplier_name||'لم يُسجَّل')+'</td>'
     +'<td>'+esc(DS[String(r.doc_status||'')]||r.doc_status||'لم يُسجَّل')+'</td>'
     +'<td><bdi dir="ltr">'+esc(r.order_date?String(r.order_date).slice(0,10):'لم يُسجَّل')+'</bdi></td>'
     +'<td><bdi dir="ltr">'+num(r.total_net)+'</bdi></td>'
     +'<td><bdi dir="ltr">'+num(r.total_tax)+'</bdi></td>'
     +'<td><bdi dir="ltr" style="font-weight:600">'+num(r.total!=null?r.total:r.total_base)+'</bdi></td>'
     +'<td><bdi dir="ltr">'+num(r.amount_paid)+'</bdi></td>'
     +'<td><bdi dir="ltr">'+num(r.remaining)+'</bdi></td>'
     +'<td><bdi dir="ltr">'+esc(pct)+'</bdi></td>'
     +'<td>'+esc(r.payment_status||'لم يُسجَّل')+'</td></tr>';
  }).join('')+'</tbody></table></div>';
}
function paint(){var c=document.getElementById('poCount');if(c)c.textContent=(P.total!=null?String(P.total):'لم يُسجَّل');var b=document.getElementById('poBody');if(b)b.innerHTML=body()}
function readF(){var _g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};F.q=_g('poF2Q');F.st=_g('poF2St');F.from=_g('poF2From');F.to=_g('poF2To')}
function filtered(){return !!(F.q||F.st||F.from||F.to)}
function load(){SB.rpc('rpc_purchase_orders_list',{p_search:F.q||null,p_supplier_id:null,p_doc_status:F.st||null,p_from:F.from||null,p_to:F.to||null,p_page:1,p_size:100}).then(function(r){var rows=Array.isArray(r)?r:((r&&r.rows)||[]);P.rows=rows;P.total=(r&&r.total!=null)?r.total:rows.length;P.err='';paint()}).catch(function(e){P.rows=[];P.err=String((e&&(e.message||e.details))||e).slice(0,140);paint()})}
P2('purchase-orders','أوامر الشراء',function(){
 P={rows:null,total:null,err:''}; setTimeout(load,60);
 return '<div class="phead"><div class="ptitle"><div><h2 style="font-size:20px">أوامر الشراء</h2><small>إجمالي الأوامر: <b id="poCount">…</b></small></div></div>'
  +'<div class="acts" style="margin:0"><button class="b g" type="button" id="poReload2">تحديث</button><button class="b p" type="button" data-go="purchase-orders/new">أمر شراء جديد</button></div></div>'
  +'<div class="card sec" style="padding:10px;margin-bottom:10px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">'
  +'<div class="field2" style="flex:1 1 130px;margin:0"><label style="font-size:11.5px">من تاريخ</label><input class="ctl" type="date" id="poF2From" dir="ltr"></div>'
  +'<div class="field2" style="flex:1 1 130px;margin:0"><label style="font-size:11.5px">إلى تاريخ</label><input class="ctl" type="date" id="poF2To" dir="ltr"></div>'
  +'<div class="field2" style="flex:1 1 140px;margin:0"><label style="font-size:11.5px">بحث</label><input class="ctl" id="poF2Q" placeholder="رقم الأمر أو المورد"></div>'
  +'<div class="field2" style="flex:1 1 120px;margin:0"><label style="font-size:11.5px">الحالة</label><select class="ctl" id="poF2St"><option value="">الكل</option>'+['draft','posted','approved','closed','cancelled'].map(function(k){return '<option value="'+k+'">'+(DS[k]||k)+'</option>'}).join('')+'</select></div>'
  +'<button class="b p" type="button" id="poF2Apply">تطبيق الفلتر</button>'
  +'<button class="b g" type="button" id="poF2Clear">مسح</button></div></div>'
  +'<div class="card sec"><div id="poBody">'+body()+'</div></div>';
},{crumb:crumbs(['المشتريات'],'أوامر الشراء')});
document.addEventListener('click',function(ev){
 var t=ev.target;if(!t||!t.closest)return;
 if(t.closest('#poReload2')){ev.preventDefault();load();return}
 if(t.closest('#poF2Apply')){ev.preventDefault();ev.stopPropagation();readF();load();return}
 if(t.closest('#poF2Clear')){ev.preventDefault();ev.stopPropagation();F={q:'',st:'',from:'',to:''};['poF2From','poF2To','poF2Q'].forEach(function(i){var e=document.getElementById(i);if(e)e.value=''});var _s=document.getElementById('poF2St');if(_s)_s.value='';load();return}
},true);
})();

;

/* v489: شكل شاشة البيع — شبكة ٤ أعمدة · كارت صنف بحرف ولون · سلة على الجانب · عميل جديد · حاجز الآجل */
(function(){
if(window.__pos489)return; window.__pos489=1;
var UOM={};
function css(){
 if(document.getElementById('pos489css'))return;
 var st=document.createElement('style'); st.id='pos489css';
 st.textContent=[
  /* v1195: العمود التانى (330px) كان بيفضل موجود على أى عرض، وكارت السلة كان بيفرضه
     (grid-column:2) فيتعمل عمود ضمنى ويبقى العمود الأول صفر — كل عنصر ينزل لكلمة فى سطر. */
  '#screen div[data-form]{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-items:start}',
  '@media (min-width:1100px){#screen div[data-form]{grid-template-columns:minmax(0,1fr) minmax(500px,0.95fr)}}',
  '#screen div[data-form]>.phead,#posShiftBar,.bar2,#posOut{grid-column:1/-1}',
  '.posgridcard{grid-column:1;min-width:0}',
  '.poscartcard{grid-column:1;min-width:0}',
  '@media (min-width:1100px){.poscartcard{grid-column:2;position:sticky;top:8px;align-self:start}}',
  '#posGrid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important;padding:8px 0!important}',
  '#posGrid .pcard{min-height:168px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;padding:8px 6px!important;border:1px solid var(--line);border-radius:var(--r);background:var(--card);position:relative;cursor:pointer}',
  '#posGrid .pcard:hover{border-color:var(--pri);box-shadow:0 2px 10px rgba(15,23,42,.08)}',
  '#posGrid .pcard .stock{position:absolute;top:8px;inset-inline-start:8px;font-size:10.5px;padding:1px 6px;border-radius:999px;background:#eef2ff;color:#3730a3}',
  '#posGrid .pcard .pic{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;margin-top:10px}',
  '#posGrid .pcard .pic.pt1{background:var(--t1bg);color:var(--t1)}',
  '#posGrid .pcard .pic.pt2{background:var(--t2bg);color:var(--t2)}',
  '#posGrid .pcard .pic.pt3{background:var(--t3bg);color:var(--t3)}',
  '#posGrid .pcard .pic.pt4{background:var(--t4bg);color:var(--t4)}',
  '#posGrid .pcard .pic.pt5{background:var(--t5bg);color:var(--t5)}',
  '#posGrid .pcard>span:nth-of-type(3){font-size:11.5px;line-height:1.4;font-weight:600;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:32px}',
  '#posGrid .pcard>b{font-size:12px;color:var(--ink)}',
  '#posGrid .pcard small.mut{font-size:9.5px;line-height:1.35;text-align:center;direction:ltr}',
  '.poscartcard .tw table{min-width:0!important}',
  '#posCustAdd{white-space:nowrap}',
  '.pos489bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:2px 0 8px}',
  '.pos489bar .lbl{font-size:12px;color:#475569}',
  '#posPayMethodWrap{background:#f8fafc;border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:8px 0!important}',
  '#posPayMethodWrap label{font-size:12px;font-weight:600;color:#334155;display:block;margin-bottom:4px}',
  '#posPayMethod{font-weight:600}',
  '#pos489err{color:#b91c1c;font-size:12.5px;margin-top:6px;min-height:16px}'
 ].join('\n');
 document.head.appendChild(st);
}
function hue(s){var h=0; for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))%360} return h}
function tile(card){
 var nm=(card.querySelector('span:nth-of-type(3)')||{}).textContent||'';
 var t=card.querySelector('.pic'); if(!t)return;
 if(t.getAttribute('data-tile')==='1')return;
 var h=hue(nm.trim()||'x');
 t.setAttribute('data-tile','1');
 t.style.background='';
 t.style.color='';
 t.className='pic pt'+(1+(h%5));
 t.innerHTML='';
 t.textContent=(nm.trim().charAt(0)||'•');
}
function uomOf(code){return UOM[String(code||'').trim()]||''}
function paint(){
 if(typeof ROUTE==='undefined'||ROUTE!=='pos-screen')return;
 css();
 var g=document.getElementById('posGrid');
 if(g){
  var card=g.closest('.card'); if(card)card.classList.add('posgridcard');
  [].slice.call(g.querySelectorAll('.pcard')).forEach(function(c){
   tile(c);
   var sm=c.querySelector('small.mut');
   if(sm&&sm.getAttribute('data-uom')!=='1'){
    var code=String(sm.textContent||'').replace(/^.*·\s*/,'').trim();
    var u=String(uomOf(code)||'').trim();
    if(u){sm.textContent='المتاح · '+code+' · '+u; sm.setAttribute('data-uom','1')}
    else if(sm.textContent.replace(/\s*·\s*$/,'')!==sm.textContent){sm.textContent=sm.textContent.replace(/\s*·\s*$/,'')}
   }
  });
 }
 var tb=document.getElementById('posCart');
 if(tb){var cc=tb.closest('.card'); if(cc)cc.classList.add('poscartcard')}
 var pay=document.getElementById('posPay');
 if(pay&&!document.getElementById('pos489err')){
  var d=document.createElement('div'); d.id='pos489err';
  if(pay.parentNode&&pay.parentNode.parentNode)pay.parentNode.parentNode.insertBefore(d,pay.parentNode);
 }
 var sel=document.getElementById('posCust');
 if(sel&&!document.getElementById('posCustAdd')){
  var b=document.createElement('button');
  b.type='button'; b.id='posCustAdd'; b.className='b g';
  b.textContent='+ عميل جديد';
  b.style.marginTop='6px';
  b.addEventListener('click',custModal);
  (sel.parentNode||sel).appendChild(b);
 }
}
function loadUom(){
 SB.rpc('rpc_pos_products_list',{p_search:null,p_barcode:null,p_category_code:null,p_warehouse_id:window.__uuidOrNull(window.__posWh),p_terminal_id:null,p_page:1,p_size:200})
 .then(function(r){
  var rows=Array.isArray(r)?r:((r&&(r.rows||r.data))||[]);
  rows.forEach(function(p){var c=String(p.variantCode||p.productCode||'').trim(); if(c)UOM[c]=p.uom||''});
  paint();
 }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
}
function err(t){var e=document.getElementById('pos489err'); if(e)e.textContent=t||'';}
function custModal(){
 if(document.getElementById('pos489modal'))return;
 var ov=document.createElement('div');
 ov.className='over'; ov.id='pos489modal';
 ov.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:9999';
 ov.innerHTML='<div style="background:#fff;border-radius:14px;padding:18px;width:min(420px,92vw);direction:rtl">'+
  '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:15px">عميل جديد</b><button type="button" class="b sq g" id="pos489x">×</button></div>'+
  '<div class="field2" style="margin-bottom:10px"><label>اسم العميل *</label><input class="ctl" id="pos489name" placeholder="اسم العميل"></div>'+
  '<div class="field2" style="margin-bottom:10px"><label>رقم الموبايل (اختيارى — فاضى = بيعة نقدية)</label><input class="ctl" id="pos489phone" inputmode="tel" placeholder="01xxxxxxxxx"></div>'+
  '<div class="field2" style="margin-bottom:10px"><label>العنوان (اختيارى)</label><input class="ctl" id="pos489addr" placeholder="العنوان"></div>'+
  '<div id="pos489merr" style="color:#b91c1c;font-size:12.5px;min-height:16px"></div>'+
  '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px"><button type="button" class="b g" id="pos489cancel">إلغاء</button><button type="button" class="b p" id="pos489save">حفظ العميل</button></div>'+
  '</div>';
 document.body.appendChild(ov);
 function close(){try{ov.remove()}catch(e){try{window.__swallow&&window.__swallow('L18757',e)}catch(_){}}}
 ov.querySelector('#pos489x').addEventListener('click',close);
 ov.querySelector('#pos489cancel').addEventListener('click',close);
 ov.querySelector('#pos489save').addEventListener('click',function(){
  var n=(document.getElementById('pos489name').value||'').trim();
  var ph=(document.getElementById('pos489phone').value||'').trim();
  var ad=(document.getElementById('pos489addr').value||'').trim();
  var me=document.getElementById('pos489merr');
  if(!n){me.textContent='اسم العميل مطلوب';return}
  /* v1462: القاعدة بترفض p_phone = '' («تليفون العميل مطلوب») وعمود customers.phone عليه UNIQUE.
     فلو الرقم فاضى: مفيش عميل خالص — البيعة بتكمل نقدية بـ p_customer_id = null. الاسم بيضيع، وده مقصود. */
  if(!ph){
   var sel0=document.getElementById('posCust');
   if(sel0){ try{ sel0.value=''; sel0.dispatchEvent(new Event('change',{bubbles:true})) }catch(e){} }
   close(); err('');
   /* v1466: إغلاق صامت ممنوع — تأكيد ظاهر على شاشة البيع إن البيعة هتتم نقدية بلا عميل */
   try{ console.log('[v1470] cash-sale-branch',{name:n,phone:''}); window.__v1466cashBranch={name:n,at:Date.now()} }catch(_e){}
   try{ if(window.__v1466cashNote)window.__v1466cashNote() }catch(e){ try{console.error('[v1470] cashNote-call',e)}catch(_e){} }
   return;
  }
  var bt=this; bt.disabled=true; bt.textContent='بيتحفظ…';
  SB.rpc('rpc_add_customer',{p_name:n,p_phone:ph,p_address:ad||null,p_credit_limit:null,p_price_list_id:null})
  .then(function(){
   return SB.rpc('rpc_customers_list',{p_search:n,p_page:1,p_size:50});
  }).then(function(res){
   var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
   var hit=rows.filter(function(r){return String(r.name||'').trim()===n})[0]||rows[0];
   var sel=document.getElementById('posCust');
   if(hit&&sel){
    if(![].slice.call(sel.options).some(function(o){return o.value===hit.id})){
     var o=document.createElement('option'); o.value=hit.id; o.textContent=hit.name; sel.appendChild(o);
    }
    sel.value=hit.id; sel.dispatchEvent(new Event('change',{bubbles:true}));
   }
   close(); err('');
   try{toast('تمت إضافة العميل: '+n)}catch(e){try{window.__swallow&&window.__swallow('L18782',e)}catch(_){}}
  }).catch(function(e){
   bt.disabled=false; bt.textContent='حفظ العميل';
   var _m='مش قادر أحفظ العميل: '+String((e&&(e.message||e.details||e.hint))||e||'');
   try{ if(me)me.textContent=_m }catch(_e){}
   /* v1470: نفس النص على السطح العام كمان — مفيش خطأ بيختفى */
   try{ if(window.__errShow)window.__errShow(_m,e,'rpc_add_customer') }catch(_e){}
  });
 });
}
function isCredit(){
 var sel=document.getElementById('posPayMethod');
 if(!sel)return false;
 var o=sel.options[sel.selectedIndex];
 return !!(o&&/آجل/.test(o.textContent||''));
}
document.addEventListener('click',function(ev){
 var b=ev.target&&ev.target.closest?ev.target.closest('#posPay'):null;
 if(!b)return;
 var sel=document.getElementById('posCust');
 var hasCust=!!(sel&&String(sel.value||'').trim());
 if(isCredit()&&!hasCust){
  ev.preventDefault(); ev.stopPropagation();
  err('الفاتورة الآجلة لازم يكون عليها عميل. اختار عميل من القايمة أو ضيف عميل جديد.');
  try{toast('اختار عميل قبل البيع الآجل')}catch(e){try{window.__swallow&&window.__swallow('L18803',e)}catch(_){}}
  return;
 }
 err('');
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__pos489w){
 window.openRoute=function(r){var ret=_o.apply(this,arguments); if(r==='pos-screen'){setTimeout(function(){paint();loadUom()},250);setTimeout(paint,900);setTimeout(paint,1800)} return ret};
 try{_o.__pos489w=1}catch(e){try{window.__swallow&&window.__swallow('L18811',e)}catch(_){}}
}
setInterval(function(){try{paint()}catch(e){try{window.__swallow&&window.__swallow('L18813',e)}catch(_){}}},1500);
})();

;

/* v491: «مستفيد جديد» جوه أمر الدفع — مودال فوق المستند، مش تنقّل */
(function(){
if(window.__ben491)return; window.__ben491=1;
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
Object.assign(ICONS,{
 eye:'<path d="M2.4 12S6 5.9 12 5.9 21.6 12 21.6 12 18 18.1 12 18.1 2.4 12 2.4 12Z"/><circle cx="12" cy="12" r="2.8"/>',
 'eye-off':'<path d="M4 4l16 16"/><path d="M9.8 5.9A10.9 10.9 0 0 1 12 5.9c6 0 9.6 6.1 9.6 6.1a18 18 0 0 1-3.4 4"/><path d="M6.6 7.3A18.2 18.2 0 0 0 2.4 12S6 18.1 12 18.1a10 10 0 0 0 4-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
 lock:'<rect x="4.6" y="10.4" width="14.8" height="9.6" rx="2.6"/><path d="M8.1 10.4V7.7a3.9 3.9 0 0 1 7.8 0v2.7"/>',
 mail:'<rect x="3" y="5.6" width="18" height="12.8" rx="2.6"/><path d="m3.7 6.8 8.3 5.9 8.3-5.9"/>',
 user:'<circle cx="12" cy="8.2" r="3.3"/><path d="M5.2 19.4c.9-3 3.5-4.7 6.8-4.7s5.9 1.7 6.8 4.7"/>'
});
function say(t){try{toast(t)}catch(e){try{window.__swallow&&window.__swallow('L18821',e)}catch(_){}}}
function body(initName){
 return '<div class="cols" style="--n:2">'+
 '<div class="field2"><label>اسم المستفيد *</label><input class="ctl" id="nbName" value="'+esc2(initName||'')+'"></div>'+
 '<div class="field2"><label>الهاتف</label><input class="ctl" id="nbPhone" dir="ltr"></div>'+
 '<div class="field2"><label>رقم الحساب / الآيبان</label><input class="ctl" id="nbAcc" dir="ltr"><div id="nbIbanMsg" style="font-size:11.5px;margin-top:2px"></div></div>'+
 '<div class="field2"><label>البنك</label><input class="ctl" id="nbBank"></div>'+
 '<div class="field2"><label>التصنيف</label><input class="ctl" id="nbCat" placeholder="اختيارى"></div>'+
 '<div class="field2"><label>الحالة</label><select class="ctl" id="nbActive"><option value="true" selected>نشط</option><option value="false">موقوف</option></select></div>'+
 '<div class="field2"><label>ملاحظات</label><input class="ctl" id="nbNotes"></div></div>'+
 '<div id="nbErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
}
function open(initName){
 if(!document.getElementById('poBen'))return false;
 if(document.getElementById('ben491ov'))return true;
 var ov=document.createElement('div');
 ov.id='ben491ov';
 ov.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:10000';
 ov.innerHTML='<div style="background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:18px;width:min(560px,94vw);direction:rtl;max-height:90vh;overflow:auto">'+
  '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:15px">مستفيد جديد</b><button type="button" class="b sq g" id="ben491x">&times;</button></div>'+
  body(initName)+
  '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button type="button" class="b g" id="ben491cancel">إلغاء</button><button type="button" class="b p" id="ben491save">حفظ</button></div>'+
  '</div>';
 document.body.appendChild(ov);
 ov.querySelector('#ben491x').addEventListener('click',function(){try{ov.remove()}catch(e){try{window.__swallow&&window.__swallow('L18845',e)}catch(_){}}});
 ov.querySelector('#ben491cancel').addEventListener('click',function(){try{ov.remove()}catch(e){try{window.__swallow&&window.__swallow('L18846',e)}catch(_){}}});
 ov.querySelector('#ben491save').addEventListener('click',function(){save(this,ov)});
 return true;
}
function g(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''}
function err(t){var e=document.getElementById('nbErr');if(e)e.textContent=t||''}
function save(btn,ov){
 err('');
 var name=g('nbName'), acc=g('nbAcc');
 if(!name){err('اكتب اسم المستفيد');return}
 var K=(window.__acct?window.__acct(acc):{kind:(acc?'iban':'empty'),d:String(acc||'')});
 if(K.kind==='short'){err('رقم الحساب قصير جدًا');return}
 if(btn){btn.disabled=true}
 var doSave=function(pay){
  SB.rpc('rpc_beneficiary_save',{p_id:null,p_name:name,p_phone:g('nbPhone')||null,p_account_number:(pay||null),
   p_bank_name:g('nbBank')||null,p_category:g('nbCat')||null,p_notes:g('nbNotes')||null,
   p_active:g('nbActive')!=='false'})
  .then(function(){return SB.rpc('rpc_beneficiaries_list',{})})
  .then(function(res){
   var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
   var hit=rows.filter(function(r){return String(r.name||'').trim()===name})[0]||null;
   var sel=document.getElementById('poBen');
   if(hit&&sel){
    if(![].slice.call(sel.options).some(function(o){return o.value===hit.id})){
     var o=document.createElement('option'); o.value=hit.id; o.setAttribute('data-name',hit.name||name); o.textContent=hit.name||name; sel.appendChild(o);
    }
    sel.value=hit.id; sel.dispatchEvent(new Event('change',{bubbles:true}));
    var p=document.getElementById('poParty'); if(p&&!String(p.value||'').trim()){p.value=hit.name||name}
   }
   try{ov.remove()}catch(e){try{window.__swallow&&window.__swallow('L18875',e)}catch(_){}}
   say('اتحفظ المستفيد '+name);
  }).catch(function(e){
   if(btn){btn.disabled=false}
   err('مقدرناش نحفظ: '+String((e&&(e.message||e.details||e.hint))||''));
  });
 };
 if(K.kind==='iban'){
  SB.rpc('rpc_iban_validate',{p_iban:K.d}).then(function(rr){
   var x=Array.isArray(rr)?rr[0]:rr; var ok=(x&&(x.valid===true||x.valid==='true'))===true;
   if(ok){doSave((x&&x.normalized)?String(x.normalized):K.d)}
   else{if(btn){btn.disabled=false} err((x&&x.reason)?x.reason:'رقم الآيبان غلط — راجع رقم التحقق (mod 97) والطول. المستفيد مااتحفظش.')}
  }).catch(function(){if(btn){btn.disabled=false} err('مش قادر أتحقق من رقم الآيبان دلوقتي. حاول تاني.')});
 } else { doSave(K.d||null) }
}
window.addEventListener('click',function(ev){
 if(typeof ROUTE==='undefined'||ROUTE!=='payment-orders')return;
 var t=ev.target; if(!t||!t.closest)return;
 if(!t.closest('#poBenNew'))return;
 ev.preventDefault(); ev.stopPropagation();
 var p=document.getElementById('poParty');
 var typed=p?String(p.value||'').trim():'';
 open(typed);
},true);
})();

;

/* v493: تحكم في عرض العمود بالسحب على الحد بين الأعمدة — قوايم وتقارير بس، مش شجرة الحسابات ومش الفورمات */
(function(){
if(window.__colw493)return; window.__colw493=1;
var ROUTES=['account-ledger','beneficiaries','cost-centers','job-opening','journal-entries','lots','opening-balances','payment-method','payment-orders','purchase-invoices','purchase-orders','report-leave-balance','report-sales','sales-path','sales-teams','stores','warehouses','quality','fx-settings','prj-settings','eo-store','receipt-view','statement-share'];
var MINW=40;
function tbl(){var sc=document.getElementById('screen');return sc?sc.querySelector('table'):null}
function host(t){return t.closest('.tw')||t.parentElement}
function rtl(t){try{return getComputedStyle(t).direction==='rtl'}catch(e){return true}}
function freeze(t){
 if(t.getAttribute('data-frozen')==='1')return;
 var ths=[].slice.call(t.querySelectorAll('thead th'));
 if(!ths.length)return;
 var ws=ths.map(function(th){return Math.round(th.getBoundingClientRect().width)});
 t.style.tableLayout='fixed';
 ths.forEach(function(th,i){th.style.width=ws[i]+'px'});
 t.setAttribute('data-frozen','1');
}
function handle(th,i,t){
 if(th.querySelector('.colw-h'))return;
 th.style.position='relative';
 var h=document.createElement('div');
 h.className='colw-h';
 h.style.cssText='position:absolute;top:0;bottom:0;width:7px;cursor:col-resize;z-index:3;'+(rtl(t)?'left:-3px;':'right:-3px;');
 h.addEventListener('mousedown',function(ev){
  ev.preventDefault(); ev.stopPropagation();
  freeze(t);
  var startX=ev.clientX, startW=th.getBoundingClientRect().width;
  var maxW=Math.max(MINW,host(t).clientWidth-20);
  var inv=rtl(t)?-1:1;
  function mv(e){
   var dx=(e.clientX-startX)*inv;
   var w=Math.max(MINW,Math.min(maxW,startW+dx));
   th.style.width=Math.round(w)+'px';
  }
  function up(){document.removeEventListener('mousemove',mv,true);document.removeEventListener('mouseup',up,true);document.body.style.cursor=''}
  document.addEventListener('mousemove',mv,true);
  document.addEventListener('mouseup',up,true);
  document.body.style.cursor='col-resize';
 },true);
 th.appendChild(h);
}
function paint(){
 if(typeof ROUTE==='undefined'||ROUTES.indexOf(ROUTE)<0)return;
 var t=tbl(); if(!t)return;
 var ths=[].slice.call(t.querySelectorAll('thead th'));
 if(ths.length<2)return;
 ths.forEach(function(th,i){if(i<ths.length-1)handle(th,i,t)});
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__colw493w){
 window.openRoute=function(r){var ret=_o.apply(this,arguments); if(ROUTES.indexOf(r)>=0){setTimeout(paint,200);setTimeout(paint,900);setTimeout(paint,1800)} return ret};
 try{_o.__colw493w=1}catch(e){try{window.__swallow&&window.__swallow('L18953',e)}catch(_){}}
}
setInterval(function(){try{paint()}catch(e){try{window.__swallow&&window.__swallow('L18955',e)}catch(_){}}},1500);
})();

;

/* v494: ربط «عرض سعر جديد» · «أمر بيع جديد» · «إذن تسليم جديد» بدوال الإنشاء الموجودة */
(function(){
if(window.__w494)return; window.__w494=1;
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(t){try{toast(t)}catch(e){try{window.__swallow&&window.__swallow('L18964',e)}catch(_){}}}
function ov(title,body,onSave){
 if(document.getElementById('w494ov'))return;
 var o=document.createElement('div'); o.id='w494ov';
 o.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:10000';
 o.innerHTML='<div style="background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:18px;width:min(680px,95vw);direction:rtl;max-height:92vh;overflow:auto">'+
  '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:15px">'+esc(title)+'</b><button type="button" class="b sq g" id="w494x">&times;</button></div>'+
  body+
  '<div id="w494err" style="color:#dc2626;font-size:12.5px;margin-top:8px;min-height:16px"></div>'+
  '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button type="button" class="b g" id="w494c">إلغاء</button><button type="button" class="b p" id="w494s">حفظ</button></div>'+
  '</div>';
 document.body.appendChild(o);
 o.querySelector('#w494x').onclick=function(){o.remove()};
 o.querySelector('#w494c').onclick=function(){o.remove()};
 o.querySelector('#w494s').onclick=function(){onSave(this,o)};
 return o;
}
function err(t){var e=document.getElementById('w494err'); if(e)e.textContent=t||''}
function f(id){var e=document.getElementById(id); return e?String(e.value==null?'':e.value).trim():''}
function num(id){var v=f(id).replace(/,/g,''); var n=Number(v); return (v!==''&&isFinite(n))?n:null}
function linesHtml(kind){
 var cols = kind==='q' ? [['الوصف','desc','text'],['الكمية','qty','num'],['السعر','price','num'],['خصم','disc','num']]
                      : [['كود الصنف','code','text'],['الكمية','qty','num'],['السعر','price','num']];
 return '<div class="tw" style="margin-top:6px"><table style="width:100%;min-width:420px"><thead><tr>'+cols.map(function(c){return '<th>'+c[0]+'</th>'}).join('')+'<th></th></tr></thead><tbody id="w494lines"></tbody></table></div>'+
 '<div style="margin-top:6px"><button type="button" class="b g" id="w494add">+ بند</button></div>';
}
function addLine(kind){
 var tb=document.getElementById('w494lines'); if(!tb)return;
 var cols = kind==='q' ? ['desc','qty','price','disc'] : ['code','qty','price'];
 var tr=document.createElement('tr');
 tr.setAttribute('data-ln','1');
 tr.innerHTML=cols.map(function(k){return '<td><input class="ctl" data-k="'+k+'" '+(k==='desc'||k==='code'?'':'inputmode="decimal"')+' style="min-width:70px"></td>'}).join('')+
  '<td><button type="button" class="b sq g" data-del="1">&times;</button></td>';
 tr.querySelector('[data-del]').onclick=function(){tr.remove()};
 tb.appendChild(tr);
}
function collect(kind){
 var out=[];
 [].slice.call(document.querySelectorAll('#w494lines tr[data-ln]')).forEach(function(tr){
  var g=function(k){var e=tr.querySelector('[data-k="'+k+'"]');return e?String(e.value||'').trim():''};
  if(kind==='q'){
   if(!g('desc'))return;
   out.push({description:g('desc'),qty:Number(g('qty')||1),price:Number(g('price')||0),discount:Number(g('disc')||0)});
  } else {
   if(!g('code'))return;
   var o={variant_code:g('code'),qty:Number(g('qty')||1)};
   var p=Number(g('price')); o.price=(isFinite(p)?p:0);
   out.push(o);
  }
 });
 return out;
}
function done(o,msg){try{o.remove()}catch(e){try{window.__swallow&&window.__swallow('L19016',e)}catch(_){}} say(msg)}
/* ١) عرض سعر */
window.__quotNew=function(host){
 if(!host)return;
 var fields='<div class="cols" style="--n:2">'
  +'<div class="field2"><label>نوع العرض *</label><select class="ctl" id="wqType"><option value="sales">بيع</option><option value="purchase">شراء</option></select></div>'
  +'<div class="field2"><label>اسم الطرف *</label><input class="ctl" id="wqName"></div>'
  +'<div class="field2"><label>تليفون الطرف</label><input class="ctl" id="wqPhone" dir="ltr"></div>'
  +'<div class="field2"><label>صلاحية العرض (أيام)</label><input class="ctl" id="wqDays" inputmode="numeric" value="7"></div>'
  +'<div class="field2"><label>خصم إجمالي</label><input class="ctl" id="wqDisc" inputmode="decimal" value="0"></div>'
  +'<div class="field2"><label>ملاحظات</label><input class="ctl" id="wqNotes"></div></div>';
 host.innerHTML='<div class="card sec" style="padding:14px">'+fields+linesHtml('q').replace('id="w494add"','id="wqAddPage"')
  +'<div class="mut" id="w494err" style="color:#b91c1c;min-height:18px;margin-top:8px"></div>'
  +'<div style="margin-top:10px"><button class="b p" type="button" id="wqSavePage">حفظ عرض السعر</button></div></div>';
 var ab=document.getElementById('wqAddPage');
 if(ab)ab.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();addLine('q')},true);
 addLine('q'); addLine('q');
 var sb=document.getElementById('wqSavePage');
 if(sb)sb.addEventListener('click',function(){
  var btn=this; err('');
  var name=f('wqName'); if(!name){err('اسم الطرف مطلوب');return}
  var items=collect('q'); if(!items.length){err('ضيف بند واحد على الأقل (وصف + كمية + سعر)');return}
  btn.disabled=true;
  SB.rpc('rpc_create_quotation',{p_quotation_type:f('wqType')||'sales',p_party_name:name,p_party_phone:f('wqPhone')||'',
   p_items:items,p_valid_days:num('wqDays'),p_discount:num('wqDisc')||0,p_notes:f('wqNotes')||''})
  .then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_create_quotation')}catch(_){}return}
   var row=(Array.isArray(r)?r[0]:r)||{};
   btn.disabled=false; say('اتعمل عرض السعر '+(row.doc_no||''));
   try{window.openRoute('quotations')}catch(e){}
  }).catch(function(e){btn.disabled=false;err('مقدرناش نحفظ: '+String((e&&(e.message||e.details||e.hint))||''))});
 });
};
function quotation(){
 var b='<div class="cols" style="--n:2">'+
 '<div class="field2"><label>نوع العرض *</label><select class="ctl" id="wqType"><option value="sales">بيع</option><option value="purchase">شراء</option></select></div>'+
 '<div class="field2"><label>اسم الطرف *</label><input class="ctl" id="wqName"></div>'+
 '<div class="field2"><label>تليفون الطرف</label><input class="ctl" id="wqPhone" dir="ltr"></div>'+
 '<div class="field2"><label>صلاحية العرض (أيام)</label><input class="ctl" id="wqDays" inputmode="numeric" value="7"></div>'+
 '<div class="field2"><label>خصم إجمالي</label><input class="ctl" id="wqDisc" inputmode="decimal" value="0"></div>'+
 '<div class="field2"><label>ملاحظات</label><input class="ctl" id="wqNotes"></div></div>'+linesHtml('q');
 ov('عرض سعر جديد',b,function(btn,o){
  err('');
  var name=f('wqName'); if(!name){err('اسم الطرف مطلوب');return}
  var items=collect('q'); if(!items.length){err('ضيف بند واحد على الأقل (وصف + كمية + سعر)');return}
  btn.disabled=true;
  SB.rpc('rpc_create_quotation',{p_quotation_type:f('wqType')||'sales',p_party_name:name,p_party_phone:f('wqPhone')||'',
   p_items:items,p_valid_days:num('wqDays'),p_discount:num('wqDisc')||0,p_notes:f('wqNotes')||''})
  .then(function(r){
   var row=(Array.isArray(r)?r[0]:r)||{};
   done(o,'اتعمل عرض السعر '+(row.doc_no||''));
   try{window.openRoute('quotations')}catch(e){try{window.__swallow&&window.__swallow('L19036',e)}catch(_){}}
  }).catch(function(e){btn.disabled=false;err('مقدرناش نحفظ: '+String((e&&(e.message||e.details||e.hint))||''))});
 });
 addLine('q'); addLine('q');
}
/* ٢) أمر بيع */
function salesOrder(){
 var b='<div class="cols" style="--n:2">'+
 '<div class="field2"><label>اسم العميل</label><input class="ctl" id="woName"></div>'+
 '<div class="field2"><label>تليفون العميل</label><input class="ctl" id="woPhone" dir="ltr"></div>'+
 '<div class="field2"><label>خصم</label><input class="ctl" id="woDisc" inputmode="decimal" value="0"></div>'+
 '<div class="field2"><label>عربون</label><input class="ctl" id="woDep" inputmode="decimal" value="0"></div>'+
 '<div class="field2"><label>ملاحظات</label><input class="ctl" id="woNotes"></div>'
 +'<div class="field2"><label>المخزن *</label><select class="ctl" id="woWh"><option value="">جاري التحميل…</option></select></div>'
 +'<div class="field2"><label>الخزنة (للعربون)</label><select class="ctl" id="woTre"><option value="">بدون</option></select></div></div>'+linesHtml('o');
 ov('أمر بيع جديد',b,function(btn,o){
  err('');
  var items=collect('o'); if(!items.length){err('ضيف بند واحد على الأقل (كود الصنف + كمية + سعر)');return}
  var dep=num('woDep')||0;
  var _wh=(document.getElementById('woWh')||{}).value||'';
  var _tr=(document.getElementById('woTre')||{}).value||null;
  if(!_wh){err('اختار المخزن — من غيره الحجز على المخزن مش بيتسجل');return}
  if(dep>0&&!_tr){err('العربون محتاج خزنة — اختار الخزنة أو سيب العربون صفر');return}
  btn.disabled=true;
  SB.rpc('rpc_sales_order_create',{p_items:items,p_customer_name:f('woName')||'',p_customer_phone:f('woPhone')||'',
   p_discount:num('woDisc')||0,p_deposit_amount:dep,p_treasury_account_id:_tr,p_warehouse_id:_wh,p_notes:f('woNotes')||''})
  .then(function(r){
   var d=(r&&typeof r==='object')?r:{};
   done(o,'اتعمل أمر البيع '+(d.order_number /* عقد مختلط — الاحتياطى مقصود */ ||d.orderNumber||d.doc_no||''));
   try{window.openRoute('orders')}catch(e){try{window.__swallow&&window.__swallow('L19060',e)}catch(_){}}
  }).catch(function(e){btn.disabled=false;err('مقدرناش نحفظ: '+String((e&&(e.message||e.details||e.hint))||''))});
 });
 addLine('o'); addLine('o');
}
/* ٣) إذن تسليم */
function deliveryNote(){
 var b='<div class="cols" style="--n:2">'+
 '<div class="field2"><label>اسم العميل</label><input class="ctl" id="wdName"></div>'+
 '<div class="field2"><label>تليفون العميل</label><input class="ctl" id="wdPhone" dir="ltr"></div>'+
 '<div class="field2"><label>العنوان</label><input class="ctl" id="wdAddr"></div>'+
 '<div class="field2"><label>ملاحظات</label><input class="ctl" id="wdNotes"></div></div>'+
 '<div class="note" style="margin-top:8px;font-size:12px">الإذن ده بيحرّك مخزون فعلي، مش معاينة.</div>'+linesHtml('o');
 ov('إذن تسليم جديد',b,function(btn,o){
  err('');
  var items=collect('o'); if(!items.length){err('ضيف بند واحد على الأقل (كود الصنف + كمية + سعر)');return}
  btn.disabled=true;
  SB.rpc('rpc_delivery_note_create',{p_customer_name:f('wdName')||'',p_customer_phone:f('wdPhone')||'',
   p_address:f('wdAddr')||'',p_items:items,p_notes:f('wdNotes')||''})
  .then(function(r){
   var d=(r&&typeof r==='object')?r:{};
   done(o,'اتعمل إذن التسليم '+(d.doc_no||d.note_number||d.number||''));
   try{window.openRoute('delivery-notes')}catch(e){try{window.__swallow&&window.__swallow('L19082',e)}catch(_){}}
  }).catch(function(e){btn.disabled=false;err('مقدرناش نحفظ: '+String((e&&(e.message||e.details||e.hint))||''))});
 });
 addLine('o'); addLine('o');
}
var MAP={'عرض سعر جديد':quotation,'أمر بيع جديد':salesOrder,'جديد':deliveryNote};
var ROUTEMAP={'quotations':'عرض سعر جديد','orders':'أمر بيع جديد','delivery-notes':'جديد'};
window.addEventListener('click',function(ev){
 if(typeof ROUTE==='undefined'||!ROUTEMAP[ROUTE])return;
 var t=ev.target; if(!t||!t.closest)return;
 var b=t.closest('button'); if(!b)return;
 if((b.textContent||'').trim()!==ROUTEMAP[ROUTE])return;
 ev.preventDefault(); ev.stopPropagation();
 MAP[ROUTEMAP[ROUTE]]();
},true);
document.addEventListener('click',function(ev){
 var a=ev.target&&ev.target.closest?ev.target.closest('#w494add'):null;
 if(!a)return; ev.preventDefault(); ev.stopPropagation();
 addLine(ROUTE==='quotations'?'q':'o');
},true);
})();

;

/* v495: زرار إظهار كلمة المرور في شاشة الدخول + «موظف» في تقويم الحضور على rpc_attendance_save */
(function(){
if(window.__v495)return; window.__v495=1;
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(t){try{toast(t)}catch(e){try{window.__swallow&&window.__swallow('L19110',e)}catch(_){}}}
/* ---- ١) زرار العين ---- */
function eye(){/* v880: اتشالت أيقونة العين خالص — مفيش إظهار/إخفاء لكلمة السر */}
/* ---- ٢) «موظف» في تقويم الحضور ---- */
function ov(title,body,onSave){
 if(document.getElementById('v495ov'))return;
 var o=document.createElement('div'); o.id='v495ov';
 o.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:10000';
 o.innerHTML='<div style="background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:18px;width:min(560px,94vw);direction:rtl;max-height:92vh;overflow:auto">'+
  '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b style="font-size:15px">'+esc(title)+'</b><button type="button" class="b sq g" id="v495x">&times;</button></div>'+
  body+'<div id="v495err" style="color:#dc2626;font-size:12.5px;margin-top:8px;min-height:16px"></div>'+
  '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button type="button" class="b g" id="v495c">إلغاء</button><button type="button" class="b p" id="v495s">حفظ</button></div></div>';
 document.body.appendChild(o);
 o.querySelector('#v495x').onclick=function(){o.remove()};
 o.querySelector('#v495c').onclick=function(){o.remove()};
 o.querySelector('#v495s').onclick=function(){onSave(this,o)};
 return o;
}
function f(id){var e=document.getElementById(id);return e?String(e.value==null?'':e.value).trim():''}
function err(t){var e=document.getElementById('v495err');if(e)e.textContent=t||''}
function today(){var d=new Date();var p=function(x){return (x<10?'0':'')+x};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function attendance(){
 var body='<div class="cols" style="--n:2">'+
 '<div class="field2"><label>الموظف *</label><select class="ctl" id="v495emp"><option value="">بيتم التحميل…</option></select></div>'+
 '<div class="field2"><label>التاريخ *</label><input class="ctl" type="date" id="v495date" value="'+today()+'"></div>'+
 '<div class="field2"><label>الحالة *</label><select class="ctl" id="v495st"><option value="حضور">حضور</option><option value="غياب">غياب</option><option value="إجازة">إجازة</option></select></div>'+
 '<div class="field2"><label>وقت الحضور</label><input class="ctl" type="time" id="v495in" value="09:00"></div>'+
 '<div class="field2"><label>وقت الانصراف</label><input class="ctl" type="time" id="v495out" value="17:00"></div>'+
 '<div class="field2"><label>ملاحظات</label><input class="ctl" id="v495notes"></div></div>';
 ov('تسجيل حضور موظف',body,function(btn,o){
  err('');
  var emp=f('v495emp'); if(!emp){err('اختار الموظف');return}
  var d=f('v495date'); if(!d){err('اختار التاريخ');return}
  var st=f('v495st'); if(!st){err('اختار الحالة');return}
  var pin=f('v495in'), pout=f('v495out');
  btn.disabled=true;
  var args={p_employee_id:emp,p_attendance_date:d,p_status:st,p_notes:f('v495notes')||null};
  if(pin)args.p_check_in=pin+':00'; if(pout)args.p_check_out=pout+':00';
  SB.rpc('rpc_attendance_save',args).then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_attendance_save')}catch(_){}return}
   var d2=(r&&typeof r==='object'&&!Array.isArray(r))?r:{};
   try{o.remove()}catch(e){try{window.__swallow&&window.__swallow('L19173',e)}catch(_){}}
   say('اتسجل الحضور'+(d2.id?'':''));
   try{window.openRoute('att-calendar')}catch(e){try{window.__swallow&&window.__swallow('L19175',e)}catch(_){}}
  }).catch(function(e){btn.disabled=false;err('مقدرناش نحفظ: '+String((e&&(e.message||e.details||e.hint))||''))});
 });
 SB.rpc('rpc_employees_list',{p_search:null,p_department_id:null,p_grade_id:null,p_status:null,p_page:1,p_size:200}).then(function(res){
  var rows=(res&&(res.rows||res.data))||[];
  var sel=document.getElementById('v495emp'); if(!sel)return;
  if(!rows.length){sel.innerHTML='<option value="">مفيش موظفين مسجلين</option>';return}
  sel.innerHTML='<option value="">اختار الموظف…</option>'+rows.map(function(x){
   return '<option value="'+esc(x.id)+'">'+esc(x.name||x.full_name||'')+'</option>';
  }).join('');
 }).catch(function(e){
  var sel=document.getElementById('v495emp');
  if(sel)sel.innerHTML='<option value="">مش قادر أجيب الموظفين</option>';
  err('مش قادر أجيب الموظفين: '+String((e&&(e.message||e.details))||''));
 });
}
window.addEventListener('click',function(ev){
 if(typeof ROUTE==='undefined'||ROUTE!=='att-calendar')return;
 var t=ev.target; if(!t||!t.closest)return;
 var b=t.closest('button'); if(!b)return;
 if((b.textContent||'').trim()!=='موظف')return;
 ev.preventDefault(); ev.stopPropagation();
 attendance();
},true);
})();

;

/* v496: تعبئة جداول عروض الأسعار وأوامر البيع وإذون التسليم من دوال القوايم الحقيقية */
(function(){
if(window.__l496)return; window.__l496=1;
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function dt(v){return v?String(v).slice(0,10):'لم يُسجَّل'}
var CFG={
 quotations:{rpc:'rpc_quotations_list',args:{p_quotation_type:'sales',p_status:null,p_search:null,p_page:1,p_size:200},key:'rows',map:function(r){
   return {'رقم':'doc_no','عرض':'doc_no','عميل':'party_name','طرف':'party_name','حالة':'status','تاريخ':'quotation_date','صالح':'valid_till','مبلغ':'total','إجمالي':'total'};}},
 orders:{rpc:'rpc_sales_orders_list',args:{p_status:null,p_limit:200,p_offset:0},key:'orders',map:function(r){
   return {'رقم':'order_number','أمر':'order_number','عميل':'customer_name','حالة':'status','تاريخ':'order_date','مبلغ':'total','إجمالي':'total'};}},
 'delivery-notes':{rpc:'rpc_delivery_notes_list',args:{p_status:null,p_limit:200,p_offset:0},key:'notes',map:function(r){
   return {'رقم':'note_number','إذن':'note_number','عميل':'customer_name','حالة':'status','تاريخ':'note_date','عنوان':'address','أصناف':'items_count','متبقي':'remaining_qty'};}}
};
function pick(row,names){
 for(var i=0;i<names.length;i++){for(var f in row){if(String(f).toLowerCase()===names[i]&&row[f]!=null&&row[f]!=='')return row[f]}}
 for(var j=0;j<names.length;j++){for(var g in row){if(String(g).toLowerCase().indexOf(names[j])>=0&&row[g]!=null&&row[g]!=='')return row[g]}}
 return null;
}
function cell(header,row){
 var h=String(header||'').trim();
 var low=h.toLowerCase();
 var v=null;
 if(/رقم|كود/.test(h)) v=pick(row,['doc_no','note_number','order_number','number','code']);
 else if(/تليفون|هاتف|موبايل|جوال|phone/i.test(h)) v=pick(row,['party_phone','customer_phone','phone','mobile']);
 else if(/عميل|طرف/.test(h)) v=pick(row,['party_name','customer_name','name']);
 else if(/حالة/.test(h)) v=pick(row,['status','doc_status']);
 else if(/صالح/.test(h)) v=pick(row,['valid_till','valid_until']);
 else if(/تاريخ/.test(h)) v=pick(row,['date']);
 else if(/صاف/.test(h)) v=pick(row,['total_net','net','subtotal']);
 else if(/ضريب/.test(h)) v=pick(row,['total_tax','tax','vat']);
 else if(/مبلغ|إجمال|قيمة/.test(h)) v=pick(row,['total','grand_total','total_net','subtotal']);
 else if(/عنوان/.test(h)) v=pick(row,['address']);
 else if(/أصناف/.test(h)) v=pick(row,['items_count']);
 else if(/متبق/.test(h)) v=pick(row,['remaining_qty']);
 else if(/خصم/.test(h)) v=pick(row,['discount']);
 else v=pick(row,[low.replace(/\s+/g,'_')]);
 if(v==null)return '<td>لم يُسجَّل</td>';
 if(/مبلغ|إجمال|قيمة|خصم|صاف|ضريب/.test(h))return '<td><bdi dir="ltr">'+money(v)+'</bdi></td>';
 if(/تاريخ|صالح/.test(h))return '<td><bdi dir="ltr">'+esc(dt(v))+'</bdi></td>';
 return '<td>'+esc(v)+'</td>';
}
function fill(route){
 var c=CFG[route]; if(!c)return;
 var sc=document.getElementById('screen'); if(!sc)return;
 var tb=sc.querySelector('tbody'); var table=sc.querySelector('table');
 if(!tb||!table)return;
 var ths=[].slice.call(sc.querySelectorAll('thead th')).map(function(t){return t.textContent.trim()});
 if(!ths.length)return;
 SB.rpc(c.rpc,c.args).then(function(res){
  var rows=(res&&(res[c.key]||res.rows||res.data))||[];
  if(!rows.length)return;
  var total=(res&&(res.total||(res.totals&&res.totals.count)))||rows.length;
  var lead=(ths.length&&String(ths[0]).trim()==='')?1:0;
  tb.innerHTML=rows.map(function(r){
   return '<tr>'+(lead?'<td></td>':'')+ths.slice(lead).map(function(h){return cell(h,r)}).join('')+'</tr>';
  }).join('');
  var note=document.getElementById('l496note');
  if(!note&&total>rows.length){
   note=document.createElement('div'); note.id='l496note'; note.className='mut';
   note.style.cssText='font-size:11.5px;margin-top:8px';
   note.textContent='بيتم عرض '+rows.length+' من إجمالي '+total+'.';
   var tw=sc.querySelector('.tw'); if(tw&&tw.parentNode)tw.parentNode.insertBefore(note,tw.nextSibling);
  }
 }).catch(function(e){
  var er=(e&&(e.message||e.details||e.hint))||'';
  var n=document.getElementById('l496err');
  if(!n){n=document.createElement('div');n.id='l496err';n.style.cssText='color:#dc2626;font-size:12px;margin-top:8px';sc.appendChild(n)}
  n.textContent='مش قادر أجيب البيانات: '+er;
 });
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__l496w){
 window.openRoute=function(r){var ret=_o.apply(this,arguments); if(CFG[r]){
  var guard=function(){ try{ if(window.__v884route&&String(window.__v884route)!==String(r)){ try{console.warn('[v887] رسم متأخر اتلغى:',r)}catch(e){} return; } fill(r); }catch(e){try{window.__swallow&&window.__swallow('L19273',e)}catch(_){}} };
  setTimeout(guard,900);setTimeout(guard,2200);
 } return ret};
 try{_o.__l496w=1}catch(e){try{window.__swallow&&window.__swallow('L19274',e)}catch(_){}}
}
if(typeof ROUTE!=='undefined'&&CFG[ROUTE])setTimeout(function(){fill(ROUTE)},800);
})();

;

(function(){
if(window.__crs530)return; window.__crs530=1;
var LISTKEY='trainings', FORMKEY='training-new', busy=false, uncertain=false, openCourse=null;
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L19287',e)}catch(_){}}}
function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
function route(){try{return String(ROUTE||'')}catch(e){return ''}}
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function num(v){return (v==null||v==='')?'—':Number(v).toLocaleString('en-US',{maximumFractionDigits:2})}
function dt(v){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v||''));return m?(m[3]+'/'+m[2]+'/'+m[1]):'—'}
function el(i){return document.getElementById('f-'+FORMKEY+'-'+i)}
function boxOf(i){var s=el(i);return s?s.closest('.field2')||s.parentElement:null}
function fixTable(){
 var b=document.getElementById('crsBody');if(!b)return;
 var t=b.querySelector('table');if(!t)return;
 [].slice.call(t.querySelectorAll('td,th')).forEach(function(c){if((c.textContent||'').trim()==='...')c.remove()});
 t.style.tableLayout='auto';
 [].slice.call(t.querySelectorAll('td,th')).forEach(function(c){c.style.whiteSpace='normal';c.style.textOverflow='clip';c.style.overflow='visible'});
}
function shellList(){
 var sc=document.getElementById('screen');if(!sc)return;
 if(document.getElementById('crsBody'))return;
 var d=document.createElement('div');
 d.innerHTML='<div class="phead"><div class="ptitle"><h2>الدورات التدريبية</h2><small>المسجلين والحضور محسوبين من التسجيلات</small></div><div class="acts"><button class="b p" id="crsNew">دورة جديدة</button><button class="b g" id="crsReload">تحديث</button></div></div><div id="crsBody" class="mut" style="padding:14px">بيتم التحميل…</div>';
 while(sc.firstChild)sc.removeChild(sc.firstChild);
 while(d.firstChild)sc.appendChild(d.firstChild);
}
function paintList(){
 var body=document.getElementById('crsBody');if(!body)return;
 body.innerHTML='<div class="mut" style="padding:14px">بيتم التحميل…</div>';
 SB.rpc('rpc_hr_courses_list',{p_search:null,p_page:1,p_size:50,p_from:null,p_to:null,p_department_id:null,p_status:null}).then(function(r){
  var rows=rowsOf(r);
  if(!rows.length){body.innerHTML='<div class="mut" style="padding:18px;text-align:center">مفيش دورات مسجلة. اضغط «دورة جديدة».</div>';return}
  var h='<div class="tw"><table style="width:100%"><thead><tr><th>الكود</th><th>الدورة</th><th>المدرب</th><th>من</th><th>إلى</th><th>التكلفة</th><th>المسجلين</th><th>الحضور</th><th>الحالة</th><th>التسجيلات</th></tr></thead><tbody>';
  rows.forEach(function(x){
   h+='<tr><td>'+esc(x.code||'—')+'</td><td>'+esc(x.name||'—')+'</td><td>'+esc(x.provider||'—')+'</td><td>'+dt(x.fromDate /* عقد مختلط — الاحتياطى مقصود */ ||x.from_date)+'</td><td>'+dt(x.toDate /* عقد مختلط — الاحتياطى مقصود */ ||x.to_date)+'</td><td>'+num(x.cost)+'</td><td>'+num(x.enrolledCount)+'</td><td>'+num(x.attendedCount)+'</td><td>'+(x.isActive===false?'موقوف':'نشط')+'</td><td style="white-space:nowrap"><button class="b g" data-crs-enr="'+esc(x.id)+'">التسجيلات</button> <button class="b g" data-crs-del-course="'+esc(x.id)+'">حذف</button></td></tr>';
  });
  h+='</tbody></table></div><div id="crsEnr"></div>';
  body.innerHTML=h;
  fixTable();
  [].slice.call(body.querySelectorAll('tbody tr')).forEach(function(tr){var c=tr.cells[1];if(c){c.setAttribute('dir','rtl');c.style.unicodeBidi='plaintext';c.title=c.textContent}});
  if(window.__crsTimer)clearInterval(window.__crsTimer);
  window.__crsTimer=setInterval(function(){if(route()!==LISTKEY){clearInterval(window.__crsTimer);window.__crsTimer=null;return}fixTable()},700);
 }).catch(function(e){
  var m=String((e&&(e.message||e.details))||'');
  var txt=/permission denied|42501|صلاحي/i.test(m)?'مالكش صلاحية عرض الدورات. كلّم مسؤول النظام.':'تعذّر تحميل الدورات. جرّب تاني.';
  body.innerHTML='<div style="color:#dc2626;padding:16px">'+txt+'</div>';
 });
}
function paintEnr(courseId){
 var host=document.getElementById('crsEnr');if(!host)return;
 host.innerHTML='<div class="card sec" style="margin-top:12px;padding:12px"><div class="mut">بيتم تحميل التسجيلات…</div></div>';
 SB.rpc('rpc_hr_course_enrollments_list',{p_course_id:courseId,p_status:null,p_page:1,p_size:100}).then(function(r){
  var rows=rowsOf(r);
  var h='<div class="card sec" style="margin-top:12px;padding:12px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>تسجيلات الدورة</b><span class="mut">'+rows.length+' تسجيل</span></div>';
  h+='<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><select class="ctl" id="crsEmp" style="max-width:260px"><option value="">اختر موظف…</option></select><button class="b p" data-crs-add="'+esc(courseId)+'">تسجيل</button></div>';
  if(rows.length){
   h+='<div class="tw"><table style="width:100%"><thead><tr><th>الموظف</th><th>الحالة</th><th>الدرجة</th><th>ملاحظات</th><th></th></tr></thead><tbody>';
   rows.forEach(function(x){
    h+='<tr><td>'+esc(x.employeeName /* عقد مختلط — الاحتياطى مقصود */ ||x.employee_name||x.employeeId||'—')+'</td><td>'+esc((window.__arStatus?window.__arStatus(x.status):x.status)||'—')+'</td><td>'+num(x.score)+'</td><td>'+esc(x.notes||'')+'</td><td><button class="b g" data-crs-del="'+esc(x.id)+'" data-crs-course="'+esc(courseId)+'">حذف</button></td></tr>';
   });
   h+='</tbody></table></div>';
  }else{h+='<div class="mut">مفيش تسجيلات للدورة دي.</div>'}
  h+='</div>';
  host.innerHTML=h;
  SB.rpc('rpc_employees_list',{p_search:null,p_page:1,p_size:200,p_status:null,p_department_id:null}).then(function(er){
   var emp=rowsOf(er),sel=document.getElementById('crsEmp');if(!sel)return;
   emp.forEach(function(x){var o=document.createElement('option');o.value=x.id;o.textContent=x.name||x.fullName||x.id;sel.appendChild(o)});
  }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
 }).catch(function(){
  host.innerHTML='<div class="card sec" style="margin-top:12px;padding:12px;color:#dc2626">تعذّر تحميل التسجيلات. جرّب تاني.</div>';
 });
}
function enroll(courseId){
 var sel=document.getElementById('crsEmp');
 var emp=sel?String(sel.value||''):'';
 if(!emp){say('اختار موظف الأول.');return}
 SB.rpc('rpc_hr_course_enroll',{p_id:null,p_course_id:courseId,p_employee_id:emp,p_status:null,p_score:null,p_notes:null}).then(function(){
  say('اتسجل الموظف في الدورة.');
  paintList();setTimeout(function(){paintEnr(courseId)},400);
 }).catch(function(e){
  var m=String((e&&(e.message||e.details))||'');
  say(/permission denied|42501|صلاحي/i.test(m)?'مالكش صلاحية التسجيل. كلّم مسؤول النظام.':'تعذّر تسجيل الموظف. جرّب تاني.');
 });
}
function delEnr(id,courseId){
 SB.rpc('rpc_hr_course_enrollment_delete',{p_id:id}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_hr_course_enrollment_delete')}catch(_){}return}
  say('اتحذف التسجيل.');
  paintList();setTimeout(function(){paintEnr(courseId)},400);
 }).catch(function(){say('تعذّر حذف التسجيل. جرّب تاني.')});
}
function prepForm(){
 var p4=el(4);if(p4){var b4=boxOf(4);if(b4)b4.style.display='none';p4.disabled=true}
 var p1=el(1);
 if(p1&&p1.tagName==='SELECT'&&!document.getElementById('f-'+FORMKEY+'-1x')){
  var box=boxOf(1);
  var inp=document.createElement('input');inp.type='text';inp.id='f-'+FORMKEY+'-1x';inp.className='ctl';inp.placeholder='اسم المدرب أو الجهة';inp.setAttribute('dir','auto');
  p1.parentElement.style.display='none';
  var btn=box.querySelector('.xselbtn');if(btn)btn.style.display='none';
  box.appendChild(inp);
  var l=box.querySelector('label');if(l)l.innerHTML='المدرب <span>*</span>';
 }
 if(!document.getElementById('crsExtra')){
  var anchor=boxOf(3)||boxOf(2);
  var grid=anchor?anchor.parentElement:null;
  if(grid){
   var dept=document.createElement('div');dept.className='field2';dept.id='crsDeptBox';dept.innerHTML='<label>القسم</label><select class="ctl" id="crsDept"><option value="">اختر...</option></select>';
   var dbox=boxOf(2);if(dbox&&dbox.parentElement===grid)grid.insertBefore(dept,dbox);else grid.appendChild(dept);
   var extra=document.createElement('div');extra.id='crsExtra';extra.style.cssText='display:contents';
   extra.innerHTML='<div class="field2"><label>التكلفة</label><input class="ctl" id="crsCost" inputmode="decimal" value="0"></div><div class="field2"><label>ملاحظات</label><input class="ctl" id="crsNotes" placeholder="اختياري"></div>';
   grid.appendChild(extra);
   SB.rpc('rpc_hr_departments_list',{p_search:null,p_page:1,p_size:200}).then(function(r){
    var rows=rowsOf(r),sel=document.getElementById('crsDept');if(!sel)return;
    rows.forEach(function(x){var o=document.createElement('option');o.value=x.id;o.textContent=x.name||x.id;sel.appendChild(o)});
   }).catch(function(){var sel=document.getElementById('crsDept');if(sel){sel.innerHTML='<option value="">تعذّر تحميل الأقسام</option>';sel.disabled=true}});
  }
 }
 var sc=document.querySelector('#screen');if(sc){
  var saves=[].slice.call(sc.querySelectorAll('button')).filter(function(b){return (b.textContent||'').trim()==='حفظ'});
  saves.slice(1).forEach(function(b){b.style.display='none';b.disabled=true});
  [2,3].forEach(function(i){
   var bx=boxOf(i);if(!bx)return;
   var btn=bx.querySelector('button[aria-label="تقويم"]');
   if(btn){btn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 11h18"/></svg>';btn.style.color='#4b5563';btn.title='اختيار التاريخ'}
  });
 }
}
function friendly(e){
 var m=String((e&&(e.message||e.details||e.hint))||'');var st=Number(e&&(e.status||e.code)||0);
 if(st===42501||/permission denied|not authorized|صلاحي/i.test(m))return 'permission';
 if(st===23505||Number(e&&e.code)===23505||/duplicate|بنفس الكود أو الاسم/i.test(m))return 'duplicate';
 if(st===400||st===422||/P0001|required|invalid/i.test(m))return 'reject';
 return 'uncertain';
}
function msgFor(k){
 if(k==='permission')return 'مالكش صلاحية حفظ الدورات. كلّم مسؤول النظام.';
 if(k==='duplicate')return 'فيه دورة بنفس الكود. راجع الكود وجرّب تاني.';
 if(k==='reject')return 'البيانات مرفوضة. راجع الحقول وجرّب تاني.';
 return 'حالة الحفظ غير مؤكدة. راجع قايمة الدورات قبل أي محاولة تانية.';
}
function delCourse(id){
 SB.rpc('rpc_hr_course_delete',{p_id:id}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_hr_course_delete')}catch(_){}return}
  say('اتحذفت الدورة.');paintList();
 }).catch(function(e){
  var m=String((e&&(e.message||e.details||e.hint))||'');
  say(m||'تعذّر حذف الدورة.');
 });
}
function saveCourse(btn){
 if(busy)return;
 if(uncertain){say('حالة الحفظ غير مؤكدة. راجع قايمة الدورات قبل أي محاولة تانية.');return}
 var name=String((el(0)||{}).value||'').trim();
 var prov=String((document.getElementById('f-'+FORMKEY+'-1x')||{}).value||'').trim();
 var fromEl=el(2),toEl=el(3);
 var from=fromEl?(fromEl.getAttribute('data-iso')||fromEl.value||''):'';
 var to=toEl?(toEl.getAttribute('data-iso')||toEl.value||''):'';
 var dept=String((document.getElementById('crsDept')||{}).value||'');
 var cost=String((document.getElementById('crsCost')||{}).value||'0').replace(/,/g,'');
 var notes=String((document.getElementById('crsNotes')||{}).value||'').trim();
 if(!name){say('اكتب اسم الدورة.');return}
 if(!from||!to){say('اختار تاريخ البداية والنهاية.');return}
 var body={p_id:null,p_code:null,p_name:name,p_provider:(prov||null),p_from_date:from,p_to_date:to,p_cost:(isFinite(Number(cost))?Number(cost):0),p_department_id:(dept||null),p_is_active:true,p_notes:(notes||null)};
 busy=true;if(btn)btn.disabled=true;
 SB.rpc('rpc_hr_course_save',body).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_hr_course_save')}catch(_){}return}
  say('اتحفظت الدورة '+name);
  try{openRoute('trainings')}catch(e){try{window.__swallow&&window.__swallow('L19448',e)}catch(_){}}
 }).catch(function(e){
  var k=friendly(e);if(k==='uncertain')uncertain=true;
  say(msgFor(k));
 }).then(function(){busy=false;if(btn)btn.disabled=false});
}
window.addEventListener('click',function(e){
 var r=route();
 var b=e.target&&e.target.closest?e.target.closest('button'):null;
 if(!b)return;
 if(r===FORMKEY){
  var act=b.getAttribute('data-act')||'';
  if(act==='sv-'+FORMKEY||act==='save'){e.preventDefault();e.stopImmediatePropagation();saveCourse(b)}
  return;
 }
 var delc=b.getAttribute('data-crs-del-course');
 if(delc){e.preventDefault();e.stopImmediatePropagation();delCourse(delc);return}
 var add=b.getAttribute('data-crs-add');
 if(add){e.preventDefault();e.stopImmediatePropagation();enroll(add);return}
 var del=b.getAttribute('data-crs-del');
 if(del){e.preventDefault();e.stopImmediatePropagation();delEnr(del,b.getAttribute('data-crs-course'));return}
 var enr=b.getAttribute('data-crs-enr');
 if(enr){e.preventDefault();e.stopImmediatePropagation();paintEnr(enr);return}
 var nw=b.id==='crsNew';
 if(nw&&r===LISTKEY){e.preventDefault();e.stopImmediatePropagation();try{openRoute(FORMKEY)}catch(err){try{window.__swallow&&window.__swallow('L19472',err)}catch(_){}}return}
 var rl=b.id==='crsReload';
 if(rl&&r===LISTKEY){e.preventDefault();e.stopImmediatePropagation();paintList()}
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__crs530){
 window.openRoute=function(r){
  var ret=_o.apply(this,arguments);
  if(r===LISTKEY){uncertain=false;setTimeout(shellList,60);setTimeout(paintList,120);setTimeout(paintList,900)}
  if(r===FORMKEY){setTimeout(prepForm,120);setTimeout(prepForm,800)}
  return ret;
 };
 try{_o.__crs530=1}catch(e){try{window.__swallow&&window.__swallow('L19484',e)}catch(_){}}
}
})();

;

(function(){
if(window.__cc531)return; window.__cc531=1;
function apply(){
 if(typeof ROUTE==='undefined'||ROUTE!=='cost-centers')return;
 var n=document.getElementById('ccName');if(!n)return;
 if(document.getElementById('ccNote531'))return;
 [['ccCode','الكود'],['ccParent','مركز التكلفة الأب'],['ccActive','مفعل']].forEach(function(p){
  var e=document.getElementById(p[0]);if(!e)return;
  e.disabled=true;e.setAttribute('aria-disabled','true');
  var b=e.closest?e.closest('.field2'):null;if(b){b.style.opacity='.6'}
 });
 var box=n.closest('.field2');
 var host=box?box.parentElement:document.querySelector('#screen');
 var d=document.createElement('div');d.id='ccNote531';
 d.style.cssText='margin:10px 0;padding:10px 12px;border-inline-start:4px solid #b45309;background:#fff;border-radius:8px;font-size:12.5px;line-height:1.8';
 d.textContent='دالة الحفظ الحالية بتسجل الاسم والوصف بس. الكود ومركز التكلفة الأب وحالة التفعيل مش هيتحفظوا.';
 if(host)host.insertBefore(d,host.firstChild);
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__cc531){
 window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='cost-centers'){setTimeout(apply,150);setTimeout(apply,800)}return ret};
 try{_o.__cc531=1}catch(e){try{window.__swallow&&window.__swallow('L19511',e)}catch(_){}}
}
})();

;

/* v590: توصيل شاشات التقارير الأربعة بالدوال الحقيقية (dashboard_summary · sales_list · attendance_list · hr_leave_balances_list) */
(function(){
 if(window.__rep590)return; window.__rep590=1;
 var R={'report-exec':1,'report-sales':1,'report-attendance':1,'report-leave-balance':1};
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function isNum(v){return v!=null&&v!==''&&isFinite(Number(v))}
 function money(v){if(!isNum(v))return 'لم يُسجَّل';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
 function num(v){if(!isNum(v))return 'لم يُسجَّل';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US')+'</bdi>'}
 function mins(v){if(!isNum(v))return 'لم يُسجَّل';var t=Number(v),h=Math.floor(t/60),m=t%60;return '<bdi dir="ltr">'+h+':'+('0'+m).slice(-2)+'</bdi>'}
 function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):esc(v)}
 function pad(x){return ('0'+x).slice(-2)}
 function today(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
 function monthStart(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-01'}
 function errHtml(e){var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';return '<div class="card sec" style="border-color:#f0b429;background:#fffbea;color:#7a5b00;font-size:12.5px;line-height:1.8">'+esc(m)+'</div>'}
 function emptyHtml(t){return '<div class="card sec"><div class="mut" style="padding:14px 0;text-align:center">'+esc(t)+'</div></div>'}
 function statsHtml(pairs){return '<div class="stats" style="padding:0;margin-bottom:10px">'+pairs.map(function(p){return '<div class="card stat"><span class="l">'+esc(p[0])+'</span><b style="font-size:19px">'+p[1]+'</b></div>'}).join('')+'</div>'}
 function tableHtml(head,rows){if(!rows.length)return '';return '<div class="tw" style="overflow:auto"><table style="table-layout:auto;width:100%"><thead><tr>'+head.map(function(h){return '<th>'+esc(h)+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td style="white-space:normal">'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}
 function docAr(v){var M={draft:'مسودة',sent:'مرسل',accepted:'مقبول',cancelled:'ملغي',posted:'مرحّل',voided:'باطل'};return M[String(v||'')]||esc(v||'لم يُسجَّل')}
 function headHtml(t,acts){return '<div class="phead"><div><b style="font-size:13px">'+esc(t)+'</b></div>'+(acts||'')+'</div>'}

 function renderExec(host){
  var kind='month';
  host.innerHTML='<div class="card sec">'+headHtml('الملخص التنفيذي','<div class="acts"><button class="b p" data-rp="month">هذا الشهر</button><button class="b" data-rp="prev">الشهر السابق</button><button class="b" data-rp="year">هذه السنة</button></div>')+'<div id="rp590exec" style="margin-top:10px"><div class="mut">بيتم التحميل…</div></div></div>';
  var body=host.querySelector('#rp590exec');
  function range(k){
   var d=new Date(),y=d.getFullYear(),m=d.getMonth();
   if(k==='prev'){var pm=m-1,py=y;if(pm<0){pm=11;py=y-1}var last=new Date(py,pm+1,0);return {p_from:py+'-'+pad(pm+1)+'-01',p_to:py+'-'+pad(pm+1)+'-'+pad(last.getDate())}}
   if(k==='year')return {p_from:y+'-01-01',p_to:today()};
   return {p_from:y+'-'+pad(m+1)+'-01',p_to:today()};
  }
  function load(){
   var r0=range(kind);
   body.innerHTML='<div class="mut">بيتم التحميل…</div>';
   SB.rpc('rpc_dashboard_summary',{p_from:r0.p_from,p_to:r0.p_to,p_warehouse_id:null}).then(function(d){
    if(!d||typeof d!=='object'||!Object.keys(d).length){body.innerHTML=emptyHtml(window.__emptyState?window.__emptyState('filter'):'مفيش بيانات للفترة');return}
    var sl=d.sales||{},ex=d.expenses||{},c=d.counts||{},ib=d.invoices_by_status||{};
    var html=statsHtml([['المبيعات',money(sl.total)],['مجمل الربح',money(sl.gross_profit)],['المصروفات',money(ex.total)],['صافي الربح',money(d.net_profit)],['ذمم مدينة',money(d.receivables)],['ذمم دائنة',money(d.payables)],['النقدية',money(d.cash_total)],['عملاء',num(c.customers)],['أوامر بيع مفتوحة',num(c.open_orders)],['فواتير غير مسددة',num(ib.unpaid)]]);
    var ser=Array.isArray(d.series)?d.series:[];
    if(ser.length){html+='<div class="card sec"><b style="font-size:13px">السلسلة الزمنية</b>'+tableHtml(['الفترة','مبيعات','مشتريات','مصروفات'],ser.map(function(r){return [esc(r.period),money(r.sales),money(r.purchases),money(r.expenses)]}))+'</div>'}
    var tc=Array.isArray(d.top_customers)?d.top_customers:[];
    if(tc.length){html+='<div class="card sec"><b style="font-size:13px">أكبر العملاء</b>'+tableHtml(['العميل','عدد الطلبات','إجمالي المشتريات'],tc.map(function(r){return [esc(r.name),num(r.order_count),money(r.total_purchases)]}))+'</div>'}
    html+='<div class="mut" style="font-size:11.5px;margin-top:6px">الفترة: '+dt(r0.p_from)+' إلى '+dt(r0.p_to)+'</div>';
    body.innerHTML=html;
   }).catch(function(e){body.innerHTML=errHtml(e)});
  }
  host.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-rp]');if(!b)return;kind=b.getAttribute('data-rp');load()});
  load();
 }

 function renderSales(host){
  var GB=[['day','يوم'],['month','شهر'],['item','صنف'],['customer','عميل'],['cashier','كاشير'],['branch','فرع']];
  host.innerHTML='<div class="card sec">'+headHtml('سجل المبيعات','')
   +'<div class="tabs2" style="margin-bottom:8px"><button class="on" data-rstab="sum">ملخص</button><button data-rstab="det">تفاصيل</button></div>'
   +'<div id="rsSumBox">'
   +'<div class="cols" style="--n:3;margin-top:8px">'
   +'<div class="field2"><label>من تاريخ</label><input class="ctl" type="date" id="rsFrom" value="'+monthStart()+'"></div>'
   +'<div class="field2"><label>إلى تاريخ</label><input class="ctl" type="date" id="rsTo" value="'+today()+'"></div>'
   +'<div class="field2"><label>تجميع حسب</label><select class="ctl" id="rsGb">'+GB.map(function(g){return '<option value="'+g[0]+'">'+esc(g[1])+'</option>'}).join('')+'</select></div>'
   +'</div><div style="margin-top:10px"><button class="b p" id="rsGo">تحديث</button></div>'
   +'<div id="rsBody" style="margin-top:10px"><div class="mut">بيتم التحميل…</div></div></div>'
   +'<div id="rsDetBox" style="display:none">'
   +'<div class="cols" style="--n:4;margin-top:8px">'
   +'<div class="field2"><label>من تاريخ</label><input class="ctl" type="date" id="rdFrom" value="'+monthStart()+'"></div>'
   +'<div class="field2"><label>إلى تاريخ</label><input class="ctl" type="date" id="rdTo" value="'+today()+'"></div>'
   +'<div class="field2"><label>حالة المستند</label><select class="ctl" id="rdDoc"><option value="">الكل</option><option value="draft">مسودة</option><option value="sent">مرسل</option><option value="accepted">مقبول</option><option value="cancelled">ملغي</option><option value="posted">مرحّل</option><option value="voided">باطل</option></select></div>'
   +'<div class="field2"><label>بحث</label><input class="ctl" id="rdQ" placeholder="رقم الفاتورة أو العميل"></div>'
   +'</div><div style="margin-top:10px"><button class="b p" id="rdGo">تحديث</button></div>'
   +'<div id="rsDetBody" style="margin-top:10px"><div class="mut">اضغط تحديث.</div></div></div>'
   +'</div>';
  var sumBody=host.querySelector('#rsBody'), detBody=host.querySelector('#rsDetBody'), page=1;
  /* الخلية اللي قيمتها null معناها «مش معروف» مش صفر — ممنوع تتحول لصفر */
  /* كروت محلية بماركب خاص بينا — مش بنعتمد على .stats/.card.stat */
  function cardsHtml(pairs){
   return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(116px,1fr));gap:8px;margin:0 0 10px">'
    +pairs.map(function(pp){return '<div style="border:1px solid #e5e7eb;border-radius:10px;padding:9px 11px;background:#fff"><span style="display:block;color:#6b7280;font-size:11.5px;margin-bottom:3px">'+esc(pp[0])+'</span><b style="font-size:17px">'+pp[1]+'</b></div>'}).join('')
    +'</div>';
  }
  function miss(v){return '<span title="الحقل مش راجع من السيرفر" style="color:#b45309;cursor:help">— <b style="font-size:11px">⚠</b></span>'}
  function dash(){return '<span style="color:#9ca3af">—</span>'}
  function ncell(v){ if(isNum(v))return money(v); if(v===null)return dash(); return miss(v) }
  function ccell(v){ if(isNum(v))return num(v); if(v===null)return dash(); return miss(v) }
  function pcell(v){ if(isNum(v))return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2})+'%</bdi>'; if(v===null)return dash(); return miss(v) }
  function stamp(d){return '<bdi dir="ltr">'+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())+'</bdi>'}
  function loadSum(){
   var f=host.querySelector('#rsFrom').value||null,t=host.querySelector('#rsTo').value||null,
       gb=host.querySelector('#rsGb').value||'day';
   sumBody.innerHTML='<div class="mut">بيتم التحميل…</div>';
   var calledAt=new Date();
   SB.rpc('rpc_sales_report',{p_from:f,p_to:t,p_group_by:gb}).then(function(r){
    try{
     var rows=(r&&r.rows)||[], tot=(r&&r.totals)||{}, ex=(r&&r.excluded)||{};
     /* v1455: totals مش مضمون فى الرد — لو مش راجع بنحسبه من الصفوف، ومفيش استثناء يوقف الرسم */
     if(!tot||typeof tot!=='object'||tot.netSales==null){
      var _s=function(k){var v=0;for(var i=0;i<rows.length;i++){var x=rows[i]||{};if(isNum(x[k]))v+=Number(x[k])}return v};
      var _n=rows.length,_gs=_s('grossSales'),_ns=_s('netSales'),_mg=_s('margin');
      tot={salesCount:(_s('salesCount')||_n),grossSales:_gs,returns:_s('returns'),creditNotes:_s('creditNotes'),debitNotes:_s('debitNotes'),
           netSales:_ns,cogs:_s('cogs'),margin:_mg,avgInvoice:(_n?(_gs/_n):null),
           marginPct:(_ns?Math.round((_mg/_ns)*10000)/100:null)};
     }
     var head=['التجميع','عدد البيعات','إجمالي البيع','المرتجعات','إشعارات دائنة','إشعارات مدينة','صافي البيع','التكلفة','مجمل الربح','هامش الربح','متوسط الفاتورة'];
     var body=rows.map(function(x){
      return [esc(x.label==null?'لم يُسجَّل':x.label),ccell(x.salesCount),ncell(x.grossSales),ncell(x.returns),ncell(x.creditNotes),ncell(x.debitNotes),ncell(x.netSales),ncell(x.cogs),ncell(x.margin),pcell(x.marginPct),ncell(x.avgInvoice)];
     });
     var core='';
     if(rows.length){
      body.push(['<b>الإجماليات</b>','<b>'+ccell(tot.salesCount)+'</b>','<b>'+ncell(tot.grossSales)+'</b>','<b>'+ncell(tot.returns)+'</b>','<b>'+ncell(tot.creditNotes)+'</b>','<b>'+ncell(tot.debitNotes)+'</b>','<b>'+ncell(tot.netSales)+'</b>','<b>'+ncell(tot.cogs)+'</b>','<b>'+ncell(tot.margin)+'</b>','<b>'+pcell(tot.marginPct)+'</b>','<b>'+ncell(tot.avgInvoice)+'</b>']);
      core+=tableHtml(head,body);
     }else{
      core+=emptyHtml(window.__emptyState?window.__emptyState('filter'):'مفيش بيانات للفترة');
     }
     core+=cardsHtml([['عدد البيعات',ccell(tot.salesCount)],['إجمالي البيع',ncell(tot.grossSales)],['المرتجعات',ncell(tot.returns)],['إشعارات دائنة',ncell(tot.creditNotes)],['إشعارات مدينة',ncell(tot.debitNotes)],['صافي البيع',ncell(tot.netSales)],['التكلفة',ncell(tot.cogs)],['مجمل الربح',ncell(tot.margin)],['هامش الربح',pcell(tot.marginPct)],['متوسط الفاتورة',ncell(tot.avgInvoice)]]);
     var exTxt=[];
     if(ex.voidedAndDraft!=null&&String(ex.voidedAndDraft).trim()!=='')exTxt.push(String(ex.voidedAndDraft));
     if(ex.returnsVoided!=null&&String(ex.returnsVoided).trim()!=='')exTxt.push(String(ex.returnsVoided));
     if(ex.basesMixed!=null&&String(ex.basesMixed).trim()!=='')exTxt.push(String(ex.basesMixed));
     core+='<div class="mut" style="margin-top:8px;font-size:11.5px;line-height:1.9">مستثنى: '+(exTxt.length?esc(exTxt.join(' · ')):'مفيش استثناء في الرد')+'</div>';
     core+='<div class="mut" style="margin-top:2px;font-size:11.5px">الفترة: '+dt(f)+' إلى '+dt(t)+' · آخر تحديث: '+stamp(calledAt)+'</div>';
     var ban='';
     try{
      var _g=(r&&r.glCheck)||{};
      if(_g.isConsistent===false){
       ban='<div style="border:1px solid #fca5a5;background:#fef2f2;color:#991b1b;border-radius:10px;padding:10px 12px;margin:0 0 10px"><b>الرقم مش متطابق مع الأستاذ</b> — الأستاذ 4.001 = '+money(_g.gl)+' وصافي التقرير = '+money(_g.reportNet)+' (فرق '+money(_g.difference)+')</div>';
      }
     }catch(e){ ban='' }
     sumBody.innerHTML=ban+core;
     try{ window.__v1455sum={rows:rows.length,at:Date.now()} }catch(e){}
    }catch(e){
     try{ console.error('[v1455] report-sales draw',e) }catch(_){}
     try{ sumBody.innerHTML='<div class="card sec" style="border-color:#f0b429;background:#fffbea;color:#7a5b00;font-size:12.5px;line-height:1.8">تعذّر رسم ملخص المبيعات: '+String((e&&e.message)||e).replace(/</g,'&lt;')+'</div>' }catch(_){}
    }
   }).catch(function(e){ try{console.error('[v1455] report-sales rpc',e)}catch(_){}; sumBody.innerHTML=errHtml(e) });
  }
  function loadDet(){
   var f=host.querySelector('#rdFrom').value||null,t=host.querySelector('#rdTo').value||null,
       doc=host.querySelector('#rdDoc').value||null,q=(host.querySelector('#rdQ').value||'').trim()||null;
   detBody.innerHTML='<div class="mut">بيتم التحميل…</div>';
   SB.rpc('rpc_sales_list',{p_search:q,p_from:f,p_to:t,p_payment_method:null,p_doc_status:doc,p_page:page,p_size:50}).then(function(r){
    var rows=(r&&r.rows)||[],tot=(r&&typeof r.total==='number')?r.total:rows.length;
    if(!rows.length){detBody.innerHTML=emptyHtml(window.__emptyState?window.__emptyState('filter'):'مفيش بيانات للفترة');return}
    var html=cardsHtml([['عدد الفواتير',num(tot)]]);
    html+=tableHtml(['رقم الفاتورة','التاريخ','العميل','المصدر','حالة المستند','طريقة الدفع','الأصناف','الإجمالي','ملاحظة'],
     rows.map(function(x){return [esc(x.sale_number||'لم يُسجَّل'),dt(x.sale_date),esc(x.customer_name||'لم يُسجَّل'),esc(x.source||'لم يُسجَّل'),docAr(x.doc_status||x.status),esc(x.payment_method||'لم يُسجَّل'),num(x.items_count),money(x.total),x.voided?('ملغاة'+(x.void_reason?': '+esc(x.void_reason):'')):'—']}));
    var pages=Math.max(1,Math.ceil(tot/50));
    html+='<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><button class="b" data-rsp="-1"'+(page<=1?' disabled':'')+'>السابق</button><span class="mut">صفحة '+page+' من '+pages+'</span><button class="b" data-rsp="1"'+(page>=pages?' disabled':'')+'>التالي</button></div>';
    detBody.innerHTML=html;
   }).catch(function(e){detBody.innerHTML=errHtml(e)});
  }
  host.addEventListener('click',function(ev){
   var t=ev.target;
   var tab=t.closest&&t.closest('[data-rstab]');
   if(tab){var k=tab.getAttribute('data-rstab');
    host.querySelectorAll('[data-rstab]').forEach(function(b){b.classList.toggle('on',b===tab)});
    host.querySelector('#rsSumBox').style.display=(k==='sum'?'':'none');
    host.querySelector('#rsDetBox').style.display=(k==='det'?'':'none');
    if(k==='det'&&!detBody.getAttribute('data-loaded')){detBody.setAttribute('data-loaded','1');loadDet()}
    return}
   if(t.closest&&t.closest('#rsGo')){loadSum();return}
   if(t.closest&&t.closest('#rdGo')){page=1;loadDet();return}
   var p=t.closest&&t.closest('[data-rsp]');
   if(p){page=Math.max(1,page+Number(p.getAttribute('data-rsp')));loadDet()}
  });
  loadSum();
 }

 function renderAtt(host){
  host.innerHTML='<div class="card sec">'+headHtml('سجل الحضور الشهري','')
   +'<div class="cols" style="--n:3;margin-top:8px">'
   +'<div class="field2"><label>من تاريخ</label><input class="ctl" type="date" id="raFrom" value="'+monthStart()+'"></div>'
   +'<div class="field2"><label>إلى تاريخ</label><input class="ctl" type="date" id="raTo" value="'+today()+'"></div>'
   +'</div><div style="margin-top:10px"><button class="b p" id="raGo">تحديث</button></div>'
   +'<div id="raBody" style="margin-top:10px"><div class="mut">بيتم التحميل…</div></div></div>';
  var body=host.querySelector('#raBody');
  function load(){
   var f=host.querySelector('#raFrom').value||null,t=host.querySelector('#raTo').value||null;
   body.innerHTML='<div class="mut">بيتم التحميل…</div>';
   SB.rpc('rpc_attendance_list',{p_search:null,p_page:1,p_size:100,p_from:f,p_to:t,p_employee_id:null,p_department_id:null,p_status:null}).then(function(r){
    var rows=(r&&r.rows)||[],tt=(r&&r.totals)||{};
    var html=statsHtml([['ساعات العمل',mins(tt.workedMinutes)],['ساعات إضافية',mins(tt.overtimeMinutes)],['دقائق تأخير',num(tt.lateMinutes)],['أيام عطلات',num(tt.holidays)],['عدد السجلات',num(r&&r.total)]]);
    if(!rows.length){html+=emptyHtml('مفيش بيانات حضور للفترة');body.innerHTML=html;return}
    html+=tableHtml(['الموظف','القسم','التاريخ','الحالة','حضور','انصراف','ساعات العمل','تأخير (د)','إضافي (د)','ملاحظات'],
     rows.map(function(x){return [esc(x.employeeName||'لم يُسجَّل'),esc(x.departmentName||'لم يُسجَّل'),dt(x.attendanceDate),esc((window.__arStatus?window.__arStatus(x.status):x.status)||'لم يُسجَّل'),esc(x.checkIn||'لم يُسجَّل'),esc(x.checkOut||'لم يُسجَّل'),isNum(x.workedHours)?num(x.workedHours):mins(x.workedMinutes),num(x.lateMinutes),num(x.overtimeMinutes),esc(x.notes||'—')]}));
    body.innerHTML=html;
   }).catch(function(e){body.innerHTML=errHtml(e)});
  }
  host.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('#raGo'))load()});
  load();
 }

 function renderLeave(host){
  var y=new Date().getFullYear();
  host.innerHTML='<div class="card sec">'+headHtml('رصيد إجازات الموظفين','')
   +'<div class="cols" style="--n:3;margin-top:8px"><div class="field2"><label>السنة</label><input class="ctl" id="rlYear" inputmode="numeric" value="'+y+'" dir="ltr"></div></div>'
   +'<div style="margin-top:10px"><button class="b p" id="rlGo">تحديث</button></div>'
   +'<div id="rlBody" style="margin-top:10px"><div class="mut">بيتم التحميل…</div></div></div>';
  var body=host.querySelector('#rlBody');
  function load(){
   var yy=Number(String(host.querySelector('#rlYear').value||'').trim())||y;
   body.innerHTML='<div class="mut">بيتم التحميل…</div>';
   SB.rpc('rpc_hr_leave_balances_list',{p_year:yy,p_department_id:null}).then(function(r){
    var rows=(r&&r.rows)||[],tt=(r&&r.totals)||{};
    var html=statsHtml([['الاستحقاق',num(tt.entitlement)],['المستخدم',num(tt.used)],['المتبقي',num(tt.remaining)],['منقول من السنة السابقة',num(tt.carriedIn)],['عدد الأرصدة',num(r&&r.count)]]);
    if(!rows.length){html+=emptyHtml('مفيش بيانات أرصدة إجازات للسنة دي');body.innerHTML=html;return}
    html+=tableHtml(['الموظف','القسم','نوع الإجازة','الاستحقاق','منقول','مستخدم','تسويات','قيد الانتظار','معتمد','المتبقي','أقصى ترحيل'],
     rows.map(function(x){return [esc(x.employeeName||'لم يُسجَّل'),esc(x.departmentName||'لم يُسجَّل'),esc(x.leaveTypeName||'لم يُسجَّل'),num(x.entitlement),num(x.carriedIn),num(x.used),num(x.adjusted),num(x.pendingDays),num(x.approvedDays),num(x.remaining),num(x.maxCarryDays)]}));
    body.innerHTML=html;
   }).catch(function(e){body.innerHTML=errHtml(e)});
  }
  host.addEventListener('click',function(ev){if(ev.target.closest&&ev.target.closest('#rlGo'))load()});
  load();
 }

 function paint(){
  var r=route(),scr=document.getElementById('screen');
  if(!scr)return;
  var host=scr.querySelector('#rep590');
  if(!R[r]){if(host)host.remove();return}
  if(host){if(host.getAttribute('data-route')===r)return;host.remove()}
  var tabs=scr.querySelector('.phead .tabs2');if(tabs)tabs.style.display='none';
  Array.prototype.slice.call(scr.children).forEach(function(ch){
   if(ch.id==='rep590')return;
   if(ch.classList&&ch.classList.contains('phead'))return;
   ch.style.display='none';
  });
  host=document.createElement('div');host.id='rep590';host.setAttribute('data-route',r);scr.appendChild(host);
  try{ var _rb=scr.querySelector('#rbody'); if(_rb)_rb.style.display='none' }catch(e){}
  /* v1455: الرسم متلفّف — أى استثناء يتطبع ويتقال، مش شاشة فاضية */
  try{
   if(r==='report-exec')renderExec(host);
   else if(r==='report-sales')renderSales(host);
   else if(r==='report-attendance')renderAtt(host);
   else renderLeave(host);
  }catch(e){
   try{ console.error('[v1455] rep590 paint '+r,e) }catch(_){}
   try{ host.innerHTML='<div class="card sec" style="border-color:#f0b429;background:#fffbea;color:#7a5b00;font-size:12.5px">تعذّر رسم الشاشة: '+String((e&&e.message)||e).replace(/</g,'&lt;')+'</div>' }catch(_){}
  }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__rep590){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(paint,150);setTimeout(paint,800);return ret};
  try{_o.__rep590=1}catch(e){try{window.__swallow&&window.__swallow('L19723',e)}catch(_){}}
 }
 document.addEventListener('click',function(){setTimeout(paint,250)},true);
 setTimeout(paint,1000);
})();

;
(function(){
 if(window.__sv592)return; window.__sv592=1;
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function say(m,ok){
  try{ if(typeof window.toast==='function'){window.toast(m);return} }catch(e){try{window.__swallow&&window.__swallow('L19735',e)}catch(_){}}
  var old=document.getElementById('sv592b'); if(old)old.remove();
  var d=document.createElement('div'); d.id='sv592b';
  d.style.cssText='position:fixed;inset-inline:16px;bottom:18px;z-index:99999;padding:12px 14px;border-radius:10px;font-size:13px;line-height:1.8;box-shadow:0 8px 24px rgba(0,0,0,.14);'+(ok?'background:#e9f9ef;border:1px solid #34a853;color:#14622f':'background:#fffbea;border:1px solid #f0b429;color:#7a5b00');
  d.textContent=m; document.body.appendChild(d);
  setTimeout(function(){if(d.parentNode)d.remove()},9000);
 }
 function rows(){
  var fs=document.querySelectorAll('#screen .field2'), out=[];
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label');
   var el=fs[i].querySelector('input,select,textarea');
   var t=lb?String(lb.textContent||'').replace(/\*/g,'').replace(/\s+/g,' ').trim():'';
   if(!el||!t)continue;
   var v=el.value;
   var iso=el.getAttribute('data-iso');
   out.push({l:t,el:el,v:(v==null?'':String(v)),iso:iso});
  }
  return out;
 }
 function get(list,prefix){
  for(var i=0;i<list.length;i++){ if(list[i].l.indexOf(prefix)===0) return list[i]; }
  for(var j=0;j<list.length;j++){ if(list[j].l.indexOf(prefix)>=0) return list[j]; }
  return null;
 }
 function val(list,prefix){ var f=get(list,prefix); return f?f.v:''; }
 function date(list,prefix){ var f=get(list,prefix); if(!f)return null; var s=f.iso||f.v; return s?String(s).slice(0,10):null; }
 function n0(v){var s=String(v==null?'':v).replace(/,/g,'').trim(); if(!s)return null; var n=Number(s); return isFinite(n)?n:null;}
 function isDate(s){return /^\d{4}-\d{2}-\d{2}$/.test(String(s||''))}
 var LIST={ 'address-new':'addresses','applicant-new':'applicants','bank-new':'bank-accounts','deduction-new':'deductions','exit-new':'exits','offer-new':'offers','loyalty-programs/new':'loyalty-programs','promotion-new':'promotions','transfer-new':'transfers' };
 var SAVE={
  'address-new':{rpc:'rpc_address_save',build:function(L){
    var parts=[val(L,'سطر العنوان 1'),val(L,'سطر العنوان 2'),val(L,'المنطقة'),val(L,'المدينة'),val(L,'الدولة'),val(L,'الرمز البريدي')].filter(function(x){return x&&String(x).trim()});
    return {p_address:parts.join(' — ')||null};},need:['سطر العنوان 1']},
  'applicant-new':{rpc:'rpc_hr_applicant_save_idem',idem:true,build:function(L){
    return {p_name:val(L,'الاسم')||null,p_position:val(L,'الوظيفة المتقدم لها')||null,p_department_id:val(L,'القسم')||null};},need:['الاسم']},
  'bank-new':{rpc:'rpc_bank_save',build:function(L){
    return {p_name_ar:val(L,'الاسم بالعربية')||null,p_name_en:val(L,'الاسم بالإنجليزية')||null,p_swift:val(L,'رمز سويفت')||null,p_website:val(L,'الموقع الإلكتروني')||null,p_is_active:true};},need:['الاسم بالعربية']},
  'deduction-new':{rpc:'rpc_hr_deduction_save',build:function(L){
    return {p_employee_id:val(L,'الموظف')||null,p_kind:val(L,'نوع الخصم')||null,p_amount:n0(val(L,'المبلغ')),p_deduction_date:date(L,'التاريخ'),p_reason:val(L,'السبب')||null};},need:['الموظف','المبلغ']},
  'exit-new':{rpc:'rpc_hr_eos_settle',build:function(L){
    return {p_employee_id:val(L,'الموظف')||null,p_date:date(L,'آخر يوم عمل'),p_notes:val(L,'السبب')||null};},need:['الموظف']},
  'offer-new':{rpc:'rpc_hr_offer_save',build:function(L){
    return {p_applicant_id:val(L,'المتقدم')||null,p_position:val(L,'الوظيفة')||null,p_salary:n0(val(L,'الراتب المعروض')),p_offer_date:date(L,'تاريخ العرض')};},need:['المتقدم','الراتب المعروض']},
  'loyalty-programs/new':{rpc:'rpc_loyalty_program_save',build:function(L){
    return {p_name:val(L,'اسم البرنامج')||null,p_active:true};},need:['اسم البرنامج']},
  'promotion-new':{rpc:'rpc_hr_promotion_save',build:function(L){
    return {p_employee_id:val(L,'الموظف')||null,p_to_grade_id:val(L,'إلى مسمى')||null,p_effective_date:date(L,'تاريخ السريان')};},need:['الموظف','إلى مسمى']},
  'transfer-new':{rpc:'rpc_hr_transfer_save',build:function(L){
    return {p_employee_id:val(L,'الموظف')||null,p_to_department_id:val(L,'إلى قسم')||null,p_effective_date:date(L,'تاريخ السريان')};},need:['الموظف','إلى قسم']}
 };
 var BLOCK={
  'join-new':'الحفظ مش مدعوم: مفيش دالة تعيين في القاعدة. الموجود rpc_hr_offer_accept ودي بتحول عرض عمل مقبول لتعيين، مش بتعين موظف موجود.',
 };
 var NOSUPPORT={
  'asset-reval-new':'الحفظ مش مدعوم: مفيش دالة ولا جدول لإعادة تقييم أصل في القاعدة. الموجود rpc_asset_save لتعديل بيانات الأصل نفسه، ومش نفس العملية.',
  'carrier-settle-new':'الحفظ مش مدعوم: مفيش كيان «شركة نقل» في القاعدة. الموجود rpc_rep_custody_settle لتسوية عهدة مندوب، ومش نفس الكيان.',
  'crm-note-new':'الحفظ مش مدعوم: مفيش جدول ملاحظات CRM ولا دالة حفظ ليه.',
  'downtime-new':'الحفظ مش مدعوم: مفيش جدول ولا دالة لتسجيل توقف المعدات.',
  'maint-log-new':'الحفظ مش مدعوم: مفيش جدول ولا دالة لسجل صيانة.',
  'maint-sched-new':'الحفظ مش مدعوم: مفيش جدول ولا دالة لجدولة صيانة.',
  'plan-new':'الحفظ مش مدعوم: مفيش كيان خطة إنتاج. الموجود rpc_reorder_auto_plan وهو إعادة طلب تلقائية مش خطة إنتاج.'
 };
 var CLOSE={
  'driver-new':'الحفظ مش مدعوم: مفيش كيان سائق في القاعدة. الموجود rpc_vehicle_save (بيانات العربية) وrpc_vehicle_drivers_list (قراءة السائقين) — ومش هنحفظ سائق في كيان العربية.',
  'location-new':'الحفظ مش مدعوم: مفيش كيان «موقع». الموجود rpc_add_warehouse (مخزن) وrpc_store_save (متجر) — ومش هنحفظ موقع في مخزن.',
  'inv-config':'الحفظ مش مدعوم: مفيش كيان إعدادات مخزون. الموجود rpc_settings_save (مفتاح/قيمة عام) وrpc_eo_settings_save (إعدادات المتجر) — ومش هنكتب إعدادات المخزون في مفتاح عام من غير اتفاق.',
  'pos-profile-new':'الحفظ مش مدعوم: مفيش كيان «بروفايل نقاط بيع». الموجود rpc_pos_terminal_save (جهاز) وrpc_pos_settings_save (إعدادات) — ومش نفس الكيان.'
 };
 var DUAL={
  'crm-team-new':'الحفظ مش مدعوم: الشاشة بتسجل «عضو فريق» (دور وبريد وحالة)، والدوال الموجودة rpc_add_sales_team وrpc_update_sales_team بتضيف/تعدل فريق باسم — مفيش دالة لعضو فريق.',
  'template-new':'الحفظ مش مدعوم: الشاشة دي «قالب تهيئة موظفين» (اسم وقسم وعدد مهام). الدالتان الموجودتان قالب طباعة (rpc_print_template_save) وقالب فحص جودة (rpc_qm_template_save) — مفيش دالة لقالب التهيئة.',
  'trip-settle-new':'تسوية الرحلة مش متاحة من الواجهة: rpc_delivery_trip_close بتقفل الرحلة بمعرّفها بس — مفيش فيها مكان للنقدية المسلَّمة والمصروف اللي في الشاشة. مش هنحفظ رحلة ونضيّع المبالغ.'
 };
 function idemStore(){ window.__idemKeys=window.__idemKeys||{}; return window.__idemKeys; }
 function idemKey(r){ var m=idemStore(); window.__idemUnc=window.__idemUnc||{}; if(window.__idemUnc[r]&&m[r])return m[r]; m[r]=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('k-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)); return m[r]; }
 function idemClear(r){ delete idemStore()[r]; try{ delete window.__idemUnc[r] }catch(e){try{window.__swallow&&window.__swallow('L19819',e)}catch(_){}} }
 function run(r,cfg,btn){
  /* v946: تحرير الزرار فى كل مسار — بما فيه مسار «لازم تحدد …» اللى كان بيسيبه مقفول */
  var free=function(){ try{ if(btn&&typeof btn.__release==='function')btn.__release(); }catch(_){} try{ if(btn){btn.disabled=false;btn.__locked=0;btn.removeAttribute('aria-busy')} }catch(_){}
   /* v946: بعض المسارات بتقفل الزرار تانى بعد اللحظة دى — نأكد التحرير بعد تكات صغيرة */
   var _fix=function(){ try{ if(btn&&!btn.__locked){btn.disabled=false;btn.removeAttribute('aria-busy')} }catch(_){} };
   setTimeout(_fix,0); setTimeout(_fix,60); setTimeout(_fix,250);
  };
  var L=rows();
  for(var i=0;i<cfg.need.length;i++){
   var f=get(L,cfg.need[i]);
   if(!f||!String(f.v||'').trim()){ say('لازم تحدد «'+cfg.need[i]+'» الأول.'); free(); return; }
  }
  var args=cfg.build(L);
  if(cfg.idem){ args.p_idempotency_key=idemKey(r); }
  if(cfg.pre){var pe=cfg.pre(L,args); if(pe){ say(pe); free(); return; }}
  var missing=[];
  for(var k in args){ if(args[k]===null) missing.push(k); }
  if(btn)btn.disabled=true;
  SB.rpc(cfg.rpc,args).then(function(res){
   free();
   if(cfg.idem){ idemClear(r); }
   var id=(res&&(res.id||res.code||res.number))||'';
   say(cfg.msg?String(cfg.msg(res)):('اتحفظ'+((id&&!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-/.test(String(id)))?(' · '+id):'')),true);
   var to=LIST[r];
   if(to){ setTimeout(function(){ try{window.openRoute(to)}catch(e){try{window.__swallow&&window.__swallow('L19837',e)}catch(_){}} },900); }
  }).catch(function(e){
   try{
    free();
    var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
   if(cfg.idem){ window.__idemUnc=window.__idemUnc||{}; window.__idemUnc[r]=1; say('مش متأكدين إن الحفظ تم: '+m+' — جرّب تاني، المحاولة دي مربوطة بمفتاح واحد ومش هتكرر السجل.'); return; }
   say('مقدرناش نحفظ: '+m);
   }catch(_e){ try{ console.warn('[v946] save-fail handler',_e) }catch(_){} }
  });
 }
 function mount(){
  try{
   var scr=document.getElementById('screen'); if(!scr)return;
   var r=route();
   var cfg=SAVE[r], msg=BLOCK[r]||NOSUPPORT[r]||CLOSE[r]||DUAL[r];
   if(!cfg&&!msg)return;
   var orig=scr.querySelector('[data-act="save"]');
   if(!orig||orig.getAttribute('data-sv593'))return;
   var prev=scr.querySelectorAll('[data-sv593="1"]');
   for(var pi=0;pi<prev.length;pi++){try{prev[pi].parentNode.removeChild(prev[pi])}catch(e){try{window.__swallow&&window.__swallow('L19854',e)}catch(_){}}}
   var b=document.createElement('button');
   b.type='button';
   b.className='b p';
   b.textContent='حفظ';
   b.setAttribute('data-sv593','1');
   b.style.cssText='margin-inline-start:8px';
   var go=function(ev){
    ev.preventDefault(); ev.stopPropagation();
    if(!cfg){ say(msg); return; }
    run(r,cfg,b);
   };
   b.addEventListener('click',go);
   b.addEventListener('pointerdown',go);
   b.addEventListener('keydown',function(ev){ if(ev.key==='Enter'||ev.key===' '||ev.key==='Spacebar'){ ev.preventDefault(); ev.stopPropagation(); go(ev); } });
   orig.setAttribute('data-sv593','orig');
   orig.style.display='none';
   try{ var dead=scr.querySelector('[data-act="sv-'+(r||'')+'"]'); if(dead) dead.style.display='none'; }catch(e){try{window.__swallow&&window.__swallow('L19871',e)}catch(_){}}
   orig.parentNode.insertBefore(b,orig);
  }catch(e){try{window.__swallow&&window.__swallow('L19873',e)}catch(_){}}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__sv593){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(mount,150);setTimeout(mount,750);return ret};
  try{_o.__sv593=1}catch(e){try{window.__swallow&&window.__swallow('L19878',e)}catch(_){}}
 }
 setTimeout(mount,1000);
 window.__sv592msg=function(r){return BLOCK[r]||NOSUPPORT[r]||CLOSE[r]||DUAL[r]||null};
 window.__sv592map={wired:Object.keys(SAVE),blocked:Object.keys(BLOCK),nosupport:Object.keys(NOSUPPORT),close:Object.keys(CLOSE),dual:Object.keys(DUAL)};
 window.__svSAVE=SAVE; window.__svMount=mount; window.__svGo=run; window.__svHelp={rows:rows,val:val,date:date,n0:n0,say:say};
})();

;
(function(){
window.__svSAVE['dept-new']={rpc:'rpc_hr_department_save',need:['كود القسم','الاسم بالعربية'],build:function(L){var H=window.__svHelp;return {p_id:null,p_code:H.val(L,'كود القسم')||null,p_name:H.val(L,'الاسم بالعربية')||null,p_manager_employee_id:H.val(L,'مدير القسم')||null,p_notes:null,p_parent_id:H.val(L,'القسم الرئيسي')||null}}};
window.__svSAVE['grade-new']={rpc:'rpc_hr_grade_save',need:['كود الدرجة','اسم الدرجة'],build:function(L){var H=window.__svHelp;return {p_code:H.val(L,'كود الدرجة')||null,p_name:H.val(L,'اسم الدرجة')||null}}};
window.__svSAVE['jobtitle-new']={rpc:'rpc_job_title_save',need:['كود المسمى','الاسم بالعربية'],build:function(L){var H=window.__svHelp;return {p_code:H.val(L,'كود المسمى')||null,p_name:H.val(L,'الاسم بالعربية')||null,p_notes:H.val(L,'الوصف')||null}}};
window.__svSAVE['bom-new']={rpc:'rpc_bom_save',need:['كود قائمة المواد','المنتج النهائي'],build:function(L){var H=window.__svHelp;return {p_code:H.val(L,'كود قائمة المواد')||null,p_variant_id:H.val(L,'المنتج النهائي')||null,p_qty:H.n0(H.val(L,'#الكمية'))}}};
window.__svSAVE['appraisal-new']={rpc:'rpc_hr_appraisal_save',need:['الموظف','بداية فترة التقييم','نهاية فترة التقييم'],build:function(L){var H=window.__svHelp;return {p_employee_id:H.val(L,'الموظف')||null,p_period_from:H.date(L,'#بداية فترة التقييم'),p_period_to:H.date(L,'#نهاية فترة التقييم'),p_score:H.n0(H.val(L,'#الدرجة'))}}};
window.__svSAVE['payroll-new']={rpc:'rpc_payroll_prepare',need:['الشهر','بداية فترة المسير','نهاية فترة المسير'],build:function(L){var H=window.__svHelp;return {p_month_label:H.val(L,'الشهر')||null,p_period_start:H.date(L,'#بداية فترة المسير'),p_period_end:H.date(L,'#نهاية فترة المسير')}}};
window.__svSAVE['timelog-new']={rpc:'rpc_attendance_save',need:['الموظف','تاريخ الحضور','الحالة'],build:function(L){var H=window.__svHelp;return {p_employee_id:H.val(L,'الموظف')||null,p_attendance_date:H.date(L,'#تاريخ الحضور'),p_status:H.val(L,'الحالة')||null}}};
window.__svSAVE['crm-act-new']={rpc:'rpc_crm_activity_save',need:['موضوع النشاط'],build:function(L){var H=window.__svHelp;return {p_subject:H.val(L,'موضوع النشاط')||null,p_activity_type:H.val(L,'النوع')||null,p_due_date:H.date(L,'#التاريخ')}}};
 function fillEmp(){
  try{
   var s=document.querySelector('[data-sv-emp]');
   if(s&&s.options.length<2){
    SB.rpc('rpc_employees_list',{p_search:null,p_page:1,p_size:200}).then(function(r){
     var rows=(r&&r.rows)||[]; var Q=String.fromCharCode(34); var h='<option value='+Q+Q+'>بدون</option>';
     for(var i=0;i<rows.length;i++){h+='<option value='+Q+rows[i].id+Q+'>'+(rows[i].name||rows[i].employeeName||'')+'</option>'}
     if(s)s.innerHTML=h;
    }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
   }
  }catch(e){try{window.__swallow&&window.__swallow('L19905',e)}catch(_){}}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&_o.__sv594e===undefined){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(function(){window.__svMount();fillEmp()},220);return r};
  try{_o.__sv594e=1}catch(e){try{window.__swallow&&window.__swallow('L19910',e)}catch(_){}}
 }
 setTimeout(function(){window.__svMount();fillEmp()},1100);
})();
window.__svSAVE['bom-new'].pre=function(L,a){
 var rs=document.querySelectorAll('#screen table tbody tr');
 var n=0; for(var i=0;i<rs.length;i++){ if(rs[i].querySelectorAll('td').length>1) n++; }
 if(n<1){ return 'قائمة المواد لازم فيها سطر واحد على الأقل — الشاشة مفيهاش طريقة تضيف سطور، فالحفظ بيطلع قائمة فاضية.'; }
 return null;
};

;

(function(){
 if(window.__ls595)return; window.__ls595=1;
 var CFG={
  'accounts':{rpc:'rpc_accounts_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s}}},
  'asset-cap':{rpc:'rpc_asset_capitalization_list',args:function(q,p,s){return {p_search:q,p_from:null,p_to:null,p_page:p,p_size:s}}},
  'delivery-notes':{rpc:'rpc_delivery_notes_list',args:function(q,p,s){return {p_status:null,p_limit:s,p_offset:(p-1)*s}}},
  'item-costs':{rpc:'rpc_item_costs_list',args:function(q,p,s){return {p_search:q,p_variant_code:null,p_page:p,p_size:s}}},
  'orders':{rpc:'rpc_sales_orders_list',args:function(q,p,s){return {p_status:null,p_limit:s,p_offset:(p-1)*s}}},
  'quotations':{rpc:'rpc_quotations_list',args:function(q,p,s){return {p_quotation_type:'sales',p_status:null,p_search:q,p_page:p,p_size:s}}},
  'trip-settle':{rpc:'rpc_delivery_trips_list',args:function(q,p,s){return {p_search:q,p_status:null,p_from:null,p_to:null,p_page:p,p_size:s}}},
  'att-requests':{rpc:'rpc_hr_requests_list',args:function(q,p,s){return {p_status:null,p_kind:'حضور',p_employee_id:null,p_from:null,p_to:null,p_page:p,p_size:s}}},
  'asset-maint':{rpc:'rpc_asset_maint_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_asset_id:null,p_status:null}}},
  'asset-repairs':{rpc:'rpc_asset_repair_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_asset_id:null,p_status:null}}},
  'asset-reval':{rpc:'rpc_asset_reval_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_asset_id:null}}},
  'asset-locs':{rpc:'rpc_asset_movements_list',args:function(q,p,s){return {p_search:q,p_asset_id:null,p_from:null,p_to:null,p_page:p,p_size:s}}},
  'maint-sched':{rpc:'rpc_mfg_maint_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_kind:'جدول',p_workstation_id:null,p_status:null}}},
  'maint-logs':{rpc:'rpc_mfg_maint_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_kind:'سجل',p_workstation_id:null,p_status:null}}},
  'downtime':{rpc:'rpc_mfg_downtime_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_workstation_id:null}}},
  'carriers':{rpc:'rpc_carrier_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_active:null}}},
  'budgets':{rpc:'rpc_fin_budget_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_fiscal_year:null,p_status:null,p_budget_vs:null}}},
  'dunning':{rpc:'rpc_fin_dunning_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_customer_id:null,p_status:null,p_from:null,p_to:null}}},
  'carrier-settle':{rpc:'rpc_fin_carrier_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_status:null,p_from:null,p_to:null}}},
  'prod-plans':{rpc:'rpc_mfg_prod_plan_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_status:null,p_from:null,p_to:null}}},
  'rework':{rpc:'rpc_mfg_rework_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_status:null,p_work_order_id:null}}},
  'onboarding-tpl':{rpc:'rpc_hr_onboard_tpl_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_department_id:null}}},
  'onboarding':{rpc:'rpc_hr_onboarding_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_employee_id:null,p_department_id:null,p_status:null}}},
  'overtime':{rpc:'rpc_hr_overtime_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_employee_id:null,p_status:null,p_from:null,p_to:null}}},
  'benefits':{rpc:'rpc_hr_benefits_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_employee_id:null,p_status:null,p_from:null,p_to:null}}},
  'locations':{rpc:'rpc_locations_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_kind:null,p_parent_id:null}}},
  'tasks':{rpc:'rpc_pm_tasks_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_project_id:null,p_status:null,p_assigned_to:null}}},
  'timesheets':{rpc:'rpc_pm_timesheets_list',args:function(q,p,s){return {p_search:q,p_page:p,p_size:s,p_project_id:null,p_task_id:null,p_profile_id:null,p_from:null,p_to:null}}}
 };
 var LBL={id:'المعرف',code:'الكود',number:'الرقم',doc_no:'رقم المستند',name:'الاسم',account_code:'كود الحساب',
  account_name:'اسم الحساب',account_type:'نوع الحساب',parent_code:'الحساب الأب',level:'المستوى',
  is_active:'نشط',status:'الحالة',date:'التاريخ',doc_date:'تاريخ المستند',created_at:'تاريخ الإنشاء',
  updated_at:'آخر تحديث',customer_name:'العميل',supplier_name:'المورد',total:'الإجمالي',
  total_amount:'إجمالي المبلغ',grand_total:'الإجمالي النهائي',net_total:'الصافي',currency:'العملة',
  notes:'ملاحظات',trip_number:'رقم الرحلة',driver_name:'السائق',vehicle_no:'المركبة',
  product_name:'الصنف',item_name:'الصنف',item_code:'كود الصنف',variant_code:'كود المتغير',
  unit_cost:'تكلفة الوحدة',qty:'الكمية',quantity:'الكمية',unit:'الوحدة',warehouse_name:'المخزن',
  quotation_type:'نوع العرض',valid_until:'صالح حتى',customer_ref:'مرجع العميل',delivery_date:'تاريخ التسليم',
  posted:'مرحّل',journal_id:'القيد',branch_name:'الفرع',balance:'الرصيد',debit:'مدين',credit:'دائن',
  hours:'الساعات',est_hours:'الساعات المقدرة',project_id:'معرف المشروع',project_name:'المشروع',
  employee_id:'معرف الموظف',employee_name:'اسم الموظف',assigned_to:'مُسند إلى',parent_id:'المهمة الأب',
  is_group:'مجموعة',start_date:'تاريخ البدء',due_date:'تاريخ الاستحقاق',task_name:'اسم المهمة',
  work_date:'تاريخ العمل',description:'الوصف',kind:'النوع',employee_no:'رقم الموظف',total_hours:'إجمالي الساعات',asset_name:'الأصل',asset_code:'كود الأصل',kind:'النوع',scheduled_date:'تاريخ الجدولة',done_date:'تاريخ التنفيذ',provider:'المورّد',cost:'التكلفة',fault:'العطل',reported_date:'تاريخ العطل',repaired_date:'تاريخ الإصلاح',vendor:'المورّد',purpose:'الغرض',to_location:'الموقع الجديد',movement_date:'تاريخ الحركة',custodian:'العهدة',reval_date:'تاريخ التعديل',old_value:'القيمة الدفترية',new_value:'القيمة الجديدة',difference:'الفرق',diff:'الفرق',reason:'السبب',asset_id:'معرف الأصل',created_by:'أنشأه',workstation_name:'الماكينة',workstation_id:'معرف الماكينة',maint_type:'نوع الصيانة',recurrence_days:'التكرار (يوم)',next_due_date:'الموعد القادم',performed_date:'تاريخ التنفيذ',minutes:'المدة (دقيقة)',duration:'المدة',parent_name:'الموقع الأب',address:'العنوان',responsible:'المسؤول',area:'المساحة',area_uom:'وحدة المساحة',latitude:'خط العرض',longitude:'خط الطول',is_group:'مجموعة',is_container:'حاوية',warehouse_name:'المخزن',tasks_count:'عدد المهام',period_start:'من',period_end:'إلى',hours:'الساعات',record_date:'التاريخ',request_date:'تاريخ الطلب',max_amount:'أقصى مزايا',amount:'المبلغ',department_name:'القسم',job_title_name:'المسمى',start_date:'تاريخ المباشرة',code:'الكود',employee_no:'رقم الموظف',fiscal_year:'السنة المالية',budget_vs:'الميزانية مقابل',budget_amount:'مبلغ الميزانية',carrier_name:'الناقل',trips_count:'عدد الرحلات',settle_date:'تاريخ التسوية',letter_date:'تاريخ الخطاب',due_amount:'المبلغ المستحق',fee_amount:'رسوم التحصيل',dunning_amount:'مبلغ المطالبة',customer_name:'العميل',is_active:'نشط',phone:'الهاتف',carrier_id:'معرف الناقل',settlements_count:'عدد التسويات',settlements_total:'إجمالي المبالغ'};
 function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function label(k){return LBL[k]||String(k).replace(/_/g,' ')}
 function fmt(v){
  if(v===null||v===undefined||v==='')return '-';
  if(typeof v==='number')return (Math.round(v*100)/100).toLocaleString('en-US');
  if(typeof v==='boolean')return v?'نعم':'لا';
  if(typeof v==='object'){try{return esc(JSON.stringify(v).slice(0,60))}catch(e){return '-'}}
  var s=String(v);
  if(/^\d{4}-\d{2}-\d{2}T/.test(s))return s.slice(0,10);
  return esc(s);
 }
 function rowsOf(res){
  if(!res)return [];
  var keys=['rows','data','items','orders','notes','trips','result','list'];
  for(var i=0;i<keys.length;i++){ var v=res[keys[i]]; if(Array.isArray(v))return v; }
  if(Array.isArray(res))return res;
  return [];
 }
 function colsOf(rows){
  var seen={},out=[];
  rows.slice(0,5).forEach(function(r){ if(!r||typeof r!=='object')return;
   Object.keys(r).forEach(function(k){ if(seen[k])return; seen[k]=1; out.push(k); }); });
  if(out.length>14)out=out.slice(0,14);
  return out;
 }
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function paint(){
  try{
   var r=route(), cfg=CFG[r];
   var scr=document.getElementById('screen'); if(!scr)return;
   var host=scr.querySelector('#ls595');
   if(window.__closedScreens&&window.__closedScreens[r]){ if(host)host.remove(); return; }
   if(cfg===undefined){ if(host)host.remove(); return; }
   var hideSib=function(){
    Array.prototype.slice.call(scr.children).forEach(function(ch){
     if(ch.id==='ls595')return;
     /* v1072: v980 هو اللى بيرسم الشاشات دى (وبيقفل ls595 بنفسه) — كان بيخفى جسمه فيفضل الشاشة فاضية */
     if(ch.id==='v980body')return;
     if(ch.classList&&ch.classList.contains('phead'))return;
     if(ch.style.display!=='none')ch.style.display='none';
    });
   };
   if(host){ if(host.getAttribute('data-r')===r){ hideSib(); return; } host.remove(); }
   hideSib();
   host=document.createElement('div'); host.id='ls595'; host.setAttribute('data-r',r); scr.appendChild(host);
   var setCount=function(v){
    try{
     var b=scr.querySelector('.phead .ptitle .count');
     if(!b)return;
     if(v===null){ b.style.display='none'; return; }
     b.style.display='';
     var t=String(v);
     if((b.textContent||'').trim()!==t)b.textContent=t;
    }catch(e){try{window.__swallow&&window.__swallow('L20018',e)}catch(_){}}
   };
   setCount(null);
   host.innerHTML='<div class="card sec"><div class="phead"><div><b style="font-size:13px">بيانات مباشرة</b></div><div class="acts"><input class="ctl" id="ls595q" placeholder="بحث" style="max-width:220px"><button class="b p" id="ls595go">تحديث</button></div></div><div id="ls595b" style="margin-top:10px"><div class="mut">بيتم التحميل…</div></div></div>';
   var body=host.querySelector('#ls595b'), page=1, size=50;

   function load(){
    if(window.__closedScreens&&window.__closedScreens[route()])return;
    var q=(host.querySelector('#ls595q').value||'').trim()||null;
    body.innerHTML='<div class="mut">بيتم التحميل…</div>';
    var req;
    if(cfg.table){ req=SB.table(cfg.table,'select=*&limit=200'); }
    else { req=SB.rpc(cfg.rpc,cfg.args(q,page,size)); }
    Promise.resolve(req).then(function(res){
     var er=res&&res.error;
     if(er){ var em=(er.message||er.details||er.hint||''); if(!em){try{em=JSON.stringify(er)}catch(e2){em='مقدرناش نحمّل البيانات — جرّب تحديث الشاشة'}}
      setCount(null);
      body.innerHTML='<div style="padding:10px;border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;font-size:12.5px">'+esc(em)+'</div>'; return; }
     var rows=rowsOf(res);
     if(cfg.table&&q){
      var ql=q.toLowerCase();
      rows=rows.filter(function(row){ try{ return JSON.stringify(row).toLowerCase().indexOf(ql)>-1 }catch(e){ return false } });
     }
     setCount(rows.length);
     if(!rows.length){ body.innerHTML=(window.__emptyState?window.__emptyState('filter'):'<div class="mut" style="padding:14px 0;text-align:center">مفيش بيانات للفترة</div>'); return; }
     var cols=colsOf(rows);
     if(!cols.length){ body.innerHTML='<div class="mut" style="padding:14px 0;text-align:center">رجّع '+rows.length+' سجل بدون حقول معروفة</div>'; return; }
     var head='<tr>'+cols.map(function(c){return '<th>'+esc(label(c))+'</th>'}).join('')+'</tr>';
     var bodyRows=rows.map(function(row){return '<tr>'+cols.map(function(c){return '<td style="white-space:normal">'+fmt(row[c])+'</td>'}).join('')+'</tr>'}).join('');
     body.innerHTML='<div class="mut" style="margin-bottom:6px">'+rows.length+' سجل</div><div class="tw" style="overflow:auto"><table style="table-layout:auto;width:100%"><thead>'+head+'</thead><tbody>'+bodyRows+'</tbody></table></div>';
    }).catch(function(e){
     var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
     body.innerHTML='<div style="padding:10px;border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;font-size:12.5px">'+esc(m)+'</div>';
    });
   }
   host.addEventListener('click',function(ev){ if(ev.target&&ev.target.id==='ls595go'){page=1;load();} });
   load();
  }catch(e){try{window.__swallow&&window.__swallow('L20054',e)}catch(_){}}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&_o.__ls595===undefined){
  var w=function(r,t){ var out=_o.apply(this,arguments); try{paint()}catch(e){try{window.__swallow&&window.__swallow('L20058',e)}catch(_){}} return out; };
  try{w.__ls595=1}catch(e){try{window.__swallow&&window.__swallow('L20059',e)}catch(_){}}
  window.openRoute=w;
 }
 if(typeof window.__ls595hook!=='function'){ window.__ls595hook=paint; }
 setTimeout(paint,400);
 setInterval(function(){ try{ paint(); }catch(e){try{window.__swallow&&window.__swallow('L20064',e)}catch(_){}} },700);
})();

;

(function(){
 if(window.__fix600)return; window.__fix600=1;
 var W_STATIC='الشاشة دي مبنية على بيانات ثابتة — مفيش حاجة تتحدّث';
 var W_VIEW='العرض البديل (كارت) مش مبني في الشاشة دي';
 var W_TREE='مفيش شجرة معروضة في الشاشة دي عشان تتطوي';
 var W_DIST='التوزيع التلقائي مش مبني — التوزيع بيتم سطر سطر';
 var NAV={
  'report-balance-sheet':[['[data-crumb="reports"]','reports']],
  'report-trial-balance':[['[data-crumb="reports"]','reports']]
 };
 var OFF={
  'countries':[['[data-act="refresh"]',W_STATIC]],
  'project-types':[['[data-act="refresh"]',W_STATIC]],
  'cost-centers':[['[data-act="ccfold"]',W_TREE]],
  'profit-dist':[['[data-act="pdall"]',W_DIST]]
 };
 var OFFBTN={
  'asset-cap':'عرض قائمة','asset-maint':'عرض قائمة','asset-repairs':'عرض قائمة',
  'dunning':'عرض قائمة','salary-slips':'عرض قائمة','settlement-cancel':'عرض قائمة'
 };
 function findBtn(scr,label){
  var bs=scr.querySelectorAll('button,[data-act]');
  for(var i=0;i<bs.length;i++){ if(((bs[i].innerText||'').trim())===label) return bs[i]; }
  return null;
 }
 function off(el,why){
  if(!el||el.getAttribute('data-fix600')==='off')return;
  el.setAttribute('data-fix600','off');
  el.title=why; el.setAttribute('aria-label',why);
  try{ el.setAttribute('aria-disabled','true'); el.disabled=true; }catch(e){try{window.__swallow&&window.__swallow('L20097',e)}catch(_){}}
  el.style.opacity='.5'; el.style.cursor='not-allowed';
 }
 function apply(){
  var r; try{ r=String(ROUTE||'') }catch(e){ return }
  var scr=document.getElementById('screen'); if(!scr||!r)return;
  (NAV[r]||[]).forEach(function(x){
   var el=scr.querySelector(x[0]);
   if(el&&el.getAttribute('data-fix600')!=='nav'){
    el.setAttribute('data-fix600','nav');
    el.style.cursor='pointer';
    el.addEventListener('click',function(ev){ ev.preventDefault(); try{ openRoute(x[1]) }catch(e){try{window.__swallow&&window.__swallow('L20108',e)}catch(_){}} });
   }
  });
  (OFF[r]||[]).forEach(function(x){
   [].forEach.call(scr.querySelectorAll(x[0]),function(el){ off(el,x[1]) });
  });
  var lb=OFFBTN[r];
  if(lb){ var b=findBtn(scr,lb); if(b) off(b,W_VIEW); }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&_o.__fix600===undefined){
  var w=function(){ var out=_o.apply(this,arguments); setTimeout(apply,80); return out; };
  try{w.__fix600=1}catch(e){try{window.__swallow&&window.__swallow('L20120',e)}catch(_){}}
  window.openRoute=w;
 }
 try{ document.documentElement.setAttribute('data-fix600-loaded','1'); }catch(e){try{window.__swallow&&window.__swallow('L20123',e)}catch(_){}}
 setInterval(apply,900);
 setTimeout(apply,600);
})();

;

(function(){
 if(window.__fix601)return; window.__fix601=1;
 function say(m){ try{ if(typeof toast==='function') toast(m); }catch(e){try{window.__swallow&&window.__swallow('L20131',e)}catch(_){}} }
 function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
 function rowsOf(res){
  if(!res)return [];
  var keys=['rows','data','items','territories','list','result'];
  for(var i=0;i<keys.length;i++){ if(Array.isArray(res[keys[i]]))return res[keys[i]]; }
  if(Array.isArray(res))return res;
  return [];
 }
 var LBL={id:'المعرف',code:'الكود',name:'الاسم',name_ar:'الاسم بالعربية',territory_name:'المنطقة',
  parent_id:'المنطقة الأب',is_active:'نشط',created_at:'تاريخ الإنشاء',notes:'ملاحظات',region:'المنطقة'};
 function label(k){ return LBL[k]||String(k).replace(/_/g,' ') }
 function fmt(v){
  if(v===null||v===undefined||v==='')return '-';
  if(typeof v==='number')return (Math.round(v*100)/100).toLocaleString('en-US');
  if(typeof v==='boolean')return v?'نعم':'لا';
  if(typeof v==='object'){ try{ return esc(JSON.stringify(v).slice(0,50)) }catch(e){ return '-' } }
  return esc(v);
 }
 function table(rows){
  if(!rows.length) return (window.__emptyState?window.__emptyState('filter'):'<div class="mut" style="padding:14px;text-align:center">مفيش بيانات للفترة</div>');
  var cols=[]; var seen={};
  rows.slice(0,5).forEach(function(r){ if(r&&typeof r==='object'){ Object.keys(r).forEach(function(k){ if(!seen[k]){seen[k]=1;cols.push(k)} }) } });
  if(cols.length>10)cols=cols.slice(0,10);
  var head='<tr>'+cols.map(function(c){return '<th>'+esc(label(c))+'</th>'}).join('')+'</tr>';
  var body=rows.map(function(r){ return '<tr>'+cols.map(function(c){return '<td style="white-space:normal">'+fmt(r[c])+'</td>'}).join('')+'</tr>' }).join('');
  return '<div class="mut" style="margin-bottom:6px">'+rows.length+' سجل</div><div class="tw" style="overflow:auto"><table style="table-layout:auto;width:100%"><thead>'+head+'</thead><tbody>'+body+'</tbody></table></div>';
 }

 function territories(panel){
  if(!panel)return;
  if(panel.querySelector('#terr601'))return;
  var box=document.createElement('div');
  box.id='terr601';
  box.innerHTML='<div class="phead" style="margin-bottom:10px"><div><h3 style="font-size:15px">المناطق</h3></div><div class="acts"><input class="ctl" id="terr601q" placeholder="بحث" style="max-width:200px"><button class="b p" id="terr601go">تحديث</button></div></div><div id="terr601b"><div class="mut">بيتم التحميل…</div></div>';
  panel.innerHTML='';
  panel.appendChild(box);
  var body=box.querySelector('#terr601b');
  function load(){
   var q=(box.querySelector('#terr601q').value||'').trim()||null;
   body.innerHTML='<div class="mut">بيتم التحميل…</div>';
   Promise.resolve(SB.rpc('rpc_territories_list',{p_search:q,p_page:1,p_size:100})).then(function(res){
    if(res&&res.error){ body.innerHTML='<div style="padding:10px;border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;font-size:12.5px">'+esc(res.error.message||res.error.details||'')+'</div>'; return; }
    body.innerHTML=table(rowsOf(res));
   }).catch(function(e){ body.innerHTML='<div style="padding:10px;border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;font-size:12.5px">خطأ: '+esc(e&&e.message||'')+'</div>'; });
  }
  box.addEventListener('click',function(ev){ if(ev.target&&ev.target.id==='terr601go') load(); });
  load();
 }

 function leaveView(){
  var scr=document.getElementById('screen'); if(!scr)return;
  if(scr.getAttribute('data-lv601')==='1')return;
  scr.setAttribute('data-lv601','1');
  var row=window.__lvRow;
  var host=scr.querySelector('[data-form]')||scr;
  var card=document.createElement('div');
  card.className='card sec';
  card.style.cssText='margin-bottom:14px';
  var h='<h4 style="margin:0 0 10px">تفاصيل الطلب</h4>';
  if(row&&row.length){
   h+='<div class="tw" style="overflow:auto"><table style="width:100%"><thead><tr>';
   row.forEach(function(x){ h+='<th>'+esc(x.k)+'</th>' });
   h+='</tr></thead><tbody><tr>';
   row.forEach(function(x){ h+='<td style="white-space:normal">'+esc(x.v)+'</td>' });
   h+='</tr></tbody></table></div>';
  } else {
   h+='<div class="mut" style="padding:10px 0">مفيش طلب محدد — افتح الشاشة من صف في «طلبات الإجازة».</div>';
  }
  h+='<div style="margin-top:12px;display:flex;gap:8px;align-items:center"><button class="b p" id="lvApprove601" disabled style="opacity:.55">اعتماد الطلب</button><span class="mut" style="font-size:11.5px">الاعتماد مش مدعوم في القاعدة — دالة الاعتماد مش موجودة</span></div>';
  card.innerHTML=h;
  host.insertBefore(card, host.firstChild);
 }
 function startProd(){
  var scr=document.getElementById('screen'); if(!scr)return;
  if(scr.getAttribute('data-sp601')==='1')return;
  scr.setAttribute('data-sp601','1');
  var host=scr.querySelector('[data-form]')||scr;
  var note=document.createElement('div');
  note.className='card sec';
  note.style.cssText='margin-bottom:14px;border:1px solid #f0b429;background:#fffbea';
  note.innerHTML='<h4 style="margin:0 0 6px;color:#7a5b00">معالج بدء التشغيل مش مبني</h4><div style="font-size:12.5px;color:#7a5b00">الشاشة دي بتعرض خطوات التشغيل بس، ومفيش منطق بيبعت أمر تشغيل. القاعدة فيها السلسلة كاملة (rpc_work_order_create · start · produce · consume · confirm) — الناقص هو معالج الشاشة، وده محتاج قرار على خطوات التشغيل.</div>';
  host.insertBefore(note, host.firstChild);
  [].forEach.call(scr.querySelectorAll('button'),function(b){ if((b.innerText||'').trim()==='متابعة'){ b.disabled=true; b.title='المعالج مش مبني'; } });
 }

 function captureLeaveRow(ev){
  var tr=ev.target&&ev.target.closest?ev.target.closest('#screen table tbody tr'):null;
  if(!tr)return;
  try{
   var heads=[].map.call(tr.closest('table').querySelectorAll('thead th'),function(th){return (th.innerText||'').trim()});
   var cells=[].map.call(tr.querySelectorAll('td'),function(td){return (td.innerText||'').trim()});
   var row=[];
   for(var i=0;i<cells.length;i++){ row.push({k:heads[i]||('عمود '+(i+1)), v:cells[i]}); }
   window.__lvRow=row;
  }catch(e){try{window.__swallow&&window.__swallow('L20226',e)}catch(_){}}
 }
 function apply(){
  var r; try{ r=String(ROUTE||'') }catch(e){ return }
  var scr=document.getElementById('screen'); if(!scr)return;
  if(r==='leave-requests'){ scr.setAttribute('data-lvlist','1'); }
  if(r==='leave-view'){ leaveView(); }
  if(r==='start-production'){ startProd(); }
 }
 document.addEventListener('click',function(ev){
  var r; try{ r=String(ROUTE||'') }catch(e){ return }
  if(r==='leave-requests'){ captureLeaveRow(ev); return; }
  if(r==='crm-settings'){
   var b=ev.target&&ev.target.closest?ev.target.closest('[data-crm]'):null;
   if(b&&b.getAttribute('data-crm')==='المناطق'){
    setTimeout(function(){
     var panel=document.querySelector('#screen .set .card.sec');
     territories(panel);
    },250);
   }
  }
 },true);
 var _o=window.openRoute;
 if(typeof _o==='function'&&_o.__fix601===undefined){
  var w=function(){ var out=_o.apply(this,arguments); setTimeout(apply,120); return out; };
  try{w.__fix601=1}catch(e){try{window.__swallow&&window.__swallow('L20251',e)}catch(_){}}
  window.openRoute=w;
 }
 setInterval(apply,900);
 setTimeout(apply,700);
})();

;

/* v603: ربط شاشات الأصول — صيانة · إصلاحات · إعادة تقييم · مواقع/حركة */
(function(){
 if(window.__asset603)return; window.__asset603=1;
 function boot(){
  var B=window.__b2, SAVE=window.__svSAVE, H=window.__svHelp;
  if(!B||!SAVE||!H||typeof B.frm!=='function')return false;
  if(window.__asset603done)return true;
  window.__asset603done=1;
  var AS=B.AS||['الأصول','assets'];
  var crumb=B.crumbs, dt=B.dt, frm=B.frm, P2=B.P2;
  var assetsSel=function(id){return '<select class="ctl" id="'+id+'"><option value="">اختر...</option></select>'};
  var inp=function(ph){return '<input class="ctl" placeholder="'+(ph||'')+'">'};
  var numIn=function(ph){return '<input class="ctl" inputmode="decimal" placeholder="'+(ph||'0.00')+'">'};
  var area=function(ph){return '<textarea class="ctl" rows="2" placeholder="'+(ph||'')+'"></textarea>'};
  var pick=function(opts){return '<select class="ctl"><option value="">اختر...</option>'+opts.map(function(o){return '<option>'+o+'</option>'}).join('')+'</select>'};

  function fillAssets(){
   try{
    var scr=document.getElementById('screen'); if(!scr)return;
    var fs=scr.querySelectorAll('.field2');
    for(var i=0;i<fs.length;i++){
     var lb=fs[i].querySelector('label'); if(!lb)continue;
     var t=String(lb.textContent||'').replace(/\*/g,'').trim();
     if(t!=='الأصل')continue;
     var s=fs[i].querySelector('select');
     if(!s||s.getAttribute('data-assets')==='1')continue;
     s.setAttribute('data-assets','1');
     (function(sl){
      SB.rpc('rpc_assets_list',{p_search:null,p_category_id:null,p_status:null,p_page:1,p_size:500}).then(function(res){
       var rows=(res&&(res.rows||res.data||res.items))||[];
       if(!rows.length){
        var e=document.createElement('option'); e.value=''; e.textContent='مفيش أصول مسجلة'; sl.appendChild(e); return;
       }
       for(var k=0;k<rows.length;k++){
        var r=rows[k]||{}; var o=document.createElement('option');
        o.value=r.id||'';
        o.textContent=((r.code?r.code+' — ':'')+(r.name||r.description||r.id||''));
        sl.appendChild(o);
       }
      }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
     })(s);
    }
   }catch(e){try{window.__swallow&&window.__swallow('L20302',e)}catch(_){}}
  }

  function addMoveBtn(){
   try{
    var h=document.getElementById('ls595'); if(!h||h.getAttribute('data-r')!=='asset-locs')return;
    var scr=document.getElementById('screen'); if(!scr)return;
    if(scr.querySelector('[data-am603]'))return;
    var add=scr.querySelector('[data-act="add"]');
    if(!add||!add.parentNode)return;
    var b=document.createElement('button');
    b.type='button'; b.className='b g'; b.setAttribute('data-am603','1');
    b.textContent='نقل أصل';
    b.style.cssText='margin-inline-start:8px';
    var go=function(ev){ ev.preventDefault(); ev.stopPropagation(); try{ window.openRoute('asset-move-new') }catch(e){try{window.__swallow&&window.__swallow('L20316',e)}catch(_){}} };
    b.addEventListener('click',go);
    add.parentNode.insertBefore(b,add.nextSibling);
   }catch(e){try{window.__swallow&&window.__swallow('L20319',e)}catch(_){}}
  }

  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__asset603){
   window.openRoute=function(){
    var r=_o.apply(this,arguments);
    setTimeout(fillAssets,250); setTimeout(fillAssets,800);
    setTimeout(addMoveBtn,250); setTimeout(addMoveBtn,800);
    return r;
   };
   try{_o.__asset603=1}catch(e){try{window.__swallow&&window.__swallow('L20330',e)}catch(_){}}
  }
  setTimeout(function(){fillAssets();addMoveBtn()},1600);

  /* أزرار الإضافة في القوايم القديمة (من غير ما نشيل حاجة) */
  try{
   LISTS['asset-maint'].addTo='asset-maint-new';
   LISTS['asset-repairs'].addTo='asset-repair-new';
  }catch(e){try{window.__swallow&&window.__swallow('L20338',e)}catch(_){}}

  /* 1) صيانة الأصول */
  P2('asset-maint-new','صيانة أصل',function(){return frm('صيانة أصل',[['',3,[
    ['الأصل',assetsSel('f-am-asset'),1],
    ['تاريخ الجدولة',dt(),1],
    ['تاريخ التنفيذ',dt(),0],
    ['النوع',pick(['دورية','وقائية','طارئة']),0],
    ['المورّد',inp('اسم المورّد'),0],
    ['التكلفة',numIn('0.00'),0],
    ['الحالة',pick(['مجدولة','منفذة','ملغية']),0],
    ['ملاحظات',area('ملاحظات'),0]
   ]]],{crumb:crumb(AS,'صيانة الأصول','صيانة أصل'),note:'الحفظ بيسجّل سجل صيانة للأصل. الشاشة مش بتعمل قيد محاسبي.'})},{});
  SAVE['asset-maint-new']={rpc:'rpc_asset_maint_save',need:['الأصل','تاريخ الجدولة'],build:function(L){
    return {p_id:null,p_asset_id:H.val(L,'الأصل')||null,p_scheduled_date:H.date(L,'تاريخ الجدولة'),
      p_done_date:H.date(L,'تاريخ التنفيذ'),p_kind:H.val(L,'النوع')||'دورية',
      p_provider:H.val(L,'المورّد')||null,p_cost:H.n0(H.val(L,'التكلفة')),
      p_status:H.val(L,'الحالة')||'مجدولة',p_notes:H.val(L,'ملاحظات')||null};
  },msg:function(res){
    setTimeout(function(){try{window.openRoute('asset-maint')}catch(e){try{window.__swallow&&window.__swallow('L20357',e)}catch(_){}}},900);
    var id=(res&&(res.id||res.code))||'';
    return 'اتحفظ سجل الصيانة'+(id?(' · '+id):'');
  }};

  /* 2) إصلاحات الأصول */
  P2('asset-repair-new','إصلاح أصل',function(){return frm('إصلاح أصل',[['',3,[
    ['الأصل',assetsSel('f-ar-asset'),1],
    ['تاريخ العطل',dt(),1],
    ['تاريخ الإصلاح',dt(),0],
    ['العطل',inp('وصف العطل'),1],
    ['المورّد',inp('اسم المورّد'),0],
    ['التكلفة',numIn('0.00'),0],
    ['الحالة',pick(['جاري','منتهي','ملغي']),0],
    ['ملاحظات',area('ملاحظات'),0]
   ]]],{crumb:crumb(AS,'إصلاحات الأصول','إصلاح أصل'),note:'الحفظ بيسجّل إصلاح للأصل. الشاشة مش بتعمل قيد محاسبي.'})},{});
  SAVE['asset-repair-new']={rpc:'rpc_asset_repair_save',need:['الأصل','تاريخ العطل','العطل'],build:function(L){
    return {p_id:null,p_asset_id:H.val(L,'الأصل')||null,p_reported_date:H.date(L,'تاريخ العطل'),
      p_repaired_date:H.date(L,'تاريخ الإصلاح'),p_fault:H.val(L,'العطل')||null,
      p_vendor:H.val(L,'المورّد')||null,p_cost:H.n0(H.val(L,'التكلفة')),
      p_status:H.val(L,'الحالة')||'جاري',p_notes:H.val(L,'ملاحظات')||null};
  },msg:function(res){
    setTimeout(function(){try{window.openRoute('asset-repairs')}catch(e){try{window.__swallow&&window.__swallow('L20379',e)}catch(_){}}},900);
    var id=(res&&(res.id||res.code))||'';
    return 'اتحفظ الإصلاح'+(id?(' · '+id):'');
  }};

  /* 3) نقل أصل (شاشة المواقع) */
  P2('asset-move-new','نقل أصل',function(){return frm('نقل أصل',[['',3,[
    ['الأصل',assetsSel('f-amv-asset'),1],
    ['الغرض',inp('سبب النقل / الغرض'),1],
    ['الموقع الجديد',inp('الموقع الجديد'),0],
    ['تاريخ الحركة',dt(),0],
    ['العهدة',inp('العهدة عند مين'),0],
    ['ملاحظات',area('ملاحظات'),0]
   ]]],{crumb:crumb(AS,'المواقع','نقل أصل'),note:'النقل بيسجّل حركة للأصل في سجل الحركات. شاشة المواقع نفسها لسه مالهاش جدول في القاعدة.'})},{});
  SAVE['asset-move-new']={rpc:'rpc_asset_move',need:['الأصل','الغرض'],build:function(L){
    return {p_asset_id:H.val(L,'الأصل')||null,p_purpose:H.val(L,'الغرض')||null,
      p_to_location:H.val(L,'الموقع الجديد')||null,p_movement_date:H.date(L,'تاريخ الحركة'),
      p_custodian:H.val(L,'العهدة')||null,p_notes:H.val(L,'ملاحظات')||null};
  },msg:function(res){
    setTimeout(function(){try{window.openRoute('asset-locs')}catch(e){try{window.__swallow&&window.__swallow('L20398',e)}catch(_){}}},900);
    var id=(res&&(res.id||res.code))||'';
    return 'اتسجلت حركة الأصل'+(id?(' · '+id):'');
  }};

  /* 4) إعادة تقييم الأصل — النموذج موجود، بنوصل حفظه */
  SAVE['asset-reval-new']={rpc:'rpc_asset_reval_save',need:['الأصل','القيمة الجديدة'],build:function(L){
    return {p_id:null,p_asset_id:H.val(L,'الأصل')||null,p_reval_date:H.date(L,'التاريخ'),
      p_new_value:H.n0(H.val(L,'القيمة الجديدة')),p_reason:H.val(L,'سبب التعديل')||null,p_notes:null};
  },msg:function(res){
    var d=null, ks=['difference','diff','delta','value_diff','diff_value','p_difference'];
    for(var i=0;i<ks.length;i++){ if(res&&res[ks[i]]!==undefined&&res[ks[i]]!==null){ d=res[ks[i]]; break; } }
    setTimeout(function(){try{window.openRoute('asset-reval')}catch(e){try{window.__swallow&&window.__swallow('L20410',e)}catch(_){}}},900);
    return 'اتحفظ التعديل'+(d!==null?(' — الفرق '+d):'')+' — مفيش قيد محاسبي: محتاج تحديد حساب إعادة التقييم.';
  }};

  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v604: مواقع · صيانة التصنيع · توقف · ماكينات + ملاحظة إعادة التقييم */
(function(){
 if(window.__mfg604)return; window.__mfg604=1;
 function boot(){
  var B=window.__b2, SAVE=window.__svSAVE, H=window.__svHelp;
  if(!B||!SAVE||!H||typeof B.frm!=='function')return false;
  if(window.__mfg604done)return true;
  window.__mfg604done=1;
  var crumb=B.crumbs, dt=B.dt, frm=B.frm, P2=B.P2;
  var MF=['التصنيع','item-costs'];
  var inp=function(ph){return '<input class="ctl" placeholder="'+(ph||'')+'">'};
  var numIn=function(ph){return '<input class="ctl" inputmode="decimal" placeholder="'+(ph||'0.00')+'">'};
  var area=function(ph){return '<textarea class="ctl" rows="2" placeholder="'+(ph||'')+'"></textarea>'};
  function digits(s){
   var m=String(s||'').replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660)}).match(/\d+/);
   return m?Number(m[0]):null;
  }
  function scr(){return document.getElementById('screen')}
  function fieldOf(label){
   var s=scr(); if(!s)return null;
   var fs=s.querySelectorAll('.field2');
   for(var i=0;i<fs.length;i++){
    var lb=fs[i].querySelector('label'); if(!lb)continue;
    if(String(lb.textContent||'').replace(/\*/g,'').trim()!==label)continue;
    return fs[i].querySelector('input,select,textarea');
   }
   return null;
  }
  /* الماكينات: من القاعدة، ولو فاضية نقول للمستخدم */
  function fillWs(){
   try{
    var el=fieldOf('الماكينة'); if(!el||el.getAttribute('data-ws')==='1')return;
    el.setAttribute('data-ws','1');
    SB.rpc('rpc_workstations_list',{p_search:null}).then(function(res){
     var rows=(res&&(res.rows||res.data||res.items))||[];
     el.innerHTML='';
     if(!rows.length){
      var o=document.createElement('option'); o.value=''; o.textContent='مفيش ماكينات مسجّلة — أضف ماكينة الأول'; el.appendChild(o);
      addWsBtn(); return;
     }
     var p=document.createElement('option'); p.value=''; p.textContent='اختر...'; el.appendChild(p);
     rows.forEach(function(r){
      var o=document.createElement('option'); o.value=r.id||''; o.textContent=r.name||r.code||r.id||'';
      el.appendChild(o);
     });
    }).catch(function(){
     el.innerHTML='<option value="">تعذر تحميل الماكينات</option>';
    });
   }catch(e){try{window.__swallow&&window.__swallow('L20470',e)}catch(_){}}
  }
  function addWsBtn(){
   try{
    var el=fieldOf('الماكينة'); if(!el)return;
    var box=el.closest('.field2')||el.parentNode;
    if(!box||box.querySelector('[data-wsadd]'))return;
    var b=document.createElement('button');
    b.type='button'; b.className='b g'; b.setAttribute('data-wsadd','1');
    b.textContent='إضافة ماكينة';
    b.style.cssText='margin-top:6px';
    b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{window.openRoute('workstation-new')}catch(e){try{window.__swallow&&window.__swallow('L20481',e)}catch(_){}}});
    box.appendChild(b);
   }catch(e){try{window.__swallow&&window.__swallow('L20483',e)}catch(_){}}
  }
  /* ملاحظة إعادة التقييم على الشاشة نفسها */
  function noteReval(){
   try{
    var s=scr(); if(!s||s.querySelector('[data-rvn603]'))return;
    if(!s.querySelector('[data-form]'))return;
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    if(t.indexOf('تعديل قيمة')<0)return;
    var n=document.createElement('div');
    n.setAttribute('data-rvn603','1'); n.className='note'; n.style.cssText='margin-bottom:14px';
    n.textContent='مفيش قيد محاسبي من الشاشة دي: إعادة التقييم محتاجة تحديد حساب إعادة التقييم الأول. الحفظ بيسجّل التعديل والفرق بس.';
    var f=s.querySelector('[data-form]');
    f.insertBefore(n,f.firstChild);
   }catch(e){try{window.__swallow&&window.__swallow('L20497',e)}catch(_){}}
  }
  /* كود الموقع: العقد بيقول الكود والاسم لازم يتبعتوا */
  function codeField(){
   try{
    var s=scr(); if(!s)return;
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    if(t.indexOf('موقع جديد')<0)return;
    if(s.querySelector('[data-loc603]'))return;
    var nameEl=fieldOf('اسم الموقع'); if(!nameEl)return;
    var box=nameEl.closest('.field2'); if(!box||!box.parentNode)return;
    var w=document.createElement('div');
    w.className='field2'; w.setAttribute('data-req',''); w.setAttribute('data-loc603','1');
    w.innerHTML='<label>كود الموقع *</label><input class="ctl" placeholder="مثال: LOC-01"><span class="err">هذا الحقل مطلوب</span>';
    box.parentNode.insertBefore(w,box);
   }catch(e){try{window.__swallow&&window.__swallow('L20512',e)}catch(_){}}
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__mfg604){
   window.openRoute=function(){
    var r=_o.apply(this,arguments);
    setTimeout(function(){fillWs();noteReval();codeField()},250);
    setTimeout(function(){fillWs();noteReval();codeField()},800);
    return r;
   };
   try{_o.__mfg604=1}catch(e){try{window.__swallow&&window.__swallow('L20522',e)}catch(_){}}
  }
  setTimeout(function(){fillWs();noteReval();codeField()},1600);

  /* ماكينة جديدة */
  P2('workstation-new','ماكينة جديدة',function(){return frm('ماكينة جديدة',[['',3,[
    ['اسم الماكينة',inp('اسم الماكينة'),1],
    ['سعر الساعة',numIn('0.00'),0],
    ['الطاقة',numIn('0'),0],
    ['ملاحظات',area('ملاحظات'),0]
   ]]],{crumb:crumb(MF,'ماكينات','ماكينة جديدة'),note:'الماكينة بتتسجل في جدول الماكينات، وبعدها تظهر في قوايم الصيانة والتوقف.'})},{});
  SAVE['workstation-new']={rpc:'rpc_workstation_save',need:['اسم الماكينة'],build:function(L){
    return {p_id:null,p_name:H.val(L,'اسم الماكينة')||null,p_hour_rate:H.n0(H.val(L,'سعر الساعة')),
      p_capacity:H.n0(H.val(L,'الطاقة')),p_status:'نشط',p_notes:H.val(L,'ملاحظات')||null};
  },msg:function(){setTimeout(function(){try{window.openRoute('maint-sched')}catch(e){try{window.__swallow&&window.__swallow('L20536',e)}catch(_){}}},900);return 'اتسجلت الماكينة';}};

  /* جدول صيانة */
  SAVE['maint-sched-new']={rpc:'rpc_mfg_maint_save',need:['الماكينة','الموعد القادم'],build:function(L){
    return {p_id:null,p_kind:'جدول',p_workstation_id:H.val(L,'الماكينة')||null,p_maint_type:null,
      p_recurrence_days:digits(H.val(L,'التكرار')),p_next_due_date:H.date(L,'الموعد القادم'),
      p_performed_date:null,p_cost:null,p_provider:null,p_status:'مجدول',p_notes:null};
  },msg:function(){setTimeout(function(){try{window.openRoute('maint-sched')}catch(e){try{window.__swallow&&window.__swallow('L20543',e)}catch(_){}}},900);return 'اتحفظ جدول الصيانة';}};

  /* سجل صيانة */
  SAVE['maint-log-new']={rpc:'rpc_mfg_maint_save',need:['الماكينة','نوع الصيانة','التاريخ'],build:function(L){
    return {p_id:null,p_kind:'سجل',p_workstation_id:H.val(L,'الماكينة')||null,p_maint_type:H.val(L,'نوع الصيانة')||null,
      p_recurrence_days:null,p_next_due_date:null,p_performed_date:H.date(L,'التاريخ'),
      p_cost:H.n0(H.val(L,'التكلفة')),p_provider:null,p_status:'مكتمل',p_notes:null};
  },msg:function(){setTimeout(function(){try{window.openRoute('maint-logs')}catch(e){try{window.__swallow&&window.__swallow('L20550',e)}catch(_){}}},900);return 'اتحفظ سجل الصيانة';}};

  /* توقف */
  SAVE['downtime-new']={rpc:'rpc_mfg_downtime_save',need:['الماكينة','التاريخ','المدة (دقيقة)','السبب'],build:function(L){
    return {p_id:null,p_workstation_id:H.val(L,'الماكينة')||null,p_work_order_id:null,
      p_downtime_date:H.date(L,'التاريخ'),p_minutes:H.n0(H.val(L,'المدة (دقيقة)')),
      p_reason:H.val(L,'السبب')||null,p_notes:null};
  },msg:function(){setTimeout(function(){try{window.openRoute('downtime')}catch(e){try{window.__swallow&&window.__swallow('L20557',e)}catch(_){}}},900);return 'اتحفظ سجل التوقف';}};

  /* موقع جديد */
  SAVE['location-new']={rpc:'rpc_locations_save',need:['كود الموقع','اسم الموقع'],build:function(L){
    return {p_id:null,p_code:H.val(L,'كود الموقع')||null,p_name:H.val(L,'اسم الموقع')||null,p_kind:null,
      p_parent_id:null,p_is_group:null,p_is_container:null,p_address:null,p_responsible:null,
      p_warehouse_id:null,p_latitude:H.n0(H.val(L,'خط العرض')),p_longitude:H.n0(H.val(L,'خط الطول')),
      p_area:H.n0(H.val(L,'المساحة')),p_area_uom:H.val(L,'وحدة قياس المساحة')||null,p_notes:null};
  },msg:function(){setTimeout(function(){try{window.openRoute('locations')}catch(e){try{window.__swallow&&window.__swallow('L20565',e)}catch(_){}}},900);return 'اتحفظ الموقع';}};

  /* شاشة مواقع (قايمة) */
  try{
   /* v1483: L2 مش موجودة — تسجيل شاشة locations اتشال، محتاج ميزة */
  }catch(e){try{window.__swallow&&window.__swallow('L20573',e)}catch(_){}}
  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v605: نوع الموقع + قايمة المواقع في التنقل */
(function(){
 if(window.__loc605)return; window.__loc605=1;
 function boot(){
  var B=window.__b2, SAVE=window.__svSAVE, H=window.__svHelp;
  if(!B||!SAVE||!H)return false;
  if(window.__loc605done)return true;
  window.__loc605done=1;

  /* نوع الموقع */
  function kindField(){
   try{
    var s=document.getElementById('screen'); if(!s)return;
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    if(t.indexOf('موقع جديد')<0)return;
    if(s.querySelector('[data-loc603k]'))return;
    var fs=s.querySelectorAll('.field2'), nameBox=null;
    for(var i=0;i<fs.length;i++){
     var lb=fs[i].querySelector('label');
     if(lb&&String(lb.textContent||'').replace(/\*/g,'').trim()==='اسم الموقع'){ nameBox=fs[i]; break; }
    }
    if(!nameBox||!nameBox.parentNode)return;
    var w=document.createElement('div');
    w.className='field2'; w.setAttribute('data-loc603k','1');
    w.innerHTML='<label>نوع الموقع</label><select class="ctl"><option value="">اختر...</option>'+
      ['مخزن','فرع','ورشة','مكتب','أخرى'].map(function(k){return '<option>'+k+'</option>'}).join('')+
      '</select><span class="err">هذا الحقل مطلوب</span>';
    nameBox.parentNode.insertBefore(w,nameBox.nextSibling);
   }catch(e){try{window.__swallow&&window.__swallow('L20610',e)}catch(_){}}
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__loc605){
   window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(kindField,250);setTimeout(kindField,800);return r};
   try{_o.__loc605=1}catch(e){try{window.__swallow&&window.__swallow('L20615',e)}catch(_){}}
  }
  setTimeout(kindField,1600);

  /* p_kind مع الحفظ */
  try{
   var cfg=SAVE['location-new'];
   if(cfg&&!cfg.__k){
    var oldBuild=cfg.build;
    cfg.build=function(L){ var a=oldBuild(L); a.p_kind=H.val(L,'نوع الموقع')||null; return a; };
    cfg.__k=1;
   }
  }catch(e){try{window.__swallow&&window.__swallow('L20627',e)}catch(_){}}

  /* قايمة المواقع في التنقل الجانبي */
  try{
   var nav=document.querySelectorAll('#nav .item');
   var b=null;
   for(var i=0;i<nav.length;i++){ if(nav[i].title==='الأصول'){ b=nav[i]; break; } }
   if(b&&b.nextElementSibling&&b.nextElementSibling.firstElementChild){
    var d=b.nextElementSibling.firstElementChild;
    var has=false;
    for(var j=0;j<d.children.length;j++){ if(String(d.children[j].textContent||'').trim()==='المواقع'){ has=true; break; } }
    if(!has){
     var x=document.createElement('button');
     x.dataset.todo=''; x.textContent='المواقع';
     var ref=null;
     for(var k=0;k<d.children.length;k++){ if(String(d.children[k].textContent||'').trim()==='إصلاحات الأصول'){ ref=d.children[k]; break; } }
     if(ref)ref.after(x); else d.append(x);
    }
   }
   if(B.rt)B.rt('الأصول',{'المواقع':'locations'});
  }catch(e){try{window.__swallow&&window.__swallow('L20647',e)}catch(_){}}
  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v606: ربط شاشات HR — التعيين · قوالب التعيين · العمل الإضافي · المزايا */
(function(){
 if(window.__hr606)return; window.__hr606=1;
 function boot(){
  var B=window.__b2, SAVE=window.__svSAVE, H=window.__svHelp;
  if(!B||!SAVE||!H||typeof B.frm!=='function')return false;
  if(window.__hr606done)return true;
  window.__hr606done=1;
  var HR=B.HR||['الموارد البشرية','employees'];
  var crumb=B.crumbs, dt=B.dt, frm=B.frm, P2=B.P2;
  var inp=function(ph){return '<input class="ctl" placeholder="'+(ph||'')+'">'};
  var numIn=function(ph){return '<input class="ctl" inputmode="decimal" placeholder="'+(ph||'0')+'">'};
  var area=function(ph){return '<textarea class="ctl" rows="2" placeholder="'+(ph||'')+'"></textarea>'};
  var pick=function(o){return '<select class="ctl"><option value="">اختر...</option>'+o.map(function(x){return '<option>'+x+'</option>'}).join('')+'</select>'};
  var empSel=function(){return '<select class="ctl" data-emp-pick="1"><option value="">اختر...</option></select>'};
  function scr(){return document.getElementById('screen')}

  /* موظفين من القاعدة */
  function fillEmps(){
   try{
    var s=scr(); if(!s)return;
    var els=s.querySelectorAll('select[data-emp-pick]');
    for(var i=0;i<els.length;i++){
     var el=els[i]; if(el.getAttribute('data-loaded')==='1')continue;
     el.setAttribute('data-loaded','1');
     (function(e){
      SB.rpc('rpc_employees_list',{p_search:null,p_page:1,p_size:500}).then(function(res){
       var rows=(res&&(res.rows||res.data||res.items))||[];
       e.innerHTML='<option value="">اختر...</option>';
       if(!rows.length){ var o=document.createElement('option'); o.value=''; o.textContent='مفيش موظفين مسجلين'; e.appendChild(o); return; }
       rows.forEach(function(r){ var o=document.createElement('option'); o.value=r.id||''; o.textContent=((r.code?r.code+' — ':'')+(r.name||r.full_name||r.id||'')); e.appendChild(o); });
      }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
     })(el);
    }
   }catch(e){try{window.__swallow&&window.__swallow('L20690',e)}catch(_){}}
  }
  /* كود المستند للفورمات اللي ملهاش حقل كود */
  function codeField(){
   try{
    var s=scr(); if(!s)return;
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    var want=(t.indexOf('تعيين جديد')>=0)||(t.indexOf('قالب تهيئة')>=0);
    if(!want||s.querySelector('[data-hrc603]'))return;
    var fs=s.querySelectorAll('.field2'); if(!fs.length)return;
    var first=fs[0];
    var w=document.createElement('div');
    w.className='field2'; w.setAttribute('data-req',''); w.setAttribute('data-hrc603','1');
    w.innerHTML='<label>الكود *</label><input class="ctl" placeholder="مثال: HR-ONB-01"><span class="err">هذا الحقل مطلوب</span>';
    first.parentNode.insertBefore(w,first);
   }catch(e){try{window.__swallow&&window.__swallow('L20705',e)}catch(_){}}
  }
  function addBtn(route,label,mark){
   try{
    var s=scr(); if(!s||s.querySelector('['+mark+']'))return;
    var host=s.querySelector('.phead .acts')||s.querySelector('.phead');
    if(!host)return;
    var b=document.createElement('button');
    b.type='button'; b.className='b p'; b.setAttribute(mark,'1'); b.textContent=label;
    b.style.cssText='margin-inline-start:8px';
    b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{window.openRoute(route)}catch(e){try{window.__swallow&&window.__swallow('L20715',e)}catch(_){}}});
    host.appendChild(b);
   }catch(e){try{window.__swallow&&window.__swallow('L20717',e)}catch(_){}}
  }
  function extra(){
   try{
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    if(t.indexOf('العمل الإضافي')>=0||t.indexOf('ساعات إضافية')>=0)addBtn('overtime-new','تسجيل ساعات إضافية','data-ot606');
    if(t.indexOf('المزايا')>=0)addBtn('benefits-new','طلب مزايا جديد','data-bn606');
   }catch(e){try{window.__swallow&&window.__swallow('L20724',e)}catch(_){}}
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__hr606){
   window.openRoute=function(){
    var r=_o.apply(this,arguments);
    setTimeout(function(){fillEmps();codeField();extra()},250);
    setTimeout(function(){fillEmps();codeField();extra()},800);
    return r;
   };
   try{_o.__hr606=1}catch(e){try{window.__swallow&&window.__swallow('L20734',e)}catch(_){}}
  }
  setTimeout(function(){fillEmps();codeField();extra()},1600);

  /* التعيين */
  SAVE['join-new']={rpc:'rpc_hr_onboarding_save',need:['الكود','الموظف','تاريخ المباشرة'],build:function(L){
    return {p_id:null,p_code:H.val(L,'الكود')||null,p_employee_id:H.val(L,'الموظف')||null,
      p_department_id:H.val(L,'القسم')||null,p_job_title_id:H.val(L,'المسمى الوظيفي')||null,
      p_grade_id:H.val(L,'الدرجة')||null,p_start_date:H.date(L,'تاريخ المباشرة'),
      p_status:'مسودة',p_notes:null};
  },msg:function(){setTimeout(function(){try{window.openRoute('onboarding')}catch(e){try{window.__swallow&&window.__swallow('L20744',e)}catch(_){}}},900);return 'اتحفظ التعيين كمسودة — اعتماده بيسجّل الحالة بس، ومش بيغيّر بيانات الموظف.';}};

  /* قالب تهيئة */
  SAVE['template-new']={rpc:'rpc_hr_onboard_tpl_save',need:['الكود','اسم القالب'],build:function(L){
    return {p_id:null,p_code:H.val(L,'الكود')||null,p_name:H.val(L,'اسم القالب')||null,
      p_department_id:H.val(L,'القسم')||null,p_tasks_count:H.n0(H.val(L,'عدد المهام')),
      p_notes:null};
  },msg:function(){setTimeout(function(){try{window.openRoute('onboarding-tpl')}catch(e){try{window.__swallow&&window.__swallow('L20751',e)}catch(_){}}},900);return 'اتحفظ قالب التهيئة';}};

  /* العمل الإضافي */
  P2('overtime-new','تسجيل ساعات إضافية',function(){return frm('تسجيل ساعات إضافية',[['',3,[
    ['الكود',inp('مثال: OT-00001'),1],
    ['الموظف',empSel(),1],
    ['التاريخ',dt(),1],
    ['من',dt(),0],
    ['إلى',dt(),0],
    ['الساعات',numIn('0'),1],
    ['الحالة',pick(['مسودة','معتمد','ملغي']),0],
    ['ملاحظات',area('ملاحظات'),0]
   ]]],{crumb:crumb(HR,'العمل الإضافي','تسجيل ساعات إضافية'),
   note:'التسجيل والاعتماد بيسجّلوا الحالة والوقت بس — صفر أثر على الرواتب، وأي استحقاق محتاج قرار صريح على الحساب.'})},{});
  SAVE['overtime-new']={rpc:'rpc_hr_overtime_save',need:['الكود','الموظف','التاريخ','الساعات'],build:function(L){
    return {p_id:null,p_code:H.val(L,'الكود')||null,p_employee_id:H.val(L,'الموظف')||null,
      p_record_date:H.date(L,'التاريخ'),p_period_start:H.date(L,'من'),p_period_end:H.date(L,'إلى'),
      p_hours:H.n0(H.val(L,'الساعات')),p_status:H.val(L,'الحالة')||'مسودة',p_notes:H.val(L,'ملاحظات')||null};
  },msg:function(){setTimeout(function(){try{window.openRoute('overtime')}catch(e){try{window.__swallow&&window.__swallow('L20769',e)}catch(_){}}},900);return 'اتسجل العمل الإضافي — من غير أي أثر على الرواتب.';}};

  /* المزايا */
  P2('benefits-new','طلب مزايا جديد',function(){return frm('طلب مزايا جديد',[['',3,[
    ['الكود',inp('مثال: BN-00001'),1],
    ['الموظف',empSel(),1],
    ['تاريخ الطلب',dt(),1],
    ['فترة الصرف من',dt(),0],
    ['فترة الصرف إلى',dt(),0],
    ['أقصى مزايا',numIn('0.00'),0],
    ['المبلغ',numIn('0.00'),1],
    ['الحالة',pick(['مسودة','مرسل','معتمد','ملغي']),0],
    ['ملاحظات',area('ملاحظات'),0]
   ]]],{crumb:crumb(HR,'المزايا','طلب مزايا جديد'),
   note:'الحفظ بيسجّل الطلب بس. الاعتماد بيسجّل الحالة والوقت — مفيش أي استحقاق مالي تلقائي.'})},{});
  SAVE['benefits-new']={rpc:'rpc_hr_benefits_save',need:['الكود','الموظف','تاريخ الطلب','المبلغ'],build:function(L){
    return {p_id:null,p_code:H.val(L,'الكود')||null,p_employee_id:H.val(L,'الموظف')||null,
      p_request_date:H.date(L,'تاريخ الطلب'),p_period_start:H.date(L,'فترة الصرف من'),
      p_period_end:H.date(L,'فترة الصرف إلى'),p_max_amount:H.n0(H.val(L,'أقصى مزايا')),
      p_amount:H.n0(H.val(L,'المبلغ')),p_status:H.val(L,'الحالة')||'مسودة',p_notes:H.val(L,'ملاحظات')||null};
  },msg:function(){setTimeout(function(){try{window.openRoute('benefits')}catch(e){try{window.__swallow&&window.__swallow('L20789',e)}catch(_){}}},900);return 'اتسجل طلب المزايا';}};

  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v607: خطط الإنتاج · إعادة التصنيع + مصدر الدرجة والقسم في التعيين */
(function(){
 if(window.__mfg607)return; window.__mfg607=1;
 function boot(){
  var B=window.__b2, SAVE=window.__svSAVE, H=window.__svHelp;
  if(!B||!SAVE||!H||typeof B.frm!=='function')return false;
  if(window.__mfg607done)return true;
  window.__mfg607done=1;
  var MF=['التصنيع','item-costs'];
  var crumb=B.crumbs, dt=B.dt, frm=B.frm, P2=B.P2;
  var inp=function(ph){return '<input class="ctl" placeholder="'+(ph||'')+'">'};
  var numIn=function(ph){return '<input class="ctl" inputmode="decimal" placeholder="'+(ph||'0')+'">'};
  function scr(){return document.getElementById('screen')}
  function fieldOf(label){
   var s=scr(); if(!s)return null;
   var fs=s.querySelectorAll('.field2');
   for(var i=0;i<fs.length;i++){
    var lb=fs[i].querySelector('label'); if(!lb)continue;
    if(String(lb.textContent||'').replace(/\*/g,'').trim()!==label)continue;
    return fs[i].querySelector('select,input,textarea');
   }
   return null;
  }
  function loadInto(label,rpc,emptyMsg,labelKey){
   var el=fieldOf(label); if(!el||el.tagName!=='SELECT')return;
   if(el.getAttribute('data-src')==='1')return;
   el.setAttribute('data-src','1');
   SB.rpc(rpc,{p_search:null,p_page:1,p_size:500}).then(function(res){
    var rows=(res&&(res.rows||res.data||res.items))||[];
    el.innerHTML='';
    if(!rows.length){ var o=document.createElement('option'); o.value=''; o.textContent=emptyMsg; el.appendChild(o); return; }
    var p=document.createElement('option'); p.value=''; p.textContent='اختر...'; el.appendChild(p);
    rows.forEach(function(r){
     var o=document.createElement('option'); o.value=r.id||'';
     o.textContent=((r.code?r.code+' — ':'')+(r[labelKey]||r.name||r.id||''));
     el.appendChild(o);
    });
   }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
  }
  function hrFields(){
   try{
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    if(t.indexOf('تعيين جديد')<0)return;
    loadInto('الموظف','rpc_employees_list','مفيش موظفين مسجلين','name');
    loadInto('الدرجة','rpc_hr_grades_list','مفيش درجات مسجّلة — أضف درجة الأول','name');
    loadInto('القسم','rpc_hr_departments_list','مفيش أقسام مسجّلة — أضف قسم الأول','name');
   }catch(e){try{window.__swallow&&window.__swallow('L20845',e)}catch(_){}}
  }
  function codeField(){
   try{
    var s=scr(); if(!s)return;
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    var want=(t.indexOf('تعيين جديد')>=0)||(t.indexOf('قالب تهيئة')>=0)||(t.indexOf('خطة إنتاج جديدة')>=0)||(t.indexOf('أمر إعادة تصنيع')>=0);
    if(!want||s.querySelector('[data-hrc603]'))return;
    var fs=s.querySelectorAll('.field2'); if(!fs.length)return;
    var w=document.createElement('div');
    w.className='field2'; w.setAttribute('data-req',''); w.setAttribute('data-hrc603','1');
    w.innerHTML='<label>الكود *</label><input class="ctl" placeholder="كود المستند"><span class="err">هذا الحقل مطلوب</span>';
    fs[0].parentNode.insertBefore(w,fs[0]);
   }catch(e){try{window.__swallow&&window.__swallow('L20858',e)}catch(_){}}
  }
  function note(){
   try{
    var s=scr(); if(!s||s.querySelector('[data-mfn607]'))return;
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    var txt='';
    if(t.indexOf('خطة إنتاج')>=0||t.indexOf('خطط الإنتاج')>=0)txt='خطة الإنتاج ما بتولّدش أوامر تشغيل. «عدد الأوامر» رقم وصفي على الخطة، والأوامر بتتعمل من شاشة أوامر التشغيل بقرار المستخدم. حذف خطة «معتمدة» مرفوض — لازم تتلغي الأول.';
    else if(t.indexOf('إعادة التصنيع')>=0)txt='أمر إعادة التصنيع تسجيل بس: مفيش أمر تشغيل جديد، مفيش صرف خامات، مفيش إدخال منتج. حذف أمر مش «مسودة» مرفوض — لازم يترجع «مسودة» الأول.';
    if(!txt)return;
    var n=document.createElement('div');
    n.setAttribute('data-mfn607','1'); n.className='note'; n.style.cssText='margin-bottom:14px';
    n.textContent=txt;
    var host=s.querySelector('[data-form]')||s.querySelector('#ls595');
    if(!host)return;
    host.insertBefore(n,host.firstChild);
   }catch(e){try{window.__swallow&&window.__swallow('L20874',e)}catch(_){}}
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__mfg607){
   window.openRoute=function(){
    var r=_o.apply(this,arguments);
    setTimeout(function(){hrFields();codeField();note()},250);
    setTimeout(function(){hrFields();codeField();note()},900);
    return r;
   };
   try{_o.__mfg607=1}catch(e){try{window.__swallow&&window.__swallow('L20884',e)}catch(_){}}
  }
  setTimeout(function(){hrFields();codeField();note()},1700);

  /* خطة إنتاج */
  SAVE['plan-new']={rpc:'rpc_mfg_prod_plan_save',need:['الكود','اسم الخطة','من تاريخ','إلى تاريخ'],build:function(L){
    return {p_id:null,p_code:H.val(L,'الكود')||null,p_name:H.val(L,'اسم الخطة')||null,
      p_period_start:H.date(L,'من تاريخ'),p_period_end:H.date(L,'إلى تاريخ'),
      p_orders_count:H.n0(H.val(L,'عدد الأوامر')),p_status:'مسودة',p_notes:null};
  },msg:function(){setTimeout(function(){try{window.openRoute('prod-plans')}catch(e){try{window.__swallow&&window.__swallow('L20893',e)}catch(_){}}},900);return 'اتحفظت الخطة كمسودة — مفيش أوامر تشغيل اتولّدت.';}};

  /* أمر إعادة تصنيع */
  SAVE['rework-new']={rpc:'rpc_mfg_rework_save',need:['الكود','أمر التشغيل الأصلي','الكمية'],build:function(L){
    return {p_id:null,p_code:H.val(L,'الكود')||null,p_work_order_id:H.val(L,'أمر التشغيل الأصلي')||null,
      p_variant_id:H.val(L,'الصنف')||null,p_qty:H.n0(H.val(L,'الكمية')),p_status:'مسودة',p_notes:null};
  },msg:function(){setTimeout(function(){try{window.openRoute('rework')}catch(e){try{window.__swallow&&window.__swallow('L20899',e)}catch(_){}}},900);return 'اتسجل أمر الإعادة — تسجيل بس، مفيش أثر على المخزون.';}};

  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v608: الميزانيات · خطابات المطالبة · تسويات الناقلين */
(function(){
 if(window.__fin608)return; window.__fin608=1;
 function boot(){
  var B=window.__b2, SAVE=window.__svSAVE, H=window.__svHelp;
  if(!B||!SAVE||!H||typeof B.frm!=='function')return false;
  if(window.__fin608done)return true;
  window.__fin608done=1;
  var crumb=B.crumbs, dt=B.dt, frm=B.frm, P2=B.P2;
  var inp=function(ph){return '<input class="ctl" placeholder="'+(ph||'')+'">'};
  var numIn=function(ph){return '<input class="ctl" inputmode="decimal" placeholder="'+(ph||'0.00')+'">'};
  var area=function(ph){return '<textarea class="ctl" rows="2" placeholder="'+(ph||'')+'"></textarea>'};
  var pick=function(o){return '<select class="ctl"><option value="">اختر...</option>'+o.map(function(x){return '<option>'+x+'</option>'}).join('')+'</select>'};
  function scr(){return document.getElementById('screen')}
  function codeField(){
   try{
    var s=scr(); if(!s)return;
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    var want=(t.indexOf('إنشاء ميزانية')>=0)||(t.indexOf('إشعار تحصيل')>=0)||(t.indexOf('تسوية ناقل')>=0);
    if(!want||s.querySelector('[data-finc608]'))return;
    var fs=s.querySelectorAll('.field2'); if(!fs.length)return;
    var w=document.createElement('div');
    w.className='field2'; w.setAttribute('data-req',''); w.setAttribute('data-finc608','1');
    w.innerHTML='<label>الكود *</label><input class="ctl" placeholder="كود المستند"><span class="err">هذا الحقل مطلوب</span>';
    fs[0].parentNode.insertBefore(w,fs[0]);
   }catch(e){try{window.__swallow&&window.__swallow('L20934',e)}catch(_){}}
  }
  function note(){
   try{
    var s=scr(); if(!s||s.querySelector('[data-finn608]'))return;
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    var txt='';
    if(t.indexOf('الميزانيات')>=0||t.indexOf('إنشاء ميزانية')>=0)txt='الميزانية خطة بس: مفيش رقابة على الإنفاق، مفيش حجز، مفيش قيد.';
    else if(t.indexOf('خطابات المطالبة')>=0||t.indexOf('إشعار تحصيل')>=0)txt='خطاب المطالبة سجل متابعة: صفر أثر محاسبي وصفر أثر على رصيد العميل. «مبلغ المطالبة» محسوب في القاعدة (المستحق + الرسوم) وهو عمود قراءة فقط.';
    else if(t.indexOf('تسوية الناقل')>=0)txt='مستند تسجيل لعدد الرحلات والمبلغ. مفيش أثر محاسبي ومفيش حركة دفع لحد ما يترحّل — مش سداد.';
    if(!txt)return;
    var n=document.createElement('div');
    n.setAttribute('data-finn608','1'); n.className='note'; n.style.cssText='margin-bottom:14px';
    n.textContent=txt;
    var host=s.querySelector('[data-form]')||s.querySelector('#ls595');
    if(host)host.insertBefore(n,host.firstChild);
   }catch(e){try{window.__swallow&&window.__swallow('L20950',e)}catch(_){}}
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__fin608){
   window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(function(){codeField();note()},250);setTimeout(function(){codeField();note()},900);return r};
   try{_o.__fin608=1}catch(e){try{window.__swallow&&window.__swallow('L20955',e)}catch(_){}}
  }
  setTimeout(function(){codeField();note()},1700);

  /* الميزانية */
  SAVE['budget-new']={rpc:'rpc_fin_budget_save',need:['الكود','السنة المالية','مبلغ الميزانية (EGP)'],build:function(L){
    return {p_id:null,p_code:H.val(L,'الكود')||null,p_company_id:null,
      p_fiscal_year:H.val(L,'السنة المالية')||null,p_budget_vs:H.val(L,'الميزانية مقابل')||null,
      p_project_id:null,p_cost_center_id:null,p_account_id:null,
      p_amount:H.n0(H.val(L,'مبلغ الميزانية (EGP)')),
      p_over_action_yearly:H.val(L,'الإجراء عند تجاوز الميزانية السنوية')||null,
      p_over_action_monthly:H.val(L,'الإجراء عند تجاوز الميزانية الشهرية')||null,
      p_status:'مسودة',p_notes:null};
  },msg:function(){setTimeout(function(){try{window.openRoute('budgets')}catch(e){try{window.__swallow&&window.__swallow('L20968',e)}catch(_){}}},900);return 'اتحفظت الميزانية كمسودة — مفيش رقابة على الإنفاق، ومفيش قيد.';}};

  /* تسوية الناقل */
  SAVE['carrier-settle-new']={rpc:'rpc_fin_carrier_save',need:['الكود','الناقل','عدد الرحلات','المبلغ'],build:function(L){
    return {p_id:null,p_code:H.val(L,'الكود')||null,p_carrier_name:H.val(L,'الناقل')||null,
      p_supplier_id:null,p_trips_count:H.n0(H.val(L,'عدد الرحلات')),p_amount:H.n0(H.val(L,'المبلغ')),
      p_settle_date:H.date(L,'التاريخ'),p_status:'مسودة',p_notes:null};
  },msg:function(){setTimeout(function(){try{window.openRoute('carrier-settle')}catch(e){try{window.__swallow&&window.__swallow('L20975',e)}catch(_){}}},900);return 'اتسجلت تسوية الناقل — مستند تسجيل، مفيش أثر محاسبي ولا دفعة.';}};

  /* خطاب مطالبة */
  P2('dunning-new','إشعار تحصيل جديد',function(){return frm('إشعار تحصيل جديد',[['',3,[
    ['الكود',inp('مثال: DN-00001'),1],
    ['الاسم',inp('اسم الخطاب'),1],
    ['التاريخ',dt(),1],
    ['المبلغ المستحق',numIn('0.00'),1],
    ['رسوم التحصيل',numIn('0.00'),0],
    ['الحالة',pick(['مسودة','مرسل','ملغي']),0],
    ['ملاحظات',area('ملاحظات'),0]
   ]]],{crumb:crumb(['المحاسبة','chart-of-accounts'],'خطابات المطالبة','إشعار تحصيل جديد'),
   note:'خطاب المطالبة سجل متابعة: صفر أثر محاسبي وصفر أثر على رصيد العميل. مبلغ المطالبة = المستحق + الرسوم وبيتحسب في القاعدة.'})},{});
  SAVE['dunning-new']={rpc:'rpc_fin_dunning_save',need:['الكود','الاسم','التاريخ','المبلغ المستحق'],build:function(L){
    return {p_id:null,p_code:H.val(L,'الكود')||null,p_name:H.val(L,'الاسم')||null,
      p_letter_date:H.date(L,'التاريخ'),p_customer_id:null,
      p_due_amount:H.n0(H.val(L,'المبلغ المستحق')),p_fee_amount:H.n0(H.val(L,'رسوم التحصيل')),
      p_status:H.val(L,'الحالة')||'مسودة',p_notes:H.val(L,'ملاحظات')||null};
  },msg:function(){setTimeout(function(){try{window.openRoute('dunning')}catch(e){try{window.__swallow&&window.__swallow('L20993',e)}catch(_){}}},900);return 'اتسجل خطاب المطالبة — مفيش أثر محاسبي ولا على رصيد العميل.';}};

  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v608b: كود الميزانية + قايمة الناقلين في تسوية الناقل */
(function(){
 if(window.__fin608b)return; window.__fin608b=1;
 function scr(){return document.getElementById('screen')}
 function box(label){
  var s=scr(); if(!s)return null;
  var fs=s.querySelectorAll('.field2');
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label'); if(!lb)continue;
   if(String(lb.textContent||'').replace(/\*/g,'').trim()===label)return fs[i];
  }
  return null;
 }
 function run(){
  try{
   var s=scr(); if(!s)return;
   /* كود على أي فورم فيه «السنة المالية» أو «عدد الرحلات» أو «المبلغ المستحق» */
   var need=(box('السنة المالية')||box('عدد الرحلات')||box('المبلغ المستحق'));
   if(need&&!s.querySelector('[data-finc608]')){
    var w=document.createElement('div');
    w.className='field2'; w.setAttribute('data-req',''); w.setAttribute('data-finc608','1');
    w.innerHTML='<label>الكود *</label><input class="ctl" placeholder="كود المستند"><span class="err">هذا الحقل مطلوب</span>';
    var first=s.querySelector('.field2');
    first.parentNode.insertBefore(w,first);
   }
   /* الناقلين من القاعدة */
   var carBox=box('الناقل');
   if(carBox){
    var el=carBox.querySelector('select');
    if(el&&el.getAttribute('data-car')!=='1'){
     el.setAttribute('data-car','1');
     SB.rpc('rpc_fin_carrier_list',{p_search:null,p_page:1,p_size:500,p_status:null,p_from:null,p_to:null}).then(function(res){
      var rows=(res&&(res.rows||res.data||res.items))||[];
      var seen={},names=[];
      rows.forEach(function(r){var n=r.carrier_name||r.name; if(n&&!seen[n]){seen[n]=1;names.push(n)}});
      el.innerHTML='';
      if(!names.length){var o=document.createElement('option');o.value='';o.textContent='مفيش ناقلين مسجلين لسه — اكتب الاسم في خانة الناقل';el.appendChild(o);return;}
      var p=document.createElement('option');p.value='';p.textContent='اختر...';el.appendChild(p);
      names.forEach(function(n){var o=document.createElement('option');o.value=n;o.textContent=n;el.appendChild(o)});
     }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
    }
   }
  }catch(e){try{window.__swallow&&window.__swallow('L21045',e)}catch(_){}}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__fin608b){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(run,300);setTimeout(run,950);return r};
  try{_o.__fin608b=1}catch(e){try{window.__swallow&&window.__swallow('L21050',e)}catch(_){}}
 }
 setTimeout(run,1800);
})();

;

/* v609: الناقلون · تسوية الناقل بـp_carrier_id · اعتماد الإجازة */
(function(){
 if(window.__v609)return; window.__v609=1;
 function boot(){
  var B=window.__b2, SAVE=window.__svSAVE, H=window.__svHelp;
  if(!B||!SAVE||!H||typeof B.frm!=='function')return false;
  if(window.__v609done)return true;
  window.__v609done=1;
  var crumb=B.crumbs, frm=B.frm, P2=B.P2;
  var inp=function(ph){return '<input class="ctl" placeholder="'+(ph||'')+'">'};
  var area=function(ph){return '<textarea class="ctl" rows="2" placeholder="'+(ph||'')+'"></textarea>'};
  function scr(){return document.getElementById('screen')}
  function box(label){
   var s=scr(); if(!s)return null;
   var fs=s.querySelectorAll('.field2');
   for(var i=0;i<fs.length;i++){
    var lb=fs[i].querySelector('label'); if(!lb)continue;
    if(String(lb.textContent||'').replace(/\*/g,'').trim()===label)return fs[i];
   }
   return null;
  }
  /* الناقلون في تسوية الناقل: id مش نص */
  function fillCarriers(){
   try{
    var b=box('الناقل'); if(!b)return;
    var el=b.querySelector('select'); if(!el||el.getAttribute('data-car2')==='1')return;
    el.setAttribute('data-car2','1');
    SB.rpc('rpc_carrier_list',{p_search:null,p_page:1,p_size:500,p_active:null}).then(function(res){
     var rows=(res&&(res.rows||res.data||res.items))||[];
     el.innerHTML='';
     if(!rows.length){var o=document.createElement('option');o.value='';o.textContent='مفيش ناقلين مسجلين — أضف ناقل الأول';el.appendChild(o);return;}
     var p=document.createElement('option');p.value='';p.textContent='اختر...';el.appendChild(p);
     rows.forEach(function(r){var o=document.createElement('option');o.value=r.id||'';o.textContent=((r.code?r.code+' — ':'')+(r.name||r.id||''));el.appendChild(o)});
    }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
   }catch(e){try{window.__swallow&&window.__swallow('L21092',e)}catch(_){}}
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__v609){
   window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(function(){fillCarriers();fillYears()},300);setTimeout(function(){fillCarriers();fillYears()},950);return r};
   try{_o.__v609=1}catch(e){try{window.__swallow&&window.__swallow('L21097',e)}catch(_){}}
  }
  function fillYears(){
   try{
    var b=box('السنة المالية'); if(!b)return;
    var el=b.querySelector('select'); if(!el||el.getAttribute('data-fy')==='1')return;
    el.setAttribute('data-fy','1');
    var y=new Date().getFullYear();
    el.innerHTML='<option value="">اختر...</option>';
    for(var k=y-1;k<=y+4;k++){ var o=document.createElement('option'); o.value=String(k); o.textContent=String(k); el.appendChild(o); }
   }catch(e){try{window.__swallow&&window.__swallow('L21107',e)}catch(_){}}
  }
  setTimeout(function(){fillCarriers();fillYears()},1800);

  /* شاشة الناقلين */
  try{
   /* v1488: تسجيل شاشة الناقلين رجع — كان اتشال بالغلط فى v1483 (L2 موجودة، سطر 2959) */
   try{
    if(!LISTS['carriers']){
     var _cd={t:'الناقلون',add:'ناقل جديد',addTo:'carrier-new',crumb:crumb(['إدارة الأسطول','vehicles'],'الناقلون'),
      cols:[['الكود',120],['الاسم',200],['الهاتف',140],['عدد التسويات',130],['إجمالي المبالغ',150],['نشط',90]]};
     try{ L2('carriers',_cd,[]) }catch(_lc){ LISTS['carriers']=Object.assign({rows:function(){return []}},_cd) }
    }
   }catch(e){try{window.__swallow&&window.__swallow('L1488car',e)}catch(_){}}
   if(B.rt)B.rt('إدارة الأسطول',{'الناقلون':'carriers'});
  }catch(e){try{window.__swallow&&window.__swallow('L21118',e)}catch(_){}}
  P2('carrier-new','ناقل جديد',function(){return frm('ناقل جديد',[['',3,[
    ['الكود',inp('مثال: CAR-01'),1],
    ['الاسم',inp('اسم الناقل'),1],
    ['الهاتف',inp('الهاتف'),0],
    ['ملاحظات',area('ملاحظات'),0]
   ]]],{crumb:crumb(['إدارة الأسطول','vehicles'],'الناقلون','ناقل جديد'),note:'حذف ناقل عليه تسويات مرفوض — اقفله بدل حذفه (فعّل «مقفول» في التعديل).'})},{});
  SAVE['carrier-new']={rpc:'rpc_carrier_save',need:['الكود','الاسم'],build:function(L){
    return {p_id:null,p_code:H.val(L,'الكود')||null,p_name:H.val(L,'الاسم')||null,
      p_phone:H.val(L,'الهاتف')||null,p_supplier_id:null,p_active:true,p_notes:H.val(L,'ملاحظات')||null};
  },msg:function(){setTimeout(function(){try{window.openRoute('carriers')}catch(e){try{window.__swallow&&window.__swallow('L21128',e)}catch(_){}}},900);return 'اتسجل الناقل';}};

  /* تسوية الناقل: id بدل نص */
  try{
   var cs=SAVE['carrier-settle-new'];
   if(cs&&!cs.__c){
    cs.need=['الكود','الناقل','عدد الرحلات','المبلغ'];
    cs.build=function(L){
     return {p_id:null,p_code:H.val(L,'الكود')||null,p_carrier_id:H.val(L,'الناقل')||null,
      p_supplier_id:null,p_trips_count:H.n0(H.val(L,'عدد الرحلات')),p_amount:H.n0(H.val(L,'المبلغ')),
      p_settle_date:H.date(L,'التاريخ'),p_status:'مسودة',p_notes:null};
    };
    cs.__c=1;
   }
  }catch(e){try{window.__swallow&&window.__swallow('L21142',e)}catch(_){}}

  /* اعتماد الإجازة */
  function leaveBtn(){
   try{
    var s=scr(); if(!s||s.querySelector('[data-lv609]'))return;
    var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
    if(t.indexOf('طلب إجازة')<0&&t.indexOf('تفاصيل الطلب')<0)return;
    var host=s.querySelector('.phead .acts')||s.querySelector('.phead');
    if(!host)return;
    var id=null;
    try{ id=(window.__lvReq&&window.__lvReq.id)||null }catch(e){try{window.__swallow&&window.__swallow('L21153',e)}catch(_){}}
    var b=document.createElement('button');
    b.type='button'; b.className='b p'; b.setAttribute('data-lv609','1'); b.textContent='اعتماد الطلب';
    b.addEventListener('click',function(ev){
     ev.preventDefault(); ev.stopPropagation();
     if(!id){ if(typeof toast==='function')toast('مفيش طلب محدد'); return; }
     SB.rpc('rpc_hr_request_decide',{p_request_id:id,p_decision:'معتمد',p_notes:null}).then(function(){
      if(typeof toast==='function')toast('اتعتمد الطلب — تسجيل الحالة بس، مفيش أثر على الرواتب');
      setTimeout(function(){try{window.openRoute('leave-view')}catch(e){try{window.__swallow&&window.__swallow('L21161',e)}catch(_){}}},800);
     }).catch(function(e){
      var m=(e&&(e.message||e.details))||'خطأ غير معروف';
      if(typeof toast==='function')toast('القاعدة رفضت: '+m);
     });
    });
    host.appendChild(b);
   }catch(e){try{window.__swallow&&window.__swallow('L21168',e)}catch(_){}}
  }
  setTimeout(leaveBtn,1800);

  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v610: مواعيد النسخ الاحتياطي + اعتماد الإجازات من القايمة */
(function(){
 if(window.__v610)return; window.__v610=1;
 function boot(){
  var B=window.__b2, SAVE=window.__svSAVE, H=window.__svHelp;
  if(!B||!SAVE||!H||typeof B.frm!=='function')return false;
  if(window.__v610done)return true;
  window.__v610done=1;
  var crumb=B.crumbs, frm=B.frm, P2=B.P2;
  var inp=function(ph){return '<input class="ctl" placeholder="'+(ph||'')+'">'};
  var numIn=function(ph){return '<input class="ctl" inputmode="numeric" placeholder="'+(ph||'')+'">'};
  function scr(){return document.getElementById('screen')}
  function say(m){ try{ if(typeof window.toast==='function') window.toast(m) }catch(e){try{window.__swallow&&window.__swallow('L21192',e)}catch(_){}} }

  /* ---------- مواعيد النسخ الاحتياطي ---------- */
  P2('backup-settings','مواعيد النسخ الاحتياطي',function(){return frm('مواعيد النسخ الاحتياطي',[['',2,[
    ['الحساب المستخدم حاليًا','<select class="ctl" id="bkAcct"><option value="">بيتم التحميل…</option></select>',0],
    ['كل كام ساعة',numIn('24'),0],
    ['مفعّل',"<select class=\"ctl\"><option value=\"\">اختر...</option><option>مفعّل</option><option>مقفول</option></select>",0],
    ['المواعيد',inp('09:00, 21:00'),0]
   ]]],{crumb:crumb(['الإعدادات','acc-settings'],'مواعيد النسخ الاحتياطي'),note:'دي إعدادات التشغيل التلقائي للنسخ الاحتياطي. آخر التشغيلات بتظهر تحت الفورم.'})+
   '<div class="card sec" style="margin-top:14px"><div class="phead"><div><b>حسابات جوجل درايف المضافة</b> <span class="mut" style="font-size:11px">قايمة اختيار بس — مش بتحدد لوحدها</span></div></div><div id="bkAcctAdd" style="margin-top:10px"><span class="mut">بيتم التحميل…</span></div></div>'+
   '<div class="card sec" style="margin-top:14px"><div class="phead"><div><b>آخر التشغيلات</b></div><div class="acts"><button class="b p" id="bkRun">تحديث</button></div></div><div id="bkRuns" style="margin-top:10px" class="mut">بيتم التحميل…</div></div>'},{});
  SAVE['backup-settings']={rpc:'update_backup_settings',need:[],build:function(L){
    var en=H.val(L,'مفعّل');
    return {p_account_email:H.val(L,'الحساب المستخدم حاليًا')||H.val(L,'حساب جوجل درايف')||null,
      p_interval_hours:H.n0(H.val(L,'كل كام ساعة')),
      p_enabled:((en==='مفعّل'||en==='نعم')?true:((en==='مقفول'||en==='لا')?false:null)),
      p_backup_times:H.val(L,'المواعيد')||null};
  },msg:function(){ setTimeout(function(){ try{ window.__bkTruthAt=0; window.bkTruthPaint&&window.bkTruthPaint(true); }catch(_){} },900); return 'اتحفظت إعدادات النسخ الاحتياطي';}};

  window.bkAcctFill=function(savedEmail){
   try{
    var sel=document.getElementById('bkAcct'); if(!sel)return;
    var keep=(savedEmail!=null&&String(savedEmail)!=='')?String(savedEmail):String(sel.value||'');
    function apply(em){
     var found=false,i;
     for(i=0;i<sel.options.length;i++){ if(sel.options[i].value===em){ found=true; break; } }
     if(em&&!found){ var op=document.createElement('option'); op.value=em;
      op.textContent=em+' — (محفوظ، مش من ضمن الحسابات المتصلة)'; sel.appendChild(op); }
     sel.value=em||'';
    }
    if(sel.__loaded){ apply(keep); return; }
    if(sel.__busy)return;
    sel.__busy=1;
    SB.rpc('rpc_drive_accounts_list',{p_include_inactive:false}).then(function(res){
     var o=(res&&(res.data||res))||{};
     var rows=Array.isArray(o.rows)?o.rows:(Array.isArray(o)?o:[]);
     sel.__loaded=1; sel.__busy=0;
     var note=document.getElementById('bkAcctNote');
     if(!note){
      var f=sel.closest?sel.closest('.field2'):null;
      note=document.createElement('div'); note.id='bkAcctNote'; note.className='mut';
      note.style.cssText='font-size:11.5px;margin-top:4px';
      if(f)f.appendChild(note); else if(sel.parentNode)sel.parentNode.insertBefore(note,sel.nextSibling);
     }
     if(!rows.length){
      sel.innerHTML='<option value="">مفيش حسابات درايف مضافة</option>';
      if(note)note.textContent='مفيش حسابات درايف مضافة. ضيف حساب من الفورم اللى تحت.';
      window.__bkAcctRows=rows;
      try{ window.bkAcctAddPaint&&window.bkAcctAddPaint(); }catch(_){}
      return;
     }
     var h='<option value="">مفيش اختيار</option>';
     rows.forEach(function(x){
      var em=String(x.email||'');
      var dn=String(x.displayName /* عقد مختلط — الاحتياطى مقصود */ ||x.display_name||'');
      h+='<option value="'+em.replace(/"/g,'&quot;')+'">'+(dn?dn+' — ':'')+em+'</option>';
     });
     sel.innerHTML=h;
     if(note)note.textContent='الحسابات المضافة: '+rows.length+'. الاختيار بيتحفظ فى الإعدادات لما تضغط حفظ.';
     window.__bkAcctRows=rows;
     try{ window.bkAcctAddPaint&&window.bkAcctAddPaint(); }catch(_){}
     apply(keep);
    }).catch(function(e){
     sel.__busy=0;
     sel.innerHTML='<option value="">تعذّر تحميل الحسابات</option>';
     var note2=document.getElementById('bkAcctNote');
     if(note2)note2.textContent='النداء فشل: '+String((e&&(e.message||e.details))||'').slice(0,120);
    });
   }catch(e){try{window.__swallow&&window.__swallow('L2201',e)}catch(_){}}
  };
  window.bkAcctAddPaint=function(){
   try{
    var host=document.getElementById('bkAcctAdd'); if(!host)return;
    var rows=window.__bkAcctRows;
    var esc=function(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
    var h='';
    if(rows===undefined){ host.innerHTML='<span class="mut">بيتم التحميل…</span>'; return; }
    if(!rows||!rows.length){ h+='<div class="mut" style="margin-bottom:10px">مفيش حسابات درايف مضافة.</div>'; }
    else {
     h+='<div class="tw" style="overflow:auto;margin-bottom:10px"><table class="tbl"><thead><tr><th>الإيميل</th><th>الاسم</th><th>الحالة</th></tr></thead><tbody>';
     rows.forEach(function(x){
      var em=String(x.email||'');
      var dn=String(x.displayName /* عقد مختلط — الاحتياطى مقصود */ ||x.display_name||'');
      var ac=(x.isActive===false?'مقفول':'متاح');
      h+='<tr><td dir="ltr" style="text-align:start">'+esc(em)+'</td><td>'+(dn?esc(dn):'—')+'</td><td>'+ac+'</td></tr>';
     });
     h+='</tbody></table></div>';
    }
    h+='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end">'+
       '<div class="field2" style="flex:1 1 220px;margin:0"><label>إيميل الحساب *</label><input class="ctl" id="bkNewEmail" dir="ltr" placeholder="name@example.com"></div>'+
       '<div class="field2" style="flex:1 1 180px;margin:0"><label>اسم اختيارى</label><input class="ctl" id="bkNewName" placeholder="اسم الحساب"></div>'+
       '<button class="b p" type="button" id="bkAddAcc">إضافة حساب</button></div>'+
       '<div id="bkAddMsg" class="mut" style="font-size:11.5px;margin-top:6px">الحساب بيتضاف للقايمة بس. الإيميل اللى النسخ بيتعمل عليه هو اللى فوق فى «الحساب المستخدم حاليًا».</div>';
    host.innerHTML=h;
    var btn=host.querySelector('#bkAddAcc');
    if(btn&&!btn.__w){ btn.__w=1; btn.addEventListener('click',function(ev){
     ev.preventDefault(); ev.stopPropagation();
     var emEl=document.getElementById('bkNewEmail'), nmEl=document.getElementById('bkNewName');
     var em=emEl?String(emEl.value||'').trim():'';
     var nm=nmEl?String(nmEl.value||'').trim():'';
     var msg=document.getElementById('bkAddMsg');
     if(!em||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){ if(msg)msg.textContent='اكتب إيميل صحيح.'; return; }
     btn.disabled=true;
     if(msg)msg.textContent='بيتم الإضافة…';
     SB.call('/rest/v1/drive_accounts',{method:'POST',body:{email:em,display_name:(nm||null)}}).then(function(){
      return SB.rpc('rpc_drive_accounts_list',{p_include_inactive:false});
     }).then(function(res){
      var o=(res&&(res.data||res))||{};
      var rr=Array.isArray(o.rows)?o.rows:(Array.isArray(o)?o:[]);
      var found=false;
      rr.forEach(function(x){ if(String(x.email||'').toLowerCase()===em.toLowerCase())found=true; });
      window.__bkAcctRows=rr;
      btn.disabled=false;
      if(found){
       try{ if(typeof window.toast==='function')window.toast('اتضاف الحساب: '+em); }catch(_){}
       var sel=document.getElementById('bkAcct'); if(sel)sel.__loaded=0;
       window.bkAcctAddPaint();
       window.bkAcctFill&&window.bkAcctFill('');
       setTimeout(function(){ var m3=document.getElementById('bkAddMsg');
        if(m3)m3.textContent='اتضاف الحساب: '+em+' — ظاهر فى القايمة.'; },800);
      } else {
       if(msg)msg.textContent='الإضافة اتبعتت بس الحساب مش ظاهر فى القايمة — مفيش تأكيد.';
      }
     }).catch(function(e){
      btn.disabled=false;
      if(msg)msg.textContent='مقدرناش نضيف الحساب: '+String((e&&(e.message||e.details))||e).slice(0,140);
     });
    }); }
   }catch(e){try{window.__swallow&&window.__swallow('L2240',e)}catch(_){}}
  };
  function bkPaint(){
   var host=document.getElementById('bkRuns'); if(!host)return;
   host.innerHTML='<span class="mut">بيتم التحميل…</span>';
   SB.rpc('rpc_format_backups_list',{p_limit:20}).then(function(res){
    var o=(res&&(res.data||res))||{};
    var rows=Array.isArray(o.rows)?o.rows:(Array.isArray(o)?o:(o.items||[]));
    if(!rows.length){ host.innerHTML='<div class="mut">مفيش تشغيلات مسجلة.</div>'; return; }
    var dt=function(v){ if(!v)return '—'; var d=new Date(v);
     if(isNaN(d.getTime()))return String(v).slice(0,16).replace('T',' ');
     var p2=function(x){return ('0'+x).slice(-2)}; var hh=d.getHours(), ap=(hh<12?'ص':'م'), h12=hh%12; if(h12===0)h12=12;
     return p2(d.getDate())+'/'+p2(d.getMonth()+1)+'/'+d.getFullYear()+' '+h12+':'+p2(d.getMinutes())+' '+ap; };
    var sz=function(v){ if(v==null||v===''||isNaN(Number(v)))return '—'; var nb=Number(v);
     return nb>=1048576?(nb/1048576).toFixed(1)+' ميجا':(nb>=1024?Math.round(nb/1024)+' كيلو':nb+' بايت'); };
    var h='<table class="tbl"><thead><tr><th>الملف</th><th>التاريخ</th><th>الحجم</th><th>الجداول</th><th>الحالة</th><th>الاسترجاع</th><th>التنزيل</th></tr></thead><tbody>';
    rows.forEach(function(r){
     /* v1407: الحقول من شكل الرد الحقيقى: runId · fileName · status · bytes · tablesCount · createdAt · restorable · reason */
     var when=r.createdAt /* عقد مختلط — الاحتياطى مقصود */ ||r.created_at||r.startedAt /* عقد مختلط — الاحتياطى مقصود */ ||r.started_at||r.finishedAt /* عقد مختلط — الاحتياطى مقصود */ ||r.finished_at||'';
     var st=String(r.status||'');
     var stTxt=(st==='success'?'نجح':(st==='failed'?'فشل':(st||'—')));
     var s2=(r.bytes!=null)?r.bytes:((r.fileSize!=null)?r.fileSize:((r.file_size!=null)?r.file_size:(r.size_bytes!=null?r.size_bytes:null)));
     var tcount=(r.tablesCount!=null)?r.tablesCount:(r.tables_count!=null?r.tables_count:null);
     var rest=(r.restorable===true)?'✓ قابل للاسترجاع':((r.restorable===false)?'✗ غير قابل':'—');
     var fname=String(r.fileName /* عقد مختلط — الاحتياطى مقصود */ ||r.file_name||'—');
     var rs=(r.reason!=null)?String(r.reason):'';
     var rid=String(r.runId /* عقد مختلط — الاحتياطى مقصود */ ||r.run_id||r.id||'');
     var inDb=(r.storedInDb===true)||(r.stored_in_db===true)||!!rid;
     var dl=(inDb&&rid)?('<button class="b sq g" type="button" data-bkfetch="'+rid+'" style="font-size:11px;padding:2px 7px">نزّل</button>'):'<span class="mut" style="font-size:11.5px">من درايف</span>';
     h+='<tr><td style="font-size:11.5px">'+fname+'</td><td>'+dt(when)+'</td><td>'+sz(s2)+'</td>'
       +'<td dir="ltr">'+(tcount==null?'—':tcount)+'</td><td>'+stTxt+(rs?('<div class="mut" style="font-size:11px">'+rs+'</div>'):'')+'</td>'
       +'<td style="font-size:11.5px">'+rest+'</td><td>'+dl+'</td></tr>';
    });
    host.innerHTML=h+'</tbody></table>'
      +'<div class="mut" style="font-size:11.5px;margin-top:6px">نسخة ضبط المصنع بتتنزّل من هنا. نسخة الملف بتتنزّل من حساب درايف اللى اتعملت عليه.</div>';
   }).catch(function(e){
    host.innerHTML='<div class="mut">تعذر تحميل التشغيلات: '+String((e&&e.message)||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</div>';
   });
  }
  function bkFill(){
   try{
    if(!document.getElementById('bkRuns'))return;
    SB.rpc('rpc_backup_settings_json',{}).then(function(res){
     var o=(res&&(res.data||res))||{};
     if(!scr())return;
     function set(lbl,v){
      var s2=scr(); if(!s2)return false;
      var fs=s2.querySelectorAll('.field2');
      for(var i=0;i<fs.length;i++){
       var lb=fs[i].querySelector('label'); if(!lb)continue;
       if(String(lb.textContent||'').replace(/\*/g,'').trim()!==lbl)continue;
       var el=fs[i].querySelector('input,select,textarea');
       if(el&&v!==undefined&&v!==null){
        var sv=String(v);
        if(el.tagName==='SELECT'){
         var hit=false;
         for(var j=0;j<el.options.length;j++){ if(String(el.options[j].value)===sv||String(el.options[j].textContent||'').trim()===sv){ el.selectedIndex=j; hit=true; break; } }
         if(!hit)el.value=sv;
         var btn=el.parentElement?el.parentElement.querySelector('.xselbtn'):null;
         if(btn){ var op=el.options[el.selectedIndex];
          var sp=[].slice.call(btn.querySelectorAll('span')).filter(function(x){return !x.children.length})[0];
          if(sp&&op)sp.textContent=String(op.textContent||'').trim(); }
        } else { el.value=sv; }
       }
       return true;
      }
      return false;
     }
     try{ window.bkAcctFill&&window.bkAcctFill(o.accountEmail /* عقد مختلط — الاحتياطى مقصود */ ||o.account_email||o.p_account_email||''); }catch(_){try{window.__swallow&&window.__swallow('L2210',_)}catch(_){}}
     set('كل كام ساعة',o.intervalHours /* عقد مختلط — الاحتياطى مقصود */ ||o.interval_hours||o.p_interval_hours);
     set('مفعّل',(o.enabled===true?'مفعّل':(o.enabled===false?'مقفول':'')));
     var __bt=(o.backupTimes /* عقد مختلط — الاحتياطى مقصود */ ||o.backup_times||o.p_backup_times);
     set('المواعيد',Array.isArray(__bt)?__bt.join(' و '):__bt);
     /* الشاشة بتتعاد رسمها بعد الفتح، فالقيم بتتكتب تانى بعد الرسم */
     var refill=function(){
      set('كل كام ساعة',o.intervalHours /* عقد مختلط — الاحتياطى مقصود */ ||o.interval_hours||o.p_interval_hours);
      set('مفعّل',(o.enabled===true?'مفعّل':(o.enabled===false?'مقفول':'')));
      set('المواعيد',Array.isArray(__bt)?__bt.join(' و '):__bt);
      try{ window.bkAcctFill&&window.bkAcctFill(o.accountEmail /* عقد مختلط — الاحتياطى مقصود */ ||o.account_email||o.p_account_email||''); }catch(_){}
     };
     setTimeout(refill,700); setTimeout(refill,1600); setTimeout(refill,2600); setTimeout(refill,3400);
     /* v823: الرسم من مكان واحد — bkTruthPaint */
     try{ window.bkTruthPaint&&window.bkTruthPaint(); }catch(_){try{window.__swallow&&window.__swallow('L21294',_)}catch(_){}}
    }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
    var b=document.getElementById('bkRun');
    if(b&&!b.__w){ b.__w=1; b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();bkPaint();}); }
    bkPaint();
   }catch(e){try{window.__swallow&&window.__swallow('L21299',e)}catch(_){}}
  }

  /* ---------- اعتماد الإجازات من القايمة ---------- */
  P2('leave-approve','اعتماد الإجازات',function(){return '<div class="card sec"><div class="phead"><div><b>طلبات الإجازة المستنية قرار</b></div><div class="acts"><button class="b p" id="lvRun">تحديث</button></div></div><div id="lvBody" style="margin-top:10px" class="mut">بيتم التحميل…</div></div>'+
   '<div class="note" style="margin-top:12px">الاعتماد بيسجّل الحالة والوقت بس — صفر أثر على الرواتب أو رصيد الإجازات.</div>'},{});
  function lvPaint(){
   var host=document.getElementById('lvBody'); if(!host)return;
   host.innerHTML='<span class="mut">بيتم التحميل…</span>';
   /* v1058: الفلتر كان 'مرسل' والدالة بترجع 'بانتظار' — فكل طلب كان بيختفى من الاعتماد */
   /* v1059: 'مرسل' مش قيمة فى hr_requests.status — الصح 'بانتظار' */
   SB.rpc('rpc_hr_requests_list',{p_status:'بانتظار',p_kind:'إجازة',p_employee_id:null,p_from:null,p_to:null,p_page:1,p_size:100}).then(function(res){
    var rows=(res&&(res.rows||res.data||res.items))||[];
    if(!rows.length){ host.innerHTML='<div class="mut">مفيش طلبات إجازة مستنية قرار.</div>'; return; }
    var h='<table class="tbl"><thead><tr><th>الموظف</th><th>من</th><th>إلى</th><th>الحالة</th><th>قرار</th></tr></thead><tbody>';
    rows.forEach(function(r){
     var id=r.id||'';
     var _emp=(r.employeeName /* عقد مختلط — الاحتياطى مقصود */ ||r.employee_name||r.employee_id||'-');var _from=(r.fromDate /* عقد مختلط — الاحتياطى مقصود */ ||r.from_date||r.startDate /* عقد مختلط — الاحتياطى مقصود */ ||r.start_date||'-');var _to=(r.toDate /* عقد مختلط — الاحتياطى مقصود */ ||r.to_date||r.endDate /* عقد مختلط — الاحتياطى مقصود */ ||r.end_date||'-');
      h+='<tr data-req="'+id+'"><td>'+String(_emp)+'</td><td>'+String(_from).slice(0,10)+'</td><td>'+String(_to).slice(0,10)+'</td><td>'+String(r.status||'-')+'</td>'+
        '<td><button class="b p" data-lv="ok" data-id="'+id+'">اعتماد</button> <button class="b g" data-lv="no" data-id="'+id+'">رفض</button></td></tr>';
    });
    host.innerHTML=h+'</tbody></table>';
    var bs=host.querySelectorAll('[data-lv]');
    for(var i=0;i<bs.length;i++){
     bs[i].addEventListener('click',function(ev){
      ev.preventDefault(); ev.stopPropagation();
      var id=this.getAttribute('data-id');
      /* v1060: p_decision بتاخد approve/reject انجليزى */
      var okDec=this.getAttribute('data-lv')==='ok';
      var dec=okDec?'approve':'reject', decAr=okDec?'معتمد':'مرفوض';
      SB.rpc('rpc_hr_request_decide',{p_request_id:id,p_decision:dec,p_notes:null}).then(function(){
       say('اتسجل القرار: '+decAr+' — تسجيل الحالة بس، مفيش أثر على الرواتب');
       lvPaint();
      }).catch(function(e){
       var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
       say('القاعدة رفضت: '+m);
      });
     });
    }
   }).catch(function(e){
    host.innerHTML='<div class="mut">تعذر تحميل الطلبات: '+String((e&&e.message)||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</div>';
   });
  }
  function lvFill(){
   try{
    if(!document.getElementById('lvBody'))return;
    var b=document.getElementById('lvRun');
    if(b&&!b.__w){ b.__w=1; b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();lvPaint();}); }
    lvPaint();
   }catch(e){try{window.__swallow&&window.__swallow('L21342',e)}catch(_){}}
  }

  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__v610){
   window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(function(){bkFill();lvFill();try{window.ceFill&&window.ceFill()}catch(e){try{window.__swallow&&window.__swallow('L21347',e)}catch(_){}};try{window.actFill&&window.actFill()}catch(e){try{window.__swallow&&window.__swallow('L21347',e)}catch(_){}};try{window.bkTruthPaint&&window.bkTruthPaint()}catch(e){try{window.__swallow&&window.__swallow('L21347',e)}catch(_){}};try{window.dedFill&&window.dedFill()}catch(e){try{window.__swallow&&window.__swallow('L21347',e)}catch(_){}};try{window.ccFill&&window.ccFill()}catch(e){};try{window.__closedPaint&&window.__closedPaint()}catch(e){};;try{window.aiFill&&window.aiFill()}catch(e){try{window.__swallow&&window.__swallow('L21347',e)}catch(_){}}},300);setTimeout(function(){bkFill();lvFill();try{window.ceFill&&window.ceFill()}catch(e){try{window.__swallow&&window.__swallow('L21347',e)}catch(_){}};try{window.actFill&&window.actFill()}catch(e){try{window.__swallow&&window.__swallow('L21347',e)}catch(_){}};try{window.bkTruthPaint&&window.bkTruthPaint()}catch(e){try{window.__swallow&&window.__swallow('L21347',e)}catch(_){}};try{window.dedFill&&window.dedFill()}catch(e){try{window.__swallow&&window.__swallow('L21347',e)}catch(_){}};try{window.ccFill&&window.ccFill()}catch(e){};try{window.__closedPaint&&window.__closedPaint()}catch(e){};;try{window.aiFill&&window.aiFill()}catch(e){try{window.__swallow&&window.__swallow('L21347',e)}catch(_){}}},950);return r};
   try{_o.__v610=1}catch(e){try{window.__swallow&&window.__swallow('L21348',e)}catch(_){}}
  }
  setTimeout(function(){bkFill();lvFill()},1800);

  /* التنقل: الإعدادات + الإجازات */
  try{
   function addNav(sectionTitle,label,afterLabel){
    var items=document.querySelectorAll('#nav .item'), b=null;
    for(var i=0;i<items.length;i++){ if(items[i].title===sectionTitle){ b=items[i]; break; } }
    if(!b||!b.nextElementSibling||!b.nextElementSibling.firstElementChild)return;
    var d=b.nextElementSibling.firstElementChild, has=false;
    for(var j=0;j<d.children.length;j++){ if(String(d.children[j].textContent||'').trim()===label){has=true;break} }
    if(has)return;
    var x=document.createElement('button'); x.dataset.todo=''; x.textContent=label;
    var ref=null;
    for(var k=0;k<d.children.length;k++){ if(String(d.children[k].textContent||'').trim()===afterLabel){ref=d.children[k];break} }
    if(ref)ref.after(x); else d.append(x);
   }
   addNav('الإعدادات','مواعيد النسخ الاحتياطي','نسخة احتياطية');
   addNav('الإعدادات','المفاتيح السرية','مواعيد النسخ الاحتياطي');
   if(B.rt)B.rt('الإعدادات',{'مواعيد النسخ الاحتياطي':'backup-settings','المفاتيح السرية':'secret-settings'});
   addNav('الموارد البشرية','اعتماد الإجازات','طلبات الحضور');
   if(B.rt)B.rt('الموارد البشرية',{'اعتماد الإجازات':'leave-approve'});
  }catch(e){try{window.__swallow&&window.__swallow('L21371',e)}catch(_){}}
  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v611: توصيل «تسجيل المصروف» و«حفظ الخصم» */
(function(){
 if(window.__v611)return; window.__v611=1;
 function boot(){
  var B=window.__b2, SAVE=window.__svSAVE, H=window.__svHelp;
  if(!B||!SAVE||!H)return false;
  if(window.__v611done)return true;
  window.__v611done=1;
  function scr(){return document.getElementById('screen')}
  function say(m){ try{ if(typeof window.toast==='function') window.toast(m) }catch(e){try{window.__swallow&&window.__swallow('L21389',e)}catch(_){}} }
  function valOf(id){ var e=document.getElementById(id); return e?String(e.value||'').trim():'' }
  function byLabel(lbl){
   var s=scr(); if(!s)return null;
   var fs=s.querySelectorAll('.field2');
   for(var i=0;i<fs.length;i++){
    var lb=fs[i].querySelector('label'); if(!lb)continue;
    if(String(lb.textContent||'').replace(/\*/g,'').trim()!==lbl)continue;
    return fs[i].querySelector('input,select,textarea');
   }
   return null;
  }
  function today(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0') }

  /* تسجيل المصروف */
  function wireExpense(){
   return; /* v782: اتقفل — ACT.expense بقى بيستخدم فئات وخزائن من القاعدة + حوار تأكيد */
   try{
    if(!document.querySelector('#screen [data-act="expense"]'))return;
    var b=document.querySelector('#screen [data-act="expense"]');
    if(b.__v611)return; b.__v611=1;
    b.addEventListener('click',function(ev){
     ev.preventDefault(); ev.stopPropagation();
     var cat=byLabel('حساب المصروف'), amt=byLabel('المبلغ'), pm=byLabel('طريقة الدفع'), desc=byLabel('الوصف'), dt=byLabel('التاريخ');
     var a=Number(String(amt?amt.value:'').replace(/,/g,''));
     if(!cat||!cat.value){ say('اختر حساب المصروف الأول'); return; }
     if(!isFinite(a)||a<=0){ say('المبلغ لازم يكون أكبر من صفر'); return; }
     b.disabled=true;
     SB.rpc('rpc_add_expense',{p_main_category:cat.value,p_amount:a,
      p_payment_method:(pm&&pm.value)||null,
      p_description:(desc&&desc.value)||null,
      p_expense_date:(dt&&dt.value)?(dt.value+'T00:00:00'):null}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_add_expense')}catch(_){}return}
      say('اتسجل المصروف');
      b.disabled=false;
     }).catch(function(e){
      b.disabled=false;
      var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
      say('القاعدة رفضت: '+m);
     });
    });
   }catch(e){try{window.__swallow&&window.__swallow('L21429',e)}catch(_){}}
  }

  /* حفظ الخصم */
  function wireDeduction(){
   try{
    var b=document.querySelector('#screen [data-act="saveDed"]');
    if(!b||b.__v611)return; b.__v611=1;
    b.addEventListener('click',function(ev){
     ev.preventDefault(); ev.stopPropagation();
     var emp=byLabel('الموظف'), amt=valOf('f-amt'), why=valOf('f-why');
     var a=Number(String(amt).replace(/,/g,''));
     if(!emp||!emp.value){ say('اختر الموظف الأول'); return; }
     if(!isFinite(a)||a<=0){ say('قيمة الخصم لازم تكون أكبر من صفر'); return; }
     if(!why){ say('اكتب سبب الخصم'); return; }
     b.disabled=true;
     SB.rpc('rpc_hr_deduction_save',{p_id:null,p_employee_id:emp.value,p_kind:null,p_amount:a,
      p_deduction_date:today(),p_reason:why,p_status:'مسودة',p_notes:null}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_hr_deduction_save')}catch(_){}return}
      say('اتحفظ الخصم كمسودة');
      b.disabled=false;
      setTimeout(function(){try{window.openRoute('deductions')}catch(e){try{window.__swallow&&window.__swallow('L21449',e)}catch(_){}}},700);
     }).catch(function(e){
      b.disabled=false;
      var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
      say('القاعدة رفضت: '+m);
     });
    });
   }catch(e){try{window.__swallow&&window.__swallow('L21456',e)}catch(_){}}
  }

  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__v611){
   window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(function(){wireExpense();wireDeduction()},300);setTimeout(function(){wireExpense();wireDeduction()},950);return r};
   try{_o.__v611=1}catch(e){try{window.__swallow&&window.__swallow('L21462',e)}catch(_){}}
  }
  setTimeout(function(){wireExpense();wireDeduction()},1800);
  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v612: مصدر موحّد لحقول الموظف/العميل/المورد/الصنف + معالج بدء التشغيل */
(function(){
 if(window.__v612)return; window.__v612=1;
 function boot(){
  var B=window.__b2, SAVE=window.__svSAVE, H=window.__svHelp;
  if(!B||!SAVE||!H||typeof B.frm!=='function')return false;
  if(window.__v612done)return true;
  window.__v612done=1;
  var crumb=B.crumbs, frm=B.frm, P2=B.P2, dt=B.dt;
  var inp=function(ph){return '<input class="ctl" placeholder="'+(ph||'')+'">'};
  var numIn=function(ph){return '<input class="ctl" inputmode="numeric" placeholder="'+(ph||'')+'">'};
  function scr(){return document.getElementById('screen')}
  function say(m){ try{ if(typeof window.toast==='function') window.toast(m) }catch(e){try{window.__swallow&&window.__swallow('L21485',e)}catch(_){}} }
  function boxOf(lbl){
   var s=scr(); if(!s)return null;
   var fs=s.querySelectorAll('.field2');
   for(var i=0;i<fs.length;i++){
    var lb=fs[i].querySelector('label'); if(!lb)continue;
    if(String(lb.textContent||'').replace(/\*/g,'').trim()===lbl)return fs[i];
   }
   return null;
  }
  /* مصدر واحد لأي حقل كيان */
  var SRC=[
   {label:'الموظف', key:'employee', rpc:'rpc_employees_list', args:{p_search:null,p_page:1,p_size:500}, empty:'مفيش موظفين مسجلين'},
   {label:'العميل', key:'customer', rpc:'rpc_customers_list', args:{p_search:null,p_page:1,p_size:500}, empty:'مفيش عملاء مسجلين'},
   {label:'المورد', key:'supplier', rpc:'rpc_suppliers_list', args:{p_search:null,p_page:1,p_size:500}, empty:'مفيش موردين مسجلين'},
   {label:'الصنف', key:'items', rpc:'rpc_items_list', args:{p_search:null,p_page:1,p_size:500}, empty:'مفيش أصناف مسجلة'}
  ];
  function fillEntities(){
   try{
    for(var i=0;i<SRC.length;i++){
     var cfg=SRC[i], el=document.querySelector('[data-autofill="'+cfg.key+'"]');
     if(!el){var b=null;try{b=boxOf(cfg.label)}catch(e){}
      if(!b)continue;
      el=b.querySelector('select');
      if(!el||(el.options&&el.options.length>1))continue;}
     if(!el||el.getAttribute('data-ent')==='1')continue;
     /* v872: الشاشة اللى عبّت القايمة بنفسها متتلمسش — التعبية العامة كانت بترمى الـvalue */
     if(el.options&&el.options.length>1){el.setAttribute('data-ent','1');continue}
     el.setAttribute('data-ent','1');
     (function(el2,c){
      SB.rpc(c.rpc,c.args).then(function(res){
       var rows=(res&&(res.rows||res.data||res.items))||[];
       el2.innerHTML='';
       if(!rows.length){var o=document.createElement('option');o.value='';o.textContent=c.empty;el2.appendChild(o);return;}
       var p=document.createElement('option');p.value='';p.textContent='اختر...';el2.appendChild(p);
       var okN=0;
       rows.forEach(function(r){
        /* v1164: قيمة ونص صالحين بس — ممنوع خيار فاضى */
        var v=r.variant_id /* عقد مختلط — الاحتياطى مقصود */ ||r.variantId||r.id||'';
        var cd=r.product_code /* عقد مختلط — الاحتياطى مقصود */ ||r.productCode||r.code||'';
        var nm=r.product_name /* عقد مختلط — الاحتياطى مقصود */ ||r.productName||r.name||r.full_name||r.fullName||r.description||'';
        var tx=cd?(cd+(nm?' — '+nm:'')):nm;
        if(!v||String(v).trim()===''||!tx||String(tx).trim()==='')return;
        var o=document.createElement('option');o.value=String(v);o.textContent=String(tx);el2.appendChild(o);okN++;
       });
       if(!okN){ el2.innerHTML=''; var e2=document.createElement('option'); e2.value=''; e2.textContent=c.empty; el2.appendChild(e2); el2.setAttribute('data-ent','empty'); return; }
      }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
     })(el,cfg);
    }
   }catch(e){try{window.__swallow&&window.__swallow('L21518',e)}catch(_){}}
  }

  /* ---------- معالج بدء التشغيل ---------- */
  P2('setup-wizard','بدء التشغيل',function(){
   return '<div class="card sec"><div class="phead"><div><b>الخطوات المطلوبة قبل أول فاتورة</b></div><div class="acts"><button class="b p" id="wzRun">تحديث الحالة</button></div></div><div id="wzBody" style="margin-top:10px" class="mut">بيتم التحميل…</div></div>'+
   frm('١) السنة المالية',[['',3,[
     ['السنة',numIn('2026'),1],
     ['تبدأ',dt(),1],
     ['تنتهي',dt(),1],
     ['الوصف',inp('السنة المالية 2026'),0]
   ]]],[{pre:'<button class="b p" id="wzFy">فتح السنة المالية</button>'}]&&[],{})+
   '<div style="margin-top:10px"><button class="b p" id="wzFy2">فتح السنة المالية</button></div>'+
   '<div class="card sec" style="margin-top:14px"><h4>٢) بيانات الشركة والفرع</h4><div class="cols" style="--n:2">'+
     '<div class="field2"><label>الرقم الضريبي</label><input class="ctl" id="wzTax"></div>'+
     '<div class="field2"><label>السجل التجاري</label><input class="ctl" id="wzCr"></div>'+
   '</div><div style="margin-top:10px"><button class="b p" id="wzLegal">حفظ البيانات القانونية</button></div></div>'+
   '<div class="note" style="margin-top:12px">الضريبة (١٤٪) مش بتتفتح من هنا — لازم قرار سيف الأول. الحالة الحالية: مقفولة.</div>';
  },{});
  function wzEsc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  /* v685: الحالة من rpc_setup_status بترسم فعلاً — وشيلنا نداءين وهميين كانوا بيتبعتوا كل مرة */
  function wzPaint(){
   var host=document.getElementById('wzBody'); if(!host)return;
   if(host.getAttribute('data-wzbusy')==='1')return;
   host.setAttribute('data-wzbusy','1');
   host.innerHTML='<span class="mut">بيتم التحميل…</span>';
   SB.rpc('rpc_setup_status',{}).then(function(res){
    var o=(res&&(res.data||res))||{};
    var steps=o.steps||[];
    if(!steps.length){ host.innerHTML='<div class="mut">مفيش بيانات حالة من القاعدة.</div>'; host.setAttribute('data-wzbusy','0'); return }
    var h='<div class="mut" style="margin-bottom:8px">جاهز '+wzEsc(o.readyCount)+' من '+wzEsc(o.totalSteps)+'</div><table class="tbl"><thead><tr><th>الخطوة</th><th>الحالة</th><th>التفاصيل</th></tr></thead><tbody>';
    steps.forEach(function(st){
     var ok=!!st.ready;
     h+='<tr><td>'+wzEsc(st.title||st.code)+'</td><td>'+(ok?'<span style="color:#1a7f37">جاهز</span>':'<span style="color:#b42318">ناقص</span>')+'</td><td>'+wzEsc(ok?(st.detail||'—'):(st.missing||st.detail||'—'))+'</td></tr>';
    });
    host.innerHTML=h+'</tbody></table>';
    host.setAttribute('data-wzbusy','0');
    console.log('[v685] rpc_setup_status →',o.readyCount+'/'+o.totalSteps);
   }).catch(function(e){
    var m=(e&&(e.message||e.details))||'خطأ غير معروف';
    host.innerHTML='<div style="color:#b42318">تعذّر تحميل حالة التجهيز: '+wzEsc(m)+'</div>';
    host.setAttribute('data-wzbusy','0');
   });
  }
  function wireWizard(){
   try{
    if(!document.getElementById('wzFy2'))return;
    var fy=document.getElementById('wzFy2');
    if(fy&&!fy.__w){ fy.__w=1; fy.addEventListener('click',function(ev){
     ev.preventDefault(); ev.stopPropagation();
     var y=boxOf('السنة'), st=boxOf('تبدأ'), en=boxOf('تنتهي'), lb=boxOf('الوصف');
     var yr=y?y.querySelector('input').value:'';
     function iso(el){ if(!el)return ''; var i=el.getAttribute('data-iso'); var v=String(el.value||'').trim();
       if(i)return String(i).slice(0,10);
       var m=v.match(/^(\d{4})-(\d{2})-(\d{2})$/); if(m)return v;
       m=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if(m)return m[3]+'-'+String(m[2]).padStart(2,'0')+'-'+String(m[1]).padStart(2,'0');
       return v; }
     var s1=iso(st?st.querySelector('input'):null), s2=iso(en?en.querySelector('input'):null);
     if(!yr||!s1||!s2){ say('اكمل السنة وتواريخها'); return; }
     fy.disabled=true;
     SB.rpc('rpc_fiscal_year_open',{p_year:Number(yr),p_start:s1,p_end:s2,p_label:(lb&&lb.querySelector('input').value)||null}).then(function(){
      say('اتفتحت السنة المالية '+yr); fy.disabled=false;
     }).catch(function(e){
      fy.disabled=false;
      var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
      say('القاعدة رفضت: '+m);
     });
    }); }
    var lg=document.getElementById('wzLegal');
    if(lg&&!lg.__w){ lg.__w=1; lg.addEventListener('click',function(ev){
     ev.preventDefault(); ev.stopPropagation();
     var tax=document.getElementById('wzTax'), cr=document.getElementById('wzCr');
     if(!tax.value&&!cr.value){ say('اكتب الرقم الضريبي أو السجل التجاري'); return; }
     lg.disabled=true;
     /* v850: كان بيبعت null في الشركة والفرع — القاعدة كانت بترفض «حدد الشركة أو الفرع» */
     Promise.all([
      SB.rpc('rpc_company_get',{}).catch(function(e){console.warn('[v850] company_get',e);return null}),
      SB.rpc('rpc_branches_list',{p_search:null,p_include_inactive:false,p_page:1,p_size:50}).catch(function(e){console.warn('[v850] branches',e);return null})
     ]).then(function(a){
      var co=a[0]||{}, rr=a[1], br=Array.isArray(rr)?rr:((rr&&(rr.rows||rr.data||rr.items))||[]);
      var cid=co.companyId||co.id||(co.company&&(co.company.id||co.company))||null;
      var bid=co.branchId||(co.branch&&(co.branch.id||co.branch))||(br[0]&&br[0].id)||null;
      if(!cid&&!bid){ lg.disabled=false; say('مفيش شركة ولا فرع مسجل — اعمل فرع من شاشة «الفروع» الأول'); return }
      return SB.rpc('rpc_company_legal_ids_save',{p_company_id:cid?String(cid):null,p_branch_id:bid?String(bid):null,p_tax_registration_no:tax.value||null,p_commercial_registration_no:cr.value||null}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_company_legal_ids_save')}catch(_){}return}
       say('اتحفظت البيانات القانونية'); lg.disabled=false;
      });
     }).catch(function(e){
      lg.disabled=false;
      var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
      say('القاعدة رفضت: '+m);
     });
    }); }
   }catch(e){try{window.__swallow&&window.__swallow('L21600',e)}catch(_){}}
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__v612){
   window.openRoute=function(){
    var r=_o.apply(this,arguments);
    setTimeout(function(){fillEntities();wireWizard();wzPaint();wzRun()},300);
    setTimeout(function(){fillEntities();wireWizard();wzPaint();wzRun()},950);
    return r;
   };
   try{_o.__v612=1}catch(e){try{window.__swallow&&window.__swallow('L21610',e)}catch(_){}}
  }
  setTimeout(function(){fillEntities();wireWizard();wzPaint();wzRun()},1800);
  function wzRun(){
   var b=document.getElementById('wzRun');
   if(!b||b.getAttribute('data-wzrun')==='1')return;
   b.setAttribute('data-wzrun','1');
   b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); wzPaint(); });
  }

  /* التنقل: معالج بدء التشغيل في الإعدادات */
  try{
   var items=document.querySelectorAll('#nav .item'), b=null;
   for(var i=0;i<items.length;i++){ if(items[i].title==='الإعدادات'){ b=items[i]; break; } }
   if(b&&b.nextElementSibling&&b.nextElementSibling.firstElementChild){
    var d=b.nextElementSibling.firstElementChild, has=false;
    for(var j=0;j<d.children.length;j++){ if(String(d.children[j].textContent||'').trim()==='بدء التشغيل'){has=true;break} }
    if(!has){ var x=document.createElement('button'); x.dataset.todo=''; x.textContent='بدء التشغيل'; d.insertBefore(x,d.firstElementChild); }
   }
   if(B.rt)B.rt('الإعدادات',{'بدء التشغيل':'setup-wizard'});
  }catch(e){try{window.__swallow&&window.__swallow('L21630',e)}catch(_){}}
  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v615: تحميل مخزون المركبة — rpc_veh_stock_load_list (قراءة فقط، أرقام من القاعدة) */
(function(){
 if(window.__v615)return; window.__v615=1;
 var COLS=[['repName','اسم المندوب'],['warehouseName','المخزن'],['variantCode','كود الصنف'],
  ['productName','الصنف'],['color','اللون'],['size','المقاس'],['qtyLoaded','المحمّل'],
  ['qtySettled','المسلَّم'],['qtyRemaining','الباقي'],['lastLoadDate','آخر تحميل']];
 function scr(){return document.getElementById('screen')}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function boot(){
  var B=window.__b2;
  if(!B)return false;
  if(window.__v615done)return true;
  window.__v615done=1;

  function paint(){
   try{
    var s=scr(); if(!s)return;
    var h1=document.querySelector('header h1'); var t=h1?String(h1.textContent||''):'';
    if(t.indexOf('تحميل مخزون المركبة')<0)return;
    if(s.querySelector('[data-v615]'))return;
    var host=document.getElementById('ls595');
    if(host)host.style.display='none';
    Array.prototype.slice.call(s.children).forEach(function(ch){
     if(ch.classList&&ch.classList.contains('phead'))return;
     if(ch.style.display!=='none')ch.style.display='none';
    });
    var card=document.createElement('div');
    card.setAttribute('data-v615','1');
    card.className='card sec';
    card.innerHTML='<div class="phead"><div><b style="font-size:13px">تحميل مخزون المركبة</b> <span class="mut" style="font-size:11px">قراءة فقط</span></div>'+
      '<div class="acts"><select class="ctl" data-v615rep style="max-width:200px"><option value="">كل المناديب</option></select>'+
      '<input class="ctl" data-v615q placeholder="بحث" style="max-width:200px"><button class="b p" data-v615go>تحديث</button></div></div>'+
      '<div data-v615body style="margin-top:10px" class="mut">بيتم التحميل…</div>';
    s.appendChild(card);
    var body=card.querySelector('[data-v615body]');
    var sel=card.querySelector('[data-v615rep]');
    var q=card.querySelector('[data-v615q]');
    SB.rpc('rpc_employees_list',{p_search:null,p_page:1,p_size:500}).then(function(res){
     var rows=(res&&(res.rows||res.data||res.items))||[];
     rows.forEach(function(r){ var o=document.createElement('option'); o.value=r.id||''; o.textContent=(r.code?r.code+' — ':'')+(r.name||r.full_name||''); sel.appendChild(o); });
    }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
    function load(){
     body.innerHTML='<span class="mut">بيتم التحميل…</span>';
     SB.rpc('rpc_veh_stock_load_list',{p_search:(q.value||'').trim()||null,p_rep_id:sel.value||null,p_page:1,p_size:200}).then(function(res){
      var rows=(res&&(res.rows||res.data||res.items))||[];
      if(res&&res.error){ body.innerHTML='<div style="padding:10px;border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;font-size:12.5px">'+esc(res.error.message||res.error)+'</div>'; return; }
      if(!rows.length){ body.innerHTML='<div class="mut">مفيش تحميلات مطابقة.</div>'; return; }
      var first=rows[0];
      var use=COLS.filter(function(c){ return Object.prototype.hasOwnProperty.call(first,c[0]); });
      var h='<table class="tbl"><thead><tr>'+use.map(function(c){return '<th>'+c[1]+'</th>'}).join('')+'</tr></thead><tbody>';
      rows.forEach(function(r){
       h+='<tr>'+use.map(function(c){
        var v=r[c[0]];
        if(v==null||v==='')v='-';
        else if(/^\d{4}-\d{2}-\d{2}/.test(String(v)))v=String(v).slice(0,10);
        else if(typeof v==='number')v=Math.round(v*100)/100;
        return '<td>'+esc(v)+'</td>';
       }).join('')+'</tr>';
      });
      body.innerHTML=h+'</tbody></table>';
     }).catch(function(e){
      var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
      body.innerHTML='<div style="padding:10px;border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;font-size:12.5px">'+esc(m)+'</div>';
     });
    }
    card.querySelector('[data-v615go]').addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();load();});
    sel.addEventListener('change',function(ev){ev.stopPropagation();load();});
    load();
   }catch(e){try{window.__swallow&&window.__swallow('L21707',e)}catch(_){}}
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__v615){
   window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(paint,350);setTimeout(paint,1000);return r};
   try{_o.__v615=1}catch(e){try{window.__swallow&&window.__swallow('L21712',e)}catch(_){}}
  }
  setTimeout(paint,1900);
  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v616: ملخص المعالج من rpc_setup_status + خطوة الضريبة + اللوجو */
(function(){
 if(window.__v616)return; window.__v616=1;
 function scr(){return document.getElementById('screen')}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function say(m){ try{ if(typeof window.toast==='function') window.toast(m) }catch(e){try{window.__swallow&&window.__swallow('L21728',e)}catch(_){}} }
 /* v825: تحذير قبل تفعيل الضريبة على الفواتير — الرقم من القاعدة، ولو مش مقروء مفيش رقم */
 window.__vatWarn=function(cb){
  var done=false;
  var finish=function(count){
   if(done)return; done=true;
   if(count===0){ cb(true); return; }
   var line;
   if(count>0) line='كل صنف هياخد <b>١٤٪</b> لحد ما تحدد نوع ضريبة لكل صنف — <b>'+count+' صنف</b> ملهمش نوع ضريبة دلوقتى.';
   else line='كل صنف هياخد <b>١٤٪</b> لحد ما تحدد نوع ضريبة لكل صنف — مش قادر أقرا عدد الأصناف اللى ملهمش نوع ضريبة دلوقتى.';
   var o=document.createElement('div'); o.className='over'; o.id='vatWarnOver';
   o.innerHTML='<div class="modal" role="dialog" aria-label="تحذير الضريبة">'+
    '<header><h4>قبل ما تفتح الضريبة على الفواتير</h4></header>'+
    '<div style="padding:14px;line-height:2;font-size:13px">'+line+
    '<div class="mut" style="font-size:11.5px;margin-top:6px">الاحتياطى هو نوع الضريبة المعلّم «افتراضى» — VAT 14%.</div></div>'+
    '<div style="display:flex;gap:8px;justify-content:flex-end;padding:0 14px 14px">'+
    '<button class="b g" type="button" data-vw="back">رجوع</button><button class="b p" type="button" data-vw="go">كمّل</button></div></div>';
   document.body.appendChild(o);
   o.addEventListener('click',function(ev){
    ev.stopPropagation();
    var b=ev.target&&ev.target.closest?ev.target.closest('[data-vw]'):null;
    if(!b)return;
    var k=b.getAttribute('data-vw');
    try{o.remove()}catch(e){try{window.__swallow&&window.__swallow('L21740',e)}catch(_){}}
    cb(k==='go');
   },true);
  };
  try{
   SB.table('products','select=id&default_tax_id=is.null&limit=1000').then(function(rows){
    var n=Array.isArray(rows)?rows.length:null;
    if(n!=null&&n>=1000)n=null;
    finish(n);
   }).catch(function(){ finish(null); });
  }catch(e){ finish(null); }
 };
 document.addEventListener('change',function(ev){
  var t=ev.target;
  if(!t||!t.getAttribute)return;
  if(t.getAttribute('data-set-key')!=='vatEnabled')return;
  if(String(t.value)!=='true')return;
  window.__vatWarn(function(ok){ if(!ok)t.value='false'; });
 },true);
 function boot(){
  var B=window.__b2;
  if(!B)return false;
  if(window.__v616done)return true;
  window.__v616done=1;

  function wiz(){
   try{
    var s=scr(); if(!s)return;
    /* v1109: الشرط بقى على الراوت نفسه مش على نص العنوان — «أمر تشغيل جديد» كان بياخد كارت الضريبة واللوجو */
    var _r1109=''; try{ _r1109=String(typeof ROUTE!=='undefined'?ROUTE:'') }catch(_e1109){}
    if(_r1109!=='start-production'&&_r1109!=='setup-wizard')return;
    if(s.querySelector('[data-v616]'))return;
    var card=document.createElement('div');
    card.setAttribute('data-v616','1');
    card.className='card sec';
    card.style.marginTop='14px';
    card.innerHTML='<div class="phead"><div><b>حالة التجهيز</b> </div>'+
      '<div class="acts"><button class="b p" data-v616ref>تحديث</button></div></div><div data-v616body style="margin-top:10px" class="mut">بيتم التحميل…</div>';
    s.appendChild(card);
    var body=card.querySelector('[data-v616body]');
    function load(){
     body.innerHTML='<span class="mut">بيتم التحميل…</span>';
     SB.rpc('rpc_setup_status',{}).then(function(res){
      var o=(res&&(res.data||res))||{};
      var steps=o.steps||[];
      if(!steps.length){ body.innerHTML='<div class="mut">مفيش بيانات حالة.</div>'; return; }
      var h='<div class="mut" style="margin-bottom:8px">جاهز '+esc(o.readyCount)+' من '+esc(o.totalSteps)+'</div><table class="tbl"><thead><tr><th>الخطوة</th><th>الحالة</th><th>الناقص</th></tr></thead><tbody>';
      steps.forEach(function(st){
       var ok=!!st.ready;
       h+='<tr><td>'+esc(st.title||st.code)+'</td><td>'+(ok?'<span style="color:#1a7f37">جاهز</span>':'<span style="color:#b42318">ناقص</span>')+'</td><td>'+(ok?'-':esc(st.missing||st.detail||''))+'</td></tr>';
      });
      body.innerHTML=h+'</tbody></table>';
     }).catch(function(e){
      var m=(e&&(e.message||e.details))||'خطأ غير معروف';
      body.innerHTML='<div style="padding:10px;border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;font-size:12.5px">'+esc(m)+'</div>';
     });
    }
    card.querySelector('[data-v616ref]').addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();load();});
    load();

    /* خطوة الضريبة + اللوجو */
    if(s.querySelector('[data-v616tax]'))return;
    var tax=document.createElement('div');
    tax.setAttribute('data-v616tax','1');
    tax.className='card sec';
    tax.style.marginTop='14px';
    tax.innerHTML='<h4>٣) الضريبة واللوجو</h4>'+
      '<div class="cols" style="--n:2">'+
      '<div class="field2"><label>الضريبة على الفواتير (VAT)</label><select class="ctl" data-t="vat"><option value="">اختر...</option><option>لا</option><option>نعم</option></select><span class="mut" style="display:block;font-size:11px;margin-top:5px;line-height:1.5">بتتحسب على كل سطر فى الفاتورة.</span></div>'+
      '<div class="field2"><label>الضريبة فى قائمة الدخل</label><select class="ctl" data-t="tax"><option value="">اختر...</option><option>لا</option><option>نعم</option></select><span class="mut" style="display:block;font-size:11px;margin-top:5px;line-height:1.5">بتظهر فى قائمة الدخل بس — مش بتتحسب على الفاتورة.</span></div>'+
      '<div class="field2"><label>طريقة حساب الضريبة</label><select class="ctl" data-t="mode"><option value="">اختر...</option><option value="exclusive">الضريبة بتتضاف على السعر</option><option value="inclusive">السعر شامل الضريبة</option></select></div>'+
      '<div class="field2"><label>نسبة الضريبة %</label><input class="ctl" data-t="rate" inputmode="decimal" placeholder="14"></div>'+
      '<div class="field2"><label>رابط اللوجو</label><input class="ctl" data-t="logo" placeholder="https://..."></div>'+
      '</div><div style="margin-top:10px"><button class="b p" data-v616save>حفظ إعدادات الضريبة واللوجو</button></div>'+
      '<div id="v616VatStatus" class="note" style="margin-top:10px">الضريبة على الفواتير: بيتم القراءة…</div>';
    s.appendChild(tax);
    var saveTax=function(ev){
     ev.preventDefault(); ev.stopPropagation();
     var vatOn=tax.querySelector('[data-t="vat"]').value;
     var taxOn=tax.querySelector('[data-t="tax"]').value;
     var mode=tax.querySelector('[data-t="mode"]').value;
     var rate=String(tax.querySelector('[data-t="rate"]').value||'').trim();
     var logo=String(tax.querySelector('[data-t="logo"]').value||'').trim();
     var jobs=[];
     if(vatOn==='نعم')jobs.push(['vatEnabled','true']); else if(vatOn==='لا')jobs.push(['vatEnabled','false']);
     if(taxOn==='نعم')jobs.push(['taxEnabled','true']); else if(taxOn==='لا')jobs.push(['taxEnabled','false']);
     if(mode)jobs.push(['vatMode',mode]);
     if(rate){ var r=Number(rate); if(!isFinite(r)||r<0||r>100){ say('نسبة الضريبة لازم تكون بين 0 و 100'); return; } jobs.push(['vatDefaultRate',String(r)]); }
     if(logo){
      if(!/^https:\/\//.test(logo)&&!/^data:image\//.test(logo)){ say('رابط اللوجو لازم يبدأ بـ https:// أو data:image/'); return; }
      jobs.push(['logoUrl',logo]);
     }
     if(!jobs.length){ say('مفيش حاجة تتحفظ'); return; }
     var btn=this; btn.disabled=true;
     var chain=Promise.resolve();
     var failed=null;
     jobs.forEach(function(j){
      chain=chain.then(function(){
       return SB.rpc('rpc_setting_save',{p_key:j[0],p_value:j[1]}).catch(function(e){
        if(!failed)failed=(j[0]+': '+((e&&(e.message||e.details))||'خطأ'));
       });
      });
     });
     chain.then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_setting_save')}catch(_){}return}
      btn.disabled=false;
      if(failed){ say('القاعدة رفضت: '+failed); return; }
      say('اتحفظت إعدادات الضريبة واللوجو');
      try{ paintVat(); }catch(_){try{window.__swallow&&window.__swallow('L21760',_)}catch(_){}}
     });
    };
    tax.querySelector('[data-v616save]').addEventListener('click',saveTax);
    tax.querySelector('[data-v616save]').addEventListener('pointerdown',saveTax);
    var paintVat=function(){
     var el=tax.querySelector('#v616VatStatus'); if(!el)return;
     SB.table('settings','select=key,value&key=in.(vatEnabled,taxEnabled)').then(function(rows){
      var m={}; (rows||[]).forEach(function(r){ if(r&&r.key!=null)m[r.key]=String(r.value); });
      var vat=(m.vatEnabled==='true'||m.vatEnabled==='1');
      var tx=(m.taxEnabled==='true'||m.taxEnabled==='1');
      el.innerHTML='<b>الضريبة على الفواتير: '+(vat?'مفتوحة':'مقفولة')+'</b> · الضريبة فى قائمة الدخل: '+(tx?'ظاهرة':'مخفية');
      el.style.background=(vat?'#fffbea':'#f8fafc');
      el.style.borderColor=(vat?'#f0b429':'#d8dee8');
      var sv=tax.querySelector('[data-t="vat"]'), st2=tax.querySelector('[data-t="tax"]');
      if(sv&&!sv.value)sv.value=vat?'نعم':'لا';
      if(st2&&!st2.value)st2.value=tx?'نعم':'لا';
     }).catch(function(){ el.textContent='الضريبة على الفواتير: مش قادر أقرا الحالة دلوقتى.'; });
    };
    paintVat();
    var vatSel=tax.querySelector('[data-t="vat"]');
    if(vatSel)vatSel.addEventListener('change',function(){
     if(String(vatSel.value)!=='نعم')return;
     window.__vatWarn(function(ok){ if(!ok)vatSel.value='لا'; });
    });
   }catch(e){try{window.__swallow&&window.__swallow('L21818',e)}catch(_){}}
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__v616){
   window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(wiz,400);setTimeout(wiz,1100);return r};
   try{_o.__v616=1}catch(e){try{window.__swallow&&window.__swallow('L21823',e)}catch(_){}}
  }
  setTimeout(wiz,2000);
  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v621: بنود بـvariant_code + تسليم عهدة بالباقي + شاشة المفاتيح السرية */
(function(){
 if(window.__v621)return; window.__v621=1;
 function scr(){return document.getElementById('screen')}
 function say(m){ try{ if(typeof window.toast==='function') window.toast(m) }catch(e){try{window.__swallow&&window.__swallow('L21838',e)}catch(_){}} }
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function head(){ var h=document.querySelector('header h1'); return h?String(h.textContent||''):'' }
 function boot(){
  var B=window.__b2;
  if(!B||typeof B.frm!=='function')return false;
  if(window.__v621done)return true;
  window.__v621done=1;
  var P2=B.P2, frm=B.frm, crumb=B.crumbs, dt=B.dt;
  var inp=function(ph){return '<input class="ctl" placeholder="'+(ph||'')+'">'};
  var REMAIN={};   /* variantCode -> qtyRemaining */

  function itemsHtml(){
   return '<div class="card sec" style="margin-top:14px"><div class="phead"><div><b>البنود</b></div>'+
     '<div class="acts"><button class="b p" data-lineadd>إضافة بند</button></div></div>'+
     '<div data-lines style="margin-top:10px"><div class="mut">مفيش بنود. اضغط «إضافة بند».</div></div></div>';
  }
  function isCustody(){ return head().indexOf('تسليم نقدية')>=0 }
  function addLine(){
   var box=document.querySelector('[data-lines]'); if(!box)return;
   if(box.querySelector('.mut'))box.innerHTML='';
   var cust=isCustody();
   if(!box.querySelector('table')){
    box.innerHTML='<table class="tbl"><thead><tr><th>الصنف</th><th>الكمية</th>'+(cust?'<th>الباقي مع المندوب</th>':'<th>ملاحظات</th>')+'<th></th></tr></thead><tbody></tbody></table>';
   }
   var tr=document.createElement('tr');
   tr.setAttribute('data-line','1');
   tr.innerHTML='<td><select class="ctl" data-f="vc" style="min-width:200px"><option value="">اختر...</option></select></td>'+
    '<td><input class="ctl" data-f="qty" inputmode="decimal" placeholder="0" style="width:90px"></td>'+
    (cust?'<td data-f="rem" class="mut">-</td>':'<td><input class="ctl" data-f="notes" placeholder="اختياري" style="width:140px"></td>')+
    '<td><button class="b g" data-linedel>حذف</button></td>';
   box.querySelector('tbody').appendChild(tr);
   var sel=tr.querySelector('[data-f="vc"]');
   SB.rpc('rpc_items_for_picker',{p_search:null,p_limit:500}).then(function(res){
    var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
    rows.forEach(function(r){
     var code=r.variant_code||r.code||'';
     if(!code)return;
     var o=document.createElement('option');
     o.value=code;
     o.textContent=(r.product_name?String(r.product_name)+(r.variant_name?(' — '+r.variant_name):''):code)+(r.available_qty!=null?(' · متاح '+r.available_qty):'');
     sel.appendChild(o);
    });
    if(sel.options.length<2){
     sel.innerHTML='<option value="">مفيش أصناف مسجلة</option>';
     if(!box.querySelector('[data-noitems]')){
      var n=document.createElement('div'); n.setAttribute('data-noitems','1');
      n.innerHTML='<div class="note" style="margin-top:8px">مفيش أصناف مسجلة في القاعدة — ضيف أصناف من شاشة الأصناف الأول، وبعدها البند هيبقى قابل للاختيار. <button class="b p" type="button" data-go="items">فتح شاشة الأصناف</button></div>';
      box.appendChild(n);
     }
    }
   }).catch(function(e){
    sel.innerHTML='<option value="">'+((window.__failText&&window.__failText(e))||'تعذّر تحميل الأصناف')+'</option>';
   });
   if(cust){
    sel.addEventListener('change',function(){
     var td=tr.querySelector('[data-f="rem"]');
     var v=REMAIN[sel.value];
     td.textContent=(v===undefined?'-':String(v));
    });
   }
   tr.querySelector('[data-linedel]').addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();tr.remove();});
  }
  function readLines(){
   var box=document.querySelector('[data-lines]'); if(!box)return [];
   var cust=isCustody(), out=[];
   [].slice.call(box.querySelectorAll('tr[data-line]')).forEach(function(tr){
    var sel=tr.querySelector('[data-f="vc"]'), q=tr.querySelector('[data-f="qty"]');
    var code=sel?sel.value:'', qty=Number(String(q?q.value:'').replace(/,/g,''));
    if(!code||!isFinite(qty)||qty<=0)return;
    var line={variant_code:code,qty:qty};
    if(!cust){ var n=tr.querySelector('[data-f="notes"]'); if(n&&n.value)line.notes=n.value; }
    out.push(line);
   });
   return out;
  }
  function loadRemain(repId){
   REMAIN={};
   if(!repId)return Promise.resolve();
   return SB.rpc('rpc_veh_stock_load_list',{p_search:null,p_rep_id:repId,p_page:1,p_size:200}).then(function(res){
    var rows=(res&&(res.rows||res.data||res.items))||[];
    rows.forEach(function(r){ if(r.variantCode)REMAIN[r.variantCode]=r.qtyRemaining; });
   }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
  }

  /* طلب صرف مواد */
  P2('material-request-new','طلب صرف مواد',function(){return frm('طلب صرف مواد',[['',3,[
    ['التاريخ',dt(),1],
    ['المخزن','<select class="ctl" data-wh><option value="">اختر...</option></select>',0],
    ['ملاحظات',inp('ملاحظات'),0]
   ]]],{crumb:crumb(['المخزون','warehouses'],'طلبات صرف المواد','طلب جديد'),note:'الطلب بيسجّل مستند بنود (صنف + كمية). مفيش صرف مخزون ولا سعر في المستند.'})+
   itemsHtml()},{});

  /* تسليم نقدية مندوب */
  P2('custody-settle-new','تسليم نقدية مندوب',function(){return frm('تسليم نقدية مندوب',[['',3,[
    ['المندوب','<select class="ctl" data-rep><option value="">اختر...</option></select>',1],
    ['تاريخ التسوية',dt(),1],
    ['ملاحظات',inp('ملاحظات'),0]
   ]]],{crumb:crumb(['إدارة الأسطول','vehicles'],'تسليم نقدية المناديب','تسليم جديد'),note:'التسليم بيسجّل مستند بنود. الكمية ماتزيدش عن الباقي مع المندوب — والقاعدة بترفض لو زادت.'})+
   itemsHtml()},{});

  function fillWh(){
   var el=document.querySelector('[data-wh]'); if(!el||el.getAttribute('data-w')==='1')return;
   el.setAttribute('data-w','1');
   SB.rpc('rpc_warehouses_select_list',{}).then(function(res){
    var rows=(res&&(res.rows||res.data||res.items))||[];
    rows.forEach(function(r){var o=document.createElement('option');o.value=r.id||'';o.textContent=(r.name||r.id||'');el.appendChild(o)});
   }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
  }
  function fillRep(){
   var el=document.querySelector('[data-rep]'); if(!el||el.getAttribute('data-r')==='1')return;
   el.setAttribute('data-r','1');
   SB.rpc('rpc_employees_list',{p_search:null,p_page:1,p_size:500}).then(function(res){
    var rows=(res&&(res.rows||res.data||res.items))||[];
    rows.forEach(function(r){var o=document.createElement('option');o.value=r.id||'';o.textContent=((r.code?r.code+' — ':'')+(r.name||r.full_name||r.id||''));el.appendChild(o)});
   }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
   el.addEventListener('change',function(){ loadRemain(el.value).then(function(){
    [].slice.call(document.querySelectorAll('tr[data-line]')).forEach(function(tr){
     var s2=tr.querySelector('[data-f="vc"]'), td=tr.querySelector('[data-f="rem"]');
     if(s2&&td){ var v=REMAIN[s2.value]; td.textContent=(v===undefined?'-':String(v)); }
    });
   }); });
  }

  function saveForm(){
   try{
    /* v959: الشاشة دي شاشة سطور — لو مفيش جدول سطور ولا زرار «أضف بند» يبقى الزرار مش بتاعنا */
    if(!document.querySelector('#screen [data-lineadd]') && !document.querySelector('#screen tr[data-line]')) return;
    var t=head();
    var lines=readLines();
    if(!lines.length){ say('ضيف بند واحد على الأقل'); return; }
    var d=document.querySelector('#screen input[type="date"]');
    var dval=d?d.value:null;
    if(!dval){ say('حدد التاريخ'); return; }
    var notes=(function(){var fs=document.querySelectorAll('#screen .field2');for(var i=0;i<fs.length;i++){var lb=fs[i].querySelector('label');if(lb&&String(lb.textContent||'').trim()==='ملاحظات'){var el=fs[i].querySelector('input');return el?el.value:null}}return null})();
    if(t.indexOf('طلب صرف مواد')>=0){
     var wh=document.querySelector('[data-wh]');
     if(!wh||!wh.value){ say('اختر المخزن'); return; }
     var whName=(wh.selectedOptions&&wh.selectedOptions[0])?String(wh.selectedOptions[0].textContent||'').trim():'';
     modal('تأكيد حفظ طلب الصرف','<div style="line-height:2">المخزن: <b>'+whName+'</b><br>عدد البنود: <b>'+lines.length+'</b><br>التاريخ: <b>'+dval+'</b>'+(notes?('<br>ملاحظات: <b>'+String(notes).slice(0,80)+'</b>'):'')+'</div>','حفظ الطلب',function(){
      SB.rpc('rpc_material_request_save',{p_id:null,p_date:dval,p_warehouse_id:(wh&&wh.value)||null,p_status:'مسودة',p_notes:notes||null,p_lines:lines}).then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_material_request_save')}catch(_){}return}
       var dd=(res&&(res.data||res))||{};
       say('اتحفظ طلب الصرف'+(dd.request_no?(' رقم '+dd.request_no):''));
       openRoute('material-requests');
      }).catch(function(e){ say((window.__failText&&window.__failText(e))||('القاعدة رفضت: '+String((e&&(e.message||e.details))||''))); });
     });
     return;
    }
    if(t.indexOf('تسليم نقدية')>=0){
     var rep=document.querySelector('[data-rep]');
     if(!rep||!rep.value){ say('اختر المندوب'); return; }
     for(var i=0;i<lines.length;i++){
      var rem=REMAIN[lines[i].variant_code];
      if(rem!==undefined&&lines[i].qty>Number(rem)){
       say('الكمية أكبر من الباقي مع المندوب للصنف '+lines[i].variant_code+' (الباقي '+rem+')');
       return;
      }
     }
     SB.rpc('rpc_rep_custody_settle',{p_rep_id:rep.value,p_lines:lines,p_settle_date:dval,p_notes:notes||null,p_load_id:null}).then(function(){
      say('اتسجل تسليم النقدية');
     }).catch(function(e){ var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف'; say('القاعدة رفضت: '+m); });
    }
   }catch(e){try{window.__swallow&&window.__swallow('L21998',e)}catch(_){}}
  }

  /* ---------- المفاتيح السرية ---------- */
  var SECRETS=['easyOrdersApiKey','easyOrdersSecret','easyOrdersWorkerToken'];
  P2('secret-settings','المفاتيح السرية',function(){
   return '<div class="card sec"><div class="phead"><div><b>المفاتيح السرية</b> <span class="mut" style="font-size:11px">أدمن فقط</span></div></div>'+
    '<div class="note" style="margin:10px 0">القيمة مش بتترجع من القاعدة أبدًا. الحقل بيتفضّى بعد الحفظ، واللي بيتسجل هو وقت آخر تحديث بس.</div>'+
    SECRETS.map(function(k){
     return '<div class="field2" data-sec="'+k+'" style="margin-bottom:10px"><label>'+k+'</label>'+
      '<input class="ctl" type="password" autocomplete="new-password" data-secin placeholder="••••••••">'+
      '<div style="margin-top:6px"><button class="b p" data-secset>تخزين المفتاح</button> <span class="mut" data-secstat></span></div></div>';
    }).join('')+'</div>';
  },{});

  function wireSecrets(){
   if(window.__secDeleg)return;
   window.__secDeleg=1;
   var handler=function(ev){
    var t=ev.target; if(!t||!t.closest)return;
    var btn=t.closest('[data-secset]'); if(!btn)return;
    ev.preventDefault(); ev.stopPropagation();
    var card=btn.closest('[data-sec]'); if(!card)return;
    var key=card.getAttribute('data-sec');
    var inp2=card.querySelector('[data-secin]');
    var stat=card.querySelector('[data-secstat]');
    var v=inp2?inp2.value:'';
    if(!v){ say('اكتب القيمة الأول'); return; }
    btn.disabled=true;
    SB.rpc('rpc_secret_setting_set',{p_key:key,p_value:v}).then(function(res){
     btn.disabled=false;
     if(inp2)inp2.value='';
     var o=(res&&(res.data||res))||{};
     if(stat)stat.textContent='اتحفظ · آخر تحديث '+String(o.updatedAt /* عقد مختلط — الاحتياطى مقصود */ ||o.updated_at||'');
    }).catch(function(e){
     btn.disabled=false;
     var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
     if(stat)stat.textContent='القاعدة رفضت: '+m;
    });
   };
   document.addEventListener('click',handler,true);
   document.addEventListener('pointerdown',handler,true);
  }
  function wire(){
   var add=document.querySelector('[data-lineadd]');
   if(add&&!add.__w){ add.__w=1; add.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();addLine();}); }
   var sb=document.querySelector('#screen [data-act="save"]');
   var _ours=!!document.querySelector('#screen [data-lineadd]');
   if(sb&&!_ours){ return }
   if(sb&&!sb.__w){
    sb.__w=1;
    sb.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();saveForm();});
    sb.addEventListener('pointerdown',function(ev){ev.preventDefault();ev.stopPropagation();saveForm();});
   }
   fillWh(); fillRep(); wireSecrets();
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__v621){
   window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(wire,300);setTimeout(wire,950);return r};
   try{_o.__v621=1}catch(e){try{window.__swallow&&window.__swallow('L22055',e)}catch(_){}}
  }
  setTimeout(wire,1900);
  return true;
 }
 if(!boot()){ var t=0; var iv=setInterval(function(){ t++; if(boot()||t>50) clearInterval(iv); },200); }
})();

;

/* v624: تعطيل حفظ معلومات الشركة بسبب تعارض مصدر البيانات */
(function(){
 if(window.__v624)return; window.__v624=1;
 function scr(){return document.getElementById('screen')}
 function apply(){
  try{
   var s=scr(); if(!s)return;
   var b=s.querySelector('[data-act="cosave"]');
   if(!b||b.getAttribute('data-v624')==='1')return;
   b.setAttribute('data-v624','1');
   b.disabled=true;
   b.setAttribute('aria-disabled','true');
   b.style.opacity='.55';
   b.style.cursor='not-allowed';
   b.title='محتاج تحديد مصدر البيانات';
   var n=document.createElement('span');
   n.setAttribute('data-v624n','1');
   n.className='mut';
   n.style.cssText='margin-inline-start:8px;font-size:12px';
   n.textContent='محتاج تحديد مصدر البيانات (تعارض بين companies/branches وsettings)';
   if(b.parentNode)b.parentNode.insertBefore(n,b.nextSibling);
  }catch(e){try{window.__swallow&&window.__swallow('L22087',e)}catch(_){}}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v624){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(apply,300);setTimeout(apply,900);return r};
  try{_o.__v624=1}catch(e){try{window.__swallow&&window.__swallow('L22092',e)}catch(_){}}
 }
 setTimeout(apply,1800);
})();

;

/* v626: حفظ معلومات الشركة على rpc_company_save + تحقق بالقراءة */
(function(){
 if(window.__v626)return; window.__v626=1;
 function say(m){ try{ if(typeof window.toast==='function') window.toast(m) }catch(e){try{window.__swallow&&window.__swallow('L22103',e)}catch(_){}} }
 function scr(){return document.getElementById('screen')}
 function fieldVal(words){
  var s=scr(); if(!s)return '';
  var fs=s.querySelectorAll('.field2');
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label'); if(!lb)continue;
   var t=String(lb.textContent||'').replace(/\*/g,'').trim();
   for(var k=0;k<words.length;k++){ if(t.indexOf(words[k])>=0){ var el=fs[i].querySelector('input,select,textarea'); return el?String(el.value||'').trim():'' } }
  }
  return '';
 }
 function go(ev){
  ev.preventDefault(); ev.stopPropagation();
  var name=fieldVal(['اسم الشركة','الاسم بالعربية','اسم الشركه']);
  var nameEn=fieldVal(['الاسم بالإنجليزية','الاسم الانجليزي','english']);
  var addr=fieldVal(['العنوان']);
  var phone=fieldVal(['الهاتف','التليفون','الموبايل']);
  var tax=fieldVal(['الرقم الضريبي','الضريبى']);
  var cr=fieldVal(['السجل التجاري','السجل التجارى']);
  var logo=fieldVal(['اللوجو','الشعار','logo']);
  var act=fieldVal(['النشاط','كود النشاط']);
  if(logo && !/^https:\/\//.test(logo) && !/^data:image\//.test(logo)){ say('رابط اللوجو لازم يبدأ بـ https:// أو data:image/'); return; }
  if(!name){ say('اسم الشركة مطلوب'); return; }
  var btn=ev.currentTarget; if(btn&&btn.disabled===false)btn.disabled=true;
  /* v685: "" صريح بدل null — القاعدة بتحوّله null بـ nullif(btrim())، والمستخدم يقدر يمسح خانة */
  SB.rpc('rpc_company_save',{p_name:String(name||''),p_name_en:String(nameEn||''),p_address:String(addr||''),p_phone:String(phone||''),
    p_tax_registration_number:String(tax||''),p_commercial_register:String(cr||''),p_logo_url:(logo?String(logo):(window.__coLogo===undefined?'':String(window.__coLogo))),p_activity_code:String(act||'')})
  .then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_company_save')}catch(_){}return}
   return SB.rpc('rpc_company_get',{}).then(function(res){
    var o=(res&&(res.data||res))||{};
    var got=String(o.name||o.company_name||'');
    say(got?('اتحفظ واتأكد بالقراءة: '+got):'اتحفظ — القراءة رجعت فاضية');
   });
  }).catch(function(e){
   var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
   say('القاعدة رفضت: '+m);
  }).then(function(){ if(btn){btn.disabled=false;btn.__locked=0;} });
 }
 function wire(){
  try{
   var s=scr(); if(!s)return;
   var b=s.querySelector('[data-act="cosave"]');
   if(!b)return;
   if(b.getAttribute('data-v624')==='1'){
    b.disabled=false; b.removeAttribute('aria-disabled'); b.style.opacity=''; b.style.cursor=''; b.title='';
    b.removeAttribute('data-v624');
    var n=s.querySelector('[data-v624n]'); if(n)n.remove();
   }
   if(b.__v626)return;
   b.__v626=1;
   b.addEventListener('click',go);
   b.addEventListener('pointerdown',go);
  }catch(e){try{window.__swallow&&window.__swallow('L22156',e)}catch(_){}}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v626){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(wire,320);setTimeout(wire,980);return r};
  try{_o.__v626=1}catch(e){try{window.__swallow&&window.__swallow('L22161',e)}catch(_){}}
 }
 setTimeout(wire,1800);
})();

;

/* v627: تعليم أزرار الحفظ اللي أنا موصّلها بعلامة data-wired=1 (عشان مسح الأزرار الميتة مايغلطش) */
(function(){
 if(window.__v627)return; window.__v627=1;
 function isMe(u){ try{var _s=JSON.parse(localStorage.getItem('erp_sess_v1')||'null');var _me=(_s&&_s.user&&(_s.user.name||_s.user.full_name||_s.user.email))||'';return !!_me&&String(u).trim()===String(_me).trim()}catch(e){return false} }
 function isMeUser(u){ return isMe(u) }
 function mark(){
  try{
   var s=document.getElementById('screen'); if(!s)return;
   var b=s.querySelector('[data-act="save"]');
   if(b&&b.__v626){ b.setAttribute('data-wired','1'); }
   if(b&&(b.__v620||b.getAttribute('data-wired')==='1')){ b.setAttribute('data-wired','1'); }
   var cos=s.querySelector('[data-act="cosave"]');
   if(cos&&cos.__v626)cos.setAttribute('data-wired','1');
  }catch(e){try{window.__swallow&&window.__swallow('L22180',e)}catch(_){}}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v627){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(mark,400);setTimeout(mark,1100);return r};
  try{_o.__v627=1}catch(e){try{window.__swallow&&window.__swallow('L22185',e)}catch(_){}}
 }
 setTimeout(mark,1900);
})();

;

/* v628: صنف جديد — rpc_add_product + مجموعة الأصناف من القاعدة */
(function(){
 if(window.__v628)return; window.__v628=1;
 function scr(){return document.getElementById('screen')}
 function say(m){ try{ if(typeof window.toast==='function') window.toast(m) }catch(e){try{window.__swallow&&window.__swallow('L22197',e)}catch(_){}} }
 function boxOf(lbl){
  var s=scr(); if(!s)return null;
  var fs=s.querySelectorAll('.field2');
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label'); if(!lb)continue;
   if(String(lb.textContent||'').replace(/\*/g,'').trim()===lbl)return fs[i];
  }
  return null;
 }
 function valOf(lbl){ var b=boxOf(lbl); if(!b)return ''; var el=b.querySelector('input,select,textarea'); return el?String(el.value||'').trim():'' }

 function fillGroups(){
  try{
   var b=boxOf('مجموعة الأصناف'); if(!b)return;
   var el=b.querySelector('select'); if(!el||el.getAttribute('data-g')==='1')return;
   el.setAttribute('data-g','1');
   SB.rpc('rpc_item_groups_list',{p_search:null,p_type:null,p_page:1,p_size:300}).then(function(res){
    var rows=(res&&(res.rows||res.data||res.items))||[];
    el.innerHTML='<option value="">اختر...</option>';
    if(!rows.length){ var o=document.createElement('option'); o.value=''; o.textContent='مفيش مجموعات مسجلة'; el.appendChild(o); return; }
    rows.forEach(function(r){
     var code=r.code||r.group_code||r.sub_category_code||r.id||'';
     var o=document.createElement('option'); o.value=code;
     o.textContent=(r.name?code+' — '+r.name:code);
     el.appendChild(o);
    });
   }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
  }catch(e){try{window.__swallow&&window.__swallow('L22225',e)}catch(_){}}
 }
 function save(ev){
  ev.preventDefault(); ev.stopPropagation();
  var name=valOf('اسم الصنف'), grp=valOf('مجموعة الأصناف'), price=Number(String(valOf('سعر البيع')).replace(/,/g,''));
  if(!name){ say('اسم الصنف مطلوب'); return; }
  if(!grp){ say('اختر مجموعة الأصناف'); return; }
  if(!isFinite(price)||price<0){ say('سعر البيع لازم يكون رقم'); return; }
  var b=ev.currentTarget; if(b)b.disabled=true;
  SB.rpc('rpc_add_product',{p_name:name,p_sub_category_code:grp,p_base_price:price,p_image:null,p_description:null,p_manual_code:null})
  .then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_add_product')}catch(_){}return}
   if(b)b.disabled=false;
   /* v1525: rpc_add_product بترجّع جدول صف واحد — الكود جوه res[0] */
   var _row=Array.isArray(res)?(res[0]||{}):((res&&res.rows&&res.rows[0])||res||{});
   var code=(_row&&(_row.code||_row.product_code||_row.p_code))||'';
   if(window.__sayItemSaved)window.__sayItemSaved('اتحفظ الصنف',name,code); else say('اتحفظ الصنف'+(code?(' · '+code):''));
  }).catch(function(e){
   if(b)b.disabled=false;
   var m=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
   say('القاعدة رفضت: '+m);
  });
 }
 function wire(){
  try{
   var s=scr(); if(!s)return;
   var h=document.querySelector('header h1'); var t=h?String(h.textContent||''):'';
   if(t.indexOf('صنف جديد')<0||window.__itemOwner650)return;
   fillGroups();
   var b=s.querySelector('[data-act="save"]');
   if(b&&!b.__v628){ b.__v628=1; b.addEventListener('click',save); b.addEventListener('pointerdown',save); }
  }catch(e){try{window.__swallow&&window.__swallow('L22253',e)}catch(_){}}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v628){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(wire,320);setTimeout(wire,980);return r};
  try{_o.__v628=1}catch(e){try{window.__swallow&&window.__swallow('L22258',e)}catch(_){}}
 }
 setTimeout(wire,1800);
})();

;

/* v629: الوحدة — rpc_set_variant_uom بعد إنشاء الصنف + منع تكرار الإنشاء */
(function(){
 if(window.__v629)return; window.__v629=1;
 var W={};                 /* نداءات إنشاء صنف شغالة دلوقتي (منع التكرار) */
 var LAST=null;            /* آخر محاولة وحدة فشلت، لإعادة المحاولة */
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L22272',e)}catch(_){}}}
 function scr(){return document.getElementById('screen')}
 function boxByLabel(txt){
  var s=scr(); if(!s)return null;
  var fs=s.querySelectorAll('.field2');
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label'); if(!lb)continue;
   if(String(lb.textContent||'').replace(/\*/g,'').trim()===txt)return fs[i];
  }
  return null;
 }
 function errText(e){
  if(!e)return 'خطأ غير معروف';
  var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});
  return p.length?String(p[0]):String(e);
 }
 /* ---------- ١) وحدات الملابس بدل كيس/زجاجة ---------- */
 var UNITS=['قطعة','دستة','كرتونة'];
 function fixUnits(){
  try{
   if(route()!=='item-new')return;
   var b=boxByLabel('الوحدة'); if(!b)return;
   var sel=b.querySelector('select'); if(!sel||sel.getAttribute('data-v629'))return;
   sel.setAttribute('data-v629','1');
   var cur=String(sel.value||'').trim();
   sel.innerHTML=UNITS.map(function(u){return '<option value="'+u+'">'+u+'</option>'}).join('');
   sel.value=(UNITS.indexOf(cur)>=0)?cur:UNITS[0];
   try{sel.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){try{window.__swallow&&window.__swallow('L22299',e)}catch(_){}}
  }catch(e){try{window.__swallow&&window.__swallow('L22300',e)}catch(_){}}
 }
 /* ---------- ٢) حقول الوحدة البديلة (اختياري) ---------- */
 function injectAlt(){
  try{
   if(route()!=='item-new')return;
   var b=boxByLabel('الوحدة'); if(!b||!b.parentNode)return;
   if(document.getElementById('v629alt'))return;
   var w1=document.createElement('div'); w1.className='field2'; w1.setAttribute('data-v629alt','1');
   var l1=document.createElement('label'); l1.textContent='الوحدة البديلة (اختياري)';
   var i1=document.createElement('input'); i1.className='ctl'; i1.id='v629alt'; i1.placeholder='مثال: كرتونة';
   var m1=document.createElement('small'); m1.className='mut'; m1.textContent='لو سيبتها فاضية، الوحدة الأساسية بس هي اللي تتسجل';
   w1.appendChild(l1); w1.appendChild(i1); w1.appendChild(m1);
   var w2=document.createElement('div'); w2.className='field2'; w2.setAttribute('data-v629alt','1');
   var l2=document.createElement('label'); l2.textContent='عدد الوحدات الأساسية في البديلة';
   var i2=document.createElement('input'); i2.className='ctl'; i2.id='v629fac'; i2.type='number'; i2.min='1'; i2.placeholder='مثال: 12';
   w2.appendChild(l2); w2.appendChild(i2);
   b.parentNode.insertBefore(w1,b.nextSibling);
   b.parentNode.insertBefore(w2,w1.nextSibling);
  }catch(e){try{window.__swallow&&window.__swallow('L22319',e)}catch(_){}}
 }
 function snap(){
  var out={unit:'',alt:'',factor:null};
  try{
   var b=boxByLabel('الوحدة'); var sel=b?b.querySelector('select'):null;
   out.unit=sel?String(sel.value||'').trim():'';
   var a=document.getElementById('v629alt'), f=document.getElementById('v629fac');
   out.alt=a?String(a.value||'').trim():'';
   var fv=f?String(f.value||'').replace(/,/g,'').trim():'';
   out.factor=(fv!==''&&isFinite(Number(fv)))?Number(fv):null;
  }catch(e){try{window.__swallow&&window.__swallow('L22330',e)}catch(_){}}
  return out;
 }
 /* ---------- ٣) استخراج كود المتغير من رد الإنشاء ---------- */
 var VK=['variant_code','variantCode','variant_id','p_variant_code'];
 function pickVariant(res){
  function dig(o,d){
   if(!o||d>2)return '';
   if(Array.isArray(o)){ for(var i=0;i<o.length;i++){ var r=dig(o[i],d+1); if(r)return r } return '' }
   if(typeof o!=='object')return '';
   for(var k=0;k<VK.length;k++){ if(o[VK[k]]!=null&&String(o[VK[k]]).trim()!=='')return String(o[VK[k]]).trim() }
   var keys=['data','rows','row','result','product','variant','variants'];
   for(var j=0;j<keys.length;j++){ if(o[keys[j]]!=null){ var r2=dig(o[keys[j]],d+1); if(r2)return r2 } }
   return '';
  }
  return dig(res,0);
 }
 /* ---------- ٤) شريط الرسالة + إعادة المحاولة ---------- */
 function hideBanner(){ var b=document.getElementById('v629bn'); if(b)b.remove() }
 function banner(msg,payload){
  try{
   hideBanner();
   var d=document.createElement('div'); d.id='v629bn';
   d.style.cssText='position:fixed;inset-inline:12px;bottom:12px;z-index:99999;background:#fff7ed;border:1px solid #fdba74;color:#7c2d12;border-radius:10px;padding:12px 14px;font-size:13px;display:flex;gap:10px;align-items:center;justify-content:space-between;box-shadow:0 8px 24px rgba(0,0,0,.12)';
   var t=document.createElement('div'); t.textContent=msg; t.style.cssText='flex:1;min-width:0';
   d.appendChild(t);
   if(payload){
    var r=document.createElement('button'); r.type='button'; r.className='b p'; r.textContent='إعادة محاولة الوحدة';
    r.addEventListener('click',function(){ r.disabled=true; setUom(payload,function(ok,m){ if(ok){hideBanner(); say('اتسجلت الوحدة: '+payload.p_base_unit)} else { r.disabled=false; banner('اتحفظ الصنف، لكن الوحدة ماتسجلتش: '+m, payload) } }) });
    d.appendChild(r);
   }
   var x=document.createElement('button'); x.type='button'; x.className='b'; x.textContent='إغلاق';
   x.addEventListener('click',hideBanner); d.appendChild(x);
   document.body.appendChild(d);
  }catch(e){try{window.__swallow&&window.__swallow('L22364',e)}catch(_){}}
 }
 function setUom(payload,cb){
  try{
   SB.rpc('rpc_set_variant_uom',payload).then(function(){ if(cb)cb(true,'') },function(e){ if(cb)cb(false,errText(e)) });
  }catch(e){ if(cb)cb(false,errText(e)) }
 }
 /* ---------- ٥) بعد إنشاء الصنف ---------- */
 function after(res,ctx){
  if(!ctx||!ctx.unit){ banner('اتحفظ الصنف، لكن الوحدة ماتسجلتش: مفيش وحدة متسجلة على الشاشة.',null); return }
  if(ctx.alt&&!(ctx.factor>0)){ banner('اتحفظ الصنف، لكن الوحدة ماتسجلتش: عدد الوحدات في «'+ctx.alt+'» لازم يكون رقم أكبر من صفر.',null); return }
  var vc=pickVariant(res);
  if(!vc){ banner('اتحفظ الصنف، لكن الوحدة ماتسجلتش: رد قاعدة البيانات رجع من غير كود المتغير.',null); return }
  var payload={p_variant_code:vc,p_base_unit:ctx.unit,p_alt_unit:(ctx.alt||null),p_alt_factor:(ctx.alt?(ctx.factor||null):null)};
  LAST=payload;
  setUom(payload,function(ok,m){
   if(ok){ hideBanner(); say('اتسجلت الوحدة: '+ctx.unit+(ctx.alt?(' · '+ctx.alt):'')) }
   else { banner('اتحفظ الصنف، لكن الوحدة ماتسجلتش: '+m, payload) }
  });
 }
 /* ---------- ٦) اعتراض النداء نفسه — v650: متوقف، مفيش اعتراض عام ---------- */
 function wrap(){ return;
  try{
   if(typeof SB==='undefined'||typeof SB.rpc!=='function')return;
   if(window.__v629MINE&&SB.rpc===window.__v629MINE)return;
   var orig=SB.rpc;
   var w=function(name,args){
    if(name!=='rpc_add_product')return orig.apply(SB,arguments);
    var key='';
    try{key=JSON.stringify(args||{})}catch(e){key=String(Math.random())}
    if(W[key])return W[key];
    var ctx=snap();
    var p=orig.call(SB,name,args).then(function(res){
     delete W[key];
     try{after(res,ctx)}catch(e){try{window.__swallow&&window.__swallow('L22398',e)}catch(_){}}
     return res;
    },function(err){ delete W[key]; throw err });
    W[key]=p; return p;
   };
   w.__v629=1; w.__cnt=1; w.__dd=1; w.__idem=1; w.__lg=1;
   SB.rpc=w; window.__v629MINE=w;
  }catch(e){try{window.__swallow&&window.__swallow('L22405',e)}catch(_){}}
 }
 /* منع الضغط المزدوج: v628 كان بيحفظ على pointerdown، وv394 على click — اتنين إنشاء */
 document.addEventListener('pointerdown',function(e){
  try{
   if(route()!=='item-new')return;
   var b=(e.target&&e.target.closest)?e.target.closest('[data-act="save"]'):null;
   if(!b)return;
   e.stopImmediatePropagation();
  }catch(x){try{window.__swallow&&window.__swallow('L22414',x)}catch(_){}}
 },true);
 setInterval(function(){try{wrap();fixUnits();injectAlt()}catch(e){try{window.__swallow&&window.__swallow('L22416',e)}catch(_){}}},700);
 wrap(); fixUnits(); injectAlt();
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v629){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(function(){fixUnits();injectAlt()},260);setTimeout(function(){fixUnits();injectAlt()},900);return r};
  try{_o.__v629=1}catch(e){try{window.__swallow&&window.__swallow('L22421',e)}catch(_){}}
 }
})();

;

/* v630: معاملات مطابقة للتوقيع — الدوال اللي مفيهاش p_idempotency_key مابتبعتوش خالص */
(function(){
 if(window.__v630)return; window.__v630=1;
 var RAW={}, IDEM={};
 ["rpc_add_account", "rpc_add_attachment", "rpc_add_check", "rpc_add_cost_center", "rpc_add_currency", "rpc_add_customer", "rpc_add_customer_opening_balance", "rpc_add_employee", "rpc_add_employee_advance", "rpc_add_inventory_batch", "rpc_add_items_to_invoice", "rpc_add_loan", "rpc_add_opening_balance", "rpc_add_opening_balance_new_account", "rpc_add_opening_fixed_asset", "rpc_add_opening_inventory", "rpc_add_other_revenue", "rpc_add_petty_cash", "rpc_add_price_list", "rpc_add_product", "rpc_add_product_with_variants", "rpc_add_sales_rep", "rpc_add_sales_rep_expense", "rpc_add_sales_team", "rpc_add_season", "rpc_add_supplier", "rpc_add_treasury_account", "rpc_add_treasury_opening_balance", "rpc_add_unit", "rpc_add_variant", "rpc_add_warehouse", "rpc_create_category", "rpc_create_credit_note", "rpc_create_debit_note", "rpc_create_delivery_note", "rpc_create_invoice", "rpc_create_purchase_request", "rpc_create_quick_invoice", "rpc_create_quotation", "rpc_create_sales_order", "rpc_record_attendance", "rpc_record_standalone_supplier_return", "rpc_record_supplier_return", "rpc_save_opening_balances", "rpc_save_quantity_discount"].forEach(function(n){RAW[n]=1});
 ["rpc_add_capital_movement", "rpc_add_partner_opening_capital", "rpc_create_purchase_invoice", "rpc_create_purchase_order", "rpc_create_purchase_receipt", "rpc_journal_entry_create", "rpc_payment_voucher", "rpc_payment_voucher_ex", "rpc_pos_sale", "rpc_post_manual_journal", "rpc_profit_distribute", "rpc_purchase_invoice_create", "rpc_purchase_receipt_create", "rpc_receipt_voucher", "rpc_receipt_voucher_ex", "rpc_record_return", "rpc_record_sale", "rpc_record_standalone_return", "rpc_withdraw_admin_right"].forEach(function(n){IDEM[n]=1});
 function uuid(){ try{ if(window.crypto&&window.crypto.randomUUID) return window.crypto.randomUUID() }catch(e){try{window.__swallow&&window.__swallow('L22434',e)}catch(_){}} return 'k-'+Date.now()+'-'+Math.random().toString(36).slice(2) }
 function install(){
  try{
   if(!window.SB||typeof SB.rpc!=='function'||typeof SB.call!=='function')return false;
   if(window.__v630MINE&&SB.rpc===window.__v630MINE)return true;
   var orig=SB.rpc;
   var w=function(n,a){
    var nm=String(n||'');
    /* ١) دوال معندهاش المعامل: نداء مباشر على الشبكة، من غير أي حقن */
    if(RAW[nm]){
     var body={}; for(var k in (a||{})) body[k]=a[k];
     delete body.p_idempotency_key;
     return SB.call('/rest/v1/rpc/'+nm,{method:'POST',body:body});
    }
    /* ٢) دوال بتقبل المفتاح: مفتاح جديد لكل نداء (مش مفتاح مشترك) */
    if(IDEM[nm]){
     var a2={}; for(var k2 in (a||{})) a2[k2]=a[k2];
     if(!a2.p_idempotency_key)a2.p_idempotency_key=uuid();
     return orig.call(SB,nm,a2);
    }
    return orig.apply(SB,arguments);
   };
   w.__v630=1; w.__cnt=1; w.__dd=1; w.__idem=1; w.__lg=1;
   SB.rpc=w; window.__v630MINE=w;
   return true;
  }catch(e){ return false }
 }
 if(!install()){ var t=0,iv=setInterval(function(){ t++; if(install()||t>40)clearInterval(iv) },250) }
 setInterval(function(){ try{install()}catch(e){try{window.__swallow&&window.__swallow('L22462',e)}catch(_){}} },900);
})();

;

/* v631: قيد اليومية — تعبئة حساب السطر من شجرة الحسابات + تاريخ اليوم + تنبيه الأعمدة غير المرسلة */
(function(){
 if(window.__v631)return; window.__v631=1;
 var ACCS=null, BUSY=false, NOTE=0;
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
 function load(){
  if(route()!=='journal-new'){ACCS=null;return}
  if(ACCS||BUSY)return;
  if(!window.SB||typeof SB.rpc!=='function')return;
  BUSY=true;
  SB.rpc('rpc_accounts_tree',{p_search:null,p_include_zero:true,p_as_of:null}).then(function(res){
   BUSY=false;
   var rows=(res&&res.rows)||[];
   ACCS=rows.filter(function(r){return !(r.isGroup||Number(r.childrenCount)>0)}).map(function(r){
    return {id:String(r.id||''),code:String(r.code==null?'':r.code),name:String(r.name||''),
            partyRequired:!!(r.partyRequired /* عقد مختلط — الاحتياطى مقصود */ ||r.party_required),
            partyKind:String(r.partyKind /* عقد مختلط — الاحتياطى مقصود */ ||r.party_kind||'').trim()};
   }).filter(function(r){return r.id});
   try{
    var META={};
    ACCS.forEach(function(a){ META[a.id]=a; });
    window.__acctMeta=META;
   }catch(e){try{window.__swallow&&window.__swallow('L22861',e)}catch(_){}}
   paint();
  }).catch(function(){ BUSY=false });
 }
 function paint(){
  try{
   if(route()!=='journal-new'||!ACCS)return;
   var s=document.getElementById('screen'); if(!s)return;
   var rows=[].slice.call(s.querySelectorAll('tbody tr'));
   rows.forEach(function(tr){
    var sel=tr.querySelector('select');
    if(!sel||sel.getAttribute('data-acc')==='1')return;
    sel.setAttribute('data-acc','1');
    sel.innerHTML='<option value="">اختر الحساب…</option>'+ACCS.map(function(a){
     return '<option value="'+esc(a.id)+'">'+esc(a.code?a.code+' — ':'')+esc(a.name)+'</option>';
    }).join('');
   });
  }catch(e){try{window.__swallow&&window.__swallow('L22502',e)}catch(_){}}
 }
 function fixDate(){
  try{
   if(route()!=='journal-new')return;
   var s=document.getElementById('screen'); if(!s)return;
   var el=s.querySelector('input[data-dt="1"]')||s.querySelector('input[type="date"]');
   if(!el||el.getAttribute('data-v631')==='1')return;
   el.setAttribute('data-v631','1');
   var cur=String(el.getAttribute('data-iso')||'').trim();
   var todayStr=today();
   /* v1188: كانت بتقارن بالدالة today نفسها (مش بناتها)، فالشرط مايتحققش أبدًا
      والتاريخ بيفضل 2026-12-09. */
   if(!cur||cur!==todayStr){
    var iso=todayStr;
    if(window.__DT&&window.__DT.toText)el.value=window.__DT.toText(iso); else el.value=iso;
    try{el.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){try{window.__swallow&&window.__swallow('L22515',e)}catch(_){}}
    try{el.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){try{window.__swallow&&window.__swallow('L22516',e)}catch(_){}}
   }
  }catch(e){try{window.__swallow&&window.__swallow('L22518',e)}catch(_){}}
 }
 function note(){
  try{
   if(route()!=='journal-new'||NOTE)return;
   var s=document.getElementById('screen'); if(!s)return;
   var tb=s.querySelector('table'); if(!tb||!tb.parentNode)return;
   var d=document.createElement('div');
   d.id='jvNote631'; d.className='note'; d.style.cssText='margin-top:10px;display:flex;gap:8px;align-items:flex-start;font-size:12.5px';
   d.textContent='اللي بيتبعت مع القيد: الحساب والمدين والدائن والبيان، والطرف لما الحساب يكون حساب طرف — النوع بيتحدد من دليل الحسابات، وبتختار الطرف نفسه بس. «مركز التكلفة» و«حساب الضريبة» في السطر مش بيتبعتوا — دالة القيد مالهاش معامل ليهم.';
   tb.parentNode.insertBefore(d, tb.nextSibling);
   NOTE=1;
  }catch(e){try{window.__swallow&&window.__swallow('L22530',e)}catch(_){}}
 }
 function tick(){ try{ load(); paint(); fixDate(); note(); }catch(e){try{window.__swallow&&window.__swallow('L22532',e)}catch(_){}} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v631){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(tick,200);setTimeout(tick,700);return r};
  try{_o.__v631=1}catch(e){try{window.__swallow&&window.__swallow('L22536',e)}catch(_){}}
 }
 setInterval(tick,800); tick();
 /* v1188: fixDate كان بيشتغل على window.openRoute بس، والتنقّل الداخلى بيعدّى عليه،
    فالتاريخ بيفضل 2026-12-09. المراقب بينادى fixDate لوحدها (خفيفة ومحمية بـdata-v631
    فبتشتغل مرة واحدة للعنصر) — مش بيلمس الفوكس ومش بيعيد رسم. */
 try{ new MutationObserver(function(){ setTimeout(function(){ try{fixDate()}catch(e){} },60) }).observe(document.body,{childList:true,subtree:true}) }catch(e){try{window.__swallow&&window.__swallow('L1188fd',e)}catch(_){}}
})();

;

/* v632: طرق الدفع (تعطيل الحفظ المكرر) + دفعة جديدة موصولة بـrpc_payment_voucher / rpc_receipt_voucher */
(function(){
 if(window.__v632)return; window.__v632=1;
 var SUP=null, CUS=null, TRE=null, PM=null, BUSY=false;
 /* v1217: مفتاح السند — بيتولد مرة عند بناء الفورم، وبيتبعت مع كل محاولة حفظ لنفس السند.
    الداتابيز كانت بتحمينا بالمفتاح اللى هى بتعمله، والصفحة كانت بتبعت null. */
 var DOCKEY='';
 function newDocKey(){
  try{ if(window.crypto&&window.crypto.randomUUID) return window.crypto.randomUUID() }catch(e){}
  return 'v-'+Date.now()+'-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
 }
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L22550',e)}catch(_){}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function boxOf(lbl){
  var s=scr(); if(!s)return null;
  var fs=s.querySelectorAll('.field2');
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label'); if(!lb)continue;
   if(String(lb.textContent||'').replace(/\*/g,'').trim()===lbl)return fs[i];
  }
  return null;
 }
 function valOf(lbl){var b=boxOf(lbl);if(!b)return '';var el=b.querySelector('input,select,textarea');return el?String(el.value||'').trim():''}
 function selOf(lbl){var b=boxOf(lbl);return b?b.querySelector('select'):null}
 function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
 function errText(e){if(!e)return 'خطأ غير معروف';var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):String(e)}

 /* ============ ١) طرق الدفع: الزرار المكرر يتقفل بسبب مكتوب ============ */
 function pmFix(){
  try{
   if(route()!=='payment-method')return;
   var s=scr(); if(!s)return;
   var btn=null;
   var all=s.querySelectorAll('[data-act="save"]');
   for(var i=0;i<all.length;i++){ if(!all[i].closest('#pmRoot')){ btn=all[i]; break } }
   if(!btn||btn.getAttribute('data-v632')==='1')return;
   btn.setAttribute('data-v632','1');
   btn.disabled=true;
   btn.title='الحفظ من كارت «إضافة / تعديل طريقة» تحت';
   var host=btn.closest('.phead')||btn.parentNode;
   if(host&&!document.getElementById('pmNote632')){
    var d=document.createElement('div'); d.id='pmNote632'; d.className='note'; d.style.cssText='margin-top:10px;font-size:12.5px';
    d.textContent='زرار «حفظ» في الفورم فوق مقفول: الفورم ده مالوش خزنة ولا حساب، والدالة محتاجة الاتنين. استخدم «حفظ» في كارت «إضافة / تعديل طريقة» تحت.';
    host.parentNode.insertBefore(d, host.nextSibling);
   }
  }catch(e){try{window.__swallow&&window.__swallow('L22585',e)}catch(_){}}
 }

 /* ============ ٢) دفعة جديدة ============ */
 function loadLists(){
  if(!window.SB||typeof SB.rpc!=='function')return;
  var _after=function(){try{fillPay()}catch(e){try{window.__swallow&&window.__swallow('L1186af',e)}catch(_){}}};
  if(!TRE){ SB.rpc('rpc_treasury_accounts_list',{p_include_inactive:false}).then(function(r){TRE=rowsOf(r);_after()}).catch(function(){TRE=[];_after()}) }
  if(!PM){ SB.rpc('rpc_payment_methods_list',{p_include_inactive:false}).then(function(r){PM=rowsOf(r);_after()}).catch(function(){PM=[];_after()}) }
  if(!SUP){ SB.rpc('rpc_suppliers_list',{p_search:null,p_page:1,p_size:300}).then(function(r){SUP=rowsOf(r)}).catch(function(){SUP=[]}) }
  if(!CUS){ SB.rpc('rpc_customers_list',{p_search:null,p_page:1,p_size:300}).then(function(r){CUS=rowsOf(r)}).catch(function(){CUS=[]}) }
 }
 /* v1186: الخزنة وطريقة الدفع كانوا بيتعبّوا قبل ما القوايم توصل، ومحدش كان بيعيد
    التعبئة بعدها — فالخانتين الإجباريين كانوا بيفضلوا فاضيين والزرار بيبلوك فى صمت. */
 function fillPay(){
  try{
   if(route()!=='payment-new')return;
   var pmSel=selOf('طريقة الدفع');
   if(pmSel){
    if(PM&&PM.length) fillSelect(pmSel,PM,function(r){return String(r.name||r.kind||'')},function(r){return String(r.name||r.kind||'')},'اختر طريقة الدفع…');
    else if(PM) pmSel.innerHTML='<option value="">مفيش طرق دفع — أضفها من الإعدادات</option>';
   }
   var treSel=document.getElementById('v632tre');
   if(treSel){
    if(TRE&&TRE.length) fillSelect(treSel,TRE,function(r){return String(r.name||'')},function(r){return String(r.id||'')},'اختر الخزنة…');
    else if(TRE) treSel.innerHTML='<option value="">مفيش خزائن — أضفها من الإعدادات</option>';
   }
  }catch(e){try{window.__swallow&&window.__swallow('L1186fp',e)}catch(_){}}
 }
 function fillSelect(sel,rows,labelFn,valFn,ph){
  if(!sel)return;
  if(!rows||!rows.length)return;
  if(sel.getAttribute('data-v632')==='1')return;
  sel.setAttribute('data-v632','1');
  sel.innerHTML='<option value="">'+esc(ph||'اختر…')+'</option>'+rows.map(function(r){
   return '<option value="'+esc(valFn(r))+'">'+esc(labelFn(r))+'</option>';
  }).join('');
 }
 function notesVal(){ var el=document.getElementById('v632notes'); return el?String(el.value||'').trim():'' }
 /* v1510: البيان — اختيارى، بيتحفظ فى payment_vouchers.notes وبيظهر فى «تسوية المدفوعات» */
 function injectNotes(){
  try{
   if(route()!=='payment-new')return;
   if(document.getElementById('v632notes'))return;
   var anchor=boxOf('المبلغ المدفوع')||boxOf('طريقة الدفع');
   if(!anchor||!anchor.parentNode)return;
   var w=document.createElement('div'); w.className='field2'; w.setAttribute('data-v632','1');
   var l=document.createElement('label'); l.textContent='البيان (اختياري)';
   var ta=document.createElement('textarea'); ta.className='ctl'; ta.id='v632notes'; ta.rows=2;
   ta.placeholder='مثلاً: دفعة مقدمة على فاتورة 1042';
   var m=document.createElement('small'); m.className='mut'; m.textContent='بيتحفظ مع السند وبيظهر فى «تسوية المدفوعات».';
   w.appendChild(l); w.appendChild(ta); w.appendChild(m);
   anchor.parentNode.insertBefore(w, anchor.nextSibling);
  }catch(e){try{window.__swallow&&window.__swallow('L22618n',e)}catch(_){}}
 }
 function injectTreasury(){
  try{
   if(route()!=='payment-new')return;
   if(document.getElementById('v632tre'))return;
   var anchor=boxOf('طريقة الدفع')||boxOf('المبلغ المدفوع');
   if(!anchor||!anchor.parentNode)return;
   var w=document.createElement('div'); w.className='field2'; w.setAttribute('data-v632','1');
   var l=document.createElement('label'); l.textContent='الخزنة *';
   var s2=document.createElement('select'); s2.className='ctl'; s2.id='v632tre';
   var m=document.createElement('small'); m.className='mut'; m.textContent='الدفعة بتخرج من الخزنة دي';
   w.appendChild(l); w.appendChild(s2); w.appendChild(m);
   anchor.parentNode.insertBefore(w, anchor.nextSibling);
  }catch(e){try{window.__swallow&&window.__swallow('L22617',e)}catch(_){}}
 }
 function paint(){
  try{
   if(route()!=='payment-new')return;
   if(!DOCKEY) DOCKEY=newDocKey();
   loadLists();
   var dir=selOf('نوع الدفع'), pt=selOf('نوع الطرف');
   if(dir&&dir.getAttribute('data-v632')!=='1'){
    dir.setAttribute('data-v632','1');
    dir.addEventListener('change',function(){
     var pt2=selOf('نوع الطرف');
     if(pt2){ pt2.value=(dir.value==='قبض')?'عميل':'مورد'; try{pt2.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){try{window.__swallow&&window.__swallow('L22628',e)}catch(_){}} }
     syncParty();
    });
   }
   if(pt&&pt.getAttribute('data-v632')!=='1'){
    pt.setAttribute('data-v632','1');
    pt.addEventListener('change',syncParty);
   }
   fillPay();
   syncParty();
   var d=scr()?(scr().querySelector('input[data-dt="1"]')||scr().querySelector('input[type="date"]')):null;
   if(d&&d.getAttribute('data-v632')!=='1'){
    d.setAttribute('data-v632','1');
    var cur=String(d.getAttribute('data-iso')||'').trim();
    if(!cur||cur==='2026-12-09'){
     var iso=today();
     if(window.__DT&&window.__DT.toText)d.value=window.__DT.toText(iso); else d.value=iso;
     try{d.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){try{window.__swallow&&window.__swallow('L22646',e)}catch(_){}}
     try{d.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){try{window.__swallow&&window.__swallow('L22647',e)}catch(_){}}
    }
   }
  }catch(e){try{window.__swallow&&window.__swallow('L22650',e)}catch(_){}}
 }
 function partyBox(){
  var b=document.getElementById('v632partybox');
  if(b)return b;
  b=boxOf('مورد')||boxOf('المورد')||boxOf('العميل');
  if(b)try{b.id='v632partybox'}catch(e){try{window.__swallow&&window.__swallow('L22656',e)}catch(_){}}
  return b;
 }
 /* v698: اختيار الفاتورة المفتوحة على سند القبض (p_invoice_id) */
 var INVROWS=null, INVCUST='', INVBUSY=false;
 function invMoney(v){ if(v==null||v===''||!isFinite(Number(v)))return '0.00'; return Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) }
 function invRem(r){ var v=(r&&r.net_remaining!=null)?r.net_remaining:((r&&r.remaining!=null)?r.remaining:null); return (v==null?null:Number(v)) }
 function invBoxMake(){
  var s=scr(); if(!s)return null;
  var b=document.getElementById('v632invbox'); if(b)return b;
  var pb=partyBox(); if(!pb||!pb.parentNode)return null;
  var d=document.createElement('div'); d.className='field2'; d.id='v632invbox';
  d.innerHTML='<label>الفاتورة (اختياري)</label><select class="ctl" id="v632inv"><option value="">بدون فاتورة — دفعة على الحساب</option></select><div class="mut" id="v632invhint" style="font-size:11.5px;margin-top:4px"></div>';
  pb.parentNode.insertBefore(d,pb.nextSibling);
  return d;
 }
 function invLoad(custId){
  if(!custId){ INVROWS=[]; invPaint(); return }
  if(INVBUSY)return; INVBUSY=true;
  SB.rpc('rpc_invoices_list',{p_search:null,p_status:null,p_from:null,p_to:null,p_only_open:true,p_page:1,p_size:200}).then(function(r){
   INVBUSY=false;
   /* v1215: الفلتر كان بيقارن customer_id بس. لو الرد بيسمّى الحقل غير كده (أو مش راجع
      أصلاً) القايمة تفضل فاضية ويظهر «بدون فاتورة» بس، والعميل يبقى مدين للأبد.
      بنقبل كل أشكال المعرّف، ونستثنى المسودة (الداتابيز بترفض التحصيل عليها)،
      ولو مفيش معرّف عميل خالص نطابق بالاسم بدل ما نسكت. */
   var all=rowsOf(r);
   var cid=String(custId);
   var anyId=all.some(function(x){ return x && (x.customer_id /* عقد مختلط — الاحتياطى مقصود */ ||x.customerId||(x.customer&&x.customer.id)) });
   var pname='';
   try{ var pb2=partyBox(); var psel2=pb2?pb2.querySelector('select'):null; var po2=psel2?psel2.options[psel2.selectedIndex]:null; pname=po2?String(po2.textContent||'').trim():'' }catch(e){}
   INVROWS=all.filter(function(x){
    if(!x) return false;
    var st=String(x.status||'').toLowerCase();
    if(/draft|مسودة/.test(st)) return false;
    var rem=invRem(x);
    if(rem!=null && !(rem>0)) return false;
    if(anyId){
     var rid=String(x.customer_id /* عقد مختلط — الاحتياطى مقصود */ ||x.customerId||(x.customer&&x.customer.id)||'');
     return rid===cid;
    }
    var nm=String(x.customer_name /* عقد مختلط — الاحتياطى مقصود */ ||x.customerName||'').trim();
    return !!pname && !!nm && nm===pname;
   });
   invPaint();
  }).catch(function(e){ INVBUSY=false; INVROWS=[]; var h=document.getElementById('v632invhint');
   if(h)h.textContent='تعذّر تحميل الفواتير المفتوحة: '+String((e&&(e.message||e.details))||e); });
 }
 function invPaint(){
  var sel=document.getElementById('v632inv'); if(!sel)return;
  var keep=String(sel.value||'');
  var h='<option value="">بدون فاتورة — دفعة على الحساب</option>';
  (INVROWS||[]).forEach(function(x){
   var rem=invRem(x);
   h+='<option value="'+esc(String(x.id||''))+'" data-rem="'+(rem==null?'':rem)+'">'+esc(String(x.invoice_number||''))+' · '+esc(String(x.invoice_date||'').slice(0,10))+' · إجمالي '+invMoney(x.total)+' · مدفوع '+invMoney(x.paid)+' · متبقي '+invMoney(rem)+'</option>';
  });
  sel.innerHTML=h;
  if(keep){ for(var i=0;i<sel.options.length;i++){ if(sel.options[i].value===keep){ sel.value=keep; break } } }
  invHint2();
 }
 function invHint2(){
  var sel=document.getElementById('v632inv'), hint=document.getElementById('v632invhint');
  if(!sel||!hint)return;
  var base=(INVROWS&&INVROWS.length)?(INVROWS.length+' فاتورة مفتوحة للعميل ده'):'مفيش فواتير مفتوحة للعميل ده — الدفعة هتتسجل على الحساب.';
  var o=sel.options[sel.selectedIndex];
  var remAttr=o?o.getAttribute('data-rem'):'';
  var amt=Number(String(valOf('المبلغ المدفوع')||'').replace(/,/g,''));
  if(remAttr!==''&&remAttr!=null&&isFinite(amt)&&amt>0){
   var r=Number(remAttr);
   if(isFinite(r)&&amt>r+0.009){
    hint.innerHTML=esc(base)+' · <b style="color:#b45309">المبلغ أكبر من المتبقي ('+invMoney(r)+') — الزيادة هتبقى رصيد دائن للعميل، مش خطأ.</b>';
    return;
   }
  }
  hint.textContent=base;
 }
 function invSync(){
  /* v1215: نعرّضها من جوه نفسها — صندوق الطرف بيتعاد بناؤه لما «نوع الطرف» يتغيّر،
     فمستمع الفواتير بيروح والقايمة تفضل فاضية. المراقب برّه بيناديها. */
  try{ if(!window.__v632invSync)window.__v632invSync=function(){ try{ invSync() }catch(e){} } }catch(e){}
  if(route()!=='payment-new')return;
  var box=invBoxMake(); if(!box)return;
  if(valOf('نوع الدفع')!=='قبض'){ box.style.display='none'; return }
  box.style.display='';
  var pb=partyBox(); var sel=pb?pb.querySelector('select'):null;
  var custId=sel?String(sel.value||''):'';
  if(sel&&!sel.__v698){ sel.__v698=1; sel.addEventListener('change',function(){ INVROWS=null; invLoad(String(sel.value||'')); }); }
  var isel=document.getElementById('v632inv');
  if(isel&&!isel.__v698){ isel.__v698=1; isel.addEventListener('change',function(){ invHint2() }); }
  /* v1215: لو محاولة سابقة قفلت INVBUSY أو خلّت INVROWS فاضية، القايمة كانت تفضل
     «بدون فاتورة» للأبد. بنعيد المحاولة لما العميل يتغيّر أو لما مفيش صفوف متحمّلة. */
  if(custId&&(custId!==INVCUST||INVROWS==null||!INVROWS.length)){ INVCUST=custId; INVROWS=null; INVBUSY=false; invLoad(custId); }
  else if(!custId&&INVCUST){ INVCUST=''; INVROWS=[]; invPaint(); }
  invHint2();
 }
 function invBanner(msg,detail){
  var s=scr(); if(!s)return;
  var d=document.getElementById('v632res');
  if(!d){ d=document.createElement('div'); d.id='v632res'; s.appendChild(d) }
  d.style.cssText='margin-top:12px;border:1px solid #15803d;background:#f0fdf4;color:#166534;font-size:13px;padding:10px 12px;border-radius:10px';
  d.innerHTML='<b>'+esc(msg)+'</b>'+(detail?('<div style="margin-top:4px;color:#166534">'+detail+'</div>'):'');
 }
 function syncParty(){
  try{
   var pt=selOf('نوع الطرف'); if(!pt)return;
   var cust=String(pt.value||'')==='عميل';
   var list=cust?CUS:SUP;
   var b=partyBox();
   if(b){ var lb=b.querySelector('label'); if(lb){ lb.textContent=cust?'العميل':'المورد' } }
   var sel=b?b.querySelector('select'):null;
   if(sel&&list){
    var sig=cust?'C':'S';
    if(sel.getAttribute('data-v632src')!==sig){
     sel.setAttribute('data-v632src',sig);
     sel.innerHTML='<option value="">اختر…</option>'+list.map(function(r){
      var nm=String(r.name||r.company||r.customer_name||r.supplier_name||'');
      return '<option value="'+esc(String(r.id||''))+'" data-nm="'+esc(nm)+'">'+esc(nm||String(r.id||''))+'</option>';
     }).join('');
    }
   }
  }catch(e){try{window.__swallow&&window.__swallow('L22749',e)}catch(_){}}
 }
 function save(){
  try{
   if(BUSY)return;
   var err=null;
   var s=scr(); if(!s)return;
   var dir=valOf('نوع الدفع'), pt=valOf('نوع الطرف');
   var pb=partyBox();
   var partySel=pb?pb.querySelector('select'):null;
   var partyId=partySel?String(partySel.value||''):'';
   var partyName='';
   if(partySel&&partySel.selectedIndex>=0){ var o=partySel.options[partySel.selectedIndex]; partyName=String((o&&o.getAttribute('data-nm'))||(o?o.textContent:'')||'') }
   var method=valOf('طريقة الدفع');
   var tre=(document.getElementById('v632tre')||{}).value||'';
   var amtRaw=String(valOf('المبلغ المدفوع')).replace(/,/g,'');
   var amt=Number(amtRaw);
   var dEl=s.querySelector('input[data-dt="1"]')||s.querySelector('input[type="date"]');
   var date='';
   if(dEl){ date=String(dEl.getAttribute('data-iso')||'').trim(); if(!date){ try{ date=window.__DT?String(window.__DT.iso(dEl)||''):String(dEl.value||'') }catch(e){ date=String(dEl.value||'') } } }
   function fail(m){ say(m); return false }
   if(!partyId)return fail('اختر '+(pt==='عميل'?'العميل':'المورد'));
   if(!method)return fail('اختر طريقة الدفع');
   if(!tre)return fail('اختر الخزنة');
   if(!amtRaw||!isFinite(amt)||amt<=0)return fail('المبلغ لازم يكون رقم أكبر من صفر');
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return fail('تاريخ القيد مطلوب');
   if(dir==='قبض'&&pt!=='عميل')return fail('سند القبض بيتعمل للعميل — غيّر «نوع الطرف» لعميل');
   if(dir!=='قبض'&&pt!=='مورد')return fail('الدفع بيتعمل للمورد — غيّر «نوع الطرف» لمورد');
   var invId='';
   if(dir==='قبض'){ var iv=document.getElementById('v632inv'); invId=iv?String(iv.value||''):''; }
   /* v734: لو المبلغ أكبر من المتبقي — تحذير قبل الحفظ مش بعده */
   if(dir==='قبض'&&invId&&!window.__ovOk){
    var _iv0=document.getElementById('v632inv');
    var _o0=_iv0?_iv0.options[_iv0.selectedIndex]:null;
    var _ra=_o0?_o0.getAttribute('data-rem'):'';
    var _rr=(_ra==null||_ra==='')?null:Number(_ra);
    if(_rr!=null&&isFinite(_rr)&&amt>_rr+0.009&&typeof window.__askConfirm==='function'){
     var _ex=amt-_rr;
     window.__askConfirm('المبلغ أكبر من المتبقي على الفاتورة',
      '<p>المتبقي على الفاتورة <b>'+invMoney(_rr)+'</b> وانت بتدفع <b>'+invMoney(amt)+'</b>.</p>'+
      '<p>الفرق <b>'+invMoney(_ex)+'</b> هيتحول <b>رصيد دائن للعميل</b> — مش خطأ، بس لازم تكون عارفه قبل الحفظ.</p>',
      function(){window.__ovOk=1;try{save()}catch(e){console.warn('[v734] ov save',e)}});
     return false;
    }
   }
   window.__ovOk=0;
   BUSY=true;
   var args, fn;
   if(dir==='قبض'){
    fn='rpc_receipt_voucher';
    args={p_amount:amt,p_treasury_account_id:tre,p_payment_method:method,p_customer_id:partyId,p_customer_name:partyName||null,p_customer_phone:null,p_invoice_id:(invId||null),p_sale_id:null,p_entry_date:date,p_notes:(notesVal()),p_offset_account:'',p_idempotency_key:(DOCKEY||(DOCKEY=newDocKey()))};
   }else{
    fn='rpc_payment_voucher';
    args={p_amount:amt,p_treasury_account_id:tre,p_payment_method:method,p_supplier_id:partyId,p_supplier_name:partyName||null,p_purchase_order_id:null,p_expense_account:'',p_entry_date:date,p_notes:(notesVal()),p_idempotency_key:(DOCKEY||(DOCKEY=newDocKey()))};
   }
   SB.rpc(fn,args).then(function(r){
    BUSY=false;
    DOCKEY=''; /* v1217: المستند اللى بعده مفتاح جديد */
    var o=Array.isArray(r)?r[0]:(r||{});
    if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
    var num=o.voucherNo /* عقد مختلط — الاحتياطى مقصود */ ||o.voucher_no||o.number||o.voucher_number||o.entry_number||'';
    if(dir==='قبض'){
     var alloc=(o.allocatedAmount!=null?Number(o.allocatedAmount):null);
     var cred=(o.creditAmount!=null?Number(o.creditAmount):null);
     var rem=(o.invoiceRemaining!=null?Number(o.invoiceRemaining):null);
     var m1='اتحصّل '+invMoney(amt)+(num?(' · سند '+num):'');
     var m2='';
     if(alloc!=null)m2+='اتخصص على الفاتورة: '+invMoney(alloc)+'. ';
     if(rem!=null)m2+='المتبقي على الفاتورة: '+invMoney(rem)+'. ';
     if(cred!=null&&cred>0)m2+='الزيادة '+invMoney(cred)+' بقت رصيد دائن للعميل (مش خطأ).';
     say(m1);
     invBanner(m1,m2||null);
    }else{
     say('اتسجل سند الصرف'+(num?(' · '+num):''));
    }
   }).catch(function(e){ BUSY=false; say('مقدرناش نحفظ: '+errText(e)) });
  }catch(e){ BUSY=false }
 }
 document.addEventListener('click',function(e){
  try{
   if(route()!=='payment-new')return;
   var t=e.target; if(!t||!t.closest)return;
   var b=t.closest('#screen [data-act="save"]'); if(!b)return;
   e.preventDefault(); e.stopImmediatePropagation();
   save();
  }catch(x){try{window.__swallow&&window.__swallow('L22833',x)}catch(_){}}
 },true);
 function tick(){
  try{ pmFix(); injectTreasury(); injectNotes(); paint(); }catch(e){try{window.__swallow&&window.__swallow('L22835',e)}catch(_){}}
  /* v1215: تعريض خاص بوحدة v632 (من جوه الـtick نفسها عشان ميتلخبطش مع وحدات تانية) */
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v632){
  window.openRoute=function(){/* v1038: مجدولش safeTick غير لما المسار يتغير فعلا */var _pr=window.__rtSeen1038;var r=_o.apply(this,arguments);var _nw=String((typeof ROUTE!=='undefined'&&ROUTE)||'');if(_nw!==_pr){window.__rtSeen1038=_nw;setTimeout(safeTick,220)}return r};
  try{_o.__v632=1}catch(e){try{window.__swallow&&window.__swallow('L22839',e)}catch(_){}}
 }
  /* v1028: اتشال الـsetInterval — كان بيعيد رسم الشاشة كل 900ms ويضيّع الفوكس وهو المستخدم بيكتب. */
  function safeTick(){ if(window.__isTyping&&window.__isTyping())return; tick() }
  /* v1213: نعرّض الـtick عشان أى إعادة دخول لنفس الشاشة تعيد الحقن */
  try{ if(!window.__v632tick)window.__v632tick=safeTick }catch(e){}
/* v1484: نسخ ميتة من تعريض الدالة اتشالت. */
  safeTick();
})();

;

/* v633: الجرد — rpc_stocktake_start / count / get / post / list على الشاشة */
(function(){
 if(window.__v633)return; window.__v633=1;
 var SESS=null, ROWS=null, WH=null, BUSY=false, MSG='';
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L22853',e)}catch(_){}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items||r.lines||r.details))||[])}
 function pick(o,keys){for(var i=0;i<keys.length;i++){var k=keys[i];if(o&&o[k]!=null&&String(o[k]).trim()!=='')return o[k]}return null}
 function num(v){if(v==null||String(v).trim()===''||!isFinite(Number(v)))return null;return Number(v)}
 function q(v){var n=num(v);return n==null?'لم يُسجَّل':n.toLocaleString('en-US',{maximumFractionDigits:3})}
 function errText(e){if(!e)return 'خطأ غير معروف';var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):String(e)}
 function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
 function boxOf(lbl){
  var s=scr(); if(!s)return null;
  var fs=s.querySelectorAll('.field2');
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label'); if(!lb)continue;
   if(String(lb.textContent||'').replace(/\*/g,'').trim()===lbl)return fs[i];
  }
  return null;
 }
 function getSel(lbl){var b=boxOf(lbl);return b?b.querySelector('select'):null}
 /* v1484: getInput اتشالت — دالة ميتة. */

 /* ---------- المستودعات الحقيقية بدل القايمة المزروعة ---------- */
 function fillWH(){
  try{
   if(route()!=='stock-count')return;
   var sel=getSel('المستودع'); if(!sel)return;
   if(sel.getAttribute('data-v633')==='1')return;
   if(!WH){
    if(!window.SB||typeof SB.rpc!=='function')return;
    SB.rpc('rpc_warehouses_select_list',{}).then(function(r){
     WH=rowsOf(r).map(function(w){return {id:String(w.id||''),name:String(w.name||w.warehouse_name||w.id||'')}}).filter(function(w){return w.id});
     paintWH();
    }).catch(function(e){ WH=[]; MSG='مقدرناش نجيب المستودعات: '+errText(e); paintPanel() });
    return;
   }
   paintWH();
  }catch(e){try{window.__swallow&&window.__swallow('L22888',e)}catch(_){}}
 }
 function paintWH(){
  try{
   var sel=getSel('المستودع'); if(!sel||sel.getAttribute('data-v633')==='1')return;
   sel.setAttribute('data-v633','1');
   if(!WH||!WH.length){ sel.innerHTML='<option value="">مفيش مستودعات — أضفها من الإعدادات</option>'; return }
   sel.innerHTML='<option value="">اختر المستودع…</option>'+WH.map(function(w){
    return '<option value="'+esc(w.id)+'">'+esc(w.name)+'</option>';
   }).join('');
  }catch(e){try{window.__swallow&&window.__swallow('L22898',e)}catch(_){}}
 }

 /* ---------- كارت الجلسة ---------- */
 function root(){
  var s=scr(); if(!s)return null;
  var r=document.getElementById('stRoot');
  if(r)return r;
  r=document.createElement('div'); r.id='stRoot'; r.style.marginTop='14px';
  var acts=s.querySelector('.acts');
  if(acts&&acts.parentNode)acts.parentNode.insertBefore(r,acts.nextSibling);
  else s.appendChild(r);
  return r;
 }
 var WHNAME='';
 function openSession(id){
  SESS={id:String(id)}; ROWS=null; MSG='';
  /* v1105: الجلسة المفتوحة لازم تتفتح وتتعرض — التركيز على خانة قديمة كان بيمنع الرسم */
  try{ var a=document.activeElement; if(a&&a.blur)a.blur() }catch(e){}
  window.__stForcePaint=1; paintPanel();
  loadGet();
 }
 function loadGet(){
  if(!SESS||!SESS.id)return;
  if(!window.SB||typeof SB.rpc!=='function')return;
  SB.rpc('rpc_stocktake_get',{p_session_id:SESS.id}).then(function(r){
   var o=(r&&!Array.isArray(r))?r:{};
   var rows=rowsOf(r);
   if(!rows.length&&o&&Array.isArray(o.lines))rows=o.lines;
   SESS.meta=o;
   ROWS=rows;
   MSG='';
   paintPanel();
  }).catch(function(e){ ROWS=[]; MSG='مقدرناش نجيب الجلسة: '+errText(e); paintPanel() });
 }
 function paintPanel(){
  /* v1031: مفيش إعادة رسم والعميل بيكتب جوه الشاشة — الحارس على الدالة نفسها، مش على اللى بيناديها */
  /* v1105: الحفظ/فتح الجلسة بيطلبوا رسم مفروض — وإلا الخانة اللى لسه متركّز عليها بتقفل الرسم ويفضل الصف بأرقامه القديمة */
  if(!window.__stForcePaint&&window.__isTyping&&window.__isTyping())return;
  window.__stForcePaint=0;
  try{ if(!window.__stPaintStack){ window.__stPaintStack=(new Error()).stack } }catch(_){}
  var r=root(); if(!r)return;
  if(!SESS){ r.innerHTML=''; return }
  var h='';
  var st=pick(SESS.meta||{},{});
  var status=String(pick(SESS.meta||{},['status','state'])||'');
  var whName=String(pick(SESS.meta||{},['warehouse_name','warehouseName','warehouse'])||WHNAME||'');
  var startedAt=String(pick(SESS.meta||{},['started_at','startedAt','created_at','date'])||'');
  var anyMove=false;
  (ROWS||[]).forEach(function(x){ if(pick(x,['hasMovementsSinceStart','has_movements_since_start','movementsAfterStart'])===true)anyMove=true });
  h+='<div class="card sec"><div class="top"><h4>جلسة الجرد</h4><small class="mut">'+esc(SESS.id)+'</small></div>';
  h+='<div class="kv"><span>المستودع</span><b>'+esc(whName||'لم يُسجَّل')+'</b></div>';
  h+='<div class="kv"><span>بدأت في</span><b>'+esc(startedAt||'لم يُسجَّل')+'</b></div>';
  h+='<div class="kv"><span>الحالة</span><b>'+esc(status||'لم يُسجَّل')+'</b></div>';
  if(anyMove)h+='<div class="note" style="margin-top:10px;background:#fff7ed;border-color:#fdba74">فيه حركات مخزون حصلت بعد بدء الجرد. الكمية الدفترية وقت الفتح هي المرجع — والفرق اللي هيترحّل بيتحسب على الوضع الحالي.</div>';
  if(MSG)h+='<div class="note" style="margin-top:10px;color:#b91c1c">'+esc(MSG)+'</div>';
  if(ROWS===null){ h+='<div class="mut" style="padding:14px">بيتم التحميل…</div></div>'; r.innerHTML=h; return }
  if(!ROWS.length){
   h+='<div class="mut" style="padding:14px">الدالة رجعت من غير سطور لهذه الجلسة. لو الجرد بيبدأ بسطور من المستودع، ده محتاج حقول `rpc_stocktake_get` النهائية من القاعدة.</div></div>';
   r.innerHTML=h; return;
  }
  h+='<div class="tw" style="margin-top:12px"><table style="width:100%"><thead><tr><th>الصنف</th><th>الدفترية وقت الفتح</th><th>الرصيد الحالي</th><th>الفرق عنها</th><th>الفرق اللي هيترحّل</th><th>الكمية المعدودة</th><th></th></tr></thead><tbody>';
  ROWS.forEach(function(x,i){
   var vc=String(pick(x,['variant_code','variantCode','code','variant'])||'');
   var nm=String(pick(x,['product_name','productName','name','item_name','variant_name'])||'');
   /* الحقول الرسمية من rpc_stocktake_get: system_qty · current_qty · pending_adjustment · variance_qty · hasMovementsSinceStart */
   var book=pick(x,['system_qty']);
   var cur=pick(x,['current_qty']);
   var varq=pick(x,['variance_qty']);
   var pend=pick(x,['pending_adjustment']);
   var counted=pick(x,['counted_qty','countedQty','counted']);
   /* v1028: الدالة مش بترجّع الفرق؟ بنحسبه من الدفترية والرصيد الموجودين. مفيش «غير متاح» لرقم نقدر نحسبه. */
   var _nb=num(book), _nc=num(cur), _nk=num(counted);
   if(num(varq)==null && _nb!=null && _nc!=null) varq=(_nk!=null? _nk-_nb : _nc-_nb);
   if(num(pend)==null && _nb!=null && (_nk!=null||_nc!=null)) pend=(_nk!=null? _nk-_nb : _nc-_nb);
   var moved=(pick(x,['hasMovementsSinceStart'])===true);
   var _pc=String(pick(x,['product_code','productCode'])||'');
   var _codeShown=_pc||vc;
   var _sub=(_pc&&vc&&vc!==_pc)?vc:'';
   var _subTxt=nm?(_codeShown+(_sub?(' · '+_sub):'')):(_sub?_sub:'');
   h+='<tr data-vc="'+esc(vc)+'"><td>'+esc(nm||_codeShown||'لم يُسجَّل')+(_subTxt?'<small class="mut" style="display:block" dir="ltr">'+esc(_subTxt)+'</small>':'')+(moved?' <span class="tag2" style="background:#fff7ed;color:#7c2d12">حركة بعد البدء</span>':'')+'</td>';
   h+='<td><bdi dir="ltr">'+esc(qs(book))+'</bdi></td>';
   h+='<td><bdi dir="ltr">'+esc(qs(cur))+'</bdi></td>';
   h+='<td><bdi dir="ltr">'+esc(qs(varq))+'</bdi></td>';
   h+='<td><bdi dir="ltr">'+esc(qs(pend))+'</bdi></td>';
   h+='<td><input class="ctl" type="number" step="0.001" style="width:110px" data-st-count="'+i+'" value="'+(counted==null?'':esc(counted))+'"></td>';
   h+='<td><button class="b g" type="button" data-st-save="'+i+'">حفظ العد</button></td></tr>';
  });
  h+='</tbody></table></div>';
  h+='<div class="acts" style="margin-top:12px"><button class="b p" type="button" id="stPost">ترحيل الجرد</button><button class="b" type="button" id="stReload">تحديث الجلسة</button><button class="b" type="button" id="stCancel" style="color:var(--red);border-color:var(--red)">إلغاء الجلسة</button></div>';
  h+='</div>';
  r.innerHTML=h;
 }

 /* ---------- قايمة الجلسات ---------- */
 function listRoot(){
  var s=scr(); if(!s)return null;
  var r=document.getElementById('stList');
  if(r)return r;
  r=document.createElement('div'); r.id='stList'; r.style.marginTop='14px';
  var sr=document.getElementById('stRoot');
  var anchor=sr||s.querySelector('.acts');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(r,anchor.nextSibling);
  else s.appendChild(r);
  return r;
 }
 var WHMAP={},WHLOADING=0;
 function whName(x){
  var nm=pick(x,['warehouse_name','warehouseName','warehouse_label','wh_name','store_name']);
  if(nm)return String(nm);
  var id=pick(x,['warehouse_id','p_warehouse_id','wh_id']);
  if(!id){var w=x&&x.warehouse;if(typeof w==='string'&&w&&w!=='[object Object]')id=w;else if(w&&typeof w==='object')id=pick(w,['id','warehouse_id'])}
  return (id&&WHMAP[String(id)])?String(WHMAP[String(id)]):'لم يُسجَّل';
 }
 function ensureWH(cb){
  if(Object.keys(WHMAP).length)return cb();
  if(WHLOADING){setTimeout(function(){ensureWH(cb)},150);return}
  WHLOADING=1;
  SB.rpc('rpc_warehouses_select_list',{}).then(function(r){
   rowsOf(r).forEach(function(w){
    var id=pick(w,['id','value','warehouse_id','code'])||'';
    var nm=pick(w,['name','label','warehouse_name'])||'';
    if(id&&nm)WHMAP[String(id)]=String(nm);
   });
   WHLOADING=0;cb();
  }).catch(function(e){WHLOADING=0;console.warn('[v653] warehouses',errText(e));cb()});
 }
 var LISTBUSY=0;
 function loadList(){
  if(!window.SB||typeof SB.rpc!=='function')return;
  if(LISTBUSY)return;
  var box=listRoot(); if(!box)return;
  if(box.getAttribute('data-v633')==='1')return;
  box.setAttribute('data-v633','1');
  box.innerHTML='<div class="card sec"><div class="top"><h4>جلسات الجرد</h4></div><div class="mut" style="padding:10px">بيتم التحميل…</div></div>';
  LISTBUSY=1;
  ensureWH(function(){
  SB.rpc('rpc_stocktakes_list',{p_status:null,p_limit:20,p_offset:0}).then(function(r){
   LISTBUSY=0;
   var rows=rowsOf(r);
   var h='<div class="card sec"><div class="top"><h4>جلسات الجرد</h4><small class="mut">آخر ٢٠ جلسة</small></div>';
   if(!rows.length){ h+='<div class="mut" style="padding:10px">مفيش جلسات جرد مسجّلة — ابدأ جلسة من الفورم فوق (اختار المستودع ثم «ابدأ الجرد»).<div style="margin-top:8px"><button class="b p" type="button" data-st-goto="1">ابدأ جلسة جديدة</button></div></div></div>'; box.innerHTML=h; return }
   h+='<div class="tw"><table style="width:100%"><thead><tr><th>الجلسة</th><th>المستودع</th><th>الحالة</th><th>بدأت</th><th></th></tr></thead><tbody>';
   rows.forEach(function(x){
    var id=String(pick(x,['id','session_id','stocktake_id'])||'');
    var st=String(pick(x,['status','state'])||'');
    var wh=whName(x);
    var dt=String(pick(x,['started_at','created_at','date'])||'لم يُسجَّل');
    h+='<tr><td dir="ltr">'+esc(id||'لم يُسجَّل')+'</td><td>'+esc(wh)+'</td><td>'+esc((window.__arStatus?window.__arStatus(st):st)||'لم يُسجَّل')+'</td><td>'+esc(dt)+'</td>';
    h+='<td>'+(id?'<button class="b g" type="button" data-st-open="'+esc(id)+'">فتح</button>':'')+'</td></tr>';
   });
   h+='</tbody></table></div></div>';
   box.innerHTML=h;
  }).catch(function(e){
   LISTBUSY=0;
   box.innerHTML='<div class="card sec"><div class="top"><h4>جلسات الجرد</h4></div><div class="mut" style="padding:10px;color:#b91c1c">مقدرناش نجيب الجلسات: '+esc(errText(e))+'</div></div>';
  });
  });
 }

 /* ---------- الأزرار ---------- */
 function start(){
  try{
   if(BUSY)return;
   var sel=getSel('المستودع');
   var wh=sel?String(sel.value||''):'';
   if(!wh){ say('اختر المستودع'); return }
   var note='';
   try{ var o=sel.options[sel.selectedIndex]; WHNAME=o?String(o.textContent||'').trim():''; }catch(e){try{window.__swallow&&window.__swallow('L23050',e)}catch(_){}}
   BUSY=true;
   SB.rpc('rpc_stocktake_start',{p_warehouse_id:wh,p_notes:(note||null)}).then(function(r){
    BUSY=false;
    var id='';
    var o=Array.isArray(r)?r[0]:(r||{});
    id=String(pick(o,['id','session_id','stocktake_id'])||'');
    if(!id){ say('القاعدة بدأت الجلسة بس مارجعتش رقمها — مش هقدر أكمل العد'); MSG='رد بدء الجرد مالوش رقم جلسة.'; paintPanel(); return }
    say('بدأ الجرد');
    openSession(id);
    var lb=document.getElementById('stList'); if(lb){ lb.remove() }
    loadList();
   }).catch(function(e){ BUSY=false; MSG='مقدرناش نبدأ الجرد: '+errText(e); say(MSG); SESS=SESS||{}; paintPanel(); });
  }catch(e){ BUSY=false }
 }
 function unlockBtn(b){ if(!b)return; try{b.disabled=false;b.__locked=false;b.removeAttribute('aria-busy')}catch(e){try{window.__swallow&&window.__swallow('L23065',e)}catch(_){}} }
 function qs(v){
   if(v==null||v==='')return '—';
   var n=Number(v);
   if(!isFinite(n))return String(v);
   return String(n);
 }
 function paintRowNow(i,row,counted){
  try{
    var vc=String(pick(row,['variant_code','variantCode','code','variant'])||'');
    var tr=vc?document.querySelector('#stRoot tr[data-vc="'+vc+'"]'):null;
    if(tr){
      var tds=tr.querySelectorAll('td');
      if(tds.length>=5){
        tds[1].innerHTML='<bdi dir="ltr">'+esc(qs(pick(row,['system_qty'])))+'</bdi>';
        tds[2].innerHTML='<bdi dir="ltr">'+esc(qs(pick(row,['current_qty'])))+'</bdi>';
        tds[3].innerHTML='<bdi dir="ltr">'+esc(qs(pick(row,['variance_qty'])))+'</bdi>';
        tds[4].innerHTML='<bdi dir="ltr">'+esc(qs(pick(row,['pending_adjustment'])))+'</bdi>';
      }
      tr.setAttribute('data-st-saved','1');
    }
    var inp=document.querySelector('[data-st-count="'+i+'"]');
    if(inp&&counted!=null&&String(inp.value||'')!==String(counted))inp.value=String(counted);
  }catch(e){}
 }
 function saveCount(i){
  try{
   if(!SESS||!SESS.id)return;
   var row=(ROWS||[])[i]; if(!row)return;
   var vc=String(pick(row,['variant_code','variantCode','code','variant'])||'');
   if(!vc){ say('السطر مالوش كود صنف'); return }
   var inp=document.querySelector('[data-st-count="'+i+'"]');
   var v=inp?String(inp.value||'').trim():'';
   var n=num(v);
   if(v===''||n==null){ say('اكتب كمية معدودة صحيحة'); return }
   var btn=document.querySelector('[data-st-save="'+i+'"]');
   SB.rpc('rpc_stocktake_count',{p_session_id:SESS.id,p_variant_code:vc,p_counted_qty:n}).then(function(res){
    unlockBtn(btn);
    var o=Array.isArray(res)?res[0]:(res||{});
    var row=(ROWS||[])[i];
    var pcRow=String(pick(o,['product_code'])||(row?pick(row,['product_code','productCode']):'')||'');
    var nmRow=row?String(pick(row,['product_name','productName','name','item_name'])||pcRow||vc):(pcRow||vc);
    if(row){
      /* v1105: كل رقم فى الصف بيتحسب من اللى رجعت من القاعدة بعد الحفظ — مش من نسخة قديمة فى الذاكرة */
      var counted=pick(o,['counted_qty','countedQty','counted']); if(counted==null)counted=n;
      var book=pick(o,['system_qty']); if(book==null)book=pick(row,['system_qty']);
      var cur=pick(o,['current_qty']); if(cur==null)cur=pick(row,['current_qty']);
      var vq=pick(o,['variance_qty']);
      var pend=pick(o,['pending_adjustment']);
      var nb=num(book), nk=num(counted);
      if(num(vq)==null&&nb!=null&&nk!=null)vq=nk-nb;
      if(num(pend)==null)pend=vq;
      if(pick(o,['system_qty'])!=null)row.system_qty=o.system_qty;
      if(pick(o,['current_qty'])!=null)row.current_qty=o.current_qty;
      row.counted_qty=counted; row.variance_qty=vq; row.pending_adjustment=pend;
      paintRowNow(i,row,counted);
      var conf={vc:vc,counted:counted,varq:vq,pend:pend,book:book,cur:cur};
      [250,700,1500].forEach(function(ms){
        setTimeout(function(){
          try{
            var r2=(ROWS||[]).filter(function(x){return String(pick(x,['variant_code','variantCode','code','variant']))===vc})[0];
            if(!r2)return;
            r2.counted_qty=conf.counted; r2.variance_qty=conf.varq; r2.pending_adjustment=conf.pend;
            if(conf.book!=null)r2.system_qty=conf.book;
            if(conf.cur!=null)r2.current_qty=conf.cur;
            paintRowNow(i,r2,conf.counted);
          }catch(e){}
        },ms);
      });
    }
    say('اتسجل عد '+nmRow+' = '+n);
    window.__stForcePaint=1; loadGet();
   }).catch(function(e){ unlockBtn(btn); say('مقدرناش نسجل العد: '+errText(e)) });
  }catch(e){try{window.__swallow&&window.__swallow('L23082',e)}catch(_){}}
 }
 var CXLBUSY=0;
 /* v1120: كل مسار بيفرج العلم — نجاح · رفض القاعدة · سبب فاضى · إلغاء البوب أب · استثناء · تغيير راوت */
 function __relCXL(){ CXLBUSY=0 }
 window.__relCXL=__relCXL;
 function cancelSession(){
  if(CXLBUSY)return; CXLBUSY=1;
  var rel=function(){ CXLBUSY=0 };
  try{
   if(!SESS||!SESS.id){ rel(); say('مفيش جلسة مفتوحة'); return }
   var why=window.__askSync('st-cancel','سبب إلغاء الجلسة (إلزامي):','',function(){ rel(); cancelSession() });
   if(why===undefined||why===null){ rel(); return }
   why=String(why||'').trim();
   if(!why){ rel(); say('السبب إلزامي — الإلغاء مابيتمش من غيره'); return }
   SB.rpc('rpc_stocktake_cancel',{p_session_id:SESS.id,p_reason:why}).then(function(r){
    rel();
    var o=Array.isArray(r)?r[0]:(r||{});
    if(o&&o.ok===false){ say('القاعدة رفضت الإلغاء: '+String(o.message||o.error||'مرفوض')); return }
    say('اتلغت الجلسة'); SESS=null; ROWS=null; MSG=''; paintPanel(); var lb=document.getElementById('stList'); if(lb){lb.remove();loadList()}
   }).catch(function(e){
    rel();
    var m=errText(e);
    if(/posted|مرحّل|مرحل|void_stocktake/i.test(m)){ say('الجلسة مرحّلة — استخدم إلغاء الترحيل (rpc_void_stocktake) مش إلغاء الجلسة. نص القاعدة: '+m) }
    else say('مقدرناش نلغي: '+m);
   });
  }catch(e){ rel(); try{window.__swallow&&window.__swallow('L23102',e)}catch(_){} }
 }
 /* v1120: لو الراوت اتغير والعلم لسه مرفوع، بيتفرج — الزرار مابيموتش */
 try{
  var __oRoute=window.openRoute;
  if(typeof __oRoute==='function'&&!window.__cxlRouteHook){
   window.__cxlRouteHook=1;
   window.openRoute=function(){ try{ if(typeof window.__relCXL==='function')window.__relCXL() }catch(_){} return __oRoute.apply(this,arguments) };
  }
 }catch(_){}
 function post(){
  try{
   if(!SESS||!SESS.id)return;
   /* v1105: لو مفيش فروق، بنقول قبل النداء بدل ما القاعدة ترد برسالة مش مفهومة */
   var anyDiff=false, totDiff=0, uncounted=0;
   (ROWS||[]).forEach(function(x){
     var c=pick(x,['counted_qty','countedQty','counted']);
     var p=pick(x,['pending_adjustment']);
     if(c==null&&num(p)==null){ uncounted++; return }
     var pp=num(p);
     if(pp==null){ var b=num(pick(x,['system_qty'])), k=num(c); if(b!=null&&k!=null)pp=k-b }
     if(pp!=null&&Math.abs(pp)>0.0000001){ anyDiff=true; totDiff+=pp }
   });
   if(!anyDiff){
     say(uncounted?('مفيش فروق تترحّل — لسه فيه '+uncounted+' صنف ما اتعدّش. سجّل العد الأول.')
                  :'مفيش فروق تترحّل — العد مطابق للدفترية بالكامل.');
     return;
   }
   window.__cfm('ترحيل الجرد بيرحّل فروقات المخزون على الحساب (إجمالى الفرق '+totDiff+'). متأكد؟',function(){
   SB.rpc('rpc_stocktake_post',{p_session_id:SESS.id}).then(function(r){
    var o=Array.isArray(r)?r[0]:(r||{});
    if(o&&o.ok===false){ say('القاعدة رفضت الترحيل: '+String(o.message||o.error||'مرفوض')); return }
    say('اترحّل الجرد'); loadGet(); var lb=document.getElementById('stList'); if(lb){lb.remove();loadList()}
   }).catch(function(e){ say('مقدرناش نرحّل: '+errText(e)) });
   });
  }catch(e){try{window.__swallow&&window.__swallow('L23113',e)}catch(_){}}
 }
 document.addEventListener('click',function(e){
  try{
   var t=e.target; if(!t||!t.closest)return;
   var go=t.closest('[data-act="countgo"]');
   if(go&&route()==='stock-count'){ e.preventDefault(); e.stopImmediatePropagation(); start(); return }
   var sv=t.closest('[data-st-save]');
   if(sv){ e.preventDefault(); e.stopImmediatePropagation(); saveCount(Number(sv.getAttribute('data-st-save'))); return }
   var op=t.closest('[data-st-open]');
   if(op){ e.preventDefault(); e.stopImmediatePropagation(); openSession(op.getAttribute('data-st-open')); return }
   if(t.closest('#stPost')){ e.preventDefault(); e.stopImmediatePropagation(); post(); return }
   if(t.closest('#stReload')){ e.preventDefault(); e.stopImmediatePropagation(); loadGet(); return }
   if(t.closest('#stCancel')){ e.preventDefault(); e.stopImmediatePropagation(); cancelSession(); return }
   var back=t.closest('[data-go="stock-entries"]');
   if(back&&route()==='stock-count'){ e.preventDefault(); e.stopImmediatePropagation(); var lb2=document.getElementById('stList'); if(lb2){lb2.remove();loadList()} return }
  }catch(x){try{window.__swallow&&window.__swallow('L23129',x)}catch(_){}}
 },true);
 function tick(){
  try{
   if(route()!=='stock-count')return;
   fillWH(); paintPanel(); loadList();
  }catch(e){try{window.__swallow&&window.__swallow('L23135',e)}catch(_){}}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v633){
  window.openRoute=function(){/* v1038: مجدولش safeTick غير لما المسار يتغير فعلا */var _pr=window.__rtSeen1038;var r=_o.apply(this,arguments);var _nw=String((typeof ROUTE!=='undefined'&&ROUTE)||'');if(_nw!==_pr){window.__rtSeen1038=_nw;setTimeout(safeTick,220)}return r};
  try{_o.__v633=1}catch(e){try{window.__swallow&&window.__swallow('L23140',e)}catch(_){}}
 }
  /* v1028: اتشال الـsetInterval — كان بيعيد رسم الشاشة كل 900ms ويضيّع الفوكس وهو المستخدم بيكتب. */
  function safeTick(){ if(window.__isTyping&&window.__isTyping())return; tick() }
  /* v1213: نعرّض الـtick عشان أى إعادة دخول لنفس الشاشة تعيد الحقن */
  try{ if(!window.__v632tick)window.__v632tick=safeTick }catch(e){}
/* v1484: نسخ ميتة من تعريض الدالة اتشالت. */
  safeTick();
})();
