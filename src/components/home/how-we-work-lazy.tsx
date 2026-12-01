'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'

const HowWeWorkSection = dynamic(() => import('@/components/home/how-we-work-section'), {
  ssr: false,
  loading: () => (
    <section
      aria-label="Cómo trabajamos"
      className="relative w-full min-h-[100dvh] bg-[#FAF7F0]"
    />
  ),
})

export default function HowWeWorkLazy() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)

  useEffect(() => {
    if (shouldLoad) return

    if (typeof window !== 'undefined' && window.location.hash === '#como-trabajamos') {
      setShouldLoad(true)
      return
    }

    const handleHashChange = () => {
      if (window.location.hash === '#como-trabajamos') {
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
      { rootMargin: '400px 0px' }
    )

    observer.observe(target)

    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [shouldLoad])

  return (
    <div ref={containerRef} id={shouldLoad ? undefined : 'como-trabajamos'} className="w-full">
      {shouldLoad ? (
        <HowWeWorkSection />
      ) : (
        <section
          aria-label="Cómo trabajamos"
          className="relative w-full min-h-[100dvh] bg-[#FAF7F0]"
        />
      )}
    </div>
  )
}
