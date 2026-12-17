from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
base = Path('outputs')
files = sorted(p for p in (base/'MoonMix').rglob('*') if p.is_file())
with ZipFile(base/'MoonMix-WeChat.zip','w',compression=ZIP_DEFLATED,compresslevel=9) as z:
    for file in files: z.write(file, file.relative_to(base).as_posix())
with ZipFile(base/'MoonMix-WeChat.zip') as z:
    assert z.testzip() is None
    for file in files: assert z.read(file.relative_to(base).as_posix())==file.read_bytes()
    assert all('MoonMix/'+p in z.namelist() for p in ('game.js','project.config.json','game.json','README.md','src/play.js','assets/sky.jpg'))
    print('Verified archive, files:',len(z.namelist()))
