# erp-pro-ui
## الجداول اللى مش بتتقرا مباشرة

الشاشات بتتكلم مع الداتابيز بطريقتين بس: دوال `rpc_*`، و**3 جداول مباشرة** (`settings` · `price_lists` · `profiles`).

باقى الجداول عليها RLS من غير أى سياسة قراءة، يعنى **أى قراءة مباشرة منها بترجع صفر صفوف بهدوء، من غير رسالة خطأ**. لو شاشة جديدة حاولت تقرا منهم بـ`SB.table(...)` هتفضل فاضية ومش هتعرف ليه. الحل: استخدم الـRPC المخصص، أو ضيف سياسة قراءة فى ميجريشن الأول.

الجداول دى: `_mig_defs` · `attribute_definitions` · `attribute_values` · `audit_log` · `branches` · `code_serials` · `document_types` · `einvoice_submissions` · `inventory_value_checks` · `item_list_cache` · `item_list_totals` · `permission_modules` · `print_templates` · `quotation_items` · `quotations` · `restore_account_remap` · `stock_level_cache` · `stock_level_totals` · `stocktake_items` · `stocktake_sessions` · `supplier_advance_allocations` · `supplier_advances` · `tax_definitions` · `variant_attribute_values` · `webhooks_log`
