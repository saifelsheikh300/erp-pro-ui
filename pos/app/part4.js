/* ===== الأحداث ===== */
document.addEventListener('click',async e=>{
 const c=s=>e.target.closest(s);let x;
 if(!c('.combo')&&!c('#newCust'))$('#drop').hidden=true;
 if(x=c('[data-add]'))add(x.dataset.add);
 else if(x=c('[data-cat]')){CAT=x.dataset.cat;drawProducts(true)}
 else if(x=c('[data-rm]')){CART.splice(+x.dataset.rm,1);drawCart()}
 else if(x=c('[data-q]')){const[i,d]=x.dataset.q.split('|').map(Number);setQty(i,CART[i].qty+d)}
 else if(x=c('[data-cust]')){CUST=customers[+x.dataset.cust];$('#cust').value=CUST.name;$('#drop').hidden=true}
 else if(c('[data-newcust]')||c('#newCust')){$('#drop').hidden=true;newCustomer()}
 else if(c('#retCancel'))reset();
 else if(c('#hold'))await hold();
 else if(c('#pay'))openPay();
 else if(c('[data-resume]')){if(CART.length)return toast('علّق السلة الحالية أو أنهها أولاً',1);const o=await API.resumeOrder(+c('[data-resume]').dataset.resume);CART=o.cart;CUST=o.cust;$('#cust').value=o.cust?.name||'';drawCart();toast('تم استئناف الطلب')}
 else if(x=c('[data-view]'))receipt(DB.invoices.find(v=>v.no===x.dataset.view));
 else if(c('#held')){$('#recent').open=!$('#recent').open}
 else if(c('[data-close]'))closeModal();
 else if(c('[data-print]'))print();
 else if(x=c('[data-key]')){const r=PAY.rows[PAY.active],k=x.dataset.key;let v=PAY.fresh?'':r.v;
   if(k==='⌫')v=r.v.slice(0,-1);else if(!(k==='.'&&v.includes('.')))v+=k;r.v=v;PAY.fresh=false;drawRows()}
 else if(x=c('[data-full]'))fillFull(+x.dataset.full);
 else if(c('#addRow')){if(PAY.rows.length<3){const rest=Math.max(0,r2(due()-paidSum()));PAY.rows.push({m:['نقدي','بطاقة','تحويل'].find(m=>!PAY.rows.some(r=>r.m===m)),v:String(rest)});PAY.active=PAY.rows.length-1;PAY.fresh=true;drawRows()}}
 else if(x=c('[data-delrow]')){PAY.rows.splice(+x.dataset.delrow,1);PAY.active=0;drawRows()}
 else if(c('#confirm'))await confirmPay();
 else if(c('#retBtn')){if(CART.length)return toast('علّق السلة الحالية أو أنهها أولاً',1);await openReturn()}
 else if(c('#lockBtn'))lock();
 else if(c('#closeBtn'))await closeShift();
 else if(c('#fab'))$('#pos').classList.add('open');
 else if(c('#mclose'))$('#pos').classList.remove('open');
 else if(c('[data-soon]'))toast('خارج نطاق شاشة البيع',1);
});
async function hold(){if(!CART.length||RET)return;await API.holdOrder({cart:CART,cust:CUST,total:totals().total});reset();toast('تم تعليق الطلب بنجاح')}
document.addEventListener('change',e=>{const d=e.target.dataset;
 if(d.qty!=null)setQty(+d.qty,e.target.value);
 if(d.disc!=null){const l=CART[+d.disc];l.disc=Math.min(l.dtype==='amt'?lineGross(l):100,Math.max(0,+e.target.value||0));drawCart()}
 if(d.dt!=null){const l=CART[+d.dt];l.dtype=e.target.value;l.disc=0;drawCart()}
 if(d.method!=null)PAY.rows[+d.method].m=e.target.value;
 if(e.target.id==='dtype'){PAY.type=e.target.value;syncFull()}
});
function syncFull(){if(PAY.rows.length===1){PAY.rows[0].v=String(due());PAY.fresh=true;drawRows()}else drawPaid()}
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
 if(t.id==='q')drawProducts();
 if(t.id==='cust'){CUST=null;drawDrop()}
 if(t.id==='dval'){PAY.disc=Math.max(0,+t.value||0);syncFull()}
 if(d.amt!=null){PAY.rows[+d.amt].v=t.value;PAY.fresh=false;drawPaid()}
 if(d.count!=null){const out=$(`[data-diff="${d.count}"]`),diff=r2(t.value-d.exp);out.innerHTML=t.value===''?'—':money(diff);out.style.color=diff<0?'var(--red)':'var(--green)'}
});
document.addEventListener('focusin',e=>{if(e.target.id==='cust'){e.target.select();drawDrop()}
 const d=e.target.dataset;if(d.amt!=null){PAY.active=+d.amt;PAY.fresh=true;document.querySelectorAll('[data-amt]').forEach(x=>x.classList.toggle('act',x===e.target))}});
document.addEventListener('keydown',e=>{
 if($('.lock'))return;
 if(e.key==='Escape'){closeModal();$('#drop').hidden=true}
 if($('#modal').innerHTML||$('#pos').hidden)return;
 if(e.key==='F2'){e.preventDefault();$('#q').focus()}
 if(e.key==='F4'){e.preventDefault();hold()}
 if(e.key==='F9'){e.preventDefault();if(CART.some(l=>l.qty))openPay()}
 if(e.key==='Enter'&&e.target.id==='q'){const q=e.target.value.trim().toLowerCase(),p=products.find(p=>p.id.toLowerCase()===q);if(p){add(p.id);e.target.value='';drawProducts()}}
 if(e.key==='Enter'&&e.target.matches('a[tabindex]'))e.target.click();
});

/* ===== إخفاء التصنيفات وعرض السلة ===== */
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
function showCats(on){$('.body').classList.toggle('nocats',!on);$('#catBtn').classList.toggle('on',on);$('#catBtn').setAttribute('aria-pressed',on);store.set('pos.cats',on?1:0)}
$('#catBtn').onclick=()=>showCats($('.body').classList.contains('nocats'));
const split=$('#split'),posEl=$('#pos');
function setCart(w){w=Math.round(Math.max(270,Math.min(w,posEl.clientWidth*.55)));posEl.style.setProperty('--cartw',w+'px');store.set('pos.cartw',w)}
split.onpointerdown=e=>{e.preventDefault();split.setPointerCapture(e.pointerId);split.classList.add('drag')};
split.onpointermove=e=>{if(split.classList.contains('drag'))setCart(e.clientX-posEl.getBoundingClientRect().left)};
split.onpointerup=split.onpointercancel=()=>split.classList.remove('drag');
split.ondblclick=()=>setCart(340);
split.onkeydown=e=>{const d={ArrowRight:20,ArrowLeft:-20}[e.key];if(d){e.preventDefault();setCart($('.cart').offsetWidth+d)}};

const ZOOMS=[.8,1,1.2,1.35,1.5];let zi=1;
function setZoom(i,anim){zi=Math.max(0,Math.min(ZOOMS.length-1,i));
 const old=anim&&!calm()?[...$('#grid').children].map(c=>c.getBoundingClientRect()):null;
 $('#grid').classList.remove('enter');$('#grid').style.setProperty('--z',ZOOMS[zi]);
 if(old)[...$('#grid').children].forEach((c,k)=>{const a=old[k],n=c.getBoundingClientRect();c.animate([{transformOrigin:'0 0',transform:`translate(${a.left-n.left}px,${a.top-n.top}px) scale(${a.width/n.width},${a.height/n.height})`},{transformOrigin:'0 0',transform:'none'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'})});
 document.querySelectorAll('[data-z]').forEach((d,k)=>d.classList.toggle('on',k===zi));$('#zOut').disabled=!zi;$('#zIn').disabled=zi===ZOOMS.length-1;store.set('pos.zoom',zi)}
$('#zOut').onclick=()=>setZoom(zi-1,true);$('#zIn').onclick=()=>setZoom(zi+1,true);$('#dots').onclick=e=>{const d=e.target.closest('[data-z]');if(d)setZoom(+d.dataset.z,true)};

(async()=>{
 setZoom(+(store.get('pos.zoom')??1));
 showCats(store.get('pos.cats')!=='0');
 if(store.get('pos.cartw'))posEl.style.setProperty('--cartw',store.get('pos.cartw')+'px');
 document.querySelectorAll('[data-ic]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.ic)));
 $('#profile').textContent=CONFIG.profile;
 const tick=()=>$('#clock').textContent=when(new Date());tick();setInterval(tick,15000);
 if(!readS()&&!window.__POS_RPC){document.body.insertAdjacentHTML('beforeend','<div class="lock"><form onsubmit="return false">'+icon('shield',34)+'<b>سجّل الدخول الأول</b><span style="color:var(--mut)">الشاشة بتستخدم نفس جلسة البرنامج. سجّل الدخول من البرنامج ثم افتح شاشة البيع من نفس التبويب.</span><a class="b p" href="./index.html" style="text-decoration:none;justify-content:center">فتح البرنامج</a></form></div>');return}
 try{await API.init()}catch(e){toast(e.message||'تعذر الاتصال بالقاعدة',1)}
 try{[products,customers]=[await API.getProducts(),await API.getCustomers()]}catch(e){toast(e.message||'تعذر تحميل البيانات',1)}
 drawCart();drawProducts(true);
 if(SHIFT&&!SHIFT.open)modal('افتح الوردية',`<label style="display:grid;gap:6px">رصيد الافتتاح (نقدي)<input class="ctl" id="openBal" inputmode="decimal" value="0"></label>`,'<button class="b p" id="doOpen">فتح الوردية</button>'),$('#doOpen').onclick=async()=>{const b=$('#doOpen');b.disabled=true;try{await API.openShift($('#openBal').value);closeModal();toast('تم فتح الوردية')}catch(e){b.disabled=false;toast(e.message||'تعذر فتح الوردية',1)}};
})();
