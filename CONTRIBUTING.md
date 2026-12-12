# Cómo contribuir

¡Gracias por ayudar a mantener los planes al día!

## Reportar un error en un plan

Abrí un issue con la plantilla **Error o cambio en un plan de estudios** e incluí el enlace al plan oficial (página de la carrera o PDF) y su fecha de vigencia. Sin fuente oficial no se puede confirmar el cambio.

## Proponer un cambio

1. Hacé un fork y creá una rama.
2. Para un cambio de plan, editá los archivos de `data/` (ver "Cómo corregir o actualizar un plan" en el README). Si agregás una excepción al plan publicado, explicala en `data/notes.json`.
3. Corré `npm ci` y `npm run check`. Tiene que pasar sin errores.
4. Abrí un pull request describiendo qué cambia y citando la fuente oficial.

## Criterios

- Los datos oficiales mandan: si corregís algo que la página de UNAHUR publica mal, dejalo documentado en las notas.
- Mantené el código sin dependencias en tiempo de ejecución (solo herramientas de desarrollo).
- Cuidá la accesibilidad: todo lo que se pueda hacer con el mouse o el dedo tiene que poder hacerse con el teclado.
