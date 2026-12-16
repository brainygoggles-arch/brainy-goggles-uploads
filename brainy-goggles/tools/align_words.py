import json,re,subprocess,sys
from pathlib import Path
from pocketsphinx import Decoder
H=Path('/root/faceless-shorts')
for n in ['brain-stops-ignoring','eyelids-quit','spit-stops']:
    P=H/n; S=json.loads((P/'script.json').read_text())
    raw=subprocess.run(['ffmpeg','-v','error','-i',str(P/'take1.mp3'),'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    d=Decoder(samprate=16000,loglevel='FATAL',beam=1e-80,wbeam=1e-60,pbeam=1e-80)
    for w,p in {'ahh':'AA','shampoo':'SH AE M P UW','eyelids':'AY L IH D Z'}.items():
        if d.lookup_word(w) is None: d.add_word(w,p)
    toks=[w for l in S['lines'] for w in l['text'].split()]
    nm=lambda w: re.sub(r"[^a-z0-9']+",'',w.lower())
    sp=[]; mp=[]
    for i,w in enumerate(toks):
        x='a. m.'.split() if nm(w)=='am' else [nm(w)]
        if nm(w)=='am': x=['a.','m.'] if d.lookup_word('a.') and d.lookup_word('m.') else ['ay','em'];
        for q in x:
            if d.lookup_word(q) is None: print('MISSING',q)
            sp.append(q); mp.append(i)
    d.set_align_text(' '.join(sp)); d.start_utt(); d.process_raw(raw,full_utt=True); d.end_utt()
    seg=[s for s in d.seg() if not s.word.startswith(('<','[','+'))]
    got=[re.sub(r'\(\d+\)$','',s.word) for s in seg]
    assert got==sp,(n,len(got),len(sp),got[:20])
    st={}; en={}
    for s,i in zip(seg,mp): st.setdefault(i,s.start_frame/100); en[i]=s.end_frame/100
    (P/'take1.words.txt').write_text(' '.join(f'{toks[i]} {st[i]:.2f}' for i in range(len(toks))))
    (P/'take1.ends.json').write_text(json.dumps([en[i] for i in range(len(toks))]))
    print(n,'aligned',len(toks))
