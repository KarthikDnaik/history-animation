import bpy,math,sys,time
from mathutils import Vector,Euler
E='/home/claude/history-animation/engine/public/';P=E+'winnie/'
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;C=bpy.context
def img(p,cs='sRGB'):
    i=bpy.data.images.load(p,check_existing=True);i.colorspace_settings.name=cs;return i
def pbr(n,tex,sc,val=1,rot=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];c=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=sc;mp.inputs['Rotation'].default_value[2]=rot;t.links.new(c.outputs['Object'],mp.inputs[0])
    def T(k,cs):
        x=t.nodes.new('ShaderNodeTexImage');x.image=img(P+'tex/'+tex+'_'+k+'.jpg',cs);t.links.new(mp.outputs[0],x.inputs[0]);return x.outputs[0]
    h=t.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=val;t.links.new(T('d','sRGB'),h.inputs['Color']);t.links.new(h.outputs[0],b.inputs['Base Color']);t.links.new(T('r','Non-Color'),b.inputs['Roughness']);nm=t.nodes.new('ShaderNodeNormalMap');t.links.new(T('n','Non-Color'),nm.inputs[1]);t.links.new(nm.outputs[0],b.inputs['Normal']);return m
def box(m):
    for n in m.node_tree.nodes:
        if n.type=='TEX_IMAGE':n.projection='BOX';n.projection_blend=.1
    return m
def imp(p):
    a=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=p);o=[x for x in bpy.data.objects if x not in a]
    for x in list(o):
        if x.name.startswith('Icosphere'):o.remove(x);bpy.data.objects.remove(x)
    e=bpy.data.objects.new('root',None);s.collection.objects.link(e)
    for x in o:
        if x.parent is None:x.parent=e
    return e,o
# platform
bpy.ops.mesh.primitive_plane_add(size=40);C.object.data.materials.append(pbr('deck','weathered_planks',(.8,.8,.8),.62,0))
# bear cub
be,bo=imp(E+'cast/bear.glb');arm=[o for o in bo if o.type=='ARMATURE'][0]
ad=arm.animation_data or arm.animation_data_create()
for t in list(ad.nla_tracks):ad.nla_tracks.remove(t)
print([a.name for a in bpy.data.actions]);act=bpy.data.actions.get('Walk') or [a for a in bpy.data.actions if 'Walk' in a.name][0];ad.action=act
try:
    if ad.action_slot is None:ad.action_slot=act.slots[0]
except Exception as e:print('slot',e)
s.frame_set(int(act.frame_range[0])+int(sys.argv[5]) if len(sys.argv)>5 else 6);be.scale=(.36,)*3
C.view_layer.update();dg=C.evaluated_depsgraph_get()
body=[o for o in bo if o.type=='MESH' and len(o.data.vertices)>1000]
def bb():
    dg.update();p=[]
    for o in body:
        e=o.evaluated_get(dg);p+=[e.matrix_world@v.co for v in e.data.vertices]
    return [min(q[i] for q in p) for i in range(3)],[max(q[i] for q in p) for i in range(3)]
mn,mx=bb();print('BEAR',mn,mx,act.frame_range[:])
be.location=(-(mn[0]+mx[0])/2,-(mn[1]+mx[1])/2,-mn[2])
# freeze to real meshes, then grow hair
C.view_layer.update();dg.update();fur=[]
for o in body:
    e=o.evaluated_get(dg);me=bpy.data.meshes.new_from_object(e);n=bpy.data.objects.new('B'+o.name,me);s.collection.objects.link(n);n.matrix_world=o.matrix_world.copy();fur.append(n);o.hide_render=True
hm=bpy.data.materials.new('hair');hm.use_nodes=True;t=hm.node_tree;t.nodes.clear();out=t.nodes.new('ShaderNodeOutputMaterial');hb=t.nodes.new('ShaderNodeBsdfHairPrincipled');hb.parametrization='COLOR';t.links.new(hb.outputs[0],out.inputs[0]);hb.inputs['Roughness'].default_value=.32;hb.inputs['Radial Roughness'].default_value=.4;hb.inputs['Random Roughness'].default_value=.3;[setattr(i,'default_value',.4) for i in hb.inputs if i.name in('Random Color','Random')]
hb.inputs['Color'].default_value=(.04,.022,.013,1)
def tint(tex):
    m=hm.copy();q=m.node_tree;x=q.nodes.new('ShaderNodeTexImage');x.image=img(P+'tex/'+tex);u=q.nodes.new('ShaderNodeUVMap');q.links.new(u.outputs[0],x.inputs[0]);g=q.nodes.new('ShaderNodeHueSaturation');g.inputs['Value'].default_value=1.0;g.inputs['Saturation'].default_value=1.1;q.links.new(x.outputs[0],g.inputs['Color']);h=[n for n in q.nodes if n.type=='BSDF_HAIR_PRINCIPLED'][0];q.links.new(g.outputs[0],h.inputs['Color']);return m
for n in fur:
    head=len(n.data.vertices)<2000;
    for mm in n.data.materials:
        nt=mm.node_tree;bb_=nt.nodes['Principled BSDF'];lk=bb_.inputs['Base Color'].links
        if lk and not mm.get('dk'):
            mm['dk']=1;src=lk[0].from_socket;hh=nt.nodes.new('ShaderNodeHueSaturation');hh.inputs['Value'].default_value=.22 if not head else .17;hh.inputs['Saturation'].default_value=.8;nt.links.new(src,hh.inputs['Color']);nt.links.new(hh.outputs[0],bb_.inputs['Base Color'])
    n.data.materials.append(hm)
    # hair length mask: short on muzzle and paws
    vg=n.vertex_groups.new(name='len');W=n.matrix_world;zs=[(W@v.co) for v in n.data.vertices];y0=min(z.y for z in zs) if head else 0;ln=max(z.y for z in zs)-y0 if head else 1
    for v,z in zip(n.data.vertices,zs):
        w=max(.06,min(1,((z.y-y0)/ln-.12)/.55)) if head else max(.12,min(1,(z.z-.015)/.13))
        vg.add([v.index],w,'REPLACE')
    C.view_layer.objects.active=n;m=n.modifiers.new('h','PARTICLE_SYSTEM');ps=n.particle_systems[0];st=ps.settings;st.type='HAIR';st.count=12000 if head else 22000;st.hair_length=(.012 if head else .024);st.hair_step=4;st.child_type='INTERPOLATED';st.rendered_child_count=30;st.child_length=1;st.clump_factor=.35;st.roughness_1=.002;st.roughness_endpoint=.004;st.roughness_2=.003;st.root_radius=.9;st.tip_radius=.05;st.radius_scale=.0004;st.use_advanced_hair=True;st.tangent_factor=0;st.effector_weights.gravity=0;st.material=len(n.data.materials);ps.vertex_group_length='len';st.normal_factor=.0;st.object_align_factor=(0,.004,-.008) 
    st.normal_factor=.006
if hasattr(s,'cycles_curves'):s.cycles_curves.shape='RIBBONS'
# officer
he,ho=imp(P+'harry.glb');ha=[o for o in ho if o.type=='ARMATURE'];C.view_layer.update()
if ha:
    a=ha[0]
    if a.animation_data:a.animation_data_clear()
    names=[b.name for b in a.pose.bones];print([n for n in names if 'Arm' in n or 'Hand' in n][:8])
    for sd,sg in(('L',1),('R',-1)):
        for n in names:
            if n.replace('_',' ').endswith(sd+' UpperArm'):
                b=a.pose.bones[n];M=b.matrix.copy();from mathutils import Matrix
                h=M.translation.copy();ch=a.pose.bones[n.replace('UpperArm','Forearm')];ax=(ch.head-b.head).normalized();tgt=Vector((ax.x*.22,ax.y*.22,ax.z)) ;wd=a.matrix_world.to_3x3();d=(wd@ax).normalized();T=Vector((d.x*.16,-.10 if sd=='L' else -.35,-1)).normalized();q=d.rotation_difference(T);R=(wd.inverted()@q.to_matrix()@wd).to_4x4();b.matrix=Matrix.Translation(h)@R@Matrix.Translation(-h)@M
C.view_layer.update();dg.update();pp=[]
for o in ho:
    if o.type=='MESH':
        e=o.evaluated_get(dg);pp+=[e.matrix_world@v.co for v in e.data.vertices]
a0=[min(p[i] for p in pp) for i in range(3)];a1=[max(p[i] for p in pp) for i in range(3)];print('HARRY',a0,a1)
he.location=(-.12-(a0[0]+a1[0])/2,1.0-(a0[1]+a1[1])/2,-a0[2])
for m in bpy.data.materials:
    if m.use_nodes and any(m.name in [k.name for k in o.data.materials if k] for o in ho if o.type=='MESH'):
        b=m.node_tree.nodes.get('Principled BSDF')
        if b:b.inputs['Roughness'].default_value=.8;b.inputs['Sheen Weight'].default_value=.35;b.inputs['Subsurface Weight'].default_value=0
# station wall
bpy.ops.mesh.primitive_cube_add(size=1,location=(-3.4,11.2,1.6));w=C.object;w.scale=(.2,12,3.4);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);w.data.materials.append(box(pbr('wall','weathered_plank_siding',(.6,.6,.6),.7)))

def glb(n,x,y,h,rz=0):
    e,o=imp(P+'props/'+n+'.glb');C.view_layer.update();pt=[k.matrix_world@Vector(c) for k in o if k.type=='MESH' for c in k.bound_box];a=[min(p[i] for p in pt) for i in range(3)];b=[max(p[i] for p in pt) for i in range(3)];k=h/(b[2]-a[2]);q=bpy.data.objects.new('p',None);s.collection.objects.link(q);e.parent=q;e.location=(-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]);q.scale=(k,)*3;q.location=(x,y,0);q.rotation_euler.z=rz
glb('wine_barrel_01',-1.25,2.6,.9);glb('wooden_crate_01',-1.5,3.7,.6,.4);glb('wooden_crate_01',1.25,3.1,.55,.2);glb('vintage_suitcase',1.2,2.5,.42,.5);glb('painted_wooden_bench',-2.0,5.2,.9,1.57);glb('street_lamp_01',1.75,5.5,3.6)
for x,y in((1.6,9),(2.6,11),(3.6,10)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x*1.6,y,1.7));k=C.object;k.scale=(3,3,3);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);k.data.materials.append(box(pbr('car','weathered_plank_siding',(.7,.7,.7),.5)))
# leash and collar
lm=bpy.data.materials.new('leather');lm.use_nodes=True;lb=lm.node_tree.nodes['Principled BSDF'];lb.inputs['Base Color'].default_value=(.16,.05,.02,1);lb.inputs['Roughness'].default_value=.45
C.view_layer.update();hd=[a.matrix_world@b.head for b in a.pose.bones if b.name.replace('_',' ').endswith('R Hand')][0];cu=bpy.data.curves.new('l','CURVE');cu.dimensions='3D';cu.bevel_depth=.006;sp=cu.splines.new('BEZIER');sp.bezier_points.add(1)
for bp,c in zip(sp.bezier_points,(hd,Vector((.0,.02,.56)))):bp.co=c;bp.handle_left_type=bp.handle_right_type='AUTO'
sp.bezier_points[0].handle_right_type='FREE';sp.bezier_points[0].handle_right=hd+Vector((0,-.2,-.35));lo=bpy.data.objects.new('l',cu);s.collection.objects.link(lo);cu.materials.append(lm)
# light
wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;q=wd.node_tree;ev=q.nodes.new('ShaderNodeTexEnvironment');ev.image=bpy.data.images.load(E+'chips/qwantani_morning_puresky.hdr');mp=q.nodes.new('ShaderNodeMapping');tc=q.nodes.new('ShaderNodeTexCoord');mp.inputs['Rotation'].default_value[2]=math.radians(float(sys.argv[4]) if len(sys.argv)>4 else 130);q.links.new(tc.outputs['Generated'],mp.inputs[0]);q.links.new(mp.outputs[0],ev.inputs[0]);bg=q.nodes['Background'];q.links.new(ev.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.5
su=bpy.data.lights.new('sun','SUN');su.energy=9;su.angle=.012;su.color=(1,.66,.36);so=bpy.data.objects.new('sun',su);s.collection.objects.link(so);so.rotation_euler=Vector((.72,-.50,-.42)).to_track_quat('-Z','Y').to_euler()
bpy.ops.mesh.primitive_cube_add(size=1,location=(0,9,2.5));hz=C.object;hz.scale=(24,14,5);hm2=bpy.data.materials.new('haze');hm2.use_nodes=True;ht=hm2.node_tree;ht.nodes.clear();ho2=ht.nodes.new('ShaderNodeOutputMaterial');vs=ht.nodes.new('ShaderNodeVolumeScatter');vs.inputs['Density'].default_value=.035;vs.inputs['Anisotropy'].default_value=.55;vs.inputs['Color'].default_value=(1,.86,.7,1);ht.links.new(vs.outputs[0],ho2.inputs['Volume']);hz.data.materials.append(hm2)
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);s.collection.objects.link(co);s.camera=co;cd.sensor_fit='VERTICAL';cd.sensor_height=36;cd.lens=38;co.location=(.30,-1.85,.30);co.rotation_euler=(Vector((-.02,0,.60))-co.location).to_track_quat('-Z','Y').to_euler();cd.dof.use_dof=True;cd.dof.focus_distance=1.68;cd.dof.aperture_fstop=1.6
rl=bpy.data.lights.new('rim','AREA');rl.energy=16;rl.size=1.5;rl.color=(.75,.85,1);ro=bpy.data.objects.new('rim',rl);s.collection.objects.link(ro);ro.location=(1.4,-2.2,1.3);ro.rotation_euler=(Vector((0,0,.4))-ro.location).to_track_quat('-Z','Y').to_euler();s.render.engine='CYCLES';s.cycles.samples=int(sys.argv[1]);s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.04;s.cycles.use_denoising=True;s.cycles.max_bounces=6
s.render.resolution_x,s.render.resolution_y,s.render.resolution_percentage=1080,1920,int(sys.argv[2]);s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.75;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95;s.render.filepath=sys.argv[3];t=time.time();bpy.ops.render.render(write_still=True);print('T',time.time()-t)
