"""Pack the faceless-shorts skill into zip(s) that claude.ai accepts (max 200 files, description max 1024 characters).

  python build_upload.py [--staged] [out.zip]   (default: E:/Youtube/Claude/projects/plugins/skill-builds/faceless-shorts.zip)
  --staged builds from the git index (what `git add` staged) instead of HEAD.

Takes the COMMITTED skill (git HEAD, so unfinished work in the working tree is left out), except
scripts/new_video.sh, which comes from the working tree when it differs (so a restore-logic fix ships at once).
Files that are byte-identical across styles (capture.mjs, timing.js, fonts, three.js...) are stored once in
<skill>/shared/, and each style's example folder gets a `.shared` list (path<TAB>shared name).
scripts/new_video.sh copies them back when it creates a project, so every project is complete as before.

If everything fits in one zip, one skill is built: faceless-shorts.zip. If not, it is split into two skills that can be
installed side by side: `faceless-shorts` (the original styles, V1 below) → faceless-shorts.zip, and
`faceless-shorts-v2` (every other style: the newer ones, and any added later) → faceless-shorts-v2.zip. Each gets the same
engine and scripts, only its own styles, its own name, a description listing its styles, and a note naming the other.
"""
import hashlib, os, re, subprocess, sys, zipfile
from collections import defaultdict

ROOT = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if a != '--staged']; STAGED = '--staged' in sys.argv[1:]
OUT = ARGS[0] if ARGS else 'E:/Youtube/Claude/projects/plugins/skill-builds/faceless-shorts.zip'
LIMIT, DESC_MAX = 200, 1024   # claude.ai upload limits: files in the zip, characters in SKILL.md's description
V1 = ['deep-dive', 'inside-out', 'night-file', 'paper-atlas', 'stick-story', 'tall-tale']   # the original pack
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

def skill_md(t, name, styles, other):
    """SKILL.md for a pack: its name, its styles in the description and table, a note naming the other pack."""
    slug_of = {m.group(1): m.group(2) for m in re.finditer(r'^\| \*\*(.+?)\*\* `([a-z0-9-]+)` \|', t, re.M)}
    name_of = {v: k for k, v in slug_of.items()}
    t = re.sub(r'^name: .*$', f'name: {name}', t, count=1, flags=re.M)
    if other:
        m = re.search(r'Styles: (.*?)\. Use whenever', t); assert m, 'description layout changed'
        items = split_top(m.group(1)); keep = []
        for it in items:
            nm = it.split(' (')[0].strip(); assert nm in slug_of, f'description style "{nm}" has no table row'
            if slug_of[nm] in styles: keep.append(it)
        t = t[:m.start(1)] + ', '.join(keep) + t[m.end(1):]
        t = '\n'.join(l for l in t.split('\n') if not (re.match(r'^\| \*\*(.+?)\*\* `([a-z0-9-]+)` \|', l) and re.match(r'^\| \*\*.+?\*\* `([a-z0-9-]+)`', l).group(1) not in styles))
        have = ', '.join(name_of[s] for s in styles if s in name_of); rest = ', '.join(name_of[s] for s in STYLES if s not in styles and s in name_of)
        note = (f"\n**This install has: {have}.** The other styles ({rest}) are in the separate `{other}` skill: if the user wants one\n"
                f"of those, say so and suggest installing `{other}` too (the engine and scripts are the same).\n")
        assert '\nWhich style:' in t, 'SKILL.md "Which style:" anchor moved'; t = t.replace('\nWhich style:', note + '\nWhich style:', 1)
    anchor = "**Read the style's STYLE.md in full before planning.**"; assert anchor in t, 'SKILL.md anchor moved'
    note = ("\n(This install is packed: files several styles share are stored once in `shared/`, and each\n"
            "`styles/<style>/example*/.shared` lists `path<TAB>shared file`. `new_video.sh` puts them back, so a new project is always\n"
            "complete: read engine code from the project it made, or look a missing example file up in `.shared`.)")
    return t.replace(anchor, anchor + note, 1)

def pack(name, styles, other=None):
    files = {p: b for p, b in ALL.items() if not p.startswith(f'{SRC}/styles/') or p.split('/')[2] in styles}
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
    sk = f'{SRC}/SKILL.md'; files[sk] = skill_md(files[sk].decode('utf-8'), name, styles, other).encode('utf-8')
    files = {name + p[len(SRC):]: b for p, b in files.items()}   # top folder = the skill's name
    desc = re.search(r'^description: (.*)$', files[f'{name}/SKILL.md'].decode('utf-8'), re.M).group(1)
    return files, desc, len(shared), sum(len(v) for v in lists.values())

def write(files, desc, n_shared, n_removed, out, name):
    if len(desc) > DESC_MAX: sys.exit(f'{name}: SKILL.md description is {len(desc)} characters: shorten it to {DESC_MAX} or less')
    if len(files) > LIMIT: sys.exit(f'{name}: {len(files)} files: still over the {LIMIT}-file limit (move a style to the other pack)')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:   # files only, no directory entries
        for p in sorted(files):
            zi = zipfile.ZipInfo(p, (2026, 1, 1, 0, 0, 0)); zi.create_system = 3   # unix mode bits: scripts stay executable
            zi.external_attr = (0o755 if '/scripts/' in p and not p.endswith('.md') else 0o644) << 16
            z.writestr(zi, files[p], zipfile.ZIP_DEFLATED)
    st = sorted({p.split('/')[2] for p in files if p.startswith(f'{name}/styles/')})
    print(f'{out}: skill "{name}", {len(files)} files, description {len(desc)} chars ({n_shared} shared, {n_removed} copies removed), '
          f'{os.path.getsize(out) / 1e6:.1f} MB, styles: {", ".join(st)}')

one = pack(SRC, STYLES)
if len(one[0]) <= LIMIT: write(*one, OUT, SRC)
else:
    v2 = [s for s in STYLES if s not in V1]; out2 = re.sub(r'(\.zip)?$', '-v2.zip', OUT, count=1)
    print(f'all styles = {len(one[0])} files (> {LIMIT}): splitting into {SRC} ({len(V1)} styles) + {SRC}-v2 ({len(v2)} styles)')
    write(*pack(SRC, [s for s in STYLES if s in V1], f'{SRC}-v2'), OUT, SRC)
    write(*pack(f'{SRC}-v2', v2, SRC), out2, f'{SRC}-v2')
