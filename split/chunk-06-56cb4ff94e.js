
/* v830: شاشة «درجات الموظفين» — ليستة من القاعدة + حذف ناعم عبر rpc_hr_grade_delete */
(function(){
 if(window.__v830g)return; window.__v830g=1;
 var ST={rows:[],q:'',busy:false,err:'',done:false};
 function E(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v830]',m)}catch(e){console.warn('[v830] toast',e)}}
 function rowsOf(r){if(Array.isArray(r))return r;if(r&&Array.isArray(r.rows))return r.rows;if(r&&r.data&&Array.isArray(r.data.rows))return r.data.rows;return []}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function mine(){var r=route();return r==='employee-grades'||r==='hr-grades'}
 function money(v){if(v==null||v==='')return '<span class="mut">لم يُسجَّل</span>';var n=Number(v);if(!isFinite(n))return '<span class="mut">لم يُسجَّل</span>';return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function dash(v){if(v==null||String(v).trim()==='')return '<span class="mut">لم يُسجَّل</span>';return E(v)}
 function invalidateSel(){
  try{if(window.__selCache)delete window.__selCache.gr}catch(e){}
  try{if(window.__LST&&window.__LST['employee-grades'])window.__LST['employee-grades'].done=false}catch(e){}
  ST.done=false;
 }
 function shell(){
  return '<div class="phead"><div class="ptitle"><h2>درجات الموظفين</h2><small class="mut" id="v830cnt">بيتم التحميل…</small></div>'
   +'<div class="acts"><div class="sbox" style="max-width:240px"><input id="v830q" placeholder="بحث بالكود أو الاسم..." value="'+E(ST.q)+'" aria-label="بحث"></div>'
   +'<button class="b p" type="button" id="v830add">+ درجة موظف جديدة</button>'
   +'<button class="b g" type="button" id="v830reload">تحديث</button></div></div>'
   +'<div class="mut" style="font-size:12px;margin:2px 0 10px">الحذف بيقفل الدرجة (حذف ناعم). لو عليها موظفين، الحذف بيترفض وبيظهر السبب.</div>'
   +'<div id="v830err" style="color:#b91c1c;font-size:12.5px;min-height:16px;margin-bottom:6px"></div>'
   +'<div id="v830body"><div class="mut" style="padding:14px">بيتم التحميل…</div></div>';
 }
 function paintRows(){
  var host=document.getElementById('v830body'); if(!host)return;
  var cnt=document.getElementById('v830cnt');
  if(ST.busy){host.innerHTML='<div class="mut" style="padding:14px">بيتم التحميل…</div>';if(cnt)cnt.textContent='—';try{host.setAttribute('data-v830r','1')}catch(e){};return}
  if(!ST.rows.length){host.innerHTML='<div class="card sec mut" style="padding:22px;text-align:center">مفيش درجات مسجّلة. اضغط «+ درجة موظف جديدة».</div>';if(cnt)cnt.textContent='0 درجة';try{host.setAttribute('data-v830r','1')}catch(e){};return}
  if(cnt)cnt.textContent=ST.rows.length+' درجة';
  var h='<div class="card sec"><div class="tw"><table style="width:100%"><thead><tr>'
   +'<th>الكود</th><th>اسم الدرجة</th><th>المستوى</th><th>أقل راتب</th><th>أكبر راتب</th><th>عدد الموظفين</th><th style="width:110px"></th></tr></thead><tbody>';
  ST.rows.forEach(function(x){
   var id=String(x.id||'');
   h+='<tr><td dir="ltr">'+dash(x.code)+'</td><td>'+dash(x.name)+'</td><td dir="ltr">'+dash(x.level)+'</td>'
    +'<td dir="ltr">'+money(x.minSalary)+'</td><td dir="ltr">'+money(x.maxSalary)+'</td>'
    +'<td dir="ltr">'+dash(x.employeesCount)+'</td>'
    +'<td style="white-space:nowrap">'+(id?'<button class="b sq g" type="button" data-v830del="'+E(id)+'" data-v830name="'+E(x.name||'')+'" style="font-size:11px;padding:2px 7px">حذف</button>':'')+'</td></tr>';
  });
  h+='</tbody></table></div><div class="mut" style="font-size:11.5px;margin-top:8px">'+ST.rows.length+' درجة</div></div>';
  host.innerHTML=h;
  try{host.setAttribute('data-v830r','1')}catch(e){}
 }
 function load(){
  if(ST.busy)return;
  ST.busy=true;
  var er=document.getElementById('v830err'); if(er)er.textContent='';
  paintRows();
  var p;
  try{p=SB.rpc('rpc_hr_grades_list',{p_search:ST.q||null,p_page:1,p_size:200})}
  catch(e){ST.busy=false;if(er)er.textContent='القايمة فشلت: '+errText(e);paintRows();return}
  Promise.resolve(p).then(function(res){
   ST.busy=false;ST.done=true;ST.rows=rowsOf(res);paintRows();
   try{window.__LST=window.__LST||{};window.__LST['employee-grades']=window.__LST['employee-grades']||{};window.__LST['employee-grades'].done=true}catch(e){}
  }).catch(function(e){
   ST.busy=false;var m=errText(e);
   if(er)er.textContent='القايمة فشلت: '+m;
   paintRows();console.warn('[v830] list',m);
  });
 }
 function confirmDel(id,name){
  var old=document.getElementById('v830dlg'); if(old)old.remove();
  var w=document.createElement('div'); w.id='v830dlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10000;padding:50px 12px;overflow:auto';
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(480px,96vw)">'
   +'<b style="font-size:15px">تأكيد حذف الدرجة</b><p style="margin:10px 0 14px">هتتقفل «'+E(name||'الدرجة')+'» ومش هتظهر في القايمة. لو عليها موظفين، الحذف هيترفض.</p>'
   +'<div id="v830derr" style="color:#dc2626;font-size:12.5px;min-height:18px"></div>'
   +'<div style="margin-top:12px;display:flex;gap:8px"><button class="b p" data-v830ok type="button" style="background:#dc2626;border-color:#dc2626">تأكيد الحذف</button>'
   +'<button class="b" data-v830x type="button">رجوع</button></div></div>';
  document.body.appendChild(w);
  w.addEventListener('click',function(e){
   if(e.target===w||(e.target.closest&&e.target.closest('[data-v830x]'))){w.remove();return}
   if(!(e.target.closest&&e.target.closest('[data-v830ok]')))return;
   var b=w.querySelector('[data-v830ok]'),er=w.querySelector('#v830derr');
   b.disabled=true;
   var p;try{p=SB.rpc('rpc_hr_grade_delete',{p_id:id})}catch(e2){b.disabled=false;if(er)er.textContent='نداء الحذف فشل: '+errText(e2);return}
   Promise.resolve(p).then(function(res){
    var o=Array.isArray(res)?res[0]:(res||{});
    if(o&&o.ok===false){b.disabled=false;if(er)er.textContent='القاعدة رفضت: '+String(o.message||o.error||'مرفوض');return}
    w.remove(); invalidateSel();
    SB.rpc('rpc_hr_grades_list',{p_search:null,p_page:1,p_size:200}).then(function(fresh){
     var list=rowsOf(fresh),still=false;
     for(var i=0;i<list.length;i++){if(String(list[i].id||'')===String(id)){still=true;break}}
     ST.rows=list;ST.done=true;paintRows();
     say(still?'الحذف ما وصلش — الدرجة لسه في القايمة':'اتقفلت الدرجة «'+(name||'')+'» — متبقاش ظاهرة في القايمة');
    }).catch(function(){say('اتنفذ الحذف — بنحدّث القايمة');load()});
   }).catch(function(e3){
    b.disabled=false;if(er)er.textContent='مقدرناش نحذف: '+errText(e3);console.warn('[v830] delete',e3);
   });
  });
 }
 function wire(){
  if(!mine())return;
  var scr=document.getElementById('screen'); if(!scr)return;
  var fresh=false;
  if(!document.getElementById('v830body')){ scr.innerHTML=shell(); ST.done=false; fresh=true }
  var q=document.getElementById('v830q');
  if(q&&!q.__w){q.__w=1;var t=null;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){ST.q=String(q.value||'').trim();load()},350)})}
  var a=document.getElementById('v830add');
  if(a&&!a.__w){a.__w=1;a.addEventListener('click',function(){try{openRoute('grade-new')}catch(e){console.warn('[v830] nav',e)}})}
  var r=document.getElementById('v830reload');
  if(r&&!r.__w){r.__w=1;r.addEventListener('click',function(){load()})}
  var body=document.getElementById('v830body');
  var painted=!!(body&&body.getAttribute&&body.getAttribute('data-v830r')==='1');
  if(!painted){ ST.busy=false; load(); return }
  if(!ST.done&&!ST.busy)load();
 }
 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-v830del]'):null;
  if(!b)return;
  if(!mine())return;
  e.preventDefault();e.stopImmediatePropagation();
  confirmDel(b.getAttribute('data-v830del'),b.getAttribute('data-v830name'));
 },true);
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v830){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(wire,0);setTimeout(wire,250);setTimeout(wire,900);return ret};
  try{_o.__v830=1}catch(e){}
 }
 var tries=0;
 (function reg(){
  try{
   if(typeof PAGES!=='undefined'&&PAGES){
    var def=PAGES['employee-grades']||{t:'درجات الموظفين',sec:'الموارد البشرية'};
    def.t='درجات الموظفين';
    def.html=function(){return shell()};
    PAGES['employee-grades']=def;
    PAGES['hr-grades']=def;
    return;
   }
  }catch(e){console.warn('[v830] register',e);return}
  if(++tries>40)return;
  setTimeout(reg,300);
 })();
 try{
  if(window.SB&&typeof SB.rpc==='function'&&!SB.rpc.__v830){
   var _rpc=SB.rpc;
   SB.rpc=function(name,args){
    var p=_rpc.apply(window.SB,arguments);
    try{ if(name==='rpc_hr_grade_save'||name==='rpc_hr_grade_delete'){ Promise.resolve(p).then(function(){invalidateSel()},function(){}) } }catch(e){}
    return p;
   };
   SB.rpc.__v830=1;
  }
 }catch(e){console.warn('[v830] rpc wrap',e)}
 setTimeout(wire,600); setTimeout(wire,1500);
})();


;

/* v837: أزرار النسخ الاحتياطي — نزّل نسخة · استرجاع من ملف · ضبط المصنع · نسخ ما قبل ضبط المصنع */
(function(){
 if(window.__v837bk)return; window.__v837bk=1;
 var ST={busy:0,list:null,listErr:'',forcePayload:null};
 function E(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v837]',m)}catch(e){console.warn('[v837] toast',e)}}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function errText(e){
  var m=String((e&&(e.message||e.details||e.hint))||e||'');
  if(/permission denied|42501|صلاحية/i.test(m))return 'مش عندك صلاحية للعملية دي — محتاج صلاحية الإعدادات/تعديل';
  if(/does not exist|PGRST202|schema cache/i.test(m))return 'الدالة لسه مش متاحة على القاعدة';
  return m||'مرفوض';
 }
 function stLabel(v){
  var k=String(v||'').toLowerCase();
  var M={stored:'محفوظة في القاعدة',stored_in_db:'محفوظة في القاعدة',success:'نجحت',ok:'نجحت',failed:'فشلت',error:'فشلت',pending:'قيد التنفيذ',running:'قيد التنفيذ',partial:'جزئية',deleted:'اتمسحت'};
  return M[k]||(v?String(v):'لم يُسجَّل');
 }
 function bytes(n){
  var v=Number(n);
  if(!isFinite(v)||v<=0)return '—';
  if(v>=1048576)return (v/1048576).toFixed(1)+' ميجا';
  if(v>=1024)return Math.round(v/1024)+' كيلو';
  return v+' بايت';
 }
 function dtxt(v){
  var s=String(v||''); if(!s)return 'لم يُسجَّل';
  var d=new Date(s); if(isNaN(d.getTime()))return s.slice(0,16).replace('T',' ');
  var p=function(x){return ('0'+x).slice(-2)};
  return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes());
 }
 function saveFile(name,text){
  try{
   var blob=new Blob([text],{type:'application/json'});
   var url=URL.createObjectURL(blob);
   var a=document.createElement('a');
   a.href=url; a.download=name; a.style.display='none';
   document.body.appendChild(a); a.click();
   setTimeout(function(){try{URL.revokeObjectURL(url);a.parentNode&&a.parentNode.removeChild(a)}catch(e){}},2000);
   return true;
  }catch(e){ console.warn('[v837] download',e); return false }
 }
 function fname(prefix,ext){
  var d=new Date(),p=function(x){return ('0'+x).slice(-2)};
  return prefix+'-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+'.'+(ext||'json');
 }
 function cardHtml(){
  return '<div class="card sec" id="bkOps"><div class="top"><b>نسخة كاملة · استرجاع · ضبط المصنع</b></div>'
   +'<div class="mut" style="font-size:12px;margin:6px 0 10px">النسخة الكاملة بتتنزل كملف على جهازك. الاسترجاع بيقرا ملف. ضبط المصنع بيعمل نسخة قبل المسح.</div>'
   +'<div class="mut" style="font-size:11.5px;margin:-4px 0 10px">القاعدة بتحفظ آخر ٥ نسخ كاملة، والباقي بيتشال منه محتوى النسخة (السجل بيفضل).</div>'
   +'<div class="acts" style="display:flex;gap:8px;flex-wrap:wrap">'
   +'<button class="b p" type="button" id="bkExport">نزّل نسخة</button>'
   +'<button class="b g" type="button" id="bkRestore">استرجاع من ملف</button>'
   +'<input type="file" id="bkFile" accept="application/json,.json" style="display:none">'
   +'</div>'
   +'<div id="bkOpsMsg" style="font-size:12.5px;margin-top:10px;line-height:1.9"></div>'
   +'<div id="bkFormatRuns" style="margin-top:12px"></div>'
   +'<div id="bkOpsErr" style="color:#b91c1c;font-size:12.5px;min-height:16px;margin-top:6px"></div></div>'
   +'<div class="card sec" id="bkDanger" style="margin-top:14px;border-color:#fca5a5;background:#fff7f7">'
   +'<div class="top"><b style="color:#991b1b">ضبط المصنع الشركة</b></div>'
   +'<div style="font-size:12.5px;color:#991b1b;margin:6px 0 10px;line-height:1.9">ضبط المصنع بيمسح بيانات التشغيل ويرجّع ترقيم المستندات من الأول. مش زي التحميل — ده إجراء مش رجوع فيه.</div>'
   +'<button class="b g" type="button" id="bkFormat" style="border-color:#dc2626;color:#b91c1c">ضبط المصنع…</button></div>';
 }
 function msg(html){var el=document.getElementById('bkOpsMsg'); if(el)el.innerHTML=html}
 function err(m){var el=document.getElementById('bkOpsErr'); if(el)el.textContent=m||''}
 function lock(on){
  ['bkExport','bkRestore','bkFormat'].forEach(function(id){var b=document.getElementById(id); if(b)b.disabled=!!on});
 }
 /* ---------- نزّل نسخة ---------- */
 function doExport(){
  if(ST.busy)return; ST.busy=1; lock(1); err(''); msg('بيتم تجهيز النسخة من القاعدة…');
  SB.rpc('rpc_backup_export',{}).then(function(res){
   var o=(res&&(res.data||res))||{};
   if(o&&o.ok===false){ throw new Error(String(o.message||o.error||'القاعدة رفضت')); }
   var txt=JSON.stringify(o);
   var ok=saveFile(fname('erp-backup'),txt);
   ST.busy=0; lock(0);
   msg(ok?('نزلت النسخة · <b dir="ltr">'+E(bytes(txt.length))+'</b> · جداول: <b>'+E(o.tables_count==null?'لم يُسجَّل':o.tables_count)+'</b>')
         :'مقدرتش أنزّل الملف — المتصفح منع التنزيل.');
  }).catch(function(e){
   ST.busy=0; lock(0); msg(''); err('مقدرناش نعمل النسخة: '+errText(e));
  });
 }
 /* ---------- استرجاع من ملف ---------- */
 function doRestore(payload,force){
  if(ST.busy)return; ST.busy=1; lock(1); err('');
  msg('<b>بيسترجع… متقفلش الصفحة.</b> الاسترجاع نداء واحد وممكن ياخد وقت.');
  /* v1185: الاسترجاع بقى على rpc_backup_restore_safe — بيعمل نسخة أمان الأول
     وبعدين بينادى rpc_backup_restore. كل رفض بيرفع خطأ، فالرد 200 معناه اتنفّذ.
     مفيش مفتاح ok فى الرد، و fingerprint_matched=false مع forced=true نجاح مش رفض. */
  SB.rpc('rpc_backup_restore_safe',{p_payload:payload,p_force:!!force}).then(function(res){
   var o=(res&&(res.data||res))||{};
   ST.busy=0; lock(0); ST.forcePayload=null;
   var _num=function(v){try{return Number(v).toLocaleString('en-US')}catch(_e){return String(v)}};
   var t=(o.tables_count!=null)?_num(o.tables_count):'لم يُسجّل';
   var n=(o.total_rows!=null)?_num(o.total_rows):'لم يُسجّل';
   var sb=(o.safetyBackup /* عقد مختلط — الاحتياطى مقصود */ ||o.safety_backup)||null;
   var sbName=sb?(typeof sb==='string'?sb:String(sb.name||sb.filename||'')):'';
   var h='<div style="border:1px solid #86efac;background:#f0fdf4;border-radius:10px;padding:10px 12px">';
   h+='<b>تم الاسترجاع</b> · جداول: <b dir="ltr">'+E(t)+'</b> · صفوف: <b dir="ltr">'+E(n)+'</b>';
   if(o.total_rows_before!=null)h+=' · قبل: <b dir="ltr">'+E(String(o.total_rows_before))+'</b>';
   if(sbName)h+='<div style="margin-top:6px">اتعملت نسخة أمان اسمها <bdi dir="ltr">'+E(sbName)+'</bdi> قبل الاسترجاع.</div>';
   if(o.changed===false)h+='<div style="margin-top:6px">الملف مطابق للوضع الحالى — مفيش تغيير.</div>';
   if(o.forced===true)h+='<div style="margin-top:6px">اتنفذ بالقوة: البصمة كانت مختلفة، والنسخة اللى فوق هى الوضع الحالى.</div>';
   if(o.warning)h+='<div style="margin-top:6px">'+E(String(o.warning))+'</div>';
   if(o.message)h+='<div style="margin-top:6px">'+E(String(o.message))+'</div>';
   h+='</div>';
   msg(h);
   setTimeout(function(){try{location.reload()}catch(e){try{window.__swallow&&window.__swallow('L31330r',e)}catch(_){}}},1800);
  }).catch(function(e){
   ST.busy=0; lock(0);
   var _b=(e&&(e.body||e.data))||{};
   var raw=String((e&&(e.raw||e.message))||e||'مرفوض');
   var db=String(_b.db_fingerprint /* عقد مختلط — الاحتياطى مقصود */ ||_b.dbFingerprint||'');
   var fl=String(_b.file_fingerprint /* عقد مختلط — الاحتياطى مقصود */ ||_b.fileFingerprint||'');
   var fpBad=/fingerprint|بصمة|mismatch/i.test(raw);
   if(fpBad&&!force){
    ST.forcePayload=payload;
    msg('<div style="border:1px solid #f0b429;background:#fffbeb;border-radius:10px;padding:10px 12px"><b>مفيش استرجاع — بصمة الملف مختلفة عن بصمة القاعدة.</b>'
     +'<div style="margin-top:6px">'+E(raw)+'</div>'
     +((db||fl)?('<div class="mut" style="font-size:12.5px;margin-top:6px">بصمة القاعدة: <bdi dir="ltr">'+E(db||'—')+'</bdi> · بصمة الملف: <bdi dir="ltr">'+E(fl||'—')+'</bdi></div>'):'')
     +'<div style="margin-top:8px"><button class="b g" type="button" id="bkForce" style="border-color:#dc2626;color:#b91c1c">استرجاع بالقوة (force)</button>'
     +'<span class="mut" style="font-size:11.5px;margin-inline-start:8px">مش زرار عابر — بيسترجع نسخة مش مطابقة للوضع الحالى.</span></div></div>');
    var fb=document.getElementById('bkForce');
    if(fb&&!fb.__w){fb.__w=1;fb.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();
      window.__cfm('الاسترجاع بالقوة بيسترجع نسخة مش مطابقة للوضع الحالى. تأكد إنك عارف الفرق المكتوب فوق.',function(){doRestore(ST.forcePayload,true)});
    })}
    return;
   }
   msg('<div style="border:1px solid #fca5a5;background:#fef2f2;border-radius:10px;padding:10px 12px"><b style="color:#b91c1c">الاسترجاع اترفض.</b> مفيش صف اتغيّر — ده أمان مش خطأ.<div style="margin-top:6px">'+E(raw)+'</div></div>');
  });
 }
 /* ---------- ضبط المصنع ---------- */
 function doFormat(){
  if(ST.busy)return;
  var old=document.getElementById('bkFmtDlg'); if(old)old.remove();
  var w=document.createElement('div'); w.id='bkFmtDlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10000;padding:50px 12px;overflow:auto';
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(560px,96vw)">'
   +'<b style="font-size:15px">ضبط المصنع الشركة</b>'
   +'<p style="margin:10px 0 12px;line-height:1.9">ضبط المصنع بيمسح بيانات التشغيل ويرجّع الشركة لحالتها الأولى. <b>ترقيم المستندات هيبدأ من جديد.</b> القاعدة بتعمل نسخة كاملة قبل المسح، والنسخة بتتنزل على جهازك بعد ضبط المصنع.</p>'
   +'<div class="field2" style="margin:8px 0 4px"><label>اكتب <b dir="ltr">FORMAT-ERP-PRO</b> بنفسك للتأكيد</label>'
   +'<input class="ctl" id="bkFmtCode" dir="ltr" autocomplete="off" placeholder="FORMAT-ERP-PRO"></div>'
   +'<div id="bkFmtErr" style="color:#dc2626;font-size:12.5px;min-height:18px"></div>'
   +'<div style="margin-top:12px;display:flex;gap:8px"><button class="b p" data-bkfmt-ok type="button" disabled style="background:#dc2626;border-color:#dc2626;opacity:.5">تأكيد ضبط المصنع</button>'
   +'<button class="b" data-bkfmt-x type="button">رجوع</button></div></div>';
  document.body.appendChild(w);
  (function gate(){
   var inp=w.querySelector('#bkFmtCode'), ok=w.querySelector('[data-bkfmt-ok]');
   if(!inp||!ok)return;
   var upd=function(){
    var good=String(inp.value||'').trim()==='FORMAT-ERP-PRO';
    ok.disabled=!good;
    ok.style.opacity=good?'1':'.5';
   };
   inp.addEventListener('input',upd); upd();
  })();
  w.addEventListener('click',function(e){
   if(e.target===w||(e.target.closest&&e.target.closest('[data-bkfmt-x]'))){w.remove();return}
   if(!(e.target.closest&&e.target.closest('[data-bkfmt-ok]')))return;
   var b=w.querySelector('[data-bkfmt-ok]'),er=w.querySelector('#bkFmtErr');
   var codeEl=w.querySelector('#bkFmtCode');
   var typed=codeEl?String(codeEl.value||'').trim():'';
   if(typed!=='FORMAT-ERP-PRO'){ if(er)er.textContent='لازم تكتب العبارة بنفسك زي ما هى.'; return }
   b.disabled=true;
   SB.rpc('rpc_company_format',{p_confirm:typed,p_backup:true}).then(function(res){
    var o=(res&&(res.data||res))||{};
    if(o&&o.ok===false){b.disabled=false; if(er)er.textContent='القاعدة رفضت: '+String(o.message||o.error||'مرفوض'); return}
    w.remove();
    var rid=o.run_id /* عقد مختلط — الاحتياطى مقصود */ ||o.runId||'';
    var h='<div style="border:1px solid #86efac;background:#f0fdf4;border-radius:10px;padding:10px 12px">';
    h+='<b>اتعمل ضبط المصنع.</b>';
    if(o.wiped_rows!=null) h+=' · صفوف اتمسحت: <b dir="ltr">'+E(o.wiped_rows)+'</b>';
    h+='<div style="margin-top:6px">نسخة ما قبل ضبط المصنع محفوظة، رقمها <b dir="ltr">'+E(rid||'لم يُسجَّل')+'</b>، وتقدر تنزّلها من الإعدادات في أي وقت.</div>';
    h+='<div style="margin-top:4px"><b>ترقيم المستندات بدأ من جديد.</b></div>';
    h+='<div style="margin-top:4px;font-size:12px">النسخة مش فيها مفتاح المساعد — المساعد هيتطلب مفتاح تانى بعد ضبط المصنع.</div>';
    h+='</div>';
    msg(h);
    if(rid) fetchAndDownload(rid,'نسخة ما قبل ضبط المصنع');
    else err('مفيش رقم نسخة في الرد — التنزيل التلقائي مش ممكن.');
    loadRuns();
   }).catch(function(e){
    b.disabled=false; if(er)er.textContent='مقدرناش ننفذ ضبط المصنع: '+errText(e);
   });
  });
 }
 function fetchAndDownload(runId,label){
  err('');
  SB.rpc('rpc_backup_fetch',{p_run_id:runId}).then(function(res){
   var o=(res&&(res.data||res))||{};
   if(o&&o.ok===false){ err('مقدرناش نجيب النسخة: '+String(o.error||o.message||'مرفوض')); return }
   var txt=JSON.stringify(o.payload==null?o:o.payload);
   var ok=saveFile(fname('erp-backup-'+(o.reason||'manual')),txt);
   msg((document.getElementById('bkOpsMsg')||{}).innerHTML+='<div style="margin-top:6px">'+(ok?('نزلت '+E(label||'النسخة')+' · <b dir="ltr">'+E(bytes(txt.length))+'</b>'):'المتصفح منع تنزيل الملف.')+'</div>');
  }).catch(function(e){ err('مقدرناش نجيب النسخة: '+errText(e)) });
 }
 /* ---------- قايمة نسخ ما قبل ضبط المصنع ---------- */
 function loadRuns(){
  var host=document.getElementById('bkFormatRuns'); if(!host)return;
  host.innerHTML='<div class="mut" style="font-size:12px">بيتم قراءة سجل نسخ ضبط المصنع…</div>';
  SB.rpc('rpc_format_backups_list',{p_limit:20}).then(function(res){
   var o=(res&&(res.data||res))||{};
   var rows=Array.isArray(o.rows)?o.rows:[];
   if(!rows.length){ host.innerHTML='<div class="mut" style="font-size:12px">مفيش نسخ ضبط المصنع مسجّلة.</div>'; return }
   var h='<div style="font-size:12.5px;font-weight:700;margin-bottom:6px">نسخ ما قبل ضبط المصنع <span class="mut" style="font-weight:400">('+rows.length+(o.total!=null?(' من '+E(o.total)):'')+')</span></div>';
   h+='<div class="tw"><table style="width:100%"><thead><tr><th>التاريخ</th><th>رقم النسخة</th><th>الحجم</th><th>الحالة</th><th></th></tr></thead><tbody>';
   rows.forEach(function(r){
    var rid=r.runId /* عقد مختلط — الاحتياطى مقصود */ ||r.run_id||'';
    h+='<tr><td dir="ltr">'+E(dtxt(r.createdAt /* عقد مختلط — الاحتياطى مقصود */ ||r.created_at))+'</td><td dir="ltr" style="font-size:11px">'+E(String(rid).slice(0,8))+'…</td>'
     +'<td dir="ltr">'+E(bytes(r.bytes))+'</td><td>'+E(stLabel(r.status))+'</td>'
     +'<td style="white-space:nowrap">'+(rid?'<button class="b sq g" type="button" data-bkfetch="'+E(rid)+'" style="font-size:11px;padding:2px 7px">نزّل</button>'
      +'<button class="b sq g" type="button" data-bkdel="'+E(rid)+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px;color:#b91c1c">احذف</button>':'')+'</td></tr>';
   });
   h+='</tbody></table></div>';
   host.innerHTML=h;
  }).catch(function(e){
   host.innerHTML='<div style="color:#b91c1c;font-size:12px">مقدرناش نقرا سجل نسخ ضبط المصنع: '+E(errText(e))+'</div>';
  });
 }
 function mount(){
  if(route()!=='backup-settings')return;
  var sc=document.getElementById('screen'); if(!sc)return;
  if(!document.getElementById('bkOps')){
   var card=document.createElement('div'); card.innerHTML=cardHtml();
   var frag=document.createDocumentFragment();
   while(card.firstChild){ frag.appendChild(card.firstChild) }
   sc.insertBefore(frag,sc.firstChild);
   ST.list=null;
  }
  var ex=document.getElementById('bkExport');
  if(ex&&!ex.__w){ex.__w=1;ex.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();doExport()})}
  var rs=document.getElementById('bkRestore');
  if(rs&&!rs.__w){rs.__w=1;rs.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();
   var f=document.getElementById('bkFile'); if(f)f.click();
  })}
  var fm=document.getElementById('bkFormat');
  if(fm&&!fm.__w){fm.__w=1;fm.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();doFormat()})}
  var fi=document.getElementById('bkFile');
  if(fi&&!fi.__w){fi.__w=1;fi.addEventListener('change',function(){
   var file=fi.files&&fi.files[0]; if(!file)return;
   err('');
   var fr=new FileReader();
   fr.onload=function(){
    var payload=null;
    try{ payload=JSON.parse(String(fr.result||'')) }catch(e){ err('الملف مش JSON صالح.'); return }
    if(!payload||typeof payload!=='object'){ err('الملف فاضي أو مش نسخة.'); return }
    doRestore(payload,false);
   };
   fr.onerror=function(){ err('مقدرناش نقرا الملف.') };
   fr.readAsText(file);
   fi.value='';
  })}
  if(ST.list===null){ ST.list=1; loadRuns() }
 }
 document.addEventListener('click',function(e){
  if(!e.target||!e.target.closest)return;
  if(route()!=='backup-settings')return;
  var d=e.target.closest('[data-bkdel]');
  if(d){
   e.preventDefault();e.stopImmediatePropagation();
   var rid=String(d.getAttribute('data-bkdel')||'');
   if(!rid)return;
   window.__cfm('هتتشال نسخة ضبط المصنع دي نهائيًا. تأكد؟',function(){
   d.disabled=true;
   SB.rpc('rpc_format_backup_delete',{p_run_id:rid}).then(function(res){
    var o=(res&&(res.data||res))||{};
    if(o&&o.ok===false){ d.disabled=false; err(String(o.error||o.message||'مرفوض')); return }
    err(''); say('اتمسحت النسخة'); loadRuns();
   }).catch(function(e2){ d.disabled=false; err('مقدرناش نمسح النسخة: '+errText(e2)) });
   });
   return;
  }
  var b=e.target.closest('[data-bkfetch]');
  if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  fetchAndDownload(b.getAttribute('data-bkfetch'),'نسخة ما قبل ضبط المصنع');
 },true);
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v837){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(mount,0);setTimeout(mount,300);setTimeout(mount,900);return r};
  try{_o.__v837=1}catch(e){}
 }
 setTimeout(mount,800); setTimeout(mount,1800);
})();


;

/* v841: قوايم ثابتة من الكتالوج — rpc_lookup_values مرة واحدة للجلسة */
(function(){
 if(window.__v841lk)return; window.__v841lk=1;
 window.__LOOKUP=null; window.__lookupBusy=null;
 window.lookupList=function(key){
  if(!key||!window.__LOOKUP)return null;
  var a=window.__LOOKUP[key];
  return (Array.isArray(a)&&a.length)?a:null;
 };
 window.lookupLoad=function(force){
  if(window.__LOOKUP&&!force)return Promise.resolve(window.__LOOKUP);
  if(window.__lookupBusy&&!force)return window.__lookupBusy;
  window.__lookupBusy=SB.rpc('rpc_lookup_values',{}).then(function(res){
   var o=(res&&(res.data||res))||{};
   window.__LOOKUP=(o&&typeof o==='object')?o:{};
   window.__lookupBusy=null;
   try{ if(typeof window.__v707Refresh==='function')window.__v707Refresh() }catch(e){}
   return window.__LOOKUP;
  }).catch(function(e){
   window.__lookupBusy=null;
   console.warn('[v841] lookup_values',e);
   return null;
  });
  return window.__lookupBusy;
 };
 var n=0;
 (function boot(){
  try{
   if(window.SB&&typeof SB.rpc==='function'){ window.lookupLoad(); return }
  }catch(e){}
  if(++n>60)return;
  setTimeout(boot,250);
 })();
})();
