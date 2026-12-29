"""Dayfern listening companion. Render in an isolated Blender process.
blender -b --factory-startup -P website/examples/companion.py -- /tmp/head.png
"""
import random
import os
import sys

import bpy
from mathutils import Vector
from math import pi, sin, cos, copysign

args = sys.argv[sys.argv.index('--')+1:]
draft = '--draft' in args
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.film_transparent = True
scene.cycles.samples = 6 if draft else 32
scene.cycles.max_bounces = 4
scene.cycles.use_denoising = True
scene.cycles.adaptive_threshold = .035
scene.render.resolution_x = 2000
scene.render.resolution_y = 1300
scene.render.resolution_percentage = 40 if draft else 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.filepath = os.path.abspath(args[0])
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Midnight studio')
scene.world.color = (.24, .245, .29)


def surface(name, color, roughness=.45, metal=0, texture=0, sheen=0):
    mat = bpy.data.materials.new(name)
    nodes = mat.node_tree.nodes
    shader = nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Sheen Weight'].default_value = sheen
    if texture:
        noise = nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = texture
        noise.inputs['Detail'].default_value = 2.5
        bump = nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .48
        bump.inputs['Distance'].default_value = .027
        mat.node_tree.links.new(noise.outputs['Fac'], bump.inputs['Height'])
        mat.node_tree.links.new(bump.outputs[0], shader.inputs['Normal'])
    return mat


def pigment(hex_code):
    # Match CSS sRGB material swatches in Blender's linear working space.
    return tuple(((v / 255 + .055) / 1.055) ** 2.4 for v in bytes.fromhex(hex_code))


ivory = surface('Porcelain wool', pigment('F7F3EA'), .76, texture=250, sheen=.4)
royal = surface('Anodized Royal Blue', pigment('243D80'), .34, .47)
leather = surface('Midnight leather', pigment('171D30'), .64, texture=164, sheen=.085)
foam = surface('Knitted cushions', pigment('171D30'), .71, texture=165, sheen=.1)
foam.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .12
silver = surface('Mist Blue metal', pigment('B5C5D4'), .26, .85)
trim = surface('Dark trim', pigment('20201E'), .33, .38)
logo = surface('Inlay', pigment('F7F3EA'), .34, .15)
thread = surface('Thread', pigment('B6C7EC'), .67)


def spow(x, p):
    return copysign(abs(x)**p, x)


def mesh(name, vertices, faces, material):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new('GEO-'+name, data)
    scene.collection.objects.link(obj)
    data.materials.append(material)
    for f in data.polygons:
        f.use_smooth = True
    return obj


def strips(name, rows, material):
    n = len(rows[0])
    faces = []
    for i in range(len(rows)-1):
        for j in range(n):
            a, b = n*i+j, n*i+(j+1)%n
            faces.append((a, b, b+n, a+n))
    faces.extend([tuple(reversed(range(n))), tuple(range(n*(len(rows)-1), n*len(rows)))])
    return mesh(name, [v for row in rows for v in row], faces, material)


# The soft form tapers slightly at the crown. Its eyes are drawn live.
bpy.ops.mesh.primitive_uv_sphere_add(segments=192, ring_count=128)
head = bpy.context.object
head.name = 'GEO-Pebble'
for vert in head.data.vertices:
    x, y, z = vert.co
    vert.co = (3.36*spow(x, .88)*(1-.04*z), 3*spow(y, .88), 3.13*spow(z, .88))
head.data.materials.append(ivory)
bpy.ops.object.shade_smooth()


# Seeded, tapered tufts on the camera-facing hemisphere. Keep the pile
# short enough for the bevel of the earpads to remain visible.
def fleece():
    rng = random.Random(310)
    vertices, faces = [], []
    for _ in range(105000 if draft else 260000):
        z = rng.uniform(-.68, 1)
        a = rng.uniform(-pi, 0)
        radius = (1-z*z)**.5
        x, y = radius*cos(a), radius*sin(a)
        center = Vector((3.36*spow(x, .88)*(1-.04*z), 3*spow(y, .88), 3.13*spow(z, .88)))
        if abs(center.x) > 2.85 and center.z < 1.88:
            continue
        normal = Vector((spow(x, 1.12), spow(y, 1.12), spow(z, 1.12))).normalized()
        tuft = Vector((rng.uniform(-1,1), rng.uniform(-1,1), rng.uniform(-1,1)))
        length = rng.uniform(.015,.043)
        width = normal.cross(tuft).normalized()*.005
        root = center-normal*.005
        tip = center+(normal + tuft*.95)*length
        idx = len(vertices)
        vertices.extend((root-width, root+width, tip))
        faces.append((idx,idx+1,idx+2))
    fibers = surface('Brushed wool', pigment('F7F3EA'), .83, sheen=.52)
    mesh('Pile',vertices,faces,fibers)


fleece()


def band(name, rx, rz, width, depth, shift, start, end, material, power=.66):
    rows = []
    for j in range(max(3, round(abs(end-start)*65))+1):
        t = start+(end-start)*j/max(3, round(abs(end-start)*65))
        row = []
        for i in range(48):
            a = 2*pi*i/48
            dr = width*spow(cos(a), power)
            row.append(((rx+dr)*sin(t), shift+depth*spow(sin(a), power), (rz+dr)*cos(t)))
        rows.append(row)
    return strips(name, rows, material)


band('Crown cushion', 3.67, 3.34, .205, .63, -.03, -1.08, 1.08, foam)
band('Headband', 3.76, 3.54, .176, .68, 0, -1.11, 1.11, leather)
band('Piping', 3.78, 3.57, .021, .022, -.673, -1.09, 1.09, royal)
for i in range(-48, 48):
    band('Stitch', 3.675, 3.465, .008, .008, -.645, i*.022, i*.022+.014, thread, 1)

for sign in (-1, 1):
    band('Rail', 3.73, 3.54, .089, .31, 0, sign*1.065, sign*1.53, silver)
    band('Ferrule', 3.76, 3.54, .166, .69, 0, sign*1.027, sign*1.116, royal)
    band('Rim', 3.76, 3.54, .162, .685, 0, sign*1.023, sign*1.034, silver)

    # Turn the earcups slightly forward and tilt inward toward the temples.
    axis = Vector((sign*.86, -.48, .24)).normalized()
    tangent = Vector((0, 0, 1)).cross(axis).normalized()
    up = axis.cross(tangent)
    base = Vector((sign*3.26, -.44, .18))

    def point(d, u, v):
        return base + d*axis + u*tangent + v*up

    def cup(name, start, end, ry, rz, power, material, shape=.86):
        rows = []
        for j in range(49):
            angle = (j/48-.5)*pi*.9999
            d = start+(end-start)*(.5+.5*spow(sin(angle), power))
            radius = spow(cos(angle), power)
            rows.append([point(d, ry*radius*spow(cos(i*pi/64),shape),
                               rz*radius*spow(sin(i*pi/64),shape)) for i in range(128)])
        return strips(name, rows, material)

    cup('Pad', -.44, .46, 1.225, 1.615, .55, foam)
    cup('Seat', .29, .5, 1.105, 1.546, .3, trim)
    cup('Edge', .448, .49, 1.09, 1.528, .22, silver)
    cup('Housing', .48, 1.12, 1.08, 1.512, .58, royal)
    cup('Recess', 1.068, 1.131, .824, 1.145, .28, trim)
    cup('Enamel', 1.1, 1.152, .801, 1.125, .42, foam)
    for i in range(6):
        a = i*pi/3
        along = tangent*sin(a)+up*cos(a)
        across = tangent*cos(a)-up*sin(a)
        center = point(1.154, 0, 0)+along*.28
        rows=[]
        for j in range(26):
            theta=(j/25-.5)*pi*.999
            offset=.106*sin(theta)+copysign(.063, theta)
            rows.append([center+along*offset + .106*across*cos(theta)*cos(k*pi/16)
                         - .018*axis*cos(theta)*sin(k*pi/16) for k in range(32)])
        strips('Dayfern petal', rows, logo)


def softbox(name, pos, energy, size, color):
    bpy.ops.object.light_add(type='AREA', location=pos)
    lamp = bpy.context.object
    lamp.name = name
    lamp.data.energy = energy
    lamp.data.shape = 'DISK'
    lamp.data.size = size
    lamp.data.color = color
    lamp.rotation_euler = (Vector((0, 0, .6))-lamp.location).to_track_quat('-Z', 'Y').to_euler()


softbox('Key', (-4.5, -5, 7), 1160, 5.2, (1, .98, .91))
softbox('Fill', (4, -6, 2), 350, 5, (.85, .87, 1))
softbox('Rim', (2, 3, 6), 1640, 4.8, (.79, .83, 1))
softbox('Strip', (-7, 2, 1), 290, 3, (.88, .9, 1))
bpy.ops.object.camera_add(location=(0, -18, 1.05), rotation=(pi/2, 0, 0))
scene.camera = bpy.context.object
scene.camera.name = 'Listening portrait'
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 10
bpy.ops.render.render(write_still=True)
