"""Build optional GeoNames country packs with Python 3. No network access."""
import gzip
import json
import re
import sys
import tempfile
from pathlib import Path
from zipfile import ZipFile

# Pass allCountries.zip and admin1CodesASCII.txt as downloaded from GeoNames.
root = Path(__file__).resolve().parent.parent
out = root / 'public' / 'places'
out.mkdir(exist_ok=True, parents=True)
regions = {}
for line in Path(sys.argv[2]).read_text().splitlines():
    code, name, *_ = line.split('\t')
    regions[code] = name
sites = {'HSP', 'HSPC', 'CLNC', 'SCH', 'PSTB', 'PO', 'AREA', 'LCTY'}


def rows():
    with ZipFile(sys.argv[1]).open('allCountries.txt') as table:
        for row in table:
            r = row.decode().split('\t')
            if len(r)>=19 and r[17] and (r[6] == 'P' or r[8] == 'US' and (r[6] == 'A' or r[7] in sites)):
                yield [r[i] for i in [1, 2, 4, 5, 7, 8, 10, 14, 17]]


manifest = {}
with tempfile.TemporaryDirectory() as folder:
    tables = {}
    for city, alias, lat, lon, kind, country, region, population, zone in rows():
        if not re.fullmatch('[A-Z]{2}', country) or not city or not zone or abs(float(lat)) >= 90:
            continue
        if country not in tables:
            tables[country] = (Path(folder) / country).open('w')
        area = regions.get(country + '.' + region, '')
        data = [city, alias if alias != city else '', area, lat, lon, zone, kind]
        line = '\t'.join(data).replace('\r', '')
        tables[country].write((population or '0') + '\t' + line + '\n')
    for country, table in sorted(tables.items()):
        table.close()
        def rank(line):
            pop, data = line.split('\t', 1)
            return (not data.rsplit('\t', 1)[1].startswith('PPL'), -int(pop), data)
        lines = sorted(Path(table.name).read_text().split('\n')[:-1], key=rank)
        unique = dict.fromkeys(line.split('\t', 1)[1] for line in lines)
        payload = '\n'.join(unique).encode()
        data = gzip.compress(payload, compresslevel=6, mtime=0)
        (out / (country + '.bin')).write_bytes(data)
        manifest[country] = [len(unique), len(data)]
        if country == 'US':
            print('US populated places:', sum(r.rsplit('\t', 1)[1].startswith('PPL') for r in unique))
if manifest.get('US', [0])[0] < 500000 or sum(v[0] for v in manifest.values()) < 2500000:
    raise ValueError('Incomplete GeoNames export')
(root / 'src' / 'locations' / 'packs.json').write_text(json.dumps(manifest, indent=2) + '\n')
print('US:', manifest['US'], 'other:', sum(v[0] for k, v in manifest.items() if k != 'US'))
