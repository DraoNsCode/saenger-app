"""Rechnet aus werkzeug/symbol.webp alle Fassungen des App-Symbols: python werkzeug/symbol.py (braucht Pillow und numpy)

Das Bild (Daniel, 23.12.2026: „B“) ist mit Z-Image-Turbo (Apache 2.0) gemalt, Seed 23, 1024 x 1024. Eingabe:
Close-up gouache storybook painting filling the entire image to all edges, deep forest green background. Portrait of one
round robin bird, head raised, beak wide open singing with full heart, warm orange breast, golden light, three tiny golden
music notes. Very large bird, simple shapes, no border, no text, no letters.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

WURZEL = Path(__file__).resolve().parent.parent
bild = Image.open(WURZEL / 'werkzeug/symbol.webp').convert('RGB')
N = bild.width


def rund(i, n):
    """Runde Ecken, für den Browser und Geräte, die nichts zuschneiden"""
    maske = Image.new('L', (n * 4, n * 4), 0)
    ImageDraw.Draw(maske).rounded_rectangle((0, 0, n * 4 - 1, n * 4 - 1), n * 0.9, fill=255)
    i = i.resize((n, n), Image.LANCZOS)
    i.putalpha(maske.resize((n, n), Image.LANCZOS))
    return i


def mit_rand(anteil=0.84):
    """Android schneidet bis auf einen Kreis mit 80 % Durchmesser weg. Der Vogel wird kleiner, bleibt aber am unteren Rand
    angeschnitten; oben und an den Seiten geht der Hintergrund weiter."""
    n = round(N * anteil)
    links, oben = (N - n) // 2, N - n
    klein = np.asarray(bild.resize((n, n), Image.LANCZOS))
    voll = np.pad(klein, ((oben, 0), (links, N - n - links), (0, 0)), mode='edge')
    weich = Image.fromarray(voll).filter(ImageFilter.GaussianBlur(28))
    maske = Image.new('L', (N, N), 0)
    ImageDraw.Draw(maske).rectangle((links + 14, oben + 14, links + n - 14, N + 60), fill=255)
    return Image.composite(Image.fromarray(voll), weich, maske.filter(ImageFilter.GaussianBlur(7)))


rund(bild.crop((290, 200, 890, 800)), 48).save(WURZEL / 'icon-48.png', optimize=True)  # Browser-Tab: nur der Kopf
rund(bild, 192).save(WURZEL / 'icon-192.png', optimize=True)
rund(bild, 512).save(WURZEL / 'icon-512.png', optimize=True)
bild.resize((180, 180), Image.LANCZOS).save(WURZEL / 'icon-180.png', optimize=True)  # iPhone rundet selbst
mit_rand().resize((512, 512), Image.LANCZOS).save(WURZEL / 'icon-maskable-512.png', optimize=True)
