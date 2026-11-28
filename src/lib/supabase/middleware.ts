import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/types/database'
import { isSupabaseConfigured } from './utils'

// Rate limiter en memoria por instancia para mitigar fuerza bruta en /login y /admin
const RATE_LIMIT_WINDOW_MS = 60_000
const LOGIN_MAX_REQUESTS = 25
const ADMIN_MAX_REQUESTS = 120

const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  return request.headers.get('x-real-ip') || 'unknown'
}

function checkRateLimit(key: string, maxRequests: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now()
  const entry = rateLimitStore.get(key)

  if (!entry || now > entry.resetAt) {
    // Limpieza simple si crece demasiado
    if (rateLimitStore.size > 2000) {
      rateLimitStore.clear()
    }
    rateLimitStore.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return { allowed: true, retryAfterSec: 0 }
  }

  entry.count += 1
  if (entry.count > maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    }
  }

  return { allowed: true, retryAfterSec: 0 }
}

export async function updateSession(request: NextRequest) {
  const isAccessingAdmin = request.nextUrl.pathname.startsWith('/admin')
  const isLoginPage = request.nextUrl.pathname.startsWith('/login')

  if (isLoginPage || isAccessingAdmin) {
    const ip = getClientIp(request)
    const bucket = isLoginPage ? `login:${ip}` : `admin:${ip}`
    const limit = isLoginPage ? LOGIN_MAX_REQUESTS : ADMIN_MAX_REQUESTS
    const { allowed, retryAfterSec } = checkRateLimit(bucket, limit)

    if (!allowed) {
      return new NextResponse('Demasiadas solicitudes. Intentá nuevamente en unos segundos.', {
        status: 429,
        headers: {
          'Retry-After': String(retryAfterSec),
          'Content-Type': 'text/plain; charset=utf-8',
        },
      })
    }
  }

  let supabaseResponse = NextResponse.next({
    request,
  })

  // Si Supabase aún no está configurado en .env.local, bloqueamos /admin y advertimos en /login
  if (!isSupabaseConfigured()) {
    if (isAccessingAdmin) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('error', 'supabase_not_configured')
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Refresca y valida la sesión en el servidor de Supabase Auth
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Redirigir a /login si intenta acceder a rutas /admin sin sesión válida
  if (!user && isAccessingAdmin) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirectTo', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  // Si ya está autenticado e intenta visitar /login, redirigir al panel de administración
  if (user && isLoginPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/admin'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
