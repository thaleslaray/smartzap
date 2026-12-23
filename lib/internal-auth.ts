/**
 * Chamadas do servidor para ele mesmo (agendador local e disparo direto em
 * localhost, onde o QStash não alcança e por isso não há assinatura).
 */
import { createHmac, timingSafeEqual } from 'crypto'

export const INTERNAL_AUTH_HEADER = 'x-smartzap-internal'

function internalToken(): string | null {
  const secret = process.env.MASTER_PASSWORD || process.env.SUPABASE_SECRET_KEY
  if (!secret) return null
  return createHmac('sha256', secret).update('smartzap-internal-v1').digest('hex')
}

export function internalAuthHeaders(): Record<string, string> {
  const token = internalToken()
  return token ? { [INTERNAL_AUTH_HEADER]: token } : {}
}

export function isInternalRequest(request: Request): boolean {
  const expected = internalToken()
  const provided = request.headers.get(INTERNAL_AUTH_HEADER)
  if (!expected || !provided) return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}
