const languageKey = 'bancada-de-beads.idioma';
const numberFormats = {
  'pt-BR': new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }),
  en: new Intl.NumberFormat('en', { maximumFractionDigits: 3 }),
};
let language = 'pt-BR';

export function t(pt, en) {
  return language === 'en' ? en : pt;
}

export function formatNumber(value) {
  return numberFormats[language].format(value);
}

// Keep the original text and attribute nodes so icons and controls stay in place.
export function setupLanguage(onChange) {
  const labels = [];
  for (const el of document.querySelectorAll('[data-en]')) {
    const text = [...el.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.data.trim());
    labels.push([text, text.data, el.dataset.en]);
  }
  for (const [key, attr] of [['data-en-label', 'aria-label'], ['data-en-title', 'title']]) {
    for (const el of document.querySelectorAll('[' + key + ']')) {
      labels.push([el.getAttributeNode(attr), el.getAttribute(attr), el.getAttribute(key)]);
    }
  }
  const buttons = document.querySelectorAll('.language-switch button');
  function apply() {
    document.documentElement.lang = language;
    for (const [node, pt, en] of labels) node.nodeValue = t(pt, en);
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.lang === language));
  }
  try {
    if (localStorage.getItem(languageKey) === 'en') language = 'en';
  } catch { /* The switch also works without browser storage. */ }
  apply();
  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (language === button.lang) return;
      language = button.lang;
      try { localStorage.setItem(languageKey, language); } catch { /* Only for this session. */ }
      apply();
      onChange();
    });
  }
}
