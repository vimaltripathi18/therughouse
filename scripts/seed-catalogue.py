"""One-time import of the supplied media and workbook. Existing content is never overwritten.

Pass the JSON filename list exported by PowerShell Sort-Object Name, matching the
contact sheets used to group the supplied images.
"""
import hashlib
import json
import shutil
import sys
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent
files = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8-sig'))
groups = [
    ('Sage Contour', 'round', [8, 0, 1, 3, 4], 'Sage green'),
    ('Harbour Geometry', 'rectangle', [12, 2, 5, 6, 7, 9], 'Blue, ochre, rust'),
    ('Sienna Border', 'rectangle', [14, 10, 11, 13], 'Rust, sand'),
    ('Crimson Lines', 'rectangle', [15, 16, 18, 24], 'Crimson'),
    ('Olive Passage', 'rectangle', [41, 17, 35, 36], 'Olive green'),
    ('Indigo Garden', 'rectangle', [28, 19, 21, 26], 'Indigo, ochre'),
    ('Petal Nocturne', 'round', [20, 23, 25], 'Rose, burgundy'),
    ('Mosaic Current', 'rectangle', [39, 30, 31, 32], 'Blue, green, rust'),
    ('Forest Grid', 'rectangle', [43, 44, 45], 'Green'),
    ('Lotus Island', 'round', [46, 47, 49], 'Blue, pink, green'),
    ('Clay Horizon', 'rectangle', [55, 48, 50, 56, 57, 58], 'Rose, sand'),
    ('Burgundy Lattice', 'rectangle', [66, 60, 61, 62, 67], 'Burgundy, cream'),
    ('Botanical Fan', 'rectangle', [76, 69, 70, 71, 72], 'Blue, rose, green'),
    ('Leopard Grove', 'round', [81, 73, 74, 75, 77, 96], 'Orange, black'),
    ('Azure Bloom', 'rectangle', [88, 83, 84, 87, 90], 'Blue, cream'),
    ('Dune Ripple', 'rectangle', [86, 91, 94, 95], 'Taupe, sand'),
    ('Ice Petal', 'round', [92, 89, 93, 97, 98], 'Pale blue, black'),
    ('Forest Weave', 'rectangle', [101, 100, 102, 103], 'Forest green, cream'),
    ('Colour Field', 'rectangle', [85, 104, 105, 106, 107], 'Blue, rust, cream'),
]
# Read the workbook's numeric values without requiring a spreadsheet library.
ns = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with zipfile.ZipFile(root / 'Pricelist.xlsx') as book:
    strings = []
    if 'xl/sharedStrings.xml' in book.namelist():
        for si in ET.fromstring(book.read('xl/sharedStrings.xml')).findall('s:si', ns):
            strings.append(''.join(t.text or '' for t in si.findall('.//s:t', ns)))
    tables = {}
    for shape, sheet in [('rectangle', 'sheet1'), ('round', 'sheet2')]:
        rows = []
        for row in ET.fromstring(book.read(f'xl/worksheets/{sheet}.xml')).findall('.//s:row', ns)[1:]:
            values = []
            for cell in row.findall('s:c', ns):
                v = cell.find('s:v', ns)
                value = v.text if v is not None else ''.join(t.text or '' for t in cell.findall('.//s:t', ns))
                values.append(strings[int(value)] if cell.get('t') == 's' and value else value)
            if len(values) < 3: continue
            feet = values[0].split('/')[0].replace("'", '').replace(' ', '').split('×')
            cm = values[0].split('/')[1].upper().replace('CM', '').replace(' ', '').split('×')
            rows.append(dict(id=f'{shape}-{feet[0]}x{feet[1]}', widthCm=int(cm[0]), heightCm=int(cm[1]),
                             shape=shape, label=f"{feet[0]}′ × {feet[1]}′", draftIndia=int(values[1]),
                             draftInternational=int(values[2])))
        tables[shape] = rows

uploads = root / 'public/uploads'
products = root / 'content/products'
collections = root / 'content/collections'
for directory in (uploads, products, collections): directory.mkdir(parents=True, exist_ok=True)
if any(products.glob('*.json')):
    raise SystemExit('Catalogue already exists. Import stopped to preserve edits.')
for index, (name, shape, indices, colour) in enumerate(groups):
    slug = name.lower().replace(' ', '-')
    images, seen = [], set()
    for image_index in indices:
        source = root / files[image_index]
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        if digest in seen: continue
        seen.add(digest)
        filename = f'{slug}-{len(images) + 1}.jpeg'
        shutil.copy2(source, uploads / filename)
        images.append(dict(src=f'/uploads/{filename}', alt=f'{name}, view {len(images) + 1}', isVisualisation=True))
    product = dict(slug=slug, name=name, collection=f'{shape}-rugs',
                   description=f'A {colour.lower()} design with a distinctive pattern. Explore the views and available size options.',
                   images=images, sizes=tables[shape], colours=[c.strip() for c in colour.split(',')],
                   availability='on-request', featured=index < 4, sortOrder=index + 1)
    (products / f'{slug}.json').write_text(json.dumps(product, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
for index, (shape, title, image) in enumerate([('round', 'Round rugs', 'sage-contour'), ('rectangle', 'Rectangular rugs', 'harbour-geometry')]):
    obj = dict(slug=f'{shape}-rugs', name=title, image=f'/uploads/{image}-1.jpeg', sortOrder=index)
    (collections / f'{shape}-rugs.json').write_text(json.dumps(obj, indent=2) + '\n', encoding='utf-8')
video = root / 'WhatsApp Video 2026-12-18 at 9.02.09 AM.mp4'
if video.exists(): shutil.copy2(video, uploads / 'workshop.mp4')
for index in (1, 2):
    clip = root / f'WhatsApp Video 2026-12-18 at 9.02.09 AM ({index}).mp4'
    if clip.exists(): shutil.copy2(clip, uploads / f'workshop-{index + 1}.mp4')
