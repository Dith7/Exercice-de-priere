"""Ajoute l'écran de fin « Parole en Scène » (avec le passage du jour) à une vidéo rendue.

Usage : python3 fin.py <video.mp4> "Colossiens 2 – 1 Thessaloniciens 3" <sortie.mp4>

fin/fin-base.mp4 est l'écran de fin des vidéos d'origine, sans la ligne du passage.
La ligne est redessinée en Inter SemiBold, à la même place, et apparaît en fondu.
La vidéo d'entrée est coupée 1,3 s avant sa fin (avant son fondu au noir), puis enchaînée en fondu de 0,5 s.
"""
import os, subprocess, sys, tempfile

from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
POLICE = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"


def duree(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]))


def ligne(passage, fichier):
    txt = f"{passage} · à lire dans l'app"
    taille, mesure = 30.0, ImageDraw.Draw(Image.new("L", (1, 1)))
    while mesure.textlength(txt, font=ImageFont.truetype(POLICE, taille)) > 656:
        taille -= 0.5
    f = ImageFont.truetype(POLICE, taille)
    ref = ImageFont.truetype(POLICE, 30)
    y = 822 - mesure.textbbox((0, 0), "Éphésiens", font=ref)[1] + (30 - taille) * 0.5
    im = Image.new("RGBA", (720, 1280), (0, 0, 0, 0))
    ImageDraw.Draw(im).text(((720 - mesure.textlength(txt, font=f)) / 2, y), txt, font=f, fill=(203, 236, 236, 255))
    im.save(fichier)


def main(video, passage, sortie):
    with tempfile.TemporaryDirectory() as tmp:
        png = os.path.join(tmp, "ligne.png")
        ligne(passage, png)
        coupe = duree(video) - 1.3
        filtre = (
            f"[0:v]trim=0:{coupe},setpts=PTS-STARTPTS,fps=30,settb=1/30,format=yuv420p[a];"
            "[2:v]format=rgba,fade=t=in:st=0.28:d=0.36:alpha=1[l];"
            "[1:v][l]overlay=0:0:shortest=1,setpts=PTS-STARTPTS,fps=30,settb=1/30,format=yuv420p[b];"
            f"[a][b]xfade=transition=fade:duration=0.5:offset={coupe - 0.5}[v];"
            f"[0:a]atrim=0:{coupe},asetpts=PTS-STARTPTS[x];[1:a]aresample=44100,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS[y];"
            "[x][y]acrossfade=d=0.5[au]"
        )
        subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", os.path.join(ICI, "fin", "fin-base.mp4"), "-loop", "1", "-i", png,
                               "-filter_complex", filtre, "-map", "[v]", "-map", "[au]", "-c:v", "libx264", "-preset", "medium", "-crf", "24",
                               "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", sortie])
    print(sortie, round(duree(sortie), 1), "s")


main(*sys.argv[1:4])
