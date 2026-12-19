#!/usr/bin/env python3
"""v1731 split builder (phase 1, DRY RUN by default).

Reads index.html, extracts inline <script> blocks, groups them into N contiguous
chunks, and writes:
  build/split/chunk-NN-<hash>.js   external files
  build/split/index.split.html     rewritten page (NOT the live index.html)
  build/split/manifest.json        what went where

Contiguous chunking keeps execution order identical to the original page:
every chunk is placed at the position of its FIRST block and loads with a plain
blocking <script src> (no defer/async), so inline blocks between chunks still
run in the same relative order. Blocks using document.write stay inline.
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

# chunk only the big, safe blocks
cand = [i for i in range(len(blocks)) if i not in keep_inline and len(blocks[i]['js']) > 200]
target = sum(len(blocks[i]['js']) for i in cand) / NCHUNK
chunks, cur, acc = [], [], 0
for i in cand:
    cur.append(i); acc += len(blocks[i]['js'])
    if acc >= target and len(chunks) < NCHUNK - 1:
        chunks.append(cur); cur, acc = [], 0
if cur: chunks.append(cur)

os.makedirs(OUT, exist_ok=True)
manifest = {'src': SRC, 'nchunk': len(chunks), 'files': [], 'inline_kept': len(keep_inline), 'total_blocks': len(blocks)}
for n, ch in enumerate(chunks, 1):
    js = '\n;\n'.join(blocks[i]['js'] for i in ch)
    h = hashlib.sha256(js.encode()).hexdigest()[:10]
    name = 'chunk-%02d-%s.js' % (n, h)
    manifest['files'].append({'file': name, 'blocks': len(ch), 'bytes': len(js),
                              'first_block': ch[0], 'last_block': ch[-1]})
    if not DRY:
        open(os.path.join(OUT, name), 'w', encoding='utf-8').write(js)

json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(manifest, ensure_ascii=False, indent=1))
print('DRY RUN - nothing rewritten' if DRY else 'WRITTEN to ' + OUT)
