import re, sys
# A seamless street-map tile: every road leaves one edge exactly where it
# enters the opposite edge, with the same direction, so tiles join invisibly.
T = 400
W = "#ffffff"
minor = [f"M{x} 0V{T}" for x in range(0, T, 40)] + [f"M0 {y}H{T}" for y in range(0, T, 40)]
# main roads: C curves whose start and end tangents match
major = [
    f"M0 90 C110 55 290 125 {T} 90",          # horizontal road
    f"M0 300 C120 330 280 270 {T} 300",       # horizontal road
    f"M70 0 C40 120 100 280 70 {T}",          # vertical road
    f"M290 0 C320 110 260 290 290 {T}",       # vertical road
    "M70 200 C150 190 210 230 290 200",       # link road
]
river = f"M0 235 C120 205 280 265 {T} 235"
svg = (f"<svg xmlns='http://www.w3.org/2000/svg' width='{T}' height='{T}' viewBox='0 0 {T} {T}'>"
       f"<g fill='none' stroke='{W}' stroke-opacity='0.035' stroke-width='1'>" + "".join(f"<path d='{d}'/>" for d in minor) + "</g>"
       f"<path d='{river}' fill='none' stroke='#ff3b40' stroke-opacity='0.13' stroke-width='10' stroke-linecap='round'/>"
       f"<g fill='none' stroke='{W}' stroke-opacity='0.09' stroke-width='3' stroke-linecap='round'>" + "".join(f"<path d='{d}'/>" for d in major) + "</g>"
       f"<circle cx='180' cy='205' r='13' fill='none' stroke='{W}' stroke-opacity='0.1' stroke-width='3'/>"
       "<g fill='#ff3b40' fill-opacity='0.45'><circle cx='290' cy='112' r='3.5'/><circle cx='72' cy='300' r='3'/></g></svg>").replace('#', '%23')

p = sys.argv[1]
s = open(p, encoding='utf-8').read()
marker = 'FROSTED GLASS (red / black / white)'
head, tail = s.split(marker, 1)
tail = re.sub(r'url\("data:image/svg\+xml,[^"]*"\) 0 0 / 320px 320px repeat',
              f'url("data:image/svg+xml,{svg}") 0 0 / {T}px {T}px repeat', tail, count=1)
open(p, 'w', encoding='utf-8').write(head + marker + tail)
print('ok', f'{T}px' in tail)
