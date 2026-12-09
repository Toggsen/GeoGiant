"""Fragments: cut emblem pieces out of the flag-icons artwork.

Every piece has a role:
  figure  the main symbol (an eagle, a sun, a shield)
  crown   sits on top of a figure (a crown, a condor, a row of stars)
  frame   stands around or below a figure (pillars, a wreath, flags)
Coordinates are fractions of the 4:3 artwork. `ref` is the box of the country's
own figure, so crowns and frames know where a borrowed figure has to go.

usage: python3 pieces.py [codes...]   -> assets/pieces/*.webp + build/pieces.json
       python3 pieces.py qa           -> build/frag/pieces_qa.png
"""
import io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import extract as X

OUT = '/home/user/geogiant/games/fragments/assets/pieces/'
JSON = X.BUILD + 'pieces.json'

R = lambda *b: ('r',) + b
EL = lambda *b: ('e',) + b
P = lambda *pts: ('p', pts)

WHOLE_FIGURES = 'al ar uy ca eg et fj in kg kh lb ls md mn mz ni pt sk si sz ug zw ao rw na lk br om ma ke ad mw bt dm'.split()

MX_EAGLE = P((0.42, 0.34), (0.61, 0.34), (0.61, 0.49), (0.597, 0.53), (0.59, 0.565), (0.56, 0.615), (0.45, 0.615), (0.43, 0.57), (0.41, 0.50))
ES_SHIELD = R(0.257, 0.435, 0.395, 0.692)
ES_CROWN = R(0.26, 0.33, 0.39, 0.432)
SM_CROWN = P((0.37, 0.20), (0.62, 0.20), (0.62, 0.335), (0.605, 0.335), (0.605, 0.372), (0.395, 0.372), (0.395, 0.335), (0.37, 0.335))
SM_SHIELD = P((0.405, 0.372), (0.595, 0.372), (0.61, 0.50), (0.575, 0.62), (0.50, 0.692), (0.425, 0.62), (0.39, 0.50))
BO_CONDOR = P((0.42, 0.35), (0.58, 0.35), (0.58, 0.416), (0.545, 0.416), (0.545, 0.452), (0.455, 0.452), (0.455, 0.416), (0.42, 0.416))
BO_OVAL = EL(0.433, 0.448, 0.567, 0.606)
EC_CONDOR = P((0.28, 0.10), (0.72, 0.10), (0.72, 0.226), (0.58, 0.226), (0.58, 0.296), (0.42, 0.296), (0.42, 0.226), (0.28, 0.226))
EC_OVAL = EL(0.393, 0.284, 0.607, 0.703)
SV_TRI = P((0.50, 0.402), (0.414, 0.559), (0.586, 0.559))
GT_SCROLL = P((0.452, 0.34), (0.53, 0.34), (0.58, 0.40), (0.585, 0.535), (0.452, 0.535))

PIECES = [
    # crowns
    dict(id='es-crown', code='es', role='crown', sel=[ES_CROWN], ref=ES_SHIELD, name='Royal crown'),
    dict(id='sm-crown', code='sm', role='crown', sel=[SM_CROWN], minus=[R(0.572, 0.352, 0.65, 0.40), R(0.35, 0.352, 0.426, 0.40)], ref=SM_SHIELD, name='Crown'),
    dict(id='rs-crown', code='rs', role='crown', sel=[R(0.20, 0.07, 0.50, 0.332)], ref=R(0.21, 0.332, 0.49, 0.83), name='Crown'),
    dict(id='me-crown', code='me', role='crown', sel=[R(0.43, 0.165, 0.57, 0.305)], ref=R(0.41, 0.30, 0.59, 0.56), name='Crown'),
    dict(id='hr-crown', code='hr', role='crown', sel=[R(0.32, 0.12, 0.68, 0.33)], ref=R(0.32, 0.33, 0.68, 0.76), name='Crown of shields'),
    dict(id='gq-stars', code='gq', role='crown', sel=[R(0.40, 0.34, 0.60, 0.405)], ref=R(0.43, 0.405, 0.57, 0.59), name='Six stars'),
    dict(id='ki-bird', code='ki', role='crown', sel=[R(0.30, 0.09, 0.70, 0.29)], ref=R(0.33, 0.30, 0.67, 0.52), name='Frigatebird'),
    dict(id='va-tiara', code='va', role='crown', sel=[R(0.716, 0.24, 0.787, 0.45)], share=0.8, ref=R(0.68, 0.466, 0.82, 0.70), name='Papal tiara'),
    dict(id='bo-condor', code='bo', role='crown', sel=[BO_CONDOR], share=0.8, ref=BO_OVAL, name='Condor'),
    dict(id='ec-condor', code='ec', role='crown', sel=[EC_CONDOR], ref=EC_OVAL, name='Condor'),
    dict(id='do-ribbon', code='do', role='crown', sel=[R(0.42, 0.40, 0.58, 0.441), R(0.44, 0.385, 0.56, 0.40)], fill=False, drop='#ffffff', ref=R(0.465, 0.445, 0.535, 0.556), name='Motto ribbon'),
    dict(id='li-crown', code='li', role='crown', sel=None, ref='below', name='Prince\'s crown'),
    dict(id='tj-crown', code='tj', role='crown', sel=None, ref='below', name='Crown and stars'),
    dict(id='zm-eagle', code='zm', role='crown', sel=None, ref='below', name='Fish eagle'),
    # figures cut from bigger arms
    dict(id='mx-eagle', code='mx', role='figure', sel=[MX_EAGLE], fill=False, name='Eagle and snake'),
    dict(id='es-shield', code='es', role='figure', sel=[ES_SHIELD], name='Shield'),
    dict(id='sm-shield', code='sm', role='figure', sel=[SM_SHIELD], shape=True, name='Shield'),
    dict(id='rs-eagle', code='rs', role='figure', sel=[R(0.20, 0.332, 0.50, 0.84)], name='Eagle'),
    dict(id='me-eagle', code='me', role='figure', sel=[R(0.28, 0.17, 0.72, 0.83)], minus=[R(0.43, 0.165, 0.57, 0.30)], name='Eagle'),
    dict(id='hr-shield', code='hr', role='figure', sel=[R(0.32, 0.33, 0.68, 0.77)], name='Checkered shield'),
    dict(id='gq-tree', code='gq', role='figure', sel=[R(0.40, 0.405, 0.60, 0.60)], name='Silk cotton tree'),
    dict(id='ki-sun', code='ki', role='figure', sel=[R(0.30, 0.29, 0.70, 0.53)], name='Rising sun'),
    dict(id='bo-oval', code='bo', role='figure', sel=[BO_OVAL], shape=True, name='Oval'),
    dict(id='ec-oval', code='ec', role='figure', sel=[EC_OVAL], shape=True, name='Oval'),
    dict(id='sv-triangle', code='sv', role='figure', sel=[SV_TRI], shape=True, name='Triangle'),
    dict(id='gt-scroll', code='gt', role='figure', sel=[GT_SCROLL], fill=False, name='Scroll and quetzal'),
    dict(id='cy-map', code='cy', role='figure', sel=[R(0.18, 0.14, 0.82, 0.62)], name='Map'),
    dict(id='kz-sun', code='kz', role='figure', sel=[R(0.34, 0.12, 0.80, 0.90)], name='Sun and eagle'),
    # frames
    dict(id='es-pillars', code='es', role='frame', sel=[R(0.17, 0.41, 0.242, 0.70), R(0.40, 0.41, 0.47, 0.70)], ref=ES_SHIELD, name='Pillars of Hercules'),
    # mx-wreath dropped: the flag-icons wreath is too thin to read once cut out
    # dict(id='mx-wreath', code='mx', role='frame', sel=None, minus=[MX_EAGLE], ref=MX_EAGLE, name='Oak and laurel'),
    dict(id='sm-wreath', code='sm', role='frame', sel=None, minus=[SM_CROWN, SM_SHIELD], fill=False, ref=SM_SHIELD, name='Wreath and motto'),
    dict(id='bo-flags', code='bo', role='frame', sel=None, minus=[BO_CONDOR, BO_OVAL], ref=BO_OVAL, name='Flags and cannons'),
    dict(id='ec-flags', code='ec', role='frame', sel=None, minus=[EC_CONDOR, EC_OVAL], ref=EC_OVAL, name='Flags'),
    dict(id='sv-flags', code='sv', role='frame', sel=None, minus=[SV_TRI, R(0.43, 0.35, 0.478, 0.395)], ref=SV_TRI, name='Flags and wreath'),
    dict(id='gt-wreath', code='gt', role='frame', sel=None, minus=[GT_SCROLL], fill=False, ref=GT_SCROLL, name='Rifles and laurel'),
    dict(id='do-wreath', code='do', role='frame', sel=[R(0.4235, 0.455, 0.465, 0.60), R(0.535, 0.455, 0.5765, 0.60), R(0.43, 0.556, 0.57, 0.625)], fill=False, drop='#ffffff', ref=R(0.465, 0.445, 0.535, 0.556), name='Laurel, palm and motto'),
    dict(id='cy-branches', code='cy', role='frame', sel=[R(0.18, 0.62, 0.82, 0.85)], ref=R(0.19, 0.15, 0.81, 0.62), name='Olive branches'),
    dict(id='bz-wreath', code='bz', role='frame', sel=[('ring', 0.5, 0.5, 0.80, 1.05)], ref=R(0.36, 0.30, 0.64, 0.70), name='Leaf ring'),
]
for c in WHOLE_FIGURES:
    PIECES.append(dict(id=c, code=c, role='figure', sel=None, name='Emblem'))

GROUPS = {'ar': 'sun-of-may', 'uy': 'sun-of-may', 'ni': 'ca-triangle', 'sv-triangle': 'ca-triangle'}


def shape_mask(s, mask_box=None):
    yy, xx = np.mgrid[0:X.H, 0:X.W]
    fx, fy = (xx + 0.5) / X.W, (yy + 0.5) / X.H
    if s[0] == 'r':
        return (fx >= s[1]) & (fx < s[3]) & (fy >= s[2]) & (fy < s[4])
    if s[0] == 'e':
        cx, cy, rx, ry = (s[1] + s[3]) / 2, (s[2] + s[4]) / 2, (s[3] - s[1]) / 2, (s[4] - s[2]) / 2
        return ((fx - cx) / rx) ** 2 + ((fy - cy) / ry) ** 2 <= 1
    if s[0] == 'p':
        im = Image.new('L', (X.W, X.H), 0)
        ImageDraw.Draw(im).polygon([(x * X.W, y * X.H) for x, y in s[1]], fill=255)
        return np.asarray(im) > 127
    if s[0] == 'ring':  # relative to the emblem's own bounding circle
        x0, y0, x1, y1 = mask_box
        cx, cy, r = (x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) / 2
        d = np.hypot(xx - cx, yy - cy) / r
        return (d >= s[3]) & (d <= s[4])
    raise ValueError(s)


def shape_box(s):
    if s[0] in 're':
        return [s[1], s[2], s[3], s[4]]
    xs = [p[0] for p in s[1]]; ys = [p[1] for p in s[1]]
    return [min(xs), min(ys), max(xs), max(ys)]


def cut(piece, meta):
    m = dict(meta[piece['code']])
    if 'fill' in piece:
        m['fill'] = piece['fill']
    real_im = X.render(X.FI + piece['code'] + '.svg')
    em, real, diff = X.emblem_mask(m, real_im)
    ys, xs = np.nonzero(em)
    ebox = (xs.min(), ys.min(), xs.max(), ys.max())
    if piece.get('sel'):
        area = np.zeros_like(em)
        for s in piece['sel']:
            area |= shape_mask(s, ebox)
        mask = area if piece.get('shape') else em & area
    else:
        mask = em.copy()
    for s in piece.get('minus') or []:
        mask &= ~shape_mask(s, ebox)
    if piece.get('drop'):  # field colour that leaked into the cut
        col = np.array([int(piece['drop'][j:j + 2], 16) for j in (1, 3, 5)], dtype=np.float32)
        flat = np.abs(real - col).max(axis=-1) < 24
        mask &= ~ndimage.binary_opening(flat, iterations=3)
    if not piece.get('shape'):  # drop crumbs left over by the cut
        lab, n = ndimage.label(mask)
        if n:
            sizes = ndimage.sum(mask, lab, range(1, n + 1))
            mask = np.isin(lab, np.nonzero(sizes >= 40)[0] + 1)
    ys, xs = np.nonzero(mask)
    pad = 3
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, X.W)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, X.H)
    span = max(x1 - x0, y1 - y0)
    k = 1 if span >= 420 else 2 if span >= 210 else 3
    hi = np.asarray(X.render(X.FI + piece['code'] + '.svg', w=X.W * k, h=X.H * k).convert('RGB')).astype(np.float32)
    crop = hi[y0 * k:y1 * k, x0 * k:x1 * k]
    a = ndimage.zoom(mask[y0:y1, x0:x1].astype(np.float32), k, order=1)[:crop.shape[0], :crop.shape[1]]
    if k > 1:
        a = ndimage.uniform_filter(a, size=k)
    img = Image.fromarray(np.dstack([crop, a.clip(0, 1) * 255]).astype(np.uint8), 'RGBA')
    if max(img.size) > 640:
        img.thumbnail((640, 640), Image.LANCZOS)
    os.makedirs(OUT, exist_ok=True)
    img.save(OUT + piece['id'] + '.webp', 'WEBP', quality=90, alpha_quality=95)
    box = [x0 / X.W, y0 / X.H, x1 / X.W, y1 / X.H]
    ref = piece.get('ref')
    if ref == 'below':  # a lone crown: imagine a figure as wide as it, right underneath
        w = box[2] - box[0]
        ref = [box[0] + 0.1 * w, box[3] - 0.04 * (box[3] - box[1]), box[2] - 0.1 * w, box[3] + 1.1 * w * X.W / X.H]
    elif ref is not None:
        ref = shape_box(ref)
    avg = crop.reshape(-1, 3)[a.reshape(-1) > 0.5].mean(axis=0) if (a > 0.5).any() else np.array([128, 128, 128])
    r4 = lambda v: [round(float(t), 4) for t in v]
    return {'id': piece['id'], 'code': piece['code'], 'role': piece['role'], 'name': piece['name'], 'ext': 'webp',
            'group': GROUPS.get(piece['id']),
            'w': img.width, 'h': img.height, 'avg': X.hexs(avg), 'box': r4(box), 'ref': r4(ref) if ref else None}


def qa(info):
    cell = 220
    items = list(info.values())
    cols = 8
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * cell, rows * (cell + 18)), (255, 255, 255))
    d = ImageDraw.Draw(sheet)
    for i, it in enumerate(items):
        im = Image.open(OUT + it['id'] + '.webp')
        bg = X.checker(cell - 10, cell - 10)
        im.thumbnail((cell - 10, cell - 10))
        bg.paste(im, ((cell - 10 - im.width) // 2, (cell - 10 - im.height) // 2), im)
        x, y = (i % cols) * cell, (i // cols) * (cell + 18)
        sheet.paste(bg, (x + 5, y + 5))
        d.text((x + 5, y + cell - 2), '%s %s %dx%d' % (it['id'], it['role'], it['w'], it['h']), fill=(0, 0, 0))
    sheet.save(X.BUILD + 'frag/pieces_qa.png')


def write_js(info):
    order = [p['id'] for p in PIECES if p['id'] in info]
    rows = ',\n'.join('  ' + json.dumps(info[k], separators=(',', ':')) for k in order)
    js = ('// Generated by tools/pieces.py: emblem pieces cut from the flag-icons artwork (MIT).\n'
          '// box and ref are fractions of the 4:3 artwork; ref is where the country\'s own figure sits.\n'
          '(function (root) {\n  const PIECES = [\n' + rows + '\n  ];\n'
          '  if (typeof module !== \'undefined\' && module.exports) module.exports = PIECES;\n'
          '  root.FragPieces = PIECES;\n})(typeof globalThis !== \'undefined\' ? globalThis : this);\n')
    os.makedirs(os.path.dirname(OUT.rstrip('/')).replace('assets', 'js'), exist_ok=True)
    open(OUT.replace('assets/pieces/', 'js/pieces.js'), 'w').write(js)


if __name__ == '__main__':
    meta = {m['code']: m for m in json.load(open(X.BUILD + 'meta.json'))}
    info = json.load(open(JSON)) if os.path.exists(JSON) else {}
    if sys.argv[1:2] == ['qa']:
        qa(info); sys.exit()
    only = set(sys.argv[1:])
    for p in PIECES:
        if only and p['id'] not in only and p['code'] not in only:
            continue
        info[p['id']] = cut(p, meta)
    known = {p['id'] for p in PIECES}
    info = {k: v for k, v in info.items() if k in known}
    json.dump(info, open(JSON, 'w'), indent=0)
    write_js(info)
    print('pieces', len(info))
    qa(info)
