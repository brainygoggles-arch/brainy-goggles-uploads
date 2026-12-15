import json,re,subprocess,numpy as np
from scipy.io import wavfile
SR=24000; LEAD=.12; OUT=1.9
D=[("On Christmas Eve, 1945,","ON *CHRISTMAS EVE | *1945",[(0.03,1.25),(1.39,2.71)]),
("nine children went to sleep in this house.","*NINE CHILDREN | WENT TO SLEEP | IN THIS *HOUSE",[(3.21,5.60)]),
("By morning, five of them had vanished.","BY MORNING | *FIVE OF THEM | HAD *VANISHED",[(6.50,7.07),(7.60,8.97)]),
("In the middle of the night,","IN THE MIDDLE | OF THE *NIGHT",[(9.61,10.75)]),
("their mother, Jennie, woke up.","THEIR MOTHER | *JENNIE | WOKE UP",[(11.01,12.73)]),
("Something had hit the roof.","*SOMETHING | HAD HIT | THE *ROOF",[(13.33,14.73)]),
("She heard it roll...","SHE HEARD | IT *ROLL",[(15.34,16.36)]),
("and then, silence.","AND THEN | *SILENCE",[(16.86,17.31),(17.80,18.51)]),
("So she went back to sleep.","SO SHE WENT | BACK TO *SLEEP",[(19.04,20.60)]),
("Half an hour later, she woke up again.","*HALF AN HOUR LATER | SHE WOKE UP | *AGAIN",[(21.21,23.27)]),
("This time, it was the smoke.","THIS TIME | IT WAS | THE *SMOKE",[(23.83,24.43),(24.77,25.72)]),
("She made it out with her husband, George, and four of the children.","SHE *MADE IT OUT | WITH HER HUSBAND | *GEORGE | AND *FOUR | OF THE CHILDREN",[(26.20,29.20)]),
("The other five were trapped upstairs.","THE OTHER *FIVE | WERE TRAPPED | *UPSTAIRS",[(29.62,31.59)]),
("At least, that's what everyone thought.","AT LEAST | THAT'S WHAT | *EVERYONE THOUGHT",[(32.25,32.85),(33.16,34.29)]),
("George ran for his ladder.","GEORGE RAN | FOR HIS *LADDER",[(34.87,36.31)]),
("It always stood against the house.","IT *ALWAYS STOOD | AGAINST THE HOUSE",[(36.58,38.22)]),
("But not tonight.","BUT *NOT TONIGHT",[(38.72,39.54)]),
("He ran to his trucks.","HE RAN | TO HIS *TRUCKS",[(40.04,41.19)]),
("Both had worked the day before.","BOTH HAD *WORKED | THE DAY BEFORE",[(41.54,42.96)]),
("Now, neither one would start.","NOW | *NEITHER ONE | WOULD START",[(43.26,43.67),(43.81,45.05)]),
("He even tried the rain barrel.","HE EVEN TRIED | THE RAIN *BARREL",[(45.49,46.92)]),
("The water was frozen solid.","THE WATER | WAS *FROZEN SOLID",[(47.38,49.20)]),
("So the house burned to the ground.","SO THE HOUSE | *BURNED | TO THE GROUND",[(49.77,50.50),(50.66,51.73)]),
("But when they searched the ashes,","BUT WHEN THEY | SEARCHED THE *ASHES",[(52.34,53.82)]),
("the five children weren't there.","THE *FIVE CHILDREN | *WEREN'T THERE",[(54.23,55.80)]),
("The police blamed bad wiring.","THE POLICE BLAMED | BAD *WIRING",[(56.37,58.15)]),
("Jennie never believed it.","JENNIE | *NEVER BELIEVED IT",[(58.66,60.17)]),
("She wore black for the rest of her life,","SHE WORE *BLACK | FOR THE REST | OF HER LIFE",[(60.61,62.61)]),
("and the family never stopped looking.","AND THE FAMILY | *NEVER STOPPED | LOOKING",[(62.95,64.87)]),
("Then, more than twenty years later,","THEN | MORE THAN | *TWENTY YEARS LATER",[(65.50,65.88),(66.21,67.82)]),
("a letter came.","A *LETTER CAME",[(68.11,68.86)]),
("Inside was a photo of a young man.","INSIDE WAS | A *PHOTO | OF A YOUNG MAN",[(69.45,71.57)]),
("And on the back, someone had written a name.","AND ON THE *BACK | SOMEONE HAD WRITTEN | A *NAME",[(72.02,72.79),(73.08,74.50)]),
("Louis.","*LOUIS",[(75.19,75.74)]),
("One of the five.","ONE OF | THE *FIVE",[(76.29,77.29)]),
("So if the fire didn't take them...","SO IF | THE *FIRE | DIDN'T TAKE THEM",[(77.87,79.63)]),
("who did?","*WHO DID?",[(80.27,80.85)])]
raw=subprocess.run(['ffmpeg','-v','error','-i','take1.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
x=np.frombuffer(raw,np.float32).astype(np.float64)
segs=[s for d in D for s in d[2]]; CAP=.36; KEEP={8.97:.6,18.51:.45,25.72:.4,34.29:.45,51.73:.55,64.87:.62,74.50:.75,75.74:.5,77.29:.6,79.63:.7}
out=[np.zeros(int(LEAD*SR))]; pos=LEAD; new={}
for i,(a,b) in enumerate(segs):
    pre=min(.05,a); nxt=segs[i+1][0] if i+1<len(segs) else len(x)/SR; gap=nxt-b; g=min(gap,KEEP.get(b,CAP)); tail=min(g*.6,.22) if i+1<len(segs) else gap
    p=x[int((a-pre)*SR):int((b+tail)*SR)].copy(); f=int(.012*SR); p[:f]*=np.linspace(0,1,f); p[-f:]*=np.linspace(1,0,f)
    new[(a,b)]=(pos+pre,pos+pre+b-a); out.append(p); rest=max(0,g-tail-.05) if i+1<len(segs) else 0; out.append(np.zeros(int(rest*SR))); pos+=len(p)/SR+int(rest*SR)/SR
out.append(np.zeros(int(OUT*SR))); y=np.concatenate(out); SPD=1.07; y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f64le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={SPD}','-f','f32le','-'],input=y.tobytes(),capture_output=True,check=True).stdout,np.float32); new={k:(a/SPD,b/SPD) for k,(a,b) in new.items()}; wavfile.write('data/narration.wav',SR,(y/np.abs(y).max()*.95*32767).astype(np.int16))
wt=lambda w:len(re.sub(r'[^A-Za-z0-9]','',w))+(8 if re.search(r'\d{2}',w) else 1.6); words=[]; lines=[]
for i,(text,caps,sg) in enumerate(D):
    W=text.split(); groups=[[]]
    for w in W:
        groups[-1].append(w)
        if len(groups)<len(sg) and (w.endswith(',') or (i==22 and w=='burned')): groups.append([])
    assert len(groups)==len(sg) and all(groups),(i,text,groups)
    for g,s in zip(groups,sg):
        a,b=new[s]; tot=sum(map(wt,g)); t=a
        for w in g: d=(b-a)*wt(w)/tot; words.append(dict(w=w,line=i,s=round(t,3),e=round(t+d,3))); t+=d
    ws=[w for w in words if w['line']==i]; lines.append(dict(i=i,text=text,start=ws[0]['s'],end=ws[-1]['e']))
json.dump(dict(duration=round(len(y)/SR,3),lines=lines),open('data/lines.json','w'),indent=1); json.dump(words,open('data/words.json','w'))
json.dump(dict(title="Five Children Vanished on Christmas Eve #shorts",voice="am_onyx",speed=.95,elevenlabs=dict(voice="True - Crime & Horror Narrator",voice_id="tZssYepgGaQmegsMEXjK",model_id="eleven_v4"),lead=LEAD,outro=OUT,music="none",disclosure="Illustrated reconstruction. Not real footage or photos.",sources=["Smithsonian Magazine, 'What Happened to the Sodder Children' https://www.smithsonianmag.com/history/what-happened-sodder-children-siblings-who-went-up-in-smoke-west-virginia-house-fire-172429802/","Wikipedia, 'Sodder children disappearance' https://en.wikipedia.org/wiki/Sodder_children_disappearance"],lines=[dict(text=a,caps=b) for a,b,_ in D]),open('script.json','w'),indent=1,ensure_ascii=False)
print(len(y)/SR); print(' '.join(f"{l['i']}:{l['start']:.2f}-{l['end']:.2f}" for l in lines))
