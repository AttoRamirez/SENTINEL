# SENTINEL

Panel web de SENTINEL, una aplicación de monitoreo preventivo de hardware. Es el prototipo funcional para la asignatura Diseño de aplicaciones web (Corporación Universitaria Iberoamericana, 2026).

Sitio publicado: https://attoramirez.github.io/SENTINEL/

## Páginas

- `index.html`: panel general
- `equipos.html`: equipos monitoreados
- `agentes.html`: agentes de recolección
- `alertas.html`: alertas
- `diagnostico.html`: diagnóstico
- `reportes.html`: reportes
- `ajustes.html`: ajustes
- `guia.html`: guía de uso

Los datos que muestra el panel son de demostración. Las preferencias (tema y alertas atendidas) se guardan en el `localStorage` del navegador.

## Estructura

```
sentinel-sitio/
├── *.html
├── css/estilos.css
├── js/app.js
├── js/tema.js
└── img/
```

## Publicación

El workflow `.github/workflows/pages.yml` publica la carpeta `sentinel-sitio` en GitHub Pages cada vez que hay un cambio en la rama `main`.

## Autores

Alejandro Esteban Ramírez Méndez y Sol Stheffanny Ramírez Arias.
