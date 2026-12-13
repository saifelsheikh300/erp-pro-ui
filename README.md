# erp-pro-ui
## الجداول اللى مش بتتقرا مباشرة

الشاشات بتتكلم مع الداتابيز بطريقتين بس: دوال `rpc_*`، و**3 جداول مباشرة** (`settings` · `price_lists` · `profiles`).

باقى الجداول عليها RLS من غير أى سياسة قراءة، يعنى **أى قراءة مباشرة منها بترجع صفر صفوف بهدوء، من غير رسالة خطأ**. لو شاشة جديدة حاولت تقرا منهم بـ`SB.table(...)` هتفضل فاضية ومش هتعرف ليه. الحل: استخدم الـRPC المخصص، أو ضيف سياسة قراءة فى ميجريشن الأول.

الجداول دى: `_mig_defs` · `attribute_definitions` · `attribute_values` · `audit_log` · `branches` · `code_serials` · `document_types` · `einvoice_submissions` · `inventory_value_checks` · `item_list_cache` · `item_list_totals` · `permission_modules` · `print_templates` · `quotation_items` · `quotations` · `restore_account_remap` · `stock_level_cache` · `stock_level_totals` · `stocktake_items` · `stocktake_sessions` · `supplier_advance_allocations` · `supplier_advances` · `tax_definitions` · `variant_attribute_values` · `webhooks_log`

## صلاحيات الجداول — مقفولة (ميجريشن `20261213s`)

- `anon` و`authenticated` مالهمش `TRUNCATE` ولا `TRIGGER` ولا `REFERENCES` ولا `MAINTAIN` على أي جدول في `public`. **TRUNCATE مابيتحكمش فيه RLS**، فأي دور عنده TRUNCATE يقدر يفضّي الجدول كله مهما كانت السياسات.
- جداول `erp_backup_requests` / `erp_backup_runs` / `erp_backup_settings`: `authenticated` معاه `select, insert, update, delete` بس، و`anon` مالوش أي صلاحية عليها.
- `anon` ليه `EXECUTE` على `rpc_share_view` و`rpc_public_statement` **بشكل متعمد** — دول أساس روابط المشاركة والكشف اللي بتتفتح للعميل من غير تسجيل دخول. متشيلهمش.

## حد معروف: default privileges بتاع `supabase_admin`

`ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public` بيدي `anon` و`authenticated` كل الصلاحيات (`arwdDxtm`، ومنها TRUNCATE) على أي جدول جديد. الدور `postgres` **مش عضو في `supabase_admin`** (`pg_has_role = false`) فمش قادر يعدّلها.

**يعني: أي جدول جديد يتعمل من داشبورد Supabase هيرجع الصلاحيات دي تاني.** لازم تشغّل `20261213s_privilege_hardening.sql` بعد أي إنشاء جداول من الداشبورد — السكربت آمن لو اتكرر (idempotent).
