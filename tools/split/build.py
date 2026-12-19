#!/usr/bin/env python3
"""v1739 split builder (DRY RUN by default).

Reads index.html, extracts inline <script> blocks, groups them into N contiguous
chunks, and writes:
  build/split/chunk-NN-<hash>.js   external files
  build/split/index.split.html     rewritten page (NOT the live index.html)
  build/split/manifest.json        what went where

Why contiguous, and why the cut rules below:
  The page has hundreds of inline blocks that touch the DOM at top level, and a
  couple that use document.write. Execution order must stay exactly the same as
  the original page, so every chunk is a CONTIGUOUS run of blocks and is loaded
  with a plain blocking <script src> (no defer/async) placed at the position of
  the run's first block.

  A block that must stay inline (document.write / document.currentScript) can
  never sit in the MIDDLE of a run, otherwise the blocks after it would run
  before it. So every keep-inline block forces a cut: it ends the current run
  and the next run starts after it. Inside a run there are therefore only
  externalizable blocks, and the inline blocks stay exactly where they were.

  Blocks are copied with their attributes so type/id/nonce survive the move.
"""
import re, sys, json, hashlib, os

SRC = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
NCHUNK = int(sys.argv[2]) if len(sys.argv) > 2 else 8
OUT = sys.argv[3] if len(sys.argv) > 3 else 'build/split'
DRY = '--write' not in sys.argv

src = open(SRC, encoding='utf-8').read()
pat = re.compile(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', re.S)
blocks = []
for m in pat.finditer(src):
    blocks.append({'start': m.start(), 'end': m.end(), 'attrs': m.group(1), 'js': m.group(2)})

keep_inline = set()
for i, b in enumerate(blocks):
    if 'document.write' in b['js'] or 'currentScript' in b['js']:
        keep_inline.add(i)

# only big, safe blocks are worth externalizing
cand = [i for i in range(len(blocks)) if i not in keep_inline and len(blocks[i]['js']) > 200]

# split the candidate sequence into N contiguous runs, never letting a run span
# across a keep-inline block
runs = []
cur, acc = [], 0
total = sum(len(blocks[i]['js']) for i in cand)
target = total / NCHUNK if NCHUNK else total
last = None
for i in cand:
    if cur and last is not None and any(j in keep_inline for j in range(last + 1, i)):
        runs.append(cur); cur, acc = [], 0
    cur.append(i); acc += len(blocks[i]['js']); last = i
    if acc >= target and len(runs) < NCHUNK - 1:
        runs.append(cur); cur, acc = [], 0
if cur:
    runs.append(cur)

os.makedirs(OUT, exist_ok=True)
manifest = {'src': SRC, 'nchunk': len(runs), 'files': [], 'inline_kept': len(keep_inline),
            'total_blocks': len(blocks), 'total_js_bytes': total}

# rebuild the page: first block of a run becomes the <script src>, the rest of
# the run disappears, keep-inline blocks are copied verbatim
replace = {}
for n, run in enumerate(runs, 1):
    js = '\n;\n'.join(blocks[i]['js'] for i in run)
    h = hashlib.sha256(js.encode()).hexdigest()[:10]
    name = 'chunk-%02d-%s.js' % (n, h)
    manifest['files'].append({'file': name, 'blocks': len(run), 'bytes': len(js),
                              'first_block': run[0], 'last_block': run[-1]})
    attrs = blocks[run[0]]['attrs']
    if 'src=' in attrs:
        attrs = re.sub(r'\s*src="[^"]*"', '', attrs)
    replace[run[0]] = '<script%s src="%s"></script>' % (attrs, name)
    for i in run[1:]:
        replace[i] = ''
    if not DRY:
        open(os.path.join(OUT, name), 'w', encoding='utf-8').write(js)

html = []
pos = 0
for i, b in enumerate(blocks):
    if i not in replace:
        continue
    html.append(src[pos:b['start']])
    html.append(replace[i])
    pos = b['end']
html.append(src[pos:])
split_html = ''.join(html)
manifest['html_bytes'] = len(split_html.encode())
manifest['orig_bytes'] = len(src.encode())

if not DRY:
    open(os.path.join(OUT, 'index.split.html'), 'w', encoding='utf-8').write(split_html)
    json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)

json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(manifest, ensure_ascii=False, indent=1))
print('DRY RUN - nothing rewritten' if DRY else 'WRITTEN to ' + OUT)
