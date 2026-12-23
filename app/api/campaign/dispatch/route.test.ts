// @vitest-environment node
import { describe, it, expect, vi } from 'vitest'
import { NextRequest } from 'next/server'

vi.mock('@/lib/user-auth', () => ({ validateSession: vi.fn(async () => false) }))
vi.mock('@/lib/qstash-auth', () => ({ verifyQstashSignature: vi.fn(async () => false) }))

import { POST } from './route'
import { POST as workflowPost } from '../workflow/route'

const forged = { 'upstash-signature': 'inventada', cookie: 'smartzap_session=inventado' }

describe('rotas de campanha', () => {
  it('dispatch nega assinatura e cookie inventados', async () => {
    const res = await POST(new NextRequest('https://app.example.com/api/campaign/dispatch', { method: 'POST', headers: forged, body: '{}' }))
    expect(res.status).toBe(401)
  })

  it('workflow nega chamada sem assinatura válida', async () => {
    const res = await workflowPost(new Request('https://app.example.com/api/campaign/workflow', { method: 'POST', headers: forged, body: '{}' }))
    expect(res.status).toBe(401)
  })
})
