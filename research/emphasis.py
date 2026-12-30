from pathlib import Path
import re
root=Path(r'D:\ds_workplace\cpp-exam-workbench\research\text')
keys=['重点','考点','必考','常考','高频','易错','难点','易失分','掌握','熟悉','理解','期末','考试','复习']
for p in sorted(root.glob('*.txt')):
    if p.name=='Guide.txt': continue
    s=p.read_text(encoding='utf-8')
    hits=[]
    for i,line in enumerate(s.splitlines(),1):
        if any(k in line for k in keys) and len(line)<250:
            hits.append((i,line.strip()))
    print('\n###',p.name,len(hits))
    for i,l in hits[:28]: print(i, l[:220])
