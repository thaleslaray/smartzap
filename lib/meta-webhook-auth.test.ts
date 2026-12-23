// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createHmac } from 'crypto'

const db = vi.hoisted(() => ({ settings: {} as Record<string, string>, fail: false }))

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: (_column: string, key: string) => ({
          maybeSingle: async () =>
            db.fail
              ? { data: null, error: { message: 'falhou' } }
              : { data: db.settings[key] ? { value: db.settings[key] } : null, error: null },
        }),
      }),
    }),
  },
}))

import { verifyMetaWebhook } from './meta-webhook-auth'

const body = JSON.stringify({ object: 'whatsapp_business_account', entry: [{ id: '111' }] })
const signed = (secret: string) => `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`

describe('verifyMetaWebhook', () => {
  beforeEach(() => {
    db.settings = {}
    db.fail = false
    vi.stubEnv('META_APP_SECRET', '')
  })
  afterEach(() => vi.unstubAllEnvs())

  it('com App Secret no ambiente ou salvo na tela, exige assinatura', async () => {
    vi.stubEnv('META_APP_SECRET', 'do-ambiente')
    expect(await verifyMetaWebhook(null, body)).toBe('rejected')
    expect(await verifyMetaWebhook(signed('do-ambiente'), body)).toBe('accepted')
    vi.stubEnv('META_APP_SECRET', '')
    db.settings.metaAppSecret = 'da-tela'
    expect(await verifyMetaWebhook(null, body)).toBe('rejected')
    expect(await verifyMetaWebhook(signed('da-tela'), body)).toBe('accepted')
  })

  it('sem App Secret, só aceita eventos da conta configurada', async () => {
    expect(await verifyMetaWebhook(null, body)).toBe('rejected')
    db.settings.businessAccountId = '999'
    expect(await verifyMetaWebhook(null, body)).toBe('rejected')
    db.settings.businessAccountId = '111'
    expect(await verifyMetaWebhook(null, body)).toBe('accepted')
  })

  it('não aceita quando não consegue ler o banco', async () => {
    db.fail = true
    expect(await verifyMetaWebhook(null, body)).toBe('unavailable')
  })
})
