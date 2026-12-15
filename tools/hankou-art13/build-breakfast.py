"""Hankou neighborhood breakfast shop • original architectural study.
Run: blender -b -t 3 --factory-startup --python-exit-code 1 -P build-breakfast.py [-- render]
Public game axes in all dimensions: (horizontal, height, toward street), meters.
No linked objects/textures; the separate paint atlas sits just proud of the facade.
"""
import bpy, math, random, os, sys, collections
from mathutils import Vector as V
from math import sin,cos,pi,sqrt
from mathutils.bvhtree import BVHTree
from pathlib import Path
path=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(19881116)
rand=rng.uniform
pick=rng.choice
vtx=[]; faces=[]; facecolors=[]; slots=[]
# Opaque paint, glazed surfaces, darkened metals and linen; a single indexed mesh.
surfaces=[('Calcareous plaster and painted timber',.82,.0),('Celadon and enamel',.30,.02),('Galvanized iron',.44,.57),('Sun-faded canvas',.96,.0)]
def rgb(c):
    if isinstance(c,str):
        return tuple(((int(c[n:n+2],16)/255+.055)/1.055)**2.4 for n in (0,2,4))
    return c
def vc(c,k=1):
    return tuple(q*k for q in rgb(c))
def face(verts,c,m=0,ref=None):
    if ref is not None and (V(verts[1])-V(verts[0])).cross(V(verts[2])-V(verts[0])).dot(V(ref))<0: verts=list(reversed(verts))
    faces.append(tuple(range(len(vtx),len(vtx)+len(verts))))
    vtx.extend(verts); facecolors.append(rgb(c)); slots.append(m)
def block(x,h,z,w,y,d,c,m=0,b=0,back=True):
    # Recessed edge band; 45-degree front fillet catches the light.
    r=w/2;t=y/2; f=z+d/2; g=z-d/2; b=min(b,t*.7,r*.7,d*.72)
    def ring(a,e):return [(x+i*(r-a),h+j*(t-a),e) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))]
    front=ring(b,f); rear=ring(0,g); mid=ring(0,f-b)
    face(front,c,m)
    if back: face(rear[::-1],c,m)
    for i,k in enumerate((.78,.94,1.02,.86)):
        j=(i+1)%4
        if b: face([mid[i],mid[j],front[j],front[i]],vc(c,k*1.13),m)
        face([rear[i],rear[j],mid[j],mid[i]],vc(c,k),m)
def plate(x,h,z,w,t,c,m=0):
    a=w/2; b=t/2; face([(x-a,h-b,z),(x+a,h-b,z),(x+a,h+b,z),(x-a,h+b,z)],c,m)
def tube(a,b,r,c,m=2,n=7,ends=False):
    a,b=V(a),V(b);axis=(b-a).normalized()
    u=axis.orthogonal().normalized();v=axis.cross(u);ra=[];rb=[]
    for i in range(n):
        p=(cos(i*2*pi/n)*u+sin(i*2*pi/n)*v)*r;ra.append(a+p);rb.append(b+p)
    for i in range(n):
        j=(i+1)%n
        face([ra[i],ra[j],rb[j],rb[i]],c,m)
    if ends: face(ra[::-1],c,m);face(rb,c,m)
def turn(x,h,z,profile,c,m=1,n=12):
    # lathe, from base to lip; reverse profile to make the interior.
    rings=[[(x+r*cos(2*pi*i/n),h+e,z-r*sin(2*pi*i/n)) for i in range(n)] for e,r in profile]
    for a,b in zip(rings,rings[1:]):
        for i in range(n):
            j=(i+1)%n;face([a[i],a[j],b[j],b[i]],c,m)
def frame(x,h,z,w,y,t,d,c,m=0,b=0):
    for s in (-1,1):
        block(x+(w-t)*s/2,h,z,t,y,d,c,m,b,False)
        block(x,h+s*(y-t)/2,z,w-t*2,t,d,c,m,b,False)
jade='265951'; deep='1D3936'; cream='F4DEB8'; red='982F20'; iron='484A45'; steel='A59D8B'; plaster='DDBF96'; wood='835639'; glaze='A9BBB3'
# Masonry carcass; open service bay, rather than a flat facade.
block(0,.060,-1.35,6.97,.12,2.16,'857E70',b=.018)
block(0,1.57,-2.46,6.99,3.06,.08,'484032')
block(0,2.94,-1.75,6.98,.20,1.5,'A8794D')
for s in (-1,1):
    x=s*3.09
    block(x,1.52,-1.70,.82,3.04,1.62,'C6A782',b=.022)
    block(x,1.58,-.881,.706,2.76,.028,plaster,b=.009)
    block(x,.42,-.888,.80,.84,.066,'64695B',b=.013)
    for j in range(5):
        for i in range(4):
            plate(x+(i-1.5)*.191,.139+j*.148,-.853,.184,.139,vc(glaze,rand(.66,.96)),1)
    for y in (.074,.832,2.73):block(x,y,-.891,.817,.071,.082,'716754',b=.01)
    # reveal a few exposed pressed-brick patches where the plaster has flaked
    for j in range(5):
        for i in range(2 if j%2 else 1):
            plate(x+(i-.65)*.265+(j%2)*.045,2.48-j*.084,-.862,.247,.075,pick(['A97354','BF8968','CA926D']))
# A granolithic door step with worn noses.
for j in range(2):block(1.83,.035+j*.062,-.74,1.81-j*.08,.069,1.16-j*.29,['88887A','BCB5A4'][j],b=.018)
# Header and drip cap. The actual hand-lettered enamel is a separate game asset.
block(0,3.50,-1.695,7,1.09,1.61,plaster,b=.029)
block(0,3.46,-.883,6.07,.876,.136,deep,b=.021)
block(0,3.46,-.815,5.89,.785,.024,'F1DBAB',1,b=.009)
frame(0,3.46,-.816,6,.86,.047,.040,'864333',2,.006)
for x in (-3.11,3.11):
    block(x,3.45,-.859,.096,.91,.115,'89614C',0,.009)
    for y in (3.14,3.77):tube((x,y,-.82),(x,y,-.792),.024,steel,2,6,True)
block(0,3.972,-1.625,7.07,.127,1.75,'746757',b=.022)
block(0,4.057,-1.57,7.11,.066,1.86,'C3B498',b=.012)
# Short top wall and dark ribbed pan tiles; capping blocks and running-bond details.
block(0,4.393,-1.74,6.96,.70,1.52,'886B54',b=.017)
for j in range(5):
    for i in range(18):
        x=(i-8.5)*.38+(.093 if j%2 else -.093)
        plate(x,4.142+j*.124,-.977,.371,.112,vc(pick(['AB7157','B7795B','AC7153','BF8465','A3795F']),rand(.86,1.08)))
for s in (-1,1):
    block(s*3.31,4.423,-.966,.296,.726,.223,'CABA9B',b=.017)
    block(s*3.31,4.795,-.99,.37,.113,.32,'777464',b=.008)
# Three short lattice clerestories, deep muntins and pale green glass.
for k in (-1,0,1):
    x=k*2.046;y=4.387
    block(x,y,-.961,1.945,.541,.127,deep,0,.017)
    for i in range(7):
        xx=x+(i-3)*.261
        plate(xx,y,-.888,.226,.409,pick(['587372','5C6B64','465A54','475853','344942']),1)
        if i%2: plate(xx-.098,y,-.886,.009,.404,'A39E7B')
    frame(x,y,-.891,1.949,.546,.047,.085,jade,0,.009)
    block(x,y+.045,-.866,1.87,.026,.048,'A5815B',0,0,False)
    block(x,y-.281,-.906,1.982,.06,.302,'CDB795',0,.009)
# Weathered gray roof lip. S-tile edge has distinct half-round channels.
for j in range(2):
    z0,z1=((-2.495,-1.595),(-1.643,-.682))[j]
    y0=4.974-.112*j; y1=y0-.109
    for i in range(31):
        x=-3.491+i*.225
        color=pick(['4E514C','535650','5F5D52','535959','5F635F'])
        pts=[(x+t*.225,y0+.048*sin(pi*2*t),z0) for t in (0,.25,.50,.75,1)]
        end=[(a,h+y1-y0,z1) for a,h,_ in pts]
        for p in range(4):
            face([pts[p],end[p],end[p+1],pts[p+1]],color)
            if j:
                a,b=end[p],end[p+1]; face([a,(a[0],a[1]-.043,a[2]),(b[0],b[1]-.043,b[2]),b],vc(color,.7))
block(0,4.689,-1.56,6.99,.068,1.765,'554C40')
# Four-section timber transom with colored glass reflecting sky.
block(0,2.476,-1.01,5.443,.142,.23,deep,0,.016)
for i in range(4):
    x=(i-1.5)*1.305
    frame(x,2.683,-1.014,1.301,.348,.045,.119,jade,0,.009)
    for j in range(4):
        xx=x+(j-1.5)*.307
        plate(xx,2.681,-1.035,.299,.268,pick(['2D4542','495A52','355447','496157']),1)
        if j<3: block(xx+.151,2.681,-.992,.028,.277,.046,'855C3F',0,0,False)
for x in (-2.626,.931,2.606):
    block(x,1.314,-1.041,.146,2.525,.22,jade,0,.014)
    block(x,1.337,-.923,.085,2.39,.026,'457668',0,.007)
    block(x,.236,-1.038,.179,.237,.249,'756654',0,.011)
# Paired wood doors with beveled recessed fields, brass grip, and worn kick rails.
for s in (-1,1):
    x=1.768+s*.378
    block(x,1.273,-1.12,.75,2.237,.097,'2B4940',0,.016)
    for k in (-1,1):
        for j in (-1,1):
            xx=x+k*.158;y=1.647+j*.314
            plate(xx,y,-1.065,.286,.577,pick(['324740','384D46','485A51','445852']),1)
            plate(xx-.130,y,-1.064,.011,.571,'657A69',1)
    frame(x,1.646,-1.044,.708,1.356,.045,.081,'4A7868',0,.007)
    block(x,1.655,-1.021,.042,1.26,.061,jade,0,.007)
    block(x,1.655,-1.022,.619,.038,.06,jade,0,.006)
    for k in (-1,1):
        frame(x+k*.158,.596,-1.048,.299,.615,.028,.045,'547965',0,.006)
        plate(x+k*.158,.596,-1.06,.236,.551,'35574D')
    block(x,.217,-1.040,.706,.10,.072,'876240',0,.011)
    xx=x-s*.26
    for h in (.982,1.187):tube((xx,h,-1.05),(xx,h,-.918),.018,'D29E52',2,6)
    tube((xx,.967,-.919),(xx,1.206,-.919),.017,'D8A456',2,8,True)
    for h in (.43,2.03):block(x+s*.336,h,-1.009,.077,.045,.029,iron,2)
# Tiled service counter with bullnose and chipped grout.
block(-.85,.498,-.733,3.545,.90,.833,'756752',0,.022)
for i in range(19):
    for j in range(5):
        x=-.85+.183*(i-9)
        plate(x,.188+.159*j,-.313,.178,.153,vc(['9BAEA5','C7CCB9','D3D4BE','CAD1BE','BBCDBF'][j],rand(.83,1.04)),1)
block(-.85,.908,-.682,3.594,.084,.905,'76563E',0,.019)
block(-.85,.966,-.676,3.619,.068,.919,'B17B4B',0,.014)
for i in range(4):
    plate(-.85,.94+i*.009,-.215,3.51,.003,['C38F5D','E1A670','AF774B','DEB17D'][i])
# Deep shelf with crockery, enamel pots, bulb pendants.
for y in (1.21,1.721):
    block(-.816,y,-2.184,3.463,.067,.476,'784728',0,.012)
    for x in (-2.23,.57):tube((x,y-.231,-2.411),(x,y-.034,-2.011),.019,'493625',0,5,False)
    for i in range(9):
        x=-2.319+i*.373
        h=rand(.14,.265);r=rand(.060,.111)
        turn(x,y+.034,-2.182,[(0,r*.66),(.035,r),(h*.72,r),(h*.89,r*.64),(h,r*.69)],pick(['AD693F','CFB580','7C492B','876948','ACB5A1']),1,8)
        tube((x,y+h+.033,-2.182),(x,y+h+.059,-2.182),r*.73,'693C26',0,8,True)
for x in (-1.79,.157):
    tube((x,2.93,-1.557),(x,2.18,-1.557),.009,'261D19',0,5)
    turn(x,2.148,-1.557,[(0,.178),(.074,.089),(.082,.059),(.115,.044)],'2C594C',2,12)
    turn(x,2.077,-1.557,[(0,.012),(.026,.044),(.060,.046),(.106,.028)],'FFE19A',1,9)
# Fluorescent tube fixture beneath the lintel.
tube((-.76,2.372,-1.199),(.581,2.372,-1.199),.022,'FFF0C9',1,8,True)
for x in (-.76,.581):block(x,2.389,-1.173,.065,.085,.113,'BCAC95',2)
# Bamboo steamers, fitted lid and a bentwood pull.
for j in range(3):
    y=1+j*.114;x=-2.165
    turn(x,y,-.626,[(0,.206),(.012,.240),(.103,.240),(.113,.219)],['AC6B36','C58A4A','DA9D58'][j],0,16)
    for dy in (.013,.097):turn(x,y+dy,-.626,[(0,.242),(.014,.242)],'875529',0,16)
    for dx in (-.121,.121):plate(x+dx,y+.052,-.415,.033,.064,'E2B974')
tube((-2.165,1.339,-.626),(-2.165,1.37,-.626),.230,'E4AA65',0,16,True)
for j in range(8):
    x=(j-3.5)*.052;delta=sqrt(.218**2-x*x)
    tube((-2.165+x,1.371,-.626-delta),(-2.165+x,1.371,-.626+delta),.006,'BE7744',0,4)
for s in (-1,1):tube((-2.165+s*.082,1.37,-.626),(-2.165+s*.049,1.442,-.626),.011,'90633B',0,6)
tube((-2.214,1.442,-.626),(-2.116,1.442,-.626),.011,'90633B',0,6)
# Stockpot with handles, rim and knob; blue-edge bowls, bamboo chopsticks.
x=-1.532
turn(x,1,-.68,[(0,.167),(.013,.206),(.32,.206),(.327,.217),(.351,.217),(.354,.190),(.342,.190)],'BEB7A4',2,16)
turn(x,1.34,-.68,[(0,.20),(.05,.096),(.053,.033)],'D0CEC4',2,16)
tube((x,1.383,-.68),(x,1.428,-.68),.04,'362D26',0,9,True)
for s in (-1,1):
    for dz in (-.08,.08):tube((x+s*.182,1.219,-.68+dz),(x+s*.288,1.24,-.68+dz),.014,steel)
    tube((x+s*.288,1.24,-.76),(x+s*.288,1.24,-.60),.019,'65412B',0,6,True)
for x,n in ((.32,5),(.625,3),(-.179,1)):
    for j in range(n):
        y=1+j*.037
        turn(x,y,-.481,[(0,.045),(.024,.063),(.085,.113)],'EFE2CB',1,12)
        turn(x,y+.085,-.481,[(0,.113),(.009,.114),(.009,.105)],'264D68',1,12)
        if j==n-1:turn(x,y,-.481,[(.094,.105),(.036,.044),(.032,.001)],'D1C3A5',1,12)
turn(.611,1,-.824,[(0,.075),(.184,.082),(.188,.070)],'903D27',1,12)
for j in range(13):
    tube((.611+rand(-.038,.038),1.10,-.824+rand(-.04,.04)),(.611+rand(-.093,.093),rand(1.31,1.42),-.824+rand(-.085,.085)),.005,'D69C5D',0,4,True)
# Sunshade sewn from faded cotton sailcloth; sewn piping and loose scalloped front.
def cloth(i,t):
    x=-3.225+6.45*i/72
    return (x,2.98-.353*t-.068*sin(t*pi)-.085*t*(1-(x/3.225)**2)-.012*sin(i*pi/4)**2,-.876+.849*t-.018*t*cos(i*pi/2))
for i in range(72):
    v=vc('B94D38' if (i//4)%2==0 else 'F5E1B9',rand(.94,1.025))
    for j in range(3):
        a,b=cloth(i,j/3),cloth(i+1,j/3);c,d=cloth(i+1,(j+1)/3),cloth(i,(j+1)/3)
        face([a,d,c,b],v,3)
    a,b=cloth(i,1),cloth(i+1,1)
    def fringe(p,k):return (p[0],p[1]-.115-.058*abs(sin(k*pi/4)),p[2]+.002)
    f,g=fringe(a,i),fringe(b,i+1)
    face([a,f,g,b],v,3)
    face([f,(f[0],f[1]-.015,f[2]),(g[0],g[1]-.015,g[2]),g],'E5C08F',3)
for x in (-3.163,3.163):
    tube((x,1.977,-.881),(x,2.585,-.053),.025,iron)
    tube((x,2.953,-.881),(x,2.585,-.053),.026,'776045')
    for y in (1.985,2.908):block(x,y,-.847,.096,.158,.048,'61554C',2)
for i in range(9):
    x,y,z=cloth(i*8,1);xx,yy,zz=cloth(i*8+8,1)
    tube((x,y-.043,z-.034),(xx,yy-.043,zz-.034),.022,'8B6641',0,7,True)
# Idle telephone wire, ceramic isolators, copper downpipe, fixing bands.
for p in range(2):
    def wire(i):
        t=i/18
        return (-3.49+t*6.98,4.835-.184*sin(pi*t)-p*.066,-.553-.031*p)
    for i in range(18):tube(wire(i),wire(i+1),.009,'332B24',0,4)
for s in (-1,1):
    tube((s*3.37,4.675,-.91),(s*3.37,4.887,-.56),.026,iron)
    tube((s*3.37,4.735,-.561),(s*3.37,4.905,-.561),.038,cream,1,8,True)
x=3.423
tube((x,.19,-.721),(x,4.03,-.721),.061,'787567',2,10)
tube((x,.19,-.721),(x,.098,-.543),.059,'666657',2,10,True)
for y in (.36,1.19,2.67,3.562):
    tube((x,y,-.721),(x,y+.044,-.721),.073,'82533B',2,10)
    block(x,y+.022,-.824,.137,.059,.13,'704E38',2)
# Ambient contact baked to COLOR_0 for small screens. Rays are short; no time-of-day tint.
tree=BVHTree.FromPolygons(vtx,faces,all_triangles=False)
cache={}
def visibility(p,n):
    key=(tuple(round(v,3) for v in p),tuple(round(v,2) for v in n))
    if key in cache:return cache[key]
    a=n.orthogonal().normalized();b=n.cross(a);s=V(p)+n*.004
    occ=0
    for index in range(8):
        f=(index+.5)/8;theta=index*2.39996323
        d=(a*cos(theta)+b*sin(theta))*sqrt(f)+n*sqrt(1-f)
        hit=tree.ray_cast(s,d,.46)[3]
        if hit is not None:occ+=max(0,1-hit/.46)
    out=1-.61*(occ/8)
    cache[key]=out
    return out
verts=[(x,-z,h) for x,h,z in vtx]
mesh=bpy.data.meshes.new('台北路 · 晨铺')
mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('HankouBreakfast',mesh)
bpy.context.collection.objects.link(obj)
for name,rough,metal in surfaces:
    mat=bpy.data.materials.new(name);mat.use_nodes=True;mat.use_backface_culling=(name!=surfaces[3][0])
    graph=mat.node_tree;sh=graph.nodes.get('Principled BSDF')
    sh.inputs['Roughness'].default_value=rough;sh.inputs['Metallic'].default_value=metal
    attr=graph.nodes.new('ShaderNodeVertexColor');attr.layer_name='Surface'
    graph.links.new(attr.outputs['Color'],sh.inputs['Base Color'])
    mesh.materials.append(mat)
col=mesh.color_attributes.new(name='Surface',type='BYTE_COLOR',domain='CORNER')
for p in mesh.polygons:
    p.material_index=slots[p.index]
    n=V((p.normal.x,p.normal.z,-p.normal.y))
    center=sum((V(vtx[i]) for i in p.vertices),V((0,0,0)))/len(p.vertices)
    for idx in p.loop_indices:
        v=vtx[mesh.loops[idx].vertex_index];q=V(v).lerp(center,.033)
        light=visibility(q,n)
        x,h,z=v
        if z<-.94 and h<2.77:light*=max(.48,1+(z+.94)*.42)
        if h<.6:light*=.72+.28*max(0,h)/.6
        c=vc(facecolors[p.index],light)
        col.data[idx].color=(*c,1)
bpy.context.view_layer.objects.active=obj;obj.select_set(True)
mesh.calc_loop_triangles()
print('triangle count',len(mesh.loop_triangles))
bpy.ops.export_scene.gltf(filepath=str(path/'hankou-breakfast.glb'),export_format='GLB',export_vertex_color='MATERIAL',export_cameras=False,export_lights=False,export_animations=False)
if 'render' in sys.argv:
    # Inspection render only: additional studio floor, sky and camera NOT exported.
    scene=bpy.context.scene
    scene.render.engine='CYCLES';scene.cycles.samples=12;scene.cycles.use_denoising=False
    scene.render.resolution_x=980;scene.render.resolution_y=710;scene.render.resolution_percentage=100
    scene.world=bpy.data.worlds.new('Cloudy sky');scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.68,.76,.88,1);bg.inputs[1].default_value=.71
    bpy.ops.object.camera_add(location=(2.49,-9.90,3.06))
    cam=bpy.context.object;scene.camera=cam;cam.data.lens=42
    cam.rotation_euler=(V((0,.97,2.4))-cam.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.object.light_add(type='SUN',location=(1,-8,9));sun=bpy.context.object;sun.data.energy=2.25;sun.data.angle=.105;sun.data.color=(1,.84,.66)
    sun.rotation_euler=V((-.71,.6,-1)).to_track_quat('-Z','Y').to_euler()
    bpy.ops.mesh.primitive_plane_add(size=50,location=(0,0,-.007))
    mat=bpy.data.materials.new('Inspection floor');mat.diffuse_color=(.22,.21,.18,1);bpy.context.object.data.materials.append(mat)
    scene.render.filepath=str(path/'inspection.png')
    bpy.ops.render.render(write_still=True)
