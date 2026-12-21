"""Extract only the DE440s Type 2 records needed for 1900-2100."""
import hashlib
import struct
import sys
from pathlib import Path

raw = Path(sys.argv[1]).read_bytes()
if hashlib.sha256(raw).hexdigest() != 'c1c7feeab882263fc493a9d5a5b2ddd71b54826cdf65d8d17a76126b260a49f2':
    raise ValueError('Expected the documented JPL DE440s kernel')
summary = (struct.unpack_from('<i', raw, 76)[0] - 1) * 1024
count = int(struct.unpack_from('<d', raw, summary + 16)[0])
out = Path(__file__).resolve().parent.parent / 'public' / 'de440.bin'
with out.open('wb') as target:
    for i in range(count):
        body, center, frame, kind, start, end = struct.unpack_from('<6i', raw, summary + 40 * (i+1))
        if body not in (1, 2, 3, 4, 5, 6, 10, 301, 399):
            continue
        assert (center, frame, kind) == (3 if body in (301,399) else 0, 1, 2)
        _, _, length, n = map(int, struct.unpack_from('<4d', raw, 8 * (end-4)))
        records = []
        for j in range(n):
            pos = (start-1+j*length)*8
            mid, radius = struct.unpack_from('<2d', raw, pos)
            if -36600 <= mid/86400 <= 36950:
                records.append(pos)
        first = struct.unpack_from('<d', raw, records[0])[0] - radius
        # Target, record count, polynomial length, initial TDB second, interval.
        target.write(struct.pack('<III dd', body, len(records), (length-2)//3, first, radius*2))
        for pos in records:
            target.write(raw[pos+16:pos+8*length])
