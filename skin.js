import { t } from './i18n.js';
import { icon } from './icons.js';
import { DEFAULT_SKIN_TONE } from './previews.js';

const storageKey = 'bancada-de-beads.tom-de-pele';
const tones = [
  ['#fff0e5', 'Muito claro', 'Very light'],
  [DEFAULT_SKIN_TONE, 'Claro', 'Light'],
  ['#ebc3a3', 'Claro médio', 'Light medium'],
  ['#d9a17a', 'Médio', 'Medium'],
  ['#ba7954', 'Médio escuro', 'Medium deep'],
  ['#93583e', 'Escuro', 'Deep'],
  ['#683c2d', 'Muito escuro', 'Very deep'],
  ['#43261f', 'Profundo', 'Deepest'],
];

// The model's appearance is independent of the necklace and its undo history.
export let skinTone = DEFAULT_SKIN_TONE;
try {
  const stored = localStorage.getItem(storageKey);
  if (/^#[a-f0-9]{6}$/i.test(stored)) skinTone = stored.toLowerCase();
} catch { /* The picker still works for this session. */ }

export function setupSkinPicker(container) {
  const label = t('Tom de pele', 'Skin tone');
  const custom = t('Tom de pele personalizado', 'Custom skin tone');
  const panelId = container.id + '-panel';
  container.innerHTML = `
    <button type="button" class="skin-toggle" aria-expanded="false" aria-controls="${panelId}"></button>
    <div id="${panelId}" class="skin-panel" hidden>
      <div class="skin-heading"><span class="color-heading">${label}</span><span class="skin-name"></span></div>
      <div class="skin-options" role="group" aria-label="${label}">
        ${tones.map(([color, pt, en]) => `
          <button type="button" data-tone="${color}" style="--tone:${color}" aria-label="${t(pt, en)}" title="${t(pt, en)}"></button>
        `).join('')}
        <label class="skin-custom" title="${custom}">${icon('pipette')}<input type="color" aria-label="${custom}"></label>
      </div>
    </div>`;
  const toggle = container.querySelector('.skin-toggle');
  const panel = container.querySelector('.skin-panel');
  const buttons = [...panel.querySelectorAll('[data-tone]')];
  const input = container.querySelector('input');
  const name = container.querySelector('.skin-name');
  let listeners;
  function close(restoreFocus = false) {
    listeners?.abort();
    toggle.setAttribute('aria-expanded', 'false');
    panel.hidden = true;
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }
  function dismissOutside(event) {
    if (!container.contains(event.target)) close();
  }
  toggle.onclick = () => {
    if (!panel.hidden) return close();
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    listeners = new AbortController();
    const { signal } = listeners;
    document.addEventListener('pointerdown', dismissOutside, { signal });
    document.addEventListener('focusin', dismissOutside, { signal });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
    }, { capture: true, signal });
  };
  function refresh() {
    const active = buttons.find(button => button.dataset.tone === skinTone);
    for (const button of buttons) button.setAttribute('aria-pressed', String(button === active));
    input.parentElement.classList.toggle('selected', !active);
    container.style.setProperty('--tone', skinTone);
    if (input.value !== skinTone) input.value = skinTone;
    name.textContent = active ? active.title : skinTone.toUpperCase();
    toggle.title = label + ' · ' + name.textContent;
    toggle.setAttribute('aria-label', toggle.title);
  }
  function select(color) {
    if (skinTone === color) return;
    skinTone = color;
    try { localStorage.setItem(storageKey, skinTone); } catch { /* Session only. */ }
    refresh();
    container.dispatchEvent(new Event('skintonechange', { bubbles: true }));
  }
  for (const button of buttons) button.onclick = () => {
    select(button.dataset.tone);
    close(true);
  };
  input.oninput = () => select(input.value);
  input.onchange = () => close(true);
  refresh();
  return refresh;
}
