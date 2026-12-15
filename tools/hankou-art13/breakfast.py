"""Taibei Road breakfast stand. Build: blender -b -t 2 --factory-startup --python breakfast.py [-- preview].
All dimensions in metres. Y in Blender is rear; export faces local +Z.
Original geometric materials, tones, enamel floral motif and wood inlays: no external files.
"""
import bpy,os,sys,math,random
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from math import sin,cos,tau,pi
from pathlib import Path
out=Path(__file__).resolve().parent
rand=random.Random(88)
bpy.ops.wm.read_factory_settings(use_empty=True)
def rgb(s,f=1):
 if isinstance(s,str):return tuple((((int(s[i:i+2],16)/255+.055)/1.055)**2.4)*f for i in (0,2,4))
 return tuple(a*f for a in s)
def V(x,y,z):return Vector((x,y,z))
class Batch:
 def __init__(self,name,metal,rough):
  self.name=name;self.metal=metal;self.rough=rough;self.v=[];self.f=[];self.c=[];self.s=[]
 def pts(self,points,col):
  i=len(self.v);self.v.extend(points);self.c.extend([rgb(col)]*len(points));return list(range(i,len(self.v)))
 def face(self,p,s=False):
  self.f.append(p);self.s.append(s)
 def bridge(self,a,b,s):
  for i in range(len(a)):self.face([a[i-1],a[i],b[i],b[i-1]],s)
dry=Batch("Aged ash & bamboo",0,.78)
glaze=Batch("Enamel china & sealed soda",.045,.23)
iron=Batch("Steel patina",.52,.34)
batches=[dry,glaze,iron]
wood="a3592f";honey="c08349";oak="854325";teal="356e64";jade="589381";off="f4ebd0";white="ecf5e7";blue="204b78";red="ae3325";gold="e1b265";dark="302525";metal="b0bdc2";steel="64707b";black="282b31"
def beam(a,b,w,d,c,m=dry,n=4,angle=0,smooth=False):
 a,b=Vector(a),Vector(b);axis=(b-a).normalized()
 u=V(1,0,0) if abs(axis.x)<.95 else V(0,1,0)
 u=(u-axis*u.dot(axis)).normalized();v=axis.cross(u)
 p=[u*(cos(tau*i/n+angle)*w)+v*(sin(tau*i/n+angle)*d) for i in range(n)]
 q=m.pts([a+r for r in p],c);r=m.pts([b+l for l in p],c);m.bridge(q,r,smooth);m.face(q[::-1]);m.face(r)
def rod(a,b,r,c,m=iron,n=8):beam(a,b,r,r,c,m,n,0,True)
def stick(a,b,w,c,m=dry):beam(a,b,w*.7071,w*.7071,c,m,4,pi/4)
def panel(x,y,z,w,d,h,c,m=dry,ang=0,bevel=0):
 # Independent edge loops catch side-light even on a low-resolution phone.
 a,b=w/2,d/2;k=min(bevel,w*.16,d*.16,h*.21)
 def pt(i,j,l):return (x+i*cos(ang)-j*sin(ang),y+i*sin(ang)+j*cos(ang),z+l)
 last=None
 for l,e,g in ([(-h/2,k,.84),(-h/2+k,0,.9),(h/2-k,0,1),(h/2,k,1.12)] if k else [(-h/2,0,.92),(h/2,0,1)]):
  A,B=a-e,b-e
  poly=[(-A+k,-B),(A-k,-B),(A,-B+k),(A,B-k),(A-k,B),(-A+k,B),(-A,B-k),(-A,-B+k)] if k else [(-A,-B),(A,-B),(A,B),(-A,B)]
  t=m.pts([pt(i,j,l) for i,j in poly],rgb(c,g))
  if last is None:m.face(t[::-1])
  else:m.bridge(last,t,False)
  last=t
 m.face(last)
def lathe(x,y,z,profile,c,m=glaze,n=16,cap=True):
 a=None
 for r,h,*f in profile:
  t=m.pts([(x+r*cos(tau*i/n),y+r*sin(tau*i/n),z+h) for i in range(n)],rgb(c,f[0] if f else 1))
  if a is not None:m.bridge(a,t,True)
  elif cap:m.face(t[::-1])
  a=t
 if cap:m.face(a)
def ring(x,y,z,r,h,c,m=glaze,n=16):
 lathe(x,y,z,[(r-h*.34,0),(r,h*.25),(r,h*.75),(r-h*.30,h),(r-h,h),(r-h,0),(r-h*.34,0)],c,m,n,False)
def dot(x,y,z,r,d,h,c,m=glaze,n=6):
 a=None
 for t,k in ((-.94,.3),(0,1),(.94,.3)):
  b=m.pts([(x+r*cos(tau*i/n)*k,y+d*sin(tau*i/n)*k,z+t*h) for i in range(n)],rgb(c,1+t*.13))
  if a:m.bridge(a,b,True)
  else:m.face(b[::-1],True)
  a=b
 m.face(a,True)
def arc(cx,y,z,r,h,start,end,w,c,m=iron,n=10):
 points=[(cx+r*cos(start+i*(end-start)/n),y,z+h*sin(start+i*(end-start)/n)) for i in range(n+1)]
 for a,b in zip(points,points[1:]):rod(a,b,w,c,m,6)
def scuff(x,y,z,w,h,c,front=True,count=10):
 for j in range(count):
  r=rand.uniform(.008,.13)*w;t=rand.uniform(.001,.018)*h
  u=rand.uniform(-w/2,w/2-r);v=rand.uniform(-h/2,h/2-t)
  f=[(u,v),(u+r,v+t*.6),(u+r*.54,v+t),(u+r*.13,v+t*.73)]
  dry.face(dry.pts([(x+a,y,z+b) if front else (x+a,y+b,z) for a,b in f],rgb(c,rand.uniform(.67,1.24))))
# Enamel coal stove with riveted draught door, steel skirt and twin brass feet rails.
x,y=-1.065,.04
lathe(x,y,0,[(.279,0,.64),(.29,.04,.76),(.29,.07),(.268,.09),(.269,.555),(.285,.57),(.281,.63)],"335e60",glaze,28)
for h,r,c in ((.03,.297,black),(.073,.288,steel),(.50,.276,steel),(.565,.295,black),(.605,.302,steel)):
 ring(x,y,h,r,.022,c,iron,28)
panel(x,-.229,.218,.269,.047,.195,steel,iron,bevel=.009)
panel(x,-.257,.218,.235,.012,.16,black,iron)
for k in range(4):
 panel(x-.074+k*.05,-.265,.217,.018,.006,.098,"813723",iron)
for i in [-1,1]:
 for j in [-1,1]:dot(x+i*.112,-.26,.218+j*.077,.01,.008,.01,metal,iron)
rod((x+.106,-.274,.27),(x+.222,-.274,.27),.012,honey,dry)
# Shallow stainless boiler, rolled lip, simmering water and bamboo skimmer.
lathe(x,y,.62,[(.229,0,.62),(.275,.028,.72),(.316,.096,.92),(.329,.266,1.08),(.348,.284),(.349,.296),(.321,.298),(.312,.263,.68),(.292,.18,.65)],metal,iron,32)
ring(x,y,.774,.33,.009,steel,iron,32)
lathe(x,y,.87,[(.309,0),(.309,.004)],"b48750",glaze,32)
for dx in [-1,1]:
 for yy in [-.062,.062]:
  rod((x+dx*.309,y+yy,.812),(x+dx*.396,y+yy,.844),.012,steel)
 rod((x+dx*.396,y-.073,.844),(x+dx*.396,y+.073,.844),.018,black)
for k in range(16):
 a=k*2.4;r=rand.uniform(.07,.274);dot(x+cos(a)*r,y+sin(a)*r,.875,.022,.021,.004,"eed69b",glaze)
lx=x-.094;ly=y+.025
lathe(lx,ly,.865,[(.063,0),(.116,.023),(.118,.054),(.106,.054),(.094,.025)],honey,dry,18)
for i in range(10):
 t=i*tau/10;dot(lx+.071*cos(t),ly+.071*sin(t),.896,.039,.027,.014,"f4d79d",dry)
rod((lx,ly+.096,.904),(lx+.12,ly+.155,1.094),.013,metal)
rod((lx+.118,ly+.153,1.088),(lx+.245,ly+.214,1.298),.025,oak,dry,10)
ring(x,y,.911,.353,.011,"dfded4",iron,32)
# Repaired family counter, thumbnail bevels and hand-touched paint losses.
cx=-.026
for i in (-1,1):
 for j in (-1,1):
  xx=cx+i*.611;yy=.06+j*.256
  panel(xx,yy,.408,.078,.079,.816,teal,bevel=.006)
  panel(xx,yy,.041,.084,.085,.08,oak)
  if j==-1:scuff(xx,yy-.04,.354,.057,.47,honey,count=9)
 panel(cx+i*.615,.06,.723,.045,.564,.154,teal)
 panel(cx,.06+i*.27,.716,1.258,.062,.185,teal,bevel=.005)
 panel(cx,.06+i*.257,.18,1.239,.044,.071,oak)
for j in range(4):
 panel(cx,.06+(j-1.5)*.153,.215,1.259,.151,.028,rgb(wood,1+j*.06))
 panel(cx,.06+(j-1.5)*.184,.842,1.433,.181,.058,rgb(honey,.75+j*.085),bevel=.006)
 scuff(cx,.06+(j-1.5)*.184,.8718,1.38,.157,oak,False,19)
for xx in [cx-.305,cx+.305]:
 panel(xx,-.257,.715,.585,.038,.153,jade,bevel=.005)
 scuff(xx,-.277,.715,.544,.13,honey,count=20)
 for s in [-1,1]:
  rod((xx+s*.073,-.289,.728),(xx+s*.073,-.27,.728),.018,gold)
  rod((xx+s*.073,-.289,.728),(xx+s*.056,-.307,.691),.007,"5d412b")
 rod((xx-.059,-.307,.691),(xx+.059,-.307,.691),.009,gold)
 for s in [-1,1]:dot(xx+s*.263,-.278,.715,.005,.003,.005,metal,iron)
scuff(cx,-.3071,.842,1.423,.045,"4e3221")
# Faded green tea towel draped off counter into striped folds.
def towel():
 strips=[(.046,.878),(-.298,.881),(-.316,.881),(-.328,.836),(-.337,.655),(-.35,.541),(-.35,.527),(-.353,.509),(-.356,.5),(-.355,.474)]
 for j in range(1,len(strips)):
  color=("9bbcb4" if j in [6,8] else "e5e6cc")
  a=[]
  for y,z in strips[j-1:j+1]:
   a.append(dry.pts([(.312+i*.024,y+.012*sin(i*1.6)*min(1,abs(.88-z)*16),z+.004*cos(i*1.6)) for i in range(11)],color))
  for i in range(10):dry.face([a[0][i],a[1][i],a[1][i+1],a[0][i+1]],True)
towel()
# Open soda case, returnable bottles; dark refraction recolored into opaque glass for mobile.
def crate(x,y,z):
 for dx in [-1,1]:
  for dy in [-1,1]:
   panel(x+dx*.264,y+dy*.146,z+.11,.036,.042,.22,red)
  for h in [.061,.172]:
   panel(x+dx*.264,y,z+h,.029,.341,.081,"943326")
   panel(x,y+dx*.16,z+h,.574,.024,.079,red)
  for k in range(2):panel(x,y+dx*.16,z+.018+k*.191,.577,.031,.026,"ac482d")
 panel(x,y,z+.018,.547,.293,.034,oak)
 for h in [.061,.172]:scuff(x,y-.1727,z+h,.54,.069,honey,count=13)
 for i in range(5):
  for j in range(3):
   if (i,j) in ((3,0),(0,2),(2,1)):continue
   bx=x+(i-2)*.089;by=y+(j-1)*.09;hh=z+.033
   lathe(bx,by,hh,[(.033,0),(.037,.033),(.037,.163,.76),(.033,.192),(.018,.214,1.19),(.014,.261,1.14),(.018,.264),(.017,.274)],"34664c" if i%2 else "518369",glaze,9)
   if (i+j)%3!=0:lathe(bx,by,hh+.271,[(.019,0),(.019,.009)],gold,iron,9)
crate(-.282,-.02,.229)
# A cream-striped enameled washbasin and a second nested one.
for i in range(2):
 lathe(.332,.033,.23+i*.06,[(.109,0),(.165,.052),(.193,.123),(.19,.135),(.176,.129),(.167,.099)],off,glaze,18)
 ring(.332,.033,.353+i*.06,.195,.014,"286c78",glaze,18)
# Breakfast: cobalt rims, nested bowls, ready noodles with scallions and extra chilli.
def bowl(x,y,z,n,loaded=False):
 for i in range(n):
  h=z+i*.038
  lathe(x,y,h,[(.04,0,.72),(.043,.012),(.071,.028),(.093,.062),(.103,.087),(.096,.088),(.083,.056),(.057,.027)],white,glaze,18)
  ring(x,y,h+.078,.104,.009,blue,glaze,18)
  if i==0:ring(x,y,h+.018,.057,.006,blue,glaze,18)
 if loaded:
  lathe(x,y,h+.074,[(.087,0),(.083,.009)],"c38745",dry,18)
  for j in range(14):
   a=j*2.4;t=rand.uniform(.02,.064)
   dot(x+cos(a)*t,y+sin(a)*t,h+.085,.017,.016,.009,"dba449",dry)
   dot(x+cos(a)*t,y+sin(a)*t,h+.094,.007,.008,.004,"629338" if j%3 else red,dry)
  for i in range(2):rod((x-.121,y+i*.013-.066,h+.096),(x+.113,y+i*.013-.011,h+.096),.004,oak,dry,5)
bowl(-.476,.203,.871,5);bowl(-.235,.185,.871,3);bowl(-.492,-.121,.871,1,True);bowl(-.229,-.108,.871,1,True)
# Red mid-century vacuum flask with stopper, side handle and painted plum blossom.
x,y,z=.495,.217,.873
lathe(x,y,z,[(.078,0),(.094,.016),(.094,.299),(.08,.33),(.052,.354),(.052,.377)],"b93624",glaze,20)
for h,r,c in [(0,.096,"44352e"),(.032,.096,gold),(.299,.093,gold),(.360,.056,metal)]:
 ring(x,y,z+h,r,.012,c,iron,20)
lathe(x,y,z+.366,[(.06,0),(.06,.061),(.054,.067)],off,glaze,18)
for h in [.095,.293]:rod((x+.083,y,z+h),(x+.149,y,z+h),.013,dark,dry)
rod((x+.147,y,z+.095),(x+.147,y,z+.293),.016,dark,dry)
rod((x-.035,y-.094,z+.098),(x+.025,y-.094,z+.227),.003,gold,dry)
for dx,dz in [(-.021,.158),(.021,.217),(.004,.135)]:
 for i in range(5):dot(x+dx+.013*cos(tau*i/5),y-.094,z+dz+.013*sin(tau*i/5),.009,.003,.009,off,dry,5)
 dot(x+dx,y-.096,z+dz,.006,.003,.006,gold,dry,5)
x,y=.231,.227
lathe(x,y,.871,[(.063,0),(.058,.167),(.06,.174),(.051,.174),(.05,.123)],"f1e0bb",glaze,14)
ring(x,y,1.032,.064,.015,red,glaze,14)
for i in range(19):
 a=i*2.4;rr=rand.uniform(.01,.043)
 rod((x+rr*cos(a),y+rr*sin(a),1.009),(x+rr*1.7*cos(a),y+rr*1.76*sin(a),rand.uniform(1.176,1.225)),.0047,rand.choice([honey,wood,oak]),dry,5)
for i,c in enumerate(["6a3621","a23720"]):
 x,y=.039+i*.154,-.084
 lathe(x,y,.871,[(.044,0),(.064,.039),(.052,.088),(.049,.102),(.044,.108),(.04,.092)],c,glaze,14)
 ring(x,y,.942,.061,.01,off,glaze,14)
 rod((x,y,.968),(x+.027,y+.046,1.057),.006,metal)
# Pair of loose splayed wooden stools, at subtly different angles.
def stool(x,y,h,ang):
 def p(a,b,z):return (x+a*cos(ang)-b*sin(ang),y+a*sin(ang)+b*cos(ang),z)
 for i in [-1,1]:
  for j in [-1,1]:
   stick(p(i*.151,j*.119,.006),p(i*.122,j*.086,h-.037),.045,oak)
   panel(*p(i*.116,j*.086,h-.0004),.03,.022,.003,oak,ang=ang)
  stick(p(i*.141,-.106,.157),p(i*.141,.106,.157),.027,honey)
  stick(p(-.145,i*.108,.105),p(.145,i*.108,.105),.03,wood)
  panel(*p(0,i*.081,h-.079),.287,.032,.068,wood,ang=ang)
  panel(*p(0,i*.073,h-.023),.392,.144,.046,honey,ang=ang,bevel=.008)
stool(1.198,.221,.419,.23)
stool(.973,-.233,.344,-.32)
# Vertex ambient occlusion from all geometry. No runtime AO pass.
objs=[]
allverts=[];allfaces=[]
for b in batches:
 k=len(allverts);allverts.extend(b.v);allfaces.extend([[i+k for i in f] for f in b.f])
bvh=BVHTree.FromPolygons(allverts,allfaces)
for b in batches:
 mesh=bpy.data.meshes.new(b.name);mesh.from_pydata(b.v,[],b.f);mesh.update()
 for p,s in zip(mesh.polygons,b.s):p.use_smooth=s
 mesh.update()
 mat=bpy.data.materials.new(b.name);mat.use_nodes=True
 tree=mat.node_tree;shader=tree.nodes.get("Principled BSDF")
 col=mesh.color_attributes.new(name='Tint',type='BYTE_COLOR',domain='POINT')
 mesh.color_attributes.active_color=col
 for i,vert in enumerate(mesh.vertices):
  n=vert.normal.copy();p=vert.co+n*.003
  if n.length<.3:n=V(0,0,1)
  u=n.orthogonal().normalized();v=n.cross(u);occ=0
  for t in range(13):
   a=t*2.39996;h=(t+.5)/13;dr=math.sqrt(1-h*h)
   d=bvh.ray_cast(p,n*h+(u*cos(a)+v*sin(a))*dr,.29)[3]
   if d is not None:occ+=1-d/.29
  f=(1-.66*occ/13)*(.74+.26*min(1,max(0,p.z/.19)))
  col.data[i].color=(*rgb(b.c[i],f),1)
 attr=tree.nodes.new("ShaderNodeVertexColor");attr.layer_name=col.name
 tree.links.new(attr.outputs['Color'],shader.inputs['Base Color'])
 shader.inputs['Roughness'].default_value=b.rough;shader.inputs['Metallic'].default_value=b.metal
 mesh.materials.append(mat)
 o=bpy.data.objects.new(b.name,mesh);bpy.context.collection.objects.link(o);objs.append(o)
 print('MESH',b.name,len(b.v),sum(len(f)-2 for f in b.f))
bpy.context.view_layer.update()
bpy.ops.export_scene.gltf(filepath=str(out/'breakfast.glb'),export_format='GLB',export_yup=True,export_texcoords=False,export_vertex_color='ACTIVE',export_animations=False,export_cameras=False,export_lights=False)
if 'preview' in sys.argv:
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=10;scene.cycles.use_denoising=False;scene.view_layers[0].cycles.use_denoising=False
 scene.world=bpy.data.worlds.new('Morning');scene.world.color=(.53,.63,.78)
 scene.render.resolution_x=1060;scene.render.resolution_y=630;scene.render.resolution_percentage=100
 bpy.ops.mesh.primitive_plane_add(size=200)
 mat=bpy.data.materials.new('Paving');mat.diffuse_color=(.23,.196,.154,1);bpy.context.object.data.materials.append(mat)
 bpy.ops.object.light_add(type='AREA',location=(-3.1,-3,4.5));light=bpy.context.object;light.data.energy=650;light.data.size=3.1;light.data.color=(1,.78,.54)
 light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
 bpy.ops.object.camera_add(location=(1.32,-3.68,1.971))
 cam=scene.camera=bpy.context.object;cam.data.lens=49;cam.data.type='ORTHO';cam.data.ortho_scale=3.59
 cam.rotation_euler=(V(-.02,0,.63)-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(out/'breakfast-preview.png');bpy.ops.render.render(write_still=True)
