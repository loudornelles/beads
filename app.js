import { CATALOG, modelFor, renderSwatch, strandSize, widthLabel, extenderHeight, sharedLeafRing } from './beads.js';
import { ACCESSORIES, EXTENDER } from './catalogo.js';
import { PRESETS, STARTER } from './modelos.js';
import { chainLength, fitChain, insertOnChain, moveOnChain, resizeChain, mirrorChain } from './chain.js';
import { shopLink } from './shop.js';
import { DEFAULT_THREAD_COLOR, drawLine, drawNeck } from './previews.js';
import { setupSkinPicker, skinTone } from './skin.js';
import { icon, insertIcons } from './icons.js';
import { renderList } from './list.js';
import { openExport, openNeck } from './export.js';
import { t, formatNumber, setupLanguage } from './i18n.js';
import { familyName, nameOf, packOf } from './catalog-en.js';
import { setupLibrary } from './library.js';

const $ = id => document.getElementById(id);
const threadPresets = document.querySelectorAll('.thread-presets button');
const byId = new Map([...CATALOG, EXTENDER].map(model => [model.id, model]));
const catalogItems = [...CATALOG, ...ACCESSORIES];
const finishTiles = new Map();
const storageKey = 'bancada-de-beads.rascunho.v1';
const accountDraft = storageKey + '.session';
let accountId = null;
const quantity = n => n + (n === 1 ? t(' conta', ' bead') : t(' contas', ' beads'));
const isMetal = model => model?.family === 'Metálicas' || model?.metallic === true;
const piece = model => ({ modelId: model.id, color: catalogColor(model) });

// A versão anterior salvava o exemplo automaticamente, mesmo sem nenhuma edição.
function isPreviousSample(data) {
  const ids = ['pearl','spacer','crystal','pearl','flower','oval','spacer','strawberry','spacer','oval','flower','pearl','crystal','spacer','pearl'];
  return data.target === 38 && data.neck === 34 && data.threadColor === DEFAULT_THREAD_COLOR
    && data.selected === 7 && data.selectedChild === -1 && data.onExtender === false
    && data.items.length === ids.length && data.items.every((item, i) =>
      item?.modelId === ids[i] && item.color === byId.get(ids[i])?.color && item.width == null && !item.flipped);
}

function savedColor(value, fallback) {
  return typeof value === 'string' && /^#[\da-f]{6}$/i.test(value) ? value.toUpperCase() : fallback;
}
// As ferragens do catálogo não ocupam o fio. Suas cores pertencem ao rascunho.
function finishSettings(data = {}) {
  return {
    metalColor: savedColor(data.metalColor, null),
    accessoryColors: Object.fromEntries(ACCESSORIES.map(model =>
      [model.id, savedColor(data.accessoryColors?.[model.id], model.color)]))
  };
}
function catalogColor(model) {
  if (isMetal(model) && state.metalColor) return state.metalColor;
  return state.accessoryColors[model.id] ?? model.color.toUpperCase();
}
// A versão antiga guardava as duas folhinhas como uma única peça de 10 mm.
// Expanda apenas essa peça, inclusive em montagens personalizadas.
function splitLegacyLeaves(items, selected) {
  if (!Array.isArray(items)) return selected;
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    if (item?.modelId !== 'twin-leaves') continue;
    const leaf = { ...item, modelId: 'tiny-leaf' };
    if (leaf.color === '#CCD672') leaf.color = '#CAD467';
    if (Number.isFinite(leaf.width)) leaf.width = Math.max(.1, leaf.width / 2);
    items.splice(i, 1, leaf, { ...leaf });
    if (selected > i) selected++;
  }
  return selected;
}
function restorePieces(items, hanging = false) {
  if (!Array.isArray(items)) return [];
  const result = [];
  for (const item of items) {
    const model = byId.get(item?.modelId);
    if (!model || (hanging && model === EXTENDER)) continue;
    const restored = { modelId: model.id, color: savedColor(item.color, model.color) };
    if (model.estimated && numberInRange(item.width, 0.1, 100, 0)) restored.width = item.width;
    if (item.finish === 'opal' && model !== EXTENDER) restored.finish = item.finish;
    if (item.flipped === true && model !== EXTENDER) restored.flipped = true;
    if (model === EXTENDER) restored.children = restorePieces(item.children, true);
    if (!hanging && Number.isFinite(item.offsetMm)) restored.offsetMm = item.offsetMm;
    result.push(restored);
  }
  return result;
}
function readDraft(fallback) {
  try {
    const data = accountId ? JSON.parse(sessionStorage.getItem(accountDraft)) : JSON.parse(localStorage.getItem(storageKey));
    if (accountId && data?.owner !== accountId) return fallback;
    if (data && Array.isArray(data.items) && !isPreviousSample(data)) {
      data.selected = splitLegacyLeaves(data.items, data.selected);
      data.items.forEach((item, index) => {
        const child = splitLegacyLeaves(item?.children, data.selectedChild);
        if (index === data.selected) data.selectedChild = child;
      });
      const items = restorePieces(data.items);
      const target = numberInRange(data.target, 15, 150, 38);
      const threadType = data.threadType === 'chain' ? 'chain' : 'plain';
      let insertAt = null;
      if (threadType === 'chain') {
        fitChain(items, target);
        const half = chainLength(items, target) / 2;
        insertAt = numberInRange(data.insertAt, -half, half, null);
      }
      const selected = insertAt != null ? -1 : Math.min(items.length - 1, Math.max(0, Number.isInteger(data.selected) ? data.selected : 0));
      const children = items[selected]?.children;
      const selectedChild = Number.isInteger(data.selectedChild) && children?.[data.selectedChild] ? data.selectedChild : -1;
      return {
        items, selected, selectedChild, onExtender: !!children && (selectedChild >= 0 || data.onExtender === true),
        target, threadType, insertAt, neck: numberInRange(data.neck, 25, 60, 34),
        threadColor: savedColor(data.threadColor, DEFAULT_THREAD_COLOR), ...finishSettings(data)
      };
    }
  } catch { /* A fresh draft also works with browser storage disabled. */ }
  if (fallback) return fallback;
  const items = restorePieces(STARTER.items);
  return {
    items, selected: Math.min(STARTER.selected, items.length - 1), selectedChild: -1, onExtender: false,
    target: STARTER.target, neck: 34, threadType: 'plain', insertAt: null, threadColor: STARTER.threadColor, ...finishSettings()
  };
}
function numberInRange(n, min, max, fallback) {
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}
let state = readDraft();
let backView = false;
let zoomed = false;
let family = 'Todas';
let swapping = false;
let toastTimer;
let activeEdit = null;
let drag = null;
let wireLayout;
const isChain = () => state.threadType === 'chain';
const chainMm = () => chainLength(state.items, state.target);
const positionLabel = offset => formatNumber(offset + chainMm() / 2) + ' mm';
const history = [];
const defaultPalette = [
  ['#F3E6D1', 'Pérola', 'Pearl'], ['#E96576', 'Morango', 'Strawberry'],
  ['#EFA8BE', 'Rosa', 'Pink'], ['#B497D7', 'Lavanda', 'Lavender'],
  ['#8FC4DC', 'Azul', 'Blue'], ['#ACBE85', 'Pistache', 'Pistachio'],
  ['#D6A752', 'Dourado', 'Gold'], ['#855E53', 'Cacau', 'Cocoa']
];

let draftSaved = false;
function updateSavedLabel() {
  $('saved-text').textContent = draftSaved
    ? accountId ? t('Rascunho nesta aba', 'Draft in this tab') : t('Rascunho salvo', 'Draft saved')
    : t('Rascunho só nesta sessão', 'Draft saved for this session only');
}
function save() {
  try {
    if (accountId) sessionStorage.setItem(accountDraft, JSON.stringify({ ...state, owner: accountId }));
    else localStorage.setItem(storageKey, JSON.stringify(state));
    draftSaved = true;
  } catch { draftSaved = false; }
  updateSavedLabel();
}
function changeAccount(uid) {
  if (accountId === uid) return;
  cancelDrag();
  clearToast();
  // Mantenha o rascunho do visitante e a galeria da conta separados.
  if (accountId) {
    try { sessionStorage.removeItem(accountDraft); } catch { /* armazenamento indisponível */ }
    accountId = null;
    state = readDraft();
    if ($('modal').open) $('modal').close();
    $('dialog-content').replaceChildren();
  }
  accountId = uid;
  if (uid) state = readDraft(state);
  history.length = 0;
  activeEdit = null;
  swapping = zoomed = backView = false;
  save();
  showView();
}
function remember() {
  history.push(structuredClone(state));
  if (history.length > 80) history.shift();
}
function mutate(update) {
  remember();
  activeEdit = null;
  update();
  finishChange();
}
function finishChange() {
  swapping = false;
  save();
  render();
}
function undo() {
  if (!history.length) return;
  state = history.pop();
  activeEdit = null;
  finishChange();
  notify(t('Última alteração desfeita.', 'Last change undone.'));
}
function presetFor(model, neck = state.neck) {
  return model.fit ? { ...model, ...model.fit(neck) } : model;
}
function matchesPreset(preset) {
  if (state.target !== preset.target || state.threadColor !== preset.threadColor
      || state.threadType !== (preset.threadType || 'plain') || state.items.length !== preset.items.length) return false;
  // Ao experimentar o fio liso, guarde os intervalos da corrente para a volta.
  const plain = (key, value) => key === 'offsetMm' ? undefined : value;
  return JSON.stringify(state.items, isChain() ? null : plain) === JSON.stringify(preset.items);
}
function fittedModel() {
  return PRESETS.find(model => model.fit && matchesPreset(presetFor(model)));
}
function updateOriginalPreset() {
  // Só atualiza uma cópia intacta do modelo anterior. Respeita o desfazer após recarregar.
  for (const model of PRESETS) {
    if (!model.previous) continue;
    const versions = [model.previous(state.neck)].flat();
    const match = versions.find(version => matchesPreset({ ...model, ...version }));
    if (!match) continue;
    const key = storageKey + '.' + (match.migrationKey ?? model.id);
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
    } catch { return; }
    remember();
    loadPreset(presetFor(model));
    notify(model.name + t(' atualizada. Desfazer recupera a montagem anterior.', ' updated. Undo to restore your previous design.'));
    return;
  }
}
function loadPreset(preset) {
  // Every bead, including mirrored pieces, gets its own editable copy.
  state.items = restorePieces(preset.items);
  state.target = preset.target;
  state.threadType = preset.threadType || 'plain';
  state.threadColor = preset.threadColor;
  setSelection(preset.center ?? Math.floor(state.items.length / 2), -1, false);
}
function resizeNeck(neck) {
  // Only resize an unmodified template. A user's custom pattern must never be replaced.
  const fitted = fittedModel();
  state.neck = neck;
  if (fitted) loadPreset(presetFor(fitted));
}
function applyPreset(model) {
  const preset = presetFor(model);
  backView = false;
  zoomed = false;
  mutate(() => {
    Object.assign(state, finishSettings());
    loadPreset(preset);
  });
  notify(t('Modelo ' + preset.name + ' aplicado. Desfazer recupera a montagem anterior.',
    preset.name + ' preset applied. Undo to restore your previous design.'));
}

const presetMenu = $('presets-menu');
const presetToggle = $('presets-toggle');
function closePresets(returnFocus = false) {
  presetMenu.hidden = true;
  presetToggle.setAttribute('aria-expanded', 'false');
  if (returnFocus) presetToggle.focus({ preventScroll: true });
}
function openPresets(last = false) {
  presetMenu.hidden = false;
  presetToggle.setAttribute('aria-expanded', 'true');
  PRESETS.forEach((model, index) => {
    const preset = presetFor(model);
    const option = presetMenu.children[index];
    const active = matchesPreset(preset);
    const count = preset.items.filter(item => item.children).length;
    const detail = model.fit ? t(' · base do pescoço', ' · base of neck')
      : count ? ' · ' + count + (count === 1 ? t(' extensor', ' dangle') : t(' extensores', ' dangles')) : '';
    option.querySelector('.preset-copy span').textContent = formatNumber(preset.target) + ' cm' + detail;
    option.setAttribute('aria-disabled', String(active));
    option.querySelector('.preset-status').textContent = active ? t('Em uso', 'In use') : '';
  });
  (last ? presetMenu.lastElementChild : presetMenu.firstElementChild).focus();
}
function setupPresets() {
  PRESETS.forEach(preset => {
    const option = document.createElement('button');
    option.type = 'button';
    option.id = 'apply-' + preset.id;
    option.className = 'necklace-preset';
    option.setAttribute('role', 'menuitem');
    option.tabIndex = -1;
    option.innerHTML = '<canvas aria-hidden="true"></canvas><span class="preset-copy"><strong></strong><span></span></span><span class="preset-status"></span>';
    option.querySelector('strong').textContent = preset.name;
    option.onclick = () => {
      closePresets(true);
      if (option.getAttribute('aria-disabled') !== 'true') applyPreset(preset);
    };
    presetMenu.append(option);
  });
  new ResizeObserver(() => {
    if (presetMenu.hidden) return;
    PRESETS.forEach((model, index) => {
      const preset = presetFor(model);
      const thumb = presetMenu.children[index].querySelector('canvas');
      const items = preset.preview ? preset.items.slice(...preset.preview) : preset.items;
      const { threadColor, threadType } = preset;
      const length = threadType === 'chain' ? (items.at(-1).offsetMm + 6) / 5 : preset.target;
      drawLine(thumb, items, -1, length, { threadColor, threadType });
    });
  }).observe(presetMenu);
  presetToggle.onclick = () => presetMenu.hidden ? openPresets() : closePresets(true);
  presetToggle.onkeydown = event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    openPresets(event.key === 'ArrowUp');
  };
  presetMenu.onkeydown = event => {
    if (event.key === 'Tab') return closePresets(true);
    const first = presetMenu.firstElementChild, last = presetMenu.lastElementChild;
    const next = {
      ArrowDown: event.target.nextElementSibling || first,
      ArrowUp: event.target.previousElementSibling || last,
      Home: first, End: last
    }[event.key];
    if (next) {
      event.preventDefault();
      next.focus();
    }
  };
  function dismissOutside(event) {
    if (!presetMenu.hidden && !presetToggle.contains(event.target) && !presetMenu.contains(event.target)) closePresets();
  }
  document.addEventListener('pointerdown', dismissOutside);
  document.addEventListener('focusin', dismissOutside);
}
function clearToast() {
  clearTimeout(toastTimer);
  $('toast').classList.remove('visible');
  $('toast').textContent = '';
}
function notify(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  toastTimer = setTimeout(clearToast, 1700);
}
function showEditor() {
  $('editor').scrollIntoView({ block: 'nearest' });
  ($('swap').hidden ? $('piece-width') : $('swap')).focus({ preventScroll: true });
}
function selectedPiece() {
  const main = state.items[state.selected];
  return state.selectedChild < 0 ? main : main.children[state.selectedChild];
}
function metalPieces() {
  return state.items.flatMap(item => [item, ...(item.children || [])])
    .filter(item => isMetal(byId.get(item.modelId)));
}
function applyFinish(color) {
  const metals = metalPieces();
  mutate(() => {
    state.threadColor = color;
    state.metalColor = color;
    for (const item of metals) item.color = color;
    for (const model of ACCESSORIES) state.accessoryColors[model.id] = color;
  });
  notify(t('Cor aplicada ao fio, aos metais e aos acessórios.', 'Color applied to the strand, metals and accessories.'));
}
function updateFinishControls() {
  const common = state.threadColor === state.metalColor
    && metalPieces().every(item => item.color === state.metalColor)
    && ACCESSORIES.every(model => state.accessoryColors[model.id] === state.metalColor);
  function syncButton(button, color) {
    button.style.setProperty('--finish', color);
    button.disabled = common;
  }
  syncButton($('apply-thread-color'), state.threadColor);
  const selected = selectedPiece();
  const fromPiece = $('apply-piece-color');
  fromPiece.hidden = !isMetal(byId.get(selected?.modelId));
  if (!fromPiece.hidden) syncButton(fromPiece, selected.color);
  // Atualize as amostras sem recriar o seletor de cor que está em uso.
  for (const [model, tile] of finishTiles) {
    const color = catalogColor(model);
    if (tile.color !== color) {
      renderSwatch(tile.canvas, model, color);
      tile.color = color;
    }
    if (tile.input) {
      if (tile.input.value.toUpperCase() !== color) tile.input.value = color;
      syncButton(tile.apply, color);
    }
  }
}
function duplicateSelected() {
  const item = selectedPiece();
  if (!item) return;
  const vertical = state.selectedChild >= 0;
  const next = (vertical ? state.selectedChild : state.selected) + 1;
  mutate(() => {
    if (!vertical && isChain()) {
      const index = insertOnChain(state.items, state.target, structuredClone(item), null, state.selected);
      setSelection(index, -1, state.onExtender);
      return;
    }
    const sequence = vertical ? state.items[state.selected].children : state.items;
    sequence.splice(next, 0, structuredClone(item));
    if (vertical) setSelection(state.selected, next);
    else setSelection(next, -1, state.onExtender);
  });
  notify(item.children ? t('Extensor duplicado.', 'Dangle duplicated.')
    : vertical && sharedLeafRing(state.items[state.selected]) ? t('Duas folhinhas na mesma argola.', 'Two leaves on the same ring.')
    : vertical ? t('Conta duplicada logo abaixo.', 'Bead duplicated directly below.')
    : t('Conta duplicada à direita.', 'Bead duplicated to the right.'));
}
function setSelection(index, child = -1, editExtender = true) {
  state.insertAt = null;
  state.selected = index;
  state.selectedChild = child;
  state.onExtender = !!state.items[index]?.children && editExtender;
}
function insertPiece(item, after) {
  if (isChain()) {
    return insertOnChain(state.items, state.target, item, state.insertAt, state.selected);
  }
  state.items.splice(after, 0, item);
  return after;
}
function focusPiece() {
  const selector = '[data-index="' + state.selected + '"]' + (state.selectedChild < 0
    ? ':not([data-child])' : '[data-child="' + state.selectedChild + '"]');
  ($('wire-pieces').querySelector(selector) || $('undo')).focus({ preventScroll: true });
}
function selectPiece(index, child = -1) {
  setSelection(index, child);
  activeEdit = null;
  swapping = false;
  save();
  if (location.hash === '#lista') {
    location.hash = 'bancada';
    requestAnimationFrame(showEditor);
  } else {
    render();
    focusPiece();
  }
}
function addExtender() {
  if (family === 'Acessórios') $('filters').firstElementChild.click();
  mutate(() => {
    const color = state.metalColor ?? (state.threadColor === DEFAULT_THREAD_COLOR ? EXTENDER.color : state.threadColor);
    setSelection(insertPiece({ modelId: EXTENDER.id, color, children: [] }, state.selected + 1));
  });
  focusPiece();
  notify(t('Escolha as contas do extensor no catálogo.', 'Choose beads for the dangle from the catalog.'));
}
function finishExtender() {
  setSelection(state.selected, -1, false);
  activeEdit = null;
  finishChange();
  notify(t('As próximas contas vão para o fio principal.', 'New beads will go on the main strand.'));
}
function addModel(model) {
  const replace = swapping && state.selected >= 0;
  const hanging = state.onExtender;
  mutate(() => {
    if (hanging) {
      const children = state.items[state.selected].children;
      if (!replace) state.selectedChild = children.length;
      children[state.selectedChild] = piece(model);
    } else if (replace) {
      const replacement = piece(model);
      if (isChain()) replacement.offsetMm = state.items[state.selected].offsetMm;
      state.items[state.selected] = replacement;
      if (isChain()) fitChain(state.items, state.target);
    } else {
      setSelection(insertPiece(piece(model), state.items.length));
    }
  });
  const action = replace ? t('peça trocada', 'piece replaced')
    : hanging ? t('no extensor', 'added to dangle') : t('adicionada ao fio', 'added to strand');
  notify(nameOf(model) + ' · ' + action);
}
function setupAccessory(card, tile, model) {
  const picker = document.createElement('span');
  picker.className = 'accessory-picker';
  picker.innerHTML = '<input type="color">' + t('Cor', 'Color') + icon('pipette');
  const input = picker.querySelector('input');
  input.dataset.accessory = model.id;
  input.setAttribute('aria-label', t('Cor do acessório', 'Accessory color') + ' · ' + nameOf(model));
  input.value = catalogColor(model);
  liveSetting(input, value => value.toUpperCase(), () => state.accessoryColors[model.id],
    value => { state.accessoryColors[model.id] = value; });
  tile.append(picker);
  const apply = document.createElement('button');
  apply.type = 'button';
  apply.className = 'small-outline apply-finish';
  apply.dataset.applyAccessory = model.id;
  apply.textContent = t('Aplicar a todos', 'Apply to all');
  apply.title = t('Aplicar ao fio, metais e acessórios', 'Apply to strand, metals and accessories');
  apply.setAttribute('aria-label', apply.title + ' · ' + nameOf(model));
  apply.onclick = () => applyFinish(state.accessoryColors[model.id]);
  card.append(apply);
  return { input, apply };
}
function drawCatalog() {
  const visible = catalogItems.filter(model => {
    if (family === 'SHEIN') return model.shopUrl;
    return family === 'Todas' || model.family === family;
  });
  $('model-count').textContent = visible.length + (visible.length === 1 ? ' item' : t(' itens', ' items'));
  $('catalog-note').hidden = !visible.some(model => model.shopUrl);
  $('size-note').hidden = !visible.some(model => model.estimated);
  finishTiles.clear();
  $('tiles').replaceChildren();
  $('tiles').scrollTop = 0;
  for (const model of visible) {
    const canAdd = byId.has(model.id);
    const card = document.createElement('div');
    card.className = 'catalog-item';
    const tile = document.createElement(canAdd ? 'button' : 'label');
    tile.className = 'tile';
    tile.dataset.model = model.id;
    const name = document.createElement('strong');
    name.textContent = nameOf(model);
    const measure = document.createElement('small');
    measure.textContent = canAdd ? widthLabel(model) : t('Aço inox', 'Stainless steel');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    tile.append(canvas, name, measure);
    if (canAdd) {
      tile.type = 'button';
      tile.setAttribute('aria-label', name.textContent + ', ' + measure.textContent);
      const plus = document.createElement('span');
      plus.className = 'tile-plus';
      plus.innerHTML = icon('plus');
      tile.append(plus);
      tile.addEventListener('click', () => addModel(model));
    }
    card.append(tile);
    const color = catalogColor(model);
    if (!canAdd || isMetal(model)) {
      const controls = canAdd ? {} : setupAccessory(card, tile, model);
      finishTiles.set(model, { canvas, color, ...controls });
    }
    if (model.shopUrl) card.append(shopLink(model));
    $('tiles').append(card);
    renderSwatch(canvas, model, color);
  }
  updateFinishControls();
}
function setupCatalog() {
  $('filters').replaceChildren();
  for (const name of ['Todas', 'SHEIN', ...new Set(catalogItems.map(m => m.family))]) {
    const btn = document.createElement('button');
    btn.textContent = familyName(name);
    if (name === 'SHEIN') btn.insertAdjacentHTML('afterbegin', icon('cart'));
    btn.setAttribute('aria-pressed', String(name === family));
    btn.onclick = () => {
      family = name;
      for (const other of $('filters').children) other.setAttribute('aria-pressed', String(other === btn));
      drawCatalog();
      updateCatalogHelp();
    };
    $('filters').append(btn);
  }
}
function updateCatalogHelp() {
  $('catalog-finish').hidden = !state.onExtender;
  $('catalog').classList.toggle('hanging', state.onExtender);
  if (family === 'Acessórios') {
    $('catalog-help').textContent = t('As ferragens não ocupam o fio. “Aplicar a todos” usa a cor escolhida no fio, nos metais e nos acessórios.',
      'Findings take up no strand length. “Apply to all” uses the chosen color for the strand, metals and accessories.');
  } else if (state.onExtender && !swapping) {
    $('catalog-help').textContent = t('Toque para pendurar uma conta no extensor da posição ',
      'Tap a bead to add it to the dangle at position ') + (state.selected + 1) + '.';
  } else if (isChain() && !swapping) {
    $('catalog-help').textContent = state.insertAt != null
      ? t('Escolha uma conta para a marca em ', 'Choose a bead for the mark at ') + positionLabel(state.insertAt) + '.'
      : t('Toque na corrente para marcar onde inserir a próxima conta.', 'Tap the chain to mark where the next bead goes.');
  } else {
    $('catalog-help').textContent = swapping
      ? t('Escolha no catálogo a peça que vai substituir a selecionada.', 'Choose a replacement for the selected piece.')
      : t('Toque em uma peça com + para adicioná-la ao fio.', 'Tap a piece marked + to add it to the strand.');
  }
}
function drawRuler(unit, zero) {
  // Marks follow the same pixels-per-millimetre ratio as the strand.
  const ruler = $('ruler');
  ruler.replaceChildren();
  if (!unit) return;
  const width = ruler.clientWidth;
  const major = [10,20,50,100,200,500,1000,2000].find(mm => unit * mm >= 32) || Math.ceil(32 / unit / 100) * 100;
  const tick = major / 5;
  const start = Math.ceil(-zero / (unit * tick));
  const end = Math.floor((width - zero) / (unit * tick));
  for (let i = start; i <= end; i++) {
    const mm = i * tick;
    const x = zero + mm * unit;
    const full = i % 5 === 0;
    const mark = document.createElement(full ? 'b' : 'i');
    mark.style.left = x + 'px';
    ruler.append(mark);
    if (full && x > 10 && x < width-10 && mm >= 0) {
      const label = document.createElement('span');
      label.textContent = formatNumber(mm / 10) + (mm === 0 ? ' cm' : '');
      label.style.left = x + 'px';
      ruler.append(label);
    }
  }
}
function hitButton(hit, siblings, parent = -1) {
  const hanging = parent >= 0;
  const vertical = hanging && !hit.sideBySide;
  const index = hanging ? parent : hit.index;
  const child = hanging ? hit.index : -1;
  const main = state.items[index];
  const model = modelFor(hanging ? main.children[child] : main);
  const button = document.createElement('button');
  button.dataset.index = index;
  if (hanging) button.dataset.child = child;
  const label = hanging
    ? t('conta ', 'bead ') + (child + 1) + t(' do extensor ', ' on dangle ') + (index + 1)
    : t('peça ', 'piece ') + (index + 1);
  const name = nameOf(model) + (model.flipped ? ' · 180°' : '');
  button.setAttribute('aria-label', t('Selecionar ', 'Select ') + label + ', ' + name);
  button.setAttribute('aria-pressed', String(state.selected === index && state.selectedChild === child));
  button.title = name + ' · ' + widthLabel(model) + (isChain() ? ' · ' + positionLabel(main.offsetMm) : '');
  // Expand across the drag direction only, keeping neighbouring targets separate.
  let width = vertical ? Math.max(16, hit.width) : hit.width;
  if (isChain() && !hanging) {
    const prev = siblings[index - 1], next = siblings[index + 1];
    const free = Math.min(prev ? hit.x - prev.x - prev.width : Infinity, next ? next.x - hit.x - hit.width : Infinity);
    width += Math.max(0, Math.min(16 - width, free / 2));
  }
  const height = hanging ? hit.height : Math.max(hit.height + 6, 40);
  if (hit.sideBySide) button.style.zIndex = '1';
  button.style.left = hit.x + (hit.width - width) / 2 + 'px';
  button.style.top = hit.y + (hit.height - height) / 2 + 'px';
  button.style.width = width + 'px';
  button.style.height = height + 'px';
  button.onclick = () => selectPiece(index, child);
  if (siblings.length > 1 || isChain()) {
    button.className = vertical && !isChain() ? 'drag-y' : 'drag-x';
    if (isChain() && vertical && siblings.length > 1) button.classList.add('drag-both');
    button.onpointerdown = event => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      const start = vertical ? event.clientY : event.clientX;
      drag = { pointerId: event.pointerId, start, parent, vertical, from: hit.index, hits: siblings,
        startX: event.clientX, scroll: $('wire-scroll').scrollLeft, to: null };
    };
  }
  button.onkeydown = event => {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    event.preventDefault();
    if (!event.repeat) removePiece(index, child);
  };
  return button;
}
function drawPreviews() {
  drag = null;
  const { items, selected, selectedChild, target, threadColor, threadType, insertAt } = state;
  const canvas = $('wire-preview');
  const board = canvas.closest('.wire-board');
  const viewport = $('wire-scroll');
  const mm = isChain() ? chainMm() : strandSize(items).mm;
  const canZoom = mm * 3 > viewport.clientWidth;
  if (!canZoom) zoomed = false;
  $('wire-zoom-tools').hidden = !canZoom;
  $('wire-zoom').textContent = zoomed ? t('Ver fio inteiro', 'Show full strand') : t('Ampliar fio', 'Zoom in');
  $('pan-left').hidden = $('pan-right').hidden = !zoomed;
  $('wire-stage').style.width = zoomed ? Math.min(3200, Math.ceil(mm * 4.6 + 64)) + 'px' : '100%';
  const longest = items.reduce((max, item) => Math.max(max, extenderHeight(item)), 0);
  if (longest) {
    const unit = Math.min(4.6, canvas.clientWidth * .9 / mm);
    const height = Math.min(360, Math.max(100, Math.ceil(45 + unit * (longest + 7))));
    board.style.setProperty('--stage-height', height + 'px');
  }
  board.classList.toggle('with-extenders', !!longest);
  board.classList.toggle('chain', isChain());
  wire.tabIndex = isChain() ? 0 : -1;
  const hits = drawLine(canvas, items, selected, target, { threadColor, selectedChild, threadType, insertAt });
  wireLayout = hits;
  wire.classList.remove('dragging');
  const movable = (isChain() && hits.length) || hits.length > 1 || hits.some(hit => hit.children?.length > 1);
  $('wire-hint').textContent = movable ? t('Arraste para mover', 'Drag to move') : t('Vista em linha', 'Strand view');
  wire.replaceChildren();
  for (const hit of hits) wire.append(hitButton(hit, hits));
  for (const hit of hits) {
    for (const child of hit.children || []) wire.append(hitButton(child, hit.children, hit.index));
  }
  const { unit, midpoint } = hits;
  if (isChain()) drawRuler(unit, midpoint - mm * unit / 2);
  else drawRuler(hits.length ? unit : 4, hits.length ? hits[0].x : 0);
  if (zoomed && (hits[selected] || insertAt != null)) {
    const center = insertAt != null ? midpoint + insertAt * unit : hits[selected].x + hits[selected].width / 2;
    if (center < viewport.scrollLeft || center > viewport.scrollLeft + viewport.clientWidth) {
      viewport.scrollLeft = center - viewport.clientWidth / 2;
    }
  }
  renderNeck(items);
}
function renderNeck(items = state.items) {
  $('neck-front').setAttribute('aria-pressed', String(!backView));
  $('neck-back').setAttribute('aria-pressed', String(backView));
  $('neck-preview').setAttribute('aria-label', backView ? t('Colar visto de costas', 'Back of necklace') : t('Colar visto de frente', 'Front of necklace'));
  drawNeck($('neck-preview'), items, state.target, state.neck, state.threadColor, backView, skinTone, state.threadType);
}
function updateExtender() {
  $('extender-panel').hidden = !state.onExtender;
  if (!state.onExtender) return;
  const ring = state.items[state.selected];
  const count = ring.children.length;
  const shared = sharedLeafRing(ring);
  const height = Math.round(extenderHeight(ring) * 10) / 10;
  $('extender-title').textContent = t('Extensor na posição ', 'Dangle at position ') + (state.selected + 1)
    + ' · ≈ ' + formatNumber(height) + t(' mm de altura', ' mm long');
  $('extender-help').textContent = shared
    ? t('Duas folhinhas na mesma argola. Selecione cada uma para editar ou arraste para trocar de lado.',
      'Two leaves share this ring. Select either leaf to edit it or drag it to swap sides.')
    : count > 1
    ? t('Arraste a argola para mover o conjunto ou as contas para mudar a ordem na vertical.',
      'Drag the ring to move the whole dangle, or drag beads up and down to reorder them.')
    : t('Pendure contas pelo catálogo. Para mover o conjunto, arraste a argola no fio.',
      'Add beads from the catalog. Drag the ring along the strand to move the dangle.');
  const track = $('extender-pieces');
  track.setAttribute('aria-label', shared
    ? t('Argola e folhas da esquerda para a direita', 'Ring and leaves from left to right')
    : t('Argola e contas de cima para baixo', 'Ring and beads from top to bottom'));
  track.replaceChildren();
  [ring, ...ring.children].forEach((item, i) => {
    const button = document.createElement('button');
    const canvas = document.createElement('canvas');
    const model = modelFor(item);
    button.setAttribute('aria-pressed', String(state.selectedChild === i - 1));
    button.title = i ? t('Conta ', 'Bead ') + i + ' · ' + nameOf(model) + (item.flipped ? ' · 180°' : '')
      : t('Selecionar a argola para mover ou editar o extensor', 'Select the ring to move or edit the dangle');
    button.setAttribute('aria-label', button.title);
    button.append(canvas, i ? String(i) : t('Argola', 'Ring'));
    button.onclick = () => selectPiece(state.selected, i - 1);
    track.append(button);
    renderSwatch(canvas, model, item.color);
  });
  const active = track.children[state.selectedChild + 1];
  if (active.offsetLeft < track.scrollLeft || active.offsetLeft + active.offsetWidth > track.scrollLeft + track.clientWidth) {
    track.scrollLeft = active.offsetLeft - track.clientWidth / 2;
  }
}
function updateEditor({ syncWidth = true } = {}) {
  updateExtender();
  const item = selectedPiece();
  const vertical = state.selectedChild >= 0;
  const ring = !!item?.children;
  const position = vertical ? state.selectedChild : state.selected;
  const sequence = vertical ? state.items[state.selected].children : state.items;
  const stacked = vertical && !sharedLeafRing(state.items[state.selected]);
  $('edit-title').textContent = ring ? t('Editar extensor', 'Edit dangle') : t('Editar conta', 'Edit bead');
  $('editor-content').hidden = !item;
  $('editor-empty').hidden = !!item;
  $('chain-position').hidden = !isChain() || vertical;
  if (isChain() && item && !vertical && syncWidth) {
    $('piece-position').max = chainMm();
    $('piece-position').value = Math.round((item.offsetMm + chainMm() / 2) * 1000) / 1000;
  }
  $('selected-no').hidden = !item;
  $('quick-remove').disabled = !item;
  $('quick-edit').disabled = !item;
  for (const button of [$('quick-duplicate'), $('duplicate')]) {
    button.disabled = !item;
    button.title = ring ? t('Duplicar o extensor com todas as contas', 'Duplicate the dangle and its beads')
      : vertical ? t('Duplicar a conta no extensor', 'Duplicate the bead on the dangle')
      : t('Duplicar a conta à direita', 'Duplicate the bead to the right');
    button.setAttribute('aria-label', button.title);
  }
  $('flip').hidden = ring;
  for (const button of [$('quick-flip'), $('flip')]) {
    button.disabled = !item || ring;
    button.setAttribute('aria-pressed', String(!!item?.flipped));
    button.title = button.disabled ? t('Selecione uma conta para virar', 'Select a bead to flip')
      : item.flipped ? t('Voltar à posição original', 'Restore original orientation')
      : t('Virar a peça em 180°', 'Rotate the bead 180°');
  }
  $('wire-selection').textContent = item ? nameOf(byId.get(item.modelId)) + ' · ' +
    (isChain() ? positionLabel(state.items[state.selected].offsetMm) : position + 1) : '';
  const removal = ring ? t('Remover extensor e todas as contas penduradas', 'Remove the dangle and all its beads')
    : vertical ? t('Remover conta do extensor', 'Remove bead from dangle') : t('Remover conta do fio', 'Remove bead from strand');
  for (const button of [$('quick-remove'), $('remove')]) {
    button.title = removal;
    button.setAttribute('aria-label', removal);
  }
  if (!item) return;
  const model = modelFor(item);
  $('selected-no').textContent = (vertical ? t('Pendente ', 'Charm ') : t('Peça ', 'Piece ')) + String(position + 1).padStart(2,'0');
  $('selected-name').textContent = nameOf(model);
  $('selected-size').textContent = widthLabel(model) + (vertical ? t(' de largura', ' wide') : t(' no fio', ' on the strand'));
  if (item.flipped) $('selected-size').textContent += t(' · Virada 180°', ' · Flipped 180°');
  $('size-label').textContent = ring ? t('Diâmetro da argola (mm)', 'Ring diameter (mm)')
    : vertical ? t('Largura da conta (mm)', 'Bead width (mm)') : t('Largura no fio (mm)', 'Width on strand (mm)');
  $('color-label').textContent = ring ? t('Cor do extensor', 'Dangle color') : t('Cor da conta', 'Bead color');
  $('swap').hidden = ring;
  $('editor').classList.toggle('vertical', stacked);
  for (const chip of $('palette').querySelectorAll('.metal')) chip.hidden = !isMetal(model);
  $('selected-pack').hidden = !ring && !model.pack;
  $('selected-pack').textContent = ring
    ? t('Só a argola ocupa espaço no fio. A altura vai do centro da argola até a ponta do conjunto.',
      'Only the ring takes up space on the strand. Length is measured from the center of the ring to the bottom of the dangle.')
    : packOf(model) || '';
  $('piece-size').hidden = !byId.get(item.modelId).estimated;
  if (syncWidth) $('piece-width').value = model.width;
  $('color-code').textContent = item.color;
  renderSwatch($('selected-art'), model, item.color);
  for (const chip of $('palette').querySelectorAll('button')) chip.setAttribute('aria-pressed', String(chip.dataset.color === item.color));
  $('free-color').value = item.color;
  $('left').disabled = position === 0;
  $('right').disabled = position === sequence.length - 1;
  $('left').setAttribute('aria-label', stacked ? t('Mover conta para cima', 'Move bead up') : t('Mover peça para a esquerda', 'Move piece left'));
  $('right').setAttribute('aria-label', stacked ? t('Mover conta para baixo', 'Move bead down') : t('Mover peça para a direita', 'Move piece right'));
  $('swap').innerHTML = icon(swapping ? 'close' : 'swap') + (swapping ? t('Cancelar', 'Cancel') : t('Trocar', 'Replace'));
  $('swap').setAttribute('aria-pressed', String(swapping));
}
function setupPalette() {
  $('palette').replaceChildren();
  const metals = [...threadPresets].map(button => [button.value, button.textContent]);
  for (const [color, pt, en] of [...defaultPalette, ...metals]) {
    const name = t(pt, en ?? pt);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'color-chip';
    if (metals.some(([value]) => value === color)) btn.classList.add('metal');
    btn.dataset.color = color;
    btn.style.setProperty('--chip', color);
    btn.title = btn.classList.contains('metal') ? name + t(' · Metal', ' · Metallic') : name;
    btn.setAttribute('aria-label', t('Cor ', 'Color ') + btn.title);
    btn.onclick = () => {
      if (selectedPiece().color !== color) mutate(() => { selectedPiece().color = color; });
    };
    $('palette').append(btn);
  }
  const picker = document.createElement('label');
  picker.className = 'custom-color';
  picker.title = t('Escolher cor livre', 'Choose a custom color');
  picker.innerHTML = icon('pipette') + '<input id="free-color" type="color">';
  picker.querySelector('input').setAttribute('aria-label', picker.title);
  $('palette').append(picker);
  liveSetting($('free-color'), x => x.toUpperCase(), () => selectedPiece()?.color, value => { selectedPiece().color = value; });
}
function liveSetting(element, parse, current, apply) {
  // Many native pickers and sliders send multiple input events for one gesture.
  function update() {
    const value = parse(element.value);
    if (value === current()) return;
    if (activeEdit !== element) {
      remember();
      activeEdit = element;
    }
    apply(value);
    finishChange();
  }
  element.addEventListener('input', update);
  element.addEventListener('change', () => { update(); activeEdit = null; });
  element.addEventListener('blur', () => { activeEdit = null; });
}
function render() {
  if (!$('library-view').hidden) return;
  if (!$('list-view').hidden) {
    renderList(state.items, state.target, selectPiece, state.threadType);
    $('list-thread').textContent = state.threadColor;
    $('list-thread').previousElementSibling.style.backgroundColor = state.threadColor;
    return;
  }
  if (!presetMenu.hidden) closePresets();
  for (const option of $('thread-type').children) {
    option.setAttribute('aria-pressed', String(option.value === state.threadType));
  }
  $('chain-help').hidden = !isChain();
  if (isChain()) {
    $('chain-help').textContent = state.insertAt == null
      ? t('Toque na corrente para escolher onde colocar uma conta ou um extensor.', 'Tap the chain to choose where to add a bead or dangle.')
      : positionLabel(state.insertAt) + t(' da ponta esquerda. Escolha uma conta ou toque em Extensor.', ' from the left end. Choose a bead or tap Dangle.');
  }
  updateFinishControls();
  $('thread-color').value = state.threadColor;
  for (const preset of threadPresets) {
    preset.setAttribute('aria-pressed', String(preset.value === state.threadColor));
  }
  $('target').value = state.target;
  $('target').style.width = Math.max(2,String(state.target).length) + '.2ch';
  $('target-minus').disabled = state.target <= 15;
  $('target-plus').disabled = state.target >= 150;
  $('neck').value = state.neck;
  $('neck').style.setProperty('--fill', (state.neck-25)/35*100 + '%');
  $('neck-value').textContent = formatNumber(state.neck) + ' cm';
  const count = state.items.reduce((n, item) => n + (item.children?.length || 0) + 1, 0);
  $('piece-count').textContent = state.items.some(item => item.children)
    ? count + (count === 1 ? t(' peça', ' piece') : t(' peças', ' pieces')) : quantity(count);
  const { mm, estimated } = strandSize(state.items);
  const prefix = estimated ? '≈ ' : '';
  const difference = Math.round((state.target*10-mm) * 1000)/1000;
  $('occupied').innerHTML = prefix + formatNumber(mm/10) + ' <small>cm</small>';
  $('balance').innerHTML = prefix + formatNumber(Math.abs(difference)/10) + ' <small>cm</small>';
  $('balance-label').textContent = difference < 0 ? t('Excedem o alvo', 'Over target')
    : isChain() ? t('Corrente livre', 'Free chain') : t(difference === 0 ? 'Falta no fio' : 'Faltam no fio', 'Remaining');
  const percent = Math.min(100, mm/state.target*10);
  $('length-progress').firstElementChild.style.width = percent + '%';
  $('length-progress').setAttribute('aria-valuemin','0');
  $('length-progress').setAttribute('aria-valuemax','100');
  $('length-progress').setAttribute('aria-valuenow', String(Math.round(percent)));
  $('length-progress').setAttribute('aria-valuetext', prefix + formatNumber(mm/10) + t(' cm ocupados de ', ' cm used out of ') + formatNumber(state.target) + ' cm');
  const fitted = fittedModel();
  let estimate = fitted
    ? fitted.name + ' · ' + formatNumber(state.target - state.neck)
      + t(' cm de folga para cair na base do pescoço.', ' cm of extra length for a fit at the base of the neck.')
    : t('Simulação aproximada do caimento.', 'This preview shows the approximate fit.');
  if (difference < 0) estimate = t('As contas excedem o alvo. A prévia usa ',
    'The beads exceed your target. The preview shows ') + formatNumber(mm/10) + ' cm.';
  if (Math.max(mm/10, state.target) < state.neck) estimate = t('O fio é curto para fechar neste pescoço.',
    'The strand is too short to fasten around this neck.');
  $('estimate').lastElementChild.textContent = estimate;
  $('new-wire').disabled = !state.items.length;
  $('mirror').disabled = !state.items.length;
  $('undo').disabled = !history.length;
  $('catalog').classList.toggle('swapping', swapping);
  updateCatalogHelp();
  drawPreviews();
  updateEditor();
}
function showView() {
  closePresets();
  const list = location.hash === '#lista';
  const mine = location.hash === '#meus-presets';
  const community = location.hash.split('/')[0] === '#comunidade';
  const gallery = mine || community;
  $('list-view').hidden = !list;
  $('bench-view').hidden = list || gallery;
  $('library-view').hidden = !gallery;
  $('export-open').disabled = gallery;
  for (const link of document.querySelectorAll('.topbar nav a')) link.removeAttribute('aria-current');
  $(list ? 'nav-list' : mine ? 'nav-mine' : community ? 'nav-community' : 'nav-bench').setAttribute('aria-current','page');
  library.show(mine, community);
  if (gallery) return;
  $('page-title').innerHTML = list ? t('Lista <em>de montagem</em>', 'Assembly <em>list</em>')
    : t('Minha <em>bancada</em>', 'My <em>workbench</em>');
  $('page-subtitle').textContent = list
    ? t('Confira a ordem das peças e as quantidades para montar seu colar.', 'Check the bead order and quantities for your necklace.')
    : t('Monte seu colar, explore as cores e experimente o caimento.', 'Design your necklace, try different colors and preview the fit.');
  if (!list) drawCatalog();
  render();
}
function reordered(from, to, parent) {
  const items = state.items.slice();
  let sequence = items;
  if (parent >= 0) {
    sequence = items[parent].children.slice();
    items[parent] = { ...items[parent], children: sequence };
  }
  const [bead] = sequence.splice(from, 1);
  sequence.splice(to, 0, bead);
  if (parent < 0 && isChain()) {
    const ordered = items.map((item, i) => ({ ...item, offsetMm: state.items[i].offsetMm }));
    fitChain(ordered, state.target);
    return ordered;
  }
  return items;
}
function move(from, to, parent) {
  const sequence = parent < 0 ? state.items : state.items[parent].children;
  if (from === to || !sequence[from] || !sequence[to]) return;
  mutate(() => {
    state.items = reordered(from, to, parent);
    if (parent >= 0) setSelection(parent, to);
    else setSelection(to);
  });
}
function moveSelected(direction) {
  const vertical = state.selectedChild >= 0;
  const from = vertical ? state.selectedChild : state.selected;
  move(from, from + direction, vertical ? state.selected : -1);
}
function commitChainMove(from, items, index) {
  if (index === from && items[index].offsetMm === state.items[from].offsetMm) return;
  mutate(() => {
    const editing = state.onExtender && state.selected === from;
    state.items = items;
    setSelection(index, -1, editing);
  });
}
function dragAlongChain(event) {
  const delta = event.clientX - drag.startX + $('wire-scroll').scrollLeft - drag.scroll;
  const from = drag.parent < 0 ? drag.from : drag.parent;
  const offset = Math.round((state.items[from].offsetMm + delta / wireLayout.unit) * 10) / 10;
  const { items, index } = moveOnChain(state.items, state.target, from, offset);
  drag.items = items;
  drag.to = index;
  wire.classList.add('dragging');
  $('wire-hint').textContent = positionLabel(items[index].offsetMm);
  const dragX = wireLayout.midpoint + offset * wireLayout.unit;
  drawLine($('wire-preview'), items, index, state.target, { threadType: 'chain', threadColor: state.threadColor, dragX });
  renderNeck(items);
}
function previewDrag(event) {
  if (drag?.pointerId !== event.pointerId) return;
  const { from, hits, start, parent, vertical } = drag;
  const pointer = vertical ? event.clientY : event.clientX;
  const delta = pointer - start;
  if (isChain()) {
    // Arrastar um pingente na horizontal leva a argola inteira. Na vertical
    // continua sendo possível reordenar as contas desse extensor.
    const dx = Math.abs(event.clientX - drag.startX);
    const canReorder = parent >= 0 && hits.length > 1;
    if (drag.to === null) {
      if (Math.max(dx, canReorder ? Math.abs(delta) : 0) < 4) return;
      drag.alongChain = !canReorder || (vertical && dx >= Math.abs(delta));
    }
    if (drag.alongChain) return dragAlongChain(event);
  }
  if (drag.to === null && Math.abs(delta) < 4) return;

  wire.classList.add('dragging');
  // Keep the original hit regions stable even as the pieces make room.
  const bounds = wire.getBoundingClientRect();
  const location = pointer - (vertical ? bounds.top : bounds.left);
  const index = hits.findIndex(hit => location < (vertical ? hit.y + hit.height : hit.x + hit.width));
  const to = index < 0 ? hits.length - 1 : index;
  if (drag.to !== to) {
    drag.to = to;
    drag.items = reordered(from, to, parent);
    $('wire-hint').textContent = t('Posição ', 'Position ') + (to + 1) + t(' de ', ' of ') + hits.length;
    renderNeck(drag.items);
  }
  const hit = hits[from];
  const lift = vertical ? { dragY: hit.centerY + delta } : { dragX: hit.x + hit.width / 2 + delta };
  if (parent >= 0) lift.selectedChild = to;
  drawLine($('wire-preview'), drag.items, parent >= 0 ? parent : to, state.target, {
    threadColor: state.threadColor, threadType: state.threadType, ...lift
  });
}
function cancelDrag() {
  if (drag) drawPreviews();
}
const wire = $('wire-pieces');
function markChain(offset) {
  const half = chainMm() / 2;
  setSelection(-1);
  state.insertAt = Math.max(-half, Math.min(half, Math.round(offset * 10) / 10));
  activeEdit = null;
  finishChange();
}
wire.onclick = $('ruler').onclick = event => {
  if (!isChain() || event.target.closest('button') || !wireLayout?.unit) return;
  const x = event.clientX - wire.getBoundingClientRect().left;
  markChain((x - wireLayout.midpoint) / wireLayout.unit);
};
wire.onkeydown = event => {
  if (!isChain() || event.target !== wire || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const step = event.shiftKey ? 10 : 1;
  const origin = state.insertAt ?? state.items[state.selected]?.offsetMm ?? 0;
  markChain(origin + (event.key === 'ArrowLeft' ? -step : step));
};
wire.onpointermove = previewDrag;
wire.onpointerup = event => {
  if (drag?.pointerId !== event.pointerId) return;
  previewDrag(event);
  const { from, to, parent, alongChain, items } = drag;
  drag = null;
  if (to === null) return; // A normal click selects the bead.
  if (alongChain) {
    commitChainMove(parent < 0 ? from : parent, items, to);
    if (wire.classList.contains('dragging')) drawPreviews();
    focusPiece();
    return;
  }
  if (to === from) return parent < 0 ? selectPiece(from) : selectPiece(parent, from);
  move(from, to, parent);
  focusPiece();
};
wire.onpointercancel = wire.onlostpointercapture = event => {
  if (drag?.pointerId === event.pointerId) cancelDrag();
};
window.addEventListener('blur', cancelDrag);
function changeTarget(value) {
  if (!Number.isFinite(value) || value < 15 || value > 150) {
    $('target').value = state.target;
    notify(t('Escolha um comprimento entre 15 e 150 cm.', 'Choose a length between 15 and 150 cm.'));
    return;
  }
  const target = Math.round(value * 10)/10;
  if (target !== state.target) mutate(() => {
    if (isChain()) {
      resizeChain(state.items, state.target, target);
      if (state.insertAt != null) {
        const half = chainLength(state.items, target) / 2;
        state.insertAt = Math.max(-half, Math.min(half, state.insertAt));
      }
    }
    state.target = target;
  });
}
let refreshSkinPicker;
function setupTranslatedControls() {
  setupCatalog();
  setupPalette();
  refreshSkinPicker = setupSkinPicker($('skin-tones'));
  updateSavedLabel();
}
insertIcons();
setupLanguage(() => {
  const scrollTop = $('tiles').scrollTop;
  const pendingWidth = $('piece-width').value;
  clearToast();
  setupTranslatedControls();
  showView();
  $('tiles').scrollTop = scrollTop;
  $('piece-width').value = pendingWidth;
});
setupTranslatedControls();
setupPresets();
for (const option of $('thread-type').children) {
  option.onclick = () => {
    if (state.threadType === option.value) return;
    mutate(() => {
      state.threadType = option.value;
      if (isChain()) {
        const changedOrder = state.items.some((item, i, items) =>
          !Number.isFinite(item.offsetMm) || (i && item.offsetMm <= items[i - 1].offsetMm));
        if (changedOrder) for (const item of state.items) delete item.offsetMm;
        fitChain(state.items, state.target);
      } else if (state.insertAt != null) setSelection(state.items.length - 1, -1, false);
    });
  };
}
$('wire-zoom').onclick = () => {
  zoomed = !zoomed;
  drawPreviews();
  if (zoomed) {
    const hit = wireLayout[state.selected];
    const center = hit ? hit.x + hit.width / 2 : wireLayout.midpoint + (state.insertAt ?? 0) * wireLayout.unit;
    $('wire-scroll').scrollLeft = center - $('wire-scroll').clientWidth / 2;
  }
};
for (const [id, direction] of [['pan-left', -1], ['pan-right', 1]]) {
  $(id).onclick = () => {
    const viewport = $('wire-scroll');
    viewport.scrollLeft += direction * viewport.clientWidth * .75;
  };
}
$('add-extender').onclick = addExtender;
$('finish-extender').onclick = $('catalog-finish').onclick = finishExtender;
$('new-wire').onclick = () => {
  mutate(() => {
    state.items = [];
    setSelection(-1);
  });
  notify(t('Fio vazio. Desfazer recupera a montagem anterior.', 'Strand cleared. Undo to restore your previous design.'));
};
$('undo').onclick = undo;
$('quick-duplicate').onclick = $('duplicate').onclick = duplicateSelected;
$('quick-flip').onclick = $('flip').onclick = () => {
  const item = selectedPiece();
  if (!item || item.children) return;
  mutate(() => {
    // A orientação original não precisa de uma chave extra no rascunho.
    if (item.flipped) delete item.flipped;
    else item.flipped = true;
  });
};
$('mirror').onclick = () => {
  mutate(() => {
    state.items = isChain() ? mirrorChain(state.items, state.target) : state.items.concat(structuredClone(state.items).reverse());
  });
  notify(t('Cópia espelhada adicionada ao fio.', 'Mirrored copy added to the strand.'));
};
$('swap').onclick = () => {
  swapping = !swapping;
  if (swapping && family === 'Acessórios') $('filters').firstElementChild.click();
  render();
  if (swapping) {
    $('catalog').scrollIntoView({ block: 'start' });
    $('tiles').scrollTop = 0;
    $('tiles').querySelector('button')?.focus({preventScroll:true});
  }
};
function removePiece(index, child = -1) {
  const item = state.items[index];
  if (!item) return;
  const fromWire = wire.contains(document.activeElement);
  mutate(() => {
    if (child >= 0) {
      item.children.splice(child, 1);
      setSelection(index, Math.min(child, item.children.length - 1));
    } else {
      state.items.splice(index, 1);
      if (isChain()) fitChain(state.items, state.target);
      setSelection(Math.min(index, state.items.length - 1), -1, false);
    }
  });
  if (child < 0 && item.children?.length) notify(t('Extensor removido com as contas. Use Desfazer para recuperar.',
    'Dangle and beads removed. Undo to restore them.'));
  if (fromWire) focusPiece();
}
$('quick-edit').onclick = showEditor;
$('apply-position').onclick = () => {
  const input = $('piece-position');
  if (!isChain() || !input.reportValidity() || !selectedPiece()) return;
  const offset = input.valueAsNumber - chainMm() / 2;
  const { items, index } = moveOnChain(state.items, state.target, state.selected, offset);
  commitChainMove(state.selected, items, index);
  updateEditor();
};
$('piece-position').onkeydown = event => {
  if (event.key === 'Enter') $('apply-position').click();
};
$('apply-width').onclick = () => {
  const input = $('piece-width');
  const item = selectedPiece();
  if (!input.reportValidity() || !item || item.width === input.valueAsNumber) return;
  mutate(() => {
    item.width = input.valueAsNumber;
    if (isChain() && state.selectedChild < 0) fitChain(state.items, state.target);
  });
};
$('piece-width').onkeydown = event => {
  if (event.key === 'Enter') $('apply-width').click();
};
$('quick-remove').onclick = $('remove').onclick = () => removePiece(state.selected, state.selectedChild);
$('left').onclick = () => moveSelected(-1);
$('right').onclick = () => moveSelected(1);
$('target-plus').onclick = () => changeTarget(Math.min(150,state.target+1));
$('target-minus').onclick = () => changeTarget(Math.max(15,state.target-1));
$('target').onchange = () => changeTarget($('target').valueAsNumber);
$('target').onkeydown = event => { if (event.key === 'Enter') $('target').blur(); };
liveSetting($('neck'), Number, () => state.neck, resizeNeck);
$('neck-front').onclick = () => { backView = false; renderNeck(); };
$('neck-back').onclick = () => { backView = true; renderNeck(); };
document.addEventListener('skintonechange', event => {
  if (event.target !== $('skin-tones')) refreshSkinPicker();
  renderNeck();
});
liveSetting($('thread-color'), value => value.toUpperCase(), () => state.threadColor, value => { state.threadColor = value; });
$('apply-thread-color').onclick = () => applyFinish(state.threadColor);
$('apply-piece-color').onclick = () => applyFinish(selectedPiece().color);
for (const preset of threadPresets) {
  preset.style.setProperty('--swatch', preset.value);
  preset.onclick = () => {
    if (preset.value === state.threadColor) return;
    mutate(() => { state.threadColor = preset.value; });
  };
}
$('export-open').onclick = () => openExport(state.items, state.target, state.neck, state.threadColor, backView, state.threadType);
$('expand-neck').onclick = () => openNeck(state.items, state.target, state.neck, state.threadColor, backView, state.threadType);
document.addEventListener('keydown', event => {
  if ($('preset-dialog').open || !$('library-view').hidden) return;
  if (event.key === 'Escape' && !presetMenu.hidden) { closePresets(true); return; }
  if (event.key === 'Escape' && drag) { cancelDrag(); return; }
  if (!event.target.closest('input,dialog') && !$('modal').open && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z' && !event.shiftKey) {
    event.preventDefault(); undo();
  }
  if (event.key === 'Escape' && swapping) { swapping = false; render(); }
});
window.addEventListener('hashchange', showView);
let resized;
new ResizeObserver(() => {
  cancelAnimationFrame(resized);
  resized = requestAnimationFrame(() => {
    // A mudança de altura após o zoom também dispara o observador. Recriar
    // os botões durante um arraste soltaria a captura do ponteiro.
    if ($('bench-view').hidden || drag) return;
    drawPreviews();
    // Redimensionar a prévia não deve apagar uma medida que está sendo digitada.
    updateEditor({ syncWidth: false });
  });
}).observe($('wire-scroll'));
updateOriginalPreset();
const library = setupLibrary({
  current: () => state,
  apply(design, name) {
    applyPreset({ ...design, name });
    location.hash = 'bancada';
    window.scrollTo(0, 0);
  },
  changeAccount, notify
});
save();
showView();
