"""Procedural model of the "Limonata alle Erbe" demo glass, built from the reference photo
(refrence/Gemini_Generated_Image (7).jpeg: top, front and three-quarter views).
Tulip glass with a thick base, pale sparkling lemonade, irregular ice, fine bubbles, one lemon slice on the rim.
No straw and no herbs: they are not in the reference.

Real-world scale: glass 15 cm tall (the reference gives no measurements), rim ~8.4 cm, waist ~6 cm.
Units: metres, +Z up in Blender, exported Y-up. Origin at the centre of the glass base.

Run:  blender --background --python scripts/blender/make_lemonade.py -- public/models/limonata-erbe.glb [usdz-path]
"""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix, Euler

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT_GLB = argv[0] if argv else 'limonata-erbe.glb'
OUT_USDZ = argv[1] if len(argv) > 1 else None
CM = 0.01
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ───────── materials (Principled BSDF only, so they export cleanly to glTF/USD)
def mat(name, color, rough=0.5, metal=0.0, trans=0.0, ior=1.45, alpha=1.0, spec=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['IOR'].default_value = ior
    b.inputs['Transmission Weight'].default_value = trans
    b.inputs['Alpha'].default_value = alpha
    b.inputs['Specular IOR Level'].default_value = spec
    if alpha < 1: m.blend_method = 'BLEND'
    return m

# Glass, drink, ice and bubbles use alpha blending with strong specular, not refraction. Three.js (model-viewer),
# Scene Viewer and Quick Look cannot show a transmissive object through another one, so a refractive glass would hide
# the drink and ice inside it. The parts are exported as primitives of ONE mesh in back-to-front order.
M_LIQUID = mat('lemonade', (0.92, 0.93, 0.84), rough=0.12, ior=1.33, alpha=0.5)
M_ICE = mat('ice', (0.86, 0.93, 0.98), rough=0.12, ior=1.31, alpha=0.3)
M_BUBBLE = mat('bubbles', (1, 1, 1), rough=0.03, alpha=0.42)
M_FOAM = mat('foam', (1, 1, 1), rough=0.12, alpha=0.6)
M_GLASS = mat('glass', (0.97, 0.99, 1.0), rough=0.01, ior=1.5, alpha=0.10, spec=1.0)
M_RIND = mat('lemon-rind', (0.93, 0.76, 0.08), rough=0.5)
M_PITH = mat('lemon-pith', (0.98, 0.95, 0.80), rough=0.7)
M_FLESH = mat('lemon-flesh', (1.0, 0.89, 0.42), rough=0.28)
M_SEED = mat('lemon-seed', (0.90, 0.84, 0.62), rough=0.5)

TRANSL = []  # (name, bmesh, material) in draw order: back to front
def part(name, bm, material, matrix=None):
    if matrix is not None: bmesh.ops.transform(bm, matrix=matrix, verts=bm.verts)
    TRANSL.append((name, bm, material))

def make_obj(name, bm, material, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob)
    me.materials.append(material)
    for p in me.polygons: p.use_smooth = smooth
    return ob

def smooth_profile(pts, n=6):
    """Catmull-Rom through [(r,y)] points (cm) -> denser list."""
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            f = lambda a, b, c, d: 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3)
            out.append((f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])))
    out.append(pts[-1]); return out

def lathe(profile_cm, seg=96, close_axis=False):
    """Surface of revolution around Z from [(r, z)] in cm. Returns bmesh (normals fixed afterwards)."""
    bm = bmesh.new(); rings = []
    for r, z in profile_cm:
        if r < 1e-6:
            rings.append(bm.verts.new((0, 0, z * CM)))
        else:
            rings.append([bm.verts.new((r * CM * math.cos(2 * math.pi * i / seg), r * CM * math.sin(2 * math.pi * i / seg), z * CM)) for i in range(seg)])
    for j in range(len(rings) - 1):
        a, b = rings[j], rings[j + 1]
        for i in range(seg):
            i2 = (i + 1) % seg
            try:
                if isinstance(a, list) and isinstance(b, list): bm.faces.new((a[i], a[i2], b[i2], b[i]))
                elif isinstance(a, list): bm.faces.new((a[i], a[i2], b))
                else: bm.faces.new((a, b[i2], b[i]))
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

# ───────── glass: closed profile = outside going up, rounded rim, inside coming down, thick base
outer_ctrl = [(2.75, 0.0), (3.1, 0.12), (3.2, 0.4), (3.18, 1.2), (3.02, 2.1), (2.95, 3.8), (3.1, 5.6), (3.45, 8.0), (3.85, 11.0), (4.12, 13.8), (4.2, 15.0)]
outer = smooth_profile(outer_ctrl, 5)
wall = 0.24
def inner_r(z): # inner radius follows the outer one minus the wall
    for (r0, z0), (r1, z1) in zip(outer, outer[1:]):
        if z0 <= z <= z1: return (r0 + (r1 - r0) * (z - z0) / max(1e-6, z1 - z0)) - wall
    return outer[-1][0] - wall
rim_c = (outer[-1][0] - wall / 2, 15.0)
rim = [(rim_c[0] + math.cos(a) * wall / 2, rim_c[1] + math.sin(a) * wall / 2 * 0.8) for a in [0.0, 0.5, 1.1, 1.57, 2.05, 2.65, 3.14]]
FLOOR = 1.9 # thick glass base: the inside floor is 1.75 cm above the bottom
inner_ctrl = [(inner_r(14.5), 14.5), (inner_r(11), 11.0), (inner_r(8), 8.0), (inner_r(5.6), 5.6), (inner_r(3.5), 3.5), (inner_r(2.4) - 0.1, 2.4), (2.2, FLOOR + 0.1), (1.2, FLOOR + 0.02), (0.0, FLOOR)]
inner = smooth_profile(inner_ctrl, 4)
glass_profile = [(0.0, 0.0)] + outer + rim + inner
bm = lathe(glass_profile, 112)
GLASS_BM = bm

# ───────── lemonade: fills the inside up to just under the rim, tiny meniscus at the wall
LEVEL = 13.6
liq_profile = [(0.0, FLOOR + 0.02)] + [(inner_r(z) - 0.015, z) for z in [FLOOR + 0.4, 3.0, 5.0, 7.5, 10.0, 12.5, LEVEL - 0.15]] + [(inner_r(LEVEL) - 0.02, LEVEL), (inner_r(LEVEL) - 0.25, LEVEL - 0.06), (0.0, LEVEL - 0.1)]
part('lemonade', lathe(liq_profile, 96), M_LIQUID)

# ───────── ice: irregular, rounded cubes
def ice_cube(name, size, loc, rot):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=size * CM)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True)
    for v in bm.verts:  # round the corners, then add small irregular dents
        n = v.co.normalized(); k = size * CM / 2
        v.co = v.co.lerp(n * k * 1.18, 0.32)
        v.co += Vector((random.uniform(-1, 1), random.uniform(-1, 1), random.uniform(-1, 1))) * size * CM * 0.035
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    part(name, bm, M_ICE, Matrix.Translation(Vector(loc) * CM) @ Euler(rot).to_matrix().to_4x4())

ICE = [  # size cm, (x, y, z) cm, rotation: large clear cubes mostly in the upper half, like the front view
    (3.4, (-1.2, 0.3, 11.9), (0.35, 0.25, 0.7)),
    (3.0, (1.3, -0.5, 11.4), (0.2, 0.7, 0.5)),
    (3.2, (-0.3, -1.2, 9.6), (0.7, 0.2, 0.75)),
    (2.5, (1.6, 1.1, 9.9), (0.3, 0.4, 1.0)),
]
for i, (s_, p_, r_) in enumerate(ICE): ice_cube(f'ice{i}', s_, p_, r_)

# ───────── bubbles: on the inner wall, on the ice, rising in the liquid, and a foam layer at the surface
def sphere(bm, loc, r, res=2):
    bmesh.ops.create_icosphere(bm, subdivisions=res, radius=r * CM, matrix=Matrix.Translation(Vector(loc) * CM))
bm = bmesh.new()
def tiny(bm, loc, r): bmesh.ops.create_uvsphere(bm, u_segments=6, v_segments=4, radius=r * CM, matrix=Matrix.Translation(Vector(loc) * CM))
for _ in range(1100):
    # most bubbles sit in the upper 45% (the fizzy part), the rest drift lower in the drink
    z = random.uniform(8.0, LEVEL - 0.15) if random.random() < 0.8 else random.uniform(FLOOR + 0.8, 8.0)
    a = random.uniform(0, 2 * math.pi)
    rr = (inner_r(z) - 0.05) if random.random() < 0.5 else random.uniform(0, inner_r(z) - 0.25)
    tiny(bm, (rr * math.cos(a), rr * math.sin(a), z), random.uniform(0.014, 0.05))
part('bubbles', bm, M_BUBBLE)
bm = bmesh.new()
for _ in range(260):  # thin fizzy foam layer on the surface
    a = random.uniform(0, 2 * math.pi); rr = math.sqrt(random.random()) * (inner_r(LEVEL) - 0.1)
    tiny(bm, (rr * math.cos(a), rr * math.sin(a), LEVEL + random.uniform(-0.03, 0.12)), random.uniform(0.04, 0.14))
part('foam', bm, M_FOAM)
part('glass', GLASS_BM, M_GLASS)  # outer shell last

# one mesh, one primitive per material, in the order above
merged = bmesh.new()
me = bpy.data.meshes.new('drink')
for idx, (nm, bm_, mt) in enumerate(TRANSL):
    start = len(merged.faces)
    tmp = bpy.data.meshes.new(nm); bm_.to_mesh(tmp); bm_.free()
    merged.from_mesh(tmp)
    for f in list(merged.faces)[start:]: f.material_index = idx
    me.materials.append(mt)
merged.to_mesh(me); merged.free()
for pgn in me.polygons: pgn.use_smooth = True
bpy.context.scene.collection.objects.link(bpy.data.objects.new('drink', me))

# ───────── lemon slice: rind, pith, 9 juicy segments, core, seeds
R, T = 3.1, 0.42 # cm
def disc_ring(r0, r1, t, seg=72, z0=0.0):
    bm = bmesh.new()
    prof = [(r0, z0 - t / 2), (r1, z0 - t / 2), (r1, z0 + t / 2), (r0, z0 + t / 2)]
    rings = [[bm.verts.new((r * CM * math.cos(2 * math.pi * i / seg), r * CM * math.sin(2 * math.pi * i / seg), z * CM)) for i in range(seg)] for r, z in prof]
    for j in range(4):
        a, b = rings[j], rings[(j + 1) % 4]
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm
rind = make_obj('lemon-rind', disc_ring(R - 0.16, R, T), M_RIND)
pith_bm = disc_ring(0.0001, R - 0.14, T * 0.8); pith = make_obj('lemon-pith', pith_bm, M_PITH)
N = 9; gap = 0.07
flesh_bm = bmesh.new()
for s in range(N):
    a0 = 2 * math.pi * s / N + gap / 2; a1 = 2 * math.pi * (s + 1) / N - gap / 2
    rows, cols = 9, 11
    grid = []
    for i in range(rows + 1):
        rr = 0.35 + (R - 0.42 - 0.35) * i / rows
        row = []
        for j in range(cols + 1):
            a = a0 + (a1 - a0) * j / cols
            # rounded, juicy top: dome across the wedge, with irregular vesicle bumps
            u = (j / cols - 0.5) * 2; v = i / rows
            z = T * 0.40 + 0.09 * math.cos(u * 1.3) * (1 - 0.35 * v) + random.uniform(-0.018, 0.018)
            row.append(flesh_bm.verts.new((rr * CM * math.cos(a), rr * CM * math.sin(a), z * CM)))
        grid.append(row)
    for i in range(rows):
        for j in range(cols): flesh_bm.faces.new((grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]))
    # side wall + back so the segment is closed and lit correctly
    back = [flesh_bm.verts.new((v.co.x, v.co.y, -T * 0.38 * CM)) for row in grid for v in row]
    k = 0; bgrid = []
    for i in range(rows + 1): bgrid.append(back[k:k + cols + 1]); k += cols + 1
    for i in range(rows):
        for j in range(cols): flesh_bm.faces.new((bgrid[i][j], bgrid[i + 1][j], bgrid[i + 1][j + 1], bgrid[i][j + 1]))
    for edge in (list(zip(grid[0], bgrid[0])), list(zip(grid[-1], bgrid[-1]))):
        for (t0, b0), (t1, b1) in zip(edge, edge[1:]): flesh_bm.faces.new((t0, t1, b1, b0)) if edge is not None else None
    for col in (0, cols):
        for i in range(rows): flesh_bm.faces.new((grid[i][col], bgrid[i][col], bgrid[i + 1][col], grid[i + 1][col]))
bmesh.ops.recalc_face_normals(flesh_bm, faces=flesh_bm.faces)
flesh = make_obj('lemon-flesh', flesh_bm, M_FLESH)
core = make_obj('lemon-core', disc_ring(0.0001, 0.3, T * 0.9, 24), M_PITH)
seed_bm = bmesh.new()
for ang, rad in [(0.6, 1.5), (2.5, 1.2), (4.3, 1.7)]:
    bmesh.ops.create_uvsphere(seed_bm, u_segments=10, v_segments=8, radius=0.24 * CM,
        matrix=Matrix.Translation(Vector((rad * math.cos(ang), rad * math.sin(ang), T * 0.5)) * CM) @ Matrix.Rotation(ang, 4, 'Z') @ Matrix.Scale(0.55, 4, Vector((0, 1, 0))))
seeds = make_obj('lemon-seeds', seed_bm, M_SEED)

# group the slice and put it on the rim at the right of the front view, leaning out like in the photos
slice_parent = bpy.data.objects.new('lemon-slice', None); scene.collection.objects.link(slice_parent)
for o in (rind, pith, flesh, core, seeds): o.parent = slice_parent
slice_parent.location = Vector((3.85, 0.0, 14.7)) * CM
slice_parent.rotation_euler = (math.radians(72), math.radians(-8), math.radians(6))  # cut face toward the viewer (-Y), leaning out over the rim

# ───────── export
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT_GLB, export_format='GLB', export_yup=True, export_apply=True, export_materials='EXPORT',
                          export_image_format='AUTO', use_selection=True)
print('EXPORTED', OUT_GLB)
if OUT_USDZ:
    bpy.ops.wm.usd_export(filepath=OUT_USDZ, selected_objects_only=False, export_materials=True, generate_preview_surface=True, export_textures=True, convert_orientation=True, export_global_forward_selection='NEGATIVE_Z', export_global_up_selection='Y')
    print('EXPORTED', OUT_USDZ)
