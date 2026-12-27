from pathlib import Path
from PIL import Image
import math
import sys

root = Path(__file__).resolve().parents[1]
assets = root / 'public/assets'
out = assets / 'ambient'
out.mkdir(exist_ok=True)

scenes = {
    'base': ('bg-base.jpeg', [(90, 83, 151, 190), (775, 84, 841, 190)]),
    'base-blacksmith': ('bg-base-ferreiro.jpeg', [(90, 83, 151, 190), (775, 84, 841, 190)]),
    'base-alchemist': ('bg-base-alquimista.jpeg', [(90, 83, 151, 190), (775, 84, 841, 190)]),
    'dungeon': ('bg-fosso-carcereiros.jpeg', [(153, 110, 241, 190), (1102, 110, 1193, 190)]),
    'gather-wood': ('bg-gathering-wood.png', [(153, 100, 241, 190), (1102, 100, 1193, 190)]),
    'gather-stone': ('bg-gathering-stone.png', [(153, 100, 241, 190), (1102, 100, 1193, 190)]),
    'gather-herb': ('bg-gathering-herb.png', [(153, 100, 241, 190), (1102, 100, 1193, 190)]),
}

for material in ('wood', 'stone', 'herb'):
    for tier in range(1, 4):
        scenes[f'gather-{material}-corruption-{tier}'] = (
            f'bg-gathering-{material}-corruption-{tier}.png',
            [(153, 100, 241, 190), (1102, 100, 1193, 190)],
        )

if '--corruption-only' in sys.argv:
    scenes = {name: scene for name, scene in scenes.items() if '-corruption-' in name}

def animate_patch(image, box, phase, pixel=4, breathing=False):
    x0, y0, x1, y1 = box
    patch = image.crop(box)
    small = patch.resize((max(1, patch.width // pixel), max(1, patch.height // pixel)), Image.Resampling.NEAREST)
    result = small.copy()
    w, h = small.size
    for y in range(h):
        t = y / max(1, h - 1)
        for x in range(w):
            edge = math.sin(math.pi * x / max(1, w - 1)) ** 2
            if breathing:
                amount = math.sin(math.pi * t) * edge
                dx = round(math.sin(phase) * amount * 1.2)
                dy = 0
            else:
                # The flame tip moves most. Its base and the patch edges stay fixed.
                amount = (1 - t) ** 0.8 * edge
                dx = round(math.sin(phase + t * 4) * amount * 1.2)
                dy = round(math.cos(phase + x * 0.35) * amount * 0.4)
            sx = max(0, min(w - 1, x - dx))
            sy = max(0, min(h - 1, y - dy))
            result.putpixel((x, y), small.getpixel((sx, sy)))
    image.paste(result.resize(patch.size, Image.Resampling.NEAREST), (x0, y0))

for name, (filename, torches) in scenes.items():
    original = Image.open(assets / filename).convert('RGB')
    frames = [original]
    for frame in range(1, 4):
        image = original.copy()
        phase = frame * math.pi / 2
        for index, box in enumerate(torches):
            animate_patch(image, box, phase + index * 0.9)
        frames.append(image)
    frames[0].save(out / f'{name}.webp', save_all=True, append_images=frames[1:],
                   duration=[240, 180, 240, 180], loop=0, quality=94, method=6)
