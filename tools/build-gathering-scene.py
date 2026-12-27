from pathlib import Path
from PIL import Image, ImageDraw
import random

root = Path(__file__).resolve().parents[1]
background = Image.open(root / 'public/assets/bg-materiais.jpeg').convert('RGBA')
layer = Image.new('RGBA', (336, 189))
draw = ImageDraw.Draw(layer)
random.seed(21)

def save_scene(name, offset_x):
    centered = Image.new('RGBA', layer.size)
    centered.paste(layer, (offset_x, 0))
    enlarged = centered.resize(background.size, Image.Resampling.NEAREST)
    Image.alpha_composite(background, enlarged).convert('RGB').save(root / f'public/assets/bg-gathering-{name}.png', optimize=True)
    for tier in range(1, 4):
        decorated = centered.copy()
        ink = ImageDraw.Draw(decorated)
        veins = {
            'wood': [[(155,101),(159,110),(165,118),(170,125)], [(164,119),(171,121),(180,125)], [(166,130),(171,137),(182,141)]],
            'stone': [[(173,116),(169,124),(175,130),(173,137)], [(157,126),(154,133),(158,138)], [(187,129),(190,136),(195,140)]],
            'herb': [[(170,119),(169,127),(170,136),(170,146)], [(161,128),(163,135),(166,144)], [(177,131),(176,140),(181,146)]],
        }[name]
        for vein in veins[:tier]:
            ink.line(vein, fill=('#65232a', '#81232d', '#982b35')[tier-1], width=1)
        # Keep the veins inside the material's silhouette.
        decorated.putalpha(centered.getchannel('A'))
        ink = ImageDraw.Draw(decorated)
        if name == 'herb':
            for x, y in [(170,118),(162,130),(177,132)][:tier]:
                ink.polygon([(x-2,y),(x-1,y-2),(x+1,y-2),(x+2,y),(x+1,y+2),(x-1,y+2)], fill='#741c29')
                ink.point((x-1,y-1), fill='#e25b54')
        box = decorated.getbbox()
        node = decorated.crop(box)
        scale = 1 + tier * 0.2
        node = node.resize((round(node.width * scale), round(node.height * scale)), Image.Resampling.NEAREST)
        anchor_x, anchor_y = (box[0] + box[2]) // 2, box[3]
        scene = Image.new('RGBA', layer.size)
        pool = ImageDraw.Draw(scene)
        spread = 8 + tier * 5
        pool.polygon([(anchor_x-spread,anchor_y-2),(anchor_x-spread//2,anchor_y-5),
                      (anchor_x+spread//2,anchor_y-4),(anchor_x+spread,anchor_y),
                      (anchor_x+spread//2,anchor_y+2),(anchor_x-spread//2,anchor_y+2)], fill='#47151d')
        pool.line([(anchor_x-spread+3,anchor_y),(anchor_x-2,anchor_y+1),(anchor_x+spread-3,anchor_y)], fill='#84232c')
        scene.paste(node, (anchor_x-node.width//2, anchor_y-node.height), node)
        enlarged = scene.resize(background.size, Image.Resampling.NEAREST)
        Image.alpha_composite(background, enlarged).convert('RGB').save(
            root / f'public/assets/bg-gathering-{name}-corruption-{tier}.png', optimize=True)

def clear_layer():
    global layer, draw
    layer = Image.new('RGBA', (336, 189))
    draw = ImageDraw.Draw(layer)

def shape(points, color):
    draw.polygon(points, fill=color)

# Roots descend from the masonry and spread across the floor.
shape([(90,83),(96,84),(101,100),(109,111),(117,119),(124,128),(119,133),(107,126),(97,119),(91,104)], '#221511')
shape([(92,84),(96,86),(98,101),(106,115),(119,126),(115,128),(102,119),(94,107)], '#503326')
shape([(94,87),(96,91),(96,102),(102,114),(98,112),(93,100)], '#704734')
shape([(104,115),(111,114),(119,119),(130,121),(134,125),(121,125),(111,121)], '#42291e')
shape([(105,119),(100,127),(91,132),(79,134),(75,138),(91,137),(105,132),(114,125)], '#352219')
shape([(103,126),(96,131),(84,135),(96,134),(105,130)], '#62402c')
shape([(111,124),(114,134),(125,139),(136,140),(137,143),(123,144),(110,139),(104,130)], '#39241b')
draw.line([(110,128),(113,135),(125,141),(133,141)], fill='#69432d', width=1)
draw.line([(96,102),(100,110),(104,114)], fill='#752628', width=2)
draw.line([(108,118),(112,122),(117,124)], fill='#922f31', width=1)
save_scene('wood', 60)
clear_layer()

# A broken outcrop emerges from the floor.
shape([(137,141),(143,132),(153,129),(169,130),(185,128),(195,135),(201,144),(192,149),(150,150)], '#161419')
shape([(143,137),(147,127),(154,122),(165,125),(168,137),(158,143),(147,143)], '#45414b')
shape([(147,127),(154,122),(164,125),(158,130),(149,132)], '#625d69')
shape([(158,130),(164,125),(168,137),(158,143)], '#2b2931')
shape([(161,132),(164,119),(173,114),(182,118),(188,130),(181,140),(169,140)], '#39363f')
shape([(164,119),(173,114),(182,118),(177,125),(166,126)], '#5c5764')
shape([(177,125),(182,118),(188,130),(181,140)], '#29262e')
shape([(181,137),(187,127),(195,131),(199,141),(193,145),(183,145)], '#48444f')
shape([(187,127),(195,131),(192,135),(183,136)], '#625e69')
draw.line([(173,116),(171,124),(175,129),(173,136)], fill='#20171e', width=2)
draw.line([(173,119),(172,124),(176,129)], fill='#862a30', width=1)
for x, y in [(141,143),(150,147),(163,145),(191,147),(200,145)]:
    shape([(x,y),(x+3,y-3),(x+6,y-1),(x+5,y+1),(x+1,y+1)], '#39363e')
    draw.line([(x+1,y-1),(x+3,y-2)], fill='#5b5761')
save_scene('stone', 0)
clear_layer()

# Herb clusters grow from cracks in the stone.
shape([(211,147),(218,140),(234,137),(250,140),(257,147),(247,152),(220,153)], '#211b19')
for x, y, height in [(220,146,13),(227,146,22),(235,147,29),(242,148,18),(250,147,12)]:
    draw.line([(x,y),(x-1,y-height//2),(x+1,y-height)], fill='#354633', width=2)
    for dy in range(5, height-2, 5):
        side = -1 if dy % 2 else 1
        shape([(x,y-dy),(x+side*5,y-dy-4),(x+side*7,y-dy-3),(x+side*4,y-dy+1)], '#506b43')
        draw.line([(x+side*3,y-dy-2),(x+side*5,y-dy-3)], fill='#78915f')
    shape([(x-2,y-height),(x,y-height-3),(x+3,y-height-1),(x+2,y-height+2),(x-1,y-height+2)], '#78866a')
    draw.point((x,y-height-1), fill='#a14a4c')
draw.line([(215,150),(225,148),(233,150)], fill='#743036', width=1)
draw.line([(239,150),(249,148),(256,149)], fill='#4f282b', width=1)

save_scene('herb', -65)
