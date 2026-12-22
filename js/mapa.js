/* Mapa de noche: edificios en grafito y uno solo encendido, la clínica.
   MapLibre GL (autoalojado) + teselas de OpenFreeMap. Si algo falla, queda la foto. */
window.Mapa = function (caja, C, quieto) {
  "use strict";
  var LUGAR = [C.clinica.coordenadas.lng, C.clinica.coordenadas.lat], listo = false, mapa = null;

  function foto() {
    if (listo) return; listo = true;
    if (mapa) { try { mapa.remove(); } catch (e) {} }
    caja.innerHTML = "";
    var i = new Image(); i.src = "assets/img/fachada-noche-1372.webp"; i.alt = "La fachada de la clínica al anochecer"; caja.appendChild(i);
  }
  var limite = setTimeout(foto, 15000);

  var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "vendor/maplibre-gl.css"; document.head.appendChild(css);
  var s = document.createElement("script"); s.src = "vendor/maplibre-gl.js"; s.onerror = foto;
  s.onload = function () { try { crear(); } catch (e) { foto(); } };
  document.body.appendChild(s);

  function via(id, clases, ancho, color) {
    return { id: id, type: "line", source: "o", "source-layer": "transportation", filter: ["match", ["get", "class"], clases, true, false],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": color, "line-width": ["interpolate", ["exponential", 1.6], ["zoom"], 13, ancho * .12, 17, ancho, 19, ancho * 3.4] } };
  }

  function crear() {
    var div = document.createElement("div"); caja.appendChild(div);
    mapa = new maplibregl.Map({
      container: div, center: LUGAR, zoom: innerWidth < 700 ? 17.1 : 17.6, pitch: 60, bearing: 62, minZoom: 13, maxZoom: 19, maxPitch: 65,
      attributionControl: { compact: true }, cooperativeGestures: true, fadeDuration: 0, canvasContextAttributes: { antialias: true },
      locale: { "CooperativeGesturesHandler.WindowsHelpText": "Usa Ctrl y la rueda para acercar el mapa", "CooperativeGesturesHandler.MacHelpText": "Usa ⌘ y la rueda para acercar el mapa", "CooperativeGesturesHandler.MobileHelpText": "Usa dos dedos para mover el mapa" },
      style: {
        version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
        sources: { o: { type: "vector", url: "https://tiles.openfreemap.org/planet" }, casa: { type: "geojson", data: { type: "FeatureCollection", features: [] } } },
        light: { anchor: "map", position: [1.4, 210, 35], color: "#dfe6f2", intensity: .32 },
        layers: [
          { id: "fondo", type: "background", paint: { "background-color": "#0d1524" } },
          { id: "verde", type: "fill", source: "o", "source-layer": "landcover", paint: { "fill-color": "#101b2a" } },
          { id: "agua", type: "fill", source: "o", "source-layer": "water", paint: { "fill-color": "#070c16" } },
          via("menor", ["minor", "service", "track", "path"], 7, "#18233a"),
          via("media", ["tertiary", "secondary"], 13, "#1f2c45"),
          via("mayor", ["primary", "trunk", "motorway"], 17, "#263550"),
          { id: "tren", type: "line", source: "o", "source-layer": "transportation", filter: ["==", ["get", "class"], "rail"], paint: { "line-color": "#2b3950", "line-width": 1.5, "line-dasharray": [4, 3] } },
          { id: "edificios", type: "fill-extrusion", source: "o", "source-layer": "building", minzoom: 14,
            paint: { "fill-extrusion-color": "#4a5458", "fill-extrusion-height": ["coalesce", ["get", "render_height"], 8], "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0], "fill-extrusion-vertical-gradient": true } },
          { id: "casa", type: "fill-extrusion", source: "casa", paint: { "fill-extrusion-color": "#ffd99a", "fill-extrusion-height": ["+", ["get", "h"], .6], "fill-extrusion-base": 0 } },
          { id: "calles", type: "symbol", source: "o", "source-layer": "transportation_name", minzoom: 15,
            layout: { "symbol-placement": "line", "text-field": ["coalesce", ["get", "name:es"], ["get", "name"]], "text-font": ["Noto Sans Regular"], "text-size": 13 },
            paint: { "text-color": "#c3cbd6", "text-halo-color": "#0d1524", "text-halo-width": 1.6 } }
        ]
      }
    });
    var m = document.createElement("div"); m.className = "marcador";
    m.innerHTML = '<svg role="img" aria-label="' + C.clinica.nombre + '"><use href="#lb"/></svg>';
    new maplibregl.Marker({ element: m, anchor: "bottom", offset: [0, -52] }).setLngLat(LUGAR).addTo(mapa);

    mapa.on("load", function () { listo = true; clearTimeout(limite); mapa.once("idle", encender); encender(); });
    mapa.on("sourcedata", function (e) { if (e.sourceId === "o" && e.isSourceLoaded) encender(); });
  }

  // busca el edificio de la clínica en las teselas y lo enciende
  var hecho = false;
  function dentro(p, r) { var d = false; for (var i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) d = !d; return d; }
  function encender() {
    if (hecho || !mapa.getSource("casa")) return;
    var mejor = null, dist = 1e9;
    mapa.querySourceFeatures("o", { sourceLayer: "building" }).forEach(function (f) {
      var ps = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
      ps.forEach(function (p) {
        var q = dentro(LUGAR, p[0]) ? 0 : Math.min.apply(null, p[0].map(function (c) { return Math.hypot((c[0] - LUGAR[0]) * .77, c[1] - LUGAR[1]); }));
        if (q < dist) { dist = q; mejor = { type: "Feature", properties: { h: f.properties.render_height || 8 }, geometry: { type: "Polygon", coordinates: p } }; }
      });
    });
    if (!mejor || dist > .0006) return;
    hecho = true;
    var aro = mejor.geometry.coordinates[0], cx = 0, cy = 0; aro.forEach(function (c) { cx += c[0] / aro.length; cy += c[1] / aro.length; });
    mejor.geometry.coordinates = [aro.map(function (c) { return [cx + (c[0] - cx) * 1.05, cy + (c[1] - cy) * 1.05]; })]; // un poco mayor: tapa la fachada gris
    mapa.getSource("casa").setData(mejor);
  }
};
