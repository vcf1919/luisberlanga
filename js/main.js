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

  var cab = $(".cab"), ySc = scrollY, ambientes = $$("[data-amb]");

  /* ======================= la línea (una para toda la página) ======================= */
  var linea = window.Linea(quieto.matches);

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
    b.addEventListener("click", function () { elegir(i); });
    b.addEventListener("focus", function () { if (ancho.matches && b.matches(":focus-visible")) elegir(i); });
    var espera; li.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && ancho.matches) espera = setTimeout(function () { elegir(i); }, 110); });
    li.addEventListener("pointerleave", function () { clearTimeout(espera); });
  });
  var abierto = 0, trPreocupa = null;
  function abrir(n) {
    abierto = n;
    casos.forEach(function (li, i) { li.classList.toggle("abierta", i === n); $("button", li).setAttribute("aria-expanded", i === n); });
    var li = casos[n], alto = $(".detalle", li).firstChild.offsetHeight, tope = lista.offsetHeight;
    li.style.setProperty("--sube", lim(li.offsetTop, 0, Math.max(tope - alto, 0)) - li.offsetTop + "px");
  }
  // En el móvil la lista se coloca de una vez en su sitio final, con la ficha centrada, y lo que se ve es un único
  // recorrido desde donde estaba cada cosa (transform: lo mueve el compositor, sin pelearse con el scroll del teléfono).
  // La luz no se arrastra por encima de los textos: se apaga en la ficha anterior y se dibuja en la nueva.
  var MUEVE = { duration: 720, easing: "cubic-bezier(.35, 0, .1, 1)" }, moviendo = [], esperaA = 0;
  function alto0(n) { return n.getBoundingClientRect().top; }
  function elegir(n) {
    clearTimeout(esperaA);
    if (ancho.matches) { // en escritorio no se mueve nada: solo cambia la luz
      if (n === abierto) return;
      abrir(n); if (quieto.matches) return linea.medir(trPreocupa);
      linea.apagar(trPreocupa, 1, 150);
      esperaA = setTimeout(function () { linea.renacer(trPreocupa, 1, 0); }, 150);
      return;
    }
    if (quieto.matches || n === abierto) return colocar(n);
    casos.forEach(function (li, i) { li.classList.toggle("elegida", i === n); });
    $(".detalle", casos[abierto]).animate([{ opacity: 0 }], { duration: 150, fill: "forwards" });
    linea.apagar(trPreocupa, 1, 150);
    esperaA = setTimeout(function () { colocar(n); }, 150);
  }
  function colocar(n) {
    var li = casos[n], otra = n !== abierto, sec = $(".preocupa"), piezas = casos.concat($(".fin", sec), sec.nextElementSibling, sec), antes = piezas.map(alto0);
    moviendo.forEach(function (a) { a.cancel(); }); moviendo = [];
    casos.forEach(function (c) { c.classList.remove("elegida"); $(".detalle", c).getAnimations().forEach(function (a) { if (!(window.CSSTransition && a instanceof CSSTransition)) a.cancel(); }); });
    abrir(n);
    var r = li.getBoundingClientRect();
    scrollBy({ top: r.top - Math.max((innerHeight - r.height) / 2, 76), behavior: "instant" }); // 76: alto de la cabecera
    if (quieto.matches) return linea.medir(trPreocupa);
    if (otra) linea.renacer(trPreocupa, 1, 140);
    var ahora = piezas.map(alto0), todo = antes[piezas.length - 1] - ahora[piezas.length - 1]; // la página entera va con la sección; cada pieza añade solo su diferencia
    function mover(q, y) { if (Math.abs(y) > .5) moviendo.push(q.animate([{ transform: "translateY(" + y + "px)" }, { transform: "none" }], MUEVE)); }
    mover($("main"), todo);
    piezas.forEach(function (q, i) { mover(q, antes[i] - ahora[i] - todo); });
    mover(trPreocupa.trazos[1].capa.svg, antes[n] - ahora[n] - todo); // el marco viaja con su ficha
    if (!otra) return;
    var det = $(".detalle", li);
    moviendo.push(det.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], MUEVE), det.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, delay: 160, fill: "backwards" }));
  }
  abrir(0);
  function reabrir() { abrir(abierto); if (trPreocupa) linea.medir(trPreocupa); }
  addEventListener("resize", reabrir); addEventListener("load", reabrir); if (d.fonts) d.fonts.ready.then(reabrir);

  /* ======================= cuatro preguntas ======================= */
  C.preguntas.forEach(function (x) { var p = el("div", "par"); p.appendChild(el("dt", "", x.p)); p.appendChild(el("dd", "", x.r)); $(".preguntas dl").appendChild(p); });

  /* ======================= quién te ve ======================= */
  var marq = $(".equipo");
  C.equipo.filter(function (p) { return p.visible; }).forEach(function (p) {
    var a = el("article", "persona" + (p.foto ? " con-foto" : "")), h = el("h3");
    h.setAttribute("aria-label", p.nombre);
    p.rotulo.forEach(function (l) { var s2 = el("span", "", l); s2.setAttribute("aria-hidden", "true"); h.appendChild(s2); });
    a.appendChild(h);
    if (p.foto) { var im = new Image(); im.src = p.foto; im.alt = "Retrato de " + p.nombre; im.loading = "lazy"; a.appendChild(im); }
    var pie = el("div", "persona-pie"), t = el("div");
    pie.appendChild(el("p", "t3", p.especialidad));
    p.datos.forEach(function (x) { t.appendChild(el("p", "menor", x)); });
    if (p.cita) { var q2 = el("blockquote", "", "“" + p.cita + "”"); t.appendChild(q2); }
    pie.appendChild(t); a.appendChild(pie); marq.appendChild(a);
  });
  var cab2 = el("div", "cabina persona-pie"); cab2.appendChild(el("p", "t3", C.cabina.titulo)); cab2.appendChild(el("p", "t3", C.cabina.nombres)); marq.appendChild(cab2);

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

  /* ======================= la clínica: anochece ======================= */
  // el scroll solo decide cuándo; encenderse lleva su propio tiempo, como en la calle
  var noche = $(".anochecer"), escena = $(".escena"), plano = $(".plano");
  if (!quieto.matches) {
    ["rotulo", "lamas", "puerta"].forEach(function (z) { var c = $(".de-dia").cloneNode(true); c.classList.add(z); plano.appendChild(c); });
    noche.classList.add("viva");
  }
  function anochecer(si) {
    if (si === (noche.dataset.amb === "noche")) return;
    noche.dataset.amb = si ? "noche" : "dia"; noche.classList.toggle("noche", si); noche.classList.toggle("dia", !si);
  }

  /* ======================= tarjeta y anochecer, un solo bucle ======================= */
  var pend = 0;
  function pedirDia() { if (!pend) pend = requestAnimationFrame(dibujarDia); }
  function dibujarDia() {
    pend = 0; var vh = innerHeight, vw = innerWidth, sigue = false;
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
        var a = lim(-n.top / (n.height - vh), 0, 1), E = escena.clientWidth, W = plano.offsetWidth;
        anochecer(a > (noche.dataset.amb === "noche" ? .14 : .22));
        // encuadre: el rótulo entero y, si no cabe todo, un paseo hasta la puerta
        plano.style.setProperty("--viaje", (-lim(mez(E < W * .7 ? .39 : .46, E < W * .7 ? .72 : .46, paso(.5, .95, a)) * W - E / 2, 0, Math.max(0, W - E))).toFixed(1) + "px");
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

  /* ======================= opiniones: un lóbulo por reseña, se pasan con el dedo ======================= */
  var pista = $(".pista"), lobs = [], leida = 0, pasaN = $(".pasar p"), pasaB = $$("[data-pasa]");
  if (!C.resenasVisibles) pista.hidden = $(".pasar").hidden = true;
  else C.resenas.forEach(function (r) {
    var li = el("li", "resena"), p = el("p"), t = r.texto + (r.sigue ? "…" : ""), k = C.fraseEncendida && r.clave ? t.indexOf(r.clave) : -1;
    if (k < 0) p.textContent = t; else { p.append(t.slice(0, k), el("mark", "", r.clave), t.slice(k + r.clave.length)); }
    li.style.setProperty("--w", lim(19 + t.length * .045, 24, 33) + "rem");
    li.appendChild(p); li.appendChild(el("cite", "", r.nombre)); pista.appendChild(li); lobs.push({ li: li, f: 0 });
  });
  if (lobs.length) { // en escritorio, el hueco que deja la última lleva a las demás
    var mas = el("li", "resenas-mas"), en = el("a", "", "Las otras " + (C.google.resenas - lobs.length) + ", en Google"); en.href = $("[data-google]").href; en.target = "_blank"; en.rel = "noopener"; mas.appendChild(en); pista.appendChild(mas);
  }
  function leer(n) {
    leida = n; lobs.forEach(function (o, i) { o.li.classList.toggle("activa", i === n); });
    pasaN.textContent = n + 1 + " de " + lobs.length;
    pasaB[0].setAttribute("aria-disabled", n === 0); pasaB[1].setAttribute("aria-disabled", n === lobs.length - 1);
  }
  function pasarA(n) { n = lim(n, 0, lobs.length - 1); pista.scrollTo({ left: lobs[n].li.offsetLeft - lobs[0].li.offsetLeft, behavior: quieto.matches ? "auto" : "smooth" }); }
  if (lobs.length) {
    leer(0);
    pasaB.forEach(function (b) { b.addEventListener("click", function () { pasarA(leida + +b.dataset.pasa); }); });
    pista.addEventListener("keydown", function (e) { var s2 = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s2) { e.preventDefault(); pasarA(leida + s2); } });
    lobs.forEach(function (o, i) { o.li.addEventListener("click", function () { if (i !== leida) pasarA(i); }); });
  }

  /* ======================= pedir valoración ======================= */
  var form = $("#form"), pasos = $$(".paso", form), num = 0, err = $(".error", form);
  function opcion(tipo, nombre, txt, cont) { var l = el("label", "opcion"), r = el("input"); r.type = tipo; r.name = nombre; r.value = txt; l.appendChild(r); l.appendChild(el("span", "", txt)); cont.appendChild(l); }
  C.preocupaciones.forEach(function (c) { opcion("checkbox", "motivo", c.nombre, $("[data-motivos]")); }); opcion("checkbox", "motivo", C.formulario.noSe, $("[data-motivos]"));
  C.formulario.momentos.forEach(function (t) { opcion("checkbox", "momento", t, $("[data-momentos]")); });
  C.formulario.dias.forEach(function (t) { opcion("checkbox", "dia", t, $("[data-dias]")); });
  function irPaso(n, enfocar) {
    num = n; pasos.forEach(function (p, i) { p.hidden = i !== n; });
    encenderLobulo((n + 1) / 3.4);
    $("[data-atras]").hidden = n === 0; $("[data-sigue]").textContent = n === 2 ? "Enviar solicitud" : "Continuar"; err.textContent = "";
    $(".paso-n").textContent = "Paso " + (n + 1) + " de 3";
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
    var h = $(".hecho"); $("p", h).textContent = C.formulario.final; form.hidden = true; h.hidden = false; h.focus(); encenderLobulo(1); form.reset();
  });
  form.addEventListener("input", function () { err.textContent = ""; });
  $("[data-atras]").addEventListener("click", function () { irPaso(num - 1, true); });
  // el lóbulo del formulario: un tramo de luz por paso; al enviar se cierra entero
  var lob = $(".lobulo"), lc = linea.capa(lob), lt = null, lf = 0, lm = 0, lr = 0;
  function medirLobulo() {
    var o = lc.svg.getBoundingClientRect(), b = lob.getBoundingClientRect(), x = $("#valoracion").getBoundingClientRect().left + linea.riel() - o.left, r = ancho.matches ? 110 : 58;
    lt = linea.trazar([[x, b.top - o.top], [b.right - o.left - 4, b.top - o.top, r], [b.right - o.left - 4, b.bottom - o.top, r], [x, b.bottom - o.top]]);
    linea.dibujar(lc, lt); linea.encender(lc, lf * lt.L, lt.L);
  }
  function encenderLobulo(f) { lm = f; if (!lt) return; if (quieto.matches) lf = lm; if (!lr) lr = requestAnimationFrame(pasoLobulo); }
  function pasoLobulo() { lr = 0; lf += (lm - lf) * .055; if (Math.abs(lm - lf) < .002) lf = lm; else lr = requestAnimationFrame(pasoLobulo); linea.encender(lc, lf * lt.L, lt.L); }
  new ResizeObserver(medirLobulo).observe(lob); addEventListener("load", medirLobulo); addEventListener("resize", medirLobulo); medirLobulo();
  irPaso(0);

  /* ======================= el recorrido de la línea ======================= */
  var CURVA = function () { return ancho.matches ? 130 : 62; };
  function tallo(a) { return [[a.riel, -1], [a.riel, a.H + 1]]; }
  function recto(a) { return [tallo(a)]; }
  // un lóbulo de la B: esquina viva en el tallo, curva a la derecha
  function lobulo(a, y0, y1, der, r, desde) { return [[desde || a.riel, y0], [der, y0, r], [der, y1, r], [a.riel, y1]]; }

  var trHero = linea.anadir($(".hero"), function (a) {
    var m2 = a.caja($(".mono")), x = m2.x + (372 - 50) / 764 * m2.w, y = m2.y + (785 - 42) / 764 * m2.h, giro = y + (ancho.matches ? 34 : 24);
    return [[[x, y], [x, giro, 14], [a.riel, giro], [a.riel, a.H + 1]]];
  });
  trHero.espera = performance.now() + 1150; // primero el monograma; luego la luz sale de él
  linea.anadir($(".consulta"), function (a) {
    var n = $(".lobulo-foto"), e2 = getComputedStyle(n), f = a.caja(n), g = (parseFloat(e2.getPropertyValue("--hueco")) || 0) * 16 + 3;
    return [tallo(a), lobulo(a, f.y - g, f.b + g, f.d + g, (parseFloat(e2.borderTopRightRadius) || 0) + g)];
  });
  trPreocupa = linea.anadir($(".preocupa"), function (a) {
    var li = casos[abierto], c = a.caja(li), L = a.caja(lista), q, r = CURVA() * .7;
    if (ancho.matches) { var e2 = a.caja($(".detalle", li).firstChild); q = [c.y, c.b, Math.min(e2.y, c.y), Math.max(e2.b, c.b), L.x + L.w * .475, L.d]; }
    else { c.y = L.y + li.offsetTop; c.b = c.y + li.offsetHeight; q = [c.y, c.b, c.y, c.b, a.W / 2, a.W - 12]; } // offsetTop: sin contar el recorrido
    return [tallo(a), [[a.riel, q[0]], [q[4], q[0], 20], [q[4], q[2], 20], [q[5], q[2], r], [q[5], q[3], r], [q[4], q[3], 20], [q[4], q[1], 20], [a.riel, q[1]]]];
  });
  linea.separar(trPreocupa, 1);
  linea.anadir($(".quien"), function (a) {
    var p = [tallo(a)], antesX = 0;
    $$(".persona").forEach(function (n) { // el segundo lóbulo nace del primero: comparten la barra del medio
      var c = a.caja(n), der = Math.min(c.d, a.W - 8), r = Math.min(c.h / 2, ancho.matches ? 190 : 110);
      p.push(lobulo(a, c.y, c.b, der, r, antesX && Math.min(antesX, der - r))); antesX = der - r;
    });
    return p;
  });
  linea.anadir($(".preguntas"), function (a) {
    if (!ancho.matches) return recto(a);
    var x = a.caja($(".preguntas dd")).x - 72;
    return [tallo(a), lobulo(a, a.caja($(".par")).y - 48, a.caja($$(".par").pop()).b + 44, x, 110)];
  });
  linea.anadir($(".beauty"), recto);
  linea.anadir($(".fachada"), function (a) { // en el móvil entra en la foto por arriba; en escritorio, a la altura del rótulo
    var e = a.caja(escena), y = e.x > 40 ? Math.min(e.y + plano.offsetHeight * .285, a.caja($("#t-clinica")).y - 26) : e.y; // sin pisar el título
    return [e.x > 40 ? [[a.riel, -1], [a.riel, y], [e.x + 1, y]] : [[a.riel, -1], [a.riel, y]]];
  });
  if (!quieto.matches) { anochecer(false); pedirDia(); }
  linea.anadir($(".recepcion"), recto);
  linea.anadir($(".opiniones"), recto);
  linea.anadir($(".cita"), recto);
  // la luz de las reseñas: se dibuja en la que se está leyendo y se recoge en la anterior
  var cuadroR = 0, antesR = 0;
  lobs.forEach(function (o) { o.capa = linea.capa(o.li); });
  function medirResenas() {
    lobs.forEach(function (o, i) {
      var w = o.li.offsetWidth, h = o.li.offsetHeight, x0 = i ? -lobs[i - 1].r : 0; o.r = Math.min(h / 2, ancho.matches ? 150 : 84);
      o.t = linea.trazar([[x0, 0], [w, 0, o.r], [w, h, o.r], [x0, h]]); linea.dibujar(o.capa, o.t); linea.encender(o.capa, o.f * o.t.L, o.t.L);
    });
    pista.style.setProperty("--ultimo", lobs[lobs.length - 1].li.offsetWidth + "px");
  }
  function pasoResenas(t) {
    var dt = antesR ? Math.min((t - antesR) / 1000, .05) : .016, sigue = false, llega = pista.getBoundingClientRect().top < innerHeight * .66; antesR = t;
    lobs.forEach(function (o, i) {
      var m = llega && i === leida ? 1 : 0, va = Math.abs(m - o.f); if (!va) return;
      va = quieto.matches ? va : Math.min(va, Math.max(va * (1 - Math.exp(-dt / (m ? .28 : .12))), .6 * dt));
      o.f = Math.abs(m - o.f) - va < .001 ? m : o.f + (m > o.f ? va : -va); linea.encender(o.capa, o.f * o.t.L, o.t.L); if (o.f !== m) sigue = true;
    });
    cuadroR = 0; if (sigue) pedirResenas(); else antesR = 0;
  }
  function pedirResenas() { if (!cuadroR) cuadroR = requestAnimationFrame(pasoResenas); }
  if (lobs.length) {
    medirResenas(); new ResizeObserver(function () { medirResenas(); pedirResenas(); }).observe(pista);
    pista.addEventListener("scroll", function () {
      var x = pista.scrollLeft + lobs[0].li.offsetLeft, n = 0; lobs.forEach(function (o, i) { if (Math.abs(o.li.offsetLeft - x) < Math.abs(lobs[n].li.offsetLeft - x)) n = i; });
      if (n !== leida) leer(n); pedirResenas();
    }, { passive: true });
    addEventListener("scroll", pedirResenas, { passive: true }); pedirResenas();
  }
  linea.anadir($(".donde-texto"), recto);
  var pie = linea.anadir($(".pie"), function (a) {
    var s2 = a.caja($(".p1 svg")), x = s2.x + (276 - 50) / 764 * s2.w, y = s2.y + (93 - 42) / 764 * s2.h;
    return [[[a.riel, -1], [a.riel, s2.y - 22], [x, s2.y - 22, 14], [x, y]]];
  }).sec; // el monograma del pie se enciende cuando le llega la luz y se apaga cuando se va
  pie.addEventListener("lineallena", function () { pie.classList.add("encendido"); });
  pie.addEventListener("lineavacia", function () { pie.classList.remove("encendido"); });
  if (quieto.matches) pie.classList.add("encendido");
  $(".mono").classList.add("enciende");
  linea.pedir();

  /* ======================= mapa, solo cuando se acerca ======================= */
  alVer($(".mapa"), function () {
    var s2 = el("script"); s2.src = "js/mapa.js"; s2.onload = function () { window.Mapa($(".mapa"), C, quieto.matches); }; d.body.appendChild(s2);
  }, "900px 0px");

  window.__berlanga = { estado: estado, linea: linea };
})();
