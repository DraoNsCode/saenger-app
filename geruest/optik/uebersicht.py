# Vergleichsbilder: je Zeile eine Richtung, je Spalte eine Ansicht. python geruest/optik/uebersicht.py <aufnahmen> <ziel>
import sys
from PIL import Image,ImageDraw,ImageFont
o,z=sys.argv[1:]
F=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',34)
def blatt(name,zeilen,h):
    r=[]
    for t,l in zeilen:
        a=[Image.open(f'{o}/{x}.png').convert('RGB') for x in l]; r.append((t,[i.resize((i.width*h//i.height,h),Image.LANCZOS) for i in a]))
    b=max(sum(i.width+18 for i in q) for _,q in r)+18; m=Image.new('RGB',(b,len(r)*(h+72)+18),'white'); d=ImageDraw.Draw(m)
    for n,(t,q) in enumerate(r):
        y=n*(h+72); d.text((20,y+14),t,font=F,fill='#222'); x=18
        for i in q: m.paste(i,(x,y+66)); x+=i.width+18
    m.save(f'{z}/{name}.webp',quality=84); print(name,m.size)
R=(('Heute','0'),('A  Rotkehlchen durch die ganze App','a'),('B  Altes Liederbuch','b'),('C  Heller Morgen, eine Farbe je Bereich','c'))
blatt('uebersicht-handy',[(t,[f'{x}-handy-{k}' for x in ('lieder','singen','hoeren','aufgabe','ergebnis','garten')]) for t,k in R],844)
blatt('uebersicht-pc',[(t,[f'{x}-pc-{k}' for x in ('lieder','singen','hoeren','ergebnis')]) for t,k in R],470)
blatt('richtung-a',[('A  weitere Ansichten am Handy',[f'{x}-handy-a' for x in ('lied','themen','einstellungen','uebung')]+['lieder-safari-a','hoeren-safari-a','hoeren-klein-a']),('A  weitere Ansichten am PC',[f'{x}-pc-a' for x in ('lied','garten')]),('',[f'{x}-pc-a' for x in ('aufgabe','einstellungen')])],844)
