"""Fabrique les voix d'une vidéo « Parole en Scène » et la chronologie (timeline.json).

Usage : python3 voix.py jour-32.json sortie/
"""
import asyncio, json, os, re, subprocess, sys

import edge_tts

VOIX = {
    "narr": "fr-FR-RemyMultilingualNeural",
    "paul": "fr-FR-HenriNeural",
    "jesus": "fr-FR-HenriNeural",
    "femme": "fr-FR-VivienneMultilingualNeural",
    "deb": "fr-BE-GerardNeural",
    "jeune": "fr-CH-FabriceNeural",
    "jean": ("fr-FR-HenriNeural", "-14%", "-6Hz"),   # l'apôtre Jean, très âgé
}
DEBUT = 1.4          # logo seul au début
PAUSE = 0.45         # entre deux répliques
PAUSE_SCENE = 0.8    # quand la scène change
FIN = 4.5            # tenue de l'écran final après la dernière phrase


def duree(fichier):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", fichier])
    return float(out)


def morceaux(texte, maxi=105, mini=38):
    """Coupe un sous-titre en phrases lisibles ; une phrase trop longue est coupée à la virgule la plus centrale."""
    phrases = [p for p in re.split(r"(?<=[.?!;:»])\s+(?!»)", texte) if p]
    res = []
    for p in phrases:
        while len(p) > maxi:
            virg = [m.end() for m in re.finditer(r",\s", p)]
            mid = len(p) / 2
            cut = min(virg, key=lambda i: abs(i - mid)) if virg else None
            if cut is None or cut < 25 or len(p) - cut < 25:
                mots = p.split(); k = len(mots) // 2
                res.append(" ".join(mots[:k])); p = " ".join(mots[k:])
            else:
                res.append(p[:cut].strip()); p = p[cut:].strip()
        res.append(p)
    fus = []
    for r in res:
        if fus and (len(fus[-1]) < mini or len(r) < mini) and len(fus[-1]) + len(r) + 1 <= maxi:
            fus[-1] += " " + r
        else:
            fus.append(r)
    return fus


async def dire(texte, voix, fichier):
    proxy = os.environ.get("HTTPS_PROXY")
    nom, debit, hauteur = (voix, "+0%", "+0Hz") if isinstance(voix, str) else voix
    await edge_tts.Communicate(texte, nom, rate=debit, pitch=hauteur, proxy=proxy).save(fichier)


async def main(src, dest):
    os.makedirs(dest, exist_ok=True)
    data = json.load(open(src))
    t, scene_prec, lignes = DEBUT, None, []
    for i, l in enumerate(data["lignes"]):
        f = os.path.join(dest, f"l{i:02d}.mp3")
        if not os.path.exists(f) or os.path.getsize(f) == 0:
            await dire(l.get("dire", l["texte"]), VOIX[l["voix"]], f)
        d = duree(f)
        if scene_prec is not None:
            t += PAUSE_SCENE if l["scene"] != scene_prec else PAUSE
        parts = morceaux(l["texte"])
        total = sum(len(p) for p in parts)
        sous, s = [], t
        for p in parts:
            dd = d * len(p) / total
            sous.append({"debut": round(s, 3), "fin": round(s + dd, 3), "texte": p})
            s += dd
        lignes.append({**l, "fichier": f, "debut": round(t, 3), "fin": round(t + d, 3), "sous": sous})
        t += d + l.get("apres", 0)
        scene_prec = l["scene"]
    total = t + data.get("tenue", FIN)
    json.dump({**data, "lignes": lignes, "duree": round(total, 3)}, open(os.path.join(dest, "timeline.json"), "w"), ensure_ascii=False, indent=1)
    print(f"{len(lignes)} répliques, durée {total:.1f} s")


asyncio.run(main(sys.argv[1], sys.argv[2]))
