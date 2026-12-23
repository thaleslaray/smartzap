// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('@/lib/user-auth', () => ({
  isSessionTokenValid: vi.fn(async (token?: string | null) => token === 'sessao-boa'),
}))

import { proxy, config } from './proxy'

function req(path: string, init: { method?: string; cookie?: string; headers?: Record<string, string> } = {}) {
  const headers: Record<string, string> = { ...init.headers }
  if (init.cookie) headers.cookie = `smartzap_session=${init.cookie}`
  return new NextRequest(`https://app.example.com${path}`, { method: init.method, headers })
}

const passes = (res: Response) => res.headers.get('x-middleware-next') === '1'

describe('proxy', () => {
  beforeEach(() => {
    vi.stubEnv('MASTER_PASSWORD', 'senha-de-teste')
    vi.stubEnv('SMARTZAP_API_KEY', 'chave-de-teste')
  })
  afterEach(() => vi.unstubAllEnvs())

  it.each(['/api/contacts', '/api/webhook/info', '/api/flows', '/api/flows/send', '/api/system', '/api/auth/setup', '/api/flows/endpoint/keys'])(
    'nega %s sem sessão e com cookie inventado',
    async (path) => {
      expect((await proxy(req(path))).status).toBe(401)
      expect((await proxy(req(path, { cookie: 'qualquer-coisa' }))).status).toBe(401)
    }
  )

  it('aceita sessão válida ou chave de API', async () => {
    expect(passes(await proxy(req('/api/contacts', { cookie: 'sessao-boa' })))).toBe(true)
    expect(passes(await proxy(req('/api/contacts', { headers: { 'x-api-key': 'chave-de-teste' } })))).toBe(true)
  })

  it.each(['/api/webhook', '/api/flows/endpoint', '/api/campaign/dispatch', '/api/campaign/workflow'])(
    'deixa %s passar (verificação na rota)',
    async (path) => {
      expect(passes(await proxy(req(path, { method: 'POST' })))).toBe(true)
    }
  )

  it.each(['/', '/contacts', '/flows', '/forms'])('manda %s para o login com cookie inventado', async (path) => {
    const res = await proxy(req(path, { cookie: 'qualquer-coisa' }))
    expect(res.headers.get('location')).toContain('/login')
  })

  it('não deixa server action entrar por página pública', async () => {
    const res = await proxy(req('/login', { method: 'POST', headers: { 'next-action': 'abc' } }))
    expect(res.headers.get('location')).toContain('/login')
    expect(passes(await proxy(req('/login')))).toBe(true)
  })

  it('roda também em API e server action com extensão no caminho', () => {
    expect(config.matcher).toContain('/api/:path*')
    expect(config.matcher).toContainEqual({ source: '/:path*', has: [{ type: 'header', key: 'next-action' }] })
  })
})
