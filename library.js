import { t, formatNumber } from './i18n.js';
import { icon } from './icons.js';
import { drawNeck } from './previews.js';
import { presetDesign, presetName } from './preset-data.js';
import { connectPresets, configured, demo, device } from './preset-store.js';

const $ = id => document.getElementById(id);
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function button(label, run, style = 'small-outline', symbol) {
  const node = element('button', style === 'icon-action' ? '' : label, style);
  node.type = 'button';
  if (symbol) node.insertAdjacentHTML('afterbegin', icon(symbol));
  if (style === 'icon-action') {
    node.title = label;
    node.setAttribute('aria-label', label);
  }
  node.onclick = run;
  return node;
}
function preview(design) {
  const canvas = element('canvas', '', 'design-preview');
  canvas.width = 800;
  canvas.height = 400;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', t('Colar em um pescoço de 34 cm', 'Necklace on a 34 cm neck'));
  drawNeck(canvas, design.items, design.target, 34, design.threadColor, false, undefined, design.threadType);
  return canvas;
}
function errorText(error) {
  switch (error?.code || error?.message) {
    case 'invalid-username': return t('Use de 3 a 24 caracteres e comece com uma letra ou um número. Só são aceitos a–z, 0–9 e _.', 'Use 3–24 characters and start with a letter or number. Only a–z, 0–9 and _ are allowed.');
    case 'username-taken': return t('Esse nome de usuário já está em uso. Escolha outro.', 'That username is taken. Choose another one.');
    case 'username-changed': return t('Seu nome mudou em outro dispositivo. Reabra esta janela para conferir.', 'Your username changed on another device. Reopen this window to check it.');
    case 'needs-edit': return t('Altere o nome ou a montagem antes de compartilhar de novo.', 'Change the name or design before sharing again.');
    case 'invalid-name': return t('Use um nome de até 50 caracteres, sem links, @ ou e-mails.', 'Use up to 50 characters, without links, @ or emails.');
    case 'invalid-design': return t('Monte um colar com peças do catálogo antes de salvar.', 'Add beads from the catalog before saving.');
    case 'design-too-large': return t('Use até 500 peças, com até 24 por extensor.', 'Use up to 500 pieces and 24 per dangle.');
    case 'auth/popup-blocked': return t('Permita a janela de login do Google e tente de novo.', 'Allow the Google sign-in popup and try again.');
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request': return t('Login cancelado.', 'Sign-in cancelled.');
    case 'auth/unauthorized-domain':
    case 'not-configured': return t('O login ainda não está disponível neste endereço.', 'Sign-in is not available at this address yet.');
    case 'stale':
    case 'permission-denied':
    case 'missing': return t('Este preset mudou ou não está disponível. Atualize a lista.', 'This preset changed or is unavailable. Refresh the list.');
    case 'device-full':
    case 22: return t('Sem espaço neste navegador. Remova um preset para continuar.', 'Browser storage is full. Remove a preset to continue.');
    case 'signed-out': return t('Entre novamente para continuar.', 'Sign in again to continue.');
    case 'resource-exhausted': return t('Limite de uso atingido. Tente novamente mais tarde.', 'Usage limit reached. Try again later.');
    default: return t('Não foi possível concluir. Confira a conexão e tente de novo.', 'Could not finish. Check your connection and try again.');
  }
}

export function setupLibrary({ current, apply, changeAccount, notify }) {
  const dialog = $('preset-dialog'), form = $('preset-form'), body = $('preset-body');
  const actions = $('preset-actions'), error = $('preset-error');
  const grid = $('library-grid'), source = $('library-source'), message = $('library-message');
  let user = null, cloud = null, pending = configured, localTab = false;
  let page = '', cursor = null, generation = 0, busy = false;
  let afterLogin = null;
  const close = () => dialog.close();
  const addText = (text, style) => body.append(element('p', text, style));
  const localNotice = () => t('Teste local com contas fictícias. Nada é enviado à comunidade online.',
    'Local test with sample accounts. Nothing is posted to the live community.');
  const deviceLabel = () => t('Neste navegador', 'This browser');
  const accountLabel = () => t('Minha conta', 'My account');
  const loginLabel = () => t('Entrar', 'Sign in');

  async function canModerate() {
    // Se a consulta falhar, a conta e a galeria continuam disponíveis.
    try { return !!user && await cloud.isAdmin(); }
    catch { return false; }
  }

  function updateAccount() {
    const label = user ? accountLabel() : loginLabel();
    $('account-label').textContent = label;
    $('account-open').setAttribute('aria-label', label);
    $('account-open').title = label;
    $('account-open').classList.toggle('connected', !!user);
    $('account-open').disabled = pending;
  }
  function lock(value) {
    busy = value;
    dialog.setAttribute('aria-busy', String(value));
    for (const b of dialog.querySelectorAll('button,input')) b.disabled = value;
  }
  function begin(title) {
    $('preset-title').textContent = title;
    body.replaceChildren();
    actions.replaceChildren();
    error.textContent = '';
    form.onsubmit = event => event.preventDefault();
    lock(false);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  function submit(label, run, danger = false, container = actions) {
    const confirm = element('button', label, danger ? 'primary danger' : 'primary');
    confirm.type = 'submit';
    if (container === actions) actions.append(button(t('Cancelar', 'Cancel'), close));
    container.append(confirm);
    form.onsubmit = async event => {
      event.preventDefault();
      if (busy || confirm.disabled) return;
      error.textContent = '';
      lock(true);
      try {
        await run();
      } catch (err) {
        if (confirm.isConnected) {
          error.textContent = errorText(err);
          if (['username-taken', 'invalid-username'].includes(err.message)) {
            $('public-username')?.setAttribute('aria-invalid', 'true');
          }
          error.scrollIntoView({ block: 'nearest' });
        }
      } finally {
        if (confirm.isConnected) lock(false);
      }
    };
    return confirm;
  }
  $('preset-close').onclick = close;
  dialog.oncancel = event => { if (busy) event.preventDefault(); };
  dialog.onclose = () => {
    if (dialog.open) return;
    afterLogin = null;
    body.replaceChildren();
    actions.replaceChildren();
    form.onsubmit = null;
  };

  function usernameField() {
    const box = element('div', '', 'username-field');
    const label = element('label', t('Nome de usuário', 'Username'));
    label.htmlFor = 'public-username';
    label.append(element('span', t('Opcional', 'Optional')));
    const line = element('div', '', 'username-line');
    const prefix = element('span', '@');
    prefix.setAttribute('aria-hidden', 'true');
    const input = element('input');
    input.id = label.htmlFor;
    input.autocomplete = 'off';
    input.autocapitalize = 'none';
    input.spellcheck = false;
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('aria-describedby', 'username-hint username-note preset-error');
    const hint = element('p', t('3 a 24 caracteres. Use letras sem acento, números e sublinhado (_).', '3–24 characters. Use letters (a–z), numbers and underscores (_).'));
    hint.id = 'username-hint';
    const note = element('p');
    note.id = 'username-note';
    line.append(prefix, input);
    box.append(label, line, hint, note);
    body.append(box);

    let previous, saveName;
    function describe() {
      const value = input.value.trim().toLowerCase();
      if (saveName) {
        saveName.textContent = previous && !value ? t('Remover nome', 'Remove username') : t('Salvar nome', 'Save username');
        saveName.disabled = value === previous;
      }
      if (previous && value !== previous) {
        note.textContent = value
          ? t('A troca vale para todos os seus presets públicos e libera o nome anterior.', 'This changes all your public presets and releases your previous username.')
          : t('Ao salvar, você remove o nome de todos os seus presets e libera o @ para outra pessoa.', 'Saving removes the name from all your presets and releases it for someone else.');
      } else {
        note.textContent = value
          ? t('Seu @ é público e aparece em todos os seus presets compartilhados.', 'Your username is public and appears on all your shared presets.')
          : t('Deixe em branco para compartilhar sem mostrar um nome.', 'Leave blank to share without showing a name.');
      }
    }
    input.oninput = () => {
      const normalized = input.value.replace(/^@/, '').toLowerCase();
      if (input.value !== normalized) {
        const pos = input.selectionStart - (input.value.startsWith('@') ? 1 : 0);
        input.value = normalized;
        input.setSelectionRange(Math.max(0, pos), Math.max(0, pos));
      }
      input.removeAttribute('aria-invalid');
      error.textContent = '';
      describe();
    };
    async function load(confirm) {
      if (box.contains(confirm)) saveName = confirm;
      confirm.disabled = input.disabled = true;
      input.placeholder = t('Carregando…', 'Loading…');
      try {
        previous = await cloud.getUsername();
        if (!box.isConnected) return;
        input.value = previous;
        input.placeholder = t('seu_nome', 'your_name');
        input.disabled = confirm.disabled = false;
        describe();
      } catch {
        if (!box.isConnected) return;
        input.placeholder = '';
        note.textContent = t('Não foi possível carregar o nome de usuário.', 'Could not load your username.');
        const retry = button(t('Tentar de novo', 'Try again'), () => {
          retry.remove();
          note.textContent = '';
          load(confirm);
        });
        box.append(retry);
      }
    }
    return { box, load, edit: () => ({ previous, value: input.value }) };
  }

  function account(resume) {
    begin(user ? accountLabel() : t('Entrar na Bancada', 'Sign in to the workbench'));
    if (demo) addText(localNotice(), 'demo-note');
    if (user) {
      addText(user.email || user.displayName);
      const accountInfo = body.lastElementChild;
      canModerate().then(active => {
        if (active && accountInfo.isConnected) {
          accountInfo.append(' ', element('span', t('Administração', 'Admin'), 'soft-badge'));
        }
      });
      const username = usernameField();
      const confirm = submit(t('Salvar nome', 'Save username'), async () => {
        const edit = username.edit();
        await cloud.setUsername(edit);
        close();
        notify(edit.value.trim() ? t('Nome de usuário salvo.', 'Username saved.') : t('Nome de usuário removido.', 'Username removed.'));
        if (page) populate();
      }, false, username.box);
      username.load(confirm);
      addText(t('Salve o colar em Meus presets antes de sair. Ao sair, você volta ao rascunho do navegador.',
        'Save your necklace to My presets before signing out. Signing out restores your browser draft.'));
      actions.append(button(t('Meus presets', 'My presets'), () => { close(); location.hash = 'meus-presets'; }));
      actions.append(button(t('Sair', 'Sign out'), async () => {
        lock(true);
        try { await cloud.logout(); } catch (err) { error.textContent = errorText(err); }
        finally { lock(false); }
      }));
      return;
    }
    if (!cloud) {
      addText(pending ? t('Preparando login…', 'Preparing sign-in…') : errorText(new Error('not-configured')));
      actions.append(button(t('Fechar', 'Close'), close));
      return;
    }
    addText(t('Salve seus colares na conta e abra em outros dispositivos. Cada preset começa privado.',
      'Save necklaces to your account and open them on other devices. Each preset starts out private.'));
    addText(t('O rascunho de visitante e os presets locais continuam neste navegador, mesmo depois de sair.',
      'Your guest draft and local presets stay in this browser, even after you sign out.'));
    const privacy = element('a', t('Privacidade e cookies', 'Privacy & cookies'), 'privacy-link');
    privacy.href = './privacidade.html';
    privacy.target = '_blank';
    privacy.rel = 'noopener';
    body.append(privacy);
    submit(demo ? t('Escolher conta de teste', 'Choose test account') : t('Entrar com Google', 'Sign in with Google'), async () => {
      afterLogin = resume;
      try { await cloud.login(); } catch (err) { afterLogin = null; throw err; }
    });
  }

  function saved(text, store) {
    close();
    notify(text);
    if (page === 'mine') {
      localTab = store === device && !!user;
      show(true, false);
    } else if (page === 'community') {
      localTab = false;
      location.hash = 'meus-presets';
    }
  }
  function nameField(initial) {
    const label = element('label', t('Nome do preset', 'Preset name'));
    label.htmlFor = 'preset-name';
    const input = element('input');
    input.id = 'preset-name';
    input.required = true;
    input.maxLength = 50;
    input.autocomplete = 'off';
    input.value = initial;
    input.placeholder = t('Ex. Jardim de pérolas', 'E.g. Pearl garden');
    body.append(label, input);
    input.focus();
    return input;
  }

  function saveDialog(copy, title = '') {
    begin(copy ? t('Salvar uma cópia', 'Save a copy') : t('Salvar preset', 'Save preset'));
    let design;
    try { design = presetDesign(copy || current()); }
    catch (err) { error.textContent = errorText(err); actions.append(button(t('Voltar', 'Back'), close)); return; }
    body.append(preview(design));
    const input = nameField(title);
    const store = user ? cloud : device;
    if (!user) {
      addText(t('O preset fica neste navegador, disponível a quem usar este perfil.', 'This preset stays in this browser, available to anyone using this profile.'));
      if (cloud) body.append(button(t('Entrar para salvar na conta', 'Sign in to save to your account'), () => {
        const name = input.value;
        account(() => saveDialog(design, name));
      }, 'small-outline', 'person'));
    } else {
      addText(demo ? localNotice() : t('Salvo como privado. Compartilhe quando quiser em Meus presets.',
        'Saved privately. Share it later from My presets.'), demo ? 'demo-note' : '');
    }
    submit(user ? t('Salvar na conta', 'Save to account') : t('Salvar neste navegador', 'Save in this browser'), async () => {
      await store.create(presetName(input.value), design);
      saved(store === device ? t('Preset salvo neste navegador.', 'Preset saved in this browser.')
        : t('Preset privado salvo em Meus presets.', 'Private preset saved in My presets.'), store);
    });
  }
  function change(record, action) {
    const labels = {
      publish: t('Compartilhar na comunidade', 'Share with the community'),
      unpublish: t('Tornar privado', 'Make private'), delete: t('Excluir preset', 'Delete preset'),
      rename: t('Renomear', 'Rename'),
      replace: record.local ? t('Substituir neste navegador', 'Replace in this browser')
        : t('Substituir pelo colar atual', 'Replace with current necklace')
    };
    begin(labels[action]);
    let design = record.design;
    if (action === 'replace') {
      try { design = presetDesign(current()); }
      catch (err) { error.textContent = errorText(err); return; }
    }
    body.append(preview(design));
    const input = action === 'rename' ? nameField(record.name) : null;
    if (!input) body.append(element('strong', record.name));
    const username = action === 'publish' ? usernameField() : null;
    if (action === 'publish') {
      if (demo) addText(localNotice(), 'demo-note');
      addText(t('Qualquer pessoa poderá ver o preset, salvar uma cópia e compartilhar o link. Seu nome e e-mail do Google ficam fora da galeria.',
        'Anyone can view the preset, save a copy and share the link. Your Google name and email stay out of the gallery.'));
    } else if (action === 'delete') {
      addText(t('Esta ação não pode ser desfeita. Cópias já salvas por outras pessoas permanecem com elas.',
        'This cannot be undone. Copies already saved by others will remain with them.'));
    } else if (action === 'unpublish') {
      addText(t('O preset sairá da comunidade e o link deixará de funcionar. Cópias existentes serão mantidas.',
        'The preset will leave the community and its link will stop working. Existing copies will be kept.'));
    } else {
      if (action === 'replace') addText(t('A montagem salva será substituída pela que está na bancada.',
        'The saved necklace will be replaced with the one on your workbench.'));
      if (record.local && user) addText(t('Este preset local ficará disponível a quem usar este perfil do navegador, mesmo após você sair.',
        'Anyone using this browser profile will be able to access this local preset, even after you sign out.'));
      if (record.shared) addText(t('Ao editar, o preset voltará a ser privado.', 'Editing will make this preset private again.'));
    }
    const store = record.local ? device : cloud;
    const confirm = submit(labels[action], async () => {
      await store.change(record, action, input ? presetName(input.value) : design, username?.edit());
      const success = action === 'publish' ? t('Preset compartilhado na comunidade.', 'Preset shared with the community.')
        : action === 'delete' ? t('Preset excluído.', 'Preset deleted.')
        : action === 'unpublish' ? t('O preset voltou a ser privado.', 'This preset is private again.')
        : t('Preset atualizado.', 'Preset updated.');
      saved(success, store);
    }, action === 'delete');
    username?.load(confirm);
  }
  function manage(record) {
    begin(record.name);
    body.append(preview(record.design));
    body.append(button(t('Renomear', 'Rename'), () => change(record, 'rename')),
      button(t('Substituir pelo colar da bancada', 'Replace with workbench necklace'), () => change(record, 'replace')),
      button(t('Excluir preset', 'Delete preset'), () => change(record, 'delete'), 'small-outline danger', 'trash'));
  }
  function removeFromCommunity(record) {
    const label = t('Remover da comunidade', 'Remove from community');
    begin(label);
    body.append(preview(record.design), element('strong', record.name));
    if (record.username) addText('@' + record.username, 'design-author');
    addText(t('O preset sairá da galeria e o link público deixará de funcionar.',
      'The preset will leave the gallery and its public link will stop working.'));
    addText(record.owner === user.uid
      ? t('Seu colar continuará privado em Meus presets.', 'Your necklace will stay private in My presets.')
      : t('O colar continuará na conta de quem o criou. Para compartilhar de novo, a pessoa precisará editar o nome ou a montagem.',
        'The creator will keep the necklace in their account. They’ll need to edit the name or design before sharing again.'));
    submit(label, async () => {
      await cloud.removeFromCommunity(record);
      close();
      notify(t('Preset removido da comunidade.', 'Preset removed from the community.'));
      if (location.hash.startsWith('#comunidade/')) location.hash = 'comunidade';
      else if (page === 'community') populate();
    }, true);
  }
  async function copyLink(record) {
    const url = new URL(location.href);
    url.hash = 'comunidade/' + record.id;
    url.search = '';
    try {
      await navigator.clipboard.writeText(url.href);
      notify(t('Link copiado.', 'Link copied.'));
    } catch {
      begin(t('Link do preset', 'Preset link'));
      const field = element('input');
      field.readOnly = true;
      field.value = url.href;
      body.append(field);
      field.select();
    }
  }
  function card(record, admin) {
    const { design, name, local, shared } = record;
    const count = design.items.reduce((n, item) => n + 1 + (item.children?.length || 0), 0);
    const node = element('article', '', 'design-card');
    const info = element('div', '', 'design-info');
    const label = local ? t('Local', 'Local') : shared ? t('Público', 'Public') : t('Privado', 'Private');
    info.append(element('h3', name));
    if (page === 'mine') info.append(element('span', label, 'soft-badge'));
    else if (user?.uid === record.owner) info.append(element('span', t('Seu preset', 'Yours'), 'soft-badge'));
    const meta = [design.threadType === 'chain' ? t('Corrente', 'Chain') : t('Fio liso', 'Smooth cord'),
      formatNumber(design.target) + ' cm', count + (count === 1 ? t(' peça', ' piece') : t(' peças', ' pieces'))].join(' · ');
    const controls = element('div', '', 'design-actions');
    controls.append(button(t('Usar', 'Use'), () => apply(design, name), 'primary'));
    if (page === 'community') {
      controls.append(button(t('Salvar cópia', 'Save a copy'), () => saveDialog(design, name), 'small-outline', 'bookmark'));
    } else if (local && cloud) {
      controls.append(button(user ? t('Copiar para conta', 'Copy to account') : t('Entrar e copiar', 'Sign in & copy'), () => {
        const copy = () => saveDialog(design, name);
        if (user) copy(); else account(copy);
      }));
    } else if (record.moderated && !local) {
      controls.append(button(t('Editar', 'Edit'), () => manage(record)));
    } else if (!local) {
      controls.append(button(shared ? t('Tornar privado', 'Make private') : t('Compartilhar', 'Share'),
        () => change(record, shared ? 'unpublish' : 'publish')));
    }
    if (shared) controls.append(button(t('Copiar link', 'Copy link'), () => copyLink(record), 'icon-action', 'chain'));
    if (page === 'mine' && !record.moderated) controls.append(button(t('Gerenciar ', 'Manage ') + name, () => manage(record), 'icon-action', 'more'));
    node.append(preview(design), info);
    if (shared && record.username) {
      const author = element('p', t('por ', 'by '), 'design-author');
      author.append(element('strong', '@' + record.username));
      node.append(author);
    }
    node.append(element('p', meta, 'design-meta'));
    if (!local && record.moderated) node.append(element('p',
      t('A moderação retirou este preset da comunidade. Edite o nome ou a montagem para compartilhar de novo.',
        'A moderator removed this preset from the community. Edit the name or design to share it again.'), 'moderation-note'));
    node.append(controls);
    if (page === 'community' && admin && shared) {
      node.append(button(t('Remover da comunidade', 'Remove from community'),
        () => removeFromCommunity(record), 'moderation-action', 'trash'));
    }
    return node;
  }

  async function populate(more = false) {
    const token = ++generation;
    if (!more) {
      grid.replaceChildren();
      cursor = null;
    }
    $('library-more').hidden = true;
    if (!page) return;
    const community = page === 'community';
    const single = community && location.hash.includes('/') ? location.hash.slice('#comunidade/'.length) : '';
    if (pending) { message.textContent = t('Preparando galeria…', 'Preparing gallery…'); return; }
    if (community && !cloud) {
      message.textContent = t('A comunidade ainda não está disponível neste endereço.', 'The community is not available at this address yet.');
      return;
    }
    const store = !community && (!user || localTab) ? device : cloud;
    message.textContent = t('Buscando presets…', 'Fetching presets…');
    try {
      const [result, admin] = await Promise.all([
        store.list(community, cursor, single),
        community && canModerate()
      ]);
      if (generation !== token) return;
      cursor = result.next;
      message.replaceChildren();
      for (const record of result.records) grid.append(card(record, admin));
      $('library-more').hidden = !cursor;
      if (result.skipped) message.textContent = t('Alguns presets não são compatíveis com esta versão.', 'Some presets are incompatible with this version.');
      else if (!grid.children.length) {
        const empty = community
          ? t('Ainda não há colares compartilhados. Publique um dos seus em Meus presets.', 'No necklaces have been shared yet. Share one from My presets.')
          : t('Sua coleção está vazia. Salve o colar da bancada para começar.', 'Your collection is empty. Save the necklace on the workbench to get started.');
        message.append(element('p', empty));
        const link = element('a', community ? t('Ver meus presets', 'View my presets') : t('Voltar à bancada', 'Go to workbench'), 'small-outline');
        link.href = community ? '#meus-presets' : '#bancada';
        message.append(link);
      }
    } catch (err) {
      if (generation !== token) return;
      message.textContent = errorText(err);
      $('library-more').hidden = !cursor;
    }
  }
  function show(mine, community) {
    updateAccount();
    page = mine ? 'mine' : community ? 'community' : '';
    if (!page) { populate(); return; }
    $('page-title').innerHTML = mine ? t('Meus <em>presets</em>', 'My <em>presets</em>') : t('Presets <em>da comunidade</em>', 'Community <em>presets</em>');
    $('page-subtitle').textContent = mine
      ? t('Guarde seus colares e escolha quais compartilhar.', 'Keep your designs and choose which ones to share.')
      : t('Experimente um colar na bancada e crie sua própria versão.', 'Try a necklace on the workbench and make it your own.');
    $('library-title').textContent = mine ? t('Minha coleção', 'My collection') : t('Colares compartilhados', 'Shared necklaces');
    $('library-icon').innerHTML = icon(mine ? 'bookmark' : 'people');
    $('library-save').hidden = community;
    source.replaceChildren();
    if (demo) source.append(element('p', localNotice(), 'demo-note'));
    if (community && location.hash.includes('/')) {
      const link = element('a', t('Ver todos os presets', 'See all presets'), 'small-outline');
      link.href = '#comunidade';
      source.append(link);
    }
    if (mine && !pending) {
      if (user) {
        for (const local of [false, true]) {
          const b = button(local ? deviceLabel() : accountLabel(), () => { localTab = local; show(true, false); });
          b.setAttribute('aria-pressed', String(localTab === local));
          source.append(b);
        }
      } else {
        source.append(element('p', cloud
          ? t('Estes presets ficam só neste navegador. Entre para salvar na sua conta e compartilhar.',
            'These presets stay in this browser. Sign in to save to your account and share.')
          : t('Estes presets ficam só neste navegador.', 'These presets stay in this browser.')));
        if (cloud) source.append(button(loginLabel(), () => account(), 'small-outline', 'person'));
      }
    }
    populate();
  }

  $('account-open').onclick = () => account();
  $('library-more').onclick = () => populate(true);
  $('library-refresh').onclick = () => populate();
  $('library-save').onclick = $('save-preset').onclick = () => saveDialog();
  if (configured) connectPresets((store, next) => {
    const changed = next?.uid !== user?.uid;
    const follow = next && afterLogin;
    afterLogin = null;
    pending = false;
    cloud = store;
    user = next;
    updateAccount();
    if (changed) {
      localTab = false;
      if (dialog.open) close();
      changeAccount(next?.uid || null);
      if (follow) follow();
    } else if (page) show(page === 'mine', page === 'community');
  }).catch(() => {
    pending = false;
    updateAccount();
    if (page) show(page === 'mine', page === 'community');
  });
  return { show };
}
