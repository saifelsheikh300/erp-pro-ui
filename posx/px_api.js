/* ======================= التشغيل الحقيقي: ربط شاشة البيع بقاعدة ERP Pro ======================= */
const PX={shift:null,terminal:null,settings:{},me:null,methods:[],loaded:false,idem:null,lastSale:null,held:[]};
const PX_UID=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():('k'+Date.now()+'-'+Math.random().toString(16).slice(2));
function pxRows(r){ if(Array.isArray(r))return r; if(r&&Array.isArray(r.rows))return r.rows; if(r&&Array.isArray(r.data))return r.data; return []; }
function pxErr(e){ let m=''; try{ m=(e&&(e.message||e.details||e.hint))||String(e||''); }catch(_){m=''} m=String(m).trim();
  if(!m||m==='{}'||m==='undefined')m='حصل خطأ، جرّب تاني'; return m; }
function PMNAMES(){ return PX.methods.length?PX.methods.map(m=>m.name):['كاش']; }
function CASHNAME(){ const c=PX.methods.find(m=>String(m.kind||'')==='نقدى')||PX.methods.find(m=>m.name==='كاش')||PX.methods[0]; return c?c.name:'كاش'; }

async function pxLoadShift(){ try{ const s=await SB.rpc('rpc_shift_current',{}); PX.shift=(s&&s.open)?s:null; }catch(e){ PX.shift=null; } return PX.shift; }
async function pxLoadCore(){
  if(PX.loaded)return;
  try{ PX.settings=(await SB.rpc('rpc_pos_settings',{}))||{}; }catch(e){ PX.settings={}; }
  try{ const t=pxRows(await SB.rpc('rpc_pos_terminals_list',{p_active:true,p_page:1,p_size:20})); PX.terminal=t[0]||null; }catch(e){ PX.terminal=null; }
  try{ PX.methods=pxRows(await SB.rpc('rpc_payment_methods_list',{p_include_inactive:false})); }catch(e){ PX.methods=[]; }
  try{ const me=await SB.rpc('rpc_me',{}); PX.me=me||null; }catch(e){ PX.me=null; }
  if(PX.terminal&&PX.terminal.name)CONFIG.profile=PX.terminal.name;
  const sess=(SB.session&&SB.session())||{}; const em=(sess.user&&sess.user.email)||'';
  CONFIG.cashier=(PX.me&&(PX.me.fullName||PX.me.full_name||PX.me.username))||(em?em.split('@')[0]:'');
  try{ const co=await SB.rpc('rpc_company_get',{}); const nm=(co&&(co.name||(co.company&&co.company.name)))||''; if(nm)CONFIG.company=nm; }catch(e){}
  if(!CONFIG.company)CONFIG.company=CONFIG.profile||'ERP Pro';
  PX.loaded=true;
}

/* ---- منتجات ---- */
API.getProducts=async function(){
  await pxLoadCore();
  let out=[],page=1,wh=(PX.settings&&PX.settings.defaultWarehouseId)||null,term=PX.terminal?PX.terminal.id:null;
  for(;page<=5;page++){
    const r=await SB.rpc('rpc_pos_products_list',{p_page:page,p_size:200,p_warehouse_id:wh||null,p_terminal_id:term});
    const rows=pxRows(r); out=out.concat(rows);
    if(rows.length<200)break;
  }
  const seen=new Set();
  return out.filter(x=>x&&x.variantCode).filter(x=>{ if(seen.has(x.variantCode))return false; seen.add(x.variantCode); return true; })
    .map(x=>({id:String(x.variantCode),name:String(x.name||'')+(x.label?(' - '+x.label):''),
              price:Number(x.price)||0,
              stock:(x.availableQty==null&&x.quantity==null)?null:Number(x.availableQty!=null?x.availableQty:x.quantity),
              cat:String(x.categoryName||'أخرى'),barcode:String(x.barcode||''),uom:x.uom||null}));
};
/* ---- عملاء ---- */
API.getCustomers=async function(){
  await pxLoadCore();
  const r=await SB.rpc('rpc_customers_list',{p_page:1,p_size:300});
  return [{name:'عميل نقدي',phone:''}].concat(pxRows(r).map(x=>({id:String(x.id),name:String(x.name||''),phone:String(x.phone||'')})));
};
API.addCustomer=async function(c){
  await SB.rpc('rpc_add_customer',{p_name:c.name,p_phone:c.phone||null,p_address:null,p_credit_limit:null,
    p_price_list_id:null,p_email:null,p_group_id:null,p_territory_id:null});
  const r=pxRows(await SB.rpc('rpc_customers_list',{p_search:c.name,p_page:1,p_size:20}));
  const f=r.find(x=>String(x.name)===String(c.name)&&(!c.phone||String(x.phone||'')===String(c.phone)))||r.find(x=>String(x.name)===String(c.name));
  if(f)return {id:String(f.id),name:String(f.name||''),phone:String(f.phone||'')};
  return c;
};
/* ---- بيع ---- */
API.createInvoice=async function(d){
  const sh=await pxLoadShift();
  if(!sh)throw new Error('مفيش وردية مفتوحة على نقطة البيع، افتح وردية الأول');
  const used=[...new Set(d.paid.filter(x=>Number(x[1])>0).map(x=>x[0]))];
  if(used.length>1)throw new Error('الدفع المقسّم مش متاح على النظام ده لسه — اختار طريقة دفع واحدة');
  const mname=used[0]||CASHNAME();
  const pm=PX.methods.find(x=>String(x.name)===String(mname));
  if(!pm)throw new Error('طريقة الدفع «'+mname+'» مش معروفة على النظام');
  /* السعر مابيتشالش غير لو الكاشير غيّره بنفسه — غير كده السيرفر هو اللى يسعّر (قائمة أسعار + شرائح كمية + عروض) */
  const items=d.items.filter(l=>l.qty>0).map(l=>{ const o={variant_code:l.id,qty:l.qty};
    if(l.manual===true&&l.price!=null)o.price=Number(l.price);
    const ld=lineDisc(l); if(ld>0)o.discount=r2(ld); return o; });
  if(!items.length)throw new Error('السلة فاضية');
  const t=totals();
  const docDisc=Math.max(0,r2(t.lines-d.total));
  if(!PX.idem)PX.idem=PX_UID();
  const params={p_items:items,p_payment_method:String(pm.name),p_payment_method_id:pm.id,p_discount:docDisc,
    p_warehouse_id:(PX.settings&&PX.settings.defaultWarehouseId)||(PX.terminal&&PX.terminal.warehouseId)||null,
    p_idempotency_key:PX.idem};
  if(CUST&&CUST.id)params.p_customer_id=CUST.id;
  else params.p_customer_name=(CUST&&CUST.name)||'عميل نقدي';
  if(d.phone)params.p_customer_phone=d.phone;
  let o;
  try{ o=await SB.rpc('rpc_pos_sale',params); }
  catch(e){ PX.idem=null; throw e; }
  PX.idem=null;
  o=Array.isArray(o)?o[0]:(o||{});
  const srvTotal=(o.total!=null?Number(o.total):d.total);
  /* المدفوع لازم يتبع إجمالي السيرفر (اللي فيه الضريبة) — مش تقدير الشاشة */
  const paidRows=(d.paid||[]).map(x=>[x[0],Number(x[1])]);
  const paidSum=paidRows.reduce((s,x)=>s+Number(x[1]||0),0);
  const adjPaid=(Math.abs(paidSum-Number(d.total||0))<0.01 && paidRows.length===1)?[[paidRows[0][0],srvTotal]]:paidRows;
  const srvTax=(o.totalTax!=null?Number(o.totalTax):null);
  const calcTax=Math.max(0,r2(srvTotal-(Number(d.sub||0)-Number(d.discount||0))));
  const inv={no:String(o.invoiceNumber||o.saleNumber||'—'),saleId:o.saleId,saleNumber:o.saleNumber,
    invoiceNumber:o.invoiceNumber,date:new Date(),customer:d.customer,items:d.items,
    sub:d.sub,discount:d.discount,tax:(srvTax!=null?srvTax:calcTax),total:srvTotal,
    paid:adjPaid,change:Math.max(0,r2(paidSum-srvTotal)),session:true,shiftNo:o.shiftNo,currency:o.currency,
    printReceipt:o.printReceipt};
  if(Math.abs(srvTotal-Number(d.total||0))>0.01){ inv.serverTotal=true; inv.localTotal=Number(d.total||0); }
  DB.invoices.unshift(inv);
  PX.lastSale=inv;
  products.forEach(p=>{const l=d.items.find(x=>x.id===p.id); if(l&&p.stock!=null)p.stock-=l.qty;});
  return inv;
};
/* ---- مرتجعات ---- */
API.getReturnable=async function(){
  const r=pxRows(await SB.rpc('rpc_sales_list',{p_page:1,p_size:50}));
  return r.filter(x=>String(x.doc_status||'')!=='voided'&&x.voided!==true)
    .map(x=>({id:String(x.id),no:String(x.sale_number||x.invoice_number||''),customer:String(x.customer_name||'عميل نقدي'),
              total:Number(x.total)||0,date:x.sale_date,items:null,invoiceId:x.invoice_id||null}));
};
API.getReturnLines=async function(saleId){
  return pxRows(await SB.rpc('rpc_sale_returnable',{p_sale_id:saleId}))
    .map(x=>({id:String(x.variant_code),name:String(x.name||''),price:Number(x.net_unit_price)||0,
              qty:Number(x.qty)||0,returned:Number(x.returned_qty)||0,returnable:Number(x.returnable_qty)||0,uom:x.uom||null}));
};
API.createReturn=async function(d){
  const sh=await pxLoadShift();
  if(!sh)throw new Error('مفيش وردية مفتوحة على نقطة البيع، افتح وردية الأول');
  const src=RET;
  const items=d.items.filter(l=>l.qty>0).map(l=>({variant_code:l.id,qty:l.qty}));
  if(!items.length)throw new Error('مفيش كميات للإرجاع');
  const full=CART.every(l=>l.qty>=l.max);
  if(!PX.idem)PX.idem=PX_UID();
  let o;
  try{ o=await SB.rpc('rpc_record_return',{p_sale_id:src.id,p_items:items,p_is_full:full,
      p_treasury_account_id:sh.treasuryAccountId||null,p_notes:'مرتجع من شاشة نقطة البيع',
      p_reason:'مرتجع من شاشة نقطة البيع',p_idempotency_key:PX.idem}); }
  catch(e){ PX.idem=null; throw e; }
  PX.idem=null;
  o=Array.isArray(o)?o[0]:(o||{});
  const credit=Number(o.credit!=null?o.credit:Math.abs(d.total))||0;
  const inv={no:String(o.ref||o.returnId||'مرتجع'),date:new Date(),customer:d.customer,items:d.items,
    sub:credit,discount:0,tax:0,total:-credit,paid:d.paid.map(([m,a])=>[m,-a]),change:0,session:true,
    saleStatus:o.saleStatus,net:o.net,taxAmt:o.tax,cogs:o.cogs_reversed};
  DB.invoices.unshift(inv);
  products.forEach(p=>{const l=d.items.find(x=>x.id===p.id); if(l&&p.stock!=null)p.stock+=l.qty;});
  return inv;
};
/* ---- معلّقة (على القاعدة) ---- */
API.holdOrder=async function(o){
  const r=await SB.rpc('rpc_pos_hold_save',{p_lines:o.cart.map(l=>({variant_code:l.id,qty:l.qty,price:l.price,
      discount:lineDisc(l),dtype:l.dtype,name:l.name,uom:l.uom||null})),
    p_customer_id:(o.cust&&o.cust.id)||null,p_customer_name:(o.cust&&o.cust.name)||null,
    p_customer_phone:(o.cust&&o.cust.phone)||null,p_discount:Math.max(0,r2((o.total||0)-(o.total||0))),
    p_total:Number(o.total)||0,p_label:null});
  return r;
};
API.resumeOrder=async function(i){
  const h=DB.held[+i]; if(!h)throw new Error('الطلب المعلق مش موجود');
  const o=await SB.rpc('rpc_pos_hold_resume',{p_id:h.id});
  const cart=(o.lines||[]).map(l=>({id:String(l.variant_code),name:String(l.name||''),price:Number(l.price)||0,
    qty:Number(l.qty)||1,disc:Number(l.discount)||0,dtype:l.dtype||'pct',uom:l.uom||null}));
  const cust=o.customerId?{id:String(o.customerId),name:String(o.customerName||''),phone:String(o.customerPhone||'')}
                         :(o.customerName?{name:String(o.customerName),phone:String(o.customerPhone||'')}:null);
  return {cart:cart,cust:cust};
};
API.discardHeld=async function(i){
  const h=DB.held[+i]; if(!h)throw new Error('الطلب المعلق مش موجود');
  return SB.rpc('rpc_pos_hold_discard',{p_id:h.id});
};
API.getHeld=async function(){
  const r=await SB.rpc('rpc_pos_held_list',{p_terminal_id:PX.terminal?PX.terminal.id:null});
  return pxRows(r);
};
/* ---- قفل الشاشة: إعادة تحقق حقيقية بكلمة سر المستخدم ---- */
API.unlock=async function(password){
  const sess=(SB.session&&SB.session())||{};
  const em=(sess.user&&sess.user.email)||'';
  if(!em||!password)return false;
  try{
    const cfg=(SB.cfg||{});
    const r=await fetch(String(cfg.url)+'/auth/v1/token?grant_type=password',{method:'POST',
      headers:{'apikey':String(cfg.key),'Content-Type':'application/json'},
      body:JSON.stringify({email:em,password:password})});
    return !!(r&&r.ok);
  }catch(e){ return false; }
};
/* ---- وردية ---- */
API.getShiftSummary=async function(){
  const s=await pxLoadShift();
  if(!s)return [];
  return [{method:'نقدي',opening:Number(s.openingBalance)||0,
    expected:Number(s.expectedCashPosOnly!=null?s.expectedCashPosOnly:s.expectedCash)||0,
    invoices:Number(s.invoicesCount)||0}];
};
API.closeShift=async function(rows){
  const s=await pxLoadShift();
  if(!s)throw new Error('مفيش وردية مفتوحة');
  const cash=rows.find(x=>x.method==='نقدي')||rows[0];
  const r=await SB.rpc('rpc_shift_close',{p_shift_id:s.id,p_closing_balance:Number(cash?cash.counted:0),
    p_notes:'إقفال من شاشة البيع'});
  PX.shift=null;
  return r;
};
API.openShift=async function(opening){
  await pxLoadCore();
  const term=PX.terminal?PX.terminal.id:null;
  if(!term)throw new Error('مفيش جهاز نقطة بيع مسجّل');
  const tre=(PX.settings&&PX.settings.defaultTreasuryId)||(PX.terminal&&PX.terminal.treasuryAccountId)||null;
  const r=await SB.rpc('rpc_pos_session_open',{p_terminal_id:term,p_opening_balance:Number(opening)||0,
    p_treasury_account_id:tre,p_notes:'فتح وردية من شاشة البيع'});
  PX.shift=null;
  return r;
};

/* ---- قفل: نفس التصميم، لكن التحقق حقيقي ---- */
lock=function(){
  closeModal();const app=document.querySelector('#pxroot .app');if(app)app.inert=true;
  const d=document.createElement('div');d.className='lock';
  d.innerHTML=`<form>${icon('shield',34)}<b>شاشة البيع مقفلة للاستراحة</b><span>${esc(CONFIG.cashier||'')}</span><span style="color:var(--mut)">أدخل كلمة مرور حسابك لاستئناف ورديتك.</span><input class="ctl" type="password" placeholder="كلمة المرور" aria-label="كلمة المرور"><button class="b p" type="submit">استئناف البيع</button><div class="mut" id="px-lockerr" style="font-size:11px;color:var(--red);min-height:14px"></div></form>`;
  document.body.append(d);d.querySelector('input').focus();
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();
    const inp=d.querySelector('input'),err=d.querySelector('#px-lockerr'),btn=d.querySelector('button');
    btn.disabled=true;err.textContent='';
    const ok=await API.unlock(inp.value);
    btn.disabled=false;
    if(ok){d.remove();if(app)app.inert=false}
    else{err.textContent='كلمة المرور غلط — الشاشة هتفضل مقفولة';inp.value='';inp.focus()}
  };
};

/* ---- تعليق الطلب ---- */
hold=async function(){
  if(!CART.length||RET)return;
  if(busy)return;busy=true;
  try{
    await API.holdOrder({cart:CART.map(l=>({...l})),cust:CUST,total:totals().total});
    reset();await pxRefreshHeld();
    toast('اتعلّق الطلب على السيرفر');
  }catch(e){ toast('مش قادر أعلّق الطلب: '+pxErr(e),1); }
  finally{ busy=false; }
};
async function pxRefreshHeld(){
  try{ DB.held=await API.getHeld(); }catch(e){ DB.held=[]; }
  if(document.getElementById('px-root'))drawCart();
}

/* ---- إغلاق الوردية: صف كاش واحد + عدد الفواتير ---- */
closeShift=async function(){
  if(CART.length||DB.held.length)return toast('أنهِ السلة والطلبات المعلقة قبل إغلاق الوردية',1);
  let rows=[];
  try{ rows=await API.getShiftSummary(); }catch(e){ return toast('مش قادر أقرأ حالة الوردية: '+pxErr(e),1); }
  if(!rows.length)return toast('مفيش وردية مفتوحة عشان تتقفل',1);
  $('#px-pos').hidden=true;$('#px-bar').hidden=true;$('#px-close').hidden=false;$('#px-crumb').textContent='إغلاق الوردية';
  const r0=rows[0];
  const f=(l,v)=>`<label>${l}<input class="ctl" readonly value="${v}"></label>`;
  $('#px-close').innerHTML=`<div style="display:flex;gap:9px;align-items:center;margin-bottom:14px"><button class="b sq" id="px-backPos" aria-label="رجوع">${icon('arrow-right')}</button><h2 style="margin-inline-end:auto">إقفال الوردية</h2><button class="b p" id="px-saveClose">${icon('save')}حفظ</button></div>
  <div class="card"><h4>عام</h4><div class="f3">${f('رقم الوردية',PX.shift?String(PX.shift.shiftNo||''):'')}${f('ملف نقطة البيع',CONFIG.profile||'')}${f('أمين الصندوق',CONFIG.cashier||'')}${f('الخزينة',PX.shift?String(PX.shift.treasuryName||''):'')}${f('عدد الفواتير',String(r0.invoices||0))}${f('المتوقع من الدفتر',money(r0.expected))}</div></div>
  <div class="card"><h4>تسوية النقدية</h4><div class="tw"><table><tr><th>طريقة الدفع</th><th>المبلغ الافتتاحي</th><th>المتوقع</th><th>الإغلاق (الفعلي)</th><th>الفرق</th></tr>
  <tr><td>نقدي</td><td>${money(r0.opening)}</td><td>${money(r0.expected)}</td><td><input class="ctl" id="px-counted" data-exp="${r0.expected}" inputmode="decimal" style="width:130px" aria-label="الإغلاق نقدي"></td><td id="px-diff">—</td></tr></table></div>
  <div class="mut" style="margin-top:8px;font-size:11px">النظام بيسجّل النقدية بس للوردية. الفرق بيتحسب على السيرفر عند الحفظ.</div></div>`;
  $('#px-backPos').onclick=showPos;
  const cnt=$('#px-counted');
  cnt.oninput=()=>{ const d=r2((Number(cnt.value)||0)-Number(cnt.dataset.exp||0)); const el=$('#px-diff'); el.innerHTML=cnt.value===''?'—':money(d); el.style.color=d<0?'var(--red)':'var(--green)'; };
  $('#px-saveClose').onclick=async()=>{
    const v=String(cnt.value||'').trim();
    if(v===''||isNaN(Number(v)))return toast('اكتب المبلغ المعدود',1);
    const btn=$('#px-saveClose');btn.disabled=true;
    try{
      const res=await API.closeShift([{method:'نقدي',counted:Number(v),expected:Number(cnt.dataset.exp||0)}]);
      cnt.readOnly=true;btn.disabled=true;
      const diff=(res&&res.difference!=null)?Number(res.difference):(Number(v)-Number(cnt.dataset.exp||0));
      toast('اتقفلت الوردية '+String((res&&(res.shiftNo||res.shift_no))||'')+' · الفرق '+money(diff));
      $('#px-close').innerHTML=`<div class="card"><h4>اتقفلت الوردية</h4><div class="kv"><span>المتوقع</span><span>${money((res&&res.expectedCash!=null)?res.expectedCash:cnt.dataset.exp)}</span></div><div class="kv"><span>المعدود</span><span>${money((res&&res.closingBalance!=null)?res.closingBalance:v)}</span></div><div class="kv"><span>الفرق</span><span>${money(diff)}</span></div><div style="margin-top:12px"><button class="b p" id="px-backPos2">رجوع لشاشة البيع</button></div></div>`;
      $('#px-backPos2').onclick=()=>{pxLoadShift().then(()=>{showPos();pxRenderShiftBar();})};
    }catch(e){ btn.disabled=false; toast('الحي رفض إقفال الوردية: '+pxErr(e),1); }
  };
};
