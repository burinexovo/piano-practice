"""Blender background scene: C4–C5, right-hand thumb under."""
import bpy
import sys
from pathlib import Path
from mathutils import Vector

out = Path(sys.argv[sys.argv.index("--") + 1])
out.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 6
scene.cycles.use_denoising = True
scene.render.resolution_x = 896
scene.render.resolution_y = 336
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.frame_end = 144
scene.world = bpy.data.worlds.new("Soft sky")
scene.world.color = (.14, .16, .29)
scene.view_settings.view_transform = 'Standard'


def material(name, color):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    mat.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value = (*color, 1)
    return mat


ivory = material("Ivory", (.86, .88, 1))
black = material("Ebony", (.015, .018, .04))
gold = material("Active", (1, .55, .035))
blue = material("RH", (.055, .12, .71))


def key(name, x, y, z, size, mat):
    bpy.ops.mesh.primitive_cube_add(location=(x, y, z))
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    edge = obj.modifiers.new("Round edges", "BEVEL")
    edge.width = .045
    edge.segments = 4
    return obj


key("Case", 0, 0, -.49, (9.5, 5, .4), black)
for x in (-3, -2, 0, 1, 2):
    key("Sharp", x, 1, .34, (.56, 2.55, .44), black)
for i, finger in enumerate("12312345"):
    x = i - 3.5
    obj = key("CDEFGABC"[i] + str(4 + i//7), x, 0, 0, (.98, 4.4, .35), ivory)
    start = i * 18 + 1
    for frame, z in [(start, 0), (start+3, -.15), (start+14, -.15), (start+17, 0)]:
        obj.location.z = z
        obj.keyframe_insert(data_path="location", frame=frame)
    bpy.ops.object.text_add(location=(0, -1.45, .19))
    label = bpy.context.object
    label.parent = obj
    label.data.body = finger
    label.data.align_x = label.data.align_y = "CENTER"
    label.data.size = .62
    label.data.materials.append(blue)

bpy.ops.object.light_add(type="AREA", location=(-2, -3, 8))
light = bpy.context.object
light.data.energy = 650
light.data.shape = "DISK"
light.data.size = 6
bpy.ops.object.camera_add(location=(0, -8, 8))
camera = bpy.context.object
camera.rotation_euler = (Vector((0, 0, .08))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.type = 'ORTHO'
camera.data.ortho_scale = 9.75
scene.camera = camera
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(out / 'scale.blend'))
for i in range(8):
    scene.frame_set(i*18 + 8)
    active = next(o for o in scene.objects if o.type=='MESH' and o.location.z < -.1 and o.name!='Case')
    active.data.materials[0] = gold
    scene.render.filepath = str(out / f"{i}.png")
    bpy.ops.render.render(write_still=True)
    active.data.materials[0] = ivory
