"""Sofia Sans dan kichraytirilgan shrift: «ʻ» va «♯» belgilari qoʻshiladi, nomi OFL talabiga koʻra oʻzgartiriladi."""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
BOR = "U+20-7E,U+A0,U+AB,U+BB,U+B0,U+B7,U+D7,U+E9,U+2BC,U+2013,U+2014,U+2018-201E,U+2026,U+2190-2193,U+2212,U+2116,U+401,U+410-451"
for src, nom in ((sys.argv[1] + '/SofiaSans.ttf', 'YoshlarMatn'), (sys.argv[1] + '/SofiaSansCondensed.ttf', 'YoshlarSarlavha')):
    f = TTFont(src)
    for t in f['cmap'].tables:
        if t.isUnicode() and 0x2018 in t.cmap:
            t.cmap[0x2BB] = t.cmap[0x2018]; t.cmap[0x2BC] = t.cmap[0x2019]; t.cmap[0x266F] = t.cmap[0x23]
    for n in f['name'].names:
        if n.nameID in (1, 3, 4, 6, 16, 25): n.string = nom
    o = subset.Options(); o.layout_features = ['kern', 'liga', 'tnum', 'lnum', 'calt', 'mark', 'locl']; o.flavor = 'woff2'; o.name_IDs = ['*']
    s = subset.Subsetter(o); s.populate(unicodes=subset.parse_unicodes(BOR.replace('U+', '') + ',2BB,266F')); s.subset(f)
    subset.save_font(f, f'web/umumiy/shrift/{nom}.woff2', o); print(nom)
