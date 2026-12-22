"""Genera las fotos publicables (AVIF y WebP) a partir de assets/raw/.
Uso: python3 tools/imagenes.py   (necesita Pillow >= 11 y numpy)

- Iguala balance y contraste para que parezcan de la misma sesión. Nada más.
- Saca de la foto de noche la misma fachada de día, con las luces apagadas.
"""
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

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

# La misma fachada, de día y con las luces apagadas. Sale de la propia foto de noche,
# para que al anochecer no se mueva nada: se neutraliza el azul, se quita el reflejo
# cálido y se apagan rótulo, lamas e interior por zonas (coordenadas de la foto original).
def fachada_de_dia(im):
    a = np.asarray(im, np.float32) / 255
    W, H = im.size
    v3 = lambda *c: np.array(c, np.float32)
    lin, des = lambda v: v ** 2.2, lambda v: np.clip(v, 0, 1) ** (1 / 2.2)
    L = lambda v: (v @ v3(.2126, .7152, .0722))[..., None]
    def sm(x, p, q): t = np.clip((x - p) / (q - p), 0, 1); return t * t * (3 - 2 * t)
    def zona(p, s=1.2):
        m = Image.new("L", (W * 2, H * 2)); ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in p], fill=255)
        return np.asarray(m.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(s)), np.float32)[..., None] / 255
    def suave(v, r):
        n = np.arange(-2 * r, 2 * r + 1); g = np.exp(-n * n / (2 * r * r)); g /= g.sum()
        v = np.pad(v, ((2 * r,) * 2, (2 * r,) * 2, (0, 0)), "edge")
        for eje in (0, 1): v = np.apply_along_axis(lambda z: np.convolve(z, g, "valid"), eje, v)
        return v.astype(np.float32)
    def mono(cx, cy, r, g):  # el monograma sin luz, justo donde está el encendido
        k = 16; t = Image.new("L", (W * 2, H * 2)); m = Image.new("L", (int(r * 2.6 * k),) * 2); q = ImageDraw.Draw(m); w = int(g * k)
        U = lambda u, v: ((u + 1.3) * r * k, (v + 1.3) * r * k)
        tr = lambda *p: q.line([U(*z) for z in p], fill=255, width=w)
        q.ellipse([U(-1, -1), U(1, 1)], outline=255, width=w)
        tr((-.37, -.9), (-.37, .5), (.35, .5)); tr((-.05, -.47), (-.05, .95)); tr((-.05, -.47), (.32, -.47)); tr((-.05, 0), (.38, 0))
        q.arc([U(.08, -.51), U(.56, .04)], -90, 90, fill=255, width=w); q.arc([U(.08, -.04), U(.62, .54)], -90, 90, fill=255, width=w)
        t.paste(m.resize((int(r * 5.2),) * 2, Image.LANCZOS), (int((cx - r * 1.3) * 2), int((cy - r * 1.3) * 2)))
        return np.asarray(t.resize((W, H), Image.LANCZOS), np.float32)[..., None] / 255
    x = lin(a); base = L(x); b = L(a); crema = lin(v3(.90, .87, .80))
    # calle: fuera el color de la luz de cada zona, se queda el de las cosas
    calido = np.clip(x[..., :1] / (x[..., 2:] + .01) - .55, 0, 1.5)
    s = suave(x, 45); prop = np.clip(x / (base + 1e-3) / (s / (L(s) + 1e-3) + .02), .5, 1.7) ** .38
    calle = base * prop / L(prop) * v3(1.02, 1, .945) * 3.1 / (1 + .35 * calido); calle /= 1 + calle * .38
    # rótulo
    letras = sm(b, .66, .86) * zona([(200, 262), (866, 190), (866, 258), (200, 314)])
    rotulo = lin(v3(.225, .245, .262)) * (.9 + .5 * np.clip(base * 6, 0, .3)) * (1 - letras) + crema * letras
    # interior: la misma textura, casi sin luz
    nogal = np.clip(zona([(172, 438), (588, 438), (585, 697), (165, 640)]) + zona([(794, 514), (948, 518), (946, 681), (794, 668)]) + zona([(948, 537), (1160, 541), (1157, 650), (948, 632)]), 0, 1)
    d = base * (v3(.99, 1, 1) * (1 - nogal) + v3(1.34, .96, .70) * nogal) * (1 - .35 * sm(b, .75, .95))
    m = d.mean(-1, keepdims=True); d = d / np.maximum(m, 1e-4) * (.1037 * m / (m + .22) + .004)
    halo = np.clip(zona([(806, 534), (928, 534), (928, 656), (806, 656)], 5) + zona([(1002, 552), (1078, 552), (1078, 630), (1002, 630)], 4), 0, 1)
    med = lambda y0, y1, x0, x1: np.median(d[y0:y1, x0:x1].reshape(-1, 3), 0)
    liso = np.where(np.arange(W)[None, :, None] < 965, (med(655, 668, 800, 940) + med(522, 532, 800, 940)) / 2, med(560, 620, 1085, 1140))
    d = d * (1 - halo) + liso * (.8 + .2 * b) * halo
    luces = np.clip(sm(b, .7, .9) * zona([(414, 470), (580, 474), (580, 547), (414, 540)], .8) + mono(867, 594, 47.5, 7) + mono(1040, 591, 28, 4.5), 0, 1)
    d = d * (1 - luces) + crema * .5 * luces
    zr = zona([(97, 262), (1219, 123), (1213, 263), (745, 298), (589, 311), (97, 339)])
    zv = np.clip(zona([(158, 345), (589, 322), (585, 719), (100, 657), (104, 648), (158, 648)]) + zona([(764, 315), (1182, 290), (1168, 775), (752, 735)]), 0, 1)
    o = calle * (1 - zr) + rotulo * zr; o = o * (1 - zv) + d * zv
    return Image.fromarray((des(o) * 255 + .5).astype(np.uint8))
guardar(fachada_de_dia(abrir("fachada-noche.jpg")), "fachada-dia", ANCHOS)

# Tarjeta para compartir (1200x630)
og = noche.resize((1200, 900), Image.LANCZOS).crop((0, 70, 1200, 700))
og.save(OUT / "og.jpg", quality=84, optimize=True, progressive=True)
