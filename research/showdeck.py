from pathlib import Path
import re,sys
root=Path(r'D:\ds_workplace\cpp-exam-workbench\research\text')
name=sys.argv[1]; width=int(sys.argv[2]) if len(sys.argv)>2 else 130
s=(root/name).read_text(encoding='utf-8')
slides=re.split(r'\n===== SLIDE (\d+) =====\n',s)
for i in range(1,len(slides),2):
    body=' | '.join([x.strip() for x in slides[i+1].splitlines() if x.strip()])
    print(slides[i],body[:width])
