"""Window Seat — original 32-bar seamless Hub score. Run from hub on macOS."""
import subprocess
import tempfile
import wave
import numpy as np

rate, beat = 44100, 0.75
length = int(128 * beat * rate)
mix = np.zeros((length, 2), dtype=np.float32)
rng = np.random.default_rng(883)


def note(at, pitch, gain, decay, voice="keys", pan=0):
    t = np.arange(int(rate * decay * 5.5)) / rate
    w = 2 * np.pi * (440 * 2 ** ((pitch - 69) / 12)) * t
    attack = .009
    if voice == "keys":
        tone = np.sin(w + .43 * np.sin(2*w) * np.exp(-5*t)) + .16*np.sin(2.003*w)
        attack = .023
    elif voice == "bell":
        tone = np.sin(w) + .22*np.sin(3.013*w)*np.exp(-6*t) + .09*np.sin(4.08*w)
    elif voice == "wood":
        tone = np.sin(w) + .34*np.sin(2*w)*np.exp(-12*t) + .15*np.sin(4.13*w)
        attack = .004
    elif voice == "brush":
        tone = np.diff(rng.normal(size=len(t)+1))*.33
    else:
        tone = np.sin(w)+.25*np.sin(2*w)
        attack = .035
    s = tone * gain * (1-np.exp(-t/attack)) * np.exp(-t/decay)
    i = round(at * beat * rate) % length
    y = s[:,None] * np.sqrt([1-pan,1+pan])
    n = min(len(s), length-i)
    mix[i:i+n] += y[:n]
    mix[:len(s)-n] += y[n:]


# Bass + close right-hand voicings. Leave space between phrases.
changes = [(38,57,61,64,66), (37,56,59,64,69), (35,54,57,62,64),
           (33,55,59,62,64), (31,54,57,59,62), (42,57,61,64,69),
           (40,55,59,62,66), (33,55,59,61,64)]
phrases = [
    [74,78,81,76], [73,76], [71,74,78,81], [],
    [83,81,78,74], [73,69], [71,76,78], [73,76],
    [78,81,85], [], [83,78,76,74], [76,73],
    [71,74,81], [78,76,73], [74,71,69], [],
]
for bar in range(32):
    start = bar*4
    bass,*chord = changes[bar%8]
    if bar in (15,31):
        chord = [55,57,62,64]
    note(start,bass,.66,.79,"bass")
    if bar%4 != 3:
        note(start+2.58,bass+12,.32,.31,"bass")
    for j,pitch in enumerate(chord):
        note(start+.03*j,pitch,.29,.83,"keys",-.42+j*.24)
        if bar%4 != 3 and j in (1,3):
            note(start+2.52+.04*j,pitch,.15,.36,"wood",-.35)
    for j,pitch in enumerate(phrases[(bar if bar<16 else bar+8)%16]):
        time = start + [.61,1.08,1.62,2.56][j]
        if bar>=16:
            time += .5 if bar%2 else -.45
        note(time,pitch,.29,.31 if j<2 else .47,"wood" if bar<16 else "keys",.18)
        if j==0 or (j==3 and bar>=16):
            note(time+.012,pitch+12,.063,.43,"bell",-.43)
    if 4<=bar<28:
        for j in range(4):
            note(start+j+.56,0,.045,.041,"brush",.38)
        for j in (1,3):
            note(start+j,62,.16,.048,"wood",-.31)

for delay,amount in [(.076,.065),(.123,.04),(.5625,.098),(1.125,.047)]:
    mix += np.roll(mix[:,::-1],round(delay*rate),axis=0)*amount
mix *= .23 / np.max(np.abs(mix))
print("seconds", length/rate, "RMS dBFS",20*np.log10(np.mean(mix**2)**.5))
with tempfile.TemporaryDirectory() as tmp:
    source=tmp+"/mix.wav"
    with wave.open(source,"wb") as f:
        f.setparams((2,2,rate,0,"NONE","NONE"))
        f.writeframes((mix*32767).astype("<i2").tobytes())
    subprocess.run(["afconvert","-f","m4af","-d","aac","-b","96000",source,"public/window-seat.m4a"],check=True)
