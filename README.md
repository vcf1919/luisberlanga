# Clínica Dr. Luis Berlanga · demo

Web de una página en HTML, CSS y JavaScript, sin compilación. Publicar el directorio raíz.

- `js/config.js`: todos los datos editables. Lo marcado con CONFIRMAR hay que revisarlo con el doctor.
- `js/relieve.js`: la lámpara. Un shader WebGL para las lamas y la piel.
- `js/main.js`: comportamiento. `js/mapa.js`: mapa, se carga al acercarse.
- `tools/imagenes.py`: genera las fotos de `assets/img/` desde `assets/raw/` (no se publica ni se sube).
- `tools/relieve-fijo.js`: imágenes fijas del relieve.
- `tools/fuente.sh`: descarga la tipografía Switzer (no va en el repositorio por su licencia).
- `tools/publicar.sh`: despliegue en Cloudflare Pages.

Ver en local: `python3 -m http.server` y abrir `http://localhost:8000`.
Probar el estado abierto o cerrado: `?hora=2026-12-22T11:00`.
