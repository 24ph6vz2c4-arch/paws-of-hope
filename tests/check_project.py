#!/usr/bin/env python3
"""Static reference/syntax checks; run from any directory."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import re, shutil, subprocess
root=Path(__file__).resolve().parents[1]
errors=[]
class Links(HTMLParser):
    def __init__(self): super().__init__(); self.local=[]
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if k not in ('href','src') or not v: continue
            u=urlsplit(v)
            if u.scheme or u.netloc or not u.path: continue
            if u.path.startswith('/'): continue
            self.local.append(unquote(u.path))
for p in (root/'index.html',root/'game.html',root/'about.html'):
    parser=Links(); parser.feed(p.read_text(encoding='utf-8'))
    for dest in parser.local:
        if not (p.parent/dest).exists(): errors.append(f'{p.name}: missing {dest}')
for p in (root/'js').rglob('*.mjs'):
    text=p.read_text(encoding='utf-8')
    for imp in re.findall(r'(?:from\s+|import\s*\(\s*)[\'"](\.[^\'"]+)[\'"]',text):
        if not (p.parent/imp).exists(): errors.append(f'{p.relative_to(root)}: missing {imp}')
game=(root/'game.html').read_text(encoding='utf-8')
expected=['css/base.css','css/bruno.css','css/theme.css','css/world.css']
if [x for x in re.findall(r'href="(css/[^"]+)"',game)] != expected: errors.append('CSS cascade changed')
if '<style>' in game: errors.append('inline stylesheet not extracted')
if 'paws-3d-test-v124' not in (root/'js/gameplay.js').read_text(encoding='utf-8'): errors.append('existing save key missing')
for p in ('assets/models/scooby.glb','assets/models/clinic.glb','assets/models/shelter.glb','assets/audio/clinic/credits.txt','assets/textures/sanctuary-ground.jpg','js/audio-assets.js'):
    if not (root/p).is_file(): errors.append(f'missing active asset {p}')
if list(root.glob('paws-v*')) or (root/'3d.html').exists(): errors.append('legacy builds still in active tree')
if shutil.which('node'):
    for path in sorted((root/'js').rglob('*')):
        if path.suffix in ('.js','.mjs'):
            subprocess.run(['node','--check',str(path)],check=True)
else:
    print('Node not found — JS syntax test skipped; install Node before deployment.')
if errors: raise SystemExit('\n'.join(errors))
print('Local paths, CSS order, save key and active tree: OK')
