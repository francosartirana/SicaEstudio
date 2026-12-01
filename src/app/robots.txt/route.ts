import type { NextRequest } from 'next/server'

function getBaseUrl(request: NextRequest): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '')
  if (envUrl) return envUrl
  return request.nextUrl.origin
}

export async function GET(request: NextRequest) {
  const baseUrl = getBaseUrl(request)

  const body = [
    '# SicaEstudio robots.txt (RFC 9309 + Content Signals)',
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /login',
    'Disallow: /api/',
    '',
    '# AI Search Crawlers',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /login',
    '',
    'User-agent: Claude-SearchBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /login',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /login',
    '',
    '# AI Training Crawlers',
    'User-agent: GPTBot',
    'Disallow: /',
    '',
    'User-agent: ClaudeBot',
    'Disallow: /',
    '',
    'User-agent: Google-Extended',
    'Disallow: /',
    '',
    '# Content Signals (https://contentsignals.org/)',
    'Content-Signal: ai-train=no, search=yes, ai-input=yes',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n')

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}
