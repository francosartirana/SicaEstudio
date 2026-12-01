'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { Sparkles } from 'lucide-react'

function ViewerPlaceholder() {
  return (
    <div className="w-full h-full min-h-[360px] flex flex-col items-center justify-center gap-4 bg-[#FAF7F0]/60 rounded-2xl sm:rounded-3xl border border-[#E8DECF]">
      <div className="relative w-14 h-14 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-[#DDC385]/30 border-t-[#A18417] animate-spin" />
        <Sparkles className="w-6 h-6 text-[#A18417] animate-pulse" />
      </div>
      <div className="text-center space-y-1">
        <p className="font-serif font-bold text-sm text-[#1C1917] tracking-wide">
          Cargando Botella 3D
        </p>
        <p className="text-xs text-[#78716C]">
          Renderizando diseño y acabados de autor...
        </p>
      </div>
    </div>
  )
}

const WineBottleViewer = dynamic(() => import('@/components/ui/wine-bottle-viewer'), {
  ssr: false,
  loading: () => <ViewerPlaceholder />,
})

export default function WineBottleViewerLazy() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)

  useEffect(() => {
    if (shouldLoad) return

    if (typeof window !== 'undefined' && window.location.hash === '#vista-3d') {
      setShouldLoad(true)
      return
    }

    const handleHashChange = () => {
      if (window.location.hash === '#vista-3d') {
        setShouldLoad(true)
      }
    }
    window.addEventListener('hashchange', handleHashChange)

    const target = containerRef.current
    if (!target || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true)
      return () => window.removeEventListener('hashchange', handleHashChange)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { rootMargin: '350px 0px' }
    )

    observer.observe(target)

    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [shouldLoad])

  return (
    <div ref={containerRef} className="w-full">
      {shouldLoad ? <WineBottleViewer /> : <ViewerPlaceholder />}
    </div>
  )
}
