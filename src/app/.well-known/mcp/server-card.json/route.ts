import type { NextRequest } from 'next/server'
import { CORS_JSON_HEADERS, getOriginUrl } from '@/lib/agent-discovery'

export async function GET(request: NextRequest) {
  const origin = getOriginUrl(request)

  const serverCard = {
    serverInfo: {
      name: 'sica-estudio',
      version: '1.0.0',
      description:
        'Catálogo público y canal de consultas de SicaEstudio (etiquetas de vino, álbumes personalizados y papelería de autor).',
    },
    transport: {
      type: 'http',
      endpoint: `${origin}/api/contact`,
    },
    capabilities: {
      tools: {
        listChanged: false,
      },
      resources: {
        subscribe: false,
        listChanged: false,
      },
    },
    tools: [
      {
        name: 'send_contact_inquiry',
        description: 'Envía una consulta comercial de diseño personalizado a SicaEstudio.',
        inputSchema: {
          type: 'object',
          required: ['nombre', 'apellido', 'telefono', 'correo', 'mensaje'],
          properties: {
            nombre: { type: 'string' },
            apellido: { type: 'string' },
            telefono: { type: 'string' },
            correo: { type: 'string', format: 'email' },
            mensaje: { type: 'string' },
          },
        },
      },
    ],
  }

  return new Response(JSON.stringify(serverCard, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_JSON_HEADERS,
    },
  })
}
