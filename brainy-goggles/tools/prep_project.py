"""Prepare a fresh brainy-goggles project for the retention rules: no fade from or to black, and captions kept inside the
app's safe zone (x 100-880, CHANNEL.md "Viral fixes" E). Safe to run twice.
  python3 prep_project.py <project>"""
import re, sys
from pathlib import Path
p = Path(sys.argv[1]) / 'src/main.js'; s = p.read_text()
new, n = re.subn(r"const fade = Math\.min\(.*?\);", "const fade = 1;   // retention rule: first frame at full picture, clean loop", s, count=1)
if n: p.write_text(new); print('fade from/to black removed')
elif 'const fade = 1;' in s: print('already prepared')
else: sys.exit('fade line not found in src/main.js: remove the fade from black by hand')
k = Path(sys.argv[1]) / 'src/core/kit.js'; ks = k.read_text()
if 'maxW: 980' in ks: k.write_text(ks.replace('maxW: 980', 'maxW: 680')); print('captions kept inside the safe zone (maxW 680)')
elif 'maxW: 680' in ks: print('captions already inside the safe zone')
else: sys.exit('CAPLOOK maxW not found in src/core/kit.js: keep captions inside x 100-880 by hand')
