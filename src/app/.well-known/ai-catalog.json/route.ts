import type { NextRequest } from 'next/server'
import { CORS_JSON_HEADERS, getHostname, getOriginUrl } from '@/lib/agent-discovery'

export async function GET(request: NextRequest) {
  const origin = getOriginUrl(request)
  const hostname = getHostname(origin)

  const manifest = {
    specVersion: '1.0',
    host: {
      name: 'SicaEstudio',
      domain: hostname,
      origin,
      description:
        'Estudio de diseño personalizado: etiquetas de vino de autor, álbumes de figuritas y papelería corporativa.',
    },
    entries: [
      {
        id: `urn:air:${hostname}:api:openapi`,
        displayName: 'SicaEstudio Public API (OpenAPI)',
        type: 'application/openapi+json',
        url: `${origin}/.well-known/openapi.json`,
        representativeQueries: [
          'How do I send a contact inquiry to SicaEstudio?',
          'What API endpoints does SicaEstudio expose?',
          'Check SicaEstudio API health and contact schema',
        ],
      },
      {
        id: `urn:air:${hostname}:mcp:server-card`,
        displayName: 'SicaEstudio MCP Server Card',
        type: 'application/json',
        url: `${origin}/.well-known/mcp/server-card.json`,
        representativeQueries: [
          'Connect to SicaEstudio MCP capabilities',
          'Send a custom design quote request to SicaEstudio',
          'Discover SicaEstudio agent tools',
        ],
      },
      {
        id: `urn:air:${hostname}:skills:catalog`,
        displayName: 'SicaEstudio Agent Skills Index',
        type: 'application/json',
        url: `${origin}/.well-known/agent-skills/index.json`,
        representativeQueries: [
          'Browse SicaEstudio wine labels and personalized albums',
          'Read SicaEstudio agent skill instructions',
          'Query SicaEstudio catalog in markdown',
        ],
      },
    ],
  }

  return new Response(JSON.stringify(manifest, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_JSON_HEADERS,
    },
  })
}
