/* La línea. Sale del palo de la B y recorre la página como el tubo de luz del rótulo.
   Cada sección tiene su tramo (el tallo y sus lóbulos); se enciende según bajas y ya no se apaga.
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
    var t = { sec: sec, ruta: ruta, svg: lienzo(sec), dia: sec.dataset.amb === "dia", trazos: [], lleno: quieto, vivo: 0 };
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
      z.t = trazar(pts); dibujar(z.capa, z.t); encender(z.capa, t.lleno || z.lleno ? z.t.L : z.l, z.t.L);
    });
  }
  function llenar(t) { t.lleno = true; t.trazos.forEach(function (z) { z.lleno = true; encender(z.capa, z.t.L, z.t.L); }); t.sec.dispatchEvent(new Event("lineallena")); }

  function paso(ahora) {
    cuadro = 0; var dt = antes ? Math.min((ahora - antes) / 1000, .05) : .016, sigue = false, frente = innerHeight * .74, libre = true;
    antes = ahora;
    tramos.forEach(function (t) {
      if (t.vivo > ahora) { medir(t); sigue = true; } else if (t.vivo) { t.vivo = 0; medir(t); }
      if (t.lleno) return;
      var r = t.sec.getBoundingClientRect(), todos = true;
      if (r.bottom < 0) return llenar(t); // ya ha quedado arriba
      if (t.espera > ahora) { sigue = true; libre = false; }
      if (!libre || r.top > innerHeight) { libre = false; return; }
      t.trazos.forEach(function (z) {
        if (z.lleno) return;
        var falta = longitudEn(z.t, frente - r.top) - z.l;
        if (falta > .5) {
          var va = Math.min(falta, Math.max(falta * (1 - Math.exp(-dt / .3)), 420 * dt)); z.l += va; encender(z.capa, z.l, z.t.L);
          if (falta - va > .5) sigue = true;
        }
        if (z.l >= z.t.L - .5) z.lleno = true; else todos = false;
      });
      if (todos) { llenar(t); sigue = true; } else libre = false;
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
    seguir: function (t, ms) { if (quieto) return medir(t); t.vivo = performance.now() + ms; pedir(); }, // la forma cambia: redibuja mientras dura
    riel: function () { return sonda.offsetWidth; }
  };
};
