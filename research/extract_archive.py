import zipfile, pathlib, shutil
src = pathlib.Path(r'D:\ds_workplace\程序设计\NeonCourse.zip')
out = pathlib.Path(r'D:\ds_workplace\cpp-exam-workbench\research\extracted')
with zipfile.ZipFile(src) as z:
    for info in z.infolist():
        name = info.filename
        if info.flag_bits & 0x800 == 0:
            try:
                name = name.encode('cp437').decode('utf-8')
            except Exception:
                pass
        if name.startswith('__MACOSX/') or info.is_dir():
            continue
        dest = out / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        with z.open(info) as a, open(dest, 'wb') as b:
            shutil.copyfileobj(a, b)
        print(dest, info.file_size)
