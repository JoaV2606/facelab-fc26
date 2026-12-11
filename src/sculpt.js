const axes = {
  width: ['Anchura', 'Estrechar', 'Ensanchar'],
  height: ['Altura', 'Bajar', 'Subir'],
  depth: ['Profundidad', 'Atrás', 'Adelante'],
  shape: ['Forma', 'Redonda', 'Angular'],
  shift: ['Desplazamiento lateral', 'A la izquierda', 'A la derecha'],
  size: ['Tamaño', 'Más grande', 'Más pequeño'],
  volume: ['Volumen', 'Menos', 'Más'],
  reduce: ['Reducción', 'Neutro', 'Menos'],
  advance: ['Proyección', 'Neutro', 'Adelante'],
  lift: ['Elevación', 'Neutro', 'Subir'],
  round: ['Redondez', 'Neutro', 'Redonda'],
};

const form = ['width', 'height', 'depth', 'shape'];
const centered = [...form, 'shift'];
const placement = ['width', 'height', 'depth'];
const positionAndSize = [...placement, 'size'];
const heightAndVolume = ['height', 'volume'];
const eyelid = ['width', 'height', 'size'];
const widthAndHeight = ['width', 'height'];

const layers = {
  skeletal: 'Esqueleto',
  flesh: 'Tejido blando',
  fat: 'Grasa',
};

// The video shows the English menu. These labels describe its controls in Spanish.
const catalog = [
  ['Cabeza', {
    skeletal: [
      ['Cráneo', ['width', 'height', 'advance', 'shape', 'shift'], 'skull'],
      ['Coronilla', ['width', 'height', 'depth', 'round', 'shift']],
      ['Parte posterior del cráneo', centered],
      ['Sienes', form],
    ],
    flesh: [['Sienes', ['volume']]],
    fat: [['Parte superior del cuello', heightAndVolume]],
  }],
  ['Frente', {
    skeletal: [
      ['Parte superior de la frente', ['width', 'depth', 'lift', 'shape', 'shift']],
      ['Parte inferior de la frente', form],
    ],
    fat: [
      ['Centro de la frente', heightAndVolume],
      ['Laterales de la frente', heightAndVolume],
    ],
  }],
  ['Cejas', {
    skeletal: [
      ['Cejas', form, 'brows'],
      ['Centro de las cejas', centered],
      ['Extremos superiores externos de las cejas', form],
    ],
    flesh: [
      ['Centro de las cejas', heightAndVolume],
      ['Entrecejo', heightAndVolume],
    ],
  }],
  ['Ojos', {
    skeletal: [
      ['Ojos', positionAndSize, 'eyes'],
      ['Órbitas oculares', positionAndSize],
    ],
    flesh: [
      ['Centro del pliegue del párpado', positionAndSize],
      ['Parte externa del pliegue del párpado', positionAndSize],
      ['Parte interna del pliegue del párpado', positionAndSize],
      ['Centro del párpado inferior', eyelid],
      ['Parte externa del párpado inferior', eyelid],
      ['Parte interna del párpado inferior', eyelid],
      ['Centro del párpado superior', ['width', 'height', 'advance', 'size']],
      ['Parte externa del párpado superior', eyelid],
      ['Parte interna del párpado superior', eyelid],
      ['Comisura externa del ojo', eyelid],
      ['Comisura interna del ojo', eyelid],
    ],
    fat: [
      ['Párpado superior', heightAndVolume],
      ['Párpado inferior', heightAndVolume],
      ['Zona baja bajo el ojo', heightAndVolume],
    ],
  }],
  ['Orejas', {
    skeletal: [['Orejas', [...positionAndSize, 'shift']]],
    flesh: [
      ['Borde externo superior de la oreja', placement],
      ['Borde externo medio de la oreja', placement],
      ['Borde externo inferior de la oreja', placement],
      ['Parte interna superior de la oreja', placement],
      ['Parte interna inferior de la oreja', placement],
      ['Lóbulo de la oreja', placement],
      ['Trago de la oreja', placement],
    ],
    fat: [
      ['Borde externo superior de la oreja', ['volume']],
      ['Borde externo inferior de la oreja', ['volume']],
    ],
  }],
  ['Nariz', {
    skeletal: [
      ['Nariz', centered, 'nose'],
      ['Laterales del puente nasal', form],
      ['Centro del puente nasal', centered],
      ['Parte superior del puente nasal', centered],
    ],
    flesh: [
      ['Parte superior de la fosa nasal', form],
      ['Extremo externo superior de la fosa nasal', form],
      ['Centro superior de la fosa nasal', form],
      ['Parte inferior de la fosa nasal', form],
      ['Extremo del borde externo de la fosa nasal', form],
      ['Centro del borde externo de la fosa nasal', form],
      ['Parte superior de la punta nasal', centered],
      ['Debajo de la punta nasal', centered],
      ['Parte inferior de la punta nasal', centered],
    ],
    fat: [['Nariz', ['volume']]],
  }],
  ['Mejillas', {
    skeletal: [['Mejillas', form, 'cheeks']],
    flesh: [
      ['Mejillas', heightAndVolume],
      ['Parte superior externa de las mejillas', ['volume']],
      ['Parte superior interna de los ojos', heightAndVolume],
      ['Parte superior interna de las mejillas', ['volume']],
      ['Parte inferior externa de las mejillas', ['reduce']],
      ['Parte inferior interna de las mejillas', ['reduce']],
    ],
    fat: [
      ['Mejillas superiores', heightAndVolume],
      ['Mejillas inferiores', heightAndVolume],
      ['Carrillos junto a la mandíbula', heightAndVolume],
      ['Zona interna superior de las mejillas', heightAndVolume],
      ['Zona interna inferior de las mejillas', heightAndVolume],
      ['Sienes', heightAndVolume],
    ],
  }],
  ['Boca', {
    skeletal: [
      ['Boca', centered, 'mouth'],
      ['Zona exterior superior de la boca', form],
    ],
    flesh: [
      ['Comisuras de la boca', form],
      ['Centro de la abertura de los labios', form],
      ['Laterales de la abertura de los labios', form],
      ['Centro del borde superior del labio superior', centered],
      ['Laterales del borde superior del labio superior', form],
      ['Extremos del borde superior del labio superior', form],
      ['Centro del borde inferior del labio superior', centered],
      ['Laterales del borde inferior del labio superior', form],
      ['Grosor del labio superior', form],
      ['Surco bajo la nariz (filtrum)', centered],
      ['Grosor del labio inferior', form],
      ['Centro del borde superior del labio inferior', centered],
      ['Laterales del borde superior del labio inferior', form],
      ['Centro del borde inferior del labio inferior', centered],
      ['Laterales del borde inferior del labio inferior', form],
      ['Extremos del borde inferior del labio inferior', form],
      ['Surcos de las comisuras de la boca', ['reduce']],
    ],
    fat: [
      ['Laterales de la boca', heightAndVolume],
      ['Labio superior', heightAndVolume],
      ['Labio inferior', heightAndVolume],
    ],
  }],
  ['Dientes', {
    skeletal: [['Dientes superiores', widthAndHeight]],
  }],
  ['Mentón', {
    skeletal: [
      ['Mentón', centered, 'chin'],
      ['Parte superior del mentón', centered],
    ],
    flesh: [
      ['Hendidura del mentón', ['height', 'shift']],
      ['Laterales del mentón', ['reduce']],
    ],
    fat: [
      ['Mentón', heightAndVolume],
      ['Debajo del mentón', heightAndVolume],
    ],
  }],
  ['Mandíbula', {
    skeletal: [
      ['Mandíbula', form, 'jaw'],
      ['Parte interna superior de la mandíbula', form],
      ['Parte interna inferior de la mandíbula', form],
    ],
    flesh: [['Mandíbula', ['volume']]],
    fat: [['Mandíbula', heightAndVolume]],
  }],
];

export function sculptGuide(estimates = {}) {
  return catalog.map(([name, regionsByLayer]) => ({
    name,
    layers: Object.entries(regionsByLayer).map(([layer, regions]) => ({
      name: layers[layer],
      regions: regions.map(([name, axisKeys, estimateKey]) => ({
        name,
        controls: axisKeys.map((axis) => {
          const [name, start, end] = axes[axis];
          return { name, start, end, value: estimates[estimateKey]?.[axis] ?? null };
        }),
      })),
    })),
  }));
}

