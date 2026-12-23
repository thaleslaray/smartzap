/**
 * Verificação da assinatura do QStash.
 *
 * Usa QSTASH_CURRENT_SIGNING_KEY / QSTASH_NEXT_SIGNING_KEY quando existem.
 * Sem elas (o instalador não as grava), busca as chaves na API do QStash com o
 * QSTASH_TOKEN. Nega em qualquer falha.
 */
import { Receiver } from '@upstash/qstash'

type SigningKeys = { current: string; next: string }

const CACHE_MS = 10 * 60 * 1000
const MIN_REFETCH_MS = 60 * 1000
let cache: (SigningKeys & { fetchedAt: number }) | null = null

async function fetchKeys(maxAgeMs: number): Promise<SigningKeys | null> {
  if (cache && Date.now() - cache.fetchedAt < maxAgeMs) return cache

  const token = process.env.QSTASH_TOKEN
  if (!token) return null
  const baseUrl = (process.env.QSTASH_URL || 'https://qstash.upstash.io').replace(/\/+$/, '')

  try {
    const res = await fetch(`${baseUrl}/v2/keys`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) {
      console.error('[qstash-auth] Falha ao buscar chaves de assinatura:', res.status)
      return null
    }
    const data = (await res.json()) as Partial<SigningKeys>
    if (!data.current || !data.next) return null
    cache = { current: data.current, next: data.next, fetchedAt: Date.now() }
    return cache
  } catch (error) {
    console.error('[qstash-auth] Falha ao buscar chaves de assinatura:', error)
    return null
  }
}

async function verifyWith(keys: SigningKeys, signature: string, body: string): Promise<boolean> {
  try {
    const receiver = new Receiver({ currentSigningKey: keys.current, nextSigningKey: keys.next })
    return await receiver.verify({ signature, body })
  } catch {
    return false
  }
}

export async function verifyQstashSignature(signature: string | null, body: string): Promise<boolean> {
  if (!signature) return false

  const current = process.env.QSTASH_CURRENT_SIGNING_KEY
  const next = process.env.QSTASH_NEXT_SIGNING_KEY
  if (current && next) return verifyWith({ current, next }, signature, body)

  const keys = await fetchKeys(CACHE_MS)
  if (!keys) return false
  if (await verifyWith(keys, signature, body)) return true

  // As chaves podem ter sido trocadas no painel do Upstash.
  const fresh = await fetchKeys(MIN_REFETCH_MS)
  return fresh && fresh !== keys ? verifyWith(fresh, signature, body) : false
}
