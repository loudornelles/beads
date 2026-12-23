import { icon } from './icons.js';
import { widthLabel } from './beads.js';
import { nameOf, packOf } from './catalog-en.js';
import { t } from './i18n.js';

export function shopLink(model, url = model.shopUrl) {
  const link = document.createElement('a');
  link.className = 'shop-link';
  link.href = url;
  link.target = '_blank';
  link.rel = 'sponsored nofollow noopener';
  const name = nameOf(model);
  const pack = packOf(model);
  const action = t('Ver na SHEIN', 'View on SHEIN');
  link.title = pack || name;
  const description = [action, name, model.width && widthLabel(model), pack].filter(Boolean).join(' · ');
  link.setAttribute('aria-label', description + t(' (link de afiliada, nova aba)', ' (affiliate link, opens in a new tab)'));
  link.innerHTML = icon('cart') + '<span>' + action + '</span>';
  return link;
}
