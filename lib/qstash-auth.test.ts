// @vitest-environment node
import { describe, it, expect, vi, afterEach } from 'vitest'
import { createHash, createHmac } from 'crypto'
import { verifyQstashSignature } from './qstash-auth'

const b64url = (value: string | Buffer) => Buffer.from(value).toString('base64url')

function sign(body: string, key: string): string {
  const now = Math.floor(Date.now() / 1000)
  const head = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = b64url(JSON.stringify({
    iss: 'Upstash', sub: 'https://app.example.com', exp: now + 300, nbf: now - 10,
    body: b64url(createHash('sha256').update(body).digest()),
  }))
  const mac = createHmac('sha256', key).update(`${head}.${payload}`).digest('base64url')
  return `${head}.${payload}.${mac}`
}

describe('verifyQstashSignature', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('nega sem assinatura, com assinatura inventada e sem como obter as chaves', async () => {
    vi.stubEnv('QSTASH_TOKEN', '')
    vi.stubEnv('QSTASH_CURRENT_SIGNING_KEY', '')
    expect(await verifyQstashSignature(null, '{}')).toBe(false)
    expect(await verifyQstashSignature('qualquer', '{}')).toBe(false)
  })

  it('usa as chaves do ambiente', async () => {
    vi.stubEnv('QSTASH_CURRENT_SIGNING_KEY', 'atual')
    vi.stubEnv('QSTASH_NEXT_SIGNING_KEY', 'proxima')
    expect(await verifyQstashSignature(sign('{}', 'atual'), '{}')).toBe(true)
    expect(await verifyQstashSignature(sign('{}', 'atual'), '{"a":1}')).toBe(false)
    expect(await verifyQstashSignature(sign('{}', 'outra'), '{}')).toBe(false)
  })

  it('sem chaves no ambiente, busca na API com o QSTASH_TOKEN', async () => {
    vi.stubEnv('QSTASH_CURRENT_SIGNING_KEY', '')
    vi.stubEnv('QSTASH_TOKEN', 'token-de-teste')
    const fetchMock = vi.fn(async () => Response.json({ current: 'k1', next: 'k2' }))
    vi.stubGlobal('fetch', fetchMock)
    expect(await verifyQstashSignature(sign('{}', 'k1'), '{}')).toBe(true)
    expect(await verifyQstashSignature(sign('{}', 'outra'), '{}')).toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
