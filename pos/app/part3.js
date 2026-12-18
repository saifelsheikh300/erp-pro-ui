/* ===== النوافذ ===== */
function modal(title,body,foot=''){
 $('#modal').innerHTML=`<div class="over"><div class="modal" role="dialog" aria-modal="true" aria-label="${title}"><div class="mh"><h3>${title}</h3><button class="x" data-close aria-label="إغلاق">${icon('x')}</button></div><div class="mb">${body}</div>${foot?`<div class="mf">${foot}</div>`:''}</div></div>`;
}
const closeModal=()=>{if(!busy)$('#modal').innerHTML=''};
function newCustomer(){
 modal('عميل جديد',`<input class="ctl" id="ncName" placeholder="اسم العميل" value="${esc($('#cust').value)}"><input class="ctl" id="ncPhone" placeholder="رقم الموبايل (اختياري)" inputmode="tel">`,'<button class="b p" id="ncSave">حفظ</button><button class="b" data-close>إلغاء</button>');
 $('#ncName').focus();
 $('#ncSave').onclick=async()=>{const name=$('#ncName').value.trim();if(!name)return toast('اكتب اسم العميل',1);try{CUST=await API.addCustomer({name,phone:$('#ncPhone').value.trim()});customers.push(CUST);$('#cust').value=CUST.name;closeModal();toast('تم إضافة العميل')}catch(e){toast(e.message||'تعذر إضافة العميل',1)}};
}

/* ===== الدفع / الاسترجاع ===== */
let PAY;
function openPay(){
 const base=totals().total;
 PAY={disc:0,type:'pct',rows:[{m:'نقدي',v:String(base)}],active:0,fresh:true};
 modal(RET?'استرجاع':'الدفع',`
 ${RET?'':`<label class="kv"><span>رقم الموبايل (اختياري)</span></label><input class="ctl" id="phone" inputmode="tel" placeholder="10xxxxxxxx +20" value="${esc(CUST?.phone||'')}">`}
 <div class="sum ${RET?'w':''}"><span>${RET?'المبلغ المسترجع':'المجموع الإجمالي'}</span><b>${money(base)}</b></div>
 ${RET?'':`<div class="kv" style="align-items:center"><span>خصم الفاتورة</span><span style="display:flex;gap:6px"><select class="ctl" id="dtype" style="width:120px"><option value="pct">نسبة مئوية</option><option value="amt">مبلغ</option></select><input class="ctl" id="dval" style="width:90px" value="0" inputmode="decimal" aria-label="قيمة الخصم"></span></div><div class="kv" id="after" hidden></div>`}
 <div id="rows" style="display:grid;gap:8px"></div><button class="link" id="addRow">+ إضافة طريقة دفع</button>
 <div class="keys">${['7','8','9','4','5','6','1','2','3','0','.','⌫'].map(k=>`<button data-key="${k}">${k}</button>`).join('')}</div><div id="paid"></div>`,
 `<button class="b ${RET?'w':'p'}" id="confirm">${RET?'تأكيد الاسترجاع':'إتمام الدفع'}</button><button class="b" data-close>إلغاء</button>`);
 drawRows();
}
function due(){const t=totals().total,d=PAY.type==='pct'?t*Math.min(100,PAY.disc)/100:Math.min(t,PAY.disc);return r2(t-d)}
const paidSum=()=>r2(PAY.rows.reduce((s,r)=>s+(Number(r.v)||0),0));
function drawRows(){
 $('#rows').innerHTML=PAY.rows.map((r,i)=>`<div class="pr"><select data-method="${i}" aria-label="طريقة الدفع">${['نقدي','بطاقة','تحويل'].map(m=>`<option ${m===r.m?'selected':''}>${m}</option>`).join('')}</select><input class="ctl ${i===PAY.active?'act':''}" data-amt="${i}" value="${r.v}" inputmode="decimal" aria-label="المبلغ"><button class="link" data-full="${i}">المبلغ كاملاً</button>${PAY.rows.length>1?`<button class="x" data-delrow="${i}" aria-label="حذف">${icon('x',12)}</button>`:'<span></span>'}</div>`).join('');
 drawPaid();
}
function drawPaid(){
 const d=due(),diff=r2(paidSum()-d),a=$('#after');
 if(a){a.hidden=!PAY.disc;a.innerHTML=`<span>الإجمالي بعد الخصم</span><b>${money(d)}</b>`}
 $('#paid').innerHTML=`<div class="kv ${diff<0?'bad':'ok'}"><span>المبلغ المدفوع</span><b>${money(paidSum())}</b></div>${diff?`<div class="kv ${diff<0?'bad':'ok'}"><span>${diff<0?'المتبقي':'الباقي للعميل'}</span><b>${money(Math.abs(diff))}</b></div>`:''}`;
}
const fillFull=i=>{PAY.rows[i].v=String(Math.max(0,r2(due()-paidSum()+(Number(PAY.rows[i].v)||0))));drawRows()};
async function confirmPay(){
 if(busy)return;
 const d=due(),sum=paidSum(),change=r2(sum-d),cash=r2(PAY.rows.filter(r=>r.m==='نقدي').reduce((s,r)=>s+(Number(r.v)||0),0));
 if(change<0)return toast('المبلغ المدفوع أقل من المطلوب',1);
 if(change>cash||(RET&&change))return toast(RET?'المبلغ المسترد يجب أن يساوي قيمة المرتجع':'الزيادة مسموحة في النقدي فقط',1);
 let left=change;const paid=PAY.rows.map(r=>{let a=Number(r.v)||0;if(r.m==='نقدي'&&left){const c=Math.min(a,left);a=r2(a-c);left=r2(left-c)}return[r.m,a]}).filter(x=>x[1]);
 busy=true;const btn=$('#confirm');btn.disabled=true;btn.textContent='جاري الحفظ...';
 try{
  const t=totals(),items=CART.filter(l=>l.qty>0).map(l=>({...l}));   // الأصناف بكمية صفر لا تُرسل
  const data={customer:RET?RET.customer:(CUST?.name||'عميل نقدي'),phone:$('#phone')?.value||'',items,sub:t.sub,discount:r2(t.sub+t.tax-d),tax:t.tax,total:d,paid,change,session:true};
  const inv=RET?await API.createReturn({...data,against:RET.no}):await API.createInvoice(data);
  busy=false;reset();receipt(inv);
 }catch(e){busy=false;btn.disabled=false;btn.textContent='إعادة المحاولة';toast((e&&e.message)||'تعذر الحفظ، حاول مرة أخرى',1)}
}
function barcode(s){let x=0,h='';for(const c of s+s){const n=c.charCodeAt(0);for(const w of[1+n%3,1+(n>>2)%2]){h+=`<rect x="${x}" width="${w}" height="40"/>`;x+=w+1+n%2}}return `<svg class="bars" viewBox="0 0 ${x} 40" preserveAspectRatio="none" width="86%">${h}</svg>`}
function receipt(v){
 const ret=v.total<0,sg=ret?-1:1,n=v.items.reduce((s,l)=>s+l.qty,0);
 modal(ret?'تم الاسترجاع':'تمت العملية',`<div class="rc"><h3>${CONFIG.company}</h3><b>${ret?'إيصال مرتجع':'إيصال المبيعات'}</b><div style="color:var(--mut);line-height:1.8">رقم الإيصال: <bdi>${v.no}</bdi><br>${when(v.date)}<br>العميل: ${esc(v.customer)}</div>
 <table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>المبلغ</th></tr>${v.items.map(l=>`<tr><td>${esc(l.name)}${l.disc?` <small>(خصم ${discText(l)})</small>`:''}</td><td>${l.qty}</td><td>${money(l.price)}</td><td>${money(sg*lineTotal(l))}</td></tr>`).join('')}</table>
 <b>${n} قطعة</b><div class="kv"><span>المجموع الفرعي</span><span>${money(sg*(v.sub??Math.abs(v.total)))}</span></div>${v.discount?`<div class="kv"><span>الخصم</span><span>${money(v.discount)}</span></div>`:''}${v.tax?`<div class="kv"><span>الضريبة</span><span>${money(sg*v.tax)}</span></div>`:''}<div class="kv" style="font-size:15px"><b>المجموع الإجمالي</b><b>${money(v.total)}</b></div>
 ${v.paid.map(([m,a])=>`<div class="kv"><span>${m}</span><span>${money(a)}</span></div>`).join('')}${v.change?`<div class="kv"><span>الباقي للعميل</span><span>${money(v.change)}</span></div>`:''}<p style="color:var(--mut);margin-top:10px">شكراً لتسوقكم معنا!</p>${barcode(v.no)}<div><bdi>${v.no}</bdi></div></div>`,
 `<button class="b p" data-print>${icon('receipt')}طباعة الفاتورة</button><button class="b" data-print>طباعة الإيصال</button><button class="b" data-close>+ بيع جديد</button>`);
}

/* ===== المرتجع ===== */
async function openReturn(){
 let list;try{list=await API.getReturnable()}catch(e){return toast(e.message||'تعذر تحميل الفواتير',1)}
 modal('اختر فاتورة للإرجاع',`<input class="ctl" id="invq" placeholder="رقم الفاتورة أو العميل..."><div id="invs" style="display:grid;gap:8px"></div>`,'<button class="b" data-close>إلغاء</button>');
 const draw=()=>{const q=$('#invq').value.trim().toLowerCase();$('#invs').innerHTML=list.filter(v=>!q||(v.no+v.customer).toLowerCase().includes(q)).map(v=>`<button class="inv" data-pick="${v.no}"><span><bdi><b>${v.no}</b></bdi><small>${esc(v.customer)}</small></span><b>${money(v.total)}</b></button>`).join('')||'<div class="empty">لا توجد فواتير</div>'};
 $('#invq').oninput=draw;draw();
 $('#invs').onclick=async e=>{const b=e.target.closest('[data-pick]');if(!b)return;const v=list.find(x=>x.no===b.dataset.pick);
  try{v.items=await API.getReturnLines(v)}catch(err){return toast(err.message||'تعذر تحميل سطور الفاتورة',1)}
  RET=v;CART=v.items.map((l,line)=>{const max=l.qty-(l.returned||0);return{id:l.id,name:l.name,price:l.price,disc:0,line,qty:max,max}}).filter(l=>l.max>0);
  if(!CART.length){RET=null;return toast('الفاتورة دي اترجّعت بالكامل',1)}
  CUST=null;$('#cust').value=v.customer;closeModal();drawCart();toast('تم تحميل المرتجع، عدّل الكميات ثم أكد الاسترجاع')};
}

/* ===== إغلاق الوردية ===== */
function showPos(){$('#close').hidden=true;$('#pos').hidden=false;$('#bar').hidden=false;$('#crumb').textContent='شاشة البيع'}
async function closeShift(){
 if(CART.length||DB.held.length)return toast('أنهِ السلة والطلبات المعلقة قبل إغلاق الوردية',1);
 const rows=await API.getShiftSummary();
 $('#pos').hidden=true;$('#bar').hidden=true;$('#close').hidden=false;$('#crumb').textContent='إغلاق الوردية';
 const f=(l,v)=>`<label>${l}<input class="ctl" readonly value="${v}"></label>`;
 $('#close').innerHTML=`<div style="display:flex;gap:9px;align-items:center;margin-bottom:14px"><button class="b sq" id="backPos" aria-label="رجوع">${icon('arrow-right')}</button><h2 style="margin-inline-end:auto">قيد إقفال نقطة بيع جديد</h2><button class="b p" id="saveClose">${icon('save')}حفظ</button></div>
 <div class="card"><h4>عام</h4><div class="f3">${f('قيد الافتتاح','POS-OPE-2026-00003')}${f('ملف نقطة البيع',CONFIG.profile)}${f('أمين الصندوق',CONFIG.cashier)}${f('بداية الفترة',when(DB.openedAt))}${f('نهاية الفترة',when(new Date()))}${f('عدد الفواتير',DB.invoices.filter(i=>i.session).length)}</div></div>
 <div class="card"><h4>تسوية المدفوعات</h4><div class="tw"><table><tr><th>طريقة الدفع</th><th>المبلغ الافتتاحي</th><th>المتوقع</th><th>الإغلاق (الفعلي)</th><th>الفرق</th></tr>${rows.map((r,i)=>`<tr><td>${r.method}</td><td>${money(r.opening)}</td><td>${money(r.expected)}</td><td><input class="ctl" data-count="${i}" data-exp="${r.expected}" data-m="${r.method}" inputmode="decimal" style="width:130px" aria-label="الإغلاق ${r.method}"></td><td data-diff="${i}">—</td></tr>`).join('')}</table></div></div>`;
 $('#backPos').onclick=showPos;
 $('#saveClose').onclick=async()=>{const inputs=[...document.querySelectorAll('[data-count]')];
  if(inputs.some(x=>x.value===''||isNaN(x.value)))return toast('أدخل مبلغ الإغلاق لكل طريقة دفع',1);
  await API.closeShift(inputs.map(x=>({method:x.dataset.m,counted:+x.value,expected:+x.dataset.exp})));$('#saveClose').disabled=true;inputs.forEach(x=>x.readOnly=true);toast('تم إغلاق الوردية')};
}

