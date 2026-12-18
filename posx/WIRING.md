# ربط تصميم سيف بالداتابيز

ملف التصميم (HTML + CSS + JS) هو الشاشة. إحنا مش بنغيّر ماركب أو ستايل.
نقطة الربط الوحيدة هي الكائن `API` جوه جافاسكريبت التصميم: 11 دالة.

| دالة التصميم | الدالة الحقيقية | ملاحظات |
|---|---|---|
| `API.getProducts()` | `rpc_pos_products_list` | بترجع variantCode/categoryName/availableQty/price |
| `API.getCustomers()` | `rpc_customers_list` | بحث بالاسم |
| `API.addCustomer(c)` | `rpc_customers_create` | |
| `API.createInvoice(d)` | `rpc_pos_sale` | السعر من السيرفر: مانبعتش price إلا لو الكاشير غيّره |
| `API.getReturnable()` | `rpc_sales_list` | فواتير قابلة للإرجاع |
| `API.getReturnLines(id)` | `rpc_sales_get` | سطور الفاتورة |
| `API.createReturn(d)` | `rpc_record_return` | |
| `API.holdOrder(o)` | `rpc_pos_hold_save` | جدول `pos_held_sales` |
| `API.resumeOrder(i)` | `rpc_pos_hold_resume` | |
| `API.discardHeld(i)` | `rpc_pos_hold_discard` | |
| `API.getHeld()` | `rpc_pos_held_list` | |
| `API.unlock(pw)` | إعادة تحقق Supabase بالباسورد | مش تخزين محلي |
| `API.getShiftSummary()` | `rpc_shift_current` | صف كاش واحد |
| `API.closeShift(rows)` | `rpc_shift_close` | |

## قاعدة الشكل (shape)

التصميم بيتوقع شكل بيانات معيّن. لما يوصل الملف الجديد: اقرا جافاسكريبت التصميم الأول،
وعدّل **النداء بتاعنا** عشان يرجّع الشكل اللي هو متوقعه — مش العكس.

## الإضافات اللي فوق التصميم (مش جزء منه)

- زرار «القائمة» جوه شريط الشاشة (يفتح ويقفل السايدبار).
- شاشة كاملة بالـ Fullscreen API + الرجوع تلقائي عند Escape.
- فاصل السلة قابل للسحب (`--cartw` بين 280 و560).
- إخفاء إشعارات «البيانات بطيئة» و«جرب تاني» مع إعادة محاولة صامتة.

## الهارنس

`posx/harness.html` — 44 فحص، بيتشغل من غير شبكة:

```
google-chrome --headless=new --virtual-time-budget=16000 --dump-dom file:///tmp/harness.html | grep -E "^[0-9]{2} "
```
