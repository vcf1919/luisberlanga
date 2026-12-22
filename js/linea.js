/* La línea. Sale del palo de la B y recorre la página como el tubo de luz del rótulo.
   Cada sección tiene su tramo (el tallo y sus lóbulos); la luz va y vuelve con el scroll:
   al bajar avanza y al subir se recoge, siempre a la altura de lo que estás mirando.
   Trazo siempre ortogonal: esquina viva a la izquierda y curva a la derecha, como el monograma. */
window.Linea = function (quieto) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", HALOS = [[52, .016], [43, .02], [35, .026], [28, .034], [22, .045], [16, .06], [11, .085], [7, .13], [3, .22]];
  var d = document, sonda = d.createElement("i"); sonda.className = "sonda"; d.body.appendChild(sonda);
  var tramos = [], cuadro = 0, antes = 0;

  function nodo(t, c, p) { var n = d.createElementNS(NS, t); if (c) n.setAttribute("class", c); p.appendChild(n); return n; }
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }

  // puntos [x, y, radio] -> trazo con esquinas redondeadas, longitud y tabla [longitud, y alcanzada]
  function trazar(p) {
    p = p.filter(function (a, i) { return !i || Math.abs(a[0] - p[i - 1][0]) + Math.abs(a[1] - p[i - 1][1]) > .5; });
    var s = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1), L = 0, x = p[0][0], y = p[0][1], alto = y, tabla = [[0, y]];
    function hasta(nx, ny, l) { L += l; x = nx; y = ny; alto = Math.max(alto, y); tabla.push([L, alto]); }
    for (var i = 1; i < p.length; i++) {
      var a = p[i - 1], b = p[i], c = p[i + 1], r = 0, v = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])], w = [0, 0];
      if (c) {
        w = [Math.sign(c[0] - b[0]), Math.sign(c[1] - b[1])];
        if (v[0] * w[0] + v[1] * w[1] === 0) r = Math.min(b[2] || 0, (Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])) / 2, (Math.abs(c[0] - b[0]) + Math.abs(c[1] - b[1])) / 2);
      }
      var ex = b[0] - v[0] * r, ey = b[1] - v[1] * r;
      s += "L" + ex.toFixed(1) + " " + ey.toFixed(1); hasta(ex, ey, Math.abs(ex - x) + Math.abs(ey - y));
      if (r > .5) {
        var fx = b[0] + w[0] * r, fy = b[1] + w[1] * r;
        s += "A" + r.toFixed(1) + " " + r.toFixed(1) + " 0 0 " + (v[0] * w[1] - v[1] * w[0] > 0 ? 1 : 0) + " " + fx.toFixed(1) + " " + fy.toFixed(1); hasta(fx, fy, Math.PI * r / 2);
      }
    }
    return { d: s, L: L, tabla: tabla };
  }
  function longitudEn(t, y) {
    for (var i = 1; i < t.tabla.length; i++) {
      var a = t.tabla[i - 1], b = t.tabla[i];
      if (b[1] > y) return b[1] > a[1] ? a[0] + (b[0] - a[0]) * Math.max(0, (y - a[1]) / (b[1] - a[1])) : a[0];
    }
    return t.L;
  }

  function lienzo(sec) { var s = d.createElementNS(NS, "svg"); s.setAttribute("class", "linea"); s.setAttribute("aria-hidden", "true"); sec.insertBefore(s, sec.firstChild); return s; }
  function capa(s, dia) {
    var tubo = nodo("path", "tubo", s), g = nodo("g", "encendida", s);
    s.insertBefore(tubo, s.firstChild); // los tubos apagados, siempre por debajo de la luz
    if (!dia) HALOS.forEach(function (h) { var q = nodo("path", "halo", g); q.style.strokeWidth = "calc(var(--tubo) + " + h[0] + "px)"; q.style.opacity = h[1]; });
    nodo("path", "nucleo", g);
    return { svg: s, tubo: tubo, g: g, luz: g.children };
  }
  function dibujar(c, t) { c.tubo.setAttribute("d", t.d); for (var i = 0; i < c.luz.length; i++) c.luz[i].setAttribute("d", t.d); }
  function encender(c, l, L) { c.g.setAttribute("stroke-dasharray", l >= L - .5 ? "none" : l.toFixed(1) + " " + (L + 99).toFixed(0)); c.g.style.visibility = l > .5 ? "visible" : "hidden"; }

  // un tramo; ruta(ayuda) devuelve una lista de trazos, cada uno con sus puntos
  function anadir(sec, ruta) {
    var t = { sec: sec, ruta: ruta, svg: lienzo(sec), dia: sec.dataset.amb === "dia", trazos: [] };
    tramos.push(t); medir(t);
    new ResizeObserver(function () { medir(t); pedir(); }).observe(sec);
    return t;
  }
  function medir(t) {
    var o = t.sec.getBoundingClientRect();
    t.ruta({
      riel: sonda.offsetWidth, W: o.width, H: o.height,
      caja: function (n) { var r = n.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, d: r.right - o.left, b: r.bottom - o.top, w: r.width, h: r.height }; }
    }).forEach(function (pts, i) {
      var z = t.trazos[i] || (t.trazos[i] = { capa: capa(t.svg, t.dia), l: 0 });
      var entero = quieto || (z.fijo && !z.nace) || (z.t && z.l >= z.t.L - .5); // si estaba entero, lo sigue estando con la forma nueva
      z.t = trazar(pts); if (entero) z.l = z.t.L; dibujar(z.capa, z.t); encender(z.capa, z.l, z.t.L);
    });
  }
  function poner(z, l) { if (l >= z.t.L - .5) z.nace = false; if (l !== z.l) { z.l = l; encender(z.capa, l, z.t.L); } }

  function paso(ahora) {
    cuadro = 0; if (quieto) return;
    var dt = antes ? Math.min((ahora - antes) / 1000, .05) : .016, sigue = false, vh = innerHeight, vistos = [];
    // la punta de la luz va al 74 % de la pantalla; al final de la página baja del todo, para llegar al pie
    var frente = vh - Math.max(0, Math.min(vh * .26, d.documentElement.scrollHeight - vh - scrollY));
    antes = ahora;
    tramos.map(function (t) { return t.sec.getBoundingClientRect(); }).forEach(function (r, i) {
      var t = tramos[i];
      if (r.bottom < 0 || r.top > vh) return t.trazos.forEach(function (z) { z.fijo = false; poner(z, r.bottom < 0 ? z.t.L : 0); }); // fuera de la pantalla no hace falta animar
      t.trazos.forEach(function (z) {
        z.meta = longitudEn(z.t, frente - r.top);
        if (z.meta >= z.t.L - .5 && !z.nace) z.fijo = false; // la luz ya ha llegado: vuelve a seguir al scroll
        if (z.fijo) z.meta = z.t.L;
      });
      vistos.push(t);
    });
    // la misma luz recorre los tramos en orden: hacia abajo, uno tras otro; hacia arriba, al revés
    function mover(t, signo) {
      t.trazos.forEach(function (z) {
        var falta = (z.meta - z.l) * signo; if (falta <= .5) return;
        if (z.nace && z.desde > ahora) { sigue = true; return; }
        var va = Math.min(falta, Math.max(falta * (1 - Math.exp(-dt / .3)), (z.nace ? 700 : 420) * dt)); poner(z, z.l + va * signo);
        if (falta - va > .5) sigue = true;
      });
    }
    var libre = true, k;
    for (k = 0; k < vistos.length && libre; k++) {
      if (vistos[k].espera > ahora) { sigue = true; break; }
      mover(vistos[k], 1); libre = vistos[k].trazos.every(function (z) { return z.l >= Math.min(z.meta, z.t.L) - .5; });
    }
    for (libre = true, k = vistos.length - 1; k >= 0 && libre; k--) {
      mover(vistos[k], -1); libre = vistos[k].trazos.every(function (z) { return z.l <= z.meta + .5; });
    }
    tramos.forEach(function (t) {
      var llena = t.trazos.every(function (z) { return z.l >= z.t.L - .5; });
      if (llena !== !!t.llena) { t.llena = llena; t.sec.dispatchEvent(new Event(llena ? "lineallena" : "lineavacia")); }
    });
    if (sigue) pedir(); else antes = 0;
  }
  function pedir() { if (!cuadro) cuadro = requestAnimationFrame(paso); }
  addEventListener("scroll", pedir, { passive: true });
  function todo() { tramos.forEach(medir); pedir(); }
  addEventListener("resize", todo); addEventListener("load", todo); // si el CSS llega tarde, se vuelve a medir
  if (d.fonts) d.fonts.ready.then(todo);

  return {
    anadir: anadir, pedir: pedir, trazar: trazar, capa: function (s) { return capa(lienzo(s)); }, dibujar: dibujar, encender: encender, tramos: tramos,
    medir: medir,
    // un trazo en su propio lienzo, para poder moverlo aparte
    separar: function (t, i) { var c = t.trazos[i].capa, s = lienzo(t.sec); s.appendChild(c.tubo); s.appendChild(c.g); c.svg = s; },
    // un trazo se apaga donde está y vuelve a dibujarse desde el tallo en su sitio nuevo
    apagar: function (t, i, ms) { var c = t.trazos[i].capa; [c.g, c.tubo].forEach(function (n) { n.animate([{ opacity: 0 }], { duration: ms, fill: "forwards" }); }); },
    renacer: function (t, i, ms) {
      var z = t.trazos[i], c = z.capa; [c.g, c.tubo].forEach(function (n) { n.getAnimations().forEach(function (a) { a.cancel(); }); });
      z.fijo = z.nace = true; z.l = 0; z.desde = performance.now() + ms; medir(t); pedir();
      c.tubo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 420, fill: "backwards" });
    },
    riel: function () { return sonda.offsetWidth; }
  };
};
