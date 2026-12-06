"""Prepare the approved 20s exterior bed; requires ffmpeg.

Run: python scripts/prepare_exterior_ambience.py INPUT
The source is preserved. PCM processing makes an exact 19.25s loop with a
750ms equal-power tail/head crossfade and +12dB gain, then encodes MP3 once.
"""
import argparse
import array
import math
from pathlib import Path
import subprocess
import sys
import tempfile
import wave

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', type=Path)
args = parser.parse_args()
output = Path(__file__).resolve().parents[1] / 'public/assets/audio/ambience/exterior-birds-distant-traffic.mp3'
output.parent.mkdir(parents=True, exist_ok=True)


def convert(*arguments):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, arguments)], check=True)


with tempfile.TemporaryDirectory(prefix='mensah-ambience-') as directory:
    work = Path(directory)
    convert('-i', args.source.resolve(), '-ac', 2, '-ar', 48000, '-codec:a', 'pcm_s16le', work / 'source.wav')
    with wave.open(str(work / 'source.wav'), 'rb') as source:
        if source.getnframes() < 960000:
            raise ValueError('This recipe needs the approved source with at least 20 seconds of decoded audio.')
        samples = array.array('h', source.readframes(960000))
        if sys.byteorder != 'little':
            samples.byteswap()
    head, body, tail = samples[:96000], samples[96000:1824000], samples[1824000:1920000]
    crossfade = 36000  # frames, stereo, 750ms at 48kHz
    prefix = 12000
    joined = array.array('h', tail[:prefix * 2])
    for frame in range(crossfade):
        angle = math.pi * .5 * frame / (crossfade - 1)
        for channel in range(2):
            value = tail[(prefix + frame) * 2 + channel] * math.cos(angle) + head[frame * 2 + channel] * math.sin(angle)
            joined.append(round(value))
    joined.extend(head[crossfade * 2:])
    body.extend(joined)
    gain = 10 ** (12 / 20)
    result = array.array('h', (round(value * gain) for value in body))
    assert len(result) == 924000 * 2  # exactly 19.25 seconds
    # Five-millisecond edge ramps avoid a decoder/filter-state click at wrapping.
    for frame in range(240):
        factor = frame / 239
        for channel in range(2):
            first = frame * 2 + channel
            last = (924000 - 1 - frame) * 2 + channel
            result[first] = round(result[first] * factor)
            result[last] = round(result[last] * factor)
    if sys.byteorder != 'little':
        result.byteswap()
    with wave.open(str(work / 'loop.wav'), 'wb') as loop:
        loop.setnchannels(2)
        loop.setsampwidth(2)
        loop.setframerate(48000)
        loop.writeframes(result.tobytes())
    convert('-i', work / 'loop.wav', '-codec:a', 'libmp3lame', '-b:a', '160k', '-map_metadata', '-1', output)
print('Prepared exact 19.25s PCM loop and gapless-tagged MP3:', output)
