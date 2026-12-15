from PIL import Image, ImageDraw, ImageFont, ImageFilter
import glob
F=[f for f in glob.glob('fonts/*') if 'lack' in f or '900' in f] or glob.glob('fonts/*'); print(F)
im=Image.open('review/cover/t72.00.jpg').convert('RGB'); W,H=im.size
sh=Image.new('L',(W,H),0); d=ImageDraw.Draw(sh); d.rectangle([0,1330,W,1760],fill=190); sh=sh.filter(ImageFilter.GaussianBlur(130)); im.paste(Image.new('RGB',(W,H),(3,7,8)),(0,0),sh)
def txt(y,t,size,col,glow=None):
    f=ImageFont.truetype(F[0],size); w=ImageDraw.Draw(im).textlength(t,font=f); x=(W-w)/2
    g=Image.new('L',(W,H),0); ImageDraw.Draw(g).text((x,y),t,font=f,fill=255); g=g.filter(ImageFilter.GaussianBlur(18)); im.paste(Image.new('RGB',(W,H),glow or (0,0,0)),(0,0),g.point(lambda v:int(v*.8)))
    ImageDraw.Draw(im).text((x,y),t,font=f,fill=col); print(t,w)
txt(1330,'5 CHILDREN',128,(240,236,228)); txt(1465,'VANISHED',138,(255,176,96),(190,80,20)); txt(1625,'CHRISTMAS EVE, 1945',54,(214,196,180))
im.save('renders/cover.jpg',quality=93)
