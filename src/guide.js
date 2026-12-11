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

  function control(name, start, end, measurement, left, right) {
    const fraction = Math.max(0, Math.min(1, (measurement - left) / (right - left)));
    return { name, start, end, value: Math.round((10 + fraction * 80) / 5) * 5 };
  }

  const widthControl = (name, measurement, left, right) => control(name, 'Narrow', 'Widen', measurement, left, right);
  const heightControl = (name, measurement, left, right) => control(name, 'Down', 'Up', measurement, left, right);

  return {
    angled,
    mouthOpen,
    groups: [
      { category: 'Head', region: 'Skull', controls: [
        widthControl('Anchura de la cabeza', horizontal(127, 356) / height, 0.63, 0.87),
      ] },
      { category: 'Brows', region: 'Eyebrows', controls: [
        heightControl('Altura de las cejas', browHeight / height, 0.045, 0.13),
      ] },
      { category: 'Eyes', region: 'Eyes', controls: [
        widthControl('Separación del conjunto de ojos', horizontal(133, 362) / width, 0.17, 0.30),
        control('Tamaño de los ojos', 'Larger', 'Smaller', eyeWidth / width, 0.27, 0.17),
      ] },
      { category: 'Nose', region: 'Nose', controls: [
        widthControl('Anchura de la nariz', horizontal(98, 327) / width, 0.21, 0.36),
        heightControl('Altura de la nariz', lowerFace / height, 0.25, 0.42),
      ] },
      { category: 'Cheeks', region: 'Cheeks', controls: [
        widthControl('Anchura de los pómulos', width / horizontal(127, 356), 0.88, 1.10),
      ] },
      { category: 'Mouth', region: 'Mouth', controls: [
        widthControl('Anchura de la boca', horizontal(61, 291) / width, 0.30, 0.46),
        ...(mouthOpen ? [] : [
          heightControl('Altura de la boca', vertical(13, 152) / lowerFace, 0.49, 0.78),
        ]),
      ] },
      { category: 'Chin', region: 'Chin', controls: [
        widthControl('Anchura del mentón', horizontal(148, 377) / width, 0.19, 0.33),
        ...(mouthOpen ? [] : [
          heightControl('Altura del mentón', vertical(17, 152) / height, 0.21, 0.12),
        ]),
      ] },
      { category: 'Jaw', region: 'Jaw', controls: [
        widthControl('Anchura de la mandíbula', horizontal(172, 397) / width, 0.64, 0.91),
      ] },
    ],
  };
}

export function guideText(guide) {
  return [
    'FC 26 · Carrera de jugador',
    'Head → Sculpt → Advanced Sculpt · Capa Skeletal',
    'Valores iniciales estimados (0–100). El parecido depende de la cabeza base.',
    ...guide.groups.flatMap(({ category, region, controls }) => [
      '', `${category} → ${region}`,
      ...controls.map((row) => `${row.start} → ${row.end} = ${row.value} (${row.name})`),
    ]),
  ].join('\n');
}
