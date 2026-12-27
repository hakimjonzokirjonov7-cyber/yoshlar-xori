"""Belgi PNG larini yengillashtiradi (240 rang va 16 xil shaffoflik): node sinov/belgi.mjs && python3 -I sinov/belgi.py"""
import glob, os
import numpy as np
from PIL import Image
for f in glob.glob('web/rasm/belgi-*.png') + glob.glob('android/res/mipmap-*/belgi.png') + glob.glob('android/res/mipmap-*/belgi_orqa.png'):
    i = Image.open(f).convert('RGBA'); a = np.array(i); eski = os.path.getsize(f); al = a[..., 3]
    if (al == 0).any(): a[al < 250, :3] = np.median(a[al >= 250][:, :3], 0)
    q = Image.fromarray(a[..., :3]).quantize(240, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG); n = np.array(q); p = q.getpalette()[:720]; p += [0] * (720 - len(p)); shaffof = [255] * 240
    if (al < 250).any(): # burchaklar: chetdagi rang, 16 pogʻona shaffoflik
        k = (al < 250) & (al > 0); r = np.array(i)[..., :3][k].mean(0).round().astype(int).tolist() if k.any() else [0, 0, 0]; p += r * 16; shaffof += [round(j * 255 / 15) for j in range(16)]; n = np.where(al < 250, 240 + np.round(al / 17).astype(int), n)
    y = Image.fromarray(n.astype(np.uint8), 'P'); y.putpalette(p); y.save(f + '~', 'PNG', optimize=True, transparency=bytes(shaffof))
    if os.path.getsize(f + '~') < eski: os.replace(f + '~', f)
    else: os.remove(f + '~')
