import { SICA_CATALOG_SKILL_MD } from '@/lib/agent-discovery'

export async function GET() {
  return new Response(SICA_CATALOG_SKILL_MD, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}
