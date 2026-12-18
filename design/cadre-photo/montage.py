import random
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
random.seed(22)
W,H=2400,1700
# 1. fond : parc flou
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
bg=Image.new('RGB',(W,H)); d=ImageDraw.Draw(bg)
stops=[(0,(214,232,226)),(0.30,(150,190,140)),(0.52,(96,140,78)),(0.62,(82,128,58)),(1.0,(52,94,40))]
for y in range(H):
    t=y/H
    for (t0,c0),(t1,c1) in zip(stops,stops[1:]):
        if t0<=t<=t1: d.line([(0,y),(W,y)],fill=lerp(c0,c1,(t-t0)/(t1-t0))); break
feu=Image.new('RGBA',(W,H),(0,0,0,0)); fd=ImageDraw.Draw(feu)
greens=[(46,92,42),(62,118,50),(88,140,60),(34,74,38),(120,160,70),(70,110,45),(140,170,80)]
for i in range(700):
    x=random.uniform(-150,W+150); y=random.gauss(470,200)
    if y>900: continue
    r=random.uniform(50,190); fd.ellipse([x-r,y-r,x+r,y+r],fill=random.choice(greens)+(random.randint(120,220),))
for i in range(6):
    x=random.uniform(0,W); w=random.uniform(25,60); fd.rectangle([x,450,x+w,1000],fill=(78,64,46,170))
for i in range(120):
    x=random.uniform(0,W); y=random.uniform(100,820); r=random.uniform(18,55)
    fd.ellipse([x-r,y-r,x+r,y+r],fill=(245,248,215,random.randint(50,120)))
feu=feu.filter(ImageFilter.GaussianBlur(40))
m=Image.linear_gradient('L').resize((W,H)).point(lambda v: 255 if v<150 else max(0,255-(v-150)*6))  # le feuillage s'efface vers la pelouse
feu.putalpha(ImageChops.multiply(feu.split()[-1],m))
bg=Image.alpha_composite(bg.convert('RGBA'),feu)
noise=Image.effect_noise((W,H),40).convert('L').filter(ImageFilter.GaussianBlur(1.2))
herbe=Image.new('RGBA',(W,H),(30,60,20,0)); herbe.putalpha(ImageChops.multiply(noise.point(lambda v: max(0,v-110)), Image.linear_gradient('L').resize((W,H)).point(lambda v: 0 if v<150 else min(255,(v-150)*3))))
bg=Image.alpha_composite(bg,herbe)
# 2. groupe
g=Image.open('/home/user/exercice-de-priere/design/flyer-viens/assets/groupe-detoure.webp').convert('RGBA')
gx,gy=(W-g.width)//2, H-g.height+45
sh=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(sh).ellipse([gx+40,H-110,gx+g.width-40,H+60],fill=(15,35,10,170)); sh=sh.filter(ImageFilter.GaussianBlur(35))
bg=Image.alpha_composite(bg,sh); bg.alpha_composite(g,(gx,gy))
# 3. cadre 70 x 100 cm (ouverture 42 x 72 cm, bande de 14 cm tout autour)
fr=Image.open('/home/user/souvenirs-viens/cadre-photo-numerique.png').convert('RGBA')
pxcm=9.5; fw,fh=round(70*pxcm),round(100*pxcm)
fr=fr.resize((fw,fh),Image.LANCZOS)
hcx,hcy=gx+1205,gy+845   # haut de l'ouverture un peu au-dessus des deux visages assis
fx=round(hcx-(14+21)*pxcm); fy=round(hcy-(14+36)*pxcm)
ang=-1.5
a=fr.split()[-1]
ep=Image.new('RGBA',fr.size,(222,226,222,255)); ep.putalpha(a)
o=Image.new('RGBA',fr.size,(0,0,0,0)); o.putalpha(a.point(lambda v: v*140//255))
ombre=Image.new('RGBA',(fw+200,fh+200),(0,0,0,0)); ombre.alpha_composite(o,(100,100)); ombre=ombre.filter(ImageFilter.GaussianBlur(24))
rot=lambda im: im.rotate(ang,expand=True,resample=Image.BICUBIC)
fo,fe,ff=rot(ombre),rot(ep),rot(fr)
dx,dy=(ff.width-fw)//2,(ff.height-fh)//2
bg.alpha_composite(fo,(fx-dx-100+16,fy-dy-100+24))
bg.alpha_composite(fe,(fx-dx+6,fy-dy+6))
bg.alpha_composite(ff,(fx-dx,fy-dy))
# 4. la main du jeune homme assis repasse devant le bord du cadre : il le tient
box=(1460,850,1700,1100)
c=g.crop(box); px=c.load(); mk=Image.new('L',c.size,0); mp=mk.load()
for yy in range(c.height):
    for xx in range(c.width):
        r,gg,b,al=px[xx,yy]
        if al>200 and r>b+18 and r>=gg and r<235: mp[xx,yy]=255
mk=mk.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
c.putalpha(mk)
hs=Image.new('RGBA',c.size,(0,0,0,0)); hs.putalpha(mk.point(lambda v: v*110//255)); hs=hs.filter(ImageFilter.GaussianBlur(8))
bg.alpha_composite(hs,(gx+box[0]-6,gy+box[1]+10))
bg.alpha_composite(c,(gx+box[0],gy+box[1]))
out=ImageEnhance.Contrast(bg.convert('RGB')).enhance(1.03)
out.save('cadre-montage.jpg',quality=90); out.resize((W//2,H//2)).save('v.jpg',quality=85)
print('cadre',fx,fy,fw,fh,'bord droit',fx+fw-gx)
