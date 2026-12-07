"""Original restrained title impact; reproduce with Python stdlib."""
import math
from pathlib import Path
import random
import struct
import wave
rate = 44100
noise = random.Random(576)
values = []
phase = 0.0
for index in range(int(rate * .42)):
    time = index / rate
    phase += 2 * math.pi * (48 + 90 * math.exp(-time * 25)) / rate
    envelope = min(1, time / .002) * math.exp(-time * 14)
    sample = envelope * (.48 * math.sin(phase) + .12 * math.sin(phase * 1.7)) + .055 * noise.uniform(-1, 1) * math.exp(-time * 130)
    values.append(round(max(-1, min(1, sample)) * 32767))
path = Path(__file__).resolve().parents[1] / 'public/assets/audio/intro/case-title-thud.wav'
path.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(path), 'wb') as audio:
    audio.setnchannels(1); audio.setsampwidth(2); audio.setframerate(rate)
    audio.writeframes(b''.join(struct.pack('<h', value) for value in values))
