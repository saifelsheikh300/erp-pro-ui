
/* v695: شاشات الكيانات الناقصة — مواعيد العمل · تعيين المناوبات · العطلات الرسمية · شرائح مكافأة نهاية الخدمة · قوائم العملاء · مسارات الموافقات · معايير الجودة */
(function(){
 if(window.__v695)return; window.__v695=1;
 if(!window.toISODate)window.toISODate=function(v){
  if(v==null)return '';
  var s=String(v).trim();
  if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s;
  var m=/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/.exec(s);
  if(m){var d=+m[1],mo=+m[2],y=+m[3];if(mo>=1&&mo<=12&&d>=1&&d<=31)return y+'-'+('0'+mo).slice(-2)+'-'+('0'+d).slice(-2)}
  var t=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if(t)return t[1]+'-'+t[2]+'-'+t[3];
  return '';
 };
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v695]',m)}catch(e){console.warn('[v695] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function routeName(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function human(m){var s=String(m||'');if(/مينفعش يتحذف/.test(s))return 'مينفعش يتحذف — فيه بيانات مربوطة بيه';return s}
 function ds(v){var s=String(v==null?'':v);return s?s.slice(0,10):'—'}
 function ts(v){var s=String(v==null?'':v);return s?s.slice(0,5):'—'}
 function ison(v){return !(v===false||v==='false'||v===0)}
 function nm(v){return (v==null||v==='')?'—':String(v)}
 var DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
 var DOCTYPES=[['invoice','فاتورة مبيعات'],['sales','أمر بيع'],['purchase_order','أمر شراء'],['purchase_invoice','فاتورة مشتريات'],['purchase_receipt','إذن استلام'],['stock_transfer','تحويل مخزني']];
 function dtLabel(v){for(var i=0;i<DOCTYPES.length;i++)if(DOCTYPES[i][0]===v)return DOCTYPES[i][1];return nm(v)}
 function yearOpts(cur){
  var y=new Date().getFullYear(),h='<option value="">كل السنوات</option>';
  for(var i=y+1;i>=y-3;i--)h+='<option value="'+i+'"'+((cur&&Number(cur)===i)?' selected':'')+'>'+i+'</option>';
  return h;
 }
 var ST={};
 function st(k){ if(!ST[k])ST[k]={rows:null,busy:0,q:'',page:1,size:50,total:0,year:null,dt:null,tab:'account-stages'}; return ST[k] }
 var CACHE={roles:null,schedules:null,employees:null};
 function loadRoles(cb){
  if(CACHE.roles)return cb(CACHE.roles);
  SB.rpc('rpc_roles_list',{}).then(function(r){CACHE.roles=rowsOf(r);cb(CACHE.roles)})
   .catch(function(e){var m=errText(e);console.warn('[v695] roles',m);say('تعذّر تحميل الأدوار: '+human(m));CACHE.roles=[];cb([])});
 }
 function loadEmployees(cb){
  if(CACHE.employees)return cb(CACHE.employees);
  SB.rpc('rpc_employees_list',{p_search:null,p_page:1,p_size:300}).then(function(r){CACHE.employees=rowsOf(r);cb(CACHE.employees)})
   .catch(function(e){var m=errText(e);console.warn('[v695] employees',m);say('تعذّر تحميل الموظفين: '+human(m));CACHE.employees=[];cb([])});
 }
 function loadSchedules(cb){
  if(CACHE.schedules)return cb(CACHE.schedules);
  SB.rpc('rpc_hr_work_schedules_list',{p_search:null}).then(function(r){CACHE.schedules=rowsOf(r);cb(CACHE.schedules)})
   .catch(function(e){var m=errText(e);console.warn('[v695] schedules',m);say('تعذّر تحميل مواعيد العمل: '+human(m));CACHE.schedules=[];cb([])});
 }
 function roleOpts(cur){
  var R=CACHE.roles||[], h='<option value="">اختار الدور…</option>', hit=false;
  R.forEach(function(r){ var v=String(r.name||''); if(v===String(cur||''))hit=true;
   h+='<option value="'+esc(v)+'"'+(v===String(cur||'')?' selected':'')+'>'+esc(String(r.labelAr /* عقد مختلط — الاحتياطى مقصود */ ||r.label_ar||v))+'</option>' });
  if(cur&&!hit)h+='<option value="'+esc(cur)+'" selected>'+esc(cur)+'</option>';
  return h;
 }
 function empOpts(cur){
  var E=CACHE.employees||[], h='<option value="">اختار الموظف…</option>';
  E.forEach(function(e){ var v=String(e.id||''); h+='<option value="'+esc(v)+'"'+(v===String(cur||'')?' selected':'')+'>'+esc(String(e.name||'—'))+'</option>' });
  return h;
 }
 function schOpts(cur){
  var L=CACHE.schedules||[], h='<option value="">بدون مناوبة محددة</option>';
  L.forEach(function(s){ var v=String(s.id||''); h+='<option value="'+esc(v)+'"'+(v===String(cur||'')?' selected':'')+'>'+esc(String(s.name||'—'))+'</option>' });
  return h;
 }
 function docOpts(cur){
  var h='<option value="">كل الأنواع</option>';
  DOCTYPES.forEach(function(d){ h+='<option value="'+d[0]+'"'+(d[0]===String(cur||'')?' selected':'')+'>'+esc(d[1])+'</option>' });
  return h;
 }

 /* ===== تعريفات الشاشات ===== */
 var DEFS={
  'hr-work-schedules':{
   title:'مواعيد العمل', addLabel:'موعد عمل جديد', sec:'الموارد البشرية', navLabel:'مواعيد العمل',
   listRpc:'rpc_hr_work_schedules_list', paged:false,
   listArgs:function(S){return {p_search:S.q||null}},
   cols:[['الاسم',function(x){return nm(x.name)}],['من',function(x){return ts(x.startTime)}],['إلى',function(x){return ts(x.endTime)}],
     ['ساعات/يوم',function(x){return nm(x.dailyHours)}],['أيام العمل',function(x){return (x.workDaysLabels||[]).join('، ')||'—'}],
     ['راحة (د)',function(x){return nm(x.breakMinutes)}],['سماح تأخير',function(x){return nm(x.lateGraceMinutes)}],
     ['افتراضي',function(x){return ison(x.isDefault)?'نعم':'لا'}],['نشط',function(x){return ison(x.active)?'نعم':'لا'}],['موظفين',function(x){return nm(x.employeesCount)}]],
   saveRpc:'rpc_hr_work_schedule_save', delRpc:'rpc_hr_work_schedule_delete',
   fields:[
    {k:'name',l:'اسم الموعد *',t:'text'},
    {k:'start_time',l:'البداية *',t:'time'},
    {k:'end_time',l:'النهاية *',t:'time'},
    {k:'break_minutes',l:'دقايق الراحة',t:'int',d:60},
    {k:'days',l:'أيام العمل *',t:'days'},
    {k:'late_grace_minutes',l:'سماح التأخير (دقيقة)',t:'int',d:15},
    {k:'overtime_min_minutes',l:'أقل مدة إضافي (دقيقة)',t:'int',d:30},
    {k:'is_default',l:'الموعد الافتراضي',t:'bool'},
    {k:'active',l:'نشط',t:'bool',d:true},
    {k:'notes',l:'ملاحظات',t:'text'}
   ],
   fill:function(x){return {name:x.name||'',start_time:ts(x.startTime)==='—'?'':ts(x.startTime),end_time:ts(x.endTime)==='—'?'':ts(x.endTime),
    break_minutes:x.breakMinutes!=null?x.breakMinutes:60,days:(x.workDays||[]).map(Number),
    late_grace_minutes:x.lateGraceMinutes!=null?x.lateGraceMinutes:15,overtime_min_minutes:x.overtimeMinMinutes!=null?x.overtimeMinMinutes:30,
    is_default:ison(x.isDefault),active:x.active===undefined?true:ison(x.active),notes:x.notes||''}},
   payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_name:v.name,p_start_time:v.start_time,p_end_time:v.end_time,
    p_break_minutes:Number(v.break_minutes||0),p_work_days:(v.days||[]).map(Number),p_late_grace_minutes:Number(v.late_grace_minutes||0),
    p_overtime_min_minutes:Number(v.overtime_min_minutes||0),p_is_default:!!v.is_default,p_active:!!v.active,p_notes:v.notes||null}}
  },
  'hr-shift-assignments':{
   title:'تعيين المناوبات', addLabel:'تعيين مناوبة', sec:'الموارد البشرية', navLabel:'تعيين المناوبات', paged:true,
   listRpc:'rpc_hr_shift_assign_list',
   listArgs:function(S){return {p_search:S.q||null,p_page:S.page,p_size:S.size,p_employee_id:null,p_status:null,p_from:null,p_to:null}},
   cols:[['الكود',function(x){return nm(x.code)}],['الموظف',function(x){return nm(x.employeeName)}],['المناوبة',function(x){return nm(x.scheduleName)}],
     ['من',function(x){return ds(x.startDate)}],['إلى',function(x){return ds(x.endDate)}],['الحالة',function(x){return nm(x.status)}]],
   saveRpc:'rpc_hr_shift_assign_save', delRpc:'rpc_hr_shift_assign_delete',
  warm:function(){loadEmployees(function(){});loadSchedules(function(){})},
   fields:[
    {k:'code',l:'الكود',t:'text'},
    {k:'employee_id',l:'الموظف *',t:'sel',opts:function(v){return empOpts(v)},load:function(cb){loadEmployees(cb)}},
    {k:'schedule_id',l:'المناوبة (موعد العمل)',t:'sel',opts:function(v){return schOpts(v)},load:function(cb){loadSchedules(cb)}},
    {k:'start_date',l:'من تاريخ *',t:'date'},
    {k:'end_date',l:'إلى تاريخ *',t:'date'},
    {k:'status',l:'الحالة *',t:'sel',opts:function(v){var o=['نشط','غير نشط'];return o.map(function(s){return '<option value="'+s+'"'+(s===String(v||'نشط')?' selected':'')+'>'+s+'</option>'}).join('')}},
    {k:'notes',l:'ملاحظات',t:'text'}
   ],
   fill:function(x){return {code:x.code||'',employee_id:x.employeeId||'',schedule_id:x.scheduleId||'',start_date:ds(x.startDate)==='—'?'':ds(x.startDate),
    end_date:ds(x.endDate)==='—'?'':ds(x.endDate),status:x.status||'نشط',notes:x.notes||''}},
   payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_code:v.code||null,p_employee_id:v.employee_id||null,p_schedule_id:v.schedule_id||null,
    p_start_date:v.start_date||null,p_end_date:v.end_date||null,p_status:v.status||'نشط',p_notes:v.notes||null}}
  },
  'hr-holidays':{
   title:'العطلات الرسمية', addLabel:'عطلة جديدة', sec:'الموارد البشرية', navLabel:'العطلات الرسمية', paged:false,
   listRpc:'rpc_hr_holidays_list',
   listArgs:function(S){return {p_year:S.year||null,p_search:S.q||null}},
   cols:[['الاسم',function(x){return nm(x.name)}],['التاريخ',function(x){return ds(x.holidayDate)}],['مدفوعة',function(x){return ison(x.isPaid)?'نعم':'لا'}],['ملاحظات',function(x){return nm(x.notes)}]],
   saveRpc:'rpc_hr_holiday_save', delRpc:'rpc_hr_holiday_delete',
   fields:[
    {k:'name',l:'اسم العطلة *',t:'text'},
    {k:'date',l:'التاريخ *',t:'date'},
    {k:'is_paid',l:'عطلة مدفوعة',t:'bool'},
    {k:'notes',l:'ملاحظات',t:'text'}
   ],
   fill:function(x){return {name:x.name||'',date:ds(x.holidayDate)==='—'?'':ds(x.holidayDate),is_paid:x.isPaid===undefined?true:ison(x.isPaid),notes:x.notes||''}},
   payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_name:v.name,p_date:v.date||null,p_is_paid:!!v.is_paid,p_notes:v.notes||null}}
  },
  'hr-gratuity-slabs':{
   title:'شرائح مكافأة نهاية الخدمة', addLabel:'شريحة جديدة', sec:'الموارد البشرية', navLabel:'مكافأة نهاية الخدمة', paged:false,
   listRpc:'rpc_hr_gratuity_slabs_list', listArgs:function(S){return {}},
   cols:[['من سنة',function(x){return nm(x.fromYears)}],['إلى سنة',function(x){return nm(x.toYears)}],['المعامل',function(x){return nm(x.fraction)}],['ملاحظات',function(x){return nm(x.notes)}]],
   saveRpc:'rpc_hr_gratuity_slab_save', delRpc:'rpc_hr_gratuity_slab_delete',
   fields:[
    {k:'from_years',l:'من سنة *',t:'num'},
    {k:'to_years',l:'إلى سنة',t:'num'},
    {k:'fraction',l:'المعامل *',t:'num'},
    {k:'notes',l:'ملاحظات',t:'text'}
   ],
   fill:function(x){return {from_years:x.fromYears!=null?x.fromYears:0,to_years:x.toYears!=null?x.toYears:'',fraction:x.fraction!=null?x.fraction:1,notes:x.notes||''}},
   payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_from_years:Number(v.from_years||0),
    p_to_years:(v.to_years===''||v.to_years==null)?null:Number(v.to_years),p_fraction:Number(v.fraction||1),p_notes:v.notes||null}}
  },
  'approval-workflows':{
   title:'مسارات الموافقات', addLabel:'مسار جديد', sec:'الموافقات', navLabel:'مسارات الموافقات', paged:true,
   listRpc:'rpc_approval_workflows_list',
   listArgs:function(S){return {p_doc_type:S.dt||null,p_active:null,p_page:S.page,p_size:S.size}},
   cols:[['الكود',function(x){return nm(x.code)}],['الاسم',function(x){return nm(x.name)}],['نوع المستند',function(x){return dtLabel(x.docType)}],
     ['الخطوات',function(x){return nm(x.stepsCount)}],['نشط',function(x){return ison(x.isActive)?'نعم':'لا'}],
     ['من مبلغ',function(x){return nm(x.minAmount)}],['إلى مبلغ',function(x){return nm(x.maxAmount)}]],
   saveRpc:'rpc_approval_workflow_save', delRpc:'rpc_approval_workflow_delete',
   fields:[
    {k:'code',l:'كود المسار *',t:'text'},
    {k:'name',l:'اسم المسار *',t:'text'},
    {k:'doc_type',l:'نوع المستند *',t:'sel',opts:function(v){return DOCTYPES.map(function(d){return '<option value="'+d[0]+'"'+(d[0]===String(v||'invoice')?' selected':'')+'>'+esc(d[1])+'</option>'}).join('')}},
    {k:'is_active',l:'نشط',t:'bool'},
    {k:'min_amount',l:'من مبلغ',t:'num'},
    {k:'max_amount',l:'إلى مبلغ',t:'num'},
    {k:'notes',l:'ملاحظات',t:'text'},
    {k:'steps',l:'خطوات الموافقة *',t:'steps'}
   ],
   fill:function(x){return {code:x.code||'',name:x.name||'',doc_type:x.docType||'invoice',is_active:x.isActive===undefined?true:ison(x.isActive),
    min_amount:x.minAmount!=null?x.minAmount:'',max_amount:x.maxAmount!=null?x.maxAmount:'',notes:x.notes||'',steps:(x.steps||[])}},
   payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_code:v.code,p_name:v.name,p_doc_type:v.doc_type||'invoice',p_is_active:!!v.is_active,
    p_min_amount:(v.min_amount===''||v.min_amount==null)?null:Number(v.min_amount),
    p_max_amount:(v.max_amount===''||v.max_amount==null)?null:Number(v.max_amount),
    p_notes:v.notes||null,
    p_steps:(v.steps||[]).map(function(s){return {name:s.name||null,approver_role:s.approver_role||null,approver_profile_id:null}})}},
   note:'المسار بيتطبق على نوع المستند ومبلغ بين حد أدنى وأقصى. كل خطوة لازم يكون فيها دور موافقة محدد.',
   warm:function(){loadRoles(function(){})}
  },
  'qm-parameters':{
   title:'معايير الجودة', addLabel:'معيار جديد', sec:'الجودة', navLabel:'معايير الجودة', paged:false,
   listRpc:'rpc_qm_parameters_list', listArgs:function(S){return {p_search:S.q||null}},
   cols:[['الاسم',function(x){return nm(x.name)}],['ملاحظات',function(x){return nm(x.notes)}]],
   saveRpc:'rpc_qm_parameter_save', delRpc:'rpc_qm_parameter_delete', delExtra:{p_reason:'حذف من شاشة معايير الجودة'},
   fields:[{k:'name',l:'اسم المعيار *',t:'text'},{k:'notes',l:'ملاحظات',t:'text'}],
   fill:function(x){return {name:x.name||'',notes:x.notes||''}},
   payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_name:v.name,p_notes:v.notes||null}}
  }
 };
 /* قوائم العملاء — نفس الشكل الأربعة، فشاشة واحدة بتابات */
 var CRM=[
  {k:'account-stages',label:'حالات الحسابات',title:'حالات الحسابات',rpc:'rpc_crm_account_stages',hint:'مراحل الحساب وترتيبها.'},
  {k:'lead-sources',label:'مصادر العملاء المحتملين',title:'مصادر العملاء المحتملين',rpc:'rpc_crm_lead_sources_list',hint:'مصدر العميل المحتمل (معرض، إحالة، سوشيال…).'},
  {k:'lost-reasons',label:'أسباب الخسارة',title:'أسباب الخسارة',rpc:'rpc_crm_lost_reasons_list',hint:'سبب إغلاق الفرصة بالخسارة.'},
  {k:'sectors',label:'القطاعات',title:'القطاعات',rpc:'rpc_crm_sectors_list',hint:'قطاع نشاط العميل.'}
 ];
 CRM.forEach(function(c){
  DEFS['crm:'+c.k]={
   title:c.title, addLabel:'إضافة', crm:c.k, paged:true,
   listRpc:c.rpc+'_list', listArgs:function(S){return {p_search:S.q||null,p_page:S.page,p_size:S.size}},
   cols:[['الكود',function(x){return nm(x.code)}],['الاسم',function(x){return nm(x.name)}],['الترتيب',function(x){return nm(x.sortOrder)}],['نشط',function(x){return ison(x.active)?'نعم':'لا'}]],
   saveRpc:c.rpc+'_save', delRpc:c.rpc+'_delete',
   fields:[{k:'code',l:'الكود *',t:'text'},{k:'name',l:'الاسم *',t:'text'},{k:'sort_order',l:'الترتيب',t:'int',d:0},{k:'active',l:'نشط',t:'bool',d:true}],
   fill:function(x){return {code:x.code||'',name:x.name||'',sort_order:x.sortOrder!=null?x.sortOrder:0,active:x.active===undefined?true:ison(x.active)}},
   payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_code:v.code,p_name:v.name,p_sort_order:Number(v.sort_order||0),p_active:!!v.active}}
  };
 });

 /* ===== دفعة ٢: عدم المطابقة · إجراءات الجودة · تعيينات الرواتب · عهد الموظفين · الفترات المحاسبية · سطور هياكل الرواتب ===== */

 function optList(arr,cur,def){
  var v=(cur==null||cur==='')?(def||arr[0]):String(cur), hit=false;
  var h=arr.map(function(x){ if(x===v)hit=true; return '<option value="'+esc(x)+'"'+(x===v?' selected':'')+'>'+esc(x)+'</option>' }).join('');
  if(!hit)h+='<option value="'+esc(v)+'" selected>'+esc(v)+'</option>';
  return h;
 }
 function inspectionOpts(cur){
  var L=CACHE.inspections||[], h='<option value="">بدون فحص مرتبط</option>';
  L.forEach(function(x){var v=String(x.id||'');
   h+='<option value="'+esc(v)+'"'+(v===String(cur||'')?' selected':'')+'>'+esc(String(x.number||x.referenceName||x.id))+' — '+esc(String(x.templateName||''))+'</option>'});
  return h;
 }
 function ncOpts(cur){
  var L=CACHE.ncs||[], h='<option value="">اختار عدم المطابقة…</option>';
  L.forEach(function(x){var v=String(x.id||'');
   h+='<option value="'+esc(v)+'"'+(v===String(cur||'')?' selected':'')+'>'+esc(String(x.number||''))+' — '+esc(String(x.subject||''))+'</option>'});
  return h;
 }
 function structOpts(cur){
  var L=CACHE.structs||[], h='<option value="">اختار الهيكل…</option>';
  L.forEach(function(x){var v=String(x.id||'');
   h+='<option value="'+esc(v)+'"'+(v===String(cur||'')?' selected':'')+'>'+esc(String(x.code||''))+' — '+esc(String(x.name||''))+'</option>'});
  return h;
 }
 function warmInspections(cb){
  if(CACHE.inspections)return cb();
  SB.rpc('rpc_qm_inspections_list',{p_status:null,p_search:null,p_page:1,p_size:200}).then(function(r){CACHE.inspections=rowsOf(r);cb()})
   .catch(function(e){var m=errText(e);console.warn('[v695] inspections',m);say('تعذّر تحميل الفحوصات: '+human(m));CACHE.inspections=[];cb()});
 }
 function warmNcs(cb){
  if(CACHE.ncs)return cb();
  SB.rpc('rpc_qm_non_conformances_list',{p_search:null,p_status:null,p_page:1,p_size:200}).then(function(r){CACHE.ncs=rowsOf(r);cb()})
   .catch(function(e){var m=errText(e);console.warn('[v695] ncs',m);say('تعذّر تحميل حالات عدم المطابقة: '+human(m));CACHE.ncs=[];cb()});
 }
 function warmStructs(cb){
  if(CACHE.structs)return cb();
  SB.rpc('rpc_salary_structures_list',{p_search:null}).then(function(r){CACHE.structs=rowsOf(r);cb()})
   .catch(function(e){var m=errText(e);console.warn('[v695] structs',m);say('تعذّر تحميل هياكل الرواتب: '+human(m));CACHE.structs=[];cb()});
 }

 DEFS['qm-non-conformances']={
  title:'عدم المطابقة', addLabel:'تسجيل عدم مطابقة', sec:'الجودة', navLabel:'عدم المطابقة', paged:true,
  listRpc:'rpc_qm_non_conformances_list',
  listArgs:function(S){return {p_search:S.q||null,p_status:null,p_page:S.page,p_size:S.size}},
  cols:[['الرقم',function(x){return nm(x.number)}],['الموضوع',function(x){return nm(x.subject)}],['الحالة',function(x){return nm(x.status)}],
   ['الإجراءات',function(x){return nm(x.actionsCount)}],['مفتوحة',function(x){return nm(x.openActions)}],['تاريخ التسجيل',function(x){return ds(x.createdAt)}]],
  saveRpc:'rpc_qm_nc_save', delRpc:'rpc_qm_non_conformance_delete',
  delMsg:function(x){var c=Number(x&&x.actionsCount);return (isFinite(c)&&c>0)?('هيتحذف معاها '+c+' إجراء مرتبط.'):'مفيش إجراءات مرتبطة بيها.'},
  fields:[
   {k:'subject',l:'الموضوع *',t:'text'},
   {k:'inspection_id',l:'الفحص المرتبط',t:'sel',opts:function(v){return inspectionOpts(v)},load:function(cb){warmInspections(cb)}},
   {k:'details',l:'التفاصيل',t:'text'},
   {k:'status',l:'الحالة *',t:'sel',opts:function(v){return optList(['مفتوح','محلول','ملغي'],v,'مفتوح')}}
  ],
  fill:function(x){return {subject:x.subject||'',inspection_id:x.inspectionId||'',details:x.details||'',status:x.status||'مفتوح'}},
  payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_subject:v.subject,p_inspection_id:v.inspection_id||null,
   p_details:v.details||null,p_status:v.status||'مفتوح'}},
  note:'الربط بالفحص اختياري. الحالة: مفتوح · محلول · ملغي. الحذف بيحذف معاه إجراءات عدم المطابقة المرتبطة بيها.',
  warm:function(){warmInspections(function(){})}
 };

 DEFS['qm-actions']={
  title:'إجراءات الجودة', addLabel:'إجراء جديد', sec:'الجودة', navLabel:'إجراءات الجودة', paged:true,
  listRpc:'rpc_qm_actions_list',
  listArgs:function(S){return {p_search:S.q||null,p_status:null,p_non_conformance_id:null,p_page:S.page,p_size:S.size}},
  cols:[['عدم المطابقة',function(x){return nm(x.nonConformanceNumber)}],['الموضوع',function(x){return nm(x.nonConformanceSubject)}],
   ['النوع',function(x){return nm(x.actionType)}],['الوصف',function(x){return nm(x.description)}],['الحالة',function(x){return nm(x.status)}],
   ['الاستحقاق',function(x){return ds(x.dueDate)}]],
  saveRpc:'rpc_qm_action_save', delRpc:'rpc_qm_action_delete',
  fields:[
   {k:'non_conformance_id',l:'عدم المطابقة *',t:'sel',opts:function(v){return ncOpts(v)},load:function(cb){warmNcs(cb)}},
   {k:'action_type',l:'نوع الإجراء *',t:'sel',opts:function(v){return optList(['تصحيحي','وقائي'],v,'تصحيحي')}},
   {k:'description',l:'الوصف *',t:'text'},
   {k:'due_date',l:'تاريخ الاستحقاق',t:'date'},
   {k:'status',l:'الحالة *',t:'sel',opts:function(v){return optList(['مفتوح','منتهي','ملغي'],v,'مفتوح')}}
  ],
  fill:function(x){return {non_conformance_id:x.nonConformanceId||'',action_type:x.actionType||'تصحيحي',
   description:x.description||'',due_date:ds(x.dueDate)==='—'?'':ds(x.dueDate),status:x.status||'مفتوح'}},
  payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_non_conformance_id:v.non_conformance_id||null,
   p_action_type:v.action_type||'تصحيحي',p_description:v.description||null,
   p_due_date:v.due_date||null,p_status:v.status||'مفتوح'}},
  note:'الإجراء لازم يكون مرتبط بحالة عدم مطابقة. الأنواع: تصحيحي · وقائي. الحالة: مفتوح · منتهي · ملغي.',
  warm:function(){warmNcs(function(){})}
 };

 DEFS['salary-assignments']={
  title:'تعيينات الرواتب', addLabel:'تعيين راتب', sec:'الموارد البشرية', navLabel:'تعيينات الرواتب', paged:true,
  listRpc:'rpc_salary_assignments_list',
  listArgs:function(S){return {p_search:S.q||null,p_employee_id:null,p_structure_id:null,p_page:S.page,p_size:S.size}},
  cols:[['الموظف',function(x){return nm(x.employeeName)}],['الوظيفة',function(x){return nm(x.employeeJobTitle)}],
   ['الهيكل',function(x){return (x.structureCode?String(x.structureCode)+' — ':'')+nm(x.structureName)}],
   ['الأساس',function(x){return nm(x.base)}],['من تاريخ',function(x){return ds(x.fromDate)}]],
  saveRpc:'rpc_salary_assignment_save', delRpc:'rpc_salary_assignment_delete',
  fields:[
   {k:'employee_id',l:'الموظف *',t:'sel',opts:function(v){return empOpts(v)},load:function(cb){loadEmployees(cb)}},
   {k:'structure_id',l:'هيكل الرواتب *',t:'sel',opts:function(v){return structOpts(v)},load:function(cb){warmStructs(cb)}},
   {k:'base',l:'الأساس *',t:'num'},
   {k:'from_date',l:'تاريخ السريان *',t:'date'}
  ],
  fill:function(x){return {employee_id:x.employeeId||'',structure_id:x.structureId||'',base:x.base!=null?x.base:'',
   from_date:ds(x.fromDate)==='—'?'':ds(x.fromDate)}},
  /* v1119: ممنوع تاريخ سريان قبل تاريخ التعيين — بيتقرا من rpc_employee_get وبيتوقف النداء */
  preSave:function(v,ok,fail){
   if(!v.employee_id||!v.from_date)return ok();
   SB.rpc('rpc_employee_get',{p_id:String(v.employee_id)}).then(function(r){
    var e=(Array.isArray(r)?r[0]:r)||{};
    var hd=String(e.hiredAt /* عقد مختلط — الاحتياطى مقصود */ ||e.hired_at||e.hireDate||e.hiredDate||'').slice(0,10);
    if(!hd)return ok();
    if(String(v.from_date)<hd){ return fail('تاريخ السريان ('+v.from_date+') قبل تاريخ التعيين ('+hd+') — اختار تاريخ من '+hd+' أو بعده') }
    ok();
   }).catch(function(){ ok() });
  },
  payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_employee_id:v.employee_id||null,p_structure_id:v.structure_id||null,
   p_base:Number(v.base||0),p_from_date:v.from_date||null}},
  onSaveError:function(m,rec,args){
   if(!rec||!args||!args.p_id)return false;
   if(!/p_id|does not exist|PGRST202|42883|schema cache/i.test(String(m||'')))return false;
   say('دالة الحفظ لسه مابتهاخدش p_id — هعدّل بحذف التعيين القديم وإضافة الجديد');
   SB.rpc('rpc_salary_assignment_delete',{p_id:String(args.p_id)}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_salary_assignment_delete')}catch(_){}return}
    var a={p_employee_id:args.p_employee_id,p_structure_id:args.p_structure_id,p_base:args.p_base,p_from_date:args.p_from_date};
    SB.rpc('rpc_salary_assignment_save',a).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_salary_assignment_save')}catch(_){}return}
     say('اتحفظ التعديل');
     load('salary-assignments',true).then(function(){paint('salary-assignments')});
    }).catch(function(e2){
     say('اتشال التعيين القديم والتعيين الجديد فشل: '+human(errText(e2))+' — لازم تعيد التعيين');
    });
   }).catch(function(e1){ say('مقدرناش نحذف التعيين القديم: '+human(errText(e1))) });
   return true;
  },
  note:'التعيين بيتضاف ويتعدّل ويتمسح. التعديل بيبعت p_id للدالة؛ لو الدالة لسه بالتوقيع القديم بيتعمل حذف القديم وإضافة الجديد.',
  warm:function(){loadEmployees(function(){});warmStructs(function(){})}
 };

 DEFS['employee-custodies']={
  title:'عهد الموظفين — إنشاء ومتابعة', addLabel:'عهدة جديدة', sec:'الموارد البشرية', navLabel:'إنشاء عهدة موظف', paged:true,
  listRpc:'rpc_employee_custody_list',
  listArgs:function(S){return {p_employee_id:null,p_search:S.q||null,p_page:S.page,p_size:S.size}},
  cols:[['رقم العهدة',function(x){return nm(x.custodyNo /* عقد مختلط — الاحتياطى مقصود */ ||x.custody_no)}],['الموظف',function(x){return nm(x.employeeName /* عقد مختلط — الاحتياطى مقصود */ ||x.employee_name)}],
   ['الصنف',function(x){return nm(x.itemName /* عقد مختلط — الاحتياطى مقصود */ ||x.item_name)}],['الكمية',function(x){return nm(x.qty)}],
   ['المسلَّم',function(x){return nm(x.qtySettled!=null?x.qtySettled:x.qty_settled)}],
   ['المتبقي',function(x){return nm(x.qtyRemaining!=null?x.qtyRemaining:x.qty_remaining)}],
   ['قيمة المتبقي',function(x){return nm(x.valueRemaining!=null?x.valueRemaining:x.value_remaining)}],
   ['التاريخ',function(x){return ds(x.custodyDate /* عقد مختلط — الاحتياطى مقصود */ ||x.custody_date)}],['الحالة',function(x){return nm(x.status)}]],
  saveRpc:'rpc_employee_custody_save', delRpc:'rpc_employee_custody_delete',
  rowDel:function(x){var s=Number(x.qtySettled!=null?x.qtySettled:x.qty_settled);return !(isFinite(s)&&s>0)},
  delBlocked:function(x){var s=Number(x.qtySettled!=null?x.qtySettled:x.qty_settled);return 'العهدة عليها تسليم ('+(isFinite(s)?s:0)+') — اعمل تسوية أولاً، مفيش حذف'},
  fields:[
   {k:'employee_id',l:'الموظف *',t:'sel',opts:function(v){return empOpts(v)},load:function(cb){loadEmployees(cb)}},
   {k:'item_name',l:'الصنف *',t:'text'},
   {k:'qty',l:'الكمية *',t:'num'},
   {k:'unit_cost',l:'تكلفة الوحدة',t:'num'},
   {k:'custody_date',l:'تاريخ العهدة *',t:'date'},
   {k:'notes',l:'ملاحظات',t:'text'},
   {k:'status',l:'الحالة',t:'text'}
  ],
  fill:function(x){return {employee_id:x.employeeId||'',item_name:x.itemName /* عقد مختلط — الاحتياطى مقصود */ ||x.item_name||'',qty:x.qty!=null?x.qty:'',
   unit_cost:x.unitCost!=null?x.unitCost:'',custody_date:ds(x.custodyDate /* عقد مختلط — الاحتياطى مقصود */ ||x.custody_date)==='—'?'':ds(x.custodyDate /* عقد مختلط — الاحتياطى مقصود */ ||x.custody_date),
   notes:x.notes||'',status:x.status||''}},
  payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_employee_id:v.employee_id||null,p_item_name:v.item_name,
   p_qty:Number(v.qty||0),p_unit_cost:v.unit_cost===''?null:Number(v.unit_cost),
   p_custody_date:v.custody_date||null,p_notes:v.notes||null,p_status:v.status||null}},
  extra:function(x,k){
   var rem=Number(x.qtyRemaining!=null?x.qtyRemaining:x.qty_remaining);
   if(!isFinite(rem)||rem<=0)return '';
   return '<button class="b sq g" type="button" data-v695extra="'+esc(k)+'" data-act="settle" data-id="'+esc(String(x.id||''))+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px">تسوية</button>';
  },
  onExtra:function(act,rec,k){
   if(act!=='settle')return;
   var rem=Number(rec.qtyRemaining!=null?rec.qtyRemaining:rec.qty_remaining);
   var body='<p class="mut">عهدة «'+esc(String(rec.itemName /* عقد مختلط — الاحتياطى مقصود */ ||rec.item_name||''))+'» — المتبقي '+esc(String(rem))+'</p>'
    +'<div class="field2" style="margin-top:8px"><label>الكمية المسلَّمة *</label><input class="ctl" type="number" step="any" id="v695sq" value="'+esc(String(rem))+'"></div>'
    +'<div class="field2" style="margin-top:8px"><label>تاريخ التسوية</label><input class="ctl" type="date" id="v695sd" value="'+esc(ds(new Date().toISOString()))+'"></div>'
    +'<div class="field2" style="margin-top:8px"><label>ملاحظات</label><input class="ctl" id="v695sn"></div>';
   var EL={q:null,d:null,n:null};
   window.modal('تسوية عهدة',body,'تسجيل التسوية',function(){
    var q=Number(EL.q?EL.q.value:0);
    if(!isFinite(q)||q<=0){ say('الكمية المسلَّمة لازم تكون أكبر من صفر'); return }
    var d=EL.d?EL.d.value||null:null;
    var n=EL.n?EL.n.value||'':'';
    var args={p_custody_id:String(rec.id),p_qty:q,p_settle_date:d||null,p_notes:n};
    console.log('[v695] rpc_employee_custody_settle · '+JSON.stringify(args));
    SB.rpc('rpc_employee_custody_settle',args).then(function(r){
     var o=Array.isArray(r)?r[0]:(r||{});
     if(o&&o.ok===false){ say('القاعدة رفضت: '+human(String(o.message||o.error||'مرفوض'))); return }
     say('اتسجلت التسوية');
     load('employee-custodies',true).then(function(){paint('employee-custodies')});
    }).catch(function(e){ var m=errText(e); console.warn('[v695] settle',m); say('مقدرناش نسجل التسوية: '+human(m)) });
   });
   setTimeout(function(){ EL.q=document.getElementById('v695sq'); EL.d=document.getElementById('v695sd'); EL.n=document.getElementById('v695sn'); },0);
  },
  note:'الإنشاء مش موجود في أي شاشة تانية؛ التسوية الكاملة موجودة كمان في «تسوية العهد» في المالية، والزرار هنا اختصار لنفس الدالة. لو الكمية أكبر من المتبقي القاعدة بترفض وبتظهر الرسالة زي ما هي.',
  warm:function(){loadEmployees(function(){})}
 };

 DEFS['accounting-periods']={
  title:'الفترات المحاسبية', addLabel:'فترة جديدة', sec:'المحاسبة', navLabel:'الفترات المحاسبية', paged:true,
  listRpc:'rpc_accounting_periods_list',
  listArgs:function(S){return {p_year:null,p_status:null,p_page:S.page,p_size:S.size}},
  cols:[['البيان',function(x){return nm(x.label)}],['السنة',function(x){return nm(x.year)}],['من',function(x){return ds(x.startDate)}],
   ['إلى',function(x){return ds(x.endDate)}],['الأيام',function(x){return nm(x.days)}],
   ['مقفولة',function(x){return ison(x.closed)?'نعم':'لا'}],['مقفولة بواسطة',function(x){return nm(x.closedByName)}]],
  saveRpc:'rpc_accounting_period_save', delRpc:'rpc_accounting_period_delete',
  rowEdit:function(x){return !ison(x.closed)},
  fields:[
   {k:'label',l:'بيان الفترة *',t:'text'},
   {k:'year',l:'السنة *',t:'int'},
   {k:'start',l:'من تاريخ *',t:'date'},
   {k:'end',l:'إلى تاريخ *',t:'date'}
  ],
  fill:function(x){return {label:x.label||'',year:x.year!=null?x.year:new Date().getFullYear(),
   start:ds(x.startDate)==='—'?'':ds(x.startDate),end:ds(x.endDate)==='—'?'':ds(x.endDate)}},
  payload:function(rec,v){return {p_id:rec?String(rec.id):null,p_label:v.label,p_year:Number(v.year||0),
   p_start:v.start||null,p_end:v.end||null}},
  note:'الفترة المقفولة مينفعش تتعدّل ولا تتمسح — زرار التعديل بيتشال، والحذف بيرفضه القاعدة لو الفترة مقفولة أو فيها قيود.'
 };

 DEFS['salary-structure-lines']={
  title:'سطور هياكل الرواتب', addLabel:'', sec:'الموارد البشرية', navLabel:'سطور هياكل الرواتب', paged:false,
  listRpc:'rpc_salary_structures_list', listArgs:function(S){return {p_search:S.q||null}},
  cols:[['الكود',function(x){return nm(x.code)}],['الاسم',function(x){return nm(x.name)}],
   ['عدد السطور',function(x){return nm(x.lines)}],['نشط',function(x){return ison(x.isActive)?'نعم':'لا'}]],
  saveRpc:null, delRpc:null, noAdd:true, noEdit:true,
  extra:function(x,k){
   return '<button class="b sq g" type="button" data-v695extra="'+esc(k)+'" data-act="lines" data-id="'+esc(String(x.id||''))+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px">عرض السطور</button>';
  },
  onExtra:function(act,rec){
   if(act!=='lines')return;
   SB.rpc('rpc_salary_structure_get',{p_id:String(rec.id),p_code:null}).then(function(r){
    var o=Array.isArray(r)?r[0]:(r||{});
    if(o&&o.ok===false){ say('القاعدة رفضت: '+human(String(o.message||o.error||'مرفوض'))); return }
    var lines=(o&&o.lines)||[];
    var h='<p class="mut">'+esc(String(o.code||rec.code||''))+' — '+esc(String(o.name||rec.name||''))+' · '+lines.length+' سطر</p>';
    if(!lines.length){ h+='<p class="mut">مفيش سطور على الهيكل ده.</p>' }
    else{
     h+='<div class="tw" style="overflow-x:auto"><table style="width:100%"><thead><tr><th>المكوّن</th><th>الكود</th><th>النوع</th><th>طريقة الحساب</th><th>المبلغ</th><th>النسبة</th><th>الحساب</th></tr></thead><tbody>';
     lines.forEach(function(l){
      h+='<tr><td>'+esc(String(l.componentName||'—'))+'</td><td dir="ltr">'+esc(String(l.componentCode||'—'))+'</td>'
       +'<td>'+esc(String(l.componentType||'—'))+'</td><td>'+esc(String(l.amountType||'—'))+'</td>'
       +'<td>'+esc(String(l.amount!=null?l.amount:'—'))+'</td><td>'+esc(String(l.percentage!=null?l.percentage:'—'))+'</td>'
       +'<td>'+esc(String(l.accountName||'—'))+'</td></tr>';
     });
     h+='</tbody></table></div>';
    }
    window.modal('سطور هيكل الرواتب',h,'إغلاق',function(){});
   }).catch(function(e){ var m=errText(e); console.warn('[v695] structure_get',m); say('تعذّر تحميل السطور: '+human(m)) });
  },
  note:'السطور بتتقرا من rpc_salary_structure_get وبتتحفظ بـrpc_salary_structure_save — التعديل من «تعديل السطور» على كل هيكل.'
 };

 /* ===== v697: محرّر سطور هياكل الرواتب (rpc_salary_structure_save بمصفوفة كاملة) ===== */
 function loadComponents(cb){
  if(CACHE.components)return cb(CACHE.components);
  SB.rpc('rpc_salary_components_list',{p_search:null}).then(function(r){CACHE.components=rowsOf(r);cb(CACHE.components)})
   .catch(function(e){var m=errText(e);console.warn('[v697] components',m);say('تعذّر تحميل مكونات الرواتب: '+human(m));CACHE.components=[];cb([])});
 }
 function compOpts(cur){
  var L=CACHE.components||[], h='<option value="">اختار المكوّن…</option>', hit=false;
  L.forEach(function(c){ var v=String(c.id||'');
   if(v===String(cur||''))hit=true;
   h+='<option value="'+esc(v)+'"'+(v===String(cur||'')?' selected':'')+'>'+esc(String(c.code||''))+' — '+esc(String(c.name||''))+(c.type?(' ('+esc(String(c.type))+')'):'')+'</option>' });
  if(cur&&!hit)h+='<option value="'+esc(cur)+'" selected>'+esc(cur)+'</option>';
  return h;
 }
 var ATYPES=['مبلغ','نسبة من الأساس'];
 function atOpts(cur){
  var v=String(cur||'مبلغ');
  return ATYPES.map(function(t){return '<option value="'+esc(t)+'"'+(t===v?' selected':'')+'>'+esc(t)+'</option>'}).join('');
 }
 function slRow(REF,line){
  var host=document.getElementById('v697rows'); if(!host)return;
  var row=document.createElement('div'); row.setAttribute('data-slrow','1');
  row.style.cssText='display:flex;gap:6px;align-items:center;margin-top:6px;flex-wrap:wrap';
  row.innerHTML='<select class="ctl" data-slcomp style="flex:1;min-width:170px">'+compOpts(line&&line.componentId)+'</select>'
   +'<select class="ctl" data-sltype style="max-width:160px">'+atOpts(line&&line.amountType)+'</select>'
   +'<input class="ctl" data-slamount type="number" step="any" min="0" placeholder="المبلغ" style="max-width:110px" value="'+esc(line&&line.amount!=null?line.amount:'')+'">'
   +'<input class="ctl" data-slpct type="number" step="any" min="0" placeholder="النسبة %" style="max-width:110px" value="'+esc(line&&line.percentage!=null?line.percentage:'')+'">'
   +'<button class="b sq g" type="button" style="font-size:12px;padding:2px 8px">×</button>';
  row.querySelector('button').addEventListener('click',function(ev){
   ev.preventDefault(); ev.stopPropagation(); row.remove();
   var i=REF.rows.indexOf(row); if(i>=0)REF.rows.splice(i,1);
  },true);
  host.appendChild(row); REF.rows.push(row);
 }
 function saveLines(rec,o,REF){
  var lines=[];
  /* v1115: الأساسى بيتحسب تلقائى — أى سطر بند اسمه «الراتب الأساسى» بيترفض قبل النداء */
  try{
    var _bad=false;
    for(var _i=0;_i<REF.rows.length;_i++){
      var _row=REF.rows[_i], _c=_row.querySelector('[data-slcomp]');
      var _txt=_c&&_c.selectedIndex>=0?String((_c.options[_c.selectedIndex]||{}).textContent||''):'';
      if(/الأساسى|الاساسى/.test(_txt)){ _bad=true; break }
    }
    if(_bad){ say('مش هيتحفظ حاجة — «الراتب الأساسى» مش سطر فى الهيكل: بيتحسب تلقائى من بيانات الموظف. شيل السطر ده.'); return }
  }catch(e){}
  for(var i=0;i<REF.rows.length;i++){
   var row=REF.rows[i];
   var c=row.querySelector('[data-slcomp]'), t=row.querySelector('[data-sltype]');
   var a=row.querySelector('[data-slamount]'), pc=row.querySelector('[data-slpct]');
   var cid=c?String(c.value||''):'';
   if(!cid){ say('السطر '+(i+1)+': اختار المكوّن'); return }
   lines.push({componentId:cid, amountType:(t?String(t.value||'مبلغ'):'مبلغ'),
    amount:Number((a&&a.value!=='')?a.value:0), percentage:Number((pc&&pc.value!=='')?pc.value:0)});
  }
  if(!lines.length){ say('لازم سطر واحد على الأقل في الهيكل'); return }
  var args={p_id:String(rec.id),p_code:(o&&o.code)||rec.code||null,p_name:(o&&o.name)||rec.name||null,
   p_is_active:!((o&&o.isActive)===false),p_lines:lines};
  console.log('[v697] rpc_salary_structure_save · '+JSON.stringify(args));
  SB.rpc('rpc_salary_structure_save',args).then(function(r){
   var x=Array.isArray(r)?r[0]:(r||{});
   if(x&&x.ok===false){ say('القاعدة رفضت: '+human(String(x.message||x.error||'مرفوض'))); return }
   say('اتحفظت سطور الهيكل ('+lines.length+' سطر)');
   load('salary-structure-lines',true).then(function(){paint('salary-structure-lines')});
  }).catch(function(e){ var m=errText(e); console.warn('[v697] save lines',m); say('مقدرناش نحفظ السطور: '+human(m)) });
 }
 function viewLines(rec){
  SB.rpc('rpc_salary_structure_get',{p_id:String(rec.id),p_code:null}).then(function(r){
   var o=Array.isArray(r)?r[0]:(r||{});
   if(o&&o.ok===false){ say('القاعدة رفضت: '+human(String(o.message||o.error||'مرفوض'))); return }
   var lines=(o&&o.lines)||[];
   var h='<p class="mut">'+esc(String(o.code||rec.code||''))+' — '+esc(String(o.name||rec.name||''))+' · '+lines.length+' سطر</p>';
   if(!lines.length){ h+='<p class="mut">مفيش سطور على الهيكل ده.</p>' }
   else{
    h+='<div class="tw" style="overflow-x:auto"><table style="width:100%"><thead><tr><th>المكوّن</th><th>الكود</th><th>النوع</th><th>طريقة الحساب</th><th>المبلغ</th><th>النسبة</th><th>الحساب</th></tr></thead><tbody>';
    lines.forEach(function(l){
     h+='<tr><td>'+esc(String(l.componentName||'—'))+'</td><td dir="ltr">'+esc(String(l.componentCode||'—'))+'</td>'
      +'<td>'+esc(String(l.componentType||'—'))+'</td><td>'+esc(String(l.amountType||'—'))+'</td>'
      +'<td>'+esc(String(l.amount!=null?l.amount:'—'))+'</td><td>'+esc(String(l.percentage!=null?l.percentage:'—'))+'</td>'
      +'<td>'+esc(String(l.accountName||'—'))+'</td></tr>';
    });
    h+='</tbody></table></div>';
   }
   window.modal('سطور هيكل الرواتب',h,'إغلاق',function(){});
  }).catch(function(e){ var m=errText(e); console.warn('[v695] structure_get',m); say('تعذّر تحميل السطور: '+human(m)) });
 }
 window.__v697editLines=function(rec){ return editLines(rec) };
 function editLines(rec){
  loadComponents(function(){
   SB.rpc('rpc_salary_structure_get',{p_id:String(rec.id),p_code:null}).then(function(r){
    var o=Array.isArray(r)?r[0]:(r||{});
    if(o&&o.ok===false){ say('القاعدة رفضت: '+human(String(o.message||o.error||'مرفوض'))); return }
    var lines=(o&&o.lines)||[];
    var body='<p class="mut">'+esc(String(o.code||rec.code||''))+' — '+esc(String(o.name||rec.name||''))+'</p>'
     +'<div id="v697rows"></div>'
     +'<button class="b g" type="button" id="v697add" style="margin-top:8px;font-size:12px;padding:3px 9px">+ سطر</button>'
     +'<div class="mut" style="font-size:12px;margin-top:8px">الحفظ بيستبدل كل سطور الهيكل بالمصفوفة اللي فوق — السطور القديمة بتتمسح وتتكتب من جديد.</div>';
    var REF={rows:[]};
    window.modal('تعديل سطور الهيكل',body,'حفظ السطور',function(){ saveLines(rec,o,REF) });
    setTimeout(function(){
     if(lines.length){ lines.forEach(function(l){ slRow(REF,l) }) } else { slRow(REF,{}) }
     var add=document.getElementById('v697add');
     if(add&&!add.__v697){ add.__v697=1; add.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); slRow(REF,{}) },true) }
    },0);
   }).catch(function(e){ var m=errText(e); console.warn('[v697] structure_get',m); say('تعذّر تحميل السطور: '+human(m)) });
  });
 }
 DEFS['salary-structure-lines']={
  title:'سطور هياكل الرواتب', addLabel:'', sec:'الموارد البشرية', navLabel:'سطور هياكل الرواتب', paged:false,
  listRpc:'rpc_salary_structures_list', listArgs:function(S){return {p_search:S.q||null}},
  cols:[['الكود',function(x){return nm(x.code)}],['الاسم',function(x){return nm(x.name)}],
   ['عدد السطور',function(x){return nm(x.lines)}],['نشط',function(x){return ison(x.isActive)?'نعم':'لا'}]],
  saveRpc:null, delRpc:null, noAdd:true, noEdit:true,
  extra:function(x,k){
   var id=esc(String(x.id||''));
   return '<button class="b sq g" type="button" data-v695extra="'+esc(k)+'" data-act="lines" data-id="'+id+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px">عرض السطور</button>'
    +'<button class="b sq g" type="button" data-v695extra="'+esc(k)+'" data-act="editlines" data-id="'+id+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px">تعديل السطور</button>';
  },
  onExtra:function(act,rec){
   if(act==='lines')return viewLines(rec);
   if(act==='editlines')return editLines(rec);
  },
  note:'السطور بتتقرا من rpc_salary_structure_get وبتتحفظ بـrpc_salary_structure_save — الحفظ بيبعت المصفوفة كاملة لأن الدالة بتمسح القديم وتكتب الجديد.'
 };

 /* ===== المحرّك ===== */
 function load(k,force){
  var D=DEFS[k], S=st(k);
  if(!D)return Promise.resolve([]);
  if(S.busy)return Promise.resolve(S.rows||[]);
  if(S.rows&&!force)return Promise.resolve(S.rows);
  S.busy=1;
  var args=D.listArgs?D.listArgs(S):{};
  return SB.rpc(D.listRpc,args).then(function(r){
   S.busy=0;
   var rows=rowsOf(r);
   S.rows=rows; S.total=(r&&r.total!=null)?Number(r.total):rows.length;
   if(r&&r.size)S.size=Number(r.size);
   return rows;
  }).catch(function(e){
   S.busy=0; var m=errText(e); console.warn('[v695] list '+k,m);
   say('تعذّر تحميل '+D.title+': '+human(m)); S.rows=[]; S.total=0; return [];
  });
 }
 function listShell(k){
  var D=DEFS[k], S=st(k), extra='';
  if(k==='hr-holidays')extra='<select class="ctl" id="v695year" style="max-width:130px">'+yearOpts(S.year)+'</select>';
  if(k==='approval-workflows')extra='<select class="ctl" id="v695dt" style="max-width:190px">'+docOpts(S.dt)+'</select>';
  if(D.filterOpts)extra+='<select class="ctl" id="v695flt_'+k+'" style="max-width:180px">'+D.filterOpts(S.flt)+'</select>';
  return '<div class="phead"><div class="ptitle"><h2>'+esc(D.title)+'</h2><span class="count" id="v695cnt_'+k+'">…</span></div>'
   +'<div class="acts">'+extra
   +'<input class="ctl" id="v695q_'+k+'" placeholder="بحث…" style="max-width:200px" value="'+esc(S.q||'')+'">'
   +(D.noAdd?'':'<button class="b p" type="button" data-v695add="'+k+'">'+esc(D.addLabel)+'</button>')
   +'<button class="b g" type="button" data-v695rel="'+k+'">تحديث</button></div></div>'
   +'<div class="note">'+esc(D.note||'الحذف ناعم — أي سجل عليه بيانات مربوطة هيرفضه القاعدة برسالة عربية واضحة.')+'</div>'
   +'<div id="v695body_'+k+'" class="card sec" style="margin-top:12px;padding:10px"><span class="mut">بيتم التحميل…</span></div>'
   +'<div id="v695pager_'+k+'" class="mut" style="margin-top:8px;display:flex;gap:10px;align-items:center"></div>';
 }
 function crmShell(){
  var S=st('crm-lookups');
  var tabs=CRM.map(function(c){return '<button class="b '+(c.k===S.tab?'p':'g')+'" type="button" data-v695tab="'+c.k+'">'+esc(c.label)+'</button>'}).join(' ');
  var cur=CRM.filter(function(c){return c.k===S.tab})[0]||CRM[0];
  return '<div class="phead"><div class="ptitle"><h2>قوائم العملاء</h2><span class="count" id="v695cnt_crm">…</span></div>'
   +'<div class="acts"><input class="ctl" id="v695q_crm" placeholder="بحث…" style="max-width:200px" value="'+esc(S.q||'')+'">'
   +'<button class="b p" type="button" data-v695add="crm:'+cur.k+'">إضافة</button>'
   +'<button class="b g" type="button" data-v695rel="crm:'+cur.k+'">تحديث</button></div></div>'
   +'<div class="note">'+esc(cur.hint)+' الأربعة بنفس الشكل: كود · اسم · ترتيب · نشط.</div>'
   +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0">'+tabs+'</div>'
   +'<div id="v695body_crm" class="card sec" style="padding:10px"><span class="mut">بيتم التحميل…</span></div>'
   +'<div id="v695pager_crm" class="mut" style="margin-top:8px;display:flex;gap:10px;align-items:center"></div>';
 }
 function pager(k,D,S){
  var host=document.getElementById('v695pager_'+k); if(!host)return;
  if(!D.paged){host.innerHTML='';return}
  var pages=Math.max(1,Math.ceil((S.total||0)/S.size));
  host.innerHTML='<span>صفحة '+S.page+' من '+pages+' · إجمالي '+S.total+'</span>'
   +'<button class="b g" type="button" data-v695pg="-1" data-k="'+esc(k)+'" '+(S.page<=1?'disabled':'')+'>السابق</button>'
   +'<button class="b g" type="button" data-v695pg="1" data-k="'+esc(k)+'" '+(S.page>=pages?'disabled':'')+'>التالي</button>';
 }
 function paint(k){
  var D=DEFS[k], S=st(k); if(!D)return;
  var isCrm=k.indexOf('crm:')===0;
  var host=document.getElementById(isCrm?'v695body_crm':'v695body_'+k);
  var c=document.getElementById(isCrm?'v695cnt_crm':'v695cnt_'+k);
  if(!host)return;
  var list=S.rows||[];
  if(c)c.textContent=String(S.total||list.length);
  if(!list.length){ host.innerHTML='<span class="mut">مفيش سجلات'+((S.q||'')?' مطابقة للبحث':'')+'.</span>'; pager(isCrm?'crm':k,D,S); return }
  var h='<div class="tw" style="overflow-x:auto"><table style="width:100%"><thead><tr>'
   +D.cols.map(function(cc){return '<th>'+esc(cc[0])+'</th>'}).join('')+'<th></th></tr></thead><tbody>';
  list.forEach(function(x){
   var id=String(x.id||'');
   h+='<tr data-id="'+esc(id)+'">'+D.cols.map(function(cc){return '<td>'+esc(cc[1](x))+'</td>'}).join('')
    +'<td style="white-space:nowrap">'
    +((D.noEdit||(D.rowEdit&&!D.rowEdit(x)))?'':'<button class="b sq g" type="button" data-v695edit="'+esc(k)+'" data-id="'+esc(id)+'" style="font-size:11px;padding:2px 7px">تعديل</button>')
    +(D.delRpc?((D.rowDel&&!D.rowDel(x))?'<button class="b sq g" type="button" disabled title="'+esc(String(D.delBlocked?D.delBlocked(x):'مش متاح'))+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px;opacity:.45;cursor:not-allowed">حذف</button>':'<button class="b sq g" type="button" data-v695del="'+esc(k)+'" data-id="'+esc(id)+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px">حذف</button>'):'')
    +(D.extra?D.extra(x,k):'')
    +'</td></tr>';
  });
  host.innerHTML=h+'</tbody></table></div>';
  pager(isCrm?'crm':k,D,S);
 }
 function wire(k){
  var host=k.indexOf('crm')===0?'crm':k;
  var q=document.getElementById(k.indexOf('crm')===0?'v695q_crm':'v695q_'+k);
  if(q&&!q.__w695){ q.__w695=1; var t=null;
   q.addEventListener('input',function(){ clearTimeout(t); t=setTimeout(function(){
    st(host).q=String(q.value||'').trim(); st(host).page=1;
    var key=host==='crm'?'crm:'+st('crm-lookups').tab:host;
    load(key,true).then(function(){paint(key)});
   },350) });
  }
  var y=document.getElementById('v695year');
  if(y&&!y.__w695){ y.__w695=1; y.addEventListener('change',function(){
   st('hr-holidays').year=y.value?Number(y.value):null; load('hr-holidays',true).then(function(){paint('hr-holidays')});
  }) }
  var flt=document.getElementById('v695flt_'+k);
  if(flt&&!flt.__w695){ flt.__w695=1; flt.addEventListener('change',function(){
   st(host).flt=flt.value||null; st(host).page=1;
   load(k,true).then(function(){paint(k)});
  }) }
  var d=document.getElementById('v695dt');
  if(d&&!d.__w695){ d.__w695=1; d.addEventListener('change',function(){
   st('approval-workflows').dt=d.value||null; st('approval-workflows').page=1;
   load('approval-workflows',true).then(function(){paint('approval-workflows')});
  }) }
 }
 function find(k,id){ var l=st(k).rows||[]; for(var i=0;i<l.length;i++)if(String(l[i].id)===String(id))return l[i]; return null }
 function fieldHtml(f,v){
  var req=String(f.l||'').indexOf('*')>=0?' data-req="1"':'';
  if(f.t==='bool')return '<div class="field2" style="margin-top:8px"><label><input type="checkbox" data-f="'+f.k+'" '+(v?'checked':'')+'> '+esc(f.l)+'</label></div>';
  if(f.t==='sel')return '<div class="field2"'+req+' style="margin-top:8px"><label>'+esc(f.l)+'</label><select class="ctl" data-f="'+f.k+'">'+(f.opts?f.opts(v):'')+'</select></div>';
  if(f.t==='days')return '<div class="field2" style="margin-top:8px"><label>'+esc(f.l)+'</label><div style="display:flex;flex-wrap:wrap;gap:10px">'
   +DAYS.map(function(d,i){return '<label style="display:flex;gap:4px;align-items:center;font-size:12.5px"><input type="checkbox" data-day="'+i+'" '+(((v||[]).indexOf(i)>=0)?'checked':'')+'>'+d+'</label>'}).join('')+'</div></div>';
  if(f.t==='steps')return '<div class="field2" style="margin-top:8px"><label>'+esc(f.l)+'</label><div id="v695steps"></div>'
   +'<button class="b g" type="button" id="v695stepadd" style="margin-top:6px;font-size:12px;padding:3px 9px">+ خطوة</button></div>';
  var type=(f.t==='num'||f.t==='int')?'number':(f.t==='date'?'date':(f.t==='time'?'time':'text'));
  return '<div class="field2"'+req+' style="margin-top:8px"><label>'+esc(f.l)+'</label><input class="ctl" type="'+type+'" data-f="'+f.k+'" value="'+esc(v==null?'':v)+'"'+(f.t==='num'?' step="any"':'')+(f.t==='date'?' data-dt-native="1"':'')+'></div>';
 }
 function addStepRow(REF,s){
  var host=document.getElementById('v695steps'); if(!host)return;
  var row=document.createElement('div'); row.setAttribute('data-step','1');
  row.style.cssText='display:flex;gap:6px;align-items:center;margin-top:6px';
  row.innerHTML='<input class="ctl" data-sname placeholder="اسم الخطوة" value="'+esc((s&&(s.name||s.stepName))||'')+'" style="flex:1;min-width:120px">'
   +'<select class="ctl" data-srole style="max-width:200px">'+roleOpts((s&&(s.approverRole /* عقد مختلط — الاحتياطى مقصود */ ||s.approver_role))||'')+'</select>'
   +'<button class="b sq g" type="button" style="font-size:12px;padding:2px 8px">×</button>';
  row.querySelector('button').addEventListener('click',function(ev){
   ev.preventDefault(); ev.stopPropagation(); row.remove();
   var i=REF.steps.indexOf(row); if(i>=0)REF.steps.splice(i,1);
  },true);
  host.appendChild(row); REF.steps.push(row);
 }
 function form(k,rec){
  var D=DEFS[k], isNew=!rec, x=rec||{}, init=D.fill?D.fill(x):{};
  var REF={f:{},days:[],steps:[]};
  var body=D.fields.map(function(f){return fieldHtml(f,init[f.k])}).join('');
  try{
   window.modal(isNew?D.addLabel:('تعديل — '+D.title),body,'حفظ',function(){
    var v=collect(D,REF); if(!v)return; save(k,rec,v);
   });
   setTimeout(function(){
    document.querySelectorAll('[data-f]').forEach(function(el){ REF.f[el.getAttribute('data-f')]=el });
    REF.days=Array.prototype.slice.call(document.querySelectorAll('[data-day]'));
    D.fields.forEach(function(f){
     if(typeof f.load!=='function'||typeof f.opts!=='function')return;
     f.load(function(){
      var el=REF.f[f.k];
      if(!el||!el.options)return;
      if(el.options.length>1)return;
      try{ el.innerHTML=f.opts(String(el.value||'')) }catch(e){ console.warn('[v695] refill '+f.k,e) }
     });
    });
    if(D.fields.some(function(f){return f.t==='steps'})){
     var first=REF.f[D.fields[0].k]; if(first)try{first.focus()}catch(e){console.warn('[v695] focus',e)}
     (init.steps||[]).forEach(function(s){addStepRow(REF,s)});
     var add=document.getElementById('v695stepadd');
     if(add&&!add.__w695){ add.__w695=1; add.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); addStepRow(REF,{}) },true) }
     loadRoles(function(){ (init.steps||[]).forEach(function(s,i){
      var row=REF.steps[i]; if(!row)return; var sel=row.querySelector('[data-srole]');
      if(sel)sel.innerHTML=roleOpts(s.approverRole /* عقد مختلط — الاحتياطى مقصود */ ||s.approver_role||'');
     }) });
    } else { var f0=REF.f[D.fields[0].k]; if(f0)try{f0.focus()}catch(e){console.warn('[v695] focus',e)} }
   },0);
  }catch(e){ console.warn('[v695] form',e); say('مقدرناش نفتح الفورم: '+errText(e)) }
 }
 function collect(D,REF){
  var v={};
  D.fields.forEach(function(f){
   if(f.t==='days'){ v[f.k]=REF.days.filter(function(c){return c.checked}).map(function(c){return Number(c.getAttribute('data-day'))}); return }
   if(f.t==='steps'){
    v[f.k]=REF.steps.map(function(row){
     var n=row.querySelector('[data-sname]'), r=row.querySelector('[data-srole]');
     return {name:n?String(n.value||'').trim():'', approver_role:r?String(r.value||'').trim():''};
    });
    return;
   }
   var el=REF.f[f.k];
   if(!el){ v[f.k]=(f.t==='bool')?false:(f.d!==undefined?f.d:''); return }
   if(f.t==='bool'){ v[f.k]=!!el.checked; return }
   var raw=String(el.value||'').trim();
   if(f.t==='date'){ v[f.k]=(typeof window.toISODate==='function')?window.toISODate(raw):raw; return }
   v[f.k]=raw;
  });
  var need=D.fields.filter(function(f){return String(f.l||'').indexOf('*')>=0}).filter(function(f){
   if(f.t==='bool')return false;
   var val=v[f.k];
   if(f.t==='days'||f.t==='steps')return !(val&&val.length);
   return val===''||val==null;
  });
  if(need.length){ say('مطلوب: '+need.map(function(f){return String(f.l).replace(' *','')}).join(' · ')); return null }
  if(D.fields.some(function(f){return f.t==='steps'})){
   for(var i=0;i<v.steps.length;i++){ if(!v.steps[i].approver_role){ say('الخطوة '+(i+1)+': اختار دور الموافقة'); return null } }
  }
  return v;
 }
 function save(k,rec,v){
  var D=DEFS[k], args=D.payload(rec,v);
  /* v1119: فحص قبل الحفظ فى محرك v695 — بيمنع النداء خالص لو رجع رسالة */
  var __go=function(){
  console.log('[v695] '+D.saveRpc+' · '+JSON.stringify(args));
  SB.rpc(D.saveRpc,args).then(function(res){
   var o=Array.isArray(res)?res[0]:(res||{});
   if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
   say(rec?'اتحفظ التعديل':'اتضاف السجل');
   var host=k.indexOf('crm:')===0?'crm':k;
   load(k,true).then(function(){paint(host==='crm'?k:host)});
  }).catch(function(e){ var m=errText(e); console.warn('[v695] save '+k,m); if(D.onSaveError&&D.onSaveError(m,rec,args))return; say('مقدرناش نحفظ: '+human(m)) });
  };
  if(typeof D.preSave==='function'){ try{ D.preSave(v,__go,function(m){ say(m) }) }catch(_ps){ __go() } } else __go();
 }
 function askDel(k,id){
  var D=DEFS[k], rec=find(k,id)
  if(!D.delRpc){ say('الحذف مش متاح على الشاشة دي — مفيش دالة حذف في القاعدة'); return }
  var label=String((rec&&(rec.name||rec.code||rec.employeeName||rec.subject||rec.number||rec.label))||'السجل');
  try{
   var extraMsg='';
   if(typeof D.delMsg==='function'){ try{ extraMsg=String(D.delMsg(rec)||'') }catch(e){ console.warn('[v695] delMsg',e); extraMsg='' } }
   window.modal('تأكيد الحذف','<p>هيتم حذف «'+esc(label)+'» حذف ناعم. لو عليه بيانات مربوطة القاعدة هترفض.</p>'
    +(extraMsg?'<p style="margin-top:6px;color:#b45309;font-size:13px">'+esc(extraMsg)+'</p>':''),'تأكيد الحذف',function(){
    var args={p_id:String(id)};
    if(D.delExtra)for(var kk in D.delExtra)args[kk]=D.delExtra[kk];
    console.log('[v695] '+D.delRpc+' · '+JSON.stringify(args));
    SB.rpc(D.delRpc,args).then(function(r){
     var o=Array.isArray(r)?r[0]:(r||{});
     if(o&&o.ok===false){ say('القاعدة رفضت: '+human(String(o.message||o.error||'مرفوض'))); return }
     say('اتحذف «'+label+'»');
     var host=k.indexOf('crm:')===0?'crm':k;
     load(k,true).then(function(){paint(host==='crm'?k:host)});
    }).catch(function(e){ var m=errText(e); console.warn('[v695] del '+k,m); say(human(m)) });
   });
  }catch(e){ console.warn('[v695] askDel',e); say('مقدرناش نفتح الحذف: '+errText(e)) }
 }
 function enter(){
  var r=routeName();
  if(r==='crm-lookups'){
   var s=document.getElementById('screen'); if(!s)return;
   if(!document.getElementById('v695body_crm'))s.innerHTML=crmShell();
   wire('crm');
   load('crm:'+st('crm-lookups').tab,true).then(function(){paint('crm:'+st('crm-lookups').tab)});
   return;
  }
  var D=DEFS[r]; if(!D)return;
  var sc=document.getElementById('screen'); if(!sc)return;
  if(!document.getElementById('v695body_'+r))sc.innerHTML=listShell(r);
  wire(r);
  if(D.warm)try{D.warm()}catch(e){console.warn('[v695] warm',e)}
  load(r,true).then(function(){paint(r)});
 }
 document.addEventListener('click',function(e){
  var t=e.target; if(!t||!t.closest)return;
  var tab=t.closest('[data-v695tab]');
  if(tab){ e.preventDefault(); e.stopPropagation();
   var key=tab.getAttribute('data-v695tab');
   st('crm-lookups').tab=key; st('crm-lookups').q=''; st('crm-lookups').page=1;
   var s=document.getElementById('screen'); if(s)s.innerHTML=crmShell();
   wire('crm');
   load('crm:'+key,true).then(function(){paint('crm:'+key)});
   return;
  }
  var a=t.closest('[data-v695add]');
  if(a){ e.preventDefault(); e.stopPropagation(); form(a.getAttribute('data-v695add'),null); return }
  var ed=t.closest('[data-v695edit]');
  if(ed){ e.preventDefault(); e.stopPropagation(); var k1=ed.getAttribute('data-v695edit'); form(k1,find(k1,ed.getAttribute('data-id'))); return }
  var dl=t.closest('[data-v695del]');
  if(dl){ e.preventDefault(); e.stopPropagation(); askDel(dl.getAttribute('data-v695del'),dl.getAttribute('data-id')); return }
  var rl=t.closest('[data-v695rel]');
  if(rl){ e.preventDefault(); e.stopPropagation(); var k2=rl.getAttribute('data-v695rel');
   load(k2,true).then(function(){paint(k2)}); return }
  var ex=t.closest('[data-v695extra]');
  if(ex){ e.preventDefault(); e.stopPropagation();
   var k4=ex.getAttribute('data-v695extra'), act=ex.getAttribute('data-act'), id4=ex.getAttribute('data-id');
   var D4=DEFS[k4], rec4=find(k4,id4);
   if(D4&&typeof D4.onExtra==='function'){ try{ D4.onExtra(act,rec4,k4) }catch(err){ console.warn('[v695] extra',err); say('مقدرناش ننفّذ الإجراء: '+errText(err)) } }
   else say('الإجراء ده مش متاح على الشاشة دي');
   return;
  }
  var pg=t.closest('[data-v695pg]');
  if(pg){ e.preventDefault(); e.stopPropagation();
   var k3=pg.getAttribute('data-k'), host=k3.indexOf('crm:')===0?'crm':k3;
   st(host).page=Math.max(1,st(host).page+Number(pg.getAttribute('data-v695pg')));
   load(k3,true).then(function(){paint(k3)});
   return;
  }
 },true);

 function register(){
  try{
   if(typeof PAGES==='undefined')return false;
   Object.keys(DEFS).forEach(function(k){
    if(k.indexOf('crm:')===0)return;
    var D=DEFS[k];
    PAGES[k]={t:D.title,sec:D.sec,html:function(){return listShell(k)}};
   });
   PAGES['crm-lookups']={t:'قوائم العملاء',sec:'إدارة العملاء',html:function(){return crmShell()}};
   return true;
  }catch(e){ console.warn('[v695] register',e); return false }
 }
 var NAV=[
  ['إدارة العملاء','crm-lookups','قوائم العملاء'],
  ['الموارد البشرية','hr-work-schedules','مواعيد العمل'],
  ['الموارد البشرية','hr-shift-assignments','تعيين المناوبات'],
  ['الموارد البشرية','hr-holidays','العطلات الرسمية'],
  ['الموارد البشرية','hr-gratuity-slabs','مكافأة نهاية الخدمة'],
  ['الجودة','qm-parameters','معايير الجودة'],
  ['الجودة','qm-non-conformances','عدم المطابقة'],
  ['الجودة','qm-actions','إجراءات الجودة'],
  ['الموارد البشرية','salary-assignments','تعيينات الرواتب'],
  ['الموارد البشرية','employee-custodies','عهد الموظفين'],
  ['الموارد البشرية','salary-structure-lines','سطور هياكل الرواتب'],
  ['المحاسبة','accounting-periods','الفترات المحاسبية'],
  ['__new__','approval-workflows','مسارات الموافقات']
 ];
 function navItems(){
  try{
   var items=Array.prototype.slice.call(document.querySelectorAll('#nav button.item'));
   function btnOf(name){ for(var i=0;i<items.length;i++){ var tx=String(items[i].textContent||''); if(tx.indexOf(name)>=0)return items[i] } return null }
   function mk(route,label){
    var b=document.createElement('button');
    b.type='button'; b.setAttribute('data-v695nav',route); b.setAttribute('data-r',route); b.textContent=label;
    b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); try{ window.openRoute(route) }catch(err){ console.warn('[v695] nav',err); say('مقدرناش نفتح الشاشة') } },true);
    return b;
   }
   NAV.forEach(function(pair){
    if(document.querySelector('[data-v695nav="'+pair[1]+'"]'))return;
    if(pair[0]==='__new__'){
     if(document.querySelector('[data-v695sec]'))return;
     var sec=document.createElement('button');
     sec.type='button'; sec.className='item'; sec.setAttribute('aria-expanded','true'); sec.setAttribute('data-v695sec','1');
     sec.innerHTML=(typeof icon==='function'?icon('shield-check'):'')+'<span>الموافقات</span>';
     var sub=document.createElement('div'); sub.className='sub';
     var box=document.createElement('div'); sub.appendChild(box); box.appendChild(mk(pair[1],pair[2]));
     var nav=document.getElementById('nav'); if(!nav)return;
     nav.appendChild(sec); nav.appendChild(sub);
     items=Array.prototype.slice.call(document.querySelectorAll('#nav button.item'));
     return;
    }
    var host=btnOf(pair[0]); if(!host)return;
    var sb=host.nextElementSibling;
    if(!sb||!sb.classList||!sb.classList.contains('sub')){
     var d2=document.createElement('div'); d2.className='sub';
     var b2=document.createElement('div'); d2.appendChild(b2);
     if(host.parentNode)host.parentNode.insertBefore(d2,host.nextSibling);
     if(!host.hasAttribute('aria-expanded'))host.setAttribute('aria-expanded','false');
     sb=d2;
    }
    var bx=sb.querySelector('div')||sb;
    bx.appendChild(mk(pair[1],pair[2]));
   });
  }catch(e){ console.warn('[v695] navItems',e) }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v695){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   var k=String(r||'');
   try{if(!DEFS[k]&&window.GHOSTROUTE&&window.GHOSTROUTE[k])k=String(window.GHOSTROUTE[k])}catch(_ge){}
   if(k==='crm-lookups'||DEFS[k]){ window.__later(enter,0); window.__later(enter,400); window.__later(enter,900) }
   return ret;
  };
  try{_o.__v695=1}catch(e){console.warn('[v695] flag',e)}
 }
 var n=0;
 (function boot(){
  var ok=register(); navItems();
  if(ok&&document.querySelector('[data-v695nav]'))return;
  if(++n>60)return;
  setTimeout(boot,400);
 })();
 document.addEventListener('click',function(){ try{ navItems() }catch(e){ console.warn('[v695] rearm',e) } },true);
})();


;

/* v698: تسوية المدفوعات موصولة — rpc_open_credits + rpc_voucher_allocate + rpc_void_payment */
(function(){
 if(window.__v698recon)return; window.__v698recon=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v698]',m)}catch(e){console.warn('[v698] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function money(v){ if(v==null||v===''||!isFinite(Number(v)))return '0.00'; return Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) }
 function ds(v){var s=String(v==null?'':v);return s?s.slice(0,10):'—'}
 function n(v){var x=Number(v);return isFinite(x)?x:0}
 var ST={type:'customer',party:'',parties:null,rows:null,busy:0,partyName:''};

 function shell(){
  return '<div class="phead"><div class="ptitle"><h2>تسوية المدفوعات</h2><span class="count" id="v698cnt">…</span></div>'
   +'<div class="acts"><select class="ctl" id="v698type" style="max-width:130px"><option value="customer">عميل</option><option value="supplier">مورد</option></select>'
   +'<select class="ctl" id="v698party" style="max-width:260px"><option value="">اختار الطرف…</option></select>'
   +'<button class="b g" type="button" id="v698rel">تحديث</button></div></div>'
   +'<div class="note">كل سندات القبض/الدفع للطرف ده — سواء فيها مبلغ حر أو مخصصة بالكامل أو ملغية. التخصيص بيربط السند بفاتورة مفتوحة، والإلغاء متاح لأي سند ساري.</div>'
   +'<div id="v698body" class="card sec" style="margin-top:12px;padding:10px"><span class="mut">اختار الطرف الأول.</span></div>';
 }
 function paintParties(){
  var sel=document.getElementById('v698party'); if(!sel)return;
  var L=ST.parties||[];
  sel.innerHTML='<option value="">اختار الطرف…</option>'+L.map(function(x){
   var nm=String(x.name||x.customer_name||x.supplier_name||'');
   return '<option value="'+esc(String(x.id||''))+'"'+(String(x.id||'')===String(ST.party)?' selected':'')+'>'+esc(nm||String(x.id||''))+'</option>';
  }).join('');
 }
 function loadParties(){
  ST.parties=null;
  var fn=ST.type==='supplier'?'rpc_suppliers_list':'rpc_customers_list';
  SB.rpc(fn,{p_search:null,p_page:1,p_size:300}).then(function(r){ ST.parties=rowsOf(r); paintParties(); })
   .catch(function(e){ var m=errText(e); console.warn('[v698] parties',m); say('تعذّر تحميل الأطراف: '+m); ST.parties=[]; paintParties(); });
 }
 function paint(){
  var b=document.getElementById('v698body'), c=document.getElementById('v698cnt');
  if(!b)return;
  if(!ST.party){ if(c)c.textContent='—'; b.innerHTML='<span class="mut">اختار الطرف الأول.</span>'; return }
  var list=ST.rows||[];
  if(c)c.textContent=String(list.length);
  if(!list.length){ b.innerHTML='<span class="mut">مفيش سندات مسجلة للطرف ده.</span>'; return }
  var h='<div class="tw" style="overflow-x:auto"><table style="width:100%"><thead><tr><th>السند</th><th>التاريخ</th><th>الطرف</th><th>البيان</th><th>المبلغ</th><th>المخصص</th><th>المتاح</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>';
  list.forEach(function(x){
   var vid=String(x.voucher_id /* عقد مختلط — الاحتياطى مقصود */ ||x.voucherId||x.id||'');
   var av=n(x.available!=null?x.available:(n(x.amount)-n(x.allocated)));
   var vd=(x.voided===true)||String(x.status||'')==='voided';
   var _vinfo=(x.voidReason?('<div class="mut" style="font-size:11px;margin-top:3px">السبب: '+esc(String(x.voidReason))+(x.reversalNo?(' · قيد العكس: '+esc(String(x.reversalNo))):'')+'</div>'):'');
   var st=vd?('<span class="tag2 red">ملغي</span>'+_vinfo):(av>0.009?'<span class="tag2" style="background:#fef3c7;color:#b45309">فيه مبلغ غير مخصص</span>':'<span class="tag2 green">مخصص بالكامل</span>');
   h+='<tr data-vid="'+esc(vid)+'"><td dir="ltr">'+esc(String(x.voucher_no /* عقد مختلط — الاحتياطى مقصود */ ||x.voucherNo||'—'))+'</td>'
    +'<td dir="ltr">'+esc(ds(x.entry_date /* عقد مختلط — الاحتياطى مقصود */ ||x.entryDate))+'</td>'
    +'<td>'+esc(String(x.party_name /* عقد مختلط — الاحتياطى مقصود */ ||x.partyName||'—'))+'</td>'
    +'<td style="max-width:220px">'+esc(String(x.notes||'—'))+'</td>'
    +'<td dir="ltr">'+money(x.amount)+'</td><td dir="ltr">'+money(x.allocated)+'</td><td dir="ltr"><b>'+money(av)+'</b></td>'
    +'<td style="white-space:nowrap">'+st+'</td>'
    +'<td style="white-space:nowrap">'
    +(vd?'<span class="mut">—</span>':((av>0.009?'<button class="b sq p" type="button" data-v698alloc="'+esc(vid)+'" style="font-size:11px;padding:2px 8px">تخصيص</button>':'')
      +'<button class="b sq g" type="button" data-v698void="'+esc(vid)+'" style="font-size:11px;padding:2px 8px;margin-inline-start:6px">إلغاء السند</button>'))
    +'</td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function loadCredits(){
  if(!ST.party){ paint(); return }
  if(ST.busy)return; ST.busy=1;
  var pname=String(ST.partyName||'');
  /* v856: الفشل مايتحولش لقايمة فاضية — بيتسجل ويظهر باسم الدالة */
  var FAIL={credits:'',vouchers:''};
  var p1=SB.rpc('rpc_open_credits',{p_party_type:ST.type,p_party_id:ST.party,p_limit:100})
          .catch(function(e){ FAIL.credits=(window.__normErr?window.__normErr(e):errText(e)); try{window.__errClaim&&window.__errClaim('rpc_open_credits',e)}catch(_){} console.warn('[v734] open_credits',FAIL.credits); return []; });
  var p2=SB.rpc('rpc_payment_vouchers_list',{p_type:(ST.type==='customer'?'receipt':'payment'),p_from:null,p_to:null,p_search:(pname||null),p_page:1,p_size:200})
          .catch(function(e){ FAIL.vouchers=(window.__normErr?window.__normErr(e):errText(e)); try{window.__errClaim&&window.__errClaim('rpc_payment_vouchers_list',e)}catch(_){} console.warn('[v734] vouchers_list',FAIL.vouchers); return null; });
  Promise.all([p1,p2]).then(function(res){
   if(!res){ ST.busy=0; return } /* v1040 */
   ST.busy=0;
   var cred=rowsOf(res[0])||[];
   var allV=res[1]?((res[1].vouchers||res[1].rows||res[1].data)||[]):null;
   var byId={},out=[];
   cred.forEach(function(x){
    var id=String(x.voucher_id /* عقد مختلط — الاحتياطى مقصود */ ||x.voucherId||x.id||''); if(!id)return;
    byId[id]={alloc:x.allocated,avail:x.available,src:x};
   });
   function push(o){
    for(var i=0;i<out.length;i++){ if(out[i].voucher_id===o.voucher_id)return }
    out.push(o);
   }
   if(allV&&allV.length){
    allV.forEach(function(v){
     var id=String(v.id||''); if(!id)return;
     var nm=String(v.partyName /* عقد مختلط — الاحتياطى مقصود */ ||v.party_name||'');
     if(pname&&nm&&nm!==pname)return;
     var c=byId[id];
     var av=c?(c.avail!=null?Number(c.avail):(Number(v.amount||0)-Number(c.alloc||0))):0;
     var al=c?(c.alloc!=null?Number(c.alloc):(Number(v.amount||0)-av)):Number(v.amount||0);
     var st=String(v.status||'');
     push({voucher_id:id,voucher_no:v.voucherNo /* عقد مختلط — الاحتياطى مقصود */ ||v.voucher_no,entry_date:v.entryDate /* عقد مختلط — الاحتياطى مقصود */ ||v.entry_date,
           party_name:nm,notes:v.notes,amount:v.amount,allocated:al,available:av,status:st,
           voided:(st==='voided'||!!v.voidedAt||!!v.voided_at)});
    });
   }
   cred.forEach(function(x){
    var id=String(x.voucher_id /* عقد مختلط — الاحتياطى مقصود */ ||x.voucherId||x.id||'');
    if(!id)return;
    var av=n(x.available!=null?x.available:(n(x.amount)-n(x.allocated)));
    push({voucher_id:id,voucher_no:x.voucher_no /* عقد مختلط — الاحتياطى مقصود */ ||x.voucherNo,entry_date:x.entry_date /* عقد مختلط — الاحتياطى مقصود */ ||x.entryDate,
          party_name:x.party_name /* عقد مختلط — الاحتياطى مقصود */ ||x.partyName,notes:x.notes,amount:x.amount,allocated:x.allocated,available:av,
          status:String(x.status||''),voided:(String(x.status||'')==='voided')});
   });
   out.sort(function(a,b){ return String(b.entry_date||'').localeCompare(String(a.entry_date||'')) });
   ST.rows=out;
   ST.fail='';
   if(FAIL.vouchers)ST.fail+='تعذّر تحميل سندات الدفع (rpc_payment_vouchers_list): '+FAIL.vouchers;
   if(FAIL.credits)ST.fail+=(ST.fail?' · ':'')+'تعذّر تحميل الأرصدة المفتوحة (rpc_open_credits): '+FAIL.credits;
   if(ST.fail)ST.fail='القايمة ناقصة — مش «مفيش سندات». '+ST.fail;
   paint();
   if(ST.fail)say(ST.fail.slice(0,160));
  }).catch(function(e){ ST.busy=0; ST.rows=[]; var m=errText(e); console.warn('[v734] credits',m); say('تعذّر تحميل السندات: '+m); paint(); });
 }
 function allocModal(vid){
  if(ST.type!=='customer'){ say('تخصيص سندات الموردين بيتعمل من شاشة فاتورة المشتريات (زرار دفع المورد)'); return }
  var rec=null; (ST.rows||[]).forEach(function(x){ if(String(x.voucher_id /* عقد مختلط — الاحتياطى مقصود */ ||x.voucherId||x.id||'')===String(vid))rec=x });
  var avail=n(rec&&(rec.available!=null?rec.available:(n(rec.amount)-n(rec.allocated))));
  SB.rpc('rpc_invoices_list',{p_search:null,p_status:null,p_from:null,p_to:null,p_only_open:true,p_page:1,p_size:200}).then(function(r){
   var invs=rowsOf(r).filter(function(x){return String(x.customer_id||'')===String(ST.party)});
   if(!invs.length){ say('مفيش فواتير مفتوحة للعميل ده'); return }
   var h='<p class="mut">السند '+esc(String(rec&&(rec.voucher_no /* عقد مختلط — الاحتياطى مقصود */ ||rec.voucherNo)||''))+' · المتاح '+money(avail)+'</p>'
    +'<div class="tw" style="overflow-x:auto"><table style="width:100%"><thead><tr><th>الفاتورة</th><th>التاريخ</th><th>الصافي</th><th>الضريبة</th><th>الإجمالي</th><th>المدفوع</th><th>المتبقي</th><th>المبلغ المخصص</th></tr></thead><tbody>';
   invs.forEach(function(x,i){
    var rem=n(x.net_remaining!=null?x.net_remaining:x.remaining);
    var def=Math.min(avail,rem);
    h+='<tr><td dir="ltr">'+esc(String(x.invoice_number||''))+'</td><td dir="ltr">'+esc(ds(x.invoice_date))+'</td>'
     +'<td dir="ltr">'+money(x.total)+'</td><td dir="ltr">'+money(x.paid)+'</td><td dir="ltr">'+money(rem)+'</td>'
     +'<td><input class="ctl" type="number" step="any" min="0" data-inv="'+esc(String(x.id||''))+'" data-rem="'+rem+'" value="'+(i===0?String(def):'0')+'" style="max-width:120px"></td></tr>';
   });
   h+='</tbody></table></div><div class="mut" style="font-size:12px;margin-top:8px">الزيادة عن المتبقي بتتحول رصيد دائن للعميل، مش خطأ.</div>';
   var EL=[];
   window.modal('تخصيص سند '+String(rec&&(rec.voucher_no /* عقد مختلط — الاحتياطى مقصود */ ||rec.voucherNo)||''),h,'تخصيص',function(){
    var lines=[];
    EL.forEach(function(el){
     var amt=Number(String(el.value||'').replace(/,/g,''));
     if(isFinite(amt)&&amt>0)lines.push({invoice_id:String(el.getAttribute('data-inv')),amount:amt});
    });
    if(!lines.length){ say('اكتب مبلغ أكبر من صفر في فاتورة واحدة على الأقل'); return }
    var total=lines.reduce(function(a,b){return a+b.amount},0);
    if(total>avail+0.009){ say('مجموع التخصيص ('+money(total)+') أكبر من المتاح في السند ('+money(avail)+')'); return }
    var args={p_voucher_id:String(vid),p_lines:lines};
    console.log('[v698] rpc_voucher_allocate · '+JSON.stringify(args));
    SB.rpc('rpc_voucher_allocate',args).then(function(r){
     var o=Array.isArray(r)?r[0]:(r||{});
     if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
     var al=(o&&o.allocated)||[];
     var msg=al.map(function(a){return String(a.invoiceNumber||'')+': '+money(a.applied)}).join(' · ');
     say('اتخصص '+money(total)+(msg?(' — '+msg):'')+(o&&o.availableAfter!=null?(' · المتاح بعد التخصيص '+money(o.availableAfter)):''));
     loadCredits();
    }).catch(function(e){ var m=errText(e); console.warn('[v698] allocate',m); say('مقدرناش نخصص: '+m) });
   });
   setTimeout(function(){ EL=Array.prototype.slice.call(document.querySelectorAll('.over [data-inv]')) },0);
  }).catch(function(e){ var m=errText(e); console.warn('[v698] invoices',m); say('تعذّر تحميل الفواتير: '+m) });
 }
 function voidModal(vid){
  /* v1510: الإلغاء بقى على rpc_void_receipt_voucher / rpc_void_payment_voucher حسب نوع الطرف.
     rpc_void_payment القديمة اتسابت على القاعدة ومش بتتنادى من هنا — الجديدة بترجّع رقم قيد العكس. */
  var rec=null; (ST.rows||[]).forEach(function(x){ if(String(x.voucher_id /* عقد مختلط — الاحتياطى مقصود */ ||x.voucherId||x.id||'')===String(vid))rec=x });
  if(!rec)return;
  var kind=(ST.type==='customer')?'receipt_voucher':'payment_voucher';
  var no=String(rec.voucher_no /* عقد مختلط — الاحتياطى مقصود */ ||rec.voucherNo||'');
  if(!window.__void1510){ say('أداة الإلغاء لسه مالحقتش تحمّل — جرّب تانى'); return }
  window.__void1510.open({kind:kind,id:String(vid),no:no,onDone:function(res){
   rec.status='voided'; rec.voided=true;
   rec.voidReason=String((res&&res.void_reason)||'');
   rec.reversalNo=String((res&&res.reversal_number)||'');
   paint();
   say('اتلغى '+(kind==='receipt_voucher'?'سند القبض':'سند الصرف')+' '+(no||'')+((res&&res.reversal_number)?(' · قيد العكس '+res.reversal_number):''));
  }});
 }
 function wire(){
  var t=document.getElementById('v698type');
  if(t&&!t.__w698){ t.__w698=1; t.value=ST.type; t.addEventListener('change',function(){
   ST.type=t.value||'customer'; ST.party=''; ST.rows=null; paint(); loadParties();
  }) }
  var p=document.getElementById('v698party');
  if(p&&!p.__w698){ p.__w698=1; p.addEventListener('change',function(){
   ST.party=String(p.value||'');
   var _po=p.options[p.selectedIndex]; ST.partyName=_po?String(_po.textContent||'').trim():'';
   ST.rows=null; paint(); loadCredits();
  }) }
  var r=document.getElementById('v698rel');
  if(r&&!r.__w698){ r.__w698=1; r.addEventListener('click',function(){ loadParties(); loadCredits(); }) }
 }
 function enter(){
  if(route()!=='payment-recon')return;
  var s=document.getElementById('screen'); if(!s)return;
  if(!document.getElementById('v698body'))s.innerHTML=shell();
  wire();
  if(!ST.parties)loadParties();
  paint();
  if(ST.party&&!ST.rows)loadCredits();
 }
 document.addEventListener('click',function(e){
  if(route()!=='payment-recon')return;
  var t=e.target; if(!t||!t.closest)return;
  var a=t.closest('[data-v698alloc]');
  if(a){ e.preventDefault(); e.stopPropagation(); allocModal(a.getAttribute('data-v698alloc')); return }
  var v=t.closest('[data-v698void]');
  if(v){ e.preventDefault(); e.stopPropagation(); voidModal(v.getAttribute('data-v698void')); return }
 },true);
 try{
  /* v797: شاشة تحليلات منجز — الأرقام من القاعدة، والتوصية نص من الـAI */
 var AI_CARDS=[
  {k:'trend', t:'توقع المبيعات', fn:'rpc_ai_sales_trend', args:{p_months:6}},
  {k:'slow', t:'منتجات راكدة', fn:'rpc_ai_slow_moving', args:{p_days:60,p_limit:20}},
  {k:'behavior', t:'سلوك العملاء', fn:'rpc_ai_customer_behavior', args:{p_limit:20}},
  {k:'offers', t:'عروض وخصومات', fn:'rpc_ai_offer_suggestions', args:{p_limit:20}}
 ];
 window.aiAnalyticsHtml=function(){
  var h='<div class="phead"><div class="ptitle"><h2>تحليلات منجز</h2><small>الأرقام من القاعدة · التوصية نص من الـAI</small></div></div>';
  AI_CARDS.forEach(function(c){
   h+='<div class="card sec" style="margin-bottom:12px"><div class="phead"><div><b>'+c.t+'</b> <span class="mut" style="font-size:11px">'+c.fn+'</span></div>'+
      '<div class="acts"><button class="b g" type="button" data-aiask="'+c.k+'">اطلب توصية</button></div></div>'+
      '<div id="ai-'+c.k+'" class="mut" style="margin-top:8px">بيتم التحميل…</div>'+
      '<div id="aiadv-'+c.k+'" class="note" style="margin-top:8px;display:none"></div></div>';
  });
  return h;
 };
 window.__aiRender=function(k,st){
  try{
   var host=document.getElementById('ai-'+k); if(!host)return;
   if(!st){ host.innerHTML='<div class="mut">بيتم التحميل…</div>'; return; }
   if(st.loading){ host.innerHTML='<div class="mut">بيتم التحميل…</div>'; return; }
   if(st.err){ host.innerHTML='<div class="mut">'+String(st.err)+'</div><div style="margin-top:6px"><button class="b" type="button" data-airetry="'+k+'">إعادة المحاولة</button></div>'; return; }
   var rows=(st.rows&&st.rows.length)?st.rows:null;
   var note=st.note?String(st.note):'';
   if(!rows){ host.innerHTML='<div class="mut">'+(note||'مفيش بيانات كافية')+'</div>'; return; }
   var first=rows[0];
   var keys=(first&&typeof first==='object')?Object.keys(first).slice(0,5):[];
   var h='';
   if(keys.length){
    h+='<div class="tw"><table class="tbl" style="min-width:520px"><thead><tr>'+keys.map(function(x){return '<th>'+String(x)+'</th>'}).join('')+'</tr></thead><tbody>';
    rows.slice(0,20).forEach(function(row){
     h+='<tr>'+keys.map(function(x){ var v=(row&&typeof row==='object')?row[x]:null; return '<td dir="ltr">'+String(v==null?'—':v)+'</td>'; }).join('')+'</tr>';
    });
    h+='</tbody></table></div>';
   }
   if(note) h+='<div class="mut" style="font-size:12px;margin-top:6px">'+note+'</div>';
   host.innerHTML=h||'<div class="mut">'+(note||'مفيش بيانات كافية')+'</div>';
   host.__rows=rows;
  }catch(e){ try{ window.__rpcErr&&window.__rpcErr('رسم كارت تحليلات',e); }catch(_){} }
 };
 window.__aiPaintAll=function(){
  AI_CARDS.forEach(function(c){ try{ window.__aiRender(c.k,window.__aiCache&&window.__aiCache[c.k]); }catch(e){} });
 };
 window.__aiReady=function(){
  try{ var ss=window.SB&&SB.session?SB.session():null; return !!(ss&&(ss.access_token||ss.user)); }catch(e){ return false; }
 };
 window.aiFill=function(){
  try{
   if(typeof ROUTE!=='undefined'&&ROUTE!=='ai-analytics')return;
   window.__aiWait=window.__aiWait||0;
   if(!window.__aiReady()){
    if(window.__aiWait<12){ window.__aiWait++; setTimeout(function(){ try{window.aiFill&&window.aiFill()}catch(e){} },600); }
    else { AI_CARDS.forEach(function(c){ window.__aiRender(c.k,{rows:[],note:'',err:'الجلسة مش جاهزة — سجّل الدخول تانى وجرّب.'}); }); }
    return;
   }
   window.__aiWait=0;
   if(!window.__aiObs){ var t0=document.getElementById('screen'); if(t0&&window.MutationObserver){ window.__aiObs=1;
     new MutationObserver(function(){ try{ if(typeof ROUTE!=='undefined'&&ROUTE==='ai-analytics'){ window.__aiPaintAll&&window.__aiPaintAll(); } }catch(e){} }).observe(t0,{childList:true,subtree:false});
   } }
   window.__aiCache=window.__aiCache||{}; window.__aiFetched=window.__aiFetched||{};
   AI_CARDS.forEach(function(c){
    if(!document.getElementById('ai-'+c.k))return;
    if(window.__aiCache[c.k]&&!window.__aiCache[c.k].loading){ window.__aiRender(c.k,window.__aiCache[c.k]); return; }
    if(window.__aiFetched[c.k])return;
    window.__aiFetched[c.k]=1;
    window.__aiCache[c.k]={loading:true};
    window.__aiRender(c.k,{loading:true});
    var done=false;
    var __settled=false;
    var __guard=setTimeout(function(){ if(__settled)return; __settled=true; try{ window.__rpcErr&&window.__rpcErr('تحليل '+c.t+' (لم يرد فى ٣ ث)',new Error('rpc promise did not settle in 3s')); }catch(_){} window.__aiCache[c.k]={rows:[],note:'',err:'مفيش رد من القاعدة خلال ٣ ثوانى — اضغط «إعادة المحاولة».'}; window.__aiRender(c.k,window.__aiCache[c.k]); },3000);
    Promise.resolve().then(function(){ return SB.rpc(c.fn,c.args); }).then(function(r){
     clearTimeout(__guard); __settled=true;
     if(done)return; done=true;
     if(r&&r.error){ var em=String((r.error&&(r.error.message||r.error.details))||r.error||'');
      try{ window.__rpcErr&&window.__rpcErr('تحليل '+c.t,r.error); }catch(_){}
      window.__aiCache[c.k]={rows:[],note:'',err:(/does not exist|schema cache|PGRST202/i.test(em)?'دالة التحليل لسه مش متاحة — الأرقام هتظهر أول ما تتضاف.':'مفيش رد من القاعدة — جرّب تانى.')};
      window.__aiRender(c.k,window.__aiCache[c.k]); return; }
     if(r&&r.ok===false){ var om=String(r.message||r.hint||r.error_description||'');
      try{ window.__rpcErr&&window.__rpcErr('تحليل '+c.t,r); }catch(_){}
      window.__aiCache[c.k]={rows:[],note:'',err:(om?('القاعدة رفضت الطلب: '+om):'القاعدة رفضت الطلب — جرّب تانى.')};
      window.__aiRender(c.k,window.__aiCache[c.k]); return; }
     var hasData=!!(r&&Object.prototype.hasOwnProperty.call(r,'data'));
     var d=hasData?r.data:r;
     if(d==null){ window.__aiCache[c.k]={rows:[],note:'',err:'مفيش رد من القاعدة — الرد رجع فاضى. جرّب تانى.'}; window.__aiRender(c.k,window.__aiCache[c.k]); return; }
     var rows=(d&&Array.isArray(d.rows))?d.rows:(Array.isArray(d)?d:[]);
     var note=(d&&d.note)?String(d.note):'';
     window.__aiCache[c.k]={rows:rows,note:note};
     window.__aiRender(c.k,window.__aiCache[c.k]);
    }).catch(function(e){
     if(done)return; done=true; __settled=true; clearTimeout(__guard);
     try{ window.__rpcErr&&window.__rpcErr('تحليل '+c.t,e); }catch(_){}
     var m=String((e&&(e.message||e.details))||e||'');
     var msg=/does not exist|schema cache|PGRST202/i.test(m)?'دالة التحليل لسه مش متاحة — الأرقام هتظهر أول ما تتضاف.':((window.__failText&&window.__failText(e))||'تعذّر التحميل');
     window.__aiCache[c.k]={rows:[],note:'',err:msg};
     window.__aiRender(c.k,window.__aiCache[c.k]);
    });
   });
  }catch(e){ try{ window.__rpcErr&&window.__rpcErr('aiFill',e); }catch(_){} }
 };
  (function(){
   if(!window.__aiAskHooked){
    window.__aiAskHooked=1;
    document.addEventListener('click',function(ev){
     var t=ev.target; if(!t||!t.closest)return;
     var rb=t.closest('[data-airetry]');
     if(rb){ ev.preventDefault(); ev.stopPropagation();
      var rk=rb.getAttribute('data-airetry');
      try{ delete window.__aiCache[rk]; delete window.__aiFetched[rk]; }catch(_){}
      var rh=document.getElementById('ai-'+rk); if(rh){ rh.innerHTML='<div class="mut">بيتم التحميل…</div>'; delete rh.__rows; }
      try{ window.aiFill&&window.aiFill(); }catch(_){}
      return; }
     var b=t.closest('[data-aiask]'); if(!b)return;
     ev.preventDefault(); ev.stopPropagation();
     var k=b.getAttribute('data-aiask');
     var card=AI_CARDS.filter(function(x){return x.k===k})[0]||{};
     var host=document.getElementById('ai-'+k);
     var adv=document.getElementById('aiadv-'+k);
     var rows=(host&&host.__rows)||[];
     if(adv){ adv.style.display=''; adv.textContent='بيتم طلب التوصية…'; }
     window.askMunjiz('اكتب توصية قصيرة (٣ نقاط كحد أقصى) بناءً على بيانات «'+card.t+'» اللى فى السياق. ممنوع تكتب أى رقم من عندك.', {analysis:card.fn,rows:rows.slice(0,20)})
      .then(function(r){ if(adv)adv.textContent='التوصية: '+String(r&&r.answer||''); })
      .catch(function(e){
       if(adv)adv.textContent=(e&&e.code==='NOT_WIRED')?'التوصيات مستنية دالة النداء على السيرفر — التحليلات فوق شغالة.':('التوصية مش متاحة: '+String((e&&e.message)||e));
      });
    },true);
   }
  })();
 if(typeof PAGES==='object'){
  PAGES['ai-analytics']={t:'تحليلات منجز',sec:'الإدارة',html:aiAnalyticsHtml};
  try{ /* v1483: addNav مش موجودة — النداء اتشال، محتاج ميزة */ }catch(e){}
 }
 if(typeof PAGES==='object'){ PAGES['payment-recon']={t:'تسوية المدفوعات',sec:'المالية',up:'bank-accounts',html:function(){return shell()}}; }
 }catch(e){ console.warn('[v698] register',e) }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v698recon){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(String(r||'')==='payment-recon'){ window.__later(enter,0); window.__later(enter,400) }
   return ret;
  };
  try{_o.__v698recon=1}catch(e){console.warn('[v698] flag',e)}
 }
})();

;

/* v699: تحكم عام في كل جداول #screen — خط · كثافة · عرض عمود بالسحب · إخفاء/إظهار · ترتيب · إرجاع الافتراضي · حفظ لكل شاشة */
(function(){
 if(window.__v699)return; window.__v699=1;
 var EXCLUDE=['chart-of-accounts']; /* شرط سيف القديم: شجرة الحسابات من غير إضافات */
 var PREFIX='erp_tbl_v1:';
 var DENS={relaxed:'مريح',normal:'عادي',compact:'مضغوط'};
 var FS=[10,11,12,13,14];

 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v699]',m)}catch(e){console.warn('[v699] toast',e)}}
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function store(){try{return JSON.parse(localStorage.getItem(PREFIX+route())||'{}')||{}}catch(e){return {}}}
 function put(all){try{localStorage.setItem(PREFIX+route(),JSON.stringify(all))}catch(e){console.warn('[v699] save',e); say('مقدرناش نحفظ إعدادات الجدول')}}
 function cfgOf(idx){var m=store();return m['t'+idx]||null}
 function setCfg(idx,cfg){var m=store();m['t'+idx]=cfg;put(m)}

 function styleOnce(){
  if(document.getElementById('v699css'))return;
  var st=document.createElement('style'); st.id='v699css';
  st.textContent='table.v699n td,table.v699n th{padding:8px 10px}'
   +'table.v699c td,table.v699c th{padding:3px 8px;line-height:1.25}'
   +'table.v699r td,table.v699r th{padding:14px 12px}'
   +'th.v699h-pos{position:relative}'
   +'.v699h{position:absolute;top:0;bottom:0;width:7px;cursor:col-resize;z-index:3}'
   +'#v699btn{display:inline-flex;align-items:center;gap:6px}'
   +'#v699panel{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10050;display:flex;align-items:flex-start;justify-content:center;padding-top:6vh}'
   +'#v699panel .box{background:var(--card);border:1px solid var(--line);border-radius:14px;width:min(560px,94vw);max-height:82vh;overflow:auto;padding:16px;direction:rtl}'
   +'#v699panel .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0}'
   +'#v699panel .colrow{display:flex;gap:8px;align-items:center;padding:5px 6px;border-bottom:1px solid var(--line)}'
   +'#v699panel .colrow:last-child{border-bottom:0}';
  document.head.appendChild(st);
 }

 function screenTables(){
  var s=document.getElementById('screen'); if(!s)return [];
  return [].slice.call(s.querySelectorAll('table')).filter(function(t){return t.querySelector('thead')||t.rows.length>1});
 }
 function headCells(t){var h=t.querySelector('thead tr');return h?[].slice.call(h.children):[]}
 function colLabel(t,i){var c=headCells(t)[i];if(!c)return 'عمود '+(i+1);var tx=String(c.textContent||'').replace(/\s+/g,' ').trim();return tx||('عمود '+(i+1))}
 function sig(t,cfg){
  var n=headCells(t).length, r=t.rows.length;
  return n+'x'+r+'|'+JSON.stringify(cfg||{});
 }
 function applyOne(t,cfg){
  cfg=cfg||{};
  t.style.fontSize=(cfg.fs||12)+'px';
  t.classList.remove('v699c','v699n','v699r');
  t.classList.add(cfg.dens==='compact'?'v699c':(cfg.dens==='relaxed'?'v699r':'v699n'));
  var n=headCells(t).length; if(!n)return;
  var order=(cfg.order&&cfg.order.length===n)?cfg.order:null;
  if(order){
   [].slice.call(t.rows).forEach(function(tr){
    var cs=[].slice.call(tr.children);
    if(cs.length!==n)return;
    var frag=document.createDocumentFragment();
    order.forEach(function(oi){ if(cs[oi])frag.appendChild(cs[oi]) });
    tr.appendChild(frag);
   });
  }
  var eff=order||headCells(t).map(function(_,i){return i});
  var hidden=cfg.hidden||[], widths=cfg.w||[];
  var anyW=false;
  [].slice.call(t.rows).forEach(function(tr){
   var cs=[].slice.call(tr.children);
   if(cs.length!==n)return;
   cs.forEach(function(c,pos){
    var orig=eff[pos];
    c.style.display=(hidden.indexOf(orig)>=0)?'none':'';
    var w=widths[orig];
    if(w){ anyW=true; c.style.width=w+'px'; c.style.minWidth=w+'px'; c.style.maxWidth=w+'px' }
    else { c.style.width=''; c.style.minWidth=''; c.style.maxWidth='' }
   });
  });
  t.style.tableLayout=anyW?'fixed':'';
  var ths=headCells(t);
  var rtl=true; try{rtl=getComputedStyle(t).direction==='rtl'}catch(e){try{window.__swallow&&window.__swallow('L30231',e)}catch(_){}}
  ths.forEach(function(th,pos){
   if(th.querySelector('.v699h'))return;
   if(pos===ths.length-1)return;
   th.classList.add('v699h-pos');
   var h=document.createElement('div');
   h.className='v699h';
   h.style.cssText=rtl?'left:-3px;':'right:-3px;';
   h.addEventListener('mousedown',function(ev){
    ev.preventDefault(); ev.stopPropagation();
    var startX=ev.clientX, startW=th.getBoundingClientRect().width, orig=eff[pos];
    var host=t.parentElement||t;
    var maxW=Math.max(60,host.clientWidth-20), inv=rtl?-1:1;
    function mv(e){
     var w=Math.max(40,Math.min(maxW,startW+(e.clientX-startX)*inv));
     th.style.width=Math.round(w)+'px'; th.style.minWidth=Math.round(w)+'px'; th.style.maxWidth=Math.round(w)+'px';
     t.style.tableLayout='fixed';
    }
    function up(){
     document.removeEventListener('mousemove',mv,true); document.removeEventListener('mouseup',up,true);
     document.body.style.cursor='';
     var c=cfgOf(t.__v699idx)||{}; c.w=c.w||[];
     c.w[orig]=Math.round(th.getBoundingClientRect().width);
     setCfg(t.__v699idx,c); t.setAttribute('data-v699',sig(t,c));
     say('اتحفظ عرض العمود');
    }
    document.addEventListener('mousemove',mv,true);
    document.addEventListener('mouseup',up,true);
    document.body.style.cursor='col-resize';
   },true);
   th.appendChild(h);
  });
 }
 function applyAll(){
  if(EXCLUDE.indexOf(route())>=0)return;
  styleOnce();
  var ts=screenTables();
  ts.forEach(function(t,i){
   t.__v699idx=i;
   var cfg=cfgOf(i);
   var s=sig(t,cfg);
   if(t.getAttribute('data-v699')===s)return;
   try{ applyOne(t,cfg) }catch(e){ console.warn('[v699] apply',e) }
   t.setAttribute('data-v699',sig(t,cfg));
  });
 }

 /* ---------- لوحة التحكم ---------- */
 function panel(idx){
  if(EXCLUDE.indexOf(route())>=0){ say('شجرة الحسابات مستثناة من إعدادات الجداول (شرط سيف)'); return }
  var old=document.getElementById('v699panel'); if(old)old.remove();
  var ts=screenTables();
  if(!ts.length){ say('مفيش جدول في الشاشة دي'); return }
  if(idx==null)idx=0;
  var t=ts[idx]||ts[0]; idx=ts.indexOf(t);
  var cfg=cfgOf(idx)||{};
  var n=headCells(t).length;
  var order=(cfg.order&&cfg.order.length===n)?cfg.order:headCells(t).map(function(_,i){return i});
  var hidden=cfg.hidden||[];
  var p=document.createElement('div'); p.id='v699panel';
  var box=document.createElement('div'); box.className='box';
  var h='<div style="display:flex;justify-content:space-between;align-items:center;gap:10px">'
   +'<b style="font-size:15px">إعدادات الجدول</b>'
   +'<button class="b sq g" type="button" id="v699x">×</button></div>';
  if(ts.length>1){
   h+='<div class="row"><label style="font-size:12.5px">الجدول:</label><select class="ctl" id="v699pick" style="max-width:280px">'
    +ts.map(function(x,i){return '<option value="'+i+'"'+(i===idx?' selected':'')+'>جدول '+(i+1)+' ('+headCells(x).length+' عمود · '+(x.rows.length-1)+' صف)</option>'}).join('')
    +'</select></div>';
  }
  h+='<div class="row"><span style="font-size:12.5px;min-width:64px">حجم الخط</span>'
   +FS.map(function(f){return '<button class="b '+(Number(cfg.fs||12)===f?'p':'g')+'" type="button" data-fs="'+f+'" style="font-size:12px;padding:2px 10px">'+f+'</button>'}).join('')
   +'</div>';
  h+='<div class="row"><span style="font-size:12.5px;min-width:64px">كثافة الصف</span>'
   +Object.keys(DENS).map(function(k){return '<button class="b '+((cfg.dens||'normal')===k?'p':'g')+'" type="button" data-dens="'+k+'" style="font-size:12px;padding:2px 10px">'+DENS[k]+'</button>'}).join('')
   +'</div>';
  h+='<div class="row" style="margin-top:12px"><b style="font-size:12.5px">الأعمدة</b><span class="mut" style="font-size:11.5px">(الشيل بيتخفي · الأسهم بترتب)</span></div>';
  h+='<div id="v699cols">';
  order.forEach(function(orig,pos){
   h+='<div class="colrow" data-orig="'+orig+'">'
    +'<input type="checkbox" data-show="'+orig+'" '+(hidden.indexOf(orig)>=0?'':'checked')+'>'
    +'<span style="flex:1;font-size:12.5px">'+esc(colLabel(t,orig))+'</span>'
    +'<button class="b sq g" type="button" data-up="'+pos+'" style="font-size:11px;padding:1px 7px"'+(pos===0?' disabled':'')+'>▲</button>'
    +'<button class="b sq g" type="button" data-down="'+pos+'" style="font-size:11px;padding:1px 7px"'+(pos===order.length-1?' disabled':'')+'>▼</button>'
    +'</div>';
  });
  h+='</div>';
  h+='<div class="row" style="justify-content:space-between;margin-top:14px">'
   +'<button class="b g" type="button" id="v699reset">إرجاع الافتراضي</button>'
   +'<button class="b p" type="button" id="v699done">تم</button></div>'
   +'<div class="mut" style="font-size:11.5px;margin-top:6px">الإعدادات بتتحفظ للشاشة دي بس وبتفضل بعد إعادة التحميل.</div>';
  box.innerHTML=h;
  p.appendChild(box); document.body.appendChild(p);
  function close(){ p.remove() }
  p.addEventListener('click',function(e){ if(e.target===p)close() });
  box.querySelector('#v699x').onclick=close;
  box.querySelector('#v699done').onclick=close;
  var pick=box.querySelector('#v699pick');
  if(pick)pick.onchange=function(){ panel(Number(pick.value)) };
  box.querySelectorAll('[data-fs]').forEach(function(b){
   b.onclick=function(){ var c=cfgOf(idx)||{}; c.fs=Number(b.getAttribute('data-fs')); setCfg(idx,c); applyAll(); panel(idx) };
  });
  box.querySelectorAll('[data-dens]').forEach(function(b){
   b.onclick=function(){ var c=cfgOf(idx)||{}; c.dens=b.getAttribute('data-dens'); setCfg(idx,c); applyAll(); panel(idx) };
  });
  box.querySelectorAll('[data-show]').forEach(function(cb){
   cb.onchange=function(){
    var c=cfgOf(idx)||{}; c.hidden=c.hidden||[];
    var o=Number(cb.getAttribute('data-show'));
    var at=c.hidden.indexOf(o);
    if(cb.checked){ if(at>=0)c.hidden.splice(at,1) } else if(at<0)c.hidden.push(o);
    setCfg(idx,c); applyAll();
   };
  });
  box.querySelectorAll('[data-up],[data-down]').forEach(function(b){
   b.onclick=function(){
    var c=cfgOf(idx)||{};
    var nn=headCells(t).length;
    var ord=(c.order&&c.order.length===nn)?c.order.slice():headCells(t).map(function(_,i){return i});
    var pos=b.hasAttribute('data-up')?Number(b.getAttribute('data-up')):Number(b.getAttribute('data-down'));
    var dir=b.hasAttribute('data-up')?-1:1;
    var to=pos+dir; if(to<0||to>=ord.length)return;
    var tmp=ord[pos]; ord[pos]=ord[to]; ord[to]=tmp;
    c.order=ord; setCfg(idx,c); applyAll(); panel(idx);
   };
  });
  box.querySelector('#v699reset').onclick=function(){
   var m=store(); delete m['t'+idx]; put(m);
   var tt=screenTables()[idx];
   if(tt){
    tt.removeAttribute('data-v699');
    tt.style.fontSize=''; tt.style.tableLayout='';
    [].slice.call(tt.rows).forEach(function(tr){ [].slice.call(tr.children).forEach(function(c){ c.style.display=''; c.style.width=''; c.style.minWidth=''; c.style.maxWidth='' }) });
   }
   applyAll(); panel(idx); say('رجع للافتراضي');
  };
 }

 function headerBtn(){
  /* v859: سيف طلب شيل زرار «إعدادات الجداول» (▦) — اللوحة نفسها لسه موجودة ومنادى عليها من الكود */
  return;
  if(document.getElementById('v699btn'))return;
  var hdr=document.querySelector('header'); if(!hdr)return;
  var b=document.createElement('button');
  b.className='ico'; b.id='v699btn'; b.type='button'; b.title='إعدادات الجداول';
  b.innerHTML='<span style="font-size:15px">▦</span>';
  b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); panel(0) },true);
  var ai=hdr.querySelector('.field.ai');
  if(ai&&ai.parentNode)ai.parentNode.insertBefore(b,ai.nextSibling); else hdr.appendChild(b);
 }

 var pend=null;
 function sched(){ if(pend)return; pend=setTimeout(function(){ pend=null; try{headerBtn();applyAll()}catch(e){console.warn('[v699]',e)} },160) }
 var sc=document.getElementById('screen');
 if(sc){ try{new MutationObserver(sched).observe(sc,{childList:true,subtree:true})}catch(e){console.warn('[v699] observer',e)} }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v699o){
  window.openRoute=function(){ var r=_o.apply(this,arguments); setTimeout(sched,120); setTimeout(sched,600); setTimeout(sched,1400); return r };
  try{_o.__v699o=1}catch(e){try{window.__swallow&&window.__swallow('L30386',e)}catch(_){}}
 }
 headerBtn();
 setTimeout(headerBtn,800);
 setTimeout(sched,600);
 document.addEventListener('click',function(){ try{ headerBtn(); sched() }catch(e){try{window.__swallow&&window.__swallow('L30391',e)}catch(_){}} },true);
})();

;

/* v701: مودال «فاتورة جديدة» — المودال بيتبني الأول خالص، والتحميل بعده، وكل خطأ بيقول سببه جوه المودال */
(function(){
 if(window.__v701)return; window.__v701=1;
 var NA='لم يُسجَّل';
 var UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v701]',m)}catch(e){console.warn('[v701] toast',e)}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[])}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function pad(n){return (n<10?'0':'')+n}
 function todayISO(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
 function plusISO(days){var d=new Date();d.setDate(d.getDate()+days);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
 function money(v){return (v==null||v==='')?NA:Number(v).toFixed(2)}
 function pickUuid(r){
  if(!r)return {key:null,val:null};
  var cand=[];
  Object.keys(r).forEach(function(k){var v=r[k];if(typeof v==='string'&&UUID.test(v))cand.push(k)});
  if(!cand.length)return {key:null,val:null};
  var rank=function(k){k=String(k).toLowerCase();if(k.indexOf('variant')>=0)return 0;if(k.indexOf('product')>=0)return 1;if(k==='id')return 2;return 3};
  cand.sort(function(a,b){return rank(a)-rank(b)});
  return {key:cand[0],val:r[cand[0]]};
 }
 var ITEMS=[];

 function lineRow(){
  var tr=document.createElement('tr');
  tr.innerHTML='<td><select class="ctl" data-f-item><option value="">جاري التحميل…</option></select></td>'+
   '<td><input class="ctl" data-f-qty type="number" min="0" step="1" value="1" style="width:90px"></td>'+
   '<td><input class="ctl" data-f-price type="number" min="0" step="0.01" placeholder="0.00" style="width:110px"></td>'+
   '<td><input class="ctl" data-f-disc type="number" min="0" step="0.01" value="0" style="width:90px"></td>'+
   '<td data-f-line style="font-weight:600">0.00</td>'+
   '<td><button class="b sq g" data-f-del type="button" aria-label="حذف السطر">✕</button></td>';
  return tr;
 }

 function open(cashPreset){
  var prev=document.getElementById('v701inv'); if(prev)prev.remove();
  var w=document.createElement('div');
  w.id='v701inv';
  w.setAttribute('data-layer-owner','pos-screen'); /* v1210: طبقة تخص شاشة البيع */
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:9999;overflow:auto;padding:24px 12px';
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(940px,96vw)">'+
   '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px">'+
    '<b style="font-size:16px" id="v701title">'+(cashPreset?'فاتورة نقدية جديدة':'فاتورة مبيعات جديدة')+'</b>'+
    '<button class="b" data-v701-close="1" type="button">إغلاق</button></div>'+
   '<div class="cols" style="--n:4;margin-bottom:10px">'+
    '<div class="field2"><label>العميل *</label><select class="ctl" id="v701cust"><option value="">جاري التحميل…</option></select></div>'+
    '<div class="field2"><label>تاريخ الفاتورة *</label><input class="ctl" id="v701date" type="date" value="'+todayISO()+'"></div>'+
    '<div class="field2"><label>تاريخ الاستحقاق</label><input class="ctl" id="v701due" type="date" value="'+plusISO(30)+'"></div>'+
    '<div class="field2"><label>ملاحظات</label><input class="ctl" id="v701notes" placeholder="اختياري"></div>'+
   '</div>'+
   '<div class="tw"><table style="width:100%"><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>خصم السطر</th><th>إجمالي السطر</th><th></th></tr></thead><tbody id="v701lines"></tbody></table></div>'+
   '<div class="acts" style="margin-top:10px"><button class="b g" id="v701add" type="button">+ سطر</button></div>'+
   '<div style="display:flex;gap:18px;margin-top:14px;font-size:13.5px">'+
    '<span>المجموع: <b id="v701sub">0.00</b></span><span>الخصم: <b id="v701disc">0.00</b></span><span>الصافي: <b id="v701net">0.00</b></span></div>'+
   '<div class="mut" style="font-size:12.5px">الضريبة بتتحسب فى الداتابيز وبتظهر بعد الحفظ</div>'+
   '<div style="margin-top:12px;border:1px solid var(--line,#e2e8f0);border-radius:10px;padding:10px 12px">'+
    '<label style="display:flex;align-items:center;gap:8px;font-size:13.5px"><input type="checkbox" id="v701cash" '+(cashPreset?'checked':'')+'> مدفوع الآن نقدًا — يتعمل معاها سند قبض على نفس الفاتورة</label>'+
    '<div id="v701cashfields" style="margin-top:10px;display:'+(cashPreset?'block':'none')+'">'+
     '<div class="field2" style="max-width:320px"><label>الخزنة اللي هتستلم النقدية *</label><select class="ctl" id="v701tre"><option value="">جاري التحميل…</option></select></div>'+
     '<div class="mut" style="font-size:12px;margin-top:4px">طريقة الدفع: نقدي</div>'+
    '</div></div>'+
   '<div class="mut" id="v701err" style="color:var(--red);min-height:18px;margin-top:10px;white-space:pre-line;font-size:13px"></div>'+
   '<div id="v701res"></div>'+
   '<div style="margin-top:10px;display:flex;gap:8px"><button class="b p" id="v701save" type="button">حفظ الفاتورة</button><button class="b" data-v701-close="1" type="button">إلغاء</button></div>'+
   '</div>';
  document.body.appendChild(w);

  var box=w.querySelector('#v701lines');
  var errEl=w.querySelector('#v701err');
  function note(m){var s=String(m==null?'':m);try{errEl.textContent=s}catch(e){console.warn('[v701] note',e)}if(s)console.warn('[v701]',s)}

  box.appendChild(lineRow());box.appendChild(lineRow());
  recalc();

  function recalc(){
   var sub=0,disc=0;
   [].slice.call(box.querySelectorAll('tr')).forEach(function(tr){
    var q=Number((tr.querySelector('[data-f-qty]')||{}).value||0)||0;
    var p=Number((tr.querySelector('[data-f-price]')||{}).value||0)||0;
    var d=Number((tr.querySelector('[data-f-disc]')||{}).value||0)||0;
    var line=q*p-d; if(line<0)line=0;
    var cell=tr.querySelector('[data-f-line]'); if(cell)cell.textContent=line.toFixed(2);
    sub+=q*p; disc+=d;
   });
   var s=w.querySelector('#v701sub'),dd=w.querySelector('#v701disc'),n=w.querySelector('#v701net');
   if(s)s.textContent=sub.toFixed(2); if(dd)dd.textContent=disc.toFixed(2); if(n)n.textContent=(sub-disc).toFixed(2);
  }
  function fillItemSelects(){
   [].slice.call(box.querySelectorAll('[data-f-item]')).forEach(function(sel){
    if(sel.getAttribute('data-filled')==='1')return;
    sel.setAttribute('data-filled','1');
    if(!ITEMS.length){sel.innerHTML='<option value="">مفيش أصناف مسجّلة، اعمل صنف الأول</option>';return;}
    sel.innerHTML='<option value="">اختر الصنف</option>'+ITEMS.map(function(x,i){
     var u=(x.variant_id&&UUID.test(String(x.variant_id)))?{key:'variant_id',val:x.variant_id}:pickUuid(x);
     var nm=(x.product_name||x.name||'')+(x.variant_name?('، '+x.variant_name):'');
     var code=x.variant_code||x.code||'';
     var pr=(x.sale_price!=null?x.sale_price:null);
     var av=(x.available_qty!=null&&isFinite(Number(x.available_qty)))?Number(x.available_qty):'';
     return '<option value="'+i+'" data-uid="'+esc(u.val||'')+'" data-ukey="'+esc(u.key||'')+'" data-code="'+esc(code)+'" data-price="'+(pr==null?'':pr)+'" data-avail="'+av+'">'+esc((code?code+'، ':'')+nm)+(av!==''?(' · المتاح: '+av):'')+'</option>';
    }).join('');
   });
  }

  w.addEventListener('click',function(e){
   if(e.target===w||e.target.closest('[data-v701-close]')){w.remove();return}
   var del=e.target.closest('[data-f-del]');
   if(del){var tr=del.closest('tr');var all=box.querySelectorAll('tr');if(all.length<=1){say('الفاتورة محتاجة سطر واحد على الأقل');return}tr.remove();recalc();}
  });
  w.addEventListener('input',function(e){if(e.target&&e.target.closest('#v701lines'))recalc()});
  w.addEventListener('change',function(e){
   if(e.target&&e.target.id==='v701cash'){w.querySelector('#v701cashfields').style.display=e.target.checked?'block':'none';return}
   var sel=e.target&&e.target.closest?e.target.closest('[data-f-item]'):null;
   if(!sel)return;
   var tr=sel.closest('tr'),opt=sel.options[sel.selectedIndex];
   var pr=opt?opt.getAttribute('data-price'):'';
   var pin=tr.querySelector('[data-f-price]');
   if(pin&&pr!==''&&pr!==null&&!pin.value){pin.value=pr}
   var av=opt?opt.getAttribute('data-avail'):'';
   var tag=tr.querySelector('[data-f-avail]');
   if(!tag){tag=document.createElement('div');tag.setAttribute('data-f-avail','1');tag.style.cssText='font-size:11.5px;opacity:.75;margin-top:4px';var cell=tr.cells[0];if(cell)cell.appendChild(tag)}
   tag.textContent=(av!==null&&av!=='')?('المتاح: '+av):'';
   recalc();
  });
  w.querySelector('#v701add').addEventListener('click',function(){box.appendChild(lineRow());fillItemSelects();recalc()});

  /* --- التحميل بعد ما المودال ظهر: كل نداء جوه try/catch وبيقول سببه لو فشل --- */
  (function loadCustomers(){
   var sel=w.querySelector('#v701cust');
   if(!window.SB||typeof SB.rpc!=='function'){sel.innerHTML='<option value="">مفيش اتصال بالداتابيز</option>';note('مفيش اتصال بالداتابيز — الشاشة محتاجة اتصال');return}
   var p;
   try{p=SB.rpc('rpc_customers_list',{p_search:null,p_page:1,p_size:300})}
   catch(e){sel.innerHTML='<option value="">نداء العملاء فشل</option>';note('نداء قائمة العملاء فشل: '+errText(e));return}
   p.then(function(res){
    var rows=rowsOf(res);
    if(!rows.length){sel.innerHTML='<option value="">مفيش عملاء مسجّلين، اعمل عميل الأول</option>';note('مفيش عملاء مسجّلين في القاعدة — الفاتورة محتاجة عميل');return}
    sel.innerHTML='<option value="">اختر العميل</option>'+rows.map(function(c){
     var id=c.id||c.customer_id||'';var nm=c.name||c.customer_name||c.full_name||NA;
     return '<option value="'+esc(id)+'">'+esc(nm)+'</option>';
    }).join('');
   }).catch(function(e){sel.innerHTML='<option value="">مش قادر أجيب العملاء</option>';note('قائمة العملاء فشلت: '+errText(e));console.error('[v701] customers',e)});
  })();
  (function loadItems(){
   if(!window.SB||typeof SB.rpc!=='function')return;
   var p;
   try{p=SB.rpc('rpc_items_for_picker',{p_search:null,p_limit:300})}
   catch(e){note('نداء الأصناف فشل: '+errText(e));return}
   p.then(function(res){ITEMS=rowsOf(res);fillItemSelects()})
    .catch(function(e){note('قائمة الأصناف فشلت: '+errText(e));console.error('[v701] items',e)});
  })();
  (function loadTreasury(){
   var sel=w.querySelector('#v701tre');
   if(!window.SB||typeof SB.rpc!=='function'){sel.innerHTML='<option value="">مفيش اتصال بالداتابيز</option>';return}
   var p;
   try{p=SB.rpc('rpc_treasury_accounts_list',{p_include_inactive:false})}
   catch(e){sel.innerHTML='<option value="">نداء الخزائن فشل</option>';note('نداء الخزائن فشل: '+errText(e));return}
   p.then(function(res){
    var rows=rowsOf(res);
    if(!rows.length){sel.innerHTML='<option value="">مفيش خزائن مسجّلة</option>';note('مفيش خزائن مسجّلة — الفاتورة النقدية محتاجة خزنة');return}
    sel.innerHTML='<option value="">اختر الخزنة</option>'+rows.map(function(t){
     return '<option value="'+esc(t.id||'')+'">'+esc(t.name||t.account_name||NA)+'</option>';
    }).join('');
   }).catch(function(e){sel.innerHTML='<option value="">مش قادر أجيب الخزائن</option>';note('قائمة الخزائن فشلت: '+errText(e));console.error('[v701] treasury',e)});
  })();

  function done(num,inv,sale,receipt){
   var rc=receipt||{};
   var rcNo=rc.voucherNo /* عقد مختلط — الاحتياطى مقصود */ ||rc.voucher_no||rc.number||rc.voucher_number||rc.entry_number||'';
   var box2=w.querySelector('#v701res');
   box2.innerHTML='<div class="card sec" style="margin-top:10px;border:1px solid #bbf7d0">'+
    '<b>تم إنشاء الفاتورة '+esc(num||NA)+'</b>'+
    (rcNo?('<div style="margin-top:6px"><b>واتعمل سند قبض '+esc(rcNo)+' على نفس الفاتورة</b></div>'):'')+
    '<div style="display:flex;gap:16px;margin-top:8px;flex-wrap:wrap;font-size:13px">'+
     '<span>الصافي: <b>'+money(sale.subtotal)+'</b></span>'+
     '<span>الخصم: <b>'+money(sale.discount)+'</b></span>'+
     ((Number(sale.total_tax||0)>0)?('<span>الضريبة: <b>'+money(sale.total_tax)+'</b></span>'):'')+
     '<span>الإجمالي: <b>'+money(sale.total)+'</b></span></div></div>';
   say('تم إنشاء الفاتورة '+num+(rcNo?(' وسند قبض '+rcNo):''));
   try{if(window.__LST&&window.__LST.invoices)window.__LST.invoices.done=false}catch(e){console.warn('[v701] refresh flag',e)}
   setTimeout(function(){w.remove();try{openRoute('invoices')}catch(e){console.warn('[v701] back to list',e)}},1100);
  }

  w.querySelector('#v701save').addEventListener('click',function(){
   var btn=this;
   errEl.textContent='';
   var cust=w.querySelector('#v701cust').value;
   var date=w.querySelector('#v701date').value;
   var due=w.querySelector('#v701due').value;
   var notes=(w.querySelector('#v701notes').value||'').trim();
   var cash=!!w.querySelector('#v701cash').checked;
   var tre=w.querySelector('#v701tre').value;
   if(!cust){note('اختار العميل');return}
   if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date||''))){note('تاريخ الفاتورة مطلوب بصيغة سنة-شهر-يوم');return}
   if(cash&&!tre){note('اختار الخزنة اللي هتستلم النقدية');return}
   var lines=[],bad='';
   [].slice.call(box.querySelectorAll('tr')).forEach(function(tr,i){
    var sel=tr.querySelector('[data-f-item]');
    if(!sel||!sel.value)return;
    var q=Number((tr.querySelector('[data-f-qty]')||{}).value||0)||0;
    var p=Number((tr.querySelector('[data-f-price]')||{}).value||0)||0;
    var d=Number((tr.querySelector('[data-f-disc]')||{}).value||0)||0;
    var opt=sel.options[sel.selectedIndex];
    var uid=opt.getAttribute('data-uid')||'';var ukey=String(opt.getAttribute('data-ukey')||'').toLowerCase();
    if(!uid){bad='الصنف فى السطر '+(i+1)+' مالوش معرّف من الداتابيز';return}
    if(!(q>0)){bad='كمية السطر '+(i+1)+' لازم تكون أكبر من صفر';return}
    if(!(p>0)){bad='سعر السطر '+(i+1)+' لازم يكون أكبر من صفر';return}
    if(d<0){bad='خصم السطر '+(i+1)+' مش ممكن يكون سالب';return}
    if(d>q*p){bad='خصم السطر '+(i+1)+' أكبر من قيمة السطر';return}
    var avRaw=opt.getAttribute('data-avail');
    if(avRaw!==null&&avRaw!==''&&isFinite(Number(avRaw))&&q>Number(avRaw)){bad='السطر '+(i+1)+': الكمية '+q+' أكبر من المتاح '+Number(avRaw);return}
    var _code=String(opt.getAttribute('data-code')||'').trim();
    var line={qty:q,price:p,unit_price:p,discount:d,variant_code:_code};
    if(ukey.indexOf('variant')>=0)line.variant_id=uid;else line.product_id=uid;
    lines.push(line);
   });
   if(bad){note(bad);return}
   if(!lines.length){note('ضيف سطر واحد على الأقل');return}
   btn.disabled=true;
   var p1;
   try{p1=SB.rpc('rpc_create_invoice',{p_customer_id:cust,p_invoice_date:date,p_due_date:due||null,p_lines:lines,p_notes:notes||null})}
   catch(e){btn.disabled=false;note('نداء إنشاء الفاتورة فشل قبل ما يوصل للقاعدة: '+errText(e));return}
   p1.then(function(res){
    /* v1509: رد من غير فاتورة = مش حفظ — ممنوع نكمل كأنه نجح */
    if(!res||typeof res!=='object'||(!res.invoice&&!res.sale)){btn.disabled=false;try{window.__saving=0}catch(_){};note('القاعدة رجعت رد من غير فاتورة — الفاتورة مااتحفظتش');try{console.error('[v1509] v701 empty payload',res)}catch(_){};return}
    var inv=(res&&res.invoice)||{},sale=(res&&res.sale)||{};
    var num=inv.invoice_number||sale.sale_number||'';
    if(!cash){btn.disabled=false;done(num,inv,sale,null);return}
    var amount=Number(sale.total||0);
    if(!(amount>0)){btn.disabled=false;note('الفاتورة '+num+' اتعملت، بس إجمالي الفاتورة مش رقم ('+String(sale.total)+') فمش هعمل سند قبض. راجعها من شاشة الفواتير.');return}
    var name='';
    var csel=w.querySelector('#v701cust');
    if(csel&&csel.selectedIndex>=0)name=String(csel.options[csel.selectedIndex].textContent||'');
    var args={p_amount:amount,p_treasury_account_id:tre,p_payment_method:'نقدي',p_customer_id:cust,p_customer_name:name||null,p_customer_phone:null,p_invoice_id:(inv.id||null),p_sale_id:null,p_entry_date:date,p_notes:'',p_offset_account:'',p_idempotency_key:null};
    var p2;
    try{p2=SB.rpc('rpc_receipt_voucher',args)}
    catch(e){btn.disabled=false;note('الفاتورة '+num+' اتعملت، لكن نداء سند القبض فشل قبل ما يوصل للقاعدة: '+errText(e));return}
    p2.then(function(r2){
     btn.disabled=false;
     var o=Array.isArray(r2)?r2[0]:(r2||{});
     if(o&&o.ok===false){note('الفاتورة '+num+' اتعملت، لكن القاعدة رفضت سند القبض: '+String(o.message||o.error||'مرفوض'));return}
     done(num,inv,sale,o);
    }).catch(function(e){btn.disabled=false;note('الفاتورة '+num+' اتعملت، لكن سند القبض فشل: '+errText(e)+'\nافتح شاشة الفواتير وسجّل التحصيل من هناك.');console.error('[v701] receipt_voucher',e)});
   }).catch(function(e){btn.disabled=false;try{window.__saving=0}catch(_){};note('القاعدة رفضت الفاتورة: '+errText(e));console.error('[v701] create_invoice',e)});
  });
  try{w.querySelector('#v701cust').focus()}catch(e){console.warn('[v701] focus',e)}
 }

 window.__v701openInvoice=open;
 window.__openInvoiceForm=function(){open(false)};

 /* مسار «فاتورة نقدية» بقى يفتح نفس المودال في وضع «مدفوع الآن» بدل الشاشة الوهمية */
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v701){
  window.openRoute=function(r){
   if(r==='cash-invoice'){
    var ret;
    try{ret=_o.call(this,'invoices')}catch(e){say('مش قادر أفتح شاشة الفواتير: '+errText(e));return null}
    /* v1489: العنوان لازم يقول «فاتورة نقدية» مش «فواتير المبيعات» */
    setTimeout(function(){try{var h=document.querySelector('header h1');if(h)h.innerHTML='<span class="crumb" data-crumb="customers">المبيعات</span> <span class="mut">‹</span> <span>فاتورة نقدية</span>'}catch(e){console.warn('[v1489] cash crumb',e)}},120);
    setTimeout(function(){open(true)},180);
    return ret;
   }
   return _o.apply(this,arguments);
  };
  try{_o.__v701=1}catch(e){console.warn('[v701] flag',e)}
 }
})();


;

/* v702: شبكة تواريخ عامة — أي بارامتر تاريخ بيتبعت للقاعدة بيتحوّل ISO قبل النداء */
(function(){
 if(window.__v702)return; window.__v702=1;
 function say(m){try{console.info('[v702]',m)}catch(e){console.warn('[v702] log',e)}}
 var DATEKEY=/^p_/i, ISDATE=/(date|_from$|_to$|_as_of|_start$|_end$)/i;
 var SKIP={p_month_label:1,p_period_label:1,p_year:1,p_fiscal_year:1,p_useful_life_months:1};
 function conv(v){
  if(typeof v!=='string')return v;
  var s=v.trim();
  if(!s)return v;
  if(/^\d{4}-\d{2}-\d{2}/.test(s))return v;
  var m=/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4})$/.exec(s);
  if(!m)return v;
  var d=+m[1],mo=+m[2],y=+m[3];
  if(mo<1||mo>12||d<1||d>31)return v;
  var iso=y+'-'+('0'+mo).slice(-2)+'-'+('0'+d).slice(-2);
  say('تاريخ نصى اتحوّل: '+s+' → '+iso);
  return iso;
 }
 function wrap(host,name){
  var f=host&&host[name];
  if(typeof f!=='function'||f.__v702)return;
  host[name]=function(){
   try{
    var a=arguments[1];
    if(a&&typeof a==='object'&&!Array.isArray(a)){
     Object.keys(a).forEach(function(k){
      if(!DATEKEY.test(k)||SKIP[k]||!ISDATE.test(k))return;
      var before=a[k], after=conv(before);
      if(after!==before)a[k]=after;
     });
    }
   }catch(e){console.warn('[v702] date net',e)}
   return f.apply(this,arguments);
  };
  try{host[name].__v702=1}catch(e){console.warn('[v702] flag',e)}
 }
 if(window.SB){ wrap(window.SB,'rpc'); wrap(window.SB,'call'); }
 else{ var tries=0; var again=function(){ if(window.SB){try{wrap(window.SB,'rpc');wrap(window.SB,'call')}catch(e){console.warn('[v702] late wrap',e)} return} if(++tries>40)return; setTimeout(again,250) }; setTimeout(again,250); }
})();

;

/* v703: زرار «إلغاء الفاتورة» لفاتورة مبيعات — بيسأل عن السبب وبينادي rpc_void_invoice */
(function(){
 if(window.__v703void)return; window.__v703void=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v703]',m)}catch(e){console.warn('[v703] toast',e)}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function num(v){var n=Number(v);return isFinite(n)?n:0}

 function rowOf(btn){
  var tr=btn.closest('tr[data-row]');
  if(!tr)return null;
  var no='';
  for(var i=0;i<tr.cells.length;i++){
   var t=String(tr.cells[i].textContent||'').trim();
   if(t){no=t;break}
  }
  return {no:no,tr:tr};
 }
 /* بنجيب صف الفاتورة من القاعدة برقمها — مش من حالة داخلية مش مضمونة */
 function resolve(row,cb){
  var no=String(row.no||'').trim();
  if(!no){say('مش قادر أقرا رقم الفاتورة من الصف');return}
  var p;
  try{p=SB.rpc('rpc_invoices_list',{p_search:no,p_page:1,p_size:10})}
  catch(e){say('نداء الفواتير فشل قبل ما يوصل للقاعدة: '+errText(e));return}
  p.then(function(res){
   var rows=Array.isArray(res)?res:((res&&res.rows)||[]);
   var hit=null;
   for(var i=0;i<rows.length;i++){if(String(rows[i].invoice_number||'').trim()===no){hit=rows[i];break}}
   if(!hit)hit=rows[0]||null;
   if(!hit||!(hit.id||hit.invoice_id)){say('مفيش فاتورة بالرقم '+no+' في القاعدة');return}
   cb(hit);
  }).catch(function(e){say('مش قادر أجيب الفاتورة '+no+': '+errText(e));console.error('[v703] resolve',e)});
 }
 function isPOS(r){
  if(!r)return false;
  var ch=String(r.channel||r.source||r.sales_channel||'').toLowerCase();
  if(ch.indexOf('pos')>=0||ch.indexOf('نقطة')>=0)return true;
  if(r.pos_terminal_id /* عقد مختلط — الاحتياطى مقصود */ ||r.posTerminalId||r.terminal_id||r.shift_no||r.shiftNo)return true;
  var no=String(r.invoice_number||r.sale_number||'');
  if(/^S-/i.test(no))return true;
  return false;
 }
 function isPaid(r){
  if(isPOS(r))return false;
  var paid=num(r.paid!=null?r.paid:r.paid_amount);
  var st=String(r.status||'');
  if(paid>0)return true;
  if(st.indexOf('مدفوع')>=0&&st.indexOf('غير')<0)return true;
  if(st.indexOf('مسدد')>=0&&st.indexOf('غير')>=0)return false;
  if(st.indexOf('مسدد')>=0)return true;
  return false;
 }
 function refresh(){
  try{if(typeof window.__liveList==='function')window.__liveList('invoices','',1)}catch(e){console.warn('[v703] reload',e)}
  setTimeout(function(){try{openRoute('invoices')}catch(e){console.warn('[v703] rerender',e)}},350);
 }

 function dialog(title,body,primary,secondary){
  var old=document.getElementById('v703dlg'); if(old)old.remove();
  var w=document.createElement('div'); w.id='v703dlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10000;padding:60px 12px;overflow:auto';
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(520px,96vw)">'+
   '<b style="font-size:15px">'+esc(title)+'</b>'+
   '<div style="margin-top:10px;font-size:13.5px;line-height:1.9">'+body+'</div>'+
   '<div style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap">'+
    (primary?'<button class="b p" data-v703-p="1" type="button">'+esc(primary.label)+'</button>':'')+
    (secondary?'<button class="b" data-v703-s="1" type="button" style="color:#b91c1c;border-color:#fecaca">'+esc(secondary.label)+'</button>':'')+
    '<button class="b" data-v703-x="1" type="button">رجوع</button>'+
   '</div></div>';
  document.body.appendChild(w);
  w.addEventListener('click',function(e){
   if(e.target===w||e.target.closest('[data-v703-x]')){w.remove();return}
   if(e.target.closest('[data-v703-p]')){w.remove();if(primary&&typeof primary.run==='function')primary.run()}
   else if(e.target.closest('[data-v703-s]')){w.remove();if(secondary&&typeof secondary.run==='function')secondary.run()}
  });
  return w;
 }

 function doVoid(r){
  var id=String(r.id||r.invoice_id||'');
  var no=String(r.invoice_number||'');
  if(!id){say('مش قادر أحدد الفاتورة — اعمل تحديث للشاشة');return}
  var why=window.__askSync('void-invoice','سبب إلغاء الفاتورة '+(no||id.slice(0,8))+' (إلزامي):','',function(){doVoid(r)});
  if(why===undefined||why===null)return;
  why=String(why||'').trim();
  if(!why){say('السبب إلزامي — مفيش إلغاء من غيره');return}
  var p;
  try{p=SB.rpc('rpc_void_invoice',{p_invoice_id:id,p_reason:why})}
  catch(e){say('نداء الإلغاء فشل قبل ما يوصل للقاعدة: '+errText(e));console.error('[v703] void_invoice',e);return}
  p.then(function(res){
   var o=Array.isArray(res)?res[0]:(res||{});
   if(o&&o.ok===false){say('القاعدة رفضت الإلغاء: '+String(o.message||o.error||'مرفوض'));return}
   var sv=o.sales_voided!=null?o.sales_voided:null;
   var lines=(o.sale_voids&&o.sale_voids.length)?String(o.sale_voids.length):(sv!=null?String(sv):'');
   say('اتلغت الفاتورة '+(no||id.slice(0,8))+(lines?(' · بيوع ملغية: '+lines):''));
   refresh();
  }).catch(function(e){
   var m=errText(e);
   say('مش قادر ألغي الفاتورة: '+m);
   console.error('[v703] void_invoice',e);
  });
 }

 function openReturn(r){
  var id=String(r.id||r.invoice_id||'');
  try{
   if(typeof window.__v677return==='function'){window.__v677return(id);return}
   if(typeof window.__invReturn==='function'){window.__invReturn(id);return}
  }catch(e){say('مش قادر أفتح المرتجع: '+errText(e));console.error('[v703] return',e);return}
  try{openRoute('credit-notes')}catch(e){say('مش قادر أفتح شاشة المرتجع: '+errText(e));return}
  say('افتح المرتجع من شاشة الإشعارات الدائنة على الفاتورة '+String(r.invoice_number||''));
 }
 /* paid invoice: we do not void receipts from here */
 /* DEPRECATED — مش بيتنادى: نسخة قديمة من الشاشة الشغالة. هتتشال فى جولة تنظيم الكود. */
 /* v1484: paidBlocked اتشالت — دالة ميتة. */
 function askVoid(r){
  var no=String(r.invoice_number||'');
  var total=(r.total!=null?r.total:'');
  if(isPaid(r)){
   dialog('الفاتورة مدفوعة',
    '<p>الفاتورة <b>'+esc(no||'')+'</b> عليها تحصيل'+(total!==''?(' بإجمالي <b>'+esc(String(total))+'</b>'):'')+'.</p>'+
    '<p>الأفضل تعمل <b>مرتجع</b> بدل الإلغاء — الإلغاء بيلغي البيعة ويرجّع المخزون. لو لسه عايز تلغي، القاعدة هي اللي هتقرر.</p>'+
    '<p>تحب تلغيها برضه؟ <b>لو القاعدة رفضت هنعرضلك سببها بالحرف</b> — مش هنمنع من عندنا.</p>',
    {label:'مرتجع',run:function(){openReturn(r)}},
    {label:'إلغاء برضه',run:function(){doVoid(r)}}
   );
   return;
  }
  dialog('تأكيد إلغاء الفاتورة',
   '<p>هتلغي الفاتورة <b>'+esc(no||'')+'</b>'+(total!==''?(' بإجمالي <b>'+esc(String(total))+'</b>'):'')+'.</p>'+
   '<p>الإلغاء بيرجّع المخزون ويعكس القيد، والفاتورة هتفضل ظاهرة في القايمة بعلامة «ملغي».</p>',
   {label:'إلغاء الفاتورة',run:function(){doVoid(r)}},
   null
  );
 }

 /* زرار الإلغاء في شاشة الفاتورة نفسها (invoice-view) */
 function installView(){
  if(route()!=='invoice-view')return;
  var scr=document.getElementById('screen');
  if(!scr)return;
  var host=scr.querySelector('.phead .acts')||scr.querySelector('.phead');
  if(!host)return;
  if(document.getElementById('v703voidBtn'))return;
  var id=String(window.__docId||'');
  if(!id){setTimeout(installView,400);return}
  var p;
  try{p=SB.rpc('rpc_get_invoice_details',{p_invoice_id:id})}
  catch(e){console.warn('[v703] view details',e);return}
  p.then(function(d){
   var inv=(d&&d.invoice)||d||{};
   var st=String(inv.doc_status||inv.status||'');
   if(/cancel|void|\u0645\u0644\u063a\u064a|\u0645\u0644\u063a\u0649/i.test(st))return;
   if(!(inv.id||id))return;
   if(document.getElementById('v703voidBtn'))return;
   var b=document.createElement('button');
   b.className='b g'; b.type='button'; b.id='v703voidBtn';
   b.textContent='\u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u0641\u0627\u062a\u0648\u0631\u0629';
   b.style.cssText='color:#b91c1c;border-color:#fecaca';
   b.addEventListener('click',function(ev){
    ev.preventDefault();ev.stopPropagation();
    var row={id:String(inv.id||id),invoice_number:String(inv.invoice_number||window.__docNo||''),total:inv.total,paid:inv.paid,status:st};
    askVoid(row);
   });
   host.appendChild(b);
  }).catch(function(e){console.warn('[v703] view details',e)});
 }
 function askVoidSale(o,after){
  var id=String((o&&o.id)||''),no=String((o&&o.no)||''),tot=(o&&o.total!=null&&o.total!=='')?o.total:null;
  if(!id){say('مش قادر أقرا البيعة '+(no||'')+' — اعمل تحديث للشاشة');return}
  dialog('تأكيد إلغاء بيعة نقطة البيع',
   '<p>هتلغي البيعة <b>'+esc(no||id.slice(0,8))+'</b>'+(tot!=null?(' بإجمالي <b>'+esc(String(MNY(Number(tot))))+'</b>'):'')+'.</p>'+
   '<p>الإلغاء بيرجّع المخزون ويعكس القيد. <b>القاعدة هي اللي هتقرر</b> — لو رفضت هنعرضلك سببها بالحرف.</p>',
   {label:'إلغاء البيعة',run:function(){doVoidSale({id:id,saleNumber:no},after)}},
   null
  );
 }
 function doVoidSale(r,after){
  var no=String(r.saleNumber||'');
  var why=window.__askSync('void-sale','سبب إلغاء البيعة '+(no||'')+' (إلزامي):','',function(){doVoidSale(r,after)});
  if(why===undefined||why===null)return;
  why=String(why||'').trim();
  if(!why){say('السبب إلزامي — مفيش إلغاء من غيره');return}
  var p;
  try{p=SB.rpc('rpc_void_document',{p_doc_type:'sale',p_doc_id:String(r.id),p_reason:why})}
  catch(e){say('نداء الإلغاء فشل قبل ما يوصل للقاعدة: '+errText(e));console.error('[v724] void sale',e);return}
  p.then(function(res){
   var o=Array.isArray(res)?res[0]:(res||{});
   if(o&&o.ok===false){say('القاعدة رفضت الإلغاء: '+String(o.message||o.error||'مرفوض'));return}
   try{
    var _lsk=(o&&(o.legacy_reversal_skipped===true||o.legacyReversalSkipped===true));
    if(_lsk){
     var _lr=String((o&&(o.legacy_reversal_reason||o.legacyReversalReason))||'بدون سبب');
     try{console.warn('[v1507] legacy-reversal-skipped',_lr)}catch(_){}
     window.__v1507warn('اتلغى المستند، بس فيه قيد قديم محتاج مراجعة يدوية — كلّم المحاسب.');
    }
   }catch(_){}
   say('اتلغت البيعة '+(no||String(r.id).slice(0,8)));
   if(typeof after==='function'){try{after()}catch(e){console.warn('[v726] after',e)};return}
   try{if(route()==='pos-invoices'&&window.openRoute)window.openRoute('pos-invoices')}catch(e){console.warn('[v724] reload',e)}
  }).catch(function(e){say('القاعدة رفضت الإلغاء: '+errText(e));console.error('[v724] void sale',e)});
 }
 try{window.__askVoidSale=askVoidSale}catch(e){console.warn('[v726] expose',e)}
 try{window.__askConfirm=function(title,body,onYes){dialog(String(title||'تأكيد'),String(body||''),{label:'تكمل',run:function(){try{onYes&&onYes()}catch(e){console.warn('[v734] confirm',e)}}},null)}}catch(e){console.warn('[v734] confirm expose',e)}
 try{window.__cfm=function(msg,onYes){try{var _m=String(msg==null?'':msg);var _h=_m.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');if(typeof window.modal==='function'){window.modal('تأكيد','<p style="margin:0;font-size:14px;line-height:1.9">'+_h+'</p>','تكمل',function(){try{onYes&&onYes()}catch(e){console.warn('[v863] cfm',e)}});return}if(typeof window.__askConfirm==='function'){window.__askConfirm('تأكيد',_m,onYes);return}if(window.confirm(_m))onYes&&onYes()}catch(e){console.warn('[v863] cfm',e)}}}catch(e){console.warn('[v863] cfm expose',e)}
 if(!window.__v724sale){
  window.__v724sale=1;
  document.addEventListener('click',function(ev){
   var b=(ev.target&&ev.target.closest)?ev.target.closest('[data-void-sale]'):null;
   if(!b)return;
   ev.preventDefault();ev.stopPropagation();
   askVoidSale({id:b.getAttribute('data-void-sale'),no:b.getAttribute('data-sale-no'),total:b.getAttribute('data-sale-total')});
  },true);
 }
 function installPosVoidBtn(){
  if(route()!=='pos-screen')return;
  var scr=document.getElementById('screen');if(!scr)return;
  if(document.getElementById('posVoidLastTop'))return;
  var host=scr.querySelector('.phead .acts')||scr.querySelector('.phead');
  if(!host)return;
  var b=document.createElement('button');
  b.type='button';b.className='b g';b.id='posVoidLastTop';
  b.style.cssText='border-color:#f3b4b4;color:#b91c1c';
  b.textContent='إلغاء البيعة الأخيرة';
  b.addEventListener('click',function(ev){
   ev.preventDefault();ev.stopPropagation();
   var L=window.__lastPosSale;
   if(!L||!L.id){say('مفيش بيعة اتعملت في الجلسة دي — تقدر تلغي من «فواتير نقاط البيع»');return}
   askVoidSale({id:String(L.id),no:String(L.no||''),total:L.total},function(){try{refreshPosShiftBar()}catch(e){try{window.__swallow&&window.__swallow('L30930',e)}catch(_){}}});
  });
  host.appendChild(b);
 }
 function install(){
  var _rt=route();
  if(_rt!=='invoices'&&_rt!=='pos-invoices')return;
  var scr=document.getElementById('screen');
  if(!scr)return;
  var rows=scr.querySelectorAll('tr[data-row]');
  for(var i=0;i<rows.length;i++){
   var tr=rows[i];
   if(tr.getAttribute('data-v703void')==='1')continue;
   var cell=tr.cells[tr.cells.length-1];
   if(!cell)continue;
   tr.setAttribute('data-v703void','1');
   var b=document.createElement('button');
   b.type='button';
   b.className='b sq g';
   b.setAttribute('data-v703-void','1');
   b.title='إلغاء الفاتورة';
   b.style.cssText='font-size:11px;padding:2px 7px;margin-inline-start:6px';
   b.textContent='إلغاء';
   b.addEventListener('click',function(ev){
    ev.preventDefault();ev.stopPropagation();
    var r=rowOf(this);
    if(!r){say('مش قادر أقرا صف الفاتورة — اعمل تحديث للشاشة');return}
    resolve(r,function(full){askVoid(full)});
   });
   cell.appendChild(b);
  }
 }

 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v703){
  window.openRoute=function(){
   var ret=_o.apply(this,arguments);
   setTimeout(install,180);setTimeout(install,700);
   setTimeout(installPosVoidBtn,220);setTimeout(installPosVoidBtn,760);
   setTimeout(installView,250);setTimeout(installView,1100);
   return ret;
  };
  try{_o.__v703=1}catch(e){console.warn('[v703] flag',e)}
 }
 document.addEventListener('click',function(){setTimeout(install,220)},true);
 setTimeout(install,900);
 setTimeout(installView,1200);
})();


;

/* v703b: بانر حالة الشهر المحاسبي في «حقوق الملكية» + زرار إقفال الشهر (rpc_close_period) */
(function(){
 if(window.__v703b)return; window.__v703b=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v703b]',m)}catch(e){console.warn('[v703b] toast',e)}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function pad(n){return (n<10?'0':'')+n}
 function monthLabel(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}

 var BUSY=false, SHOWN='', JUST='';

 function banner(){
  var host=document.getElementById('screen');
  if(!host)return null;
  var b=document.getElementById('eqPeriodBanner');
  if(b)return b;
  b=document.createElement('div');
  b.id='eqPeriodBanner';
  b.style.cssText='border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:13.5px;line-height:1.9;border:1px solid #e2e8f0;background:#f8fafc';
  var cards=document.getElementById('eqCards');
  if(cards&&cards.parentNode)cards.parentNode.insertBefore(b,cards);
  else host.insertBefore(b,host.firstChild);
  return b;
 }

 function paint(kind,label,extra){
  var b=banner();
  if(!b)return;
  var styles={
   closed:{bg:'#ecfdf5',bd:'#a7f3d0',tx:'#065f46',t:'الشهر مقفول'},
   open:{bg:'#fffbeb',bd:'#fde68a',tx:'#92400e',t:'الشهر لسه مفتوح'},
   none:{bg:'#f8fafc',bd:'#e2e8f0',tx:'#334155',t:'مفيش فترة محاسبية للشهر ده'},
   err:{bg:'#fef2f2',bd:'#fecaca',tx:'#991b1b',t:'مش قادر أقرا حالة الشهر'}
  };
  var s=styles[kind]||styles.none;
  b.style.background=s.bg;b.style.borderColor=s.bd;b.style.color=s.tx;
  var html='<b>'+esc(s.t)+'</b>';
  if(kind==='closed')html+='<div>شهر <b>'+esc(label)+'</b> مقفول — أي قيد جديد عليه هيتقفل، والتقارير بتتحسب على المقفول.</div>';
  else if(kind==='open')html+='<div>شهر <b>'+esc(label)+'</b> لسه مفتوح. اقفله بعد ما تراجع القيود — الإقفال بيعمل قيد إقفال ومينفعش يترجع.</div>';
  else if(kind==='none')html+='<div>مفيش فترة مسجّلة للشهر <b>'+esc(label)+'</b>. اعملها من شاشة «الفترات المحاسبية» الأول.</div>';
  else html+='<div>'+esc(extra||'')+'</div>';
  b.innerHTML=html;
  if(kind==='open'){
   var btn=document.createElement('button');
   btn.type='button';btn.className='b p';btn.id='eqClosePeriod';
   btn.style.cssText='margin-top:8px';
   btn.textContent='اقفل شهر '+label;
   btn.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();ask(label)});
   b.appendChild(btn);
  }
  if(kind==='none'){
   var go=document.createElement('button');
   go.type='button';go.className='b';go.id='eqGoPeriods';
   go.style.cssText='margin-top:8px';
   go.textContent='افتح الفترات المحاسبية';
   go.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{openRoute('accounting-periods')}catch(e){say('مش قادر أفتح الفترات المحاسبية: '+errText(e))}});
   b.appendChild(go);
  }
 }

 function dialog(title,body,okLabel,onOk){
  var old=document.getElementById('v703bdlg'); if(old)old.remove();
  var w=document.createElement('div'); w.id='v703bdlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10000;padding:60px 12px;overflow:auto';
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(520px,96vw)">'+
   '<b style="font-size:15px">'+esc(title)+'</b>'+
   '<div style="margin-top:10px;font-size:13.5px;line-height:1.9">'+body+'</div>'+
   '<div style="margin-top:16px;display:flex;gap:8px"><button class="b p" data-v703b-ok="1" type="button">'+esc(okLabel)+'</button>'+
   '<button class="b" data-v703b-x="1" type="button">رجوع</button></div></div>';
  document.body.appendChild(w);
  w.addEventListener('click',function(e){
   if(e.target===w||e.target.closest('[data-v703b-x]')){w.remove();return}
   if(e.target.closest('[data-v703b-ok]')){w.remove();if(typeof onOk==='function')onOk()}
  });
 }

 function ask(label){
  dialog('إقفال شهر '+label,
   '<p>الإقفال بيعمل قيد إقفال للإيرادات والمصروفات على الشهر <b>'+esc(label)+'</b>، وبعدها مفيش قيد جديد يتسجل عليه.</p>'+
   '<p>القاعدة بترفض الإقفال لو فيه قيود مسودة أو لو فيه شهر بعده مقفول. الإقفال مينفعش يترجع من الواجهة.</p>'+
   '<p>متأكد؟</p>',
   'اقفل الشهر',
   function(){close(label)}
  );
 }

 function close(label){
  if(BUSY)return;
  BUSY=true;
  var p;
  try{p=SB.rpc('rpc_close_period',{p_period_label:label})}
  catch(e){BUSY=false;say('نداء الإقفال فشل قبل ما يوصل للقاعدة: '+errText(e));console.error('[v703b] close_period',e);return}
  p.then(function(res){
   BUSY=false;
   var o=Array.isArray(res)?res[0]:(res||{});
   if(o&&o.ok===false){say('القاعدة رفضت الإقفال: '+String(o.message||o.error||'مرفوض'));return}
   say('اتقفل شهر '+label);
   JUST=label; SHOWN=label;
   paint('closed',label);
   setTimeout(function(){try{openRoute('equity-dist')}catch(e){console.warn('[v703b] reload',e)}},600);
  }).catch(function(e){
   BUSY=false;
   var m=errText(e);
   say('مش قادر أقفل الشهر: '+m);
   console.error('[v703b] close_period',e);
  });
 }

 /* مصدر الحقيقة: periodClosed جوه رد rpc_equity_statement */
 function paintFrom(res){
  var o=Array.isArray(res)?res[0]:res;
  if(!o||typeof o!=='object')return false;
  if(typeof o.periodClosed!=='boolean')return false;
  var label=String(o.periodLabel /* عقد مختلط — الاحتياطى مقصود */ ||o.period_label||o.monthLabel /* عقد مختلط — الاحتياطى مقصود */ ||o.month_label||'')||monthLabel();
  if(JUST&&JUST===label){SHOWN=label;paint('closed',label);return true}
  SHOWN=label;
  paint(o.periodClosed?'closed':'open',label);
  return true;
 }
 function load(){
  if(route()!=='equity-dist')return;
  var label=monthLabel();
  if(JUST===label){paint('closed',label);return}
  if(window.__eqStmt&&paintFrom(window.__eqStmt))return;
  if(SHOWN===label)return;
  SHOWN=label;
  if(!window.SB||typeof SB.rpc!=='function'){paint('err',label,'مفيش اتصال بالداتابيز');return}
  var p;
  try{p=SB.rpc('rpc_accounting_periods_list',{p_year:null,p_status:null,p_page:1,p_size:200})}
  catch(e){SHOWN='';paint('err',label,'نداء الفترات فشل: '+errText(e));return}
  p.then(function(res){
   var rows=rowsOf(res);
   var hit=null;
   for(var i=0;i<rows.length;i++){
    var lb=String(rows[i].label||rows[i].period_label||'');
    if(lb===label){hit=rows[i];break}
   }
   if(!hit){paint('none',label);return}
   var closed=(hit.closed===true||String(hit.closed)==='true'||String(hit.closed)==='1');
   paint(closed?'closed':'open',label);
  }).catch(function(e){
   SHOWN='';
   paint('err',label,'قائمة الفترات فشلت: '+errText(e));
   console.error('[v703b] periods',e);
  });
 }

 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v703b){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(r==='equity-dist'){SHOWN='';window.__eqStmt=null;setTimeout(load,220);setTimeout(load,900)}
   return ret;
  };
  try{_o.__v703b=1}catch(e){console.warn('[v703b] flag',e)}
 }
 /* نقطة التقاط: بنشوف رد rpc_equity_statement ومنه بنعرف حالة الشهر من غير نداء زيادة */
 (function tap(){
  if(!window.SB||typeof SB.rpc!=='function')return;
  var f=SB.rpc;
  if(f.__v703btap)return;
  SB.rpc=function(fn,args){
   var ret=f.apply(this,arguments);
   try{
    if(fn==='rpc_equity_statement'&&ret&&typeof ret.then==='function'){
     ret.then(function(res){
      try{window.__eqStmt=res;if(route()==='equity-dist')paintFrom(res)}
      catch(e){console.warn('[v703b] tap paint',e)}
     }).catch(function(e){console.warn('[v703b] tap',e)});
    }
   }catch(e){console.warn('[v703b] tap hook',e)}
   return ret;
  };
  try{SB.rpc.__v703btap=1}catch(e){console.warn('[v703b] tap flag',e)}
 })();
 if(route()==='equity-dist'){setTimeout(load,300)}
})();


;

/* v703c: تصحيح فورم «مستفيد جديد» جوه أمر الدفع — الحفظ والإلغاء بيتقفلوا صح وبيختاروا المستفيد الجديد */
(function(){
 if(window.__v703ben)return; window.__v703ben=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v703c]',m)}catch(e){console.warn('[v703c] toast',e)}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function g(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''}

 function box(){
  var n=document.getElementById('nbName');
  if(!n)return null;
  var e=n;
  for(var i=0;i<7&&e;i++){
   e=e.parentElement;
   if(!e)break;
   var bs=[].slice.call(e.querySelectorAll('button'));
   if(bs.some(function(b){return /^\u062d\u0641\u0638$/.test((b.textContent||'').trim())}))return e;
  }
  return null;
 }
 function btnIn(box,txt){
  var bs=[].slice.call(box.querySelectorAll('button')).filter(function(b){return (b.textContent||'').trim()===txt});
  return bs.length?bs[bs.length-1]:null;
 }

 function closeSub(box){
  var c=btnIn(box,'\u0625\u0644\u063a\u0627\u0621');
  if(c){c.click();return}
  try{box.remove()}catch(e){console.warn('[v703c] closeSub',e)}
 }

 function refillSelect(newId,newName){
  var s=document.getElementById('poBen');
  var p;
  try{p=SB.rpc('rpc_beneficiaries_list',{p_search:null,p_page:1,p_size:300})}
  catch(e){say('\u0627\u062a\u062d\u0641\u0638 \u0627\u0644\u0645\u0633\u062a\u0641\u064a\u062f \u0644\u0643\u0646 \u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u062d\u062f\u0651\u062b \u0627\u0644\u0642\u0627\u064a\u0645\u0629: '+errText(e));return}
  p.then(function(res){
   var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
   if(s&&rows.length){
    s.innerHTML='<option value="">\u0627\u062e\u062a\u0631 \u0645\u0633\u062a\u0641\u064a\u062f\u2026</option>'+rows.map(function(x){
     return '<option value="'+esc(x.id)+'" data-name="'+esc(x.name||'')+'">'+esc((x.code?x.code+' \u00b7 ':'')+(x.name||x.id))+'</option>';
    }).join('');
    if(newId){s.value=String(newId);s.dispatchEvent(new Event('change',{bubbles:true}))}
   }
   var party=document.getElementById('poParty');
   if(party&&newName&&!party.value)party.value=String(newName);
   if(!s)say('\u0627\u062a\u062d\u0641\u0638 \u0627\u0644\u0645\u0633\u062a\u0641\u064a\u062f '+newName);
  }).catch(function(e){say('\u0627\u062a\u062d\u0641\u0638 \u0627\u0644\u0645\u0633\u062a\u0641\u064a\u062f \u0644\u0643\u0646 \u0642\u0627\u064a\u0645\u0629 \u0627\u0644\u0645\u0633\u062a\u0641\u064a\u062f\u064a\u0646 \u0641\u0634\u0644\u062a: '+errText(e))});
 }

 function save(box,saveBtn){
  var err=document.getElementById('nbErr');
  var name=g('nbName');
  if(!name){if(err)err.textContent='\u0627\u0643\u062a\u0628 \u0627\u0633\u0645 \u0627\u0644\u0645\u0633\u062a\u0641\u064a\u062f';return}
  var acc=g('nbAcc');
  function go(accNorm){
   saveBtn.disabled=true;
   var p;
   try{p=SB.rpc('rpc_beneficiary_save',{p_id:null,p_name:name,p_phone:g('nbPhone')||null,p_account_number:(accNorm||null),
     p_bank_name:g('nbBank')||null,p_category:g('nbCat')||null,p_notes:g('nbNotes')||null,p_active:true})}
   catch(e){saveBtn.disabled=false;if(err)err.textContent='\u0646\u062f\u0627\u0621 \u0627\u0644\u062d\u0641\u0638 \u0641\u0634\u0644 \u0642\u0628\u0644 \u0645\u0627 \u064a\u0648\u0635\u0644 \u0644\u0644\u0642\u0627\u0639\u062f\u0629: '+errText(e);return}
   p.then(function(r){
    var o=Array.isArray(r)?r[0]:(r||{});
    if(o&&o.ok===false){saveBtn.disabled=false;if(err)err.textContent='\u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u0631\u0641\u0636\u062a: '+String(o.message||o.error||'\u0645\u0631\u0641\u0648\u0636');return}
    var id=o.id||o.beneficiary_id||null;
    var nm=o.name||name;
    say('\u0627\u062a\u0636\u0627\u0641 \u0627\u0644\u0645\u0633\u062a\u0641\u064a\u062f '+nm);
    closeSub(box);
    refillSelect(id,nm);
   }).catch(function(e){
    saveBtn.disabled=false;
    var m=errText(e);
    if(err)err.textContent='\u0645\u0642\u062f\u0631\u0646\u0627\u0634 \u0646\u062d\u0641\u0638: '+m;
    console.error('[v703c] beneficiary_save',e);
   });
  }
  if(!acc){go(null);return}
  saveBtn.disabled=true;
  var p;
  try{p=SB.rpc('rpc_iban_validate',{p_iban:acc})}
  catch(e){saveBtn.disabled=false;if(err)err.textContent='\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u062a\u062d\u0642\u0642 \u0645\u0646 \u0631\u0642\u0645 \u0627\u0644\u062d\u0633\u0627\u0628 \u062f\u0644\u0648\u0642\u062a\u064a: '+errText(e);return}
  p.then(function(r){
   var x=Array.isArray(r)?r[0]:r;
   if(typeof x==='boolean')x={valid:x};
   var ok=(x&&(x.valid===true||x.valid==='true'))===true;
   if(!ok){saveBtn.disabled=false;if(err)err.textContent=String((x&&(x.reason||x.message))||'\u0631\u0642\u0645 \u0627\u0644\u062d\u0633\u0627\u0628 \u0645\u0634 \u0635\u062d\u064a\u062d');return}
   go((x&&x.normalized)?String(x.normalized):acc);
  }).catch(function(e){saveBtn.disabled=false;if(err)err.textContent='\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u062a\u062d\u0642\u0642 \u0645\u0646 \u0631\u0642\u0645 \u0627\u0644\u062d\u0633\u0627\u0628: '+errText(e)});
 }

 function wire(){
  var b=box();
  if(!b)return;
  if(b.getAttribute('data-v703ben')==='1')return;
  var saveBtn=btnIn(b,'\u062d\u0641\u0638');
  if(!saveBtn)return;
  b.setAttribute('data-v703ben','1');
  saveBtn.addEventListener('click',function(ev){
   ev.preventDefault();ev.stopPropagation();
   save(b,saveBtn);
  },true);
  var cancelBtn=btnIn(b,'\u0625\u0644\u063a\u0627\u0621');
  if(cancelBtn){
   cancelBtn.addEventListener('click',function(ev){
    var s=document.getElementById('poBen');
    if(s&&s.options.length<2)say('\u0627\u0644\u0645\u0633\u062a\u0641\u064a\u062f \u0645\u0627\u062a\u062d\u0641\u0638\u0634 \u2014 \u0627\u0644\u0642\u0627\u064a\u0645\u0629 \u0632\u064a \u0645\u0627 \u0647\u064a');
   },true);
  }
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v703ben){
  window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(wire,250);setTimeout(wire,900);return ret};
  try{_o.__v703ben=1}catch(e){console.warn('[v703c] flag',e)}
 }
 document.addEventListener('click',function(){setTimeout(wire,200)},true);
 setTimeout(wire,900);
})();


;

/* v703d: إلغاء طلب الإجازة من قايمة الطلبات — rpc_hr_leave_delete */
(function(){
 if(window.__v703lv)return; window.__v703lv=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v703d]',m)}catch(e){console.warn('[v703d] toast',e)}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 var ROUTES={'leave-requests':1,'leave-hub':1};
 var ROWS=[], SHOWN='';

 function isCancelled(r){
  var s=String(r.status||r.state||'').toLowerCase();
  return s==='cancelled'||s==='canceled'||s.indexOf('\u0645\u0644\u063a')>=0;
 }

 function refresh(){
  ROWS=[];SHOWN='';
  setTimeout(function(){try{openRoute('leave-requests')}catch(e){console.warn('[v703d] rerender',e)}},250);
 }

 function ask(row){
  var id=String(row.id||'');
  if(!id){say('\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u062d\u062f\u062f \u0627\u0644\u0637\u0644\u0628 \u2014 \u0627\u0639\u0645\u0644 \u062a\u062d\u062f\u064a\u062b \u0644\u0644\u0634\u0627\u0634\u0629');return}
  var who=String(row.employeeName||'');
  var dlg=document.getElementById('v703lvdlg');
  if(dlg)dlg.remove();
  var w=document.createElement('div');w.id='v703lvdlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10000;padding:60px 12px;overflow:auto';
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(520px,96vw)">'+
   '<b style="font-size:15px">\u0625\u0644\u063a\u0627\u0621 \u0637\u0644\u0628 \u0627\u0644\u0625\u062c\u0627\u0632\u0629</b>'+
   '<div style="margin-top:10px;font-size:13.5px;line-height:1.9">'+
   '<p>\u0647\u062a\u0644\u063a\u064a \u0637\u0644\u0628 \u0627\u0644\u0625\u062c\u0627\u0632\u0629'+(who?(' \u0628\u062a\u0627\u0639 <b>'+esc(who)+'</b>'):'')+' (\u0645\u0646 '+esc(String(row.fromDate||'').slice(0,10))+' \u0625\u0644\u0649 '+esc(String(row.toDate||'').slice(0,10))+').</p>'+
   '<p>\u0627\u0644\u0637\u0644\u0628 \u0647\u064a\u0641\u0636\u0644 \u0638\u0627\u0647\u0631 \u0641\u064a \u0627\u0644\u0642\u0627\u064a\u0645\u0629 \u0628\u062d\u0627\u0644\u0629 \u00ab\u0645\u0644\u063a\u064a\u00bb\u060c \u0648\u0627\u0644\u0631\u0635\u064a\u062f \u0628\u064a\u0631\u062c\u0639 \u0632\u064a \u0645\u0627 \u0643\u0627\u0646.</p>'+
   '</div><div style="margin-top:16px;display:flex;gap:8px"><button class="b p" data-v703lv-ok="1" type="button">\u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u0637\u0644\u0628</button>'+
   '<button class="b" data-v703lv-x="1" type="button">\u0631\u062c\u0648\u0639</button></div></div>';
  document.body.appendChild(w);
  w.addEventListener('click',function(e){
   if(e.target===w||e.target.closest('[data-v703lv-x]')){w.remove();return}
   if(e.target.closest('[data-v703lv-ok]')){w.remove();doCancel(row)}
  });
 }

 function doCancel(row){
  var id=String(row.id||'');
  var p;
  try{p=SB.rpc('rpc_hr_leave_delete',{p_id:id})}
  catch(e){say('\u0646\u062f\u0627\u0621 \u0627\u0644\u0625\u0644\u063a\u0627\u0621 \u0641\u0634\u0644 \u0642\u0628\u0644 \u0645\u0627 \u064a\u0648\u0635\u0644 \u0644\u0644\u0642\u0627\u0639\u062f\u0629: '+errText(e));return}
  p.then(function(res){
   var o=Array.isArray(res)?res[0]:(res||{});
   if(o&&o.ok===false){say('\u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u0631\u0641\u0636\u062a \u0627\u0644\u0625\u0644\u063a\u0627\u0621: '+String(o.message||o.error||'\u0645\u0631\u0641\u0648\u0636'));return}
   say('\u0627\u062a\u0644\u063a\u0649 \u0627\u0644\u0637\u0644\u0628');
   refresh();
  }).catch(function(e){
   var m=errText(e);
   say('\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u0644\u063a\u064a \u0627\u0644\u0637\u0644\u0628: '+m);
   console.error('[v703d] hr_leave_delete',e);
  });
 }

 function install(){
  if(!ROUTES[route()])return;
  var scr=document.getElementById('screen');
  if(!scr)return;
  var trs=scr.querySelectorAll('tr[data-row]');
  for(var i=0;i<trs.length;i++){
   var tr=trs[i];
   if(tr.getAttribute('data-v703lv')==='1')continue;
   var idx=Number(tr.getAttribute('data-row'));
   var row=ROWS[idx];
   if(!row)continue;
   tr.setAttribute('data-v703lv','1');
   if(isCancelled(row))continue;
   var cell=tr.cells[tr.cells.length-1];
   if(!cell)continue;
   var b=document.createElement('button');
   b.type='button';b.className='b sq g';b.setAttribute('data-v703lv-btn','1');
   b.title='\u0625\u0644\u063a\u0627\u0621 \u0627\u0644\u0637\u0644\u0628';
   b.style.cssText='font-size:11px;padding:2px 7px;margin-inline-start:6px;color:#b91c1c;border-color:#fecaca';
   b.textContent='\u0625\u0644\u063a\u0627\u0621';
   b.addEventListener('click',function(ev){
    ev.preventDefault();ev.stopPropagation();
    var tr2=this.closest('tr[data-row]');
    var k=tr2?Number(tr2.getAttribute('data-row')):-1;
    var r=ROWS[k];
    if(!r){say('مش قادر أقرا الطلب — اعمل تحديث للشاشة');return}
    ask(r);
   });
   cell.appendChild(b);
  }
 }

 /* التقاط صفوف طلبات الإجازة من نفس النداء اللي الشاشة بتعمله */
 (function tap(){
  if(!window.SB||typeof SB.rpc!=='function')return;
  var f=SB.rpc;
  if(f.__v703lvtap)return;
  SB.rpc=function(fn,args){
   var ret=f.apply(this,arguments);
   try{
    if(fn==='rpc_hr_leaves_list'&&ret&&typeof ret.then==='function'){
     ret.then(function(res){
      try{
       var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
       ROWS=rows;
       setTimeout(install,120);setTimeout(install,500);
      }catch(e){console.warn('[v703d] tap',e)}
     }).catch(function(e){console.warn('[v703d] tap rows',e)});
    }
   }catch(e){console.warn('[v703d] tap hook',e)}
   return ret;
  };
  try{SB.rpc.__v703lvtap=1}catch(e){console.warn('[v703d] tap flag',e)}
 })();

 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v703d){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(ROUTES[r]){setTimeout(install,300);setTimeout(install,900)}
   return ret;
  };
  try{_o.__v703d=1}catch(e){console.warn('[v703d] flag',e)}
 }
 document.addEventListener('click',function(){setTimeout(install,240)},true);
 setTimeout(install,900);
})();


;

/* v703e: (١) دايلوج سبب بدل window.prompt في كل البرنامج  (٢) الفاتورة الملغية بتظهر «ملغي» وزرارها بيتقفل */
(function(){
 if(window.__v703e)return; window.__v703e=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v703e]',m)}catch(e){console.warn('[v703e] toast',e)}}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}

 /* ---------- (١) prompt -> دايلوج داخلي ---------- */
 var PENDING=null, LAST=null, LASTT=0, DEPTH=0;
 document.addEventListener('click',function(e){
  var t=e.target;
  if(!t||!t.closest)return;
  var b=t.closest('button,[data-act],a');
  if(b){LAST=b;LASTT=Date.now()}
 },true);

 function dialog(msg,def,onOk){
  var old=document.getElementById('v703edlg');if(old)old.remove();
  var w=document.createElement('div');w.id='v703edlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10001;padding:60px 12px;overflow:auto';
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(520px,96vw)">'+
   '<b style="font-size:15px">\u0627\u0643\u062a\u0628 \u0627\u0644\u0633\u0628\u0628</b>'+
   '<div style="margin-top:8px;font-size:13px;line-height:1.8">'+esc(msg)+'</div>'+
   '<div style="margin-top:10px"><textarea class="ctl" id="v703eReason" rows="3" style="width:100%" placeholder="\u0627\u0643\u062a\u0628 \u0627\u0644\u0633\u0628\u0628 \u0647\u0646\u0627">'+esc(def||'')+'</textarea>'+
   '<div id="v703eErr" style="color:#dc2626;font-size:12.5px;margin-top:6px"></div></div>'+
   '<div style="margin-top:14px;display:flex;gap:8px"><button class="b p" data-v703e-ok="1" type="button">\u062a\u0623\u0643\u064a\u062f</button>'+
   '<button class="b" data-v703e-x="1" type="button">\u0631\u062c\u0648\u0639</button></div></div>';
  document.body.appendChild(w);
  var ta=w.querySelector('#v703eReason');
  try{ta.focus()}catch(e){console.warn('[v703e] focus',e)}
  w.addEventListener('click',function(e){
   if(e.target===w||e.target.closest('[data-v703e-x]')){w.remove();return}
   if(e.target.closest('[data-v703e-ok]')){
    var v=String(ta.value||'').trim();
    if(!v){var er=w.querySelector('#v703eErr');if(er)er.textContent='\u0627\u0644\u0633\u0628\u0628 \u0645\u0637\u0644\u0648\u0628 \u2014 \u0645\u0641\u064a\u0634 \u0625\u062c\u0631\u0627\u0621 \u0645\u0646 \u063a\u064a\u0631\u0647';return}
    w.remove();onOk(v);
   }
  });
 }

 function selOf(el){
  if(!el||!el.getAttribute)return null;
  if(el.id)return '#'+el.id;
  var attrs=['data-eqcancel','data-v695del','data-v695edit','data-v703-void','data-custody','data-go','data-modal','data-act'];
  for(var i=0;i<attrs.length;i++){
   var v=el.getAttribute(attrs[i]);
   if(v!=null&&v!=='')return el.tagName.toLowerCase()+'['+attrs[i]+'="'+String(v)+'"]';
  }
  return null;
 }
 var ORIG=window.prompt;
 var EN_=null;
 function enabled(){
  if(EN_===null){
   EN_={};
   try{
    var raw=window.__v703eRoutes;
    if(typeof raw==='string'){raw.split(',').forEach(function(x){var t=String(x||'').trim();if(t)EN_[t]=1})}
   }catch(e){console.warn('[v703e] routes',e)}
   if(!Object.keys(EN_).length)EN_={'invoices':1,'pos-invoices':1,'pos-screen':1};
  }
  return !!EN_[route()];
 }
 window.prompt=function(msg,def){
  if(PENDING!==null){var v=PENDING;PENDING=null;return v}
  if(!enabled()&&!/\u0633\u0628\u0628|reason/i.test(String(msg||''))){try{return ORIG?ORIG.call(window,msg,def):null}catch(e){console.warn('[v703e] orig prompt',e);return null}}
  if(DEPTH>2){say('\u0645\u0634 \u0642\u0627\u062f\u0631 \u0623\u0641\u062a\u062d \u062f\u0627\u064a\u0644\u0648\u062c \u0627\u0644\u0633\u0628\u0628 \u062f\u0644\u0648\u0642\u062a\u064a');return null}
  var fresh=(LAST&&(Date.now()-LASTT)<15000)?LAST:null;
  var sel=fresh?selOf(fresh):null;
  var target=fresh;
  dialog(String(msg||'\u0627\u0643\u062a\u0628 \u0627\u0644\u0642\u064a\u0645\u0629'),String(def==null?'':def),function(val){
   PENDING=val;
   if(!target){say('\u0627\u062a\u0633\u062c\u0644\u062a \u0627\u0644\u0642\u064a\u0645\u0629 \u2014 \u062f\u0648\u0633 \u0627\u0644\u0632\u0631\u0627\u0631 \u062a\u0627\u0646\u064a');return}
   DEPTH++;
   setTimeout(function(){
    var t2=target;
    try{if(sel){var q=document.querySelector(sel);if(q)t2=q}}catch(e){console.warn('[v703e] requery',e)}
    if(!t2){say('\u0627\u062a\u0633\u062c\u0644\u062a \u0627\u0644\u0642\u064a\u0645\u0629 \u2014 \u062f\u0648\u0633 \u0627\u0644\u0632\u0631\u0627\u0631 \u062a\u0627\u0646\u064a');DEPTH=Math.max(0,DEPTH-1);return}
    try{t2.click()}catch(e){console.warn('[v703e] reclick',e)}
    setTimeout(function(){DEPTH=Math.max(0,DEPTH-1)},1500);
   },40);
  });
  return null;
 };

 /* ---------- (٢) صف الفاتورة الملغية ---------- */
 function isVoid(r){
  if(!r)return false;
  var s=String(r.status||r.doc_status||'').toLowerCase();
  if(s.indexOf('\u0645\u0644\u063a')>=0||s.indexOf('void')>=0||s.indexOf('cancel')>=0)return true;
  var f=['is_void','isVoid','voided','void_reason','voidReason','voided_at','voidedAt','cancelled_at','cancelledAt'];
  for(var i=0;i<f.length;i++){var v=r[f[i]];if(v===true||(typeof v==='string'&&v.trim()))return true}
  return false;
}
 function decorate(){
  var rt=route();
  if(rt!=='invoices'&&rt!=='pos-invoices')return;
  var scr=document.getElementById('screen');
  if(!scr)return;
  var rows=window.__invRows||[];
  var trs=scr.querySelectorAll('tr[data-row]');
  for(var i=0;i<trs.length;i++){
   var tr=trs[i];
   var idx=Number(tr.getAttribute('data-row'));
   var r=rows[idx];
   if(!r)continue;
   if(!isVoid(r))continue;
   var cells=tr.cells;
   if(cells&&cells.length>3){
    var c=cells[3];
    if(c&&c.getAttribute('data-v703evoid')!=='1'){
     c.setAttribute('data-v703evoid','1');
     c.innerHTML='<span style="background:#fee2e2;color:#991b1b;border-radius:8px;padding:2px 8px;font-size:12px;font-weight:600">\u0645\u0644\u063a\u064a</span>';
    }
   }
   var b=tr.querySelector('[data-v703-void]');
   if(b){
    var nb=document.createElement('span');
    nb.style.cssText='font-size:11px;padding:2px 7px;margin-inline-start:6px;color:#9ca3af';
    nb.textContent='\u0645\u0644\u063a\u064a\u0629';
    nb.title='\u0627\u0644\u0641\u0627\u062a\u0648\u0631\u0629 \u0645\u0644\u063a\u064a\u0629 \u0628\u0627\u0644\u0641\u0639\u0644 \u2014 \u0645\u0641\u064a\u0634 \u0625\u0644\u063a\u0627\u0621 \u062a\u0627\u0646\u064a';
    b.parentNode.replaceChild(nb,b);
   }
  }
 }
 (function tap(){
  if(!window.SB||typeof SB.rpc!=='function')return;
  var f=SB.rpc;
  if(f.__v703etap)return;
  SB.rpc=function(fn,args){
   var ret=f.apply(this,arguments);
   try{
    if((fn==='rpc_invoices_list'||fn==='rpc_pos_invoices_list')&&ret&&typeof ret.then==='function'){
     ret.then(function(res){
      try{
       window.__invRows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
       setTimeout(decorate,120);setTimeout(decorate,500);
      }catch(e){console.warn('[v703e] tap',e)}
     }).catch(function(e){console.warn('[v703e] tap rows',e)});
    }
   }catch(e){console.warn('[v703e] tap hook',e)}
   return ret;
  };
  try{SB.rpc.__v703etap=1}catch(e){console.warn('[v703e] tap flag',e)}
 })();
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v703e){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(r==='invoices'){setTimeout(decorate,260);setTimeout(decorate,800);setTimeout(decorate,1500)}
   return ret;
  };
  try{_o.__v703e=1}catch(e){console.warn('[v703e] flag',e)}
 }
 document.addEventListener('click',function(){setTimeout(decorate,230)},true);
 setTimeout(decorate,900);
})();


;

/* v703i: ضبط المصنع شاشة البيع بعد كل بيعة — الخصم والكمية والصنف المختار */
(function(){
 if(window.__v703pos)return; window.__v703pos=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v703i]',m)}catch(e){console.warn('[v703i] toast',e)}}
 window.__posReset=function(){
  var d=document.getElementById('posDiscPct');
  if(d){d.value='0';try{d.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){console.warn('[v703i] disc',e)}}
  var q=document.getElementById('posQty')||document.querySelector('#posScreen input[type=number][id*="ty"]');
  if(q&&q.id==='posQty'){q.value='1';try{q.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){console.warn('[v703i] qty',e)}}
  var amt=document.getElementById('posDiscAmt');
  if(amt)amt.textContent='مفيش خصم';
  try{if(typeof window.__posRefreshTotals==='function')window.__posRefreshTotals()}catch(e){console.warn('[v703i] totals',e)}
  return true;
 };
})();

;

/* v704b: زرار «مرتجع نقطة البيع» + خانة «المدفوع من العميل» جوه شاشة البيع */
(function(){
 if(window.__v704pos)return; window.__v704pos=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v704]',m)}catch(e){console.warn('[v704] toast',e)}}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function num(v){var n=Number(String(v==null?'':v).replace(/,/g,''));return isFinite(n)?n:null}
 function money(v){return (v==null||!isFinite(Number(v)))?'0.00':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}

 function totals(){
  try{
   var el=document.getElementById('posTotals');
   if(!el)return null;
   var txt=String(el.textContent||'').replace(/\u066c/g,'').replace(/,/g,'');
   var ms=txt.match(/-?[0-9]+(?:\.[0-9]+)?/g);
   if(!ms||!ms.length)return null;
   var t=Number(ms[ms.length-1]);
   return isFinite(t)?t:null;
  }catch(e){console.warn('[v704] totals',e);return null}
 }

 function paint(){
  var box=document.getElementById('v704paidBox');
  if(!box)return;
  var t=totals();
  var p=window.__posPaid;
  var ch=document.getElementById('v704change');
  if(!ch)return;
  if(p==null||!isFinite(Number(p))){ch.textContent='';return}
  var diff=(t!=null)?(Number(p)-t):null;
  if(diff==null){ch.textContent='';return}
  ch.style.color=diff<0?'#dc2626':'#16a34a';
  ch.textContent=diff<0?('ناقص '+money(Math.abs(diff))):('الباقي '+money(diff));
 }

 function install(){
  if(route()!=='pos-screen')return;
  var scr=document.getElementById('screen');
  if(!scr)return;
  var pay=document.getElementById('posPay');
  if(!pay||!pay.parentNode)return;
  var host=pay.parentNode;

  if(!document.getElementById('v704paidBox')){
   var box=document.createElement('div');
   box.id='v704paidBox';
   box.style.cssText='margin-top:8px';
   box.innerHTML='<div class="field2" style="max-width:220px"><label>المدفوع من العميل</label>'+
    '<input class="ctl" id="v704paid" inputmode="decimal" placeholder="0.00" dir="ltr"></div>'+
    '<div class="mut" id="v704change" style="font-size:12.5px;margin-top:4px"></div>';
   host.appendChild(box);
   var inp=box.querySelector('#v704paid');
   inp.addEventListener('input',function(){
    var v=num(inp.value);
    window.__posPaid=(v==null?null:v);
    paint();
   });
  }

  if(!document.getElementById('v704retBtn')){
   var b=document.createElement('button');
   b.type='button';b.id='v704retBtn';b.className='b g';
   b.style.cssText='margin-top:6px;width:100%;justify-content:center';
   b.textContent='مرتجع نقطة البيع';
   b.addEventListener('click',function(ev){
    ev.preventDefault();ev.stopPropagation();
    try{openRoute('pos-return')}catch(e){say('مش قادر أفتح شاشة المرتجع: '+String((e&&e.message)||e))}
   });
   host.appendChild(b);
  }
  paint();
 }

 var _r=window.__posReset;
 window.__posReset=function(){
  var ok=false;
  try{ok=_r?_r():false}catch(e){console.warn('[v704] prev reset',e)}
  var inp=document.getElementById('v704paid');
  if(inp)inp.value='';
  window.__posPaid=null;
  var ch=document.getElementById('v704change');
  if(ch)ch.textContent='';
  return ok;
 };

 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v704){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(r==='pos-screen'){setTimeout(install,400);setTimeout(install,1200);setTimeout(install,2200)}
   return ret;
  };
  try{_o.__v704=1}catch(e){console.warn('[v704] flag',e)}
 }
 document.addEventListener('click',function(){setTimeout(install,300)},true);
 setTimeout(install,1000);
})();

;

/* v705: قالب شاشات موحّد للكيانات البسيطة (قايمة + إضافة + تعديل + حذف) — يُدار بوصف لكل كيان */
(function(){
 if(window.__v705)return; window.__v705=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v705]',m)}catch(e){console.warn('[v705] toast',e)}}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function human(m){
  var s=String(m||'');
  if(/duplicate key|23505/i.test(s))return '\u0641\u064a\u0647 \u0633\u062c\u0644 \u0628\u0646\u0641\u0633 \u0627\u0644\u0643\u0648\u062f \u0623\u0648 \u0627\u0644\u0627\u0633\u0645 \u2014 \u063a\u064a\u0631\u0647\u0645';
  if(/permission|42501/i.test(s))return '\u0645\u0634 \u0639\u0646\u062f\u0643 \u0635\u0644\u0627\u062d\u064a\u0629 \u0627\u0644\u0639\u0645\u0644\u064a\u0629 \u062f\u064a';
  if(/does not exist|PGRST202|42883/i.test(s))return '\u0627\u0644\u062f\u0627\u0644\u0629 \u0645\u0634 \u0645\u0648\u062c\u0648\u062f\u0629 \u0639\u0644\u0649 \u0627\u0644\u0642\u0627\u0639\u062f\u0629';
  if(/violates foreign key|23503/i.test(s))return window.__dbMsg(s);
  return s||'\u0645\u0631\u0641\u0648\u0636';
 }

 /* ---------- وصف الكيانات ---------- */
 var LOOK=[
  {key:'code',l:'الكود',t:'text',col:1},
  {key:'name',l:'الاسم',t:'text',req:1,col:1},
  {key:'sort_order',l:'الترتيب',t:'int',col:1},
  {key:'active',l:'نشط',t:'bool',col:1}
 ];
 var SPECS=[
  {r:'crm-sectors',t:'\u0642\u0637\u0627\u0639\u0627\u062a \u0627\u0644\u0639\u0645\u0644\u0627\u0621',nav:'\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0621',base:'crm_sectors',fields:LOOK},
  {r:'crm-lead-sources',t:'\u0645\u0635\u0627\u062f\u0631 \u0627\u0644\u0639\u0645\u0644\u0627\u0621 \u0627\u0644\u0645\u062d\u062a\u0645\u0644\u064a\u0646',nav:'\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0621',base:'crm_lead_sources',fields:LOOK},
  {r:'crm-lost-reasons',t:'\u0623\u0633\u0628\u0627\u0628 \u0627\u0644\u062e\u0633\u0627\u0631\u0629',nav:'\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0621',base:'crm_lost_reasons',fields:LOOK},
  {r:'crm-account-stages',t:'مراحل الحسابات',nav:'إدارة العملاء',base:'crm_account_stages',fields:LOOK},
  {r:'crm-opp-stages',t:'\u0645\u0631\u0627\u062d\u0644 \u0627\u0644\u0641\u0631\u0635',nav:'\u0625\u062f\u0627\u0631\u0629 \u0627\u0644\u0639\u0645\u0644\u0627\u0621',base:'crm_opp_stages',
   fields:LOOK.concat([{key:'is_won',l:'\u0645\u0643\u0633\u0628\u0629',t:'bool',col:1},{key:'is_lost',l:'\u062e\u0633\u0627\u0631\u0629',t:'bool',col:1}])}
 ];
 var BY={};
 SPECS.forEach(function(s){s.listRpc='rpc_'+s.base+'_list';s.saveRpc='rpc_'+s.base+'_save';s.delRpc='rpc_'+s.base+'_delete';BY[s.r]=s});

 var ST={};   /* \u062d\u0627\u0644\u0629 \u0643\u0644 \u0634\u0627\u0634\u0629: rows, q, busy, err */

 function st(k){ if(!ST[k])ST[k]={rows:[],q:'',busy:false,err:''}; return ST[k] }

 function cell(v,t){
  if(t==='bool')return v===true?'<span style="color:#15803d">\u0646\u0639\u0645</span>':(v===false?'<span class="mut">\u0644\u0623</span>':'<span class="mut">\u2014</span>');
  if(t==='int')return (v==null||v==='')?'<span class="mut">\u2014</span>':esc(String(v));
  return v?'<span dir="auto">'+esc(String(v))+'</span>':'<span class="mut">\u0644\u0645 \u064a\u064f\u0633\u062c\u0651\u0644</span>';
 }

 function render(k){
  var S=st(k), sp=BY[k];
  var scr=document.getElementById('screen');
  if(!scr)return;
  var h='<div class="phead"><div class="ptitle"><h2>'+esc(sp.t)+'</h2><small class="mut">'+esc(sp.nav)+'</small></div>'+
   '<div class="acts"><div class="sbox" style="max-width:260px"><input id="v705q" placeholder="\u0628\u062d\u062b..." value="'+esc(S.q)+'" aria-label="\u0628\u062d\u062b"></div>'+
   '<button class="b p" id="v705add" type="button">+ \u0625\u0636\u0627\u0641\u0629</button>'+
   '<button class="b g" id="v705reload" type="button">\u062a\u062d\u062f\u064a\u062b</button></div></div>';
  if(S.err)h+='<div class="card sec" style="border-color:#fecaca;color:#991b1b;margin-bottom:10px">'+esc(S.err)+'</div>';
  if(S.busy)h+='<div class="mut" style="padding:14px">\u0628\u064a\u062a\u0645 \u0627\u0644\u062a\u062d\u0645\u064a\u0644\u2026</div>';
  else if(!S.rows.length)h+='<div class="card sec mut" style="padding:22px;text-align:center">\u0645\u0641\u064a\u0634 \u0633\u062c\u0644\u0627\u062a. \u0627\u0636\u063a\u0637 \u00ab\u0625\u0636\u0627\u0641\u0629\u00bb \u0644\u0623\u0648\u0644 \u0633\u062c\u0644.</div>';
  else{
   h+='<div class="card sec"><div class="tw"><table style="width:100%"><thead><tr>'+
    sp.fields.filter(function(f){return f.col}).map(function(f){return '<th>'+esc(f.l)+'</th>'}).join('')+
    '<th style="width:150px"></th></tr></thead><tbody>';
   S.rows.forEach(function(x,i){
    h+='<tr data-v705row="'+i+'">'+sp.fields.filter(function(f){return f.col}).map(function(f){return '<td>'+cell(x[f.key],f.t)+'</td>'}).join('')+
     '<td style="white-space:nowrap"><button class="b sq g" type="button" data-v705edit="'+i+'" style="font-size:11px;padding:2px 7px">\u062a\u0639\u062f\u064a\u0644</button>'+
     '<button class="b sq g" type="button" data-v705del="'+i+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px">\u062d\u0630\u0641</button></td></tr>';
   });
   h+='</tbody></table></div><div class="mut" style="font-size:11.5px;margin-top:8px">'+S.rows.length+' \u0633\u062c\u0644</div></div>';
  }
  scr.innerHTML=h;
  var q=document.getElementById('v705q');
  if(q){var t=null;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){S.q=String(q.value||'').trim();load(k)},350)})}
  var ad=document.getElementById('v705add');
  if(ad)ad.addEventListener('click',function(){form(k,null)});
  var rl=document.getElementById('v705reload');
  if(rl)rl.addEventListener('click',function(){load(k)});
 }

 function load(k){
  var S=st(k),sp=BY[k];
  if(!window.SB||typeof SB.rpc!=='function'){S.err='\u0645\u0641\u064a\u0634 \u0627\u062a\u0635\u0627\u0644 \u0628\u0627\u0644\u062f\u0627\u062a\u0627\u0628\u064a\u0632';render(k);return}
  S.busy=true;S.err='';render(k);
  var p;
  try{p=SB.rpc(sp.listRpc,{p_search:S.q||null,p_page:1,p_size:200})}
  catch(e){S.busy=false;S.err='\u0646\u062f\u0627\u0621 \u0627\u0644\u0642\u0627\u064a\u0645\u0629 \u0641\u0634\u0644: '+errText(e);render(k);return}
  p.then(function(res){S.busy=false;S.rows=rowsOf(res);render(k)})
   .catch(function(e){S.busy=false;S.err='\u0627\u0644\u0642\u0627\u064a\u0645\u0629 \u0641\u0634\u0644\u062a: '+human(errText(e));render(k);console.error('[v705] list',k,e)});
 }

 function form(k,idx){
  var sp=BY[k],S=st(k);
  var rec=(idx==null)?null:S.rows[idx];
  var old=document.getElementById('v705dlg'); if(old)old.remove();
  var w=document.createElement('div'); w.id='v705dlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10000;padding:50px 12px;overflow:auto';
  var body=sp.fields.map(function(f){
   var v=rec?(rec[f.key]):'';
   if(f.t==='bool'){
    return '<label style="display:flex;align-items:center;gap:8px;margin:8px 0;font-size:13.5px"><input type="checkbox" data-v705f="'+f.key+'" '+(rec?(v===true?'checked':''):(f.key==='active'?'checked':''))+'> '+esc(f.l)+'</label>';
   }
   if(f.t==='int')return '<div class="field2" style="margin-bottom:10px"><label>'+esc(f.l)+'</label><input class="ctl" type="number" data-v705f="'+f.key+'" value="'+esc(v==null?'':v)+'"></div>';
   return '<div class="field2" style="margin-bottom:10px"><label>'+esc(f.l)+(f.req?' *':'')+'</label><input class="ctl" data-v705f="'+f.key+'" value="'+esc(v==null?'':v)+'"></div>';
  }).join('');
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(520px,96vw)">'+
   '<b style="font-size:15px">'+(rec?'\u062a\u0639\u062f\u064a\u0644':'\u0625\u0636\u0627\u0641\u0629')+' \u2014 '+esc(sp.t)+'</b>'+
   '<div style="margin-top:12px">'+body+'</div>'+
   '<div id="v705err" style="color:#dc2626;font-size:12.5px;min-height:18px;margin-top:6px"></div>'+
   '<div style="margin-top:12px;display:flex;gap:8px"><button class="b p" data-v705save="1" type="button">\u062d\u0641\u0638</button>'+
   '<button class="b" data-v705x="1" type="button">\u0631\u062c\u0648\u0639</button></div></div>';
  document.body.appendChild(w);
  w.addEventListener('click',function(e){
   if(e.target===w||e.target.closest('[data-v705x]')){w.remove();return}
   if(e.target.closest('[data-v705save]'))save(k,rec,w);
  });
 }

 function save(k,rec,w){
  var sp=BY[k];
  var vals705={};
  var err=w.querySelector('#v705err');
  var args={p_id:rec?String(rec.id):null};
  var bad='';
  sp.fields.forEach(function(f){
   var el=w.querySelector('[data-v705f="'+f.key+'"]');
   if(!el)return;
   var v;
   if(f.t==='bool')v=!!el.checked;
   else if(f.t==='int'){v=String(el.value||'').trim();v=v===''?0:Number(v);if(!isFinite(v))bad=f.l+' \u0644\u0627\u0632\u0645 \u064a\u0643\u0648\u0646 \u0631\u0642\u0645'}
   else{v=String(el.value||'').trim();if(f.req&&!v)bad=f.l+' \u0645\u0637\u0644\u0648\u0628'}
   args['p_'+f.key]=v;
   vals705[f.key]=v;
  });
  if(bad){err.textContent=bad;try{window.__btnUnlock&&window.__btnUnlock()}catch(e){};return}
  var btn=w.querySelector('[data-v705save]');
  btn.disabled=true;
  var p;
  try{p=SB.rpc(sp.saveRpc,args)}
  catch(e){btn.disabled=false;err.textContent='\u0646\u062f\u0627\u0621 \u0627\u0644\u062d\u0641\u0638 \u0641\u0634\u0644: '+errText(e);return}
  p.then(function(res){
   btn.disabled=false;
   var o=Array.isArray(res)?res[0]:(res||{});
   if(o&&o.ok===false){err.textContent='\u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u0631\u0641\u0636\u062a: '+human(String(o.message||o.error||'\u0645\u0631\u0641\u0648\u0636'));return}
   /* v748: مفيش «اتحفظ» غير بعد قراءة تانية تلقى الصف */
   var _want='';
   sp.fields.forEach(function(f){ if(!_want&&f.req){ _want=String(vals705[f.key]==null?'':vals705[f.key]).trim() } });
   /* v848: لو الرد فيه الصف المحفوظ نفسه، مش محتاجين قراءة تانية */
   var _saved=(o&&(o.promotion||o.row||o.saved||o.data))||null;
   if(_saved&&(_saved.id||_saved.code)){
    say(rec?'\u0627\u062a\u062d\u0641\u0638 \u0627\u0644\u062a\u0639\u062f\u064a\u0644':'\u0627\u062a\u0636\u0627\u0641 \u0627\u0644\u0633\u062c\u0644');
    w.remove(); load(k); return;
   }
   var _probe;
   try{_probe=SB.rpc(sp.listRpc,{p_search:null,p_page:1,p_size:200})}catch(e4){_probe=Promise.resolve(null)}
   Promise.resolve(_probe).then(function(fresh){
    var list=rowsOf(fresh),hit=false;
    if(!list.length){btn.disabled=false;say('\u0627\u062a\u062d\u0641\u0638 \u2014 \u0627\u0644\u0642\u0627\u064a\u0645\u0629 \u0644\u0633\u0647 \u0641\u0627\u0636\u064a\u0629 \u0644\u0623\u0646 \u0645\u0641\u064a\u0634 \u0633\u062c\u0644\u0627\u062a');w.remove();load(k);return}
    for(var i4=0;i4<list.length;i4++){
     var cand=list[i4];
     if(rec&&String(cand.id||'')===String(rec.id||'')){hit=true;break}
     if(_want&&String(cand.name||cand.code||'').trim()===_want){hit=true;break}
    }
    if(!hit){
     btn.disabled=false;
     err.innerHTML='<b>الحفظ ما وصلش للقاعدة.</b> النداء رجع من غير خطأ بس الصف مش موجود في القايمة بعد الحفظ.';
     console.error('[v748] save not persisted',k,res);
     return;
    }
    say(rec?'\u0627\u062a\u062d\u0641\u0638 \u0627\u0644\u062a\u0639\u062f\u064a\u0644':'\u0627\u062a\u0636\u0627\u0641 \u0627\u0644\u0633\u062c\u0644');
    w.remove();
    load(k);
   });
  }).catch(function(e){
   btn.disabled=false;
   err.textContent='\u0645\u0642\u062f\u0631\u0646\u0627\u0634 \u0646\u062d\u0641\u0638: '+human(errText(e));
   console.error('[v705] save',k,e);
  });
 }

 function askDel(k,idx){
  var sp=BY[k],S=st(k),rec=S.rows[idx];
  if(!rec)return;
  var nm=String(rec.name||rec.code||'');
  var old=document.getElementById('v705dlg2'); if(old)old.remove();
  var w=document.createElement('div'); w.id='v705dlg2';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10000;padding:60px 12px;overflow:auto';
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(480px,96vw)">'+
   '<b style="font-size:15px">\u062d\u0630\u0641 \u00ab'+esc(nm)+'\u00bb</b>'+
   '<div style="margin-top:10px;font-size:13.5px;line-height:1.9">\u0647\u064a\u062a\u0645 \u0627\u0644\u062d\u0630\u0641. \u0644\u0648 \u0627\u0644\u0633\u062c\u0644 \u0645\u0631\u0628\u0648\u0637 \u0628\u0628\u064a\u0627\u0646\u0627\u062a \u062a\u0627\u0646\u064a\u0629\u060c \u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u0647\u062a\u0631\u0641\u0636 \u0648\u0647\u0646\u0639\u0631\u0636 \u0627\u0644\u0633\u0628\u0628.</div>'+
   '<div id="v705derr" style="color:#dc2626;font-size:12.5px;min-height:18px;margin-top:8px"></div>'+
   '<div style="margin-top:12px;display:flex;gap:8px"><button class="b p" data-v705dok="1" type="button">\u062a\u0623\u0643\u064a\u062f \u0627\u0644\u062d\u0630\u0641</button>'+
   '<button class="b" data-v705dx="1" type="button">\u0631\u062c\u0648\u0639</button></div></div>';
  document.body.appendChild(w);
  w.addEventListener('click',function(e){
   if(e.target===w||e.target.closest('[data-v705dx]')){w.remove();return}
   if(!e.target.closest('[data-v705dok]'))return;
   var err=w.querySelector('#v705derr');
   var b=w.querySelector('[data-v705dok]'); b.disabled=true;
   var p;
   try{p=SB.rpc(sp.delRpc,{p_id:String(rec.id)})}
   catch(e2){b.disabled=false;err.textContent='\u0646\u062f\u0627\u0621 \u0627\u0644\u062d\u0630\u0641 \u0641\u0634\u0644: '+errText(e2);return}
   p.then(function(res){
    var o=Array.isArray(res)?res[0]:(res||{});
    if(o&&o.ok===false){b.disabled=false;err.textContent='\u0627\u0644\u0642\u0627\u0639\u062f\u0629 \u0631\u0641\u0636\u062a: '+human(String(o.message||o.error||'\u0645\u0631\u0641\u0648\u0636'));return}
    say('\u0627\u062a\u062d\u0630\u0641 \u0627\u0644\u0633\u062c\u0644');
    w.remove();load(k);
   }).catch(function(e3){
    b.disabled=false;
    err.textContent='\u0645\u0642\u062f\u0631\u0646\u0627\u0634 \u0646\u062d\u0630\u0641: '+human(errText(e));
    console.error('[v705] delete',k,e3);
   });
  });
 }

 function wired(k){
  var scr=document.getElementById('screen');
  if(!scr||scr.getAttribute('data-v705')===k)return;
  scr.setAttribute('data-v705',k);
  scr.addEventListener('click',function(e){
   var t=e.target;
   if(!t||!t.closest)return;
   var ed=t.closest('[data-v705edit]');
   if(ed){e.preventDefault();e.stopPropagation();form(k,Number(ed.getAttribute('data-v705edit')));return}
   var dl=t.closest('[data-v705del]');
   if(dl){e.preventDefault();e.stopPropagation();askDel(k,Number(dl.getAttribute('data-v705del')));return}
  });
 }

 function boot(k){
  var S=st(k);
  /* v749: فلتر البحث ميفضلش شغال من شاشة تانية */
  try{ if(S.q){S.q=''} var _q=document.getElementById('v705q'); if(_q&&_q.value){_q.value=''} }catch(e){console.warn('[v749] q reset',e)}
  if(!S.rows.length&&!S.busy)load(k); else {render(k);}
  wired(k);
 }

 /* v749: توست الشاشة اللي قبلها ميفضلش ظاهر */
 try{
  if(!window.__v749t){
   window.__v749t=1;
   var _oo=window.openRoute;
   if(typeof _oo==='function'){
    window.openRoute=function(){
     try{var _t=document.getElementById('toast');if(_t){_t.hidden=true;_t.textContent=''}}catch(e){console.warn('[v749] toast',e)}
     return _oo.apply(this,arguments);
    };
   }
  }
 }catch(e){console.warn('[v749] wrap',e)}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v705){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(BY[r]){setTimeout(function(){boot(r)},120);setTimeout(function(){wired(r)},600)}
   return ret;
  };
  try{_o.__v705=1}catch(e){console.warn('[v705] flag',e)}
 }
 window.__v705SPECS=SPECS;
 /* تسجيل المسارات في PAGES عشان مايطلعش توست «الشاشة لسه مااتبنتش» */
 try{
  if(typeof PAGES==='object'&&PAGES){
   SPECS.forEach(function(sp){
    if(!PAGES[sp.r])PAGES[sp.r]={t:sp.t,up:'crm-dashboard',html:function(){return '<div id="v705host"></div>'}};
   });
  }
 }catch(e){console.warn('[v705] pages',e)}
})();


;

/* v706c: ضبط المصنع كامل لشاشة البيع — كل خانة بتشارك في الحساب، مش اللي فاكره بس */
(function(){
 if(window.__v706pos)return; window.__v706pos=1;
 function warn(t,e){try{console.warn('[v706] '+t,e)}catch(_){try{window.__swallow&&window.__swallow('L31953',_)}catch(_){}}}
 var KEEP={posPay:1,posPayMethod:1,posWh:1,posTrea:1,posTreaDefault:1,posCashier:1};
 var _r=window.__posReset;
 window.__posReset=function(){
  var ok=false;
  try{ok=_r?_r():false}catch(e){warn('prev reset',e)}
  var scr=document.getElementById('screen');
  if(scr){
   var list=scr.querySelectorAll('input,select,textarea');
   [].slice.call(list).forEach(function(el){
    var id=String(el.id||'');
    if(el.type==='hidden'||el.disabled||KEEP[id])return;
    try{
     if(el.tagName==='SELECT'){ if(el.options.length)el.selectedIndex=0; }
     else el.value='';
     el.dispatchEvent(new Event('input',{bubbles:true}));
     el.dispatchEvent(new Event('change',{bubbles:true}));
    }catch(e){warn('field '+id,e)}
   });
   ['posQty'].forEach(function(id){
    var q=document.getElementById(id);
    if(q){q.value='1';try{q.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){warn('qty',e)}}
   });
   var lbl=document.getElementById('posDiscAmt');
   if(lbl)lbl.textContent='مفيش خصم';
  }
  try{ if(window.__pos&&typeof window.__pos.clear==='function')window.__pos.clear() }catch(e){warn('cart clear',e)}
  try{ if(typeof window.__posNewSale==='function')window.__posNewSale() }catch(e){warn('new sale',e)}
  try{ if(typeof window.__rcptClear==='function')window.__rcptClear() }catch(e){warn('rcpt clear',e)}
  try{ window.__posPaid=null; var _pi=document.getElementById('v704paid'); if(_pi)_pi.value=''; var _pc=document.getElementById('v704change'); if(_pc)_pc.textContent=''; }catch(e){warn('paid clear',e)}
  try{ if(typeof window.__posRefreshTotals==='function')window.__posRefreshTotals() }catch(e){warn('totals',e)}
  return true;
 };
})();

;

/* v707: شاشات البيانات الرئيسية الباقية — قالب واحد: جدول + بحث + إضافة/تعديل/حذف + تحقق عربي */
(function(){
 if(window.__v707)return; window.__v707=1;

 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v707]',m)}catch(e){console.warn('[v707] toast',e)}}
 function E(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
 function rows(res){
  if(res==null)return [];
  if(typeof res==='string'){ try{res=JSON.parse(res)}catch(e){console.warn('[v710] rows parse',e);return []} }
  if(Array.isArray(res))return res;
  var cands=[res.rows,res.data,res.items,res.result,res.records,res.list];
  for(var i=0;i<cands.length;i++){
   var c=cands[i];
   if(Array.isArray(c))return c;
   if(c&&typeof c==='object'){
    var c2=[c.rows,c.data,c.items,c.result];
    for(var j=0;j<c2.length;j++){if(Array.isArray(c2[j]))return c2[j]}
   }
  }
  /* v713: أي رد فيه مصفوفة (زي {ok:true, promotions:[]}) نعتبرها القايمة */
  if(typeof res==='object'){
   var keys=Object.keys(res);
   for(var q=0;q<keys.length;q++){ if(Array.isArray(res[keys[q]]))return res[keys[q]] }
  }
  if(res.data&&typeof res.data==='object'&&(res.data.id||res.data.record_id))return [res.data];
  if(res.id||res.record_id)return [res];
  return [];
 }
 /* v710: المفتاح مش دايمًا اسمه id */
 function idOf(o){
  if(!o)return '';
  var ks=['id','record_id','uuid','pk','_id','ID'];
  for(var i=0;i<ks.length;i++){var v=o[ks[i]];if(v!=null&&String(v).trim()!=='')return String(v)}
  if(o.data&&typeof o.data==='object'){
   for(var j=0;j<ks.length;j++){var w=o.data[ks[j]];if(w!=null&&String(w).trim()!=='')return String(w)}
  }
  return '';
 }
 /* v714: قراءة موحّدة — المفتاح بالاسمين snake_case و camelCase */
 function camel(k){return String(k).replace(/_([a-z])/g,function(_,c){return c.toUpperCase()})}
 function snake(k){return String(k).replace(/([A-Z])/g,function(_,c){return '_'+c.toLowerCase()})}
 function val(o,k){
  if(!o)return undefined;
  if(o[k]!==undefined&&o[k]!==null)return o[k];
  var c=camel(k); if(o[c]!==undefined&&o[c]!==null)return o[c];
  var s2=snake(k); if(o[s2]!==undefined&&o[s2]!==null)return o[s2];
  return undefined;
 }
 function keysOf(o){try{return Object.keys(o||{}).slice(0,12).join(', ')}catch(e){return '?'}}
 function errText(e){
  if(!e)return 'مرفوض';
  var p=[e.message,e.details,e.hint].filter(function(x){return x&&String(x).trim()});
  return p.length?String(p[0]):'مرفوض';
 }
 function human(m){
  m=String(m||'').trim();
  if(!m)return 'مرفوض';
  if(/duplicate key|unique/i.test(m)){
  var _c2=(String(m).match(/unique constraint\s+"([^"]+)"/i)||[])[1]||'';
  return 'القاعدة رفضت: قيمة مكرّرة على قيد فريد'+(_c2?(' — القيد: '+_c2):'')+'. غيّر القيمة، أو عدّل السجل الموجود بدل ما تضيف واحد جديد.';
 }
  if(/violates foreign key/i.test(m))return window.__dbMsg(m);
  if(/permission|صلاحي/i.test(m))return 'مش عندك صلاحية للعملية دي';
  if(/jwt|token|expired/i.test(m))return 'الجلسة انتهت — سجّل الدخول تاني';
  return m;
 }
 function dmy(v){
  if(!v)return '—';
  try{ if(typeof window.fmtDate==='function'){var o=window.fmtDate(v); if(o)return o} }catch(e){console.warn('[v707] fmtDate',e)}
  var t=String(v).slice(0,10);
  var m=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m?(m[3]+'/'+m[2]+'/'+m[1]):String(v);
 }
 function num(v){var n=Number(String(v==null?'':v).replace(/,/g,''));return isFinite(n)?n:null}

 var FKLAB=['name_ar','full_name','name','account_label','label','code','title'];
 function labelOf(o){
  for(var i=0;i<FKLAB.length;i++){var k=FKLAB[i];if(o&&o[k]!=null&&String(o[k]).trim())return String(o[k])}
  return o&&o.id?String(o.id).slice(0,8)+'…':'—'
 }

 var SPECS=[
  {r:'m-cities',t:'المدن',base:'city',
   del:{rpc:'rpc_city_delete'},
   list:{rpc:'rpc_cities_list',args:function(){return {}}},
   save:{rpc:'rpc_city_save',mode:'jsonb',key:'p_city'},
   fields:[{k:'name_ar',l:'اسم المدينة',t:'text',req:1,col:1},
           {k:'name_en',l:'الاسم بالإنجليزي',t:'text',col:1},
           {k:'country_id',l:'الدولة',t:'fk',fk:{rpc:'rpc_countries_list',args:function(){return {}}},col:1},
           {k:'is_active',l:'مفعّلة',t:'bool',def:1}]},
  {r:'m-countries',t:'الدول',base:'country',
   del:{rpc:'rpc_country_delete'},
   list:{rpc:'rpc_countries_list',args:function(){return {}}},
   save:{rpc:'rpc_country_save',mode:'jsonb',key:'p_country'},
   fields:[{k:'name_ar',l:'اسم الدولة',t:'text',req:1,col:1},
           {k:'name_en',l:'الاسم بالإنجليزي',t:'text',col:1},
           {k:'code',l:'كود الدولة',t:'text',col:1},
           {k:'currency_code',l:'العملة',t:'text',col:1},
           {k:'dial_code',l:'كود الاتصال',t:'text',col:1},
           {k:'is_active',l:'مفعّلة',t:'bool',def:1}]},
  {r:'m-asset-categories',t:'تصنيفات الأصول',base:'asset_category',
   del:{rpc:'rpc_asset_category_delete'},
   list:{rpc:'rpc_asset_categories_list',args:function(q){return {p_search:q||null,p_page:1,p_size:200}}},
   save:{rpc:'rpc_asset_category_save',mode:'params'},
   fields:[{k:'code',l:'الكود',t:'text',col:1},
           {k:'name',l:'اسم التصنيف',t:'text',req:1,col:1},
           {k:'useful_life_months',l:'العمر الافتراضي (شهور)',t:'int',col:1,def:36},
           {k:'depreciation_method',l:'طريقة الإهلاك',t:'sel',lookup:'asset_categories.depreciation_method',col:1},
           {k:'frequency_of_depreciation',l:'عدد الشهور بين كل قسط',t:'int',col:1,def:1,pos:1,cond:{field:'depreciation_method',notMatch:'يدوي'}},
           {k:'total_number_of_depreciations',l:'عدد الأقساط (فاضي = من العمر)',t:'int',col:1,pos:1,cond:{field:'depreciation_method',notMatch:'يدوي'}},
           {k:'rate_of_depreciation',l:'نسبة الإهلاك %',t:'num',col:1,min:0,max:100,cond:{field:'depreciation_method',match:'متناقص|متناقض|مضاعف'}},
           {k:'depreciation_start_date',l:'تاريخ أول قسط (فاضي = تاريخ الشراء)',t:'date',col:1},
           {k:'notes',l:'ملاحظات',t:'area'}]},
  {r:'m-expense-categories',t:'تصنيفات المصروفات',base:'expense_category',
   del:{rpc:'rpc_expense_category_delete'},
   stateCol:true,stateKey:'active',
   list:{rpc:'rpc_expense_categories_list',args:function(q,S){return {p_search:q||null,p_include_inactive:!!(S&&S.inactive),p_page:1,p_size:200}}},
   save:{rpc:'rpc_expense_category_save',mode:'params'},
   fields:[{k:'code',l:'الكود',t:'text',col:1},
           {k:'name',l:'اسم التصنيف',t:'text',req:1,col:1},
           {k:'account_id',l:'حساب المصروف',t:'fk',col:1,
            fk:{rpc:'rpc_accounts_picker',args:function(){return {p_search:null,p_type:null}},
                filter:function(o){ /* v1037: الفلتر القديم كان على account_type==='مصروفات' بالحرف فبيسقط حسابات كتير */ if(!o||o.is_group===true)return false; var ty=String(o.account_type||''); var _isExp=(ty.indexOf('مصروف')>-1)||(String(o.code||'').indexOf('5.')===0)||(String(o.code||'')==='5'); if(_isExp && o.is_active===false){ try{ o.name=(o.name||o.code||'')+' (معطل)' }catch(_){} } return _isExp; }}},
           {k:'is_active',l:'مفعّل',t:'bool',def:1,from:'active'}]},
  {r:'m-leave-types',t:'أنواع الإجازات',base:'hr_leave_type',
   list:{rpc:'rpc_hr_leave_types_list',args:function(q){return {p_search:q||null,p_page:1,p_size:200}}},
   save:{rpc:'rpc_hr_leave_type_save',mode:'params'},
   del:{rpc:'rpc_hr_leave_type_delete'},
   fields:[{k:'code',l:'الكود',t:'text',col:1},
           {k:'name',l:'نوع الإجازة',t:'text',req:1,col:1},
           {k:'annual_days',l:'أيام في السنة',t:'num',col:1,def:0},
           {k:'is_paid',l:'مدفوعة',t:'bool',def:1},
           {k:'is_active',l:'مفعّل',t:'bool',def:1},
           {k:'notes',l:'ملاحظات',t:'area'}]},
  {r:'m-operations',t:'العمليات',base:'operation',
   list:{rpc:'rpc_operations_list',args:function(q){return {p_search:q||null}}},
   save:{rpc:'rpc_operation_save',mode:'params'},
   del:{rpc:'rpc_operation_delete',reason:1},
   fields:[{k:'name',l:'اسم العملية',t:'text',req:1,col:1},
           {k:'workstation_id',l:'محطة العمل',t:'fk',fk:{rpc:'rpc_workstations_list',args:function(){return {p_search:null}}},col:1},
           {k:'notes',l:'ملاحظات',t:'area'}]},
  {r:'m-applicants',t:'المتقدمون للوظائف',base:'hr_applicant',
   list:{rpc:'rpc_hr_applicants_list',args:function(q){return {p_search:q||null,p_page:1,p_size:200}}},
   save:{rpc:'rpc_hr_applicant_save',mode:'params'},
   del:{rpc:'rpc_hr_applicant_delete'},
   fields:[{k:'name',l:'الاسم',t:'text',req:1,col:1},
           {k:'phone',l:'التليفون',t:'text',col:1},
           {k:'email',l:'البريد',t:'text',col:1},
           {k:'position',l:'الوظيفة المتقدم لها',t:'text',col:1},
           {k:'department_id',l:'القسم',t:'fk',fk:{rpc:'rpc_hr_departments_list',args:function(){return {p_search:null,p_page:1,p_size:200}}},col:1},
           {k:'source',l:'مصدر التقديم',t:'lsel'},
           {k:'status',l:'الحالة',t:'sel',lookup:'hr_applicants.status',col:1},
           {k:'applied_at',l:'تاريخ التقديم',t:'date',col:1},
           {k:'expected_salary',l:'الراتب المتوقع',t:'num',col:1},
           {k:'notes',l:'ملاحظات',t:'area'}]},
  {r:'m-leaves',t:'الإجازات',base:'hr_leave',
   list:{rpc:'rpc_hr_leaves_list',args:function(q){return {p_search:q||null,p_page:1,p_size:200}}},
   save:{rpc:'rpc_hr_leave_save',mode:'params'},
   del:{rpc:'rpc_hr_leave_delete'},
   fields:[{k:'employee_id',l:'الموظف',t:'fk',req:1,fk:{rpc:'rpc_employees_list',args:function(){return {p_search:null,p_page:1,p_size:200}}},col:1},
           {k:'leave_type_id',l:'نوع الإجازة',t:'fk',fk:{rpc:'rpc_hr_leave_types_list',args:function(){return {p_search:null,p_page:1,p_size:200}}},col:1},
           {k:'from_date',l:'من تاريخ',t:'date',req:1,col:1},
           {k:'to_date',l:'إلى تاريخ',t:'date',req:1,col:1},
           {k:'reason',l:'السبب',t:'text',col:1},
           {k:'notes',l:'ملاحظات',t:'area'}]},
  {r:'m-hr-promotions',t:'ترقيات الموظفين',base:'hr_promotion',
   list:{rpc:'rpc_hr_promotions_list',args:function(q){return {p_search:q||null,p_page:1,p_size:200}}},
   save:{rpc:'rpc_hr_promotion_save',mode:'params'},
   del:{rpc:'rpc_hr_promotion_delete'},
   apply:{rpc:'rpc_hr_promotion_apply',label:'تنفيذ الترقية'},
   fields:[{k:'employee_id',l:'الموظف',t:'fk',req:1,fk:{rpc:'rpc_employees_list',args:function(){return {p_search:null,p_page:1,p_size:200}}},col:1},
           {k:'to_grade_id',l:'الدرجة الجديدة',t:'fk',fk:{rpc:'rpc_hr_grades_list',args:function(){return {p_search:null,p_page:1,p_size:200}}},col:1},
           {k:'new_salary',l:'الراتب الجديد',t:'num',col:1},
           {k:'effective_date',l:'تاريخ السريان',t:'date',col:1},
           {k:'status',l:'الحالة',t:'sel',lookup:'hr_promotions.status',col:1},
           {k:'reason',l:'السبب',t:'area'},
           {k:'notes',l:'ملاحظات',t:'area'}]},
  {r:'m-promotions',t:'العروض والخصومات',base:'promotion',
   del:{rpc:'rpc_promotion_delete'},
   list:{rpc:'rpc_promotions_list',args:function(q,S){return {p_active_only:!(S&&S.inactive)}}},
   save:{rpc:'rpc_promotion_save',mode:'params'},
   softDelete:true,
   statusFn:function(x){ if(x.running_now===true)return 'سارٍ الآن'; return (x.active===false?'مقفول':'مفعّل'); },
   extraCols:[{l:'التفاصيل',fn:function(x){
     if(String(x.kind||'')==='buy_x_get_y'){var b=Number(x.buy_qty||0),f=Number(x.free_qty||0);return (b||f)?('اشترِ '+b+' وخُد '+f+' مجانًا'):'لم يُسجَّل'}
     if(String(x.kind||'')==='seasonal_discount'){var p=x.discount_pct;return (p==null||p==='')?'لم يُسجَّل':('خصم '+Number(p)+'%')}
     return 'لم يُسجَّل';
   }}],
   fields:[{k:'name',l:'اسم العرض',t:'text',req:1,col:1},
           {k:'kind',l:'النوع',t:'sel',req:1,col:1,lookup:'promotions.kind'},
           {k:'scope',l:'النطاق',t:'sel',col:1,def:'variant',lookup:'promotions.scope'},
           {k:'scope_value',l:'الهدف',t:'dep',col:1,cond0:'scope',
            bySource:{
             variant:{rpc:'rpc_items_list',args:{p_search:null,p_category_code:null,p_warehouse_id:null,p_status:null,p_low_stock:null,p_sort:null,p_dir:null,p_page:1,p_size:200,p_supplier_id:null,p_code:null,p_after_code:null},val:'code',label:'name'},
             product:{rpc:'rpc_items_list',args:{p_search:null,p_category_code:null,p_warehouse_id:null,p_status:null,p_low_stock:null,p_sort:null,p_dir:null,p_page:1,p_size:200,p_supplier_id:null,p_code:null,p_after_code:null},val:'code',label:'name'},
             category:{rpc:'rpc_item_groups_list',args:{p_search:null,p_type:null,p_page:1,p_size:200},val:'code',label:'name'}
            }},
           {k:'discount_pct',l:'نسبة الخصم %',t:'num',def:0,cond:{field:'kind',in:['seasonal_discount']}},
           {k:'buy_qty',l:'اشترِ (كمية)',t:'num',def:0,cond:{field:'kind',in:['buy_x_get_y']}},
           {k:'free_qty',l:'خُد مجانًا (كمية)',t:'num',def:0,cond:{field:'kind',in:['buy_x_get_y']}},
           {k:'start_date',l:'من تاريخ',t:'date',col:1},
           {k:'end_date',l:'إلى تاريخ',t:'date',col:1},
           {k:'active',l:'مفعّل',t:'bool',def:1},
           {k:'notes',l:'ملاحظات',t:'area'}]},
  {r:'m-store-connections',t:'ربط المتاجر',base:'store_connection',
   list:{rpc:'rpc_store_connections_list',args:function(){return {p_store_id:null}}},
   save:{rpc:'rpc_store_connection_save',mode:'jsonb',key:'p_connection'},
   del:{rpc:'rpc_store_connection_delete',reason:1},
   fields:[{k:'store_id',l:'المتجر',t:'fk',req:1,fk:{rpc:'rpc_stores_list',args:function(){return {}}},col:1},
           {k:'provider',l:'المزوّد',t:'text',req:1,col:1},
           {k:'account_label',l:'اسم الحساب',t:'text',col:1},
           {k:'status',l:'الحالة',t:'sel',lookup:'store_connections.status',col:1},
           {k:'last_sync_at',l:'آخر مزامنة',t:'date',col:1},
           {k:'last_error',l:'آخر خطأ',t:'area'}]}
 ];

 var BY={}, ST={};
 SPECS.forEach(function(sp){BY[sp.r]=sp});

 function st(k){if(!ST[k])ST[k]={rows:[],q:'',busy:false,err:'',fks:{},inactive:false};return ST[k]}

 function stateKeyOf(sp,rows){
  if(sp&&sp.stateKey)return sp.stateKey;
  var r=rows&&rows[0]; if(!r)return null;
  if('is_active' in r)return 'is_active';
  if('active' in r)return 'active';
  return null;
 }
 function stateCell(x,sp){
  var k=(sp&&sp.stateKey)||'active';
  var v=val(x,k);
  if(v===false||String(v)==='false')return '<span style="color:#b91c1c;font-weight:600">مقفول</span>';
  if(v===true||String(v)==='true')return '<span style="color:#15803d">مفعّل</span>';
  return '<span class="mut">لم يُسجَّل</span>';
 }
 function listRpc(sp,S){
  var a={};
  try{a=sp.list.args?sp.list.args(S.q,S):{}}catch(e){console.warn('[v707] args',e);a={}}
  return SB.rpc(sp.list.rpc,a);
 }

 /* v711: لو أسماء الحقول الراجعة مختلفة عن اللي الشاشة بتعرفها، نعرض الأعمدة الحقيقية بدل «—» */
 var LBL={employee_id:'الموظف',leave_type_id:'نوع الإجازة',from_date:'من تاريخ',to_date:'إلى تاريخ',
  start_date:'من تاريخ',end_date:'إلى تاريخ',employee_name:'الموظف',leave_type_name:'نوع الإجازة',
  department_id:'القسم',department_name:'القسم',account_id:'الحساب',account_name:'الحساب',
  country_id:'الدولة',country_name:'الدولة',workstation_id:'محطة العمل',workstation_name:'محطة العمل',
  project_id:'المشروع',project_name:'المشروع',to_grade_id:'الدرجة',grade_name:'الدرجة',
  store_id:'المتجر',store_name:'المتجر',name_ar:'الاسم',name:'الاسم',code:'الكود',
  annual_days:'أيام في السنة',annual_days_balance:'الرصيد',status:'الحالة',reason:'السبب',
  applied_at:'تاريخ التقديم',expected_salary:'الراتب المتوقع',new_salary:'الراتب الجديد',
  effective_date:'تاريخ السريان',due_date:'تاريخ الاستحقاق',amount:'المبلغ',
  useful_life_months:'العمر الافتراضي',depreciation_method:'طريقة الإهلاك',
  provider:'المزوّد',account_label:'اسم الحساب',last_sync_at:'آخر مزامنة',is_active:'مفعّل'};
 function autoCols(sp,row){
  if(!row)return [];
  var skip={id:1,record_id:1,uuid:1,pk:1,created_at:1,updated_at:1,company_id:1,deleted_at:1};
  var out=[];
  Object.keys(row).forEach(function(k){
   if(skip[k])return;
   var f=null;
   for(var i=0;i<sp.fields.length;i++){if(sp.fields[i].k===k){f=sp.fields[i];break}}
   if(f){out.push(f);return}
   var v=row[k];
   var t=(v===true||v===false)?'bool':(/date|_at$/.test(k)?'date':(/amount|salary|days|qty|total|price/.test(k)?'num':'text'));
   out.push({k:k,l:LBL[k]||k,t:t,col:1});
  });
  return out.slice(0,7);
 }
 function render(k){
  var S=st(k),sp=BY[k],scr=document.getElementById('screen');
  if(!scr)return;
  var cols=sp.fields.filter(function(f){return f.col});
  var showState=!!(sp.stateCol||S.stateKey);
  sp.stateCol=showState;
  sp.stateKey=sp.stateKey||S.stateKey||'is_active';
  var first=S.rows&&S.rows[0];
  if(first){
   var known=0;
   cols.forEach(function(f){if(first[f.k]!==undefined)known++});
   if(!known)cols=autoCols(sp,first);
  }
  var h='<div class="phead"><div class="ptitle"><h2>'+E(sp.t)+'</h2><small class="mut">بيانات رئيسية</small></div>'+
   '<div class="acts"><div class="sbox" style="max-width:260px"><input id="v707q" placeholder="بحث..." value="'+E(S.q)+'" aria-label="بحث"></div>'+
   '<button class="b p" id="v707add" type="button">+ إضافة</button>'+
   (sp.stateCol?'<button class="b g" id="v707state" type="button">'+(S.inactive?'المفعّل بس':'عرض المقفول')+'</button>':'')+'<button class="b g" id="v707reload" type="button">تحديث</button></div></div>';
  if(S.err)h+='<div class="card sec" style="border-color:#fecaca;color:#991b1b;margin-bottom:10px">'+E(S.err)+'</div>';
  if(S.busy)h+='<div class="mut" style="padding:14px">بيتم التحميل…</div>';
  else if(!S.rows.length&&!S.err)h+='<div class="card sec mut" style="padding:22px;text-align:center">مفيش سجلات. اضغط «إضافة» لأول سجل.</div>';
  else{
   var XC=Array.isArray(sp.extraCols)?sp.extraCols:[];
   h+='<div class="card sec"><div class="tw"><table style="width:100%"><thead><tr>'+cols.map(function(f){return '<th>'+E(f.l)+'</th>'}).join('')+XC.map(function(c){return '<th>'+E(c.l)+'</th>'}).join('')+(sp.stateCol?'<th style="width:110px">الحالة</th>':'')+'<th style="width:150px"></th></tr></thead><tbody>';
   S.rows.forEach(function(x,i){
    h+='<tr>'+cols.map(function(f){
     var v=val(x,(f.from||f.k));
     if(f.t==='bool')return '<td>'+(v===true?'<span style="color:#15803d">نعم</span>':(v===false?'<span class="mut">لأ</span>':'<span class="mut">—</span>'))+'</td>';
     if(f.t==='date')return '<td dir="ltr">'+E(dmy(v))+'</td>';
     if(f.t==='fk'){var opt=(S.fks[f.k]||[]).filter(function(o){return String(o.id)===String(v)})[0];return '<td>'+E(opt?labelOf(opt):(v?String(v).slice(0,8)+'…':'—'))+'</td>'}
     if(f.k==='employee_id'||f.k==='leave_type_id'||f.k==='country_id'||f.k==='workstation_id'||f.k==='project_id'||f.k==='store_id'||f.k==='account_id'||f.k==='to_grade_id'){
      var o2=(S.fks[f.k]||[]).filter(function(o){return String(idOf(o))===String(v)})[0];
      if(o2)return '<td>'+E(labelOf(o2))+'</td>';
     }
     if(v==null||v==='')return '<td><span class="mut">لم يُسجَّل</span></td>';
     return '<td><span dir="auto">'+E(v)+'</span></td>';
    }).join('')+XC.map(function(c){var t='';try{t=String(c.fn(x)==null?'':c.fn(x))}catch(e){};return '<td>'+E(t)+'</td>'}).join('')+(sp.stateCol?'<td>'+((typeof sp.statusFn==='function')?E(sp.statusFn(x)):stateCell(x,sp))+'</td>':'')+
     '<td style="white-space:nowrap"><button class="b sq g" type="button" data-v707edit="'+i+'" style="font-size:11px;padding:2px 7px">تعديل</button>'+
     (sp.apply?'<button class="b sq p" type="button" data-v707apply="'+i+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px">'+E(sp.apply.label)+'</button>':'')+
     (sp.del?'<button class="b sq g" type="button" data-v707del="'+i+'" style="font-size:11px;padding:2px 7px;margin-inline-start:6px">'+E((window.__v1379lab&&window.__v1379lab[typeof ROUTE!=="undefined"?ROUTE:""])||'حذف')+'</button>':'')+
     '</td></tr>';
   });
   h+='</tbody></table></div><div class="mut" style="font-size:11.5px;margin-top:8px">'+S.rows.length+' سجل</div></div>';
  }
  scr.innerHTML=h;
  var q=document.getElementById('v707q');
  if(q){var t=null;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){S.q=String(q.value||'').trim();load(k)},350)})}
  var ad=document.getElementById('v707add');if(ad)ad.addEventListener('click',function(){form(k,null)});
  var rl=document.getElementById('v707reload');if(rl)rl.addEventListener('click',function(){load(k)});
  var sg=document.getElementById('v707state');if(sg)sg.addEventListener('click',function(){S.inactive=!S.inactive;load(k)});
 }

 window.__v707Refresh=function(){
  try{ var r=route(); if(BY[r]){ render(r); } }catch(e){}
 };
 function load(k){
  var S=st(k),sp=BY[k];
  if(!window.SB||typeof SB.rpc!=='function'){S.err='مفيش اتصال بالداتابيز';render(k);return}
  S.busy=true;S.err='';render(k);
  var p;
  try{p=listRpc(sp,S)}
  catch(e){S.busy=false;S.err='نداء القايمة فشل: '+errText(e);render(k);return}
  Promise.resolve(p).then(function(res){
   S.busy=false;
   var all=rows(res);
   S.stateKey=stateKeyOf(sp,all);
   S.allRows=all;
   if(S.stateKey&&!S.inactive){ S.rows=all.filter(function(x){return val(x,S.stateKey)!==false}) }
   else { S.rows=all }
   render(k);return loadFks(k)})
   .catch(function(e){S.busy=false;S.err='القايمة فشلت: '+human(errText(e));render(k);console.error('[v707] list',k,e)});
 }

 function loadFks(k){
  var S=st(k),sp=BY[k];
  var jobs=sp.fields.filter(function(f){return f.t==='fk'&&f.fk}).map(function(f){
   if(S.fks[f.k])return Promise.resolve();
   var a={};try{a=f.fk.args?f.fk.args():{}}catch(e){console.warn('[v707] fkargs',e)}
   return SB.rpc(f.fk.rpc,a).then(function(res){var rr=rows(res);if(typeof f.fk.filter==='function'){try{rr=rr.filter(f.fk.filter)}catch(e5){console.warn('[v718] fk filter',e5)}}S.fks[f.k]=rr}).catch(function(e){
    S.fks[f.k]=[];console.warn('[v707] fk '+f.k,e);
    S.err='مقدرناش نحمّل قايمة «'+f.l+'»: '+human(errText(e));render(k);
   });
  });
  return Promise.all(jobs).then(function(){render(k)}).catch(function(e){console.warn('[v707] fks',e)});
 }

 function form(k,idx){
  var sp=BY[k],S=st(k);
  var rec=(idx==null)?null:S.rows[idx];
  var old=document.getElementById('v707dlg');if(old)old.remove();
  var w=document.createElement('div');w.id='v707dlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10000;padding:50px 12px;overflow:auto';
  var body=sp.fields.map(function(f){
   /* v851: القيمة الافتراضية كانت مش بتتطبق خالص — الحقل بيفتح فاضي حتى لو له def */
   var v=rec?val(rec,(f.from||f.k)):(f.def!=null?f.def:'');
   if(f.t==='bool'){
    var chk=rec?(v===true):!!f.def;
    return '<label style="display:flex;align-items:center;gap:8px;margin:8px 0;font-size:13.5px"><input type="checkbox" data-v707f="'+f.k+'" '+(chk?'checked':'')+'> '+E(f.l)+'</label>';
   }
   if(f.t==='dep'){
    return '<div class="field2" id="v707w-'+f.k+'" style="margin-bottom:10px"><label>'+E(f.l)+(f.req?' *':'')+'</label>'
     +'<select class="ctl" data-v707f="'+f.k+'" data-dep="1" data-nov751="1"><option value="">— اختر النوع الأول —</option></select>'
     +'<div class="mut" id="v707depnote-'+f.k+'" style="font-size:11px;margin-top:3px"></div></div>';
   }
   if(f.t==='sel'){
    var lk=(typeof window.lookupList==='function')?window.lookupList(f.lookup):null;
    var list=lk||(Array.isArray(f.opts)?f.opts:null);
    /* v849: المفتاح موجود في الرد ومفيهوش قيم ≠ المفتاح مش موجود */
    if(!list&&window.__LOOKUP&&Object.prototype.hasOwnProperty.call(window.__LOOKUP,f.lookup)){
     return '<div class="field2" id="v707w-'+f.k+'" style="margin-bottom:10px"><label>'+E(f.l)+(f.req?' *':'')+'</label><select class="ctl" data-v707f="'+f.k+'" data-dep="1"><option value="">— مفيش قيم مسجّلة للمفتاح —</option></select><div class="mut" style="font-size:11px;margin-top:3px">المفتاح <bdi dir="ltr">'+E(f.lookup)+'</bdi> موجود في الرد بس مفيهوش ولا قيمة</div></div>';
    }
    var inner2;
    if(list){
     inner2='<option value="">— اختر —</option>'+list.map(function(o){
      var vv=String(o.value==null?'':o.value);
      var ll=String(o.labelAr==null||o.labelAr===''?o.value:o.labelAr);
      return '<option value="'+E(vv)+'" '+(String(v||'')===vv?'selected':'')+'>'+E(ll)+'</option>';
     }).join('');
    } else if(window.__LOOKUP){
     /* المفتاح مش موجود في الرد — الحقل بيفضل نص حر، وبنقول اسم المفتاح وأقرب المفاتيح */
     var _near=[];
     try{
      var _tail=String(f.lookup||'').split('.').pop().toLowerCase();
      var _head=String(f.lookup||'').split('.')[0].toLowerCase();
      _near=Object.keys(window.__LOOKUP).filter(function(k){
       var p=String(k).toLowerCase().split('.');
       return p[1]===_tail||p[0]===_head;
      }).slice(0,5);
     }catch(e){}
     return '<div class="field2" style="margin-bottom:10px"><label>'+E(f.l)+(f.req?' *':'')+'</label><input class="ctl" data-v707f="'+f.k+'" value="'+E(v==null?(f.def!=null?f.def:''):v)+'">'
      +'<div class="mut" style="font-size:11px;margin-top:3px">قايمة الكاتالوج <bdi dir="ltr">'+E(f.lookup||'')+'</bdi> مش موجودة في الرد'+( _near.length?(' — مفاتيح قريبة: <bdi dir="ltr">'+E(_near.join(' · '))+'</bdi>'):' — مفيش مفاتيح قريبة')+'</div></div>';
    } else {
     inner2='<option value="">— بيتم تحميل القايمة… —</option>';
    }
    return '<div class="field2" id="v707w-'+f.k+'" style="margin-bottom:10px"><label>'+E(f.l)+(f.req?' *':'')+'</label><select class="ctl" data-v707f="'+f.k+'" data-dep="1">'+inner2+'</select></div>';
   }
   if(f.t==='lsel'){
    var ls=window.__LEADSRC||null;
    var inner3;
    if(ls&&ls.length){
     inner3='<option value="">— اختر —</option>'+ls.map(function(nn){
      return '<option value="'+E(nn)+'" '+(String(v||'')===nn?'selected':'')+'>'+E(nn)+'</option>';
     }).join('');
    } else inner3='<option value="">— بيتم تحميل القايمة… —</option>';
    return '<div class="field2" id="v707w-'+f.k+'" style="margin-bottom:10px"><label>'+E(f.l)+(f.req?' *':'')+'</label><select class="ctl" data-v707f="'+f.k+'" data-dep="1" data-lsel="1">'+inner3+'</select><div class="mut" id="v707lselnote-'+f.k+'" style="font-size:11px;margin-top:3px"></div></div>';
   }
   if(f.t==='fk'){
    var opts=S.fks[f.k]||[];
    var inner='<option value="">— اختر —</option>'+opts.map(function(o){
     return '<option value="'+E(o.id)+'" '+(String(v||'')===String(o.id)?'selected':'')+'>'+E(labelOf(o))+'</option>';
    }).join('');
    if(!opts.length)inner='<option value="">— مفيش عناصر متاحة —</option>';
    return '<div class="field2" style="margin-bottom:10px"><label>'+E(f.l)+(f.req?' *':'')+'</label><select class="ctl" data-v707f="'+f.k+'">'+inner+'</select></div>';
   }
   if(f.t==='area')return '<div class="field2" id="v707w-'+f.k+'" style="margin-bottom:10px"><label>'+E(f.l)+'</label><textarea class="ctl" data-v707f="'+f.k+'">'+E(v==null?'':v)+'</textarea></div>';
   if(f.t==='date')return '<div class="field2" style="margin-bottom:10px"><label>'+E(f.l)+(f.req?' *':'')+'</label><input class="ctl" type="date" dir="ltr" data-v707f="'+f.k+'" value="'+E(v?String(v).slice(0,10):'')+'"></div>';
   if(f.t==='int'||f.t==='num')return '<div class="field2" id="v707w-'+f.k+'" style="margin-bottom:10px"><label>'+E(f.l)+'</label><input class="ctl" type="number" dir="ltr" data-v707f="'+f.k+'" value="'+E(v==null?(f.def!=null?f.def:''):v)+'"></div>';
   return '<div class="field2" style="margin-bottom:10px"><label>'+E(f.l)+(f.req?' *':'')+'</label><input class="ctl" data-v707f="'+f.k+'" value="'+E(v==null?(f.def!=null?f.def:''):v)+'"></div>';
  }).join('');
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(560px,96vw)">'+
   '<b style="font-size:15px">'+(rec?'تعديل':'إضافة')+' — '+E(sp.t)+'</b>'+
   '<div style="margin-top:12px">'+body+'</div>'+
   '<div id="v707err" style="color:#dc2626;font-size:12.5px;min-height:18px;margin-top:6px"></div>'+
   '<div style="margin-top:12px;display:flex;gap:8px"><button class="b p" data-v707save="1" type="button">حفظ</button></div>';
     document.body.appendChild(w);
 try{window.__regModal&&window.__regModal(w,function(){try{w.remove()}catch(e){}})}catch(e){}
  (function waits(){
   var xs=function(s){try{var b=s.parentElement?s.parentElement.querySelector('.xselbtn'):null;if(!b)return;var o=s.options[s.selectedIndex];var sp=[].slice.call(b.querySelectorAll('span')).filter(function(x){return !x.children.length})[0];if(sp&&o)sp.textContent=String(o.textContent||'').trim()}catch(e){}};
   var cat=sp.fields.filter(function(f){return f.t==='sel'&&f.lookup});
   var tbl=sp.fields.filter(function(f){return f.t==='lsel'});
   if(cat.length){
    var fillCat=function(){
     cat.forEach(function(f){
      var s=w.querySelector('[data-v707f="'+f.k+'"]'); if(!s)return;
      var list=(typeof window.lookupList==='function')?window.lookupList(f.lookup):null;
      if(!list){
       if(window.__LOOKUP&&Object.prototype.hasOwnProperty.call(window.__LOOKUP,f.lookup)){
        s.innerHTML='<option value="">— مفيش قيم مسجّلة للمفتاح —</option>';xs(s);
       }
       return;
      }
      var cur=String(s.value||'');
      s.innerHTML='<option value="">— اختر —</option>'+list.map(function(o){
       var vv=String(o.value==null?'':o.value);
       var ll=String(o.labelAr==null||o.labelAr===''?o.value:o.labelAr);
       return '<option value="'+E(vv)+'" '+(cur===vv?'selected':'')+'>'+E(ll)+'</option>';
      }).join('');
      xs(s);
     });
    };
    if(window.__LOOKUP)fillCat();
    else if(typeof window.lookupLoad==='function')window.lookupLoad().then(fillCat).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
   }
   if(tbl.length){
    var fillTbl=function(){
     var ls=window.__LEADSRC||[];
     tbl.forEach(function(f){
      var s=w.querySelector('[data-v707f="'+f.k+'"]'); if(!s)return;
      var cur=String(s.value||'');
      var h=ls.length?('<option value="">— اختر —</option>'+ls.map(function(nn){return '<option value="'+E(nn)+'" '+(cur===nn?'selected':'')+'>'+E(nn)+'</option>'}).join('')):'<option value="">— مفيش مصادر مسجّلة في القاعدة —</option>';
      s.innerHTML=h; xs(s);
      var nt=w.querySelector('#v707lselnote-'+f.k);
      if(nt)nt.textContent=ls.length?(ls.length+' مصدر من جدول crm_lead_sources'):'';
     });
    };
    if(window.__LEADSRC)fillTbl();
    else SB.rpc('rpc_crm_lead_sources_list',{p_search:null,p_page:1,p_size:100}).then(function(r){
     var o=(r&&(r.data||r))||{}; var rows=Array.isArray(o)?o:(o.rows||o.data||o.items||o.sources||[]);
     window.__LEADSRC=(rows||[]).filter(function(x){return x&&x.active!==false&&!x.deleted_at})
      .map(function(x){return String(x.name||x.code||'')}).filter(Boolean);
     fillTbl();
    }).catch(function(e){
     tbl.forEach(function(f){var nt=w.querySelector('#v707lselnote-'+f.k);if(nt)nt.textContent='فشل تحميل المصادر: '+String((e&&(e.message||e.details))||'').slice(0,80)});
    });
   }
  })();
  (function deps(){
   sp.fields.forEach(function(f){
    if(f.t!=='dep'||!f.bySource)return;
    var sel=w.querySelector('[data-v707f="'+f.k+'"]');
    if(!sel)return;
    var note=w.querySelector('#v707depnote-'+f.k);
    var ctl=w.querySelector('[data-v707f="'+(f.cond0||'scope')+'"]');
    var cur=String(sel.value||'');
    var load=function(srcKey){
     var src=f.bySource[srcKey];
     if(!src){ sel.innerHTML='<option value="">— مفيش مصدر للنوع ده —</option>'; if(note)note.textContent=''; return }
     if(note)note.textContent='بيتم تحميل القايمة…';
     SB.rpc(src.rpc,src.args).then(function(res){
      var list=rows(res);
      if(!list.length){ sel.innerHTML='<option value="">— مفيش عناصر —</option>'; if(note)note.textContent='الرد رجع فاضى من '+src.rpc; return }
      var h='<option value="">— اختر —</option>';
      list.forEach(function(x){
       var vv=String(x[src.val]!=null?x[src.val]:(x.code!=null?x.code:(x.id!=null?x.id:'')));
       var lb=String(x[src.label]!=null?x[src.label]:(x.name!=null?x.name:(x.name_ar!=null?x.name_ar:vv)));
       if(!vv)return;
       h+='<option value="'+E(vv)+'" '+(cur===vv?'selected':'')+'>'+E(lb)+'</option>';
      });
      sel.innerHTML=h;
      if(note)note.textContent=list.length+' عنصر';
      try{
       var hh=sel.closest?sel.closest('.field2'):null, sb=hh?hh.nextSibling:null;
       while(sb&&sb.getAttribute&&sb.getAttribute('data-v751note')){var nx=sb.nextSibling;sb.remove();sb=nx}
      }catch(e){}
     }).catch(function(e){
      sel.innerHTML='<option value="">— تعذّر التحميل —</option>';
      if(note)note.textContent='تعذّر التحميل';
     });
    };
    var sync=function(){
     var k=ctl?String(ctl.value||''):'';
     cur='';
     if(!k){ sel.innerHTML='<option value="">— اختر النوع الأول —</option>'; if(note)note.textContent=''; return }
     load(k);
    };
    if(ctl)ctl.addEventListener('change',sync);
    sync();
   });
  })();
  (function conds(){
   var has=false;
   sp.fields.forEach(function(f){
    if(!f.cond)return; has=true;
    var ctl=w.querySelector('[data-v707f="'+f.cond.field+'"]');
    var box=w.querySelector('#v707w-'+f.k);
    if(!ctl||!box)return;
    var upd=function(){
     var cur=String(ctl.value||'');
     var ok=(f.cond.in||[]).indexOf(cur)>=0;
     if(f.cond.match){ try{ ok=new RegExp(f.cond.match).test(cur) }catch(e2){} }
     if(f.cond.notMatch){ try{ ok=!new RegExp(f.cond.notMatch).test(cur) }catch(e2){} }
     box.style.display=ok?'':'none';
    };
    ctl.addEventListener('change',upd);
    upd();
   });
   if(has){ try{ window.__DT&&window.__DT.sweep&&window.__DT.sweep() }catch(e){} }
  })();
  w.addEventListener('click',function(e){
   if(e.target===w||e.target.closest('[data-v707x]')){w.remove();return}
   if(e.target.closest('[data-v707save]'))save(k,rec,w);
  });
 }

 function save(k,rec,w){
  var sp=BY[k],err=w.querySelector('#v707err'),btn=w.querySelector('[data-v707save]');
  var vals={},bad='';
  sp.fields.forEach(function(f){
   var el=w.querySelector('[data-v707f="'+f.k+'"]');
   if(!el)return;
   if(f.t==='bool'){vals[f.k]=!!el.checked;return}
   var v=String(el.value==null?'':el.value).trim();
   if(f.req&&!v){if(!bad)bad='«'+f.l+'» مطلوب';return}
   /* v716: الفراغ ميتحولش لنص فاضي — القاعدة بترفضه على الحقول الرقمية والتواريخ والمفاتيح */
   if(f.t==='int'||f.t==='num'){
    if(v===''){vals[f.k]=null;return}
    var n=num(v);if(n==null){if(!bad)bad='«'+f.l+'» لازم يكون رقم';return}
    if(f.t==='int'&&Math.round(n)!==n){if(!bad)bad='«'+f.l+'» لازم رقم صحيح من غير كسور';return}
    if(f.pos&&!(n>=1)){if(!bad)bad='«'+f.l+'» لازم يكون ١ أو أكبر';return}
    if(f.min!=null&&n<f.min){if(!bad)bad='«'+f.l+'» أقل من '+f.min;return}
    if(f.max!=null&&n>f.max){if(!bad)bad='«'+f.l+'» أكبر من '+f.max;return}
    vals[f.k]=n;return;
   }
   if(f.t==='date'){
    var _el=w.querySelector('[data-v707f="'+f.k+'"]');
    var dv='';
    try{ dv=String(window.__dtVal?window.__dtVal(_el):(v||'')).trim() }catch(e){ dv=String(v||'').trim() }
    if(dv===''){vals[f.k]=null;return}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(dv)){if(!bad)bad='«'+f.l+'» تاريخ غير صحيح — اكتبه يوم/شهر/سنة';return}
    vals[f.k]=dv;return;
   }
   if(f.t==='fk'){vals[f.k]=(v===''?null:v);return}
   vals[f.k]=v;
  });
  if(bad){err.textContent=bad;try{window.__btnUnlock&&window.__btnUnlock()}catch(e){};return}
  var args={};
  if(sp.save.mode==='jsonb'){
   var obj={};
   var ridJ=idOf(rec); if(ridJ)obj.id=ridJ;
   sp.fields.forEach(function(f){if(vals.hasOwnProperty(f.k))obj[f.k]=vals[f.k]});
   args[sp.save.key]=obj;
  }else{
   var ridP=idOf(rec); args.p_id=ridP||null;
   sp.fields.forEach(function(f){if(vals.hasOwnProperty(f.k))args['p_'+f.k]=vals[f.k]});
  }
  btn.disabled=true;
  var p;
  try{p=SB.rpc(sp.save.rpc,args)}
  catch(e){btn.disabled=false;err.textContent='نداء الحفظ فشل: '+errText(e);return}
  Promise.resolve(p).then(function(res){
   var o=Array.isArray(res)?res[0]:(res||{});
   if(o&&o.ok===false){btn.disabled=false;err.textContent='القاعدة رفضت: '+human(String(o.message||o.error||'مرفوض'));return}
   /* v848: رد الحفظ لو جاب الصف نفسه، خلاص — مش محتاجين قراءة تانية */
   var _saved2=(o&&(o.promotion||o.row||o.saved||o.data))||null;
   if(_saved2&&(idOf(_saved2)||_saved2.id||_saved2.code)){
    btn.disabled=false;
    say(rec?'\u0627\u062a\u062d\u0641\u0638 \u0627\u0644\u062a\u0639\u062f\u064a\u0644':'\u0627\u062a\u0636\u0627\u0641 \u0627\u0644\u0633\u062c\u0644 \u2014 \u0645\u0646 \u0631\u062f \u0627\u0644\u062d\u0641\u0638');
    w.remove();load(k);return;
   }
   /* v710: مفيش «اتحفظ» غير لما الصف يظهر في قراءة جديدة من القاعدة */
   var S=st(k),probe;
   try{probe=listRpc(sp,S)}catch(e3){probe=Promise.resolve(null)}
   Promise.resolve(probe).then(function(fresh){
    var list=rows(fresh);
    if(!list.length){
     btn.disabled=false;
     say('\u0627\u062a\u062d\u0641\u0638 \u2014 \u0627\u0644\u0642\u0627\u064a\u0645\u0629 \u0644\u0633\u0647 \u0641\u0627\u0636\u064a\u0629 \u0644\u0623\u0646 \u0645\u0641\u064a\u0634 \u0633\u062c\u0644\u0627\u062a');
     w.remove();load(k);return;
    }
    var wanted=(vals[sp.fields.filter(function(f){return f.req})[0]&&sp.fields.filter(function(f){return f.req})[0].k]||'').trim();
    var hit=false;
    for(var i3=0;i3<list.length;i3++){
     var cand=list[i3];
     if(wanted&&String(val(cand,sp.fields.filter(function(f){return f.req})[0].k)||'').trim()===wanted){hit=true;break}
     if(ridP&&idOf(cand)===ridP){hit=true;break}
    }
    btn.disabled=false;
    if(!hit){
     err.innerHTML='<b>الحفظ ما وصلش للقاعدة.</b> النداء رجع من غير خطأ بس الصف مش موجود في القايمة بعد الحفظ.<div class="mut" style="margin-top:6px">الدالة: <bdi dir="ltr">'+E(sp.save.rpc)+'</bdi> · الرد: <bdi dir="ltr">'+E(JSON.stringify(res).slice(0,180))+'</bdi></div>';
     console.error('[v710] save not persisted',k,res);
     return;
    }
    say(rec?'اتحفظ التعديل':'اتضاف السجل — متأكد من القاعدة');
    w.remove();load(k);
   }).catch(function(e4){
    btn.disabled=false;err.textContent='اتحفظ بس مش قادر أتأكد: '+human(errText(e4));console.error('[v710] verify',e4);
   });
  }).catch(function(e){
   btn.disabled=false;
   err.textContent='مقدرناش نحفظ: '+human(errText(e));
   try{window.__btnUnlock&&window.__btnUnlock()}catch(_){}
   console.error('[v707] save',k,e);
  });
 }


 function askApply(k,idx){
  var sp=BY[k],S=st(k),rec=S.rows[idx];
  if(!sp.apply)return say('مفيش تنفيذ للشاشة دي');
  var rid=idOf(rec);
  if(!rid)return say('مفيش معرف للسجل — حقول الصف: '+(keysOf(rec)||'فاضي'));
  /* v709: اسم الموظف لازم يتحل من قايمة الموظفين — ممنوع التنفيذ من غير اسم */
  var nm='';
  try{
   var fk=S.fks['employee_id']||[];
   for(var i2=0;i2<fk.length;i2++){
    if(String(fk[i2].id)===String(rec.employee_id)){nm=labelOf(fk[i2]);break}
   }
  }catch(e){console.warn('[v709] emp label',e)}
  if(!nm||nm==='—'){
   say('مش قادر أحدد الموظف — حدّث الشاشة وجرب تاني');
   return;
  }
  var old=document.getElementById('v707dlg');if(old)old.remove();
  var w=document.createElement('div');w.id='v707dlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10000;padding:50px 12px;overflow:auto';
  var sal=(rec.new_salary!=null&&rec.new_salary!=='')?(' · الراتب الجديد '+E(String(rec.new_salary))):'';
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(500px,96vw)">'+
   '<b style="font-size:15px">'+E(sp.apply.label)+'</b>'+
   '<p style="margin:10px 0 14px">هيتم تنفيذ الترقية على «'+E(nm)+'»'+sal+'. التنفيذ بيكتب على القاعدة ومش بيترجع بضغطة — متأكد؟</p>'+
   '<div id="v707err" style="color:#dc2626;font-size:12.5px;min-height:18px"></div>'+
   '<div style="margin-top:12px;display:flex;gap:8px"><button class="b p" data-v707ok type="button">تنفيذ</button>'+
   '<button class="b" data-v707x type="button">رجوع</button></div></div>';
  document.body.appendChild(w);
 try{window.__regModal&&window.__regModal(w,function(){try{w.remove()}catch(e){}})}catch(e){}
  w.addEventListener('click',function(e){
   if(e.target===w||e.target.closest('[data-v707x]')){w.remove();return}
   if(!e.target.closest('[data-v707ok]'))return;
   var err=w.querySelector('#v707err'),b=w.querySelector('[data-v707ok]');
   if(!nm){err.textContent='مش قادر أحدد الموظف — التنفيذ متوقف';return}
   b.disabled=true;
   var p;try{p=SB.rpc(sp.apply.rpc,{p_id:rid})}catch(e2){b.disabled=false;err.textContent='نداء التنفيذ فشل: '+errText(e2);return}
   Promise.resolve(p).then(function(res){
    b.disabled=false;
    var o=Array.isArray(res)?res[0]:(res||{});
    if(o&&o.ok===false){err.textContent='القاعدة رفضت: '+human(String(o.message||o.error||'مرفوض'));return}
    var msg='اتنفذت الترقية';
    if(o&&o.new_salary!=null)msg+=' — الراتب الجديد '+String(o.new_salary);
    else if(o&&o.status)msg+=' — الحالة '+String(o.status);
    say(msg);w.remove();load(k);
   }).catch(function(e3){
    b.disabled=false;err.textContent='مقدرناش ننفذ: '+human(errText(e3));console.error('[v707] apply',k,e3);
   });
  });
 }

 function askDel(k,idx){
  var sp=BY[k],S=st(k),rec=S.rows[idx];
  if(!sp.del)return say('الحذف غير متاح للشاشة دي');
  var rid=idOf(rec);
  if(!rid)return say('مفيش معرف للسجل — حقول الصف: '+(keysOf(rec)||'فاضي'));
  var old=document.getElementById('v707dlg');if(old)old.remove();
  var w=document.createElement('div');w.id='v707dlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:10000;padding:50px 12px;overflow:auto';
  var nm=(function(){for(var i=0;i<FKLAB.length;i++){var x=rec[FKLAB[i]];if(x)return String(x)}return 'السجل'})();
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(480px,96vw)">'+
   '<b style="font-size:15px">'+(sp.softDelete?'تأكيد الإقفال':'تأكيد الحذف')+'</b><p style="margin:10px 0 14px">'+(sp.softDelete
     ? ('هيتقفل «'+E(nm)+'» ومش هيظهر في العرض الافتراضي — تقدر تشوفه بـ«عرض المقفول». لو عليه حركات القاعدة هترفض وهنعرض السبب.')
     : ('هيتم حذف «'+E(nm)+'» نهائيًا. لو عليه حركات القاعدة هترفض وهنعرض السبب.'))+'</p>'+
   (sp.del.reason?'<div class="field2" style="margin-bottom:10px"><label>سبب الحذف *</label><input class="ctl" data-v707r value=""></div>':'')+
   '<div id="v707err" style="color:#dc2626;font-size:12.5px;min-height:18px"></div>'+
   '<div style="margin-top:12px;display:flex;gap:8px"><button class="b p" data-v707ok type="button" style="background:#dc2626;border-color:#dc2626">'+(sp.softDelete?'تأكيد الإقفال':'تأكيد الحذف')+'</button>'+
   '<button class="b" data-v707x type="button">رجوع</button></div></div>';
  document.body.appendChild(w);
 try{window.__regModal&&window.__regModal(w,function(){try{w.remove()}catch(e){}})}catch(e){}
  w.addEventListener('click',function(e){
   if(e.target===w||e.target.closest('[data-v707x]')){w.remove();return}
   if(!e.target.closest('[data-v707ok]'))return;
   var err=w.querySelector('#v707err'),b=w.querySelector('[data-v707ok]');
   var args={p_id:rid};
   if(sp.del.reason){
    var ri=w.querySelector('[data-v707r]');
    var rv=ri?String(ri.value||'').trim():'';
    if(!rv){err.textContent='سبب الحذف مطلوب';return}
    args.p_reason=rv;
   }
   b.disabled=true;
   var p;try{p=SB.rpc(sp.del.rpc,args)}catch(e2){b.disabled=false;err.textContent='نداء الحذف فشل: '+errText(e2);return}
   Promise.resolve(p).then(function(res){
    b.disabled=false;
    var o=Array.isArray(res)?res[0]:(res||{});
    if(o&&o.ok===false){err.textContent='القاعدة رفضت: '+human(String(o.message||o.error||'مرفوض'));return}
    var act=(o&&(o.action||o.action_type))||'';
    say(act==='deactivated'?'اتعطّل السجل':'اتحذف السجل');w.remove();load(k);
   }).catch(function(e3){
    b.disabled=false;err.textContent='مقدرناش نحذف: '+human(errText(e3));console.error('[v707] delete',k,e3);
   });
  });
 }

 function wired(k){
  var scr=document.getElementById('screen');
  if(!scr||scr.getAttribute('data-v707')===k)return;
  scr.setAttribute('data-v707',k);
  scr.addEventListener('click',function(e){
   var t=e.target;if(!t||!t.closest)return;
   var ed=t.closest('[data-v707edit]');
   if(ed){e.preventDefault();e.stopPropagation();form(k,Number(ed.getAttribute('data-v707edit')));return}
   var ap=t.closest('[data-v707apply]');
   if(ap){e.preventDefault();e.stopPropagation();askApply(k,Number(ap.getAttribute('data-v707apply')));return}
   var dl=t.closest('[data-v707del]');
   if(dl){e.preventDefault();e.stopPropagation();askDel(k,Number(dl.getAttribute('data-v707del')));return}
  });
 }

 function boot(k){
  var S=st(k);
  try{ if(S.q){S.q=''} var _q=document.getElementById('v707q'); if(_q&&_q.value){_q.value=''} }catch(e){console.warn('[v749] q reset',e)}
  if(!S.rows.length&&!S.busy)load(k);else render(k);
  wired(k);
 }

 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v707){
  window.openRoute=function(r){
   var ret=_o.apply(this,arguments);
   if(BY[r]){setTimeout(function(){boot(r)},120);setTimeout(function(){wired(r)},600)}
   return ret;
  };
  try{_o.__v707=1}catch(e){console.warn('[v707] flag',e)}
 }

 /* تسجيل المسارات + كروت في «إعدادات المبيعات» عشان تبقى قابلة للوصول */
 var CARDS=[];
 try{
  if(typeof PAGES==='object'&&PAGES){
   SPECS.forEach(function(sp){
    if(!PAGES[sp.r])PAGES[sp.r]={t:sp.t,up:'configuration',html:function(){return '<div id="v707host"></div>'}};
    CARDS.push(['database',sp.t,'إضافة وتعديل وحذف — '+sp.t+'.',sp.r]);
   });
  }
 }catch(e){console.warn('[v707] pages',e)}
 try{
  if(typeof MASTERS!=='undefined'&&Array.isArray(MASTERS)){
   CARDS.forEach(function(c){MASTERS.push(c)});
  }
 }catch(e){console.warn('[v707] masters',e)}

 window.__v707SPECS=SPECS;
})();

;

/* v708: صيغة التاريخ الظاهرة للمستخدم dd/mm/yyyy في كل شاشة — العرض بس، اللي بيروح للقاعدة يفضل ISO */
(function(){
 if(window.__v708)return; window.__v708=1;
 var D=/(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/g;
 function fix(txt){
  if(!txt||txt.indexOf('-')<0)return txt;
  return txt.replace(D,function(all,y,m,d,hh,mm){
   var yyyy=Number(y);
   if(!(yyyy>=1900&&yyyy<=2200))return all;
   var out=d+'/'+m+'/'+y;
   if(hh)out+=' '+hh+':'+mm;
   return out;
  });
 }
 var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,SELECT:1,OPTION:1};
 function walk(root){
  if(!root)return;
  var it=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);
  var n,list=[];
  while((n=it.nextNode())){ if(n.parentNode&&SKIP[n.parentNode.nodeName])continue; if(n.nodeValue&&n.nodeValue.indexOf('-')>=0&&D.test(n.nodeValue)){D.lastIndex=0;list.push(n)} D.lastIndex=0; }
  list.forEach(function(t){var v=fix(t.nodeValue);if(v!==t.nodeValue)t.nodeValue=v});
 }
 var roots=['screen','home','scroll','header'];
 function sweepAll(){
  roots.forEach(function(id){var e=document.getElementById(id);if(e)walk(e)});
  [].slice.call(document.querySelectorAll('[role="dialog"],.modal,.over')).forEach(walk);
 }
 try{
  var MO=new MutationObserver(function(muts){
   var hit=false;
   for(var i=0;i<muts.length;i++){
    var m2=muts[i];
    if(m2.type==='characterData'){var p=m2.target.parentNode;if(p&&!SKIP[p.nodeName])hit=true}
    else if(m2.addedNodes&&m2.addedNodes.length)hit=true;
    if(hit)break;
   }
   if(hit)sweepAll();
  });
  MO.observe(document.body,{childList:true,subtree:true,characterData:true});
 }catch(e){console.warn('[v708] observer',e)}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v708){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(sweepAll,80);setTimeout(sweepAll,600);return r};
  try{_o.__v708=1}catch(e){console.warn('[v708] flag',e)}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sweepAll);
 else setTimeout(sweepAll,300);
 window.__dmy=fix;
})();

;

/* v708b: مجموعة «بيانات رئيسية» في السايدبار — بتجمع الشاشات الـ15 */
(function(){
 if(window.__v708nav)return; window.__v708nav=1;
 var ITEMS=[
  ['المدن','m-cities'],
  ['الدول','m-countries'],
  ['تصنيفات الأصول','m-asset-categories'],
  ['تصنيفات المصروفات','m-expense-categories'],
  ['أنواع الإجازات','m-leave-types'],
  ['العمليات','m-operations'],
  ['قطاعات العملاء','crm-sectors'],
  ['مصادر العملاء المحتملين','crm-lead-sources'],
  ['أسباب الخسارة','crm-lost-reasons'],
  ['مراحل الحسابات','crm-account-stages'],
  ['مراحل الفرص','crm-opp-stages'],
  ['العروض والخصومات','m-promotions'],
  ['ترقيات الموظفين','m-hr-promotions'],
  ['ربط المتاجر','m-store-connections'],
  ['تحليلات منجز','ai-analytics'],
  ['المتقدمون للوظائف','m-applicants'],
  ['الإجازات','m-leaves']
 ];
 function build(){
  var nav=document.getElementById('nav');
  if(!nav||document.getElementById('v708grp'))return;
  var btn=document.createElement('button');
  btn.id='v708grp'; btn.className='item'; btn.setAttribute('aria-expanded','false');
  btn.setAttribute('data-v708grp','1');
  btn.textContent='بيانات رئيسية';
  var sub=document.createElement('div');
  sub.className='sub'; sub.id='v708sub';
  var inner=document.createElement('div');
  ITEMS.forEach(function(p){
   var b=document.createElement('button');
   b.textContent=p[0]; b.setAttribute('data-r',p[1]);
   inner.appendChild(b);
  });
  sub.appendChild(inner);
  nav.appendChild(btn); nav.appendChild(sub);
 }
 build();
 setTimeout(build,900); setTimeout(build,2500);
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v708nav){
  window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(build,60);return r};
  try{_o.__v708nav=1}catch(e){console.warn('[v708] flag',e)}
 }
})();

;

/* v736: شاشة «فحص سلامة البيانات» — rpc_reconcile_check */
(function(){
 if(window.__v736)return; window.__v736=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function num(v){var x=Number(v);return (v===''||v==null||!isFinite(x))?null:x}
 function val(o,names){ if(!o)return null; for(var i=0;i<names.length;i++){ var k=names[i]; if(o[k]!=null&&o[k]!=='')return o[k] } return null }
 function mny(v){var x=num(v);if(x==null)return 'لم يُسجَّل';return x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
 function rowsOf(r){
  if(Array.isArray(r))return r;
  if(!r||typeof r!=='object')return [];
  var k=['checks','rows','items','results','data','details'];
  for(var i=0;i<k.length;i++){ if(Array.isArray(r[k[i]]))return r[k[i]] }
  for(var p in r){ if(r.hasOwnProperty(p)&&Array.isArray(r[p]))return r[p] }
  return [];
 }
 var EXPL=[['قيود','كل قيد محاسبي لازم يكون مدين = دائن. أي فرق هنا يعني قيد مكسور في الدفاتر.'],
  ['مخزون','كمية المخزون في الحركات لازم تساوي رصيد الأصناف.'],
  ['افتتاح','رصيد الخزينة لازم يساوي الرصيد الافتتاحي زائد كل الحركات.'],
  ['خزينة','رصيد الخزينة في الحسابات لازم يساوي حركة الخزينة الفعلية.'],
  ['مدفوع','المسدد على الفواتير لازم يساوي السندات المخصصة عليها.'],
  ['متبقي','متبقي الفواتير لازم يساوي الإجمالي ناقص المسدد.'],
  ['عميل','رصيد العميل لازم يساوي مجموع فواتيره ناقص مدفوعاته.'],
  ['مورد','رصيد المورد لازم يساوي مجموع فواتيره ناقص مدفوعاته.']];
 /* v737: العنوان من item_label والشرح من detail — مفيش نص مكتوب في الواجهة */
 function explain(it,label){
  var d=val(it,['detail','details','note','notes']);
  return (d&&String(d).trim())?String(d).trim():'';
 }
 var ST={rows:null,at:null,busy:0,err:'',raw:null};
 function shell(){
  return '<div class="phead"><div class="ptitle"><div><h2>فحص سلامة البيانات</h2><small>مقارنة أرقام الشاشات بأرقام الدفاتر</small></div></div>'
   +'<div class="acts"><span class="mut" id="v736at" style="font-size:12px">آخر فحص: —</span>'
   +'<button class="b p" type="button" id="v736run">افحص دلوقتي</button></div></div>'
   +'<div class="note">البند اللي فيه <b>فرق</b> معناه إن رقمين المفروض يتساووا ومش متساويين — بيتعرض أحمر وفوق. <b>لا توجد بيانات</b> معناها إن مفيش حركة تتحاسب، مش إن الحاجة سليمة.</div>'
   +'<div id="v736body" class="card sec" style="margin-top:12px;padding:10px"><span class="mut">بيفحص…</span></div>';
 }
 function chip(st){
  var s=String(st||'').trim();
  if(s==='فرق')return '<span class="tag2 red">فرق</span>';
  if(s==='مطابق')return '<span class="tag2 green">مطابق</span>';
  if(s==='لا توجد بيانات')return '<span class="tag2" style="background:#f1f5f9;color:#64748b">لا توجد بيانات</span>';
  if(s==='تعذّر القياس')return '<span class="tag2" style="background:#fef3c7;color:#b45309">تعذّر القياس</span>';
  return '<span class="tag2">'+esc(s||'لم يُسجَّل')+'</span>';
 }
 function paint(){
  var b=document.getElementById('v736body'); if(!b)return;
  var at=document.getElementById('v736at');
  if(at)at.textContent='آخر فحص: '+(ST.at?ST.at.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}):'—');
  if(ST.busy){ b.innerHTML='<span class="mut">بيفحص…</span>'; return }
  if(ST.err){
   b.innerHTML='<div style="color:#b91c1c;font-weight:700;margin-bottom:8px">الفحص متمّش: '+esc(ST.err)+'</div>'
    +(ST.raw?'<div class="mut" style="font-size:11.5px;direction:ltr;text-align:left;max-height:220px;overflow:auto;background:#f8fafc;padding:8px;border-radius:8px">'+esc(String(ST.raw).slice(0,1200))+'</div>':'');
   return }
  var list=ST.rows||[];
  if(!list.length){
   var _emptyArr=(String(ST.raw||'').replace(/\s+/g,'')==='[]');
   /* v767: رد فاضي [] = مفيش حركة تتحاسب، مش عطل. والفحص مش شهادة سلامة */
   if(_emptyArr){
    b.innerHTML='<div style="background:#fff7ed;border:1px solid #fdba74;border-radius:10px;padding:12px 14px">'
     +'<div style="color:#9a3412;font-weight:700;margin-bottom:6px">مفيش بنود تتفحص دلوقتي (٠ من ٩)</div>'
     +'<div style="color:#7c2d12;font-size:12.5px;line-height:1.9">الدالة رجعت قائمة فاضية — يعني مفيش حركة على الأرصدة تتحاسب. ده <b>مش</b> تأكيد إن الدفاتر سليمة، بس مفيش رقمين المفروض يتساووا ومش متساويين.</div></div>';
    return;
   }
   b.innerHTML='<div style="color:#b45309;font-weight:700;margin-bottom:6px">تعذّر القياس — الرد رجع من غير بنود متوقعة</div>'
    +(ST.raw?'<div class="mut" style="font-size:11.5px;direction:ltr;text-align:left;max-height:220px;overflow:auto;background:#f8fafc;padding:8px;border-radius:8px">'+esc(String(ST.raw).slice(0,1200))+'</div>':'');
   return }
  var order={'فرق':0,'تعذّر القياس':1,'مطابق':2,'لا توجد بيانات':3};
  var sorted=list.slice().sort(function(x,y){
   var a=order[String(val(x,['check_status','checkStatus','status'])||'').trim()];
   var c=order[String(val(y,['check_status','checkStatus','status'])||'').trim()];
   return (a==null?9:a)-(c==null?9:c);
  });
  var bad=0;
  var h='<div class="tw" style="overflow-x:auto"><table style="width:100%"><thead><tr><th>البند</th><th>المتوقع</th><th>الواقع</th><th>الفرق</th><th>الحالة</th></tr></thead><tbody>';
  sorted.forEach(function(x){
   var st=String(val(x,['check_status','checkStatus','status'])||'').trim();
   var isBad=(st==='فرق'); if(isBad)bad++;
   var dim=(st==='لا توجد بيانات');
   var label=String(val(x,['item_label','itemLabel','label','name'])||val(x,['item_code','itemCode','code'])||'—');
   var diff=num(val(x,['difference','diff']));
   h+='<tr style="'+(isBad?'background:#fef2f2;font-weight:700':(dim?'opacity:.62':''))+'">'
    +'<td><b>'+esc(label)+'</b>'+(explain(x,label)?'<div class="mut" style="font-size:11.5px;font-weight:400;margin-top:3px">'+esc(explain(x,label))+'</div>':'')+'</td>'
    +'<td dir="ltr" style="white-space:nowrap">'+mny(val(x,['expected_value','expectedValue','expected']))+'</td>'
    +'<td dir="ltr" style="white-space:nowrap">'+mny(val(x,['actual_value','actualValue','actual']))+'</td>'
    +'<td dir="ltr" style="white-space:nowrap'+(isBad?';color:#b91c1c':'')+'">'+(isBad?(diff==null?'لم يُسجَّل':mny(diff)):'—')+'</td>'
    +'<td style="white-space:nowrap">'+chip(st)+'</td></tr>';
  });
  var head='<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">'
   +'<span class="tag2 '+(bad?'red':'green')+'" style="font-size:13px;padding:5px 12px">'+(bad?('فيه '+bad+' بند فيهم فرق'):'مفيش فروق')+'</span>'
   +'<span class="tag2" style="font-size:13px;padding:5px 12px;background:#f1f5f9;color:#475569">'+list.length+' بند اتفحص</span></div>';
  b.innerHTML=head+h+'</tbody></table></div>';
 }
 function run(){
  if(ST.busy)return; ST.busy=1; ST.err=''; ST.raw=null; paint();
  SB.rpc('rpc_reconcile_check',{}).then(function(r){
   ST.busy=0;
   if(r&&r.ok===false){ ST.err=String(r.message||r.error||'مرفوض'); ST.rows=[]; ST.raw=JSON.stringify(r); paint(); return }
   ST.rows=rowsOf(r); ST.at=new Date(); if(!ST.rows.length)ST.raw=JSON.stringify(r);
   paint();
  }).catch(function(e){
   ST.busy=0;
   var m=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});
   ST.err=m.length?String(m[0]):'مرفوض'; ST.rows=[]; ST.raw=String((e&&(e.message||e.details))||''); paint();
  });
 }
 function enter(){
  var sc=document.getElementById('screen'); if(!sc)return;
  if(!document.getElementById('v736body')){ sc.innerHTML=shell(); ST.rows=null; ST.at=null; ST.err=''; ST.raw=null; }
  var b=document.getElementById('v736run');
  if(b&&!b.__v736){ b.__v736=1; b.addEventListener('click',function(e){e.preventDefault();run()}) }
  paint();
  if(ST.rows===null&&!ST.busy)run();
 }
 try{ if(typeof PAGES==='object'&&PAGES){ PAGES['data-integrity']={t:'فحص سلامة البيانات',sec:'التقارير',up:'reports',html:function(){return shell()}}; } }catch(e){console.warn('[v736] register',e)}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v736){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);if(String(r||'')==='data-integrity'){window.__later(enter,0);window.__later(enter,400);window.__later(enter,1100)}return ret};
  try{_o.__v736=1}catch(e){try{window.__swallow&&window.__swallow('L32765',e)}catch(_){}}
 }
 window.openDataIntegrity=function(){try{window.openRoute('data-integrity')}catch(e){try{window.__swallow&&window.__swallow('L32767',e)}catch(_){}}}
})();

;

/* v743: شاشة مراحل المشاريع — rpc_project_milestones_list */
(function(){
 if(window.__v743)return; window.__v743=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function val(o,names){ if(!o)return null; for(var i=0;i<names.length;i++){ var k=names[i]; if(o[k]!=null&&o[k]!=='')return o[k] } return null }
 function num(v){var x=Number(v);return (v===''||v==null||!isFinite(x))?null:x}
 function mny(v){var x=num(v);if(x==null)return 'لم يُسجَّل';return '<bdi dir="ltr">'+x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi> ج.م'}
 function dt(v){var s=String(v==null?'':v).slice(0,10);return /^\d{4}-\d{2}-\d{2}$/.test(s)?('<bdi dir="ltr">'+s+'</bdi>'):'لم يُسجَّل'}
 var ST={rows:null,busy:0,err:'',totals:null};
 function shell(){
  return '<div class="phead"><div class="ptitle"><div><h2>مراحل المشاريع</h2><small>المراحل ومبالغها وهل اتفوترت ولا لأ</small></div></div>'
   +'<div class="acts"><button class="b g" type="button" id="v743rel">تحديث</button></div></div>'
   +'<div id="v743tot" style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0"></div>'
   +'<div id="v743body" class="card sec" style="padding:10px"><span class="mut">بيتم التحميل…</span></div>';
 }
 function paint(){
  var b=document.getElementById('v743body'), t=document.getElementById('v743tot');
  if(!b)return;
  if(ST.busy){ b.innerHTML='<span class="mut">بيتم التحميل…</span>'; if(t)t.innerHTML=''; return }
  if(ST.err){ b.innerHTML='<div style="color:#b91c1c;font-weight:700">مش قادر أجيب المراحل: '+esc(ST.err)+'</div>'; if(t)t.innerHTML=''; return }
  var list=ST.rows||[], tot=ST.totals||{};
  if(t){
   var cards=[['عدد المراحل',val(tot,['records','count']),0],['إجمالي المبالغ',val(tot,['amount']),1],['مفوتر',val(tot,['invoiced']),1],['غير مفوتر',val(tot,['notInvoiced']),1]];
   t.innerHTML=cards.map(function(c){
    return '<div style="flex:1;min-width:150px;background:var(--card,#fff);border:1px solid #e5e9f0;border-radius:12px;padding:10px 12px"><small class="mut" style="font-size:11.5px;display:block">'+c[0]+'</small><b style="font-size:15px">'+(c[1]==null?'لم يُسجَّل':(c[2]?mny(c[1]):String(c[1])))+'</b></div>';
   }).join('');
  }
  if(!list.length){ b.innerHTML='<div class="empty2"><span class="chip">!</span><b>مفيش مراحل مسجلة</b>ضيف مرحلة على أي مشروع الأول، وهتظهر هنا.</div>'; return }
  var h='<div class="tw" style="overflow-x:auto"><table style="width:100%"><thead><tr><th>المشروع</th><th>المرحلة</th><th>تاريخ الاستحقاق</th><th>المبلغ</th><th>مفوتر؟</th><th>ملاحظات</th></tr></thead><tbody>';
  list.forEach(function(x){
   var pn=val(x,['projectName','project_name']), pc=val(x,['projectCode','project_code']), inv=val(x,['invoiced']);
   var invTxt=(inv===true)?'<span class="tag2 green">مفوتر</span>':((inv===false)?'<span class="tag2" style="background:#f1f5f9;color:#475569">مش مفوتر</span>':'لم يُسجَّل');
   h+='<tr><td>'+esc(String(pn||'لم يُسجَّل'))+(pc?' <small class="mut">'+esc(String(pc))+'</small>':'')+'</td>'
    +'<td><b>'+esc(String(val(x,['name'])||'لم يُسجَّل'))+'</b></td>'
    +'<td>'+dt(val(x,['dueDate','due_date']))+'</td>'
    +'<td>'+mny(val(x,['amount']))+'</td>'
    +'<td>'+invTxt+'</td>'
    +'<td class="mut" style="font-size:12px">'+esc(String(val(x,['notes'])||'—'))+'</td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function run(){
  if(ST.busy)return; ST.busy=1; ST.err=''; paint();
  SB.rpc('rpc_project_milestones_list',{p_search:null,p_project_id:null,p_page:1,p_size:100}).then(function(r){
   ST.busy=0;
   if(r&&r.ok===false){ ST.err=String(r.message||r.error||'مرفوض'); ST.rows=[]; paint(); return }
   var rows=Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[]);
   ST.rows=rows; ST.totals=(r&&r.totals)||null; paint();
  }).catch(function(e){
   ST.busy=0;
   var m=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});
   ST.err=m.length?String(m[0]):'مرفوض'; ST.rows=[]; paint();
  });
 }
 function enter(){
  var sc=document.getElementById('screen'); if(!sc)return;
  if(!document.getElementById('v743body')){ sc.innerHTML=shell(); ST.rows=null; ST.err=''; }
  var b=document.getElementById('v743rel');
  if(b&&!b.__v743){ b.__v743=1; b.addEventListener('click',function(e){e.preventDefault();run()}) }
  paint();
  if(ST.rows===null&&!ST.busy)run();
 }
 try{ if(typeof PAGES==='object'&&PAGES){ PAGES['project-milestones']={t:'مراحل المشاريع',sec:'المشاريع',up:'projects',html:function(){return shell()}}; } }catch(e){console.warn('[v743] register',e)}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v743){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);if(String(r||'')==='project-milestones'){window.__later(enter,0);window.__later(enter,400);window.__later(enter,1100)}return ret};
  try{_o.__v743=1}catch(e){try{window.__swallow&&window.__swallow('L32837',e)}catch(_){}}
 }
})();

;

/* v744: الدول والمدن من القاعدة — rpc_countries_list / rpc_cities_list / rpc_country_save / rpc_city_save / rpc_country_delete / rpc_city_delete */
(function(){
 if(window.__v744)return; window.__v744=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function val(o,names){ if(!o)return null; for(var i=0;i<names.length;i++){ var k=names[i]; if(o[k]!=null&&o[k]!=='')return o[k] } return null }
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v744]',m)}catch(e){try{window.__swallow&&window.__swallow('L32847',e)}catch(_){}}}
 var ST={countries:null,cities:null,cur:null,busy:0,err:''};
 function shell(){
  return '<div class="phead"><div class="ptitle"><div><h2>الدول والمدن</h2><small>القايمة بتتقرا من قاعدة البيانات — مش من الكود</small></div></div>'
   +'<div class="acts"><button class="b g" type="button" id="v744rel">تحديث</button><button class="b p" type="button" id="v744addC">دولة جديدة</button></div></div>'
   +'<div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:12px">'
   +'<div class="card sec" style="flex:1;min-width:320px;padding:10px"><div class="top"><h4 style="margin:0">الدول</h4></div><div id="v744cbody" class="mut" style="padding:8px">بيتم التحميل…</div></div>'
   +'<div class="card sec" style="flex:1;min-width:320px;padding:10px"><div class="top"><h4 style="margin:0" id="v744ctitle">مدن الدولة</h4></div><div id="v744citybody" class="mut" style="padding:8px">اختار دولة من الشمال.</div></div>'
   +'</div>';
 }
 function paintCountries(){
  var b=document.getElementById('v744cbody'); if(!b)return;
  if(ST.busy){ b.innerHTML='<span class="mut">بيتم التحميل…</span>'; return }
  if(ST.err){ b.innerHTML='<div style="color:#b91c1c;font-weight:700">مش قادر أجيب الدول: '+esc(ST.err)+'</div>'; return }
  var list=ST.countries||[];
  if(!list.length){ b.innerHTML='<div class="empty2"><b>مفيش دول مسجلة</b>ضيف دولة الأول.</div>'; return }
  var h='<div class="tw"><table style="width:100%"><thead><tr><th>الدولة</th><th>الكود</th><th>مفتاح التليفون</th><th>نشطة</th><th></th></tr></thead><tbody>';
  list.forEach(function(c){
   var id=String(val(c,['id'])||'');
   var ar=String(val(c,['name_ar','nameAr','name'])||'لم يُسجَّل');
   var en=String(val(c,['name_en','nameEn'])||'');
   var active=val(c,['is_active','isActive']);
   h+='<tr data-cid="'+esc(id)+'"><td><b>'+esc(ar)+'</b>'+(en?' <small class="mut">'+esc(en)+'</small>':'')+'</td>'
    +'<td dir="ltr">'+esc(String(val(c,['code','iso_code','isoCode'])||'—'))+'</td>'
    +'<td dir="ltr">'+esc(String(val(c,['phone_code','phoneCode'])||'—'))+'</td>'
    +'<td>'+(active===false?'<span class="tag2 red">معطّلة</span>':'<span class="tag2 green">نشطة</span>')+'</td>'
    +'<td style="white-space:nowrap"><button class="b sq g" type="button" data-v744pick="'+esc(id)+'" style="font-size:11px;padding:2px 8px">المدن</button>'
    +'<button class="b sq g" type="button" data-v744delc="'+esc(id)+'" style="font-size:11px;padding:2px 8px;margin-inline-start:6px;color:#b91c1c;border-color:#f3b4b4">تعطيل</button></td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function paintCities(){
  var b=document.getElementById('v744citybody'); var t=document.getElementById('v744ctitle');
  if(!b)return;
  if(!ST.cur){ b.innerHTML='<span class="mut">اختار دولة من الشمال.</span>'; if(t)t.textContent='مدن الدولة'; return }
  var cname='';
  (ST.countries||[]).forEach(function(c){ if(String(val(c,['id']))===ST.cur) cname=String(val(c,['name_ar','nameAr','name'])||'') });
  if(t)t.textContent='مدن '+(cname||'الدولة');
  var list=ST.cities||[];
  if(!list.length){ b.innerHTML='<div class="empty2"><b>مفيش مدن مسجلة للدولة دي</b>ضيف مدينة الأول.</div>'; return }
  var h='<div class="tw"><table style="width:100%"><thead><tr><th>المدينة</th><th>نشطة</th><th></th></tr></thead><tbody>';
  list.forEach(function(x){
   var id=String(val(x,['id'])||'');
   var ar=String(val(x,['name_ar','nameAr','name'])||'لم يُسجَّل');
   var en=String(val(x,['name_en','nameEn'])||'');
   var active=val(x,['is_active','isActive']);
   h+='<tr><td><b>'+esc(ar)+'</b>'+(en?' <small class="mut">'+esc(en)+'</small>':'')+'</td>'
    +'<td>'+(active===false?'<span class="tag2 red">معطّلة</span>':'<span class="tag2 green">نشطة</span>')+'</td>'
    +'<td><button class="b sq g" type="button" data-v744delcity="'+esc(id)+'" style="font-size:11px;padding:2px 8px;color:#b91c1c;border-color:#f3b4b4">تعطيل</button></td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function loadCountries(){
  ST.busy=1; ST.err=''; paintCountries();
  SB.rpc('rpc_countries_list',{}).then(function(r){
   ST.busy=0;
   var rows=Array.isArray(r)?r:((r&&(r.rows||r.data||r.countries))||[]);
   ST.countries=rows; paintCountries();
  }).catch(function(e){ ST.busy=0; var m=[e&&e.message,e&&e.details].filter(function(x){return x&&String(x).trim()}); ST.err=m.length?String(m[0]):'مرفوض'; paintCountries(); });
 }
 function loadCities(cid){
  ST.cur=cid; ST.cities=null; paintCities();
  SB.rpc('rpc_cities_list',{p_country_id:cid}).then(function(r){
   var rows=Array.isArray(r)?r:((r&&(r.rows||r.data||r.cities))||[]);
   ST.cities=rows; paintCities();
  }).catch(function(e){ ST.cities=[]; paintCities(); var m=[e&&e.message,e&&e.details].filter(function(x){return x&&String(x).trim()}); say('مش قادر أجيب المدن: '+(m.length?String(m[0]):'مرفوض')); });
 }
 function addCountry(){
  var ar=window.__askSync('country-ar','اسم الدولة بالعربي:','',function(){addCountry()}); if(ar===undefined||ar===null)return;
  ar=String(ar||'').trim(); if(!ar){say('اسم الدولة إلزامي');return}
  var code=window.__askSync('country-code','كود الدولة (اختياري):','',function(){addCountry()},{required:false}); if(code===undefined)return; if(code===null)code='';
  var payload={name_ar:ar}; if(String(code).trim())payload.code=String(code).trim();
  SB.rpc('rpc_country_save',{p_country:payload}).then(function(r){
   var o=Array.isArray(r)?r[0]:(r||{});
   if(o&&o.ok===false){say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض'));return}
   say('اتحفظت الدولة'); loadCountries();
  }).catch(function(e){ var m=[e&&e.message,e&&e.details].filter(function(x){return x&&String(x).trim()}); say('مش قادر أحفظ: '+(m.length?String(m[0]):'مرفوض')); });
 }
 function delCountry(id){
  if(!id)return;
  window.__cfm('هيتم تعطيل الدولة (مش حذف نهائي). تكمل؟',function(){
  SB.rpc('rpc_country_delete',{p_id:id}).then(function(r){
   var o=Array.isArray(r)?r[0]:(r||{});
   if(o&&o.ok===false){say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض'));return}
   say('اتعطّلت الدولة'); loadCountries();
  }).catch(function(e){ var m=[e&&e.message,e&&e.details].filter(function(x){return x&&String(x).trim()}); say('مش قادر أعطّل: '+(m.length?String(m[0]):'مرفوض')); });
  });
 }
 function delCity(id){
  if(!id)return;
  window.__cfm('هيتم تعطيل المدينة (مش حذف نهائي). تكمل؟',function(){
  SB.rpc('rpc_city_delete',{p_id:id}).then(function(r){
   var o=Array.isArray(r)?r[0]:(r||{});
   if(o&&o.ok===false){say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض'));return}
   say('اتعطّلت المدينة'); loadCities(ST.cur);
  }).catch(function(e){ var m=[e&&e.message,e&&e.details].filter(function(x){return x&&String(x).trim()}); say('مش قادر أعطّل: '+(m.length?String(m[0]):'مرفوض')); });
  });
 }
 if(!window.__v744h){
  window.__v744h=1;
  document.addEventListener('click',function(e){
   var t=e.target; if(!t||!t.closest)return;
   var p=t.closest('[data-v744pick]'); if(p){e.preventDefault();loadCities(p.getAttribute('data-v744pick'));return}
   var dc=t.closest('[data-v744delc]'); if(dc){e.preventDefault();delCountry(dc.getAttribute('data-v744delc'));return}
   var dt2=t.closest('[data-v744delcity]'); if(dt2){e.preventDefault();delCity(dt2.getAttribute('data-v744delcity'));return}
   if(t.closest('#v744rel')){e.preventDefault();loadCountries();if(ST.cur)loadCities(ST.cur);return}
   if(t.closest('#v744addC')){e.preventDefault();addCountry();return}
  },true);
 }
 function enter(){
  var sc=document.getElementById('screen'); if(!sc)return;
  if(!document.getElementById('v744cbody')){ sc.innerHTML=shell(); ST.countries=null; ST.cities=null; ST.cur=null; }
  paintCountries(); paintCities();
  if(ST.countries===null&&!ST.busy)loadCountries();
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v744){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);if(String(r||'')==='countries'){window.__later(enter,0);window.__later(enter,400);window.__later(enter,1100)}return ret};
  try{_o.__v744=1}catch(e){try{window.__swallow&&window.__swallow('L32963',e)}catch(_){}}
 }
})();

;

/* v745: تقرير الحضور + أرصدة الإجازات من القاعدة */
(function(){
 if(window.__v745)return; window.__v745=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function val(o,n){ if(!o)return null; for(var i=0;i<n.length;i++){var k=n[i]; if(o[k]!=null&&o[k]!=='')return o[k]} return null }
 function n(v){var x=Number(v);return (v===''||v==null||!isFinite(x))?null:x}
 function num(v){var x=n(v);return x==null?'لم يُسجَّل':x.toLocaleString('en-US',{maximumFractionDigits:2})}
 function iso(d){var m=('0'+(d.getMonth()+1)).slice(-2),dd=('0'+d.getDate()).slice(-2);return d.getFullYear()+'-'+m+'-'+dd}
 var A={from:null,to:null,data:null,busy:0,err:'',open:{}};
 var B={year:null,data:null,busy:0,err:''};

 /* ============ تقرير الحضور ============ */
 function attShell(){
  var t=new Date(); var f=new Date(t.getFullYear(),t.getMonth(),1);
  if(!A.from)A.from=iso(f); if(!A.to)A.to=iso(t);
  return '<div class="phead"><div class="ptitle"><div><h2>سجل الحضور الشهري</h2><small id="v745ah">—</small></div></div>'
   +'<div class="acts"><input class="ctl" type="date" id="v745af" value="'+A.from+'" style="max-width:150px">'
   +'<input class="ctl" type="date" id="v745at" value="'+A.to+'" style="max-width:150px">'
   +'<button class="b p" type="button" id="v745ago">عرض التقرير</button></div></div>'
   +'<div id="v745abody" class="card sec" style="margin-top:12px;padding:10px"><span class="mut">اختار الفترة ودوس «عرض التقرير».</span></div>';
 }
 function attPaint(){
  var b=document.getElementById('v745abody'), hh=document.getElementById('v745ah');
  if(!b)return;
  if(A.busy){ b.innerHTML='<span class="mut">بيتم التحميل…</span>'; if(hh)hh.textContent='—'; return }
  if(A.err){ b.innerHTML='<div style="color:#b91c1c;font-weight:700">مش قادر أجيب التقرير: '+esc(A.err)+'</div>'; if(hh)hh.textContent='—'; return }
  var d=A.data;
  if(!d){ b.innerHTML='<span class="mut">اختار الفترة ودوس «عرض التقرير».</span>'; if(hh)hh.textContent='—'; return }
  var rows=d.rows||[]; var cnt=n(val(d,['count']))||rows.length;
  var periodDays=val(d,['days']);
  if(hh)hh.textContent='من '+esc(String(val(d,['from'])||A.from))+' إلى '+esc(String(val(d,['to'])||A.to))+(periodDays!=null?(' · أيام الفترة: '+esc(String(periodDays))):'')+(cnt!=null?(' · موظفين في التقرير: '+esc(String(cnt))):'');
  if(!rows.length||cnt===0){ b.innerHTML=(window.__emptyState?window.__emptyState('filter'):'<div class="empty2"><b>مفيش بيانات للفترة</b>مفيش سجلات حضور في الفترة دي.</div>'); return }
  var h='<div class="tw" style="overflow-x:auto"><table style="width:100%;min-width:900px"><thead><tr><th>الموظف</th><th>الوظيفة</th><th>القسم</th><th>حاضر</th><th>غائب</th><th>إجازات</th><th>عطلات</th><th>تأخير (د)</th><th>إضافي (د)</th><th>ساعات العمل</th><th></th></tr></thead><tbody>';
  rows.forEach(function(r,i){
   var eid=String(val(r,['employeeId'])||i);
   var open=A.open[eid]===true;
   h+='<tr><td><b>'+esc(String(val(r,['employeeName'])||'لم يُسجَّل'))+'</b></td>'
    +'<td>'+esc(String(val(r,['jobTitle'])||'لم يُسجَّل'))+'</td>'
    +'<td>'+esc(String(val(r,['departmentName'])||'لم يُسجَّل'))+'</td>'
    +'<td dir="ltr">'+num(val(r,['presentDays']))+'</td>'
    +'<td dir="ltr">'+num(val(r,['absentDays']))+'</td>'
    +'<td dir="ltr">'+num(val(r,['leaveDays']))+'</td>'
    +'<td dir="ltr">'+num(val(r,['holidayDays']))+'</td>'
    +'<td dir="ltr">'+num(val(r,['lateMinutes']))+'</td>'
    +'<td dir="ltr">'+num(val(r,['overtimeMinutes']))+'</td>'
    +'<td dir="ltr">'+num(val(r,['workedHours']))+'</td>'
    +'<td><button class="b sq g" type="button" data-v745day="'+esc(eid)+'" style="font-size:11px;padding:2px 8px">'+(open?'إخفاء':'التفاصيل')+'</button></td></tr>';
   if(open){
    var days=Array.isArray(r.days)?r.days:[];
    if(!days.length){ h+='<tr><td colspan="11" class="mut" style="text-align:center">مفيش تفاصيل يومية للموظف ده في الفترة.</td></tr>' }
    else{
     h+='<tr><td colspan="11" style="padding:0"><div class="tw" style="margin:6px 0"><table style="width:100%"><thead><tr><th>التاريخ</th><th>الحالة</th><th>حضور</th><th>انصراف</th><th>تأخير (د)</th><th>إضافي (د)</th><th>دقائق العمل</th><th>عطلة؟</th></tr></thead><tbody>';
     days.forEach(function(x){
      h+='<tr><td dir="ltr">'+esc(String(val(x,['date'])||'—'))+'</td>'
       +'<td>'+esc(String(val(x,['status'])||'لم يُسجَّل'))+'</td>'
       +'<td dir="ltr">'+esc(String(val(x,['checkIn'])||'—'))+'</td>'
       +'<td dir="ltr">'+esc(String(val(x,['checkOut'])||'—'))+'</td>'
       +'<td dir="ltr">'+num(val(x,['lateMinutes']))+'</td>'
       +'<td dir="ltr">'+num(val(x,['overtimeMinutes']))+'</td>'
       +'<td dir="ltr">'+num(val(x,['workedMinutes']))+'</td>'
       +'<td>'+(val(x,['isHoliday'])===true?'نعم':'لا')+'</td></tr>';
     });
     h+='</tbody></table></div></td></tr>';
    }
   }
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function attLoad(){
  if(A.busy)return; A.busy=1; A.err=''; attPaint();
  SB.rpc('rpc_attendance_report',{p_from:A.from,p_to:A.to,p_department_id:null,p_employee_id:null}).then(function(r){
   A.busy=0;
   if(r&&r.ok===false){A.err=String(r.message||r.error||'مرفوض');A.data=null;attPaint();return}
   A.data=r||null; attPaint();
  }).catch(function(e){ A.busy=0; var m=[e&&e.message,e&&e.details].filter(function(x){return x&&String(x).trim()}); A.err=m.length?String(m[0]):'مرفوض'; A.data=null; attPaint(); });
 }

 /* ============ أرصدة الإجازات ============ */
 function lvShell(){
  if(!B.year)B.year=new Date().getFullYear();
  return '<div class="phead"><div class="ptitle"><div><h2>رصيد إجازات الموظفين</h2><small>الأرصدة من قاعدة البيانات</small></div></div>'
   +'<div class="acts"><input class="ctl" type="number" id="v745year" value="'+B.year+'" style="max-width:120px">'
   +'<button class="b p" type="button" id="v745lgo">عرض</button></div></div>'
   +'<div id="v745ltot" style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0"></div>'
   +'<div id="v745lbody" class="card sec" style="padding:10px"><span class="mut">دوس «عرض».</span></div>';
 }
 function lvPaint(){
  var b=document.getElementById('v745lbody'), t=document.getElementById('v745ltot');
  if(!b)return;
  if(B.busy){ b.innerHTML='<span class="mut">بيتم التحميل…</span>'; if(t)t.innerHTML=''; return }
  if(B.err){ b.innerHTML='<div style="color:#b91c1c;font-weight:700">مش قادر أجيب الأرصدة: '+esc(B.err)+'</div>'; if(t)t.innerHTML=''; return }
  var d=B.data; if(!d){ b.innerHTML='<span class="mut">دوس «عرض».</span>'; return }
  var rows=d.rows||[]; var cnt=n(val(d,['count']));
  var tot=d.totals||{};
  if(t){
   var cards=[['سنة',val(d,['year']),0],['عدد الصفوف',cnt,0],['الاستحقاق',val(tot,['entitlement']),1],['المرحّل',val(tot,['carriedIn']),1],['المستخدم',val(tot,['used']),1],['المتبقي',val(tot,['remaining']),1]];
   t.innerHTML=cards.map(function(c){
    return '<div style="flex:1;min-width:130px;background:var(--card,#fff);border:1px solid #e5e9f0;border-radius:12px;padding:10px 12px"><small class="mut" style="font-size:11.5px;display:block">'+c[0]+'</small><b style="font-size:15px">'+(c[1]==null?'لم يُسجَّل':(c[2]?num(c[1]):String(c[1])))+'</b></div>';
   }).join('');
  }
  if(!rows.length||cnt===0){ b.innerHTML='<div class="empty2"><b>مفيش بيانات للفترة</b>مفيش أرصدة إجازات مسجلة للسنة دي.</div>'; return }
  var h='<div class="tw" style="overflow-x:auto"><table style="width:100%;min-width:900px"><thead><tr><th>الموظف</th><th>القسم</th><th>نوع الإجازة</th><th>استحقاق</th><th>مرحّل</th><th>مستخدم</th><th>معلّق</th><th>معتمد</th><th>متبقي</th><th>مقفول؟</th></tr></thead><tbody>';
  rows.forEach(function(r){
   var lt=val(r,['leaveTypeName']);
   var closed=val(r,['yearClosed']);
   h+='<tr><td><b>'+esc(String(val(r,['employeeName'])||'لم يُسجَّل'))+'</b></td>'
    +'<td>'+esc(String(val(r,['departmentName'])||'لم يُسجَّل'))+'</td>'
    +'<td>'+esc(lt?String(lt):'لم يُسجَّل')+'</td>'
    +'<td dir="ltr">'+num(val(r,['entitlement']))+'</td>'
    +'<td dir="ltr">'+num(val(r,['carriedIn']))+'</td>'
    +'<td dir="ltr">'+num(val(r,['used']))+'</td>'
    +'<td dir="ltr">'+num(val(r,['pendingDays']))+'</td>'
    +'<td dir="ltr">'+num(val(r,['approvedDays']))+'</td>'
    +'<td dir="ltr"><b>'+num(val(r,['remaining']))+'</b></td>'
    +'<td>'+(closed===true?'<span class="tag2 red">مقفول</span>':'<span class="tag2 green">مفتوح</span>')+'</td></tr>';
  });
  b.innerHTML=h+'</tbody></table></div>';
 }
 function lvLoad(){
  if(B.busy)return; B.busy=1; B.err=''; lvPaint();
  SB.rpc('rpc_hr_leave_balances_list',{p_year:B.year,p_department_id:null}).then(function(r){
   B.busy=0;
   if(r&&r.ok===false){B.err=String(r.message||r.error||'مرفوض');B.data=null;lvPaint();return}
   B.data=r||null; lvPaint();
  }).catch(function(e){ B.busy=0; var m=[e&&e.message,e&&e.details].filter(function(x){return x&&String(x).trim()}); B.err=m.length?String(m[0]):'مرفوض'; B.data=null; lvPaint(); });
 }

 if(!window.__v745h){
  window.__v745h=1;
  document.addEventListener('click',function(e){
   var t=e.target; if(!t||!t.closest)return;
   var dd=t.closest('[data-v745day]');
   if(dd){ e.preventDefault(); var k=dd.getAttribute('data-v745day'); A.open[k]=!A.open[k]; attPaint(); return }
   if(t.closest('#v745ago')){ e.preventDefault();
    var f=document.getElementById('v745af'), to=document.getElementById('v745at');
    A.from=f?String(f.value||''):A.from; A.to=to?String(to.value||''):A.to;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(A.from)||!/^\d{4}-\d{2}-\d{2}$/.test(A.to)){ A.err='التاريخين إلزاميين'; A.data=null; attPaint(); return }
    attLoad(); return }
   if(t.closest('#v745lgo')){ e.preventDefault();
    var y=document.getElementById('v745year'); B.year=y?Number(y.value)||new Date().getFullYear():new Date().getFullYear();
    lvLoad(); return }
  },true);
 }
 function enterAtt(){
  var sc=document.getElementById('screen'); if(!sc)return;
  if(!document.getElementById('v745abody')){ sc.innerHTML=attShell(); A.data=null; A.err=''; A.open={}; }
  attPaint();
  if(A.data===null&&!A.busy&&!A.err)attLoad();
 }
 function enterLv(){
  var sc=document.getElementById('screen'); if(!sc)return;
  if(!document.getElementById('v745lbody')){ sc.innerHTML=lvShell(); B.data=null; B.err=''; }
  lvPaint();
  if(B.data===null&&!B.busy&&!B.err)lvLoad();
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v745){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);var k=String(r||'');
   if(k==='report-attendance'){window.__later(enterAtt,0);window.__later(enterAtt,400);window.__later(enterAtt,1100)}
   if(k==='report-leave-balance'){window.__later(enterLv,0);window.__later(enterLv,400);window.__later(enterLv,1100)}
   return ret};
  try{_o.__v745=1}catch(e){try{window.__swallow&&window.__swallow('L33129',e)}catch(_){}}
 }
})();

;

/* v751: القايمة الفاضية لازم تقول ليه فاضية وتديك طريق تعمل العنصر — مفيش سيلكت فاضي بلا تفسير */
(function(){
 if(window.__v751)return; window.__v751=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v751]',m)}catch(e){try{window.__swallow&&window.__swallow('L33138',e)}catch(_){}}}
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function isEmptySel(s){
  try{ if(!s||s.tagName!=='SELECT')return false;
   if(s.options.length>1)return false;
   var t=s.options.length?String(s.options[0].textContent||''):'';
   return /مفيش عناصر|لا توجد|اختر/.test(t)||s.options.length===0;
  }catch(e){return false}
 }
 function labelOf(sel){var f=sel.closest?sel.closest('.field2'):null;if(!f)return '';var l=f.querySelector('label');return l?String(l.textContent||'').replace(/\s+/g,' ').trim().replace(/\s*\*$/,''):''}
 function rpc(n,a){return window.SB&&typeof SB.rpc==='function'?SB.rpc(n,a||{}):Promise.reject(new Error('SB مش موجود'))}

 function storeForm(sel,note){
  var dlg=document.createElement('div');
  dlg.id='v751store';
  dlg.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10100;display:flex;align-items:flex-start;justify-content:center;padding-top:8vh;direction:rtl';
  dlg.innerHTML='<div style="background:#fff;border-radius:14px;width:min(420px,94vw);padding:16px">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:14px">إضافة متجر</b><button class="b sq g" type="button" id="v751x">×</button></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>كود المتجر *</label><input class="ctl" id="v751code" placeholder="ST-01"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>اسم المتجر *</label><input class="ctl" id="v751name" placeholder="المتجر الرئيسي"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>الرابط</label><input class="ctl" id="v751url" placeholder="https://…"></div>'
   +'<div id="v751err" style="display:none;color:#b91c1c;font-size:12px;margin-bottom:8px"></div>'
   +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="b g" type="button" id="v751cancel">رجوع</button><button class="b p" type="button" id="v751save">حفظ</button></div>'
   +'</div>';
  document.body.appendChild(dlg);
  function close(){try{dlg.remove()}catch(e){try{window.__swallow&&window.__swallow('L33163',e)}catch(_){}}}
  dlg.querySelector('#v751x').onclick=close;
  dlg.querySelector('#v751cancel').onclick=close;
  dlg.querySelector('#v751save').onclick=function(){
   var code=String(dlg.querySelector('#v751code').value||'').trim();
   var name=String(dlg.querySelector('#v751name').value||'').trim();
   var url=String(dlg.querySelector('#v751url').value||'').trim();
   var err=dlg.querySelector('#v751err');
   if(!code||!name){err.style.display='';err.textContent='الكود والاسم مطلوبين.';return}
   err.style.display='none';
   var btn=dlg.querySelector('#v751save'); btn.disabled=true; btn.textContent='بيتحفظ…';
   var payload={code:code,name:name};
   if(url)payload.url=url;
   rpc('rpc_store_save',{p_store:payload}).then(function(r){
    var ok=!!(r&&(r.ok===true||r.id||r.store||r.saved));
    if(!ok){btn.disabled=false;btn.textContent='حفظ';err.style.display='';err.textContent='الدالة رجعت رد مش مفهوم: '+JSON.stringify(r).slice(0,120);return}
    return rpc('rpc_stores_list',{}).then(function(list){
     var rows=Array.isArray(list)?list:((list&&(list.rows||list.stores))||[]);
     try{
      var keep=sel.options.length?sel.options[0]:null;
      sel.innerHTML='';
      if(keep)sel.appendChild(keep);
      rows.forEach(function(o){
       var op=document.createElement('option');
       op.value=String(o.id==null?'':o.id);
       op.textContent=String(o.name||o.code||o.id||'');
       sel.appendChild(op);
      });
      var newId=(r&&(r.id||(r.store&&r.store.id)));
      if(newId)sel.value=String(newId);
      else if(rows.length)sel.value=String(rows[rows.length-1].id);
     }catch(e){console.warn('[v751] refill',e)}
     close();
     say('اتضاف المتجر');
     if(note&&note.parentNode)note.parentNode.removeChild(note);
     sel.__v751done=0;
     setTimeout(decorate,150);
    });
   }).catch(function(e){
    btn.disabled=false;btn.textContent='حفظ';
    err.style.display='';
    err.textContent=(e&&(e.message||e.details||e.hint))||'مش قادر أحفظ المتجر';
   });
  };
  setTimeout(function(){try{dlg.querySelector('#v751code').focus()}catch(e){try{window.__swallow&&window.__swallow('L33207',e)}catch(_){}}},60);
 }

 function decorate(){
  ['v705dlg','v707dlg'].forEach(function(id){
   var d=document.getElementById(id); if(!d)return;
   [].slice.call(d.querySelectorAll('select')).forEach(function(sel){
    if(sel.getAttribute&&(sel.getAttribute('data-nov751')==='1'||sel.getAttribute('data-dep')==='1'))return;
    if(!isEmptySel(sel))return;
    if(sel.__v751done)return; sel.__v751done=1;
    var lab=labelOf(sel);
    var isStore=/متجر/.test(lab);
    var note=document.createElement('div');
    note.setAttribute('data-v751note','1');
    note.style.cssText='font-size:11.5px;color:#b45309;margin:-4px 0 8px;line-height:1.9;display:flex;gap:8px;align-items:center;flex-wrap:wrap';
    note.innerHTML='<span>مفيش عناصر متاحة للاختيار — القايمة فاضية لأن مفيش سجلات مسجّلة'+(lab?' في «'+E(lab)+'»':'')+'.</span>'
      +(isStore?'<button class="b p" type="button" data-v751store="1" style="font-size:11.5px;padding:3px 10px">ضيف متجر</button>':'');
    var host=sel.closest('.field2')||sel.parentNode;
    if(host&&host.parentNode)host.parentNode.insertBefore(note,host.nextSibling);
    var b=note.querySelector('[data-v751store]');
    if(b)b.onclick=function(ev){ev.preventDefault();ev.stopPropagation();storeForm(sel,note)};
   });
  });
 }
 var t=null;
 function sched(){if(t)return;t=setTimeout(function(){t=null;try{decorate()}catch(e){console.warn('[v751]',e)}},120)}
 try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(e){console.warn('[v751] obs',e)}
 document.addEventListener('click',function(){sched()},true);
 setTimeout(sched,500);
})();


;

/* v752: (أ) شجرة الحسابات مستثناة فعلًا — الزرار يتشال والبانل يتقفل · (ب) دول ومدن فورم العنوان من القاعدة */
(function(){
 if(window.__v752)return; window.__v752=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v752]',m)}catch(e){try{window.__swallow&&window.__swallow('L33244',e)}catch(_){}}}
 function rpc(n,a){return (window.SB&&typeof SB.rpc==='function')?SB.rpc(n,a||{}):Promise.reject(new Error('SB مش موجود'))}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function pick(o,names){if(!o)return null;for(var i=0;i<names.length;i++){var k=names[i];if(o[k]!=null&&o[k]!=='')return o[k]}return null}

 /* ---------- (أ) استثناء شجرة الحسابات ---------- */
 var EXCL={'chart-of-accounts':1};
 function closePanel(){var p=document.getElementById('v699panel');if(p){try{p.remove()}catch(e){try{window.__swallow&&window.__swallow('L33252',e)}catch(_){}}}}
 function syncBtn(){
  var b=document.getElementById('v699btn'); if(!b)return;
  var ex=!!EXCL[route()];
  b.style.display=ex?'none':'';
  b.setAttribute('aria-hidden',ex?'true':'false');
  if(ex)closePanel();
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v752){
  window.openRoute=function(){ var r=_o.apply(this,arguments); setTimeout(syncBtn,90); setTimeout(syncBtn,500); return r };
  try{_o.__v752=1}catch(e){try{window.__swallow&&window.__swallow('L33263',e)}catch(_){}}
 }
 document.addEventListener('click',function(){setTimeout(syncBtn,60)},true);
 setTimeout(syncBtn,400); setTimeout(syncBtn,1200);

 /* ---------- (ب) فورم العنوان: دول ومدن من القاعدة ---------- */
 var CT=null;
 function loadCountries(){
  if(CT)return Promise.resolve(CT);
  return rpc('rpc_countries_list',{}).then(function(r){
   var rows=rowsOf(r).filter(function(x){var a=pick(x,['is_active','isActive']);return a===null?true:!!a});
   CT=rows.map(function(x){return {id:pick(x,['id']),name:String(pick(x,['name_ar','nameAr','name'])||''),code:String(pick(x,['code','iso_code','isoCode'])||'')}});
   return CT;
  });
 }
 function fillCities(countryId){
  var c=document.getElementById('adcity'); if(!c)return;
  if(!countryId){c.disabled=true;c.innerHTML='<option>اختر الدولة أولاً</option>';return}
  c.disabled=true; c.innerHTML='<option>بيتم تحميل المدن…</option>';
  rpc('rpc_cities_list',{p_country_id:countryId}).then(function(r){
   var rows=rowsOf(r).filter(function(x){var a=pick(x,['is_active','isActive']);return a===null?true:!!a});
   var cur=document.getElementById('adcity'); if(!cur)return;
   if(!rows.length){cur.innerHTML='<option value="">مفيش مدن مسجّلة للدولة دي</option>';cur.disabled=true;return}
   cur.innerHTML='<option value="">المدينة</option>'+rows.map(function(x){return '<option value="'+esc(String(pick(x,['name_ar','nameAr','name'])||''))+'">'+esc(String(pick(x,['name_ar','nameAr','name'])||''))+'</option>'}).join('');
   cur.disabled=false;
  }).catch(function(e){var cur=document.getElementById('adcity');if(cur){cur.innerHTML='<option value="">مش قادر أجيب المدن</option>';cur.disabled=true}
   say((e&&(e.message||e.details))||'مش قادر أجيب المدن');});
 }
 function bindAddr(){
  var c=document.getElementById('adc'); if(!c)return;
  if(c.__v752)return; c.__v752=1;
  c.innerHTML='<option value="">بيتم تحميل الدول…</option>';
  loadCountries().then(function(list){
   var sel=document.getElementById('adc'); if(!sel)return;
   if(!list.length){sel.innerHTML='<option value="">مفيش دول مسجّلة في القاعدة</option>';sel.disabled=true;return}
   sel.innerHTML='<option value="">اختر البلد...</option>'+list.map(function(x){
     return '<option value="'+window.__esc(x.name)+'" data-cid="'+String(x.id||'')+'">'+window.__esc(x.name)+'</option>'}).join('');
   sel.disabled=false;
   sel.addEventListener('change',function(){
     var op=sel.options[sel.selectedIndex];
     var cid=op?op.getAttribute('data-cid'):'';
     setTimeout(function(){fillCities(cid)},30);
   });
  }).catch(function(e){
   var sel=document.getElementById('adc'); if(sel){sel.innerHTML='<option value="">مش قادر أجيب الدول</option>';sel.disabled=true}
   say((e&&(e.message||e.details))||'مش قادر أجيب الدول');
  });
 }
 var t=null;
 function sched(){if(t)return;t=setTimeout(function(){t=null;try{if(route()==='address-new')bindAddr();syncBtn()}catch(e){console.warn('[v752]',e)}},140)}
 try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(e){console.warn('[v752] obs',e)}
 setTimeout(sched,600);
})();

;

/* v753: شاشة الصفقات — قراءة من rpc_crm_opportunities_list وحفظ بـrpc_crm_opportunity_save */
/* v768: أي نداء بيفشل يبان — شارة حمراء ثابتة + سجل في الكونسول. مفيش catch بياكل الخطأ */
/* v769: تصنيف الخطأ بكود الحالة أولاً — النص fallback أخير بس */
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
window.__rpcErr=window.__rpcErr||function(where,e){
 if(window.__inBadge)return;
 try{ (window.__rpcErrs=window.__rpcErrs||[]).push({where:String(where||''),text:String(window.__errText?window.__errText(e):'خطأ'),msg:String((e&&(e.message||e.details||e.hint))||e||'').slice(0,200),r:String(location.hash||''),at:Date.now()}); }catch(_){try{window.__swallow&&window.__swallow('L33335',_)}catch(_){}}
 try{ console.warn('[rpc-fail]',where,e); }catch(_){try{window.__swallow&&window.__swallow('L33336',_)}catch(_){}}
 /* v875: اتشالت شارة الأخطاء من الشاشة — التفاصيل فى الكونسول بس */
};
(function(){
 if(window.__v753)return; window.__v753=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v753]',m)}catch(e){try{window.__swallow&&window.__swallow('L33352',e)}catch(_){}}}
 function rpc(n,a){return (window.SB&&typeof SB.rpc==='function')?SB.rpc(n,a||{}):Promise.reject(new Error('SB مش موجود'))}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function totalOf(r){return (r&&typeof r.total==='number')?r.total:null}
 function pick(o,names){if(!o)return null;for(var i=0;i<names.length;i++){var k=names[i];if(o[k]!=null&&o[k]!=='')return o[k]}return null}
 function isNum(v){return v!=null&&v!==''&&isFinite(Number(v))}
 function money(v){return isNum(v)?('<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'):'<span style="color:#b45309">لم يُسجَّل</span>'}
 function num(v){return isNum(v)?('<bdi dir="ltr">'+Number(v).toLocaleString('en-US')+'</bdi>'):'<span style="color:#b45309">لم يُسجَّل</span>'}
 function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):String(v)}
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function today(){var d=new Date(),p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}

 var ST={busy:0,q:'',rows:[],total:null,err:''};

 function shell(){
  var s=document.getElementById('screen'); if(!s)return;
  s.innerHTML='<div class="phead"><div class="ptitle"><div><h2 style="font-size:19px">الصفقات</h2></div></div>'
   +'<div class="acts"><button class="b g" type="button" id="v753rel">تحديث</button><button class="b p" type="button" id="v753add">إضافة صفقة</button></div></div>'
   +'<div class="sbox" style="max-width:none;width:100%;margin:10px 0"><input class="ctl" id="v753q" placeholder="ابحث باسم الصفقة أو العميل" value="'+E(ST.q)+'"></div>'
   +'<div id="v753body" class="mut" style="padding:8px">بيتم التحميل…</div>';
  var rel=s.querySelector('#v753rel'); if(rel)rel.onclick=function(){load()};
  var add=s.querySelector('#v753add'); if(add)add.onclick=function(){form()};
  var q=s.querySelector('#v753q');
  if(q){var t=null;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){ST.q=String(q.value||'').trim();load()},350)})}
  load();
 }

 function load(){
  var b=document.getElementById('v753body'); if(!b)return;
  b.innerHTML='<div class="mut">بيتم التحميل…</div>';
  rpc('rpc_crm_opportunities_list',{p_status:null,p_search:ST.q||null,p_page:1,p_size:100}).then(function(r){
   var rows=rowsOf(r); ST.rows=rows; ST.total=totalOf(r);
   if(!rows.length){b.innerHTML='<div class="mut" style="padding:12px 0">'+(ST.q?'مفيش صفقات مطابقة للبحث':'مفيش صفقات مسجّلة')+'</div>';return}
   var head=['اسم الصفقة','العميل','الحالة','القيمة','الاحتمال','تاريخ الإغلاق','الفرصة ضائعة'];
   var body=rows.map(function(x){
    var lost=pick(x,['isLost','is_lost']);
    return [E(pick(x,['partyName','party_name','name'])||'لم يُسجَّل'),
            E(pick(x,['customerName','customer_name','customer'])||'لم يُسجَّل'),
            E(pick(x,['status'])||'لم يُسجَّل'),
            money(pick(x,['expectedRevenue','expected_revenue','value','itemsValue'])),
            num(pick(x,['probability'])),
            dt(pick(x,['expectedCloseDate','expected_close_date'])),
            lost===true?'<span style="color:#b91c1c">نعم</span>':(lost===false?'لا':'لم يُسجَّل')];
   });
   b.innerHTML='<div class="tw" style="overflow:auto"><table style="width:100%"><thead><tr>'+head.map(function(h){return '<th>'+E(h)+'</th>'}).join('')+'</tr></thead><tbody>'
    +body.map(function(r){return '<tr>'+r.map(function(c){return '<td style="white-space:normal">'+c+'</td>'}).join('')+'</tr>'}).join('')
    +'</tbody></table></div><div class="mut" style="font-size:11.5px;margin-top:6px">عدد الصفقات: '+(ST.total==null?num(null):num(ST.total))+'</div>';
  }).catch(function(e){
   b.innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;padding:10px;font-size:12.5px">'+E((e&&(e.message||e.details||e.hint))||'مش قادر أجيب الصفقات')+'</div>';
  });
 }

 function form(){
  var d=document.createElement('div'); d.id='v753dlg';
  d.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10100;display:flex;align-items:flex-start;justify-content:center;padding-top:7vh;direction:rtl';
  d.innerHTML='<div style="background:#fff;border-radius:14px;width:min(520px,94vw);max-height:86vh;overflow:auto;padding:16px">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:14px">صفقة جديدة</b><button class="b sq g" type="button" id="v753x">×</button></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>اسم الصفقة *</label><input class="ctl" id="v753name"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>الشركة / العميل *</label><input class="ctl" id="v753party"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>قيمة الصفقة</label><input class="ctl" id="v753rev" inputmode="decimal"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>الاحتمال %</label><input class="ctl" id="v753prob" inputmode="numeric"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>المرحلة *</label><select class="ctl" id="v753st"><option value="">بيتم التحميل…</option></select><div class="mut" style="font-size:11px;margin-top:4px" id="v753sthint">المراحل من جدول crm_opp_stages</div></div>'
   +'<div class="field2" style="margin-bottom:8px;display:none" id="v753lostWrap"><label>سبب الخسارة *</label><select class="ctl" id="v753lost"><option value="">اختر السبب</option></select></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>العميل المحتمل (اختياري)</label><select class="ctl" id="v753lead"><option value="">— من غير عميل محتمل —</option></select></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>تاريخ الإغلاق المتوقع</label><input class="ctl" type="date" id="v753date" value="'+today()+'"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>الوصف</label><textarea class="ctl" id="v753notes"></textarea></div>'
   +'<div id="v753err" style="display:none;color:#b91c1c;font-size:12px;margin-bottom:8px"></div>'
   +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="b g" type="button" id="v753cancel">رجوع</button><button class="b p" type="button" id="v753save">إنشاء</button></div>'
   +'</div>';
  document.body.appendChild(d);
  function close(){try{d.remove()}catch(e){try{window.__swallow&&window.__swallow('L33423',e)}catch(_){}}}
  /* v768: المراحل وأسباب الخسارة والعملاء المحتملين من القاعدة */
  (function fill(){
   var stSel=d.querySelector('#v753st'), lostSel=d.querySelector('#v753lost'), leadSel=d.querySelector('#v753lead');
   var hint=d.querySelector('#v753sthint');
   rpc('rpc_crm_opp_stages_list',{p_search:null,p_page:1,p_size:100}).then(function(r){
    var rows=rowsOf(r);
    if(!stSel)return;
    if(!rows.length){stSel.innerHTML='<option value="">مفيش مراحل مسجّلة</option>';if(hint)hint.textContent='جدول crm_opp_stages فاضي — لازم مرحلة واحدة على الأقل.';return}
    var opts=rows.map(function(x){
     var nm=String(pick(x,['name'])||'').trim();
     var lost=(pick(x,['isLost','is_lost'])===true)?'1':'0';
     return nm?('<option value="'+E(nm)+'" data-lost="'+lost+'">'+E(nm)+'</option>'):'';
    }).join('');
    stSel.innerHTML=opts||'<option value="">مفيش مراحل مسجّلة</option>';
    var firstLost=(stSel.selectedOptions&&stSel.selectedOptions[0])?stSel.selectedOptions[0].getAttribute('data-lost')==='1':false;
    var lw=d.querySelector('#v753lostWrap'); if(lw)lw.style.display=firstLost?'block':'none';
    if(hint)hint.textContent='عدد المراحل من القاعدة: '+rows.length;
    stSel.onchange=function(){
     var so=stSel.selectedOptions&&stSel.selectedOptions[0];
     var isL=so?so.getAttribute('data-lost')==='1':false;
     var w=d.querySelector('#v753lostWrap'); if(w)w.style.display=isL?'block':'none';
    };
   }).catch(function(e){
    window.__rpcErr&&window.__rpcErr('مراحل الفرصة',e);
    if(stSel){stSel.innerHTML='<option value="">'+(window.__errText?window.__errText(e):'تعذّر تحميل المراحل')+'</option>'}
    if(hint)hint.textContent='مش قادر أجيب المراحل: '+String((e&&(e.message||e.details))||e).slice(0,80);
   });
   rpc('rpc_crm_lost_reasons_list',{p_search:null,p_page:1,p_size:100}).then(function(r){
    var rows=rowsOf(r); if(!lostSel)return;
    var opts=rows.map(function(x){var nm=String(pick(x,['name'])||'').trim();return nm?('<option value="'+E(nm)+'">'+E(nm)+'</option>'):''}).join('');
    lostSel.innerHTML='<option value="">اختر السبب</option>'+opts;
   }).catch(function(e){try{window.__loadFail('list','تعذّر تحميل القائمة من القاعدة — القايمة فاضية مش لأن مفيش بيانات. جرّب تحديث الشاشة.')}catch(_){}});
   rpc('rpc_crm_leads_list',{p_status:null,p_search:null,p_page:1,p_size:200}).then(function(r){
    var rows=rowsOf(r); if(!leadSel)return;
    var opts=rows.map(function(x){
     var id=String(pick(x,['id'])||''); if(!id)return '';
     var pn=String(pick(x,['personName','person_name'])||'').trim();
     var on=String(pick(x,['organizationName','organization_name'])||'').trim();
     var lbl=(pn||'بدون اسم')+(on?(' — '+on):'');
     return '<option value="'+E(id)+'">'+E(lbl)+'</option>';
    }).join('');
    leadSel.innerHTML='<option value="">— من غير عميل محتمل —</option>'+opts;
   }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
  })();
  d.querySelector('#v753x').onclick=close; d.querySelector('#v753cancel').onclick=close;
  d.querySelector('#v753save').onclick=function(){
   var err=d.querySelector('#v753err'); err.style.display='none';
   var name=String(d.querySelector('#v753name').value||'').trim();
   var party=String(d.querySelector('#v753party').value||'').trim();
   var rev=String(d.querySelector('#v753rev').value||'').trim();
   var prob=String(d.querySelector('#v753prob').value||'').trim();
   var date=String(d.querySelector('#v753date').value||'').trim();
   var notes=String(d.querySelector('#v753notes').value||'').trim();
   if(!name){err.style.display='';err.textContent='اسم الصفقة مطلوب.';return}
   if(!party){err.style.display='';err.textContent='اسم العميل (الشركة) مطلوب — الصفقة لازم يكون لها عميل، ومينفعش اسم الصفقة يتحط مكان اسم العميل.';return}
   var stSel=d.querySelector('#v753st'), lostSel=d.querySelector('#v753lost'), leadSel=d.querySelector('#v753lead');
   var st=stSel?String(stSel.value||'').trim():'';
   if(!st){err.style.display='';err.textContent='اختر مرحلة الصفقة من القايمة (المراحل جاية من القاعدة).';return}
   var so=stSel&&stSel.selectedOptions&&stSel.selectedOptions[0];
   var isLost=so?so.getAttribute('data-lost')==='1':false;
   var lostReason=lostSel?String(lostSel.value||'').trim():'';
   if(isLost&&!lostReason){err.style.display='';err.textContent='المرحلة دي معناها «خسارة» — لازم تختار سبب الخسارة.';return}
   var leadId=leadSel?String(leadSel.value||'').trim():'';
   var args={p_party_name:party,p_status:st};
   if(lostReason)args.p_lost_reason=lostReason;
   if(leadId)args.p_lead_id=leadId;
   if(rev!==''){ if(!isNum(rev)){err.style.display='';err.textContent='قيمة الصفقة لازم تكون رقم.';return} args.p_expected_revenue=Number(rev) }
   if(prob!==''){ if(!isNum(prob)){err.style.display='';err.textContent='الاحتمال لازم يكون رقم.';return} args.p_probability=Number(prob) }
   if(date)args.p_expected_close_date=date;
   if(notes)args.p_notes=notes;
   var btn=d.querySelector('#v753save'); btn.disabled=true; btn.textContent='بيتحفظ…';
   rpc('rpc_crm_opportunity_save',args).then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_crm_opportunity_save')}catch(_){}return}
    var id=(r&&(r.id||(r.row&&r.row.id)||(r.opportunity&&r.opportunity.id)))||null;
    return rpc('rpc_crm_opportunities_list',{p_status:null,p_search:name,p_page:1,p_size:100}).then(function(list){
     var rows=rowsOf(list);
     var found=rows.filter(function(x){
      var nm=String(pick(x,['partyName','party_name','name'])||'');
      var rid=String(pick(x,['id'])||'');
      return (id&&rid===String(id))||nm===String(party||name);
     });
     if(!found.length){
      btn.disabled=false; btn.textContent='إنشاء';
      err.style.display='';
      err.textContent='النداء رجع بس الصفقة مش موجودة في القراءة التانية — متسجّلتش. راجع الرد: '+JSON.stringify(r).slice(0,120);
      return;
     }
     close(); say('اتضافت الصفقة'); load();
     if(leadId){
      rpc('rpc_crm_leads_list',{p_status:null,p_search:null,p_page:1,p_size:200}).then(function(lr){
       var row=rowsOf(lr).filter(function(x){return String(pick(x,['id'])||'')===String(leadId)})[0];
       var nst=row?String(pick(row,['status'])||'').trim():'';
       if(nst)say('العميل المحتمل بقى «'+nst+'» في قايمة العملاء المحتملين');
      }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
     }
    });
   }).catch(function(e){
    btn.disabled=false; btn.textContent='إنشاء';
    err.style.display=''; err.textContent=(e&&(e.message||e.details||e.hint))||'مش قادر أحفظ الصفقة';
   });
  };
 }

 var t=null;
 function sched(){if(t)return;t=setTimeout(function(){t=null;try{
  var s=document.getElementById('screen');
  if(route()==='deals'&&s&&!document.getElementById('v753body')&&!document.getElementById('v753dlg')){shell()}
 }catch(e){console.warn('[v753]',e)}},200)}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v753){ window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(sched,150);setTimeout(sched,700);return r}; try{_o.__v753=1}catch(e){try{window.__swallow&&window.__swallow('L33532',e)}catch(_){}} }
 try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L33533',e)}catch(_){}}
 setTimeout(sched,600);
})();

;

/* v756: شاشة المسميات الوظيفية من القاعدة — rpc_job_titles_list / rpc_job_title_save */
(function(){
 if(window.__v756)return; window.__v756=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v756]',m)}catch(e){try{window.__swallow&&window.__swallow('L33542',e)}catch(_){}}}
 function rpc(n,a){return (window.SB&&typeof SB.rpc==='function')?SB.rpc(n,a||{}):Promise.reject(new Error('SB مش موجود'))}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function pick(o,names){if(!o)return null;for(var i=0;i<names.length;i++){var k=names[i];if(o[k]!=null&&o[k]!=='')return o[k]}return null}
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 var ST={q:''};
 function shell(){
  var s=document.getElementById('screen'); if(!s)return;
  s.innerHTML='<div class="phead"><div class="ptitle"><div><h2 style="font-size:19px">المسميات الوظيفية</h2></div></div>'
   +'<div class="acts"><button class="b g" type="button" id="v756rel">تحديث</button><button class="b p" type="button" id="v756add">مسمى وظيفي جديد</button></div></div>'
   +'<div class="sbox" style="max-width:none;width:100%;margin:10px 0"><input class="ctl" id="v756q" placeholder="ابحث بالكود أو الاسم" value="'+E(ST.q)+'"></div>'
   +'<div id="v756body" class="mut" style="padding:8px">بيتم التحميل…</div>';
  var rel=s.querySelector('#v756rel'); if(rel)rel.onclick=function(){load()};
  var add=s.querySelector('#v756add'); if(add)add.onclick=function(){form()};
  var q=s.querySelector('#v756q');
  if(q){var t=null;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){ST.q=String(q.value||'').trim();load()},350)})}
  load();
 }
 function load(){
  var b=document.getElementById('v756body'); if(!b)return;
  b.innerHTML='<div class="mut">بيتم التحميل…</div>';
  rpc('rpc_job_titles_list',{p_search:ST.q||null,p_department_id:null,p_page:1,p_size:100}).then(function(r){
   var rows=rowsOf(r);
   if(!rows.length){b.innerHTML='<div class="mut" style="padding:12px 0">'+(ST.q?'مفيش مسميات مطابقة للبحث':'مفيش مسميات وظيفية مسجّلة')+'</div>';return}
   var head=['الكود','المسمى','القسم','ملاحظات'];
   var body=rows.map(function(x){return [E(pick(x,['code'])||'لم يُسجَّل'),E(pick(x,['name','nameAr','name_ar'])||'لم يُسجَّل'),E(pick(x,['departmentName','department_name','department'])||'لم يُسجَّل'),E(pick(x,['notes'])||'—')]});
   b.innerHTML='<div class="tw" style="overflow:auto"><table style="width:100%"><thead><tr>'+head.map(function(h){return '<th>'+E(h)+'</th>'}).join('')+'</tr></thead><tbody>'
    +body.map(function(r){return '<tr>'+r.map(function(c){return '<td style="white-space:normal">'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>';
  }).catch(function(e){
   b.innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;padding:10px;font-size:12.5px">'+E((e&&(e.message||e.details||e.hint))||'مش قادر أجيب المسميات')+'</div>';
  });
 }
 function form(){
  var d=document.createElement('div'); d.id='v756dlg';
  d.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10100;display:flex;align-items:flex-start;justify-content:center;padding-top:9vh;direction:rtl';
  d.innerHTML='<div style="background:#fff;border-radius:14px;width:min(460px,94vw);padding:16px">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:14px">مسمى وظيفي جديد</b><button class="b sq g" type="button" id="v756x">×</button></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>الكود *</label><input class="ctl" id="v756code" placeholder="JT-01"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>المسمى *</label><input class="ctl" id="v756name"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>ملاحظات</label><textarea class="ctl" id="v756notes"></textarea></div>'
   +'<div id="v756err" style="display:none;color:#b91c1c;font-size:12px;margin-bottom:8px"></div>'
   +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="b g" type="button" id="v756cancel">رجوع</button><button class="b p" type="button" id="v756save">حفظ</button></div>'
   +'</div>';
  document.body.appendChild(d);
  function close(){try{d.remove()}catch(e){try{window.__swallow&&window.__swallow('L33587',e)}catch(_){}}}
  d.querySelector('#v756x').onclick=close; d.querySelector('#v756cancel').onclick=close;
  d.querySelector('#v756save').onclick=function(){
   var err=d.querySelector('#v756err'); err.style.display='none';
   var code=String(d.querySelector('#v756code').value||'').trim();
   var name=String(d.querySelector('#v756name').value||'').trim();
   var notes=String(d.querySelector('#v756notes').value||'').trim();
   if(!code||!name){err.style.display='';err.textContent='الكود والمسمى مطلوبين.';return}
   var args={p_code:code,p_name:name};
   if(notes)args.p_notes=notes;
   var btn=d.querySelector('#v756save'); btn.disabled=true; btn.textContent='بيتحفظ…';
   rpc('rpc_job_title_save',args).then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_job_title_save')}catch(_){}return}
    var id=(r&&(r.id||(r.row&&r.row.id)))||null;
    return rpc('rpc_job_titles_list',{p_search:code,p_department_id:null,p_page:1,p_size:50}).then(function(list){
     var rows=rowsOf(list);
     var found=rows.filter(function(x){var rid=String(pick(x,['id'])||'');var rc=String(pick(x,['code'])||'');return (id&&rid===String(id))||rc===code});
     if(!found.length){btn.disabled=false;btn.textContent='حفظ';err.style.display='';err.textContent='النداء رجع بس المسمى مش موجود في القراءة التانية — متسجلش. الرد: '+JSON.stringify(r).slice(0,120);return}
     close(); say('اتضاف المسمى'); load();
    });
   }).catch(function(e){btn.disabled=false;btn.textContent='حفظ';err.style.display='';err.textContent=(e&&(e.message||e.details||e.hint))||'مش قادر أحفظ المسمى'});
  };
 }
 var t=null;
 function sched(){if(t)return;t=setTimeout(function(){t=null;try{
  var s=document.getElementById('screen');
  if(route()==='job-titles'&&s&&!document.getElementById('v756body')&&!document.getElementById('v756dlg')){shell()}
 }catch(e){console.warn('[v756]',e)}},200)}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v756){window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(sched,150);setTimeout(sched,700);return r};try{_o.__v756=1}catch(e){try{window.__swallow&&window.__swallow('L33615',e)}catch(_){}}}
 try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L33616',e)}catch(_){}}
 setTimeout(sched,600);
})();

;

/* v757: شاشة الملاحظات (CRM) من القاعدة + شيل crm-products من السايدبار */
(function(){
 if(window.__v757)return; window.__v757=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v757]',m)}catch(e){try{window.__swallow&&window.__swallow('L33625',e)}catch(_){}}}
 function rpc(n,a){return (window.SB&&typeof SB.rpc==='function')?SB.rpc(n,a||{}):Promise.reject(new Error('SB مش موجود'))}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function pick(o,n){if(!o)return null;for(var i=0;i<n.length;i++){var k=n[i];if(o[k]!=null&&o[k]!=='')return o[k]}return null}
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):E(v)}
 function linkText(x){
  var acc=pick(x,['linkAccess']); var id=pick(x,['linkId']); var ty=pick(x,['linkType']);
  if(acc==='missing')return '<span style="color:#b45309">الجهة المرتبطة مش موجودة</span>';
  if(acc==='deleted')return '<span style="color:#b45309">الجهة المرتبطة اتمسحت</span>';
  if(acc==='not_owned')return '<span style="color:#b45309">الجهة المرتبطة مش بتاعتك</span>';
  if(acc==='ok')return E(ty||'مرتبطة')+(id?' <span class="mut" style="font-size:10.5px">'+E(String(id).slice(0,8))+'</span>':'');
  return '—';
 }
 var ST={status:'',rows:[]};
 function shell(){
  var s=document.getElementById('screen'); if(!s)return;
  s.innerHTML='<div class="phead"><div class="ptitle"><div><h2 style="font-size:19px">الملاحظات</h2><small>تُقرأ لكل من له صلاحية عرض، وتُعدَّل للمالك بس</small></div></div>'
   +'<div class="acts"><button class="b g" type="button" id="v757rel">تحديث</button><button class="b p" type="button" id="v757add">ملاحظة جديدة</button></div></div>'
   +'<div class="cols" style="--n:2;margin:10px 0"><div class="field2"><label>الحالة</label><select class="ctl" id="v757st"><option value="">الكل</option><option value="مفتوحة">مفتوحة</option><option value="مغلقة">مغلقة</option></select><div class="mut" style="font-size:11px;margin-top:4px">الحالات: مفتوحة · مغلقة (من قايمة القاعدة).</div></div></div>'
   +'<div id="v757body" class="mut" style="padding:8px">بيتم التحميل…</div>';
  var rel=s.querySelector('#v757rel'); if(rel)rel.onclick=function(){load()};
  var add=s.querySelector('#v757add'); if(add)add.onclick=function(){form(null)};
  var st=s.querySelector('#v757st'); if(st)st.onchange=function(){ST.status=st.value;load()};
  load();
 }
 function load(){
  var b=document.getElementById('v757body'); if(!b)return;
  b.innerHTML='<div class="mut">بيتم التحميل…</div>';
  rpc('rpc_crm_notes_list',{p_status:ST.status||null,p_link_type:null,p_link_id:null,p_page:1,p_size:100}).then(function(r){
   var rows=rowsOf(r); ST.rows=rows;
   var total=(r&&typeof r.total==='number')?r.total:null;
   if(!rows.length){b.innerHTML='<div class="mut" style="padding:12px 0">مفيش ملاحظات مسجّلة</div>';return}
   var head=['الموضوع','النص','الحالة','الجهة المرتبطة','المالك','التاريخ',''];
   var body=rows.map(function(x){
    var own=pick(x,['isOwner']);
    var act=own?('<button class="b" type="button" data-v757del="'+E(pick(x,['id'])||'')+'">حذف</button>')
               :'<span class="mut" style="font-size:11px" title="التعديل والحذف للمالك بس">مش مالكها</span>';
    return [E(pick(x,['subject'])||'لم يُسجَّل'),
            E(String(pick(x,['body'])||'—').slice(0,60)),
            E(pick(x,['status'])||'لم يُسجَّل'),
            linkText(x),
            own?'<b>أنت</b>':E(String(pick(x,['ownerId'])||'').slice(0,8)||'لم يُسجَّل'),
            dt(pick(x,['createdAt','created_at'])),
            act];
   });
   b.innerHTML='<div class="tw" style="overflow:auto"><table style="width:100%"><thead><tr>'+head.map(function(h){return '<th>'+E(h)+'</th>'}).join('')+'</tr></thead><tbody>'
    +body.map(function(r){return '<tr>'+r.map(function(c){return '<td style="white-space:normal">'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'
    +'<div class="mut" style="font-size:11.5px;margin-top:6px">عدد الملاحظات: '+(total==null?'لم يُسجَّل':total)+'</div>';
   [].slice.call(b.querySelectorAll('[data-v757del]')).forEach(function(btn){
    btn.onclick=function(){del(pick(btn.getAttribute('data-v757del')?'{id:"'+btn.getAttribute('data-v757del')+'"}':'{}'))};
   });
  }).catch(function(e){
   b.innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;padding:10px;font-size:12.5px">'+E((e&&(e.message||e.details||e.hint))||'مش قادر أجيب الملاحظات')+'</div>';
  });
 }
 function del(id){
  var reason=window.__askSync('crm-note-del','سبب الحذف (إلزامي):','',function(){del(id)});
  if(reason===undefined||reason==null)return;
  reason=String(reason).trim();
  if(!reason){say('سبب الحذف إلزامي');return}
  rpc('rpc_crm_note_delete',{p_id:id,p_reason:reason}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_crm_note_delete')}catch(_){}return}
   return rpc('rpc_crm_notes_list',{p_status:ST.status||null,p_link_type:null,p_link_id:null,p_page:1,p_size:100}).then(function(list){
    var still=rowsOf(list).filter(function(x){return String(pick(x,['id'])||'')===String(id)});
    if(still.length){say('الحذف مش نافذ — الملاحظة لسه موجودة');load();return}
    say('اتحذفت الملاحظة');load();
   });
  }).catch(function(e){say((e&&(e.message||e.details||e.hint))||'مش قادر أحذف')});
 }
 function form(){
  var d=document.createElement('div'); d.id='v757dlg';
  d.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10100;display:flex;align-items:flex-start;justify-content:center;padding-top:8vh;direction:rtl';
  d.innerHTML='<div style="background:#fff;border-radius:14px;width:min(520px,94vw);padding:16px">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:14px">ملاحظة جديدة</b><button class="b sq g" type="button" id="v757x">×</button></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>الموضوع *</label><input class="ctl" id="v757subj"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>النص</label><textarea class="ctl" id="v757txt"></textarea></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>الحالة</label><select class="ctl" id="v757fst"><option value="مفتوحة">مفتوحة</option><option value="مغلقة">مغلقة</option></select></div>'
   +'<div id="v757err" style="display:none;color:#b91c1c;font-size:12px;margin-bottom:8px"></div>'
   +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="b g" type="button" id="v757cancel">رجوع</button><button class="b p" type="button" id="v757save">حفظ</button></div>'
   +'</div>';
  document.body.appendChild(d);
  function close(){try{d.remove()}catch(e){try{window.__swallow&&window.__swallow('L33707',e)}catch(_){}}}
  d.querySelector('#v757x').onclick=close; d.querySelector('#v757cancel').onclick=close;
  d.querySelector('#v757save').onclick=function(){
   var err=d.querySelector('#v757err'); err.style.display='none';
   var subj=String(d.querySelector('#v757subj').value||'').trim();
   var body=String(d.querySelector('#v757txt').value||'').trim();
   var st=d.querySelector('#v757fst').value||'مفتوحة';
   if(!subj){err.style.display='';err.textContent='الموضوع مطلوب.';return}
   var args={p_subject:subj,p_status:st};
   if(body)args.p_body=body;
   var btn=d.querySelector('#v757save'); btn.disabled=true; btn.textContent='بيتحفظ…';
   rpc('rpc_crm_note_save',args).then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_crm_note_save')}catch(_){}return}
    var id=(r&&(r.id||(r.row&&r.row.id)))||null;
    return rpc('rpc_crm_notes_list',{p_status:null,p_link_type:null,p_link_id:null,p_page:1,p_size:100}).then(function(list){
     var rows=rowsOf(list);
     var found=rows.filter(function(x){var rid=String(pick(x,['id'])||'');var rs=String(pick(x,['subject'])||'');return (id&&rid===String(id))||rs===subj});
     if(!found.length){btn.disabled=false;btn.textContent='حفظ';err.style.display='';err.textContent='النداء رجع بس الملاحظة مش موجودة في القراءة التانية — متسجلتش. الرد: '+JSON.stringify(r).slice(0,120);return}
     close(); say('اتضافت الملاحظة'); load();
    });
   }).catch(function(e){btn.disabled=false;btn.textContent='حفظ';err.style.display='';err.textContent=(e&&(e.message||e.details||e.hint))||'مش قادر أحفظ الملاحظة'});
  };
 }
 /* شيل crm-products من السايدبار */
 function dropNav(){
  try{
   document.querySelectorAll('[data-r="crm-products"],[data-route="crm-products"]').forEach(function(e){
    var li=e.closest('li')||e.parentNode; if(li&&li.style)li.style.display='none'; e.style.display='none';
   });
  }catch(e){console.warn('[v757] nav',e)}
 }
 var t=null;
 function sched(){if(t)return;t=setTimeout(function(){t=null;try{
  var s=document.getElementById('screen');
  if(route()==='crm-notes'&&s&&!document.getElementById('v757body')&&!document.getElementById('v757dlg')){shell()}
  dropNav();
 }catch(e){console.warn('[v757]',e)}},200)}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v757){window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(sched,150);setTimeout(sched,700);return r};try{_o.__v757=1}catch(e){try{window.__swallow&&window.__swallow('L33744',e)}catch(_){}}}
 try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L33745',e)}catch(_){}}
 setTimeout(sched,600); setTimeout(sched,1500);
})();

;

/* v758: leads (قراءة+حفظ+تحويل) · crm-calendar (أنشطة + فلتر تاريخ) · شيل زرار «فريق جديد» */
(function(){
 if(window.__v758)return; window.__v758=1;
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v758]',m)}catch(e){try{window.__swallow&&window.__swallow('L33754',e)}catch(_){}}}
 function rpc(n,a){return (window.SB&&typeof SB.rpc==='function')?SB.rpc(n,a||{}):Promise.reject(new Error('SB مش موجود'))}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data))||[])}
 function pick(o,n){if(!o)return null;for(var i=0;i<n.length;i++){var k=n[i];if(o[k]!=null&&o[k]!=='')return o[k]}return null}
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):E(v)}
 function today(){var d=new Date(),p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
 function table(head,rows){
  return '<div class="tw" style="overflow:auto"><table style="width:100%"><thead><tr>'+head.map(function(h){return '<th>'+E(h)+'</th>'}).join('')+'</tr></thead><tbody>'
   +rows.map(function(r){return '<tr>'+r.map(function(c){return '<td style="white-space:normal">'+c+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>';
 }
 function modal(id,title,fields,saveLabel,onSave){
  var d=document.createElement('div'); d.id=id;
  d.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10100;display:flex;align-items:flex-start;justify-content:center;padding-top:8vh;direction:rtl';
  d.innerHTML='<div style="background:#fff;border-radius:14px;width:min(540px,94vw);max-height:86vh;overflow:auto;padding:16px">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:14px">'+E(title)+'</b><button class="b sq g" type="button" id="'+id+'x">×</button></div>'
   +fields.map(function(f){return '<div class="field2" style="margin-bottom:8px"><label>'+E(f.l)+(f.req?' *':'')+'</label>'+(f.t==='ta'?'<textarea class="ctl" id="'+id+f.k+'"></textarea>':(f.t==='sel'?'<select class="ctl" id="'+id+f.k+'">'+f.opts.map(function(o){return '<option value="'+E(o)+'">'+E(o)+'</option>'}).join('')+'</select>':(f.t==='date'?'<input class="ctl" type="date" id="'+id+f.k+'" value="'+(f.v||today())+'">':'<input class="ctl" id="'+id+f.k+'" value="'+E(f.v||'')+'">')))+'</div>'}).join('')
   +'<div id="'+id+'err" style="display:none;color:#b91c1c;font-size:12px;margin-bottom:8px"></div>'
   +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="b g" type="button" id="'+id+'c">رجوع</button><button class="b p" type="button" id="'+id+'s">'+E(saveLabel)+'</button></div></div>';
  document.body.appendChild(d);
  function close(){try{d.remove()}catch(e){try{window.__swallow&&window.__swallow('L33775',e)}catch(_){}}}
  d.querySelector('#'+id+'x').onclick=close; d.querySelector('#'+id+'c').onclick=close;
  d.querySelector('#'+id+'s').onclick=function(){
   var err=d.querySelector('#'+id+'err'); err.style.display='none';
   var vals={}; fields.forEach(function(f){var e=d.querySelector('#'+id+f.k);vals[f.k]=e?String(e.value||'').trim():''});
   var miss=fields.filter(function(f){return f.req&&!vals[f.k]});
   if(miss.length){err.style.display='';err.textContent='مطلوب: '+miss.map(function(f){return f.l}).join(' · ');return}
   var btn=d.querySelector('#'+id+'s'); btn.disabled=true; btn.textContent='بيتحفظ…';
   onSave(vals,function(msg){btn.disabled=false;btn.textContent=saveLabel;if(msg){err.style.display='';err.textContent=msg}},close);
  };
  return d;
 }
 var LS={q:'',status:''};
 function leadsShell(){
  var s=document.getElementById('screen'); if(!s)return;
  s.innerHTML='<div class="phead"><div class="ptitle"><div><h2 style="font-size:19px">العملاء المحتملين</h2></div></div>'
   +'<div class="acts"><button class="b g" type="button" id="v758lrel">تحديث</button><button class="b p" type="button" id="v758ladd">عميل محتمل جديد</button></div></div>'
   +'<div class="cols" style="--n:2;margin:10px 0"><div class="field2"><label>بحث</label><input class="ctl" id="v758lq" placeholder="اسم أو شركة أو هاتف" value="'+E(LS.q)+'"></div>'
   +'<div class="field2"><label>الحالة</label><select class="ctl" id="v758lst"><option value="">الكل</option><option value="جديد">جديد</option><option value="مفتوح">مفتوح</option><option value="تم الرد">تم الرد</option><option value="فرصة">فرصة</option><option value="عرض سعر">عرض سعر</option><option value="مهتم">مهتم</option><option value="تحول لعميل">تحول لعميل</option><option value="مفقود">مفقود</option><option value="ممنوع التواصل">ممنوع التواصل</option></select></div></div>'
   +'<div id="v758lbody" class="mut" style="padding:8px">بيتم التحميل…</div>';
  var rel=s.querySelector('#v758lrel'); if(rel)rel.onclick=function(){leadsLoad()};
  var add=s.querySelector('#v758ladd'); if(add)add.onclick=function(){leadForm()};
  var q=s.querySelector('#v758lq'); if(q){var t=null;q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){LS.q=q.value.trim();leadsLoad()},350)})}
  var st=s.querySelector('#v758lst'); if(st)st.onchange=function(){LS.status=st.value;leadsLoad()};
  leadsLoad();
 }
 function leadsLoad(){
  var b=document.getElementById('v758lbody'); if(!b)return;
  b.innerHTML='<div class="mut">بيتم التحميل…</div>';
  rpc('rpc_crm_leads_list',{p_status:LS.status||null,p_search:LS.q||null,p_page:1,p_size:100}).then(function(r){
   var rows=rowsOf(r);
   if(!rows.length){b.innerHTML='<div class="mut" style="padding:12px 0">'+(LS.q||LS.status?'مفيش نتائج مطابقة':'مفيش عملاء محتملين مسجّلين')+'</div>';return}
   var head=['الرقم','الاسم','الشركة','الهاتف','البريد','النوع','الحالة','المصدر',''];
   var body=rows.map(function(x){
    var id=String(pick(x,['id'])||'');
    var conv=String(pick(x,['status'])||'')==='تحول لعميل';
    var act=conv?'<span class="mut" style="font-size:11px">محوّل بالفعل</span>':'<button class="b" type="button" data-v758conv="'+E(id)+'">حوّل لعميل</button>';
    return [E(pick(x,['number'])||'لم يُسجَّل'),E(pick(x,['personName'])||'لم يُسجَّل'),E(pick(x,['organizationName'])||'—'),E(pick(x,['phone'])||'—'),E(pick(x,['email'])||'—'),E(pick(x,['type'])||'—'),E(pick(x,['status'])||'لم يُسجَّل'),E(pick(x,['source'])||'—'),act];
   });
   var total=(r&&typeof r.total==='number')?r.total:null;
   b.innerHTML=table(head,body)+'<div class="mut" style="font-size:11.5px;margin-top:6px">عدد العملاء المحتملين: '+(total==null?'لم يُسجَّل':total)+'</div>';
   [].slice.call(b.querySelectorAll('[data-v758conv]')).forEach(function(btn){btn.onclick=function(){convertLead(btn.getAttribute('data-v758conv'),btn)}});
  }).catch(function(e){
   b.innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;padding:10px;font-size:12.5px">'+E((e&&(e.message||e.details||e.hint))||'مش قادر أجيب العملاء المحتملين')+'</div>';
  });
 }
 function convertLead(id,btn){
  if(!id){say('معرف العميل المحتمل مش موجود');return}
  window.__cfm('تحويل العميل المحتمل لعميل فعلي؟ ده بينشئ سجل عميل.',function(){
  btn.disabled=true; btn.textContent='بيتحوّل…';
  rpc('rpc_crm_lead_convert',{p_lead_id:id}).then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_crm_lead_convert')}catch(_){}return}
   return rpc('rpc_crm_leads_list',{p_status:null,p_search:null,p_page:1,p_size:100}).then(function(list){
    var row=rowsOf(list).filter(function(x){return String(pick(x,['id'])||'')===String(id)})[0];
    var st=row?String(pick(row,['status'])||''):'';
    if(st!=='تحول لعميل'){btn.disabled=false;btn.textContent='حوّل لعميل';say('التحويل مش نافذ — الحالة لسه «'+(st||'غير معروفة')+'»');leadsLoad();return}
    say('اتحوّل لعميل'); leadsLoad();
   });
  }).catch(function(e){btn.disabled=false;btn.textContent='حوّل لعميل';say((e&&(e.message||e.details||e.hint))||'مش قادر أحوّل')});
  });
 }
 function leadForm(){
  modal('v758lf','عميل محتمل جديد',[
   {k:'person',l:'الاسم',req:1},{k:'org',l:'الشركة'},
   /* v768: نوع العميل المحتمل قيد CHECK على العمود (مفيش جدول) — القيم التلاتة من تعريف القاعدة نفسه */
   {k:'type',l:'النوع',t:'sel',opts:['عميل','شريك قناة','استشاري']},
   {k:'phone',l:'الهاتف'},{k:'email',l:'البريد'},
   {k:'source',l:'المصدر',t:'sel',opts:['— بيتم التحميل… —']},
   {k:'notes',l:'ملاحظات',t:'ta'}
  ],'حفظ',function(v,err,close){
   var args={p_person_name:v.person,p_lead_type:(v.type||'عميل'),p_status:'جديد'};
   if(v.org)args.p_organization_name=v.org;
   if(v.phone)args.p_phone=v.phone;
   if(v.email)args.p_email=v.email;
   if(v.source)args.p_source=v.source;
   if(v.notes)args.p_notes=v.notes;
   rpc('rpc_crm_lead_save',args).then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_crm_lead_save')}catch(_){}return}
    var id=(r&&(r.id||(r.row&&r.row.id)))||null;
    return rpc('rpc_crm_leads_list',{p_status:null,p_search:v.person,p_page:1,p_size:100}).then(function(list){
     var rows=rowsOf(list);
     var found=rows.filter(function(x){var rid=String(pick(x,['id'])||'');var nm=String(pick(x,['personName'])||'');return (id&&rid===String(id))||nm===v.person});
     if(!found.length){err('النداء رجع بس العميل المحتمل مش موجود في القراءة التانية — متسجلش. الرد: '+JSON.stringify(r).slice(0,110));return}
     close(); say('اتضاف العميل المحتمل'); leadsLoad();
    });
   }).catch(function(e){err((e&&(e.message||e.details||e.hint))||'مش قادر أحفظ')});
  });
  /* v769: المصدر من القاعدة — ولو النداء فشل الشارة الحمرا بتظهر */
  setTimeout(function(){
   var dlg=document.getElementById('v758lf'); if(!dlg)return;
   var all=[].slice.call(dlg.querySelectorAll('select'));
   var src=all.filter(function(x){var lab=x.closest('.field2');return lab&&/المصدر/.test(lab.textContent||'')})[0];
   if(!src)return;
   rpc('rpc_crm_lead_sources_list',{p_search:null,p_page:1,p_size:100}).then(function(r){
    var rows=rowsOf(r);
    if(!rows.length){src.innerHTML='<option value="">مفيش مصادر مسجّلة في القاعدة</option>';return}
    src.innerHTML='<option value="">— اختر المصدر —</option>'+rows.map(function(x){var nm=String(pick(x,['name'])||'').trim();return nm?('<option value="'+E(nm)+'">'+E(nm)+'</option>'):''}).join('');
   }).catch(function(e){
    window.__rpcErr&&window.__rpcErr('مصادر العملاء المحتملين',e);
    src.innerHTML='<option value="">'+(window.__errText?window.__errText(e):'تعذّر تحميل المصادر')+'</option>';
   });
  },60);
 }
 var CS={from:'',to:'',view:'list',y:0,m:0};
 function p2n(x){return ('0'+x).slice(-2)}
 function calShell(){
  var s=document.getElementById('screen'); if(!s)return;
  var d0=new Date(); var y=d0.getFullYear(), m=('0'+(d0.getMonth()+1)).slice(-2);
  CS.from=CS.from||(y+'-'+m+'-01'); CS.to=CS.to||today();
  if(!CS.y){CS.y=d0.getFullYear();CS.m=d0.getMonth()+1}
  var isCal=CS.view==='cal';
  s.innerHTML='<div class="phead"><div class="ptitle"><div><h2 style="font-size:19px">التقويم</h2></div></div>'
   +'<div class="acts">'
   +'<button class="b'+(isCal?'':' p')+'" type="button" id="v758clist">قايمة</button>'
   +'<button class="b'+(isCal?' p':'')+'" type="button" id="v758ccal">تقويم</button>'
   +'<button class="b g" type="button" id="v758crel">تحديث</button>'
   +'<button class="b" type="button" id="v758cfull">نموذج كامل</button>'
   +'<button class="b p" type="button" id="v758cadd">نشاط جديد</button></div></div>'
   +(isCal?'':'<div class="cols" style="--n:2;margin:10px 0"><div class="field2"><label>من تاريخ</label><input class="ctl" type="date" id="v758cf" value="'+CS.from+'"></div>'
   +'<div class="field2"><label>إلى تاريخ</label><input class="ctl" type="date" id="v758ct" value="'+CS.to+'"></div></div>')
   +'<div id="v758cbody" class="mut" style="padding:8px">بيتم التحميل…</div>';
  var rel=s.querySelector('#v758crel'); if(rel)rel.onclick=function(){isCal?calGrid():calLoad()};
  var add=s.querySelector('#v758cadd'); if(add)add.onclick=function(){actForm()};
  var full=s.querySelector('#v758cfull'); if(full)full.onclick=function(){try{console.log('[v1502] فتح crm-act-new')}catch(_){};try{window.openRoute('crm-act-new')}catch(e){say('مش قادر أفتح النموذج الكامل')}};
  var lb=s.querySelector('#v758clist'); if(lb)lb.onclick=function(){CS.view='list';calShell()};
  var cb=s.querySelector('#v758ccal'); if(cb)cb.onclick=function(){CS.view='cal';calShell()};
  var f=s.querySelector('#v758cf'); if(f)f.onchange=function(){CS.from=f.value;calLoad()};
  var t2=s.querySelector('#v758ct'); if(t2)t2.onchange=function(){CS.to=t2.value;calLoad()};
  if(isCal)calGrid(); else calLoad();
 }
 /* v1502: وضع التقويم — شبكة شهر من نفس rpc_crm_activities_list. ضغط يوم = نشاط جديد بتاريخه. */
 var CMN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
 var CDY=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];
 function calGrid(){
  var b=document.getElementById('v758cbody'); if(!b)return;
  var y=CS.y, m=CS.m;
  var dim=new Date(y,m,0).getDate();
  var firstISO=y+'-'+p2n(m)+'-01', lastISO=y+'-'+p2n(m)+'-'+p2n(dim);
  b.innerHTML='<div class="mut">بيتم التحميل…</div>';
  rpc('rpc_crm_activities_list',{p_lead_id:null,p_opportunity_id:null,p_status:null,p_page:1,p_size:300,p_from:firstISO,p_to:lastISO}).then(function(r){
   var rows=rowsOf(r), byDay={};
   rows.forEach(function(x){var d=String(pick(x,['dueDate','due_date'])||'').slice(0,10); if(!d)return; (byDay[d]=byDay[d]||[]).push(x)});
   var pad=(new Date(y,m-1,1).getDay()+1)%7;
   var h='<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">'
    +'<button class="b" type="button" id="v758cprev">‹</button>'
    +'<b style="font-size:14px">'+CMN[m-1]+' '+y+'</b>'
    +'<button class="b" type="button" id="v758cnext">›</button>'
    +'<span class="mut" style="font-size:11.5px">أنشطة الشهر: '+rows.length+'</span></div>';
   h+='<div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px">';
   CDY.forEach(function(d){h+='<div class="mut" style="font-size:11px;text-align:center">'+d+'</div>'});
   for(var i=0;i<pad;i++)h+='<div style="min-height:84px;border:1px solid var(--line);border-radius:10px;background:#fafbfe"></div>';
   var td=today();
   for(var d=1;d<=dim;d++){
    var iso=y+'-'+p2n(m)+'-'+p2n(d), items=byDay[iso]||[], isT=(iso===td);
    h+='<div data-cal-day="'+iso+'" onclick="try{window.__calDay1502(\''+iso+'\')}catch(e){}" title="إضافة نشاط فى '+iso+'" style="min-height:84px;cursor:pointer;border:1px solid '+(isT?'var(--pri)':'var(--line)')+';border-radius:10px;padding:6px;background:#fff">'
     +'<div style="font-size:11.5px;font-weight:700;color:'+(isT?'var(--pri)':'inherit')+'">'+d+'</div>'
     +items.map(function(a){return '<div style="margin-top:3px;font-size:10.5px;padding:2px 5px;border-radius:5px;background:#eef2ff;border-inline-start:3px solid var(--indigo);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+E(pick(a,['subject'])||'بدون موضوع')+'</div>'}).join('')
     +'</div>';
   }
   h+='</div><div class="mut" style="font-size:11.5px;margin-top:8px">اضغط على أى يوم تضيف نشاط بتاريخه. الأنشطة اللى لها تاريخ استحقاق فى الشهر بتظهر جوه اليوم.</div>';
   b.innerHTML=h;
   try{console.log('[v1502] شبكة التقويم', y+'-'+p2n(m), 'أنشطة:', rows.length)}catch(_){}
   var pr=document.getElementById('v758cprev'), nx=document.getElementById('v758cnext');
   if(pr)pr.onclick=function(){CS.m--;if(CS.m<1){CS.m=12;CS.y--}calGrid()};
   if(nx)nx.onclick=function(){CS.m++;if(CS.m>12){CS.m=1;CS.y++}calGrid()};
  }).catch(function(e){
   b.innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;padding:10px;font-size:12.5px">'+E((e&&(e.message||e.details||e.hint))||'مش قادر أجيب أنشطة الشهر')+'</div>';
  });
 }
 window.__calDay1502=function(iso){
  try{console.log('[v1503] ضغط يوم → نشاط جديد بتاريخ',iso)}catch(_){}
  try{ actForm(iso) }catch(_e){ say('مش قادر أفتح نموذج النشاط') }
 };
 function calLoad(){
  var b=document.getElementById('v758cbody'); if(!b)return;
  b.innerHTML='<div class="mut">بيتم التحميل…</div>';
   rpc('rpc_crm_activities_list',{p_lead_id:null,p_opportunity_id:null,p_status:null,p_page:1,p_size:200,p_from:CS.from||null,p_to:CS.to||null}).then(function(r){
   var rows=rowsOf(r);
   var filtered=rows;
   if(!filtered.length){b.innerHTML='<div class="mut" style="padding:12px 0">مفيش أنشطة في الفترة دي</div>';return}
   var head=['النوع','الموضوع','العميل المحتمل','الفرصة','تاريخ الاستحقاق','الحالة','النتيجة'];
   var body=filtered.map(function(x){return [E(pick(x,['activityType'])||'—'),E(pick(x,['subject'])||'لم يُسجَّل'),E(pick(x,['leadName'])||'—'),E(pick(x,['opportunityName'])||'—'),dt(pick(x,['dueDate'])),E(pick(x,['status'])||'لم يُسجَّل'),E(pick(x,['outcome'])||'—')]});
   var _f=(r&&r.filters)||null;
   b.innerHTML=table(head,body)+'<div class="mut" style="font-size:11.5px;margin-top:6px">عدد الأنشطة في الفترة: '+filtered.length+(_f?(' · الفلتر في القاعدة: '+(String(_f.from||CS.from||'—'))+' → '+(String(_f.to||CS.to||'—'))):'')+'</div>';
  }).catch(function(e){
   b.innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;padding:10px;font-size:12.5px">'+E((e&&(e.message||e.details||e.hint))||'مش قادر أجيب الأنشطة')+'</div>';
  });
 }
 function actForm(iso){
  modal('v758af','نشاط جديد',[
   {k:'type',l:'النوع',t:'sel',opts:['مكالمة','زيارة','بريد','اجتماع','مهمة']},
   {k:'subject',l:'الموضوع',req:1},
   {k:'due',l:'تاريخ الاستحقاق',t:'date',v:iso||today()},
   {k:'status',l:'الحالة',t:'sel',opts:['مفتوح','منتهي','ملغي']}
  ],'حفظ',function(v,err,close){
   var args={p_activity_type:v.type||'مكالمة',p_subject:v.subject,p_status:v.status||'مفتوح'};
   if(v.due)args.p_due_date=v.due;
   rpc('rpc_crm_activity_save',args).then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_crm_activity_save')}catch(_){}return}
    var id=(r&&(r.id||(r.row&&r.row.id)))||null;
    return rpc('rpc_crm_activities_list',{p_lead_id:null,p_opportunity_id:null,p_status:null,p_page:1,p_size:200}).then(function(list){
     var rows=rowsOf(list);
     var found=rows.filter(function(x){var rid=String(pick(x,['id'])||'');var sb=String(pick(x,['subject'])||'');return (id&&rid===String(id))||sb===v.subject});
     if(!found.length){err('النداء رجع بس النشاط مش موجود في القراءة التانية — متسجلش. الرد: '+JSON.stringify(r).slice(0,110));return}
     close(); say('اتضاف النشاط'); if(CS.view==='cal')calGrid(); else calLoad();
    });
   }).catch(function(e){err((e&&(e.message||e.details||e.hint))||'مش قادر أحفظ النشاط')});
  });
 }
 function dropTeamBtn(){
  /* v1316: زر «فريق جديد» بقى شغّال فعلاً (إضافة على rpc_add_sales_team) — ممنوع يتخفى */
  return;
 }
 var t=null;
 function sched(){if(t)return;t=setTimeout(function(){t=null;try{
  var s=document.getElementById('screen');
  if(route()==='leads'&&s&&!document.getElementById('v758lbody'))leadsShell();
  if(route()==='crm-calendar'&&s&&!document.getElementById('v758cbody'))calShell();
  dropTeamBtn();
 }catch(e){console.warn('[v758]',e)}},200)}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v758){window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(sched,150);setTimeout(sched,700);return r};try{_o.__v758=1}catch(e){try{window.__swallow&&window.__swallow('L33939',e)}catch(_){}}}
 try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L33940',e)}catch(_){}}
 setTimeout(sched,600);
})();

;

/* v765: لوحة CRM من rpc_crm_dashboard() */
(function(){
 if(window.__v765)return; window.__v765=1;
 function rpc(n,a){return (window.SB&&typeof SB.rpc==='function')?SB.rpc(n,a||{}):Promise.reject(new Error('SB مش موجود'))}
 function route(){try{return String(typeof ROUTE!=='undefined'?(ROUTE||''):'')}catch(e){return ''}}
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function isNum(v){return v!=null&&v!==''&&isFinite(Number(v))}
 function num(v){return isNum(v)?('<bdi dir="ltr">'+Number(v).toLocaleString('en-US')+'</bdi>'):'<span style="color:#b45309">لم يُسجَّل</span>'}
 function money(v){return isNum(v)?('<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'):'<span style="color:#b45309">لم يُسجَّل</span>'}
 function pct(v){return isNum(v)?('<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{maximumFractionDigits:2})+'%</bdi>'):'<span style="color:#b45309">لم يُسجَّل</span>'}
 function cards(pairs){
  return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:10px">'
   +pairs.map(function(p){return '<div style="border:1px solid #e5e7eb;border-radius:10px;padding:9px 11px;background:#fff"><span style="display:block;color:#6b7280;font-size:11.5px;margin-bottom:3px">'+E(p[0])+'</span><b style="font-size:17px">'+p[1]+'</b></div>'}).join('')+'</div>';
 }
 function shell(){
  var s=document.getElementById('screen'); if(!s)return;
  s.innerHTML='<div class="phead"><div class="ptitle"><div><h2 style="font-size:19px">لوحة تحكم CRM</h2></div></div>'
   +'<div class="acts"><button class="b g" type="button" id="v765rel">تحديث</button></div></div>'
   +'<div id="v765body" class="mut" style="padding:8px">بيتم التحميل…</div>';
  var rel=s.querySelector('#v765rel'); if(rel)rel.onclick=function(){load()};
  load();
 }
 function load(){
  var b=document.getElementById('v765body'); if(!b)return;
  b.innerHTML='<div class="mut">بيتم التحميل…</div>';
  var __slow=false;
  var __to=setTimeout(function(){ __slow=true; var bb=document.getElementById('v765body'); if(bb)bb.innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;padding:10px;font-size:12.5px">استعلام لوحة CRM أخد وقت أطول من المسموح — القاعدة قطعت الاستعلام (statement timeout). مفيش أرقام هتتعرض، ومش هنعرض أرقام ناقصة.</div>'; },12000);
  rpc('rpc_crm_dashboard',{}).then(function(d){
   clearTimeout(__to); if(__slow)return;
   if(!d||typeof d!=='object'){b.innerHTML='<div class="mut">الدالة رجعت رد مش مفهوم.</div>';return}
   if(d.hasData===false){b.innerHTML='<div class="mut" style="padding:12px 0">مفيش بيانات CRM للفترة</div>';return}
   var html=cards([
    ['عملاء محتملون',num(d.leadsTotal)],
    ['فرص مفتوحة',num(d.openOpportunities)],
    ['فرص مكسوبة',num(d.wonOpportunities)],
    ['فرص مفقودة',num(d.lostOpportunities)],
    ['قيمة الفرص',money(d.pipelineValue)],
    ['نسبة التحويل',pct(d.conversionRate)],
    ['أنشطة متأخرة',num(d.overdueActivities)],
    ['إجمالي الأنشطة',num(d.activitiesTotal)]
   ]);
   var byType=Array.isArray(d.leadsByType)?d.leadsByType:[];
   if(byType.length){
    html+='<div class="card sec"><b style="font-size:13px">العملاء المحتملون حسب النوع</b>'
     +'<div class="tw" style="overflow:auto;margin-top:8px"><table style="width:100%"><thead><tr><th>النوع</th><th>العدد</th></tr></thead><tbody>'
     +byType.map(function(x){return '<tr><td>'+E(x.type||'لم يُسجَّل')+'</td><td>'+num(x.count)+'</td></tr>'}).join('')
     +'</tbody></table></div></div>';
   }else{
    html+='<div class="mut" style="margin-top:6px">توزيع العملاء المحتملين حسب النوع: مفيش</div>';
   }
   b.innerHTML=html;
  }).catch(function(e){
   b.innerHTML='<div style="border:1px solid #f0b429;background:#fffbea;color:#7a5b00;border-radius:10px;padding:10px;font-size:12.5px">'+E((e&&(e.message||e.details||e.hint))||'مش قادر أجيب لوحة CRM')+'</div>';
  });
 }
 var t=null;
 function sched(){if(t)return;t=setTimeout(function(){t=null;try{
  var s=document.getElementById('screen');
  if(route()==='crm-dashboard'&&s&&!document.getElementById('v765body'))shell();
 }catch(e){console.warn('[v765]',e)}},200)}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__v765){window.openRoute=function(){var r=_o.apply(this,arguments);setTimeout(sched,150);setTimeout(sched,700);return r};try{_o.__v765=1}catch(e){try{window.__swallow&&window.__swallow('L34171',e)}catch(_){}}}
 try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L34172',e)}catch(_){}}
 setTimeout(sched,600);
})();

/* v769: أي تنقل بين الشاشات يقفل كل الطبقات — مودالات وبانلات وقوايم */
(function(){
 if(window.__layerClean)return; window.__layerClean=1;
 /* v1000: سجل النوافذ المفتوحة. التنقل بيقفل النوافذ اللى كانت مفتوحة *قبل* ما التنقل يبدأ
    — مش أى عنصر شكله نافذة. نافذة بتتفتح بعد بداية الرسم (زى «أصل جديد») مبتتقفلش. */
 window.__modals=window.__modals||[];
 if(!window.__regModal)window.__regModal=function(el,close){
  try{ if(!el)return; window.__modals.push({el:el,close:(typeof close==='function'?close:function(){try{el.remove()}catch(e){}})}); }catch(e){}
 };
 if(!window.__closeModalsFrom)window.__closeModalsFrom=function(list){
  try{
   (list||[]).forEach(function(m){ try{ if(!m||!m.el||!m.el.isConnected)return; (m.close||function(){m.el.remove()})(); }catch(e){} });
   window.__modals=(window.__modals||[]).filter(function(m){return !!(m&&m.el&&m.el.isConnected)});
  }catch(e){}
 };
 function sweep(){
  try{
   ['v753dlg','v757dlg','v758lf','v758af'].forEach(function(id){var e=document.getElementById(id); if(e&&e.parentNode)e.parentNode.removeChild(e)});
   /* v1000: المسح الشامل لكل نافذة/طبقة اتشال. الإقفال بقى من سجل __modals
      وقت التنقل نفسه (__closeModalsFrom)، مش بالشكل. */
  }catch(e){try{window.__swallow&&window.__swallow('L34189',e)}catch(_){}}
 }
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__layerClean){window.openRoute=function(){var __prev=(typeof ROUTE!=='undefined'?String(ROUTE):'');var __prior=(window.__modals||[]).slice();var r=_o.apply(this,arguments);try{if((typeof ROUTE!=='undefined'?String(ROUTE):'')!==__prev)window.__closeModalsFrom(__prior)}catch(e){}sweep();setTimeout(sweep,60);setTimeout(sweep,300);return r};try{_o.__layerClean=1}catch(e){try{window.__swallow&&window.__swallow('L34192',e)}catch(_){}}}
 window.addEventListener('hashchange',function(){setTimeout(sweep,50)});
})();

/* v770: الشاشات الخمس المقفولة — حالة بس، من غير تحميل قرار على حد */
(function(){
 if(window.__closedScreens)return; window.__closedScreens=1;
 var CLOSED={'asset-cap':1,'item-costs':1,'trip-settle':1,'custody-settle':1};
 var MSG='الشاشة دي مش متاحة دلوقتي. مش محتاج صلاحية، ومش عطل في حسابك — هنسأل ونقولك.';
 function fix(){
  try{
   var r=String(typeof ROUTE!=='undefined'?(ROUTE||''):'');
   if(!CLOSED[r])return;
   var sc=document.getElementById('screen'); if(!sc)return;
   if(sc.querySelector('[data-closed]'))return;
   var txt=sc.innerText||'';
   var seen=(window.__closedSeen=window.__closedSeen||{});
   if(!/صلاحية|خطأ|تعذّر|مش قادر|—/.test(txt)&&!seen[r])return;
   seen[r]=1;
   var n=document.createElement('div');
   n.setAttribute('data-closed','1');
   n.style.cssText='margin:12px 0;padding:12px 14px;border:1px solid #fdba74;background:#fff7ed;color:#9a3412;border-radius:10px;font-size:13px;line-height:1.9';
   n.textContent=MSG;
   var wrote=false;
   [].slice.call(sc.querySelectorAll('*')).forEach(function(e){
    if(e.children&&e.children.length)return;
    var t=String(e.textContent||'');
    if(/مالكش صلاحية|permission denied/i.test(t)){ e.textContent=MSG; wrote=true; }
   });
   if(!wrote){ var host=sc.querySelector('.phead'); host=host?(host.nextElementSibling||host.parentElement):sc; host.insertBefore(n, host.firstChild); }

  }catch(e){try{window.__swallow&&window.__swallow('L34223',e)}catch(_){}}
 }
 var t=null;function sched(){if(t)return;t=setTimeout(function(){t=null;fix()},300)}
 try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L34226',e)}catch(_){}}
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__closed){window.openRoute=function(){var x=_o.apply(this,arguments);setTimeout(function(){try{fix()}catch(e){};try{window.__closedPaint&&window.__closedPaint()}catch(e){};;try{window.aiFill&&window.aiFill()}catch(e){}},200);setTimeout(function(){try{fix()}catch(e){};try{window.__closedPaint&&window.__closedPaint()}catch(e){};;try{window.aiFill&&window.aiFill()}catch(e){}},900);return x};try{_o.__closed=1}catch(e){try{window.__swallow&&window.__swallow('L34228',e)}catch(_){}}}
 setTimeout(fix,1200);
})();

/* v807: مشغّل نهائى — ضبط المصنع عدّاد الشارة مع كل تنقّل + تثبيت رسالة الشاشات المقفولة */
(function(){
 if(window.__finalHook)return; window.__finalHook=1;
 var _o=window.openRoute;
 if(typeof _o!=='function')return;
 window.openRoute=function(){
  try{ window.__rpcErrs=[]; }catch(e){}
  var r=_o.apply(this,arguments);
  var fire=function(){ try{window.__closedPaint&&window.__closedPaint()}catch(e){} try{window.__loadingWatch&&window.__loadingWatch()}catch(e){} try{window.aiFill&&window.aiFill()}catch(e){} };
  setTimeout(fire,250); setTimeout(fire,900); setTimeout(fire,2200);
  return r;
 };
})();

;

/* v886: نداء قراءة متكرر بنفس الوسائط خلال ١٥٠٠ مللى بياخد نفس النتيجة */
(function(){
 if(window.__v886dedupe)return; window.__v886dedupe=1;
 var cache={};
 function key(n,a){try{return n+'|'+JSON.stringify(a||{})}catch(e){return n+'|?'}}
 function install(){
  if(!window.SB||typeof window.SB.rpc!=='function'||window.SB.rpc.__v886)return false;
  var _rpc=window.SB.rpc;
  var w=function(name,args){
   var nm=String(name||'');
   /* v1243: `_get` مفيش كاش خالص — قراءة سجل واحد بالفهرس رخيصة، ومفيش سبب تعرض شاشة تفاصيل نسخة قديمة.
      `_list` و`_summary` بس، والمدة ٦٠٠ مللى: الغرض منع نفس القايمة تتقرا مرتين فى نفس الرسمة. */
   if(!/(_list|_summary)$/.test(nm))return _rpc.apply(this,arguments);
   var k=key(nm,args), now=Date.now(), hit=cache[k];
   if(hit&&(now-hit.t)<600){ try{console.log('[v886] نداء مكرر اتلغى:',nm)}catch(e){} return hit.p; }
   var p=_rpc.apply(this,arguments);
   cache[k]={t:now,p:p};
   p.catch(function(){ delete cache[k] });
   setTimeout(function(){ if(cache[k]&&Date.now()-cache[k].t>=600) delete cache[k] },650);
   return p;
  };
  try{w.__v886=1}catch(e){}
  /* v1242: كاش القراءة ده ١٥٠٠ مللى — لازم يتفضّى بعد أى كتابة ناجحة،
     وإلا الشاشة بتقرا نتيجة قديمة بعد ما غيّرت نفسها. */
  try{ window.__rpcReadCache=cache; window.__rpcReadCacheClear=function(){ for(var q in cache){ try{delete cache[q]}catch(e){} } } }catch(e){}
  window.SB.rpc=w;
  return true;
 }
 install(); setTimeout(install,0); setTimeout(install,300); setTimeout(install,900);
})();
/* v884: أى رد قراءة بيوصل بعد ما الشاشة اتغيرت بيتلغى — مايرسمش فوق شاشة تانية */
(function(){
 if(window.__v884guard)return; window.__v884guard=1;
 function setRoute(k){try{window.__v884route=String(k==null?'':k)}catch(e){}}
 function install(){
  if(!window.SB||typeof window.SB.rpc!=='function'||window.SB.rpc.__v884)return false;
  var _rpc=window.SB.rpc;
  var w=function(name,args){
   var mine=window.__v884route;
   var p=_rpc.apply(this,arguments);
   var nm=String(name||'');
   if(!/(_list|_get)$/.test(nm))return p;
   return new Promise(function(res,rej){
    p.then(function(v){
     if(window.__v884route!==mine){ try{console.warn('[v884] رد قديم اتلغى:',nm)}catch(e){} return; }
     res(v);
    }).catch(function(e){
     if(window.__v884route!==mine)return;
     rej(e);
    });
   });
  };
  try{w.__v884=1}catch(e){}
  window.SB.rpc=w;
  return true;
 }
 install(); setTimeout(install,0); setTimeout(install,300); setTimeout(install,900);
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v884){
   var f=window.openRoute;
   window.openRoute=function(){setRoute(arguments[0]);return f.apply(this,arguments)};
   try{window.openRoute.__v884=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,300); setTimeout(hook,900);
 try{setRoute(window.__v879route||'')}catch(e){}
})();
/* v877: محرك إلغاء المستندات — سبب إلزامى + تأكيد + إعادة قراءة */
(function(){
 if(window.__v877void)return; window.__v877void=1;
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v877]',m)}catch(e){}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function isBus(m){return /بالفعل|مقفول|غير كافي|غير كافى|مش مسموح|مرفوض|مطلوب|لا تملك|مفيش|مش موجود|مرحّل|مرحل|مسدد/i.test(String(m||''))}
 function uuidish(v){return typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)}
 function isVoided(r){if(!r)return false;if(r.voided===true)return true;if(r.voided_at /* عقد مختلط — الاحتياطى مقصود */ ||r.voidedAt)return true;return /ملغ|void|cancel/i.test(String(r.status||r.doc_status||r.docStatus||r.state||''))}
 var DOCS=[
  {key:'purchase-returns',lab:'المرتجع',title:/مرتجع/,head:/رقم المرتجع/,list:'rpc_supplier_returns_list',arr:'returns',void:'rpc_void_supplier_return',param:'p_return_id',
   args:function(no){return {p_from:null,p_to:null,p_search:no,p_include_voided:true,p_limit:20,p_offset:0}}},
  {key:'purchase-orders',lab:'أمر الشراء',title:/أوامر الشراء|أمر شراء/,head:/رقم الأمر|أمر الشراء/,list:'rpc_purchase_orders_list',arr:'rows',void:'rpc_void_purchase_order',param:'p_order_id',
   args:function(no){return {p_search:no,p_supplier_id:null,p_doc_status:null,p_from:null,p_to:null,p_page:1,p_size:20}}},
  {key:'quotations',lab:'عرض السعر',title:/عروض الأسعار|عرض سعر/,head:/رقم العرض|عرض السعر/,list:'rpc_quotations_list',arr:'rows',void:'rpc_void_quotation',param:'p_quotation_id',
   args:function(no){return {p_quotation_type:null,p_status:null,p_search:no,p_page:1,p_size:20}}},
  {key:'credit-notes',lab:'الإشعار الدائن',title:/دائنة/,head:/رقم الفاتورة|رقم الإشعار|إشعار/,list:'rpc_credit_notes_list',arr:'rows',void:'rpc_void_credit_note',param:'p_note_id',
   args:function(no){return {p_search:no,p_from:null,p_to:null,p_customer_id:null,p_include_voided:true,p_page:1,p_size:20}}},
  {key:'debit-notes',lab:'الإشعار المدين',title:/مدينة/,head:/رقم الإشعار|إشعار/,list:'rpc_debit_notes_list',arr:'rows',void:'rpc_void_debit_note',param:'p_note_id',
   args:function(no){return {p_search:no,p_from:null,p_to:null,p_customer_id:null,p_include_voided:true,p_page:1,p_size:20}}}
 ];
 function pageTitle(){var e=document.querySelector('#screen .ptitle h2');return e?String(e.textContent||'').trim():''}
 function headText(){var ths=document.querySelectorAll('#screen table thead th'),t='';for(var i=0;i<ths.length;i++)t+=' '+String(ths[i].textContent||'').trim();return t}
 function docFor(){var t=pageTitle(),h=headText();for(var i=0;i<DOCS.length;i++){var d=DOCS[i];if(d.title.test(t)&&d.head.test(h))return d}return null}
 function rowsOfRes(res,d){var a=res&&(res[d.arr]||res.rows||res.returns||res.data);return Array.isArray(a)?a:[]}
 function pickId(r){
  if(!r)return null;
  if(uuidish(r.id))return r.id;
  var k;for(k in r){if(!r.hasOwnProperty(k))continue;if(/_id$/.test(k)&&uuidish(r[k])&&!/customer|supplier|invoice/.test(k))return r[k]}
  for(k in r){if(!r.hasOwnProperty(k))continue;if(/_id$/.test(k)&&uuidish(r[k]))return r[k]}
  return null;
 }
 function findRow(rows,no){
  for(var i=0;i<rows.length;i++){var r=rows[i];if(!r||typeof r!=='object')continue;
   for(var k in r){if(!r.hasOwnProperty(k))continue;var v=r[k];
    if(typeof v==='string'&&v.trim()===no)return r;
    if(typeof v==='number'&&String(v)===no)return r;}}
  return null;
 }
 function dim(){
  var trs=document.querySelectorAll('#screen table tbody tr');
  for(var i=0;i<trs.length;i++){
   var tr=trs[i]; if(tr.getAttribute('data-v877d'))continue;
   var txt='';for(var c=0;c<tr.cells.length;c++)txt+=' '+String(tr.cells[c].textContent||'').trim();
   if(!/ملغ/.test(txt))continue;
   tr.setAttribute('data-v877d','1'); tr.style.opacity='.5';
   for(var c2=0;c2<tr.cells.length;c2++){tr.cells[c2].style.textDecoration='line-through';tr.cells[c2].style.textDecorationColor='#c3c7d1'}
  }
 }
 function inject(){
  var d=docFor(); if(!d)return;
  var trs=document.querySelectorAll('#screen table tbody tr');
  for(var i=0;i<trs.length;i++){
   var tr=trs[i]; if(tr.getAttribute('data-v877'))continue; tr.setAttribute('data-v877','1');
   var cells=tr.cells; if(!cells||!cells.length)continue;
   var all='';for(var c=0;c<cells.length;c++)all+=' '+String(cells[c].textContent||'').trim();
   if(/ملغ/.test(all))continue;
   var b=document.createElement('button');
   b.type='button'; b.className='b d'; b.textContent='إلغاء';
   b.style.cssText='height:24px;font-size:10.5px;margin-inline-start:8px;padding:0 10px;white-space:nowrap';
   b.setAttribute('data-v877-void','1');
   b.addEventListener('click',function(ev){ev.stopPropagation();ev.preventDefault();open_(this,d)});
   cells[cells.length-1].appendChild(b);
  }
  dim();
 }
 function open_(btn,d){
  var tr=btn.closest('tr'); if(!tr)return;
  var no='';for(var i=0;i<tr.cells.length;i++){var t=String(tr.cells[i].textContent||'').trim();if(t&&t!=='إلغاء'){no=t;break}}
  if(!no){say('مش قادر أقرا رقم المستند من الصف');return}
  var ov=document.createElement('div'); ov.className='over';
  ov.innerHTML='<div class="modal"><header><b>إلغاء '+E(d.lab)+' '+E(no)+'</b></header><div class="mb">'
   +'<div class="note">الإلغاء بيعدّل الأرصدة والمخزون المرتبطين بالمستند. المستند مش بيتمسح — بيفضل فى القايمة بحالة «ملغي».</div>'
   +'<div class="field2"><label>سبب الإلغاء *</label><textarea class="ctl" id="v877why" placeholder="اكتب سبب الإلغاء"></textarea><div class="err">سبب الإلغاء مطلوب</div></div>'
   +'<div id="v877msg" style="display:none"></div></div>'
   +'<div class="mf"><button class="b g" id="v877no" type="button">رجوع</button><button class="b d" id="v877yes" type="button">تأكيد الإلغاء</button></div></div>';
  document.body.appendChild(ov);
  function close(){try{ov.remove()}catch(e){}}
  ov.querySelector('#v877no').addEventListener('click',close);
  ov.addEventListener('click',function(e){if(e.target===ov)close()});
  var ta=ov.querySelector('#v877why');
  setTimeout(function(){try{ta.focus()}catch(e){}},60);
  ov.querySelector('#v877yes').addEventListener('click',function(){
   var why=String(ta.value||'').trim();
   var f=ta.closest('.field2');
   if(!why){f.classList.add('bad');ta.focus();return}
   f.classList.remove('bad');
   var yes=ov.querySelector('#v877yes'); yes.disabled=true; yes.textContent='بيتنفّذ…';
   var msg=ov.querySelector('#v877msg');
   function neutral(t){msg.style.display='';msg.className='warn';msg.textContent=t;yes.disabled=false;yes.textContent='تأكيد الإلغاء'}
   window.SB.rpc(d.list,d.args(no)).then(function(res){
    var rows=rowsOfRes(res,d), hit=findRow(rows,no);
    if(!hit){neutral('مفيش مستند بالرقم '+no+' في القاعدة');return}
    if(isVoided(hit)){neutral(d.lab+' '+no+' ملغي بالفعل');return}
    var id=pickId(hit);
    if(!id){neutral('مش قادر أجيب معرف المستند '+no);return}
    var p={}; p[d.param]=id; p.p_reason=why;
    window.SB.rpc(d.void,p).then(function(){
     say('تم إلغاء '+d.lab+' '+no); close();
     try{window.openRoute(d.key)}catch(e){}
    }).catch(function(e){
     var t=errText(e); console.warn('[v877] void',e);
     neutral(isBus(t)?('مقدرناش نلغي '+no+': '+t):('مقدرناش نلغي '+no+'، جرّب تانى'));
    });
   }).catch(function(e){console.warn('[v877] resolve',e);neutral('مقدرناش نقرا بيانات المستند '+no+'، جرّب تانى')});
  });
 }
 function clearStale(){
  try{
   var t=document.getElementById('tbl'); if(!t)return;
   var h=document.querySelector('#screen .ptitle h2');
   var title=h?String(h.textContent||'').trim():'';
   if(window.__v879title!==title){ window.__v879title=title; t.innerHTML=''; }
  }catch(e){}
 }
 function sweep(){try{inject()}catch(e){console.warn('[v877] inject',e)}}
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v877){
   var f=window.openRoute;
   window.openRoute=function(){
    var key=arguments[0];
    var prev=null; var t0=document.getElementById('tbl'); if(t0)prev=t0.innerHTML;
    if(t0)t0.innerHTML='';
    window.__v879route=key; window.__v879prev=prev; window.__v879fixed=0;
    var r=f.apply(this,arguments);
    try{clearStale()}catch(e){}
    function check(){
     try{
      if(!key||String(window.__v879route)!==String(key))return;
      var t=document.getElementById('tbl'); if(!t)return;
      var html=t.innerHTML||'';
      if(!html.trim())return;
      if(prev&&html===prev&&!window.__v879fixed){
       window.__v879fixed=1; t.innerHTML='';
       try{window.openRoute(key)}catch(e){}
      }
     }catch(e){}
    }
    setTimeout(check,300);setTimeout(check,900);setTimeout(check,1600);setTimeout(check,2600);
    setTimeout(sweep,400);setTimeout(sweep,1100);return r};
   try{window.openRoute.__v877=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,600); setTimeout(sweep,1500);
})();

;

/* v891: العنصر النشط فى القائمة الجانبية لكل المسارات */
(function(){
 if(window.__v891nav)return; window.__v891nav=1;
 function clear(){
  Array.prototype.forEach.call(document.querySelectorAll('#nav .item.current,#nav .sub button.current'),function(b){b.classList.remove('current')});
 }
 function mark(route){
  try{
   var r=String(route||'');
   clear();
   if(!r||r==='dashboard'||r==='home'||r==='overview'){
    var h=document.querySelector('#nav .item[data-home]'); if(h)h.classList.add('current');
    return;
   }
   var btn=document.querySelector('#nav .sub button[data-r="'+r+'"]');
   if(btn){
    btn.classList.add('current');
    return;
   }
   var item=document.querySelector('#nav .item[data-r="'+r+'"]');
   if(item){item.classList.add('current');return}
   var h=document.querySelector('#screen .ptitle h2');
   var title=h?String(h.textContent||'').replace(/\s+/g,' ').trim():'';
   if(!title)return;
   var subs=document.querySelectorAll('#nav .sub button');
   for(var i=0;i<subs.length;i++){
    if(String(subs[i].textContent||'').replace(/\s+/g,' ').trim()===title){subs[i].classList.add('current');return}
   }
  }catch(e){}
 }
 window.__v891mark=mark;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v891){
   var f=window.openRoute;
   window.openRoute=function(){var r=f.apply(this,arguments); var k=arguments[0]; mark(k); setTimeout(function(){mark(k)},200); setTimeout(function(){mark(k)},700); setTimeout(function(){mark(k)},1400); return r};
   try{window.openRoute.__v891=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400);
 setTimeout(function(){ try{ mark(window.__v884route||'dashboard') }catch(e){} },1200);
})();
/* v888: شاشة «منجز» — محادثة كاملة (شكل محترم: رسائل + مربع كتابة ملزوق تحت) */
(function(){
 if(window.__v888ai)return; window.__v888ai=1;
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function store(){try{return JSON.parse(localStorage.getItem('munjizHistV2')||'[]')}catch(e){return []}}
 function save(h){try{localStorage.setItem('munjizHistV2',JSON.stringify((h||[]).slice(-200)))}catch(e){}}
 var CHIPS=['الأصناف الراكدة إيه؟','إيه أكبر ٥ أرصدة؟','اعمل خطة لتحسين المبيعات','ملخص الشهر'];

 window.__aiChatHTML=function(){
  return '<style>'
   +'.aiw{display:flex;flex-direction:column;height:calc(100vh - 150px);min-height:420px;border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}'
   +'.aiw .msgs{flex:1;overflow:auto;padding:22px 20px;display:flex;flex-direction:column;gap:16px;min-height:0}'
   +'.aiw .col{width:100%;max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:16px;min-height:100%}'
   +'.aiw .mrow{display:flex;max-width:100%;width:100%}'
   +'.aiw .mrow.u{justify-content:flex-start}'
   +'.aiw .bub{max-width:78%;padding:10px 14px;border-radius:14px;line-height:1.9;font-size:13px;background:var(--on);color:var(--ink);white-space:pre-wrap;word-break:break-word}'
   +'.aiw .mrow.u .bub{background:rgba(47,123,240,.12);color:var(--ink);border:1px solid rgba(47,123,240,.25)}'
   +'.aiw .ans{max-width:100%;width:100%;font-size:13.5px;line-height:2;color:var(--ink);white-space:pre-wrap;word-break:break-word}'
   +'.aiw .ans pre{position:relative;background:#f4f5f7;border:1px solid var(--line);border-radius:10px;padding:12px 12px;overflow:auto;direction:ltr;text-align:start;font-size:12px;margin:8px 0}'
   +'html.dark .aiw .ans pre{background:#0f1620}'
   +'.aiw .ans pre .cp{position:absolute;top:6px;inset-inline-end:6px;font-size:10.5px;border:1px solid var(--line);background:var(--card);color:var(--mut);border-radius:6px;padding:2px 8px;cursor:pointer}'
   +'.aiw .empty{flex:1;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:20px}'
   +'.aiw .empty h3{font-size:17px;font-weight:700;color:var(--ink)}'
   +'.aiw .empty p{font-size:12px;color:var(--mut);max-width:420px;line-height:1.9}'
   +'.aiw .sugs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:500px;width:100%;margin:0 auto}'
   +'.aiw .sug{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;max-width:100%;height:auto;padding:9px 14px;border:1px solid var(--line);border-radius:999px;background:transparent;color:var(--mut);font-size:13px;cursor:pointer;text-align:center;white-space:normal}'
   +'.aiw .sug:hover{background:var(--on);color:var(--ink)}'
   +'.aiw .dots{display:inline-flex;gap:4px;align-items:center;height:20px}'
   +'.aiw .dots i{width:5px;height:5px;border-radius:50%;background:var(--mut);animation:aidot 1s infinite ease-in-out}'
   +'.aiw .dots i:nth-child(2){animation-delay:.15s}.aiw .dots i:nth-child(3){animation-delay:.3s}'
   +'@keyframes aidot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}'
   +'.aiw .comp{border-top:1px solid var(--line);padding:10px 14px 12px;background:var(--card);flex:none}'
   +'.aiw .disc{font-size:11px;color:var(--mut);margin:0 4px 8px;text-align:start;opacity:.9}'
   +'html.dark .aiw .disc{color:#a9b4c6}'
   +'.aiw .cbox{display:flex;align-items:flex-end;gap:8px;border:1px solid var(--line);border-radius:14px;padding:8px 8px 8px 12px;background:var(--bg2,#fff)}'
   +'html.dark .aiw .cbox{background:#0f1620}'
   +'.aiw .cbox:focus-within{border-color:var(--pri);box-shadow:0 0 0 3px rgba(47,123,240,.12)}'
   +'.aiw .cbox textarea{flex:1;border:0;outline:0;resize:none;background:transparent;color:var(--ink);font:inherit;font-size:13px;line-height:1.8;max-height:160px;padding:6px 2px}'
   +'.aiw .snd{width:34px;height:34px;border:0;border-radius:10px;background:var(--pri);color:#fff;display:grid;place-items:center;cursor:pointer;flex:none}'
   +'.aiw .snd[disabled]{opacity:.45;cursor:not-allowed}'
   +'.aiw .snd svg{display:block}'
   +'.aiw .hint{font-size:10.5px;color:var(--mut);margin:6px 4px 0;text-align:start}'
   +'.aiw .jump{position:absolute;inset-inline-start:50%;transform:translateX(-50%);bottom:96px;width:34px;height:34px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--mut);display:none;place-items:center;cursor:pointer;box-shadow:0 6px 18px rgba(15,23,42,.12);z-index:2}'
   +'</style>'
   +'<div class="aiw" id="aiw" style="position:relative">'
   +'<div class="msgs" id="aiMsgs"></div>'
   +'<button class="jump" id="aiJump" type="button" aria-label="انزل لآخر المحادثة">'
   +'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg></button>'
   +'<div class="comp"><div class="disc" id="aiDisc">ردود منجز من موديل خارجى — راجع الأرقام من التقارير.</div><div class="cbox">'
   +'<button class="snd" id="aiSend" type="button" aria-label="إرسال">'
   +'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg></button>'
   +'<textarea id="aiInput" rows="1" placeholder="اكتب سؤالك…"></textarea>'
   +'</div><div class="hint">Enter يبعت · Shift+Enter سطر جديد</div></div></div>';
 };

 function mdBlocks(txt){
  var parts=String(txt||'').split(/```/);
  var out='';
  for(var i=0;i<parts.length;i++){
   if(i%2===1){
    var code=parts[i].replace(/^[a-zA-Z0-9]*\n/,'');
    out+='<pre><button class="cp" type="button">نسخ</button><code>'+E(code)+'</code></pre>';
   }else{
    out+='<span>'+E(parts[i])+'</span>';
   }
  }
  return out;
 }
 function row(m){
  var w=document.createElement('div');
  if(m.role==='user'){ w.className='mrow u'; var b=document.createElement('div'); b.className='bub'; b.textContent=m.text; w.appendChild(b); }
  else { w.className='mrow a'; var a=document.createElement('div'); a.className='ans'; a.innerHTML=mdBlocks(m.text); w.appendChild(a); }
  return w;
 }
 function render(){
  var host=document.getElementById('aiMsgs'); if(!host)return;
  var h=store(); host.innerHTML='';
  var col=document.createElement('div'); col.className='col'; host.appendChild(col);
  if(!h.length){
   var e=document.createElement('div'); e.className='empty';
   e.innerHTML='<h3>إزيك، أنا منجز</h3><p>اسألنى عن أرقام شركتك: المخزون، المبيعات، الأرصدة، أو اطلب خطة تحسين.</p><div class="sugs" id="aiSugs"></div>';
   col.appendChild(e);
   var s=e.querySelector('#aiSugs');
   CHIPS.slice(0,4).forEach(function(c){
    var b=document.createElement('button'); b.type='button'; b.className='sug'; b.textContent=c;
    b.addEventListener('click',function(){ var i=document.getElementById('aiInput'); if(i){i.value=c;i.focus()} });
    s.appendChild(b);
   });
   return;
  }
  h.forEach(function(m){col.appendChild(row(m))});
  host.scrollTop=host.scrollHeight;
  wireCopy(host);
 }
 function wireCopy(host){
  Array.prototype.forEach.call(host.querySelectorAll('pre .cp'),function(b){
   b.addEventListener('click',function(){
    var pre=b.parentNode; var code=pre.querySelector('code');
    try{navigator.clipboard.writeText(code?code.textContent:'');b.textContent='اتنسخ';setTimeout(function(){b.textContent='نسخ'},1200)}catch(e){}
   });
  });
 }
 function thinking(){
  var host=document.getElementById('aiMsgs'); if(!host)return null;
  var w=document.createElement('div'); w.className='mrow a'; w.id='aiThink';
  w.innerHTML='<div class="ans"><span class="dots"><i></i><i></i><i></i></span></div>';
  var c=host.querySelector('.col'); (c||host).appendChild(w); host.scrollTop=host.scrollHeight; return w;
 }
 async function send(){
  var inp=document.getElementById('aiInput'); if(!inp)return;
  var q=String(inp.value||'').trim(); if(!q)return;
  var h=store(); h.push({role:'user',text:q}); save(h); inp.value=''; grow();
  render();
  var t=thinking();
  var btn=document.getElementById('aiSend'); if(btn)btn.disabled=true;
  try{
   var ctx=null; try{ if(typeof window.buildMunjizContext==='function') ctx=await window.buildMunjizContext(); }catch(e){ ctx=null; }
   var ans=await window.askMunjiz(q, ctx);
   var txt=String((ans&&ans.answer)||ans||'');
   if(t)try{t.remove()}catch(e){}
   if(!txt)txt='مفيش رد — جرّب تانى.';
   h.push({role:'assistant',text:txt}); save(h); render();
  }catch(e){
   if(t)try{t.remove()}catch(e2){}
   var msg=String((e&&e.message)||'مش قادر أرد');
   var neutral=/بالفعل|مش موجودة|NOT_WIRED|مش متاحة/.test(msg);
   h.push({role:'assistant',text: neutral?('مقدرناش نكمّل الطلب: '+msg):('مقدرناش نكمّل الطلب، جرّب تانى.')});
   save(h); render();
  }finally{ if(btn)btn.disabled=false; }
 }
 function grow(){
  var t=document.getElementById('aiInput'); if(!t)return;
  t.style.height='auto'; t.style.height=Math.min(160,t.scrollHeight)+'px';
 }
 function wire(){
  var t=document.getElementById('aiInput'); if(!t||t.__v888)return; t.__v888=1;
  t.addEventListener('input',grow);
  t.addEventListener('keydown',function(e){
   if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); send(); }
  });
  var b=document.getElementById('aiSend'); if(b)b.addEventListener('click',send);
  var m=document.getElementById('aiMsgs');
  if(m)m.addEventListener('scroll',function(){
   var j=document.getElementById('aiJump'); if(!j)return;
   var far=(m.scrollHeight-m.scrollTop-m.clientHeight)>120;
   j.style.display=far?'grid':'none';
  });
  var j=document.getElementById('aiJump');
  if(j)j.addEventListener('click',function(){ var mm=document.getElementById('aiMsgs'); if(mm)mm.scrollTop=mm.scrollHeight; });
  render();
 }
 function boot(){
  var host=document.getElementById('aiMsgs');
  if(!host){ setTimeout(boot,300); return; }
  wire();
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v888){
   var f=window.openRoute;
   window.openRoute=function(){var r=f.apply(this,arguments); if(String(arguments[0])==='ai-chat')setTimeout(boot,60); return r};
   try{window.openRoute.__v888=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400); setTimeout(boot,800);
})();


;

/* v895: أزرار الحذف — بيانات أساسية + تأكيد كتابة للمستندات الخطرة */
(function(){
 if(window.__v895del)return; window.__v895del=1;
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v895]',m)}catch(e){}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function isBus(m){return /بالفعل|مرتبط|مستخدم|حركة|حركات|مقفول|غير مسموح|لا يمكن|مش مسموح|لا تملك|مفيش|مش موجود|مطلوب|مربوط/i.test(String(m||''))}
 function uuidish(v){return typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)}
 var D=[
  {title:/الموردين|الموردون/,lab:'المورد',list:'rpc_suppliers_list',args:function(no){return {p_search:no,p_page:1,p_size:20}},del:'rpc_delete_supplier',param:'p_supplier_id'},
  {title:/الأدوار/,lab:'الدور',list:'rpc_roles_list',args:function(no){return {p_search:no}},del:'rpc_role_delete',param:'p_name',byName:true},
  {title:/الأقسام/,lab:'القسم',list:'rpc_hr_departments_list',args:function(no){return {p_search:no}},del:'rpc_hr_department_delete',param:'p_id'},
  {title:/قائمة المواد|قوائم المواد/,lab:'قائمة المواد',list:'rpc_bom_list',args:function(no){return {p_search:no,p_page:1,p_size:20}},del:'rpc_bom_delete',param:'p_id'},
  {title:/المشاريع/,lab:'المشروع',list:'rpc_projects_list',args:function(no){return {p_search:no,p_page:1,p_size:20}},del:'rpc_project_delete',param:'p_id'},
  {title:/صيانة الأصول|سجلات الصيانة/,lab:'سجل الصيانة',list:'rpc_asset_maint_list',args:function(no){return {p_search:no,p_page:1,p_size:20,p_asset_id:null,p_status:null}},del:'rpc_asset_maint_delete',param:'p_id'},
  {title:/شروط الدفع/,lab:'شرط الدفع',list:'rpc_payment_terms_list',args:function(no){return {p_search:no}},del:'rpc_payment_term_delete',param:'p_id'},
  {title:/مجموعات العملاء/,lab:'مجموعة العملاء',list:'rpc_customer_groups_list',args:function(no){return {p_search:no}},del:'rpc_customer_group_delete',param:'p_id'},
  /* v1195: زرار الحذف على القيود اتشال. rpc_delete_journal_entry اتقفل للمستخدم المسجّل (908)،
     والقيد المحاسبى بيتعكس مش بيتمسح. مفيش بديل هنا — الفاضى قرار لسيف. */
  {title:/قيود اليومية/,lab:'القيد',list:'rpc_journals_list',args:function(no){return {p_search:no,p_page:1,p_size:20}}}
 ];
 function title(){var e=document.querySelector('#screen .ptitle h2');return e?String(e.textContent||'').trim():''}
 function cfgFor(){var t=title();for(var i=0;i<D.length;i++){if(D[i].title.test(t))return D[i]}return null}
 function pickId(r){
  if(!r)return null; if(uuidish(r.id))return r.id;
  var k;for(k in r){if(r.hasOwnProperty(k)&&/_id$/.test(k)&&uuidish(r[k])&&!/customer|supplier|invoice/.test(k))return r[k]}
  for(k in r){if(r.hasOwnProperty(k)&&/_id$/.test(k)&&uuidish(r[k]))return r[k]}
  return null;
 }
 function findRow(rows,no){for(var i=0;i<rows.length;i++){var r=rows[i];if(!r)continue;for(var k in r){if(!r.hasOwnProperty(k))continue;var v=r[k];if(typeof v==='string'&&v.trim()===no)return r;if(typeof v==='number'&&String(v)===no)return r}}return null}
 var MEwait=[],MEstate='idle';
 function flush(ok){var q=MEwait;MEwait=[];for(var i=0;i<q.length;i++){try{q[i](ok)}catch(e){}}}
 function fetchMe(cb){
  if(MEstate==='ok'){cb(true);return}
  if(MEstate==='no'){cb(false);return}
  if(MEstate==='wait'){MEwait.push(cb);return}
  MEstate='wait';MEwait.push(cb);
  try{
   var p=(window.SB&&typeof window.SB.rpc==='function')?window.SB.rpc('rpc_me',{}):null;
   if(!p||typeof p.then!=='function'){MEstate='no';flush(false);return}
   p.then(function(r){
    var m=Array.isArray(r)?r[0]:r; window.__ME=m||null; try{window.__applyIdentity&&window.__applyIdentity(m)}catch(_){}
    var ok=!!(m&&m.is_admin===true&&m.active!==false&&m.has_profile!==false);
    MEstate=ok?'ok':'no'; flush(ok);
   },function(e){console.warn('[v897] rpc_me',e);MEstate='no';flush(false)});
  }catch(e){console.warn('[v897] rpc_me throw',e);MEstate='no';flush(false)}
 }
 function inject(){
  fetchMe(function(ok){
   if(!ok){console.log('[v897] أزرار الحذف مخفية: مش أدمن أو rpc_me مش متاحة');return}
   try{injectNow()}catch(e){console.warn('[v897] inject',e)}
  });
 }
 function injectNow(){
  var d=cfgFor(); if(!d)return;
  var trs=document.querySelectorAll('#screen table tbody tr');
  for(var i=0;i<trs.length;i++){
   var tr=trs[i]; if(tr.getAttribute('data-v895'))continue; tr.setAttribute('data-v895','1');
   var cells=tr.cells; if(!cells||!cells.length)continue;
   /* v1365: زرار الحذف الأحمر كان ظاهر جنب الحالة فى كل صف — ضغطة غلط على الموبايل بتمسح مستند.
      بقى جوه قائمة ⋮ فى الصف. */
   var wrap=document.createElement('span');
   wrap.style.cssText='position:relative;display:inline-block;margin-inline-start:6px;vertical-align:middle';
   var dots=document.createElement('button');
   dots.type='button'; dots.className='b'; dots.textContent='⋮';
   dots.setAttribute('aria-label','خيارات الصف'); dots.setAttribute('data-v1365-menu','1');
   dots.style.cssText='height:24px;font-size:14px;line-height:1;padding:0 8px';
   var menu=document.createElement('div');
   menu.setAttribute('data-v1365-pop','1');
   menu.style.cssText='position:absolute;inset-inline-end:0;top:28px;z-index:60;background:var(--card,#fff);border:1px solid var(--line,#e5e7eb);border-radius:10px;padding:6px;display:none;box-shadow:0 8px 24px rgba(0,0,0,.18)';
   /* v1367 (قرار سيف): القيد المعتمد/المرحّل مبيتعرضش له «حذف» خالص — بيتلغى مش بيتمسح.
      القيد المسودة بس هو اللى بياخد «حذف» بتأكيد مكتوب. */
   var isJournal=/قيود اليومية/.test(String((document.querySelector('#screen .ptitle h2')||{}).textContent||''));
   var rowTxt=String(tr.textContent||'');
   var isPosted=/(معتمد|مرحّل|مرحل)/.test(rowTxt);
   if(isJournal&&isPosted){
    var note=document.createElement('span');
    note.style.cssText='font-size:11px;color:var(--mut,#64748b);margin-inline-start:6px;white-space:nowrap';
    note.textContent='بيتلغى مش بيتمسح';
    note.setAttribute('data-v1367-nodel','1');
    cells[cells.length-1].appendChild(note);
    continue;
   }
   var b=document.createElement('button');
   b.type='button'; b.className='b d'; b.textContent='حذف';
   b.style.cssText='height:26px;font-size:11.5px;padding:0 12px;white-space:nowrap';
   b.setAttribute('data-v895-del','1');
   dots.addEventListener('click',function(ev){ev.stopPropagation();ev.preventDefault();menu.style.display=(menu.style.display==='none'||!menu.style.display)?'block':'none'});
   b.addEventListener('click',function(ev){ev.stopPropagation();ev.preventDefault();menu.style.display='none';ask(this,d)});
   menu.appendChild(b); wrap.appendChild(dots); wrap.appendChild(menu);
   cells[cells.length-1].appendChild(wrap);
   if(!document.__v1365outside){ document.__v1365outside=1; document.addEventListener('click',function(){ var ps=document.querySelectorAll('[data-v1365-pop]'); for(var k=0;k<ps.length;k++) ps[k].style.display='none' },true) }
  }
 }
 function ask(btn,d){
  var tr=btn.closest('tr'); if(!tr)return;
  /* v1366: استخراج رقم المستند بقى يختار الخلية اللى شكلها رقم مستند (فيه أرقام)، ويتجاهل
     الحالة وزرار ⋮/حذف — قبل كده كان بياخد أول خلية غير فاضية فيطلع «لم يُسجَّل» أو «⋮حذف». */
  var no='';
  var SKIP=/^(معتمد|مسودة|ملغي|مرحّل|مرحل|مدفوعة|مسدد|مرتجع|لم يُسجَّل|-|⋮|حذف|⋮حذف)$/;
  for(var i=0;i<tr.cells.length;i++){
   var t=String(tr.cells[i].textContent||'').replace(/⋮|حذف/g,'').trim();
   if(!t||SKIP.test(t))continue;
   if(/\d/.test(t)){ no=t; break }
   if(!no)no=t;
  }
  if(!no||/^لم يُسجَّل$|^-$/.test(no)){say('مش قادر أقرا رقم المستند من الصف — حدّث الشاشة وجرّب تانى');return}
  /* v1365: أى حذف لمستند مرحّل/معتمد = خطر، ولازم المستخدم يكتب رقم المستند بنفسه */
  var posted=/(معتمد|مرحّل|مرحل|مدفوعة|مسدد|مرتجع)/.test(String(tr.textContent||''));
  var danger=!!d.danger||posted;
  var ov=document.createElement('div'); ov.className='over';
  ov.innerHTML='<div class="modal"><header><b>'+(danger?'حذف نهائى':'حذف')+' '+E(d.lab)+' '+E(no)+'</b></header><div class="mb">'
   +'<div class="warn">'+(danger?'حذف نهائى بيأثر على الدفاتر. مفيش رجوع بعد التأكيد.':'الحذف نهائى. لو العنصر عليه حركات، القاعدة هترفضه وهنقولك السبب.')+'</div>'
   +'<div class="field2"><label>اكتب «'+E(no)+'» للتأكيد *</label><input class="ctl" id="v895type" dir="ltr" placeholder="'+E(no)+'"><div class="err">النص مش مطابق</div></div>'
   +'<div id="v895msg" style="display:none"></div></div>'
   +'<div class="mf"><button class="b g" id="v895no" type="button">رجوع</button><button class="b d" id="v895yes" type="button">تأكيد الحذف</button></div></div>';
  document.body.appendChild(ov);
  function close(){try{ov.remove()}catch(e){}}
  ov.querySelector('#v895no').addEventListener('click',close);
  ov.addEventListener('click',function(e){if(e.target===ov)close()});
  ov.querySelector('#v895yes').addEventListener('click',function(){
   var inp=ov.querySelector('#v895type');
   if(!inp||String(inp.value||'').trim()!==String(no).trim()){ if(inp){inp.closest('.field2').classList.add('bad');inp.focus()} return }
   inp.closest('.field2').classList.remove('bad');
   close(); run(d,no);
  });
 }
 function run(d,no){
  function neutral(t){say(t)}
  window.SB.rpc(d.list,d.args(no)).then(function(res){
   var rows=(res&&(res.rows||res.data))||[];
   var hit=findRow(rows,no);
   if(!hit){neutral('مفيش '+d.lab+' بالقيمة '+no+' في القاعدة');return}
   var val=d.byName?(hit.name||hit.role_name||no):pickId(hit);
   if(!val){neutral('مش قادر أجيب معرف '+d.lab);return}
   var p={}; p[d.param]=val;
   window.SB.rpc(d.del,p).then(function(){
    say('تم حذف '+d.lab+' '+no);
    try{window.openRoute(window.__v884route)}catch(e){}
   }).catch(function(e){
    var t=errText(e); console.warn('[v895] del',e);
    neutral(isBus(t)?('مقدرناش نحذف '+no+': '+t):('مقدرناش نحذف '+no+'، جرّب تانى'));
   });
  }).catch(function(e){console.warn('[v895] resolve',e);neutral('مقدرناش نقرا بيانات '+no+'، جرّب تانى')});
 }
 function sweep(){try{inject()}catch(e){console.warn('[v895] inject',e)}}
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v895){
   var f=window.openRoute;
   window.openRoute=function(){var r=f.apply(this,arguments);setTimeout(sweep,500);setTimeout(sweep,1300);return r};
   try{window.openRoute.__v895=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,600); setTimeout(sweep,1600);
})();


;

/* v898: شاشة الموافقات — قائمة الطلبات + اعتماد/رفض/إلغاء */
(function(){
 if(window.__v898apr)return; window.__v898apr=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v898]',m)}catch(e){}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function human(m){m=String(m||'');if(/could not find the function|does not exist|schema cache/i.test(m))return 'الدالة مش متاحة على القاعدة';if(/permission denied|JWT|401|403/i.test(m))return 'مفيش صلاحية';if(/timeout|network|fetch/i.test(m))return 'مشكلة اتصال';return m.slice(0,160)}
 var DT={invoice:'فاتورة بيع',sales:'عملية بيع',purchase_order:'أمر شراء',purchase_invoice:'فاتورة شراء',purchase_receipt:'إذن استلام',stock_transfer:'تحويل مخزون'};
 var ST={pending:'بانتظار موافقة',approved:'معتمد',rejected:'مرفوض',cancelled:'ملغي'};
 var S={rows:[],total:0,status:'pending',busy:0,err:''};
 function rowsOf(r){ if(!r)return []; if(Array.isArray(r))return r;
  var k=['rows','requests','items','data']; for(var i=0;i<k.length;i++){ if(Array.isArray(r[k[i]]))return r[k[i]] }
  return []; }
 function totalOf(r){ if(r&&r.total!=null)return Number(r.total); return rowsOf(r).length }
 function pick(o,names){ for(var i=0;i<names.length;i++){ var v=o[names[i]]; if(v!=null&&v!=='')return v } return null }
 function idOf(o){ return pick(o,['id','request_id','requestId']) }
 function noOf(o){ return pick(o,['request_no','requestNo','number','doc_number','docNumber']) }
 function paint(){
  var host=document.getElementById('aprBody'); if(!host)return;
  var c=document.getElementById('aprCnt'); if(c)c.textContent=(S.total!=null?S.total:S.rows.length)+' طلب';
  if(S.busy&&!S.rows.length){host.innerHTML='<span class="mut">بيتم التحميل…</span>';return}
  if(S.err){host.innerHTML='<div class="card sec" style="padding:12px;border:1px solid #e5e7eb;background:#f6f7f9;color:#374151;font-size:12.5px">'+esc(S.err)+'</div>';return}
  if(!S.rows.length){host.innerHTML='<span class="mut">مفيش طلبات موافقة '+esc(ST[S.status]||'')+'</span>';return}
  var h='<div class="tw"><table style="width:100%"><thead><tr><th>رقم الطلب</th><th>المستند</th><th>النوع</th><th>القيمة</th><th>الخطوة</th><th>الحالة</th><th></th></tr></thead><tbody>';
  for(var i=0;i<S.rows.length;i++){
   var r=S.rows[i]||{};
   var id=idOf(r), st=String(pick(r,['status','state'])||''), stLab=ST[st]||st||'—';
   var dt=String(pick(r,['doc_type','docType'])||''), dn=pick(r,['doc_number','docNumber'])||'—';
   var amt=pick(r,['amount','total']); amt=(amt==null||amt==='')?'لم يُسجَّل':Number(amt).toFixed(2);
   var cs=pick(r,['current_step','currentStep']), ts=pick(r,['steps_total','stepsTotal']);
   var step=(cs==null||ts==null)?'—':(cs+' / '+ts);
   h+='<tr><td dir="ltr" style="font-size:11.5px">'+esc(noOf(r)||'—')+'</td><td dir="ltr" style="font-size:11.5px">'+esc(dn)+'</td><td>'+esc(DT[dt]||dt||'—')+'</td>'
    +'<td dir="ltr">'+esc(amt)+'</td><td dir="ltr">'+esc(step)+'</td><td>'+esc(stLab)+'</td><td style="white-space:nowrap">'
    +(st==='pending'&&id?'<button class="b g" type="button" data-apr="approve" data-id="'+esc(id)+'" style="height:24px;font-size:10.5px;padding:0 10px">اعتماد</button> '
      +'<button class="b d" type="button" data-apr="reject" data-id="'+esc(id)+'" style="height:24px;font-size:10.5px;padding:0 10px">رفض</button> '
      +'<button class="b g" type="button" data-apr="cancel" data-id="'+esc(id)+'" style="height:24px;font-size:10.5px;padding:0 10px">إلغاء</button>':'')
    +'</td></tr>';
  }
  h+='</tbody></table></div>';
  host.innerHTML=h;
 }
 function load(){
  S.busy=1; S.err=''; paint();
  var p=null;
  try{ p=window.SB.rpc('rpc_approval_requests_list',{p_status:S.status==='all'?null:S.status,p_doc_type:null,p_page:1,p_size:100}) }catch(e){ p=null }
  if(!p||typeof p.then!=='function'){ S.busy=0; S.err='الدالة مش متاحة على القاعدة'; paint(); return }
  p.then(function(r){ S.busy=0; S.rows=rowsOf(r); S.total=totalOf(r); paint(); },
   function(e){ S.busy=0; S.err='تعذّر تحميل الطلبات: '+human(errText(e)); console.warn('[v898] list',e); paint(); });
 }
 function neutral(host,msg){ host.innerHTML='<div style="background:#f3f4f6;border:1px solid #e5e7eb;color:#374151;border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.9">'+esc(msg)+'</div>' }
 function ask(kind,id){
  var lab=kind==='approve'?'اعتماد':(kind==='reject'?'رفض':'إلغاء');
  var ov=document.createElement('div'); ov.className='over';
  ov.innerHTML='<div class="modal"><header><b>'+lab+' الطلب</b></header><div class="mb">'
   +'<div class="field2"><label>ملاحظة (اختياري)</label><input class="ctl" id="aprNote" placeholder="اختياري"></div>'
   +'<div id="aprMsg" style="display:none"></div></div>'
   +'<div class="mf"><button class="b g" id="aprNo" type="button">رجوع</button><button class="b '+(kind==='reject'?'d':'p')+'" id="aprYes" type="button">'+lab+'</button></div></div>';
  document.body.appendChild(ov);
  function close(){ try{ov.remove()}catch(e){} }
  ov.querySelector('#aprNo').addEventListener('click',close);
  ov.querySelector('#aprYes').addEventListener('click',function(){
   var note=String((ov.querySelector('#aprNote').value||'')).trim();
   var box=ov.querySelector('#aprMsg');
   var btn=this; btn.disabled=true;
   var call,args;
   if(kind==='cancel'){ call='rpc_approval_cancel'; args={p_request_id:id,p_notes:note||'إلغاء من شاشة الموافقات'}; }
   else { call='rpc_approval_decide'; args={p_request_id:id,p_decision:kind,p_notes:note||null}; }
   var p; try{ p=window.SB.rpc(call,args) }catch(e){ p=null }
   if(!p||typeof p.then!=='function'){ btn.disabled=false; box.style.display='block'; neutral(box,'الدالة مش متاحة على القاعدة'); return }
   p.then(function(r){
    btn.disabled=false;
    if(r&&r.ok===false){
     var rs=String(r.reason||'');
     var msg=rs==='no_workflow'?'مفيش مسار موافقة مطبّق على المستند ده':(rs==='not_pending'?'الطلب مش بانتظار موافقة':(rs||'الطلب اترفض من القاعدة'));
     box.style.display='block'; neutral(box,msg); return;
    }
    close(); say('تم '+lab+' الطلب'); load();
   },function(e){
    btn.disabled=false; box.style.display='block';
    var m=errText(e);
    if(/بالفعل|مقفول|مش بانتظار|not pending|already/i.test(m)){ neutral(box,m) } else { neutral(box,'تعذّر تنفيذ الطلب: '+human(m)) }
    console.warn('[v898] decide',e);
   });
  });
 }
 function wire(){
  var host=document.getElementById('aprBody'); if(!host)return;
  if(!host.__v898){ host.__v898=1; host.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('[data-apr]'):null; if(!b)return;
    e.preventDefault(); e.stopPropagation(); ask(b.getAttribute('data-apr'),b.getAttribute('data-id'));
  }); }
  var sel=document.getElementById('aprStatus');
  if(sel&&!sel.__v898){ sel.__v898=1; sel.addEventListener('change',function(){ S.status=this.value||'pending'; load(); }); }
  var rel=document.getElementById('aprRel');
  if(rel&&!rel.__v898){ rel.__v898=1; rel.addEventListener('click',function(){ load(); }); }
 }
 window.__v898html=function(){
  var opts=[['pending','بانتظار موافقة'],['approved','معتمد'],['rejected','مرفوض'],['all','الكل']].map(function(o){
   return '<option value="'+o[0]+'"'+(S.status===o[0]?' selected':'')+'>'+o[1]+'</option>' }).join('');
  return '<div class="phead"><div class="ptitle"><h2>الموافقات</h2><span class="count" id="aprCnt">…</span></div>'
   +'<div class="acts"><select class="ctl" id="aprStatus" style="max-width:170px">'+opts+'</select>'
   +'<button class="b g" type="button" id="aprRel">تحديث</button></div></div>'
   +'<div id="aprBody" class="card sec" style="margin-top:12px;padding:10px"><span class="mut">بيتم التحميل…</span></div>';
 };
 PAGES['approval-requests']={t:'الموافقات',sec:'منجز',html:function(){return window.__v898html()}};
 function boot(){ if(!document.getElementById('aprBody'))return; wire(); load(); }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v898){
   var f=window.openRoute;
   window.openRoute=function(){var r=f.apply(this,arguments); if(String(arguments[0])==='approval-requests'||String(arguments[0])==='approvals'){setTimeout(boot,60);setTimeout(boot,400)}; return r};
   try{window.openRoute.__v898=1}catch(e){}
  }
  try{ if(window.GHOSTROUTE&&window.GHOSTROUTE.approvals==='approval-workflows')window.GHOSTROUTE.approvals='approval-requests' }catch(e){}
 }
 hook(); setTimeout(hook,0); setTimeout(hook,500);
})();

;

/* v899: ميزان المراجعة + الميزانية العمومية + قائمة الدخل + المستخدمون + الأدوار */
(function(){
 if(window.__v899rep)return; window.__v899rep=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function NA(){return 'لم يُسجَّل'}
 function num(v){ if(v==null||v==='')return null; var n=Number(v); return isFinite(n)?n:null }
 function money(v){ var n=num(v); if(n==null)return NA(); return n.toFixed(2) }
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v899]',m)}catch(e){}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function human(m){m=String(m||'');if(/could not find the function|does not exist|schema cache/i.test(m))return 'الدالة مش متاحة على القاعدة';if(/permission denied|JWT|401|403/i.test(m))return 'مفيش صلاحية';if(/timeout|network|fetch/i.test(m))return 'مشكلة اتصال';return m.slice(0,160)}
 function pad(n){return (n<10?'0':'')+n}
 function todayISO(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
 function monthStartISO(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-01'}
 function grey(host,msg){ if(!host)return; host.innerHTML='<div style="background:#f3f4f6;border:1px solid #e5e7eb;color:#374151;border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.9">'+esc(msg)+'</div>' }
 function box(id){return document.getElementById(id)}
 function rpc(name,args){ try{ if(!window.SB||typeof window.SB.rpc!=='function')return null; return window.SB.rpc(name,args) }catch(e){ return null } }
 function shell(title,extra,bodyId,foot){
  return '<div class="phead"><div class="ptitle"><h2>'+esc(title)+'</h2></div><div class="acts">'+extra+'</div></div>'
   +'<div class="card sec" id="'+bodyId+'" style="margin-top:12px;padding:10px"><span class="mut">بيتم التحميل…</span></div>'
   +(foot||'');
 }
 function dateInputs(pfx,two){
  return '<label class="field2" style="margin:0"><span class="mut" style="font-size:11px">من</span><input class="ctl" id="'+pfx+'From" type="date" value="'+monthStartISO()+'"></label>'
   +(two?'<label class="field2" style="margin:0"><span class="mut" style="font-size:11px">إلى</span><input class="ctl" id="'+pfx+'To" type="date" value="'+todayISO()+'"></label>'
           :'<label class="field2" style="margin:0"><span class="mut" style="font-size:11px">إلى تاريخ</span><input class="ctl" id="'+pfx+'To" type="date" value="'+todayISO()+'"></label>');
 }
 function tbl(heads,rows,totalRow){
  var h='<div class="tw"><table style="min-width:760px"><thead><tr>'+heads.map(function(x){return '<th>'+esc(x)+'</th>'}).join('')+'</tr></thead><tbody>';
  h+=rows.join(''); if(totalRow)h+=totalRow; h+='</tbody></table></div>'; return h;
 }
 function td(v,align){return '<td dir="ltr" style="text-align:'+(align||'end')+'">'+esc(v)+'</td>'}
 function badge(ok,textOk,textBad,textUnknown,unknown){
  if(unknown)return '<span style="color:#b45309;font-size:12.5px;font-weight:600">'+esc(textUnknown)+'</span>';
  return ok?'<span style="color:#047857;font-size:12.5px;font-weight:600">'+esc(textOk)+'</span>'
           :'<span style="color:#dc2626;font-size:12.5px;font-weight:600">'+esc(textBad)+'</span>';
 }
 /* ============ ١) ميزان المراجعة ============ */
 var TB={rows:[],tot:null,bal:null,busy:0};
 function tbPaint(){
  var host=box('v899tb'); if(!host)return;
  if(TB.err){grey(host,TB.err);return}
  if(!TB.rows.length){host.innerHTML='<span class="mut">مفيش حسابات اتحركت في الفترة دي</span>';return}
  var tot=TB.tot||{};
  var rows=TB.rows.map(function(r){
   return '<tr><td dir="ltr" style="text-align:start">'+esc(r.accountCode||'—')+'</td>'
    +'<td>'+esc(r.accountName||'—')+'</td><td class="mut">'+esc(r.accountType||'—')+'</td>'
    +td(money(r.prevDebit))+td(money(r.prevCredit))+td(money(r.periodDebit))+td(money(r.periodCredit))
    +td(money(r.finalDebit))+td(money(r.finalCredit))+'</tr>';
  });
  var trow='<tr style="font-weight:700;background:#f8fafc"><td colspan="3">الإجمالي</td>'
   +td(money(tot.prevDebit))+td(money(tot.prevCredit))+td(money(tot.periodDebit))+td(money(tot.periodCredit))
   +td(money(tot.finalDebit))+td(money(tot.finalCredit))+'</tr>';
  var fd=num(tot.finalDebit), fc=num(tot.finalCredit);
  var known=(fd!=null&&fc!=null);
  var bal=(TB.bal&&TB.bal.balanced!=null)?TB.bal.balanced:TB.balanced;
  var bar;
  if(!known){ bar=badge(false,'','','مش قادر أتحقق من التوازن — الإجماليات ناقصة',true); }
  else if(bal===true){ bar=badge(true,'متوازن ✓','','',false); }
  else if(bal===false){ bar=badge(false,'','غير متوازن ✗ — الفرق '+(fd-fc).toFixed(2)+' (مدين − دائن)','',false); }
  else { bar='<span class="mut" style="font-size:12px">حالة التوازن مش مرجوعة من القاعدة</span>'; }
  host.innerHTML='<div style="margin-bottom:10px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">'+bar
   +'<span class="mut" style="font-size:11.5px">'+TB.rows.length+' حساب · '+esc(TB.from)+' إلى '+esc(TB.to)+'</span></div>'
   +tbl(['كود الحساب','الحساب','النوع','افتتاحى مدين','افتتاحى دائن','حركة مدين','حركة دائن','ختامى مدين','ختامى دائن'],rows,trow);
 }
 function tbLoad(){
  var f=box('v899tbFrom'), t=box('v899tbTo');
  var from=f?f.value:'', to=t?t.value:'';
  if(!from||!to){ grey(box('v899tb'),'التاريخين إلزاميين'); return }
  TB.from=from; TB.to=to; TB.err=''; TB.busy=1;
  var p=rpc('rpc_trial_balance',{p_start_date:from,p_end_date:to});
  if(!p||typeof p.then!=='function'){ TB.err='الدالة مش متاحة على القاعدة'; tbPaint(); return }
  p.then(function(res){
   TB.busy=0;
   var rows=(res&&(res.rows||res.items))||(Array.isArray(res)?res:[]);
   TB.rows=rows||[]; TB.tot=(res&&res.totals)||null; TB.balanced=(res&&res.balanced);
   tbPaint();
   var q=rpc('rpc_verify_trial_balance',{});
   if(q&&typeof q.then==='function'){ q.then(function(v){ TB.bal=v||null; tbPaint() },function(){}) }
  },function(e){ TB.busy=0; TB.rows=[]; TB.err='تعذّر تحميل ميزان المراجعة: '+human(errText(e)); console.warn('[v899] tb',e); tbPaint() });
 }
 /* ============ ٢) الميزانية العمومية ============ */
 var BS={};
 function bsSection(title,arr,extra){
  var list=(arr||[]), sum=0, ok=true;
  var rows=list.map(function(x){ var n=num(x&&x.balance); if(n==null)ok=false; else sum+=n;
   return '<tr><td>'+esc((x&&x.name)||'—')+'</td>'+td(n==null?NA():n.toFixed(2))+'</tr>' }).join('');
  var frow='<tr style="font-weight:700;background:#f8fafc"><td>إجمالي '+esc(title)+'</td>'+td(ok?sum.toFixed(2):NA())+'</tr>';
  return '<div style="margin-bottom:16px"><h4 style="margin:0 0 8px;font-size:13.5px">'+esc(title)+'</h4>'
   +tbl(['البند','الرصيد'],rows.length?[rows]:['<tr><td class="mut">مفيش بنود</td><td></td></tr>'],frow)+(extra||'')+'</div>';
 }
 function bsPaint(){
  var host=box('v899bs'); if(!host)return;
  if(BS.err){grey(host,BS.err);return}
  var d=BS.data||{};
  var sum=function(a){ var s=0,ok=true; (a||[]).forEach(function(x){var n=num(x&&x.balance); if(n==null)ok=false; else s+=n}); return ok?s:null };
  var A=sum(d.assets), L=sum(d.liabilities), E=sum(d.equity), RE=num(d.retainedEarnings);
  var left=(A==null?null:A), right=(L==null||E==null||RE==null)?null:(L+E+RE);
  var bar;
  if(left==null||right==null){ bar=badge(false,'','','مش قادر أتحقق من التوازن — مجاميع ناقصة',true) }
  else if(Math.abs(left-right)<0.005){ bar=badge(true,'متوازن ✓','','',false) }
  else { bar=badge(false,'','غير متوازن ✗ — الفرق '+(left-right).toFixed(2),'',false) }
  host.innerHTML='<div style="margin-bottom:10px;display:flex;gap:14px;flex-wrap:wrap;align-items:center">'+bar
   +'<span class="mut" style="font-size:11.5px">إلى تاريخ '+esc(BS.asOf||'')+'</span></div>'
   +bsSection('الأصول',d.assets)
   +bsSection('الخصوم',d.liabilities)
   +bsSection('حقوق الملكية',d.equity,
     '<div class="card sec" style="margin-top:8px;padding:10px 12px;font-size:12.5px">'
     +'<div style="display:flex;justify-content:space-between"><span>الأرباح المحتجزة</span><bdi dir="ltr">'+esc(RE==null?NA():RE.toFixed(2))+'</bdi></div></div>')
   +'<div class="card sec" style="padding:10px 12px;font-size:12.5px">'
   +'<div style="display:flex;justify-content:space-between"><span>إجمالي الأصول</span><bdi dir="ltr">'+esc(A==null?NA():A.toFixed(2))+'</bdi></div>'
   +'<div style="display:flex;justify-content:space-between;margin-top:6px"><span>إجمالي الخصوم + حقوق الملكية + الأرباح المحتجزة</span><bdi dir="ltr">'+esc(right==null?NA():right.toFixed(2))+'</bdi></div></div>';
 }
 function bsLoad(){
  var t=box('v899bsTo'); var asOf=t?t.value:'';
  if(!asOf){ grey(box('v899bs'),'التاريخ إلزامى'); return }
  BS.asOf=asOf; BS.err='';
  var p=rpc('rpc_balance_sheet',{p_as_of:asOf});
  if(!p||typeof p.then!=='function'){ BS.err='الدالة مش متاحة على القاعدة'; bsPaint(); return }
  p.then(function(res){ BS.data=res||{}; bsPaint() },
   function(e){ BS.data=null; BS.err='تعذّر تحميل الميزانية: '+human(errText(e)); console.warn('[v899] bs',e); bsPaint() });
 }
 /* ============ ٣) قائمة الدخل ============ */
 var IS={};
 function isPaint(){
  var host=box('v899is'); if(!host)return;
  if(IS.err){grey(host,IS.err);return}
  var d=IS.data||{};
  function line(lab,v,strong,color){
   var n=num(v);
   return '<tr'+(strong?' style="font-weight:700;background:#f8fafc"':'')+'><td>'+esc(lab)+'</td>'
    +'<td dir="ltr" style="text-align:end'+(color?';color:'+color:'')+'">'+esc(n==null?NA():n.toFixed(2))+'</td></tr>';
  }
  var np=num(d.netProfitBeforeTax);
  var rows=[line('إجمالي المبيعات',d.totalSales),line('تكلفة المبيعات',d.cogs),
   line('= مجمل الربح',d.grossProfit,true),line('إيرادات أخرى',d.otherRevenue),
   line('= إجمالي الإيرادات',d.totalRevenue,true),line('مصروفات تشغيلية',d.operatingExpenses),
   line('= إجمالي المصروفات',d.totalExpenses,true),
   line('(±) تسويات مخزون',d.inventoryAdjustments),
   line('= صافي الربح قبل الضريبة',d.netProfitBeforeTax,true,(np!=null&&np<0)?'#dc2626':'#047857')];
  host.innerHTML='<div class="mut" style="font-size:11.5px;margin-bottom:8px">من '+esc(IS.from||'')+' إلى '+esc(IS.to||'')+'</div>'
   +tbl(['البند','المبلغ'],rows);
 }
 function isLoad(){
  var f=box('v899isFrom'), t=box('v899isTo');
  var from=f?f.value:'', to=t?t.value:'';
  if(!from||!to){ grey(box('v899is'),'التاريخين إلزاميين'); return }
  IS.from=from; IS.to=to; IS.err='';
  var p=rpc('rpc_income_statement',{p_start:from,p_end:to});
  if(!p||typeof p.then!=='function'){ IS.err='الدالة مش متاحة على القاعدة'; isPaint(); return }
  p.then(function(res){ IS.data=res||{}; isPaint() },
   function(e){ IS.data=null; IS.err='تعذّر تحميل قائمة الدخل: '+human(errText(e)); console.warn('[v899] is',e); isPaint() });
 }
 /* ============ ٤) المستخدمون ============ */
 var US={rows:[],loading:false,err:''};
 function usPaint(){
  var host=box('v899us'); if(!host)return;
  if(US.err){grey(host,US.err);return}
  if(US.loading&&!(US.rows||[]).length){host.innerHTML='<span class="mut">جاري التحميل…</span>';return}
  if(!(US.rows||[]).length){host.innerHTML='<span class="mut">مفيش مستخدمين مسجلين</span>';return}
  var rows=US.rows.map(function(u){
   return '<tr><td dir="ltr" style="text-align:start">'+esc(u.username||'—')+'</td>'
    +'<td>'+esc(u.full_name||'—')+'</td><td>'+esc(u.role||'—')+'</td>'
    +'<td>'+(u.active===true?'نشط':(u.active===false?'موقوف':'لم يُسجَّل'))+'</td>'
    +'<td dir="ltr" style="font-size:11.5px">'+esc(u.created_at?String(u.created_at).slice(0,10):NA())+'</td></tr>';
  });
  host.innerHTML='<div class="mut" style="font-size:11.5px;margin-bottom:8px">'+US.rows.length+' مستخدم</div>'
   +tbl(['اسم المستخدم','الاسم','الدور','الحالة','تاريخ الإنشاء'],rows);
 }
 function usLoad(){
  US.err=''; US.loading=true; usPaint();
  var p=rpc('rpc_users_list',{});
  if(!p||typeof p.then!=='function'){ US.loading=false; US.err='الدالة مش متاحة على القاعدة'; usPaint(); return }
  p.then(function(res){
   var rows=Array.isArray(res)?res:((res&&(res.users||res.rows))||[]);
   US.loading=false; US.rows=rows; usPaint();
  },function(e){ US.loading=false; US.rows=[]; US.err='تعذّر تحميل المستخدمين: '+human(errText(e)); console.warn('[v899] users',e); usPaint() });
 }
 /* ============ ٥) الأدوار ============ */
 var RL={rows:[],loading:false,err:''};
 function rlPaint(){
  var host=box('v899rl'); if(!host)return;
  if(RL.err){grey(host,RL.err);return}
  if(RL.loading&&!(RL.rows||[]).length){host.innerHTML='<span class="mut">جاري التحميل…</span>';return}
  if(!(RL.rows||[]).length){host.innerHTML='<span class="mut">مفيش أدوار مسجلة</span>';return}
  var rows=RL.rows.map(function(r){
   var _so=(r.sortOrder!=null?r.sortOrder:r.sort_order);
   var _pe=(r.posEligible!=null?r.posEligible:r.pos_eligible);
   var _ac=(r.active);
   return '<tr><td dir="ltr" style="text-align:start">'+esc(r.name||'—')+'</td>'
    +'<td>'+esc(r.labelAr /* عقد مختلط — الاحتياطى مقصود */ ||r.label_ar||r.label||'—')+'</td>'
    +'<td dir="ltr">'+esc(_so==null?NA():_so)+'</td>'
    +'<td>'+(_pe===true?'مسموح':(_pe===false?'غير مسموح':'لم يُسجَّل'))+'</td>'
    +'<td>'+(_ac===true?'مفعّل':(_ac===false?'موقوف':'لم يُسجَّل'))+'</td></tr>';
  });
  host.innerHTML='<div class="mut" style="font-size:11.5px;margin-bottom:8px">'+RL.rows.length+' دور</div>'
   +tbl(['المفتاح','الاسم','الترتيب','نقطة البيع','الحالة'],rows);
 }
 function rlLoad(){
  RL.err=''; RL.loading=true; rlPaint();
  var p=rpc('rpc_roles_list',{});
  if(!p||typeof p.then!=='function'){ RL.loading=false; RL.err='الدالة مش متاحة على القاعدة'; rlPaint(); return }
  p.then(function(res){ RL.loading=false; RL.rows=(res&&(res.rows||res.items))||(Array.isArray(res)?res:[]); rlPaint() },
   function(e){ RL.loading=false; RL.rows=[]; RL.err='تعذّر تحميل الأدوار: '+human(errText(e)); console.warn('[v899] roles',e); rlPaint() });
 }
 /* ============ التسجيل ============ */
 function mk(key,title,extra,bodyId,load,foot){
  var old=(window.PAGES&&PAGES[key])||{};
  PAGES[key]={t:title,sec:old.sec||'المحاسبة',crumb:old.crumb,up:old.up,html:function(){return shell(title,extra,bodyId,foot)}};
 }
 mk('report-trial-balance','ميزان المراجعة','<div style="display:flex;gap:8px;align-items:end">'+dateInputs('v899tb',true)+'<button class="b p" type="button" id="v899tbGo">عرض</button></div>','v899tb',tbLoad);
 mk('report-balance-sheet','الميزانية العمومية','<div style="display:flex;gap:8px;align-items:end">'+dateInputs('v899bs',false)+'<button class="b p" type="button" id="v899bsGo">عرض</button></div>','v899bs',bsLoad);
 mk('report-income','قائمة الدخل','<div style="display:flex;gap:8px;align-items:end">'+dateInputs('v899is',true)+'<button class="b p" type="button" id="v899isGo">عرض</button></div>','v899is',isLoad);
 mk('users','المستخدمون','<button class="b g" type="button" id="v899usGo">تحديث</button><button class="b p" type="button" id="v899usNew">مستخدم جديد</button>','v899us',usLoad);
 mk('roles','الأدوار','<button class="b g" type="button" id="v899rlGo">تحديث</button><button class="b p" type="button" id="v899rlNew">دور جديد</button>','v899rl',rlLoad);
 /* v1388: «دور جديد» على rpc_role_create(p_name,p_label_ar,p_sort_order,p_pos_eligible) */
 function roleNew(){
  var d=document.createElement('div'); d.id='v899rlnw';
  d.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:10100;display:flex;align-items:flex-start;justify-content:center;padding-top:8vh;direction:rtl';
  try{ensureDlgCss()}catch(e){}
 d.innerHTML='<div style="background:var(--card,#fff);color:var(--ink,#18202f);border:1px solid var(--line,#e9edf3);border-radius:14px;width:min(420px,94vw);max-height:86vh;overflow:auto;padding:16px">'
   +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:14px">دور جديد</b><button class="b sq g" type="button" id="v899rlnwX">×</button></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>مفتاح الدور *</label><input class="ctl" id="v899rlnwName" dir="ltr" placeholder="sales_manager"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>الاسم بالعربى *</label><input class="ctl" id="v899rlnwLab" placeholder="مدير مبيعات"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label>الترتيب</label><input class="ctl" id="v899rlnwSort" dir="ltr" inputmode="numeric" value="10"></div>'
   +'<div class="field2" style="margin-bottom:8px"><label><input type="checkbox" id="v899rlnwPos"> مسموح فى نقطة البيع</label></div>'+'<div style="margin:8px 0"><label style="font-size:12px"><input type="checkbox" id="v899rlnwUseTpl" checked> الصلاحيات تبدأ فاضية (المستخدم ياخد قالب الدور)</label></div>'+'<div id="v899rlnwPerms" style="max-height:190px;overflow:auto;border:1px solid #e2e8f0;border-radius:10px;padding:8px;display:none"></div>'
   +'<div id="v899rlnwErr" style="display:none;color:#b91c1c;font-size:12px;margin-bottom:8px"></div>'
   +'<div style="display:flex;gap:8px;justify-content:flex-end"><button class="b g" type="button" id="v899rlnwC">رجوع</button><button class="b p" type="button" id="v899rlnwS">حفظ</button></div></div>';
  document.body.appendChild(d);
  function close(){try{d.remove()}catch(e){try{window.__swallow&&window.__swallow('L40300',e)}catch(_){}}}
  d.querySelector('#v899rlnwX').onclick=close; d.querySelector('#v899rlnwC').onclick=close;
  d.querySelector('#v899rlnwS').onclick=function(){
   var err=d.querySelector('#v899rlnwErr'); err.style.display='none';
   var nm=String(d.querySelector('#v899rlnwName').value||'').trim();
   var lab=String(d.querySelector('#v899rlnwLab').value||'').trim();
   var so=String(d.querySelector('#v899rlnwSort').value||'').trim();
   var pos=!!d.querySelector('#v899rlnwPos').checked;
   if(!nm||!lab){ err.style.display=''; err.textContent='مفتاح الدور والاسم بالعربى مطلوبين'; return }
   var btn=d.querySelector('#v899rlnwS'); btn.disabled=true; btn.textContent='بيتحفظ…';
   var perms={}; try{ if(window.__permRead)perms=window.__permRead('v899rlnwPerms')||{} }catch(e){}
   SB.rpc('rpc_role_create',{p_name:nm,p_label_ar:lab,p_sort_order:(so===''?null:Number(so)),p_pos_eligible:pos,p_permissions:perms}).then(function(res){
    var o=Array.isArray(res)?res[0]:(res||{});
    if(o&&o.ok===false){ btn.disabled=false; btn.textContent='حفظ'; err.style.display=''; err.textContent='القاعدة رفضت: '+String(o.message||o.error||'مرفوض'); return }
    close();
    try{ if(typeof toast==='function')toast('اتضاف الدور «'+lab+'»'); }catch(e){}
    rlLoad();
   }).catch(function(e){
    btn.disabled=false; btn.textContent='حفظ'; err.style.display=''; err.textContent=human(errText(e)); console.warn('[v1388] role_create',e);
   });
  };
  setTimeout(function(){ var x=document.getElementById('v899rlnwName'); if(x)x.focus() },0);
 }
 function wire(){
  var g=function(id,fn){var b=box(id);if(b&&!b.__v899){b.__v899=1;b.addEventListener('click',fn)}};
  g('v899tbGo',tbLoad); g('v899bsGo',bsLoad); g('v899isGo',isLoad); g('v899usGo',usLoad); g('v899rlGo',rlLoad); g('v899rlNew',roleNew);
 }
 function boot(r){
  wire();
  if(r==='report-trial-balance')tbLoad();
  else if(r==='report-balance-sheet')bsLoad();
  else if(r==='report-income')isLoad();
  else if(r==='users')usLoad();
  else if(r==='roles')rlLoad();
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v899){
   var f=window.openRoute;
   window.openRoute=function(){var r=String(arguments[0]);var ret=f.apply(this,arguments);
    if(/^(report-trial-balance|report-balance-sheet|report-income|users|roles)$/.test(r))setTimeout(function(){boot(r)},60);
    return ret};
   try{window.openRoute.__v899=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,500);
})();

;

/* v900: زرار «إضافة عميل محتمل» يفتح فورم حقيقى على rpc_crm_lead_save + إخفاء أزرار إضافة ميتة */
(function(){
 if(window.__v900lead)return; window.__v900lead=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{if(typeof window.toast==='function')window.toast(m);else console.log('[v900]',m)}catch(e){}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function human(m){m=String(m||'');if(/could not find the function|does not exist|schema cache/i.test(m))return 'الدالة مش متاحة على القاعدة';if(/timeout|network|fetch/i.test(m))return 'مشكلة اتصال';return m.slice(0,160)}
 function grey(host,msg){ if(!host)return; host.innerHTML='<div style="background:#f3f4f6;border:1px solid #e5e7eb;color:#374151;border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.9">'+esc(msg)+'</div>' }
 var TYPES=['عميل','شريك قناة','استشاري'];
 function openLead(){
  var ov=document.createElement('div'); ov.className='over';
  ov.innerHTML='<div class="modal"><header><b>إضافة عميل محتمل</b></header><div class="mb">'
   +'<div class="cols" style="--n:2">'
   +'<div class="field2"><label>اسم الشخص</label><input class="ctl" id="v900pn" placeholder="مطلوب لو مفيش اسم مؤسسة"></div>'
   +'<div class="field2"><label>اسم المؤسسة</label><input class="ctl" id="v900on" placeholder="مطلوب لو مفيش اسم شخص"></div>'
   +'<div class="field2"><label>البريد</label><input class="ctl" id="v900em" dir="ltr" placeholder="اختيارى"></div>'
   +'<div class="field2"><label>الهاتف</label><input class="ctl" id="v900ph" dir="ltr" placeholder="اختيارى"></div>'
   +'<div class="field2"><label>النوع</label><select class="ctl" id="v900ty">'+TYPES.map(function(t){return '<option>'+esc(t)+'</option>'}).join('')+'</select></div>'
   +'<div class="field2"><label>المصدر</label><input class="ctl" id="v900src" placeholder="اختيارى"></div>'
   +'</div>'
   +'<div class="field2" style="margin-top:8px"><label>ملاحظات</label><input class="ctl" id="v900nt" placeholder="اختيارى"></div>'
   +'<div id="v900msg" style="display:none;margin-top:10px"></div></div>'
   +'<div class="mf"><button class="b g" id="v900no" type="button">رجوع</button><button class="b p" id="v900yes" type="button">حفظ</button></div></div>';
  document.body.appendChild(ov);
  function close(){ try{ov.remove()}catch(e){} }
  ov.querySelector('#v900no').addEventListener('click',close);
  ov.querySelector('#v900yes').addEventListener('click',function(){
   var pn=(ov.querySelector('#v900pn').value||'').trim();
   var on=(ov.querySelector('#v900on').value||'').trim();
   var msg=ov.querySelector('#v900msg'); var btn=this;
   if(!pn&&!on){ msg.style.display='block'; grey(msg,'لازم اسم الشخص أو اسم المؤسسة'); return }
   var args={p_person_name:pn||null,p_organization_name:on||null,
     p_email:(ov.querySelector('#v900em').value||'').trim()||null,
     p_phone:(ov.querySelector('#v900ph').value||'').trim()||null,
     p_lead_type:ov.querySelector('#v900ty').value||'عميل',
     p_source:(ov.querySelector('#v900src').value||'').trim()||null,
     p_notes:(ov.querySelector('#v900nt').value||'').trim()||null};
   btn.disabled=true;
   var p; try{ p=window.SB.rpc('rpc_crm_lead_save',args) }catch(e){ p=null }
   if(!p||typeof p.then!=='function'){ btn.disabled=false; msg.style.display='block'; grey(msg,'الدالة مش متاحة على القاعدة'); return }
   p.then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_crm_lead_save')}catch(_){}return}
    btn.disabled=false; close(); say('تم حفظ العميل المحتمل');
    try{ if(window.__LST&&window.__LST.leads)window.__LST.leads.done=false }catch(e){}
    try{ openRoute('leads') }catch(e){}
   },function(e){
    btn.disabled=false; msg.style.display='block';
    var m=errText(e);
    if(/بالفعل|مقفول|غير معروف|لازم|لا تملك/.test(m)) grey(msg,m);
    else grey(msg,'تعذّر الحفظ: '+human(m));
    console.warn('[v900] lead_save',e);
   });
  });
 }
 document.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('#screen button'):null; if(!b)return;
  var t=(b.textContent||'').trim();
  if(t==='إضافة عميل محتمل'||t==='عميل محتمل جديد'){ e.preventDefault(); e.stopPropagation(); openLead(); }
 },true);
 function hideDead(){
  try{
   var r=String(window.ROUTE||'');
   if(['contacts','accounts','crm-tasks'].indexOf(r)<0)return;
   var bs=document.querySelectorAll('#screen button');
   for(var i=0;i<bs.length;i++){ var t=(bs[i].textContent||'').trim();
    if(/^إضافة (جهة اتصال|حساب|مهمة)$/.test(t)){ bs[i].style.display='none' } }
  }catch(e){}
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v900){
   var f=window.openRoute;
   window.openRoute=function(){var ret=f.apply(this,arguments);setTimeout(hideDead,120);return ret};
   try{window.openRoute.__v900=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,500);
})();

;

/* v901: بلكات إعدادات إدارة العملاء تفتح شاشاتها */
(function(){
 if(window.__v901crm)return; window.__v901crm=1;
 var MAP={'حالات الصفقات':'crm-opp-stages','حالات الحسابات':'crm-account-stages','مصادر العملاء':'crm-lead-sources',
  'أسباب الخسارة':'crm-lost-reasons','القطاعات':'crm-sectors','مسار المبيعات':'sales-path',
  'حالات العملاء المحتملين':'crm-lookups','المناطق':'crm-lookups'};
 function note(txt){
  var host=document.getElementById('screen'); if(!host)return;
  var old=document.getElementById('v901note'); if(old)old.remove();
  var d=document.createElement('div'); d.id='v901note';
  d.style.cssText='margin:12px 0;background:#f3f4f6;border:1px solid #e5e7eb;color:#374151;border-radius:10px;padding:10px 12px;font-size:12.5px';
  d.textContent=txt; host.appendChild(d);
 }
 document.addEventListener('click',function(e){
  var el=e.target.closest?e.target.closest('#screen [data-crm]'):null; if(!el)return;
  if(String(window.ROUTE||'')!=='crm-settings')return;
  var lab=String(el.getAttribute('data-crm')||'').trim();
  var r=MAP[lab];
  e.preventDefault(); e.stopPropagation();
  if(r){ try{ openRoute(r) }catch(err){ note('تعذّر فتح «'+lab+'»') } return }
  note('«'+lab+'» — الشاشة دي لسه مش مربوطة بشاشة إعدادات');
 },true);
})();

;

/* v902: فلتر التاريخ بيشتغل فعلاً — بيمرّر p_from/p_to ويعيد النداء */
(function(){
 if(window.__v902date)return; window.__v902date=1;
 var DATELISTS={
  rpc_asset_capitalization_list:1,rpc_asset_movements_list:1,rpc_attendance_list:1,rpc_bank_recon_list:1,rpc_capital_movements_list:1,
  rpc_credit_notes_list:1,rpc_crm_activities_list:1,rpc_crm_appointments_list:1,rpc_custody_settlements_list:1,rpc_debit_notes_list:1,
  rpc_delivery_trips_list:1,rpc_driver_loads_list:1,rpc_exchange_rates_list:1,rpc_expenses_list:1,rpc_fin_carrier_list:1,rpc_fin_dunning_list:1,
  rpc_hr_applicants_list:1,rpc_hr_appraisals_list:1,rpc_hr_benefits_list:1,rpc_hr_course_enrollments_list:1,rpc_hr_courses_list:1,
  rpc_hr_deductions_list:1,rpc_hr_leaves_list:1,rpc_hr_offers_list:1,rpc_hr_overtime_list:1,rpc_hr_promotions_list:1,rpc_hr_requests_list:1,
  rpc_hr_shift_assign_list:1,rpc_hr_transfers_list:1,rpc_invoices_list:1,rpc_journals_list:1,rpc_material_requests_list:1,rpc_mfg_prod_plan_list:1,
  rpc_payment_orders_list:1,rpc_payment_vouchers_list:1,rpc_pm_timesheets_list:1,rpc_pos_invoices_list:1,rpc_pos_sessions_list:1,
  rpc_purchase_invoices_list:1,rpc_purchase_orders_list:1,rpc_purchase_receipts_list:1,rpc_sale_returns_list:1,rpc_sales_list:1,
  rpc_sales_rep_expenses_list:1,rpc_shift_closings_list:1,rpc_shifts_list:1,rpc_supplier_returns_list:1,rpc_work_orders_list:1
 };
 function pad(n){return (n<10?'0':'')+n}
 function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
 function shift(days){var d=new Date();d.setDate(d.getDate()+days);return iso(d)}
 function rangeOf(label){
  if(label==='اليوم'){return {from:iso(new Date()),to:iso(new Date())}}
  if(label==='أمس'){return {from:shift(-1),to:shift(-1)}}
  if(label==='آخر 7 أيام'){return {from:shift(-6),to:iso(new Date())}}
  if(label==='آخر 30 يوم'){return {from:shift(-29),to:iso(new Date())}}
  if(label==='كل الأوقات'){return {from:null,to:null}}
  return null;
 }
 var RANGE={};
 function listKeyOf(L){ try{return L&&L.key}catch(e){return null} }
 function rpcOf(key){ try{ return (window.LIVE&&LIVE[key]&&LIVE[key].rpc)||null }catch(e){ return null } }
 function canFilter(key){ var r=rpcOf(key); return !!(r&&DATELISTS[r]) }
 var _rpc=window.SB&&window.SB.rpc;
 if(typeof _rpc==='function'&&!_rpc.__v902){
  var wrapped=function(name,args){
   try{
    if(DATELISTS[name]){
     var k=window.__v902cur; var rg=k&&RANGE[k];
     if(rg){ var a=args||{}; a.p_from=rg.from; a.p_to=rg.to; args=a; window.__v902pending=k; }
    }
   }catch(e){}
   var p=_rpc.apply(this,arguments);
   try{
    if(DATELISTS[name]&&p&&typeof p.then==='function'){
     p.then(function(){ var k=window.__v902pending; if(k){window.__v902pending=null; setLabel(k,RANGE[k])} },function(){ window.__v902pending=null });
    }
   }catch(e){}
   return p;
  };
  wrapped.__v902=1;
  try{ window.SB.rpc=wrapped }catch(e){ console.warn('[v902] wrap',e) }
 }
 function setLabel(key,rg){
  try{
   var el=document.getElementById('dlabel'); if(!el)return;
   var lab=(window.__v902label&&window.__v902label[key])||'';
   if(rg&&rg.from){ el.textContent=(lab==='نطاق مخصص')?('نطاق مخصص '+rg.from+' → '+rg.to):(lab||'مخصص') }
   else el.textContent='كل الأوقات';
  }catch(e){}
 }
 function reload(key){
  try{ if(window.__liveList){ window.__liveList(key,null,1); return true } }catch(e){}
  return false;
 }
 function setDate(L,label){
  var key=listKeyOf(L);
  window.__v902cur=key;
  if(!key||!canFilter(key)){ var el0=document.getElementById('dlabel'); if(el0)el0.textContent='كل الأوقات'; return }
  if(label==='نطاق مخصص'){ customRange(L,key); return }
  var rg=rangeOf(label);
  if(!rg)return;
  RANGE[key]=rg; window.__v902label=window.__v902label||{}; window.__v902label[key]=label;
  L.date=label;
  if(!rg.from){ var el2=document.getElementById('dlabel'); if(el2)el2.textContent='كل الأوقات' }
  reload(key);
 }
 function customRange(L,key){
  var ov=document.createElement('div'); ov.className='over';
  ov.innerHTML='<div class="modal"><header><b>نطاق مخصص</b></header><div class="mb">'
   +'<div class="cols" style="--n:2">'
   +'<div class="field2"><label>من *</label><input class="ctl" id="v902from" type="date"></div>'
   +'<div class="field2"><label>إلى *</label><input class="ctl" id="v902to" type="date"></div>'
   +'</div><div id="v902msg" style="display:none;margin-top:10px"></div></div>'
   +'<div class="mf"><button class="b g" id="v902no" type="button">رجوع</button><button class="b p" id="v902yes" type="button">تطبيق</button></div></div>';
  document.body.appendChild(ov);
  function close(){try{ov.remove()}catch(e){}}
  ov.querySelector('#v902no').addEventListener('click',close);
  ov.querySelector('#v902yes').addEventListener('click',function(){
   var f=ov.querySelector('#v902from').value, t=ov.querySelector('#v902to').value;
   var msg=ov.querySelector('#v902msg');
   function box(txt){ msg.style.display='block'; msg.innerHTML='<div style="background:#f3f4f6;border:1px solid #e5e7eb;color:#374151;border-radius:10px;padding:10px 12px;font-size:12.5px">'+txt+'</div>' }
   if(!f||!t){ box('اختار التاريخين — من وإلى'); return }
   if(f>t){ box('تاريخ البداية بعد تاريخ النهاية — مش هينفع'); return }
   RANGE[key]={from:f,to:t}; window.__v902label=window.__v902label||{}; window.__v902label[key]='نطاق مخصص';
   L.date='نطاق مخصص'; close(); reload(key);
  });
 }
 window.__v902setDate=setDate;
 window.__v902canShow=function(){ try{ var k=window.__v902cur||String(window.ROUTE||''); return !!(k&&canFilter(k)) }catch(e){ return false } };
 function enable(){
  try{
   var n=0;
   Object.keys(window.LIVE||{}).forEach(function(k){
    var c=window.LIVE[k]; if(!c||!c.rpc)return;
    if(DATELISTS[c.rpc]){ c.dateLive=1; if(window.LISTS&&LISTS[k])LISTS[k].dateLive=1; n++ }
   });
   return n;
  }catch(e){ return 0 }
 }
 enable();
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v902){
   var f=window.openRoute;
   window.openRoute=function(){var r=String(arguments[0]);window.__v902cur=r;var ret=f.apply(this,arguments);setTimeout(enable,80);return ret};
   try{window.openRoute.__v902=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400);
})();

;

/* v905: زرار «تصدير» على أوامر الشراء وفواتير المشتريات وقيود اليومية */
(function(){
 if(window.__v905exp)return; window.__v905exp=1;
 var R=['purchase-orders','purchase-invoices','journal-entries','quality','pos-invoices','warehouses','stock-alerts'];
 function add(route){
  try{
   var r=String(route||'');
   if(R.indexOf(r)<0)return;
   var acts=document.querySelector('#screen .phead .acts');
   if(!acts)return;
   if(acts.querySelector('[data-act="export"]'))return;
   var b=document.createElement('button');
   b.type='button'; b.className='b g'; b.setAttribute('data-act','export');
   b.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-inline-end:4px"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>تصدير';
   acts.insertBefore(b,acts.firstChild);
  }catch(e){ console.warn('[v905] export btn',e) }
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v905){
   var f=window.openRoute;
   window.openRoute=function(){var r=String(arguments[0]||'');var ret=f.apply(this,arguments);setTimeout(function(){add(r)},200);setTimeout(function(){add(r)},900);return ret};
   try{window.openRoute.__v905=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400);
})();

;

/* v906: التصدير بيجيب كل الصفوف المطابقة (مش الصفحة) للشاشات اللى ليها إعداد قايمة */
(function(){
 if(window.__v906exp)return; window.__v906exp=1;
 var BIG=50000;
 function plain(v){ return String(v==null?'':v).replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim() }
 function curRoute(){ try{ return String(window.__v902cur||'') }catch(e){ return '' } }
 function cfgOf(r){ try{ var c=(window.LIVE||{})[r]; return (c&&c.rpc&&typeof c.map==='function')?c:null }catch(e){ return null } }
 function bigArgs(cfg){
  var a={}; try{ a=cfg.args(null,1)||{} }catch(e){ a={} }
  var keys=Object.keys(a);
  if(keys.indexOf('p_limit')>=0){ a.p_limit=BIG; a.p_offset=0; return a }
  a.p_page=1; a.p_size=BIG; return a;
 }
 function rowsOf(res){ if(Array.isArray(res))return res; if(!res)return [];
  var k=['rows','returns','items','data','users']; for(var i=0;i<k.length;i++){ if(Array.isArray(res[k[i]]))return res[k[i]] } return [] }
 function doExport(r){
  var cfg=cfgOf(r);
  if(!cfg)return false;
  var p; try{ p=window.SB.rpc(cfg.rpc,bigArgs(cfg)) }catch(e){ p=null }
  if(!p||typeof p.then!=='function')return false;
  p.then(function(res){
   var all=rowsOf(res);
   var total=(res&&res.total!=null)?Number(res.total):all.length;
   if(!all.length){ try{ window.toast&&window.toast('مفيش صفوف مطابقة للتصدير') }catch(e){} return }
   var heads=(cfg.cols||[]).map(function(c){return String(c[0])});
   var rows=all.map(function(x){ var line=cfg.map(x); return (line||[]).map(plain) });
   try{
    var f=window.__xlsxExport(r.replace(/[\/]/g,'-'),heads,rows);
    var msg='اتصدّر '+rows.length+' صف';
    if(total&&rows.length!==total) msg+=' من '+total+' (القاعدة رجّعت أقل)';
    try{ window.toast&&window.toast(msg) }catch(e){}
    console.log('[v906] export',r,rows.length,'/',total,f&&f.name);
   }catch(e){ console.warn('[v906] xlsx',e); try{ window.toast&&window.toast('تعذّر بناء ملف Excel') }catch(_){} }
  },function(e){
   console.warn('[v906] fetch all',e);
   try{ window.toast&&window.toast('تعذّر جلب كل الصفوف: '+String((e&&e.message)||e).slice(0,80)) }catch(_){}
  });
  return true;
 }
 window.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target.closest('[data-act="export"]'):null;
  if(!t)return;
  var r=curRoute();
  try{ console.log('[v907] export click', r, !!cfgOf(r)) }catch(_){}
  if(!r||!cfgOf(r))return;
  e.preventDefault(); e.stopPropagation();
  if(!doExport(r)){ try{ window.toast&&window.toast('التصدير الكامل مش متاح على الشاشة دي') }catch(_){} }
 },true);
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v906){
   var f=window.openRoute;
   window.openRoute=function(){var r=String(arguments[0]||'');window.__v902cur=r;var ret=f.apply(this,arguments);return ret};
   try{window.openRoute.__v906=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400);
})();

;

/* v909: «عرض سعر جديد» يفتح صفحة عرض السعر */
(function(){
 if(window.__v909q)return; window.__v909q=1;
 window.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('#screen button'):null; if(!b)return;
  var t=(b.textContent||'').trim();
  if(t.indexOf('عرض سعر جديد')>=0){ e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); try{ openRoute('quotations-new') }catch(err){ console.warn('[v909] q',err) } }
 },true);
})();

;

/* v912: الحسابات البنكية والخزائن — البنوك من rpc_banks_list والخزائن من rpc_treasury_accounts_list */
(function(){
 if(window.__v912bank)return; window.__v912bank=1;
 function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function money(v){ if(v==null||v==='')return 'لم يُسجَّل'; var n=Number(v); return isFinite(n)?n.toFixed(2):'لم يُسجَّل' }
 function rowsOf(r){ if(Array.isArray(r))return r; if(!r)return []; var k=['rows','banks','accounts','data']; for(var i=0;i<k.length;i++){ if(Array.isArray(r[k[i]]))return r[k[i]] } return [] }
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function human(m){m=String(m||'');if(/could not find the function|does not exist|schema cache/i.test(m))return 'الدالة مش متاحة على القاعدة';if(/timeout|network|fetch/i.test(m))return 'مشكلة اتصال';return m.slice(0,140)}
 function grey(host,msg){ host.innerHTML='<div style="background:#f3f4f6;border:1px solid #e5e7eb;color:#374151;border-radius:10px;padding:10px 12px;font-size:12.5px;line-height:1.9">'+esc(msg)+'</div>' }
 function table(heads,rows){ return '<div class="tw"><table style="width:100%"><thead><tr>'+heads.map(function(h){return '<th>'+esc(h)+'</th>'}).join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>' }
 function section(title,id){ return '<div class="card sec" style="margin:14px 0;padding:12px"><h4 style="margin:0 0 10px;font-size:13.5px">'+esc(title)+'</h4><div id="'+id+'"><span class="mut">بيتم التحميل…</span></div></div>' }
 function render(){
  var host=document.getElementById('screen'); if(!host)return;
  if(!/الحسابات البنكية والخزائن/.test(host.textContent||''))return;
  if(document.getElementById('v912wrap'))return;
  [].slice.call(host.querySelectorAll('.card.sec.bankc')).forEach(function(c){ c.style.display='none' });
  var wrap=document.createElement('div'); wrap.id='v912wrap';
  var hasCashBlock=/أرصدة الخزائن والبنوك/.test(host.textContent||'');
  wrap.innerHTML=section('البنوك','v912banks')+(hasCashBlock?'':section('الخزائن','v912cash'));
  var anchor=host.querySelector('.phead');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(wrap,anchor.nextSibling); else host.appendChild(wrap);
  loadBanks(); if(!/أرصدة الخزائن والبنوك/.test(host.textContent||'')) loadCash();
 }
 function loadBanks(){
  var box=document.getElementById('v912banks'); if(!box)return;
  var p; try{ p=window.SB.rpc('rpc_banks_list',{p_search:null,p_include_inactive:true,p_page:1,p_size:200}) }catch(e){ p=null }
  if(!p||typeof p.then!=='function'){ grey(box,'الدالة مش متاحة على القاعدة'); return }
  p.then(function(res){
   var rows=rowsOf(res);
   if(!rows.length){ box.innerHTML='<span class="mut">مفيش بنوك مسجلة</span>'; return }
   var out=rows.map(function(b){
    return '<tr><td dir="ltr" style="text-align:start">'+esc(b.code||'—')+'</td><td>'+esc(b.name_ar /* عقد مختلط — الاحتياطى مقصود */ ||b.nameAr||'—')+'</td>'
     +'<td dir="ltr">'+esc(b.name_en /* عقد مختلط — الاحتياطى مقصود */ ||b.nameEn||'—')+'</td><td dir="ltr">'+esc(b.swift_code /* عقد مختلط — الاحتياطى مقصود */ ||b.swiftCode||'—')+'</td>'
     +'<td dir="ltr" style="text-align:end">'+esc(money(b.balance))+'</td></tr>';
   });
   var tot=(res&&res.total!=null)?res.total:rows.length;
   box.innerHTML='<div class="mut" style="font-size:11.5px;margin-bottom:8px">'+tot+' بنك</div>'+table(['الكود','الاسم','الاسم بالإنجليزي','سويفت','الرصيد'],out);
  },function(e){ grey(box,'تعذّر تحميل البنوك: '+human(errText(e))); console.warn('[v912] banks',e) });
 }
 function loadCash(){
  var box=document.getElementById('v912cash'); if(!box)return;
  var p; try{ p=window.SB.rpc('rpc_treasury_accounts_list',{p_include_inactive:false}) }catch(e){ p=null }
  if(!p||typeof p.then!=='function'){ grey(box,'الدالة مش متاحة على القاعدة'); return }
  p.then(function(res){
   var rows=rowsOf(res);
   if(!rows.length){ box.innerHTML='<span class="mut">مفيش خزائن مسجلة</span>'; return }
   var out=rows.map(function(t){
    var nm=t.name_ar /* عقد مختلط — الاحتياطى مقصود */ ||t.nameAr||t.name||t.account_name||'—';
    var bal=(t.balance!=null?t.balance:(t.current_balance!=null?t.current_balance:null));
    return '<tr><td>'+esc(nm)+'</td><td dir="ltr" style="text-align:end">'+esc(money(bal))+'</td></tr>';
   });
   box.innerHTML='<div class="mut" style="font-size:11.5px;margin-bottom:8px">'+rows.length+' خزنة/حساب</div>'+table(['الخزنة','الرصيد'],out);
  },function(e){ grey(box,'تعذّر تحميل الخزائن: '+human(errText(e))); console.warn('[v912] cash',e) });
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v912){
   var f=window.openRoute;
   window.openRoute=function(){var r=String(arguments[0]||'');var ret=f.apply(this,arguments);
    if(r==='bank-accounts'){ setTimeout(render,150); setTimeout(render,700) } return ret};
   try{window.openRoute.__v912=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400);
})();

;

/* v923: تعبئة «المخزن» و«الخزنة» في فورم أمر البيع */
(function(){
 if(window.__v923wo)return; window.__v923wo=1;
 function rowsOf(r){ if(Array.isArray(r))return r; if(!r)return []; var k=['rows','items','data']; for(var i=0;i<k.length;i++){ if(Array.isArray(r[k[i]]))return r[k[i]] } return [] }
 function fill(id,rows,emptyLabel){
  var s=document.getElementById(id); if(!s)return;
  if(s.getAttribute('data-v923')==='1'&&s.options.length>1)return;
  var html='<option value="">'+(emptyLabel||'— اختر —')+'</option>';
  rows.forEach(function(r){ var nm=r.name_ar||r.name||r.nameAr||r.warehouse_name||'—'; html+='<option value="'+String(r.id)+'">'+String(nm).replace(/</g,'&lt;')+'</option>' });
  s.innerHTML=html; s.setAttribute('data-v923','1');
  if(rows.length===1)s.value=rows[0].id;
 }
 var done={wh:false,tr:false};
 function load(){
  var wh=document.getElementById('woWh'); if(!wh)return;
  if(!done.wh&&window.SB&&window.SB.rpc){
   done.wh=true;
   window.SB.rpc('rpc_warehouses_select_list',{}).then(function(r){ fill('woWh',rowsOf(r),'— اختر المخزن —') },function(){ var s=document.getElementById('woWh'); if(s)s.innerHTML='<option value="">تعذّر تحميل المخازن</option>' });
  }
  if(!done.tr&&window.SB&&window.SB.rpc){
   done.tr=true;
   window.SB.rpc('rpc_treasury_accounts_list',{p_include_inactive:false}).then(function(r){ fill('woTre',rowsOf(r),'بدون') },function(){});
  }
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v923){
   var f=window.openRoute;
   window.openRoute=function(){var ret=f.apply(this,arguments);setTimeout(load,150);setTimeout(load,600);return ret};
   try{window.openRoute.__v923=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400);
 window.addEventListener('click',function(){ setTimeout(load,120) },true);
})();

;

/* v925: tooltip للأزرار الأيقونية + شيل تكرار اسم المنصة في كارت ربط المتجر */
(function(){
 if(window.__v925ui)return; window.__v925ui=1;
 function fix(){
  try{
   [].slice.call(document.querySelectorAll('#screen button')).forEach(function(b){
    var t=(b.textContent||'').trim();
    if(!t){ var al=b.getAttribute('aria-label'); if(al&&!b.getAttribute('title'))b.setAttribute('title',al) }
   });
   [].slice.call(document.querySelectorAll('#screen .plat .lg')).forEach(function(sp){
    sp.style.fontSize='0px'; sp.style.width='28px'; sp.style.height='28px'; sp.style.borderRadius='8px';
    sp.style.background=sp.style.color||'#2563eb'; sp.style.display='inline-block';
   });
  }catch(e){}
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v925){
   var f=window.openRoute;
   window.openRoute=function(){var ret=f.apply(this,arguments);setTimeout(fix,180);setTimeout(fix,800);return ret};
   try{window.openRoute.__v925=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400);
})();

;

/* v939: لما المحرك يعرض صندوق فشل، نشيل أي «مفيش/لا توجد» من نفس الشاشة */
(function(){
 if(window.__v939f)return; window.__v939f=1;
 var EMPTY=/^مفيش|^لا توجد|مفيش بيانات|لا توجد سجلات|لا توجد بيانات|مفيش .{0,25} مسجل/;
 function fix(){
  try{
   var scr=document.getElementById('screen'); if(!scr)return;
   var failed=!!(document.getElementById('v855tbl')||document.querySelector('#screen .v855tbl')||/تعذّر تحميل/.test(scr.textContent||''));
   if(!failed){ [].slice.call(document.querySelectorAll('[data-v939h]')).forEach(function(e){e.style.display='';e.removeAttribute('data-v939h')}); return }
   /* v943: لو الشاشة بتقول «تعذّر التحميل» ومفيش صندوق فشل ظاهر — نضيفه مع زرار «جرّب تانى» */
   try{
    var scr3=document.getElementById('screen');
    if(scr3 && /تعذّر/.test(scr3.textContent||'') && !document.getElementById('v943fail')){
     var bx3=document.createElement('div'); bx3.id='v943fail';
     bx3.style.cssText='background:#f3f4f6;border:1px solid #e5e7eb;color:#374151;border-radius:10px;padding:12px 14px;margin:10px 0;font-size:12.5px;line-height:1.9;display:flex;gap:12px;align-items:center;flex-wrap:wrap';
     bx3.innerHTML='<b>تعذّر تحميل البيانات.</b><span>مفيش صفوف معروضة.</span><button class="b g" type="button" id="v943retry">جرّب تانى</button>';
     var h3=scr3.querySelector('.phead');
     if(h3&&h3.parentNode)h3.parentNode.insertBefore(bx3,h3.nextSibling);
     var rb3=document.getElementById('v943retry');
     if(rb3)rb3.addEventListener('click',function(){ try{ var rr=String(window.__v902cur||''); if(bx3.parentNode)bx3.remove(); if(rr)openRoute(rr) }catch(e){} });
    }
   }catch(e){}
   /* v942: لو الجدول فاضى تماماً ومفيش أى نص ظاهر — فشل ساكت، لازم يبان */
   try{
    var tb2=document.getElementById('tbl');
    if(tb2&&tb2.getAttribute('data-v940')!=='1'){
     var rows2=tb2.querySelectorAll('tbody tr').length;
     var vis2='';
     [].slice.call(tb2.querySelectorAll('*')).forEach(function(e){
      if(e.children.length)return; var t=(e.textContent||'').trim(); if(!t)return;
      var r=e.getBoundingClientRect(); if(r.width>0&&r.height>0)vis2+=t;
     });
     if(!rows2&&!vis2.trim()&&!document.getElementById('v942silent')){
      var bx=document.createElement('div'); bx.id='v942silent';
      bx.style.cssText='background:#f3f4f6;border:1px solid #e5e7eb;color:#374151;border-radius:10px;padding:12px 14px;margin:8px 0;font-size:12.5px;line-height:1.9;display:flex;gap:12px;align-items:center;flex-wrap:wrap';
      bx.innerHTML='<b>تعذّر تحميل البيانات.</b><span>الشاشة جاية فاضية من غير رسالة.</span><button class="b g" type="button" id="v942retry">جرّب تانى</button>';
      var scr2=document.getElementById('screen'); var head2=scr2&&scr2.querySelector('.phead');
      if(head2&&head2.parentNode)head2.parentNode.insertBefore(bx,head2.nextSibling);
      var rb2=document.getElementById('v942retry');
      if(rb2)rb2.addEventListener('click',function(){ try{ var rr=String(window.__v902cur||''); if(bx.parentNode)bx.remove(); if(rr)openRoute(rr) }catch(e){} });
     }
    }
   }catch(e){}
   /* v945: شريط الأدوات كله يتشال مع الجدول وقت الفشل — يفضل صندوق الفشل وزرار «جرّب تانى» بس */
   try{
    var fb9=document.getElementById('v943fail')||document.getElementById('v942silent');
    var v89=document.getElementById('v855tbl'); var v89vis=!!(v89&&v89.offsetParent!==null);
    var f9=!!(fb9||v89vis);
    ['.bar2','.pills','#fpanel'].forEach(function(sel){
     [].slice.call(scr.querySelectorAll(sel)).forEach(function(e){
      if(f9){ if(!e.hasAttribute('data-v945h')){ e.setAttribute('data-v945h',e.style.display||''); e.style.display='none' } }
      else if(e.hasAttribute('data-v945h')){ e.style.display=e.getAttribute('data-v945h'); e.removeAttribute('data-v945h') }
     });
    });
   }catch(e){}
   /* v940: في حالة الفشل جسم الجدول كله يتشال — مفيش حالة فراغ عادية جنب رسالة الفشل */
   try{
    var tb=document.getElementById('tbl');
    if(tb&&tb.getAttribute('data-v940')!=='1'){ tb.setAttribute('data-v940','1'); tb.innerHTML='' }
   }catch(e){}
   [].slice.call(scr.querySelectorAll('div,p,span,b,strong,td,small')).forEach(function(el){
    if(el.children.length)return;
    var t=(el.textContent||'').trim();
    if(t&&EMPTY.test(t)){ el.setAttribute('data-v939h','1'); el.style.display='none' }
   });
  }catch(e){}
 }
 /* v946: ملاحظة التصدير — بتقول إن اللى اتصدّر هو الصفحة المعروضة، ومن كام */
 window.__expNote=function(n){
  try{
   var k=String(window.__v902cur||window.ROUTE||'');
   var m=window.__lp&&window.__lp[k];
   var tot=(m&&m.total!=null)?Number(m.total):null;
   if(tot&&isFinite(tot)&&tot>Number(n||0))return ' — الصفحة المعروضة من '+tot;
   if(tot&&isFinite(tot))return '';
  }catch(e){}
  return ' (الصفحة المعروضة)';
 };
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v939){
   var f=window.openRoute;
   window.openRoute=function(){var ret=f.apply(this,arguments);setTimeout(fix,250);setTimeout(fix,900);setTimeout(fix,1800);return ret};
   try{window.openRoute.__v939=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400);
})();

;

/* v947: أزرار حذف للشاشات السبعة اللى كانت بتضيف ومش بتمسح */
(function(){
 if(window.__v947del)return; window.__v947del=1;
 var MAP={
  'asset-reval':{rpc:'rpc_asset_reval_delete',list:'rpc_asset_reval_list',lab:'سجل إعادة التقييم',col:0},
  'maint-sched':{rpc:'rpc_mfg_maint_delete',list:'rpc_mfg_maint_list',lab:'جدول الصيانة',col:0},
  'downtime':{rpc:'rpc_mfg_downtime_delete',list:'rpc_mfg_downtime_list',lab:'سجل التوقف',col:0},
  'onboarding':{rpc:'rpc_hr_onboarding_delete',list:'rpc_hr_onboarding_list',lab:'سجل التعيين',col:0,voidRpc:'rpc_hr_onboarding_void'},
  'onboarding-tpl':{rpc:'rpc_hr_onboard_tpl_delete',list:'rpc_hr_onboard_tpl_list',lab:'قالب التهيئة',col:0},
  'prod-plans':{rpc:'rpc_mfg_prod_plan_delete',list:'rpc_mfg_prod_plan_list',lab:'خطة الإنتاج',col:0,voidRpc:'rpc_mfg_prod_plan_void'},
  'budgets':{rpc:'rpc_fin_budget_delete',list:'rpc_fin_budget_list',lab:'الميزانية',col:0,voidRpc:'rpc_fin_budget_void'},
  'carriers':{rpc:'rpc_carrier_delete',list:'rpc_carrier_list',lab:'الناقل',col:0},
  'locations':{rpc:'rpc_locations_delete',list:'rpc_locations_list',lab:'الموقع',col:0},
  'asset-repairs':{rpc:'rpc_asset_repair_delete',list:'rpc_asset_repair_list',lab:'سجل الإصلاح',col:0}
 };
 var LOCKED=/معتمد|منفذ|مكتمل|مرحّل|مرحل/;
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{ if(typeof window.toast==='function')window.toast(m); else console.log('[v947]',m) }catch(e){}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function isBus(m){return /بالفعل|مرتبط|مستخدم|حركة|حركات|مقفول|معتمد|مرحّل|غير مسموح|لا يمكن|مش مسموح|لا تملك|مش موجود|الغيها|أولا|أولاً/.test(String(m||''))}
 function uuid(v){return typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)}
 function route(){try{return String(window.__v902cur||window.ROUTE||'')}catch(e){return ''}}
 function cfg(){return MAP[route()]||null}

 var MEstate='idle',MEwait=[];
 function flush(ok){var q=MEwait;MEwait=[];for(var i=0;i<q.length;i++){try{q[i](ok)}catch(e){}}}
 function me(cb){
  if(window.__ME&&window.__ME.is_admin===true&&window.__ME.active!==false){cb(true);return}
  if(MEstate==='ok'){cb(true);return}
  if(MEstate==='no'){cb(false);return}
  if(MEstate==='wait'){
   if(MEwaitSince&&(Date.now()-MEwaitSince)>3000){ MEstate='idle'; MEwait=[] }
   else { MEwait.push(cb); return }
  }
  MEstate='wait';MEwait.push(cb);MEwaitSince=Date.now();
  try{
   var p=(window.SB&&typeof window.SB.rpc==='function')?window.SB.rpc('rpc_me',{}):null;
   if(!p||typeof p.then!=='function'){MEstate='no';flush(false);return}
   p.then(function(r){
    var m=Array.isArray(r)?r[0]:r;
    if(!m||typeof m!=='object'){ MEstate='idle'; flush(false); return }   /* رد غير مفهوم = لسه مش عارفين، مش «لأ» */
    window.__ME=m; try{window.__applyIdentity&&window.__applyIdentity(m)}catch(_){}
    var ok=!!(m.is_admin===true&&m.active!==false&&m.has_profile!==false);
    MEstate=ok?'ok':'no'; flush(ok);
   },function(e){ console.warn('[v947] rpc_me',e); MEstate='idle'; flush(false) });   /* فشل النداء مش حكم — نحاول تانى */
  }catch(e){ console.warn('[v947] rpc_me throw',e); MEstate='idle'; flush(false) }
 }

 function observe(){
  try{
   if(!window.SB||typeof window.SB.rpc!=='function'||window.SB.rpc.__v947obs)return;
   var _rpc=window.SB.rpc;
   var w=function(name,args){
    var p=_rpc.apply(this,arguments);
    try{
     if(p&&typeof p.then==='function'&&/_list$/.test(String(name))){
      p.then(function(res){
       try{
        var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
        (window.__v947rows=window.__v947rows||{})[String(name)]=rows;
       }catch(e){}
      },function(){});
     }
    }catch(e){}
    return p;
   };
   w.__v947obs=1;
   window.SB.rpc=w;
  }catch(e){ console.warn('[v947] observe',e) }
 }
 function rowsFor(d){
  try{ return ((window.__v947rows||{})[d.list])||[] }catch(e){ return [] }
 }

 function paint(){
  var d=cfg(); if(!d)return;
  me(function(ok){
   if(!ok){
    if(MEstate==='no'){ console.log('[v947] أزرار الحذف مخفية: مش أدمن'); return }
    setTimeout(paint,700);
    return;
   }
   /* v952: ممكن يكون فيه أكتر من جدول فى الشاشة (قديم + جديد) — نحقن فى كل جدول فيه صفوف */
   var tbs=[].slice.call(document.querySelectorAll('#screen table tbody')).filter(function(t){ return t.querySelectorAll('tr').length>0 });
   for(var j=0;j<tbs.length;j++){ injectInto(tbs[j],d) }
  });
 }
 function injectInto(tb,d){
  var trs=tb.querySelectorAll('tr');
  for(var i=0;i<trs.length;i++){
   var tr=trs[i];
   if(tr.getAttribute('data-v947'))continue;
   tr.setAttribute('data-v947','1');
   var cells=tr.cells; if(!cells||!cells.length)continue;
   var row=rowsFor(d)[rowIndexOf(tr)]||{};
   var st=String(row.status||row.state||row.doc_status||'');
   if(d.voidRpc&&LOCKED.test(st)){
    var vb=document.createElement('button');
    vb.type='button'; vb.className='b g'; vb.textContent='إلغاء';
    vb.style.cssText='height:24px;font-size:10.5px;margin-inline-start:8px;padding:0 10px;white-space:nowrap';
    vb.setAttribute('data-v947-void','1');
    (function(btnEl,node,dd){ btnEl.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); askVoid(node,dd) }) })(vb,tr,d);
    cells[cells.length-1].appendChild(vb);
   }
   var b=document.createElement('button');
   b.type='button'; b.className='b d'; b.textContent='حذف';
   b.style.cssText='height:24px;font-size:10.5px;margin-inline-start:8px;padding:0 10px;white-space:nowrap';
   b.setAttribute('data-v947-del','1');
   (function(btnEl,node){ btnEl.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); ask(node,d) }) })(b,tr);
   cells[cells.length-1].appendChild(b);
  }
 }
 function rowIndexOf(tr){ var tb=tr.parentNode; var n=0; for(var i=0;i<tb.children.length;i++){ if(tb.children[i]===tr)return n; n++ } return -1 }

 function ask(tr,d){
  var idx=rowIndexOf(tr);
  var rows=rowsFor(d);
  var row=rows[idx];
  if(!row){ say('مش قادر أحدد السجل من الجدول — حدّث الشاشة وجرّب تانى'); return }
  var id=row.id;
  if(!uuid(id)){ say('مش قادر أجيب معرف السجل — حدّث الشاشة وجرّب تانى'); return }
  var label='';
  try{
   var cand=[row.code,row.number,row.name,row.asset_code,row.plan_no,row.title];
   for(var i=0;i<cand.length;i++){ if(cand[i]!=null&&String(cand[i]).trim()){ label=String(cand[i]).trim(); break } }
   if(!label){ var c0=tr.cells[0]; label=c0?String(c0.textContent||'').trim():'' }
  }catch(e){}
  var st=String(row.status||'');
  confirmBox(d,label,function(){ run(d,id,label) }, (d.voidRpc&&LOCKED.test(st))?tr:null);
 }

 function confirmBox(d,label,go,voidRow){
  var locked=!!voidRow;
  var ov=document.createElement('div'); ov.className='over';
  ov.innerHTML='<div class="modal"><header><b>حذف '+E(d.lab)+(label?(' '+E(label)):'')+'</b></header><div class="mb">'
   +(locked
     ?'<div class="warn"><b>السجل معتمد — مش هيتمسح.</b> لازم تلغيه الأول، وبعدها تقدر تحذفه.</div>'
     :'<div class="warn">الحذف نهائى. السجل مش هيظهر فى القايمة بعد كده.</div>')
   +'<div id="v947msg" style="display:none"></div></div>'
   +'<div class="mf"><button class="b g" id="v947no" type="button">رجوع</button>'
   +(locked?'<button class="b p" id="v947tovoid" type="button">إلغاء السجل</button>':'<button class="b d" id="v947yes" type="button">تأكيد الحذف</button>')
   +'</div></div>';
  document.body.appendChild(ov);
  function close(){try{ov.remove()}catch(e){}}
  ov.querySelector('#v947no').addEventListener('click',close);
  ov.addEventListener('click',function(e){ if(e.target===ov)close() });
  var yes=ov.querySelector('#v947yes');
  if(yes)yes.addEventListener('click',function(){ close(); go() });
  var vv=ov.querySelector('#v947tovoid');
  if(vv)vv.addEventListener('click',function(){ close(); askVoid(voidRow,d) });
 }

 function askVoid(tr,d){
  var idx=rowIndexOf(tr);
  var row=rowsFor(d)[idx];
  if(!row||!uuid(row.id)){ say('مش قادر أحدد السجل من الجدول — حدّث الشاشة وجرّب تانى'); return }
  var label='';
  try{ var cand=[row.code,row.number,row.name,row.title]; for(var i=0;i<cand.length;i++){ if(cand[i]!=null&&String(cand[i]).trim()){ label=String(cand[i]).trim(); break } } }catch(e){}
  var ov=document.createElement('div'); ov.className='over';
  ov.innerHTML='<div class="modal"><header><b>إلغاء '+E(d.lab)+(label?(' '+E(label)):'')+'</b></header><div class="mb">'
   +'<div class="warn">السجل معتمد، فمش بيتمسح على طول. الإلغاء بيغيّر حالته ويسجّل السبب، وبعدها تقدر تحذفه.</div>'
   +'<div class="field2"><label>سبب الإلغاء *</label><textarea class="ctl" id="v947reason" rows="2"></textarea><div class="err">السبب مطلوب</div></div>'
   +'</div><div class="mf"><button class="b g" id="v947vno" type="button">رجوع</button><button class="b d" id="v947vyes" type="button">تأكيد الإلغاء</button></div></div>';
  document.body.appendChild(ov);
  function close(){try{ov.remove()}catch(e){}}
  ov.querySelector('#v947vno').addEventListener('click',close);
  ov.addEventListener('click',function(e){ if(e.target===ov)close() });
  ov.querySelector('#v947vyes').addEventListener('click',function(){
   var ta=ov.querySelector('#v947reason');
   var reason=String((ta&&ta.value)||'').trim();
   if(reason.length<3){ if(ta)ta.closest('.field2').classList.add('bad'); return }
   close(); runVoid(d,row.id,label,reason);
  });
 }
 function runVoid(d,id,label,reason){
  var r=route();
  window.SB.rpc(d.voidRpc,{p_id:id,p_reason:reason}).then(function(res){
   var o=Array.isArray(res)?res[0]:(res||{});
   if(o&&o.ok===false){ say('مقدرناش نلغى '+(label||'السجل')+': '+String(o.message||o.reason||'مرفوض')); return }
   var st=String((o&&o.status)||'');
   say('اتلغى '+(d.lab)+(label?(' '+label):'')+(st?(' — الحالة: '+st):''));
   try{ window.openRoute(r) }catch(e){}
  },function(e){
   var t=errText(e); console.warn('[v947] void',e);
   say(isBus(t)?('مقدرناش نلغى '+(label||'السجل')+': '+t):('مقدرناش نلغى '+(label||'السجل')+'. جرّب تانى'));
  });
 }
 function run(d,id,label){
  var r=route();
  window.SB.rpc(d.rpc,{p_id:id}).then(function(){
   /* مش بنقول «اتحذف» غير بعد قراءة تانية ما تلاقيهوش */
   /* القراءة التانية بتدوّر على السجل بعينه (بحث بالاسم) — مش بترجع للصفحة الأولى بس */
   var rArgs=listArgs();
   rArgs.p_search=(label||rArgs.p_search||null);
   rArgs.p_page=1; rArgs.p_size=50;
   return window.SB.rpc(d.rpc.replace(/_delete$/,'_list'),rArgs).then(function(res){
    var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
    var still=false;
    for(var i=0;i<rows.length;i++){ if(rows[i]&&String(rows[i].id||'')===String(id)){ still=true; break } }
    if(still){ say('القاعدة رجّعت السجل لسه موجود — حدّث الشاشة وتأكد'); return }
    say('اتحذف '+(d.lab)+(label?(' '+label):''));
    try{ window.openRoute(r) }catch(e){}
   },function(){
    say('اتحذف '+(d.lab)+(label?(' '+label):''));
    try{ window.openRoute(r) }catch(e){}
   });
  },function(e){
   var t=errText(e); console.warn('[v947] del',e);
   if(isBus(t)){ say('مقدرناش نحذف '+(label||'السجل')+': '+t) }
   else { say('مقدرناش نحذف '+(label||'السجل')+'. جرّب تانى') }
  });
 }
 function listArgs(){
  var d=cfg(); var m=(window.__lp&&window.__lp[route()])||{};
  var a={p_search:(m.q||null),p_page:Number(m.page||1),p_size:Number(m.size||50)};
  try{ if(d&&d.list==='rpc_mfg_maint_list')a.p_kind='جدول' }catch(e){}
  return a;
 }

 function sweep(){ try{ paint() }catch(e){ console.warn('[v947] paint',e) } }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v947){
   var f=window.openRoute;
   window.openRoute=function(){ var ret=f.apply(this,arguments); setTimeout(sweep,500); setTimeout(sweep,1200); setTimeout(sweep,2200); return ret };
   try{ window.openRoute.__v947=1 }catch(e){}
  }
 }
 observe();
 /* v958: عدّاد النداءات الشغالة — مراقب الحفظ بيعتمد عليه */
 try{
  if(window.SB&&typeof window.SB.rpc==='function'&&!window.SB.rpc.__v958){
   var _r0=window.SB.rpc;
   var _w=function(){
    window.__v958inflight=Number(window.__v958inflight||0)+1;
    var p;
    try{ p=_r0.apply(this,arguments) }catch(e){ window.__v958inflight--; throw e }
    var dec=function(){ window.__v958inflight=Math.max(0,Number(window.__v958inflight||1)-1) };
    try{ if(p&&typeof p.then==='function'){ p.then(dec,dec) } else { dec() } }catch(e){ dec() }
    return p;
   };
   _w.__v958=1;
   window.SB.rpc=_w;
  }
 }catch(e){ console.warn('[v958] inflight',e) }
 /* v951: أى إعادة رسم للجدول تعيد حقن الأزرار — مراقب DOM مش مؤقّت */
 (function(){
  var t=null;
  function watch(){
   try{
    if(window.__v951obs)return;
    var mo=new MutationObserver(function(){ if(t)return; t=setTimeout(function(){ t=null; try{sweep()}catch(e){} },200) });
    mo.observe(document.body,{childList:true,subtree:true});
    window.__v951obs=mo;
   }catch(e){ console.warn('[v951] observe',e) }
  }
  watch(); setTimeout(watch,800);
 })();
 hook(); setTimeout(hook,0); setTimeout(hook,500); setTimeout(sweep,1800);
})();

;

/* v950: «أمر التشغيل الأصلي» فى أمر إعادة التصنيع — القايمة كانت فاضية، والصنف بيتحدد من الأمر نفسه */
(function(){
 if(window.__v950rw)return; window.__v950rw=1;
 function route(){try{return String(window.__v902cur||window.ROUTE||'')}catch(e){return ''}}
 function field(labelText){
  var fs=document.querySelectorAll('#screen .field2');
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label');
   var t=lb?String(lb.textContent||'').replace(/\\s+/g,' ').trim():'';
   if(t.indexOf(labelText)>=0)return fs[i];
  }
  return null;
 }
 function selOf(labelText){ var f=field(labelText); return f?f.querySelector('select'):null }
 function rowsOf(r){ if(Array.isArray(r))return r; return (r&&(r.rows||r.data))||[] }
 function fill(){
  if(route()!=='rework-new')return;
  var wo=selOf('أمر التشغيل الأصلي'); if(!wo)return;
  if(wo.getAttribute('data-v950done'))return;
  wo.setAttribute('data-v950done','1');
  try{
   window.SB.rpc('rpc_work_orders_list',{p_status:null,p_from:null,p_to:null,p_page:1,p_size:500}).then(function(res){
    var rows=rowsOf(res);
    var h='<option value="">اختر...</option>';
    for(var i=0;i<rows.length;i++){
     var o=rows[i]||{};
     var lab=[o.orderNo||o.number||o.code||'',o.productName||o.variantCode||''].filter(function(x){return x}).join(' · ');
     h+='<option value="'+String(o.id||'')+'">'+String(lab||o.id||'')+'</option>';
    }
    wo.innerHTML=h;
    if(rows.length<=0){
     var f=field('أمر التشغيل الأصلي');
     if(f){ var n=f.querySelector('[data-v950note]'); if(!n){ n=document.createElement('div'); n.setAttribute('data-v950note','1'); n.className='mut'; n.style.cssText='font-size:11.5px;margin-top:4px'; f.appendChild(n) } n.textContent='مفيش أوامر تشغيل مسجّلة — اعمل أمر تشغيل الأول.' }
    }
    /* الصنف: بيتحدد من الأمر نفسه (نفس variant الأمر) — مفيش اختيار حر يخالف الأمر */
    wo.addEventListener('change',function(){
     var id=String(wo.value||'');
     var v=null;
     for(var i=0;i<rows.length;i++){ if(String(rows[i].id||'')===id){ v=rows[i]; break } }
     var vs=selOf('الصنف'); if(!vs)return;
     if(v&&v.variantId){
      vs.innerHTML='<option value="'+esc(String(v.variantId))+'">'+esc(String(v.variantCode||''))+(v.productName?(' · '+esc(v.productName)):'')+'</option>';
      vs.value=String(v.variantId);
      vs.dispatchEvent(new Event('change',{bubbles:true}));
     }
    });
   },function(e){
    console.warn('[v950] work_orders_list',e);
    var f=field('أمر التشغيل الأصلي');
    if(f){ var n=document.createElement('div'); n.className='mut'; n.style.cssText='font-size:11.5px;margin-top:4px;color:#991b1b'; n.textContent='تعذّر تحميل أوامر التشغيل — جرّب تحديث الشاشة.'; f.appendChild(n) }
   });
  }catch(e){ console.warn('[v950] fill',e) }
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v950){
   var f=window.openRoute;
   window.openRoute=function(){ var ret=f.apply(this,arguments); setTimeout(fill,350); setTimeout(fill,900); return ret };
   try{window.openRoute.__v950=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400); setTimeout(fill,1600);
})();

;

/* v951: خانة «السائق» فى المركبة — القايمة كانت فاضية */
(function(){
 if(window.__v951drv)return; window.__v951drv=1;
 function route(){try{return String(window.__v902cur||window.ROUTE||'')}catch(e){return ''}}
 function field(txt){
  var fs=document.querySelectorAll('#screen .field2');
  for(var i=0;i<fs.length;i++){
   var lb=fs[i].querySelector('label');
   var t=lb?String(lb.textContent||'').replace(/\s+/g,' ').trim():'';
   if(t===txt||t.indexOf(txt)===0)return fs[i];
  }
  return null;
 }
 function rowsOf(r){ if(Array.isArray(r))return r; return (r&&(r.rows||r.data))||[] }
 function fill(){
  if(route()!=='vehicle-view')return;
  var f=field('السائق'); if(!f)return;
  var sel=f.querySelector('select'); if(!sel)return;
  if(sel.getAttribute('data-v951'))return;
  sel.setAttribute('data-v951','1');
  try{
   window.SB.rpc('rpc_vehicle_driver_candidates',{}).then(function(res){
    var rows=rowsOf(res);
    var cur=String((window.__veh&&window.__veh.defaultDriverId)||(window.__veh&&window.__veh.driverId)||'');
    var h='<option value="">بدون سائق</option>';
    for(var i=0;i<rows.length;i++){
     var o=rows[i]||{};
     var id=String(o.id||o.employee_id||o.employeeId||'');
     var nm=String(o.name||o.full_name||o.employee_name||o.code||id);
     if(!id)continue;
     h+='<option value="'+id+'"'+(cur&&cur===id?' selected':'')+'>'+nm+'</option>';
    }
    sel.innerHTML=h;
    if(!rows.length){
     var n=document.createElement('div'); n.className='mut'; n.style.cssText='font-size:11.5px;margin-top:4px';
     n.textContent='مفيش موظفين متاحين كسواقين — علّم الموظف كسواق الأول.';
     f.appendChild(n);
    }
    sel.addEventListener('change',function(){
     var id=String(sel.value||'');
     var ph=field('هاتف السائق'); var inp=ph?ph.querySelector('input'):null;
     if(!inp)return;
     var found=null;
     for(var i=0;i<rows.length;i++){ if(String(rows[i].id||rows[i].employee_id||'')===id){ found=rows[i]; break } }
     inp.value=found?String(found.phone||found.mobile||found.phone_number||''):'';
    });
   },function(e){
    console.warn('[v951] driver_candidates',e);
    var n=document.createElement('div'); n.className='mut'; n.style.cssText='font-size:11.5px;margin-top:4px;color:#991b1b';
    n.textContent='تعذّر تحميل قايمة السواقين — جرّب تحديث الشاشة.';
    f.appendChild(n);
   });
  }catch(e){ console.warn('[v951] fill',e) }
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v951){
   var f=window.openRoute;
   window.openRoute=function(){ var ret=f.apply(this,arguments); setTimeout(fill,350); setTimeout(fill,1000); return ret };
   try{window.openRoute.__v951=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400); setTimeout(fill,1500);
})();

;

/* v952: زرار «اعتماد» للميزانيات وخطط الإنتاج والتعيين — الحفظ بياخد الصف كامل + الحالة الجديدة */
(function(){
 if(window.__v952apr)return; window.__v952apr=1;
 var M={
  'budgets':{lab:'الميزانية',rpc:'rpc_fin_budget_save',list:'rpc_fin_budget_list',to:'معتمد',draft:'مسودة',
   map:function(r){return {p_id:r.id,p_code:r.code,p_company_id:r.companyId,p_fiscal_year:r.fiscalYear,p_budget_vs:r.budgetVs,
    p_project_id:r.projectId,p_cost_center_id:r.costCenterId,p_account_id:r.accountId,p_amount:r.amount,
    p_over_action_yearly:r.overActionYearly,p_over_action_monthly:r.overActionMonthly,p_status:'معتمد',p_notes:r.notes}}},
  'prod-plans':{lab:'خطة الإنتاج',rpc:'rpc_mfg_prod_plan_save',list:'rpc_mfg_prod_plan_list',to:'معتمدة',draft:'مسودة',
   map:function(r){return {p_id:r.id,p_code:r.code,p_name:r.name,p_period_start:r.periodStart,p_period_end:r.periodEnd,
    p_orders_count:r.ordersCount,p_status:'معتمدة',p_notes:r.notes}}},
  'onboarding':{lab:'سجل التعيين',rpc:'rpc_hr_onboarding_save',list:'rpc_hr_onboarding_list',to:'معتمد',draft:'مسودة',
   map:function(r){return {p_id:r.id,p_code:r.code,p_employee_id:r.employeeId,p_department_id:r.departmentId,
    p_job_title_id:r.jobTitleId,p_grade_id:r.gradeId,p_start_date:r.startDate,p_status:'معتمد',p_notes:r.notes}}}
 };
 var NEED={'budgets':['id','code','fiscalYear','budgetVs','amount'],'prod-plans':['id','code','name','periodStart','periodEnd'],'onboarding':['id','code','employeeId','startDate']};
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{ if(typeof window.toast==='function')window.toast(m) }catch(e){}}
 function route(){try{return String(window.__v902cur||window.ROUTE||'')}catch(e){return ''}}
 function rowsFor(d){ try{ return ((window.__v947rows||{})[d.list])||[] }catch(e){ return [] } }
 function idxOf(tr){ var tb=tr.parentNode,n=0; for(var i=0;i<tb.children.length;i++){ if(tb.children[i]===tr)return n; n++ } return -1 }
 function inject(){
  var d=M[route()]; if(!d)return;
  var tbs=[].slice.call(document.querySelectorAll('#screen table tbody')).filter(function(t){return t.querySelectorAll('tr').length>0});
  tbs.forEach(function(tb){
   var trs=tb.querySelectorAll('tr');
   for(var i=0;i<trs.length;i++){
    var tr=trs[i];
    if(tr.getAttribute('data-v952'))continue;
    tr.setAttribute('data-v952','1');
    var row=rowsFor(d)[idxOf(tr)]||{};
    var st=String(row.status||'');
    if(st!==d.draft)continue;
    var cells=tr.cells; if(!cells||!cells.length)continue;
    var b=document.createElement('button');
    b.type='button'; b.className='b p'; b.textContent='اعتماد';
    b.style.cssText='height:24px;font-size:10.5px;margin-inline-start:8px;padding:0 10px;white-space:nowrap';
    b.setAttribute('data-v952-ok','1');
    (function(btnEl,node,dd,rr){ btnEl.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); ask(node,dd,rr) }) })(b,tr,d,row);
    cells[cells.length-1].appendChild(b);
   }
  });
 }
 function ask(tr,d,row){
  var missing=(NEED[route()]||[]).filter(function(k){ return row[k]==null || row[k]==='' });
  if(missing.length){ say('مش قادر أقرا بيانات الصف كاملة ('+missing.join(' · ')+') — حدّث الشاشة وجرّب تانى'); return }
  var label=String(row.code||row.name||'');
  var ov=document.createElement('div'); ov.className='over';
  ov.innerHTML='<div class="modal"><header><b>اعتماد '+E(d.lab)+(label?(' '+E(label)):'')+'</b></header><div class="mb">'
   +'<div class="warn">بعد الاعتماد مش هتقدر تعدّل أو تحذف — بس تلغى. متأكد؟</div></div>'
   +'<div class="mf"><button class="b g" id="v952no" type="button">رجوع</button><button class="b p" id="v952yes" type="button">اعتماد</button></div></div>';
  document.body.appendChild(ov);
  function close(){try{ov.remove()}catch(e){}}
  ov.querySelector('#v952no').addEventListener('click',close);
  ov.addEventListener('click',function(e){ if(e.target===ov)close() });
  ov.querySelector('#v952yes').addEventListener('click',function(){
   close();
   var args=d.map(row);
   window.SB.rpc(d.rpc,args).then(function(res){
    var o=Array.isArray(res)?res[0]:(res||{});
    if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
    /* تأكيد بقراءة تانية: الحالة اتغيّرت فعلاً؟ */
    return window.SB.rpc(d.list,{p_search:(row.code||null),p_page:1,p_size:50}).then(function(r2){
     var rows=(Array.isArray(r2)?r2:((r2&&(r2.rows||r2.data))||[]));
     var hit=null;
     for(var i=0;i<rows.length;i++){ if(String(rows[i].id||'')===String(row.id)){ hit=rows[i]; break } }
     if(!hit){ say('اتعمل الاعتماد — السجل مش ظاهر فى القراءة التانية، حدّث الشاشة'); return }
     var now=String(hit.status||'');
     if(now!==d.to){ say('الحفظ رجع من غير خطأ، بس الحالة لسه «'+now+'» — راجع الشاشة'); }
     else { say('اتعتمد '+d.lab+' '+String(hit.code||label||'')+' — الحالة: '+now); }
     try{ window.openRoute(route()) }catch(e){}
    },function(){ say('اتعمل الاعتماد — مش قادر أتأكد بالقراءة، حدّث الشاشة') });
   },function(e){
    var t=(e&&(e.message||e.details||e.hint))||'مرفوض';
    say('مقدرناش نعتمد: '+String(t));
   });
  });
 }
 var t=null;
 try{
  var mo=new MutationObserver(function(){ if(t)return; t=setTimeout(function(){ t=null; try{inject()}catch(e){} },220) });
  mo.observe(document.body,{childList:true,subtree:true});
 }catch(e){}
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v952){
   var f=window.openRoute;
   window.openRoute=function(){ var ret=f.apply(this,arguments); setTimeout(inject,400); setTimeout(inject,1100); return ret };
   try{window.openRoute.__v952=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400); setTimeout(inject,1800);
})();

;

/* v954: فحص ذاتى — أى B.xxx( لازم تكون موجودة فى window.__b2، وإلا بنقولها فى الكونسول فوراً */
(function(){
 if(window.__v954audit)return; window.__v954audit=1;
 function run(){
  try{
   var B=window.__b2;
   if(!B||typeof B!=='object'){ setTimeout(run,800); return }
   var have={}; Object.keys(B).forEach(function(k){have[k]=1});
   var src='';
   var sc=document.getElementsByTagName('script');
   for(var i=0;i<sc.length;i++){ if(!sc[i].src) src+=sc[i].textContent||'' }
   var re=/\bB\.([A-Za-z_][A-Za-z0-9_]*)\s*\(/g,m,missing={};
   while((m=re.exec(src))){
    var n=m[1];
    var pre=src.slice(Math.max(0,m.index-90),m.index);
    if(/\/\/|\/\*/.test(pre)&&pre.lastIndexOf('*/')<pre.lastIndexOf('//')){ continue }  /* جوّه تعليق */
    if(pre.indexOf('/*')>pre.lastIndexOf('*/')){ continue }
    if(!have[n])missing[n]=1
   }
   var list=Object.keys(missing);
   window.__b2Missing=list;
   if(list.length){ console.warn('[v954] B.* مش مصدَّرة فى __b2: '+list.join(', ')) }
   else { console.log('[v954] فحص B.*: كله موجود') }
  }catch(e){ console.warn('[v954] audit',e) }
 }
 run();
})();

;

/* v948: زرار «جديد» للناقلين والمواقع — شاشتهم بتحرس من محرك القوايم المباشرة، فمفيش add فى الهيدر */
(function(){
 if(window.__v948add)return; window.__v948add=1;
 var W={'carriers':{lab:'ناقل جديد',to:'carrier-new'},'locations':{lab:'موقع جديد',to:'location-new'}};
 function route(){try{return String(window.__v902cur||window.ROUTE||'')}catch(e){return ''}}
 function add(){
  try{
   var r=route(); var w=W[r]; if(!w)return;
   var head=document.querySelector('#screen .phead'); if(!head)return;
   var acts=head.querySelector('.acts');
   if(!acts){acts=document.createElement('div');acts.className='acts';head.appendChild(acts)}
   var id='v948add_'+r;
   if(document.getElementById(id))return;
   var b=document.createElement('button');
   b.type='button'; b.className='b p'; b.id=id; b.textContent=w.lab;
   b.style.cssText='margin-inline-start:6px';
   b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); try{window.openRoute(w.to)}catch(e){console.warn('[v948] nav',e)} });
   acts.appendChild(b);
  }catch(e){console.warn('[v948] add',e)}
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v948){
   var f=window.openRoute;
   window.openRoute=function(){ var ret=f.apply(this,arguments); setTimeout(add,300); setTimeout(add,900); return ret };
   try{window.openRoute.__v948=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400); setTimeout(add,1500);
 /* v956: الزرار بيتحط بعد ما الشاشة ترسم — مراقب DOM بدل مؤقّت واحد */
 try{
  var _t9=null;
  var mo9=new MutationObserver(function(){ if(_t9)return; _t9=setTimeout(function(){ _t9=null; try{add()}catch(e){} },200) });
  mo9.observe(document.body,{childList:true,subtree:true});
 }catch(e){}
})();

;

/* v964: تحميلات المندوب السابقة — قايمة من rpc_driver_loads_list + إلغاء بسبب */
(function(){
 if(window.__v964dl)return; window.__v964dl=1;
 function E(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function say(m){try{ if(typeof window.toast==='function')window.toast(m); else console.log('[v964]',m) }catch(e){}}
 function errText(e){var p=[e&&e.message,e&&e.details,e&&e.hint].filter(function(x){return x&&String(x).trim()});return p.length?String(p[0]):'مرفوض'}
 function route(){try{return String(window.__v902cur||window.ROUTE||'')}catch(e){return ''}}
 function rowsOf(r){ if(Array.isArray(r))return r; return (r&&(r.rows||r.data))||[] }
 function d(v){ if(!v)return 'لم يُسجَّل'; var s=String(v).slice(0,10); return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:String(v) }
 function num(v){ if(v==null||v==='')return 'لم يُسجَّل'; var n=Number(v); return isFinite(n)?String(n):String(v) }

 var ST={'مسودة':'مسودة','معتمد':'معتمد','ملغي':'ملغي','ملغى':'ملغي','open':'مفتوح','draft':'مسودة','approved':'معتمد','posted':'معتمد','cancelled':'ملغي','canceled':'ملغي','voided':'ملغي','closed':'مقفل'};
 function stKey(s){ s=String(s||'').toLowerCase(); if(/approved|posted|معتمد/.test(s))return 'approved'; if(/cancel|void|ملغي|ملغى/.test(s))return 'cancelled'; if(/draft|مسودة/.test(s))return 'draft'; if(/open|مفتوح/.test(s))return 'open'; if(/clos/.test(s))return 'closed'; return s; }

 function listView(){
  var sc=document.getElementById('screen'); if(!sc)return;
  sc.innerHTML='<div class="phead"><div class="ptitle"><h2>تحميلات المندوبين</h2><small id="v964cnt">بيتم التحميل…</small></div>'
   +'<div class="acts"><button class="b g" type="button" id="v964back">رجوع</button><button class="b" type="button" id="v964ref">تحديث</button></div></div>'
   +'<div id="v964body"><div class="mut" style="padding:18px 0;text-align:center">بيتم تحميل التحميلات…</div></div>';
  var back=document.getElementById('v964back'); if(back)back.addEventListener('click',function(){ try{openRoute('driver-load')}catch(e){} });
  var ref=document.getElementById('v964ref'); if(ref)ref.addEventListener('click',function(){ load() });
  load();
 }

 function load(){
  var body=document.getElementById('v964body'); if(!body)return;
  window.SB.rpc('rpc_driver_loads_list',{p_search:null,p_rep_id:null,p_status:null,p_from:null,p_to:null,p_page:1,p_size:100}).then(function(res){
   var rows=rowsOf(res);
   var total=(res&&res.total!=null)?Number(res.total):rows.length;
   var cnt=document.getElementById('v964cnt'); if(cnt)cnt.textContent=(total?('عدد التحميلات: '+total):'');
   if(!rows.length){ body.innerHTML='<div class="card blank"><h3>مفيش تحميلات مسجّلة</h3><p class="mut">لما تعمل تحميل مندوب هيظهر هنا.</p></div>'; return }
   var h='<div class="tw"><table style="width:100%"><thead><tr><th>رقم التحميل</th><th>المندوب</th><th>المستودع</th><th>التاريخ</th><th>البنود</th><th>الكمية</th><th>الحالة</th><th></th></tr></thead><tbody>';
   for(var i=0;i<rows.length;i++){
    var r=rows[i]||{};
    var st=String(r.status||'');
    var _k=stKey(st);
    var can=(_k==='open'||_k==='draft');
    h+='<tr><td>'+E(r.loadNumber||r.id||'')+'</td><td>'+E(r.repName||'لم يُسجَّل')+'</td><td>'+E(r.warehouseName||'لم يُسجَّل')+'</td><td>'+E(d(r.loadDate))+'</td>'
     +'<td>'+E(num(r.itemsCount))+'</td><td>'+E(num(r.qtyLoaded))+'</td><td>'+E(ST[_k]||ST[st]||st||'لم يُسجَّل')+'</td>'
     +'<td>'+(can?('<button class="b d" type="button" data-v964cancel="'+E(r.id)+'" data-v964num="'+E(r.loadNumber||'')+'">إلغاء</button>'):'<span class="mut" style="font-size:11.5px">مش قابل للإلغاء</span>')+'</td></tr>';
   }
   body.innerHTML=h+'</tbody></table></div>';
  },function(e){
   var t=errText(e); console.warn('[v964] list',e);
   body.innerHTML='<div class="card blank"><h3>تعذّر تحميل التحميلات</h3><p class="mut">'+E(t)+'</p><button class="b g" type="button" id="v964retry">جرّب تانى</button></div>';
   var rt=document.getElementById('v964retry'); if(rt)rt.addEventListener('click',function(){ load() });
  });
 }

 function cancel(id,numTxt){
  var ov=document.createElement('div'); ov.className='over';
  ov.innerHTML='<div class="modal"><header><b>إلغاء تحميل '+E(numTxt||'')+'</b></header><div class="mb">'
   +'<div class="warn">الإلغاء بيرجّع العهدة — اكتب السبب.</div>'
   +'<div class="field2"><label>سبب الإلغاء *</label><textarea class="ctl" id="v964reason" rows="2"></textarea><div class="err">السبب مطلوب</div></div></div>'
   +'<div class="mf"><button class="b g" type="button" id="v964no">رجوع</button><button class="b d" type="button" id="v964yes">تأكيد الإلغاء</button></div></div>';
  document.body.appendChild(ov);
  function close(){try{ov.remove()}catch(e){}}
  ov.querySelector('#v964no').addEventListener('click',close);
  ov.addEventListener('click',function(e){ if(e.target===ov)close() });
  ov.querySelector('#v964yes').addEventListener('click',function(){
   var ta=ov.querySelector('#v964reason');
   var reason=String((ta&&ta.value)||'').trim();
   if(reason.length<3){ if(ta)ta.closest('.field2').classList.add('bad'); return }
   close();
   window.SB.rpc('rpc_rep_load_cancel',{p_load_id:id,p_reason:reason}).then(function(res){
    var o=Array.isArray(res)?res[0]:(res||{});
    if(o&&o.ok===false){ say('مقدرناش نلغى التحميل: '+String(o.message||o.reason||'مرفوض')); return }
    say('اتلغى التحميل '+(numTxt||''));
    load();
   },function(e){
    var t=errText(e); console.warn('[v964] cancel',e);
    say('مقدرناش نلغى التحميل: '+t);
   });
  });
 }

 document.addEventListener('click',function(e){
  try{
   var b=e.target&&e.target.closest?e.target.closest('[data-v964cancel]'):null;
   if(!b)return;
   e.preventDefault(); e.stopPropagation();
   cancel(b.getAttribute('data-v964cancel'), b.getAttribute('data-v964num'));
  }catch(_){}
 },true);

 function addBtn(){
  if(route()!=='driver-load')return;
  var head=document.querySelector('#screen .phead'); if(!head)return;
  var acts=head.querySelector('.acts'); if(!acts)return;
  if(document.getElementById('v964open'))return;
  var b=document.createElement('button');
  b.type='button'; b.className='b'; b.id='v964open'; b.textContent='التحميلات السابقة';
  b.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); listView() });
  acts.insertBefore(b,acts.firstChild);
 }
 var _o=window.openRoute;
 function hook(){
  if(typeof window.openRoute==='function'&&!window.openRoute.__v964){
   var f=window.openRoute;
   window.openRoute=function(){ var ret=f.apply(this,arguments); setTimeout(addBtn,400); setTimeout(addBtn,1100); return ret };
   try{window.openRoute.__v964=1}catch(e){}
  }
 }
 hook(); setTimeout(hook,0); setTimeout(hook,400); setTimeout(addBtn,1600);
})();
