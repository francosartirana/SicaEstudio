import type { NextRequest } from 'next/server'
import {
  CORS_JSON_HEADERS,
  SICA_CATALOG_SKILL_MD,
  getOriginUrl,
  getSkillSha256,
} from '@/lib/agent-discovery'

export async function GET(request: NextRequest) {
  const origin = getOriginUrl(request)

  const index = {
    $schema: 'https://schemas.agentskills.io/discovery/v0.2.0/index.json',
    skills: [
      {
        name: 'sica-catalog',
        type: 'skill-md',
        description:
          'Guía para explorar categorías, productos y enviar consultas de diseño personalizado en SicaEstudio.',
        url: `${origin}/.well-known/agent-skills/sica-catalog/SKILL.md`,
        digest: `sha256:${getSkillSha256(SICA_CATALOG_SKILL_MD)}`,
      },
    ],
  }

  return new Response(JSON.stringify(index, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_JSON_HEADERS,
    },
  })
}
