# 자세 잡기 도구: 팔은 두 마디로 계산, 손은 방향과 손바닥 쪽을 정하고 손가락을 말아요
import bpy,math
from mathutils import Vector,Matrix
class Pose:
    def __init__(s,rig):s.r=rig;s.P=rig.pose.bones
    def up(s):bpy.context.view_layer.update()
    def h(s,n):s.up();return s.r.matrix_world@s.P[n].head
    def rot(s,n,R):
        s.up();M=s.r.matrix_world@s.P[n].matrix;h=M.to_translation();s.P[n].matrix=s.r.matrix_world.inverted()@(Matrix.Translation(h)@R.to_4x4()@Matrix.Translation(-h)@M);s.up()
    def turn(s,n,ax,deg):s.rot(n,Matrix.Rotation(math.radians(deg),3,Vector(ax)))
    def swing(s,n,a,b):s.rot(n,(Vector(a).normalized()).rotation_difference(Vector(b).normalized()).to_matrix())
    def arm(s,c,to,elbow):
        S,E,W=(s.h(f'{b}.{c}') for b in('upperarm01','lowerarm01','wrist'));a=(E-S).length;b=(W-E).length;to=Vector(to);d=to-S;D=min(d.length,(a+b)*.995);u=d.normalized()
        x=(a*a-b*b+D*D)/(2*D);y=math.sqrt(max(0,a*a-x*x));v=Vector(elbow);v=(v-u*v.dot(u)).normalized();e=S+u*x+v*y
        s.swing(f'upperarm01.{c}',E-S,e-S);s.swing(f'lowerarm01.{c}',s.h(f'wrist.{c}')-s.h(f'lowerarm01.{c}'),S+u*D-s.h(f'lowerarm01.{c}'))
    def frame(s,c):
        w,i,p,m=(s.h(f'{b}.{c}') for b in('wrist','finger2-1','finger5-1','finger3-1'));y=(m-w).normalized();n=(i-w).cross(p-w).normalized();n=-n if c=='R' else n;z=(n-y*n.dot(y)).normalized();return Matrix((y,z,y.cross(z))).transposed()
    def hand(s,c,d,palm):
        d=Vector(d).normalized();z=Vector(palm);z=(z-d*z.dot(d)).normalized();F=s.frame(c);s.rot(f'wrist.{c}',Matrix((d,z,d.cross(z))).transposed()@F.transposed())
    def curl(s,c,k=(60,75,45),thumb=(10,25,25),sg=1,only=(2,3,4,5)):
        F=s.frame(c);ax=F.col[2]
        for f in only:
            for j,a in enumerate(k):s.turn(f'finger{f}-{j+1}.{c}',ax,sg*a)
        if not thumb:return
        y,z=F.col[0].copy(),F.col[1].copy();T=[f'finger1-{j}.{c}' for j in(1,2,3)];s.up();ends=[s.h(T[1]),s.h(T[2]),s.r.matrix_world@s.P[T[2]].tail];t=(ends[2]-s.h(T[0])).normalized();t=(t-y*t.dot(y)-z*t.dot(z)).normalized()
        for n,d in zip(T,(t*.45+z*.75+y*.35,-t*.05+z*.8+y*.5,-t*.55+z*.45+y*.6)):s.up();q=s.r.matrix_world@s.P[n].tail;s.swing(n,q-s.h(n),d)
