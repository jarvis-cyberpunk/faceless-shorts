"""Pack the faceless-shorts skill into a zip that claude.ai accepts (max 200 files).

  python build_upload.py [--staged] [out.zip]   (default: E:/Youtube/Claude/projects/plugins/skill-builds/faceless-shorts.zip)
  --staged builds from the git index (what `git add` staged) instead of HEAD.

Takes the COMMITTED skill (git HEAD, so unfinished work in the working tree is left out), except
scripts/new_video.sh, which comes from the working tree when it differs (so a restore-logic fix ships at once).
Files that are byte-identical across styles (capture.mjs, timing.js, fonts, three.js...) are stored once in
faceless-shorts/shared/, and each style's example gets a `.shared` list (path<TAB>shared name).
scripts/new_video.sh copies them back when it creates a project, so every project is complete as before.
"""
import hashlib, os, re, subprocess, sys, zipfile
from collections import defaultdict

ROOT = os.path.dirname(os.path.abspath(__file__))
ARGS = [a for a in sys.argv[1:] if a != '--staged']; STAGED = '--staged' in sys.argv[1:]
OUT = ARGS[0] if ARGS else 'E:/Youtube/Claude/projects/plugins/skill-builds/faceless-shorts.zip'
LIMIT, DESC_MAX = 200, 1024   # claude.ai upload limits: files in the zip, characters in SKILL.md's description

def git(*a, binary=False):
    r = subprocess.run(['git', *a], cwd=ROOT, capture_output=True, check=True)
    return r.stdout if binary else r.stdout.decode('utf-8')

if STAGED: paths = [p for p in git('ls-files', '--cached', 'faceless-shorts').splitlines() if p]
else: paths = [p for p in git('ls-tree', '-r', '--name-only', 'HEAD', 'faceless-shorts').splitlines() if p]
files = {p: git('show', f'{":" if STAGED else "HEAD:"}{p}', binary=True) for p in paths}
nv = 'faceless-shorts/scripts/new_video.sh'
with open(os.path.join(ROOT, nv), 'rb') as f: wt = f.read()
if wt != files[nv]: files[nv] = wt; print('new_video.sh: using the working-tree version')

# group identical files that live inside styles/<style>/example*/ (example, example-<look>)
groups = defaultdict(list)
for p, b in files.items():
    parts = p.split('/')
    if len(parts) > 4 and parts[1] == 'styles' and (parts[3] == 'example' or parts[3].startswith('example-')): groups[hashlib.sha1(b).hexdigest()].append(p)
shared, lists = {}, defaultdict(list)
for h, ps in groups.items():
    if len(ps) < 2: continue
    name = f'{h[:8]}-{os.path.basename(ps[0])}'
    shared[f'faceless-shorts/shared/{name}'] = files[ps[0]]
    for p in ps:
        parts = p.split('/'); ex = '/'.join(parts[:4]); rel = '/'.join(parts[4:])
        lists[ex].append(f'{rel}\t{name}'); del files[p]
files.update(shared)
# tell Claude (in the packed SKILL.md only) where the shared files went
sk = 'faceless-shorts/SKILL.md'; anchor = "**Read the style's STYLE.md in full before planning.**"
t = files[sk].decode('utf-8'); assert anchor in t, 'SKILL.md anchor moved'
NOTE = ("\n(This install is packed: files several styles share are stored once in `shared/`, and each\n"
        "`styles/<style>/example*/.shared` lists `path<TAB>shared file`. `new_video.sh` puts them back, so a new project is always\n"
        "complete: read engine code from the project it made, or look a missing example file up in `.shared`.)")
files[sk] = t.replace(anchor, anchor + NOTE, 1).encode('utf-8')
for ex, lines in lists.items(): files[f'{ex}/.shared'] = ('\n'.join(sorted(lines)) + '\n').encode()

desc = re.search(r'^description: (.*)$', files['faceless-shorts/SKILL.md'].decode('utf-8'), re.M).group(1)
if len(desc) > DESC_MAX: sys.exit(f'SKILL.md description is {len(desc)} characters: shorten it to {DESC_MAX} or less')
if len(files) > LIMIT: sys.exit(f'{len(files)} files: still over the {LIMIT}-file limit')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:   # files only, no directory entries
    for p in sorted(files):
        zi = zipfile.ZipInfo(p, (2026, 1, 1, 0, 0, 0)); zi.create_system = 3   # unix mode bits: scripts stay executable
        zi.external_attr = (0o755 if '/scripts/' in p and not p.endswith('.md') else 0o644) << 16
        z.writestr(zi, files[p], zipfile.ZIP_DEFLATED)
print(f'{OUT}: {len(files)} files, description {len(desc)} chars ({len(shared)} shared, {sum(len(v) for v in lists.values())} copies removed), '
      f'{os.path.getsize(OUT) / 1e6:.1f} MB, styles: {", ".join(sorted({p.split("/")[2] for p in files if p.startswith("faceless-shorts/styles/")}))}')
