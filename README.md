# Astra en 6 paradas

Visor interactivo por el 114° aniversario del barrio Astra (12/12/2026), para insertar en una nota de *Mi ciudad en cifras y datos*.

## Estructura

```
index.html            página del visor
css/visor.css         estilos y animaciones
js/contenido.js       textos, hitos, fotos, paradas, colores, capas, encuadres y fuentes  ← todo el contenido se edita acá
js/visor.js           lógica (mapa, navegación, galería, gráficos)
img/                  fotos y logotipo (logo-blanco.png se pinta en azul desde el CSS)
datos/                GeoJSON del barrio + censo.json
```

## Datos

Todos están en `datos/`. GeoJSON en **WGS84 o POSGAR 2007 faja 2 (EPSG:5344)**: si el archivo trae `"crs"` con EPSG:5344, el visor lo reproyecta solo (con proj4).

| Archivo | Origen | Parada |
|---|---|---|
| `asociacion_vecinal.geojson` | verificado | 1, 3 |
| `espacios_culturales.geojson` | verificado | 1, 3 |
| `entidades_religiosas.geojson` | verificado | 1, 3 |
| `ermitas.geojson` | verificado | 3 |
| `establecimientos_educativos.geojson` | verificado (inicial y primario se unen por `cue`) | 3 |
| `salud_publica.geojson` | verificado | 3 |
| `playones_deportivos.geojson` | verificado | 3 |
| `espacios_verdes.geojson` | verificado | 3, 6 |
| `turismo_hoteleria.geojson` | verificado (Parque Obreros Astra) | 5 |
| `dependencias_municipales.geojson` | verificado (Módulo de control zona norte) | 4 |
| `limite_barrio.geojson` | IDE Comodoro | todas |
| `paradas.geojson` | Datos Abiertos (paradas 2023) | 4 |
| `colectivos.geojson` | Datos Abiertos (línea 11, recorrido **2019**) | 4 |
| `naturaleza.geojson` | ubicados desde Google Maps (Los Loros, Los Puentes, Pan Dulce) | 5 |
| `clubes.geojson` | ubicados desde Google Maps (Club Astra, Comodoro Rugby Club) | 3, 5 |
| `censo.json` | Censo 2022 (Datos Abiertos e IDE Comodoro) | 6 |

Para sumar trazas de senderos (líneas): crear `datos/senderos.geojson` y agregar esta línea dentro de `CAPAS`, en `js/contenido.js`:

```js
senderos: { archivo: 'senderos.geojson', nombre: 'Trazas de senderos', opcional: true },
```

Si un archivo tiene otro nombre o campos distintos, se ajusta en `CAPAS` dentro de `contenido.js`.

## Fotos

Van en `img/` (JPG o WEBP, horizontales, idealmente 1200 px de ancho y menos de 300 KB).

- **Todas las fotos se agrandan con un clic** (se cierran con Esc, la ×, o clic afuera).
- **Crédito con enlace:** `credito: 'Foto: @usuario', creditoUrl: 'https://…'`.
- **Fotos verticales:** `proporcion: '1 / 1'` (o `'4 / 5'`); por defecto es `'16 / 9'`.
- **Foto al final del panel:** en `PARADAS`, propiedad `fotosAbajo` (mismo formato que `fotos`). Hoy la usa la parada 5 con `img/6-senderos.jpg`.
- **Carrusel de cada parada:** en `PARADAS`, propiedad `fotos: [{ src, epigrafe, credito }]`. Con más de una foto pasan solas cada 5 s. Mientras el archivo no exista se ve un recuadro "Foto pendiente" con el nombre esperado: `img/1-llegada.jpg`, `img/2-historia.jpg`, `img/3-lugares.jpg`, `img/5-senderos.jpg`. Para sacar el carrusel de una parada, borrá su `fotos`.
- **Foto de un hito:** en `HITOS`, propiedad `foto: { src, credito }`. Se despliega al tocar el hito.
- **Foto de un lugar:** en `FOTOS_LUGARES`, con el título tal como aparece en el visor. Se ve en el popup.
