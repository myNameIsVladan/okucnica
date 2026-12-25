# uzorci materijala za izbor boja: jedna fotografija po materijalu, preračunata u svaku boju iz ponude
import re, numpy as np
from PIL import Image, ImageFilter
S='zajednicko/slike/uzorci/'
kod=open('zajednicko/kuca.js',encoding='utf-8').read()
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
srgb=lambda c:np.where(np.clip(c,0,1)<=.0031308,np.clip(c,0,1)*12.92,1.055*np.clip(c,0,1)**(1/2.4)-.055)
hx=lambda h:lin(np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]))
# isječak osnovne fotografije i jačina teksture
KROJ={'fasada':(.62,.75),'obloga':(.8,1),'krov':(.8,1),'stolarija':(.9,.9)}
for kat,(dio,jac) in KROJ.items():
    blok=re.search(kat+r": \{ naziv.*?\} \}",kod,re.S).group(0)
    boje=re.findall(r"(\w+): \['([^']+)', '(#[0-9a-f]{6})'",blok)
    im=Image.open(f'slike/uzorci/{kat}.png').convert('RGB'); w,h=im.size; cw=w*dio; ch=cw*.6
    if ch>h: ch=h; cw=ch/.6
    im=im.crop((int((w-cw)/2),int((h-ch)/2),int((w+cw)/2),int((h+ch)/2))).resize((300,180),Image.LANCZOS)
    I=lin(np.asarray(im,float)/255)
    # ujednači svjetlo preko uzorka, tekstura ostaje
    sv=lin(np.asarray(im.convert('L').resize((30,18)).filter(ImageFilter.GaussianBlur(7)).resize((300,180),Image.BICUBIC),float)/255); I=I*((sv.mean()/sv)**.85)[...,None]; Y=I@np.array([.2126,.7152,.0722]); R=(Y/Y.mean())[...,None]**jac; K=I/I.mean((0,1))
    for n,ime,h6 in boje:
        t=K if (kat,n)==('obloga','hrast') else R if kat!='obloga' else R*(K/R)**(.45 if n=='orah' else .12)
        Image.fromarray((srgb(t*hx(h6))*255+.5).astype('uint8')).save(f'{S}{kat}-{n}.webp',quality=84)
        print(kat,n,end='; ')
for s,l in {'hrast':[(235,100),(420,345),(342,305)],'orah':[(235,100),(398,352),(862,120)],'gradski':[(230,90),(395,363),(500,360)]}.items():
    im=Image.open(f'proba/slike/stil-{s}.webp').convert('RGB'); k=im.width/1000
    for n,(x,y) in enumerate(l): im.crop((int(x*k),int(y*k),int((x+36)*k),int((y+36)*k))).resize((80,80),Image.LANCZOS).save(f'{S}stil-{s}{n+1}.webp',quality=86)
