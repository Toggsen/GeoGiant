import sys, os, json, io
sys.path.insert(0, '/home/user/tools')
import extract as X, vector as V
from PIL import Image, ImageDraw
codes = sys.argv[2:]
name = sys.argv[1]
C = 150
sheet = Image.new('RGB', (len(codes[:1]) and 6 * (2 * C + 10), ((len(codes) + 5) // 6) * (C + 16)), 'white')
d = ImageDraw.Draw(sheet)
for i, c in enumerate(codes):
    x, y = (i % 6) * (2 * C + 10), (i // 6) * (C + 16)
    for j, path in enumerate([X.OUT + 'emblems/' + c + '.webp', None]):
        bg = Image.new('RGBA', (C, C), (120, 160, 200, 255))
        if j == 0:
            im = Image.open(path).convert('RGBA')
        else:
            p = '/home/user/geogiant/games/flag-fusion/assets/emblems/' + c + '.svg'
            if not os.path.exists(p): p = X.BUILD + 'vec_rej/' + c + '.svg'
            if not os.path.exists(p): continue
            s = open(p).read()
            im = Image.open(io.BytesIO(V.resvg_bytes(s, 600, int(600 * float(s.split('viewBox="')[1].split()[3].strip('"')) / float(s.split('viewBox="')[1].split()[2]))))).convert('RGBA')
        im.thumbnail((C, C), Image.LANCZOS)
        bg.alpha_composite(im, ((C - im.width) // 2, (C - im.height) // 2))
        sheet.paste(bg, (x + j * C, y))
    d.text((x + 2, y + C + 2), c, fill=(0, 0, 0))
sheet.save('/home/user/build/' + name)
