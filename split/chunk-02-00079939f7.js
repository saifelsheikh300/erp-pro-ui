
(() => {
const init = () => {
const rows = [...document.querySelectorAll('#screen tbody tr')];
const byKey = {};
rows.forEach(r => { const g = r.getAttribute('data-coa-g'); if (g) byKey[g] = r; });
rows.forEach(r => {
const p = r.getAttribute('data-coa-parent');
if (!p) return;
const pr = byKey[p];
if (!pr) return;
if (pr.getAttribute('aria-expanded') === 'false' || pr.hidden) r.hidden = true;
});
};
let t = null;
const sched = () => { clearTimeout(t); t = setTimeout(init, 40); };
const _o = window.openRoute;
if (typeof _o === 'function') window.openRoute = function () { const r = _o.apply(this, arguments); sched(); return r; };
sched();
})();

;

(() => {
const EASE = 'cubic-bezier(.22,1,.36,1)';
const CHEV = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
const I_EDIT = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
const I_DEL = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>';
let cur = null;
function syncOne(sel, btn, lbl) {
const o = sel.options[sel.selectedIndex];
const empty = !sel.value;
lbl.textContent = o ? o.textContent : '';
lbl.style.color = empty ? 'var(--mut)' : 'var(--ink)';
btn.disabled = !!sel.disabled;
btn.style.opacity = sel.disabled ? '.55' : '1';
btn.style.cursor = sel.disabled ? 'not-allowed' : 'pointer';
}
function closeSel() {
if (!cur) return;
const p = cur.pop, b = cur.btn, c = cur.car;
p.style.transition = 'opacity .12s ' + EASE;
p.style.opacity = '0';
setTimeout(() => p.remove(), 110);
b.setAttribute('aria-expanded', 'false');
b.style.borderColor = 'var(--line)';
b.style.boxShadow = '';
c.style.transform = '';
cur = null;
}
function hi(i) {
if (!cur || i < 0 || i >= cur.items.length) return;
cur.hi = i;
cur.items.forEach((b, k) => {
b.style.background = k === i ? 'var(--on)' : 'none';
b.style.color = k === i ? 'var(--pri)' : 'var(--ink)';
b.style.fontWeight = k === i ? '600' : '400';
});
const a = cur.items[i];
if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' });
}
function pick(i) {
if (!cur) return;
const sel = cur.sel, btn = cur.btn, lbl = cur.lbl;
const o = sel.options[i];
if (!o) return;
sel.selectedIndex = i;
if (sel.value !== o.value) sel.value = o.value;
closeSel();
syncOne(sel, btn, lbl);
sel.dispatchEvent(new Event('input', { bubbles: true }));
sel.dispatchEvent(new Event('change', { bubbles: true }));
syncOne(sel, btn, lbl);
}
function openSel(sel, btn, lbl, car) {
if (sel.disabled) return;
const wasOpen = !!(cur && cur.sel === sel);
closeSel();
if (wasOpen) return;
const pop = document.createElement('div');
pop.setAttribute('role', 'listbox');
pop.style.cssText = 'position:fixed;z-index:60;background:var(--card);border:1px solid var(--line);border-radius:11px;box-shadow:0 12px 32px #18202f24;padding:6px;max-height:min(320px,58vh);overflow:auto;animation:pop .18s ' + EASE + ';transform-origin:top';
const items = [];
Array.prototype.forEach.call(sel.options, (o, i) => {
const b = document.createElement('button');
b.type = 'button';
b.setAttribute('role', 'option');
b.style.cssText = 'display:block;width:100%;padding:8px 11px;border:0;background:none;font:inherit;font-size:13px;color:var(--ink);text-align:start;border-radius:8px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
b.textContent = o.textContent;
b.addEventListener('mouseenter', () => hi(items.indexOf(b)));
b.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); pick(i); });
items.push(b);
pop.appendChild(b);
});
document.body.appendChild(pop);
const r = btn.getBoundingClientRect();
pop.style.minWidth = Math.max(150, Math.round(r.width)) + 'px';
const ph = pop.offsetHeight;
let top = r.bottom + 6;
if (top + ph > innerHeight - 8) top = Math.max(8, r.top - ph - 6);
pop.style.top = Math.round(top) + 'px';
pop.style.left = Math.round(Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8))) + 'px';
btn.setAttribute('aria-expanded', 'true');
btn.style.borderColor = 'var(--pri)';
btn.style.boxShadow = '0 0 0 3px #2f7bf018';
car.style.transform = 'rotate(180deg)';
cur = { sel: sel, btn: btn, lbl: lbl, car: car, pop: pop, items: items, hi: -1 };
hi(Math.max(0, sel.selectedIndex));
}
function enhance(sel) {
if (!sel || sel.dataset.xsel) return;
sel.dataset.xsel = '1';
const wrap = document.createElement('div');
wrap.style.cssText = 'position:relative;display:block;width:100%;min-width:0';
sel.parentNode.insertBefore(wrap, sel);
wrap.appendChild(sel);
sel.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;z-index:-1';
sel.setAttribute('tabindex', '-1');
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'xselbtn';
btn.setAttribute('role', 'combobox');
btn.setAttribute('aria-haspopup', 'listbox');
btn.setAttribute('aria-expanded', 'false');
btn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;min-width:0;height:34px;border:1px solid var(--line);border-radius:8px;padding:0 11px;font:inherit;font-size:13px;color:var(--ink);background:var(--card);text-align:start;cursor:pointer;transition:border-color .18s,box-shadow .18s';
const lbl = document.createElement('span');
lbl.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
const car = document.createElement('span');
car.style.cssText = 'display:inline-flex;flex:0 0 auto;color:var(--mut);transition:transform .2s ' + EASE;
car.innerHTML = CHEV;
btn.append(lbl, car);
wrap.appendChild(btn);
syncOne(sel, btn, lbl);
btn.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); openSel(sel, btn, lbl, car); });
btn.addEventListener('keydown', e => {
const open = !!(cur && cur.sel === sel);
if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar')) {
e.preventDefault();
openSel(sel, btn, lbl, car);
if (e.key === 'ArrowUp' && cur) hi(cur.items.length - 1);
return;
}
if (!open) return;
if (e.key === 'ArrowDown') { e.preventDefault(); hi((cur.hi < 0 ? -1 : cur.hi) + 1); }
else if (e.key === 'ArrowUp') { e.preventDefault(); hi(Math.max(0, cur.hi - 1)); }
else if (e.key === 'Home') { e.preventDefault(); hi(0); }
else if (e.key === 'End') { e.preventDefault(); hi(cur.items.length - 1); }
else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); pick(cur.hi < 0 ? 0 : cur.hi); } else if (e.key === 'Escape' || e.key === 'Tab') { closeSel(); } }); try { new MutationObserver(() => syncOne(sel, btn, lbl)).observe(sel, { childList: true, subtree: true }); } catch(_){try{window.__swallow&&window.__swallow('L4057',_)}catch(_){}}
}
const enhanceAll = () => { document.querySelectorAll('select:not([data-xsel])').forEach(enhance); };
document.addEventListener('click', e => {
if (!cur) return;
if (e.target.closest && e.target.closest('.xselbtn')) return;
if (cur.pop && cur.pop.contains(e.target)) return;
closeSel();
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSel(); });
window.addEventListener('resize', closeSel);
window.addEventListener('scroll', closeSel, true);
window.__xnames = window.__xnames || {};
window.__xdeleted = window.__xdeleted || [];
function over(title, body, okLabel, onOk, validate, okClass) {
document.querySelectorAll('.over.xover').forEach(x => x.remove());
const o = document.createElement('div');
o.className = 'over xover';
o.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + title + '"><header><h4>' + title + '</h4><button type="button" data-xc aria-label="إغلاق">✕</button></header><div class="mb">' + body + '</div><div class="mf"><button type="button" class="' + (okClass || 'b p') + '" data-ok>' + okLabel + '</button><button type="button" class="b" data-xc>إلغاء</button></div></div>';
document.body.appendChild(o);
const close = () => o.remove();
o.addEventListener('click', e => { e.stopPropagation(); if (e.target === o || (e.target.closest && e.target.closest('[data-xc]'))) close(); });
o.addEventListener('keydown', e => e.stopPropagation());
const inp = o.querySelector('#xnm') || o.querySelector('textarea') || o.querySelector('input:not([readonly])');
const run = () => {
const val = inp ? inp.value : '';
const err = validate ? validate(val) : null;
if (err) {
let e = o.querySelector('.xerr');
if (!e) { e = document.createElement('div'); e.className = 'err xerr'; e.style.cssText = 'color:var(--red);font-size:11px;margin-top:-4px'; o.querySelector('.mb').appendChild(e); }
e.textContent = err;
if (inp) inp.focus();
return;
}
close();
onOk(val);
};
o.querySelector('[data-ok]').addEventListener('click', run);
if (inp) {
inp.focus();
if (inp.select) inp.select();
inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); run(); } });
}
}
function nameNode(td) {
if (!td) return null;
const w = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
let last = null;
while (w.nextNode()) { if (w.currentNode.nodeValue && w.currentNode.nodeValue.trim()) last = w.currentNode; }
return last;
}
function setName(td, name) {
const n = nameNode(td);
if (n) {
const lead = (n.nodeValue.match(/^\s*/) || [''])[0];
n.nodeValue = lead + name;
} else {
td.appendChild(document.createTextNode(' ' + name));
}
}
function editAcc(code, name) {
over('تعديل الحساب',
'<div class="field2"><label>كود الحساب</label><input class="ctl" value="' + code + '" readonly></div>' +
'<div class="field2"><label>اسم الحساب *</label><input class="ctl" id="xnm" value="' + String(name).replace(/"/g, '&quot;') + '"></div>',
'حفظ',
val => {
const v = String(val || '').trim();
const row = (window.__coa || []).filter(r => r[0] === code)[0];
if (row) row[1] = v;
window.__xnames[code] = v;
const tb = document.querySelector('#screen .coa tbody');
if (tb) {
const tr = Array.prototype.filter.call(tb.rows, t => (t.cells[0].textContent || '').trim() === code)[0];
if (tr) setName(tr.cells[1], v);
}
toast('تم تعديل اسم الحساب إلى «' + v + '»');
},
val => (String(val || '').trim() ? null : 'اسم الحساب مطلوب'));
}
function rowMoney(tr) {
const c = tr && tr.cells[3];
if (!c) return 0;
const m = (c.textContent || '').match(/[\d,]+\.\d{2}/);
return m ? parseFloat(m[0].replace(/,/g, '')) : 0;
}
function delAcc(code, name, tr) {
if (rowMoney(tr) !== 0) {
toast('«' + name + '» عليه قيود وأرقام، امسح القيد الأول.');
return;
}
const kids = document.querySelectorAll('#screen .coa tbody tr[data-coa-parent="' + (window.CSS && CSS.escape ? CSS.escape(code) : code) + '"]');
if (kids.length) {
toast('«' + name + '» مجموعة فيها ' + kids.length + ' حساب، امسح أو انقل الحسابات اللي تحتها الأول.');
return;
}
over('مسح الحساب',
'<p style="margin:0">متأكد إنك عايز تمسح «<b>' + name + '</b>»؟</p>' +
'<p class="mut" style="margin:0;font-size:12px">هيتشال من شجرة الحسابات ومن قايمة القيد اليومي.</p>',
'مسح',
() => {
if (tr && tr.parentNode) tr.parentNode.removeChild(tr);
if (window.__xdeleted.indexOf(code) < 0) window.__xdeleted.push(code); if (window.__coa) { for (let i = window.__coa.length - 1; i >= 0; i--) { if (window.__coa[i][0] === code) window.__coa.splice(i, 1); }
}
toast('تم مسح «' + name + '»');
}, null, 'b d');
}
function paintChart() {
const tb = document.querySelector('#screen .coa tbody');
if (!tb) return;
if (window.__xdeleted.length) {
Array.prototype.slice.call(tb.rows).forEach(tr => {
const c = (tr.cells[0].textContent || '').trim();
if (window.__xdeleted.indexOf(c) > -1) tr.remove();
});
}
Object.keys(window.__xnames).forEach(c => {
const tr = Array.prototype.filter.call(tb.rows, t => (t.cells[0].textContent || '').trim() === c)[0];
if (tr) setName(tr.cells[1], window.__xnames[c]);
});
Array.prototype.forEach.call(tb.rows, tr => {
const cell = tr.cells[tr.cells.length - 1];
if (!cell || cell.querySelector('.xact')) return;
return; /* v188: أيقونتى تعديل/مسح الحساب اتشالوا، مفيش RPC بيحفظ، فالتغيير كان بيرجع بعد التحديث */
const code = (tr.cells[0].textContent || '').trim();
const n = nameNode(tr.cells[1]);
const name = n ? n.nodeValue.trim() : code;
cell.style.whiteSpace = 'nowrap';
const e = document.createElement('button');
e.type = 'button'; e.className = 'b sq g xact'; e.title = 'تعديل'; e.setAttribute('aria-label', 'تعديل ' + name);
e.style.cssText = 'width:26px;height:26px;padding:0;border-radius:7px;margin-inline-end:3px';
e.innerHTML = I_EDIT;
e.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); editAcc(code, name); });
const d = document.createElement('button');
d.type = 'button'; d.className = 'b sq g xact'; d.title = 'مسح'; d.setAttribute('aria-label', 'مسح ' + name);
d.style.cssText = 'width:26px;height:26px;padding:0;border-radius:7px';
d.innerHTML = I_DEL;
d.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); delAcc(code, name, tr); });
cell.append(e, d);
});
}
let t1 = null, t2 = null;
const sched = () => {
clearTimeout(t1); t1 = setTimeout(enhanceAll, 30);
clearTimeout(t2); t2 = setTimeout(paintChart, 60);
};
const _o = window.openRoute;
if (typeof _o === 'function') {
window.openRoute = function () { const r = _o.apply(this, arguments); sched(); return r; };
}
try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch(_){try{window.__swallow&&window.__swallow('L4206',_)}catch(_){}}
sched();
setTimeout(sched, 400);
setTimeout(sched, 1200);
})();

;

/* v1270: نفس الطلب بيتنادى أكتر من مرة على التحميل (تحميل مسبق + الشاشة). __dd بيمنع التكرار:
   طلب مطابق شغال ⇒ بيشارك نفس الوعد · طلب مطابق نجح خلال 3 ثوانى ⇒ بيرجع نفس الرد · أى كتابة بتمسح الكاش. */
(function(){
  if(window.__dd)return;
  var inflight=Object.create(null), okCache=Object.create(null);
  var WRITE=/(create|save|update|delete|insert|upsert|post|approve|reject|void|cancel|close|open|issue|apply|submit|bulk|reset|login|logout|import|send|pay|receive|transfer|adjust|record|return|add|set|pos_sale|voucher|refund|amend|distribute|stocktake|reconcile|merge|allocate|rename|convert|decide|enroll|eo_|restore|revoke|unlink|disconnect|sync_now|backup)/i;
  window.__netStat={dedupe:0,cache:0,miss:0,writeClears:0};
  /* v1271: قايمة واحدة مشتركة — نفس القايمة كانت بتتحمّل 3 مرات بأحجام مختلفة.
     نداء واحد بحجم 500 بيتشارك بين التحميل المسبق والشاشة والقوايم المنسدلة، وكل طالب بياخد أول p_size بتاعه.
     البحث (p_search) والترقيم (p_page>1) بيمرّوا زى ما هم — مفيش عنصر مخفي. */
  var LCACHE=Object.create(null), LINFLIGHT=Object.create(null);
  var LISTS={'rpc_items_list':1,'rpc_customers_list':1,'rpc_suppliers_list':1,'rpc_warehouses_list':1};
  var LMAX=500;
  window.__listStat={miss:0,hit:0,shared:0};
  function rowsOf(v){ return Array.isArray(v)?v:((v&&(v.rows||v.data||v.items))||[]) }
  function shape(v,rows){ if(Array.isArray(v))return rows; if(v&&typeof v==='object'){ var o={}; for(var k in v)o[k]=v[k]; if('rows' in v)o.rows=rows; else if('data' in v)o.data=rows; else if('items' in v)o.items=rows; return o } return rows }
  window.__clearListCache=function(){ LCACHE=Object.create(null); LINFLIGHT=Object.create(null); try{ window.__listClears=(window.__listClears||0)+1 }catch(_){} };
  function isWriteName(n){ try{ var T=window.__RPCT; if(T&&T[n]&&T[n].w) return true }catch(e){} return WRITE.test(n) }
  window.__list=function(name,args,run){
    var nm=String(name||''), a=args||{};
    /* v1357: المسح بأى كتابة — خريطة البرنامج (w:1) + قايمة الأسماء، وكمان عمر أقصى 5 ثوانى للكاش */
    if(isWriteName(nm)){ var w=run(a); try{ w.then(function(){ window.__clearListCache() },function(){}) }catch(e){} return w }
    if(!LISTS[nm]) return window.__dd?window.__dd('rpc:'+nm+':'+JSON.stringify(a),nm,function(){return run(a)}):run(a);
    var q=a.p_search; if(q!=null&&String(q).trim()!=='') return window.__dd?window.__dd('rpc:'+nm+':'+JSON.stringify(a),nm,function(){return run(a)}):run(a);
    if(Number(a.p_page||1)!==1) return window.__dd?window.__dd('rpc:'+nm+':'+JSON.stringify(a),nm,function(){return run(a)}):run(a);
    /* v1272: ممنوع نحقن p_page/p_size فى دالة ما طلبتهمش — rpc_treasury_accounts_list بيرجّع 404 PGRST202 لو اتبعتله */
    if(!('p_size' in a)) return window.__dd?window.__dd('rpc:'+nm+':'+JSON.stringify(a),nm,function(){return run(a)}):run(a);
    var want=Number(a.p_size||0)||20, k='L:'+nm;
    function slice(v){ return shape(v, rowsOf(v).slice(0,want)) }
    var _c=LCACHE[k]; if(_c&&(Date.now()-_c.t)<5000){ window.__listStat.hit++; return Promise.resolve(slice(_c.v)) }
    window.__listStat.miss++;
    var big={}; for(var kk in a)big[kk]=a[kk]; big.p_page=1; big.p_size=LMAX;
    /* v1278: مفيش مشاركة وعد شغّال هنا كمان. */
    var p=window.__dd?window.__dd('rpc:'+nm+':'+JSON.stringify(big),nm,function(){return run(big)}):run(big);
    return p.then(function(v){ LCACHE[k]={v:v,t:Date.now()}; return slice(v) });
  };
  window.__dd=function(key,name,fn){
    var nm=String(name||'');
    /* v1278: تشخيص — أول نداء لكل دالة مراقبة: بدأ إمتى، خلص إمتى، جه من التحميل المسبق ولا من الشاشة. */
    try{
      var WATCH={'rpc_invoices_list':1,'rpc_company_get':1,'rpc_enums':1};
      if(WATCH[nm]){
        window.__rpcTrace=window.__rpcTrace||{};
        if(!window.__rpcTrace[nm]){
          var st=null; try{ st=String((new Error()).stack||'').split('\n').slice(2,4).join(' | ').slice(0,140) }catch(e){}
          var rec={name:nm,start:Math.round(performance.now()),boot:!!window.__bootPhase,caller:st,end:null,ms:null,ok:null};
          window.__rpcTrace[nm]=rec;
          var _r=fn();
          if(_r&&typeof _r.then==='function'){
            return _r.then(function(v){ rec.end=Math.round(performance.now()); rec.ms=rec.end-rec.start; rec.ok=true; return v },
                           function(e){ rec.end=Math.round(performance.now()); rec.ms=rec.end-rec.start; rec.ok=false; throw e });
          }
          rec.end=Math.round(performance.now()); rec.ms=0; rec.ok=true; return _r;
        }
      }
    }catch(e){}
    if(window.__noDedupeFor&&String(window.__noDedupeFor)===nm){ window.__noDedupeFor=null; return fn() }
    /* v1277: شركة/إعدادات مش بتتشارك — لو نداء واحد علّق، التانى بيطلع نداء جديد بدل ما يورّث التعليق. */
    if(nm==='rpc_company_get'||nm==='rpc_enums'||nm==='rpc_me'){ return fn() }
    /* v1356 (قاعدة سيف): كاش القيم للقوايم الأربعة المعروفة بس — أى حاجة تانية بتتنفّذ كل مرة */
    if(isWriteName(nm)||!LISTS[nm]){
      var w=fn(); try{ w.then(function(){ okCache=Object.create(null); window.__netStat.writeClears++ },function(){}) }catch(e){}
      return w;
    }
    var now=Date.now(), c=okCache[key];
    if(c&&now-c.t<3000){ window.__netStat.cache++; return Promise.resolve(c.v) }
    window.__netStat.miss++;
    /* v1278: مفيش مشاركة وعد شغّال — ده كان بينقل التعليق من نداء للى بعده. كاش القيم اللى خلصت بس. */
    return fn().then(function(v){ try{ okCache[key]={t:Date.now(),v:v} }catch(e){} return v });
  };
})();

;

(() => {
const CFG = (function(){ try{ var o=window.__ERP_CFG; if(o&&o.url&&o.key) return {url:String(o.url),key:String(o.key)}; }catch(e){} return {
url: 'https://tmeeujfsjslcbddbhgsd.supabase.co',
key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRtZWV1amZzanNsY2JkZGJoZ3NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzNDAzMDUsImV4cCI6MjExMTkxNjMwNX0.yfILu2vz_P9mkFI7cgZLbq4RR2sP3WEy-zTkwNiPZsE'
}; })();
const SK = 'erp_sess_v1';
let S = null;
const readSess = () => { try { S = JSON.parse(sessionStorage.getItem(SK) || 'null'); } catch (_) { S = null; } return S; };
const writeSess = s => { S = s; try { s ? sessionStorage.setItem(SK, JSON.stringify(s)) : sessionStorage.removeItem(SK); } catch(_){try{window.__swallow&&window.__swallow('L4220',_)}catch(_){}} };
const arErr = (j, status) => {
const m = (j && (j.error_description || j.msg || j.message)) || '';
if (/Invalid login credentials/i.test(m)) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
if (/Email not confirmed/i.test(m)) return 'لازم تأكيد البريد الإلكتروني الأول.';
if (/user is banned|user_banned|banned/i.test(m)) return 'الحساب ده متوقف — كلّم المدير.';
if (/permission denied/i.test(m)) return 'الحساب ده مالوش صلاحية على البيانات دي.';
if (status === 0) return 'مش قادر أوصل للسيرفر. اتأكد من الإنترنت وجرّب تاني.';
return m || ('خطأ من السيرفر (' + status + ').');
};
/* v1178: رسالة خطأ السيرفر — 4xx بيظهر سببه بالعربى ومن غير «جرّب تانى» (إعادة المحاولة مش هتفرق)، والـ5xx والشبكة بس هم اللى فيهم إعادة محاولة. ممنوع SQLSTATE أو اسم دالة أو UUID يظهر. */
const humanErr = (j, status, path) => {
  const raw = String((j && (j.message || j.msg || j.error_description)) || '');
  const code = String((j && j.code) || '');
  const hasAr = /[\u0600-\u06FF]/.test(raw);
  const clean = (t) => String(t || '').replace(/(?:public\.)?rpc_[a-z0-9_]+\s*(?:\([^)]*\))?/gi, 'الدالة').replace(/public\.\s*\([^)]*\)/gi, 'الدالة').replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '').replace(/\(?\b(?:2[0-9]{2}[0-9A-Z]{2}|P0[0-9]{3}|42[0-9A-Z]{3}|PGRST[0-9]+|XX000)\b\)?/g, '').replace(/\s+/g, ' ').trim();
  if (status === 429) return 'الطلبات كتير — استنى ثواني وجرّب تاني.';
  /* v1700 (عيب ١٠٠): PostgREST بيرجّع 500 مع رفض عمل عربى من القاعدة (زي «الوردية مقفولة»)،
     والشرط 5xx كان بيحوّله لـ«السيرفر فيه عطل مؤقت» — فالكاشير يفضل يدوس ويستنى.
     الرسالة العربية بقت تتعرض الأول، والعطل الحقيقى بس هو اللى بياخد الرسالة العامة. */
  if (hasAr) return clean(raw) || raw;
  if (status >= 500) return 'السيرفر فيه عطل مؤقت — جرّب تاني بعد شوية.';
  /* دوال/أعمدة مش موجودة وفك التعارض: الرسالة الأصلية بتفضل لأن الشاشات بتتعرف عليها */
  if (/could not find the function|does not exist|schema cache/i.test(raw) || /^(42883|42P01|42703|PGRST2\d\d)$/.test(code)) return clean(raw) || ('خطأ من السيرفر (' + status + ').');
  /* رفض عمل بنص عربى من القاعدة: بيتعرض زى ما هو */
  if (hasAr) return clean(raw) || raw;
  /* قيود وارتباطات: الشاشات بتترجمها بـ__dbMsg من النص الأصلى */
  /* v1182: التكرار والارتباط بيتترجموا عند المصدر (الرسالة الأصلية فى e.raw والكونسول) */
  /* v1510: الرسالة العامة كانت بتقول «الكود أو الاسم» لأى تكرار — والقيود بتحصل على حقول تانية خالص.
     بقى بيقول اسم القيد الحقيقى اللى القاعدة رفضت عليه، عشان المستخدم يعرف هو بيتعارض على إيه. */
  if (code === '23505' || /duplicate key/i.test(raw)) {
    const _c = (String(raw).match(/unique constraint\s+"([^"]+)"/i) || [])[1] || '';
    return 'القاعدة رفضت: قيمة مكرّرة على قيد فريد' + (_c ? (' — القيد: ' + _c) : '') + '. غيّر القيمة، أو عدّل السجل الموجود بدل ما تضيف واحد جديد.';
  }
  if (code === '23503' || /violates foreign key/i.test(raw)) return /update or delete on table/i.test(raw) ? 'السجل ده مستخدم فى سجلات تانية، فمينفعش يتمسح أو يتغيّر.' : 'القيمة المختارة مش موجودة أو اتمسحت — اختار قيمة تانية.';
  const T = {
    '22P02': 'فيه قيمة اتبعتت للسيرفر مش بالشكل المطلوب، فالعملية ما اتنفذتش. ده عطل فى البرنامج مش فى بياناتك — بلّغ الدعم.',
    '22003': 'فيه رقم أكبر من الحد المسموح.',
    '22001': 'فيه نص أطول من المسموح.',
    '22007': 'تاريخ غير صالح.',
    '22008': 'تاريخ غير صالح.',
    '23502': 'فيه حقل مطلوب فاضى.',
    '23514': 'فيه قيمة خارج الحدود المسموحة.',
    '22012': 'قسمة على صفر فى العملية.',
    'PGRST116': 'السجل المطلوب مش موجود.',
    'PGRST204': 'فيه حقل مش معروف للسيرفر.',
    '57014': 'العملية خدت وقت أطول من المسموح.'
  };
  if (T[code]) return T[code];
  if (status === 404) return 'السجل المطلوب مش موجود.';
  if (status === 409) return 'العملية بتتعارض مع سجل موجود.';
  if (status >= 400) return 'السيرفر رفض العملية (بيانات غير صالحة).';
  return raw || ('خطأ من السيرفر (' + status + ').');
};
async function post(path, body, token) {
const h = { apikey: CFG.key, 'Content-Type': 'application/json' };
if (token) h.Authorization = 'Bearer ' + token;
let r;
try { r = await fetch(CFG.url + path, { method: 'POST', headers: h, body: JSON.stringify(body || {}) }); }
catch (e) { throw new Error(arErr(null, 0)); }
let j = null; try { j = await r.json(); } catch(_){try{window.__swallow&&window.__swallow('L4235',_)}catch(_){}}
return { ok: r.ok, status: r.status, data: j };
}
async function login(email, password) {
const r = await post('/auth/v1/token?grant_type=password', { email: email, password: password });
if (!r.ok || !r.data || !r.data.access_token) throw new Error(arErr(r.data, r.status));
writeSess({
access_token: r.data.access_token,
refresh_token: r.data.refresh_token,
expires_at: Date.now() + ((r.data.expires_in || 3600) * 1000),
user: r.data.user || null
});
return S;
}
async function refresh() {
if (!S || !S.refresh_token) throw new Error('انتهت الجلسة. سجّل الدخول تاني.');
const r = await (async function(){ try{ return await post('/auth/v1/token?grant_type=refresh_token', { refresh_token: S.refresh_token }); }catch(e){ var _ne=new Error(String((e&&e.message)||e)); _ne.__net=1; throw _ne; } })();
if (!r.ok || !r.data || !r.data.access_token) { writeSess(null); throw new Error(arErr(r.data, r.status)); }
writeSess({
access_token: r.data.access_token,
refresh_token: r.data.refresh_token || S.refresh_token,
expires_at: Date.now() + ((r.data.expires_in || 3600) * 1000),
user: r.data.user || S.user
});
return S;
}
const PRE = new Map();
function afterLogin(path, opt) {
  const k = path + '|' + JSON.stringify(opt.body || {});
  if (!PRE.has(k)) PRE.set(k, new Promise((res, rej) => {
    (function wait() { if (!S) return setTimeout(wait, 250); PRE.delete(k); call(path, opt).then(res, rej); })();
  }));
  return PRE.get(k);
}
async function call(path, opt) {
opt = opt || {};
/* v822: شاشة مقفولة = صفر نداء شبكة. الحارس قبل أى fetch وقبل أى refresh. */
try{ var _cr=String(typeof ROUTE!=='undefined'?(ROUTE||''):'');
 if(_cr&&window.__closedScreens&&window.__closedScreens[_cr]){
  window.__closedSkips=(window.__closedSkips||0)+1;
  setTimeout(function(){try{window.__closedPaint&&window.__closedPaint()}catch(_){}},0);
  return {ok:false,__closed:1,message:'الشاشة دي مش متاحة دلوقتى.',rows:[]};
 } }catch(_){}
if (!S) {
  /* v1528: قراءة قبل الدخول تستنى الجلسة وتتنفذ مرة واحدة (نفس النداء بيتشارك). أى كتابة بترفض زى ما هى. */
  if (!opt.method || /^\/rest\/v1\/rpc\/rpc_(me|company_get|enums|accounts_tree|lookup_values|[a-z0-9_]+_list)$/.test(path)) return afterLogin(path, opt);
  throw new Error('محتاج تسجيل دخول.');
}
if (S.expires_at && Date.now() > S.expires_at - 30000) { try { await refresh(); } catch (_e) { if (_e && _e.__net) { throw new Error(arErr(null, 0)); } writeSess(null); showLogin('انتهت الجلسة. سجّل الدخول تاني.'); throw new Error('انتهت الجلسة.'); } }
const h = { apikey: CFG.key, Authorization: 'Bearer ' + S.access_token };
if (opt.body) h['Content-Type'] = 'application/json';
let r;
try { r = await fetch(CFG.url + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined }); }
catch (e) { throw new Error(arErr(null, 0)); }
let j = null; try { j = await r.json(); } catch(_){try{window.__swallow&&window.__swallow('L4270',_)}catch(_){}}
const _msg = String((j && (j.message || j.error_description || j.hint)) || '');
const _code = (j && j.code) || '';
const _perm = (_code === '42501') || /permission denied|insufficient privilege|not authorized|row-level security/i.test(_msg);
if (_perm) { var _pe = new Error('مالكش صلاحية على العملية دي'); _pe.__printed = true; throw _pe }
if ((r.status === 401 || r.status === 403) && !opt.__retried) {
  try { await refresh(); } catch (e) { writeSess(null); showLogin('انتهت الجلسة. سجّل الدخول تاني.'); throw new Error('انتهت الجلسة. سجّل الدخول تاني.'); }
  const o2 = Object.assign({}, opt, { __retried: 1 });
  return call(path, o2);
}
if (!r.ok) { var _er = new Error(humanErr(j, r.status, path) || arErr(j, r.status) || ('خطأ ' + r.status)); try{ _er.raw = String((j && (j.message || j.msg || j.error_description)) || ''); _er.status = r.status; _er.code = String((j && j.code) || ''); _er.body = j; _er.__printed = true; if (r.status >= 400 && r.status < 500) _er.__noRetry = true; }catch(_x){} try{ console.warn('[rpc-error]', path, r.status, _er.code, _er.raw) }catch(_y){} throw _er }
try{ window.__rpcSettled&&window.__rpcSettled(true) }catch(_){}
return j;
}
const rpc = (name, args) => { const run=(aa)=>call('/rest/v1/rpc/' + name, { method: 'POST', body: aa || {} }); return window.__list?window.__list(name, args||{}, run):(window.__dd?window.__dd('rpc:'+name+':'+JSON.stringify(args||{}), name, ()=>run(args)):run(args)) };
const table = (t, q) => { const _f=()=>call('/rest/v1/' + t + (q ? '?' + q : '')); return window.__dd?window.__dd('tbl:'+t+':'+String(q||''), t, _f):_f() };
window.SB = { cfg: CFG, login: login, logout: () => { writeSess(null); showLogin(''); }, refresh: refresh, rpc: rpc, table: table, call: call, session: () => S, signedIn: () => !!S };
/* v855: أي نداء فاشل بيبان للمستخدم — ممنوع الفشل يتحوّل لقايمة فاضية في صمت */
(function(){
 if(window.__v855rpc)return; window.__v855rpc=1;
 var seen={};
 window.__normErr=function(e){
  var m='';
  try{
   if(e&&typeof e==='object'){
    m=e.message||(e.error&&(e.error.message||e.error))||e.details||e.hint||e.statusText||'';
    if(typeof m!=='string')m='';
   } else if(typeof e==='string'){ m=e }
  }catch(x){}
  m=String(m||'').trim();
  if(!m||m==='true'||m==='[object Object]'||m==='undefined'||m==='null')m='خطأ غير معروف';
  return m;
 };
 window.__errKey=function(name,err){ return window.__normErr(err) };
 window.__errClaim=function(name,err){ try{ window.__errClaimed=window.__errKey(name,err) }catch(e){} };
 window.__bizMsg=function(m){
  return /بالفعل|مينفعش|مش هينفع|مش ممكن|غير كاف|غير كافية|مقفول|مقفولة|مرتبط|لا يمكن|لازم الأول|مسجل من قبل|موجود بالفعل/.test(String(m||''));
 };
 window.__rpcFail=function(name,err){
  var msg=window.__normErr(err);
  /* v1194: قبل الدخول كل نداء بيرجع 401 — يتسجل فى الكونسول ويتعد، مش إشعار للمستخدم */
  try{
   var _lgw=document.getElementById('lgw');
   var _sn=(window.SB&&typeof SB.signedIn==='function')?SB.signedIn():false;
   if(_lgw||!_sn){ window.__preLoginFails=(window.__preLoginFails||0)+1; try{ console.info('[v1194] نداء فاشل قبل الدخول:',name,msg) }catch(e){} return }
  }catch(e){}
  /* v861: رفض عمل مشروع (مسير موجود · وردية مقفولة · رصيد مش كفاية) — مش عطل نظام */
  if(window.__bizMsg(msg)){
   try{ console.info('[v861] رفض عمل:',name,msg) }catch(e){}
   try{
    var h0=document.getElementById('v861biz');
    if(!h0){ h0=document.createElement('div'); h0.id='v861biz';
     h0.style.cssText='position:fixed;left:12px;bottom:12px;z-index:9998;max-width:420px';
     document.body.appendChild(h0); }
    h0.innerHTML='';
    var it0=document.createElement('div');
    it0.style.cssText='background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;padding:9px 12px;border-radius:10px;font-size:12.5px;line-height:1.8';
    it0.textContent=msg;
    h0.appendChild(it0);
    setTimeout(function(){try{if(it0.parentNode)it0.remove()}catch(e){}},7000);
   }catch(e){}
   return;
  }
  var key=msg;
  try{ console.error('[v855] فشل نداء',name,msg) }catch(e){}
  /* لو الشاشة بتعرض نفس الفشل في مكانه، مفيش إشعار عائم تاني */
  if(window.__errClaimed===key)return;
  var now=Date.now();
  if(seen[key]&&(now-seen[key])<8000)return;
  seen[key]=now;
  /* التأجيل دورة واحدة: لو الشاشة عرضت نفس الفشل في مكانه، مفيش إشعار عائم */
  setTimeout(function(){ if(window.__errClaimed===key)return; showFloat(name,msg) },0);
  /* v858: ممنوع أي نافذة تفضل على «بيتم التحميل…» بعد فشل النداء */
  setTimeout(function(){ try{ window.__sweepStuck&&window.__sweepStuck(name,msg) }catch(e){} },900);
 };
 window.__sweepStuck=function(name,msg){
  try{
   var hosts=[].slice.call(document.querySelectorAll('.over,.modal,#depOv,#v707dlg,#v852dlg'));
   hosts.forEach(function(h){
    if(!h||h.offsetParent===null&&h.tagName!=='BODY')return;
    var nodes=[].slice.call(h.querySelectorAll('div,span,p,td'));
    nodes.forEach(function(n){
     if(n.children.length)return;
     var t=String(n.textContent||'').trim();
     if(t.indexOf('بيتم التحميل')<0&&t.indexOf('بيتم تحميل')<0)return;
     n.style.color='#991b1b';
     n.textContent='تعذّر التحميل — '+String(msg||'من غير نص خطأ').replace(/rpc_[a-z0-9_]+/gi,'');
    });
   });
  }catch(e){}
 };
 window.showFloat=function(name,msg){
  /* v1089: رفض عمل بنص عربى من القاعدة مش عطل تحميل — مفيش إشعار عام معاه */
  try{ var _tf=String(msg==null?'':msg); if(/[\u0600-\u06FF]/.test(_tf)&&!/Failed to fetch|NetworkError|Load failed|PGRST|does not exist|timeout|ERR_/i.test(_tf))return }catch(_){}
  try{
   var host=document.getElementById('v855net');
   if(!host){
    host=document.createElement('div'); host.id='v855net';
    host.style.cssText='position:fixed;left:12px;bottom:12px;z-index:9999;max-width:420px';
    document.body.appendChild(host);
   }
   /* إشعار واحد بس — بيتبدّل مش بيتكدّس */
   try{ console.warn('[v945]',name,msg) }catch(e){}
   host.innerHTML='';
   var it=document.createElement('div');
   it.style.cssText='background:#7f1d1d;color:#fff;padding:9px 12px;border-radius:10px;font-size:12.5px;line-height:1.8;box-shadow:0 6px 20px rgba(0,0,0,.2)';
   it.innerHTML='<b>تعذّر تحميل البيانات</b><br><span>جرّب تانى بعد شوية.</span>';
   host.appendChild(it);
   setTimeout(function(){try{if(it.parentNode)it.remove()}catch(e){}},9000);
  }catch(e){}
 };
 var wrap=function(fn,label){
  return function(){
   var nm=String(arguments[0]==null?label:arguments[0]);
   var p=fn.apply(null,arguments);
   try{ if(p&&typeof p.then==='function'){ p.then(null,function(e){ try{window.__rpcFail(nm,e)}catch(_){} }) } }catch(e){}
   return p;
  };
 };
 /* v862: لو PostgREST رفض أسماء البارامترات، بنسجّل النداء وبارامتراته بالحرف.
   v1185: مفيش إعادة محاولة بدون بارامترات — النداء الغلط لازم يفشل بصوت عالى،
   لأن المحاولة التانية كانت بتخبى عدم تطابق التوقيع وتخليه يبان شغال. */
 var wrapRpc=function(fn){
  return function(name,args){
   var nm=String(name);
   var p;
   try{ p=fn.apply(null,arguments) }catch(e){ throw e }
   var q=p.catch(function(e){
    var msg=String((e&&(e.message||e.details||e.hint))||'');
    if(/could not find the function/i.test(msg)){
     try{ console.error('[v862] بارامترات مرفوضة:',nm,JSON.stringify(args||{})) }catch(_){}
     if(/_list$/i.test(nm)){
      try{ window.__badArgs=window.__badArgs||{}; window.__badArgs[nm]=args||{} }catch(_){}
     }
    }
    throw e;
   });
   try{ q.then(null,function(e){ try{window.__rpcFail(nm,e)}catch(_){} }) }catch(e){}
   return q;
  };
 };
 window.SB.rpc=wrapRpc(window.SB.rpc);
 window.SB.table=wrap(window.SB.table,'table');
 window.SB.call=wrap(window.SB.call,'call');
})();
const CSS = 'position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(160deg,#eef4fd,#f7f9fd 55%,#eaf1fb)';
function showLogin(msg) {
document.documentElement.classList.add('locked');
let w = document.getElementById('lgw');
if (!w) {
w = document.createElement('div');
w.id = 'lgw';
w.setAttribute('dir', 'rtl');
w.style.cssText = CSS;
w.innerHTML =
'<div style="width:min(400px,100%);background:#fff;border:1px solid var(--line);border-radius:16px;box-shadow:0 18px 48px #18202f1f;padding:26px">' +
'<div style="display:flex;align-items:center;gap:10px;margin-bottom:18px">' +
'<span style="width:40px;height:40px;border-radius:12px;background:var(--on);color:var(--pri);display:grid;place-items:center">' +
'<svg class="i" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.6" y="10.4" width="14.8" height="9.6" rx="2.6"/><path d="M8.1 10.4V7.7a3.9 3.9 0 0 1 7.8 0v2.7"/></svg>' +
'</span>' +
'<div><b style="display:block;font-size:15px">تسجيل الدخول</b><small style="color:var(--mut);font-size:11px">ادخل بحساب الشركة عشان تفتح البرنامج</small></div>' +
'</div>' +
'<div class="field2" style="margin-bottom:10px"><label>البريد الإلكتروني *</label><input class="ctl" id="lg-email" type="email" dir="ltr" autocomplete="username" placeholder="name@example.com"></div>' +
'<div class="field2" style="margin-bottom:6px"><label>كلمة المرور *</label><input class="ctl" id="lg-pass" type="password" dir="ltr" autocomplete="current-password" placeholder="••••••••"></div>' +
'<div id="lg-err" style="color:var(--red);font-size:11.5px;min-height:18px;margin-bottom:8px"></div>' +
'<button type="button" class="b p" id="lg-go" style="width:100%;height:38px;border-radius:10px">دخول</button>' +
'</div>';
document.body.appendChild(w);
const go = async () => {
const e = document.getElementById('lg-email').value.trim();
const p = document.getElementById('lg-pass').value;
const err = document.getElementById('lg-err');
const btn = document.getElementById('lg-go');
err.textContent = '';
if (!e) { err.textContent = 'اكتب البريد الإلكتروني.'; return; }
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { err.textContent = 'البريد الإلكتروني مش صحيح.'; return; }
if (!p) { err.textContent = 'اكتب كلمة المرور.'; return; }
btn.disabled = true; btn.textContent = 'بيدخل...';
try {
await login(e, p);
hideLogin();
if (window.__afterLogin) window.__afterLogin();
} catch (ex) {
err.textContent = ex.message;
} finally { btn.disabled = false; btn.textContent = 'دخول'; }
};
document.getElementById('lg-go').addEventListener('click', go);
w.addEventListener('keydown', ev => { if (ev.key === 'Enter') go(); });
}
const e = document.getElementById('lg-err');
if (e && msg) e.textContent = msg;
const em = document.getElementById('lg-email');
if (em) setTimeout(() => em.focus(), 60);
}
function hideLogin() {
try{ if(!S) return; }catch(_){ return; }
document.documentElement.classList.remove('locked');
const w = document.getElementById('lgw'); if (w) w.remove();
}
try{ window.showLogin = showLogin; window.hideLogin = hideLogin; }catch(e){try{window.__swallow&&window.__swallow('Lv874login',e)}catch(_){}}
try{
 const _hideLogin = hideLogin;
 window.hideLogin = function(){ try{ if(!S) return; }catch(_){ return; } return _hideLogin.apply(this,arguments); };
}catch(e){try{window.__swallow&&window.__swallow('Lv874hide',e)}catch(_){}}
readSess();
const st = document.createElement('style');
st.textContent = 'html.locked body{overflow:hidden}html.locked #app,html.locked #nav{filter:blur(2px);visibility:hidden!important}';
document.head.appendChild(st);
window.__afterLogin = () => { if (typeof openRoute === 'function' && typeof ROUTE !== 'undefined' && ROUTE) { try { openRoute(ROUTE); } catch(_){try{window.__swallow&&window.__swallow('L4343',_)}catch(_){}} } };
if (!S) showLogin(''); else hideLogin();
window.__sbReady = true;
})();

;

/* v874: حاجز الجلسة قبل أى رسم + شاشة «جارى تهيئة الشركة» + تحميل تدريجى */
(function(){
 if(window.__v874gate)return; window.__v874gate=1;
 var SK='erp_sess_v1';
 function sess(){try{return JSON.parse(sessionStorage.getItem(SK)||'null')}catch(e){return null}}
 var st=document.createElement('style');
 st.textContent='html.nosess #app,html.nosess #nav{display:none!important}html.nosess body{overflow:hidden}'
  +'@keyframes v880ping{from{transform:translateX(0)}to{transform:translateX(67px)}}';
 document.head.appendChild(st);
 function lock(on){try{document.documentElement.classList[on?'add':'remove']('nosess')}catch(e){}}
 lock(!sess());
 /* مفيش جلسة = مفيش رسم: أى محاولة فتح مسار بتترفض (حتى لو openRoute اتعرف بعدنا) */
 var _or=window.openRoute||null;
 function wrapOr(fn){
  var w=function(){
   if(!sess()){try{window.showLogin&&window.showLogin('');}catch(e){} return;}
   return fn.apply(this,arguments);
  };
  try{w.__v874=1}catch(e){}
  return w;
 }
 try{
  Object.defineProperty(window,'openRoute',{configurable:true,enumerable:true,
   get:function(){ if(!_or)return _or; if(_or.__v874)return _or; var w=wrapOr(_or); try{_or=w}catch(e){} return w; },
   set:function(v){ _or=v; }
  });
 }catch(e){
  if(typeof _or==='function'){ try{window.openRoute=wrapOr(_or)}catch(_){} }
 }
 /* لو حاجة شالت شاشة الدخول من غير جلسة، بترجع تظهر */
 try{
  var _mo=new MutationObserver(function(){
   try{ if(!sess()&&!document.getElementById('lgw')){ window.showLogin&&window.showLogin(''); } }catch(e){}
  });
  _mo.observe(document.body,{childList:true});
 }catch(e){}
 /* v1501: شاشة السبلايش القديمة (v874) اتشالت من البيلد — كل عناصرها (#v874splash · #v874bar ·
    #v874err · #v874again · #v874co · #v874logo) مابتتعملش فى أى مكان، فالدوال اللى كانت بتلمسها
    (splash · fail · hideSplash) اتشالت هى كمان. حاجز الجلسة (_v874gate) وتحميل CORE زى ما هما. */
 var CORE=[
  ['rpc_company_get',{},'بنجهّز بيانات الشركة…'],
  ['rpc_lookup_values',{},'بنجهّز القوايم المرجعية…'],
  ['rpc_accounts_tree',{},'بنجهّز دليل الحسابات…'],
  ['rpc_warehouses_list',{p_search:null,p_page:1,p_size:200},'بنجهّز المخازن…'],
  ['rpc_treasury_accounts_list',{p_include_inactive:false},'بنجهّز الخزائن…'],
  ['rpc_customers_list',{p_search:null,p_page:1,p_size:200},'بنجهّز العملاء…'],
  ['rpc_suppliers_list',{p_search:null,p_page:1,p_size:200},'بنجهّز الموردين…'],
  ['rpc_items_list',{p_search:null,p_category_code:null,p_warehouse_id:null,p_status:null,p_low_stock:null,p_sort:null,p_dir:null,p_page:1,p_size:300,p_supplier_id:null,p_code:null,p_after_code:null},'بنجهّز الأصناف…']
 ];
 function runCoreParallel(onCompany){
  var bad=[];
  CORE.forEach(function(c){
   var t0=Date.now();
   var p; try{p=SB.rpc(c[0],c[1])}catch(e){p=Promise.reject(e)}
   /* v1523: سقف زمنى 10 ثوانى لكل نداء مبدئى — لو عدّى نكمّل من غيره ونسجّله */
   p=Promise.race([Promise.resolve(p), new Promise(function(_,rej){
     setTimeout(function(){
       try{ window.__slowCalls=window.__slowCalls||[]; window.__slowCalls.push({n:c[0],ms:Date.now()-t0,timeout:1,at:new Date().toISOString().slice(11,19)}); if(window.__slowCalls.length>20)window.__slowCalls.shift() }catch(e){}
       var er=new Error('انتهت المهلة: '+c[0]); er.__timeout=1; rej(er);
     },25000);
   })])
   Promise.resolve(p).then(function(v){
    try{(window.__coreTimes=window.__coreTimes||[]).push({n:c[0],ms:Date.now()-t0})}catch(e){}
    if(c[0]==='rpc_company_get'&&onCompany)try{onCompany(v)}catch(e){}
   }).catch(function(e){
    bad.push(c[0]);
    try{(window.__coreTimes=window.__coreTimes||[]).push({n:c[0],ms:Date.now()-t0,fail:1,timeout:(e&&e.__timeout)?1:0})}catch(e2){}
    try{ if(e&&e.__timeout) window.__v1523slowHint&&window.__v1523slowHint(c[0]) }catch(e2){}
    if(c[0]==='rpc_company_get'&&onCompany)try{onCompany(null)}catch(e){}
   });
  });
  return {bad:bad};
 }
 function begin(){
  var _done=false;
  function finishFast(v){
   if(_done)return; _done=true;
   try{ if(typeof window.openRoute==='function'){ var _lr=window.__lastRoute; if(String(_lr)==='pos-screen')_lr='overview'; window.openRoute(_lr||'dashboard'); } }catch(e){}
  }
  setTimeout(function(){finishFast(null)},900);
  runCoreParallel(finishFast);
 }
 var _after=window.__afterLogin;
 window.__afterLogin=function(){
  try{sessionStorage.removeItem('erp_booted')}catch(e){}
  lock(false);
  try{ if(typeof _after==='function') _after(); }catch(e){}
  begin();
 };
 if(sess()){ begin(); } else { lock(true); }
})();

;

(() => {
const money = x => {
if (x === null || x === undefined || x === '') return 'لم يُسجَّل';
const n = Number(x);
if (!isFinite(n)) return String(x);
const t = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
return n < 0 ? '(' + t + ')' : t; }; const esc = x => String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const val = id => { const el = document.getElementById(id); return el ? (el.value || '').trim() : ''; };
const today = () => window.__todayLocal();
const yearStart = () => today().slice(0, 4) + '-01-01';
const box = () => document.getElementById('repBody');
const fail = msg => { const b = box(); if (b) b.innerHTML = '<div style="color:#dc2626;font-size:12.5px;padding:12px 0">' + esc(msg) + '</div>'; };
const loading = () => { const b = box(); if (b) b.innerHTML = '<div class="mut" style="padding:18px 0;text-align:center">بيتم تحميل التقرير…</div>'; };
const empty = msg => { const b = box(); if (b) b.innerHTML = '<div class="mut" style="padding:26px 0;text-align:center">' + esc(msg) + '</div>'; };
const dateFields = (id1, id2) => {
const f = (lab, id, v) => '<div class="field2"><label>' + lab + '</label><input class="ctl" type="date" id="' + id + '" value="' + v + '"></div>';
return id2 ? f('من تاريخ', id1, yearStart()) + f('حتى تاريخ', id2, today()) : f('حتى تاريخ', id1, today());
};
const head = (title) => '<div class="phead"><div class="ptitle"><button class="b sq g" data-crumb="reports" aria-label="رجوع">رجوع</button><h2>' + title + '</h2></div>'
+ '<div class="acts"><button class="b p" id="repRun">عرض التقرير</button></div></div>';
function trialBalance() {
const _iso=x=>(window.toISODate?window.toISODate(x):x);
const from = _iso(val('rtb-from')), to = _iso(val('rtb-to'));
if (!from || !to) return fail('التاريخين إلزاميين، الدالة بترفض النداء من غيرهم.');
loading();
SB.rpc('rpc_trial_balance', { p_start_date: from, p_end_date: to }).then(res => {
const rows = window.__rowsOf(res);
const tot = (res && res.totals) || {};
const balanced = res && res.balanced;
if (!rows.length) return empty('مفيش حسابات اتحركت في الفترة دي.');
const body = rows.map(r => '<tr>'
+ '<td dir="ltr" style="text-align:start">' + esc(r.accountCode) + '</td>'
+ '<td>' + esc(r.accountName) + '</td>'
+ '<td class="mut">' + esc(r.accountType) + '</td>'
+ '<td dir="ltr" style="text-align:end">' + money(r.prevDebit) + '</td>'
+ '<td dir="ltr" style="text-align:end">' + money(r.prevCredit) + '</td>'
+ '<td dir="ltr" style="text-align:end">' + money(r.periodDebit) + '</td>'
+ '<td dir="ltr" style="text-align:end">' + money(r.periodCredit) + '</td>'
+ '<td dir="ltr" style="text-align:end">' + money(r.finalDebit) + '</td>'
+ '<td dir="ltr" style="text-align:end">' + money(r.finalCredit) + '</td>'
+ '</tr>').join('');
const tcell = (label, v) => '<td dir="ltr" style="text-align:end"><div class="mut" style="font-size:10px;font-weight:400;white-space:nowrap">' + label + '</div><bdi>' + money(v) + '</bdi></td>';
const trow = '<tr style="font-weight:700;background:#f8fafc">'
+ '<td colspan="3">الإجماليات</td>'
+ tcell('رصيد افتتاحي — مدين', tot.prevDebit)
+ tcell('رصيد افتتاحي — دائن', tot.prevCredit)
+ tcell('حركة الفترة — مدين', tot.periodDebit)
+ tcell('حركة الفترة — دائن', tot.periodCredit)
+ tcell('الرصيد النهائي — مدين', tot.finalDebit)
+ tcell('الرصيد النهائي — دائن', tot.finalCredit)
+ '</tr>';
var _fd = tot.finalDebit, _fc = tot.finalCredit;
var _diffKnown = (_fd != null && _fd !== '' && isFinite(Number(_fd)) && _fc != null && _fc !== '' && isFinite(Number(_fc)));
const diff = _diffKnown ? (Number(_fd) - Number(_fc)) : null;
const badge = (_diffKnown === false)
? '<span style="color:#b45309;font-size:12px;font-weight:600">مش قادر أتحقق من التوازن — الإجماليات ناقصة</span>'
: (balanced === true
? '<span style="color:#047857;font-size:12px;font-weight:600">متوازن: إجمالي المدين = إجمالي الدائن</span>'
: (balanced === false
? '<span style="color:#dc2626;font-size:12px;font-weight:600">غير متوازن، الفرق: ' + money(diff) + ' (مدين − دائن)</span>'
: '<span class="mut" style="font-size:12px">الدالة مرجّعتش حالة التوازن</span>'));
box().innerHTML = '<div style="margin-bottom:10px">' + badge + '</div>'
+ '<div class="tw"><table style="min-width:900px"><thead><tr>'
+ '<th>كود الحساب</th><th>الحساب</th><th>النوع</th>'
+ '<th>رصيد افتتاحي — مدين</th><th>رصيد افتتاحي — دائن</th>'
+ '<th>حركة الفترة — مدين</th><th>حركة الفترة — دائن</th>'
+ '<th>الرصيد النهائي — مدين</th><th>الرصيد النهائي — دائن</th>'
+ '</tr></thead><tbody>' + body + trow + '</tbody></table></div>'
+ '<div data-tb-sum416="1" class="card sec" style="margin-top:10px;font-size:13px;line-height:1.9">'
+ '<div><b>حركة الفترة:</b> مدين <bdi dir="ltr">' + money(tot.periodDebit) + '</bdi> / دائن <bdi dir="ltr">' + money(tot.periodCredit) + '</bdi></div>'
+ '<div><b>الرصيد النهائي:</b> مدين <bdi dir="ltr">' + money(tot.finalDebit) + '</bdi> / دائن <bdi dir="ltr">' + money(tot.finalCredit) + '</bdi></div>'
+ '<div class="mut" style="font-size:11.5px">حركة الفترة = مجموع المدين والدائن اللي اتحركوا في الفترة. الرصيد النهائي = صافي رصيد كل حساب بعد الحركة. الرقمين مش لازم يتساووا.</div>'
+ '</div>'
+ '<div class="mut" style="font-size:11px;margin-top:8px">' + rows.length + ' حساب اتحرك في الفترة · من ' + esc(from) + ' إلى ' + esc(to) + '</div>';
}).catch(e => fail('مش قادر أجيب التقرير: ' + ((e && e.message) || 'خطأ غير معروف')));
}
function balanceSheet() {
const asOf = (window.toISODate?window.toISODate(val('rbs-date')):val('rbs-date'));
if (!asOf) return fail('التاريخ إلزامي، الدالة بترفض النداء من غيره.');
loading();
SB.rpc('rpc_balance_sheet', { p_as_of: asOf }).then(res => {
const __a=window.__rowsOf({rows:(res&&res.assets)}), __l=window.__rowsOf({rows:(res&&res.liabilities)}), __e=window.__rowsOf({rows:(res&&res.equity)});
const assets = __a, liab = __l, eq = __e;
const re = res ? res.retainedEarnings : null;
if (!assets.length && !liab.length && !eq.length) return empty('مفيش أرصدة في التاريخ ده.');
/* v741: إجمالي بيتجاهل صف ساكت ممنوع — أي صف رصيده null بيوقف الرقم ويبان تنبيه */
const sumInfo = arr => { var miss = 0, tot = 0; (arr || []).forEach(function (x) { var v = x && x.balance; if (v == null || v === '' || !isFinite(Number(v))) miss++; else tot += Number(v); }); return { tot: tot, miss: miss }; };
const sum = arr => sumInfo(arr).tot;
const totCell = si => si.miss ? ('<bdi>لم يُسجَّل</bdi> <span style="color:#b45309;font-weight:700;font-size:11.5px">⚠ ' + si.miss + ' صف بدون رصيد</span>') : money(si.tot);
const sec = (title, arr, extra) => {
const nm = n => (String(n) === 'أرباح محتجزة' ? 'أرباح محتجزة مدوّرة' : n);
const rows = arr.map(x => '<tr><td>' + esc(nm(x.name)) + '</td><td dir="ltr" style="text-align:end">' + money(x.balance) + '</td></tr>').join('');
var _si = sumInfo(arr);
var _eMiss = (extra === null) ? 1 : 0;
var tot = '<tr style="font-weight:700;background:#f8fafc"><td>إجمالي ' + title + '</td><td dir="ltr" style="text-align:end">' + totCell({ tot: _si.tot + (Number(extra) || 0), miss: _si.miss + _eMiss }) + '</td></tr>';
return '<div class="card sec" style="margin-bottom:14px"><h4>' + title + '</h4>'
+ '<div class="tw"><table><thead><tr><th>البند</th><th>الرصيد</th></tr></thead><tbody>'
+ (rows || '<tr><td colspan="2" class="mut" style="text-align:center">مفيش بنود</td></tr>')
+ (Number(extra) ? '<tr><td>نتيجة العام الحالي (غير مقفلة)</td><td dir="ltr" style="text-align:end">' + money(extra) + '</td></tr>' : '')
+ tot + '</tbody></table></div></div>';
};
var _sA = sumInfo(assets), _sL = sumInfo(liab), _sE = sumInfo(eq);
var _reNull = (re == null || re === '' || !isFinite(Number(re)));
const tA = _sA.tot, tL = _sL.tot, tE = _sE.tot + (_reNull ? 0 : Number(re));
var _allKnown = (_sA.miss + _sL.miss + _sE.miss + (_reNull ? 1 : 0)) === 0;
const okEq = _allKnown && Math.abs(tA - (tL + tE)) < 0.01;
/* v740: نتيجة الفترة فوق الميزانية — الرقم يبان من أول نظرة */
var _re = Number(re) || 0;
var _resLbl = (Math.abs(_re) < 0.005) ? 'نتيجة الفترة: صفر'
 : (_re < 0 ? ('نتيجة الفترة: خسارة ' + money(Math.abs(_re)) + ' ج.م') : ('نتيجة الفترة: ربح ' + money(_re) + ' ج.م'));
var _resBan = '<div class="card sec" style="margin-bottom:14px;background:#f8fafc;border:1px solid #e2e8f0"><b style="font-size:15px">' + _resLbl + '</b>'
 + '<div class="mut" style="font-size:11.5px;margin-top:4px">محسوبة من إجمالي الإيرادات ناقص المصروفات حتى ' + esc(asOf) + '</div></div>';
box().innerHTML = _resBan + sec('الأصول', assets, 0)
+ sec('الخصوم', liab, 0)
+ sec('حقوق الملكية', eq, _reNull ? null : (Number(re) || 0))
+ '<div class="card sec" style="border-inline-start:4px solid ' + (okEq ? '#047857' : '#dc2626') + '">'
+ '<div style="font-size:13px">إجمالي الأصول <b dir="ltr">' + money(tA) + '</b> '
+ (okEq ? '=' : '≠') + ' إجمالي الخصوم <b dir="ltr">' + money(tL) + '</b> + حقوق الملكية والأرباح المحتجزة <b dir="ltr">' + money(tE) + '</b></div>'
+ '<div style="font-size:11.5px;margin-top:6px;color:' + (okEq ? '#047857' : '#dc2626') + '">'
+ (!_allKnown ? 'مش قادر أتحقق من التوازن — فيه صفوف بدون رصيد، والإجمالي مش كامل.' : (okEq ? 'المعادلة متوازنة.' : 'المعادلة مش متوازنة، الفرق ' + money(tA - (tL + tE)) + '، لازم يتراجع.'))
+ '</div></div>'
+ '<div class="mut" style="font-size:11px">حتى ' + esc(asOf) + '</div>';
}).catch(e => fail('مش قادر أجيب الميزانية: ' + ((e && e.message) || 'خطأ غير معروف')));
}
function incomeStatement() {
const _iso=x=>(window.toISODate?window.toISODate(x):x);
const from = _iso(val('ris-from')), to = _iso(val('ris-to'));
if (!from || !to) return fail('التاريخين إلزاميين، الدالة بترفض النداء من غيرهم.');
loading();
SB.rpc('rpc_income_statement', { p_start: from, p_end: to }).then(res => {
if (!res || typeof res !== 'object') return empty('الدالة مرجّعتش بيانات للفترة دي.');
const g = k => res[k];
var _anyData=[g('totalSales'),g('cogs'),g('grossProfit'),g('totalRevenue'),g('operatingExpenses'),g('inventoryAdjustments'),g('totalExpenses'),g('netProfit'),g('otherRevenue')].some(function(x){return x!=null&&x!==''&&isFinite(Number(x))&&Number(x)!==0});
/* v767: كل الأرقام صفر = مفيش بيانات — مش «صفر» */
const line = (label, v, o) => {
o = o || {};
const strong = o.strong ? 'font-weight:700;' : '';
const bg = o.strong ? 'background:#f8fafc;' : '';
const col = o.color ? 'color:' + o.color + ';' : '';
return '<tr style="' + strong + bg + '"><td>' + esc(label) + '</td><td dir="ltr" style="text-align:end;' + col + '">' + money(_anyData ? v : null) + '</td></tr>';
};
let rows = '';
if(!_anyData){rows += '<tr><td colspan="2" style="background:#fff7ed;color:#9a3412;padding:10px 12px;font-size:12.5px">مفيش حركات في الفترة من '+esc(fmtDate(from))+' إلى '+esc(fmtDate(to))+' — الأرقام هتظهر أول ما تترحّل قيود.</td></tr>'}
rows += line('إيرادات المبيعات', g('totalSales'));
rows += line('(−) تكلفة المبيعات', g('cogs'));
rows += line('= مجمل الربح', g('grossProfit'), { strong: true });
rows += line('(+) إيرادات أخرى', g('otherRevenue'));
rows += line('= إجمالي الإيرادات', g('totalRevenue'), { strong: true });
rows += line('(−) مصروفات تشغيل', g('operatingExpenses'));
rows += line('(±) تسويات مخزون', g('inventoryAdjustments'));
rows += line('= إجمالي المصروفات', g('totalExpenses'), { strong: true });
var _np=g('netProfit');
if(_np==null||_np==='') _np=g('netProfitBeforeTax');
if(_np==null||_np===''){var _tr=g('totalRevenue'),_te=g('totalExpenses');if(_tr!=null||_te!=null){_np=Number(_tr||0)-Number(_te||0)}}
rows += line('= صافي الربح', _np, { strong: true, color: Number(_np) < 0 ? '#dc2626' : '#047857' });

box().innerHTML = '<div class="card sec"><h4>قائمة الدخل</h4>'
+ '<div class="tw"><table style="min-width:520px"><thead><tr><th>البند</th><th>المبلغ</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>'
+ '<div class="mut" style="font-size:11px;margin-top:8px">من ' + esc(from) + ' إلى ' + esc(to)
+ (g('taxEnabled') ? ' · الضريبة مفعّلة' : ' · الضريبة مش مفعّلة') + '</div>';
}).catch(e => fail('مش قادر أجيب قائمة الدخل: ' + ((e && e.message) || 'خطأ غير معروف')));
}
const REP = {
'report-trial-balance': { t: 'ميزان المراجعة', html: () => head('ميزان المراجعة') + '<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:3">' + dateFields('rtb-from', 'rtb-to') + '</div></div><div class="card sec" id="repBody"></div>', run: trialBalance },
'report-balance-sheet': { t: 'الميزانية العمومية', html: () => head('الميزانية العمومية') + '<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:3">' + dateFields('rbs-date') + '</div></div><div class="card sec" id="repBody"></div>', run: balanceSheet },
'report-income': { t: 'قائمة الدخل', html: () => head('قائمة الدخل') + '<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:3">' + dateFields('ris-from', 'ris-to') + '</div></div><div class="card sec" id="repBody"></div>', run: incomeStatement }
};
Object.keys(REP).forEach(r => {
PAGES[r] = { t: REP[r].t, sec: 'المحاسبة', crumb: '<span class="crumb" data-crumb="reports">التقارير</span>', html: REP[r].html };
});
const _o = window.openRoute;
if (typeof _o === 'function' && !_o.__repwired) {
const w = function (r) {
const ret = _o.apply(this, arguments);
setTimeout(function () {
if (REP[r]) {
const btn = document.getElementById('repRun');
if (btn) btn.addEventListener('click', REP[r].run);
REP[r].run();
}
if (ROUTE === 'reports') {
const s2 = document.getElementById('screen');
if (s2 && !document.getElementById('repLinks')) {
const d = document.createElement('div');
d.id = 'repLinks';
d.className = 'card sec';
d.style.cssText = 'margin:12px 0;padding:12px 14px';
var GRP1=[['report-trial-balance','ميزان المراجعة'],['report-balance-sheet','الميزانية العمومية'],['report-income','قائمة الدخل']];
var GRP2=[['account-ledger','دفتر الأستاذ']];
d.innerHTML = '<h4 style="margin-bottom:10px">تقارير محاسبية</h4>'
+ '<div style="margin-bottom:10px"><div class="mut" style="font-size:11.5px;margin-bottom:6px">البيانات المالية</div><div class="acts">'
+ GRP1.map(function(g){return '<button class="b g" data-rep-go="'+g[0]+'">'+g[1]+'</button>'}).join('')
+ '</div></div>'
+ '<div><div class="mut" style="font-size:11.5px;margin-bottom:6px">دفاتر الأستاذ</div><div class="acts">'
+ GRP2.map(function(g){return '<button class="b g" data-rep-go="'+g[0]+'">'+g[1]+'</button>'}).join('')
+ '</div></div>';
/* v1667: مركز التقارير كان بيعرض 4 تقارير بس — الباقى موجود في الكود ومش متاح. بنضيف كل مفتاح يبدأ بـreport- */
try{
 var EXTRA=[];
 Object.keys(PAGES).forEach(function(k){
  if(k.indexOf('report-')!==0)return;
  if(['report-trial-balance','report-balance-sheet','report-income'].indexOf(k)>=0)return;
  var pp=PAGES[k]; if(!pp||!pp.t)return;
  EXTRA.push([k,pp.t]);
 });
 if(EXTRA.length){
  d.innerHTML += '<div style="margin-top:10px"><div class="mut" style="font-size:11.5px;margin-bottom:6px">تقارير تانية</div><div class="acts">'
   + EXTRA.map(function(g){return '<button class="b g" data-rep-go="'+g[0]+'">'+g[1]+'</button>'}).join('')
   + '</div></div>';
 }
}catch(e){}
const host = s2.querySelector('.phead');
if (host && host.parentNode === s2) s2.insertBefore(d, host.nextSibling); else s2.insertBefore(d, s2.firstChild);
d.querySelectorAll('[data-rep-go]').forEach(function(b){b.onclick=function(){try{window.openRoute(b.getAttribute('data-rep-go'))}catch(e){try{window.__swallow&&window.__swallow('L4551',e)}catch(_){}}}});
}
}
}, 50);
return ret;
};
w.__repwired = true;
window.openRoute = w;
}
})();

;

(() => {
function searchInput() {
const cands = [document.getElementById('q'), document.getElementById('cfgq'),
document.querySelector('#screen .sbox input'), document.querySelector('#screen .search input'),
document.querySelector('#screen input[placeholder*="بحث"]')];
for (let i = 0; i < cands.length; i++) {
const el = cands[i];
if (el && !el.disabled && el.offsetParent !== null) return el;
}
return null;
}
function focusSearch() {
/* v1657: البحث في الشريط العلوي بقى بحث عام في البرنامج (لوحة الأوامر) —
   مش بيفلتر الجدول اللي قدامك. البحث داخل الشاشة ليه مربعه جوه الشاشة نفسها. */
try{
 if(typeof window.__spalOpen==='function'){ window.__spalOpen(); return }
}catch(e){}
const el = searchInput();
if (!el) { if (typeof toast === 'function') toast('البحث مش متاح في الشاشة دي، افتح شاشة فيها جدول'); return; }
el.focus();
try { el.select(); } catch(_){try{window.__swallow&&window.__swallow('L4577',_)}catch(_){}}
}
window.__focusSearch = focusSearch;
document.addEventListener('keydown', function (e) {
if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
e.preventDefault(); e.stopPropagation(); focusSearch(); return;
}
}, true);
document.addEventListener('click', function (e) {
const box = e.target.closest && e.target.closest('.field.search');
if (box) { e.preventDefault(); focusSearch(); }
}, true);
})();

;

(() => {
const liveSave = () => [].slice.call(document.querySelectorAll('#screen button')).filter(b => {
const t = (b.textContent || '').trim();
if (!/حفظ/.test(t)) return false;
if (b.disabled) return false;
if (b.getAttribute('data-unseen') === '1') return false;
if (b.getAttribute('data-shell') === '1') return false;
return b.offsetParent !== null;
})[0] || null;
const backBtn = () => {
const acts = [].slice.call(document.querySelectorAll('#screen button'));
const b = acts.filter(x => x.getAttribute('data-act') === 'back' || /^رجوع$/.test((x.textContent || '').trim()))[0];
if (b) return b;
return document.querySelector('#screen [data-crumb]') || null;
};
function hints() {
const sv = liveSave();
if (sv && !sv.getAttribute('title')) sv.setAttribute('title', 'حفظ، Ctrl+S');
const bk = backBtn();
if (bk && !bk.getAttribute('title')) bk.setAttribute('title', 'رجوع، Alt+←');
}
const _o = window.openRoute;
if (typeof _o === 'function' && !_o.__shortwired) {
const w = function (r) { const ret = _o.apply(this, arguments); setTimeout(hints, 60); return ret; };
w.__shortwired = true;
window.openRoute = w;
}
document.addEventListener('keydown', function (e) {
const k = (e.key || '').toLowerCase();
if ((e.metaKey || e.ctrlKey) && k === 's') {
e.preventDefault(); e.stopPropagation();
const sv = liveSave();
if (!sv) { if (typeof toast === 'function') toast('الحفظ مش متاح في الشاشة دي'); return; }
sv.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
return;
}
if (e.altKey && e.key === 'ArrowLeft') {
e.preventDefault(); e.stopPropagation();
const bk = backBtn();
if (!bk) { if (typeof toast === 'function') toast('مفيش رجوع في الشاشة دي'); return; }
bk.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
}
}, true);
})();

;
(function(){try{
var C=window.__CONNECTED;if(typeof LISTS==='undefined'||!C)return;
var NOTE='';
Object.keys(LISTS).forEach(function(k){
if(C.has(k))return;
var d=LISTS[k]; if(!d||d.__neutral)return; d.__neutral=1;
d.rows=function(){return []};
if(Array.isArray(d.stats))d.stats=d.stats.map(function(x){var c=x.slice();c[2]='لم يُسجَّل';return c});
});
function stamp(){try{
var s=document.getElementById('screen'); if(!s)return;
var r=(typeof ROUTE!=='undefined')?ROUTE:'';
if(C.has(r))return;
if(!LISTS[r])return;
var lt=s.querySelector('#tbl table'); if(!lt)return;
var ltb=lt.querySelector('tbody'); if(ltb){ltb.innerHTML=''}
[].slice.call(s.querySelectorAll('.stats .stat,.kpi')).forEach(function(c){[].slice.call(c.querySelectorAll('*')).forEach(function(e){if(!e.children.length&&/^[0-9,\.\(\)\- ]+$/.test((e.textContent||'').trim()))e.textContent='لم يُسجَّل'})});
var c0=s.querySelector('.ptitle .count');if(c0)c0.textContent='لم يُسجَّل';
var pg=s.querySelector('.pager span');if(pg)pg.textContent='\u0639\u0631\u0636 0';
if(!LISTS[r])return;
}catch(_){try{window.__swallow&&window.__swallow('L4655',_)}catch(_){}}}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__sweepwired){
var w=function(){var ret=_o.apply(this,arguments);setTimeout(stamp,90);return ret};
w.__sweepwired=1;window.openRoute=w;
}
}catch(_){try{window.__swallow&&window.__swallow('L4661',_)}catch(_){}}})();
;
(function(){
var H=document.documentElement;
var MOON=document.querySelector('header button[aria-label="الوضع الليلي"]');
function isDark(){return H.classList.contains('dark')}
function paint(){if(MOON){MOON.setAttribute('aria-pressed',isDark()?'true':'false');MOON.title=isDark()?'الوضع الليلي شغال، اضغط للوضع النهاري':'الوضع الليلي مقفول، اضغط للوضع الليلي'}}
function setTheme(d){H.classList.toggle('dark',!!d);try{localStorage.setItem('erp_theme',d?'dark':'light')}catch(e){try{window.__swallow&&window.__swallow('L4666',e)}catch(_){}}paint()}
paint();
if(MOON){MOON.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();setTheme(!isDark());if(typeof toast==='function')toast(isDark()?'الوضع الليلي اتشغّل':'رجعنا للوضع النهاري');},true)}
var ACC=document.querySelector('header button[aria-label="الحساب"]');
function closeMenu(){var m=document.getElementById('acctMenu');if(m)m.remove()}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function u(){try{var s=(window.SB&&SB.session())||{};return s.user||{}}catch(e){return {}}}
function roleAr(v){if(!v)return null;var k=String(v).toLowerCase();
if(/admin|manager|مدير/.test(k))return 'مدير';
if(/account|محاسب/.test(k))return 'محاسب';
if(/cash|كاشير/.test(k))return 'كاشير';
if(/sell|sales|بائع|مندوب/.test(k))return 'بائع';
return String(v)}
async function readRole(uid){
if(!uid||!window.SB||typeof SB.call!=='function')return {v:null,why:'مفيش جلسة'};
try{
var r=await SB.call('/rest/v1/profiles?select=*&id=eq.'+encodeURIComponent(uid));
var row=Array.isArray(r)?r[0]:(r&&r.length?r[0]:r);
if(!row||typeof row!=='object')return {v:null,why:'مفيش صف في profiles'};
var raw=row.role||row.role_name||row.roleLabel||row.type||row.user_role||null;
if(!raw)return {v:null,why:'مفيش عمود دور في profiles'};
return {v:roleAr(raw),raw:raw};
}catch(e){return {v:null,why:'مش قادر أقرا profiles: '+String(e.message||e).slice(0,80)}}
}
async function openMenu(){
closeMenu();
var x=u(),m=x.user_metadata||{};
var name=m.full_name||m.name||m.display_name||(x.email?String(x.email).split('@')[0]:'مستخدم');
var email=x.email||'لم يُسجَّل';
var box=document.createElement('div');box.id='acctMenu';
box.innerHTML='<div class="an">'+esc(name)+'</div><div class="ae">'+esc(email)+'</div>'+
'<div class="ar"><span>الدور</span><b id="acctRole">…</b></div>'+
'<button class="out" id="acctOut">تسجيل خروج</button>';
document.body.appendChild(box);
var r=await readRole(x.id);
var el=document.getElementById('acctRole');
if(el){if(r.v){el.textContent=r.v;el.title=r.raw?String(r.raw):''}else{el.textContent='تعذّر قراءة الدور';var _w=document.createElement('div');_w.style.cssText='font-size:11px;color:#b91c1c;margin-top:2px';_w.textContent='السبب: '+(r.why||'مش معروف');el.parentNode.appendChild(_w)}}
var out=document.getElementById('acctOut');
if(out)out.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();closeMenu();
try{if(window.SB&&typeof SB.logout==='function'){SB.logout()}else{location.reload()}}catch(e){location.reload()}},true);
}
if(ACC){ACC.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();
if(document.getElementById('acctMenu')){closeMenu();return}
openMenu();},true)}
document.addEventListener('click',function(ev){var m=document.getElementById('acctMenu');if(m&&!m.contains(ev.target)&&ev.target!==ACC)closeMenu()},true);
document.addEventListener('keydown',function(ev){if(ev.key==='Escape')closeMenu()},true);
})();
;

/* v166: بيانات لوحة التحكم من الحي + إعادة رسم بمكوّنات تصميم سيف */
(function(){
var pad=function(x){return ('0'+x).slice(-2)};
function n(v){if(v===null||v===undefined||v==='')return null;var x=Number(v);return isFinite(x)?x:null}
function q(name,args){try{return window.SB.rpc(name,args).catch(function(e){try{window.__v1505miss&&window.__v1505miss(e)}catch(_){}return null})}catch(e){return Promise.resolve(null)}}
function rng(kind){
  var d=new Date(),y=d.getFullYear(),m=d.getMonth(),to=y+'-'+pad(m+1)+'-'+pad(d.getDate());
  if(kind==='quarter'){var qq=Math.floor(m/3)*3;return {p_from:y+'-'+pad(qq+1)+'-01',p_to:to}}
  if(kind==='year')return {p_from:y+'-01-01',p_to:to};
  if(kind==='custom')return {p_from:window.__dashFrom||null,p_to:window.__dashTo||null};
  return {p_from:y+'-'+pad(m+1)+'-01',p_to:to};
}
function lab(p){
  var t=String(p==null?'':p);
  var d=t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(d)return d[3]+'/'+d[2];
  var mo=t.match(/^(\d{4})-(\d{2})$/);
  if(mo){var i=Number(mo[2])-1;return (typeof MONTHS!=='undefined'&&MONTHS[i])?MONTHS[i]:t}
  return t;
}
function toItems(o){
  var out=[];if(!o||typeof o!=='object')return out;
  Object.keys(o).forEach(function(k){out.push([k,n(o[k])])});
  return out;
}
function fill(sm,cr,ag,cash,inv,so,po){
  var D=DASH;if(!D)return;
  D.smOk=!!(sm&&typeof sm==='object');
  var F=D.fin;
  F.sales=sm?n(sm.sales&&sm.sales.total):null;
  F.cogs=sm?n(sm.sales&&sm.sales.cogs):null;
  F.opex=sm?n(sm.expenses&&sm.expenses.total):null;
  /* v966: الإيراد صافي بدون ضريبة من الأستاذ 4.001، والضريبة في سطر منفصل */
  F.vat=sm?n(sm.sales&&sm.sales.vat_due):null;
  D.gl=sm?(sm.gl_check||null):null;
  D.receivables=sm?n(sm.receivables):null;
  /* v167: الذمم الدائنة من rpc_dashboard_counts_range، لأنه موافق لتقرير الأعمار، 
     وdashboard_summary بيرجّع 0 لنفس الفترة (تعارض من ناحية الداتابيز) */
  var _crS=(cr&&cr.payables)||{};
  D.paySplit={ap:n(_crS.ap),grni:n(_crS.grni),commitments:n(_crS.open_po_commitments)};
   try{ if(ag&&D.aging){ var _bk=function(t){ t=t||{}; return [n(t.not_due),n(t.d1_30),n(t.d31_60),n(t.d61_90),n(t.over_90)] }; D.aging.ar=_bk(ag.customers_totals); D.aging.ap=_bk(ag.suppliers_totals); D.aging.po=_bk(ag.open_orders_totals); } }catch(e){try{window.__swallow&&window.__swallow('L4750',e)}catch(_){}}
  var _crP=(cr&&cr.payables)?n(cr.payables.total):null;
  D.payables=(_crP!=null)?_crP:(sm?n(sm.payables):null);
  var c=(sm&&sm.counts)||{};
  D.counts={customers:n(c.customers),suppliers:n(c.suppliers),items:n(c.products),draftSales:n(c.draft_sales),draftBuy:n(c.draft_purchase),materials:n(c.materials)};
  /* v167: أوامر البيع المفتوحة من النطاق الزمني المختار */
  var _crO=(cr&&cr.sales_orders)?n(cr.sales_orders.open):null;
  D.openOrders=(_crO!=null)?_crO:n(c.open_orders);
  var ser=(sm&&sm.series)||[];
  D.labels=ser.map(function(r){return lab(r.period)});
  D.sales=ser.map(function(r){return n(r.sales)||0});
  D.purchases=ser.map(function(r){return n(r.purchases)||0});
  D.customers=((sm&&sm.top_customers)||[]).slice(0,5).map(function(r){return [r.name,n(r.total_purchases)]});
  D.suppliers=((sm&&sm.top_suppliers)||[]).slice(0,5).map(function(r){return [r.name,n(r.total_purchases!=null?r.total_purchases:r.total)]});
  D.overdueSales=((sm&&sm.overdue_sales)||[]).map(function(r){return [r.party_name||r.name||r.customer_name||'لم يُسجَّل',n(r.remaining!=null?r.remaining:(r.total!=null?r.total:r.amount)),n(r.days_late!=null?r.days_late:(r.days!=null?r.days:r.days_overdue))||0]});
  D.overdueBuy=((sm&&sm.overdue_purchase)||[]).map(function(r){return [r.party_name||r.name||r.supplier_name||'لم يُسجَّل',n(r.remaining!=null?r.remaining:(r.total!=null?r.total:r.amount)),n(r.days_late!=null?r.days_late:(r.days!=null?r.days:r.days_overdue))||0]});
  var ac=(ag&&ag.customers_totals)||{},as=(ag&&ag.suppliers_totals)||{};
  D.aging.ar=[n(ac.not_due)||0,n(ac.d1_30)||0,n(ac.d31_60)||0,n(ac.d61_90)||0,n(ac.over_90)||0];
  D.aging.ap=[n(as.not_due)||0,n(as.d1_30)||0,n(as.d31_60)||0,n(as.d61_90)||0,n(as.over_90)||0];
  var ao=(ag&&ag.open_orders_totals)||{};
  D.aging.po=[n(ao.not_due)||0,n(ao.d1_30)||0,n(ao.d31_60)||0,n(ao.d61_90)||0,n(ao.over_90)||0];
  function _rec(o){if(!o)return null;var lt=(o.ledger_total!=null&&isFinite(Number(o.ledger_total)))?Number(o.ledger_total):null;var un=(o.unallocated_difference!=null&&isFinite(Number(o.unallocated_difference)))?Number(o.unallocated_difference):null;if(lt==null&&un==null)return null;return {ledgerTotal:lt,unalloc:un,breakdown:o.reconciliation_breakdown||null}}
  D.aging.arRecon=_rec(ac);
  D.aging.apRecon=_rec(as);
  D.salesStatus=toItems(so&&so.totals&&so.totals.by_status);
  D.buyStatus=toItems(po&&po.totals&&po.totals.by_status);
  D.cash=((cash&&cash.rows)||[]).slice(0,5).map(function(r){return [r.name,n(r.balance!=null?r.balance:(r.currentBalance!=null?r.currentBalance:null))]});
  var st=D.stock;
  st.value=n(inv&&inv.total_value);
  st.warehouses=((inv&&inv.by_warehouse)||[]).map(function(r){return [r.warehouse,n(r.value)]});
  st.top=((inv&&inv.rows)||[]).slice().sort(function(a,b){return Number(b.value)-Number(a.value)}).slice(0,5).map(function(r){return [r.product||r.code,n(r.value)]});
  var ic=(cr&&cr.items)||{};
  st.items=n(ic.products);st.low=n(ic.low_stock);st.out=n(ic.out_of_stock);
  st.inQty=[];st.outQty=[];st.groups=[];
  D.salesGroups=[];D.buyGroups=[];D.expenses=[];D.debit=[];D.credit=[];
  if(typeof dashRecalc==='function')dashRecalc();
  window.__lastDash={ok:1};
}
window.__dashKind=window.__dashKind||'month';
window.__dashFrom=window.__dashFrom||null;window.__dashTo=window.__dashTo||null;
function dmy(s){
  var m=String(s==null?'':s).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m?m[3]+'/'+m[2]+'/'+m[1]:'لم يُسجَّل';
}
function segSync(){
  var seg=document.getElementById('seg');
  if(seg){
    [].slice.call(seg.querySelectorAll('button')).forEach(function(b){
      var t=(b.textContent||'').trim();
      var k=/شهر/.test(t)?'month':(/ربع/.test(t)?'quarter':(/عام|سنة/.test(t)?'year':'custom'));
      if(k===window.__dashKind){b.classList.add('on')}else{b.classList.remove('on')}
    });
  }
}
function openRange(anchor){
  if(!anchor)anchor=document.querySelector('#seg button:last-child');
  var d=new Date(),f=new Date(d.getFullYear(),d.getMonth(),1);
  function fmt(x){return x.getFullYear()+'-'+pad(x.getMonth()+1)+'-'+pad(x.getDate())}
  var a=window.__dashFrom||fmt(f), b=window.__dashTo||fmt(d);
  var html='<div style="min-width:266px">'
    +'<div class="cols" style="--n:2">'
    +field('من تاريخ',input('',a,'type="date" id="__rngFrom"'),1)
    +field('إلى تاريخ',input('',b,'type="date" id="__rngTo"'),1)
    +'</div>'
    +'<div style="display:flex;gap:8px;margin-top:10px">'+btn('تطبيق','check','p','data-rgo')+btn('إلغاء','','','data-rgx')+'</div>'
    +'</div>';
  var p=popover(anchor,html);
  if(!p)return;
  var fEl=p.querySelector('#__rngFrom'), tEl=p.querySelector('#__rngTo');
  var go=p.querySelector('[data-rgo]'), cx=p.querySelector('[data-rgx]');
  var done=false;
  function apply(){
    if(done)return; done=true;
    var xi=document.getElementById('__rngFrom')||fEl, yi=document.getElementById('__rngTo')||tEl;
    var av=xi?xi.value:'', cv=yi?yi.value:'';
    if(!av||!cv){done=false;return}
    if(av>cv){var tv=av;av=cv;cv=tv}
    window.__dashFrom=av;window.__dashTo=cv;window.__dashKind='custom';
    closePop();segSync();window.__dashLoad('custom');
  }
  function cancel(){done=true;closePop()}
  [['mousedown',apply],['click',apply]].forEach(function(pair){
    if(go)go.addEventListener(pair[0],function(e){e.stopPropagation();e.preventDefault();pair[1]()},true);
  });
  [['mousedown',cancel],['click',cancel]].forEach(function(pair){
    if(cx)cx.addEventListener(pair[0],function(e){e.stopPropagation();e.preventDefault();pair[1]()},true);
  });
  p.addEventListener('keydown',function(e){
    if(e.key!=='Enter'&&e.key!==' ')return;
    var t=e.target;
    if(go&&go.contains(t)){e.preventDefault();e.stopPropagation();apply()}
    else if(cx&&cx.contains(t)){e.preventDefault();e.stopPropagation();cancel()}
  },true);
}
function dashVisible(){
  var h=document.getElementById('home');
  if(!h||h.hidden)return false;
  return !!h.offsetParent||h.getClientRects().length>0;
}
var __dashBusy=false,__dashKey='',__dashAt=0;
/* v1718: كشافات الحالة لازم تبقى موجودة من أول تحميل — الفاحص قرأها undefined على 1717
   لأنها مكانتش بتتحط غير بعد أول تحميل ناجح/فاشل. */
try{ window.__dashState='idle'; window.__dashPartial=0; window.__dashReady=false; window.__dashRetried=0; }catch(_){}


/* v1290: شاشة التحميل بنفس تصميم سيف الأصلى تظهر فى كل تنقّل/ريفريش جوه البرنامج (بحد أدنى ١.٨ ثانية) */
window.__routeLoadShow=function(){ return null; };
window.__routeLoadHide=function(t0){};
window.__dashStatePaint=function(st){
 try{
  var cards=[].slice.call(document.querySelectorAll('#home .kpi, #home .stat'));
  cards.forEach(function(c){
   var b=c.querySelector('b'); if(!b)return;
   var txt=String(b.textContent||'').trim();
   if(st==='loading'){ b.setAttribute('data-wait','1'); b.textContent='بيتم التحميل…'; b.title='' ; return }
   if(st==='error'){
    b.removeAttribute('data-wait');
    /* v1620: نحتفظ بآخر قيمة صحيحة على الشاشة — مانمسحش الأرقام لمجرد إن نداء اتأخر */
    var cur=String(b.textContent||'').trim();
    if(!cur||cur==='بيتم التحميل…'||cur==='—'||cur==='0'){
      b.textContent='تعذّر التحميل'; b.title='تعذّر تحميل بيانات لوحة التحكم — اضغط «تحديث» أو أعد تحميل الصفحة';
    }
    return;
   }
   b.removeAttribute('data-wait');
  });
  var host=document.getElementById('home');
  if(host){
   var old=host.querySelector('[data-dashfail]'); if(old)old.remove();
   var oldS=host.querySelector('[data-dashslow]'); if(oldS)oldS.remove();
   if(st==='slow'){
    var ds=document.createElement('div'); ds.setAttribute('data-dashslow','1');
    ds.style.cssText='color:#92400e;background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:8px 12px;margin:8px 0;font-size:12.5px';
    ds.textContent='القاعدة اتأخرت في الرد — البيانات وصلت زي ما هى، بس التحميل كان بطيء.';
    host.insertBefore(ds,host.firstChild);
   }
   if(st==='error'){
    var d=document.createElement('div'); d.setAttribute('data-dashfail','1');
    d.style.cssText='color:#b91c1c;background:#fef2f2;border:1px solid #fca5a5;border-radius:8px;padding:9px 12px;margin:8px 0;font-size:12.5px';
     d.textContent='تعذّر تحميل بيانات لوحة التحكم من القاعدة — الأرقام مش «مفيش بيانات»، هى مش وصلت.';
    try{
     var rb=document.createElement('button'); rb.type='button'; rb.className='b p';
     rb.style.cssText='margin-inline-start:10px;font-size:12px;padding:3px 10px';
     rb.textContent='إعادة المحاولة';
     rb.onclick=function(){ try{ window.__dashManual=1; if(typeof window.__dashLoad==='function') window.__dashLoad() }catch(e){} };
     d.appendChild(rb);
    }catch(e){}
    host.insertBefore(d,host.firstChild);
   }
  }
 }catch(e){}
};
/* v1729: المقصّلة الوحيدة لتصفير __dashBusy من بره الـclosure — window.__dashBusy حاجة تانية */
window.__dashBusyReset=function(){ try{ __dashBusy=false; window.__dashBusy=false }catch(_){} };
window.__dashLoad=async function(kind){
  /* v1726: أثر تشخيصى — كل مخرج من __dashLoad بيسجّل نفسه، عشان نعرف النداء بيقف فين بالظبط */
  var _tr=function(x){ try{ (window.__dashTrace=window.__dashTrace||[]).push(String(x)+'|b'+String(window.__dashBusy?1:0)+'L'+String(window.__dashLockPass?1:0)+'t'+String(Math.round((Date.now()-(window.__dashCycleT0||Date.now()))/1000))); if(window.__dashTrace.length>30)window.__dashTrace.shift() }catch(_){} };
  if(kind)window.__dashKind=kind;
  if(!(window.SB&&typeof SB.rpc==='function')){ _tr('no-sb'); return; }
  /* v1724: المحاولة اليدوية (الزرار / تغيير الفترة / force) بتعدّى القفل والحواجز خالص.
     الحاجز بيحمى من التكرار التلقائي، مش يمنع الإنسان. */
  var _man=false; try{ _man=!!window.__dashManual; window.__dashManual=0 }catch(_){}
  /* v1728: فحص الانشغال قبل قفل التابات — كل نداء فاضى كان بياخد القفل ويسيبه،
     10 نداءات عند الإقلاع × 4 تابات = 40 عملية قفل زايدة بتحبس التاب الحقيقى فى الطابور. */
  if(__dashBusy){ _tr(_man?'skip-busy-man':'skip-busy-pre'); if(_man){ try{ window.__dashStatePaint('loading') }catch(_){} } return; }
  if(_man){ try{ window.__dashCycleT0=0; window.__dashRetryN=0 }catch(_){} }
  /* v1720: قفل مشترك بين التابات — 4 تابات كانت بتضرب القاعدة بـ4 أضعاف الحمل في نفس اللحظة */
  try{
   if(!_man&&navigator.locks&&typeof navigator.locks.request==='function'&&!window.__dashLockPass){
    window.__dashLockPass=1;
    var _rel=setTimeout(function(){ try{window.__dashLockPass=0}catch(_){}} ,60000);
    _tr('lock-defer');
    navigator.locks.request('erp-dash-load',{mode:'exclusive'},function(){
     var _k=kind;
     return Promise.resolve().then(function(){ return window.__dashLoad(_k) }).then(
      function(){ clearTimeout(_rel); window.__dashLockPass=0 },
      function(){ clearTimeout(_rel); window.__dashLockPass=0 });
    });
    return;
   }
  }catch(_){}
  /* تاب تانى لسه حدّث بنجاح من أقل من 20 ثانية — استخدم اللى على الشاشة بدل ما نضرب القاعدة تانى */
  try{
   if(window.__dashState==='ready'){
    var _ok=Number(localStorage.getItem('erp.dash.lastOk')||0);
    if(_ok&&(Date.now()-_ok)<20000){ _tr('skip-lastok'); return; }
   }
  }catch(_){}
  var r=rng(window.__dashKind);window.__lastRange=r;
  var key=(r.p_from||'')+'|'+(r.p_to||''),nowT=Date.now();
  if(__dashBusy){ _tr(_man?'skip-busy-man':'skip-busy'); if(_man){ try{ window.__dashStatePaint('loading') }catch(_){} } return; }
  /* v1723: حاجز الـ5 ثوانى كان بيبلع دوسة «إعادة المحاولة» بعد فشل — مش بيحمى، بيقفل الباب */
  if(!_man&&key===__dashKey&&(nowT-__dashAt)<5000&&window.__dashState!=='error'){ _tr('skip-key'); return; }
  __dashBusy=true;window.__dashBusy=true;__dashKey=key;__dashAt=nowT; _tr('start');
  /* v1721: سقف عام للتحميل كله 90 ثانية. بعده مفيش ريتري ومفيش محاولة خامسة. */
  try{ if(!window.__dashCycleT0)window.__dashCycleT0=Date.now(); }catch(_){}
  var _cyc=0; try{ _cyc=Date.now()-(window.__dashCycleT0||Date.now()) }catch(_){}
  if(_cyc>90000){
    /* v1722: كان بيقفل للأبد — النجاح وحده كان بيصفّر العدّاد، والفرع ده بيرجع قبل أى محاولة.
       يعنى أول مرة تعدّى 90 ثانية، كل __dashLoad بعدها (الزرار، تغيير الفترة، البووت، force) يفشل فورًا.
       الحدود بتحمى من الحلقة، مش بتسدّ الباب: بنصفّر العدّاد قبل ما نرجع. */
    try{ window.__dashCycleT0=0 }catch(_){}
    _tr('cap-90s');
    /* v1727: __dashBusy متغيّر داخل الـclosure (اسم عريان) — window.__dashBusy حاجة تانية خالص.
       كان بيتصفّر على window وبيفضل true جوه، فكل __dashLoad بعد السقف بيرجع من skip-busy للأبد. */
    __dashBusy=false; window.__dashBusy=false; window.__dashState='error';
    try{ window.__dashStatePaint('error') }catch(_){}
    return;
  }
  var _t0=Date.now();
  try{ window.__dashRunning=true; window.__dashState='loading' }catch(_){}
  try{ window.__dashStatePaint('loading') }catch(_){}
  /* v1718: مؤشر تقدّم — لو الرد اتأخر أكتر من 4 ثواني بنقول للمستخدم إن القاعدة بطيئة، مش بنسيبه قدام «بيتم التحميل…» */
  var _slowT=setTimeout(function(){ try{
   if(!__dashBusy)return;
   var h=document.getElementById('home'); if(!h||h.querySelector('[data-dashslow]'))return;
   var d=document.createElement('div'); d.setAttribute('data-dashslow','1');
   d.style.cssText='color:#92400e;background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:8px 12px;margin:8px 0;font-size:12.5px';
   d.textContent='القاعدة بطيئة — لسه بنستنى الرد ('+Math.round((Date.now()-_t0)/1000)+' ثانية)…';
   h.insertBefore(d,h.firstChild);
  }catch(_){}},4000);
  segSync();
  /* v1262: كل نداء ليه timeout، والـbusy بيتفكّ فى finally دايماً — قبل كده أى نداء فاشل كان يقفل الشاشة للأبد */
  /* v1718: سقف الانتظار 9 ثواني كان بيحوّل «بطيء» لـ«فشل». بقى 25 ثانية. */
  /* v1719: قِسنا القاعدة وهى بطيئة: rpc_dashboard_all = 41.5 ثانية و rpc_dashboard_summary = 30.0 ثانية.
     سقف 25 ثانية كان بيحوّل نداءً ناجحًا إلى «فشل». بقى 45 ثانية. */
  var TW=function(pr,ms){ try{ pr.catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}}) }catch(e){}; return Promise.race([Promise.resolve(pr).catch(function(e){ return {__fail:1,__err:e} }),new Promise(function(res){setTimeout(function(){res({__timeout:1})},(ms==null?45000:ms))})]) };
  var qq=function(n,bb){ return TW(q(n,bb),45000).then(function(x){ if(x&&x.__fail){ x.rpc=String(n) } return x }) };
  /* v1485: allSettled — لو نداء واحد فشل، لوحة التحكم تترسم باللى وصل بدل ما تقع كلها */
  /* v1704 (أداء): السبعة بلوكات كانت بتتنادى منفصلة عند البووت قبل أي تنقّل، فاعتراض fetch
     مكانش بيلحقها. هنا بنندى rpc_dashboard_all مرة واحدة، وأي بلوك ناقص بيرجع لندائه المفرد. */
  var _blk={};
  try{
    var _a=await qq('rpc_dashboard_all',{p_from:r.p_from,p_to:r.p_to,p_warehouse_id:null});
    if(_a&&!_a.__fail&&typeof _a==='object')_blk=_a;
  }catch(_e){}
  /* v1721: سقف المحاولة 45 ثانية مش 45 لكل نداء — البلوكات بتاخد المتبقى بس */
  var _rem=Math.max(1000,45000-(Date.now()-_t0));
  var qq2=function(n,bb){ return TW(q(n,bb),_rem).then(function(x){ if(x&&x.__fail){ x.rpc=String(n) } return x }) };
  var _one=function(k,fn){ return (_blk[k]!==undefined&&_blk[k]!==null)?_blk[k]:fn() };
  var _settled=await Promise.all([
    _one('summary',function(){ return qq2('rpc_dashboard_summary',{p_from:r.p_from,p_to:r.p_to,p_warehouse_id:null}) }),
    _one('counts_range',function(){ return qq2('rpc_dashboard_counts_range',{p_from:r.p_from,p_to:r.p_to}) }),
    _one('aging',function(){ return qq2('rpc_aging_report',{p_as_of:r.p_to||null}) }),
    _one('cash_accounts',function(){ return qq2('rpc_cash_accounts',{p_search:null,p_page:1,p_size:100}) }),
    _one('inventory_valuation',function(){ return qq2('rpc_inventory_valuation',{p_as_of:r.p_to||null}) }),
    _one('sales_orders',function(){ return qq2('rpc_sales_orders_list',{p_status:null,p_limit:50,p_offset:0}) }),
    _one('purchase_orders',function(){ return qq2('rpc_purchase_orders_list',{p_search:null,p_supplier_id:null,p_doc_status:null,p_from:r.p_from||null,p_to:r.p_to||null,p_page:1,p_size:50}) })
  ]);
  /* v1715: v1704 حوّل allSettled لـPromise.all (قيم مش كائنات settled) وساب الخريطة القديمة،
     فكل بلوك كان بيتقرا {__fail:true} والداشبورد يفضل «جارى التحميل» للأبد. */
  var res=(_settled||[]).map(function(x){
   if(x&&x.status==='fulfilled')return x.value;
   if(x&&x.status==='rejected')return {__fail:true};
   return x||{__fail:true};
  });
  var _failed=res.filter(function(x){ return x&&(x.__fail||x.__timeout) }).length; _tr('settled failed='+_failed);
  try{ window.__dashPartial=_failed }catch(_){}
  if(_failed){ try{ console.warn('[v1485] dash partial',_failed+' of '+res.length); window.__dashPartial=_failed }catch(e){} }
  try{
    fill(res[0],res[1],res[2],res[3],res[4],res[5],res[6]);
    /* v1714 (D2/D3): إشارة الجاهزية الحقيقية — الأرقام رُسمت فعلًا. بوابة الإقلاع بتستناها. */
    try{ window.__dashReady=true; window.__bootMs=Math.round(performance.now()-window.__t0); try{var _bk='lastBootMs',_ba=[];try{_ba=JSON.parse(localStorage.getItem(_bk)||'[]')||[]}catch(_e1){_ba=[]} _ba.push(window.__bootMs);if(_ba.length>5)_ba=_ba.slice(-5);localStorage.setItem(_bk,JSON.stringify(_ba))}catch(_e2){} }catch(_){}
  }catch(e){ try{console.warn('[v1262] fill',e)}catch(_){} }
  finally{ __dashBusy=false; window.__dashBusy=false; try{clearTimeout(_slowT)}catch(_){}; try{ window.__dashRunning=false }catch(_){} }
  try{
    var _sm=res[0];
    var _bad=(!_sm||_sm.__fail||_sm.__timeout||(typeof _sm!=='object'));
    var _slow=(Date.now()-_t0)>4000;
    window.__dashState=_bad?'error':(_slow?'slow':'ready');
    if(_bad){ try{ window.__dashReady=false }catch(_){} }
    window.__dashStatePaint(window.__dashState);
    /* v1720: بدل محاولة واحدة بعد 1.5 ثانية — backoff 2 ← 5 ← 10 ثوانى بسقف 3 محاولات */
    if(_bad){
      window.__dashFailAt=Date.now();
      var _n=Number(window.__dashRetryN||0);
      var _cyc2=Date.now()-(window.__dashCycleT0||Date.now());
      if(_n<3&&_cyc2<90000){
        window.__dashRetryN=_n+1;
        var _delay=[2000,5000,10000][_n];
        setTimeout(function(){ try{ __dashKey=''; __dashAt=0; window.__dashLoad(window.__dashKind) }catch(_){} },_delay);
      }
    }else{
      window.__dashRetryN=0;
      try{ window.__dashCycleT0=0 }catch(_){}
      try{ localStorage.setItem('erp.dash.lastOk',String(Date.now())) }catch(_){}
    }
  }catch(_){}
  if(!dashVisible())return;
  /* v1620: لو الحالة خطأ، مش بنعيد رسم الشاشة من بيانات ناقصة (ده اللي كان بيسيب الصفحة فاضية) */
  if(window.__dashState!=='error'){ try{if(typeof show==='function')show(current)}catch(e){try{window.__swallow&&window.__swallow('L4871',e)}catch(_){}} }
  try{ var _st=window.__dashState||'ready'; setTimeout(function(){try{window.__dashStatePaint(_st)}catch(_){}},40); setTimeout(function(){try{window.__dashStatePaint(_st)}catch(_){}},260); }catch(_){}
  segSync();
};
document.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('#seg button'):null;
  if(!b)return;
  var t=(b.textContent||'').trim();
  if(/مخصص/.test(t)){window.__dashKind='custom';segSync();openRange(b);return}
  var kind=/شهر/.test(t)?'month':(/ربع/.test(t)?'quarter':(/عام|سنة/.test(t)?'year':'custom'));
  window.__dashKind=kind;segSync();
  window.__dashManual=1;setTimeout(function(){window.__dashLoad(kind)},60);
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__dashv166){
  window.openRoute=function(r){
    var ret=_o.apply(this,arguments);
    if(r==='dashboard'){setTimeout(function(){window.__dashLoad()},120);setTimeout(function(){window.__dashLoad()},1500)}
    return ret;
  };
  window.openRoute.__dashv166=1;
}
function boot(){try{segSync();if(dashVisible())window.__dashLoad()}catch(e){try{window.__swallow&&window.__swallow('L4892',e)}catch(_){}}}
[400,1500,3500].forEach(function(t){setTimeout(boot,t)});
window.__dashBoot=boot;
})();

;
(function(){
var OPEN=false;
function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function style(){
if(document.getElementById('spalStyle'))return;
var st=document.createElement('style');st.id='spalStyle';
st.textContent='#spalWrap{position:fixed;inset:0;background:#0b111955;z-index:10000;display:flex;align-items:flex-start;justify-content:center;padding-top:9vh}'
+'#spal{width:min(560px,94vw);background:#fff;border:1px solid var(--line);border-radius:14px;box-shadow:0 18px 50px #0b111944;overflow:hidden}'
+'html.dark #spal{background:#141c27}'
+'#spalIn{width:100%;height:46px;border:0;border-bottom:1px solid var(--line);padding:0 14px;font-size:14px;outline:none;background:transparent;color:var(--ink)}'
+'#spalList{max-height:52vh;overflow:auto}'
+'#spalList .it{display:flex;justify-content:space-between;gap:10px;padding:10px 14px;cursor:pointer;border-bottom:1px solid var(--line);font-size:12.5px}'
+'#spalList .it:last-child{border-bottom:0}'
+'#spalList .it.on,#spalList .it:hover{background:var(--on)}'
+'#spalList .it small{opacity:.65;font-size:11px}'
+'#spalList .none{padding:16px 14px;font-size:12px;opacity:.65}';
document.head.appendChild(st)}
function close(){var w=document.getElementById('spalWrap');if(w)w.remove();OPEN=false;document.removeEventListener('keydown',keys,true)}
function nav(r){close();try{openRoute(r)}catch(e){try{window.__swallow&&window.__swallow('L4914',e)}catch(_){}}}
var items=[],sel=0;
function render(list){
var L=document.getElementById('spalList');if(!L)return;L.innerHTML='';items=list;sel=0;
if(!list.length){L.appendChild(el('div','none','مفيش نتايج'));return}
list.forEach(function(it,i){
var d=el('div','it'+(i===0?' on':''));
var left=el('div');left.appendChild(el('b',null,it.title));if(it.sub)left.appendChild(el('small',null,'، '+it.sub));
d.appendChild(left);if(it.kind)d.appendChild(el('small',null,it.kind));
d.addEventListener('click',function(){it.go()});
d.addEventListener('mouseenter',function(){[].slice.call(L.children).forEach(function(c){if(c.classList)c.classList.remove('on')});d.classList.add('on');sel=i});
L.appendChild(d)});
}
function screens(q){
 /* v1664: رجوع لمنطق المطابقة الأصلي (اللي كان شغال) + دعم أكتر من كلمة:
    كل كلمة لازم تظهر كجزء من نص الشاشة أو مفتاحها. لو مفيش نتيجة، بنجرب نسخة مطبَّعة (همزات/تاء/تشكيل). */
 function norm(t){ return String(t==null?'':t).replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase() }
 function build(list,useNorm){
  var out=[];
  var words=String(q||'').trim().split(/\s+/).filter(Boolean).map(function(w){ return useNorm?norm(w):w });
  Object.keys(PAGES).forEach(function(k){
   var p=PAGES[k]; if(!p||!p.t)return; if(k.indexOf('imp-')===0)return;
   var hay=String(p.t||'')+' '+String(k||'');
   if(useNorm) hay=norm(hay);
   var ok=words.length===0;
   if(words.length){ ok=true; for(var i=0;i<words.length;i++){ if(hay.indexOf(words[i])<0){ ok=false; break } } }
   if(ok) out.push({title:p.t,sub:k,kind:'شاشة',go:function(){nav(k)}});
  });
  return out;
 }
 var out=[];
 try{
  out=build(false);
  if(!out.length&&String(q||'').trim()) out=build(true);
  if(!out.length&&String(q||'').trim()){
   /* fallback: أى كلمة */
   var ws=String(q||'').trim().split(/\s+/).filter(Boolean);
   Object.keys(PAGES).forEach(function(k){
    var p=PAGES[k]; if(!p||!p.t)return; if(k.indexOf('imp-')===0)return;
    var hay=norm(String(p.t||'')+' '+String(k||''));
    for(var i=0;i<ws.length;i++){ if(hay.indexOf(norm(ws[i]))>=0){ out.push({title:p.t,sub:k,kind:'شاشة',go:function(){nav(k)}}); break } }
   });
  }
 }catch(e){try{window.__swallow&&window.__swallow('L4930',e)}catch(_){}}
 return out
}
function keys(ev){
var L=document.getElementById('spalList');
if(ev.key==='Escape'){ev.preventDefault();close();return}
if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
ev.preventDefault();
if(!L||!items.length)return;
sel=Math.max(0,Math.min(items.length-1,sel+(ev.key==='ArrowDown'?1:-1)));
var nodes=[].slice.call(L.querySelectorAll('.it'));
nodes.forEach(function(c,i){c.classList.toggle('on',i===sel)});
if(nodes[sel])nodes[sel].scrollIntoView({block:'nearest'});return}
if(ev.key==='Enter'){ev.preventDefault();var it=items[sel];if(it)it.go()}
}
function open(){
if(OPEN){var i0=document.getElementById('spalIn');if(i0)i0.focus();return}
style();OPEN=true;
var w=el('div');w.id='spalWrap';
var box=el('div');box.id='spal';
var inp=document.createElement('input');inp.id='spalIn';inp.placeholder='ابحث في الشاشات والأصناف والعملاء والفواتير…';inp.setAttribute('aria-label','بحث');
try{ window.__spalOpen=open }catch(e){}
try{
 document.addEventListener('click',function(e){
  var t=e.target;
  if(!t||!t.closest)return;
  if(t.closest('#spalWrap'))return;
  var box=t.closest('.field.search');
  if(!box)return;
  e.preventDefault(); e.stopPropagation();
  try{ window.__spalOpen&&window.__spalOpen() }catch(x){}
 },true);
}catch(e){}
var list=el('div');list.id='spalList';
box.appendChild(inp);box.appendChild(list);w.appendChild(box);document.body.appendChild(w);
render(screens(''));
w.addEventListener('mousedown',function(ev){if(ev.target===w)close()});
var tmr=null;
inp.addEventListener('input',function(){
var q=inp.value.trim();
clearTimeout(tmr);
render(screens(q).slice(0,8));
if(q.length<2)return;
tmr=setTimeout(async function(){
try{
var d=await SB.rpc('rpc_global_search',{p_query:q});
var extra=[];
function push(arr,kind,route){
(arr||[]).forEach(function(r){
var t=r.name||r.productName||r.customerName||r.supplierName||r.invoiceNumber||r.code||r.variantCode||r.label||'لم يُسجَّل';
var s2=r.variantCode||r.code||r.invoiceNumber||r.phone||'';
extra.push({title:String(t),sub:String(s2||''),kind:kind,go:function(){nav(route)}})})}
push(d&&d.products,'صنف','items');
push(d&&d.customers,'عميل','customers');
push(d&&d.invoices,'فاتورة','invoices');
push(d&&d.suppliers,'مورد','suppliers');
if(document.getElementById('spalIn')&&inp.value.trim()===q)render(screens(q).slice(0,5).concat(extra.slice(0,10)));
}catch(e){try{window.__swallow&&window.__swallow('L4974',e)}catch(_){}}
},320);
});
inp.addEventListener('keydown',keys);
document.addEventListener('keydown',keys,true);
setTimeout(function(){inp.focus()},30);
}
window.__openSearch=open;
var sf=document.querySelector('header .search');
if(sf){sf.style.cursor='pointer';sf.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();open()},true)}
document.addEventListener('keydown',function(ev){
var k=(ev.key||'').toLowerCase();
if((ev.metaKey||ev.ctrlKey)&&k==='k'){ev.preventDefault();ev.stopPropagation();open();return}
if(k==='/'&&!OPEN&&!/input|textarea|select/i.test((document.activeElement&&document.activeElement.tagName)||'')){ev.preventDefault();open()}
},true);
})();
;
(function(){
var F=['name','nameEn','phone','address','taxRegistrationNumber','commercialRegister'];
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function el(n){return document.querySelector('[data-cof="'+n+'"]')}
function say(m){try{if(typeof window.toast==='function')window.toast(m)}catch(e){try{window.__swallow&&window.__swallow('L4993',e)}catch(_){}}}
function paintCo(){
try{
if(!document.getElementById('coLive'))return;
if(!(window.SB&&typeof SB.rpc==='function'))return;
SB.rpc('rpc_company_get',{}).then(function(d){d=d||{};
F.forEach(function(k){var e=el(k);if(e)e.value=(d[k]==null?'':d[k])});try{var lu=(d.logo_url!=null?d.logo_url:(d.logoUrl!=null?d.logoUrl:null))||null;window.__coLogoSaved=lu;if(!window.__coLogoDirty)window.__coLogo=lu;if(window.__coLogoPaint)window.__coLogoPaint()}catch(e){try{window.__swallow&&window.__swallow('L4999',e)}catch(_){}}var ne=el('name');if(ne){ne.value=(window.__coReal?window.__coReal(d.name):(d.name||''));ne.setAttribute('placeholder','اكتب اسم شركتك')}var hn=document.getElementById('coHeadName');if(hn)hn.textContent=(window.__coReal?window.__coReal(d.name):(d.name||''));
}).catch(function(e){window.__rpcErr&&window.__rpcErr('مراحل الفرصة',e)});
}catch(e){try{window.__swallow&&window.__swallow('L5001',e)}catch(_){}}}
function paintTax(){
try{
var box=document.getElementById('taxList');if(!box)return;
if(!(window.SB&&typeof SB.rpc==='function'))return;
SB.rpc('rpc_tax_definitions_list',{}).then(function(d){
var rows=Array.isArray(d)?d:((d&&d.rows)||[]);
if(!rows.length){box.innerHTML='';return}
var h='<div class="tw"><table style="min-width:760px"><thead><tr><th>الكود</th><th>الاسم</th><th>النسبة</th><th>النوع</th><th>الحالة</th></tr></thead><tbody>';
rows.forEach(function(r){
h+='<tr><td dir="ltr">'+esc(r.code||'')+'</td><td>'+esc(r.label_ar||'')+'</td><td dir="ltr">'+(r.rate==null?'لم يُسجَّل':esc(r.rate)+'%')+'</td><td>'+esc(r.tax_type||'لم يُسجَّل')+'</td><td>'+(r.is_active?'مفعّل':'معطّل')+(r.is_default?' · افتراضي':'')+'</td></tr>';
});
box.innerHTML=h+'</tbody></table></div>';
}).catch(function(e){window.__rpcErr&&window.__rpcErr('أسباب الخسارة',e)});
}catch(e){try{window.__swallow&&window.__swallow('L5015',e)}catch(_){}}}
document.addEventListener('click',function(e){
var b=e.target.closest?e.target.closest('[data-act="cosave"]'):null;
if(!b||!document.getElementById('coLive'))return;
e.preventDefault();
if(!(window.SB&&typeof SB.rpc==='function'))return;
var g=function(n){var x=el(n);return x?x.value:null};
var nm=(g('name')||'').trim();
if(!nm){say('اسم الشركة مطلوب');return}
SB.rpc('rpc_company_save',{p_name:nm,p_name_en:g('nameEn')||null,p_address:g('address')||null,p_phone:g('phone')||null,p_tax_registration_number:g('taxRegistrationNumber')||null,p_commercial_register:g('commercialRegister')||null,p_logo_url:(window.__coLogo===undefined?null:window.__coLogo),p_activity_code:null})
.then(function(__r1504){if(window.__v1504ok&&!window.__v1504ok(__r1504)){try{window.__v1504rej(__r1504,'rpc_company_save')}catch(_){}return}say('اتحفظ');window.__coLogoDirty=false;try{window.__coSet(nm)}catch(e){try{window.__swallow&&window.__swallow('L5025',e)}catch(_){}};try{paintCo()}catch(e){try{window.__swallow&&window.__swallow('L5025',e)}catch(_){}}}).catch(function(e){var m=(e&&(e.message||e.error_description||e.hint||e.details))||'';say(m?('مقدرناش نحفظ: '+m):'مقدرناش نحفظ')});
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__co2){
var w=function(r){var ret=_o.apply(this,arguments);
if(r==='settings-company'){setTimeout(paintCo,120);setTimeout(paintCo,700)}
if(r==='acc-settings'){setTimeout(paintTax,200);setTimeout(paintTax,900)}
return ret};
w.__co2=1;window.openRoute=w;}
window.__paintCo=paintCo;window.__paintTax=paintTax;
function blankStats(){try{var _busy=false;try{_busy=!!window.__listBusy}catch(_){}
[].slice.call(document.querySelectorAll('#screen .stat b')).forEach(function(b){
 if(b.getAttribute('data-live')==='1'){b.removeAttribute('data-wait');return}
 if(_busy){ b.setAttribute('data-wait','1'); b.textContent='بيتم التحميل…'; return }
 b.removeAttribute('data-wait'); b.textContent='لم يُسجَّل';
})}catch(e){try{window.__swallow&&window.__swallow('L5035',e)}catch(_){}}}
window.__blankStats=blankStats;
var _or=window.openRoute;
if(typeof _or==='function'&&!_or.__bst){var w2=function(){var ret=_or.apply(this,arguments);setTimeout(blankStats,30);setTimeout(blankStats,400);return ret};w2.__bst=1;window.openRoute=w2;}
setTimeout(blankStats,1500);
var _ol=window.openRoute;
if(typeof _ol==='function'&&!_ol.__liv){var w3=function(r){var ret=_ol.apply(this,arguments);if(window.__liveList){setTimeout(function(){window.__liveList(r)},80)}return ret};w3.__liv=1;window.openRoute=w3;}
})();
;

(function(){
  function pick(k){try{return localStorage.getItem(k)||''}catch(e){return ''}}
  function parse(t){try{return t?JSON.parse(t):null}catch(e){return null}}
  var compDone=false;
  function put(k,v){
    var _emp=(v===null||v===undefined||String(v).trim()==='');
    /* v1294: الكاش عرض مش مصدر — القيمة الفاضية متمسحش الاسم اللى جه من rpc_me */
    if(k==='user.name'){var gh=document.getElementById('greetH');if(gh&&!_emp)gh.textContent='صباح الخير، '+String(v).trim();}
    if(k==='user.company'){var cs=document.getElementById('coSep');if(cs&&!_emp)cs.style.display='';}
    if(v===null||v===undefined)return;
    v=String(v).trim();
    if(!v||v==='\u2014')return;
    [].slice.call(document.querySelectorAll('[data-var="'+k+'"]')).forEach(function(el){
      if((el.textContent||'').trim()!==v)el.textContent=v;
    });
  }
  /* v1294: مصدر واحد للهوية — rpc_me الأول، والكاش عرض */
  window.__applyIdentity=function(m){
    try{
      if(!m||typeof m!=='object')return;
      var nm=m.full_name /* عقد مختلط — الاحتياطى مقصود */ ||m.fullName||m.name||m.display_name||'';
      var co=m.company||m.company_name||m.companyName||'';
      if(String(nm).trim())put('user.name',String(nm).trim());
      if(String(co).trim())put('user.company',String(co).trim());
    }catch(e){}
  };
  function sessionUser(){
    try{if(window.SB&&typeof SB.session==='function'){var s=SB.session();if(s&&s.user)return s.user}}catch(e){try{window.__swallow&&window.__swallow('L5059',e)}catch(_){}}
    var keys=Object.keys(localStorage).filter(function(k){return /^sb-.*-auth-token$/.test(k)});
    for(var i=0;i<keys.length;i++){
      var o=parse(pick(keys[i]));if(!o)continue;
      var u=o.user||(o.currentSession&&o.currentSession.user)||null;
      if(u)return u;
    }
    return null;
  }
  function identity(){
    var u=sessionUser();
    if(u){
      var m=u.user_metadata||{};
      var nm=m.full_name||m.name||m.display_name||'';      if(!nm&&window.SB&&typeof SB.rpc==='function'){
        try{
          SB.rpc('rpc_users_list',{}).then(function(res){
            var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
            if(!rows.length)return;
            var mail=String(u.email||'').toLowerCase();
            var local=mail.indexOf('@')>0?mail.split('@')[0]:'';
            var hit=null;
            rows.forEach(function(r){
              var un=String(r.username||'').toLowerCase();
              if(!hit&&un&&(un===local||un===mail))hit=r;
            });
            if(!hit)rows.forEach(function(r){if(!hit&&r.full_name&&String(r.full_name).trim())hit=r});
            if(hit&&hit.full_name&&String(hit.full_name).trim())put('user.name',String(hit.full_name).trim());
          }).catch(function(e){window.__rpcErr&&window.__rpcErr('العملاء المحتملون',e)});
        }catch(e){try{window.__swallow&&window.__swallow('L5087',e)}catch(_){}}
      }

      put('user.name',nm);
      put('user.email',u.email||'');
    }
    if(window.SB&&typeof SB.rpc==='function'){
      try{
        SB.rpc('rpc_company_get').then(function(d){
          put('user.company',(window.__coReal?window.__coReal(d&&d.name):((d&&d.name)||''))||'شركتك');compDone=true
        }).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
      }catch(e){try{window.__swallow&&window.__swallow('L5098',e)}catch(_){}}
    }
  }
  function wireOrg(){
    var org=document.querySelector('aside .org');if(!org||org.__w)return;org.__w=1;
    org.style.cursor='default';
    org.removeAttribute('role');
    org.removeAttribute('aria-label');
  }
  var tries=0,iv=null;
  function retry(){
    tries++;
    try{identity()}catch(e){try{window.__swallow&&window.__swallow('L5110',e)}catch(_){}}
    if(!compDone&&window.SB&&typeof SB.rpc==='function'){
      try{
        SB.rpc('rpc_company_get').then(function(d){
          var c=document.querySelector('[data-var="user.company"]');
          if(c&&d){c.textContent=(window.__coReal?window.__coReal(d.name):d.name)||'شركتك';compDone=true}
        }).catch(function(e){ try{ var st=String((e&&(e.status||e.code))||''); if(/^(401|403)$/.test(st)||/42501|permission|مالكش صلاحية/i.test(String((e&&(e.message||e.details))||''))){ compDone=true; clearInterval(iv); } }catch(_){} });
      }catch(e){try{window.__swallow&&window.__swallow('L5117',e)}catch(_){}}
    }
    if(compDone||tries>=3)clearInterval(iv); /* v808: ٣ محاولات كحد أقصى بدل ٤٥ — محاولة فاشلة واحدة عيب واحد */
  }
  function go(){wireOrg();identity();if(!iv)iv=setInterval(retry,700)}
  var __dl=0;
  function bootDash(){
    if(window.__lastDash)return;
    if(__dl>40)return;
    __dl++;
    var hasSess=false;
    try{hasSess=!!(window.SB&&typeof SB.session==='function'&&SB.session())}catch(e){try{window.__swallow&&window.__swallow('L5128',e)}catch(_){}}
    if(hasSess&&typeof window.__dashLoad==='function'){
      try{window.__dashLoad()}catch(e){try{window.__swallow&&window.__swallow('L5130',e)}catch(_){}}
      if(window.__lastDash)return;
      setTimeout(bootDash,400);
      return;
    }
    setTimeout(bootDash,150);
  }
  bootDash();
  setTimeout(go,500);setTimeout(go,1500);setTimeout(go,3000);
  document.addEventListener('click',function(e){
    var t=e.target;
    if(t&&t.closest&&t.closest('#nav a,#nav button')){setTimeout(go,400)}
  },true);
})();

;

(function(){
  function isDark(){return document.documentElement.classList.contains('dark')}
  function px(v){var m=String(v).match(/[\d.]+/g);return m?m.map(Number):null}
  function fix(){
    if(!isDark())return;
    var roots=[document.getElementById('screen'),document.getElementById('lgw')].filter(Boolean);
    if(!roots.length)return;
    var all=[];
    roots.forEach(function(r){[].slice.call(r.querySelectorAll('*')).forEach(function(e){all.push(e)})});
    for(var i=0;i<all.length;i++){
      var e=all[i];
      if(!e.getClientRects().length)continue;
      if(e.hasAttribute('data-keepbg'))continue;
      var cs=getComputedStyle(e);
      var c=px(cs.backgroundColor);
      if(!c||c.length<3)continue;
      if(c.length>3&&c[3]<0.5)continue;
      var r=c[0],g=c[1],b=c[2];
      if(r>235&&g>235&&b>235){
        e.style.setProperty('background-color','#141c27','important');
        var f=px(cs.color);
        if(f&&f[0]>150&&f[1]>150&&f[2]>150)e.style.setProperty('color','var(--ink)','important');
      }else if(r>200&&g>215&&b>230){
        e.style.setProperty('background-color','rgba(47,123,240,.16)','important');
        e.style.setProperty('color','#6aa8f7','important');
      }
    }
  }
  var t=null;
  function soon(){clearTimeout(t);t=setTimeout(fix,80)}
  try{ window.__fillPayrollLists=fill }catch(_){}
 var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__dkf){var w=function(){var r=_o.apply(this,arguments);soon();setTimeout(fix,300);setTimeout(fix,900);return r};w.__dkf=1;window.openRoute=w}
  document.addEventListener('click',function(e){
    var x=e.target;
    if(x&&x.closest&&x.closest('#nav a,#nav button,.tab,#seg button')){soon();setTimeout(fix,400)}
  },true);
  try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L5187',e)}catch(_){}}
  [300,900,1800,3000].forEach(function(ms){setTimeout(fix,ms)});
  window.__darkFix=fix;
})();

;

(function(){
  var lastUid=null, sawNull=0, booted=false;
  function sess(){
    try{var s=(window.SB&&typeof SB.session==='function')?SB.session():null;return (s&&s.user)?s:null}catch(e){return null}
  }
  function uid(){var s=sess();if(!s)return null;return String(s.user.id||s.user.email||'u')}
  var wiped=function(){
    var ph=function(e,v){if((e.textContent||'').trim()!==v)e.textContent=v};
    var q=function(sel,fn){try{document.querySelectorAll(sel).forEach(fn)}catch(e){try{window.__swallow&&window.__swallow('L5202',e)}catch(_){}}};
    q('#pane [data-live]',function(e){e.removeAttribute('data-live')});
    q('#pane .card .val bdi,#pane .card .val > b,#pane .card.net b,#pane .card.op b,#pane [data-var]',function(e){ph(e,'لم يُسجَّل')});
    q('#pane .plot[data-ctitle]',function(e){e.className='plot empty';ph(e,'لم يُسجَّل')});
  };
  function load(){if(window.__dashBusy)return;window.__dashBusy=1;try{if(window.__dashLoad)window.__dashLoad()}catch(e){try{window.__swallow&&window.__swallow('L5207',e)}catch(_){}}setTimeout(function(){window.__dashBusy=0},1200)}
  function tick(){
    var u=uid();
    if(u){
      sawNull=0;
      if(u!==lastUid){
        lastUid=u;window.__lastDash=null;
        try{document.querySelectorAll('[data-live]').forEach(function(e){e.removeAttribute('data-live')})}catch(e){try{window.__swallow&&window.__swallow('L5214',e)}catch(_){}}
        try{if(window.__blankAll)window.__blankAll()}catch(e){try{window.__swallow&&window.__swallow('L5215',e)}catch(_){}}
        load();
      }else if(!window.__lastDash){load()}
    }else{
      if(lastUid!==null){sawNull++;if(sawNull>=2){lastUid=null;window.__lastDash=null;wiped();setTimeout(wiped,80);setTimeout(wiped,400)}}
      else{wiped()}
    }
    booted=true;
    setTimeout(tick,600);
  }
  tick();
  try{
    if(window.SB&&typeof SB.onAuthStateChange==='function'){
      SB.onAuthStateChange(function(){var u=uid();if(u){lastUid=null;sawNull=0;setTimeout(tick,0)}});
    }
  }catch(e){try{window.__swallow&&window.__swallow('L5230',e)}catch(_){}}
  window.__authWatch=function(){lastUid=null;sawNull=0;tick()};
  try{
    var _dl0=window.__dashLoad;
    if(typeof _dl0==='function'){
      window.__dashLoad=function(){
        var s=null;try{s=(window.SB&&typeof SB.session==='function')?SB.session():null}catch(e){try{window.__swallow&&window.__swallow('L5236',e)}catch(_){}}
        if(!s||!s.user)return;
        return _dl0.apply(this,arguments);
      };
    }
  }catch(e){try{window.__swallow&&window.__swallow('L5241',e)}catch(_){}}
})();

;

/* ---- settings engine: real load + real save + read-back verify ---- */
(function(){
  var POS_FIELDS=[
    {label:'عملة نقطة البيع', key:'pos_currency', kind:'txt', hint:'العملة اللي بتتحسب بيها مبيعات نقطة البيع.'},
    {label:'المستودع الافتراضي لنقطة البيع', key:'pos_default_warehouse_id', kind:'wh', hint:'المخزن اللي منه بتتصرف مبيعات نقطة البيع.'},
    {label:'السماح بالبيع الآجل', key:'pos_allow_credit_sales', kind:'bool', hint:'لو «نعم» تقدر تبيع بالآجل من شاشة البيع.'},
    {label:'طباعة الإيصال', key:'pos_print_receipt', kind:'bool', hint:'لو «نعم» الإيصال بيتطبع بعد كل عملية بيع.'},
    {label:'تقريب النقدية', key:'pos_cash_rounding', kind:'num', hint:'أقرب فئة بيتم تقريب الإجمالي النقدي عليها (مثال 0.25).'},
    {label:'بادئة رقم الفاتورة', key:'pos_invoice_prefix', kind:'txt', hint:'أول جزء من رقم فاتورة نقطة البيع.'}
  ];
  var FIN_FIELDS=[
        {label:'ضريبة القيمة المضافة مفعّلة', key:'vatEnabled', kind:'bool', hint:'بتتحسب على الفاتورة — دى اللى بتحكم ضريبة كل سطر. مش هى الضريبة اللى فى قائمة الدخل.'},
    {label:'نسبة ضريبة القيمة المضافة', key:'vatDefaultRate', kind:'num', hint:'النسبة الافتراضية اللي بتتطبق على سطور الفاتورة.'},
    {label:'طريقة حساب الضريبة', key:'vatMode', kind:'sel', opts:[['exclusive','غير شاملة (تتضاف على السعر)'],['inclusive','شاملة (داخل السعر)']], hint:'هل الضريبة بتتضاف على السعر ولا داخل فيه.'},
        {label:'الضريبة العامة مفعّلة', key:'taxEnabled', kind:'bool', hint:'بتظهر فى قائمة الدخل بس — مش بتتحسب على الفاتورة. الفلاج ده منفصل عن «ضريبة القيمة المضافة مفعّلة».'},
    {label:'نسبة الضريبة العامة', key:'taxRate', kind:'num', hint:'النسبة اللي بتتطبق على الفواتير لما الضريبة العامة مفعّلة.'},
        {label:'رسم إداري على الفواتير', key:'adminFeeEnabled', kind:'bool', hint:'رسوم إدارية شهرية على الفواتير — مش ضريبة. بتتطبّق من تشغيل الرسم الشهرى.'},
  ];
  var SALES_FIELDS=[
    {label:'مدة السماح بالسداد (أيام)', key:'terms_days', kind:'num', hint:'بتحدد تاريخ استحقاق الفواتير الجديدة وتقارير الأعمار.'},
    {label:'صلاحية عرض السعر (أيام)', key:'quotationValidityDays', kind:'num', hint:'بتحدد آخر يوم يقبل فيه عرض السعر قبل ما ينتهي.'}
  ];
  var SPEC={
    'configuration':SALES_FIELDS,
    'fin-settings':FIN_FIELDS,
    'pos-config':POS_FIELDS,
    'inv-config':[
      /* v1676 (عيب 46): الحقل ده كان «للعرض فقط» ومكتوب تحته حرفيًا «مفيش مفتاح بيغيّرها»
         وده كذب — القاعدة فيها rpc_valuation_method_set_company. بقى اختيار حقيقي،
         والتغيير بيمشي على الدالة وبيعرض تحذيرها (note) وأرقامها. مفيش حفظ صامت. */
      {label:'طريقة التقييم', key:'inventoryValuationMethod', kind:'vm',
       opts:[['FIFO','الوارد أولاً صادر أولاً (FIFO)'],['AVG','المتوسط المرجح']],
       hint:'التغيير بيسري على الحركات الجديدة للأصناف اللي مش مثبتة. الأصناف اللي عليها حركة مخزون بتتثبت على طريقتها الحالية، وتغييرها بيبقى بإعادة تقييم مسجّلة.'},
      {label:'الحد الأدنى للتنبيه', key:'lowStockThresholdDefault', kind:'num',
       hint:'حد التنبيه الافتراضي اللي بيتطبق على الأصناف اللي ملهاش حد خاص.'}
    ]
  };
  var cache=null, wired={}, injected={}, lastRoute=null;

  function say(msg,isErr){
    try{
      if(isErr){ if(typeof banner==='function'){banner(msg,'err');return} }
      if(typeof toast==='function'){toast(msg);return}
      if(typeof banner==='function'){banner(msg,isErr?'err':'ok');return}
    }catch(e){try{window.__swallow&&window.__swallow('L5287',e)}catch(_){}}
  }
  async function load(force){
    if(cache&&!force)return cache;
    var rows=await SB.table('settings','select=key,value&limit=500');
    var m={};(rows||[]).forEach(function(r){if(r&&r.key!=null)m[r.key]=r.value});
    cache=m;return m;
  }
  function norm(t){return String(t||'').replace(/\s*\*+\s*$/,'').trim()}
  function fieldByLabel(lab){
    var hit=null;
    document.querySelectorAll('#screen .field2').forEach(function(f){
      if(hit)return;
      var l=f.querySelector('label');
      if(l&&norm(l.textContent)===lab)hit=f;
    });
    return hit;
  }
  function hintHTML(sp){
    return sp.hint?'<span class="mut setHint" style="display:block;font-size:11px;margin-top:5px;line-height:1.5">'+sp.hint+'</span>':'';
  }
  function fieldHTML(sp){
    var ctl='';
    if(sp.kind==='bool'){
      ctl='<select class="ctl"><option value="true">نعم</option><option value="false">لا</option></select>';
    }else if(sp.kind==='wh'){
      ctl='<select class="ctl"><option value="">لم يُسجَّل</option></select>';
    }else if(sp.kind==='num'){
      ctl='<input class="ctl" type="number" step="0.01">';
    }else{
      ctl='<input class="ctl" type="text">';
    }
    return '<div class="field2"><label>'+sp.label+'</label>'+ctl+hintHTML(sp)+'<span class="err">هذا الحقل مطلوب</span></div>';
  }
  function cardFor(id,title,fields,withSave){
    var card=document.createElement('div');
    card.id=id;card.className='card sec';card.style.marginBottom='14px';
    card.innerHTML='<div class="top"><h4>'+title+'</h4></div>'+
      '<div class="cols" style="--n:3">'+fields.map(fieldHTML).join('')+'</div>'+
      (withSave?'<div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="b p" data-act="set-save">حفظ</button></div>':'');
    return card;
  }
  var INJECT={
    'configuration':function(){
      if(document.getElementById('salesKeysCard'))return;
      var host=document.querySelector('#screen')||document.body;
      var hasSave=host.querySelector('[data-act="save"],[data-act="set-save"]');
      var card=cardFor('salesKeysCard','شروط السداد وصلاحية العروض',SALES_FIELDS,!hasSave);
      var last=null;host.querySelectorAll('.card.sec').forEach(function(x){last=x});
      if(last&&last.parentNode)last.parentNode.insertBefore(card,last.nextSibling);
      else host.appendChild(card);
    },
    'fin-settings':function(){
      if(document.getElementById('finKeysCard'))return;
      var host=document.querySelector('#screen')||document.body;
      var hasSave=host.querySelector('[data-act="save"],[data-act="set-save"]');
      var card=cardFor('finKeysCard','إعدادات الضريبة والرسوم المحفوظة',FIN_FIELDS,!hasSave);
      var last=null;host.querySelectorAll('.card.sec').forEach(function(x){last=x});
      if(last&&last.parentNode)last.parentNode.insertBefore(card,last.nextSibling);
      else host.appendChild(card);
      /* v825: سطر حالة صريح */
      try{
       if(!document.getElementById('finVatStatus')){
        var stv=document.createElement('div'); stv.id='finVatStatus'; stv.className='note';
        stv.style.cssText='margin-top:10px;font-size:12.5px';
        stv.textContent='الضريبة على الفواتير: بيتم القراءة…';
        card.appendChild(stv);
       }
       SB.table('settings','select=key,value&key=in.(vatEnabled,taxEnabled)').then(function(rows){
        var m={}; (rows||[]).forEach(function(r){ if(r&&r.key!=null)m[r.key]=String(r.value); });
        var el=document.getElementById('finVatStatus'); if(!el)return;
        var vat=(m.vatEnabled==='true'||m.vatEnabled==='1');
        var tx=(m.taxEnabled==='true'||m.taxEnabled==='1');
        el.textContent='الضريبة على الفواتير: '+(vat?'مفتوحة':'مقفولة')+' · الضريبة فى قائمة الدخل: '+(tx?'ظاهرة':'مخفية');
       }).catch(function(){
        var el=document.getElementById('finVatStatus'); if(el)el.textContent='الضريبة على الفواتير: مش قادر أقرا الحالة دلوقتى.';
       });
      }catch(_){try{window.__swallow&&window.__swallow('L5500',_)}catch(_){}}
    },
    'pos-config':function(){
      if(document.getElementById('posKeysCard'))return;
      var host=document.querySelector('#screen [data-form]')||document.getElementById('screen');
      if(!host)return;
      var card=document.createElement('div');
      card.id='posKeysCard';
      card.className='card sec';
      card.style.marginBottom='14px';
      card.innerHTML='<div class="top"><h4>إعدادات نقاط البيع المحفوظة</h4></div>'+
        '<div class="cols" style="--n:3">'+POS_FIELDS.map(fieldHTML).join('')+'</div>';
      var last=null;host.querySelectorAll('.card.sec').forEach(function(x){last=x});
      if(last&&last.parentNode)last.parentNode.insertBefore(card,last.nextSibling);
      else host.appendChild(card);
    }
  };
  async function whOptions(){
    try{
      var r=await SB.rpc('rpc_warehouses_select_list',{});
      var rows=(r&&r.rows)||[];
      return rows.map(function(x){return [x.id,(x.name||x.code||'')]});
    }catch(e){return []}
  }
  /* v1677 (عيب 46): طريقة التقييم — مفيش تغيير من غير تأكيد.
     المستخدم بيشوف الأرقام الأول (من rpc_valuation_settings_get)، يوافق، وبعدها النداء. */
  function vmWire(ctl){
    if(ctl.__vmWired)return; ctl.__vmWired=1;
    var panel=null, vs=null, busy=false;
    function esc(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') }
    function pbox(){
      if(!panel){
        panel=document.createElement('div');
        panel.className='note'; panel.setAttribute('data-vm-warn','1');
        panel.style.cssText='display:none;margin-top:8px;font-size:12.5px;line-height:1.6;padding:10px 12px;border-radius:8px';
      }
      return panel;
    }
    function paint(html,isErr){
      var b=pbox();
      b.style.display='block';
      b.style.background=isErr?'#fef2f2':'#fffbeb';
      b.style.border='1px solid '+(isErr?'#fecaca':'#fcd34d');
      b.style.color=isErr?'#b91c1c':'#92400e';
      b.innerHTML=html;
      if(!b.parentNode && ctl.parentNode)ctl.parentNode.appendChild(b);
    }
    function hide(){ if(panel){ panel.style.display='none'; panel.innerHTML='' } }
    function orig(){ return String(ctl.getAttribute('data-orig')||'') }
    ctl.addEventListener('change',function(){
      var to=String(ctl.value||'');
      if(to===orig()){ hide(); return }
      hide();
      paint('بيتم حساب أثر التغيير…',false);
      /* v1678: الأرقام من rpc_valuation_method_preview — قراءة فقط، نفس أرقام set_company من غير كتابة.
         لو فشلت: مفيش تغيير خالص (مش بنغيّر حاجة من غير ما نعرف أثرها). */
      SB.rpc('rpc_valuation_method_preview',{p_method:to}).then(function(r){
        var d=(Array.isArray(r)?r[0]:r)||{};
        if(d&&d.ok===false) throw new Error(String(d.message||d.error||'مرفوض'));
        if(d&&d.changed===false){
          paint('<b>'+esc(String(d.note||'الإعداد زي ما هو، مفيش تغيير'))+'</b>',false);
          return;
        }
        var curM=String(d.currentMethod||orig()||''), tgt=String(d.targetMethod||to);
        paint('<b>تأكيد: تغيير طريقة التقييم من '+esc(curM)+' إلى '+esc(tgt)+'؟</b>'
          +(d.note?('<div style="margin-top:6px">'+esc(String(d.note))+'</div>'):'')
          +'<div style="margin-top:6px">مثبت على طريقة تانية ومش هيتأثر: <b>'+String(d.pinnedDifferent==null?0:d.pinnedDifferent)+'</b>'
          +' (منهم <b>'+String(d.pinnedDifferentWithStock==null?0:d.pinnedDifferentWithStock)+'</b> عليهم مخزون)'
          +' · هيمشوا على الجديدة: <b>'+String(d.following==null?0:d.following)+'</b>'
          +' · هيتثبتوا على طريقتهم دلوقتي: <b>'+String(d.frozen==null?0:d.frozen)+'</b></div>'
          +'<div style="display:flex;gap:8px;margin-top:9px"><button class="b p" type="button" data-vm-ok style="font-size:12px;padding:5px 12px">أيوه، غيّرها</button>'
          +'<button class="b g" type="button" data-vm-no style="font-size:12px;padding:5px 12px">إلغاء</button></div>',false);
      }).catch(function(e){
        var m=''; try{ m=String((e&&(e.message||e.details))||e||'') }catch(_){}
        paint('<b>مقدرناش نحسب أثر التغيير — مفيش تغيير حصل</b><div style="margin-top:6px">'+esc(m)+'</div>'
          +'<div style="margin-top:6px">الحقل رجع لقيمته القديمة ('+esc(orig())+').</div>'
          +'<div style="display:flex;gap:8px;margin-top:9px"><button class="b g" type="button" data-vm-no style="font-size:12px;padding:5px 12px">تمام</button></div>',true);
        ctl.value=orig();
      });
    },true);
    pbox().addEventListener('click',function(e){
      var t=e.target;
      if(!t||!t.closest)return;
      if(t.closest('[data-vm-no]')){ e.preventDefault(); ctl.value=orig(); hide(); return }
      if(!t.closest('[data-vm-ok]'))return;
      e.preventDefault();
      if(busy)return; busy=true;
      var to=String(ctl.value||'');
      ctl.disabled=true;
      paint('بيتم التغيير…',false);
      SB.rpc('rpc_valuation_method_set_company',{p_method:to}).then(function(r){
        var d=(Array.isArray(r)?r[0]:r)||{};
        if(d&&d.ok===false) throw new Error(String(d.message||d.error||'مرفوض'));
        ctl.setAttribute('data-orig',to); ctl.disabled=false; busy=false; vs=null; cache=null;
        var note=String(d.note||'');
        var nums='مثبت على طريقة تانية: '+String(d.pinnedDifferent==null?0:d.pinnedDifferent)
          +' (منهم '+String(d.pinnedDifferentWithStock==null?0:d.pinnedDifferentWithStock)+' عليهم مخزون)'
          +' · هيتغير مع الإعداد: '+String(d.following==null?0:d.following);
        paint(note?('<b>'+esc(note)+'</b><div style="margin-top:6px">'+esc(nums)+'</div>'):esc(nums),false);
        say('طريقة التقييم بقت '+to);
      }).catch(function(e){
        ctl.disabled=false; busy=false; ctl.value=orig();
        var m='';
        try{ var cc=[e&&e.message,e&&e.details,e&&e.hint]; for(var i=0;i<cc.length;i++){ var x=String(cc[i]==null?'':cc[i]).trim(); if(x){m=x;break} } }catch(_){}
        if(!m)m=String(e||'');
        paint('<b>مقدرناش نغيّر طريقة التقييم</b><div style="margin-top:6px">'+esc(m)+'</div><div style="margin-top:6px">الحقل رجع لقيمته القديمة ('+esc(orig())+').</div>',true);
      });
    },true);
  }
  async function wire(){
    /* v1300: esc محلى — الشاشة كانت بترمى خطأ إن esc مش معرّف، وده كان بيوقف تحميل القوائم */
    var esc=(window.__esc||function(x){return String(x==null?'':x)});
    var route=(typeof ROUTE!=='undefined')?ROUTE:'';
    var spec=SPEC[route];if(!spec)return;
    var justInj=0;
    if(INJECT[route]&&(!injected[route]||!document.querySelector('#screen [id$="KeysCard"]'))){INJECT[route]();injected[route]=1;justInj=1}
    if(wired[route]&&!justInj&&document.querySelector('#screen [data-set-key]'))return;
    var st;try{st=await load()}catch(e){return}
    var whs=null;
    var done=0;
    for(var i=0;i<spec.length;i++){
      var sp=spec[i];
      var f=fieldByLabel(sp.label);if(!f)continue;
      var ctl=f.querySelector('input,select,textarea');if(!ctl)continue;
      if(!f.querySelector('.setHint')&&sp.hint){
        var hs=document.createElement('span');
        hs.className='mut setHint';
        hs.style.cssText='display:block;font-size:11px;margin-top:5px;line-height:1.5';
        hs.textContent=sp.hint;
        ctl.parentNode.insertBefore(hs,ctl.nextSibling);
      }
      if(sp.kind==='vm'){
        /* v1676: اختيار حقيقي — مش data-set-key عشان زرار الحفظ العام مايكتبهوش بصمت */
        ctl.innerHTML=sp.opts.map(function(o){
          return '<option value="'+esc(String(o[0]))+'">'+esc(String(o[1]))+'</option>';
        }).join('');
        var curM=(st[sp.key]==null)?'':String(st[sp.key]);
        if(curM)ctl.value=curM;
        ctl.removeAttribute('disabled');
        ctl.removeAttribute('data-set-key');
        ctl.removeAttribute('data-inv-key');
        ctl.setAttribute('data-vm','1');
        ctl.setAttribute('data-orig',String(ctl.value||''));
        vmWire(ctl);
        done++;
        continue;
      }
      if(sp.kind==='ro'){
        ctl.setAttribute('disabled','disabled');
        ctl.removeAttribute('data-set-key');
        ctl.removeAttribute('data-inv-key');
        ctl.title='للعرض فقط';
        done++;
        continue;
      }
      ctl.setAttribute('data-set-key',sp.key);
      ctl.removeAttribute('data-inv-key');
      var cur=(st[sp.key]==null)?'':String(st[sp.key]);
      if(sp.kind==='sel'||sp.kind==='ro'){
        ctl.innerHTML=sp.opts.map(function(o){
          return '<option value="'+esc(String(o[0]))+'"'+(o[0]===cur?' selected':'')+'>'+esc(String(o[1]))+'</option>';
        }).join('');
        if(!ctl.value&&sp.opts.length)ctl.value=sp.opts[0][0];
      }else if(sp.kind==='wh'){
        if(!whs)whs=await whOptions();
        ctl.innerHTML='<option value="">لم يُسجَّل</option>'+whs.map(function(o){
          return '<option value="'+esc(String(o[0]))+'"'+(o[0]===cur?' selected':'')+'>'+esc(String(o[1]))+'</option>';
        }).join('');
        ctl.value=cur;
      }else if(sp.kind==='bool'){
        var bv=(cur==='true'||cur==='1')?'true':'false';
        if(cur==='')bv='';
        ctl.innerHTML='<option value="">لم يُسجَّل</option><option value="true"'+(bv==='true'?' selected':'')+'>نعم</option><option value="false"'+(bv==='false'?' selected':'')+'>لا</option>';
        ctl.value=bv;
      }else{
        ctl.value=cur;
      }
      ctl.setAttribute('data-orig',ctl.value==null?'':String(ctl.value));
      done++;
    }
    if(done){
      wired[route]=1;
      document.querySelectorAll('#screen [data-act="save"]').forEach(function(b){
        var c=b.cloneNode(true);
        c.setAttribute('data-act','set-save');
        b.parentNode.replaceChild(c,b);
      });
    }
  }
  var saving=false;
  async function save(b){
    if(window.__posCfgFail){ try{ say('تعذّر تحميل الإعدادات — الحفظ مقفول لحد ما التحميل ينجح'); }catch(_){} return }
    if(saving)return;
    saving=true;
    setTimeout(function(){saving=false},900);
    var pairs=[],seen={};
    document.querySelectorAll('#screen [data-set-key]').forEach(function(c){
      var k=c.getAttribute('data-set-key');var v=(c.value==null?'':String(c.value)).trim();
      if(v==='')return;
      if(v===c.getAttribute('data-orig'))return;
      if(seen[k])return;
      seen[k]=1;
      pairs.push({key:k,value:v,el:c});
    });
    if(!pairs.length){say('مفيش أي قيمة متغيّرة تحفظها');return}
    b.disabled=true;
    var okKeys=[],failMsg=null;
    try{
      /* v1021: مفاتيح نقاط البيع ليها دالة بكائن camelCase */
      var POSMAP={pos_currency:'currency',pos_default_warehouse_id:'defaultWarehouseId',pos_allow_credit_sales:'allowCreditSales',
                  pos_print_receipt:'printReceipt',pos_cash_rounding:'cashRounding',pos_invoice_prefix:'invoicePrefix'};
      var posObj={},posKeys=[];
      for(var i=0;i<pairs.length;i++){
        var pk=pairs[i].key;
        if(POSMAP[pk]){
          var pv2=pairs[i].value;
          if(pk==='pos_allow_credit_sales'||pk==='pos_print_receipt') pv2=/نعم|true|مفعّل/i.test(pv2);
          else if(pk==='pos_cash_rounding') pv2=Number(pv2);
          posObj[POSMAP[pk]]=pv2; posKeys.push(pk);
        } else {
          await SB.rpc('rpc_set_setting',{p_key:pk,p_value:String(pairs[i].value)});
        }
      }
      if(posKeys.length) await SB.rpc('rpc_pos_settings_save',{p_settings:posObj});
      var after=await load(true);
      var bad=pairs.filter(function(x){ return posKeys.indexOf(x.key)>=0 ? false : String(after[x.key])!==String(x.value) });
      if(bad.length)failMsg='الحفظ لم يتأكد من الداتابيز: '+bad.map(function(x){return x.key}).join('، ');
      else{
        pairs.forEach(function(x){x.el.setAttribute('data-orig',String(x.value))});
        okKeys=pairs.map(function(x){return x.key});
      }
    }catch(e){
      failMsg='الحفظ فشل: '+((e&&e.message)?e.message:e);
    }finally{
      b.disabled=false;
    }
    if(failMsg)say(failMsg,true);
    else say('اتحفظ واتأكد بالقراءة: '+okKeys.join('، '));
  }
  document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('[data-act="set-save"]'):null;
    if(!b||!b.closest('#screen'))return;
    var route=(typeof ROUTE!=='undefined')?ROUTE:'';
    if(!SPEC[route])return;
    e.preventDefault();e.stopPropagation();
    save(b);
  },true);

  var t=null;
  function tick(){
    var route=(typeof ROUTE!=='undefined')?ROUTE:'';
    if(route!==lastRoute){lastRoute=route;wired={};injected={}}
    wire();
    /* dead nav fix: «العملاء» sub-item must open the customers screen */
    document.querySelectorAll('#nav .sub button[data-todo]').forEach(function(x){
      if(norm(x.textContent)==='العملاء'){
        x.removeAttribute('data-todo');
        x.onclick=function(ev){ev.preventDefault();ev.stopPropagation();try{openRoute('customers')}catch(e){try{window.__swallow&&window.__swallow('L5486',e)}catch(_){}}};
      }
    });
    t=setTimeout(tick,700);
  }
  setTimeout(tick,900);
  window.__settingsEngine={load:load,spec:SPEC};
})();

;
(function(){
function tb(){return document.getElementById('ivItems')}
function setBody(h){var t=tb();if(t)t.innerHTML=h}
function fail(){setBody('<tr><td colspan="6" class="mut" style="text-align:center">التفاصيل مش متاحة</td></tr>')}
function nf(n){if(n==null||n==='')return 'لم يُسجَّل';var v=Number(n);if(!isFinite(v))return 'لم يُسجَّل';return v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function pick(o,keys){for(var i=0;i<keys.length;i++){if(o&&o[keys[i]]!=null&&o[keys[i]]!=='')return o[keys[i]]}return null}
function itemsOf(res){var it=res&&res.items;if(!it)return [];if(Array.isArray(it))return it;return it.rows||it.lines||it.items||[]}
function fillIvField(label,val){
try{
var fs=document.querySelectorAll('#screen .field2, #screen .field');
for(var i=0;i<fs.length;i++){
var f=fs[i];
var lb=f.querySelector('label');
var t=((lb?lb.textContent:f.textContent)||'').trim();
if(t.indexOf(label)===0){
var inp=f.querySelector('input,textarea');
if(inp){inp.value=(val==null||val==='')?'لم يُسجَّل':String(val);}
return;
}
}
}catch(e){try{window.__swallow&&window.__swallow('L5515',e)}catch(_){}}
}
function ivRetOf(res){
try{
var cand=[['returns_total',res&&res.returns_total],['returnsTotal',res&&res.returnsTotal],['credit_notes_total',res&&res.credit_notes_total],['credits_total',res&&res.credits_total]];
for(var i=0;i<cand.length;i++){ var v=cand[i][1]; if(v!=null&&v!==''&&isFinite(Number(v)))return Number(v) }
}catch(e){}
return null;
}
function ivNotes(res){
var a=(res&&(res.credit_notes /* عقد مختلط — الاحتياطى مقصود */ ||res.creditNotes))||[];
if(!Array.isArray(a))a=(a&&(a.rows||a.data))||[];
return Array.isArray(a)?a:[];
}
function ivReturns(res){
try{
var scr=document.getElementById('screen'); if(!scr)return;
var total=ivRetOf(res), notes=ivNotes(res);
var old=document.getElementById('ivRetBox'); if(old)old.remove();
/* v1733 (عيب 29-ب): returns_total بيرجع 0 لكل فاتورة عادية، والكود كان بيعدّ 0 = «فيه مرتجع»،
   فكان بيحط شيب «مرتجع» جنب رقم كل فاتورة وصندوق «مرتجع مسجّل 0.00». بقى لازم مرتجع فعلى. */
if(!(total>0)&&!notes.length)return;
var money=function(v){var n=Number(v);if(!isFinite(n))return 'لم يُسجَّل';return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})};
var h='<div id="ivRetBox" class="card sec" style="margin-bottom:12px;border-inline-start:4px solid #b45309">';
h+='<div class="top"><h4>مرتجع مسجّل على الفاتورة</h4>'+(total!=null?('<b style="font-size:16px">'+money(total)+'</b>'):'')+'</div>';
h+='<div class="mut" style="font-size:12.5px;margin-top:4px">الفلوس رجعت للعميل، والمرتجع متسجّل كمستند منفصل — عشان كده حالة الفاتورة نفسها ممكن تفضل «مدفوعة بالكامل».</div>';
if(notes.length){
h+='<div class="tw" style="margin-top:8px"><table><thead><tr><th>الإشعار الدائن</th><th>التاريخ</th><th>المبلغ</th><th>الحالة</th></tr></thead><tbody>';
notes.forEach(function(n){
var no=n.credit_note_no /* عقد مختلط — الاحتياطى مقصود */ ||n.creditNoteNo||n.note_no /* عقد مختلط — الاحتياطى مقصود */ ||n.noteNo||n.number||n.no||'لم يُسجَّل';
var dt=n.note_date /* عقد مختلط — الاحتياطى مقصود */ ||n.noteDate||n.date||n.created_at||'';
var tt=(n.total!=null?n.total:(n.grand_total!=null?n.grand_total:n.amount));
h+='<tr><td><bdi dir="ltr">'+String(no)+'</bdi></td><td><bdi dir="ltr">'+String(dt||'').slice(0,10)+'</bdi></td><td><bdi dir="ltr">'+(tt==null?'لم يُسجَّل':money(tt))+'</bdi></td><td>'+String(n.status||'لم يُسجَّل')+'</td></tr>';
});
h+='</tbody></table></div>';
}
h+='</div>';
var box=document.createElement('div'); box.innerHTML=h;
var node=box.firstChild;
var _items=document.getElementById('ivItems');
var _anchor=_items?(_items.closest('.card')||_items.closest('table')):null;
if(_anchor&&_anchor.parentNode)_anchor.parentNode.insertBefore(node,_anchor);
else{
 var ph=scr.querySelector('.phead');
 if(ph&&ph.parentNode)ph.parentNode.insertBefore(node,ph.nextSibling);
 else scr.insertBefore(node,scr.firstChild);
}
var t=document.getElementById('ivTitle');
try{ if(t&&!document.querySelector('.iv-ret-chip')){ var ch=document.createElement('span'); ch.className='chip iv-ret-chip'; ch.style.cssText='background:#fef2f2;color:#b91c1c;margin-inline-start:8px;font-size:11px;vertical-align:middle'; ch.textContent='مرتجع'; if(t.parentNode)t.parentNode.insertBefore(ch,t.nextSibling); } }catch(e){}
}catch(e){try{window.__swallow&&window.__swallow('L5580',e)}catch(_){}}
}
function render(res){
var inv=(res&&res.invoice)||{};
try{ ivReturns(res) }catch(e){}
try{window.__ivInv=inv}catch(e){try{window.__swallow&&window.__swallow('L5519',e)}catch(_){}}
/* v1194: الحقول كانت بتتعرض «لم يُسجّل» والبيانات موجودة — الاسم الصح للحقل مش مؤكد،
   فبنقرا كل الأسماء المحتملة بدل ما نعرض فراغ يوهم المستخدم إن مفيش تاريخ أو مستودع. */
function ivF(o,ks){ for(var i=0;i<ks.length;i++){ var x=o?o[ks[i]]:null; if(x!=null&&String(x).trim()!=='')return x } return null }
fillIvField('العميل',ivF(inv,['customer_name','customerName','party_name','partyName']));
fillIvField('تاريخ القيد',fmtDate(ivF(inv,['invoice_date','invoiceDate','entry_date','entryDate','doc_date','docDate','date'])));
fillIvField('تاريخ الاستحقاق',fmtDate(ivF(inv,['due_date','dueDate','payment_due_date','paymentDueDate'])));
fillIvField('العملة',ivF(inv,['currency_code','currencyCode','currency']));
/* v1738 (عيب 31): مفاتيح المستودع على مستوى الرد الأعلى (res.warehouseName/warehouse/warehouses)
   مش جوه res.invoice — والكود كان بيدوّر جوه الفاتورة فيطبع «لم يُسجَّل». «متعدد» لو أكتر من مستودع. */
var _whTxt=(res&&res.warehouseName)||(res&&res.warehouse&&res.warehouse.name)||(inv&&inv.warehouseName)||(inv&&inv.warehouse&&inv.warehouse.name)||ivF(inv,['warehouse_name','warehouse_code','store_name','storeName']);
if(!_whTxt&&res&&Array.isArray(res.warehouses)){_whTxt=res.warehouses.length>1?'متعدد':((res.warehouses[0]&&(res.warehouses[0].name||res.warehouses[0].code))||null)}
if(!_whTxt&&inv&&Array.isArray(inv.warehouses)){_whTxt=inv.warehouses.length>1?'متعدد':((inv.warehouses[0]&&(inv.warehouses[0].name||inv.warehouses[0].code))||null)}
fillIvField('المستودع',_whTxt);
var t=document.getElementById('ivTitle');try{var _h=t&&t.parentElement;if(_h){var _pb=_h.querySelector('.badge2.pos');if(_pb)_pb.style.display='none';var _tg=_h.querySelector('.tgo');var _stv=pick(inv,['status']);if(_tg)_tg.textContent=(_stv==null?'لم يُسجَّل':String(_stv))}}catch(e){try{window.__swallow&&window.__swallow('L5522',e)}catch(_){}}
var no=pick(inv,['invoice_number']);
if(t&&no)t.textContent=String(no);
var items=itemsOf(res);
if(!items.length){setBody('<tr><td colspan="6" class="mut" style="text-align:center">لا توجد بنود</td></tr>');return}
setBody(items.map(function(it){
var n=pick(it,['productName'])||'لم يُسجَّل';
var q=pick(it,['qty']);
var p=pick(it,['unitPrice']);
var amt=pick(it,['lineTotal']);var dsc=pick(it,['discount','discountAmount','discount_amount']);
if(amt==null&&p!=null&&q!=null)amt=Number(p)*Number(q);
return '<tr><td>'+n+'</td><td>'+(pick(it,['uom'])||'لم يُسجَّل')+'</td><td>'+(q==null?'لم يُسجَّل':q)+'</td><td>'+(p==null?'لم يُسجَّل':nf(p))+'</td><td>'+(dsc==null?'0.00':nf(dsc))+'</td><td><b>'+(amt==null?'لم يُسجَّل':nf(amt))+'</b></td></tr>';
}).join(''))}
async function load(){
if(typeof ROUTE==='undefined'||ROUTE!=='invoice-view')return;
var _k=(window.__docId||window.__docNo||'')+'';if(window.__ivDone===_k||window.__ivBusy===_k)return;window.__ivBusy=_k;
setBody('<tr><td colspan="6" class="mut" style="text-align:center">…</td></tr>');
if(!(window.SB&&typeof SB.rpc==='function')){fail();return}
try{
var id=window.__docId||'';
if(!id){
var q=window.__docNo||'';
var lst=await SB.rpc('rpc_invoices_list',{p_search:q||null,p_page:1,p_size:q?5:1});
var rows=(lst&&lst.rows)||[];
if(q){for(var i=0;i<rows.length;i++){var r=rows[i];var d=String(pick(r,['invoice_number'])||'');if(d&&d.indexOf(q)>-1){id=r.id;break}}}
if(!id&&rows[0])id=rows[0].id;
}
if(!id){fail();return}
var res=await SB.rpc('rpc_get_invoice_details',{p_invoice_id:id});
render(res||{});window.__ivDone=_k;window.__ivBusy=null;
}catch(e){window.__ivBusy=null;fail()}
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__ivwired){
window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='invoice-view'){setTimeout(load,80);setTimeout(load,1200)}return ret};
try{_o.__ivwired=1}catch(e){try{window.__swallow&&window.__swallow('L5557',e)}catch(_){}}
}
if(typeof ROUTE!=='undefined'&&ROUTE==='invoice-view')setTimeout(load,400);
})();
/* v487: زرار «فك الدفع» على شاشة الفاتورة — rpc_invoice_unpay */
(function(){
if(window.__unpay487)return; window.__unpay487=1;
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(window.toast)window.toast(m);else alert(m)}catch(e){try{window.__swallow&&window.__swallow('L5565',e)}catch(_){}}}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';return Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function rpc(n,a){return SB.rpc(n,a||{})}
function invId(){return window.__docId||null}
/* v1501: box() وsetMsg() اتشالوا — #unpayBox و#unpayMsg مابيتعملوش فى أى مكان،
   والدالتين دول مش بيتنادوا من أى حتة. زرار «فك الدفع» و#unpayErr شغالين زى ما هما. */
function paint(state){
 var host=document.querySelector('#screen .phead .acts')||document.querySelector('#screen .phead');
 if(!host)return;
 var old=document.getElementById('unpayBtn'); if(old)old.remove();
 if(!state||!state.show)return;
 var b=document.createElement('button');
 b.className='b g'; b.type='button'; b.id='unpayBtn';
 b.textContent='فك الدفع';
 b.addEventListener('click',openDialog,true);
 host.appendChild(b);
}
function load(){
 if(typeof ROUTE==='undefined'||ROUTE!=='invoice-view')return;
 var id=invId(); if(!id){paint(null);return}
 rpc('rpc_get_invoice_details',{p_invoice_id:id}).then(function(d){
  var inv=(d&&d.invoice)||{};
  var paid=Number(inv.paid||0);
  var st=String(inv.doc_status||inv.status||'');
  var cancelled=/cancel|void|ملغي|ملغى/i.test(st);
  paint({show:(paid>0&&!cancelled),paid:paid,inv:inv});
 }).catch(function(){paint(null)});
}
function openDialog(){
 var id=invId(); if(!id)return;
 try{modal('فك الدفع','<p style="margin-bottom:8px">هيتشال توزيع الدفعات عن الفاتورة، وهيتعمل قيد عكسى للفرق.</p><div class="field2"><label>سبب فك الدفع *</label><textarea class="ctl" id="unpayReason" rows="3" placeholder="اكتب السبب"></textarea></div><div id="unpayErr" style="color:#dc2626;font-size:12.5px;margin-top:6px"></div>','فك الدفع')}catch(e){return}
 var ov=document.querySelectorAll('.over'); var top=ov[ov.length-1]; if(!top)return;
 top.addEventListener('click',function(ev){
  var b=ev.target.closest&&ev.target.closest('[data-ok]'); if(!b)return;
  ev.preventDefault();ev.stopPropagation();
  var reason=((document.getElementById('unpayReason')||{}).value||'').trim();
  var err=document.getElementById('unpayErr');
  if(!reason){if(err)err.textContent='اكتب سبب فك الدفع';return}
  b.disabled=true; b.textContent='بيتم…';
  rpc('rpc_invoice_unpay',{p_invoice_id:id,p_reason:reason}).then(function(r){
   r=r||{};
   if(r.ok){
    try{top.remove()}catch(e){try{window.__swallow&&window.__swallow('L5612',e)}catch(_){}}
    say(r.message||'اتفك الدفع');
    window.__ivDone=null;
    setTimeout(function(){try{openRoute('invoice-view')}catch(e){try{window.__swallow&&window.__swallow('L5615',e)}catch(_){}}},300);
    return;
   }
   b.disabled=false; b.textContent='فك الدفع';
   var h='<div style="font-size:12.5px;color:#dc2626;margin-bottom:6px">'+esc(r.message||r.reason||'مقدرناش نفك الدفع')+'</div>';
   if(r.vouchers&&r.vouchers.length){
    h+='<div style="font-size:12px"><b>السندات:</b>'+r.vouchers.map(function(v){
      return '<div style="margin-top:4px">• '+esc(v.voucherNo||v.number||v.id||'')+' — '+money(v.amount!=null?v.amount:v.total)+
        (v.invoices&&v.invoices.length?(' — فواتير: '+v.invoices.map(function(x){return esc(x.invoiceNumber /* عقد مختلط — الاحتياطى مقصود */ ||x.invoice_number||x)}).join(' · ')):'')+'</div>';
    }).join('')+'</div>';
   }
   if(r.voucherNo||r.affectedInvoices){
    h+='<div style="font-size:12px;margin-top:6px"><b>السند:</b> '+esc(r.voucherNo||'')+'</div>';
    if(r.affectedInvoices&&r.affectedInvoices.length){
      h+='<div style="font-size:12px"><b>الفواتير المتأثرة:</b> '+r.affectedInvoices.map(function(x){return esc(x.invoiceNumber /* عقد مختلط — الاحتياطى مقصود */ ||x.invoice_number||x)}).join(' · ')+'</div>';
    }
   }
   var e2=document.getElementById('unpayErr'); if(e2)e2.innerHTML=h;
  }).catch(function(e){
   b.disabled=false; b.textContent='فك الدفع';
   var raw=(e&&(e.message||e.details||e.hint))||'';
   if(/permission denied|42501/i.test(raw))raw='مش عندك صلاحية تعديل الفواتير';
   var e2=document.getElementById('unpayErr');
   if(e2)e2.textContent=raw||'مقدرناش نفك الدفع';
  });
 },true);
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__unpay487w){
 window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='invoice-view'){setTimeout(load,500);setTimeout(load,1600)}return ret};
 try{_o.__unpay487w=1}catch(e){try{window.__swallow&&window.__swallow('L5645',e)}catch(_){}}
}
if(typeof ROUTE!=='undefined'&&ROUTE==='invoice-view')setTimeout(load,600);
})();

;
(function(){
function pickId(tr){
  try{
    var tds=[].slice.call(tr.cells).map(function(c){return (c.textContent||'').trim()});
    var rows=(window.__LST&&window.__LST[ROUTE]&&window.__LST[ROUTE].raw)||[];
    var keys=['note_number','doc_no','invoice_number','invoiceNumber','saleNumber','order_number','receipt_number','code','requestNo','name'];
    for(var i=0;i<rows.length;i++){var r=rows[i];for(var j=0;j<keys.length;j++){var v=r[keys[j]];if(v&&tds.indexOf(String(v))>=0)return r.id||''}}
  }catch(e){try{window.__swallow&&window.__swallow('L5657',e)}catch(_){}}
  return '';
}
document.getElementById('screen').addEventListener('click',function(e){
  var tr=e.target.closest&&e.target.closest('tr[data-row]');if(!tr||e.target.closest('input,button,a'))return;
  var id=pickId(tr);if(id){window.__docId=id}
},true);
async function dnLoad(){
  if(typeof ROUTE==='undefined'||ROUTE!=='delivery-notes/view')return;
  var id=window.__docId||'';
  if(!id){window.__dnv={};return}
  if(window.__dnvFor===id)return;
  window.__dnvFor=id;
  try{var d=await SB.rpc('rpc_delivery_note_get',{p_note_id:id});window.__dnv=d||{}}
  catch(e){window.__dnv={}}
  try{openRoute('delivery-notes/view')}catch(e){try{window.__swallow&&window.__swallow('L5672',e)}catch(_){}}
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__dnwired){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='delivery-notes/view'){setTimeout(dnLoad,80);setTimeout(dnLoad,1400)}return ret};
  try{_o.__dnwired=1}catch(e){try{window.__swallow&&window.__swallow('L5677',e)}catch(_){}}
}
if(typeof ROUTE!=='undefined'&&ROUTE==='delivery-notes/view')setTimeout(dnLoad,400);
})();
;
(function(){
function selByLabel(label,val){
  try{
    var fs=document.querySelectorAll('#screen .field2');
    for(var i=0;i<fs.length;i++){
      var f=fs[i];var lb=f.querySelector('label');
      var t=((lb?lb.textContent:f.textContent)||'').trim();
      if(t.indexOf(label)===0){
        var s=f.querySelector('select');
        if(s&&val!=null&&val!==''){var _ex=[].slice.call(s.options).filter(function(x){return x.value===String(val)||x.textContent.trim()===String(val)})[0];if(_ex){s.value=_ex.value}else{var o=document.createElement('option');o.value=String(val);o.textContent=String(val);s.appendChild(o);s.value=String(val);}}
        var inp=f.querySelector('input,textarea');
        if(inp&&val!=null){inp.value=String(val)}
        return;
      }
    }
  }catch(e){try{window.__swallow&&window.__swallow('L5696',e)}catch(_){}}
}
function fillProject(){
  var p=window.__prj||{};
  selByLabel('العميل',p.customerName||null);
  selByLabel('الحالة',p.status||null);
  try{
    var cards=document.querySelectorAll('#screen .stat');
    for(var i=0;i<cards.length;i++){
      var l=((cards[i].querySelector('.l')||{}).textContent||'');
      var b=cards[i].querySelector('b');
      if(!b)continue;
      if(l.indexOf('سجلات الوقت')>=0){b.textContent=(p.hoursTotal==null?'لم يُسجَّل':String(p.hoursTotal));if(p.hoursTotal!=null)l=l.replace(/\([^)]*\)/,'('+p.hoursTotal+' ساعة)'),(cards[i].querySelector('.l')||{}).textContent=l;}
    }
  }catch(e){try{window.__swallow&&window.__swallow('L5710',e)}catch(_){}}
}
async function prjLoad(){
  if(typeof ROUTE==='undefined'||ROUTE!=='project-detail')return;
  var id=window.__docId||'';
  if(!id){window.__prj={};return}
  if(window.__prjFor===id){fillProject();return}
  window.__prjFor=id;
  try{var d=await SB.rpc('rpc_project_get',{p_project_id:id});window.__prj=d||{}}catch(e){window.__prj={}}
  try{openRoute('project-detail')}catch(e){try{window.__swallow&&window.__swallow('L5719',e)}catch(_){}}
  setTimeout(fillProject,120);
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__prjwired){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='project-detail'){setTimeout(prjLoad,80);setTimeout(prjLoad,1400)}return ret};
  try{_o.__prjwired=1}catch(e){try{window.__swallow&&window.__swallow('L5725',e)}catch(_){}}
}
if(typeof ROUTE!=='undefined'&&ROUTE==='project-detail')setTimeout(prjLoad,400);
})();
;
(function(){
function msg(t,ok){try{var sc=document.getElementById('screen');if(!sc)return;var o=sc.querySelector('[data-vmsg]');if(o)o.remove();var d=document.createElement('div');d.setAttribute('data-vmsg','1');d.className='card sec';d.style.cssText='margin:12px 0;padding:12px 14px;border-inline-start:4px solid '+(ok?'#15803d':'#b91c1c');d.textContent=t;var h=sc.querySelector('.phead');if(h&&h.parentNode===sc)sc.insertBefore(d,h.nextSibling);else sc.insertBefore(d,sc.firstChild)}catch(e){try{window.__swallow&&window.__swallow('L5730',e)}catch(_){}}}
async function vehLoad(){
  if(typeof ROUTE==='undefined'||ROUTE!=='vehicle-view'){return}
  var id=window.__docId||'';
  if(!id){clean();return}
  if(window.__vehFor===id){clean();return}
  window.__vehFor=id;
  try{var d=await SB.rpc('rpc_vehicle_get',{p_id:id});window.__veh=d||{}}catch(e){window.__veh={}}
  try{openRoute('vehicle-view')}catch(e){try{window.__swallow&&window.__swallow('L5738',e)}catch(_){}}
  setTimeout(clean,120);
}
function clean(){try{document.querySelectorAll('#screen .phead [data-act="na"]').forEach(function(b){if(/حذف/.test(b.textContent||''))b.style.display='none'})}catch(e){try{window.__swallow&&window.__swallow('L5741',e)}catch(_){}}}
function val(label){var fs=document.querySelectorAll('#screen .field2');for(var i=0;i<fs.length;i++){var lb=fs[i].querySelector('label');var t=((lb?lb.textContent:fs[i].textContent)||'').trim();if(t.indexOf(label)===0){var c=fs[i].querySelector('input,select,textarea');if(!c)return '';var iso=c.getAttribute&&c.getAttribute('data-iso');if(iso&&/^\d{4}-\d{2}-\d{2}$/.test(String(iso).trim()))return String(iso).trim();return String(c.value||'').trim()}}return ''}
var ST=['متاحة','في رحلة','صيانة','موقوفة'];
async function saveVeh(b){
  var code=val('الكود'),plate=val('لوحة السيارة'),st=val('الحالة');
  if(!code){msg('الكود مطلوب',0);return}
  if(!plate){msg('لوحة السيارة مطلوبة',0);return}
  if(st&&ST.indexOf(st)<0){msg('الحالة لازم تكون واحدة من: '+ST.join(' · '),0);return}
  var yr=val('سنة الصنع'),cap=val('السعة');
  var y=yr===''?null:parseInt(yr,10),c=cap===''?null:parseFloat(cap);
  if(yr!==''&&!isFinite(y)){msg('سنة الصنع لازم تكون رقم',0);return}
  if(cap!==''&&!isFinite(c)){msg('السعة لازم تكون رقم',0);return}
  var cur=window.__veh||{};
  var args={p_id:cur.id||null,p_code:code,p_plate:plate,p_vehicle_type:val('النوع')||null,p_make:val('العلامة التجارية')||null,p_model:val('الموديل')||null,p_model_year:y,p_capacity_tons:c,p_driver_id:val('السائق')||null,p_status:st||'متاحة',p_last_maintenance_on:val('آخر صيانة')||null,p_notes:val('ملاحظات')||null};
  b.disabled=true;
  try{
    var r=await SB.rpc('rpc_vehicle_save',args);
    window.__veh=r||{};if(r&&r.id){window.__docId=r.id;window.__vehFor=r.id}
    try{openRoute('vehicle-view')}catch(e){try{window.__swallow&&window.__swallow('L5759',e)}catch(_){}}
    setTimeout(function(){clean();msg('تم حفظ المركبة',1)},150);
    try{if(window.__LST&&window.__LST.vehicles)window.__LST.vehicles.done=false}catch(e){try{window.__swallow&&window.__swallow('L5761',e)}catch(_){}}
  }catch(e){b.disabled=false;msg('الحفظ اترفض: '+String((e&&e.message)||e),0)}
}
document.addEventListener('click',function(e){
  if(typeof ROUTE==='undefined')return;
  var t=e.target&&e.target.closest?e.target.closest('[data-act]'):null;if(!t)return;
  if(ROUTE==='vehicles'&&t.getAttribute('data-act')==='add'){window.__veh=null;window.__docId='';window.__vehFor=null;return}
  if(ROUTE==='vehicle-view'&&t.getAttribute('data-act')==='save'){e.preventDefault();e.stopPropagation();saveVeh(t)}
},true);
async function unreg(){
  if(typeof ROUTE==='undefined'||ROUTE!=='vehicles')return;
  var st=window.__LST&&window.__LST.vehicles;
  for(var i=0;i<14&&!(st&&st.done&&st.res);i++){await new Promise(function(r){setTimeout(r,500)});st=window.__LST&&window.__LST.vehicles}
  if(ROUTE!=='vehicles'||!st||!st.res)return;
  var sc=document.getElementById('screen');if(!sc)return;
  var o=sc.querySelector('[data-unreg]');if(o)o.remove();
  var a=st.res.unregisteredVehicles||[];
  var d=document.createElement('div');d.setAttribute('data-unreg','1');d.className='card sec';d.style.cssText='margin-top:14px';
  var h='<h4>مركبات غير مسجلة</h4>';
  function esc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  if(!a.length){h+='<p class="mut">مفيش مركبات غير مسجلة</p>'}
  else{h+='<table class="tbl"><thead><tr><th>الاسم</th><th>عدد الرحلات</th><th>آخر رحلة</th></tr></thead><tbody>'+a.map(function(x){return '<tr><td>'+esc(x.name||x.label)+'</td><td>'+esc(x.tripsCount)+'</td><td>'+esc(x.lastTripDate&&window.fmtDate?window.fmtDate(x.lastTripDate):'لم يُسجَّل')+'</td></tr>'}).join('')+'</tbody></table>'}
  d.innerHTML=h;sc.appendChild(d);
}
async function tripSel(){
  if(typeof ROUTE==='undefined'||ROUTE!=='trip-new')return;
  try{
    var r=await SB.rpc('rpc_vehicles_list',{p_search:null,p_page:1,p_size:50});
    var rows=(r&&r.rows)||[];
    var fs=document.querySelectorAll('#screen .field2');
    for(var i=0;i<fs.length;i++){var lb=fs[i].querySelector('label');var t=((lb?lb.textContent:fs[i].textContent)||'').trim();
      if(t.indexOf('المركبة')===0){var s=fs[i].querySelector('select');if(s&&s.options.length<=1){rows.forEach(function(v){var o=document.createElement('option');o.value=v.id;o.textContent=v.plate||v.code||v.label||'';s.appendChild(o)})}}}
  }catch(e){try{window.__swallow&&window.__swallow('L5793',e)}catch(_){}}
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__vehwired){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='vehicle-view'){setTimeout(vehLoad,80);setTimeout(vehLoad,1400)}if(r==='vehicles')setTimeout(unreg,100);if(r==='trip-new')setTimeout(tripSel,150);return ret};
  try{_o.__vehwired=1}catch(e){try{window.__swallow&&window.__swallow('L5798',e)}catch(_){}}
}
})();
;
(function(){
function msg(t,ok){try{var sc=document.getElementById('screen');if(!sc)return;var o=sc.querySelector('[data-emsg]');if(o)o.remove();var d=document.createElement('div');d.setAttribute('data-emsg','1');d.className='card sec';d.style.cssText='margin:12px 0;padding:12px 14px;border-inline-start:4px solid '+(ok?'#15803d':'#b91c1c');d.textContent=t;var h=sc.querySelector('.phead');if(h&&h.parentNode===sc)sc.insertBefore(d,h.nextSibling);else sc.insertBefore(d,sc.firstChild)}catch(e){try{window.__swallow&&window.__swallow('L5802',e)}catch(_){}}}
async function empLoad(){
  if(typeof ROUTE==='undefined'||ROUTE!=='employee-view')return;
  var id=window.__docId||'';
  if(!id)return;
  if(window.__empFor===id)return;
  window.__empFor=id;
  try{var d=await SB.rpc('rpc_employee_get',{p_id:id});window.__emp=d||{}}catch(e){window.__emp={}}
  try{openRoute('employee-view')}catch(e){try{window.__swallow&&window.__swallow('L5810',e)}catch(_){}}
}
function val(label){var fs=document.querySelectorAll('#screen .field2');for(var i=0;i<fs.length;i++){var lb=fs[i].querySelector('label');var t=((lb?lb.textContent:fs[i].textContent)||'').trim();if(t.indexOf(label)===0){var c=fs[i].querySelector('input,select,textarea');if(!c)return '';var iso=c.getAttribute&&c.getAttribute('data-iso');if(iso&&/^\d{4}-\d{2}-\d{2}$/.test(String(iso).trim()))return String(iso).trim();return String(c.value||'').trim()}}return ''}
var ST=['نشط','منتهي الخدمة'];
function nn(x){return x===''?null:x}
/* v1479: اتشالت helpers الدالة الميتة (boxOfLabel/isoOfField/jobTitleOf). */
/* v1148: ممنوع نبعت null لحقل له قيمة أصلية لما القايمة تبقى لسه ما اتحمّلتش */
var EMP_ORIG={};
function origOf(label){
  var o=window.__emp||{};
  if(/^القسم/.test(label))return o.department_id /* عقد مختلط — الاحتياطى مقصود */ ||o.departmentId||EMP_ORIG.department_id||null;
  if(/^الدرجة/.test(label))return o.grade_id /* عقد مختلط — الاحتياطى مقصود */ ||o.gradeId||EMP_ORIG.grade_id||null;
  if(/نوع الإجازة/.test(label))return o.leave_type_id /* عقد مختلط — الاحتياطى مقصود */ ||o.leaveTypeId||EMP_ORIG.leave_type_id||null;
  return null;
}
function listLoaded(sel){
  try{ if(!sel)return false; return [].slice.call(sel.options||[]).some(function(o){ return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-/.test(String(o.value||'')) }) }catch(e){ return false }
}
/* v1484: selUuid اتشالت — دالة ميتة. */
/* v1484: selTextOf اتشالت — دالة ميتة. */
/* v1479: اتشالت دالة حفظ الموظف القديمة الميتة — الحفظ الحى هو SAVERS['employee-new'] بس. */
document.addEventListener('click',function(e){
  if(typeof ROUTE==='undefined')return;
  var t=e.target&&e.target.closest?e.target.closest('[data-act]'):null;if(!t)return;
  if(ROUTE==='employees'&&t.getAttribute('data-act')==='add'){window.__emp=null;window.__docId='';window.__empFor=null;return}
  /* v1480: الدالة القديمة اتشالت — النداء بقى على window.__empSave (معرّف فى بلوك v1480fix) */
  if(ROUTE==='employee-view'&&t.getAttribute('data-act')==='save'){e.preventDefault();e.stopPropagation();if(window.__empSave)window.__empSave(t);else{console.error('[v1480] __empSave مش معرّف');try{toast('حدّث الصفحة وجرّب تانى')}catch(_){}}}
},true);
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__empwired){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='employee-view'){setTimeout(empLoad,80);setTimeout(empLoad,1400)}return ret};
  try{_o.__empwired=1}catch(e){try{window.__swallow&&window.__swallow('L5844',e)}catch(_){}}
}
})();
;
(function(){
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__pgwired){
  window.openRoute=function(r){try{if(window.__LST&&window.__LST[r]){window.__LST[r].spage=0;window.__LST[r].after=null}}catch(e){try{window.__swallow&&window.__swallow('L5850',e)}catch(_){}}return _o.apply(this,arguments)};
  try{window.openRoute.__pgwired=1}catch(e){try{window.__swallow&&window.__swallow('L5851',e)}catch(_){}}
}
})();
;
(function(){
var cache={};
window.__selCache=cache;
async function lst(key,rpc,args){if(cache[key])return cache[key];try{var r=await SB.rpc(rpc,args);var rows=Array.isArray(r)?r:((r&&r.rows)||[]);var tot=(r&&typeof r.total==='number')?r.total:null;cache[key]={rows:rows,partial:(tot!=null&&tot>rows.length),total:tot};}catch(e){return {rows:[],partial:false,err:1}}return cache[key]}
function fld(label){var fs=document.querySelectorAll('#screen .field2');for(var i=0;i<fs.length;i++){var lb=fs[i].querySelector('label');var t=((lb?lb.textContent:fs[i].textContent)||'').trim();if(t.indexOf(label)===0)return fs[i].querySelector('select')}return null}
function fill(label,items,curId,curName,meta){
  var s=fld(label);if(!s||s.getAttribute('data-filled'))return;
  s.setAttribute('data-filled','1');
  if(meta&&meta.partial&&s.parentNode&&!s.parentNode.querySelector('[data-partial]')){var nt=document.createElement('small');nt.setAttribute('data-partial','1');nt.style.cssText='display:block;margin-top:4px;opacity:.75';nt.textContent='القايمة مش كاملة: ظاهر '+meta.rows.length+' من '+meta.total;s.parentNode.appendChild(nt)}
  var seen={};
  items.forEach(function(x){if(!x||!x.id||seen[x.id])return;seen[x.id]=1;var o=document.createElement('option');o.value=String(x.id);o.textContent=String(x.name==null?'':x.name);s.appendChild(o)});
  if(curId){if(!seen[curId]){var o=document.createElement('option');o.value=String(curId);o.textContent=String(curName||'لم يُسجَّل');s.appendChild(o)}s.value=String(curId)}
}
async function drivers(){return await lst('drv','rpc_vehicle_drivers_list',{})}
async function runVeh(){
  if(ROUTE!=='vehicle-view')return;var v=window.__veh||{};
  /* v1487: فشل تحميل السائقين ميكسرش شاشة المركبة */
  try{var dr=await drivers();fill('السائق',dr.rows,v.driverId,v.driverName,dr);}catch(e){try{window.__swallow&&window.__swallow('L1487veh',e)}catch(_){}}
}
async function runTrip(){if(ROUTE!=='trip-new')return;try{var dr=await drivers();fill('السائق',dr.rows,null,null,dr)}catch(e){try{window.__swallow&&window.__swallow('L1487trip',e)}catch(_){}}}
async function runEmp(){
  if(ROUTE!=='employee-view')return;var v=window.__emp||{};
  /* v1487: أى فشل فى تحميل القوايم ميكسرش شاشة الموظف */
  try{
  var d=await lst('dep','rpc_hr_departments_list',{p_search:null,p_page:1,p_size:200});
  var g=await lst('gr','rpc_hr_grades_list',{p_search:null,p_page:1,p_size:200});
  var l=await lst('lv','rpc_hr_leave_types_list',{p_search:null,p_page:1,p_size:500});
  fill('القسم',d.rows,v.departmentId,v.departmentName,d);
  fill('الدرجة الوظيفية',g.rows,v.gradeId,v.gradeName,g);
  fill('نوع الإجازة',l.rows.filter(function(x){return x&&x.isActive===true}),v.leaveTypeId,v.leaveTypeName,l);
  window.__empPartial=!!(d.partial||g.partial||l.partial);
  }catch(e){window.__empPartial=true;try{window.__swallow&&window.__swallow('L1487emp',e)}catch(_){}}
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__selwired){
  window.openRoute=function(r){var ret=_o.apply(this,arguments);
    var f=r==='vehicle-view'?runVeh:r==='trip-new'?runTrip:r==='employee-view'?runEmp:null;
    if(f){setTimeout(f,250);setTimeout(f,1700);setTimeout(f,2600)}return ret};
  try{window.openRoute.__selwired=1}catch(e){try{window.__swallow&&window.__swallow('L5887',e)}catch(_){}}
}
})();
;
(function(){
if(window.__bkwired)return;window.__bkwired=1;
var ST={sum:'',res:'',pend:null,busy:false};
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function N(v){return Number(v).toLocaleString('en-US')}
function cnt(p){var t=(p&&p.tables&&typeof p.tables==='object')?p.tables:null;if(!t)return null;var k=Object.keys(t),r=0;k.forEach(function(x){if(Array.isArray(t[x]))r+=t[x].length});return{t:k.length,r:r}}
function pad(n){return String(n).padStart(2,'0')}
function stamp(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'-'+pad(d.getHours())+pad(d.getMinutes())}
function panel(){
  var c1='<div class="card sec"><h4>تنزيل نسخة احتياطية</h4><p class="mut" style="margin-bottom:12px">ينزّل ملف بكل بيانات الشركة الحالية.</p>'+(ST.sum?'<p data-bk-sum style="margin-bottom:12px"><b>'+E(ST.sum)+'</b></p>':'')+btn('تنزيل نسخة احتياطية','download','p','data-bk="export"'+(ST.busy?' disabled':''))+(ST.busy&&ST.what==='export'?' <span class="mut" data-bk-busy style="margin-inline-start:10px">جاري تجهيز النسخة…</span>':'')+'</div>';
  var c2='<div class="card sec"><h4>استرجاع من ملف</h4><p class="mut" style="margin-bottom:12px">اختر ملف نسخة احتياطية سبق تنزيله.</p>';
  if(ST.pend){var c=ST.pend.c;c2+='<div style="border:1px solid var(--red);border-radius:10px;padding:14px;margin-bottom:12px"><p style="margin-bottom:8px"><b>الاسترجاع بيمسح البيانات الحالية ويحطّ اللي في الملف. هيتعمل نسخة أمان الأول. متأكد؟</b></p>'+
   '<p class="mut" style="font-size:12.5px">الملف فيه <b>'+N(c.t)+'</b> جدول و<b>'+N(c.r)+'</b> صف.</p>'+
   '<div class="field2" style="margin:10px 0"><label>اكتب «استرجاع» للتأكيد</label><input class="ctl" data-bk-word placeholder="استرجاع" autocomplete="off"></div>'+
   '<div class="acts">'+btn('إلغاء','','g','data-bk="rcancel"')+btn('استرجاع','upload','p','data-bk="rconfirm"'+(ST.busy?' disabled':''))+(ST.busy&&ST.what==='restore'?' <span class="mut" data-bk-busy style="margin-inline-start:10px">جاري الاسترجاع…</span>':'')+'</div>'+
   (ST.fpErr?'<div style="margin-top:10px;border-top:1px dashed var(--line);padding-top:10px"><p style="color:#b91c1c;font-size:12.5px">لو البصمة مختلفة وأنت متأكد من الملف، تقدر تسترجع رغم الاختلاف — ده خطر.</p>'+btn('استرجاع رغم اختلاف البصمة','alert-triangle','','data-bk="rforce" style="color:#b91c1c;border-color:#fecaca"')+'</div>':'')+
   '</div>'}
  else c2+='<div class="mut" style="font-size:12.5px;padding:8px 0">الاسترجاع بقى فى مكان واحد: <b>الإعدادات ← النسخ الاحتياطي</b> (شاشة مواعيد النسخ). الاسترجاع هنا اتقفل عشان ميبقاش فيه زرارين بوظيفتين مختلفتين.</div>';
  c2+='<input type="file" accept=".json,application/json" data-bk-file hidden></div>';
  var c3='<div class="card sec" style="border-color:var(--red)"><h4 style="color:var(--red)">ضبط المصنع</h4><div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:10px;padding:10px 12px;margin:8px 0;font-size:12.5px;color:#b91c1c"><b>تحذير:</b> ضبط المصنع بيمسح <b>كل البيانات</b> — أصناف · عملاء · موردين · فواتير · أوامر · قيود · مخزون · خزائن — ويسيب <b>شجرة الحسابات</b> بس. <b>نزّل نسخة احتياطية من الإعدادات الأول — مفيش رجوع بعد التنفيذ.</b></div><p class="mut" style="margin-bottom:12px">يمسح كل بيانات الشركة. اكتب FORMAT في الخانة لتفعيل الزر.</p>';
  if(ST.fconf){c3+='<div style="border:1px solid var(--red);border-radius:10px;padding:14px;margin-bottom:12px"><p style="margin-bottom:10px">النسخة الاحتياطية بتتنزّل على جهازك الأول، وبعد كده البيانات بتتمسح. متأكد؟</p><div class="mut" style="font-size:12.5px;line-height:1.9;margin-bottom:12px"><div><b>هيتشال:</b> العملاء · الموردين · الأصناف · الفواتير · المبيعات · القيود · المخازن · الخزائن · نقط البيع</div><div><b>هيفضل:</b> المستخدمين · الصلاحيات · شجرة الحسابات · العملات · الوحدات · الضريبة · إعدادات الشركة</div><div style="margin-top:6px">بعد ضبط المصنع لازم تختار المخزن والخزنة تانى من الإعدادات.</div></div><div class="acts">'+btn('إلغاء','','g','data-bk="fcancel"')+btn('تأكيد ضبط المصنع','trash-2','','data-bk="fconfirm" style="color:var(--red);border-color:var(--red)"'+(ST.busy?' disabled':''))+'</div></div>'}
  else c3+='<div class="acts"><input class="ctl" data-bk-fin placeholder="FORMAT-ERP-PRO" autocomplete="off" style="max-width:220px"> '+btn('ضبط المصنع','trash-2','','data-bk="fstart" style="color:var(--red);border-color:var(--red)"')+'</div>';
  c3+='</div>';
  var res=ST.res?'<div class="card sec" data-bk-res><p>'+ST.res+'</p></div>':'';
  return '<div class="card sec"><h4>النسخ الاحتياطي</h4><p class="mut">نزّل نسخة من البيانات أو استرجعها من ملف.</p></div>'+res+c1+c2+c3;
}
function body(){var s=document.getElementById('screen');if(!s)return null;var sp=s.querySelector('.split');return sp&&sp.children[1]}
function render(){var b=body();if(b&&b.getAttribute('data-bk-on')){b.innerHTML=panel()}}
function inject(){
  var s=document.getElementById('screen');if(!s)return;var side=s.querySelector('.side2');
  if(!side||side.querySelector('[data-bk-tab]'))return;
  var b=document.createElement('button');b.setAttribute('data-bk-tab','1');b.innerHTML=icon('database',13)+'النسخ الاحتياطي';side.appendChild(b);
}
function msg(e){return E((e&&e.message)||'مفيش رد من الخادم')}
async function doExport(){
  ST.busy=true;ST.what='export';ST.res='';render();
  try{var r=await SB.rpc('rpc_backup_export',{});
    var c=cnt(r);var tc=(r&&typeof r.tables_count==='number')?r.tables_count:(c?c.t:null);
    var rows=c?c.r:null;
    ST.sum=(tc==null?'لم يُسجَّل':N(tc))+' جدول، '+(rows==null?'لم يُسجَّل':N(rows))+' صف';
    var fp=String((r&&(r.fingerprint||r.schema_fingerprint||r.db_fingerprint))||'').replace(/[^A-Za-z0-9]/g,'').slice(0,12)||'nofp';
    var d=new Date();
    var nm='erp-backup-'+d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'-'+pad(d.getHours())+pad(d.getMinutes())+'-'+fp+'.json';
    var blob=new Blob([JSON.stringify(r)],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nm;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);
    ST.res='اتنزّلت النسخة: <bdi dir="ltr">'+E(nm)+'</bdi>';
  }catch(e){ST.sum='';ST.res=msg(e)}
  ST.busy=false;render();
}
function onFile(f){
  if(!f)return;var rd=new FileReader();
  rd.onload=function(){try{var p=JSON.parse(rd.result);var c=cnt(p);if(!c)throw 0;ST.pend={p:p,c:c};ST.res=''}catch(e){ST.pend=null;ST.res='الملف مش نسخة احتياطية صالحة.'}render()};
  rd.onerror=function(){ST.res='مقدرتش أقرأ الملف.';render()};rd.readAsText(f);
}
async function doRestore(force){
  var p=ST.pend&&ST.pend.p;if(!p)return;
  ST.busy=true;ST.what='restore';ST.res='';render();
  try{
    var r=await SB.rpc('rpc_backup_restore_safe',{p_payload:p,p_force:!!force});
    var t=(r&&r.tables_count!=null)?N(r.tables_count):'لم يُسجّل',n=(r&&r.total_rows!=null)?N(r.total_rows):'لم يُسجّل';
    var sb=(r&&(r.safetyBackup /* عقد مختلط — الاحتياطى مقصود */ ||r.safety_backup))||null;
    var sbName=sb?(typeof sb==='string'?sb:String(sb.name||sb.filename||'')):'';
    ST.res='تم الاسترجاع: '+t+' جدول، '+n+' صف.'+(sbName?('<br>اتعملت نسخة أمان اسمها <bdi dir="ltr">'+E(sbName)+'</bdi> قبل الاسترجاع.'):'')+((r&&r.warning)?'<br>'+E(typeof r.warning==='string'?r.warning:JSON.stringify(r.warning)):'');
    ST.pend=null;
    setTimeout(function(){try{location.reload()}catch(e){console.warn('[bk] reload',e)}},1200);
  }catch(e){
    var _b=(e&&(e.body||e.data))||{};
    var raw=String((e&&(e.raw||e.message))||e||'');
    var db=String((e&&(e.db_fingerprint /* عقد مختلط — الاحتياطى مقصود */ ||e.dbFingerprint))||_b.db_fingerprint /* عقد مختلط — الاحتياطى مقصود */ ||_b.dbFingerprint||'');
    var fl=String((e&&(e.file_fingerprint /* عقد مختلط — الاحتياطى مقصود */ ||e.fileFingerprint))||_b.file_fingerprint /* عقد مختلط — الاحتياطى مقصود */ ||_b.fileFingerprint||'');
    var m=/fingerprint|بصمة|mismatch/i.test(raw)?'بصمة الملف مختلفة عن بصمة القاعدة.':raw;
    ST.fpErr={m:m,db:db,file:fl};
    ST.res='<b style="color:#b91c1c">الاسترجاع اترفض:</b> '+E(m)+
     ((db||fl)?('<div class="mut" style="font-size:12.5px;margin-top:6px">بصمة القاعدة: <bdi dir="ltr">'+E(db||'—')+'</bdi> · بصمة الملف: <bdi dir="ltr">'+E(fl||'—')+'</bdi></div>'):'');
  }
  ST.busy=false;render();
}
async function doFormat(){
  ST.busy=true;ST.res='';render();
  var finEl=document.querySelector('[data-bk-fin]');var word=String((ST.word||'')||(finEl?finEl.value:'')||'').trim();
  if(word!=='FORMAT-ERP-PRO'){ST.res='<b>نص التأكيد غلط.</b> لازم تكتب <bdi dir="ltr">FORMAT-ERP-PRO</bdi> بالحرف.';ST.fconf=false;ST.busy=false;render();return}
  try{
    var r=await SB.rpc('rpc_company_format',{p_confirm:'FORMAT-ERP-PRO',p_backup:true});
    var bk=(r&&r.backup)?r.backup:null;
    if(!bk||bk.payload==null){ST.res='<b style="color:#b91c1c">مش هينفع أصفّر</b>: الرد مافيهوش نسخة احتياطية، ومفيش حاجة اتمسحت.';ST.fconf=false;ST.busy=false;render();return}
    var name=bk.name||('erp-backup-'+stamp()+'.json');
    var payload=(typeof bk.payload==='string')?bk.payload:JSON.stringify(bk.payload);
    var dlErr='';
    try{
      var blob=new Blob([payload],{type:'application/json'});
      var url=URL.createObjectURL(blob);
      var a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();
      window.__bkLast={name:name,bytes:blob.size,sha256:bk.sha256||'',at:Date.now()};
      setTimeout(function(){try{URL.revokeObjectURL(url);a.remove()}catch(e){try{window.__swallow&&window.__swallow('L5981',e)}catch(_){}}},2500);
    }catch(e){dlErr=String((e&&e.message)||e)}
    var info='<div style="margin-top:10px;font-size:13px;line-height:2">'+
      '<div><b>اسم الملف:</b> <bdi dir="ltr">'+E(name)+'</bdi></div>'+
      '<div><b>sha256:</b> <bdi dir="ltr" style="font-size:11.5px;word-break:break-all">'+E(bk.sha256||'لم يُسجَّل')+'</bdi></div>'+
      '<div><b>الحجم:</b> '+(bk.bytes!=null?N(bk.bytes)+' بايت':'لم يُسجَّل')+' · <b>الجداول:</b> '+(bk.tables_count!=null?N(bk.tables_count):'لم يُسجَّل')+' · <b>الصفوف:</b> '+(bk.rows!=null?N(bk.rows):'لم يُسجَّل')+'</div></div>';
    if(dlErr){ST.res='<b style="color:#b91c1c">النسخة اتعملت بس التنزيل فشل</b> ('+E(dlErr)+'). محتاج تنزّلها تانى قبل أى حاجة.'+info}
    else{ST.res='<b>تم ضبط المصنع.</b> النسخة الاحتياطية نزلت على جهازك.'+info+'<div class="mut" style="margin-top:8px">لازم تختار المخزن والخزنة تانى من الإعدادات.</div>'}
  }catch(e){
    var raw=(e&&e.message)?String(e.message):String(e||'');
    if(/permission denied|42501|صلاحية/i.test(raw))ST.res='<b style="color:#b91c1c">مش عندك صلاحية ضبط المصنع.</b> العملية محتاجة صلاحية «الإعدادات: تعديل».';
    else if(/does not exist|PGRST202|42883/i.test(raw))ST.res='<b style="color:#b91c1c">دالة ضبط المصنع مش موجودة على قاعدة البيانات.</b> '+E(raw);
    else ST.res='<b style="color:#b91c1c">الفورمات مااتنفذش.</b> '+E(raw);
  }
  ST.fconf=false;ST.busy=false;render();
}
document.addEventListener('click',function(e){
  var s=document.getElementById('screen');if(!s||!e.target.closest)return;var t=e.target.closest('[data-bk-tab]');
  if(t&&s.contains(t)){e.stopPropagation();e.preventDefault();var b=body();if(!b)return;s.querySelectorAll('.side2 button').forEach(function(x){x.classList.toggle('on',x===t)});b.setAttribute('data-bk-on','1');ST={sum:'',res:'',pend:null,busy:false};render();return}
  var a=e.target.closest('[data-bk]');if(!a||!s.contains(a))return;e.stopPropagation();if(a.disabled)return;var k=a.getAttribute('data-bk');
  if(k==='export')doExport();else if(k==='pick'){var f=s.querySelector('[data-bk-file]');if(f)f.click()}
  else if(k==='rcancel'){ST.pend=null;ST.fpErr=null;render()}else if(k==='rconfirm'){var we=s.querySelector('[data-bk-word]');var wv2=we?String(we.value||'').trim():'';if(wv2!=='\u0627\u0633\u062a\u0631\u062c\u0627\u0639'){ST.res='<b>\u0644\u0627\u0632\u0645 \u062a\u0643\u062a\u0628 \u00ab\u0627\u0633\u062a\u0631\u062c\u0627\u0639\u00bb \u0628\u0627\u0644\u062d\u0631\u0641 \u0639\u0634\u0627\u0646 \u0627\u0644\u0627\u0633\u062a\u0631\u062c\u0627\u0639 \u064a\u062a\u0646\u0641\u0630.</b>';render();return}doRestore(false)}else if(k==='rforce'){doRestore(true)}
  else if(k==='fstart'){var fin=s.querySelector('[data-bk-fin]');var wv=fin?String(fin.value||'').trim():'';if(wv!=='FORMAT-ERP-PRO'){ST.fconf=false;ST.res=(wv===''?'<b>اكتب <bdi dir="ltr">FORMAT-ERP-PRO</bdi> بالحرف عشان ضبط المصنع يتم.</b>':'<b>نص التأكيد غلط.</b> لازم تكتب <bdi dir="ltr">FORMAT-ERP-PRO</bdi> بالحرف.');render();return}ST.word=wv;ST.res='';ST.fconf=true;render()}else if(k==='fcancel'){ST.fconf=false;render()}else if(k==='fconfirm')doFormat();
},true);
document.addEventListener('change',function(e){var f=e.target;if(f&&f.hasAttribute&&f.hasAttribute('data-bk-file')){onFile(f.files&&f.files[0]);f.value=''}});
document.addEventListener('input',function(e){var i=e.target;if(i&&i.hasAttribute&&i.hasAttribute('data-bk-fin')){var b=i.parentNode.querySelector('[data-bk="fstart"]');if(b)b.disabled=false}});
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__bkwired){window.openRoute=function(r){var ret=_o.apply(this,arguments);if(r==='settings'){[200,900,2000].forEach(function(d){setTimeout(inject,d)})}return ret};try{window.openRoute.__bkwired=1}catch(e){try{window.__swallow&&window.__swallow('L6008',e)}catch(_){}}}
})();
;

/* ---- settings tab: real wiring for price list + customer label ---- */
(function(){
if(window.__setTabWired)return; window.__setTabWired=1;
function fieldByLabel(lab){
var hit=null;
document.querySelectorAll('#screen .field2').forEach(function(f){
if(hit)return;var l=f.querySelector('label');
if(l&&String(l.textContent||'').replace(/\s*\*+\s*$/,'').trim()===lab)hit=f;
});
return hit;
}
var PL={}, CL={};
function esc(v){return v==null?'':String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
async function fillTab(){
if(typeof ROUTE==='undefined'||ROUTE!=='settings')return;
var f=fieldByLabel('قائمة أسعار البيع الافتراضية');
if(f){var sel=f.querySelector('select');
 if(sel&&sel.getAttribute('data-pl')!=='done'){
  try{var rows=await SB.table('price_lists','select=id,name,is_default&limit=100');
   if(rows&&rows.length){
    sel.innerHTML=rows.map(function(r){return '<option value="'+r.id+'"'+(r.is_default?' selected':'')+'>'+esc(r.name||'')+'</option>'}).join('');
    rows.forEach(function(r){PL[r.id]=r.name});
    sel.setAttribute('data-orig',sel.value||'');
    sel.setAttribute('data-pl','done');
   }
  }catch(e){console.warn('[wire] price_lists',e)}
 }}
var g=fieldByLabel('تسمية العميل بـ');
if(g){var s2=g.querySelector('select');
 if(s2&&!s2.getAttribute('data-cl')){
  s2.setAttribute('data-cl','1');
  s2.innerHTML='<option value="name">اسم العميل</option>';
  s2.value='name'; s2.setAttribute('data-orig','name');
  var hs=document.createElement('span');
  hs.className='mut setHint';
  hs.style.cssText='display:block;font-size:11px;margin-top:5px;line-height:1.5';
  hs.textContent='التسلسل التلقائي لأسماء العملاء لسه مش متاح.';
  s2.parentNode.insertBefore(hs,s2.nextSibling);
 }}
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__settab){
var w=function(r){var ret=_o.apply(this,arguments);if(r==='settings'){setTimeout(fillTab,80);setTimeout(fillTab,900);setTimeout(fillTab,2600)}return ret};
w.__settab=1;window.openRoute=w;
}
document.addEventListener('click',function(ev){
var b=ev.target&&ev.target.closest?ev.target.closest('#screen button'):null;
if(!b)return;
if(typeof ROUTE==='undefined'||ROUTE!=='settings')return;
if(!/حفظ/.test((b.textContent||'').trim()))return;
var f=fieldByLabel('قائمة أسعار البيع الافتراضية');
var sel=f?f.querySelector('select'):null;
if(!sel)return;
/* v1206: كان بيمسك أى زرار فيه «حفظ» فى شاشة الإعدادات كلها، بيوقف انتشار الضغطة،
   ويقارن قايمة الأسعار بس ويقول «مفيش تغيير في قايمة الأسعار». يعنى كل إعداد تانى
   كان بيتقاله حاجة عن حاجة مش بتاعته ومبيتحفظش. دلوقتى بيمسك زراره هو بس. */
var _host=f.closest('.card')||f.parentNode;
if(!_host||!_host.contains(b))return;
if(b.getAttribute('data-tab-save')==='1')return;
ev.preventDefault();ev.stopPropagation();
if(!sel||!sel.value||sel.innerHTML.indexOf('<option value=""')===0||!PL[sel.value]){
 toast('مفيش قايمة أسعار مختارة');return;
}
var orig=sel.getAttribute('data-orig')||'';
var changed=(sel.value!==orig);
if(!changed){toast('مفيش تغيير في قايمة الأسعار');return}
b.disabled=true;
SB.rpc('rpc_set_default_price_list',{p_id:sel.value}).then(function(r){
b.disabled=false;
sel.setAttribute('data-orig',sel.value);
var nm=(r&&(r.name||PL[r.id]))||PL[sel.value]||'';
toast('اتحفظ: قايمة الأسعار الافتراضية «'+nm+'»');
banner('اتحفظ واتأكد بالقراءة: قايمة الأسعار الافتراضية «'+nm+'»','ok');
}).catch(function(e){
b.disabled=false;
banner('الحي رفض الحفظ: '+humanErr(e),'err');
toast('مش قادر أحفظ: '+humanErr(e));
console.error('[wire] set_default_price_list',e);
});
},true);
})();

;

/* ---- v139: fill form dropdowns from verified live RPCs ---- */
(function(){
if(window.__fillWired)return; window.__fillWired=1;
function esc(v){return v==null?'':String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function norm(t){return String(t||'').replace(/[\s*:]+$/,'').trim()}
var SRC={
 wh:{rpc:'rpc_warehouses_select_list',v:function(r){return r.id},t:function(r){var p=[];if(r.code)p.push(String(r.code));if(r.name&&r.name!==r.code)p.push(String(r.name));return p.join(' · ')}},
 pick:{rpc:'rpc_items_for_picker',
  v:function(r){return r.variant_id /* عقد مختلط — الاحتياطى مقصود */ ||r.variantId||r.id},
  t:function(r){
   var pc=String(r.product_code||''), nm=String(r.product_name||''), vn=String(r.variant_name||'');
   var parts=[]; if(pc)parts.push(pc); if(nm&&nm!==pc)parts.push(nm); if(vn&&vn!==nm)parts.push(vn);
   return parts.join(' · ');
  }},
 /* v1162: خريطة حقول صريحة من الرد الفعلى — القيمة variant_id، والنص product_code · product_name (· variant_label) */
 items:{rpc:'rpc_items_list',
  v:function(r){return r.variant_id /* عقد مختلط — الاحتياطى مقصود */ ||r.variantId||r.id},
  t:function(r){
   var pc=String(r.product_code /* عقد مختلط — الاحتياطى مقصود */ ||r.productCode||'');
   var nm=String(r.product_name /* عقد مختلط — الاحتياطى مقصود */ ||r.productName||r.name||'');
   var lb=String(r.variant_label /* عقد مختلط — الاحتياطى مقصود */ ||r.variantLabel||'');
   var parts=[];
   if(pc)parts.push(pc);
   if(nm&&nm!==pc)parts.push(nm);
   if(lb&&lb!==nm&&lb!==pc)parts.push(lb);
   return parts.join(' · ');
  }},
 cust:{rpc:'rpc_customers_list',v:function(r){return r.id},t:function(r){return r.name}},
 sup:{rpc:'rpc_suppliers_list',v:function(r){return r.id},t:function(r){return r.name}},
 proj:{rpc:'rpc_projects_list',v:function(r){return r.id},t:function(r){return r.name}},
 acc:{rpc:'rpc_accounts_picker',v:function(r){return r.id},t:function(r){var p=[];if(r.code)p.push(String(r.code));if(r.name&&r.name!==r.code)p.push(String(r.name));return p.join(' · ')}},
 jrn:{rpc:'rpc_journals_list',v:function(r){return r.id},t:function(r){return String(r.number||r.entryNumber||r.name||r.code||'')}},
 term:{rpc:'rpc_pos_terminals_list',v:function(r){return r.id},t:function(r){var p=[];if(r.code)p.push(String(r.code));if(r.name&&r.name!==r.code)p.push(String(r.name));return p.join(' · ')}},
 usr:{rpc:'rpc_users_list',v:function(r){return r.id},t:function(r){return String(r.full_name /* عقد مختلط — الاحتياطى مقصود */ ||r.fullName||r.username||r.name||r.email||'')}},
 tax:{rpc:'rpc_tax_definitions_list',v:function(r){return r.id},t:function(r){var p=[];var lb=String(r.label_ar /* عقد مختلط — الاحتياطى مقصود */ ||r.labelAr||r.name||'');var cd=String(r.code||'');if(lb)p.push(lb);if(cd&&cd!==lb)p.push(cd);return p.join(' · ')}},
 tre:{rpc:'rpc_treasury_accounts_list',v:function(r){return r.id},t:function(r){return r.name}},
 dept:{rpc:'rpc_hr_departments_list',args:{p_search:null,p_page:1,p_size:200},v:function(r){return r.id},t:function(r){return r.name}}
};
var STATIC={
 'الإجراء عند تجاوز الميزانية السنوية':['تحذير فقط','منع الحفظ'],
 'الإجراء عند تجاوز الميزانية الشهرية':['تحذير فقط','منع الحفظ']
};
function fillStatic(){
document.querySelectorAll('#screen .field2').forEach(function(f){
var l=f.querySelector('label');if(!l)return;
var t=String(l.textContent||'').replace(/[\s*:]+$/,'').trim();
var opts=STATIC[t];if(!opts)return;
var sel=f.querySelector('select');if(!sel||sel.getAttribute('data-fs')==='1')return;
sel.innerHTML='<option value="">اختر...</option>'+opts.map(function(o){return '<option value="'+esc(o)+'">'+esc(o)+'</option>'}).join('');
sel.setAttribute('data-fs','1');
});
}
var MAP={
 'item-new':[['المستودع','wh']],
 'material-request-new':[['المستودع','wh'],['الصنف','items']],
 'wo-new':[['الصنف','items'],['مستودع المواد الخام','wh'],['مستودع تحت التشغيل','wh'],['مستودع المنتجات التامة','wh']],
 'prod-order-new':[['الصنف','items'],['المستودع','wh']],
 'rework-new':[['الصنف','items']],
 'veh-stock-new':[['الصنف','items'],['المستودع','wh']],
 'asset-new':[['رمز الصنف','items'],['المورد','sup']],
 'project-new':[['العميل','cust']],
 'project-detail':[['العميل','cust']],
 'crm-call-new':[['العميل','cust']],
 'payment-new':[['مورد','sup']],
 'task-new':[['المشروع','proj']],
 'budget-new':[['المشروع','proj'],['الحساب','acc']],
 'pos-opening-new':[['أمين الصندوق','term'],['أمين الصندوق','usr']],
 'pos-closing-new':[['أمين الصندوق','term'],['أمين الصندوق','usr']],
 'tax-new':[['فئة الضريبة','tax']],
 'transfer-new':[['من قسم','dept'],['إلى قسم','dept']],
 'payment-recon':[['حساب المدينون','acc']],
 'custody-cash-new':[['الخزينة المستلمة','tre']]
};
var CACHE={};
function fieldByLabel(lab){
var want=norm(lab),hit=null;
document.querySelectorAll('#screen .field2 label, #screen label').forEach(function(l){
if(hit)return;
var t=norm(l.textContent);
if(t===want||t.indexOf(want)===0){
var host=l.closest('.field2')||l.parentElement;
if(host&&host.querySelector('select'))hit=host;
}
});
return hit;
}
async function rows(key){
if(CACHE[key])return CACHE[key];
var src=SRC[key],r=await SB.rpc(src.rpc,src.args||{});
var list=Array.isArray(r)?r:(r&&(r.rows||r.data||r.orders))||[];
/* v1163: تحذير القاعدة عن خزنة بدون حساب فى الأستاذ */
try{
 if(key==='tre'&&r&&!Array.isArray(r)&&r.warn&&!window.__treWarnShown){
  window.__treWarnShown=1; say(String(r.warn));
 }
}catch(_){}
CACHE[key]=list;return list;
}
async function fillRoute(){
var r=(typeof ROUTE!=='undefined')?ROUTE:'';
var map=MAP[r];if(!map)return;
for(var i=0;i<map.length;i++){
 var lab=map[i][0],key=map[i][1];
 var sel=document.querySelector('[data-autofill="'+key+'"]');
 if(!sel){var f=fieldByLabel(lab);if(!f)continue;sel=f.querySelector('select');}
 if(!sel)continue;
 if(sel.options&&sel.options.length>1){sel.setAttribute('data-fill','done');continue}
 if(sel.getAttribute('data-fill')==='done')continue;
 /* v872: لو الشاشة عبّت القايمة بنفسها (أكتر من خيار)، متلمسهاش — إعادة البناء كانت بترمى الـvalue */
 if(sel.options&&sel.options.length>1){sel.setAttribute('data-fill','done');continue}
 var list;
 try{list=await rows(key)}catch(e){console.warn('[fill]',key,e);continue}
 var LBL={wh:'مخازن',items:'أصناف',pick:'أصناف',cust:'عملاء',sup:'موردين',proj:'مشاريع',acc:'حسابات',jrn:'قيود',term:'نقاط بيع',usr:'مستخدمين',tax:'ضرائب',tre:'خزائن',dept:'أقسام'};
 if(!list.length){
  sel.innerHTML='<option value="">مفيش '+esc(LBL[key]||'بيانات')+' مسجّلة — أضفها الأول</option>';
  sel.setAttribute('data-fill','empty');
  continue;
 }
 var cur=sel.value;
 /* v1161: ممنوع خيارات فاضية — لو الحقول مختلفة بنجرب أسماء بديلة، والخالى بيتشال */
 var opts=[];
 for(var li=0;li<list.length;li++){
  var o=list[li]||{};
  var v=SRC[key].v(o);
  if(!v||String(v).trim()===''){
   v=o.id||o.product_code||o.productCode||o.code||o.value||o.uuid||o.employee_id||o.customer_id||o.supplier_id||o.account_id||'';
  }
  var tx=SRC[key].t(o);
  if(!tx||String(tx).trim()===''){
   tx=o.product_name /* عقد مختلط — الاحتياطى مقصود */ ||o.productName||o.name||o.employeeName||o.customer_name||o.supplier_name||o.label||'';
  }
  if(!v||String(v).trim()===''||!tx)continue;
  opts.push('<option value="'+esc(v)+'">'+esc(tx)+'</option>');
 }
 if(!opts.length){
  sel.innerHTML='<option value="">مفيش '+esc(String(SRC[key]&&SRC[key].l?SRC[key].l:(LBL[key]||'بيانات')))+' مسجّلة — أضفها الأول</option>';
  sel.setAttribute('data-fill','empty');
  continue;
 }
 sel.innerHTML='<option value="">اختر...</option>'+opts.join('');
 if(cur)sel.value=cur;
 sel.setAttribute('data-fill','done');
}
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__fillwired){
var w=function(r){var ret=_o.apply(this,arguments);if(r&&MAP[r]){setTimeout(fillRoute,120);setTimeout(fillRoute,1400)}setTimeout(fillStatic,120);setTimeout(fillStatic,900);return ret};
w.__fillwired=1;window.openRoute=w;
}
if(typeof ROUTE!=='undefined'&&MAP[ROUTE])setTimeout(fillRoute,200);



setTimeout(fillStatic,150);setTimeout(fillStatic,1200);
})();

;

/* ---- v145: POS through the shift (rpc_shift_current / rpc_shift_open / rpc_pos_sale / rpc_shift_close) ---- */
(function(){
if(window.__posV145)return; window.__posV145=1;
var WH=null, TRE=null, SHIFT=undefined;
function say2(msg,isErr){try{toast(msg)}catch(e){try{window.__swallow&&window.__swallow('L6201',e)}catch(_){}}}
function route(){try{return ROUTE}catch(e){return null}}
async function whId(){
 if(WH)return WH;
 /* v1487: فشل قراءة الإعداد ميرميش قبل البيع — بيرجع null والتحقق بيكمّل */
 try{
  var st=await window.__settingValue('pos_default_warehouse_id').then(function(v){return v?[{value:v}]:[]});
  WH=(st&&st[0]&&st[0].value)?st[0].value:null;
 }catch(e){WH=null;try{window.__swallow&&window.__swallow('L1487wh',e)}catch(_){}}
 return WH;
}
async function treasuryId(){
 if(TRE)return TRE;
 /* v1487: فشل قراءة الإعداد ميرميش قبل البيع */
 try{
  var st=await window.__settingValue('pos_default_treasury_id').then(function(v){return v?[{value:v}]:[]});
  TRE=(st&&st[0]&&st[0].value)?st[0].value:null;
 }catch(e){TRE=null;try{window.__swallow&&window.__swallow('L1487tre',e)}catch(_){}}
 return TRE;
}
async function shiftCurrent(force){
 if(SHIFT!==undefined&&!force)return SHIFT;
 try{var r=await SB.rpc('rpc_shift_current',{});SHIFT=(r&&r.open)?r:null;}catch(e){SHIFT=undefined;throw e}
 return SHIFT;
}
async function loadProds(){
 var P=window.__pos; if(!P)return;
 if(route()!=='pos-screen')return;
 try{
  var wh=window.__uuidOrNull(await whId());
  if(wh){window.__posNoWh=0}
  if(!wh){if(!window.__posNoWh){window.__posNoWh=1;say2('مفيش مستودع افتراضي مضبوط لنقطة البيع، اضبطه من إعدادات نقطة البيع.',true)}return}
  var r=await SB.rpc('rpc_pos_products_list',{p_search:null,p_barcode:null,p_category_code:null,p_warehouse_id:wh,p_terminal_id:null,p_page:1,p_size:200});
  var rows=(r&&(r.rows||r.data||r.items))||[];
  P.PRODS.length=0;
  rows.forEach(function(x){
   if(!x)return;
   var vc=x.variant_code /* عقد مختلط — الاحتياطى مقصود */ ||x.variantCode;
   if(!vc)return;
   var nm=(x.product_name /* عقد مختلط — الاحتياطى مقصود */ ||x.productName||'')+((x.variant_label||x.variantName)?('، '+(x.variant_label||x.variantName)):'');
   var pr=(x.price!=null?Number(x.price):(x.unitPrice!=null?Number(x.unitPrice):(x.item_price!=null?Number(x.item_price):0)));
   var av=(x.availableQty!=null?Number(x.availableQty):(x.available_qty!=null?Number(x.available_qty):Number(x.quantity||0)));
   P.PRODS.push([vc,nm,pr,av,x.uom||'']);
  });
  P.redraw();
 }catch(e){console.warn('[pos] load',e);say2('مش قادر أجيب أصناف المخزن: '+(e&&e.message?e.message:'خطأ'),true)}
}
async function countedHint(){
 var c=document.querySelector('#posCounted');
 if(!c)return;
 try{var s=await shiftCurrent(true);if(s)c.placeholder='المتوقع '+(Number(s.expectedCash||0)).toFixed(2);}catch(e){console.warn('[pos] countedHint',e)}
}
async function loadCustomers(){
 if(route()!=='pos-screen')return;
 var sel=document.querySelector('#screen select.ctl');
 if(!sel||sel.getAttribute('data-pc')==='1')return;
 try{
  var r=await SB.rpc('rpc_customers_list',{p_page:1,p_size:200});
  var rows=(r&&r.rows)||[];
  if(!rows.length)return;
  rows.forEach(function(x){var o=document.createElement('option');o.value=x.id;o.textContent=x.name||'';if(x.phone)o.setAttribute('data-phone',x.phone);sel.appendChild(o)});
  sel.setAttribute('data-pc','1');
 }catch(e){console.warn('[pos] customers',e)}
}
async function shiftBanner(){
 if(route()!=='pos-screen')return;
 try{
  var s=await shiftCurrent(true);
  if(route()!=='pos-screen')return;
  if(!s)say2('مفيش وردية مفتوحة على نقطة البيع، افتح وردية من «فتح نقطة البيع» الأول، والبيع مقفول لحد ما تفتح.',true);
  else say2('وردية مفتوحة '+(s.shiftNo||'')+'، خزنة '+(s.treasuryName||'')+
    (s.expectedCash!=null?(' · المتوقع من الدفتر '+Number(s.expectedCash).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})):'')+
    (s.invoicesCount!=null?(' · فواتير '+s.invoicesCount):''));
 }catch(e){console.warn('[pos] shift',e);if(route()==='pos-screen')say2('مش قادر أقرأ حالة الوردية: '+(e&&e.message?e.message:'خطأ'),true)}
}
var RCPT='';
function receiptRows(res){
 var cur=res.currency||'';
 return [['رقم البيع',res.saleNumber||''],['الوردية',res.shiftNo||''],['الإجمالي',(Number(res.total||0)).toFixed(2)+(cur?(' '+cur):'')]];
}
function receipt(res,skipShow){
 try{
  window.__posLastSale=String((res&&(res.saleNumber /* عقد مختلط — الاحتياطى مقصود */ ||res.sale_number))||'');
  var rows=receiptRows(res);
 try{
  /* v1485: بنود البيعة + رقم الفاتورة + طريقة الدفع */
  if(res.invoiceNumber /* عقد مختلط — الاحتياطى مقصود */ ||res.invoice_number)rows.push(['رقم الفاتورة',String(res.invoiceNumber /* عقد مختلط — الاحتياطى مقصود */ ||res.invoice_number)]);
  if(res.paymentMethod /* عقد مختلط — الاحتياطى مقصود */ ||res.payment_method)rows.push(['طريقة الدفع',String(res.paymentMethod /* عقد مختلط — الاحتياطى مقصود */ ||res.payment_method)]);
  var _its=res.items||res.lines||res.sale_items;
  if(Array.isArray(_its)&&_its.length){
   rows.push(['عدد الأصناف',String(_its.length)]);
   _its.slice(0,20).forEach(function(it){
    var nm=String(it.name||it.productName||it.product_name||it.variantCode||it.variant_code||'');
    var q=Number(it.qty!=null?it.qty:it.quantity), p=Number(it.price!=null?it.price:it.unit_price);
    rows.push([nm,(isFinite(q)?q:0)+' × '+(isFinite(p)?p:0)]);
   });
  }
 }catch(e){}
  RCPT='<div style="font-family:inherit;direction:rtl"><table style="width:100%;border-collapse:collapse">'+rows.map(function(r){return '<tr><td style="padding:6px 0;border-bottom:1px solid #ccc;color:#666">'+r[0]+'</td><td style="padding:6px 0;border-bottom:1px solid #ccc;text-align:left;font-weight:700" dir="auto">'+String(r[1])+'</td></tr>'}).join('')+'</table></div>';
  /* v1485: RCPT بيتبنى دايماً عشان زرار الطباعة يلاقيه؛ العرض بيتحكم فيه النداء */
  if(skipShow===true)return;
  var html=RCPT+'<div style="margin-top:12px"><button type="button" class="b g" data-print-receipt="1" style="width:100%;justify-content:center">طباعة الإيصال</button></div>';
  showReceiptOverlay(html);
 }catch(e){console.warn('[pos] receipt',e)}
}
function showReceiptOverlay(html){
 /* v706c: اتشال — الإيصال بيتعرض من showPreview(model) المبني على رد rpc_pos_sale */
 return;
 function mk(){
  var old=document.getElementById('posReceiptOverlay'); if(old)old.remove();
  var o=document.createElement('div'); o.className='over'; o.id='posReceiptOverlay';
  o.setAttribute('data-sale',String(window.__posLastSale||''));
  o.innerHTML='<div class="modal" role="dialog" aria-modal="true" aria-label="إيصال البيع"><header><h4>إيصال البيع</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb">'+html+'</div></div>';
  document.body.append(o);
  o.addEventListener('click',function(e){e.stopPropagation();if(e.target===o||e.target.closest('[data-x]'))o.remove();});
 }
 mk();
 /* بعض المسارات بتقفل النوافذ بعد البيع — لو الإيصال اتقفل خلال نص ثانية نعيد عرضه مرة واحدة */
 window.__rcptGuard=1;
 setTimeout(function(){ if(window.__rcptGuard&&!document.getElementById('posReceiptOverlay')) mk(); window.__rcptGuard=0; },700);
}
async function refreshShiftBar(){
 try{
  var s=await SB.rpc('rpc_shift_current',{});var x=(Array.isArray(s)?s[0]:s)||{};
  var bar=document.getElementById('posShiftBar'); if(!bar||x.open!==true)return;
  var exp=(x.expectedCashPosOnly!=null?x.expectedCashPosOnly:x.expectedCash);
  var inv=x.invoicesCount;
  var fmt=function(v){return (v==null)?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})};
  [].slice.call(bar.querySelectorAll('span')).forEach(function(sp){
   var t=String(sp.textContent||'');
   if(t.indexOf('النقدية المتوقعة')>=0){ sp.innerHTML='النقدية المتوقعة: <b>'+fmt(exp)+'</b>'; }
   else if(t.indexOf('عدد الفواتير')>=0){ sp.innerHTML='عدد الفواتير: <b>'+(inv==null?'لم يُسجَّل':inv)+'</b>'; }
  });
 }catch(e){try{window.__swallow&&window.__swallow('L6312',e)}catch(_){}}
}
function printReceipt(){
 if(!RCPT){say2('مفيش إيصال للطباعة',true);return}
 try{
  var f=document.createElement('iframe');
  f.setAttribute('aria-hidden','true');
  f.style.cssText='position:fixed;left:-9999px;top:0;width:320px;height:600px;border:0';
  document.body.appendChild(f);
  var d=f.contentWindow.document;
  d.open();
  d.write('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>إيصال البيع</title><style>body{font-family:Arial,sans-serif;padding:12px;font-size:13px;color:#000;background:#fff}table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #ccc}h3{margin:0 0 10px;font-size:16px}</style><style>[data-act="na"]{display:none!important}</style></head><body><h3>إيصال البيع</h3>'+RCPT+'</body></html>');
  d.close();
  setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){console.warn('[pos] print',e)};setTimeout(function(){try{f.parentNode.removeChild(f)}catch(e){try{window.__swallow&&window.__swallow('L6325',e)}catch(_){}}},60000)},150);
 }catch(e){console.warn('[pos] printReceipt',e);say2('الطباعة مش متاحة هنا',true)}
}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__posw145){
 var w=function(r){var ret=_o.apply(this,arguments);if(false){/* v1580: محمّلات الشاشة القديمة مبطّلة — شاشتنا بتجيب بياناتها بنفسها */}if(r==='pos-closing-new'){setTimeout(countedHint,400)}return ret};
 w.__posw145=1;window.openRoute=w;
}
window.addEventListener('click',async function(ev){
 if(!ev.target||!ev.target.closest)return;

 /* --- sale --- */
 var ok=ev.target.closest('.over [data-ok]');
 if(ok){
  if(route()!=='pos-screen')return;
  var ttl=(document.querySelector('.over .modal header h4')||{}).textContent||'';
  if(ttl.indexOf('الدفع')<0)return;
  var P=window.__pos;if(!P)return;
  var cart=P.CART;
  if(!cart.length)return;
  ev.preventDefault();ev.stopPropagation();
  var pmSel=document.querySelector('.over select');
  var pmLbl=pmSel?String(pmSel.value||''):'نقدي';
  if(pmLbl.indexOf('نقدي')<0){say2('نقطة البيع بتقبل دفع «كاش» بس، الطريقة المختارة ('+pmLbl+') هترفض من الحي. اختار نقدي.',true);return}
  var phIn=document.querySelector('.over input[inputmode="tel"]');
  var phone=phIn?String(phIn.value||'').trim():'';
  var csel=document.querySelector('#screen select.ctl');
  var custId=csel?String(csel.value||''):'';
  var custName='',custPhone='';
  if(csel&&csel.selectedIndex>=0){var _co=csel.options[csel.selectedIndex];custName=String(_co.textContent||'').trim();custPhone=String(_co.getAttribute('data-phone')||'').trim()}
  if(custName.indexOf('اختر')===0)custName='';
  var items=cart.map(function(c){var o={variant_code:c.id,qty:c.q,price:c.p};if(c.u)o.uom=c.u;if(Number(c.d||0)>0)o.discount=Number(c.d);return o});
  ok.disabled=true;
  try{
   var sh=await shiftCurrent(true);
   if(!sh){ok.disabled=false;say2('مفيش وردية مفتوحة على نقطة البيع، افتح وردية من «فتح نقطة البيع» الأول.',true);return}
   var wh=await whId();
   var params={p_items:items,p_payment_method:'كاش',p_discount:(typeof window.__posDiscAmount==='function'?window.__posDiscAmount():0)};
   if(custId)params.p_customer_id=custId;
   if(custName)params.p_customer_name=custName;
   if(wh)params.p_warehouse_id=wh;
   var _ph=(phone||custPhone);
   if(_ph)params.p_customer_phone=_ph;
   var res=await SB.rpc('rpc_pos_sale',params);
   var row=(Array.isArray(res)?res[0]:res)||{};
   try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L6370',e)}catch(_){}}
   P.clear();
   try{if(window.__posReset)window.__posReset()}catch(e){console.warn('[pos] reset after sale',e)}
   SHIFT=undefined;
   say2('تم البيع '+(row.saleNumber||'')+'، '+(Number(row.total||0)).toFixed(2)+(row.currency?(' '+row.currency):''));
   var _pr=row.printReceipt;
   if(_pr==null){
    /* الإيصال بيتبع إعداد pos_print_receipt في القاعدة لو رد البيع مش بيرجّع printReceipt */
    try{ var _st=await SB.table('settings','select=key,value&key=eq.pos_print_receipt&limit=1'); _pr=!!(_st&&_st[0]&&String(_st[0].value)==='true'); }catch(e){ _pr=false; }
   }
   try{ receipt(row,true) }catch(e){ try{console.warn('[v1485] build receipt',e)}catch(_){} } /* v1485: RCPT يتبنى دايماً */
   if(_pr)receipt(row);
   loadProds();
   try{ refreshShiftBar(); }catch(e){try{window.__swallow&&window.__swallow('L6382',e)}catch(_){}}
  }catch(e){
   ok.disabled=false;
   try{if(window.__posReset)window.__posReset()}catch(e2){console.warn('[pos] reset after fail',e2)}
   var _m=(e&&e.message)?String(e.message):'خطأ';
   var _linked=markSaleError(_m);
   if(!_linked)say2('الحي رفض البيع: '+_m,true);
   else say2('البيع مرفوض: الصنف معلَّم فى السلة تحت',true);
   console.error('[pos] pos_sale',e);
  }
  return;
 }

 /* --- receipt print --- */
 if(ev.target.closest('[data-print-receipt]')){ev.preventDefault();ev.stopPropagation();printReceipt();return}

 /* --- shift open / close forms: Saif's own save button --- */
 var sb=ev.target.closest('#screen button');
 if(!sb)return;
 if(!/حفظ/.test((sb.textContent||'').trim()))return;
 var r=route();
 if(r==='pos-opening-new'){
  ev.preventDefault();ev.stopPropagation();
  var treEl=document.querySelector('#posTrea');
  var tre=treEl?String(treEl.value||'').trim():'';
  if(!tre){tre=await treasuryId()}
  if(!tre){say2('اختار الخزينة اللي الوردية هتفتح عليها الأول.',true);if(treEl)treEl.focus();return}
  var balEl=document.getElementById('posOpenBal');
  if(!balEl){
   say2('الشاشة ناقصة حقل «الرصيد الافتتاحى». مش هفتح وردية برصيد مخمّن.',true);
   sb.disabled=false;return;
  }
  var rawBal=balEl?String(balEl.value||'').trim():'';
  var bal=rawBal===''?0:Number(rawBal.replace(/,/g,''));
  if(!isFinite(bal)||bal<0){say2('الرصيد الافتتاحى لازم يكون رقم صحيح أكبر من أو يساوى صفر.',true);if(balEl)balEl.focus();return}
  sb.disabled=true;
  try{
   var termEl=document.getElementById('posTerm');
   var ro=await window.__posOpenSession({tre:tre,bal:bal,notes:'فتح وردية من شاشة نقطة البيع',terminalId:(termEl?String(termEl.value||''):'')});
   if(!ro||ro.ok===false){ say2((ro&&ro.message)||'مقدرناش نفتح الوردية.',true); sb.disabled=false; return }
   var rr=ro;
   SHIFT=undefined;
   if(rr.warn){
    window.__shiftWarn={msg:(typeof rr.warn==='string'&&rr.warn?rr.warn:'رصيد الخزينة أقل من الرصيد الافتاحى'),opening:bal,treasury:(rr.treasuryBalance!=null?rr.treasuryBalance:null)};
    if(typeof window.paintShiftWarn==='function')window.paintShiftWarn();
   } else {
    say2('تم فتح الوردية '+(rr.shiftNo||'')+' برصيد افتتاحي '+bal.toFixed(2));
   }
   try{if(typeof openRoute==='function')openRoute('pos-screen')}catch(e){try{window.__swallow&&window.__swallow('L6428',e)}catch(_){}}
  }catch(e){sb.disabled=false;say2('الحي رفض فتح الوردية: '+(e&&e.message?e.message:'خطأ'),true);console.error('[pos] shift_open',e)}
  return;
 }
 if(r==='pos-closing-new'){
  ev.preventDefault();ev.stopPropagation();
  sb.disabled=true;
  try{
   var sh2=await shiftCurrent(true);
   if(!sh2){sb.disabled=false;say2('مفيش وردية مفتوحة عشان تتقفل.',true);return}
   var cnt=document.querySelector('#posCounted');
   var raw=cnt?String(cnt.value||'').trim():'';
   if(!raw){sb.disabled=false;say2('اكتب الرصيد المعدود اللي عدّه الكاشير قبل الإقفال.',true);if(cnt)cnt.focus();return}
   var closeBal=Number(raw.replace(/,/g,''));
   if(isNaN(closeBal)){sb.disabled=false;say2('الرصيد المعدود لازم يكون رقم.',true);if(cnt)cnt.focus();return}
   var rc=await SB.rpc('rpc_shift_close',{p_shift_id:sh2.id,p_closing_balance:closeBal,p_notes:'إقفال من شاشة نقطة البيع'});
   SHIFT=undefined;
   var rr2=(Array.isArray(rc)?rc[0]:rc)||{};
   var exp=(rr2.expectedCashPosOnly!=null?Number(rr2.expectedCashPosOnly):(rr2.expectedCash!=null?Number(rr2.expectedCash):Number((sh2&&(sh2.expectedCashPosOnly!=null?sh2.expectedCashPosOnly:sh2.expectedCash))||0)));
   var diff=(rr2.difference!=null?Number(rr2.difference):(closeBal-exp));
   var um=rr2.unassignedMovements||null;
   say2('تم إقفال الوردية '+(rr2.shiftNo||sh2.shiftNo||'')+' على '+Number(rr2.closingBalance!=null?rr2.closingBalance:closeBal).toFixed(2)+
     '، المتوقع '+exp.toFixed(2)+'، الفرق '+diff.toFixed(2)+(diff<0?' (عجز)':(diff>0?' (زيادة)':''))+
     (um&&Number(um.count)>0?(' · فيه '+um.count+' حركة غير مختومة'+(um.amount!=null?(' بمبلغ '+Number(um.amount).toFixed(2)):'')):''));
   try{if(typeof openRoute==='function')openRoute('pos-closing')}catch(e){try{window.__swallow&&window.__swallow('L6452',e)}catch(_){}}
  }catch(e){sb.disabled=false;say2('الحي رفض إقفال الوردية: '+(e&&e.message?e.message:'خطأ'),true);console.error('[pos] shift_close',e)}
 }
},true);
/* v1580: محمّل تاني للشاشة القديمة — مبطّل */
})();

;

/* ---- v158: شاشة مرتجع نقطة البيع، السطور من rpc_sale_returnable، الهيدر من rpc_get_invoice_details ---- */
(function(){
if(window.__posRet)return; window.__posRet=1;
var SALES=[], SALE=null, LINES=[], INV=null, INV_ERR='', TRE=null, BUSY=false;
var STATUS_LBL={posted:'مرحّل',draft:'مسودة',void:'ملغية',voided:'ملغية',submitted:'معتمد',approved:'معتمد',delivered:'تم التسليم',completed:'مكتمل',paid:'مدفوعة',cancelled:'ملغي',canceled:'ملغي',open:'مفتوح',closed:'مقفل'};
function say(m,e){try{if(typeof toast==='function')toast(m)}catch(x){try{window.__swallow&&window.__swallow('L6466',x)}catch(_){}}}
function money(v){var n=Number(v||0);return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function rowsOf(res){if(Array.isArray(res))return res;if(res&&Array.isArray(res.rows))return res.rows;if(res&&Array.isArray(res.data))return res.data;return []}
function lbl(v){if(v==null||v==='')return 'لم يُسجَّل';var k=String(v).toLowerCase();return STATUS_LBL[k]||String(v)}
/* v1193: طريقة الاسترداد الافتراضية = طريقة دفع البيعة الأصلية، مش أول طريقة فى القايمة. */
function retMethodLabel(o){
 if(!o||typeof o!=='object')return '';
 var cand=['payment_method_name','paymentMethodName','payment_method','paymentMethod','method_name','pay_method','payment_name'];
 for(var i=0;i<cand.length;i++){ var x=o[cand[i]]; if(x==null||x==='')continue; if(typeof x==='object')x=x.name||x.label||null; if(x!=null&&String(x).trim()!=='')return String(x).trim() }
 return '';
}
function wrap(){return document.getElementById('ret-wrap')}
async function treasuryId(){
 if(TRE)return TRE;
 try{var st=await window.__settingValue('pos_default_treasury_id').then(function(v){return v?[{value:v}]:[]});TRE=(st&&st[0]&&st[0].value)?st[0].value:null}catch(e){TRE=null}
 return TRE;
}
function shell(){
 return '<div class="phead"><div class="ptitle"><button class="b sq g" data-go="pos-screen" aria-label="رجوع">'+icon('arrow-right',14)+'</button><h2>مرتجع نقطة البيع</h2></div><div class="acts"><span class="mut">الكميات كلها بالوحدة الأساسية</span></div></div>'+
        '<div id="ret-wrap"><div class="card blank"><h3>جاري تحميل البيعات…</h3></div></div>';
}
function salesTable(){
 var rows=SALES.map(function(s){
  var voided=(s.voided===true)||String(s.doc_status||'')==='voided';
  var st,why='',can=false;
  if(voided){st='<span class="mut">بيعة ملغاة</span>';why='<div class="mut" style="font-size:11px">البيعة دي ملغاة، مفيش مرتجع عليها.</div>'}
  else{st=esc(lbl((s.status!=null&&s.status!=='')?s.status:s.doc_status));can=true}
  return '<tr><td dir="ltr">'+esc(s.sale_number)+'</td><td dir="ltr">'+(s.invoice_number?esc(s.invoice_number):'لم يُسجَّل')+'</td><td>'+esc(s.customer_name||'لم يُسجَّل')+'</td><td dir="ltr">'+money(s.total)+'</td><td>'+st+why+'</td><td>'+(can?btn('اختيار','check','','data-ret-pick="'+esc(s.id)+'"'):'لم يُسجَّل')+'</td></tr>';
 }).join('');
 return '<div class="card sec"><h4>اختر البيعة</h4><div class="tw"><table><thead><tr><th>رقم البيع</th><th>الفاتورة</th><th>العميل</th><th>الإجمالي</th><th>الحالة</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
  (SALES.length?'':'<div class="mut" style="padding:10px">مفيش بيعات في الفترة الأخيرة.</div>')+'</div>';
}
function dash(){return '<bdi dir="ltr">لم يُسجَّل</bdi>'}
function invHead(){
 if(!INV){
  var why=INV_ERR?('<div class="mut" style="margin-top:6px;font-size:12px">'+esc(INV_ERR)+'</div>'):'<div class="mut" style="margin-top:6px;font-size:12px">البيعة دي مالهاش فاتورة، فمفيش أرقام فاتورة تتعرض.</div>';
  return '<div class="card sec"><h4>الفاتورة</h4><div class="tw"><table style="min-width:620px"><thead><tr><th>الحالة</th><th>الإجمالى</th><th>المدفوع</th><th>المتبقى</th><th>المرتجع</th><th>الصافى</th></tr></thead><tbody><tr>'+
   '<td>'+dash()+'</td><td>'+dash()+'</td><td>'+dash()+'</td><td>'+dash()+'</td><td>'+dash()+'</td><td>'+dash()+'</td></tr></tbody></table></div>'+why+'</div>';
 }
 var inv=INV.invoice||{};
 var rets=(INV.returns_total!=null)?INV.returns_total:null;
 var note='';
 if(rets!=null&&Number(rets)>0&&String(inv.status||'').indexOf('بالكامل')>=0){
  note='<div class="mut" style="margin-top:6px;font-size:12px">الفاتورة «'+esc(window.__arStatus?window.__arStatus(inv.status):inv.status)+'» ومسددة بالكامل، والفلوس رجعت للعميل من الخزنة. مبلغ المرتجعات المسجّل على الفاتورة <bdi dir="ltr">'+money(rets)+'</bdi> '+esc(inv.currency_code||'EGP')+'.</div>';
 }
 return '<div class="card sec"><h4>فاتورة '+esc(inv.invoice_number||'لم يُسجَّل')+' · '+esc(inv.customer_name||'لم يُسجَّل')+'</h4>'+
  '<div class="tw"><table style="min-width:620px"><thead><tr><th>الحالة</th><th>الإجمالى</th><th>المدفوع</th><th>المتبقى</th><th>المرتجع</th><th>الصافى</th></tr></thead><tbody><tr>'+
  '<td>'+esc((window.__arStatus?window.__arStatus(inv.status):inv.status)||'لم يُسجَّل')+'</td><td dir="ltr">'+money(inv.total)+'</td><td dir="ltr">'+money(inv.paid)+'</td><td dir="ltr">'+money(inv.remaining)+'</td><td dir="ltr">'+((INV.returns_total!=null)?money(INV.returns_total):'لم يُسجَّل')+'</td><td dir="ltr">'+money(inv.net_remaining)+'</td>'+
  '</tr></tbody></table></div>'+note+'</div>';
}
function linesTable(){
 var rows=LINES.map(function(it){
  var rem=Number(it.returnable_qty||0);
  var inp=rem>0?'<input class="ctl" inputmode="decimal" data-ret-qty="'+esc(it.variant_code)+'" data-ret-max="'+rem+'" data-ret-name="'+esc(it.name||'')+'" placeholder="0" style="max-width:90px">':'<span class="mut">مفيش متبقي</span>';
  return '<tr><td dir="ltr">'+esc(it.product_code||it.variant_code)+(it.product_code&&it.variant_code&&it.variant_code!==it.product_code?('<small class="mut" style="display:block">'+esc(it.variant_code)+'</small>'):'')+'</td><td>'+esc(it.name||'')+'</td><td dir="ltr">'+esc(it.qty)+'</td><td dir="ltr">'+esc(it.returned_qty||0)+'</td><td dir="ltr"><b>'+esc(it.returnable_qty||0)+'</b></td><td dir="ltr">'+money(it.net_unit_price)+'</td><td>'+inp+'</td></tr>';
 }).join('');
 if(!LINES.length)return invHead()+'<div class="card blank"><h3>مفيش سطور على البيعة دي</h3></div>';
 return invHead()+'<div class="card sec"><h4>سطور البيعة '+esc((SALE&&SALE.sale_number)||'')+'</h4>'+
  '<div class="tw"><table style="min-width:760px"><thead><tr><th>الكود</th><th>الصنف</th><th>المباع</th><th>المرتجع</th><th>القابل للإرجاع</th><th>سعر الوحدة</th><th>كمية الإرجاع</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
  '<div class="acts" style="margin-top:12px">'+btn('تنفيذ المرتجع','rotate-ccw','p','data-ret-submit="1"')+btn('رجوع للبيعـات','arrow-right','','data-ret-cancel="1"')+'</div>'+
  '<div class="mut" style="margin-top:8px;font-size:12px">المتبقي لكل سطر جاي من الحي (<bdi dir="ltr">returnable_qty</bdi>)، مفيش حساب هنا. الأرقام كلها بالوحدة الأساسية حتى لو البيعة اتكتبت بكرتونة، والكمية بتتبعت للحي من غير <bdi dir="ltr">uom</bdi>.</div></div>';
}
function resultCard(r){
 r=r||{};
 var rows='';
 rows+='<tr><td>رقم المرتجع</td><td dir="ltr">'+esc(r.ref||r.returnId||'لم يُسجَّل')+'</td></tr>';
 rows+='<tr><td>قيمة المرتجع (credit)</td><td dir="ltr">'+money(r.credit)+'</td></tr>';
 rows+='<tr><td>الصافي (net)</td><td dir="ltr">'+money(r.net)+'</td></tr>';
 rows+='<tr><td>الضريبة (tax)</td><td dir="ltr">'+money(r.tax)+'</td></tr>';
 rows+='<tr><td>تكلفة البضاعة المرتجعة (COGS عكسي)</td><td dir="ltr">'+money(r.cogs_reversed)+'</td></tr>';
 rows+='<tr><td>حالة البيعة بعد المرتجع</td><td>'+esc(r.saleStatus||'لم يُسجَّل')+'</td></tr>';
 return '<div class="card sec"><h4>تم تسجيل المرتجع</h4><div class="tw"><table><tbody>'+rows+'</tbody></table></div>'+
  '<div class="acts" style="margin-top:12px">'+btn('مرتجع تاني','rotate-ccw','','data-ret-cancel="1"')+btn('شاشة البيع','arrow-right','','data-go="pos-screen"')+'</div></div>';
}
async function loadSales(){
 var w=wrap(); if(!w)return;
 try{
  var res=await SB.rpc('rpc_sales_list',{p_page:1,p_size:50});
  SALES=rowsOf(res);
  w.innerHTML=salesTable();
 }catch(e){w.innerHTML='<div class="card blank"><h3>مش قادر أجيب البيعات</h3><p>'+esc(e&&e.message?e.message:'خطأ')+'</p></div>';console.warn('[ret] sales',e)}
}
/* مصدر السطور: rpc_sale_returnable. الهيدر (لو فيه فاتورة) من rpc_get_invoice_details. */
async function pickSale(id){
 var w=wrap(); if(!w)return;
 if(BUSY)return; BUSY=true;
 SALE=SALES.filter(function(s){return String(s.id)===String(id)})[0]||null;
 try{ window.__retSaleMethod=retMethodLabel(SALE) }catch(_e){}
 LINES=[]; INV=null; INV_ERR='';
 if(!SALE){BUSY=false;return}
 w.innerHTML='<div class="card blank"><h3>جاري تحميل سطور البيعة…</h3></div>';
 try{
  LINES=rowsOf(await SB.rpc('rpc_sale_returnable',{p_sale_id:SALE.id}));
 }catch(e){
  BUSY=false;
  w.innerHTML='<div class="card blank"><h3>مش متاح إرجاع من الشاشة دي</h3><p>مش قادر أقرا سطور البيعة من الحي: '+esc(e&&e.message?e.message:'خطأ')+'</p></div>';
  console.warn('[ret] sale_returnable',e); return;
 }
 if(SALE.invoice_id){
  try{INV=await SB.rpc('rpc_get_invoice_details',{p_invoice_id:SALE.invoice_id})}
  catch(e){INV=null;INV_ERR='مش قادر أجيب بيانات الفاتورة: '+((e&&e.message)?e.message:'خطأ');console.warn('[ret] details',e)}
  try{ if(!window.__retSaleMethod&&INV)window.__retSaleMethod=retMethodLabel(INV.invoice||{}) }catch(_e){}
 }
 w.innerHTML=linesTable();
 BUSY=false;
}
async function submitReturn(){
 var w=wrap(); if(!w||!SALE)return;
 var ins=[].slice.call(w.querySelectorAll('[data-ret-qty]'));
 if(!ins.length){say('مفيش سطور فيها متبقي للإرجاع.',true);return}
 var items=[], allFull=true, any=false;
 for(var i=0;i<ins.length;i++){
  var el=ins[i], max=Number(el.getAttribute('data-ret-max')||0), nm=el.getAttribute('data-ret-name')||'';
  var raw=String(el.value||'').trim();
  var q=raw?Number(raw.replace(/,/g,'')):0;
  if(raw&&(isNaN(q)||q<0)){say('الكمية في سطر «'+nm+'» مش رقم صحيح.',true);el.focus();return}
  if(q>max){say('الكمية في سطر «'+nm+'» أكبر من المتبقي ('+max+').',true);el.focus();return}
  if(q<max)allFull=false;
  if(q>0){items.push({variant_code:el.getAttribute('data-ret-qty'),qty:q});any=true}
 }
 if(!any){say('اكتب كمية في سطر واحد على الأقل قبل التنفيذ.',true);return}
 var _rcash=(window.__retIsCash?window.__retIsCash():true);
 /* v1193: القيمة بتتقرا وقت التنفيذ. لو القايمة نفسها فاضية (الـxsel أو الفيلر مامشّاش change)
    بنرجع للـid اللى الفيلر شايفه، واللى اتحفظ آخر مرة، وبعدين لإعداد نقطة البيع. */
 var _treEl=document.getElementById('retTre');
 var tre=String((_treEl&&_treEl.value)||window.__retTreasuryId||'');
 if(!tre){ try{ tre=String(localStorage.getItem('__lastTreasuryId')||'') }catch(e){ tre='' } }
 if(!tre){ tre=await treasuryId(); }
 if(_rcash && !tre){say('اختار الخزنة اللى هيرجع منها الفلوس.',true);return}
 var b=w.querySelector('[data-ret-submit]'); if(b)b.disabled=true;
 try{
  var _rargs2={p_sale_id:SALE.id,p_items:items,p_is_full:(window.__retFull===true?true:allFull),p_treasury_account_id:(_rcash?tre:null),p_entry_date:null,p_notes:((document.getElementById('retNotes')||{}).value||'مرتجع من شاشة نقطة البيع')};
   var _rm2=(window.__retPMID?window.__retPMID():null); if(_rm2) _rargs2.p_payment_method_id=_rm2;
   var res=await SB.rpc('rpc_record_return',_rargs2);
  var r=(Array.isArray(res)?res[0]:res)||{};
  w.innerHTML=resultCard(r);
  say('تم تسجيل المرتجع '+(r.ref||r.returnId||''));
 }catch(e){ if(b)b.disabled=false; say('الحي رفض المرتجع: '+(e&&e.message?e.message:'خطأ'),true); console.error('[ret] record_return',e) }
}
window.addEventListener('click',async function(ev){
 if(!ev.target||!ev.target.closest)return;
 var r=(typeof ROUTE!=='undefined')?ROUTE:null;
 var pick=ev.target.closest('[data-ret-pick]');
 if(pick){ev.preventDefault();ev.stopPropagation();pickSale(pick.getAttribute('data-ret-pick'));return}
 var can=ev.target.closest('[data-ret-cancel]');
 if(can){ev.preventDefault();ev.stopPropagation();SALE=null;LINES=[];INV=null;loadSales();return}
 var sub=ev.target.closest('[data-ret-submit]');
 if(sub){ev.preventDefault();ev.stopPropagation();submitReturn();return}
 var mb=ev.target.closest('#screen button');
 if(mb&&r==='pos-screen'&&/^مرتجع$/.test((mb.textContent||'').trim())){ev.preventDefault();ev.stopPropagation();openRoute('pos-return');return}
},true);
try{PAGES['pos-return']={t:'مرتجع نقطة البيع',up:'pos-screen',html:shell};}catch(e){console.warn('[ret] page register',e)}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__retw){
 var w2=function(rt){var ret=_o.apply(this,arguments);if(rt==='pos-return'){SALE=null;LINES=[];INV=null;setTimeout(loadSales,120)}return ret};
 w2.__retw=1;window.openRoute=w2;
}
})();

;

/* ---- v161: رصيد الصنف والباتشات + تصحيح «النوع» في أرصدة المخزون ---- */
(function(){
if(window.__stockW)return; window.__stockW=1;
var RAW=[], PEND=null, ITEM=null, BATCHES=null, ERR='', BUSY=false;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function num(v){return (v==null||v==='')?'لم يُسجَّل':Number(v).toLocaleString('en-US')}
function mny(v){return (v==null||v==='')?'لم يُسجَّل':Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function say(m,e){try{if(typeof toast==='function')toast(m)}catch(x){try{window.__swallow&&window.__swallow('L6620',x)}catch(_){}}}
function rowsOf(res){if(Array.isArray(res))return res;if(res&&Array.isArray(res.rows))return res.rows;if(res&&Array.isArray(res.data))return res.data;return []}

/* ٢) لقطة الصفوف الخام لقائمة الأصناف (الخريطة بتفقد variant_code) */
try{
 var _m=LIVE.items&&LIVE.items.map;
 if(_m&&!_m.__stash){var _w=function(r,i){if(i===0)RAW.length=0;RAW[i]=r;return _m.apply(this,arguments)};_w.__stash=1;LIVE.items.map=_w}
}catch(e){console.warn('[stock] stash',e)}

/* ٣) كليك على صف الصنف يفتح صفحة الصنف */
try{if(LISTS['items']&&!LISTS['items'].open)LISTS['items'].open='item-view'}catch(e){try{window.__swallow&&window.__swallow('L6630',e)}catch(_){}}
window.addEventListener('click',function(ev){
 if(!ev.target||!ev.target.closest)return;
 if(typeof ROUTE==='undefined'||ROUTE!=='items')return;
 var tr=ev.target.closest('#screen tr[data-row]');
 if(!tr||ev.target.closest('input,button,a'))return;
 var ix=Number(tr.getAttribute('data-row'));
 var r=RAW[ix];
 PEND=r?{code:(r.product_code||r.variant_code),vcode:(r.variant_code||''),name:r.product_name,label:r.variant_label||'',wh:r.warehouse_name||'',uom:r.uom||'',alt:r.alt_uom||r.alt_unit||'',fac:(r.alt_factor!=null?r.alt_factor:null)}:null;
},true);

/* ٤) صفحة الصنف */
function shell(){
 return '<div class="phead"><div class="ptitle"><button class="b sq g" data-go="items" aria-label="رجوع">'+icon('arrow-right',14)+'</button><h2>رصيد الصنف</h2></div><div class="acts"></div></div>'+
        '<div id="iv-wrap"><div class="card blank"><h3>جاري التحميل…</h3></div></div>';
}
function headCard(){
 var it=ITEM||{};
 var _uomTxt=String(it.uom||(PEND&&PEND.uom)||'لم يُسجَّل');var _alt=String(it.alt_uom||(PEND&&PEND.alt)||'');var _fac=(it.alt_factor!=null?it.alt_factor:((PEND&&PEND.fac!=null)?PEND.fac:null));if(_alt){_uomTxt+=' · '+_alt+((_fac!=null&&_fac!=='')?(' = '+_fac):'')}
 var rows=[['الكود',esc(it.code||(PEND&&PEND.code)||'لم يُسجَّل'),true],['الوحدة',esc(_uomTxt),false],['المستودع',esc(it.warehouseName||'لم يُسجَّل'),false],['الرصيد',num(it.quantity),true],['المتاح',num(it.available),true],['التكلفة',mny(it.cost),true],['سعر البيع',mny(it.price),true],['قيمة المخزون',mny(it.stockValue),true],['حد الطلب',num(it.reorderPoint),true]];
 var html=rows.map(function(r){return '<tr><td>'+r[0]+'</td><td '+(r[2]?'dir="ltr"':'')+'>'+r[1]+'</td></tr>'}).join('');
 return '<div class="card sec"><h4>'+esc(it.productName||(PEND&&PEND.name)||'الصنف')+(it.variantName&&it.variantName!==it.productName?' · '+esc(it.variantName):'')+'</h4>'+
  '<div class="tw"><table><tbody>'+html+'</tbody></table></div></div>';
}
function batchesCard(){
 var rows=(BATCHES||[]).map(function(b){
  var ref=String(b.reference==null?'':b.reference);
  return '<tr><td dir="ltr">'+esc(b.received_at||'لم يُسجَّل')+'</td><td dir="ltr">'+esc(b.source||'لم يُسجَّل')+'</td><td dir="ltr" title="'+esc(ref)+'">'+esc(ref||'لم يُسجَّل')+'</td><td>'+esc(b.warehouse||'لم يُسجَّل')+'</td><td dir="ltr">'+num(b.quantity_original)+'</td><td dir="ltr"><b>'+num(b.quantity_remaining)+'</b></td><td dir="ltr">'+mny(b.unit_cost)+'</td><td dir="ltr">'+mny(b.remaining_value)+'</td></tr>';
 }).join('');
 return '<div class="card sec"><h4>الباتشات</h4>'+(rows?'<div class="tw"><table><colgroup><col style="width:112px"><col style="width:104px"><col style="width:168px"><col style="width:110px"><col style="width:104px"><col style="width:88px"><col style="width:104px"><col style="width:116px"></colgroup><thead><tr><th>التاريخ</th><th>المصدر</th><th>المرجع</th><th>المستودع</th><th>الكمية الواردة</th><th>المتبقي</th><th>تكلفة الوحدة</th><th>قيمة المتبقي</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="mut" style="padding:10px">مفيش باتشات مسجّلة على الصنف ده.</div>')+
  '<div class="mut" style="margin-top:8px;font-size:12px">الباتشات بتوري الداخل والمتبقي في كل دفعة. حركة الصادر (بيع/مرتجع/تحويل) في كارت «حركة الصنف» تحت.</div></div>';
}
async function loadItem(){
 var w=document.getElementById('iv-wrap'); if(!w)return;
 /* v1457: النقر على الصف بقى بيبعت المعرّف فى __docId — بنبنى منه PEND بدل ما الشاشة ترفض */
 try{
  if(!PEND||!PEND.code){
   var _c=String(window.__docId||'');
   if(_c){
    var _r=null; try{ var _ix=-1; if(RAW&&RAW.length){ for(var _i=0;_i<RAW.length;_i++){ var _x=RAW[_i]||{}; if(String(_x.product_code||_x.variant_code||_x.code||'')===_c){ _r=_x; break } } } }catch(e){}
    PEND={code:(_r&&(_r.product_code||_r.variant_code))||_c,vcode:(_r&&_r.variant_code)||'',name:(_r&&_r.product_name)||'',label:(_r&&_r.variant_label)||'',wh:(_r&&_r.warehouse_name)||'',uom:(_r&&_r.uom)||'',alt:(_r&&(_r.alt_uom||_r.alt_unit))||'',fac:(_r&&_r.alt_factor!=null)?_r.alt_factor:null};
   }
  }
 }catch(e){}
 if(!PEND||!PEND.code){w.innerHTML='<div class="card blank"><h3>اختار صنف من قائمة الأصناف</h3></div>';return}
 if(BUSY)return; BUSY=true;
 ITEM=null;BATCHES=null;ERR='';
 try{
  ITEM=await SB.rpc('rpc_item_stock',{p_code:PEND.code});
  try{BATCHES=rowsOf(await SB.rpc('rpc_inventory_batches',{p_variant_code:PEND.code}))}catch(e2){BATCHES=null;console.warn('[stock] batches',e2)}
  w.innerHTML=headCard()+batchesCard();
 }catch(e){ERR=(e&&e.message)?e.message:'خطأ';w.innerHTML='<div class="card blank"><h3>مش قادر أجيب رصيد الصنف</h3><p>'+esc(ERR)+'</p></div>';console.warn('[stock] item_stock',e)}
 BUSY=false;
}
try{PAGES['item-view']={t:'رصيد الصنف',up:'items',html:shell}}catch(e){console.warn('[stock] page',e)}
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__stw){
 var w2=function(r){var ret=_o.apply(this,arguments);if(r==='item-view'){setTimeout(loadItem,80)}return ret};
 w2.__stw=1;window.openRoute=w2;
}

/* ٥) أرصدة المخزون: «النوع» يقرا status الحقيقي، وفلاتر البطاقات تتظبط على قيم الداتابيز */
var _tm=null;
function fixStockCells(){
 if(typeof ROUTE==='undefined'||ROUTE!=='stock-alerts')return;
 var st=window.__LST&&window.__LST['stock-alerts'];
 var raw=(st&&st.raw)||[];
 var tbl=document.querySelector('#screen #tbl table'); if(!tbl)return;
 var heads=[].slice.call(tbl.querySelectorAll('thead th')).map(function(th){return (th.textContent||'').trim()});
 var ci=-1; for(var i=0;i<heads.length;i++){if(heads[i].indexOf('النوع')>=0){ci=i;break}}
 if(ci<0)return;
 [].slice.call(tbl.querySelectorAll('tbody tr[data-row]')).forEach(function(tr){
  var id=Number(tr.getAttribute('data-row')); var r=raw[id]; if(!r)return;
  var tds=tr.querySelectorAll('td'); var td=tds[ci]; if(!td)return;
  var v=(r.status!=null&&r.status!=='')?String(r.status):'لم يُسجَّل';
  if((td.textContent||'').trim()!==v)td.textContent=v;
  try{if(typeof L!=='undefined'&&L&&L.rows&&L.rows[id]&&L.rows[id][ci-1]!=null)L.rows[id][ci-1]=v}catch(e){try{window.__swallow&&window.__swallow('L6696',e)}catch(_){}}
 });
}
function fixPills(){
 if(typeof ROUTE==='undefined'||ROUTE!=='stock-alerts')return;
 var box=document.querySelector('#screen .pills'); if(!box)return;
 var st=window.__LST&&window.__LST['stock-alerts'];
 var raw=(st&&st.raw)||[];
 var vals=[];raw.forEach(function(r){var v=r&&r.status;if(v!=null&&v!==''&&vals.indexOf(v)<0)vals.push(v)});
 if(!vals.length)return;
 var have=[].slice.call(box.querySelectorAll('[data-pill]')).map(function(b){return b.getAttribute('data-pill')});
 if(have.length===vals.length&&have.every(function(x,i){return x===vals[i]}))return;
 box.innerHTML=vals.map(function(v){return '<button data-pill="'+esc(v)+'">'+esc(v)+'</button>'}).join('');
 var cur=(typeof L!=='undefined'&&L&&L.pill)?L.pill:null;
 [].slice.call(box.querySelectorAll('[data-pill]')).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-pill')===cur)});
}
function tick(){try{fixStockCells();fixPills()}catch(e){try{window.__swallow&&window.__swallow('L6712',e)}catch(_){}}}
try{
 var scrEl=document.getElementById('screen');
 if(scrEl&&window.MutationObserver){
  new MutationObserver(function(){clearTimeout(_tm);_tm=setTimeout(tick,60)}).observe(scrEl,{childList:true,subtree:true});
 }
}catch(e){console.warn('[stock] observer',e)}
})();

;

/* v163: الأصول (قائمة + حفظ) + كارت «حركة الصنف» */
(function(){
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function M(v){if(v==null||v==='')return 'لم يُسجَّل';var n=Number(v);if(isNaN(n))return E(v);return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function N(v){return (v==null||v==='')?'لم يُسجَّل':(typeof v==='number'?v.toLocaleString('en-US'):E(v))}
function D(v){if(!v)return 'لم يُسجَّل';try{var d=new Date(v);if(isNaN(d.getTime()))return E(v);return '<bdi dir="ltr">'+d.toLocaleDateString('en-GB')+'</bdi>'}catch(e){return E(v)}}

/* ===== مكان واحد لأسماء المفاتيح، التصحيح من هنا بس ===== */
/* مفاتيح حقيقية من كود rpc_assets_list (مش تخمين): id, code, name, categoryId, categoryName, cost, accumulated, netBookValue, salvageValue, acquiredAt, usefulLifeMonths, method, location, status, lastDepreciatedMonth. مفيش عمود «رمز صنف» على الأصل في الحي. */
var ASSET_FIELDS={code:['code'],name:['name'],item:[],location:['location'],status:['status'],amount:['cost'],id:['id'],category:['categoryName'],accumulated:['accumulated'],nbv:['netBookValue'],acquired:['acquiredAt'],life:['usefulLifeMonths'],method:['method']};
/* مفاتيح حقيقية من rpc_asset_categories_list: id, code, name, usefulLifeMonths, depreciationMethod, assetsCount, notes */
var CAT_FIELDS={id:['id'],name:['name'],life:['usefulLifeMonths'],method:['depreciationMethod']};
/* مفاتيح حقيقية من rpc_stock_movement: فوق = variantId, code, barcode, productName, productCode, quantity, available, total, totals{in,out,net}, filters{code,from,to} · كل صف = date, seq, type, reference, inQty, outQty, qtyAfter, rate, value, warehouseId, warehouseName */
var MOVE_FIELDS={date:['date'],seq:['seq'],type:['type'],ref:['reference'],inq:['inQty'],outq:['outQty'],bal:['qtyAfter'],rate:['rate'],value:['value'],wh:['warehouseName']};
var MOVE_HEAD={code:['code'],barcode:['barcode'],name:['productName'],qty:['quantity'],avail:['available'],total:['total']};
function pick(r,keys){if(!r)return null;for(var i=0;i<keys.length;i++){var k=keys[i];if(r[k]!=null&&r[k]!=='')return r[k]}return null}
function msg(e){return String((e&&e.message)||e||'خطأ')}
function say(m,err){try{if(typeof toast==='function')toast(m)}catch(x){try{window.__swallow&&window.__swallow('L6739',x)}catch(_){}}}
function fb(lab){var want=String(lab).replace(/\s+/g,' ').trim(),hit=null;var ls=document.querySelectorAll('#screen .field2');for(var i=0;i<ls.length;i++){var l=ls[i].querySelector('label');if(!l)continue;var t=String(l.textContent||'').replace(/\s+/g,' ').replace(/\*/g,'').trim();if(t===want){hit=ls[i];break}}return hit}
function vOf(lab){var f=fb(lab);if(!f)return null;var el=f.querySelector('input,select,textarea');return el?String(el.value||'').trim():null}
function setNote(txt){var f=fb('القسم');if(!f)return;var old=f.querySelector('.a-note');if(old)old.remove();var d=document.createElement('div');d.className='a-note mut';d.style.cssText='font-size:12px;margin-top:6px';d.textContent=txt;f.appendChild(d)}

/* ===== ١) قائمة الأصول على الحي ===== */
try{
 if(typeof LIVE!=='undefined'&&LIVE&&!LIVE.assets){
  LIVE.assets={rpc:'rpc_assets_list',pillCol:3,
   args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:20}},
   cols:[['المعرف',130],['اسم الأصل',200],['الموقع',140],['الحالة',120],['مبلغ الشراء الإجمالي',170]],
   map:function(r){return [E(pick(r,ASSET_FIELDS.code)||'لم يُسجَّل'),E(pick(r,ASSET_FIELDS.name)||'لم يُسجَّل'),E(pick(r,ASSET_FIELDS.location)||'لم يُسجَّل'),E(pick(r,ASSET_FIELDS.status)||'لم يُسجَّل'),M(pick(r,ASSET_FIELDS.amount))]},
   stats:null};
 }
}catch(e){console.warn('[ast] live',e)}

/* ===== ١ب) شرائح «الأصول» من الحالات الحقيقية ===== */
var RAWA=[];
try{
 try{if(typeof LISTS!=='undefined'&&LISTS&&LISTS['assets'])LISTS['assets'].pillCol=3}catch(e){try{window.__swallow&&window.__swallow('L6758',e)}catch(_){}}
 if(typeof LIVE!=='undefined'&&LIVE&&LIVE.assets&&!LIVE.assets.__raw){
  var _am=LIVE.assets.map;
  LIVE.assets.map=function(r,i){if(i===0)RAWA.length=0;RAWA[i]=r;return _am.apply(this,arguments)};
  LIVE.assets.__raw=1;
 }
}catch(e){try{window.__swallow&&window.__swallow('L6764',e)}catch(_){}}
function fixAssetPills(){
 if(typeof ROUTE==='undefined'||ROUTE!=='assets')return;
 var box=document.querySelector('#screen .pills');if(!box)return;
 var vals=[];
 RAWA.forEach(function(r){var v=r&&r.status;if(v!=null&&v!==''&&vals.indexOf(v)<0)vals.push(v)});
 if(!vals.length){
  if(box.getAttribute('data-live-hidden')!=='1'){box.setAttribute('data-live-hidden','1');box.style.display='none';box.innerHTML=''}
  return;
 }
 if(box.getAttribute('data-live-hidden')==='1'){box.style.display='';box.removeAttribute('data-live-hidden')}
 var have=[].slice.call(box.querySelectorAll('[data-pill]')).map(function(b){return b.getAttribute('data-pill')});
 if(have.length===vals.length&&have.every(function(x,i){return x===vals[i]}))return;
 box.innerHTML=vals.map(function(v){return '<button data-pill="'+E(v)+'">'+E(v)+'</button>'}).join('');
 var cur=(typeof L!=='undefined'&&L&&L.pill)?L.pill:null;
 [].slice.call(box.querySelectorAll('[data-pill]')).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-pill')===cur)});
}
try{
 var _sc=document.getElementById('screen');
 if(_sc&&window.MutationObserver){var _t=null;new MutationObserver(function(){clearTimeout(_t);_t=setTimeout(function(){try{fixAssetPills()}catch(e){try{window.__swallow&&window.__swallow('L6783',e)}catch(_){}}},60)}).observe(_sc,{childList:true,subtree:true})}
}catch(e){try{window.__swallow&&window.__swallow('L6784',e)}catch(_){}}

/* ===== ٢) «القسم» من تصنيفات الأصول الحقيقية ===== */
var CATS=[];
function loadCats(){
 var f=fb('القسم');var sel=f?f.querySelector('select'):null;
 return SB.rpc('rpc_asset_categories_list',{}).then(function(r){
  CATS=(r&&(r.rows||r.data))||(Array.isArray(r)?r:[])||[];
  if(!sel)return;
  if(!CATS.length){setNote('مفيش تصنيفات أصول مسجّلة. لازم تعمل تصنيف أصول الأول من «الأصول ← التصنيفات»، وبعدها هيتفعّل الاختيار هنا.');return}
  setNote('');
  var cur=sel.value;
  sel.innerHTML='<option value="">اختر...</option>'+CATS.map(function(c){var v=pick(c,CAT_FIELDS.id),t=pick(c,CAT_FIELDS.name);if(v==null)return '';return '<option value="'+E(v)+'">'+E(t||v)+'</option>'}).join('');
  if(cur)sel.value=cur;
 }).catch(function(e){setNote('مش قادر أجيب تصنيفات الأصول: '+msg(e))});
}

/* ===== ٣) حفظ الأصل ===== */
var BUSY=false;
function resultCard(r,fallbackName){
 r=r||{};
 var rows=[];
 function row(l,v){rows.push('<tr><td>'+l+'</td><td>'+v+'</td></tr>')}
 row('كود الأصل',E(pick(r,ASSET_FIELDS.code)||'لم يُسجَّل'));
 row('اسم الأصل',E(pick(r,ASSET_FIELDS.name)||fallbackName||'لم يُسجَّل'));
 row('الحالة',E(pick(r,ASSET_FIELDS.status)||'لم يُسجَّل'));
 row('عدد الأقساط',N(r.installments));
 row('الإهلاك الشهري',M(r.monthlyDepreciation));
 row('التحميل على',E(r.chargedTo!=null&&r.chargedTo!==''?r.chargedTo:'لم يُسجَّل'));
 return '<div class="card sec" id="a-res"><h4>تم حفظ الأصل</h4><div class="tw"><table><tbody>'+rows.join('')+'</tbody></table></div></div>';
}
function submitAsset(){
 if(BUSY)return;
 var name=vOf('اسم الأصل');
 if(!name){say('اسم الأصل مطلوب.',true);return}
 var amount=vOf('مبلغ الشراء الإجمالي'),date=vOf('تاريخ الشراء'),loc=vOf('الموقع'),sup=vOf('المورد'),cat=vOf('القسم');
 var args={p_name:name};
 if(amount!==null&&amount!==''){var a=Number(amount);if(!isNaN(a))args.p_amount=a}
 if(date)args.p_acquired_at=date;
 if(loc)args.p_location=loc;
 if(sup)args.p_supplier_id=sup;
 if(cat)args.p_category_id=cat;
 BUSY=true;
 var old=document.getElementById('a-res');if(old)old.remove();
 SB.rpc('rpc_asset_save',args).then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_asset_save')}catch(_){}return}
  BUSY=false;
  var host=document.querySelector('#screen [data-form]');
  if(host){host.insertAdjacentHTML('afterbegin',resultCard(r,name))}
  say('تم حفظ الأصل.');
  try{ if(window.__LST&&window.__LST.assets) window.__LST.assets.done=false; }catch(e){try{window.__swallow&&window.__swallow('L6833',e)}catch(_){}}
  try{var t=document.querySelector('#a-res');if(t)t.scrollIntoView({block:'center'})}catch(e){try{window.__swallow&&window.__swallow('L6834',e)}catch(_){}}
 }).catch(function(e){
  BUSY=false;
  say('مش قادر أحفظ الأصل: '+msg(e),true);
  console.warn('[ast] save',e);
 });
}
window.addEventListener('click',function(ev){
 if(typeof ROUTE==='undefined'||ROUTE!=='asset-new')return;
 var b=ev.target&&ev.target.closest?ev.target.closest('#screen button[data-act="save"]'):null;
 if(!b)return;
 ev.preventDefault();ev.stopPropagation();
 submitAsset();
},true);

/* ===== ٤) كارت «حركة الصنف» في صفحة رصيد الصنف ===== */
var MVBUSY=false;
function moveCard(){
 return '<div class="card sec" id="mv-card"><h4>حركة الصنف</h4><div id="mv-head"></div><div id="mv-wrap"><div class="mut" style="padding:10px">جاري التحميل…</div></div>'+
  '<div class="mut" style="margin-top:8px;font-size:12px">الترتيب من الأقدم للأحدث زي ما الحي بيرجّعه، والرصيد بعد كل حركة بيتقري من فوق لتحت. إجماليات الفترة محسوبة على الحركات المعروضة (من غير فلتر = كل الحركات)، والرصيد الحالي رقم تاني مش من نفس الفترة.</div></div>';
}
function loadMove(code){
 var w=document.getElementById('mv-wrap');if(!w||MVBUSY||!code)return;MVBUSY=true;
 SB.rpc('rpc_stock_movement',{p_variant_code:code,p_from:null,p_to:null}).then(function(res){
  MVBUSY=false;
  res=res||{};
  var rows=(res.rows||res.data)||(Array.isArray(res)?res:[])||[];
  var hd=document.getElementById('mv-head');
  if(hd){
   var t=res.totals||{};
   var cells=[['الكود',E(pick(res,MOVE_HEAD.code)||code)],['الصنف',E(pick(res,MOVE_HEAD.name)||'لم يُسجَّل')],['الرصيد الحالي',N(pick(res,MOVE_HEAD.qty))],['المتاح',N(pick(res,MOVE_HEAD.avail))],['عدد الحركات',N(pick(res,MOVE_HEAD.total))],['وارد الفترة',N(t.in)],['صادر الفترة',N(t.out)],['صافي الفترة',N(t.net)]];
   hd.innerHTML='<div class="tw"><table><tbody><tr>'+cells.map(function(c){return '<td><div class="mut" style="font-size:11px">'+c[0]+'</div><b dir="ltr">'+c[1]+'</b></td>'}).join('')+'</tr></tbody></table></div>';
  }
  if(!rows.length){w.innerHTML='<div class="mut" style="padding:10px">مفيش حركات مسجّلة على الصنف ده.</div>';return}
  var head='<tr><th>التاريخ</th><th>نوع المستند</th><th>المرجع</th><th>وارد</th><th>صادر</th><th>الرصيد بعد</th><th>المخزن</th></tr>';
  var body=rows.map(function(r){
   return '<tr><td dir="ltr">'+D(pick(r,MOVE_FIELDS.date))+'</td><td>'+E(pick(r,MOVE_FIELDS.type)||'لم يُسجَّل')+'</td><td dir="ltr" title="'+E(pick(r,MOVE_FIELDS.ref)||'')+'">'+E(pick(r,MOVE_FIELDS.ref)||'لم يُسجَّل')+'</td><td dir="ltr">'+N(pick(r,MOVE_FIELDS.inq))+'</td><td dir="ltr">'+N(pick(r,MOVE_FIELDS.outq))+'</td><td dir="ltr"><b>'+N(pick(r,MOVE_FIELDS.bal))+'</b></td><td>'+E(pick(r,MOVE_FIELDS.wh)||'لم يُسجَّل')+'</td></tr>';
  }).join('');
  w.innerHTML='<div class="tw"><table><colgroup><col style="width:110px"><col style="width:130px"><col style="width:160px"><col style="width:80px"><col style="width:80px"><col style="width:100px"><col style="width:120px"></colgroup><thead>'+head+'</thead><tbody>'+body+'</tbody></table></div>';
 }).catch(function(e){
  MVBUSY=false;
  var s=msg(e);
  var notYet=/could not find the function|schema cache|does not exist/i.test(s);
  var hd=document.getElementById('mv-head');if(hd)hd.innerHTML='';
  w.innerHTML='<div class="mut" style="padding:10px">'+(notYet?'حركة الصنف لسه مش متاحة على الحي، دالة الحركة ما نزلتش. باقي الشاشة شغالة عادي.':'مش قادر أجيب حركة الصنف: '+E(s))+'</div>';
  console.warn('[ast] movement',e);
 });
}
function codeFromView(){
 var ts=document.querySelectorAll('#iv-wrap table');
 for(var i=0;i<ts.length;i++){
  var rows=ts[i].querySelectorAll('tbody tr');
  for(var j=0;j<rows.length;j++){
   var cs=rows[j].cells;
   for(var k=0;k<cs.length;k++){
    if(String(cs[k].textContent||'').trim()==='الكود'){
     if(cs[k+1])return String(cs[k+1].textContent||'').trim();
     if(cs[k-1])return String(cs[k-1].textContent||'').trim();
    }
   }
  }
 }
 return null;
}
function mountMove(){
 var w=document.getElementById('iv-wrap');
 if(!w||document.getElementById('mv-card'))return;
 var card=document.createElement('div');
 card.innerHTML=moveCard();
 var node=card.firstChild;
 var tables=w.querySelectorAll('.card.sec');
 var last=tables.length?tables[tables.length-1]:null;
 if(last&&last.parentNode)last.parentNode.insertBefore(node,last.nextSibling);else w.appendChild(node);
 var code=codeFromView();
 if(!code){var ww=document.getElementById('mv-wrap');if(ww)ww.innerHTML='<div class="mut" style="padding:10px">مش قادر أحدد كود الصنف من الشاشة، فمش هجيب الحركة.</div>';return}
 loadMove(code);
}
try{
 var _ivw=document.getElementById('screen');
 var mo=new MutationObserver(function(){
  if(typeof ROUTE==='undefined'||ROUTE!=='item-view')return;
  var w=document.getElementById('iv-wrap');
  if(!w)return;
  if(document.getElementById('mv-card'))return;
  var hasBatches=/الباتشات/.test(w.textContent||'');
  if(hasBatches)mountMove();
 });
 var tgt=document.getElementById('screen')||document.body;
 mo.observe(tgt,{childList:true,subtree:true});
}catch(e){console.warn('[ast] mo',e)}

/* ===== ٥) عند فتح «أصل جديد» ===== */
try{
 var _o=window.openRoute;
 if(typeof _o==='function'&&!_o.__astw){
  var w=function(r){var ret=_o.apply(this,arguments);if(r==='asset-new')setTimeout(loadCats,200);return ret};
  w.__astw=1;window.openRoute=w;
 }
}catch(e){try{window.__swallow&&window.__swallow('L6932',e)}catch(_){}}
})();

;

/* v165: «فواتير المشتريات» على الحي */
(function(){
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function M(v){if(v==null||v==='')return 'لم يُسجَّل';var n=Number(v);if(isNaN(n))return E(v);return n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function D(v){if(!v)return 'لم يُسجَّل';try{var d=new Date(v);if(isNaN(d.getTime()))return E(v);return '<bdi dir="ltr">'+d.toLocaleDateString('en-GB')+'</bdi>'}catch(e){return E(v)}}
/* حالات المستند زي ما الحي بيرجّعها في doc_status (draft, sent, accepted, cancelled, posted, voided) */
var ST={draft:'مسودة',sent:'مرسلة',accepted:'مقبولة',cancelled:'ملغية',posted:'مرحّلة',voided:'ملغاة'};
function lbl(v){if(v==null||v==='')return 'لم يُسجَّل';var k=String(v).toLowerCase();return ST[k]||String(v)}
var RAW=[];
try{
 if(typeof LIVE!=='undefined'&&LIVE&&!LIVE['purchase-invoices']){
  LIVE['purchase-invoices']={
   rpc:'rpc_purchase_invoices_list',
   args:function(q,pg){return {p_search:q||null,p_supplier_id:null,p_doc_status:null,p_from:null,p_to:null,p_page:pg||1,p_size:20}},
   cols:[['رقم الفاتورة',180],['المورد',200],['الحالة',120],['رقم فاتورة المورد',150],['التاريخ',120],['تاريخ الاستحقاق',120],['المبلغ',120],['المتبقي',110]],
   map:function(r){return [E(r.invoice_number||'لم يُسجَّل'),E(r.supplier_name||'لم يُسجَّل'),E(lbl(r.doc_status)),E(r.supplier_invoice_number||'لم يُسجَّل'),D(r.invoice_date),D(r.due_date),M(r.total_net),'لم يُسجَّل']},
   stats:function(t){return {'إجمالي المشتريات':M(t.total_net)}}
  };
  var _m=LIVE['purchase-invoices'].map;
  LIVE['purchase-invoices'].map=function(r,i){if(i===0)RAW.length=0;RAW[i]=r;return _m.apply(this,arguments)};
 }
}catch(e){console.warn('[pi] live',e)}
try{if(typeof LISTS!=='undefined'&&LISTS&&LISTS['purchase-invoices'])LISTS['purchase-invoices'].pillCol=2}catch(e){try{window.__swallow&&window.__swallow('L6958',e)}catch(_){}}
function fixPills(){
 if(typeof ROUTE==='undefined'||ROUTE!=='purchase-invoices')return;
 var box=document.querySelector('#screen .pills');if(!box)return;
 var vals=[];
 RAW.forEach(function(r){var v=r&&r.doc_status;if(v==null||v==='')return;var l=lbl(v);if(vals.indexOf(l)<0)vals.push(l)});
 if(!vals.length){
  if(box.getAttribute('data-live-hidden')!=='1'){box.setAttribute('data-live-hidden','1');box.style.display='none';box.innerHTML=''}
  return;
 }
 if(box.getAttribute('data-live-hidden')==='1'){box.style.display='';box.removeAttribute('data-live-hidden')}
 var have=[].slice.call(box.querySelectorAll('[data-pill]')).map(function(b){return b.getAttribute('data-pill')});
 if(have.length===vals.length&&have.every(function(x,i){return x===vals[i]}))return;
 box.innerHTML=vals.map(function(v){return '<button data-pill="'+E(v)+'">'+E(v)+'</button>'}).join('');
 var cur=(typeof L!=='undefined'&&L&&L.pill)?L.pill:null;
 [].slice.call(box.querySelectorAll('[data-pill]')).forEach(function(b){b.classList.toggle('on',b.getAttribute('data-pill')===cur)});
}
try{
 var sc=document.getElementById('screen');
 if(sc&&window.MutationObserver){var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){try{fixPills()}catch(e){try{window.__swallow&&window.__swallow('L6977',e)}catch(_){}}},60)}).observe(sc,{childList:true,subtree:true})}
}catch(e){try{window.__swallow&&window.__swallow('L6978',e)}catch(_){}}
})();

;

/* v170، ربط شاشات القوائم بالـRPC + حالة فارغة حقيقية. لا أسماء دوال مخترعة: كل النداءات من العقد. */
(function(){
  function has(k){return typeof LIVE!=='undefined'&&LIVE}
  if(!has())return;
  var NA='لم يُسجَّل';
  function pick(r,keys){for(var i=0;i<keys.length;i++){var v=r?r[keys[i]]:null;if(v!==null&&v!==undefined&&String(v).trim()!=='')return v}return null}
  function T(v){v=pick({v:v},['v']);return v==null?NA:window.__esc(String(v))}
  /* v1281: TH = خلية HTML مقصودة (شارة/أيقونة/رابط) — مابتعديش من التهريب، وممنوع تاخد نص داتابيز خام. */
  function TH(h){return h==null?NA:String(h)}
  function MNY(v){if(v==null||v===''||!isFinite(Number(v)))return NA;return '<bdi dir="ltr">'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
  function DTX(v){if(!v)return NA;var d=new Date(v);if(isNaN(d.getTime()))return NA;return '<bdi dir="ltr">'+d.toLocaleDateString('en-GB')+'</bdi>'}
  var DOC={'draft':'مسودة','approved':'معتمد','partially_depreciated':'مهلك جزئياً','fully_depreciated':'مهلك كلياً','sold':'مباع','scrapped':'خردة','posted':'مرحّلة','voided':'ملغاة','active':'نشط','inactive':'موقوف'};
  function LBL(v){if(v==null||v==='')return NA;return DOC[String(v).toLowerCase()]||window.__esc(String(v))}

  /* v858: نفس أعمدة الجدول بالظبط (٦) وبمفاتيح الرد الحقيقية */
  if(LIVE['assets']){
   LIVE['assets'].cols=[['المعرف',130],['اسم الأصل',200],['رمز الصنف',140],['الموقع',140],['الحالة',120],['مبلغ الشراء الإجمالي',170]];
   LIVE['assets'].pillCol=4;
   LIVE['assets'].map=function(r){return [
      T(pick(r,['code','assetCode','asset_code','assetNumber','asset_number','id'])),
      T(pick(r,['name','assetName','asset_name','nameAr','name_ar'])),
      T(pick(r,['productCode','product_code','itemCode','item_code','variantCode','variant_code','sku','item_code_name'])),
      T(pick(r,['location','locationName','location_name','warehouseName','warehouse_name'])),
      LBL(pick(r,['status','docStatus','doc_status'])),
      MNY(pick(r,['cost','amount','totalPurchase','total_purchase','purchaseTotal','purchase_amount','purchaseAmount','total_cost']))
        +' <button type="button" data-disp="'+String(pick(r,['id'])||'')+'" style="font-size:11px;padding:2px 8px;border:1px solid #fecaca;background:#fef2f2;color:#991b1b;border-radius:8px;cursor:pointer">شطب</button>'
   ]};
  }
  LIVE['assets']=LIVE['assets']||{rpc:'rpc_assets_list',
    args:function(q,pg){return {p_search:q||null,p_category_id:null,p_status:null,p_page:pg||1,p_size:20}},
    map:function(r){return [
      T(pick(r,['code','assetCode','asset_code','id'])),
      T(pick(r,['name','assetName','asset_name','nameAr','name_ar'])),
      T(pick(r,['productCode','product_code','itemCode','item_code','variantCode','variant_code','sku'])),
      T(pick(r,['location','locationName','location_name','warehouseName'])),
      LBL(pick(r,['status','docStatus','doc_status'])),
      MNY(pick(r,['cost','amount','totalPurchase','total_purchase','purchase_amount','total_cost']))
    ]},
    stats:function(t){return {'إجمالي الأصول':(t&&t.count!=null)?String(t.count):null}}};

  LIVE['asset-moves']={rpc:'rpc_asset_movements_list',
    args:function(q,pg){return {p_search:q||null,p_asset_id:null,p_from:null,p_to:null,p_page:pg||1,p_size:20}},
    map:function(r){return [
      T(r.assetCode||r.id),
      T(r.purpose),
      DTX(r.movementDate),
      T(r.notes)
    ]}};

  LIVE['serials']={rpc:'rpc_serials_list',
    args:function(q){return {p_status:null,p_variant_code:null,p_limit:200,p_offset:0}},
    map:function(r){return [
      T(pick(r,['serial','serialNumber','serial_number','serial_no','code'])),
      T(pick(r,['productName','product_name','variantCode','variant_code','itemName','item_name'])),
      T(pick(r,['warehouse','warehouseName','warehouse_name','location'])),
      LBL(pick(r,['status','docStatus','doc_status']))
    ]}};

  LIVE['departments']={rpc:'rpc_hr_departments_list',
    args:function(q,pg){return {p_search:q||null,p_page:pg||1,p_size:50}},
    cols:[['المعرف',190],['الاسم',220],['القسم الرئيسي',200]],
    map:function(r){return [
      T(pick(r,['code','departmentCode','department_code','id'])),
      T(pick(r,['name','departmentName','department_name','nameAr'])),
      T(pick(r,['parentName','parent_name']))
    ]}};

  LIVE['job-titles']={rpc:'rpc_job_titles_list',
    args:function(q,pg){return {p_search:q||null,p_department_id:null,p_page:pg||1,p_size:50}},
    map:function(r){return [
      T(pick(r,['code','jobTitleCode','job_title_code','id'])),
      T(pick(r,['name','jobTitleName','job_title_name','title'])),
      T(pick(r,['departmentName','department_name']))
    ]}};

  LIVE['sales-teams']={rpc:'rpc_sales_teams_list',
    args:function(q,pg){return {p_search:q||null,p_include_inactive:true,p_page:pg||1,p_size:50}},
    cols:[['اسم الفريق',240],['القائد',200],['عدد المناديب',140],['هدف الفريق',160],['الحالة',120]],
    map:function(r){return [
      T(r.name),
      T(r.leader_name),
      T(r.reps_count),
      TH(r.target_amount==null?null:('<bdi dir="ltr">'+Number(r.target_amount).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>')),
      T(r.active===false?'موقوف':'نشط')
    ]}};

  /* شاشة المستخدمين: كانت صفوف ديمو ثابتة، بقت من rpc_users_list */
  var _or=window.openRoute;
  if(typeof _or==='function'&&!_or.__users170){
    window.openRoute=function(r){
      var ret=_or.apply(this,arguments);
      if(r==='users')setTimeout(function(){try{fillUsers()}catch(e){try{window.__swallow&&window.__swallow('L7058',e)}catch(_){}}},150);
      return ret;
    };
    window.openRoute.__users170=1;
  }
  function fillUsers(){
    var tb=document.querySelector('#screen table tbody');if(!tb||!window.SB||typeof SB.rpc!=='function')return;
    if(tb.getAttribute('data-live')==='1')return;
    tb.setAttribute('data-live','1');
    tb.innerHTML='<tr><td colspan="6" style="text-align:center;padding:18px">جاري التحميل…</td></tr>';
    SB.rpc('rpc_users_list',{}).then(function(res){
      var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
      if(!rows.length){tb.innerHTML='<tr><td colspan="6" style="text-align:center;padding:18px">لا يوجد مستخدمون مسجلون</td></tr>';return}
      tb.innerHTML=rows.map(function(u){
        return '<tr><td class="k">'+(u.full_name?String(u.full_name):'لم يُسجَّل')+'</td>'+
          '<td><bdi dir="ltr">'+(u.username?String(u.username):'لم يُسجَّل')+'</bdi></td>'+
          '<td>مستخدم النظام</td>'+
          '<td>'+(u.role?String(u.role):'لم يُسجَّل')+'</td>'+
          '<td>لم يُسجَّل</td>'+
          '<td>'+(u.active?'نشط':'موقوف')+'</td></tr>';
      }).join('');
    }).catch(function(){tb.innerHTML='<tr><td colspan="6" style="text-align:center;padding:18px">تعذّر التحميل</td></tr>'});
  }
})();
/* v852: فورم الأصل (إضافة/تعديل) + شطب — والإهلاك بيتورّث من التصنيف وبيتعرض قراءة فقط */
(function(){
 if(window.__v852)return; window.__v852=1;
 var A=(typeof LIVE!=='undefined'&&LIVE&&LIVE['assets'])?LIVE['assets']:null;
 if(!A)return;
 A.add='أصل جديد';
 window.__rowRaw=window.__rowRaw||{};
 (function(){ var _m=A.map; if(typeof _m==='function'){ A.map=function(r,i){ try{ window.__rowRaw['assets']=window.__rowRaw['assets']||{}; window.__rowRaw['assets'][String(i)]=r; try{var _k=String(r.id||r.assetId||r.asset_id||''); if(_k)window.__rowRaw['assets'][_k]=r;}catch(e){} }catch(e){} return _m.apply(this,arguments) }; } })();
 function say(m){try{if(typeof toast==='function')toast(m);else console.log('[v852]',m)}catch(e){console.warn('[v852] toast',e)}}
 function E2(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
 function rowsOf2(r){var o=(r&&(r.data||r))||{};if(Array.isArray(o))return o;return (o.rows||o.data||o.items||[])}
 function pick(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]]!=null&&o[ks[i]]!=='')return o[ks[i]]}return null}
 var CATS=null,CATB=null;
 function cats(){
  if(CATS)return Promise.resolve(CATS);
  if(CATB)return CATB;
  CATB=SB.rpc('rpc_asset_categories_list',{p_search:null,p_page:1,p_size:200}).then(function(r){
   CATS=rowsOf2(r)||[];CATB=null;return CATS;
  }).catch(function(e){CATB=null;console.warn('[v852] cats',e);return []});
  return CATB;
 }
 function catDep(cat){
  if(!cat)return '';
  var m=String(pick(cat,['depreciationMethod','depreciation_method'])||'');
  var fr=pick(cat,['frequencyOfDepreciation','frequency_of_depreciation']);
  var tn=pick(cat,['totalNumberOfDepreciations','total_number_of_depreciations']);
  var rt=pick(cat,['rateOfDepreciation','rate_of_depreciation']);
  var sd=String(pick(cat,['depreciationStartDate','depreciation_start_date'])||'');
  var life=pick(cat,['usefulLifeMonths','useful_life_months']);
  var p=[];
  p.push('طريقة الإهلاك: '+(m||'مش محددة في التصنيف'));
  if(fr!=null)p.push('كل '+fr+' شهر');
  if(tn!=null)p.push(tn+' قسط');
  if(rt!=null)p.push('نسبة '+rt+'%');
  if(sd)p.push('أول قسط: '+sd);
  if(life!=null)p.push('العمر '+life+' شهر');
  return p.join(' · ');
 }
 function statusValues(){
  try{
   if(typeof window.lookupList==='function'){
    var l=window.lookupList('assets.status')||window.lookupList('fixed_assets.status');
    if(l&&l.length)return l.map(function(o){return String(o.value==null?'':o.value)});
   }
  }catch(e){}
  return null;
 }
 function form(rec){
  var old=document.getElementById('v852dlg'); if(old&&old.parentNode)old.parentNode.removeChild(old);
  var w=document.createElement('div');
  w.id='v852dlg';
  w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:9998;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px';
  var sv=statusValues();
  var statusHtml=sv?('<select class="ctl" data-f="status">'+sv.map(function(v){return '<option value="'+E2(v)+'" '+(String(rec&&pick(rec,['status'])?pick(rec,['status']):'قيد الاستخدام')===v?'selected':'')+'>'+E2(v)+'</option>'}).join('')+'</select>')
   :('<input class="ctl" data-f="status" value="'+E2(rec?(pick(rec,['status'])||''):'قيد الاستخدام')+'">');
  w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(620px,96vw)">'
   +'<b style="font-size:15px">'+(rec?'تعديل أصل':'أصل جديد')+'</b>'
   +'<div style="margin-top:12px">'
   +'<div class="cols" style="--n:2">'
   +'<div class="field2"><label>الكود</label><input class="ctl" data-f="code" dir="ltr" value="'+E2(rec?pick(rec,['code']):'')+'"></div>'
   +'<div class="field2"><label>الاسم *</label><input class="ctl" data-f="name" value="'+E2(rec?pick(rec,['name']):'')+'"></div>'
   +'</div>'
   +'<div class="field2" style="margin-top:8px"><label>التصنيف *</label><select class="ctl" data-f="category_id"><option value="">— بيتم تحميل التصنيفات… —</option></select></div>'
   +'<div class="mut" id="v852dep" style="font-size:11.5px;margin:2px 0 8px;line-height:1.9"></div>'
   +'<div class="cols" style="--n:2">'
   +'<div class="field2"><label>القيمة</label><input class="ctl" data-f="amount" type="number" dir="ltr" value="'+E2(rec?pick(rec,['cost','amount','purchase_amount']):'')+'"></div>'
   +'<div class="field2"><label>تاريخ الاقتناء</label><input class="ctl" data-f="acquired_at" type="date" dir="ltr" value="'+E2(rec?String(pick(rec,['acquiredAt','acquired_at','purchase_date','purchaseDate'])||'').slice(0,10):'')+'"></div>'
   +'</div>'
   +'<div class="cols" style="--n:2">'
   +'<div class="field2"><label>العمر بالشهور</label><input class="ctl" data-f="useful_life_months" type="number" dir="ltr" value="'+E2(rec?(pick(rec,['usefulLifeMonths','useful_life_months'])||''):'')+'"></div>'
   +'<div class="field2"><label>قيمة الإنقاذ</label><input class="ctl" data-f="salvage_value" type="number" dir="ltr" value="'+E2(rec?(pick(rec,['salvageValue','salvage_value'])||''):'')+'"></div>'
   +'</div>'
   +'<div class="cols" style="--n:2">'
   +'<div class="field2"><label>الموقع</label><input class="ctl" data-f="location" value="'+E2(rec?(pick(rec,['location','locationName'])||''):'')+'"></div>'
   +'<div class="field2"><label>الحالة</label>'+statusHtml+'</div>'
   +'</div>'
   +'<div class="field2" style="margin-top:8px"><label>المورد</label><select class="ctl" data-f="supplier_id"><option value="">— بيتم تحميل الموردين… —</option></select></div>'
   +'<div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" data-f="notes">'+E2(rec?(pick(rec,['notes'])||''):'')+'</textarea></div>'
   +'</div>'
   +'<div id="v852err" style="color:#dc2626;font-size:12.5px;min-height:18px;margin-top:6px"></div>'
   +'<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">'
   +'<button type="button" data-v852save="1" style="background:#2563eb;color:#fff;border:0;border-radius:10px;padding:9px 22px;font:inherit;font-weight:700;cursor:pointer">حفظ</button>'
   +(rec?'<button type="button" data-v852dispose="1" style="background:#fee2e2;color:#991b1b;border:0;border-radius:10px;padding:9px 18px;font:inherit;font-weight:700;cursor:pointer">شطب الأصل</button>':'')
   +'<button type="button" data-v852cancel="1" style="background:#e2e8f0;color:#0f172a;border:0;border-radius:10px;padding:9px 18px;font:inherit;cursor:pointer">إلغاء</button></div>'
   +'</div>';
  document.body.appendChild(w);
  try{window.__regModal&&window.__regModal(w,function(){w.remove()})}catch(e){}
  var q=function(k){return w.querySelector('[data-f="'+k+'"]')};
  var err=w.querySelector('#v852err');
  function syncDep(){
   var cid=String(q('category_id').value||'');
   var cat=null;
   (CATS||[]).forEach(function(c){ if(String(c.id||c.categoryId||'')===cid)cat=c });
   var box=w.querySelector('#v852dep');
   if(box)box.textContent=cat?catDep(cat):'اختار التصنيف عشان تشوف طريقة الإهلاك اللي الأصل هيورثها';
   var life=cat?pick(cat,['usefulLifeMonths','useful_life_months']):null;
   if(life!=null&&!String(q('useful_life_months').value||'').trim())q('useful_life_months').value=String(life);
  }
  cats().then(function(list){
   var sel=q('category_id'); if(!sel)return;
   if(!list.length){sel.innerHTML='<option value="">— مفيش تصنيفات مسجلة —</option>';return}
   sel.innerHTML='<option value="">— اختر —</option>'+list.map(function(c){
    var id=String(c.id||c.categoryId||'');
    var nm=String(c.name||c.nameAr||c.code||id);
    return '<option value="'+E2(id)+'" '+(String(rec?pick(rec,['categoryId','category_id']):'')===id?'selected':'')+'>'+E2(nm)+'</option>';
   }).join('');
   syncDep();
  });
  SB.rpc('rpc_suppliers_list',{p_search:null,p_page:1,p_size:200}).then(function(r){
   var sel=q('supplier_id'); if(!sel)return;
   var list=rowsOf2(r)||[];
   if(!list.length){sel.innerHTML='<option value="">— مفيش موردين مسجلين —</option>';return}
   sel.innerHTML='<option value="">— اختر —</option>'+list.map(function(s){
    var id=String(s.id||'');var nm=String(s.name||s.nameAr||s.code||id);
    return '<option value="'+E2(id)+'" '+(String(rec?pick(rec,['supplierId','supplier_id']):'')===id?'selected':'')+'>'+E2(nm)+'</option>';
   }).join('');
  }).catch(function(e){var sel=q('supplier_id');if(sel)sel.innerHTML='<option value="">— تعذّر تحميل الموردين —</option>';console.warn('[v852] suppliers',e)});
  q('category_id').addEventListener('change',syncDep);
  try{window.__v852saveNow=function(){save(rec,w,err)};window.__v852disposeNow=function(){dispose(rec,w,err)}}catch(e){}
  w.addEventListener('click',function(ev){ if(ev.target===w)w.remove() });
  /* v852: تفويض على مستوى window في مرحلة الالتقاط — قبل أي معالج في التطبيق بيعطّل الزرار */
  if(!window.__v852deleg){
   window.__v852deleg=1;
   var hit=function(ev){
    var t=ev.target&&ev.target.closest?ev.target.closest('#v852dlg [data-v852save],#v852dlg [data-v852cancel],#v852dlg [data-v852dispose]'):null;
    if(!t)return;
    ev.preventDefault();ev.stopPropagation();
    var st=window.__v852cur; if(!st||!st.w)return;
    try{[].slice.call(st.w.querySelectorAll('button')).forEach(function(b){b.disabled=false})}catch(e){}
    if(t.hasAttribute('data-v852cancel')){st.w.remove();return}
    if(t.hasAttribute('data-v852dispose')){dispose(st.rec,st.w,st.err);return}
    save(st.rec,st.w,st.err);
   };
   window.addEventListener('pointerdown',hit,true);
   window.addEventListener('click',hit,true);
  }
  window.__v852cur={rec:rec,w:w,err:err};
 }
 function numOrNull(v){var s=String(v==null?'':v).trim();if(s==='')return null;var n=Number(s);return isFinite(n)?n:null}
 function save(rec,w,err){
  /* v852: بعض المعالجات العامة في التطبيق بتعطّل الزرار أول ضغطة — بنرجّعه قبل أي تحقق */
  var _b0=w.querySelector('[data-v852save]'); if(_b0)_b0.disabled=false;
  var q=function(k){return w.querySelector('[data-f="'+k+'"]')};
  var _bad=function(m){err.textContent=m;try{window.__btnUnlock&&window.__btnUnlock()}catch(e){}};
  var name=String(q('name').value||'').trim();
  var cid=String(q('category_id').value||'');
  if(!name){_bad('«الاسم» مطلوب');return}
  if(!cid){_bad('«التصنيف» مطلوب');return}
  var amountRaw=String(q('amount').value||'').trim();
  var amount=amountRaw===''?null:Number(amountRaw);
  if(amountRaw!==''&&!isFinite(amount)){_bad('«القيمة» لازم تكون رقم');return}
  var lifeRaw=String(q('useful_life_months').value||'').trim();
  var life=lifeRaw===''?null:Number(lifeRaw);
  if(lifeRaw!==''&&(!isFinite(life)||Math.round(life)!==life||life<1)){_bad('«العمر بالشهور» لازم رقم صحيح ١ أو أكبر');return}
  var salv=numOrNull(q('salvage_value').value);
  var acq=String(q('acquired_at').value||'').trim();
  if(acq&&!/^\d{4}-\d{2}-\d{2}$/.test(acq)){_bad('«تاريخ الاقتناء» تاريخ غير صحيح');return}
  err.textContent='';
  if(w.__busy)return; w.__busy=1;
  var args={p_id:rec?String(pick(rec,['id'])):null,
   p_code:String(q('code').value||'').trim()||null,
   p_name:name,p_category_id:cid,p_amount:amount,p_acquired_at:acq||null,
   p_useful_life_months:life,p_salvage_value:salv,p_location:String(q('location').value||'').trim()||null,
   p_status:String(q('status').value||'').trim()||null,p_notes:String(q('notes').value||'').trim()||null,
   p_supplier_id:String(q('supplier_id').value||'')||null};
  SB.rpc('rpc_asset_save',args).then(function(res){
   var o=(res&&(res.data||res))||{};
   if(o&&o.ok===false){w.__busy=0;err.textContent='القاعدة رفضت: '+String(o.message||o.error||'مرفوض');return}
   var saved=(o&&(o.asset||o.row))||null;
   if(saved&&(saved.id||saved.code)){say(rec?'اتحفظ تعديل الأصل':'اتضاف الأصل');w.remove();if(typeof window.__lstGo==='function'){};try{openRoute('assets')}catch(e){}return}
   return SB.rpc('rpc_assets_list',{p_search:args.p_code||name,p_category_id:null,p_status:null,p_page:1,p_size:50}).then(function(fr){
    var list=rowsOf2(fr)||[];
    w.__busy=0;
    if(!list.length){say(rec?'اتحفظ تعديل الأصل — القايمة لسه فاضية':'اتحفظ الأصل — القايمة لسه فاضية لأن مفيش سجلات');w.remove();try{openRoute('assets')}catch(e){}return}
    var _rid=(rec&&(pick(rec,['id'])||pick(rec,['asset_id'])))||'';var hit=(_rid&&list.some(function(x){return String(x.id||'')===String(_rid)}))||(_rid&&!list.length)||list.some(function(x){return String(x.name||'')===String(args.p_name||'')})||(args.p_code&&list.some(function(x){return String(x.code||'')===String(args.p_code)}));
    if(!hit){err.innerHTML='<b>الحفظ ما وصلش للقاعدة.</b> النداء رجع من غير خطأ بس الأصل مش موجود في القايمة بعد الحفظ.';return}
    say(rec?'اتحفظ تعديل الأصل':'اتضاف الأصل — متأكد من القاعدة');w.remove();try{openRoute('assets')}catch(e){}
   });
  }).catch(function(e){
   w.__busy=0;
   err.textContent='مقدرناش نحفظ: '+String((e&&(e.message||e.details||e.hint))||e||'');
  });
 }
 function dispose(rec,w,err){
  if(!rec)return;
  var id=String(pick(rec,['id'])||''); if(!id){err.textContent='مش قادر أحدد الأصل';return}
  var d=window.__askSync('dispose-date','تاريخ الشطب (يوم/شهر/سنة أو YYYY-MM-DD):',window.__todayLocal(),function(){dispose(rec,w,err)});
  if(d===undefined||d===null)return;
  var p=window.__askSync('dispose-proceeds','المتحصلات من الشطب (رقم، أو سيب فاضي):','0',function(){dispose(rec,w,err)},{required:false});
  if(p===undefined||p===null)return;
  var rs=window.__askSync('dispose-reason','سبب الشطب:','',function(){dispose(rec,w,err)});
  if(rs===undefined||rs===null)return;
  var dv=String(d||'').trim();
  var m=dv.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(m)dv=m[3]+'-'+String(m[2]).padStart(2,'0')+'-'+String(m[1]).padStart(2,'0');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(dv)){err.textContent='تاريخ الشطب غير صحيح';return}
  if(w.__busy)return; w.__busy=1;
  SB.rpc('rpc_asset_dispose',{p_asset_id:id,p_disposal_date:dv,p_proceeds:Number(String(p||'0').trim()||0),p_reason:String(rs||'').trim()||null,p_treasury_account:'الخزينة'}).then(function(res){
   var o=(res&&(res.data||res))||{};
   if(o&&o.ok===false){w.__busy=0;err.textContent='القاعدة رفضت: '+String(o.message||o.error||'مرفوض');return}
   say('اتشطب الأصل');w.remove();try{openRoute('assets')}catch(e){}
  }).catch(function(e){
   w.__busy=0;
   err.textContent='مقدرناش نشطب: '+String((e&&(e.message||e.details||e.hint))||e||'');
  });
 }
 A.onAdd=function(){form(null)};
 function _norm(a){
  if(!a||typeof a!=='object')return a||null;
  var o={}; for(var k in a){ if(Object.prototype.hasOwnProperty.call(a,k))o[k]=a[k] }
  ['acquiredAt','acquired_at','purchase_date','purchaseDate'].forEach(function(k){
   if(o[k])o[k]=String(o[k]).slice(0,10);
  });
  return o;
 }
 A.onOpen=function(rec){
  var id=rec?String(rec.id||rec.assetId||rec.asset_id||''):'';
  if(!id){ form(null); return }
  SB.rpc('rpc_asset_get',{p_asset_id:id}).then(function(res){
   var a=(res&&(res.asset||res.data||res))||null;
   if(a&&a.ok===false){ say('تعذّر تحميل الأصل: '+String(a.message||a.error||'مرفوض')); return }
   form(_norm(a||rec));
  }).catch(function(e){
   say('تعذّر تحميل بيانات الأصل كاملة — مش هفتحه عشان مايتكتبش فوق تاريخه: '+((e&&(e.message||e.details))||''));
  });
 };
 window.__v852open=form;
 (function(){
  try{
   var _or=window.openRoute;
   if(typeof _or==='function'&&!_or.__v858){
    var w2=function(r){
     if(String(r)==='asset-new'){ setTimeout(function(){ try{ window.__v852open&&window.__v852open(null) }catch(e){} },60); return _or.call(this,'assets') }
     var ret=_or.apply(this,arguments);
     try{ setTimeout(function(){ window.__screenWatch&&window.__screenWatch() },2500) }catch(e){}
     return ret;
    };
    w2.__v858=1; window.openRoute=w2;
   }
  }catch(e){}
 })();
 window.addEventListener('click',function(ev){
  var add=ev.target&&ev.target.closest?ev.target.closest('#screen [data-act="add"]'):null;
  if(add){
   try{ if(String(typeof ROUTE!=='undefined'?ROUTE:'')!=='assets')return }catch(e){}
   ev.preventDefault(); ev.stopPropagation();
   window.__v852open(null);
   return;
  }
  var b=ev.target&&ev.target.closest?ev.target.closest('#screen [data-disp]'):null;
  if(!b)return;
  ev.preventDefault(); ev.stopPropagation();
  var id=String(b.getAttribute('data-disp')||'');
  if(!id){ say('مش قادر أحدد الأصل'); return }
  window.__disposeAssetById(id);
 },true);
 window.__screenWatch=function(){
  try{
   var s=document.getElementById('screen');
   if(!s||s.hidden)return;
   var txt=String(s.textContent||'').replace(/\s+/g,' ').trim();
   /* v1053: الحارس بيقيس — مش بيخمّن. completed>0 => ميتكلمش. started==0 => ما بدأتش. */
   var _st1053=Number(window.__rpcStarted||0), _dn1053=Number(window.__rpcDone||0);
   if(_dn1053>0)return;
   if(_st1053===0){
    [].slice.call(s.querySelectorAll('*')).forEach(function(n){
     if(n.children.length)return;
     if(String(n.textContent||'').indexOf('بيتم التحميل')<0)return;
     n.style.color='#991b1b';
     n.textContent='الشاشة ما بدأتش التحميل — مفيش أى نداء اتبعت. اضغط «تحديث»، ولو ما اتغيّرش ده خلل فى الشاشة نفسها.';
    });
    return;
   }
   if(/بيتم التحميل/.test(txt)){
    [].slice.call(s.querySelectorAll('*')).forEach(function(n){
     if(n.children.length)return;
     if(String(n.textContent||'').indexOf('بيتم التحميل')<0)return;
     n.style.color='#991b1b';
     n.textContent='تعذّر التحميل — النداء ما رجعش في الوقت المتوقع. اضغط «تحديث» أو جرّب تاني.';
    });
    return;
   }
   if(txt.length<2){
    s.innerHTML='<div class="card sec" style="border-color:#fecaca;color:#991b1b;padding:16px;line-height:1.9">'
     +'<b>الشاشة ما عرضتش حاجة.</b><br>مفيش نص ولا أزرار — ده مش «مفيش بيانات»، ده خلل في التحميل.'
     +'<div style="margin-top:10px"><button class="b p" type="button" onclick="location.reload()">إعادة تحميل الصفحة</button></div></div>';
   }
  }catch(e){}
 };
 window.__disposeAssetById=function(id){
  if(!id){ say('اختار أصل من الجدول الأول'); return }
  var d=window.__askSync('dispose2-date','تاريخ الشطب (YYYY-MM-DD):',window.__todayLocal(),function(){window.__disposeAssetById(id)});
  if(d===undefined||d===null)return;
  var p=window.__askSync('dispose2-proceeds','المتحصلات من الشطب (رقم أو صفر):','0',function(){window.__disposeAssetById(id)},{required:false});
  if(p===undefined||p===null)return;
  var rs=window.__askSync('dispose2-reason','سبب الشطب:','',function(){window.__disposeAssetById(id)});
  if(rs===undefined||rs===null)return;
  var dv=String(d||'').trim();
  var m=dv.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if(m)dv=m[3]+'-'+String(m[2]).padStart(2,'0')+'-'+String(m[1]).padStart(2,'0');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(dv)){ say('تاريخ الشطب غير صحيح'); return }
  SB.rpc('rpc_asset_dispose',{p_asset_id:String(id),p_disposal_date:dv,p_proceeds:Number(String(p||'0').trim()||0),p_reason:String(rs||'').trim()||null,p_treasury_account:'الخزينة'}).then(function(res){
   var o=(res&&(res.data||res))||{};
   if(o&&o.ok===false){ say('القاعدة رفضت: '+String(o.message||o.error||'مرفوض')); return }
   say('اتشطب الأصل'); try{openRoute('assets')}catch(e){}
  }).catch(function(e){ say('مقدرناش نشطب: '+((e&&(e.message||e.details))||'')) });
 };
})();


;
(function(){function sweep(){try{var n=document.querySelectorAll('[data-act="na"]');for(var i=0;i<n.length;i++){n[i].remove()}}catch(e){try{window.__swallow&&window.__swallow('L7084',e)}catch(_){}}}
try{new MutationObserver(sweep).observe(document.documentElement,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L7085',e)}catch(_){}}
[300,900,1800,3000,5000].forEach(function(t){setTimeout(sweep,t)});})();
;

/* v172، ربط شاشات الصفحات (مراكز التكلفة · منصة الورش · ربط المتجر) بالـRPC. */
(function(){
  var NA='لم يُسجَّل';
  function pick(r,ks){for(var i=0;i<ks.length;i++){var v=r?r[ks[i]]:null;if(v!==null&&v!==undefined&&String(v).trim()!=='')return v}return null}
  function esc(v){return v==null?NA:String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
  var SPEC={
    'cost-centers':{rpc:'rpc_cost_centers_list',args:function(){return {p_search:null,p_page:1,p_size:200}},title:'مراكز التكلفة',
      cols:['المعرف','الاسم','المدير','الحالة'],
      map:function(r){return [pick(r,['code','costCenterCode','cost_center_code','id']),pick(r,['name','costCenterName','cost_center_name','nameAr']),pick(r,['managerName','manager_name','manager']),pick(r,['status','active'])]}},
    'workshop':{rpc:'rpc_work_orders_list',args:function(){return {p_status:null,p_from:null,p_to:null,p_page:1,p_size:200}},title:'أوامر التشغيل',
      cols:['رقم الأمر','الصنف','الكمية','الحالة','التاريخ'],
      map:function(r){return [pick(r,['orderNo','order_no','number','code']),pick(r,['productName','product_name','itemName','item_name']),pick(r,['qty','quantity','plannedQty','planned_qty']),pick(r,['status','docStatus','doc_status']),pick(r,['orderDate','order_date','createdAt','created_at'])]}},
    'eo-store':{rpc:'rpc_eo_links_list',args:function(){return {p_search:null,p_page:1,p_size:200}},title:'المتاجر المربوطة',
      cols:['المتجر','الرابط','الحالة','آخر مزامنة'],
      map:function(r){return [pick(r,['storeName','store_name','name','shopName']),pick(r,['storeUrl','store_url','url','domain']),pick(r,['status','active']),pick(r,['lastSyncAt','last_sync_at','syncedAt','updatedAt'])]}}
  };
  function render(key){
    var sp=SPEC[key];if(!sp)return;
    var scr=document.getElementById('screen');if(!scr)return;
    var host=scr.querySelector('[data-rpc-list="'+key+'"]');
    if(!host){
      host=document.createElement('div');
      host.setAttribute('data-rpc-list',key);
      host.style.margin='0 0 16px';
      host.innerHTML='<div class="card sec"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px"><b>'+sp.title+'</b><span class="mut" data-rpc-count="'+key+'">جاري التحميل…</span></div><div class="tw"><table style="width:100%"><thead><tr>'+sp.cols.map(function(c){return '<th>'+c+'</th>'}).join('')+'</tr></thead><tbody data-rpc-body="'+key+'"></tbody></table></div></div>';
      scr.insertBefore(host,scr.firstChild);
    }
    var tb=host.querySelector('[data-rpc-body]'), cnt=host.querySelector('[data-rpc-count]');
    if(!window.SB||typeof SB.rpc!=='function'){if(cnt)cnt.textContent='لم يُسجَّل';return}
    SB.rpc(sp.rpc,sp.args()).then(function(res){
      var rows=Array.isArray(res)?res:((res&&(res.rows||res.data||res.items||res.serials||res.links))||[]);
      if(cnt)cnt.textContent=rows.length+' سجل';
      if(!rows.length){tb.innerHTML='<tr><td colspan="'+sp.cols.length+'" style="text-align:center;padding:16px">لا توجد سجلات</td></tr>';return}
      tb.innerHTML=rows.map(function(r){
        return '<tr>'+sp.map(r).map(function(v,i){return '<td'+(i===0?' class="k"':'')+'>'+esc(v)+'</td>'}).join('')+'</tr>';
      }).join('');
    }).catch(function(){
      if(cnt)cnt.textContent='تعذّر التحميل';
      tb.innerHTML='<tr><td colspan="'+sp.cols.length+'" style="text-align:center;padding:16px">تعذّر تحميل البيانات</td></tr>';
    });
  }
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__pages172){
    window.openRoute=function(r){var ret=_o.apply(this,arguments);if(SPEC[r])setTimeout(function(){try{if(window.__v884route&&String(window.__v884route)!==String(r)){try{console.warn('[v887] رسم متأخر اتلغى (SPEC):',r)}catch(e){} return;} render(r)}catch(e){try{window.__swallow&&window.__swallow('L7132',e)}catch(_){}}},200);return ret};
    window.openRoute.__pages172=1;
  }
  window.__pagesList=render;
})();

;
document.addEventListener("click",function(e){var b=(e.target&&e.target.closest)?e.target.closest("[data-goto]"):null;if(!b)return;var r=b.getAttribute("data-goto");if(!r)return;e.preventDefault();e.stopPropagation();try{window.openRoute(r)}catch(_){try{window.__swallow&&window.__swallow('L7138',_)}catch(_){}}},true);
;

/* v186: لوحة «منجز»، بحث بأسماء الشاشات مع القسم، وتصفح بالأقسام. مفيش رد وهمى. */
(function(){
 var MAP=[['العملاء','customers','المبيعات'],['فواتير المبيعات','invoices','المبيعات'],['عروض الأسعار','quotations','المبيعات'],['أوامر البيع','orders','المبيعات'],['إذونات التسليم','delivery-notes','المبيعات'],['إشعارات دائنة','credit-notes','المبيعات'],['فاتورة نقدية','cash-invoice','المبيعات'],['فرق المبيعات','sales-teams','المبيعات'],['مصروفات المناديب','rep-expenses','المبيعات'],['إعدادات المبيعات','settings','المبيعات'],
 ['الموردون','suppliers','المشتريات'],['أوامر الشراء','purchase-orders','المشتريات'],['إذونات الاستلام','receipts','المشتريات'],['فواتير المشتريات','purchase-invoices','المشتريات'],['إشعارات مدينة','debit-notes','المشتريات'],['مصروفات نقدية','cash-expense','المشتريات'],
 ['الأصناف','items','المخزون'],['رصيد افتتاحي للمخزون','opening-inventory','المخزون'],['المستودعات','warehouses','المخزون'],['الجرد','stock-count','المخزون'],['طلبات المواد','material-request-new','المخزون'],
 ['شاشة البيع','pos-screen','نقاط البيع'],['فتح نقطة البيع','pos-opening','نقاط البيع'],['إقفال نقطة البيع','pos-closing','نقاط البيع'],['إعدادات نقاط البيع','pos-config','نقاط البيع'],['مرتجع نقطة البيع','pos-return','نقاط البيع'],
 ['الفروع','branches','بيانات رئيسية'],['قنوات البيع','sales-channels','بيانات رئيسية'],['مكونات الرواتب','salary-components','بيانات رئيسية'],['هياكل الرواتب','salary-structures','بيانات رئيسية'],['إعدادات الفاتورة','doc-design','الإعدادات'],['تصميم الفاتورة','doc-design','الإعدادات'],
 ['أرصدة أول المدة','opening-balances','المالية'],['سندات القبض والصرف','payment-new','المالية'],['الحسابات البنكية والخزائن','bank-accounts','المالية'],['المستفيدون','beneficiaries','المالية'],['أوامر الدفع','payment-orders','المالية'],['التسوية البنكية','bank-recon','المالية'],['تسوية المدفوعات','payment-recon','المالية'],
 ['حقوق الملكية وتوزيع الأرباح','equity-dist','المالية'],['قيود اليومية','journal-entries','المحاسبة'],['شجرة الحسابات','chart-of-accounts','المحاسبة'],['مراكز التكلفة','cost-centers','المحاسبة'],['إعدادات الحسابات','acc-settings','المحاسبة'],['ميزان المراجعة','report-trial-balance','التقارير'],['الميزانية العمومية','report-balance-sheet','التقارير'],['قائمة الدخل','report-income','التقارير'],['سجل المبيعات','report-sales','التقارير'],['التقارير','reports','التقارير'],['مواعيد العمل','hr-work-schedules','الموارد البشرية'],['تعيين المناوبات','hr-shift-assignments','الموارد البشرية'],['العطلات الرسمية','hr-holidays','الموارد البشرية'],['مكافأة نهاية الخدمة','hr-gratuity-slabs','الموارد البشرية'],['قوائم العملاء','crm-lookups','إدارة العملاء'],['قطاعات العملاء','crm-sectors','إدارة العملاء'],['مصادر العملاء','crm-lead-sources','إدارة العملاء'],['أسباب الخسارة','crm-lost-reasons','إدارة العملاء'],['مراحل الحسابات','crm-account-stages','إدارة العملاء'],['مراحل الفرص','crm-opp-stages','إدارة العملاء'],['مراحل الحساب','crm-lookups','إدارة العملاء'],['مصادر العملاء المحتملين','crm-lookups','إدارة العملاء'],['أسباب الخسارة','crm-lookups','إدارة العملاء'],['القطاعات','crm-lookups','إدارة العملاء'],['مسارات الموافقات','approval-workflows','الموافقات'],['معايير الجودة','qm-parameters','الجودة'],['عدم المطابقة','qm-non-conformances','الجودة'],['إجراءات الجودة','qm-actions','الجودة'],['تعيينات الرواتب','salary-assignments','الموارد البشرية'],['إنشاء عهدة موظف','employee-custodies','الموارد البشرية'],['سطور هياكل الرواتب','salary-structure-lines','الموارد البشرية'],['الفترات المحاسبية','accounting-periods','المحاسبة']];
/* v1487: فهرس البحث بيتسجل فى المصدر الواحد عشان مفيش خريطة مستقلة */
try{(function(a){for(var i=0;i<a.length;i++){var r=a[i];if(r&&r[0]&&r[1]&&!(r[0] in window.ROUTES_ONE))window.ROUTES_ONE[r[0]]=r[1]}})(MAP)}catch(e){try{window.__swallow&&window.__swallow('L1487map',e)}catch(_){}}
 var ALIAS={receipts:'استيراد استلام',quotations:'عرض سعر عروض',orders:'أمر بيع اوامر بيع',invoices:'فاتورة فواتير مبيعات',customers:'عميل عملاء',suppliers:'مورد موردين',items:'صنف اصناف',warehouses:'مخزن مستودع',journal_entries:'قيد قيود',payments:'سند سندات',beneficiaries:'مستفيد',payment_orders:'امر دفع',delivery_notes:'اذن تسليم',credit_notes:'اشعار دائن',debit_notes:'اشعار مدين',pos_screen:'كاشير نقطة بيع',reports:'تقرير تقارير',branches:'فرع فروع',sales_channels:'قناة قنوات بيع',salary_components:'مكون راتب رواتب',salary_structures:'هيكل هياكل رواتب'};
 var QUICK=[['invoices','فاتورة مبيعات'],['customers/new','عميل جديد'],['suppliers/new','مورد جديد'],['payment-new','سند دفع'],['pos-screen','شاشة البيع'],['journal-new','قيد يومية جديد'],['purchase-orders/new','أمر شراء جديد'],['reports','التقارير']];
 var box=null;
 function close(){var h=document.getElementById('__mjhost');if(h&&h.parentNode)h.parentNode.removeChild(h);box=null}
 function go(r){close();try{window.openRoute(r)}catch(e){try{window.__swallow&&window.__swallow('L7153',e)}catch(_){}}}
 function esc(x){return String(x).replace(/</g,'&lt;').replace(/"/g,'&quot;')}
 function rows(list){
  return list.map(function(x){return '<button data-mjg="'+x[1]+'" style="display:flex;justify-content:space-between;gap:10px;width:100%;text-align:right;padding:8px 14px;background:none;border:0;cursor:pointer;font:inherit"><span>'+esc(x[0])+'</span><small style="opacity:.55;white-space:nowrap">'+esc(x[2])+'</small></button>'}).join('');
 }
 function render(q){
  var qq=(q||'').trim();
  var hits=qq?MAP.filter(function(x){return String(x[0]||'').indexOf(qq)>=0||String(x[2]||'').indexOf(qq)>=0||String(ALIAS[x[1].replace(/-/g,'_')]||'').indexOf(qq)>=0}):[];
  var h='<div class="card" style="width:min(580px,94vw);padding:0;overflow:hidden">'
   +'<div style="display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #e5e9f2">'
   +'<input id="__mjq" class="ctl" placeholder="اكتب اسم شاشة…" style="flex:1" value="'+esc(qq)+'">'
   +'<button class="b" data-mjx="1">إغلاق</button></div>';
  if(!qq){
   h+='<div style="padding:10px 14px 4px;font-size:11.5px;opacity:.65">أوامر سريعة</div><div style="display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px">'+QUICK.map(function(x){return '<button class="b" data-mjg="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
   var secs={};MAP.forEach(function(x){(secs[x[2]]=secs[x[2]]||[]).push(x)});
   Object.keys(secs).forEach(function(k){
    h+='<div style="padding:8px 14px 2px;font-size:11.5px;opacity:.65">'+esc(k)+'</div><div style="display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 8px">'+secs[k].map(function(x){return '<button class="b" data-mjg="'+x[1]+'">'+esc(x[0])+'</button>'}).join('')+'</div>';
   });
  } else {
   h+='<div style="max-height:48vh;overflow:auto;padding:6px 0">';
   if(hits.length){h+=rows(hits); if(hits.length>60)h+='<div style="padding:8px 14px;font-size:11.5px;opacity:.65">بتشوف أول ٦٠ من '+hits.length+'، اكتب حاجة تخصّها.</div>'}
   else h+='<div style="padding:14px;font-size:12.5px">مش فاهم «'+esc(qq)+'». جرّب اسم شاشة زى: فواتير المبيعات · العملاء · شاشة البيع · قيود اليومية.</div>';
   h+='</div>';
  }
  h+='</div>';
  var host=document.getElementById('__mjhost');
  if(!host){host=document.createElement('div');host.id='__mjhost';document.body.appendChild(host)}
  host.innerHTML='<div style="position:fixed;inset:0;background:rgba(15,23,42,.35);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding-top:9vh" data-mjback="1">'+h+'</div>';
  box=host;
  var inp=host.querySelector('#__mjq');
  if(inp){inp.focus();inp.addEventListener('input',function(){var v=inp.value;render(v);var ni=document.getElementById('__mjq');if(ni){ni.focus();try{ni.setSelectionRange(v.length,v.length)}catch(e){console.warn('[v657] caret',e)}}})}
  host.addEventListener('click',function(e){
   var g=e.target.closest?e.target.closest('[data-mjg]'):null;
   if(g){e.preventDefault();e.stopPropagation();go(g.getAttribute('data-mjg'));return}
   if(e.target.closest&&e.target.closest('[data-mjx]')){e.preventDefault();close();return}
   if(e.target.getAttribute&&e.target.getAttribute('data-mjback'))close();
  },true);
 }
 document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 /* v337: لوحة الأوامر على مربع البحث و ⌘K — مش على زرار «منجز» (كان بيخلط اللوحتين) */
window.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('.field.search'):null;
  if(!b)return;e.preventDefault();e.stopImmediatePropagation();
  var _d=document.getElementById('munjizDrawer'); if(_d)_d.remove();
  render('');
 },true);
window.addEventListener('keydown',function(e){
  if((e.metaKey||e.ctrlKey)&&(e.key==='k'||e.key==='K')){e.preventDefault();e.stopImmediatePropagation();
   var _d2=document.getElementById('munjizDrawer'); if(_d2)_d2.remove();
   render('');}
 },true);
})();

;

/* v185: مسارات الأقسام اللى مالهاش شاشة (sales/treasuries/stock/quotes)، تتوجّه لشاشة موجودة أو تفضل مكانها بتوست صادق، مش صفحة «شاشة غير مبنية». */
(function(){
 var MAP={sales:'invoices',treasuries:'bank-accounts',stock:'items'};
 var _o=window.openRoute;
 if(typeof _o!=='function')return;
 window.openRoute=function(r){
   if(MAP[r]){try{return _o.call(this,MAP[r])}catch(e){return}}
   if(r==='quotes'){try{return _o.call(this,'quotations')}catch(e){return}}
   return _o.apply(this,arguments);
 };
})();

;

/* v186: توصيل عناصر القائمة الفرعية بشاشاتها الحقيقية (كلها متجرّبة بالدوس)، وشيل data-todo من الإجراءات السريعة الشغالة. */
(function(){
 /* v1487: NAV والـcapture handler اللى كان بيتخطى select() وROUTES2 اتشالوا — مسار نقر واحد بس. */
 var QK={'فاتورة جديدة':'invoices','عرض سعر':'quotations','سند':'payment-new','أمر شراء':'purchase-orders','العملاء':'customers'};
 document.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('.quick'):null;if(!b)return;
  var t=(b.querySelector('b')||b).textContent.replace(/\s+/g,' ').trim();
  for(var k in QK){if(t.indexOf(k)>=0){b.removeAttribute('data-todo');e.preventDefault();e.stopPropagation();try{window.openRoute(QK[k])}catch(_){try{window.__swallow&&window.__swallow('L7233',_)}catch(_){}}return}}
 },true);
})();

;

/* v187: data-todo يتشال من الإجراءات السريعة من أول تحميل، الحاجة اللى شكلها معطلة بتعلّم المستخدم إن البرنامج بيكدب */
(function(){
 var QK=['فاتورة جديدة','عرض سعر','سند','أمر شراء','العملاء'];
 function strip(){try{document.querySelectorAll('.quick[data-todo]').forEach(function(b){var t=(b.querySelector('b')||b).textContent.replace(/\s+/g,' ').trim();for(var i=0;i<QK.length;i++){if(t.indexOf(QK[i])>=0){b.removeAttribute('data-todo');return}}})}catch(_){try{window.__swallow&&window.__swallow('L7240',_)}catch(_){}}}
 try{new MutationObserver(strip).observe(document.body,{childList:true,subtree:true})}catch(_){try{window.__swallow&&window.__swallow('L7241',_)}catch(_){}}
 strip();setTimeout(strip,300);setTimeout(strip,1200);setTimeout(strip,2500);
})();

;

/* v189: قايمة الخزائن فى فورم فتح الوردية، من نفس الـRPC اللى الشاشة بتستخدمه، والافتراضى من إعداد pos_default_treasury_id */
(function(){
 function fill(){
  var s=document.getElementById('posTrea');
  if(!s||s.getAttribute('data-filled')==='1')return;
  s.setAttribute('data-filled','1');
  (async function(){
   var rows=[];
   try{var r=await SB.rpc('rpc_treasury_accounts_list',{p_include_inactive:false});rows=(Array.isArray(r)?r:(r&&r.rows)||[])}catch(e){try{window.__swallow&&window.__swallow('L7253',e)}catch(_){}}
   if(!rows.length){try{var r2=await SB.rpc('rpc_cash_accounts',{p_search:null,p_page:1,p_size:200});rows=(Array.isArray(r2)?r2:(r2&&r2.rows)||[])}catch(e){try{window.__swallow&&window.__swallow('L7254',e)}catch(_){}}}
   var def=null;
   try{var st=await window.__settingValue('pos_default_treasury_id').then(function(v){return v?[{value:v}]:[]});def=(st&&st[0])?st[0].value:null}catch(e){try{window.__swallow&&window.__swallow('L7256',e)}catch(_){}}
   var keep=s.value;
   s.innerHTML='<option value="">اختر الخزينة...</option>'+rows.map(function(x){return '<option value="'+String(x.id||'')+'">'+String(x.name||x.accountNumber||x.code||'')+(x.active===false?' (موقوف)':'')+'</option>'}).join('');
   var want=keep||def;
   if(want&&rows.some(function(x){return String(x.id)===String(want)}))s.value=String(want);
   s.dispatchEvent(new Event('change',{bubbles:true}));
   var tsel=document.getElementById('posTerm');
   if(tsel&&tsel.getAttribute('data-filled')!=='1'){
    tsel.setAttribute('data-filled','1');
    try{
     var tr=await SB.rpc('rpc_pos_terminals_list',{});tr=(Array.isArray(tr)?tr:(tr&&(tr.rows||tr.terminals))||[]);
     tsel.innerHTML='<option value="">اختر ملف نقطة البيع...</option>'+tr.map(function(t){
      var nm=String(t.name||t.code||'').trim()||'ملف بدون اسم';
      return '<option value="'+esc(String(t.id||''))+'">'+esc(nm)+(t.warehouseName?(' · '+esc(t.warehouseName)):'')+'</option>';
     }).join('');
    }catch(e){try{window.__swallow&&window.__swallow('L7271',e)}catch(_){}}
   }
   var csel=document.getElementById('posCashier');
   if(csel&&csel.getAttribute('data-filled')!=='1'){
    csel.setAttribute('data-filled','1');
    try{
     var us=await SB.rpc('rpc_users_list',{});us=(Array.isArray(us)?us:(us&&(us.users||us.rows))||[]);
     csel.innerHTML='<option value="">اختر أمين الصندوق...</option>'+us.map(function(u){
      var nm=String(u.full_name||u.name||u.username||u.email||'').trim()||'مستخدم غير مسمّى';
      return '<option value="'+esc(String(u.id||''))+'">'+esc(nm)+'</option>';
     }).join('');
    }catch(e){try{window.__swallow&&window.__swallow('L7282',e)}catch(_){}}
   }
  })();
 }
 try{new MutationObserver(fill).observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L7286',e)}catch(_){}}
 setTimeout(fill,400);setTimeout(fill,1200);setTimeout(fill,2500);
})();

;

/* v190: خطوة تالية للحالات الفاضية اللى كانت من غير زرار */
(function(){
 var CTA={'credit-notes':'إشعار دائن جديد','debit-notes':'إشعار مدين جديد','cost-centers':'مركز تكلفة جديد','pos-invoices':'فاتورة نقاط بيع جديدة','payment-new':'سند جديد'};
 function addCta(){
  try{
   var r=(typeof ROUTE!=='undefined'?ROUTE:'');
   var lbl=CTA[r]; if(!lbl)return;
   var s=document.getElementById('screen'); if(!s)return;
   if(s.querySelector('[data-emptycta]'))return;
   if(s.querySelectorAll('table tbody tr').length>0)return;
   var em=s.querySelector('.empty2')||s.querySelector('.empty');
   if(!em)return;
   /* v1663: الزرار كان بيظهر مرتين — واحد في الهيدر وواحد في الحالة الفاضية.
      لما الحالة الفاضية بتعرض الزرار، بنخفي زرار الهيدر. */
   try{
    var hdr=s.querySelectorAll('.phead [data-act="add"],.phead button.p,.phead [data-goto],.phead .acts button');
    for(var hi=0;hi<hdr.length;hi++){
     var ht=String(hdr[hi].textContent||'').trim();
     if(ht&&(ht.indexOf(lbl)>=0||lbl.indexOf(ht)>=0)){ hdr[hi].style.display='none'; hdr[hi].setAttribute('data-v1663hid','1') }
    }
   }catch(e){}
   var b=document.createElement('button');
   b.className='b p'; b.setAttribute('data-emptycta','1'); b.textContent=lbl;
   b.style.cssText='margin-top:12px';
   b.addEventListener('click',function(ev){
    ev.preventDefault();
    var add=s.querySelector('.phead [data-act="add"],.phead button.p,.phead [data-goto]');
    if(add){add.click();return}
    if(r==='credit-notes'){try{openRoute('credit-note-new');return}catch(e0){}}
    try{toast('الإنشاء مش متاح على الشاشة دي لسه')}catch(e){try{window.__swallow&&window.__swallow('L7309',e)}catch(_){}}
   });
   em.appendChild(b);
  }catch(e){try{window.__swallow&&window.__swallow('L7312',e)}catch(_){}}
 }
 try{new MutationObserver(addCta).observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L7314',e)}catch(_){}}
 setTimeout(addCta,600);setTimeout(addCta,1500);setTimeout(addCta,2600);
})();

;

/* v191: كروت الإحصاء، رقم محسوب أو مفيش كارت. مفيش «غير متاح» فوق جدول فاضى */
(function(){
 function fix(){
  try{
   var s=document.getElementById('screen'); if(!s)return;
   var r=(typeof ROUTE!=='undefined'?ROUTE:'');
   var conn=false; try{conn=!!(window.__CONNECTED&&window.__CONNECTED.has(r))}catch(e){try{window.__swallow&&window.__swallow('L7324',e)}catch(_){}}
   var rows=s.querySelectorAll('table tbody tr').length;
   [].slice.call(s.querySelectorAll('.card.stat')).forEach(function(c){
    var b=c.querySelector('b'); if(!b)return;
    var v=(b.textContent||'').trim();
    if(v!=='لم يُسجَّل'&&v!=='لم يُسجَّل')return;
    if(conn&&rows===0){b.textContent='0';return}
    c.remove();
   });
   /* v767: لو الكروت اتشالت كلها ما ينفعش الشاشة تفضل فاضية — لازم تقول مفيش بيانات */
   [].slice.call(s.querySelectorAll('.stats')).forEach(function(box){
    if(!box)return;
    /* v971: ممنوع نقول «مفيش بيانات» والجدول فيه صفوف */
    var _rws=0; try{ _rws=s.querySelectorAll('table tbody tr').length }catch(_e2){}
    if(_rws>0){ try{ var _nd0=box.querySelector('[data-nodata]'); if(_nd0)_nd0.remove() }catch(_e3){} return; }
    if(box.querySelector('.card.stat'))return;
    if(box.querySelector('[data-nodata]'))return;
    try{
     var _st=(s.textContent||'');
     if(/تعذّر|تعذر|مش قادر|فشل التحميل|مفيش اتصال/.test(_st))return;
    }catch(_e){}
    var note=document.createElement('div');
    note.setAttribute('data-nodata','1');
    note.setAttribute('style','padding:8px 2px;font-size:12.5px;color:#9a3412');
    try{ note.innerHTML=(window.__emptyState?window.__emptyState('filter'):'مفيش بيانات للفترة') }catch(_){ note.textContent='مفيش بيانات للفترة' }
    box.appendChild(note);
   });
  }catch(e){try{window.__swallow&&window.__swallow('L7343',e)}catch(_){}}
 }
 try{new MutationObserver(fix).observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L7345',e)}catch(_){}}
 setTimeout(fix,700);setTimeout(fix,1600);setTimeout(fix,2800);
})();

;

/* v192: «فرق المبيعات»، الصفوف من rpc_sales_teams_list، وحالة فاضية حقيقية بزرار «فريق جديد» */
(function(){
var NA = 'لم يُسجَّل';
var PENCIL = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" /></svg>';
function pick(r, ks){ for (var i = 0; i < ks.length; i++){ var v = r ? r[ks[i]] : null; if (v !== null && v !== undefined && String(v).trim() !== '') return v; } return null; }
function esc(v){ return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function teamsBody(tb, rows){
if (!rows.length){
tb.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:24px"><div class="empty2"><span class="chip"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /></svg></span><b>مفيش فرق مبيعات لسه</b>الفريق بيجمع المناديب، ولكل فريق قائد. ابدأ بفريق واحد وحدّد قائده.<div style="margin-top:14px"><button class="b p" data-modal="team">فريق جديد</button></div></div></td></tr>';
return;
}
tb.innerHTML = rows.map(function(r){
var name = pick(r, ['name']) || NA;
var leader = pick(r, ['leader_name']);
var members = pick(r, ['reps_count']);
var target = r ? r.target_amount : null;
var targetTxt = (target == null || target === '' || !isFinite(Number(target))) ? NA : ('<bdi dir="ltr">' + Number(target).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdi>');
return '<tr><td class="k">' + esc(name) + '</td>' +
'<td' + (leader ? '' : ' class="mut"') + '>' + (leader ? esc(leader) : 'لا يوجد قائد') + '</td>' +
'<td>' + (members == null ? NA : esc(members)) + '</td>' +
'<td>' + targetTxt + '</td>' +
'<td><button class="b " data-modal="team">' + PENCIL + 'تعديل</button></td></tr>';
}).join('');
}
function fillTeams(){
var tb = document.querySelector('#screen table tbody');
if (!tb || tb.getAttribute('data-teams') === '1') return;
if (typeof SB === 'undefined' || !SB || typeof SB.rpc !== 'function') return;
tb.setAttribute('data-teams', '1');
tb.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:18px">جاري التحميل…</td></tr>';
SB.rpc('rpc_sales_teams_list', { p_search: null, p_include_inactive: true, p_page: 1, p_size: 50 }).then(function(res){
var rows = window.__rowsOf(res);
teamsBody(tb, rows);
}).catch(function(){
tb.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:18px">تعذّر تحميل فرق المبيعات</td></tr>';
});
}
var _o = window.openRoute;
if (typeof _o === 'function' && !_o.__teams192){
window.openRoute = function(r){ var ret = _o.apply(this, arguments); if (r === 'sales-teams') setTimeout(function(){ try { fillTeams(); } catch(e){try{window.__swallow&&window.__swallow('L7389',e)}catch(_){}} }, 120); return ret; };
window.openRoute.__teams192 = 1;
}
if (typeof ROUTE !== 'undefined' && ROUTE === 'sales-teams') setTimeout(function(){ try { fillTeams(); } catch(e){try{window.__swallow&&window.__swallow('L7392',e)}catch(_){}} }, 300);
})();

;

/* v193: «عميل جديد» على rpc_add_customer + «مجموعة أصناف جديدة» + رجوع القوائم بعد الحفظ */
(function(){
function boxOf(re){
var bs=[].slice.call(document.querySelectorAll('#screen .field2'));
for(var i=0;i<bs.length;i++){var l=bs[i].querySelector('label');if(l&&re.test((l.textContent||'').trim()))return bs[i];}
return null;
}
function valOf(re){var b=boxOf(re);if(!b)return '';var el=b.querySelector('input,select,textarea');return el?String(el.value||'').trim():'';}
function toastMsg(t){try{toast(t)}catch(e){try{window.__swallow&&window.__swallow('L7404',e)}catch(_){}}}
function bannerMsg(t,k){try{banner(t,k)}catch(e){try{window.__swallow&&window.__swallow('L7405',e)}catch(_){}}}
function stale(k){try{if(window.__LST&&window.__LST[k])window.__LST[k].done=false;}catch(e){try{window.__swallow&&window.__swallow('L7406',e)}catch(_){}}}

/* ---------- ١) عميل جديد ---------- */
var CBUSY=false;
function saveCustomer(b){
if(CBUSY)return;
var company=valOf(/^اسم الشركة/);
/* v1186: الاسم الأول والعائلة اتشالوا من الفورم — customers ملهاش أعمدة ليهم،
   والقاعدة بتاخد p_name واحد. الاسم بقى من «اسم الشركة» بس. */
var _fn=valOf(/^الاسم الأول/),_ln=valOf(/^اسم العائلة/);
var name=(company||'').trim()||[_fn,_ln].filter(Boolean).join(' ').trim();
var emailEl=document.querySelector('#screen input[type="email"]');
var email=emailEl?String(emailEl.value||'').trim():'';
var gEl=document.getElementById('custGroup'), tEl=document.getElementById('custTerr');
var gid=gEl?String(gEl.value||''):'', tid=tEl?String(tEl.value||''):'';
var phone=valOf(/^رقم الموبايل/);
/* v1457: التحقق هنا جوه الحفظ — مش على الضغطة. حاجز الضغطة القديم كان بيتجاوز لأن مستمع الحفظ
   مسجّل قبله، فسجل اتعمل بموبايل «123». الرسالة تحت الحقل، والحفظ بيقف. */
if(!name){ try{ window.__v1457err(/^اسم الشركة|^الاسم الأول/,'اسم العميل مطلوب') }catch(e){ toastMsg('اسم العميل مطلوب') } return; }
if(!phone){ try{ window.__v1457err(/^رقم الموبايل/,'رقم الموبايل مطلوب') }catch(e){ toastMsg('رقم الموبايل مطلوب') } return; }
if(!(window.__v1457phoneOk&&window.__v1457phoneOk(phone))){
 try{ window.__v1457err(/^رقم الموبايل/,'رقم غير صحيح — 11 رقم ويبدأ بـ01 (أو +20 وبعدها 10 أرقام)') }catch(e){ toastMsg('رقم الموبايل غير صحيح') }
 return;
}
var addr=[valOf(/^العنوان/),valOf(/^المدينة/)].filter(Boolean).join('، ');
CBUSY=true;if(b)b.disabled=true;
SB.rpc('rpc_add_customer',{p_name:name,p_phone:phone,p_address:addr||null,p_credit_limit:null,p_price_list_id:null,
 p_email:email||null,p_group_id:gid||null,p_territory_id:tid||null})
.then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_add_customer')}catch(_){}return}
CBUSY=false;if(b)b.disabled=false;
stale('customers');
/* v1462: توست النجاح اتشال من هنا — كارت النجاح على القايمة هو الإشارة الوحيدة (التوست كان بيطلع فاضى). */
/* v1203: الحفظ كان بيسكت — المستخدم بس بيلاحظ إنه رجع للقايمة. بنقول الكود والاسم
   وبنكتبهم فى الشاشة كمان، والرجوع للقايمة بعد ما الرسالة تتشاف. */
var _code='';
try{
 if(r&&typeof r==='object'){
  var _row=(Array.isArray(r)?r[0]:((r.rows&&r.rows[0])||(r.data&&r.data[0])||r))||{};
  var _k=['customer_code','code','customer_no','number','ref','reference'];
  for(var _i=0;_i<_k.length;_i++){ var _v=_row[_k[_i]]; if(_v!=null&&String(_v).trim()!==''){_code=String(_v).trim();break} }
  if(!_code&&typeof _row==='string')_code='';
  /* v1456: معرّف العميل الجديد — الصف المتفائل محتاجه عشان زرار «مشاركة كشف» يبان والصف يفتح التعديل */
  try{ var _cid0=(_row&&(_row.id||_row.customer_id||_row.customerId))||''; if(_cid0)window.__custNewId=String(_cid0) }catch(e){}
 }
}catch(e){}
function _paint(code){
 var scr=document.getElementById('screen'); if(!scr)return;
 var old=document.getElementById('custOkCard'); if(old)old.remove();
 var d=document.createElement('div'); d.id='custOkCard'; d.className='card sec';
 d.style.cssText='border:1px solid #bbf7d0;margin-bottom:12px';
 d.innerHTML='<b>العميل اتضاف</b>'+(code?(' · كود العميل: <bdi dir="ltr">'+String(code).replace(/[<>&"]/g,'')+'</bdi>'):'')+
  '<div class="mut" style="font-size:12px;margin-top:4px">'+String(name||'').replace(/[<>&"]/g,'')+' · '+(String(phone||'').replace(/[<>&"]/g,''))+'</div>';
 scr.insertBefore(d, scr.firstChild);
}
function _done(code){
 /* v1462: مفيش توست — الكود بيتحفظ للكارت الأخضر على القايمة */
 window.__custCode=String(code||'');
 _paint(code);
 /* v1305: الحفظ بيظهر بعد دقايق فى القايمة (تأخير قراءة من الـAPI) — بنعرض العميل فورًا فى الجدول
    ونشيله أول ما القايمة الحقيقية تجيبه، وكمان بنعيد التحميل مرتين. */
 window.__custSaveAt=Date.now(); window.__custPager=[]; window.__custNew={name:name,phone:phone};
 function _snap(tag){
  try{
   var pg=document.querySelector('#screen .pager');
   var txt=pg?String(pg.innerText||'').replace(/\s+/g,' ').slice(0,40):'';
   var hasNew=String((document.getElementById('screen')||document.body).innerText||'').indexOf(String(name||''))>=0;
   window.__custPager.push({tag:tag,ms:Date.now()-(window.__custSaveAt||Date.now()),pager:txt,hasNew:hasNew});
  }catch(e){}
 }
 function _optimistic(){
  try{
   var tb=document.querySelector('#screen table tbody'); if(!tb)return;
   var sc=document.getElementById('screen')||document.body;
   var txt=String(sc.innerText||'');
   if(String(name||'')&&txt.indexOf(String(name))>=0)return; /* القايمة جابت العميل خلاص */
   var old=tb.querySelector('tr[data-v1305new]'); if(old)old.remove();
   var tr=document.createElement('tr'); tr.setAttribute('data-v1305new','1');
   /* v1456: العمود الأخير كان فاضى فى الصف المتفائل — بنحط نفس زرار «مشاركة كشف» اللى الراسم بيحطه،
      وخانة الاسم بتاخد data-k بالمعرّف عشان الصف يفتح التعديل من غير ما نستنى إعادة الرسم. */
   var _cid=''; try{ _cid=String(window.__custNewId||'') }catch(e){}
   var _kSpan=_cid?('<span data-k="'+_cid.replace(/"/g,'')+'" style="display:none"></span>'):'';
   var _act=_cid?('<button class="b" type="button" data-share-cust="'+_cid.replace(/"/g,'')+'">مشاركة كشف</button>'):'<span class="mut">—</span>';
   tr.innerHTML='<td>'+_kSpan+'</td><td><b>'+String(name||'').replace(/[<>&"]/g,'')+'</b></td><td>'+(String(phone||'').replace(/[<>&"]/g,'')||'لم يُسجَّل')+'</td><td>لم يُسجَّل</td><td>0.00</td><td>0</td><td>0</td><td>0.00</td><td>0.00</td><td>'+_act+'</td>';
   tb.insertBefore(tr, tb.firstChild);
   /* v1307: العدّاد يكبر مع الصف المتفائل */
   try{
    var pg=document.querySelector('#screen .pager');
    if(pg){
     var m=String(pg.innerText||'').match(/عرض\s*(\d+)[–-](\d+)\s*من\s*(\d+)/);
     if(m){ var a1=Number(m[1]),b1=Number(m[2])+1,c1=Number(m[3])+1;
      pg.innerHTML=String(pg.innerHTML).replace(/\d+[–-]\d+/, a1+'–'+b1).replace(/من\s*\d+/, 'من '+c1);
     }
    }
   }catch(e){}
  }catch(e){}
 }
 function _refetch(tag){
  try{ if(window.__lstReset) window.__lstReset('customers'); }catch(e){}
  try{ if(window.__liveList) window.__liveList('customers',null,1); }catch(e){}
  setTimeout(function(){ _snap(tag); _optimistic(); },600);
 }
 setTimeout(function(){
  try{openRoute(window.__lastRoute||'customers');}catch(e){try{window.__swallow&&window.__swallow('L7424',e)}catch(_){}} /* v1385: الريفريش يفضل على نفس الصفحة */
  /* v1693 (عيب ٩٠): لينك مباشر أو refresh على #pos-screen كان بيسيب لوحة التحكم معروضة
     والراوت في العنوان صح — فالكاشير يعمل refresh في نص الشغل ويلاقي نفسه بره الشاشة.
     هنا بنعيد فتح الراوت اللي في العنوان لو الشاشة لسه مخفية (لوحة التحكم ظاهرة). */
  setTimeout(function(){
   try{
    var _h=String(location.hash||'').replace(/^#\/?/,'');
    if(!_h||_h==='overview'||_h==='dashboard'||_h==='home')return;
    var _sc=document.getElementById('screen');
    if(_sc&&_sc.hidden){ try{ openRoute(_h) }catch(e){} }
   }catch(e){}
  },1200);
  _refetch('nav');
  setTimeout(function(){ _refetch('retry1') },250);
  setTimeout(function(){ _refetch('retry2') },600);
  /* v1309: الصف المتفائل ثابت 6 ثوانى — أى إعادة رسم للجدول بترجّعه لو الاسم لسه مش من السيرفر */
  setTimeout(function(){ _optimistic(); _snap('optimistic'); },400);
  var _ka=setInterval(function(){ try{_optimistic()}catch(e){} },300);
  setTimeout(function(){ try{clearInterval(_ka)}catch(e){} },6000);
 },750);
}
if(_code){ _done(_code) }
else{
 var _t=setTimeout(function(){_done('')},1400);
 try{
  SB.rpc('rpc_customers_list',{p_search:(phone||name||''),p_page:1,p_size:10}).then(function(res){
   var rows=(Array.isArray(res)?res:((res&&(res.rows||res.data))||[]))||[];
   var hit=null;
   for(var i=0;i<rows.length;i++){ var x=rows[i]||{}; if((phone&&String(x.phone||x.mobile||'')===phone)||(name&&String(x.name||'')===name)){hit=x;break} }
   if(!hit&&rows.length)hit=rows[0];
   var c='';
   if(hit){ var ks=['customer_code','code','customer_no','number','ref']; for(var j=0;j<ks.length;j++){ if(hit[ks[j]]!=null&&String(hit[ks[j]]).trim()!==''){c=String(hit[ks[j]]).trim();break} } }
   clearTimeout(_t); _done(c);
  }).catch(function(){ clearTimeout(_t); _done('') });
 }catch(e){ clearTimeout(_t); _done('') }
}
}).catch(function(e){
CBUSY=false;if(b)b.disabled=false;
var m=(e&&e.message)?String(e.message):'خطأ غير معروف';
bannerMsg('الحي رفض العميل: '+m,'err');toastMsg('مش قادر أحفظ العميل: '+m);
console.error('[v193] add_customer',e);
});
}

/* v1186: مجموعات العملاء ومناطق المبيعات من القاعدة مش من قايمة مكتوبة بالإيد */
function _fillSel(sel,rpc,txtEmpty){
  /* v1186: مابنستعملش data-filled — فيه ملىء عام بيعلم كل الـselects بيه،
     فكان بيرجع من غير ما يملأ. علامة خاصة بينا. */
  if(!sel||sel.getAttribute('data-custfill'))return;
  /* v1302: esc محلى — نجاح النداء كان بيرمى خطأ إن esc مش معرّف، فالكومبو يبان كأنه فشل */
  var esc=(window.__esc||function(x){return String(x==null?'':x)});
  var tries=0;
  function go(){
  tries++;
  SB.rpc(rpc,{p_search:null,p_page:1,p_size:200}).then(function(res){
    var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
    sel.setAttribute('data-custfill','1');
    if(!rows.length){ sel.innerHTML='<option value="">'+txtEmpty+'</option>'; return }
    sel.innerHTML='<option value="">اختر</option>'+rows.map(function(x){
      var nm=String(x.name||x.name_ar||x.code||'');
      return '<option value="'+esc(String(x.id||''))+'">'+esc(nm)+'</option>';
    }).join('');
  }).catch(function(err){
    /* v1302: مافيش «مش قادر أجيب القايمة» تانى — بنعيد المحاولة مرة، ولو فشلت بنقول السبب الحقيقى */
    var _m=''; try{ _m=String((err&&(err.message||err.error_description||err.hint||err.details))||err||'').slice(0,140) }catch(e){}
    if(tries<2){ setTimeout(go,700); return }
    try{ sel.removeAttribute('data-custfill') }catch(e){}
    try{
      var o=document.createElement('option'); o.value=''; o.textContent='تعذّر تحميل القائمة — '+(_m||('نداء '+rpc+' فشل'));
      sel.innerHTML=''; sel.appendChild(o);
    }catch(e){}
    try{ if(window.__loadFail) window.__loadFail('fill:'+rpc,'تعذّر تحميل قائمة ('+rpc+'): '+(_m||'خطأ غير معروف'), (sel.closest&&sel.closest('.field2'))||null) }catch(e){}
  });
  }
  go();
}
window.__fillCust=function(){try{fillCustomerLists();window.__fillCustErr=null}catch(e){window.__fillCustErr=String((e&&e.message)||e)}};
function fillCustomerLists(){
  var r=''; try{ r=String(ROUTE) }catch(e){}
  if(r!=='customers/new')return;
  _fillSel(document.getElementById('custGroup'),'rpc_customer_groups_list','مفيش مجموعات — اعملها من الإعدادات');
  _fillSel(document.getElementById('custTerr'),'rpc_territories_list','مفيش مناطق — اعملها من الإعدادات');
}
(function(){
  var _o=window.openRoute;
  if(typeof _o==='function'&&!_o.__cust1186){
    window.openRoute=function(){var ret=_o.apply(this,arguments);setTimeout(fillCustomerLists,120);setTimeout(fillCustomerLists,700);return ret};
    try{_o.__cust1186=1}catch(e){}
  }
  setTimeout(fillCustomerLists,900);
  /* v1186: openRoute الداخلى مش بيعدى على window.openRoute، فبنملأ كمان
     أول ما المستخدم يلمس الفورم، وأول ما الفورم يترسم */
  document.addEventListener('focusin',function(){try{fillCustomerLists()}catch(e){}},true);
  document.addEventListener('click',function(){try{fillCustomerLists()}catch(e){}},true);
  var _t=null;
  try{
   new MutationObserver(function(){
    if(_t)return;
    _t=setTimeout(function(){_t=null;try{fillCustomerLists()}catch(e){}},120);
   }).observe(document.body,{childList:true,subtree:true});
  }catch(e){try{window.__swallow&&window.__swallow('L1186mo',e)}catch(_){}}
})();

/* ---------- ٢) مجموعة أصناف جديدة ---------- */
function groupSelect(){var b=boxOf(/^مجموعة الأصناف/);return b?b.querySelector('select'):null;}
function refreshGroups(selectCode){
return SB.rpc('rpc_item_groups_list',{p_search:null,p_type:'فرعية',p_page:1,p_size:500}).then(function(res){
var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
var sel=groupSelect();if(!sel)return rows;
sel.setAttribute('data-filled','1');
if(!rows.length){sel.innerHTML='<option value="">مفيش مجموعات أصناف لسه، اعمل مجموعة الأول</option>';return rows;}
sel.innerHTML='<option value="">اختر مجموعة الأصناف</option>'+rows.map(function(g){
var code=g.code||g.group_code||'';var nm=g.name||g.group_name||'';
return '<option value="'+esc(String(code))+'">'+esc((code?code+'، ':'')+nm)+'</option>';
}).join('');
if(selectCode){sel.value=String(selectCode);}
return rows;
});
}
function catModal(){
var old=document.getElementById('v193cat');if(old)old.remove();
var w=document.createElement('div');w.id='v193cat';
w.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:9999';
w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;min-width:min(420px,92vw);max-height:86vh;overflow:auto">'+
'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px"><b style="font-size:15px">مجموعة أصناف جديدة</b><button class="b" data-cat-close="1">إغلاق</button></div>'+
'<div class="field2" style="margin-bottom:10px"><label>اسم المجموعة *</label><input class="ctl" id="v193catName" placeholder="مثال: أدوات منزلية"></div>'+
'<div class="field2" style="margin-bottom:10px"><label>النوع *</label><select class="ctl" id="v193catType"><option value="رئيسية">رئيسية</option><option value="فرعية" selected>فرعية</option></select></div>'+
'<div class="field2" style="margin-bottom:10px" id="v193catParentBox"><label>المجموعة الرئيسية *</label><select class="ctl" id="v193catParent"><option value="">جاري التحميل…</option></select></div>'+
'<div class="mut" id="v193catErr" style="color:var(--red);min-height:16px;margin-bottom:8px"></div>'+
'<div style="display:flex;gap:8px;justify-content:flex-start"><button class="b p" id="v193catSave">حفظ المجموعة</button></div></div>';
document.body.appendChild(w);
var err=w.querySelector('#v193catErr');
function syncParent(){
var t=w.querySelector('#v193catType').value;
w.querySelector('#v193catParentBox').style.display=(t==='فرعية')?'':'none';
}
w.querySelector('#v193catType').addEventListener('change',syncParent);
syncParent();
SB.rpc('rpc_item_groups_list',{p_search:null,p_type:'رئيسية',p_page:1,p_size:500}).then(function(res){
var rows=Array.isArray(res)?res:((res&&(res.rows||res.data))||[]);
var sel=w.querySelector('#v193catParent');
if(!rows.length){sel.innerHTML='<option value="">مفيش مجموعات رئيسية، اعمل مجموعة رئيسية الأول</option>';return;}
sel.innerHTML='<option value="">اختر المجموعة الرئيسية</option>'+rows.map(function(g){
var code=g.code||g.group_code||'';var nm=g.name||g.group_name||'';
return '<option value="'+esc(String(code))+'">'+esc((code?code+'، ':'')+nm)+'</option>';
}).join('');
}).catch(function(){w.querySelector('#v193catParent').innerHTML='<option value="">مش قادر أجيب المجموعات الرئيسية</option>';});
w.addEventListener('click',function(e){
if(e.target===w||e.target.closest('[data-cat-close]'))w.remove();
});
w.querySelector('#v193catSave').addEventListener('click',function(){
var btn=this;
var name=(w.querySelector('#v193catName').value||'').trim();
var type=w.querySelector('#v193catType').value;
var parent=w.querySelector('#v193catParent').value;
err.textContent='';
if(!name){err.textContent='اسم المجموعة مطلوب';return;}
if(type==='فرعية'&&!parent){err.textContent='اختار المجموعة الرئيسية';return;}
btn.disabled=true;
SB.rpc('rpc_create_category',{p_name:name,p_type:type,p_parent_code:(type==='فرعية'?parent:null)})
.then(function(res){if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_create_category')}catch(_){}return}
var row=Array.isArray(res)?res[0]:((res&&(res.rows&&res.rows[0]))||res||{});
var code=(row&&(row.code||row.group_code))||null;
btn.disabled=false;
toastMsg('اتعملت مجموعة الأصناف: '+name);
w.remove();
refreshGroups(code).then(function(){toastMsg('المجموعة اتضافت واتاختارت، كمّل بيانات الصنف');}).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}});
}).catch(function(e){
btn.disabled=false;
err.textContent='مش قادر أعمل المجموعة: '+((e&&e.message)?e.message:'خطأ غير معروف');
console.error('[v193] create_category',e);
});
});
}

/* ---------- التقاط الحفظ ---------- */
window.addEventListener('click',function(ev){
var t=ev.target;
if(!t||!t.closest)return;
if(typeof ROUTE==='undefined')return;
if(ROUTE==='customers/new'){
var b=t.closest('#screen button[data-act="save"]');
if(b){ev.preventDefault();ev.stopPropagation();saveCustomer(b);return;}
}
if(ROUTE==='item-new'){
var nb=t.closest('#v193newCat');
if(nb){ev.preventDefault();ev.stopPropagation();catModal();return;}
}
},true);

/* ---------- زرار «مجموعة أصناف جديدة» فى فورم الصنف ---------- */
var _o=window.openRoute;
if(typeof _o==='function'&&!_o.__cat193){
window.openRoute=function(r){
var ret=_o.apply(this,arguments);
if(r==='item-new')setTimeout(function(){
try{
var b=boxOf(/^مجموعة الأصناف/);if(!b||b.querySelector('#v193newCat'))return;
var btn=document.createElement('button');
btn.type='button';btn.id='v193newCat';btn.className='b g';
btn.style.cssText='margin-top:6px';
btn.textContent='+ مجموعة أصناف جديدة';
b.appendChild(btn);
}catch(e){try{window.__swallow&&window.__swallow('L7533',e)}catch(_){}}
},200);
return ret;
};
window.openRoute.__cat193=1;
}
})();

;

/* v195: فاتورة مبيعات بالبنود، rpc_create_invoice (عميل + سطور + إجماليات من رد الدالة) */
(function(){
var NA='لم يُسجَّل';
function tx(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function rowsOf(r){return Array.isArray(r)?r:((r&&(r.rows||r.data||r.items))||[]);}
var UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/* بندرى الـuuid من الصف نفسه من غير ما أخترع اسم بارامتر: أفضل مفتاح فيه variant، بعدها product، بعدها id */
function pickUuid(r){
if(!r)return {key:null,val:null};
var keys=Object.keys(r),cand=[];
keys.forEach(function(k){var v=r[k];if(typeof v==='string'&&UUID.test(v))cand.push(k);});
if(!cand.length)return {key:null,val:null};
var rank=function(k){k=k.toLowerCase();if(k.indexOf('variant')>=0)return 0;if(k.indexOf('product')>=0)return 1;if(k==='id')return 2;return 3;};
cand.sort(function(a,b){return rank(a)-rank(b)});
return {key:cand[0],val:r[cand[0]]};
}
function today(){return window.__todayLocal();}
function plus30(){var d=new Date();d.setDate(d.getDate()+30);var p=function(x){return ('0'+x).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());}
var ITEMS=[],CUSTS=[];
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
function recalc(){
var box=document.getElementById('v195lines');if(!box)return;
var sub=0,disc=0;
[].slice.call(box.querySelectorAll('tr')).forEach(function(tr){
var q=Number((tr.querySelector('[data-f-qty]')||{}).value||0)||0;
var p=Number((tr.querySelector('[data-f-price]')||{}).value||0)||0;
var d=Number((tr.querySelector('[data-f-disc]')||{}).value||0)||0;
var line=q*p-d; if(line<0)line=0;
var cell=tr.querySelector('[data-f-line]'); if(cell)cell.textContent=line.toFixed(2);
sub+=q*p; disc+=d;
});
var s=document.getElementById('v195sub'),dd=document.getElementById('v195disc'),n=document.getElementById('v195net');
if(s)s.textContent=sub.toFixed(2); if(dd)dd.textContent=disc.toFixed(2); if(n)n.textContent=(sub-disc).toFixed(2);
}
function fillItemSelects(){
var box=document.getElementById('v195lines');if(!box)return;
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
return '<option value="'+i+'" data-uid="'+tx(u.val||'')+'" data-ukey="'+tx(u.key||'')+'" data-code="'+tx(code)+'" data-price="'+(pr==null?'':pr)+'" data-avail="'+av+'">'+tx((code?code+'، ':'')+nm)+(av!==''?(' · المتاح: '+av):'')+'</option>';
}).join('');
});
}
function openForm(host){
var _host=host||null;
var old=document.getElementById('v195inv');if(old)old.remove();
var w=document.createElement('div');w.id='v195inv';
w.style.cssText=_host?'':'position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:9999;overflow:auto;padding:24px 12px';
w.innerHTML='<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(900px,96vw)">'+
'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px"><b style="font-size:16px">فاتورة مبيعات جديدة</b><div style="display:flex;gap:8px"><button class="b g" data-v195-cash="1" type="button">فاتورة نقدية سريعة</button><button class="b" data-v195-close="1" type="button">إغلاق</button></div></div>'+
'<div class="cols" style="--n:4;margin-bottom:10px">'+
'<div class="field2"><label>العميل *</label><select class="ctl" id="v195cust"><option value="">جاري التحميل…</option></select></div>'+
'<div class="field2"><label>تاريخ الفاتورة *</label><input class="ctl" id="v195date" type="date" value="'+today()+'"></div>'+
'<div class="field2"><label>تاريخ الاستحقاق</label><input class="ctl" id="v195due" type="date" value="'+plus30()+'"></div>'+
'<div class="field2"><label>ملاحظات</label><input class="ctl" id="v195notes" placeholder="اختياري"></div>'+
'</div>'+
'<div class="tw"><table style="width:100%"><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>خصم السطر</th><th>إجمالي السطر</th><th></th></tr></thead><tbody id="v195lines"></tbody></table></div>'+
'<div class="acts" style="margin-top:10px"><button class="b g" id="v195add" type="button">+ سطر</button></div>'+
'<div style="display:flex;gap:18px;margin-top:14px;font-size:13.5px">'+
'<span>المجموع: <b id="v195sub">0.00</b></span><span>الخصم: <b id="v195disc">0.00</b></span><span>الصافي: <b id="v195net">0.00</b></span>'+
'<span class="mut">الضريبة بتتحسب فى الداتابيز وبتظهر بعد الحفظ</span></div>'+
'<div class="mut" id="v195err" style="color:var(--red);min-height:18px;margin-top:8px"></div>'+
'<div id="v195res"></div>'+
'<div style="margin-top:10px"><button class="b p" id="v195save" type="button">حفظ الفاتورة</button></div>'+
'</div>';
if(_host){_host.innerHTML='';_host.appendChild(w);}else{document.body.appendChild(w);}
if(_host){try{[].slice.call(w.querySelectorAll('[data-v195-cash],[data-v195-close]')).forEach(function(b){b.remove()})}catch(e){console.warn('[v866] page buttons',e)}}
var box=w.querySelector('#v195lines');
box.appendChild(lineRow());box.appendChild(lineRow());
recalc();
w.addEventListener('click',function(e){
if(e.target===w||e.target.closest('[data-v195-close]')){w.remove();return;}
if(e.target.closest('[data-v195-cash]')){w.remove();try{openRoute('cash-invoice')}catch(x){try{window.__swallow&&window.__swallow('L7628',x)}catch(_){}}return;}
var del=e.target.closest('[data-f-del]');
if(del){var tr=del.closest('tr');var all=box.querySelectorAll('tr');if(all.length<=1){toast('الفاتورة محتاجة سطر واحد على الأقل');return;}tr.remove();recalc();}
});
w.addEventListener('input',function(e){if(e.target&&e.target.closest('#v195lines'))recalc();});
w.addEventListener('change',function(e){
var sel=e.target&&e.target.closest?e.target.closest('[data-f-item]'):null;
if(!sel)return;
var tr=sel.closest('tr'),opt=sel.options[sel.selectedIndex];
var pr=opt?opt.getAttribute('data-price'):'';
var pin=tr.querySelector('[data-f-price]');
if(pin&&pr!==''&&pr!==null&&!pin.value){pin.value=pr;}
var av=opt?opt.getAttribute('data-avail'):'';
var tag=tr.querySelector('[data-f-avail]');
if(!tag){tag=document.createElement('div');tag.setAttribute('data-f-avail','1');tag.style.cssText='font-size:11.5px;opacity:.75;margin-top:4px';var cell=tr.cells[0];if(cell)cell.appendChild(tag);}
tag.textContent=(av!==null&&av!=='')?('المتاح: '+av):'';
recalc();
});
w.querySelector('#v195add').addEventListener('click',function(){box.appendChild(lineRow());fillItemSelects();recalc();});
SB.rpc('rpc_customers_list',{p_search:null,p_page:1,p_size:300}).then(function(res){
CUSTS=rowsOf(res);
var sel=w.querySelector('#v195cust');
if(!CUSTS.length){sel.innerHTML='<option value="">مفيش عملاء مسجّلين، اعمل عميل الأول</option>';return;}
sel.innerHTML='<option value="">اختر العميل</option>'+CUSTS.map(function(c){
var id=c.id||c.customer_id||'';var nm=c.name||c.customer_name||c.full_name||NA;
return '<option value="'+tx(id)+'">'+tx(nm)+'</option>';
}).join('');
}).catch(function(){w.querySelector('#v195cust').innerHTML='<option value="">مش قادر أجيب العملاء</option>';});
SB.rpc('rpc_items_for_picker',{p_search:null,p_limit:300}).then(function(res){
ITEMS=rowsOf(res);fillItemSelects();
}).catch(function(e){console.warn('[v195] items_for_picker',e)});
w.querySelector('#v195save').addEventListener('click',function(){
var btn=this,err=w.querySelector('#v195err');err.textContent='';
var cust=w.querySelector('#v195cust').value;
var date=w.querySelector('#v195date').value;
var due=w.querySelector('#v195due').value;
var notes=(w.querySelector('#v195notes').value||'').trim();
if(!cust){err.textContent='اختار العميل';return;}
if(!date){err.textContent='تاريخ الفاتورة مطلوب';return;}
var lines=[],bad='';
[].slice.call(box.querySelectorAll('tr')).forEach(function(tr,i){
var sel=tr.querySelector('[data-f-item]');
var q=Number((tr.querySelector('[data-f-qty]')||{}).value||0)||0;
var p=Number((tr.querySelector('[data-f-price]')||{}).value||0)||0;
var d=Number((tr.querySelector('[data-f-disc]')||{}).value||0)||0;
if(!sel||!sel.value){return;}
var opt=sel.options[sel.selectedIndex];
var uid=opt.getAttribute('data-uid')||'';var ukey=(opt.getAttribute('data-ukey')||'').toLowerCase();
if(!uid){bad='الصنف فى السطر '+(i+1)+' مالوش معرّف من الداتابيز';return;}
if(!(q>0)){bad='كمية السطر '+(i+1)+' لازم تكون أكبر من صفر';return;}
if(!(p>0)){bad='سعر السطر '+(i+1)+' لازم يكون أكبر من صفر';return;}
if(d<0){bad='خصم السطر '+(i+1)+' مش ممكن يكون سالب';return;}
if(d>q*p){bad='خصم السطر '+(i+1)+' أكبر من قيمة السطر';return;}
var avRaw=opt.getAttribute('data-avail');
if(avRaw!==null&&avRaw!==''&&isFinite(Number(avRaw))&&q>Number(avRaw)){
bad='السطر '+(i+1)+': الكمية '+q+' أكبر من المتاح '+Number(avRaw);return;
}
var _code=String(opt.getAttribute('data-code')||'').trim();
if(!_code){bad='السطر '+(i+1)+': الصنف ملوش كود (variant_code) — اختار الصنف من القائمة تانى أو راجع كارت الصنف';return;}
var line={qty:q,price:p,unit_price:p,discount:d,variant_code:_code};
if(ukey.indexOf('variant')>=0)line.variant_id=uid;else line.product_id=uid;
lines.push(line);
});
if(bad){err.textContent=bad;return;}
if(!lines.length){err.textContent='ضيف سطر واحد على الأقل';return;}
btn.disabled=true;
SB.rpc('rpc_create_invoice',{p_customer_id:cust,p_invoice_date:date,p_due_date:due||null,p_lines:lines,p_notes:notes||null})
.then(function(res){
if(window.__v1504ok&&!window.__v1504ok(res)){try{window.__v1504rej(res,'rpc_create_invoice')}catch(_){};btn.disabled=false;return}
/* v1509: رد 200 من غير فاتورة = مش حفظ. ممنوع ننقل للقائمة ونقول تم */
if(!res||typeof res!=='object'||(!res.invoice&&!res.sale)){btn.disabled=false;try{window.__saving=0}catch(_){};err.textContent='القاعدة رجعت رد من غير فاتورة — الفاتورة مااتحفظتش';try{toast('الفاتورة مااتحفظتش — الرد مافيهوش فاتورة')}catch(_){};try{console.error('[v1509] create_invoice empty payload',res)}catch(_){};return}
btn.disabled=false;
var inv=(res&&res.invoice)||{};
var sale=(res&&res.sale)||{};
var num=inv.invoice_number||sale.sale_number||'';
var money=function(v){return (v==null||v==='')?NA:Number(v).toFixed(2);};
function pick2(a,b,keys){for(var i=0;i<keys.length;i++){var k=keys[i];if(a&&a[k]!=null&&a[k]!=='')return a[k];if(b&&b[k]!=null&&b[k]!=='')return b[k];}return null;}
w.querySelector('#v195res').innerHTML='<div class="card sec" style="margin-top:10px;border:1px solid #bbf7d0"><b>تم إنشاء الفاتورة ' + tx(num) + '</b>'+
'<div style="display:flex;gap:16px;margin-top:8px;flex-wrap:wrap;font-size:13px">'+
'<span>الصافي: <b>'+money(pick2(sale,inv,['subtotal','net','net_total','sub_total']))+'</b></span>'+
'<span>الخصم: <b>'+money(pick2(sale,inv,['discount','total_discount']))+'</b></span>'+
'<span>الضريبة: <b>'+money(pick2(sale,inv,['total_tax','tax','vat']))+'</b></span>'+
'<span>الإجمالي: <b>'+money(pick2(sale,inv,['total','grand_total','total_amount']))+'</b></span></div></div>';
try{toast('تم إنشاء الفاتورة '+num);}catch(e){try{window.__swallow&&window.__swallow('L7705',e)}catch(_){}}
try{if(window.__LST&&window.__LST.invoices)window.__LST.invoices.done=false;}catch(e){try{window.__swallow&&window.__swallow('L7706',e)}catch(_){}}
setTimeout(function(){w.remove();try{openRoute('invoices')}catch(e){try{window.__swallow&&window.__swallow('L7707',e)}catch(_){}}},900);
}).catch(function(e){
btn.disabled=false;
try{window.__saving=0}catch(_){}
var m=(e&&(e.message||e.details||e.hint))?String(e.message||e.details||e.hint):'خطأ غير معروف';
err.textContent='القاعدة رفضت الفاتورة: '+m;
try{toast('مش قادر أحفظ الفاتورة: '+m);}catch(x){try{window.__swallow&&window.__swallow('L7712',x)}catch(_){}}
console.error('[v195] create_invoice',e);
});
});
}
/* زرار «فاتورة جديدة» فى فواتير المبيعات يفتح الفورم الجديد */
window.__openInvoiceForm=openForm;
try{window.__invNew=openForm}catch(e){console.warn("[v865] expose",e)}
})();

;

/* v865: الفورمين المدفونين بقوا صفحات — invoices-new / quotations-new */
(function(){
 if(window.__v865pages)return; window.__v865pages=1;
 var B=window.__b2||{}; var P2=B.P2;
 if(typeof P2!=='function')return;
 P2('invoices-new','فاتورة مبيعات جديدة',function(){
  setTimeout(function(){
   var h=document.getElementById('invNewHost');
   if(!h)return;
   if(typeof window.__invNew!=='function'){h.innerHTML='<div class="card sec" style="padding:14px;color:#b91c1c">فورم الفاتورة مش محمّل</div>';return}
   try{window.__invNew(h)}catch(e){console.warn('[v865] inv',e);h.innerHTML='<div class="card sec" style="padding:14px;color:#b91c1c">تعذّر فتح الفورم</div>'}
  },90);
  return '<div class="phead"><div class="ptitle"><div><h2 style="font-size:20px">فاتورة مبيعات جديدة</h2><small>عميل · سطور أصناف · الضريبة والإجمالي من القاعدة بعد الحفظ.</small></div></div>'
   +'<div class="acts" style="margin:0"><button class="b g" type="button" data-go="invoices">رجوع للفواتير</button></div></div>'
   +'<div id="invNewHost"></div>';
 });
 P2('quotations-new','عرض سعر جديد',function(){
  setTimeout(function(){
   var h=document.getElementById('quoNewHost');
   if(!h)return;
   if(typeof window.__quotNew!=='function'){h.innerHTML='<div class="card sec" style="padding:14px;color:#b91c1c">فورم عرض السعر مش محمّل</div>';return}
   try{window.__quotNew(h)}catch(e){console.warn('[v865] quot',e);h.innerHTML='<div class="card sec" style="padding:14px;color:#b91c1c">تعذّر فتح الفورم</div>'}
  },90);
  return '<div class="phead"><div class="ptitle"><div><h2 style="font-size:20px">عرض سعر جديد</h2><small>نوع العرض · الطرف · سطور الأصناف · الخصم والصلاحية.</small></div></div>'
   +'<div class="acts" style="margin:0"><button class="b g" type="button" data-go="quotations">رجوع لعروض الأسعار</button></div></div>'
   +'<div id="quoNewHost"></div>';
 });
})();

;

/* ---- تواريخ نصية واضحة (يوم/شهر/سنة) بدل type=date ---- */
(() => {
const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const ar = s => String(s == null ? '' : s).replace(/[0-9]/g, d => AR[Number(d)]);
const dim = (y, m) => new Date(y, m, 0).getDate();
function isoFromText(t) {
const m = /^\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4})\s*$/.exec(String(t == null ? '' : t));
if (!m) return '';
const d = +m[1], mo = +m[2], y = +m[3];
if (mo < 1 || mo > 12) return '';
if (d < 1 || d > dim(y, mo)) return '';
return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
function textFromISO(v) {
const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v == null ? '' : v));
return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
}
function words(v) {
const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v == null ? '' : v));
if (!m) return '';
return ar(String(+m[3])) + ' ' + MON[+m[2] - 1] + ' ' + ar(m[1]);
}
function iso(el) {
if (!el) return '';
const raw = String(el.value == null ? '' : el.value).trim();
if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
return isoFromText(raw);
}
function bad(el) { const raw = String(el && el.value != null ? el.value : '').trim(); return raw !== '' && !iso(el); }
function upgrade(el) {
if (!el || el.__dtUp || el.type !== 'date' || el.getAttribute('data-dt-native') === '1') return;
el.__dtUp = 1;
const wrap = document.createElement('span');
wrap.style.cssText = 'display:flex;flex-direction:column;gap:3px;width:100%';
const row = document.createElement('span');
row.style.cssText = 'display:flex;gap:6px;align-items:center;width:100%';
const t = document.createElement('input');
t.type = 'text';
t.className = el.className || 'ctl';
t.placeholder = 'يوم/شهر/سنة';
t.style.flex = '1';
t.setAttribute('data-dt', '1');
t.readOnly = !!el.readOnly;
if (el.disabled) t.disabled = true;
if (el.id) t.id = el.id;
if (el.getAttribute('lang')) t.setAttribute('lang', el.getAttribute('lang'));
/* v844: نقل أى data-* من الحقل الأصلى (زى data-v707f) عشان الشاشة تفضل تقرا القيمة */
try{ [].slice.call(el.attributes||[]).forEach(function(a){ if(a&&a.name&&a.name.indexOf('data-')===0&&a.name!=='data-dt'&&a.name!=='data-iso'){ t.setAttribute(a.name,a.value) } }); }catch(e){}
const cur = el.getAttribute('value') || el.value || '';
t.value = textFromISO(cur) || cur;
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'b sq g';
btn.setAttribute('aria-label', 'تقويم');
btn.style.cssText = 'flex:0 0 32px;height:32px;padding:0';
btn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 11h18"/></svg>';
const nat = document.createElement('input');
nat.type = 'date';
nat.setAttribute('data-dt-native', '1');
nat.style.cssText = 'position:absolute;opacity:0;width:1px;height:1px;pointer-events:none';
const w = document.createElement('small');
w.className = 'mut';
w.style.cssText = 'font-size:11px;min-height:14px';
const paint = function () {
const v = /^\d{4}-\d{2}-\d{2}$/.test(String(t.value||'').trim()) ? String(t.value).trim() : iso(t);
if (/^\d{4}-\d{2}-\d{2}$/.test(String(t.value||'').trim())) t.value = textFromISO(v);
/* v1222: التلميح اللى كان تحت خانة التاريخ («١٥ ديسمبر ٢٠٢٦») كان بيكرر نفس التاريخ
   اللى الخانة بتقوله، وبيتقلب بصريًا فى RTL فيبان «٢٠٢٦ ديسمبر ١٥». اتشال لما التاريخ صحيح،
   وفضل بس لما التاريخ غلط، عشان التحذير يبان. */
w.innerHTML = v ? '' : (String(t.value || '').trim() === '' ? '' : 'تاريخ غير صالح، اكتبه يوم/شهر/سنة');
w.style.color = v || String(t.value || '').trim() === '' ? '' : '#b91c1c';
t.setAttribute('data-iso', v);
if (v) nat.value = v;
};
t.addEventListener('input', paint);
t.addEventListener('blur', function () { const v = /^\d{4}-\d{2}-\d{2}$/.test(String(t.value||'').trim()) ? String(t.value).trim() : iso(t);
if (/^\d{4}-\d{2}-\d{2}$/.test(String(t.value||'').trim())) t.value = textFromISO(v); if (v) t.value = textFromISO(v); paint(); });
btn.addEventListener('click', function () { try { nat.showPicker ? nat.showPicker() : nat.click(); } catch (e) { nat.click(); } });
nat.addEventListener('change', function () { if (nat.value) { t.value = textFromISO(nat.value); paint(); } });
row.appendChild(t); row.appendChild(btn);
wrap.appendChild(row); wrap.appendChild(w); wrap.appendChild(nat);
if (el.parentNode) el.parentNode.replaceChild(wrap, el);
paint();
}
function sweep() {
try { [].slice.call(document.querySelectorAll('#screen input[type="date"], #v707dlg input[type="date"], .over input[type="date"], .modal input[type="date"]')).forEach(upgrade); } catch(e){try{window.__swallow&&window.__swallow('L7803',e)}catch(_){}}
}
try {
const mo = new MutationObserver(function () { sweep(); });
const start = function () { const root = document.body || document.getElementById('screen'); if (root) { mo.observe(root, { childList: true, subtree: true }); sweep(); } else setTimeout(start, 200); };
start();
} catch(e){try{window.__swallow&&window.__swallow('L7809',e)}catch(_){}}
setInterval(function () {
try {
[].slice.call(document.querySelectorAll('#screen input[data-dt="1"]')).forEach(function (t) {

const raw = String(t.value == null ? '' : t.value).trim();
if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) { t.value = textFromISO(raw); t.dispatchEvent(new Event('input', { bubbles: true })); }
});
} catch(e){try{window.__swallow&&window.__swallow('L7817',e)}catch(_){}}
}, 250);
window.__DT = { iso: iso, isoFromText: isoFromText, toText: textFromISO, words: words, bad: bad, sweep: sweep };
})();

;

/* ---- أرصدة أول المدة (المسار المجمّع) ---- */
(() => {
let TOK = 0, REP = null, EQ_UNFILTERED = false, SRC = { cust: [], sup: [], tre: [], stk: [], eq: [] }, ROWS = { cust: [], sup: [], tre: [], stk: [], eq: [] }, busy = false;
const esc = v => v == null ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rowsOf = r => window.__rowsOf(r);
const isNum = v => v != null && String(v).trim() !== '' && isFinite(Number(v));
const n0 = v => isNum(v) ? Number(v) : 0;
const fmt = v => Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtQty = v => Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 });
const money = v => '<bdi dir="ltr">' + fmt(n0(v)) + '</bdi>';
const txt = v => (v == null || String(v).trim() === '') ? 'لم يُسجَّل' : esc(v);
const say = t => { try { toast(t); } catch(e){try{window.__swallow&&window.__swallow('L7834',e)}catch(_){}} };
function rawErr(e) { return (e && e.message) ? String(e.message) : String(e || ''); }
function errText(e) {
const raw = rawErr(e);
if (/does not exist|PGRST202|schema cache|42883/i.test(raw)) return 'دالة الأرصدة الافتتاحية مش موجودة على قاعدة البيانات';
if (/permission denied|42501/i.test(raw)) return 'مش عندك صلاحية العملية دى';
if (/Failed to fetch|network|timeout/i.test(raw)) return 'الاتصال بقاعدة البيانات اتقطع، جرّب تاني';
return raw || 'خطأ غير متوقع';
}
const SECS = [
{ k: 'cust', t: 'العملاء (مدينون)', cols: ['العميل', 'الموبايل'] },
{ k: 'sup', t: 'الموردون (دائنون)', cols: ['المورد', 'الاتصال'] },
{ k: 'tre', t: 'الخزائن والبنوك', cols: ['الخزنة', 'الرصيد الحالى'] },
{ k: 'stk', t: 'المخزون', cols: ['الصنف', 'الكود'] },
{ k: 'eq', t: 'حقوق الملكية', cols: ['الحساب', 'الكود'] }
];
function sums() {
const assets = ROWS.cust.reduce((a, r) => a + n0(r.amount), 0) + ROWS.tre.reduce((a, r) => a + n0(r.amount), 0) + ROWS.stk.reduce((a, r) => a + n0(r.qty) * n0(r.cost), 0);
const sup = ROWS.sup.reduce((a, r) => a + n0(r.amount), 0);
const eq = ROWS.eq.reduce((a, r) => a + n0(r.amount), 0);
return { assets, sup, eq, liab: sup + eq, diff: assets - (sup + eq) };
}
function bar() {
const s = sums();
const el = document.getElementById('obBar');
if (!el) return;
const ok = Math.abs(s.diff) < 0.005;
el.innerHTML = '<div class="card sec" style="margin-bottom:14px;border:1px solid ' + (ok ? '#bbf7d0' : '#f3b4b4') + '">' +
'<div style="display:flex;gap:22px;flex-wrap:wrap;align-items:center;font-size:13.5px">' +
'<span>مدين (أصول): <b>' + money(s.assets) + '</b></span>' +
'<span>دائن (خصوم + حقوق ملكية): <b>' + money(s.liab) + '</b></span>' +
'<span>الفرق: <b style="color:' + (ok ? '#15803d' : '#b91c1c') + '">' + money(s.diff) + '</b></span>' +
(ok ? '<span class="tag2 green">متوازن</span>' : '<span class="tag2 red">مش متوازن</span>') +
'</div>' +
(ok ? '' : '<div class="mut" style="font-size:12px;margin-top:8px">لازم حقوق الملكية تزيد أو تقل بـ<b>' + money(Math.abs(s.diff)) + '</b> ' + (s.diff > 0 ? 'عشان تتوازن' : '(زيادة فى الأصول أو خصم من حقوق الملكية)') + ' قبل الحفظ.</div>') +
'</div>';
const btn = document.getElementById('obSave');
if (btn) btn.disabled = !(ok && (s.assets !== 0 || s.liab !== 0) && !isLocked() && !busy);
}
const S = { report: null };
/* v1034: الاقفال = canEdit:false + تاريخ اقفال موجود. من غير تاريخ مفيش اقفال. */
function lockDate(){ try{ return String((S.report && S.report.openingDate) || '').trim() }catch(e){ return '' } }
function isLocked(){ try{ return !!(S.report && S.report.canEdit === false && lockDate() !== '') }catch(e){ return false } }
function rowHtml(sec, r, ix) {
const a = 'data-ob-ix="' + ix + '" data-ob-k="' + sec.k + '"';
const amt = sec.k === 'stk'
? '<input class="ctl" type="text" inputmode="decimal" ' + a + ' data-ob-f="qty" value="' + (isNum(r.qty) ? fmtQty(n0(r.qty)) : '') + '" placeholder="0" style="max-width:110px">' +
'<input class="ctl" type="text" inputmode="decimal" ' + a + ' data-ob-f="cost" value="' + (isNum(r.cost) ? fmt(n0(r.cost)) : '') + '" placeholder="0.00" style="max-width:120px">' +
'<span class="mut" style="margin-inline-start:8px" data-ob-sum="' + ix + '">' + money(n0(r.qty) * n0(r.cost)) + '</span>'
: '<input class="ctl" type="text" inputmode="decimal" ' + a + ' data-ob-f="amount" value="' + (isNum(r.amount) ? fmt(n0(r.amount)) : '') + '" placeholder="0.00" style="max-width:150px">';
let mid;
if (sec.k === 'tre') mid = isNum(r.balance) ? money(r.balance) : 'لم يُسجَّل';
else if (sec.k === 'cust') mid = txt(r.phone);
else if (sec.k === 'sup') mid = txt(r.contact);
else mid = txt(r.code);
return '<tr data-ob-row="' + ix + '" data-ob-k="' + sec.k + '"><td>' + txt(r.name) + '</td><td class="mut">' + mid + '</td><td>' + amt + '</td></tr>';
}
function render() {
const host = document.getElementById('obBody');
if (!host) return;
/* v1034: الاقفال مش صحيح غير لما يكون فيه تاريخ اقفال فعلى. canEdit:false من غير تاريخ = مفتوحة. */
const canEdit = !isLocked();
host.innerHTML = SECS.map(function (sec) {
const rows = ROWS[sec.k] || [];
return '<div class="card sec" style="margin-bottom:14px"><div class="top"><h4>' + sec.t + '</h4>' +
'<input class="ctl" data-ob-filter="' + sec.k + '" placeholder="بحث" style="max-width:180px"' + (canEdit ? '' : ' disabled') + '></div>' +
(rows.length ? '<div class="tw"><table style="width:100%;min-width:640px"><thead><tr><th>' + sec.cols[0] + '</th><th>' + sec.cols[1] + '</th><th>' + (sec.k === 'stk' ? 'الكمية والتكلفة' : 'المبلغ') + '</th></tr></thead><tbody data-ob-tb="' + sec.k + '">' +
rows.map(function (r, i) { return rowHtml(sec, r, i); }).join('') + '</tbody></table></div>'
: '<div class="mut" style="padding:12px 4px">مفيش سجلات فى القسم ده. ' + (sec.k === 'eq' ? 'اتأكد إن شجرة الحسابات فيها حسابات حقوق ملكية.' : sec.k === 'tre' ? 'مفيش خزائن مسجلة. اعمل خزنة الأول من إعدادات المالية. <button class="b" type="button" data-go="fin-settings" style="margin-inline-start:6px">إعدادات المالية</button>' : 'ضيف البيانات الأساسية الأول.') + '</div>') +
'</div>';
}).join('') + (EQ_UNFILTERED ? '<div class="note" style="margin-top:6px;font-size:12px">الرد مش بيقول نوع الحساب، فبعرض كل الحسابات. اكتب المبالغ على حسابات حقوق الملكية بس.</div>' : '');
if (!canEdit) {
[].slice.call(host.querySelectorAll('input')).forEach(function (i) { i.disabled = true; });
}
bar();
}
function collect() {
const out = { cust: [], sup: [], tre: [], stk: [], eq: [] };
ROWS.cust.forEach(function (r) { if (n0(r.amount) !== 0) out.cust.push({ customer_id: r.id, phone: r.phone || null, name: r.name || '', amount: n0(r.amount) }); });
ROWS.sup.forEach(function (r) { if (n0(r.amount) !== 0) out.sup.push({ supplier_id: r.id, name: r.name || '', contact: r.contact || null, amount: n0(r.amount) }); });
ROWS.tre.forEach(function (r) { if (n0(r.amount) !== 0) out.tre.push({ treasury_account_id: r.id, name: r.name || '', amount: n0(r.amount) }); });
ROWS.stk.forEach(function (r) { if (n0(r.qty) !== 0 || n0(r.cost) !== 0) out.stk.push({ variant_id: r.id, variant_code: r.code || null, qty: n0(r.qty), cost: n0(r.cost) }); });
ROWS.eq.forEach(function (r) { if (n0(r.amount) !== 0) out.eq.push({ account_id: r.id, account_name: r.name || '', amount: n0(r.amount) }); });
return out;
}
function applyReport(rep) {
S.report = rep || null;
const byId = function (list, id) { for (let i = 0; i < list.length; i++) { if (String(list[i].id) === String(id)) return list[i]; } return null; };
const put = function (key, src, saved, nameKey) {
const map = {};
(saved || []).forEach(function (x) { const nm = String(x.name || x.account_name || x.variant_code || ''); map[nm] = x; });
ROWS[key] = src.map(function (x) {
const hit = map[String(x.name || x.account_name || x.code || '')] || null;
const r = { id: x.id, name: x.name || x.account_name || '', code: x.code || x.variant_code || '', phone: x.mobile_no || x.phone || '', contact: x.contact || x.mobile_no || '', balance: x.balance != null ? x.balance : x.current_balance };
if (key === 'stk') { r.qty = hit ? n0(hit.qty) : ''; r.cost = hit ? n0(hit.cost) : ''; } else { r.amount = hit ? n0(hit.amount) : ''; }
return r;
});
};
put('cust', SRC.cust, rep && rep.customers);
put('sup', SRC.sup, rep && rep.suppliers);
put('tre', SRC.tre, rep && rep.treasury);
put('stk', SRC.stk, rep && rep.stock);
put('eq', SRC.eq, rep && rep.equity);
}
async function load() {
if (typeof ROUTE === 'undefined' || ROUTE !== 'opening-balances') return;
const tok = ++TOK;
const note = document.getElementById('obNote');
if (note) note.textContent = 'جاري التحميل…';
try {
const rep = await SB.rpc('rpc_opening_balances_report', {});
if (tok !== TOK) return;
const r = (rep && typeof rep === 'object' && !Array.isArray(rep)) ? (rep.report || rep) : {};
REP = r;
const dateEl = document.getElementById('obDate');
if (dateEl && r.openingDate && !dateEl.value) dateEl.value = String(r.openingDate).slice(0, 10);
const list = await Promise.all([
SB.rpc('rpc_customers_list', { p_search: null, p_page: 1, p_size: 1000 }).catch(function (e) { try{window.__v1505miss&&window.__v1505miss(e)}catch(_){} return []; }),
SB.rpc('rpc_suppliers_list', { p_search: null, p_page: 1, p_size: 1000 }).catch(function (e) { try{window.__v1505miss&&window.__v1505miss(e)}catch(_){} return []; }),
SB.rpc('rpc_treasury_accounts_list', { p_include_inactive: false }).catch(function (e) { try{window.__v1505miss&&window.__v1505miss(e)}catch(_){} return []; }),
SB.rpc('rpc_items_for_picker', { p_search: null, p_limit: 500 }).catch(function (e) { try{window.__v1505miss&&window.__v1505miss(e)}catch(_){} return []; }),
SB.rpc('rpc_accounts_picker', { p_search: null, p_type: null }).catch(function (e) { try{window.__v1505miss&&window.__v1505miss(e)}catch(_){} return []; })
]);
if (tok !== TOK) return;
SRC.cust = rowsOf(list[0]).map(function (x) { return { id: x.id, name: x.name, phone: x.mobile_no || x.phone, balance: x.balance }; });
SRC.sup = rowsOf(list[1]).map(function (x) { return { id: x.id, name: x.name, contact: x.contact || x.mobile_no, balance: x.balance }; });
SRC.tre = rowsOf(list[2]).map(function (x) { return { id: x.id, name: x.name, balance: (x.balance != null ? x.balance : x.current_balance) }; });
SRC.stk = rowsOf(list[3]).map(function (x) { return { id: x.variant_id || x.id, name: x.product_name || x.name, code: x.variant_code || x.code }; });
const eqAll = rowsOf(list[4]);
const eqTyped = eqAll.filter(function (x) { return String((x && x.account_type) || '').indexOf('حقوق ملكية') > -1 && x.is_group !== true; });
EQ_UNFILTERED = false;
SRC.eq = eqTyped.map(function (x) { return { id: x.id, name: x.name, code: x.code }; });
applyReport(r);
render();
const locked = isLocked();
if (note) {
note.innerHTML = locked
? 'الأرصدة الافتتاحية <b>مقفولة</b> من تاريخ ' + txt(lockDate().slice(0, 10)) + '. مفيش تعديل.'
: (r.hasOpening ? 'فيه أرصدة محفوظة' + (r.openingDate ? ' بتاريخ ' + String(r.openingDate).slice(0, 10) : '') + '. عدّل واعتمد من جديد.' : 'مفيش أرصدة محفوظة لسه. اكتب المبالغ واضغط اعتماد.');
}
const save = document.getElementById('obSave');
const lockBtn = document.getElementById('obLock');
if (lockBtn) lockBtn.hidden = !(locked === false && r.hasOpening === true);
} catch (e) {
if (tok !== TOK) return;
if (note) note.innerHTML = '<span style="color:#b91c1c">مش قادر أجيب الأرصدة: ' + esc(errText(e)) + '</span>';
console.error('[ob] load', e);
}
}
async function save() {
if (busy) return;
const err = document.getElementById('obErr');
const dateEl = document.getElementById('obDate');
const date = window.__DT ? window.__DT.iso(dateEl) : String(dateEl ? dateEl.value : '').trim();
if (window.__DT && window.__DT.bad(dateEl)) { if (err) err.textContent = 'التاريخ غير صالح. اكتبه يوم/شهر/سنة (مثال 01/12/2026).'; return; }
if (err) err.textContent = '';
if (!date) { if (err) err.textContent = 'تاريخ الأرصدة مطلوب'; return; }
const s = sums();
if (Math.abs(s.diff) >= 0.005) { if (err) err.textContent = 'الأرصدة مش متوازنة. الفرق ' + fmt(Math.abs(s.diff)) + ' جنيه.'; return; }
const p = collect();
const legacyEl = document.getElementById('obLegacy');
const replaceLegacy = !!(legacyEl && legacyEl.checked);
busy = true;
const btn = document.getElementById('obSave'); if (btn) btn.disabled = true;
try {
const res = await SB.rpc('rpc_save_opening_balances', { p_opening_date: date, p_customers: p.cust, p_suppliers: p.sup, p_treasury: p.tre, p_stock: p.stk, p_equity: p.eq, p_replace_legacy: replaceLegacy });
const d = (res && typeof res === 'object' && !Array.isArray(res)) ? res : {};
busy = false;
const out = document.getElementById('obOut');
if (out) out.innerHTML = '<div class="card sec" style="border:1px solid #bbf7d0;margin-top:14px"><b style="font-size:15px">اتحفظت الأرصدة الافتتاحية</b>' +
'<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:13.5px">' +
'<span>التاريخ: <b>' + esc(date) + '</b></span>' +
'<span>الأصول: <b>' + money(s.assets) + '</b></span>' +
'<span>الخصوم + حقوق الملكية: <b>' + money(s.liab) + '</b></span>' +
'<span>قيد: <b>' + txt(d.journal_number /* عقد مختلط — الاحتياطى مقصود */ || d.journalNumber || (d.journal ? 'اتعمل' : 'لم يُسجَّل')) + '</b></span>' +
'</div><div class="mut" style="font-size:11.5px;margin-top:8px">راجع شجرة الحسابات قبل ما تقفل الأرصدة.</div></div>';
say('اتحفظت الأرصدة الافتتاحية');
await load();
} catch (e) {
busy = false; if (btn) btn.disabled = false;
const raw = rawErr(e);
if (err) err.textContent = raw || 'خطأ غير متوقع';
console.error('[ob] save', e);
}
}
function lockModal() {
const w = document.createElement('div'); w.id = 'obLockBox';
w.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:9999;padding:24px 12px;overflow:auto';
w.innerHTML = '<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(520px,96vw)">' +
'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px"><b style="font-size:15px">قفل الأرصدة الافتتاحية</b><button class="b" data-ob-close="1" type="button">إغلاق</button></div>' +
'<div class="note" style="margin-bottom:12px;line-height:1.9">القفل بيمنع أى تعديل على الأرصدة الافتتاحية بعد كده. متقفلهاش غير لما تكون راجعت كل الأقسام.</div>' +
'<div class="field2" style="margin-bottom:10px"><label>اكتب «قفل» للتأكيد *</label><input class="ctl" id="obLockWord" placeholder="قفل"></div>' +
'<div class="mut" id="obLockErr" style="color:var(--red);min-height:18px"></div>' +
'<div><button class="b p" id="obLockGo" type="button" disabled>تأكيد القفل</button></div></div>';
document.body.appendChild(w);
const word = w.querySelector('#obLockWord'), go = w.querySelector('#obLockGo'), err = w.querySelector('#obLockErr');
word.addEventListener('input', function () { go.disabled = word.value.trim() !== 'قفل'; });
w.addEventListener('click', function (e) { if (e.target === w || (e.target.closest && e.target.closest('[data-ob-close]'))) w.remove(); });
go.addEventListener('click', async function () {
if (busy) return;
busy = true; go.disabled = true; err.textContent = '';
try {
const res = await SB.rpc('rpc_lock_opening_balances', {});
w.remove(); busy = false;
const out = document.getElementById('obOut');
if (out) out.innerHTML = '<div class="card sec" style="border:1px solid #bbf7d0;margin-top:14px"><b>اتقفلت الأرصدة الافتتاحية</b></div>';
say('اتقفلت الأرصدة الافتتاحية');
await load();
} catch (e) {
busy = false; go.disabled = false; err.textContent = rawErr(e) || 'خطأ غير متوقع';
}
});
}
PAGES['opening-balances'] = {
t: 'أرصدة أول المدة', sec: 'المحاسبة', up: 'chart-of-accounts',
html: () => '<div data-form><div class="phead"><div class="ptitle"><div><h2>أرصدة أول المدة</h2><small id="obNote">جاري التحميل…</small></div></div>' +
'<div class="acts"><button class="b" id="obLock" type="button" hidden>قفل الأرصدة</button><button class="b p" id="obSave" type="button" disabled>اعتماد الأرصدة</button><small class="mut" id="obSaveWhy" style="font-size:11.5px;align-self:center">بيتفعّل لما تعدّل رصيد فى الجدول</small></div></div>' +
'<div class="card sec" style="margin-bottom:14px"><div class="cols" style="--n:2">' +
'<div class="field2"><label>تاريخ الأرصدة</label><input class="ctl" type="date" lang="en-GB" id="obDate"></div>' +
'<div class="field2" style="display:flex;align-items:end;gap:8px"><label style="display:flex;gap:6px;align-items:center;font-weight:400"><input type="checkbox" id="obLegacy"> استبدال الأرصدة القديمة</label></div>' +
'</div></div><div id="obBar"></div><div id="obBody"></div>' +
'<div class="mut" id="obErr" style="color:var(--red);min-height:18px;margin-top:8px"></div><div id="obOut"></div></div>',
after: function () {
const body = document.getElementById('obBody');
if (body) {
body.addEventListener('input', function (e) {
const t = e.target;
if (t && t.getAttribute('data-ob-filter') != null) {
const k = t.getAttribute('data-ob-filter'), q = String(t.value || '').trim().toLowerCase();
[].slice.call(body.querySelectorAll('[data-ob-tb="' + k + '"] tr')).forEach(function (tr) {
tr.style.display = (!q || tr.innerText.toLowerCase().indexOf(q) > -1) ? '' : 'none';
});
return;
}
const ix = t && t.getAttribute('data-ob-ix'), k = t && t.getAttribute('data-ob-k'), f = t && t.getAttribute('data-ob-f');
if (ix == null || !k || !f) return;
const row = ROWS[k][Number(ix)]; if (!row) return;
row[f] = String(t.value).replace(/,/g, '');
if (k === 'stk') { const s = body.querySelector('[data-ob-sum="' + ix + '"]'); if (s) s.innerHTML = money(n0(row.qty) * n0(row.cost)); }
bar();
});
}
if (body) {
body.addEventListener('focusout', function (e) {
const t = e.target;
const ix = t && t.getAttribute('data-ob-ix'), k = t && t.getAttribute('data-ob-k'), f = t && t.getAttribute('data-ob-f');
if (ix == null || !k || !f) return;
const row = ROWS[k][Number(ix)]; if (!row) return;
const v = Number(String(t.value || '').replace(/,/g, ''));
if (String(t.value || '').trim() !== '' && isFinite(v)) { row[f] = v; t.value = (f === 'qty') ? fmtQty(v) : fmt(v); bar(); }
});
}
const sv = document.getElementById('obSave'); if (sv) sv.addEventListener('click', save);
const lk = document.getElementById('obLock'); if (lk) lk.addEventListener('click', lockModal);
load();
}
};
})();

;

/* ---- v210: شاشة البيع (نقطة البيع)، مالك واحد للشاشة ---- */
(() => {
let CART = [], PRODS = [], SHIFT = null, VAT = null, BUSY = false, TOK = 0, LASTQ = '';
const esc = v => v == null ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rowsOf = r => window.__rowsOf(r);
const isNum = v => v != null && String(v).trim() !== '' && isFinite(Number(v));
const n0 = v => isNum(v) ? Number(v) : 0;
const fmt = v => Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtQ = v => Number(v).toLocaleString('en-US', { maximumFractionDigits: 3 });
const money = v => '<bdi dir="ltr">' + fmt(n0(v)) + '</bdi>';
const txt = v => (v == null || String(v).trim() === '') ? 'لم يُسجَّل' : esc(v);
const say = t => { try { toast(t); } catch(e){try{window.__swallow&&window.__swallow('L8103',e)}catch(_){}} };
function rawErr(e) { return (e && e.message) ? String(e.message) : String(e || ''); }
function errText(e) {
const raw = rawErr(e);
if (/does not exist|PGRST202|schema cache|42883/i.test(raw)) return 'دالة نقطة البيع مش موجودة على قاعدة البيانات';
if (/permission denied|42501/i.test(raw)) return 'مش عندك صلاحية العملية دى';
if (/Failed to fetch|network|timeout/i.test(raw)) return 'الاتصال بقاعدة البيانات اتقطع، جرّب تاني';
return raw || 'خطأ غير متوقع';
}
const avail = p => isNum(p && p.availableQty) ? Number(p.availableQty) : (isNum(p && p.available_qty) ? Number(p.available_qty) : null);
const pName = p => p.productName || p.name || p.variantName || '';
const pCode = p => p.variantCode /* عقد مختلط — الاحتياطى مقصود */ || p.variant_code || p.code || '';
const pPrice = p => isNum(p.price) ? Number(p.price) : (isNum(p.salePrice) ? Number(p.salePrice) : (isNum(p.unitPrice) ? Number(p.unitPrice) : 0));
const pId = p => p.variantId /* عقد مختلط — الاحتياطى مقصود */ || p.variant_id || p.id || '';

function cartTotal() { return CART.reduce((a, r) => a + n0(r.qty) * n0(r.price), 0); }
function findInCart(id) { return CART.filter(r => String(r.id) === String(id))[0] || null; }
function statusBar() {
const el = document.getElementById('posShiftBar');
if (!el) return;
if (!SHIFT) {
el.innerHTML = '<div class="card sec" style="border-inline-start:4px solid #b45309;margin-bottom:12px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">' +
'<b>مفيش وردية مفتوحة.</b><span class="mut">لازم تفتح وردية برصيد افتتاحى قبل البيع.</span>' +
'<button class="b p" data-pos="openshift" type="button">فتح وردية</button></div>';
return;
}
const ob = SHIFT.openingBalance != null ? SHIFT.openingBalance : null;
el.innerHTML = '<div class="card sec" style="border-inline-start:4px solid #15803d;margin-bottom:12px;display:flex;gap:16px;align-items:center;flex-wrap:wrap">' +
'<span>وردية: <b>' + txt(SHIFT.shiftNo || SHIFT.shift_number) + '</b></span>' +
'<span>رصيد افتتاحى: <b>' + (isNum(ob) ? money(ob) : 'لم يُسجَّل') + '</b></span>' +
'<span class="mut">' + txt(SHIFT.openedAt || '') + '</span>' +
'<button class="b" data-pos="closeshift" type="button">إغلاق الوردية</button></div>';
}
function renderGrid() {
const host = document.getElementById('posGrid');
if (!host) return;
if (!PRODS.length) {
host.innerHTML = '<div class="mut" style="padding:18px">مفيش أصناف مطابقة. جرّب بحث تانى أو اسحب الباركود.</div>';
return;
}
host.innerHTML = PRODS.map(function (p, i) {
const a = avail(p);
return '<button class="pcard" data-pos-add="' + i + '" type="button" style="text-align:center">' +
'<span class="stock" style="' + (a === null ? 'background:#e2e8f0;color:#475569' : (a <= 0 ? 'background:#fee2e2;color:#b91c1c' : '')) + '">' + (a === null ? 'لم يُسجَّل' : fmtQ(a)) + '</span>' +
'<span class="pic">' + (window.icon ? icon('package', 20) : '') + '</span>' +
'<span>' + esc(pName(p)) + '</span><b>' + money(pPrice(p)) + '</b>' +
'<small class="mut" style="font-size:10.5px">المتاح · ' + esc(pCode(p)) + '</small></button>';
}).join('');
}
window.markSaleError=markSaleError; /* v1483: النسخة الحقيقية */
function markSaleError(msg){
try{
var tb=document.getElementById('posCart');if(!tb)return false;
var rows=[].slice.call(tb.querySelectorAll('tr'));
var m=String(msg||'');
for(var i=0;i<rows.length;i++){
var tr=rows[i];if(!tr.cells||!tr.cells.length)continue;
var nm=(tr.cells[0].textContent||'').replace(/\s+/g,' ').trim();
if(!nm)continue;
var cand=[nm];
var parts=nm.split(/[\s،·]+/).filter(function(w){return w.length>=3});
cand=cand.concat(parts);
var hit=cand.some(function(c){return c&&m.indexOf(c)>=0});
if(!hit)continue;
tr.style.background='#fef2f2';
var td=tr.cells[0];
var old=td.querySelector('.sale-err');if(old)old.remove();
var d=document.createElement('div');
d.className='sale-err';
d.style.cssText='color:#dc2626;font-size:11.5px;margin-top:3px;line-height:1.5';
d.textContent=m;
td.appendChild(d);
return true;
}
return false;
}catch(x){return false}
}
function renderCart() {
const tb = document.getElementById('posCart');
const tot = document.getElementById('posTotals');
if (tb) {
if (!CART.length) tb.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:18px">السلة فاضية. اضغط على صنف عشان تضيفه.</td></tr>';
else tb.innerHTML = CART.map(function (r, i) {
/* v1191: سطر السلة بقى مقروء من مسافة دراع على كاونتر —
   الاسم فى سطر واحد بيتقصّ بـ«…» ويفتح باللمس، الكود جنبه بخط أصغر،
   والكمية والسعر والإجمالى فى أعمدة ثابتة عشان العين تمشى لتحت. */
return '<tr class="pos-row">' +
'<td class="pos-c-nm"><div class="pos-nm" data-pos-exp="' + i + '" title="' + esc(String(r.name || '')) + '">' +
'<span class="pos-nm-t">' + esc(r.name) + '</span>' +
(r.code ? '<span class="pos-code">' + esc(r.code) + '</span>' : '') +
'</div></td>' +
'<td class="pos-c-qty"><input class="ctl pos-qty" type="text" inputmode="decimal" data-pos-qty="' + i + '" value="' + fmtQ(r.qty) + '" aria-label="الكمية"></td>' +
'<td class="pos-c-price">' + money(r.price) + '</td>' +
'<td class="pos-c-total"><b>' + money(n0(r.qty) * n0(r.price)) + '</b></td>' +
'<td class="pos-c-del"><button class="b sq g pos-del" data-pos-del="' + i + '" type="button" aria-label="إزالة" title="إزالة">×</button></td></tr>';
}).join('');
}
if (tot) {
const t = cartTotal();
tot.innerHTML = '<div style="display:flex;justify-content:space-between;padding:6px 0"><span>الإجمالي</span><b style="font-size:17px">' + money(t) + '</b></div>' +
'<div class="mut" style="font-size:12px;padding:4px 0">' + (CART.length ? ('عدد السطور: ' + CART.length) : '') + '</div>';
}
try{if(window.__saleErrMsg&&CART.length)markSaleError(window.__saleErrMsg)}catch(x){try{window.__swallow&&window.__swallow('L8196',x)}catch(_){}}
const pay = document.getElementById('posPay');
if (pay) pay.disabled = BUSY || !CART.length || !SHIFT;
}
function addToCart(p) {
const a = avail(p);
const id = pId(p);
if (a !== null && a <= 0) { say('المتاح من الصنف ده ٠، مش ممكن يتباع'); return; }
const cur = findInCart(id);
const want = (cur ? n0(cur.qty) : 0) + 1;
if (a !== null && want > a) { say('المتاح من الصنف ده ' + fmtQ(a) + ' بس'); return; }
if (cur) cur.qty = want;
else CART.push({ id: id, code: pCode(p), name: pName(p), price: pPrice(p), qty: 1, avail: a, uom: p.uom || null });
renderCart();
}
async function loadProducts(q) {
const tok = ++TOK;
if(!window.__posWhReady&&window.__posWhReadyPromise){try{await Promise.race([window.__posWhReadyPromise,new Promise(function(r){setTimeout(r,3000)})])}catch(e){try{window.__swallow&&window.__swallow('L8213',e)}catch(_){}}}
const host = document.getElementById('posGrid');
if (host && !PRODS.length) host.innerHTML = '<div class="mut" style="padding:18px">جاري تحميل الأصناف…</div>';
try {
const res = await SB.rpc('rpc_pos_products_list', { p_search: q || null, p_barcode: null, p_category_code: null, p_warehouse_id: window.__uuidOrNull(window.__posWh), p_terminal_id: null, p_page: 1, p_size: 50 });
if (tok !== TOK) return;
PRODS = rowsOf(res);
renderGrid();
if (!PRODS.length && host) host.innerHTML = '<div class="mut" style="padding:18px">مفيش أصناف مطابقة' + (q ? ' لـ«' + esc(q) + '»' : '') + '.</div>';
} catch (e) {
if (tok !== TOK) return;
if (host) host.innerHTML = '<div class="card sec" style="border-inline-start:4px solid #dc2626">مش قادر أجيب الأصناف: ' + esc(errText(e)) + '</div>';
}
}
async function refreshShift() {
try { const r = await SB.rpc('rpc_shift_current', {}); SHIFT = (r && (r.open === true || r.session)) ? (r.session || r) : null; }
catch (e) { SHIFT = null; }
statusBar(); renderCart();
}
async function refreshVat() {
try { const c = await SB.rpc('rpc_company_get', {}); const v = (c && (c.vat_enabled != null ? c.vat_enabled : (c.company && c.company.vat_enabled))); VAT = (v === true || v === false) ? v : null; }
catch (e) { VAT = null; }
renderCart();
}
/* v1214: سطر ثابت تحت شريط الوردية يقول آخر بيعة على أى طريقة وخزنة راحت.
   لو الطريقة مش نقدية، الشريط يقولها صريح إن الدرج ماتحركش. */
function posLastSaleLine() {
 try {
  var ls = window.__lastPosSale; if (!ls) return;
  var bar = document.getElementById('posShiftBar') || document.getElementById('screen');
  if (!bar) return;
  var old = document.getElementById('posLastSaleLine'); if (old) old.remove();
  var d = document.createElement('div'); d.id = 'posLastSaleLine';
  d.style.cssText = 'margin:8px 0 0;padding:8px 11px;border-radius:8px;font-size:12.5px;line-height:1.7;border:1px solid ' + (ls.isCash ? '#bbf7d0' : '#f59e0b') + ';background:' + (ls.isCash ? '#f0fdf4' : '#fffbeb') + ';color:' + (ls.isCash ? '#166534' : '#92400e');
  /* v1472: money() بترجّع <bdi> HTML — textContent كان بيطبع الوسم خام للمستخدم. بنشيل الوسوم ونعتمد CSS. */
  d.textContent = 'آخر بيعة: ' + String(money(ls.total)).replace(/<[^>]*>/g,'') + ' · ' + String(ls.method || 'غير محدد') + (ls.no ? (' · ' + ls.no) : '') +
   (ls.isCash ? ' — الدرج بيتحرك بالبيعة دى.' : ' — مش نقدى: الدرج ماتحركش، الفلوس على ' + String(ls.method || 'طريقة غير نقدية') + '.');
  bar.appendChild(d);
 } catch (e) {}
}
/* v1214: نافذة تأكيد قبل ترحيل البيعة — إجمالى + طريقة بالكلام + الخزنة اللى هتستلم. */
function posConfirm(onOk) {
 var ov = document.createElement('div');
 ov.id = 'posConfirmOv';
 ov.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:10000;padding:16px';
 var meth = (window.__posPMName ? window.__posPMName() : '') || 'غير محدد';
 var tre = '';
 try { tre = String((SHIFT && (SHIFT.treasuryName /* عقد مختلط — الاحتياطى مقصود */ || SHIFT.treasury_name)) || (SHIFT && SHIFT.treasuryAccountId) || '') } catch (e) {}
 if (!tre) { try { tre = String(window.__posTreasuryName || '') } catch (e) {} }
 ov.innerHTML = '<div class="card sec" style="background:#fff;border-radius:14px;padding:18px 20px;width:min(460px,96vw)">' +
  '<b style="font-size:16px">تأكيد البيعة</b>' +
  '<div style="margin-top:12px;display:flex;flex-direction:column;gap:8px;font-size:14px">' +
  '<div>الإجمالى: <b style="font-size:18px">' + money(cartTotal()) + '</b></div>' +
  '<div>طريقة الدفع: <b>' + esc(meth) + '</b></div>' +
  '<div>الخزنة: <b>' + (tre ? esc(tre) : 'الخزنة الافتراضية للوردية') + '</b></div>' +
  '<div>عدد السطور: <b>' + CART.length + '</b></div></div>' +
  '<div class="mut" style="font-size:12px;margin-top:10px">البيعة بتترحّل لما تدوس «تأكيد».</div>' +
  '<div style="display:flex;gap:8px;margin-top:14px"><button class="b p" id="posConfirmOk" type="button">تأكيد</button>' +
  '<button class="b" id="posConfirmNo" type="button">رجوع</button></div></div>';
 document.body.appendChild(ov);
 document.getElementById('posConfirmOk').addEventListener('click', function () { ov.remove(); try { onOk() } catch (e) {} });
 document.getElementById('posConfirmNo').addEventListener('click', function () { ov.remove() });
}
async function pay() {
if (BUSY) return;
window.__saleErrMsg = null;
const err = document.getElementById('posErr');
if (err) err.textContent = '';
if (!CART.length) { if (err) err.textContent = 'السلة فاضية. ضيف صنف الأول.'; return; }
if (!SHIFT) { if (err) err.textContent = 'مفيش وردية مفتوحة. افتح وردية الأول.'; return; }
if (!window.__posWh) { if (err) err.textContent = 'مفيش مستودع افتراضي مضبوط لنقطة البيع. اضبطه من «إعدادات نقاط البيع» الأول.'; return; }
/* v1214: مفيش بيع من غير طريقة دفع متختارة — لو القايمة مفيهاش نقدى بتبقى فاضية،
   والبيع يقف ويقول بدل ما ياخد أول صف. */
if (!window.__posPMID || !window.__posPMID()) { if (err) err.textContent = 'اختار طريقة الدفع الأول — مفيش طريقة متختارة.'; return }
/* v1214: قبل ما الفلوس تترحّل، الكاشير يشوف الإجمالى والطريقة بالكلام والخزنة ويأكد. */
if (!window.__posPayConfirmed) {
 posConfirm(function () { window.__posPayConfirmed = true; try { pay(); } finally { window.__posPayConfirmed = false } });
 return;
}
BUSY = true; renderCart();
const btn = document.getElementById('posPay'); if (btn) btn.disabled = true;
try {
const items = CART.map(function (c) { const o = { variant_code: c.code, qty: n0(c.qty), price: n0(c.price) }; if (c.uom) o.uom = c.uom; return o; });
const params = { p_items: items, p_payment_method: (window.__posPMName?window.__posPMName():'كاش'), p_discount: (typeof window.__posDiscAmount === 'function' ? window.__posDiscAmount() : 0), p_warehouse_id: window.__posWh };
if(window.__posPMID){ var _pmid=window.__posPMID(); if(_pmid) params.p_payment_method_id=_pmid; }
const sel = document.getElementById('posCust');
if (sel && sel.value) params.p_customer_id = sel.value;
const res = await SB.rpc('rpc_pos_sale', params);
const row = (Array.isArray(res) ? res[0] : res) || {};
const no = row.saleNumber /* عقد مختلط — الاحتياطى مقصود */ || row.sale_number || row.invoiceNumber /* عقد مختلط — الاحتياطى مقصود */ || row.invoice_number || row.invoiceNo || row.number || null;
const tot = row.total != null ? row.total : cartTotal();
try{window.__lastPosSale={id:String(row.saleId /* عقد مختلط — الاحتياطى مقصود */ ||row.sale_id||row.id||''),no:no?String(no):'',total:tot,at:Date.now(),
 method:(window.__posPMName?window.__posPMName():'كاش'),
 isCash:(function(){try{var id=window.__posPMID?window.__posPMID():null;if(!id)return false;var sel=document.getElementById('posPayMethod');var o=sel?sel.options[sel.selectedIndex]:null;var k=o?String(o.getAttribute('data-kind')||''):'';return k==='نقدى'}catch(e){return false}})()}}catch(_ls){try{window.__swallow&&window.__swallow('L8257',_ls)}catch(_){}}
try{ posLastSaleLine() }catch(_lsl){}

const paid = cartTotal();
const out = document.getElementById('posOut');
if (out) out.innerHTML = '<div class="card sec" style="border:1px solid #bbf7d0;margin-top:12px">' +
'<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><b style="font-size:15px">تم البيع</b><span class="tag2 green">مدفوعة</span></div>' +
'<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:13.5px">' +
'<span style="display:flex;align-items:center;gap:6px">رقم الفاتورة: ' + (no ?
 ('<b id="posSaleNo" dir="ltr" style="font-size:16px;letter-spacing:.4px;user-select:text;-webkit-user-select:text;cursor:text;padding:1px 4px;border-radius:5px;background:#f1f5f9">' + esc(no) + '</b>' +
  '<button type="button" class="b sq g" id="posCopyNo" title="نسخ رقم الفاتورة" aria-label="نسخ رقم الفاتورة" style="padding:0 6px">نسخ</button>')
 : ('<b style="color:#b45309">الرد رجع بدون رقم فاتورة</b>')) + '</span>' +
'<span>الإجمالي: <b>' + money(tot) + '</b></span>' +
'<span>طريقة الدفع: <b>' + esc((window.__posPMName?window.__posPMName():'')||'كاش') + '</b></span>' +
'<span>عدد السطور: <b>' + CART.length + '</b></span>' +
'</div>' +
'<div class="mut" style="font-size:11.5px;margin-top:8px">' + (row.currency ? ('العملة: ' + esc(row.currency) + ' · ') : '') + 'الوردية: ' + txt(row.shiftNo || (SHIFT && SHIFT.shiftNo)) + '</div>' +
'<div style="margin-top:10px"><button type="button" class="b g" id="posVoidLast" style="border-color:#f3b4b4;color:#b91c1c">إلغاء البيعة الأخيرة</button></div></div>';
try{
var cp = document.getElementById('posCopyNo');
if (cp && no) cp.addEventListener('click', function () {
  var done = function () { try { toast('اتنسخ رقم الفاتورة ' + no); } catch(e){try{window.__swallow&&window.__swallow('L8276',e)}catch(_){}} };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(String(no)).then(done, function(){ throw 0; }); return; }
    throw 0;
  } catch (e) {
    try {
      var ta = document.createElement('textarea'); ta.value = String(no); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); done();
    } catch (e2) { toast('مقدرناش ننسخ، حدد الرقم بالماوس'); }
  }
});
}catch(e){try{window.__swallow&&window.__swallow('L8287',e)}catch(_){}}
try{
var _vb=document.getElementById('posVoidLast');
if(_vb&&no)_vb.addEventListener('click',function(){
 var _after=function(){var o2=document.getElementById('posOut');if(o2)o2.innerHTML='';try{refreshPosShiftBar()}catch(e){try{window.__swallow&&window.__swallow('L8291',e)}catch(_){}}};
 var sid=String(row.saleId /* عقد مختلط — الاحتياطى مقصود */ ||row.sale_id||row.id||'');
 if(sid&&typeof window.__askVoidSale==='function'){window.__askVoidSale({id:sid,no:String(no),total:tot},_after);return}
 SB.rpc('rpc_pos_invoices_list',{p_page:1,p_size:5}).then(function(rr){
  var rws=(rr&&rr.rows)||[],hit=null,i;
  for(i=0;i<rws.length;i++){if(String(rws[i].saleNumber||'')===String(no)){hit=rws[i];break}}
  if(!hit&&rws.length)hit=rws[0];
  if(!hit){say('مش لاقي البيعة '+no+' في قايمة مبيعات نقطة البيع — اعمل تحديث');return}
  if(typeof window.__askVoidSale==='function')window.__askVoidSale({id:String(hit.id),no:String(hit.saleNumber||no),total:hit.total},_after);
  else say('زرار الإلغاء مش متاح في النسخة دي');
 }).catch(function(e){say('تعذّر جلب البيعة: '+errText(e))});
});
}catch(e){try{window.__swallow&&window.__swallow('L8303',e)}catch(_){}}
CART = []; renderCart();
say('تم البيع' + (no ? '، ' + no : ''));
try { showSaleReceipt(row, tot); } catch(e){try{window.__swallow&&window.__swallow('L8306',e)}catch(_){}}
await loadProducts(LASTQ);
try { refreshPosShiftBar(); } catch(e){try{window.__swallow&&window.__swallow('L8308',e)}catch(_){}}
} catch (e) {
var _m = rawErr(e) || 'خطأ غير متوقع';
if (err) err.textContent = _m;
window.__saleErrMsg = _m;
try{markSaleError(_m)}catch(x){try{window.__swallow&&window.__swallow('L8313',x)}catch(_){}}
} finally {
BUSY = false; renderCart();
}
}
function showSaleReceipt(row, tot) {
 /* v706c: الرندر القديم (٣ سطور) اتشال من المسار — الإيصال بيترسم من رد rpc_pos_sale بس */
 return;
 var no = row.saleNumber /* عقد مختلط — الاحتياطى مقصود */ || row.sale_number || row.invoiceNumber || '';
 var cur = row.currency || '';
 var rows = [['رقم البيع', no], ['الوردية', row.shiftNo || (SHIFT && SHIFT.shiftNo) || ''], ['الإجمالي', (Number(tot != null ? tot : row.total || 0)).toFixed(2) + (cur ? (' ' + cur) : '')]];
 var html = '<div style="font-family:inherit;direction:rtl"><table style="width:100%;border-collapse:collapse">' +
  rows.map(function (r) { return '<tr><td style="padding:6px 0;border-bottom:1px solid #ccc;color:#666">' + r[0] + '</td><td style="padding:6px 0;border-bottom:1px solid #ccc;text-align:left"><b>' + String(r[1] == null ? '' : r[1]) + '</b></td></tr>'; }).join('') +
  '</table></div><div style="margin-top:12px"><button type="button" class="b g" data-print-receipt="1" style="width:100%;justify-content:center">طباعة الإيصال</button></div>';
 var old = document.getElementById('posReceiptOverlay'); if (old) old.remove();
 var o = document.createElement('div'); o.className = 'over'; o.id = 'posReceiptOverlay';
 o.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="إيصال البيع"><header><h4>إيصال البيع</h4><button data-x aria-label="إغلاق">×</button></header><div class="mb">' + html + '</div></div>';
 document.body.append(o);
 o.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === o || e.target.closest('[data-x]')) o.remove(); });
 var pb = o.querySelector('[data-print-receipt]');
 if (pb) pb.addEventListener('click', function () {
  try {
   var f = document.createElement('iframe');
   f.setAttribute('aria-hidden', 'true');
   f.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:600px;border:0';
   document.body.appendChild(f);
   var d = f.contentWindow.document;
   d.open();
   d.write('<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>إيصال البيع</title><style>body{font-family:Arial,sans-serif;padding:12px;font-size:13px;color:#000;background:#fff}table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #ccc}</style></head><body>' + html.replace(/<button[\s\S]*?<\/button>/, '') + '</body></html>');
   d.close();
   setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch(e){try{window.__swallow&&window.__swallow('L8343',e)}catch(_){}} setTimeout(function () { try { f.parentNode.removeChild(f); } catch(e){try{window.__swallow&&window.__swallow('L8343',e)}catch(_){}} }, 60000); }, 150);
  } catch (e) { try { toast('الطباعة مش متاحة هنا'); } catch(x){try{window.__swallow&&window.__swallow('L8344',x)}catch(_){}} }
 });
}
async function refreshPosShiftBar() {
 try {
  var s = await SB.rpc('rpc_shift_current', {});
  var x = (Array.isArray(s) ? s[0] : s) || {};
  var bar = document.getElementById('posShiftBar'); if (!bar || x.open !== true) return;
  var exp = (x.expectedCashPosOnly != null ? x.expectedCashPosOnly : x.expectedCash);
  var inv = x.invoicesCount;
  var fmt = function (v) { return (v == null) ? 'لم يُسجَّل' : Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  [].slice.call(bar.querySelectorAll('span')).forEach(function (sp) {
   var t = String(sp.textContent || '');
   if (t.indexOf('النقدية المتوقعة') >= 0) { sp.innerHTML = 'النقدية المتوقعة: <b>' + fmt(exp) + '</b>'; }
   else if (t.indexOf('عدد الفواتير') >= 0) { sp.innerHTML = 'عدد الفواتير: <b>' + (inv == null ? 'لم يُسجَّل' : inv) + '</b>'; }
  });
 } catch(e){try{window.__swallow&&window.__swallow('L8360',e)}catch(_){}}
}
function closeShiftModal() {
const old = document.getElementById('posCloseBox'); if (old) old.remove();
const w = document.createElement('div'); w.id = 'posCloseBox';
w.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;z-index:9999;padding:24px 12px;overflow:auto';
w.innerHTML = '<div class="card sec" style="background:var(--card,#fff);border-radius:14px;padding:18px 20px;width:min(520px,96vw)">' +
'<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px"><b style="font-size:15px">إقفال الوردية</b>' +
'<button class="b" data-pos-close="1" type="button">إغلاق</button></div>' +
'<div class="mut" style="font-size:12.5px;margin-bottom:12px">اكتب المبلغ المعدود فى الدرج. الفرق = المعدود − المتوقع.</div>' +
'<div class="field2" style="margin-bottom:10px"><label>المبلغ المعدود *</label><input class="ctl" id="posCounted" inputmode="decimal" placeholder="0.00"></div>' +
'<div class="mut" id="posDiff" style="min-height:20px;font-size:13px"></div>' +
'<div class="mut" id="posCloseErr" style="color:var(--red);min-height:18px"></div>' +
'<div style="margin-top:8px"><button class="b p" id="posCloseGo" type="button" disabled>تأكيد الإقفال</button></div></div>';
document.body.appendChild(w);
const counted = w.querySelector('#posCounted'), go = w.querySelector('#posCloseGo'), diff = w.querySelector('#posDiff'), err = w.querySelector('#posCloseErr');
const expected = isNum(SHIFT && SHIFT.expectedCash) ? Number(SHIFT.expectedCash) : null;
function paint() {
const v = Number(String(counted.value || '').replace(/,/g, ''));
if (!isFinite(v) || String(counted.value || '').trim() === '') { diff.innerHTML = '<span class="mut">المتوقع: ' + (expected === null ? 'لم يُسجَّل' : money(expected)) + '</span>'; go.disabled = true; return; }
go.disabled = false;
if (expected === null) { diff.innerHTML = '<span class="mut">المتوقع مش مسجل فى الوردية، مش هقدر أحسب الفرق.</span>'; return; }
const d = v - expected;
diff.innerHTML = '<span class="mut" style="font-size:11px">تقديرى قبل الحفظ</span><br><span>المتوقع: <b>' + money(expected) + '</b> · المعدود: <b>' + money(v) + '</b> · الفرق: <b style="color:' + (Math.abs(d) < 0.005 ? '#15803d' : '#b91c1c') + '">' + money(d) + '</b></span>' + (Math.abs(d) < 0.005 ? '' : '<div style="color:#b91c1c;font-size:12px;margin-top:4px">فيه فرق فى الخزنة.</div>');
}
counted.addEventListener('input', paint); paint();
w.addEventListener('click', function (e) { if (e.target === w || (e.target.closest && e.target.closest('[data-pos-close]'))) w.remove(); });
go.addEventListener('click', async function () {
if (BUSY) return;
const v = Number(String(counted.value || '').replace(/,/g, ''));
if (!isFinite(v)) { err.textContent = 'المبلغ المعدود لازم يكون رقم.'; return; }
BUSY = true; go.disabled = true; err.textContent = '';
try {
const res = await SB.rpc('rpc_shift_close', { p_shift_id: (SHIFT && (SHIFT.id || SHIFT.shift_id)) || null, p_closing_balance: v, p_notes: 'إقفال من شاشة نقطة البيع' });
const r = (Array.isArray(res) ? res[0] : res) || {};
w.remove();
const exp = (r.expectedCash != null ? r.expectedCash : expected);
const got = (r.closingBalance != null ? r.closingBalance : v);
const dfr = (r.difference != null ? r.difference : null);
const un = r.unassignedMovements || null;
const out = document.getElementById('posOut');
if (out) out.innerHTML = '<div class="card sec" style="border:1px solid #bbf7d0;margin-top:12px"><b style="font-size:15px">اتقفلت الوردية ' + txt(r.shift_number /* عقد مختلط — الاحتياطى مقصود */ || r.shiftNumber || '') + '</b>' +
'<div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px;font-size:13.5px">' +
'<span>المتوقع: <b>' + (isNum(exp) ? money(exp) : 'لم يُسجَّل') + '</b></span>' +
'<span>المعدود: <b>' + money(got) + '</b></span>' +
'<span>الفرق: <b style="color:' + (isNum(dfr) && Math.abs(n0(dfr)) >= 0.005 ? '#b91c1c' : '#15803d') + '">' + (isNum(dfr) ? money(dfr) : 'لم يُسجَّل') + '</b></span>' +
'</div>' +
(r.differenceJournalId ? '<div class="mut" style="font-size:12px;margin-top:8px">اتعمل قيد فرق الوردية.</div>' : '') +
(un && n0(un.count) > 0 ? '<div style="margin-top:8px;color:#b45309;font-size:12.5px">فيه ' + esc(String(un.count)) + ' حركة على نفس الخزنة مش مختومة بالوردية' + (isNum(un.amount) ? ' بإجمالي ' + money(un.amount) : '') + '.</div>' : '') +
'</div>';
say('اتقفلت الوردية');
await refreshShift();
} catch (e) {
err.textContent = rawErr(e) || 'خطأ غير متوقع';
go.disabled = false;
} finally { BUSY = false; }
});
}
function ensureOpenBalField() {
if (typeof ROUTE === 'undefined' || ROUTE !== 'pos-opening-new') return;
if (document.getElementById('posOpenBal')) return;
const host = document.querySelector('#screen .cols') || document.querySelector('#screen .card.sec');
if (!host) return;
const w = document.createElement('div');
w.className = 'field2';
w.innerHTML = '<label>الرصيد الافتتاحى *</label><input class="ctl" id="posOpenBal" inputmode="decimal" placeholder="0.00"><small class="mut" style="font-size:11px">المبلغ اللى فى الدرج أول الوردية</small>';
host.appendChild(w);
}
try {
const mo2 = new MutationObserver(function () { ensureOpenBalField(); });
const st2 = function () { const sc = document.getElementById('screen'); if (sc) { mo2.observe(sc, { childList: true, subtree: true }); ensureOpenBalField(); } else setTimeout(st2, 200); };
st2();
} catch(e){try{window.__swallow&&window.__swallow('L8432',e)}catch(_){}}

/* v1541: شاشة البيع القديمة اتشالت — المسار بقى يعرض ملف سيف (شوف v1540pos) */

/* v1638: عيب 30 — الشاشة كانت بتنادي wire(..., INVOICES) وINVOICES غير معرّفة أصلاً، فمفيش أي طلب للفواتير. */
/* v1696 (عيب ٩٢): نفس عيب 30 بالحرف — الشاشة كانت بتنادي wire(..., CLOSINGS) وTERMINALS
   وكلاهما غير معرّف في الملف، فالكود يرمى ReferenceError والقائمة تفضل فاضية للأبد.
   الدالة هنا بتحمّل الإقفالات من rpc_shift_closings_list مباشرة. */
window.__posClosingsLoad = function(){
  var host=document.getElementById('pcRows'); if(!host)return;
  function val(k){ var e=document.querySelector('[data-posf="'+k+'"]'); return e?String(e.value||'').trim():''; }
  function money(v){ try{ return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) }catch(e){ return String(v) } }
  function dt(v){ try{ if(!v)return '—'; var x=new Date(v); return x.toLocaleDateString('en-GB')+' '+x.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}) }catch(e){ return String(v||'—') } }
  host.innerHTML='<tr><td colspan="11" class="mut" style="text-align:center">بيتم التحميل…</td></tr>';
  if(!window.SB||typeof SB.rpc!=='function'){
    host.innerHTML='<tr><td colspan="11" style="text-align:center;color:#b91c1c">تعذّر تحميل الإقفالات — الاتصال بالسيرفر مش جاهز. جرّب تحديث الصفحة.</td></tr>';
    return;
  }
  SB.rpc('rpc_shift_closings_list',{p_from:val('from')||null,p_to:val('to')||null,p_terminal_id:null,p_page:1,p_size:50}).then(function(res){
    var rows=(res&&(res.rows||res.data))||[];
    var st=document.getElementById('pcStats');
    if(st){
      var t=(res&&res.totals)||{};
      st.innerHTML='<div class="kpi"><b>'+rows.length+'</b><span>إقفالات في الفترة</span></div>'
        +'<div class="kpi"><b>'+money(t.difference_total||0)+'</b><span>إجمالي الفروق</span></div>'
        +'<div class="kpi"><b>'+String(t.zero_difference||0)+'</b><span>فروقها صفر</span></div>';
    }
    if(!rows.length){
      host.innerHTML='<tr><td colspan="11" class="mut" style="text-align:center;padding:18px">لا توجد إقفالات في الفترة المحددة.</td></tr>';
      return;
    }
    host.innerHTML=rows.map(function(r){
      var diff=Number(r.difference||0);
      var color=diff===0?'':(diff>0?'color:#b45309':'color:#b91c1c');
      return '<tr>'
        +'<td dir="ltr">'+String(r.closeNo||'—')+'</td>'
        +'<td dir="ltr">'+String(r.shiftNo||'—')+'</td>'
        +'<td dir="ltr">'+dt(r.closedAt)+'</td>'
        +'<td>'+String(r.cashierName||'—')+'</td>'
        +'<td dir="ltr">'+money(r.expectedCash)+'</td>'
        +'<td dir="ltr">'+money(r.countedCash)+'</td>'
        +'<td dir="ltr">'+money(r.salesCash)+'</td>'
        +'<td dir="ltr">'+money(r.cashIn)+'</td>'
        +'<td dir="ltr" style="'+color+'">'+money(r.difference)+'</td>'
        +'<td dir="ltr">'+String(r.invoicesCount==null?'—':r.invoicesCount)+'</td>'
        +'<td>'+String(r.terminalName||'—')+'</td>'
        +'</tr>';
    }).join('');
  }).catch(function(e){
    host.innerHTML='<tr><td colspan="11" style="text-align:center;color:#b91c1c">تعذّر تحميل الإقفالات: '+String((e&&(e.message||e.details))||e)+'</td></tr>';
  });
};
/* v1696: ونفس الحكاية لشاشة الأجهزة (TERMINALS غير معرّفة). */
window.__posTerminalsLoad = function(){
  var host=document.getElementById('ptRows'); if(!host)return;
  function money(v){ try{ return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) }catch(e){ return String(v) } }
  host.innerHTML='<tr><td colspan="6" class="mut" style="text-align:center">بيتم التحميل…</td></tr>';
  if(!window.SB||typeof SB.rpc!=='function'){ host.innerHTML='<tr><td colspan="6" style="text-align:center;color:#b91c1c">الاتصال بالسيرفر مش جاهز.</td></tr>'; return; }
  SB.rpc('rpc_pos_terminals_list',{p_search:null,p_active:null,p_page:1,p_size:50}).then(function(res){
    var rows=(res&&(res.rows||res.data))||[];
    if(!rows.length){ host.innerHTML='<tr><td colspan="6" class="mut" style="text-align:center;padding:18px">لا توجد أجهزة مسجلة.</td></tr>'; return; }
    host.innerHTML=rows.map(function(r){
      return '<tr><td dir="ltr">'+String(r.code||'—')+'</td><td>'+String(r.name||'—')+'</td>'
        +'<td>'+String(r.warehouseName||'—')+'</td><td>'+String(r.treasuryName||'—')+'</td>'
        +'<td>'+String(r.isActive===false?'موقوف':'شغال')+'</td><td dir="ltr">'+money(r.openingBalance)+'</td></tr>';
    }).join('');
  }).catch(function(e){
    host.innerHTML='<tr><td colspan="6" style="text-align:center;color:#b91c1c">تعذّر تحميل الأجهزة: '+String((e&&(e.message||e.details))||e)+'</td></tr>';
  });
};
window.__posInvoicesLoad = function(){
  var host=document.getElementById('piRows'); if(!host)return;
  function val(k){ var e=document.querySelector('[data-posf="'+k+'"]'); return e?String(e.value||'').trim():''; }
  function money(v){ try{ return Number(v||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) }catch(e){ return String(v) } }
  function d(v){ try{ if(!v)return '—'; var x=new Date(v); return x.toLocaleDateString('en-GB')+' '+x.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}) }catch(e){ return String(v||'—') } }
  var args={p_terminal_id:null,p_shift_id:null,p_from:val('from')||null,p_to:val('to')||null,p_payment_method:val('method')||null,p_page:1,p_size:50};
  host.innerHTML='<tr><td colspan="9" class="mut" style="text-align:center">بيتم التحميل…</td></tr>';
  if(!window.SB||typeof SB.rpc!=='function'){
    host.innerHTML='<tr><td colspan="9" style="text-align:center;color:#b91c1c">تعذّر تحميل الفواتير — الاتصال بالسيرفر مش جاهز. جرّب تحديث الصفحة.</td></tr>';
    return;
  }
  SB.rpc('rpc_pos_invoices_list',args).then(function(res){
    var rows=(res&&(res.rows||res.data))||[];
    var stats=document.getElementById('piStats');
    if(stats){
      var tot=rows.reduce(function(s,r){return s+Number(r.total||0)},0);
      stats.innerHTML='<div class="kpi"><b>'+rows.length+'</b><span>فواتير في الفترة</span></div><div class="kpi"><b>'+money(tot)+'</b><span>إجمالي المبالغ</span></div>';
    }
    if(!rows.length){
      host.innerHTML='<tr><td colspan="9" class="mut" style="text-align:center;padding:18px">لا توجد فواتير في الفترة المحددة.</td></tr>';
      return;
    }
    host.innerHTML=rows.map(function(r){
      var st=r.isVoided?'ملغاة':(r.docStatus||'مدفوعة');
      var pay=r.paymentMethod||r.paymentKind||'—';
      return '<tr>'
        +'<td dir="ltr" style="white-space:nowrap;min-width:150px">'+String(r.saleNumber||r.invoiceNumber||'—')+'</td>'
        +'<td dir="ltr">'+d(r.saleDate)+'</td>'
        +'<td>'+String(r.customerName||'عميل نقدي')+'</td>'
        +'<td dir="ltr">'+money(r.total)+'</td>'
        +'<td>'+String(pay)+'</td>'
        +'<td>'+st+'</td>'
        +'<td dir="ltr">'+String(r.shiftNo||'—')+'</td>'
        +'<td>'+String(r.terminalName||'—')+'</td>'
        +'<td><button class="b" type="button" data-posret="'+String(r.id)+'" data-posret-no="'+String(r.saleNumber||'')+'">مرتجع</button></td>'
        +'</tr>';
    }).join('');
  }).catch(function(e){
    var msg=(e&&(e.message||e.details))||String(e);
    host.innerHTML='<tr><td colspan="9" style="text-align:center;color:#b91c1c">تعذّر تحميل الفواتير: '+String(msg).slice(0,160)+'</td></tr>';
    try{ if(typeof toast==='function')toast('تعذّر تحميل فواتير نقاط البيع',1) }catch(_){}
  });
};
document.addEventListener('change',function(e){
  var t=e.target; if(!t||!t.getAttribute)return;
  if(t.getAttribute('data-posf')!==null){ try{ window.__posInvoicesLoad() }catch(_){} }
},true);
PAGES['pos-invoices'] = {
t: 'فواتير نقاط البيع', sec: 'نقاط البيع', up: 'pos-opening',
html: () => '<div data-form><div class="phead"><div class="ptitle"><div><h2>فواتير نقاط البيع</h2><small>كل فاتورة خرجت من الكاشير</small></div></div><div class="acts"></div></div>' +
'<div class="stats2" id="piStats"></div>' +
'<div class="card sec"><div class="bar2" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">' +
'<div><label class="mut" style="font-size:11.5px">من تاريخ</label><input class="ctl" type="date" lang="ar-EG" data-posf="from"></div>' +
'<div><label class="mut" style="font-size:11.5px">إلى تاريخ</label><input class="ctl" type="date" lang="ar-EG" data-posf="to"></div>' +
'<div><label class="mut" style="font-size:11.5px">طريقة الدفع</label><select class="ctl" data-posf="method"><option value="">الكل</option><option value="كاش">كاش</option><option value="آجل">آجل</option></select></div>' +
'</div><div class="tw"><table style="width:100%;min-width:900px"><thead><tr><th>رقم الفاتورة</th><th>التاريخ</th><th>العميل</th><th>الإجمالي</th><th>الدفع</th><th>الحالة</th><th>الوردية</th><th>الجهاز</th><th>إجراء</th></tr></thead><tbody id="piRows"></tbody></table></div>' +
'<div class="mut" id="piPage" style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"></div></div></div>',
after: () => window.__posInvoicesLoad()
};

PAGES['pos-closing'] = {
t: 'قيود إقفال نقطة البيع', sec: 'نقاط البيع', up: 'pos-opening',
html: () => '<div data-form><div class="phead"><div class="ptitle"><div><h2>إقفالات الورديات</h2><small>المتوقع والمعدود والفرق لكل وردية</small></div></div><div class="acts"></div></div>' +
'<div class="stats2" id="pcStats"></div>' +
'<div class="card sec"><div class="bar2" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">' +
'<div><label class="mut" style="font-size:11.5px">من تاريخ</label><input class="ctl" type="date" lang="en-GB" data-posf="from"></div>' +
'<div><label class="mut" style="font-size:11.5px">إلى تاريخ</label><input class="ctl" type="date" lang="en-GB" data-posf="to"></div>' +
'</div><div class="tw"><table style="width:100%;min-width:960px"><thead><tr><th>رقم الإقفال</th><th>الوردية</th><th>التاريخ</th><th>الكاشير</th><th>المتوقع</th><th>المعدود</th><th>صافي مبيعات كاش</th><th>إجمالي داخل الخزنة</th><th>الفرق</th><th>الفواتير</th><th>الجهاز</th></tr></thead><tbody id="pcRows"></tbody></table></div>' +
'<div class="mut" id="pcPage" style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"></div></div></div>',
after: () => window.__posClosingsLoad()
};

PAGES['pos-profiles'] = {
t: 'ملفات نقاط البيع', sec: 'نقاط البيع', up: 'pos-opening',
html: () => '<div data-form><div class="phead"><div class="ptitle"><div><h2>أجهزة نقطة البيع</h2><small>الأجهزة ووردياتها المفتوحة</small></div></div><div class="acts"></div></div>' +
'<div class="stats2" id="ptStats"></div>' +
'<div class="card sec"><div class="bar2" style="margin-bottom:10px"><input class="ctl" data-posf="search" placeholder="بحث بالاسم أو الكود" style="max-width:260px"></div>' +
'<div class="tw"><table style="width:100%;min-width:900px"><thead><tr><th>الكود</th><th>الاسم</th><th>الحالة</th><th>وردية مفتوحة</th><th>جلسات</th><th>المخزن</th><th>الخزنة</th><th>بادئة الفاتورة</th></tr></thead><tbody id="ptRows"></tbody></table></div>' +
'<div class="mut" id="ptPage" style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"></div></div></div>',
after: () => window.__posTerminalsLoad()
};
})();

;

/* ---- v211: مشاركة كشف حساب العميل بلينك ---- */
(() => {
let LINKS = [], CUSTS = [], BUSY = false;
const esc = v => v == null ? '' : String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rowsOf = r => window.__rowsOf(r);
const txt = v => (v == null || String(v).trim() === '') ? 'لم يُسجَّل' : esc(v);
const say = t => { try { toast(t); } catch(e){try{window.__swallow&&window.__swallow('L8721',e)}catch(_){}} };
function rawErr(e) { return (e && e.message) ? String(e.message) : String(e || ''); }
function errText(e) {
const raw = rawErr(e);
if (/does not exist|PGRST202|schema cache|42883/i.test(raw)) return 'دالة مشاركة الكشف مش موجودة على قاعدة البيانات';
if (/permission denied|42501/i.test(raw)) return 'مش عندك صلاحية العرض (محتاج Sales/عرض)';
if (/Failed to fetch|network|timeout/i.test(raw)) return 'الاتصال بقاعدة البيانات اتقطع، جرّب تاني';
return raw || 'خطأ غير متوقع';
}
function fullLink(path) {
const origin = (window.location && window.location.origin) ? window.location.origin : '';
const p = String(path || '');
if (!p) return '';
if (p.indexOf('http') === 0) return p;
/* v1674: لينك كشف العميل كان بيطلع 404 — كان بيتبني على أصل الموقع (origin + /statement)
   والصفحة دي مش موجودة. بقى يوجه على share.html اللي في نفس مجلد التطبيق. */
let dir = '/';
try { dir = String(window.location.pathname || '/').replace(/[^/]*$/, ''); } catch (e) { dir = '/'; }
if (!dir || dir.charAt(0) !== '/') dir = '/' + dir;
const m = p.match(/^\/?statement(?:\?(.*))?$/i);
if (m) {
  const q = m[1] || '';
  const tk = (q.match(/(?:^|&)(?:t|token)=([^&]+)/) || [])[1] || '';
  return origin + dir + 'share.html?s=1' + (tk ? '&t=' + tk : '');
}
return origin + dir + p.replace(/^\/+/, '');
}
function renderLinks() {
const tb = document.getElementById('stRows');
if (!tb) return;
if (!LINKS.length) { tb.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:16px">مفيش لينكات اتولدت فى الجلسة دى. اعمل واحد من فوق.</td></tr>'; return; }
tb.innerHTML = LINKS.map(function (l, i) {
return '<tr><td>' + txt(l.customer) + '</td>' +
'<td><bdi dir="ltr" style="font-size:11.5px;word-break:break-all">' + esc(l.url) + '</bdi></td>' +
'<td>' + txt(l.expires) + '</td>' +
'<td>' + (l.maxViews == null ? 'بدون حد' : esc(String(l.maxViews))) + '</td>' +
'<td><button class="b" data-st-copy="' + i + '" type="button">نسخ</button> <button class="b" data-st-revoke="' + i + '" type="button" style="color:var(--red)">إلغاء اللينك</button></td></tr>';
}).join('');
}
async function loadCustomers() {
const sel = document.getElementById('stCust');
if (!sel) return;
try {
const res = await SB.rpc('rpc_customers_list', { p_search: null, p_page: 1, p_size: 500 });
CUSTS = rowsOf(res);
sel.innerHTML = '<option value="">اختر العميل</option>' + CUSTS.map(function (c) {
return '<option value="' + esc(c.id) + '" data-phone="' + esc(c.mobile_no || c.phone || '') + '">' + esc(c.name || '') + (c.mobile_no ? ' · ' + esc(c.mobile_no) : '') + '</option>';
}).join('');
} catch (e) {
sel.innerHTML = '<option value="">مش قادر أجيب العملاء</option>';
}
}
async function create() {
if (BUSY) return;
const err = document.getElementById('stErr');
if (err) err.textContent = '';
const sel = document.getElementById('stCust');
const custId = sel ? String(sel.value || '') : '';
const phoneEl = document.getElementById('stPhone');
const phone = phoneEl ? String(phoneEl.value || '').trim() : '';
const from = window.__DT ? window.__DT.iso(document.getElementById('stFrom')) : String((document.getElementById('stFrom') || {}).value || '');
const to = window.__DT ? window.__DT.iso(document.getElementById('stTo')) : String((document.getElementById('stTo') || {}).value || '');
const daysEl = document.getElementById('stDays');
const days = daysEl && String(daysEl.value || '').trim() !== '' ? Number(daysEl.value) : 7;
const viewsEl = document.getElementById('stViews');
const views = viewsEl && String(viewsEl.value || '').trim() !== '' ? Number(viewsEl.value) : null;
if (!custId && !phone) { if (err) err.textContent = 'اختار العميل من القايمة أو اكتب تليفونه. الاسم لوحده مش كفاية.'; return; }
BUSY = true;
const btn = document.getElementById('stCreate'); if (btn) btn.disabled = true;
try {
const res = await SB.rpc('rpc_customer_statement_link_create', {
p_customer_phone: phone || null,
p_customer_name: null,
p_from: from || null,
p_to: to || null,
p_valid_days: isFinite(days) ? days : 7,
p_customer_id: custId || null,
p_max_views: views
});
const d = (res && typeof res === 'object' && !Array.isArray(res)) ? res : {};
const path = d.path || (d.token ? '/statement?t=' + d.token : '');
const url = fullLink(path);
if (!url) throw new Error('الرد مفيهوش لينك');
const opt = sel && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex] : null;
LINKS.unshift({ token: d.token || '', url: url, expires: d.expires_at || '', maxViews: d.max_views != null ? d.max_views : views, customer: opt && opt.value ? String(opt.textContent || '').split(' · ')[0] : (phone || '') });
renderLinks();
const out = document.getElementById('stOut');
if (out) out.innerHTML = '<div class="card sec" style="border:1px solid #bbf7d0;margin-top:12px"><b style="font-size:15px">اللينك جاهز</b>' +
'<div style="margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><bdi dir="ltr" style="font-size:12.5px;word-break:break-all">' + esc(url) + '</bdi>' +
'<button class="b" data-st-copy="0" type="button">نسخ اللينك</button></div>' +
'<div class="mut" style="font-size:12px;margin-top:8px">ينتهى: ' + txt(d.expires_at) + ' · أقصى مشاهدات: ' + (d.max_views == null ? 'بدون حد' : esc(String(d.max_views))) + '</div>' +
'<div class="mut" style="font-size:11.5px;margin-top:6px">اللينك ده بيفتح كشف العميل من غير تسجيل دخول. أى حد معاه اللينك يشوفه، فابعته للعميل بس.</div></div>';
say('اتعمل لينك كشف الحساب');
} catch (e) {
if (err) err.textContent = rawErr(e) || 'خطأ غير متوقع';
} finally { BUSY = false; if (btn) btn.disabled = false; }
}
function copyIdx(i) {
const l = LINKS[i]; if (!l) return;
try {
if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(l.url); say('اتنسخ اللينك'); return; }
} catch(e){try{window.__swallow&&window.__swallow('L8810',e)}catch(_){}}
const ta = document.createElement('textarea'); ta.value = l.url; document.body.appendChild(ta); ta.select();
try { document.execCommand('copy'); say('اتنسخ اللينك'); } catch(e2){try{window.__swallow&&window.__swallow('L8812',e2)}catch(_){}}
ta.remove();
}
async function revoke(i) {
const l = LINKS[i]; if (!l) return;
if (!l.token) { say('اللينك ده مش فيه توكن، مش هينفع يتلغى'); return; }
try {
const r = await SB.rpc('rpc_customer_statement_link_revoke', { p_token: l.token });
const ok = r && (r.revoked === true || r.ok === true);
LINKS.splice(i, 1); renderLinks();
say(ok ? 'اتلغى اللينك، بقى ميت' : 'الرد مش بيقول إن اللينك اتلغى');
const out = document.getElementById('stOut');
if (out && ok) out.innerHTML = '<div class="card sec" style="margin-top:12px">اتلغى اللينك، ومبقاش يفتح عند العميل.</div>';
} catch (e) {
const err = document.getElementById('stErr');
if (err) err.textContent = rawErr(e) || 'خطأ غير متوقع';
}
}
PAGES['statement-share'] = {
t: 'مشاركة كشف الحساب', sec: 'المبيعات', up: 'customers',
html: () => '<div data-form><div class="phead"><div class="ptitle"><div><h2>مشاركة كشف حساب</h2><small>لينك للعميل يفتح كشفه من غير تسجيل دخول</small></div></div><div class="acts"></div></div>' +
'<div class="card sec" style="margin-bottom:12px"><div class="cols" style="--n:3">' +
'<div class="field2"><label>العميل</label><select class="ctl" id="stCust"><option value="">اختر العميل</option></select></div>' +
'<div class="field2"><label>أو تليفون العميل</label><input class="ctl" id="stPhone" inputmode="tel" placeholder="01xxxxxxxxx"></div>' +
'<div class="field2"><label>صلاحية اللينك (أيام)</label><input class="ctl" id="stDays" inputmode="numeric" value="7"></div>' +
'<div class="field2"><label>من تاريخ</label><input class="ctl" type="date" lang="en-GB" id="stFrom"></div>' +
'<div class="field2"><label>إلى تاريخ</label><input class="ctl" type="date" lang="en-GB" id="stTo"></div>' +
'<div class="field2"><label>أقصى عدد مشاهدات</label><input class="ctl" id="stViews" inputmode="numeric" placeholder="بدون حد"></div>' +
'</div><div class="mut" id="stErr" style="color:var(--red);min-height:18px;margin-top:8px"></div>' +
'<div style="margin-top:6px"><button class="b p" id="stCreate" type="button">إنشاء لينك</button></div></div>' +
'<div id="stOut"></div>' +
'<div class="card sec"><div class="top"><h4>لينكات الجلسة</h4><small class="mut">اللينكات اللى عملتها دلوقتى</small></div>' +
'<div class="tw"><table style="width:100%;min-width:820px"><thead><tr><th>العميل</th><th>اللينك</th><th>ينتهى</th><th>مشاهدات</th><th></th></tr></thead><tbody id="stRows"></tbody></table></div></div></div>',
after: function () {
loadCustomers();
renderLinks();
const b = document.getElementById('stCreate'); if (b) b.addEventListener('click', create);
const host = document.getElementById('screen');
if (host) host.addEventListener('click', function (e) {
const c = e.target.closest && e.target.closest('[data-st-copy]');
if (c) { copyIdx(Number(c.getAttribute('data-st-copy'))); return; }
const r = e.target.closest && e.target.closest('[data-st-revoke]');
if (r) { revoke(Number(r.getAttribute('data-st-revoke'))); }
});
}
};
})();

;

/* v212: لوجو الشركة (data URL)، رفع ومعاينة وحفظ وعرض */
(function(){
var MAX=200*1024;
var OK={'image/png':1,'image/jpeg':1,'image/webp':1,'image/svg+xml':1};
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L8865',e)}catch(_){}}
/* v1082: بوابة واحدة للتوست — كل الطباعة تعدى على window.toast عشان الـdedupe تشتغل */
if(typeof window.toast==='function')window.toast(m);}
function esc(s){return String(s==null?'':s).replace(/"/g,'&quot;')}
function paintPrev(){
var box=document.getElementById('coLogoPrev');if(!box)return;
var u=window.__coLogo;
box.innerHTML=u?('<img alt="لوجو الشركة" src="'+esc(u)+'" style="max-width:100%;max-height:100%;object-fit:contain">'):'<span class="mut" style="font-size:11px">مفيش لوجو</span>';
var st=document.getElementById('coLogoState');
if(st)st.textContent=u?'جاهز للحفظ':'لم يُسجَّل';
}
function paintChrome(){
var u=window.__coLogo||null;
var lg=document.querySelector('aside .logo');
if(lg){if(u){lg.style.backgroundImage='url("'+String(u).replace(/"/g,'%22')+'")';lg.style.backgroundSize='contain';lg.style.backgroundPosition='center';lg.style.backgroundRepeat='no-repeat'}else{lg.style.backgroundImage='none'}}
var hd=document.querySelector('header');
if(hd){var im=hd.querySelector('.co-logo');
if(u){if(!im){im=document.createElement('img');im.className='co-logo';im.alt='لوجو الشركة';im.style.cssText='height:30px;width:auto;max-width:120px;object-fit:contain;margin-inline-end:8px';hd.insertBefore(im,hd.firstChild)}im.src=u}else if(im){im.remove()}}
var pg=document.querySelector('.page');
if(pg){var pl=pg.querySelector('.co-print-logo');
if(u){if(!pl){pl=document.createElement('img');pl.className='co-print-logo';pl.alt='لوجو الشركة';pl.style.cssText='display:none;height:56px;width:auto;max-width:200px;object-fit:contain;margin:0 0 12px';pg.insertBefore(pl,pg.firstChild)}pl.src=u}else if(pl){pl.remove()}}
}
window.__coLogoPaint=function(){try{paintPrev()}catch(e){try{window.__swallow&&window.__swallow('L8886',e)}catch(_){}}try{paintChrome()}catch(e){try{window.__swallow&&window.__swallow('L8886',e)}catch(_){}}};
var MAXOUT=60*1024;
var OKT={'image/png':1,'image/jpeg':1,'image/webp':1,'image/svg+xml':1,'image/gif':1,'image/bmp':1,'image/avif':1,'image/tiff':1};
function fmtB(n){if(n<1024)return n+' بايت';if(n<1048576)return Math.round(n/1024)+' كيلوبايت';return (n/1048576).toFixed(1)+' ميجا'}
function readFile(f){return new Promise(function(res,rej){var fr=new FileReader();fr.onload=function(){res(String(fr.result||''))};fr.onerror=rej;fr.readAsDataURL(f)})}
function loadImg(src){return new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=src})}
function toBlob(cv,type,q){return new Promise(function(res){try{cv.toBlob(function(b){res(b)},type,q)}catch(e){res(null)}})}
/* v1484: blobUrl اتشالت — دالة ميتة. */
function dataBytes(u){var b=(String(u).split(',')[1]||'');return Math.round(b.length*3/4)}
function compress(f){
return readFile(f).then(function(orig){
if(f.type==='image/svg+xml'&&f.size<=MAXOUT)return {url:orig,note:'SVG زى ما هو، '+fmtB(f.size)};
return loadImg(orig).then(function(img){
var sizes=[1024,768,512,384,256],out=null;
var W=img.naturalWidth||img.width||1024,H=img.naturalHeight||img.height||1024;
for(var si=0;si<sizes.length&&!out;si++){
var sc=Math.min(1,sizes[si]/Math.max(W,H));
var w=Math.max(1,Math.round(W*sc)),h=Math.max(1,Math.round(H*sc));
var cv=document.createElement('canvas');cv.width=w;cv.height=h;
var cx=cv.getContext('2d');cx.clearRect(0,0,w,h);cx.drawImage(img,0,0,w,h);
var qs=[0.92,0.85,0.78,0.7,0.62,0.54,0.46,0.4];
for(var qi=0;qi<qs.length;qi++){
var u=cv.toDataURL('image/webp',qs[qi]);
if(u.indexOf('data:image/webp')!==0)break;
var b=dataBytes(u);
if(b<=MAXOUT){out={url:u,bytes:b,mime:'WebP',w:w,h:h};break}
}
if(!out){
var uj=cv.toDataURL('image/jpeg',0.85);
if(uj.indexOf('data:image/jpeg')===0&&dataBytes(uj)<=MAXOUT)out={url:uj,bytes:dataBytes(uj),mime:'JPEG',w:w,h:h};
}
}
if(!out)return {url:orig,note:'مقدرناش نصغّرها، رفعنا الأصلية '+fmtB(f.size)};
return {url:out.url,note:'اتصغّرت من '+fmtB(f.size)+' لـ'+fmtB(out.bytes)+' ('+out.mime+' '+out.w+'×'+out.h+')'};
});
});
}
document.addEventListener('change',async function(e){
var inp=e.target;
if(!inp||inp.id!=='coLogoFile')return;
var f=inp.files&&inp.files[0];if(!f)return;
if(!(f.type&&OKT[f.type])){say('الملف مش صورة، المسموح PNG أو JPG أو WEBP أو SVG');inp.value='';return}
var st0=document.getElementById('coLogoState');if(st0)st0.textContent='بيتصغّر…';
try{
var __p=compress(f);window.__coLogoP=__p;
var r=await __p;
window.__coLogo=r.url;window.__coLogoDirty=true;window.__coLogoPaint();
var st=document.getElementById('coLogoState');if(st)st.textContent=r.note+' · جاهز للحفظ';
say('اللوجو اتجهز: '+r.note);
}catch(err){
var st2=document.getElementById('coLogoState');if(st2)st2.textContent='مقدرناش نقرا الصورة';
say('مقدرناش نقرا الصورة');
}
},true);
document.addEventListener('click',function(e){
var b=e.target.closest?e.target.closest('[data-act="cologo-pick"],[data-act="cologo-rm"]'):null;
if(!b)return;e.preventDefault();
if(b.dataset.act==='cologo-pick'){var i=document.getElementById('coLogoFile');if(i)i.click();return}
window.__coLogo=null;window.__coLogoDirty=true;var inp=document.getElementById('coLogoFile');if(inp)inp.value='';window.__coLogoPaint();say('اللوجو اتشال، اضغط حفظ');
},true);
function hook(){
if(!window.SB||typeof SB.rpc!=='function')return setTimeout(hook,300);
if(SB.rpc.__lg)return;
var o=SB.rpc;
var w=function(n){var p=o.apply(this,arguments);
if(n==='rpc_company_get'&&p&&p.then){p.then(function(d){if(d&&(d.logo_url!=null||d.logoUrl!=null)){window.__coLogo=(d.logo_url!=null?d.logo_url:d.logoUrl)||null;window.__coLogoPaint()}}).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}})}
return p};
w.__lg=1;SB.rpc=w;
try{SB.rpc('rpc_company_get',{}).then(function(d){if(d){window.__coLogo=(d.logo_url!=null?d.logo_url:(d.logoUrl!=null?d.logoUrl:null))||null;window.__coLogoPaint()}}).catch(function(e){try{window.__swallow&&window.__swallow('silent',e)}catch(_){}})}catch(e){try{window.__swallow&&window.__swallow('L8954',e)}catch(_){}}
}
hook();
var st=document.createElement('style');
st.textContent='@media print{.co-print-logo{display:block!important}}';
document.head.appendChild(st);
})();

;

/* v212: شاشة إيزي أوردرز الحقيقية (بدل الإطار) */
(function(){
window.__EO_LIVE_UI=true;
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L8967',e)}catch(_){}}
/* v1082: بوابة واحدة للتوست — كل الطباعة تعدى على window.toast عشان الـdedupe تشتغل */
if(typeof window.toast==='function')window.toast(m);}
function num(v){if(v==null||v==='')return 'لم يُسجَّل';var n=Number(v);if(!isFinite(n))return esc(v);return n.toLocaleString('en-US')}
function yn(v){if(v===true)return 'مفعّل';if(v===false)return 'متوقف';if(v==null)return 'لم يُسجَّل';return esc(v)}
function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));if(m)return '<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>';return esc(v)}
function txt(v){return (v==null||String(v).trim()==='')?'لم يُسجَّل':esc(v)}
function val(v){
if(v==null||v==='')return 'لم يُسجَّل';
if(typeof v==='object'){
try{
if(Array.isArray(v)){ if(!v.length)return 'مفيش'; return esc(v.slice(0,3).map(function(x){return (x&&typeof x==='object')?Object.keys(x).length+' حقل':String(x)}).join(' · '))+(v.length>3?(' · +'+(v.length-3)):'') }
var ks=Object.keys(v);
if(!ks.length)return 'مفيش بيانات';
var head='';
if(typeof v.ok==='boolean')head=v.ok?'سليم':'فيه مشكلة';
var rest=ks.filter(function(k){return k!=='ok'});
var sc=function(x){
if(x===true||x==='true')return 'نعم';
if(x===false||x==='false')return 'لا';
if(x==null||x==='')return 'لم يُسجَّل';
if(typeof x==='object')return Array.isArray(x)?(x.length?(x.length+' عنصر'):'مفيش'):'موجود';
var sx=String(x);
if(/^\d{4}-\d{2}-\d{2}T/.test(sx)){var m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(sx);return m?(m[3]+'/'+m[2]+'/'+m[1]+' '+m[4]+':'+m[5]):sx}
return sx};
var parts=rest.slice(0,3).map(function(k){return k+': '+sc(v[k])});
var all=(head?[head]:[]).concat(parts);
return esc(all.join(' · '))+(rest.length>3?(' · +'+(rest.length-3)+' حقل'):'');
}catch(e){return 'لم يُسجَّل'}
}
var s=String(v);
if(/^\d{4}-\d{2}-\d{2}/.test(s))return dt(s);
var m={failed:'فشل',failure:'فشل',success:'نجح',succeeded:'نجح',ok:'نجح',pending:'معلّق',error:'خطأ',errors:'أخطاء',active:'مفعّل',inactive:'متوقف',running:'شغال',timeout:'انتهت المهلة',queued:'فى الانتظار',disabled:'معطّل',enabled:'مفعّل',unknown:'غير معروف',none:'مفيش',true:'نعم',false:'لا'};
var k=s.toLowerCase().trim();
if(m[k])return m[k];
return esc(s)+' <span class="mut">(قيمة غير معروفة)</span>';
}
function pick(o,ks){for(var i=0;i<ks.length;i++){if(o&&o[ks[i]]!=null&&o[ks[i]]!=='')return o[ks[i]]}return null}
var BL={
no_store_row:'المتجر مش موصّل. اكتب مفتاح الـAPI واضغط «توصيل المتجر».',
no_api_key:'مفتاح الـAPI مش متسجل. اكتبه فى «توصيل المتجر» واضغط توصيل.',
no_webhook_secret:'مفيش webhook secret متسجل. اعمل secret من لوحة إيزي أوردرز وسجّله فى «توصيل المتجر».',
no_links:'مفيش أصناف مربوطة. اربط أصنافك من قسم «ربط صنف يدوى».',
zero_stock:'فيه أصناف مربوطة بكمية صفر، وهتظهر غير متاحة على المتجر.',
integration_inactive:'التكامل متوقف. فعّله من «إعدادات المتجر» (isActive).',
store_suspended_on_eo:'المتجر موقوف من ناحية إيزي أوردرز. راجعه من لوحتهم.',
worker_failing:'العامل (worker) بيفشل. راجع آخر log تحت.',
webhook_failing:'الـwebhook بيفشل. راجع آخر log والـsecret.',
secret_unreadable:'الـsecret متسجل بس مش مقروء. سجّله من جديد من «إعدادات المتجر».'
};
var KINDS=[['stock','المخزون'],['status','حالات الطلبات']];
function statBox(label,val,tone){
return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff"><div class="mut" style="font-size:11px">'+esc(label)+'</div><div style="font-weight:700;font-size:15px;margin-top:2px'+(tone?';color:'+tone:'')+'">'+val+'</div></div>';
}
function shell(){
return '<div class="phead"><div class="ptitle"><h2>ربط المتجر: إيزي أوردرز</h2><small>حالة الربط، إعدادات المتجر، والمزامنة</small></div><div class="acts" style="margin:0"><button class="b g" id="eoReload">تحديث</button><button class="b p" id=eoSyncBtn>زامن دلوقتى</button></div></div>'+
'<div id="eoBlockers"></div><div class="card sec"><h4>حالة الربط</h4><div id="eoStats" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px"><span class="mut">بيتم التحميل…</span></div></div>'+
'<div class="card sec"><h4>الصحة وآخر log</h4><div id="eoHealth" class="mut">لم يُسجَّل</div></div>'+
'<div class="card sec"><h4>إعدادات المتجر</h4><div class="mut" style="margin-bottom:10px">المفتاح والـsecret بيتكتبوا بس لو حطيت قيمة جديدة. لو سبتهم فاضيين، الموجود عندنا بيفضل زى ما هو.</div><div class="cols" style="--n:2">'+
'<div class="field2"><label>مفتاح الـAPI</label><input class="ctl" id="eoApiKey" type="password" autocomplete="off" placeholder="اكتب مفتاح جديد لو عايز تغيّره"></div>'+
'<div class="field2"><label>webhook secret</label><input class="ctl" id="eoSecret" type="password" autocomplete="off" placeholder="اكتب secret جديد لو عايز تغيّره"></div>'+
'<div class="field2"><label>stockSource</label><input class="ctl" id="eoStockSrc" placeholder="لم يُسجَّل"></div>'+
'<div class="field2"><label>saleSource</label><input class="ctl" id="eoSaleSrc" placeholder="لم يُسجَّل"></div>'+
'<div class="field2"><label>paymentMethod</label><input class="ctl" id="eoPayMethod" placeholder="لم يُسجَّل"></div>'+
'<div class="field2"><label>pushStatuses</label><input class="ctl" id="eoPush" placeholder="لم يُسجَّل"></div>'+
'</div><div style="margin-top:12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><label style="display:flex;align-items:center;gap:6px"><input type="checkbox" id="eoAuto"> تأكيد الطلبات تلقائيًا (autoConfirm)</label><button class="b p" id=eoSaveBtn>حفظ الإعدادات</button></div><div class="mut" id="eoApiState" style="margin-top:8px">لم يُسجَّل</div></div>'+
'<div class="card sec" id="eoConnectCard" style="display:none;border-color:#bfdbfe;background:#eff6ff"><h4>توصيل المتجر</h4><p class="mut" style="margin-bottom:10px">المتجر بيتعرف بالمفتاح، مش برقم. اكتب مفتاح الـAPI، والـwebhook secret اختيارى.</p><div class="cols" style="--n:2"><div class="field2"><label>مفتاح الـAPI (إلزامى)</label><input class="ctl" id="eoConnKey" type="password" autocomplete="off" placeholder="مفتاح الـAPI من إيزي أوردرز"></div><div class="field2"><label>webhook secret (اختيارى)</label><input class="ctl" id="eoConnSecret" type="password" autocomplete="off" placeholder="لو عندك secret"></div></div><div style="margin-top:12px"><button class="b p" id="eoConnectBtn">توصيل المتجر</button></div></div>'+
'<div class="card sec" id="eoDiscCard" style="display:none;border-color:#fecaca;background:#fef2f2"><h4 style="color:#b91c1c">فصل الربط عن إيزي أوردرز</h4><p class="mut" style="margin-bottom:10px">ده بيمسح مفتاح الـAPI والـwebhook secret وكل روابط الأصناف. المتجر مش هيستقبل مخزون ولا حالات لحد ما تربط تانى.</p><button class="b" id="eoDiscBtn" style="background:#dc2626;border-color:#dc2626;color:#fff">فصل الربط عن إيزي أوردرز</button></div>'+
'<div class="card sec"><h4>الأصناف المربوطة</h4><div style="display:flex;gap:8px;margin-bottom:10px"><input class="ctl" id="eoQ" placeholder="ابحث بكود الصنف أو الاسم"><button class="b g" id="eoSearch">بحث</button></div><div class="tw"><table style="width:100%"><thead><tr><th>الصنف</th><th>الكود</th><th>المتاح</th><th>آخر كمية اتبعتت</th><th>آخر مزامنة</th><th>كود إيزي أوردرز</th><th></th></tr></thead><tbody id="eoLinksBody"><tr><td colspan="7" class="mut">بيتم التحميل…</td></tr></tbody></table></div></div>'+
'<div class="card sec"><h4>ربط صنف يدوى</h4><div class="cols" style="--n:2"><div class="field2"><label>كود الصنف عندنا</label><input class="ctl" id="eoLv"></div><div class="field2"><label>eoProductId</label><input class="ctl" id="eoLp"></div><div class="field2"><label>eoVariantId</label><input class="ctl" id="eoLvi"></div><div class="field2"><label>eoSku</label><input class="ctl" id="eoLs"></div><div class="field2"><label>eoVariantCode</label><input class="ctl" id="eoLvc"></div></div><div style="margin-top:12px"><button class="b p" id="eoLinkBtn">اربط</button></div></div>'+
'<div class="card sec"><h4>أصناف إيزي أوردرز غير المربوطة</h4><div id="eoUnmatched" class="mut">بيتم التحميل…</div></div>';
}
function renderBlockers(list){
var box=document.getElementById('eoBlockers');if(!box)return;
if(list===null||list===undefined){box.innerHTML='<div class="card sec" style="border-color:#fecaca;background:#fef2f2"><b style="font-size:13px">تعذّر تحميل حالة العوائق</b><div class="mut" style="margin-top:4px">اضغط «تحديث» تانى. البيانات اللى تحت مش كاملة.</div></div>';return}
function _blNorm(k){ if(k==null)return null; if(typeof k==='string'){return {code:k,msg:(BL[k]||'')}} if(typeof k==='object'){var c=k.code||k.key||k.id||k.reason_code||k.reasonCode||'';var m=k.message||k.msg||k.reason||k.detail||k.text||k.description||'';if(!m&&c&&BL[c])m=BL[c]; if(!m){try{console.warn('[eo] blocker without text',k)}catch(e){try{window.__swallow&&window.__swallow('L9041',e)}catch(_){}} } return {code:String(c||''),msg:String(m||'')}} return {code:String(k),msg:''} } var uniq=[],seen={};list.forEach(function(k){var n=_blNorm(k);if(!n)return;var key=n.code+'|'+n.msg;if(seen[key])return;seen[key]=1;uniq.push(n)});
if(!uniq.length){box.innerHTML='<div class="card sec" style="border-color:#bbf7d0;background:#f0fdf4"><b style="font-size:13px">مفيش عوائق مسجلة</b><div class="mut" style="margin-top:4px">كل مؤشرات الربط سليمة.</div></div>';return}
box.innerHTML='<div class="card sec" style="border-color:#fed7aa;background:#fff7ed"><b style="font-size:13px">عوائق لازم تتظبط ('+uniq.length+')</b><ul style="margin:8px 0 0;padding-inline-start:18px;font-size:12.5px;line-height:2">'+
uniq.map(function(n){var line=n.msg?n.msg:'المتجر محتاج مراجعة، والتفاصيل اتسجلت فى الكونسول.';return '<li>'+(n.code?'<bdi dir="ltr">'+esc(n.code)+'</bdi> · ':'')+esc(line)+'</li>'}).join('')+'</ul></div>';
}
function renderStats(d){
var box=document.getElementById('eoStats');if(!box)return;
var items=[
['المتجر موصّل',d.configured?'موصّل':'مش موصّل'],['مفعّل',yn(d.isActive)],['رقم المتجر',txt(d.eoStoreId)],
['مفتاح الـAPI',d.apiKeySet?'متسجل':'مش متسجل'],['webhook secrets',num(d.webhookSecretCount)],['worker',yn(d.workerConfigured)],
['مربوط',num(d.linked)],['غير مربوط',num(d.unlinked)],['مش متطابق',num(d.unmatched)],
['أصناف بكمية',num(d.variantsWithStock)],['كمية صفر',num(d.zeroStock)],['مخزون معلّق',num(d.stockPending)],
['مخزون فشل',num(d.stockFailed)],['حالات معلّقة',num(d.statusPending)],['حالات فشلت',num(d.statusFailed)],['أحداث مش معالجة',num(d.eventsUnprocessed)]
];
box.innerHTML=items.map(function(x){return statBox(x[0],x[1])}).join('');
var need=!(d.configured&&d.apiKeySet&&d.isActive);
var cc=document.getElementById('eoConnectCard');if(cc)cc.style.display=need?'':'none';
var dc=document.getElementById('eoDiscCard');if(dc)dc.style.display=need?'none':'';
var st=document.getElementById('eoApiState');
if(st)st.textContent=d.apiKeySet?'مفتاح الـAPI متسجل عندنا. سيب الخانة فاضية لو مش عايز تغيّره.':'مفيش مفتاح متسجل. اكتبه فوق واحفظ.';
}
function renderHealth(d){
var box=document.getElementById('eoHealth');if(!box)return;
var h=d.health,l=d.lastLog;
var out='';
if(h&&typeof h==='object'){out+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px">'+Object.keys(h).map(function(k){return statBox(k,val(h[k]))}).join('')+'</div>'}
else if(h!=null){out+='<div>health: '+val(h)+'</div>'}
else{out+='<div class="mut">health: لم يُسجَّل</div>'}
if(l&&typeof l==='object'){out+='<div style="margin-top:10px;font-size:12px"><b>آخر log</b><div style="margin-top:4px">'+Object.keys(l).map(function(k){return '<div><span class="mut">'+esc(k)+':</span> '+val(l[k])+'</div>'}).join('')+'</div></div>'}
else if(l!=null){out+='<div style="margin-top:10px;font-size:12px"><b>آخر log:</b> '+val(l)+'</div>'}
else{out+='<div class="mut" style="margin-top:10px">آخر log: لم يُسجَّل</div>'}
box.innerHTML=out;
}
function renderLinks(res){
var tb=document.getElementById('eoLinksBody');if(!tb)return;
var rows=(res&&(res.rows||res.data))||[];
if(!rows.length){tb.innerHTML='<tr><td colspan="7" class="mut">مفيش أصناف مربوطة.</td></tr>';return}
tb.innerHTML=rows.map(function(r){
var nm=pick(r,['variantName','productName'])||'';
var pn=pick(r,['productName']);
var label=nm+(pn&&pn!==nm?(' <small class="mut">'+esc(pn)+'</small>'):'');
return '<tr><td>'+txt(label||null)+'</td><td><bdi dir="ltr">'+txt(pick(r,['variantCode']))+'</bdi></td><td>'+num(pick(r,['availableQty']))+'</td><td>'+num(pick(r,['lastPushedQty']))+'</td><td>'+dt(pick(r,['lastPushedAt']))+'</td><td><bdi dir="ltr">'+txt(pick(r,['eoProductCode','eoVariantCode','eoSku']))+'</bdi></td>'+
'<td>'+(r.variantId?'<button class="b g" data-eo-unlink="'+esc(r.variantId)+'">فك الربط</button>':'<span class="mut">لم يُسجَّل</span>')+'</td></tr>'}).join('');
}
function renderUnmatched(res){
var box=document.getElementById('eoUnmatched');if(!box)return;
var rows=(res&&(res.rows||res.data))||[];
var cnt=(res&&res.count!=null)?res.count:rows.length;
if(!rows.length){box.innerHTML='<span class="mut">مفيش أصناف غير مربوطة.</span>';return}
box.innerHTML='<div class="mut" style="margin-bottom:8px">'+num(cnt)+' صنف</div><div class="tw"><table style="width:100%"><thead><tr><th>الصنف عند إيزي أوردرز</th><th>الكود</th><th>variant</th><th>أكواد جرّبناها</th><th>آخر ظهور</th></tr></thead><tbody>'+
rows.map(function(r){return '<tr><td>'+txt(pick(r,['eoProductName']))+'</td><td><bdi dir="ltr">'+txt(pick(r,['eoProductCode','eoProductId']))+'</bdi></td><td><bdi dir="ltr">'+txt(pick(r,['eoVariantCode','eoVariantId']))+'</bdi></td><td><bdi dir="ltr">'+txt(Array.isArray(r.triedCodes)?r.triedCodes.join(', '):r.triedCodes)+'</bdi></td><td>'+dt(pick(r,['lastSeenAt']))+'</td></tr>'}).join('')+'</tbody></table></div>';
}
function dropDup(){try{var d=document.querySelector('[data-rpc-list="eo-store"]');if(d)d.remove()}catch(e){try{window.__swallow&&window.__swallow('L9093',e)}catch(_){}}}
function load(){
dropDup();setTimeout(dropDup,250);setTimeout(dropDup,900);
if(!window.SB||typeof SB.rpc!=='function'){say('مفيش اتصال بالداتابيز');return}
SB.rpc('rpc_eo_store_get',{}).then(function(d){
d=d||{};
renderBlockers(d.blockers);renderStats(d);renderHealth(d);
['stockSource','saleSource','paymentMethod','pushStatuses'].forEach(function(k){
var m={stockSource:'eoStockSrc',saleSource:'eoSaleSrc',paymentMethod:'eoPayMethod',pushStatuses:'eoPush'};
var e=document.getElementById(m[k]);if(e&&d[k]!=null)e.value=d[k];
});
var ac=document.getElementById('eoAuto');if(ac&&d.autoConfirm!=null)ac.checked=!!d.autoConfirm;
}).catch(function(e){say('مقدرناش نجيب حالة الربط');renderBlockers(null);});
SB.rpc('rpc_eo_links_list',{p_search:null,p_page:1,p_size:100}).then(renderLinks).catch(function(){renderLinks(null)});
SB.rpc('rpc_eo_unmatched_list',{}).then(renderUnmatched).catch(function(){renderUnmatched(null)});
}
function syncNow(){
var kind=(document.getElementById('eoSyncKind')||{}).value||'stock';
var b=document.getElementById('eoSyncBtn');if(b){b.disabled=true;b.textContent='بيزامن…'}
SB.rpc('rpc_eo_sync_now',{p_kind:kind}).then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_eo_sync_now')}catch(_){}return}
say('المزامنة خلصت');var box=document.getElementById('eoHealth');
if(box&&r){box.insertAdjacentHTML('afterbegin','<div style="margin-bottom:8px;font-size:12px">نتيجة المزامنة ('+esc(kind)+'): '+(typeof r==='object'?Object.keys(r).map(function(k){return esc(k)+': '+txt(r[k])}).join(' · '):txt(r))+'</div>')}
load();
}).catch(function(e){var m=(e&&(e.message||e.details))||'';say(m?('المزامنة فشلت: '+m):'المزامنة فشلت')}).then(function(){if(b){b.disabled=false;b.textContent='زامن دلوقتى'}});
}
function saveSettings(){
if(!window.SB||typeof SB.rpc!=='function')return;
var s={};
var ak=(document.getElementById('eoApiKey')||{}).value||'';
var sc=(document.getElementById('eoSecret')||{}).value||'';
if(ak.trim())s.apiKey=ak.trim();
if(sc.trim())s.webhookSecret=sc.trim();
['stockSource','saleSource','paymentMethod','pushStatuses'].forEach(function(k){
var m={stockSource:'eoStockSrc',saleSource:'eoSaleSrc',paymentMethod:'eoPayMethod',pushStatuses:'eoPush'};
var v=((document.getElementById(m[k])||{}).value||'').trim();
if(v)s[k]=v;
});
var ac=document.getElementById('eoAuto');
if(ac)s.autoConfirm=!!ac.checked;
if(!Object.keys(s).length){say('مفيش حاجة تتغير');return}
SB.rpc('rpc_eo_settings_save',{p_settings:s}).then(function(r){if(window.__v1504ok&&!window.__v1504ok(r)){try{window.__v1504rej(r,'rpc_eo_settings_save')}catch(_){}return}
say('اتحفظ');var k=document.getElementById('eoApiKey');if(k)k.value='';var sc2=document.getElementById('eoSecret');if(sc2)sc2.value='';
load();
}).catch(function(e){var m=(e&&(e.message||e.details||e.hint))||'';say(m?('مقدرناش نحفظ: '+m):'مقدرناش نحفظ')});
}
function doLink(){
var g=function(id){var e=document.getElementById(id);return e?e.value.trim():''};
var vc=g('eoLv');if(!vc){say('كود الصنف عندنا مطلوب');return}
var args={p_variant_code:vc,p_eo_product_id:g('eoLp')||null,p_eo_variant_id:g('eoLvi')||null,p_eo_sku:g('eoLs')||null,p_eo_variant_code:g('eoLvc')||null};
SB.rpc('rpc_eo_link_manual',args).then(function(r){say('اتربط');['eoLv','eoLp','eoLvi','eoLs','eoLvc'].forEach(function(i){var e=document.getElementById(i);if(e)e.value=''});load()}).catch(function(e){var m=(e&&(e.message||e.details))||'';say(m?('مقدرناش نربط: '+m):'مقدرناش نربط')});
}
function unlink(id,label){
modal('فك الربط','<p>هتفك ربط الصنف «'+esc(label||'')+'» من المتجر؟</p>','تأكيد فك الربط');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;
SB.rpc('rpc_eo_unlink',{p_variant_id:id}).then(function(){say('اتفك الربط');load()}).catch(function(e){var m=(e&&(e.message||e.details))||'';say(m?('مقدرناش نفك الربط: '+m):'مقدرناش نفك الربط')});
},true);
}
function doConnect(){
if(!window.SB||typeof SB.rpc!=='function')return;
var k=((document.getElementById('eoConnKey')||{}).value||'').trim();
var sc=((document.getElementById('eoConnSecret')||{}).value||'').trim();
if(!k){say('اكتب مفتاح الـAPI');return}
var b=document.getElementById('eoConnectBtn');if(b){b.disabled=true;b.textContent='بيوصّل…'}
SB.rpc('rpc_eo_connect',{p_api_key:k,p_webhook_secret:sc||null}).then(function(r){
say('المتجر اتوصّل');
var ck=document.getElementById('eoConnKey');if(ck)ck.value='';
var cs=document.getElementById('eoConnSecret');if(cs)cs.value='';
load();
setTimeout(function(){
SB.rpc('rpc_eo_sync_now',{p_kind:'stock'}).then(function(sr){
var box=document.getElementById('eoHealth');
if(box)box.insertAdjacentHTML('afterbegin','<div style="margin-bottom:8px;font-size:12px">اختبار المزامنة بعد التوصيل: '+(typeof sr==='object'&&sr?Object.keys(sr).map(function(k){return esc(k)+': '+val(sr[k])}).join(' · '):val(sr))+'</div>');
}).catch(function(e){var m=(e&&(e.message||e.details))||'';say(m?('المزامنة فشلت: '+m):'المزامنة فشلت')});
},700);
}).catch(function(e){var m=(e&&(e.message||e.details||e.hint))||'';say(m||'مقدرناش نوصّل المتجر')}).then(function(){if(b){b.disabled=false;b.textContent='توصيل المتجر'}});
}
function openDisconnect(){
modal('فصل الربط عن إيزي أوردرز','<p style="margin-bottom:8px">هيتشال مفتاح الـAPI والـwebhook secret وروابط الأصناف، والمزامنة تقف.</p><p style="margin-bottom:10px">للتأكيد اكتب كلمة <bdi dir="ltr"><b>DISCONNECT</b></bdi> تحت بالحرف الكبير. الكلمة مختلفة عن كلمة ضبط المصنع الداتا (<bdi dir="ltr">FORMAT</bdi>).</p><input class="ctl" id="eoDiscWord" placeholder="DISCONNECT" autocomplete="off" dir="ltr">','تأكيد الفصل');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;
var w=((document.getElementById('eoDiscWord')||{}).value||'').trim();
SB.rpc('rpc_eo_disconnect',{p_confirm:w}).then(function(r){
ov.remove();
if(r&&r.already){say('التكامل مش مربوط أصلاً')}
else{say('التكامل اتفصل');}
var ak=document.getElementById('eoApiKey');if(ak)ak.value='';
var sc=document.getElementById('eoSecret');if(sc)sc.value='';
load();
}).catch(function(e){var m=(e&&(e.message||e.details||e.hint))||'';say(m||'مقدرناش نفصل الربط')});
},true);
}
PAGES['eo-store']={t:'ربط المتجر: إيزي أوردرز',sec:'الربط مع المتاجر',html:function(){setTimeout(load,40);return shell()}};
function eoNav(){
 /* v447: بند واحد بس فى السايدبار — «الربط مع المتاجر». اتشالوا بناءً على طلب سيف:
    «تكامل المتاجر الإلكترونية» (stores) · «ربط متجر» (store-link) · «ربط المتجر: …» (eo-store) */
 return false;
 try{
  var items=[].slice.call(document.querySelectorAll('#nav .item'));
  var a=items.filter(function(b){return /الربط مع المتاجر/.test(b.textContent||'')&&!b.__eolink})[0];
  if(!a)return false;
  var paint=function(rows){
   try{
    [].slice.call(document.querySelectorAll('#nav .item')).forEach(function(x){if(x.__eolink&&x.parentNode)x.parentNode.removeChild(x)});
    var anchor=a;
    var add=function(text,route,muted){
     var nb=a.cloneNode(true); nb.__eolink=1;
     nb.removeAttribute('data-todo'); nb.removeAttribute('aria-expanded');
     var sp=nb.querySelector('span'); if(sp)sp.textContent=text;
     nb.style.paddingInlineStart='24px'; nb.style.fontSize='12.5px';
     if(muted){nb.style.opacity='.65'; nb.style.fontStyle='normal'}
     nb.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();try{openRoute(route)}catch(e){try{window.__swallow&&window.__swallow('L9205',e)}catch(_){}}},true);
     anchor.parentNode.insertBefore(nb,anchor.nextSibling); anchor=nb;
    };
    add('تكامل المتاجر الإلكترونية','stores',false);
    add('ربط متجر','store-link',false);
    if(!rows.length){ add('مفيش متاجر مربوطة — ابدأ بـ«ربط متجر»','stores',true); }
    else {
     rows.forEach(function(r){
      var nm=(r&&(r.storeName /* عقد مختلط — الاحتياطى مقصود */ ||r.store_name||r.name||r.platformName||r.platform_name||r.platform))||'متجر';
      var pl=(r&&(r.platform||r.platformName||r.platform_name))||'';
      var label=(pl&&pl!==nm)?(pl+' — '+nm):nm;
      add(label,'eo-store',false);
     });
    }
   }catch(e){try{window.__swallow&&window.__swallow('L9219',e)}catch(_){}}
  };
  var empty=function(){paint([])};
  if(!window.SB||typeof SB.rpc!=='function'){return false}
  SB.rpc('rpc_eo_links_list',{}).then(function(r){
   var rows=Array.isArray(r)?r:((r&&(r.rows||r.data||r.links))||[]);
   paint(rows);
  }).catch(empty);
  return true;
 }catch(e){return false}}
eoNav();setTimeout(eoNav,700);setTimeout(eoNav,2000);
document.addEventListener('click',function(e){
var t=e.target;if(!t||!t.closest)return;
var host=document.getElementById('eoStats');if(!document.getElementById('eoBlockers'))return;
if(t.closest('#eoReload')){e.preventDefault();load();return}
if(t.closest('#eoSyncBtn')){e.preventDefault();syncNow();return}
if(t.closest('#eoSaveBtn')){e.preventDefault();saveSettings();return}
if(t.closest('#eoLinkBtn')){e.preventDefault();doLink();return}
if(t.closest('#eoDiscBtn')){e.preventDefault();openDisconnect();return}
if(t.closest('#eoConnectBtn')){e.preventDefault();doConnect();return}
if(t.closest('#eoSearch')){e.preventDefault();var q=(document.getElementById('eoQ')||{}).value||'';
SB.rpc('rpc_eo_links_list',{p_search:q.trim()||null,p_page:1,p_size:100}).then(function(r){
renderLinks(r);
var n=((r&&(r.rows||r.data))||[]).length;
var qq=q.trim();
say(n?('نتيجة البحث: '+n+' صنف'+(qq?(' عن «'+qq+'»'):'')):('مفيش نتائج'+(qq?(' عن «'+qq+'»'):' — مفيش أصناف مربوطة لسه')));
}).catch(function(er){renderLinks(null);say('مقدرناش ندوّر: '+((er&&er.message)||'خطأ'))});return}
var u=t.closest('[data-eo-unlink]');
if(u){e.preventDefault();unlink(u.getAttribute('data-eo-unlink'),u.closest('tr')?u.closest('tr').cells[0].textContent.trim():'');return}
},true);
})();

;

/* v215: إقفال الوردية من شاشة البيع */
(function(){
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L9255',e)}catch(_){}}
/* v1082: بوابة واحدة للتوست — كل الطباعة تعدى على window.toast عشان الـdedupe تشتغل */
if(typeof window.toast==='function')window.toast(m);}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';var n=Number(v);var t=n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});return '<bdi dir="ltr">'+(n<0?('-'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})):t)+'</bdi>'}
function nz(v){var s=String(v==null?'':v).replace(/,/g,'').trim();if(!s)return null;var n=Number(s);return isFinite(n)?n:null}
var PEND=null;
function openClose(){
if(!window.SB||typeof SB.rpc!=='function'){say('مفيش اتصال بالداتابيز');return}
SB.rpc('rpc_shift_current',{}).then(function(d){
d=d||{};
if(d.open!==true){say('مفيش وردية مفتوحة');return}
PEND=d;
var exp=d.expectedCash;
var warn='';
var um=d.unassignedMovements;
if(um&&Number(um.count)>0){warn='<div style="margin:10px 0;padding:10px;border:1px solid #fed7aa;background:#fff7ed;border-radius:10px;font-size:12.5px">تحذير: فيه '+esc(um.count)+' حركة على نفس الخزنة مش مختومة على الوردية'+(um.amount!=null?(' بمبلغ '+money(um.amount)):'')+'.</div>'}
var body='<div class="kv"><span>رقم الوردية</span><b>'+esc(d.shiftNo||'لم يُسجَّل')+'</b></div>'+
'<div class="kv"><span>النقدية المتوقعة (كل حركة على الخزينة)</span><b>'+money(exp)+'</b></div>'+
'<div class="kv"><span>من نقطة البيع بس</span><b>'+money(d.expectedCashPosOnly)+'</b></div>'+
(function(){var bd=(d.cashBreakdown||[]);if(!bd.length)return '<div class="mut" style="margin:8px 0;font-size:12px">مفيش حركة على الخزينة فى الوردية دى.</div>';
var rows=bd.map(function(x){return '<tr><td>'+esc(x.sourceLabel||x.source||'لم يُسجَّل')+'</td><td dir="ltr" style="text-align:end">'+esc(x.entries==null?'':x.entries)+'</td><td dir="ltr" style="text-align:end">'+money(x.debit)+'</td><td dir="ltr" style="text-align:end">'+money(x.credit)+'</td><td dir="ltr" style="text-align:end"><b>'+money(x.net)+'</b></td></tr>'}).join('');
return '<div style="margin:10px 0"><b style="font-size:12.5px">تفصيل حركة الخزينة</b><div class="tw" style="margin-top:6px"><table style="min-width:420px"><thead><tr><th>المصدر</th><th>عدد الحركات</th><th>مدين</th><th>دائن</th><th>الصافي</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>'})()+warn+
'<div class="field2" style="margin-top:10px"><label>النقدية المعدودة</label><input class="ctl" id="shiftCounted" inputmode="decimal" placeholder="0.00" autocomplete="off"></div>'+
'<div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="shiftNotes" placeholder="اختيارى"></textarea></div>'+
'<div class="kv" style="margin-top:8px"><span>الفرق (للعرض بس)</span><b id="shiftDiff">لم يُسجَّل</b></div>'+
'<div id="shiftErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
modal('إغلاق الوردية',body,'تأكيد الإقفال');
var inp=document.getElementById('shiftCounted');
if(inp){
inp.addEventListener('input',function(){
var v=nz(inp.value);var el=document.getElementById('shiftDiff');if(!el)return;
if(v===null){el.textContent='لم يُسجَّل';return}
el.innerHTML=money(v-Number(exp||0));
});
inp.focus();
}
var ov=document.querySelector('.over');
if(ov)ov.addEventListener('click',function(ev){
var ok=ev.target.closest&&ev.target.closest('[data-ok]');
if(!ok)return;
ev.preventDefault();
var val=inp?inp.value:'';
var v=nz(val);
if(v===null){say('اكتب النقدية المعدودة');return}
doClose(v,(document.getElementById('shiftNotes')||{}).value||null);
},true);
}).catch(function(){say('مقدرناش نجيب بيانات الوردية')});
}
function doClose(v,notes){
var b=document.querySelector('.over [data-ok]');if(b){b.disabled=true;b.textContent='بيقفل…'}
SB.rpc('rpc_shift_close',{p_shift_id:PEND.id,p_closing_balance:v,p_notes:notes||null}).then(function(r){
r=r||{};
try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L9306',e)}catch(_){}}
try{if(typeof window.__posShiftRefresh==='function')window.__posShiftRefresh();else if(typeof openRoute==='function')openRoute('pos-screen')}catch(e){try{window.__swallow&&window.__swallow('L9307',e)}catch(_){}}
setTimeout(function(){showResult(r)},40);
}).catch(function(e){
if(b){b.disabled=false;b.textContent='تأكيد الإقفال'}
var m=(e&&(e.message||e.details||e.hint))||'';
var msg=m?('مقدرناش نقفل الوردية: '+m):'مقدرناش نقفل الوردية';
try{closeModal()}catch(x){try{window.__swallow&&window.__swallow('L9313',x)}catch(_){}}
openClose();
setTimeout(function(){
var box=document.getElementById('shiftErr');
if(box)box.textContent=msg;
var c=document.getElementById('shiftCounted');
if(c&&v!=null)c.value=String(v);
},150);
});
}
function showResult(r){
var diff=r.difference;
var body='<div class="kv"><span>رقم الإقفال</span><b>'+esc(r.closingNo||r.closingId||r.id||'لم يُسجَّل')+'</b></div>'+
'<div class="kv"><span>النقدية المتوقعة</span><b>'+money(r.expectedCashPosOnly!=null?r.expectedCashPosOnly:r.expectedCash)+'</b></div>'+
'<div class="kv"><span>النقدية المعدودة</span><b>'+money(r.closingBalance)+'</b></div>'+
'<div class="kv"><span>الفرق</span><b style="color:'+(Number(diff)<0?'#b91c1c':(Number(diff)>0?'#15803d':'#6b7280'))+'">'+money(diff)+' <span style="font-weight:600;font-size:12px">'+(Number(diff)<0?'(عجز)':(Number(diff)>0?'(زيادة)':'(مطابق)'))+'</span></b></div>'+
'<div class="kv"><span>عدد الفواتير</span><b>'+(r.invoicesCount==null?'لم يُسجَّل':esc(r.invoicesCount))+'</b></div>'+
(r.unassignedMovements&&Number(r.unassignedMovements.count)>0
? '<p style="margin-top:10px;color:#b45309;font-size:13px">تنبيه: فيه '+esc(r.unassignedMovements.count)+' حركة على نفس الخزنة مش مختومة على الوردية'+(r.unassignedMovements.amount!=null?(' بمبلغ '+money(r.unassignedMovements.amount)):'')+'.</p>'
: '')+
(Number(diff)!==0
? '<p style="margin-top:12px;color:#b45309;font-size:13px">'+(r.differenceJournalId?'فيه فرق على الوردية، واتعمل قيد فرق.':'فيه فرق على الوردية، وقيد الفرق ماتسجلش.')+'</p>'
: '<p style="margin-top:12px;font-size:13px">الوردية اتقفلت بدون فرق.</p>');
modal('الوردية اتقفلت',body,null);
}
document.addEventListener('click',function(e){
var t=e.target;if(!t||!t.closest)return;
var b=t.closest('[data-pos="closeshift"],[data-go="pos-closing-new"]');
if(!b)return;
try{if(typeof ROUTE!=='undefined'&&ROUTE!=='pos-screen')return}catch(x){return}
e.preventDefault();e.stopPropagation();
openClose();
},true);
})();

;

/* v219: الجودة (qm) ومسار المبيعات (CRM) على دوال اللايف */
(function(){
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L9353',e)}catch(_){}}
/* v1082: بوابة واحدة للتوست — كل الطباعة تعدى على window.toast عشان الـdedupe تشتغل */
if(typeof window.toast==='function')window.toast(m);}
function txt(v){return (v==null||String(v).trim()==='')?'لم يُسجَّل':esc(v)}
function money(v){if(v==null||v===''||!isFinite(Number(v)))return 'لم يُسجَّل';var n=Number(v);return '<bdi dir="ltr">'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</bdi>'}
function dt(v){if(!v)return 'لم يُسجَّل';var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));return m?('<bdi dir="ltr">'+m[3]+'/'+m[2]+'/'+m[1]+'</bdi>'):esc(v)}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
function rowsOf(r){if(Array.isArray(r))return r;return (r&&(r.rows||r.data||r.items))||[]}
function tbl(cols,rows,fmt){
var h='<div class="tw"><table style="width:100%"><thead><tr>'+cols.map(function(c){return '<th>'+esc(c)+'</th>'}).join('')+'</tr></thead><tbody>';
if(!rows.length)h+='<tr><td colspan="'+cols.length+'" class="mut" style="text-align:center;padding:18px">'+fmt.empty+'</td></tr>';
else h+=rows.map(function(r){var _id=(typeof fmt.id==='function')?String(fmt.id(r)||''):'';return '<tr'+(_id?(' data-id="'+esc(_id)+'"'):'')+'>'+fmt.row(r).map(function(c){return '<td>'+c+'</td>'}).join('')+'</tr>'}).join('');
return h+'</tbody></table></div>';
}

/* ============ الجودة ============ */
var QTAB='inspections';
function qualityShell(){
return '<div class="phead"><div class="ptitle"><h2>الجودة</h2><small>فحوصات الجودة وقوالبها</small></div>'+
'<div class="acts" style="margin:0"><button class="b g" id="qmReload">تحديث</button><button class="b p" id="qmNew">فحص جديد</button><button class="b g" id="qmNewTpl">قالب جديد</button></div></div>'+
'<div class="card sec"><div class="pills"><button class="'+(QTAB==='inspections'?'on':'')+'" data-qtab="inspections">الفحوصات</button><button class="'+(QTAB==='templates'?'on':'')+'" data-qtab="templates">القوالب</button></div><div id="qmBody" style="margin-top:12px" class="mut">بيتم التحميل…</div></div>';
}
function qmLoad(){
var box=document.getElementById('qmBody');if(!box)return;
if(QTAB==='inspections'){
call('rpc_qm_inspections_list',{p_status:null,p_search:null,p_page:1,p_size:50}).then(function(r){
var rows=rowsOf(r);
box.innerHTML=tbl(['الرقم','القالب','المرجع','الحالة','التاريخ','حجم العينة','قراءات'],rows,{
empty:'مفيش فحوصات مسجلة',
id:function(x){return x.id},row:function(x){return [txt(x.number),txt(x.templateName),txt(x.referenceName||x.referenceType),txt(x.status),dt(x.reportDate),txt(x.sampleSize),txt(Array.isArray(x.readings)?x.readings.length:x.readings)]}});
}).catch(function(e){box.innerHTML='<div style="color:#dc2626">تعذّر تحميل الفحوصات: '+esc(errText(e))+'</div>'});
}else{
call('rpc_qm_templates_list',{p_search:null}).then(function(r){
var rows=rowsOf(r);
box.innerHTML=tbl(['الاسم','الصنف','عدد البنود'],rows,{
empty:'مفيش قوالب مسجلة',
id:function(x){return x.id},row:function(x){return [txt(x.name),txt(x.itemName),txt(Array.isArray(x.lines)?x.lines.length:x.lines)]}});
}).catch(function(e){box.innerHTML='<div style="color:#dc2626">تعذّر تحميل القوالب: '+esc(errText(e))+'</div>'});
}
}
function qmNewInspection(){
call('rpc_qm_templates_list',{p_search:null}).then(function(r){
var rows=rowsOf(r);
var opts=rows.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.name||x.id)+'</option>'}).join('');
var body='<div class="field2"><label>القالب</label><select class="ctl" id="qmTpl">'+(opts||'<option value="">مفيش قوالب</option>')+'</select></div>'+
'<div class="cols" style="--n:2;margin-top:8px"><div class="field2"><label>نوع المرجع</label><input class="ctl" id="qmRefType" placeholder="صنف / أمر تشغيل"></div><div class="field2"><label>اسم المرجع</label><input class="ctl" id="qmRefName"></div>'+
'<div class="field2"><label>حجم العينة</label><input class="ctl" id="qmSample" inputmode="numeric" value="1"></div><div class="field2"><label>تاريخ التقرير</label><input class="ctl" id="qmDate" placeholder="YYYY-MM-DD" dir="ltr"></div></div>'+
'<div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="qmNotes"></textarea></div><div id="qmErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
modal('فحص جودة جديد',body,'حفظ الفحص');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
var args={p_id:null,p_template_id:g('qmTpl')||null,p_reference_type:g('qmRefType')||null,p_reference_name:g('qmRefName')||null,p_child_row:null,p_item_id:null,p_sample_size:Number(g('qmSample')||1),p_report_date:g('qmDate')||null,p_readings:[],p_notes:g('qmNotes')||null};
call('rpc_qm_inspection_save',args).then(function(r){try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L9407',e)}catch(_){}};say('اتحفظ الفحص '+((r&&r.number)||''));qmLoad()})
.catch(function(e){var b2=document.getElementById('qmErr');if(b2)b2.textContent='مقدرناش نحفظ: '+errText(e);else say('مقدرناش نحفظ: '+errText(e))});
},true);
}).catch(function(e){say('مقدرناش نجيب القوالب: '+errText(e))});
}
function qmNewTemplate(){
var E2=function(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
var body='<div class="field2"><label>اسم القالب</label><input class="ctl" id="qmTplName"></div>'
+'<div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="qmTplNotes"></textarea></div>'
+'<div style="margin-top:12px"><div class="rowc" style="justify-content:space-between;align-items:center"><b style="font-size:13px">معاملات القالب</b><button class="b g" type="button" id="qmTplAdd">+ معامل</button></div>'
+'<div id="qmTplLines" style="margin-top:8px"></div>'
+'<div class="mut" id="qmParamsNote" style="font-size:12px;margin-top:6px">بيتم تحميل المعاملات…</div></div>'
+'<div id="qmErr2" style="background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;font-size:12.5px;margin-top:10px;display:none"></div>';
modal('قالب جودة جديد',body,'حفظ القالب');
var ov=document.querySelector('.over');if(!ov)return;
var PARAMS=null;
function note(m){var n=document.getElementById('qmParamsNote');if(n)n.textContent=m}
function msg(m){var e2=document.getElementById('qmErr2');if(!e2)return;if(!m){e2.style.display='none';e2.textContent='';return}e2.style.display='';e2.textContent=m}
function addRow(){
 var host=document.getElementById('qmTplLines');if(!host)return;
 if(!PARAMS||!PARAMS.length){note('مفيش معاملات مسجّلة — اعملها الأول من شاشة «معايير الجودة» وبعدها ارجع هنا.');return}
 var d=document.createElement('div');d.setAttribute('data-qline','1');
 d.style.cssText='display:flex;gap:6px;align-items:center;margin-top:6px;flex-wrap:wrap';
 d.innerHTML='<select class="ctl" data-pid style="min-width:170px">'+PARAMS.map(function(p){return '<option value="'+E2(p.id)+'">'+E2(p.name||p.code||p.parameter_name||'')+'</option>'}).join('')+'</select>'
  +'<input class="ctl" data-min placeholder="حد أدنى" inputmode="decimal" style="max-width:105px">'
  +'<input class="ctl" data-max placeholder="حد أقصى" inputmode="decimal" style="max-width:105px">'
  +'<button type="button" class="b sq g" data-del>&times;</button>';
 d.querySelector('[data-del]').onclick=function(){d.remove()};
 host.appendChild(d);
}
call('rpc_qm_parameters_list',{p_search:null}).then(function(r){
 PARAMS=rowsOf(r)||[];
 note(PARAMS.length?('اختار من '+PARAMS.length+' معامل مسجّل — كل معامل محتاج حد أدنى وأقصى.'):'مفيش معاملات مسجّلة — اعملها الأول من شاشة «معايير الجودة» وبعدها ارجع هنا.');
 if(PARAMS.length)addRow();
}).catch(function(e){note('مش قادر أجيب المعاملات: '+errText(e))});
var addBtn=document.getElementById('qmTplAdd');
if(addBtn)addBtn.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();addRow()},true);
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;ev.preventDefault();ev.stopPropagation();
msg('');
var nm=((document.getElementById('qmTplName')||{}).value||'').trim();
if(!nm){msg('اكتب اسم القالب');return}
var lines=[],bad='';
[].slice.call(document.querySelectorAll('#qmTplLines [data-qline]')).forEach(function(d,ix){
 var pid=String((d.querySelector('[data-pid]')||{}).value||'');
 var mn=String((d.querySelector('[data-min]')||{}).value||'').trim();
 var mx=String((d.querySelector('[data-max]')||{}).value||'').trim();
 if(!pid)return;
 if(mn===''&&mx===''){bad='كل معامل محتاج حد أدنى أو أقصى';return}
 if(mn!==''&&mx!==''&&Number(mn)>Number(mx)){bad='الحد الأدنى أكبر من الأقصى';return}
 lines.push({parameterId:pid,minValue:(mn===''?null:Number(mn)),maxValue:(mx===''?null:Number(mx)),acceptanceCriteria:null,position:ix+1});
});
if(bad){msg(bad);return}
if(!lines.length){msg('القالب محتاج معامل واحد على الأقل');return}
b.disabled=true;
call('rpc_qm_template_save',{p_id:null,p_name:nm,p_item_id:null,p_lines:lines,p_notes:((document.getElementById('qmTplNotes')||{}).value||null)})
.then(function(){try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L9421',e)}catch(_){}};say('اتحفظ القالب');qmLoad()})
.catch(function(e){
 b.disabled=false;
 var m=errText(e);
 if(typeof window.__bizMsg==='function'&&window.__bizMsg(m)){msg(m);return}
 msg('مقدرناش نحفظ: '+m);
});
},true);
}

/* ============ مسار المبيعات ============ */
function crmShell(){
return '<div class="phead"><div class="ptitle"><h2>مسار المبيعات</h2><small>من العميل المحتمل للفرصة للأنشطة</small></div>'+
'<div class="acts" style="margin:0"><button class="b g" id="crmReload">تحديث</button><button class="b p" id="crmNewLead">عميل محتمل جديد</button><button class="b p" id="crmNewOpp">فرصة جديدة</button></div></div>'+
'<div class="card sec"><h4>العملاء المحتملون</h4><div id="crmLeads" class="mut">بيتم التحميل…</div></div>'+
'<div class="card sec"><h4>الفرص</h4><div id="crmOpps" class="mut">بيتم التحميل…</div></div>'+
'<div class="card sec"><div class="rowc" style="justify-content:space-between;align-items:center;gap:10px"><h4 style="margin:0">الأنشطة</h4><button class="b p" id="crmNewAct">نشاط جديد</button></div><div id="crmActs" style="margin-top:10px"></div></div>'+
'<div class="card sec"><div class="rowc" style="justify-content:space-between;align-items:center;gap:10px"><h4 style="margin:0">المواعيد</h4><button class="b p" id="crmNewAppt">ميعاد جديد</button></div><div id="crmAppts" style="margin-top:10px"></div></div>';
}
function crmLoad(){
var l=document.getElementById('crmLeads'),o=document.getElementById('crmOpps');
if(l)call('rpc_crm_leads_list',{p_status:null,p_search:null,p_page:1,p_size:50}).then(function(r){
var rows=rowsOf(r);
CRM_LEADS=rows;
l.innerHTML=tbl(['الرقم','الاسم','المنظمة','الهاتف','النوع','الحالة','المصدر',''],rows,{
empty:'مفيش عملاء محتملين مسجلين',
row:function(x){return [txt(x.number),txt(x.personName),txt(x.organizationName),txt(x.phone),txt(x.type),txt(x.status),txt(x.source),x.id?'<button class="b g" data-lead-convert="'+esc(x.id)+'">تحويل لعميل</button>':'']}});
}).catch(function(e){l.innerHTML='<div style="color:#dc2626">تعذّر تحميل العملاء المحتملين: '+esc(errText(e))+'</div>'});
if(o)call('rpc_crm_opportunities_list',{p_status:null,p_search:null,p_page:1,p_size:50}).then(function(r){
var rows=rowsOf(r);
CRM_OPPS=rows;
o.innerHTML=tbl(['الرقم','الطرف','من','الحالة','التاريخ','الإيراد المتوقع','الاحتمال %','قيمة البنود'],rows,{
empty:'مفيش فرص مسجلة',
row:function(x){return [txt(x.number),txt(x.partyName),txt(x.from),txt(x.status),dt(x.transactionDate),money(x.expectedRevenue),txt(x.probability),money(x.itemsValue)]}});
}).catch(function(e){o.innerHTML='<div style="color:#dc2626">تعذّر تحميل الفرص: '+esc(errText(e))+'</div>'});
}
function crmNewLead(){
var body='<div class="cols" style="--n:2"><div class="field2"><label>الاسم</label><input class="ctl" id="clName"></div><div class="field2"><label>المنظمة</label><input class="ctl" id="clOrg"></div>'+
'<div class="field2"><label>الهاتف</label><input class="ctl" id="clPhone" dir="ltr"></div><div class="field2"><label>البريد</label><input class="ctl" id="clEmail" dir="ltr"></div>'+
'<div class="field2"><label>النوع</label><input class="ctl" id="clType" value="عميل"></div><div class="field2"><label>الحالة</label><input class="ctl" id="clStatus" value="جديد"></div>'+
'<div class="field2"><label>المصدر</label><input class="ctl" id="clSource"></div></div><div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="clNotes"></textarea></div><div id="clErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
modal('عميل محتمل جديد',body,'حفظ');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
if(!g('clName')){document.getElementById('clErr').textContent='اكتب الاسم';return}
call('rpc_crm_lead_save',{p_id:(window.__clId||null),p_person_name:g('clName'),p_organization_name:g('clOrg')||null,p_email:g('clEmail')||null,p_phone:g('clPhone')||null,p_lead_type:g('clType')||'عميل',p_status:g('clStatus')||'جديد',p_source:g('clSource')||null,p_notes:g('clNotes')||null})
.then(function(r){try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L9464',e)}catch(_){}};say('اتحفظ العميل المحتمل '+((r&&r.number)||''));crmLoad()})
.catch(function(e){var b2=document.getElementById('clErr');if(b2)b2.textContent='مقدرناش نحفظ: '+errText(e)});
},true);
}
function crmNewOpp(){
var body='<div class="cols" style="--n:2"><div class="field2"><label>اسم الطرف</label><input class="ctl" id="coParty"></div><div class="field2"><label>الحالة</label><input class="ctl" id="coStatus" value="مفتوح"></div>'+
'<div class="field2"><label>تاريخ العملية</label><input class="ctl" id="coDate" dir="ltr" placeholder="YYYY-MM-DD"></div><div class="field2"><label>تاريخ الإغلاق المتوقع</label><input class="ctl" id="coClose" dir="ltr" placeholder="YYYY-MM-DD"></div>'+
'<div class="field2"><label>الإيراد المتوقع</label><input class="ctl" id="coRev" inputmode="decimal" value="0"></div><div class="field2"><label>الاحتمال %</label><input class="ctl" id="coProb" inputmode="decimal" value="0"></div></div><div id="coErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
modal('فرصة جديدة',body,'حفظ');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
if(!g('coParty')){document.getElementById('coErr').textContent='اكتب اسم الطرف';return}
call('rpc_crm_opportunity_save',{p_id:null,p_lead_id:null,p_customer_id:null,p_party_name:g('coParty'),p_status:g('coStatus')||'مفتوح',p_transaction_date:g('coDate')||null,p_expected_close_date:g('coClose')||null,p_expected_revenue:Number(g('coRev')||0),p_probability:Number(g('coProb')||0),p_lost_reason:null,p_items:[],p_notes:null})
.then(function(r){try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L9479',e)}catch(_){}};say('اتحفظت الفرصة '+((r&&r.number)||''));crmLoad()})
.catch(function(e){var b2=document.getElementById('coErr');if(b2)b2.textContent='مقدرناش نحفظ: '+errText(e)});
},true);
}
function crmConvert(id,label){
modal('تحويل عميل محتمل','<p>هيتحول «'+esc(label||'')+'» لعميل فى شاشة العملاء. التحويل مش بيتمسح بعد كده.</p>','تحويل');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;ev.preventDefault();ev.stopPropagation();
call('rpc_crm_lead_convert',{p_lead_id:id}).then(function(r){try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L9488',e)}catch(_){}};say('اتحول لعميل'+(r&&r.customer&&r.customer.name?(' · '+r.customer.name):''));crmLoad()})
.catch(function(e){var b2=document.querySelector('.over');if(b2)b2.insertAdjacentHTML('beforeend','<div style="color:#dc2626;font-size:12.5px;margin-top:8px">مقدرناش نحول: '+esc(errText(e))+'</div>')});
},true);
}

/* v226: أنشطة ومواعيد مسار المبيعات على rpc_crm_activity_save / rpc_crm_appointment_save */
var CRM_LEADS=[],CRM_OPPS=[],CRM_ACTS=[],CRM_APPTS=[];
function normDate(s){
var v=String(s==null?'':s).trim();if(!v)return '';
var y,mo,da,a,b;
a=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v);
b=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v);
if(a){y=Number(a[1]);mo=Number(a[2]);da=Number(a[3])}
else if(b){y=Number(b[3]);mo=Number(b[2]);da=Number(b[1])}
else return '';
if(mo<1||mo>12||da<1||da>31)return '';
var d=new Date(y,mo-1,da);
if(d.getFullYear()!==y||d.getMonth()!==mo-1||d.getDate()!==da)return '';
return y+'-'+('0'+mo).slice(-2)+'-'+('0'+da).slice(-2);
}
function dtTime(v){
if(!v)return 'لم يُسجَّل';
var d=new Date(v);if(isNaN(d.getTime()))return esc(v);
var p=function(x){return ('0'+x).slice(-2)};
return '<bdi dir="ltr">'+p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes())+'</bdi>';
}
function toISO(s){
var m=/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})$/.exec(String(s==null?'':s).trim());
if(!m)return '';
var y=Number(m[1]),mo=Number(m[2]),da=Number(m[3]),hh=Number(m[4]),mi=Number(m[5]);
if(mo<1||mo>12||da<1||da>31||hh>23||mi>59)return '';
var d=new Date(y,mo-1,da,hh,mi,0,0);
if(isNaN(d.getTime()))return '';
if(d.getFullYear()!==y||d.getMonth()!==mo-1||d.getDate()!==da)return '';
return d.toISOString();
}
function leadOpts(){
return CRM_LEADS.map(function(x){var l=((x.number?x.number+' · ':'')+(x.personName||x.organizationName||''))||String(x.id);return '<option value="'+esc(x.id)+'">'+esc(l)+'</option>'}).join('');
}
function oppOpts(){
return CRM_OPPS.map(function(x){var l=((x.number?x.number+' · ':'')+(x.partyName||''))||String(x.id);return '<option value="'+esc(x.id)+'">'+esc(l)+'</option>'}).join('');
}
function crmLogs(){
var a=document.getElementById('crmActs');
if(a){
var tail='<div class="mut" style="font-size:11.5px;margin-top:8px">اللى فوق ده اللى اتسجل من الشاشة دى بعد فتحها. مفيش دالة عرض للأنشطة فى اللايف لسه، فلما تبقى موجودة الجدول هيتعبى باللى فى الداتابيز.</div>';
if(!CRM_ACTS.length)a.innerHTML='<div class="mut">مفيش نشاط متسجل من الشاشة دى. اضغط «نشاط جديد» وسجّل مكالمة أو زيارة أو اجتماع مع عميل محتمل أو فرصة، واللى الداتابيز تحفظه هيظهر هنا.</div>'+tail;
else a.innerHTML=tbl(['النوع','الموضوع','الاستحقاق','الحالة'],CRM_ACTS,{empty:'',row:function(x){return [txt(x.type),txt(x.subject),dt(x.due),txt(x.status)]}})+tail;
}
var p=document.getElementById('crmAppts');
if(p){
var tail2='<div class="mut" style="font-size:11.5px;margin-top:8px">اللى فوق ده اللى اتسجل من الشاشة دى بعد فتحها. مفيش دالة عرض للمواعيد فى اللايف لسه، فلما تبقى موجودة الجدول هيتعبى باللى فى الداتابيز.</div>';
if(!CRM_APPTS.length)p.innerHTML='<div class="mut">مفيش ميعاد متسجل من الشاشة دى. اضغط «ميعاد جديد» واكتب اسم العميل ووقت الميعاد، واللى الداتابيز تحفظه هيظهر هنا.</div>'+tail2;
else p.innerHTML=tbl(['الرقم','العميل','الميعاد','الحالة'],CRM_APPTS,{empty:'',row:function(x){return [txt(x.number),txt(x.name),dtTime(x.when),txt(x.status)]}})+tail2;
}
}
function crmNewAct(){
var body='<div class="cols" style="--n:2">'+
'<div class="field2"><label>نوع النشاط</label><select class="ctl" id="caType"><option value="مكالمة">مكالمة</option><option value="زيارة">زيارة</option><option value="اجتماع">اجتماع</option><option value="بريد">بريد</option><option value="مهمة">مهمة</option></select></div>'+
'<div class="field2"><label>الموضوع</label><input class="ctl" id="caSubject"></div>'+
'<div class="field2"><label>تاريخ الاستحقاق</label><input class="ctl" id="caDue" dir="ltr" placeholder="YYYY-MM-DD"></div>'+
'<div class="field2"><label>الحالة</label><input class="ctl" id="caStatus" value="مفتوح"></div>'+
'<div class="field2"><label>العميل المحتمل</label><select class="ctl" id="caLead"><option value="">بدون</option>'+leadOpts()+'</select></div>'+
'<div class="field2"><label>الفرصة</label><select class="ctl" id="caOpp"><option value="">بدون</option>'+oppOpts()+'</select></div>'+
'</div><div class="field2" style="margin-top:8px"><label>النتيجة</label><textarea class="ctl" id="caOutcome"></textarea></div><div id="caErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
modal('نشاط جديد',body,'حفظ النشاط');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
var err=document.getElementById('caErr');
var subj=g('caSubject');
if(!subj){if(err)err.textContent='اكتب موضوع النشاط';return}
var dueRaw=g('caDue'),due='';
if(dueRaw){due=normDate(dueRaw);if(!due){if(err)err.textContent='تاريخ الاستحقاق لازم يكون YYYY-MM-DD أو DD/MM/YYYY';return}}
var typ=g('caType')||'مكالمة',st=g('caStatus')||'مفتوح',outc=g('caOutcome'),lead=g('caLead'),opp=g('caOpp');
if(b)b.disabled=true;
call('rpc_crm_activity_save',{p_id:null,p_activity_type:typ,p_subject:subj,p_lead_id:lead||null,p_opportunity_id:opp||null,p_customer_id:null,p_due_date:due||null,p_status:st,p_outcome:outc||null})
.then(function(r){
try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L9567',e)}catch(_){}}
CRM_ACTS.unshift({type:typ,subject:subj,due:due,status:(r&&r.status)||st});
crmLogs();
say('اتسجل النشاط: '+subj);
})
.catch(function(e){if(b)b.disabled=false;if(err)err.textContent='مقدرناش نحفظ النشاط: '+errText(e)});
},true);
}
function crmNewAppt(){
var body='<div class="cols" style="--n:2">'+
'<div class="field2"><label>اسم العميل</label><input class="ctl" id="cpName"></div>'+
'<div class="field2"><label>بريد العميل</label><input class="ctl" id="cpEmail" dir="ltr"></div>'+
'<div class="field2"><label>العميل المحتمل</label><select class="ctl" id="cpLead"><option value="">بدون</option>'+leadOpts()+'</select></div>'+
'<div class="field2"><label>الميعاد</label><input class="ctl" id="cpWhen" dir="ltr" placeholder="YYYY-MM-DD HH:MM"></div>'+
'<div class="field2"><label>الحالة</label><input class="ctl" id="cpStatus" value="مفتوح"></div>'+
'</div><div class="field2" style="margin-top:8px"><label>ملاحظات</label><textarea class="ctl" id="cpNotes"></textarea></div><div id="cpErr" style="color:#dc2626;font-size:12.5px;margin-top:8px"></div>';
modal('ميعاد جديد',body,'حفظ الميعاد');
var ov=document.querySelector('.over');if(!ov)return;
ov.addEventListener('click',function(ev){
var b=ev.target.closest&&ev.target.closest('[data-ok]');if(!b)return;ev.preventDefault();ev.stopPropagation();
var g=function(id){var e=document.getElementById(id);return e?String(e.value||'').trim():''};
var err=document.getElementById('cpErr');
var nm=g('cpName');
if(!nm){if(err)err.textContent='اكتب اسم العميل';return}
var iso=toISO(g('cpWhen'));
if(!iso){if(err)err.textContent='الميعاد لازم يكون YYYY-MM-DD HH:MM، مثال 2026-12-20 10:30';return}
var st=g('cpStatus')||'مفتوح',mail=g('cpEmail'),notes=g('cpNotes'),lead=g('cpLead');
if(b)b.disabled=true;
call('rpc_crm_appointment_save',{p_id:null,p_customer_id:null,p_lead_id:lead||null,p_customer_name:nm,p_customer_email:mail||null,p_scheduled_at:iso,p_status:st,p_notes:notes||null})
.then(function(r){
try{closeModal()}catch(e){try{window.__swallow&&window.__swallow('L9597',e)}catch(_){}}
CRM_APPTS.unshift({number:(r&&r.number)||'',name:nm,when:iso,status:(r&&r.status)||st});
crmLogs();
say('اتحفظ الميعاد'+(r&&r.number?(' · '+r.number):''));
})
.catch(function(e){if(b)b.disabled=false;if(err)err.textContent='مقدرناش نحفظ الميعاد: '+errText(e)});
},true);
}

PAGES['quality']={t:'الجودة',sec:'الجودة',html:function(){setTimeout(qmLoad,40);return qualityShell()}};
PAGES['sales-path']={t:'مسار المبيعات',sec:'إدارة العملاء',up:'crm-settings',html:function(){setTimeout(function(){crmLoad();crmLogs()},40);return crmShell()}};
document.addEventListener('click',function(e){
var t=e.target;if(!t||!t.closest)return;
if(!document.getElementById('qmBody')&&!document.getElementById('crmLeads'))return;
if(t.closest('#qmReload')){e.preventDefault();qmLoad();return}
if(t.closest('#qmNew')){e.preventDefault();qmNewInspection();return}
if(t.closest('#qmNewTpl')){e.preventDefault();qmNewTemplate();return}
var qt=t.closest('[data-qtab]');
if(qt){e.preventDefault();QTAB=qt.getAttribute('data-qtab');var b=document.getElementById('qmBody');if(b)b.innerHTML='<span class="mut">بيتم التحميل…</span>';document.querySelectorAll('[data-qtab]').forEach(function(x){x.classList.toggle('on',x===qt)});qmLoad();return}
if(t.closest('#crmReload')){e.preventDefault();crmLoad();return}
if(t.closest('#crmNewLead')){e.preventDefault();crmNewLead();return}
if(t.closest('#crmNewOpp')){e.preventDefault();crmNewOpp();return}
if(t.closest('#crmNewAct')){e.preventDefault();crmNewAct();return}
if(t.closest('#crmNewAppt')){e.preventDefault();crmNewAppt();return}
var cv=t.closest('[data-lead-convert]');
if(cv){e.preventDefault();var tr=cv.closest('tr');crmConvert(cv.getAttribute('data-lead-convert'),tr&&tr.cells[1]?tr.cells[1].textContent.trim():'');return}
},true);
})();

;

/* v219: أوقات النسخ الاحتياطي */
(function(){
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function say(m){try{if(typeof window.toast==='function'){window.toast(m);return}}catch(e){try{window.__swallow&&window.__swallow('L9630',e)}catch(_){}}
/* v1082: بوابة واحدة للتوست — كل الطباعة تعدى على window.toast عشان الـdedupe تشتغل */
if(typeof window.toast==='function')window.toast(m);}
function call(n,a){if(!window.SB||typeof SB.rpc!=='function')return Promise.reject(new Error('مفيش اتصال بالداتابيز'));return SB.rpc(n,a||{})}
function errText(e){return (e&&(e.message||e.details||e.hint))||'خطأ غير معروف'}
var TIMES=[],INFO=null;
function card(){
return '<div class="card sec" id="bkTimesCard" style="margin-top:14px"><div class="top"><h4>أوقات النسخ</h4><small class="mut">بتوقيت القاهرة · من وقت لـ٦ أوقات</small></div>'+
'<div id="bkTimesList" style="margin-top:10px"><span class="mut">بيتم التحميل…</span></div>'+
'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="b g" id="bkAddTime">إضافة وقت</button><button class="b p" id="bkSaveTimes">حفظ الإعدادات</button></div>'+
'<div style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px;display:flex;flex-direction:column;gap:10px"><label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="bkEnabled"> إعداد: نسخ تلقائى (مش دليل إنه شغال)</label>'+
'</div>'+
'<div class="mut" id="bkTimesInfo" style="margin-top:8px;font-size:12px"></div>'+
'<div id="bkTimesErr" style="color:#dc2626;font-size:12.5px;margin-top:6px"></div></div>';
}
function paint(){
var box=document.getElementById('bkTimesList');if(!box)return;
if(!TIMES.length){box.innerHTML='<span class="mut">مفيش أوقات مسجلة</span>';return}
box.innerHTML=TIMES.map(function(t,i){
return '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><input class="ctl" data-bkt="'+i+'" value="'+esc(t)+'" placeholder="HH:MM" dir="ltr" style="max-width:110px"><button class="b sq g" data-bkt-rm="'+i+'" aria-label="إزالة">×</button></div>';
}).join('');
}
function info(){
var el=document.getElementById('bkTimesInfo');if(!el)return;
var bits=[];
if(INFO&&INFO.intervalHours!=null)bits.push('كل '+esc(INFO.intervalHours)+' ساعة');
bits.push('الأوقات بتوقيت القاهرة');
el.textContent=bits.join(' · ');
}
function load(){
call('rpc_backup_settings_json',{}).then(function(r){
INFO=r||{};
var t=(r&&(r.backupTimes /* عقد مختلط — الاحتياطى مقصود */ ||r.backup_times))||[];
var en=document.getElementById('bkEnabled');if(en&&r&&r.enabled!=null)en.checked=!!r.enabled;
var em=document.getElementById('bkAcct')||document.getElementById('bkEmail');if(em&&r&&(r.accountEmail /* عقد مختلط — الاحتياطى مقصود */ ||r.account_email))em.value=(r.accountEmail /* عقد مختلط — الاحتياطى مقصود */ ||r.account_email);
TIMES=Array.isArray(t)?t.slice(0,6):[];
paint();info();
}).catch(function(e){var b=document.getElementById('bkTimesList');if(b)b.innerHTML='<span style="color:#dc2626">تعذّر تحميل الأوقات: '+esc(errText(e))+'</span>'});
}
function valid(){
var out=[],seen={};
for(var i=0;i<TIMES.length;i++){
var v=String(TIMES[i]||'').trim();
if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))return {err:'الوقت '+v+' مش بصيغة HH:MM'};
if(seen[v])return {err:'الوقت '+v+' مكرر'};
seen[v]=1;out.push(v);
}
if(!out.length)return {err:'لازم وقت واحد على الأقل'};
if(out.length>6)return {err:'أقصى ٦ أوقات'};
return {times:out};
}
function save(){
var v=valid();
var err=document.getElementById('bkTimesErr');
if(err)err.textContent='';
if(v.err){if(err)err.textContent=v.err;else say(v.err);return}
var enEl=document.getElementById('bkEnabled'),emEl=document.getElementById('bkAcct')||document.getElementById('bkEmail');
var emVal=emEl?String(emEl.value||'').trim():'';
if(enEl&&enEl.checked&&!emVal){var e3=document.getElementById('bkTimesErr');if(e3)e3.textContent='اختار إيميل حساب درايف الأول';return}
call('update_backup_settings',{p_account_email:emVal||null,p_interval_hours:null,p_enabled:enEl?!!enEl.checked:null,p_backup_times:v.times}).then(function(r){
say('اتحفظت أوقات النسخ');
INFO=r||INFO;load();
}).catch(function(e){var m=errText(e);if(/Could not find the function|schema cache/i.test(String(m||''))){m='حفظ أوقات النسخ مش مدعوم في القاعدة حاليًا (دالة الحفظ غير موجودة). الأوقات مش هتتحفظ.'}var el=document.getElementById('bkTimesErr');if(el)el.textContent=m;else say(m)});
}
function mount(){
var s=document.getElementById('screen');if(!s)return;
if(document.getElementById('bkTimesCard'))return;
var body=s.querySelector('[data-bk-on]');
if(!body){
var cards=s.querySelectorAll('.card.sec');
for(var i=0;i<cards.length;i++){if(/أوقات النسخ|النسخ الاحتياطي/.test(cards[i].textContent||'')){body=cards[i];break}}
}
if(!body)return;
if(body.hasAttribute('data-bk-on'))body.insertAdjacentHTML('beforeend',card());
else body.insertAdjacentHTML('afterend',card());
paint();load();
}
document.addEventListener('click',function(e){
var t=e.target;if(!t||!t.closest)return;
if(t.closest('#bkAddTime')){e.preventDefault();
if(TIMES.length>=6){var el=document.getElementById('bkTimesErr');if(el)el.textContent='أقصى ٦ أوقات';return}
TIMES.push('12:00');paint();return}
var rm=t.closest('[data-bkt-rm]');
if(rm){e.preventDefault();TIMES.splice(Number(rm.getAttribute('data-bkt-rm')),1);paint();return}
if(t.closest('#bkSaveTimes')){e.preventDefault();save();return}
},true);
document.addEventListener('input',function(e){
var i=e.target&&e.target.getAttribute&&e.target.getAttribute('data-bkt');
if(i!==null&&i!==undefined&&i!==''){TIMES[Number(i)]=e.target.value}
},true);
var obs=new MutationObserver(function(){mount()});
document.addEventListener('DOMContentLoaded',function(){try{obs.observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L9720',e)}catch(_){}}});
setTimeout(function(){try{obs.observe(document.body,{childList:true,subtree:true})}catch(e){try{window.__swallow&&window.__swallow('L9721',e)}catch(_){}};mount()},800);
})();
