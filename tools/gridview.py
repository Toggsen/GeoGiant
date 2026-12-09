import sys, json, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, '/home/user/tools')
import extract as X
meta = {m['code']: m for m in json.load(open(X.BUILD + 'meta.json'))}
for code in sys.argv[1:]:
    m = meta[code]
    im = X.render(X.FI + code + '.svg')
    mask, real, _ = X.emblem_mask(m, im)
    ys, xs = np.nonzero(mask)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    rgba = np.dstack([real, mask * 255]).astype(np.uint8)
    em = Image.fromarray(rgba, 'RGBA').crop((x0, y0, x1, y1))
    bg = Image.new('RGBA', em.size, (150, 150, 150, 255)); bg.alpha_composite(em)
    s = 900 / max(em.size)
    bg = bg.resize((int(em.width * s), int(em.height * s)))
    out = Image.new('RGB', (bg.width + 60, bg.height + 30), (255, 255, 255)); out.paste(bg, (50, 20))
    d = ImageDraw.Draw(out)
    for i in range(0, 101):
        f = i / 100
        if i % 2: continue
        px = (f * X.W - x0) * s + 50
        if 50 <= px <= 50 + bg.width:
            d.line([(px, 20), (px, 20 + bg.height)], fill=(255, 0, 255) if i % 10 == 0 else (0, 200, 255), width=1)
            d.text((px - 6, 4 + (i % 4) * 2), '%02d' % i, fill=(0, 0, 0))
        py = (f * X.H - y0) * s + 20
        if 20 <= py <= 20 + bg.height:
            d.line([(50, py), (50 + bg.width, py)], fill=(255, 0, 255) if i % 10 == 0 else (0, 200, 255), width=1)
            d.text((4, py - 6), '%02d' % i, fill=(0, 0, 0))
    out.save(X.BUILD + 'frag/grid_' + code + '.png')
    print(code, round(x0 / X.W, 3), round(y0 / X.H, 3), round(x1 / X.W, 3), round(y1 / X.H, 3))
