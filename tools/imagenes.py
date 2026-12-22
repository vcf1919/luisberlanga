"""Genera las fotos publicables (AVIF y WebP) a partir de assets/raw/.
Uso: python3 tools/imagenes.py   (necesita Pillow >= 11 y numpy)

- Iguala balance y contraste para que parezcan de la misma sesión. Nada más.
- Pone la foto de la puerta de día en registro con la fachada de noche
  (homografía sobre el plano del cristal) para que anochezca sin moverse.
"""
import numpy as np
from pathlib import Path
from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
RAW, OUT = RAIZ / "assets/raw", RAIZ / "assets/img"
OUT.mkdir(exist_ok=True)
abrir = lambda n: Image.open(RAW / n).convert("RGB")

def ajustar(im, ganancia=(1, 1, 1), gamma=1.0, negro=0.0, sat=1.0):
    a = np.asarray(im, np.float32) / 255
    a = a * np.array(ganancia, np.float32)
    a = np.clip((a - negro) / (1 - negro), 0, 1) ** gamma
    g = a @ np.array([.2126, .7152, .0722], np.float32)
    a = g[..., None] + (a - g[..., None]) * sat
    return Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))

def guardar(im, nombre, anchos, qa=58, qw=78):
    for w in anchos:
        if w > im.width: continue
        r = im if w == im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(OUT / f"{nombre}-{w}.avif", quality=qa, speed=4)
        r.save(OUT / f"{nombre}-{w}.webp", quality=qw, method=6)

ANCHOS = (640, 960, 1372)
noche = ajustar(abrir("fachada-noche.jpg"), negro=.012)
guardar(noche, "fachada-noche", ANCHOS)
guardar(ajustar(abrir("recepcion.jpg"), (1.035, 1.0, .965), 1.04, .015, .94), "recepcion", ANCHOS)
guardar(ajustar(abrir("sala-espera.jpg"), (.965, 1.0, 1.045), 1.12, .02, .90), "sala-espera", ANCHOS)

# Puerta de día -> perspectiva de la fachada de noche
D = [(208,395),(583,405),(583,1152),(200,1152),(632,532),(873,532),(873,1150),(632,1150),(893,482),(613,482),(407,255),(1005,118)]
N = [(768,315),(976,303),(965,745),(760,718),(1004,383),(1163,378),(1153,769),(996,749),(1178,346),(992,352),(858,248),(1218,124)]
P = [1]*10 + [.6]*2
A = []
for (x, y), (u, v), p in zip(N, D, P):
    A.append([p*c for c in (x, y, 1, 0, 0, 0, -u*x, -u*y, -u)])
    A.append([p*c for c in (0, 0, 0, x, y, 1, -v*x, -v*y, -v)])
H = np.linalg.svd(np.array(A))[2][-1]; H /= H[-1]
S, X0, Y0, X1, Y1 = 1.8, 684, 130, 1270, 790     # recorte en coordenadas de la foto de noche
c = [H[0]/S, H[1]/S, H[0]*X0+H[1]*Y0+H[2], H[3]/S, H[4]/S, H[3]*X0+H[4]*Y0+H[5], H[6]/S, H[7]/S]
k = H[6]*X0 + H[7]*Y0 + 1
dia = abrir("puerta-dia.jpg").transform((round((X1-X0)*S), round((Y1-Y0)*S)), Image.PERSPECTIVE, [v/k for v in c], Image.BICUBIC)
guardar(ajustar(dia, (1.0, 1.0, 1.0), 1.04, .01, .95), "puerta-dia", (640, dia.width))

# Tarjeta para compartir (1200x630)
og = noche.resize((1200, 900), Image.LANCZOS).crop((0, 70, 1200, 700))
og.save(OUT / "og.jpg", quality=84, optimize=True, progressive=True)
