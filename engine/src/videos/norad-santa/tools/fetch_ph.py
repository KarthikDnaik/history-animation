# Poly Haven (CC0) downloads used by norad-santa: python3 fetch_ph.py ; then assets.mjs
import json,urllib.request,os,concurrent.futures as cf
O='/home/claude/ph/'
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
M="ArmChair_01 Sofa_01 hanging_industrial_lamp industrial_wall_lamp mantel_clock_01 metal_office_desk vintage_spacecraft_instrument vintage_radio_transceiver metal_stool_02 stationery_supplies clipboard ornate_mirror_01 painted_wooden_chair_01 modular_industrial_pipes_01 industrial_pipe_lamp side_table_01".split()
T="metal_plate rusty_metal_02 painted_concrete concrete_floor_worn_001 grey_plaster blue_metal_plate fabric_pattern_07 patterned_wallpaper laminate_floor_02 green_metal_rust box_profile_metal_sheet asphalt_snow snow_03 snow_field_aerial rock_face_03".split()
jobs=[]
def model(n):
    f=json.loads(get(f'https://api.polyhaven.com/files/{n}'))['gltf']; r='1k' if '1k' in f else sorted(f)[0]; g=f[r]['gltf']; d=O+n+'/'; os.makedirs(d,exist_ok=True); open(d+n+'.gltf','wb').write(get(g['url']))
    for p,x in g['include'].items(): os.makedirs(os.path.dirname(d+p) or d,exist_ok=True); open(d+p,'wb').write(get(x['url']))
    return n
def tex(n):
    f=json.loads(get(f'https://api.polyhaven.com/files/{n}')); out=[]
    for k,names in (('d',('Diffuse','diff','Color','col_1','coll1')),('n',('nor_gl',)),('r',('Rough','rough'))):
        for q in names:
            if q in f: open(O+f'tex/{n}_{k}.jpg','wb').write(get(f[q]['1k']['jpg']['url'])); out.append(k); break
    return n+':'+''.join(out)
def safe(fn,n):
    try: return fn(n)
    except Exception as e: return f'FAIL {n} {e}'
with cf.ThreadPoolExecutor(8) as p:
    for r in list(p.map(lambda n:safe(model,n),M))+list(p.map(lambda n:safe(tex,n),T)): print(r,end=' ')
