/* v1602: ربط POSX.API بالبرنامج الحقيقي — بيشتغل بعد posx.js، وبيعدّل نفس الكائن اللي الشاشة بتستخدمه */
(function(){
  /* v1607: النداء بقى مباشر على Supabase من الجلسة في localStorage —
     window.SB مش متاح عالمياً في البرنامج، وده اللي كان بيخلي كل حاجة ترجع لبيانات التصميم */
  var SUPA='https://tmeeujfsjslcbddbhgsd.supabase.co';
  var ANON='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRtZWV1amZzanNsY2JkZGJoZ3NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzNDAzMDUsImV4cCI6MjExMTkxNjMwNX0.yfILu2vz_P9mkFI7cgZLbq4RR2sP3WEy-zTkwNiPZsE';
  function tok(){
    try{
      for(var k in localStorage){ if(/^sb-.*-auth-token$/.test(k)){ var j=JSON.parse(localStorage.getItem(k)); if(j&&j.access_token)return j.access_token; } }
      var s2=localStorage.getItem('erp_sess_v1'); if(s2){ var o=JSON.parse(s2); return o.access_token||(o.currentSession&&o.currentSession.access_token)||null; }
    }catch(e){}
    return null;
  }
  function rpc(name,args){
    var t=tok();
    if(!t)return Promise.reject(new Error('مفيش جلسة'));
    return fetch(SUPA+'/rest/v1/rpc/'+name,{method:'POST',headers:{'apikey':ANON,'Authorization':'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(args||{})})
      .then(function(r){
        if(r.status===401||r.status===403){
          try{ if(window.showLogin)window.showLogin('انتهت الجلسة — سجّل الدخول من جديد'); }catch(e){}
          throw new Error('انتهت الجلسة');
        }
        return r.text().then(function(txt){ if(!r.ok)throw new Error(txt.slice(0,200)); try{return JSON.parse(txt)}catch(e){return null} });
      });
  }
  function rows(o){ if(Array.isArray(o))return o; if(o&&Array.isArray(o.rows))return o.rows; if(o&&Array.isArray(o.data))return o.data; return []; }
  function one(o){ var r=rows(o); return r[0]||(o&&!Array.isArray(o)?o:null)||{}; }
  function num(v){ var n=Number(v); return isFinite(n)?n:0; }

  function mapItem(r){
    return {
      id:String(r.variant_code||r.variantCode||r.variant_id||r.variantId||r.code||r.id||''),
      name:String(r.product_name||r.productName||r.name||r.item_name||r.ar_name||''),
      price:num(r.price!=null?r.price:(r.item_price!=null?r.item_price:(r.sale_price!=null?r.sale_price:r.salePrice))),
      stock:(r.quantity!=null?num(r.quantity):(r.stock!=null?num(r.stock):(r.qty_on_hand!=null?num(r.qty_on_hand):null))),
      unit:String(r.uom||r.unit||''),
      cat:(String(r.category_name||r.categoryName||r.group_name||'').trim()||'عام')
    };
  }
  function mapCustomer(r){
    return {id:String(r.id||''),name:String(r.name||r.customer_name||''),phone:String(r.phone||r.mobile||'')};
  }

  function install(){
    if(!window.POSX||!window.POSX.API)return false;
    var A=window.POSX.API;
    if(A.__wired)return true;
    A.__wired=1;

    var _cache={};
    A.getProducts=async function(){
      if(_cache.products)return _cache.products;
      var o=await rpc('rpc_items_list',{p_search:null,p_category_code:null,p_warehouse_id:null,p_status:null,p_low_stock:null,p_sort:null,p_dir:null,p_page:1,p_size:500,p_supplier_id:null,p_code:null,p_after_code:null});
      _cache.products=rows(o).map(mapItem).filter(function(x){return x.id&&x.name});
      return _cache.products;
    };

    A.getCustomers=async function(){
      if(_cache.customers)return _cache.customers;
      var o=await rpc('rpc_customers_list',{p_search:null,p_page:1,p_size:200});
      _cache.customers=rows(o).map(mapCustomer);
      return _cache.customers;
    };

    A.addCustomer=async function(c){
      var o=await rpc('rpc_add_customer',{p_name:(c&&c.name)||'',p_phone:(c&&c.phone)||null,p_address:null,p_credit_limit:null,p_price_list_id:null});
      var r=one(o);
      return mapCustomer(r.name?r:{id:r.id||'',name:(c&&c.name)||'',phone:(c&&c.phone)||''});
    };

    A.createInvoice=async function(d){
      var items=(d.items||[]).map(function(l){
        var o={variant_code:String(l.id),qty:num(l.qty),price:num(l.price)};
        if(l.uom)o.uom=l.uom;
        if(num(l.discount)>0)o.discount=num(l.discount);
        return o;
      });
      var params={p_items:items,p_payment_method:'كاش',p_discount:num(d.discount)};
      if(d.customer&&d.customer.id)params.p_customer_id=d.customer.id;
      if(d.customer&&d.customer.name)params.p_customer_name=d.customer.name;
      if(d.customer&&d.customer.phone)params.p_customer_phone=d.customer.phone;
      var wh=window.__wwh||window.__posWhId;
      if(wh)params.p_warehouse_id=wh;
      var o=await rpc('rpc_pos_sale',params);
      var r=one(o);
      return {no:String(r.saleNumber||r.sale_number||r.number||''),total:num(r.total),date:new Date(),raw:r};
    };

    /* مش موصولة: محتاجة توقيع rpc_record_return وربط الفاتورة بسطورها */
    A.getReturnable=async function(){ throw new Error('المرتجعات: لسه مش موصولة بالبرنامج (محتاجة rpc_pos_invoices_list + rpc_get_invoice_details)'); };
    A.createReturn=async function(){ throw new Error('إنشاء مرتجع: لسه مش موصول (محتاج توقيع rpc_record_return)'); };

    /* محلية: بتعيش بعد إعادة تحميل الصفحة */
    var HK='posx.held.v1';
    function held(){ try{ return JSON.parse(localStorage.getItem(HK)||'[]'); }catch(e){ return []; } }
    function saveHeld(a){ try{ localStorage.setItem(HK,JSON.stringify(a)); }catch(e){} }
    A.holdOrder=async function(o){ var a=held(); a.push({cart:o.cart,cust:o.cust||null,total:o.total||0,at:Date.now()}); saveHeld(a); };
    A.resumeOrder=async function(i){ var a=held(); var o=a.splice(i,1)[0]||{cart:[],cust:null}; saveHeld(a); return o; };

    /* قفل الشاشة: تحقق حقيقي بكلمة سر الحساب — مش أي كلمة زي التصميم */
    A.unlock=async function(password){
      if(!password)return false;
      try{
        var c=window.__wcfg||{}; var email='';
        try{ var s=JSON.parse(localStorage.getItem('erp_sess_v1')||'null'); email=(s&&s.user&&s.user.email)||''; }catch(e){}
        if(!email||!c.url||!c.key)return false;
        var r=await fetch(c.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{'apikey':c.key,'Content-Type':'application/json'},body:JSON.stringify({email:email,password:password})});
        return !!r.ok;
      }catch(e){ return false; }
    };

    A.getShiftSummary=async function(){
      var o=await rpc('rpc_shift_current',{}); var s=one(o);
      var opening=num(s.openingBalance!=null?s.openingBalance:s.opening_balance);
      var expected=num(s.expectedCash!=null?s.expectedCash:(s.expected_cash!=null?s.expected_cash:opening));
      return [{method:'نقدي',opening:opening,expected:expected}];
    };
    A.closeShift=async function(rowsIn){
      var o=await rpc('rpc_shift_current',{}); var s=one(o);
      var id=s.id||s.shiftId||s.shift_id;
      if(!id)throw new Error('مفيش وردية مفتوحة');
      var bal=0; (rowsIn||[]).forEach(function(r){ bal+=num(r.counted) });
      await rpc('rpc_shift_close',{p_shift_id:id,p_closing_balance:bal,p_notes:'إقفال من شاشة البيع'});
      return true;
    };
    return true;
  }
  /* v1606: CONFIG من القاعدة بدل بيانات التصميم التجريبية */
  function loadConfig(){
    if(!window.POSX||!window.POSX.CONFIG)return Promise.resolve();
    var C=window.POSX.CONFIG;
    return Promise.all([
      rpc('rpc_company_get',{}).catch(function(){return null}),
      rpc('rpc_me',{}).catch(function(){return null}),
      rpc('rpc_pos_settings',{}).catch(function(){return null})
    ]).then(function(a){
      var co=one(a[0]), me=one(a[1]), st=one(a[2]);
      if(co&&co.name)C.company=String(co.name);
      var nm=me&&(me.full_name||me.fullName||me.name||me.username);
      if(nm)C.cashier=String(nm);
      var prof=(st&&(st.profile||st.posProfile||st.name))||'';
      C.profile=prof?String(prof):('نقطة بيع - '+String(C.company||''));
      var tr=Number((co&&(co.vatRate!=null?co.vatRate:(co.vat_rate!=null?co.vat_rate:(co.taxRate||co.tax_rate))))||0);
      if(tr>1)tr=tr/100;
      if(tr>0&&tr<1)C.taxRate=tr;
    }).catch(function(){});
  }
  /* v1609: تحميل متوازي قبل الرسم — كل النداءات بتخرج مع بعض، والشاشة بتترسم بعد ما توصل */
  function clearDemo(){ try{ if(window.POSX&&window.POSX.DB){ window.POSX.DB.products=[]; window.POSX.DB.customers=[]; } }catch(e){} }
  window.__posxClearDemo=clearDemo;
  clearDemo();
  window.__posxPrefetch=function(){
    if(window.__posxPrefetchP)return window.__posxPrefetchP;
    var t0=(window.performance&&performance.now)?performance.now():Date.now();
    var jobs=[
      (window.POSX&&window.POSX.API?window.POSX.API.getProducts():Promise.resolve([])).catch(function(){return []}),
      (window.POSX&&window.POSX.API?window.POSX.API.getCustomers():Promise.resolve([])).catch(function(){return []}),
      loadConfig()
    ];
    window.__posxPrefetchP=Promise.all(jobs).then(function(res){
      try{
        if(window.POSX&&window.POSX.DB){
          window.POSX.DB.products=(res[0]&&res[0].length)?res[0]:[];
          window.POSX.DB.customers=(res[1]&&res[1].length)?res[1]:[];
        }
        window.__posxTiming={products:res[0]?res[0].length:0,customers:res[1]?res[1].length:0,ms:Math.round(((window.performance&&performance.now)?performance.now():Date.now())-t0)};
      }catch(e){}
      return res;
    });
    return window.__posxPrefetchP;
  };
  window.__posxCfgReady=null;
  var n=0,iv=setInterval(function(){
    if(install()){ clearInterval(iv); window.__posxCfgReady=loadConfig(); }
    else if(++n>40)clearInterval(iv);
  },400);
})();
