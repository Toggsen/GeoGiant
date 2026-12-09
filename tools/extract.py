"""Emblem extraction and QA for Flag Fusion.

mode snap:    sample the real artwork's colours under each structure slot -> build/snapped.json
mode extract: emblem = pixels where the real flag differs from our structure render -> webp files
"""
import io, json, sys, os
import numpy as np
from PIL import Image, ImageDraw
import resvg_py
from scipy import ndimage

FI = '/home/user/dl/fi/package/flags/4x3/'
BUILD = '/home/user/build/'
OUT = '/home/user/geogiant/games/flag-fusion/assets/'
W, H = 1280, 960
GRAY = np.array([128, 128, 128], dtype=np.float32)


def render(path=None, string=None, w=W, h=H):
    png = resvg_py.svg_to_bytes(svg_path=path, width=w, height=h) if path else resvg_py.svg_to_bytes(svg_string=string, width=w, height=h)
    im = Image.open(io.BytesIO(bytes(png))).convert('RGBA')
    return im


def to_rgb_on_gray(im):
    a = np.asarray(im).astype(np.float32)
    alpha = a[..., 3:4] / 255.0
    return a[..., :3] * alpha + GRAY * (1 - alpha)


def boxes_px(bb):
    if bb is None:
        return None
    if isinstance(bb[0], (int, float)):
        bb = [bb]
    return [(int(b[0] * W), int(b[1] * H), int(b[2] * W), int(b[3] * H)) for b in bb]


def hexs(c):
    return '#%02x%02x%02x' % tuple(int(round(v)) for v in c)


def snap(meta):
    out = {}
    for m in meta:
        real = to_rgb_on_gray(render(FI + m['code'] + '.svg'))
        mine = to_rgb_on_gray(render(BUILD + 'struct/' + m['code'] + '.svg'))
        pal = []
        for i, (name, hx) in enumerate(m['P']):
            if i >= m['k']:
                pal.append(hx)
                continue
            col = np.array([int(hx[j:j + 2], 16) for j in (1, 3, 5)], dtype=np.float32)
            sel = np.all(np.abs(mine - col) < 1.5, axis=-1)
            sel = ndimage.binary_erosion(sel, iterations=6)
            if sel.sum() < 50:
                pal.append(hx); continue
            px = real[sel].round().astype(np.int32)
            keys = px[:, 0] * 65536 + px[:, 1] * 256 + px[:, 2]
            vals, counts = np.unique(keys, return_counts=True)
            best = vals[np.argmax(counts)]
            share = counts.max() / len(keys)
            c = (best // 65536, (best // 256) % 256, best % 256)
            dist = np.linalg.norm(np.array(c) - col)
            if share > 0.5 and dist < 90:
                pal.append(hexs(c))
            else:
                print('snap-skip', m['code'], name, hx, hexs(c), 'share %.2f dist %.0f' % (share, dist))
                pal.append(hx)
        out[m['code']] = pal
    json.dump(out, open(BUILD + 'snapped.json', 'w'), indent=0)


def emblem_mask(m, real_im):
    """Pixel mask of the emblem on the real flag, plus the RGB image and the diff map."""
    code = m['code']
    real = to_rgb_on_gray(real_im)
    mine = to_rgb_on_gray(render(BUILD + 'struct/' + code + '.svg'))
    diff = np.abs(real - mine).max(axis=-1)
    if m.get('key') is not None:
        keys = [np.array([int((m['P'][i][1] if isinstance(i, int) else i)[j:j + 2], 16) for j in (1, 3, 5)], dtype=np.float32) for i in m['key']]
        kd = np.min([np.abs(real - kc).max(axis=-1) for kc in keys], axis=0)
        diff = np.minimum(kd, 255)
    mask = diff > m.get('th', 48)
    if m.get('oval'):
        x0, y0, x1, y1 = boxes_px(m['bb'])[0]
        yy, xx = np.mgrid[0:H, 0:W]
        mask = (((xx - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2 + ((yy - (y0 + y1) / 2) / ((y1 - y0) / 2)) ** 2) <= 1
    boxes = boxes_px(m['bb'])
    if boxes:
        lim = np.zeros_like(mask)
        for x0, y0, x1, y1 in boxes:
            lim[y0:y1, x0:x1] = True
        mask &= lim
    mask = ndimage.binary_opening(mask, iterations=2)
    lab, n = ndimage.label(mask)
    if n:
        sizes = ndimage.sum(mask, lab, range(1, n + 1))
        dt = ndimage.distance_transform_edt(mask)
        thick = ndimage.maximum(dt, lab, range(1, n + 1))
        keep = np.isin(lab, np.nonzero((sizes >= 60) & (np.array(thick) >= m.get('dt', 3.5)))[0] + 1)
        mask = keep
    if m.get('fill'):
        if m['fill'] is not True:
            n_close = int(m['fill'])
            closed = ndimage.binary_closing(np.pad(mask, n_close), iterations=n_close)[n_close:-n_close, n_close:-n_close]
            mask = mask | ndimage.binary_fill_holes(closed)
        mask = ndimage.binary_fill_holes(mask)
    # pick up anti-aliased rims
    soft = ndimage.binary_dilation(mask, iterations=2) & (diff > 16)
    mask = mask | soft
    if boxes:
        mask &= lim
    return mask, real, diff

def extract(meta):
    os.makedirs(OUT + 'emblems', exist_ok=True)
    os.makedirs(OUT + 'flags', exist_ok=True)
    info = json.load(open(BUILD + 'emblems.json')) if os.path.exists(BUILD + 'emblems.json') else {}
    for m in meta:
        code = m['code']
        real_im = render(FI + code + '.svg')
        # reveal thumbnail
        thumb = real_im.resize((320, 240), Image.LANCZOS)
        thumb.save(OUT + 'flags/' + code + '.webp', 'WEBP', quality=88)
        if not m['E']:
            continue
        mask, real, diff = emblem_mask(m, real_im)
        boxes = boxes_px(m['bb'])
        ys, xs = np.nonzero(mask)
        if len(xs) == 0:
            print('EMPTY', code); continue
        pad = 8
        x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad, W)
        y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad, H)
        # downsample so the longest side ends near 400px (sharp enough when drawn large)
        span = max(xs.max() - xs.min(), ys.max() - ys.min()) + 2 * pad
        f = 1 if span <= 420 else 2 if span <= 840 else 4
        x0 -= x0 % f; y0 -= y0 % f
        x1 += (-x1) % f; y1 += (-y1) % f
        x1, y1 = min(x1, W), min(y1, H)
        x1 -= (x1 - x0) % f; y1 -= (y1 - y0) % f
        crop_rgb = real[y0:y1, x0:x1]
        crop_a = mask[y0:y1, x0:x1].astype(np.float32)
        hh, ww = crop_a.shape
        a_small = crop_a.reshape(hh // f, f, ww // f, f).mean(axis=(1, 3))
        prem = (crop_rgb * crop_a[..., None]).reshape(hh // f, f, ww // f, f, 3).sum(axis=(1, 3))
        cnt = crop_a.reshape(hh // f, f, ww // f, f).sum(axis=(1, 3))
        rgb_small = prem / np.maximum(cnt, 1)[..., None]
        rgba = np.dstack([rgb_small, a_small * 255]).clip(0, 255).astype(np.uint8)
        img = Image.fromarray(rgba, 'RGBA')
        img.save(OUT + 'emblems/' + code + '.webp', 'WEBP', quality=90, alpha_quality=95)
        wsum = crop_a.sum()
        avg = (crop_rgb * crop_a[..., None]).sum(axis=(0, 1)) / max(wsum, 1)
        info[code] = {'w': img.width, 'h': img.height, 'avg': hexs(avg),
                      'box': [round(x0 / W, 4), round(y0 / H, 4), round(x1 / W, 4), round(y1 / H, 4)]}
    json.dump(info, open(BUILD + 'emblems.json', 'w'), indent=0)
    print('emblems', len(info))


def checker(w, h, s=10):
    im = Image.new('RGB', (w, h), (220, 220, 220))
    d = ImageDraw.Draw(im)
    for y in range(0, h, s):
        for x in range(0, w, s):
            if (x // s + y // s) % 2:
                d.rectangle([x, y, x + s - 1, y + s - 1], fill=(180, 180, 180))
    return im


def qa(meta, start, count, name):
    info = json.load(open(BUILD + 'emblems.json'))
    cw, ch = 200, 150
    rows = meta[start:start + count]
    sheet = Image.new('RGB', (cw * 4 + 140, ch * len(rows)), (255, 255, 255))
    d = ImageDraw.Draw(sheet)
    for r, m in enumerate(rows):
        code = m['code']
        y = r * ch
        d.text((4, y + 60), code + ' ' + m['name'][:18], fill=(0, 0, 0))
        real = render(FI + code + '.svg', w=cw - 6, h=ch - 6)
        sheet.paste(real, (140, y + 3), real)
        mine = render(BUILD + 'struct/' + code + '.svg', w=cw - 6, h=ch - 6)
        sheet.paste(mine, (140 + cw, y + 3), mine)
        recon = mine.copy()
        if code in info:
            em = Image.open(OUT + 'emblems/' + code + '.webp')
            bg = checker(cw - 6, ch - 6)
            e2 = em.copy(); e2.thumbnail((cw - 6, ch - 6))
            bg.paste(e2, ((cw - 6 - e2.width) // 2, (ch - 6 - e2.height) // 2), e2)
            sheet.paste(bg, (140 + 2 * cw, y + 3))
            ax, ay, ah = m['a']
            bh = ah * (ch - 6); bw = bh * 1.6
            e3 = em.copy(); e3.thumbnail((max(int(bw), 1), max(int(bh), 1)), Image.LANCZOS)
            recon.paste(e3, (int(ax * (cw - 6) - e3.width / 2), int(ay * (ch - 6) - e3.height / 2)), e3)
        sheet.paste(recon, (140 + 3 * cw, y + 3), recon)
    sheet.save(BUILD + name)


if __name__ == '__main__':
    meta = json.load(open(BUILD + 'meta.json'))
    mode = sys.argv[1]
    if mode == 'snap':
        snap(meta)
    elif mode == 'extract':
        only = sys.argv[2:] or None
        extract([m for m in meta if not only or m['code'] in only])
    elif mode == 'qa1':
        sel = [m for m in meta if m['code'] in sys.argv[2:]]
        for i in range(0, len(sel), 20):
            qa(sel, i, 20, 'qafix_%03d.png' % i)
    elif mode == 'qa':
        step = 20
        for i in range(0, len(meta), step):
            qa(meta, i, step, 'qa_%03d.png' % i)
