"""Assemble la bande son : voix placées sur la chronologie + nappe musicale douce qui baisse sous les voix.

Usage : python3 son.py <dossier du jour>   (lit timeline.json, écrit audio.wav)
"""
import json, os, subprocess, sys

import numpy as np

SR = 44100


def lire(fichier):
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", fichier, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(pcm, dtype=np.float32)


def nappe(n, graine=32):
    """Accords tenus (la mineur, fa, do, sol), sons doux et filtrés."""
    t = np.arange(n) / SR
    accords = [[220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 261.63, 329.63], [196.0, 246.94, 293.66]]
    duree_accord = 8.0
    out = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(graine)
    for k in range(int(n / SR / duree_accord) + 2):
        a, b = int((k * duree_accord - 1.5) * SR), int(((k + 1) * duree_accord + 1.5) * SR)
        a, b = max(a, 0), min(b, n)
        if a >= b:
            continue
        tt = t[a:b]
        env = np.clip((tt - (k * duree_accord - 1.5)) / 2.5, 0, 1) * np.clip(((k + 1) * duree_accord + 1.5 - tt) / 2.5, 0, 1)
        for f in accords[k % len(accords)]:
            for det in (-0.6, 0.6):
                ph = rng.uniform(0, 2 * np.pi)
                out[a:b] += env * (np.sin(2 * np.pi * (f + det) * tt + ph) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * tt + ph)) / 6
        # basse
        f0 = accords[k % len(accords)][0] / 2
        out[a:b] += env * np.sin(2 * np.pi * f0 * tt) * 0.35
    # filtre passe-bas simple
    y, alpha, acc = np.empty_like(out), 0.08, 0.0
    for i in range(0, n, 1):
        acc += alpha * (out[i] - acc)
        y[i] = acc
    return y / (np.max(np.abs(y)) + 1e-9)


def main(dossier):
    tl = json.load(open(os.path.join(dossier, "timeline.json")))
    n = int(tl["duree"] * SR)
    voix = np.zeros(n, dtype=np.float64)
    actif = np.zeros(n, dtype=np.float64)
    for l in tl["lignes"]:
        v = lire(l["fichier"])
        a = int(l["debut"] * SR)
        b = min(a + len(v), n)
        voix[a:b] += v[: b - a]
        actif[a:b] = 1
    # Volume de la musique : plus bas sous les voix, transitions adoucies.
    k = int(0.4 * SR)
    lisse = np.convolve(actif, np.ones(k) / k, mode="same")
    gain = 0.16 - 0.10 * lisse
    t = np.arange(n) / SR
    gain *= np.clip(t / 1.5, 0, 1) * np.clip((tl["duree"] - t) / 1.5, 0, 1)
    mus = nappe(n) * gain
    voix *= 0.95 / (np.max(np.abs(voix)) + 1e-9)
    mix = voix + mus
    mix /= max(1.0, np.max(np.abs(mix)) / 0.97)
    st = np.stack([mix, mix], axis=1).astype(np.float32)
    raw = os.path.join(dossier, "audio.f32")
    st.tofile(raw)
    subprocess.check_call(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", raw, os.path.join(dossier, "audio.wav")])
    os.remove(raw)
    print("audio.wav", round(n / SR, 1), "s")


main(sys.argv[1])
