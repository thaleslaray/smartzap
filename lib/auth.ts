import { randomBytes } from 'crypto'

/**
 * Authentication & Authorization Middleware
 *
 * Provides API key authentication for all API routes
 * Protects against unauthorized access
 */

import { NextRequest, NextResponse } from 'next/server'

// ============================================================================
// Types
// ============================================================================

export interface AuthResult {
  valid: boolean
  error?: string
  keyType?: 'admin' | 'api'
}

// ============================================================================
// Constants
// ============================================================================

// Admin endpoints that require special protection
export const ADMIN_ENDPOINTS = [
  '/api/database/init',
  '/api/database/cleanup',
  '/api/database/migrate',
  '/api/database/fix-schema',
  '/api/vercel/redeploy',
  '/api/vercel/info',
]

// Rotas que o proxy deixa passar sem sessão nem chave. Comparação exata:
// cada uma precisa ter a própria verificação (ou não expor nada).
// CUIDADO: adicionar rotas aqui expõe elas publicamente.
export const PUBLIC_ENDPOINTS = [
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/status',
  '/api/webhook',                          // Meta: verify token (GET) e assinatura (POST)
  '/api/webhook/reconcile-status-events',  // QStash: confere a chave da API na própria rota
  '/api/flows/endpoint',                   // Meta Flows: payload criptografado e assinatura
  '/api/campaign/dispatch',                // QStash, sessão ou chave: confere na própria rota
  '/api/campaign/workflow',                // QStash: confere a assinatura na própria rota
]

// Grupos inteiros públicos.
export const PUBLIC_ENDPOINT_PREFIXES = [
  '/api/public/',     // formulários de captação
  '/api/installer/',  // instalação inicial (o proxy bloqueia depois de instalado)
]

// ============================================================================
// API Key Verification
// ============================================================================

/**
 * Verify API key from request headers
 * 
 * Expects header: Authorization: Bearer <api_key>
 * Or: X-API-Key: <api_key>
 */
export async function verifyApiKey(request: NextRequest): Promise<AuthResult> {
  // Extract API key from headers
  const authHeader = request.headers.get('authorization')
  const apiKeyHeader = request.headers.get('x-api-key')

  let apiKey: string | null = null

  if (authHeader?.startsWith('Bearer ')) {
    apiKey = authHeader.slice(7)
  } else if (apiKeyHeader) {
    apiKey = apiKeyHeader
  }

  if (!apiKey) {
    return {
      valid: false,
      error: 'Missing API key. Use Authorization: Bearer <key> or X-API-Key header'
    }
  }

  // Check against environment variables
  const envApiKey = process.env.SMARTZAP_API_KEY
  const envAdminKey = process.env.SMARTZAP_ADMIN_KEY

  if (envAdminKey && apiKey === envAdminKey) {
    return { valid: true, keyType: 'admin' }
  }

  if (envApiKey && apiKey === envApiKey) {
    return { valid: true, keyType: 'api' }
  }

  return {
    valid: false,
    error: 'Invalid API key'
  }
}

/**
 * Check if request is for an admin endpoint
 */
export function isAdminEndpoint(pathname: string): boolean {
  return ADMIN_ENDPOINTS.some(endpoint => pathname.startsWith(endpoint))
}

/**
 * Check if request is for a public endpoint
 */
export function isPublicEndpoint(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, '')
  return PUBLIC_ENDPOINTS.includes(path) ||
    PUBLIC_ENDPOINT_PREFIXES.some(prefix => path.startsWith(prefix))
}

/**
 * Verify admin access
 * Returns true if request has admin-level API key
 */
export async function verifyAdminAccess(request: NextRequest): Promise<AuthResult> {
  const authResult = await verifyApiKey(request)

  if (!authResult.valid) {
    return authResult
  }

  if (authResult.keyType !== 'admin') {
    return {
      valid: false,
      error: 'Admin access required for this endpoint'
    }
  }

  return authResult
}

// ============================================================================
// Response Helpers
// ============================================================================

/**
 * Create unauthorized response
 */
export function unauthorizedResponse(message: string = 'Unauthorized'): NextResponse {
  return NextResponse.json(
    {
      error: 'Unauthorized',
      message,
      hint: 'Include Authorization: Bearer <api_key> header'
    },
    {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Bearer realm="SmartZap API"'
      }
    }
  )
}

/**
 * Create forbidden response
 */
export function forbiddenResponse(message: string = 'Forbidden'): NextResponse {
  return NextResponse.json(
    {
      error: 'Forbidden',
      message
    },
    { status: 403 }
  )
}

// ============================================================================
// API Key Management
// ============================================================================

/**
 * Generate a new API key
 */
export function generateApiKey(): string {
  return 'szap_' + randomBytes(24).toString('base64url').slice(0, 32)
}
