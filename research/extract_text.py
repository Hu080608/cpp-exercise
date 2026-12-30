from pathlib import Path
from pptx import Presentation
import fitz
root = Path(r'D:\ds_workplace\cpp-exam-workbench\research')
src = Path(r'D:\ds_workplace\程序设计')
out = root / 'text'
out.mkdir(parents=True, exist_ok=True)
for deck in sorted([p for p in list(src.glob('*.pptx')) + list((root/'extracted'/'NeonCourse').glob('*.pptx')) if not p.name.startswith('~$')]):
    lines=[]; notes_count=0
    pres=Presentation(deck)
    lines.append(f'FILE: {deck.name} | slides: {len(pres.slides)}')
    for i,slide in enumerate(pres.slides,1):
        lines.append(f'\n===== SLIDE {i} =====')
        for shape in slide.shapes:
            if getattr(shape,'has_text_frame',False):
                text=shape.text_frame.text.strip()
                if text: lines.append(text)
            if getattr(shape,'has_table',False):
                for row in shape.table.rows:
                    lines.append(' | '.join(cell.text.replace('\n',' / ') for cell in row.cells))
        if slide.has_notes_slide:
            nt=slide.notes_slide.notes_text_frame.text.strip()
            if nt:
                notes_count+=1; lines.append('[NOTES] '+nt)
    (out/(deck.stem+'.txt')).write_text('\n'.join(lines),encoding='utf-8')
    print(deck.name, len(pres.slides), 'slides', notes_count, 'notes slides', len('\n'.join(lines)), 'chars')
for pdf in (root/'extracted'/'NeonCourse').glob('*.pdf'):
    doc=fitz.open(pdf); parts=[f'FILE: {pdf.name} | pages: {len(doc)}']
    for i,p in enumerate(doc,1):
        parts.append(f'\n===== PAGE {i} =====\n'+p.get_text())
    (out/(pdf.stem+'.txt')).write_text('\n'.join(parts),encoding='utf-8')
    print(pdf.name,len(doc),'pages',sum(len(x) for x in parts),'chars')

