'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface ModelContextTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  execute: (input: Record<string, unknown>) => Promise<unknown> | unknown
}

interface ModelContextLike {
  registerTool?: (
    tool: ModelContextTool,
    options?: { signal?: AbortSignal }
  ) => Promise<void> | void
}

function getModelContext(): ModelContextLike | null {
  if (typeof window === 'undefined') return null
  const nav = navigator as Navigator & { modelContext?: ModelContextLike }
  const doc = document as Document & { modelContext?: ModelContextLike }
  return doc.modelContext || nav.modelContext || null
}

export function WebMcpProvider() {
  const router = useRouter()

  useEffect(() => {
    const mc = getModelContext()
    if (!mc || typeof mc.registerTool !== 'function') return

    const controller = new AbortController()
    const options = { signal: controller.signal }

    try {
      void mc.registerTool(
        {
          name: 'navegar_catalogo_sica',
          description:
            'Navega al catálogo público de SicaEstudio (inicio, proyectos, etiquetas-vinos, albumes-figuritas).',
          inputSchema: {
            type: 'object',
            properties: {
              ruta: {
                type: 'string',
                description:
                  'Ruta pública a abrir, por ejemplo "/", "/proyectos", "/etiquetas-vinos" o "/albumes-figuritas".',
              },
            },
            required: ['ruta'],
          },
          execute: async (input) => {
            const raw = typeof input.ruta === 'string' ? input.ruta.trim() : '/'
            const safePath =
              raw.startsWith('/') && !raw.startsWith('/admin') && !raw.startsWith('/login')
                ? raw
                : '/proyectos'
            router.push(safePath)
            return { navigatedTo: safePath }
          },
        },
        options
      )

      void mc.registerTool(
        {
          name: 'ir_a_contacto_sica',
          description:
            'Desplaza la vista hasta el formulario de contacto de SicaEstudio en la página de inicio.',
          inputSchema: {
            type: 'object',
            properties: {},
          },
          execute: async () => {
            const el = document.getElementById('contacto')
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' })
              return { scrolled: true }
            }
            router.push('/#contacto')
            return { navigatedTo: '/#contacto' }
          },
        },
        options
      )
    } catch {
      // Ignorar si el navegador aún no habilitó WebMCP
    }

    return () => {
      controller.abort()
    }
  }, [router])

  return null
}
