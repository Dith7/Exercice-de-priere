"""Assemble la bande son : voix placées sur la chronologie + nappe musicale douce qui baisse sous les voix.

Usage : python3 son.py <dossier du jour>   (lit timeline.json, écrit audio.wav)
"""
import json, os, subprocess, sys

import numpy as np

SR = 44100


def lire(fichier):
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", fichier, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"])
    return np.frombuffer(pcm, dtype=np.float32)


# Accords par ambiance (fréquences en Hz). Sans ambiance : la mineur, fa, do, sol.
N = {"A2": 110.0, "C3": 130.81, "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.0, "A3": 220.0, "B3": 246.94, "C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.0, "A4": 440.0, "G#3": 207.65}
AMBIANCES = {
    None: [["A3", "C4", "E4"], ["F3", "A3", "C4"], ["G3", "C4", "E4"], ["G3", "B3", "D4"]],
    "grave": [["A3", "C4", "E4"], ["F3", "A3", "C4"], ["D3", "F3", "A3"], ["E3", "G#3", "B3"]],
    "transition": [["F3", "A3", "C4"], ["C4", "E4", "G4"], ["D3", "F3", "A3"], ["G3", "B3", "D4"]],
    "espoir": [["C4", "E4", "G4"], ["G3", "B3", "D4"], ["A3", "C4", "E4"], ["F3", "A3", "C4"]],
    "fete": [["C4", "E4", "G4"], ["F3", "A3", "C4"], ["G3", "B3", "D4"], ["C4", "E4", "G4"]],
    "silence": [],
}


def ambiance_a(tl, t):
    """Ambiance de la ligne en cours (ou de la dernière commencée) à l'instant t."""
    amb = None
    for l in tl["lignes"]:
        if l["debut"] - 1.0 <= t:
            amb = l.get("ambiance", amb)
    return amb


def nappe(n, tl, graine=32):
    """Accords tenus, doux et filtrés, qui suivent l'ambiance ; petites notes de harpe quand l'espoir arrive."""
    t = np.arange(n) / SR
    duree_accord = 6.0
    out = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(graine)
    compte = {}
    for k in range(int(n / SR / duree_accord) + 2):
        debut = k * duree_accord
        amb = ambiance_a(tl, debut + 1.0)
        i = compte.get(amb, 0); compte[amb] = i + 1
        if amb == "silence":
            continue
        accord = [N[x] for x in AMBIANCES.get(amb, AMBIANCES[None])[i % 4]]
        a, b = int((debut - 1.5) * SR), int((debut + duree_accord + 1.5) * SR)
        a, b = max(a, 0), min(b, n)
        if a >= b:
            continue
        tt = t[a:b]
        env = np.clip((tt - (debut - 1.5)) / 2.5, 0, 1) * np.clip((debut + duree_accord + 1.5 - tt) / 2.5, 0, 1)
        for f in accord:
            for det in (-0.6, 0.6):
                ph = rng.uniform(0, 2 * np.pi)
                out[a:b] += env * (np.sin(2 * np.pi * (f + det) * tt + ph) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * tt + ph)) / 6
        out[a:b] += env * np.sin(2 * np.pi * accord[0] / 2 * tt) * 0.35
        # Harpe : arpège lent sur l'accord (ambiances transition et espoir)
        if amb in ("transition", "espoir", "fete"):
            force = {"espoir": 0.16, "transition": 0.09, "fete": 0.26}[amb]
            notes = accord + [accord[0] * 2, accord[1] * 2]
            pas = 16 if amb == "fete" else 8
            for j in range(pas):
                t0 = debut + j * duree_accord / pas
                s0, s1 = int(t0 * SR), min(int((t0 + 2.5) * SR), n)
                if s0 >= n or s0 < 0:
                    continue
                f = notes[[0, 1, 2, 3, 4, 3, 2, 1][j % 8]] * 2
                u = t[s0:s1] - t0
                out[s0:s1] += force * np.exp(-u * 2.2) * (np.sin(2 * np.pi * f * u) + 0.3 * np.sin(2 * np.pi * 2 * f * u) * np.exp(-u * 4))
    # filtre passe-bas simple
    y, alpha, acc = np.empty_like(out), 0.12, 0.0
    for i in range(n):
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
    mus = nappe(n, tl) * gain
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
