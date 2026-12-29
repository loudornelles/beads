import { strandSize } from './beads.js';

const silver = '#B6BCC5';
const extender = (...children) => ({ modelId: 'extender', color: silver, children });
const metal = modelId => ({ modelId, color: silver });
const eye = metal('eye-link');
const pair = metal('link-pair');
const ring = metal('jump-link');

// Montagem inicial. Cada repetição ganha sua própria cópia ao abrir a bancada.
const rondelle = { modelId: 'aurora-glass', color: '#DBCEC1' };
const pinkBell = extender({ modelId: 'bell-flower', color: '#EFA8BE' });
const pinkStrawberry = extender({ modelId: 'strawberry', color: '#EFA8BE' });
export const STARTER = {
  threadColor: silver,
  target: 38,
  items: [rondelle, pinkBell, rondelle, pinkStrawberry, rondelle, pinkBell, rondelle],
  selected: 5
};

// Emily, do centro para a nuca. Só a argola de cada extensor ocupa o fio.
const pearl = { modelId: 'assorted-pearl', color: '#F0EFF4' };
const prism = { modelId: 'prism-ball', color: '#D8D3E9' };
const clear = { ...prism, color: '#E8DFDF', width: 6 };
const small = { ...prism, color: '#E3DCD1', width: 4 };
const doubleStar = extender(
  small,
  { modelId: 'glass-star-10', color: '#8ACFDA' },
  { modelId: 'glass-star-8', color: '#DDD8CB' }
);
const emilySide = [
  eye, small, eye, extender(small, { modelId: 'glass-star-8', color: '#A3D4E9' }),
  eye, small, eye, extender({ modelId: 'glass-heart', color: '#75BEC6' }, small),
  eye, clear, eye, extender(pearl),
  eye, prism, eye, ring, eye, clear, eye, pair,
  ...Array.from({ length: 8 }, () => [eye, pearl, eye, ring]).flat()
];
// O fecho e o par de elos com argola ocupam 10 mm de cada lado.
const emilyCenter = 1 + emilySide.length;

const emily = {
  id: 'emily',
  name: 'Emily',
  target: 42,
  threadColor: silver,
  items: [metal('clasp'), ...emilySide.slice().reverse(), doubleStar, ...emilySide, pair, ring],
  center: emilyCenter,
  preview: [emilyCenter - 12, emilyCenter + 13],
  previous: originalEmily
};

// Louise é montada a partir da framboesa central. As duas metades variam
// levemente de tom, como as flores translúcidas da referência.
const pink = { modelId: 'pink-sphere', color: '#DB99C5' };
const faceted = { modelId: 'aurora-glass', color: '#F0BEDC', width: 4 };
const charm = (modelId, color, width = 5) => ({ modelId: 'extender', color: silver, width, children: [{ modelId, color }] });
const leaf = charm('tiny-leaf', '#BDB459');
const fruit = extender({ modelId: 'glass-raspberry', color: '#9555A4' });

function flowers(right) {
  const blossom = charm('plum-blossom', right ? '#F2B5C8' : '#D980AB');
  const bell = charm('bell-flower', right ? '#CB84D6' : '#E3BDE3');
  return [blossom, leaf, bell, leaf, blossom, leaf].flatMap((pendant, i) =>
    [eye, i < 2 ? faceted : pink, eye, pendant]);
}
const front = [...flowers(false).reverse(), fruit, ...flowers(true)];
const start = [metal('clasp'), leaf];
const end = [leaf, pair, ring];
const fixedLength = strandSize([...start, ...front, ...end]).mm;

function backChain(mm) {
  // Distribui a sobra em elos e esferas de tamanhos fixos, sem esticar as peças.
  const repeat = [pair, pink, ring];
  const step = strandSize(repeat).mm;
  const chain = [];
  while (step > 0 && mm >= step) {
    chain.push(...repeat);
    mm -= step;
  }
  if (mm >= 10) chain.push(pair, pink);
  else if (mm >= 5) chain.push(pair);
  if (mm % 5 >= 2.5) chain.push({ ...eye, width: 2.5 });
  return chain;
}

export const louise = {
  id: 'louise',
  name: 'Louise',
  threadColor: silver,
  easeCm: 2.5,
  previous(neck) { return this.fit(neck, 0); },
  fit(neck, ease = this.easeCm) {
    // A folga fica na corrente, sem alterar o tamanho dos pingentes.
    const target = neck + ease;
    const chain = backChain((target * 10 - fixedLength) / 2);
    const items = [...start, ...chain.slice().reverse(), ...front, ...chain, ...end];
    const center = items.indexOf(fruit);
    return { items, target, center, preview: [center - 12, center + 13] };
  }
};

// Lauren. Cada intervalo soma 18 mm com três elos duplos e a argola do pingente.
const opalCharm = (modelId, size = {}) => ({
  modelId: 'extender', color: silver, width: 3,
  children: [{ modelId, color: '#F8F7F5', ...size, finish: 'opal' }]
});
const berry = opalCharm('aurora-strawberry');
const opalLeaf = opalCharm('iridescent-leaf');
const laurenCrystal = opalCharm('prism-ball', { width: 4 });
const laurenGap = [pair, pair, pair];
const laurenSide = [
  opalLeaf,
  opalCharm('glitter-butterfly'),
  opalLeaf,
  opalCharm('iridescent-drop'),
  laurenCrystal
].flatMap(pendant => [...laurenGap, pendant]);
const laurenFront = [...laurenSide.slice().reverse(), berry, ...laurenSide];
// As duas terminações medem 21 mm. Só a corrente entre elas e os cristais varia.
const laurenStart = [metal('clasp'), { ...ring, width: 4 }, eye, pair];
const laurenEnd = [pair, pair, pair, { ...ring, width: 6 }];
const laurenFixed = strandSize([...laurenStart, ...laurenFront, ...laurenEnd]).mm;

function laurenChain(target) {
  const mm = (target * 10 - laurenFixed) / 2;
  const chain = Array(Math.floor(mm / 5)).fill(pair);
  if (mm % 5 >= 2.5) chain.push({ ...eye, width: 2.5 });
  return chain;
}

const lauren = {
  id: 'lauren',
  name: 'Lauren',
  threadColor: silver,
  easeCm: 2.5,
  previous(neck) {
    // Reconhece os rascunhos intactos das versões com um só cristal.
    const target = neck + this.easeCm;
    const chain = laurenChain(target);
    const outer = laurenGap.length + 1;
    const oldRight = [
      ...laurenFront.slice(outer, -outer), ...chain.slice().reverse(),
      { ...ring, width: 4 }, ...Array(6).fill(pair), ring
    ];
    const single = [...laurenStart, ...chain, laurenCrystal, ...laurenGap, ...oldRight];
    const byClasp = [metal('clasp'), ...Array(5).fill(pair), { ...laurenCrystal, width: 4 }, ...chain, ...oldRight];
    const colors = {
      'aurora-strawberry': '#F2ABBD', 'iridescent-leaf': '#F1C9BD',
      'glitter-butterfly': '#DCDDE6', 'iridescent-drop': '#F6E3A3', 'prism-ball': '#E3DCD1'
    };
    function oldPalette(item) {
      if (!item.children) return item;
      const { finish, ...child } = item.children[0];
      child.color = colors[child.modelId];
      return { ...item, children: [child] };
    }
    return [
      { items: byClasp.map(oldPalette), target, migrationKey: 'lauren' },
      { items: single.map(oldPalette), target, migrationKey: 'lauren.opal' },
      { items: single, target, migrationKey: 'lauren.crystals' }
    ];
  },
  fit(neck) {
    const target = neck + this.easeCm;
    const chain = laurenChain(target);
    const items = [...laurenStart, ...chain, ...laurenFront, ...chain.slice().reverse(), ...laurenEnd];
    const center = items.indexOf(berry);
    return { items, target, center, preview: [center - 8, center + 9] };
  }
};

// Sara. Os pingentes são montados de cima para baixo. As duas pérolas
// externas passam pelo fio principal, logo depois do último cristal.
const gold = '#D4A437';
const goldPair = { ...pair, color: gold };
const goldDangle = (...children) => ({ modelId: 'extender', color: gold, width: 4, children });
const ivory = { ...pearl, color: '#FAEBD4' };
const smoky = { ...rondelle, color: '#77556C', width: 4.5 };
const saraFlower = goldDangle(ivory, { modelId: 'bell-flower', color: '#3C243A', width: 12, flipped: true });
const saraSide = [
  goldPair, goldPair, goldDangle(smoky, ivory),
  goldPair, goldPair, goldDangle(ivory),
  goldPair, goldPair, goldDangle(smoky), ivory,
  ...Array(28).fill(goldPair)
];
const saraCenter = 1 + saraSide.length;
const sara = {
  id: 'sara',
  name: 'Sara',
  target: 40,
  threadColor: gold,
  previous() {
    const items = this.items.slice();
    items[this.center] = goldDangle(ivory, { modelId: 'cup-flower', color: '#3C243A', width: 12 });
    return { items };
  },
  items: [
    { modelId: 'clasp', color: gold }, ...saraSide.slice().reverse(),
    saraFlower, ...saraSide, goldPair, { ...ring, color: gold }
  ],
  center: saraCenter,
  preview: [saraCenter - 10, saraCenter + 11]
};

// Márcia. As pérolas separam cada pingente, do coração até as folhinhas.
const marciaPearl = { ...pearl, color: '#F6EEE4' };
const marciaHeart = extender({ modelId: 'floral-heart', color: '#A8C5B2' });
const marciaEye = { ...eye, width: 2.5 };
function leafRing(count = 1) {
  const children = Array.from({ length: count }, () => ({ modelId: 'tiny-leaf', color: '#CAD467' }));
  return { modelId: 'extender', color: silver, width: 3, children };
}
const marciaSide = [
  ...[
    charm('gilded-leaf', '#EDDB93', 5),
    charm('gilded-rose', '#ADCBBA', 4),
    leafRing(2), leafRing(), leafRing(), leafRing()
  ].flatMap(pendant => [marciaEye, marciaPearl, marciaEye, pendant]),
  ...Array.from({ length: 11 }, () => [eye, marciaPearl, eye]).flat()
];
// As duas terminações medem 10 mm cada e mantêm o coração no centro.
const marciaCenter = 1 + marciaSide.length;
const marcia = {
  id: 'marcia',
  name: 'Márcia',
  target: 42,
  threadColor: silver,
  items: [
    metal('clasp'), ...marciaSide.slice().reverse(), marciaHeart,
    ...marciaSide, pair, ring
  ],
  center: marciaCenter,
  preview: [marciaCenter - 12, marciaCenter + 13]
};

// A ordem desta lista define a ordem no menu. O recorte da miniatura é opcional.
export const PRESETS = [emily, louise, lauren, sara, marcia];

// Referência para reconhecer rascunhos intactos do primeiro modelo, com cinco extensores.
function originalEmily() {
  const pearl = { modelId: 'pearl', color: '#F9F1DF' };
  const crystal = { modelId: 'crystal', color: '#CCD1DE' };
  const spacer = { modelId: 'spacer', color: '#A0A4AF' };
  const seed = { modelId: 'seed', color: '#F2D3B0' };
  const side = [
    pearl, spacer, crystal, pearl, spacer, crystal, seed,
    extender({ modelId: 'heart', color: '#96CFDC' }, seed),
    crystal, seed, extender(seed, { modelId: 'glass-star-8', color: '#37AEDE' }),
    seed, crystal
  ];
  const center = extender(
    { modelId: 'round', color: '#EFD5BB' },
    { modelId: 'glass-star-10', color: '#C0E2E9' },
    { modelId: 'glass-star-8', color: '#E6D3B4' }
  );
  return { target: 42, items: [...side, center, ...side.slice().reverse()] };
}
