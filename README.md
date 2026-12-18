# Correlativas ITI UNAHUR

Herramienta **no oficial** para seguir materias aprobadas, correlativas y simultaneidad de **todas las carreras del Instituto de Tecnología e Ingeniería** de la UNAHUR:

| Área                      | Carreras                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Informática y computación | Lic. en Ciberseguridad · Lic. en Informática · Lic. en Videojuegos y Simulaciones · Tec. en Inteligencia Artificial |
| Ingeniería y energía      | Ing. en Energía Eléctrica · Ing. Metalúrgica · Tec. en Electromovilidad                                             |
| Mantenimiento y diseño    | Lic. en Gestión del Mantenimiento · Tec. en Mantenimiento Hospitalario · Lic. en Diseño Industrial                  |

> **Aviso:** proyecto independiente, sin relación oficial con la UNAHUR. Los planes de estudio pertenecen a la universidad. Ante cualquier duda, consultá con el instituto (creditos.iti@unahur.edu.ar).

## Qué incluye

- **Portada** (`index.html`): presentación de la herramienta, con accesos al menú y a la comparación.
- **Menú de carreras** (`carreras.html`): todas las carreras agrupadas por área, con tu avance en cada una y un resumen de las materias que se repiten.
- **Tablero** (`app.html`): lista por cuatrimestres, mapa de correlatividades, y una vista de **simultaneidad** donde elegís qué carreras comparar (materias y créditos en común, materias disponibles hoy en más de una carrera y una matriz con el cuatrimestre de cada una). Se puede entrar directo con `app.html#el`, `app.html#sim`, etc.
- **Validación entre carreras**: una materia aprobada cuenta en todas las carreras donde figura con el mismo nombre, y algunas se acreditan con materias de otra carrera (por ejemplo la Optativa de Ing. Eléctrica).
- Exportar e importar el progreso, app instalable (PWA) que funciona sin conexión, accesible desde teclado y lectores de pantalla.

## Privacidad

No hay cuentas ni servidor. Las marcas se guardan en el `localStorage` del navegador. Para llevarlas a otro dispositivo, usá **Exportar progreso**.

## Estado de los datos

| Carrera                            | Correlativas                        | Cuatrimestres                          |
| ---------------------------------- | ----------------------------------- | -------------------------------------- |
| Ciberseguridad                     | RCS 131/2026                        | Oficiales (plan en PDF)                |
| Informática                        | RCS 150/25                          | Estimados                              |
| Videojuegos y Simulaciones         | Página Informática UNAHUR (sin RCS) | Oficiales (plan en PDF)                |
| Inteligencia Artificial            | Página Informática UNAHUR (sin RCS) | Oficiales (página de la carrera)       |
| Ing. en Energía Eléctrica          | RCS 23/2026                         | Oficiales                              |
| Ing. Metalúrgica                   | RCS 24/2026                         | Oficiales                              |
| Tec. en Electromovilidad           | RCS 25/2026                         | Oficiales                              |
| Lic. en Gestión del Mantenimiento  | RCS 29/25                           | Estimados (ordenados por correlativas) |
| Tec. en Mantenimiento Hospitalario | RCS 307/25                          | Estimados                              |
| Lic. en Diseño Industrial          | RCS 28/25                           | Estimados                              |

Los supuestos y diferencias entre fuentes están en `data/notes.json` y se muestran al pie del tablero. Los créditos de cada plan cierran con el total oficial (lo verifica el validador).

## Desarrollo

Requiere Node.js 20 o superior. No hay paso de compilación: son módulos de JavaScript nativos.

```bash
npm ci            # instala las herramientas de desarrollo
npm start         # sirve la carpeta en un servidor local
npm run check     # lint + formato + validación de datos + pruebas
```

### Estructura

```
index.html, src/cover.js    portada
carreras.html, src/home.js  menú con todas las carreras
app.html, src/main.js       tablero (lista, mapa, simultaneidad)
src/logic.js                reglas puras (estados, estadísticas, cruces)
src/state.js                progreso del usuario (localStorage, exportar/importar)
src/data.js                 carga de los planes
src/views/                  lista, mapa, simultaneidad
data/subjects.json          catálogo único de materias (nombre y créditos)
data/careers/*.json         un plan por carrera (cuatrimestres y correlativas)
data/careers.json           carreras publicadas y su orden
data/notes.json             observaciones que se muestran al pie
scripts/validate-data.mjs   validador de los planes
sw.js, manifest.webmanifest, icons/   app instalable y modo sin conexión
```

### Cómo corregir o sumar un plan

Un plan es una lista de cuatrimestres; cada materia indica sus correlativas y, si hace falta, otros datos:

```json
{
  "id": "el",
  "name": "Ingeniería en Energía Eléctrica",
  "short": "Ing. Eléctrica",
  "area": "Ingeniería y energía",
  "kind": "Ingeniería",
  "duration": "5 años",
  "intermediate": "Técnico/a Universitario/a en Energía Eléctrica (2 años y medio)",
  "source": "https://unahur.edu.ar/ingenieria-electrica/",
  "validFrom": "2026-2C",
  "termsEstimated": false,
  "subjectCredits": 270,
  "terms": [[{ "id": "IEE", "requires": [] }], [{ "id": "ELE", "requires": ["IEE", "IAM"] }]]
}
```

- Nombres y créditos generales están en `data/subjects.json`. Dos materias con el mismo nombre son **la misma materia**: si una carrera le asigna otros créditos, se agrega `"credits"` en esa carrera.
- `"alternatives": ["ID", ...]` hace que una materia también se acredite aprobando alguna de esas (de cualquier carrera).
- Para sumar una carrera: agregá su archivo en `data/careers/`, listalo en `data/careers.json` y sumá el archivo a `SHELL` en `sw.js` (una prueba avisa si falta).

El validador revisa que toda materia y correlativa exista y esté en el plan, que ninguna correlativa quede en un cuatrimestre posterior ni haya ciclos, que los créditos sumen el total declarado, que no haya materias repetidas con distinto id ni sin uso. Las correlativas dentro del mismo cuatrimestre se informan como advertencia.

## Publicar en GitHub Pages

1. Subí el repositorio a GitHub (rama `main`). Lo único que empieza con punto es `.github/workflows/`: si subís los archivos desde la web, creá esos dos archivos con **Add file → Create new file**, escribiendo la ruta completa, o usá git.
2. En **Settings → Pages**, elegí **Source: GitHub Actions**.
3. Cada push a `main` valida los datos, corre las pruebas y publica. Las rutas son relativas, así que funciona en cualquier subruta.

## Licencia

El código se distribuye bajo licencia MIT (ver `LICENSE`). Los datos de los planes de estudio pertenecen a la UNAHUR.
