# Zeichen der Stationen (Daniel, 23.12.2026: offen als Ring, „in der Mitte durchsichtig“). Aufruf: python garten/bau/zeichen.py
# Schräg von oben wie der Garten: Deckel als Ellipse, darunter der Rand, Licht von links oben. Mit loch=(rx, ry) wird daraus ein Ring.
# Breiter Ring mit hohem Rand sah aus wie ein Autoreifen, deshalb schmal und flach.
Z='garten/bau/teile/zeichen/'
def knopf(name, rx, ry, h, deckel,rand,licht,loch=None,b=44,H=40):
    cx,cy=b/2,H/2-h/2; k=lambda x,y,a,c:f'cx="{x}" cy="{y}" rx="{a}" ry="{c}"'
    koerper=f'M{cx-rx} {cy}A{rx} {ry} 0 0 1 {cx+rx} {cy}V{cy+h}A{rx} {ry} 0 0 1 {cx-rx} {cy+h}Z'
    d=f'<linearGradient id="d" x1="0.2" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="{deckel[0]}"/><stop offset="1" stop-color="{deckel[1]}"/></linearGradient><linearGradient id="r"><stop offset="0" stop-color="{rand[0]}"/><stop offset="1" stop-color="{rand[1]}"/></linearGradient><filter id="s" x="-40%" y="-40%" width="180%" height="200%"><feGaussianBlur stdDeviation="1.8"/></filter>'
    mk=mo=''
    if loch:
        a,c=loch
        d+=f'<clipPath id="o"><ellipse {k(cx,cy,a,c)}/></clipPath><mask id="m"><rect width="{b}" height="{H}" fill="#fff"/><ellipse {k(cx,cy+h,a,c)} fill="#000" clip-path="url(#o)"/></mask><mask id="n"><rect width="{b}" height="{H}" fill="#fff"/><ellipse {k(cx,cy,a,c)} fill="#000"/></mask>'; mk=' mask="url(#m)"'; mo=' mask="url(#n)"'
    t=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {b} {H}"><defs>{d}</defs>'
    t+=f'<g{mk}><path d="{koerper}" transform="translate(1.2 2.6)" fill="#1a1208" opacity=".42" filter="url(#s)"/></g>'
    t+=f'<path d="{koerper}" fill="url(#r)"{mk}/>'
    t+=f'<ellipse {k(cx,cy,rx,ry)} fill="url(#d)"{mo}/>'
    t+=f'<ellipse {k(cx,cy+.35,rx-.6,ry-.6)} fill="none" stroke="{licht}" stroke-width="1.1"/>'
    if loch: t+=f'<path d="M{cx-a} {cy}A{a} {c} 0 0 0 {cx+a} {cy}" fill="none" stroke="{licht}" stroke-width=".9" opacity=".8"/>'
    open(Z+name+'.svg','w',encoding='utf-8',newline='\n').write(t+'</svg>\n')
# geschafft: nur ein Hauch Grün auf dem Weg, ohne Rand und Schatten (Daniel, 23.12.2026: „Keine grünen Symbole mehr, evtl. nur sehr transparent“)
open(Z + 'geschafft.svg', 'w', encoding='utf-8', newline='\n').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 40"><ellipse cx="22" cy="20" rx="15" ry="10.8" fill="#2f8a35" fill-opacity=".2"/></svg>\n')
knopf('offen',15,10.8,2.6,('#3a3a3a','#151515'),('#111','#000'),'rgba(255,255,255,.2)',(11.6,7.9))
knopf('spaeter',8,5.8,1.5,('#4a453d','#2b2722'),('#26221d','#15120f'),'rgba(255,255,255,.18)',(5.7,3.8))
