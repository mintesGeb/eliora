#!/usr/bin/env python3
"""usage: gen_ep.py NN "Song Title" "Subtitle" narration.wav song.wav -> epNN/ep.json + run.sh"""
import sys,os,glob,json,shutil,subprocess
n,title,sub,nar,song=sys.argv[1:6]
R='/home/claude/eliora'; d=f'{R}/ep{n}'; os.makedirs(d,exist_ok=True)
src=glob.glob(f'{R}/episodes/{n}-*')[0]
shutil.copy(f'{src}/narration.txt',d); shutil.copy(f'{src}/lyrics.txt',d)
subprocess.run(['bash',f'{R}/tools/prep_narration.sh',nar,f'{d}/narration_a.wav'],check=True)
shutil.copy(song,f'{d}/song.wav')
pars=[p for p in open(f'{d}/narration.txt').read().split('\n\n') if p.strip()]
wts=[len(p.split()) for p in pars]
sc=[f'scenes/s{i:02d}.jpg' for i in range(1,25)]
tot=sum(wts);acc=0;ps=[];idx=0
for i,w in enumerate(wts):
    acc+=w; end=24 if i==len(wts)-1 else round(24*acc/tot)
    end=max(end,idx+1); ps.append(sc[idx:end]); idx=end
song_sc=[sc[i] for i in (2,3,5,7,9,11,13,15,17,19,21,23)]
out=f'{title} - {sub} - Eliora.mp4'
json.dump(dict(title=title,subtitle=sub,channel='Eliora',narration='narration_a.wav',paragraph_weights=wts,paragraph_scenes=ps,song='song.wav',song_scenes=song_sc,song_repeats=2,lyrics='lyrics.txt',story_text='narration.txt',title_art='title_art.jpg',out=out),open(f'{d}/ep.json','w'),indent=1)
open(f'{d}/run.sh','w').write(f'cd {d} && python3 {R}/tools/build_v2.py ep.json\n')
print(len(pars),'paragraphs',[len(p) for p in ps],out)
