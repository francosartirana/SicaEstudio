import type { NextRequest } from 'next/server'
import { getOriginUrl } from '@/lib/agent-discovery'

export async function GET(request: NextRequest) {
  const origin = getOriginUrl(request)

  const doc = `# SicaEstudio API Documentation

Base URL: \`${origin}\`

## Endpoints

### 1. Health Check
- **GET** \`/api/health\`
- Returns \`200 OK\` with \`{ status: "ok", service: "SicaEstudio", timestamp }\`.

### 2. Contact Inquiry
- **POST** \`/api/contact\`
- **Content-Type**: \`application/json\`
- **Body**:
  - \`nombre\` (string, 2..80)
  - \`apellido\` (string, 2..80)
  - \`telefono\` (string, 6..30)
  - \`correo\` (string, valid email)
  - \`mensaje\` (string, 10..2000)

### 3. Markdown Content Negotiation
Send \`Accept: text/markdown\` to \`/\`, \`/proyectos\`, or \`/{category}\` to receive a clean Markdown representation of SicaEstudio's public catalog.
`

  return new Response(doc, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}
