# FaceLab para FC 26

Guía web para recrear un rostro manualmente en **EA SPORTS FC 26 · Carrera de jugador**. MediaPipe detecta los puntos faciales en una foto de frente y la aplicación estima posiciones para doce rasgos de cara, mandíbula, ojos, cejas, nariz y boca. La foto se procesa en memoria en el navegador. La aplicación sirve los recursos de detección junto con el sitio.

## Usar la guía

1. Sube un JPG, PNG o WEBP de hasta 15 MB, o toma una foto con la cámara. Ponte de frente con expresión neutra y luz uniforme.
2. En FC 26, elige una cabeza base parecida y abre **Head → Sculpt**. En **Access Sculpting Options**, activa **Advanced Sculpt**. Para las tarjetas de la guía, usa la capa **Skeletal**.
3. Selecciona la ruta indicada. Por ejemplo, en **Nose → Nose**, «0 · Narrow / Widen · 100» identifica el control de anchura. Pon el número que indique tu tarjeta.
4. Compara el resultado con tu foto y usa **Copiar ajustes** para guardar la lista en texto.

La guía muestra hasta doce valores entre 0 y 100, redondeados en pasos de 5. Los nombres, las capas y los extremos se comprobaron en el vídeo de referencia. Las proporciones estiman valores iniciales y la deformación depende de la cabeza base. El vídeo muestra el editor en inglés. La app avisa si parece que la cara está girada y omite dos ajustes de altura si detecta la boca abierta. Los rasgos de perfil, el pelo y el tono de piel se revisan a mano.

[Referencia visual del menú de FC 26 (1:05)](https://youtu.be/OCShfjh-KjE?t=65).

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
