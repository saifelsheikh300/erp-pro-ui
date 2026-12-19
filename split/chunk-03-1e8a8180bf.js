
/* v223: أسعار الصرف · مسميات وظيفية · إعدادات نقاط البيع */
(function(){
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L9728',e)}catch(_){}}
/* v1082: بوابة واحدة للتوست — كل الطباعة تعدى على window.toast عشان الـdedupe تشتغل */
if(typeof window.toast==='function')window.toast(m);}
function txt(v){return (v==null||String(v).trim()==='')?'لم يُسجَّل':esc(v)}
function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):esc(v)}
function num(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:6})+'</bdi>'}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data||r.items))||[]}
function tbl(cols,rows,empty,rowf){
var h='<div class="tw"><table style="width:100%"><thead><tr>'+cols.map(function(c){return '<th>'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>';
if(!rows.length)h+='<tr><td colspan="'+cols.length+'" class="mut" style="text-align:center;padding:18px">'+esc(empty)+'</td></tr>';
else h+=rows.map(function(r){return '<tr>'+rowf(r).map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('');
return h+'</tbody></table></div>';
}
function byLabel(root,re){
var fs=[].slice.call(root.querySelectorAll('.field2'));
for(var i=0;i<fs.length;i++){var l=fs[i].querySelector('label');if(l&&re.test(l.textContent||'')){var e=fs[i].querySelector('input,select,textarea');if(e)return e}}
return null;
}

/* ============ أسعار الصرف ============ */
var FXROWS=[];
function fxShell(){
return '<div class="phead"><div class="ptitle"><h2>أسعار الصرف</h2><small>سعر كل عملة مقابل العملة الأساسية</small></div>'+
'<div class="acts" style="margin:0"><button class="b g" id="fxReload">تحديث</button><!-- v1484: زرار «سعر جديد» اتشال — الدالة مش موجودة، محتاج ميزة --></div></div>'+
'<div class="card sec"><div id="fxBody" class="mut">بيتم التحميل…</div></div>';
}
function fxLoad(){
var b=document.getElementById('fxBody');if(!b)return;
call('rpc_exchange_rates_list',{p_currency_code:null,p_from:null,p_to:null,p_page:1,p_size:200}).then(function(r){
var rows=rowsOf(r);FXROWS=rows;
b.innerHTML=tbl(['العملة','التاريخ','السعر مقابل الأساس',''],rows,'مفيش أسعار مسجلة',function(x){
var id=x.id||x.rateId||'';
return [txt(x.currencyCode /* عقد مختلط — الاحتياطى مقصود */ ||x.currency_code),dt(x.rateDate /* عقد مختلط — الاحتياطى مقصود */ ||x.rate_date),num(x.rateToBase /* عقد مختلط — الاحتياطى مقصود */ ||x.rate_to_base),''/* v1485: زرار «حذف» اتشال — الدالة مش موجودة، محتاج ميزة */];
});
}).catch(function(e){b.innerHTML='<div style="color:#dc2626">تعذّر تحميل الأسعار: '+esc(errText(e))+'</div>'});
}
/* v1484: fxNew اتشالت — دالة ميتة. */
/* v1484: fxDel اتشالت — دالة ميتة. */

/* ============ مسميات وظيفية ============ */
/* v1484: jtShell اتشالت — دالة ميتة. */
function jtLoad(){
var b=document.getElementById('jtBody');if(!b)return;
call('rpc_job_titles_list',{p_search:null,p_department_id:null,p_page:1,p_size:100}).then(function(r){
var rows=rowsOf(r);
b.innerHTML=tbl(['الكود','الاسم','القسم','ملاحظات',''],rows,'مفيش مسميات مسجلة',function(x){
var id=x.id||'';
return [txt(x.code),txt(x.name),txt(x.departmentName /* عقد مختلط — الاحتياطى مقصود */ ||x.department_name),txt(x.notes),id?'<button class="b g" data-jt-del="'+esc(id)+'">حذف</button>':'<span class="mut">لم يُسجَّل</span>'];
});
}).catch(function(e){b.innerHTML='<div style="color:#dc2626">تعذّر تحميل المسميات: '+esc(errText(e))+'</div>'});
}
/* v1484: jtNew اتشالت — دالة ميتة. */


/* v1288: ربط 13 قائمة اختيار إضافية برسالة «تعذّر تحميل القائمة». */
/* v1287: مسار واحد لفشل تحميل البيانات — رسالة حقيقية بدل الفشل الصامت */
window.__loadFail=function(where,msg,el){
 try{
  var host=el||null;
  if(!host){ try{ var ovs=document.querySelectorAll('.over'); for(var i=ovs.length-1;i>=0;i--){ if(ovs[i].querySelector('.modal')){ host=ovs[i]; break } } }catch(_){} }
  if(!host) host=document.getElementById('screen');
  if(host&&host.insertBefore){
   var d=document.createElement('div');
   d.className='note'; d.setAttribute('data-loadfail',where);
   d.style.cssText='color:#b91c1c;background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:9px 12px;margin:8px 0;font-size:12.5px';
   d.textContent=msg;
   var old=host.querySelector('[data-loadfail="'+where+'"]'); if(old)old.remove();
   host.insertBefore(d,host.firstChild);
  } else { console.warn(msg) } /* v1483: toastMsg مش موجودة */
 }catch(e){}
};
window.__loadFailOpt=function(sel,msg){
 try{var el=(typeof sel==='string')?document.querySelector(sel):sel; if(!el)return;
  el.innerHTML='<option value="">'+String(msg).replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</option>';}catch(e){}
};
/* ============ إعدادات نقاط البيع ============ */
function posCfgLoad(){
var sc=document.getElementById('screen');if(!sc)return;
call('rpc_pos_settings',{}).then(function(s){
s=s||{};
var map=[['السماح بالبيع الآجل','allowCreditSales'],['عملة نقطة البيع','currency'],['المستودع الافتراضي','defaultWarehouseId'],['طباعة الإيصال','printReceipt'],['تقريب النقدية','cashRounding'],['بادئة رقم الفاتورة','invoicePrefix']];
map.forEach(function(m){
var el=byLabel(sc,new RegExp(m[0]));
if(!el)return;
var v=s[m[1]];
if(v==null)return;
if(el.tagName==='SELECT'){el.value=String(v)}else if(el.type==='checkbox'){el.checked=!!v}else{el.value=String(v)}
});
 }).catch(function(e){ try{ window.__posCfgFail=1; window.__loadFail('poscfg','تعذّر تحميل إعدادات نقطة البيع المحفوظة — متحفظش دلوقتى.',document.getElementById('screen')); try{document.querySelectorAll('#screen button').forEach(function(b){if(/حفظ/.test(b.textContent||'')){b.disabled=true;b.setAttribute('data-poscfgblock','1');b.setAttribute('title','تعذّر تحميل الإعدادات — الحفظ مقفول')}})}catch(_){} }catch(_){}});
}
/* v1484: posCfgSave اتشالت — دالة ميتة. */

PAGES['fx-settings']={t:'أسعار الصرف',sec:'المالية',up:'fin-settings',html:function(){setTimeout(fxLoad,40);return fxShell()}};
/* v1130: كود ميت اتشال */
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__f1){
var w=function(r){var ret=_o.apply(this,arguments);try{if(r==='pos-config')setTimeout(posCfgLoad,150)}catch(e){try{window.__swallow&&window.__swallow('L9875',e)}catch(_){}}return ret};
w.__f1=1;window.openRoute=w;
}
})();

;

/* v223: حفظ قيد اليومية على rpc_journal_entry_create */
(function(){
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L9884',e)}catch(_){}}
/* v1082: بوابة واحدة للتوست — كل الطباعة تعدى على window.toast عشان الـdedupe تشتغل */
if(typeof window.toast==='function')window.toast(m);}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function n0(v){var s=String(v==null?'':v).replace(/,/g,'').trim();if(!s)return 0;var n=Number(s);return isFinite(n)?n:0}
function kindLabelFor(t){return t==='customer'?'العميل':(t==='supplier'?'المورد':(t==='partner'?'الشريك':'الطرف'))}
function injectHeader(){
var sc=document.getElementById('screen');if(!sc)return;
if(document.getElementById('jvHead'))return;
var anchor=sc.querySelector('.card.sec');if(!anchor)return;
var box=document.createElement('div');
box.id='jvHead';
box.className='card sec';
box.style.marginBottom='12px';
box.innerHTML='<div class="cols" style="--n:2"><div class="field2"><label>وصف القيد *</label><input class="ctl" id="jvDesc" placeholder="مثلاً: قيد تسوية نهاية الشهر"></div>'+
'<div class="field2"><label>حالة القيد</label><select class="ctl" id="jvStatus"><option value="draft">مسودة</option><option value="approved">معتمد</option></select></div></div>'+
'<div id="jvErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
var host=anchor.parentNode||sc;host.insertBefore(box,anchor);
}
function collect(){
var sc=document.getElementById('screen');
var dateEl=null;
var inputs=[].slice.call(sc.querySelectorAll('input'));
for(var i=0;i<inputs.length;i++){if(inputs[i].type==='date'){dateEl=inputs[i];break}}
var date=dateEl?String((dateEl.getAttribute&&dateEl.getAttribute('data-iso'))||dateEl.value||'').trim():'';
var rows=[].slice.call(sc.querySelectorAll('tbody tr'));
var heads=[].slice.call(sc.querySelectorAll('thead th')).map(function(t){return String(t.textContent||'').replace(/\s+/g,' ').trim()});
var iDeb=-1,iCre=-1,iDesc=-1;
heads.forEach(function(h,i){if(iDeb<0&&/مدين/.test(h))iDeb=i;if(iCre<0&&/دائن/.test(h))iCre=i;if(iDesc<0&&/بيان|وصف|شرح/.test(h))iDesc=i});
var lines=[],sumD=0,sumC=0,bad='';
rows.forEach(function(tr,i){
var sel=tr.querySelector('select');
var ins=[].slice.call(tr.querySelectorAll('input'));
if(!sel||ins.length<3)return;
var acc=sel.value;
var cellIn=function(idx){
if(idx<0)return null;
var c=tr.cells&&tr.cells[idx];if(!c)return null;
return c.querySelector('input,textarea');
};
var dEl=cellIn(iDeb),cEl=cellIn(iCre),dsEl=cellIn(iDesc);
/* احتياطى لو الرأس مالوش الأعمدة المتوقعة: الترتيب القديم */
var debit=n0(dEl?dEl.value:(ins[1]?ins[1].value:0));
var credit=n0(cEl?cEl.value:(ins[2]?ins[2].value:0));
var desc=dsEl?String(dsEl.value||'').trim():(ins[3]?String(ins[3].value||'').trim():'');
if(!acc&&!debit&&!credit)return;
if(!acc){bad='السطر '+(i+1)+': اختر حساب';return}
if(debit<0||credit<0){bad='السطر '+(i+1)+': المبلغ مش ممكن يكون سالب';return}
if(debit>0&&credit>0){bad='السطر '+(i+1)+': السطر إما مدين أو دائن، مش الاتنين';return}
sumD+=debit;sumC+=credit;
var _pt=String(tr.getAttribute('data-v655pt')||''), _pid=String(tr.getAttribute('data-v655pid')||'');
var _meta=(window.__acctMeta||{})[String(acc)]||null;
if(_meta&&_meta.partyRequired&&!_pt){
 if(!String(_meta.partyKind||'')){bad='السطر '+(i+1)+': نوع الطرف مش متحدد للحساب ده — يتحدد من دليل الحسابات الأول.';return}
 bad='السطر '+(i+1)+': الحساب ده حساب طرف — اختر '+kindLabelFor(_meta.partyKind);return}
if(_pt&&!_pid){bad='السطر '+(i+1)+': اختر '+(_pt==='customer'?'العميل':(_pt==='supplier'?'المورد':'الشريك'))+' — الحساب ده حساب طرف ومحتاج طرف';return}
var _ln={account_id:acc,debit:debit,credit:credit,description:desc};
if(_pt&&_pid){_ln.party_type=_pt;_ln.party_id=_pid}
lines.push(_ln);
});
return {date:date,lines:lines,sumD:sumD,sumC:sumC,bad:bad};
}
/* v1188: كل رسائل التحقق كانت بتتكتب فى #jvErr، ولو الصندوق ده مش موجود
   (injectHeader مالقاش مكانه) الرسالة كانت بتضيع والزرار يبقى ميت فى صمت.
   بقى بنعمله لو مش موجود، والرفض بيتقال كمان فى توست. */
function jvErrBox(){
 var e=document.getElementById('jvErr');
 if(e)return e;
 var sc=document.getElementById('screen'); if(!sc)return null;
 e=document.createElement('div'); e.id='jvErr';
 e.style.cssText='color:#dc2626;font-size:12.5px;margin:10px 0;font-weight:600';
 var h=sc.querySelector('.phead');
 try{ if(h&&h.parentNode)h.parentNode.insertBefore(e,h.nextSibling); else sc.insertBefore(e,sc.firstChild) }catch(_){ sc.appendChild(e) }
 return e;
}
async function save(){
var err=jvErrBox();if(err)err.textContent='';
var desc=((document.getElementById('jvDesc')||{}).value||'').trim();
if(!desc){if(err)err.textContent='وصف القيد مطلوب';return}
var c=collect();
if(c.bad){if(err)err.textContent=c.bad;return}
if(c.lines.length<2){if(err)err.textContent='القيد محتاج سطرين على الأقل';return}
if(Math.abs(c.sumD-c.sumC)>0.01){var _dm='القيد مش متوازن: مدين '+c.sumD.toFixed(2)+' ودائن '+c.sumC.toFixed(2)+' · الفرق '+Math.abs(c.sumD-c.sumC).toFixed(2)+' — لازم يتقفل قبل الحفظ.';if(err)err.textContent=_dm;say(_dm);return}
if(c.sumD<=0){if(err)err.textContent='المبلغ لازم يكون أكبر من صفر';return}
if(!c.date){if(err)err.textContent='تاريخ القيد مطلوب';return}
var status=((document.getElementById('jvStatus')||{}).value)||'draft';
if(window.__invGuard){ try{ var _invMsg=await window.__invGuard(c.lines); if(_invMsg){ if(err)err.textContent=_invMsg; return } }catch(_ig){try{window.__swallow&&window.__swallow('L1487inv',e)}catch(_){}} }
var btn=document.querySelector('#screen [data-act="save"]');
if(btn)btn.disabled=true;
try{
/* v1422: الحفظ بقى بينده دالة الإنشاء الحقيقية rpc_journal_entry_create.
   كان بينده rpc_journal_entry_create_try (نسخة تحقق) — ونسخة التحقق بترفض حسابات القاعدة نفسها بتقبلها
   (مثال: 5.001 تكلفة البضاعة المباعة اترفضت «حساب مخزون» من _try واتقبلت من create).
   القاعدة هى الحكم — الواجهة متكررش التحقق. */
var _res=await call('rpc_journal_entry_create',{p_entry_date:c.date,p_description:desc,p_lines:c.lines,p_reference:'',p_doc_status:status});
var _o=Array.isArray(_res)?_res[0]:(_res||{});
if(_o&&_o.ok===false){ if(err)err.textContent='القاعدة رفضت القيد: '+String(_o.error||_o.message||'مرفوض')+(_o.sqlstate?(' · '+_o.sqlstate):''); return }
var uuid=(typeof _o==='string')?_o:((_o&&(_o.id||_o.entry_id||_o.entryId))||(_o&&_o.entry&&(_o.entry.id))||null);
var numtxt='';
try{var j=await call('rpc_journal_get',{p_id:(uuid&&uuid.id)?uuid.id:uuid});var row=(Array.isArray(j)?j[0]:j)||{};numtxt=row.number||row.entry_number||row.entryNumber||'';
var _pl=row.lines||row.details||[];
var _pt2=[].slice.call(_pl||[]).filter(function(x){return x&&(x.partyType /* عقد مختلط — الاحتياطى مقصود */ ||x.party_type)});
if(_pt2.length){var _echo=document.getElementById('jvPartyEcho');if(!_echo){_echo=document.createElement('div');_echo.id='jvPartyEcho';_echo.style.cssText='margin-top:8px;font-size:12.5px;color:#14532d';var _host=document.getElementById('jvErr');if(_host&&_host.parentNode)_host.parentNode.insertBefore(_echo,_host.nextSibling)}
_echo.textContent='الطرف المسجل: '+_pt2.map(function(x){return (x.partyType /* عقد مختلط — الاحتياطى مقصود */ ||x.party_type)==='customer'?'عميل':'مورد'}).join(' · ')+' ('+_pt2.length+' سطر)';}
}catch(e){console.warn('[v655] journal_get',e)}
say(numtxt?('اتحفظ القيد '+numtxt):'اتحفظ القيد');
if(err)err.textContent='';
}catch(e){
if(err)err.textContent='مقدرناش نحفظ: '+errText(e);
}finally{if(btn)btn.disabled=false}
}
document.addEventListener('click',function(e){
var t=e.target;if(!t||!t.closest)return;
if(typeof ROUTE==='undefined'||ROUTE!=='journal-new')return;
var b=t.closest('#screen [data-act="save"]');
if(!b)return;
e.preventDefault();e.stopPropagation();
save();
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__j1){
var w=function(r){var ret=_o.apply(this,arguments);try{if(r==='journal-new')setTimeout(injectHeader,120)}catch(e){try{window.__swallow&&window.__swallow('L9983',e)}catch(_){}}return ret};
w.__j1=1;window.openRoute=w;
}
setInterval(function(){try{if(typeof ROUTE!=='undefined'&&ROUTE==='journal-new')injectHeader()}catch(e){try{window.__swallow&&window.__swallow('L9986',e)}catch(_){}}},350);
})();

;

/* v223: مشاريع + قوالب طباعة */
(function(){
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L9993',e)}catch(_){}}
/* v1082: بوابة واحدة للتوست — كل الطباعة تعدى على window.toast عشان الـdedupe تشتغل */
if(typeof window.toast==='function')window.toast(m);}
function txt(v){return (v==null||String(v).trim()==='')?'لم يُسجَّل':esc(v)}
function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):esc(v)}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data||r.items))||[]}
function tbl(cols,rows,empty,rowf){
var h='<div class="tw"><table style="width:100%"><thead><tr>'+cols.map(function(c){return '<th>'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>';
if(!rows.length)h+='<tr><td colspan="'+cols.length+'" class="mut" style="text-align:center;padding:18px">'+esc(empty)+'</td></tr>';
else h+=rows.map(function(r){return '<tr>'+rowf(r).map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('');
return h+'</tbody></table></div>';
}

/* ===== المشاريع ===== */
function prjShell(){
return '<div class="phead"><div class="ptitle"><h2>المشاريع</h2><small>إنشاء ومتابعة المشاريع</small></div>'+
'<div class="acts" style="margin:0"><button class="b g" id="prjReload">تحديث</button><button class="b p" id="prjNew">مشروع جديد</button></div></div>'+
'<div class="card sec"><div id="prjBody" class="mut">بيتم التحميل…</div></div>';
}
function prjLoad(){
var b=document.getElementById('prjBody');if(!b)return;
call('rpc_projects_list',{p_search:null,p_status:null,p_page:1,p_size:100}).then(function(r){
var rows=rowsOf(r);
b.innerHTML=tbl(['الكود','الاسم','العميل','الحالة','البداية','النهاية','الميزانية',''],rows,'مفيش مشاريع مسجلة',function(x){
var id=x.id||'';
return [txt(x.code),txt(x.name),txt(x.customerName /* عقد مختلط — الاحتياطى مقصود */ ||x.customer_name),txt(x.status),dt(x.startDate /* عقد مختلط — الاحتياطى مقصود */ ||x.start_date),dt(x.endDate /* عقد مختلط — الاحتياطى مقصود */ ||x.end_date),money(x.budget),id?'<button class="b g" data-prj-edit="'+esc(id)+'">تعديل</button>':'<span class="mut">لم يُسجَّل</span>'];
});
}).catch(function(e){b.innerHTML='<div style="color:#dc2626">تعذّر تحميل المشاريع: '+esc(errText(e))+'</div>'});
}
function prjForm(row){
row=row||{};
var body='<div class="cols" style="--n:2"><div class="field2"><label>الكود</label><input class="ctl" id="pjCode" dir="ltr" value="'+esc(row.code||'')+'"></div>'+
'<div class="field2"><label>الاسم</label><input class="ctl" id="pjName" value="'+esc(row.name||'')+'"></div>'+
'<div class="field2"><label>تاريخ البداية</label><input class="ctl" id="pjStart" dir="ltr" placeholder="YYYY-MM-DD" value="'+esc(row.startDate /* عقد مختلط — الاحتياطى مقصود */ ||row.start_date||'')+'"></div>'+
'<div class="field2"><label>تاريخ النهاية</label><input class="ctl" id="pjEnd" dir="ltr" placeholder="YYYY-MM-DD" value="'+esc(row.endDate /* عقد مختلط — الاحتياطى مقصود */ ||row.end_date||'')+'"></div>'+
'<div class="field2"><label>الحالة</label><input class="ctl" id="pjStatus" value="'+esc((window.__arStatus?window.__arStatus(row.status):row.status)||'مخطط')+'"></div>'+
'<div class="field2"><label>الميزانية</label><input class="ctl" id="pjBudget" inputmode="decimal" value="'+esc(row.budget!=null?row.budget:0)+'"></div>'+
'<div class="field2"><label>قيمة العقد</label><input class="ctl" id="pjContract" inputmode="decimal" value="'+esc(row.contractValue!=null?row.contractValue:0)+'"></div>'+
'<div class="field2"><label>التكلفة التقديرية</label><input class="ctl" id="pjEst" inputmode="decimal" value="'+esc(row.estimatedCosting!=null?row.estimatedCosting:0)+'"></div></div>'+
'<div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="pjNotes">'+esc(row.notes||'')+'</textarea></div>'+
'<div id="pjErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
modal(row.id?'تعديل مشروع':'مشروع جديد',body,'حفظ');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
if(!g('pjName')){document.getElementById('pjErr').textContent='اكتب اسم المشروع';return}
call('rpc_project_save',{p_id:row.id||null,p_code:g('pjCode')||null,p_name:g('pjName'),p_customer_id:null,p_manager_id:null,p_start_date:g('pjStart')||null,p_end_date:g('pjEnd')||null,p_status:g('pjStatus')||'مخطط',p_budget:Number(g('pjBudget')||0),p_contract_value:Number(g('pjContract')||0),p_notes:g('pjNotes')||null,p_estimated_costing:Number(g('pjEst')||0)})
.then(function(){try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L10043',e)}catch(_){}};say('اتحفظ المشروع');prjLoad()})
.catch(function(e){var el=document.getElementById('pjErr');if(el)el.textContent='مقدرناش نحفظ: '+errText(e)});
},true);
}

/* ===== قوالب الطباعة ===== */
function ptShell(){
return '<div class="phead"><div class="ptitle"><h2>قوالب الطباعة</h2><small>قوالب المستندات</small></div>'+
'<div class="acts" style="margin:0"><button class="b g" id="ptReload">تحديث</button><button class="b p" id="ptNew">قالب جديد</button></div></div>'+
'<div class="card sec"><div id="ptBody" class="mut">بيتم التحميل…</div></div>';
}
function ptLoad(){
var b=document.getElementById('ptBody');if(!b)return;
call('rpc_print_templates_list',{p_doc_type:null,p_search:null}).then(function(r){
var rows=rowsOf(r);
b.innerHTML=tbl(['الكود','الاسم','النوع','المقاس','افتراضي','مفعّل',''],rows,'مفيش قوالب مسجلة',function(x){
var id=x.id||'';
return [txt(x.code),txt(x.nameAr /* عقد مختلط — الاحتياطى مقصود */ ||x.name_ar),txt(x.docType /* عقد مختلط — الاحتياطى مقصود */ ||x.doc_type),txt(x.paperSize /* عقد مختلط — الاحتياطى مقصود */ ||x.paper_size),(x.isDefault /* عقد مختلط — الاحتياطى مقصود */ ||x.is_default)?'نعم':'لا',(x.isActive /* عقد مختلط — الاحتياطى مقصود */ ||x.is_active)?'مفعّل':'معطّل',id?('<button class="b g" data-pt-edit="'+esc(id)+'">تعديل</button> <button class="b g" data-pt-del="'+esc(id)+'">حذف</button>'):'<span class="mut">لم يُسجَّل</span>'];
});
}).catch(function(e){b.innerHTML='<div style="color:#dc2626">تعذّر تحميل القوالب: '+esc(errText(e))+'</div>'});
}
function ptForm(row){
row=row||{};
var body='<div class="cols" style="--n:2"><div class="field2"><label>الكود</label><input class="ctl" id="ptCode" dir="ltr" value="'+esc(row.code||'')+'"></div>'+
'<div class="field2"><label>الاسم</label><input class="ctl" id="ptName" value="'+esc(row.nameAr /* عقد مختلط — الاحتياطى مقصود */ ||row.name_ar||'')+'"></div>'+
'<div class="field2"><label>نوع المستند</label><input class="ctl" id="ptType" value="'+esc(row.docType /* عقد مختلط — الاحتياطى مقصود */ ||row.doc_type||'')+'"></div>'+
'<div class="field2"><label>مقاس الورق</label><input class="ctl" id="ptSize" value="'+esc(row.paperSize /* عقد مختلط — الاحتياطى مقصود */ ||row.paper_size||'A4')+'"></div></div>'+
'<div class="field2" style="margin-top:8px"><label>HTML القالب</label><textarea class="ctl" id="ptHtml" style="min-height:160px;direction:ltr">'+esc(row.html||'')+'</textarea></div>'+
'<div style="display:flex;gap:16px;margin-top:8px"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="ptDefault" '+(row.isDefault /* عقد مختلط — الاحتياطى مقصود */ ||row.is_default?'checked':'')+'> افتراضي</label>'+
'<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="ptActive" '+((row.isActive /* عقد مختلط — الاحتياطى مقصود */ ||row.is_active)?'checked':'')+'> مفعّل</label></div>'+
'<div id="ptErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
modal(row.id?'تعديل قالب':'قالب جديد',body,'حفظ');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
if(!g('ptCode')){document.getElementById('ptErr').textContent='اكتب كود القالب';return}
if(!g('ptName')){document.getElementById('ptErr').textContent='اكتب اسم القالب';return}
var html=g('ptHtml');
if(html.length>500000){document.getElementById('ptErr').textContent='HTML أطول من ٥٠٠ ألف حرف';return}
call('rpc_print_template_save',{p_id:row.id||null,p_code:g('ptCode'),p_name_ar:g('ptName'),p_doc_type:g('ptType')||null,p_html:html||null,p_paper_size:g('ptSize')||'A4',p_is_default:!!(document.getElementById('ptDefault')||{}).checked,p_is_active:!!(document.getElementById('ptActive')||{}).checked})
.then(function(){try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L10084',e)}catch(_){}};say('اتحفظ القالب');ptLoad()})
.catch(function(e){var el=document.getElementById('ptErr');if(el)el.textContent='مقدرناش نحفظ: '+errText(e)});
},true);
}

PAGES['prj-settings']={t:'المشاريع',sec:'المشاريع',html:function(){setTimeout(prjLoad,40);return prjShell()}};
window.__ptLoad=ptLoad;
PAGES['templates/new']={t:'قوالب الطباعة',sec:'الإعدادات',html:function(){setTimeout(ptLoad,40);return ptShell()}};
document.addEventListener('click',function(e){
var t=e.target;if(!t||!t.closest)return;
if(t.closest('#prjReload')){e.preventDefault();prjLoad();return}
if(t.closest('#prjNew')){e.preventDefault();prjForm(null);return}
var pe=t.closest('[data-prj-edit]');
if(pe){e.preventDefault();call('rpc_project_get',{p_project_id:pe.getAttribute('data-prj-edit')}).then(function(r){prjForm(Array.isArray(r)?r[0]:r)}).catch(function(er){say('مقدرناش نجيب المشروع: '+errText(er))});return}
if(t.closest('#ptReload')){e.preventDefault();ptLoad();return}
if(t.closest('#ptNew')){e.preventDefault();ptForm(null);return}
var pte=t.closest('[data-pt-edit]');
if(pte){e.preventDefault();call('rpc_print_template_get',{p_id:pte.getAttribute('data-pt-edit')}).then(function(r){ptForm(Array.isArray(r)?r[0]:r)}).catch(function(er){say('مقدرناش نجيب القالب: '+errText(er))});return}
},true);
})();

;

/* v224: حذف قوالب الطباعة + تعليم حقول إعدادات نقاط البيع غير المدعومة */
(function(){
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L10109',e)}catch(_){}}
/* v1082: بوابة واحدة للتوست — كل الطباعة تعدى على window.toast عشان الـdedupe تشتغل */
if(typeof window.toast==='function')window.toast(m);}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
var SUPPORTED=[/السماح بالبيع الآجل/,/تقريب النقدية/,/عملة نقطة البيع/,/المستودع الافتراضي/,/الخزنة الافتراضية لنقطة البيع/,/بادئة رقم الفاتورة/,/طباعة الإيصال/];
function markUnsupported(){
var sc=document.getElementById('screen');if(!sc)return;
if(typeof ROUTE==='undefined'||ROUTE!=='pos-config')return;
var fields=[].slice.call(sc.querySelectorAll('.field2'));
fields.forEach(function(f){
if(f.getAttribute('data-unsup'))return;
var lab=f.querySelector('label');
var name=lab?String(lab.textContent||''):'';
var ok=SUPPORTED.some(function(re){return re.test(name)});
if(ok)return;
f.setAttribute('data-unsup','1');
var el=f.querySelector('input,select,textarea');
if(el)el.disabled=true;
if(lab&&!/مش مدعوم/.test(lab.textContent||''))lab.insertAdjacentHTML('beforeend',' <span class="mut" style="font-size:10.5px;color:#b45309">· مش مدعوم</span>');
});
var loose=[].slice.call(sc.querySelectorAll('input,select,textarea')).filter(function(el){
return !el.closest('.field2')&&el.type!=='radio'&&el.type!=='checkbox'&&!el.disabled;
});
loose.forEach(function(el){
el.disabled=true;
var host=el.parentNode;
if(host&&host.getAttribute&&!host.getAttribute('data-unsup')){
host.setAttribute('data-unsup','1');
host.insertAdjacentHTML('beforeend',' <span class="mut" style="font-size:10.5px;color:#b45309">· مش مدعوم</span>');
}
});
var radios=[].slice.call(sc.querySelectorAll('input[type=radio]'));
radios.forEach(function(r){if(!r.disabled){r.disabled=true;var host=r.closest('.rcard')||r.closest('label');if(host&&!/مش مدعوم/.test(host.textContent||''))host.insertAdjacentHTML('beforeend',' <span class="mut" style="font-size:10.5px;color:#b45309">· مش مدعوم</span>')}});
}
document.addEventListener('click',function(e){
var t=e.target;if(!t||!t.closest)return;
var d=t.closest('[data-pt-del]');
if(d){e.preventDefault();
var id=d.getAttribute('data-pt-del');
var tr=d.closest('tr');
var label=tr&&tr.cells[1]?tr.cells[1].textContent.trim():'';
if(typeof modal!=='function')return;
modal('حذف قالب طباعة','<p>هيتحذف القالب «'+esc(label)+'». القالب الافتراضى محمى ومش بيتحذف.</p><div id="ptDelErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>','تأكيد الحذف');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;ev.preventDefault();ev.stopPropagation();
call('rpc_print_template_delete',{p_id:id}).then(function(){try{closeModal()}catch(x){try{window.__swallow&&window.__swallow('L10155',x)}catch(_){}};say('اتحذف القالب');try{if(window.__ptLoad)window.__ptLoad()}catch(x){try{window.__swallow&&window.__swallow('L10155',x)}catch(_){}}})
.catch(function(er){
var m=errText(er);
try{closeModal()}catch(x){try{window.__swallow&&window.__swallow('L10158',x)}catch(_){}}
modal('حذف قالب طباعة','<p>القالب «'+esc(label)+'» ماحصلش حذفه.</p><div style="color:#dc2626;font-size:12.5px;margin-top:8px">'+esc(m)+'</div>',null);
});
},true);
return}
},true);
setInterval(function(){try{markUnsupported()}catch(e){try{window.__swallow&&window.__swallow('L10164',e)}catch(_){}}},500);
})();

;

/* v227: تصدير CSV من الجدول الظاهر، من غير أى RPC، والزرار بيتقفل لو الجدول فاضى */
(function(){
var ROUTES={'customers':1,'quotations':1,'orders':1,'delivery-notes':1,'purchase-orders':1,'receipts':1,'journal-entries':1,'stock-entries':1,'pos-opening':1,'sales-persons':1,'suppliers':1,'report-attendance':1,'report-leave-balance':1,'report-sales':1};
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L10172',e)}catch(_){}}}
function txt(el){return el?(el.textContent||'').replace(/\s+/g,' ').trim():''}
function dataRows(t){
return [].slice.call(t.querySelectorAll('tbody tr')).filter(function(tr){
if(tr.querySelector('td[colspan]'))return false;
return tr.cells&&tr.cells.length>1;
});
}
function pickTable(){
var best=null,bn=0;
[].slice.call(document.querySelectorAll('#screen table')).forEach(function(t){
var k=dataRows(t).length;
if(k>bn){bn=k;best=t}
});
return best?{t:best,n:bn}:null;
}
function q(v){
v=String(v==null?'':v);
if(/[",\r\n]/.test(v))return '"'+v.replace(/"/g,'""')+'"';
return v;
}
function stamp(){var d=new Date(),p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
var SIX_TEXT={
 quotations:['رقم العرض','العميل','الحالة'],
 orders:['رقم الطلب','العميل','الحالة','قناة البيع'],
 'delivery-notes':['الاسم','العميل','الحالة','قناة البيع'],
 receipts:['الاسم','المورد','الحالة'],
 'stock-entries':['المستند','نوع الإذن','المصدر / الهدف','الحالة'],
 'pos-opening':['الاسم','الحالة','أمين الصندوق','أمين الصندوق'],
 'sales-persons':['المندوب','الفريق','الهاتف','العمولة','مفعّل']
};
function build(){
var p=pickTable();if(!p)return null;
var rows=dataRows(p.t);
var thEls=[].slice.call(p.t.querySelectorAll('thead th'));
var key=route();
var heads=thEls.map(function(th){
var i=th.getAttribute('data-col');
if((key==='suppliers'||SIX_TEXT[key])&&i!==null&&L&&L.key===key&&L.d.cols[i])return L.d.cols[i][0];
return txt(th);
});
var body=rows.map(function(tr){
return [].slice.call(tr.cells).map(function(td){return {t:txt(td),el:td}});
});
if(!body.length)return {csv:'',n:0,head:[],rows:[]};
var width=Math.max(heads.length,body[0].length),drop={};
for(var i=0;i<width;i++){
// The first unlabeled list column is the row selector.
if(key==='suppliers'){if(i===0&&heads[i]==='')drop[i]=1;continue}
if(SIX_TEXT[key]){if(i===0&&thEls[i]&&thEls[i].querySelector('input[data-all]'))drop[i]=1;continue}
// Customers also has a statement action column.
if(route()==='customers'){if(heads[i]===''||heads[i]==='كشف حساب')drop[i]=1;continue}
if(heads[i])continue;
var onlyControls=body.every(function(r){
var c=r[i];if(!c)return true;
return !!(c.el.querySelector('button,input,a,svg'));
});
if(onlyControls)drop[i]=1;
}
var idx=[];for(var j=0;j<width;j++)if(!drop[j])idx.push(j);
var lines=[idx.map(function(j){return q(heads[j]||'')}).join(',')];
body.forEach(function(r){lines.push(idx.map(function(j){return q(r[j]?r[j].t:'')}).join(','))});
return {csv:lines.join('\r\n'),n:body.length,head:idx.map(function(j){return heads[j]||''}),rows:body.map(function(r){return idx.map(function(j){return r[j]?r[j].t:''})})};
}
function exportNow(){
var b=build();
if(!b||!b.n){say('مفيش صفوف فى الجدول للتصدير');sync();return}
var key=route();
if(key==='customers'||key==='suppliers'||SIX_TEXT[key]){
if(typeof window.__xlsxExport!=='function'){say('تصدير Excel مش متاح على الشاشة دي.');return}
try{var textFields=key==='customers'?['اسم العميل','الموبايل','المجموعة']:['اسم المورد','الموبايل','البريد','المجموعة'];
if(SIX_TEXT[key])textFields=SIX_TEXT[key];
var textCols=b.head.reduce(function(out,h,i){if(textFields.indexOf(h)>=0)out.push(i);return out},[]);
var file=window.__xlsxExport(key,b.head,b.rows,textCols);say('اتصدّر '+b.n+' صف'+(window.__expNote?window.__expNote(b.n):'')+' فى '+file.name);return}
catch(e){say('تعذّر تصدير ملف Excel. جرّب تاني.');return}
}
if(typeof window.__xlsxExport==='function'){
try{window.__xlsxExport(route().replace(/[\/\\]/g,'-'),b.head,b.rows);say('اتصدّر '+b.n+' صف'+(window.__expNote?window.__expNote(b.n):'')+' فى '+route().replace(/[\/\\]/g,'-')+'-'+stamp()+'.xlsx');return}catch(e){try{window.__swallow&&window.__swallow('L10249',e)}catch(_){}}
}
/* v587: مفيش تصدير CSV. لو مُصدّر Excel مش متاح على الشاشة، بنقولها صريح. */
say('تصدير Excel مش متاح على الشاشة دي، ومفيش تصدير CSV.');
}
function sync(){
if(!ROUTES[route()])return;
var p=pickTable(),empty=(!p||!p.n);
[].slice.call(document.querySelectorAll('#screen [data-act="export"]')).forEach(function(el){
if(((el.textContent||'').trim()).indexOf('تصدير')<0)return;
el.disabled=empty;
if(empty){el.setAttribute('aria-disabled','true');el.setAttribute('title','مفيش صفوف فى الجدول للتصدير')}
else{el.removeAttribute('aria-disabled');el.removeAttribute('title')}
});
}
document.addEventListener('click',function(e){
var t=(e.target&&e.target.closest)?e.target.closest('[data-act="export"]'):null;
if(!t)return;
if(!ROUTES[route()])return;
if(((t.textContent||'').trim()).indexOf('تصدير')<0)return;
e.preventDefault();e.stopPropagation();
exportNow();
},true);
try{
var mo=new MutationObserver(function(){clearTimeout(window.__csvT);window.__csvT=setTimeout(sync,120)});
mo.observe(document.getElementById('screen')||document.body,{childList:true,subtree:true});
}catch(e){try{window.__swallow&&window.__swallow('L10275',e)}catch(_){}}
setTimeout(sync,300);setTimeout(sync,1200);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__csv227){
window.openRoute=function(r){var ret=_o.apply(this,arguments);setTimeout(sync,150);setTimeout(sync,900);return ret};
window.openRoute.__csv227=1;
}
if(ROUTES[route()])setTimeout(sync,500);
})();

;

/* v228: طباعة ملخص المشروع ومعاينة مذكرة التسليم: نافذة طباعة على منطقة المحتوى بس */
(function(){
var ROUTES={'project-detail':1,'delivery-notes/view':1};
var CSS='@media print{'
+ '@page{size:A4;margin:12mm}'
+ 'html,body{background:#fff !important;color:#000 !important}'
+ 'body>div:not(.app),body>script,body>input{display:none !important}'
+ '#app>aside,#shade,#app>main>header,#tip,#toast,.pop,.over,#home,.phead .acts,.acts{display:none !important}'
+ '#app,#app>main,#scroll,.page,#screen{display:block !important;overflow:visible !important;height:auto !important;max-height:none !important;padding:0 !important;margin:0 !important;background:#fff !important;box-shadow:none !important;border:0 !important;filter:none !important}'
+ '#screen[hidden]{display:block !important}'
+ '#screen button{display:none !important}'
+ '#screen input,#screen textarea,#screen select{border:0 !important;background:transparent !important;padding:0 !important;height:auto !important;min-height:0 !important;resize:none !important;box-shadow:none !important;outline:0 !important}'
+ '#screen .field2{display:flex !important;flex-direction:row !important;align-items:baseline !important;justify-content:space-between !important;gap:10px !important;border-bottom:1px solid #ececec !important;padding:4px 0 !important;margin:0 !important}'+ '#screen .field2 label{color:#555 !important;font-size:10.5px !important;flex:0 0 auto !important;max-width:56% !important}'+ '#screen .field2 .err{display:none !important}'+ '#screen .field2 input,#screen .field2 textarea,#screen .field2 select,#screen .field2 .__pblank{flex:1 1 auto !important;text-align:left !important;font-size:11px !important}'+ '#screen table.__pt{width:100% !important;border-collapse:collapse !important;margin:0 0 10px !important}'+ '#screen table.__pt td{border-bottom:1px solid #ececec !important;padding:4px 6px !important;font-size:11px !important;vertical-align:top !important}'+ '#screen table.__pt td:first-child{color:#555 !important;width:42% !important}'
+ '#screen .field2{margin:0 0 4px !important;gap:2px !important;padding:0 !important}'
+ '#screen .card{padding:10px 12px !important}'
+ '#screen .cols{gap:6px !important}'
+ '#screen .phead{margin:0 0 6px !important}'
+ '#screen .card{border:1px solid #d9d9d9 !important;box-shadow:none !important;break-inside:avoid;page-break-inside:avoid}'
+ '#screen .tw{overflow:visible !important}'
+ '#screen table{min-width:0 !important;width:100% !important;font-size:10.5px}'
+ '#screen .phead{margin:0 0 8px !important;padding:0 !important}'
+ '#screen *{color:#000 !important;background-image:none !important}'
+ '#__phead{display:block !important;border-bottom:1px solid #d9d9d9;margin-bottom:10px;padding-bottom:6px}'
+ '}';
function style(){
if(document.getElementById('__printcss'))return;
var s=document.createElement('style');
s.id='__printcss';s.textContent=CSS;
document.head.appendChild(s);
}
/* v228: fmtDate كانت مستخدمة فى مذكرة التسليم وعرض الفاتورة من غير تعريف، فبتضرب لما يكون فيه تاريخ */
if(typeof window.fmtDate!=='function'){
window.fmtDate=function(v){
if(v==null||v==='')return '';
var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
if(m)return m[3]+'/'+m[2]+'/'+m[1];
var d=new Date(v);
if(!isNaN(d.getTime())){var q=function(x){return ('0'+x).slice(-2)};return q(d.getDate())+'/'+q(d.getMonth()+1)+'/'+d.getFullYear()}
return String(v);
};
}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function printScreen(){
var sc=document.getElementById('screen');
if(!sc)return;
style();
var title='';
try{if(typeof PAGES!=='undefined'&&PAGES[ROUTE]&&PAGES[ROUTE].t)title=String(PAGES[ROUTE].t)}catch(e){try{window.__swallow&&window.__swallow('L10334',e)}catch(_){}}
if(!title)title=((document.querySelector('#screen h2')||{}).textContent||'').trim();
if(!title)title=((document.querySelector('header h1')||{}).textContent||'').trim();
var co=((document.getElementById('coName')||{}).textContent||'').trim();
var d=new Date(),p=function(x){return ('0'+x).slice(-2)};
var stamp=p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear();
var blanks=[];
try{
if(route()==='project-detail'){
var st=window.__prj&&window.__prj.status;
if(st){
[].slice.call(sc.querySelectorAll('.field2')).forEach(function(f){
var l=f.querySelector('label');
if(!l)return;
if((l.textContent||'').replace(/\*/g,'').trim()!=='الحالة')return;
var c=f.querySelector('input,select,textarea');
if(!c||String(c.value||'').trim()!=='')return;
if(c.tagName==='SELECT'){
var o=document.createElement('option');
o.value=String(st);o.textContent=String(st);
c.appendChild(o);c.value=String(st);
}else{c.value=String(st)}
});
}
}
[].slice.call(sc.querySelectorAll('.field2')).forEach(function(f){
if(f.querySelector('.__pblank'))return;
var ctl=f.querySelector('input,textarea,select');
if(ctl&&(ctl.type==='hidden'||ctl.type==='checkbox'||ctl.type==='radio'||ctl.type==='file'))return;
var val='';
if(ctl){val=String(ctl.value==null?'':ctl.value).trim()}
else{
var cl=f.cloneNode(true);
var l2=cl.querySelector('label');if(l2)l2.remove();
var e2=cl.querySelector('.err');if(e2)e2.remove();
val=(cl.textContent||'').replace(/\s+/g,' ').trim();
}
if(val!=='')return;
var sp=document.createElement('span');
sp.className='__pblank';
sp.textContent='لم يُسجَّل';
sp.style.color='#666';
if(ctl){ctl.parentNode.insertBefore(sp,ctl.nextSibling);ctl.style.display='none';blanks.push({el:ctl,sp:sp})}
else{f.appendChild(sp);blanks.push({el:null,sp:sp})}
});
}catch(e){try{window.__swallow&&window.__swallow('L10379',e)}catch(_){}}
var pt=null,colsHidden=null;
try{
var f2=[].slice.call(sc.querySelectorAll('.field2'));
if(f2.length){
var rowsHtml='';
f2.forEach(function(f){
var l=f.querySelector('label');if(!l)return;
var ctl=f.querySelector('input,textarea,select');
var val='';
if(ctl){
if(ctl.type==='checkbox'){val=ctl.checked?'نعم':'لا'}
else if(ctl.type!=='hidden'){val=String(ctl.value==null?'':ctl.value).trim()}
}else{
var cl=f.cloneNode(true);
var l2=cl.querySelector('label');if(l2)l2.remove();
val=(cl.textContent||'').replace(/\s+/g,' ').trim();
}
if(!val)val='لم يُسجَّل';
rowsHtml+='<tr><td>'+esc2((l.textContent||'').replace(/\*/g,'').trim())+'</td><td>'+esc2(val)+'</td></tr>';
});
if(rowsHtml){
pt=document.createElement('table');
pt.className='__pt';
pt.innerHTML='<tbody>'+rowsHtml+'</tbody>';
var cols=sc.querySelector('.cols');
if(cols){colsHidden=cols;cols.style.display='none';cols.parentNode.insertBefore(pt,cols.nextSibling)}
else{sc.appendChild(pt)}
}
}
}catch(e){try{window.__swallow&&window.__swallow('L10409',e)}catch(_){}}
var head=document.createElement('div');
head.id='__phead';
head.innerHTML='<div style="font-size:15px;font-weight:700;margin-bottom:2px">'+esc2(title||'ملخص')+'</div>'+
'<div style="font-size:11px;color:#555">'+esc2(co)+(co?' · ':'')+stamp+'</div>';
sc.insertBefore(head,sc.firstChild);
var done=false;
var clean=function(){if(done)return;done=true;try{head.remove()}catch(e){try{window.__swallow&&window.__swallow('L10416',e)}catch(_){}}
try{blanks.forEach(function(x){try{x.sp.remove();if(x.el)x.el.style.display=''}catch(e){try{window.__swallow&&window.__swallow('L10417',e)}catch(_){}}})}catch(e){try{window.__swallow&&window.__swallow('L10417',e)}catch(_){}}
try{if(pt)pt.remove();if(colsHidden)colsHidden.style.display=''}catch(e){try{window.__swallow&&window.__swallow('L10418',e)}catch(_){}}
};
try{window.addEventListener('afterprint',clean,{once:true})}catch(e){try{window.__swallow&&window.__swallow('L10420',e)}catch(_){}}
setTimeout(function(){
try{window.print()}catch(e){try{window.__swallow&&window.__swallow('L10422',e)}catch(_){}}
setTimeout(clean,1200);
},80);
}
document.addEventListener('click',function(e){
var t=(e.target&&e.target.closest)?e.target.closest('[data-act="export"]'):null;
if(!t)return;
if(!ROUTES[route()])return;
e.preventDefault();e.stopPropagation();
printScreen();
},true);
})();

;

/* v229: تحقق الآيبان على شاشة المستفيد قبل الحفظ، بالعربى تحت الحقل */
(function(){
var ROUTE_KEY='beneficiary-new';
var LABEL='رقم الحساب / الآيبان';
var CO={EG:'مصر',SA:'السعودية',AE:'الإمارات',KW:'الكويت',QA:'قطر',BH:'البحرين',OM:'عمان',JO:'الأردن',US:'الولايات المتحدة',GB:'بريطانيا',DE:'ألمانيا',FR:'فرنسا',TR:'تركيا'};
var state={val:null,res:null,busy:false,bypass:false,timer:0};
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function ibanBox(){
var bs=[].slice.call(document.querySelectorAll('#screen .field2'));
for(var i=0;i<bs.length;i++){
var l=bs[i].querySelector('label');
if(!l)continue;
var t=(l.textContent||'').replace(/\*/g,'').trim();
if(t==='رقم الآيبان'||t===LABEL)return bs[i];
}
return null;
}
function ibanInput(){
var b=ibanBox();
return b?b.querySelector('input,textarea'):null;
}
function boxes(){
var b=ibanBox();if(!b)return null;
var hint=b.querySelector('#ibanHint');
if(!hint){
hint=document.createElement('div');
hint.id='ibanHint';
hint.style.cssText='font-size:11px;color:#666;margin-top:4px';
b.appendChild(hint);
}
var err=b.querySelector('#ibanErr');
if(!err){
err=document.createElement('div');
err.id='ibanErr';
err.style.cssText='font-size:11.5px;color:#dc2626;margin-top:2px';
b.appendChild(err);
}
return {hint:hint,err:err};
}
function setMsg(hintTxt,errTxt){
var b=boxes();if(!b)return;
b.hint.textContent=hintTxt||'';
b.err.textContent=errTxt||'';
}
function callValid(v){
return new Promise(function(res,rej){
try{
if(!window.SB||typeof SB.rpc!=='function')return rej(new Error('no client'));
SB.rpc('rpc_iban_validate',{p_iban:v}).then(function(r){var x=Array.isArray(r)?r[0]:r;if(typeof x==='boolean')x={valid:x};res(x||{})}).catch(rej);
}catch(e){rej(e)}
});
}
function describe(r){
var parts=[];
if(r&&r.country)parts.push(CO[String(r.country).toUpperCase()]||String(r.country));
if(r&&r.bankCode)parts.push('بنك '+String(r.bankCode));
return parts.join(' · ');
}
function isLocal(v){
var K=(window.__acct?window.__acct(v):null);
return !!(K&&K.kind==='local');
}
function check(v,quiet){
state.seq=(state.seq||0)+1;var _my=state.seq;
state.val=v;state.res=null;
if(!v){setMsg('','');return Promise.resolve(null)}
var _d=String(v==null?'':v).replace(/[\s\-]/g,'');
if(/^\d+$/.test(_d)&&_d.length<8){state.res={valid:false,reason:'رقم الحساب قصير جدًا'};setMsg('',state.res.reason);return Promise.resolve(state.res)}
if(isLocal(v)){state.res={valid:true,local:true};setMsg('رقم حساب محلى، مش آيبان','');return Promise.resolve(state.res)}
state.busy=true;
return callValid(v).then(function(r){
if(_my!==state.seq)return {valid:false,stale:true};
state.busy=false;
var ok=(r&&(r.valid===true||r.valid==='true'))===true;
state.res=ok?{valid:true,country:r.country,bankCode:r.bankCode}:{valid:false,reason:(r&&(r.reason||r.message))||''};
if(ok)setMsg(describe(r),'');
else setMsg('',(state.res.reason||'الرقم مش صحيح')+' ');
return state.res;
}).catch(function(e){
if(_my!==state.seq)return {valid:false,stale:true};
state.busy=false;state.res=null;
setMsg('','مش قادر أتحقق من الرقم دلوقتى. جرّب تانى.');
return null;
});
}
function wire(){
if(route()!==ROUTE_KEY)return;
var box=ibanBox(),inp=ibanInput();
if(!box||!inp)return;
var l=box.querySelector('label');
if(l&&(l.textContent||'').replace(/\*/g,'').trim()==='رقم الآيبان'){
l.textContent=LABEL+(/\*/.test(l.textContent||'')?' *':'');
}
boxes();
if(inp.getAttribute('data-iban')==='1')return;
inp.setAttribute('data-iban','1');
inp.addEventListener('input',function(){
state.seq=(state.seq||0)+1;
clearTimeout(state.timer);
var v=String(inp.value||'').trim();
state.res=null;
if(!v){setMsg('','');return}
state.timer=setTimeout(function(){check(v)},450);
});
inp.addEventListener('blur',function(){
var v=String(inp.value||'').trim();
if(!v){setMsg('','');return}
if(!state.res||state.val!==v)check(v);
});
}
document.addEventListener('click',function(e){
if(route()!==ROUTE_KEY)return;
var b=(e.target&&e.target.closest)?e.target.closest('[data-act="save"]'):null;
if(!b)return;
if(state.bypass){state.bypass=false;return}
var inp=ibanInput();
var v=inp?String(inp.value||'').trim():'';
if(!v){setMsg('','');return}
if(state.res&&state.val===v){
if(state.res.valid)return;
e.preventDefault();e.stopPropagation();
setMsg('',(state.res.reason||'الرقم مش صحيح')+' ');
return;
}
e.preventDefault();e.stopPropagation();
if(state.busy){setMsg('','بيتم التحقق من الرقم…');return}
check(v).then(function(r){
if(r&&r.valid){state.bypass=true;try{b.click()}catch(x){try{window.__swallow&&window.__swallow('L10564',x)}catch(_){}}}
});
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__iban229){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r===ROUTE_KEY){setTimeout(function(){try{wire()}catch(e){try{window.__swallow&&window.__swallow('L10571',e)}catch(_){}}},180);setTimeout(function(){try{wire()}catch(e){try{window.__swallow&&window.__swallow('L10571',e)}catch(_){}}},900)}
return ret;
};
window.openRoute.__iban229=1;
}
if(route()===ROUTE_KEY)setTimeout(function(){try{wire()}catch(e){try{window.__swallow&&window.__swallow('L10576',e)}catch(_){}}},400);
})();

;

/* v230: شاشة الاستيراد على rpc_import_master_data: معاينة dry_run، تعيين أعمدة، وقفل الاستيراد لو فيه أخطاء */
(function(){
var KIND={
products:{label:'أصناف',fields:[['code','كود'],['name','الاسم'],['price','السعر'],['cost','التكلفة'],['variant_code','كود المتغير'],['uom','الوحدة'],['barcode','الباركود'],['low_stock_threshold','حد الطلب']],req:['code','name']},
customers:{label:'عملاء',fields:[['phone','الهاتف'],['name','الاسم'],['address','العنوان'],['notes','ملاحظات']],req:['phone','name']},
suppliers:{label:'موردين',fields:[['name','الاسم'],['contact','الهاتف'],['notes','ملاحظات']],req:['name']}
};
var S={kind:'products',head:[],map:[],rows:[],fileName:'',preview:null,busy:false};
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L10590',e)}catch(_){}}}
function norm(s){return String(s==null?'':s).replace(/^\ufeff/,'').replace(/[\s_\-]/g,'').toLowerCase()}
function fields(){return KIND[S.kind].fields}
function autoMap(head){
var out=[];
for(var i=0;i<head.length;i++){
var h=norm(head[i]),hit='';
for(var j=0;j<fields().length;j++){
var f=fields()[j];
if(h===norm(f[0])||h===norm(f[1])){hit=f[0];break}
}
out.push(hit);
}
return out;
}
function parseCsv(text){
text=String(text||'').replace(/^\ufeff/,'');
var rows=[],row=[],cur='',q=false,i=0;
while(i<text.length){
var c=text[i];
if(q){
if(c==='"'){ if(text[i+1]==='"'){cur+='"';i+=2;continue} q=false;i++;continue }
cur+=c;i++;continue;
}
if(c==='"'){q=true;i++;continue}
if(c===','){row.push(cur);cur='';i++;continue}
if(c==='\r'){i++;continue}
if(c==='\n'){row.push(cur);rows.push(row);row=[];cur='';i++;continue}
cur+=c;i++;
}
if(cur!==''||row.length){row.push(cur);rows.push(row)}
rows=rows.filter(function(r){return r.some(function(x){return String(x).trim()!==''})});
return rows;
}
function buildRows(){
var map=S.map,head=S.head,out=[];
for(var r=1;r<S.rows.length;r++){
var src=S.rows[r],o={};
for(var i=0;i<head.length;i++){var k=map[i];if(k)o[k]=String(src[i]==null?'':src[i]).trim()}
out.push(o);
}
return out;
}
function targetOpts(cur){
var h='<option value="">مش مستخدم</option>';
fields().forEach(function(f){
h+='<option value="'+f[0]+'"'+(cur===f[0]?' selected':'')+'>'+esc2(f[1])+' ('+f[0]+')</option>';
});
return h;
}
function render(){
var box=document.getElementById('impBody');if(!box)return;
if(!S.head.length){box.innerHTML='<p class="mut">لسه مفيش ملف. اختر النوع وارفع CSV.</p>';return}
var miss=KIND[S.kind].req.filter(function(k){return S.map.indexOf(k)<0});
var h='<div class="mut" style="margin-bottom:8px">الملف: '+esc2(S.fileName)+' · '+S.rows.length+' صف · '+S.head.length+' عمود</div>';
h+='<div class="tw"><table style="width:100%"><thead><tr><th>عمود الملف</th><th>يتحول لـ</th><th>مثال</th></tr></thead><tbody>';
for(var i=0;i<S.head.length;i++){
h+='<tr><td class="k">'+esc2(S.head[i])+'</td><td><select class="ctl" data-map="'+i+'">'+targetOpts(S.map[i])+'</select></td><td class="mut">'+esc2((S.rows[1]&&S.rows[1][i])||'')+'</td></tr>';
}
h+='</tbody></table></div>';
if(miss.length)h+='<div style="color:#b45309;font-size:12px;margin-top:8px">ناقص أعمدة مطلوبة: '+miss.map(function(k){return esc2(k)}).join(' · ')+'</div>';
h+='<div class="acts" style="margin-top:12px"><button class="b g" id="impPreview"'+(miss.length?' disabled':'')+'>معاينة قبل الاستيراد</button>'+
'<button class="b p" id="impRun" disabled>استورد</button></div>';
h+='<div id="impResult" style="margin-top:12px"></div>';
box.innerHTML=h;
}
function renderPreview(res){
var box=document.getElementById('impResult');if(!box)return;
var total=res&&res.total!=null?res.total:S.rows.length-1;
var errs=(res&&Array.isArray(res.errors))?res.errors:[];
var badRows={};
errs.forEach(function(e){badRows[e.row]=1});
var badCount=res&&res.error_count!=null?res.error_count:errs.length;
var okCount=Math.max(0,total-Object.keys(badRows).length);
var h='<div class="note" style="margin-bottom:8px">المعاينة: '+total+' صف · سليم '+okCount+' · فيه أخطاء '+badCount+'</div>';
if(errs.length){
h+='<div class="tw"><table style="width:100%"><thead><tr><th style="width:70px">الصف</th><th style="width:120px">الحقل</th><th>القيمة</th><th>الخطأ</th></tr></thead><tbody>';
errs.slice(0,300).forEach(function(e){
h+='<tr><td>'+esc2(e.row)+'</td><td>'+esc2(e.field||'')+'</td><td class="mut">'+esc2(e.value==null?'':e.value)+'</td><td style="color:#dc2626">'+esc2(e.error||'')+'</td></tr>';
});
h+='</tbody></table></div>';
if(errs.length>300)h+='<div class="mut" style="margin-top:6px">معروض أول ٣٠٠ خطأ من '+errs.length+'.</div>';
}
box.innerHTML=h;
var run=document.getElementById('impRun');
if(run){run.disabled=(badCount>0);run.title=badCount>0?'فيه صفوف فيها أخطاء، صلّحها الأول':''}
S.preview=res;
}
function callImport(rows,dry){
return new Promise(function(res,rej){
try{
if(!window.SB||typeof SB.rpc!=='function')return rej(new Error('مفيش اتصال بالداتابيز'));
SB.rpc('rpc_import_master_data',{p_kind:S.kind,p_rows:rows,p_dry_run:!!dry}).then(res).catch(rej);
}catch(e){rej(e)}
});
}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function preview(){
var rows=buildRows();
if(!rows.length){say('الملف مفيهوش صفوف');return}
var box=document.getElementById('impResult');
if(box)box.innerHTML='<div class="mut">بيتم التحقق…</div>';
callImport(rows,true).then(function(r){
renderPreview(r);
}).catch(function(e){
if(box)box.innerHTML='<div style="color:#dc2626">مقدرناش نعمل معاينة: '+esc2(errText(e))+'</div>';
});
}
function runImport(){
var rows=buildRows();
if(!rows.length)return;
var box=document.getElementById('impResult');
var chunks=[];
for(var i=0;i<rows.length;i+=500)chunks.push(rows.slice(i,i+500));
if(!chunks.length)return;
var btn=document.getElementById('impRun');
if(btn)btn.disabled=true;
var acc={inserted:0,errors:[],total:0};
var note='';
if(rows.length>500)note='الملف أكبر من ٥٠٠، هيتقسم لـ'+chunks.length+' دفعات. ';
if(box)box.innerHTML='<div class="mut">'+note+'بيتم الاستيراد…</div>';
var idx=0;
var next=function(){
if(idx>=chunks.length){
var bad=acc.errors.length;
if(box)box.innerHTML='<div class="note" style="margin-bottom:8px">'+note+'اتضاف '+acc.inserted+' '+KIND[S.kind].label+', واترفض '+bad+'.</div>';
if(bad){
var h='<div class="tw"><table style="width:100%"><thead><tr><th style="width:70px">الصف</th><th style="width:120px">الحقل</th><th>القيمة</th><th>الخطأ</th></tr></thead><tbody>';
acc.errors.slice(0,300).forEach(function(e){h+='<tr><td>'+esc2(e.row)+'</td><td>'+esc2(e.field||'')+'</td><td class="mut">'+esc2(e.value==null?'':e.value)+'</td><td style="color:#dc2626">'+esc2(e.error||'')+'</td></tr>'});
h+='</tbody></table></div>';
if(box)box.innerHTML+=h;
}
say('اتضاف '+acc.inserted+', واترفض '+bad);
if(btn)btn.disabled=false;
return;
}
var part=chunks[idx];
callImport(part,false).then(function(r){
acc.inserted+=Number((r&&r.inserted)||0);
acc.total+=Number((r&&r.total)||part.length);
if(r&&Array.isArray(r.errors))r.errors.forEach(function(e){acc.errors.push({row:(Number(e.row)||0)+idx*500,field:e.field,value:e.value,error:e.error})});
idx++;next();
}).catch(function(e){
if(box)box.innerHTML='<div style="color:#dc2626">الاستيراد وقف عند الدفعة '+(idx+1)+': '+esc2(errText(e))+'</div>';
if(btn)btn.disabled=false;
});
};
next();
}
function csvTemplate(){
var f=fields().map(function(x){return x[1]});
var line='\ufeff'+f.join(',')+'\r\n';
var blob=new Blob([line],{type:'text/csv;charset=utf-8'});
var a=document.createElement('a');
a.href=URL.createObjectURL(blob);
a.download='قالب-'+KIND[S.kind].label+'.csv';
a.style.display='none';document.body.appendChild(a);
try{a.click()}catch(e){try{window.__swallow&&window.__swallow('L10747',e)}catch(_){}}
setTimeout(function(){try{URL.revokeObjectURL(a.href);a.remove()}catch(e){try{window.__swallow&&window.__swallow('L10748',e)}catch(_){}}},1500);
say('اتنزّل القالب: '+KIND[S.kind].label);
}
function readFile(file){
if(!file)return;
if(!/\.csv$/i.test(file.name)){say('الملف لازم يكون CSV');return}
var rd=new FileReader();
rd.onload=function(){
var rows=parseCsv(rd.result);
if(!rows.length){say('الملف فاضى');return}
S.fileName=file.name;S.head=rows[0].map(function(x){return String(x).trim()});
S.rows=rows;S.map=autoMap(S.head);S.preview=null;
render();
};
rd.onerror=function(){say('مقدرتش أقرا الملف')};
rd.readAsText(file,'utf-8');
}
function ensureUi(){
if(route()!=='import')return;
var sc=document.getElementById('screen');if(!sc)return;
var drop=sc.querySelector('.drop');
if(drop&&drop.getAttribute('data-imp')!=='1'){
drop.setAttribute('data-imp','1');
drop.style.cursor='pointer';
drop.addEventListener('dragover',function(e){e.preventDefault();drop.classList.add('on')});
drop.addEventListener('dragleave',function(){drop.classList.remove('on')});
drop.addEventListener('drop',function(e){e.preventDefault();e.stopPropagation();drop.classList.remove('on');readFile(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0])});
}
var card=document.getElementById('impCard');
if(!card){
card=document.createElement('div');
card.id='impCard';card.className='card sec';
card.style.marginBottom='14px';
card.innerHTML='<h4>استيراد البيانات الأساسية</h4>'+
'<div class="cols" style="--n:3;margin-bottom:10px"><div class="field2"><label>النوع</label><select class="ctl" id="impKind">'+
'<option value="products">أصناف</option><option value="customers">عملاء</option><option value="suppliers">موردين</option></select></div>'+
'<div class="field2"><label>الملف</label><button class="b g" id="impPick" style="width:100%">اختر ملف CSV</button></div>'+
'<div class="field2"><label>&nbsp;</label><button class="b" id="impTpl" style="width:100%">تحميل القالب</button></div></div>'+
'<div id="impBody"><p class="mut">لسه مفيش ملف. اختر النوع وارفع CSV.</p></div>';
var head=sc.querySelector('.phead');
if(head&&head.nextSibling)sc.insertBefore(card,head.nextSibling);else sc.appendChild(card);
}
var pick=document.getElementById('impPick');
if(pick&&pick.getAttribute('data-imp')!=='1'){
pick.setAttribute('data-imp','1');
var fi=document.createElement('input');
fi.type='file';fi.accept='.csv,text/csv';fi.style.display='none';fi.id='impFile';
document.body.appendChild(fi);
fi.addEventListener('change',function(){readFile(fi.files&&fi.files[0])});
pick.addEventListener('click',function(e){e.preventDefault();fi.click()});
}
var tpl=document.getElementById('impTpl');
if(tpl&&tpl.getAttribute('data-imp')!=='1'){
tpl.setAttribute('data-imp','1');
tpl.addEventListener('click',function(e){e.preventDefault();csvTemplate()});
}
var ks=document.getElementById('impKind');
if(ks&&ks.getAttribute('data-imp')!=='1'){
ks.setAttribute('data-imp','1');
ks.value=S.kind;
ks.addEventListener('change',function(){
S.kind=ks.value;S.map=S.head.length?autoMap(S.head):[];S.preview=null;render();
});
}
var body=document.getElementById('impBody');
if(body&&body.getAttribute('data-imp')!=='1'){
body.setAttribute('data-imp','1');
body.addEventListener('change',function(e){
var sel=e.target.closest&&e.target.closest('[data-map]');
if(!sel)return;
S.map[Number(sel.getAttribute('data-map'))]=sel.value;
render();
});
body.addEventListener('click',function(e){
var t=e.target;
if(t.closest&&t.closest('#impPreview')){e.preventDefault();preview();return}
if(t.closest&&t.closest('#impRun')){e.preventDefault();runImport();return}
});
}
}
document.addEventListener('click',function(e){
var t=e.target;
if(!t||!t.closest)return;
if(route()!=='import')return;
if(t.closest('.drop')){e.preventDefault();e.stopPropagation();var fi=document.getElementById('impFile');if(fi)fi.click();return}
if(t.closest('#impTpl')){e.preventDefault();e.stopPropagation();csvTemplate();return}
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__imp230){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r==='import'){setTimeout(function(){try{ensureUi()}catch(e){try{window.__swallow&&window.__swallow('L10839',e)}catch(_){}}},150);setTimeout(function(){try{ensureUi()}catch(e){try{window.__swallow&&window.__swallow('L10839',e)}catch(_){}}},800)}
return ret;
};
window.openRoute.__imp230=1;
}
if(route()==='import')setTimeout(function(){try{ensureUi()}catch(e){try{window.__swallow&&window.__swallow('L10844',e)}catch(_){}}},400);
})();

;

/* v234: شاشة تسوية عهدة الموظفين على rpc_employee_custody_list / rpc_employee_custody_settle */
(function(){
var TAB='emp';
var EMP=null,REP=null;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function'){window.toast(m)}}catch(e){try{window.__swallow&&window.__swallow('L10854',e)}catch(_){}}}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi> ج.م'}
function num(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{maximumFractionDigits:2})+'</bdi>'}
function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):esc2(v)}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}

function shell(){
return '<div class="phead"><div class="ptitle"><h2>تسوية العهد</h2><small>عهد الموظفين والمناديب: المستحق والمسدد والمتبقي</small></div>'+
'<div class="acts" style="margin:0"><button class="b g" id="csReload">تحديث</button><button class="b p" id="csLoad">تحميل مندوب</button><button class="b p" id="csNew">تسوية جديدة</button></div></div>'+
'<div class="mut" id="csGuide" style="font-size:11.5px;margin:6px 0 0">لإنشاء عهدة موظف جديدة، استخدم زر «تسوية جديدة» فى القائمة القديمة تحت. الشاشة دى للعرض والتسوية.</div>'+
'<div class="card sec"><div class="pills"><button class="'+(TAB==='emp'?'on':'')+'" data-cstab="emp">عهد الموظفين</button><button class="'+(TAB==='rep'?'on':'')+'" data-cstab="rep">عهد المناديب</button></div>'+
'<div class="mut" id="csNote" style="font-size:11.5px;margin:8px 0">'+(TAB==='emp'?'عهد الموظفين: بتظهر العهد اللى عليها متبقي، والمسددة بالكامل بتختفى من القائمة.':'عهد المناديب: بتظهر العهد المفتوحة بس، والمسددة بالكامل بتختفى من القائمة.')+'</div>'+
'<div id="csStats" style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0"></div>'+
'<div id="csBody" class="mut">بيتم التحميل…</div></div>';
}
function stat(label,val){
return '<div class="card" style="padding:10px 14px;min-width:130px"><div class="mut" style="font-size:11px">'+label+'</div><div style="font-weight:700;font-size:15px;margin-top:2px">'+val+'</div></div>';
}
function stats(t){
var box=document.getElementById('csStats');if(!box)return;
if(!t){box.innerHTML='';return}
var h='';
if(TAB==='emp'){
h+=stat('عدد العهد',num(t.count))+stat('الكمية',num(t.qty))+stat('المسدد',num(t.qtySettled))+stat('المتبقي',num(t.qtyRemaining))+stat('قيمة المتبقي',money(t.valueRemaining));
}else{
h+=stat('عدد العهد',num(t.count))+stat('المحمّل',num(t.qtyLoaded))+stat('المسدد',num(t.qtySettled))+stat('المتبقي',num(t.qtyRemaining))+stat('قيمة المتبقي',money(t.valueRemaining));
}
box.innerHTML=h;
}
var LABELS={qty:'الكمية',qtyLoaded:'المحمّل',qtySettled:'المسدد',qtyRemaining:'المتبقي',valueRemaining:'قيمة المتبقي',
employeeName:'الموظف',employee_name:'الموظف',repName:'المندوب',rep_name:'المندوب',itemName:'الصنف',item_name:'الصنف',
variantCode:'الكود',variant_code:'الكود',custodyDate:'التاريخ',custody_date:'التاريخ',date:'التاريخ',
status:'الحالة',notes:'ملاحظات',warehouseName:'المستودع',warehouse_name:'المستودع',unit:'الوحدة',uom:'الوحدة',
custodyNo:'رقم العهدة',employeeId:'كود الموظف',repId:'كود المندوب',productName:'الصنف',color:'اللون',size:'المقاس',
unitCost:'تكلفة الوحدة',createdAt:'تاريخ الإنشاء',variantCode:'الكود',qtyLoaded:'المحمّل',qty:'الكمية'};
function label(k){
if(LABELS[k])return LABELS[k];
if(/Amount|Value|Price|Cost|value|amount|price|cost/.test(k))return k;
return k;
}
function isMoney(k){return /value|amount|price|cost/i.test(k)}
function isNum(k){return /qty|count|remaining|settled|loaded/i.test(k)}
function isDate(k){return /date|Date|at$/.test(k)}
function table(rows){
var box=document.getElementById('csBody');if(!box)return;
if(!rows.length){
box.innerHTML='<div class="mut" style="text-align:center;padding:24px">مفيش عهد مسجلة على '+(TAB==='emp'?'الموظفين':'المناديب')+' لسه. العهدة بتتسجل من شاشة صرف العهدة، والتسوية بتتعمل من هنا.</div>';
return;
}
var keys=[];
rows.forEach(function(r){Object.keys(r||{}).forEach(function(k){if(k!=='id'&&keys.indexOf(k)<0)keys.push(k)})});
var h='<div class="tw"><table style="width:100%"><thead><tr><th>#</th>'+keys.map(function(k){return '<th>'+esc2(label(k))+'</th>'}).join('')+'<th></th></tr></thead><tbody>';
rows.forEach(function(r,i){
h+='<tr><td class="mut">'+(i+1)+'</td>';
keys.forEach(function(k){
var v=r[k];
var cell;
if(v==null||v==='')cell='<span class="mut">لم يُسجَّل</span>';
else if(isDate(k))cell=dt(v);
else if(isMoney(k))cell=money(v);
else if(isNum(k))cell=num(v);
else cell=esc2(v);
h+='<td>'+cell+'</td>';
});
h+='<td><button class="b g" data-cssettle="'+esc2(r.id||r.repId||'')+'">تسوية</button></td></tr>';
});
h+='</tbody></table></div>';
box.innerHTML=h;
}
function load(){
var box=document.getElementById('csBody');
if(box)box.innerHTML='<div class="mut">بيتم التحميل…</div>';
stats(null);
var fn=TAB==='emp'?'rpc_employee_custody_list':'rpc_rep_custody_list';
var args=TAB==='emp'?{p_employee_id:null,p_search:null,p_page:1,p_size:50}:{p_rep_id:null,p_search:null,p_page:1,p_size:50};
call(fn,args).then(function(r){
var rows=rowsOf(r);
if(TAB==='emp')EMP={rows:rows,totals:(r&&r.totals)||null};else REP={rows:rows,totals:(r&&r.totals)||null};
stats(r&&r.totals);
table(rows);
}).catch(function(e){
var _m=String(errText(e));
var _perm=/permission|42501|صلاحي/i.test(_m);
var _msg=_perm?(TAB==='emp'?'محتاج صلاحية الموارد البشرية (عرض) عشان تشوف عهد الموظفين.':'محتاج صلاحية المبيعات (عرض) عشان تشوف عهد المناديب.'):('تعذّر تحميل العهد: '+esc2(_m));
if(box)box.innerHTML='<div style="color:#dc2626">'+_msg+'</div>';
});
}
function modalSettle(id){
var cur=(TAB==='emp'?EMP:REP);
var row=null;
if(cur&&cur.rows)cur.rows.forEach(function(x){if(String(x.id)===String(id))row=x});
var body='<div class="cols" style="--n:2">'+
'<div class="field2"><label>الكمية المسددة</label><input class="ctl" id="csQty" inputmode="decimal" placeholder="0"></div>'+
'<div class="field2"><label>تاريخ التسوية</label><input class="ctl" id="csDate" dir="ltr" placeholder="YYYY-MM-DD"></div></div>'+
'<div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="csNotes"></textarea></div>'+
'<div id="csErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
try{modal('تسوية عهدة','<div class="mut" style="margin-bottom:10px">'+(row?esc2(String(row.employeeName /* عقد مختلط — الاحتياطى مقصود */ ||row.employee_name||row.itemName /* عقد مختلط — الاحتياطى مقصود */ ||row.item_name||'')):'')+'</div>'+body,'حفظ التسوية')}catch(e){say('مقدرناش نفتح التسوية');return}
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;
ev.preventDefault();ev.stopPropagation();
var g=function(x){var e=document.getElementById(x);return e?String(e.value||'').trim():''};
var q=g('csQty'),d=g('csDate'),n=g('csNotes'),err=document.getElementById('csErr');
if(!q||!isFinite(Number(q))||Number(q)<=0){if(err)err.textContent='اكتب كمية مسددة أكبر من صفر';return}
if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){if(err)err.textContent='التاريخ لازم يكون YYYY-MM-DD';return}
if(b)b.disabled=true;
call('rpc_employee_custody_settle',{p_custody_id:id,p_qty:Number(q),p_settle_date:d,p_notes:n||null})
.then(function(){try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L10963',e)}catch(_){}};say('اتسجلت التسوية');load()})
.catch(function(e){if(b)b.disabled=false;if(err)err.textContent='مقدرناش نحفظ التسوية: '+errText(e)});
},true);
}
document.addEventListener('click',function(e){
if(route()!=='custody-settle')return;
var t=e.target;if(!t||!t.closest)return;
if(t.closest('#csReload')){e.preventDefault();load();return}
if(t.closest('#csNew')){e.preventDefault();var first=(TAB==='emp'&&EMP&&EMP.rows&&EMP.rows[0])?EMP.rows[0].id:(TAB==='rep'&&REP&&REP.rows&&REP.rows[0]?REP.rows[0].id:'');if(!first){say('مفيش عهدة مفتوحة تعمل عليها تسوية');return}modalSettle(first);return}
var st=t.closest('[data-cstab]');
if(st){e.preventDefault();TAB=st.getAttribute('data-cstab');document.querySelectorAll('[data-cstab]').forEach(function(x){x.classList.toggle('on',x===st)});var nt=document.getElementById('csNote');if(nt)nt.textContent=(TAB==='emp'?'عهد الموظفين: بتظهر العهد اللى عليها متبقي، والمسددة بالكامل بتختفى من القائمة.':'عهد المناديب: بتظهر العهد المفتوحة بس، والمسددة بالكامل بتختفى من القائمة.');load();return}
var sb=t.closest('[data-cssettle]');
if(sb){e.preventDefault();modalSettle(sb.getAttribute('data-cssettle'));return}
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__cs234){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r==='custody-settle'){
var sc=document.getElementById('screen');
if(sc&&!document.getElementById('csBody')){
var p=sc.querySelector('.phead');
var wrap=document.createElement('div');
wrap.innerHTML=shell();
if(p&&p.nextSibling){while(wrap.firstChild)sc.insertBefore(wrap.firstChild,p.nextSibling)}else{while(wrap.firstChild)sc.appendChild(wrap.firstChild)}
}
setTimeout(function(){try{load()}catch(e){try{window.__swallow&&window.__swallow('L10989',e)}catch(_){}}},120);
}
return ret;
};
window.openRoute.__cs234=1;
}
})();

;

/* v237: شجرة الحسابات تترسم من rpc_accounts_tree().rows وقت فتح الشاشة */
(function(){
var ROWS=null,ERR='',BUSY=false;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function money(v){
if(v==null||v===''||!isFinite(Number(v)))return '<span class="mut">لم يُسجَّل</span>';
var n=Number(v);
return '<bdi dir="ltr">'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>';
}
function shell(){
return '<div class="phead"><div class="ptitle"><h2>شجرة الحسابات</h2><small id="coaCount">بيتم التحميل…</small></div>'+
'<div class="acts">'+'<button class="b p" data-act="coaadd">إضافة حساب</button>'+
'<button class="b" data-act="coaexp">فتح الكل</button>'+
'<button class="b" data-act="coacol">قفل الكل</button>'+
'<button class="b g" id="coaReload">تحديث</button></div></div>'+
'<div class="bar2" style="margin:14px 0"><div class="sbox" style="flex:1"><input id="coaq" placeholder="ابحث في الحسابات بالاسم أو الرقم..." aria-label="بحث"></div><label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;white-space:nowrap"><input type="checkbox" id="coaHideZero"> إخفاء الحسابات الصفرية</label>'+
'<label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;white-space:nowrap;margin-inline-start:12px"><input type="checkbox" id="coaShowInactive" checked> إظهار المعطّلين</label></div>'+

'<div class="tw"><table class="coa" style="min-width:720px"><thead><tr><th>الحساب</th><th style="width:170px">الرصيد</th></tr></thead><tbody></tbody></table></div>';
}
function sortRows(rows){
return rows.slice().sort(function(a,b){
var ka=String(a.sortPath||a.code||''),kb=String(b.sortPath||b.code||'');
var na=ka.split('.').map(function(x){return ('000000'+x).slice(-6)}).join('.');
var nb=kb.split('.').map(function(x){return ('000000'+x).slice(-6)}).join('.');
return na<nb?-1:(na>nb?1:0);
});
}
var OPEN={},KIDS={},GROUPN=0,INIT=false;
function n2(v){var n=Number(v);if(v==null||v===''||!isFinite(n))n=0;return '<bdi dir="ltr">'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
function pickNum(r,keys){for(var i=0;i<keys.length;i++){var k=keys[i];if(r&&r[k]!=null&&r[k]!==''){var n=Number(r[k]);if(isFinite(n))return n}}return null}
function dOf(r){return pickNum(r,['debit','debitAmount','totalDebit','total_debit','dr','debit_balance'])}
function cOf(r){return pickNum(r,['credit','creditAmount','totalCredit','total_credit','cr','credit_balance'])}
function bOf(r){return pickNum(r,['balance','netBalance','net_balance','closingBalance','closing_balance'])}
function render(totals){
var tb=document.querySelector('#screen table.coa tbody');
if(!tb)return;
var cnt=document.getElementById('coaCount');
if(ERR){
if(cnt)cnt.textContent='';
tb.innerHTML='<tr><td colspan="6" style="text-align:center;padding:22px;color:#dc2626">تعذّر تحميل الحسابات: '+esc2(ERR)+'</td></tr>';
return;
}
if(!ROWS||!ROWS.length){
if(cnt)cnt.textContent='صفر حساب';
tb.innerHTML='<tr><td colspan="6" class="mut" style="text-align:center;padding:24px">مفيش حسابات مسجلة. اضغط «إضافة حساب» وابدأ بالحسابات الرئيسية.</td></tr>';
return;
}
var q=String((document.getElementById('coaq')||{}).value||'').trim().toLowerCase();
var all=sortRows(ROWS);
var byCode={},byId={};
all.forEach(function(r){var c=String(r.code==null?'':r.code);byCode[c]=r;if(r.id!=null)byId[String(r.id)]=r});
function pcode(r){
var pid=(r.parentId!=null&&r.parentId!=='')?String(r.parentId):'';
if(pid&&byId[pid]&&byId[pid]!==r)return String(byId[pid].code);
return '';
}
KIDS={};GROUPN=0;
var hideZero=true;
try{var hz=document.getElementById('coaHideZero');hideZero=!(hz&&hz.checked===false)}catch(e){try{window.__swallow&&window.__swallow('L11057',e)}catch(_){}}
/* v1680 (تحضير — غير منشور): 32 حساب معطّل كانوا بيتعرضوا عاديين زي أي حساب.
   بقى عليهم بادج «معطّل» + الاسم المكرر يتقال صريح، والفلتر يخفي/يظهر (ظاهر افتراضيًا). */
var showInactive=true;
try{var si=document.getElementById('coaShowInactive');showInactive=!(si&&si.checked===false)}catch(e){}
function isGrp(r){return !!r.isGroup||Number(r.childrenCount)>0||!!(KIDS[String(r.code)]&&KIDS[String(r.code)].length)}
var roots=[];
all.forEach(function(r){var pc=pcode(r);if(pc&&byCode[pc]){(KIDS[pc]=KIDS[pc]||[]).push(r)}else roots.push(r)});
var DUPN={};
try{all.forEach(function(r){var _n=String(r.name||'').trim();if(_n)DUPN[_n]=(DUPN[_n]||0)+1})}catch(e){}
for(var kk0 in KIDS)GROUPN++;
function zero(r){var d=dOf(r),c=cOf(r),b=bOf(r);return (!d)&&(!c)&&(!b)}
var vis={};
all.forEach(function(r){
var code=String(r.code);
if(!hideZero||isGrp(r)||!pcode(r)||!zero(r))vis[code]=1;
if(!showInactive&&r.active===false&&!(KIDS[code]||[]).length)delete vis[code];
});
if(!INIT){INIT=true;if(roots.length)OPEN[String(roots[0].code)]=true}
var matchSet=null;
if(q){matchSet={};all.forEach(function(r){
if((String(r.code||'')+' '+String(r.name||'')+' '+String(r.type||'')).toLowerCase().indexOf(q)<0)return;
var cur=r,g=0;while(cur&&g++<12){matchSet[String(cur.code)]=1;var pc=pcode(cur);cur=pc?byCode[pc]:null}
})}
if(cnt){
var t=totals&&totals.count!=null?Number(totals.count):ROWS.length;
cnt.textContent=(q?(Object.keys(matchSet||{}).length+' نتيجة من '+ROWS.length+' حساب'):(t+' حساب'))+(totals&&totals.leafCount!=null?(' · '+totals.leafCount+' قابل للترحيل'):'');
}
function totalOf(r){var t=pickNum(r,['totalBalance','total_balance']);return t!=null?t:bOf(r)}
function guides(dep){
var g='';
for(var i=0;i<dep;i++){g+='<span aria-hidden="true" style="display:inline-block;width:16px;height:15px;border-inline-start:2px solid #e5e9f2;margin-inline-start:0"></span>'}
return g;
}
var html=[];
function balHtml(r,grp){
var d=pickNum(r,['debit','debitAmount','totalDebit','total_debit']),c=pickNum(r,['credit','creditAmount','totalCredit','total_credit']);
var b=grp?totalOf(r):bOf(r);
var v=(b==null?0:Number(b));
var tag='';
if(d&&!c)tag='<span class="coa-dr">مدين</span>';
else if(c&&!d)tag='<span class="coa-dr">دائن</span>';
else if(!d&&!c&&v!==0)tag='<span class="coa-dr">'+(v>0?'مدين':'دائن')+'</span>';
return '<span class="coa-amt"><bdi dir="ltr">'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi></span>'+tag;
}
function row(r,depth){
var code=String(r.code==null?'':r.code);
if(!vis[code]&&!(q&&matchSet&&matchSet[code]))return;
var ch=(KIDS[code]||[]).filter(function(c){return vis[String(c.code)]||(q&&matchSet&&matchSet[String(c.code)])});
var open=q?true:(OPEN[code]===true);
var lv=Number(r.level)||0;
var dep=lv>0?(lv-1):depth;
var hasKids=(Number(r.childrenCount)>0)||(KIDS[code]||[]).length>0;
var chev=hasKids?('<span class="coa-tw" data-coa-tw="'+esc2(code)+'" style="display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;cursor:pointer;flex:none;font-size:11px;line-height:1">'+(open?'\u25BE':'\u25B8')+'</span>'):'<span style="display:inline-block;width:14px;flex:none"></span>';
var _off=(r.active===false);
var _dupTxt=(_off&&DUPN[String(r.name||'').trim()]>1)?'<span style="font-size:10.5px;font-weight:400;color:#92400e;background:#fffbeb;border:1px solid #fcd34d;border-radius:6px;padding:0 5px;margin-inline-start:5px;white-space:nowrap">مكرر — اتولد تلقائيًا</span>':'';
var _offTxt=_off?'<span style="font-size:10.5px;font-weight:600;color:#b91c1c;background:#fef2f2;border:1px solid #fecaca;border-radius:6px;padding:0 5px;margin-inline-start:5px;white-space:nowrap" title="حساب معطّل — مش بيتستخدم في القيود الجديدة">معطّل</span>':'';
html.push('<tr class="coa-node" data-coa-code="'+esc2(code)+'" data-coa-id="'+esc2(r.id==null?'':r.id)+'" data-coa-name="'+esc2(r.name||'')+'" data-coa-group="'+(hasKids?'1':'0')+'"'+(_off?' data-coa-inactive="1"':'')+' style="cursor:pointer'+(_off?';opacity:.55':'')+'">'+
'<td class="coa-name" style="padding-inline-start:2px">'+guides(dep)+'<span class="coa-line">'+chev+
'<span class="coa-ic" aria-hidden="true">'+icon(hasKids?'folder-kanban':'file-text',13)+'</span>'+
(hasKids?'<b>':'')+esc2(r.name||'')+(hasKids?'</b>':'')+
'<span class="coa-code"><bdi dir="ltr">'+esc2(code)+'</bdi></span>'+_offTxt+_dupTxt+
'</span></td>'+
'<td class="coa-bal">'+balHtml(r,hasKids)+'</td></tr>');
if(ch.length&&open)ch.forEach(function(c){row(c,dep+1)});
}
roots.forEach(function(r){row(r,0)});
if(!html.length){tb.innerHTML='<tr><td colspan="6" class="mut" style="text-align:center;padding:22px">مفيش حساب مطابق لـ«'+esc2(q)+'».</td></tr>';return}
tb.innerHTML=html.join('');
try{var _c=document.getElementById('coaCount');
if(_c){var _sh=document.querySelectorAll('#screen table.coa tbody tr[data-coa-code]').length;
var _tot=(typeof ROWS!=='undefined'&&ROWS&&ROWS.length)?ROWS.length:_sh;
var _off2=0;try{(ROWS||[]).forEach(function(x){if(x&&x.active===false)_off2++})}catch(e){}
_c.textContent='ظاهر '+_sh+' من '+_tot+' حساب'+(typeof totals!=='undefined'&&totals&&totals.leafCount!=null?(' · '+totals.leafCount+' قابل للترحيل'):'')+(_off2?(' · منهم '+_off2+' معطّل'):'');}}catch(e){try{window.__swallow&&window.__swallow('L11119',e)}catch(_){}}
var ex=document.querySelector('[data-act="coaexp"]');
if(ex){var allOpen=GROUPN>0;for(var kk1 in KIDS){if(OPEN[kk1]!==true){allOpen=false;break}}ex.textContent=allOpen?'قفل الكل':'فتح الكل'}
}
document.addEventListener('click',function(e){
var t=(e.target&&e.target.closest)?e.target.closest('[data-coa-tw]'):null;
var row=(e.target&&e.target.closest)?e.target.closest('#screen tr.coa-node'):null;
if(!row)return;
var code=t?t.getAttribute('data-coa-tw'):row.getAttribute('data-coa-code');
if(!code||!KIDS[code]||!KIDS[code].length)return;
e.preventDefault();e.stopPropagation();
OPEN[code]=!(OPEN[code]===true);
render(null);
try{if(window.__coaPick)window.__coaPick(code)}catch(e){try{window.__swallow&&window.__swallow('L11132',e)}catch(_){}}
},true);
document.addEventListener('click',function(e){
var c=(e.target&&e.target.closest)?e.target.closest('[data-act="coacol"]'):null;
if(c){e.preventDefault();e.stopImmediatePropagation();for(var kc in KIDS)OPEN[kc]=false;render(null);return}
var b=(e.target&&e.target.closest)?e.target.closest('[data-act="coaexp"]'):null;
if(!b)return;
e.preventDefault();e.stopPropagation();
var allOpen=GROUPN>0;for(var kk2 in KIDS){if(OPEN[kk2]!==true){allOpen=false;break}}
for(var kk3 in KIDS)OPEN[kk3]=!allOpen;
render(null);
},true);
function load(){
ERR='';
if(BUSY)return;
if(!window.SB||typeof SB.rpc!=='function'){ERR='مفيش اتصال بالداتابيز';render(null);return}
BUSY=true;
SB.rpc('rpc_accounts_tree',{p_search:null,p_include_zero:true,p_as_of:null}).then(function(res){
BUSY=false;
ROWS=(res&&res.rows)||[];
render((res&&res.totals)||null);
}).catch(function(e){
BUSY=false;ROWS=null;
ERR=(e&&(e.message||e.details||e.hint))||'خطأ غير معروف';
render(null);
});
}
function install(){
if(route()!=='chart-of-accounts')return;
var sc=document.getElementById('screen');if(!sc)return;
if(!sc.querySelector('table.coa')||!document.getElementById('coaCount')){
var p=sc.querySelector('.phead');
var holder=document.createElement('div');
holder.innerHTML=shell();
while(sc.firstChild)sc.removeChild(sc.firstChild);
while(holder.firstChild)sc.appendChild(holder.firstChild);
}
var q=document.getElementById('coaq');
if(q&&q.getAttribute('data-coa')!=='1'){
q.setAttribute('data-coa','1');
q.addEventListener('input',function(){render(null)});
}
var hz=document.getElementById('coaHideZero');
if(hz&&hz.getAttribute('data-coa')!=='1'){
hz.setAttribute('data-coa','1');
hz.addEventListener('change',function(){render(null)});
}
var si2=document.getElementById('coaShowInactive');
if(si2&&si2.getAttribute('data-coa')!=='1'){
si2.setAttribute('data-coa','1');
si2.addEventListener('change',function(){render(null)});
}
var rl=document.getElementById('coaReload');
if(rl&&rl.getAttribute('data-coa')!=='1'){
rl.setAttribute('data-coa','1');
rl.addEventListener('click',function(e){e.preventDefault();load()});
}
if(!ROWS)load();else render(null);
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__coa237){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r==='chart-of-accounts'){setTimeout(function(){try{install()}catch(e){try{window.__swallow&&window.__swallow('L11190',e)}catch(_){}}},60);setTimeout(function(){try{install()}catch(e){try{window.__swallow&&window.__swallow('L11190',e)}catch(_){}}},500)}
return ret;
};
window.openRoute.__coa237=1;
}
if(route()==='chart-of-accounts')setTimeout(function(){try{install()}catch(e){try{window.__swallow&&window.__swallow('L11195',e)}catch(_){}}},300);
})();

;

/* v238: تصدير .xlsx حقيقى (zip STORE + crc32) من غير أى مكتبة */
(function(){
var CT=null;
function crcTable(){if(CT)return CT;CT=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);CT[n]=c>>>0}return CT}
function crc32(u8){var t=crcTable(),c=0xFFFFFFFF;for(var i=0;i<u8.length;i++)c=t[(c^u8[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function u8(str){return new TextEncoder().encode(str)}
function concat(list){
var n=0,i;
for(i=0;i<list.length;i++)n+=list[i].length;
var out=new Uint8Array(n),o=0;
for(i=0;i<list.length;i++){out.set(list[i],o);o+=list[i].length}
return out;
}
function zip(files){
var chunks=[],central=[],offset=0;
files.forEach(function(f){
var nb=u8(f.name),crc=crc32(f.data),len=f.data.length;
var lh=new Uint8Array(30+nb.length),dv=new DataView(lh.buffer);
dv.setUint32(0,0x04034b50,true);dv.setUint16(4,20,true);dv.setUint16(6,0x0800,true);
dv.setUint16(8,0,true);dv.setUint16(10,0,true);dv.setUint16(12,0,true);
dv.setUint32(14,crc,true);dv.setUint32(18,len,true);dv.setUint32(22,len,true);
dv.setUint16(26,nb.length,true);dv.setUint16(28,0,true);
lh.set(nb,30);
chunks.push(lh,f.data);
var ch=new Uint8Array(46+nb.length),cv=new DataView(ch.buffer);
cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);
cv.setUint16(8,0x0800,true);cv.setUint16(10,0,true);cv.setUint16(12,0,true);cv.setUint16(14,0,true);
cv.setUint32(16,crc,true);cv.setUint32(20,len,true);cv.setUint32(24,len,true);
cv.setUint16(28,nb.length,true);cv.setUint16(30,0,true);cv.setUint16(32,0,true);
cv.setUint16(34,0,true);cv.setUint16(36,0,true);cv.setUint32(38,0,true);cv.setUint32(42,offset,true);
ch.set(nb,46);
central.push(ch);
offset+=lh.length+len;
});
var cdSize=0,i;
for(i=0;i<central.length;i++)cdSize+=central[i].length;
var eocd=new Uint8Array(22),ev=new DataView(eocd.buffer);
ev.setUint32(0,0x06054b50,true);
ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);
ev.setUint32(12,cdSize,true);ev.setUint32(16,offset,true);
return concat(chunks.concat(central).concat([eocd]));
}
function escXml(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function colName(i){var s='';i=i+1;while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s}
/* v1484: toNum اتشالت — دالة ميتة. */
function toDate(v){
var s=String(v==null?'':v).trim();
var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
if(m){return serial(+m[3],+m[2],+m[1])}
m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);
if(m){return serial(+m[1],+m[2],+m[3])}
return null;
}
function serial(y,mo,d){
var t=Date.UTC(y,mo-1,d);
var base=Date.UTC(1899,11,30);
return Math.round((t-base)/86400000);
}
function cell(ref,val,style){
if(val==null||val==='')return '<c r="'+ref+'"'+(style?' s="'+style+'"':'')+'/>';
if(typeof val==='number'&&isFinite(val))return '<c r="'+ref+'"'+(style?' s="'+style+'"':'')+'><v>'+val+'</v></c>';
return '<c r="'+ref+'" t="inlineStr"'+(style?' s="'+style+'"':'')+'><is><t xml:space="preserve">'+escXml(val)+'</t></is></c>';
}
function sheetXml(head,rows,textCols){
var TXT={};(textCols||[]).forEach(function(i){TXT[i]=1});
var all=[head].concat(rows);
var ncols=Math.max(head.length,1);
var cols='';
for(var c=0;c<ncols;c++)cols+='<col min="'+(c+1)+'" max="'+(c+1)+'" width="'+(c===0?16:22)+'" customWidth="1"/>';
var body='';
all.forEach(function(r,ri){
var cells='';
for(var ci=0;ci<ncols;ci++){
var raw=r&&r[ci]!=null?String(r[ci]):'';
var ref=colName(ci)+(ri+1);
if(ri===0){cells+=cell(ref,raw,1);continue}
if(raw===''){cells+=cell(ref,'',0);continue}
if(TXT[ci]){cells+=cell(ref,raw,0);continue}
var dt=toDate(raw);
if(dt!=null){cells+=cell(ref,dt,2);continue}
var NUMRE=/^-?\d{1,3}(?:,\d{3})*(?:\.\d+)?$|^-?\d+(?:\.\d+)?$/;
var plain=String(raw).trim().replace(/\s*(ج\.م|جنيه|EGP|ر\.س|SAR)\s*$/,'');
if(NUMRE.test(plain)){cells+=cell(ref,Number(plain.replace(/,/g,'')),3);continue}
cells+=cell(ref,raw,0);
}
body+='<row r="'+(ri+1)+'">'+cells+'</row>';
});
return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
'<dimension ref="A1:'+colName(ncols-1)+Math.max(all.length,1)+'"/>'+
'<sheetViews><sheetView rightToLeft="1" workbookViewId="0">'+
'<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>'+
'<selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews>'+
'<sheetFormatPr defaultRowHeight="16"/>'+
'<cols>'+cols+'</cols>'+
'<sheetData>'+body+'</sheetData></worksheet>';
}
var STYLES='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+
'<numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts>'+
'<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font>'+
'<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>'+
'<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+
'<fill><patternFill patternType="solid"><fgColor rgb="FF1F2937"/><bgColor indexed="64"/></patternFill></fill></fills>'+
'<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'+
'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
'<cellXfs count="4">'+
'<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'+
'<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>'+
'<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="right"/></xf>'+
'<xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="right"/></xf>'+
'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
function buildXlsx(head,rows,textCols){
var files=[
{name:'[Content_Types].xml',data:u8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
'<Default Extension="xml" ContentType="application/xml"/>'+
'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+
'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'+
'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+
'</Types>')},
{name:'_rels/.rels',data:u8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'+
'</Relationships>')},
{name:'xl/workbook.xml',data:u8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'+
'<sheets><sheet name="البيانات" sheetId="1" r:id="rId1"/></sheets></workbook>')},
{name:'xl/_rels/workbook.xml.rels',data:u8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'+
'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+
'</Relationships>')},
{name:'xl/styles.xml',data:u8(STYLES)},
{name:'xl/worksheets/sheet1.xml',data:u8(sheetXml(head,rows,textCols))}
];
return zip(files);
}
function stamp(){var d=new Date(),p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
window.__xlsxExport=function(base,head,rows,textCols){
var bytes=buildXlsx(head||[],rows||[],textCols);
var blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
var name=base+'-'+stamp()+'.xlsx';
var a=document.createElement('a');
a.href=URL.createObjectURL(blob);a.download=name;a.style.display='none';
document.body.appendChild(a);
try{a.click()}catch(e){if(textCols){URL.revokeObjectURL(a.href);a.remove();throw e}}
setTimeout(function(){try{URL.revokeObjectURL(a.href);a.remove()}catch(e){try{window.__swallow&&window.__swallow('L11353',e)}catch(_){}}},2000);
return {name:name,size:bytes.length};
};
})();

;

/* v239: اللوطات على rpc_inventory_batches + rpc_add_inventory_batch */
(function(){
var ROWS=null,ERR='',BUSY=false,ITEMS=[],WHS=[];
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L11364',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return '<span class="mut">لم يُسجَّل</span>';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
function num(v){if(v==null||v==='')return '<span class="mut">لم يُسجَّل</span>';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{maximumFractionDigits:2})+'</bdi>'}
function dt(v){if(!v)return '<span class="mut">لم يُسجَّل</span>';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):esc2(v)}
var LBL={variantCode:'كود الصنف',variant_code:'كود الصنف',itemName:'الصنف',item_name:'الصنف',batchNumber:'رقم اللوط',batch_number:'رقم اللوط',
lotNumber:'رقم اللوط',qty:'الكمية',quantity:'الكمية',remainingQty:'المتبقي',remaining_qty:'المتبقي',
unitCost:'التكلفة',unit_cost:'التكلفة',unitPrice:'سعر البيع',unit_price:'سعر البيع',
expiryDate:'تاريخ الصلاحية',expiry_date:'تاريخ الصلاحية',receivedDate:'تاريخ الاستلام',received_date:'تاريخ الاستلام',
warehouseName:'المستودع',warehouse_name:'المستودع',source:'المصدر',reference:'المرجع',notes:'ملاحظات',status:'الحالة',active:'مفعّل',
product:'الصنف',code:'كود اللوط',variant:'اللون/المقاس',warehouse:'المستودع',received_at:'تاريخ الاستلام',
quantity_original:'الكمية الأصلية',quantity_remaining:'المتبقي',unit_cost:'تكلفة الوحدة',remaining_value:'قيمة المتبقي'};
function label(k){return LBL[k]||k}
function isMoney(k){return /cost|price/i.test(k)}
function isNum(k){return /qty|quantity|remaining/i.test(k)}
function isDate(k){return /date/i.test(k)}
function shell(){
return '<div class="phead"><div class="ptitle"><h2>اللوطات</h2><small id="lotCount">بيتم التحميل…</small></div>'+
'<div class="acts"><button class="b p" id="lotNew">لوط جديد</button><button class="b g" id="lotReload">تحديث</button></div></div>'+
'<div class="bar2" style="margin:14px 0"><div class="sbox" style="flex:1"><input id="lotq" placeholder="كود الصنف للبحث..." aria-label="بحث"></div></div>'+
'<div id="lotBody" class="mut">بيتم التحميل…</div>';
}
function render(){
var box=document.getElementById('lotBody');if(!box)return;
var cnt=document.getElementById('lotCount');
if(ERR){if(cnt)cnt.textContent='';box.innerHTML='<div style="color:#dc2626;padding:18px">تعذّر تحميل اللوطات: '+esc2(ERR)+'</div>';return}
if(!ROWS||!ROWS.length){
if(cnt)cnt.textContent='صفر لوط';
var _lf=''; try{_lf=String((document.getElementById('lotq')||{}).value||'').trim()}catch(e){}
box.innerHTML='<div class="mut" style="text-align:center;padding:24px">'+(_lf?('مفيش لوطات للصنف «'+esc2(_lf)+'».'):'مفيش لوطات مسجّلة.')+' اضغط «لوط جديد» وسجّل أول لوط (الصنف · الكمية · التكلفة · تاريخ الصلاحية).</div>';
return;
}
if(cnt)cnt.textContent=ROWS.length+' لوط';
var keys=[];
ROWS.forEach(function(r){Object.keys(r||{}).forEach(function(k){if(k!=='id'&&keys.indexOf(k)<0)keys.push(k)})});
var h='<div class="tw"><table style="width:100%"><thead><tr><th>#</th>'+keys.map(function(k){return '<th>'+esc2(label(k))+'</th>'}).join('')+'</tr></thead><tbody>';
ROWS.forEach(function(r,i){
h+='<tr><td class="mut">'+(i+1)+'</td>';
keys.forEach(function(k){
var v=r[k],c;
if(v==null||v==='')c='<span class="mut">لم يُسجَّل</span>';
else if(isDate(k))c=dt(v);
else if(isMoney(k))c=money(v);
else if(isNum(k))c=num(v);
else c=esc2(v);
h+='<td>'+c+'</td>';
});
h+='</tr>';
});
box.innerHTML=h+'</tbody></table></div>';
}
function load(){
ERR='';BUSY=true;
var q=String((document.getElementById('lotq')||{}).value||'').trim();
call('rpc_inventory_batches',{p_variant_code:q||null}).then(function(r){
BUSY=false;ROWS=rowsOf(r);render();
}).catch(function(e){BUSY=false;ROWS=null;ERR=errText(e);render()});
}
function opts(list,labelFn){
return list.map(function(x){return '<option value="'+esc2(x.id)+'">'+esc2(labelFn(x))+'</option>'}).join('');
}
function newLot(){
var need=[];
if(!ITEMS.length)need.push(call('rpc_items_for_picker',{p_search:null,p_limit:500}).then(function(r){ITEMS=rowsOf(r)}));
if(!WHS.length)need.push(call('rpc_warehouses_select_list',{}).then(function(r){WHS=rowsOf(r)}));
Promise.all(need).then(function(){
var itemOpts=ITEMS.length?ITEMS.map(function(x){var vc=(x.product_code||x.variant_code||'');var vsub=(x.variant_code&&x.variant_code!==x.product_code)?x.variant_code:'';var nm=x.product_name||x.variant_name||x.variant_id||'';return '<option value="'+esc2(x.variant_id)+'">'+esc2((vc?vc+'، ':'')+nm+(vsub?(' · '+vsub):''))+'</option>'}).join(''):'<option value="">مفيش أصناف</option>';
var whOpts=WHS.length?opts(WHS,function(x){return (x.code?x.code+'، ':'')+(x.name||x.id)}):'<option value="">مفيش مستودعات</option>';
var body='<div class="cols" style="--n:2">'+
'<div class="field2"><label>الصنف</label><select class="ctl" id="lotItem">'+itemOpts+'</select></div>'+
'<div class="field2"><label>المستودع</label><select class="ctl" id="lotWh">'+whOpts+'</select></div>'+
'<div class="field2"><label>الكمية</label><input class="ctl" id="lotQty" inputmode="decimal"></div>'+
'<div class="field2"><label>تكلفة الوحدة</label><input class="ctl" id="lotCost" inputmode="decimal"></div>'+
'<div class="field2"><label>سعر البيع</label><input class="ctl" id="lotPrice" inputmode="decimal"></div>'+
'<div class="field2"><label>التاريخ</label><input class="ctl" id="lotDate" dir="ltr" placeholder="YYYY-MM-DD"></div>'+
'<div class="field2"><label>المرجع</label><input class="ctl" id="lotRef" placeholder="رقم الفاتورة أو أمر التشغيل"></div>'+
'<div class="field2"><label>المصدر</label><input class="ctl" id="lotSrc" value="شراء"></div>'+
'</div><div id="lotErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
try{modal('لوط جديد',body,'حفظ اللوط')}catch(e){say('مقدرناش نفتح النموذج');return}
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;
ev.preventDefault();ev.stopPropagation();
var g=function(x){var e=document.getElementById(x);return e?String(e.value||'').trim():''};
var err=document.getElementById('lotErr');
var item=g('lotItem'),wh=g('lotWh'),qty=g('lotQty'),cost=g('lotCost'),price=g('lotPrice'),d=g('lotDate');
if(!item){if(err)err.textContent='مفيش أصناف. ضيف صنف الأول من شاشة الأصناف.';return}
if(!wh){if(err)err.textContent='مفيش مستودعات مسجلة';return}
if(!qty||!isFinite(Number(qty))||Number(qty)<=0){if(err)err.textContent='الكمية لازم تكون أكبر من صفر';return}
if(cost===''||!isFinite(Number(cost))){if(err)err.textContent='اكتب تكلفة الوحدة';return}
if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){if(err)err.textContent='التاريخ لازم يكون YYYY-MM-DD';return}
if(b)b.disabled=true;
call('rpc_add_inventory_batch',{p_variant_id:item,p_qty:Number(qty),p_unit_cost:Number(cost),p_unit_price:(price===''?null:Number(price)),p_source:g('lotSrc')||null,p_reference:g('lotRef')||null,p_date:d,p_warehouse_id:wh})
.then(function(){
try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L11457',e)}catch(_){}}
say('اتضاف اللوط');
var code='';
ITEMS.forEach(function(x){if(String(x.id)===String(item))code=String(x.code||x.variant_code||'')});
var q=document.getElementById('lotq');
if(q&&code)q.value=code;
load();
}).catch(function(e){if(b)b.disabled=false;if(err)err.textContent='مقدرناش نحفظ اللوط: '+errText(e)});
},true);
}).catch(function(e){say('مقدرناش نجهّز النموذج: '+errText(e))});
}
document.addEventListener('click',function(e){
if(route()!=='lots')return;
var t=e.target;if(!t||!t.closest)return;
if(t.closest('#lotReload')){e.preventDefault();load();return}
if(t.closest('#lotNew')){e.preventDefault();newLot();return}
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__lot239){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r==='lots'){
var sc=document.getElementById('screen');
if(sc&&!document.getElementById('lotBody')){
var holder=document.createElement('div');
holder.innerHTML=shell();
while(sc.firstChild)sc.removeChild(sc.firstChild);
while(holder.firstChild)sc.appendChild(holder.firstChild);
}
var q=document.getElementById('lotq');
if(q&&q.getAttribute('data-lot')!=='1'){
q.setAttribute('data-lot','1');
q.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();load()}});
}
setTimeout(function(){try{load()}catch(e){try{window.__swallow&&window.__swallow('L11491',e)}catch(_){}}},120);
}
return ret;
};
window.openRoute.__lot239=1;
}
})();

;

/* v240: تحميل المندوب على rpc_rep_load_create */
(function(){
var REPS=[],WHS=[],ITEMS=[],LINES=[];
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L11505',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return '<span class="mut">لم يُسجَّل</span>';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
function shell(){
return '<div class="phead"><div class="ptitle"><h2>تحميل مندوب</h2><small>اختر المندوب والمستودع، أضف البنود، وبعدها أكّد التحميل</small></div>'+
'<div class="acts"><button class="b p" id="dlSave">تأكيد التحميل</button><button class="b g" id="dlReset">تفريغ</button></div></div>'+
'<div class="card sec"><div class="cols" style="--n:3">'+
'<div class="field2"><label>المندوب *</label><select class="ctl" id="dlRep"><option value="">بيتم التحميل…</option></select></div>'+
'<div class="field2"><label>المستودع *</label><select class="ctl" id="dlWh"><option value="">بيتم التحميل…</option></select></div>'+
'<div class="field2"><label>تاريخ التحميل *</label><input class="ctl" id="dlDate" dir="ltr" placeholder="YYYY-MM-DD"></div>'+
'</div><div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="dlNotes"></textarea></div></div>'+
'<div class="card sec"><div class="rowc" style="justify-content:space-between;align-items:center;gap:10px"><h4 style="margin:0">البنود</h4><button class="b g" id="dlAddLine">إضافة بند</button></div>'+
'<div id="dlLines" style="margin-top:10px"></div><div id="dlErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div></div>';
}
function itemOpts(sel){
/* v962: صنف واحد لكل كود (الدالة بترجّع نفس الصنف لكل مخزن)، ومفيش خيار من غير نص */
var seen={},h='<option value="">اختر صنف...</option>';
/* v964: بعض الصفوف بترجّع الكود بلاحقة مخزن (01010020@W4) — نعتبرها نفس الصنف ونفضّل الكود النضيف */
var BEST={};
ITEMS.forEach(function(x){
var raw=String(x.variant_code||x.code||'');
var base=raw.split('@')[0];
if(!base)return;
var cur=BEST[base];
var clean=(raw.indexOf('@')<0);
if(!cur||(clean&&cur.raw.indexOf('@')>=0)){ BEST[base]={raw:raw,x:x} }
});
Object.keys(BEST).forEach(function(base){
var x=BEST[base].x;
var code=base;
var nm=String(x.product_name||x.name||x.productName||x.variant_label||'').trim();
if(!nm){ /* لو أول ظهور بلا اسم، ممكن ظهور تالى بنفس الكود معاه اسم — نستنى */
 var alt=null;
 for(var j=0;j<ITEMS.length;j++){ var y=ITEMS[j]||{}; if(String(y.variant_code||y.code||'')===code){ var n2=String(y.product_name||y.name||y.productName||y.variant_label||'').trim(); if(n2){ alt=n2; break } } }
 nm=alt||'';
}
seen[code]=1;
var lab=nm?(code+'، '+nm):code;
var on=(sel!=null&&String(sel)!==''&&String(sel).split('@')[0]===code)?' selected':'';
h+='<option value="'+esc2(code)+'"'+on+'>'+esc2(lab)+'</option>';
});
return h;
}
function renderLines(){
var box=document.getElementById('dlLines');if(!box)return;
if(!LINES.length){
box.innerHTML='<div class="mut">مفيش بنود. اضغط «إضافة بند» واختار صنف وكمية.</div>';
return;
}
var h='<div class="tw"><table style="width:100%"><thead><tr><th>الصنف</th><th style="width:110px">الكمية</th><th style="width:120px">التكلفة</th><th style="width:120px">سعر البيع</th><th style="width:110px">الإجمالي</th><th style="width:70px"></th></tr></thead><tbody>';
LINES.forEach(function(l,i){
var tot=(Number(l.qty)||0)*(Number(l.unit_cost)||0);
h+='<tr><td><select class="ctl" data-dlitem="'+i+'">'+itemOpts(l.variant_code)+'</select></td>'+
'<td><input class="ctl" data-dlqty="'+i+'" inputmode="decimal" value="'+esc2(l.qty||'')+'"></td>'+
'<td><input class="ctl" data-dlcost="'+i+'" inputmode="decimal" value="'+esc2(l.unit_cost||'')+'"></td>'+
'<td><input class="ctl" data-dlprice="'+i+'" inputmode="decimal" value="'+esc2(l.unit_price||'')+'"></td>'+
'<td>'+money(tot)+'</td>'+
'<td><button class="b" data-dlrm="'+i+'">حذف</button></td></tr>';
});
box.innerHTML=h+'</tbody></table></div>';
/* v963: بعد أى إعادة رسم، الاختيار بيترجع من LINES صريح — مش معتمد على سمة selected وقت البناء */
try{
 var sels=box.querySelectorAll('[data-dlitem]');
 for(var q=0;q<sels.length;q++){
  var el=sels[q], ix=Number(el.getAttribute('data-dlitem'));
  var want=String((LINES[ix]||{}).variant_code||'').trim();
  if(!want)continue;
  el.value=want;
  if(el.value!==want){ /* الكود مش مطابق بالحرف — نطابق بعد trim */
   for(var j=0;j<el.options.length;j++){ if(String(el.options[j].value).trim()===want){ el.selectedIndex=j; break } }
  }
 }
}catch(e){}
}
function loadRefs(){
call('rpc_sales_reps_list',{p_search:null,p_team_id:null,p_include_inactive:false,p_page:1,p_size:200}).then(function(r){
REPS=rowsOf(r);
var s=document.getElementById('dlRep');
if(s)s.innerHTML='<option value="">اختر مندوب...</option>'+REPS.map(function(x){return '<option value="'+esc2(x.id)+'">'+esc2(x.name||x.id)+'</option>'}).join('');
}).catch(function(e){
var s=document.getElementById('dlRep');
if(s)s.innerHTML='<option value="">تعذّر تحميل المناديب</option>';
});
call('rpc_warehouses_select_list',{}).then(function(r){
WHS=rowsOf(r);
var s=document.getElementById('dlWh');
if(s)s.innerHTML='<option value="">اختر مستودع...</option>'+WHS.map(function(x){return '<option value="'+esc2(x.id)+'">'+esc2((x.code?x.code+'، ':'')+(x.name||''))+'</option>'}).join('');
if(WHS.length===1&&s)s.selectedIndex=1;
}).catch(function(e){
var s=document.getElementById('dlWh');
if(s)s.innerHTML='<option value="">تعذّر تحميل المستودعات</option>';
});
call('rpc_items_for_picker',{p_search:null,p_limit:500}).then(function(r){
ITEMS=rowsOf(r);renderLines();
}).catch(function(){ITEMS=[];renderLines()});
}
function save(){
var err=document.getElementById('dlErr');
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
var rep=g('dlRep'),wh=g('dlWh'),d=g('dlDate');
var lines=[];
LINES.forEach(function(l){
if(!l.variant_code)return;
lines.push({variant_code:String(l.variant_code),qty:Number(l.qty||0),unit_cost:Number(l.unit_cost||0),unit_price:Number(l.unit_price||0)});
});
if(!rep){if(err)err.textContent='اختر المندوب';return}
if(!wh){if(err)err.textContent='اختر المستودع';return}
if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){if(err)err.textContent='التاريخ لازم يكون YYYY-MM-DD';return}
if(!lines.length){if(err)err.textContent='ضيف بند واحد على الأقل';return}
for(var i=0;i<lines.length;i++){
if(!(lines[i].qty>0)){if(err)err.textContent='الكمية لازم تكون أكبر من صفر فى كل بند';return}
if(!(lines[i].unit_cost>=0)||lines[i].unit_cost===''){if(err)err.textContent='اكتب تكلفة كل بند';return}
}
var b=document.getElementById('dlSave');
if(b)b.disabled=true;
call('rpc_rep_load_create',{p_rep_id:rep,p_warehouse_id:wh,p_lines:lines,p_load_date:d,p_notes:g('dlNotes')||null})
.then(function(r){
if(b)b.disabled=false;
LINES=[];renderLines();
var n=document.getElementById('dlNotes');if(n)n.value='';
say('اتسجل التحميل');
if(err)err.textContent='';
})
.catch(function(e){if(b)b.disabled=false;if(err)err.textContent='مقدرناش نسجل التحميل: '+errText(e)});
}
document.addEventListener('click',function(e){
if(route()!=='driver-load')return;
var t=e.target;if(!t||!t.closest)return;
if(t.closest('#dlAddLine')){e.preventDefault();LINES.push({variant_code:'',qty:'',unit_cost:'',unit_price:''});renderLines();return}
if(t.closest('#dlSave')){e.preventDefault();save();return}
if(t.closest('#dlReset')){e.preventDefault();LINES=[];renderLines();return}
var rm=t.closest('[data-dlrm]');
if(rm){e.preventDefault();LINES.splice(Number(rm.getAttribute('data-dlrm')),1);renderLines();return}
},true);
document.addEventListener('input',function(e){
try{
 if(route()!=='driver-load')return;
 var t=e.target;if(!t||!t.getAttribute)return;
 var i2=t.getAttribute('data-dlitem');
 if(i2!=null&&LINES[i2]){LINES[i2].variant_code=String(t.value||'').trim()}
}catch(_){}
},true);
document.addEventListener('change',function(e){
if(route()!=='driver-load')return;
var t=e.target;if(!t||!t.getAttribute)return;
var i=t.getAttribute('data-dlitem');
if(i!=null&&LINES[i]){LINES[i].variant_code=String(t.value||'').trim();try{t.value=LINES[i].variant_code}catch(_){};return}
},true);
function refreshRow(el,i){
try{
var tr=el.closest?el.closest('tr'):null;
if(!tr||!LINES[i]||!tr.cells[4])return;
var l=LINES[i];
tr.cells[4].innerHTML=money((Number(l.qty)||0)*(Number(l.unit_cost)||0));
}catch(e){try{window.__swallow&&window.__swallow('L11618',e)}catch(_){}}
}
document.addEventListener('input',function(e){
if(route()!=='driver-load')return;
var t=e.target;if(!t||!t.getAttribute)return;
var i;
if((i=t.getAttribute('data-dlqty'))!=null&&LINES[i]){LINES[i].qty=t.value;refreshRow(t,i);return}
if((i=t.getAttribute('data-dlcost'))!=null&&LINES[i]){LINES[i].unit_cost=t.value;refreshRow(t,i);return}
if((i=t.getAttribute('data-dlprice'))!=null&&LINES[i]){LINES[i].unit_price=t.value;refreshRow(t,i);return}
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__dl240){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r==='driver-load'){
var sc=document.getElementById('screen');
if(sc&&!document.getElementById('dlLines')){
var holder=document.createElement('div');
holder.innerHTML=shell();
while(sc.firstChild)sc.removeChild(sc.firstChild);
while(holder.firstChild)sc.appendChild(holder.firstChild);
}
setTimeout(function(){try{loadRefs();renderLines()}catch(e){try{window.__swallow&&window.__swallow('L11640',e)}catch(_){}}},120);
}
return ret;
};
window.openRoute.__dl240=1;
}
})();

;

/* v241: فتح الوردية من شاشة البيع + شريط الوردية بالمتوقع وعدد الفواتير + تاريخ مقروء */
(function(){
var TREAS=null,BUSY=false;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L11654',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return '<span class="mut">لم يُسجَّل</span>';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi> ج.م'}
function dtTime(v){
if(!v)return 'لم يُسجَّل';
var m=/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(String(v));
if(m){
var d=new Date(String(v));
if(!isNaN(d.getTime())&&/[Zz]|[+-]\d{2}:?\d{2}$/.test(String(v))){
var p2=function(x){return ('0'+x).slice(-2)};
return '<bdi dir="ltr">'+p2(d.getDate())+'/'+p2(d.getMonth()+1)+'/'+d.getFullYear()+' '+p2(d.getHours())+':'+p2(d.getMinutes())+'</bdi>';
}
return '<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+' '+m[4]+':'+m[5]+'</bdi>';
}
m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
if(m)return '<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>';
return esc2(v);
}
function openShiftModal(){
var go=function(){
var body='<div class="cols" style="--n:2">'+
'<div class="field2"><label>الخزينة</label><select class="ctl" id="soTrea">'+(TREAS&&TREAS.length?TREAS.map(function(x){return '<option value="'+esc2(x.id)+'">'+esc2(x.name||x.id)+'</option>'}).join(''):'<option value="">مفيش خزائن</option>')+'</select></div>'+
'<div class="field2"><label>الرصيد الافتتاحى</label><input class="ctl" id="soBal" inputmode="decimal" placeholder="0.00"></div>'+
'<div class="field2"><label>جهاز نقطة البيع *</label><select class="ctl" id="soTerm"><option value="">— بيتم تحميل الأجهزة… —</option></select></div>'+
'</div><div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="soNotes"></textarea></div>'+
'<div id="soErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
try{modal('فتح وردية',body,'فتح الوردية')}catch(e){say('مقدرناش نفتح النافذة');return}
var ov=document.querySelector('.over');if(!ov)return;
/* v1207: الرصيد الافتتاحى كان بيتبعت صفر والدرج فيه فلوس — الوردية تتفتح على صفر
   وأول إقفال يطلع فرق يساوى النقدية اللى كانت موجودة أصلاً. بنعبّيه من رصيد الخزينة
   فى الدفاتر، والكاشير يشوف رقم الدفاتر ويعدّل لو الدرج مختلف. */
(function(){
 var treEl=document.getElementById('soTrea'), balEl=document.getElementById('soBal');
 if(!treEl||!balEl)return;
 var h=document.createElement('div'); h.id='soBookHint';
 h.style.cssText='font-size:11.5px;margin-top:5px;color:#475569';
 balEl.parentNode.appendChild(h);
 function curTreas(){ var id=String(treEl.value||''); for(var i=0;i<(TREAS||[]).length;i++){ if(String(TREAS[i].id)===id) return TREAS[i] } return null }
 function fill(){
  var t=curTreas(); if(!t){ h.textContent=''; return }
  var v=(t.balance!=null?t.balance:(t.currentBalance!=null?t.currentBalance:(t.current_balance!=null?t.current_balance:t.opening_balance)));
  if(v!=null&&String(v).trim()!==''&&isFinite(Number(v))){ balEl.value=Number(v).toFixed(2); h.textContent='الدفاتر بتقول: '+money(Number(v))+' — عدّل لو الدرج مختلف.' }
  else { balEl.value=''; h.textContent='الخزنة دى مالها رصيد مسجل — اكتب النقدية المعدودة.' }
 }
 fill();
 treEl.addEventListener('change',fill);
})();
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;
ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
var err=document.getElementById('soErr');
var tre=g('soTrea'),raw=g('soBal');
if(!tre){if(err)err.textContent='مفيش خزائن مسجلة، سجّل خزينة الأول';return}
if(raw===''){if(err)err.textContent='اكتب النقدية المعدودة فى الدرج — الصفر بيتسجل زيرو ويطلع فرق فى الإقفال';return}
var bal=Number(raw.replace(/,/g,''));
if(!isFinite(bal)||bal<0){if(err)err.textContent='الرصيد الافتتاحى لازم يكون رقم أكبر من أو يساوى صفر';return}
if(b){b.disabled=true}
window.__posOpenSession({tre:tre,bal:bal,notes:g('soNotes')||null,terminalId:g('soTerm')})
.then(function(r){
try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L11695',e)}catch(_){}}
var rr=(Array.isArray(r)?r[0]:r)||{};
var warn=rr.warn||rr.warning||null;
var _num=rr.shiftNo||rr.shift_number||rr.number||'';
var _okTxt='الوردية اتفتحت'+(_num?(' · رقم '+_num):'')+' · رصيد افتتاحى '+Number(bal).toFixed(2);
if(warn){
 window.__shiftWarn={msg:String(warn),opening:bal,treasury:(rr.treasuryBalance!=null?rr.treasuryBalance:null)};
 setTimeout(function(){try{if(typeof window.paintShiftWarn==='function')window.paintShiftWarn()}catch(e){try{window.__swallow&&window.__swallow('L11702',e)}catch(_){}}},600);
} else {
 say(_okTxt);
}
setTimeout(function(){try{openRoute('pos-screen')}catch(e){try{window.__swallow&&window.__swallow('L11706',e)}catch(_){}}},200);
}).catch(function(e){if(b)b.disabled=false;if(err)err.textContent='مقدرناش نفتح الوردية: '+errText(e)});
},true);
};
if(TREAS&&TREAS.length){go();return}
call('rpc_treasury_accounts_list',{p_include_inactive:false}).then(function(r){
TREAS=rowsOf(r);go();
}).catch(function(e){TREAS=[];say('مقدرناش نجيب الخزائن: '+errText(e));go()});
}
function paintBar(){
var bar=document.getElementById('posShiftBar');if(!bar)return;
call('rpc_shift_current',{}).then(function(r){
var s=(Array.isArray(r)?r[0]:r)||{};
if(!s||s.open!==true){
bar.innerHTML='<div class="card sec" style="border-inline-start:4px solid #b45309;margin-bottom:12px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">'+
'<b>مفيش وردية مفتوحة.</b><span class="mut">لازم تفتح وردية برصيد افتتاحى قبل البيع.</span>'+
'<button class="b p" data-pos="openshift" type="button">فتح وردية</button></div>';
return;
}
var exp=s.expectedCashPosOnly!=null?s.expectedCashPosOnly:(s.expected_cash_pos_only!=null?s.expected_cash_pos_only:(s.expectedCash!=null?s.expectedCash:s.expected_cash));
var inv=s.invoicesCount!=null?s.invoicesCount:s.invoices_count;
var ob=s.openingBalance!=null?s.openingBalance:s.opening_balance;
bar.innerHTML='<div class="card sec" style="border-inline-start:4px solid #15803d;margin-bottom:12px;display:flex;gap:16px;align-items:center;flex-wrap:wrap">'+
'<span>وردية: <b>'+esc2(s.shiftNo||s.shift_number||'')+'</b></span>'+
'<span>رصيد افتتاحى: <b>'+(ob==null?'لم يُسجَّل':money(ob))+'</b></span>'+
'<span>النقدية المتوقعة: <b>'+(exp==null?'لم يُسجَّل':money(exp))+'</b></span>'+
'<span>عدد الفواتير: <b>'+(inv==null?'لم يُسجَّل':esc2(inv))+'</b></span>'+
'<span class="mut">'+dtTime(s.openedAt /* عقد مختلط — الاحتياطى مقصود */ ||s.opened_at||'')+'</span>'+
'<button class="b" data-pos="closeshift" type="button">إغلاق الوردية</button></div>';
 }).catch(function(e){ try{ bar.innerHTML='<div class="card sec" style="border-inline-start:4px solid #b91c1c;margin-bottom:12px;color:#b91c1c;font-size:13px">تعذّر تحميل حالة الوردية — مش عارفين إذا كانت فيه وردية مفتوحة.</div>'; }catch(_){} });
}
document.addEventListener('click',function(e){
if(route()!=='pos-screen')return;
var t=e.target;if(!t||!t.closest)return;
var b=t.closest('[data-pos="openshift"]');
if(!b)return;
e.preventDefault();e.stopPropagation();
if(BUSY)return;
BUSY=true;setTimeout(function(){BUSY=false},800);
openShiftModal();
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__pos241){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r==='pos-screen'){[200,700,1500,2600].forEach(function(t){setTimeout(function(){try{paintBar()}catch(e){try{window.__swallow&&window.__swallow('L11751',e)}catch(_){}}},t)})}
return ret;
};
window.openRoute.__pos241=1;
}
})();

;

/* v242: خصم الفاتورة بالنسبة فى الواجهة، والمبلغ بالجنيه هو اللى بيتبعت */
(function(){
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function money(v){return '<bdi dir="ltr">'+Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi> ج.م'}
function num(v){var s=String(v==null?'':v).replace(/[^\d.\-]/g,'');var n=Number(s);return isFinite(n)?n:0}
function cartSum(){
var tb=document.getElementById('posCart');if(!tb)return 0;
var rows=[].slice.call(tb.querySelectorAll('tr'));
var sum=0;
rows.forEach(function(tr){
if(!tr.cells||tr.cells.length<4)return;
sum+=num(tr.cells[3].textContent);
});
return Math.round(sum*100)/100;
}
function pct(){
var el=document.getElementById('posDiscPct');
if(!el)return 0;
var v=num(el.value);
if(v<0)v=0;
if(v>100)v=100;
return v;
}
window.__posDiscAmount=function(){
var p=pct();
if(!p)return 0;
var s=cartSum();
var amt=Math.round(s*p)/100;
amt=Math.round(amt*100)/100;
if(amt>s)amt=s;
return amt;
};
function paint(){
var el=document.getElementById('posDiscAmt');
if(!el)return;
var p=pct(),amt=window.__posDiscAmount(),s=cartSum();
el.innerHTML=(p?('يعنى '+money(amt)+(s?(' من '+money(s)):'')):'مفيش خصم');
}
function ensure(){
if(route()!=='pos-screen')return;
var totals=document.getElementById('posTotals');
var pay=document.getElementById('posPay');
if(!totals||!pay)return;
if(document.getElementById('posDiscPct'))return;
var box=document.createElement('div');
box.className='field2';
box.style.cssText='margin:8px 0;display:flex;align-items:center;gap:8px;flex-wrap:wrap';
box.innerHTML='<label style="margin:0">خصم ٪</label>'+
'<input class="ctl" id="posDiscPct" inputmode="decimal" value="0" style="max-width:90px">'+
'<span id="posDiscAmt" class="mut" style="font-size:12px">مفيش خصم</span>';
totals.parentNode.insertBefore(box,pay.parentNode);
var inp=document.getElementById('posDiscPct');
inp.addEventListener('input',function(){paint()});
inp.addEventListener('change',function(){paint()});
try{
var mo=new MutationObserver(function(){paint()});
var tb=document.getElementById('posCart');
if(tb)mo.observe(tb,{childList:true,subtree:true,characterData:true});
}catch(e){try{window.__swallow&&window.__swallow('L11817',e)}catch(_){}}
paint();
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__pos242){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r==='pos-screen'){[150,500,1200,2200].forEach(function(t){setTimeout(function(){try{ensure()}catch(e){try{window.__swallow&&window.__swallow('L11824',e)}catch(_){}}},t)})}
return ret;
};
window.openRoute.__pos242=1;
}
})();

;

/* v242: تحذير أصفر (warn) لفتح الوردية لما رصيد الخزينة أقل من الافتتاحى */
(function(){
if(window.__posWarn242)return; window.__posWarn242=1;
window.posWarn242=function(msg){
var sc=document.getElementById('screen')||document.body;
var old=document.getElementById('posWarnBox');
if(old&&old.parentNode)old.parentNode.removeChild(old);
var d=document.createElement('div');
d.id='posWarnBox';
d.setAttribute('role','status');
d.style.cssText='margin:10px 0;padding:10px 12px;border:1px solid #f59e0b;border-inline-start:4px solid #f59e0b;background:#fffbeb;color:#92400e;border-radius:8px;display:flex;gap:10px;align-items:flex-start;font-size:13px';
d.innerHTML='<b style="white-space:nowrap">تحذير</b><span style="flex:1">'+String(msg==null?'':msg).replace(/[<>&]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;'}[c]})+'</span>'+
'<button type="button" class="b sq g" aria-label="إغلاق التحذير" style="padding:0 6px">×</button>';
d.querySelector('button').addEventListener('click',function(){ if(d.parentNode)d.parentNode.removeChild(d); });
sc.insertBefore(d, sc.firstChild ? sc.firstChild.nextSibling : null);
var t0=Date.now();
try{
var mo=new MutationObserver(function(){
if(Date.now()-t0>20000)return;
var cur=document.getElementById('posWarnBox');
var host=document.getElementById('screen');
if(host&&!cur){host.insertBefore(d, host.firstChild);}
});
var host0=document.getElementById('screen');
if(host0)mo.observe(host0,{childList:true});
}catch(e){try{window.__swallow&&window.__swallow('L11857',e)}catch(_){}}
setTimeout(function(){ try{mo.disconnect()}catch(e){try{window.__swallow&&window.__swallow('L11858',e)}catch(_){}} if(d.parentNode)d.parentNode.removeChild(d); },15000);
return d;
};
})();

;

/* v243: تسوية عهدة المناديب عبر rpc_rep_custody_settle(p_rep_id, p_lines, p_settle_date, p_notes, p_load_id) */
(function(){
if(window.__repSettle243b)return; window.__repSettle243b=1;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L11870',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function n0(v){var n=Number(String(v==null?'':v).replace(/[^\d.\-]/g,''));return isFinite(n)?n:0}
function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function pick(o,names){for(var i=0;i<names.length;i++){if(o&&o[names[i]]!=null&&o[names[i]]!=='')return o[names[i]]}return null}
function repId(r){return pick(r,['repId'])}
function code(r){return pick(r,['variantCode'])}
function remaining(r){var v=pick(r,['qtyRemaining']);return v==null?null:n0(v)}
function repName(r){return pick(r,['repName','rep_name','employeeName','employee_name','name'])||'المندوب'}

function openModal(custodyRow, allRows){
var rep=repId(custodyRow);
if(!rep){say('الصف ده مفيهوش رقم مندوب. جدد الصفحة وجرب تانى.');return}
var all=(allRows||[]).filter(function(x){return String(repId(x))===String(rep)});
if(!all.length)all=[custodyRow];
var lines=all.map(function(x){return {code:code(x),name:pick(x,['itemName','item_name','productName'])||'',rem:remaining(x),qty:''}});
function rowsHtml(){
return lines.map(function(l,i){
return '<tr><td>'+esc2(l.name||'لم يُسجَّل')+'</td><td dir="ltr">'+esc2(l.code||'')+'</td><td dir="ltr">'+(l.rem==null?'لم يُسجَّل':l.rem)+'</td>'+
'<td><input class="ctl" data-rsqty="'+i+'" inputmode="decimal" placeholder="0" value="'+esc2(l.qty)+'" style="max-width:100px"></td></tr>';
}).join('');
}
var body='<div class="mut" style="margin-bottom:8px">المندوب: <b>'+esc2(repName(custodyRow))+'</b></div>'+
'<div class="tw"><table style="width:100%"><thead><tr><th>الصنف</th><th>الكود</th><th>المتبقي</th><th>الكمية المسددة</th></tr></thead><tbody id="rsLines">'+rowsHtml()+'</tbody></table></div>'+
'<div style="margin-top:8px"><button type="button" class="b g" id="rsAdd">أضف سطر</button><span class="mut" style="font-size:11.5px;margin-inline-start:8px">لو الصنف مش فى القائمة، اكتب كوده والكمية</span></div>'+
'<div class="cols" style="--n:2;margin-top:10px">'+
'<div class="field2"><label>تاريخ التسوية</label><input class="ctl" id="rsDate" type="date" dir="ltr" value="'+today()+'"></div>'+
'<div class="field2"><label>ملاحظات</label><input class="ctl" id="rsNotes" placeholder="اختيارى"></div></div>'+
'<div id="rsErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
try{modal('تسوية عهدة مندوب',body,'حفظ التسوية')}catch(e){say('مقدرناش نفتح التسوية');return}
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('input',function(ev){
var t=ev.target;
if(t&&t.getAttribute&&t.getAttribute('data-rsqty')!=null){var i=Number(t.getAttribute('data-rsqty'));if(lines[i])lines[i].qty=t.value}
},true);
ov.addEventListener('click',function(ev){
var add=ev.target.closest&&ev.target.closest('#rsAdd');
if(add){
ev.preventDefault();ev.stopPropagation();
window.__ask({title:'إضافة سطر مرتجع',label:'كود الصنف',required:true},function(c){
 c=String(c||'').trim(); if(!c)return;
 window.__ask({title:'إضافة سطر مرتجع',label:'الكمية المسددة (سيبها فاضية لو مش محددة)',value:''},function(q){
 lines.push({code:c,name:'',rem:null,qty:q==null?'':String(q)});
var tb=document.getElementById('rsLines');if(tb)tb.innerHTML=rowsHtml();
 });
 });
 return;
}
var b=ev.target.closest&&ev.target.closest('[data-ok]');
if(!b)return;
ev.preventDefault();ev.stopPropagation();
var err=document.getElementById('rsErr');
var dEl=document.getElementById('rsDate'),nEl=document.getElementById('rsNotes');
var d=window.__dtVal(dEl);
var notes=nEl?String(nEl.value||'').trim():'';
if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){if(err)err.textContent='التاريخ لازم يكون بالشكل YYYY-MM-DD';return}
var payload=[];
for(var i=0;i<lines.length;i++){
var q=n0(lines[i].qty);
if(q<=0)continue;
if(!lines[i].code){if(err)err.textContent='فيه سطر من غير كود صنف';return}
if(lines[i].rem!=null&&q>lines[i].rem){if(err)err.textContent='الكمية المسددة من «'+(lines[i].name||lines[i].code)+'» أكبر من المتبقي ('+lines[i].rem+')';return}
payload.push({variant_code:String(lines[i].code),qty:q});
}
if(!payload.length){if(err)err.textContent='اكتب كمية مسددة فى سطر واحد على الأقل';return}
b.disabled=true;
var args={p_rep_id:String(rep),p_lines:payload,p_settle_date:d,p_notes:notes||null};
call('rpc_rep_custody_settle',args).then(function(r){
try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L11938',e)}catch(_){}}
var rr=(Array.isArray(r)?r[0]:r)||{};
var num=rr.settleNumber /* عقد مختلط — الاحتياطى مقصود */ ||rr.settle_number||rr.number||'';
say('اتسجلت تسوية عهدة المندوب'+(num?(' · رقم '+num):'')+' · '+payload.length+' سطر');
setTimeout(function(){try{var btn=document.getElementById('csReload');if(btn)btn.click()}catch(e){try{window.__swallow&&window.__swallow('L11942',e)}catch(_){}}},150);
}).catch(function(e){
if(b)b.disabled=false;
var m=errText(e);
if(err)err.textContent='مقدرناش نحفظ التسوية: '+m;
});
},true);
}

window.addEventListener('click',function(ev){
if(route()!=='custody-settle')return;
var t=ev.target;if(!t||!t.closest)return;
var b=t.closest('[data-cssettle]');
if(!b)return;
/* تاب المناديب بس: التاب النشط هو rep */
var repOn=document.querySelector('[data-cstab="rep"].on');
if(!repOn)return;
ev.preventDefault();ev.stopPropagation();
var id=b.getAttribute('data-cssettle');
call('rpc_rep_custody_list',{p_rep_id:null,p_search:null,p_page:1,p_size:200}).then(function(r){
var rows=rowsOf(r);
var row=null;
rows.forEach(function(x){if(String(x.id||x.repId)===String(id))row=x});
if(!row){say('مقدرناش نلاقى الصف. جدد الصفحة وجرب.');return}
openModal(row,rows);
}).catch(function(e){
say('مقدرناش نجيب عهد المناديب: '+errText(e));
});
},true);
})();

;

/* v243: إدارة قوائم إدارة العملاء (مراحل الفرص/الحسابات، مصادر العملاء، أسباب الخسارة، القطاعات) */
(function(){
if(window.__crmLists243)return; window.__crmLists243=1;
var T={
opp_stages:{title:'حالات الصفقات',sub:'مراحل الصفقة وترتيبها، ومين منها كسبانة ومين خسرانة',extra:true},
account_stages:{title:'حالات الحسابات',sub:'مراحل الحساب وترتيبها',extra:false},
lead_sources:{title:'مصادر العملاء',sub:'من فين العميل المحتمل جالك',extra:false},
lost_reasons:{title:'أسباب الخسارة',sub:'الأسباب اللى بتتسجل لما الفرصة تخسر',extra:false},
sectors:{title:'القطاعات',sub:'قطاعات السوق اللى بتتصنف بيها',extra:false}
};
var CUR=null,ROWS=[],TOT=null,SEARCH='',FILTER='active',EDIT=null,NEW=null,BUSY=false,ERR='';
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L11987',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function humanErr(m){
var s=String(m||'');
if(/foreign key|violates|constraint/i.test(s))return window.__dbMsg(s);
if(/duplicate|unique/i.test(s))return 'الكود ده مستخدم قبل كده. غيّر الكود وجرب.';
if(/permission|42501/i.test(s))return 'مفيش صلاحية للتعديل هنا. راجع صلاحيات المستخدم.';
if(/null value|not-null/i.test(s))return 'فيه خانة مطلوبة فاضية. كمّلها وجرب.';
return s||'خطأ غير معروف';
}
function val(r,k){return r&&r[k]!=null?r[k]:null}
function box(){return document.querySelector('#screen .set > .card.sec')||document.querySelector('#screen .card.sec')}
function render(){
var host=box();if(!host)return;
var cfg=T[CUR]||{};
var list=ROWS.filter(function(r){return FILTER==='all'?true:(r.active!==false)});
var h='<div class="phead" style="margin-bottom:10px"><div><h3 style="font-size:15px">'+esc2(cfg.title||'')+'</h3><small class="mut">'+esc2(cfg.sub||'')+'</small></div>'+
'<div class="acts" style="margin:0"><button class="b p" data-clist="add" type="button">إضافة</button></div></div>'+
'<div class="bar2" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">'+
'<div class="sbox" style="flex:1;min-width:200px"><input class="ctl" id="clistQ" placeholder="ابحث بالكود أو الاسم" value="'+esc2(SEARCH)+'"></div>'+
'<div class="pills"><button class="'+(FILTER==='active'?'on':'')+'" data-clistf="active" type="button">نشط</button><button class="'+(FILTER==='all'?'on':'')+'" data-clistf="all" type="button">الكل</button></div>'+
'<button class="b g" data-clist="reload" type="button">تحديث</button></div>';
if(TOT)h+='<div class="mut" style="font-size:12px;margin-bottom:8px">الإجمالي: <b>'+esc2(TOT.count==null?'':TOT.count)+'</b> · النشط: <b>'+esc2(TOT.active==null?'':TOT.active)+'</b></div>';
if(ERR)h+='<div style="color:#dc2626;font-size:12.5px;margin-bottom:8px">'+esc2(ERR)+'</div>';
if(NEW){
h+='<div class="card" style="padding:10px;margin-bottom:10px;border:1px dashed #94a3b8"><div class="cols" style="--n:'+(cfg.extra?4:3)+';gap:8px">'+
'<div class="field2"><label>الكود *</label><input class="ctl" id="clCode" value=""></div>'+
'<div class="field2"><label>الاسم *</label><input class="ctl" id="clName" value=""></div>'+
'<div class="field2"><label>الترتيب</label><input class="ctl" id="clSort" inputmode="numeric" value="'+esc2(NEW.sort||'')+'"></div>'+
(cfg.extra?('<div class="field2"><label>النوع</label><div style="display:flex;gap:12px;align-items:center;padding-top:6px"><label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="clWon" '+(NEW.won?'checked':'')+'> كسبانة</label><label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="clLost" '+(NEW.lost?'checked':'')+'> خسرانة</label></div></div>'):'')+
'</div><div style="margin-top:8px;display:flex;gap:8px"><button class="b p" data-clist="saveNew" type="button">حفظ</button><button class="b g" data-clist="cancelNew" type="button">إلغاء</button></div>'+
'<div id="clErr" style="color:#dc2626;font-size:12.5px;margin-top:6px"></div></div>';
}
if(!list.length){
h+='<div class="mut" style="text-align:center;padding:24px">'+(SEARCH?('مفيش نتائج لـ«'+esc2(SEARCH)+'». جرّب كلمة تانية أو اضغط «الكل».'):'مفيش صفوف هنا لسه. اضغط «إضافة» وأول صف هيظهر فى الجدول.')+'</div>';
h+=(window.__v1102sections?window.__v1102sections(ROWS,TOT):'');
  host.innerHTML=h;bind();return;
}
h+='<div class="tw"><table style="width:100%"><thead><tr><th>الكود</th><th>الاسم</th><th style="width:90px">الترتيب</th>'+(cfg.extra?'<th style="width:170px">النوع</th>':'')+'<th style="width:110px">الحالة</th><th style="width:190px"></th></tr></thead><tbody>';
list.forEach(function(r){
var id=String(r.id==null?'':r.id);
if(EDIT&&EDIT===id){
h+='<tr><td><input class="ctl" data-cle="code" value="'+esc2(val(r,'code'))+'"></td>'+
'<td><input class="ctl" data-cle="name" value="'+esc2(val(r,'name'))+'"></td>'+
'<td><input class="ctl" data-cle="sort" inputmode="numeric" value="'+esc2(val(r,'sortOrder'))+'"></td>'+
(cfg.extra?('<td><div style="display:flex;flex-direction:column;gap:4px"><label style="display:flex;gap:6px;align-items:center;margin:0;white-space:nowrap"><input type="checkbox" data-cle="won" '+(val(r,'isWon')?'checked':'')+'> كسبانة</label><label style="display:flex;gap:6px;align-items:center;margin:0;white-space:nowrap"><input type="checkbox" data-cle="lost" '+(val(r,'isLost')?'checked':'')+'> خسرانة</label></div></td>'):'')+
'<td><span class="tag2 '+(r.active===false?'':'green')+'">'+(r.active===false?'موقوف':'نشط')+'</span></td>'+
'<td><button class="b p" data-clist="save" data-id="'+esc2(id)+'" type="button">حفظ</button> <button class="b g" data-clist="cancel" type="button">إلغاء</button></td></tr>';
} else {
h+='<tr><td dir="ltr">'+esc2(val(r,'code')||'')+'</td><td>'+esc2(val(r,'name')||'')+'</td><td dir="ltr">'+esc2(val(r,'sortOrder')==null?'':val(r,'sortOrder'))+'</td>'+
(cfg.extra?('<td>'+(val(r,'isWon')?'<span class="tag2 green">كسبانة</span> ':'')+(val(r,'isLost')?'<span class="tag2" style="background:#fee2e2;color:#b91c1c">خسرانة</span>':'')+((val(r,'isWon')||val(r,'isLost'))?'':'<span class="mut">عادية</span>')+'</td>'):'')+
'<td><span class="tag2 '+(r.active===false?'':'green')+'">'+(r.active===false?'موقوف':'نشط')+'</span></td>'+
'<td><button class="b g" data-clist="edit" data-id="'+esc2(id)+'" type="button">تعديل</button> '+
(r.active===false?('<button class="b g" data-clist="activate" data-id="'+esc2(id)+'" type="button">تفعيل</button>'):('<button class="b g" data-clist="stop" data-id="'+esc2(id)+'" type="button">إيقاف</button>'))+'</td></tr>';
}
});
h+='</tbody></table></div>';
host.innerHTML=h;bind();
}
function findRow(id){for(var i=0;i<ROWS.length;i++){if(String(ROWS[i].id)===String(id))return ROWS[i]}return null}
function load(){
if(!CUR)return;
ERR='';
var host=box();
if(host&&!ROWS.length)host.innerHTML='<div class="mut">بيتم التحميل…</div>';
call('rpc_crm_'+CUR+'_list',{p_search:SEARCH||null,p_page:1,p_size:100}).then(function(r){
ROWS=rowsOf(r);TOT=(r&&r.totals)||null;render();
}).catch(function(e){
ERR='تعذّر تحميل «'+(T[CUR]||{}).title+'»: '+humanErr(errText(e));ROWS=[];render();
});
}
function saveOne(id,obj){
var args={p_id:id||null,p_code:obj.code,p_name:obj.name,p_sort_order:obj.sort};
if(T[CUR].extra){args.p_is_won=!!obj.won;args.p_is_lost=!!obj.lost}
args.p_active=(obj.active==null?true:!!obj.active);
return call('rpc_crm_'+CUR+'_save',args);
}
function bind(){
var q=document.getElementById('clistQ');
if(q){q.addEventListener('input',function(){SEARCH=String(q.value||'').trim();clearTimeout(q.__t);q.__t=setTimeout(function(){load()},350)})}
}
function readEdit(){
var g=function(k){var e=document.querySelector('[data-cle="'+k+'"]');return e?e:null};
var code=g('code'),name=g('name'),sort=g('sort'),won=g('won'),lost=g('lost');
return {code:code?String(code.value||'').trim():'',name:name?String(name.value||'').trim():'',sort:sort?Number(String(sort.value||'').replace(/[^\d\-]/g,''))||0:0,won:won?!!won.checked:false,lost:lost?!!lost.checked:false};
}
function after(msg){say(msg);EDIT=null;NEW=null;load()}

document.addEventListener('click',function(ev){
if(route()!=='crm-settings')return;
var b=ev.target.closest&&ev.target.closest('[data-crm]');
if(!b)return;
var name=b.getAttribute('data-crm');
var key=null;
Object.keys(T).forEach(function(k){if(T[k].title===name)key=k});
if(!key)return;
ev.preventDefault();ev.stopPropagation();
CUR=key;ROWS=[];TOT=null;SEARCH='';FILTER='active';EDIT=null;NEW=null;ERR='';
document.querySelectorAll('[data-crm]').forEach(function(x){x.classList.toggle('on',x===b)});
var host=box();
if(host)host.innerHTML='<div class="mut">بيتم التحميل…</div>';
load();
},true);

document.addEventListener('click',function(ev){
if(route()!=='crm-settings'||!CUR)return;
var t=ev.target;
var f=t.closest&&t.closest('[data-clistf]');
if(f){ev.preventDefault();ev.stopPropagation();FILTER=f.getAttribute('data-clistf');render();return}
var a=t.closest&&t.closest('[data-clist]');
if(!a)return;
var act=a.getAttribute('data-clist'),id=a.getAttribute('data-id');
ev.preventDefault();ev.stopPropagation();
if(act==='reload'){ROWS=[];load();return}
if(act==='add'){NEW={sort:(ROWS.length?(function(){var m=0;for(var i=0;i<ROWS.length;i++){var v=Number(ROWS[i].sortOrder||0);if(v>m)m=v}return m})()+1:1)};EDIT=null;render();var c=document.getElementById('clCode');if(c)c.focus();return}
if(act==='cancelNew'){NEW=null;render();return}
if(act==='cancel'){EDIT=null;render();return}
if(act==='edit'){EDIT=id;NEW=null;render();return}
if(act==='saveNew'){
var o={code:'',name:'',sort:0,won:false,lost:false};
var ce=document.getElementById('clCode'),ne=document.getElementById('clName'),se=document.getElementById('clSort');
o.code=ce?String(ce.value||'').trim():'';o.name=ne?String(ne.value||'').trim():'';o.sort=se?(Number(String(se.value||'').replace(/[^\d\-]/g,''))||0):0;
var we=document.getElementById('clWon'),le=document.getElementById('clLost');
o.won=we?!!we.checked:false;o.lost=le?!!le.checked:false;
var errEl=document.getElementById('clErr');
if(!o.code){if(errEl)errEl.textContent='اكتب الكود';return}
if(!o.name){if(errEl)errEl.textContent='اكتب الاسم';return}
if(o.won&&o.lost){if(errEl)errEl.textContent='المرحلة متبقاش كسبانة وخسرانة فى نفس الوقت';return}
a.disabled=true;
saveOne(null,o).then(function(){after('اتضاف «'+o.name+'»')}).catch(function(e){a.disabled=false;if(errEl)errEl.textContent=humanErr(errText(e))});
return;
}
if(act==='save'){
var o2=readEdit();
if(!o2.code||!o2.name){say('الكود والاسم مطلوبين');return}
if(o2.won&&o2.lost){say('المرحلة متبقاش كسبانة وخسرانة فى نفس الوقت');return}
a.disabled=true;
saveOne(id,o2).then(function(){after('اتحفظ «'+o2.name+'»')}).catch(function(e){a.disabled=false;say(humanErr(errText(e)))});
return;
}
if(act==='stop'){
window.__cfm('إيقاف الصف ده؟ الصف بيفضل فى القاعدة لكن مابيظهرش فى الاختيارات.',function(){
a.disabled=true;
call('rpc_crm_'+CUR+'_delete',{p_id:id}).then(function(){after('اتوقف الصف')}).catch(function(e){a.disabled=false;say(humanErr(errText(e)))});
});
return;
}
if(act==='activate'){
var r=findRow(id);if(!r){say('الصف مش موجود، حدّث');return}
a.disabled=true;
saveOne(id,{code:val(r,'code'),name:val(r,'name'),sort:Number(val(r,'sortOrder')||0),won:!!val(r,'isWon'),lost:!!val(r,'isLost'),active:true})
.then(function(){after('اتفعّل الصف')}).catch(function(e){a.disabled=false;say(humanErr(errText(e)))});
return;
}
},true);
})();

;

/* v245: الفاتورة الإلكترونية (زاتكا) - تخزين بيانات بس. التوجل من settings.eta_enabled،
   والحقول فى شاشة الفاتورة تظهر بس لما etaEnabled=true. مفيش أى ربط بـAPI المصلحة. */
(function(){
if(window.__eta245)return; window.__eta245=1;
function etaDate(v){
if(!v)return '';
try{
var d=new Date(String(v));
if(isNaN(d.getTime()))return String(v).slice(0,10);
var f=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'});
var parts=f.formatToParts(d);var g={};parts.forEach(function(p){g[p.type]=p.value});
return g.year+'-'+g.month+'-'+g.day;
}catch(e){return String(v).slice(0,10)}
}
var LAST=null,OPEN=false,BUSY=false;
var ST=['غير مرسل','مرسل','مقبول','مرفوض'];
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m,err){try{ if(typeof banner==='function'&&err){banner(m,'err');return} }catch(e){try{window.__swallow&&window.__swallow('L12163',e)}catch(_){}}
try{if(typeof toast==='function')toast(m)}catch(e){try{window.__swallow&&window.__swallow('L12164',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}

/* نجيب رد الفاتورة بنفسنا (قراءة بس) بدل الاعتماد على اعتراض الدالة */
async function fetchInvoice(){
var id=window.__docId||'';
if(!id){try{var lst=await call('rpc_invoices_list',{p_search:window.__docNo||null,p_page:1,p_size:1});var rows=(lst&&lst.rows)||[];if(rows[0])id=rows[0].id}catch(e){try{window.__swallow&&window.__swallow('L12171',e)}catch(_){}}}
if(!id)return null;
try{var res=await call('rpc_get_invoice_details',{p_invoice_id:id});LAST={res:res||{},id:id};return LAST}catch(e){return null}
}

/* ---------- ١) توجل الإعدادات ---------- */
async function readEta(){
try{var st=await SB.table('settings','select=key,value&key=eq.eta_enabled&limit=1');
return !!(st&&st[0]&&(String(st[0].value)==='true'||String(st[0].value)==='1'))}catch(e){return false}
}
function etaCard(){
if(document.getElementById('etaCard'))return;
var host=document.querySelector('#screen');
if(!host)return;
var card=document.createElement('div');
card.id='etaCard';card.className='card sec';card.style.marginBottom='14px';
card.innerHTML='<div class="top"><h4>الفاتورة الإلكترونية</h4></div>'+
'<div class="cols" style="--n:2"><div class="field2"><label>الفاتورة الإلكترونية</label>'+
'<select class="ctl" id="etaEnabledSel"><option value="false">لا</option><option value="true">نعم</option></select>'+
'<span class="mut" style="display:block;font-size:11px;margin-top:5px;line-height:1.5">لو مفعّل، تقدر تسجل رقم UUID والـQR اللى طلعوا من بوابة مصلحة الضرائب على الفاتورة.</span></div></div>'+
'<div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="b p" id="etaSave" type="button">حفظ</button></div>'+
'<div id="etaMsg" class="mut" style="font-size:12px;margin-top:8px"></div>';
var last=null;host.querySelectorAll('.card.sec').forEach(function(x){if(x!==card)last=x});
if(last&&last.parentNode)last.parentNode.insertBefore(card,last.nextSibling);else host.appendChild(card);
readEta().then(function(on){var s=document.getElementById('etaEnabledSel');if(s)s.value=on?'true':'false'});
var b=document.getElementById('etaSave');
if(b)b.addEventListener('click',async function(){
if(BUSY)return;BUSY=true;b.disabled=true;
var s=document.getElementById('etaEnabledSel');
var want=s&&String(s.value)==='true'?'true':'false';
var msg=document.getElementById('etaMsg');
try{
await call('rpc_set_setting',{p_key:'eta_enabled',p_value:want});
var now=await readEta();
if(String(now)!==String(want==='true')){if(msg)msg.textContent='الحفظ لم يتأكد من الداتابيز (القيمة دلوقتى: '+(now?'نعم':'لا')+')';}
else if(msg)msg.textContent='اتحفظ واتأكد بالقراءة: eta_enabled = '+(want==='true'?'نعم':'لا');
}catch(e){if(msg)msg.textContent='الحفظ فشل: '+errText(e)}
finally{BUSY=false;b.disabled=false}
});
}

/* ---------- ٢) حقول الفاتورة ---------- */
async function renderCard(){
var host=document.querySelector('#screen');
if(!host)return;
/* v1487: فشل تحميل الفاتورة ميوقفش رسم الكارت */
 try{ await fetchInvoice(); }catch(e){try{window.__swallow&&window.__swallow('L1487rc',e)}catch(_){}}
var old=document.getElementById('etaInvCard');
var res=(LAST&&LAST.res)||{};
if(!res||res.etaEnabled!==true){if(old&&old.parentNode)old.parentNode.removeChild(old);return}
if(old)return;
var inv=res.invoice||{};
var id=(LAST&&LAST.id)||inv.id||window.__docId||'';
var card=document.createElement('div');
card.id='etaInvCard';card.className='card sec';card.style.marginBottom='14px';
card.innerHTML='<div class="top"><h4>بيانات الفاتورة الإلكترونية</h4><small class="mut">تسجيل يدوى من بوابة مصلحة الضرائب. مفيش إرسال تلقائى.</small></div>'+
'<div class="cols" style="--n:2">'+
'<div class="field2"><label>رقم UUID</label><input class="ctl" id="etaUuid" dir="ltr" value="'+esc2(inv.eta_uuid /* عقد مختلط — الاحتياطى مقصود */ ||inv.etaUuid||'')+'"></div>'+
'<div class="field2"><label>الحالة</label><select class="ctl" id="etaStatus">'+ST.map(function(x){var cur=String(inv.eta_status /* عقد مختلط — الاحتياطى مقصود */ ||inv.etaStatus||'غير مرسل');return '<option value="'+x+'"'+(x===cur?' selected':'')+'>'+x+'</option>'}).join('')+'</select></div>'+
'<div class="field2"><label>تاريخ الإرسال</label><input class="ctl" id="etaAt" type="date" dir="ltr" value="'+esc2(etaDate(inv.eta_submitted_at /* عقد مختلط — الاحتياطى مقصود */ ||inv.etaSubmittedAt))+'"><span class="mut" style="display:block;font-size:11px;margin-top:4px">لو سبت التاريخ فاضى، بيتسجل وقت الحفظ. الحالة هى اللى بتقول الفاتورة اتبعتت ولا لأ.</span></div>'+
'<div class="field2"><label>QR</label><textarea class="ctl" id="etaQr" rows="3" dir="ltr" placeholder="الصق نص QR هنا">'+esc2(inv.eta_qr /* عقد مختلط — الاحتياطى مقصود */ ||inv.etaQr||'')+'</textarea>'+
'<span id="etaQrPrev" style="display:block;margin-top:6px"></span></div>'+
'</div><div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="b p" id="etaInvSave" type="button">حفظ بيانات الفاتورة الإلكترونية</button></div>'+
'<div id="etaInvMsg" class="mut" style="font-size:12px;margin-top:8px"></div>';
var last=null;host.querySelectorAll('.card.sec').forEach(function(x){if(x!==card)last=x});
if(last&&last.parentNode)last.parentNode.insertBefore(card,last.nextSibling);else host.appendChild(card);
function paintQrPrev(){
var t=document.getElementById('etaQr'),h=document.getElementById('etaQrPrev');
if(!t||!h)return;
var v=String(t.value||'').trim();
if(/^data:image\//i.test(v)){h.innerHTML='<img src="'+esc2(v)+'" alt="QR" style="max-width:140px;max-height:140px;width:auto;height:auto;image-rendering:pixelated;border:1px solid #e2e8f0;border-radius:6px">';}
else{h.innerHTML='';}
}
var _q=document.getElementById('etaQr');
if(_q)_q.addEventListener('input',paintQrPrev);
paintQrPrev();
var b=document.getElementById('etaInvSave');
if(b)b.addEventListener('click',async function(){
if(BUSY)return;BUSY=true;b.disabled=true;
var g=function(x){var e=document.getElementById(x);return e?String(e.value||'').trim():''};
var uuid=g('etaUuid'),qr=g('etaQr'),st=g('etaStatus')||'غير مرسل',at=window.__dtVal(document.getElementById('etaAt'));
var msg=document.getElementById('etaInvMsg');
if(at&&!/^\d{4}-\d{2}-\d{2}$/.test(at)){if(msg)msg.textContent='تاريخ الإرسال لازم يكون بالشكل YYYY-MM-DD';BUSY=false;b.disabled=false;return}
if(!id){if(msg)msg.textContent='مفيش رقم فاتورة، جدد الصفحة';BUSY=false;b.disabled=false;return}
try{
await call('rpc_eta_invoice_update',{p_doc_table:'invoices',p_doc_id:id,p_uuid:uuid||null,p_qr:qr||null,p_status:st,p_submitted_at:at?at+'T00:00:00'+cairoOffset(at):null});
if(msg)msg.textContent='اتحفظت بيانات الفاتورة الإلكترونية.';
}catch(e){
var m=String(errText(e));
var off=/eta_enabled|مقفول|disabled|معطل/i.test(m);
if(msg)msg.textContent=off?('الفاتورة الإلكترونية مقفولة — فعّل الإعداد «eta_enabled» الأول.'):('الحفظ فشل: '+m);
}
finally{BUSY=false;b.disabled=false}
});
}

var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__eta245o){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r==='configuration'||r==='fin-settings'){setTimeout(etaCard,300);setTimeout(etaCard,1200)}
if(r==='invoice-view'){LAST=null;[600,1600,2800].forEach(function(t){setTimeout(function(){try{renderCard()}catch(e){try{window.__swallow&&window.__swallow('L12271',e)}catch(_){}}},t)})}
else{LAST=null;var _oc=document.getElementById('etaInvCard');if(_oc&&_oc.parentNode)_oc.parentNode.removeChild(_oc)}
return ret;
};
window.openRoute.__eta245o=1;
}
})();

;

/* v246: تحميل مندوب (rpc_rep_load_create) + إخفاء كتلة القائمة القديمة فى تاب المناديب بس.
   الكتلة القديمة مش بتتشال من الكود: هى المصدر الوحيد لإنشاء عهدة موظف، فبتفضل ظاهرة فى تاب الموظفين. */
(function(){
if(window.__repLoad246)return; window.__repLoad246=1;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L12286',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function n0(v){var n=Number(String(v==null?'':v).replace(/[^\d.\-]/g,''));return isFinite(n)?n:0}
function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function repTabOn(){return !!document.querySelector('[data-cstab="rep"].on')}

/* إخفاء/إرجاع كتلة القائمة القديمة حسب التاب */
function applyTab(){
if(route()!=='custody-settle')return;
var sc=document.getElementById('screen');if(!sc)return;
var rep=repTabOn();
var keep=[];
var body=document.getElementById('csBody');
[].slice.call(sc.children).forEach(function(ch){
var isMine=(body&&ch.contains(body))||ch.querySelector&&(ch.querySelector('#csNote')||ch.querySelector('#csStats'));
var h2=ch.querySelector&&ch.querySelector('h2');
var isHead=h2&&(h2.textContent||'').trim()==='تسوية العهد';
if(isMine||isHead)keep.push(ch);
});
[].slice.call(sc.children).forEach(function(ch){
if(keep.indexOf(ch)>=0){ch.style.display='';return}
ch.style.display=rep?'none':'';
});
var g=document.getElementById('csGuide');
if(g)g.textContent=rep?'لتحميل بضاعة على مندوب جديد، استخدم «تحميل مندوب» فوق. القائمة القديمة تحت خاصة بعهد الموظفين.':'لإنشاء عهدة موظف جديدة، استخدم زر «تسوية جديدة» فى القائمة القديمة تحت. الشاشة دى للعرض والتسوية.';
}

/* نافذة تحميل مندوب */
async function openLoad(){
if(!repTabOn()){say('التحميل للمناديب بس. افتح تاب «عهد المناديب».');return}
var reps=[],whs=[];
try{var r=await call('rpc_rep_custody_list',{p_rep_id:null,p_search:null,p_page:1,p_size:200});
var rows=rowsOf(r);var seen={};
rows.forEach(function(x){var id=x.repId;if(!id||seen[id])return;seen[id]=1;reps.push({id:id,name:x.repName||id})});
}catch(e){say('مقدرناش نجيب المناديب: '+errText(e));return}
try{var w=await call('rpc_warehouses_select_list',{});whs=rowsOf(w).map(function(x){return {id:x.id,name:x.name||x.code||x.id}})}catch(e){whs=[]}
var lines=[{code:'',qty:'',cost:'',price:''}];
function rowsHtml(){
return lines.map(function(l,i){
return '<tr><td><input class="ctl" data-rl="code" data-i="'+i+'" dir="ltr" value="'+esc2(l.code)+'" placeholder="كود الصنف"></td>'+
'<td><input class="ctl" data-rl="qty" data-i="'+i+'" inputmode="decimal" value="'+esc2(l.qty)+'" placeholder="0" style="max-width:90px"></td>'+
'<td><input class="ctl" data-rl="cost" data-i="'+i+'" inputmode="decimal" value="'+esc2(l.cost)+'" placeholder="اختيارى" style="max-width:100px"></td>'+
'<td><input class="ctl" data-rl="price" data-i="'+i+'" inputmode="decimal" value="'+esc2(l.price)+'" placeholder="اختيارى" style="max-width:100px"></td></tr>';
}).join('');
}
var body='<div class="cols" style="--n:2">'+
'<div class="field2"><label>المندوب *</label><select class="ctl" id="rlRep">'+(reps.length?reps.map(function(x){return '<option value="'+esc2(x.id)+'">'+esc2(x.name)+'</option>'}).join(''):'<option value="">مفيش مناديب ليهم عهد</option>')+'</select></div>'+
'<div class="field2"><label>المخزن *</label><select class="ctl" id="rlWh">'+(whs.length?whs.map(function(x){return '<option value="'+esc2(x.id)+'">'+esc2(x.name)+'</option>'}).join(''):'<option value="">مفيش مخازن</option>')+'</select></div>'+
'<div class="field2"><label>تاريخ التحميل</label><input class="ctl" id="rlDate" type="date" dir="ltr" value="'+today()+'"></div>'+
'<div class="field2"><label>ملاحظات</label><input class="ctl" id="rlNotes" placeholder="اختيارى"></div></div>'+
'<div class="tw" style="margin-top:10px"><table style="width:100%"><thead><tr><th>كود الصنف</th><th>الكمية</th><th>تكلفة الوحدة</th><th>سعر البيع</th></tr></thead><tbody id="rlLines">'+rowsHtml()+'</tbody></table></div>'+
'<div style="margin-top:8px"><button type="button" class="b g" id="rlAdd">أضف سطر</button><span class="mut" style="font-size:11.5px;margin-inline-start:8px">التكلفة والسعر اختياريين، لو سبتهم فاضيين بيتاخدوا من الصنف</span></div>'+
'<div id="rlErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
try{modal('تحميل مندوب',body,'تحميل')}catch(e){say('مقدرناش نفتح النافذة');return}
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('input',function(ev){
var t=ev.target;if(!t||!t.getAttribute)return;
var f=t.getAttribute('data-rl');if(!f)return;
var i=Number(t.getAttribute('data-i'));if(lines[i])lines[i][f]=t.value;
},true);
ov.addEventListener('click',function(ev){
var add=ev.target.closest&&ev.target.closest('#rlAdd');
if(add){ev.preventDefault();ev.stopPropagation();lines.push({code:'',qty:'',cost:'',price:''});var tb=document.getElementById('rlLines');if(tb)tb.innerHTML=rowsHtml();return}
var b=ev.target.closest&&ev.target.closest('[data-ok]');
if(!b)return;
ev.preventDefault();ev.stopPropagation();
var g=function(x){var e=document.getElementById(x);return e?String(e.value||'').trim():''};
var err=document.getElementById('rlErr');
var rep=g('rlRep'),wh=g('rlWh'),d=window.__dtVal(document.getElementById('rlDate')),notes=g('rlNotes');
if(!rep){if(err)err.textContent='مفيش مندوب مختار. لازم مندوب ليه عهدة مسجلة عشان يظهر هنا.';return}
if(!wh){if(err)err.textContent='مفيش مخزن مختار';return}
if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){if(err)err.textContent='تاريخ التحميل لازم يكون بالشكل YYYY-MM-DD';return}
var out=[];
for(var i=0;i<lines.length;i++){
var c=String(lines[i].code||'').trim(),q=n0(lines[i].qty);
if(!c&&!q)continue;
if(!c){if(err)err.textContent='فيه سطر من غير كود صنف';return}
if(q<=0){if(err)err.textContent='الكمية لازم تكون أكبر من صفر';return}
var o={variant_code:c,qty:q};
if(n0(lines[i].cost)>0)o.unit_cost=n0(lines[i].cost);
if(n0(lines[i].price)>0)o.unit_price=n0(lines[i].price);
out.push(o);
}
if(!out.length){if(err)err.textContent='ضيف سطر واحد على الأقل بكود وكمية';return}
b.disabled=true;
call('rpc_rep_load_create',{p_rep_id:rep,p_warehouse_id:wh,p_lines:out,p_load_date:d,p_notes:notes||null})
.then(function(r){
try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L12375',e)}catch(_){}}
var rr=(Array.isArray(r)?r[0]:r)||{};
say('اتسجل التحميل'+(rr.loadNo?(' · رقم '+rr.loadNo):'')+(rr.totalQty!=null?(' · كمية '+rr.totalQty):''));
setTimeout(function(){try{var btn=document.getElementById('csReload');if(btn)btn.click()}catch(e){try{window.__swallow&&window.__swallow('L12378',e)}catch(_){}}},200);
}).catch(function(e){b.disabled=false;if(err)err.textContent='مقدرناش نسجل التحميل: '+errText(e)});
},true);
}

window.addEventListener('click',function(ev){
if(route()!=='custody-settle')return;
var t=ev.target;if(!t||!t.closest)return;
if(t.closest('#csLoad')){ev.preventDefault();ev.stopPropagation();openLoad();return}
},true);

/* التاب + الشيل بيتعاد رسمهم، فبنعيد التطبيق كل شوية */
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__rl246){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r==='custody-settle'){[200,700,1400,2400].forEach(function(x){setTimeout(function(){try{applyTab()}catch(e){try{window.__swallow&&window.__swallow('L12394',e)}catch(_){}}},x)})}
return ret;
};
window.openRoute.__rl246=1;
}
setInterval(function(){try{applyTab()}catch(e){try{window.__swallow&&window.__swallow('L12399',e)}catch(_){}}},900);
})();

;

/* v248: طباعة فاتورة المبيعات - زرار طباعة + @media print + الإجماليات من سطور المستند + QR لو موجود */
(function(){
if(window.__ivPrint248)return; window.__ivPrint248=1;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function n0(v){var n=Number(String(v==null?'':v).replace(/[^\d.\-]/g,''));return isFinite(n)?n:0}
function money(v){return Number(n0(v)).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function pick(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]]!=null&&o[ks[i]]!=='')return o[ks[i]]}return null}
function dtTxt(v){
if(!v)return 'لم يُسجَّل';
try{
var d=new Date(String(v));
if(isNaN(d.getTime()))return String(v).slice(0,10);
var f=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'});
var p=f.formatToParts(d);var g={};p.forEach(function(x){g[x.type]=x.value});
return g.day+'/'+g.month+'/'+g.year;
}catch(e){return String(v).slice(0,10)}
}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال'));return SB.rpc(n,a||{})}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L12422',e)}catch(_){}}}
function ensureStyle(){
if(document.getElementById('ivPrintCss'))return;
var st=document.createElement('style');
st.id='ivPrintCss';
st.textContent='@media print{body>*:not(#ivPrintArea){display:none !important}#ivPrintArea{display:block !important;padding:0;background:#fff}'+
'#ivPrintArea table{width:100%;border-collapse:collapse;font-size:12px}#ivPrintArea th,#ivPrintArea td{border:1px solid #cbd5e1;padding:6px 8px;text-align:right}'+
'#ivPrintArea .qrbox{border:1px dashed #94a3b8;padding:8px;margin-top:10px;font-family:monospace;direction:ltr;font-size:10px;word-break:break-all;text-align:left}'+
'#ivPrintArea h2{font-size:17px;margin:0 0 6px}'+
'@media print{@page{margin:12mm}html,body{background:#fff !important;height:auto !important;min-height:0 !important}'+
'#ivPrintArea{background:#fff !important;border:0 !important;height:auto !important;min-height:0 !important;box-shadow:none !important}'+
'#ivPrintArea *{box-shadow:none !important}}';
document.head.appendChild(st);
}
async function build(){
var id=window.__docId||'';
if(!id){try{var lst=await call('rpc_invoices_list',{p_search:window.__docNo||null,p_page:1,p_size:1});var rows=(lst&&lst.rows)||[];if(rows[0])id=rows[0].id}catch(e){try{window.__swallow&&window.__swallow('L12438',e)}catch(_){}}}
if(!id)return null;
try{return await call('rpc_get_invoice_details',{p_invoice_id:id})}catch(e){return null}
}
function htmlOf(res){
var inv=(res&&res.invoice)||{};
var items=(res&&(res.items||[]))||[];
if(items&&items.rows)items=items.rows;
var no=pick(inv,['invoice_number'])||'لم يُسجَّل';
var cust=pick(inv,['customer_name'])||'لم يُسجَّل';
var date=pick(inv,['invoice_date']);
var due=pick(inv,['due_date']);
var cur=pick(inv,['currency_code'])||'ج.م';
var rowsHtml=items.map(function(it,i){
var q=n0(pick(it,['qty']));
var p=n0(pick(it,['unitPrice','unit_price']));
var lt=pick(it,['lineTotal','line_total']);
var amt=(lt!=null?n0(lt):q*p);
return '<tr><td>'+(i+1)+'</td><td>'+esc2(pick(it,['productName','name'])||'لم يُسجَّل')+'</td><td>'+esc2(pick(it,['uom'])||'لم يُسجَّل')+'</td>'+
'<td dir="ltr">'+(q||'0')+'</td><td dir="ltr">'+money(p)+'</td><td dir="ltr"><b>'+money(amt)+'</b></td></tr>';
}).join('');
var total=0;
items.forEach(function(it){var lt=pick(it,['lineTotal','line_total']);total+=(lt!=null?n0(lt):n0(pick(it,['qty']))*n0(pick(it,['unitPrice','unit_price'])))});
var qr=pick(inv,['eta_qr','etaQr']);
var h='<div style="direction:rtl;font-family:Tahoma,Arial,sans-serif;color:#0f172a">'+
'<h2>فاتورة مبيعات رقم '+esc2(no)+'</h2>'+
'<div style="display:flex;gap:18px;flex-wrap:wrap;font-size:12.5px;margin-bottom:10px">'+
'<span>العميل: <b>'+esc2(cust)+'</b></span><span>تاريخ القيد: <b>'+dtTxt(date)+'</b></span>'+
'<span>تاريخ الاستحقاق: <b>'+dtTxt(due)+'</b></span><span>العملة: <b>'+esc2(cur)+'</b></span></div>'+
'<table><thead><tr><th>#</th><th>الصنف</th><th>الوحدة</th><th>الكمية</th><th>السعر</th><th>المبلغ</th></tr></thead><tbody>'+
(rowsHtml||'<tr><td colspan="6">لا توجد بنود</td></tr>')+'</tbody></table>'+
'<div style="margin-top:10px;font-size:13px"><div>عدد السطور: <b>'+items.length+'</b></div>'+
'<div>الإجمالي: <b dir="ltr">'+money(total)+'</b> '+esc2(cur)+'</div>'+
'<div class="mut" style="font-size:11px;color:#64748b">بدون ضريبة (مفيش ضريبة محسوبة على الفاتورة).</div></div>';
if(qr){
var qs=String(qr).trim();
if(/^data:image\//i.test(qs)){
h+='<div class="qrbox" style="text-align:center"><div style="font-size:11px;color:#334155;margin-bottom:2px">QR الفاتورة الإلكترونية</div><img src="'+esc2(qs)+'" alt="QR" style="display:block;margin:8px auto 0;max-width:140px;max-height:140px;width:auto;height:auto;image-rendering:pixelated"></div>';
}else{
h+='<div class="qrbox"><div style="font-size:11px;color:#334155;margin-bottom:4px">QR الفاتورة الإلكترونية (نص مسجل من بوابة المصلحة، مش صورة)</div>'+esc2(qs)+'</div>';
}
}
h+='</div>';
return h;
}
async function doPrint(){
ensureStyle();
/* v1487: فشل بناء بيانات الطباعة بيقول للمستخدم بدل ما يرمى */
 var res=null;try{ res=await build(); }catch(e){try{window.__swallow&&window.__swallow('L1487print',e)}catch(_){}}
if(!res){say('مقدرناش نجيب بيانات الفاتورة للطباعة');return}
var old=document.getElementById('ivPrintArea');if(old&&old.parentNode)old.parentNode.removeChild(old);
var area=document.createElement('div');
area.id='ivPrintArea';
area.style.display='none';
area.innerHTML=htmlOf(res);
document.body.appendChild(area);
try{window.print()}catch(e){try{window.__swallow&&window.__swallow('L12493',e)}catch(_){}}
setTimeout(function(){area.style.display='none'},1500);
}
function qrImgCss(){
if(document.getElementById('qrImgCss'))return;
var st=document.createElement('style');st.id='qrImgCss';
st.textContent='#etaInvCard img[alt="QR"],#ivPrintArea img[alt="QR"]{max-width:140px;max-height:140px;width:auto;height:auto;image-rendering:pixelated}';
document.head.appendChild(st);
}
function addBtn(){
qrImgCss();
if(route()!=='invoice-view')return;
if(document.getElementById('ivPrintBtn'))return;
var acts=document.querySelector('#screen .phead .acts');
if(!acts)return;
var b=document.createElement('button');
b.type='button';b.className='b';b.id='ivPrintBtn';b.textContent='طباعة';
b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();doPrint()});
acts.insertBefore(b,acts.firstChild);
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__ivp248){
window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='invoice-view'){[400,1200,2400].forEach(function(t){setTimeout(addBtn,t)})}return ret};
window.openRoute.__ivp248=1;
}
setInterval(function(){try{addBtn()}catch(e){try{window.__swallow&&window.__swallow('L12518',e)}catch(_){}}},1200);
})();

;

/* v251: كارت رابح/خاسر فى مسار المبيعات - العد بالربط على crm_opp_stages.name
   (status فى crm_opportunities FK على اسم المرحلة، فمينفعش نقرا is_won من صف الفرصة) */
(function(){
if(window.__crmWin251)return; window.__crmWin251=1;
var STAGES=null,OPPS=null,ERR='',TOT=null;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function norm(s){return String(s==null?'':s).replace(/\s+/g,' ').trim()}
function box(){return document.getElementById('crmWinCard')}
function ensure(){
if(route()!=='sales-path')return;
var host=document.querySelector('#screen');
if(!host)return;
if(document.getElementById('crmWinCard')){paint();return}
var card=document.createElement('div');
card.id='crmWinCard';card.className='card sec';card.style.marginBottom='12px';
card.innerHTML='<div class="top"><h4>نتيجة الفرص</h4><small class="mut">العد بالمرحلة: الفرصة بتتحسب رابحة أو خاسرة حسب مرحلة الصفقة المرتبطة بيها</small></div>'+
'<div id="crmWinStats" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><span class="mut">بيتم التحميل…</span></div>'+
'<div id="crmWinErr" style="color:#dc2626;font-size:12.5px;margin-top:6px"></div>';
var anchor=null;
host.querySelectorAll('.card.sec').forEach(function(c){if(anchor)return;var h=c.querySelector('h4');if(h&&norm(h.textContent)==='الفرص')anchor=c});
if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(card,anchor);else host.appendChild(card);
load();
}
function stat(label,val,color){
return '<div class="card" style="padding:10px 14px;min-width:120px;border-inline-start:4px solid '+color+'"><div class="mut" style="font-size:11px">'+label+'</div>'+
'<div style="font-weight:700;font-size:18px;margin-top:2px">'+val+'</div></div>';
}
function paint(){
var b=document.getElementById('crmWinStats');
if(!b)return;
var e=document.getElementById('crmWinErr');
if(ERR){if(e)e.textContent=ERR;b.innerHTML='';return}
if(e)e.textContent='';
if(!STAGES||!OPPS){b.innerHTML='<span class="mut">بيتم التحميل…</span>';return}
var won={},lost={},names={};
STAGES.forEach(function(s){
var n=norm(s.name);
if(!n)return;
names[n]=1;
if(s.isWon)won[n]=1;
if(s.isLost)lost[n]=1;
});
var w=0,l=0,o=0,unknown=0;
OPPS.forEach(function(op){
var st=norm(op.status);
if(!st){unknown++;return}
if(won[st]){w++;return}
if(lost[st]){l++;return}
if(names[st]){o++;return}
unknown++;
});
var h=stat('رابح',String(w),'#15803d')+stat('خاسر',String(l),'#b91c1c')+stat('مفتوح',String(o),'#2563eb');
if(unknown)h+=stat('مرحلة غير معروفة',String(unknown),'#b45309');
if(TOT&&TOT>OPPS.length)h+='<div class="mut" style="font-size:11.5px;align-self:center">العد على '+OPPS.length+' فرصة من '+TOT+' (القايمة مش كاملة)</div>';
b.innerHTML=h;
}
function load(){
STAGES=null;OPPS=null;TOT=null;ERR='';
paint();
Promise.all([
call('rpc_crm_opp_stages_list',{p_search:null,p_page:1,p_size:200}).then(function(r){STAGES=rowsOf(r)}).catch(function(e){throw e}),
call('rpc_crm_opportunities_list',{p_status:null,p_search:null,p_page:1,p_size:200}).then(function(r){OPPS=rowsOf(r);TOT=(r&&typeof r.total==='number')?r.total:null}).catch(function(e){throw e})
]).then(function(){paint()}).catch(function(e){
ERR='تعذّر عد نتيجة الفرص: '+errText(e);paint();
});
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__cw251){
window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='sales-path'){[300,900,1800].forEach(function(t){setTimeout(function(){try{ensure()}catch(e){try{window.__swallow&&window.__swallow('L12594',e)}catch(_){}}},t)})}return ret};
window.openRoute.__cw251=1;
}
setInterval(function(){try{if(route()==='sales-path')ensure()}catch(e){try{window.__swallow&&window.__swallow('L12597',e)}catch(_){}}},1200);
})();

;

/* v252: شاشة أوامر الدفع الحقيقية - قايمة من rpc_payment_orders_list + فورم أمر دفع جديد على rpc_payment_order_save */
(function(){
if(window.__po252)return; window.__po252=1;
/* v1413: تصنيف الخطأ — تحقق (المستخدم يصلحه) مقابل اتصال/سيرفر (يحتاج إعادة محاولة) */
function retryable(e){var s=Number((e&&e.status)||0);if(s>=500)return true;if(s>=400&&s<500)return false;return /network|fetch|timeout|failed to fetch|الاتصال|انقطاع/i.test(String((e&&e.message)||''))}
var ROWS=[],TOT=null,SEARCH='',PILL='',ERR='',BUSY=false,TREAS=null;
var ST=['مسودة','معتمد','مدفوع','ملغي'];
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L12608',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof window.SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function n0(v){var n=Number(String(v==null?'':v).replace(/[^\d.\-]/g,''));return isFinite(n)?n:0}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi> ج.م'}
function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):esc2(v)}
function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function pick(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]]!=null&&o[ks[i]]!=='')return o[ks[i]]}return null}

function install(){
try{ if(typeof LISTS!=='undefined'&&LISTS['payment-orders']){ window.__poOldList=LISTS['payment-orders']; delete LISTS['payment-orders']; } }catch(e){try{window.__swallow&&window.__swallow('L12619',e)}catch(_){}}
PAGES['payment-orders']={t:'أوامر الدفع',sec:'المالية',up:'bank-accounts',html:function(){setTimeout(load,60);return shell()}};
}
function shell(){
return '<div class="phead"><div class="ptitle"><h2>أوامر الدفع</h2><small>أمر دفع لمستفيد، مع الخزينة وطريقة الدفع والحالة</small></div>'+
'<div class="acts" style="margin:0"><button class="b g" id="poReload" type="button">تحديث</button><button class="b p" id="poNew" type="button">أمر دفع جديد</button></div></div>'+
'<div class="card sec"><div class="bar2" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">'+
'<div class="sbox" style="flex:1;min-width:200px"><input class="ctl" id="poQ" placeholder="ابحث بالاسم أو الرقم"></div>'+
'<div class="pills">'+['','مسودة','معتمد','مدفوع','ملغي'].map(function(x){return '<button type="button" class="'+(PILL===x?'on':'')+'" data-popill="'+x+'">'+(x||'الكل')+'</button>'}).join('')+'</div></div>'+
'<div id="poBody" class="mut">بيتم التحميل…</div><div id="poMsg" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div></div>';
}
function load(){
var b=document.getElementById('poBody');
if(b)b.innerHTML='<div class="mut">بيتم التحميل…</div>';
ERR='';
call('rpc_payment_orders_list',{p_search:SEARCH||null,p_status:PILL||null,p_from:null,p_to:null,p_page:1,p_size:100})
.then(function(r){
ROWS=rowsOf(r);TOT=(r&&typeof r.total==='number')?r.total:null;paint();
}).catch(function(e){
ERR='تعذّر تحميل أوامر الدفع: '+errText(e);ROWS=[];paint();
});
}
function paint(){
var b=document.getElementById('poBody');if(!b)return;
var m=document.getElementById('poMsg');if(m)m.textContent=ERR;
if(!ROWS.length){
b.innerHTML='<div class="mut" style="text-align:center;padding:24px">'+(ERR?'':(SEARCH||PILL?'مفيش أوامر مطابقة للفلتر. جرّب «الكل» أو امسح البحث.':'مفيش أوامر دفع لسه. اضغط «أمر دفع جديد» وأول أمر هيظهر هنا.'))+'</div>';
return;
}
var h='<div class="tw"><table style="width:100%"><thead><tr><th>#</th><th>المستفيد</th><th>فاتورة الشراء</th><th>التاريخ</th><th>طريقة الدفع</th><th>المبلغ</th><th>الخزينة</th><th>الحالة</th><th></th></tr></thead><tbody>';
ROWS.forEach(function(r,i){
var id=pick(r,['id'])||'';
h+='<tr data-id="'+esc2(id)+'"><td class="mut">'+(i+1)+'</td>'+
'<td>'+esc2(pick(r,['partyName','party_name'])||'لم يُسجَّل')+'</td>'+
'<td>'+(function(){var _iv=pick(r,['purchaseInvoiceNumber','purchase_invoice_number']);return _iv?('<bdi dir="ltr">'+esc2(_iv)+'</bdi>'):'<span class="mut">على الحساب</span>'})()+'</td>'+
'<td>'+dt(pick(r,['entryDate','entry_date']))+'</td>'+
'<td>'+esc2(pick(r,['paymentMethod','payment_method'])||'لم يُسجَّل')+'</td>'+
'<td>'+money(pick(r,['amount']))+'</td>'+
'<td>'+esc2(pick(r,['treasuryName','treasury_name','treasuryAccountName'])||'لم يُسجَّل')+'</td>'+
'<td>'+esc2(pick(r,['status'])||'لم يُسجَّل')+'</td>'+
'<td><button class="b g" type="button" data-poedit="'+esc2(id)+'">تعديل</button></td></tr>';
});
h+='</tbody></table></div>';
if(TOT!=null&&TOT>ROWS.length)h+='<div class="mut" style="font-size:11.5px;margin-top:6px">ظاهر '+ROWS.length+' من '+TOT+' أمر</div>';
b.innerHTML=h;
}
async function treasuries(){
if(TREAS)return TREAS;
try{var r=await call('rpc_treasury_accounts_list',{p_include_inactive:false});TREAS=rowsOf(r)}catch(e){TREAS=[]}
return TREAS;
}
async function form(row){
/* v1487: فشل تحميل الخزائن ميوقفش النموذج */
 var t=null;try{ t=await treasuries(); }catch(e){try{window.__swallow&&window.__swallow('L1487form',e)}catch(_){}}
setTimeout(function(){ try{
 var sel=document.getElementById('poInvoice'); if(!sel||sel.__w)return; sel.__w=1;
 call('rpc_purchase_invoices_list',{p_search:null,p_supplier_id:null,p_doc_status:'posted',p_page:1,p_size:100}).then(function(r){
  var rows=rowsOf(r).filter(function(x){
   var rem=(x.remaining_amount!=null)?Number(x.remaining_amount):(n0(pick(x,['totalNet','total_net']))+n0(pick(x,['totalTax','total_tax']))-n0(pick(x,['paidAmount','paid_amount'])));
   x.__rem=rem; return rem>0.004;
  });
  if(!rows.length){ var oi=document.getElementById('poInvInfo'); if(oi)oi.textContent='مفيش فواتير شراء مرحّلة عليها متبقى — الدفعة هتتسجل على الحساب.'; return }
  sel.innerHTML='<option value="">بدون فاتورة — دفعة على الحساب</option>'+rows.map(function(x){
   var no=pick(x,['invoiceNumber','invoice_number','number'])||'—';
   var sup=pick(x,['supplierName','supplier_name'])||'—';
   var tot=n0(pick(x,['totalNet','total_net']))+n0(pick(x,['totalTax','total_tax']));
   var paid=n0(pick(x,['paidAmount','paid_amount']));
   return '<option value="'+esc2(pick(x,['id']))+'">'+esc2(no)+' · '+esc2(sup)+' · الإجمالى '+tot.toFixed(2)+' · مدفوع '+paid.toFixed(2)+' · المتبقى '+x.__rem.toFixed(2)+'</option>';
  }).join('');
  sel.addEventListener('change',function(){
   var info=document.getElementById('poInvInfo');
   if(!sel.value){ if(info)info.textContent='دفعة على الحساب — مش مربوطة بفاتورة.'; return }
   var o=sel.options[sel.selectedIndex];
   var m=/المتبقى ([0-9.]+)/.exec(o.textContent||'');
   if(m){ var amt=document.getElementById('poAmount'); if(amt)amt.value=m[1]; if(info)info.textContent='المبلغ اتملى بالمتبقى ('+m[1]+') — تقدر تعدّله.'; }
  });
 }).catch(function(e){ var oi=document.getElementById('poInvInfo'); if(oi)oi.textContent='تعذّر تحميل فواتير الشراء: '+errText(e) });
}catch(e){} },60);
var v=function(k,d){var x=pick(row||{},[k]);return x==null?(d==null?'':d):x};
var body='<div class="cols" style="--n:2">'+
'<div class="field2"><label>اسم المستفيد *</label><input class="ctl" id="poParty" value="'+esc2(v('partyName',''))+'"></div>'+
'<div class="field2"><label>المبلغ *</label><input class="ctl" id="poAmount" inputmode="decimal" value="'+esc2(v('amount',''))+'"></div>'+
'<div class="field2"><label>التاريخ</label><input class="ctl" id="poDate" type="date" dir="ltr" value="'+esc2(String(v('entryDate',today())).slice(0,10))+'"></div>'+
'<div class="field2"><label>طريقة الدفع</label><select class="ctl" id="poMethod">'+['نقدي','تحويل بنكي','شيك'].map(function(x){var cur=v('paymentMethod','نقدي');return '<option value="'+x+'"'+(x===cur?' selected':'')+'>'+x+'</option>'}).join('')+'</select></div>'+
'<div class="field2"><label>الخزينة *</label><select class="ctl" id="poTrea">'+(t.length?t.map(function(x){var cur=v('treasuryAccountId',v('treasuryId',''));return '<option value="'+esc2(x.id)+'"'+(String(x.id)===String(cur)?' selected':'')+'>'+esc2(x.name||x.id)+'</option>'}).join(''):'<option value="">مفيش خزائن</option>')+'</select></div>'+
'<div class="field2"><label>الحالة</label><select class="ctl" id="poStatus">'+ST.map(function(x){var cur=v('status','مسودة');return '<option value="'+x+'"'+(x===cur?' selected':'')+'>'+x+'</option>'}).join('')+'</select></div>'+
'</div><div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="poNotes">'+esc2(v('notes',''))+'</textarea></div>'+
'<div class="field2" style="grid-column:1/-1;margin-top:8px"><label>فاتورة شراء (اختيارى)</label>'+
'<select class="ctl" id="poInvoice"><option value="">بدون فاتورة — دفعة على الحساب</option></select>'+
'<div class="mut" id="poInvInfo" style="font-size:11px;margin-top:4px">لو مفيش فاتورة مختارة، الدفعة بتتسجل «على الحساب» (مش مربوطة بفاتورة).</div></div>'+
'<div id="poErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
try{modal(row?'تعديل أمر دفع':'أمر دفع جديد',body,row?'حفظ التعديل':'حفظ')}catch(e){say('مقدرناش نفتح النافذة');return}
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;
ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
var err=document.getElementById('poErr');
var party=g('poParty'),amt=g('poAmount'),d=window.__dtVal(document.getElementById('poDate')),tre=g('poTrea');
if(!party){if(err)err.textContent='اكتب اسم المستفيد';return}
if(!(n0(amt)>0)){if(err)err.textContent='المبلغ لازم يكون أكبر من صفر';return}
if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){if(err)err.textContent='التاريخ لازم يكون YYYY-MM-DD';return}
if(!tre){if(err)err.textContent='مفيش خزينة مختارة';return}
var ben=document.getElementById('poBen');
var benId=ben?String(ben.value||'').trim():'';
if(!benId){if(err)err.textContent='اختر المستفيد الأول. لو مش مسجل، اضغط «مستفيد جديد».';return}
if(BUSY)return;BUSY=true;b.disabled=true;
var args={p_id:row?(pick(row,['id'])||null):null,p_beneficiary_id:benId,
p_party_name:party,p_entry_date:d,p_amount:n0(amt),p_payment_method:g('poMethod')||'نقدي',
p_treasury_account_id:tre,p_notes:g('poNotes')||null,p_status:g('poStatus')||'مسودة',
p_supplier_id:(function(){var e=document.getElementById('poSupplier');return (e&&String(e.value||'').trim())?String(e.value).trim():null})(),
p_invoice_id:(function(){var e=document.getElementById('poInvoice');return (e&&String(e.value||'').trim())?String(e.value).trim():null})()};
call('rpc_payment_order_save',args).then(function(r){
BUSY=false;
try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L12703',e)}catch(_){}}
var num=(r&&(r.number||r.orderNo))||'';
say((row?'اتحفظ التعديل':'اتسجل أمر الدفع')+(num?(' · '+num):''));
load();
}).catch(function(e){b.disabled=false;BUSY=false;try{if(e)e.__handled=1}catch(_){}try{var _bb=document.getElementById('v1301bar');if(_bb&&_bb.parentNode)_bb.parentNode.removeChild(_bb)}catch(_){}if(err)err.textContent=(retryable(e)?'تعذّر الحفظ — مشكلة اتصال بالسيرفر. جرّب «حفظ» تانى. الخزينة ما اتخصمتش. ':'مقدرناش نحفظ: ')+errText(e)});
},true);
}
function findRow(id){for(var i=0;i<ROWS.length;i++){if(String(pick(ROWS[i],['id']))===String(id))return ROWS[i]}return null}

document.addEventListener('click',function(ev){
if(route()!=='payment-orders')return;
var t=ev.target;if(!t||!t.closest)return;
if(t.closest('#poReload')){ev.preventDefault();load();return}
if(t.closest('#poNew')){ev.preventDefault();form(null);return}
var p=t.closest('[data-popill]');
if(p){ev.preventDefault();PILL=p.getAttribute('data-popill')||'';document.querySelectorAll('[data-popill]').forEach(function(x){x.classList.toggle('on',x===p)});load();return}
var e=t.closest('[data-poedit]');
if(e){ev.preventDefault();var row=findRow(e.getAttribute('data-poedit'));if(row)form(row);return}
},true);
document.addEventListener('input',function(ev){
if(route()!=='payment-orders')return;
var t=ev.target;
if(t&&t.id==='poQ'){SEARCH=String(t.value||'').trim();clearTimeout(t.__t);t.__t=setTimeout(load,350)}
},true);
install();
})();

;

/* v253: المخزن الافتراضى لنقطة البيع - من settings.pos_default_warehouse_id، ومفيش بيع من غيره */
(function(){
if(window.__posWh253)return; window.__posWh253=1;
if(!window.__posWhReadyPromise){window.__posWhReadyPromise=new Promise(function(res){window.__posWhResolve=res})}
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L12736',e)}catch(_){}}}
function whBar(){
if(route()!=='pos-screen')return;
var bar=document.getElementById('posShiftBar');
if(!bar)return;
var warn=document.getElementById('posWhWarn');
if(window.__posWh){if(warn&&warn.parentNode)warn.parentNode.removeChild(warn);return}
if(warn)return;
var d=document.createElement('div');
d.id='posWhWarn';
d.style.cssText='margin:8px 0 0;padding:9px 11px;border:1px solid #f59e0b;border-inline-start:4px solid #f59e0b;background:#fffbeb;color:#92400e;border-radius:8px;font-size:12.5px;line-height:1.8;display:block;box-sizing:border-box;width:100%;max-width:none;flex:0 0 auto';
d.innerHTML='<b>مفيش مستودع افتراضي مضبوط لنقطة البيع.</b> اضبطه من «إعدادات نقاط البيع» ← «المستودع الافتراضي لنقطة البيع» قبل ما تبيع.';
/* v1195: كان بيتحط كعنصر جريد جنب عمود 330px فينهار لعمود كلمة فى سطر.
   بقى آخر عنصر جوه #posShiftBar نفسه، فبياخد عرضه الكامل زى بانر الوردية. */
bar.appendChild(d);
}
async function loadWh(){
if(!(window.SB&&typeof SB.table==='function'))return;
try{
var rows=await window.__settingValue('pos_default_warehouse_id').then(function(v){return v?[{value:v}]:[]});
var v=(rows&&rows[0]&&rows[0].value)?String(rows[0].value).trim():'';
/* v1208: القيمة دى كانت «variant» بدل معرّف مستودع، فبقت بتتبعت كـuuid وPostgres
   رماها 22P02 وشبكة الأصناف وقعت والكاشير مش قادر يبيع. قيمة مش uuid = مرفوضة:
   نرجع للمستودع اللى راجع من إعدادات نقطة البيع، ونقولها مرة واحدة. */
var prev=window.__posWh||null;
var badV=false;
if(v&&!window.__uuidOrNull(v)){
 badV=true;
 var fb=window.__uuidOrNull(window.__posDefaultWh);
 v=fb||'';
}
window.__posWh=v||null;
if(badV){
 try{
  var host0=document.getElementById('posShiftBar')||document.getElementById('screen');
  if(host0&&!document.getElementById('posWhBad')){
   var d0=document.createElement('div'); d0.id='posWhBad';
   d0.style.cssText='margin:8px 0 0;padding:9px 11px;border:1px solid #f59e0b;border-inline-start:4px solid #f59e0b;background:#fffbeb;color:#92400e;border-radius:8px;font-size:12.5px;line-height:1.8;display:block;box-sizing:border-box;width:100%';
   d0.textContent='المستودع الافتراضي المحفوظ لنقطة البيع مش معرّف مستودع صالح، فبنستخدم المستودع من إعدادات نقطة البيع'+(window.__posWh?'':' — ومفيش مستودع صالح، فالأصناف هتتعرض من غير فلتر مستودع')+'.';
   host0.appendChild(d0);
  }
 }catch(e){}
}
if(window.__posWh&&window.__posWh!==prev){
window.__posWhRefreshed=1;
setTimeout(function(){try{var b=document.getElementById('posRefresh');if(b)b.click()}catch(e){try{window.__swallow&&window.__swallow('L12759',e)}catch(_){}}},250);
}
}catch(e){window.__posWh=null}
window.__posWhReady=1;
try{if(window.__posWhResolve)window.__posWhResolve(window.__posWh)}catch(e){try{window.__swallow&&window.__swallow('L12763',e)}catch(_){}}
whBar();
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__pw253){
window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='pos-screen'){[200,800,1600].forEach(function(t){setTimeout(function(){try{loadWh()}catch(e){try{window.__swallow&&window.__swallow('L12768',e)}catch(_){}}},t)})}return ret};
setInterval(function(){try{whBar()}catch(e){}},1500);
window.openRoute.__pw253=1;
}
setInterval(function(){try{whBar()}catch(e){try{window.__swallow&&window.__swallow('L12771',e)}catch(_){}}},1200);
})();

;

/* v254: تسوية البنك - كشف البنك (rpc_bank_recon_list) جانب حركة الدفاتر (rpc_bank_recon_book_lines)
   + إدخال/حذف سطر كشف + تسوية/إلغاء تسوية عبر rpc_bank_statement_lines_reconcile.
   ملاحظة: التسوية مطابقة بس - مفيش توليد قيد يومية. */
(function(){
if(window.__bankRecon254)return; window.__bankRecon254=1;
var TREAS=null,STMT=[],BOOK=[],STOT=null,BTOT=null;
var TRE='',FROM='',TO='',Q='',RECF='',SEL={},BUSY=false,ERR='';
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L12784',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof window.SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function n0(v){var n=Number(String(v==null?'':v).replace(/[^\d.\-]/g,''));return isFinite(n)?n:0}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return '0.00';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):esc2(v)}
function pick(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]]!=null&&o[ks[i]]!=='')return o[ks[i]]}return null}
function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}

function shell(){
return '<div class="phead"><div class="ptitle"><h2>مراجعة كشف البنك</h2><small>كشف البنك جانب حركة الدفاتر. التعليم معناه إن السطر اتفحص، مش إن البرنامج طابق له قيد.</small></div>'+
'<div class="acts" style="margin:0"><button class="b g" id="brReload" type="button">تحديث</button><button class="b p" id="brNew" type="button">سطر كشف جديد</button></div></div>'+
'<div class="card sec"><div class="cols" style="--n:4">'+
'<div class="field2"><label>الخزينة / البنك *</label><select class="ctl" id="brTrea"></select></div>'+
'<div class="field2"><label>من تاريخ</label><input class="ctl" id="brFrom" type="date" dir="ltr"></div>'+
'<div class="field2"><label>إلى تاريخ</label><input class="ctl" id="brTo" type="date" dir="ltr"></div>'+
'<div class="field2"><label>بحث</label><input class="ctl" id="brQ" placeholder="الوصف أو المرجع"></div>'+
'</div></div>'+
'<div id="brErr" style="color:#dc2626;font-size:12.5px;margin:8px 0"></div>'+
'<div class="card sec" style="margin-bottom:12px"><div class="top"><h4>كشف البنك</h4><small class="mut">حدد الصفوف وعلّمها كمُطابقة بعد المراجعة، أو الغِ التعليم</small></div>'+
'<div class="pills" style="margin:8px 0"><button type="button" class="'+(!RECF?'on':'')+'" data-brf="">الكل</button><button type="button" class="'+(RECF==='1'?'on':'')+'" data-brf="1">متسوى</button><button type="button" class="'+(RECF==='0'?'on':'')+'" data-brf="0">غير متسوى</button></div>'+
'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><button class="b p" id="brDo" type="button">تعليم كمُطابق</button><button class="b g" id="brUndo" type="button">إلغاء التعليم</button></div>'+
'<div id="brStmt" class="mut">اختر الخزينة الأول</div></div>'+
'<div class="card sec"><div class="top"><h4>حركة الدفاتر</h4><small class="mut">للمقارنة بس، مابيتسجلش عليها تسوية</small></div>'+
'<div id="brBook" class="mut">اختر الخزينة الأول</div></div>';
}
function paintTreas(){
var s=document.getElementById('brTrea');if(!s)return;
if(!TREAS){s.innerHTML='<option value="">بيتم التحميل…</option>';return}
if(!TREAS.length){s.innerHTML='<option value="">مفيش خزائن مسجلة</option>';return}
s.innerHTML='<option value="">اختر…</option>'+TREAS.map(function(x){return '<option value="'+esc2(x.id)+'"'+(String(x.id)===String(TRE)?' selected':'')+'>'+esc2(x.name||x.id)+'</option>'}).join('');
}
function selCount(){
var n=Object.keys(SEL).filter(function(k){return SEL[k]}).length;
var d=document.getElementById('brDo'),u=document.getElementById('brUndo');
if(d)d.textContent='تعليم كمُطابق'+(n?(' ('+n+')'):'');
if(u)u.textContent='إلغاء التعليم'+(n?(' ('+n+')'):'');
}
function paintStmt(){
var b=document.getElementById('brStmt');if(!b)return;
if(!TRE){b.innerHTML='<div class="mut" style="padding:18px">اختر الخزينة الأول.</div>';return}
if(ERR){b.innerHTML='<div style="color:#dc2626">'+esc2(ERR)+'</div>';return}
var rows=STMT.filter(function(r){if(!RECF)return true;var v=(r.reconciled===true||String(r.reconciled)==='true');return RECF==='1'?v:!v});
if(!rows.length){b.innerHTML='<div class="mut" style="text-align:center;padding:20px">مفيش سطور فى الفلتر ده. '+(Q?'جرّب تمسح البحث.':'')+'</div>';return}
var h='<div class="tw"><table style="width:100%"><thead><tr><th style="width:36px"></th><th>التاريخ</th><th>الوصف</th><th>المرجع</th><th>مدين</th><th>دائن</th><th>الحالة</th><th></th></tr></thead><tbody>';
rows.forEach(function(r){
var id=String(pick(r,['id'])||'');
var rec=(r.reconciled===true||String(r.reconciled)==='true');
h+='<tr><td><input type="checkbox" data-brsel="'+esc2(id)+'" '+(SEL[id]?'checked':'')+'></td>'+
'<td>'+dt(pick(r,['lineDate','line_date']))+'</td>'+
'<td>'+esc2(pick(r,['description'])||'لم يُسجَّل')+'</td>'+
'<td dir="ltr">'+esc2(pick(r,['reference'])||'')+'</td>'+
'<td>'+money(pick(r,['debit']))+'</td>'+
'<td>'+money(pick(r,['credit']))+'</td>'+
'<td><span class="tag2 '+(rec?'green':'')+'">'+(rec?'متسوى':'غير متسوى')+'</span></td>'+
'<td><button class="b g" type="button" data-brdel="'+esc2(id)+'">حذف</button></td></tr>';
});
h+='</tbody></table></div>';
if(STOT!=null&&STOT>STMT.length)h+='<div class="mut" style="font-size:11.5px;margin-top:6px">ظاهر '+STMT.length+' من '+STOT+' سطر</div>';
b.innerHTML=h;selCount();
}
function paintBook(){
var b=document.getElementById('brBook');if(!b)return;
if(!TRE){b.innerHTML='<div class="mut" style="padding:18px">اختر الخزينة الأول.</div>';return}
if(!BOOK.length){b.innerHTML='<div class="mut" style="text-align:center;padding:20px">مفيش حركة دفاتر على الخزينة فى الفترة دى.</div>';return}
var h='<div class="tw"><table style="width:100%"><thead><tr><th>التاريخ</th><th>البيان</th><th>المرجع</th><th>مدين</th><th>دائن</th></tr></thead><tbody>';
BOOK.forEach(function(r){
h+='<tr><td>'+dt(pick(r,['lineDate','line_date','entryDate','entry_date']))+'</td>'+
'<td>'+esc2(pick(r,['description','memo','notes'])||'لم يُسجَّل')+'</td>'+
'<td dir="ltr">'+esc2(pick(r,['reference','docNo','doc_no'])||'')+'</td>'+
'<td>'+money(pick(r,['debit']))+'</td><td>'+money(pick(r,['credit']))+'</td></tr>';
});
h+='</tbody></table></div>';
if(BTOT!=null&&BTOT>BOOK.length)h+='<div class="mut" style="font-size:11.5px;margin-top:6px">ظاهر '+BOOK.length+' من '+BTOT+' حركة</div>';
b.innerHTML=h;
}
async function loadTreas(){
if(TREAS)return;
try{var r=await call('rpc_treasury_accounts_list',{p_include_inactive:false});TREAS=rowsOf(r)}catch(e){TREAS=[]}
paintTreas();
}
function load(){
ERR='';
if(!TRE){try{say('اختار الخزينة الأول عشان نحدّث كشف البنك')}catch(e){try{window.__swallow&&window.__swallow('L12868',e)}catch(_){}}paintStmt();paintBook();return;}
if(!FROM||!TO){
var d0=new Date();var p2=function(x){return ('0'+x).slice(-2)};
var f0=d0.getFullYear()+'-'+p2(d0.getMonth()+1)+'-01';
var t0=d0.getFullYear()+'-'+p2(d0.getMonth()+1)+'-'+p2(d0.getDate());
if(!FROM){FROM=f0;var ef=document.getElementById('brFrom');if(ef){ef.value=f0}}
if(!TO){TO=t0;var et=document.getElementById('brTo');if(et){et.value=t0}}
}
var a={p_treasury_account_id:TRE,p_from:FROM||null,p_to:TO||null,p_search:Q||null,p_page:1,p_size:200};
var s=document.getElementById('brStmt');if(s)s.innerHTML='<div class="mut">بيتم التحميل…</div>';
call('rpc_bank_recon_list',a).then(function(r){STMT=rowsOf(r);STOT=(r&&typeof r.total==='number')?r.total:null;paintStmt()})
.catch(function(e){STMT=[];ERR='تعذّر تحميل كشف البنك: '+errText(e);paintStmt()});
call('rpc_bank_recon_book_lines',a).then(function(r){BOOK=rowsOf(r);BTOT=(r&&typeof r.total==='number')?r.total:null;paintBook()})
.catch(function(e){BOOK=[];paintBook()});
}
function newLine(){
if(!TRE){say('اختر الخزينة الأول');return}
var body='<div class="cols" style="--n:2">'+
'<div class="field2"><label>التاريخ *</label><input class="ctl" id="bsDate" type="date" dir="ltr" value="'+today()+'"></div>'+
'<div class="field2"><label>المرجع</label><input class="ctl" id="bsRef" dir="ltr"></div>'+
'<div class="field2"><label>الوصف *</label><input class="ctl" id="bsDesc"></div>'+
'<div class="field2"><label>مدين</label><input class="ctl" id="bsDebit" inputmode="decimal" placeholder="0.00"></div>'+
'<div class="field2"><label>دائن</label><input class="ctl" id="bsCredit" inputmode="decimal" placeholder="0.00"></div>'+
'<div class="field2"><label>ملاحظات</label><input class="ctl" id="bsNotes"></div></div>'+
'<div id="bsErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
try{modal('سطر كشف بنك جديد',body,'حفظ')}catch(e){say('مقدرناش نفتح النافذة');return}
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;
ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
var err=document.getElementById('bsErr');
var d=window.__dtVal(document.getElementById('bsDate')),desc=g('bsDesc'),deb=n0(g('bsDebit')),cre=n0(g('bsCredit'));
if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){if(err)err.textContent='التاريخ لازم يكون YYYY-MM-DD';return}
if(!desc){if(err)err.textContent='اكتب الوصف';return}
if(deb<=0&&cre<=0){if(err)err.textContent='اكتب مبلغ مدين أو دائن أكبر من صفر';return}
if(deb>0&&cre>0){if(err)err.textContent='السطر إما مدين أو دائن، مش الاتنين';return}
if(BUSY)return;BUSY=true;b.disabled=true;
call('rpc_bank_statement_line_save',{p_id:null,p_treasury_account_id:TRE,p_line_date:d,p_description:desc,p_reference:g('bsRef')||null,p_debit:deb||null,p_credit:cre||null,p_notes:g('bsNotes')||null})
.then(function(){BUSY=false;try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L12907',e)}catch(_){}};say('اتسجل سطر الكشف');load()})
.catch(function(e){BUSY=false;b.disabled=false;if(err)err.textContent='مقدرناش نحفظ: '+errText(e)});
},true);
}
function reconcile(flag){
var ids=Object.keys(SEL).filter(function(k){return SEL[k]});
if(!ids.length){say('حدد صف واحد على الأقل من كشف البنك');return}
if(BUSY)return;BUSY=true;
call('rpc_bank_statement_lines_reconcile',{p_ids:ids,p_reconciled:!!flag})
.then(function(){BUSY=false;SEL={};say(flag?'اتعلّم الصف كمُطابق':'اتلغى تعليم الصف');load()})
.catch(function(e){BUSY=false;say('مقدرناش نسجل التسوية: '+errText(e))});
}
function delLine(id){
window.__cfm('حذف سطر الكشف ده؟',function(){
call('rpc_bank_statement_line_delete',{p_id:id}).then(function(){say('اتحذف السطر');load()})
.catch(function(e){say('مقدرناش نحذف: '+errText(e))});
});
}
function install(){
PAGES['bank-recon']={t:'مراجعة كشف البنك',sec:'المالية',up:'bank-accounts',html:function(){setTimeout(function(){loadTreas();load()},60);return shell()}};
}
document.addEventListener('click',function(ev){
if(route()!=='bank-recon')return;
var t=ev.target;if(!t||!t.closest)return;
if(t.closest('#brReload')){ev.preventDefault();load();return}
if(t.closest('#brNew')){ev.preventDefault();newLine();return}
if(t.closest('#brDo')){ev.preventDefault();reconcile(true);return}
if(t.closest('#brUndo')){ev.preventDefault();reconcile(false);return}
var f=t.closest('[data-brf]');
if(f){ev.preventDefault();RECF=f.getAttribute('data-brf')||'';document.querySelectorAll('[data-brf]').forEach(function(x){x.classList.toggle('on',x===f)});paintStmt();return}
var d=t.closest('[data-brdel]');
if(d){ev.preventDefault();delLine(d.getAttribute('data-brdel'));return}
},true);
document.addEventListener('change',function(ev){
if(route()!=='bank-recon')return;
var t=ev.target;
if(t&&t.getAttribute&&t.getAttribute('data-brsel')!=null){
var id=t.getAttribute('data-brsel');SEL[id]=!!t.checked;selCount();return;
}
if(t&&t.id==='brTrea'){TRE=String(t.value||'');SEL={};load();return}
},true);
document.addEventListener('input',function(ev){
if(route()!=='bank-recon')return;
var t=ev.target;if(!t)return;
if(t.id==='brFrom'||t.id==='brTo'||t.id==='brQ'){
if(t.id==='brFrom')FROM=window.__dtVal(t);
if(t.id==='brTo')TO=window.__dtVal(t);
if(t.id==='brQ')Q=String(t.value||'').trim();
clearTimeout(t.__t);t.__t=setTimeout(load,400);
}
},true);
install();
})();

;

/* v256: المستفيدون فى أمر الدفع - قايمة من rpc_beneficiaries_list + مستفيد جديد على rpc_beneficiary_save */
(function(){
if(window.__ben256)return; window.__ben256=1;
var BENS=null;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L12967',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function pick(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]]!=null&&o[ks[i]]!=='')return o[ks[i]]}return null}

async function loadBens(force){
/* v1411: كان if(BENS)return BENS — و[] حقيقى فى JS، فالنتيجة الفاضية كانت بتتكاش للأبد. */
if(!force&&BENS&&BENS.length)return BENS;
try{var r=await call('rpc_beneficiaries_list',{p_search:null,p_page:1,p_size:200});BENS=rowsOf(r)}catch(e){BENS=[]}
return BENS;
}
/* نضيف اختيار المستفيد + زرار «مستفيد جديد» جوه نافذة أمر الدفع */
function enhance(){
var ov=document.querySelector('.over');if(!ov)return;
if(ov.querySelector('#poBenWrap'))return;
var party=document.getElementById('poParty');if(!party)return;
var wrap=document.createElement('div');
wrap.id='poBenWrap';
wrap.className='field2';
wrap.innerHTML='<label>المستفيد</label><select class="ctl" id="poBen"><option value="">اختر مستفيد…</option></select>'+
'<div style="margin-top:6px"><button type="button" class="b g" id="poBenNew">مستفيد جديد</button> <span class="mut" style="font-size:11px">لو المستفيد مش فى القايمة، ضيفه الأول</span></div>';
var anchor=party.closest('.field2');
if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(wrap,anchor.nextSibling);else ov.appendChild(wrap);
loadBens().then(function(list){
var s=document.getElementById('poBen');if(!s)return;
if(!list.length){s.innerHTML='<option value="">مفيش مستفيدين مسجلين</option>';return}
s.innerHTML='<option value="">اختر مستفيد…</option>'+list.map(function(x){
return '<option value="'+esc2(x.id)+'" data-name="'+esc2(x.name||'')+'">'+esc2((x.code?x.code+' · ':'')+(x.name||x.id))+'</option>';
}).join('');
});
var nb=document.getElementById('poBenNew');
if(nb)nb.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();newBen()});
try{ var _ob=window.openRoute; if(typeof _ob==='function'&&!_ob.__v1411){ window.openRoute=function(r){ var ret=_ob.apply(this,arguments); if(String(r)==='payment-orders'){ BENS=null; } return ret }; _ob.__v1411=1 } }catch(e){}
ov.addEventListener('change',function(ev){
if(ev.target&&ev.target.id==='poBen'){
var o=ev.target.options[ev.target.selectedIndex];
var nm=o?o.getAttribute('data-name'):'';
if(nm){var p=document.getElementById('poParty');if(p)p.value=nm}
}
},true);
}
function newBen(){
var body='<div class="cols" style="--n:2">'+
'<div class="field2"><label>اسم المستفيد *</label><input class="ctl" id="nbName"></div>'+
'<div class="field2"><label>الهاتف</label><input class="ctl" id="nbPhone" dir="ltr"></div>'+
'<div class="field2"><label>رقم الحساب / الآيبان</label><input class="ctl" id="nbAcc" dir="ltr"><div id="nbIbanMsg" style="font-size:11.5px;margin-top:2px"></div></div>'+
'<div class="field2"><label>البنك</label><input class="ctl" id="nbBank"></div>'+
'<div class="field2"><label>التصنيف</label><input class="ctl" id="nbCat" placeholder="اختيارى"></div>'+
'<div class="field2"><label>ملاحظات</label><input class="ctl" id="nbNotes"></div></div>'+
'<div id="nbErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
try{modal('مستفيد جديد',body,'حفظ')}catch(e){say('مقدرناش نفتح النافذة');return}
var ov2=document.querySelectorAll('.over');
var top=ov2[ov2.length-1];if(!top)return;
/* v475: تحقق الآيبان من السيرفر قبل حفظ المستفيد — ولو التحقق نفسه فشل، الحفظ ممنوع */
var IB={val:null,res:null,busy:false,timer:0};
function iblBox(){return document.getElementById('nbIbanMsg')}
function iblSet(t,isErr){var m=iblBox();if(!m)return;m.textContent=t||'';m.style.color=isErr?'#dc2626':'#16a34a'}
function iblCall(v){
return new Promise(function(res,rej){
if(!window.SB||typeof SB.rpc!=='function')return rej(new Error('no client'));
SB.rpc('rpc_iban_validate',{p_iban:v}).then(function(r){var x=Array.isArray(r)?r[0]:r;if(typeof x==='boolean')x={valid:x};res(x||{})}).catch(rej);
});
}
function iblCheck(v){
var K=(window.__acct?window.__acct(v):{kind:'iban',d:String(v||''),raw:String(v||'')});
IB.seq=(IB.seq||0)+1;var _my=IB.seq;
IB.val=v;IB.res=null;IB.norm=null;
if(K.kind==='empty'){iblSet('');return Promise.resolve(null)}
if(K.kind==='short'){IB.res={valid:false,reason:'رقم الحساب قصير جدًا',checkedFor:v};iblSet(IB.res.reason,true);return Promise.resolve(IB.res)}
if(K.kind==='local'){IB.res={valid:true,local:true,norm:K.d,checkedFor:v};IB.norm=K.d;iblSet('رقم حساب محلى، مش آيبان',false);return Promise.resolve(IB.res)}
IB.busy=true;
return iblCall(v).then(function(r){
if(_my!==IB.seq)return {valid:false,stale:true,checkedFor:v};
IB.busy=false;
var ok=(r&&(r.valid===true||r.valid==='true'))===true;
IB.res=ok?{valid:true,norm:(r&&r.normalized)||v,checkedFor:v}:{valid:false,reason:(r&&(r.reason||r.message))||'الآيبان مش صحيح',checkedFor:v};
IB.norm=IB.res.norm||null;
iblSet(ok?'':(IB.res.reason+' '),!ok);
return IB.res;
}).catch(function(e){
if(_my!==IB.seq)return {valid:false,stale:true,checkedFor:v};
IB.busy=false;IB.res={valid:false,reason:'مش قادر أتحقق من الرقم دلوقتى. جرّب تانى.',checkedFor:v};IB.norm=null;
iblSet(IB.res.reason,true);return IB.res;
});
}
var accIn=document.getElementById('nbAcc');
if(accIn){
accIn.addEventListener('input',function(){IB.seq=(IB.seq||0)+1;clearTimeout(IB.timer);IB.res=null;IB.norm=null;var v=String(accIn.value||'').trim();if(!v){iblSet('');return}IB.timer=setTimeout(function(){iblCheck(v)},450)});
accIn.addEventListener('blur',function(){var v=String(accIn.value||'').trim();if(!v){iblSet('');return}if(!IB.res||IB.val!==v)iblCheck(v)});
}
top.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;
ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
var err=document.getElementById('nbErr');
if(!g('nbName')){if(err)err.textContent='اكتب اسم المستفيد';return}
var acc=g('nbAcc');
var go=function(payload){
b.disabled=true;
call('rpc_beneficiary_save',{p_id:null,p_name:g('nbName'),p_phone:g('nbPhone')||null,p_account_number:(payload&&payload.acc)||null,
p_bank_name:g('nbBank')||null,p_category:g('nbCat')||null,p_notes:g('nbNotes')||null,p_active:true})
.then(function(r){
try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L13068',e)}catch(_){}}
BENS=null;
say('اتضاف المستفيد '+(g('nbName')));
setTimeout(function(){try{enhance()}catch(e){try{window.__swallow&&window.__swallow('L13071',e)}catch(_){}}},400);
}).catch(function(e){b.disabled=false;if(err)err.textContent='مقدرناش نحفظ: '+errText(e)});
};
if(!acc){go({acc:null});return}
b.disabled=true;
iblCheck(acc).then(function(r){
if(r&&r.stale){b.disabled=false;if(err)err.textContent='الرقم اتغيّر أثناء التحقق — دوس حفظ تانى';return}
if(!(r&&r.valid)){b.disabled=false;if(err)err.textContent=(r&&r.reason)?r.reason:'الآيبان مش صحيح';return}
var now=g('nbAcc');
if(r.checkedFor!==now){b.disabled=false;if(err)err.textContent='الرقم اتغيّر أثناء التحقق — دوس حفظ تانى';return}
go({acc:r.norm||now});
});
},true);
}
setInterval(function(){try{if(route()==='payment-orders')enhance()}catch(e){try{window.__swallow&&window.__swallow('L13085',e)}catch(_){}}},1200);
})();

;

/* v257: شكل شاشة حقوق الملكية وتوزيع الأرباح. v777: النص القديم «لسه مش مرحلة» اتشال — الدوال شغالة. */
(function(){
if(window.__eq257)return; window.__eq257=1;
var READY=false; /* بتتحول true لما الدوال تيجى */
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function firstOfYear(){var d=new Date();return d.getFullYear()+'-01-01'}
function card(label,val,color){
return '<div class="card" style="padding:12px 14px;min-width:180px;flex:1;border-inline-start:4px solid '+color+'">'+
'<div class="mut" style="font-size:11.5px">'+label+'</div>'+
'<div style="font-weight:700;font-size:19px;margin-top:4px">'+(val==null?'<span class="mut" style="font-size:13px">لم يُسجَّل</span>':val)+'</div></div>';
}
function shell(){
return '<div class="phead"><div class="ptitle"><h2>حقوق الملكية وتوزيع الأرباح</h2><small>رأس المال والمسحوبات ونصيب كل شريك من الأرباح، ومطابقة الدفاتر مع أرصدة الشركاء</small></div></div>'+

'<div class="card sec" style="margin-bottom:12px"><div class="cols" style="--n:3">'+
'<div class="field2"><label>من تاريخ</label><input class="ctl" id="eqFrom" type="date" dir="ltr" value="'+firstOfYear()+'"></div>'+
'<div class="field2"><label>إلى تاريخ</label><input class="ctl" id="eqTo" type="date" dir="ltr" value="'+today()+'"></div>'+
'<div class="field2"><label>إجراء</label><div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:2px">'+
'<button class="b p" id="eqDist" type="button">توزيع أرباح</button>'+
'<button class="b g" id="eqCancel" type="button" disabled title="مستنى ترحيل دوال حقوق الملكية">إلغاء توزيع</button></div></div>'+
'</div></div>'+
'<div class="card sec" id="eqPeriodNote" style="border:1px solid #f59e0b;background:#fffbeb;color:#92400e;font-size:12.5px;margin-bottom:12px"><b>قبل التوزيع:</b> الأفضل تقفل الفترة المحاسبية الأول — التوزيع قبل الإقفال بيطلّع رصيد الأرباح المحتجزة سالب.</div>'+
'<div id="eqCardsOld" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">'+
card('إجمالي حقوق الملكية',null,'#2563eb')+card('رأس المال',null,'#15803d')+card('الأرباح المحتجزة',null,'#b45309')+
'</div>'+
'<div class="card sec" id="eqRecon" style="display:none;border:1px solid #dc2626;background:#fef2f2;margin-bottom:12px"></div>'+
'<div class="card sec"><div class="top"><h4>الشركاء</h4><small class="mut">نسبة الملكية · نسبة الأرباح · رأس المال المدفوع · المسحوبات · الرصيد · نصيبه من الأرباح · صافي حصته</small></div>'+
'<div id="eqBody" class="mut" style="padding:18px;text-align:center">مفيش شركاء معروضين لسه. الشاشة جاهزة، ومستنية ترحيل دوال حقوق الملكية عشان تقرا نسب الشركاء وأرصدتهم.</div></div>'+
'<div class="card sec" style="margin-top:12px"><div class="top"><h4>الشهور الموزّعة</h4><small class="mut">بيعرض كل الشهور الموزّعة، مش الفترة المحددة فوق</small></div>'+
'<div class="tw"><table style="width:100%"><thead><tr><th>الشهر</th><th>صافي الربح</th><th>إجمالي الموزّع</th><th>الحالة</th><th></th></tr></thead>'+
'<tbody><tr><td colspan="5" class="mut" style="text-align:center;padding:18px">مفيش شهور موزّعة معروضة. بتظهر هنا أول ما دوال التوزيع تترحّل.</td></tr></tbody></table></div></div>';
}
function install(){
 function eqExtras(){
  setTimeout(function(){try{eqFill()}catch(e){try{window.__swallow&&window.__swallow('L13125',e)}catch(_){}}},0);
  return '<div id="eqExtra" style="margin-top:12px"></div>';
 }
 function eqFill(){
  var host=document.getElementById('eqExtra'); if(!host)return;
  if(host.getAttribute('data-f')==='1')return; host.setAttribute('data-f','1');
  function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
  function m(v){return (v==null||v===''||!isFinite(Number(v)))?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  var d=new Date(),p=function(x){return ('0'+x).slice(-2)};
  var from=d.getFullYear()+'-'+p(d.getMonth()+1)+'-01', to=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
  host.innerHTML='<div class="mut">بيتم تحميل حقوق الملكية…</div>';
  Promise.all([
   SB.rpc('rpc_equity_statement',{p_from:from,p_to:to}),
   SB.rpc('rpc_capital_movements_list',{p_partner_id:null,p_type:null,p_from:null,p_to:null,p_search:null,p_page:1,p_size:50})
  ]).then(function(res){
   if(!res)return; /* v1040 */
   var eq=res[0]||{}, mv=rowsOf(res[1]), t=eq.totals||{};
   var cap=t.capitalIn!=null?t.capitalIn:null, ret=t.retainedEarnings!=null?t.retainedEarnings:0, un=eq.undistributedProfit;
   var total=eq.equityTotal, line='';
   if(cap!=null&&un!=null){ total=Number(cap)+Number(ret||0)+Number(un);
     line='رأس المال المدفوع '+m(cap)+' + الأرباح المحتجزة المقفلة '+m(ret)+' + نتيجة العام غير المقفلة '+m(un)+' = <b>'+m(total)+'</b>'; }
   var h='<div class="card sec" style="padding:10px;margin-bottom:10px"><div style="display:flex;gap:16px;flex-wrap:wrap">'
    +'<div><small class="mut">إجمالي حقوق الملكية</small><div style="font-size:17px;font-weight:700">'+(total==null?'لم يُسجَّل':m(total))+'</div></div>'
    +'<div><small class="mut">فرق المطابقة</small><div style="font-size:14px">'+(eq.reconDiff==null?'لم يُسجَّل':m(eq.reconDiff))+'</div></div>'
    +'<div><small class="mut">الفترة</small><div style="font-size:14px">'+(eq.periodClosed===true?'مقفولة':(eq.periodClosed===false?'مفتوحة':'لم يُسجَّل'))+'</div></div>'
    +'<div style="align-self:end"><button class="b" type="button" id="eqDistBtn2">توزيع أرباح</button></div></div>'
    +(line?'<div class="mut" style="margin-top:8px;font-size:12px">'+line+'</div>':'')
    +((eq.reconDiff!=null&&Number(eq.reconDiff)!==0)?'<div style="margin-top:8px;color:#b91c1c;font-weight:700">فيه فرق مطابقة — راجع القيود قبل أي توزيع.</div>':'')
    +'</div>';
   h+='<div class="card sec" style="padding:10px"><b style="font-size:13px">حركات رأس المال</b>';
   if(!mv.length){ h+='<div class="mut" style="padding:8px 0">مفيش حركات رأس مال مسجّلة</div>' }
   else{
    h+='<div class="tw" style="overflow:auto;margin-top:6px"><table style="width:100%"><thead><tr><th>التاريخ</th><th>الشريك</th><th>النوع</th><th>المبلغ</th><th>الرصيد بعدها</th><th></th></tr></thead><tbody>';
    mv.forEach(function(x){
     var id=x.id||x.capitalMovementId||'';
     h+='<tr><td>'+esc(String(x.movementDate||'').slice(0,10))+'</td><td>'+esc(x.partnerName||'')+'</td><td>'+esc(x.type||'')+'</td><td>'+m(x.amount)+'</td><td>'+m(x.balanceAfter)+'</td><td><button class="b" type="button" data-eqcan="'+esc(id)+'">إلغاء</button></td></tr>';
    });
    h+='</tbody></table></div>';
   }
   h+='</div>';
   host.innerHTML=h;
   [].slice.call(host.querySelectorAll('[data-eqcan]')).forEach(function(b){
    b.onclick=function(){
     var reason=window.__askSync('eq-cancel','سبب الإلغاء (إلزامي):','',function(){b.onclick()}); if(reason===undefined||reason==null)return;
     reason=String(reason).trim(); if(!reason){alert('سبب الإلغاء إلزامي');return}
     b.disabled=true;b.textContent='بيتلغي…';
     SB.rpc('rpc_cancel_capital_movement',{p_id:b.getAttribute('data-eqcan'),p_reason:reason}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_cancel_capital_movement')}catch(_){}return}
      try{toast('اتلغت الحركة — القيد العكسي اتسجل')}catch(e){try{window.__swallow&&window.__swallow('L13172',e)}catch(_){}}
      host.removeAttribute('data-f'); eqFill();
     }).catch(function(e){
      b.disabled=false;b.textContent='إلغاء';
      window.__rpcErr&&window.__rpcErr('إلغاء حركة رأس مال',e);
      alert(window.__errText?window.__errText(e):'مش قادر ألغي الحركة');
     });
    };
   });
   var db=document.getElementById('eqDistBtn2');
   if(db)db.onclick=function(){eqDistDialog(eq)};
  }).catch(function(e){
   window.__rpcErr&&window.__rpcErr('حقوق الملكية',e);
   host.innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;padding:10px;font-size:12.5px">'+(window.__errText?window.__errText(e):'تعذّر تحميل حقوق الملكية')+'</div>';
  });
 }

  function eqDistDialog(eq){
  eq=eq||{};
  var net=eq.netIncome, rows=(eq.rows||[]);
  function m(v){return (v==null||v===''||!isFinite(Number(v)))?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
  var d=new Date(),p=function(x){return ('0'+x).slice(-2)};
  var from=d.getFullYear()+'-'+p(d.getMonth()+1)+'-01', to=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
  var dlg=document.createElement('div'); dlg.id='eqDistDlg';
  dlg.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10100;display:flex;align-items:flex-start;justify-content:center;padding-top:7vh;direction:rtl';
  var prev='';
  if(rows.length&&net!=null){
   prev='<table style="width:100%;font-size:12.5px"><thead><tr><th>الشريك</th><th>نسبة التوزيع</th><th>نصيبه من صافي الربح</th></tr></thead><tbody>'
    + rows.map(function(r){var pc=r.profitSharePercent!=null?r.profitSharePercent:r.ownershipPercent;var sh=(net!=null&&pc!=null)?(Number(net)*Number(pc)/100):null;
      return '<tr><td>'+String(r.name||'')+'</td><td>'+m(pc)+'%</td><td>'+m(sh)+'</td></tr>'}).join('')
    + '</tbody></table>';
  }
  dlg.innerHTML='<div style="background:#fff;border-radius:14px;width:min(560px,94vw);max-height:86vh;overflow:auto;padding:16px">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:14px">توزيع أرباح</b><button class="b sq g" type="button" id="eqDx">×</button></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>من تاريخ</label><input class="ctl" type="date" id="eqDf" value="'+from+'"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>إلى تاريخ</label><input class="ctl" type="date" id="eqDt" value="'+to+'"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>اسم الشهر *</label><input class="ctl" id="eqDl" value="'+from.slice(0,7)+'"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>تاريخ القيد</label><input class="ctl" type="date" id="eqDd" value="'+to+'"></div>'
   +'<div style="background:#f8fafc;border:1px solid #e5e9f0;border-radius:10px;padding:10px;margin:8px 0"><div style="font-size:12.5px;margin-bottom:6px">صافي الربح للفترة: <b>'+m(net)+'</b></div>'+prev+'</div>'
   +'<div id="eqDerr" style="display:none;color:#b91c1c;font-size:12px;margin-bottom:8px"></div>'
   +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="b g" type="button" id="eqDc">رجوع</button><button class="b p" type="button" id="eqDs">تنفيذ التوزيع</button></div></div>';
  document.body.appendChild(dlg);
  function close(){try{dlg.remove()}catch(e){try{window.__swallow&&window.__swallow('L13214',e)}catch(_){}}}
  dlg.querySelector('#eqDx').onclick=close; dlg.querySelector('#eqDc').onclick=close;
  dlg.querySelector('#eqDs').onclick=function(){
   var err=dlg.querySelector('#eqDerr'); err.style.display='none';
   var label=String(dlg.querySelector('#eqDl').value||'').trim();
   if(!label){err.style.display='';err.textContent='اسم الشهر إلزامي';return}
   if(!confirm('التوزيع بيكتب قيد يومية لكل شريك. متأكد؟'))return;
   var b=dlg.querySelector('#eqDs'); b.disabled=true; b.textContent='بيتنفذ…';
   SB.rpc('rpc_profit_distribute',{p_from:dlg.querySelector('#eqDf').value||null,p_to:dlg.querySelector('#eqDt').value||null,p_month_label:label,p_entry_date:dlg.querySelector('#eqDd').value||null,p_notes:null,p_idempotency_key:'dist-'+label})
   .then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_profit_distribute')}catch(_){}return} close(); try{toast('اتوزعت الأرباح')}catch(e){try{window.__swallow&&window.__swallow('L13223',e)}catch(_){}}; var host=document.getElementById('eqExtra'); if(host)host.removeAttribute('data-f'); eqFill(); })
   .catch(function(e){ b.disabled=false; b.textContent='تنفيذ التوزيع'; window.__rpcErr&&window.__rpcErr('توزيع أرباح',e); err.style.display=''; err.textContent=(window.__errText?window.__errText(e):'مش قادر أوزع'); });
  };
 }
PAGES['equity-dist']={t:'حقوق الملكية وتوزيع الأرباح',sec:'المالية',up:'bank-accounts',html:function(){return shell()+eqExtras()}};
}
install();
})();

;

/* v259: قراءة تواريخ الحقول الموحّدة (data-iso) + تحويل حقول التاريخ لـtype=date */
window.__dtVal=function(el){
if(!el)return '';
var iso=el.getAttribute&&el.getAttribute('data-iso');
if(iso)return String(iso).trim();
/* لو المحوّل لسه مابصمّش: نقرا نص الحقل ونحوّله بنفس منطق المحوّل، من غير إطلاق أحداث */
iso=el.getAttribute&&el.getAttribute('data-iso');
if(iso)return String(iso).trim();
/* حقل تاريخ أصلى (مش محوّل) قيمته ISO أصلاً */
var v=String(el.value==null?'':el.value).trim();
if(/^\d{4}-\d{2}-\d{2}$/.test(v))return v;
return '';
};
/* v258: شاشة «مستفيد جديد» موحّدة على rpc_beneficiary_save (حقول الجدول بس)،
   و«مستفيد جديد» فى أمر الدفع بيفتح نفس الشاشة. + جدول الشهور الموزّعة فى حقوق الملكية. */
(function(){
if(window.__ben258)return; window.__ben258=1;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L13252',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function pick(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]]!=null&&o[ks[i]]!=='')return o[ks[i]]}return null}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
/* تحقق IBAN: نقل أول ٤ حروف للآخر، تحويل الحروف لأرقام، ثم mod 97 = 1 */
/* v1484: ibanOk اتشالت — دالة ميتة. */

/* ---------- شاشة المستفيد ---------- */
function form(row){
var v=function(k){var x=pick(row||{},[k]);return x==null?'':x};
return '<div data-form><div class="phead"><div class="ptitle"><h2>'+(row?'تعديل مستفيد':'مستفيد جديد')+'</h2><small>حساب دفع لاستخدامه فى أوامر الدفع والرواتب</small></div></div>'+
'<div class="card sec"><div class="cols" style="--n:2">'+
'<div class="field2"><label>اسم المستفيد *</label><input class="ctl" id="bfName" value="'+esc2(v('name'))+'"></div>'+
'<div class="field2"><label>الهاتف</label><input class="ctl" id="bfPhone" dir="ltr" value="'+esc2(v('phone'))+'"></div>'+
'<div class="field2"><label>رقم الحساب / الآيبان</label><input class="ctl" id="bfAcc" dir="ltr" value="'+esc2(v('accountNumber')||v('account_number'))+'"></div>'+
'<div class="field2"><label>البنك</label><input class="ctl" id="bfBank" value="'+esc2(v('bankName')||v('bank_name'))+'"></div>'+
'<div class="field2"><label>التصنيف</label><input class="ctl" id="bfCat" value="'+esc2(v('category'))+'"></div>'+
'<div class="field2"><label>الحالة</label><select class="ctl" id="bfActive"><option value="true"'+(v('active')===false?'':' selected')+'>نشط</option><option value="false"'+(v('active')===false?' selected':'')+'>موقوف</option></select></div>'+
'</div><div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="bfNotes">'+esc2(v('notes'))+'</textarea></div>'+
'<div id="bfErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>'+
'<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button class="b g" type="button" id="bfBack">رجوع للمستفيدين</button><button class="b p" type="button" id="bfSave">حفظ المستفيد</button></div></div></div>';
}
function mount(){
if(route()!=='beneficiary-new')return;
var sc=document.getElementById('screen');if(!sc)return;
if(document.getElementById('bfName'))return;
sc.innerHTML=form(window.__benRow||null);
}
function save(){
var err=document.getElementById('bfErr');if(err)err.textContent='';
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
var name=g('bfName'),acc=g('bfAcc');
if(!name){if(err)err.textContent='اكتب اسم المستفيد';return}
var KA=(window.__acct?window.__acct(acc):{kind:(acc?'iban':'empty'),d:String(acc||'')});
if(KA.kind==='short'){if(err)err.textContent='رقم الحساب قصير جدًا';return}
var btn=document.getElementById('bfSave');if(btn)btn.disabled=true;
var editing=(window.__benRow&&window.__benRow.id)?String(window.__benRow.id):null;
var doSave=function(pay){
call('rpc_beneficiary_save',{p_id:editing,p_name:name,p_phone:g('bfPhone')||null,p_account_number:(pay||null),
p_bank_name:g('bfBank')||null,p_category:g('bfCat')||null,p_notes:g('bfNotes')||null,
p_active:g('bfActive')!=='false'})
.then(function(){say('اتحفظ المستفيد '+name);try{openRoute('beneficiaries')}catch(e){try{window.__swallow&&window.__swallow('L13309',e)}catch(_){}}})
.catch(function(e){if(btn)btn.disabled=false;if(err)err.textContent='مقدرناش نحفظ: '+errText(e)});
};
if(KA.kind==='iban'){
call('rpc_iban_validate',{p_iban:KA.d}).then(function(rr){
var _x=Array.isArray(rr)?rr[0]:rr;var ok=(_x&&(_x.valid===true||_x.valid==='true'))===true;
if(ok===true){doSave((_x&&_x.normalized)?String(_x.normalized):KA.d)}
else{if(btn)btn.disabled=false;if(err)err.textContent=(_x&&_x.reason)?_x.reason:'رقم الآيبان غلط — راجع رقم التحقق (mod 97) والطول. المستفيد مااتحفظش.'}
}).catch(function(){if(btn)btn.disabled=false;if(err)err.textContent='مش قادر أتحقق من رقم الآيبان دلوقتي. حاول تاني.'});
}else{doSave(KA.d||null)}
}
function listShell(){
return '<div class="phead"><div class="ptitle"><h2>المستفيدون</h2><small>حسابات دفع للموردين والموظفين وأوامر الدفع</small></div>'+
'<div class="acts" style="margin:0"><button class="b g" id="bnReload" type="button">تحديث</button><button class="b p" id="bnNew" type="button">مستفيد جديد</button></div></div>'+
'<div class="card sec"><div class="sbox" style="max-width:280px;margin-bottom:10px"><input class="ctl" id="bnQ" placeholder="ابحث بالاسم أو الكود"></div>'+
'<div id="bnBody" class="mut">بيتم التحميل…</div></div>';
}
function paintList(){
var b=document.getElementById('bnBody');if(!b)return;
var rows=window.__bensView||window.__bens||[];
if(window.__bensErr){b.innerHTML='<div style="color:#dc2626">تعذّر تحميل المستفيدين: '+esc2(window.__bensErr)+'</div>';return}
if(!rows.length){b.innerHTML='<div class="mut" style="text-align:center;padding:24px">مفيش مستفيدين مسجلين. اضغط «مستفيد جديد» وأول مستفيد هيظهر هنا.</div>';return}
var h='<div class="tw"><table style="width:100%"><thead><tr><th>الكود</th><th>الاسم</th><th>الهاتف</th><th>البنك</th><th>الحساب</th><th>الحالة</th><th></th></tr></thead><tbody>';
rows.forEach(function(x){
h+='<tr><td dir="ltr">'+esc2(x.code||'')+'</td><td>'+esc2(x.name||'لم يُسجَّل')+'</td>'+
'<td dir="ltr">'+esc2(x.phone||'')+'</td><td>'+esc2(x.bankName /* عقد مختلط — الاحتياطى مقصود */ ||x.bank_name||'')+'</td>'+
'<td dir="ltr">'+esc2(x.accountNumber /* عقد مختلط — الاحتياطى مقصود */ ||x.account_number||'')+'</td>'+
'<td>'+(x.active===false?'موقوف':'نشط')+'</td>'+
'<td><button class="b g" type="button" data-bnedit="'+esc2(x.id)+'">تعديل</button></td></tr>';
});
h+='</tbody></table></div>';
b.innerHTML=h;
}
function loadBens(){
var b=document.getElementById('bnBody');if(b)b.innerHTML='<div class="mut">بيتم التحميل…</div>';
call('rpc_beneficiaries_list',{p_search:null,p_page:1,p_size:200})
.then(function(r){window.__bens=rowsOf(r);window.__bensView=null;window.__bensErr=null;paintList()})
.catch(function(e){window.__bens=[];window.__bensErr=errText(e);paintList()});
}
function install(){
try{if(typeof LISTS!=='undefined'&&LISTS['beneficiaries']){window.__benOldList=LISTS['beneficiaries'];delete LISTS['beneficiaries']}}catch(e){try{window.__swallow&&window.__swallow('L13349',e)}catch(_){}}
PAGES['beneficiary-new']={t:'مستفيد جديد',sec:'المالية',up:'beneficiaries',html:function(){setTimeout(mount,10);return '<div class="mut">بيتم التحميل…</div>'}};
PAGES['beneficiaries']={t:'المستفيدون',sec:'المالية',up:'bank-accounts',html:function(){setTimeout(loadBens,60);return listShell()}};
}
document.addEventListener('click',function(ev){
if(route()!=='beneficiary-new')return;
var t=ev.target;if(!t||!t.closest)return;
if(t.closest('#bfSave')){ev.preventDefault();ev.stopPropagation();save();return}
if(t.closest('#bfBack')){ev.preventDefault();ev.stopPropagation();window.__benRow=null;try{openRoute('beneficiaries')}catch(e){try{window.__swallow&&window.__swallow('L13357',e)}catch(_){}}return}
},true);
/* «مستفيد جديد» فى أمر الدفع يفتح نفس الشاشة بدل فورم تانى */
/* v703d: المعالج القديم بتاع #poBenNew -> beneficiary-new اتشال — كان كود ميت */
install();
document.addEventListener('click',function(ev){
if(route()!=='beneficiaries')return;
var t=ev.target;if(!t||!t.closest)return;
if(t.closest('#bnReload')){ev.preventDefault();loadBens();return}
if(t.closest('#bnNew')){ev.preventDefault();window.__benRow=null;try{openRoute('beneficiary-new')}catch(e){try{window.__swallow&&window.__swallow('L13366',e)}catch(_){}};return}
var e=t.closest('[data-bnedit]');
if(e){ev.preventDefault();var id=e.getAttribute('data-bnedit');var rows=window.__bens||[];
for(var i=0;i<rows.length;i++){if(String(rows[i].id)===String(id)){window.__benRow=rows[i];break}}
try{openRoute('beneficiary-new')}catch(e2){try{window.__swallow&&window.__swallow('L13370',e2)}catch(_){}};return}
},true);
document.addEventListener('input',function(ev){
if(route()!=='beneficiaries')return;
var t=ev.target;if(t&&t.id==='bnQ'){
var q=String(t.value||'').trim().toLowerCase();
var all=window.__bens||[];
window.__bensView=all.filter(function(x){return !q||String(x.name||'').toLowerCase().indexOf(q)>=0||String(x.code||'').toLowerCase().indexOf(q)>=0});
paintList();
}
},true);
})();

;

/* v263: (١) إزاحة القاهرة محسوبة من التاريخ (توقيت صيفى) (٢) زراير ربح/خسارة على rpc_crm_opportunity_close */
(function(){
if(window.__v263)return; window.__v263=1;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L13389',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data))||[]}
function pick(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]]!=null&&o[ks[i]]!=='')return o[ks[i]]}return null}
function norm(s){return String(s==null?'':s).replace(/\s+/g,' ').trim()}

/* ---------- (١) إزاحة القاهرة ---------- */
window.cairoOffset=function(iso){
try{
var d=new Date(String(iso)+'T12:00:00Z');
if(isNaN(d.getTime()))return '+02:00';
var parts=new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',timeZoneName:'longOffset'}).formatToParts(d);
var tz='';parts.forEach(function(p){if(p.type==='timeZoneName')tz=p.value});
var m=/GMT([+-]\d{2}:\d{2})/.exec(tz);
return m?m[1]:'+02:00';
}catch(e){return '+02:00'}
};

/* ---------- (٢) ربح/خسارة ---------- */
var STAGES=null,OPPS=null,BUSY=false;
async function data(){
if(STAGES&&OPPS)return;
try{var s=await call('rpc_crm_opp_stages_list',{p_search:null,p_page:1,p_size:200});STAGES=rowsOf(s)}catch(e){STAGES=[]}
try{var o=await call('rpc_crm_opportunities_list',{p_status:null,p_search:null,p_page:1,p_size:200});OPPS=rowsOf(o)}catch(e){OPPS=[]}
}
function stageName(flag){
if(!STAGES)return null;
for(var i=0;i<STAGES.length;i++){if(flag==='won'?STAGES[i].isWon:STAGES[i].isLost)return STAGES[i].name}
return null;
}
function oppByNumber(num){
if(!OPPS)return null;
for(var i=0;i<OPPS.length;i++){if(norm(pick(OPPS[i],['number']))===norm(num))return OPPS[i]}
return null;
}
function inject(){
if(route()!=='sales-path')return;
var box=document.getElementById('crmOpps');if(!box)return;
var tb=box.querySelector('tbody');if(!tb)return;
var head=box.querySelector('thead tr');
if(head&&!head.querySelector('[data-closeh]')){var th=document.createElement('th');th.setAttribute('data-closeh','1');th.textContent='إغلاق';head.appendChild(th)}
[].slice.call(tb.querySelectorAll('tr')).forEach(function(tr){
if(tr.querySelector('[data-closw]'))return;
var cells=tr.querySelectorAll('td');if(cells.length<2)return;
var num=(cells[0].textContent||'').trim();
var op=oppByNumber(num);
var td=document.createElement('td');
if(!op){td.innerHTML='<span class="mut" style="font-size:11px">—</span>'}
else{
td.innerHTML='<button class="b g" type="button" data-closw="'+esc2(op.id)+'" style="margin-inline-end:4px">ربح</button>'+
'<button class="b g" type="button" data-closl="'+esc2(op.id)+'" style="color:#b91c1c;border-color:#f3b4b4">خسارة</button>';
}
tr.appendChild(td);
});
}
function closeOpp(id,kind){
var st=stageName(kind);
if(!st){say(kind==='won'?'مفيش مرحلة «كسبانة» معرّفة. عرّفها من إعدادات إدارة العملاء.':'مفيش مرحلة «خسارة» معرّفة. عرّفها من إعدادات إدارة العملاء.');return}
if(BUSY)return;
if(kind==='lost'){
var reason=window.__askSync('opp-lost','سبب الخسارة (مطلوب):','',function(){closeOpp(id,kind)});
if(reason===undefined||reason===null)return;
reason=String(reason).trim();
if(!reason){say('سبب الخسارة مطلوب عشان تقفل الصفقة خسرانة');return}
BUSY=true;
call('rpc_crm_opportunity_close',{p_id:id,p_status:st,p_lost_reason:reason})
.then(function(){BUSY=false;STAGES=null;OPPS=null;say('اتقفلت الصفقة خسرانة · '+st);reload()})
.catch(function(e){BUSY=false;say('مقدرناش نقفل الصفقة: '+errText(e))});
return;
}
BUSY=true;
call('rpc_crm_opportunity_close',{p_id:id,p_status:st,p_lost_reason:null})
.then(function(){BUSY=false;STAGES=null;OPPS=null;say('اتقفلت الصفقة كسبانة · '+st);reload()})
.catch(function(e){BUSY=false;say('مقدرناش نقفل الصفقة: '+errText(e))});
}
function reload(){
var b=document.getElementById('crmReload');if(b){b.click();return}
try{openRoute('sales-path')}catch(e){try{window.__swallow&&window.__swallow('L13467',e)}catch(_){}}
}
document.addEventListener('click',function(ev){
if(route()!=='sales-path')return;
var t=ev.target;if(!t||!t.closest)return;
var w=t.closest('[data-closw]'),l=t.closest('[data-closl]');
if(w){ev.preventDefault();ev.stopPropagation();closeOpp(w.getAttribute('data-closw'),'won');return}
if(l){ev.preventDefault();ev.stopPropagation();closeOpp(l.getAttribute('data-closl'),'lost');return}
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__v263o){
window.openRoute=function(r){var ret=_o.apply(this,arguments);
if(r==='sales-path'){STAGES=null;OPPS=null;data().then(function(){[400,1200,2400].forEach(function(x){setTimeout(function(){try{inject()}catch(e){try{window.__swallow&&window.__swallow('L13479',e)}catch(_){}}},x)})})}
return ret};
window.openRoute.__v263o=1;
}
setInterval(function(){try{if(route()==='sales-path')inject()}catch(e){try{window.__swallow&&window.__swallow('L13483',e)}catch(_){}}},1100);
})();

;

/* v264: ربط شاشة حقوق الملكية بالدوال الحقيقية:
   rpc_equity_statement(p_from,p_to) · rpc_profit_distribute(...) · rpc_profit_distribution_cancel(p_month_label,p_reason) */
(function(){
if(window.__eq264)return; window.__eq264=1;
var DATA=null,ERR='',BUSY=false,LASTDIST=null;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L13494',e)}catch(_){}}}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function n0(v){var n=Number(String(v==null?'':v).replace(/[^\d.\-]/g,''));return isFinite(n)?n:0}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return '0.00';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
function dtVal(id){var el=document.getElementById(id);return window.__dtVal?window.__dtVal(el):(el?String(el.value||''):'')}
function today(){var d=new Date();var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function firstOfYear(){return new Date().getFullYear()+'-01-01'}

function render(){
var host=document.getElementById('screen');if(!host)return;
var dist=document.getElementById('eqDist'),canc=document.getElementById('eqCancel');
if(dist)dist.disabled=false;if(canc)canc.disabled=false;
var from=document.getElementById('eqFrom'),to=document.getElementById('eqTo');
if(from)from.disabled=false;if(to)to.disabled=false;
var body=document.getElementById('eqBody');
var err=document.getElementById('eqErr');
if(ERR){if(body)body.innerHTML='<div style="color:#dc2626;padding:14px">'+esc2(ERR)+'</div>';return}
if(!DATA){return}
var t=DATA.totals||{};
var GLX=DATA.gl||{};
var cards=host.querySelectorAll('#screen > div[style*="display:flex"] .card');
/* الكروت */
var row=document.getElementById('eqCards');
if(row){
row.innerHTML=
'<div class="card" style="padding:12px 14px;min-width:180px;flex:1;border-inline-start:4px solid #2563eb"><div class="mut" style="font-size:11.5px">إجمالي حقوق الملكية</div><div style="font-weight:700;font-size:19px;margin-top:4px">'+money(t.netShareTotal)+'</div></div>'+
'<div class="card" style="padding:12px 14px;min-width:180px;flex:1;border-inline-start:4px solid #15803d"><div class="mut" style="font-size:11.5px">رأس المال</div><div style="font-weight:700;font-size:19px;margin-top:4px">'+money(t.capitalIn)+'</div></div>'+
'<div class="card" style="padding:12px 14px;min-width:180px;flex:1;border-inline-start:4px solid #b45309"><div class="mut" style="font-size:11.5px">إجمالي الأرباح المحتجزة</div><div style="font-weight:700;font-size:19px;margin-top:4px">'+money(DATA.undistributedProfit)+'</div><div class="mut" style="font-size:11px;margin-top:3px">منها غير موزّع: '+(DATA.undistributedProfit==null?'لم يُسجَّل':money(DATA.undistributedProfit))+'</div></div>';
   var _dis=n0(t.distributedProfit),_out=n0(t.capitalOut),_cap=n0(t.capitalIn),_tot=n0(t.netShareTotal);
   var _unt=_tot-(_cap+_dis-_out);
   row.insertAdjacentHTML('beforeend','<div class="card" style="padding:12px 14px;min-width:180px;flex:1;border-inline-start:4px solid #7c3aed"><div class="mut" style="font-size:11.5px">أرباح موزّعة للشركاء</div><div style="font-weight:700;font-size:19px;margin-top:4px">'+money(_dis)+'</div></div>');
   row.insertAdjacentHTML('beforeend','<div class="card" style="padding:12px 14px;min-width:180px;flex:1;border-inline-start:4px solid #b91c1c"><div class="mut" style="font-size:11.5px">مسحوبات الشركاء</div><div style="font-weight:700;font-size:19px;margin-top:4px">'+money(_out)+'</div></div>');
   if(GLX.glDrawings!=null||t.drawingsTotal!=null){row.insertAdjacentHTML('beforeend','<div class="card" style="padding:12px 14px;min-width:180px;flex:1;border-inline-start:4px solid #0891b2"><div class="mut" style="font-size:11.5px">مسحوبات الشركاء من الدفاتر (GL)</div><div style="font-weight:700;font-size:19px;margin-top:4px">'+money(GLX.glDrawings)+'</div>'+(t.drawingsTotal!=null?('<div class="mut" style="font-size:11.5px;margin-top:2px">إجمالي مسحوبات الشركاء: '+money(t.drawingsTotal)+'</div>'):'')+'</div>')}
   if(Math.abs(_unt)>0.009){row.insertAdjacentHTML('beforeend','<div class="card" style="padding:12px 14px;min-width:180px;flex:1;border-inline-start:4px solid #6b7280"><div class="mut" style="font-size:11.5px">أرصدة شركاء بدون حركات</div><div style="font-weight:700;font-size:19px;margin-top:4px">'+money(_unt)+'</div><div class="mut" style="font-size:11px;margin-top:3px">رصيد على الشريك من غير حركة رأس مال مسجلة</div></div>');}
   var _fo=document.getElementById('eqFormula'); if(_fo)_fo.remove();
   row.insertAdjacentHTML('afterend','<div id="eqFormula" class="mut" style="font-size:12px;margin:6px 0 0">الإجمالي '+money(_tot)+' = رأس المال المدفوع '+money(_cap)+' + الأرباح الموزّعة '+money(_dis)+' − المسحوبات '+money(_out)+(Math.abs(_unt)>0.009?(' + أرصدة بدون حركات '+money(_unt)):'')+'</div>');
}
try{var __old=document.getElementById('eqCardsOld');if(__old)__old.style.display='none';}catch(e){try{window.__swallow&&window.__swallow('L13533',e)}catch(_){}}
/* اخفاء صف الكروت الثابت القديم (اللى فيه «لم يُسجَّل») */
try{
var host0=document.getElementById('screen');
[].slice.call(host0.children).forEach(function(ch){
if(ch.id==='eqCards')return;
if(ch.style&&ch.style.display==='flex'&&/لم يُسجَّل/.test(ch.textContent||'')&&/إجمالي حقوق الملكية/.test(ch.textContent||'')){ch.style.display='none'}
});
}catch(e){try{window.__swallow&&window.__swallow('L13541',e)}catch(_){}}
/* تحذير المطابقة */
var rec=document.getElementById('eqRecon');
var d=(DATA.reconDiffDetail||{}).diff;
if(rec){
if(d!=null&&Math.abs(n0(d))>0.009){
rec.style.display='block';
rec.innerHTML='<b style="color:#b91c1c">فرق مطابقة بين الدفاتر وأرصدة الشركاء</b>'+
'<div style="margin-top:6px;font-size:13px">الدفاتر بتقول <b>'+money((DATA.reconDiffDetail||{}).glCapital)+'</b> · أرصدة الشركاء <b>'+money((DATA.reconDiffDetail||{}).partnersBalanceTotal)+'</b> · الفرق <b style="color:#b91c1c">'+money(d)+'</b></div>';
}else{rec.style.display='block';rec.style.borderColor='#15803d';rec.style.background='#f0fdf4';rec.innerHTML='<b style="color:#15803d">مطابق ✓</b><div style="margin-top:4px;font-size:13px;color:#166534">أرصدة الشركاء مطابقة للدفاتر — فرق المطابقة '+money(d==null?0:d)+'</div>'}
}
/* جدول الشركاء */
var ps=DATA.rows||DATA.partners||[];
var hasGl=false;for(var _gi=0;_gi<ps.length;_gi++){if(ps[_gi].drawings!=null){hasGl=true;break}}
if(!hasGl&&GLX.glDrawings!=null)hasGl=true;
if(body){
if(!ps.length){body.innerHTML='<div class="mut" style="padding:18px;text-align:center">مفيش شركاء مسجلين. ضيف شركاء من شاشة الشركاء الأول، وبعدها الأرقام هتظهر هنا.</div>'}
else{
var h='<div class="tw"><table style="width:100%"><thead><tr><th>الشريك</th><th>نسبة الملكية</th><th>نسبة الأرباح</th><th>رأس مال مدفوع</th><th>مسحوبات</th>'+(hasGl?'<th>مسحوبات (GL)</th>':'')+'<th>الرصيد</th><th>نصيبه من الأرباح</th><th>صافي حصته</th></tr></thead><tbody>';
ps.forEach(function(p){
h+='<tr><td>'+esc2(p.name||'لم يُسجَّل')+'</td>'+
'<td dir="ltr">'+(p.ownershipPercent==null?'لم يُسجَّل':n0(p.ownershipPercent).toFixed(2)+'%')+'</td>'+
'<td dir="ltr">'+(p.profitSharePercent==null?'لم يُسجَّل':n0(p.profitSharePercent).toFixed(2)+'%')+'</td>'+
'<td>'+money(p.capitalIn)+'</td><td>'+money(p.capitalOut)+'</td>'+(hasGl?('<td>'+money(p.drawings)+'</td>'):'')+'<td>'+money(p.balance)+'</td>'+
'<td>'+money(p.shareOfProfit)+'</td><td><b>'+(p.netShare==null?'<span class="mut">لم يُسجَّل</span>':money(p.netShare))+'</b></td></tr>';
});
h+='</tbody></table></div>';
body.innerHTML=h;
}
}
/* الشهور الموزّعة */
var mhost=document.getElementById('eqMonths');
if(mhost){
var list=(window.__eqMonths||[]);
if(window.__eqMonthsErr){mhost.innerHTML='<tr><td colspan="5" class="mut" style="text-align:center;padding:16px">لم يُسجَّل — قايمة الشهور الموزّعة لسه مش متاحة من الداتابيز.</td></tr>'}
else if(!list.length){mhost.innerHTML='<tr><td colspan="5" class="mut" style="text-align:center;padding:16px">مفيش شهور موزّعة فى السنة دى.</td></tr>'}
else{
var h2='';
list.forEach(function(x){
var label=x.monthLabel||'';
var st=x.approvalStatus||'';
var can=(st==='موافق');
h2+='<tr><td>'+esc2(label)+'</td><td>'+money(x.netProfit)+'</td><td>'+money(x.totalDistributed)+'</td>'+
'<td>'+esc2(st||'لم يُسجَّل')+'</td><td>'+(can?('<button class="b g" type="button" data-eqcancel="'+esc2(label)+'" style="color:#b91c1c;border-color:#f3b4b4">إلغاء التوزيع</button>'):'')+'</td></tr>';
});
h2+='';
mhost.innerHTML=h2;
}
}
}
async function load(){
ERR='';
try{
var from=dtVal('eqFrom')||firstOfYear(),to=dtVal('eqTo')||today();
var r=await call('rpc_equity_statement',{p_from:from,p_to:to});
DATA=(Array.isArray(r)?r[0]:r)||{};
window.__eqMonths=null;window.__eqMonthsErr=1;
try{
var yr=String(to).slice(0,4);
var m=await call('rpc_profit_distributions_list',{p_year:yr});
var mm=(Array.isArray(m)?m[0]:m)||{};
window.__eqMonths=(mm.rows||[]);window.__eqMonthsErr=0;
}catch(e){window.__eqMonthsErr=1}
render();
}catch(e){ERR='تعذّر تحميل حقوق الملكية: '+errText(e);render()}
}
function distribute(){
var from=dtVal('eqFrom')||firstOfYear(),to=dtVal('eqTo')||today();
var net=(DATA&&DATA.totals)?n0(DATA.totals.netIncome):null;
var body='<div class="mut" style="margin-bottom:8px">الفترة: <b>'+esc2(from)+'</b> إلى <b>'+esc2(to)+'</b>'+(net==null?'':' · صافي الربح المتوقع: <b>'+money(net)+'</b>')+'</div>'+
'<div class="cols" style="--n:2">'+
'<div class="field2"><label>شهر التوزيع *</label><input class="ctl" id="pdMonth" type="month" dir="ltr" value="'+String(to).slice(0,7)+'"></div>'+
'<div class="field2"><label>تاريخ القيد</label><input class="ctl" id="pdDate" type="date" dir="ltr" value="'+today()+'"></div>'+
'</div><div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="pdNotes"></textarea></div>'+
'<div style="border:1px solid #f59e0b;background:#fffbeb;color:#92400e;font-size:12.5px;padding:8px 10px;border-radius:8px;margin-top:8px"><b>قبل التوزيع:</b> الأفضل تقفل الفترة الأول — التوزيع قبل الإقفال بيطلّع رصيد الأرباح المحتجزة سالب.</div>'+'<div id="pdErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
try{modal('توزيع أرباح',body,'توزيع')}catch(e){say('مقدرناش نفتح النافذة');return}
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;
ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
var err=document.getElementById('pdErr');
var m=g('pdMonth'),d=window.__dtVal(document.getElementById('pdDate'));
if(!/^\d{4}-\d{2}$/.test(m)){if(err)err.textContent='اختار الشهر بالشكل سنة-شهر (YYYY-MM)';return}
if(!d){if(err)err.textContent='تاريخ القيد مطلوب';return}
if(BUSY)return;BUSY=true;b.disabled=true;
call('rpc_profit_distribute',{p_from:from,p_to:to,p_month_label:m,p_entry_date:d,p_notes:g('pdNotes')||null,p_idempotency_key:('dist-'+String(m))})
.then(function(r){BUSY=false;try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L13628',e)}catch(_){}};say('اتعمل التوزيع'+(r&&r.number?(' · '+r.number):''));load()})
.catch(function(e){BUSY=false;b.disabled=false;if(err)err.textContent=errText(e)});
},true);
}
function pickMonthToCancel(){
var list=(window.__eqMonths||[]).filter(function(x){return (x.approvalStatus||'')==='موافق'});
if(!list.length){say('مفيش شهور موزّعة حالتها «موافق» عشان تتلغى');return}
var body='<div class="field2"><label>الشهر</label><select class="ctl" id="pcMonth">'+
list.map(function(x){return '<option value="'+esc2(x.monthLabel||'')+'">'+esc2(x.monthLabel||'')+' · موزّع '+money(x.totalDistributed)+'</option>'}).join('')+
'</select></div><div class="field2" style="margin-top:8px"><label>سبب الإلغاء *</label><input class="ctl" id="pcReason"></div>'+
'<div id="pcErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
try{modal('إلغاء توزيع أرباح',body,'إلغاء التوزيع')}catch(e){say('مقدرناش نفتح النافذة');return}
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev2){
var b=ev2.target.closest&&ev2.target.closest('[data-ok]');if(!b)return;
ev2.preventDefault();ev2.stopPropagation();
var m=document.getElementById('pcMonth'),r=document.getElementById('pcReason');
var label=m?String(m.value||''):'',reason=r?String(r.value||'').trim():'';
var err=document.getElementById('pcErr');
if(!reason){if(err)err.textContent='سبب الإلغاء مطلوب';return}
b.disabled=true;
call('rpc_profit_distribution_cancel',{p_month_label:label,p_reason:reason})
.then(function(){try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L13650',e)}catch(_){}};say('اتلغى توزيع '+label);load()})
.catch(function(e){b.disabled=false;if(err)err.textContent=errText(e)});
},true);
}
function cancelDist(label){
var reason=window.__askSync('dist-cancel','سبب إلغاء توزيع «'+label+'» (مطلوب):','',function(){cancelDist(label)});
if(reason===undefined||reason===null)return;
reason=String(reason).trim();
if(!reason){say('سبب الإلغاء مطلوب');return}
call('rpc_profit_distribution_cancel',{p_month_label:label,p_reason:reason})
.then(function(){say('اتلغى توزيع '+label);load()})
.catch(function(e){say('مقدرناش نلغي: '+errText(e))});
}
/* نبني الهيكل مرة واحدة: كروت + جسم + شهور */
function enhance(){
if(route()!=='equity-dist')return;
var host=document.getElementById('screen');if(!host)return;
if(!document.getElementById('eqCards')){
var cards=document.createElement('div');
cards.id='eqCards';cards.style.cssText='display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px';
var anchor=document.getElementById('eqRecon');
if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(cards,anchor);else host.appendChild(cards);
}
var mb=document.getElementById('eqMonths');
if(!mb){
var old=host.querySelector('.card.sec:last-of-type');
if(old&&/الشهور الموزّعة/.test(old.textContent)){
var tbody=old.querySelector('tbody');
if(tbody){tbody.id='eqMonths';tbody.innerHTML='<tr><td colspan="5" class="mut" style="text-align:center;padding:16px">بيتم التحميل…</td></tr>';}
}
}
if(!document.getElementById('eqErr')){
var e=document.createElement('div');e.id='eqErr';e.style.cssText='color:#dc2626;font-size:12.5px;margin:8px 0';
host.insertBefore(e,host.firstChild?host.firstChild.nextSibling:null);
}
if(!DATA&&!ERR)load();
}
document.addEventListener('click',function(ev){
if(route()!=='equity-dist')return;
var t=ev.target;if(!t||!t.closest)return;
if(t.closest('#eqDist')){ev.preventDefault();ev.stopPropagation();distribute();return}
var c=t.closest('[data-eqcancel]');
if(c){ev.preventDefault();ev.stopPropagation();cancelDist(c.getAttribute('data-eqcancel'));return}
if(t.closest('#eqCancel')){ev.preventDefault();ev.stopPropagation();pickMonthToCancel();return}
},true);
document.addEventListener('change',function(ev){
if(route()!=='equity-dist')return;
var t=ev.target;
if(t&&(t.id==='eqFrom'||t.id==='eqTo')){DATA=null;load()}
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__eq264o){
window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='equity-dist'){DATA=null;ERR='';[200,800].forEach(function(x){setTimeout(function(){try{enhance()}catch(e){try{window.__swallow&&window.__swallow('L13702',e)}catch(_){}}},x)})}return ret};
window.openRoute.__eq264o=1;
}
setInterval(function(){try{if(route()==='equity-dist')enhance()}catch(e){try{window.__swallow&&window.__swallow('L13705',e)}catch(_){}}},1000);
})();

;

/* v269: تحذير الافتتاحى بانر ثابت تحت شريط الوردية (مش توست بيختفى) */
(function(){
if(window.__shiftWarn269)return; window.__shiftWarn269=1;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc2(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi> ج.م'}
window.paintShiftWarn=function(){
if(route()!=='pos-screen')return;
var bar=document.getElementById('posShiftBar');
if(!bar)return;
var w=window.__shiftWarn;
var old=document.getElementById('shiftWarnBox');
if(!w){if(old&&old.parentNode)old.parentNode.removeChild(old);return}
var html='<b>الافتتاحى مش مسجل فى الخزينة.</b> الخزينة فى الدفاتر '+(w.treasury==null?'لم يُسجَّل':money(w.treasury))+
' والافتتاحى '+(w.opening==null?'لم يُسجَّل':money(w.opening))+
' — الفرق هيفضل فى الوردية لحد ما يتسجل.';
if(old){old.innerHTML=html;return}
var d=document.createElement('div');
d.id='shiftWarnBox';
d.setAttribute('role','status');
d.style.cssText='margin:8px 0 0;padding:9px 11px;border:1px solid #f59e0b;border-inline-start:4px solid #f59e0b;background:#fffbeb;color:#92400e;border-radius:8px;font-size:12.5px;line-height:1.8;display:block;box-sizing:border-box;width:100%;max-width:none;flex:0 0 auto';
d.innerHTML=html;
bar.parentNode.insertBefore(d,bar.nextSibling);
};
setInterval(function(){try{if(route()==='pos-screen')window.paintShiftWarn()}catch(e){try{window.__swallow&&window.__swallow('L13733',e)}catch(_){}}},1200);
})();

;

/* v270: توصيل شاشة «أرصدة أول المدة» (opening-balances) — كانت موجودة ومفيش ليها مدخل فى السايدبار.
   + تحويل رسالة رفض فتح الوردية لزرار يفتح الشاشة. */
(function(){
if(window.__ob270)return; window.__ob270=1;
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L13742',e)}catch(_){}}}
function linkBtn(){
if(route()!=='chart-of-accounts')return;
var acts=document.querySelector('#screen .phead .acts');
if(!acts||document.getElementById('obLinkBtn'))return;
var b=document.createElement('button');
b.type='button';b.className='b p';b.id='obLinkBtn';b.textContent='أرصدة أول المدة';
b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{openRoute('opening-balances')}catch(e){try{window.__swallow&&window.__swallow('L13749',e)}catch(_){}}});
acts.insertBefore(b,acts.firstChild);
}
/* زرار إنقاذ فى نافذة فتح الوردية لما الداتابيز ترفض بسبب رصيد الخزينة */
function rescue(){
var ov=document.querySelector('.over');if(!ov)return;
var dups=document.querySelectorAll('#obRescue');if(dups.length){for(var q=1;q<dups.length;q++){dups[q].parentNode&&dups[q].parentNode.removeChild(dups[q])}return}
if(document.getElementById('obRescue'))return;
var txt=String(ov.textContent||'');
if(!/الأرصدة الافتتاحية|أرصدة\s+أول\s+المدة|رصيد الخزينة|الافتتاحى/i.test(txt))return;
var host=ov.querySelector('.field2')||ov;
var d=document.createElement('div');
d.id='obRescue';
d.style.cssText='margin-top:10px;padding:10px;border:1px solid #f59e0b;background:#fffbeb;border-radius:8px;font-size:12.5px;color:#92400e';
d.innerHTML='<div style="margin-bottom:6px">لازم تسجّل رصيد الخزينة الافتتاحى الأول.</div>';
var b=document.createElement('button');
b.type='button';b.className='b p';b.textContent='افتح شاشة أرصدة أول المدة';
b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L13766',e)}catch(_){}};try{openRoute('opening-balances')}catch(e){try{window.__swallow&&window.__swallow('L13766',e)}catch(_){}}});
d.appendChild(b);
if(host.parentNode)host.parentNode.appendChild(d);
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__ob270o){
window.openRoute=function(r){var ret=_o.apply(this,arguments);
if(r==='chart-of-accounts'){[300,1000,2000].forEach(function(t){setTimeout(function(){try{linkBtn()}catch(e){try{window.__swallow&&window.__swallow('L13773',e)}catch(_){}}},t)})}
return ret};
window.openRoute.__ob270o=1;
}
/* v1206: اتشال rescue() — كان بيحقن فى نافذة فتح الوردية «لازم تسجّل رصيد الخزينة الافتتاحى الأول»
   وزرار يودّى على «أرصدة أول المدة». الورْدية بتتقارن بالنقدية المعدودة مش برصيد افتتاحى،
   واللى يروح يسجّل 4,104 هناك بيدخل قيد افتتاح والخزنة تبقى 8,208 لفلوس عنده مرة واحدة. */
setInterval(function(){try{linkBtn()}catch(e){try{window.__swallow&&window.__swallow('L13777',e)}catch(_){}}},1100);
})();

;

/* v272: زرار «مشاركة كشف» على صف العميل بيفتح شاشة مشاركة كشف الحساب بالعميل مختار */
(function(){
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-share-cust]'):null;
  if(!b)return;
  e.preventDefault();e.stopPropagation();
  var id=b.getAttribute('data-share-cust');
  window.__stShareCust=id;
  try{window.openRoute('statement-share')}catch(_){try{window.__swallow&&window.__swallow('L13790',_)}catch(_){}}
  var n=0;
  var t=setInterval(function(){
    var sel=document.getElementById('stCust');
    if(sel&&sel.options&&sel.options.length>1){
      var hit=false;
      for(var i=0;i<sel.options.length;i++){if(sel.options[i].value===id){hit=true;break}}
      if(hit){
        sel.value=id;
        var ph=document.getElementById('stPhone');
        var op=sel.options[sel.selectedIndex];
        if(ph&&!ph.value&&op&&op.getAttribute('data-phone'))ph.value=op.getAttribute('data-phone');
        clearInterval(t);return;
      }
    }
    if(++n>40){clearInterval(t);var er=document.getElementById('stErr');if(er&&!er.textContent)er.textContent='العميل مش موجود فى قايمة العملاء. اختاره من القايمة فوق.'}
  },150);
},true);
})();

;

/* v275: الحالة النشطة فى السايدبار بتتحسب من الـROUTE بعد كل تنقل، والمجموعة بتتفتح لوحدها، وبنود فاضية اتوصلت بشاشاتها */
(function(){
var NAV186=window.ROUTES_ONE||{};/* v1487: alias للمصدر الواحد */
function norm(x){return String(x||'').replace(/\s+/g,' ').trim()}
function routeOfLabel(lbl){
  var l=norm(lbl);
  if(NAV186[l])return NAV186[l];
  try{for(var sec in ROUTES2){var m=ROUTES2[sec];if(m&&m[l])return m[l]}}catch(e){try{window.__swallow&&window.__swallow('L13819',e)}catch(_){}}
  try{if(window.MENU_ROUTES&&MENU_ROUTES[l])return MENU_ROUTES[l]}catch(e){try{window.__swallow&&window.__swallow('L13820',e)}catch(_){}}
  try{if(window.BUY_ROUTES&&BUY_ROUTES[l])return BUY_ROUTES[l]}catch(e){try{window.__swallow&&window.__swallow('L13821',e)}catch(_){}}
  return null;
}
function labelOfRoute(r){
  for(var l in NAV186){if(NAV186[l]===r)return l}
  try{for(var sec in ROUTES2){var m=ROUTES2[sec];for(var l2 in m){if(m[l2]===r)return l2}}}catch(e){try{window.__swallow&&window.__swallow('L13826',e)}catch(_){}}
  return null;
}
function btnForRoute(r){
  var nav=document.getElementById('nav');if(!nav)return null;
  var subs=[].slice.call(nav.querySelectorAll('.sub button'));
  var lbl=labelOfRoute(r);
  if(lbl){var hit=subs.filter(function(b){return norm(b.textContent)===norm(lbl)})[0];if(hit)return hit}
  var t='';
  try{t=(PAGES[r]&&PAGES[r].t)||(LISTS[r]&&LISTS[r].t)||''}catch(e){try{window.__swallow&&window.__swallow('L13835',e)}catch(_){}}
  if(t){var h2=subs.filter(function(b){return norm(b.textContent)===norm(t)})[0];if(h2)return h2}
  return null;
}
function mark(r,btn){
  var nav=document.getElementById('nav');if(!nav)return;
  [].slice.call(nav.querySelectorAll('.on,.current,.parent')).forEach(function(x){x.classList.remove('on','current','parent');x.removeAttribute('aria-current')});
  var b=btn||btnForRoute(r);
  if(!b){
    var up=null;try{up=(PAGES[r]&&PAGES[r].up)||null}catch(e){try{window.__swallow&&window.__swallow('L13844',e)}catch(_){}}
    var hop=0;
    while(up&&hop++<4){b=btnForRoute(up);if(b)break;try{up=(PAGES[up]&&PAGES[up].up)||null}catch(e){up=null}}
  }
  if(!b)return;
  b.classList.add('current');b.setAttribute('aria-current','page');
  var sub=b.closest('.sub');
  if(sub){var h=sub.previousElementSibling;if(h){h.classList.add('parent');h.setAttribute('aria-expanded','true')}}
  var nm=norm((b.querySelector('span')||b).textContent);
  var sec=(sub&&sub.previousElementSibling)?norm(sub.previousElementSibling.title||''):'';
  var h1=document.querySelector('header h1');
  if(h1)h1.textContent=sec?sec+' / '+nm:nm;
}
window.__navMark=mark;
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__nav275){window.openRoute=function(r){
  var base=r,sec=null;
  if(typeof r==='string'&&r.indexOf('?')>0){var p=r.split('?');base=p[0];var m=/section=([a-z]+)/i.exec(p[1]||'');if(m)sec=m[1]}
  if(sec)window.__obSection=sec;
  var ret=_o.apply(this,[base].concat([].slice.call(arguments,1)));
  try{mark(base)}catch(e){try{window.__swallow&&window.__swallow('L13864',e)}catch(_){}}
  return ret};window.openRoute.__nav275=1}
document.addEventListener('click',function(e){
  var b=(e.target&&e.target.closest)?e.target.closest('#nav button'):null;if(!b)return;
  if(b.hasAttribute('data-home'))return;
  if(b.hasAttribute('aria-expanded'))return;
  var lbl=norm(b.textContent);
  var r=routeOfLabel(lbl);
  var dead={'الجودة':'quality','الربط مع المتاجر':'stores','التقارير':'reports'};
  if(!r&&dead[lbl])r=dead[lbl];
  try{if(typeof select==='function')select(b)}catch(_){try{window.__swallow&&window.__swallow('L13874',_)}catch(_){}}
  setTimeout(function(){
    try{if(r&&String(ROUTE)!==r)window.openRoute(r)}catch(e){try{window.__swallow&&window.__swallow('L13876',e)}catch(_){}}
    try{mark(r||String(ROUTE),b)}catch(e){try{window.__swallow&&window.__swallow('L13877',e)}catch(_){}}
  },0);
},true);
})();

;

/* v277: مداخل «أرصدة أول المدة» من المخزون والأصول + التمرير لقسم محدد */
(function(){
var OB_LINKS={'inv-config':['stk','أرصدة أول المدة — المخزون'],'assets':['eq','أرصدة أول المدة — الأصول']};
function inject(){
  var cfg=OB_LINKS[String(ROUTE)];if(!cfg)return;
  if(document.getElementById('obGotoBtn'))return;
  var head=document.querySelector('#screen .phead');if(!head)return;
  var acts=head.querySelector('.acts');
  if(!acts){acts=document.createElement('div');acts.className='acts';head.appendChild(acts)}
  var b=document.createElement('button');b.type='button';b.className='b';b.id='obGotoBtn';b.textContent=cfg[1];
  b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{window.openRoute('opening-balances?section='+cfg[0])}catch(e){try{window.__swallow&&window.__swallow('L13894',e)}catch(_){}}});
  acts.appendChild(b);
}
function jump(){
  var sec=window.__obSection;
  if(!sec)return;
  if(String(ROUTE)!=='opening-balances')return;
  var cell=document.querySelector('#obBody [data-ob-tb="'+sec+'"], #obBody [data-ob-filter="'+sec+'"]');
  if(!cell)return;
  var card=cell.closest('.card')||cell;
  window.__obSection=null;
  try{card.scrollIntoView({block:'start',behavior:'smooth'})}catch(e){try{card.scrollIntoView()}catch(_){try{window.__swallow&&window.__swallow('L13905',_)}catch(_){}}}
  card.classList.add('ob-hit');
  card.style.transition='box-shadow .4s';
  card.style.boxShadow='0 0 0 3px #2f7bf0';
  setTimeout(function(){card.style.boxShadow='';card.classList.remove('ob-hit')},2600);
}
setInterval(function(){try{inject();jump()}catch(e){try{window.__swallow&&window.__swallow('L13911',e)}catch(_){}}},700);
})();

;

/* v284: فورم «إضافة حساب» — اسم + بند الأب + (النوع للجذرى) + تجميعى، والكود بيتولّد من الدالة */
(function(){
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L13919',e)}catch(_){}}}
function codeOf(res){
  try{
    if(Array.isArray(res)&&res.length)return String(res[0].code||'');
    if(res&&res.rows&&res.rows.length)return String(res.rows[0].code||'');
    if(res&&res.code)return String(res.code);
  }catch(e){try{window.__swallow&&window.__swallow('L13925',e)}catch(_){}}
  return '';
}
function openForm(){
  if(!window.SB||typeof SB.rpc!=='function'){say('مفيش اتصال بالداتابيز');return}
  SB.rpc('rpc_accounts_tree',{p_search:null,p_include_zero:true,p_as_of:null}).then(function(res){
    var rows=(res&&res.rows)||[];
    var groups=rows.filter(function(r){return !!r.isGroup||Number(r.childrenCount)>0});
    var opts=groups.map(function(r){return '<option value="'+esc(r.code)+'">'+esc(String(r.code)+' — '+String(r.name||''))+'</option>'}).join('');
    var body='<div class="field2"><label>اسم الحساب *</label><input class="ctl" id="naName" autocomplete="off"></div>'+
      '<div class="field2" style="margin-top:10px"><label>البند الأب *</label><select class="ctl" id="naParent"><option value="">اختر البند الأب…</option>'+opts+'</select></div>'+
      '<label style="display:flex;align-items:center;gap:6px;margin-top:10px;font-size:12.5px"><input type="checkbox" id="naRoot"> حساب جذرى (بدون أب)</label>'+
      '<div class="field2" id="naTypeWrap" style="margin-top:10px;display:none"><label>النوع *</label><select class="ctl" id="naType"><option value="">اختر النوع…</option><option>أصول</option><option>خصوم</option><option>حقوق ملكية</option><option>إيرادات</option><option>مصروفات</option></select></div>'+
      '<label style="display:flex;align-items:center;gap:6px;margin-top:10px;font-size:12.5px"><input type="checkbox" id="naGroup"> حساب تجميعى</label>'+
      '<div class="mut" style="font-size:11.5px;margin-top:8px">الكود بيتولّد تلقائى من كود البند الأب.</div>'+
      '<div id="naErr" style="color:var(--red);min-height:16px;margin-top:6px;font-size:12.5px"></div>';
    modal('إضافة حساب', body, 'إضافة الحساب');
    var ov=document.querySelector('.over');
    if(!ov)return;
    try{ if(window.__coaPresetParent){var ps=ov.querySelector('#naParent');if(ps){ps.value=window.__coaPresetParent}window.__coaPresetParent=null} }catch(e){try{window.__swallow&&window.__swallow('L13944',e)}catch(_){}}
    ov.addEventListener('change',function(ev){
      if(ev.target&&ev.target.id==='naRoot'){
        var w=ov.querySelector('#naTypeWrap'),p=ov.querySelector('#naParent'),on=!!ev.target.checked;
        w.style.display=on?'':'none';
        if(p){p.disabled=on;if(on)p.value=''}
      }
    },true);
    ov.addEventListener('click',function(ev){
      var ok=ev.target&&ev.target.closest?ev.target.closest('[data-ok]'):null;
      if(!ok)return;
      ev.preventDefault();ev.stopImmediatePropagation();
      var err=ov.querySelector('#naErr');
      var nameEl=ov.querySelector('#naName'),parEl=ov.querySelector('#naParent'),typeEl=ov.querySelector('#naType'),grpEl=ov.querySelector('#naGroup'),rootEl=ov.querySelector('#naRoot');
      var name=(nameEl&&nameEl.value||'').trim();
      var root=!!(rootEl&&rootEl.checked);
      var parent=(parEl&&parEl.value||'').trim();
      var type=root?((typeEl&&typeEl.value||'').trim()):'';
      if(!name){if(err)err.textContent='اسم الحساب مطلوب';if(nameEl)nameEl.focus();return}
      if(!root&&!parent){if(err)err.textContent='اختار البند الأب، أو علّم «حساب جذرى»';return}
      if(root&&!type){if(err)err.textContent='اختار النوع للحساب الجذرى';return}
      if(!root){
        var prow=null;
        for(var i=0;i<rows.length;i++){if(String(rows[i].code)===parent){prow=rows[i];break}}
        type=prow?String(prow.type||''):'';
        if(!type){if(err)err.textContent='مش قادر أحدد نوع البند الأب';return}
      }
      var args={p_name:name,p_type:type,p_parent_code:root?null:parent,p_is_group:!!(grpEl&&grpEl.checked),p_manual_code:null};
      ok.disabled=true;
      SB.rpc('rpc_add_account',args).then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_add_account')}catch(_){}return}
        var code=codeOf(r);
        ov.remove();
        say(code?('اتضاف بكود '+code):'اتضاف الحساب');
        var rl=document.getElementById('coaReload');if(rl){rl.click()}else{try{window.openRoute('chart-of-accounts')}catch(e){try{window.__swallow&&window.__swallow('L13977',e)}catch(_){}}}
      }).catch(function(e){
        ok.disabled=false;
        var raw=(e&&(e.message||e.details||e.hint))||String(e||'');
        if(err)err.textContent=raw||'مش قادر أضيف الحساب';
      });
    },true);
  }).catch(function(e){say('مش قادر أجيب الحسابات')});
}
window.__coaAddForm=openForm;
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-act="coaadd"]'):null;
  if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  openForm();
},true);
})();

;

/* v287: اختيار صف فى الشجرة → أزرار ERPNext (إضافة فرعى · دفتر الأستاذ · تعديل الاسم · تحويل) */
(function(){
var SEL=null;
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L14001',e)}catch(_){}}}
function bar(){
  var host=document.getElementById('coaSel');
  if(!host){
    /* v1501: شريط الإجراءات (#coaSel) مكانش بيتعمل فى أى مكان، فكل أزراره
       (إضافة فرعى · دفتر الأستاذ · تعديل الاسم) كانت كود ميت. بيتبنى هنا أول مرة. */
    var sc=document.getElementById('screen');
    if(sc){
      host=document.createElement('div'); host.id='coaSel'; host.style.margin='0 0 10px';
      /* v1503: كان `sc.insertBefore(host,_ph?_ph.nextSibling:sc.firstChild)` — و`querySelector`
         بيرجّع .phead من أى عمق، فـ`_ph.nextSibling` مش ابن لـ`#screen` مباشرة، وده بيرمى
         NotFoundError: insertBefore. بقى المرجع محسوب بأمان + شبكة أمان. */
      try{
       var _ph=sc.querySelector('.phead');
       var _a=(_ph&&_ph.parentNode===sc)?_ph.nextSibling:null;
       sc.insertBefore(host,_a);
      }catch(_e1){
       try{ sc.insertBefore(host,sc.firstChild) }catch(_e2){ try{ sc.appendChild(host) }catch(_e3){} }
      }
      try{console.log('[v1503] شريط الحساب اتبنى')}catch(_){}
    }
  }
  if(SEL){
    document.querySelectorAll('#screen tr.coa-node').forEach(function(t){
      var on=t.getAttribute('data-coa-code')===SEL.code;
      t.classList.toggle('sel',on);
      t.style.background=on?'var(--active-bg)':'';
    });
  }
  if(!host)return;
  if(!SEL){host.style.display='none';host.innerHTML='';return}
  var g=SEL.group==='1';
  host.style.display='';
  host.innerHTML='<div class="card sec" style="padding:10px 12px"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'+
   '<span style="font-size:12.5px">مختار: <b>'+esc(SEL.name)+'</b> <span class="mut" style="font-size:11px">('+esc(SEL.code)+')</span></span>'+
   '<button class="b p" data-coa-act="child" type="button">إضافة حساب فرعى</button>'+
   '<button class="b" data-coa-act="ledger" type="button">دفتر الأستاذ</button>'+
   '<button class="b" data-coa-act="rename" type="button">تعديل الاسم</button>'+
   (g?'<button class="b" data-coa-act="togroup" type="button" disabled title="مفيش دالة تحويل عندنا">تحويل لمجموعة</button>'
     :'<button class="b" data-coa-act="toungroup" type="button" disabled title="مفيش دالة تحويل عندنا">تحويل لحساب ورقة</button>')+
   '</div></div>';
  try{console.log('[v1502] شريط الحساب ظهر', SEL.code, g?'مجموعة':'ورقة')}catch(_){}
}
window.__coaPick=function(code){
  var tr=document.querySelector('#screen tr.coa-node[data-coa-code="'+String(code).replace(/"/g,'')+'"]');
  if(!tr)return;
  SEL={code:tr.getAttribute('data-coa-code'),id:tr.getAttribute('data-coa-id'),name:tr.getAttribute('data-coa-name'),group:tr.getAttribute('data-coa-group')};
  bar();
};
function clearSel(){
  SEL=null;
  document.querySelectorAll('#screen tr.coa-node.sel').forEach(function(t){t.classList.remove('sel');t.style.background=''});
  bar();
}
document.addEventListener('click',function(e){
  var tw=e.target&&e.target.closest?e.target.closest('[data-coa-tw]'):null;
  if(tw)return;
  var tr=e.target&&e.target.closest?e.target.closest('tr.coa-node'):null;
  if(tr){
    document.querySelectorAll('#screen tr.coa-node.sel').forEach(function(t){t.classList.remove('sel');t.style.background=''});
    tr.classList.add('sel');tr.style.background='var(--active-bg)';
    SEL={code:tr.getAttribute('data-coa-code'),id:tr.getAttribute('data-coa-id'),name:tr.getAttribute('data-coa-name'),group:tr.getAttribute('data-coa-group')};
    bar();
    /* v1502: ضغطة واحدة = تحديد + شريط الأزرار (مفيش نقل). النقل لدفتر الأستاذ بقى
       بالدبل كليك أو من زرار «دفتر الأستاذ» جوه الشريط. */
    return;
  }
  var act=e.target&&e.target.closest?e.target.closest('[data-coa-act]'):null;
  if(act){
    var k=act.getAttribute('data-coa-act');
    if(!SEL)return;
    if(!SEL.id){say('الحساب ده مالوش معرّف فى الشجرة — حدّث الشجرة وجرّب');return}
    if(k==='child'){window.__coaPresetParent=SEL.code;if(window.__coaAddForm)window.__coaAddForm();return}
    if(k==='rename'){
      var ov=document.createElement('div');ov.className='over';
      ov.innerHTML='<div class="modal"><header><h4>تعديل اسم الحساب</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb"><div class="field2"><label>الاسم الجديد</label><input class="ctl" id="rnName" value="'+esc(SEL.name)+'"></div><div id="rnErr" style="color:var(--red);min-height:16px;margin-top:6px;font-size:12.5px"></div></div><div class="mf"><button class="b p" data-rn-ok type="button">حفظ</button><button class="b" data-x type="button">إلغاء</button></div></div>';
      document.body.append(ov);
      ov.addEventListener('click',function(ev){
        if(ev.target===ov||ev.target.closest('[data-x]')){ov.remove();return}
        var ok=ev.target.closest('[data-rn-ok]');
        if(!ok)return;
        ev.preventDefault();ev.stopImmediatePropagation();
        var nm=(ov.querySelector('#rnName').value||'').trim();
        var err=ov.querySelector('#rnErr');
        if(!nm){err.textContent='الاسم مطلوب';return}
        ok.disabled=true;
        SB.rpc('rpc_rename_account',{p_account_id:SEL.id,p_new_name:nm}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_rename_account')}catch(_){}return}
          ov.remove();say('اتعدّل الاسم');
          var rl=document.getElementById('coaReload');if(rl)rl.click();
        }).catch(function(er){
          ok.disabled=false;
          err.textContent=(er&&(er.message||er.details||er.hint))||'مش قادر أعدّل الاسم';
        });
      },true);
      return;
    }
    if(k==='ledger'){window.__ledgerTarget={id:SEL.id,code:SEL.code,name:SEL.name,group:SEL.group};try{window.openRoute('account-ledger')}catch(e){try{window.__swallow&&window.__swallow('L14077',e)}catch(_){}};return}
    if(k==='togroup'||k==='toungroup')return;
    return;
  }
  if(!e.target.closest||!e.target.closest('#coaSel'))clearSel();
},false);
/* v1502: دبل كليك على حساب = يفتح دفتر الأستاذ على طول (السلوك القديم محفوظ). */
if(!window.__coaDbl1502){
 window.__coaDbl1502=1;
 document.addEventListener('dblclick',function(e){
  var tr=e.target&&e.target.closest?e.target.closest('#screen tr.coa-node'):null;
  if(!tr)return;
  e.preventDefault();
  window.__ledgerTarget={id:tr.getAttribute('data-coa-id'),code:tr.getAttribute('data-coa-code'),name:tr.getAttribute('data-coa-name'),group:tr.getAttribute('data-coa-group')};
  try{console.log('[v1502] دبل كليك → دفتر الأستاذ',window.__ledgerTarget.code)}catch(_){}
  try{window.openRoute('account-ledger')}catch(_e){}
 },true);
}
document.addEventListener('click',function(e){
  if(e.target&&e.target.closest&&e.target.closest('[data-act="coaadd"],[data-act="coaexp"],[data-act="coacol"],#coaReload')){clearSel()}
},true);
})();

;

/* v294: شاشة دفتر الأستاذ — من rpc_account_ledger */
(function(){
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function n2(v){var n=Number(v);if(v==null||v===''||!isFinite(n))n=0;return '<bdi dir="ltr">'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
function iso(v){return String(v||'').slice(0,10)}
function today(){var d=new Date();var p=function(x){return (x<10?'0':'')+x};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function yearStart(){var d=new Date();return d.getFullYear()+'-01-01'}

PAGES['account-ledger']={t:'دفتر الأستاذ',sec:'المحاسبة',up:'chart-of-accounts',html:function(){
var t=window.__ledgerTarget||{};
return '<div class="phead"><div class="ptitle"><h2>دفتر الأستاذ</h2><small id="alHead">'+esc(t.name||'')+(t.code?(' · <bdi dir="ltr">'+esc(t.code)+'</bdi>'):'')+'</small></div>'+
'<div class="acts"><span id="alSrc"></span><button class="b g" data-go="chart-of-accounts">رجوع للشجرة</button></div></div>'+
'<div class="card sec" style="margin-bottom:12px"><div class="cols" style="--n:3">'+
'<div class="field2"><label>من تاريخ</label><input class="ctl" type="date" lang="en-GB" id="alFrom" value="'+yearStart()+'"></div>'+
'<div class="field2"><label>إلى تاريخ</label><input class="ctl" type="date" lang="en-GB" id="alTo" value="'+today()+'"></div>'+
'<div class="field2" style="display:flex;align-items:flex-end"><button class="b p" id="alRun" type="button">عرض الحركة</button></div>'+
'</div><div id="alErr" style="color:var(--red);min-height:16px;margin-top:6px;font-size:12.5px"></div></div>'+
'<div id="alOpen" style="margin-bottom:10px"></div>'+
'<div class="tw"><table style="width:100%;min-width:820px"><thead><tr><th style="width:110px">التاريخ</th><th style="width:130px">رقم القيد</th><th id="alAccTh" style="display:none">الحساب</th><th>البيان</th><th style="width:120px">مدين</th><th style="width:120px">دائن</th><th style="width:130px">الرصيد</th></tr></thead><tbody id="alRows"><tr><td colspan="7" class="mut" style="text-align:center;padding:20px">اضغط «عرض الحركة».</td></tr></tbody></table></div>'+
'<div id="alFoot" style="margin-top:10px"></div>';
}};

var LAST=null;
function load(){
  var t=window.__ledgerTarget||{};
  if(!t.id){var e=document.getElementById('alErr');if(e)e.textContent='مفيش حساب محدد. افتح الشاشة من شجرة الحسابات.';return}
  var fromEl=document.getElementById('alFrom'),toEl=document.getElementById('alTo');
  var from=window.__DT?window.__DT.iso(fromEl):(fromEl&&fromEl.value)||'';
  var to=window.__DT?window.__DT.iso(toEl):(toEl&&toEl.value)||'';
  var err=document.getElementById('alErr');if(err)err.textContent='';
  var tb=document.getElementById('alRows');
  if(tb)tb.innerHTML='<tr><td colspan="7" class="mut" style="text-align:center;padding:18px">بيتم التحميل…</td></tr>';
  SB.rpc('rpc_account_ledger',{p_account_id:t.id,p_from:from||null,p_to:to||null}).then(function(res){
    LAST=res||{};
    var acc=LAST.account||{},rows=LAST.rows||[],tot=LAST.totals||{};
    var head=document.getElementById('alHead');
    if(head)head.innerHTML=esc(acc.name||t.name||'')+(acc.code?(' · <bdi dir="ltr">'+esc(acc.code)+'</bdi>'):'')+' · '+esc(iso(LAST.from||from))+' — '+esc(iso(LAST.to||to));
    var grp=!!(acc.isGroup||t.group==='1');
    var th=document.getElementById('alAccTh');if(th)th.style.display=grp?'':'none';
    var op=document.getElementById('alOpen');
    if(op)op.innerHTML='<div class="card sec" style="padding:10px 12px"><span style="font-size:12.5px">الرصيد الافتتاحى: <b>'+n2(LAST.openingBalance)+'</b></span></div>';
    if(!tb)return;
    if(!rows.length){tb.innerHTML='<tr><td colspan="7" class="mut" style="text-align:center;padding:18px">مفيش حركة فى الفترة دى.</td></tr>'}
    else{
      tb.innerHTML=rows.map(function(r,i){
        return '<tr data-al-row="'+i+'" style="cursor:pointer">'+
        '<td><bdi dir="ltr">'+esc(iso(r.entryDate))+'</bdi></td>'+
        '<td><bdi dir="ltr">'+esc(r.entryNumber||'')+'</bdi></td>'+
        (grp?'<td><bdi dir="ltr">'+esc(r.accountCode||'')+'</bdi> '+esc(r.accountName||'')+'</td>':'')+
        '<td>'+esc(r.description||'')+'</td>'+
        '<td>'+n2(r.debit)+'</td><td>'+n2(r.credit)+'</td><td>'+n2(r.balance)+'</td></tr>';
      }).join('');
    }
    var f=document.getElementById('alFoot');
    if(f)f.innerHTML='<div class="card sec" style="padding:10px 12px;display:flex;gap:20px;flex-wrap:wrap;font-size:12.5px">'+
      '<span>عدد الحركات: <b>'+esc(tot.rowCount==null?rows.length:tot.rowCount)+'</b></span>'+
      '<span>إجمالي مدين: <b>'+n2(tot.periodDebit)+'</b></span>'+
      '<span>إجمالي دائن: <b>'+n2(tot.periodCredit)+'</b></span>'+
      '<span>الرصيد الختامى: <b>'+n2(LAST.closingBalance)+'</b></span></div>';
  }).catch(function(e){
    var raw=(e&&(e.message||e.details||e.hint))||String(e||'');
    if(tb)tb.innerHTML='<tr><td colspan="7" style="text-align:center;padding:18px;color:#b91c1c">تعذّر تحميل الحركة: '+esc(raw)+'</td></tr>';
  });
}
var SRC={'الأصول الثابتة':'assets','الخزينة':'bank-accounts','العملاء (مدينون)':'customers','العهدة':'employee-custody','الموردون':'suppliers','المرتبات':'salary-slips','رأس المال':'equity-dist','المصروفات':'cash-expense'};
function srcLink(){
  var host=document.getElementById('alSrc');if(!host)return;
  var t=window.__ledgerTarget||{};
  var nm=String(t.name||'').trim();
  var key=null;
  var noMap=(nm==='المصروفات: إهلاك');
  if(!noMap){for(var k in SRC){if(nm===k||nm.indexOf(k)===0){key=k;break}}}
  host.innerHTML=key?('<button class="b" data-go="'+SRC[key]+'">فتح شاشة «'+key+'»</button>'):'';
}
function wire(){
  srcLink();
  var b=document.getElementById('alRun');
  if(b&&b.getAttribute('data-al')!=='1'){b.setAttribute('data-al','1');b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();load()})}
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__al294){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='account-ledger'){setTimeout(function(){try{wire();load()}catch(e){try{window.__swallow&&window.__swallow('L14180',e)}catch(_){}}},80)}return ret};
  window.openRoute.__al294=1;
}
document.addEventListener('click',function(e){
  var tr=e.target&&e.target.closest?e.target.closest('#screen tr[data-al-row]'):null;
  if(!tr||route()!=='account-ledger')return;
  var i=Number(tr.getAttribute('data-al-row'));
  var row=LAST&&LAST.rows&&LAST.rows[i];
  if(!row)return;
  if(!row.journalEntryId){try{toast('الصف ده مش مربوط بقيد')}catch(_){try{window.__swallow&&window.__swallow('L14189',_)}catch(_){}};return}
  e.preventDefault();e.stopPropagation();
  SB.rpc('rpc_journal_get',{p_id:row.journalEntryId}).then(function(res){
    var d=(res&&typeof res==='object')?res:{};
    var lines=(d.lines||[]);
    var body='<div class="mut" style="font-size:12px;margin-bottom:8px">قيد '+esc(d.number||row.entryNumber||'')+' · '+esc(iso(d.date||row.entryDate))+(d.status?(' · '+esc(window.__arStatus?window.__arStatus(d.status):d.status)):'')+'</div>'+
      (d.description?('<div style="font-size:12.5px;margin-bottom:8px">'+esc(d.description)+'</div>'):'')+
      '<div class="tw"><table style="width:100%"><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th><th>البيان</th></tr></thead><tbody>'+
      (lines.length?lines.map(function(l){return '<tr><td>'+esc(l.accountCode||'')+' '+esc(l.accountName||'')+'</td><td>'+n2(l.debit)+'</td><td>'+n2(l.credit)+'</td><td>'+esc(l.description||'')+'</td></tr>'}).join(''):'<tr><td colspan="4" class="mut" style="text-align:center;padding:14px">مفيش بنود فى الرد.</td></tr>')+
      '</tbody></table></div>'+
      '<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:12.5px"><span>إجمالي مدين: <b>'+n2(d.totalDebit)+'</b></span><span>إجمالي دائن: <b>'+n2(d.totalCredit)+'</b></span></div>';
    try{modal('تفاصيل القيد',body)}catch(e){try{window.__swallow&&window.__swallow('L14200',e)}catch(_){}}
  }).catch(function(er){
    var raw=(er&&(er.message||er.details))||String(er||'');
    try{toast('مش قادر أجيب القيد: '+raw)}catch(_){try{window.__swallow&&window.__swallow('L14203',_)}catch(_){}}
  });
},false);
})();

;

/* v303: شاشة تصنيفات الأصناف — رئيسى/فرعى من rpc_create_category + rpc_item_groups_list */
(function(){
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L14214',e)}catch(_){}}}
function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
function codeOf(g){return String((g&&(g.code||g.group_code))||'')}
function nameOf(g){return String((g&&(g.name||g.group_name))||'')}
function parentOf(g){return String((g&&(g.parentCode /* عقد مختلط — الاحتياطى مقصود */ ||g.parent_code||g.parent))||'')}
function parentIdOf(g){return String((g&&(g.parentId /* عقد مختلط — الاحتياطى مقصود */ ||g.parent_id||''))||'')}
function idOf(g){return String((g&&g.id)||'')}

PAGES['item-categories']={t:'تصنيفات الأصناف',sec:'المخزون',up:'items',html:function(){
return '<div class="phead"><div class="ptitle"><h2>تصنيفات الأصناف</h2><small id="icCount">بيتم التحميل…</small></div>'+
'<div class="acts"><button class="b p" id="icNewRoot" type="button">تصنيف رئيسى</button>'+
'<button class="b g" id="icReload" type="button">تحديث</button></div></div>'+
'<div class="bar2" style="margin:14px 0"><div class="sbox" style="flex:1"><input id="icq" placeholder="ابحث فى التصنيفات..." aria-label="بحث"></div></div>'+
'<div id="icBody" class="mut" style="padding:16px">بيتم التحميل…</div>';
}};

var ROOTS=[],SUBS=[];
function rowHtml(g,depth,isRoot){
  var code=codeOf(g),nm=nameOf(g);
  var kids=SUBS.filter(function(x){
    var pid=parentIdOf(x);
    if(pid&&idOf(g))return pid===idOf(g);
    return parentOf(x)===code;
  });
  var pad=depth*18;
  var out='<div style="padding-inline-start:'+pad+'px;border-bottom:1px solid #eef2f7">'+
   '<div class="list-item" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 4px">'+
    '<span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap">'+
     '<span aria-hidden="true">'+(isRoot?'\uD83D\uDCC1':'\uD83D\uDCC4')+'</span>'+
     '<b>'+esc(code)+'</b> — '+esc(nm)+
     (isRoot?' <span style="display:inline-block;padding:1px 7px;border-radius:6px;background:rgba(127,127,127,.12);font-size:10.5px;font-weight:600">رئيسى</span>':'')+
     (isRoot?'<button class="b" type="button" data-ic-sub="'+esc(code)+'" style="height:22px;padding:0 8px;font-size:11px;border-radius:6px;line-height:1">+ تصنيف فرعى</button>':'')+
    '</span>'+
    '<span style="display:inline-flex;gap:6px"></span>'+
   '</div></div>';
  if(isRoot&&kids.length){out+=kids.map(function(k){return rowHtml(k,depth+1,false)}).join('')}
  return out;
}
function render(){
  var host=document.getElementById('icBody');if(!host)return;
  var q=String((document.getElementById('icq')||{}).value||'').trim().toLowerCase();
  var filt=function(g){return !q||(codeOf(g)+' '+nameOf(g)).toLowerCase().indexOf(q)>=0};
  var roots=ROOTS.filter(filt);
  var cnt=document.getElementById('icCount');
  if(cnt)cnt.textContent=ROOTS.length+' رئيسى · '+SUBS.length+' فرعى';
  if(!roots.length){host.innerHTML='<div class="card sec" style="padding:22px;text-align:center">مفيش تصنيفات لسه. اضغط «تصنيف رئيسى» وابدأ بتصنيف زى «موبيليا».<div style="margin-top:12px"><button class="b p" type="button" data-ic-root="1">تصنيف رئيسى</button></div></div>';return}
  host.innerHTML=roots.map(function(g){return rowHtml(g,0,true)}).join('');
}
function load(){
  var host=document.getElementById('icBody');
  if(host)host.innerHTML='<div class="mut" style="padding:16px">بيتم التحميل…</div>';
  Promise.all([
    SB.rpc('rpc_item_groups_list',{p_search:null,p_type:'رئيسية',p_page:1,p_size:500}).catch(function(e){try{window.__v1505miss&&window.__v1505miss(e)}catch(_){}return []}),
    SB.rpc('rpc_item_groups_list',{p_search:null,p_type:'فرعية',p_page:1,p_size:1000}).catch(function(e){try{window.__v1505miss&&window.__v1505miss(e)}catch(_){}return []})
  ]).then(function(res){
    if(!res)return; /* v1040 */
    ROOTS=rowsOf(res[0]);SUBS=rowsOf(res[1]);
    render();
  }).catch(function(e){
    if(host)host.innerHTML='<div style="color:#b91c1c;padding:16px">تعذّر تحميل التصنيفات: '+esc((e&&e.message)||e)+'</div>';
  });
}
function openForm(kind,parentCode){
  var isSub=kind==='sub';
  var body='<div class="field2"><label>اسم التصنيف *</label><input class="ctl" id="icName" autocomplete="off"></div>'+
   (isSub?('<div class="field2" style="margin-top:10px"><label>التصنيف الرئيسى *</label><select class="ctl" id="icParent">'+ROOTS.map(function(g){return '<option value="'+esc(codeOf(g))+'"'+(codeOf(g)===parentCode?' selected':'')+'>'+esc(codeOf(g)+' — '+nameOf(g))+'</option>'}).join('')+'</select></div>'):'')+
   '<div id="icErr" style="color:var(--red);min-height:16px;margin-top:8px;font-size:12.5px"></div>';
  modal(isSub?'تصنيف فرعى جديد':'تصنيف رئيسى جديد',body,'إضافة');
  var ov=document.querySelector('.over');if(!ov)return;
  ov.addEventListener('click',function(ev){
    var ok=ev.target&&ev.target.closest?ev.target.closest('[data-ok]'):null;
    if(!ok)return;
    ev.preventDefault();ev.stopImmediatePropagation();
    var nm=(ov.querySelector('#icName').value||'').trim();
    var par=isSub?((ov.querySelector('#icParent')||{}).value||''):'';
    var err=ov.querySelector('#icErr');
    if(!nm){err.textContent='اسم التصنيف مطلوب';return}
    if(isSub&&!par){err.textContent='اختار التصنيف الرئيسى';return}
    ok.disabled=true;
    SB.rpc('rpc_create_category',{p_name:nm,p_type:(isSub?'فرعية':'رئيسية'),p_parent_code:(isSub?par:null)}).then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_create_category')}catch(_){}return}
      var row=rowsOf(res)[0]||res||{};
      var code=codeOf(row)||'';
      ov.remove();
      say(code?('اتعمل التصنيف بكود '+code):'اتعمل التصنيف');
      load();
    }).catch(function(e){
      ok.disabled=false;
      err.textContent=((e&&(e.message||e.details||e.hint))||'مش قادر أضيف التصنيف');
    });
  },true);
}
function wire(){
  var a=document.getElementById('icNewRoot');
  if(a&&a.getAttribute('data-ic')!=='1'){a.setAttribute('data-ic','1');a.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();openForm('root')})}
  var b=document.getElementById('icReload');
  if(b&&b.getAttribute('data-ic')!=='1'){b.setAttribute('data-ic','1');b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();load()})}
  var q=document.getElementById('icq');
  if(q&&q.getAttribute('data-ic')!=='1'){q.setAttribute('data-ic','1');q.addEventListener('input',function(){render()})}
}
document.addEventListener('click',function(e){
  if(route()!=='item-categories')return;
  var sub=e.target&&e.target.closest?e.target.closest('[data-ic-sub]'):null;
  if(sub){e.preventDefault();e.stopPropagation();openForm('sub',sub.getAttribute('data-ic-sub'));return}
  var root=e.target&&e.target.closest?e.target.closest('[data-ic-root]'):null;
  if(root){e.preventDefault();e.stopPropagation();openForm('root');return}
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__ic303){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='item-categories'){setTimeout(function(){try{wire();load()}catch(e){try{window.__swallow&&window.__swallow('L14321',e)}catch(_){}}},80)}return ret};
  window.openRoute.__ic303=1;
}
})();

;

/* v304: مدخل لشاشة تصنيفات الأصناف من شاشة الأصناف وفورم الصنف */
(function(){
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
setInterval(function(){
  var r=route();
  if(r!=='items'&&r!=='item-new')return;
  if(document.getElementById('icEntry'))return;
  var head=document.querySelector('#screen .phead');if(!head)return;
  var acts=head.querySelector('.acts');
  if(!acts){acts=document.createElement('div');acts.className='acts';head.appendChild(acts)}
  /* v945: الزرار المكرر «صنف جديد» اتشال — الزرار الأصلى فى الهيدر بيودّى على item-new */
  var b=document.createElement('button');b.type='button';b.className='b';b.id='icEntry';b.textContent='تصنيفات الأصناف';
  b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{window.openRoute('item-categories')}catch(e){try{window.__swallow&&window.__swallow('L14344',e)}catch(_){}}});
  acts.appendChild(b);
},700);
})();

;

/* v305: شاشة إضافة صنف — rpc_add_product / rpc_add_product_with_variants */
(function(){
function route(){try{return (typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):''}catch(e){return ''}}
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L14355',e)}catch(_){}}}
function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
function num(v){var n=Number(String(v==null?'':v).replace(/,/g,''));return isFinite(n)?n:null}

PAGES['item-add']={t:'صنف جديد',sec:'المخزون',up:'items',html:function(){
return '<div class="phead"><div class="ptitle"><h2>صنف جديد</h2><small id="iaCount">بيتم التحميل…</small></div>'+
'<div class="acts"><button class="b g" data-go="items">رجوع للأصناف</button></div></div>'+
'<div class="card sec" style="width:100%;max-width:900px;margin-inline:auto"><div class="cols" style="--n:2">'+
 '<div class="field2"><label>اسم الصنف *</label><input class="ctl" id="iaName" autocomplete="off"></div>'+
 '<div class="field2"><label>الفئة الفرعية *</label><select class="ctl" id="iaSub"><option value="">بيتم التحميل…</option></select></div>'+
 '<div class="field2"><label>السعر الأساسى *</label><input class="ctl" id="iaPrice" inputmode="decimal" placeholder="0.00"></div>'+
 '<div class="field2"><label>الكود اليدوى (٨ أرقام، اختيارى)</label><input class="ctl" id="iaCode" inputmode="numeric" maxlength="8" placeholder="٨ أرقام (اختيارى)"></div>'+
 '</div>'+
 '<div class="field2" style="margin-top:10px"><label>الوصف</label><input class="ctl" id="iaDesc" autocomplete="off"></div>'+
 '<div class="field2" style="margin-top:10px"><label>رابط الصورة (اختيارى)</label><input class="ctl" id="iaImg" dir="ltr" autocomplete="off"></div>'+
 '<div class="mut" style="margin-top:10px;font-size:12px">الصنف بيتعمل بكمية صفر. سجّل الرصيد من شاشة المخزون (رصيد افتتاح أو استلام).</div>'+
 '</div>'+
 '<div class="card sec" style="width:100%;max-width:900px;margin-inline:auto"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap"><h4 style="margin:0;font-size:13.5px">المتغيرات (اختيارى)</h4><small class="mut" style="font-size:11.5px">لو مضفتش ولا متغير، هيتعمل متغير واحد فاضى</small></div>'+
 '<div id="iaVars"></div>'+
 '<div style="margin-top:10px"><button class="b" id="iaAddVar" type="button">إضافة متغير</button></div></div>'+
 '<div id="iaErr" style="color:var(--red);min-height:18px;font-size:12.5px;width:100%;max-width:900px;margin-inline:auto"></div>'+
 '<div class="acts" style="margin-top:6px;width:100%;max-width:900px;margin-inline:auto"><button class="b p" id="iaSave" type="button">حفظ الصنف</button></div>'+
 '<div id="iaOut" style="margin-top:12px;width:100%;max-width:900px;margin-inline:auto"></div>';
}};

var VARS=[];
function varRow(i){
  var v=VARS[i]||{};
  return '<div data-var-row="'+i+'" style="border:1px solid #eef2f7;border-radius:10px;padding:10px 12px;margin-top:10px;background:#fcfdff">'+
   '<div class="cols" style="--n:3">'+
   '<div class="field2"><label>اللون</label><input class="ctl" data-var="color" value="'+esc(v.color||'')+'"></div>'+
   '<div class="field2"><label>المقاس</label><input class="ctl" data-var="size" value="'+esc(v.size||'')+'"></div>'+
   '<div class="field2"><label>التكلفة</label><input class="ctl" data-var="cost" inputmode="decimal" value="'+esc(v.cost==null?'':v.cost)+'"></div>'+
   '</div>'+
   '<div class="cols" style="--n:3;margin-top:8px">'+
   '<div class="field2"><label>سعر خاص</label><input class="ctl" data-var="specialPrice" inputmode="decimal" value="'+esc(v.specialPrice==null?'':v.specialPrice)+'"></div>'+
   '<div class="field2"><label>حد التنبيه</label><input class="ctl" data-var="lowStockThreshold" inputmode="numeric" value="'+esc(v.lowStockThreshold==null?'':v.lowStockThreshold)+'"></div>'+
   '<div class="field2" style="display:flex;align-items:flex-end"><button class="b" type="button" data-var-del="'+i+'" style="height:32px">حذف المتغير</button></div>'+
   '</div></div>';
}
function paintVars(){
  var host=document.getElementById('iaVars');if(!host)return;
  host.innerHTML=VARS.length?VARS.map(function(_,i){return varRow(i)}).join(''):'<div class="mut" style="font-size:12px">مفيش متغيرات.</div>';
}
function collectVars(){
  var out=[];
  var host=document.getElementById('iaVars');if(!host)return out;
  [].slice.call(host.querySelectorAll('[data-var-row]')).forEach(function(row){
    var o={};
    ['color','size','cost','specialPrice','lowStockThreshold'].forEach(function(k){
      var el=row.querySelector('[data-var="'+k+'"]');if(!el)return;
      var val=String(el.value||'').trim();
      if(val==='')return;
      if(k==='color'||k==='size')o[k]=val;else{var n=num(val);if(n!=null)o[k]=n}
    });
    if(Object.keys(o).length)out.push(o);
  });
  return out;
}
function loadSubs(){
  SB.rpc('rpc_item_groups_list',{p_search:null,p_type:'فرعية',p_page:1,p_size:1000}).then(function(res){
    var rows=rowsOf(res),sel=document.getElementById('iaSub');
    if(!sel)return;
    if(!rows.length){sel.innerHTML='<option value="">مفيش فئات فرعية — اعملها من الإعدادات</option>';return}
    sel.innerHTML='<option value="">اختر الفئة الفرعية…</option>'+rows.map(function(g){
      var c=String(g.code||g.group_code||''),n=String(g.name||g.group_name||'');
      return '<option value="'+esc(c)+'">'+esc(c+' — '+n)+'</option>';
    }).join('');
    var cnt=document.getElementById('iaCount');if(cnt)cnt.textContent=rows.length+' فئة فرعية';
  }).catch(function(){
    var sel=document.getElementById('iaSub');if(sel)sel.innerHTML='<option value="">مش قادر أجيب الفئات</option>';
  });
}
function save(){
  var err=document.getElementById('iaErr')||document.getElementById('iaOut')||{textContent:''};err.textContent='';
  var v=function(id){var e=document.getElementById(id);return e?String(e.value==null?'':e.value):''};
  var name=v('iaName').trim();
  var sub=v('iaSub').trim();
  var price=num(v('iaPrice'));
  var manual=v('iaCode').trim();
  var desc=v('iaDesc').trim();
  var img=v('iaImg').trim();
  if(!name){err.textContent='اسم المنتج مطلوب';return}
  if(!sub){err.textContent='اختار الفئة الفرعية';return}
  if(price==null){err.textContent='السعر الأساسى مطلوب ورقم';return}
  if(manual&&!/^[0-9]{8}$/.test(manual)){err.textContent='الكود اليدوي لازم يكون ٨ أرقام بالظبط';return}
  var vars=collectVars();
  var btn=document.getElementById('iaSave');btn.disabled=true;
  var p=vars.length
    ? SB.rpc('rpc_add_product_with_variants',{p_name:name,p_sub_category_code:sub,p_base_price:price,p_variants:vars,p_image:img,p_description:desc,p_manual_code:manual||null})
    : SB.rpc('rpc_add_product',{p_name:name,p_sub_category_code:sub,p_base_price:price,p_image:img,p_description:desc,p_manual_code:manual||null});
  p.then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_add_product')}catch(_){}return}if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_add_product_with_variants')}catch(_){}return}
    btn.disabled=false;
    var code='',vcodes=[];
    if(typeof res==='string')code=res;
    else if(Array.isArray(res)&&res.length)code=String(res[0].code||'');
    else if(res&&typeof res==='object'){
      code=String(res.productCode||res.code||'');
      vcodes=(res.variantCodes||[]).map(String);
    }
    var out=document.getElementById('iaOut');
    if(out)out.innerHTML='<div class="card sec" style="border:1px solid #bbf7d0"><b style="font-size:14px">اتضاف الصنف</b>'+
      (code?('<div style="margin-top:8px">كود المنتج: <b><bdi dir="ltr">'+esc(code)+'</bdi></b></div>'):'')+
      (vcodes.length?('<div style="margin-top:6px;font-size:12.5px">أكواد المتغيرات: '+vcodes.map(function(c){return '<bdi dir="ltr">'+esc(c)+'</bdi>'}).join(' · ')+'</div>'):'')+
      '<div class="mut" style="margin-top:8px;font-size:12px">الكمية صفر. سجّل الرصيد من شاشة المخزون.</div></div>';
    ['iaName','iaPrice','iaCode','iaDesc','iaImg'].forEach(function(id){var el=document.getElementById(id);if(el)el.value=''});
    VARS=[];paintVars();
    if(window.__sayItemSaved)window.__sayItemSaved('اتضاف الصنف',name,code); else say(code?('اتضاف بكود '+code):'اتضاف الصنف');
  }).catch(function(e){
    btn.disabled=false;
    err.textContent=((e&&(e.message||e.details||e.hint))||'مش قادر أضيف الصنف');
  });
}
function wire(){
  var a=document.getElementById('iaAddVar');
  if(a&&a.getAttribute('data-ia')!=='1'){a.setAttribute('data-ia','1');a.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();VARS.push({});paintVars()})}
  var b=document.getElementById('iaSave');
  if(b&&b.getAttribute('data-ia')!=='1'){b.setAttribute('data-ia','1');b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();save()})}
  var host=document.getElementById('iaVars');
  if(host&&host.getAttribute('data-ia')!=='1'){host.setAttribute('data-ia','1');host.addEventListener('click',function(e){
    var d=e.target&&e.target.closest?e.target.closest('[data-var-del]'):null;
    if(!d)return;e.preventDefault();e.stopPropagation();
    VARS.splice(Number(d.getAttribute('data-var-del')),1);paintVars();
  })}
  paintVars();
  loadSubs();
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__ia305){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='item-add'){setTimeout(function(){try{wire()}catch(e){try{window.__swallow&&window.__swallow('L14484',e)}catch(_){}}},80)}return ret};
  window.openRoute.__ia305=1;
}
})();

;

/* v307: context menu بالزر الأيمن على صفوف شجرة الحسابات */
(function(){
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L14494',e)}catch(_){}}}
function reload(){var rl=document.getElementById('coaReload');if(rl){rl.click();return}try{window.openRoute('chart-of-accounts')}catch(e){try{window.__swallow&&window.__swallow('L14495',e)}catch(_){}}}
var MENU=null;
function closeMenu(){if(MENU){try{MENU.remove()}catch(e){try{window.__swallow&&window.__swallow('L14497',e)}catch(_){}}MENU=null}}
function mkItem(label,fn,danger){
  var b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=label;
  b.style.cssText='display:block;width:100%;text-align:start;padding:9px 12px;background:none;border:0;font:inherit;font-size:13px;cursor:pointer;border-radius:8px;color:'+(danger?'var(--red)':'inherit');
  b.addEventListener('mouseenter',function(){b.style.background='rgba(127,127,127,.10)'});
  b.addEventListener('mouseleave',function(){b.style.background='none'});
  b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();closeMenu();fn()});
  return b;
}
function openMenu(x,y,t){
  closeMenu();
  var m=document.createElement('div');m.setAttribute('role','menu');m.id='coaCtx';
  m.style.cssText='position:fixed;z-index:9999;min-width:200px;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 14px 40px rgba(20,30,50,.18);padding:6px';
  var h=document.createElement('div');
  h.textContent=(t.code?t.code+' — ':'')+t.name;
  h.style.cssText='padding:6px 12px 8px;font-size:11.5px;opacity:.65;border-bottom:1px solid var(--line);margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px';
  m.appendChild(h);
  if(String(t.group)==='1'){
    m.appendChild(mkItem('إضافة حساب فرعى',function(){window.__coaPresetParent=t.code;if(window.__coaAddForm)window.__coaAddForm()},false));
  }
  m.appendChild(mkItem('دفتر الأستاذ',function(){window.__ledgerTarget={id:t.id,code:t.code,name:t.name,group:t.group};try{window.openRoute('account-ledger')}catch(e){try{window.__swallow&&window.__swallow('L14517',e)}catch(_){}}},false));
  m.appendChild(mkItem('تعديل الاسم',function(){renameDlg(t)},false));
  m.appendChild(mkItem('حذف الحساب',function(){deleteDlg(t)},true));
  var cv=mkItem('تحويل لمجموعة / لحساب ورقة',function(){},false);
  cv.disabled=true;cv.setAttribute('aria-disabled','true');
  cv.style.opacity='.45';cv.style.cursor='default';
  cv.title='مفيش دالة تحويل في الداتابيز لسه — محتاج قرار محاسبى ودالة جديدة';
  m.appendChild(cv);
  document.body.appendChild(m);
  var w=m.offsetWidth||200,hh=m.offsetHeight||160;
  m.style.left=Math.max(8,Math.min(x,window.innerWidth-w-8))+'px';
  m.style.top=Math.max(8,Math.min(y,window.innerHeight-hh-8))+'px';
  MENU=m;
}
function dlg(title,bodyHtml,okLabel,danger,onOk){
  var ov=document.createElement('div');ov.className='over';
  ov.innerHTML='<div class="modal"><header><h4>'+esc(title)+'</h4><button data-x aria-label="إغلاق">×</button></header>'+
   '<div class="mb">'+bodyHtml+'<div id="cxErr" style="color:var(--red);min-height:16px;margin-top:6px;font-size:12.5px"></div></div>'+
   '<div class="mf"><button class="b p" data-ok type="button"'+(danger?' style="background:var(--red);border-color:var(--red)"':'')+'>'+esc(okLabel)+'</button><button class="b" data-x type="button">إلغاء</button></div></div>';
  document.body.append(ov);
  var btn=ov.querySelector('[data-ok]'),err=ov.querySelector('#cxErr');
  ov.addEventListener('click',function(ev){
    if(ev.target===ov||(ev.target.closest&&ev.target.closest('[data-x]'))){ev.preventDefault();ov.remove();return}
    if(ev.target.closest&&ev.target.closest('[data-ok]')){
      ev.preventDefault();ev.stopImmediatePropagation();
      if(btn.disabled)return;
      btn.disabled=true;
      Promise.resolve().then(function(){return onOk(ov,err,btn)}).catch(function(e){
        btn.disabled=false;
        err.textContent=(e&&(e.message||e.details||e.hint))||'مش قادر أكمّل';
      });
    }
  },true);
  return ov;
}
function renameDlg(t){
  dlg('تعديل اسم الحساب','<div class="field2"><label>الاسم الجديد</label><input class="ctl" id="cxName" value="'+esc(t.name)+'"></div>','حفظ',false,function(ov,err,btn){
    var nm=(ov.querySelector('#cxName').value||'').trim();
    if(!nm){err.textContent='الاسم مطلوب';btn.disabled=false;return}
    return SB.rpc('rpc_rename_account',{p_account_id:t.id,p_new_name:nm}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_rename_account')}catch(_){}return}
      ov.remove();say('اتعدّل الاسم');reload();
    });
  });
}
function deleteDlg(t){
  dlg('حذف الحساب','<div style="font-size:13px;line-height:1.9">هتحذف الحساب <b><bdi dir="ltr">'+esc(t.code)+'</bdi></b> — '+esc(t.name)+'</div>'+
   '<div class="mut" style="font-size:12px;margin-top:6px">الحذف بيترفض لو الحساب ليه أبناء أو رصيده مش صفر.</div>','احذف الحساب',true,function(ov,err,btn){
    return SB.rpc('rpc_delete_account',{p_account_id:t.id}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_delete_account')}catch(_){}return}
      ov.remove();say('اتحذف الحساب');reload();
    });
  });
}
document.addEventListener('contextmenu',function(e){
  var tr=e.target&&e.target.closest?e.target.closest('tr.coa-node'):null;
  if(!tr)return;
  e.preventDefault();e.stopPropagation();
  document.querySelectorAll('tr.coa-node.sel').forEach(function(t){t.classList.remove('sel');t.style.background=''});
  tr.classList.add('sel');tr.style.background='var(--active-bg)';
  openMenu(e.clientX,e.clientY,{
    id:tr.getAttribute('data-coa-id')||'',
    code:tr.getAttribute('data-coa-code')||'',
    name:tr.getAttribute('data-coa-name')||'',
    group:tr.getAttribute('data-coa-group')||'0'
  });
},true);
document.addEventListener('click',function(e){
  if(MENU&&e.target&&MENU.contains(e.target))return;
  closeMenu();
},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu()},true);
window.addEventListener('scroll',closeMenu,true);
window.addEventListener('resize',closeMenu);
})();

;

/* v313: دفتر الأستاذ من القايمة + اختيار الحساب */
(function(){
/* v1484: sleep اتشالت — دالة ميتة. */
function norm(t){return String(t||'').replace(/\s+/g,' ').trim()}
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function addNav(){
  var nav=document.getElementById('nav');if(!nav)return;
  var gs=[].slice.call(nav.querySelectorAll('.item[aria-expanded]'));
  var g=gs.filter(function(b){return norm(b.textContent)==='المحاسبة'})[0];if(!g)return;
  var sub=g.nextElementSibling;if(!sub||!sub.classList.contains('sub'))return;
  var inner=sub.querySelector('div')||sub;
  if(inner.querySelector('[data-v313]'))return;
  var b=document.createElement('button');b.textContent='دفتر الأستاذ';b.setAttribute('data-v313','1');
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();window.__ledgerTarget=null;try{window.openRoute('account-ledger')}catch(err){try{window.__swallow&&window.__swallow('L14606',err)}catch(_){}}},true);
  var anchor=[].slice.call(inner.querySelectorAll('button')).filter(function(x){return norm(x.textContent)==='شجرة الحسابات'})[0];
  if(anchor&&anchor.nextSibling)inner.insertBefore(b,anchor.nextSibling);else inner.appendChild(b);
}
function picker(){
  var t=window.__ledgerTarget||{};
  if(t.id){var old=document.getElementById('alPick');if(old)old.remove();return}
  var from=document.getElementById('alFrom');if(!from)return;
  if(document.getElementById('alPick'))return;
  var card=from.closest('.card');if(!card)return;
  var host=document.createElement('div');host.id='alPick';host.className='card sec';host.style.marginBottom='12px';
  host.innerHTML='<div class="field2"><label>اختار الحساب</label><select class="ctl" id="alPickSel"><option value="">بيتم التحميل…</option></select></div>';
  card.parentNode.insertBefore(host,card);
  var tb=document.getElementById('alRows');
  var er=document.getElementById('alErr');if(er)er.textContent='';
  if(tb)tb.innerHTML='<tr><td colspan="7" class="mut" style="text-align:center;padding:20px">اختار حساب من القايمة فوق عشان تشوف حركته.</td></tr>';
  if(!window.SB||typeof SB.rpc!=='function')return;
  SB.rpc('rpc_accounts_tree',{p_search:null,p_include_zero:true,p_as_of:null}).then(function(res){
    var rows=(res&&res.rows)||[];
    var sel=document.getElementById('alPickSel');if(!sel)return;
    if(!rows.length){sel.innerHTML='<option value="">مفيش حسابات</option>';return}
    sel.innerHTML='<option value="">اختار حساب…</option>'+rows.map(function(r){
      var c=String(r.code==null?'':r.code),n=String(r.name||'');
      return '<option value="'+esc(r.id)+'">'+esc(c)+' — '+esc(n)+'</option>';
    }).join('');
    sel.addEventListener('change',function(){
      var id=sel.value;if(!id)return;
      var row=rows.filter(function(x){return String(x.id)===String(id)})[0]||{};
      window.__ledgerTarget={id:id,code:String(row.code||''),name:String(row.name||''),group:(row.isGroup||Number(row.childrenCount)>0)?'1':'0'};
      try{window.openRoute('account-ledger')}catch(e){try{window.__swallow&&window.__swallow('L14635',e)}catch(_){}}
    });
  }).catch(function(){var sel=document.getElementById('alPickSel');if(sel)sel.innerHTML='<option value="">مش قادر أجيب الحسابات</option>'});
}
function boot(){try{addNav()}catch(e){try{window.__swallow&&window.__swallow('L14639',e)}catch(_){}}try{picker()}catch(e){try{window.__swallow&&window.__swallow('L14639',e)}catch(_){}}}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__v313){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(function(){try{boot()}catch(e){try{window.__swallow&&window.__swallow('L14642',e)}catch(_){}}},90);return ret};
  window.openRoute.__v313=1;
}
window.addEventListener('load',function(){setTimeout(boot,120);setTimeout(boot,900)});
if(document.readyState==='complete'){setTimeout(boot,120)}
})();

;

/* v314: ضغطة مطولة على صفوف الشجرة + تلميح أول مرة */
(function(){
var HINT='coaCtxHint314';
function norm(t){return String(t||'').replace(/\s+/g,' ').trim()}
function rowFrom(t){return t&&t.closest?t.closest('tr.coa-node'):null}
function fireMenu(row,x,y){
  var ev=new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:x,clientY:y,button:2,buttons:2});
  row.dispatchEvent(ev);
}
// قايمة المتصفح: امنعها على الصف نفسه كمان
document.addEventListener('contextmenu',function(e){
  var row=rowFrom(e.target);
  if(!row)return;
  e.preventDefault();e.stopPropagation();
  try{e.returnValue=false}catch(err){try{window.__swallow&&window.__swallow('L14669',err)}catch(_){}}
  try{localStorage.setItem(HINT,'1')}catch(err){try{window.__swallow&&window.__swallow('L14670',err)}catch(_){}}
},true);
// ضغطة مطولة
var timer=null,lp=null;
document.addEventListener('touchstart',function(e){
  var row=rowFrom(e.target);if(!row)return;
  var t=(e.touches&&e.touches[0])||null;if(!t)return;
  lp={row:row,x:t.clientX,y:t.clientY};
  clearTimeout(timer);
  timer=setTimeout(function(){
    if(!lp)return;
    fireMenu(lp.row,lp.x,lp.y);
    lp=null;
  },500);
},{passive:true,capture:true});
function cancel(){clearTimeout(timer);lp=null}
document.addEventListener('touchmove',cancel,{passive:true,capture:true});
document.addEventListener('touchend',cancel,{passive:true,capture:true});
document.addEventListener('touchcancel',cancel,{passive:true,capture:true});
// تلميح أول مرة
function hint(){
  try{if(localStorage.getItem(HINT)==='1')return}catch(e){return}
  var scr=document.getElementById('screen');if(!scr)return;
  var h2=scr.querySelector('h2');if(!h2||norm(h2.textContent)!=='شجرة الحسابات')return;
  if(document.getElementById('coaHint'))return;
  var d=document.createElement('div');
  d.id='coaHint';d.className='mut';d.style.cssText='font-size:12px;margin:2px 0 8px';
  d.textContent='كليك يمين أو ضغطة مطولة على أى حساب تفتح خياراته';
  var head=scr.querySelector('.phead')||h2.parentNode;
  head.parentNode.insertBefore(d,head.nextSibling);
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__v314){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(function(){try{hint()}catch(e){try{window.__swallow&&window.__swallow('L14703',e)}catch(_){}}},110);return ret};
  window.openRoute.__v314=1;
}
window.addEventListener('load',function(){setTimeout(hint,150)});
if(document.readyState==='complete')setTimeout(hint,150);
})();

;

/* v315: إصلاح القايمة (مجموعات فاضية · مكررين · اسم = عنوان · عناوين ناقصة) + هايلايت بالبادئة */
(function(){
/* v1680 (تحضير — غير منشور): 15 بند في القايمة كان data-r بتاعهم null لأن MAP مفيهاش أسمائهم (الاسم موجود في ROUTES_ONE بس، وbuildNav بيقرا MAP لوحدها) — فالنقر مكانش بيعمل حاجة. اتأكدت إن كل المسارات دي موجودة فعلًا في PAGES/LISTS على 1679. */
var MAP_EXTRA={'مرتجعات المشتريات':'purchase-returns','العمل الإضافي':'overtime-new','تعيين الورديات':'shift-assignments','جداول العمل':'work-schedules','شرائح المكافأة':'gratuity-slabs','تسجيل التدريب':'course-enrollments','مراكز العمل':'workstations','مراحل المشاريع':'project-milestones','المواقع':'locations','الفروع':'branches','قنوات البيع':'sales-channels','مكونات الرواتب':'salary-components','هياكل الرواتب':'salary-structures','ضبط المصنع':'company-reset','الربط مع المتاجر':'stores'};
var MAP={"العملاء": "customers", "عروض الأسعار": "quotations", "أوامر البيع": "orders", "إذونات التسليم": "delivery-notes", "فواتير المبيعات": "invoices", "إشعارات دائنة": "credit-notes", "فاتورة نقدية": "cash-invoice", "مناديب المبيعات": "sales-persons", "فرق المبيعات": "sales-teams", "مصروفات المناديب": "rep-expenses", "إعدادات المبيعات": "settings", "الموردون": "suppliers", "أوامر الشراء": "purchase-orders", "إذونات الاستلام": "receipts", "فواتير المشتريات": "purchase-invoices", "إشعارات مدينة": "debit-notes", "مصروفات نقدية": "cash-expense", "إعدادات المشتريات": "buy-config", "الأصناف": "items", "رصيد افتتاحي للمخزون": "opening-inventory", "طلبات المواد": "material-request-new", "الأذون المخزنية": "stock-entries", "الجرد": "stock-count", "تحميل المندوب": "driver-load", "تسوية عهدة المندوبين": "custody-settle", "تسوية المخزون": "reconciliation", "المستودعات": "warehouses", "السيريالات": "serials", "التشغيلات": "lots", "تنبيهات المخزون": "stock-alerts", "إعدادات المخزون": "inv-config", "السائقين": "drivers", "المركبات": "vehicles", "رحلات التوصيل": "trip-new", "تحميل مخزون المركبة": "veh-stock-load", "تسوية الرحلات": "trip-settle", "تسوية الناقل": "carrier-settle", "الأسطول": "fleet", "شاشة البيع": "pos-screen", "فتح نقطة البيع": "pos-opening-new", "إقفال نقطة البيع": "pos-closing-new", "فواتير نقاط البيع": "pos-invoices", "دمج الفواتير": "pos-merge", "إعدادات نقاط البيع": "pos-config", "أرصدة أول المدة": "opening-balances", "سندات القبض والصرف": "payment-new", "الحسابات البنكية والخزائن": "bank-accounts", "المستفيدون": "beneficiaries", "أوامر الدفع": "payment-orders", "عهد الموظفين": "employee-custody", "تسليم نقدية المناديب": "custody-cash", "التسوية البنكية": "bank-recon", "تسوية المدفوعات": "payment-recon", "إلغاء التسوية": "settlement-cancel", "حقوق الملكية وتوزيع الأرباح": "equity-dist", "إعدادات المالية": "fin-settings", "قيود اليومية": "journal-entries", "شجرة الحسابات": "chart-of-accounts", "مراكز التكلفة": "cost-centers", "خطابات المطالبة": "dunning", "إعدادات المحاسبة": "acc-settings", "لوحة التحكم": "crm-dashboard", "المهام والأنشطة": "crm-tasks", "العملاء المحتملين": "leads", "الصفقات": "deals", "جهات الاتصال": "addresses", "أعضاء الفريق": "crm-team", "الحسابات": "accounts", "المهام": "tasks", "الملاحظات": "crm-notes", "سجل المكالمات": "crm-calls", "التقويم": "crm-calendar", "إعدادات إدارة العملاء": "crm-settings", "الموظفون": "employees", "الإجازات والحضور": "leave-hub", "مسيرات الرواتب": "salary-slips", "صرف الرواتب": "payroll", "الخصومات والجزاءات": "deductions", "طلبات الموظفين": "emp-requests", "المتقدمون": "applicants", "عروض العمل": "offers", "التعيين": "onboarding", "قوالب تهيئة الموظفين": "onboarding-tpl", "التنقلات": "transfers", "الترقيات": "promotions", "إنهاء الخدمة": "exits", "التقييمات": "appraisals", "الدورات التدريبية": "trainings", "إعدادات الموارد البشرية": "hr-config", "تكلفة الصنف": "item-costs", "بدء التشغيل": "start-production", "أوامر التشغيل المرحلية": "prod-orders", "أوامر التشغيل": "work-orders", "منصة ورشة العمل": "workshop", "قائمة المواد": "bom", "خطط الإنتاج": "prod-plans", "بطاقات العمل": "job-cards", "جداول الصيانة": "maint-sched", "سجلات الصيانة": "maint-logs", "أوامر إعادة التصنيع": "rework", "سجلات التوقف": "downtime", "إعدادات التصنيع": "mfg-config", "المشاريع": "projects", "سجلات الوقت": "timesheets", "الميزانيات": "budgets", "إعدادات المشاريع": "prj-config", "الأصول": "assets", "حركة الأصول": "asset-moves", "إصلاحات الأصول": "asset-repairs", "صيانة الأصول": "asset-maint", "تعديل قيمة الأصول": "asset-reval", "رسملة الأصول": "asset-cap", "إعدادات الأصول": "assets-config", "العناوين": "addresses", "الدول والمدن": "countries", "المسميات الوظيفية": "job-titles", "الأقسام": "departments", "إعدادات الحسابات": "acc-settings", "التقارير": "reports", "ربط المتجر: إيزي أوردرز": "eo-store", "مصروف نقدي": "cash-expense", "طلب مواد جديد": "material-request-new", "جرد المخزون": "stock-count", "تحميل مندوب": "driver-load", "اللوطات": "lots", "رحلة توصيل جديدة": "trip-new", "قيد فتح نقطة بيع جديد": "pos-opening-new", "قيد إقفال نقطة بيع جديد": "pos-closing-new", "إعدادات نقطة البيع": "pos-config", "دفعة جديدة": "payment-new", "مراجعة كشف البنك": "bank-recon", "كشوف الرواتب": "salary-slips", "تكامل المتاجر الإلكترونية": "stores", "ربط متجر": "store-link", "مركز التقارير": "reports", "سجل المبيعات": "report-sales", "سجل الحضور الشهري": "report-attendance", "رصيد إجازات الموظفين": "report-leave-balance", "الجودة": "quality", "دفتر الأستاذ": "account-ledger"};for(var _mk in MAP_EXTRA){if(!MAP[_mk])MAP[_mk]=MAP_EXTRA[_mk]}
/* v1487: نفس الحكاية — مفيش خريطة هدف تانية مستقلة */
try{ window.__rOne && window.__rOne(MAP) }catch(e){try{window.__swallow&&window.__swallow('L1487map2',e)}catch(_){}}
var GROUPNAMES=['المبيعات','المشتريات','المخزون','إدارة الأسطول','نقاط البيع','المالية','المحاسبة','إدارة العملاء','الموارد البشرية','التصنيع','المشاريع','الأصول','الجودة','الربط مع المتاجر','التقارير','بيانات رئيسية'];
var EXTRA={
 'الإعدادات المتقدمة':[['بيانات الشركة','company-settings']],
 'التقارير':[['مركز التقارير','reports'],['سجل المبيعات','report-sales'],['سجل الحضور الشهري','report-attendance'],['رصيد إجازات الموظفين','report-leave-balance']],
 'الجودة':[['الجودة','quality']],
 'الربط مع المتاجر':[]
};
var RENAME={'مصروفات نقدية':'مصروف نقدي','طلبات المواد':'طلب مواد جديد','الجرد':'جرد المخزون','تحميل المندوب':'تحميل مندوب','التشغيلات':'اللوطات','رحلات التوصيل':'رحلة توصيل جديدة','إعدادات الأسطول':'إعدادات الأسطول','فتح نقطة البيع':'قيد فتح نقطة بيع جديد','إقفال نقطة البيع':'قيد إقفال نقطة بيع جديد','إعدادات نقاط البيع':'إعدادات نقطة البيع','سندات القبض والصرف':'دفعة جديدة','التسوية البنكية':'مراجعة كشف البنك','إعدادات المحاسبة':'إعدادات المحاسبة','مسيرات الرواتب':'كشوف الرواتب','العناوين':'العناوين','المنتجات والخدمات':'المنتجات'};
var DROP={'إدارة العملاء':['المهام'],'الأصول':['سجلات الصيانة']};
var TITLE={'addresses':'العناوين','fleet-config':'إعدادات الأسطول','acc-settings':'إعدادات المحاسبة','settings':'إعدادات المبيعات','crm-calendar':'التقويم'};
var SUBS={'customers/new':'customers','item-new':'items','item-add':'items','item-categories':'items','invoice-view':'invoices','purchase-invoices-new':'purchase-invoices','import':'customers','templates/new':'templates','cost-center-new':'cost-centers','pos-opening':'pos-opening-new','pos-profile-new':'pos-config','vehicle-view':'vehicles','att-calendar':'leave-hub','tax-new':'acc-settings','store-link':'stores'};
function norm(t){return String(t||'').replace(/\s+/g,' ').trim()}
function itemsAll(){return [].slice.call(document.querySelectorAll('#nav .sub button'))}

function buildNav(){
  var nav=document.getElementById('nav');if(!nav)return;
  /* v1679: القايمة بتتعاد رسمها بـinnerHTML بعد الدخول/التنقل، والعلم data-v315 بيفضل '1'
     فـbuildNav كانت بتخرج بدري والقايمة تفضل خام: موديولات من غير بنود متوصلة (زرار ميت).
     بنتأكد إن فيه بنود متوصلة فعلًا، وإلا نعيد البناء. */
  if(nav.getAttribute('data-v315')==='1'){
    var _wired=false;
    try{ _wired = !!nav.querySelector('.sub button[data-r]'); }catch(e){ _wired=false }
    if(_wired) return;
    nav.removeAttribute('data-v315');
  }
  var groups=[],cur=null;
  [].slice.call(nav.children).forEach(function(el){
    if(el.tagName==='BUTTON'&&el.hasAttribute('data-home'))return;
    if(el.tagName==='BUTTON'&&el.classList.contains('item')){
      var t=norm(el.textContent);
      if(el.hasAttribute('aria-expanded')||GROUPNAMES.indexOf(t)>=0){cur={btn:el,name:t,items:[],sub:null};groups.push(cur)}
      else if(cur){cur.items.push(el)}
      return;
    }
    if(el.classList&&el.classList.contains('sub')&&cur){cur.sub=el;[].slice.call(el.querySelectorAll('button')).forEach(function(b){cur.items.push(b)})}
  });
  /* v1596: مجموعة مكررة بنفس الاسم — بنشيل التانية وبنضم بنودها للأولى */
  var _gn={};
  groups=groups.filter(function(g){
    if(_gn[g.name]){ var keep=_gn[g.name];
      g.items.forEach(function(b){ if(!keep.items.some(function(x){return norm(x.textContent)===norm(b.textContent)})) keep.items.push(b); });
      try{ if(g.sub&&g.sub.parentNode)g.sub.parentNode.removeChild(g.sub); }catch(e){}
      try{ if(g.btn&&g.btn.parentNode)g.btn.parentNode.removeChild(g.btn); }catch(e){}
      return false; }
    _gn[g.name]=g; return true;
  });
  // شيل البند المكرر
  groups.forEach(function(g){
    var d=DROP[g.name]||[];
    g.items=g.items.filter(function(b){var t=norm(b.textContent);return d.indexOf(t)<0});
  });
  // أضف بنود المجموعات الفاضية
  groups.forEach(function(g){
    var ex=EXTRA[g.name];if(!ex)return;
    ex.forEach(function(p){
      var has=g.items.some(function(b){return (b.getAttribute('data-r')||'')===p[1]});
      if(has)return;
      var b=document.createElement('button');b.textContent=p[0];b.setAttribute('data-r',p[1]);
      g.items.push(b);
    });
  });
  // اسم البند = عنوان الشاشة + data-r
  groups.forEach(function(g){
    g.items.forEach(function(b){
      var t=norm(b.textContent);
      if(!b.getAttribute('data-orig'))b.setAttribute('data-orig',t);
      if(!b.getAttribute('data-r')){var r=MAP[b.getAttribute('data-orig')]||MAP[t];if(r)b.setAttribute('data-r',r)}
      var nl=RENAME[b.getAttribute('data-orig')];
      if(nl&&norm(b.textContent)!==nl)b.textContent=nl;
    });
  });
  // أعِد الرسم (بدون تغيير ترتيب المجموعات)
  groups.forEach(function(g){
    if(!g.btn.hasAttribute('aria-expanded'))g.btn.setAttribute('aria-expanded','false');
    g.btn.removeAttribute('data-todo');
    nav.appendChild(g.btn);
    if(!g.sub){g.sub=document.createElement('div');g.sub.className='sub';g.sub.innerHTML='<div></div>'}
    var inner=g.sub.querySelector('div')||g.sub;inner.innerHTML='';
    g.items.forEach(function(b){inner.appendChild(b)});
    nav.appendChild(g.sub);
  });
  nav.setAttribute('data-v315','1');
  normalize();
}
function normalize(){
  var nav=document.getElementById('nav');if(!nav)return;
  [].slice.call(nav.querySelectorAll('.sub button')).forEach(function(b){
    if(b.getAttribute('data-r'))return;
    var r=MAP[norm(b.textContent)];if(r)b.setAttribute('data-r',r);
  });
  var seen={};
  [].slice.call(nav.querySelectorAll('.sub button')).forEach(function(b){
    var r=b.getAttribute('data-r');if(!r)return;
    if(seen[r]){try{b.remove()}catch(e){try{window.__swallow&&window.__swallow('L14794',e)}catch(_){}}}else{seen[r]=1}
  });
}
function mark(){
  var r='';try{r=(typeof ROUTE!=='undefined')?String(ROUTE):''}catch(e){try{window.__swallow&&window.__swallow('L14798',e)}catch(_){}}
  if(!r)return;
  var target=SUBS[r]||r;
  var best=null,bestLen=-1;
  itemsAll().forEach(function(b){
    var br=b.getAttribute('data-r');if(!br)return;
    if(br===target){if(br.length>bestLen){best=b;bestLen=br.length}return}
    if(target.indexOf(br+'/')===0||target.indexOf(br+'-')===0||br.indexOf(target+'/')===0){if(br.length>bestLen){best=b;bestLen=br.length}}
  });
  document.querySelectorAll('#nav .sub button.current,#nav .sub button[aria-current]').forEach(function(b){if(b!==best){b.classList.remove('current');b.removeAttribute('aria-current')}});
  if(best){best.classList.add('current');best.setAttribute('aria-current','page');
    var sub=best.closest('.sub');var btn=sub?sub.previousElementSibling:null;
    if(btn&&btn.getAttribute('aria-expanded')!=='true'){document.querySelectorAll('#nav .item[aria-expanded]').forEach(function(x){if(x!==btn)x.setAttribute('aria-expanded','false')});btn.setAttribute('aria-expanded','true')}
  }
}
function fixTitle(){
  var r='';try{r=(typeof ROUTE!=='undefined')?String(ROUTE):''}catch(e){try{window.__swallow&&window.__swallow('L14814',e)}catch(_){}}
  var want=TITLE[r];if(!want)return;
  var scr=document.getElementById('screen');if(!scr)return;
  var h2=scr.querySelector('h2');
  if(!h2){
    var host=scr.querySelector('.ptitle');
    h2=document.createElement('h2');h2.textContent=want;
    if(host){host.insertBefore(h2,host.firstChild)}
    else{var ph=document.createElement('div');ph.className='phead';var pt=document.createElement('div');pt.className='ptitle';pt.appendChild(h2);ph.appendChild(pt);scr.insertBefore(ph,scr.firstChild)}
    return}
  if(norm(h2.textContent)!==want)h2.textContent=want;
}
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('#nav button'):null;if(!b)return;
  if(b.hasAttribute('aria-expanded')){
    e.preventDefault();e.stopPropagation();
    var open=b.getAttribute('aria-expanded')!=='true';
    document.querySelectorAll('#nav .item[aria-expanded]').forEach(function(x){x.setAttribute('aria-expanded','false')});
    b.setAttribute('aria-expanded',open?'true':'false');
    /* v1658: فتح القسم مكنش بينقل لأى شاشة — بعد التوسيع بنفتح أول عنصر فرعى ليه مسار. */
    if(open){
     try{
      var _sub=b.nextElementSibling;
      var _f=_sub&&_sub.querySelector?_sub.querySelector('button[data-r]'):null;
      if(_f){ var _r=_f.getAttribute('data-r'); if(_r) window.openRoute(_r); setTimeout(mark,60) }
      else { navNoScreen(b); }   /* v1679: مفيش شاشة تفتح — نقولها صريح بدل السكوت */
     }catch(err){ try{window.__swallow&&window.__swallow('L14836b',err)}catch(_){} }
    }
    return;
  }
  var r=b.getAttribute('data-r');
  if(r){e.preventDefault();e.stopPropagation();try{window.openRoute(r)}catch(err){try{window.__swallow&&window.__swallow('L14836',err)}catch(_){}};setTimeout(mark,60)}
  else { e.preventDefault();e.stopPropagation();navNoScreen(b); }  /* v1679: موديول من غير مسار */
},true);
/* v1679: زرار قايمة مالوش شاشة = رسالة صريحة، مش زرار ميت */
function navNoScreen(b){
  var nm='';try{ nm=norm(b.textContent) }catch(e){ nm='' }
  try{ if(typeof window.toast==='function') window.toast('«'+(nm||'القسم ده')+'» لسه مفيش فيه شاشة مبنية'); }catch(e){}
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__v315){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(function(){try{buildNav();normalize();fixTitle();mark()}catch(e){try{window.__swallow&&window.__swallow('L14840',e)}catch(_){}}},80);setTimeout(function(){try{fixTitle();mark()}catch(e){try{window.__swallow&&window.__swallow('L14840',e)}catch(_){}}},420);return ret};
  window.openRoute.__v315=1;
}
function boot(){try{buildNav()}catch(e){try{window.__swallow&&window.__swallow('L14843',e)}catch(_){}}try{normalize()}catch(e){try{window.__swallow&&window.__swallow('L14843',e)}catch(_){}}try{fixTitle()}catch(e){try{window.__swallow&&window.__swallow('L14843',e)}catch(_){}}try{mark()}catch(e){try{window.__swallow&&window.__swallow('L14843',e)}catch(_){}}}
window.addEventListener('load',function(){setTimeout(boot,80);setTimeout(boot,900);setTimeout(boot,2000)});
if(document.readyState==='complete')setTimeout(boot,80);
})();

;

/* v316: رسالة أوضح لزرار الحفظ اللى مش متوصّل */
(function(){
if(typeof window.toast!=='function')return;
var _t=window.toast;
window.__lastBtn=null;
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('button'):null;
  if(b)window.__lastBtn=b;
},true);
window.toast=function(m){
  try{
    if(String(m)==='الزرار ده لسه مش متاح'){
      var b=window.__lastBtn;
      if(b&&/حفظ/.test(b.textContent||''))m='الحفظ مش متاح فى الشاشة دى لسه';
    }
  }catch(e){try{window.__swallow&&window.__swallow('L14865',e)}catch(_){}}
  return _t.call(window,m);
};
})();

;

/* v317: توصيل الحفظ — مورد · موظف · مخزن جديد (شاشة جديدة) */
(function(){
function norm(t){return String(t||'').replace(/\s+/g,' ').trim()}
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L14875',e)}catch(_){}}}
function fieldBox(labelStart){
  var labs=[].slice.call(document.querySelectorAll('#screen label'));
  var l=labs.filter(function(x){return norm(x.textContent).indexOf(labelStart)===0})[0];
  if(!l)return null;
  return l.closest('.field2')||l.parentNode;
}
function val(labelStart){
  var b=fieldBox(labelStart);if(!b)return '';
  var el=b.querySelector('input,select,textarea');
  return el?String(el.value||'').trim():'';
}
/* v1484: numv اتشالت — دالة ميتة. */
function selId(labelStart){var b=fieldBox(labelStart);if(!b)return '';var el=b.querySelector('select');if(!el)return '';var v=String(el.value||'').trim();return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-/.test(v)?v:''}
function selText(labelStart){var b=fieldBox(labelStart);if(!b)return '';var el=b.querySelector('select');if(!el)return '';var o=el.options[el.selectedIndex];return o?String(o.textContent||'').trim():''}
/* v1484: dateOrNull اتشالت — دالة ميتة. */
function showEmpStored(rec,args,id){
  try{
    var sc=document.getElementById('screen'); if(!sc)return;
    var r=rec||{};
    function pick(){for(var i=0;i<arguments.length;i++){var v=r[arguments[i]];if(v!=null&&v!=='')return String(v)}return ''}
    var got=[['الاسم',pick('name')],['القسم',pick('department_name','department')],['الدرجة',pick('grade_name','grade')],
             ['نوع الإجازة',pick('leave_type_name','leave_type')],['الحالة',pick('status')],['المرتب',pick('base_salary')]];
    var miss=[];
    if(!pick('department_name','department')&&args.p_department_id)miss.push('القسم');
    if(!pick('grade_name','grade')&&args.p_grade_id)miss.push('الدرجة');
    if(!pick('leave_type_name','leave_type')&&args.p_leave_type_id)miss.push('نوع الإجازة');
    var old=document.getElementById('empStored'); if(old)old.remove();
    var d=document.createElement('div'); d.id='empStored';
    d.style.cssText='background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:12px 14px;margin:0 0 12px';
    d.innerHTML='<div style="font-weight:700;margin-bottom:8px">اللى اتسجل فعلًا فى القاعدة (قراءة بعد الحفظ)</div>'
      +'<div style="font-size:12.5px;line-height:1.9">'+got.map(function(x){return '<div>'+x[0]+': <b>'+String(x[1]||'—')+'</b></div>'}).join('')+'</div>'
      +(miss.length?('<div style="margin-top:8px;color:#b91c1c;font-size:12.5px;font-weight:600">⚠ الحقل ده رجع فاضى رغم إنه اتبعت: '+miss.join(' · ')+'</div>')
                  :'<div style="margin-top:8px;color:#047857;font-size:12.5px;font-weight:600">مطابق لللى اخترته</div>')
      +'<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="b g" data-go="employees">قايمة الموظفين</button>'
      +'<button type="button" class="b" data-go="employee-new">موظف جديد تانى</button></div>';
    sc.insertBefore(d,sc.firstChild);
    try{ d.scrollIntoView({block:'start',behavior:'smooth'}) }catch(e){}
  }catch(e){}
}
function msg(e){return (e&&(e.message||e.details||e.hint))||'مش قادر أحفظ'}
function reload(){var r=String(ROUTE||'');try{window.openRoute(r)}catch(e){try{window.__swallow&&window.__swallow('L14889',e)}catch(_){}}}

var SAVERS={
 'suppliers/new':function(btn){
   var name=val('اسم الشركة')||val('الاسم الأول');
   if(!name){ try{ window.__v1457err(/^اسم الشركة|^الاسم الأول/,'اسم المورد مطلوب') }catch(e){ say('اسم المورد مطلوب') } return }
   /* v1457: لو فيه موبايل لازم يكون صح — الرسالة تحت الحقل والحفظ بيقف */
   var _mob=String(val('رقم الموبايل')||'').trim();
   if(_mob&&!(window.__v1457phoneOk&&window.__v1457phoneOk(_mob))){
    try{ window.__v1457err(/^رقم الموبايل/,'رقم غير صحيح — 11 رقم ويبدأ بـ01 (أو +20 وبعدها 10 أرقام)') }catch(e){ say('رقم الموبايل غير صحيح') }
    return;
   }
   var contact=[val('الاسم الأول'),val('اسم العائلة')].filter(Boolean).join(' ');
   var args={p_name:name,p_contact:contact||null,p_supplier_group:val('مجموعة الموردين')||null,
             p_supplier_type:'شركة',p_country:val('الدولة')||null,
             p_email:val('البريد الإلكتروني')||null,p_mobile_no:val('رقم الموبايل')||null};
   btn.disabled=true;
   SB.rpc('rpc_add_supplier',args).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_add_supplier')}catch(_){}return}
     btn.disabled=false;say('اتضاف المورد: '+name);
     /* v1186: سايبين التوست يبان قبل النقل للقايمة */
     setTimeout(function(){try{window.openRoute('suppliers')}catch(e){try{window.__swallow&&window.__swallow('L14902',e)}catch(_){}}},1300);
   }).catch(function(e){btn.disabled=false;say(msg(e))});
 },
 'employee-new':function(btn){
   var first=val('الاسم الأول'), last=val('اسم العائلة');
   var name=[first,last].filter(Boolean).join(' ');
   if(!name){say('اسم الموظف مطلوب');return}
   /* v1463: القسم والدرجة ونوع الإجازة بقوا اختياريين — القاعدة مفيهاش أقسام، فإجبارهم كان بيمنع
      حفظ أى موظف («مفيش أقسام مسجّلة» + حقل عليه *). لو موجودين بيتبعتوا كـuuid، ولو لأ بيتبعت null. */
   var dept=selId('القسم'), grade=selId('الدرجة'), leave=selId('نوع الإجازة');
   var salary=(function(){var v=(document.getElementById('empSalary')||{}).value;var n=Number(String(v||'').replace(/,/g,''));return (v&&isFinite(n))?n:null})();
   var phone=((document.getElementById('empPhone')||{}).value||'').trim()||null;
   /* v1479: التاريخ كان بيتبعت null — القارئ القديم كان بيقبل ISO بس، والحقل بيرجّع نص dd/mm/yyyy.
      بنقرا data-iso من الحقل أو غلافه، ولو مش مقروء بنمنع الحفظ بدل ما نبعت null. */
   var _hb=(function(){var l=[].slice.call(document.querySelectorAll('label'));for(var i=0;i<l.length;i++){if(String(l[i].textContent||'').trim().replace(/\s*\*$/,'')==='تاريخ الالتحاق')return l[i].parentElement||l[i].closest('.field2')||l[i].closest('div')}return null})();
   var _hIso=(function(){if(!_hb)return null;var el=_hb.querySelector('[data-iso]')||_hb.querySelector('input');if(!el)return null;var iso=el.getAttribute('data-iso')||'';if(/^\d{4}-\d{2}-\d{2}$/.test(iso))return iso;var v=String(el.value||'').trim();if(/^\d{4}-\d{2}-\d{2}$/.test(v))return v;var m=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(m)return m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);return null})();
   try{ console.log('[v1479] hired_at-read',JSON.stringify({found:!!_hb,iso:_hIso})) }catch(e){}
   if(!_hIso){ say('تاريخ الالتحاق مطلوب — اكتب التاريخ الأول'); try{console.warn('[v1479] save-blocked','hired_at-empty')}catch(e){} return }
   var _jt=selText('التسمية'); if(_jt&&/^(مفيش|اختر|بدون|جميع)/.test(String(_jt)))_jt=null;
   function _selByLabel(txt){
    var ls=[].slice.call(document.querySelectorAll('#screen label'));
    for(var i=0;i<ls.length;i++){
     if(String(ls[i].textContent||'').trim().replace(/\s*\*$/,'')===txt){
      var bx=ls[i].closest?ls[i].closest('.field2'):null;
      var s=(bx||ls[i].parentElement).querySelector('select');
      return s?String(s.value||'').trim():'';
     }
    }
    return '';
   }
   function _dateByLabel(txt){
    var ls=[].slice.call(document.querySelectorAll('#screen label'));
    for(var i=0;i<ls.length;i++){
     if(String(ls[i].textContent||'').trim().replace(/\s*\*$/,'')===txt){
      var bx=ls[i].closest?ls[i].closest('.field2'):null;
      var el=(bx||ls[i].parentElement).querySelector('input');
      if(!el)return null;
      var iso=el.getAttribute('data-iso')||'';
      if(/^\d{4}-\d{2}-\d{2}$/.test(iso))return iso;
      var v=String(el.value||'').trim();
      if(/^\d{4}-\d{2}-\d{2}$/.test(v))return v;
      var m=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if(m)return m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);
      return null;
     }
    }
    return null;
   }
   var _g=_selByLabel('الجنس'), _et=_selByLabel('نوع التوظيف'), _bd=_dateByLabel('تاريخ الميلاد');
   var args={p_id:null,p_name:name,p_job_title:_jt,p_base_salary:salary,p_phone:phone,
             p_department_id:dept||null,p_grade_id:grade||null,p_leave_type_id:leave||null,
             p_hired_at:_hIso,p_status:'نشط'};
   if(_g)args.p_gender=_g;
   if(_et)args.p_employment_type=_et;
   if(_bd)args.p_birth_date=_bd;
   try{ console.log('[v1479] emp-args',JSON.stringify(args)) }catch(e){}
   btn.disabled=true;
   SB.rpc('rpc_employee_save',args).then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_employee_save')}catch(_){}return}
     btn.disabled=false;
     var id=(res&&(res.id||res.employee_id||(res.row&&res.row.id)))||'';
     if(!id){ say('القاعدة قبلت الحفظ بس مفيش id راجع — مش قادر أقرا السجل عشان أتأكد'); return }
     SB.rpc('rpc_employee_get',{p_id:id}).then(function(rec){
       say('اتضاف الموظف: '+name);
       try{ showEmpStored(rec||{},args,id) }catch(e){ try{console.warn('[v1480] showEmpStored',e)}catch(_){} }
       /* v1480: ممنوع نجاح صامت — امسح علامات «مطلوب» وارجع للقايمة زى suppliers/new */
       try{ [].slice.call(document.querySelectorAll('#screen .bad')).forEach(function(x){x.classList.remove('bad')}) }catch(e){}
       try{ [].slice.call(document.querySelectorAll('#screen [data-req]')).forEach(function(x){var er=x.querySelector('.err');if(er)er.style.display='none'}) }catch(e){}
       try{ if(window.__LST&&window.__LST.employees)window.__LST.employees.done=false }catch(e){}
       try{ console.log('[v1480] emp-created',JSON.stringify({id:id,name:name})) }catch(e){}
       setTimeout(function(){ try{ window.openRoute('employees') }catch(e){ try{console.warn('[v1480] nav employees',e)}catch(_){} } },1200);
     }).catch(function(e){ say('اتحفظ — بس قراءة السجل رجعت خطأ: '+msg(e)) });
   }).catch(function(e){
     btn.disabled=false;
     var _m=String((e&&(e.message||e.details||e.hint))||e||'');
     say(window.__humanErr?window.__humanErr(_m,'rpc_employee_save',e):msg(e));
   });
 },
 'warehouse-new':function(btn){
   var name=val('اسم المخزن');
   if(!name){say('اسم المخزن مطلوب');return}
   var chk=document.querySelector('#whDefault');
   btn.disabled=true;
   SB.rpc('rpc_add_warehouse',{p_name:name,p_description:val('الوصف')||null,p_location:val('الموقع')||null,p_is_default_online:!!(chk&&chk.checked)})
    .then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_add_warehouse')}catch(_){}return}btn.disabled=false;say('اتضاف المخزن: '+name);try{window.openRoute('warehouses')}catch(e){try{window.__swallow&&window.__swallow('L14919',e)}catch(_){}}})
    .catch(function(e){btn.disabled=false;say(msg(e))});
 }
};
 try{ console.log('[v1479] emp-save-wired',JSON.stringify({where:"SAVERS.employee-new",has:typeof SAVERS["employee-new"]==='function'})); }catch(e){}

// شاشة «مخزن جديد»
PAGES['warehouse-new']={t:'مخزن جديد',sec:'المخزون',up:'warehouses',html:function(){
 return '<div class="phead"><div class="ptitle"><h2>مخزن جديد</h2></div><div class="acts"><button class="b g" data-go="warehouses">رجوع للمستودعات</button></div></div>'+
 '<div class="card sec" style="max-width:820px;margin-inline:auto"><div class="cols" style="--n:2">'+
 '<div class="field2"><label>اسم المخزن *</label><input class="ctl" id="whName" placeholder="مثلاً: المخزن الرئيسي"></div>'+
 '<div class="field2"><label>الموقع</label><input class="ctl" id="whLoc" placeholder="المدينة أو الفرع"></div>'+
 '</div><div class="field2" style="margin-top:10px"><label>الوصف</label><input class="ctl" id="whDesc"></div>'+
 '<label style="display:inline-flex;align-items:center;gap:8px;margin-top:12px;font-size:12.5px"><input type="checkbox" id="whDefault"> مخزن افتراضى للمتاجر الإلكترونية</label>'+
 '</div><div class="acts" style="max-width:820px;margin:10px auto 0"><button class="b p" data-act="save" type="button">حفظ</button></div>';
}};

document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-act="save"]'):null;
  if(!b)return;
  var r='';try{r=String(ROUTE||'')}catch(err){try{window.__swallow&&window.__swallow('L14938',err)}catch(_){}}
  var f=SAVERS[r];if(!f)return;
  /* v1100: ممنوع أى كتابة للقاعدة قبل ما التحقق يعدّى — الراوتر كان بيكتب وبعدين يعتذر */
  if(typeof window.__reqOk==='function'&&!window.__reqOk(document.getElementById('screen'))){try{b.disabled=false}catch(_){};return}
  e.preventDefault();e.stopImmediatePropagation();
  f(b);
},true);

// زرار «مستودع جديد» فى شاشة المستودعات
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__v317){
  window.openRoute=function(){var ret=_o.apply(this,arguments);
    setTimeout(function(){
      try{
        var r=String(ROUTE||'');
        if(r==='warehouses'){
          var b=[].slice.call(document.querySelectorAll('#screen button')).filter(function(x){return norm(x.textContent)==='مستودع جديد'})[0];
          if(b&&b.getAttribute('data-v317')!=='1'){b.setAttribute('data-v317','1');b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();window.openRoute('warehouse-new')},true)}
        }
      }catch(e){try{window.__swallow&&window.__swallow('L14955',e)}catch(_){}}
    },90);
    return ret};
  window.openRoute.__v317=1;
}
})();

;

/* v318: حقول المرتب/الموبايل للموظف + شاشة «خزنة/بنك جديد» */
(function(){
function norm(t){return String(t||'').replace(/\s+/g,' ').trim()}
function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L14967',e)}catch(_){}}}
function msg(e){return (e&&(e.message||e.details||e.hint))||'مش قادر أحفظ'}
function valIn(sel){var el=document.querySelector(sel);return el?String(el.value||'').trim():''}

// (أ) حقول الموظف
function empFields(){
  var sc=document.getElementById('screen');if(!sc||ROUTE!=='employee-new')return;
  if(document.getElementById('empExtra'))return;
  var host=sc.querySelector('.card.sec');if(!host)return;
  var box=document.createElement('div');
  box.id='empExtra';box.className='cols';box.style.cssText='--n:2;margin-top:12px';
  box.innerHTML='<div class="field2"><label>المرتب الأساسى</label><input class="ctl" id="empSalary" inputmode="decimal" placeholder="0.00"></div>'+
                '<div class="field2"><label>الموبايل</label><input class="ctl" id="empPhone" inputmode="tel" placeholder="01xxxxxxxxx"></div>';
  host.appendChild(box);
}

// (ب) شاشة خزنة/بنك جديد
PAGES['treasury-new']={t:'خزنة/بنك جديد',sec:'المالية',up:'bank-accounts',html:function(){
 return '<div class="phead"><div class="ptitle"><h2>خزنة/بنك جديد</h2></div><div class="acts"><button class="b g" data-go="bank-accounts">رجوع</button></div></div>'+
 '<div class="card sec" style="max-width:900px;margin-inline:auto"><div class="cols" style="--n:2">'+
 '<div class="field2"><label>اسم الخزنة/البنك *</label><input class="ctl" id="trName"></div>'+
 '<div class="field2"><label>النوع *</label><select class="ctl" id="trType"><option value="كاش">كاش</option><option value="بنك">بنك</option></select></div>'+
 '<div class="field2"><label>اسم البنك</label><input class="ctl" id="trBank"></div>'+
 '<div class="field2"><label>رقم الحساب</label><input class="ctl" id="trAccNo" dir="ltr"></div>'+
 '<div class="field2"><label>الرصيد الافتتاحى</label><input class="ctl" id="trBal" inputmode="decimal" placeholder="0.00"></div>'+
 '<div class="field2"><label>تاريخ الرصيد</label><input class="ctl" type="date" id="trDate" lang="en-GB"></div>'+
 '</div><div class="field2" style="margin-top:10px"><label>الحساب المحاسبى</label><select class="ctl" id="trAcct"><option value="">بدون تحديد (الدالة تختار)</option></select></div>'+
 '<div id="trErr" style="color:var(--red);font-size:12.5px;min-height:16px;margin-top:8px"></div>'+
 '</div><div class="acts" style="max-width:900px;margin:10px auto 0"><button class="b p" data-act="save" type="button">حفظ</button></div>';
}};
function loadAccounts(){
  var sel=document.getElementById('trAcct');if(!sel||sel.getAttribute('data-loaded')==='1')return;
  if(!window.SB||typeof SB.rpc!=='function')return;
  SB.rpc('rpc_accounts_tree',{p_search:null,p_include_zero:true,p_as_of:null}).then(function(res){
    var rows=(res&&res.rows)||[];
    var leaves=rows.filter(function(r){return !(r.isGroup||Number(r.childrenCount)>0)});
    sel.innerHTML='<option value="">بدون تحديد (الدالة تختار)</option>'+leaves.map(function(r){
      return '<option value="'+esc(String(r.id||''))+'">'+esc(String(r.code||''))+' — '+esc(String(r.name||''))+'</option>';
    }).join('');
    sel.setAttribute('data-loaded','1');
 }).catch(function(e){ sel.setAttribute('data-loaded','0'); window.__loadFailOpt(sel,'تعذّر تحميل شجرة الحسابات — جرّب تانى'); });
}
function saveTreasury(btn){
  var err=document.getElementById('trErr');if(err)err.textContent='';
  var name=valIn('#trName'),type=valIn('#trType');
  if(!name){if(err)err.textContent='اسم الخزنة/البنك مطلوب';return}
  if(type!=='كاش'&&type!=='بنك'){if(err)err.textContent='النوع لازم يكون كاش أو بنك';return}
  var bal=valIn('#trBal').replace(/,/g,'');
  var balN=bal===''?null:Number(bal);
  if(balN!=null&&(!isFinite(balN)||balN<0)){if(err)err.textContent='الرصيد الافتتاحي مينفعش يكون بالسالب';return}
  var args={p_name:name,p_type:type,p_bank_name:valIn('#trBank')||null,p_account_number:valIn('#trAccNo')||null,
            p_opening_balance:balN,p_as_of_date:valIn('#trDate')||null,p_account_id:valIn('#trAcct')||null};
  btn.disabled=true;
  SB.rpc('rpc_add_treasury_account',args).then(function(id){if(window.__v1504ok&&!window.__v1504ok(id)){try{window.__v1504rej(id,'rpc_add_treasury_account')}catch(_){}return}
    btn.disabled=false;
    /* v1510: كان بيطنّش الشاشة على البنوك من غير ما المستخدم يشوف نتيجة — بقى بيعرض نجاح فيه الاسم
       ورقم السجل، والتنقّل بمزاجه من زرار. */
    var _tid=String((Array.isArray(id)?id[0]:id)||'');
    var out=document.getElementById('trOut');
    if(!out){
      out=document.createElement('div'); out.id='trOut';
      var host=document.querySelector('#screen .card.sec')||document.getElementById('screen');
      if(host)host.appendChild(out);
    }
    out.innerHTML='<div class="card sec" style="margin-top:12px;border:1px solid #bbf7d0;background:#f0fdf4;color:#166534;font-size:13px;padding:12px 14px;border-radius:10px">'
      +'<b>اتضافت الخزنة/البنك «'+esc(name)+'»</b>'
      +'<div class="mut" style="margin-top:4px">اتحفظت فعلاً فى القاعدة. رقم السجل: <bdi dir="ltr">'+esc(_tid?_tid.slice(0,8):'لم يُسجَّل')+'</bdi></div>'
      +'<div style="margin-top:10px"><button class="b p" type="button" data-go="bank-accounts">افتح الحسابات البنكية والخزائن</button></div></div>';
    say('اتضافت الخزنة: '+name);
    try{ if(window.__treasReload)window.__treasReload() }catch(e){}
  }).catch(function(e){btn.disabled=false;if(err)err.textContent=msg(e);else say(msg(e))});
}

document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-act="save"]'):null;
  if(!b)return;
  var r='';try{r=String(ROUTE||'')}catch(err){try{window.__swallow&&window.__swallow('L15028',err)}catch(_){}}
  if(r==='treasury-new'){e.preventDefault();e.stopImmediatePropagation();saveTreasury(b);return}
},true);

var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__v318){
  window.openRoute=function(){var ret=_o.apply(this,arguments);
    setTimeout(function(){
      try{
        var r=String(ROUTE||'');
        if(r==='employee-new')empFields();
        if(r==='treasury-new')loadAccounts();
        if(r==='bank-accounts'){
          var host=document.querySelector('#screen .phead .acts');
          if(host&&!document.getElementById('trNewBtn')){
            var b=document.createElement('button');b.type='button';b.className='b p';b.id='trNewBtn';b.textContent='خزنة/بنك جديد';
            b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();window.openRoute('treasury-new')},true);
            host.appendChild(b);
          }
        }
      }catch(e){try{window.__swallow&&window.__swallow('L15048',e)}catch(_){}}
    },120);
    return ret};
  window.openRoute.__v318=1;
}
})();

;

/* v319: تعبئة قوايم الحساب في سطور القيد + تحميل دليل الحسابات لو مش محمّل */
(function(){
function loadCoa(){
  if(window.__coa&&window.__coa.length)return Promise.resolve();
  if(!window.SB||typeof SB.rpc!=='function')return Promise.resolve();
  return SB.rpc('rpc_accounts_tree',{p_search:null,p_include_zero:true,p_as_of:null}).then(function(res){
    var rows=(res&&res.rows)||[];
    if(!rows.length)return;
    window.__coa=rows.map(function(r){
      var grp=!!(r.isGroup||Number(r.childrenCount)>0);
      return [String(r.code==null?'':r.code), String(r.name||''), String(r.type||''), grp?'r0':'', r.balance==null?'':r.balance, r.debit==null?'':r.debit];
    });
 }).catch(function(e){ window.__loadFail('coa','تعذّر تحميل شجرة الحسابات — الشجرة فاضية مش لأن مفيش حسابات.',document.getElementById('screen')); });
}
function refill(){
  var sel=document.querySelectorAll('#screen select');
  var need=false;
  [].slice.call(sel).forEach(function(sl){
    if(sl.dataset&&sl.dataset.coaFilled)return;
    var t0=sl.options&&sl.options[0]?String(sl.options[0].textContent||''):'';
    if(/اختر حساب/.test(t0)&&sl.options.length<=1)need=true;
  });
  if(!need)return;
  loadCoa().then(function(){
    setTimeout(function(){
      // نعيد تشغيل المعبّىء الأصلى بإزالة العلامة
      [].slice.call(document.querySelectorAll('#screen select')).forEach(function(sl){
        var t0=sl.options&&sl.options[0]?String(sl.options[0].textContent||''):'';
        if(/اختر حساب/.test(t0)&&sl.options.length<=1){try{delete sl.dataset.coaFilled}catch(e){sl.removeAttribute('data-coa-filled')}}
      });
      try{window.dispatchEvent(new Event('resize'))}catch(e){try{window.__swallow&&window.__swallow('L15087',e)}catch(_){}}
    },80);
  });
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__v319){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(function(){try{refill()}catch(e){try{window.__swallow&&window.__swallow('L15093',e)}catch(_){}}},200);setTimeout(function(){try{refill()}catch(e){try{window.__swallow&&window.__swallow('L15093',e)}catch(_){}}},700);return ret};
  window.openRoute.__v319=1;
}
window.addEventListener('load',function(){setTimeout(function(){try{refill()}catch(e){try{window.__swallow&&window.__swallow('L15096',e)}catch(_){}}},300)});
})();

;

/* v322: إجمالي السلة = المجموع − الخصم · خصم بالنسبة وخصم بالمبلغ (متبادلين) */
(function(){
 function n(v){var x=Number(String(v==null?'':v).replace(/[^\d.\-]/g,''));return isFinite(x)?x:0}
 function money(v){return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function cartSum(){
   var tb=document.getElementById('posCart'); if(!tb)return 0;
   var s=0;
   [].slice.call(tb.querySelectorAll('tr')).forEach(function(tr){
     if(!tr.cells||tr.cells.length<4)return;
     s+=n(tr.cells[3].textContent);
   });
   return Math.round(s*100)/100;
 }
 function pctVal(){var el=document.getElementById('posDiscPct');if(!el)return 0;var v=n(el.value);if(v<0)v=0;if(v>100)v=100;return v}
 function amtVal(){var el=document.getElementById('posDiscAmtIn');if(!el)return 0;var v=n(el.value);return v>0?v:0}
 function discOf(gross){
   var a=amtVal();
   if(a>0){ return {amt: Math.round(Math.min(a,gross)*100)/100, src:'amt', raw:a} }
   var p=pctVal();
   if(!p)return {amt:0,src:'none',raw:0};
   var d=Math.round(Math.round(gross*p)/100*100)/100;
   if(d>gross)d=gross;
   return {amt:d, src:'pct', raw:p};
 }
 function ensureAmt(){
   var r='';try{r=String(ROUTE||'')}catch(e){try{window.__swallow&&window.__swallow('L15126',e)}catch(_){}}
   if(r!=='pos-screen')return;
   var pctEl=document.getElementById('posDiscPct');
   if(!pctEl||document.getElementById('posDiscAmtIn'))return;
   var host=pctEl.parentNode; if(!host)return;
   var lab=document.createElement('label');
   lab.setAttribute('for','posDiscAmtIn'); lab.style.cssText='margin:0 0 0 14px'; lab.textContent='خصم مبلغ (ج.م)';
   var inp=document.createElement('input');
   inp.className='ctl'; inp.id='posDiscAmtIn'; inp.setAttribute('inputmode','decimal'); inp.value='0'; inp.style.maxWidth='110px';
   host.appendChild(lab); host.appendChild(inp);
   inp.addEventListener('input',function(){
     var p=document.getElementById('posDiscPct'); if(p&&String(p.value)!=='0'){ p.value='0'; }
     schedule();
   });
   pctEl.addEventListener('input',function(){
     if(String(inp.value)!=='0'){ inp.value='0'; }
     schedule();
   });
 }
 window.__posDiscAmount=function(){ return discOf(cartSum()).amt; };
 function apply(){
   var tot=document.getElementById('posTotals'); if(!tot)return;
   var gross=cartSum(), d=discOf(gross), net=Math.round((gross-d.amt)*100)/100;
   var b=tot.querySelector('div > b');
   if(b && String(b.textContent).replace(/\s/g,'')!==money(net).replace(/\s/g,'')) b.textContent=money(net);
   var line=tot.querySelector('[data-disc-line]');
   if(d.amt>0){
     if(!line){
       line=document.createElement('div'); line.setAttribute('data-disc-line','1'); line.className='mut';
       line.style.cssText='font-size:12px;padding:2px 0'; tot.appendChild(line);
     }
     var tag = d.src==='amt' ? (money(d.raw)+' ج.م') : (d.raw+'٪');
     line.textContent='قبل الخصم '+money(gross)+' · الخصم '+money(d.amt)+' ('+tag+')';
   } else if(line){ line.remove(); }
 }
 var pending=null;
 function schedule(){ if(pending)return; pending=setTimeout(function(){pending=null;try{apply()}catch(e){try{window.__swallow&&window.__swallow('L15162',e)}catch(_){}}},40) }
 function bind(){
   ensureAmt();
   var tot=document.getElementById('posTotals');
   if(tot&&tot.getAttribute('data-v322')!=='1'){
     tot.setAttribute('data-v322','1');
     try{new MutationObserver(function(){schedule()}).observe(tot,{childList:true,subtree:true,characterData:true})}catch(e){try{window.__swallow&&window.__swallow('L15168',e)}catch(_){}}
   }
   var cart=document.getElementById('posCart');
   if(cart&&cart.getAttribute('data-v322')!=='1'){
     cart.setAttribute('data-v322','1');
     ['input','change','click','keyup'].forEach(function(ev){cart.addEventListener(ev,function(){setTimeout(schedule,60)})});
   }
   schedule();
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v322){
   window.openRoute=function(){var ret=_o.apply(this,arguments);
     setTimeout(bind,300);setTimeout(bind,1200);setTimeout(bind,2500);
     return ret};
   window.openRoute.__v322=1;
 }
 setInterval(function(){try{bind()}catch(e){try{window.__swallow&&window.__swallow('L15184',e)}catch(_){}}},1500);
})();

;

/* v323: شاشة «أمر شراء جديد» شغالة على rpc_create_purchase_order — نفس حقول الفورم القديم، والأصناف بقت حقيقية */
(function(){
 if(window.__po323)return; window.__po323=1;
 var SUP=[], ITEMS=[], WH=[];
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function n(v){var x=Number(String(v==null?'':v).replace(/,/g,''));return isFinite(x)?x:null}
 function money(v){return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L15197',e)}catch(_){}}}
 function msg(e){return (e&&(e.message||e.details||e.hint))||'مش قادر أحفظ'}

 function html(){
  return '<div data-form><div class="phead"><div class="ptitle"><h2>أمر شراء جديد</h2><small>مستند طلب فقط: مش بيسجل دفع ولا التزام. الدفع من سند صرف المورد بعد الاستلام والفاتورة.</small></div>'+
   '<div class="acts"><button class="b g" data-go="purchase-orders" type="button">رجوع</button></div></div>'+
   '<div class="card sec"><div class="cols" style="--n:2">'+
   '<div class="field2"><label>المورد *</label><select class="ctl" id="poSup"><option value="">ابحث عن مورد...</option></select></div>'+
   '<div class="field2"><label>التاريخ *</label><input class="ctl" type="date" id="poDate" value="'+window.__todayLocal()+'"></div>'+
   '<div class="field2"><label>التاريخ المطلوب</label><input class="ctl" type="date" id="poDue"></div>'+
   '<div class="field2"><label>العملة</label><select class="ctl" id="poCur"><option value="EGP" selected>جنيه مصري</option></select></div>'+
   '<div class="field2"><label>المخزن</label><select class="ctl" id="poWh"><option value="">اختر المخزن...</option></select></div>'+
   '</div><div class="field2" style="margin-top:10px"><label>ملاحظات</label><input class="ctl" id="poNotes"></div></div>'+
   '<div class="card sec"><h4>الأصناف</h4><div class="tw"><table style="min-width:720px"><thead><tr><th>الصنف</th><th>وحدة القياس</th><th>الكمية</th><th>السعر</th><th>المبلغ</th><th></th></tr></thead>'+
   '<tbody id="poLines"><tr><td colspan="6" style="text-align:center;padding:16px" class="mut">ضيف صنف بالزرار تحت.</td></tr></tbody></table></div>'+
   '<div class="acts" style="margin-top:10px"><button class="b g" data-act="poAddLine" type="button">إضافة صنف</button><button class="b g" data-act="poClearLines" type="button">مسح</button></div>'+
   '<div id="poTotal" style="margin-top:10px;font-weight:600">الإجمالي: 0.00</div></div>'+
   '<div id="poErr" style="color:var(--red);font-size:12.5px;min-height:16px;margin-top:8px"></div>'+
   '<div class="acts"><button class="b p" data-act="save" type="button">حفظ</button></div>'+
   '<div id="poOut"></div></div>';
 }

 function fillItemSelect(sel){
  if(!ITEMS.length){sel.innerHTML='<option value="">مفيش أصناف مسجلة</option>';return}
  sel.innerHTML='<option value="">اختر صنف...</option>'+ITEMS.map(function(x,i){
   var code=String(x.variant_code||'');
   var nm=(x.product_name||x.name||'')+(x.variant_name?(' · '+x.variant_name):'');
   return '<option value="'+i+'" data-code="'+esc(code)+'" data-cost="'+(x.cost!=null?x.cost:'')+'" data-uom="'+esc(x.uom||'')+'">'+esc((code?code+' · ':'')+nm)+'</option>';
  }).join('');
 }
 function addRow(){
  var tb=document.getElementById('poLines'); if(!tb)return;
  if(tb.querySelector('[data-po-item]')===null)tb.innerHTML='';
  var tr=document.createElement('tr');
  tr.innerHTML='<td><select class="ctl" data-po-item><option value="">اختر صنف...</option></select></td>'+
   '<td data-po-uom class="mut">—</td>'+
   '<td><input class="ctl" data-po-qty inputmode="decimal" style="max-width:90px" placeholder="0"></td>'+
   '<td><input class="ctl" data-po-price inputmode="decimal" style="max-width:110px" placeholder="0.00"></td>'+
   '<td data-po-line style="font-weight:600">0.00</td>'+
   '<td><button class="b sq g" type="button" data-po-del aria-label="شيل السطر">✕</button></td>';
  tb.appendChild(tr);
  var isel=tr.querySelector('[data-po-item]'); fillItemSelect(isel);
  isel.addEventListener('change',function(){
   var o=isel.options[isel.selectedIndex];
   var cost=o?o.getAttribute('data-cost'):'';
   var uom=o?o.getAttribute('data-uom'):'';
   var u=tr.querySelector('[data-po-uom]'); if(u)u.textContent=uom||'—';
   var p=tr.querySelector('[data-po-price]'); if(p&&!p.value&&cost!=='')p.value=String(cost);
   recalc();
  });
  [].slice.call(tr.querySelectorAll('input')).forEach(function(inp){inp.addEventListener('input',recalc)});
  tr.querySelector('[data-po-del]').addEventListener('click',function(){
   var rows=tb.querySelectorAll('[data-po-item]');
   if(rows.length<=1){say('السطر الأخير مش بيتشال — استخدم «مسح»');return}
   tr.parentNode.removeChild(tr); recalc();
  });
  recalc();
 }
 function recalc(){
  var tb=document.getElementById('poLines'); if(!tb)return;
  var tot=0;
  [].slice.call(tb.querySelectorAll('tr')).forEach(function(tr){
   var q=tr.querySelector('[data-po-qty]'), p=tr.querySelector('[data-po-price]');
   if(!q||!p)return;
   var v=(n(q.value)||0)*(n(p.value)||0);
   var cell=tr.querySelector('[data-po-line]'); if(cell)cell.textContent=money(v);
   tot+=v;
  });
  var t=document.getElementById('poTotal'); if(t)t.textContent='الإجمالي: '+money(tot);
 }
 function fail(m){var e=document.getElementById('poErr');if(e)e.textContent=m;say(m)}

 async function loadLists(){
  try{var r=await SB.rpc('rpc_suppliers_list',{p_search:null,p_page:1,p_size:200});SUP=rowsOf(r)}catch(e){SUP=[]}
  try{var r2=await SB.rpc('rpc_items_for_picker',{p_search:null,p_limit:200});ITEMS=rowsOf(r2)}catch(e){ITEMS=[]}
  try{var r3=await SB.rpc('rpc_warehouses_select_list',{});WH=rowsOf(r3)}catch(e){WH=[]}
  var s=document.getElementById('poSup');
  if(s){
   s.innerHTML='<option value="">ابحث عن مورد...</option>'+(SUP.length?SUP.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name||x.supplier_name||'مورد')+'</option>'}).join(''):'<option value="">مفيش موردين — اعمل مورد الأول</option>');
  }
  var w=document.getElementById('poWh');
  if(w){w.innerHTML='<option value="">اختر المخزن...</option>'+WH.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name||x.code||'مخزن')+'</option>'}).join('');}
  var tb=document.getElementById('poLines');
  if(tb&&!tb.querySelector('[data-po-item]'))addRow();
 }
 async function save(btn){
  var err=document.getElementById('poErr'); if(err)err.textContent='';
  var supSel=document.getElementById('poSup');
  var supId=supSel?String(supSel.value||''):'';
  var supName='';
  if(supSel&&supSel.selectedIndex>=0){var o=supSel.options[supSel.selectedIndex];supName=String(o.textContent||'').trim()}
  if(!supName||supName.indexOf('ابحث')===0||supName.indexOf('مفيش')===0){fail('اختار المورد');return}
  var dateEl=document.getElementById('poDate');
  var date=dateEl?(dateEl.getAttribute('data-iso')||String(dateEl.value||'').trim()||null):null;
  if(!date){fail('التاريخ مطلوب');return}
  var dueEl=document.getElementById('poDue');
  var due=dueEl?(dueEl.getAttribute('data-iso')||String(dueEl.value||'').trim()||null):null;
  var whEl=document.getElementById('poWh');
  var wh=whEl?String(whEl.value||''):'';
  var items=[],bad='';
  [].slice.call(document.querySelectorAll('#poLines tr')).forEach(function(tr,i){
   var isel=tr.querySelector('[data-po-item]'); if(!isel)return;
   if(bad)return;
   if(!isel.value){bad='السطر '+(i+1)+': اختار الصنف';return}
   var o=isel.options[isel.selectedIndex];
   var code=o?String(o.getAttribute('data-code')||''):'';
   var q=n((tr.querySelector('[data-po-qty]')||{}).value);
   var p=n((tr.querySelector('[data-po-price]')||{}).value);
   if(!code){bad='السطر '+(i+1)+': الصنف مش ليه كود';return}
   if(q===null||q<=0){bad='السطر '+(i+1)+': الكمية لازم أكبر من صفر';return}
   if(p===null||p<0){bad='السطر '+(i+1)+': السعر مينفعش يكون بالسالب';return}
   var uom=o?String(o.getAttribute('data-uom')||''):'';
   var it={variant_code:code,qty:q,price:p,unit_price:p};
   if(uom)it.uom=uom;
   items.push(it);
  });
  if(bad){fail(bad);return}
  if(!items.length){fail('لازم صنف واحد على الأقل');return}
  var notesEl=document.getElementById('poNotes');
  var args={p_supplier_name:supName,p_items:items,p_warehouse_id:wh||null,
            p_entry_date:date,p_supplier_id:supId||null,p_due_date:due||null,
            p_notes:(notesEl?String(notesEl.value||'').trim():'')||null};
  btn.disabled=true;
  try{
   var res=await SB.rpc('rpc_create_purchase_order',args);
   var _po=rowsOf(res); var row=(_po[0]||(Array.isArray(res)?null:(res||null)))||{};
   if(row&&row.order){row=row.order}
   if(!row.order_number&&!row.total){say('اتسجل أمر الشراء، بس الرد مالوش رقم ولا إجمالي — راجع قايمة أوامر الشراء')}
   else{
    /* v1203: الرد بيرجع الصافى (200) والمستند بيتخزن بالإجمالى (228) — التوست كان بيقول رقم
       غير اللى فى المستند. بنقرا المستند نفسه بعد الحفظ ونقول الصافى والضريبة والإجمالى. */
    var _told=false;
    function _poSay(txt){ if(_told)return; _told=true; say(txt) }
    function _poFallback(){ _poSay('اتعمل أمر الشراء '+(row.order_number||'')+(row.total!=null?(' · الصافى '+money(row.total)+' قبل الضريبة (الإجمالى فى المستند)'):'')) }
    var _to=setTimeout(_poFallback,1600);
    (function(){
     if(!row.order_id||!window.SB||typeof SB.rpc!=='function'){ clearTimeout(_to); _poFallback(); return }
     SB.rpc('rpc_purchase_order_get',{p_order_id:row.order_id}).then(function(g){if(window.__v1504ok&&!window.__v1504ok(g)){try{window.__v1504rej(g,'rpc_create_purchase_order')}catch(_){}return}
      var gg=rowsOf(g); var doc=(gg&&gg[0])||(g&&g.order)||g||{};
      if(doc&&doc.order)doc=doc.order;
      function numOf(re){ for(var k in doc){ if(re.test(String(k))&&doc[k]!=null&&String(doc[k]).trim()!==''&&isFinite(Number(doc[k]))) return Number(doc[k]) } return null }
      var gross=numOf(/^(grand_total|total_gross|gross_total|total_with_tax|total_after_tax)$/i);
      var net=numOf(/^(subtotal|sub_total|net_total|total_before_tax|net_amount|net)$/i);
      var tax=numOf(/^(tax_total|tax_amount|vat_total|vat_amount|tax|vat)$/i);
      if(gross==null){ var t2=numOf(/^total$/i); if(t2!=null){ if(tax!=null&&net!=null&&Math.abs(t2-net)<0.01){ gross=net+tax } else { gross=t2 } } }
      if(net==null){ net=(row.total!=null?Number(row.total):null) }
      clearTimeout(_to);
      var parts=[];
      if(gross!=null) parts.push('الإجمالى '+money(gross));
      if(net!=null) parts.push('صافى '+money(net));
      if(tax!=null) parts.push('ضريبة '+money(tax));
      _poSay('اتعمل أمر الشراء '+(row.order_number||'')+(parts.length?(' · '+parts.join(' · ')):''));
      var outEl=document.getElementById('poOut');
      if(outEl){
       outEl.innerHTML='<div class="card sec" style="border:1px solid #bbf7d0;margin-top:14px">'+
        '<b style="font-size:15px">أمر الشراء اتسجل</b>'+
        '<div style="margin-top:8px">رقم الأمر: <b>'+esc(row.order_number||'')+'</b></div>'+
        (gross!=null?('<div style="margin-top:6px;font-size:18px;font-weight:700">الإجمالى: '+money(gross)+'</div>'):'')+
        ((net!=null||tax!=null)?('<div class="mut" style="font-size:12px;margin-top:4px">'+(net!=null?('صافى '+money(net)):'')+(tax!=null?((net!=null?' + ':'')+'ضريبة '+money(tax)):'')+'</div>'):'')+
        '<div class="mut" style="font-size:12px;margin-top:6px">الأرقام من المستند نفسه بعد الحفظ، مش من رد الإنشاء.</div>'+
        '<div class="acts" style="margin-top:10px"><button class="b g" type="button" data-go="purchase-orders">قايمة أوامر الشراء</button>'+
        '<button class="b g" type="button" data-go="receipts-new">إذن استلام</button></div></div>';
      }
     }).catch(function(){ clearTimeout(_to); _poFallback() });
    })();
   }
   btn.disabled=false;
  }catch(e){btn.disabled=false;fail('مش قادر أحفظ أمر الشراء: '+msg(e))}
 }

 if(typeof PAGES==='object'){PAGES['purchase-orders/new']={t:'أمر شراء جديد',sec:'المشتريات',up:'purchase-orders',html:html,after:function(){loadLists()}}}
 document.addEventListener('click',function(e){
  if(!e.target||!e.target.closest)return;
  var r='';try{r=String(ROUTE||'')}catch(x){try{window.__swallow&&window.__swallow('L15342',x)}catch(_){}}
  if(r!=='purchase-orders/new')return;
  var add=e.target.closest('[data-act="poAddLine"]');
  if(add){e.preventDefault();e.stopImmediatePropagation();addRow();return}
  var clr=e.target.closest('[data-act="poClearLines"]');
  if(clr){e.preventDefault();e.stopImmediatePropagation();var tb=document.getElementById('poLines');if(tb){tb.innerHTML='';addRow();}return}
  var sv=e.target.closest('[data-act="save"]');
  if(sv){e.preventDefault();e.stopImmediatePropagation();save(sv);return}
 },true);
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v323){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);
   if(String(r||'')==='purchase-orders/new'){setTimeout(function(){try{loadLists()}catch(e){try{window.__swallow&&window.__swallow('L15354',e)}catch(_){}}},250)}
   return ret};
  window.openRoute.__v323=1;
 }
})();

;

/* v324: ميزان المراجعة — سطرين منفصلين: مجموع الحركة (إجمالي) ومجموع الأرصدة (صافي) */
(function(){
 function n(v){var x=Number(String(v==null?'':v).replace(/[^\d.\-]/g,''));return isFinite(x)?x:0}
 function money(v){return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function build(){
  var r='';try{r=String(ROUTE||'')}catch(e){try{window.__swallow&&window.__swallow('L15367',e)}catch(_){}}
  if(r!=='report-trial-balance')return;
  var scr=document.getElementById('screen'); if(!scr)return;
  var tables=[].slice.call(scr.querySelectorAll('table'));
  var t=tables.filter(function(x){var th=x.querySelector('thead');return th&&/حركة الفترة مدين/.test(th.textContent)})[0];
  if(!t)return;
  if(scr.querySelector('[data-tb-summary]')||scr.querySelector('[data-tb-sum416]'))return;
  var pd=0,pc=0,fd=0,fc=0,seen=0;
  [].slice.call(t.querySelectorAll('tbody tr')).forEach(function(tr){
    var c=tr.cells; if(!c||c.length<9)return;
    var first=String(c[0].textContent||'').trim();
    if(first===''||/الإجمال/.test(first))return;
    pd+=n(c[3].textContent)+n(c[5].textContent); pc+=n(c[4].textContent)+n(c[6].textContent);
    fd+=n(c[7].textContent); fc+=n(c[8].textContent);
    seen++;
  });
  if(!seen)return;
  var d=document.createElement('div');
  d.setAttribute('data-tb-summary','1');
  d.className='card sec';
  d.style.cssText='margin-top:10px;font-size:13px;line-height:2';
  d.innerHTML='<div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap">'+
    '<span><b>مجموع الحركة</b> <span class="mut" style="font-size:11.5px">(كل مدين وكل دائن: افتتاحى + الفترة)</span></span>'+
    '<bdi dir="ltr">'+money(pd)+' = '+money(pc)+'</bdi></div>'+
   '<div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap">'+
    '<span><b>مجموع الأرصدة</b> <span class="mut" style="font-size:11.5px">(صافي رصيد كل حساب)</span></span>'+
    '<bdi dir="ltr">'+money(fd)+' = '+money(fc)+'</bdi></div>'+
   '<div class="mut" style="font-size:11.5px;margin-top:4px">الرقمين مش لازم يتساووا: مجموع الحركة بيعدّ طرفى كل قيد، ومجموع الأرصدة بيعدّ صافي كل حساب مرة واحدة.</div>';
  var host=t.parentNode||scr;
  host.appendChild(d);
 }
 var pend=null;
 function sched(){if(pend)return;pend=setTimeout(function(){pend=null;try{build()}catch(e){try{window.__swallow&&window.__swallow('L15399',e)}catch(_){}}},150)}
 var scrEl=document.getElementById('screen');
 if(scrEl){try{new MutationObserver(sched).observe(scrEl,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L15401',e)}catch(_){}}}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v324){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(sched,400);setTimeout(sched,1200);return ret};
  window.openRoute.__v324=1;
 }
 setInterval(sched,1500);
})();

;

/* v325: اختيار الخزنة فى شاشة مرتجع نقطة البيع — بالرصيد، وافتراضى خزنة البيعة/الوردية، ومرتجع يتبعت بالخزنة المختارة */
(function(){
 if(window.__ret325)return; window.__ret325=1;
 var TRE=[], TRE_ID='', SALE_ID='', LAST_TRE_KEY='__lastTreasuryId';
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function money(v){return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L15418',e)}catch(_){}}}
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 async function loadTre(){
  if(TRE.length)return TRE;
  try{var r=await SB.rpc('rpc_treasury_accounts_list',{p_include_inactive:false});TRE=(Array.isArray(r)?r:(r&&r.rows)||[])}catch(e){TRE=[]}
  return TRE;
 }
 async function defaultId(){
  var last=''; try{last=localStorage.getItem(LAST_TRE_KEY)||''}catch(e){try{window.__swallow&&window.__swallow('L15426',e)}catch(_){}}
  var open='';
  try{var sh=await SB.rpc('rpc_shift_current',{});open=(sh&&sh.open&&sh.treasuryAccountId)?sh.treasuryAccountId:''}catch(e){try{window.__swallow&&window.__swallow('L15428',e)}catch(_){}}
  var firstPos='';
  for(var i=0;i<TRE.length;i++){ if(Number(TRE[i].balance||0)>0){firstPos=TRE[i].id;break} }
  return open||last||firstPos||(TRE[0]?TRE[0].id:'');
 }
 function paint(){
  var w=document.getElementById('ret-wrap'); if(!w)return;
  if(w.querySelector('#retTre'))return;
  var box=document.createElement('div');
  box.className='card sec';
  box.style.cssText='margin-bottom:12px';
  box.innerHTML='<div class="field2"><label>الخزنة اللى هيرجع منها الفلوس *</label>'+
   '<select class="ctl" id="retTre"></select>'+
   '<div class="field2" style="margin-top:10px"><label>ملاحظات المرتجع</label><input class="ctl" id="retNotes" placeholder="سبب الإرجاع"></div><div class="mut" id="retTreHint" style="font-size:11.5px;margin-top:4px"></div></div>';
  w.insertBefore(box,w.firstChild);
  var s=box.querySelector('#retTre');
  s.innerHTML='<option value="">اختر الخزنة...</option>'+TRE.map(function(x){
    return '<option value="'+esc(x.id)+'">'+esc(x.name||'خزنة')+' · '+money(x.balance)+'</option>';
  }).join('');
  s.addEventListener('change',function(){
    TRE_ID=s.value;
    try{ window.__retTreasuryId=s.value }catch(e){}
    try{localStorage.setItem(LAST_TRE_KEY,s.value)}catch(e){try{window.__swallow&&window.__swallow('L15449',e)}catch(_){}}
    var h=document.getElementById('retTreHint');
    var t=TRE.filter(function(x){return x.id===s.value})[0];
    if(h)h.textContent=t?('الرصيد الحالى: '+money(t.balance)):'';
  });
  if(TRE_ID){s.value=TRE_ID;s.dispatchEvent(new Event('change',{bubbles:true}))}
 }
 async function ensure(){
  if(route()!=='pos-return')return;
  try{ await loadTre(); if(!TRE_ID)TRE_ID=await defaultId(); }catch(e){try{window.__swallow&&window.__swallow('L1487ret',e)}catch(_){}}
  try{ window.__retTreasuryId=TRE_ID }catch(e){}
  paint();
  var s=document.getElementById('retTre');
  if(s&&!s.value&&TRE_ID){s.value=TRE_ID;s.dispatchEvent(new Event('change',{bubbles:true}))}
 }
 function lines(){
  var out=[];
  [].slice.call(document.querySelectorAll('#ret-wrap [data-ret-qty]')).forEach(function(inp){
    var q=Number(String(inp.value||'').replace(/,/g,''));
    if(!isFinite(q)||q<=0)return;
    var code=inp.getAttribute('data-ret-qty');
    var tr=inp.closest('tr');
    var price=0;
    if(tr&&tr.cells&&tr.cells.length>=6){price=Number(String(tr.cells[5].textContent||'').replace(/[^\d.\-]/g,''))||0}
    var o={variant_code:code,qty:q};
    if(price>0)o.price=price;
    out.push(o);
  });
  return out;
 }
 document.addEventListener('click',function(e){
  if(!e.target||!e.target.closest)return;
  var pk=e.target.closest('[data-ret-pick]');
  if(pk){SALE_ID=pk.getAttribute('data-ret-pick')||'';setTimeout(function(){try{ensure()}catch(x){try{window.__swallow&&window.__swallow('L15482',x)}catch(_){}}},400);return}
  var sb=e.target.closest('[data-ret-submit]');
  if(!sb)return;
  if(route()!=='pos-return')return;
  e.preventDefault();e.stopImmediatePropagation();
  (async function(){
    if(!TRE_ID && (window.__retIsCash?window.__retIsCash():true)){say('اختار الخزنة الأول');return}
    var L=lines();
    if(!L.length){say('اكتب كمية إرجاع فى سطر واحد على الأقل');return}
    if(!SALE_ID){say('اختار البيعة الأول');return}
    sb.disabled=true;
    try{
      var _rm=(window.__retPMID?window.__retPMID():null);
      var _cash=(window.__retIsCash?window.__retIsCash():true);
      var _rargs={p_sale_id:SALE_ID,p_items:L,p_is_full:(window.__retFull===true),p_treasury_account_id:(_cash?TRE_ID:null),p_entry_date:null,p_notes:((document.getElementById('retNotes')||{}).value||'مرتجع من شاشة نقطة البيع')};
      if(_rm) _rargs.p_payment_method_id=_rm;
      var res=await SB.rpc('rpc_record_return',_rargs);
      var r=(Array.isArray(res)?res[0]:res)||{};
      window.__retFull=false; var _tg=document.getElementById('retFullTag'); if(_tg)_tg.remove();
      say('تم المرتجع '+(r.returnNumber /* عقد مختلط — الاحتياطى مقصود */ ||r.return_number||'')+(r.total!=null?(' بإجمالي '+money(r.total)):''));
      try{localStorage.setItem(LAST_TRE_KEY,TRE_ID)}catch(x){try{window.__swallow&&window.__swallow('L15502',x)}catch(_){}}
      TRE=[];TRE_ID='';
      setTimeout(function(){try{window.openRoute('pos-return')}catch(x){try{window.__swallow&&window.__swallow('L15504',x)}catch(_){}}},400);
    }catch(err){
      var m=(err&&(err.message||err.details))||'مش قادر أسجل المرتجع';
      say(m);
      var h=document.getElementById('retTreHint');
      if(h)h.innerHTML=esc(m)+' <button class="b g" type="button" onclick="document.getElementById(\'retTre\').focus();document.getElementById(\'retTre\').click()">اختار خزنة تانية</button>';
    }
    sb.disabled=false;
  })();
 },true);
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v325){
  window.openRoute=function(){var ret=_o.apply(this,arguments);
   setTimeout(function(){try{ensure()}catch(e){try{window.__swallow&&window.__swallow('L15517',e)}catch(_){}}},600);
   setTimeout(function(){try{ensure()}catch(e){try{window.__swallow&&window.__swallow('L15518',e)}catch(_){}}},2000);
   return ret};
  window.openRoute.__v325=1;
 }
 setInterval(function(){try{if(route()==='pos-return')ensure()}catch(e){try{window.__swallow&&window.__swallow('L15522',e)}catch(_){}}},2000);
})();

;

/* v332: قسم «الشركاء» جوه شاشة حقوق الملكية — rpc_partners_list · rpc_capital_movements_list · rpc_add_partner_opening_capital · rpc_add_capital_movement · rpc_set_partner_rates · rpc_set_partner_active */
(function(){
 if(window.__eq332)return; window.__eq332=1;
 var P=[],M=[],BUSY=false,TRE=[];
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function money(v){return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L15535',e)}catch(_){}}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function val(id){var e=document.getElementById(id);return e?String(e.value==null?'':e.value).trim():''}
 function num(id){var v=val(id).replace(/,/g,'');if(v==='')return null;var n=Number(v);return isFinite(n)?n:null}
 function dt(id){var e=document.getElementById(id);if(!e)return null;return e.getAttribute('data-iso')||String(e.value||'').trim()||null}
 function err(e){return (e&&(e.message||e.details||e.hint))||'مش قادر أنفّذ'}

 async function load(){
  try{var r=await SB.rpc('rpc_partners_list',{p_search:null,p_page:1,p_size:100});P=rowsOf(r);window.__eqTot=(r&&r.totals)||null}catch(e){P=[]}
  try{var _tt=await SB.rpc('rpc_treasury_accounts_list',{});TRE=rowsOf(_tt)}catch(e){TRE=[]}
  try{var r2=await SB.rpc('rpc_capital_movements_list',{p_partner_id:null,p_type:null,p_from:null,p_to:null,p_search:null,p_page:1,p_size:50});M=rowsOf(r2)}catch(e){M=[]}
  paint();
 }
 function paint(){
  var host=document.getElementById('eqPartners'); if(!host)return;
  var tot=(P||[]).reduce(function(s,x){return s+Number(x.balance||0)},0);
  var h='<div class="top"><h4>الشركاء وحقوق الملكية</h4><small class="mut">الرصيد محسوب من الدفاتر</small></div>';
  h+='<div class="mut" style="margin:6px 0 10px;font-size:12px">ضيف الشريك بأول حركة رأس مال ليه — مفيش شاشة «شريك جديد» منفصلة.</div>';
  h+='<div class="acts" style="margin-bottom:10px">'+
     '<button class="b p" type="button" data-eq="cap"'+(TRE.length?'':' disabled title="سجّل خزنة الأول — رأس المال لازم يدخل خزنة"')+'>إضافة رأس مال</button>'+
     '<button class="b g" type="button" data-eq="draw"'+(TRE.length?'':' disabled title="سجّل خزنة الأول"')+'>تسجيل مسحوبات</button>'+
     '<button class="b g" type="button" data-eq="rates">نسب الشريك</button>'+
     '<button class="b g" type="button" data-eq="toggle">إيقاف / تفعيل شريك</button></div>';
  if(!TRE.length){h+='<div class="card sec" style="border-color:#fde68a;background:#fffbeb;margin:6px 0 10px"><b style="font-size:12.5px;color:#92400e">مفيش خزنة مسجلة — زراير رأس المال والمسحوبات مقفولة لحد ما تسجّل خزنة.</b><div class="mut" style="font-size:12px;margin-top:4px">روح «الحسابات البنكية والخزائن» وسجّل خزنة، وبعدها ارجع هنا.</div></div>';}
  if(!P.length){h+='<div class="mut" style="padding:16px 0">مفيش شركاء مسجلين. اضغط «إضافة رأس مال» واكتب اسم الشريك والمبلغ — الشريك هيتعمل تلقائى.</div>';}
  else{
   function admTxt(v,t){
    if(v==null||v==='')return '<span class="mut">لا يوجد</span>';
    var ty=String(t||'');
    var n=Number(v);
    if(!isFinite(n))return esc(String(v))+(ty?(' '+esc(ty)):'');
    if(ty.indexOf('نسب')>=0)return n+'%';
    if(ty.indexOf('ثابت')>=0||ty.indexOf('مبلغ')>=0)return money(n)+' ج.م';
    return String(v)+(ty?(' '+esc(ty)):'');
   }
   h+='<div class="tw" style="overflow-x:auto" dir="rtl"><table dir="rtl" style="min-width:650px"><thead><tr><th scope="col" style="text-align:center;white-space:normal">الشريك</th><th scope="col" style="text-align:center;white-space:normal">حصة الملكية %</th><th scope="col" style="text-align:center;white-space:normal">نسبة توزيع صافي الربح %</th><th scope="col" style="text-align:center;white-space:normal">أجر الإدارة</th><th scope="col" style="text-align:center;white-space:normal">الرصيد</th><th scope="col" style="text-align:center;white-space:normal">حالة الشريك</th><th scope="col" style="text-align:center;white-space:normal">كشف حساب</th></tr></thead><tbody>';
   P.forEach(function(x){
    h+='<tr><td style="text-align:center">'+esc(x.name)+'</td><td dir="ltr" style="text-align:center">'+(x.ownershipPercent==null?'—':(x.ownershipPercent+'%'))+'</td>'+
       '<td dir="ltr" style="text-align:center">'+(x.profitSharePercent==null?'—':(x.profitSharePercent+'%'))+'</td>'+
       '<td dir="ltr" style="text-align:center">'+admTxt(x.adminRate,x.adminRateType)+'</td>'+
       '<td dir="ltr" style="text-align:center;font-weight:600">'+money(x.balance)+'</td>'+
       '<td style="text-align:center">'+(x.active?'نشط':'موقوف')+'</td>'+
       '<td style="text-align:center"><button class="b sq g" type="button" data-eqstmt="'+esc(x.id||'')+'" style="font-size:11px;padding:2px 7px">كشف حساب</button></td></tr>';
   });
   h+='</tbody><tfoot><tr><td colspan="4" style="text-align:right"><b>إجمالي حقوق الملكية</b></td><td dir="ltr" style="text-align:center"><b>'+money(tot)+'</b></td><td></td><td></td></tr></tfoot></table></div>';
   h+='<div class="mut" style="font-size:11.5px;margin-top:8px;line-height:1.8">حصة الملكية = حصة الشريك في الشركة. نسبة توزيع صافي الربح = النسبة اللي بيستخدمها توزيع الأرباح، وممكن تختلف عن حصة الملكية. أجر الإدارة منفصل عن الاتنين، وبيتعرض بالشكل المسجّل: نسبة أو مبلغ.</div>';
  }
  if(M.length){
   h+='<h4 style="margin-top:16px">سجل حركات رأس المال والمسحوبات</h4><div class="tw"><table style="min-width:640px"><thead><tr><th>التاريخ</th><th>الشريك</th><th>النوع</th><th>المبلغ</th><th>الرصيد بعد الحركة</th><th>ملاحظات</th></tr></thead><tbody>';
   M.slice(0,25).forEach(function(x){
    h+='<tr><td dir="ltr">'+esc(String(x.movementDate||'').slice(0,10))+'</td><td>'+esc(x.partnerName)+'</td>'+
       '<td>'+esc(x.type)+'</td><td dir="ltr">'+money(x.amount)+'</td><td dir="ltr">'+money(x.balanceAfter)+'</td><td>'+esc(x.notes||'')+'</td></tr>';
   });
   h+='</tbody></table></div>';
   h+='<div class="mut" style="font-size:11.5px;margin-top:8px;line-height:1.8">ده سجل حركات، مش رصيد حالي. عمود «الرصيد بعد الحركة» قيمة تاريخية مسجلة من السجل وقت الحركة، مش رصيد الشريك الحالي، ومش دليل على الترحيل. القيمة دي ممكن تكون صفر حتى لو مبلغ الحركة نفسه مش صفر.</div>';
  }
  host.innerHTML=h;
 }
 function dialog(title,fields,onOk){
  var ov=document.createElement('div');ov.className='over';
  ov.innerHTML='<div class="modal"><header><h4>'+esc(title)+'</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb">'+
   fields.map(function(f){return '<div class="field2" style="margin-bottom:10px"><label>'+esc(f[0])+'</label>'+f[1]+'</div>'}).join('')+
   '<div id="eqErr" style="color:var(--red);font-size:12.5px;min-height:16px"></div></div>'+
   '<footer><button class="b g" data-x type="button">إلغاء</button><button class="b p" data-ok type="button">حفظ</button></footer></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click',function(ev){ if(ev.target.closest('[data-x]')) ov.remove(); });
  ov.querySelector('[data-ok]').addEventListener('click',async function(){
   var b=this; b.disabled=true;
   try{ await onOk(); ov.remove(); await load(); }
   catch(e){ var el=document.getElementById('eqErr'); if(el)el.textContent=err(e); b.disabled=false; }
  });
 }
 function partnerOptions(){return P.map(function(x){return '<option value="'+esc(x.name)+'">'+esc(x.name)+'</option>'}).join('')}
 document.addEventListener('click',function(e){
  if(!e.target||!e.target.closest)return;
  var sb=e.target.closest('[data-eqstmt]');
  if(sb){
   if(route()!=='equity-dist')return;
   e.preventDefault();e.stopImmediatePropagation();
   var pid=String(sb.getAttribute('data-eqstmt')||'');
   if(!pid){say('مفيش معرف للشريك');return}
   if(typeof window.__openPartnerStatement!=='function'){say('شاشة كشف الحساب لسه مش جاهزة');return}
   window.__openPartnerStatement(pid);
   return;
  }
  var b=e.target.closest('[data-eq]'); if(!b)return;
  if(route()!=='equity-dist')return;
  e.preventDefault();e.stopImmediatePropagation();
  var k=b.getAttribute('data-eq');
  var today=new Date(); var iso=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
  if(k==='cap'){
   if(!TRE.length){say('مفيش خزنة مسجلة — سجّل خزنة الأول عشان رأس المال يدخلها');return}
   var treOptsCap=TRE.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name||x.accountNumber||x.code||'')+'</option>'}).join('');
   dialog('إضافة رأس مال',[
    ['اسم الشريك','<input class="ctl" id="eqName" placeholder="اكتب اسم الشريك (لو جديد هيتعمل)">'],
    ['المبلغ','<input class="ctl" id="eqAmt" inputmode="decimal" placeholder="0.00">'],
    ['الخزنة','<select class="ctl" id="eqTre">'+treOptsCap+'</select>'],
    ['التاريخ','<input class="ctl" type="date" id="eqDate" value="'+iso+'">'],
    ['الوصف','<input class="ctl" id="eqDesc" placeholder="اختيارى">']
   ],async function(){
    var n=val('eqName'),a=num('eqAmt'),d=dt('eqDate'),tr=val('eqTre');
    if(!n)throw new Error('اكتب اسم الشريك');
    if(a===null||a<=0)throw new Error('اكتب مبلغ أكبر من صفر');
    if(!tr)throw new Error('اختار الخزنة اللي رأس المال هيدخلها');
    await SB.rpc('rpc_add_partner_opening_capital',{p_partner_name:n,p_amount:a,p_as_of_date:d||iso,p_description:val('eqDesc')||'',p_treasury_account_id:tr});
    say('اتسجل رأس مال '+money(a)+' للشريك '+n);
   });
  } else if(k==='draw'){
   if(!P.length){say('ضيف شريك الأول برأس ماله');return}
   if(!TRE.length){say('مفيش خزنة مسجلة — سجّل خزنة الأول عشان الحركة تخرج منها');return}
   var treOpts=TRE.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>'}).join('');
   dialog('تسجيل مسحوبات',[
    ['الشريك','<select class="ctl" id="eqP">'+partnerOptions()+'</select>'],
    ['النوع','<select class="ctl" id="eqType"><option value="سحب رأس مال">سحب رأس مال</option><option value="إضافة رأس مال">إضافة رأس مال</option></select>'],
    ['المبلغ','<input class="ctl" id="eqAmt2" inputmode="decimal" placeholder="0.00">'],
    ['الخزنة / البنك','<select class="ctl" id="eqTre">'+treOpts+'</select>'],
    ['التاريخ','<input class="ctl" type="date" id="eqDate2" value="'+iso+'">'],
    ['ملاحظات','<input class="ctl" id="eqNotes">']
   ],async function(){
    var p=val('eqP'),a=num('eqAmt2');
    if(a===null||a<=0)throw new Error('اكتب مبلغ أكبر من صفر');
    if(!val('eqTre'))throw new Error('اختار الخزنة أو البنك');
    await SB.rpc('rpc_add_capital_movement',{p_partner_name:p,p_type:val('eqType'),p_amount:a,p_notes:val('eqNotes')||'',p_treasury_account_id:val('eqTre'),p_entry_date:dt('eqDate2')||iso});
    say('اتسجلت حركة '+money(a)+' للشريك '+p);
   });
  } else if(k==='rates'){
   if(!P.length){say('ضيف شريك الأول');return}
   dialog('نسب الشريك',[
    ['الشريك','<select class="ctl" id="eqP2">'+partnerOptions()+'</select>'],
    ['نسبة الأرباح % — من صافي الربح القابل للتوزيع','<input class="ctl" id="eqShare" inputmode="decimal" placeholder="0 - 100">'],
    ['نسبة الملكية % — نداء منفصل عن الأرباح وعن بدل الإدارة','<input class="ctl" id="eqOwn" inputmode="decimal" placeholder="0 - 100">'],
    ['أجر الإدارة — مبلغ ثابت أو نسبة من مبيعات الشهر','<input class="ctl" id="eqAdm" inputmode="decimal" placeholder="0">'],
    ['نوع أجر الإدارة','<select class="ctl" id="eqAdmType"><option value="نسبة %">نسبة %</option><option value="مبلغ ثابت">مبلغ ثابت</option></select>']
   ],async function(){
    var p=val('eqP2'),s=num('eqShare');
    if(s===null||s<0||s>100)throw new Error('نسبة الأرباح لازم تكون بين 0 و100');
    var _own=num('eqOwn');
    if(_own!==null){
     if(_own<0||_own>100)throw new Error('نسبة الملكية لازم تكون بين 0 و100');
     /* نداء منفصل تمامًا عن الأرباح وعن بدل الإدارة */
     var ro=await SB.rpc('rpc_set_partner_ownership',{p_partner_name:p,p_ownership_percent:_own});
     var ro1=Array.isArray(ro)?ro[0]:ro;
     if(ro1&&ro1.ok===false)throw new Error(ro1.message||ro1.error||ro1.reason||'مش قادر أسجل نسبة الملكية');
    }
    await SB.rpc('rpc_set_partner_rates',{p_partner_name:p,p_profit_share:s,p_admin_rate:num('eqAdm')||0,p_admin_rate_type:val('eqAdmType')});
    say('اتحفظت نسب '+p);
   });
  } else if(k==='toggle'){
   if(!P.length){say('مفيش شركاء');return}
   dialog('إيقاف / تفعيل شريك',[
    ['الشريك','<select class="ctl" id="eqP3">'+partnerOptions()+'</select>'],
    ['الحالة','<select class="ctl" id="eqAct"><option value="true">مفعّل</option><option value="false">موقوف</option></select>']
   ],async function(){
    await SB.rpc('rpc_set_partner_active',{p_partner_name:val('eqP3'),p_active:val('eqAct')==='true'});
    say('اتغيّرت حالة '+val('eqP3'));
   });
  }
 },true);
 function inject(){
  if(route()!=='equity-dist')return;
  var scr=document.getElementById('screen'); if(!scr)return;
  if(document.getElementById('eqPartners'))return;
  var card=document.createElement('div');
  card.className='card sec'; card.id='eqPartners';
  card.innerHTML='<div class="mut">بيتم تحميل الشركاء…</div>';
  scr.insertBefore(card,scr.firstChild);
  load();
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v332){
  window.openRoute=function(){var ret=_o.apply(this,arguments);
   setTimeout(inject,500);setTimeout(inject,1500);return ret};
  window.openRoute.__v332=1;
 }
 setInterval(function(){try{inject()}catch(e){try{window.__swallow&&window.__swallow('L15699',e)}catch(_){}}},2000);
})();

;

(function(){
 if(window.__gi333)return; window.__gi333=1;
 function sync(){
  document.querySelectorAll('.crmg .gi').forEach(function(l){
   var i=l.querySelector('input[type=checkbox]');
   if(!i)return;
   l.classList.toggle('on',!!i.checked);
   l.setAttribute('aria-checked',i.checked?'true':'false');
   if(!i.getAttribute('data-gi')){i.setAttribute('data-gi','1');i.addEventListener('change',function(){l.classList.toggle('on',!!i.checked);l.setAttribute('aria-checked',i.checked?'true':'false')})}
  });
 }
 var mo=new MutationObserver(function(){sync()});
 mo.observe(document.body,{childList:true,subtree:true});
 setInterval(sync,1200);
 sync();
})();

;

/* v334: الرواتب — تجهيز المسير · اعتماد · صرف · إعادة حساب · كشف بنكى، على دوال rpc_payroll_* */
(function(){
 if(window.__payroll334)return; window.__payroll334=1;
 var ENT=[],LASTOUT='';
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function money(v){ if(v==null||v===''||!isFinite(Number(v))) return '—';
   return Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) }
  /* v1004: أول قيمة موجودة فعلاً — snake_case أو camelCase. مفيش || 0: «مش موجود» مش «صفر». */
  function pv(o,ks){ for(var k=0;k<ks.length;k++){ var v=o?o[ks[k]]:null; if(v!==null&&v!==undefined&&v!=='')return v } return null }
  var PV_E=['totalEarnings','earnings_total','earnings'], PV_D=['totalDeductions','deductions_total','deductions'], PV_N=['netTotal','net_total','net'];
  var PV_MON=['monthLabel','month_label'], PV_FROM=['periodStart','period_start'], PV_TO=['periodEnd','period_end'],
      PV_SL=['slipsCount','slips_count'], PV_PJ=['paidJournalNumber','paid_journal_number'], PV_J=['journalNumber','journal_number'];
  /* v1005: عمود فاضى = عيب. كل قيمة بتعدى من هنا أو بتظهر «—» بصراحة */
  function d10(v){ if(v==null||v==='')return '—'; return String(v).slice(0,10)||'—' }
  function txt(v){ if(v==null||v==='')return '—'; return esc(v) }
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L15738',e)}catch(_){}}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function val(id){var e=document.getElementById(id);return e?String(e.value==null?'':e.value).trim():''}
 function err(e){return (e&&(e.message||e.details||e.hint))||'مش قادر أنفّذ'}
 var MONTHLBL={مسودة:'orange',معتمد:'blue',مدفوع:'green',ملغي:'red',paid:'green',approved:'blue',draft:'orange'};

 function monthOf(){var v=val('prMonth');return /^\d{4}-\d{2}$/.test(v)?v:null}
 function bounds(m){
  /* v1139: الفترة = الشهر كامل دايمًا. المسير الجزئى اتقفل — القاعدة بترفض أى فترة مش آخر يوم فى الشهر */
  var y=Number(m.slice(0,4)),mo=Number(m.slice(5,7));var last=new Date(y,mo,0).getDate();
  return [m+'-01',m+'-'+String(last).padStart(2,'0')]}

 function paint(){
  var host=document.getElementById('payrollBox'); if(!host)return;
  var m=val('prMonth')||'';
  var b=bounds(/^\d{4}-\d{2}$/.test(m)?m:(new Date().toISOString().slice(0,7)));
  var h='<div class="top"><h4>مسير الرواتب</h4><small class="mut">تجهيز ← اعتماد ← صرف (الصرف بيعمل القيد)</small></div>';
  h+='<div class="cols" style="--n:3;margin-top:10px">'+
     '<div class="field2"><label>الشهر (YYYY-MM)</label><input class="ctl" id="prMonth" placeholder="2026-12" value="'+esc(m)+'"></div>'+
     '<div class="field2"><label>حساب الأجور المستحقة</label><select class="ctl" id="prPayable"><option value="">أجور مستحقة الدفع (الافتراضى)</option></select></div>'+
     '<div class="field2"><label>الخزنة</label><select class="ctl" id="prTreas"><option value="">اختر الخزنة…</option></select><div id="prTreasNote" class="mut" style="font-size:11.5px;margin-top:4px"></div></div></div>'+
     '<div class="cols" style="--n:3;margin-top:8px">'+
     '<div class="field2"><label><input type="checkbox" id="prPartial"> مسير جزئى (فترة أقل من الشهر)</label><div class="mut" style="font-size:11.5px;margin-top:4px">سيبها فاضية = الشهر كامل</div></div>'+
     '<div class="field2"><label>من تاريخ</label><input class="ctl" type="date" id="prFrom" value="'+esc(b[0])+'"></div>'+
     '<div class="field2"><label>إلى تاريخ</label><input class="ctl" type="date" id="prTo" value="'+esc(b[1])+'"></div>'+
     '</div>'+
     '<div class="acts" style="margin-top:10px">'+
     '<div class="mut" style="font-size:12px;margin:0 0 6px">الفترة الافتراضية = الشهر كامل. للمسير الجزئى فعّل «مسير جزئى» وحدّد الفترة — الراتب بيتحسب بالتناسب.</div>'+
     '<button class="b p" type="button" data-pr="prepare">تجهيز المسير</button>'+
     '<button class="b g" type="button" data-pr="bank">كشف البنك</button>'+
     '<button class="b g" type="button" data-pr="reload">تحديث القايمة</button></div>'+
     '<div id="prOut">'+LASTOUT+'</div>';
  h+=staleBanner();
  h+='<h4 style="margin-top:16px">المسيرات</h4>';
  if(!ENT.length){h+='<div class="mut" style="padding:14px 0">مفيش مسيرات بعد. اختار الشهر واضغط «تجهيز المسير».</div>';}
  else{
   h+='<div class="tw"><table style="min-width:820px"><thead><tr><th>الشهر</th><th>من</th><th>إلى</th><th>الحالة</th><th>إجمالي الاستحقاقات</th><th>إجمالي الخصومات</th><th>الصافي</th><th>عدد الكسوف</th><th>قيد الصرف</th><th>إجراءات</th></tr></thead><tbody>';
   ENT.forEach(function(x){
    var st=String(x.status||'');
    var _pj=pv(x,PV_PJ), _j=pv(x,PV_J);
    var _pjCell=(_pj!=null)?('<bdi dir="ltr">'+esc(_pj)+'</bdi>'):((_j!=null)?('<bdi dir="ltr">'+esc(_j)+'</bdi>'):((st==='مدفوع'||st==='paid')?'<span title="مسير مدفوع من غير رقم قيد صرف — مش هتقدر توصل للقيد" style="color:#b45309;font-weight:600">— ⚠</span>':'—'));
    h+='<tr><td dir="ltr">'+txt(pv(x,PV_MON))+'</td><td dir="ltr">'+d10(pv(x,PV_FROM))+'</td><td dir="ltr">'+d10(pv(x,PV_TO))+'</td>'+
       '<td><span class="tag2 '+(MONTHLBL[st]||'')+'">'+esc(st)+'</span>'+
        (function(){var pn=String(x.partialNote||'');var pr=(x.prorated===true||pn);if(!pr)return '';
          return ' <span class="tag2 orange" title="'+esc(pn||'مسير جزئى')+'">جزئى</span>'})()+'</td>'+
       '<td dir="ltr">'+money(pv(x,PV_E))+'</td><td dir="ltr">'+money(pv(x,PV_D))+'</td><td dir="ltr" style="font-weight:600">'+money(pv(x,PV_N))+'</td>'+
       '<td dir="ltr">'+(pv(x,PV_SL)==null?'—':esc(pv(x,PV_SL)))+'</td><td dir="ltr">'+_pjCell+'</td>'+
       '<td><button class="b g" type="button" data-pr-act="submit" data-id="'+esc(x.id)+'">اعتماد</button> '+
       '<button class="b p" type="button" data-pr-act="pay" data-id="'+esc(x.id)+'">صرف</button> '+
       '<button class="b g" type="button" data-pr-act="void" data-id="'+esc(x.id)+'">إلغاء</button> '+
       '<button class="b g" type="button" data-pr-act="recalc" data-id="'+esc(x.id)+'">إعادة حساب</button></td></tr>';
   });
   h+='</tbody></table></div>';
   var _any=false;
   ENT.forEach(function(x){ if(pv(x,PV_E)!=null||pv(x,PV_D)!=null||pv(x,PV_N)!=null)_any=true });
   if(!_any) h='<div class="card sec" style="border:1px solid #fecaca;background:#fef2f2;color:#991b1b;padding:12px;margin-bottom:10px;font-size:13px"><b>أرقام المسير مش راجعة من السيرفر.</b> الاستحقاقات والخصومات والصافي مش موجودة فى رد <code dir="ltr">rpc_payroll_entries_list</code> — مش أصفار. متصرفش على الأرقام دى.</div>'+h;
  }
  host.innerHTML=h;
 }
 /* v1016: مهلة على التحميل + بانر «أرقام قديمة» */
 var LASTOK=null, STALE='';
 async function load(){
  var _to=false;
  try{
   var r=await Promise.race([
    SB.rpc('rpc_payroll_entries_list',{p_page:1,p_size:25,p_search:null,p_status:null}),
    new Promise(function(_,rej){ setTimeout(function(){ _to=true; rej(new Error('timeout')) },15000) })
   ]);
   ENT=rowsOf(r); LASTOK=new Date(); STALE='';
  }catch(e){
   if(_to){ STALE='timeout'; } else { ENT=[]; STALE=''; }
  }
  paint();
 }
 function staleBanner(){
  if(STALE!=='timeout')return '';
  var t=LASTOK?(('0'+LASTOK.getHours()).slice(-2)+':'+('0'+LASTOK.getMinutes()).slice(-2)):null;
  return '<div class="card sec" style="border:1px solid #f0b429;background:#fffbea;color:#5a4300;padding:10px 12px;margin-bottom:10px;font-size:12.5px">'
   +'<b>التحديث ما رجعش.</b> الأرقام المعروضة من آخر تحميل ناجح'+(t?(' — آخر تحديث <bdi dir="ltr">'+t+'</bdi>'):'')+'. متصرفش على الأرقام دى قبل ما تحدّث.'
   +'</div>';
 }
 function out(html){LASTOUT=html||'';var el=document.getElementById('prOut');if(el)el.innerHTML=LASTOUT}
 async function prepare(btn){
  var m=monthOf(); if(!m){say('اكتب الشهر بالشكل 2026-12');return}
  var b=bounds(m);
  /* v1509: المسير الجزئى مسموح — الفترة من الحقول لو «مسير جزئى» مفعّل */
  try{
   var _pc=document.getElementById('prPartial');
   var _f=val('prFrom'), _t=val('prTo');
   if(_pc&&_pc.checked){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(_f)||!/^\d{4}-\d{2}-\d{2}$/.test(_t)){ say('حدّد بداية ونهاية الفترة (YYYY-MM-DD)'); btn.disabled=false; return }
    if(_t<_f){ say('نهاية الفترة قبل بدايتها'); btn.disabled=false; return }
    b=[_f,_t];
   }
  }catch(_){}
  btn.disabled=true;
  try{
   var _tr=document.getElementById('prTreas'), _pa=document.getElementById('prPayable');
   /* v1139: الاختيار بيتحفظ فى متغير — لو القايمة اتفضّت بعد التجهيز الاختيار مايضيعش */
   if(_tr&&_tr.value){ window.__treasSel={id:String(_tr.value),name:(_tr.selectedIndex>=0?String((_tr.options[_tr.selectedIndex]||{}).textContent||'').trim():'')} }
   var _trId=_tr&&_tr.value?String(_tr.value):String((window.__treasSel||{}).id||'');
   var _paId=_pa?String(_pa.value||''):'';
   var _trName=_tr&&_tr.selectedIndex>=0&&_tr.value?String((_tr.options[_tr.selectedIndex]||{}).textContent||'').trim():String((window.__treasSel||{}).name||'');
   var _paName=_pa&&_pa.selectedIndex>=0?String((_pa.options[_pa.selectedIndex]||{}).textContent||'').trim():'';
   var _uuid=function(v){return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-/.test(String(v||''))?String(v):null};
   if(!_uuid(_trId)){ say('اختار الخزنة من القايمة الأول — مفيش خزنة بالاسم الافتراضى'); btn.disabled=false; return }
   if(!_trName){ say('اختار الخزنة من القايمة — مفيش اسم خزنة افتراضى'); btn.disabled=false; return }
   var _args={p_month_label:m,p_period_start:b[0],p_period_end:b[1],
     p_treasury_account:_trName,
     p_payment_method:'تحويل بنكي',
     p_treasury_account_id:_uuid(_trId)};
   if(_paName&&_paName.indexOf('الافتراضى')<0)_args.p_payable_account=_paName;
   if(_uuid(_paId))_args.p_payable_account_id=_uuid(_paId);
   var r=await SB.rpc('rpc_payroll_prepare',_args);
   var d=(Array.isArray(r)?r[0]:r)||{};
   say('اتجهّز مسير '+m+' — الصافي '+money(d.net));
   /* v1139: القاعدة بتلغى مسير الشهر السابق تلقائيًا — لازم يبان */
   try{
     var _cp=d.cancelledPrevious||null;
     if(_cp&&(_cp.id||_cp.periodStart)){
       say('المسير السابق للشهر ده اتلغى — رقمه '+String(_cp.id||_cp.periodStart));
       window.__cpBanner='<div class="note" style="margin-top:10px;border-inline-start:4px solid #f0b429">المسير السابق للشهر ده اتلغى تلقائيًا — رقمه <bdi dir="ltr">'+esc(String(_cp.id||'—'))+'</bdi> · الفترة <bdi dir="ltr">'+esc(String(_cp.periodStart||'—'))+' → '+esc(String(_cp.periodEnd||'—'))+'</bdi> · الصافي '+money(_cp.net)+' · الحالة '+esc(String(window.__arStatus?window.__arStatus(_cp.status):_cp.status||'—'))+'</div>';
     }
   }catch(_cpe){}
   out('<div class="card sec" style="border:1px solid #bbf7d0;margin-top:10px"><b>المسير اتجهّز</b><div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:8px;font-size:13px">'+
    '<span>الشهر: <b dir="ltr">'+esc(d.month||m)+'</b></span><span>عدد الكسوف: <b>'+esc(d.slips==null?'—':d.slips)+'</b></span>'+
    '<span>الاستحقاقات: <b>'+money(d.earnings)+'</b></span><span>الخصومات: <b>'+money(d.deductions)+'</b></span>'+
    '<span>الصافي: <b>'+money(d.net)+'</b></span><span>قيود: <b>'+esc(d.journalEntries==null?'—':d.journalEntries)+'</b></span></div>'+
    /* v1509: المسير الجزئى لازم يبان — النسبة + ملاحظة القاعدة */
    (function(){
      var pr=(d.prorated===true);
      var ratio=(d.ratio==null?'':String(d.ratio));
      var note=String(d.partialNote||'');
      if(!pr&&!note)return '';
      var h2='<div class="note" style="margin-top:8px;border-inline-start:4px solid #f0b429;background:#fffbeb;color:#7a5b00;font-size:12.5px;line-height:1.9">';
      h2+='<b>مسير جزئى</b>';
      if(ratio)h2+=' — نسبة الفترة من الشهر: <bdi dir="ltr">'+esc(ratio)+'</bdi>';
      if(note)h2+='<div style="margin-top:4px">'+esc(note)+'</div>';
      h2+='</div>';
      return h2;
    })()+'</div>'+(window.__cpBanner||''));
   window.__cpBanner='';
   await load();
   try{ if(typeof window.__fillPayrollLists==='function')window.__fillPayrollLists() }catch(_){}
  }catch(e){
   var _pm=err(e);
   /* v941: الرفض لازم يبان على الشاشة مش توست بس — زرار صامت = عيب */
   /* v1509: رفض التقاطع بيعدّى بنص القاعدة زى ما هو — كان بيستبدله بـ«الشهر ده ليه مسير جاهز بالفعل» */
   var _inter=/بتتقاطع|تقاطع|فترته/.test(String(_pm||''));
   var _msg=_inter?_pm:((typeof window.__bizMsg==='function'&&window.__bizMsg(_pm))?(/مسير/.test(_pm)?'الشهر ده ليه مسير جاهز بالفعل':_pm):_pm);
   say(_msg);
   try{ out('<div class="card sec" style="border:1px solid #e5e7eb;background:#f6f7f9;margin-top:10px;padding:12px;font-size:12.5px;line-height:1.9;color:#374151">'+esc(_msg)+'</div>') }catch(_){}
  }
  btn.disabled=false;
 }
 async function bank(btn){
  var m=monthOf(); if(!m){say('اكتب الشهر');return}
  btn.disabled=true;
  try{
   var r=await SB.rpc('rpc_payroll_bank_sheet',{p_month_label:m});
   var d=(Array.isArray(r)?r[0]:r)||{};
   var rows=rowsOf(d.rows?d:{rows:d.rows});
   var list=(d.rows||[]);
   var h='<div class="card sec" style="margin-top:10px"><b>كشف البنك — '+esc(d.month||m)+'</b>'+
    '<div class="mut" style="font-size:12px;margin:6px 0">عدد: '+esc(d.count==null?'—':d.count)+' · إجمالي الصافي: '+money(d.totalNet)+' · ناقص بيانات بنك: '+esc(d.missingBank==null?'—':d.missingBank)+'</div>';
   if(list.length){h+='<div class="tw"><table style="min-width:640px"><thead><tr><th>الموظف</th><th>البنك</th><th>الحساب</th><th>الصافي</th><th>مدفوع</th></tr></thead><tbody>'+
     list.map(function(x){return '<tr><td>'+esc(x.name)+'</td><td>'+esc(x.bankName||'—')+'</td><td dir="ltr">'+esc(x.bankAccount||'—')+'</td><td dir="ltr">'+money(x.net)+'</td><td>'+(x.paid?'✓':'—')+'</td></tr>'}).join('')+'</tbody></table></div>';}
   h+='</div>'; out(h);
  }catch(e){say(err(e))}
  btn.disabled=false;
 }
 document.addEventListener('click',function(e){
  if(!e.target||!e.target.closest)return;
  if(route()!=='salary-slips')return;
  var b=e.target.closest('[data-pr]');
  if(b){e.preventDefault();e.stopImmediatePropagation();
   var k=b.getAttribute('data-pr');
   if(k==='prepare')prepare(b); else if(k==='bank')bank(b); else load();
   return}
  var a=e.target.closest('[data-pr-act]');
  if(a){e.preventDefault();e.stopImmediatePropagation();
   var id=a.getAttribute('data-id'),act=a.getAttribute('data-pr-act');
   a.disabled=true;
   (async function(){
    try{
     var ent=(ENT||[]).filter(function(x){return String(x.id)===String(id)})[0]||{};
     var mLabel=String(ent.monthLabel||'');
     var net=pv(ent,PV_N);
     if(act==='void'){
      modal('إلغاء المسير','<div style="line-height:2">الشهر: <b dir="ltr">'+esc(mLabel)+'</b><br>الصافي: <b dir="ltr">'+money(net)+'</b><div class="field2" style="margin-top:8px"><label>سبب الإلغاء (مطلوب)</label><input class="ctl" id="pv-reason" placeholder="اكتب السبب"></div></div>','إلغاء المسير',function(){
       var rs=String((document.getElementById('pv-reason')||{}).value||'').trim();
       if(!rs){say('اكتب سبب الإلغاء');return;}
       /* v1141: الرسالة بتتفرّع على حالة المسير — مفيش «اتعكست القيود» لمسودة */
       SB.rpc('rpc_payroll_void',{p_entry_id:id,p_reason:rs}).then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_payroll_void')}catch(_){}return}
        var o=(Array.isArray(res)?res[0]:res)||{};
        /* v1146: التفريق بأعلام الرد مش بحالة ما بعد الإلغاء */
        var jv=[].concat(o.reversalEntries||o.entries||o.journalEntries||[]).map(function(x){
          return typeof x==='string'?x:String((x&&(x.entryNumber||x.number||x.docNo||x.id))||'')
        }).filter(Boolean);
        var msg;
        if(o.reversedPayment){ msg='اتلغى المسير واتعكست قيود الاستحقاق والصرف، ورجع المبلغ للخزنة' }
        else if(o.reversedAccrual){ msg='اتلغى المسير واتعكست قيود الاستحقاق' }
        else { msg='اتلغى المسير (كان مسودة — مفيش قيود تتعكس)' }
        if(Number(o.releasedInstallments||0)>0) msg+=' واتفك '+Number(o.releasedInstallments)+' قسط سلفة';
        if(jv.length) msg+=' ('+jv.join(' · ')+')';
        say(msg); load();
       }).catch(function(e3){say(err(e3))});
      });
      a.disabled=false; return;
     }
     var ttl=(act==='submit')?'اعتماد المسير':(act==='pay'?'صرف المسير':'إعادة حساب المسير');
     modal(ttl,'<div style="line-height:2">الشهر: <b dir="ltr">'+esc(mLabel||'—')+'</b><br>صافي المبلغ: <b dir="ltr">'+money(net)+'</b><br>الحساب: <b>'+esc(ent.payableAccount /* عقد مختلط — الاحتياطى مقصود */ ||ent.payable_account||'أجور مستحقة الدفع')+'</b>'+(act==='pay'?('<br>الدفع من: <b>'+esc(ent.treasuryAccount /* عقد مختلط — الاحتياطى مقصود */ ||ent.treasury_account||'الخزينة')+'</b>'):'')+'</div>','تنفيذ',function(){
      (async function(){
       try{
        if(act==='submit'){await SB.rpc('rpc_payroll_submit',{p_entry_id:id});say('تم الاعتماد');}
        else if(act==='pay'){await SB.rpc('rpc_payroll_pay',{p_entry_id:id,p_entry_date:null});say('تم الصرف');}
        else {
         /* v1142: نتيجة إعادة الحساب بقت بتفرّق بين «مفيش تغيير» و«اتغيّر» */
         var rr=await SB.rpc('rpc_payroll_recalc',{p_entry_id:id});
         var ro=(Array.isArray(rr)?rr[0]:rr)||{};
         if(ro.changed===false){ say('مفيش تغيير فى المسير') }
         else if(ro.changed===true){
          var _msg='اتغيّر الصافى من '+money(ro.netBefore)+' لـ '+money(ro.netAfter)+' فى '+String(ro.changedSlips==null?'—':ro.changedSlips)+' سطر';
          if(ro.journalNumber)_msg+=' — قيد العكس '+String(ro.journalNumber);
          if(String(ro.mode||'')==='posted-reversal')_msg+=' (المسير كان مرحّل فاتعمل عكس)';
          say(_msg);
         }
         else { say('اتعمل إعادة حساب') }
        }
        await load();
        if(act==='pay'){
         try{
          var ca=await SB.rpc('rpc_cash_accounts',{p_search:null,p_page:1,p_size:50});
          var rows=(ca&&(ca.rows||ca.data))||[];
          if(rows.length){ out('<div class="note" style="margin-top:10px">رصيد الخزائن بعد الصرف (مقروء من القاعدة): '+rows.map(function(x){return esc(x.name)+' — '+money(x.currentBalance)}).join(' · ')+'</div>'); }
         }catch(_){try{window.__swallow&&window.__swallow('L15860',_)}catch(_){}}
        }
       }catch(e2){
        var msg=String((e2&&(e2.message||e2.details||e2.hint))||'');
        if(/نهاية الشهر|لسه مجاش|نهاية الفترة/.test(msg)){ out('<div class="note" style="margin-top:10px">'+esc(msg)+'</div>'); }
        else say(err(e2));
       }
       a.disabled=false;
      })();
     });
     return;
    }catch(e2){say(err(e2))}
    a.disabled=false;
   })();
  }
 },true);
 function inject(){
  if(route()!=='salary-slips')return;
  var scr=document.getElementById('screen'); if(!scr)return;
  if(document.getElementById('payrollBox'))return;
  var card=document.createElement('div'); card.className='card sec'; card.id='payrollBox';
  card.innerHTML='<div class="mut">بيتم التحميل…</div>';
  scr.insertBefore(card,scr.firstChild);
  var m=new Date(); var lbl=m.getFullYear()+'-'+String(m.getMonth()+1).padStart(2,'0');
  load().then(function(){var el=document.getElementById('prMonth');if(el&&!el.value)el.value=lbl;});
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v334){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(inject,500);setTimeout(inject,1500);return ret};
  window.openRoute.__v334=1;
 }
 setInterval(function(){try{inject()}catch(e){try{window.__swallow&&window.__swallow('L15891',e)}catch(_){}}},2000);
})();

;

/* v336: منجز AI — لوحة شات + قسم إعدادات + طبقة askMunjiz (النداء الفعلى لسه مش موصول بالوسيط) */
(function(){
 if(window.__munjiz336)return; window.__munjiz336=1;

 /* ===== طبقة واحدة للنداء — لما نحدد الوسيط نغيّر جواها بس ===== */
 window.askMunjiz = async function(question, context, opts){
  opts=opts||{};
  var q=String(question||'').trim();
  if(!q){ var e0=new Error('اكتب سؤالك الأول'); e0.code='EMPTY'; throw e0; }
  var ctx=context;
  if(ctx==null&&typeof window.buildMunjizContext==='function'){
   try{ ctx=await window.buildMunjizContext(); }catch(e){ ctx=null; }
  }
  var payload=(ctx==null)?{}:(typeof ctx==='string'?{summary:String(ctx).slice(0,4000)}:ctx);
  var notWired=function(n){ return /does not exist|schema cache|PGRST202/i.test(String((n&&(n.message||n.details))||n||'')); };
  var start;
  try{ start=await SB.rpc('rpc_ai_ask_start',{p_question:q,p_context:payload}); }
  catch(err){
   if(notWired(err)){ var e2=new Error('دالة بدء النداء (rpc_ai_ask_start) مش موجودة على القاعدة.'); e2.code='NOT_WIRED'; throw e2; }
   throw err;
  }
  var s0=(start&&(start.data||start))||{};
  if(String(s0.code||'')==='PGRST202'||(!s0.request_id&&!s0.requestId&&/could not find the function|schema cache/i.test(String(s0.message||'')))){
   var e2b=new Error('دالة بدء النداء (rpc_ai_ask_start) مش موجودة على القاعدة.'); e2b.code='NOT_WIRED'; throw e2b;
  }
  if(s0.ok===false||s0.error){ var e3=new Error(String(s0.error||'خدمة الذكاء الاصطناعى مش متاحة')); e3.code='SERVICE'; throw e3; }
  var rid=(s0.request_id!=null)?s0.request_id:((s0.requestId!=null)?s0.requestId:null);
  if(rid==null){ var e4=new Error('الخدمة ما رجّعتش رقم طلب — مفيش حاجة أتابعها.'); e4.code='NO_ID'; throw e4; }
  var timeoutMs=(opts.timeoutMs!=null?Number(opts.timeoutMs):60000);
  var gap=(opts.intervalMs!=null?Number(opts.intervalMs):2000);
  var deadline=Date.now()+timeoutMs;
  var lastPollErr=null;
  while(Date.now()<deadline){
   await new Promise(function(r){ setTimeout(r,gap); });
   var res;
   try{ res=await SB.rpc('rpc_ai_ask_result',{p_request_id:rid}); }
   catch(err){
    if(notWired(err)){ var e5=new Error('دالة قراءة الرد (rpc_ai_ask_result) مش موجودة على القاعدة.'); e5.code='NOT_WIRED'; throw e5; }
    lastPollErr=err; continue;
   }
   var d=(res&&(res.data||res))||{};
   if(d.ok===false){ var e6=new Error(String(d.error||'تعذّر قراءة الرد')); e6.code='SERVICE'; e6.requestId=rid; throw e6; }
   var st=String(d.status||'');
   if(st==='done'){
    var ans=String(d.answer||'');
    if(!ans){ var e7=new Error('الخدمة رجعت رد فاضي'); e7.code='EMPTY_ANSWER'; e7.requestId=rid; throw e7; }
    return {answer:ans,model:d.model||null,at:d.answeredAt /* عقد مختلط — الاحتياطى مقصود */ ||d.answered_at||null,requestId:rid};
   }
   if(st==='error'){ var e8=new Error(String(d.error||'الخدمة رجعت خطأ')); e8.code='SERVICE'; e8.requestId=rid; throw e8; }
   if(st==='timeout'){ var e9=new Error(String(d.error||'خد وقت أطول من المتوقع — جرّب تانى')); e9.code='TIMEOUT'; e9.requestId=rid; throw e9; }
   /* pending → نكمل استنى */
  }
  var et=new Error('مفيش رد من خدمة الذكاء الاصطناعى فى الوقت المسموح — جرّب تانى.');
  et.code='TIMEOUT'; et.requestId=rid; et.lastPollError=lastPollErr?String(lastPollErr.message||lastPollErr):null;
  throw et;
 };

 /* ===== مخزن المفاتيح: مفيش تخزين آمن لسه ===== */
 window.MunjizKeys = {
  ready:true,
  key:'munjizApiKey',
  reason:'',
  add:function(value){
   var v=String(value||'').trim();
   if(!v)return Promise.reject(new Error('اكتب المفتاح الأول'));
   return SB.rpc('rpc_secret_setting_set',{p_key:this.key,p_value:v}).then(function(r){
    var d=(r&&(r.data||r))||{};
    return {saved:true,updatedAt:d.updatedAt /* عقد مختلط — الاحتياطى مقصود */ ||d.updated_at||null};
   });
  },
  list:function(){ return Promise.resolve([{key:this.key,value:null,note:'القيمة مبتترجعش من القاعدة أبدًا'}]) },
  remove:function(){ return Promise.reject(new Error('مسح المفتاح مش متاح من الشاشة — القيمة مبتترجعش، والحفظ بيستبدلها')) },
  test:function(){ return window.askMunjiz('اختبار اتصال', null) }
 };

 /* ===== ملخص البيانات (مش كل الداتا) ===== */
 window.buildMunjizContext = async function(){
  var parts=[];
  async function t(label, fn){
   try{ var v=await fn(); if(v!=null) parts.push(label+': '+(typeof v==='string'?v:JSON.stringify(v).slice(0,600))); }catch(e){try{window.__swallow&&window.__swallow('L15921',e)}catch(_){}}
  }
  await t('ملخص لوحة التحكم', async function(){ var d=new Date(),f=new Date(d.getFullYear(),d.getMonth(),1); var iso=x=>x.toISOString().slice(0,10); var r=await SB.rpc('rpc_dashboard_summary',{p_from:iso(f),p_to:iso(d)}); return r; });
  await t('تقييم المخزون', async function(){ var r=await SB.rpc('rpc_inventory_valuation',{}); return r; });
  await t('ميزان المراجعة', async function(){ var r=await SB.rpc('rpc_trial_balance',{p_start_date:null,p_end_date:null}); var rows=(r&&r.rows)||[]; return rows.slice(0,12).map(function(x){return x.accountCode+' '+x.accountName+' مدين '+(x.finalDebit||0)+' دائن '+(x.finalCredit||0)}).join(' | '); });
  return parts.join('\n');
 };

 /* ===== الحفظ لكل مستخدم (رسايل مش أسرار) ===== */
 function userKey(){ var u=''; try{ u=(window.__user&&(window.__user.id||window.__user.username))||'' }catch(e){try{window.__swallow&&window.__swallow('L15930',e)}catch(_){}} return 'munjiz_chat_'+(u||'default'); }
 function loadHist(){ try{ return JSON.parse(localStorage.getItem(userKey())||'[]') }catch(e){ return [] } }
 function saveHist(h){ try{ localStorage.setItem(userKey(), JSON.stringify(h.slice(-60))) }catch(e){try{window.__swallow&&window.__swallow('L15932',e)}catch(_){}} }

 var CHIPS=['الأصناف الراكدة إيه؟','اعمل لى خطة لتحسين المبيعات','إيه أكبر ٥ أرصدة؟','ملخص الشهر'];

 function drawer(){
  var d=document.getElementById('munjizDrawer');
  if(d)return d;
  d=document.createElement('div');
  d.id='munjizDrawer';
  d.style.cssText='position:fixed;inset-block:0;inset-inline-end:0;width:min(430px,100%);background:var(--card,#fff);color:var(--ink);border-inline-start:1px solid var(--line);box-shadow:-12px 0 30px rgba(15,23,42,.12);display:flex;flex-direction:column;z-index:9000;transform:translateX(0)';
  d.innerHTML=
   '<div style="display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--line)">'+
    '<b style="font-size:14px">منجز</b><span class="mut" style="font-size:11.5px">مساعدك الذكي</span>'+
    '<span style="margin-inline-start:auto"></span>'+
    '<button class="b g" type="button" id="munjizSettings" style="font-size:12px">الإعدادات</button>'+
    '<button class="b sq g" type="button" id="munjizClose" aria-label="إغلاق">✕</button></div>'+
   '<div id="munjizMsgs" style="flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px;font-size:13px"></div>'+
   '<div id="munjizChips" style="display:flex;gap:6px;flex-wrap:wrap;padding:0 14px 8px"></div>'+
   '<div style="display:flex;gap:8px;padding:10px 14px 14px;border-top:1px solid var(--line)">'+
    '<input class="ctl" id="munjizInput" placeholder="اسأل منجز عن أرقامك..." style="flex:1">'+
    '<button class="b p" type="button" id="munjizSend">إرسال</button>'+
    '<button class="b g" type="button" id="munjizStop" hidden>إيقاف</button></div>';
  document.body.appendChild(d);
  document.getElementById('munjizClose').addEventListener('click', function(){ d.remove(); });
  var _ms=document.getElementById('munjizSettings'); if(_ms)_ms.hidden=true;
  document.getElementById('munjizSend').addEventListener('click', send);
  document.getElementById('munjizStop').addEventListener('click', function(){ window.__munjizAbort=true; });
  document.getElementById('munjizInput').addEventListener('keydown', function(e){ if(e.key==='Enter') send(); });
  CHIPS.forEach(function(c){
   var b=document.createElement('button');
   b.className='b g'; b.type='button'; b.style.fontSize='11.5px'; b.textContent=c;
   b.addEventListener('click', function(){ document.getElementById('munjizInput').value=c; document.getElementById('munjizInput').focus(); });
   document.getElementById('munjizChips').appendChild(b);
  });
  renderMsgs(loadHist());
  return d;
 }
 function bubble(role, text){
  var wrap=document.createElement('div');
  wrap.style.cssText='display:flex;'+(role==='user'?'justify-content:flex-start':'justify-content:flex-end');
  var b=document.createElement('div');
  b.style.cssText='max-width:85%;padding:9px 12px;border-radius:12px;line-height:1.7;white-space:pre-wrap;'+
   (role==='user'?'background:#eef4ff;color:#1e3a8a':'background:#f6f7fb;color:#0f172a');
  b.textContent=text;
  wrap.appendChild(b);
  return wrap;
 }
 function renderMsgs(h){
  var host=document.getElementById('munjizMsgs'); if(!host)return;
  host.innerHTML='';
  if(!h.length){
   var n=document.createElement('div'); n.className='mut'; n.style.fontSize='12px';
   n.textContent='اسأل منجز عن أرقامك. الردود بتتحفظ على الجهاز ده لكل مستخدم.';
   host.appendChild(n);
  }
  h.forEach(function(m){ host.appendChild(bubble(m.role, m.text)); });
  host.scrollTop=host.scrollHeight;
 }
 async function send(){
  var inp=document.getElementById('munjizInput');
  var q=String(inp.value||'').trim();
  if(!q)return;
  var h=loadHist(); h.push({role:'user',text:q}); saveHist(h); renderMsgs(h);
  inp.value='';
  var msgs=document.getElementById('munjizMsgs');
  var loading=document.createElement('div'); loading.className='mut'; loading.style.fontSize='12px'; loading.textContent='منجز بيفكر…';
  msgs.appendChild(loading); msgs.scrollTop=msgs.scrollHeight;
  document.getElementById('munjizStop').hidden=false;
  window.__munjizAbort=false;
  try{
   var ctx=null,ans=null;
   /* v1487: فشل منجز بيظهر فى المحادثة بدل ما يرمى */
   try{ ctx=await buildMunjizContext(); ans=await window.askMunjiz(q, ctx); }catch(_mj){try{window.__swallow&&window.__swallow('L1487mj',e)}catch(_){}}
   loading.remove();
   h.push({role:'assistant',text:String((ans&&ans.answer)||ans||'')}); saveHist(h); renderMsgs(h);
  }catch(e){
   loading.remove();
   var m=(e&&e.message)||'مش قادر أرد';
   h.push({role:'assistant',text:'⚠️ '+m}); saveHist(h); renderMsgs(h);
  }
  document.getElementById('munjizStop').hidden=true;
 }

 /* ===== زرار «منجز» فى الهيدر ===== */
 /* v337: «منجز» تفتح لوحة منجز بس — تقفل أى overlay تانى قبلها، ودوسة تانية تقفلها */
 function munjizCloseOthers(){
  try{var h=document.getElementById('__mjhost'); if(h&&h.parentNode)h.parentNode.removeChild(h);}catch(e){try{window.__swallow&&window.__swallow('L16017',e)}catch(_){}}
  try{var _ovs=document.querySelectorAll('.over'); if(_ovs.length){ var _last=_ovs[_ovs.length-1]; if(_last.id!=='munjizDrawer') _last.remove(); }}catch(e){try{window.__swallow&&window.__swallow('L16018',e)}catch(_){}}
  try{Array.prototype.forEach.call(document.querySelectorAll('.pop'),function(el){ el.remove(); });}catch(e){try{window.__swallow&&window.__swallow('L16019',e)}catch(_){}}
  try{Array.prototype.forEach.call(document.querySelectorAll('#shade'),function(el){ el.classList.remove('on','show'); el.hidden=true; });}catch(e){try{window.__swallow&&window.__swallow('L16020',e)}catch(_){}}
 }
 function munjizToggle(){
  var d=document.getElementById('munjizDrawer');
  if(d){ d.remove(); return; }
  munjizCloseOthers();
  /* v1690 (عيب ٨١): كان بيعمل openRoute('ai-chat') فيخرج الكاشير من الشاشة اللي فيها.
     دلوقتي بيفتح لوحة المحادثة جنب الشاشة، والدوسة التانية بتقفلها. */
  drawer();
 }
 document.addEventListener('click', function(e){
  if(!e.target||!e.target.closest)return;
  var b=e.target.closest('.field.ai');
  if(!b)return;
  e.preventDefault(); e.stopImmediatePropagation();
  munjizToggle();
 }, true);
 document.addEventListener('keydown', function(e){
  if(e.key!=='Escape')return;
  var d=document.getElementById('munjizDrawer'); if(d) d.remove();
 }, true);


PAGES['ai-chat']={t:'محادثة منجز',sec:'منجز',html:function(){return (window.__aiChatHTML?window.__aiChatHTML():'')}};
/* v831: شاشة إعدادات منجز — حالة المفتاح من القاعدة (متظبط/مش متظبط) + تعيين ومسح المفتاح */
(function(){
 if(window.__v831ai)return; window.__v831ai=1;
 /* أسماء الدوال — مكان واحد يتغيّر لما وكيل القاعدة يبعتها نهائي */
 var RPC={status:'rpc_ai_status', set:'rpc_ai_set_key', clear:'rpc_ai_clear_key'};
 var ST={busy:0,configured:null,model:'',err:'',note:''};
 function E(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v831]',m)}catch(e){console.warn('[v831] toast',e)}}
 function errText(e){
  var m=String((e&&(e.message||e.details||e.hint))||e||'');
  if(/does not exist|not find the function|PGRST202|404/i.test(m))return 'الدالة مش موجودة على القاعدة لسه — وكيل القاعدة هيبعت الاسم النهائي';
  if(/permission denied|42501|صلاحية/i.test(m))return 'مالكش صلاحية تعديل مفتاح المساعد — لازم حساب أدمن';
  return m||'مرفوض';
 }
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function mine(){return route()==='ai-settings'}
 function html(){
  var st=(ST.configured===true)?'<span style="color:#15803d;font-weight:700">متظبط</span>'
   :(ST.configured===false?'<span style="color:#b91c1c;font-weight:700">مش متظبط</span>'
   :'<span class="mut">بيتم القراءة…</span>');
  var model=ST.model?(' · الموديل: '+E(ST.model)):'';
  return '<div data-form><div class="phead"><div class="ptitle"><h2>منجز AI</h2><small>حالة المفتاح والموديل</small></div>'
   +'<div class="acts"><button class="b g" type="button" id="aiReload">تحديث الحالة</button></div></div>'
   +'<div class="card sec"><div class="top"><b>حالة المساعد</b></div>'
   +'<div id="aiState" style="margin-top:8px;font-size:13.5px">المفتاح: '+st+model+'</div>'
   +'<div id="aiStat" class="mut" style="font-size:12px;margin-top:6px">'+E(ST.note||'')+'</div></div>'
   +'<div class="card sec"><div class="top"><b>حدّد المفتاح</b></div>'
   +'<div class="mut" style="font-size:12px;margin:6px 0 10px">المفتاح بيتكتب هنا مرة واحدة وبيتبعت للقاعدة. مش بيرجع للشاشة تاني، ومش بيتخزن على الجهاز.</div>'
   +'<div class="cols" style="--n:2">'
   +'<div class="field2"><label>مفتاح الـAPI</label><input class="ctl" id="aiKey" type="password" autocomplete="new-password" placeholder="••••••••"></div>'
   +'<div class="field2"><label>الموديل</label><input class="ctl" id="aiModel" value="'+E(ST.model||'')+'" placeholder="بيظهر من القاعدة" readonly></div>'
   +'</div>'
   +'<div class="acts" style="margin-top:10px"><button class="b p" type="button" id="aiSet">حدّد المفتاح</button>'
   +'<button class="b g" type="button" id="aiClear"'+(ST.configured===true?'':' disabled')+'>امسح المفتاح</button></div>'
   +'<div id="aiErr" style="color:#b91c1c;font-size:12.5px;min-height:16px;margin-top:8px"></div></div>'
   +'<div class="card sec"><h4>تحليلات منجز</h4><div class="mut" style="padding:6px 0">توقع المبيعات · سلوك العملاء · عروض وخصومات · منتجات راكدة — الأرقام من القاعدة.</div>'
   +'<div class="note" style="margin-top:8px">لو مفيش مفتاح متسجل، التحليلات بتشتغل والتوصيات بس هى اللى محتاجة مفتاح.</div></div></div>';
 }
 function status(){
  var er=document.getElementById('aiErr');
  return SB.rpc(RPC.status,{}).then(function(res){
   var o=(res&&(res.data||res))||{};
   if(o&&o.ok===false){ST.configured=false;ST.err=String(o.message||o.error||'');return}
   ST.configured=(o.configured===true)?true:(o.configured===false?false:null);
   ST.model=String(o.model||'');
   ST.err='';
  }).catch(function(e){
   ST.err=errText(e);ST.configured=null;
   if(er)er.textContent='مش قادر أقرأ الحالة: '+ST.err;
  });
 }
 function paint(){
  var scr=document.getElementById('screen'); if(!scr)return;
  if(!document.getElementById('aiKey')) scr.innerHTML=html();
  else{
   var box=document.getElementById('aiStat'); if(box)box.textContent=ST.note||'';
   var sl=document.getElementById('aiState');
   if(sl){
    var stt=(ST.configured===true)?'<span style="color:#15803d;font-weight:700">متظبط</span>'
     :(ST.configured===false?'<span style="color:#b91c1c;font-weight:700">مش متظبط</span>'
     :'<span class="mut">بيتم القراءة…</span>');
    sl.innerHTML='المفتاح: '+stt+(ST.model?(' · الموديل: '+E(ST.model)):'');
   }
   var cb2=document.getElementById('aiClear'); if(cb2)cb2.disabled=(ST.configured!==true);
  }
  var rl=document.getElementById('aiReload');
  if(rl&&!rl.__w){rl.__w=1;rl.addEventListener('click',function(){status().then(function(){ST.note='';paint();say('اتحدثت الحالة')})})}
  var sb=document.getElementById('aiSet');
  if(sb&&!sb.__w){sb.__w=1;sb.addEventListener('click',function(ev){
   ev.preventDefault();ev.stopPropagation();
   var inp=document.getElementById('aiKey'),er=document.getElementById('aiErr');
   var v=inp?String(inp.value||'').trim():'';
   if(!v){if(er)er.textContent='اكتب المفتاح الأول';return}
   if(er)er.textContent='';
   sb.disabled=true;
   SB.rpc(RPC.set,{p_key:v}).then(function(res){
    sb.disabled=false;
    var o=(res&&(res.data||res))||{};
    if(o&&o.ok===false){if(er)er.textContent='القاعدة رفضت: '+String(o.message||o.error||'مرفوض');return}
    if(inp)inp.value='';
    return status().then(function(){
     ST.note='اتحفظ المفتاح '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+' · المفتاح مش بيترجع للشاشة';
     paint();
     say(ST.configured===true?'المفتاح متظبط':'اتحفظ — بس الحالة لسه مش متظبط، راجع المفتاح');
    });
   }).catch(function(e){
    sb.disabled=false;
    if(er)er.textContent='مش قادر أحفظ المفتاح: '+errText(e);
   });
  })}
  var cb=document.getElementById('aiClear');
  if(cb&&!cb.__w){cb.__w=1;cb.addEventListener('click',function(ev){
   ev.preventDefault();ev.stopPropagation();
   var er=document.getElementById('aiErr');
   window.__cfm('هيتشال مفتاح المساعد. التحليلات هتفضل شغالة، والتوصيات هتقف لحد ما تحدد مفتاح جديد. تأكد؟',function(){
   cb.disabled=true;
   SB.rpc(RPC.clear,{}).then(function(res){
    cb.disabled=false;
    var o=(res&&(res.data||res))||{};
    if(o&&o.ok===false){if(er)er.textContent='القاعدة رفضت: '+String(o.message||o.error||'مرفوض');return}
    return status().then(function(){ST.note='اتمسح المفتاح';paint();say('اتمسح المفتاح')});
   }).catch(function(e){
    cb.disabled=false;
    if(er)er.textContent='مش قادر أمسح المفتاح: '+errText(e);
   });
   });
  })}
 }
 var tries=0;
 (function reg(){
  try{
   if(typeof PAGES==='object'&&PAGES){
    var def=PAGES['ai-settings']||{t:'منجز AI',sec:'الإعدادات'};
    def.t='منجز AI';
    def.sec=def.sec||'الإعدادات';
    def.html=function(){return html()};
    PAGES['ai-settings']=def;
    return;
   }
  }catch(e){console.warn('[v831] register',e);return}
  if(++tries>40)return;
  setTimeout(reg,300);
 })();
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v831){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(wire,0);setTimeout(wire,250);setTimeout(wire,900);return ret};
  try{_o.__v831=1}catch(e){}
 }
 function wire(){
  if(!mine())return;
  var scr=document.getElementById('screen'); if(!scr)return;
  if(!document.getElementById('aiKey')) scr.innerHTML=html();
  paint();
  if(ST.configured===null&&!ST.busy){ST.busy=1;status().then(function(){ST.busy=0;paint()})}
 }
 setTimeout(wire,700); setTimeout(wire,1600);
})();
})();


;

/* v832: شبكة أمان للتواريخ — أي تاريخ معروض يوم/شهر/سنة يتحوّل ISO قبل ما يتبعت، والفاضي يتبعت null */
(function(){
 if(window.__v832dt)return; window.__v832dt=1;
 var ISO=/^\d{4}-\d{2}-\d{2}$/;
 var DMY=/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/;
 var YMDs=/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/;
 function pad(n){return (n<10?'0':'')+n}
 function ok(mo,d){return mo>=1&&mo<=12&&d>=1&&d<=31}
 function toISO(v){
  var s=String(v).trim();
  if(!s||ISO.test(s))return v;
  var m=DMY.exec(s);
  if(m){
   var d=Number(m[1]),mo=Number(m[2]),y=Number(m[3]);
   if(!ok(mo,d)&&ok(d,mo)){var t=d;d=mo;mo=t}
   if(ok(mo,d))return y+'-'+pad(mo)+'-'+pad(d);
   return v;
  }
  var m2=YMDs.exec(s);
  if(m2){var y2=Number(m2[1]),mo2=Number(m2[2]),d2=Number(m2[3]);if(ok(mo2,d2))return y2+'-'+pad(mo2)+'-'+pad(d2)}
  if(/^\d{4}-\d{2}-\d{2}T/.test(s))return s.slice(0,10);
  return v;
 }
 var DATEKEY=/(date|_at$|from$|to$|birth|hire|insurance|due|expiry|start$|end$|period)/i;
 window.__toISOdate=toISO;
 function fixArgs(a){
  if(!a||typeof a!=='object'||a instanceof Date)return a;
  var out=Array.isArray(a)?[]:{};
  Object.keys(a).forEach(function(k){
   var v=a[k];
   if(typeof v==='string'){
    if(!DATEKEY.test(k)){out[k]=v;return}
    if(v===''){out[k]=null;return}
    out[k]=toISO(v);return;
   }
   if(v&&typeof v==='object'){out[k]=fixArgs(v);return}
   out[k]=v;
  });
  return out;
 }
 window.__fixDates=fixArgs;
 function wrap(name){
  var f=window.SB&&SB[name];
  if(typeof f!=='function'||f.__v832)return;
  var w=function(){
   var args=[].slice.call(arguments);
   try{
    for(var i=0;i<args.length;i++){ if(args[i]&&typeof args[i]==='object'&&!(args[i] instanceof Date)){ args[i]=fixArgs(args[i]); } }
   }catch(e){console.warn('[v832] fixArgs',e)}
   return f.apply(window.SB,args);
  };
  w.__v832=1;
  try{SB[name]=w}catch(e){}
 }
 var n=0;
 (function boot(){
  try{
   if(window.SB&&typeof SB.rpc==='function'){ wrap('rpc'); wrap('table'); wrap('call'); return }
  }catch(e){}
  if(++n>60)return;
  setTimeout(boot,250);
 })();
})();

;

/* v840: رسائل القاعدة بتمر زي ما هى — مفيش ترجمة لأخطاء المفاتيح الأجنبية */
window.__dbMsg=function(s){
 var t=String(s==null?'':s);
 if(!t)return 'القاعدة رفضت العملية';
 return /[\u0600-\u06FF]/.test(t) ? t : 'القاعدة رفضت العملية (السبب مش بالعربي — موجود في الكونسول)';
};

;

/* v339: زرار «تحديث» لازم يقول للمستخدم إيه اللى حصل + وقت آخر تحديث */
(function(){
 function hh(){var d=new Date(),p=function(x){return ('0'+x).slice(-2)};return p(d.getHours())+':'+p(d.getMinutes())}
 var CALLS=0, NAMES=[], TOASTS=0, LAST_AT=0;
 /* v340: نفس الرسالة مرتين ورا بعض فى أقل من ١.٥ ثانية = تشويش، بنشيل التكرار */
 (function(){
  if(!window.toast||window.toast.__dedupe)return;
  var _t=window.toast, lastTxt='', lastAt=0;
  var w=function(m){
   TOASTS++; LAST_AT=Date.now();
   var s=String(m==null?'':m), n=Date.now();
   if(s===lastTxt && n-lastAt<1500) return undefined;
   lastTxt=s; lastAt=n;
   return _t.apply(window,arguments);
  };
  w.__dedupe=1; w.__orig=_t;
  try{window.toast=w}catch(e){try{window.__swallow&&window.__swallow('L16076',e)}catch(_){}}
 })();
 function wrap(){
  if(!window.SB||typeof window.SB.rpc!=='function')return;
  if(SB.rpc.__cnt)return;
  var o=SB.rpc;
  SB.rpc=function(n,a){CALLS++;NAMES.push(String(n||''));return o.apply(SB,arguments)};
  SB.rpc.__cnt=1;
 }
 wrap(); setInterval(wrap,400);
 window.__refreshStats=function(){return {calls:CALLS,names:NAMES.slice(-6)}};
 function chip(txt){
  try{
   var head=document.querySelector('#screen .phead .ptitle'); if(!head)return;
   var el=head.querySelector('#__lastUpd');
   if(!el){el=document.createElement('small');el.id='__lastUpd';el.className='mut';el.style.cssText='display:block;margin-top:2px;font-size:11.5px';head.appendChild(el)}
   el.textContent='آخر تحديث '+txt;
  }catch(e){try{window.__swallow&&window.__swallow('L16093',e)}catch(_){}}
 }
 var SEL='[data-act="refresh"],#poReload,#brReload,#bnReload,#coaReload,#qmReload,#crmReload,#fxReload,#jtReload,#prjReload,#ptReload,#csReload,#lotReload,#eoReload,#icReload,#posRefresh,button[aria-label="تحديث"]';
 document.addEventListener('click',function(e){
  var t=e.target; if(!t||!t.closest)return;
  var b=t.closest(SEL); if(!b)return;
  var c0=CALLS, h0=((document.getElementById('screen')||{}).innerHTML||'').length;
  var t0=TOASTS;
  var tel0=document.getElementById('toast'), ttxt0=tel0?String(tel0.textContent||''):'';
  setTimeout(function(){
   if(TOASTS>t0) return; /* الشاشة نفسها قالت للمستخدم حاجة — منكررهاش */
   if(Date.now()-LAST_AT<1600) return; /* رسالة ظهرت للتو (حتى لو اتندهت قبل ما نسجّل) */
   var tel1=document.getElementById('toast');
   if(tel1 && !tel1.hidden && String(tel1.textContent||'')!==ttxt0) return; /* رسالة ظاهرة على الشاشة */
   var c1=CALLS, h1=((document.getElementById('screen')||{}).innerHTML||'').length;
   if(c1>c0||h1!==h0){var s2=hh();try{toast('اتحدّث · '+s2)}catch(_){try{window.__swallow&&window.__swallow('L16108',_)}catch(_){}}chip(s2);}
   else{try{toast('التحديث اتنفّذ · مفيش تغيير ظاهر')}catch(_){try{window.__swallow&&window.__swallow('L16109',_)}catch(_){}}}
  },1200);
 },true);
})();

;

/* v343: «تصدير» بيطلّع CSV فعلى بـUTF-8 BOM — ولو الشاشة بتصدّر بنفسها منلمسش */
(function(){
 var DLS=0;
 try{
  var _c=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){ if(this.download||(this.href&&this.href.indexOf('blob:')===0)) DLS++; return _c.apply(this,arguments); };
  var _co=URL.createObjectURL;
  URL.createObjectURL=function(b){ DLS++; return _co.apply(URL,arguments); };
 }catch(e){try{window.__swallow&&window.__swallow('L16124',e)}catch(_){}}
 function cellText(td){ return String(td.innerText||td.textContent||'').replace(/\s+/g,' ').trim(); }
 function grab(){
  var scr=document.getElementById('screen'); if(!scr) return null;
  var table=scr.querySelector('table'); if(!table) return null;
  var heads=[].map.call(table.querySelectorAll('thead th'),function(th){return cellText(th)});
  var rows=[];
  [].forEach.call(table.querySelectorAll('tbody tr'),function(tr){
   var cells=[].map.call(tr.children,cellText);
   if(cells.join('').trim()==='') return;
   rows.push(cells);
  });
  if(!heads.length && rows.length) heads=rows[0].map(function(_,i){return 'عمود '+(i+1)});
  return {heads:heads,rows:rows};
 }
 /* v587: كاتب CSV وداونلود CSV اتشالوا — التصدير بقى Excel بس */
 document.addEventListener('click',function(e){
  var t=e.target; if(!t||!t.closest) return;
  var b=t.closest('[data-act="export"]'); if(!b) return;
  try{ if(['customers','suppliers','quotations','orders','delivery-notes','receipts','stock-entries','pos-opening','sales-persons'].indexOf(ROUTE)>=0) return; }catch(_){try{window.__swallow&&window.__swallow('L16143',_)}catch(_){}}
  var d0=DLS;
  setTimeout(function(){
   if(DLS>d0) return; /* الشاشة صدّرت بنفسها */
   var g=grab();
   if(!g||!g.rows.length){ try{toast('مفيش صفوف على الشاشة تتصدّر')}catch(_){try{window.__swallow&&window.__swallow('L16148',_)}catch(_){}} return; }
   var r=(typeof ROUTE!=='undefined'&&ROUTE)?String(ROUTE):'export';
   /* v587: CSV اتشال من المسار ده — التصدير بقى Excel حقيقى */
   var _base=r.replace(/[\/]/g,'-');
   if(typeof window.__xlsxExport!=='function'){ try{toast('تصدير Excel مش متاح على الشاشة دي')}catch(_){try{window.__swallow&&window.__swallow('L16152',_)}catch(_){}} return; }
   try{ var _f=window.__xlsxExport(_base,g.heads,g.rows); try{toast('اتصدّر '+g.rows.length+' صف'+(window.__expNote?window.__expNote(g.rows.length):'')+' فى '+_f.name)}catch(_){try{window.__swallow&&window.__swallow('L16153',_)}catch(_){}} }
   catch(_e){ try{toast('تعذّر تصدير ملف Excel')}catch(_){try{window.__swallow&&window.__swallow('L16154',_)}catch(_){}} }
   try{toast('اتصدّر '+g.rows.length+' صف')}catch(_){try{window.__swallow&&window.__swallow('L16155',_)}catch(_){}}
  },1500);
 },true);
 window.__exportStats=function(){return {downloads:DLS}};
})();

;

/* v346: زرار «فتح التقرير» فى مركز التقارير ميسكتش — التقارير اللى ملهاش شاشة تقول كده */
(function(){
 document.addEventListener('click',function(e){
  var t=e.target; if(!t||!t.closest) return;
  var b=t.closest('[data-act="na"]'); if(!b) return;
  e.preventDefault();
  try{toast('التقرير ده لسه مش مبني — قول لى وأبنيه')}catch(_){try{window.__swallow&&window.__swallow('L16169',_)}catch(_){}}
 },true);
})();

;

/* v347: توضيح غموض نقاط البيع (بدون تغيير أى منطق بيع) */
(function(){
 function route(){ try{return String(ROUTE||'')}catch(e){return ''} }
 function note(afterEl,txt,id){
  try{
   if(!afterEl||!afterEl.parentNode) return;
   if(id&&document.getElementById(id)) return;
   var d=document.createElement('div'); if(id)d.id=id;
   d.className='mut'; d.style.cssText='font-size:11.5px;margin:6px 0 0';
   d.textContent=txt; afterEl.parentNode.insertBefore(d,afterEl.nextSibling);
  }catch(e){try{window.__swallow&&window.__swallow('L16185',e)}catch(_){}}
 }
 function byLabel(txt){
  var labs=[].slice.call(document.querySelectorAll('#screen .field2 label, #screen label'));
  return labs.filter(function(l){return String(l.textContent||'').indexOf(txt)>=0})[0]||null;
 }
 function fixPosConfig(){
  if(document.body.getAttribute('data-posfix')==='1') return;
  var scr=document.getElementById('screen'); if(!scr) return;
  /* ١) شيل لافتة «مش مدعوم» */
  var removed=0;
  [].slice.call(scr.querySelectorAll('span')).forEach(function(sp){
   var t=String(sp.textContent||'');
   if(t.indexOf('مش مدعوم')>=0 && t.length<40){ sp.textContent=''; sp.style.display='none'; removed++; }
  });
  /* ٢) نوع المستند: سطر مقروء بدل راديوهين مش بيتحفظوا */
  if(!document.getElementById('posDocTypeLine')){
   var h4=[].slice.call(scr.querySelectorAll('h4')).filter(function(h){return String(h.textContent||'').trim()==='نوع الفاتورة'})[0];
   var card=h4?(h4.closest('.card')||h4.parentElement):null;
   if(card){
    [].slice.call(card.querySelectorAll('label.rcard')).forEach(function(l){l.style.display='none';l.setAttribute('aria-hidden','true')});
    [].slice.call(card.querySelectorAll('p.mut')).forEach(function(p){p.style.display='none'});
    var box=document.createElement('div'); box.id='posDocTypeLine';
    box.style.cssText='margin:4px 0 10px;font-size:13px';
    box.innerHTML='<b>نوع المستند: فاتورة مبيعات</b> <span class="mut">— ثابت حاليًا</span>'+
      '<div class="mut" style="font-size:11.5px;margin-top:4px">فاتورة نقطة البيع بتتجمّع مع بعضها وتُدمج عند إقفال الوردية (دالة الدمج شغالة). الاختيار بين الاتنين مش متاح فى الإعدادات دلوقتى.</div>';
    h4.parentNode.insertBefore(box,h4.nextSibling);
   }
  }
  /* ٣) الآجل */
  var c=byLabel('السماح بالبيع الآجل');
  if(c) note(c.closest('.field2')||c,'لسه مش مفعّلة: شاشة البيع بتبيع كاش بس لحد ما تضيف طريقة دفع «آجل».','posCreditNote');
  /* ٤) التقريب */
  var r=byLabel('تقريب النقدية');
  if(r) note(r.closest('.field2')||r,'مثال: الإجمالي ٥٤٠.٥٠ يتحصّل ٥٤٠ لو الفئة ١.٠٠.','posRoundNote');
  if(removed) document.body.setAttribute('data-posfix','1');
 }
 function fixPosScreen(){
  if(document.body.getAttribute('data-posscr')==='1') return;
  var inp=document.getElementById('posDiscPct'); if(!inp) return;
  var row=inp.closest('.field2')||inp.parentNode;
  note(row,'اكتب فى واحد بس — التانى بيتفضّى لوحده.','posDiscNote');
  var h=document.querySelector('#screen .top small.mut');
  if(h && String(h.textContent||'').indexOf('الرقم على الكارت')>=0){
   h.textContent='الرقم الكبير على الكارت = المتاح للبيع (مش السعر)';
  }
  document.body.setAttribute('data-posscr','1');
 }
 function tick(){
  var r=route();
  if(r==='pos-config') fixPosConfig();
  else if(r==='pos-screen') fixPosScreen();
  else { document.body.removeAttribute('data-posfix'); document.body.removeAttribute('data-posscr'); }
 }
 setInterval(tick,1200); tick();
})();

;

/* v349: قراءة إعدادات نقاط البيع صح + الأدوار من المستخدمين + وضوح الملاحظة */
(function(){
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function pick(o,keys){ if(!o)return undefined; for(var i=0;i<keys.length;i++){ if(o[keys[i]]!=null) return o[keys[i]] } return undefined }
 function setVal(el,v){
  if(!el||v==null) return false;
  if(el.tagName==='SELECT'){
   var opts=[].slice.call(el.options);
   var sv=String(v);
   var hit=opts.filter(function(o){return String(o.value)===sv})[0]||opts.filter(function(o){return String(o.textContent||'').trim()===sv})[0];
   if(!hit&&typeof v==='boolean'){ hit=opts.filter(function(o){return /نعم/.test(String(o.textContent||''))})[0]; if(!v) hit=opts.filter(function(o){return /^لا$|لا/.test(String(o.textContent||'').trim())})[0]; }
   if(!hit&&typeof v==='string'){ hit=opts.filter(function(o){return String(o.value).toLowerCase()===sv.toLowerCase()||String(o.textContent||'').trim().toLowerCase()===sv.toLowerCase()})[0]; }
   if(hit){ el.value=hit.value; syncXsel(el); return true }
   return false;
  }
  if(el.type==='checkbox'){ el.checked=!!v; return true }
  el.value=String(v); return true;
 }
 function syncXsel(el){
  try{
   if(!el||el.tagName!=='SELECT') return;
   var btn=el.parentElement?el.parentElement.querySelector('.xselbtn'):null;
   if(!btn) return;
   var opt=el.options[el.selectedIndex];
   var t=opt?String(opt.textContent||'').trim():'';
   if(!t) return;
   var span=[].slice.call(btn.querySelectorAll('span')).filter(function(x){return !x.children.length})[0];
   if(span){ span.textContent=t; return }
   var txt=[].slice.call(btn.childNodes).filter(function(n){return n.nodeType===3})[0];
   if(txt){ txt.textContent=t; return }
   btn.appendChild(document.createTextNode(t));
  }catch(e){try{window.__swallow&&window.__swallow('L16275',e)}catch(_){}}
 }
 function labelEl(txt){
  var labs=[].slice.call(document.querySelectorAll('#screen .field2 label, #screen label'));
  return labs.filter(function(l){return String(l.textContent||'').indexOf(txt)>=0})[0]||null;
 }
 function applyPosCfg(){
  if(route()!=='pos-config') return;
  if(!window.SB||typeof SB.rpc!=='function') return;
  SB.rpc('rpc_pos_settings',{}).then(function(r){
   var d=(Array.isArray(r)?r[0]:r)||{};
   var map=[['عملة نقطة البيع',['currency','pos_currency']],
            ['المستودع الافتراضي',['defaultWarehouseId','pos_default_warehouse_id']],
            ['السماح بالبيع الآجل',['allowCreditSales','pos_allow_credit_sales']],
            ['طباعة الإيصال',['printReceipt','pos_print_receipt']],
            ['تقريب النقدية',['cashRounding','pos_cash_rounding']],
            ['بادئة رقم الفاتورة',['invoicePrefix','pos_invoice_prefix']]];
   var applied=0;
   /* الخزنة الافتراضية (754) */
   try{
    if(d.defaultTreasuryName||d.defaultTreasuryId){
     var h=[].slice.call(document.querySelectorAll('#screen h4')).filter(function(x){return String(x.textContent||'').indexOf('إعدادات نقاط البيع المحفوظة')>=0})[0];
     var card=h?(h.closest('.card')||h.parentElement):null;
     if(card && !document.getElementById('posTreasuryLine')){
      var t=document.createElement('div'); t.id='posTreasuryLine';
      t.style.cssText='font-size:12.5px;margin:6px 0 0';
      t.innerHTML='<b>الخزنة الافتراضية:</b> '+(d.defaultTreasuryName?String(d.defaultTreasuryName):'<span class="mut">معرّف محفوظ — الاسم مش راجع من الدالة</span>');
      card.appendChild(t);
     }
    }
   }catch(e){try{window.__swallow&&window.__swallow('L16305',e)}catch(_){}}
   map.forEach(function(m){
    var lab=labelEl(m[0]); if(!lab) return;
    var host=lab.closest('.field2')||lab.parentElement; if(!host) return;
    var el=host.querySelector('select,input,textarea'); if(!el) return;
    var v=pick(d,m[1]); if(v===undefined) return;
    if(setVal(el,v)) applied++;
    /* المستودع: لو الـuuid مش فى القايمة، هات الاسم من قايمة المستودعات */
    if(m[1][0]==='defaultWarehouseId' && el.tagName==='SELECT' && String(el.value)!==String(v)){
     var uid=String(v);
     if(window.SB&&typeof SB.rpc==='function'){
      SB.rpc('rpc_warehouses_select_list',{}).then(function(wr){
       var rows=Array.isArray(wr)?wr:((wr&&(wr.rows||wr.data))||[]);
       var hit=rows.filter(function(w){return String(w.id||w.warehouse_id)===uid})[0];
       var nm=hit?String(hit.name||hit.warehouse_name||hit.code||''):'';
       var o=document.createElement('option');
       o.value=uid; o.textContent=nm||'مستودع غير موجود';
       el.appendChild(o); el.value=uid; syncXsel(el);
       applied++;
      }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
     }
    }
   });
   document.body.setAttribute('data-posvals',String(applied));
 }).catch(function(e){ try{ window.__posCfgFail=1; window.__loadFail('poscfg','تعذّر تطبيق إعدادات نقطة البيع المحفوظة — الفرم مش معبّى. متحفظش دلوقتى.',document.getElementById('screen')); try{document.querySelectorAll('#screen button').forEach(function(b){if(/حفظ/.test(b.textContent||'')){b.disabled=true;b.setAttribute('data-poscfgblock','1');b.setAttribute('title','تعذّر تحميل الإعدادات — الحفظ مقفول')}})}catch(_){} }catch(_){} });
 }
 /* الأدوار: من المستخدمين الحقيقيين بدل أسماء إنجليزية ثابتة */
 function fixRoles(){
  if(route()!=='pos-config') return;
  var h=[].slice.call(document.querySelectorAll('#screen h4')).filter(function(x){return String(x.textContent||'').indexOf('الأدوار المؤهلة')>=0})[0];
  if(!h) return;
  var card=h.closest('.card'); if(!card||card.getAttribute('data-rolesfix')==='1') return;
  if(!window.SB||typeof SB.rpc!=='function') return;
  var render=function(items,savable){
   card.setAttribute('data-rolesfix','1');
   [].slice.call(card.querySelectorAll('.rowc')).forEach(function(n){n.remove()});
   var old2=document.getElementById('posRolesBox'); if(old2) old2.remove();
   var box=document.createElement('div'); box.id='posRolesBox';
   box.style.cssText='font-size:12.5px;line-height:2';
   if(!items.length){
    box.innerHTML='<div class="mut">مفيش أدوار فى جدول roles — قول لى وأنا أظبّط المصدر.</div>';
    card.appendChild(box); return;
   }
   box.innerHTML=items.map(function(it){
    var nm=String(it.name||''), lab=String(it.label||it.name||'');
    var on=it.eligible===true?' checked':'';
    var dis=savable?'':' disabled';
    return '<label style="display:flex;align-items:center;gap:8px;justify-content:flex-start;padding:2px 0">'+
     '<input type="checkbox" data-role-elig="'+nm.replace(/"/g,'')+'"'+on+dis+'>'+
     '<span>'+lab+'</span>'+
     (savable?'':'<span class="mut" style="font-size:11px">— هيتفعّل مع تحديث القاعدة</span>')+
     '</label>';
   }).join('');
   card.appendChild(box);
   if(savable){
    [].slice.call(box.querySelectorAll('input[data-role-elig]')).forEach(function(cb){
     cb.addEventListener('change',function(){
      var role=cb.getAttribute('data-role-elig'), want=!!cb.checked;
      cb.disabled=true;
      SB.rpc('rpc_role_pos_eligible_set',{p_role:role,p_eligible:want}).then(function(res){
       cb.disabled=false;
       var got=(res&&(res.posEligible===true||res.pos_eligible===true));
       cb.checked=(res&&res.posEligible!=null)?got:want;
       try{toast('اتحفظ: '+role+(cb.checked?' مؤهل لنقاط البيع':' مش مؤهل'))}catch(e){try{window.__swallow&&window.__swallow('L16368',e)}catch(_){}}
       /* إعادة قراءة من الدالة بعد الحفظ */
       setTimeout(function(){
        try{ SB.rpc('rpc_roles_list',{}).then(function(r){
         var rows=Array.isArray(r)?r:((r&&(r.rows||r.data))||[]);
         if(rows&&rows.length) render(normRows(rows),true);
        }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}}) }catch(e){try{window.__swallow&&window.__swallow('L16374',e)}catch(_){}}
       },500);
      }).catch(function(e){
       cb.checked=!want; cb.disabled=false;
       try{toast('مقدرناش نحفظ: '+((e&&(e.message||e.details))||'خطأ'))}catch(x){try{window.__swallow&&window.__swallow('L16378',x)}catch(_){}}
      });
     });
    });
   }
  };
  var normRows=function(rows){
   var out=[],seen={};
   (rows||[]).forEach(function(r){
    if(!r)return;
    var nm=String(r.name||r.role_name||r.code||'').trim();
    var lab=String(r.labelAr /* عقد مختلط — الاحتياطى مقصود */ ||r.label_ar||r.label||r.title||nm).trim();
    if(!nm&&!lab)return;
    var k=nm||lab; if(seen[k])return; seen[k]=1;
    out.push({name:nm||lab,label:lab||nm,eligible:(r.posEligible===true||r.pos_eligible===true)});
   });
   return out;
  };
  var viaRpc=function(){
   SB.rpc('rpc_roles_list',{}).then(function(r){
    var rows=Array.isArray(r)?r:((r&&(r.rows||r.data))||[]);
    render(normRows(rows),true);
   }).catch(function(){ viaTable(); });
  };
  var viaTable=function(){
   if(!window.SB||typeof SB.table!=='function'){ render([],false); return }
   SB.table('roles','select=name,label_ar,is_active,sort_order&limit=200').then(function(rows){
    var list=normRows(Array.isArray(rows)?rows:((rows&&(rows.rows||rows.data))||[]));
    list.sort(function(a,b){return String(a.label).localeCompare(String(b.label),'ar')});
    render(list,false);
   }).catch(function(){ render([],false) });
  };
  viaRpc();
 }
 function fixNoteColor(){
  if(route()!=='pos-config') return;
  var h=[].slice.call(document.querySelectorAll('#screen h4')).filter(function(x){return String(x.textContent||'').trim()==='نوع الفاتورة'})[0];
  var card=h&&(h.closest('.card')||h.parentElement); if(!card) return;
  [].slice.call(card.querySelectorAll('.note')).forEach(function(n){
   n.style.color='#334155'; n.style.background='#f8fafc'; n.style.fontSize='12px'; n.style.padding='8px 10px'; n.style.borderRadius='8px';
  });
 }
 function tick(){
  var r=route();
  if(r==='pos-config'){ applyPosCfg(); fixRoles(); fixNoteColor(); }
  else { document.body.removeAttribute('data-posvals'); }
 }
 setInterval(tick,1200); tick();
})();

;

/* v355: رصيد افتتاحى لأى خزنة موجودة — rpc_add_treasury_opening_balance */
(function(){
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function money(v){var n=Number(v);if(!isFinite(n))return '—';return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function today(){var d=new Date(),p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function say(m,err){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L16437',e)}catch(_){}}}

 var CACHE=[];
 function loadTreas(){
  if(!window.SB||typeof SB.rpc!=='function') return Promise.resolve([]);
  return SB.rpc('rpc_treasury_accounts_list',{}).then(function(r){ CACHE=rowsOf(r); return CACHE }).catch(function(e1505){try{window.__v1505miss&&window.__v1505miss(e1505)}catch(_){}return []});
 }
 function paint(){
  if(route()!=='bank-accounts') return;
  var host=document.getElementById('treOpenSec');
  var scr=document.getElementById('screen'); if(!scr) return;
  if(!host){
   host=document.createElement('div'); host.id='treOpenSec';
   host.className='card sec'; host.style.cssText='margin-top:14px';
   scr.appendChild(host);
  }
  var rows=CACHE||[];
  var h='<div class="top"><h4>الأرصدة الافتتاحية للخزائن</h4><small class="mut">لو الخزنة رصيدها صفر، الكاشير مش هيقدر يفتح وردية</small></div>';
  if(!rows.length){
   h+='<div class="mut" style="padding:14px">مفيش خزائن مسجّلة. اعمل خزنة من «خزنة/بنك جديد» الأول.</div>';
  } else {
   h+='<div class="tw"><table style="width:100%"><thead><tr><th>الخزنة</th><th>الرصيد الحالى</th><th>الرصيد الافتتاحى</th><th></th></tr></thead><tbody>';
   rows.forEach(function(t){
    var id=String(t.id||t.treasury_account_id||'');
    var nm=String(t.name||t.treasury_name||'خزنة');
    var bal=t.balance!=null?t.balance:(t.current_balance!=null?t.current_balance:null);
    var op=t.opening_balance!=null?t.opening_balance:(t.openingBalance!=null?t.openingBalance:null);
    h+='<tr data-tre="'+esc(id)+'"><td>'+esc(nm)+'</td>'+
       '<td><bdi dir="ltr">'+money(bal)+'</bdi></td>'+
       '<td><bdi dir="ltr">'+money(op)+'</bdi></td>'+
       '<td><button class="b p" type="button" data-tre-open="'+esc(id)+'" data-tre-name="'+esc(nm)+'" data-tre-op="'+(op==null?'':esc(op))+'">رصيد افتتاحى</button></td></tr>';
   });
   h+='</tbody></table></div>';
  }
  host.innerHTML=h;
 }
 function modal(id,name,opening){
  var old=document.getElementById('treOpenBox'); if(old) old.remove();
  var box=document.createElement('div'); box.id='treOpenBox'; box.className='over';
  var opN=(opening===''||opening==null)?0:Number(opening);
  var warn=(isFinite(opN)&&opN>0)?('<div class="note" id="treOpenWarn" style="margin:8px 0;color:#92400e;background:#fffbeb;padding:8px 10px;border-radius:8px">الخزنة «'+esc(name)+'» ليها رصيد افتتاحى مسجل بالفعل ('+money(opN)+' ج.م)</div>'):'';
  box.innerHTML='<div class="card" style="width:min(520px,94vw);padding:16px">'+
   '<h4 style="margin:0 0 10px">رصيد افتتاحى — '+esc(name)+'</h4>'+
   warn+
   '<div class="field2"><label>المبلغ *</label><input class="ctl" id="treOpenAmt" inputmode="decimal" placeholder="0.00"></div>'+
   '<div class="field2" style="margin-top:8px"><label>التاريخ</label><input class="ctl" type="date" id="treOpenDate" value="'+today()+'" lang="en-GB"></div>'+
   '<div class="field2" style="margin-top:8px"><label>ملاحظات</label><input class="ctl" id="treOpenDesc" placeholder="سبب الرصيد الافتتاحى"></div>'+
   ((isFinite(opN)&&opN>0)?'<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="treOpenForce"><span>تجاوز (متقدم)</span><span class="mut" style="font-size:11px">— محتاج صلاحية تعديل الإعدادات</span></label>':'')+
   '<div class="mut" id="treOpenErr" style="color:#b91c1c;font-size:12px;margin-top:8px"></div>'+
   '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px">'+
    '<button class="b g" type="button" id="treOpenCancel">إلغاء</button>'+
    '<button class="b p" type="button" id="treOpenSave">حفظ</button></div>'+
   '</div>';
  document.body.appendChild(box);
  var amt=document.getElementById('treOpenAmt');
  if(amt) amt.focus();
  box.addEventListener('click',function(e){
   if(e.target===box||e.target.id==='treOpenCancel'){ box.remove(); return }
   if(e.target.id!=='treOpenSave') return;
   var err=document.getElementById('treOpenErr');
   var raw=String((document.getElementById('treOpenAmt')||{}).value||'').replace(/,/g,'').trim();
   var n=Number(raw);
   if(raw===''||!isFinite(n)||n===0){ if(err)err.textContent='المبلغ مطلوب'; return }
   var __goNeg=function(){
   var d=String((document.getElementById('treOpenDate')||{}).value||'').trim()||null;
   var desc=String((document.getElementById('treOpenDesc')||{}).value||'').trim();
   var forceEl=document.getElementById('treOpenForce');
   var args={p_treasury_account_id:id,p_amount:n,p_as_of_date:d,p_description:desc||''};
   if(forceEl&&forceEl.checked) args.p_force=true;
   var btn=document.getElementById('treOpenSave'); if(btn)btn.disabled=true;
   SB.rpc('rpc_add_treasury_opening_balance',args).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_add_treasury_opening_balance')}catch(_){}return}
    box.remove(); say('اتسجل الرصيد الافتتاحى');
    loadTreas().then(paint);
   }).catch(function(e){
    if(btn)btn.disabled=false;
    var m=(e&&(e.message||e.details||e.hint))||'مقدرناش نسجل الرصيد';
    if(err) err.textContent=String(m);
    say(String(m));
   });
   };
   if(n<0){ window.__cfm('مبلغ سالب — هينقص رصيد الخزنة. متأكد؟',__goNeg); return }
   __goNeg();
  },true);
 }
 document.addEventListener('click',function(e){
  var t=e.target; if(!t||!t.closest) return;
  var b=t.closest('[data-tre-open]'); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  modal(b.getAttribute('data-tre-open'),b.getAttribute('data-tre-name')||'خزنة',b.getAttribute('data-tre-op'));
 },true);
 var _o=window.openRoute;
 if(typeof _o==='function' && !_o.__treOpen355){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(r==='bank-accounts'){ setTimeout(function(){ loadTreas().then(paint) },250); }
   return ret;
  };
  window.openRoute.__treOpen355=1;
 }
 setInterval(function(){ if(route()==='bank-accounts' && !document.getElementById('treOpenSec')) loadTreas().then(paint) },1500);
})();

;

/* v356: طرق الدفع — POS + المرتجع + إعدادات طرق الدفع */
(function(){
 function route(){try{return String(ROUTE||'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{toast(m)}catch(e){try{window.__swallow&&window.__swallow('L16543',e)}catch(_){}}}
 var PMS=[], PMSFOR='', ALLOWCREDIT=false;

 function loadPM(){
  if(!window.SB||typeof SB.rpc!=='function') return Promise.resolve([]);
  return SB.rpc('rpc_payment_methods_list',{p_include_inactive:false}).then(function(r){ PMS=rowsOf(r); return PMS }).catch(function(e1505){try{window.__v1505miss&&window.__v1505miss(e1505)}catch(_){}return []});
 }
 function loadCredit(){
  if(!window.SB||typeof SB.rpc!=='function') return Promise.resolve(false);
  return SB.rpc('rpc_pos_settings',{}).then(function(d){ ALLOWCREDIT=!!(d&&d.allowCreditSales); return ALLOWCREDIT }).catch(function(e1505){try{window.__v1505miss&&window.__v1505miss(e1505)}catch(_){}return false});
 }
 function optsHTML(){
  return PMS.filter(function(m){
   var kind=String(m.kind||'');
   if(kind==='آجل'&&!ALLOWCREDIT) return false;
   return m.active!==false;
  }).map(function(m){ return '<option value="'+esc(m.id)+'" data-kind="'+esc(m.kind||'')+'">'+esc(m.name||'')+'</option>' }).join('');
 }
 function fillSel(sel){
  if(!sel) return;
  if(!PMS.length){
   loadPM().then(function(){ if(PMS.length){ fillSel(sel); } });
   return;
  }
  var html=optsHTML();
  if(!html){ sel.innerHTML='<option value="">مفيش طرق دفع نشطة</option>'; return }
  sel.innerHTML=html;
  /* v1214: «/كاش/» بتطابق «فودافون كاش» كمان، فلو المحفظة أول القايمة بقت هى الافتراضى
     والبيعة النقدية تتسجل على المحفظة. الأولوية للنوع «نقدى»، وبعدين نص نقدى صريح
     من غير أى كلمة محفظة/بنك. ولو مفيش نقدى خالص: مفيش اختيار. */
  var opts=[].slice.call(sel.options);
  var cash=opts.filter(function(o){return String(o.getAttribute('data-kind')||'').trim()==='نقدى'})[0]
        || opts.filter(function(o){
             var t=String(o.textContent||'');
             return /كاش|نقدى|نقدي/.test(t) && !/محفظة|محفظه|فودافون|اتصالات|بنك|بنكى|بنكي|فيزا|انستا|فورى/i.test(t);
           })[0];
  if(cash){ sel.value=cash.value } else { sel.value='' }
 }
 function syncSel(sel){
  var o=sel&&sel.options[sel.selectedIndex];
  var kind=o?String(o.getAttribute('data-kind')||''):'';
  if(sel.parentElement&&sel.parentElement.querySelector('.xselbtn')){
   var btn=sel.parentElement.querySelector('.xselbtn');
   var span=[].slice.call(btn.querySelectorAll('span')).filter(function(x){return !x.children.length})[0];
   if(span) span.textContent=o?String(o.textContent||'').trim():'';
  }
  return kind;
 }
 /* ===== نقطة البيع ===== */
 window.__posPMID=function(){
  var sel=document.getElementById('posPayMethod'); if(!sel||!sel.value) return null; return sel.value;
 };
 window.__posPMName=function(){
  var sel=document.getElementById('posPayMethod'); if(!sel) return 'كاش';
  var o=sel.options[sel.selectedIndex]; return o?String(o.textContent||'').trim():'كاش';
 };
 function posUI(){
  if(route()!=='pos-screen') return;
  var pay=document.getElementById('posPay'); if(!pay||!pay.parentNode) return;
  if(!document.getElementById('posPayMethodWrap')){
   var w=document.createElement('div'); w.id='posPayMethodWrap';
   w.className='field2'; w.style.cssText='margin:8px 0';
   w.innerHTML='<label>طريقة الدفع</label><select class="ctl" id="posPayMethod"></select>';
   pay.parentNode.insertBefore(w,pay);
   document.getElementById('posPayMethod').addEventListener('change',function(){ syncSel(this) });
  }
  var sel=document.getElementById('posPayMethod');
  if(sel&&(!sel.options.length||String(sel.options[0].textContent||'').indexOf('مفيش طرق')>=0)) fillSel(sel);
  /* v1210: طريقة الدفع كانت بتتاخد من ترتيب القايمة — والقايمة الحية أولها «فودافون كاش»،
     فبيعة نقدية اتسجلت على المحفظة والخزنة ماتحركتش. مفيش استحقاق ضمنى تانى:
     بنختار النقدى بالنص، ولو مش موجود بنسيبها فاضية والبيع يتوقف لحد ما الكاشير يختار. */
  if(sel&&!sel.getAttribute('data-defaulted')){
   /* v1363: كان /كاش/ بيطابق «فودافون كاش» (أول عنصر) فالنقدى مكنش هو الافتراضى.
      الأولوية: data-kind=نقدى، وبعدها نص مطابق بالظبط «كاش» — مش أى نص فيه كلمة كاش. */
   var cashIdx=-1, byExact=-1;
   for(var i=0;i<sel.options.length;i++){
    var o=sel.options[i], txt=String(o.textContent||'').trim(), kind=String(o.getAttribute('data-kind')||'');
    if(cashIdx<0&&(kind==='نقدى'||kind==='نقدي'))cashIdx=i;
    if(byExact<0&&(txt==='كاش'||txt==='نقدى'||txt==='نقدي'))byExact=i;
   }
   if(cashIdx<0)cashIdx=byExact;
   sel.value = cashIdx>=0 ? sel.options[cashIdx].value : '';
   sel.setAttribute('data-defaulted','1');
   sel.setAttribute('data-orig',sel.value||'');
  }
 }
 /* ===== المرتجع ===== */
 window.__retPMID=function(){
  var sel=document.getElementById('retPayMethod'); if(!sel||!sel.value) return null; return sel.value;
 };
 window.__retIsCash=function(){
  var sel=document.getElementById('retPayMethod'); if(!sel) return true;
  if(!sel.value) return true;
  var o=sel.options[sel.selectedIndex]; if(!o) return true;
  var kind=String(o.getAttribute('data-kind')||'');
  if(!kind) return /كاش/.test(String(o.textContent||''));
  return kind==='نقدى';
 };
 function retUI(){
  if(route()!=='pos-return') return;
  var tre=document.getElementById('retTre');
  var host=tre?(tre.closest('.field2')||tre.parentElement):null;
  if(!host) return;
  if(!document.getElementById('retPayMethodWrap')){
   var w=document.createElement('div'); w.id='retPayMethodWrap';
   w.className='field2'; w.style.cssText='margin:8px 0';
   w.innerHTML='<label>طريقة الاسترداد</label><select class="ctl" id="retPayMethod"></select>';
   host.parentNode.insertBefore(w,host);
   document.getElementById('retPayMethod').addEventListener('change',function(){ syncSel(this); gateTre() });
  }
  var sel=document.getElementById('retPayMethod');
  if(sel&&sel.options.length&&String(sel.options[0].textContent||'').indexOf('مفيش طرق')>=0){ sel.innerHTML=''; }
  if(sel&&!sel.options.length) fillSel(sel);
  /* v1193: fillSel بتحط أول طريقة فيها كلمة «كاش» — و«فودافون كاش» محفظة، فكانت بتوقع عليها
     وتسيب الخزنة مخفية و p_treasury_account_id فاضى. الاختيار هنا بيتم بعد ما القايمة تتملى:
     طريقة الاسترداد = طريقة دفع البيعة الأصلية، ولو مش معروفة بنسأل بدل ما نخمّن. */
  if(sel&&sel.options.length&&!sel.__retPref){
   sel.__retPref=1;
   var pref=(window.__retSaleMethod||'').toString();
   var hit=pref?[].slice.call(sel.options).filter(function(o){return String(o.textContent||'').trim()===pref})[0]:null;
   if(hit){
    sel.value=hit.value;
    try{ sel.dispatchEvent(new Event('change',{bubbles:true})) }catch(e){}
   }else{
    var ph=document.createElement('option'); ph.value=''; ph.textContent='اختار طريقة الاسترداد…';
    if(sel.firstChild)sel.insertBefore(ph,sel.firstChild); else sel.appendChild(ph);
    sel.value='';
    try{ syncSel(sel); gateTre() }catch(e){}
   }
  }
  if(!document.getElementById('retFullBtn')){
   var b=document.createElement('button'); b.type='button'; b.id='retFullBtn'; b.className='b g';
   b.textContent='إرجاع الكل (كامل)'; b.style.cssText='margin:6px 0';
   b.addEventListener('click',function(){
    var n=0;
    [].slice.call(document.querySelectorAll('#ret-wrap [data-ret-qty]')).forEach(function(inp){
     var mx=Number(inp.getAttribute('data-ret-max')||0);
     if(isFinite(mx)&&mx>0){ inp.value=String(mx); n++; inp.readOnly=true; inp.style.background='#f1f5f9'; try{inp.dispatchEvent(new Event('change',{bubbles:true}))}catch(e){try{window.__swallow&&window.__swallow('L16641',e)}catch(_){}} }
    });
    window.__retFull=true;
    var tag=document.getElementById('retFullTag');
    if(!tag){
     tag=document.createElement('div'); tag.id='retFullTag';
     tag.style.cssText='margin:6px 0;padding:6px 10px;border-radius:8px;background:#ecfdf5;color:#065f46;font-size:12px;display:flex;gap:10px;align-items:center;justify-content:space-between';
     tag.innerHTML='<span>إرجاع كامل — كل المتبقي هيرجع والكميات مقفولة</span>';
     var undo=document.createElement('button'); undo.type='button'; undo.className='b g'; undo.id='retFullUndo'; undo.textContent='إلغاء الإرجاع الكامل';
     undo.addEventListener('click',function(){
      window.__retFull=false;
      [].slice.call(document.querySelectorAll('#ret-wrap [data-ret-qty]')).forEach(function(inp){ inp.readOnly=false; inp.style.background='' });
      var t=document.getElementById('retFullTag'); if(t) t.remove();
      say('بقى إرجاع جزئى — عدّل الكميات');
     });
     tag.appendChild(undo);
     var host2=document.getElementById('retFullBtn');
     if(host2&&host2.parentNode) host2.parentNode.insertBefore(tag,host2.nextSibling);
    }
    say(n?('إرجاع كامل: '+n+' سطر'):'مفيش سطور قابلة للإرجاع');
   });
   host.parentNode.insertBefore(b,host);
  }
  gateTre();
 }
 function gateTre(){
  var tre=document.getElementById('retTre'); if(!tre) return;
  var host=tre.closest('.field2')||tre.parentElement;
  if(!host) return;
  var cash=window.__retIsCash?window.__retIsCash():true;
  host.style.display=cash?'':'none';
 }
 /* ===== شاشة إعدادات طرق الدفع ===== */
 function pmScreen(){
  if(route()!=='payment-method') return;
  if(document.getElementById('pmRoot')) return;
  var scr=document.getElementById('screen'); if(!scr) return;
  var root=document.createElement('div'); root.id='pmRoot';
  root.innerHTML='<div class="card sec"><div class="top"><h4>طرق الدفع</h4><small class="mut">الأنواع: نقدى · بنك · محفظة · آجل</small></div><div id="pmList" class="mut" style="padding:10px">بيتم التحميل…</div></div>'+
   '<div class="card sec" style="margin-top:12px"><h4>إضافة / تعديل طريقة</h4>'+
   '<div class="field2"><label>الاسم *</label><input class="ctl" id="pmName"></div>'+
   '<div class="field2" style="margin-top:8px"><label>النوع *</label><select class="ctl" id="pmKind"><option value="نقدى">نقدى</option><option value="بنك">بنك</option><option value="محفظة">محفظة</option><option value="آجل">آجل</option></select></div>'+
   '<div class="field2" id="pmTreaWrap" style="margin-top:8px"><label>الخزنة (للنقدى)</label><select class="ctl" id="pmTrea"></select></div>'+
   '<div class="field2" id="pmAcctWrap" style="margin-top:8px"><label>الحساب المحاسبى (بنك/محفظة)</label><select class="ctl" id="pmAcct"></select></div>'+
   '<div class="mut" id="pmErr" style="color:#b91c1c;font-size:12px;margin-top:8px"></div>'+
   '<div style="margin-top:12px"><button class="b p" type="button" id="pmSave">حفظ</button></div></div>';
  scr.appendChild(root);
  var kind=document.getElementById('pmKind');
  kind.addEventListener('change',function(){
   var k=kind.value;
   document.getElementById('pmTreaWrap').style.display=(k==='نقدى')?'':'none';
   document.getElementById('pmAcctWrap').style.display=(k==='نقدى')?'none':'';
  });
  kind.dispatchEvent(new Event('change'));
  loadPM().then(paintPM);
  if(window.SB&&typeof SB.rpc==='function'){
   SB.rpc('rpc_treasury_accounts_list',{}).then(function(r){
    var rows=rowsOf(r), s=document.getElementById('pmTrea');
    if(s) s.innerHTML='<option value="">بدون</option>'+rows.map(function(t){return '<option value="'+esc(t.id)+'">'+esc(t.name||'')+'</option>'}).join('');
   }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
   SB.rpc('rpc_accounts_tree',{}).then(function(r){
    var rows=rowsOf(r), s=document.getElementById('pmAcct');
    if(!s) return;
    s.innerHTML='<option value="">بدون</option>'+rows.map(function(a){return '<option value="'+esc(a.id)+'">'+esc((a.code||'')+' — '+(a.name||''))+'</option>'}).join('');
   }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
  }
  document.getElementById('pmSave').addEventListener('click',function(){
   var err=document.getElementById('pmErr');
   var name=String((document.getElementById('pmName')||{}).value||'').trim();
   var k=document.getElementById('pmKind').value;
   if(!name){ if(err)err.textContent='الاسم مطلوب'; return }
   var args={p_id:null,p_name:name,p_kind:k,p_account_id:null,p_treasury_account_id:null,p_active:true,p_sort_order:0};
   if(k==='نقدى'){ args.p_treasury_account_id=document.getElementById('pmTrea').value||null }
   else if(k==='بنك'||k==='محفظة'){ args.p_account_id=document.getElementById('pmAcct').value||null }
   SB.rpc('rpc_payment_method_save',args).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_payment_method_save')}catch(_){}return}
    if(err)err.textContent=''; say('اتحفظت طريقة الدفع');
    loadPM().then(paintPM);
   }).catch(function(e){ var m=(e&&(e.message||e.details))||'مقدرناش نحفظ'; if(err)err.textContent=String(m); say(String(m)) });
  });
 }
 function paintPM(){
  var box=document.getElementById('pmList'); if(!box) return;
  if(!PMS.length){ box.innerHTML='<div class="mut">مفيش طرق دفع مسجلة لسه.</div>'; return }
  box.innerHTML='<div class="tw"><table style="width:100%"><thead><tr><th>الاسم</th><th>النوع</th><th>الخزنة</th><th>الحساب</th><th>نشطة</th></tr></thead><tbody>'+
   PMS.map(function(m){
    return '<tr><td>'+esc(m.name||'')+'</td><td>'+esc(m.kind||'')+'</td><td>'+esc(m.treasuryName||'—')+'</td><td>'+esc((m.accountCode||'')+(m.accountName?(' — '+m.accountName):'')||'—')+'</td><td>'+(m.active===false?'لأ':'نعم')+'</td></tr>';
   }).join('')+'</tbody></table></div>';
 }
 var _pm356last=null;
 function tick(){
  var r=route();
  /* v1595: كانت بتضرب rpc_pos_settings كل 1.2 ثانية طول ما الراوت مفتوح — بقت مرة واحدة عند تغيير الراوت */
  if(r===_pm356last)return;
  _pm356last=r;
  if(r==='pos-screen'){ loadCredit().then(function(){ posUI() }); posUI(); }
  else if(r==='pos-return'){ loadCredit().then(function(){ retUI() }); retUI(); }
  else if(r==='payment-method'){ pmScreen(); }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__pm356){
  window.openRoute=function(r){ var ret=_o.apply(this,arguments); if(r==='payment-method'||r==='pos-screen'||r==='pos-return'){ setTimeout(tick,300); } return ret };
  window.openRoute.__pm356=1;
 }
 setInterval(tick,1200); tick();
})();
