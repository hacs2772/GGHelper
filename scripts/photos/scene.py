import bpy,bmesh,math,random,sys,os
from mathutils import Vector
name=sys.argv[1];W,H=int(sys.argv[2]),int(sys.argv[3]);SM=int(sys.argv[4]);TH=int(sys.argv[5]) if len(sys.argv)>5 else 4
B=os.path.dirname(os.path.abspath(__file__));bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;C=S.collection
def mat(n,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N.get('Principled BSDF')
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=(*v,1) if isinstance(v,tuple) and len(v)==3 else v
    return m,N,L,b
def tex(n,rough=.42,coat=.0,bump=.02):
    m,N,L,b=mat(n,Roughness=rough);t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{B}/tex/{n}.png');L.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.18
    q=N.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=14;q.inputs['Detail'].default_value=4;c=N.new('ShaderNodeTexCoord');L.new(c.outputs['Object'],q.inputs['Vector']);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;L.new(q.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal']);return m
def slab(w,h,t,r,top,side,x=0,y=0,z=0,rot=0,flip=False,tilt=0,bend=0):
    bm=bmesh.new();pts=[];n=8
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for k in range(n+1):a=math.radians(a0+90*k/n);pts.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    lo=[bm.verts.new((*p,0)) for p in pts];hi=[bm.verts.new((*p,t)) for p in pts];f1=bm.faces.new(hi);f0=bm.faces.new(lo[::-1])
    for i in range(len(pts)):j=(i+1)%len(pts);bm.faces.new((lo[i],lo[j],hi[j],hi[i]))
    bmesh.ops.bevel(bm,geom=[e for e in bm.edges if (e.verts[0].co.z==e.verts[1].co.z)],offset=t*.22,segments=2,affect='EDGES')
    uv=bm.loops.layers.uv.new()
    for f in bm.faces:
        f.material_index=0 if f.normal.z>.7 else 1;f.smooth=False
        for l in f.loops:l[uv].uv=(l.vert.co.x/w+.5,l.vert.co.y/h+.5)
    if bend:
        bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=0)
    me=bpy.data.meshes.new('s');bm.to_mesh(me);o=bpy.data.objects.new('s',me);C.objects.link(o);me.materials.append(top);me.materials.append(side);o.location=(x,y,z);o.rotation_euler=(math.radians(tilt),0,math.radians(rot));return o
def ground(kind):
    me=bpy.data.meshes.new('g');me.from_pydata([(-90,-60,0),(90,-60,0),(90,140,0),(-90,140,0)],[],[(0,1,2,3)]);o=bpy.data.objects.new('g',me);C.objects.link(o)
    m,N,L,b=mat('g');co=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');L.new(co.outputs['Object'],mp.inputs[0])
    def noise(sc,scale,det=8,ro=.6):
        q=N.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=det;q.inputs['Roughness'].default_value=ro
        p=N.new('ShaderNodeMapping');p.inputs['Scale'].default_value=scale;L.new(co.outputs['Object'],p.inputs[0]);L.new(p.outputs[0],q.inputs['Vector']);return q
    def ramp(src,cs):
        r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements
        while len(e)<len(cs):e.new(.5)
        for x,(p,c) in zip(e,cs):x.position=p;x.color=(*c,1)
        L.new(src,r.inputs[0]);return r
    bu=N.new('ShaderNodeBump')
    if kind in('oak','walnut','kaya'):
        q=noise(1.2,(.05,1.3,1),12,.68);f=noise(9,(.03,2.2,1),6,.7)
        cs=[(.3,(.20,.095,.04)),(.5,(.36,.19,.085)),(.7,(.50,.29,.14))] if kind=='oak' else [(.25,(.50,.29,.11)),(.5,(.62,.39,.17)),(.75,(.70,.47,.22))] if kind=='kaya' else [(.3,(.030,.013,.007)),(.52,(.085,.038,.018)),(.72,(.15,.072,.034))]
        r=ramp(q.outputs[0],cs);g=ramp(f.outputs[0],[(.38,(.45,.45,.45)),(.55,(1,1,1))]);mx=N.new('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.55;L.new(r.outputs[0],mx.inputs[1]);L.new(g.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],b.inputs['Base Color'])
        b.inputs['Roughness'].default_value=.38;L.new(f.outputs[0],bu.inputs['Height']);bu.inputs['Strength'].default_value=.12
    else:
        A,Z={'felt':((.006,.085,.045),(.012,.14,.075)),'wool':((.20,.012,.016),(.34,.025,.03)),'black':((.006,.006,.008),(.016,.016,.02))}[kind]
        q=noise(1.4,(1,1,1),10,.75);L.new(ramp(q.outputs[0],[(.35,A),(.65,Z)]).outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.95;b.inputs['Sheen Weight'].default_value=.35;b.inputs['Sheen Roughness'].default_value=.4
        f=noise(26,(1,1,1),6,.8);L.new(f.outputs[0],bu.inputs['Height']);bu.inputs['Strength'].default_value=.55;bu.inputs['Distance'].default_value=.08
    L.new(bu.outputs[0],b.inputs['Normal']);me.materials.append(m)
def world(h,s,rot=0):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;N=w.node_tree.nodes;L=w.node_tree.links;e=N.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(bpy.utils.system_resource('DATAFILES')+f'/studiolights/world/{h}.exr');m=N.new('ShaderNodeMapping');m.inputs['Rotation'].default_value[2]=math.radians(rot);c=N.new('ShaderNodeTexCoord');L.new(c.outputs['Generated'],m.inputs[0]);L.new(m.outputs[0],e.inputs[0]);b=N['Background'];L.new(e.outputs[0],b.inputs[0]);b.inputs[1].default_value=s*.6
def light(x,y,z,sz,p,col=(1,.95,.88),to=(0,0,0)):
    d=bpy.data.lights.new('l','AREA');d.size=sz*.55;d.energy=p*.52;d.color=col;o=bpy.data.objects.new('l',d);o.location=(x,y,z);o.rotation_euler=(Vector(to)-Vector((x,y,z))).to_track_quat('-Z','Y').to_euler();C.objects.link(o)
def cam(p,to,lens=70,f=2.8,focus=None):
    d=bpy.data.cameras.new('c');d.lens=lens;o=bpy.data.objects.new('c',d);o.location=p;o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler();C.objects.link(o);S.camera=o;d.dof.use_dof=True;d.dof.focus_distance=(Vector(focus or to)-Vector(p)).length;d.dof.aperture_fstop=f*1.7/100
white=mat('w',Base_Color=(.82,.81,.77),Roughness=.5)[0];redp=mat('rp',Base_Color=(.42,.012,.018),Roughness=.32)[0];blk=mat('bk',Base_Color=(.01,.01,.012),Roughness=.5)[0]
def card(t,x,y,r,z=0,tilt=0,**k):return slab(6.3,8.8,.04,.32,tex(t,.38,.25),white,x,y,z,r,tilt=tilt)
def hwa(t,x,y,r,z=0,tilt=0):return slab(3.5,5.5,.14,.12,tex(t,.36,.4,.03) if t else redp,redp,x,y,z,r,tilt=tilt)
DM=None
def dice(top,front,x,y,r,z=0,s=1.6):
    # 윗면·앞면을 정해서 놓아요. 마주 보는 면의 합은 7
    global DM
    if not DM:DM=(mat('ivory',Base_Color=(.80,.775,.70),Roughness=.22,Subsurface_Weight=.12,Coat_Weight=.4)[0],mat('pip',Base_Color=(.012,.012,.014),Roughness=.35)[0],mat('pr',Base_Color=(.5,.01,.015),Roughness=.35)[0])
    bpy.ops.mesh.primitive_cube_add(size=s);o=bpy.context.object;me=o.data;me.materials.clear();[me.materials.append(m) for m in DM]
    v=o.modifiers.new('b','BEVEL');v.width=s*.13;v.segments=6;bpy.ops.object.modifier_apply(modifier='b')
    P={1:[(0,0)],2:[(-1,1),(1,-1)],3:[(-1,1),(0,0),(1,-1)],4:[(-1,1),(1,1),(-1,-1),(1,-1)],5:[(-1,1),(1,1),(0,0),(-1,-1),(1,-1)],6:[(-1,1),(-1,0),(-1,-1),(1,1),(1,0),(1,-1)]}
    right=[k for k in range(1,7) if k not in(top,7-top,front,7-front)][0]
    faces={top:((0,0,1),(1,0,0),(0,1,0)),7-top:((0,0,-1),(1,0,0),(0,1,0)),front:((0,-1,0),(1,0,0),(0,0,1)),7-front:((0,1,0),(1,0,0),(0,0,1)),right:((1,0,0),(0,1,0),(0,0,1)),7-right:((-1,0,0),(0,1,0),(0,0,1))}
    bm=bmesh.new()
    for n,(nn,u,w) in faces.items():
        rr=s*(.155 if n==1 else .088)
        for a,b in P[n]:
            c=Vector(nn)*(s/2+rr*.55)+Vector(u)*a*s*.24+Vector(w)*b*s*.24;g=bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=14,radius=rr);bmesh.ops.translate(bm,verts=g['verts'],vec=c)
            for f in {f for vv in g['verts'] for f in vv.link_faces}:f.material_index=2 if n==1 else 1
    cm=bpy.data.meshes.new('p');bm.to_mesh(cm);[cm.materials.append(m) for m in DM];cu=bpy.data.objects.new('p',cm);C.objects.link(cu)
    q=o.modifiers.new('x','BOOLEAN');q.object=cu;q.solver='EXACT';q.material_mode='TRANSFER' if hasattr(q,'material_mode') else None
    bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='x');bpy.data.objects.remove(cu)
    for f in me.polygons:f.use_smooth=True
    try:bpy.ops.object.shade_auto_smooth(angle=math.radians(40))
    except Exception:pass
    o.location=(x,y,z+s/2);o.rotation_euler=(0,0,math.radians(r));return o
def chips(x,y,n,col,seed=0):
    random.seed(seed);a=mat('ch',Base_Color=col,Roughness=.45)[0];b=mat('cw',Base_Color=(.8,.79,.75),Roughness=.45)[0]
    for i in range(n):
        bpy.ops.mesh.primitive_cylinder_add(radius=1.95,depth=.33,vertices=96);o=bpy.context.object;o.location=(x+random.uniform(-.09,.09),y+random.uniform(-.09,.09),.17+i*.335);o.rotation_euler[2]=random.random()*6
        me=o.data;me.materials.append(a);me.materials.append(b)
        m=o.modifiers.new('b','BEVEL');m.width=.05;m.segments=2
        for f in me.polygons:
            if abs(f.normal.z)<.5:
                g=math.degrees(math.atan2(f.center.y,f.center.x))%60
                if g<17:f.material_index=1
        bpy.ops.mesh.primitive_torus_add(major_radius=1.25,minor_radius=.035,major_segments=80);t=bpy.context.object;t.location=o.location;t.location.z+=.165;t.data.materials.append(b)
if name=='holdem':
    ground('felt');world('interior',.35,40);light(-34,30,40,22,60000);light(30,-10,30,30,9000,(.8,.88,1))
    card('KH',1.9,-.6,-13,.05);card('AS',-1.7,-.2,9,.0);chips(7.6,6.3,7,(.45,.02,.03),1);chips(11.4,5.2,4,(.02,.05,.22),2);chips(9.5,9.6,9,(.015,.015,.018),3);card('back',-8.5,12.5,30);card('back',-6.9,12.0,14,.06)
    cam((-4,-25,25),(1.8,2.2,0),62,2.2,(0,-1,0))
if name=='seven':
    ground('walnut');world('interior',.4,300);light(-30,28,34,18,62000);light(28,-14,26,26,8000,(.8,.88,1))
    for i,(t,x,y,r) in enumerate((('back',-9.4,.9,9),('back',-6.6,.3,3),('10S',-2.6,-.2,2),('7D',.7,-.5,-3),('QC',4.1,-.2,1),('KH',7.4,-.6,-5),('back',12.2,-.2,-12))):card(t,x,y,r,.012+i*.05)
    for i,(t,x,y,r) in enumerate((('back',-3.6,13.4,172),('back',-.8,13.9,181),('AS',3.4,13.4,186))):card(t,x,y,r,.012+i*.05)
    chips(12.6,9.6,6,(.015,.015,.018),5);chips(16.2,8.2,3,(.45,.02,.03),6)
    cam((-5,-25,24),(2.0,2.2,0),50,2.8,(1,-1,0))
if name=='sutda':
    ground('wool');world('interior',.3,200);light(-30,24,36,18,52000);hwa('h8k',-1.2,-.4,8,.02);hwa('h3',2.5,.1,-10,.0)
    for i in range(9):hwa(None,8.2+random.uniform(-.08,.08),7+random.uniform(-.08,.08),20+random.uniform(-3,3),i*.143)
    hwa(None,-7.4,8.2,-25);hwa(None,-6,9,10,.15);cam((3,-17,18),(1.2,1.4,0),66,2.2,(.4,-.6,0))
if name=='gostop':
    ground('wool');world('interior',.3,120);light(30,26,36,20,56000)
    for t,x,y,r,z in(('h1',-5.6,.2,9,0),('h2',-1.9,.3,2,.15),('h3',1.8,.1,-5,.3),('h8y',5.8,.4,-11,0),('h8k',-4.4,7,-14,0),('h8p',.4,7.4,6,0),('h8p',4.2,7.6,-3,.15)):hwa(t,x,y,r,z)
    for i in range(12):hwa(None,10.8+random.uniform(-.08,.08),6.6+random.uniform(-.08,.08),-14+random.uniform(-3,3),i*.143)
    cam((-2,-20,21),(1,3,0),56,2.8,(0,0,0))
if name=='yacht':
    ground('walnut');world('interior',.4,80);light(-30,24,34,20,58000);light(28,4,20,20,5000,(.8,.88,1))
    for a in((3,2,-3.2,.2,14),(3,1,-.5,-1.2,-9),(3,5,2.3,.5,33),(5,1,4.2,3.3,-22),(1,4,-3.4,3.4,20)):dice(*a)
    cam((2,-16,12.5),(.3,1.0,.6),62,2.2,(-.4,-1,1))
if name=='score':
    ground('oak');world('interior',.5,30);light(-32,24,32,16,60000);e=mat('pe',Base_Color=(.85,.84,.80),Roughness=.8)[0]
    for k in range(5):slab(14.4,18,.02,.08,tex('sheet',.85,0,.04) if k==4 else e,e,random.uniform(-.1,.1),0,k*.022,7)
    y=mat('py',Base_Color=(.72,.30,.02),Roughness=.3,Coat_Weight=.6)[0];wd=mat('pw',Base_Color=(.55,.35,.18),Roughness=.7)[0]
    bpy.ops.object.empty_add();g=bpy.context.object
    def part(r1,r2,d,xx,m,v):
        bpy.ops.mesh.primitive_cone_add(radius1=r1,radius2=r2,depth=d,vertices=v,rotation=(0,math.pi/2,0),location=(xx,0,0));o=bpy.context.object;o.data.materials.append(m);o.parent=g
    part(.38,.38,13,0,y,6);part(.37,.1,1.5,7.25,wd,32);part(.1,.015,.4,8.2,blk,16);part(.39,.39,1,-7,mat('fe',Base_Color=(.5,.5,.48),Metallic=1.,Roughness=.3)[0],32);part(.36,.36,1,-8,mat('er',Base_Color=(.6,.2,.2),Roughness=.7)[0],32)
    g.location=(4.6,-5.6,.5);g.rotation_euler=(0,.01,math.radians(148))
    cam((-3,-19,24),(.2,-.6,0),52,2.8,(0,-1,0))
if name in('felt','wool'):
    # 홀덤 · 섯다 탁자 바탕: 위에서 똑바로 내려다본 천
    ground(name);world('interior',.25,40);light(-26,24,34,18,52000);cam((0,3,62),(0,3.01,0),50,8)
if name.startswith('chip'):
    chips(0,0,1,[(.72,.46,.03),(.45,.02,.03),(.02,.06,.30),(.02,.02,.024),(.15,.03,.24),(.62,.17,.015)][int(name[4])],5);world('interior',.6,80);light(-20,18,40,18,62000);S.render.film_transparent=True;cam((0,-.4,24),(0,0,.2),200,16)
if name=='icon':
    ground('felt');world('interior',.3,60);light(-24,20,34,18,62000);dice(1,2,0,0,24,0,2.6);cam((1.2,-9.5,15),(0,.05,1.1),92,5,(0,-.6,2.4))
if name=='og':
    ground('walnut');world('interior',.12,200);light(-20,34,38,18,62000)
    card('KH',9.6,-.4,-13,.05);card('AS',6.1,.1,8,0);hwa('h8k',13.6,8.2,-9,0);hwa('h3',9.8,8.8,7,.0);dice(1,5,1.6,-3.6,24);dice(3,2,3.4,5.6,-14);chips(-1.6,9.2,6,(.45,.02,.03),1)
    cam((-1.5,-26,25),(-.3,1.8,0),44,3.6,(4,-1,0))
if name.startswith('die'):
    n=int(name[3]);dice(n,{1:2,2:1,3:1,4:1,5:1,6:2}[n],0,0,0);world('interior',.6,80);light(-26,16,34,18,62000);S.render.film_transparent=True;cam((0,-5.2,17),(0,-.04,.8),150,16)
if name=='desk':
    ground('walnut');world('interior',.22,40);light(-26,24,34,18,42000);cam((0,3,62),(0,3.01,0),50,8)
if name=='stock':
    ground('oak');world('interior',.45,30);light(-32,24,32,16,58000);e=mat('pe',Base_Color=(.85,.84,.80),Roughness=.8)[0]
    for k in range(4):slab(18,14,.02,.05,tex('graph',.85,0,.04) if k==3 else e,e,random.uniform(-.1,.1),0,k*.022,9)
    y=mat('py',Base_Color=(.02,.05,.10),Roughness=.3,Coat_Weight=.6)[0];wd=mat('pw',Base_Color=(.55,.35,.18),Roughness=.7)[0]
    bpy.ops.object.empty_add();g=bpy.context.object
    def part(r1,r2,d,xx,m,v):
        bpy.ops.mesh.primitive_cone_add(radius1=r1,radius2=r2,depth=d,vertices=v,rotation=(0,math.pi/2,0),location=(xx,0,0));o=bpy.context.object;o.data.materials.append(m);o.parent=g
    part(.36,.36,13,0,y,6);part(.35,.1,1.5,7.25,wd,32);part(.1,.015,.4,8.2,blk,16)
    g.location=(3.8,-5.2,.45);g.rotation_euler=(0,.01,math.radians(158))
    sv,N,L,b=mat('sv',Base_Color=(.62,.62,.60),Metallic=1.,Roughness=.28)
    random.seed(8)
    for i in range(7):
        bpy.ops.mesh.primitive_cylinder_add(radius=1.3,depth=.19,vertices=128);o=bpy.context.object;o.location=(9.4+random.uniform(-.08,.08),4.6+random.uniform(-.08,.08),.2+i*.2);m=o.modifiers.new('b','BEVEL');m.width=.035;m.segments=3;o.data.materials.append(sv)
        bpy.ops.mesh.primitive_torus_add(major_radius=1.2,minor_radius=.04,major_segments=96);t=bpy.context.object;t.location=o.location;t.location.z+=.095;t.data.materials.append(sv)
    cam((-4,-19,22),(.6,.2,0),52,2.6,(-.4,-.6,0))
def yut(x,y,r,up,z=0,t=None,L=17.,R=1.35):
    # 반달 모양 막대. up=1 이면 납작한 배가 위, 0 이면 둥근 등이 위
    bm=bmesh.new();uv=bm.loops.layers.uv.new();n=14;K=26;rows=[]
    for i in range(K+1):
        u=i/K*2-1;q=R*(1-.22*abs(u)**2.6)*(1 if abs(u)<.985 else .9);rows.append([bm.verts.new((u*L/2,q*math.cos(math.pi*j/n),q*math.sin(math.pi*j/n)*.86)) for j in range(n+1)])
    def face(v,m,U):
        f=bm.faces.new(v);f.material_index=m;f.smooth=m==0
        for l,w in zip(f.loops,U):l[uv].uv=w
    for i in range(K):
        for j in range(n):face((rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1]),0,((i/K,j/n),((i+1)/K,j/n),((i+1)/K,(j+1)/n),(i/K,(j+1)/n)))
        face((rows[i][n],rows[i+1][n],rows[i+1][0],rows[i][0]),1,((i/K,1),((i+1)/K,1),((i+1)/K,0),(i/K,0)))
    for r0 in(rows[0],rows[K][::-1]):f=bm.faces.new(r0[::-1]);f.material_index=1
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('y');bm.to_mesh(me);o=bpy.data.objects.new('y',me);C.objects.link(o)
    me.materials.append(tex('yutr',.42,.25,.03));me.materials.append(tex(t or 'yutf',.5,.1,.03));o.location=(x,y,z+(R*.86 if up else .01));o.rotation_euler=(math.pi if up else 0,0,math.radians(r));return o
if name=='yut':
    ground('wool');world('interior',.32,60);light(-30,24,34,18,56000);yut(-1.6,-1.6,14,1);yut(1.8,2.2,-24,0);yut(-3.2,6.2,38,1,t='yutm');yut(6.6,5.4,62,0)
    cam((-3,-24,23),(1.0,2.0,0),52,2.6,(-.5,-1,.6))
if name.startswith('yut') and len(name)==4:
    yut(0,0,90,name[3]!='0',t='yutm' if name[3]=='2' else None);world('interior',.6,80);light(-26,16,40,18,62000);S.render.film_transparent=True;cam((0,-1.2,60),(0,0,.5),105,16)
if name=='blackjack':
    ground('felt');world('interior',.35,300);light(-32,26,38,20,60000);light(28,-12,28,28,8000,(.8,.88,1))
    card('AS',-2.6,-1.0,7,0);card('KH',1.6,-.6,-6,.05);card('back',2.6,10.6,4,0);card('QC',-3.2,10.2,-5,.05);chips(9.4,3.4,5,(.45,.02,.03),2);chips(12.6,6.0,8,(.015,.015,.018),4)
    cam((3,-25,25),(1.2,3.0,0),54,2.4,(-.4,-1,0))
if name=='ladder':
    ground('oak');world('interior',.5,30);light(-32,24,32,16,60000);slab(18,15,.03,.05,tex('ladder',.85,0,.04),mat('pe',Base_Color=(.85,.84,.80),Roughness=.8)[0],0,0,0,-6);cam((3,-19,22),(.2,-.2,0),52,2.8,(0,-1,0))
if name in('quiz','talk'):
    ground('oak' if name=='quiz' else 'walnut');world('interior',.45,30 if name=='quiz' else 200);light(-32,24,32,16,58000);e=mat('pe',Base_Color=(.85,.84,.80),Roughness=.8)[0]
    if name=='quiz':
        slab(10.5,7,.05,.3,tex('w3',.8,0,.04),e,7.4,8.4,0,-16);slab(10.5,7,.05,.3,tex('w2',.8,0,.04),e,-6.4,7.6,.02,12)
        for k in range(12):slab(10.5,7,.05,.3,tex('w1',.8,0,.04) if k==11 else e,e,random.uniform(-.15,.15)+.6,random.uniform(-.1,.1)-1.2,.06+k*.055,random.uniform(-2,2)+4)
        cam((-3,-19,21),(.4,1.6,0),54,2.6,(.4,-1.6,.6))
    else:
        for x,r,t in((-4.9,7,'q1'),(5.1,-6,'q2')):
            for k in range(5):slab(8.6,11,.05,.35,tex(t,.8,0,.04) if k==4 else e,e,x+random.uniform(-.08,.08),random.uniform(-.08,.08),.02+k*.055,r+random.uniform(-1,1))
        cam((-2,-21,22),(.1,.2,0),52,2.8,(0,-1,.3))
if name in('baseball','bingo'):
    ground('oak' if name=='bingo' else 'walnut');world('interior',.5,30);light(-32,24,32,16,60000);e=mat('pe',Base_Color=(.85,.84,.80),Roughness=.8)[0]
    if name=='bingo':slab(16,16,.03,.05,tex('bingo',.85,0,.04),e,0,.4,0,-9);cam((-3,-19,22),(.4,.2,0),50,2.8,(0,-1,0))
    else:
        for k in range(5):slab(13,16.2,.02,.08,tex('nums',.85,0,.04) if k==4 else e,e,random.uniform(-.1,.1),0,k*.022,8)
        cam((3,-18,21),(-.4,.6,0),50,2.8,(0,-.6,0))
if name=='bomb':
    # 만화에 나오는 동그란 쇠공 폭탄: 까만 공과 심지
    ground('oak');world('interior',.55,40);light(-26,-14,34,14,42000);light(24,18,20,18,9000,(.8,.88,1))
    m,N,L,b=mat('iron',Base_Color=(.012,.012,.014),Roughness=.34,Metallic=.0,Coat_Weight=.35);q=N.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=9;q.inputs['Detail'].default_value=8;u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.12;L.new(q.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal'])
    bpy.ops.mesh.primitive_uv_sphere_add(radius=5,segments=128,ring_count=64,location=(0,0,5));bpy.ops.object.shade_smooth();bpy.context.object.data.materials.append(m)
    d=Vector((.42,-.12,.9)).normalized();c=Vector((0,0,5))
    bpy.ops.mesh.primitive_cylinder_add(radius=1.25,depth=1.5,vertices=96,location=c+d*5.2,rotation=d.to_track_quat('Z','Y').to_euler());o=bpy.context.object;k=o.modifiers.new('b','BEVEL');k.width=.14;k.segments=4;o.data.materials.append(m)
    rope=mat('rope',Base_Color=(.52,.40,.24),Roughness=.95)[0];P=[c+d*5.7,c+d*7.0,c+d*7.7+Vector((.9,-.2,.1)),c+d*7.6+Vector((2.4,-.5,-.1)),c+d*7.9+Vector((3.6,-.6,.9))]
    def at(t):
        t*=len(P)-1;i=min(int(t),len(P)-2);f=t-i;a,b0,e,g=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        return .5*((2*b0)+(e-a)*f+(2*a-5*b0+4*e-g)*f*f+(3*b0-a-3*e+g)*f**3)
    for h in range(3): # 세 가닥으로 꼰 심지
        cu=bpy.data.curves.new('r','CURVE');cu.dimensions='3D';cu.bevel_depth=.17;cu.bevel_resolution=5;sp=cu.splines.new('POLY');n=260;sp.points.add(n-1)
        for j in range(n):
            t=j/(n-1);p=at(t);w=(at(min(t+.004,1))-at(max(t-.004,0))).normalized();x=w.orthogonal().normalized();y=w.cross(x);g=t*46+h*2.094;p=p+(x*math.cos(g)+y*math.sin(g))*.15;sp.points[j].co=(*p,1)
        o=bpy.data.objects.new('r',cu);bpy.context.collection.objects.link(o);o.data.materials.append(rope)
    cam((-7,-36,16),(1.6,0,6.3),56,3.8,(0,-3,6))
if name=='clock':
    # 나무 상자에 시계 두 개가 나란히 있는 대국 시계
    ground('felt');world('interior',.4,60);light(-30,-26,40,18,52000);light(26,20,30,24,16000,(.8,.88,1));random.seed(3)
    m,N,L,b=mat('box',Roughness=.32,Coat_Weight=.35);q=N.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=1.1;q.inputs['Detail'].default_value=10;c=N.new('ShaderNodeTexCoord');p=N.new('ShaderNodeMapping');p.inputs['Scale'].default_value=(.12,1.6,1.6);L.new(c.outputs['Object'],p.inputs[0]);L.new(p.outputs[0],q.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.35;r.color_ramp.elements[0].color=(.05,.018,.008,1);r.color_ramp.elements[1].position=.68;r.color_ramp.elements[1].color=(.20,.085,.035,1);L.new(q.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Base Color'])
    def box(w,d,h,x,y,z,mt,bev=.25):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,scale=True);k=o.modifiers.new('b','BEVEL');k.width=bev;k.segments=4;o.data.materials.append(mt);return o
    box(19,5,9.4,0,0,0,m,.35);brass=mat('br',Base_Color=(.62,.42,.16),Metallic=1.,Roughness=.24)[0]
    for sx,t in((-4.7,'dial1'),(4.7,'dial2')):
        o=slab(7,7,.12,3.49,tex(t,.4,.6,.0),white,0,0,0);o.location=(sx,-2.52,4.7);o.rotation_euler=(math.pi/2,0,0)
        bpy.ops.mesh.primitive_torus_add(major_radius=3.6,minor_radius=.24,major_segments=128,minor_segments=24,location=(sx,-2.6,4.7),rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(brass);bpy.ops.object.shade_smooth()
    for sx,h in((-4.7,.7),(4.7,1.5)):
        bpy.ops.mesh.primitive_cylinder_add(radius=.75,depth=h,vertices=64,location=(sx,0,9.4+h/2));o=bpy.context.object;k=o.modifiers.new('b','BEVEL');k.width=.12;k.segments=3;o.data.materials.append(brass)
    cam((-7,-34,13),(.2,0,5.0),62,3.4,(0,-2.6,5))
def stone(x,y,b,z=0,r=1.09):
    m=mat('st'+str(b),Base_Color=(.012,.012,.014) if b else (.80,.79,.74),Roughness=.34 if b else .22,Coat_Weight=.15 if b else .5)[0]
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=96,ring_count=48,location=(x,y,z+r*.42));o=bpy.context.object;o.scale=(1,1,.42);o.data.materials.append(m);bpy.ops.object.shade_smooth()
if name=='kaya': # 바둑판 나무를 위에서
    ground('kaya');world('interior',.9,60);light(-26,20,60,60,60000);cam((0,0,60),(0,.01,0),90,16)
if name in('stone0','stone1'): # 바둑돌 한 알 (배경 투명)
    stone(0,0,name=='stone0');world('interior',.6,80);light(-14,12,26,10,22000);S.render.film_transparent=True;cam((0,-.6,30),(0,0,.4),200,16)
if name=='omok':
    ground('kaya');world('interior',.45,30);light(-32,24,30,14,56000);D=2.3
    for i in range(-9,10):
        for w,d,x,y in((.07,D*18,i*D,0),(D*18,.07,0,i*D)):
            bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,.004));o=bpy.context.object;o.scale=(w,d,1);o.data.materials.append(blk)
    for x,y,b in((-2,-1,1),(-1,0,1),(0,1,1),(1,2,1),(-3,-2,0),(0,0,0),(1,0,0),(0,-1,0),(1,1,1),(-1,1,0),(2,0,1),(2,3,0),(-1,3,1),(3,1,0)):stone(x*D+random.uniform(-.09,.09),y*D+random.uniform(-.09,.09),b)
    cam((-7,-22,14),(.2,1.0,0),56,2.2,(-1.5,-1.2,.5))
if name=='cards': # 원카드 한창: 버린 카드 더미와 뽑을 더미
    ground('oak');world('interior',.45,40);light(-32,24,32,16,60000);light(26,-10,28,24,8000,(.8,.88,1))
    for k in range(14):card('back',6.6+random.uniform(-.12,.12),1.6+random.uniform(-.1,.1),-7+random.uniform(-1.5,1.5),k*.05)
    for t,x,y,r in(('10S',-4.6,2.8,34),('QC',-1.0,3.2,-28),('KH',-4.4,-.2,-14),('AS',-1.2,-.2,20),('7D',-2.6,.8,-5)):card(t,x,y,r,(['10S','QC','KH','AS','7D'].index(t))*.06)
    cam((-1,-22,21),(1.0,.7,0),54,2.4,(-2.6,-1,.2))
if name=='wheel': # 종이로 만든 돌림판과 압정
    ground('oak');world('interior',.5,30);light(-32,24,32,16,60000);e=mat('pe',Base_Color=(.85,.84,.80),Roughness=.8)[0]
    slab(17,17,.06,8.49,tex('wheel',.85,0,.04),e,0,0,.05,13)
    pin=mat('pin',Base_Color=(.55,.012,.02),Roughness=.18,Coat_Weight=.8)[0]
    for r1,r2,h,z in((.95,.75,.35,.1),(.45,.45,1.1,.45),(.85,1.0,.45,1.45)):
        bpy.ops.mesh.primitive_cone_add(radius1=r1,radius2=r2,depth=h,vertices=64,location=(0,0,z+h/2));o=bpy.context.object;k=o.modifiers.new('b','BEVEL');k.width=.09;k.segments=4;o.data.materials.append(pin);bpy.ops.object.shade_smooth()
    me=bpy.data.meshes.new('ar');me.from_pydata([(-1.1,11.4,.12),(1.1,11.4,.12),(0,8.0,.12)],[],[(0,2,1)]);o=bpy.data.objects.new('ar',me);C.objects.link(o);me.materials.append(pin)
    cam((-3,-21,20.5),(.3,.5,0),46,2.8,(0,-1.5,0))
if name=='draw': # 스케치북에 그린 고양이와 색연필 네 자루
    ground('oak');world('interior',.5,30);light(-32,24,32,16,60000);e=mat('pe',Base_Color=(.85,.84,.80),Roughness=.8)[0]
    for k in range(6):slab(20,15,.03,.15,tex('sketch',.85,0,.05) if k==5 else e,e,-1.6+random.uniform(-.04,.04),1.0,k*.035,7)
    wd=mat('wd',Base_Color=(.62,.40,.20),Roughness=.6)[0];end=mat('en',Base_Color=(.75,.70,.60),Roughness=.7)[0]
    def rod(o,d,r1,r2,h,z0,m,v):
        c=o+d*(z0+h/2);bpy.ops.mesh.primitive_cone_add(radius1=r1,radius2=r2,depth=h,vertices=v,location=c,rotation=d.to_track_quat('Z','Y').to_euler());bpy.context.object.data.materials.append(m)
    for x,y,a,c,L in((5.2,-6.2,28,(.55,.015,.02),13),(8.6,-3.6,62,(.02,.09,.38),14),(-9.4,-5.9,170,(.72,.36,.015),12),(10.6,-5.0,80,(.02,.20,.07),11)):
        m=mat('pc',Base_Color=c,Roughness=.24,Coat_Weight=.5)[0];d=Vector((math.cos(math.radians(a)),math.sin(math.radians(a)),0));o=Vector((x,y,.46 if y<-5.5 or x>8 else .66))-d*L*.35
        rod(o,d,.5,.5,L,0,m,6);rod(o,-d,.5,.13,1.5,0,wd,24);rod(o,-d,.13,.02,.5,1.5,m,16)
    cam((-1,-22,20),(-.2,-.2,0),48,2.8,(-1.2,-1.5,.2))
S.render.engine='CYCLES';y=S.cycles;y.samples=SM;y.use_denoising=True;y.max_bounces=6;y.use_adaptive_sampling=True;y.adaptive_threshold=.03
S.render.threads_mode='FIXED';S.render.threads=TH;S.render.resolution_x=W;S.render.resolution_y=H;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.render.image_settings.file_format='PNG';S.render.filepath=f'{B}/r/{name}.png';bpy.ops.render.render(write_still=True)
