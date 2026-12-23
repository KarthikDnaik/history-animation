import bpy,time,os
D=os.path.dirname(os.path.abspath(__file__));L=[]
def log(*a):
    t=' '.join(map(str,a));L.append(t);print(t);open(os.path.join(D,'speedtest.txt'),'w').write('\n'.join(L))
s=bpy.context.scene;log('Blender',bpy.app.version_string)
p=bpy.context.preferences.addons['cycles'].preferences;got=None
for k in('OPTIX','CUDA'):
    try:
        p.compute_device_type=k;p.get_devices()
        ds=[d for d in p.devices if d.type==k]
        if ds:
            for d in p.devices:d.use=d.type==k
            got=k;log('card',k,[d.name for d in ds]);break
    except Exception as e:log(k,'not available',e)
s.cycles.device='GPU' if got else 'CPU'
s.render.resolution_x,s.render.resolution_y,s.render.resolution_percentage=1080,1920,100
def run(n,f):
    s.frame_set(f);s.render.filepath=os.path.join(D,f'{n}_{f:03d}.jpg');t=time.time()
    try:bpy.ops.render.render(write_still=True);log(n,'frame',f,round(time.time()-t,1),'s')
    except Exception as e:log(n,'FAILED',e)
s.render.engine='CYCLES';s.cycles.samples=64
for f in(1,30,31):run('cycles',f)
s.render.engine='BLENDER_EEVEE'
for f in(1,30,31):run('eevee',f)
log('DONE')
