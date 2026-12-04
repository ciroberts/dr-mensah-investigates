"""Reproduce the original 0.72-second intercom cue using only Python stdlib."""
import math
from pathlib import Path
import random
import struct
import wave

rate, duration = 44100, .72
noise = random.Random(12)
samples, lowpass = [], 0.0
for index in range(int(rate * duration)):
    time = index / rate
    envelope = min(time / .008, 1) * min((duration - time) / .045, 1)
    carrier = sum(amplitude * math.sin(2 * math.pi * frequency * time)
                  for amplitude, frequency in [(1, 430), (.24, 860), (.1, 1290)])
    raw = .23 * carrier * (.76 + .24 * math.sin(2 * math.pi * 48 * time)) + .006 * noise.uniform(-1, 1)
    lowpass += .23 * (raw - lowpass)
    samples.append(int(max(-1, min(1, lowpass * envelope)) * 32767))
output = Path(__file__).resolve().parents[1] / 'public/assets/audio/intercom/call-buzzer.wav'
output.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(output), 'wb') as sound:
    sound.setnchannels(1)
    sound.setsampwidth(2)
    sound.setframerate(rate)
    sound.writeframes(b''.join(struct.pack('<h', value) for value in samples))
print(output)
