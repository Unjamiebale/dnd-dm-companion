import { fromB64, toB64 } from './b64'

// Touch ID / Face ID via a passkey stored on this phone. There is no server, so
// the app only checks that the phone confirmed the fingerprint/face; it does not
// verify a signature. That is fine for a privacy lock at the table.

export async function biometricAvailable(): Promise<boolean> {
  try {
    return !!window.PublicKeyCredential && (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())
  } catch {
    return false
  }
}

const challenge = () => crypto.getRandomValues(new Uint8Array(32))

/** Must be called from a tap. Returns the credential id to remember. */
export async function enrollBiometric(): Promise<string> {
  const cred = (await navigator.credentials.create({
    publicKey: {
      challenge: challenge(),
      rp: { name: 'DM Companion', id: location.hostname },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'dm', displayName: 'Dungeon Master' },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 },
        { type: 'public-key', alg: -257 },
      ],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
      attestation: 'none',
      timeout: 60_000,
    },
  })) as PublicKeyCredential | null
  if (!cred) throw new Error('Cancelled')
  return toB64(new Uint8Array(cred.rawId))
}

/** Must be called from a tap. Resolves true if the phone confirmed the user. */
export async function verifyBiometric(credentialId: string): Promise<boolean> {
  try {
    const cred = await navigator.credentials.get({
      publicKey: {
        challenge: challenge(),
        rpId: location.hostname,
        allowCredentials: [{ type: 'public-key', id: fromB64(credentialId) }],
        userVerification: 'required',
        timeout: 60_000,
      },
    })
    return !!cred
  } catch {
    return false
  }
}
