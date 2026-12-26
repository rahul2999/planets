// Version 1 fixes all cryptographic parameters. Never take algorithms or
// iteration counts from the imported file.
export const protectedFormat = 'planets-encrypted-library';
export const maxFileBytes = 16_000_000;
const encoder = new TextEncoder();
const additionalData = encoder.encode(protectedFormat + '/1');
const iterations = 600000;
function base64(bytes: Uint8Array) {
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += 8192)
    parts.push(String.fromCharCode(...bytes.subarray(i, i + 8192)));
  return btoa(parts.join(''));
}
function bytes(value: unknown, length?: number) {
  if (
    typeof value !== 'string' ||
    !value ||
    value.length > maxFileBytes ||
    (length && value.length !== 4 * Math.ceil(length / 3))
  )
    throw new Error('Invalid field');
  const decoded = atob(value);
  if ((length && decoded.length !== length) || btoa(decoded) !== value) throw new Error('Invalid encoding');
  const result = new Uint8Array(decoded.length);
  for (let i = 0; i < decoded.length; i++) result[i] = decoded.charCodeAt(i);
  return result;
}
async function derive(password: string, salt: Uint8Array<ArrayBuffer>, usage: 'encrypt' | 'decrypt') {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    { name: 'AES-GCM', length: 256 },
    false,
    [usage],
  );
}
export async function protect(raw: string, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derive(password, salt, 'encrypt');
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData },
    key,
    encoder.encode(raw),
  );
  return JSON.stringify({
    format: protectedFormat,
    version: 1,
    salt: base64(salt),
    iv: base64(iv),
    ciphertext: base64(new Uint8Array(cipher)),
  });
}
export async function unlock(raw: string, password: string) {
  if (raw.length > maxFileBytes) throw new Error('Invalid size');
  const envelope = JSON.parse(raw);
  if (envelope?.format !== protectedFormat || envelope.version !== 1 || Object.keys(envelope).length !== 5)
    throw new Error('Invalid backup');
  const salt = bytes(envelope.salt, 16),
    iv = bytes(envelope.iv, 12),
    ciphertext = bytes(envelope.ciphertext);
  if (ciphertext.length <= 16) throw new Error('Invalid backup');
  const key = await derive(password, salt, 'decrypt');
  const result = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData }, key, ciphertext);
  const plain = new TextDecoder('utf-8', { fatal: true }).decode(result);
  if (JSON.parse(plain)?.format !== 'planets-library') throw new Error('Invalid library');
  return plain;
}
