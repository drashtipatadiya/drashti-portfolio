"""Cuts the screen out of the hand and laptop photos, so moving screens can sit behind them. Run from the project folder."""
from PIL import Image, ImageDraw, ImageFilter
W = 'src/assets/work/'; K = 4
def hole(im, poly, back=(), r=0):
    m = Image.new('L', (im.width * K, im.height * K), 0); d = ImageDraw.Draw(m); s = lambda p: [(x * K, y * K) for x, y in p]
    d.polygon(s(poly), fill=255)
    if r: m = m.filter(ImageFilter.GaussianBlur(r * K * .5)).point(lambda v: 255 if v > 127 else 0); d = ImageDraw.Draw(m)
    for (x0, y0, x1, y1, q) in back: d.rounded_rectangle([x0 * K, y0 * K, x1 * K, y1 * K], q * K, fill=0)
    m = m.resize(im.size, Image.LANCZOS); im.putalpha(Image.eval(m, lambda v: 255 - v)); return im
# the hand. Points were read at double size from (500, 90)
at = lambda x, y: (x / 2 + 500, y / 2 + 90)
v = Image.open(W + 've-cover.webp').convert('RGB'); px = v.load()
for a, b in ((70, 480), (1165, 1370)):  # paint out the two labels at the bottom
    for x in range(a, b):
        t, u = px[x, 744], px[x, 816]
        for y in range(744, 817): k = (y - 744) / 72; px[x, y] = tuple(round(t[i] * (1 - k) + u[i] * k) for i in range(3))
import math
def rounded(c, q):
    out = []
    for i, p in enumerate(c):
        a, b = c[i - 1], c[(i + 1) % 4]; f = lambda e: (p[0] + (e[0] - p[0]) * q / math.dist(p, e), p[1] + (e[1] - p[1]) * q / math.dist(p, e)); s, e = f(a), f(b)
        out += [tuple((1 - t) ** 2 * s[j] + 2 * t * (1 - t) * (p[j] * .82 + (s[j] + e[j]) * .09) + t * t * e[j] for j in (0, 1)) for t in [n / 14 for n in range(15)]]
    return out
f = lambda x, y0, y1, q: (*at(40, y0), *at(x, y1), q / 2)
hole(v, [at(*p) for p in rounded([(90, 88), (675, 92), (750, 1345), (153, 1352)], 112)], [f(161, 594, 712, 46), f(150, 752, 868, 46), f(162, 964, 1064, 46), (*at(296, 104), *at(476, 158), 13)]).save('tools/films/hand.webp', quality=95)
# the laptop, from (470, 280)
at = lambda x, y: (x / 2 + 470, y / 2 + 280)
c = Image.open(W + 'cr-cover.webp').convert('RGB')
hole(c, [at(*p) for p in [(64, 262), (1285, 112), (1285, 1018), (1012, 1029), (735, 971), (690, 970), (130, 1020), (64, 1025)]]).save('tools/films/laptop.webp', quality=95)
