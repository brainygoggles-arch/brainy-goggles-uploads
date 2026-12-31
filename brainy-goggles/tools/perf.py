"""Sums up brainy-goggles/performance/shorts.json for the performance loop. Reads only; changes nothing.
  python3 brainy-goggles/tools/perf.py"""
import json, sys
from pathlib import Path
from statistics import median
D = json.loads((Path(__file__).resolve().parents[1] / 'performance/shorts.json').read_text())['shorts']
ids = [s['id'] for s in D]
if len(ids) != len(set(ids)): sys.exit('the same video id is in shorts.json twice')
eng = lambda s: 100 * s['final']['engaged'] / s['final']['views']
lpe = lambda s: 100 * s['final']['likes'] / s['final']['engaged']
mid = lambda v: f'{median(v):.1f}' if v else '-'
F = [s for s in D if s.get('final')]; base = [s for s in F if s.get('test') == 'baseline']
E = [s for s in D if s.get('early') and 9 <= s['early']['age_h'] <= 13]
print(f'{len(D)} Shorts, {len(F)} with final numbers, {len(E)} with an early check (9-13 h)')
print('\nFINAL          engaged %  avg viewed %  likes/100 engaged  biggest drop')
for s in F[-12:]: print(f"{s['id']:<13} {eng(s):8.1f} {s['final']['avg_pct']:12.1f} {lpe(s):16.1f}     {s.get('biggest_drop', '-')}   {s['title'][:44]}")
print(f"old Shorts, middle: engaged {mid([eng(s) for s in base])} % | viewed {mid([s['final']['avg_pct'] for s in base])} % | likes/100 engaged {mid([lpe(s) for s in base])}")
if E: print('\nEARLY (9-13 h): middle views', mid([s['early']['views'] for s in E]), '| newest:', E[-1]['title'], E[-1]['early'])
G = [s for s in D if s.get('day1')]
if G: print('\nDAY 1 (14-30 h): middle views', mid([s['day1']['views'] for s in G]), '| best:', max(G, key=lambda s: s['day1']['views'])['title'], max(s['day1']['views'] for s in G))
T = sorted({s['test'] for s in D if s.get('test') not in (None, 'baseline')})
for t in T:
    al = [s for s in D if s.get('test') == t]; fi = [s for s in al if s.get('final')]
    print(f"\nTEST {t}: {len(al)} made, {len(fi)} of 8 with final numbers")
    for o in ('face', 'object'):
        x = [s for s in al if s.get('opening') == o]; y = [eng(s) for s in x if s.get('final')]; print(f'  {o}: {len(x)} made, engaged {mid(y)} % from {len(y)}')
    print(f"  average % viewed: middle {mid([s['final']['avg_pct'] for s in fi if s['final'].get('avg_pct')])} from {len(fi)}")
    if len(fi) >= 8 and base:
        d = median([eng(s) for s in fi]) - median([eng(s) for s in base])
        print(f'  RESULT: {d:+.1f} points against the old Shorts ->', 'KEEP' if d >= 5 else 'DROP' if d <= -5 else 'no clear difference')
    else: print('  too early to decide')
n = {o: sum(s.get('opening') == o for s in D) for o in ('face', 'object')}
print(f"\nNEXT OPENING STYLE: {'object' if n['face'] > n['object'] else 'face'}   (so far: {n})")
V = [s for s in D if s.get('final')]
if len(V) > 3:
    mv = median([s['final']['views'] for s in V]); ml = median([s['final']['likes'] / s['final']['views'] for s in V])
    W = [s['title'] for s in V if s['final']['views'] >= 3 * mv or (s['final']['views'] >= 1000 and s['final']['likes'] / s['final']['views'] >= 3 * ml)]
    print('WINNERS (3x the middle):', W or 'none')
