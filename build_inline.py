import re, json

SRC='pos-preview.html'
OUT='pos-inline.js'

src=open(SRC,encoding='utf-8').read()

# ---- extract pieces
s1=src.index('<style>'); e1=src.index('</style>',s1)
css=src[s1+7:e1]
d1=src.index('<style id="wdark">'); d2=src.index('</style>',d1)
css_dark=src[d1+len('<style id="wdark">'):d2]
b0=src.index('<body>')+6
js0=src.index('<script>\nconst ICONS=')
markup=src[b0:js0]
js_end=src.index('</script>',js0)
js=src[js0+len('<script>'):js_end]

ROOT='#posRoot'

def scope_selector(sel):
    sel=sel.strip()
    if not sel: return sel
    if sel==':root' or sel=='html' or sel=='body' or sel=='html,body':
        return ROOT
    if sel=='*':
        return ROOT+', '+ROOT+' *'
    sel=re.sub(r'^body\.dark\b','body.dark',sel)
    if sel.startswith('body'):
        sel=ROOT+sel[4:]
    elif sel.startswith('html'):
        sel=ROOT+sel[4:]
    elif sel.startswith(':root'):
        sel=ROOT+sel[5:]
    else:
        sel=ROOT+' '+sel
    return sel

def scope_css(text):
    out=[]; i=0; n=len(text)
    while i<n:
        # find next '{'
        j=text.find('{',i)
        if j<0:
            out.append(text[i:]); break
        prelude=text[i:j].strip()
        # find matching close brace
        depth=1; k=j+1
        while k<n and depth>0:
            if text[k]=='{': depth+=1
            elif text[k]=='}': depth-=1
            k+=1
        block=text[j+1:k-1]
        if prelude.startswith('@media') or prelude.startswith('@supports'):
            p2=prelude
            # v1585: الاستعلامات بقت على عرض الشاشة نفسها (container) مش على عرض النافذة
            for a,b in (('max-width:1100px','(max-width:1100px)'),('max-width:760px','(max-width:760px)'),('min-width:761px','(min-width:761px)')):
                if a in p2 and 'print' not in p2 and 'reduced-motion' not in p2:
                    p2='@container pos '+b
            out.append(p2+'{\n'+scope_css(block)+'\n}')
        elif prelude.startswith('@keyframes') or prelude.startswith('@-webkit-keyframes') or prelude.startswith('@font-face'):
            out.append(prelude+'{'+block+'}')
        else:
            sels=[scope_selector(s) for s in prelude.split(',')]
            out.append(', '.join(sels)+'{'+block+'}')
        i=k
    return ''.join(out)

BASE = '''
#posRoot{container-type:inline-size;container-name:pos;flex:1 1 auto;min-height:0;width:100%;display:flex;flex-direction:column;overflow:hidden;position:relative;background:var(--bg);color:var(--ink);font-family:inherit}
#posRoot .app{height:100%!important;min-height:0;flex:1 1 auto}
#posRoot #toasts{position:absolute}
'''
scoped=BASE+scope_css(css)+'\n'+scope_css(css_dark)

# ---- scope his JS lookups
jst=js
jst=jst.replace("document.getElementById(", "__BYID(")
jst=jst.replace("document.querySelectorAll(", "__ROOT.querySelectorAll(")
jst=jst.replace("document.querySelector(", "__ROOT.querySelector(")
# his own $ helper definition must be scoped too
jst=jst.replace("const $=s=>__ROOT.querySelector(s);", "const $=s=>__ROOT.querySelector(s);")

bundle = """/* مولّد آلي من pos-preview.html — الشاشة جوّه صفحة البرنامج نفسها */
(function(){
var __ROOT=null;
function __BYID(id){ return __ROOT?__ROOT.querySelector('#'+id):null; }
window.__posInline={mount:function(host){
  if(!__ROOT){
    var ex=document.getElementById('posInlineBox'); if(ex&&ex.__posRoot){ __ROOT=ex.__posRoot; return; }
    var st=document.createElement('style'); st.id='posInlineCss'; st.textContent=__CSS; document.head.appendChild(st);
    var box=document.createElement('div'); box.id='posInlineBox';
    box.style.cssText='display:flex;flex-direction:column;flex:1 1 auto;min-height:0;width:100%%;position:relative';
    box.innerHTML=__MARKUP; host.appendChild(box);
    __ROOT=box.querySelector('#posRoot')||box; box.__posRoot=__ROOT;
    try{ __RUN(); }catch(e){ try{console.error('POS inline',e)}catch(_){} }
    try{ __ROOT.classList.toggle('dark',document.documentElement.classList.contains('dark')); }catch(e){}
  }
  __ROOT.style.display='';
},unmount:function(){ if(__ROOT)__ROOT.style.display='none'; },root:function(){return __ROOT}};
var __CSS=__CSSJSON__;
var __MARKUP=__MARKUPJSON__;
function __RUN(){
%s
}
})();
""" % jst

bundle=bundle.replace('__CSSJSON__', json.dumps(scoped))
bundle=bundle.replace('__MARKUPJSON__', json.dumps('<div id="posRoot">'+markup+'</div>'))
open(OUT,'w',encoding='utf-8').write(bundle)
print('wrote',OUT,len(bundle),'bytes; css',len(scoped),'js',len(jst))
