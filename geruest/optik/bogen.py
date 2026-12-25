# Setzt Aufnahmen aus aufnehmen.mjs zu Übersichten zusammen: python geruest/optik/bogen.py <ordner> <ziel.png> <höhe> <spalten> <bild> ...
import sys
from PIL import Image
o,z,h,n,*l=sys.argv[1:]; h=int(h); n=int(n); a=[]
for x in l:
    i=Image.open(f'{o}/{x}.png').convert('RGB'); a.append(i.resize((i.width*h//i.height,h),Image.LANCZOS))
r=[a[i:i+n] for i in range(0,len(a),n)]; m=Image.new('RGB',(max(sum(i.width+16 for i in q)-16 for q in r),len(r)*(h+16)-16),'white')
for y,q in enumerate(r):
    x=0
    for i in q: m.paste(i,(x,y*(h+16))); x+=i.width+16
m.save(z)
