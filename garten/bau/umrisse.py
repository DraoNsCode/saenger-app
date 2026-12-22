# Gemeinsames für das Schneiden der Ebenen (22.12.2026, Vorschlag von Claude)
import cv2
import numpy as np
from terrassen_zustand import greifen
import zustand as Z
H, B = Z.H, Z.B

def umriss_gross(bereich, name, m, x, y, s, innen=13, aussen=31):
    """Umriss im großen Ausschnitt suchen (dort ist das Ding deutlich gemalt), dann auf Gartengröße verkleinern."""
    q = Z.lies(bereich, name); g = cv2.resize(m[y:y + s, x:x + s].astype(np.float32), (1024, 1024), interpolation=cv2.INTER_LINEAR); f = greifen(q, (g > .5).astype(np.uint8), innen, aussen); a = np.zeros((H, B), np.float32)
    a[y:y + s, x:x + s] = cv2.resize(f, (s, s), interpolation=cv2.INTER_AREA); return a

def holen(bereich, name, m, x, y, s, voll, abstand=41):
    """Übermaltes kleines Ding an seine Stelle holen, Farbe ringsum wie im Bild."""
    return Z.ausschnitt(Z.lies(bereich, name), x, y, s, s, voll, (cv2.dilate(m.astype(np.float32), np.ones((abstand, abstand), np.uint8)) < .5).astype(np.float32))

def mit_schein(b_, m, schein, farbe=(110, 200, 250)):
    """Ding mit warmem Lichtschein darunter: schein ist die Deckkraft des Lichts (0 bis 1)."""
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .9); s = schein * (1 - a); al = a + s
    return (b_ * a[..., None] + np.array(farbe, np.float32) * s[..., None]) / np.maximum(al, 1e-4)[..., None], al

def lichtfleck(x, y, a, b, kraft):
    yy, xx = np.mgrid[:H, :B]; g = np.exp(-(((xx - x) / a) ** 2 + ((yy - y) / b) ** 2) * 1.6) * kraft; return np.where(g > .012, g, 0).astype(np.float32)
