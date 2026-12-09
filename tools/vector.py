"""Vector emblems: keep the flag-icons SVG shapes that make up the emblem, drop the rest.

The raster mask from extract.py says roughly where the emblem is. Every drawable shape of
the artwork is painted in its own ID colour and rendered once; a shape belongs to the
emblem when most of what you can see of it falls inside that (hole-filled) mask. The
result is the original vector artwork cropped to the emblem: crisp at any size, no halos.

usage: python3 vector.py emblems [codes]   -> flag-fusion/assets/emblems/*.svg + build/vector.json
       python3 vector.py pieces  [ids]     -> fragments/assets/pieces/*.svg + build/pieces.json
"""
import copy, io, json, os, re, sys
import numpy as np
from lxml import etree
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import extract as X

SVGNS = 'http://www.w3.org/2000/svg'
XL = '{http://www.w3.org/1999/xlink}href'
DRAW = {'path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line', 'text', 'image'}
SKIP = {'defs', 'clipPath', 'mask', 'pattern', 'symbol', 'linearGradient', 'radialGradient', 'marker', 'filter', 'metadata', 'title', 'style'}
GEO = '/home/user/geogiant/games/'
VW, VH = 640, 480  # flag-icons viewBox
# checked by eye: the vector cut is better than the raster one even though it spills past the raster mask
ACCEPT = {'eg', 'mz', 'zm', 'zw', 'jo', 'ag', 'cu', 'ki', 'tv', 'mt'}
# checked by eye: shapes merged with the stripes (Kenya's shield) or a lost white disc (Paraguay)
REJECT = {'ke', 'py'}


def local(el):
    return etree.QName(el).localname if isinstance(el.tag, str) else ''


def style_dict(el):
    s = el.get('style') or ''
    return {k.strip(): v.strip() for k, v in (p.split(':', 1) for p in s.split(';') if ':' in p)}


def prop(el, name, default):
    while el is not None and isinstance(el.tag, str):
        st = style_dict(el)
        if name in st:
            return st[name]
        if el.get(name) is not None:
            return el.get(name)
        el = el.getparent()
    return default


def expand_uses(root):
    ids = {e.get('id'): e for e in root.iter() if isinstance(e.tag, str) and e.get('id')}
    for _ in range(6):
        uses = [e for e in root.iter('{%s}use' % SVGNS)]
        if not uses:
            break
        for u in uses:
            ref = (u.get(XL) or u.get('href') or '').lstrip('#')
            src = ids.get(ref)
            g = etree.Element('{%s}g' % SVGNS)
            for k, v in u.attrib.items():
                if k not in (XL, 'href', 'x', 'y', 'width', 'height'):
                    g.set(k, v)
            tr = u.get('transform') or ''
            x, y = float(u.get('x') or 0), float(u.get('y') or 0)
            if x or y:
                tr = (tr + ' translate(%g %g)' % (x, y)).strip()
            if tr:
                g.set('transform', tr)
            if src is not None:
                c = copy.deepcopy(src)
                for e in c.iter():
                    if isinstance(e.tag, str) and 'id' in e.attrib:
                        del e.attrib['id']
                if local(c) == 'symbol':
                    c.tag = '{%s}g' % SVGNS
                g.append(c)
            u.getparent().replace(u, g)


def leaves(root):
    out = []

    def walk(el):
        for ch in el:
            n = local(ch)
            if n in SKIP or not n:
                continue
            if n in DRAW:
                out.append(ch)
            else:
                walk(ch)
    walk(root)
    return out


def load(code):
    root = etree.parse(X.FI + code + '.svg').getroot()
    expand_uses(root)
    return root


def id_render(root, lv, w=X.W, h=X.H):
    r = copy.deepcopy(root)
    lv2 = leaves(r)
    assert len(lv2) == len(lv)
    for e in r.iter():
        if not isinstance(e.tag, str):
            continue
        for k in ('opacity', 'fill-opacity', 'stroke-opacity', 'filter'):
            if k in e.attrib:
                del e.attrib[k]
        st = style_dict(e)
        if st:
            for k in ('opacity', 'fill-opacity', 'stroke-opacity', 'filter'):
                st.pop(k, None)
            e.set('style', ';'.join('%s:%s' % kv for kv in st.items()))
    for i, e in enumerate(lv2):
        col = '#%06x' % (i + 1)
        fill = prop(e, 'fill', 'black')
        stroke = prop(e, 'stroke', 'none')
        st = style_dict(e)
        st.pop('fill', None); st.pop('stroke', None)
        st['fill'] = 'none' if fill == 'none' else col
        st['stroke'] = 'none' if stroke == 'none' else col
        e.set('style', ';'.join('%s:%s' % kv for kv in st.items()))
        for t in e.iter():  # tspans of a text
            if t is not e and isinstance(t.tag, str):
                t.attrib.pop('fill', None); t.attrib.pop('stroke', None)
    r.set('shape-rendering', 'crispEdges')
    png = resvg_bytes(etree.tostring(r).decode(), w, h)
    a = np.asarray(Image.open(io.BytesIO(png)).convert('RGBA')).astype(np.int64)
    ids = a[..., 0] * 65536 + a[..., 1] * 256 + a[..., 2]
    ids[a[..., 3] < 128] = 0
    return ids


def resvg_bytes(svg, w, h):
    import resvg_py
    return bytes(resvg_py.svg_to_bytes(svg_string=svg, width=w, height=h))


def classify(lv, ids, region, share=0.6):
    """indices of leaves whose visible pixels are mostly inside region; hidden leaves follow their predecessor"""
    n = len(lv)
    tot = np.bincount(ids.ravel(), minlength=n + 2)[:n + 1]
    ins = np.bincount(ids[region].ravel(), minlength=n + 2)[:n + 1]
    keep, prev = set(), False
    for i in range(n):
        t = tot[i + 1]
        if t == 0:
            k = prev
        else:
            k = ins[i + 1] / t >= share
        if k:
            keep.add(i)
        prev = k
    return keep


def cut_svg(root, lv, keep, box_px, w=X.W, h=X.H):
    """copy of the artwork with only `keep` leaves, viewBox cropped to box_px (render pixels)"""
    r = copy.deepcopy(root)
    lv2 = leaves(r)
    for i, e in enumerate(lv2):
        if i not in keep:
            e.getparent().remove(e)
    x0, y0, x1, y1 = box_px
    sx, sy = VW / w, VH / h
    vb = (x0 * sx, y0 * sy, (x1 - x0) * sx, (y1 - y0) * sy)
    r.set('viewBox', '%.2f %.2f %.2f %.2f' % vb)
    r.set('width', '%d' % round(x1 - x0)); r.set('height', '%d' % round(y1 - y0))
    r.attrib.pop('id', None)
    s = etree.tostring(r).decode()
    s = re.sub(r'>\s+<', '><', s)
    return s


def coverage(svg, w, h):
    png = resvg_bytes(svg, w, h)
    return np.asarray(Image.open(io.BytesIO(png)).convert('RGBA'))[..., 3] > 100


def bbox(mask, pad=4):
    ys, xs = np.nonzero(mask)
    return (max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad + 1, X.W), min(ys.max() + pad + 1, X.H))


def region_of(mask):
    reg = ndimage.binary_dilation(mask, iterations=3)
    return ndimage.binary_fill_holes(reg)


def emblems(meta, only):
    out_dir = GEO + 'flag-fusion/assets/emblems/'
    info = json.load(open(X.BUILD + 'vector.json')) if os.path.exists(X.BUILD + 'vector.json') else {}
    for m in meta:
        code = m['code']
        if not m['E'] or (only and code not in only):
            continue
        mask, _, _ = X.emblem_mask(m, X.render(X.FI + code + '.svg'))
        region = region_of(mask)
        root = load(code)
        lv = leaves(root)
        ids = id_render(root, lv)
        keep = classify(lv, ids, region)
        if not keep:
            print('VEC-EMPTY', code); info.pop(code, None); continue
        full = cut_svg(root, lv, keep, (0, 0, X.W, X.H))
        cov = coverage(full, X.W, X.H)
        inter = (cov & region).sum(); union = (cov | mask).sum()
        iou = inter / max(union, 1)
        outside = (cov & ~region).sum() / max(cov.sum(), 1)
        ok = ((iou > 0.55 and outside < 0.08) or code in ACCEPT) and code not in REJECT
        if not ok:
            print('VEC-REJECT %s iou %.2f outside %.2f' % (code, iou, outside))
            os.makedirs(X.BUILD + 'vec_rej', exist_ok=True)
            open(X.BUILD + 'vec_rej/' + code + '.svg', 'w').write(cut_svg(root, lv, keep, bbox(cov)))
            info[code] = {'vector': False}
            continue
        b = bbox(cov)
        svg = cut_svg(root, lv, keep, b)
        open(out_dir + code + '.svg', 'w').write(svg)
        info[code] = {'vector': True, 'w': int(b[2] - b[0]), 'h': int(b[3] - b[1]),
                      'box': [round(b[0] / X.W, 4), round(b[1] / X.H, 4), round(b[2] / X.W, 4), round(b[3] / X.H, 4)],
                      'iou': round(float(iou), 3), 'kb': round(len(svg) / 1024, 1), 'shapes': len(keep)}
    json.dump(info, open(X.BUILD + 'vector.json', 'w'), indent=0)
    good = sum(1 for v in info.values() if v.get('vector'))
    print('vector emblems', good, 'of', len(info))


def whole_inside(root, lv, sub, area, share=0.6, w=320, h=240):
    """drop shapes that only peek into the area: a flagpole whose tip shows next to a condor"""
    small = np.asarray(Image.fromarray(area.astype(np.uint8) * 255).resize((w, h))) > 127
    keep = set()
    for i in sub:
        r = copy.deepcopy(root)
        lv2 = leaves(r)
        for j, e in enumerate(lv2):
            if j != i:
                e.getparent().remove(e)
        cov = coverage(etree.tostring(r).decode(), w, h)
        n = cov.sum()
        if n == 0 or (cov & small).sum() / n >= share:
            keep.add(i)
    return keep


def pieces(meta, only):
    import pieces as PC
    out_dir = GEO + 'fragments/assets/pieces/'
    info = json.load(open(PC.JSON))
    vec = json.load(open(X.BUILD + 'vector.json'))
    meta = {m['code']: m for m in meta}
    cache = {}
    for p in PC.PIECES:
        if only and p['id'] not in only and p['code'] not in only:
            continue
        code = p['code']
        if not (vec.get(code) or {}).get('vector'):
            info[p['id']]['ext'] = 'webp'; print('raster piece', p['id']); continue
        if code not in cache:
            m = meta[code]
            mask, _, _ = X.emblem_mask(m, X.render(X.FI + code + '.svg'))
            root = load(code); lv = leaves(root); ids = id_render(root, lv)
            keep = classify(lv, ids, region_of(mask))
            ys, xs = np.nonzero(mask)
            cache[code] = (root, lv, ids, keep, (xs.min(), ys.min(), xs.max(), ys.max()))
        root, lv, ids, keep, ebox = cache[code]
        if p.get('sel'):
            area = np.zeros((X.H, X.W), bool)
            for sh in p['sel']:
                area |= PC.shape_mask(sh, ebox)
        else:
            area = np.ones((X.H, X.W), bool)
        for sh in p.get('minus') or []:
            area &= ~PC.shape_mask(sh, ebox)
        sub = classify(lv, ids, area, share=p.get('share', 0.5)) & keep
        if p.get('sel'):
            sub = whole_inside(root, lv, sub, area)
        if not sub:
            print('EMPTY piece', p['id']); continue
        full = cut_svg(root, lv, sub, (0, 0, X.W, X.H))
        cov = coverage(full, X.W, X.H)
        b = bbox(cov, pad=2)
        svg = cut_svg(root, lv, sub, b)
        open(out_dir + p['id'] + '.svg', 'w').write(svg)
        it = info[p['id']]
        it.update({'ext': 'svg', 'w': int(b[2] - b[0]), 'h': int(b[3] - b[1]),
                   'box': [round(b[0] / X.W, 4), round(b[1] / X.H, 4), round(b[2] / X.W, 4), round(b[3] / X.H, 4)]})
    json.dump(info, open(PC.JSON, 'w'), indent=0)
    PC.write_js(info)
    print('pieces', sum(1 for v in info.values() if v.get('ext') == 'svg'), 'vector of', len(info))


if __name__ == '__main__':
    meta = json.load(open(X.BUILD + 'meta.json'))
    mode = sys.argv[1]
    only = set(sys.argv[2:])
    if mode == 'emblems':
        emblems(meta, only)
    elif mode == 'pieces':
        pieces(meta, only)
