import json,urllib.request,os,sys,concurrent.futures as cf
O='/home/claude/ph/';os.makedirs(O+'tex',exist_ok=True);os.makedirs(O+'hdr',exist_ok=True)
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=90).read()
M="service_pistol CashRegister_01 vintage_telephone_wall_clock vintage_grandfather_clock_01 wall_clock hanging_industrial_lamp island_tree_01 island_tree_02 shrub_02 shrub_01 grass_medium_01 searsia_burchellii searsia_lucida modular_electricity_poles fire_hydrant wooden_crate_02 metal_trash_can hand_truck barrel_03 dead_tree_trunk dry_branches_medium_01 vintage_pocket_watch book_encyclopedia_set_01 painted_wooden_bench potted_plant_01 brass_vase_03 metal_office_desk vintage_cabinet_01 vintage_wooden_drawer_01 modular_urban_apartments_facade WoodenChair_01 vintage_flashlight vintage_oil_lamp old_tyre modular_fire_escape round_spectacles wooden_ladder_02".split()
T="brick_pavement_02 brick_pavement_03 concrete_pavement concrete_pavement_02 brick_wall_006 brick_wall_003 red_brick red_bricks_04 brick_wall_10 painted_brick yellow_brick factory_brick white_sandstone_bricks_03 granite_tile marble_01 checkered_pavement_tiles marble_mosaic_tiles dirt dirt_aerial_03 dry_ground_01 gravel_road raked_dirt plastered_wall leather_red_02 rosewood_veneer1 dark_wood wood_table_001 large_grey_tiles wood_cabinet_worn_long herringbone_parquet grass_ground sparse_grass worn_brick_wall".split()
H="qwantani_morning_puresky:1k table_mountain_1_puresky:1k kloofendal_43d_clear_puresky:1k autumn_field_puresky:1k qwantani_afternoon_puresky:1k sunflowers_puresky:1k belfast_sunset_puresky:2k qwantani_sunset_puresky:2k farm_field_puresky:1k".split()
def model(n):
    f=json.loads(get(f'https://api.polyhaven.com/files/{n}'))['gltf'];r='1k' if '1k' in f else sorted(f)[0];g=f[r]['gltf'];d=O+n+'/';os.makedirs(d,exist_ok=True);open(d+n+'.gltf','wb').write(get(g['url']))
    for p,x in g['include'].items(): os.makedirs(os.path.dirname(d+p) or d,exist_ok=True);open(d+p,'wb').write(get(x['url']))
    return n
def tex(n):
    f=json.loads(get(f'https://api.polyhaven.com/files/{n}'));out=[]
    for k,names in (('d',('Diffuse','diff','Color','col_1','coll1','col_01','col1')),('n',('nor_gl',)),('r',('Rough','rough'))):
        for q in names:
            if q in f: open(O+f'tex/{n}_{k}.jpg','wb').write(get(f[q]['1k']['jpg']['url']));out.append(k);break
    return n+':'+''.join(out)+('' if len(out)==3 else ' KEYS '+','.join(f))
def hdr(x): n,r=x.split(':');f=json.loads(get(f'https://api.polyhaven.com/files/{n}'));open(O+f'hdr/{n}.hdr','wb').write(get(f['hdri'][r]['hdr']['url']));return n
def safe(a):
    fn,n=a
    for i in range(3):
        try:return fn(n)
        except Exception as e:x=e
    return f'FAIL {n} {x}'
with cf.ThreadPoolExecutor(8) as p:
    for r in p.map(safe,[(model,m) for m in M]+[(tex,t) for t in T]+[(hdr,h) for h in H]):print(r,end=' ',flush=True)
