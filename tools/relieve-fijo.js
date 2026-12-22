/* Genera las imágenes fijas del relieve (reserva sin WebGL y escaparate de la cita)
   a partir del mismo shader. Uso: node tools/relieve-fijo.js   (necesita Playwright y ImageMagick/cwebp vía Pillow) */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
(async () => {
  const raiz = path.join(__dirname, ".."), b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.setContent("<style>*{margin:0}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas>");
  await p.evaluate(fs.readFileSync(path.join(raiz, "js/relieve.js"), "utf8"));
  await p.evaluate(() => { window.R = Relieve(document.querySelector("canvas")); R.medir(); });
  const base = { x: .62, y: .05, z: 0, enc: 1, piel: 0, dia: 0, zoc: .004, txt: .5, lamas: 14, razon: 1.06 };
  for (const [n, o] of [["lamas", {}], ["lado", { x: .05, y: .12, piel: 1, zoc: 1.6, txt: .66 }], ["frente", { x: .5, y: .5, z: .94, piel: 1, dia: .86, zoc: 1.6, txt: .66 }]]) {
    await p.evaluate(s => { R.pintar(s); R.gl.finish(); }, Object.assign({}, base, o));
    const t = path.join(require("os").tmpdir(), n + ".png"); await p.screenshot({ path: t });
    execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=72,method=6)", t, path.join(raiz, "assets/img/relieve-" + n + ".webp")]);
  }
  await b.close();
})();
