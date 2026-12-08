# Build realistic cast members with MakeHuman (MPFB2 in Blender) and export each one as a rigged .glb for three.js.
#   blender -b --python tools/mh_build.py -- <cast.json> <out_dir>
# cast.json = { "people": [ { "name": "hero", "phenotype": {...}, "skin": "young_caucasian_female", "hair": "long01",
#                            "eyebrows": "eyebrow010", "eyelashes": "eyelashes02", "eyes": "brown",
#                            "clothes": ["female_casualsuit01", "shoes02"], "proxy": "" }, ... ] }
# phenotype keys (0..1): gender (0 f, 1 m), age (0.5 = 25 y, 1 = 90 y, 0.1875 = 11 y), muscle, weight, height,
#   proportions, cupsize, firmness, race { african, asian, caucasian }
# All MakeHuman assets used here are CC0. Materials are rebuilt as plain Principled BSDF + image textures so the
# glTF exporter keeps them. Output: <out_dir>/<name>.glb (mesh with skin weights, "default" MakeHuman rig incl. face bones).
import bpy, sys, os, json, math

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
CAST, OUT = argv[0], argv[1]
os.makedirs(OUT, exist_ok=True)

from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.assetservice import AssetService
from bl_ext.user_default.mpfb.services.objectservice import ObjectService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
from bl_ext.user_default.mpfb.services.faceservice import FaceService
import numpy as np
import bmesh

# ARKit face units exported as morph targets (enough for blinks, talking, smiles, frowns, fear, pain, surprise)
FACE_UNITS = ['eyeBlinkLeft', 'eyeBlinkRight', 'eyeWideLeft', 'eyeWideRight', 'eyeSquintLeft', 'eyeSquintRight',
              'browInnerUp', 'browDownLeft', 'browDownRight', 'browOuterUpLeft', 'browOuterUpRight',
              'jawOpen', 'mouthClose', 'mouthFunnel', 'mouthPucker', 'mouthSmileLeft', 'mouthSmileRight',
              'mouthFrownLeft', 'mouthFrownRight', 'mouthStretchLeft', 'mouthStretchRight', 'mouthPressLeft', 'mouthPressRight',
              'mouthLowerDownLeft', 'mouthLowerDownRight', 'mouthUpperUpLeft', 'mouthUpperUpRight',
              'cheekSquintLeft', 'cheekSquintRight', 'noseSneerLeft', 'noseSneerRight', 'cheekPuff']


def clear_scene():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.armatures):
        for b in list(coll):
            if b.users == 0: coll.remove(b)


def read_mhmat(path):
    d = {}
    if not path or not os.path.exists(path): return d
    for line in open(path, encoding='utf8', errors='ignore'):
        line = line.strip()
        if not line or line.startswith('#'): continue
        k, _, v = line.partition(' ')
        d[k] = v.strip()
    d['_dir'] = os.path.dirname(path)
    return d


def tex_path(mat, key):
    v = mat.get(key)
    if not v: return None
    for cand in (os.path.join(mat['_dir'], v), os.path.join(mat['_dir'], os.path.basename(v))):
        if os.path.exists(cand): return cand
    return None


def pbr_material(name, mhmat, *, rough=0.6, alpha=False, sss=0.0, tint=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; bsdf = nt.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value = rough
    dif = tex_path(mhmat, 'diffuseTexture')
    if dif:
        img = nt.nodes.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(dif, check_existing=True)
        nt.links.new(img.outputs['Color'], bsdf.inputs['Base Color'])
        if alpha:
            nt.links.new(img.outputs['Alpha'], bsdf.inputs['Alpha'])
    else:
        c = [float(x) for x in mhmat.get('diffuseColor', '0.8 0.8 0.8').split()[:3]]
        bsdf.inputs['Base Color'].default_value = (*c, 1)
    nrm = tex_path(mhmat, 'normalmapTexture')
    if nrm:
        img = nt.nodes.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(nrm, check_existing=True); img.image.colorspace_settings.name = 'Non-Color'
        nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(img.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    if alpha:
        try: m.blend_method = 'HASHED'
        except Exception: pass
    return m


def set_material(obj, mat):
    obj.data.materials.clear(); obj.data.materials.append(mat)


def find(sub, name, ext):
    p = AssetService.find_asset_absolute_path(f"{name}/{name}.{ext}" if '/' not in name else name, asset_subdir=sub)
    if p is None: p = AssetService.find_asset_absolute_path(f"{name}.{ext}", asset_subdir=sub)
    if p is None: raise RuntimeError(f"asset not found: {sub}/{name}.{ext}")
    return p


def mhmat_for_mhclo(mhclo):
    mat = None
    for line in open(mhclo, encoding='utf8', errors='ignore'):
        if line.startswith('material '): mat = line.split(' ', 1)[1].strip()
    if mat:
        p = os.path.join(os.path.dirname(mhclo), mat)
        if os.path.exists(p): return p
    cands = [f for f in os.listdir(os.path.dirname(mhclo)) if f.endswith('.mhmat')]
    return os.path.join(os.path.dirname(mhclo), cands[0]) if cands else None


def add_face_units(basemesh):
    n = 0
    for name in FACE_UNITS:
        path = TargetService.target_full_path(name)
        if path: TargetService.load_target(basemesh, path, weight=0.0, name=name); n += 1
    if n: FaceService.interpolate_targets(basemesh)
    print('face units loaded:', n)


def bake_mesh(obj):
    """Bake the body shape (modelling shape keys) into the base mesh, keep only the face-unit keys (re-based onto the
    baked body), then delete what the mask modifiers hide (helper geometry, skin under clothes). Keeps the armature."""
    me = obj.data; nv = len(me.vertices)
    keys = me.shape_keys.key_blocks if me.shape_keys else []
    face = {}
    if len(keys):
        get = lambda kb: (lambda a: (kb.data.foreach_get('co', a), a.reshape(-1, 3))[1])(np.empty(nv * 3, dtype=np.float32))
        basis = get(keys[0]); body = basis.copy()
        for kb in keys[1:]:
            d = get(kb) - basis
            if kb.name in FACE_UNITS: face[kb.name] = d
            elif kb.value != 0 and not kb.mute: body += kb.value * d
        obj.shape_key_clear()
        me.vertices.foreach_set('co', body.ravel())
        if face:
            obj.shape_key_add(name='Basis', from_mix=False)
            for name, d in face.items():
                if np.abs(d).max() < 1e-6: continue
                kb = obj.shape_key_add(name=name, from_mix=False); kb.data.foreach_set('co', (body + d).ravel())
    me.update()
    # masks -> delete vertices (shape keys survive bmesh edits)
    for mod in list(obj.modifiers):
        if mod.type == 'ARMATURE': continue
        if mod.type == 'MASK' and mod.vertex_group in obj.vertex_groups:
            gi = obj.vertex_groups[mod.vertex_group].index
            ingroup = [any(g.group == gi and g.weight > 0 for g in v.groups) for v in me.vertices]
            bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
            kill = [bm.verts[i] for i, g in enumerate(ingroup) if (g if mod.invert_vertex_group else not g)]
            bmesh.ops.delete(bm, geom=kill, context='VERTS'); bm.to_mesh(me); bm.free(); me.update()
        obj.modifiers.remove(mod)


def build(person):
    clear_scene()
    info = HumanService._create_default_human_info_dict()
    ph = info['phenotype']; ph.update({k: v for k, v in person.get('phenotype', {}).items() if k != 'race'})
    if 'race' in person.get('phenotype', {}): ph['race'].update(person['phenotype']['race'])
    info['rig'] = person.get('rig', 'default')
    info['name'] = person['name']
    settings = HumanService.get_default_deserialization_settings(); settings['subdiv_levels'] = 0; settings['load_clothes'] = False
    basemesh = HumanService.deserialize_from_dict(info, settings)
    sub = 0
    parts = []   # (object, mhmat dict, kind)
    def add(kind, name, subdir, ext='mhclo'):
        path = find(subdir, name, ext)
        lic = {'asset': f'{subdir}/{name}'}
        for line in open(path, encoding='utf8', errors='ignore'):
            for key in ('license', 'author', 'homepage'):
                if line.lower().startswith(key + ' ') or line.lower().startswith('# ' + key): lic[key] = line.split(' ', 1 if line.startswith(key) else 2)[-1].strip()
        CREDITS.append(lic)
        obj = HumanService.add_mhclo_asset(path, basemesh, asset_type=kind, subdiv_levels=sub, material_type='MAKESKIN')
        parts.append((obj, read_mhmat(mhmat_for_mhclo(path)), kind)); return obj
    add('Eyes', 'high-poly', 'eyes')
    for k, sd in (('eyebrows', 'eyebrows'), ('eyelashes', 'eyelashes'), ('hair', 'hair')):
        if person.get(k): add(k.capitalize() if k != 'hair' else 'Hair', person[k], sd)
    add('Teeth', 'teeth_base', 'teeth'); add('Tongue', 'tongue01', 'tongue')
    for c in person.get('clothes', []): add('Clothes', c, 'clothes')
    # materials
    skin = read_mhmat(find('skins', person.get('skin', 'young_caucasian_male'), 'mhmat'))
    set_material(basemesh, pbr_material(person['name'] + '_skin', skin, rough=0.5))
    for obj, mm, kind in parts:
        if obj is None: continue
        if kind == 'Eyes':
            eyes_dir = os.path.dirname(os.path.dirname(find('eyes', 'high-poly', 'mhclo')))
            em = read_mhmat(os.path.join(eyes_dir, 'materials', person.get('eyes', 'brown') + '.mhmat'))
            set_material(obj, pbr_material(person['name'] + '_eyes', em, rough=0.15, alpha=True))
        elif kind in ('Hair', 'eyebrows', 'eyelashes', 'Eyebrows', 'Eyelashes'):
            set_material(obj, pbr_material(f"{person['name']}_{kind}", mm, rough=0.55, alpha=True))
        else:
            set_material(obj, pbr_material(f"{person['name']}_{obj.name}", mm, rough=0.75 if kind == 'Clothes' else 0.4, alpha=mm.get('transparent') == 'True'))
    # bake meshes
    add_face_units(basemesh)
    rig = ObjectService.find_object_of_type_amongst_nearest_relatives(basemesh, 'Skeleton')
    for o in [basemesh] + [p[0] for p in parts if p[0]]: bake_mesh(o)
    # export
    bpy.ops.object.select_all(action='DESELECT')
    for o in bpy.data.objects: o.select_set(True)
    out = os.path.join(OUT, person['name'] + '.glb')
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=False, export_skins=True,
                              export_morph=True, export_morph_normal=False, export_animations=False, export_yup=True, export_image_format='JPEG', export_jpeg_quality=88)
    print('EXPORTED', out, 'bones:', len(rig.data.bones) if rig else 0)


CREDITS = []
cast = json.load(open(CAST, encoding='utf8'))
for person in cast['people']:
    build(person)
uniq = {c['asset']: c for c in CREDITS}
json.dump(list(uniq.values()), open(os.path.join(OUT, 'credits.json'), 'w', encoding='utf8'), indent=1)
print('MH_BUILD_DONE')
