/* جلسة وطلبات القاعدة لشاشة البيع. بتستخدم نفس جلسة البرنامج (erp_sess_v1). */
const SBURL=(window.POS_CONFIG||{}).url,SBKEY=(window.POS_CONFIG||{}).key,SK='erp_sess_v1';
let S=null;const readS=()=>{try{S=JSON.parse(sessionStorage.getItem(SK)||'null')}catch(_){S=null}return S};
const arMsg=(j,st)=>{const m=String((j&&(j.message||j.msg||j.error_description))||'');if(/[\u0600-\u06FF]/.test(m))return m.replace(/\s+/g,' ').trim();
 if(st===0)return'مش قادر أوصل للسيرفر. اتأكد من الإنترنت.';if(st===401||st===403)return'الحساب مالوش صلاحية على العملية دي أو الجلسة انتهت.';if(st>=500)return'السيرفر فيه عطل مؤقت، جرّب تاني.';return m||('خطأ من السيرفر ('+st+')')};
async function refreshSess(){if(!S||!S.refresh_token)throw new Error('انتهت الجلسة. سجّل الدخول من البرنامج وافتح الشاشة تاني.');
 const r=await fetch(SBURL+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:SBKEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:S.refresh_token})}).catch(()=>null);
 const j=r?await r.json().catch(()=>null):null;
 if(!r||!r.ok||!j||!j.access_token)throw new Error('انتهت الجلسة. سجّل الدخول من البرنامج وافتح الشاشة تاني.');
 S={access_token:j.access_token,refresh_token:j.refresh_token||S.refresh_token,expires_at:Date.now()+(j.expires_in||3600)*1000,user:j.user||S.user};
 try{sessionStorage.setItem(SK,JSON.stringify(S))}catch(_){}}
async function rpcDirect(name,args){readS();if(!S)throw new Error('NOSESSION');
 if(S.expires_at&&S.expires_at-Date.now()<60000)await refreshSess();
 const go=()=>fetch(SBURL+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:SBKEY,'Content-Type':'application/json',Authorization:'Bearer '+S.access_token},body:JSON.stringify(args||{})}).catch(()=>null);
 let r=await go();if(r&&r.status===401){await refreshSess();r=await go()}
 const j=r?await r.json().catch(()=>null):null;
 if(!r||!r.ok)throw new Error(arMsg(j,r?r.status:0));return j}
const RPC=(n,a)=>(window.__POS_RPC||rpcDirect)(n,a);
async function posUnlock(password){readS();const em=S&&S.user&&S.user.email;if(!em||!password)return false;
 const r=await fetch(SBURL+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:SBKEY,'Content-Type':'application/json'},body:JSON.stringify({email:em,password})}).catch(()=>null);return !!(r&&r.ok)}
window.posUnlock=posUnlock;

/* ===== قفل الشاشة ===== */
function lock(){
 closeModal();document.querySelector('.app').inert=true;
 const d=document.createElement('div');d.className='lock';
 d.innerHTML=`<form>${icon('shield',34)}<b>شاشة البيع مقفلة للاستراحة</b><span>${CONFIG.cashier}</span><span style="color:var(--mut)">أدخل كلمة مرور تسجيل الدخول لاستئناف ورديتك.</span><input class="ctl" type="password" placeholder="كلمة المرور" aria-label="كلمة المرور"><button class="b p">استئناف البيع</button></form>`;
 document.body.append(d);d.querySelector('input').focus();
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();if(await API.unlock(d.querySelector('input').value)){d.remove();document.querySelector('.app').inert=false}else toast('كلمة المرور غير صحيحة',1)};
}
