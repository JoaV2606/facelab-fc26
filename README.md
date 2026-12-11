# FaceLab para FC 26

Guía web para recrear un rostro manualmente en **EA SPORTS FC 26 · Carrera de jugador**. MediaPipe detecta los puntos faciales en una foto de frente y la aplicación estima posiciones para doce rasgos de cara, mandíbula, ojos, cejas, nariz y boca. La foto se procesa en memoria en el navegador. La aplicación sirve los recursos de detección junto con el sitio.

## Usar la guía

1. Abre **Esculturado avanzado** en FaceLab para consultar el catálogo en español. Cada categoría indica la capa, la zona y los extremos de cada control.
2. En el juego, elige una cabeza base parecida y abre **Cabeza → Esculpir**. Activa el esculturado avanzado y elige la capa indicada en la guía.
3. Para obtener sugerencias, sube un JPG, PNG o WEBP de hasta 15 MB o toma una foto con la cámara. Ponte de frente con expresión neutra y luz uniforme.
4. Usa **Mostrar solo las sugerencias de la foto** para concentrarte en los valores calculados y **Copiar sugerencias** para guardarlos como texto.

Las etiquetas son traducciones de los menús en inglés del video de referencia. La foto permite estimar hasta doce valores de 0 a 100, redondeados en pasos de cinco. Ajusta los demás controles a mano, especialmente los que dependen del perfil. La app avisa si la cara parece girada y deja sin estimar las alturas de la boca y del mentón cuando detecta la boca abierta.

[Referencia del acceso al menú de escultura (1:05)](https://youtu.be/OCShfjh-KjE?t=65).

## Ejecutar

Con Node.js 20.19+ o 22.12+ y npm:

```sh
npm ci
npm run dev
```

Abre http://localhost:3000. Usa `npm run build` para compilar y `npm run preview` para comprobar la compilación. La cámara requiere HTTPS o localhost y el permiso del navegador.

## Recursos

- [MediaPipe Face Landmarker para web](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js) proporciona los puntos faciales. Se usa el modelo oficial float16 v1.
- La topología y la malla de muestra derivan del [modelo facial canónico de MediaPipe](https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/modules/face_geometry/data/canonical_face_model.obj), distribuido bajo [Apache-2.0](https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE).
- El visor usa [Three.js](https://threejs.org/) y los iconos provienen de [Lucide](https://lucide.dev/).

## Abrir la versión compilada sin instalar dependencias npm

Extrae el ZIP. Abre una terminal en la carpeta `FaceLab-FC26` y ejecuta
`python3 -m http.server 3000 --directory dist` (en Windows puedes usar `py`
en lugar de `python3`). Abre http://localhost:3000 en tu navegador.
También puedes publicar el contenido de `dist` en la raíz de un sitio estático HTTPS.
