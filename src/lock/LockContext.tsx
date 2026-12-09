import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { enrollBiometric, verifyBiometric } from './biometric'
import { hashPin, verifyPin } from './pin'
import { loadConfig, saveConfig, wipeAllData, type LockConfig } from './store'

const MAX_TRIES = 5

export type PinResult = { ok: true } | { ok: false; triesLeft: number; lockoutUntil: number }

type LockApi = {
  config: LockConfig | null
  unlocked: boolean
  setupPin: (pin: string) => Promise<void>
  changePin: (pin: string) => Promise<void>
  unlockWithPin: (pin: string) => Promise<PinResult>
  unlockWithBiometric: () => Promise<boolean>
  enableBiometric: () => Promise<void>
  disableBiometric: () => void
  setAutoLock: (minutes: number) => void
  lock: () => void
  eraseEverything: () => Promise<void>
}

const Ctx = createContext<LockApi | null>(null)

export function useLock() {
  const api = useContext(Ctx)
  if (!api) throw new Error('useLock outside LockProvider')
  return api
}

export function LockProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<LockConfig | null>(loadConfig)
  // Always starts locked: opening the app again needs the PIN.
  const [unlocked, setUnlocked] = useState(false)

  const persist = useCallback((c: LockConfig) => {
    saveConfig(c)
    setConfig(c)
  }, [])

  const lock = useCallback(() => setUnlocked(false), [])

  // Lock as soon as the app is switched away from or closed.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') setUnlocked(false)
    }
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', lock)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', lock)
    }
  }, [lock])

  // Lock after the chosen idle time.
  const minutes = config?.autoLockMinutes ?? 0
  useEffect(() => {
    if (!unlocked || minutes <= 0) return
    let last = Date.now()
    const bump = () => {
      last = Date.now()
    }
    const events = ['pointerdown', 'keydown', 'scroll'] as const
    for (const e of events) window.addEventListener(e, bump, { passive: true })
    const timer = setInterval(() => {
      if (Date.now() - last > minutes * 60_000) setUnlocked(false)
    }, 5_000)
    return () => {
      for (const e of events) window.removeEventListener(e, bump)
      clearInterval(timer)
    }
  }, [unlocked, minutes])

  const api: LockApi = {
    config,
    unlocked,
    lock,
    async setupPin(pin) {
      persist({ pin: await hashPin(pin), pinLength: pin.length, autoLockMinutes: 5, failedAttempts: 0, lockoutUntil: 0 })
      setUnlocked(true)
    },
    async changePin(pin) {
      if (!config) return
      persist({ ...config, pin: await hashPin(pin), pinLength: pin.length })
    },
    async unlockWithPin(pin) {
      if (!config) return { ok: false, triesLeft: 0, lockoutUntil: 0 }
      if (Date.now() < config.lockoutUntil) return { ok: false, triesLeft: 0, lockoutUntil: config.lockoutUntil }
      if (await verifyPin(pin, config.pin)) {
        persist({ ...config, failedAttempts: 0, lockoutUntil: 0 })
        setUnlocked(true)
        return { ok: true }
      }
      const failed = config.failedAttempts + 1
      // After 5 wrong PINs: wait 30s, then 1m, 2m … up to 15 minutes.
      const lockoutUntil = failed >= MAX_TRIES ? Date.now() + Math.min(30_000 * 2 ** (failed - MAX_TRIES), 15 * 60_000) : 0
      persist({ ...config, failedAttempts: failed, lockoutUntil })
      return { ok: false, triesLeft: Math.max(0, MAX_TRIES - failed), lockoutUntil }
    },
    async unlockWithBiometric() {
      if (!config?.credentialId) return false
      const ok = await verifyBiometric(config.credentialId)
      if (ok) {
        persist({ ...config, failedAttempts: 0, lockoutUntil: 0 })
        setUnlocked(true)
      }
      return ok
    },
    async enableBiometric() {
      if (!config) return
      persist({ ...config, credentialId: await enrollBiometric() })
    },
    disableBiometric() {
      if (!config) return
      const { credentialId: _, ...rest } = config
      persist(rest)
    },
    setAutoLock(m) {
      if (config) persist({ ...config, autoLockMinutes: m })
    },
    async eraseEverything() {
      await wipeAllData()
      setConfig(null)
      setUnlocked(false)
    },
  }

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
