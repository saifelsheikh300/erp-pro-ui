import re, json, sys

src = open('/downloads/erp-pos-screen-740adbc1-27fdd6dc.html', encoding='utf-8').read()
css_raw = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
body_raw = re.search(r'<body[^>]*>(.*?)<script>', src, re.S).group(1)
js_raw = re.search(r'<script>(.*)</script>', src, re.S).group(1)

# ---------- ids ----------
ids = set(re.findall(r'id="([A-Za-z][\w-]*)"', body_raw))
ids |= set(re.findall(r"\$\('#([A-Za-z][\w-]*)'\)", js_raw))
ids |= set(re.findall(r"getElementById\('([A-Za-z][\w-]*)'\)", js_raw))
ids |= set(re.findall(r'id="([A-Za-z][\w-]*)"', js_raw))
ids = {i for i in ids if not i.startswith('px-')}

def pref(s):
    for i in sorted(ids, key=len, reverse=True):
        s = s.replace('id="%s"' % i, 'id="px-%s"' % i)
        s = s.replace("#%s'" % i, "#px-%s'" % i)
        s = s.replace("'%s'" % i, "'px-%s'" % i) if False else s
    return s

# markup
mk = body_raw
mk = re.sub(r'<header>.*?</header>', '', mk, flags=re.S)
mk = re.sub(r'\s+', ' ', mk).strip()
mk = mk.replace('— لم يتم تعيين قالب ضريبة', 'تُحسب عند الحفظ')
for i in sorted(ids, key=len, reverse=True):
    mk = mk.replace('id="%s"' % i, 'id="px-%s"' % i)
# shift bar right after the .bar div
mk = mk.replace('<div class="bar" id="px-bar">', '<div class="bar" id="px-bar">', 1)
mk = mk.replace('</div> <div class="pos" id="px-pos">', '</div><div id="px-shiftbar"></div> <div class="pos" id="px-pos">', 1)
if '<div id="px-shiftbar">' not in mk:
    mk = mk.replace('<div class="pos" id="px-pos">', '<div id="px-shiftbar"></div><div class="pos" id="px-pos">', 1)

# ---------- css ----------
css = re.sub(r'@font-face\{[^}]*\}', '', css_raw)

def split_rules(text):
    out, depth, buf, i = [], 0, '', 0
    while i < len(text):
        ch = text[i]
        if ch == '{':
            depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0:
                out.append(buf + ch); buf = ''; i += 1; continue
        buf += ch
        i += 1
    if buf.strip(): out.append(buf)
    return out

def scope_block(block):
    m = re.match(r'^(\s*)([^{]+)\{', block)
    if not m: return block
    sel = m.group(2).strip()
    rest = block[m.end()-1:]
    if sel.startswith('@media') or sel.startswith('@supports'):
        inner = rest[1:-1] if rest.endswith('}') else rest[1:]
        inner = '\n'.join(scope_block(b) for b in split_rules(inner))
        return '%s{%s}' % (sel, inner)
    if sel.startswith('@'):
        return block
    parts = []
    for s in [x.strip() for x in sel.split(',') if x.strip()]:
        if s == ':root': parts.append('#px-root')
        elif s in ('html,body',): parts.append('#px-root')
        elif s == 'html': parts.append('#px-root')
        elif s == 'body': parts.append('#px-root')
        elif s.startswith('*'): parts.append('#px-root ' + s if s != '*' else '#px-root')
        else: parts.append('#px-root ' + s)
    return ','.join(parts) + rest

css_scoped = '\n'.join(scope_block(b) for b in split_rules(css))
css_scoped = re.sub(r'#px-root\s+#px-root', '#px-root', css_scoped)

extra_css = """
/* ---- وضع الشاشة الكاملة لشاشة البيع (body.px-full) — بيتحكم فيه زرار الشاشة، مش المسار ---- */
body.px-full #app>aside{display:none!important}
body.px-full #app>.shade{display:none!important}
body.px-full #app>main{width:100vw!important;max-width:none!important;padding:0!important}
body.px-full #scroll{padding:0!important;margin:0!important;overflow:hidden!important;height:100dvh!important;max-height:100dvh!important}
body.px-full .page{padding:0!important;margin:0!important;max-width:none!important;width:100%!important}
body.px-full #screen{padding:0!important;margin:0!important;display:block!important;height:100dvh!important;max-height:100dvh!important;overflow:hidden!important;background:#fff!important}
#px-root{--pri:#2f7bf0;--on:#e8f1ff;--side:#f1f5fc;--ink:#18202f;--mut:#6b7385;--line:#e9edf3;--red:#dc2626;--amber:#d97706;--green:#16a34a;--r:12px;--ease:cubic-bezier(.22,1,.36,1);
 font-family:"IBM Plex Sans Arabic","Plex",Tahoma,system-ui,sans-serif;color:var(--ink);background:#fff;font-size:12px;
 height:calc(100dvh - 12px);display:flex;flex-direction:column;overflow:hidden;margin:0;width:100%!important;max-width:none!important}
body.px-full #px-root{height:100dvh}
#px-root *{box-sizing:border-box}
#px-root .app{display:flex;height:100%;min-height:0;flex:1;width:100%!important;max-width:none!important;grid-column:1/-1!important}
#px-root .cart{width:100%!important;min-width:0;height:100%!important}
#px-root .left{height:100%!important}
#px-root .pos{height:100%!important;min-height:0!important;grid-template-rows:minmax(0,1fr)!important;align-content:stretch!important}
#px-root{grid-template-rows:minmax(0,1fr)!important}
#px-root .lines{min-height:0!important}
#px-root main{flex:1;min-width:0;width:100%!important;max-width:none!important;display:flex;flex-direction:column;min-height:0;overflow:hidden}
#px-root .pos{width:100%!important;max-width:none!important;grid-template-columns:minmax(0,1fr) 8px 380px!important}
#px-root .left{width:100%!important;max-width:none!important}
#px-root .body{width:100%!important;max-width:none!important;min-height:0}
#px-root .grid{min-width:0}
@media(max-width:1180px){#px-root .pos{grid-template-columns:minmax(0,1fr) 8px 330px!important}}
#px-root .pxshift{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:8px 19px;border-bottom:1px solid var(--line);font-size:12px;background:#fbfcfe}
#px-root .pxshift.on span{color:var(--mut)}
#px-root .pxshift.on b{color:var(--ink)}
#px-root .pxshift.off{border-inline-start:4px solid var(--amber);background:#fffbeb;color:#92400e;gap:10px}
#px-root .pxshift.off span{flex:1}
#px-root .lock{position:fixed;inset:0;z-index:99998;background:#fff;display:grid;place-items:center;direction:rtl}
#px-root .lock form{display:flex;flex-direction:column;gap:10px;width:min(320px,90vw);text-align:center;align-items:center}
#px-root .lock form .ctl{width:100%;text-align:center}
#px-root .lock form .b{width:100%}
"""

# ---------- js ----------
js = js_raw
for i in sorted(ids, key=len, reverse=True):
    js = js.replace("$('#%s')" % i, "$('#px-%s')" % i)
    js = js.replace("'#%s'" % i, "'#px-%s'" % i)
    js = js.replace("=== '%s'" % i, "=== 'px-%s'" % i)
    js = js.replace("== '%s'" % i, "== 'px-%s'" % i)
    js = js.replace("==='%s'" % i, "==='px-%s'" % i)
    js = js.replace("=='%s'" % i, "=='px-%s'" % i)
    js = js.replace('getElementById(\'%s\')' % i, "getElementById('px-%s')" % i)
    js = js.replace('id="%s"' % i, 'id="px-%s"' % i)

# guards on global listeners
for ev in ["document.addEventListener('click',async e=>{",
           "document.addEventListener('change',e=>{",
           "document.addEventListener('input',e=>{",
           "document.addEventListener('focusin',e=>{",
           "document.addEventListener('keydown',e=>{"]:
    if ev in js:
        js = js.replace(ev, ev + "\n if(!document.getElementById('px-root'))return;", 1)

# wrap tail into __pxBoot
marker = '/* ===== إخفاء التصنيفات وعرض السلة ===== */'
idx = js.index(marker)
tail = js[idx:]
head = js[:idx]
tail = tail.replace("(async()=>{", "await (async()=>{", 1)
js = head + "\nasync function __pxBoot(){\n" + tail + "\n}\nwindow.__pxBoot=__pxBoot;\n"


# ---------- targeted patches on prototype JS ----------
js = js.replace("rows:[{m:'نقدي',v:String(base)}]", "rows:[{m:CASHNAME(),v:String(base)}]")
js = js.replace("['نقدي','بطاقة','تحويل']", "PMNAMES()")
js = js.replace("PAY.rows.filter(r=>r.m==='نقدي')", "PAY.rows.filter(r=>r.m===CASHNAME())")
js = js.replace("const d=due(),sum=paidSum(),change=r2(sum-d),cash=r2(PAY.rows.filter(r=>r.m===CASHNAME()).reduce((s,r)=>s+(Number(r.v)||0),0));",
 "const d=due(),sum=paidSum(),change=r2(sum-d),cash=r2(PAY.rows.filter(r=>r.m===CASHNAME()).reduce((s,r)=>s+(Number(r.v)||0),0));\n const _meths=[...new Set(PAY.rows.filter(r=>Number(r.v)>0).map(r=>r.m))];\n if(_meths.length>1){busy=false;return toast('الدفع المقسّم مش متاح على النظام ده لسه — اختار طريقة دفع واحدة',1)}")
js = js.replace("[products,customers]=[await API.getProducts(),await API.getCustomers()];",
 "try{[products,customers]=[await API.getProducts(),await API.getCustomers()];}catch(e){products=products||[];customers=customers||[];toast('مش قادر أجيب الأصناف: '+(e&&e.message?e.message:'خطأ'),1);}")
js = js.replace("tick();setInterval(tick,15000);", "tick();if(!window.__pxClock){window.__pxClock=1;setInterval(tick,15000)}")

api = open('/tmp/px_api.js', encoding='utf-8').read()
api = api.replace("#pxroot .app", "#px-root .app")
tailov = open('/tmp/px_tail.js', encoding='utf-8').read()

js = js.replace("document.querySelectorAll('[data-ic]')", "document.querySelectorAll('#px-root [data-ic]')")
layer_js = ("(function(){\n'use strict';\nconst PX_MARKUP=" + json.dumps(mk, ensure_ascii=False) + ";\n"
            + js + "\n" + api + "\n" + tailov + "\n})();\n")


# ---- ارتفاع صفحة البيع = قد الشاشة، والتمرير جوه المحتوى والسايدبار ----
extra_css += '''
html.px-on,html.px-on body{height:100vh!important;max-height:100vh!important;overflow:hidden!important}
html.px-on #app{height:100vh!important;max-height:100vh!important;overflow:hidden!important}
html.px-on #app>main{height:100vh!important;max-height:100vh!important;overflow:hidden!important;min-height:0!important}
html.px-on #app>main>#scroll,html.px-on #scroll{height:100%!important;max-height:100%!important;overflow:auto!important;min-height:0!important}
html.px-on #app>aside{height:100vh!important;max-height:100vh!important;overflow-y:auto!important;overflow-x:hidden!important}
html.px-on #px-root{height:100%!important;max-height:100%!important;min-height:0!important;overflow:hidden!important}
html.px-on #px-root .app{height:100%!important;min-height:0!important}
html.px-on #px-root main{min-height:0!important}
'''

open('/tmp/px_layer.css','w',encoding='utf-8').write(css_scoped + extra_css)
layer_js = layer_js.replace('— لم يتم تعيين قالب ضريبة', 'تُحسب عند الحفظ')
open('/tmp/px_layer.js','w',encoding='utf-8').write(layer_js)
open('/tmp/px_markup.html','w',encoding='utf-8').write(mk)
print("css", len(css_scoped)+len(extra_css), "js", len(layer_js), "markup", len(mk))
print("ids:", len(ids))
