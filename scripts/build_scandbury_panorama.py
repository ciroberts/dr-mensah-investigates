"""Derive exact overlapping views from the approved master; requires Pillow.

Run from any directory. --check verifies committed files without changing them.
No resampling, perspective transforms, sharpening or generative edits are used.
"""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'public/assets/scenes/001-scandbury-mansion/panorama'
BOXES = {'left': (0, 2, 1280, 722), 'front': (426, 2, 1706, 722), 'right': (892, 2, 2172, 722)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    source = DEST / 'master.png'
    with Image.open(source) as original:
        if original.size != (2172, 724):
            raise ValueError('Approved master must be 2172 x 724; review crop boxes for a different master.')
        master = original.convert('RGB')
    metadata = {'source': 'master.png', 'sha256': hashlib.sha256(source.read_bytes()).hexdigest(),
                'sourceSize': list(master.size), 'perspective': 'unchanged', 'crops': {}}
    for name, box in BOXES.items():
        crop = master.crop(box)
        target = DEST / f'{name}.webp'
        if args.check:
            with Image.open(target) as actual:
                if actual.size != crop.size or ImageChops.difference(actual.convert('RGB'), crop).getbbox():
                    raise ValueError(f'{name} does not exactly match the master crop')
        else:
            crop.save(target, 'WEBP', lossless=True, method=6)
        metadata['crops'][name] = {'file': target.name, 'box': list(box), 'size': list(crop.size)}
    # Adjacent overlaps are 854/814 pixels; the outer pair overlaps by 388.
    # Front framing keeps the intercom tap target fully visible on narrow phones.
    for first, second in [('left', 'front'), ('front', 'right'), ('left', 'right')]:
        offset = BOXES[second][0] - BOXES[first][0]
        with Image.open(DEST / f'{first}.webp') as a, Image.open(DEST / f'{second}.webp') as b:
            if ImageChops.difference(a.convert('RGB').crop((offset, 0, 1280, 720)),
                                     b.convert('RGB').crop((0, 0, 1280 - offset, 720))).getbbox():
                raise ValueError(f'{first}/{second} overlap differs')
    manifest = DEST / 'crops.json'
    if args.check:
        if json.loads(manifest.read_text()) != metadata:
            raise ValueError('Crop manifest differs from source/settings')
    else:
        manifest.write_text(json.dumps(metadata, indent=2) + '\n')
    print('Verified three lossless 1280x720 crops, identical overlapping pixels and source manifest.')


if __name__ == '__main__':
    main()
