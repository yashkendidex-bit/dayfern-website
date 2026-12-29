"""Dayfern optical studies: two original machined/laminated forms, no external assets.
blender -b --factory-startup -t 6 -P examples/v2-visuals.py -- public/visuals
"""
import bpy, sys, math, os
from math import sin,cos,pi,exp
from mathutils import Vector,Euler
from pathlib import Path
tau=2*pi
args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]).resolve(); out.mkdir(parents=True,exist_ok=True)
def mat(name,rgb,rough=.26,metal=.38,trans=.16,irid=.22):
 m=bpy.data.materials.new(name); m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 for k,v in [('Base Color',(*rgb,1)),('Metallic',metal),('Roughness',rough),('IOR',1.48),('Transmission Weight',trans),('Coat Weight',.31),('Coat Roughness',.14),('Thin Film Thickness',irid*500)]:
  if k in bs.inputs: bs.inputs[k].default_value=v
 return m
def gradientmat():
 m=mat('Polar optical ceramic',(.16,.34,.6),.255,.53,.14)
 n=m.node_tree.nodes; l=m.node_tree.links
 tex=n.new('ShaderNodeTexCoord'); split=n.new('ShaderNodeSeparateXYZ'); l.new(tex.outputs['Generated'],split.inputs[0]); ramp=n.new('ShaderNodeValToRGB'); l.new(split.outputs['X'],ramp.inputs['Fac'])
 e=ramp.color_ramp.elements
 stops=[(0,(.033,.095,.33)),(.24,(.105,.23,.72)),(.48,(.33,.49,.90)),(.68,(.31,.68,.75)),(.84,(.50,.88,.80)),(1,(.76,.91,.86))]
 for i,(f,c) in enumerate(stops):
  s=e[i] if i<2 else e.new(f); s.position=f;s.color=(*c,1)
 ramp.color_ramp.interpolation='EASE'; l.new(ramp.outputs['Color'],n.get('Principled BSDF').inputs['Base Color'])
 return m
def scene(cam,scale,size):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=16; s.cycles.adaptive_threshold=.085; s.cycles.max_bounces=5; s.cycles.use_denoising=True
 s.render.resolution_x,s.render.resolution_y=size; s.render.resolution_percentage=100; s.render.image_settings.file_format='WEBP';s.render.image_settings.color_mode='RGBA';s.render.image_settings.quality=93;s.render.film_transparent=True
 s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
 w=bpy.data.worlds.new('Midnight light tent'); s.world=w;w.use_nodes=True;back=w.node_tree.nodes.get('Background');back.inputs[0].default_value=(.18,.25,.39,1);back.inputs[1].default_value=.55
 bpy.ops.object.camera_add(location=cam);cc=bpy.context.object;cc.rotation_euler=(-Vector(cam)).to_track_quat('-Z','Y').to_euler();s.camera=cc;cc.data.type='ORTHO';cc.data.ortho_scale=scale
 def soft(loc,color,watts,w,h):
  bpy.ops.object.light_add(type='AREA',location=loc);a=bpy.context.object;a.data.energy=watts;a.data.color=color;a.data.shape='RECTANGLE';a.data.size=w;a.data.size_y=h;a.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
 soft((-3,-3,5),(.77,.88,1),440,5,2.6);soft((3.6,-2,2.7),(.77,1,.92),310,1.7,4.8);soft((.8,3.2,4.8),(.68,.76,1),610,4.2,1.4);soft((-3,.5,-2),(.18,.33,1),245,3,2);soft((1,-2,-2),(.88,.51,.26),95,2.1,1)
 return s
def mesh(name,vs,fs,material):
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);me.materials.append(material)
 for p in me.polygons:p.use_smooth=True
 return ob
def rounded_cross(hw,hh,rx=None,ry=None):
 rx=min(hw*.20,hh*.85) if rx is None else rx;ry=hh*.63 if ry is None else ry
 a=[]
 for xc,yc,st in [(hw-rx,hh-ry,0),(-hw+rx,hh-ry,pi/2),(-hw+rx,-hh+ry,pi),(hw-rx,-hh+ry,3*pi/2)]:
  for j in range(4):
   ang=st+j*pi/6;a.append((xc+rx*cos(ang),yc+ry*sin(ang)))
 return a
def sweep(name,coords,cross,m,steps=256,closed=True):
 vs=[];fs=[];k=len(cross);n=steps if closed else steps+1
 for i in range(n):
  p,u,v=coords(i/steps);vs.extend(tuple(p+u*a+v*b) for a,b in cross)
 for i in range(steps):
  for j in range(k):
   aa=i*k+j;bb=i*k+(j+1)%k;d=((i+1)%n)*k;fs.append((aa,bb,d+(j+1)%k,d+j))
 if not closed:fs.extend([tuple(range(k))[::-1],tuple((n-1)*k+j for j in range(k))])
 return mesh(name,vs,fs,m)
def render(s,name):s.render.filepath=str(out/(name+'.webp'));bpy.ops.render.render(write_still=True)
Z=Vector((0,0,1))
def fold():
 s=scene((.15,-7.2,5.7),5.85,(1440,1080))
 glass=gradientmat(); copper=mat('Honeyed silver',(.81,.45,.13),.23,.68,.05)
 M=Euler((.13,-.38,-.20)).to_matrix()
 N=23
 for j in range(N):
  v=(j-(N-1)/2)/((N-1)/2)
  def coords(q):
   t=q*tau;theta=t+.75*sin(t+1.05)-.25*sin(2*t-.8)
   R=1.29+.12*cos(2*t+.13)+.08*sin(3*t); r=Vector((cos(t),sin(t),0))
   axis=r*cos(theta)+Z*sin(theta);axis2=-r*sin(theta)+Z*cos(theta)
   fan=.51+.20*(.5+.5*cos(t-.74))**2; center=r*R+Z*(.13*sin(2*t+.7)+.19*cos(t-.6))
   center+=axis*(v*fan)+axis2*(.05*v*v*cos(t+.4))
   return M@center,M@axis2,M@axis
  sweep('Continuous lamella %02d'%j,coords,rounded_cross(.255,.018),glass,224)
 # A tiny amber edge inside the twisting surface; read as an inlaid material, not a lamp.
 for off in [-.019,.019]:
  def tracer(q):
   p,u,v=coords(q);return p+u*(.246+off*.16)+v*off,u,v
  sweep('Fine amber registration line',tracer,rounded_cross(.010,.007),copper,224)
 render(s,'prism-fold')
def lens():
 s=scene((2.22,-6,4.8),4.55,(1080,1080))
 glass=gradientmat();dark=mat('Blue-black titanium',(.029,.075,.13),.24,.72,.06);silver=mat('Machined pale nickel',(.46,.70,.79),.21,.83,.03);amber=mat('Amber optical center',(.93,.47,.119),.205,.48,.22)
 M=Euler((.41,-.27,.18)).to_matrix()
 def lathe(name,profile,matl,n=160):
  vs=[];fs=[]
  for rr,z in profile:
   for g in range(n):
    aa=tau*g/n;vs.append(tuple(M@Vector((rr*cos(aa),rr*sin(aa),z))))
  for f in range(len(profile)-1):
   for g in range(n):
    h=(g+1)%n;fs.append((f*n+g,f*n+h,(f+1)*n+h,(f+1)*n+g))
  return mesh(name,vs,fs,matl)
 # A shallow smoked bowl gives the layered lens a solid, optically dark back.
 lathe('Indigo iris chamber',[(.0001,-.40),(.88,-.38),(1.04,-.13),(.99,-.065),(.68,-.20),(.0001,-.24)],dark)
 layers=[(1.66,.076,-.165,dark,.93,.45),(1.53,.032,-.105,silver,.998,1.2),(1.43,.091,-.052,glass,.91,1.89),(1.29,.061,.015,glass,.978,2.56),(1.16,.060,.102,glass,.95,3.31),(1.054,.018,.147,silver,.999,1.02),(.998,.043,.121,glass,.999,0)]
 for j,(R,W,z,m,ratio,start) in enumerate(layers):
  def coords(q):
   aa=start+tau*ratio*q;rr=Vector((cos(aa),sin(aa),0));p=rr*R+Z*(z+.035*sin(aa+1.4));return M@p,M@rr,M@Z
  sweep('Precision outer annulus %d'%j,coords,rounded_cross(W,.065 if j in [0,2,4] else .038),m,192,False)
 # Overlapping spiral vanes are cut from thin satin PVD; the blades stay inside their chamber.
 leaves=[mat('Milled iris %d'%j,c,.25,.67,.04) for j,c in enumerate([(.10,.19,.33),(.17,.28,.43),(.24,.38,.50),(.31,.46,.52),(.26,.41,.49),(.19,.27,.42),(.14,.23,.41),(.11,.20,.38)])]
 for j in range(8):
  vs=[];fs=[];nu=26;nv=10
  for u in range(nu+1):
   uu=u/nu
   for v in range(nv+1):
    vv=v/nv;aa=j*tau/8+(1-uu)**1.22*.97+vv*tau/8*1.025
    rr=.385+.558*uu+.038*(1-uu)*sin(pi*vv)
    zz=-.087+.114*uu+.014*vv+.025*sin(pi*uu)
    vs.append(tuple(M@Vector((rr*cos(aa),rr*sin(aa),zz))))
  for u in range(nu):
   for v in range(nv):
    ix=u*(nv+1)+v;fs.append((ix,ix+1,ix+nv+2,ix+nv+1))
  mesh('Diaphragm leaf %d'%j,vs,fs,leaves[j])
 gold=mat('Polished amber rim',(.72,.40,.135),.22,.75,.045)
 for radius,z,thick in [(.397,-.10,.014),(.342,-.132,.012)]:
  def coords(q):
   aa=tau*q;rr=Vector((cos(aa),sin(aa),0));return M@(rr*radius+Z*z),M@rr,M@Z
  sweep('Fine aperture collar',coords,rounded_cross(thick,.016),gold,144)
 # An amber asphere behind the floating sapphire canopy, both modelled as actual curved surfaces.
 core=mat('Honey asphere',(.54,.203,.035),.13,.32,.19)
 lathe('Amber asphere',[(.001,-.206),(.30,-.208),(.335,-.15),(.345,-.131),(.342,-.115),(.32,-.082),(.28,-.057),(.21,-.033),(.10,-.012),(.001,-.007)],core)
 canopy=mat('Fumed sapphire canopy',(.27,.49,.63),.105,.04,.86,.58)
 # The convex optic has a thin-film reflection over optically clear glass.
 nd=canopy.node_tree.nodes;ln=canopy.node_tree.links; transparent=nd.new('ShaderNodeBsdfTransparent');transparent.inputs[0].default_value=(.98,.993,1,1)
 coating=nd.get('Principled BSDF');coating.inputs['Transmission Weight'].default_value=0;coating.inputs['Metallic'].default_value=.72;coating.inputs['Roughness'].default_value=.105
 fres=nd.new('ShaderNodeFresnel');fres.inputs['IOR'].default_value=1.52
 mix=nd.new('ShaderNodeMixShader');ln.new(fres.outputs[0],mix.inputs[0]);ln.new(transparent.outputs[0],mix.inputs[1]);ln.new(coating.outputs[0],mix.inputs[2]);ln.new(mix.outputs[0],nd.get('Material Output').inputs['Surface'])
 lathe('Sapphire optic',[(.001,.126),(.32,.118),(.57,.092),(.78,.04),(.94,.017),(.954,.036),(.948,.074),(.85,.115),(.7,.168),(.50,.209),(.25,.229),(.001,.236)],canopy)
 render(s,'focus-lens')
if len(args)<2 or args[1]=='both':fold();lens()
elif args[1]=='fold':fold()
else:lens()
