"""Pack the faceless-shorts skill into zip(s) that claude.ai accepts (max 200 files, description max 1024 characters).

  python build_upload.py [--staged] [out.zip]   (default: E:/Youtube/Claude/projects/plugins/skill-builds/faceless-shorts.zip)
  --staged builds from the git index (what `git add` staged) instead of HEAD.

Takes the COMMITTED skill (git HEAD, so unfinished work in the working tree is left out), except
scripts/new_video.sh, which comes from the working tree when it differs (so a restore-logic fix ships at once).
Files that are byte-identical across styles (capture.mjs, timing.js, fonts, three.js...) are stored once in
<skill>/shared/, and each style's example folder gets a `.shared` list (path<TAB>shared name).
scripts/new_video.sh copies them back when it creates a project, so every project is complete as before.

If everything fits in one zip, one skill is built: faceless-shorts.zip. If not, it is split into themed skills that can be
installed side by side, one per group in GROUPS below (similar styles together, so an install is a set that belongs
together and shares its engine files): faceless-shorts-art.zip, faceless-shorts-explainers.zip... next to OUT. Each pack
gets the same engine and scripts, only its own styles, its own name, a description listing its styles, and a note saying
which other pack has each of the other styles. A new style must be added to a group: the build stops if one is missing,
or if a pack passes 200 files, a 1024-character description or 30 MB unzipped. To fit, the zip's copies (never the repo's files) of
big textures inside .glb models are scaled to 1024 px (and their normals, UVs and skin weights stored as
normalized integers) and a style's own reference pictures to 1600 px (Claude sees
images at about that size anyway).
"""
import hashlib, io, json, os, re, struct, subprocess, sys, zipfile
import numpy as np
from PIL import Image
from collections import defaultdict

ROOT = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if a != '--staged']; STAGED = '--staged' in sys.argv[1:]
OUT = ARGS[0] if ARGS else 'E:/Youtube/Claude/projects/plugins/skill-builds/faceless-shorts.zip'
LIMIT, DESC_MAX, MB_MAX = 200, 1024, 30   # claude.ai upload limits: files in the zip, characters in SKILL.md's description, MB per skill
GLB_TEX, DOC_PX = 1024, 1600   # in the zip only: PNG textures inside .glb models and a style's own reference pictures are scaled down to this
GROUPS = {   # pack name → its styles (slugs; styles not built yet are skipped). Add every new style to the closest group.
    'faceless-shorts-art': ['madhubani', 'warli', 'miniature', 'ukiyoe', 'shadow-puppet', 'ink-wash', 'paper-cutout', 'stained-glass'],
    'faceless-shorts-explainers': ['inside-out', 'breakdown', 'blueprint', 'stick-story', 'whiteboard', 'chalkboard'],
    'faceless-shorts-stories': ['comic', 'pixel', 'anime', 'cel-anime-80s', 'paper-atlas'],
    'faceless-shorts-3d': ['deep-dive', 'night-file', 'tall-tale', 'upgrade-ladder'],
    'faceless-shorts-pulse': ['pulse'],   # alone: its realistic cast models fill most of the 30 MB
}
SRC = 'faceless-shorts'

def git(*a, binary=False):
    r = subprocess.run(['git', *a], cwd=ROOT, capture_output=True, check=True)
    return r.stdout if binary else r.stdout.decode('utf-8')

if STAGED: paths = [p for p in git('ls-files', '--cached', SRC).splitlines() if p]
else: paths = [p for p in git('ls-tree', '-r', '--name-only', 'HEAD', SRC).splitlines() if p]
ALL = {p: git('show', f'{":" if STAGED else "HEAD:"}{p}', binary=True) for p in paths}
nv = f'{SRC}/scripts/new_video.sh'
with open(os.path.join(ROOT, nv), 'rb') as f: wt = f.read()
if wt != ALL[nv]: ALL[nv] = wt; print('new_video.sh: using the working-tree version')
STYLES = sorted({p.split('/')[2] for p in ALL if p.startswith(f'{SRC}/styles/')})

def split_top(s):   # split on commas that are not inside parentheses
    out, depth, cur = [], 0, ''
    for ch in s:
        if ch == '(': depth += 1
        elif ch == ')': depth -= 1
        if ch == ',' and depth == 0: out.append(cur.strip()); cur = ''
        else: cur += ch
    return out + [cur.strip()] if cur.strip() else out

def skill_md(t, name, styles, others):
    """SKILL.md for a pack: its name, its styles in the description and table, a note naming where the others are.
    others = {style slug: pack name} for every style that is not in this pack."""
    slug_of = {m.group(1): m.group(2) for m in re.finditer(r'^\| \*\*(.+?)\*\* `([a-z0-9-]+)` \|', t, re.M)}
    name_of = {v: k for k, v in slug_of.items()}
    t = re.sub(r'^name: .*$', f'name: {name}', t, count=1, flags=re.M)
    if others:
        m = re.search(r'Styles: (.*?)\. Use whenever', t); assert m, 'description layout changed'
        items = split_top(m.group(1)); keep = []
        for it in items:
            nm = it.split(' (')[0].strip(); assert nm in slug_of, f'description style "{nm}" has no table row'
            if slug_of[nm] in styles: keep.append(it)
        t = t[:m.start(1)] + ', '.join(keep) + t[m.end(1):]
        t = '\n'.join(l for l in t.split('\n') if not (re.match(r'^\| \*\*(.+?)\*\* `([a-z0-9-]+)` \|', l) and re.match(r'^\| \*\*.+?\*\* `([a-z0-9-]+)`', l).group(1) not in styles))
        have = ', '.join(name_of[s] for s in styles if s in name_of)
        by_pack = defaultdict(list)
        for s, pk in others.items():
            if s in name_of: by_pack[pk].append(name_of[s])
        where = '; '.join(f'{", ".join(v)} → `{pk}`' for pk, v in sorted(by_pack.items(), key=lambda kv: list(GROUPS).index(kv[0]) if kv[0] in GROUPS else 99))
        note = (f"\n**This install has: {have}.** The other styles are in separate skills: {where}. If the user wants one of\n"
                f"those, say so and suggest installing that skill too (the engine and scripts are the same).\n")
        assert '\nWhich style:' in t, 'SKILL.md "Which style:" anchor moved'; t = t.replace('\nWhich style:', note + '\nWhich style:', 1)
    anchor = "**Read the style's STYLE.md in full before planning.**"; assert anchor in t, 'SKILL.md anchor moved'
    note = ("\n(This install is packed: files several styles share are stored once in `shared/`, and each\n"
            "`styles/<style>/example*/.shared` lists `path<TAB>shared file`. `new_video.sh` puts them back, so a new project is always\n"
            "complete: read engine code from the project it made, or look a missing example file up in `.shared`.)")
    return t.replace(anchor, anchor + note, 1)


def _img(b, px, fmt):   # scale an image down so its longest side is px; keep the format; None if it would not get smaller
    I = Image.open(io.BytesIO(b))
    if max(I.size) <= px: return None
    I.thumbnail((px, px), Image.LANCZOS); o = io.BytesIO()
    if fmt == 'PNG': I.save(o, 'PNG', optimize=True)
    else: I.convert('RGB').save(o, 'JPEG', quality=88)
    return o.getvalue() if len(o.getvalue()) < len(b) else None

def slim_glb(b):
    """A smaller .glb: textures scaled down to GLB_TEX px, and skin weights, normals and UVs stored as normalized
    integers (core glTF + KHR_mesh_quantization, which three.js's GLTFLoader reads with no decoder). Positions, morph
    targets, bones, materials and names are untouched, so it renders the same."""
    n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); base = 20 + n + 8
    binlen = struct.unpack('<I', b[20 + n:24 + n])[0]; data = b[base:base + binlen]; views = j['bufferViews']; repl, stride = {}, {}
    A = j.get('accessors', [])
    for im in j.get('images', []):
        if 'bufferView' not in im: continue
        v = views[im['bufferView']]; o = v.get('byteOffset', 0)
        s = _img(data[o:o + v['byteLength']], GLB_TEX, 'PNG' if im.get('mimeType') == 'image/png' else 'JPEG')
        if s: repl[im['bufferView']] = s
    users = defaultdict(int)   # only rewrite a bufferView that one accessor owns
    for a in A:
        if 'bufferView' in a: users[a['bufferView']] += 1
        for k in ('indices', 'values'):
            if k in a.get('sparse', {}): users[a['sparse'][k]['bufferView']] += 2
    done, quant = set(), False
    for m in j.get('meshes', []):
        for pr in m['primitives']:
            for k, i in pr['attributes'].items():
                a = A[i]; bv = a.get('bufferView')
                if i in done or k not in ('WEIGHTS_0', 'NORMAL', 'TEXCOORD_0') or a['componentType'] != 5126 or bv is None: continue
                if 'sparse' in a or users[bv] != 1 or views[bv].get('byteStride') or a.get('byteOffset', 0): continue
                nc = {'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; o = views[bv].get('byteOffset', 0)
                x = np.frombuffer(data, '<f4', a['count'] * nc, o).reshape(a['count'], nc)
                if k == 'WEIGHTS_0':   # unsigned byte / 255, each vertex's weights still adding up to exactly 1
                    q = np.rint(np.clip(x, 0, 1) * 255).astype(np.int32); r = np.arange(len(q))
                    q[r, q.argmax(1)] += 255 - q.sum(1); q = np.clip(q, 0, 255).astype(np.uint8); ct = 5121
                elif k == 'NORMAL':   # signed byte / 127, padded to 4 bytes per vertex
                    q = np.zeros((len(x), 4), np.int8); q[:, :3] = np.rint(np.clip(x, -1, 1) * 127); ct = 5120; stride[bv] = 4; quant = True
                else:                 # UVs inside 0..1 as unsigned short / 65535
                    if x.size and (x.min() < 0 or x.max() > 1): continue
                    q = np.rint(x * 65535).astype(np.uint16); ct = 5123; quant = True
                repl[bv] = q.tobytes(); a['componentType'] = ct; a['normalized'] = True; a.pop('min', None); a.pop('max', None); done.add(i)
    if not repl: return b
    if quant:
        for key in ('extensionsUsed', 'extensionsRequired'):
            if 'KHR_mesh_quantization' not in j.setdefault(key, []): j[key].append('KHR_mesh_quantization')
    new = bytearray()
    for i, v in enumerate(views):
        o = v.get('byteOffset', 0); d = repl.get(i, data[o:o + v['byteLength']])
        while len(new) % 4: new.append(0)
        v['byteOffset'] = len(new); v['byteLength'] = len(d); new += d
        if i in stride: v['byteStride'] = stride[i]
    while len(new) % 4: new.append(0)
    j['buffers'][0]['byteLength'] = len(new); js = json.dumps(j, separators=(',', ':')).encode()
    while len(js) % 4: js += b' '
    return (struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(new)) + struct.pack('<I', len(js)) + b'JSON' + js
            + struct.pack('<I', len(new)) + b'BIN\x00' + bytes(new))

def slim(p, b):   # the zip's copy of one file: big model textures and big reference pictures made smaller
    parts = p.split('/'); low = p.lower()
    if low.endswith('.glb'): return slim_glb(b)
    if len(parts) == 4 and parts[1] == 'styles' and low.endswith(('.png', '.jpg', '.jpeg')):   # styles/<style>/<picture>
        return _img(b, DOC_PX, 'PNG' if low.endswith('.png') else 'JPEG') or b
    return b

def pack(name, styles, others=None):
    files = {p: SLIM.get(p, b) for p, b in ALL.items() if not p.startswith(f'{SRC}/styles/') or p.split('/')[2] in styles}
    groups = defaultdict(list)   # identical files inside styles/<style>/example*/ (example, example-<look>)
    for p, b in files.items():
        parts = p.split('/')
        if len(parts) > 4 and parts[1] == 'styles' and (parts[3] == 'example' or parts[3].startswith('example-')): groups[hashlib.sha1(b).hexdigest()].append(p)
    shared, lists = {}, defaultdict(list)
    for h, ps in groups.items():
        if len(ps) < 2: continue
        sn = f'{h[:8]}-{os.path.basename(ps[0])}'; shared[f'{SRC}/shared/{sn}'] = files[ps[0]]
        for p in ps:
            parts = p.split('/'); lists['/'.join(parts[:4])].append(f'{"/".join(parts[4:])}\t{sn}'); del files[p]
    files.update(shared)
    for ex, lines in lists.items(): files[f'{ex}/.shared'] = ('\n'.join(sorted(lines)) + '\n').encode()
    sk = f'{SRC}/SKILL.md'; files[sk] = skill_md(files[sk].decode('utf-8'), name, styles, others).encode('utf-8')
    files = {name + p[len(SRC):]: b for p, b in files.items()}   # top folder = the skill's name
    desc = re.search(r'^description: (.*)$', files[f'{name}/SKILL.md'].decode('utf-8'), re.M).group(1)
    return files, desc, len(shared), sum(len(v) for v in lists.values())

def check(files, desc, name):
    """claude.ai's skill rules (except zip size), plus our own packing: stops the build with a clear message."""
    bad = lambda msg: sys.exit(f'{name}: {msg}')
    if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', name) or len(name) > 64:
        bad('skill name must be lowercase letters, numbers and single hyphens, 64 characters at most')
    if re.search(r'claude|anthropic', name): bad('skill name must not contain "claude" or "anthropic"')
    if not desc.strip(): bad('SKILL.md description is empty')
    if len(desc) > DESC_MAX: bad(f'SKILL.md description is {len(desc)} characters: shorten it to {DESC_MAX} or less')
    if re.search(r'[<>]', desc): bad('SKILL.md description must not contain < or > (XML tags are not allowed)')
    raw = sum(map(len, files.values()))   # claude.ai measures the UNZIPPED size
    if raw > MB_MAX * 1e6: bad(f'{raw / 1e6:.1f} MB unzipped: over the {MB_MAX} MB skill limit (move a style to another group, or shrink its assets)')
    if len(files) > LIMIT: bad(f'{len(files)} files: over the {LIMIT}-file limit (move a style to another group in GROUPS)')
    outside = [p for p in files if not p.startswith(f'{name}/')]
    if outside: bad(f'files outside the top folder {name}/: {outside[:3]}')
    sk = files.get(f'{name}/SKILL.md')
    if sk is None: bad(f'no SKILL.md in the top folder {name}/')
    fm = re.match(r'---\r?\n(.*?)\r?\n---\r?\n', sk.decode('utf-8'), re.S)
    if not fm: bad('SKILL.md must start with a --- front matter block')
    head = dict(re.findall(r'^([a-z-]+): ?(.*)$', fm.group(1), re.M))
    if head.get('name') != name: bad(f'SKILL.md front matter name is "{head.get("name")}", expected "{name}"')
    if head.get('description') != desc: bad('SKILL.md front matter description is missing or not on one line')
    for p, b in files.items():   # every file a .shared list names must be in shared/
        if p.endswith('/.shared'):
            for line in b.decode('utf-8').splitlines():
                rel, sn = line.split('\t')
                if f'{name}/shared/{sn}' not in files: bad(f'{p} lists {rel} → shared/{sn}, which is not in the zip')
    if not any(p.startswith(f'{name}/styles/') and p.endswith('/STYLE.md') for p in files): bad('no styles in this pack')

def write(files, desc, n_shared, n_removed, out, name):
    check(files, desc, name)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:   # files only, no directory entries
        for p in sorted(files):
            zi = zipfile.ZipInfo(p, (2026, 1, 1, 0, 0, 0)); zi.create_system = 3   # unix mode bits: scripts stay executable
            zi.external_attr = (0o755 if '/scripts/' in p and not p.endswith('.md') else 0o644) << 16
            z.writestr(zi, files[p], zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(out) as z:   # read it back: every file there, nothing corrupt
        if sorted(z.namelist()) != sorted(files) or z.testzip() is not None: sys.exit(f'{out}: the written zip does not match, build it again')
    st = sorted({p.split('/')[2] for p in files if p.startswith(f'{name}/styles/')})
    print(f'{out}: skill "{name}", {len(files)} files, description {len(desc)} chars ({n_shared} shared, {n_removed} copies removed), '
          f'{os.path.getsize(out) / 1e6:.1f} MB zipped, {sum(map(len, files.values())) / 1e6:.1f} MB unzipped, styles: {", ".join(st)}')
    sk = files[f'{name}/SKILL.md'].decode('utf-8')
    names = {m.group(2): m.group(1) for m in re.finditer(r'^\| \*\*(.+?)\*\* `([a-z0-9-]+)` \|', sk, re.M)}
    BUILT.append((os.path.basename(out), name, [names.get(s, s) for s in st], os.path.getsize(out), sum(map(len, files.values()))))

def readme(folder):
    """README.md next to the zips: which zip carries which styles, so the right one gets uploaded."""
    from datetime import datetime
    src = 'staged files (git index)' if STAGED else f'commit {git("rev-parse", "--short", "HEAD").strip()}'
    mine = {b[0] for b in BUILT}
    old = sorted(f for f in os.listdir(folder) if f.endswith('.zip') and f not in mine)
    L = ['# faceless-shorts upload zips', '',
         f'Built {datetime.now():%Y-%m-%d %H:%M} from {src} by `build_upload.py`. Upload each zip as its own skill on claude.ai',
         '(limits per skill: 30 MB unzipped, 200 files, 1024-character description).', '',
         '| zip | skill | styles | zipped | unzipped |', '|---|---|---|---|---|']
    L += [f'| `{z}` | `{n}` | {", ".join(st)} | {zs / 1e6:.1f} MB | {us / 1e6:.1f} MB |' for z, n, st, zs, us in BUILT]
    if old: L += ['', '**Old zips in this folder, not from this build (do not upload):** ' + ', '.join(f'`{f}`' for f in old) + '.',
                  'Before installing the zips above, remove any older faceless-shorts skills that carry the same styles.']
    with open(os.path.join(folder, 'README.md'), 'w', encoding='utf-8') as f: f.write('\n'.join(L) + '\n')
    print(f'{folder}/README.md: which zip carries which styles')

BUILT = []   # (zip, skill, styles, zipped bytes, unzipped bytes) for README.md
SLIM = {}   # path → smaller copy, for files slim() shrinks
for p, b in ALL.items():
    s = slim(p, b)
    if s is not b and len(s) < len(b): SLIM[p] = s
if SLIM: print(f'shrunk {len(SLIM)} big textures and pictures in the zip copy: '
               f'{sum(len(ALL[p]) for p in SLIM) / 1e6:.1f} -> {sum(map(len, SLIM.values())) / 1e6:.1f} MB')

one = pack(SRC, STYLES)
if len(one[0]) <= LIMIT: write(*one, OUT, SRC)
else:
    loose = [s for s in STYLES if not any(s in g for g in GROUPS.values())]
    if loose: sys.exit(f'style(s) {", ".join(loose)} not in any GROUPS pack: add each to the closest group in build_upload.py')
    packs = {n: [s for s in st if s in STYLES] for n, st in GROUPS.items()}
    packs = {n: st for n, st in packs.items() if st}
    where = {s: n for n, st in packs.items() for s in st}
    print(f'all styles = {len(one[0])} files (> {LIMIT}): splitting into {len(packs)} skills: '
          + '; '.join(f'{n} ({len(st)} styles)' for n, st in packs.items()))
    for n, st in packs.items():
        write(*pack(n, st, {s: p for s, p in where.items() if p != n}), f'{os.path.dirname(OUT)}/{n}.zip', n)
readme(os.path.dirname(OUT) or '.')
