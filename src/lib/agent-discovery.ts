import { createHash } from 'node:crypto'
import type { NextRequest } from 'next/server'

export function getOriginUrl(request: NextRequest): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '')
  if (envUrl) return envUrl
  return request.nextUrl.origin
}

export function getHostname(origin: string): string {
  try {
    return new URL(origin).hostname
  } catch {
    return 'sicaestudio.vercel.app'
  }
}

export const SICA_CATALOG_SKILL_MD = `---
name: sica-catalog
description: Explora las categorías, diseños personalizados de etiquetas de vinos, álbumes de figuritas y envía consultas comerciales a SicaEstudio.
---

# SicaEstudio Agent Skill

## Endpoints públicos disponibles

- **Catálogo en Markdown**: Realizá un \`GET\` a \`/\`, \`/proyectos\` o \`/{category}\` con el header \`Accept: text/markdown\`.
- **Consulta comercial**: Enviá un \`POST /api/contact\` con JSON \`{ nombre, apellido, telefono, correo, mensaje }\`.
- **Estado del servicio**: \`GET /api/health\`.
- **Especificación OpenAPI**: \`GET /.well-known/openapi.json\`.
`

export function getSkillSha256(content: string): string {
  return createHash('sha256').update(content, 'utf8').digest('hex')
}

export const CORS_JSON_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': 'public, max-age=3600, s-maxage=86400',
} as const
