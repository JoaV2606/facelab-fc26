import { sculptGuide } from './sculpt.js';

// The menu paths and axis directions come from the supplied FC 26 tutorial.
// The intervals estimate starting values from relative frontal proportions.
export function facialGuide(landmarks, aspect) {
  const point = (index) => [landmarks[index].x * aspect, landmarks[index].y];
  const delta = (first, last) => point(last).map((value, axis) => value - point(first)[axis]);
  const [eyeX, eyeY] = delta(33, 263);
  const tilt = Math.atan2(eyeY, eyeX);
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  const horizontal = (first, last) => {
    const [x, y] = delta(first, last);
    return Math.abs(x * cos + y * sin);
  };
  const vertical = (first, last) => {
    const [x, y] = delta(first, last);
    return Math.abs(y * cos - x * sin);
  };
  const width = horizontal(234, 454);
  const height = vertical(10, 152);
  const lowerFace = vertical(2, 152);
  const eyeWidth = (horizontal(33, 133) + horizontal(362, 263)) / 2;
  const browHeight = (vertical(105, 159) + vertical(334, 386)) / 2;
  const rightHalf = horizontal(1, 454);
  const leftHalf = horizontal(234, 1);
  const angled = Math.abs(rightHalf - leftHalf) > width * 0.23 || Math.abs(tilt) > 0.28;
  const mouthOpen = vertical(13, 14) > height * 0.034;

  function estimate(measurement, left, right) {
    if (!Number.isFinite(measurement)) return null;
    const fraction = Math.max(0, Math.min(1, (measurement - left) / (right - left)));
    return Math.round((10 + fraction * 80) / 5) * 5;
  }

  const estimates = {
    skull: { width: estimate(horizontal(127, 356) / height, 0.63, 0.87) },
    brows: { height: estimate(browHeight / height, 0.045, 0.13) },
    eyes: {
      width: estimate(horizontal(133, 362) / width, 0.17, 0.30),
      size: estimate(eyeWidth / width, 0.27, 0.17),
    },
    nose: {
      width: estimate(horizontal(98, 327) / width, 0.21, 0.36),
      height: estimate(lowerFace / height, 0.25, 0.42),
    },
    cheeks: { width: estimate(width / horizontal(127, 356), 0.88, 1.10) },
    mouth: {
      width: estimate(horizontal(61, 291) / width, 0.30, 0.46),
      height: mouthOpen ? null : estimate(vertical(13, 152) / lowerFace, 0.49, 0.78),
    },
    chin: {
      width: estimate(horizontal(148, 377) / width, 0.19, 0.33),
      height: mouthOpen ? null : estimate(vertical(17, 152) / height, 0.21, 0.12),
    },
    jaw: { width: estimate(horizontal(172, 397) / width, 0.64, 0.91) },
  };

  return { angled, mouthOpen, categories: sculptGuide(estimates) };
}

export function guideText(guide) {
  const lines = [
    'FC 26 · Carrera de jugador',
    'Cabeza → Esculpir → Esculpido avanzado',
    'Valores sugeridos (0–100) para la cabeza base que elijas.',
  ];

  for (const category of guide.categories) {
    for (const layer of category.layers) {
      for (const region of layer.regions) {
        const suggestions = region.controls.filter(({ value }) => value !== null);
        if (!suggestions.length) continue;
        lines.push('', category.name + ' → ' + layer.name + ' → ' + region.name);
        for (const { name, value, start, end } of suggestions) {
          lines.push(name + ' = ' + value + ' (' + start + ' → ' + end + ')');
        }
      }
    }
  }
  return lines.join('\n');
}
