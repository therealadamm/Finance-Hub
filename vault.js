// Your data is stored only on this device, encrypted with AES-256-GCM.
// The key comes from your passphrase (PBKDF2-SHA256, 600k rounds) and is never saved anywhere.

const STORE = 'fh.vault';
const ROUNDS = 600000;
const te = new TextEncoder();
const td = new TextDecoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export const exists = () => localStorage.getItem(STORE) !== null;
export const raw = () => localStorage.getItem(STORE);
export const erase = () => localStorage.removeItem(STORE);

async function derive(pass, salt) {
  const base = await crypto.subtle.importKey('raw', te.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ROUNDS, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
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
  const file = JSON.parse(text);
  if (file.v !== 1 || !file.salt || !file.iv || !file.ct) throw new Error('Not a Finance App vault');
  const salt = unb64(file.salt);
  const key = await derive(pass, salt);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(file.iv) }, key, unb64(file.ct));
  return { box: { key, salt }, data: JSON.parse(td.decode(plain)) };
}
