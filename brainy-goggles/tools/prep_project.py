"""Prepare a fresh brainy-goggles project for the retention rules: no fade from or to black. Safe to run twice.
  python3 prep_project.py <project>"""
import re, sys
from pathlib import Path
p = Path(sys.argv[1]) / 'src/main.js'; s = p.read_text()
new, n = re.subn(r"const fade = Math\.min\(.*?\);", "const fade = 1;   // retention rule: first frame at full picture, clean loop", s, count=1)
if n: p.write_text(new); print('fade from/to black removed')
elif 'const fade = 1;' in s: print('already prepared')
else: sys.exit('fade line not found in src/main.js: remove the fade from black by hand')
