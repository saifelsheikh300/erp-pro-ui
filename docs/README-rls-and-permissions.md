# ملاحظات صلاحيات و RLS — ERP Pro

آخر تحديث: 13/12/2026 · البصمة: `e4ac2a90f4022154b4a36f7b0c3cba6f` (راجع `fn_schema_fingerprint()`)

---

## 1) قياس الصلاحيات: الطريقة الصح

**متحسبش بـ`has_table_privilege` لوحدها.** الدالة دي بتشوف المنح على **مستوى الجدول** بس.
القاعدة هنا بتستخدم **منح على مستوى الأعمدة** (`GRANT SELECT (col1, col2) ON t TO authenticated`)،
وفي الحالة دي `has_table_privilege('authenticated', t, 'SELECT')` بترجع `false` **والقراءة شغالة**.

**القياس الصح — الاتنين مع بعض:**
```sql
-- (أ) منح الأعمدة
select * from information_schema.column_privileges
 where table_schema = 'public' and grantee = 'authenticated';

-- (ب) محاولة قراءة حقيقية بجلسة المستخدم
set role authenticated;
select count(*) from public.<table>;
```
القراءة الحقيقية هي الحكم. أي استنتاج من الكتالوج لوحده لازم يتأكد بالقراءة.

---

## 2) 24 جدول: RLS مفعّل وصفر policies

`_mig_defs` · `attribute_definitions` · `attribute_values` · `audit_log` · `code_serials` ·
`document_types` · `inventory_value_checks` · `invoice_payment_movements` · `item_list_cache` ·
`item_list_totals` · `permission_modules` · `print_templates` · `quotation_items` · `quotations` ·
`restore_account_remap` · `stock_level_cache` · `stock_level_totals` · `stocktake_items` ·
`stocktake_sessions` · `supplier_advance_allocations` · `supplier_advances` · `tax_definitions` ·
`variant_attribute_values` · `webhooks_log`

**القاعدة الحاكمة:**
> RLS مفعّل وصفر policies → **أي قراءة مباشرة بجلسة المستخدم بترجع فاضي من غير أي خطأ.**
> القراءة من دوال `SECURITY DEFINER` شغالة، لأنها بتشتغل بصلاحية المالك وبتتخطى RLS.

**يعني:**
- ✅ القراءة من `rpc_*` / `fn_*` اللي عليها `SECURITY DEFINER` — تمام.
- ❌ `select ... from quotations` من الواجهة مباشرة، أو من دالة **مش** `SECURITY DEFINER` — هترجع صفر صفوف **بصمت**، والشاشة هتقول «مفيش بيانات» والحقيقة إن فيه.

**الواجهة بتقرا جدول واحد مباشرة في الملف كله:** `asset_depreciation_schedule` — وهو **مش** من الـ24.

---

## 3) جدولان بلا أي صلاحية لـ`authenticated`

`_mig_defs` · `invoice_payment_movements`

الاتنين داخليين. مفيش أي عمود منهم ممنوح للمستخدم.

**ممنوع تنادي من بره:**
- `fn_invoice_document_payment(p_invoice_id, p_kind, p_amount, p_entry_no, p_treasury)`
- `fn_invoice_paid_evidence(p_invoice_id)`

**مش `SECURITY DEFINER`** — بيشتغلوا بس لأن محدش بيناديهم غير دوال `SECURITY DEFINER`
(`rpc_create_quick_invoice` · `rpc_record_sale` · `rpc_sales_order_convert` · `fn_invoice_assert_paid` · `fn_invoice_recompute_paid` · `rpc_reconcile_check`).
**أي نداء مباشر بجلسة مستخدم هيفشل.** لو محتاج تنادي واحدة منهم من بره، حوّلها لـ`SECURITY DEFINER` **واعرف إنها هتتخطى RLS**.

---

## 4) `anon`

**صفر من 259 كائن** عنده `SELECT`. الوصول العام مقصود ومحصور في دالتين بس:

- `rpc_share_view`
- `rpc_public_statement`

الاتنين لازم يفضلوا `EXECUTE` لـ`anon` — **ممنوع يتقفلوا**.

---

## 5) لا تحوّل دالة لـ`SECURITY DEFINER` لمجرد إنها «بتدي خطأ صلاحية»

`SECURITY DEFINER` **بتتخطى RLS كمان**، مش بس الصلاحيات. لو الجدول عليه RLS بسياسات شغالة،
التحويل بيفتح للمستخدم صفوف مش من حقه يشوفها — **والعطل هيبان كإنه إصلاح.**

**الترتيب الصح:** (١) اتأكد إن الخطأ مش من قياس غلط. (٢) شوف الجدول عليه RLS ولا لأ.
(٣) لو محتاج توسيع، وسّعه على مستوى العمود (`GRANT SELECT (col) ...`) مش على مستوى الدالة.
