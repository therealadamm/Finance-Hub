// Your data is stored only on this device, encrypted with AES-256-GCM.
// The key comes from your passphrase (PBKDF2-SHA256, 600k rounds) and is never saved anywhere.

const STORE = 'fh.vault';
const BIO = 'fh.bio';
const ROUNDS = 600000;
const te = new TextEncoder();
const td = new TextDecoder();
// One byte at a time: spreading a big array (photos) into fromCharCode overflows the stack.
const b64 = (buf) => { let s = ''; for (const b of new Uint8Array(buf)) s += String.fromCharCode(b); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export const exists = () => localStorage.getItem(STORE) !== null;
export const raw = () => localStorage.getItem(STORE);
export const erase = () => { bioOff(); localStorage.removeItem(STORE); };

async function derive(pass, salt) {
  const base = await crypto.subtle.importKey('raw', te.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ROUNDS, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt'],
  );
}

export async function create(pass, data) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await derive(pass, salt);
  const box = { key, salt };
  await save(box, data);
  return box;
}

export async function save(box, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, box.key, te.encode(JSON.stringify(data)));
  localStorage.setItem(STORE, JSON.stringify({ v: 1, salt: b64(box.salt), iv: b64(iv), ct: b64(ct) }));
}

// Throws on a wrong passphrase or a damaged file (AES-GCM checks integrity).
export async function open(pass, text = raw()) {
  const file = parse(text);
  return decryptWith(await derive(pass, unb64(file.salt)), file);
}

function parse(text) {
  const file = JSON.parse(text);
  if (file.v !== 1 || !file.salt || !file.iv || !file.ct) throw new Error('Not a FinanceHub vault');
  return file;
}

async function decryptWith(key, file) {
  const salt = unb64(file.salt);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(file.iv) }, key, unb64(file.ct));
  return { box: { key, salt }, data: JSON.parse(td.decode(plain)) };
}

// Fingerprint unlock: a passkey's PRF output (only released after a fingerprint)
// encrypts a copy of the vault key. The passphrase still works as a fallback.
const PRF_SALT = te.encode('finance-app-unlock-v1');
export const bioOn = () => localStorage.getItem(BIO) !== null;
export function bioOff() {
  if (localStorage.getItem(BIO)?.includes('native')) native('NativeBiometric')?.deleteCredentials({ server: SERVER }).catch(() => {});
  localStorage.removeItem(BIO);
}

// In the Android app the phone's own fingerprint API keeps the key in the Android Keystore.
const SERVER = 'finance-app.local';
export const isNative = () => !!window.Capacitor?.isNativePlatform?.();
export const native = (name) => window.Capacitor?.Plugins?.[name] ?? window.Capacitor?.registerPlugin?.(name);
const bio = () => native('NativeBiometric');

async function prfKey(credId) {
  const res = await navigator.credentials.get({ publicKey: {
    challenge: crypto.getRandomValues(new Uint8Array(32)),
    allowCredentials: [{ type: 'public-key', id: credId }],
    userVerification: 'required',
    extensions: { prf: { eval: { first: PRF_SALT } } },
  } });
  const secret = res.getClientExtensionResults().prf?.results?.first;
  if (!secret) throw new Error('no-prf');
  return crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function bioEnable(box) {
  if (isNative()) {
    const rawKey = b64(await crypto.subtle.exportKey('raw', box.key));
    await bio().verifyIdentity({ reason: 'Turn on fingerprint unlock', title: 'FinanceHub' });
    await bio().setCredentials({ username: 'vault', password: rawKey, server: SERVER });
    localStorage.setItem(BIO, JSON.stringify({ native: true }));
    return;
  }
  const cred = await navigator.credentials.create({ publicKey: {
    rp: { name: 'FinanceHub' },
    user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'FinanceHub', displayName: 'FinanceHub' },
    challenge: crypto.getRandomValues(new Uint8Array(32)),
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { userVerification: 'required', residentKey: 'preferred' },
    extensions: { prf: {} },
  } });
  if (!cred.getClientExtensionResults().prf?.enabled) throw new Error('no-prf');
  const id = new Uint8Array(cred.rawId);
  const wrap = await prfKey(id);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, wrap, await crypto.subtle.exportKey('raw', box.key));
  localStorage.setItem(BIO, JSON.stringify({ id: b64(id), iv: b64(iv), ct: b64(ct) }));
}

export async function bioOpen() {
  if (isNative()) {
    await bio().verifyIdentity({ reason: 'Unlock FinanceHub', title: 'FinanceHub' });
    const { password } = await bio().getCredentials({ server: SERVER });
    const key = await crypto.subtle.importKey('raw', unb64(password), 'AES-GCM', true, ['encrypt', 'decrypt']);
    try { return await decryptWith(key, parse(raw())); } catch { throw new Error('the saved fingerprint key is out of date'); }
  }
  const saved = JSON.parse(localStorage.getItem(BIO));
  const wrap = await prfKey(unb64(saved.id));
  const rawKey = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(saved.iv) }, wrap, unb64(saved.ct));
  const key = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', true, ['encrypt', 'decrypt']);
  return decryptWith(key, parse(raw()));
}
