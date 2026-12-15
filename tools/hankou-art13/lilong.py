"""小巷里的早晨 | Original modular side house, Hankou 1988; not a reconstruction.
blender -b --factory-startup -t 3 -P lilong.py [-- proof]
Blender 4.3.2, Python with Pillow/numpy. All textures made here. Metres, +Z front in GLB.
"""
import bpy, math, random, sys, os, mathutils
from math import sin, cos, pi
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
root=Path(__file__).resolve().parent
rng=random.Random(647988)
ran=rng.uniform
pick=rng.choice
np.random.seed(647988)
bpy.ops.wm.read_factory_settings(use_empty=True)
def cloud(w,h,gridx,gridy):
    return np.array(Image.fromarray(np.random.standard_normal((gridy,gridx)).astype('float32')).resize((w,h),Image.Resampling.BICUBIC))
def clip(img): return Image.fromarray(np.clip(img,0,255).astype('uint8'))
def col(c):return tuple(bytes.fromhex(c))
# Three-quarters dedicated to physically scaled grey brick with faded washed plaster,
# anisotropic gravity streaks, occlusion around reveals and tiled lintels.
W,H=768,768
brick=Image.new('RGB',(W,H),'#b7aa94')
d=ImageDraw.Draw(brick)
sc=W/5.6
def pos(x,z):return (int(round(W/2+sc*x)),round(H-z*sc))
fronts=[(-1.19,.18,2.34,2.30),(1.38,.88,1.78,1.50),(-1.36,3.44,1.78,1.62),(1.19,3.44,1.78,1.62)]
for r in range(68):
    y=H-r*12
    x=-ran(0,1)*5 - 18*(r%2)-3
    while x<W:
        dx=ran(30,39)
        a,b,c,e=map(round,(x,y-11,x+dx-2,y-1))
        tint=pick([(146,133,116),(157,142,122),(138,135,122),(140,132,117),(152,142,128),(146,139,124),(142,129,111)])
        k=ran(.83,1.12)
        base=tuple(int(k*v) for v in tint)
        d.rounded_rectangle([a,b,c,e],1,fill=base)
        d.line((a+1,b,c-1,b),fill=tuple(t+23 for t in base))
        d.line((a+1,e,c-1,e),fill=tuple(t-32 for t in base))
        for _ in range(9):
            xx=rng.randint(a,c);yy=rng.randint(b,e);off=rng.randint(-24,16)
            d.line((xx,yy,min(c,xx+rng.randint(0,5)),yy),fill=tuple(t+off for t in base))
        x+=dx
for mid,bottom,w,h in fronts:
    x1,y=pos(mid-w/2-.12,bottom+h+.055);x2,y2=pos(mid+w/2+.12,bottom+h+.26)
    d.rectangle([x1,y2,x2,y],'#aaa08c')
    for a in range(x1,x2-8,12):
        c=pick(['#925641','#8c5944','#945f4a','#88523d','#915a4b','#a4694e'])
        d.polygon([(a,y-1),(a+10,y-1),(a+10,y2+1),(a,y2+1)],c)
        d.line((a+2,y2+2,a+8,y2+2),'#bd8563')
    d.line((x1-6,y2-3,x2+6,y2-3),'#683d2e',width=3)
# Residual lime, rising damp, irregular runoff beneath sills
yy,xx=np.indices((H,W));z=(H-yy)/sc;x=(xx-W*.5)/sc
s=cloud(W,H,8,7)
f=cloud(W,H,40,32)
g=cloud(W,H,87,70)
n=cloud(W,H,420,320)
v=cloud(W,H,120,5)
fine=cloud(W,H,W,H)
rgb=np.array(brick).astype(float)
p=.60*s+.21*f+.21*g+.12*n+.06*fine
whitewash=np.clip((p+.15+np.clip(1.3-z,0,1))*1.9,0,1)
plaster=np.where((z<.72)[...,None], np.array([99.,121.,112.]), np.array([192.,180.,151.]))
whitewash=np.where(z<.72,np.clip(1.0+.5*p,0,1),whitewash)
rgb=rgb*(1-whitewash[...,None])+plaster*whitewash[...,None]
rgb+= (6*s+5*f+4*g+5*n+5*fine+2.9*v)[...,None]
rgb*= (1-.27*np.exp(-2.9*z)*np.maximum(0,.90+.18*f+.22*v)-.25*np.exp(-9.*(5.6-z)))[...,None]
for mid,bot,w,h in fronts:
    dx=np.maximum(0,np.abs(x-mid)-w*.5)
    dz=np.maximum(0,np.abs(z-bot-h*.5)-h*.5)
    near=np.exp(-15*np.sqrt(dx*dx+dz*dz))
    stain=(np.maximum(0,.9+.49*v+.09*g+.08*n)*np.exp(-np.maximum(.0,bot-z)*2.9)*np.exp(-dx*14))*(z<bot)
    rgb*= (1-.36*near-.22*stain)[...,None]
rgb*= (1-.28*np.exp(-12*np.abs(x-2.48))-.31*np.exp(-7*np.abs(z-3.04))-.18*np.exp(-7*np.abs(z-.21)))[...,None]
atlas=Image.new('RGB',(1024,1024))
atlas.paste(clip(rgb),(0,0))
# Distressed wood and chipped enamel panels
for j,(paint,raw) in enumerate([((103,61,39),(141,99,65)),((50,89,84),(133,107,72))]):
    w,h=256,376
    q=cloud(w,h,112,4)*.38+cloud(w,h,28,8)*.4+cloud(w,h,6,8)*.35+cloud(w,h,w,h)*.13+cloud(w,h,72,78)*.14
    t=np.linspace(0,1,h)[:,None]
    m=np.clip((q-.95+.5*t**4)*5,0,1)[...,None]
    pix=np.array(paint)*(1-m)+np.array(raw)*m+q[...,None]*18
    pix*=.9+.1*np.sin(pi*t[...,None])
    for k in range(48):
        a=rng.randint(0,250);b=rng.randint(0,350)
        pix[b:b+rng.randint(1,40),a:a+1]*=ran(.4,.8)
    atlas.paste(clip(pix),(768,j*384))
# Canvas: sun-faded cotton with thin generic Gingko leaf pattern and soiled edge
w,h=256,256
p=cloud(w,h,14,9)*4+cloud(w,h,170,140)*4+cloud(w,h,120,3)*3
for idx,base in enumerate([(144,94,72),(188,181,157),(59,92,103)]):
    arr=(np.array(base)+p[...,None])*(.75+.25*np.sin(np.arange(w)[None,:,None]*pi/32)**2)
    sw=clip(arr)
    if idx==0:
        dd=ImageDraw.Draw(sw)
        for iz in range(16):
            for ix in range(15):
                u=ix*18+(iz%2)*9;vv=iz*16+7
                for dx,dy in ((-2,-2),(2,-2),(0,2)):dd.ellipse((u+dx-1,vv+dy-1,u+dx+1,vv+dy+1),'#d5b48e')
    atlas.paste(sw,(256*idx,768))
palette=['332a23','362923','41352e','513f35','615247','c7b599','a49378','8e887b','676d62','5a5347','41362b','9f643f','d7b675','375248','527753','68915c','465735','c57954','914b35','364946','b7a78c','44392b','765636','21272a','baab7c','705840','4e3a2c','8a472d','7c857b','a09883','594734','3c413d','9c784a','9a6957','252927','53544a','37615d','c9c2a4','945342','8a5d46','554738','736f5a','3e2922','704832','796651','b68c68','b59a72','864533','dfb963','483c33','c6c2b2','644b36']
ad=ImageDraw.Draw(atlas)
for i,c in enumerate(palette):
    X=768+i%8*32;Y=768+i//8*32
    ad.rectangle((X,Y,X+31,Y+31),'#'+c)
atlas.save(root/'lilong-atlas.jpg',quality=73,subsampling=2,optimize=True)
# Geometry in Blender world coordinates; +Y is distance behind foremost awning.
V=mathutils.Vector
verts=[];faces=[];tex=[];slots=[];ids={}
def vid(v):
    v=tuple(round(i,5) for i in v)
    if v not in ids:ids[v]=len(verts);verts.append(v)
    return ids[v]
def face(vs,m,uv=None,gloss=0):
    if uv is None:uv=[(0,0),(1,0),(1,1),(0,1)][:len(vs)]
    if isinstance(m,int): uv=[(784+m%8*32,784+m//8*32)]*len(vs)
    if m=='wall':uv=[(max(2,min(766,384+sc*x)),max(2,min(766,768-z*sc))) for x,y,z in vs]
    if m in ('wood','pine'):
        uv=[(773+u*242,369-v*365+384*(m=='pine')) for u,v in uv]
    if isinstance(m,str) and m[0]=='t':
        uv=[(256*int(m[-1])+3+u*249,1021-v*249) for u,v in uv]
    faces.append([vid(v) for v in vs]);tex.extend([(u/1024,1-v/1024) for u,v in uv]);slots.append(gloss)
def box(x,y,z,w,d,h,m,bev=0,side=None):
    if side is None:side=4 if m=='wall' else m
    def ring(yy,b):
        return [(x+u*(w/2-b),yy,z+v*(h/2-b)) for u,v in ((-1,-1),(1,-1),(1,1),(-1,1))]
    b=min(bev,w*.3,h*.3,d*.64)
    a=ring(y-d*.5,b);back=ring(y+d*.5,0)
    face(a,m);face(back[::-1],side)
    if b:
        mid=ring(y-d*.5+b,0)
        for i in range(4):
            j=(i+1)%4
            face([a[j],a[i],mid[i],mid[j]],m)
        a=mid
    for i in range(4):
        j=(i+1)%4
        face([a[j],a[i],back[i],back[j]],side)
def rod(p,q,r,m,seg=6,ra=None,caps=False):
    p,q=V(p),V(q)
    ax=(q-p).normalized();b=ax.orthogonal().normalized();c=ax.cross(b)
    if ra is None:ra=r
    def circle(t):
        v=b*cos(t)+c*sin(t);return p+r*v,q+ra*v
    end=[circle(i*2*pi/seg) for i in range(seg)]
    for i in range(seg):
        a,A=end[i-1];d,D=end[i]
        face([a,d,D,A],m)
    if caps:
        face([p[0] for p in end[::-1]],m);face([p[1] for p in end],m)
def sheet(x1,x2,y,z1,z2,m,gg=0):
    face([(x1,y,z1),(x2,y,z1),(x2,y,z2),(x1,y,z2)],m,gloss=gg)
def wallpart(xa,xb,za,zb):
    if xb-xa>.001 and zb-za>.001:box((xa+xb)/2,1.05,(za+zb)/2,xb-xa,.38,zb-za,'wall')
# Leave genuine openings in wall front, use separate recessed sash and door frame.
for k in range(2):
    xa=-2.8
    za,zb=(0,2.99) if not k else (2.99,5.62)
    for x,b,w,h in fronts[2*k:2*k+2]:
        wallpart(xa,x-w/2,za,zb)
        wallpart(x-w/2,x+w/2,za,b)
        wallpart(x-w/2,x+w/2,b+h,zb)
        xa=x+w/2
        box(x,1.169,b+h*.5,w,.138,h,0)
    wallpart(xa,2.8,za,zb)
for z,c,y,d,h in [(.09,9,.868,.135,.18),(.197,7,.838,.148,.055),(2.986,8,.846,.169,.032),(3.078,6,.84,.224,.127),(3.155,5,.81,.229,.035),(5.42,6,.83,.19,.09),(5.51,20,.79,.27,.11),(5.615,29,.724,.302,.098),(5.699,9,.8,.65,.091)]:
    box(0,y,z,5.60,d,h,c,.009)
# Drip tiles under roof edge
for i in range(33):
    u=-2.72+i*.17
    rod((u,.471,5.678),(u,.802,5.745),.041,pick([8,9,35]),5,caps=True)
# Sash glazing, lintels, sills
for k,(x,b,w,h) in enumerate(fronts):
    le=x-w/2;ri=x+w/2
    for a in [le+.045,ri-.045]:box(a,.961,b+h/2,.09,.193,h,'pine' if k else 'wood',.012)
    for z in [b+.037,b+h-.04,b+h-.456]:box(x,.954,z,w-.16,.173,.08,'pine' if k else 'wood',.009)
    box(x,.856,b+h+.033,w+.13,.192,.066,29,.01)
    if k:
        box(x,.814,b-.042,w+.17,.298,.084,7,.014)
        box(x,.813,b-.109,w+.046,.188,.052,9,.009)
    for coln in range(3):
        left=le+.07+coln*(w-.14)/3;right=left+(w-.14)/3
        if coln:box(left,.954,b+h-.234,.034,.133,.392,36 if k else 43)
        sheet(left,right,1.012,b+h-.456,b+h-.03,pick([13,19,31,35,23]),1)
        sheet(left+.01,right-.018,1.011,b+h-.296,b+h-.04,pick([8,28,29,20]),1)
    if k:
        for j in range(4):
            left=le+.075+j*(w-.15)/4;right=left+(w-.15)/4
            sheet(left,right,1.021,b+.043,b+h-.446,pick([1,13,19,23,31]),1)
            if k==2 or (k==1 and j>1):
                sheet(left+.005,right-.03,1.018,b+.049,b+h-.48,'t1')
            if j:box(left,.962,b+(h-.405)/2,.066 if j==2 else .033,.119,h-.474,'pine',.005)
        box(x,.964,b+h*.4,w-.09,.116,.034,'pine')
        if k==1:
            for j in range(7):
                u=x+(j-3)*.219
                rod((u,.767,b),(u,.767,b+h-.02),.009,31,5)
            for v in (b+.335,b+1.13):
                box(x,.764,v,w+.09,.026,.023,35)
        else:
            # Fine upper protective rail with a lozenge
            for dz in (.089,.47):box(x,.612,b+dz,w+.14,.032,.031,31)
            for p in (-.85,-.5,0,.5,.85):box(x+p,.612,b+.278,.021,.025,.36,31)
            for a in [-.25,.25]:
                for aa in [-1,1]:
                    for bb in [-1,1]:
                        rod((x+a+aa*.196,.612,b+.271),(x+a,.612,b+.271+bb*.18),.009,35,4)
            for a in [-1,1]:
                rod((x+a*.932,.612,b+.47),(x+a*.932,.922,b+.47),.017,31)
    else:
        # Twin timber workshop doors with recessed panels
        for sign in [-1,1]:
            mid=x+sign*.546
            box(mid,1.035,1.117,1.065,.10,1.855,1)
            for j in range(4):
                box(mid+(j-1.5)*.21,.981,1.124,.205,.049,1.705,'wood',.005)
            for aa in [-1,1]:
                box(mid+aa*.472,.944,1.106,.12,.092,1.872,'wood',.012)
            for v in (.271,.729,1.895):
                box(mid,.943,v,.839,.081,.138,'wood',.009)
            for v in (.359,.641,.818,1.805):
                box(mid,.927,v,.824,.036,.027,25,.006)
            box(x+sign*.081,.871,1.129,.098,.032,.205,35,.013)
            for vw in [1.076,1.167]:
                rod((x+sign*.081,.852,vw),(x+sign*.081,.799,vw),.016,24)
            rod((x+sign*.081,.799,1.072),(x+sign*.081,.799,1.171),.013,24)
            for dv in [.41,1.672]:box(mid+sign*.432,.884,dv,.198,.027,.058,35)
        box(x,.769,.141,2.515,.48,.134,7,.014)
        box(x,.512,.045,2.665,.382,.09,8,.009)
# Lower awning, folded cotton panels with a slightly sagging valance in faded olive
for a in [-2.429,.058]:
    rod((a,.834,2.744),(a,.053,2.435),.021,35,6)
    rod((a,.843,2.004),(a,.109,2.426),.016,35,6)
    rod((a,.84,2.29),(a,.349,2.521),.013,35,6)
rod((-2.572,.062,2.426),(.193,.062,2.426),.022,9,6,caps=True)
for i in range(32):
    def edge(j):
        t=j*.03125
        u=-2.596+2.815*t
        down=2.45-.039*sin(pi*t)-.008*(j%2)
        return ((u,.872,2.804),(u,.051,down),(u,.05,down-.12+.015*cos(j*pi/2)))
    a,b,c=edge(i);f,e,g=edge(i+1)
    m=[13,36,28,36,13,36,28,36][(i//2)%8]
    face([a,b,e,f],m);face([b,c,g,e],m)

# Galvanized rain pipe and meter box with cable
rod((2.49,.696,.22),(2.49,.696,5.5),.054,28,9)
for z in [.37,1.693,3.23,4.74,5.44]:
    rod((2.49,.696,z-.036),(2.49,.696,z+.036),.066,35,9)
    box(2.49,.784,z,.221,.113,.035,35)
rod((2.49,.696,.24),(2.49,.54,.154),.054,28,9)
rod((2.49,.54,.154),(2.49,.533,.15),.046,23,9,caps=True)
box(.251,.775,1.862,.316,.211,.413,8,.015)
box(.251,.677,1.872,.278,.056,.376,7,.016)
box(.251,.643,1.938,.211,.029,.127,1,.007)
box(.251,.622,1.927,.161,.02,.054,24)
rod((.248,.743,2.011),(.248,.743,3.117),.012,35,5)
# Two trailing overhead slack wires
for k in range(2):
    def point(t):
        return (-2.79+5.58*t,.501+k*.122,3.424-.295*sin(pi*t)+.21*t-k*.054)
    for j in range(10):rod(point(j/10),point((j+1)/10),.009,31,4)
# Upper bamboo airing rail with hanging laundry
for x in [-.043,2.384]:
    rod((x,.819,4.171),(x,.39,4.292),.015,35)
rod((-.186,.391,4.292),(2.472,.391,4.292),.021,32,caps=True)
for start,width,height,mt in ((.112,.745,.909,'t0'),(1.115,.425,.613,'t1'),(1.693,.542,.785,'t2')):
    def fold(t,r):
        return (start+t*width+.017*sin(t*7)*r,.364+.036*cos(t*6*pi)*r-.019*r,4.288-height*r+.014*sin(t*5*pi)*r)
    for i in range(14):
        t=i/14;u=(i+1)/14
        vs=[fold(t,1),fold(u,1),fold(u,0),fold(t,0)];coords=[(t,0),(u,0),(u,1),(t,1)]
        face(vs,mt,coords)
    for s1 in [.091,.92]:box(start+width*s1,.369,4.292,.029,.056,.084,22)
# Terracotta planters on sill and tucked against the wall
for i,(u,y,z,r) in enumerate([(1.846,.704,.884,.117),(1.55,.706,.884,.087),(-2.55,.558,0,.178),(.39,.493,0,.172)]):
    v=z+r*1.44
    rod((u,y,z),(u,y,v),r*.65,18,10,r)
    rod((u,y,v-r*.16),(u,y,v),r*1.075,17,10,caps=True)
    rod((u,y,v),(u,y,v+.007),r*.91,2,10,caps=True)
    for j in range(10):
        a=2*pi*j/10
        reach=r*ran(.5,1.32);ht=ran(.72,2.76)*r
        c=V((u,y,v));e=c+V((reach*cos(a),reach*sin(a),ht));mid=c.lerp(e,.55)+V((0,0,r*.38))
        side=V((.21*r*sin(a),-.21*r*cos(a),0))
        m=pick([13,14,15,16])
        for pts in [[c,mid-side,e],[c,e,mid+side]]:
            face(pts,m)
# Two draw calls: flat textured material and glazing
mesh=bpy.data.meshes.new("LILONG_A")
mesh.from_pydata(verts,[],faces)
layer=mesh.uv_layers.new(name="UVMap")
layer.data.foreach_set("uv",[c for uv in tex for c in uv])
mesh.polygons.foreach_set("material_index",slots)
obj=bpy.data.objects.new('lilong_side',mesh)
scene=bpy.context.scene;scene.collection.objects.link(obj)
img=bpy.data.images.load(str(root/'lilong-atlas.jpg'))
for name,rough in [('BrickAndWood',.83),('WindowPane',.24)]:
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    nd=mat.node_tree.nodes.new('ShaderNodeTexImage');nd.image=img
    bs=mat.node_tree.nodes.get('Principled BSDF')
    mat.node_tree.links.new(nd.outputs['Color'],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=rough
    mat.use_backface_culling=False
    mesh.materials.append(mat)
mesh.update()
mesh.validate(verbose=True)
assert len(tex)==len(mesh.loops)
bpy.context.view_layer.objects.active=obj;obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(root/'lilong-embed.glb'),export_format='GLB', export_image_format='AUTO',export_animations=False,export_lights=False,export_cameras=False)
# Convert to a GLB with an external atlas (no runtime blob: URL).
import struct,json
src=(root/'lilong-embed.glb').read_bytes()
def chunk(b,kind,pad):
    b=b+pad*((-len(b))%4)
    return struct.pack('<I4s',len(b),kind)+b
J=struct.unpack('<I',src[12:16])[0]
doc=json.loads(src[20:20+J]);binary=src[28+J:]
embedded=set(v['bufferView'] for v in doc['images'])
views=doc['bufferViews'];remap={};data=bytearray();new=[]
for i,v in enumerate(views):
    if i in embedded:continue
    srcOffset=v.get('byteOffset',0)
    remap[i]=len(new);v['byteOffset']=len(data)
    data.extend(binary[srcOffset:srcOffset+v['byteLength']])
    data.extend(b'\0'*((-len(data))%4));new.append(v)
for v in doc['images']:
    del v['bufferView'];v['uri']='lilong-atlas.jpg';v['mimeType']='image/jpeg'
for a in doc['accessors']:a['bufferView']=remap[a['bufferView']]
doc['bufferViews']=new;doc['buffers'][0]['byteLength']=len(data)
payload=chunk(json.dumps(doc,separators=(',',':')).encode(),b'JSON',b' ')+chunk(bytes(data),b'BIN\0',b'\0')
(root/'lilong.glb').write_bytes(b'glTF'+struct.pack('<II',2,12+len(payload))+payload)
mesh.calc_loop_triangles()
print('MESH',len(verts),len(mesh.loop_triangles),'GLB KB',len(payload)//1024,'JPG KB',(root/'lilong-atlas.jpg').stat().st_size//1024,'bounds',[(min(a),max(a)) for a in zip(*verts)],flush=True)
for prim in doc['meshes'][0]['primitives']:
    p=doc['accessors'][prim['attributes']['POSITION']]
    print('prim',p['count'],p['min'],p['max'],prim)
if 'proof' in sys.argv:
    # True geometric preview under sun and bounced fill.
    scene.world=bpy.data.worlds.new('Courtyard')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.53,.68,.85,1)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value=1.13
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.004))
    floor=bpy.data.materials.new('Ground');floor.diffuse_color=(.22,.188,.15,1)
    bpy.context.object.data.materials.append(floor)
    bpy.ops.object.light_add(type='SUN', location=(-2,-5,8))
    light=bpy.context.object;light.data.energy=3.7;light.data.angle=.025;light.data.color=(1.,.853,.674)
    light.rotation_euler=V((.62,.76,-.663)).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.camera_add(location=(2.4,-9.7,2.14))
    cam=bpy.context.object;cam.rotation_euler=(V((0,.75,2.79))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=53
    scene.camera=cam;scene.render.engine='CYCLES';scene.cycles.samples=28;scene.cycles.max_bounces=2;scene.cycles.use_denoising=False
    scene.render.resolution_x=1024;scene.render.resolution_y=1024;scene.render.resolution_percentage=100
    scene.render.filepath=str(root/'lilong-proof.png')
    bpy.ops.render.render(write_still=True)
