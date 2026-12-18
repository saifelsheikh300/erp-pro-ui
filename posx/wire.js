/* ===== ربط شاشة سيف بالداتابيز — بندخل جوه جسم الدوال بس ===== */
(function(){
  var SBW=window.SB||null;
  function cli(){
    if(window.__wcli)return window.__wcli;
    var raw=null;
    try{ for(var k in localStorage){ if(/^sb-.*-auth-token$/.test(k)){ raw=JSON.parse(localStorage.getItem(k)); } } }catch(e){}
    var url=(window.SB&&SB.cfg&&SB.cfg.url)||'https://tmeeujfsjslcbddbhgsd.supabase.co';
    var key=(window.SB&&SB.cfg&&SB.cfg.key)||'';
    var tok=raw&&(raw.access_token||(raw.currentSession&&raw.currentSession.access_token));
    window.__wcli={url:url,key:key,tok:tok};
    return window.__wcli;
  }
  function rpc(name,args){
    var c=cli();
    if(!c.key){ // من غير مفتاح: نستخدم عميل البرنامج لو موجود
      if(window.SB&&SB.rpc)return SB.rpc(name,args);
      return Promise.reject(new Error('no key'));
    }
    return fetch(c.url+'/rest/v1/rpc/'+name,{method:'POST',headers:{'apikey':c.key,'Authorization':'Bearer '+(c.tok||c.key),'Content-Type':'application/json'},body:JSON.stringify(args||{})})
      .then(function(r){ if(!r.ok)return r.text().then(function(t){throw new Error(t.slice(0,200))}); return r.json(); });
  }
  function rows(o){ if(Array.isArray(o))return o; if(o&&Array.isArray(o.rows))return o.rows; return []; }
  function money(n){ return Math.round((Number(n)+Number.EPSILON)*100)/100; }

  var P={products:[],customers:[],methods:[],settings:null,terminal:null,shift:null,me:null};
  window.__W=P;

  API.getProducts=async function(){
    if(!P.products.length){
      var o=rows(await rpc('rpc_pos_products_list',{p_search:null,p_category:null,p_page:1,p_size:400})).catch?[]:[];
      try{ o=rows(await rpc('rpc_pos_products_list',{p_search:null,p_category:null,p_page:1,p_size:400})); }catch(e){ return DB.products; }
      P.products=o.map(function(x){ return {id:String(x.variantCode||x.variant_code||x.code),name:String(x.name||''),price:Number(x.price||0),
        stock:(x.availableQty!=null?Number(x.availableQty):null),cat:String(x.categoryName||x.category_name||'بدون تصنيف'),code:String(x.productCode||'')}; });
    }
    return P.products;
  };
  API.getCustomers=async function(){
    var o=rows(await rpc('rpc_customers_list',{p_search:null,p_page:1,p_size:50}));
    P.customers=o.map(function(x){return {id:String(x.id),name:String(x.name||''),phone:String(x.phone||'')}});
    return P.customers;
  };
  API.addCustomer=async function(c){
    var o=await rpc('rpc_customers_create',{p_name:c.name,p_phone:c.phone||null});
    var r=Array.isArray(o)?o[0]:(o||{});
    var out={id:String(r.id||''),name:c.name,phone:c.phone||''};
    P.customers.push(out); return out;
  };
  API.createInvoice=async function(d){
    var items=(d.items||[]).filter(function(l){return Number(l.qty)>0}).map(function(l){
      var o={variant_code:l.id,qty:Number(l.qty)};
      if(l.manual===true&&l.price!=null)o.price=Number(l.price);
      var ld=Number(l.disc||0); if(ld>0)o.discount=money(ld);
      return o;
    });
    if(!items.length)throw new Error('السلة فاضية');
    if(!P.shift){ try{ P.shift=await API.getShiftSummary(); }catch(e){} }
    var params={p_items:items,p_payment_method:(d.paid&&d.paid[0]&&d.paid[0][0])||'كاش',p_discount:money(d.discount||0),
      p_warehouse_id:(P.settings&&P.settings.defaultWarehouseId)||(P.terminal&&P.terminal.warehouseId)||null,
      p_idempotency_key:(crypto&&crypto.randomUUID)?crypto.randomUUID():('w'+Date.now())};
    if(d.customer&&d.customer.id)params.p_customer_id=d.customer.id;
    else params.p_customer_name=(d.customer&&d.customer.name)||'عميل نقدي';
    if(d.phone)params.p_customer_phone=d.phone;
    var o=await rpc('rpc_pos_sale',params);
    o=Array.isArray(o)?o[0]:(o||{});
    var srvTotal=(o.total!=null?Number(o.total):Number(d.total||0));
    var paid=(d.paid||[]).map(function(x){return [x[0],Number(x[1])]});
    var sum=paid.reduce(function(s,x){return s+Number(x[1]||0)},0);
    if(Math.abs(sum-Number(d.total||0))<0.01&&paid.length===1)paid=[[paid[0][0],srvTotal]];
    var inv={no:String(o.invoiceNumber||o.saleNumber||'—'),saleId:o.saleId,saleNumber:o.saleNumber,date:new Date(),
      customer:d.customer,items:d.items,sub:d.sub,discount:d.discount,total:srvTotal,
      tax:(o.totalTax!=null?Number(o.totalTax):money(srvTotal-((Number(d.sub||0))-(Number(d.discount||0))))),
      paid:paid,change:Math.max(0,money(sum-srvTotal)),session:true,shiftNo:o.shiftNo,currency:o.currency,serverTotal:srvTotal};
    inv.items.forEach(function(l){var p=P.products.find(function(x){return x.id===l.id}); if(p&&p.stock!=null)p.stock-=l.qty;});
    return inv;
  };
  API.getReturnable=async function(){
    var o=rows(await rpc('rpc_sales_list',{p_search:null,p_page:1,p_size:40}));
    return o.filter(function(x){return String(x.doc_status||'posted')!=='void'}).map(function(x){
      return {no:String(x.invoice_number||x.sale_number),saleId:x.id,total:Number(x.total||0),date:x.sale_date||x.created_at,
        customer:{name:String(x.customer_name||'عميل نقدي')},items:[]}; });
  };
  API.createReturn=async function(d){
    var o=await rpc('rpc_record_return',{p_sale_number:d.against,p_items:(d.items||[]).map(function(l){return {variant_code:l.id,qty:Number(l.qty),line_no:l.line}})});
    var r=Array.isArray(o)?o[0]:(o||{});
    var out={no:String(r.returnNumber||r.invoiceNumber||'RET'),date:new Date(),against:d.against,total:-Math.abs(Number(d.total||0)),
      paid:(d.paid||[]).map(function(x){return [x[0],-Math.abs(Number(x[1]||0))]}),items:d.items};
    (d.items||[]).forEach(function(l){var p=P.products.find(function(x){return x.id===l.id}); if(p&&p.stock!=null)p.stock+=Number(l.qty||0)});
    return out;
  };
  API.holdOrder=async function(o){
    await rpc('rpc_pos_hold_save',{p_payload:{items:o.items,customer:o.customer||null,total:o.total||0,note:o.note||''},p_shift_id:P.shift&&P.shift.id||null});
    return true;
  };
  API.resumeOrder=async function(i){ return i; };
  API.unlock=async function(password){
    try{ var r=await rpc('rpc_me'); if(!r)return false; }catch(e){}
    try{
      var c=cli();
      var res=await fetch(c.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{'apikey':c.key,'Content-Type':'application/json'},
        body:JSON.stringify({email:(P.me&&P.me.email)||'',password:password})});
      return res.ok;
    }catch(e){ return false; }
  };
  API.getShiftSummary=async function(){
    var s=await rpc('rpc_shift_current');
    s=Array.isArray(s)?s[0]:(s||{});
    P.shift=s;
    if(!s||s.open===false||!s.id)return [];
    return [{method:'نقدي',opening:Number(s.openingBalance||0),expected:Number(s.expectedCash!=null?s.expectedCash:0),shiftNo:s.shiftNo,total:s.expectedCash}];
  };
  API.closeShift=async function(rows){
    var s=await rpc('rpc_shift_current'); s=Array.isArray(s)?s[0]:(s||{});
    if(!s||!s.id)throw new Error('مفيش وردية مفتوحة');
    var counted=(rows&&rows[0]&&rows[0].counted!=null)?Number(rows[0].counted):Number(s.expectedCash||0);
    await rpc('rpc_shift_close',{p_shift_id:s.id,p_counted_cash:counted});
    return true;
  };

  /* CONFIG من إعدادات الشركة */
  (async function(){
    try{
      var me=await rpc('rpc_me'); me=Array.isArray(me)?me[0]:(me||{}); P.me=me;
      var co=await rpc('rpc_company_get'); co=Array.isArray(co)?co[0]:(co||{});
      var st=await rpc('rpc_pos_settings'); st=Array.isArray(st)?st[0]:(st||{}); P.settings=st;
      if(co&&co.name)CONFIG.company=co.name;
      if(me&&me.fullName)CONFIG.cashier=me.fullName;
      if(st&&st.invoicePrefix)CONFIG.profile='نقطة بيع — '+(co&&co.name||'');
      var tr=Number((st&&st.taxRate)||(co&&co.taxRate)||0); if(tr>1)tr=tr/100; if(tr>0)CONFIG.taxRate=tr;
      var pf=document.getElementById('profile'); if(pf)pf.textContent=CONFIG.profile;
      var ch=document.getElementById('cashier'); if(ch)ch.textContent=CONFIG.cashier;
      var cn=document.getElementById('company'); if(cn)cn.textContent=CONFIG.company;
    }catch(e){ try{console.warn('[wire] config',e)}catch(_){} }
  })();
})();
