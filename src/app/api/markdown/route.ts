import type { NextRequest } from 'next/server'
import { getCategories, getProducts } from '@/lib/data/products'
import { getOriginUrl } from '@/lib/agent-discovery'

export async function GET(request: NextRequest) {
  const origin = getOriginUrl(request)
  const rawPath = request.nextUrl.searchParams.get('path') || '/'
  const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`

  if (path.startsWith('/admin') || path.startsWith('/login')) {
    return new Response('# Not Found\n', {
      status: 404,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' },
    })
  }

  const categories = await getCategories().catch(() => [])
  const lines: string[] = []

  if (path === '/' || path === '') {
    lines.push(
      '# SicaEstudio',
      '',
      '> Hacemos tangibles tus momentos e ideas. Diseños de autor en etiquetas personalizadas para vinos, álbumes de figuritas y papelería corporativa de alta gama.',
      '',
      '## Categorías',
      ...categories.map((c) => `- [${c.nombre}](${origin}/${c.slug})`),
      `- [Todos los Proyectos](${origin}/proyectos)`,
      '',
      '## Cómo Trabajamos',
      '1. **Tu idea**: Contanos qué necesitás y para qué ocasión.',
      '2. **Diseño a medida**: Creamos una propuesta visual única.',
      '3. **Ajustes y detalles**: Refinamos cada terminación junto a vos.',
      '4. **Producción**: Impresión y acabados premium.',
      '5. **Entrega**: Listo para disfrutar o regalar.',
      '',
      '## Contacto',
      `- Formulario web: POST \`${origin}/api/contact\` (\`nombre\`, \`apellido\`, \`telefono\`, \`correo\`, \`mensaje\`)`,
      `- Catálogo completo: ${origin}/proyectos`,
      ''
    )
  } else {
    const slug = path.replace(/^\/+|\/+$/g, '')
    const isProjects = slug === 'proyectos'
    const matchedCat = categories.find((c) => c.slug === slug)

    if (!isProjects && !matchedCat) {
      return new Response('# Página no encontrada\n', {
        status: 404,
        headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' },
      })
    }

    const products = await getProducts(slug).catch(() => [])
    const title = isProjects ? 'Proyectos' : matchedCat!.nombre

    lines.push(
      `# ${title} | SicaEstudio`,
      '',
      isProjects
        ? 'Galería completa de creaciones personalizadas de SicaEstudio.'
        : `Trabajos y diseños personalizados en ${title}.`,
      '',
      `Total de productos: ${products.length}`,
      ''
    )

    for (const prod of products) {
      lines.push(`## ${prod.nombre}`)
      if (prod.categorias?.nombre) {
        lines.push(`- **Categoría**: ${prod.categorias.nombre}`)
      }
      if (prod.descripcion) {
        lines.push(`- **Descripción**: ${prod.descripcion}`)
      }
      if (prod.media.length > 0) {
        lines.push(`- **Archivos multimedia**: ${prod.media.length}`)
      }
      lines.push('')
    }
  }

  const markdown = lines.join('\n')
  const approxTokens = Math.max(1, Math.ceil(markdown.length / 4))

  return new Response(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'x-markdown-tokens': String(approxTokens),
      'Cache-Control': 'public, max-age=300, s-maxage=3600',
    },
  })
}
