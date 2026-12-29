import { CATALOG, EXTENDER } from './catalogo.js';
import { fitChain } from './chain.js';

const models = new Map([...CATALOG, EXTENDER].map(model => [model.id, model]));
const maxPieces = 500;
const maxWidth = 100;

// O identificador é o mesmo com ou sem @ e independentemente da caixa.
export function publicUsername(value) {
  if (typeof value !== 'string') throw new Error('invalid-username');
  const input = value.trim();
  if (!input) return '';
  if (!/^@?[a-z0-9][a-z0-9_]{2,23}$/i.test(input)) throw new Error('invalid-username');
  return input.replace(/^@/, '').toLowerCase();
}

export function presetName(value) {
  if (typeof value !== 'string' || value.length > 256) throw new Error('invalid-name');
  const name = value.normalize('NFC').replace(/\s+/gu, ' ').trim();
  if ([...name].length > 50 || !/[\p{L}\p{N}\p{S}]/u.test(name)
      || /[\p{Cc}\p{Cf}\p{Cs}<>@]|\/\/|www\.|(?:mailto|javascript|data):/iu.test(name)) {
    throw new Error('invalid-name');
  }
  return name;
}

function check(condition) {
  if (!condition) throw new Error('invalid-design');
}

// Leia só propriedades de dados. Não execute getters, iteradores ou métodos
// fornecidos junto com um preset, nem copie campos privados do rascunho.
function field(source, key) {
  const descriptor = Object.getOwnPropertyDescriptor(source, key);
  check(!descriptor || Object.hasOwn(descriptor, 'value'));
  return descriptor?.value;
}

function record(source) {
  check(source && typeof source === 'object'
    && (Object.getPrototypeOf(source) === Object.prototype || Object.getPrototypeOf(source) === null));
}

function color(value) {
  check(typeof value === 'string' && /^#[\da-f]{6}$/i.test(value));
  return value.toUpperCase();
}

function measure(value, min, max) {
  check(Number.isFinite(value) && value >= min && value <= max);
  return Math.round(value * 10) / 10;
}

export function presetDesign(source) {
  record(source);
  const type = field(source, 'threadType');
  const threadType = type === undefined ? 'plain' : type;
  check(threadType === 'plain' || threadType === 'chain');
  const threadColor = color(field(source, 'threadColor'));
  const target = measure(field(source, 'target'), 15, 150);
  let count = 0;

  function pieces(list, hanging) {
    check(Array.isArray(list) && (hanging || list.length > 0));
    count += list.length;
    if (count > maxPieces || (hanging && list.length > 24)) throw new Error('design-too-large');
    const items = [];
    for (let i = 0; i < list.length; i++) {
      const raw = field(list, i);
      record(raw);
      const model = models.get(field(raw, 'modelId'));
      check(model && !(hanging && model === EXTENDER));
      const piece = { modelId: model.id, color: color(field(raw, 'color')) };
      const width = field(raw, 'width');
      if (width !== undefined) {
        check(model.estimated);
        piece.width = measure(width, 0.1, maxWidth);
      }
      const finish = field(raw, 'finish');
      const flipped = field(raw, 'flipped');
      const children = field(raw, 'children');
      if (model === EXTENDER) {
        check(finish === undefined && flipped === undefined);
        piece.children = pieces(children, true);
      } else {
        check(children === undefined && (finish === undefined || finish === 'opal'));
        check(flipped === undefined || typeof flipped === 'boolean');
        if (finish) piece.finish = finish;
        if (flipped) piece.flipped = true;
      }
      const offset = field(raw, 'offsetMm');
      if (offset !== undefined) {
        check(!hanging && Number.isFinite(offset) && Math.abs(offset) <= maxPieces * maxWidth / 2);
        if (threadType === 'chain') piece.offsetMm = offset;
      }
      items.push(piece);
    }
    return items;
  }

  const items = pieces(field(source, 'items'), false);
  if (threadType === 'chain') fitChain(items, target);
  const design = { items, threadType, threadColor, target };
  if (new TextEncoder().encode(JSON.stringify(design)).length > 65536) throw new Error('design-too-large');
  return design;
}
