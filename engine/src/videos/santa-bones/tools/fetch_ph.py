import json,urllib.request,os,sys,concurrent.futures as cf
O='/home/claude/ph/';os.makedirs(O+'tex',exist_ok=True);os.makedirs(O+'hdr',exist_ok=True)
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=90).read()
M="sledgehammer_01 wooden_hammer_01 kite_shield brass_diya_lantern brass_goblets brass_candleholders lantern_chandelier_01 wooden_candlestick jug_01 ceramic_vase_01 ceramic_vase_03 ceramic_pot wooden_table_02 wooden_stool_01 vintage_microscope round_spectacles coast_rocks_02 coast_land_rocks_03 modular_wooden_pier wooden_ladder large_castle_door tree_small_02 steel_frame_shelves_01 binder_notebook office_notepads mounted_fluorescent_lights magnifying_glass_01 wicker_basket_01 coast_rocks_05 brass_vase_01 wooden_crate_01 street_lamp_02 lantern_chandelier_01 television_02 anthurium_botany_01 metal_office_desk SchoolChair_01 bronze_ray_statue old_bed_frame wooden_bucket_02 ornate_medieval_dagger book_encyclopedia_set_01 stationery_supplies chemistry_set".split()
T="byzantine_stone_wall monastery_stone_floor marble_01 old_mosaic_floor medieval_blocks_02 medieval_blocks_05 white_sandstone_blocks_02 clay_roof_tiles_02 coast_sand_rocks_02 coast_sand_01 seaworn_sandstone_brick rough_plaster_brick_02 worn_plaster_wall cobblestone_large_01 cobblestone_03 rough_linen quatrefoil_jacquard_fabric brown_leather medieval_wood roof_slates_02 red_brick_03 medieval_red_brick floor_tiles_02 wood_table_worn planks_brown_10 beige_wall_001 velour_velvet white_sandstone_bricks marble_tiles medieval_wall_01 sandy_gravel fabric_pattern_05 snow_floor leather_red_02 yellow_plaster terracotta_floor_tiles castle_brick_07".split()
H="qwantani_night_puresky:1k qwantani_moon_noon_puresky:1k qwantani_sunrise_puresky:1k qwantani_dawn_puresky:1k kloppenheim_02_puresky:1k venice_dawn_1:4k venice_dawn_2:4k venice_sunrise:4k st_peters_square_night:1k rogland_moonlit_night:1k".split()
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
