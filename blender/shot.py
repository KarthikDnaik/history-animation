import bpy,math,random,sys,time
from mathutils import Vector
P='/home/claude/history-animation/engine/public/winnie/'
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;C=bpy.context
def img(p,cs='sRGB'):
    i=bpy.data.images.load(p,check_existing=True);i.colorspace_settings.name=cs;return i
def mat(n,col=None,tex=None,nor=None,rou=None,rough=.5,metal=0,scale=1,ns=1):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if col:b.inputs['Base Color'].default_value=(*col,1)
    if tex:
        uv=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(scale,scale,scale);t.links.new(uv.outputs['UV'],mp.inputs[0])
        def T(p,cs):
            x=t.nodes.new('ShaderNodeTexImage');x.image=img(p,cs);t.links.new(mp.outputs[0],x.inputs[0]);return x
        t.links.new(T(tex,'sRGB').outputs[0],b.inputs['Base Color'])
        if rou:t.links.new(T(rou,'Non-Color').outputs[0],b.inputs['Roughness'])
        if nor:
            nm=t.nodes.new('ShaderNodeNormalMap');nm.inputs[0].default_value=ns;t.links.new(T(nor,'Non-Color').outputs[0],nm.inputs[1]);t.links.new(nm.outputs[0],b.inputs['Normal'])
    return m
def bev(o,w=.002,n=3):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=n;bpy.ops.object.shade_smooth()
wood=mat('desk',tex=P+'tex/wood_floor_worn_d.jpg',nor=P+'tex/wood_floor_worn_n.jpg',rou=P+'tex/wood_floor_worn_r.jpg',scale=1.3)
nt=wood.node_tree;b=nt.nodes['Principled BSDF'];l=b.inputs['Base Color'].links[0].from_socket;hs=nt.nodes.new('ShaderNodeHueSaturation');hs.inputs['Value'].default_value=.38;hs.inputs['Saturation'].default_value=1.15;nt.links.new(l,hs.inputs['Color']);nt.links.new(hs.outputs[0],b.inputs['Base Color']);b.inputs['Coat Weight'].default_value=.35;b.inputs['Coat Roughness'].default_value=.18
bpy.ops.mesh.primitive_plane_add(size=3);C.object.data.materials.append(wood)
note=mat('note',tex='/home/claude/bl/note.png',rough=.75);edge=mat('edge',col=(.62,.63,.52),rough=.9);band=mat('band',col=(.75,.55,.28),rough=.8)
# layered paper edge
t=edge.node_tree;w=t.nodes.new('ShaderNodeTexWave');w.bands_direction='Z';w.inputs['Scale'].default_value=260;w.inputs['Distortion'].default_value=3;c=t.nodes.new('ShaderNodeTexCoord');t.links.new(c.outputs['Object'],w.inputs['Vector']);r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.2,.22,.17,1);r.color_ramp.elements[1].color=(.66,.67,.56,1);t.links.new(w.outputs['Fac'],r.inputs[0]);t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
random.seed(3);L,Wd,H=.156,.066,.013
def brick(x,y,z,rz):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+H/2),rotation=(0,0,rz));o=C.object;o.scale=(L,Wd,H);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);me=o.data;me.materials.append(edge);me.materials.append(note);uv=me.uv_layers.active.data
    for p in me.polygons:
        if abs(p.normal.z)>.9:
            p.material_index=1
            for li in p.loop_indices:
                v=me.vertices[me.loops[li].vertex_index].co;uv[li].uv=(v.x/L+.5,v.y/Wd+.5)
    bev(o,.0012,2)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+H/2),rotation=(0,0,rz));k=C.object;k.scale=(.03,Wd+.0012,H+.0012);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);k.data.materials.append(band);bev(k,.001,2)
for (x,y,n,a) in[(-.17,.20,9,.12),(-.155,.115,6,.05),(.01,.225,12,-.08),(.03,.14,4,-.2),(.19,.23,7,.1)]:
    for i in range(n): brick(x+random.uniform(-.003,.003),y+random.uniform(-.003,.003),i*H*1.01,a+random.uniform(-.05,.05))
brick(-.13,-.03,0,.9)
# paper with a slight curl
bpy.ops.mesh.primitive_grid_add(x_subdivisions=40,y_subdivisions=50,size=1,location=(.045,-.02,.0012),rotation=(0,0,-.22));o=C.object;o.scale=(.21,.285,1);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
for v in o.data.vertices:
    u,q=v.co.x/.105,v.co.y/.1425;v.co.z=.012*max(0,u*.6+q*.6-.55)**2*2+.0006*math.sin(u*5+q*3)+.0006
o.data.materials.append(mat('contract',tex='/home/claude/bl/contract.png',rough=.8));bpy.ops.object.shade_smooth()
# fountain pen
gold=mat('gold',col=(.95,.62,.22),rough=.22,metal=1);black=mat('lacquer',col=(.012,.011,.013),rough=.12);black.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=1
def cyl(r1,r2,a,bz,m,par):
    bpy.ops.mesh.primitive_cone_add(vertices=64,radius1=r1,radius2=r2,depth=bz-a,location=(0,0,(a+bz)/2));q=C.object;q.data.materials.append(m);bev(q,min(r1,r2 if r2>0 else r1)*.18,3);q.parent=par
e=bpy.data.objects.new('pen',None);s.collection.objects.link(e)
for a in[(.0058,.0062,.0,.062,black),(.0064,.0064,.062,.066,gold),(.0062,.0045,.066,.128,black),(.0047,.0038,-.012,0,black),(.0034,.0006,-.036,-.012,gold)]:cyl(*a,e)
cyl(.0012,.0012,.07,.112,gold,e);C.object.location.x=.0068
e.location=(.093,-.118,.0085);e.rotation_euler=(math.radians(88),0,math.radians(148))
# coins
random.seed(9)
for i in range(16):
    k=i if i<10 else 0;x,y=(.165,.03) if i<10 else (.135+random.uniform(-.03,.05),-.0+random.uniform(-.10,.02))
    if i>=10 and x<.15:x+=.045
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.0135,depth=.0024,location=(x+random.uniform(-.001,.001),y+random.uniform(-.001,.001),.0013+k*.00245),rotation=(0,0,random.random()*6));q=C.object;q.data.materials.append(gold);bev(q,.0005,3)
def glb(n,loc,rz,h):
    bpy.ops.import_scene.gltf(filepath=P+'props/'+n+'.glb');objs=list(C.selected_objects);bpy.context.view_layer.update();pts=[o.matrix_world@Vector(c) for o in objs if o.type=='MESH' for c in o.bound_box];mn=[min(p[i] for p in pts) for i in range(3)];mx=[max(p[i] for p in pts) for i in range(3)];k=h/(mx[2]-mn[2]);e=bpy.data.objects.new(n,None);s.collection.objects.link(e)
    for o in objs:
        if o.parent is None:o.parent=e
    e.scale=(k,)*3;e.rotation_euler.z=rz;e.location=(loc[0]-k*((mn[0]+mx[0])/2*math.cos(rz)-(mn[1]+mx[1])/2*math.sin(rz)),loc[1]-k*((mn[0]+mx[0])/2*math.sin(rz)+(mn[1]+mx[1])/2*math.cos(rz)),loc[2]-mn[2]*k)
glb('vintage_oil_lamp',(-.30,.42,0),.3,.33);glb('book_encyclopedia_set_01',(.33,.50,0),-.3,.23)
# light: hard sun through blinds, cool fill
def slat(z):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(-1.15,.55,z),rotation=(0,.45,-.55));q=C.object;q.scale=(.06,1.6,.004);q.visible_camera=False
for i in range(16):slat(.38+i*.075)
sp=bpy.data.lights.new('key','SPOT');sp.energy=420;sp.color=(1,.72,.42);sp.shadow_soft_size=.012;sp.spot_size=1.0;so=bpy.data.objects.new('key',sp);s.collection.objects.link(so);so.location=(-2.3,1.25,1.65);so.rotation_euler=(Vector((.0,.05,0))-so.location).to_track_quat('-Z','Y').to_euler()
a=bpy.data.lights.new('fill','AREA');a.energy=8;a.size=1.4;a.color=(.42,.6,1);ao=bpy.data.objects.new('fill',a);s.collection.objects.link(ao);ao.location=(1.3,-.5,1.0);ao.rotation_euler=(Vector((0,.1,0))-ao.location).to_track_quat('-Z','Y').to_euler()
wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.02,.03,.05,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.35
bpy.ops.mesh.primitive_plane_add(size=4,location=(0,1.3,1),rotation=(math.pi/2,0,0));C.object.data.materials.append(mat('wall',col=(.035,.03,.032),rough=.8))
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);s.collection.objects.link(co);s.camera=co;cd.lens=50;cd.sensor_fit='VERTICAL';cd.sensor_height=36
FR=72
for f,loc,look in[(1,(.13,-.62,.50),(.01,.04,.02)),(FR,(.06,-.50,.36),(.01,.05,.035))]:
    co.location=loc;co.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();co.keyframe_insert('location',frame=f);co.keyframe_insert('rotation_euler',frame=f);cd.dof.focus_distance=(Vector((.05,-.03,.0))-Vector(loc)).length;cd.dof.keyframe_insert('focus_distance',frame=f)
cd.dof.use_dof=True;cd.dof.aperture_fstop=4.5
s.render.engine='CYCLES';s.cycles.samples=int(sys.argv[2]);s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03;s.cycles.use_denoising=True;s.cycles.max_bounces=6;s.render.use_persistent_data=True
s.render.resolution_x,s.render.resolution_y=1080,1920;s.render.resolution_percentage=int(sys.argv[3]);s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=float(sys.argv[4]) if len(sys.argv)>4 else 0
s.frame_end=FR;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95
for f in sys.argv[1].split(','):
    s.frame_set(int(f));s.render.filepath=f'/home/claude/bl/f_{int(f):03d}.jpg';t=time.time();bpy.ops.render.render(write_still=True);print('T',f,round(time.time()-t,1))
