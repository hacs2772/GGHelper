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
    if kind in('oak','walnut'):
        q=noise(1.2,(.05,1.3,1),12,.68);f=noise(9,(.03,2.2,1),6,.7)
        cs=[(.3,(.20,.095,.04)),(.5,(.36,.19,.085)),(.7,(.50,.29,.14))] if kind=='oak' else [(.3,(.030,.013,.007)),(.52,(.085,.038,.018)),(.72,(.15,.072,.034))]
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
if name=='mafia':
    ground('black');world('night',.05);light(-9,13,17,3,8500,(1,.66,.36));light(24,10,20,14,1800,(.4,.55,1))
    slab(6.3,8.8,.05,.3,tex('maf',.35,.3),blk,.2,-.2,.05,-8)
    for t,x,y,r in(('mback',-7.6,4.4,16),('mback',7.6,5.2,-20),('mback',.6,10.8,3),('mback',-6.5,14,-12)):slab(6.3,8.8,.05,.3,tex(t,.35,.3),blk,x,y,0,r)
    cam((3,-20,20),(0,2.6,0),58,2,(0,-1,0))
if name=='liar':
    ground('oak');world('interior',.5,60);light(-30,26,34,16,60000)
    e=mat('pe',Base_Color=(.85,.84,.80),Roughness=.8)[0]
    for t,x,y,r,z in(('n1',-5.6,.4,12,0),('n2',3.2,-.6,-7,.03),('n1',-1.2,8,-10,0),('n1',9.6,7.4,15,0)):
        o=slab(8.4,5.6,.025,.04,tex(t,.85,0,.05),e,x,y,z,r)
    cam((-1,-21,21),(.6,2.4,0),58,2.4,(0,-.5,0))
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
if name=='star':
    ground('black');world('night',.12);light(-30,26,20,14,16000,(.35,.6,1));light(32,16,24,16,9000,(1,.72,.5))
    kc=mat('kc',Base_Color=(.018,.019,.022),Roughness=.42)[0];lg,N,L,bb=mat('lg',Base_Color=(.9,.95,1),Emission_Color=(.55,.8,1),Emission_Strength=.5);pl=slab(40,15,1,.6,blk,blk,0,.2,0)
    f=bpy.data.fonts.load(bpy.utils.system_resource('DATAFILES')+'/fonts/'+[x for x in os.listdir(bpy.utils.system_resource('DATAFILES')+'/fonts') if 'Inter' in x or 'DejaVuSans' in x][0])
    for j,row in enumerate(['1234567890','QWERTYUIOP','ASDFGHJKL;','ZXCVBNM,./']):
        for i,ch in enumerate(row):
            x=-9+i*1.9+[0,.9,1.4,2.3][j]-1;y=3.6-j*1.9
            bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(1.75,1.75,.8);o.location=(x,y,1.75)
            bpy.ops.object.transform_apply(location=False,scale=True)
            for v in o.data.vertices:
                if v.co.z>0:v.co.x*=.76;v.co.y=v.co.y*.78+.06
            m=o.modifiers.new('b','BEVEL');m.width=.14;m.segments=4;o.data.materials.append(kc)
            for p in o.data.polygons:p.use_smooth=True
            c=bpy.data.curves.new('t','FONT');c.body=ch;c.size=.62;c.font=f;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.004;t=bpy.data.objects.new('t',c);C.objects.link(t);t.location=(x-.2,y+.3,2.16);c.materials.append(lg)
    slab(38,1.2,.3,.1,lg,lg,0,6.3,.9);cam((-10,-14,12),(-3.2,.4,1.6),62,3.2,(-4.8,-.6,2))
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
if name=='maple':
    ground('walnut');world('interior',.28,40);light(-30,30,34,16,64000)
    def leaf(x,y,z,s,r,curl,seed,tl=0):
        n=60;me=bpy.data.meshes.new('lf');vs=[];fs=[]
        for j in range(n+1):
            for i in range(n+1):
                u=i/n-.5;v=j/n-.5;d=math.hypot(u,v+.16)
                h=curl*(d*d*2.4)+.030*math.sin(u*17+seed)*d*2+.022*math.cos(v*15+seed*2)*d*2-.05*abs(math.sin(math.atan2(u,v+.16)*4.9))*d
                vs.append((u*s,v*s,max(.0,h+.012)*s))
        for j in range(n):
            for i in range(n):a=j*(n+1)+i;fs.append((a,a+1,a+n+2,a+n+1))
        me.from_pydata(vs,[],fs);uv=me.uv_layers.new()
        for l in me.loops:i=l.vertex_index;uv.data[l.index].uv=((i%(n+1))/n,(i//(n+1))/n)
        for p in me.polygons:p.use_smooth=True
        m,N,L,b=mat('lf',Roughness=.46);t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f'{B}/tex/leaf.png');L.new(t.outputs[0],b.inputs['Base Color']);L.new(t.outputs[1],b.inputs['Alpha']);b.inputs['Coat Weight'].default_value=.18;b.inputs['Coat Roughness'].default_value=.35
        q=N.new('ShaderNodeTexImage');q.image=bpy.data.images.load(f'{B}/tex/leafv.png');q.image.colorspace_settings.name='Non-Color';u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.5;u.inputs['Distance'].default_value=.06;L.new(q.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal'])
        me.materials.append(m);o=bpy.data.objects.new('lf',me);C.objects.link(o);o.location=(x,y,z);o.rotation_euler=(math.radians(tl),0,math.radians(r))
    gd,N,L,b=mat('gold',Base_Color=(.86,.52,.12),Metallic=1.,Roughness=.24);q=N.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=9;q.inputs['Detail'].default_value=8;u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.10;L.new(q.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal'])
    def coin(x,y,z,tx=0,ty=0):
        bpy.ops.object.empty_add();g=bpy.context.object
        def put(o):o.data.materials.append(gd);o.parent=g;[setattr(p,'use_smooth',True) for p in o.data.polygons]
        bpy.ops.mesh.primitive_cylinder_add(radius=1.5,depth=.2,vertices=128);o=bpy.context.object;m=o.modifiers.new('b','BEVEL');m.width=.04;m.segments=3;put(o)
        try:bpy.ops.object.shade_auto_smooth(angle=math.radians(35))
        except Exception:pass
        for rr,mr in((1.4,.055),(1.02,.03)):
            bpy.ops.mesh.primitive_torus_add(major_radius=rr,minor_radius=mr,major_segments=128);o=bpy.context.object;o.location.z=.1;put(o)
        bpy.ops.mesh.primitive_cylinder_add(radius=.52,depth=.12,vertices=5);o=bpy.context.object;o.location.z=.09;m=o.modifiers.new('b','BEVEL');m.width=.05;m.segments=3;o.data.materials.append(gd);o.parent=g
        g.location=(x,y,z);g.rotation_euler=(tx,ty,random.random()*6)
    random.seed(3)
    for i in range(6):coin(6.0+random.uniform(-.1,.1),4.2+random.uniform(-.1,.1),.1+i*.215)
    for i in range(3):coin(9.0+random.uniform(-.1,.1),6.4+random.uniform(-.1,.1),.1+i*.215)
    coin(5.6,.2,.1);coin(7.7,1.0,.24,.0,-.13);coin(-7.6,8.2,.1)
    leaf(-.6,.6,.03,11.5,17,.11,1.);leaf(-9.5,11,.03,9,-60,.16,3.)
    cam((-2.5,-20,22),(1.2,1.4,.2),60,2.0,(-.4,-.8,.4))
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
if name=='mouse':
    ground('black');world('night',.10);light(-26,24,22,12,17000,(.35,.72,1));light(26,14,20,12,15000,(1,.66,.32));light(4,-24,26,20,1500)
    bd,N,L,b=mat('bd',Base_Color=(.020,.021,.024),Roughness=.40);b.inputs['Coat Weight'].default_value=.12;b.inputs['Coat Roughness'].default_value=.3
    gl=mat('gl',Base_Color=(.1,.5,.6),Emission_Color=(.10,.75,1.),Emission_Strength=3.2)[0];rb=mat('rb',Base_Color=(.012,.012,.013),Roughness=.75)[0]
    nx,ny=150,240;vs=[];fs=[];LN=6.2
    def wd(y):t=(y/LN);return 3.05*(1-.16*math.exp(-((t-.12)/.30)**2))*max(0,1-abs(t)**5.2)**.42
    def hz(x,y):
        t=y/LN;w=max(wd(y),1e-4);e=min(1,abs(x)/w);p=3.75*(.62+.38*math.cos((t+.22)*1.75))*max(0,1-abs(t)**7)**.34
        z=p*max(0,1-e**3.0)**.40
        if t>-.05:z-=.13*math.exp(-(x/.055)**2)*min(1,(t+.05)*9)
        z-=.10*math.exp(-((t+.05)/.012)**2)*(1 if e<.93 else 0)
        if t>.28 and t<.72 and abs(x)<.52:z-=.42*(1-(abs(x)/.52)**6)*(1-((t-.5)/.22)**6)
        return max(0,z)+.18
    for j in range(ny+1):
        y=-LN+2*LN*j/ny;w=wd(y)
        for i in range(nx+1):
            s=-1+2*i/nx;s=math.copysign(1-(1-abs(s))**1.6,s);x=s*w;vs.append((x,y,hz(x,y)))
    for j in range(ny):
        for i in range(nx):a=j*(nx+1)+i;fs.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new('ms');me.from_pydata(vs,[],fs);[setattr(p,'use_smooth',True) for p in me.polygons];me.materials.append(bd);ms=bpy.data.objects.new('ms',me);C.objects.link(ms)
    # 옆 빛줄: 바닥 둘레
    cu=bpy.data.curves.new('r','CURVE');cu.dimensions='3D';cu.bevel_depth=.05;sp=cu.splines.new('POLY');pp=[(wd(y)*1.0,y) for y in [-LN*.985+1.97*LN*k/90 for k in range(91)]];pp+=[(-x,y) for x,y in pp[::-1]];sp.points.add(len(pp)-1)
    for q,(x,y) in zip(sp.points,pp):q.co=(x,y,.16,1)
    sp.use_cyclic_u=True;cu.materials.append(gl);ro=bpy.data.objects.new('r',cu);C.objects.link(ro)
    bpy.ops.mesh.primitive_cylinder_add(radius=.92,depth=.56,vertices=96,rotation=(0,math.pi/2,0));wh=bpy.context.object;wh.location=(0,LN*.5,3.0);wh.data.materials.append(rb);m=wh.modifiers.new('b','BEVEL');m.width=.09;m.segments=4
    for p in wh.data.polygons:p.use_smooth=True
    for k in range(30):
        a=k/30*math.tau;bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(.40,.07,.06);o.location=(0,LN*.5+.93*math.cos(a),3.0+.93*math.sin(a));o.rotation_euler=(a-math.pi/2,0,0);o.data.materials.append(rb)
    for sx in(-1,1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.80,minor_radius=.035,major_segments=80,rotation=(0,math.pi/2,0));o=bpy.context.object;o.location=(sx*.27,LN*.5,3.0);o.data.materials.append(gl)
    g=bpy.data.objects.new('g',None);C.objects.link(g)
    for o in[ms,ro]+[o for o in C.objects if o.type=='MESH' and o.name.split('.')[0] in('Cylinder','Cube','Torus')]:o.parent=g
    g.rotation_euler=(0,0,math.radians(140));g.location=(1.2,0,0)
    cam((-8,-22,15),(1.6,.2,1.2),58,2.2,(-.2,-2.4,2.4))
S.render.engine='CYCLES';y=S.cycles;y.samples=SM;y.use_denoising=True;y.max_bounces=6;y.use_adaptive_sampling=True;y.adaptive_threshold=.03
S.render.threads_mode='FIXED';S.render.threads=TH;S.render.resolution_x=W;S.render.resolution_y=H;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast';S.render.image_settings.file_format='PNG';S.render.filepath=f'{B}/r/{name}.png';bpy.ops.render.render(write_still=True)
