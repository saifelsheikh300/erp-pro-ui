/* ===== أدوات ===== */
const $=s=>document.querySelector(s);
const icon=(n,s=15)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const r2=n=>Math.round((n+Number.EPSILON)*100)/100;
const money=n=>`<bdi>${(r2(n)||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})} ج.م.</bdi>`;
const when=d=>d.toLocaleString('ar-EG-u-nu-latn',{dateStyle:'short',timeStyle:'short'});
function toast(msg,err){const t=document.createElement('div');t.className='toast'+(err?' err':'');t.innerHTML=icon(err?'circle-alert':'circle-check',18)+`<span>${esc(msg)}</span>`;$('#toasts').append(t);setTimeout(()=>t.remove(),2600)}

/* ===== الحالة ===== */
let products=[],customers=[],CART=[],CUST=null,CAT='الكل',RET=null,busy=false,NEW=null;
const lineGross=l=>l.price*l.qty;
const lineDisc=l=>l.dtype==='amt'?Math.min(l.disc,lineGross(l)):lineGross(l)*Math.min(l.disc,100)/100;
const lineTotal=l=>r2(lineGross(l)-lineDisc(l));
const discText=l=>l.dtype==='amt'?r2(Math.min(l.disc,lineGross(l)))+' ج.م.':l.disc+'%';
function totals(){const lines=r2(CART.reduce((s,l)=>s+lineTotal(l),0)),tax=r2(lines*CONFIG.taxRate);return{sub:r2(CART.reduce((s,l)=>s+l.price*l.qty,0)),lines,tax,total:r2(lines+tax)}}
const inCart=id=>CART.filter(l=>l.id===id).reduce((s,l)=>s+l.qty,0);

function drawProducts(anim){
 $('#grid').classList.toggle('enter',!!anim);
 const q=$('#q').value.trim().toLowerCase();
 $('#cats').innerHTML='<h5>التصنيفات</h5>'+['الكل',...new Set(products.map(p=>p.cat))].map(c=>`<button class="${c===CAT?'on':''}" data-cat="${c}">${c}</button>`).join('');
 const list=products.filter(p=>(CAT==='الكل'||p.cat===CAT)&&(!q||(p.name+' '+p.id).toLowerCase().includes(q)));
 $('#grid').innerHTML=list.map((p,i)=>{const left=p.stock==null?null:p.stock-(RET?0:inCart(p.id)),out=left!=null&&left<=0;
  return `<button style="--i:${Math.min(i,14)}" class="pc ${!RET&&inCart(p.id)?'on':''}" data-add="${p.id}" ${out||RET?'disabled':''}>${left==null?'':`<span class="sk ${out?'out':left<=CONFIG.lowStock?'low':''}">${out?'نفد':left}</span>`}<span class="pic">${icon('package',19)}</span><span class="nm">${esc(p.name)}</span><b>${money(p.price)}</b></button>`}).join('')||'<div class="empty">لا توجد أصناف مطابقة</div>';
}
function drawCart(){
 const t=totals(),sign=RET?-1:1,units=CART.reduce((s,l)=>s+l.qty,0);
 $('#ctitle').textContent=RET?'مرتجع':'السلة';
 $('#retbox').innerHTML=RET?`<div class="ret">${icon('rotate-ccw')}<span>إرجاع <bdi><b>${RET.no}</b></bdi> — ${esc(RET.customer)}</span><button class="x" id="retCancel" aria-label="إلغاء المرتجع">${icon('x',13)}</button></div>`:'';
 $('#lines').innerHTML=CART.length?CART.map((l,i)=>`<div class="li ${l.id===NEW?'new':''}"><div><span class="n">${esc(l.name)}</span><b>${money(sign*lineTotal(l))}</b><button class="x" data-rm="${i}" aria-label="حذف">${icon('x',13)}</button></div>
  <div><span class="u">${money(l.price)}</span><button class="q" data-q="${i}|-1" aria-label="أقل">−</button><input class="qv" data-qty="${i}" value="${l.qty}" inputmode="numeric" aria-label="الكمية"><button class="q" data-q="${i}|1" aria-label="أكثر">+</button>
  ${RET?'<span class="u" style="margin-inline-start:auto">السعر بعد الخصم</span>':`<span class="disc"><input data-disc="${i}" value="${l.disc}" inputmode="decimal" aria-label="خصم الصنف"><select data-dt="${i}" aria-label="نوع الخصم"><option value="pct">%</option><option value="amt" ${l.dtype==='amt'?'selected':''}>ج.م</option></select></span>`}</div></div>`).join(''):'<div class="empty">أضف أصنافاً لبدء البيع</div>';
 const h=$('#held');h.hidden=!DB.held.length;h.textContent='⏸ '+DB.held.length;
 const rec=$('#recent');rec.innerHTML=`<summary>${icon('clock',13)}الطلبات المعلقة والأخيرة (${DB.held.length+DB.invoices.length})${icon('chevron-down',13)}</summary>`+
  DB.held.map((o,i)=>`<div class="ro"><span>معلق: ${esc(o.cust?.name||'بدون عميل')} · ${money(o.total)}</span><a data-resume="${i}" tabindex="0">استئناف</a></div>`).join('')+
  DB.invoices.slice(0,5).map(v=>`<div class="ro"><bdi>${v.no}</bdi><span>${money(v.total)}</span><a data-view="${v.no}" tabindex="0">عرض</a></div>`).join('');
 $('#tot').innerHTML=`<div class="m"><span>المجموع الفرعي</span><span>${money(sign*t.sub)}</span></div>${t.sub>t.lines?`<div style="color:var(--green)"><span>خصومات الأصناف</span><span>${money(-sign*(t.sub-t.lines))}</span></div>`:''}<div class="m"><span>الضريبة</span><span>${CONFIG.taxRate?money(sign*t.tax):'— لم يتم تعيين قالب ضريبة'}</span></div><div class="g"><span>المجموع الإجمالي</span><span>${money(sign*t.total)}</span></div>`;
 const none=!units;
 $('#acts').innerHTML=RET?`<button class="b w grow" id="pay" ${none?'disabled':''}>${icon('rotate-ccw')}تنفيذ الاسترجاع</button>`:`<button class="b" id="hold" ${none?'disabled':''}>⏸ تعليق</button><button class="b p grow" id="pay" ${none?'disabled':''}>${icon('banknote')}ادفع الآن</button>`;
 $('#fab').innerHTML=`${icon('shopping-cart')} ${RET?'المرتجع':'السلة'} (${units}) · ${money(sign*t.total)}`;
 NEW=null;
 drawProducts();
}
function setQty(i,n){
 const l=CART[i];n=Math.floor(Number(n)||0);
 if(RET){if(n>l.max){toast('يتجاوز الكمية القابلة للإرجاع',1);n=l.max}n=Math.max(0,n)}
 else{const p=products.find(x=>x.id===l.id);n=Math.max(1,n);if(p.stock!=null&&n>p.stock){toast('الكمية أكبر من المتاح بالمخزون',1);n=p.stock}}
 l.qty=n;drawCart();
}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const bump=(el,s)=>{if(el&&!calm())el.animate([{transform:'scale(1)'},{transform:`scale(${s})`},{transform:'scale(1)'}],{duration:280,easing:'ease-out'})};
function add(id){
 if(RET)return;const p=products.find(x=>x.id===id),l=CART.find(x=>x.id===id);
 if(p.stock!=null&&inCart(id)>=p.stock)return toast('الصنف غير متاح بالمخزون',1);
 if(l)l.qty++;else{CART.push({id:p.id,name:p.name,price:p.price,qty:1,disc:0,dtype:'pct'});NEW=p.id}
 drawCart();
 bump($(`[data-add="${id}"]`),.93);bump($('#tot .g'),1.04);
}
function reset(){CART=[];CUST=null;RET=null;$('#cust').value='';$('#pos').classList.remove('open');drawCart()}

/* ===== العميل ===== */
function drawDrop(){
 const q=$('#cust').value.trim(),list=customers.filter(c=>!q||(CUST&&q===CUST.name)||c.name.includes(q)||c.phone.includes(q));
 $('#drop').innerHTML=list.map(c=>`<button data-cust="${customers.indexOf(c)}">${esc(c.name)}<small><bdi>${esc(c.phone)||'لا يوجد رقم هاتف'}</bdi></small></button>`).join('')+'<button class="new" data-newcust>+ إنشاء عميل جديد</button>';
 $('#drop').hidden=false;
}

