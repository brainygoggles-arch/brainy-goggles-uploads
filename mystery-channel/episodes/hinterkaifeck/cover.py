from PIL import Image, ImageDraw, ImageFont, ImageFilter
import glob
F=[f for f in glob.glob('fonts/*') if 'lack' in f or '900' in f] or glob.glob('fonts/*'); print(F)
im=Image.open('review/cover/t62.75.jpg').convert('RGB'); W,H=im.size
sh=Image.new('L',(W,H),0); d=ImageDraw.Draw(sh); d.rectangle([0,1180,W,1700],fill=190); sh=sh.filter(ImageFilter.GaussianBlur(130)); im.paste(Image.new('RGB',(W,H),(3,7,8)),(0,0),sh)
def txt(y,t,size,col,glow=None):
    f=ImageFont.truetype(F[0],size); w=ImageDraw.Draw(im).textlength(t,font=f); x=(W-w)/2
    g=Image.new('L',(W,H),0); ImageDraw.Draw(g).text((x,y),t,font=f,fill=255); g=g.filter(ImageFilter.GaussianBlur(18)); im.paste(Image.new('RGB',(W,H),glow or (0,0,0)),(0,0),g.point(lambda v:int(v*.8)))
    ImageDraw.Draw(im).text((x,y),t,font=f,fill=col); print(t,w)
txt(1215,'HE WAS',138,(235,245,242)); txt(1365,'ALREADY INSIDE?',98,(168,255,240),(60,170,160)); txt(1500,'GERMANY, 1922',56,(170,192,186))
im.save('renders/cover.jpg',quality=93)
