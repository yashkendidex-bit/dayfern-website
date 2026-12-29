"""Dayfern desk objects. blender -b --factory-startup -t 4 -P examples/studio.py -- ./public/studio"""
from math import sin, cos, pi, radians
from pathlib import Path
import sys
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--')+1:]
out = Path(args[0]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.film_transparent = True
scene.cycles.samples = 16
scene.cycles.max_bounces = 5
scene.cycles.use_denoising = True
scene.cycles.adaptive_threshold = .045
scene.render.resolution_x = scene.render.resolution_y = 800
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 94
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new('Soft box')
scene.world.color = (.43, .46, .58)
bpy.ops.object.camera_add(location=(0,0,10))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 4.1

def area(pos, color, watts, w, h):
    bpy.ops.object.light_add(type='AREA', location=pos)
    obj = bpy.context.object
    obj.data.energy = watts
    obj.data.color = color
    obj.data.shape = 'RECTANGLE'
    obj.data.size, obj.data.size_y = w,h
    obj.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()

area((-4,4,5),(1,.95,.87),490,4,6)
area((4,1,2),(.79,.86,1),150,1,5)
area((1,5,-1),(.72,.85,1),480,5,2)
area((-2,-4,-2),(.65,.72,1),150,1,5)

def mat(name,c,r=.35,m=0,coat=.18):
    material = bpy.data.materials.new(name)
    shader = material.node_tree.nodes.get('Principled BSDF')
    for k,v in [('Base Color',(*c,1)),('Roughness',r),('Metallic',m),('Coat Weight',coat),('Coat Roughness',.19)]:
        shader.inputs[k].default_value = v
    return material

paper = mat('Linen',(.93,.89,.79),.49,0,.03)
ice = mat('Opal',(.39,.54,.96),.28,.22)
blue = mat('Ink enamel',(.034,.078,.37),.235,.46,.33)
navy = mat('Rubber',(.008,.013,.036),.37)
silver = mat('Aluminium',(.58,.66,.78),.23,.97)
red = mat('Vermilion',(.69,.024,.029),.22,.21,.36)
slate = mat('Slate',(.15,.21,.37),.5)
white = mat('Porcelain',(.99,.98,.95),.27)

def start():
    global root
    bpy.ops.object.empty_add()
    root = bpy.context.object

def part(name, material, bevel=0):
    obj = bpy.context.object
    obj.name = 'GEO-'+name
    obj.parent=root
    obj.data.materials.append(material)
    for p in getattr(obj.data,'polygons',[]): p.use_smooth=True
    if bevel:
        m=obj.modifiers.new('Soft edge','BEVEL')
        m.width=bevel
        m.segments=9
        m.harden_normals=True
        obj.modifiers.new('Clean face','WEIGHTED_NORMAL')
    return obj

def disc(name, material, pos, r, d, bevel=.01):
    bpy.ops.mesh.primitive_cylinder_add(vertices=128, radius=r, depth=d, location=pos)
    return part(name,material,bevel)

def box(name, material, pos, w,h,d,b, angle=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    ob=bpy.context.object
    for v in ob.data.vertices: v.co = (v.co.x*w,v.co.y*h,v.co.z*d)
    ob.rotation_euler.z=angle
    return part(name,material,b)

def ring(name,material,pos,r,t):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=144,minor_segments=28,location=pos)
    return part(name,material)

def tube(name, material, points, radius):
    data = bpy.data.curves.new(name,'CURVE')
    data.dimensions='3D'
    spline = data.splines.new('POLY')
    spline.points.add(len(points)-1)
    for p, point in zip(spline.points, points): p.co=(*point,1)
    data.bevel_depth=radius
    data.bevel_resolution=9
    obj=bpy.data.objects.new('GEO-'+name,data)
    scene.collection.objects.link(obj)
    obj.parent=root
    data.materials.append(material)
    for point in [points[0],points[-1]]:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=radius, location=point)
        part(name+' tip', material)
    return obj

def export(name,rot,size):
    root.rotation_euler=[radians(a) for a in rot]
    scene.camera.data.ortho_scale=size
    if len(args)==1 or name in args[1:]:
        scene.render.filepath=str(out/(name+'.webp'))
        bpy.ops.render.render(write_still=True)
    for obj in list(root.children)+[root]: bpy.data.objects.remove(obj,do_unlink=True)

start()
disc('Clock shell',blue,(0,0,-.14),1.48,.98,.24)
disc('Case lip',ice,(0,0,.275),1.48,.35,.15)
disc('Face',paper,(0,0,.425),1.335,.048)
ring('Rim',ice,(0,0,.425),1.365,.113)
ring('Gasket',silver,(0,0,.44),1.25,.027)
for i in range(60):
    a=pi*i/30
    major=i%5==0
    r=1.036 if major else 1.095
    box('Index',navy if major else slate,(sin(a)*r,cos(a)*r,.462),.092 if major else .023,.225 if major else .096,.026,.012,-a)
for z,r,a,w,m in [(.535,.65,-.99,.084,navy),(.65,.903,1.02,.063,navy),(.766,1.045,2.94,.025,red)]:
    tube('Hand',m,[(-.18*sin(a),-.18*cos(a),z),(r*sin(a),r*cos(a),z)],w)
disc('Hub',red,(0,0,.737),.114,.19,.043)
disc('Pivot',silver,(0,0,.83),.05,.024)
for y,r,d,m in [(1.48,.13,.27,silver),(1.64,.28,.21,blue)]:
    disc('Crown',m,(0,y,0),r,d,.044).rotation_euler.x=pi/2
for i in range(42):
    a=pi*i/21
    box('Flute',blue,(.277*cos(a),1.635,.277*sin(a)),.024,.123,.024,.01)
export('clock',(14,28,16),3.88)

start()
box('Cloth cover',blue,(0,0,-.17),2.54,3,.33,.16)
box('Page block',paper,(0,.005,.004),2.46,2.92,.247,.116)
for i in range(3):
    box('Edge',white,(0,0,.01+i*.057),2.475,2.94,.051,.025)
box('Top sheet',paper,(0,0,.194),2.52,2.97,.127,.063)
for i in range(6):
    x=(i-2.5)*.37
    disc('Perforation',slate,(x,1.24,.256),.09,.017,.005)
    ring('Wire',silver,(x,1.468,.147),.259,.055).rotation_euler.y=pi/2
for i in range(3):
    y=.627-i*.7
    x=-.75
    if i==2: ring('To do',ice,(x,y,.27),.186,.031)
    else:
        disc('Done',blue,(x,y,.272),.216,.078,.032)
        tube('Tick',white,[(x-.096,y,.324),(x-.032,y-.066,.324),(x+.112,y+.078,.324)],.031)
    tube('Headline',navy,[(-.29,y+.059,.267),(.82-i*.203,y+.059,.267)],.05)
    tube('Detail',ice,[(-.29,y-.114,.263),(.4+i*.104,y-.114,.263)],.041)
export('notebook',(22,-28,-14),4.18)

start()
for i in range(6):
    a=i*pi/3
    tube('Dayfern petal',blue,[(r*sin(a),r*cos(a),0) for r in [.753,1.26]],.36)
export('mark',(26,-27,-9),3.58)

start()
disc('Check button',blue,(0,0,-.16),1.38,.69,.265)
disc('Enamel',blue,(0,0,.055),1.379,.479,.208)
tube('Done',white,[(-.629,.014,.327),(-.19,-.386,.327),(.632,.47,.327)],.154)
export('done',(-18,-24,-16),3.22)

# Run with "receiver" after the output directory, then pack the frames using
# examples/pack-receiver.mjs. The two cups tilt inward around the handle.
if 'receiver' in args[1:]:
    start()
    out.mkdir(exist_ok=True, parents=True)
    def handle(t):
        return (1.34*t,0,.92*t*t-.53)
    def cap(obj,sgn,origin,z,dx=0,dy=0):
        a = -.46 * sgn
        obj.location=Vector(origin)+Vector((dx*cos(a)+z*sin(a),dy,z*cos(a)-dx*sin(a)))
        obj.rotation_euler.y=a
    tube('Bakelite grip',blue,[handle(i/50) for i in range(-50,51)],.251)
    for sign in [-1,1]:
        origin = handle(sign)
        for z,r,d,b,material in [
            (-.035,.376,.463,.194,blue),(.157,.429,.382,.113,blue),
            (.31,.454,.154,.043,silver),(.378,.466,.121,.043,blue),
            (.44,.379,.06,.027,white)]:
            cap(disc('Earpiece',material,(0,0,0),r,d,b),sign,origin,z)
        for i in range(10):
            a=2*pi*i/9
            pos=.202 if i<9 else 0
            cap(disc('Port',navy,(0,0,0),.043,.013,.006),sign,origin,.47,pos*sin(a),pos*cos(a))
    scene.camera.data.ortho_scale=4.04
    scene.render.resolution_x=scene.render.resolution_y=240
    scene.cycles.samples=8
    scene.cycles.max_bounces=3
    scene.render.use_persistent_data=True
    for i in range(30):
        t=i/29
        root.rotation_euler=[radians(a) for a in (-128+97*t,11-17*t,-73+39*t)]
        scene.render.filepath=str(out/('receiver-%02d.webp'%i))
        bpy.ops.render.render(write_still=True)

# The product dock uses the same materials as the three moving props.
scene.render.resolution_x = scene.render.resolution_y = 440
start()
box('Book back',blue,(0,-.04,-.125),3.04,2.94,.45,.19)
box('Sheet',white,(0,0,.034),3.04,2.84,.373,.155)
box('Calendar header',blue,(0,1.14,.18),3.05,.65,.26,.13)
for x in [-.93,.93]:
    tube('Calendar clip',silver,[(x,1.17,.34),(x,1.6,.34)],.11)
for i in range(3):
    for j in range(4):
        m=blue if (i,j)==(1,2) else ice
        disc('Date',m,((j-1.5)*.64,.42-i*.623,.24),.245 if m==blue else .154,.075,.036)
export('calendar',(17,18,9),4.1)

start()
for sign in [-1,1]:
    path=[(sign*1.16*cos(i*pi/72), sign*1.16*sin(i*pi/72),0) for i in range(-17,42)]
    tube('Turn',blue,path,.233)
    tip=path[-1]
    tube('Arrow',blue,[(tip[0]+.38*sign,tip[1]+.50*sign,0),tip,(tip[0]+.47*sign,tip[1]-.54*sign,0)],.22)
export('again',(22,-23,-11),3.96)

start()
box('Folder',blue,(0,-.065,-.34),3.32,2.48,.28,.13)
box('Tab',blue,(-.85,1.15,-.34),1.57,.617,.268,.132)
for i in range(3):
    box('Files',white if i%2==0 else paper,(.04,.09-.075*i,-.123+.155*i),2.94,2.18,.119,.058,(-.14+.14*i))
flap=box('Folder cover',ice,(0,-.374,.36),3.33,1.926,.303,.14)
flap.rotation_euler.x=.22
for k in range(2):
    tube('Detail',white,[(-1.26,-.88+.28*k,.43+.058*k),(-.79-.18*k,-.88+.28*k,.43+.058*k)],.055)
export('folder',(-19,17,-5),4.15)

# Objects for the Dayfern guide library.
scene.render.resolution_x = scene.render.resolution_y = 720
start()
for i in range(3):
    s = (1 if i%2 == 0 else -1)
    ink = [ice, navy, blue][i]
    z = i*.48 - .48
    for side in [-1,1]:
        box('Cloth cover',ink,(0,0,z+.197*side),2.43,3.09,.074,.036)
    box('Pages',paper,(.024,0,z),2.279,2.94,.36,.035)
    box('Spine',ink,(-1.163,0,z),.207,3.08,.458,.08)
    for h in [-1.09,-.94,.99,1.14]:
        box('Spine inlay',white,(-1.24,h,z),.072,.044,.35,.021)
    if i==2:
        for k in range(6):
            a=k*pi/3
            tube('Bookplate',white,[(r*sin(a),r*cos(a)+.12,z+.237) for r in [.35,.662]],.139)
        box('Bookmark',ice,(.58,-1.59,z-.02),.32,.49,.04,.012)
    for ob in root.children:
        if ob.get('stacked'): continue
        ob['stacked']=True
        ob.rotation_euler.z+=radians(5*s)
        ob.location.x+=s*.1
export('books',(29,-25,-13),4.83)

start()
coffee=mat('Espresso',(.088,.035,.018),.15,.05,.7)
foam=mat('Crema',(.66,.37,.158),.46)
disc('Cup',blue,(-.28,0,-.01),1.02,2.06,.24)
disc('Glaze',white,(-.28,0,1.017),1.009,.16,.08)
ring('Porcelain rim',white,(-.28,0,1.076),.942,.068)
disc('Crema',foam,(-.28,0,1.096),.882,.015,.005)
disc('Coffee',coffee,(-.28,-.012,1.108),.829,.009,.004)
tube('Handle',blue,[(.61+.778*cos(k*pi/72),0,.1+.656*sin(k*pi/72)) for k in range(-36,37)],.163)
for i in range(6):
    a=pi*i/3
    tube('Flower',white,[(x-.28,-(1.019**2-x*x)**.5,.02+r*cos(a)) for r in [.215,.387] for x in [r*sin(a)]],.092)
export('coffee',(-47,0,-18),3.98)

start()
for i in [-1,1]:
    painted=blue if i==-1 else ice
    angle=radians(-30 if i==-1 else -46)
    for z,r,d,m in [(0,.221,2.65,painted),(-1.364,.232,.317,silver),(-1.607,.211,.286,paper)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=8 if m==painted else 72, radius=r,depth=d,location=(0,0,z))
        part('Pencil',m,.034)
    for z,r,d,m in [(1.546,.222,.516,paper),(1.86,.057,.17,navy)]:
        bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=r,radius2=.056 if m==paper else 0,depth=d,location=(0,0,z))
        part('Tip',m,.009)
    for ob in root.children:
        if ob.get('pencil'): continue
        ob['pencil']=True
        ob.rotation_euler.x=radians(-90)
        ob.rotation_euler.z=angle
        ob.location=(i*.388-sin(angle)*ob.location.z,cos(angle)*ob.location.z-i*.287,0)
export('pencils',(11,15,-6),4.14)
