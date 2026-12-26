"""Unbounded (OFL) dan sayt sarlavhasi uchun kichraytirilgan shrift. OFL talabiga koʻra nomi oʻzgartiriladi: python3 -I sinov/shrift-sayt.py <Unbounded.ttf>"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
f = TTFont(sys.argv[1])
for t in f['cmap'].tables:
    if t.isUnicode():
        t.cmap[0x2BB] = t.cmap[0x2018]; t.cmap[0x2BC] = t.cmap[0x2019]; t.cmap[0x266F] = t.cmap[0x23]
for n in f['name'].names:
    if n.nameID in (1, 3, 4, 6, 16, 25): n.string = 'YoshlarKatta'
o = subset.Options(); o.layout_features = ['kern', 'liga', 'calt', 'locl', 'mark']; o.flavor = 'woff2'; o.name_IDs = ['*']
s = subset.Subsetter(o); s.populate(unicodes=subset.parse_unicodes('20-7E,A0,AB,BB,E9,2BB,2BC,2013,2014,2018-201E,2026,266F,401,410-451')); s.subset(f)
subset.save_font(f, 'web/shrift/YoshlarKatta.woff2', o)
