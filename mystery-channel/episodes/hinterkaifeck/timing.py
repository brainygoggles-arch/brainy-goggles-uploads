import json,re,subprocess,numpy as np
from scipy.io import wavfile
S=json.load(open('script.json')); SR=24000; LEAD=.12; OUT=1.7
raw=subprocess.run(['ffmpeg','-v','error','-i','take1.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
x=np.frombuffer(raw,np.float32); x=np.concatenate([np.zeros(int(LEAD*SR)),x,np.zeros(int(OUT*SR))])
wavfile.write('data/narration.wav',SR,(x/np.abs(x).max()*.95*32767).astype(np.int16))
# spoken stretches (seconds in the take) per sentence, measured from the real pauses
seg=[[(0.05,3.0)],[(3.71,4.65)],[(5.70,6.30),(6.61,7.72)],[(8.42,9.49),(9.74,10.79)],[(11.44,12.90)],[(13.45,14.97)],[(15.62,16.69)],[(17.30,18.18)],[(18.87,21.70)],[(22.27,24.05)],[(24.63,25.88)],[(26.58,27.29)],[(27.76,29.42)],[(29.87,31.47)],[(32.23,34.75)],[(35.17,36.25)],[(36.87,37.62),(37.86,39.13)],[(39.65,41.40)],[(41.89,43.44)],[(43.82,45.70)],[(46.22,47.30),(47.54,48.92)],[(49.48,51.54)],[(52.09,54.65)],[(55.18,56.43),(56.69,58.02)],[(58.55,60.36)],[(60.77,62.85)]]
sents=[[0,1]]+[[i] for i in range(2,27)]
wt=lambda w:len(re.sub(r'[^A-Za-z0-9]','',w))+(8 if re.search(r'\d{2}',w) else 1.6)
words=[]
for sg,ls in zip(seg,sents):
    W=[(w,i) for i in ls for w in S['lines'][i]['text'].split()]
    groups=[[]]
    for w,i in W:
        groups[-1].append((w,i))
        if w.endswith(',') and len(groups)<len(sg): groups.append([])
    assert len(groups)==len(sg),(W,sg)
    for g,(a,b) in zip(groups,sg):
        tot=sum(wt(w) for w,_ in g); t=a
        for w,i in g:
            d=(b-a)*wt(w)/tot; words.append(dict(w=w,line=i,s=round(t+LEAD,3),e=round(t+d+LEAD,3))); t+=d
lines=[]
for i,l in enumerate(S['lines']):
    ws=[w for w in words if w['line']==i]; lines.append(dict(i=i,text=l['text'],start=ws[0]['s'],end=ws[-1]['e']))
json.dump(dict(duration=round(len(x)/SR,3),lines=lines),open('data/lines.json','w'),indent=1); json.dump(words,open('data/words.json','w'))
print(len(x)/SR); [print(l['i'],l['start'],l['end'],l['text']) for l in lines]
