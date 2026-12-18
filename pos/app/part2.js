/* ===== الربط بالقاعدة الحية (Supabase) ===== */

/* طرق الدفع الظاهرة في الشاشة ← أسماؤها الحقيقية في القاعدة. القاعدة تقبل طريقة دفع واحدة للفاتورة. */
const PM_MAP={'نقدي':'كاش','بطاقة':'فيزا / ماستر','تحويل':'إنستاباي'};
const rowsOf=r=>Array.isArray(r)?r:(r&&(r.rows||r.items||r.data))||[];
const uid=()=>(crypto.randomUUID?crypto.randomUUID():'k'+Date.now()+Math.random().toString(16).slice(2));
const DB={held:[],invoices:[],openedAt:new Date()};   // الطلبات المعلقة وإيصالات الجلسة الحالية: على الجهاز فقط
let PRODUCTS=[],SHIFT=null,TERMINAL=null;

/* ===== نقاط الربط ===== */
const API={
 async init(){
  const t=rowsOf(await RPC('rpc_pos_terminals_list',{p_active:true,p_page:1,p_size:20}));TERMINAL=t[0]||null;
  if(TERMINAL&&TERMINAL.name)CONFIG.profile=TERMINAL.name;
  const em=(S&&S.user&&S.user.email)||'';if(em)CONFIG.cashier=em.split('@')[0];
  SHIFT=await RPC('rpc_shift_current',{});return SHIFT},
 async openShift(opening){const r=await RPC('rpc_pos_session_open',{p_terminal_id:TERMINAL?TERMINAL.id:null,p_opening_balance:Number(opening)||0,p_confirm_opening_adjustment:false});
  SHIFT=await RPC('rpc_shift_current',{});DB.openedAt=new Date();return r},
 async getProducts(){let out=[];
  for(let p=1;p<=25;p++){const r=await RPC('rpc_pos_products_list',{p_page:p,p_size:200,p_terminal_id:TERMINAL?TERMINAL.id:null});const rows=rowsOf(r);out=out.concat(rows);if(rows.length<200)break}
  PRODUCTS=out.map(x=>({id:x.variantCode,name:(x.name||'')+(x.label?' - '+x.label:''),price:Number(x.price)||0,stock:x.availableQty==null&&x.quantity==null?null:Number(x.availableQty!=null?x.availableQty:x.quantity),cat:x.categoryName||'أخرى'}));
  return PRODUCTS},
 async getCustomers(){const r=await RPC('rpc_customers_list',{p_page:1,p_size:200});
  return[{name:'عميل نقدي',phone:''}].concat(rowsOf(r).map(x=>({id:x.id,name:x.name||'',phone:x.phone||''})))},
 async addCustomer(c){await RPC('rpc_add_customer',{p_name:c.name,p_phone:c.phone||null,p_address:null,p_credit_limit:null,p_price_list_id:null,p_email:null,p_group_id:null,p_territory_id:null});
  const r=rowsOf(await RPC('rpc_customers_list',{p_search:c.name,p_page:1,p_size:20}));const f=r.find(x=>x.name===c.name&&(!c.phone||x.phone===c.phone))||r.find(x=>x.name===c.name);
  return f?{id:f.id,name:f.name,phone:f.phone||''}:c},
 async createInvoice(d){
  if(!SHIFT||!SHIFT.open)throw new Error('مفيش وردية مفتوحة. افتح وردية الأول.');
  const methods=[...new Set(d.paid.map(x=>x[0]))];
  if(methods.length>1)throw new Error('القاعدة بتقبل طريقة دفع واحدة للفاتورة. اختار طريقة واحدة.');
  const m=methods[0]||'نقدي',dbm=PM_MAP[m];if(!dbm)throw new Error('طريقة الدفع غير معروفة.');
  const items=d.items.map(l=>{const o={variant_code:l.id,qty:l.qty,price:l.price};const ld=lineDisc(l);if(ld>0)o.discount=r2(ld);return o});
  const t=totals();const docDisc=Math.max(0,r2(t.lines+t.tax-d.total));
  const params={p_items:items,p_payment_method:dbm,p_discount:docDisc,p_idempotency_key:PAY.idem||(PAY.idem=uid())};
  if(CUST&&CUST.id)params.p_customer_id=CUST.id;else params.p_customer_name='عميل نقدي';
  if(d.phone)params.p_customer_phone=d.phone;
  const row=await RPC('rpc_pos_sale',params);const o=Array.isArray(row)?row[0]:row;
  d.items.forEach(l=>{const p=PRODUCTS.find(x=>x.id===l.id);if(p&&p.stock!=null)p.stock-=l.qty});
  PAY.idem=null;
  const inv={...d,no:o.invoiceNumber||o.saleNumber||'—',saleId:o.saleId,date:new Date(),session:true};
  if(o.total!=null&&Math.abs(Number(o.total)-d.total)>0.01){inv.total=Number(o.total);inv.serverTotal=true}
  DB.invoices.unshift(inv);return inv},
 async getReturnable(){const r=rowsOf(await RPC('rpc_sales_list',{p_page:1,p_size:50}));
  return r.filter(x=>x.doc_status!=='voided'&&x.docStatus!=='voided').map(x=>({id:x.id,no:x.sale_number||x.saleNumber||x.invoice_number||x.number||String(x.id).slice(0,8),customer:x.customer_name||x.customerName||'عميل نقدي',total:Number(x.total)||0,items:null}))},
 async getReturnLines(v){const r=rowsOf(await RPC('rpc_sale_returnable',{p_sale_id:v.id}));
  return r.map(x=>({id:x.variant_code,name:x.name,price:Number(x.net_unit_price)||0,qty:Number(x.qty)||0,returned:Number(x.returned_qty)||0,disc:0}))},
 async createReturn(d){
  if(!SHIFT||!SHIFT.open)throw new Error('مفيش وردية مفتوحة. افتح وردية الأول.');
  const src=RET;const items=d.items.filter(l=>l.qty>0).map(l=>({variant_code:l.id,qty:l.qty}));
  const full=src.items.every(l=>{const c=d.items.find(x=>x.id===l.id);return c&&c.qty>=l.qty-(l.returned||0)});
  const o=await RPC('rpc_record_return',{p_sale_id:src.id,p_items:items,p_is_full:full,p_treasury_account_id:SHIFT.treasuryAccountId||null,p_idempotency_key:PAY.idem||(PAY.idem=uid()),p_reason:'مرتجع من شاشة نقطة البيع',p_notes:'مرتجع من شاشة نقطة البيع'});
  PAY.idem=null;const row=Array.isArray(o)?o[0]:o;
  d.items.forEach(l=>{const p=PRODUCTS.find(x=>x.id===l.id);if(p&&p.stock!=null)p.stock+=l.qty});
  const r={...d,no:(row&&(row.ref||row.returnId))||'مرتجع',date:new Date(),total:-d.total,paid:d.paid.map(([m,a])=>[m,-a]),session:true};DB.invoices.unshift(r);return r},
 async holdOrder(o){DB.held.push(o)},
 async resumeOrder(i){return DB.held.splice(i,1)[0]},
 async unlock(password){return window.posUnlock(password)},
 async getShiftSummary(){SHIFT=await RPC('rpc_shift_current',{});
  return[{method:'نقدي',opening:Number(SHIFT.openingBalance)||0,expected:Number(SHIFT.expectedCash)||0}]},
 async closeShift(rows){const cash=rows.find(x=>x.method==='نقدي');
  await RPC('rpc_pos_session_close',{p_session_id:SHIFT.id,p_closing_balance:cash?cash.counted:0,p_notes:null});SHIFT=null;return true}
};
