"""sinov/suratlar.mjs chiqargan PNG larni sayt va ilova uchun WebP qiladi: python3 -I sinov/suratlar.py <papka>"""
import sys, os
from PIL import Image
D = sys.argv[1]; L = Image.LANCZOS; ol = lambda n: Image.open(f'{D}/{n}.png').convert('RGBA')
E, B = 186, 336; V = Image.new('RGBA', (17 * E, 2 * B), (0, 0, 0, 0))
for i in range(17):
    for j, k in enumerate('xk'): V.paste(ol(f'{k}{i}').resize((E, B), L), (i * E, j * B))
V.save('web/umumiy/xorchilar.webp', quality=62, alpha_quality=62, method=6)
for o in ('soprano', 'alt', 'tenor', 'bas'):
    g = ol(o); a = g.getbbox(); g = g.crop((a[0], 0, a[2], g.height)); k = 720 / g.height; g = g.resize((round(g.width * k), 720), L); print(o, g.size); g.save(f'web/rasm/ovoz-{o}.webp', quality=74, alpha_quality=80, method=6)
for o in ('soprano', 'alt', 'tenor', 'bas', 'tun'): ol(f'mato-{o}').convert('RGB').resize((600, 230), L).save(f'web/umumiy/mato-{o}.webp', quality=66, method=6)
ol('jamoa').resize((1600, 827), L).save('web/rasm/jamoa.webp', quality=78, alpha_quality=85, method=6)
for f in ('umumiy/xorchilar', *(f'rasm/ovoz-{o}' for o in ('soprano', 'alt', 'tenor', 'bas')), *(f'umumiy/mato-{o}' for o in ('soprano', 'alt', 'tenor', 'bas', 'tun')), 'rasm/jamoa'): print(f, os.path.getsize(f'web/{f}.webp') // 1024, 'KB')
