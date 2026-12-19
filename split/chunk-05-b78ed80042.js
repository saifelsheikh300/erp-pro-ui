
/* v634: قوالب الضرائب (تعريف واحد + قايمة) · profit-dist يقود على equity-dist · إعدادات بـrpc_set_setting_try · كود الصنف من variant_code */
(function(){
 if(window.__v634)return; window.__v634=1;
 var ACCS=null, ROWS=null, EDIT=null, BUSY=false;
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L23154',e)}catch(_){}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function num(v){var s=String(v==null?'':v).replace(/,/g,'').trim();if(s==='')return null;var n=Number(s);return isFinite(n)?n:null}
 function errText(e){if(!e)return 'خطأ غير معروف';var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):String(e)}
 function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
 function isoOf(id){var el=document.getElementById(id);if(!el)return null;var v=String(el.getAttribute('data-iso')||'').trim();if(v)return v;v=String(el.value||'').trim();return /^\d{4}-\d{2}-\d{2}$/.test(v)?v:null}

 /* ============ ١) profit-dist يقود على equity-dist ============ */
 var _o0=window.openRoute;
 if(typeof _o0==='function'&&!_o0.__v634pd){
  window.openRoute=function(r){
   if(String(r)==='profit-dist'){ try{say('توزيع الأرباح بقى من شاشة «حقوق الملكية وتوزيع الأرباح»')}catch(e){try{window.__swallow&&window.__swallow('L23166',e)}catch(_){}}; return _o0.call(this,'equity-dist') }
   return _o0.apply(this,arguments);
  };
  try{_o0.__v634pd=1}catch(e){try{window.__swallow&&window.__swallow('L23169',e)}catch(_){}}
 }

 /* ============ ٢) كود الصنف: لو القايمة رجعت variant_code بس ============ */
 function normItems(res){
  try{
   var rows=rowsOf(res);
   if(!rows.length)return res;
   var fixed=rows.map(function(x){
    if(x&&x.code==null&&x.variant_code!=null){var c={};for(var k in x)c[k]=x[k];c.code=x.variant_code;return c}
    return x;
   });
   if(Array.isArray(res))return fixed;
   var out={};for(var k2 in res)out[k2]=res[k2];
   if(res.rows)out.rows=fixed; else if(res.data)out.data=fixed; else out.rows=fixed;
   return out;
  }catch(e){ return res }
 }
 function install(){
  try{
   if(!window.SB||typeof SB.rpc!=='function')return true;
   if(window.__v634MINE&&SB.rpc===window.__v634MINE)return true;
   var orig=SB.rpc;
   var w=function(n,a){
    /* إعدادات: جرّب rpc_set_setting_try الأول (بيسجّل الرفض) وارجع لـrpc_set_setting لو مش موجود */
    if(String(n)==='rpc_set_setting'){
     return orig.call(SB,'rpc_set_setting_try',a).catch(function(e){
      var m=String((e&&(e.message||e.details||e.hint))||'');
      if(/Could not find the function|schema cache|does not exist|PGRST202/i.test(m)) return orig.call(SB,'rpc_set_setting',a);
      throw e;
     });
    }
    var p=orig.apply(SB,arguments);
    try{
     if(String(n)==='rpc_items_for_picker'&&p&&typeof p.then==='function'){
      return p.then(function(r){return normItems(r)});
     }
    }catch(e){try{window.__swallow&&window.__swallow('L23206',e)}catch(_){}}
    return p;
   };
   w.__v634=1; w.__cnt=1; w.__dd=1; w.__idem=1; w.__lg=1; w.__v630=1;
   SB.rpc=w; window.__v634MINE=w;
  }catch(e){try{window.__swallow&&window.__swallow('L23211',e)}catch(_){}}
  return true;
 }
 install(); setInterval(function(){try{install()}catch(e){try{window.__swallow&&window.__swallow('L23214',e)}catch(_){}}},1200);

 /* ============ ٣) إعدادات: rpc_set_setting_try مع رجوع آمن ============ */
 /* v1484: setSetting اتشالت — دالة ميتة. */

 /* ============ ٤) قوالب الضرائب: تعريف واحد + قايمة ============ */
 function taxShell(){
  return '<div class="phead"><div class="ptitle"><div><h2 style="font-size:20px">قوالب ضرائب المبيعات</h2><small>تعريف ضريبة واحد في كل حفظ — والقايمة تحت بتتقرا من القاعدة</small></div></div>'+
   '<div class="acts" style="margin:0"><button class="b g" type="button" id="txReload">تحديث</button><button class="b" type="button" id="txNew">تعريف جديد</button></div></div>'+
   '<div class="card sec"><h4 id="txFormTitle">تعريف ضريبة جديد</h4><div class="cols" style="--n:3">'+
    '<div class="field2"><label>الكود *</label><input class="ctl" id="txCode" placeholder="مثال: VAT15"></div>'+
    '<div class="field2"><label>الاسم العربي *</label><input class="ctl" id="txLabel" placeholder="مثال: ضريبة قيمة مضافة 15%"></div>'+
    '<div class="field2"><label>النسبة *</label><input class="ctl" id="txRate" inputmode="decimal" placeholder="15"></div>'+
    '<div class="field2"><label>النوع</label><select class="ctl" id="txType"><option value="ضريبة قيمة مضافة">ضريبة قيمة مضافة</option><option value="ضريبة جدول">ضريبة جدول</option><option value="أخرى">أخرى</option></select></div>'+
    '<div class="field2"><label>سارية من</label><input class="ctl" type="date" id="txFrom"></div>'+
    '<div class="field2"><label>سارية إلى (اختياري)</label><input class="ctl" type="date" id="txTo"></div>'+
    '<div class="field2"><label>حساب المخرجات (اختياري)</label><select class="ctl" id="txOut"></select></div>'+
    '<div class="field2"><label>حساب المدخلات (اختياري)</label><select class="ctl" id="txIn"></select></div>'+
    '<div class="field2"><label>الافتراضي</label><select class="ctl" id="txDefault"><option value="false">لا</option><option value="true">نعم</option></select></div>'+
    '<div class="field2"><label>نشط</label><select class="ctl" id="txActive"><option value="true">نعم</option><option value="false">لا</option></select></div>'+
   '</div><div class="mut" id="txErr" style="color:#b91c1c;font-size:12.5px;margin-top:10px"></div>'+
   '<div class="acts" style="margin-top:12px"><button class="b p" type="button" id="txSave">حفظ التعريف</button></div></div>'+
   '<div class="card sec" style="margin-top:12px"><div class="top"><h4>التعريفات المسجلة</h4></div><div id="txList" class="mut" style="padding:10px">بيتم التحميل…</div></div>';
 }
 function renderTax(){
  try{
   if(route()!=='tax-new')return;
   var s=scr(); if(!s)return;
   if(!document.getElementById('txCode')){
    s.innerHTML=taxShell();
    var f=document.getElementById('txFrom'); if(f&&!f.value){ f.value=today(); try{f.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){try{window.__swallow&&window.__swallow('L23253',e)}catch(_){}} }
    loadAccs(); loadTaxList();
   }
  }catch(e){try{window.__swallow&&window.__swallow('L23256',e)}catch(_){}}
 }
 function loadAccs(){
  if(ACCS||!window.SB)return;
  SB.rpc('rpc_accounts_tree',{p_search:null,p_include_zero:true,p_as_of:null}).then(function(r){
   ACCS=rowsOf(r).filter(function(a){return !(a.isGroup||Number(a.childrenCount)>0)});
   ['txOut','txIn'].forEach(function(id){
    var sel=document.getElementById(id); if(!sel)return;
    sel.innerHTML='<option value="">بدون</option>'+ACCS.map(function(a){return '<option value="'+esc(a.id)+'">'+esc((a.code||'')+' — '+(a.name||''))+'</option>'}).join('');
   });
  }).catch(function(){ACCS=[]});
 }
 function loadTaxList(){
  var box=document.getElementById('txList'); if(!box)return;
  if(!window.SB)return;
  SB.rpc('rpc_tax_definitions_list',{}).then(function(r){
   ROWS=rowsOf(r);
   if(!ROWS.length){ box.innerHTML='<div class="mut">مفيش تعريفات ضرائب مسجلة لسه.</div>'; return }
   var h='<div class="tw"><table style="width:100%"><thead><tr><th>الكود</th><th>الاسم</th><th>النسبة</th><th>النوع</th><th>نشط</th><th></th></tr></thead><tbody>';
   ROWS.forEach(function(x,i){
    h+='<tr><td dir="ltr">'+esc(x.code||'')+'</td><td>'+esc(x.label_ar||x.name||'')+'</td><td dir="ltr">'+esc(x.rate==null?'لم يُسجَّل':x.rate)+'</td><td>'+esc(x.tax_type||'لم يُسجَّل')+'</td><td>'+esc(x.is_active===false?'لأ':'نعم')+'</td>'+
     '<td><button class="b g" type="button" data-tx-edit="'+i+'">تعديل</button></td></tr>';
   });
   h+='</tbody></table></div>';
   box.innerHTML=h;
  }).catch(function(e){ box.innerHTML='<div style="color:#b91c1c">مقدرناش نجيب التعريفات: '+esc(errText(e))+'</div>' });
 }
 function fillForm(x){
  EDIT=x&&x.id?String(x.id):null;
  var t=document.getElementById('txFormTitle'); if(t)t.textContent=EDIT?'تعديل تعريف ضريبة':'تعريف ضريبة جديد';
  if(!x){ ['txCode','txLabel','txRate'].forEach(function(id){var e=document.getElementById(id);if(e)e.value=''}); return }
  var e1=document.getElementById('txCode'); if(e1)e1.value=String(x.code||'');
  var e2=document.getElementById('txLabel'); if(e2)e2.value=String(x.label_ar||x.name||'');
  var e3=document.getElementById('txRate'); if(e3)e3.value=(x.rate==null?'':String(x.rate));
  var e4=document.getElementById('txType'); if(e4&&x.tax_type)e4.value=String(x.tax_type);
  var e5=document.getElementById('txOut'); if(e5&&x.output_account_id)e5.value=String(x.output_account_id);
  var e6=document.getElementById('txIn'); if(e6&&x.input_account_id)e6.value=String(x.input_account_id);
  var e7=document.getElementById('txDefault'); if(e7)e7.value=(x.is_default?'true':'false');
  var e8=document.getElementById('txActive'); if(e8)e8.value=(x.is_active===false?'false':'true');
  var ef=document.getElementById('txFrom'); if(ef&&x.effective_from){ef.value=String(x.effective_from);try{ef.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){try{window.__swallow&&window.__swallow('L23295',e)}catch(_){}}}
  var et=document.getElementById('txTo'); if(et&&x.effective_to){et.value=String(x.effective_to);try{et.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){try{window.__swallow&&window.__swallow('L23296',e)}catch(_){}}}
 }
 function unlockBtn(b){ if(!b)return; try{b.disabled=false;b.__locked=false;b.removeAttribute('aria-busy')}catch(e){try{window.__swallow&&window.__swallow('L23298',e)}catch(_){}} }
 function saveTax(){
  try{
   if(BUSY)return;
   var err=document.getElementById('txErr'); if(err)err.textContent='';
   function g(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''}
   var code=g('txCode'), label=g('txLabel'), rateRaw=g('txRate');
   if(!code){ if(err)err.textContent='الكود مطلوب'; return }
   if(!label){ if(err)err.textContent='الاسم العربي مطلوب'; return }
   var rate=num(rateRaw);
   if(rate===null||rate<0){ if(err)err.textContent='النسبة لازم تكون رقم أكبر من أو يساوي صفر'; return }
   var p={
    code:code,
    label_ar:label,
    rate:rate,
    tax_type:g('txType')||'ضريبة قيمة مضافة',
    is_default:g('txDefault')==='true',
    effective_from:isoOf('txFrom')||today(),
    effective_to:isoOf('txTo')||null,
    output_account_id:g('txOut')||null,
    input_account_id:g('txIn')||null,
    is_active:g('txActive')!=='false'
   };
   if(EDIT)p.id=EDIT;
   BUSY=true;
   var sbtn=document.getElementById('txSave');
   SB.rpc('rpc_tax_definition_save',{p_tax:p}).then(function(r){
    BUSY=false; unlockBtn(sbtn);
    var o=Array.isArray(r)?r[0]:(r||{});
    if(o&&o.ok===false){ if(err)err.textContent='القاعدة رفضت: '+String(o.message||o.error||'مرفوض'); return }
    say(EDIT?'اتعدّل تعريف الضريبة':'اتحفظ تعريف الضريبة');
    EDIT=null; fillForm(null); loadTaxList();
   }).catch(function(e){ BUSY=false; unlockBtn(sbtn); if(err)err.textContent='مقدرناش نحفظ: '+errText(e); });
  }catch(e){ BUSY=false }
 }
 document.addEventListener('click',function(e){
  try{
   var t=e.target; if(!t||!t.closest)return;
   if(route()!=='tax-new')return;
   if(t.closest('#txSave')){ e.preventDefault(); e.stopImmediatePropagation(); saveTax(); return }
   if(t.closest('#txReload')){ e.preventDefault(); e.stopImmediatePropagation(); loadTaxList(); return }
   if(t.closest('#txNew')){
    e.preventDefault(); e.stopImmediatePropagation();
    var wasEdit=!!EDIT;
    fillForm(null);
    try{var f1=document.getElementById('txCode');if(f1)f1.focus()}catch(_f){try{window.__swallow&&window.__swallow('L23343',_f)}catch(_){}}
    say(wasEdit?'اتفصلت من التعديل — فورم تعريف جديد':'فورم تعريف جديد جاهز — اكتب الكود والاسم والنسبة');
    return }
   var ed=t.closest('[data-tx-edit]');
   if(ed){ e.preventDefault(); e.stopImmediatePropagation(); var i=Number(ed.getAttribute('data-tx-edit')); if(ROWS&&ROWS[i])fillForm(ROWS[i]); return }
  }catch(x){try{window.__swallow&&window.__swallow('L23348',x)}catch(_){}}
 },true);

 function tick(){ try{ renderTax(); }catch(e){try{window.__swallow&&window.__swallow('L23351',e)}catch(_){}} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v634){
  window.openRoute=function(){/* v1038: مجدولش safeTick غير لما المسار يتغير فعلا */var _pr=window.__rtSeen1038;var r=_o.apply(this,arguments);var _nw=String((typeof ROUTE!=='undefined'&&ROUTE)||'');if(_nw!==_pr){window.__rtSeen1038=_nw;setTimeout(safeTick,220)}return r};
  try{_o.__v634=1}catch(e){try{window.__swallow&&window.__swallow('L23355',e)}catch(_){}}
 }
  /* v1028: اتشال الـsetInterval — كان بيعيد رسم الشاشة كل 900ms ويضيّع الفوكس وهو المستخدم بيكتب. */
  function safeTick(){ if(window.__isTyping&&window.__isTyping())return; tick() }
  /* v1213: نعرّض الـtick عشان أى إعادة دخول لنفس الشاشة تعيد الحقن */
  try{ if(!window.__v632tick)window.__v632tick=safeTick }catch(e){}
/* v1484: نسخ ميتة من تعريض الدالة اتشالت. */
  safeTick();
})();

;

/* v635: حفظ فعلي لـ jobtitle-new · project-new · task-new  +  تعطيل زرار cost-center-new المكرر */
(function(){
 if(window.__v635)return; window.__v635=1;
 var CUS=null, PRJ=null, BUSY=false;
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L23369',e)}catch(_){}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function num(v){var t=String(v==null?'':v).replace(/,/g,'').trim();if(t==='')return null;var n=Number(t);return isFinite(n)?n:null}
 function errText(e){if(!e)return 'خطأ غير معروف';var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):String(e)}
 function unlockBtn(b){ if(!b)return; try{b.disabled=false;b.__locked=false;b.removeAttribute('aria-busy')}catch(e){try{window.__swallow&&window.__swallow('L23374',e)}catch(_){}} }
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
 function isoOf(lbl){
  var b=boxOf(lbl); if(!b)return null;
  var el=b.querySelector('input[data-dt="1"]')||b.querySelector('input[type="date"]');
  if(!el)return null;
  var v=String(el.getAttribute('data-iso')||'').trim();
  if(v)return v;
  v=String(el.value||'').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(v)?v:null;
 }
 function selIn(lbl){var b=boxOf(lbl);return b?b.querySelector('select'):null}
 function fillSel(sel,rows,labelFn,ph){
  if(!sel||!rows)return;
  var cur=String(sel.value||'');
  sel.innerHTML='<option value="">'+esc(ph||'اختر…')+'</option>'+rows.map(function(r){
   return '<option value="'+esc(String(r.id||''))+'">'+esc(labelFn(r))+'</option>';
  }).join('');
  if(cur)sel.value=cur;
 }
 function getCus(){
  if(CUS)return Promise.resolve(CUS);
  return SB.rpc('rpc_customers_list',{p_search:null,p_page:1,p_size:300}).then(function(r){CUS=rowsOf(r);return CUS}).catch(function(){CUS=[];return CUS});
 }
 function getPrj(){
  if(PRJ)return Promise.resolve(PRJ);
  return SB.rpc('rpc_projects_list',{p_search:null,p_status:null,p_customer_id:null,p_page:1,p_size:300}).then(function(r){PRJ=rowsOf(r);return PRJ}).catch(function(){PRJ=[];return PRJ});
 }
 function loadLists(){
  try{
   var r=route();
   if(window.__v667r!==r){ window.__v667r=r; CUS=null; PRJ=null; }
   if(r==='project-new'){
    getCus().then(function(rows){
     var sel=selIn('العميل'); if(!sel)return;
     if(sel.getAttribute('data-v635')==='1')return;
     sel.setAttribute('data-v635','1');
     fillSel(sel,rows,function(c){return String(c.name||c.customer_name||c.id||'')},'اختر العميل…');
    });
   }
   if(r==='task-new'){
    getPrj().then(function(rows){
     var sel=selIn('المشروع'); if(!sel)return;
     if(sel.getAttribute('data-v635')==='1')return;
     sel.setAttribute('data-v635','1');
     fillSel(sel,rows,function(p){return String(p.name||p.project_name||p.id||'')},'اختر المشروع…');
    });
   }
  }catch(e){try{window.__swallow&&window.__swallow('L23431',e)}catch(_){}}
 }
 /* ============ الحفظ ============ */
 function failMsg(m,btn){ say(m); unlockBtn(btn); }
 function saveJobTitle(btn){
  var code=valOf('كود المسمى'), ar=valOf('الاسم بالعربية'), en=valOf('الاسم بالإنجليزية');
  var name=ar||en;
  if(!name){ failMsg('اسم المسمى الوظيفي مطلوب',btn); return }
  var args={p_id:null,p_code:code||null,p_name:name,p_department_id:null,p_notes:valOf('الوصف')||null};
  call('rpc_job_title_save',args,btn,'اتحفظ المسمى الوظيفي','job-titles');
 }
 function saveProject(btn){
  var name=valOf('اسم المشروع');
  var code=valOf('كود المشروع');
  /* v1462: الحقل بقى موجود، ولو لسه فاضى (توليد فشل) بنرفض برسالة واضحة */
  if(!code){ fillProjectCode(); failMsg('كود المشروع مطلوب — لو مظهرش تلقائيًا اكتبه بصيغة PRJ-001',btn); return }
  if(!name){ failMsg('اسم المشروع مطلوب',btn); return }
  var cust=valOf('العميل');
  var st=valOf('الحالة');
  if(['مخطط','قيد التنفيذ','معلق','منتهي','ملغي'].indexOf(st)<0)st='مخطط';
  var args={p_id:null,p_code:code,p_name:name,p_customer_id:cust||null,p_manager_id:null,
   p_start_date:isoOf('تاريخ البداية'),p_end_date:isoOf('تاريخ النهاية'),
   p_status:st,p_budget:null,p_contract_value:null,p_notes:null,p_estimated_costing:null};
  call('rpc_project_save',args,btn,'اتحفظ المشروع','projects');
 }
 function saveTask(btn){
  var subj=valOf('الموضوع');
  if(!subj){ failMsg('موضوع المهمة مطلوب',btn); return }
  var pid=valOf('المشروع');
  if(!pid){ failMsg('اختر المشروع',btn); return }
  var args={p_id:null,p_project_id:pid,p_name:subj,p_parent_id:null,p_assigned_to:null,
   p_start_date:null,p_due_date:null,p_est_hours:null,p_notes:null};
  call('rpc_project_task_save',args,btn,'اتحفظت المهمة','project-detail');
 }
 function call(fn,args,btn,okMsg,back){
  if(BUSY)return;
  BUSY=true;
  SB.rpc(fn,args).then(function(r){
   BUSY=false; unlockBtn(btn);
   var o=Array.isArray(r)?r[0]:(r||{});
   if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
   say(okMsg);
   if(back){ try{window.openRoute(back)}catch(e){try{window.__swallow&&window.__swallow('L23472',e)}catch(_){}} }
  }).catch(function(e){ BUSY=false; unlockBtn(btn); say('مقدرناش نحفظ: '+errText(e)) });
 }
 var MAP={'jobtitle-new':saveJobTitle,'project-new':saveProject,'task-new':saveTask};
 document.addEventListener('click',function(e){
  try{
   var t=e.target; if(!t||!t.closest)return;
   var b=t.closest('#screen [data-act="save"]'); if(!b)return;
   var f=MAP[route()]; if(!f)return;
   e.preventDefault(); e.stopImmediatePropagation();
   f(b);
  }catch(x){try{window.__swallow&&window.__swallow('L23483',x)}catch(_){}}
 },true);
 /* ============ cost-center-new: الزرار المكرر يتقفل بسبب ============ */
 function ccFix(){
  try{
   if(route()!=='cost-center-new')return;
   var s=scr(); if(!s)return;
   var all=s.querySelectorAll('[data-act="save"]');
   for(var i=0;i<all.length;i++){
    var b=all[i];
    if(b.closest('#ccRoot')||b.id==='ccSave')continue;
    if(b.getAttribute('data-v635')==='1')continue;
    b.setAttribute('data-v635','1');
    b.disabled=true;
    b.title='الحفظ من كارت «مركز تكلفة جديد» تحت';
    var host=b.closest('.phead')||b.parentNode;
    if(host&&!document.getElementById('ccNote635')){
     var d=document.createElement('div'); d.id='ccNote635'; d.className='note'; d.style.cssText='margin-top:10px;font-size:12.5px';
     d.textContent='زرار «حفظ» في الفورم فوق مقفول: الفورم ده مالوش وصف، والدالة بتاخد الاسم والوصف. استخدم «حفظ» في الكارت تحت.';
     host.parentNode.insertBefore(d, host.nextSibling);
    }
   }
  }catch(e){try{window.__swallow&&window.__swallow('L23505',e)}catch(_){}}
 }
 function tick(){ try{ loadLists(); ccFix(); }catch(e){try{window.__swallow&&window.__swallow('L23507',e)}catch(_){}} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v635){
  window.openRoute=function(){/* v1038: مجدولش safeTick غير لما المسار يتغير فعلا */var _pr=window.__rtSeen1038;var r=_o.apply(this,arguments);var _nw=String((typeof ROUTE!=='undefined'&&ROUTE)||'');if(_nw!==_pr){window.__rtSeen1038=_nw;setTimeout(safeTick,220)}return r};
  try{_o.__v635=1}catch(e){try{window.__swallow&&window.__swallow('L23511',e)}catch(_){}}
 }
  /* v1028: اتشال الـsetInterval — كان بيعيد رسم الشاشة كل 900ms ويضيّع الفوكس وهو المستخدم بيكتب. */
  function safeTick(){ if(window.__isTyping&&window.__isTyping())return; tick() }
  /* v1213: نعرّض الـtick عشان أى إعادة دخول لنفس الشاشة تعيد الحقن */
  try{ if(!window.__v632tick)window.__v632tick=safeTick }catch(e){}
/* v1484: نسخ ميتة من تعريض الدالة اتشالت. */
  safeTick();
})();

;

/* v636: حاجز الحفظ — القفل مدة النداء بس، ومش بيتبلع في صمت، وبفك تلقائي لو السيرفر اتأخر */
(function(){
 if(window.__v636)return; window.__v636=1;
 var RX=/^(حفظ|تسجيل|تنفيذ|اعتماد|صرف|إضافة|اضافة|اربط|توزيع|إلغاء توزيع|تأكيد)/;
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L23523',e)}catch(_){}}}
 function btnOf(e){
  try{ return (e.target&&e.target.closest)?e.target.closest('button'):null }catch(x){ return null }
 }
 function isSaveBtn(b){
  if(!b)return false;
  var t=String(b.textContent||'').trim();
  return RX.test(t)||b.getAttribute('data-act')==='save';
 }
 function unlock(b){ if(!b)return; try{ b.disabled=false; b.__locked=false; b.removeAttribute('aria-busy') }catch(e){try{window.__swallow&&window.__swallow('L23532',e)}catch(_){}} }
 /* ١) القفل يتبع حالة الزرار الفعلية: أول ما الشاشة تفكّه، الحاجز يفكّه */
 setInterval(function(){
  try{
   [].slice.call(document.querySelectorAll('button.__locked,[data-act="save"]')).forEach(function(b){
    if(b.__locked&&!b.disabled){ b.__locked=false; b.removeAttribute('aria-busy') }
   });
  }catch(e){try{window.__swallow&&window.__swallow('L23539',e)}catch(_){}}
 },300);
 /* ٢) ضغط على زرار مقفول: تنبيه، مش بلع في صمت */
 document.addEventListener('pointerdown',function(e){
  try{
   var b=btnOf(e);
   if(!isSaveBtn(b))return;
   if(b.__locked||b.disabled){ say('بيتم الحفظ، استنى شوية'); }
  }catch(x){try{window.__swallow&&window.__swallow('L23547',x)}catch(_){}}
 },true);
 /* ٣) مهلة ١٠ ثوانٍ تُضبط من pointerdown — وممنوع نمنع أي click (كنا بنبلع أول ضغطة) */
 document.addEventListener('pointerdown',function(e){
  try{
   var b=btnOf(e);
   if(!isSaveBtn(b))return;
   (function arm(){
    setTimeout(function(){
    try{
     /* v957: وقت الحوار المفتوح مش وقت الحفظ — لو فيه مودال، نأجّل الفحص بدل ما نطمّن المستخدم كذباً */
     var _dlg=false;
     try{ _dlg=!!document.querySelector('.over') }catch(_){}
     /* v958: نداء شغّال فعلاً = استنى، ومتقولش «جرّب تانى» على عملية ناجحة */
     var _busy=false;
     try{ _busy=Number(window.__v958inflight||0)>0 }catch(_){}
     if((_dlg||_busy)&&b&&b.__locked){ arm(); return }
     if(b&&b.__locked){
      var _jsErr=false;
      try{ var _ar=window.__rpcErrs||[],_nw=Date.now();
       for(var _i=Math.max(0,_ar.length-6);_i<_ar.length;_i++){ var _it=_ar[_i];
        if(_it&&_it.at&&(_nw-_it.at)<15000&&/خطأ سكربت|مش ممسوك/.test(String(_it.where||''))){_jsErr=true}
       }
      }catch(_){}
      unlock(b);
      say(_jsErr?'الحفظ ما اتمش — فيه خطأ برمجى، بلّغنى':'الحفظ واخد وقت أطول من المعتاد — جرّب تانى');
     }
    }catch(x){try{window.__swallow&&window.__swallow('L23557',x)}catch(_){}}
    },10000);
   })();
  }catch(x){try{window.__swallow&&window.__swallow('L23559',x)}catch(_){}}
 },true);
})();

;

/* v637: project-new (كود إلزامي + حالات الدالة) · pos-opening/closing · تعطيل شاشات بلا دالة */
(function(){
 if(window.__v637)return; window.__v637=1;
 var TRE=null, TERM=null, SHIFTS=null, BUSY=false;
 var STATUS=['مخطط','قيد التنفيذ','معلق','منتهي','ملغي'];
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L23573',e)}catch(_){}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function num(v){var t=String(v==null?'':v).replace(/,/g,'').trim();if(t==='')return null;var n=Number(t);return isFinite(n)?n:null}
 function errText(e){if(!e)return 'خطأ غير معروف';var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):String(e)}
 function unlockBtn(b){ if(!b)return; try{b.disabled=false;b.__locked=false;b.removeAttribute('aria-busy')}catch(e){try{window.__swallow&&window.__swallow('L23578',e)}catch(_){}} }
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
 function selIn(lbl){var b=boxOf(lbl);return b?b.querySelector('select'):null}
 function fillSel(sel,rows,labelFn,ph){
  if(!sel||!rows||!rows.length)return;
  var cur=String(sel.value||'');
  sel.innerHTML='<option value="">'+esc(ph||'اختر…')+'</option>'+rows.map(function(r,i){
   return '<option value="'+esc(String(r.id||''))+'" data-i="'+i+'">'+esc(labelFn(r))+'</option>';
  }).join('');
  if(cur)sel.value=cur;
 }
 function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
 function daysAgo(n){var d=new Date();d.setDate(d.getDate()-n);var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}

 /* ============ project-new: كود المشروع يتولّد تلقائيًا ============ */
window.fillProjectCode=fillProjectCode; /* v1483: النسخة الحقيقية */
 function fillProjectCode(){
  try{
   if(route()!=='project-new')return;
   var el=document.getElementById('prjCode'); if(!el)return;
   if(String(el.value||'').trim())return;
   SB.rpc('rpc_projects_list',{p_search:null,p_status:null,p_customer_id:null,p_page:1,p_size:200}).then(function(r){
    var rows=rowsOf(r),mx=0;
    for(var i=0;i<rows.length;i++){ var m=/^PRJ-(\d+)$/.exec(String((rows[i]||{}).code||'')); if(m){ var n=parseInt(m[1],10); if(isFinite(n)&&n>mx)mx=n } }
    var next='PRJ-'+('00'+(mx+1)).slice(-3);
    var e2=document.getElementById('prjCode');
    if(e2&&!String(e2.value||'').trim()){ e2.value=next; e2.setAttribute('readonly','readonly') }
   }).catch(function(){ try{ var e3=document.getElementById('prjCode'); if(e3)e3.removeAttribute('readonly') }catch(_){} });
  }catch(e){}
 }
 /* ============ project-new: حالات الدالة ============ */
 function projectFix(){
  try{
   if(route()!=='project-new')return;
   var s=scr(); if(!s)return;
   /* v1462: الحقن الهش اتشال — الحقل بقى فى prjFields، والكود بيتولّد تلقائيًا */
   fillProjectCode();
   /* الحالات المقبولة في الدالة */
   var st=selIn('الحالة');
   if(st&&st.getAttribute('data-v637')!=='1'){
    st.setAttribute('data-v637','1');
    st.innerHTML=STATUS.map(function(x){return '<option value="'+x+'">'+x+'</option>'}).join('');
    st.value='مخطط';
   }
  }catch(e){try{window.__swallow&&window.__swallow('L23625',e)}catch(_){}}
 }
 /* ============ pos-opening-new ============ */
 function posOpenFix(){
  try{
   if(route()!=='pos-opening-new')return;
   if(!window.SB)return;
   /* v1712 (عيب ١٠٤): الشاشة كانت بتسمح بفتح وردية تانية والوردية مفتوحة.
      بقى يظهر تحذير وبيتعطّل الحفظ، مع طريقين: شاشة البيع أو إقفال الوردية. */
   if(!window.__v1712chk){
    window.__v1712chk=1;
    SB.rpc('rpc_shift_current',{}).then(function(r){
     var q=Array.isArray(r)?r[0]:(r||{});
     var sid=q&&(q.id||q.shiftId||q.shift_id);
     if(!sid)return;
     try{
      var host=document.querySelector('#screen .card.sec')||document.querySelector('#screen');
      var save=document.querySelector('#screen button[type=submit]');
      if(save){ save.disabled=true; save.title='فيه وردية مفتوحة بالفعل — اقفلها الأول'; }
      var box=document.createElement('div');
      box.className='card sec';
      box.setAttribute('data-v1712','1');
      box.style.cssText='border:1px solid #fca5a5;background:#fef2f2;color:#7f1d1d;margin-bottom:12px;padding:12px';
      box.innerHTML='<b>فيه وردية مفتوحة بالفعل — '+String(q.shiftNo||q.shift_no||'')+'</b>'
       +'<div style="margin-top:6px;font-size:12.5px">مينفعش تفتح وردية تانية قبل ما تقفل دي.</div>'
       +'<div style="margin-top:8px;display:flex;gap:8px"><button class="b p" type="button" data-go-pos>شاشة البيع</button>'
       +'<button class="b" type="button" data-go-close>إقفال الوردية</button></div>';
      if(host&&host.parentNode)host.parentNode.insertBefore(box,host);
      box.querySelector('[data-go-pos]').onclick=function(){try{openRoute('pos-screen')}catch(e){}};
      box.querySelector('[data-go-close]').onclick=function(){try{openRoute('pos-closing-new')}catch(e){}};
     }catch(e){}
    }).catch(function(){});
   }
   var t=document.getElementById('posTrea');
   if(t&&t.getAttribute('data-v637')!=='1'){
    if(!TRE){ SB.rpc('rpc_treasury_accounts_list',{p_include_inactive:false}).then(function(r){TRE=rowsOf(r);posOpenFix()}).catch(function(){TRE=[]}); }
    else { t.setAttribute('data-v637','1'); fillSel(t,TRE,function(x){return String(x.name||'')},'اختر الخزينة…'); }
   }
   var tm=document.getElementById('posTerm');
   if(tm&&tm.getAttribute('data-v637')!=='1'){
    if(!TERM){ SB.rpc('rpc_pos_terminals_list',{p_search:null,p_active:true,p_page:1,p_size:200}).then(function(r){TERM=rowsOf(r);posOpenFix()}).catch(function(){TERM=[]}); }
    else { tm.setAttribute('data-v637','1'); fillSel(tm,TERM,function(x){return String((x.code?x.code+' — ':'')+(x.name||''))},'اختر ملف نقطة البيع…'); }
   }
   /* الرصيد الافتتاحي */
   if(!document.getElementById('posOpenBal')){
    var b=boxOf('الخزينة');
    if(b&&b.parentNode){
     var w=document.createElement('div'); w.className='field2';
     var l=document.createElement('label'); l.textContent='الرصيد الافتتاحي *';
     var inp=document.createElement('input'); inp.className='ctl'; inp.id='posOpenBal'; inp.setAttribute('inputmode','decimal'); inp.placeholder='0.00';
     inp.value=String(window.__v637bal==null?'':window.__v637bal);
     inp.addEventListener('input',function(){ window.__v637bal=String(inp.value||'') });
     var m=document.createElement('small'); m.className='mut'; m.textContent='بيتسجل نقدي على الخزينة المختارة';
     w.appendChild(l); w.appendChild(inp); w.appendChild(m);
     b.parentNode.insertBefore(w,b.nextSibling);
    }
   }
  }catch(e){try{window.__swallow&&window.__swallow('L23656',e)}catch(_){}}
 }
 /* DEPRECATED — مش بيتنادى: نسخة قديمة من الشاشة الشغالة. هتتشال فى جولة تنظيم الكود. */
 function savePosOpen(btn){
  var tre=String((document.getElementById('posTrea')||{}).value||'');
  var bel=document.getElementById('posOpenBal');
  var balRaw=String((bel?bel.value:(window.__v637bal==null?'':window.__v637bal))||'').replace(/,/g,'').trim();
  var bal=balRaw===''?0:Number(balRaw);
  if(!tre){ say('اختر الخزينة'); unlockBtn(btn); return }
  if(!isFinite(bal)||bal<0){ say('الرصيد الافتتاحي لازم يكون رقم أكبر من أو يساوي صفر'); unlockBtn(btn); return }
  var args={p_treasury_account_id:tre,p_opening_balance:bal,p_notes:'فتح وردية من شاشة فتح نقطة البيع'};
  window.__posOpenSession({tre:args.p_treasury_account_id,bal:args.p_opening_balance,notes:args.p_notes,terminalId:((document.getElementById('posTerm')||{}).value||'')}).then(function(r){
   if(!r||r.ok===false){ say((r&&r.message)||'مقدرناش نفتح الوردية'); unlockBtn(btn); return }
   say('اتفتحت الوردية '+(r.shiftNo||'')+' · جهاز: '+(r.terminalName||''));
   try{openRoute('pos-opening')}catch(e){}
  });
 }
 /* ============ pos-closing-new ============ */
 function posCloseFix(){
  try{
   if(route()!=='pos-closing-new')return;
   if(!window.SB)return;
   var sel=selIn('قيد الافتتاح');
   if(!sel||sel.getAttribute('data-v637')==='1')return;
   if(!SHIFTS){
    SB.rpc('rpc_shifts_list',{p_from:daysAgo(30),p_to:today(),p_profile_id:null,p_limit:50}).then(function(r){SHIFTS=rowsOf(r);posCloseFix()}).catch(function(){SHIFTS=[]});
    return;
   }
   sel.setAttribute('data-v637','1');
   SB.rpc('rpc_shift_current',{}).then(function(cur){
    var o=Array.isArray(cur)?cur[0]:(cur||{});
    var open=(o&&o.open)?(o.shift||o):null;
    var id=open?String(open.id||open.shift_id||o.shiftId||''):'';
    if(!id){ sel.innerHTML='<option value="">مفيش وردية مفتوحة</option>'; return }
    var lbl=[String(open.shiftNo /* عقد مختلط — الاحتياطى مقصود */ ||open.shift_no||''),String(open.opened_at||open.started_at||'').slice(0,16)].filter(Boolean).join(' · ')||id;
    sel.innerHTML='<option value="'+esc(id)+'">'+esc(lbl)+'</option>';
    sel.value=id;
    sel.disabled=true;
    if(!document.getElementById('pcNote637')){
     var b=sel.closest('.field2')||sel.parentNode;
     var d=document.createElement('small'); d.id='pcNote637'; d.className='mut';
     d.textContent='الإقفال بيتم على الوردية المفتوحة دي — الاختيار مش متاح.';
     if(b)b.appendChild(d);
    }
   }).catch(function(){
    sel.innerHTML='<option value="">مقدرناش نجيب الوردية المفتوحة</option>';
   });
  }catch(e){try{window.__swallow&&window.__swallow('L23698',e)}catch(_){}}
 }
 /* DEPRECATED — مش بيتنادى: نسخة قديمة من الشاشة الشغالة. هتتشال فى جولة تنظيم الكود. */
 function savePosClose(btn){
  var sh=valOf('قيد الافتتاح');
  var balRaw=String((document.getElementById('posCounted')||{}).value||'').replace(/,/g,'').trim();
  var bal=num(balRaw);
  if(!sh){ say('اختر الوردية'); unlockBtn(btn); return }
  if(bal===null){ say('اكتب الرصيد المعدود'); unlockBtn(btn); return }
  var args={p_shift_id:sh,p_closing_balance:bal,p_notes:''};
  call('rpc_shift_close',args,btn,'اتقفلت الوردية','pos-closing');
 }
 function call(fn,args,btn,okMsg,back){
  if(BUSY)return;
  BUSY=true;
  SB.rpc(fn,args).then(function(r){
   BUSY=false; unlockBtn(btn);
   var o=Array.isArray(r)?r[0]:(r||{});
   if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
   say(okMsg);
   if(back){ try{window.openRoute(back)}catch(e){try{window.__swallow&&window.__swallow('L23717',e)}catch(_){}} }
  }).catch(function(e){ BUSY=false; unlockBtn(btn); say('مقدرناش نحفظ: '+errText(e)) });
 }
 /* ============ شاشات بلا دالة: تعطيل بسبب مكتوب ============ */
 var NOSAVE={
  'veh-stock-new':'مفيش دالة لتسجيل مخزون مركبة في القاعدة. الموجود rpc_veh_stock_load_list للقراءة بس (من شاشة تحميل المندوب).',
  'sales-persons':'مفيش كيان «مندوب مبيعات» في القاعدة.',
  'driver-new':'مفيش كيان «سائق» في القاعدة. الموجود rpc_vehicle_save لبيانات العربية وrpc_vehicle_drivers_list لقراءة السائقين.'
 };
 function noSaveFix(){
  try{
   var r=route(); var why=NOSAVE[r]; if(!why)return;
   var s=scr(); if(!s)return;
   var all=s.querySelectorAll('[data-act="save"]');
   for(var i=0;i<all.length;i++){
    var b=all[i];
    if(b.getAttribute('data-v637')==='1')continue;
    b.setAttribute('data-v637','1');
    b.disabled=true;
    b.title='الحفظ غير متاح: '+why;
    var host=b.closest('.phead')||b.parentNode;
    if(host&&!document.getElementById('nsNote637')){
     var d=document.createElement('div'); d.id='nsNote637'; d.className='note'; d.style.cssText='margin-top:10px;font-size:12.5px;background:#fff7ed;border-color:#fdba74';
     d.textContent='الحفظ غير متاح في الشاشة دي: '+why;
     host.parentNode.insertBefore(d, host.nextSibling);
    }
   }
  }catch(e){try{window.__swallow&&window.__swallow('L23745',e)}catch(_){}}
 }
 var MAP={};  /* الإقفال والفتح بيتولاهم بلوك الـPOS الموجود (rpc_shift_open / rpc_shift_close) */
 document.addEventListener('click',function(e){
  try{
   var t=e.target; if(!t||!t.closest)return;
   var b=t.closest('#screen [data-act="save"]'); if(!b)return;
   var r=route();
   var f=MAP[r]; if(!f)return;
   e.preventDefault(); e.stopImmediatePropagation();
   f(b);
  }catch(x){try{window.__swallow&&window.__swallow('L23756',x)}catch(_){}}
 },true);
 function isoOf(lbl){
  var b=boxOf(lbl); if(!b)return null;
  var el=b.querySelector('input[data-dt="1"]')||b.querySelector('input[type="date"]');
  if(!el)return null;
  var v=String(el.getAttribute('data-iso')||'').trim();
  if(v)return v;
  v=String(el.value||'').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(v)?v:null;
 }
 function tick(){ try{ projectFix(); posOpenFix(); posCloseFix(); noSaveFix(); }catch(e){try{window.__swallow&&window.__swallow('L23767',e)}catch(_){}} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v637){
  window.openRoute=function(){/* v1038: مجدولش safeTick غير لما المسار يتغير فعلا */var _pr=window.__rtSeen1038;var r=_o.apply(this,arguments);var _nw=String((typeof ROUTE!=='undefined'&&ROUTE)||'');if(_nw!==_pr){window.__rtSeen1038=_nw;setTimeout(safeTick,220)}return r};
  try{_o.__v637=1}catch(e){try{window.__swallow&&window.__swallow('L23771',e)}catch(_){}}
 }
  /* v1028: اتشال الـsetInterval — كان بيعيد رسم الشاشة كل 900ms ويضيّع الفوكس وهو المستخدم بيكتب. */
  function safeTick(){ if(window.__isTyping&&window.__isTyping())return; tick() }
  /* v1213: نعرّض الـtick عشان أى إعادة دخول لنفس الشاشة تعيد الحقن */
  try{ if(!window.__v632tick)window.__v632tick=safeTick }catch(e){}
/* v1484: نسخ ميتة من تعريض الدالة اتشالت. */
  safeTick();
})();

;

/* v639: مناديب المبيعات من القاعدة · ملف نقطة البيع على rpc_pos_terminal_save */
(function(){
 if(window.__v639)return; window.__v639=1;
 var WH=null, TRE=null, REPS=null, BUSY=false;
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L23785',e)}catch(_){}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function errText(e){if(!e)return 'خطأ غير معروف';var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):String(e)}
 function unlockBtn(b){ if(!b)return; try{b.disabled=false;b.__locked=false;b.removeAttribute('aria-busy')}catch(e){try{window.__swallow&&window.__swallow('L23789',e)}catch(_){}} }
 function boxOf(lbl){
  var s=scr(); if(!s)return null;
  var fs=s.querySelectorAll('.field2');
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label'); if(!lb)continue;
   if(String(lb.textContent||'').replace(/\*/g,'').trim()===lbl)return fs[i];
  }
  return null;
 }

 /* ============ ١) مناديب المبيعات: قايمة من القاعدة بدل المزروعة ============ */
 function repsFix(){
  try{
   if(route()!=='sales-persons')return;
   if(!window.SB)return;
   var s=scr(); if(!s)return;
   var tb=s.querySelector('table tbody'); if(!tb)return;
   if(tb.getAttribute('data-v639')==='1')return;
   tb.setAttribute('data-v639','1');
   tb.innerHTML='<tr><td colspan="6" class="mut" style="text-align:center;padding:16px">بيتم التحميل…</td></tr>';
   SB.rpc('rpc_sales_reps_list',{p_search:null,p_team_id:null,p_include_inactive:true,p_page:1,p_size:100}).then(function(r){
    REPS=rowsOf(r);
    if(!REPS.length){ tb.innerHTML='<tr><td colspan="6" class="mut" style="text-align:center;padding:16px">مفيش مناديب مبيعات مسجلين. الشاشة دي للعرض — إضافة مندوب محتاجة شاشة إدخال.</td></tr>'; return }
    tb.innerHTML=REPS.map(function(x){
     var nm=String(x.name||'');
     var team=(x.team_name /* عقد مختلط — الاحتياطى مقصود */ ||x.teamName)?String(x.team_name /* عقد مختلط — الاحتياطى مقصود */ ||x.teamName):'بدون فريق';
     var phone=(x.phone?String(x.phone):'بدون رقم');
     var comm=(x.commission_pct!=null?String(x.commission_pct)+'%':'بدون عمولة');
     var active=(x.active===false?'معطل':'مفعّل');
     var _sid=String(x.code||x.id||'').slice(0,8);
     return '<tr><td class="k">'+esc(nm)+(_sid?'<small dir="ltr">#'+esc(_sid)+'</small>':'')+'</td><td>'+esc(team)+'</td><td dir="ltr">'+esc(phone)+'</td><td dir="ltr">'+esc(comm)+'</td><td>'+esc(active)+'</td></tr>';
    }).join('');
   }).catch(function(e){
    tb.innerHTML='<tr><td colspan="6" style="color:#b91c1c;padding:14px">مقدرناش نجيب المناديب: '+esc(errText(e))+'</td></tr>';
   });
  }catch(e){try{window.__swallow&&window.__swallow('L23824',e)}catch(_){}}
 }

 /* ============ ٢) ملف نقطة بيع جديد ============ */
 function panel(){
  try{
   if(route()!=='pos-profile-new')return;
   var s=scr(); if(!s)return;
   if(document.getElementById('ptRoot'))return;
   var root=document.createElement('div'); root.id='ptRoot'; root.style.marginTop='14px';
   root.innerHTML='<div class="card sec"><h4>حفظ ملف نقطة البيع (محطة)</h4>'+
    '<div class="cols" style="--n:2">'+
     '<div class="field2"><label>كود الملف *</label><input class="ctl" id="ptCode" dir="ltr" placeholder="مثال: P1"></div>'+
     '<div class="field2"><label>اسم الملف *</label><input class="ctl" id="ptName" placeholder="كاشير الفرع الرئيسي"></div>'+
     '<div class="field2"><label>المستودع</label><select class="ctl" id="ptWh"></select></div>'+
     '<div class="field2"><label>الخزنة</label><select class="ctl" id="ptTre"></select></div>'+
     '<div class="field2"><label>بادئة رقم الفاتورة</label><input class="ctl" id="ptPrefix" dir="ltr" placeholder="POS-"></div>'+
     '<div class="field2"><label>نشط</label><select class="ctl" id="ptActive"><option value="true">نعم</option><option value="false">لا</option></select></div>'+
    '</div><div class="mut" id="ptErr" style="color:#b91c1c;font-size:12.5px;margin-top:10px"></div>'+
    '<div class="acts" style="margin-top:12px"><button class="b p" type="button" id="ptSave">حفظ الملف</button></div></div>';
   var acts=s.querySelector('.acts');
   if(acts&&acts.parentNode)acts.parentNode.insertBefore(root,acts.nextSibling); else s.appendChild(root);
   if(!WH){ SB.rpc('rpc_warehouses_select_list',{}).then(function(r){WH=rowsOf(r);fill();}).catch(function(){WH=[]}) }
   if(!TRE){ SB.rpc('rpc_treasury_accounts_list',{p_include_inactive:false}).then(function(r){TRE=rowsOf(r);fill();}).catch(function(){TRE=[]}) }
   fill();
  }catch(e){try{window.__swallow&&window.__swallow('L23849',e)}catch(_){}}
 }
 function fill(){
  try{
   var w=document.getElementById('ptWh');
   if(w&&WH&&WH.length&&w.getAttribute('data-f')!=='1'){
    w.setAttribute('data-f','1');
    w.innerHTML='<option value="">بدون</option>'+WH.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name||'')+'</option>'}).join('');
   }
   var t=document.getElementById('ptTre');
   if(t&&TRE&&TRE.length&&t.getAttribute('data-f')!=='1'){
    t.setAttribute('data-f','1');
    t.innerHTML='<option value="">بدون</option>'+TRE.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name||'')+'</option>'}).join('');
   }
  }catch(e){try{window.__swallow&&window.__swallow('L23863',e)}catch(_){}}
 }
 function saveTerminal(btn){
  try{
   if(BUSY)return;
   var err=document.getElementById('ptErr'); if(err)err.textContent='';
   var code=String((document.getElementById('ptCode')||{}).value||'').trim();
   var name=String((document.getElementById('ptName')||{}).value||'').trim();
   if(!code){ if(err)err.textContent='كود الملف مطلوب'; unlockBtn(btn); return }
   if(!name){ if(err)err.textContent='اسم الملف مطلوب'; unlockBtn(btn); return }
   var args={p_id:null,p_code:code,p_name:name,
    p_warehouse_id:(document.getElementById('ptWh')||{}).value||null,
    p_treasury_account_id:(document.getElementById('ptTre')||{}).value||null,
    p_invoice_prefix:String((document.getElementById('ptPrefix')||{}).value||'').trim()||null,
    p_is_active:String((document.getElementById('ptActive')||{}).value||'true')==='true',
    p_notes:null};
   BUSY=true;
   SB.rpc('rpc_pos_terminal_save',args).then(function(r){
    BUSY=false; unlockBtn(btn);
    var o=Array.isArray(r)?r[0]:(r||{});
    if(o&&o.ok===false){ if(err)err.textContent='القاعدة رفضت: '+String(o.message||o.error||'مرفوض'); return }
    say('اتحفظ ملف نقطة البيع');
    try{window.openRoute('pos-profiles')}catch(e){try{window.__swallow&&window.__swallow('L23885',e)}catch(_){}}
   }).catch(function(e){ BUSY=false; unlockBtn(btn); if(err)err.textContent='مقدرناش نحفظ: '+errText(e) });
  }catch(e){ BUSY=false }
 }
 document.addEventListener('click',function(e){
  try{
   var t=e.target; if(!t||!t.closest)return;
   if(t.closest('#ptSave')){ e.preventDefault(); e.stopImmediatePropagation(); saveTerminal(document.getElementById('ptSave')); }
  }catch(x){try{window.__swallow&&window.__swallow('L23893',x)}catch(_){}}
 },true);
 function tick(){ try{ repsFix(); panel(); fill(); }catch(e){try{window.__swallow&&window.__swallow('L23895',e)}catch(_){}} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v639){
  window.openRoute=function(){/* v1038: مجدولش safeTick غير لما المسار يتغير فعلا */var _pr=window.__rtSeen1038;var r=_o.apply(this,arguments);var _nw=String((typeof ROUTE!=='undefined'&&ROUTE)||'');if(_nw!==_pr){window.__rtSeen1038=_nw;setTimeout(safeTick,220)}return r};
  try{_o.__v639=1}catch(e){try{window.__swallow&&window.__swallow('L23899',e)}catch(_){}}
 }
  /* v1028: اتشال الـsetInterval — كان بيعيد رسم الشاشة كل 900ms ويضيّع الفوكس وهو المستخدم بيكتب. */
  function safeTick(){ if(window.__isTyping&&window.__isTyping())return; tick() }
  /* v1213: نعرّض الـtick عشان أى إعادة دخول لنفس الشاشة تعيد الحقن */
  try{ if(!window.__v632tick)window.__v632tick=safeTick }catch(e){}
/* v1484: نسخ ميتة من تعريض الدالة اتشالت. */
  safeTick();
})();

;

/* v640: crm-act-new (موضوع النشاط + المسؤول) · نصوص أقفال أوضح */
(function(){
 if(window.__v640)return; window.__v640=1;
 var EMP=null, DONE={};
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L23913',e)}catch(_){}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}

 /* ١) «موضوع النشاط» في crm-act-new */
 function addSubject(){
  try{
   if(route()!=='crm-act-new')return;
   if(document.getElementById('v640subj'))return;
   var s=scr(); if(!s)return;
   var fs0=s.querySelectorAll('.field2 label');
   for(var z=0;z<fs0.length;z++){ if(/^موضوع النشاط/.test(String(fs0[z].textContent||'').trim()))return }
   var host=s.querySelector('.cols')||s.querySelector('[data-form]')||s;
   var w=document.createElement('div'); w.className='field2'; w.style.marginTop='8px';
   var l=document.createElement('label'); l.textContent='موضوع النشاط';
   var i=document.createElement('input'); i.className='ctl'; i.id='v640subj'; i.placeholder='مثال: متابعة عرض سعر';
   w.appendChild(l); w.appendChild(i);
   host.insertBefore(w, host.firstChild);
  }catch(e){try{window.__swallow&&window.__swallow('L23931',e)}catch(_){}}
 }
 /* ٢) «المسؤول» من الموظفين */
 function fillResp(){
  try{
   if(route()!=='crm-act-new')return;
   var s=scr(); if(!s)return;
   var target=null;
   var fs=s.querySelectorAll('.field2');
   for(var k=0;k<fs.length;k++){
    var lb=fs[k].querySelector('label');
    if(lb&&/المسؤول|المسئول/.test(String(lb.textContent||''))){ target=fs[k].querySelector('select'); break }
   }
   if(!target||target.getAttribute('data-v640')==='1')return;
   if(!EMP){
    if(!window.SB)return;
    window.SB.rpc('rpc_employees_list',{p_search:null,p_department_id:null,p_grade_id:null,p_status:null,p_page:1,p_size:300}).then(function(r){
     EMP=rowsOf(r).map(function(x){return {id:String(x.id||''),name:String(x.name||x.employee_name||x.id||'')}}).filter(function(x){return x.id});
     fillResp();
    }).catch(function(){EMP=[]});
    return;
   }
   target.setAttribute('data-v640','1');
   target.innerHTML='<option value="">بدون</option>'+EMP.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>'}).join('');
   if(!EMP.length)target.innerHTML='<option value="">مفيش موظفين مسجلين</option>';
  }catch(e){try{window.__swallow&&window.__swallow('L23956',e)}catch(_){}}
 }
 /* ٣) نصوص الأقفال: نقول للمستخدم يروح فين */
 function fixReason(){
  try{
   var r=route();
   if(r!=='driver-new'&&r!=='veh-stock-new')return;
   if(DONE[r])return;
   var s=scr(); if(!s)return;
   var n=document.getElementById('nsNote637');
   if(!n)return;
   DONE[r]=1;
   n.textContent = (r==='driver-new')
    ? 'الحفظ غير متاح هنا: مفيش كيان «سائق» في القاعدة. السواق بيتسجل من بيانات العربية — من «إدارة الأسطول ← المركبات» (الحقل p_driver_id)، وقايمة السواقين تتقرا من rpc_vehicle_drivers_list.'
    : 'الحفظ غير متاح هنا: مفيش دالة لتسجيل مخزون مركبة. مخزون المركبة بيتشاف من «تحميل مخزون المركبة» (rpc_veh_stock_load_list) والتحميل نفسه بيتعمل من «تحميل المندوب» (rpc_rep_load_create).';
  }catch(e){try{window.__swallow&&window.__swallow('L23971',e)}catch(_){}}
 }
 function tick(){ try{ addSubject(); fillResp(); fixReason(); }catch(e){try{window.__swallow&&window.__swallow('L23973',e)}catch(_){}} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v640){
  window.openRoute=function(){/* v1038: مجدولش safeTick غير لما المسار يتغير فعلا */var _pr=window.__rtSeen1038;var r=_o.apply(this,arguments);var _nw=String((typeof ROUTE!=='undefined'&&ROUTE)||'');if(_nw!==_pr){window.__rtSeen1038=_nw;setTimeout(safeTick,220)}return r};
  try{_o.__v640=1}catch(e){try{window.__swallow&&window.__swallow('L23977',e)}catch(_){}}
 }
  /* v1028: اتشال الـsetInterval — كان بيعيد رسم الشاشة كل 900ms ويضيّع الفوكس وهو المستخدم بيكتب. */
  function safeTick(){ if(window.__isTyping&&window.__isTyping())return; tick() }
  /* v1213: نعرّض الـtick عشان أى إعادة دخول لنفس الشاشة تعيد الحقن */
  try{ if(!window.__v632tick)window.__v632tick=safeTick }catch(e){}
/* v1484: نسخ ميتة من تعريض الدالة اتشالت. */
  safeTick();
})();

;

/* v642: مالك واحد للحفظ في crm-act-new و crm-call-new — rpc_crm_activity_save */
(function(){
 if(window.__v642)return; window.__v642=1;
 var CUS=null, BUSY=false;
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L24116',e)}catch(_){}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function errText(e){if(!e)return 'خطأ غير معروف';var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):String(e)}
 function unlockBtn(b){ if(!b)return; try{b.disabled=false;b.__locked=false;b.removeAttribute('aria-busy')}catch(e){try{window.__swallow&&window.__swallow('L24120',e)}catch(_){}} }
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
 function isoOf(lbl){
  var b=boxOf(lbl); if(!b)return null;
  var el=b.querySelector('input[data-dt="1"]')||b.querySelector('input[type="date"]');
  if(!el)return null;
  var v=String(el.getAttribute('data-iso')||'').trim();
  if(v)return v;
  v=String(el.value||'').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(v)?v:null;
 }
 function selIn(lbl){var b=boxOf(lbl);return b?b.querySelector('select'):null}

 /* ============ تنظيف: زرار واحد بس ============ */
 function oneOwner(){
  try{
   var r=route();
   if(r!=='crm-act-new'&&r!=='crm-call-new')return;
   var s=scr(); if(!s)return;
   /* شيل زرار المولّد القديم وزرار البلوك القديم من الـDOM */
   var kill=s.querySelectorAll('[data-act^="sv-"], [data-act="save"], [data-sv593]');
   for(var i=0;i<kill.length;i++){ try{ if(kill[i].id!=='v642save') kill[i].parentNode.removeChild(kill[i]) }catch(e){try{window.__swallow&&window.__swallow('L24150',e)}catch(_){}} }
   /* حقل «موضوع المكالمة» لمكالمة CRM */
   if(r==='crm-call-new'&&!document.getElementById('v642subj')){
    if(!boxOf('موضوع المكالمة')){
     var host=s.querySelector('.cols')||s.querySelector('[data-form]')||s;
     var w=document.createElement('div'); w.className='field2'; w.style.marginTop='8px';
     var l=document.createElement('label'); l.textContent='موضوع المكالمة';
     var inp=document.createElement('input'); inp.className='ctl'; inp.id='v642subj'; inp.placeholder='مثال: متابعة عرض سعر';
     var m=document.createElement('small'); m.className='mut'; m.textContent='مطلوب — دالة النشاط بترفض من غيره';
     w.appendChild(l); w.appendChild(inp); w.appendChild(m);
     host.insertBefore(w,host.firstChild);
    }
   }
   /* العميل: لازم يكون موجود ومتسجل — الدالة بترفض النشاط من غير طرف */
   if(!boxOf('العميل')){
    var host2=s.querySelector('.cols')||s.querySelector('[data-form]')||s;
    var w2=document.createElement('div'); w2.className='field2'; w2.style.marginTop='8px';
    var l2=document.createElement('label'); l2.textContent='العميل';
    var s2=document.createElement('select'); s2.className='ctl'; s2.id='v642cust';
    var m2=document.createElement('small'); m2.className='mut'; m2.textContent='مطلوب — النشاط لازم يتربط بعميل';
    w2.appendChild(l2); w2.appendChild(s2); w2.appendChild(m2);
    host2.insertBefore(w2,host2.firstChild);
   }
   {
    var cs=selIn('العميل')||document.getElementById('v642cust');
    if(cs&&cs.getAttribute('data-v642')!=='1'){
     if(!CUS){
      if(!window.SB)return;
      window.SB.rpc('rpc_customers_list',{p_search:null,p_page:1,p_size:300}).then(function(x){
       CUS=rowsOf(x).map(function(c){return {id:String(c.id||''),name:String(c.name||c.customer_name||c.id||'')}}).filter(function(c){return c.id});
       oneOwner();
      }).catch(function(){CUS=[]});
      return;
     }
     cs.setAttribute('data-v642','1');
     cs.innerHTML='<option value="">اختر العميل…</option>'+CUS.map(function(c){return '<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>'}).join('');
    }
   }
   /* زرار الحفظ الوحيد */
   if(!document.getElementById('v642save')){
    var b=document.createElement('button');
    b.type='button'; b.className='b p'; b.id='v642save'; b.textContent='حفظ';
    b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); save(b) });
    var acts=s.querySelector('.phead .acts')||s.querySelector('.acts');
    if(acts)acts.insertBefore(b,acts.firstChild); else s.appendChild(b);
   }
  }catch(e){try{window.__swallow&&window.__swallow('L24196',e)}catch(_){}}
 }
 function save(btn){
  try{
   if(BUSY)return;
   var r=route();
   var subject=(r==='crm-call-new')?valOf('موضوع المكالمة'):valOf('موضوع النشاط');
   if(!subject){ say('موضوع النشاط مطلوب'); unlockBtn(btn); return }
   var cust=valOf('العميل');
   if(!cust){ say('اختر العميل — النشاط لازم يتربط بعميل'); unlockBtn(btn); return }
   var TYPES=['مكالمة','اجتماع','بريد','زيارة','مهمة'];
   var typ=valOf('النوع');
   if(TYPES.indexOf(typ)<0)typ='مكالمة';
   var args={p_id:null,p_activity_type:typ,
    p_subject:subject,p_lead_id:null,p_opportunity_id:null,
    p_customer_id:cust,
    p_due_date:isoOf('التاريخ'),p_status:'مفتوح',
    p_outcome:(valOf('النتيجة')||null)};
   BUSY=true;
   SB.rpc('rpc_crm_activity_save',args).then(function(res){
    BUSY=false; unlockBtn(btn);
    var o=Array.isArray(res)?res[0]:(res||{});
    if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
    say('اتسجل النشاط');
   }).catch(function(e){ BUSY=false; unlockBtn(btn); say('مقدرناش نحفظ: '+errText(e)) });
  }catch(e){ BUSY=false }
 }
 function tick(){ try{ oneOwner(); }catch(e){try{window.__swallow&&window.__swallow('L24223',e)}catch(_){}} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v642){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(tick,260);setTimeout(tick,950);setTimeout(tick,1600);return r};
  try{_o.__v642=1}catch(e){try{window.__swallow&&window.__swallow('L24227',e)}catch(_){}}
 }
 setInterval(tick,800); tick();
})();

;

/* v643: طريقة الدفع — شروط الدالة: نقدى لازم خزنة، وغير النقدى لازم حساب فرعي (مش مجموعة) */
(function(){
 if(window.__v643)return; window.__v643=1;
 var ACCS=null, BUSY=false;
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L24240',e)}catch(_){}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function errText(e){if(!e)return 'خطأ غير معروف';var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):String(e)}
 function unlockBtn(b){ if(!b)return; try{b.disabled=false;b.__locked=false;b.removeAttribute('aria-busy')}catch(e){try{window.__swallow&&window.__swallow('L24244',e)}catch(_){}} }
 function leaves(){
  if(!window.SB)return;
  if(ACCS)return;
  window.SB.rpc('rpc_accounts_tree',{p_search:null,p_include_zero:true,p_as_of:null}).then(function(r){
   ACCS=rowsOf(r).filter(function(a){return !(a.isGroup||Number(a.childrenCount)>0)});
   var sel=document.getElementById('pmAcct');
   if(sel&&ACCS.length){
    sel.innerHTML='<option value="">بدون</option>'+ACCS.map(function(a){return '<option value="'+esc(a.id)+'">'+esc((a.code||'')+' — '+(a.name||''))+'</option>'}).join('');
   }
  }).catch(function(){ACCS=[]});
 }
 function save(btn){
  try{
   if(BUSY)return;
   var err=document.getElementById('pmErr');
   if(err)err.textContent='';
   var name=String((document.getElementById('pmName')||{}).value||'').trim();
   var kind=String((document.getElementById('pmKind')||{}).value||'').trim();
   var tre=String((document.getElementById('pmTrea')||{}).value||'').trim();
   var acc=String((document.getElementById('pmAcct')||{}).value||'').trim();
   if(!name){ if(err)err.textContent='الاسم مطلوب'; unlockBtn(btn); return }
   if(kind==='نقدى'&&!tre){ if(err)err.textContent='طريقة الدفع «نقدى» لازم تكون مربوطة بخزنة'; unlockBtn(btn); return }
   if(kind!=='نقدى'&&!acc){ if(err)err.textContent='طريقة الدفع «'+kind+'» لازم تكون مربوطة بحساب فرعي من دليل الحسابات'; unlockBtn(btn); return }
   var args={p_id:null,p_name:name,p_kind:kind,
    p_account_id:(kind==='نقدى'?null:acc),
    p_treasury_account_id:(kind==='نقدى'?tre:null),
    p_active:true,p_sort_order:0};
   BUSY=true;
   window.SB.rpc('rpc_payment_method_save',args).then(function(r){
    BUSY=false; unlockBtn(btn);
    var o=Array.isArray(r)?r[0]:(r||{});
    if(o&&o.ok===false){ if(err)err.textContent='القاعدة رفضت: '+String(o.message||o.error||'مرفوض'); return }
    say('اتحفظت طريقة الدفع');
    try{window.openRoute('payment-method')}catch(e){try{window.__swallow&&window.__swallow('L24278',e)}catch(_){}}
   }).catch(function(e){ BUSY=false; unlockBtn(btn); if(err)err.textContent='مقدرناش نحفظ: '+errText(e) });
  }catch(e){ BUSY=false }
 }
 document.addEventListener('click',function(e){
  try{
   var t=e.target; if(!t||!t.closest)return;
   var b=t.closest('#pmSave');
   if(!b)return;
   e.preventDefault(); e.stopImmediatePropagation();
   save(b);
  }catch(x){try{window.__swallow&&window.__swallow('L24289',x)}catch(_){}}
 },true);
 function tick(){ try{ if(route()==='payment-method') leaves() }catch(e){try{window.__swallow&&window.__swallow('L24291',e)}catch(_){}} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v643){
  window.openRoute=function(){/* v1038: مجدولش safeTick غير لما المسار يتغير فعلا */var _pr=window.__rtSeen1038;var r=_o.apply(this,arguments);var _nw=String((typeof ROUTE!=='undefined'&&ROUTE)||'');if(_nw!==_pr){window.__rtSeen1038=_nw;setTimeout(safeTick,220)}return r};
  try{_o.__v643=1}catch(e){try{window.__swallow&&window.__swallow('L24295',e)}catch(_){}}
 }
  /* v1028: اتشال الـsetInterval — كان بيعيد رسم الشاشة كل 900ms ويضيّع الفوكس وهو المستخدم بيكتب. */
  function safeTick(){ if(window.__isTyping&&window.__isTyping())return; tick() }
  /* v1213: نعرّض الـtick عشان أى إعادة دخول لنفس الشاشة تعيد الحقن */
  try{ if(!window.__v632tick)window.__v632tick=safeTick }catch(e){}
/* v1484: نسخ ميتة من تعريض الدالة اتشالت. */
  safeTick();
})();

;

/* v644: شيل «اتجاه المكالمة» (مش بيتحفظ) · قايمة حساب طريقة الدفع: حسابات فرعية بس */
(function(){
 if(window.__v644)return; window.__v644=1;
 var LEAF=null;
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function scr(){return document.getElementById('screen')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}

 /* ١) اتجاه المكالمة: اختيار مش بيتحفظ -> يتشال */
 function dropDirection(){
  try{
   if(route()!=='crm-call-new')return;
   var s=scr(); if(!s)return;
   var fs=s.querySelectorAll('.field2');
   for(var i=0;i<fs.length;i++){
    var lb=fs[i].querySelector('label');
    if(!lb||String(lb.textContent||'').replace(/\*/g,'').trim()!=='النوع')continue;
    var sel=fs[i].querySelector('select'); if(!sel)continue;
    var opts=[].slice.call(sel.options).map(function(o){return String(o.textContent||'').trim()});
    if(opts.indexOf('صادرة')>=0&&opts.indexOf('واردة')>=0){
     try{ fs[i].parentNode.removeChild(fs[i]) }catch(e){ fs[i].style.display='none' }
    }
   }
  }catch(e){try{window.__swallow&&window.__swallow('L24326',e)}catch(_){}}
 }
 /* ٢) قايمة الحساب: حسابات فرعية بس — الفلترة بعد أي إعادة تعبئة */
 function leafIds(cb){
  if(LEAF)return cb(LEAF);
  if(!window.SB)return;
  window.SB.rpc('rpc_accounts_tree',{p_search:null,p_include_zero:true,p_as_of:null}).then(function(r){
   LEAF={};
   rowsOf(r).forEach(function(a){ if(!(a.isGroup||Number(a.childrenCount)>0)&&a.id)LEAF[String(a.id)]=1 });
   cb(LEAF);
  }).catch(function(){LEAF={};cb(LEAF)});
 }
 function filterAcct(){
  try{
   if(route()!=='payment-method')return;
   var sel=document.getElementById('pmAcct'); if(!sel)return;
   leafIds(function(ids){
    if(!Object.keys(ids).length)return;
    var opts=[].slice.call(sel.options);
    var removed=0;
    opts.forEach(function(o){
     if(o.value&&!ids[String(o.value)]){ try{o.parentNode.removeChild(o);removed++}catch(e){try{window.__swallow&&window.__swallow('L24347',e)}catch(_){}} }
    });
    if(removed){
     var n=document.getElementById('pmAcctNote');
     if(!n){
      var b=sel.closest('.field2')||sel.parentNode;
      var d=document.createElement('small'); d.id='pmAcctNote'; d.className='mut';
      d.textContent='بتظهر الحسابات الفرعية بس — الحساب الرئيسي (مجموعة) مش ينفع تتربط بطريقة دفع.';
      if(b)b.appendChild(d);
     }
    }
   });
  }catch(e){try{window.__swallow&&window.__swallow('L24359',e)}catch(_){}}
 }
 function watchAcct(){
  try{
   if(route()!=='payment-method')return;
   var sel=document.getElementById('pmAcct');
   if(!sel||sel.getAttribute('data-v644')==='1')return;
   sel.setAttribute('data-v644','1');
   try{ new MutationObserver(function(){ filterAcct() }).observe(sel,{childList:true}) }catch(e){try{window.__swallow&&window.__swallow('L24367',e)}catch(_){}}
  }catch(e){try{window.__swallow&&window.__swallow('L24368',e)}catch(_){}}
 }
 function tick(){ try{ dropDirection(); watchAcct(); filterAcct(); }catch(e){try{window.__swallow&&window.__swallow('L24370',e)}catch(_){}} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v644){
  window.openRoute=function(){/* v1038: مجدولش safeTick غير لما المسار يتغير فعلا */var _pr=window.__rtSeen1038;var r=_o.apply(this,arguments);var _nw=String((typeof ROUTE!=='undefined'&&ROUTE)||'');if(_nw!==_pr){window.__rtSeen1038=_nw;setTimeout(safeTick,220)}return r};
  try{_o.__v644=1}catch(e){try{window.__swallow&&window.__swallow('L24374',e)}catch(_){}}
 }
  /* v1028: اتشال الـsetInterval — كان بيعيد رسم الشاشة كل 900ms ويضيّع الفوكس وهو المستخدم بيكتب. */
  function safeTick(){ if(window.__isTyping&&window.__isTyping())return; tick() }
  /* v1213: نعرّض الـtick عشان أى إعادة دخول لنفس الشاشة تعيد الحقن */
  try{ if(!window.__v632tick)window.__v632tick=safeTick }catch(e){}
/* v1484: نسخ ميتة من تعريض الدالة اتشالت. */
  safeTick();
})();

;

/* v648: ٤ تاب قوالب الضرائب · ٥ rpc_company_save بالقيم الحالية · ٧ شارة غير محفوظة · ٨ إخفاء مفاتيح API · ٩ مدخل النسخ الاحتياطي */
(function(){
 if(window.__v648)return; window.__v648=1;
 var CO=null;
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L24391',e)}catch(_){}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}

 /* ===== ٤) تاب قوالب الضرائب: اقرا من rpc_tax_definitions_list ===== */
 function taxTab(){
  try{
   var s=scr(); if(!s)return;
   var box=document.getElementById('taxList');
   if(!box)return;
   if(box.getAttribute('data-v648')==='1')return;
   box.setAttribute('data-v648','1');
   if(!window.SB)return;
   SB.rpc('rpc_tax_definitions_list',{}).then(function(r){
    var rows=rowsOf(r);
    if(!rows.length){ box.innerHTML='<div class="mut" style="padding:10px">مفيش تعريفات ضرائب مسجلة.</div>'; return }
    var h='<div class="tw"><table style="width:100%"><thead><tr><th>الكود</th><th>الاسم</th><th>النسبة</th><th>النوع</th><th>الحالة</th></tr></thead><tbody>';
    rows.forEach(function(x){
     h+='<tr><td dir="ltr">'+esc(x.code||'')+'</td><td>'+esc(x.label_ar||x.name||'')+'</td><td dir="ltr">'+esc(x.rate==null?'لم يُسجَّل':x.rate)+'</td><td>'+esc(x.tax_type||'لم يُسجَّل')+'</td><td>'+esc(x.is_active===false?'لأ':'نعم')+'</td></tr>';
    });
    h+='</tbody></table></div>';
    box.innerHTML=h;
   }).catch(function(e){ box.innerHTML='<div style="color:#b91c1c;padding:10px">مقدرناش نجيب القوالب: '+esc((e&&(e.message||e.details))||'خطأ')+'</div>' });
  }catch(e){try{window.__swallow&&window.__swallow('L24414',e)}catch(_){}}
 }
 /* ===== ٩) مدخل لمواعيد النسخ الاحتياطي ===== */
 function backupEntry(){
  try{
   var s=scr(); if(!s)return;
   var acts=s.querySelector('.phead .acts');
   if(!acts)return;
   if(document.getElementById('bkEntry648'))return;
   var b=document.createElement('button');
   b.type='button'; b.className='b'; b.id='bkEntry648'; b.textContent='مواعيد النسخ الاحتياطي';
   b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); try{window.openRoute('backup-settings')}catch(e){try{window.__swallow&&window.__swallow('L24425',e)}catch(_){}} });
   acts.appendChild(b);
  }catch(e){try{window.__swallow&&window.__swallow('L24427',e)}catch(_){}}
 }
 /* ===== ٨) إخفاء مفاتيح الأسرار ===== */
 function maskSecrets(){
  try{
   var s=scr(); if(!s)return;
   var fs=s.querySelectorAll('.field2');
   for(var i=0;i<fs.length;i++){
    var lb=fs[i].querySelector('label'); if(!lb)continue;
    var t=String(lb.textContent||'');
    if(!/مفتاح\s*API|سيكرت|secret|API\s*Key/i.test(t))continue;
    var inp=fs[i].querySelector('input');
    if(inp&&inp.type!=='password'){ inp.type='password'; inp.setAttribute('autocomplete','new-password'); inp.setAttribute('data-v648','masked') }
   }
  }catch(e){try{window.__swallow&&window.__swallow('L24441',e)}catch(_){}}
 }
 /* ===== ٧) شارة «تغييرات غير محفوظة» تتشال بعد الحفظ ===== */
 function clearUnsaved(){
  try{
   var us=document.querySelectorAll('.unsaved');
   for(var i=0;i<us.length;i++){ try{ us[i].hidden=true }catch(e){ us[i].style.display='none' } }
  }catch(e){try{window.__swallow&&window.__swallow('L24448',e)}catch(_){}}
 }
 /* ===== ٥) rpc_company_save: املأ الفاضي بالقيم الحالية ===== */
 function install(){
  try{
   if(!window.SB||typeof SB.rpc!=='function')return true;
   if(window.__v648MINE&&SB.rpc===window.__v648MINE)return true;
   var orig=SB.rpc;
   var w=function(n,a){
    var nm=String(n||'');
    if(nm==='rpc_company_save'){
     var fill=function(base){
      var args={}; for(var k in (a||{}))args[k]=a[k];
      /* v685/v687: الفاضي يبقى فاضي — وممنوع نضيف مفاتيح مش موجودة في النداء أصلًا */
      for(var k2 in base){ if(Object.prototype.hasOwnProperty.call(args,k2)&&args[k2]===undefined){ args[k2]=base[k2] } }
      return args;
     };
     var go=function(base){
      var args=fill(base||{});
      return orig.call(SB,nm,args).then(function(r){ clearUnsaved(); return r });
     };
     if(CO)return go(CO);
     return orig.call(SB,'rpc_company_get',{}).then(function(c){ CO=c||{}; return go(CO) }).catch(function(){ return go({}) });
    }
    if(nm==='rpc_journal_entry_create'||nm==='rpc_tax_definition_save'){
     return orig.apply(SB,arguments).then(function(r){ clearUnsaved(); return r });
    }
    if(nm==='rpc_company_get'){
     var p=orig.apply(SB,arguments);
     try{ p.then(function(r){ CO=r||{} }) }catch(e){try{window.__swallow&&window.__swallow('L24477',e)}catch(_){}}
     return p;
    }
    return orig.apply(SB,arguments);
   };
   w.__v648=1; w.__cnt=1; w.__dd=1; w.__idem=1; w.__lg=1; w.__v629=1; w.__v630=1; w.__v634=1; w.__v646=1;
   SB.rpc=w; window.__v648MINE=w;
  }catch(e){try{window.__swallow&&window.__swallow('L24484',e)}catch(_){}}
  return true;
 }
 install(); setInterval(function(){try{install()}catch(e){try{window.__swallow&&window.__swallow('L24487',e)}catch(_){}}},1200);
 function tick(){ try{ taxTab(); maskSecrets(); if(route()==='settings-company'||route()==='settings') backupEntry(); }catch(e){try{window.__swallow&&window.__swallow('L24488',e)}catch(_){}} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v648){
  window.openRoute=function(){/* v1038: مجدولش safeTick غير لما المسار يتغير فعلا */var _pr=window.__rtSeen1038;var r=_o.apply(this,arguments);var _nw=String((typeof ROUTE!=='undefined'&&ROUTE)||'');if(_nw!==_pr){window.__rtSeen1038=_nw;setTimeout(safeTick,220)}return r};
  try{_o.__v648=1}catch(e){try{window.__swallow&&window.__swallow('L24492',e)}catch(_){}}
 }
  /* v1028: اتشال الـsetInterval — كان بيعيد رسم الشاشة كل 900ms ويضيّع الفوكس وهو المستخدم بيكتب. */
  function safeTick(){ if(window.__isTyping&&window.__isTyping())return; tick() }
  /* v1213: نعرّض الـtick عشان أى إعادة دخول لنفس الشاشة تعيد الحقن */
  try{ if(!window.__v632tick)window.__v632tick=safeTick }catch(e){}
/* v1484: نسخ ميتة من تعريض الدالة اتشالت. */
  safeTick();
 window.__v648stats=function(){return {hasCompany:!!CO}};
})();

;

/* v650: مالك واحد لحفظ الصنف · الوحدة والوحدة البديلة في نفس النداء · الرد بنصه · مفيش اعتراض عام */
(function(){
 if(window.__v650)return; window.__v650=1; window.__itemOwner650=1;
 function route(){try{return String(ROUTE||'')}catch(e){try{console.warn('[v650] route',e)}catch(x){try{window.__swallow&&window.__swallow('L24507',x)}catch(_){}};return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{console.warn('[v650] toast',e)}catch(x){try{window.__swallow&&window.__swallow('L24509',x)}catch(_){}}}}
 function warn(m){say(m);try{console.warn('[v650] '+m)}catch(e){try{window.__swallow&&window.__swallow('L24510',e)}catch(_){}}}
 function errText(e){if(!e)return 'خطأ غير معروف';var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):String(e)}
 function boxOf(lbl){
  var s=scr(); if(!s)return null;
  var fs=s.querySelectorAll('.field2');
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label'); if(!lb)continue;
   if(String(lb.textContent||'').replace(/[*:]/g,'').trim()===lbl)return fs[i];
  }
  return null;
 }
 function valOf(lbl){var b=boxOf(lbl);if(!b)return '';var el=b.querySelector('input,select,textarea');return el?String(el.value||'').trim():''}
 function num(v){var n=Number(String(v==null?'':v).replace(/,/g,''));return isFinite(n)?n:null}
 function bar(msg,ok){
  try{
   var s=scr(); if(!s)return;
   var old=document.getElementById('v650bar'); if(old)old.remove();
   var d=document.createElement('div'); d.id='v650bar'; d.className='note';
   d.style.cssText='margin:0 0 12px;background:'+(ok?'#f0fdf4':'#fef2f2')+';border-color:'+(ok?'#86efac':'#fca5a5')+';color:'+(ok?'#14532d':'#7f1d1d')+';font-size:13px;line-height:1.7';
   d.innerHTML='<b>'+esc(msg)+'</b>';
   s.insertBefore(d,s.firstChild);
  }catch(e){warn('مقدرناش نعرض نتيجة الحفظ على الشاشة')}
 }

 /* ===== الوحدة: اختيار حقيقي + حقول بديلة ===== */
 function unitFields(){
  try{
   var s=scr(); if(!s)return;
   var ub=boxOf('الوحدة');
   if(ub&&!ub.__v650u){
    ub.__v650u=1;
    var sel=ub.querySelector('select');
    if(sel){var opts=['قطعة','دستة','كرتونة','كيس','زجاجة'];
     sel.innerHTML=opts.map(function(o){return '<option value="'+o+'"'+(o==='قطعة'?' selected':'')+'>'+o+'</option>'}).join('');}
   }
   if(document.getElementById('v650Alt'))return;
   if(!ub||!ub.parentNode)return;
   var alt=document.createElement('div'); alt.className='field2'; alt.id='v650AltBox';
   alt.innerHTML='<label>الوحدة البديلة (اختياري)</label><select class="ctl" id="v650Alt"><option value="">بدون</option><option value="دستة">دستة</option><option value="كرتونة">كرتونة</option></select>';
   var fac=document.createElement('div'); fac.className='field2'; fac.id='v650FacBox';
   fac.innerHTML='<label>عدد الوحدات الأساسية في الوحدة البديلة</label><input class="ctl" id="v650Fac" inputmode="numeric" placeholder="12">';
   ub.parentNode.insertBefore(alt,ub.nextSibling);
   ub.parentNode.insertBefore(fac,alt.nextSibling);
   var a=document.getElementById('v650Alt'), f=document.getElementById('v650Fac');
   if(a&&f)a.addEventListener('change',function(){f.value=(a.value==='دستة'?'12':(a.value==='كرتونة'?'24':''))});
  }catch(e){warn('مقدرناش نضيف حقول الوحدة: '+errText(e))}
 }

 /* ===== مجموعة الأصناف من القاعدة ===== */
 function fillGroups(){
  try{
   var b=boxOf('مجموعة الأصناف'); if(!b)return;
   var el=b.querySelector('select'); if(!el||el.getAttribute('data-v650g')==='1')return;
   el.setAttribute('data-v650g','1');
   SB.rpc('rpc_item_groups_list',{p_search:null,p_type:null,p_page:1,p_size:300}).then(function(res){
    var rows=(res&&(res.rows||res.data||res.items))||[];
    el.innerHTML='<option value="">اختر...</option>';
    if(!rows.length){el.innerHTML='<option value="">مفيش مجموعات — اعملها من الإعدادات</option>';return}
    rows.forEach(function(r){
     var code=r.code||r.group_code||r.sub_category_code||r.id||'';
     var o=document.createElement('option'); o.value=code;
     o.textContent=(r.name?code+' — '+r.name:code); el.appendChild(o);
    });
   }).catch(function(e){
    el.setAttribute('data-v650g','0');
    warn('تعذّر تحميل مجموعات الأصناف: '+errText(e));
   });
  }catch(e){warn('تعذّر تحضير مجموعات الأصناف: '+errText(e))}
 }

 /* ===== الحفظ: نداء واحد ===== */
 function onSave(ev){
  try{
   if(ev){ev.preventDefault();ev.stopPropagation()}
   var b=ev&&ev.currentTarget; if(b&&b.__v650busy)return; if(b)b.__v650busy=1;
   var name=valOf('اسم الصنف'), grp=valOf('مجموعة الأصناف'), price=num(valOf('سعر البيع'));
   var desc=valOf('الوصف'), code=valOf('الكود اليدوى (٨ أرقام، اختيارى)')||valOf('الكود اليدوي (٨ أرقام، اختياري)');
   var unit=valOf('الوحدة')||'قطعة';
   var a=document.getElementById('v650Alt'), f=document.getElementById('v650Fac');
   var altSel=a?String(a.value||''):'', fac=num(f?f.value:'');
   if(!name){warn('اكتب اسم الصنف');return}
   if(!grp){warn('اختار مجموعة الأصناف');return}
   if(price==null||price<0){warn('سعر البيع لازم يكون رقم');return}
   var p_alt=null, p_fac=null;
   if(unit!=='قطعة'){p_alt=unit;p_fac=fac||(unit==='دستة'?12:(unit==='كرتونة'?24:null))}
   else if(altSel){p_alt=altSel;p_fac=fac||(altSel==='دستة'?12:(altSel==='كرتونة'?24:null))}
   if(p_alt&&!p_fac){warn('اكتب عدد الوحدات الأساسية في الوحدة البديلة (مثال: دستة = 12)');return}
   var base={p_name:name,p_sub_category_code:grp,p_base_price:price,p_image:null,p_description:desc||null,p_manual_code:code||null};
   var args={}; for(var k in base)args[k]=base[k];
   if(p_alt){args.p_unit='قطعة';args.p_alt_unit=p_alt;args.p_alt_factor=p_fac}
   if(b){b.setAttribute('data-v650','busy')}
   function done(res,noUnits){
    if(b){b.__v650busy=0;b.disabled=false;b.__locked=false;b.removeAttribute('aria-busy');b.removeAttribute('data-v650')}
    var row=Array.isArray(res)?res[0]:((res&&(res.rows&&res.rows[0]))||res||{});
    var cd=row.code||row.product_code||row.p_code||row.productCode||window.__lastProductCode||'';
    var ru=row.unit||row.uom||row.p_unit||'';
    var ra=row.alt_unit||row.p_alt_unit||'';
    var rf=row.alt_factor!=null?row.alt_factor:(row.p_alt_factor!=null?row.p_alt_factor:null);
    var want=p_alt||'';
    var msg='اتحفظ الصنف'+(cd?(' · كود المنتج '+cd):'');
    var bad='';
    if(ru||ra){
     if(ra){ msg+=' · الوحدة: '+ra+(rf?(' ('+rf+' '+ru+')'):'') }
     else  { msg+=' · الوحدة: '+ru }
     if(String(ru||'')!=='قطعة'){ bad+=' الوحدة الأساسية رجعت «'+ru+'» مش «قطعة».' }
     if(want&&String(ra)!==String(want)){ bad+=' الوحدة البديلة رجعت «'+(ra||'بدون')+'» واللي اخترته كان «'+want+'».' }
    }else{
     msg+=' · الوحدة: '+(want||'قطعة');
     bad+=' الرد مالوش أي وحدة، فمش قادرين نتأكد إن اللي اتسجل هو اللي اخترته.';
    }
    if(noUnits){ bad+=' الدالة رفضت معاملات الوحدة، فاتحفظ من غيرها — راجع الصنف من شاشة الأصناف.' }
    var flush=function(){ bar(msg+(bad?('<br><span style="font-weight:600">⚠ '+bad.trim()+'</span>'):''),!bad); say(msg) };
    if(cd&&window.__itemVariantOf){ window.__itemVariantOf(cd,function(vc){ if(vc)msg+=' · كود المتغير '+vc; flush() }) } else flush();
   }
   function fail(m){if(b){b.__v650busy=0;b.disabled=false;b.__locked=false;b.removeAttribute('aria-busy');b.removeAttribute('data-v650')}bar('مقدرناش نحفظ الصنف: '+esc(m),false);warn('مقدرناش نحفظ الصنف: '+m)}
   try{
    SB.rpc('rpc_add_product',args).then(function(r){done(r,false)}).catch(function(e){
     var m=errText(e);
     if(p_alt&&/p_unit|p_alt|parameter|PGRST202|schema cache|does not exist|function/i.test(m)){
      warn('الدالة مش بتقبل الوحدة البديلة — بحاول تاني من غيرها');
      SB.rpc('rpc_add_product',base).then(function(r){done(r,true)}).catch(function(e2){fail(errText(e2))});
      return;
     }
     fail(m);
    });
   }catch(e){fail(errText(e))}
  }catch(e){warn('خطأ في الحفظ: '+errText(e))}
 }

 /* ===== مالك واحد للزرار ===== */
 function wire(){
  try{
   if(route()!=='item-new')return;
   var s=scr(); if(!s)return;
   unitFields(); fillGroups();
   if(s.querySelector('[data-v650save]'))return;
   var b=s.querySelector('[data-act="save"]');
   if(!b)return;
   var c=document.createElement('button');
   c.type='button'; c.className=(b.className||'b p'); c.id='v650save'; c.setAttribute('data-v650save','1');
   c.innerHTML=b.innerHTML||'حفظ الصنف';
   c.addEventListener('click',onSave);
   if(b.parentNode)b.parentNode.replaceChild(c,b);
  }catch(e){warn('تعذّر تجهيز زرار الحفظ: '+errText(e))}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v650){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(wire,0);setTimeout(wire,450);setTimeout(wire,1200);return r};
  try{_o.__v650=1}catch(e){try{console.warn('[v650] flag',e)}catch(x){try{window.__swallow&&window.__swallow('L24657',x)}catch(_){}}}
 }
 document.addEventListener('change',function(e){
  try{if(e.target&&e.target.id==='v650Alt'&&route()==='item-new')unitFields()}catch(x){try{window.__swallow&&window.__swallow('L24660',x)}catch(_){}}
 },true);
 setTimeout(wire,900);
})();

;

/* v656: إنشاء مبيعات من القوايم — فاتورة · عرض سعر · أمر بيع */
(function(){
 if(window.__v656)return; window.__v656=1;
 var ITEMS=null,PICK=0;
 function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{console.warn('[v656] toast',e)}catch(x){try{window.__swallow&&window.__swallow('L24672',x)}catch(_){}}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function today(){return window.__todayLocal()}
 function nowIso(){return new Date().toISOString()}
 function pickItems(cb){
  if(ITEMS&&ITEMS.__fresh)return cb(ITEMS);
  if(PICK)return setTimeout(function(){pickItems(cb)},150);
  PICK=1;
  SB.rpc('rpc_items_for_picker',{p_search:null,p_limit:300}).then(function(r){ITEMS=rowsOf(r);try{ITEMS.__fresh=1}catch(e){try{window.__swallow&&window.__swallow('L24682',e)}catch(_){}}PICK=0;cb(ITEMS)})
   .catch(function(e){PICK=0;var m=errText(e);console.warn('[v656] items',m);say('تعذّر تحميل الأصناف: '+m);cb([])});
 }
 function overlay(title,body,onSave){
  var old=document.getElementById('v656ov'); if(old)old.remove();
  var w=document.createElement('div'); w.id='v656ov';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:9999;overflow:auto;padding:24px 12px';
  w.innerHTML='<div class="card sec" style="background:#fff;border-radius:14px;padding:18px 20px;width:min(920px,96vw)">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px"><b style="font-size:16px">'+title+'</b><button class="b g" data-x656 type="button">إغلاق</button></div>'
   +body
   +'<div class="mut" id="v656err" style="color:#dc2626;min-height:18px;margin-top:8px;font-size:12.5px"></div>'
   +'<div id="v656res"></div>'
   +'<div style="margin-top:10px"><button class="b p" id="v656save" type="button">حفظ</button></div></div>';
  document.body.appendChild(w);
  w.addEventListener('click',function(e){if(e.target===w||(e.target.closest&&e.target.closest('[data-x656]')))w.remove()});
  var b=w.querySelector('#v656save');
  if(b&&onSave)b.addEventListener('click',function(){onSave(w,b)});
  return w;
 }
 function lineRow(){
  var tr=document.createElement('tr');
  tr.innerHTML='<td><select class="ctl" data-l-item><option value="">جاري التحميل…</option></select></td>'
   +'<td><input class="ctl" data-l-qty type="number" min="0" step="1" value="1" style="width:90px"></td>'
   +'<td><input class="ctl" data-l-price type="number" min="0" step="0.01" placeholder="0.00" style="width:110px"></td>'
   +'<td><button class="b sq g" data-l-del type="button" aria-label="حذف السطر">✕</button></td>';
  return tr;
 }
 function fillRows(w){
  var box=w.querySelector('#v656lines'); if(!box)return;
  pickItems(function(list){
   [].slice.call(box.querySelectorAll('[data-l-item]')).forEach(function(sel){
    if(sel.getAttribute('data-f')==='1')return;
    sel.setAttribute('data-f','1');
    if(!list.length){sel.innerHTML='<option value="">مفيش أصناف مسجّلة</option>';return}
    sel.innerHTML='<option value="">اختر الصنف</option>'+list.map(function(x,i){
     var code=String(x.variant_code||x.code||x.product_code||'');
     var nm=String(x.name||x.product_name||x.variant_name||'');
     var pr=x.price!=null?x.price:(x.sale_price!=null?x.sale_price:'');
     return '<option value="'+esc(code)+'" data-price="'+esc(pr)+'">'+esc(code?(code+' — '+nm):nm)+'</option>';
    }).join('');
   });
  });
 }
 function collectLines(w){
  var box=w.querySelector('#v656lines'); if(!box)return {lines:[],bad:''};
  var lines=[],bad='';
  [].slice.call(box.querySelectorAll('tr')).forEach(function(tr,i){
   var sel=tr.querySelector('[data-l-item]');
   var q=Number((tr.querySelector('[data-l-qty]')||{}).value||0)||0;
   var p=Number((tr.querySelector('[data-l-price]')||{}).value||0)||0;
   if(!sel||!sel.value)return;
   if(!(q>0)){bad='السطر '+(i+1)+': الكمية لازم أكبر من صفر';return}
   if(!(p>0)){bad='السطر '+(i+1)+': السعر لازم أكبر من صفر';return}
   lines.push({variant_code:sel.value,qty:q,price:p,discount:0});
  });
  return {lines:lines,bad:bad};
 }
 function itemsTable(){
  return '<div class="tw"><table style="width:100%"><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th></th></tr></thead><tbody id="v656lines"></tbody></table></div>'
   +'<div class="acts" style="margin-top:10px"><button class="b g" id="v656add" type="button">+ سطر</button></div>';
 }
 function wireAdd(w){
  var add=w.querySelector('#v656add'),box=w.querySelector('#v656lines');
  if(add&&box)add.addEventListener('click',function(){box.appendChild(lineRow());fillRows(w)});
  w.addEventListener('click',function(e){
   var del=e.target.closest&&e.target.closest('[data-l-del]');
   if(del){var tr=del.closest('tr');var all=box?box.querySelectorAll('tr'):[];if(all.length<=1){say('محتاج سطر واحد على الأقل');return}tr.remove()}
  });
 }
 function showRes(w,ok,html){
  var r=w.querySelector('#v656res'); if(!r)return;
  r.innerHTML='<div class="note" style="margin-top:10px;background:'+(ok?'#f0fdf4':'#fef2f2')+';border-color:'+(ok?'#86efac':'#fca5a5')+';color:'+(ok?'#14532d':'#7f1d1d')+';font-size:13px;line-height:1.8">'+html+'</div>';
 }

 /* ===== عرض سعر ===== */
 function quoteForm(){
  ITEMS=null;PICK=0;
  var w=overlay('عرض سعر جديد',
   '<div class="cols" style="--n:4;margin-bottom:10px">'
   +'<div class="field2"><label>اسم الطرف *</label><input class="ctl" id="v656qn" placeholder="اسم العميل"></div>'
   +'<div class="field2"><label>الموبايل</label><input class="ctl" id="v656qp" placeholder="01xxxxxxxxx"></div>'
   +'<div class="field2"><label>تاريخ العرض</label><input class="ctl" id="v656qd" type="date" value="'+today()+'"></div>'
   +'<div class="field2"><label>صلاحية (أيام)</label><input class="ctl" id="v656qv" type="number" min="1" value="15"></div>'
   +'</div><div class="field2" style="margin-bottom:10px"><label>ملاحظات</label><input class="ctl" id="v656qnotes" placeholder="اختياري"></div>'
   +itemsTable()
   +'<div class="mut" style="font-size:11.5px;margin-top:8px">نوع العرض بيتبعت «sales» (الدالة بتحوّله لعميل جوه القاعدة).</div>',
   function(w2,btn){
    var err=w2.querySelector('#v656err'); err.textContent='';
    var nm=(w2.querySelector('#v656qn').value||'').trim();
    var ph=(w2.querySelector('#v656qp').value||'').trim();
    var dt=(w2.querySelector('#v656qd').value||today());
    var vd=Number((w2.querySelector('#v656qv').value||15))||15;
    var nt=(w2.querySelector('#v656qnotes').value||'').trim();
    if(!nm){err.textContent='اسم الطرف مطلوب';return}
    var c=collectLines(w2);
    if(c.bad){err.textContent=c.bad;return}
    if(!c.lines.length){err.textContent='ضيف سطر واحد على الأقل';return}
    btn.disabled=true;
    SB.rpc('rpc_create_quotation',{p_quotation_type:'sales',p_party_name:nm,p_party_phone:ph||null,p_items:c.lines,p_valid_days:vd,p_discount:0,p_notes:nt||null,p_currency:'EGP',p_quotation_date:dt,p_warehouse_id:null,p_supplier_id:null})
    .then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_create_quotation')}catch(_){}return}
     btn.disabled=false;
     var o=Array.isArray(res)?res[0]:(res||{});
     var no=o.doc_no||o.quotation_number||o.number||o.code||'';
     showRes(w2,true,'اتحفظ عرض السعر'+(no?(' · '+no):'')+(o.total!=null?(' · الإجمالي '+o.total):''));
     say('اتحفظ عرض السعر');
    }).catch(function(e){
     btn.disabled=false;
     var m=errText(e);
     err.textContent='القاعدة رفضت: '+m;
     showRes(w2,false,'القاعدة رفضت العرض بنصها: '+esc(m));
    });
   });
  var box=w.querySelector('#v656lines');
  if(box){box.appendChild(lineRow());fillRows(w);wireAdd(w)}
 }

 /* ===== أمر بيع ===== */
 function orderForm(){
  ITEMS=null;PICK=0;
  var w=overlay('أمر بيع جديد',
   '<div class="cols" style="--n:4;margin-bottom:10px">'
   +'<div class="field2"><label>اسم العميل *</label><input class="ctl" id="v656on" placeholder="اسم العميل"></div>'
   +'<div class="field2"><label>الموبايل</label><input class="ctl" id="v656op" placeholder="01xxxxxxxxx"></div>'
   +'<div class="field2"><label>تاريخ الأمر</label><input class="ctl" id="v656od" type="date" value="'+today()+'"></div>'
   +'<div class="field2"><label>العربون</label><input class="ctl" id="v656odep" type="number" min="0" step="0.01" value="0"></div>'
   +'</div><div class="field2" style="margin-bottom:10px"><label>ملاحظات</label><input class="ctl" id="v656onotes" placeholder="اختياري"></div>'
   +itemsTable(),
   function(w2,btn){
    var err=w2.querySelector('#v656err'); err.textContent='';
    var nm=(w2.querySelector('#v656on').value||'').trim();
    var ph=(w2.querySelector('#v656op').value||'').trim();
    var dt=(w2.querySelector('#v656od').value||today());
    var dep=Number((w2.querySelector('#v656odep').value||0))||0;
    var nt=(w2.querySelector('#v656onotes').value||'').trim();
    if(!nm){err.textContent='اسم العميل مطلوب';return}
    var c=collectLines(w2);
    if(c.bad){err.textContent=c.bad;return}
    if(!c.lines.length){err.textContent='ضيف سطر واحد على الأقل';return}
    btn.disabled=true;
    SB.rpc('rpc_sales_order_create',{p_items:c.lines,p_customer_name:nm,p_customer_phone:ph||null,p_discount:0,p_deposit_amount:dep,p_treasury_account_id:null,p_warehouse_id:null,p_notes:nt||null,p_order_date:nowIso(),p_entry_date:dt})
    .then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_sales_order_create')}catch(_){}return}
     btn.disabled=false;
     var o=Array.isArray(res)?res[0]:(res||{});
     var no=o.order_number||o.so_number||o.number||o.code||'';
     showRes(w2,true,'اتحفظ أمر البيع'+(no?(' · '+no):''));
     say('اتحفظ أمر البيع');
    }).catch(function(e){
     btn.disabled=false;
     var m=errText(e);
     err.textContent='القاعدة رفضت: '+m;
     showRes(w2,false,'القاعدة رفضت الأمر بنصها: '+esc(m));
    });
   });
  var box=w.querySelector('#v656lines');
  if(box){box.appendChild(lineRow());fillRows(w);wireAdd(w)}
 }

 function hookLists(){
  try{
   if(typeof LISTS!=='object'||!LISTS)return;
   if(LISTS['invoices']&&!LISTS['invoices'].onAdd){
    LISTS['invoices'].onAdd=function(){ if(typeof window.__openInvoiceForm==='function'){window.__openInvoiceForm();return} say('فورم الفاتورة مش محمّل') };
   }
   if(LISTS['quotations']&&!LISTS['quotations'].onAdd)LISTS['quotations'].onAdd=quoteForm;
   if(LISTS['orders']&&!LISTS['orders'].onAdd)LISTS['orders'].onAdd=orderForm;
  }catch(e){console.warn('[v656] hookLists',e)}
 }
 hookLists(); setTimeout(hookLists,600); setTimeout(hookLists,1800);
 window.__v656quote=quoteForm; window.__v656order=orderForm;
})();

;

/* v657: سايدبار بينقل فعلًا (نقاط البيع وغيرها) — العناوين الفرعية كانت data-todo ميتة */
(function(){
 if(window.__v657)return; window.__v657=1;
 var EX={'نقاط البيع':'pos-screen','شاشة البيع':'pos-screen','فتح نقطة البيع':'pos-opening','إقفال نقطة البيع':'pos-closing','فواتير نقاط البيع':'pos-invoices','إعدادات نقاط البيع':'pos-config'};
 function clean(t){return String(t==null?'':t).replace(/\*/g,'').replace(/قريبًا/g,'').replace(/\s+/g,' ').trim()}
 function resolve(label){
  var l=clean(label);
  if(!l)return null;
  if(EX[l])return EX[l];
  try{if(window.MENU_ROUTES&&MENU_ROUTES[l])return MENU_ROUTES[l]}catch(e){console.warn('[v657] MENU_ROUTES',e)}
  try{if(window.BUY_ROUTES&&BUY_ROUTES[l])return BUY_ROUTES[l]}catch(e){console.warn('[v657] BUY_ROUTES',e)}
  try{
   if(typeof ROUTES2==='object'&&ROUTES2){
    for(var sec in ROUTES2){var m=ROUTES2[sec];if(m&&m[l])return m[l]}
   }
  }catch(e){console.warn('[v657] ROUTES2',e)}
  return null;
 }
 document.addEventListener('click',function(e){
  try{
   var t=e.target; if(!t||!t.closest)return;
   var b=t.closest('#nav .sub button');
   if(!b)return;
   var r=resolve(b.textContent);
   if(!r)return;
   e.preventDefault(); e.stopPropagation();
   try{window.openRoute(r)}catch(err){console.warn('[v657] openRoute',err)}
  }catch(x){console.warn('[v657] nav click',x)}
 },true);
 window.__v657resolve=resolve;
})();

;

/* v658: تصدير من قائمة «المزيد» · الحسابات البنكية والخزائن من القاعدة بدل صفر ثابت */
(function(){
 if(window.__v658)return; window.__v658=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{console.warn('[v658] toast',e)}catch(x){try{window.__swallow&&window.__swallow('L24894',x)}catch(_){}}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function pick(o,keys){for(var i=0;i<keys.length;i++){var k=keys[i];if(o&&o[k]!=null&&String(o[k]).trim()!=='')return o[k]}return null}

 document.addEventListener('click',function(e){
  try{
   var b=e.target&&e.target.closest?e.target.closest('[data-more]'):null;
   if(!b)return;
   var kind=b.getAttribute('data-more');
   if(kind==='export'){
    e.preventDefault(); e.stopPropagation();
    var act=document.querySelector('#screen [data-act="export"]');
    if(act){act.click();return}
    say('التصدير من زرار «تصدير» في القايمة');
    return;
   }
   if(kind==='import'){e.preventDefault();e.stopPropagation();say('الاستيراد من شاشة «استيراد» المرتبطة بالقايمة');return}
   if(kind==='save'){e.preventDefault();e.stopPropagation();say('حفظ الفلاتر مش مدعوم — الفلاتر مش بتتحفظ على الخادم لسه');return}
  }catch(x){console.warn('[v658] more',x)}
 },true);

 var BANK=null,LOADING=0;
 function renderBank(){
  try{
   /* v1510: BANK كانت كاش على مستوى الموديول — خزنة جديدة كانت تتعمل والقايمة تفضل قديمة (2 بدل 3). */
   if(typeof ROUTE==='undefined'||ROUTE!=='bank-accounts')return;
   var s=document.getElementById('screen'); if(!s)return;
   var box=document.getElementById('v658bank');
   if(!box){
    box=document.createElement('div'); box.id='v658bank'; box.className='card sec';
    box.style.cssText='margin-top:12px';
    box.innerHTML='<div class="top"><h4>أرصدة الخزائن والبنوك (من القاعدة)</h4><small class="mut" id="v658bankCnt">بيتم التحميل…</small></div><div id="v658bankBody" class="mut" style="padding:8px">…</div>';
    s.appendChild(box);
   }
   if(BANK){paintBank();return}
   if(LOADING)return;
   LOADING=1;
   SB.rpc('rpc_treasury_accounts_list',{}).then(function(r){BANK=rowsOf(r);LOADING=0;paintBank()})
    .catch(function(e){LOADING=0;var m=errText(e);console.warn('[v658] treasuries',m);
     var b=document.getElementById('v658bankBody'); var c=document.getElementById('v658bankCnt');
     if(c)c.textContent='تعذّر التحميل'; if(b)b.innerHTML='<span style="color:#b91c1c">مقدرناش نجيب الخزائن: '+esc(m)+'</span>';});
  }catch(e){console.warn('[v658] renderBank',e)}
 }
 function paintBank(){
  try{
   var b=document.getElementById('v658bankBody'), c=document.getElementById('v658bankCnt');
   if(!b)return;
   var list=BANK||[];
   if(c)c.textContent=list.length+' حساب';
   if(!list.length){b.innerHTML='<span class="mut">مفيش خزائن أو حسابات بنكية مسجّلة في القاعدة.</span>';return}
   var head='<div class="tw"><table style="width:100%"><thead><tr><th>الاسم</th><th>النوع</th><th>الرصيد</th></tr></thead><tbody>';
   var body=list.map(function(x){
    var nm=pick(x,['name','account_name','treasury_name','title'])||'لم يُسجَّل';
    var tp=pick(x,['kind','type','account_type','treasury_type'])||'';
    var bal=pick(x,['balance','current_balance','opening_balance']);
    return '<tr><td>'+esc(nm)+'</td><td>'+esc(tp||'—')+'</td><td dir="ltr">'+(bal==null?'لم يُسجَّل':esc(bal))+'</td></tr>';
   }).join('');
   b.innerHTML=head+body+'</tbody></table></div>';
  }catch(e){console.warn('[v658] paintBank',e)}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v658){
  window.openRoute=function(){var r=_o.apply(this,arguments);
   /* v1510: كل دخول للشاشة بيقرا من القاعدة من جديد — مفيش قايمة مخزّنة */
   try{ if(String(r||'')==='bank-accounts') BANK=null }catch(e){}
   setTimeout(renderBank,0);setTimeout(renderBank,600);return r};
  try{_o.__v658=1}catch(e){console.warn('[v658] flag',e)}
 }
 /* v1510: بعد إنشاء خزنة — الكاش يتفضّى فالقايمة الجديدة تبان فوراً */
 try{ window.__treasReload=function(){ BANK=null; try{ renderBank() }catch(e){} } }catch(e){}
 setTimeout(renderBank,1000);
})();

;

/* v655: حقل الطرف في سطر القيد — الحساب اللى عليه party_required، والقيمة في نفس بايلود السطر */
(function(){
 if(window.__v655)return; window.__v655=1;
 var CUS=null,SUP=null,PAR=null,LOADING=0,MO=null;
 function route(){try{return String(ROUTE||'')}catch(e){try{console.warn('[v655] route',e)}catch(x){try{window.__swallow&&window.__swallow('L24970',x)}catch(_){}};return ''}}
 function scr(){return document.getElementById('screen')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{console.warn('[v655] toast',e)}catch(x){try{window.__swallow&&window.__swallow('L24972',x)}catch(_){}}}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 /* v829: نوع الطرف مقفول من الحساب (accounts.party_kind عن طريق rpc_accounts_tree). مفيش خريطة كود ومفيش اختيار مفتوح. */
 function metaOf(sel){ try{ var M=window.__acctMeta||{}; var id=sel&&sel.value?String(sel.value):''; return id?(M[id]||null):null }catch(e){return null} }
 function kindLabel(t){ return t==='customer'?'العميل':(t==='supplier'?'المورد':(t==='partner'?'الشريك':'الطرف')) }
 function codeOf(sel){
  try{
   var o=sel&&sel.options?sel.options[sel.selectedIndex]:null;
   if(!o||!sel.value)return '';
   var t=String(o.textContent||'').trim();
   var m=t.match(/^(\d+(?:\.\d+)*)/);
   return m?m[1]:'';
  }catch(e){return ''}
 }
 function label(t){return t==='customer'?'عميل':'مورد'}
 function ensure(type,cb){
  var cache=(type==='customer')?CUS:(type==='supplier'?SUP:PAR);
  var rpcName=(type==='customer')?'rpc_customers_list':(type==='supplier'?'rpc_suppliers_list':'rpc_partners_list');
  if(cache)return cb(cache,null);
  if(LOADING)return setTimeout(function(){ensure(type,cb)},150);
  LOADING=1;
  var args=(type==='partner')?{p_search:null,p_page:1,p_size:200}:{p_search:null,p_page:1,p_size:300};
  SB.rpc(rpcName,args).then(function(r){
   var list=rowsOf(r);
   if(type==='customer')CUS=list; else if(type==='supplier')SUP=list; else PAR=list;
   LOADING=0; cb(list,null);
  }).catch(function(e){
   LOADING=0;
   var m=String((e&&(e.message||e.details))||e);
   console.warn('[v655] '+rpcName,m);
   cb([], 'تعذّر تحميل '+kindLabel(type)+': '+m.slice(0,80));
  });
 }
 function headCell(table){
  try{
   var tr=table.querySelector('thead tr'); if(!tr)return;
   var th=tr.querySelector('[data-v655th]');
   if(!th){ th=document.createElement('th'); th.setAttribute('data-v655th','1'); th.textContent='الطرف'; tr.appendChild(th); }
   var any=[].slice.call(table.querySelectorAll('tbody tr')).some(function(r){
    try{ return (r.getAttribute('data-v655pt')||'')!=='' || !!r.querySelector('[data-v655sel]') || !!r.querySelector('[data-v655nokind]') }catch(e){ return false }
   });
   th.style.display=any?'':'none';
  }catch(e){console.warn('[v655] head',e)}
 }
 function cellOf(tr){
  var td=tr.querySelector('[data-v655td]');
  if(td)return td;
  td=document.createElement('td'); td.setAttribute('data-v655td','1'); td.style.minWidth='160px';
  tr.appendChild(td); return td;
 }
 function syncRow(tr){
  try{
   var sel=tr.querySelector('select[data-acc]')||tr.querySelector('select');
   if(!sel)return;
   var m=metaOf(sel), td=cellOf(tr);
   var need=!!(m&&m.partyRequired);
   if(!need){
    if(tr.getAttribute('data-v655pt')||tr.getAttribute('data-v655pid')){ tr.removeAttribute('data-v655pt'); tr.removeAttribute('data-v655pid'); }
    if(td.getAttribute('data-v655none')!=='1'){
     td.setAttribute('data-v655none','1');
     td.innerHTML='<span class="mut" style="font-size:12px">—</span>';
    }
    return;
   }
   var kind=String(m.partyKind||'');
   if(!kind){
    if(tr.getAttribute('data-v655pt')||tr.getAttribute('data-v655pid')){ tr.removeAttribute('data-v655pt'); tr.removeAttribute('data-v655pid'); }
    if(td.getAttribute('data-v655nokind')!=='1'){
     td.setAttribute('data-v655nokind','1'); td.removeAttribute('data-v655none'); td.removeAttribute('data-v655acc');
     td.innerHTML='<span class="mut" style="font-size:12px;color:#9a3412" title="نوع الطرف مش متحدد للحساب ده — يتحدد من دليل الحسابات الأول">نوع الطرف مش متحدد</span>';
    }
    return;
   }
   if(td.getAttribute('data-v655nokind')==='1'){ td.removeAttribute('data-v655nokind'); td.innerHTML=''; }
   if(td.getAttribute('data-v655none')==='1')td.removeAttribute('data-v655none');
   if(td.getAttribute('data-v655acc')===String(sel.value)&&td.querySelector('[data-v655sel]'))return;
   td.setAttribute('data-v655acc',String(sel.value));
   tr.setAttribute('data-v655pt',kind);
   tr.removeAttribute('data-v655pid');
   td.innerHTML='<div style="display:flex;gap:6px;align-items:center">'+
    '<span class="mut" style="font-size:12px;white-space:nowrap">'+esc(kindLabel(kind))+'</span>'+
    '<select class="ctl" data-v655sel="1" style="min-width:160px" disabled><option value="">بيتم التحميل…</option></select>'+
   '</div>';
   fillParty(tr,kind);
  }catch(e){console.warn('[v655] syncRow',e)}
 }
 function fillParty(tr,kind){
  try{
   var td=tr.querySelector('[data-v655td]'); if(!td)return;
   var s2=td.querySelector('[data-v655sel]'); if(!s2)return;
   s2.disabled=true; s2.innerHTML='<option value="">بيتم التحميل…</option>';
   ensure(kind,function(list,err){
    if(!s2||!s2.isConnected)return;
    if(err){ s2.innerHTML='<option value="">'+esc(err)+'</option>'; return; }
    s2.disabled=false;
    s2.innerHTML='<option value="">اختر '+kindLabel(kind)+'…</option>'+list.map(function(x){
     var id=String(x.id||x.customer_id||x.supplier_id||x.partner_id||'');
     var nm=String(x.name||x.customer_name||x.supplier_name||x.partner_name||x.phone||id);
     return id?'<option value="'+esc(id)+'">'+esc(nm)+'</option>':'';
    }).join('');
    var pid=tr.getAttribute('data-v655pid'); if(pid)s2.value=pid;
   });
  }catch(e){console.warn('[v655] fillParty',e)}
 }
 var MUTING=0;
 function scan(){
  MUTING=1;
  try{ setTimeout(function(){MUTING=0},0); if(route()!=='journal-new')return;
   var s=scr(); if(!s)return;
   var table=s.querySelector('table'); if(!table)return;
   [].slice.call(table.querySelectorAll('tbody tr')).forEach(syncRow);
   headCell(table);
  }catch(e){console.warn('[v655] scan',e)}
 }
 function watchTable(){
  try{
   if(route()!=='journal-new'){ if(MO){MO.disconnect();MO=null} return }
   var s=scr(); if(!s)return;
   var table=s.querySelector('table');
   if(!table){ if(MO){MO.disconnect();MO=null} return }
   if(MO&&MO.__t===table)return;
   if(MO)MO.disconnect();
   MO=new MutationObserver(function(){ if(MUTING)return; scan(); });
   MO.__t=table;
   MO.observe(table,{childList:true,subtree:true});
   scan();
  }catch(e){console.warn('[v655] watch',e)}
 }
 document.addEventListener('change',function(e){
  try{
   var t=e.target; if(!t||!t.closest)return;
   if(route()!=='journal-new')return;
   if(t.hasAttribute&&t.hasAttribute('data-v655sel')){
    var tr=t.closest('tr'); if(tr){ if(t.value)tr.setAttribute('data-v655pid',String(t.value)); else tr.removeAttribute('data-v655pid') }
    return;
   }
   if(t.tagName==='SELECT'){ var tr2=t.closest('tr'); if(tr2)syncRow(tr2) }
  }catch(x){console.warn('[v655] change',x)}
 },true);
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v655){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(watchTable,0);setTimeout(watchTable,500);setTimeout(watchTable,1300);return r};
  try{_o.__v655=1}catch(e){console.warn('[v655] flag',e)}
 }
 setTimeout(watchTable,900);
})();

;

/* v661: قياس لوحة التحكم — أرقام بس، صفر تغيير سلوك. __dashPerf() بيرجّع كل نداء ومدته وزمن أول وآخر رسم. */
(function(){
 if(window.__v661)return; window.__v661=1;
 var LOG=[], NAV=null, MO=null, SEQ=0;
 function now(){return (window.performance&&performance.now)?performance.now():Date.now()}
 function routeName(){try{return String(ROUTE||'')}catch(e){return ''}}
 function rec(name,ms,st){
  var e={n:SEQ++,name:String(name||''),ms:Math.round(ms),st:st,route:routeName()};
  LOG.push(e);
  if(LOG.length>400)LOG.shift();
  if(NAV&&!NAV.closed){
   NAV.calls.push({name:e.name,ms:e.ms,st:st});
   if(e.st!=='pending'){NAV.pending--; if(NAV.pending<=0){NAV.pending=0; if(!NAV.lastCallEnd)NAV.lastCallEnd=Math.round(now())}}
  }
 }
 function wrapFn(obj,key,label){
  try{
   if(!obj||typeof obj[key]!=='function')return;
   if(obj[key].__p661)return;
   var o=obj[key];
   var w=function(){
    var nm=(key==='call')?String(arguments[0]||'').replace('/rest/v1/rpc/',''):String(arguments[0]||'');
    var t0=now(); var p;
    if(NAV&&!NAV.closed)NAV.pending++;
    try{p=o.apply(obj,arguments)}catch(e){rec(nm,now()-t0,'throw');throw e}
    if(p&&typeof p.then==='function'){p.then(function(r){rec(nm,now()-t0,'ok');return r},function(e){rec(nm,now()-t0,'err');throw e})}
    else rec(nm,now()-t0,'sync');
    return p;
   };
   w.__p661=1; w.__label=label;
   obj[key]=w;
  }catch(e){console.warn('[v661] wrap '+key,e)}
 }
 function patch(){ wrapFn(window.SB,'rpc','rpc'); wrapFn(window.SB,'call','call') }

 function startNav(){
  var t0=now();
  NAV={start:Math.round(t0),calls:[],pending:0,firstPaint:null,lastPaint:null,lastCallEnd:null,mut:0,closed:false,route:routeName()};
  try{
   if(MO)MO.disconnect();
   var host=document.getElementById('screen');
   if(host){
    MO=new MutationObserver(function(){
     if(!NAV||NAV.closed)return;
     NAV.mut++; NAV.lastPaint=Math.round(now());
    });
    MO.observe(host,{childList:true,subtree:true});
   }
  }catch(e){console.warn('[v661] observe',e)}
  try{requestAnimationFrame(function(){ if(NAV&&!NAV.closed)NAV.firstPaint=Math.round(now()) })}catch(e){console.warn('[v661] raf',e)}
  setTimeout(function(){
   if(!NAV||NAV.closed)return;
   NAV.closed=true;
   if(!NAV.lastPaint)NAV.lastPaint=Math.round(now());
   try{
    var rows=NAV.calls.map(function(c){return {rpc:c.name,ms:c.ms,st:c.st}});
    console.log('[v661] نداءات لوحة التحكم: '+NAV.calls.length+' · من الفتح لآخر نداء: '+(NAV.lastCallEnd?(NAV.lastCallEnd-NAV.start):'—')+' مللي · أول رسم: '+(NAV.firstPaint?(NAV.firstPaint-NAV.start):'—')+' · آخر رسم: '+(NAV.lastPaint-NAV.start)+' مللي · تعديلات DOM: '+NAV.mut);
    if(console.table&&rows.length)console.table(rows);
   }catch(e){console.warn('[v661] log',e)}
  },7000);
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__p661){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   var rr=String(r||'');
   if(rr==='dashboard'||rr==='home'||rr==='overview'){ patch(); startNav() }
   return ret;
  };
  window.openRoute.__p661=1;
 }
 patch();
 setTimeout(patch,1200);
 setTimeout(patch,3000);
 window.__dashPerf=function(){
  var n=NAV;
  if(!n)return {note:'افتح لوحة التحكم الأول (openRoute(\'dashboard\')) — القياس بيتسجل من لحظة الفتح'};
  return {
   route:n.route, start:n.start,
   msToLastCall:n.lastCallEnd?(n.lastCallEnd-n.start):null,
   msToFirstPaint:n.firstPaint?(n.firstPaint-n.start):null,
   msToLastPaint:n.lastPaint?(n.lastPaint-n.start):null,
   domMutations:n.mut,
   calls:n.calls.slice()
  };
 };
 window.__dashPerfAll=function(){return LOG.slice()};
 window.__dashPerfReset=function(){LOG=[];NAV=null;return true};
})();

;

/* v661: قياس لوحة التحكم — أرقام بس، صفر تغيير سلوك. __dashPerf() بيرجّع كل نداء ومدته وزمن أول وآخر رسم. */
(function(){
 if(window.__v662init)return; window.__v662init=1; /* v662: نفس القياس + مراقبة #home كمان */
 var LOG=[], NAV=null, MO=null, SEQ=0;
 function now(){return (window.performance&&performance.now)?performance.now():Date.now()}
 function routeName(){try{return String(ROUTE||'')}catch(e){return ''}}
 function rec(name,ms,st){
  var e={n:SEQ++,name:String(name||''),ms:Math.round(ms),st:st,route:routeName()};
  LOG.push(e);
  if(LOG.length>400)LOG.shift();
  if(NAV&&!NAV.closed){
   NAV.calls.push({name:e.name,ms:e.ms,st:st});
   if(e.st!=='pending'){NAV.pending--; if(NAV.pending<=0){NAV.pending=0; if(!NAV.lastCallEnd)NAV.lastCallEnd=Math.round(now())}}
  }
 }
 function wrapFn(obj,key,label){
  try{
   if(!obj||typeof obj[key]!=='function')return;
   if(obj[key].__p661)return;
   var o=obj[key];
   var w=function(){
    var nm=(key==='call')?String(arguments[0]||'').replace('/rest/v1/rpc/',''):String(arguments[0]||'');
    var t0=now(); var p;
    if(NAV&&!NAV.closed)NAV.pending++;
    try{p=o.apply(obj,arguments)}catch(e){rec(nm,now()-t0,'throw');throw e}
    if(p&&typeof p.then==='function'){p.then(function(r){rec(nm,now()-t0,'ok');return r},function(e){rec(nm,now()-t0,'err');throw e})}
    else rec(nm,now()-t0,'sync');
    return p;
   };
   w.__p661=1; w.__label=label;
   obj[key]=w;
  }catch(e){console.warn('[v661] wrap '+key,e)}
 }
 function patch(){ wrapFn(window.SB,'rpc','rpc'); wrapFn(window.SB,'call','call') }

 function startNav(){
  var t0=now();
  NAV={start:Math.round(t0),calls:[],pending:0,firstPaint:null,lastPaint:null,lastCallEnd:null,mut:0,closed:false,route:routeName()};
  try{
   if(MO)MO.disconnect();
   MO=new MutationObserver(function(){
    if(!NAV||NAV.closed)return;
    NAV.mut++; NAV.lastPaint=Math.round(now());
   });
   var hosts=[document.getElementById('home'),document.getElementById('screen')];
   for(var hi=0;hi<hosts.length;hi++){ if(hosts[hi])MO.observe(hosts[hi],{childList:true,subtree:true}) }
  }catch(e){console.warn('[v661] observe',e)}
  try{requestAnimationFrame(function(){ if(NAV&&!NAV.closed)NAV.firstPaint=Math.round(now()) })}catch(e){console.warn('[v661] raf',e)}
  setTimeout(function(){
   if(!NAV||NAV.closed)return;
   NAV.closed=true;
   if(!NAV.lastPaint)NAV.lastPaint=Math.round(now());
   try{
    var rows=NAV.calls.map(function(c){return {rpc:c.name,ms:c.ms,st:c.st}});
    console.log('[v661] نداءات لوحة التحكم: '+NAV.calls.length+' · من الفتح لآخر نداء: '+(NAV.lastCallEnd?(NAV.lastCallEnd-NAV.start):'—')+' مللي · أول رسم: '+(NAV.firstPaint?(NAV.firstPaint-NAV.start):'—')+' · آخر رسم: '+(NAV.lastPaint-NAV.start)+' مللي · تعديلات DOM: '+NAV.mut);
    if(console.table&&rows.length)console.table(rows);
   }catch(e){console.warn('[v661] log',e)}
  },7000);
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__p661){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   var rr=String(r||'');
   if(rr==='dashboard'||rr==='home'||rr==='overview'){ patch(); startNav() }
   return ret;
  };
  window.openRoute.__p661=1;
 }
 patch();
 setTimeout(patch,1200);
 setTimeout(patch,3000);
 window.__dashPerf=function(){
  var n=NAV;
  if(!n)return {note:'افتح لوحة التحكم الأول (openRoute(\'dashboard\')) — القياس بيتسجل من لحظة الفتح'};
  return {
   route:n.route, start:n.start,
   msToLastCall:n.lastCallEnd?(n.lastCallEnd-n.start):null,
   msToFirstPaint:n.firstPaint?(n.firstPaint-n.start):null,
   msToLastPaint:n.lastPaint?(n.lastPaint-n.start):null,
   domMutations:n.mut,
   calls:n.calls.slice()
  };
 };
 window.__dashPerfAll=function(){return LOG.slice()};
 window.__dashPerfReset=function(){LOG=[];NAV=null;return true};
})();

;

/* v664: ضمان إن «حذف» الجماعي يشتغل حتى لو موزّع الأحداث العام ماسك الدوسة */
(function(){
 if(window.__v664)return; window.__v664=1;
 document.addEventListener('click',function(e){
  try{
   var b=e.target&&e.target.closest?e.target.closest('[data-act="bulkDel"]'):null;
   if(!b)return;
   if(typeof window.__bulkDel!=='function')return;
   e.preventDefault(); e.stopPropagation();
   window.__bulkDel();
  }catch(x){console.warn('[v664] bulkDel',x)}
 },true);
})();

;

/* v666: كاش قوايم الاختيار — يتفضى كل مرة الشاشة بتتفتح، وبعد أي حفظ لكيان */
(function(){
 if(window.__v666)return; window.__v666=1;
 var MARK=null;
 function clearSelects(sel){
  try{
   [].slice.call(document.querySelectorAll(sel)).forEach(function(el){
    el.setAttribute('data-filled','0');
    el.removeAttribute('data-v650g');
   });
  }catch(e){console.warn('[v666] clearSelects',e)}
 }
 function onNav(r){
  var rr=String(r||'');
  if(rr==='item-new'||rr==='item-add'){ clearSelects('#screen [data-filled]'); }
  if(rr==='payment-new'||rr==='customers/new'||rr==='suppliers/new'){ clearSelects('#screen select'); }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v666){
  window.openRoute=function(){var r=arguments[0];var ret=_o.apply(this,arguments);onNav(r);return ret};
  try{_o.__v666=1}catch(e){console.warn('[v666] flag',e)}
 }
 /* بعد أي حفظ كيان: تفضية كاش القوايم عشان العميل/الصنف الجديد يظهر على طول */
 document.addEventListener('click',function(e){
  try{
   var b=e.target&&e.target.closest?e.target.closest('[data-v650save],[data-act="save"]'):null;
   if(!b)return;
   setTimeout(function(){
    try{ if(window.__pickCacheReset)window.__pickCacheReset() }catch(x){console.warn('[v666] reset',x)}
    clearSelects('#screen [data-filled]');
   },1200);
  }catch(x){console.warn('[v666] saveclick',x)}
 },true);
})();

;

/* v668: لوحة التحكم بنداء واحد (rpc_dashboard_all) + كارت الصنف بالوحدة البديلة + عدّاد خزائن واحد + مُصدّر واحد + أداة قياس أمينة */
(function(){
 if(window.__v668)return; window.__v668=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v668]',m)}catch(e){console.warn('[v668] toast',e)}}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function pnow(){return (window.performance&&performance.now)?performance.now():Date.now()}
 function jres(obj){return new Response(JSON.stringify(obj),{status:200,headers:{'content-type':'application/json'}})}

 /* ============ ١) عدّاد «الحسابات البنكية والخزائن»: مصدر واحد ============ */
 function setTreCount(n){
  if(route()!=='bank-accounts')return;
  try{
   var s=document.getElementById('screen'); if(!s)return;
   var c=s.querySelector('.phead .ptitle .count');
   if(c&&String(c.textContent||'').trim()!==String(n))c.textContent=String(n);
   var none=document.getElementById('banknone');
   if(none&&n>0)none.hidden=true;
  }catch(e){console.warn('[v668] treCount',e)}
 }

 /* ============ ٢) مُصدّر واحد ============ */
 function grab(){
  var s=document.getElementById('screen'); if(!s)return null;
  var t=null, ts=s.querySelectorAll('table');
  for(var i=0;i<ts.length;i++){ if(ts[i].querySelector('tbody tr')){t=ts[i];break} }
  if(!t)return null;
  var ths=[].slice.call(t.querySelectorAll('thead th'));
  var heads=ths.map(function(th){return String(th.textContent||'').replace(/[↑↓]/g,'').trim()});
  var start=0;
  if(ths[0]&&ths[0].querySelector('input'))start=1;
  var keep=[];for(var j=start;j<heads.length;j++){ if(heads[j])keep.push(j) }
  var rows=[].slice.call(t.querySelectorAll('tbody tr')).map(function(tr){
   return [].slice.call(tr.cells).map(function(td){return String(td.innerText||'').replace(/\s+/g,' ').trim()});
  }).filter(function(r){return r.join('').trim()!==''});
  if(!rows.length)return {heads:[],rows:[]};
  return {heads:keep.map(function(j){return heads[j]}), rows:rows.map(function(r){return keep.map(function(j){return r[j]||''})})};
 }
 var EXPORTING=0;
 (function(){
  function h(){
   if(!window.SB||typeof SB.rpc!=='function'||SB.rpc.__v973t)return setTimeout(h,200);
   var o=SB.rpc;
   var w=function(n,a){
    var p=o.apply(this,arguments);
    try{ if(p&&p.then&&/_list$/.test(String(n))){ p.then(function(r){ try{ if(r&&r.total!=null){ var k=String(window.__v902cur||window.ROUTE||''); window.__v973tot=window.__v973tot||{}; window.__v973tot[k]=Number(r.total) } }catch(_e){} },function(){}) } }catch(_e){}
    return p;
   };
   w.__v973t=1; SB.rpc=w;
  }
  h();
 })();
 window.addEventListener('click',function(e){
  var t=null;
  try{ t=e.target&&e.target.closest?e.target.closest('[data-act="export"],[data-more="export"]'):null }catch(x){ t=null }
  if(!t)return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  if(EXPORTING)return;
  try{
   var g=grab();
   if(!g||!g.rows.length){ say('مفيش صفوف على الشاشة تتصدّر'); return }
   if(typeof window.__xlsxExport!=='function'){ say('تصدير Excel مش متاح على الشاشة دي.'); return }
   EXPORTING=1;
   var base=(route()||'export').replace(/[\/\\]/g,'-');
   /* v973: لو القاعدة فيها صفوف أكتر من اللى على الشاشة، بنجيب الكل قبل التصدير */
   var rr=route(), cfg=(window.LIVE||{})[rr], tot=(window.__v973tot||{})[rr];
   function visibleOnly(note){
    var f=window.__xlsxExport(base,g.heads,g.rows);
    say('اتصدّر '+g.rows.length+' صف'+note+' فى '+((f&&f.name)||base));
    setTimeout(function(){EXPORTING=0},600);
   }
   if(cfg&&typeof cfg.map==='function'&&tot&&tot>g.rows.length){
    var a={}; try{a=cfg.args(null,1)||{}}catch(_e){a={}}
    var CAP=5000;
    if(Object.keys(a).indexOf('p_limit')>=0){ a.p_limit=CAP; a.p_offset=0 } else { a.p_page=1; a.p_size=CAP }
    SB.rpc(cfg.rpc,a).then(function(res){
     var all=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
     if(all.length>g.rows.length){
      var heads=(cfg.cols||[]).map(function(c){return String(c[0])});
      var data=all.map(function(x){ var l=cfg.map(x)||[]; return l.map(function(v){ return String(v==null?'':v).replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim() }) });
      var f2=window.__xlsxExport(base,heads,data);
      var note='';
      if(tot&&data.length<tot){ note=' — القاعدة فيها '+tot+'، والملف فيه أول '+data.length+' بس' }
      else if(tot&&data.length!==tot){ note=' من '+tot+' فى القاعدة' }
      say('اتصدّر '+data.length+' صف'+note+' فى '+((f2&&f2.name)||base));
      setTimeout(function(){EXPORTING=0},600);
      return;
     }
     visibleOnly(' من '+tot+' — القاعدة رجّعت أقل من المطلوب');
    },function(_e){ visibleOnly(' من '+tot+' — تعذّر جلب الباقى'); });
    return;
   }
   visibleOnly(tot&&tot>g.rows.length?(' من '+tot+' — اللى محمّل على الشاشة بس'):'');
  }catch(x){
   EXPORTING=0;
   console.warn('[v668] export',x);
   say('تعذّر تصدير ملف Excel: '+String((x&&x.message)||x));
  }
 },true);

 /* ============ ٣) القياس: من الدوسة لحد ما الكروت تستقر ============ */
 var NAV=null, OBS=null;
 function stopObs(){ if(OBS){try{OBS.disconnect()}catch(e){console.warn('[v668] obs',e)} OBS=null} }
 function callsNow(){ try{ var s=window.__refreshStats&&window.__refreshStats(); return s&&s.calls!=null?s.calls:null }catch(e){ console.warn('[v668] callsNow',e); return null } }
 function startNav(name){
  stopObs();
  NAV={route:name,start:pnow(),firstPaint:null,lastPaint:null,mut:0,calls0:callsNow(),dataAt:null,fillAt:null,net:0,net0:(window.__netRpc||0)};
  try{
   OBS=new MutationObserver(function(list){
    if(!NAV)return;
    NAV.mut+=list.length;
    var t=pnow();
    if(NAV.firstPaint==null)NAV.firstPaint=t;
    if(NAV.dataAt!=null&&NAV.fillAt==null)NAV.fillAt=t;
    NAV.lastPaint=t;
   });
   var host=document.getElementById('home')||document.body;
   OBS.observe(host,{childList:true,subtree:true,characterData:true});
  }catch(e){console.warn('[v668] startNav',e)}
 }
 window.__dashPerf=function(){
  var n=NAV;
  if(!n)return {note:"افتح لوحة التحكم الأول: openRoute('dashboard')"};
  var c1=callsNow();
  return {
   route:n.route,
   msToFirstPaint:(n.firstPaint!=null)?Math.round(n.firstPaint-n.start):null,
   msToSettled:(n.lastPaint!=null)?Math.round(n.lastPaint-n.start):null,
   msToCardsFilled:(n.fillAt!=null)?Math.round(n.fillAt-n.start):null,
   msToData:(n.dataAt!=null)?Math.round(n.dataAt-n.start):null,
   domMutations:n.mut,
   rpcCalls:((window.__netRpc||0)-(n.net0||0)),
   rpcCallsInNav:(n.net!=null)?n.net:null,
   appCallCounter:(n.calls0!=null&&c1!=null)?(c1-n.calls0):null,
   dashAll:window.__dashAll668?window.__dashAll668():null
  };
 };
 window.__dashPerfReset=function(){NAV=null;stopObs();return true};

 /* ============ ٤) لوحة التحكم: نداء واحد بدل سبعة ============ */
 var BLOCK={rpc_dashboard_summary:'summary',rpc_dashboard_counts_range:'counts_range',rpc_aging_report:'aging',
            rpc_cash_accounts:'cash_accounts',rpc_inventory_valuation:'inventory_valuation',
            rpc_sales_orders_list:'sales_orders',rpc_purchase_orders_list:'purchase_orders'};
 var ALL={key:'',data:null,p:null,failKey:'',lastMs:null,lastErr:null,net:0};
 window.__dashAll668=function(){return {key:ALL.key,blocks:ALL.data?Object.keys(ALL.data):null,netCalls:ALL.net,lastMs:ALL.lastMs,lastErr:ALL.lastErr}};
 function warnStrip(msg){
  try{
   var h=document.getElementById('home'); if(!h)return;
   var el=document.getElementById('v668warn');
   if(!el){ el=document.createElement('div'); el.id='v668warn'; el.style.cssText='margin:10px 14px;padding:9px 12px;border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;font-size:12.5px'; h.insertBefore(el,h.firstChild) }
   el.textContent='لوحة التحكم: '+msg;
  }catch(e){console.warn('[v668] warnStrip',e)}
 }
 function clearWarn(){ try{ var el=document.getElementById('v668warn'); if(el)el.remove() }catch(e){console.warn('[v668] clearWarn',e)} }
 function cleanBlock(name,b){
  if(b&&typeof b==='object'&&b.error){ warnStrip('بلوك «'+name+'» رجع خطأ: '+String(b.error)); return {} }
  return b;
 }
 function fetchAll(key,of,self,opts,url){
  var parts=String(key||'').split('|');
  var body={p_from:(parts[0]||null),p_to:(parts[1]||null),p_warehouse_id:null};
  var u2=String(url).replace(/\/rpc\/[A-Za-z0-9_]+$/,'/rpc/rpc_dashboard_all');
  var o2={method:'POST',headers:(opts&&opts.headers)||{},body:JSON.stringify(body)};
  var t0=pnow();
  ALL.net++;
  return of.call(self,u2,o2).then(function(r){
   if(!r||!r.ok)throw new Error('rpc_dashboard_all رد '+((r&&r.status)||'فاضي'));
   return r.json();
  }).then(function(d){
   if(!d||typeof d!=='object'||d.error)throw new Error('rpc_dashboard_all: '+String((d&&d.error)||'رد غير صالح'));
   ALL.data=d; ALL.lastMs=Math.round(pnow()-t0); ALL.lastErr=null; ALL.failKey='';
   clearWarn();
   return d;
  }).catch(function(e){
   ALL.failKey=key; ALL.p=null; ALL.lastErr=String((e&&e.message)||e);
   console.warn('[v668] dashboard_all فشل — رجوع للسبعة المنفصلة:',ALL.lastErr);
   warnStrip('النداء الموحّد فشل، بنقرا الدوال المنفصلة: '+ALL.lastErr);
   return null;
  });
 }
 /* v1702: وقت البووت #home لسه مخفي، فالشرط القديم كان بيمنع تجميع نداءات لوحة التحكم
    فيفضلوا 7 نداءات منفصلة + rpc_dashboard_all. المسار نفسه بقى دليل كافٍ. */
 function dashOn(){ try{ var r=String(window.__lastRoute||(typeof ROUTE!=='undefined'?ROUTE:'')); if(r===''||r==='overview'||r==='dashboard'||r==='home')return true }catch(e){} var h=document.getElementById('home'); return !!(h&&!h.hidden) }
 function dashServe(name,body,of,self,args,url){
  /* v1707: __dashLoad بينادي rpc_dashboard_all مباشرة، فالاعتراض بقى بيعمل نداء تاني مكرر
     لما أي شاشة تنادي واحد من السبعة (زي rpc_cash_accounts من نقطة البيع). بقى pass-through. */
  if(!window.__dashIntercept)return of.apply(self,args);
  if(!dashOn())return of.apply(self,args);
  var key=(body&&body.p_from)?(String(body.p_from)+'|'+String(body.p_to||'')):(ALL.key||'');
  var isSummary=(name==='rpc_dashboard_summary');
  if(isSummary||!ALL.data||ALL.key!==key){
   if(ALL.failKey&&ALL.failKey===key)return of.apply(self,args);
   if(!ALL.p||ALL.key!==key||isSummary){ ALL.key=key; ALL.p=fetchAll(key,of,self,args[1],url) }
  }
  var want=BLOCK[name];
  return ALL.p.then(function(d){
   if(!d||d[want]===undefined)return of.apply(self,args);
   if(NAV)NAV.dataAt=pnow();
   return jres(cleanBlock(want,d[want]));
  },function(){ return of.apply(self,args) });
 }

 /* ============ ٥) مستمع الشبكة الواحد ============ */
 function wrapFetch(){
  if(typeof window.fetch!=='function')return false;
  if(window.fetch.__v668W)return true;
  var of=window.fetch;
  var w=function(u,o){
   var url=String(u&&u.url?u.url:u);
   var m=url.match(/\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/);
   var name=m?m[1]:'';
   if(name){ window.__netRpc=(window.__netRpc||0)+1; if(NAV)NAV.net=(NAV.net||0)+1; }
   var body={};
   try{ body=(o&&o.body&&typeof o.body==='string')?JSON.parse(o.body):{} }catch(e){ console.warn('[v668] body',e) }
   if(name==='rpc_treasury_accounts_list'){
    var p0=of.apply(this,arguments);
    try{
     p0.then(function(res){
      if(!res||!res.ok)return;
      res.clone().json().then(function(j){
       var rows=Array.isArray(j)?j:((j&&(j.rows||j.data))||[]);
       window.__treCount=rows.length; setTreCount(rows.length);
      }).catch(function(e){console.warn('[v668] tre json',e)});
     },function(){});
    }catch(e){console.warn('[v668] tre then',e)}
    return p0;
   }
   if(BLOCK[name]){ return dashServe(name,body,of,this,arguments,url) }
   return of.apply(this,arguments);
  };
  w.__v668W=1; window.fetch=w;
  return true;
 }

 /* ============ ٦) التوصيل ============ */
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v668){
  window.openRoute=function(r){
   var rr=String(r||'');
   /* v1703 (أداء): الاعتراض لازم يكون راكب قبل أول نداء للوحة التحكم. كان بيتركّب مرة
      واحدة وقت تحميل السكربت، وأي موديول بيلفّ fetch بعده كان بيطلّع أول دفعة من غير تجميع.
      التثبيت هنا قبل كل تنقّل = أول دفعة بتتجمّع زي الباقي. */
   try{ install() }catch(e){}
   var ret=_o.apply(this,arguments);
   if(rr==='dashboard'||rr==='home'||rr==='overview')startNav(rr);
   return ret;
  };
  try{_o.__v668=1}catch(e){console.warn('[v668] flag',e)}
 }
 var tries=0;
 function install(){ var ok=wrapFetch(); if(ok)window.__v668wired=1; return ok }
 if(!install()){
  (function again(){
   if(install())return;
   if(++tries>60){console.warn('[v668] fetch مش موجود');return}
   setTimeout(again,250);
  })();
 }
 /* إعادة التثبيت لو حد لفّ fetch بعده */
 document.addEventListener('click',function(){ try{install()}catch(e){console.warn('[v668] rearm',e)} },true);
 setTimeout(function(){try{install()}catch(e){}},600);
 setTimeout(function(){try{install()}catch(e){}},1800);
 try{ /* v1483: dashVisible مش موجودة — النداء اتشال، محتاج ميزة */ }catch(e){console.warn('[v668] boot nav',e)}
})();


;

/* v669: أزرار الحذف الناعم في شاشات القوايم — دالة واحدة لكل كيان، والرفض يتعرض بنصه */
(function(){
 if(window.__v669)return; window.__v669=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v669]',m)}catch(e){console.warn('[v669] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}

 /* الكيانات اللي ليها شاشة قايمة حقيقية على المحرّك العام (LIVE + جدول #tbl) */
 var DEL={
  employees:{rpc:'rpc_employee_delete',label:'موظف',name:function(r){return r.name||r.fullName||r.employeeName||''}},
  addresses:{rpc:'rpc_address_delete',label:'عنوان',name:function(r){return r.line1||r.label||r.city_name_ar||''}},
  vehicles:{rpc:'rpc_vehicle_delete',label:'مركبة',name:function(r){return r.name||r.plateNo||r.plate_no||r.code||''}},
  'material-requests':{rpc:'rpc_material_request_delete',label:'طلب مواد',name:function(r){return r.requestNo /* عقد مختلط — الاحتياطى مقصود */ ||r.request_no||''}}
 };
 window.__v669del=DEL;

 function Lget(){ try{ return (typeof L!=='undefined')?L:null }catch(e){ console.warn('[v669] L',e); return null } }
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}

 function doDelete(key,d,raw,reason){
  var args={p_id:String(raw.id)};
  if(reason)args.p_reason=reason;
  SB.rpc(d.rpc,args).then(function(r){
   var o=Array.isArray(r)?r[0]:(r||{});
   if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
   say('اتحذف '+d.label+' «'+String(d.name(raw)||raw.id)+'»');
   try{ if(window.__liveList)window.__liveList(key,(Lget()&&Lget().q)||'',1) }catch(e){console.warn('[v669] reload',e)}
  }).catch(function(e){
   var m=errText(e);
   console.warn('[v669] delete '+d.rpc+':',m);
   say(m);
  });
 }
 function ask(key,d,raw){
  var nm=String(d.name(raw)||raw.id||'');
  var WHY='';
  var body='<p>هيتم حذف '+esc(d.label)+' «'+esc(nm)+'» حذف ناعم. لو عليه مستندات مربوطة، القاعدة هترفض الحذف وهنعرض السبب زي ما رجع.</p>'
   +'<div class="field2" style="margin-top:10px"><label>السبب (اختياري)</label><input class="ctl" id="v669why" placeholder="سبب الحذف"></div>';
  try{
   if(typeof window.modal==='function'){
    window.modal('حذف '+d.label,body,'تأكيد الحذف',function(){ doDelete(key,d,raw,WHY) });
    setTimeout(function(){
     var el=document.getElementById('v669why');
     if(el)el.addEventListener('input',function(){ WHY=String(el.value||'').trim() });
    },0);
    return;
   }
  }catch(e){ console.warn('[v669] modal',e) }
  window.__cfm('حذف '+d.label+' «'+nm+'»؟',function(){doDelete(key,d,raw,'')});
 }
 function makeBtn(key,d,raw){
  var b=document.createElement('button');
  b.type='button'; b.className='b sq g'; b.setAttribute('data-v669del','1');
  b.style.cssText='margin-inline-start:6px;font-size:11px;padding:2px 7px';
  b.textContent='حذف'; b.title='حذف '+d.label+' حذف ناعم';
  b.addEventListener('click',function(ev){
   ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
   ask(key,d,raw);
  },true);
  return b;
 }
 function inject(){
  var Lx=Lget(); if(!Lx)return;
  var key=String(Lx.key||'');
  var d=DEL[key]; if(!d)return;
  var tb=document.querySelector('#tbl tbody'); if(!tb)return;
  var rows=tb.querySelectorAll('tr[data-row]');
  for(var i=0;i<rows.length;i++){
   var tr=rows[i];
   if(tr.querySelector('[data-v669del]'))continue;
   var ix=Number(tr.getAttribute('data-row'));
   var raw=null;
   try{ raw=(Lx.raw||[])[ix] }catch(e){ console.warn('[v669] raw',e) }
   if(!raw||!raw.id)continue;
   var host=tr.cells&&tr.cells[0];
   if(!host)continue;
   host.appendChild(makeBtn(key,d,raw));
  }
 }

 /* مراقبة عنصر الجدول نفسه فقط (مباشر) — الحقن جوه الصفوف مش بيعيد تشغيلها */
 var MO=null;
 function watch(){
  var tb=document.getElementById('tbl');
  if(MO){try{MO.disconnect()}catch(e){console.warn('[v669] mo off',e)} MO=null}
  if(!tb)return;
  try{
   MO=new MutationObserver(function(){ inject() });
   MO.observe(tb,{childList:true});
  }catch(e){console.warn('[v669] mo on',e)}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v669){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   setTimeout(function(){ watch(); inject() },250);
   setTimeout(function(){ watch(); inject() },1200);
   return ret;
  };
  try{_o.__v669=1}catch(e){console.warn('[v669] flag',e)}
 }
 document.addEventListener('click',function(e){
  var t=e.target;
  if(!t||!t.closest)return;
  if(t.closest('[data-v669del]'))return;
  setTimeout(inject,120);
 },true);
 setTimeout(function(){ watch(); inject() },600);
})();


;

/* v670: حذف ناعم في الجداول المرسومة يدويًا (أوامر الدفع · فحص الجودة · قالب الجودة) */
(function(){
 if(window.__v670)return; window.__v670=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v670]',m)}catch(e){console.warn('[v670] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function qtab(){try{return String(window.QTAB||'inspections')}catch(e){return 'inspections'}}

 var CUSTOM={
  'payment-orders':{sel:'#poBody tbody tr[data-id]',rpc:'rpc_payment_order_delete',label:'أمر دفع',reload:'#poReload'},
  'quality':{sel:'#qmBody tbody tr[data-id]',rpc:function(){return qtab()==='templates'?'rpc_qm_template_delete':'rpc_qm_inspection_delete'},label:function(){return qtab()==='templates'?'قالب جودة':'فحص جودة'},reload:'#qmReload'}
 };

 function reload(sel){
  try{
   var b=sel?document.querySelector(sel):null;
   if(b){ b.click(); return }
   if(typeof window.openRoute==='function')window.openRoute(route());
  }catch(e){console.warn('[v670] reload',e)}
 }
 function doDelete(cfg,id,reason){
  var fn=(typeof cfg.rpc==='function')?cfg.rpc():cfg.rpc;
  var lab=(typeof cfg.label==='function')?cfg.label():cfg.label;
  var args={p_id:String(id)};
  if(reason)args.p_reason=reason;
  SB.rpc(fn,args).then(function(r){
   var o=Array.isArray(r)?r[0]:(r||{});
   if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
   say('اتحذف '+lab);
   reload(cfg.reload);
  }).catch(function(e){
   var m=errText(e);
   console.warn('[v670] '+fn+':',m);
   say(m);
  });
 }
 function ask(cfg,id){
  var lab=(typeof cfg.label==='function')?cfg.label():cfg.label;
  var WHY='';
  var body='<p>هيتم حذف '+esc(lab)+' حذف ناعم. لو عليه مستندات مربوطة، القاعدة هترفض الحذف وهنعرض السبب زي ما رجع.</p>'
   +'<div class="field2" style="margin-top:10px"><label>السبب (اختياري)</label><input class="ctl" id="v670why" placeholder="سبب الحذف"></div>';
  try{
   if(typeof window.modal==='function'){
    window.modal('حذف '+lab,body,'تأكيد الحذف',function(){ doDelete(cfg,id,WHY) });
    setTimeout(function(){
     var el=document.getElementById('v670why');
     if(el)el.addEventListener('input',function(){ WHY=String(el.value||'').trim() });
    },0);
    return;
   }
  }catch(e){console.warn('[v670] modal',e)}
  window.__cfm('حذف '+lab+'؟',function(){doDelete(cfg,id,'')});
 }
 function btn(cfg,id){
  var b=document.createElement('button');
  b.type='button'; b.className='b sq g'; b.setAttribute('data-v670del','1');
  b.style.cssText='font-size:11px;padding:2px 7px;margin-inline-start:6px';
  b.textContent='حذف';
  b.title='حذف ناعم';
  b.addEventListener('click',function(ev){
   ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
   ask(cfg,id);
  },true);
  return b;
 }
 function inject(){
  var r=route(); var cfg=CUSTOM[r]; if(!cfg)return;
  var rows=document.querySelectorAll(cfg.sel);
  for(var i=0;i<rows.length;i++){
   var tr=rows[i];
   if(tr.querySelector('[data-v670del]'))continue;
   var id=String(tr.getAttribute('data-id')||'');
   if(!id)continue;
   var cell=tr.cells&&tr.cells[tr.cells.length-1];
   if(!cell)continue;
   cell.appendChild(btn(cfg,id));
  }
 }
 var MO=null;
 function watch(){
  if(MO){try{MO.disconnect()}catch(e){console.warn('[v670] mo off',e)} MO=null}
  var host=document.getElementById('poBody')||document.getElementById('qmBody');
  if(!host)return;
  try{ MO=new MutationObserver(function(){ inject() }); MO.observe(host,{childList:true,subtree:true}) }
  catch(e){console.warn('[v670] mo on',e)}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v670){
  window.openRoute=function(){
   var ret=_o.apply(this,arguments);
   setTimeout(function(){ watch(); inject() },300);
   setTimeout(function(){ watch(); inject() },1400);
   return ret;
  };
  try{_o.__v670=1}catch(e){console.warn('[v670] flag',e)}
 }
 document.addEventListener('click',function(e){
  var t=e.target;
  if(!t||!t.closest)return;
  if(t.closest('[data-v670del]'))return;
  if(t.closest('[data-qtab]')){ setTimeout(function(){ watch(); inject() },350); return }
  setTimeout(inject,150);
 },true);
 setTimeout(function(){ watch(); inject() },800);
})();


;

/* v671: كارت «طرق الدفع المحفوظة» + حذف ناعم لطريقة الدفع (شاشة payment-method مالهاش قايمة) */
(function(){
 if(window.__v671)return; window.__v671=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v671]',m)}catch(e){console.warn('[v671] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}

 var CACHE=null, LOADING=0;
 function load(){
  if(CACHE)return Promise.resolve(CACHE);
  if(!window.SB||typeof SB.rpc!=='function')return Promise.resolve([]);
  if(LOADING)return Promise.resolve([]);
  LOADING=1;
  return SB.rpc('rpc_payment_methods_list',{p_include_inactive:true}).then(function(r){
   CACHE=rowsOf(r);LOADING=0;return CACHE;
  }).catch(function(e){
   LOADING=0;console.warn('[v671] methods',errText(e));
   say('تعذّر تحميل طرق الدفع: '+errText(e));
   return [];
  });
 }
 function card(){
  if(route()!=='payment-method')return;
  var s=document.getElementById('screen'); if(!s)return;
  var host=document.getElementById('v671pm');
  if(!host){
   host=document.createElement('div'); host.id='v671pm'; host.className='card sec'; host.style.cssText='margin-top:14px';
   host.innerHTML='<div class="top"><h4>طرق الدفع المحفوظة</h4><small class="mut" id="v671pmCnt">بيتم التحميل…</small></div><div id="v671pmBody" class="mut" style="padding:8px">…</div>';
   s.appendChild(host);
  }
  load().then(paint);
 }
 function paint(list){
  var b=document.getElementById('v671pmBody'), c=document.getElementById('v671pmCnt');
  if(!b)return;
  list=CACHE||list||[];
  if(c)c.textContent=list.length+' طريقة';
  if(!list.length){ b.innerHTML='<span class="mut">مفيش طرق دفع مسجّلة.</span>'; return }
  var h='<div class="tw"><table style="width:100%"><thead><tr><th>الاسم</th><th>النوع</th><th>نشطة</th><th></th></tr></thead><tbody>';
  list.forEach(function(m){
   var id=String(m.id||'');
   var nm=String(m.name||m.code||'');
   var kd=String(m.kind||'');
   var ac=(m.active===false)?'لا':'نعم';
   h+='<tr data-id="'+esc(id)+'"><td>'+esc(nm)+'</td><td>'+esc(kd||'—')+'</td><td>'+ac+'</td>'
    +'<td><button class="b sq g" type="button" data-v671del="'+esc(id)+'" style="font-size:11px;padding:2px 7px">حذف</button></td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function doDelete(id,reason){
  var args={p_id:String(id)};
  if(reason)args.p_reason=reason;
  SB.rpc('rpc_payment_method_delete',args).then(function(r){
   var o=Array.isArray(r)?r[0]:(r||{});
   if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
   say('اتحذفت طريقة الدفع');
   CACHE=null; card();
  }).catch(function(e){
   var m=errText(e);
   console.warn('[v671] delete:',m);
   say(m);
  });
 }
 function ask(id){
  var WHY='';
  var body='<p>هيتم حذف طريقة الدفع حذف ناعم. لو مربوطة بمستندات، القاعدة هترفض وهنعرض السبب زي ما رجع.</p>'
   +'<div class="field2" style="margin-top:10px"><label>السبب (اختياري)</label><input class="ctl" id="v671why" placeholder="سبب الحذف"></div>';
  try{
   if(typeof window.modal==='function'){
    window.modal('حذف طريقة دفع',body,'تأكيد الحذف',function(){ doDelete(id,WHY) });
    setTimeout(function(){
     var el=document.getElementById('v671why');
     if(el)el.addEventListener('input',function(){ WHY=String(el.value||'').trim() });
    },0);
    return;
   }
  }catch(e){console.warn('[v671] modal',e)}
  window.__cfm('حذف طريقة الدفع؟',function(){doDelete(id,'')});
 }
 document.addEventListener('click',function(e){
  var t=e.target;
  if(!t||!t.closest)return;
  var b=t.closest('[data-v671del]');
  if(!b)return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  ask(String(b.getAttribute('data-v671del')||''));
 },true);
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v671){
  window.openRoute=function(){
   var ret=_o.apply(this,arguments);
   setTimeout(card,300);
   setTimeout(card,1400);
   return ret;
  };
  try{_o.__v671=1}catch(e){console.warn('[v671] flag',e)}
 }
 setTimeout(card,900);
})();


;

/* v674: ضمان نتيجة الحفظ المالي — رسالة نجاح أو سبب الفشل، وقفل ضد السند المكرر */
(function(){
 if(window.__v674)return; window.__v674=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v674]',m)}catch(e){console.warn('[v674] toast',e)}}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function fmtAmt(v){try{return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}catch(e){return String(v)}}

 /* كل دالة حفظ مالية + الاسم اللي يظهر للمستخدم */
 var FIN={
  rpc_receipt_voucher:'سند القبض',
  rpc_payment_voucher:'سند الصرف',
  rpc_payment_voucher_ex:'سند الصرف',
  rpc_payment_order_save:'أمر الدفع',
  rpc_journal_entry_create_try:'القيد',
  rpc_journal_entry_create:'القيد',
  rpc_create_invoice:'فاتورة المبيعات',
  rpc_create_quotation:'عرض السعر',
  rpc_sales_order_create:'أمر البيع',
  rpc_create_purchase_order:'أمر الشراء',
  rpc_create_purchase_invoice:'فاتورة المشتريات',
  rpc_record_supplier_return:'مرتجع المشتريات',
  rpc_pos_return:'مرتجع نقطة البيع',
  rpc_invoice_return:'مرتجع المبيعات',
  rpc_add_capital_movement:'حركة رأس المال',
  rpc_payroll_pay:'صرف الراتب',
  rpc_bulk_void_invoices:'إلغاء الفواتير',
  rpc_add_treasury_opening_balance:'الرصيد الافتتاحي'
 };
 var INFLIGHT={};
 window.__v674fin=FIN;

 function toastText(){ try{ var t=document.getElementById('toast'); return (t&&!t.hidden)?String(t.textContent||''):'' }catch(e){ console.warn('[v674] toast read',e); return '' } }
 function clearUnsaved(){
  try{
   [].slice.call(document.querySelectorAll('.unsaved,[data-unsaved],#unsavedBadge')).forEach(function(e){ e.remove() });
  }catch(e){console.warn('[v674] unsaved',e)}
 }
 function lockForm(){
  window.__v674saved=1;
  try{
   var s=document.getElementById('screen'); if(!s)return;
   [].slice.call(s.querySelectorAll('[data-act="save"]')).forEach(function(b){ b.disabled=true; b.setAttribute('data-v674','1'); b.title='اتسجل خلاص — افتح الشاشة من الأول لو عايز سند جديد' });
  }catch(e){console.warn('[v674] lock',e)}
 }
 function after(name,args,data,pre){
  var lab=FIN[name]||name;
  var o=Array.isArray(data)?data[0]:(data||{});
  var num=o.number||o.voucher_number||o.voucherNumber||o.entry_number||o.entryNumber||o.doc_no||o.documentNumber||o.invoice_number||'';
  var amt=(o.amount!=null?o.amount:(o.total!=null?o.total:(args&&args.p_amount)));
  clearUnsaved();
  if(name==='rpc_receipt_voucher'||name==='rpc_payment_voucher')lockForm();
  setTimeout(function(){
   var cur=String(toastText()||'').trim();
   console.log('[v674] نتيجة حفظ مالي:',name,'· قبل:',JSON.stringify(String(pre||'').trim()),'· بعد:',JSON.stringify(cur));
   if(cur&&cur!==String(pre||'').trim()&&cur.length>3)return;
   var msg='اتسجل '+lab+(num?(' · '+num):'')+((amt!=null&&isFinite(Number(amt)))?(' · '+fmtAmt(amt)):'');
   say(msg);
  },450);
 }

 /* ===== شبكة: نعدّل نتيجة النداءات المالية ===== */
 function wrapFetch(){
  if(typeof window.fetch!=='function')return false;
  if(window.fetch.__v674W)return true;
  var of=window.fetch;
  var w=function(u,o){
   var url=String(u&&u.url?u.url:u);
   var m=url.match(/\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/);
   var name=m?m[1]:'';
   if(!name||!FIN[name])return of.apply(this,arguments);
   var body={};
   try{ body=(o&&o.body&&typeof o.body==='string')?JSON.parse(o.body):{} }catch(e){ console.warn('[v674] body',e) }
   INFLIGHT[name]=1;
   var pre=toastText();
   console.log('[v674] حفظ مالي بدأ:',name);
   var p=of.apply(this,arguments);
   if(!p||typeof p.then!=='function'){ INFLIGHT[name]=0; return p }
   return p.then(function(res){
    INFLIGHT[name]=0;
    try{
     if(res&&res.ok){
      res.clone().json().then(function(j){
       try{
        var o2=Array.isArray(j)?j[0]:(j||{});
        if(o2&&o2.ok===false){ say('القاعدة رفضت '+FIN[name]+': '+String(o2.message||o2.error||'مرفوض')); return }
        after(name,body,j,pre);
       }catch(e){console.warn('[v674] after',e)}
      }).catch(function(e){ console.warn('[v674] json',e); after(name,body,null,pre) });
     }
    }catch(e){console.warn('[v674] res',e)}
    return res;
   },function(e){
    INFLIGHT[name]=0;
    throw e;
   });
  };
  w.__v674W=1; window.fetch=w; return true;
 }

 /* ===== قفل ضد الدوسة التانية على نفس السند ===== */
 window.addEventListener('click',function(e){
  var b=null;
  try{ b=e.target&&e.target.closest?e.target.closest('#screen [data-act="save"]'):null }catch(x){ b=null }
  if(!b)return;
  if(route()!=='payment-new')return;
  var busy=INFLIGHT.rpc_receipt_voucher||INFLIGHT.rpc_payment_voucher;
  if(busy||window.__v674saved){
   e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
   say(busy?'الحفظ شغال — استنى النتيجة':'السند اتسجل خلاص — افتح «سندات القبض والصرف» من الأول لو عايز سند جديد');
  }
 },true);

 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v674){
  window.openRoute=function(r){
   var rr=String(r||'');
   if(rr==='payment-new')window.__v674saved=0;
   return _o.apply(this,arguments);
  };
  try{_o.__v674=1}catch(e){console.warn('[v674] flag',e)}
 }
 var tries=0;
 function install(){ var ok=wrapFetch(); if(ok)window.__v674wired=1; return ok }
 if(!install()){(function again(){ if(install())return; if(++tries>60){console.warn('[v674] fetch مش موجود');return} setTimeout(again,250) })()}
 document.addEventListener('click',function(){ try{install()}catch(e){console.warn('[v674] rearm',e)} },true);
})();


;

/* v675: إيصال نقطة بيع حقيقي (سطور + ضريبة + طباعة 80mm) · «نقاط البيع» يفتح شاشة البيع · زرار مرتجع على فواتير نقاط البيع */
(function(){
 if(window.__v675)return; window.__v675=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v675]',m)}catch(e){console.warn('[v675] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function money(v){var n=Number(v||0);return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function nowTxt(){var d=new Date(),p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())}

 var CO=null;
 function company(){
  if(CO)return Promise.resolve(CO);
  return SB.rpc('rpc_company_get',{}).then(function(c){CO=c||{};return CO}).catch(function(e){console.warn('[v675] company',errText(e));return {}});
 }
 function userName(){
  try{
   var s=SB.session&&SB.session(); var u=s&&s.user;
   var m=(u&&u.user_metadata)||{};
   var nm=m.full_name||m.name||m.display_name||window.__userName||'';
   if(nm)return String(nm);
   if(u&&!window.__userNameReq){
    window.__userNameReq=1;
    try{
     SB.rpc('rpc_users_list',{}).then(function(res){
      var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
      var mail=String(u.email||'').toLowerCase(), local=mail.indexOf('@')>0?mail.split('@')[0]:'';
      var hit=null;
      rows.forEach(function(r){var un=String(r.username||'').toLowerCase();if(!hit&&un&&(un===local||un===mail))hit=r});
      if(!hit)rows.forEach(function(r){if(!hit&&r.full_name&&String(r.full_name).trim())hit=r});
      if(hit&&hit.full_name){
       window.__userName=String(hit.full_name).trim();
       try{if(LAST){if(document.getElementById('v675rcpt'))showPreview(LAST);upgradeOverlay()}}catch(e){console.warn('[v675] repaint receipt',e)}
      }
     }).catch(function(e){console.warn('[v675] users list',e)});
    }catch(e){console.warn('[v675] users call',e)}
   }
   return (u&&u.email)||'';
  }catch(e){console.warn('[v675] user',e);return ''}
 }
 /* بيانات الإيصال: من rpc_get_invoice_details لو قدرنا نلاقي رقم الفاتورة، وإلا من بايلود البيع */
 function invoiceIdBySale(saleNo,_try){
  if(!saleNo)return Promise.resolve(null);
  _try=Number(_try||0);
  return SB.rpc('rpc_invoices_list',{p_search:String(saleNo),p_page:1,p_size:10}).then(function(r){
   var rows=rowsOf(r);
   for(var i=0;i<rows.length;i++){
    var sn=String(rows[i].sale_number||rows[i].saleNumber||'');
    if(sn&&sn===String(saleNo))return String(rows[i].id);
   }
   if(rows.length&&String(rows[0].sale_number||'')===String(saleNo))return String(rows[0].id);
   /* v1363: البيعة لسه ممكن ماتكونش ظاهرة فى القايمة فى نفس اللحظة — بنعيد المحاولة قبل
      ما نقول للكاشير «الإيصال مش جاهز»، عشان الرسالة ماتبقاش كذب وهو الإيصال موجود. */
   if(_try<3)return new Promise(function(res){setTimeout(res,600)}).then(function(){return invoiceIdBySale(saleNo,_try+1)});
   return null;
  }).catch(function(e){
   var m=(window.__normErr?window.__normErr(e):errText(e));
   try{window.__errClaim&&window.__errClaim('rpc_invoices_list',e)}catch(_){}
   console.warn('[v675] invoices lookup',m);
   var x=new Error('تعذّر تحميل رقم الفاتورة (rpc_invoices_list): '+m);
   x.__posFail=1; throw x;
  });
 }
 function linesFromPayload(items){
  var P=(window.__pos&&window.__pos.PRODS)||[];
  var names={}; for(var i=0;i<P.length;i++){ if(P[i]&&P[i][0])names[String(P[i][0])]=P[i][1] }
  return (items||[]).map(function(it){
   var vc=String(it.variant_code /* عقد مختلط — الاحتياطى مقصود */ ||it.variantCode||'');
   var q=Number(it.qty||0), pr=Number(it.price||0);
   return {name:names[vc]||vc,qty:q,price:pr,total:q*pr,disc:Number(it.discount||0)};
  });
 }
 function buildModel(det,payload,res){
  var inv=det&&det.invoice?det.invoice:null;
  var lines=[];
  if(det&&Array.isArray(det.items)&&det.items.length){
   lines=det.items.map(function(x){
    var q=Number(x.quantity!=null?x.quantity:x.qty||0), pr=Number(x.unitPrice!=null?x.unitPrice:(x.price!=null?x.price:0));
    return {name:String(x.productName||x.name||x.variantCode /* عقد مختلط — الاحتياطى مقصود */ ||x.variant_code||''),qty:q,price:pr,total:Number(x.lineTotal!=null?x.lineTotal:(q*pr)),disc:Number(x.discount||0)};
   });
  } else {
   lines=linesFromPayload(payload&&payload.p_items);
  }
  var sub=lines.reduce(function(s,l){return s+l.total},0);
  var disc=Number((inv&&inv.discount)!=null?inv.discount:((payload&&payload.p_discount)||0));
  var tax=Number((inv&&(inv.totalTax!=null?inv.totalTax:inv.total_tax))||0);
  var total=Number((inv&&(inv.total!=null?inv.total:inv.grandTotal))!=null?(inv&&(inv.total!=null?inv.total:inv.grandTotal)):((res&&res.total)!=null?res.total:(sub-disc+tax)));
  if(!isFinite(total))total=sub-disc+tax;
  return {
   no:String((inv&&(inv.invoiceNumber /* عقد مختلط — الاحتياطى مقصود */ ||inv.invoice_number))||(res&&res.saleNumber)||(res&&res.invoiceNumber)||''),
   sale:String((res&&res.saleNumber)||(inv&&inv.saleNumber)||''),
   shift:String((res&&res.shiftNo)||(inv&&inv.shiftNo)||''),
   date:String((inv&&(inv.invoiceDate /* عقد مختلط — الاحتياطى مقصود */ ||inv.invoice_date))||nowTxt()),
   lines:lines,sub:sub,disc:disc,tax:tax,total:total,
   pay:String((inv&&(inv.channel||inv.paymentMethod))||(payload&&payload.p_payment_method)||'كاش'),
   paid:(function(){var v=window.__posPaid;return (v!=null&&isFinite(Number(v)))?Number(v):null})(),
   change:(function(){var v=window.__posPaid;return (v!=null&&isFinite(Number(v)))?Math.max(0,Number(v)-total):null})(),
   customer:String((inv&&(inv.customerName /* عقد مختلط — الاحتياطى مقصود */ ||inv.customer_name))||(payload&&payload.p_customer_name)||''),
   cur:String((res&&res.currency)||'ج.م')
  };
 }
 function html80(m){
  var co=CO||{};
  var name=String(co.name||co.companyName||window.__coName||'');
  var taxNo=String(co.tax_registration_no||co.taxNumber||'');
  var rows=m.lines.map(function(l){
   return '<tr><td class="n">'+esc(l.name)+'</td><td class="q">'+l.qty+'</td><td class="p">'+money(l.price)+'</td><td class="t">'+money(l.total)+'</td></tr>';
  }).join('');
  return '<div class="rc">'
   +'<div class="h1">'+esc(name||'—')+'</div>'
   +(taxNo?('<div class="sm">الرقم الضريبي: '+esc(taxNo)+'</div>'):'')
   +'<div class="hr"></div>'
   +'<div class="row"><span>فاتورة</span><b dir="ltr">'+esc(m.no||m.sale||'—')+'</b></div>'
   +'<div class="row"><span>التاريخ</span><b dir="ltr">'+esc(m.date)+'</b></div>'
   +'<div class="row"><span>الكاشير</span><b>'+esc(userName()||'—')+'</b></div>'
   +'<div class="row"><span>الوردية</span><b dir="ltr">'+esc(m.shift||'—')+'</b></div>'
   +(m.customer?('<div class="row"><span>العميل</span><b>'+esc(m.customer)+'</b></div>'):'')
   +'<div class="hr"></div>'
   +'<table><thead><tr><th class="n">الصنف</th><th class="q">كمية</th><th class="p">سعر</th><th class="t">إجمالي</th></tr></thead><tbody>'+rows+'</tbody></table>'
   +'<div class="hr"></div>'
   +'<div class="row"><span>المجموع الفرعي</span><b dir="ltr">'+money(m.sub)+'</b></div>'
   +(m.disc?('<div class="row"><span>الخصم</span><b dir="ltr">-'+money(m.disc)+'</b></div>'):'')
   +'<div class="row"><span>الضريبة</span><b dir="ltr">'+money(m.tax||0)+'</b></div>'
   +'<div class="row tot"><span>الإجمالي</span><b dir="ltr">'+money(m.total)+' '+esc(m.cur)+'</b></div>'
   +'<div class="row"><span>طريقة الدفع</span><b>'+esc(m.pay)+'</b></div>'
   +'<div class="row"><span>المدفوع</span><b dir="ltr">'+money(m.paid!=null?m.paid:m.total)+'</b></div>'
   +'<div class="row"><span>الباقي</span><b dir="ltr">'+money(m.change!=null?m.change:0)+'</b></div>'
   +'<div class="hr"></div>'
   +'<div class="thx">شكرًا لتعاملكم معانا</div>'
   +'</div>';
 }
 var CSS80='@page{size:80mm auto;margin:3mm}'
  +'body{margin:0;font-family:"Segoe UI",Tahoma,Arial,sans-serif;direction:rtl;color:#000;background:#fff}'
  +'.rc{width:74mm;margin:0 auto;font-size:11.5px;line-height:1.45}'
  +'.h1{text-align:center;font-weight:800;font-size:14px;margin:2px 0}'
  +'.sm{text-align:center;font-size:10px}'
  +'.hr{border-top:1px dashed #000;margin:6px 0}'
  +'.row{display:flex;justify-content:space-between;gap:8px}'
  +'.row b{font-weight:700}'
  +'.tot{font-size:14px;font-weight:800;border-top:1px solid #000;border-bottom:1px solid #000;padding:3px 0;margin:3px 0}'
  +'table{width:100%;border-collapse:collapse}'
  +'th,td{padding:2px 0;font-size:11px;vertical-align:top}'
  +'th{border-bottom:1px solid #000;text-align:right}'
  +'td.n,th.n{width:44%;word-break:break-word}'
  +'td.q,th.q{width:12%;text-align:center}'
  +'td.p,th.p{width:20%;text-align:left;direction:ltr}'
  +'td.t,th.t{width:24%;text-align:left;direction:ltr;font-weight:700}'
  +'.thx{text-align:center;font-weight:700;margin-top:6px}'
  +'@media print{.noprint{display:none!important}}';

 function printReceipt(m){
  var doc='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>إيصال '+esc(m.no||'')+'</title><style>'+CSS80+'</style></head><body>'+html80(m)+'</body></html>';
  /* v704: مفيش window.open — كان بيفتح تاب about:blank جانب الشاشة */
  try{
   var f=document.createElement('iframe');
   f.setAttribute('aria-hidden','true');
   f.style.cssText='position:fixed;left:-9999px;top:0;width:320px;height:640px;border:0';
   document.body.appendChild(f);
   var d=f.contentWindow.document; d.open(); d.write(doc); d.close();
   setTimeout(function(){ try{ f.contentWindow.focus(); f.contentWindow.print() }catch(e){ console.warn('[v675] iframe print',e); say('الطباعة مش متاحة هنا') } setTimeout(function(){try{f.remove()}catch(e){try{window.__swallow&&window.__swallow('L26158',e)}catch(_){}}},60000) },200);
  }catch(e){ console.warn('[v675] iframe',e); say('مقدرناش نجهّز الطباعة: '+errText(e)) }
 }
 function showPreview(m){
  var old=document.getElementById('v675rcpt'); if(old)old.remove();
  var o=document.createElement('div'); o.className='over'; o.id='v675rcpt';
  o.innerHTML='<div class="modal" role="dialog" aria-modal="true" aria-label="إيصال البيع" style="max-width:420px">'
   +'<header><h4>إيصال البيع</h4><button data-x aria-label="إغلاق">×</button></header>'
   +'<div class="mb"><style>'+CSS80+'.v675box{background:#fff;padding:10px;border:1px solid #ddd;border-radius:8px}</style>'
   +'<div class="v675box">'+html80(m)+'</div>'
   +'<div style="display:flex;gap:8px;margin-top:12px">'
   +'<button type="button" class="b p" data-v675print style="flex:1;justify-content:center">طباعة الإيصال</button>'
   +'<button type="button" class="b g" data-x style="flex:0 0 auto">إغلاق</button>'
   +'</div></div></div>';
  document.body.appendChild(o);
  o.addEventListener('click',function(e){
   if(e.target===o||e.target.closest('[data-x]'))return o.remove();
   if(e.target.closest('[data-v675print]')){ e.preventDefault(); e.stopPropagation(); printReceipt(m) }
  },true);
 }
 /* v1484: openReceipt (v1023) اتشالت — دالة ميتة. */

 /* v704: أي دوسة جوّه شاشة البيع (مش على الإيصال نفسه) تقفل الإيصال القديم */
 document.addEventListener('click',function(e){
  var t=e.target;
  if(!t||!t.closest)return;
  if(t.closest('#posReceiptOverlay')||t.closest('#v675rcpt'))return;
  var ov1=document.getElementById('posReceiptOverlay'); if(ov1)ov1.remove();
  var ov2=document.getElementById('v675rcpt'); if(ov2)ov2.remove();
 },true);
 /* الإيصال القديم (3 سطور) بيظهر من بلوك v145 — بنستبدل محتواه بالإيصال الحقيقي */
 var LAST=null;
 window.__rcptClear=function(){LAST=null;try{['posReceiptOverlay','v675rcpt'].forEach(function(id){var o=document.getElementById(id);if(o)o.remove()})}catch(e){console.warn('[v706] rcpt clear',e)}return true};
 function upgradeOverlay(){
  var ov=document.getElementById('posReceiptOverlay');
  if(!ov)return;
  var mb=ov.querySelector('.mb');
  if(!mb||mb.getAttribute('data-v675')==='1')return;
  if(!LAST){return}
  var want=String(ov.getAttribute('data-sale')||'');
  var got=String(LAST.no||'')+'|'+String(LAST.sale||'');
  if(want&&got.indexOf(want)<0){
   /* الإيصال المبني لسه مش بتاع البيعة دي — منترجمهوش بإيصال قديم */
   setTimeout(function(){try{upgradeOverlay()}catch(e){console.warn('[v675] retry upgrade',e)}},250);
   return;
  }
  mb.setAttribute('data-v675','1');
  mb.innerHTML='<div style="background:#fff;padding:10px;border:1px solid #ddd;border-radius:8px">'+html80(LAST)+'</div>'
   +'<div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="b p" data-v675print style="flex:1;justify-content:center">طباعة الإيصال</button></div>';
  var btn=mb.querySelector('[data-v675print]');
  if(btn)btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();printReceipt(LAST)},true);
 }
 var MOB=null;
 try{
  MOB=new MutationObserver(function(){ upgradeOverlay() });
  MOB.observe(document.body,{childList:true});
 }catch(e){console.warn('[v675] observer',e)}

 /* شبكة: التقاط البيع الناجح لبناء الإيصال من البايلود + الرد */
 function wrapFetch(){
  if(typeof window.fetch!=='function')return false;
  if(window.fetch.__v675W)return true;
  var of=window.fetch;
  var w=function(u,o){
   var url=String(u&&u.url?u.url:u);
   var m=url.match(/\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/);
   var name=m?m[1]:'';
   if(name!=='rpc_pos_sale')return of.apply(this,arguments);
   /* v1708 (عيب ١٠١): لو البيعة جاية من شاشة البيع، إيصالها هو اللي يظهر — مش معاينة تانية.
      أي مصدر تاني (الشاشة القديمة) بيفضل ياخد المعاينة زي ما هو. */
   try{ if(window.__posxOwnReceipt){ window.__posxOwnReceipt=0; return of.apply(this,arguments) } }catch(e){}
   var body={};
   try{ body=(o&&o.body&&typeof o.body==='string')?JSON.parse(o.body):{} }catch(e){console.warn('[v675] body',e)}
   try{['posReceiptOverlay','v675rcpt'].forEach(function(id){var o=document.getElementById(id);if(o)o.remove()});LAST=null}catch(e){console.warn('[v706] clear receipt before sale',e)}
   var p=of.apply(this,arguments);
   if(!p||typeof p.then!=='function')return p;
   return p.then(function(res){
    if(res&&res.ok){
     res.clone().json().then(function(j){
      var row=Array.isArray(j)?j[0]:(j||{});
      if(!row||row.ok===false)return;
      var saleNo=String(row.saleNumber||'');
      /* v1487: تشخيص مسار الإيصال — بيقول الرد وصل إزاى ومن غير تخمين */
      try{ console.log('[v1487] receipt-build',JSON.stringify({hasRow:!!row,ok:(row&&row.ok),keys:Object.keys(row||{}),payloadItems:((body&&body.p_items)||[]).length})) }catch(_){}
      var _rid=String(row.invoiceId /* عقد مختلط — الاحتياطى مقصود */ ||row.invoice_id||row.invoiceID||'');/* رقم الفاتورة بس لو uuid فعلاً */
      (_rid?Promise.resolve(_rid):invoiceIdBySale(saleNo)).then(function(id){
       /* v1216: رسالة مطوّر فيها أقواس فاضية وتناقض الرقم اللى على الشاشة. الكاشير
          يقراها فيفتكر إن البيعة نصها فشل ويضغط تانى — والضغطة التانية هى مصدر التكرار. */
       if(!id){
        /* v1487: مفيش رقم فاتورة؟ الإيصال بيتبنى من بايلود البيع + رد rpc_pos_sale.
           الحكم: بعد بيعة ناجحة زرار الطباعة لازم يلاقى إيصال — مش توست اعتذار. */
        try{
         LAST=buildModel(null,body,row);
         if(LAST&&LAST.lines&&LAST.lines.length){
          try{ console.log('[v1487] receipt-build fallback',JSON.stringify({no:LAST.no,sale:LAST.sale,lines:LAST.lines.length,total:LAST.total})) }catch(_){}
          setTimeout(function(){try{upgradeOverlay();if(!document.getElementById('posReceiptOverlay')&&!document.getElementById('v675rcpt'))showPreview(LAST)}catch(e){console.warn('[v1487] show fallback',e)}},150);
          /* بنحاول نجيب التفاصيل الكاملة بعد كده ونحسّن الإيصال لو وصلت */
          try{ invoiceIdBySale(saleNo,1).then(function(id2){ if(!id2)return null; return SB.rpc('rpc_get_invoice_details',{p_invoice_id:id2}) }).then(function(d2){ if(d2){ LAST=buildModel(d2,body,row); try{showPreview(LAST)}catch(_){} } }).catch(function(){}) }catch(_){}
          return;
         }
        }catch(e){ try{console.warn('[v1487] fallback model',e)}catch(_){} }
        window.__rcptSaid=1; say('البيعة اتسجلت'+(saleNo?(' · رقم '+saleNo):'')+' — الإيصال مش جاهز دلوقتى. تقدر تطبعه من «فواتير نقاط البيع».'); return }
       var pr=SB.rpc('rpc_get_invoice_details',{p_invoice_id:id}).catch(function(e){
        var m=(window.__normErr?window.__normErr(e):errText(e));
        try{window.__errClaim&&window.__errClaim('rpc_get_invoice_details',e)}catch(_){}
        console.warn('[v675] details',m);
        var x=new Error('تعذّر تحميل تفاصيل الفاتورة (rpc_get_invoice_details): '+m);
        x.__posFail=1; throw x;
       });
       return Promise.all([company(),pr]);
      }).then(function(a){
       /* v1039: الحماية كانت بتقرا a[1] قبل ما تتأكد إن a موجود — فبترمى قبل ما تحمى */
       if(!a || !a[1] || typeof a[1] !== 'object'){ if(!window.__rcptSaid){ window.__rcptSaid=1; say('البيعة اتسجلت'+(saleNo?(' · رقم '+saleNo):'')+' — تفاصيل الإيصال ماجاتش من الخادم. تقدر تطبعه من «فواتير نقاط البيع».') } return }
       LAST=buildModel(a[1],body,row);
       setTimeout(function(){
        upgradeOverlay();
        if(!document.getElementById('posReceiptOverlay')&&!document.getElementById('v675rcpt'))showPreview(LAST);
       },250);
      }).catch(function(e){
        /* v1030: نسجّل الـstack كامل + السطر اللى وقع، عشان المشكلة تتحل من مكانها */
        var st=String((e&&e.stack)||''); var frame='';
        try{ var ls=st.split('\n'); for(var i=0;i<ls.length;i++){ if(/:\d+:\d+/.test(ls[i])&&ls[i].indexOf('buildModel')>=0){ frame=ls[i].trim(); break } } if(!frame){ for(var j=0;j<ls.length;j++){ if(/:\d+:\d+/.test(ls[j])){ frame=ls[j].trim(); break } } } }catch(_){}
        try{ window.__receiptErr={msg:String((e&&e.message)||e),stack:st,frame:frame,at:new Date().toISOString()} }catch(_){}
        try{ console.error('[v1030] receipt build STACK', st||String(e)) }catch(_){}
        say('البيعة تمت — بس الإيصال مش اتجهّز: '+((e&&e.message)||errText(e))+(frame?(' · السطر: '+frame):''));
      });
     }).catch(function(e){console.warn('[v675] json',e)});
    }
    return res;
   },function(e){ throw e });
  };
  w.__v675W=1; window.fetch=w; return true;
 }
 var t2=0;
 function install(){ var ok=wrapFetch(); if(ok)window.__v675wired=1; return ok }
 if(!install()){(function again(){ if(install())return; if(++t2>60)return; setTimeout(again,250) })()}

 /* v1594: شيلنا المستمع القديم بتاع v675 — كان بيفتح شاشة البيع على طول ويمنع قائمة «نقاط البيع» من الفتح؛ v1267nav بيعمل التنقل صح */
 /* زرار «مرتجع» على صفوف فواتير نقاط البيع */
 function returnModal(invId,label){
  /* v1346: المودال القديم ده كان بيبعت p_items فاضى وبيتجاهل الاختيار.
     بقى يحوّل على التنفيذ الصح (v677) اللى بيعرض سطور الفاتورة ويبعت p_items بكود الصنف. */
  try{ if(typeof window.__v677return==='function'){ window.__v677return(String(invId),String(label||''),'',''); return } }catch(_e){}
  var REASON='';
  var body='<p>مرتجع على '+esc(label||'')+'</p>'
   +'<div class="field2" style="margin-top:10px"><label>نوع المرتجع</label><select class="ctl" id="v675mode"><option value="full">مرتجع كامل</option><option value="part">مرتجع جزئي</option></select></div>'
   +'<div class="field2" style="margin-top:8px"><label>السبب *</label><input class="ctl" id="v675reason" placeholder="سبب المرتجع"></div>'
   +'<div class="field2" style="margin-top:8px"><label>ملاحظات</label><input class="ctl" id="v675notes" placeholder="ملاحظات"></div>'
   +'<div class="mut" id="v675rerr" style="color:#b91c1c;font-size:12px;margin-top:8px"></div>';
  try{
   window.modal('مرتجع فاتورة',body,'تنفيذ المرتجع',function(){
    var r=String(REASON||'').trim();
    if(!r){ say('السبب إلزامي للمرتجع'); return }
    var modeEl=document.getElementById('v675mode');
    var mode=modeEl?String(modeEl.value||'full'):'full';
    if(mode!=='full'){
      /* v1340: المرتجع الجزئي بيتم فى شاشة «مرتجع نقطة البيع» اللى بتعرض سطور البيعة بكمياتها
         (من rpc_sale_returnable) وتسمح بتحديد كمية لكل بند، وتبعت p_items + p_is_full:false. */
      try{ window.__v1340ret=String(invId) }catch(_e){}
      try{ var ov0=document.getElementById('v675mode'); if(ov0){ var _m=ov0.closest('.modal,.over,[role=dialog]'); if(_m&&_m.parentNode) _m.parentNode.removeChild(_m); } }catch(_e){}
      say('اختار كميات المرتجع من سطور البيعة');
      try{ if(typeof openRoute==='function') openRoute('pos-return') }catch(_e){}
      return;
    }
    SB.rpc('rpc_invoice_return',{p_invoice_id:invId,p_items:[],p_is_full:true,p_entry_date:null,p_reason:r,p_notes:''})
     .then(function(res){
      var o=Array.isArray(res)?res[0]:(res||{});
      if(o&&o.ok===false){ say('القاعدة رفضت المرتجع: '+String(o.message||o.error||'مرفوض')); return }
      say('اتسجل المرتجع '+(o.returnNumber||o.ref||o.returnId||''));
      try{ if(typeof window.openRoute==='function')window.openRoute('pos-invoices') }catch(e){console.warn('[v675] reload',e)}
     }).catch(function(e){ var m=errText(e); console.warn('[v675] return',m); say(m) });
   });
   setTimeout(function(){
    var el=document.getElementById('v675reason');
    if(el)el.addEventListener('input',function(){ REASON=el.value });
   },0);
  }catch(e){ console.warn('[v675] return modal',e); say('مقدرناش نفتح المرتجع: '+errText(e)) }
 }
 function injectReturns(){
  if(route()!=='pos-invoices')return;
  var tb=document.querySelector('#tbl tbody'); if(!tb)return;
  var Lx=null; try{Lx=(typeof L!=='undefined')?L:null}catch(e){console.warn('[v675] L',e)}
  var rows=tb.querySelectorAll('tr[data-row]');
  for(var i=0;i<rows.length;i++){
   var tr=rows[i];
   if(tr.querySelector('[data-v675ret]'))continue;
   var ix=Number(tr.getAttribute('data-row'));
   var raw=null; try{ raw=(Lx&&Lx.raw||[])[ix] }catch(e){console.warn('[v675] raw',e)}
   if(!raw||!raw.id)continue;
   var host=tr.cells&&tr.cells[tr.cells.length-1];
   if(!host)continue;
   var b=document.createElement('button');
   b.type='button'; b.className='b sq g'; b.setAttribute('data-v675ret','1');
   b.style.cssText='font-size:11px;padding:2px 7px;margin-inline-start:6px';
   b.textContent='مرتجع'; b.title='مرتجع على الفاتورة';
   (function(id,label){ b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation(); returnModal(id,label) },true) })(String(raw.id),String(raw.invoice_number /* عقد مختلط — الاحتياطى مقصود */ ||raw.invoiceNumber||raw.sale_number||''));
   host.appendChild(b);
  }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v675){
  window.openRoute=function(){
   var ret=_o.apply(this,arguments);
   setTimeout(injectReturns,300); setTimeout(injectReturns,1300);
   return ret;
  };
  try{_o.__v675=1}catch(e){console.warn('[v675] flag',e)}
 }
 document.addEventListener('click',function(e){
  var t=e.target;
  if(!t||!t.closest)return;
  if(t.closest('[data-v675ret]'))return;
  setTimeout(injectReturns,150);
 },true);
})();


;

/* v676: إصلاح دالة الرسائل — #toast كان بيفضل مخفي، فكل رسائل البرنامج كانت بتتكتب في عنصر مش ظاهر */
(function(){
 if(window.__v676)return; window.__v676=1;
 var CUR=null, T=null, LASTTXT='', LASTT=0;

 /* ١) عنصر رسالة خاص بينا — مضمون الظهور */
 function ensure(){
  var el=document.getElementById('v676toast');
  if(el)return el;
  el=document.createElement('div');
  el.id='v676toast';
  el.setAttribute('role','status');
  el.setAttribute('aria-live','polite');
  el.style.cssText='position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:99999;'
   +'background:#1f2a38;color:#fff;border-radius:10px;padding:11px 18px;font-size:13.5px;line-height:1.5;'
   +'box-shadow:0 10px 30px rgba(0,0,0,.28);max-width:min(560px,92vw);display:none;direction:rtl;text-align:center';
  document.body.appendChild(el);
  return el;
 }
 function show(msg,kind){
  var s=String(msg==null?'':msg).trim();
  if(!s)return;
  var now=Date.now();
  /* v1494: نفس النص مرتين = توست واحد. النافذة بقت 3 ثوانى زى toast الأصلى،
     وكانت 900ms فكانت رسالة واحدة بتظهر مرتين (الأصلية مخفية والنسخة التانية ظاهرة). */
  if(s===LASTTXT&&(now-LASTT)<3000)return;
  LASTTXT=s; LASTT=now;
  try{
   var el=ensure();
   el.textContent=s;
   el.style.display='block';
   el.style.opacity='1';
   el.style.background=(kind==='err')?'#7f1d1d':'#1f2a38';
   el.style.visibility='visible';
   try{
    var t0=document.getElementById('toast');
    if(t0&&String(t0.textContent||'').trim()===s){ t0.hidden=true; t0.style.display='none'; t0.__v676shown=0 }
   }catch(e){ console.warn('[v676] hide dup',e) }
   clearTimeout(T);
   T=setTimeout(function(){ try{ el.style.display='none' }catch(e){console.warn('[v676] hide',e)} },3600);
  }catch(e){ console.warn('[v676] show',e) }
 }
 window.__v676toast=show;

 /* ٢) استبدال window.toast بدالة مضمونة */
 function installToast(){
  if(typeof window.toast!=='function')return false;
  if(window.toast.__v676)return true;
  var orig=window.toast;
  var w=function(m){
   show(m,'ok');
   try{ return orig.apply(window,arguments) }catch(e){ console.warn('[v676] orig toast',e) }
  };
  w.__v676=1; w.__orig=orig;
  try{ window.toast=w }catch(e){ console.warn('[v676] set toast',e); return false }
  return true;
 }

 /* ٣) أي حد بيكتب في #toast مباشرة (banner/say) — نضمن إنه يظهر */
 function forceVisible(){ return; /* v1085: الموتاسيون كان بيعيد إظهار #toast بعد ما toast تخفيه — بنوقفه */
  try{
   var t=document.getElementById('toast');
   if(!t)return;
   var txt=String(t.textContent||'').trim();
   if(!txt)return;
   if(txt===LASTTXT&&t.__v676shown)return;
   t.__v676shown=1;
   LASTTXT=txt;
   try{ var mine=document.getElementById('v676toast'); if(mine&&mine.style.display==='block'&&String(mine.textContent||'').trim()===txt){ t.hidden=true; t.style.display='none'; return } }catch(e){ console.warn('[v676] dup check',e) }
   if(t.hasAttribute('hidden'))t.removeAttribute('hidden');
   t.hidden=false;
   t.style.display='block';
   t.style.opacity='1';
   t.style.zIndex='99998';
   clearTimeout(t.__v676t);
   t.__v676t=setTimeout(function(){ try{ t.hidden=true; t.style.display='none' }catch(e){console.warn('[v676] force hide',e)} },3600);
  }catch(e){ console.warn('[v676] forceVisible',e) }
 }
 function styleOverride(){
  try{
   if(document.getElementById('v676css'))return;
   var st=document.createElement('style'); st.id='v676css';
   st.textContent='#toast:not([hidden]){display:block !important;opacity:1 !important;z-index:99998 !important}'
    +'#toast[hidden]{display:none !important}';
   document.head.appendChild(st);
  }catch(e){ console.warn('[v676] css',e) }
 }

 var MO=null;
 function watchToast(){
  var t=document.getElementById('toast');
  if(!t||MO)return;
  try{
   MO=new MutationObserver(function(){ forceVisible() });
   MO.observe(t,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  }catch(e){ console.warn('[v676] watch',e) }
 }

 styleOverride();
 var tries=0;
 (function boot(){
  var a=installToast();
  watchToast();
  if(a&&MO)return;
  if(++tries>80){ console.warn('[v676] toast element/function مش ظاهر'); return }
  setTimeout(boot,250);
 })();
 document.addEventListener('click',function(){ try{ installToast(); watchToast(); forceVisible() }catch(e){console.warn('[v676] click',e)} },true);

 /* ٣ب) فشل نداء مالي: نعرض نص الرفض حتى لو النداء اتعمل من غير واجهة */
 function wrapFail(){
  if(typeof window.fetch!=='function'||window.fetch.__v676F)return true;
  var FIN=['rpc_receipt_voucher','rpc_payment_voucher','rpc_payment_order_save','rpc_journal_entry_create_try','rpc_create_invoice','rpc_create_quotation','rpc_sales_order_create','rpc_create_purchase_invoice','rpc_record_return','rpc_invoice_return','rpc_pos_sale','rpc_shift_open','rpc_shift_close','rpc_bulk_void_invoices'];
  var of=window.fetch;
  var w=function(u,o){
   var url=String(u&&u.url?u.url:u);
   var m=url.match(/\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/);
   var name=m?m[1]:'';
   var p=of.apply(this,arguments);
   if(!name||FIN.indexOf(name)<0||!p||typeof p.then!=='function')return p;
   return p.then(function(res){
    if(res&&!res.ok){
     try{
      res.clone().json().then(function(j){
       var msg=String((j&&(j.message||j.error_description||j.hint||j.details))||'').trim();
       show(msg||('مرفوض: '+name),'err');
      }).catch(function(e){ console.warn('[v676] fail body',e); show('مرفوض: '+name,'err') });
     }catch(e){ console.warn('[v676] fail res',e) }
    }
    return res;
   },function(e){ throw e });
  };
  w.__v676F=1; window.fetch=w; return true;
 }
 wrapFail();
 document.addEventListener('click',function(){ try{ wrapFail() }catch(e){console.warn('[v676] rearm fail',e)} },true);

 /* ٤) تقليل تكرار لوج الحفظ المالي (كان بيتكرر 3 مرات لنداء واحد) */
 try{
  var _log=console.log;
  var seen={};
  console.log=function(){
   var a=arguments;
   if(a&&typeof a[0]==='string'&&a[0].indexOf('[v674]')===0){
    var k=String(a[0])+'|'+String(a[1]||'');
    var n=Date.now();
    if(seen[k]&&(n-seen[k])<400)return;
    seen[k]=n;
   }
   return _log.apply(console,a);
  };
 }catch(e){ console.warn('[v676] log',e) }
})();


;

/* v677: مرتجع نقطة البيع — اختيار الفاتورة من rpc_pos_invoices_list بالـid، كامل أو جزئي، بسبب إلزامي */
(function(){
 if(window.__v677)return; window.__v677=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v677]',m)}catch(e){console.warn('[v677] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function money(v){var n=Number(v||0);return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function num(v){return v==null?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}

 var BLOCK_ST={void:1,voided:1,cancelled:1,canceled:1,returned:1,ملغية:1,ملغي:1,مرتجع:1,'مردود':1};
 function notReturnable(inv){
  if(!inv)return 'الفاتورة مش موجودة';
  if(inv.voided===true||inv.isVoided===true)return 'الفاتورة ملغية';
  var st=String(inv.status||inv.docStatus||inv.doc_status||'').trim();
  if(st&&BLOCK_ST[st])return 'الفاتورة '+st;
  if(inv.returned===true||inv.isReturned===true)return 'الفاتورة اتارجعت قبل كده';
  if(Number(inv.remaining)===0&&Number(inv.total)>0&&inv.paid===true)return ''; /* مدفوعة بالكامل مش مانع للارتجاع */
  return '';
 }
 function overlay(html,onClick){
  var old=document.getElementById('v677box'); if(old)old.remove();
  var o=document.createElement('div'); o.className='over'; o.id='v677box';
  o.innerHTML='<div class="modal" role="dialog" aria-modal="true" style="max-width:760px">'+html+'</div>';
  document.body.appendChild(o);
  /* v1347: المودال بقى فيه زرار قفل بتاع البرنامج + الزرار بتاعنا = اتنين × . بنسيب واحد. */
  try{
   var _fixH=function(){
    try{
     var _hb=[].slice.call(o.querySelectorAll('header button'));
     if(_hb.length<2) return;
     /* نسيب الزرار الكبير (بتاع البرنامج) ونخفى الصغير (بتاعنا) */
     var _big=_hb[0], _sz=function(b){var r=b.getBoundingClientRect();return r.width*r.height};
     for(var _k=1;_k<_hb.length;_k++){ if(_sz(_hb[_k])>_sz(_big)) _big=_hb[_k] }
     _big.setAttribute('data-x','');
     _big.style.display='';
     _hb.forEach(function(b){ if(b!==_big) b.style.display='none' });
    }catch(_e){}
   };
   _fixH(); setTimeout(_fixH,80); setTimeout(_fixH,400);
   try{ new MutationObserver(_fixH).observe(o,{childList:true,subtree:true}) }catch(_e){}
  }catch(_e){}
  o.addEventListener('click',function(e){
   if(e.target===o||(e.target.closest&&e.target.closest('[data-x]'))){ e.stopPropagation(); o.remove(); return }
   if(onClick)onClick(e,o);
  },true);
  return o;
 }

 /* ===== ١) اختيار الفاتورة ===== */
try{window.__v677pickInvoice=pickInvoice;window.__v677openReturn=openReturn;}catch(e){}
 function pickInvoice(){
  overlay('<header><h4>مرتجع نقطة البيع</h4><button data-x aria-label="إغلاق">×</button></header>'
   +'<div class="mb"><div class="mut" style="margin-bottom:8px">بيتم التحميل…</div></div>');
  SB.rpc('rpc_pos_invoices_list',{p_terminal_id:null,p_shift_id:null,p_from:null,p_to:null,p_payment_method:null,p_page:1,p_size:50})
   .then(function(r){
    var rows=rowsOf(r);
    if(!rows.length){
     overlay('<header><h4>مرتجع نقطة البيع</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb"><div class="mut">مفيش فواتير نقاط بيع مسجّلة.</div></div>');
     return;
    }
    var h='<header><h4>مرتجع نقطة البيع — اختار الفاتورة</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb">';
    h+='<div class="tw"><table style="width:100%"><thead><tr><th>الفاتورة</th><th>التاريخ</th><th>الإجمالي</th><th>الحالة</th><th></th></tr></thead><tbody>';
    rows.forEach(function(x){
     var id=String(x.invoice_id /* عقد مختلط — الاحتياطى مقصود */ ||x.invoiceId||'');
     var no=String(x.invoice_number /* عقد مختلط — الاحتياطى مقصود */ ||x.invoiceNumber||x.sale_number /* عقد مختلط — الاحتياطى مقصود */ ||x.saleNumber||'');
     var dt=String(x.saleDate /* عقد مختلط — الاحتياطى مقصود */ ||x.sale_date||x.invoice_date /* عقد مختلط — الاحتياطى مقصود */ ||x.invoiceDate||'').slice(0,16).replace('T',' ');
     var tot=x.total!=null?x.total:x.grandTotal;
     var why=notReturnable(x);
     if(!id)why='الفاتورة مش مربوطة ببيعة (invoice_id مش موجود)';
     h+='<tr data-inv="'+esc(id)+'"><td dir="ltr">'+esc(no||id)+'</td><td dir="ltr">'+esc(dt)+'</td><td dir="ltr">'+num(tot)+'</td><td>'+esc(String(x.status||x.doc_status||'—'))+'</td>'
      +'<td>'+(why?('<button class="b sq g" type="button" disabled title="'+esc(why)+'" style="font-size:11px;padding:2px 7px">مرتجع</button><small class="mut" style="margin-inline-start:6px">'+esc(why)+'</small>')
              :('<button class="b p" type="button" data-v677pick="'+esc(id)+'" data-no="'+esc(no)+'" data-kind="'+esc(String(x.paymentKind||x.pm_kind||''))+'" data-shift="'+esc(String(x.shiftId /* عقد مختلط — الاحتياطى مقصود */ ||x.shift_id||''))+'" style="font-size:11px;padding:2px 8px">مرتجع</button>'))+'</td></tr>';
    });
    h+='</tbody></table></div></div>';
    overlay(h,function(e,o){
     var b=e.target.closest&&e.target.closest('[data-v677pick]');
     if(!b)return;
     e.preventDefault(); e.stopPropagation();
     o.remove();
     openReturn(String(b.getAttribute('data-v677pick')),String(b.getAttribute('data-no')||''),String(b.getAttribute('data-kind')||''),String(b.getAttribute('data-shift')||''));
    });
   })
   .catch(function(e){
    var m=errText(e);
    console.warn('[v677] invoices',m);
    overlay('<header><h4>مرتجع نقطة البيع</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb"><div style="color:#b91c1c">مقدرناش نحمّل الفواتير: '+esc(m)+'</div></div>');
    say('مقدرناش نحمّل فواتير نقاط البيع: '+m);
   });
 }

 /* ===== ٢) شاشة المرتجع ===== */
 function openReturn(id,no,kind,shift){
  overlay('<header><h4>مرتجع — '+esc(no||id)+'</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb"><div class="mut">بيتم تحميل سطور الفاتورة…</div></div>');
  SB.rpc('rpc_get_invoice_details',{p_invoice_id:id}).then(function(det){
   var items=(det&&(det.items||det.lines))||[];
   var inv=(det&&det.invoice)||{};
   var why=notReturnable(inv);
   if(why){ overlay('<header><h4>مرتجع — '+esc(no||id)+'</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb"><div style="color:#b91c1c">مش ممكن: '+esc(why)+'</div></div>'); return }
   if(!items.length){ overlay('<header><h4>مرتجع — '+esc(no||id)+'</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb"><div class="mut">الفاتورة مالهاش سطور.</div></div>'); return }
   var h='<header><h4>مرتجع — '+esc(no||id)+'</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb">';
   h+='<div class="field2"><label><input type="checkbox" id="v677full" checked> مرتجع كامل للفاتورة</label><small class="mut">لو شيلت العلامة، اختار الكميات في الجدول.</small></div>';
   h+='<div class="tw" style="margin-top:10px"><table style="width:100%;table-layout:fixed"><colgroup><col style="width:34%"><col style="width:17%"><col style="width:21%"><col style="width:28%"></colgroup><thead><tr><th style="white-space:normal;font-size:11px;padding:3px 2px;line-height:1.25">الصنف</th><th style="white-space:normal;font-size:11px;padding:3px 2px;line-height:1.25">الكمية</th><th style="white-space:normal;font-size:11px;padding:3px 2px;line-height:1.25">السعر</th><th style="white-space:normal;font-size:11px;padding:3px 2px;line-height:1.25">المرتجع</th></tr></thead><tbody>';
   items.forEach(function(x,i){
    var nm=String(x.productName||x.name||x.variantCode /* عقد مختلط — الاحتياطى مقصود */ ||x.variant_code||'');
    var q=Number(x.quantity!=null?x.quantity:x.qty||0);
    var pr=Number(x.unitPrice!=null?x.unitPrice:(x.price!=null?x.price:0));
    h+='<tr><td>'+esc(nm)+'</td><td dir="ltr">'+q+'</td><td dir="ltr">'+money(pr)+'</td>'
     +'<td><input class="ctl" data-v677q="'+i+'" inputmode="decimal" value="'+q+'" style="width:100%;max-width:64px" aria-label="كمية المرتجع"></td></tr>';
   });
   h+='</tbody></table></div>';
   h+='<div class="field2" id="v677trWrap" style="margin-top:10px" hidden><label id="v677trLbl">الخزنة اللي هترجع منها الفلوس</label><select class="ctl" id="v677tr"><option value="">بيتم التحميل…</option></select><small class="mut" id="v677trHint"></small></div>';
   h+='<div class="field2" style="margin-top:10px"><label>السبب *</label><input class="ctl" id="v677why" placeholder="سبب المرتجع (إلزامي)"></div>';
   h+='<div class="field2" style="margin-top:8px"><label>ملاحظات</label><input class="ctl" id="v677notes" placeholder="ملاحظات"></div>';
   h+='<div class="mut" id="v677err" style="color:#b91c1c;font-size:12.5px;margin-top:8px"></div>';
   h+='<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="b g" type="button" data-x>إلغاء</button><button class="b p" type="button" id="v677go">تنفيذ المرتجع</button></div>';
   h+='</div>';
   var o=overlay(h,function(){});
   /* v685: الخزنة — نقدي: مطلوبة · آجل/بنك/محفظة: متتبعتش خالص · مش معروف: اختيارية */
   var KIND=String(kind||'').trim();
   var isCash=/^نقد/.test(KIND);
   var isCredit=/آجل/.test(KIND);
   var isBank=/بنك|محفظ/.test(KIND);
   var trWrap=o.querySelector('#v677trWrap'), trSel=o.querySelector('#v677tr'), trLbl=o.querySelector('#v677trLbl'), trHint=o.querySelector('#v677trHint');
   if(trWrap&&(isCash||(!isCredit&&!isBank))){
    trWrap.hidden=false;
    if(trLbl)trLbl.textContent=isCash?'الخزنة اللي هترجع منها الفلوس *':'الخزنة (لو البيعة نقدية)';
    if(trHint)trHint.textContent=isCash?'نقدي — لازم تحدد الخزنة':'نوع دفع البيعة مش معروف — لو نقدية اختار الخزنة، ولو آجل/بنك سيبها فاضية';
    SB.rpc('rpc_treasury_accounts_list',{p_include_inactive:false}).then(function(res){
     var rows=(res&&(res.rows||res.data))||[];
     if(!trSel)return;
     if(!rows.length){ trSel.innerHTML='<option value="">مفيش خزائن مسجلة</option>'; if(trHint)trHint.textContent='مفيش خزائن — اعمل خزنة من شاشة الحسابات البنكية والخزائن'; return }
     trSel.innerHTML='<option value="">اختار الخزنة…</option>'+rows.map(function(t){
      return '<option value="'+esc(String(t.id||''))+'">'+esc(String(t.name||t.id||''))+(t.accountLinked===false?' — مش مربوطة بحساب':'')+'</option>';
     }).join('');
     var first=rows.filter(function(t){return t.isActive!==false})[0]||rows[0];
     if(first&&first.id){ trSel.value=String(first.id); console.log('[v685] خزنة افتراضية:',String(first.name||''),String(first.id)); }
     if(isCash&&!trSel.value&&trHint)trHint.textContent='اختار الخزنة يدويًا';
    }).catch(function(e){
     if(trSel)trSel.innerHTML='<option value="">تعذّر تحميل الخزائن</option>';
     if(trHint)trHint.textContent='تعذّر تحميل الخزائن: '+errText(e);
     console.warn('[v685] treasury list:',e&&e.message);
    });
   }
   var full=o.querySelector('#v677full');
   if(full)full.addEventListener('change',function(){
    var on=full.checked;
    [].slice.call(o.querySelectorAll('[data-v677q]')).forEach(function(inp,i){
     var q=Number(items[i]&&(items[i].quantity!=null?items[i].quantity:items[i].qty)||0);
     inp.value=on?q:0; inp.disabled=on;
    });
   });
   var go=o.querySelector('#v677go');
   if(go)go.addEventListener('click',function(ev){
    ev.preventDefault(); ev.stopPropagation();
    if(go.__busy){ console.log('[v684] اتلغى ضغط مكرر على تنفيذ المرتجع'); return }
    go.__busy=true; go.disabled=true; var goTxt=go.textContent; go.textContent='جارٍ التنفيذ…';
    function free(){ go.__busy=false; go.disabled=false; go.textContent=goTxt; }
    var err=o.querySelector('#v677err');
    var whyTxt=String((o.querySelector('#v677why')||{}).value||'').trim();
    var notes=String((o.querySelector('#v677notes')||{}).value||'').trim();
    if(!whyTxt){ if(err)err.textContent='السبب إلزامي'; var w=o.querySelector('#v677why'); if(w)w.focus(); free(); return }
    var isFull=!!(full&&full.checked);
    var sel=[];
    if(isFull){
     items.forEach(function(x){
      var vc=String(x.variantCode /* عقد مختلط — الاحتياطى مقصود */ ||x.variant_code||x.code||'');
      var q=Number(x.quantity!=null?x.quantity:(x.qty!=null?x.qty:0));
      if(vc&&q>0)sel.push({variant_code:vc,qty:q});
     });
     if(!sel.length){ if(err)err.textContent='الفاتورة مالهاش سطور بكود صنف — مش هينفع مرتجع'; free(); return }
    } else {
     var qs=o.querySelectorAll('[data-v677q]');
     for(var i=0;i<qs.length;i++){
      var v=Number(String(qs[i].value||'').replace(/,/g,''));
      var max=Number(items[i]&&(items[i].quantity!=null?items[i].quantity:items[i].qty)||0);
      if(!isFinite(v)||v<0){ if(err)err.textContent='كمية غير صحيحة في السطر '+(i+1); free(); return }
      if(v>max){ if(err)err.textContent='الكمية في السطر '+(i+1)+' أكبر من المتاح ('+max+')'; free(); return }
      if(v>0){
       var vc=String(items[i].variantCode||items[i].variant_code||items[i].code||'');
       if(!vc){ if(err)err.textContent='السطر '+(i+1)+' مالوش كود صنف — مش هينفع ارتجاع جزئي'; free(); return }
       sel.push({variant_code:vc,qty:v});
      }
     }
     if(!sel.length){ if(err)err.textContent='اختار كمية في سطر واحد على الأقل'; free(); return }
    }
    if(err)err.textContent='';
    var trId=trSel?String(trSel.value||''):'';
    if(isCash&&!trId){ if(err)err.textContent='اختار الخزنة اللي هترجع منها الفلوس'; if(trSel&&trSel.focus)trSel.focus(); free(); return }
    var args={p_invoice_id:id,p_items:sel,p_is_full:isFull,p_entry_date:null,p_reason:whyTxt,p_notes:notes};
    if(isCash||(!isCredit&&!isBank&&trId))args.p_treasury_account_id=trId;
    console.log('[v685] rpc_invoice_return · invoice_id='+id+' · items='+sel.length+' · kind='+(KIND||'؟')+' · treasury='+(args.p_treasury_account_id||'مش مبعوتة'));
    SB.rpc('rpc_invoice_return',args)
     .then(function(res){
      var r=Array.isArray(res)?res[0]:(res||{});
      if(r&&r.ok===false){ var m=String(r.message||r.error||'مرفوض'); if(err)err.textContent=m; say(m); free(); return }
      var no2=r.returnNumber /* عقد مختلط — الاحتياطى مقصود */ ||r.return_number||r.ref||r.returnId||r.number||'';
      say('اتسجل المرتجع'+(no2?(' · '+no2):'')+(r.total!=null?(' · '+num(r.total)):''));
      o.remove();
      try{ if(route()==='pos-invoices')window.openRoute('pos-invoices') }catch(e){console.warn('[v677] reload',e)}
     })
     .catch(function(e){
      var m=errText(e);
      console.warn('[v677] invoice_return:',m);
      if(err)err.textContent=m;
      say(m);
      free();
     });
   });
  }).catch(function(e){
   var m=errText(e);
   console.warn('[v677] details',m);
   overlay('<header><h4>مرتجع</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb"><div style="color:#b91c1c">مقدرناش نقرا سطور الفاتورة: '+esc(m)+'</div></div>');
   say('مقدرناش نقرا سطور الفاتورة: '+m);
  });
 }
 window.__v677return=openReturn;

 /* ===== ٣) الزرار في شاشة فواتير نقاط البيع ===== */
 function btn(){
  if(route()!=='pos-invoices')return;
  var s=document.getElementById('screen'); if(!s)return;
  var head=s.querySelector('.phead .acts'); if(!head)return;
  if(head.querySelector('[data-v677btn]'))return;
  var b=document.createElement('button');
  b.type='button'; b.className='b p'; b.setAttribute('data-v677btn','1');
  b.textContent='مرتجع';
  b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); pickInvoice() },true);
  head.appendChild(b);
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v677){
  window.openRoute=function(){
   var ret=_o.apply(this,arguments);
   setTimeout(btn,300); setTimeout(btn,1200);
   return ret;
  };
  try{_o.__v677=1}catch(e){console.warn('[v677] flag',e)}
 }
 document.addEventListener('click',function(e){
  var t=e.target;
  if(!t||!t.closest)return;
  if(t.closest('[data-v677btn]'))return;
  setTimeout(btn,200);
 },true);
})();


;

/* v678: جدول اتصالات المتاجر (ربط المتاجر) — عرض الحالة وآخر مزامنة + حذف ناعم */
(function(){
 if(window.__v678)return; window.__v678=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v678]',m)}catch(e){console.warn('[v678] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function dt(v){
  if(!v)return 'لم يُسجَّل';
  try{ var d=new Date(v); if(isNaN(d.getTime()))return String(v).slice(0,16);
   var p=function(x){return ('0'+x).slice(-2)};
   return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
  }catch(e){ console.warn('[v678] dt',e); return String(v).slice(0,16) }
 }
 var CACHE=null, LOADING=0;
 function onScreen(){ var r=route(); return r==='stores'||r==='eo-store'||r==='store-link' }
 function load(){
  if(CACHE)return Promise.resolve(CACHE);
  if(LOADING||!window.SB||typeof SB.rpc!=='function')return Promise.resolve([]);
  LOADING=1;
  return SB.rpc('rpc_store_connections_list',{p_store_id:null}).then(function(r){
   CACHE=rowsOf(r); LOADING=0; return CACHE;
  }).catch(function(e){
   LOADING=0; console.warn('[v678] list',errText(e));
   say('تعذّر تحميل اتصالات المتاجر: '+errText(e));
   return [];
  });
 }
 function card(){
  if(!onScreen())return;
  var s=document.getElementById('screen'); if(!s)return;
  var host=document.getElementById('v678stores');
  if(!host){
   host=document.createElement('div'); host.id='v678stores'; host.className='card sec'; host.style.cssText='margin-top:14px';
   host.innerHTML='<div class="top"><h4>اتصالات المتاجر المحفوظة</h4><small class="mut" id="v678cnt">بيتم التحميل…</small></div><div id="v678body" class="mut" style="padding:8px">…</div>';
   s.appendChild(host);
  }
  load().then(paint);
 }
 function paint(list){
  var b=document.getElementById('v678body'), c=document.getElementById('v678cnt');
  if(!b)return;
  list=CACHE||list||[];
  if(c)c.textContent=list.length+' اتصال';
  if(!list.length){ b.innerHTML='<span class="mut">مفيش اتصالات متاجر محفوظة.</span>'; return }
  var h='<div class="tw"><table style="width:100%"><thead><tr><th>القناة</th><th>الحساب</th><th>الحالة</th><th>آخر مزامنة</th><th></th></tr></thead><tbody>';
  list.forEach(function(x){
   var id=String(x.id||'');
   var prov=String(x.provider||x.channel||'—');
   var acc=String(x.account_label /* عقد مختلط — الاحتياطى مقصود */ ||x.accountLabel||'—');
   var st=String(x.status||'—');
   var sync=dt(x.last_sync_at /* عقد مختلط — الاحتياطى مقصود */ ||x.lastSyncAt);
   var err=String(x.last_error /* عقد مختلط — الاحتياطى مقصود */ ||x.lastError||'');
   h+='<tr data-id="'+esc(id)+'"><td>'+esc(prov)+'</td><td>'+esc(acc)+'</td><td>'+esc(st)
    +(err?('<br><small class="mut" style="color:#b45309">'+esc(err.slice(0,80))+'</small>'):'')+'</td>'
    +'<td dir="ltr">'+esc(sync)+'</td>'
    +'<td><button class="b sq g" type="button" data-v678del="'+esc(id)+'" data-prov="'+esc(prov)+'" style="font-size:11px;padding:2px 7px">حذف</button></td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function doDelete(id,reason){
  var args={p_id:String(id)};
  if(reason)args.p_reason=reason;
  SB.rpc('rpc_store_connection_delete',args).then(function(r){
   var o=Array.isArray(r)?r[0]:(r||{});
   if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
   say('اتحذف اتصال المتجر');
   CACHE=null; card();
  }).catch(function(e){
   var m=errText(e);
   console.warn('[v678] delete',m);
   say(m);
  });
 }
 function ask(id,prov){
  var WHY='';
  var body='<p>هيتم حذف اتصال «'+esc(prov||'')+'» حذف ناعم. لو عليه مستندات مربوطة، القاعدة هترفض وهنعرض السبب زي ما رجع.</p>'
   +'<div class="field2" style="margin-top:10px"><label>السبب (اختياري)</label><input class="ctl" id="v678why" placeholder="سبب الحذف"></div>';
  try{
   if(typeof window.modal==='function'){
    window.modal('حذف اتصال متجر',body,'تأكيد الحذف',function(){ doDelete(id,WHY) });
    setTimeout(function(){
     var el=document.getElementById('v678why');
     if(el)el.addEventListener('input',function(){ WHY=String(el.value||'').trim() });
    },0);
    return;
   }
  }catch(e){console.warn('[v678] modal',e)}
  window.__cfm('حذف اتصال «'+(prov||'')+'»؟',function(){doDelete(id,'')});
 }
 document.addEventListener('click',function(e){
  var t=e.target;
  if(!t||!t.closest)return;
  var b=t.closest('[data-v678del]');
  if(!b)return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  ask(String(b.getAttribute('data-v678del')||''),String(b.getAttribute('data-prov')||''));
 },true);
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v678){
  window.openRoute=function(){
   var ret=_o.apply(this,arguments);
   setTimeout(card,300); setTimeout(card,1400);
   return ret;
  };
  try{_o.__v678=1}catch(e){console.warn('[v678] flag',e)}
 }
 setTimeout(card,900);
})();

/* v678ب: شاشة الفروع — قايمة + إضافة/تعديل + حذف ناعم (rpc_branches_list / rpc_branch_save / rpc_branch_delete) */
(function(){
 if(window.__v678b)return; window.__v678b=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v678]',m)}catch(e){console.warn('[v678] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 var ROWS=null, LOADING=0;

 function shell(){
  return '<div class="phead"><div class="ptitle"><h2>الفروع</h2><span class="count" id="v678bCnt">…</span></div>'
   +'<div class="acts"><button class="b p" type="button" data-v678badd>فرع جديد</button><button class="b g" type="button" data-v678brel>تحديث</button></div></div>'
   +'<div class="note">الفروع بتُستخدم في المستندات والتقارير والبيانات القانونية. الحذف ناعم — أي فرع عليه مستندات هيرفضه القاعدة بسبب مكتوب.</div>'
   +'<div id="v678bBody" class="card sec" style="margin-top:12px;padding:10px"><span class="mut">بيتم التحميل…</span></div>';
 }
 function load(force){
  if(LOADING)return Promise.resolve(ROWS||[]);
  if(ROWS&&!force)return Promise.resolve(ROWS);
  LOADING=1;
  return SB.rpc('rpc_branches_list',{p_search:null,p_include_inactive:true,p_page:1,p_size:100}).then(function(r){
   ROWS=(Array.isArray(r)?r:((r&&r.rows)||[])); LOADING=0; return ROWS;
  }).catch(function(e){
   LOADING=0; var m=errText(e); console.warn('[v678] branches',m); say('تعذّر تحميل الفروع: '+m); ROWS=[]; return [];
  });
 }
 function paint(){
  var b=document.getElementById('v678bBody'), c=document.getElementById('v678bCnt');
  if(!b)return;
  var list=ROWS||[];
  if(c)c.textContent=list.length;
  if(!list.length){ b.innerHTML='<span class="mut">مفيش فروع مسجّلة.</span>'; return }
  var h='<div class="tw"><table style="width:100%"><thead><tr><th>الفرع</th><th>الهاتف</th><th>العنوان</th><th>نشط</th><th></th></tr></thead><tbody>';
  list.forEach(function(x){
   var id=String(x.id||'');
   h+='<tr data-id="'+esc(id)+'"><td>'+esc(String(x.name||'—'))+'</td><td dir="ltr">'+esc(String(x.phone||'—'))+'</td>'
    +'<td>'+esc(String(x.address||'—')).slice(0,60)+'</td><td>'+((x.isActive===false)?'لا':'نعم')+'</td>'
    +'<td style="white-space:nowrap"><button class="b sq g" type="button" data-v678bedit="'+esc(id)+'" style="font-size:11px;padding:2px 7px">تعديل</button>'
    +'<button class="b sq g" type="button" data-v678bdel="'+esc(id)+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px">حذف</button></td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function find(id){ var l=ROWS||[]; for(var i=0;i<l.length;i++)if(String(l[i].id)===String(id))return l[i]; return null }
 function form(rec){
  var isNew=!rec;
  var r=rec||{};
  var body='<div class="field2"><label>اسم الفرع *</label><input class="ctl" id="v678bName" value="'+esc(r.name||'')+'"></div>'
   +'<div class="field2" style="margin-top:8px"><label>الهاتف</label><input class="ctl" id="v678bPhone" inputmode="tel" value="'+esc(r.phone||'')+'"></div>'
   +'<div class="field2" style="margin-top:8px"><label>العنوان</label><input class="ctl" id="v678bAddr" value="'+esc(r.address||'')+'"></div>'
   +'<div class="field2" style="margin-top:8px"><label><input type="checkbox" id="v678bActive" '+((r.isActive===false)?'':'checked')+'> نشط</label></div>'
   +'<div class="mut" id="v678bErr" style="color:#b91c1c;font-size:12.5px;margin-top:8px"></div>';
  var EL={};
  try{
   window.modal(isNew?'فرع جديد':'تعديل فرع',body,'حفظ',function(){
    var nm=String((EL.name&&EL.name.value)||'').trim();
    if(!nm){ say('اسم الفرع مطلوب'); return }
    var args={p_id:isNew?null:String(r.id||''),p_name:nm,
      p_address:String((EL.addr&&EL.addr.value)||'').trim()||null,
      p_phone:String((EL.phone&&EL.phone.value)||'').trim()||null,
      p_is_active:!!(EL.active&&EL.active.checked)};
    SB.rpc('rpc_branch_save',args).then(function(res){
     var o=Array.isArray(res)?res[0]:(res||{});
     if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
     say(isNew?'اتضاف الفرع «'+nm+'»':'اتعدّل الفرع «'+nm+'»');
     load(true).then(paint);
    }).catch(function(e){ var m=errText(e); console.warn('[v678] branch_save',m); say(m) });
   });
   setTimeout(function(){
    EL.name=document.getElementById('v678bName');
    EL.phone=document.getElementById('v678bPhone');
    EL.addr=document.getElementById('v678bAddr');
    EL.active=document.getElementById('v678bActive');
    if(EL.name)EL.name.focus();
   },0);
  }catch(e){ console.warn('[v678] form',e); say('مقدرناش نفتح الفورم: '+errText(e)) }
 }
 function askDel(id){
  var rec=find(id); var nm=String((rec&&rec.name)||'');
  var WHY='', DELWHY=null;
  var body='<p>هيتم حذف الفرع «'+esc(nm)+'» حذف ناعم. لو عليه مستندات مربوطة، القاعدة هترفض وهنعرض السبب زي ما رجع.</p>'
   +'<div class="field2" style="margin-top:10px"><label>السبب (اختياري)</label><input class="ctl" id="v678bWhy" placeholder="سبب الحذف"></div>';
  try{
   window.modal('حذف فرع',body,'تأكيد الحذف',function(){
    var _why=String((WHY||(DELWHY&&DELWHY.value)||'')).trim();
    var args={p_id:String(id)};
    if(_why)args.p_reason=_why;
    SB.rpc('rpc_branch_delete',args).then(function(r){
     var o=Array.isArray(r)?r[0]:(r||{});
     if(o&&o.ok===false){ var _m=String(o.message||o.error||'مرفوض'); console.warn('[v678] branch_delete (تفصيل):',_m); say('القاعدة رفضت: '+(window.__v679soften?window.__v679soften(_m):_m)); return }
     say('اتحذف الفرع «'+nm+'»');
     load(true).then(paint);
    }).catch(function(e){ var m=errText(e); console.warn('[v678] branch_delete (تفصيل):',m); say(window.__v679soften?window.__v679soften(m):m) });
   });
   setTimeout(function(){
    DELWHY=document.getElementById('v678bWhy');
    if(DELWHY)DELWHY.addEventListener('input',function(){ WHY=String(DELWHY.value||'').trim() });
   },0);
  }catch(e){ console.warn('[v678] askDel',e); say('مقدرناش نفتح الحذف: '+errText(e)) }
 }
 function routeName(){ try{ return String(typeof ROUTE!=='undefined'?(ROUTE||''):'') }catch(e){ return '' } }
 function enter(){
  if(routeName()!=='branches')return;
  var s=document.getElementById('screen'); if(!s)return;
  if(!document.getElementById('v678bBody')){ s.innerHTML=shell(); }
  load().then(paint);
 }
 document.addEventListener('click',function(e){
  var t=e.target;
  if(!t||!t.closest)return;
  if(t.closest('[data-v678badd]')){ e.preventDefault(); e.stopPropagation(); form(null); return }
  if(t.closest('[data-v678brel]')){ e.preventDefault(); e.stopPropagation(); load(true).then(paint); return }
  var ed=t.closest('[data-v678bedit]');
  if(ed){ e.preventDefault(); e.stopPropagation(); form(find(ed.getAttribute('data-v678bedit'))); return }
  var dl=t.closest('[data-v678bdel]');
  if(dl){ e.preventDefault(); e.stopPropagation(); askDel(dl.getAttribute('data-v678bdel')); return }
 },true);

 /* تسجيل الشاشة + بند في السايدبار تحت «بيانات رئيسية» */
 function register(){
  try{
   if(typeof PAGES==='undefined')return false;
   PAGES['branches']={t:'الفروع',sec:'بيانات رئيسية',up:'configuration',html:shell};
   return true;
  }catch(e){ console.warn('[v678] register',e); return false }
 }
 function navItem(){
  try{
   if(document.querySelector('[data-v678branches]'))return;
   var items=document.querySelectorAll('#nav button.item');
   var host=null;
   for(var i=0;i<items.length;i++){
    if(String(items[i].textContent||'').indexOf('بيانات رئيسية')>=0){ host=items[i]; break }
   }
   if(!host)return;
   var sub=host.nextElementSibling;
   if(!sub||!sub.classList.contains('sub'))return;
   var box=sub.querySelector('div')||sub;
   var b=document.createElement('button');
   b.type='button'; b.setAttribute('data-v678branches','1'); b.textContent='الفروع';
   b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); try{ window.openRoute('branches') }catch(e){ console.warn('[v678] nav',e) } },true);
   box.appendChild(b);
  }catch(e){ console.warn('[v678] navItem',e) }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v678b){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(String(r||'')==='branches'){ window.__later(enter,0); window.__later(enter,400) }
   return ret;
  };
  try{_o.__v678b=1}catch(e){console.warn('[v678] flag',e)}
 }
 var t=0;
 (function boot(){
  var ok=register();
  navItem();
  if(ok&&document.querySelector('[data-v678branches]'))return;
  if(++t>60)return;
  setTimeout(boot,400);
 })();
 document.addEventListener('click',function(){ try{ navItem() }catch(e){ console.warn('[v678] navrearm',e) } },true);
})();


;

/* v679: البيانات القانونية بتبعت الشركة/الفرع الحقيقيين + قراءة تأكيد بعد الحفظ · رسالة حذف الفرع بالعربي */
(function(){
 if(window.__v679)return; window.__v679=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v679]',m)}catch(e){console.warn('[v679] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}

 /* ===== ١) الشركة/الفرع الحقيقيين ===== */
 var IDS=null;
 function resolveIds(){
  if(IDS)return Promise.resolve(IDS);
  var c=SB.rpc('rpc_company_get',{}).catch(function(e){console.warn('[v679] company_get',errText(e));return null});
  var b=SB.rpc('rpc_branches_list',{p_search:null,p_include_inactive:false,p_page:1,p_size:50}).catch(function(e){console.warn('[v679] branches',errText(e));return null});
  return Promise.all([c,b]).then(function(a){
   if(!a)return; /* v1040 */
   var co=a[0]||{}, br=rowsOf(a[1]);
   var cid=co.company||co.companyId||co.id||(co.company&&co.company.id)||null;
   var bid=co.branch||co.branchId||(br[0]&&br[0].id)||null;
   IDS={companyId:cid?String(cid):null,branchId:bid?String(bid):null,branchName:(br[0]&&(br[0].name||''))||''};
   return IDS;
  });
 }
 function readBack(){
  return SB.table('settings','select=key,value&key=in.(taxRegistrationNo,commercialRegister)').then(function(r){
   var out={tax:'',cr:''};
   (r||[]).forEach(function(x){
    if(x&&x.key==='taxRegistrationNo')out.tax=String(x.value||'');
    if(x&&x.key==='commercialRegister')out.cr=String(x.value||'');
   });
   return out;
  }).catch(function(e){ console.warn('[v679] readback',errText(e)); return null });
 }
 function note(msg,kind){
  try{
   var host=document.getElementById('v679legal');
   if(!host){
    host=document.createElement('div'); host.id='v679legal'; host.style.cssText='margin-top:10px;font-size:12.5px;padding:9px 12px;border-radius:10px';
    var b=document.getElementById('wzLegal');
    if(b&&b.parentNode)b.parentNode.insertBefore(host,b.nextSibling);
   }
   if(!host)return;
   host.style.background=(kind==='err')?'#fef2f2':'#ecfdf5';
   host.style.color=(kind==='err')?'#991b1b':'#065f46';
   host.textContent=msg;
  }catch(e){ console.warn('[v679] note',e) }
 }
 function wireLegal(){
  var lg=document.getElementById('wzLegal');
  if(!lg||lg.getAttribute('data-v679')==='1')return;
  /* نستبدل الزرار بنسخة من غير المستمع القديم (اللي كان بيبعت null) */
  var clone=lg.cloneNode(true);
  clone.setAttribute('data-v679','1');
  lg.parentNode.replaceChild(clone,lg);
  clone.addEventListener('click',function(ev){
   ev.preventDefault(); ev.stopPropagation();
   var tax=document.getElementById('wzTax'), cr=document.getElementById('wzCr');
   var tv=tax?String(tax.value||'').trim():'', cv=cr?String(cr.value||'').trim():'';
   /* v685: اتشال الشرط — الفاضي معناها «امسح»، والقاعدة هي اللي تحكم */
   clone.disabled=true;
   note('بيتم الحفظ…','ok');
   resolveIds().then(function(ids){
    if(!ids.companyId&&!ids.branchId){
     clone.disabled=false;
     note('مفيش شركة ولا فرع مسجل في القاعدة — اعمل فرع من شاشة «الفروع» الأول، وبعدها احفظ البيانات القانونية.','err');
     say('مفيش شركة ولا فرع مسجل');
     return;
    }
    var args={p_company_id:ids.companyId||null,p_branch_id:ids.branchId||null,p_tax_registration_no:tv||null,p_commercial_registration_no:cv||null};
    console.log('[v679] legal save',JSON.stringify(args));
    return SB.rpc('rpc_company_legal_ids_save',args).then(function(res){
     var o=Array.isArray(res)?res[0]:(res||{});
     if(o&&o.ok===false){ throw new Error(String(o.message||o.error||'مرفوض')) }
     return readBack();
    }).then(function(back){
     clone.disabled=false;
     if(!back){ note('اتحفظ، بس مش قادر أقرا القيمة تاني من القاعدة — راجعها من الإعدادات.','err'); say('اتحفظ — القراءة التأكيدية فشلت'); return }
     var okT=(!tv)||(back.tax===tv), okC=(!cv)||(back.cr===cv);
     var msg='اتحفظ في القاعدة'+(ids.branchName?(' · الفرع: '+ids.branchName):'')
      +' · الرقم الضريبي المقروء: '+(back.tax||'—')+' · السجل التجاري المقروء: '+(back.cr||'—');
     if(!okT||!okC){ note(msg+' — القيمة اللي رجعت مش مطابقة لللي بعتّه.','err'); say('القيمة اللي رجعت من القاعدة مش مطابقة'); }
     else { note(msg,'ok'); say('اتحفظت البيانات القانونية · الرقم الضريبي '+(back.tax||'—')); }
    });
   }).catch(function(e){
    clone.disabled=false;
    var m=errText(e);
    console.warn('[v679] legal save',m);
    note('القاعدة رفضت: '+m,'err');
    say(m);
   });
  },true);
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v679){
  window.openRoute=function(){
   var ret=_o.apply(this,arguments);
   setTimeout(wireLegal,350); setTimeout(wireLegal,1200); setTimeout(wireLegal,2200);
   return ret;
  };
  try{_o.__v679=1}catch(e){console.warn('[v679] flag',e)}
 }
 document.addEventListener('click',function(){ try{ wireLegal() }catch(e){ console.warn('[v679] rewire',e) } },true);
 setTimeout(wireLegal,1500);

 /* ===== ٢) رسالة حذف الفرع بالعربي البشري ===== */
 function soften(msg){
  var s=String(msg||'');
  if(/مينفعش يتحذف/.test(s))return 'مينفعش يتحذف — فيه بيانات مربوطة بيه';
  return s;
 }
 window.__v679soften=soften;
})();


;

/* v680: شاشات قنوات البيع ومكونات الرواتب — قايمة + إضافة/تعديل + حذف ناعم */
(function(){
 if(window.__v680)return; window.__v680=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v680]',m)}catch(e){console.warn('[v680] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function routeName(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function human(msg){
  var s=String(msg||'');
  if(/مينفعش يتحذف/.test(s))return 'مينفعش يتحذف — فيه بيانات مربوطة بيه';
  return s;
 }

 var DEFS={
  'sales-channels':{
   title:'قنوات البيع', addLabel:'قناة جديدة',
   list:function(){return SB.rpc('rpc_sales_channels_list',{})},
   cols:[['الكود',110],['الاسم',200],['النوع',120],['نشطة',90]],
   row:function(x){return [String(x.code||'—'),String(x.name_ar /* عقد مختلط — الاحتياطى مقصود */ ||x.nameAr||'—'),String(x.channel_type /* عقد مختلط — الاحتياطى مقصود */ ||x.channelType||'—'),((x.is_active===false||x.isActive===false)?'لا':'نعم')]},
   saveRpc:'rpc_sales_channel_save',
   delRpc:'rpc_sales_channel_delete',
   fields:[
    {k:'code',l:'الكود *',t:'text',v:function(x){return x.code||''}},
    {k:'name_ar',l:'الاسم *',t:'text',v:function(x){return x.name_ar /* عقد مختلط — الاحتياطى مقصود */ ||x.nameAr||''}},
    {k:'channel_type',l:'النوع',t:'text',v:function(x){return x.channel_type /* عقد مختلط — الاحتياطى مقصود */ ||x.channelType||'متجر'}},
    {k:'is_active',l:'نشطة',t:'bool',v:function(x){return !(x.is_active===false||x.isActive===false)}}
   ],
   payload:function(x,v){return {id:x?String(x.id||''):null,code:v.code,name_ar:v.name_ar,channel_type:v.channel_type||'متجر',is_active:!!v.is_active}},
   wrap:function(p){return {p_channel:p}}
  },
  'salary-components':{
   title:'مكونات الرواتب', addLabel:'مكوّن جديد',
   list:function(){return SB.rpc('rpc_salary_components_list',{p_search:null})},
   cols:[['الكود',110],['الاسم',200],['النوع',120],['قانوني',90]],
   row:function(x){return [String(x.code||'—'),String(x.name||x.name_ar||'—'),String(x.component_type /* عقد مختلط — الاحتياطى مقصود */ ||x.componentType||'—'),(x.is_statutory /* عقد مختلط — الاحتياطى مقصود */ ||x.isStatutory)?'نعم':'لا']},
   saveRpc:'rpc_salary_component_save',
   delRpc:'rpc_salary_component_delete',
   fields:[
    {k:'code',l:'الكود *',t:'text',v:function(x){return x.code||''}},
    {k:'name',l:'الاسم *',t:'text',v:function(x){return x.name||x.name_ar||''}},
    {k:'component_type',l:'النوع *',t:'sel',v:function(x){return String(x.component_type /* عقد مختلط — الاحتياطى مقصود */ ||x.componentType||'استحقاق')},
     opts:function(cur){
      var vals=['استحقاق','استقطاع'];
      return vals.map(function(t){return '<option value="'+t+'"'+(t===cur?' selected':'')+'>'+t+'</option>'}).join('');
     }},
    {k:'account_name',l:'الحساب *',t:'sel',v:function(x){return String(x.account_name /* عقد مختلط — الاحتياطى مقصود */ ||x.accountName||'')},opts:accOpts},
    {k:'is_statutory',l:'قانوني',t:'bool',v:function(x){return !!(x.is_statutory /* عقد مختلط — الاحتياطى مقصود */ ||x.isStatutory)}}
   ],
   payload:function(x,v){return {p_id:x?String(x.id||''):null,p_code:v.code||null,p_name:v.name,p_component_type:v.component_type||'استحقاق',p_account_name:v.account_name||'',p_is_statutory:!!v.is_statutory}},
   wrap:function(p){return p}
  }
 };

 /* v686: دليل الحسابات لخانة «الحساب» في مكونات الرواتب (fn_resolve_account بتقبل الاسم) */
 var ACC=null;
 function loadAccounts(cb){
  if(ACC&&ACC.length)return cb();
  SB.rpc('rpc_accounts_tree',{p_search:null,p_include_zero:true,p_as_of:null}).then(function(res){
   var rows=(res&&(res.rows||res.data))||[];
   ACC=rows.filter(function(r){return !r.isGroup&&r.name}).map(function(r){return {code:String(r.code||''),name:String(r.name||'')}});
   console.log('[v686] دليل الحسابات: '+ACC.length+' حساب قابل للاختيار');
   cb();
  }).catch(function(e){ ACC=[]; say('تعذّر تحميل دليل الحسابات: '+errText(e)); cb(); });
 }
 function accOpts(cur){
  if(!ACC||!ACC.length)return '<option value="">مفيش حسابات مسجلة</option>';
  var h='<option value="">اختار الحساب…</option>';
  ACC.forEach(function(a){
   h+='<option value="'+esc(a.name)+'"'+(a.name===cur?' selected':'')+'>'+esc((a.code?a.code+' — ':'')+a.name)+'</option>';
  });
  return h;
 }
 var STATE={};
 function st(key){ if(!STATE[key])STATE[key]={rows:null,busy:0}; return STATE[key] }
 function load(key,force){
  var D=DEFS[key], S=st(key);
  if(S.busy)return Promise.resolve(S.rows||[]);
  if(S.rows&&!force)return Promise.resolve(S.rows);
  S.busy=1;
  return D.list().then(function(r){ S.busy=0; S.rows=rowsOf(r); return S.rows })
   .catch(function(e){ S.busy=0; var m=errText(e); console.warn('[v680] '+key,m); say('تعذّر تحميل '+D.title+': '+m); S.rows=[]; return [] });
 }
 function shell(key){
  var D=DEFS[key];
  return '<div class="phead"><div class="ptitle"><h2>'+esc(D.title)+'</h2><span class="count" id="v680cnt_'+key+'">…</span></div>'
   +'<div class="acts"><button class="b p" type="button" data-v680add="'+key+'">'+esc(D.addLabel)+'</button>'
   +'<button class="b g" type="button" data-v680rel="'+key+'">تحديث</button></div></div>'
   +'<div class="note">الحذف ناعم — أي سجل عليه بيانات مربوطة هيرفضه القاعدة بسبب مكتوب.</div>'
   +'<div id="v680body_'+key+'" class="card sec" style="margin-top:12px;padding:10px"><span class="mut">بيتم التحميل…</span></div>';
 }
 function paint(key){
  var D=DEFS[key], S=st(key);
  var b=document.getElementById('v680body_'+key), c=document.getElementById('v680cnt_'+key);
  if(!b)return;
  var list=S.rows||[];
  if(c)c.textContent=list.length;
  if(!list.length){ b.innerHTML='<span class="mut">مفيش سجلات.</span>'; return }
  var h='<div class="tw"><table style="width:100%"><thead><tr>'+D.cols.map(function(cc){return '<th>'+esc(cc[0])+'</th>'}).join('')+'<th></th></tr></thead><tbody>';
  list.forEach(function(x){
   var id=String(x.id||'');
   h+='<tr data-id="'+esc(id)+'">'+D.row(x).map(function(v){return '<td>'+esc(v)+'</td>'}).join('')
    +'<td style="white-space:nowrap"><button class="b sq g" type="button" data-v680edit="'+key+'" data-id2="'+esc(id)+'" style="font-size:11px;padding:2px 7px">تعديل</button>'
    +'<button class="b sq g" type="button" data-v680del="'+key+'" data-id2="'+esc(id)+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px">حذف</button></td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function find(key,id){ var l=st(key).rows||[]; for(var i=0;i<l.length;i++)if(String(l[i].id)===String(id))return l[i]; return null }
 function form(key,rec){
  var D=DEFS[key], isNew=!rec, x=rec||{};
  var body=D.fields.map(function(f){
   if(f.t==='bool')return '<div class="field2" style="margin-top:8px"><label><input type="checkbox" data-f="'+f.k+'" '+(f.v(x)?'checked':'')+'> '+esc(f.l)+'</label></div>';
   if(f.t==='sel')return '<div class="field2" style="margin-top:8px"><label>'+esc(f.l)+'</label><select class="ctl" data-f="'+f.k+'">'+(f.opts?f.opts(f.v(x)):'')+'</select></div>';
   return '<div class="field2" style="margin-top:8px"><label>'+esc(f.l)+'</label><input class="ctl" data-f="'+f.k+'" value="'+esc(f.v(x))+'"></div>';
  }).join('')+'<div class="mut" id="v680err" style="color:#b91c1c;font-size:12.5px;margin-top:8px"></div>';
  var EL={};
  try{
   window.modal(isNew?D.addLabel:('تعديل — '+D.title),body,'حفظ',function(){
    var v={};
    D.fields.forEach(function(f){
     var el=EL[f.k];
     if(!el){ v[f.k]=(f.t==='bool')?false:''; return }
     v[f.k]=(f.t==='bool')?!!el.checked:String(el.value||'').trim();
    });
    /* v686: الشرط القديم كان ريجيكس باك سلاش «صفر مرة» فكان بيماتش أي نص — فكل الحقول بقت إلزامية وأي checkbox فاضي كان بيمنع الحفظ */
    var need=D.fields.filter(function(f){return f.t!=='bool'&&String(f.l||'').indexOf('*')>=0}).filter(function(f){return !v[f.k]});
    if(need.length){ say('مطلوب: '+need.map(function(f){return f.l.replace(' *','')}).join(' · ')); return }
    var payload=D.payload(isNew?null:x,v);
    var __doSave=function(){
    SB.rpc(D.saveRpc,D.wrap(payload)).then(function(res){
     var o=Array.isArray(res)?res[0]:(res||{});
     if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
     say(isNew?('اتضاف: '+(v.name_ar||v.name||'')):('اتعدّل: '+(v.name_ar||v.name||'')));
     load(key,true).then(function(){paint(key)});
    }).catch(function(e){ var m=errText(e); console.warn('[v680] save '+key,m); say(m) });
    };
    /* v1119: فحص قبل الحفظ — بيمنع النداء خالص لو رجع رسالة */
    if(typeof D.preSave==='function'){ try{ D.preSave(v,__doSave,function(m){ say(m) }) }catch(_ps){ __doSave() } }
    else __doSave();
   });
   setTimeout(function(){ D.fields.forEach(function(f){ EL[f.k]=document.querySelector('[data-f="'+f.k+'"]') }); if(EL[D.fields[0].k])EL[D.fields[0].k].focus() },0);
   setTimeout(function(){
    var sel=document.querySelector('.over select[data-f="account_name"]');
    if(sel&&(!ACC||!ACC.length)){ loadAccounts(function(){ sel.innerHTML=accOpts(String(sel.value||'')) }); }
   },0);
  }catch(e){ console.warn('[v680] form',e); say('مقدرناش نفتح الفورم: '+errText(e)) }
 }
 function askDel(key,id){
  var D=DEFS[key], rec=find(key,id), nm=String((rec&&(rec.name_ar||rec.name||rec.code))||'');
  var WHY='', WHYEL=null;
  var body='<p>هيتم حذف «'+esc(nm)+'» حذف ناعم.</p><div class="field2" style="margin-top:10px"><label>السبب (اختياري)</label><input class="ctl" id="v680why" placeholder="سبب الحذف"></div>';
  try{
   window.modal('حذف',body,'تأكيد الحذف',function(){
    var why=String((WHY||(WHYEL&&WHYEL.value)||'')).trim();
    var args={p_id:String(id)}; if(why)args.p_reason=why;
    console.log('[v687] '+D.delRpc+' · args='+JSON.stringify(args));
    SB.rpc(D.delRpc,args).then(function(r){
     var o=Array.isArray(r)?r[0]:(r||{});
     if(o&&o.ok===false){ var m=String(o.message||o.error||'مرفوض'); console.warn('[v680] del '+key+':',m); say('القاعدة رفضت: '+human(m)); return }
     say('اتحذف «'+nm+'»');
     load(key,true).then(function(){paint(key)});
    }).catch(function(e){ var m=errText(e); console.warn('[v680] del '+key+':',m); say(human(m)) });
   });
   setTimeout(function(){ WHYEL=document.getElementById('v680why'); if(WHYEL)WHYEL.addEventListener('input',function(){ WHY=String(WHYEL.value||'').trim() }) },0);
  }catch(e){ console.warn('[v680] askDel',e); say('مقدرناش نفتح الحذف: '+errText(e)) }
 }
 function enter(){
  var r=routeName(); var D=DEFS[r]; if(!D)return;
  var s=document.getElementById('screen'); if(!s)return;
  if(!document.getElementById('v680body_'+r))s.innerHTML=shell(r);
  load(r).then(function(){paint(r)});
 }
 document.addEventListener('click',function(e){
  var t=e.target; if(!t||!t.closest)return;
  var a=t.closest('[data-v680add]');
  if(a){ e.preventDefault(); e.stopPropagation(); form(a.getAttribute('data-v680add'),null); return }
  var rl=t.closest('[data-v680rel]');
  if(rl){ e.preventDefault(); e.stopPropagation(); var k=rl.getAttribute('data-v680rel'); load(k,true).then(function(){paint(k)}); return }
  var ed=t.closest('[data-v680edit]');
  if(ed){ e.preventDefault(); e.stopPropagation(); form(ed.getAttribute('data-v680edit'),find(ed.getAttribute('data-v680edit'),ed.getAttribute('data-id2'))); return }
  var dl=t.closest('[data-v680del]');
  if(dl){ e.preventDefault(); e.stopPropagation(); askDel(dl.getAttribute('data-v680del'),dl.getAttribute('data-id2')); return }
 },true);

 function register(){
  try{
   if(typeof PAGES==='undefined')return false;
   PAGES['sales-channels']={t:'قنوات البيع',sec:'بيانات رئيسية',html:function(){return shell('sales-channels')}};
   PAGES['salary-components']={t:'مكونات الرواتب',sec:'بيانات رئيسية',html:function(){return shell('salary-components')}};
   return true;
  }catch(e){ console.warn('[v680] register',e); return false }
 }
 function navItems(){
  try{
   if(document.querySelector('[data-v680nav]'))return;
   var items=document.querySelectorAll('#nav button.item'), host=null;
   for(var i=0;i<items.length;i++){ if(String(items[i].textContent||'').indexOf('بيانات رئيسية')>=0){host=items[i];break} }
   if(!host)return;
   var sub=host.nextElementSibling; if(!sub||!sub.classList.contains('sub'))return;
   var box=sub.querySelector('div')||sub;
   [['sales-channels','قنوات البيع'],['salary-components','مكونات الرواتب']].forEach(function(pair){
    if(document.querySelector('[data-v680nav="'+pair[0]+'"]'))return;
    var b=document.createElement('button');
    b.type='button'; b.setAttribute('data-v680nav',pair[0]); b.textContent=pair[1];
    b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); try{ window.openRoute(pair[0]) }catch(e){ console.warn('[v680] nav',e) } },true);
    box.appendChild(b);
   });
  }catch(e){ console.warn('[v680] navItems',e) }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v680){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(DEFS[String(r||'')]){ window.__later(enter,0); window.__later(enter,400) }
   return ret;
  };
  try{_o.__v680=1}catch(e){console.warn('[v680] flag',e)}
 }
 var n=0;
 (function boot(){
  var ok=register(); navItems();
  if(ok&&document.querySelector('[data-v680nav]'))return;
  if(++n>60)return;
  setTimeout(boot,400);
 })();
 document.addEventListener('click',function(){ try{ navItems() }catch(e){ console.warn('[v680] navrearm',e) } },true);
})();


;

/* v681: شاشة هياكل الرواتب — قايمة + إنشاء بسطور + حذف (التعديل موقوف لعدم وجود دالة قراءة للسطور) */
(function(){
 if(window.__v681)return; window.__v681=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v681]',m)}catch(e){console.warn('[v681] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function routeName(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function human(m){var s=String(m||'');return /مينفعش يتحذف/.test(s)?'مينفعش يتحذف — فيه بيانات مربوطة بيه':s}

 var ROWS=null, BUSY=0, COMPS=null;
 function load(force){
  if(BUSY)return Promise.resolve(ROWS||[]);
  if(ROWS&&!force)return Promise.resolve(ROWS);
  BUSY=1;
  return SB.rpc('rpc_salary_structures_list',{p_search:null}).then(function(r){BUSY=0;ROWS=rowsOf(r);return ROWS})
   .catch(function(e){BUSY=0;var m=errText(e);console.warn('[v681] list',m);say('تعذّر تحميل الهياكل: '+m);ROWS=[];return []});
 }
 function loadComps(){
  if(COMPS)return Promise.resolve(COMPS);
  return SB.rpc('rpc_salary_components_list',{p_search:null}).then(function(r){COMPS=rowsOf(r);return COMPS})
   .catch(function(e){var m=errText(e);console.warn('[v681] comps',m);say('تعذّر تحميل مكونات الرواتب: '+m);COMPS=[];return []});
 }
 function shell(){
  return '<div class="phead"><div class="ptitle"><h2>هياكل الرواتب</h2><span class="count" id="v681cnt">…</span></div>'
   +'<div class="acts"><button class="b p" type="button" data-v681add>هيكل جديد</button><button class="b g" type="button" data-v681rel>تحديث</button></div></div>'
   +'<div class="note">الهيكل = مجموعة مكونات (استحقاق/خصم) بمبلغ أو نسبة من الأساس. '
   +'تعديل السطور متاح من زرار <b>«تعديل السطور»</b> على كل هيكل: بيتقرا من <bdi dir="ltr">rpc_salary_structure_get</bdi> وبيتحفظ بـ<bdi dir="ltr">rpc_salary_structure_save</bdi> بالمصفوفة كاملة.</div>'
   +'<div id="v681body" class="card sec" style="margin-top:12px;padding:10px"><span class="mut">بيتم التحميل…</span></div>';
 }
 function paint(){
  var b=document.getElementById('v681body'), c=document.getElementById('v681cnt');
  if(!b)return;
  var list=ROWS||[];
  if(c)c.textContent=list.length;
  if(!list.length){ b.innerHTML='<span class="mut">مفيش هياكل رواتب مسجّلة.</span>'; return }
  var h='<div class="tw"><table style="width:100%"><thead><tr><th>الكود</th><th>الاسم</th><th>عدد السطور</th><th>نشط</th><th></th></tr></thead><tbody>';
  list.forEach(function(x){
   var id=String(x.id||'');
   h+='<tr data-id="'+esc(id)+'"><td dir="ltr">'+esc(String(x.code||'—'))+'</td><td>'+esc(String(x.name||'—'))+'</td>'
    +'<td dir="ltr">'+esc(String(x.lines!=null?x.lines:'—'))+'</td><td>'+((x.isActive===false)?'لا':'نعم')+'</td>'
    +'<td><button class="b sq g" type="button" data-v681lines="'+esc(id)+'" data-nm="'+esc(String(x.name||''))+'" data-cd="'+esc(String(x.code||''))+'" style="font-size:11px;padding:2px 7px;margin-inline-start:4px">تعديل السطور</button>'
    +'<button class="b sq g" type="button" data-v681del="'+esc(id)+'" data-nm="'+esc(String(x.name||''))+'" style="font-size:11px;padding:2px 7px">حذف</button></td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function form(){
  loadComps().then(function(comps){
   var opts=(comps||[]).map(function(c){return '<option value="'+esc(String(c.id))+'">'+esc(String(c.code?c.code+' — ':'')+String(c.name||''))+'</option>'}).join('');
   var body='<div class="field2"><label>كود الهيكل *</label><input class="ctl" id="v681code" placeholder="مثال: STD-01"></div>'
    +'<div class="field2" style="margin-top:8px"><label>اسم الهيكل *</label><input class="ctl" id="v681name" placeholder="مثال: هيكل الموظفين الأساسي"></div>'
    +'<div class="field2" style="margin-top:8px"><label><input type="checkbox" id="v681active" checked> نشط</label></div>'
    +'<div class="top" style="margin-top:12px"><h4 style="margin:0;font-size:13px">السطور</h4><button class="b g" type="button" id="v681addline" style="font-size:11px;padding:2px 8px">إضافة سطر</button></div>'
    +'<div id="v681lines" style="margin-top:8px"></div>'
    +'<div class="mut" id="v681err" style="color:#b91c1c;font-size:12.5px;margin-top:8px"></div>';
   var EL={};
   try{
    window.modal('هيكل رواتب جديد',body,'حفظ',function(){
     var code=String((EL.code&&EL.code.value)||'').trim();
     var nm=String((EL.name&&EL.name.value)||'').trim();
     if(!code){ say('كود الهيكل مطلوب'); return }
     if(!nm){ say('اسم الهيكل مطلوب'); return }
     var lines=[], bad='';
     [].slice.call((EL.lines||document).querySelectorAll('[data-lrow]')).forEach(function(tr){
      var sel=tr.querySelector('select'), typ=tr.querySelector('[data-ltype]'), amt=tr.querySelector('[data-lamt]');
      var cid=sel?String(sel.value||''):'';
      if(!cid)return;
      var t=typ?String(typ.value||'مبلغ'):'مبلغ';
      var a=Number(String((amt&&amt.value)||'0').replace(/,/g,''));
      if(!isFinite(a)||a<0){ bad='قيمة السطر لازم تكون رقم أكبر من أو يساوي صفر'; return }
      var o={componentId:cid,amountType:t};
      if(t==='نسبة من الأساس')o.percentage=a; else o.amount=a;
      lines.push(o);
     });
     if(bad){ say(bad); return }
     if(!lines.length){ say('الهيكل لازم يكون فيه سطر واحد على الأقل'); return }
     SB.rpc('rpc_salary_structure_save',{p_id:null,p_code:code,p_name:nm,p_is_active:!!(EL.active&&EL.active.checked),p_lines:lines})
      .then(function(res){
       var o=Array.isArray(res)?res[0]:(res||{});
       if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
       say('اتضاف الهيكل «'+nm+'» بسطور '+lines.length);
       load(true).then(paint);
      }).catch(function(e){ var m=errText(e); console.warn('[v681] save',m); say(m) });
    });
    setTimeout(function(){
     EL.code=document.getElementById('v681code'); EL.name=document.getElementById('v681name');
     EL.active=document.getElementById('v681active'); EL.lines=document.getElementById('v681lines');
     var add=document.getElementById('v681addline');
     var n=0;
     function addLine(){
      if(!EL.lines)return;
      var tr=document.createElement('div'); tr.setAttribute('data-lrow','1');
      tr.style.cssText='display:flex;gap:6px;align-items:center;margin-bottom:6px';
      tr.innerHTML='<select class="ctl" style="flex:2">'+(opts||'<option value="">مفيش مكونات — اعمل مكون الأول</option>')+'</select>'
       +'<select class="ctl" data-ltype style="flex:1"><option value="مبلغ">مبلغ</option><option value="نسبة من الأساس">نسبة من الأساس</option></select>'
       +'<input class="ctl" data-lamt inputmode="decimal" value="0" style="width:90px" aria-label="القيمة">'
       +'<button class="b sq g" type="button" style="padding:2px 7px" aria-label="حذف السطر">×</button>';
      tr.querySelector('button').addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();tr.remove()},true);
      EL.lines.appendChild(tr); n++;
     }
     if(add)add.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();addLine()},true);
     if(!opts){ if(EL.lines)EL.lines.innerHTML='<div class="mut" style="font-size:12px">مفيش مكونات رواتب مسجّلة — اعمل مكون من «مكونات الرواتب» الأول.</div>' }
     else { addLine(); }
     if(EL.code)EL.code.focus();
    },0);
   }catch(e){ console.warn('[v681] form',e); say('مقدرناش نفتح الفورم: '+errText(e)) }
  });
 }
 function askDel(id,nm){
  var WHY='', EL=null;
  var body='<p>هيتم حذف الهيكل «'+esc(nm)+'» حذف ناعم.</p><div class="field2" style="margin-top:10px"><label>السبب (اختياري)</label><input class="ctl" id="v681why"></div>';
  try{
   window.modal('حذف هيكل رواتب',body,'تأكيد الحذف',function(){
    var why=String((WHY||(EL&&EL.value)||'')).trim();
    var args={p_id:String(id)}; if(why)args.p_reason=why;
    console.log('[v687] rpc_salary_structure_delete · args='+JSON.stringify(args));
    SB.rpc('rpc_salary_structure_delete',args).then(function(r){
     var o=Array.isArray(r)?r[0]:(r||{});
     if(o&&o.ok===false){ var m=String(o.message||o.error||'مرفوض'); console.warn('[v681] del:',m); say('القاعدة رفضت: '+human(m)); return }
     say('اتحذف الهيكل «'+nm+'»');
     load(true).then(paint);
    }).catch(function(e){ var m=errText(e); console.warn('[v681] del:',m); say(human(m)) });
   });
   setTimeout(function(){ EL=document.getElementById('v681why'); if(EL)EL.addEventListener('input',function(){WHY=String(EL.value||'').trim()}) },0);
  }catch(e){ console.warn('[v681] askDel',e); say('مقدرناش نفتح الحذف: '+errText(e)) }
 }
 function enter(){
  if(routeName()!=='salary-structures')return;
  var s=document.getElementById('screen'); if(!s)return;
  if(!document.getElementById('v681body'))s.innerHTML=shell();
  load().then(paint);
 }
 document.addEventListener('click',function(e){
  var t=e.target; if(!t||!t.closest)return;
  if(t.closest('[data-v681add]')){ e.preventDefault(); e.stopPropagation(); form(); return }
  if(t.closest('[data-v681rel]')){ e.preventDefault(); e.stopPropagation(); load(true).then(paint); return }
  var d=t.closest('[data-v681del]');
  if(d){ e.preventDefault(); e.stopPropagation(); askDel(d.getAttribute('data-v681del'),d.getAttribute('data-nm')||''); return }
 },true);
 function register(){
  try{
   if(typeof PAGES==='undefined')return false;
   PAGES['salary-structures']={t:'هياكل الرواتب',sec:'بيانات رئيسية',html:shell};
   return true;
  }catch(e){ console.warn('[v681] register',e); return false }
 }
 function navItems(){
  try{
   if(document.querySelector('[data-v681nav]'))return;
   var items=document.querySelectorAll('#nav button.item'), host=null;
   for(var i=0;i<items.length;i++){ if(String(items[i].textContent||'').indexOf('بيانات رئيسية')>=0){host=items[i];break} }
   if(!host)return;
   var sub=host.nextElementSibling; if(!sub||!sub.classList.contains('sub'))return;
   var box=sub.querySelector('div')||sub;
   var b=document.createElement('button');
   b.type='button'; b.setAttribute('data-v681nav','1'); b.textContent='هياكل الرواتب';
   b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); try{ window.openRoute('salary-structures') }catch(e){ console.warn('[v681] nav',e) } },true);
   box.appendChild(b);
  }catch(e){ console.warn('[v681] navItems',e) }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v681){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(String(r||'')==='salary-structures'){ window.__later(enter,0); window.__later(enter,400) }
   return ret;
  };
  try{_o.__v681=1}catch(e){console.warn('[v681] flag',e)}
 }
 var n=0;
 (function boot(){
  var ok=register(); navItems();
  if(ok&&document.querySelector('[data-v681nav]'))return;
  if(++n>60)return;
  setTimeout(boot,400);
 })();
 document.addEventListener('click',function(){ try{ navItems() }catch(e){ console.warn('[v681] navrearm',e) } },true);
})();


;

/* v682: rpc_company_save — تنضيف البايلود: الـ٨ معاملات p_* بس (كان بيتبعت 16 خليط قديم/جديد فبيرفض) */
(function(){
 if(window.__v682)return; window.__v682=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v682]',m)}catch(e){console.warn('[v682] toast',e)}}
 var ALLOW={p_name:1,p_name_en:1,p_address:1,p_phone:1,p_tax_registration_number:1,p_commercial_register:1,p_logo_url:1,p_activity_code:1};
 var ORDER=['p_name','p_name_en','p_address','p_phone','p_tax_registration_number','p_commercial_register','p_logo_url','p_activity_code'];

 function clean(body){
  var out={}, dropped=[];
  for(var k in (body||{})){
   if(!Object.prototype.hasOwnProperty.call(body,k))continue;
   if(ALLOW[k])out[k]=body[k]; else dropped.push(k);
  }
  if(dropped.length)console.warn('[v682] rpc_company_save: معاملات اتشالت (مش في توقيع الدالة):',dropped.join(', '));
  var out2={};
  ORDER.forEach(function(k){ if(Object.prototype.hasOwnProperty.call(out,k))out2[k]=out[k] });
  return {body:out2,dropped:dropped};
 }
 function validLogo(v){
  var s=String(v==null?'':v);
  if(!s)return true;
  if(s.length>300000)return false;
  return /^data:image\//i.test(s)||/^https?:\/\//i.test(s);
 }

 function wrapFetch(){
  if(typeof window.fetch!=='function')return false;
  if(window.fetch.__v682W)return true;
  var of=window.fetch;
  var w=function(u,o){
   var url=String(u&&u.url?u.url:u);
   var m=url.match(/\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/);
   var name=m?m[1]:'';
   if(name!=='rpc_company_save'||!o||typeof o.body!=='string')return of.apply(this,arguments);
   var body={};
   try{ body=JSON.parse(o.body) }catch(e){ console.warn('[v682] body parse',e); return of.apply(this,arguments) }
   var c=clean(body);
   if(!c.body.p_name||!String(c.body.p_name).trim()){
    console.warn('[v682] rpc_company_save من غير p_name — النداء اتوقف');
    say('اسم الشركة مطلوب');
    return Promise.reject(new Error('اسم الشركة مطلوب'));
   }
   if(!validLogo(c.body.p_logo_url)){
    console.warn('[v682] logo_url غير مقبول (لازم data:image أو http(s) وأقل من 300 ألف حرف)');
    say('الشعار لازم يكون صورة data:image أو رابط http(s) وأقل من 300 ألف حرف');
    return Promise.reject(new Error('الشعار غير مقبول'));
   }
   console.log('[v682] rpc_company_save →',JSON.stringify(Object.keys(c.body)));
   var o2={}; for(var k in o){ if(Object.prototype.hasOwnProperty.call(o,k))o2[k]=o[k] }
   o2.body=JSON.stringify(c.body);
   return of.call(this,u,o2);
  };
  w.__v682W=1; window.fetch=w; return true;
 }
 var t=0;
 function install(){ var ok=wrapFetch(); if(ok)window.__v682wired=1; return ok }
 if(!install()){(function again(){ if(install())return; if(++t>60){console.warn('[v682] fetch مش موجود');return} setTimeout(again,250) })()}
 document.addEventListener('click',function(){ try{install()}catch(e){console.warn('[v682] rearm',e)} },true);
 window.__v682clean=clean;
})();


;

/* v684: قفل أزرار الحفظ — منع الإرسال المكرر (مستندات مكررة) على كل الشاشات */
(function(){
 if(window.__v684)return; window.__v684=1;
 var busy=[],pend=0;
 function log(){try{console.log.apply(console,['[v684]'].concat([].slice.call(arguments)))}catch(e){try{window.__swallow&&window.__swallow('L27610',e)}catch(_){}}}
 try{
  var _rpc=SB.rpc.bind(SB);
  SB.rpc=function(){pend++;var p=_rpc.apply(null,arguments);function dn(){pend--;if(pend<=0)rel()}try{p.then(dn,dn)}catch(e){dn()}return p};
 }catch(e){log('rpc wrap فشل:',e&&e.message)}
 function rel(){while(busy.length){var el=busy.pop();try{el.__v684busy=false;el.__locked=false;el.disabled=false;el.removeAttribute('aria-busy');el.classList.remove('v684busy')}catch(e){try{window.__swallow&&window.__swallow('L27615',e)}catch(_){}}}}
 function isSave(el){
  if(!el||!el.tagName)return false;
  var t=((el.innerText||el.value||'')+'').trim();
  if(!t)return false;
  if(/حفظ|تسجيل|تنفيذ|اعتماد|ترحيل|تأكيد/.test(t))return true;
  return el.getAttribute&&el.getAttribute('data-act')==='save';
 }
 document.addEventListener('click',function(e){
  var el=(e.target&&e.target.closest)?e.target.closest('button,[role="button"],input[type="submit"],input[type="button"],a.btn'):null;
  if(!el||!isSave(el))return;
  var lb=((el.innerText||el.value||'')+'').trim().slice(0,30);
  if(el.__v684busy){ if(el.__lockSeq!=null&&(window.__rpcSeq||0)>el.__lockSeq){e.preventDefault();e.stopImmediatePropagation();log('اتمنع ضغط مكرر على:',lb);return} /* v1070: مفيش نداء شغال — القفل علق من محاولة فاشلة */ try{el.__v684busy=false;el.disabled=false;el.classList.remove('v684busy')}catch(_){} }
  el.__v684busy=true;el.__lockSeq=(window.__rpcSeq||0);busy.push(el);
  setTimeout(function(){try{if(el.__v684busy){el.disabled=true;el.classList.add('v684busy')}}catch(_){try{window.__swallow&&window.__swallow('L27629',_)}catch(_){}}},0);
  setTimeout(function(){ try{ if((window.__rpcSeq||0)===(el.__lockSeq||0)){ el.__v684busy=false; el.disabled=false; el.removeAttribute('aria-busy'); el.classList.remove('v684busy') } }catch(_){} },0);
  setTimeout(function(){if(pend<=0)rel()},1800);
  window.__btnUnlock2=function(){ try{ rel() }catch(e){} };
 },true);
 var st=document.createElement('style');
 st.textContent='.v684busy{opacity:.55;cursor:progress}';
 (document.head||document.documentElement).appendChild(st);
})();


;

/* v685: (١) الأربع شاشات في السايدبار تحت «بيانات رئيسية» مع إعادة تثبيت تلقائية
   (٢) منع النداء المكرر لنفس دالة الكتابة بنفس البارامترات داخل نافذة قصيرة */
(function(){
 if(window.__v685)return; window.__v685=1;
 function log(){try{console.log.apply(console,['[v685]'].concat([].slice.call(arguments)))}catch(e){try{window.__swallow&&window.__swallow('L27643',e)}catch(_){}}}

 /* ===== ١) السايدبار ===== */
 var WANT=[['الفروع','branches'],['قنوات البيع','sales-channels'],['مكونات الرواتب','salary-components'],['هياكل الرواتب','salary-structures']];
 function subBox(){
  var items=document.querySelectorAll('#nav button.item');
  for(var i=0;i<items.length;i++){
   if(String(items[i].textContent||'').indexOf('بيانات رئيسية')>=0){
    var sub=items[i].nextElementSibling;
    if(sub&&sub.classList&&sub.classList.contains('sub'))return sub.querySelector('div')||sub;
   }
  }
  return null;
 }
 function ensure(){
  var box=subBox(); if(!box)return false;
  var have={};
  [].slice.call(box.children).forEach(function(c){ have[String(c.textContent||'').replace(/\s+/g,' ').trim()]=1 });
  var added=0;
  WANT.forEach(function(p){
   if(have[p[0]])return;
   var b=document.createElement('button');
   b.type='button'; b.setAttribute('data-v685nav',p[1]); b.textContent=p[0];
   b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); try{ window.openRoute(p[1]) }catch(e){ console.warn('[v685] nav',e) } },true);
   box.appendChild(b); added++;
  });
  if(added)log('اتضافت في السايدبار:',added);
  return true;
 }
 ensure();
 try{ new MutationObserver(function(){ try{ ensure() }catch(e){try{window.__swallow&&window.__swallow('L27673',e)}catch(_){}} }).observe(document.getElementById('nav')||document.body,{childList:true,subtree:true}); }catch(e){ log('observer',e&&e.message) }

 /* ===== ٢) منع الكتابة المكررة ===== */
 var WRITE=/(save|create|return|approve|void|delete|post|issue|pay|receive|open|close|merge|adjust|transfer|update|recalc)/i;
 var READONLY=/_(list|get|details|status|search|tree|report|breakdown|summary)$/i;
 var seen={};
 function key(n,a){ try{ return n+'|'+JSON.stringify(a||{}) }catch(e){ return n+'|?+' } }
 try{
  var orig=SB.rpc.bind(SB);
  SB.rpc=function(n,a){
   var nm=String(n||'');
   if(WRITE.test(nm)&&!READONLY.test(nm)){
    var k=key(nm,a), now=Date.now(), hit=seen[k];
    if(hit&&(now-hit.t)<2500){
     log('[dedup] blocked duplicate '+nm+' · عدد المرات: '+(hit.n+1));
     hit.n++;
     return hit.p;
    }
    var p=orig(nm,a);
    seen[k]={t:now,p:p,n:1};
    return p;
   }
   return orig(nm,a);
  };
 }catch(e){ log('rpc wrap فشل:',e&&e.message) }
})();


;

/* v687: rpc_company_save — البايلود النهائي ٨ مفاتيح p_* بس، والفاضي "" مش null
   (الكلينر القديم كان على fetch، والعميل بيستخدم مرجع fetch قديم فماكانش بيشوف النداء) */
(function(){
 if(window.__v687)return; window.__v687=1;
 var ORDER=['p_name','p_name_en','p_address','p_phone','p_tax_registration_number','p_commercial_register','p_logo_url','p_activity_code'];
 var ALIAS={name:'p_name',company_name:'p_name',nameEn:'p_name_en',name_en:'p_name_en',address:'p_address',
  phone:'p_phone',taxRegistrationNumber:'p_tax_registration_number',tax_registration_number:'p_tax_registration_number',
  taxRegistrationNo:'p_tax_registration_number',commercialRegister:'p_commercial_register',
  commercial_registration_no:'p_commercial_register',commercialRegisterNo:'p_commercial_register',
  logoUrl:'p_logo_url',logo_url:'p_logo_url',logo:'p_logo_url',activityCode:'p_activity_code',activity_code:'p_activity_code'};
 function norm(a){
  var src=a||{}, out={}, dropped=[];
  for(var k in src){
   if(!Object.prototype.hasOwnProperty.call(src,k))continue;
   var t=ORDER.indexOf(k)>=0?k:ALIAS[k];
   if(!t){ dropped.push(k); continue }
   var v=src[k];
   var sv=String(v==null?'':v);
   if(sv==='null'||sv==='undefined')sv='';
   out[t]=sv;
  }
  var o2={};
  ORDER.forEach(function(k){ o2[k]=Object.prototype.hasOwnProperty.call(out,k)?out[k]:'' });
  return {body:o2,dropped:dropped};
 }
 try{
  var orig=SB.rpc.bind(SB);
  SB.rpc=function(n,a){
   if(String(n||'')==='rpc_company_save'){
    var r=norm(a);
    if(r.dropped.length)console.warn('[v687] rpc_company_save: مفاتيح اتشالت:',r.dropped.join(', '));
    console.log('[v687] rpc_company_save · المفاتيح الخارجة: '+Object.keys(r.body).join(','));
    console.log('[v687] rpc_company_save · القيم: '+JSON.stringify(r.body));
    return orig(n,r.body);
   }
   return orig(n,a);
  };
 }catch(e){ try{console.warn('[v687] wrap',e&&e.message)}catch(_){try{window.__swallow&&window.__swallow('L27739',_)}catch(_){}} }
})();


;

/* v688: حارس الأرصدة الافتتاحية — مفيش أي نداء بيرحّل رصيد افتتاحي من الواجهة */
(function(){
 if(window.__v688)return; window.__v688=1;
 var MSG='المركز الافتتاحي مسجّل بالفعل في القيود. الشاشة دي لشركة جديدة قبل أي حركة — تسجيل رصيد هنا هيضاعف الأرقام. لو محتاج تعدّل رصيدك الافتتاحي قوللي.';
 var GUARD={
  rpc_add_opening_inventory:1,
  rpc_add_opening_fixed_asset:1,
  rpc_add_customer_opening_balance:1,
  rpc_add_opening_balance:1,
  rpc_add_opening_balance_new_account:1,
  rpc_add_treasury_opening_balance:1,
  rpc_add_partner_opening_capital:1
 };
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v688]',m)}catch(e){try{window.__swallow&&window.__swallow('L27758',e)}catch(_){}}}
 function bizErr(m){var e=new Error(m);e.code='v688_business';return e}
 /* v1484: valsOf اتشالت — دالة ميتة. */
 /* v867: الحارس بيسأل القاعدة — شرط كل دالة يخص الحاجة اللى بتتفتح */
 function rowsOf2(r){ if(Array.isArray(r))return r; var o=(r&&(r.data||r))||{}; if(Array.isArray(o))return o; return (o.rows||o.items||o.data||[]) }
 function totalOf2(r){ var o=(r&&(r.data||r))||{}; var t=(o&&o.total!=null)?Number(o.total):null; return isFinite(t)?t:null }
 function anyStr(a){ var out=[]; try{ Object.keys(a||{}).forEach(function(k){ var v=a[k]; if(typeof v==='string'&&v.trim())out.push(v.trim()) }) }catch(e){} return out }
 function precheck(nm,a,rpc0){
  if(nm==='rpc_add_partner_opening_capital'){
   return Promise.resolve(rpc0('rpc_partners_list',{})).then(function(r){
    var rows=rowsOf2(r), vv=anyStr(a).map(function(x){return x.toLowerCase()});
    for(var i=0;i<rows.length;i++){
     var pn=String((rows[i]&&(rows[i].name||rows[i].partner_name||rows[i].partnerName))||'').trim().toLowerCase();
     if(pn&&vv.indexOf(pn)>=0)throw bizErr('فيه شريك بالاسم ده بالفعل — متسجلش تانى. افتح شاشة الشركاء وعدّله من هناك.');
    }
    return true;
   }).catch(function(e){ if(e&&e.code==='v688_business')throw e; return true });
  }
  if(nm==='rpc_add_opening_inventory'){
   return Promise.resolve(rpc0('rpc_stock_levels',{p_search:null,p_warehouse_id:null,p_filter:'all',p_page:1,p_size:50})).then(function(r){
    var rows=rowsOf2(r);
    var busy=rows.filter(function(x){var q=Number((x&&(x.qty!=null?x.qty:(x.quantity!=null?x.quantity:x.on_hand)))||0);return isFinite(q)&&q!==0});
    if(busy.length)throw bizErr('فيه أرصدة مخزون مسجّلة بالفعل ('+busy.length+' صنف). الرصيد الافتتاحي للمخزون بيتسجل قبل أول حركة — بعده هيضاعف الكميات.');
    return true;
   }).catch(function(e){ if(e&&e.code==='v688_business')throw e; return true });
  }
  if(nm==='rpc_add_opening_fixed_asset'){
   return Promise.resolve(rpc0('rpc_assets_list',{p_search:null,p_category_id:null,p_status:null,p_page:1,p_size:1})).then(function(r){
    var t=totalOf2(r), n=(t!=null?t:rowsOf2(r).length);
    if(n>0)throw bizErr('فيه أصول مسجّلة بالفعل ('+n+'). الأصل الافتتاحي بيتسجل قبل ما تبدأ الأصول — بعده هيتكرر.');
    return true;
   }).catch(function(e){ if(e&&e.code==='v688_business')throw e; return true });
  }
  if(nm==='rpc_add_treasury_opening_balance'){
   return Promise.resolve(rpc0('rpc_cash_accounts',{p_search:null,p_page:1,p_size:100})).then(function(r){
    var rows=rowsOf2(r);
    var busy=rows.filter(function(x){var b=Number((x&&(x.balance!=null?x.balance:x.current_balance))||0);return isFinite(b)&&b!==0});
    if(busy.length)throw bizErr('فيه حركة على الخزائن بالفعل ('+busy.length+' خزنة رصيدها مش صفر). الرصيد الافتتاحي بيتسجل قبل أول حركة.');
    return true;
   }).catch(function(e){ if(e&&e.code==='v688_business')throw e; return true });
  }
  if(nm==='rpc_add_customer_opening_balance'){
   var term=anyStr(a)[0]||null;
   if(!term)return Promise.resolve(true);
   return Promise.resolve(rpc0('rpc_invoices_list',{p_search:term,p_status:null,p_from:null,p_to:null,p_only_open:false,p_page:1,p_size:1})).then(function(r){
    var t=totalOf2(r), n=(t!=null?t:rowsOf2(r).length);
    if(n>0)throw bizErr('العميل ده عليه فواتير مسجّلة بالفعل ('+n+'). الرصيد الافتتاحي للعميل بيتسجل قبل أول فاتورة — بعده هيضاعف رصيده.');
    return true;
   }).catch(function(e){ if(e&&e.code==='v688_business')throw e; return true });
  }
  /* rpc_add_opening_balance + rpc_add_opening_balance_new_account: الشرط المتاح = قيود */
  return Promise.resolve(rpc0('rpc_journals_list',{})).then(function(r){
   var rows=rowsOf2(r);
   if(rows.length)throw bizErr('فيه قيود مسجّلة بالفعل ('+rows.length+'). رصيد افتتاحي بعد ما القيود بدأت هيضاعف الأرقام — الشاشة دي للشركة قبل أول حركة.');
   return true;
  }).catch(function(e){ if(e&&e.code==='v688_business')throw e; return true });
 }
 try{
  var rpc0=SB.rpc.bind(SB);
  SB.rpc=function(n,a){
   var nm=String(n||'');
   if(!GUARD[nm])return rpc0(n,a);
   return precheck(nm,a,rpc0).then(function(){ return rpc0(n,a) }).catch(function(e){
    say(String((e&&e.message)||'مرفوض'));
    try{console.warn('[v867] حارس رصيد افتتاحي:',nm,e&&e.message)}catch(_){}
    throw e;
   });
  };
 }catch(e){ try{console.warn('[v688] rpc wrap',e&&e.message)}catch(_){try{window.__swallow&&window.__swallow('L27768',_)}catch(_){}} }
 try{
  if(typeof SB.call==='function'){
   var call0=SB.call.bind(SB);
   SB.call=function(p,o){
    var m=String(p||'').match(/\/rpc\/([A-Za-z0-9_]+)/);
    if(!m||!GUARD[m[1]])return call0(p,o);
    var nm=m[1];
    return precheck(nm,(o&&o.body)||{},rpc0).then(function(){return call0(p,o)}).catch(function(e){say(String((e&&e.message)||'مرفوض'));throw e});
   };
  }
 }catch(e){ try{console.warn('[v688] call wrap',e&&e.message)}catch(_){try{window.__swallow&&window.__swallow('L27778',_)}catch(_){}} }

 function paint(){
  var route=''; try{ route=String(typeof ROUTE!=='undefined'?(ROUTE||''):'') }catch(e){try{window.__swallow&&window.__swallow('L27780',e)}catch(_){}}
  if(typeof ROUTES==='undefined'||!ROUTES||!ROUTES[route])return;
  var s=document.getElementById('screen'); if(!s)return;
  if(!s.querySelector('[data-v688]')){
   var d=document.createElement('div');
   d.setAttribute('data-v688','1');
   d.style.cssText='margin:0 0 14px;padding:12px 14px;border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;font-size:12.5px;line-height:1.8';
   d.textContent=MSG;
   s.insertBefore(d,s.firstChild);
  }
  ['oiSave','treOpenSave'].forEach(function(id){
   var b=document.getElementById(id);
   if(b&&b.getAttribute('data-v688off')!=='1'){
    b.setAttribute('data-v688off','1');
    b.disabled=true; b.setAttribute('aria-disabled','true'); b.title=MSG;
    b.style.opacity='.5'; b.style.cursor='not-allowed';
   }
  });
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v688){
  window.openRoute=function(){ var x=_o.apply(this,arguments); setTimeout(paint,200); setTimeout(paint,800); return x };
  try{_o.__v688=1}catch(e){try{window.__swallow&&window.__swallow('L27802',e)}catch(_){}}
 }
 try{ new MutationObserver(function(){ try{paint()}catch(e){try{window.__swallow&&window.__swallow('L27804',e)}catch(_){}} }).observe(document.getElementById('screen')||document.body,{childList:true,subtree:true}); }catch(e){try{window.__swallow&&window.__swallow('L27804',e)}catch(_){}}
 /* المودالات بتترسم على body مش على #screen — نلحق زرار الخزنة الافتتاحية لما يظهر */
 try{
  new MutationObserver(function(){
   try{
    var b=document.getElementById('treOpenSave');
    if(b&&b.getAttribute('data-v688off')!=='1'){
     b.setAttribute('data-v688off','1'); b.disabled=true; b.setAttribute('aria-disabled','true');
     b.title=MSG; b.style.opacity='.5'; b.style.cursor='not-allowed';
    }
   }catch(e){try{window.__swallow&&window.__swallow('L27814',e)}catch(_){}}
  }).observe(document.body,{childList:true,subtree:true});
 }catch(e){try{window.__swallow&&window.__swallow('L27816',e)}catch(_){}}
 setTimeout(paint,600);
})();


;

/* v870: قائمة المواد وأمر التشغيل — شاشتين كانتا قالب فاضى، اتوصلوا بالبيانات الحقيقية */
(function(){
 if(window.__v870bom)return; window.__v870bom=1;
 var B=window.__b2||{}; var P2=B.P2, crumbs=B.crumbs;
 if(typeof P2!=='function')return;
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v870]',m)}catch(e){}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function items(cb){
  SB.rpc('rpc_items_list',{p_search:null,p_category_code:null,p_warehouse_id:null,p_status:null,p_low_stock:null,p_sort:null,p_dir:null,p_page:1,p_size:500,p_supplier_id:null,p_code:null,p_after_code:null})
   .then(function(r){cb(rowsOf(r)||[])}).catch(function(e){cb(null,e)});
 }
 function optHtml(list){
  return '<option value="">اختر الصنف</option>'+list.map(function(x){
   var code=String(x.variant_code||x.code||'');
   var uid=String(x.variant_id||x.id||'');
   /* v1051: صنف من غير variant_id كان بيطلع value فاضى -> الفاليديشن يرفض بصمت */
   if(!uid) uid=code;
   if(!uid) return '';
   var nm=(x.product_name||x.name||'')+(x.variant_name?(' · '+x.variant_name):'');
   return '<option value="'+E(uid)+'" data-code="'+E(code)+'">'+E((code?code+' · ':'')+nm)+'</option>';
  }).join('');
 }
 function head(title,sub,back){
  return '<div class="phead"><div class="ptitle"><div><h2 style="font-size:20px">'+E(title)+'</h2><small>'+E(sub)+'</small></div></div>'
   +'<div class="acts" style="margin:0"><button class="b g" type="button" data-go="'+E(back)+'">رجوع</button></div></div>';
 }
 function mountBom(){
  var host=document.getElementById('bomNewHost'); if(!host)return;
  host.innerHTML='<div class="card sec" style="padding:14px"><div class="mut">بيتم تحميل الأصناف…</div></div>';
  items(function(list,err){
   if(!list){host.innerHTML='<div class="card sec" style="padding:14px;color:#b91c1c">تعذّر تحميل الأصناف: '+E((err&&(err.message||err.details))||'مرفوض')+'</div>';return}
   if(!list.length){host.innerHTML='<div class="card sec" style="padding:14px">مفيش أصناف مسجّلة — اعمل أصناف الأول.</div>';return}
   var opts=optHtml(list);
   host.innerHTML='<div class="card sec" style="padding:14px">'
    +'<div class="cols" style="--n:2">'
    +'<div class="field2"><label>كود قائمة المواد *</label><input class="ctl" id="bomCode" dir="ltr" placeholder="BOM-001"></div>'
    +'<div class="field2"><label>المنتج النهائي *</label><select class="ctl" id="bomFinal">'+opts+'</select></div>'
    +'<div class="field2"><label>كمية الإنتاج</label><input class="ctl" id="bomQty" inputmode="decimal" value="1"></div>'
    +'<div class="field2"><label>ملاحظات</label><input class="ctl" id="bomNotes"></div>'
    +'</div>'
    +'<div style="margin-top:14px"><div class="rowc" style="justify-content:space-between;align-items:center"><b style="font-size:13px">المواد الخام</b><button class="b g" type="button" id="bomAdd">+ مكوّن</button></div>'
    +'<div class="tw" style="margin-top:8px"><table style="width:100%"><thead><tr><th>الصنف</th><th>الكمية</th><th>نسبة الهالك %</th><th></th></tr></thead><tbody id="bomLines"></tbody></table></div>'
    +'<div class="mut" id="bomEmpty" style="font-size:12px;margin-top:6px">ضيف مكوّن واحد على الأقل.</div></div>'
    +'<div id="bomMsg" style="background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;font-size:12.5px;margin-top:10px;display:none"></div>'
    +'<div style="margin-top:12px"><button class="b p" type="button" id="bomSave">حفظ قائمة المواد</button></div></div>';
   var lineOpts=opts;
   function msg(m){var d=document.getElementById('bomMsg');if(!d)return;if(!m){d.style.display='none';d.textContent='';return}d.style.display='';d.textContent=m}
   function syncEmpty(){var tb=document.getElementById('bomLines');var d=document.getElementById('bomEmpty');if(d)d.style.display=(tb&&tb.children.length)?'none':''}
   function addLine(){
    var tb=document.getElementById('bomLines'); if(!tb)return;
    var tr=document.createElement('tr');
    tr.innerHTML='<td><select class="ctl" data-lv style="min-width:200px">'+lineOpts+'</select></td>'
     +'<td><input class="ctl" data-lq inputmode="decimal" value="1" style="max-width:110px"></td>'
     +'<td><input class="ctl" data-ls inputmode="decimal" value="0" style="max-width:110px"></td>'
     +'<td><button type="button" class="b sq g" data-ldel>&times;</button></td>';
    tr.querySelector('[data-ldel]').onclick=function(){tr.remove();syncEmpty()};
    tb.appendChild(tr); syncEmpty();
   }
   var ab=document.getElementById('bomAdd'); if(ab)ab.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();addLine()},true);
   var sv=document.getElementById('bomSave');
   if(sv)sv.addEventListener('click',function(){
    msg('');
    var code=String((document.getElementById('bomCode')||{}).value||'').trim();
    var fin=String((document.getElementById('bomFinal')||{}).value||'');
    var qty=Number((document.getElementById('bomQty')||{}).value||1);
    if(!code){msg('اكتب كود قائمة المواد');return}
    if(!fin){msg('اختار المنتج النهائي');return}
    var lines=[];
    [].slice.call(document.querySelectorAll('#bomLines tr')).forEach(function(tr){
     var v=String((tr.querySelector('[data-lv]')||{}).value||'');
     var q=Number((tr.querySelector('[data-lq]')||{}).value||0);
     var s=Number((tr.querySelector('[data-ls]')||{}).value||0);
     if(!v)return;
     if(v===fin){msg('الصنف التام مينفعش يكون مكوّن في نفسه');return}
     if(!(q>0)){msg('كمية المكوّن لازم تكون أكبر من صفر');return}
     if(s<0||s>100){msg('نسبة الهالك لازم تكون بين 0 و100');return}
     lines.push({variantId:v,qty:q,scrapPct:s});
    });
    if(!lines.length){msg('ضيف مكوّن واحد على الأقل');return}
    sv.disabled=true;
    SB.rpc('rpc_bom_save',{p_id:null,p_code:code,p_variant_id:fin,p_qty:(isFinite(qty)&&qty>0?qty:1),p_warehouse_id:null,p_notes:((document.getElementById('bomNotes')||{}).value||null),p_active:true,p_lines:lines})
    .then(function(r){
     sv.disabled=false;
     var o=(Array.isArray(r)?r[0]:r)||{};
     if(o&&o.ok===false){msg(String(o.message||o.error||'مرفوض'));return}
     say('اتحفظت قائمة المواد');
     try{window.openRoute('bom')}catch(e){}
    }).catch(function(e){
     sv.disabled=false;
     var m=String((e&&(e.message||e.details||e.hint))||'مرفوض');
     if(typeof window.__bizMsg==='function'&&window.__bizMsg(m)){msg(m);return}
     msg('مقدرناش نحفظ: '+m);
    });
   });
   addLine();
  });
 }
 P2('bom-new','قائمة مواد جديدة',function(){
  setTimeout(mountBom,90);
  return head('قائمة مواد جديدة','المنتج النهائي ومكوّناته وكمياتها ونسبة الهالك.','bom')+'<div id="bomNewHost"></div>';
 });
/* v1130: كود ميت اتشال */
})();

;

/* v871: أمر تشغيل جديد — الصنف من rpc_items_list · قائمة المواد من rpc_bom_list · مش disabled */
(function(){
 if(window.__v871wo)return; window.__v871wo=1;
 var B=window.__b2||{}; var P2=B.P2;
 if(typeof P2!=='function')return;
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v871]',m)}catch(e){}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 var BOMS=[];
 function paint(items,whs){
  var host=document.getElementById('woNewHost2'); if(!host)return;
  var iopts='<option value="">اختر الصنف</option>'+items.map(function(x){
   var code=String(x.variant_code||x.code||'');var uid=String(x.variant_id||x.id||'');
   var nm=(x.product_name||x.name||'')+(x.variant_name?(' · '+x.variant_name):'');
   return '<option value="'+E(uid)+'" data-uid="'+E(uid)+'" data-code="'+E(code)+'">'+E((code?code+' · ':'')+nm)+'</option>'}).join('');
  var wopts='<option value="">المستودع الافتراضي</option>'+whs.map(function(x){return '<option value="'+E(String(x.id||''))+'" data-uid="'+E(String(x.id||''))+'">'+E(x.name||'')+'</option>'}).join('');
  host.innerHTML='<div class="card sec" style="padding:14px"><div class="cols" style="--n:2">'
   +'<div class="field2"><label>الصنف *</label><select class="wosel" id="woIt2" style="width:100%;padding:7px 10px;border:1px solid var(--line);border-radius:9px;background:var(--card);font:inherit">'+iopts+'</select></div>'
   +'<div class="field2"><label>قائمة المواد *</label><select class="wosel" id="woBm2" style="width:100%;padding:7px 10px;border:1px solid var(--line);border-radius:9px;background:var(--card);font:inherit"><option value="">اختار الصنف الأول</option></select></div>'
   +'<div class="field2"><label>الكمية</label><input class="ctl" id="woQ2" inputmode="decimal" value="1"></div>'
   +'<div class="field2"><label>مستودع المواد الخام</label><select class="wosel" id="woW2" style="width:100%;padding:7px 10px;border:1px solid var(--line);border-radius:9px;background:var(--card);font:inherit">'+wopts+'</select></div>'
   +'<div class="field2"><label>بداية مخططة</label><input class="ctl" id="woF2" type="date"></div>'
   +'<div class="field2"><label>نهاية مخططة</label><input class="ctl" id="woT2" type="date"></div>'
   +'<div class="field2" style="grid-column:1/-1"><label>ملاحظات</label><input class="ctl" id="woN2"></div>'
   +'</div><div id="woInfo2" class="mut" style="font-size:12px;margin-top:8px"></div>'
   +'<div id="woMsg2" style="background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;font-size:12.5px;margin-top:10px;display:none"></div>'
   +'<div style="margin-top:12px"><button class="b p" type="button" id="woSave2">إنشاء أمر التشغيل</button></div></div>';
  function msg(m){var d=document.getElementById('woMsg2');if(!d)return;if(!m){d.style.display='none';d.textContent='';return}d.style.display='';d.textContent=m}
  var sIt=document.getElementById('woIt2'), sBm=document.getElementById('woBm2'), info=document.getElementById('woInfo2');
  ['woIt2','woBm2','woW2'].forEach(function(id){var el=document.getElementById(id);if(el){el.setAttribute('data-fill','done');el.setAttribute('data-filled','1')}});
  function uidOf(s){try{var o=s.options[s.selectedIndex]||{};return String((o.getAttribute&&o.getAttribute('data-uid'))||s.value||'')}catch(e){return String(s.value||'')}}
  function bomOf(s){try{var o=s.options[s.selectedIndex]||{};return String((o.getAttribute&&o.getAttribute('data-bomid'))||s.value||'')}catch(e){return String(s.value||'')}}
  sIt.onchange=function(){
   var v=uidOf(sIt);
   try{ sBm.disabled=false; sBm.removeAttribute('disabled') }catch(_){}
   if(!v){sBm.innerHTML='<option value="">اختار الصنف الأول</option>';info.textContent='';return}
   /* v1165: مطابقة مرنة — الرد ممكن يكون variantId أو variant_id أو بكود الصنف */
   var itOpt=sIt.options[sIt.selectedIndex]||{};
   var itCode=String((itOpt.getAttribute&&itOpt.getAttribute('data-code'))||'');
   function hit(b){
    var bv=String(b.variantId /* عقد مختلط — الاحتياطى مقصود */ ||b.variant_id||b.variantid||'');
    if(bv&&bv===v)return true;
    var bc=String(b.variantCode /* عقد مختلط — الاحتياطى مقصود */ ||b.variant_code||b.productCode /* عقد مختلط — الاحتياطى مقصود */ ||b.product_code||'');
    if(itCode&&bc&&bc===itCode)return true;
    var bid=String(b.itemId /* عقد مختلط — الاحتياطى مقصود */ ||b.item_id||b.productId /* عقد مختلط — الاحتياطى مقصود */ ||b.product_id||'');
    return !!(bid&&bid===v);
   }
   var mine=BOMS.filter(hit);
   if(!mine.length){
    sBm.innerHTML='<option value="">مفيش قائمة مواد للصنف ده</option>';
    info.innerHTML='الصنف ده ملوش قائمة مواد — اعملها من «قائمة مواد جديدة» <button class="b g" type="button" id="woGoBom2" style="margin-inline-start:6px">قائمة مواد جديدة</button>';
    var gb=document.getElementById('woGoBom2');
    if(gb)gb.onclick=function(){ try{ window.openRoute('bom-new') }catch(e){} };
    return;
   }
   sBm.innerHTML=mine.map(function(b){return '<option value="'+E(String(b.id))+'" data-bomid="'+E(String(b.id))+'">'+E((b.code||'')+' — كمية '+String(b.qty==null?'':b.qty)+' · '+String(b.linesCount==null?'':b.linesCount)+' سطر')+'</option>'}).join('');
   info.textContent='';
  };
  var sv=document.getElementById('woSave2');
  sv.onclick=function(){
   msg('');
   var bom=bomOf(sBm); var q=Number((document.getElementById('woQ2')||{}).value||1);
   if(!uidOf(sIt)){msg('اختار الصنف');return}
   if(!bom){msg('اختار قائمة المواد');return}
   if(!(q>0)){msg('الكمية لازم تكون أكبر من صفر');return}
   sv.disabled=true;
   SB.rpc('rpc_work_order_create',{p_bom_id:bom,p_qty:q,p_warehouse_id:(uidOf(document.getElementById('woW2'))||null),p_planned_start:(String(document.getElementById('woF2').value||'')||null),p_planned_end:(String(document.getElementById('woT2').value||'')||null),p_notes:(String(document.getElementById('woN2').value||'')||null)})
   .then(function(r){sv.disabled=false;var o=(Array.isArray(r)?r[0]:r)||{};if(o&&o.ok===false){msg(String(o.message||o.error||'مرفوض'));return}say('اتعمل أمر التشغيل');try{window.openRoute('prod-orders')}catch(e){}})
   .catch(function(e){sv.disabled=false;var m=String((e&&(e.message||e.details||e.hint))||'مرفوض');if(typeof window.__bizMsg==='function'&&window.__bizMsg(m)){msg(m);return}msg('مقدرناش نعمل أمر التشغيل: '+m)});
  };
 }
 function mount(){
  var host=document.getElementById('woNewHost2'); if(!host)return;
  host.innerHTML='<div class="card sec" style="padding:14px"><div class="mut">بيتم تحميل الأصناف…</div></div>';
  SB.rpc('rpc_items_list',{p_search:null,p_category_code:null,p_warehouse_id:null,p_status:null,p_low_stock:null,p_sort:null,p_dir:null,p_page:1,p_size:500,p_supplier_id:null,p_code:null,p_after_code:null})
  .then(function(it){
   var items=rowsOf(it)||[];
   if(!items.length){host.innerHTML='<div class="card sec" style="padding:14px">مفيش أصناف مسجّلة — اعمل أصناف الأول.</div>';return}
   SB.rpc('rpc_bom_list',{p_search:null,p_active:true,p_page:1,p_size:300}).then(function(br){BOMS=rowsOf(br)||[]}).catch(function(){BOMS=[]});
   SB.rpc('rpc_warehouses_select_list',{}).then(function(wr){paint(items,rowsOf(wr)||[])}).catch(function(){paint(items,[])});
  }).catch(function(e){
   host.innerHTML='<div class="card sec" style="padding:14px;color:#b91c1c">تعذّر تحميل الأصناف: '+E((e&&(e.message||e.details))||'مرفوض')+'</div>';
  });
 }
 P2('wo-new','أمر تشغيل جديد',function(){
  setTimeout(mount,120);
  return '<div class="phead"><div class="ptitle"><div><h2 style="font-size:20px">أمر تشغيل جديد</h2><small>الصنف وقائمة مواده والكمية والمستودع.</small></div></div>'
   +'<div class="acts" style="margin:0"><button class="b g" type="button" data-go="prod-orders">رجوع</button></div></div><div id="woNewHost2"></div>';
 });
/* v1130: كود ميت اتشال */
})();
