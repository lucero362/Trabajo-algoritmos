# Algoritmos de caminos mínimos — Transporte de carga en el norte del Perú

Proyecto web estático académico para explorar Dijkstra, Bellman-Ford, A* y Floyd-Warshall, basado en el informe de investigación de Análisis de Algoritmos (SI3337), Universidad Nacional de Piura, semestre 2026-2.

## Ejecutar localmente

Los módulos JavaScript usan `type="module"`; por eso se recomienda abrir el proyecto con un servidor estático (no abrir `index.html` directamente como `file://`).

### Opción Python
Desde la carpeta `algoritmos-caminos-minimos`:

```bash
python -m http.server 8000
```

Abre `http://localhost:8000`.

### Opción Node.js
```bash
npx serve .
```

## Publicar en GitHub Pages

1. Crea un repositorio público en GitHub.
2. Sube el contenido completo de esta carpeta (incluido `.nojekyll`).
3. En **Settings → Pages**, selecciona **Deploy from a branch**.
4. Elige la rama `main` y la carpeta `/ (root)`; guarda.
5. Espera la publicación y abre la URL que GitHub Pages muestra en esa sección.

No requiere backend, base de datos ni dependencias de compilación. El diseño usa una fuente externa opcional de Google Fonts; si no hay conexión, se usan fuentes del sistema.

## Estructura

- `index.html`: interfaz y contenido académico.
- `css/`: estilos base, componentes, animaciones y responsive.
- `js/datos/red-transporte.js`: ciudades, coordenadas, aristas y matrices.
- `js/algoritmos/`: implementaciones puras de Dijkstra, Bellman-Ford, A* y Floyd-Warshall.
- `js/visualizaciones/`: utilidades reutilizables para grafos, matrices, animaciones y gráficas.
- `js/secciones/`: datos y funciones auxiliares para portada, simuladores, secciones algorítmicas, comparación y cuestionario.
- `assets/capturas/`: capturas originales extraídas de las páginas 19–24 del PDF.
- `assets/logos/`: logotipos recortados de la carátula original.
- `tests/pruebas.html`: validación automatizada de los resultados clave.

## Datos y rigor académico

- La red de nueve nodos y once tramos conserva la topología y las distancias del informe.
- Las coordenadas son aproximadas y se usan para la heurística Haversine de A*.
- Los costos de Bellman-Ford y el ejercicio de Floyd-Warshall son costos netos didácticos expresados en cientos de soles por viaje, no tarifas reales.
- Las tablas y gráficas de rendimiento reproducen los tiempos de Java del informe. No se mezclan con tiempos del navegador.
- Las capturas A1–A7 se extraen directamente del Anexo A del PDF, sin recrear el código ni simular salidas originales.

## Pruebas

Con el servidor activo, abre `http://localhost:8000/tests/pruebas.html`. Deben aprobarse seis verificaciones: las dos rutas de Dijkstra, el costo de Bellman-Ford, el ciclo negativo con −15, la ruta A* y la matriz Floyd-Warshall.
