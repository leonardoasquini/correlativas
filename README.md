# Correlativas UNAHUR Informática

Herramienta **no oficial** para seguir las materias aprobadas, las correlativas y la simultaneidad de las carreras del Instituto de Tecnología e Ingeniería (UNAHUR):

- Licenciatura en Ciberseguridad
- Licenciatura en Informática
- Licenciatura en Desarrollo de Videojuegos y Simulaciones
- Tecnicatura Universitaria en Inteligencia Artificial

Sirve para ver qué materias tenés disponibles hoy, qué te habilita cada una y cuánto se solapan las carreras si querés cursar más de una a la vez.

> **Aviso:** este proyecto es independiente y no tiene relación oficial con la UNAHUR. Los planes de estudio pertenecen a la universidad. Ante cualquier duda, consultá con el Instituto de Tecnología e Ingeniería (creditos.iti@unahur.edu.ar).

## Qué incluye

- **Lista por cuatrimestres** de cada carrera, con correlativas, créditos y estado (aprobada, disponible, bloqueada).
- **Mapa de correlatividades**: una columna por cuatrimestre con flechas; al tocar una materia se resaltan sus correlativas y lo que habilita.
- **Simultaneidad**: materias y créditos en común entre carreras, materias disponibles hoy que suman en 2 o más carreras y una matriz con todas.
- **Progreso compartido**: una materia marcada cuenta en todas las carreras donde aparece con el mismo nombre (confirmá la equivalencia con el instituto).
- **Exportar e importar el progreso** como archivo JSON, para pasarlo del celular a la computadora.
- **App instalable (PWA)** que funciona sin conexión.
- Pensada para celular y computadora, con navegación por teclado y lectores de pantalla.

## Privacidad

No hay cuentas ni servidor. Las marcas se guardan en el `localStorage` de tu navegador y no se envían a ningún lado. Si querés llevarlas a otro dispositivo, usá **Exportar progreso**.

## Instalarla como app

En Chrome, Edge o Android aparece el botón **Instalar app** al pie de la página (o la opción "Instalar" del navegador). En iPhone: Compartir → Agregar a pantalla de inicio.

## Desarrollo

Requiere Node.js 20 o superior. No hay paso de compilación: son módulos de JavaScript nativos.

```bash
npm ci            # instala las herramientas de desarrollo
npm start         # sirve la carpeta en un servidor local
npm run check     # lint + formato + validación de datos + pruebas
```

Scripts sueltos: `npm run lint`, `npm run format`, `npm run validate`, `npm test`.

### Estructura

```
index.html              página única
sw.js, manifest.webmanifest, icons/   app instalable y modo sin conexión
src/
  main.js               arranque, eventos y render
  logic.js              reglas puras (estados, estadísticas, cruces entre carreras)
  state.js              progreso del usuario (localStorage, exportar/importar)
  data.js               carga de los planes
  views/                lista, mapa, simultaneidad
  styles.css
data/
  subjects.json         materias: nombre y créditos
  careers.json          carreras publicadas
  careers/*.json        un plan por carrera (cuatrimestres y correlativas)
  notes.json            observaciones que se muestran al pie
scripts/validate-data.mjs   validador de los planes
tests/                  pruebas (Vitest + jsdom)
```

## Cómo corregir o actualizar un plan

Los planes viven en `data/`, no en el código. Un plan es una lista de cuatrimestres; cada materia indica sus correlativas:

```json
{
  "id": "ci",
  "name": "Licenciatura en Ciberseguridad",
  "short": "Ciberseguridad",
  "source": "https://informaticaunahur.github.io/licenciatura-ciberseguridad/",
  "validFrom": "2026-2C",
  "termsEstimated": false,
  "subjectCredits": 210,
  "terms": [[{ "id": "MI1", "requires": [] }], [{ "id": "TIC", "requires": ["ISC"], "credits": 9 }]]
}
```

- Los nombres y créditos generales están en `data/subjects.json`. Si una materia vale otros créditos en una carrera puntual, se agrega `"credits"` en esa carrera.
- `subjectCredits` es el total de créditos de las materias del plan (sin las actividades curriculares acreditables).
- `termsEstimated` es `true` cuando el plan oficial no publica los cuatrimestres y se repartieron a criterio.
- Para sumar una carrera: agregá su archivo en `data/careers/`, listala en `data/careers.json` y sumá el archivo a la lista `SHELL` de `sw.js`.

Después de editar, corré `npm run check`. El validador revisa que:

- toda materia y correlativa exista y esté en el plan,
- ninguna correlativa quede en un cuatrimestre posterior ni haya ciclos,
- los créditos sumen el total declarado,
- no sobren materias sin usar.

Las correlativas dentro del mismo cuatrimestre se informan como advertencia (el plan de IA las publica así).

Si en `sw.js` falta un archivo, la prueba `tests/pwa.test.js` avisa, porque sin él la app no funcionaría sin conexión. Cuando cambie la estructura de archivos, subí `VERSION` en `sw.js`.

## Publicar en GitHub Pages

1. Subí el repositorio a GitHub (rama `main`).
2. En **Settings → Pages**, elegí **Source: GitHub Actions**.
3. Cada push a `main` valida los datos, corre las pruebas y publica en `https://<usuario>.github.io/<repositorio>/`.

Todas las rutas de la app son relativas, así que funciona en esa subruta sin cambios.

## Fuentes

Planes publicados en [Informática UNAHUR](https://informaticaunahur.github.io/carreras/), vigentes desde el 2.º cuatrimestre 2026. En los casos en que la página y el PDF del plan no coinciden se usó el PDF (ver `data/notes.json`).

## Licencia

El código se distribuye bajo licencia MIT (ver `LICENSE`). Los datos de los planes de estudio pertenecen a la UNAHUR.
