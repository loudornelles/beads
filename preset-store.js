import { firebaseConfig } from './firebase-config.js';
import { presetDesign, presetName, publicUsername } from './preset-data.js';

export const demo = ['127.0.0.1', 'localhost'].includes(location.hostname);
export const configured = demo || !!firebaseConfig;
const pageSize = 12;
const localKey = 'bancada-de-beads.presets.v1';
const validId = id => typeof id === 'string' && /^[a-zA-Z0-9]{20}$/.test(id);
const localLimit = 48;

// Valide também o que vier de outros clientes e versões da Bancada.
// Dados inválidos não impedem a leitura dos demais cartões da página.
function decode(record) {
  try {
    if (typeof record.design !== 'string' || record.design.length > 65536) return null;
    return { ...record, name: presetName(record.name), design: presetDesign(JSON.parse(record.design)) };
  } catch { return null; }
}
function encode(name, design) {
  return { name: presetName(name), design: JSON.stringify(presetDesign(design)) };
}

function localRows() {
  const rows = JSON.parse(localStorage.getItem(localKey) ?? '[]');
  if (!Array.isArray(rows)) throw new Error('device-error');
  return rows;
}
export const device = {
  async list() {
    const rows = localRows();
    const records = rows.map(row => row?.id && decode({ ...row, shared: false, local: true })).filter(Boolean);
    return { records, skipped: records.length !== rows.length };
  },
  async create(name, design) {
    const rows = localRows();
    if (rows.length >= localLimit) throw new Error('device-full');
    rows.unshift({ id: crypto.randomUUID(), ...encode(name, design), updatedAt: Date.now() });
    localStorage.setItem(localKey, JSON.stringify(rows));
  },
  async change(record, action, value) {
    const rows = localRows();
    const index = rows.findIndex(row => row?.id === record.id && row.updatedAt === record.updatedAt);
    if (index < 0) throw new Error('stale');
    const [row] = rows.splice(index, 1);
    if (action !== 'delete') {
      if (action === 'rename') row.name = presetName(value);
      else if (action === 'replace') row.design = JSON.stringify(presetDesign(value));
      else throw new Error('private-only');
      rows.unshift({ ...row, updatedAt: Math.max(Date.now(), Number(row.updatedAt || 0) + 1) });
    }
    localStorage.setItem(localKey, JSON.stringify(rows));
  }
};

export async function connectPresets(onChange) {
  if (!configured) throw new Error('not-configured');
  const sdk = await import('./assets/firebase-sdk.js');
  const app = sdk.initializeApp(demo ? {
    apiKey: 'demo-bancada-beads', projectId: 'demo-bancada-beads',
    authDomain: 'demo-bancada-beads.firebaseapp.com', appId: '1:123456789:web:demo'
  } : firebaseConfig);
  const auth = sdk.getAuth(app);
  const db = sdk.getFirestore(app);
  if (demo) {
    sdk.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    sdk.connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  const collection = sdk.collection(db, 'presets');
  const profile = uid => sdk.doc(db, 'profiles', uid);
  const reservation = name => sdk.doc(db, 'usernames', name);
  const provider = new sdk.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  let sessionUid = null;
  const owner = () => {
    const uid = auth.currentUser?.uid;
    if (!uid || uid !== sessionUid) throw new Error('signed-out');
    return uid;
  };

  function readUsername(snapshot) {
    return snapshot.exists() ? publicUsername(snapshot.data().username) : '';
  }

  // Perfil e reserva mudam juntos. A publicação também usa esta transação,
  // para que um nome já ocupado nunca resulte num preset publicado sem querer.
  async function updateUsername(tx, uid, { previous, value }) {
    const next = publicUsername(value);
    const ref = profile(uid);
    const current = readUsername(await tx.get(ref));
    if (current !== previous) throw new Error('username-changed');
    if (current === next) return;
    if (next && (await tx.get(reservation(next))).exists()) throw new Error('username-taken');
    if (current) tx.delete(reservation(current));
    if (next) {
      tx.set(reservation(next), { owner: uid });
      tx.set(ref, { username: next });
    } else tx.delete(ref);
  }

  // Uma leitura por autor em cada página. Presets antigos e compartilhamentos
  // sem nome continuam acessíveis mesmo que o perfil esteja indisponível.
  async function addAuthors(records) {
    const authors = new Map();
    for (const record of records) {
      if (!record.shared || authors.has(record.owner)) continue;
      authors.set(record.owner, sdk.getDoc(profile(record.owner)).then(readUsername).catch(() => null));
    }
    for (const record of records) {
      if (record.shared) record.username = await authors.get(record.owner);
    }
  }

  // Uma confirmação só vale para a versão que a pessoa viu no cartão.
  async function currentPreset(tx, ref, record) {
    const snapshot = await tx.get(ref);
    const data = snapshot.data();
    if (!data || !data.updatedAt.isEqual(record.updatedAt) || data.owner !== record.owner
      || data.shared !== record.shared) throw new Error('stale');
    return data;
  }

  // As regras do Firestore verificam a autoria, os campos e a visibilidade
  // de cada gravação. O aplicativo recebe somente a configuração Web pública.
  const cloud = {
    login: () => sdk.signInWithPopup(auth, provider),
    logout: () => sdk.signOut(auth),
    async isAdmin() {
      const uid = owner();
      const role = await sdk.getDoc(sdk.doc(db, 'admins', uid));
      return uid === sessionUid && role.data()?.active === true;
    },
    async removeFromCommunity(record) {
      const uid = owner();
      if (!record.shared || !validId(record.id)) throw new Error('stale');
      const ref = sdk.doc(collection, record.id);
      await sdk.runTransaction(db, async tx => {
        const current = await currentPreset(tx, ref, record);
        if (owner() !== uid || !current.shared) throw new Error('stale');
        // O Firestore verifica a permissão no momento da gravação.
        const patch = { shared: false, updatedAt: sdk.serverTimestamp() };
        if (current.owner !== uid) patch.moderated = true;
        tx.update(ref, patch);
      });
    },
    async getUsername() {
      return readUsername(await sdk.getDoc(profile(owner())));
    },
    async setUsername(edit) {
      const uid = owner();
      await sdk.runTransaction(db, tx => updateUsername(tx, uid, edit));
    },
    async list(community, cursor, id) {
      let snapshots;
      if (id) {
        if (!validId(id)) throw new Error('missing');
        const post = await sdk.getDoc(sdk.doc(collection, id));
        if (!post.exists() || !post.data().shared) throw new Error('missing');
        snapshots = [post];
      } else {
        const filter = community ? sdk.where('shared', '==', true) : sdk.where('owner', '==', owner());
        const query = sdk.query(collection, filter, sdk.orderBy('updatedAt', 'desc'),
          ...(cursor ? [sdk.startAfter(cursor)] : []), sdk.limit(pageSize));
        snapshots = (await sdk.getDocs(query)).docs;
      }
      const records = snapshots.map(s => decode({ ...s.data(), id: s.id, local: false })).filter(Boolean);
      await addAuthors(records);
      return { records, skipped: records.length !== snapshots.length,
        next: snapshots.length === pageSize ? snapshots.at(-1) : null };
    },
    async create(name, design) {
      await sdk.addDoc(collection, {
        ...encode(name, design), owner: owner(), shared: false, updatedAt: sdk.serverTimestamp()
      });
    },
    async change(record, action, value, usernameEdit) {
      if (record.owner !== owner() || !validId(record.id)) throw new Error('signed-out');
      const ref = sdk.doc(collection, record.id);
      await sdk.runTransaction(db, async tx => {
        const current = await currentPreset(tx, ref, record);
        if (action === 'publish' && usernameEdit) await updateUsername(tx, record.owner, usernameEdit);
        if (action === 'delete') return tx.delete(ref);
        const patch = { updatedAt: sdk.serverTimestamp(), shared: action === 'publish' };
        if (action === 'rename') patch.name = presetName(value);
        else if (action === 'replace') patch.design = JSON.stringify(presetDesign(value));
        else if (action !== 'publish' && action !== 'unpublish') throw new Error('invalid-action');
        if (current.moderated) {
          const { moderated, ...original } = current;
          const edited = { ...original, ...patch };
          if (edited.name === current.name && edited.design === current.design) throw new Error('needs-edit');
          // Salva a revisão em privado sem a marca de moderação.
          return tx.set(ref, edited);
        }
        tx.update(ref, patch);
      });
    }
  };
  sdk.onAuthStateChanged(auth, user => {
    sessionUid = user?.uid || null;
    onChange(cloud, user);
  });
}
