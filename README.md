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
- `proyecto.html`: proyecto ágil (sprints, backlog, tablero Kanban y registro de cambios)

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

## Organización del trabajo

El proyecto se organiza con Scrum y un tablero Kanban con límites de trabajo en curso: https://github.com/users/AttoRamirez/projects/1

Las historias de usuario y las incidencias están en la pestaña Issues.

## Publicación

El workflow `.github/workflows/pages.yml` publica la carpeta `sentinel-sitio` en GitHub Pages cada vez que hay un cambio en la rama `main`.

## Autores

Alejandro Esteban Ramírez Méndez y Sol Stheffanny Ramírez Arias.
