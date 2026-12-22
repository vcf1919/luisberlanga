(function () {
  "use strict";
  var C = window.CONFIG, d = document, raiz = d.documentElement;
  var $ = function (s, e) { return (e || d).querySelector(s); };
  var $$ = function (s, e) { return Array.prototype.slice.call((e || d).querySelectorAll(s)); };
  var quieto = matchMedia("(prefers-reduced-motion: reduce)");
  var fino = matchMedia("(hover: hover) and (pointer: fine)");
  var ancho = matchMedia("(min-width: 900px)");
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var paso = function (a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  var mez = function (a, b, t) { return a + (b - a) * t; };

  /* ======================= la lámpara (una para toda la página) ======================= */
  // x,y en fracción de ventana. La mueve el puntero; en el móvil, el recorrido lento y el scroll.
  var lampara = { x: .62, y: .3, px: null, py: null };
  if (fino.matches) addEventListener("pointermove", function (e) {
    lampara.px = e.clientX / innerWidth; lampara.py = e.clientY / innerHeight; despertar();
  }, { passive: true });

  var cab = $(".cab"), ySc = scrollY, ambientes = $$("[data-amb]");

  /* ======================= escena: escaparate de lamas -> piel ======================= */
  var escena = $(".escena"), hero = $(".hero"), luz = $(".luz"), rango = $("#mover-luz");
  var titulo = $("h2", luz), canvas = $("canvas", escena), R = window.Relieve ? window.Relieve(canvas) : null;
  var m = {}, sucio = true, visible = true, cuadro = 0, antes = 0, inicio = 0, tocada = false, qAntes = 0;
  var lampX = .62, v = .03, clar = 0, enc = quieto.matches ? 1 : 0;

  function medir() {
    var ch = canvas.clientHeight || innerHeight;
    m = {
      arriba: escena.getBoundingClientRect().top + scrollY, H: ch, vh: innerHeight,
      hero: hero.offsetHeight, zoc: $(".zocalo").offsetHeight, luz: luz.offsetHeight,
      texto: $(".acciones", hero).getBoundingClientRect().bottom - hero.getBoundingClientRect().top,
      titulo: $("h2", luz).offsetTop + $("h2", luz).offsetHeight,
      riel: $(".luz-fija").offsetHeight - (rango.getBoundingClientRect().bottom - rango.getBoundingClientRect().top) / 2 - parseFloat(getComputedStyle($(".riel")).paddingBottom)
    };
    if (R) R.medir();
    sucio = true;
  }

  function nombrarLuz(n) {
    var a = Math.abs(n - 50);
    return a < 12 ? "Luz de frente" : (a > 34 ? "Luz de lado, " : "Luz inclinada, ") + (n < 50 ? "por la izquierda" : "por la derecha");
  }
  function ponerLuz(n) { // 0 lado izquierdo · 50 de frente · 100 lado derecho
    v = lim(n, 0, 1); var e = Math.round(v * 100);
    if (+rango.value !== e) rango.value = e;
    rango.setAttribute("aria-valuetext", nombrarLuz(e));
    sucio = true;
  }

  function pintar(t) {
    cuadro = 0;
    if (!visible || d.hidden) { antes = 0; return; }
    var dt = antes ? Math.min((t - antes) / 1000, .05) : .016; antes = t;
    if (!inicio) inicio = t;
    var S = scrollY - m.arriba, h = lim(S / m.hero, 0, 1.0001);
    var q = lim((S - m.hero) / Math.max(m.luz - m.vh, 1), 0, 1);

    // encendido: una vez, 1,2 s
    if (enc < 1) { var e = lim((t - inicio - 120) / 1200, 0, 1); enc = 1 - Math.pow(1 - e, 3); sucio = true; }

    // escaparate: puntero, o recorrido muy lento en el móvil
    var auto = !quieto.matches && !fino.matches && h < 1;
    var meta = lampara.px !== null && !quieto.matches ? lampara.px : auto ? .5 + .34 * Math.sin(t / 5200 + .4) + h * .15 : .62;
    var dx = meta - lampX;
    if (Math.abs(dx) > .0005) { lampX += dx * (1 - Math.exp(-dt / .75)); sucio = true; }
    if (auto) sucio = true;

    // piel: el scroll lleva la lámpara de lado a frente; si la tocas, mandas tú
    if (q !== qAntes) {
      if (q < .01) tocada = false;
      if (!tocada) ponerLuz(q < .42 ? mez(.03, .16, q / .42) : mez(.16, .5, paso(.42, .84, q)));
      else if (q > .5 && q > qAntes) ponerLuz(mez(v, .5, lim((q - qAntes) / Math.max(.84 - qAntes, .001), 0, 1)));
      qAntes = q; sucio = true;
    }
    var frente = 1 - Math.abs(v * 2 - 1); frente = frente * frente * (3 - 2 * frente);
    var dia = paso(.56, .86, q);

    var cl = dia > .22 || frente > .27, ac = (cl ? 1 : 0) - clar;
    if (Math.abs(ac) > .004) { clar += quieto.matches ? ac : ac * (1 - Math.exp(-dt / .1)); sucio = true; } else clar = cl ? 1 : 0;

    if (sucio || S !== m.S) {
      m.S = S; sucio = false;
      var zocY = 1 - (m.hero - m.zoc - S) / m.H, cruz = paso(.35, .95, h);
      var est = {
        x: mez(lampX, mez(.02, .98, v), cruz),
        y: mez(zocY + .02, mez(1 - m.riel / m.H, .5, frente), cruz),
        z: frente * cruz, enc: enc, piel: paso(.08, .8, h), dia: dia, clara: clar,
        zoc: Math.min(zocY, 1.6), txt: mez(1 - (m.texto - S) / m.H, 1 - m.titulo / m.H, paso(.3, 1, h)),
        lamas: ancho.matches ? 14 : 8, razon: ancho.matches ? 1.06 : 1.09
      };
      if (R) R.pintar(est); else fijas(est);
      titulo.style.opacity = paso(.66, .86, h).toFixed(3); // primero la luz, después el texto
      if (cl !== luz.classList.contains("clara")) { luz.classList.toggle("clara", cl); cabecera(); }
      medirRitmo(dt);
    }
    if (enc < 1 || auto || sucio || Math.abs(ac) > .004 || Math.abs(dx) > .0005) pedir();
    else antes = 0;
  }
  function pedir() { if (!cuadro) cuadro = requestAnimationFrame(pintar); }
  function despertar() { pedir(); }

  // si el móvil no llega, baja la resolución del relieve, nunca la fluidez
  var ritmo = [];
  function medirRitmo(dt) {
    if (!R || dt >= .05 || enc < 1) return;
    ritmo.push(dt);
    if (ritmo.length > 50) { ritmo.sort(function (a, b) { return a - b; }); if (ritmo[25] > .0205) R.bajar(); ritmo = []; }
  }

  // sin WebGL: el mismo relieve, en imágenes fijas
  function fijas(e) {
    var f = $$("img", canvas.parentNode);
    if (!f.length) {
      canvas.hidden = true;
      ["lamas", "lado", "frente"].forEach(function (n) { var i = new Image(); i.alt = ""; i.src = "assets/img/relieve-" + n + ".webp"; canvas.parentNode.appendChild(i); });
      f = $$("img", canvas.parentNode);
    }
    f[0].style.opacity = 1; f[1].style.opacity = e.piel; f[2].style.opacity = e.piel * Math.max(e.z, e.dia);
    f[1].style.transform = v > .5 ? "scaleX(-1)" : "";
    canvas.parentNode.style.filter = e.dia ? "brightness(" + (1 + e.dia * .04) + ")" : "";
  }

  rango.addEventListener("input", function () { tocada = true; ponerLuz(rango.value / 100); pedir(); });
  // también se arrastra la propia superficie
  var asa = $(".luz-fija"), origen = null;
  asa.addEventListener("pointerdown", function (e) { if (e.target === rango || e.button) return; origen = { x: e.clientX, v: v }; });
  addEventListener("pointermove", function (e) {
    if (!origen) return;
    var dx = e.clientX - origen.x; if (!tocada && Math.abs(dx) < 4) return;
    tocada = true; ponerLuz(origen.v + dx / innerWidth * 1.15); pedir();
  }, { passive: true });
  ["pointerup", "pointercancel"].forEach(function (n) { addEventListener(n, function () { origen = null; }); });

  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) pedir(); }).observe(escena);
  d.addEventListener("visibilitychange", function () { if (!d.hidden) { antes = 0; pedir(); } });
  addEventListener("scroll", pedir, { passive: true });
  var tr; addEventListener("resize", function () { clearTimeout(tr); tr = setTimeout(function () { medir(); pedir(); }, 120); });
  medir(); pedir();
  if (d.fonts) d.fonts.ready.then(function () { medir(); pedir(); });


  /* ======================= utilidades de contenido ======================= */
  function el(t, c, h) { var e = d.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; }
  function wa(txt) { return "https://wa.me/" + C.contacto.whatsapp + "?text=" + encodeURIComponent(txt); }
  function alVer(nodo, fn, margen) {
    var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: margen || "0px" }); o.observe(nodo);
  }
  $$("[data-tel]").forEach(function (a) { a.href = "tel:" + C.contacto.telefono.enlace; a.textContent = (a.dataset.tel || "") + C.contacto.telefono.visible; });
  $$("[data-tel2]").forEach(function (a) { a.href = "tel:" + C.contacto.telefono2.enlace; a.textContent = C.contacto.telefono2.visible; });
  $$("[data-wa]").forEach(function (a) { a.href = wa(C.contacto.mensajeValoracion); a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-ir]").forEach(function (a) { a.href = C.clinica.comoLlegar; a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-google]").forEach(function (a) { a.href = C.google.enlace; a.target = "_blank"; a.rel = "noopener"; });
  $("[data-nota]").textContent = C.google.nota + " en Google con " + C.google.resenas + " reseñas";
  $("[data-nota2]").textContent = C.google.nota + " en Google, " + C.google.resenas + " reseñas";
  $("[data-dir]").textContent = C.clinica.direccion; $("[data-loc]").textContent = C.clinica.localidad;
  $("[data-acc]").textContent = C.clinica.accesible; $("[data-prox]").textContent = C.clinica.proximamente;
  C.instagram.forEach(function (n) { var li = el("li"), a = el("a", "", "@" + n); a.href = "https://instagram.com/" + n; a.target = "_blank"; a.rel = "noopener"; li.appendChild(a); $("[data-ig]").appendChild(li); });
  [C.legal.titular, "CIF " + C.legal.cif + ".", C.legal.autorizacion + "."].forEach(function (t) { $("[data-legal]").appendChild(el("p", "", t)); });

  /* ======================= abierto o cerrado, hora de la península ======================= */
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  // Para probar: ?hora=2026-12-22T11:00
  function ahora() {
    var sim = (location.search.match(/[?&]hora=([\dT:-]+)/) || [])[1];
    if (sim) { var p = sim.split("T"), f = new Date(p[0] + "T12:00:00Z"); return { dia: f.getUTCDay(), hm: p[1].slice(0, 5), fecha: p[0] }; }
    var o = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
    var fecha = o.year + "-" + o.month + "-" + o.day;
    return { dia: new Date(fecha + "T12:00:00Z").getUTCDay(), hm: o.hour + ":" + o.minute, fecha: fecha };
  }
  function estado(n) {
    var abre = function (dia, fecha) { return C.festivos.indexOf(fecha) < 0 && C.horario[dia]; };
    var hoy = abre(n.dia, n.fecha);
    if (hoy && n.hm >= hoy[0] && n.hm < hoy[1]) return { abierto: true, texto: "Abierto hasta las " + hoy[1] };
    if (hoy && n.hm < hoy[0]) return { abierto: false, texto: "Cerrado, abrimos hoy a las " + hoy[0] };
    for (var i = 1; i < 30; i++) {
      var f = new Date(n.fecha + "T12:00:00Z"); f.setUTCDate(f.getUTCDate() + i);
      var h = abre(f.getUTCDay(), f.toISOString().slice(0, 10));
      if (h) return { abierto: false, texto: "Cerrado, abrimos " + (i === 1 ? "mañana" : (i > 6 ? "el " + f.getUTCDate() + "/" + (f.getUTCMonth() + 1) : "el " + DIAS[f.getUTCDay()])) + " a las " + h[0] };
    }
    return { abierto: false, texto: "Cerrado" };
  }
  function ponerEstado() {
    var e = estado(ahora());
    $$("[data-estado]").forEach(function (n) { n.textContent = e.texto; n.dataset.abierto = e.abierto ? "si" : "no"; });
  }
  ponerEstado(); setInterval(ponerEstado, 30000);

  /* ======================= qué te preocupa ======================= */
  var lista = $(".lista"), casos = [];
  C.preocupaciones.forEach(function (c, i) {
    var li = el("li", "caso"), h = el("h3"), b = el("button", "", c.nombre), det = el("div", "detalle"), w = el("div");
    b.type = "button"; b.id = "caso-" + i; det.id = "detalle-" + i; b.setAttribute("aria-controls", det.id); det.setAttribute("role", "region"); det.setAttribute("aria-labelledby", b.id);
    w.appendChild(el("p", "t3 frase", c.frase));
    var dl = el("dl"), a = el("div"), v2 = el("div");
    a.appendChild(el("dt", "", "Qué se puede hacer")); c.tratamientos.forEach(function (t) { a.appendChild(el("dd", "", t)); });
    v2.appendChild(el("dt", "", "Quién lo valora")); v2.appendChild(el("dd", "", c.valora));
    dl.appendChild(a); dl.appendChild(v2); w.appendChild(dl); det.appendChild(w); h.appendChild(b); li.appendChild(h); li.appendChild(det); lista.appendChild(li);
    casos.push(li);
    b.addEventListener("click", function () { abrir(!ancho.matches && li.classList.contains("abierta") ? -1 : i); });
    b.addEventListener("focus", function () { if (ancho.matches && b.matches(":focus-visible")) abrir(i); });
    var espera; li.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && ancho.matches) espera = setTimeout(function () { abrir(i); }, 110); });
    li.addEventListener("pointerleave", function () { clearTimeout(espera); });
  });
  function abrir(n) {
    casos.forEach(function (li, i) { li.classList.toggle("abierta", i === n); $("button", li).setAttribute("aria-expanded", i === n); });
    if (n < 0) return;
    var li = casos[n], alto = $(".detalle", li).firstChild.offsetHeight + 24, tope = lista.offsetHeight;
    var y = lim(li.offsetTop, 0, Math.max(tope - alto, 0));
    li.style.setProperty("--sube", y - li.offsetTop + "px");
    lista.style.setProperty("--foco-y", Math.min(y, li.offsetTop) + "px");
    lista.style.setProperty("--foco-h", Math.max(y + alto, li.offsetTop + li.offsetHeight) - Math.min(y, li.offsetTop) + "px");
  }
  abrir(0);
  function reabrir() { abrir(casos.findIndex(function (c) { return c.classList.contains("abierta"); })); }
  addEventListener("resize", reabrir); if (d.fonts) d.fonts.ready.then(reabrir);

  /* ======================= cuatro preguntas ======================= */
  C.preguntas.forEach(function (x) { var p = el("div", "par"); p.appendChild(el("dt", "", x.p)); p.appendChild(el("dd", "", x.r)); $(".preguntas dl").appendChild(p); });

  /* ======================= quién te ve ======================= */
  var marq = $(".marquesina");
  C.equipo.filter(function (p) { return p.visible; }).forEach(function (p) {
    var a = el("article", "persona" + (p.foto ? " con-foto" : "")), h = el("h3", "rotulo");
    h.setAttribute("aria-label", p.nombre);
    p.rotulo.forEach(function (l) { var s2 = el("span", "", l); s2.setAttribute("aria-hidden", "true"); h.appendChild(s2); });
    a.appendChild(h);
    if (p.foto) { var im = new Image(); im.src = p.foto; im.alt = "Retrato de " + p.nombre; im.loading = "lazy"; a.appendChild(im); }
    var pie = el("div", "persona-pie"), t = el("div");
    pie.appendChild(el("p", "t3", p.especialidad));
    p.datos.forEach(function (x) { t.appendChild(el("p", "menor", x)); });
    if (p.cita) { var q2 = el("blockquote", "", "“" + p.cita + "”"); if (p.datos.length) q2.style.marginTop = "1rem"; t.appendChild(q2); }
    pie.appendChild(t); a.appendChild(pie); marq.appendChild(a);
  });
  var cab2 = el("div", "cabina persona-pie"); cab2.appendChild(el("p", "t3", C.cabina.titulo)); cab2.appendChild(el("p", "t3", C.cabina.nombres)); marq.appendChild(cab2);
  var rotulos = $$(".rotulo");

  /* ======================= Beauty Concept y tarjeta ======================= */
  C.beauty.servicios.forEach(function (s2) { $("[data-servicios]").appendChild(el("li", "", s2)); });
  var tarjeta = $(".tarjeta"), ops = $("[data-importes]"), btnRegalo = $("[data-regalo]");
  function importe(t) {
    $(".importe", tarjeta).textContent = t === C.beauty.otroImporte ? "El importe que quieras" : t;
    btnRegalo.href = wa(C.contacto.mensajeRegalo.replace("{importe}", t === C.beauty.otroImporte ? "otro importe" : t));
  }
  C.beauty.importes.concat(C.beauty.otroImporte).forEach(function (t, i) {
    var l = el("label", "opcion"), r = el("input"); r.type = "radio"; r.name = "importe"; r.value = t; r.checked = i === 0;
    r.addEventListener("change", function () { importe(t); }); l.appendChild(r); l.appendChild(el("span", "", t)); ops.appendChild(l);
  });
  importe(C.beauty.importes[0]);
  var tj = { x: .2, y: .15, mx: .2, my: .15, tocando: false };
  tarjeta.addEventListener("pointermove", function (e) {
    var r = tarjeta.getBoundingClientRect(); tj.mx = (e.clientX - r.left) / r.width; tj.my = (e.clientY - r.top) / r.height; tj.tocando = true; pedirDia();
  }, { passive: true });
  tarjeta.addEventListener("pointerleave", function () { tj.tocando = false; pedirDia(); });

  /* ======================= la clínica: anochece con el scroll ======================= */
  var noche = $(".anochecer"), plano = $(".plano");

  /* ======================= sombras y anochecer, un solo bucle ======================= */
  var pend = 0;
  function pedirDia() { if (!pend) pend = requestAnimationFrame(dibujarDia); }
  function dibujarDia() {
    pend = 0; var vh = innerHeight, vw = innerWidth, sigue = false;
    // rótulo: el canto se ve distinto según pasas por debajo
    if (!quieto.matches) rotulos.forEach(function (r) {
      var b = r.getBoundingClientRect(); if (b.bottom < -80 || b.top > vh + 80) return;
      var y = (b.top + b.height / 2) / vh;
      r.style.setProperty("--sy", (lim((y - .28) * 1.7, -.75, 1)).toFixed(2));
      r.style.setProperty("--sx", (.95 - Math.abs(y - .28) * .35).toFixed(2));
    });
    // tarjeta: la luz la pone el puntero; si no, el paso del scroll
    var t = tarjeta.getBoundingClientRect();
    if (t.bottom > 0 && t.top < vh) {
      if (!tj.tocando) { var p = lim((vh - t.top) / (vh + t.height), 0, 1); tj.mx = quieto.matches ? .2 : mez(-.1, 1.1, p); tj.my = .22; }
      var k = quieto.matches ? 1 : .09; tj.x += (tj.mx - tj.x) * k; tj.y += (tj.my - tj.y) * k;
      if (Math.abs(tj.mx - tj.x) + Math.abs(tj.my - tj.y) > .002) sigue = true;
      tarjeta.style.setProperty("--tx", tj.x.toFixed(3)); tarjeta.style.setProperty("--ty", tj.y.toFixed(3));
    }
    // fachada
    if (!quieto.matches) {
      var n = noche.getBoundingClientRect();
      if (n.bottom > 0 && n.top < vh * 1.2) {
        var a = lim(-n.top / (n.height - vh), 0, 1), W = Math.max(vh, vw * .75) * 4 / 3, medio = vw / 2 / W;
        var c1 = paso(.02, .15, a), c2 = paso(.12, .3, a), hora = function (d2, az, no) { return Math.round(mez(mez(d2, az, c1), no, c2)); }; // día, azul del ladrillo al anochecer, noche
        plano.parentNode.style.setProperty("--cielo", "rgb(" + [hora(233, 98, 11), hora(234, 126, 18), hora(230, 172, 32)] + ")");
        plano.style.setProperty("--n", paso(.07, .6, a).toFixed(3));
        plano.style.setProperty("--b", mez(1, .3, paso(.05, .6, a)).toFixed(3));
        plano.style.setProperty("--d", (1 - paso(.36, .7, a)).toFixed(3));
        plano.style.setProperty("--foco", (lim(mez(.712, .47, paso(.55, 1, a)), medio, 1 - medio) * 100).toFixed(2) + "%");
      }
    }
    cabecera(); if (sigue) pedirDia();
  }

  /* ======================= cabecera ======================= */
  var enlaces = $$('.cab nav a, .barras a');
  function cabecera() {
    var y = scrollY, dy = y - ySc;
    if (y < 80) cab.classList.remove("fuera"); else if (dy > 4) cab.classList.add("fuera"); else if (dy < -4) cab.classList.remove("fuera");
    if (Math.abs(dy) > 4) ySc = y;
    var f = "libre";
    if (y > 40) ambientes.forEach(function (s2) { var r = s2.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) f = s2.dataset.amb; });
    if (f === "escena") f = y < hero.offsetHeight * .9 ? "noche" : luz.classList.contains("clara") ? "libre-dia" : "libre";
    if (cab.dataset.fondo !== f) cab.dataset.fondo = f;
  }
  var vistas = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) enlaces.forEach(function (a) { if (a.hash === "#" + e.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["inicio", "preocupa", "quien", "clinica", "opiniones", "valoracion", "donde"].forEach(function (i) { vistas.observe(d.getElementById(i)); });
  addEventListener("scroll", pedirDia, { passive: true }); addEventListener("resize", pedirDia); pedirDia();

  /* ---- menú: cinco barras de luz ---- */
  var menu = $(".menu");
  $(".abrir-menu").addEventListener("click", function () { menu.showModal(); });
  $("[data-cerrar]").addEventListener("click", function () { menu.close(); });
  $$("a[href^='#']", menu).forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault(); a.classList.add("encendida");
      setTimeout(function () { menu.close(); a.classList.remove("encendida"); irA(a.hash); }, quieto.matches ? 0 : 420);
    });
  });
  function irA(h) { var n = $(h); if (!n) return; n.scrollIntoView(); history.replaceState(null, "", h); n.setAttribute("tabindex", "-1"); n.focus({ preventScroll: true }); }

  /* ======================= opiniones ======================= */
  if (!C.resenasVisibles) $("#opiniones .filas").hidden = $("[data-parar]").hidden = true;
  else {
    var mitad = Math.ceil(C.resenas.length / 2), filas = $$(".fila");
    [C.resenas.slice(0, mitad), C.resenas.slice(mitad)].forEach(function (g, i) {
      var cinta = $(".cinta", filas[i]), copias = quieto.matches ? 1 : (i ? 4 : 2), total = 0;
      for (var c = 0; c < copias; c++) g.forEach(function (r) {
        var f = el("blockquote", "resena"), an = lim(Math.round(r.texto.length / 6.2) * .53, 17, 31);
        f.style.setProperty("--w", an + "rem"); if (c) f.setAttribute("aria-hidden", "true"); else total += an;
        f.appendChild(el("p", "", r.texto + (r.sigue ? "…" : ""))); f.appendChild(el("cite", "", r.nombre)); cinta.appendChild(f);
      });
      cinta.style.setProperty("--copias", copias); cinta.style.setProperty("--dura", Math.round(total * .95) + "s");
    });
    var parar = $("[data-parar]"), fs = $(".filas");
    if (quieto.matches) parar.hidden = true;
    parar.addEventListener("click", function () { var p = fs.classList.toggle("parada"); parar.textContent = p ? "Reanudar" : "Parar"; });
    fs.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") { fs.classList.add("parada"); parar.textContent = "Reanudar"; } });
  }

  /* ======================= pedir valoración ======================= */
  var form = $("#form"), pasos = $$(".paso", form), luces = $$(".progreso i", form), num = 0, err = $(".error", form);
  function opcion(tipo, nombre, txt, cont) { var l = el("label", "opcion"), r = el("input"); r.type = tipo; r.name = nombre; r.value = txt; l.appendChild(r); l.appendChild(el("span", "", txt)); cont.appendChild(l); }
  C.preocupaciones.forEach(function (c) { opcion("checkbox", "motivo", c.nombre, $("[data-motivos]")); }); opcion("checkbox", "motivo", C.formulario.noSe, $("[data-motivos]"));
  C.formulario.momentos.forEach(function (t) { opcion("checkbox", "momento", t, $("[data-momentos]")); });
  C.formulario.dias.forEach(function (t) { opcion("checkbox", "dia", t, $("[data-dias]")); });
  function irPaso(n, enfocar) {
    num = n; pasos.forEach(function (p, i) { p.hidden = i !== n; });
    luces.forEach(function (l, i) { l.classList.toggle("on", i <= n); });
    $("[data-atras]").hidden = n === 0; $("[data-sigue]").textContent = n === 2 ? "Enviar solicitud" : "Continuar"; err.textContent = "";
    $(".progreso").setAttribute("aria-label", "Paso " + (n + 1) + " de 3");
    if (enfocar) { var g = $("legend", pasos[n]); g.tabIndex = -1; g.focus({ preventScroll: true }); var t = form.getBoundingClientRect().top; if (t < 60 || t > innerHeight * .5) form.scrollIntoView(); }
  }
  function falta(n) {
    if (n === 0 && !$("input:checked", pasos[0])) return "Marca al menos una opción. Si no lo tienes claro, también vale.";
    if (n === 1 && (!$("[data-momentos] input:checked") || !$("[data-dias] input:checked"))) return "Elige mañana o tarde y al menos un día.";
    if (n === 2) {
      if (!form.nombre.value.trim()) { form.nombre.focus(); return "Escribe tu nombre."; }
      if (form.telefono.value.replace(/\D/g, "").length < 9) { form.telefono.focus(); return "Revisa el teléfono: faltan cifras."; }
      if (!form.privacidad.checked) { form.privacidad.focus(); return "Marca la casilla de privacidad para continuar."; }
    }
    return "";
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); var f = falta(num); if (f) { err.textContent = f; return; }
    if (num < 2) return irPaso(num + 1, true);
    // Modo demo: no se envía ni se guarda nada.
    var h = $(".hecho"); $("p", h).textContent = C.formulario.final; form.hidden = true; h.hidden = false; h.focus(); form.reset();
  });
  form.addEventListener("input", function () { err.textContent = ""; });
  $("[data-atras]").addEventListener("click", function () { irPaso(num - 1, true); });
  irPaso(0);

  /* ======================= mapa, solo cuando se acerca ======================= */
  alVer($(".mapa"), function () {
    var s2 = el("script"); s2.src = "js/mapa.js"; s2.onload = function () { window.Mapa($(".mapa"), C, quieto.matches); }; d.body.appendChild(s2);
  }, "900px 0px");

  window.__berlanga = { medir: medir, ponerLuz: function (n) { tocada = true; ponerLuz(n); pedir(); }, relieve: R, estado: estado };
})();
