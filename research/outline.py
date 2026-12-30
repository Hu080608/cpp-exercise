from pathlib import Path
import re
root=Path(r'D:\ds_workplace\cpp-exam-workbench\research\text')
OUT=open(r'D:\ds_workplace\cpp-exam-workbench\research\outline.txt','w',encoding='utf-8')
for p in sorted(root.glob('*.txt')):
    if p.name == 'Guide.txt': continue
    s=p.read_text(encoding='utf-8')
    slides=re.split(r'\n===== SLIDE (\d+) =====\n',s)
    OUT.write(f'\n######## {p.name}\n')
    for i in range(1,len(slides),2):
        n=slides[i]; body=slides[i+1].strip().replace('\n',' | ')
        if body: OUT.write(f'{n:>3}: {body[:220]}\n')
OUT.close()
