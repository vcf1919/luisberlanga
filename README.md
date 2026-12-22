# Clínica Dr. Luis Berlanga · demo

Web de una página en HTML, CSS y JavaScript, sin compilación. Publicar el directorio raíz.

- `js/config.js`: todos los datos editables. Lo marcado con CONFIRMAR hay que revisarlo con el doctor.
- `js/linea.js`: la línea de luz. Sale del monograma y recorre la página; cada sección declara su trazo en `js/main.js` ("el recorrido de la línea").
- `js/main.js`: comportamiento. `js/mapa.js`: mapa, se carga al acercarse.
- `tools/imagenes.py`: genera las fotos de `assets/img/` desde `assets/raw/` (no se publica ni se sube).
- `tools/fuente.sh`: descarga la tipografía Switzer (no va en el repositorio por su licencia).
- Despliegue: cada push a la rama de producción se publica solo en Cloudflare Pages (proyecto `clinica-berlanga`). Comando de compilación: `bash tools/fuente.sh || true; rm -rf tools README.md .gitignore` (descarga Switzer y deja fuera lo que no es web).

Ver en local: `python3 -m http.server` y abrir `http://localhost:8000`.
Probar el estado abierto o cerrado: `?hora=2026-12-22T11:00`.
