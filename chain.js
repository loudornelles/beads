import { modelFor, strandSize } from './beads.js';

// A posição é a do centro da peça, em milímetros, a partir do meio do colar.
// Assim, os pingentes continuam centralizados ao mudar o comprimento da base.
const width = item => modelFor(item).width;
const mm = n => Math.round(n * 1000) / 1000;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function chainLength(items, target) {
  return Math.max(target * 10, strandSize(items).mm);
}

// Reserva só a largura de cada peça no fio. Nem as folgas nem os elos
// desenhados na própria corrente entram na contagem de materiais.
export function fitChain(items, target) {
  const used = strandSize(items).mm;
  const half = Math.max(used, target * 10) / 2;
  let left = -half;
  let right = half - used;
  let packed = -used / 2;
  for (const item of items) {
    const w = width(item);
    const center = Number.isFinite(item.offsetMm) ? item.offsetMm : packed + w / 2;
    item.offsetMm = mm(clamp(center, left + w / 2, right + w / 2));
    left = item.offsetMm + w / 2;
    right += w;
    packed += w;
  }
}

export function resizeChain(items, previous, target) {
  const half = chainLength(items, previous) / 2;
  const delta = chainLength(items, target) / 2 - half;
  const start = items[0], end = items.at(-1);
  if (start?.modelId === 'clasp' && mm(start.offsetMm - width(start) / 2) === -half) start.offsetMm -= delta;
  if (end?.modelId === 'jump-link' && mm(end.offsetMm + width(end) / 2) === half) end.offsetMm += delta;
  fitChain(items, target);
}

// O ponto marcado tem preferência. Sem marca, a nova peça entra depois da
// seleção. Preserve as vizinhas sempre que a peça couber no intervalo.
export function insertOnChain(items, target, item, offset, after = -1) {
  const w = width(item);
  const half = Math.max(target * 10, strandSize(items).mm + w) / 2;
  const marked = Number.isFinite(offset);
  let index = marked ? items.findIndex(other => other.offsetMm > offset) : after + 1;
  if (index < 0) index = items.length;
  // Um toque na margem do desenho ainda insere a conta dentro do colar.
  const start = items[0], end = items.at(-1);
  if (index === 0 && start?.modelId === 'clasp' && start.offsetMm - width(start) / 2 <= -half) index++;
  if (index === items.length && end?.modelId === 'jump-link' && end.offsetMm + width(end) / 2 >= half) index--;
  const before = items[index - 1], next = items[index];
  const min = before ? before.offsetMm + (width(before) + w) / 2 : -half + w / 2;
  const max = next ? next.offsetMm - (width(next) + w) / 2 : half - w / 2;
  const desired = marked ? offset : before ? min : 0;
  item.offsetMm = clamp(desired, min, max);
  items.splice(index, 0, item);
  fitChain(items, target);
  return index;
}

// A prévia do arraste não pode alterar as posições do rascunho original.
export function moveOnChain(items, target, from, offset) {
  const moved = items.map(item => ({ ...item }));
  const [item] = moved.splice(from, 1);
  const index = insertOnChain(moved, target, item, offset);
  return { items: moved, index };
}

// Espelhe a distribuição das folgas em duas metades, sem encolher as contas.
export function mirrorChain(items, target) {
  const used = strandSize(items).mm;
  const length = Math.max(used, target * 10);
  const half = Math.max(used, target * 5);
  const ratio = length > used ? (half - used) / (length - used) : 0;
  let cursor = 0;
  for (const item of items) {
    const w = width(item);
    const gap = item.offsetMm + length / 2 - cursor - w / 2;
    item.offsetMm = mm(cursor + w / 2 + gap * ratio - half);
    cursor += w;
  }
  const copy = structuredClone(items).reverse();
  for (const item of copy) item.offsetMm *= -1;
  return items.concat(copy);
}
