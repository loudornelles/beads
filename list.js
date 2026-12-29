import { extenderHeight, modelFor, renderSwatch, strandSize, widthLabel, sharedLeafRing } from './beads.js';
import { shopLink } from './shop.js';
import { nameOf } from './catalog-en.js';
import { formatNumber, t } from './i18n.js';

function makeElement(tag, className, value) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (value !== undefined) el.textContent = value;
  return el;
}

export function renderList(items, targetCm, onSelect, threadType = 'plain') {
  const sequence = document.getElementById('sequence');
  const materials = document.getElementById('materials');
  const chips = document.createDocumentFragment();
  const rows = document.createDocumentFragment();
  const swatches = [];
  const groups = new Map();
  const { mm, estimated } = strandSize(items);
  const chain = threadType === 'chain';
  const chainMm = Math.max(targetCm * 10, mm);
  let count = 0;
  let extenders = 0;

  function thumbnail(className, model, color) {
    const canvas = makeElement('canvas', className);
    canvas.setAttribute('aria-hidden', 'true');
    swatches.push({ canvas, model, color });
    return canvas;
  }

  function appendPiece(parent, item, position, label, select) {
    const model = modelFor(item);
    if (!model) return;
    count += 1;
    const color = (item.color || model.color).toUpperCase();
    const key = [model.id, model.width, color, model.finish].join('|');
    // A orientação muda a montagem, mas a conta comprada é a mesma.
    const group = groups.get(key) ?? { model, color, quantity: 0, flipped: 0 };
    group.quantity += 1;
    if (item.flipped) group.flipped += 1;
    if (model.estimated) group.model = model;
    groups.set(key, group);

    const li = document.createElement('li');
    let placement = '';
    if (chain && parent === chips) {
      const distance = formatNumber(chainMm / 2 + item.offsetMm) + ' mm';
      placement = t('Centro a ' + distance + ' da ponta esquerda', 'Center ' + distance + ' from the left end');
      const caption = makeElement('span', 'chain-distance', distance);
      caption.title = placement;
      caption.setAttribute('aria-hidden', 'true');
      li.append(caption);
    }
    const chip = makeElement('button', 'sequence-chip');
    if (item.flipped) chip.classList.add('flipped');
    const detail = nameOf(model) + ', ' + widthLabel(model) + t(', cor ', ', color ') + color
      + (item.flipped ? t(', virada 180°', ', flipped 180°') : '')
      + (placement ? ', ' + placement : '');
    chip.type = 'button';
    chip.title = detail;
    chip.setAttribute('aria-label', t('Editar ', 'Edit ') + label + ', ' + detail);
    chip.append(makeElement('span', 'sequence-number', position), thumbnail('sequence-bead', model, color));
    chip.addEventListener('click', select);
    li.append(chip);
    parent.append(li);
    return li;
  }

  items.forEach((item, index) => {
    const position = index + 1;
    const isExtender = item.modelId === 'extender';
    const label = (isExtender ? t('extensor na posição ', 'dangle at position ') : t('conta ', 'bead ')) + position;
    const column = appendPiece(chips, item, position, label, () => onSelect(index));
    if (!isExtender || !column) return;

    extenders++;
    column.className = 'extender-column';
    column.style.setProperty('--metal', item.color);
    if (!item.children.length) {
      column.append(makeElement('span', 'extender-caption', t('Vazio', 'Empty')));
      return;
    }
    const stack = makeElement('ol', 'extender-stack');
    const shared = sharedLeafRing(item);
    column.classList.toggle('shared-ring', shared);
    stack.setAttribute('aria-label', shared
      ? t('Folhinhas na mesma argola, da esquerda para a direita', 'Leaves on the same ring, left to right')
      : t('Contas do ' + label + ', de cima para baixo', 'Beads on the ' + label + ', top to bottom'));
    item.children.forEach((child, i) => {
      const childLabel = t('conta ' + (i + 1) + ' do ', 'bead ' + (i + 1) + ' on the ') + label;
      appendPiece(stack, child, position + '.' + (i + 1), childLabel, () => onSelect(index, i));
    });
    const height = Math.round(extenderHeight(item) * 10) / 10;
    const prefix = shared ? t('Mesma argola · ', 'Same ring · ') : '';
    const caption = makeElement('span', 'extender-caption', prefix + '≈ ' + formatNumber(height) + ' mm');
    caption.title = t('Altura aproximada a partir do fio', 'Approximate length from the strand');
    column.append(stack, caption);
  });

  let hasShopLinks = false;
  let hasEstimates = false;
  for (const { model, color, quantity, flipped } of groups.values()) {
    if (model.estimated) hasEstimates = true;
    const row = document.createElement('tr');
    const modelCell = document.createElement('td');
    const modelLabel = makeElement('span', 'material-model');
    modelLabel.append(thumbnail('material-bead', model, color), nameOf(model));
    modelCell.append(modelLabel);
    if (flipped) {
      const note = t(flipped === 1 ? '1 virada' : flipped + ' viradas', flipped + ' flipped');
      modelCell.append(makeElement('small', 'material-flipped', note + ' 180°'));
    }
    if (model.shopUrl) {
      hasShopLinks = true;
      modelCell.append(shopLink(model, model.listUrl || model.shopUrl));
    }

    const colorCell = document.createElement('td');
    const colorLabel = makeElement('span', 'material-color');
    const dot = makeElement('i', 'color-dot');
    dot.style.backgroundColor = color;
    if (model.finish === 'opal') {
      dot.style.backgroundImage = 'linear-gradient(125deg, #A4DCECB3, #FFFFFFD9, #FFACD18F, #B7AEFF8F, #9DEFE88C)';
      colorLabel.title = t('Acabamento furta-cor', 'Iridescent finish');
    }
    dot.setAttribute('aria-hidden', 'true');
    colorLabel.append(dot, color);
    colorCell.append(colorLabel);

    row.append(modelCell, makeElement('td', '', widthLabel(model)),
      colorCell, makeElement('td', '', quantity));
    rows.append(row);
  }

  if (count === 0) {
    chips.append(makeElement('li', 'list-empty', t('O fio está vazio.', 'The strand is empty.')));
    const row = document.createElement('tr');
    const empty = makeElement('td', 'list-empty', t('Adicione uma conta ao fio para começar a lista.', 'Add a bead to the strand to start your list.'));
    empty.colSpan = 4;
    row.append(empty);
    rows.append(row);
  }
  sequence.replaceChildren(chips);
  sequence.classList.toggle('has-extenders', !!extenders);
  materials.replaceChildren(rows);
  document.getElementById('list-shop-note').hidden = !hasShopLinks;
  const guide = chain
    ? t('A medida acima de cada peça indica a distância da ponta esquerda da corrente até o centro da peça.',
      'The number above each piece shows how far its center is from the left end of the chain.')
    : extenders ? t('Siga o fio da esquerda para a direita.', 'Follow the strand from left to right.')
      : t('Siga a sequência da esquerda para a direita.', 'Follow the sequence from left to right.');
  document.getElementById('sequence-help').textContent = guide
    + (extenders ? t(' Monte as peças empilhadas de cima para baixo. A altura indicada vai do fio até a ponta.',
      ' Assemble stacked beads from top to bottom. Length is measured from the strand to the tip.') : '')
    + t(' Selecione uma peça para editá-la.', ' Select a piece to edit it.');
  document.getElementById('material-width').textContent = extenders ? t('Largura', 'Width') : t('Largura no fio', 'Width on strand');
  const beads = count - extenders;
  const beadCount = beads + (beads === 1 ? t(' conta', ' bead') : t(' contas', ' beads'));
  document.getElementById('list-count').textContent = extenders
    ? beadCount + ' · ' + extenders + (extenders === 1 ? t(' extensor', ' dangle') : t(' extensores', ' dangles'))
    : beadCount;
  const used = formatNumber(mm / 10) + ' cm';
  const target = formatNumber(targetCm) + ' cm';
  const length = formatNumber(chainMm / 10) + ' cm';
  const total = chain
    ? t(used + ' ocupados na corrente de ' + length + '.', used + ' of the ' + length + ' chain used.')
      + (mm > targetCm * 10 ? t(' O alvo é de ', ' The target is ') + target + '.' : '')
    : t(used + (extenders ? ' ocupados no fio de ' : ' em contas de um fio de ') + target + '.',
      used + ' of the ' + target + ' strand used.');
  document.getElementById('list-total').textContent = (estimated ? '≈ ' : '') + total
    + (extenders ? t(' A medida inclui as argolas e exclui as contas penduradas.', ' This includes the jump rings and excludes the hanging beads.') : '')
    + (hasEstimates ? t(' Há medidas estimadas.', ' Some measurements are estimates.') : '');
  for (const { canvas, model, color } of swatches) renderSwatch(canvas, model, color);
}
