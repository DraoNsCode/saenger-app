"""Pinselrand für das Bild auf der Ergebnisseite (25.12.2026): python garten/bau/pinselrand.py
Eine Maske: innen deckend, außen laufen breite, weiche Pinselzüge in den dunklen Grund aus (bilder/pinselrand.webp)."""
import os, random
import cv2, numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
G = 1400
random.seed(11)
m = np.zeros((G, G), np.float32)
mitte = G / 2


def zug(x, y, lang, breit, w, st):
    c, s = np.cos(w), np.sin(w)
    lage = np.zeros_like(m)
    n = int(breit / 5)
    for i in range(n):
        q = (i / (n - 1) - 0.5) * breit
        l = lang * (0.86 + 0.14 * random.random()) * (0.8 + 0.2 * (1 - abs(2 * q / breit)) ** 0.5)
        v = (random.random() - 0.5) * lang * 0.05
        a = (int(x + c * (v - l / 2) - s * q), int(y + s * (v - l / 2) + c * q))
        b = (int(x + c * (v + l / 2) - s * q), int(y + s * (v + l / 2) + c * q))
        cv2.line(lage, a, b, st * (0.86 + 0.14 * random.random()), random.choice([6, 8, 9]), cv2.LINE_AA)
    np.maximum(m, lage, out=m)


# Schräge Züge in einer Richtung, wie mit der Hand gewischt: erst blass und weit, dann deckend und enger
for r, st, breit in ((0.445, 0.34, 92), (0.41, 0.66, 104), (0.365, 1.0, 118)):
    R = r * G
    y = -R + breit * 0.4
    while y < R:
        halb = max(0.16 * R, (max(0, R * R - y * y)) ** 0.5)
        lang = 2 * halb * random.uniform(0.93, 1.05)
        w = -0.42 + random.uniform(-0.05, 0.05)
        vx = random.uniform(-0.05, 0.05) * R
        zug(mitte + np.cos(w) * vx - np.sin(w) * y, mitte + np.sin(w) * vx + np.cos(w) * y, lang, breit, w, st)
        y += breit * 0.62
cv2.circle(m, (int(mitte), int(mitte)), int(0.33 * G), 1.0, -1, cv2.LINE_AA)  # der Kern deckt ganz
weich = cv2.GaussianBlur(m, (0, 0), 3.2)
a = cv2.resize(weich, (560, 560), interpolation=cv2.INTER_AREA)
bild = np.zeros((560, 560, 4), np.uint8)
bild[..., 3] = np.clip(a * 255, 0, 255)
Image.fromarray(bild, "RGBA").save(f"{HIER}/../../bilder/pinselrand.webp", quality=40, alpha_quality=70, method=6)
