import type { NextRequest } from 'next/server'
import { CORS_JSON_HEADERS, getOriginUrl } from '@/lib/agent-discovery'

export async function GET(request: NextRequest) {
  const origin = getOriginUrl(request)

  const linkset = {
    linkset: [
      {
        anchor: `${origin}/api/contact`,
        'service-desc': [
          {
            href: `${origin}/.well-known/openapi.json`,
            type: 'application/openapi+json',
          },
        ],
        'service-doc': [
          {
            href: `${origin}/docs/api`,
            type: 'text/markdown',
          },
        ],
        status: [
          {
            href: `${origin}/api/health`,
            type: 'application/json',
          },
        ],
      },
    ],
  }

  return new Response(JSON.stringify(linkset, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/linkset+json; charset=utf-8',
      ...CORS_JSON_HEADERS,
    },
  })
}
