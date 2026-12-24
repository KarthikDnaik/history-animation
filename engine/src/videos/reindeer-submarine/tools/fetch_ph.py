# Poly Haven (CC0) downloads used by norad-santa: python3 fetch_ph.py ; then assets.mjs
import json,urllib.request,os,sys,concurrent.futures as cf
O='/home/claude/ph/'
os.makedirs(O+'tex',exist_ok=True)
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read()
M="wooden_barrels_01 wine_barrel_01 pot_enamel_01 oil_tin can_rusted russian_food_cans_01 wooden_crate_02 small_wooden_table_01 portable_searchlight metal_toolbox brass_pot_01 modular_electric_cables metal_stool_01 fir_tree_01 fir_sapling_medium wooden_stool_02 modular_pipes metal_jug rubber_boots metal_tool_chest vintage_day_bed desk_lamp_arm_01 wooden_bucket_02 overhead_crane old_military_crate worn_metal_rack wooden_bowl_02 industrial_wall_lamp".split()
T="rusty_painted_metal metal_plate_02 snow_04 snow_05 snow_01 metal_grate_rusty old_planks_02 painted_metal_shutter rusty_metal_03 rubber_tiles stained_pine grey_roof_tiles rusty_metal_sheet wooden_planks blue_metal_plate wood_table_001".split()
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

def hdr(n): f=json.loads(get(f'https://api.polyhaven.com/files/{n}')); open(O+n+'.hdr','wb').write(get(f['hdri']['1k']['hdr']['url'])); return n
for n in 'snow_field_puresky snow_field_2_puresky winter_evening snowy_field overcast_soil_puresky qwantani_dawn_puresky industrial_sunset_puresky belfast_sunset_puresky'.split(): print(safe(hdr,n),end=' ')
