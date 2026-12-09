import { fromB64, toB64 } from './b64'

export type PinRecord = { salt: string; hash: string; iterations: number }

const ITERATIONS = 200_000

async function derive(pin: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256)
  return new Uint8Array(bits)
}

/** The PIN itself is never stored, only a salted, slow hash of it. */
export async function hashPin(pin: string): Promise<PinRecord> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return { salt: toB64(salt), hash: toB64(await derive(pin, salt, ITERATIONS)), iterations: ITERATIONS }
}

export async function verifyPin(pin: string, rec: PinRecord): Promise<boolean> {
  const got = await derive(pin, fromB64(rec.salt), rec.iterations)
  const want = fromB64(rec.hash)
  if (got.length !== want.length) return false
  let diff = 0
  for (let i = 0; i < got.length; i++) diff |= got[i] ^ want[i]
  return diff === 0
}
