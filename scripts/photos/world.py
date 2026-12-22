# 물건만 나오는 장면: maple(단풍잎 섬) star(우주 함대). 모양과 색 모두 새로 만들었어요
# python world.py <이름> <나올 파일> <가로> <세로> <샘플 수> [main] [코어 수]
import bpy,bmesh,sys,math,random,os,time
from mathutils import Vector,Matrix,noise
T0=time.time();name,OUT,W,H,SM=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]);TH=int(sys.argv[7]) if len(sys.argv)>7 else 4
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=S.collection;random.seed(7)
def mt(n,c,r=.5,me=0,**k):
    x=bpy.data.materials.new(n);x.use_nodes=True;p=x.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=me
    for a,v in k.items():p.inputs[a.replace('_',' ')].default_value=(*v,1) if isinstance(v,tuple) else v
    return x
def bump(x,sc,st,d=.05,det=5):
    N,L=x.node_tree.nodes,x.node_tree.links;q=N.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=det;u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=st;u.inputs['Distance'].default_value=d;c=N.new('ShaderNodeTexCoord');L.new(c.outputs['Object'],q.inputs['Vector']);L.new(q.outputs[0],u.inputs['Height']);L.new(u.outputs[0],N['Principled BSDF'].inputs['Normal']);return x
def em(c,s):
    x=bpy.data.materials.new('e');x.use_nodes=True;N=x.node_tree.nodes;N.clear();e=N.new('ShaderNodeEmission');u=N.new('ShaderNodeOutputMaterial');x.node_tree.links.new(e.outputs[0],u.inputs[0]);e.inputs[0].default_value=(*c,1);e.inputs[1].default_value=s;return x
def put(o,m,smooth=False):
    o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=smooth
    return o
def box(c,s,m,bv=0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=rot);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bv:v=o.modifiers.new('b','BEVEL');v.width=bv;v.segments=4
    return put(o,m,bool(bv))
def ball(c,r,m,s=(1,1,1),seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=c,segments=seg,ring_count=seg//2);o=bpy.context.object;o.scale=s;return put(o,m,True)
def cyl(c,r,d,m,rot=(0,0,0),v=48,r2=None):
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=c,rotation=rot,vertices=v)
    else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=d,location=c,rotation=rot,vertices=v)
    o=bpy.context.object;put(o,m)
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    return o
def sun(d,e,c,a=3):
    l=bpy.data.lights.new('s','SUN');l.energy=e;l.color=c;l.angle=math.radians(a);o=bpy.data.objects.new('s',l);o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler();C.objects.link(o)
def cam(p,to,lens,f=None,focus=None):
    c=bpy.data.cameras.new('c');c.lens=lens;c.clip_end=5000;o=bpy.data.objects.new('c',c);C.objects.link(o);S.camera=o;o.location=p;o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    if f:c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=(Vector(focus or to)-Vector(p)).length
def bg(c,s=1):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(*c,1);w.node_tree.nodes['Background'].inputs[1].default_value=s
if name=='maple':
    bg((.16,.50,.95),1.0);sun((-.6,-.8,1),3.6,(1,.93,.80),4)
    # 단풍잎: 반쪽 윤곽을 뒤집어 붙여요
    half=[(0,1.0),(.10,.80),(.17,.71),(.29,.76),(.235,.60),(.22,.40),(.27,.385),(.44,.56),(.50,.62),(.545,.515),(.60,.505),(.80,.545),(.745,.42),(.735,.36),(.80,.31),(.545,.10),(.46,.03),(.49,-.06),(.36,-.055),(.16,-.045),(.045,-.075)]
    pts=half+[(-x,y) for x,y in half[1:][::-1]]
    cu=bpy.data.curves.new('leaf','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
    for q,(x,y) in zip(sp.points,pts):q.co=(x,y,0,1)
    sp.use_cyclic_u=True;cu.extrude=.055;cu.bevel_depth=.045;cu.bevel_resolution=6;cu.offset=-.02;lf=bpy.data.objects.new('leaf',cu);C.objects.link(lf);red=mt('red',(.86,.10,.012),.28,Coat_Weight=.6);N,L=red.node_tree.nodes,red.node_tree.links;tc=N.new('ShaderNodeTexCoord');sx=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Object'],sx.inputs[0]);rr=N.new('ShaderNodeMapRange');rr.inputs[1].default_value=-.1;rr.inputs[2].default_value=.95;L.new(sx.outputs['Y'],rr.inputs[0]);cr=N.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(1,.30,.02,1);cr.color_ramp.elements[1].color=(.74,.022,.012,1);L.new(rr.outputs[0],cr.inputs[0]);L.new(cr.outputs[0],N['Principled BSDF'].inputs['Base Color']);cu.materials.append(red)
    vein=mt('vein',(1,.42,.10),.35,Coat_Weight=.5);R=bpy.data.objects.new('R',None);C.objects.link(R);lf.parent=R
    for a,b,w in(((0,.42),(0,.84),.018),((.26,.27),(.60,.45),.016),((-.26,.27),(-.60,.45),.016),((0,-.05),(0,-.52),.036)):
        cv=bpy.data.curves.new('v','CURVE');cv.dimensions='3D';cv.bevel_depth=w;cv.bevel_resolution=6;cv.use_fill_caps=True;q=cv.splines.new('BEZIER');q.bezier_points.add(1)
        for bp,(x,y),r in zip(q.bezier_points,(a,b),(1,.35 if w<.03 else 1)):bp.co=(x,y,.098 if w<.03 else 0);bp.radius=r;bp.handle_left_type=bp.handle_right_type='VECTOR'
        o=bpy.data.objects.new('v',cv);cv.materials.append(vein if w<.03 else red);o.parent=R;C.objects.link(o)
    ink=mt('ink',(.012,.008,.008),.12,Coat_Weight=1);wh=mt('wh',(1,1,1),.3);pk=mt('pk',(1,.30,.22),.6)
    for sx in(-1,1):
        for p,r,m,q in(((sx*.17,.24,.10),.062,ink,(.86,1.25,.55)),((sx*.17+.018,.275,.133),.018,wh,(1,1,.5)),((sx*.285,.135,.098),.050,pk,(1.25,.62,.25))):o=ball(p,r,m,q,24);o.parent=R
    sm=bpy.data.curves.new('sm','CURVE');sm.dimensions='3D';sm.bevel_depth=.013;sm.bevel_resolution=5;sm.use_fill_caps=True;q=sm.splines.new('BEZIER');q.bezier_points.add(2)
    for bp,(x,y) in zip(q.bezier_points,((-.062,.165),(0,.125),(.062,.165))):bp.co=(x,y,.108);bp.handle_left_type=bp.handle_right_type='AUTO'
    o=bpy.data.objects.new('sm',sm);sm.materials.append(ink);o.parent=R;C.objects.link(o)
    R.scale=(1.75,)*3;R.location=(0,0,1.50);R.rotation_euler=(math.radians(82),math.radians(-9),math.radians(-12))
    grass=bump(mt('g',(.17,.52,.045),.7,Sheen_Weight=.4),9,.5,.05);dirt=bump(mt('d',(.36,.17,.07),.85),5,.8,.12);stone=bump(mt('st',(.42,.36,.33),.8),4,.6,.08)
    def island(x,y,z,w,d,h):
        box((x,y,z-.14),(w,d,.30),grass,.13)
        for k in range(int(w/.34)):ball((x-w/2+.2+k*.34,y-d/2+.03,z-.27),.17,grass,(1,.7,1.15),24)
        box((x,y,z-.28-h/2),(w-.16,d-.16,h),dirt,.10)
        for k in range(int(w*3)):ball((x+random.uniform(-.5,.5)*(w-.5),y-d/2+.09,z-.42-random.random()*(h-.3)),random.uniform(.05,.11),stone,(1.3,.5,.9),20)
        n=max(2,int(w/.8))
        for k in range(n):
            q=w/n;cyl((x-w/2+q*(k+.5),y,z-.28-h-.22),q*.42,.55,dirt,(math.pi,0,0),24,q*.10)
    island(0,0,.55,3.3,1.5,.62);island(-3.25,1.5,1.75,1.7,1.1,.42);island(3.2,1.7,2.65,1.7,1.1,.42);island(2.75,-.1,-.35,1.3,1.0,.4)
    wood=bump(mt('w',(.42,.22,.08),.6),6,.3,.03);gold=mt('gold',(1,.62,.10),.2,1)
    for sx in(-.13,.13):cyl((2.52+sx,1.05,1.35),.035,2.4,wood)
    for k in range(9):cyl((2.52,1.05,.35+k*.27),.028,.30,wood,(0,math.pi/2,0),16)
    for x,y,z,a in((-1.18,-.50,.80,20),(-.90,-.28,.80,-30),(1.25,-.45,.80,-15),(2.75,-.3,-.10,25),(-3.4,1.15,2.0,15),(3.3,1.4,2.9,-20)):
        for r,d,m in((.20,.055,gold),(.135,.075,gold)):o=cyl((x,y,z),r,d,m,(math.pi/2,0,math.radians(a)));v=o.modifiers.new('b','BEVEL');v.width=.012;v.segments=3;v.limit_method='ANGLE'
    fl=[mt('f',c,.5) for c in((1,.85,.88),(1,.72,.05),(1,.98,.95))]
    for k in range(16):
        x,y=random.uniform(-1.5,1.5),random.uniform(-.68,.4);z=.55
        if abs(x)<.35 and y>-.3:continue
        cyl((x,y,z+.07),.008,.16,grass,v=8);c=(x,y,z+.16);[ball((c[0]+.045*math.cos(a*math.tau/5),c[1]-.01,c[2]+.045*math.sin(a*math.tau/5)),.030,fl[k%3 and 2 or 0],(1,.5,1),12) for a in range(5)];ball((c[0],c[1]-.03,c[2]),.022,fl[1],seg=12)
    cl=mt('cl',(1,1,1),.9,Emission_Color=(.85,.93,1),Emission_Strength=.35)
    for x,y,z,s in((-6,9,3.6,1.5),(5.5,10,1.0,1.8),(-3.4,8,-.6,1.4),(1.0,12,5.3,1.3),(7.8,12,5.2,1.6),(-8.5,12,.6,1.7)):
        for k in range(8):ball((x+random.uniform(-1.3,1.3)*s,y+random.uniform(-.4,.4),z+random.uniform(-.15,.35)*s),random.uniform(.45,.85)*s,cl,(1.15,1,.85),32)
    cam((-.9,-11.2,2.5),(.05,0,1.60),66,3.6,(0,-.3,1.8))
if name=='star':
    bg((.0015,.002,.005));sun((-.80,-.10,.50),5.0,(1,.88,.74),.6);sun((.5,-.9,.25),.35,(.35,.55,1),8)
    # 별
    bm=bmesh.new()
    for k in range(900):
        d=Vector((random.uniform(-1.3,1.3),1,random.uniform(-.9,.9)))*1500;bmesh.ops.create_icosphere(bm,subdivisions=1,radius=random.choice((.5,.6,.8,1.4)),matrix=Matrix.Translation(d))
    me=bpy.data.meshes.new('st');bm.to_mesh(me);o=bpy.data.objects.new('st',me);C.objects.link(o);me.materials.append(em((.85,.92,1),6))
    # 행성: 용암이 갈라진 붉은 별 + 대기
    pm=mt('pl',(.2,.1,.05),.9);N,L=pm.node_tree.nodes,pm.node_tree.links;p=N['Principled BSDF'];co=N.new('ShaderNodeTexCoord')
    def nz(sc,det,dis):q=N.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=det;q.inputs['Distortion'].default_value=dis;L.new(co.outputs['Object'],q.inputs['Vector']);return q
    def rp(src,cs):
        r=N.new('ShaderNodeValToRGB');e=r.color_ramp.elements
        while len(e)<len(cs):e.new(.5)
        for x,(t,c) in zip(e,cs):x.position=t;x.color=(*c,1)
        L.new(src,r.inputs[0]);return r
    a=nz(.014,14,.15);L.new(rp(a.outputs[0],[(.32,(.035,.018,.016)),(.5,(.20,.075,.035)),(.68,(.46,.22,.11))]).outputs[0],p.inputs['Base Color']);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.6;u.inputs['Distance'].default_value=6;L.new(a.outputs[0],u.inputs['Height']);L.new(u.outputs[0],p.inputs['Normal'])
    ball((330,520,-390),330,pm,seg=160)
    at=bpy.data.materials.new('at');at.use_nodes=True;N=at.node_tree.nodes;L=at.node_tree.links;N.clear();u=N.new('ShaderNodeOutputMaterial');lw=N.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.22;t=N.new('ShaderNodeBsdfTransparent');e=N.new('ShaderNodeEmission');e.inputs[0].default_value=(1,.42,.16,1);e.inputs[1].default_value=1.5;mx=N.new('ShaderNodeMixShader');r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.25;r.color_ramp.elements[1].position=.78;r.color_ramp.elements.new(1).color=(0,0,0,1)
    r.color_ramp.elements[1].color=(.75,.75,.75,1);L.new(lw.outputs['Facing'],r.inputs[0]);L.new(r.outputs[0],mx.inputs[0]);L.new(t.outputs[0],mx.inputs[1]);L.new(e.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],u.inputs[0]);ball((330,520,-390),340,at,seg=160)
    hull=bump(mt('h',(.26,.29,.34),.40,.55),30,.12,.02);dark=mt('dk',(.05,.055,.065),.45,.8);trim=mt('tr',(.02,.16,.42),.35,.5);win=em((1,.62,.25),4);eng=em((.10,.42,1),7)
    # 배: 두 갈래 선체와 다리, 뒤쪽 엔진 고리. 앞은 +X
    def ship(big=True):
        P=[];n0=set(bpy.data.objects)
        for s in(-1,1):
            bm=bmesh.new();sec=[(-3.0,.42,.34),(-1.2,.50,.40),(1.0,.36,.30),(2.7,.13,.10)];rings=[]
            for x,w,h in sec:rings.append([bm.verts.new((x,s*.95+w*a,h*b)) for a,b in((1,.35),(.55,1),(-.55,1),(-1,.35),(-1,-.35),(-.55,-1),(.55,-1),(1,-.35))])
            for i in range(3):
                for k in range(8):bm.faces.new((rings[i][k],rings[i][(k+1)%8],rings[i+1][(k+1)%8],rings[i+1][k]))
            bm.faces.new(rings[0]);bm.faces.new(rings[-1][::-1]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('h');bm.to_mesh(me);o=bpy.data.objects.new('h',me);C.objects.link(o);me.materials.append(hull)
            for k in range(70 if big else 24):
                x=random.uniform(-2.8,1.6);w=.46-.05*max(0,x);sd=random.choice((0,1,2));q=(random.uniform(.08,.34),random.uniform(.05,.18),random.uniform(.03,.09))
                if sd==0:box((x,s*.95+random.uniform(-.24,.24),(.38 if x<.4 else .33)),q,random.choice((hull,hull,dark)))
                else:box((x,s*.95+(w-.02)*(1 if sd==1 else -1),random.uniform(-.12,.12)),(q[0],q[2],q[1]),random.choice((hull,dark)))
            box((-.6,s*.95+s*.02,.405),(3.0,.16,.03),trim)
            for k in range(26):
                if random.random()<.75:box((-2.6+k*.17,s*.95+s*(.505-.0028*k),.02 if k%2 else -.06),(.06,.02,.028),win)
            for zz in(-.14,.16):cyl((-3.08,s*.95,zz),.17,.30,dark,(0,math.pi/2,0));cyl((-3.24,s*.95,zz),.125,.03,eng,(0,math.pi/2,0))
            cyl((1.9,s*1.0,.30),.045,1.3,dark,(0,math.pi/2,0),16)
        box((-1.3,0,.02),(1.5,1.3,.26),hull,.05);box((-1.5,0,.34),(.9,.52,.42),hull,.06);box((-1.35,0,.62),(.42,.34,.20),dark,.04);box((-1.13,0,.63),(.02,.28,.05),win)
        for k in range(24):box((-1.3+random.uniform(-.65,.65),random.uniform(-.5,.5),.17),(random.uniform(.06,.2),random.uniform(.06,.2),.05),random.choice((hull,dark)))
        cyl((-1.75,0,.95),.018,.75,dark,v=8);cyl((-1.75,.12,.85),.012,.5,dark,v=8)
        g=bpy.data.objects.new('ship',None);C.objects.link(g)
        for o in set(bpy.data.objects)-n0-{g}:o.parent=g
        return g
    def copy(g,loc,rot,s):
        e=bpy.data.objects.new('c',None);C.objects.link(e)
        for o in g.children:c=o.copy();c.parent=e;C.objects.link(c)
        e.location=loc;e.rotation_euler=rot;e.scale=(s,)*3;return e
    a=ship();rot=(math.radians(8),math.radians(-7),math.radians(22));a.location=(-.3,0,.35);a.rotation_euler=rot
    for l,s in(((3.5,9.5,3.6),1),((13,3.5,1.0),1),((16,16,6.4),1),((9,26,8.5),1),((32,14,2.8),1)):copy(a,l,rot,s)
    # 서로 쏘는 빛줄기
    for p0,d,c,l in(((3.6,-1.6,1.1),(1,.30,.12),(.06,.35,1),3.0),((9,6,3.0),(1,.32,.12),(.06,.35,1),3),((5.5,14,2.0),(-1,-.42,-.05),(1,.10,.02),4),((-5,22,8.2),(1,.32,.10),(.06,.35,1),5),((13,24,6.2),(-1,-.4,-.04),(1,.10,.02),6)):
        d=Vector(d).normalized();o=cyl(Vector(p0)+d*l/2,.035,l,em(c,7),d.to_track_quat('Z','Y').to_euler(),12)
    rock=bump(mt('rk',(.12,.105,.10),.95),2.2,1,.25,8)
    for k in range(26):
        x,y,z=random.uniform(-9,9),random.uniform(-2,20),random.uniform(-4.4,-1.9);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=random.uniform(.12,.6),location=(x,y,z));o=bpy.context.object;sd=Vector((k*3.1,k,0))
        for v in o.data.vertices:v.co*=1+.55*noise.noise(v.co*2.2/max(.2,v.co.length)+sd)
        put(o,rock,True)
    cam((-7.6,-9.6,2.3),(.35,1.2,1.05),50,None)
S.render.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03;S.cycles.max_bounces=6;S.render.threads_mode='FIXED';S.render.threads=TH;S.render.resolution_x=W;S.render.resolution_y=H;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.render.filepath=os.path.abspath(OUT)
bpy.ops.render.render(write_still=True);print('done',round(time.time()-T0,1))
