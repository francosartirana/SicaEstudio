import type { NextRequest } from 'next/server'
import { CORS_JSON_HEADERS, getOriginUrl } from '@/lib/agent-discovery'

export async function GET(request: NextRequest) {
  const origin = getOriginUrl(request)

  const spec = {
    openapi: '3.1.0',
    info: {
      title: 'SicaEstudio Public API',
      version: '1.0.0',
      description:
        'API pública de SicaEstudio para verificación de estado y envío de consultas de diseño personalizado.',
    },
    servers: [{ url: origin }],
    paths: {
      '/api/health': {
        get: {
          summary: 'Estado del servicio',
          responses: {
            '200': {
              description: 'Servicio operativo',
            },
          },
        },
      },
      '/api/contact': {
        post: {
          summary: 'Enviar consulta comercial',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['nombre', 'apellido', 'telefono', 'correo', 'mensaje'],
                  properties: {
                    nombre: { type: 'string', minLength: 2, maxLength: 80 },
                    apellido: { type: 'string', minLength: 2, maxLength: 80 },
                    telefono: { type: 'string', minLength: 6, maxLength: 30 },
                    correo: { type: 'string', format: 'email', maxLength: 120 },
                    mensaje: { type: 'string', minLength: 10, maxLength: 2000 },
                  },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Consulta enviada correctamente' },
            '400': { description: 'Error de validación' },
            '429': { description: 'Rate limit excedido' },
          },
        },
      },
    },
  }

  return new Response(JSON.stringify(spec, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/openapi+json; charset=utf-8',
      ...CORS_JSON_HEADERS,
    },
  })
}
