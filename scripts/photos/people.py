# 사람이 나오는 장면: mafia liar lol. 사람과 옷은 MakeHuman(CC0), 자세 · 총 · 빛 · 배경은 직접 만들어요
# python people.py <이름> <나올 파일> <가로> <세로> <샘플 수> [main] [코어 수]
import bpy,sys,math,os,time,addon_utils
from mathutils import Vector,Matrix
T0=time.time();name,OUT,W,H,SM=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]);VIEW=sys.argv[6] if len(sys.argv)>6 else 'main';TH=int(sys.argv[7]) if len(sys.argv)>7 else 4
addon_utils.enable('bl_ext.user_default.mpfb',default_set=True)
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
from bl_ext.user_default.mpfb.services.humanservice import HumanService as HS
from bl_ext.user_default.mpfb.services.targetservice import TargetService as TS
from bl_ext.user_default.mpfb.services.locationservice import LocationService as LS
D=LS.get_user_data()
X=LS.get_mpfb_data()
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from pose import Pose
S=bpy.context.scene;C=S.collection
def human(race='caucasian',skin='middleage_caucasian_male',units={},**k):
    global b,rig,K
    m=TS.get_default_macro_info_dict();m.update(gender=1.0,age=.5,muscle=.6,weight=.5,height=.6,proportions=.7);m.update(k);m['race']={r:float(r==race) for r in('asian','caucasian','african')}
    b=HS.create_human(macro_detail_dict=m)
    for p,v in units.items():TS.load_target(b,f'{X}/targets/{p}.target.gz',weight=v,name=p.split('/')[-1])
    rig=HS.add_builtin_rig(b,'default_no_toes');HS.set_character_skin(f'{D}/skins/{skin}/{skin}.mhmat',b,skin_type='MAKESKIN');K=Pose(rig)
def wear(p,t='Clothes'):
    n=p.split('/')[-1];return HS.add_mhclo_asset(f'{D}/{p}/{n}.mhclo',b,asset_type=t,subdiv_levels=1)
def paint(o,**k):
    for x in o.data.materials:
        q=x.node_tree;p=[n for n in q.nodes if n.type=='BSDF_PRINCIPLED'][0]
        for a,v in k.items():
            i=p.inputs[a.replace('_',' ')]
            for l in list(i.links):q.links.remove(l)
            i.default_value=(*v,1) if isinstance(v,tuple) else v
def shape(o):
    # 몸 모양 값까지 더한 점 자리
    pos=[v.co.copy() for v in o.data.vertices]
    if o.data.shape_keys:
        KB=o.data.shape_keys.key_blocks
        for kb in KB[1:]:
            if kb.value and not kb.mute:
                for i,p in enumerate(kb.data):pos[i]+=(p.co-KB[0].data[i].co)*kb.value
    return pos
def plain(o,c,r=.85):
    x=mt('cloth',c,r);N,L=x.node_tree.nodes,x.node_tree.links;q=N.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=420;q.inputs['Detail'].default_value=3;u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.35;u.inputs['Distance'].default_value=.002
    co=N.new('ShaderNodeTexCoord');L.new(co.outputs['Object'],q.inputs['Vector']);L.new(q.outputs[0],u.inputs['Height']);p=N['Principled BSDF'];L.new(u.outputs[0],p.inputs['Normal']);p.inputs['Sheen Weight'].default_value=.3
    for i in range(len(o.data.materials)):o.data.materials[i]=x
def hide(o,test):
    g=o.vertex_groups.new(name='gone');g.add([i for i,c in enumerate(shape(o)) if test(c)],1,'REPLACE');m=o.modifiers.new('gone','MASK');m.vertex_group='gone';m.invert_vertex_group=True
    while o.modifiers.find('gone')>0:
        with bpy.context.temp_override(object=o):bpy.ops.object.modifier_move_up(modifier='gone')
def mt(n,c,r,me=0):
    x=bpy.data.materials.new(n);x.use_nodes=True;p=x.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;p.inputs['Metallic'].default_value=me;return x
def light(p,to,sz,e,col):
    d=bpy.data.lights.new('l','AREA');d.size=sz;d.energy=e;d.color=col;o=bpy.data.objects.new('l',d);o.location=p;o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler();C.objects.link(o)
def glow(y,cx,cz,rad,ca,cb,st,al=1,sc=.8,sd=0):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,y,1.6),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(14,8,1);x=bpy.data.materials.new('gl');x.use_nodes=True;N=x.node_tree.nodes;L=x.node_tree.links;N.clear()
    e=N.new('ShaderNodeEmission');u=N.new('ShaderNodeOutputMaterial');gq=N.new('ShaderNodeNewGeometry');d=N.new('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=(cx,y,cz);L.new(gq.outputs['Position'],d.inputs[0])
    m1=N.new('ShaderNodeMapRange');m1.inputs[1].default_value=0;m1.inputs[2].default_value=rad;m1.inputs[3].default_value=1;m1.inputs[4].default_value=0;m1.interpolation_type='SMOOTHERSTEP';L.new(d.outputs['Value'],m1.inputs[0])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=sc;n.inputs['Detail'].default_value=7;n.inputs['Distortion'].default_value=.9;mp=N.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(sd,sd*2,0);L.new(gq.outputs['Position'],mp.inputs[0]);L.new(mp.outputs[0],n.inputs['Vector'])
    m2=N.new('ShaderNodeMapRange');m2.inputs[1].default_value=.32;m2.inputs[2].default_value=.72;m2.inputs[3].default_value=.25;m2.inputs[4].default_value=1;L.new(n.outputs[0],m2.inputs[0]);k=N.new('ShaderNodeMath');k.operation='MULTIPLY';L.new(m1.outputs[0],k.inputs[0]);L.new(m2.outputs[0],k.inputs[1])
    r=N.new('ShaderNodeMix');r.data_type='RGBA';r.inputs[6].default_value=(*cb,1);r.inputs[7].default_value=(*ca,1);L.new(k.outputs[0],r.inputs[0]);L.new(r.outputs[2],e.inputs[0]);e.inputs[1].default_value=st
    if al<1:
        t=N.new('ShaderNodeBsdfTransparent');q=N.new('ShaderNodeMixShader');z=N.new('ShaderNodeMath');z.operation='MULTIPLY';z.inputs[1].default_value=al;L.new(k.outputs[0],z.inputs[0]);L.new(z.outputs[0],q.inputs[0]);L.new(t.outputs[0],q.inputs[1]);L.new(e.outputs[0],q.inputs[2]);L.new(q.outputs[0],u.inputs[0])
    else:L.new(e.outputs[0],u.inputs[0])
    o.data.materials.append(x);o.visible_diffuse=o.visible_glossy=o.visible_shadow=False
def cam(p,to,lens,f=2.8,focus=None):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);C.objects.link(o);S.camera=o;o.location=p;o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    if f:c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=(Vector(focus or to)-Vector(p)).length
def bulb(p,r,col,st):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=p,segments=32,ring_count=16);o=bpy.context.object;x=bpy.data.materials.new('bu');x.use_nodes=True;N=x.node_tree.nodes;N.clear();e=N.new('ShaderNodeEmission');u=N.new('ShaderNodeOutputMaterial');x.node_tree.links.new(e.outputs[0],u.inputs[0]);e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=st;o.data.materials.append(x);return o
def bg(c):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(*c,1)
if name=='mafia':
    human(age=.62,muscle=.62,weight=.56,height=.62);suit=wear('clothes/toigo_male_double-breasted_suit');hat=wear('clothes/fedora_cocked');wear('eyes/high-poly','Eyes');wear('eyebrows/eyebrow001','Eyebrows')
    steel=mt('steel',(.045,.048,.055),.32,1);wood=mt('wood',(.16,.06,.022),.38)
    parts=[]
    def box(c,sz,m,r=0,bv=.004):
        bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=(0,r,0));o=bpy.context.object;o.scale=sz;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);v=o.modifiers.new('b','BEVEL');v.width=bv;v.segments=3;o.data.materials.append(m);parts.append(o);return o
    def cyl(c,r,l,m,ax='X',bv=.002):
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=l,vertices=48,location=c,rotation=(0,math.pi/2,0) if ax=='X' else (math.pi/2,0,0));o=bpy.context.object;v=o.modifiers.new('b','BEVEL');v.width=bv;v.segments=2;v.limit_method='ANGLE';o.data.materials.append(m);parts.append(o)
        for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
        return o
    # 총: 옛날 영화에 나오는 둥근 탄창 모양 소품
    box((.10,0,.045),(.30,.042,.055),steel);box((-.075,0,.05),(.06,.036,.045),steel);cyl((.36,0,.05),.0125,.24,steel);cyl((.50,0,.05),.018,.05,steel)
    for k in range(11):cyl((.262+k*.0125,0,.05),.0195,.005,steel,bv=.001)
    cyl((.135,0,-.045),.088,.058,steel,'Y',.006);cyl((.135,0,-.045),.03,.066,steel,'Y',.003)
    for k in range(8):a=k*math.tau/8;cyl((.135+.06*math.cos(a),0,-.045+.06*math.sin(a)),.011,.063,steel,'Y',.002)
    box((.0,0,-.035),(.034,.034,.115),wood,-.25,.012);box((.285,0,-.028),(.034,.034,.105),wood,-.12,.012);box((.10,0,.078),(.05,.012,.014),steel);box((.485,0,.076),(.006,.006,.018),steel,0,.001)
    G=bpy.data.objects.new('gun',None);C.objects.link(G)
    for q in parts:q.parent=G
    fw=Vector((.86,-.42,.20)).normalized();up=Vector((0,0,1));sd=up.cross(fw).normalized();up=fw.cross(sd).normalized();R=Matrix((fw,sd,up)).transposed();O=Vector((-.13,-.37,1.23));G.matrix_world=Matrix.Translation(O)@R.to_4x4();g=lambda x,y,z:O+R@Vector((x,y,z))
    K.turn('spine02',(0,0,1),10);K.turn('neck01',(0,0,1),10);K.turn('head',(1,0,0),9);K.turn('head',(0,0,1),4)
    K.arm('R',g(-.085,-.035,-.02),(-.75,.35,-.9));K.hand('R',fw-up*.25,sd);K.curl('R',(62,80,45),(5,20,20))
    K.arm('L',g(.20,.045,-.035),(.8,.1,-.9));K.hand('L',fw+up*.1,-sd);K.curl('L',(62,80,45),(5,20,20))
    if hat:
        V=hat.data.vertices;zs=[v.co.z for v in V];lo=min(zs);cx=sum(v.co.x for v in V)/len(V);cy=(min(v.co.y for v in V)+max(v.co.y for v in V))/2;hh=max(zs)-lo;rm=max(math.hypot(v.co.x-cx,v.co.y-cy) for v in V)
        def big(co):
            r=math.hypot(co.x-cx,co.y-cy)/rm;low=max(0,1-(co.z-lo)/(hh*.35));k=1.10+.20*low*max(0,(r-.6)/.4);return Vector((cx+(co.x-cx)*k,cy+(co.y-cy)*k-.004,lo+(co.z-lo)*1.08-.030))
        if hat.data.shape_keys:
            for kb in hat.data.shape_keys.key_blocks:
                for p in kb.data:p.co=big(p.co)
        else:
            for v in V:v.co=big(v.co)
        for x in hat.data.materials:
            q=x.node_tree;p=[n for n in q.nodes if n.type=='BSDF_PRINCIPLED'][0];
            for l in list(p.inputs['Base Color'].links):q.links.remove(l)
            p.inputs['Base Color'].default_value=(.020,.017,.016,1);p.inputs['Roughness'].default_value=.85;p.inputs['Sheen Weight'].default_value=.4

    lo=min(v.co.z for v in V);hide(b,lambda c:c.z>lo+.020 and math.hypot(c.x-cx,c.y-cy)<.2)
    band=mt('band',(.004,.004,.005),.45);hat.data.materials.append(band);hz=max(v.co.z for v in V)-lo
    for f in hat.data.polygons:
        if .20*hz<f.center.z-lo<.44*hz and math.hypot(f.center.x-cx,f.center.y-cy)<rm*.80:f.material_index=len(hat.data.materials)-1
    for x in suit.data.materials:
        q=x.node_tree;p=[n for n in q.nodes if n.type=='BSDF_PRINCIPLED'][0];i=p.inputs['Base Color']
        if i.links:
            o=i.links[0].from_socket;h=q.nodes.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=.35;h.inputs['Value'].default_value=.8;q.links.new(o,h.inputs['Color']);q.links.new(h.outputs[0],i)
    bg((.012,.016,.024));glow(6,1.35,2.1,3.6,(1,.50,.18),(.005,.009,.017),.8);glow(-.75,-.7,.75,.9,(.55,.42,.32),(.55,.42,.32),.5,.35,2.2,3)
    dk=mt('dk',(.012,.013,.016),.8)
    for x,z,q in((-3.2,3.4,2.6),(3.7,4.2,1.9)):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,4.6,z/2));o=bpy.context.object;o.scale=(q,1,z);o.data.materials.append(dk)
    bulb((1.30,4.4,2.30),.10,(1,.62,.28),26);bpy.ops.mesh.primitive_cylinder_add(radius=.035,depth=2.3,location=(1.30,4.42,1.15));bpy.context.object.data.materials.append(dk)
    light((1.3,1.9,2.3),(0,0,1.45),.5,150,(1,.58,.28));light((-1.5,1.3,2.0),(0,0,1.45),.6,70,(.42,.58,1));light((-.9,-2.0,2.5),(0,-.2,1.35),.5,36,(1,.80,.62));light((.9,-1.6,.9),(0,-.3,1.3),.8,6,(.55,.65,1));light((-.2,-1.9,.55),(0,-.4,1.2),.35,9,(1,.75,.5))
    p,t,l=dict(main=((.55,-2.35,1.36),(-.05,-.12,1.465),57),face=((.35,-1.4,1.62),(.0,-.1,1.70),80))[VIEW];cam(p,t,l,2.2,(0,-.2,1.5))
if name=='liar':
    E='expression/units/asian/'
    human('asian','young_asian_male',{E+'mouth-corner-puller':.85,E+'mouth-parling':.15,E+'eyebrows-left-up':.9,E+'eyebrows-right-inner-up':.8,E+'eyebrows-right-up':.35,E+'mouth-retraction':.25},age=.5,muscle=.45,weight=.48,height=.55)
    # 거짓말할 때마다 자라는 코: 코끝 점들을 앞으로 길게 밀어요
    V=b.data.vertices;bpy.context.view_layer.update();ev=b.evaluated_get(bpy.context.evaluated_depsgraph_get())
    KB=b.data.shape_keys.key_blocks;pos=shape(b)
    body=b.vertex_groups['body'].index if 'body' in b.vertex_groups else None
    idx=[i for i,v in enumerate(V) if (body is None or any(g.group==body for g in v.groups)) and abs(pos[i].x)<.03 and K.h('head').z-.02<pos[i].z<K.h('head').z+.16]
    tip=min(idx,key=lambda i:pos[i].y);T=pos[tip];print('nose tip',tuple(round(q,3) for q in T),len(idx));LEN=.135;y0=T.y+.013
    for i in range(len(V)):
        p=pos[i];r=math.hypot(p.x-T.x,(p.z-T.z)*.95)
        if p.y<y0 and r<.03 and abs(p.y-T.y)<.03 and p.z>T.z-.0125:
            u=min(1,(y0-p.y)/.013);u=u*u*(3-2*u);sh=1-.30*u;d=Vector(((T.x+(p.x-T.x)*sh)-p.x,-LEN*u,(T.z+(p.z-T.z)*sh)-p.z+.020*u))
            for kb in KB:kb.data[i].co+=d
    sc=mt('scalp',(.004,.004,.004),1);sc.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=0;b.data.materials.append(sc);n=len(b.data.materials)-1
    for f in b.data.polygons:
        if all(pos[i].z>T.z+.095 and pos[i].y>T.y+.085 for i in f.vertices):f.material_index=n
    top=wear('clothes/male_casualsuit06');plain(top,(.03,.10,.085));hair=wear('hair/short01','Hair');hv=hair.data.vertices;hc=sum((v.co for v in hv),Vector())/len(hv)
    for v in hv:v.co=hc+(v.co-hc)*1.045+Vector((0,0,.004))
    paint(hair,Roughness=.85,Specular_IOR_Level=.12);wear('eyes/high-poly','Eyes');wear('eyebrows/eyebrow001','Eyebrows');wear('eyelashes/eyelashes01','Eyelashes')
    K.turn('neck01',(0,0,1),6);K.turn('head',(0,0,1),10);K.turn('head',(1,0,0),-5)
    for c in 'LR':K.turn(f'eye.{c}',(0,0,1),-30)
    bg((.30,.31,.33));light((-1.5,-1.9,2.5),(0,0,1.65),.9,60,(1,.93,.84));light((1.9,-1.0,1.9),(0,0,1.65),1.2,18,(.75,.86,1));light((.8,1.4,2.4),(0,0,1.7),.6,40,(1,.9,.75))
    x=mt('wall',(.80,.40,.045),.9);bpy.ops.mesh.primitive_plane_add(size=12,location=(1.7,1.7,1.5),rotation=(math.pi/2,0,-math.pi/4));bpy.context.object.data.materials.append(x)
    p,t,l=dict(main=((-.95,-1.5,1.60),(.012,-.14,1.535),96),side=((-1.1,-1.35,1.58),(.02,-.14,1.535),96))[VIEW];cam(p,t,l,4,(-.03,-.10,1.57))
if name=='lol':
    human(age=.5,muscle=.7,weight=.45,height=.7);rb=wear('clothes/donitz_monk_robe');hd=wear('clothes/donitz_monk_robe_hood');wear('eyes/high-poly','Eyes');wear('eyebrows/eyebrow001','Eyebrows');plain(rb,(.030,.045,.11),.8);plain(hd,(.045,.060,.14),.8)
    K.turn('head',(1,0,0),13);K.turn('spine02',(0,0,1),-8)
    O=Vector((.02,-.46,1.36))
    K.arm('L',O+Vector((.17,.05,-.10)),(.9,.2,-.7));K.hand('L',(-.25,-.75,.35),(-.75,.1,.75));K.curl('L',(12,18,12),None)
    K.arm('R',O+Vector((-.17,.05,-.10)),(-.9,.2,-.7));K.hand('R',(.25,-.75,.35),(.75,.1,.75));K.curl('R',(12,18,12),None)
    # 손 사이에 모인 푸른 수정과 빛
    cr=mt('cr',(.02,.22,.95),.08);q=cr.node_tree.nodes['Principled BSDF'];q.inputs['Emission Color'].default_value=(.02,.26,1,1);q.inputs['Emission Strength'].default_value=.42;q.inputs['Coat Weight'].default_value=1
    def gem(c,r,h,ro=(0,0,0)):
        for sg,hh in((1,h),(-1,h*.8)):bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=r,radius2=0,depth=hh,location=(0,0,sg*hh/2),rotation=(0 if sg>0 else math.pi,0,0));o=bpy.context.object;o.data.materials.append(cr);o.matrix_world=Matrix.Translation(c)@Matrix.Rotation(ro[0],4,'X')@Matrix.Rotation(ro[1],4,'Y')@o.matrix_world
    gem(O+Vector((0,0,.02)),.052,.12,(0,.12))
    import random;random.seed(4)
    for k in(0,1,2,4,5,6,8):a=k*math.tau/9+.3;r=.14+.05*random.random();gem(O+Vector((r*math.cos(a),r*.5*math.sin(a)-.02,.05+.10*math.sin(a*2+1))),.010+.008*random.random(),.035,(random.random()*3,random.random()*3))
    d=bpy.data.lights.new('p','POINT');d.energy=7;d.color=(.12,.42,1);d.shadow_soft_size=.06;o=bpy.data.objects.new('p',d);o.location=O+Vector((0,-.02,.10));C.objects.link(o)
    d=bpy.data.lights.new('p','POINT');d.energy=2.5;d.color=(.12,.42,1);d.shadow_soft_size=.1;o=bpy.data.objects.new('p',d);o.location=O+Vector((0,-.22,.0));C.objects.link(o)
    bg((.010,.014,.030));light((1.5,1.7,2.4),(0,0,1.5),.5,170,(1,.26,.12));light((-1.6,1.4,2.1),(0,0,1.5),.6,120,(.20,.50,1));light((-.8,-2.2,2.4),(0,-.1,1.5),.6,16,(.8,.88,1))
    glow(14,3.2,1.9,5.5,(.85,.16,.05),(.004,.010,.030),.75);glow(13,-4.2,1.5,5,(.05,.28,.85),(.05,.28,.85),.6,.8,.6,5)
    # 양쪽 진영 탑과 길
    st=mt('st',(.06,.065,.085),.85);N,L=st.node_tree.nodes,st.node_tree.links;n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=5;n.inputs['Detail'].default_value=8;u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=.8;u.inputs['Distance'].default_value=.06;L.new(n.outputs[0],u.inputs['Height']);L.new(u.outputs[0],N['Principled BSDF'].inputs['Normal'])
    def tower(x,y,s,c):
        for r1,r2,z0,h in((.62,.50,0,.35),(.40,.30,.35,1.35),(.46,.52,1.70,.16),(.52,.40,1.86,.10)):bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=r1*s,radius2=r2*s,depth=h*s,location=(x,y,(z0+h/2)*s-.1));bpy.context.object.data.materials.append(st)
        for k in range(4):a=k*math.pi/2+.4;bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.10*s,radius2=.015*s,depth=.62*s,location=(x+.42*s*math.cos(a),y+.42*s*math.sin(a),2.2*s-.1));bpy.context.object.data.materials.append(st)
        e=bulb((x,y,2.30*s-.1),.17*s,c,2.2);e.scale=(1,1,1.6)
        d=bpy.data.lights.new('t','POINT');d.energy=160*s;d.color=c;d.shadow_soft_size=.2;o=bpy.data.objects.new('t',d);o.location=(x,y-.75*s,2.35*s);C.objects.link(o)
    tower(1.75,5.6,1.0,(1,.10,.03));tower(-2.0,5.2,1.0,(.05,.36,1));tower(3.4,10,1.1,(1,.10,.03))
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,20,0));bpy.context.object.data.materials.append(st)
    p,t,l=dict(main=((-.12,-2.55,1.42),(.02,-.1,1.55),60),face=((-.1,-1.9,1.55),(0,-.2,1.58),70))[VIEW];cam(p,t,l,2.4,(0,-.3,1.5))
S.render.engine='CYCLES';S.cycles.samples=SM;S.cycles.use_denoising=True;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03;S.render.threads_mode='FIXED';S.render.threads=TH;S.render.resolution_x=W;S.render.resolution_y=H;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.render.filepath=os.path.abspath(OUT)
bpy.ops.render.render(write_still=True);print('done',round(time.time()-T0,1))
