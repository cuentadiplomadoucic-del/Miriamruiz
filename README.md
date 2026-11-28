# Quiz: Finanzas y Metodología de Investigación

Mini app web (PWA) con un quiz de 10 preguntas de opción múltiple sobre finanzas y metodología de investigación.

## Cómo usarla

- **En línea:** abre el quiz publicado con GitHub Pages (`Settings → Pages → Branch: main`).
- **Offline / instalada:** al abrirla desde HTTPS, el navegador ofrece "Instalar app". Funciona sin conexión gracias al service worker.

## Características

- 10 preguntas con retroalimentación inmediata y explicación de cada respuesta
- Temporizador de 30 segundos por pregunta
- Récord, número de intentos e historial reciente guardados en el navegador (localStorage)
- Compartir resultado (Web Share API con respaldo de portapapeles)
- Instalable como app (manifest + service worker), funciona offline

## Estructura

```
index.html            Shell de la app
styles.css            Estilos
app.js                Preguntas, lógica del quiz y estadísticas
manifest.webmanifest  Manifest PWA
sw.js                 Service worker (caché offline)
icons/                Íconos 192 y 512 px
```
