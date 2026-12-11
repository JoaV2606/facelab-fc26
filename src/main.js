import './style.css';
import { createViewer, createSample, createFace } from './scene.js';
import { facialGuide, guideText } from './guide.js';

const icons = import.meta.glob('/node_modules/lucide-static/icons/{scan-face,box,layers,maximize,move,zoom-in,upload,camera,download,info}.svg', { eager: true, query: '?raw', import: 'default' });
for (const element of document.querySelectorAll('[data-icon]')) {
  element.innerHTML = icons['/node_modules/lucide-static/icons/' + element.dataset.icon + '.svg'];
  element.setAttribute('aria-hidden', 'true');
}

const byId = (id) => document.getElementById(id);
const file = byId('file');
const drop = byId('drop');
const cameraButton = byId('camera');
const copyButton = byId('copy-guide');
const video = byId('video');
const wireButton = byId('toggle-wire');
let viewer;
let guide;
let detectorPromise;
let stream;
let busy = false;
let cameraRequest = 0;

try {
  viewer = createViewer(byId('canvas'));
  viewer.display(createSample());
} catch {
  byId('viewer-message').textContent = 'El visor 3D requiere WebGL. Puedes analizar una foto y obtener la guía de ajustes.';
  byId('viewer-message').hidden = false;
  byId('view-tools').hidden = true;
}

function status(message = '', error = false) {
  const element = byId('status');
  element.hidden = !message;
  element.textContent = message;
  element.classList.toggle('error', error);
}

function setBusy(value) {
  busy = value;
  drop.disabled = value;
  cameraButton.disabled = value;
  copyButton.disabled = value || !guide;
}

function setWire(value) {
  viewer?.setWire(value);
  wireButton.setAttribute('aria-pressed', String(value));
  wireButton.classList.toggle('active', value);
}

function stopCamera() {
  cameraRequest++;
  stream?.getTracks().forEach((track) => track.stop());
  stream = undefined;
  video.srcObject = null;
  video.hidden = true;
  byId('camera-actions').hidden = true;
  byId('view-tools').hidden = !viewer;
}

function getDetector() {
  detectorPromise ??= import('@mediapipe/tasks-vision').then(async ({ FaceLandmarker, FilesetResolver }) => {
    const assets = import.meta.env.BASE_URL + 'assets/';
    const wasm = await FilesetResolver.forVisionTasks(assets + 'wasm');
    return FaceLandmarker.createFromOptions(wasm, {
      baseOptions: { modelAssetPath: assets + 'face_landmarker.task', delegate: 'CPU' },
      runningMode: 'IMAGE',
      numFaces: 2,
    });
  }).catch((error) => {
    detectorPromise = undefined;
    throw error;
  });
  return detectorPromise;
}

function photoCanvas(source, width, height) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 1536 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function scan(loadPhoto) {
  if (busy) return;
  setBusy(true);
  status('Analizando rostro…');
  try {
    const photo = await loadPhoto();
    const detector = await getDetector();
    const { faceLandmarks } = detector.detect(photo);
    if (faceLandmarks.length !== 1) {
      status(faceLandmarks.length ? 'Se detectó más de un rostro. Usa una foto de una sola persona.' : 'No se detectó un rostro. Prueba con una foto frontal y bien iluminada.', true);
      return;
    }
    const [landmarks] = faceLandmarks;
    guide = facialGuide(landmarks, photo.width / photo.height);
    if (viewer) {
      viewer.display(createFace(landmarks, photo));
      setWire(false);
    }
    byId('view-label').textContent = 'TU ROSTRO';
    renderGuide(guide);
    status('Guía de ajustes lista.');
    byId('guide-title').focus({ preventScroll: true });
    byId('guia').scrollIntoView({ block: 'start' });
  } catch (error) {
    console.error(error);
    status('No se pudo procesar la imagen. Prueba con otra foto o recarga la página.', true);
  } finally {
    setBusy(false);
  }
}

function scanFile(image) {
  if (!image || busy) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type)) {
    status('Elige un archivo JPG, PNG o WEBP.', true);
    return;
  }
  if (image.size > 15 * 1024 * 1024) {
    status('La foto supera el límite de 15 MB.', true);
    return;
  }
  stopCamera();
  void scan(async () => {
    const bitmap = await createImageBitmap(image);
    try {
      return photoCanvas(bitmap, bitmap.width, bitmap.height);
    } finally {
      bitmap.close();
    }
  });
}

drop.addEventListener('click', () => file.click());
file.addEventListener('change', () => {
  scanFile(file.files[0]);
  file.value = '';
});
drop.addEventListener('dragover', (event) => {
  event.preventDefault();
  if (!busy) drop.classList.add('dragging');
});
drop.addEventListener('dragleave', () => drop.classList.remove('dragging'));
drop.addEventListener('drop', (event) => {
  event.preventDefault();
  drop.classList.remove('dragging');
  scanFile(event.dataTransfer.files[0]);
});

cameraButton.addEventListener('click', async () => {
  if (stream || busy) return;
  if (!navigator.mediaDevices?.getUserMedia) {
    status('La cámara requiere HTTPS o localhost. También puedes subir una foto.', true);
    return;
  }
  const request = ++cameraRequest;
  cameraButton.disabled = true;
  status('Esperando permiso de cámara…');
  try {
    const allowed = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    if (request !== cameraRequest) {
      allowed.getTracks().forEach((track) => track.stop());
      return;
    }
    stream = allowed;
    video.srcObject = stream;
    await video.play();
    if (request !== cameraRequest) return;
    video.hidden = false;
    byId('camera-actions').hidden = false;
    byId('view-tools').hidden = true;
    status('Coloca el rostro de frente y toma una foto.');
  } catch (error) {
    if (request !== cameraRequest) return;
    stopCamera();
    status(error.name === 'NotAllowedError' ? 'El navegador denegó el acceso a la cámara. Puedes subir una foto.' : 'No se pudo abrir la cámara. Puedes subir una foto.', true);
  } finally {
    cameraButton.disabled = busy;
  }
});

byId('capture').addEventListener('click', () => {
  if (!video.videoWidth || busy) return;
  const photo = photoCanvas(video, video.videoWidth, video.videoHeight);
  stopCamera();
  void scan(() => photo);
});
byId('stop-camera').addEventListener('click', () => {
  stopCamera();
  status();
});
window.addEventListener('pagehide', stopCamera);
wireButton.addEventListener('click', () => setWire(wireButton.getAttribute('aria-pressed') !== 'true'));
byId('reset-view').addEventListener('click', () => viewer?.reset());

function renderGuide(result) {
  const groups = result.groups.map(({ category, region, controls }) => {
    const section = document.createElement('section');
    section.className = 'guide-group';
    const title = document.createElement('h3');
    title.textContent = category + ' → ' + region;
    section.append(title);

    for (const row of controls) {
      const entry = document.createElement('div');
      entry.className = 'guide-row';
      entry.innerHTML = '<div class="row-label"><strong></strong><span></span></div><div class="scale" aria-hidden="true"><i></i></div><div class="ends"><span></span><span></span></div>';
      entry.querySelector('strong').textContent = row.name;
      entry.querySelector('.row-label span').textContent = String(row.value);
      entry.querySelector('.scale').style.setProperty('--value', row.value + '%');
      const [start, end] = entry.querySelectorAll('.ends span');
      start.textContent = '0 · ' + row.start;
      end.textContent = row.end + ' · 100';
      section.append(entry);
    }
    return section;
  });

  const tips = [];
  if (result.angled) tips.push('La cara parece girada o inclinada. Toma otra foto de frente para mejorar las estimaciones.');
  if (result.mouthOpen) tips.push('Cierra la boca para estimar la altura de la boca y del mentón.');
  const warning = byId('guide-warning');
  warning.textContent = tips.join(' ');
  warning.hidden = !tips.length;
  byId('guide-groups').replaceChildren(...groups);
  byId('guide-empty').hidden = true;
  byId('guide-results').hidden = false;
  byId('copy-status').textContent = '';
  copyButton.hidden = false;
}

copyButton.addEventListener('click', async () => {
  if (!guide || busy) return;
  const text = guideText(guide);
  try {
    await navigator.clipboard.writeText(text);
    byId('copy-status').textContent = 'Ajustes copiados.';
  } catch {
    // Clipboard permissions can be restricted by hosted preview frames.
    const field = document.createElement('textarea');
    field.className = 'copy-field';
    field.setAttribute('aria-label', 'Ajustes de rostro en texto');
    field.readOnly = true;
    field.value = text;
    byId('copy-status').replaceChildren('Selecciona y copia los ajustes. ', field);
    field.focus();
    field.select();
  }
});
