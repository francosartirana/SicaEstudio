import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/admin') || pathname === '/login') {
    return await updateSession(request)
  }

  const accept = request.headers.get('accept')?.toLowerCase() || ''
  if (
    accept.includes('text/markdown') &&
    !pathname.startsWith('/api/') &&
    !pathname.startsWith('/.well-known/') &&
    !pathname.startsWith('/docs/')
  ) {
    const rewriteUrl = new URL('/api/markdown', request.url)
    rewriteUrl.searchParams.set('path', pathname)
    return NextResponse.rewrite(rewriteUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|glb|gltf|otf|woff2|mp4|webm)$).*)',
  ],
}
